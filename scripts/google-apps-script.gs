/**
 * Google Apps Script — Silent Backend Bridge for MJA Portfolio Inquiries
 * ----------------------------------------------------------------------
 * Deploy once while signed into jahanportfolio@gmail.com:
 * 1. Open https://script.google.com/ -> New project (or Extensions -> Apps Script inside your Google Sheet) -> paste this file.
 * 2. Click Deploy -> New deployment -> Web app:
 *      - Execute as: Me (jahanportfolio@gmail.com)
 *      - Who has access: Anyone
 * 3. Copy the Web App URL (/exec) and add it as:
 *      GOOGLE_SHEETS_WEBHOOK_URL="https://script.google.com/macros/s/.../exec"
 *    inside Vercel Project Settings -> Environment Variables (and .env locally).
 */

function safeCell(val) {
  var s = String(val || '').trim();
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

function getOrCreateMjaSheet() {
  var active = SpreadsheetApp.getActiveSpreadsheet();
  var ss = active;
  if (!ss) {
    var files = DriveApp.getFilesByName('Untitled spreadsheet');
    if (!files.hasNext()) {
      files = DriveApp.getFilesByName('Untitled');
    }
    if (!files.hasNext()) {
      files = DriveApp.getFilesByName('MJA — Client Inquiries & Leads');
    }
    ss = files.hasNext()
      ? SpreadsheetApp.open(files.next())
      : SpreadsheetApp.create('MJA — Client Inquiries & Leads');
  }

  var sheet = ss.getSheets()[0];

  if (sheet.getLastRow() < 2) {
    sheet.getRange('A2:I2').setValues([[
      'Name',
      'Email',
      'Service Category',
      'Phone / WhatsApp',
      'Project / Subject',
      'Timeline / Scope',
      'Message',
      'Submitted At',
      'Reference ID'
    ]]);
    sheet.getRange('A2:I2')
      .setBackground('#1D4ED8')
      .setFontColor('#FFFFFF')
      .setFontWeight('bold')
      .setVerticalAlignment('middle');
    sheet.setRowHeight(2, 30);
    sheet.setFrozenRows(2);
  }

  return { ss: ss, sheet: sheet };
}

function doGet() {
  var obj = getOrCreateMjaSheet();
  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, sheetUrl: obj.ss.getUrl() })
  ).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  var obj = getOrCreateMjaSheet();
  var sheet = obj.sheet;

  var id = safeCell(data.id || 'MJA-' + new Date().getTime());
  var existingRange = sheet.getRange('I3:I1000').getValues();
  for (var i = 0; i < existingRange.length; i++) {
    if (String(existingRange[i][0]).trim() === id) {
      return ContentService.createTextOutput(
        JSON.stringify({ ok: true, duplicate: true, sheetUrl: obj.ss.getUrl() })
      ).setMimeType(ContentService.MimeType.JSON);
    }
  }

  var nextRow = Math.max(3, sheet.getLastRow() + 1);
  sheet
    .getRange(nextRow, 1, 1, 9)
    .setValues([
      [
        safeCell(data.name),
        safeCell(data.email),
        safeCell(data.category || 'General Inquiry'),
        safeCell(data.phone || '—'),
        safeCell(data.subject),
        safeCell(data.timeline || 'To Be Discussed'),
        safeCell(data.message),
        safeCell(data.receivedAt || new Date().toISOString()),
        id,
      ],
    ])
    .setVerticalAlignment('top')
    .setWrap(true);

  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, sheetUrl: obj.ss.getUrl() })
  ).setMimeType(ContentService.MimeType.JSON);
}
