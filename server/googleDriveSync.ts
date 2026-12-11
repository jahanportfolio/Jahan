import ExcelJS from 'exceljs';
import type { InquiryRecord } from './contactService.ts';

export interface VerifiedOwner {
  email: string;
  name: string;
  token: string;
}

export interface DriveSheetFile {
  id: string;
  name: string;
  url: string;
  modifiedTime?: string;
}

export const SPREADSHEET_TITLE = 'MJA — Client Inquiries & Leads';
export const ALT_SPREADSHEET_TITLE = 'Untitled spreadsheet';
export const ALT_SPREADSHEET_TITLE_SHORT = 'Untitled';

function getOwnerEmail(): string {
  return (process.env.PORTFOLIO_OWNER_EMAIL || 'jahanportfolio@gmail.com').trim().toLowerCase();
}

function escapeSheetCell(value: string): string {
  const trimmed = value.trim();
  if (/^[=+\-@\t\r]/.test(trimmed)) {
    return `'${trimmed}`;
  }
  return trimmed;
}

function formatReadableDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
}

export async function verifyOwnerAccessToken(
  authHeader: string | undefined
): Promise<{ ok: true; owner: VerifiedOwner } | { ok: false; status: number; error: string }> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return {
      ok: false,
      status: 401,
      error: 'Please sign in with Google first to access Google Drive.',
    };
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return { ok: false, status: 401, error: 'Missing Google access token.' };
  }

  const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    return {
      ok: false,
      status: 401,
      error: 'Your Google session expired. Please sign in again.',
    };
  }

  const userInfo = (await response.json()) as {
    email?: string;
    email_verified?: boolean;
    name?: string;
  };

  if (!userInfo.email || !userInfo.email_verified) {
    return {
      ok: false,
      status: 403,
      error: 'A verified Google email address is required.',
    };
  }

  const expectedOwner = getOwnerEmail();
  if (userInfo.email.trim().toLowerCase() !== expectedOwner) {
    return {
      ok: false,
      status: 403,
      error: `Signed in as ${userInfo.email}. Please sign in with ${expectedOwner}.`,
    };
  }

  return {
    ok: true,
    owner: {
      email: userInfo.email,
      name: userInfo.name || 'Muhammad Jahangir Alam',
      token,
    },
  };
}

export async function findDriveSpreadsheet(token: string): Promise<DriveSheetFile | null> {
  const query = `(name = '${SPREADSHEET_TITLE.replace(/'/g, "\\'")}' or name = '${ALT_SPREADSHEET_TITLE}' or name = '${ALT_SPREADSHEET_TITLE_SHORT}') and mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false`;
  const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
    query
  )}&fields=files(id,name,webViewLink,modifiedTime)&orderBy=modifiedTime desc&pageSize=10`;

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Google Drive lookup failed (${response.status}): ${errText}`);
  }

  const data = (await response.json()) as {
    files?: Array<{ id: string; name: string; webViewLink?: string; modifiedTime?: string }>;
  };

  const files = data.files || [];
  if (files.length === 0) return null;

  const preferred =
    files.find((f) => f.name === SPREADSHEET_TITLE) ||
    files.find((f) => f.name === ALT_SPREADSHEET_TITLE) ||
    files.find((f) => f.name === ALT_SPREADSHEET_TITLE_SHORT) ||
    files[0];

  return {
    id: preferred.id,
    name: preferred.name,
    url: preferred.webViewLink || `https://docs.google.com/spreadsheets/d/${preferred.id}/edit`,
    modifiedTime: preferred.modifiedTime,
  };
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

