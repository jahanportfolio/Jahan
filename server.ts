import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import 'dotenv/config';
import {
  findLeadSpreadsheet,
  syncInquiriesToGoogleSheet,
  verifyOwnerAccessToken,
  type InquiryRecord,
} from './server/googleSheetsSync';

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const ALLOWED_CATEGORIES = new Set([
  'Web Platform & E-Commerce',
  'AI & Automation Systems',
  'UI/UX & Brand Design',
  'SEO & Digital Growth',
  'Software Consulting / Venture',
  'Video Editing & Media',
  'General Inquiry',
]);

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitMap = new Map<string, RateLimitEntry>();
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    return true;
  }
  entry.count += 1;
  return false;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function sanitizeSingleLine(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n]+/g, ' ').trim().slice(0, maxLen);
}

function sanitizeMultiline(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function getSafeDataPaths() {
  const dataDir = path.resolve(process.cwd(), 'data');
  fs.mkdirSync(dataDir, { recursive: true });
  const inquiriesFile = path.resolve(dataDir, 'inquiries.jsonl');
  const syncedFile = path.resolve(dataDir, 'synced_inquiry_ids.json');

  if (!inquiriesFile.startsWith(dataDir + path.sep) || !syncedFile.startsWith(dataDir + path.sep)) {
    throw new Error('Invalid server storage path');
  }
  return { dataDir, inquiriesFile, syncedFile };
}

function readStoredInquiries(): InquiryRecord[] {
  const { inquiriesFile } = getSafeDataPaths();
  if (!fs.existsSync(inquiriesFile)) return [];
  const raw = fs.readFileSync(inquiriesFile, 'utf8');
  const results: InquiryRecord[] = [];
  for (const line of raw.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const parsed = JSON.parse(trimmed) as Partial<InquiryRecord>;
      if (parsed.id && parsed.name && parsed.email) {
        results.push({
          id: parsed.id,
          receivedAt: parsed.receivedAt || new Date().toISOString(),
          category: parsed.category || 'General Inquiry',
          name: parsed.name,
          email: parsed.email,
          phone: parsed.phone || '',
          timeline: parsed.timeline || 'To Be Discussed',
          subject: parsed.subject || 'Inquiry',
          message: parsed.message || '',
        });
      }
    } catch {
      // Ignore malformed line
    }
  }
  return results;
}

function readSyncedInquiryIds(): Set<string> {
  const { syncedFile } = getSafeDataPaths();
  if (!fs.existsSync(syncedFile)) return new Set();
  try {
    const raw = fs.readFileSync(syncedFile, 'utf8');
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((item): item is string => typeof item === 'string'));
    }
  } catch {
    // Ignore read error
  }
  return new Set();
}

