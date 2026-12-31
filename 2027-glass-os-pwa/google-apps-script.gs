/**
 * 2027 GLASS OS — FREE GOOGLE SHEETS CLOUD SYNC BACKEND
 * -------------------------------------------------------------------
 * Setup:
 * 1. Create a new Google Sheet (e.g., "2027 Glass OS Backup").
 * 2. Open Extensions → Apps Script.
 * 3. Delete any default code and paste THIS entire file.
 * 4. Change SYNC_KEY below to your own private passphrase!
 * 5. Click Deploy → New deployment → Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone  (protected by your secret SYNC_KEY!)
 * 6. Copy the Web App URL (ends with /exec) and paste it into
 *    your 2027 Glass OS app → System → Cloud Sync.
 * -------------------------------------------------------------------
 */

const SYNC_KEY = 'CHANGE-ME-TO-YOUR-SECRET-KEY-2027';
const STATE_SHEET = 'AppState';
const FINANCE_SHEET = 'Daily Finance';
const SCORECARD_SHEET = '2027 Scorecard';

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getOrCreateSheet(ss, name) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  return sh;
}

function doGet(e) {
  try {
    const key = (e && e.parameter && e.parameter.key) || '';
    if (key !== SYNC_KEY) {
      return jsonOut({ ok: false, error: 'Invalid sync key' });
    }
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = getOrCreateSheet(ss, STATE_SHEET);
    const updatedAt = sh.getRange('A1').getValue() || '';
    const raw = sh.getRange('B1').getValue() || '';
    if (!raw) {
      return jsonOut({ ok: true, empty: true, updatedAt: '' });
    }
    // Reassemble chunked JSON stored across B1:Z1 (Apps Script cell limit is 50k chars)
    const vals = sh.getRange('B1:Z1').getValues()[0].join('');
    const state = JSON.parse(vals);
    return jsonOut({ ok: true, empty: false, updatedAt: String(updatedAt), state: state });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  try {
    const bodyText = (e && e.postData && e.postData.contents) || '';
    const payload = JSON.parse(bodyText);
    if (!payload || payload.key !== SYNC_KEY) {
      return jsonOut({ ok: false, error: 'Invalid sync key' });
    }
    const state = payload.state;
    const updatedAt = payload.updatedAt || new Date().toISOString();
    if (!state || typeof state !== 'object') {
      return jsonOut({ ok: false, error: 'Missing state object' });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();

    // 1) Store full OS JSON safely in chunks (<= 45,000 chars per cell)
    const stSheet = getOrCreateSheet(ss, STATE_SHEET);
    const jsonStr = JSON.stringify(state);
    const chunkSize = 45000;
    const chunks = [];
    for (let i = 0; i < jsonStr.length; i += chunkSize) {
      chunks.push(jsonStr.slice(i, i + chunkSize));
    }
    while (chunks.length < 25) chunks.push('');
    stSheet.getRange('A1').setValue(updatedAt);
    stSheet.getRange('B1:Z1').setValues([chunks.slice(0, 25)]);

    // 2) Mirror Daily Finance ledger into a clean human-readable sheet!
    const finSheet = getOrCreateSheet(ss, FINANCE_SHEET);
    finSheet.clearContents();
    const finRows = [['Date', 'Type', 'Category', 'Amount (INR)', 'Mode', 'Note']];
    const txns = Array.isArray(state.txns) ? state.txns.slice().sort((a, b) => String(b.date).localeCompare(String(a.date))) : [];
    txns.forEach((t) => {
      finRows.push([t.date || '', t.type || '', t.cat || '', Number(t.amount) || 0, t.mode || '', t.note || '']);
    });
    finSheet.getRange(1, 1, finRows.length, 6).setValues(finRows);
    finSheet.getRange(1, 1, 1, 6).setFontWeight('bold');
    finSheet.setFrozenRows(1);

    // 3) Mirror 14-Goal Scorecard into a readable sheet!
    const scSheet = getOrCreateSheet(ss, SCORECARD_SHEET);
    scSheet.clearContents();
    const scRows = [['#', 'Goal', 'Pillar', 'Status']];
    const sc = Array.isArray(state.scorecard) ? state.scorecard : [];
    sc.forEach((g) => {
      scRows.push([g.id, g.text, g.p, g.done ? 'DONE ✓' : 'Pending']);
    });
    scSheet.getRange(1, 1, scRows.length, 4).setValues(scRows);
    scSheet.getRange(1, 1, 1, 4).setFontWeight('bold');
    scSheet.setFrozenRows(1);

    return jsonOut({ ok: true, updatedAt: updatedAt, txCount: txns.length });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}
