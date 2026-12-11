import ExcelJS from 'exceljs';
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
  send?: (body: Buffer) => void;
  setHeader?: (name: string, value: string) => void;
}

interface InquiryRecord {
  id: string;
  receivedAt: string;
  category: string;
  name: string;
  email: string;
  phone: string;
  timeline: string;
  subject: string;
  message: string;
}

function escapeCell(val: string): string {
  const t = val.trim();
  return /^[=+\-@\t\r]/.test(t) ? `'${t}` : t;
}

function formatReadableDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
}

function readTmpInquiries(): InquiryRecord[] {
  try {
    const file = path.resolve(os.tmpdir(), 'mja-portfolio-data', 'inquiries.jsonl');
    if (!fs.existsSync(file)) return [];
    const results: InquiryRecord[] = [];
    for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
      const t = line.trim();
      if (!t) continue;
      try {
        const parsed = JSON.parse(t) as Partial<InquiryRecord>;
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
        error: `Please sign in with ${expectedOwner} to download inquiries.`,
      });
    }

    const inquiries = readTmpInquiries();
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Client Inquiries', {
      views: [{ state: 'frozen', ySplit: 2 }],
    });
    sheet.columns = [
      { key: 'name', width: 22 },
      { key: 'email', width: 28 },
      { key: 'category', width: 28 },
      { key: 'phone', width: 18 },
      { key: 'subject', width: 28 },
      { key: 'timeline', width: 20 },
      { key: 'message', width: 52 },
      { key: 'receivedAt', width: 22 },
      { key: 'id', width: 24 },
    ];
    sheet.mergeCells('A1:I1');
    sheet.getCell('A1').value = 'MUHAMMAD JAHANGIR ALAM — CLIENT INQUIRIES';
    const headerRow = sheet.getRow(2);
    headerRow.values = [
      'Name',
      'Email',
      'Service Category',
      'Phone / WhatsApp',
      'Project / Subject',
      'Timeline / Scope',
      'Message',
      'Submitted At',
      'Reference ID',
    ];
    inquiries.forEach((inq, idx) => {
      sheet.getRow(3 + idx).values = [
        escapeCell(inq.name),
        escapeCell(inq.email),
        escapeCell(inq.category),
        escapeCell(inq.phone || '—'),
        escapeCell(inq.subject),
        escapeCell(inq.timeline || 'To Be Discussed'),
        escapeCell(inq.message),
        formatReadableDate(inq.receivedAt),
        escapeCell(inq.id),
      ];
    });

    const buffer = Buffer.from(await workbook.xlsx.writeBuffer());
    res.setHeader?.(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader?.(
      'Content-Disposition',
      'attachment; filename="MJA-Client-Inquiries-Leads.xlsx"'
    );
    res.status(200);
    if (res.send) {
      return res.send(buffer);
    }
    return res.json({ ok: true });
  } catch (error) {
    console.error('Vercel /api/drive/export error:', error);
    return res.status(500).json({ ok: false, error: 'Unable to export Excel workbook.' });
  }
}
