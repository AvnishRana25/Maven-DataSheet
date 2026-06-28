/**
 * MAVEN — Feedback Experience · Google Apps Script backend
 * ---------------------------------------------------------
 * Receives responses from index.html and writes them into your
 * Google Sheet (tabs: Responses, Pieces, Dashboard).
 *
 * SETUP (see SETUP.md for the full walkthrough):
 *   1. Create a Google Sheet.
 *   2. Extensions ▸ Apps Script → paste this file.
 *   3. Deploy ▸ New deployment ▸ Web app
 *        - Execute as: Me
 *        - Who has access: Anyone
 *   4. Copy the /exec URL into CONFIG.ENDPOINT_URL in index.html.
 */

var RESPONSES_TAB = 'Responses';
var HEADERS = [
  'timestamp','respondentId','name','phone','ageBand','occupation',
  'portfolio','pieceId','pieceName','q1_reaction','q2_price','q3_occasions',
  'q4_uniqueness','q5_intent','oneLiner','secondsOnPiece','totalSeconds'
];

/* ---------- WRITE: respondent submits ---------- */
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var body = JSON.parse(e.postData.contents);
    var sheet = getResponsesSheet();

    // One submission per phone: if this respondent already has rows, skip.
    if (phoneAlreadyComplete(sheet, body.phone)) {
      return json({ ok: true, duplicate: true });
    }

    var rows = (body.rows || []).map(function (r) {
      return HEADERS.map(function (h) { return r[h] !== undefined ? r[h] : ''; });
    });
    if (rows.length) {
      sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, HEADERS.length).setValues(rows);
    }
    return json({ ok: true, written: rows.length });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- READ: dedupe + cross-device resume check ---------- */
function doGet(e) {
  var phone = (e && e.parameter && e.parameter.phone) || '';
  var sheet = getResponsesSheet();
  return json({ ok: true, completed: phoneAlreadyComplete(sheet, phone) });
}

/* ---------- helpers ---------- */
function getResponsesSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(RESPONSES_TAB);
  if (!sheet) {
    sheet = ss.insertSheet(RESPONSES_TAB);
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.setFrozenRows(1);
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function phoneAlreadyComplete(sheet, phone) {
  if (!phone) return false;
  var last = sheet.getLastRow();
  if (last < 2) return false;
  var phones = sheet.getRange(2, 4, last - 1, 1).getValues(); // col D = phone
  var target = normalizePhone(phone);
  for (var i = 0; i < phones.length; i++) {
    if (normalizePhone(phones[i][0]) === target) return true;
  }
  return false;
}

function normalizePhone(p) { return String(p || '').replace(/\D/g, ''); }

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
