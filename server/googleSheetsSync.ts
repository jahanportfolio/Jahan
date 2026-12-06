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
}

export interface VerifiedOwner {
  email: string;
  name: string;
  token: string;
}

export interface SpreadsheetSummary {
  id: string;
  name: string;
  url: string;
}

const SPREADSHEET_TITLE = 'MJA — Client Inquiries & Leads';
const ALL_INQUIRIES_SHEET = 'All Inquiries';
const SUMMARY_SHEET = 'Category Summary';

const INQUIRY_CATEGORIES = [
  'Web Platform & E-Commerce',
  'AI & Automation Systems',
  'UI/UX & Brand Design',
  'SEO & Digital Growth',
  'Software Consulting / Venture',
  'Video Editing & Media',
  'General Inquiry',
];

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
      error: 'Please sign in with Google first to connect Google Drive & Sheets.',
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
      error: 'Your Google session expired. Please sign in with Google again.',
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
      error: `Signed in as ${userInfo.email}. Please sign in with ${expectedOwner} to manage your portfolio Drive & Sheets.`,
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

export async function findLeadSpreadsheet(token: string): Promise<SpreadsheetSummary | null> {
  const query = `name = '${SPREADSHEET_TITLE.replace(/'/g, "\\'")}' and mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false`;
  const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
    query
  )}&fields=files(id,name,webViewLink)&orderBy=modifiedTime desc&pageSize=1`;

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Google Drive lookup failed (${response.status}): ${errText}`);
  }

  const data = (await response.json()) as {
    files?: Array<{ id: string; name: string; webViewLink?: string }>;
  };

  const file = data.files?.[0];
  if (!file) return null;

  return {
    id: file.id,
    name: file.name,
    url: file.webViewLink || `https://docs.google.com/spreadsheets/d/${file.id}/edit`,
  };
}