function saveSyncedInquiryIds(ids: Set<string>): void {
  const { syncedFile } = getSafeDataPaths();
  fs.writeFileSync(syncedFile, JSON.stringify(Array.from(ids), null, 2), 'utf8');
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.post('/api/contact', async (req: Request, res: Response) => {
    try {
      const clientIp = getClientIp(req);
      if (isRateLimited(clientIp)) {
        return res.status(429).json({
          ok: false,
          error: 'Too many inquiries submitted recently. Please wait a few minutes before trying again.',
        });
      }

      const body = req.body ?? {};
      const honeypot = typeof body.companyWebsite === 'string' ? body.companyWebsite.trim() : '';
      if (honeypot.length > 0) {
        return res.status(400).json({
          ok: false,
          error: 'Submission rejected by spam protection.',
        });
      }

      const formStartedAt = typeof body.formStartedAt === 'number' ? body.formStartedAt : 0;
      if (formStartedAt > 0 && Date.now() - formStartedAt < 1200) {
        return res.status(400).json({
          ok: false,
          error: 'Submission occurred too quickly. Please review your message and try again.',
        });
      }

      const name = sanitizeSingleLine(body.name, 100);
      const email = sanitizeSingleLine(body.email, 160);
      const phone = sanitizeSingleLine(body.phone, 40);
      const rawCategory = sanitizeSingleLine(body.category, 80);
      const category = ALLOWED_CATEGORIES.has(rawCategory) ? rawCategory : 'General Inquiry';
      const timeline = sanitizeSingleLine(body.timeline, 60) || 'To Be Discussed';
      const subject = sanitizeSingleLine(body.subject, 160);
      const message = sanitizeMultiline(body.message, 4000);

      const fieldErrors: Record<string, string> = {};
      if (name.length < 2) fieldErrors.name = 'Please enter your name (at least 2 characters).';
      if (!isValidEmail(email)) fieldErrors.email = 'Please enter a valid email address.';
      if (subject.length < 2) fieldErrors.subject = 'Please specify a project or subject.';
      if (message.length < 10) fieldErrors.message = 'Please share a brief message (at least 10 characters).';

      if (Object.keys(fieldErrors).length > 0) {
        return res.status(400).json({
          ok: false,
          error: 'Please check the highlighted fields.',
          fieldErrors,
        });
      }

      const inquiry: InquiryRecord = {
        id: `MJA-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
        receivedAt: new Date().toISOString(),
        category,
        name,
        email,
        phone,
        timeline,
        subject,
        message,
      };

      const webhookUrl = process.env.CONTACT_WEBHOOK_URL?.trim();
      const resendApiKey = process.env.RESEND_API_KEY?.trim();
      const recipientEmail = process.env.CONTACT_RECIPIENT_EMAIL?.trim();

      let deliveryMode: 'email' | 'webhook' | 'stored' = 'stored';

      if (resendApiKey && recipientEmail) {
        const emailResponse = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'Portfolio Contact <onboarding@resend.dev>',
            to: [recipientEmail],
            reply_to: email,
            subject: `[${category}] ${subject} — ${name}`,
            text: `Category: ${category}\nName: ${name}\nEmail: ${email}\nPhone/WhatsApp: ${phone || 'N/A'}\nTimeline: ${timeline}\nSubject: ${subject}\n\nMessage:\n${message}\n\nReference ID: ${inquiry.id}`,
          }),
        });

        if (!emailResponse.ok) {
          return res.status(502).json({
            ok: false,
            error: 'Email delivery service returned an error. Please try emailing directly.',
          });
        }
        deliveryMode = 'email';
      } else if (webhookUrl) {
        let parsedUrl: URL;
        try {
          parsedUrl = new URL(webhookUrl);
        } catch {
          return res.status(500).json({
            ok: false,
            error: 'Server webhook configuration is invalid.',
          });
        }

        if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
          return res.status(500).json({
            ok: false,
            error: 'Server webhook protocol must be HTTP or HTTPS.',
          });
        }

        const webhookResponse = await fetch(parsedUrl.toString(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(inquiry),
        });

        if (!webhookResponse.ok) {
          return res.status(502).json({
            ok: false,
            error: 'Inquiry forwarding webhook did not accept the message. Please try emailing directly.',
          });
        }
        deliveryMode = 'webhook';
      }

      // Persist inquiry securely in server-side log
      const { inquiriesFile } = getSafeDataPaths();
      fs.appendFileSync(inquiriesFile, JSON.stringify(inquiry) + '\n', 'utf8');

      return res.status(200).json({
        ok: true,
        inquiryId: inquiry.id,
        deliveryMode,
        message:
          deliveryMode === 'email'
            ? 'Your message has been sent directly to Muhammad Jahangir Alam.'
            : deliveryMode === 'webhook'
              ? 'Your inquiry has been delivered to Muhammad Jahangir Alam.'
              : 'Your inquiry has been received and categorized for Muhammad Jahangir Alam.',
      });
    } catch (error) {
      console.error('Contact submission error:', error);
      return res.status(500).json({
        ok: false,
        error: 'An unexpected server error occurred while processing your message.',
      });
    }
  });

  app.get('/api/workspace/status', async (req: Request, res: Response) => {
    try {
      const authResult = await verifyOwnerAccessToken(req.headers.authorization);
      if (!authResult.ok) {
        return res.status(authResult.status).json({ ok: false, error: authResult.error });
      }

      const inquiries = readStoredInquiries();
      const syncedIds = readSyncedInquiryIds();
      const spreadsheet = await findLeadSpreadsheet(authResult.owner.token);

      const recentInquiries = [...inquiries]
        .reverse()
        .slice(0, 12)
        .map((inq) => ({
          ...inq,
          synced: syncedIds.has(inq.id),
        }));

      const syncedCount = inquiries.filter((inq) => syncedIds.has(inq.id)).length;

      return res.json({
        ok: true,
        ownerEmail: authResult.owner.email,
        totalInquiries: inquiries.length,
        syncedCount,
        pendingCount: Math.max(0, inquiries.length - syncedCount),
        spreadsheet,
        recentInquiries,
      });
    } catch (error) {
      console.error('Workspace status error:', error);
      return res.status(500).json({
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : 'Unable to check Google Drive & Sheets status.',
      });
    }
  });

  app.post('/api/workspace/sync-sheet', async (req: Request, res: Response) => {
    try {
      const authResult = await verifyOwnerAccessToken(req.headers.authorization);
      if (!authResult.ok) {
        return res.status(authResult.status).json({ ok: false, error: authResult.error });
      }

      const body = req.body ?? {};
      const targetInquiryId =
        typeof body.inquiryId === 'string' && body.inquiryId.trim().length > 0
          ? body.inquiryId.trim()
          : undefined;

      const inquiries = readStoredInquiries();
      const syncedIds = readSyncedInquiryIds();

      const result = await syncInquiriesToGoogleSheet(
        authResult.owner.token,
        inquiries,
        syncedIds,
        targetInquiryId
      );

      for (const id of result.newlySyncedIds) {
        syncedIds.add(id);
      }
      saveSyncedInquiryIds(syncedIds);

      const syncedCount = inquiries.filter((inq) => syncedIds.has(inq.id)).length;

      return res.json({
        ok: true,
        spreadsheet: result.spreadsheet,
        appendedCount: result.appendedCount,
        totalInquiries: inquiries.length,
        syncedCount,
        pendingCount: Math.max(0, inquiries.length - syncedCount),
      });
    } catch (error) {
      console.error('Workspace sync error:', error);
      return res.status(500).json({
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : 'Unable to sync inquiries to Google Sheets.',
      });
    }
  });

  if (!IS_PRODUCTION) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
