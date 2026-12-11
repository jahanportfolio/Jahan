import fs from 'fs';
import os from 'os';
import path from 'path';

interface ApiReq {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
}

interface ApiRes {
  status: (code: number) => ApiRes;
  json: (data: unknown) => void;
  setHeader?: (name: string, value: string) => void;
}

const SPREADSHEET_TITLE = 'MJA — Client Inquiries & Leads';
const ALT_SPREADSHEET_TITLE = 'Untitled spreadsheet';
const ALT_SPREADSHEET_TITLE_SHORT = 'Untitled';

function readTmpInquiries() {
  try {
    const file = path.resolve(os.tmpdir(), 'mja-portfolio-data', 'inquiries.jsonl');
    if (!fs.existsSync(file)) return [];
    return fs
      .readFileSync(file, 'utf8')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        try {
          return JSON.parse(line) as Record<string, unknown>;
        } catch {
          return null;
        }
      })
      .filter((item): item is Record<string, unknown> => Boolean(item && item.id));
  } catch {
    return [];
  }
}

export default async function handler(req: ApiReq, res: ApiRes) {
  if (req.method !== 'GET') {
    res.setHeader?.('Allow', 'GET');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  try {
    const rawAuth = req.headers.authorization;
    const authHeader = typeof rawAuth === 'string' ? rawAuth : Array.isArray(rawAuth) ? rawAuth[0] : '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ ok: false, error: 'Please sign in with Google first.' });
    }
    const token = authHeader.slice('Bearer '.length).trim();

    const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!userRes.ok) {
      return res.status(401).json({ ok: false, error: 'Google session expired. Please sign in again.' });
    }
    const userInfo = (await userRes.json()) as { email?: string; email_verified?: boolean };
    const expectedOwner = (process.env.PORTFOLIO_OWNER_EMAIL || 'jahanportfolio@gmail.com')
      .trim()
      .toLowerCase();

    if (!userInfo.email || !userInfo.email_verified || userInfo.email.trim().toLowerCase() !== expectedOwner) {
      return res.status(403).json({
        ok: false,
        error: `Please sign in with ${expectedOwner} to manage your Google Drive.`,
      });
    }

    const query = `(name = '${SPREADSHEET_TITLE.replace(/'/g, "\\'")}' or name = '${ALT_SPREADSHEET_TITLE}' or name = '${ALT_SPREADSHEET_TITLE_SHORT}') and mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false`;
    const driveRes = await fetch(
      `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
        query
      )}&fields=files(id,name,webViewLink,modifiedTime)&orderBy=modifiedTime desc&pageSize=10`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    if (!driveRes.ok) {
      const txt = await driveRes.text();
      throw new Error(`Google Drive lookup failed (${driveRes.status}): ${txt}`);
    }

    const driveData = (await driveRes.json()) as {
      files?: Array<{ id: string; name: string; webViewLink?: string; modifiedTime?: string }>;
    };
    const files = driveData.files || [];
    const file =
      files.find((f) => f.name === SPREADSHEET_TITLE) ||
      files.find((f) => f.name === ALT_SPREADSHEET_TITLE) ||
      files.find((f) => f.name === ALT_SPREADSHEET_TITLE_SHORT) ||
      files[0];
    const inquiries = readTmpInquiries();

    return res.status(200).json({
      ok: true,
      ownerEmail: userInfo.email,
      autoWebhookConfigured: Boolean(process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim()),
      totalInquiries: inquiries.length,
      driveFile: file
        ? {
            id: file.id,
            name: file.name,
            url: file.webViewLink || `https://docs.google.com/spreadsheets/d/${file.id}/edit`,
            modifiedTime: file.modifiedTime,
          }
        : null,
      recentInquiries: [...inquiries].reverse().slice(0, 15),
    });
  } catch (error) {
    console.error('Vercel /api/drive/status error:', error);
    return res.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : 'Unable to check Google Drive status.',
    });
  }
}