async function createAndFormatSpreadsheet(token: string): Promise<SpreadsheetSummary> {
  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title: SPREADSHEET_TITLE,
        locale: 'en_US',
        timeZone: 'Asia/Karachi',
      },
      sheets: [
        {
          properties: {
            title: ALL_INQUIRIES_SHEET,
            index: 0,
            tabColor: { red: 0.114, green: 0.306, blue: 0.847 },
            gridProperties: {
              rowCount: 1000,
              columnCount: 10,
              frozenRowCount: 5,
            },
          },
        },
        {
          properties: {
            title: SUMMARY_SHEET,
            index: 1,
            tabColor: { red: 0.043, green: 0.082, blue: 0.149 },
            gridProperties: {
              rowCount: 40,
              columnCount: 4,
              frozenRowCount: 4,
            },
          },
        },
      ],
    }),
  });

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Unable to create Google Sheet (${createRes.status}): ${errText}`);
  }

  const created = (await createRes.json()) as {
    spreadsheetId: string;
    spreadsheetUrl: string;
    sheets: Array<{ properties: { sheetId: number; title: string } }>;
  };

  const mainSheetId =
    created.sheets.find((s) => s.properties.title === ALL_INQUIRIES_SHEET)?.properties.sheetId ??
    created.sheets[0].properties.sheetId;
  const summarySheetId =
    created.sheets.find((s) => s.properties.title === SUMMARY_SHEET)?.properties.sheetId ??
    created.sheets[1].properties.sheetId;

  // Populate Header Banner, Column Headers & Summary Formulas
  const mainBannerRows = [
    ['MUHAMMAD JAHANGIR ALAM — CLIENT INQUIRIES & LEADS'],
    [
      'Portfolio "Let\'s Talk" Tracker · Categorized Project Inquiries · Drive Owner: jahanportfolio@gmail.com',
    ],
    [
      '= "Total Inquiries: " & COUNTA(A6:A1000) & "    |    AI & Automation: " & COUNTIF(E6:E1000, "*AI*") & "    |    Web & E-Commerce: " & COUNTIF(E6:E1000, "*Web*") & "    |    New Leads: " & COUNTIF(J6:J1000, "New")',
    ],
    [''],
    [
      'Reference ID',
      'Date & Time',
      'Client Name',
      'Email Address',
      'Category',
      'Phone / WhatsApp',
      'Timeline / Scope',
      'Project / Subject',
      'Message / Requirements',
      'Status',
    ],
  ];

  const summaryRows: Array<Array<string>> = [
    ['INQUIRY BREAKDOWN BY CATEGORY'],
    ['Live Categorized Lead Analytics — Muhammad Jahangir Alam Portfolio'],
    ['= "Total Recorded Inquiries: " & SUM(B5:B11)'],
    ['Category', 'Total Leads', 'Share (%)', 'Latest Action Focus'],
    ...INQUIRY_CATEGORIES.map((cat, idx) => {
      const rowNum = 5 + idx;
      return [
        cat,
        `=COUNTIF('${ALL_INQUIRIES_SHEET}'!E6:E1000, A${rowNum})`,
        `=IF(SUM($B$5:$B$11)>0, B${rowNum}/SUM($B$5:$B$11), 0)`,
        'Active Portfolio Pipeline',
      ];
    }),
    ['TOTAL', '=SUM(B5:B11)', '=IF(B12>0, 1, 0)', 'All Categories Combined'],
  ];

  const valuesRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${created.spreadsheetId}/values:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: [
          {
            range: `'${ALL_INQUIRIES_SHEET}'!A1:J5`,
            values: mainBannerRows,
          },
          {
            range: `'${SUMMARY_SHEET}'!A1:D12`,
            values: summaryRows,
          },
        ],
      }),
    }
  );

  if (!valuesRes.ok) {
    const errText = await valuesRes.text();
    throw new Error(`Unable to write sheet headers (${valuesRes.status}): ${errText}`);
  }

  // Column widths for All Inquiries (px)
  const mainColWidths = [155, 155, 175, 220, 210, 155, 165, 230, 380, 125];
  const summaryColWidths = [260, 130, 130, 240];

  const requests = [
    // Merge top 3 banner rows in All Inquiries
    ...[0, 1, 2].map((rowIdx) => ({
      mergeCells: {
        range: {
          sheetId: mainSheetId,
          startRowIndex: rowIdx,
          endRowIndex: rowIdx + 1,
          startColumnIndex: 0,
          endColumnIndex: 10,
        },
        mergeType: 'MERGE_ALL',
      },
    })),
    // Merge top 3 banner rows in Summary
    ...[0, 1, 2].map((rowIdx) => ({
      mergeCells: {
        range: {
          sheetId: summarySheetId,
          startRowIndex: rowIdx,
          endRowIndex: rowIdx + 1,
          startColumnIndex: 0,
          endColumnIndex: 4,
        },
        mergeType: 'MERGE_ALL',
      },
    })),
    // Row heights for All Inquiries
    {
      updateDimensionProperties: {
        range: { sheetId: mainSheetId, dimension: 'ROWS', startIndex: 0, endIndex: 1 },
        properties: { pixelSize: 44 },
        fields: 'pixelSize',
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId: mainSheetId, dimension: 'ROWS', startIndex: 1, endIndex: 2 },
        properties: { pixelSize: 28 },
        fields: 'pixelSize',
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId: mainSheetId, dimension: 'ROWS', startIndex: 2, endIndex: 3 },
        properties: { pixelSize: 30 },
        fields: 'pixelSize',
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId: mainSheetId, dimension: 'ROWS', startIndex: 3, endIndex: 4 },
        properties: { pixelSize: 12 },
        fields: 'pixelSize',
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId: mainSheetId, dimension: 'ROWS', startIndex: 4, endIndex: 5 },
        properties: { pixelSize: 36 },
        fields: 'pixelSize',
      },
    },
    // Column widths All Inquiries
    ...mainColWidths.map((pixelSize, idx) => ({
      updateDimensionProperties: {
        range: {
          sheetId: mainSheetId,
          dimension: 'COLUMNS',
          startIndex: idx,
          endIndex: idx + 1,
        },
        properties: { pixelSize },
        fields: 'pixelSize',
      },
    })),
    // Column widths Summary
    ...summaryColWidths.map((pixelSize, idx) => ({
      updateDimensionProperties: {
        range: {
          sheetId: summarySheetId,
          dimension: 'COLUMNS',
          startIndex: idx,
          endIndex: idx + 1,
        },
        properties: { pixelSize },
        fields: 'pixelSize',
      },
    })),
    // Row 1 Banner styling (#0B1526 Dark Navy, White Bold 14pt)
    {
      repeatCell: {
        range: {
          sheetId: mainSheetId,
          startRowIndex: 0,
          endRowIndex: 1,
          startColumnIndex: 0,
          endColumnIndex: 10,
        },
        cell: {
          userEnteredFormat: {
            backgroundColor: { red: 0.043, green: 0.082, blue: 0.149 },
            textFormat: {
              foregroundColor: { red: 1, green: 1, blue: 1 },
              fontSize: 14,
              bold: true,
              fontFamily: 'Plus Jakarta Sans',
            },
            horizontalAlignment: 'LEFT',
            verticalAlignment: 'MIDDLE',
            padding: { left: 12 },
          },
        },
        fields: 'userEnteredFormat(backgroundColor,textFormat,horizontalAlignment,verticalAlignment,padding)',
      },
    },
    // Row 2 Subtitle styling (#E8EFF7 Ice Blue)
    {
      repeatCell: {
        range: {
          sheetId: mainSheetId,
          startRowIndex: 1,
          endRowIndex: 2,
          startColumnIndex: 0,
          endColumnIndex: 10,
        },
        cell: {
          userEnteredFormat: {
            backgroundColor: { red: 0.91, green: 0.937, blue: 0.969 },
            textFormat: {
              foregroundColor: { red: 0.169, green: 0.231, blue: 0.322 },
              fontSize: 10,
              italic: true,
              fontFamily: 'Plus Jakarta Sans',
            },
            horizontalAlignment: 'LEFT',
            verticalAlignment: 'MIDDLE',
            padding: { left: 12 },
          },
        },
        fields: 'userEnteredFormat(backgroundColor,textFormat,horizontalAlignment,verticalAlignment,padding)',
      },
    },
    // Row 3 KPI bar styling (#DBEAFE)
    {
      repeatCell: {
        range: {
          sheetId: mainSheetId,
          startRowIndex: 2,
          endRowIndex: 3,
          startColumnIndex: 0,
          endColumnIndex: 10,
        },
        cell: {
          userEnteredFormat: {
            backgroundColor: { red: 0.859, green: 0.918, blue: 0.996 },
            textFormat: {
              foregroundColor: { red: 0.114, green: 0.306, blue: 0.847 },
              fontSize: 10,
              bold: true,
              fontFamily: 'Plus Jakarta Sans',
            },
            horizontalAlignment: 'LEFT',
            verticalAlignment: 'MIDDLE',
            padding: { left: 12 },
          },
        },
        fields: 'userEnteredFormat(backgroundColor,textFormat,horizontalAlignment,verticalAlignment,padding)',
      },
    },
    // Row 5 Table Header styling (#1D4ED8 Royal Blue)
    {
      repeatCell: {
        range: {
          sheetId: mainSheetId,
          startRowIndex: 4,
          endRowIndex: 5,
          startColumnIndex: 0,
          endColumnIndex: 10,
        },
        cell: {
          userEnteredFormat: {
            backgroundColor: { red: 0.114, green: 0.306, blue: 0.847 },
            textFormat: {
              foregroundColor: { red: 1, green: 1, blue: 1 },
              fontSize: 10,
              bold: true,
              fontFamily: 'Plus Jakarta Sans',
            },
            horizontalAlignment: 'LEFT',
            verticalAlignment: 'MIDDLE',
            wrapStrategy: 'WRAP',
          },
        },
        fields: 'userEnteredFormat(backgroundColor,textFormat,horizontalAlignment,verticalAlignment,wrapStrategy)',
      },
    },
    // Default data rows styling & wrap (rows 6..250)
    {
      repeatCell: {
        range: {
          sheetId: mainSheetId,
          startRowIndex: 5,
          endRowIndex: 250,
          startColumnIndex: 0,
          endColumnIndex: 10,
        },
        cell: {
          userEnteredFormat: {
            textFormat: {
              foregroundColor: { red: 0.067, green: 0.075, blue: 0.09 },
              fontSize: 10,
              fontFamily: 'Plus Jakarta Sans',
            },
            verticalAlignment: 'TOP',
            wrapStrategy: 'WRAP',
          },
        },
        fields: 'userEnteredFormat(textFormat,verticalAlignment,wrapStrategy)',
      },
    },
    // Alternating row banding for table A5:J250
    {
      addBanding: {
        bandedRange: {
          range: {
            sheetId: mainSheetId,
            startRowIndex: 4,
            endRowIndex: 250,
            startColumnIndex: 0,
            endColumnIndex: 10,
          },
          rowProperties: {
            headerColor: { red: 0.114, green: 0.306, blue: 0.847 },
            firstBandColor: { red: 1, green: 1, blue: 1 },
            secondBandColor: { red: 0.953, green: 0.973, blue: 0.996 },
          },
        },
      },
    },
    // Thin crisp borders around table A5:J250
    {
      updateBorders: {
        range: {
          sheetId: mainSheetId,
          startRowIndex: 4,
          endRowIndex: 250,
          startColumnIndex: 0,
          endColumnIndex: 10,
        },
        top: { style: 'SOLID', width: 1, color: { red: 0.78, green: 0.83, blue: 0.9 } },
        bottom: { style: 'SOLID', width: 1, color: { red: 0.78, green: 0.83, blue: 0.9 } },
        left: { style: 'SOLID', width: 1, color: { red: 0.78, green: 0.83, blue: 0.9 } },
        right: { style: 'SOLID', width: 1, color: { red: 0.78, green: 0.83, blue: 0.9 } },
        innerHorizontal: {
          style: 'SOLID',
          width: 1,
          color: { red: 0.87, green: 0.9, blue: 0.95 },
        },
        innerVertical: {
          style: 'SOLID',
          width: 1,
          color: { red: 0.87, green: 0.9, blue: 0.95 },
        },
      },
    },
    // Basic Auto-Filter on Table Row 5
    {
      setBasicFilter: {
        filter: {
          range: {
            sheetId: mainSheetId,
            startRowIndex: 4,
            endRowIndex: 1000,
            startColumnIndex: 0,
            endColumnIndex: 10,
          },
        },
      },
    },
    // Status dropdown validation in Column J (index 9)
    {
      setDataValidation: {
        range: {
          sheetId: mainSheetId,
          startRowIndex: 5,
          endRowIndex: 250,
          startColumnIndex: 9,
          endColumnIndex: 10,
        },
        rule: {
          condition: {
            type: 'ONE_OF_LIST',
            values: [
              { userEnteredValue: 'New' },
              { userEnteredValue: 'In Review' },
              { userEnteredValue: 'Contacted' },
              { userEnteredValue: 'In Progress' },
              { userEnteredValue: 'Closed' },
            ],
          },
          showCustomUi: true,
          strict: false,
        },
      },
    },
    // Style Category Summary sheet header
    {
      repeatCell: {
        range: {
          sheetId: summarySheetId,
          startRowIndex: 0,
          endRowIndex: 1,
          startColumnIndex: 0,
          endColumnIndex: 4,
        },
        cell: {
          userEnteredFormat: {
            backgroundColor: { red: 0.043, green: 0.082, blue: 0.149 },
            textFormat: {
              foregroundColor: { red: 1, green: 1, blue: 1 },
              fontSize: 13,
              bold: true,
              fontFamily: 'Plus Jakarta Sans',
            },
            verticalAlignment: 'MIDDLE',
            padding: { left: 10 },
          },
        },
        fields: 'userEnteredFormat(backgroundColor,textFormat,verticalAlignment,padding)',
      },
    },
    {
      repeatCell: {
        range: {
          sheetId: summarySheetId,
          startRowIndex: 3,
          endRowIndex: 4,
          startColumnIndex: 0,
          endColumnIndex: 4,
        },
        cell: {
          userEnteredFormat: {
            backgroundColor: { red: 0.114, green: 0.306, blue: 0.847 },
            textFormat: {
              foregroundColor: { red: 1, green: 1, blue: 1 },
              fontSize: 10,
              bold: true,
              fontFamily: 'Plus Jakarta Sans',
            },
            verticalAlignment: 'MIDDLE',
          },
        },
        fields: 'userEnteredFormat(backgroundColor,textFormat,verticalAlignment)',
      },
    },
    // Percentage number format on Category Summary column C
    {
      repeatCell: {
        range: {
          sheetId: summarySheetId,
          startRowIndex: 4,
          endRowIndex: 12,
          startColumnIndex: 2,
          endColumnIndex: 3,
        },
        cell: {
          userEnteredFormat: {
            numberFormat: { type: 'PERCENT', pattern: '0.0%' },
          },
        },
        fields: 'userEnteredFormat.numberFormat',
      },
    },
    // Bold TOTAL row on Summary
    {
      repeatCell: {
        range: {
          sheetId: summarySheetId,
          startRowIndex: 11,
          endRowIndex: 12,
          startColumnIndex: 0,
          endColumnIndex: 4,
        },
        cell: {
          userEnteredFormat: {
            backgroundColor: { red: 0.91, green: 0.937, blue: 0.969 },
            textFormat: { bold: true, fontFamily: 'Plus Jakarta Sans' },
          },
        },
        fields: 'userEnteredFormat(backgroundColor,textFormat)',
      },
    },
    {
      updateBorders: {
        range: {
          sheetId: summarySheetId,
          startRowIndex: 3,
          endRowIndex: 12,
          startColumnIndex: 0,
          endColumnIndex: 4,
        },
        top: { style: 'SOLID', width: 1, color: { red: 0.78, green: 0.83, blue: 0.9 } },
        bottom: { style: 'SOLID', width: 1, color: { red: 0.78, green: 0.83, blue: 0.9 } },
        left: { style: 'SOLID', width: 1, color: { red: 0.78, green: 0.83, blue: 0.9 } },
        right: { style: 'SOLID', width: 1, color: { red: 0.78, green: 0.83, blue: 0.9 } },
        innerHorizontal: {
          style: 'SOLID',
          width: 1,
          color: { red: 0.87, green: 0.9, blue: 0.95 },
        },
        innerVertical: {
          style: 'SOLID',
          width: 1,
          color: { red: 0.87, green: 0.9, blue: 0.95 },
        },
      },
    },
  ];

  const batchRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${created.spreadsheetId}:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ requests }),
    }
  );

  if (!batchRes.ok) {
    const errText = await batchRes.text();
    throw new Error(`Unable to style Google Sheet (${batchRes.status}): ${errText}`);
  }

  return {
    id: created.spreadsheetId,
    name: SPREADSHEET_TITLE,
    url: created.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${created.spreadsheetId}/edit`,
  };
}

