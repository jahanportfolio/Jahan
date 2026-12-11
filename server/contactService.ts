import fs from 'fs';
import os from 'os';
import path from 'path';

export interface InquiryRecord {
  id: string;
  receivedAt: string;
  category: string;
  name: string;
  email: string;
  phone: string;
  timeline: string;
  subject: string;
  message: string;
  status?: string;
}

export const ALLOWED_CATEGORIES = new Set([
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

export function getClientIpFromHeaders(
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

export function isRateLimited(ip: string): boolean {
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

export function validateOutboundWebhookUrl(rawUrl: string): URL | null {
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

export function getSafeDataPaths() {
  const preferTmp =
    process.env.VERCEL === '1' ||
    process.env.VERCEL === 'true' ||
    Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME);

  const baseCandidates = preferTmp
    ? [path.resolve(os.tmpdir(), 'mja-portfolio-data')]
    : [path.resolve(process.cwd(), 'data'), path.resolve(os.tmpdir(), 'mja-portfolio-data')];

  for (const dataDir of baseCandidates) {
    try {
      fs.mkdirSync(dataDir, { recursive: true });
      const inquiriesFile = path.resolve(dataDir, 'inquiries.jsonl');
      if (!inquiriesFile.startsWith(dataDir + path.sep)) {
        continue;
      }
      return { dataDir, inquiriesFile };
    } catch {
      // Fall back to /tmp if current working directory is read-only
    }
  }

  throw new Error('Unable to resolve writable data directory');
}

export function readStoredInquiries(): InquiryRecord[] {
  try {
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
        // Ignore malformed JSONL line
      }
    }
    return results;
  } catch {
    return [];
  }
}

export interface ContactSubmissionResult {
  status: number;
  body: {
    ok: boolean;
    inquiryId?: string;
    message?: string;
    error?: string;
    fieldErrors?: Record<string, string>;
  };
}

export async function processContactSubmission(
  rawBody: unknown,
  clientIp: string
): Promise<ContactSubmissionResult> {
  if (isRateLimited(clientIp)) {
    return {
      status: 429,
      body: {
        ok: false,
        error: 'Too many inquiries submitted recently. Please wait a few minutes before trying again.',
      },
    };
  }

  const body = (rawBody && typeof rawBody === 'object' ? rawBody : {}) as Record<string, unknown>;
  const honeypot = typeof body.companyWebsite === 'string' ? body.companyWebsite.trim() : '';
  if (honeypot.length > 0) {
    return {
      status: 400,
      body: {
        ok: false,
        error: 'Submission rejected by spam protection.',
      },
    };
  }

  const formStartedAt = typeof body.formStartedAt === 'number' ? body.formStartedAt : 0;
  if (formStartedAt > 0 && Date.now() - formStartedAt < 1000) {
    return {
      status: 400,
      body: {
        ok: false,
        error: 'Submission occurred too quickly. Please review your message and try again.',
      },
    };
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
    return {
      status: 400,
      body: {
        ok: false,
        error: 'Please check the highlighted fields.',
        fieldErrors,
      },
    };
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

  const sheetsWebhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL?.trim();
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const recipientEmail = process.env.CONTACT_RECIPIENT_EMAIL?.trim();

  // 1. Silent server-side Google Drive / Google Sheets delivery
  if (sheetsWebhookUrl) {
    const parsedSheetsUrl = validateOutboundWebhookUrl(sheetsWebhookUrl);
    if (parsedSheetsUrl) {
      try {
        const sheetsRes = await fetch(parsedSheetsUrl.toString(), {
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
        const contentType = sheetsRes.headers.get('content-type') || '';
        if (!sheetsRes.ok || !contentType.includes('application/json')) {
          console.error(
            `Google Sheets webhook unexpected response (${sheetsRes.status}, ${contentType})`
          );
        }
      } catch (err) {
        console.error('Google Sheets webhook error:', err);
      }
    }
  }

  // 2. Optional Resend Email Delivery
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

  // 3. Optional Custom Webhook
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

  // 4. Local/temp backup persistence
  try {
    const { inquiriesFile } = getSafeDataPaths();
    fs.appendFileSync(inquiriesFile, JSON.stringify(inquiry) + '\n', 'utf8');
  } catch (err) {
    console.error('Local persistence warning:', err);
  }

  return {
    status: 200,
    body: {
      ok: true,
      inquiryId: inquiry.id,
      message: 'Thank you! Your message has been sent directly to Muhammad Jahangir Alam.',
    },
  };
}
