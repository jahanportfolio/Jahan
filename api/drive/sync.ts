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

const SPREADSHEET_TITLE = 'MJA — Client Inquiries & Leads';
const ALT_SPREADSHEET_TITLE = 'Untitled spreadsheet';
const ALT_SPREADSHEET_TITLE_SHORT = 'Untitled';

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

function parseCsvRows(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    if (inQuotes) {
      if (ch === '"' && csvText[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && csvText[i + 1] === '\n') i += 1;
      row.push(cell);
      if (row.some((c) => c.trim().length > 0)) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    if (row.some((c) => c.trim().length > 0)) rows.push(row);
  }
  return rows;
}

async function buildXlsxBuffer(inquiries: InquiryRecord[]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Muhammad Jahangir Alam Portfolio';
  workbook.created = new Date();
  workbook.modified = new Date();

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
  const titleCell = sheet.getCell('A1');
  titleCell.value = 'MUHAMMAD JAHANGIR ALAM — CLIENT INQUIRIES';
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0B1526' } };
  titleCell.font = { name: 'Arial', size: 13, bold: true, color: { argb: 'FFFFFFFF' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  sheet.getRow(1).height = 30;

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
  headerRow.height = 28;
  headerRow.eachCell((cell) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1D4ED8' } };
    cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
  });
  sheet.autoFilter = 'A2:I2';

  inquiries.forEach((inq, idx) => {
    const row = sheet.getRow(3 + idx);
    row.values = [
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
    const bgArgb = idx % 2 === 0 ? 'FFFFFFFF' : 'FFF3F7FE';
    row.eachCell((cell, colNum) => {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgArgb } };
      cell.font = {
        name: 'Arial',
        size: 10,
        bold: colNum === 1 || colNum === 3,
        color: { argb: colNum === 3 ? 'FF1D4ED8' : 'FF0F172A' },
      };
      cell.alignment = { vertical: 'top', horizontal: 'left', wrapText: true };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
        right: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      };
    });
  });

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}

