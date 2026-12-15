// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
// عامل تشغيل الأكواد التجريبية. يُخدم من دالة (لا من ملف ثابت) ليحمل سياسة أمان خاصة به: لا شبكة ولا وصول لصفحة الموقع، ويسمح بتنفيذ كود الزائر داخله فقط.
const SRC = `
self.onmessage = function (e) {
  var out = [];
  var fmt = function (v) {
    if (typeof v === 'string') return v;
    if (v === undefined) return 'undefined';
    try { return JSON.stringify(v, null, 1); } catch (x) { return String(v); }
  };
  var log = function () { out.push(Array.prototype.map.call(arguments, fmt).join(' ')); };
  var res;
  try {
    var src = String(e.data.code).replace(/^\\s*export\\s+default\\s+/gm, '').replace(/^\\s*export\\s+/gm, '') + '\\n' + String(e.data.call);
    var consoleShadow = { log: log, info: log, warn: log, error: log };
    res = (0, eval)('(function(console){return eval(' + JSON.stringify(src) + ')})')(consoleShadow);
    if (res !== undefined) out.push(Array.isArray(res) ? res.map(fmt).join('\\n') : fmt(res));
    self.postMessage({ ok: true, out: out.join('\\n') });
  } catch (err) {
    self.postMessage({ ok: false, out: String(err && err.message || err) });
  }
};
`;
export function onRequestGet() {
  return new Response(SRC, { headers: {
    'content-type': 'text/javascript; charset=utf-8',
    'cache-control': 'public, max-age=3600',
    'content-security-policy': "default-src 'none'; script-src 'unsafe-eval'",
    'x-content-type-options': 'nosniff',
  } });
}