export async function syncInquiriesToGoogleSheet(
  token: string,
  inquiries: InquiryRecord[],
  alreadySyncedIds: Set<string>,
  targetInquiryId?: string
): Promise<{
  spreadsheet: SpreadsheetSummary;
  newlySyncedIds: string[];
  appendedCount: number;
}> {
  let spreadsheet = await findLeadSpreadsheet(token);
  if (!spreadsheet) {
    spreadsheet = await createAndFormatSpreadsheet(token);
  }

  // Inspect existing tab name cleanly from spreadsheet metadata (never hardcode blindly)
  const metaRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheet.id}?fields=sheets(properties(sheetId,title))`,
    { headers: { Authorization: `Bearer ${token}` } }
  );

  if (!metaRes.ok) {
    const errText = await metaRes.text();
    throw new Error(`Unable to read Google Sheet metadata (${metaRes.status}): ${errText}`);
  }

  const metaData = (await metaRes.json()) as {
    sheets?: Array<{ properties: { sheetId: number; title: string } }>;
  };

  const targetTabName =
    metaData.sheets?.find((s) => s.properties.title === ALL_INQUIRIES_SHEET)?.properties.title ||
    metaData.sheets?.[0]?.properties.title ||
    ALL_INQUIRIES_SHEET;

  // Check existing Reference IDs already inside column A so we never duplicate rows
  const existingIdsRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheet.id}/values/${encodeURIComponent(
      `'${targetTabName}'!A6:A1000`
    )}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );

  const existingIdsInSheet = new Set<string>();
  if (existingIdsRes.ok) {
    const existingData = (await existingIdsRes.json()) as { values?: string[][] };
    for (const row of existingData.values || []) {
      if (row[0]) existingIdsInSheet.add(String(row[0]).trim());
    }
  }

  const candidates = targetInquiryId
    ? inquiries.filter((inq) => inq.id === targetInquiryId)
    : inquiries;

  const toAppend = candidates.filter(
    (inq) => !existingIdsInSheet.has(inq.id) && (!alreadySyncedIds.has(inq.id) || existingIdsInSheet.size === 0)
  );

  if (toAppend.length === 0) {
    return {
      spreadsheet,
      newlySyncedIds: [],
      appendedCount: 0,
    };
  }

  const rows = toAppend.map((inq) => [
    escapeSheetCell(inq.id),
    escapeSheetCell(formatReadableDate(inq.receivedAt)),
    escapeSheetCell(inq.name),
    escapeSheetCell(inq.email),
    escapeSheetCell(inq.category || 'General Inquiry'),
    escapeSheetCell(inq.phone || '—'),
    escapeSheetCell(inq.timeline || 'To Be Discussed'),
    escapeSheetCell(inq.subject),
    escapeSheetCell(inq.message),
    'New',
  ]);

  const appendRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheet.id}/values/${encodeURIComponent(
      `'${targetTabName}'!A6:J`
    )}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: rows }),
    }
  );

  if (!appendRes.ok) {
    const errText = await appendRes.text();
    throw new Error(`Unable to append rows to Google Sheet (${appendRes.status}): ${errText}`);
  }

  return {
    spreadsheet,
    newlySyncedIds: toAppend.map((inq) => inq.id),
    appendedCount: toAppend.length,
  };
}