async function fetchExistingInquiriesFromDrive(
  token: string,
  fileId: string
): Promise<InquiryRecord[]> {
  try {
    const res = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}/export?mimeType=text/csv`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    if (!res.ok) return [];
    const csvText = await res.text();
    const rows = parseCsvRows(csvText);
    const recovered: InquiryRecord[] = [];

    for (let r = 0; r < rows.length; r++) {
      const cols = rows[r];
      const col0 = (cols[0] || '').trim();
      const col1 = (cols[1] || '').trim();
      const col8 = (cols[8] || '').trim();
      const col9 = (cols[9] || '').trim();

      if (col8.startsWith('MJA-')) {
        // Exact 7+2 sheet format: Name | Email | Service Category | Phone / WhatsApp | Project / Subject | Timeline / Scope | Message | Submitted At | Reference ID
        recovered.push({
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
        // Previous 10-col format with S.No.
        recovered.push({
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
        // Legacy format
        recovered.push({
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
        // Preserve manually entered rows from Untitled spreadsheet
        recovered.push({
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
    return recovered;
  } catch {
    return [];
  }
}

export async function buildInquiryWorkbookBuffer(inquiries: InquiryRecord[]): Promise<Buffer> {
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

  // Row 1: Title Banner
  sheet.mergeCells('A1:I1');
  const titleCell = sheet.getCell('A1');
  titleCell.value = 'MUHAMMAD JAHANGIR ALAM — CLIENT INQUIRIES';
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0B1526' } };
  titleCell.font = { name: 'Arial', size: 13, bold: true, color: { argb: 'FFFFFFFF' } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  sheet.getRow(1).height = 30;

  // Row 2: Exact Header Row matching user's Untitled spreadsheet A..G + Submitted At / Reference ID
  const headers = [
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
  const headerRow = sheet.getRow(2);
  headerRow.values = headers;
  headerRow.height = 28;
  headerRow.eachCell((cell) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1D4ED8' } };
    cell.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FF1E3A8A' } },
      bottom: { style: 'thin', color: { argb: 'FF1E3A8A' } },
      left: { style: 'thin', color: { argb: 'FF1E3A8A' } },
      right: { style: 'thin', color: { argb: 'FF1E3A8A' } },
    };
  });

  sheet.autoFilter = 'A2:I2';

  inquiries.forEach((inq, idx) => {
    const row = sheet.getRow(3 + idx);
    row.values = [
      escapeSheetCell(inq.name),
      escapeSheetCell(inq.email),
      escapeSheetCell(inq.category),
      escapeSheetCell(inq.phone || '—'),
      escapeSheetCell(inq.subject),
      escapeSheetCell(inq.timeline || 'To Be Discussed'),
      escapeSheetCell(inq.message),
      formatReadableDate(inq.receivedAt),
      escapeSheetCell(inq.id),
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

export async function syncInquiriesViaGoogleDrive(
  token: string,
  localInquiries: InquiryRecord[]
): Promise<{ file: DriveSheetFile; totalRows: number; newlyAdded: number }> {
  const existingFile = await findDriveSpreadsheet(token);
  const existingDriveRows = existingFile
    ? await fetchExistingInquiriesFromDrive(token, existingFile.id)
    : [];

  const mergedMap = new Map<string, InquiryRecord>();
  for (const row of existingDriveRows) mergedMap.set(row.id, row);
  let newlyAdded = 0;
  for (const row of localInquiries) {
    if (!mergedMap.has(row.id)) newlyAdded += 1;
    mergedMap.set(row.id, row);
  }

  const mergedList = Array.from(mergedMap.values()).sort((a, b) =>
    a.receivedAt.localeCompare(b.receivedAt)
  );
  const xlsxBuffer = await buildInquiryWorkbookBuffer(mergedList);

  const boundary = `mja_drive_boundary_${Date.now().toString(36)}`;
  const targetName = existingFile ? existingFile.name : SPREADSHEET_TITLE;
  const metadata = existingFile
    ? { name: targetName }
    : {
        name: targetName,
        mimeType: 'application/vnd.google-apps.spreadsheet',
      };

  const partHeader = Buffer.from(
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(
      metadata
    )}\r\n--${boundary}\r\nContent-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet\r\n\r\n`,
    'utf8'
  );
  const partFooter = Buffer.from(`\r\n--${boundary}--\r\n`, 'utf8');
  const multipartBody = Buffer.concat([partHeader, xlsxBuffer, partFooter]);

  const uploadUrl = existingFile
    ? `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(
        existingFile.id
      )}?uploadType=multipart&fields=id,name,webViewLink,modifiedTime`
    : 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink,modifiedTime';

  const uploadRes = await fetch(uploadUrl, {
    method: existingFile ? 'PATCH' : 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body: multipartBody,
  });

  if (!uploadRes.ok) {
    const errText = await uploadRes.text();
    throw new Error(`Google Drive spreadsheet sync failed (${uploadRes.status}): ${errText}`);
  }

  const saved = (await uploadRes.json()) as {
    id: string;
    name: string;
    webViewLink?: string;
    modifiedTime?: string;
  };

  return {
    file: {
      id: saved.id,
      name: saved.name || targetName,
      url: saved.webViewLink || `https://docs.google.com/spreadsheets/d/${saved.id}/edit`,
      modifiedTime: saved.modifiedTime,
    },
    totalRows: mergedList.length,
    newlyAdded: existingFile ? newlyAdded : mergedList.length,
  };
}
