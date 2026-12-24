/**
 * MYTHOS Idea Wall – Google Apps Script backend
 * 1. Create a new Google Sheet.  2. Extensions → Apps Script, delete everything, paste this code, Save.
 * 3. Deploy → New deployment → type "Web app" → Execute as: Me → Who has access: Anyone → Deploy.
 * 4. Allow the permissions, copy the Web app URL (ends with /exec) and paste it into the Idea Wall page.
 * Posts are saved in the sheet "wall" in your own Google Drive.
 */
function doGet(e) {
  var p = (e && e.parameter) || {};
  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName('wall') || ss.insertSheet('wall');
  var out = { ok: true };
  var clean = function (s, n) {
    s = String(s || '').slice(0, n);
    return /^[=+\-@]/.test(s) ? "'" + s : s;   // stop text being read as a formula
  };
  if (p.action === 'post') {
    var room = 'R-' + String(p.room || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 12);
    var t = clean(p.t, 280), n = clean(p.n, 24);
    if (room.length > 2 && t) {
      var lock = LockService.getScriptLock();
      lock.waitLock(5000);
      sh.appendRow([Date.now(), room, n, t]);
      lock.releaseLock();
    } else { out.ok = false; }
  } else if (p.action === 'list') {
    var r = 'R-' + String(p.room || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 12);
    var since = Number(p.since || 0);
    var last = sh.getLastRow();
    var rows = last ? sh.getRange(1, 1, last, 4).getValues() : [];
    out.posts = [];
    for (var i = 0; i < rows.length; i++) {
      if (rows[i][1] === r && Number(rows[i][0]) > since) {
        out.posts.push({ id: String(rows[i][0]) + '-' + i, time: Number(rows[i][0]), n: String(rows[i][2]).replace(/^'/, ''), t: String(rows[i][3]).replace(/^'/, '') });
      }
    }
  } else {
    out.hello = 'MYTHOS idea wall is ready';
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
