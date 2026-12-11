import fs from 'fs';
import os from 'os';
import path from 'path';

interface ApiReq {
  method?: string;
  body?: unknown;
  headers: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
}

interface ApiRes {
  status: (code: number) => ApiRes;
  json: (data: unknown) => void;
  setHeader?: (name: string, value: string) => void;
}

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
const RATE_LIMIT_MAX_REQUESTS = 8;

function getClientIp(
  headers: Record<string, string | string[] | undefined>,
  fallbackIp?: string
): string {
  const forwarded = headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].split(',')[0].trim();
  }
  return fallbackIp || 'unknown';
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

function escapeSheetCell(value: string): string {
  const trimmed = value.trim();
  if (/^[=+\-@\t\r]/.test(trimmed)) {
    return `'${trimmed}`;
  }
  return trimmed;
}

function isPrivateOrBlockedHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '::1' ||
    host === '[::1]' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '169.254.169.254' ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return true;
  }
  if (/^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host)) {
    return true;
  }
  const match172 = host.match(/^172\.(\d+)\./);
  if (match172) {
    const second = Number(match172[1]);
    if (second >= 16 && second <= 31) return true;
  }
  return false;
}

function validateOutboundWebhookUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    if (isPrivateOrBlockedHost(parsed.hostname)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export default async function handler(req: ApiReq, res: ApiRes) {
  if (req.method !== 'POST') {
    res.setHeader?.('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  try {
    let rawBody: unknown = req.body;
    if (typeof req.body === 'string') {
      try {
        rawBody = JSON.parse(req.body);
      } catch {
        rawBody = {};
      }
    }

    const clientIp = getClientIp(req.headers, req.socket?.remoteAddress);
    if (isRateLimited(clientIp)) {
      return res.status(429).json({
        ok: false,
        error: 'Too many inquiries submitted recently. Please wait a few minutes before trying again.',
      });
    }

    const body = (rawBody && typeof rawBody === 'object' ? rawBody : {}) as Record<string, unknown>;
    const honeypot = typeof body.companyWebsite === 'string' ? body.companyWebsite.trim() : '';
    if (honeypot.length > 0) {
      return res.status(400).json({ ok: false, error: 'Submission rejected by spam protection.' });
    }

    const formStartedAt = typeof body.formStartedAt === 'number' ? body.formStartedAt : 0;
    if (formStartedAt > 0 && Date.now() - formStartedAt < 1000) {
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
    if (message.length < 10) {
      fieldErrors.message = 'Please share a brief message (at least 10 characters).';
    }
    if (body.confirmed === false) {
      fieldErrors.confirmed = 'Please confirm your details before sending.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      return res.status(400).json({
        ok: false,
        error: 'Please check the highlighted fields.',
        fieldErrors,
      });
    }

    const inquiry = {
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

    const sheetsWebhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();
    const webhookUrl = process.env.CONTACT_WEBHOOK_URL?.trim();
    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    const recipientEmail = process.env.CONTACT_RECIPIENT_EMAIL?.trim();

    if (sheetsWebhookUrl) {
      const parsedSheetsUrl = validateOutboundWebhookUrl(sheetsWebhookUrl);
      if (parsedSheetsUrl) {
        try {
          await fetch(parsedSheetsUrl.toString(), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            redirect: 'follow',
            body: JSON.stringify({
              action: 'appendInquiry',
              spreadsheetTitle: 'MJA — Client Inquiries & Leads',
              id: escapeSheetCell(inquiry.id),
              receivedAt: escapeSheetCell(inquiry.receivedAt),
              category: escapeSheetCell(inquiry.category),
              name: escapeSheetCell(inquiry.name),
              email: escapeSheetCell(inquiry.email),
              phone: escapeSheetCell(inquiry.phone),
              timeline: escapeSheetCell(inquiry.timeline),
              subject: escapeSheetCell(inquiry.subject),
              message: escapeSheetCell(inquiry.message),
            }),
          });
        } catch (err) {
          console.error('Google Sheets webhook error:', err);
        }
      }
    }

    if (resendApiKey && recipientEmail) {
      try {
        await fetch('https://api.resend.com/emails', {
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
      } catch (err) {
        console.error('Resend email error:', err);
      }
    }

    if (webhookUrl) {
      const parsedUrl = validateOutboundWebhookUrl(webhookUrl);
      if (parsedUrl) {
        try {
          await fetch(parsedUrl.toString(), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            redirect: 'follow',
            body: JSON.stringify(inquiry),
          });
        } catch (err) {
          console.error('Custom webhook error:', err);
        }
      }
    }

    try {
      const dataDir = path.resolve(os.tmpdir(), 'mja-portfolio-data');
      fs.mkdirSync(dataDir, { recursive: true });
      fs.appendFileSync(
        path.resolve(dataDir, 'inquiries.jsonl'),
        JSON.stringify(inquiry) + '\n',
        'utf8'
      );
    } catch {
      // Non-fatal in ephemeral serverless containers
    }

    return res.status(200).json({
      ok: true,
      inquiryId: inquiry.id,
      message: 'Thank you! Your message has been sent directly to Muhammad Jahangir Alam.',
    });
  } catch (error) {
    console.error('Vercel /api/contact error:', error);
    return res.status(500).json({
      ok: false,
      error: 'Unable to process your inquiry right now. Please try WhatsApp or email directly.',
    });
  }
}
