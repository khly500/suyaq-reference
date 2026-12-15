// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
// عامل المختبر لـ SQL (SQLite عبر sql.js): قاعدة جديدة في كل تشغيل داخل ذاكرة جهاز الزائر.
const BASE = 'https://cdn.jsdelivr.net/npm/sql.js@1.17.0/dist/';
const SRC = `
var BASE = '${BASE}';
var SQL = null;
var post = function (m) { self.postMessage(m); };
self.onmessage = async function (e) {
  try {
    if (!SQL) {
      post({ t: 'status', x: 'load' });
      importScripts(BASE + 'sql-wasm.js');
      SQL = await initSqlJs({ locateFile: function (f) { return BASE + f; } });
      post({ t: 'ready' });
    }
    var db = new SQL.Database();
    try {
      var res = db.exec(String(e.data.code));
      post({ t: 'tables', x: res });
    } finally { db.close(); }
    post({ t: 'done' });
  } catch (err) {
    post({ t: 'err', x: String(err && err.message || err) });
  }
};
`;
export function onRequestGet() {
  return new Response(SRC, { headers: {
    'content-type': 'text/javascript; charset=utf-8',
    'cache-control': 'public, max-age=60',
    'content-security-policy': "default-src 'none'; script-src https://cdn.jsdelivr.net 'unsafe-eval' 'wasm-unsafe-eval'; connect-src https://cdn.jsdelivr.net",
    'x-content-type-options': 'nosniff',
  } });
}
