/**
 * Google Apps Script — Silent Backend Bridge for MJA Portfolio Inquiries
 * ----------------------------------------------------------------------
 * Deploy once while signed into jahanportfolio@gmail.com:
 * 1. Open https://script.google.com/ -> New project -> paste this file.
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
  var title = 'MJA — Client Inquiries & Leads';
  var files = DriveApp.getFilesByName(title);
  var ss = files.hasNext() ? SpreadsheetApp.open(files.next()) : SpreadsheetApp.create(title);

  var sheet = ss.getSheetByName('All Inquiries') || ss.getSheets()[0];
  sheet.setName('All Inquiries');

  if (sheet.getLastRow() < 5) {
    sheet.clear();
    sheet
      .getRange('A1:J1')
      .merge()
      .setValue('MUHAMMAD JAHANGIR ALAM — CLIENT INQUIRIES & LEADS')
      .setBackground('#0B1526')
      .setFontColor('#FFFFFF')
      .setFontSize(14)
      .setFontWeight('bold')
      .setVerticalAlignment('middle');
    sheet.setRowHeight(1, 44);

    sheet
      .getRange('A2:J2')
      .merge()
      .setValue("Portfolio Let's Talk Tracker · Categorized Project Inquiries · Drive Owner: jahanportfolio@gmail.com")
      .setBackground('#E8EFF7')
      .setFontColor('#2B3B52')
      .setFontSize(10)
      .setVerticalAlignment('middle');
    sheet.setRowHeight(2, 28);

    sheet
      .getRange('A3:J3')
      .merge()
      .setFormula('= "Total Inquiries: " & COUNTA(A6:A1000) & "    |    AI & Automation: " & COUNTIF(E6:E1000, "*AI*") & "    |    Web & E-Commerce: " & COUNTIF(E6:E1000, "*Web*") & "    |    New Leads: " & COUNTIF(J6:J1000, "New")')
      .setBackground('#DBEAFE')
      .setFontColor('#1D4ED8')
      .setFontSize(10)
      .setFontWeight('bold')
      .setVerticalAlignment('middle');
    sheet.setRowHeight(3, 30);

    var headers = [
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
    ];
    sheet
      .getRange(5, 1, 1, headers.length)
      .setValues([headers])
      .setBackground('#1D4ED8')
      .setFontColor('#FFFFFF')
      .setFontWeight('bold')
      .setVerticalAlignment('middle');
    sheet.setRowHeight(5, 36);
    sheet.setFrozenRows(5);

    var widths = [155, 155, 175, 220, 210, 155, 165, 230, 380, 125];
    for (var c = 0; c < widths.length; c++) {
      sheet.setColumnWidth(c + 1, widths[c]);
    }
  }

  var summary = ss.getSheetByName('Category Summary') || ss.insertSheet('Category Summary');
  if (summary.getLastRow() < 4) {
    summary.clear();
    summary
      .getRange('A1:D1')
      .merge()
      .setValue('INQUIRY BREAKDOWN BY CATEGORY')
      .setBackground('#0B1526')
      .setFontColor('#FFFFFF')
      .setFontSize(13)
      .setFontWeight('bold');
    summary
      .getRange('A2:D2')
      .merge()
      .setValue('Live Categorized Lead Analytics — Muhammad Jahangir Alam Portfolio')
      .setBackground('#E8EFF7')
      .setFontColor('#2B3B52')
      .setFontSize(10);
    summary
      .getRange('A4:D4')
      .setValues([['Category', 'Total Leads', 'Share (%)', 'Latest Action Focus']])
      .setBackground('#1D4ED8')
      .setFontColor('#FFFFFF')
      .setFontWeight('bold');

    var cats = [
      'Web Platform & E-Commerce',
      'AI & Automation Systems',
      'UI/UX & Brand Design',
      'SEO & Digital Growth',
      'Software Consulting / Venture',
      'Video Editing & Media',
      'General Inquiry',
    ];
    cats.forEach(function (cat, idx) {
      var r = 5 + idx;
      summary.getRange(r, 1).setValue(cat);
      summary.getRange(r, 2).setFormula("=COUNTIF('All Inquiries'!E6:E1000, A" + r + ')');
      summary
        .getRange(r, 3)
        .setFormula('=IF(SUM($B$5:$B$11)>0, B' + r + '/SUM($B$5:$B$11), 0)')
        .setNumberFormat('0.0%');
      summary.getRange(r, 4).setValue('Active Portfolio Pipeline');
    });
    summary.setColumnWidth(1, 250);
    summary.setColumnWidth(2, 120);
    summary.setColumnWidth(3, 120);
    summary.setColumnWidth(4, 220);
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
  var existingRange = sheet.getRange('A6:A1000').getValues();
  for (var i = 0; i < existingRange.length; i++) {
    if (String(existingRange[i][0]).trim() === id) {
      return ContentService.createTextOutput(
        JSON.stringify({ ok: true, duplicate: true, sheetUrl: obj.ss.getUrl() })
      ).setMimeType(ContentService.MimeType.JSON);
    }
  }

  var nextRow = Math.max(6, sheet.getLastRow() + 1);
  sheet
    .getRange(nextRow, 1, 1, 10)
    .setValues([
      [
        id,
        safeCell(data.receivedAt || new Date().toISOString()),
        safeCell(data.name),
        safeCell(data.email),
        safeCell(data.category || 'General Inquiry'),
        safeCell(data.phone || '—'),
        safeCell(data.timeline || 'To Be Discussed'),
        safeCell(data.subject),
        safeCell(data.message),
        'New',
      ],
    ])
    .setVerticalAlignment('top')
    .setWrap(true);

  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, sheetUrl: obj.ss.getUrl() })
  ).setMimeType(ContentService.MimeType.JSON);
}