export default async function handler(req: ApiReq, res: ApiRes) {
  if (req.method !== 'POST') {
    res.setHeader?.('Allow', 'POST');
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
        error: `Please sign in with ${expectedOwner} to update Google Drive.`,
      });
    }

    const query = `(name = '${SPREADSHEET_TITLE.replace(/'/g, "\\'")}' or name = '${ALT_SPREADSHEET_TITLE}' or name = '${ALT_SPREADSHEET_TITLE_SHORT}') and mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false`;
    const findRes = await fetch(
      `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
        query
      )}&fields=files(id,name,webViewLink)&orderBy=modifiedTime desc&pageSize=10`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const findData = findRes.ok
      ? ((await findRes.json()) as { files?: Array<{ id: string; name: string; webViewLink?: string }> })
      : { files: [] };
    const files = findData.files || [];
    const existingFile =
      files.find((f) => f.name === SPREADSHEET_TITLE) ||
      files.find((f) => f.name === ALT_SPREADSHEET_TITLE) ||
      files.find((f) => f.name === ALT_SPREADSHEET_TITLE_SHORT) ||
      files[0];

    const merged = new Map<string, InquiryRecord>();
    if (existingFile) {
      const exportRes = await fetch(
        `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(existingFile.id)}/export?mimeType=text/csv`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (exportRes.ok) {
        const csv = await exportRes.text();
        const rows = parseCsvRows(csv);
        for (let r = 0; r < rows.length; r++) {
          const cols = rows[r];
          const col0 = (cols[0] || '').trim();
          const col1 = (cols[1] || '').trim();
          const col8 = (cols[8] || '').trim();
          const col9 = (cols[9] || '').trim();

          if (col8.startsWith('MJA-')) {
            merged.set(col8, {
              id: col8,
              name: col0 || 'Client',
              email: col1,
              category: (cols[2] || '').trim() || 'General Inquiry',
              phone: (cols[3] || '').trim(),
              subject: (cols[4] || '').trim() || 'Inquiry',
              timeline: (cols[5] || '').trim() || 'To Be Discussed',
              message: (cols[6] || '').trim(),
              receivedAt: (cols[7] || '').trim() || new Date().toISOString(),
            });
          } else if (col9.startsWith('MJA-')) {
            merged.set(col9, {
              id: col9,
              name: col1 || 'Client',
              email: (cols[2] || '').trim(),
              category: (cols[3] || '').trim() || 'General Inquiry',
              phone: (cols[4] || '').trim(),
              subject: (cols[5] || '').trim() || 'Inquiry',
              timeline: (cols[6] || '').trim() || 'To Be Discussed',
              message: (cols[7] || '').trim(),
              receivedAt: col8 || new Date().toISOString(),
            });
          } else if (col0.startsWith('MJA-')) {
            merged.set(col0, {
              id: col0,
              receivedAt: col1 || new Date().toISOString(),
              name: (cols[2] || '').trim() || 'Client',
              email: (cols[3] || '').trim(),
              category: (cols[4] || '').trim() || 'General Inquiry',
              phone: (cols[5] || '').trim(),
              timeline: (cols[6] || '').trim() || 'To Be Discussed',
              subject: (cols[7] || '').trim() || 'Inquiry',
              message: col8,
            });
          } else if (col0 && col1.includes('@') && col0.toLowerCase() !== 'name') {
            merged.set(`MJA-ROW-${r + 1}`, {
              id: `MJA-ROW-${r + 1}`,
              name: col0,
              email: col1,
              category: (cols[2] || '').trim() || 'General Inquiry',
              phone: (cols[3] || '').trim(),
              subject: (cols[4] || '').trim() || 'Inquiry',
              timeline: (cols[5] || '').trim() || 'To Be Discussed',
              message: (cols[6] || '').trim(),
              receivedAt: (cols[7] || '').trim() || new Date().toISOString(),
            });
          }
        }
      }
    }

    const localInquiries = readTmpInquiries();
    let newlyAdded = 0;
    for (const item of localInquiries) {
      if (!merged.has(item.id)) newlyAdded += 1;
      merged.set(item.id, item);
    }

    const list = Array.from(merged.values()).sort((a, b) => a.receivedAt.localeCompare(b.receivedAt));
    const xlsxBuffer = await buildXlsxBuffer(list);

    const boundary = `mja_drive_${Date.now().toString(36)}`;
    const targetName = existingFile ? existingFile.name : SPREADSHEET_TITLE;
    const metadata = existingFile
      ? { name: targetName }
      : { name: targetName, mimeType: 'application/vnd.google-apps.spreadsheet' };

    const partHeader = Buffer.from(
      `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(
        metadata
      )}\r\n--${boundary}\r\nContent-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet\r\n\r\n`,
      'utf8'
    );
    const partFooter = Buffer.from(`\r\n--${boundary}--\r\n`, 'utf8');
    const body = Buffer.concat([partHeader, xlsxBuffer, partFooter]);

    const uploadRes = await fetch(
      existingFile
        ? `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(existingFile.id)}?uploadType=multipart&fields=id,name,webViewLink,modifiedTime`
        : 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink,modifiedTime',
      {
        method: existingFile ? 'PATCH' : 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body,
      }
    );

    if (!uploadRes.ok) {
      const errTxt = await uploadRes.text();
      throw new Error(`Google Drive sync failed (${uploadRes.status}): ${errTxt}`);
    }

    const saved = (await uploadRes.json()) as {
      id: string;
      name: string;
      webViewLink?: string;
      modifiedTime?: string;
    };

    return res.status(200).json({
      ok: true,
      driveFile: {
        id: saved.id,
        name: saved.name || targetName,
        url: saved.webViewLink || `https://docs.google.com/spreadsheets/d/${saved.id}/edit`,
        modifiedTime: saved.modifiedTime,
      },
      totalRows: list.length,
      newlyAdded: existingFile ? newlyAdded : list.length,
    });
  } catch (error) {
    console.error('Vercel /api/drive/sync error:', error);
    return res.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : 'Unable to sync Google Drive sheet.',
    });
  }
}
