// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
// عامل المختبر لجافاسكربت: يشتغل على جهاز الزائر، بلا شبكة ولا وصول للصفحة. سياسته الخاصة تسمح بالتنفيذ داخله فقط.
const SRC = `
var fmt = function (v, top) {
  if (typeof v === 'string') return top ? v : JSON.stringify(v);
  if (v === undefined) return 'undefined';
  if (v === null) return 'null';
  if (typeof v === 'function') return '[Function ' + (v.name || 'anonymous') + ']';
  if (typeof v === 'bigint') return v + 'n';
  if (typeof v === 'symbol') return v.toString();
  if (v instanceof Error) return v.name + ': ' + v.message;
  if (v instanceof Map) return 'Map(' + v.size + ') ' + fmt(Array.from(v.entries()));
  if (v instanceof Set) return 'Set(' + v.size + ') ' + fmt(Array.from(v.values()));
  try {
    var rep = function (k, x) { return typeof x === 'bigint' ? x + 'n' : (x instanceof Map ? Array.from(x.entries()) : (x instanceof Set ? Array.from(x.values()) : x)); };
    var s = JSON.stringify(v, rep);
    return s !== undefined && s.length > 72 ? JSON.stringify(v, rep, 2) : s;
  } catch (e) { return String(v); }
};
var pending = 0, timers = {};
var send = function (l) { return function () { self.postMessage({ t: 'log', l: l, x: Array.prototype.map.call(arguments, function (a) { return fmt(a, true); }).join(' ') }); }; };
var con = { log: send('log'), info: send('log'), debug: send('log'), warn: send('warn'), error: send('err'),
  table: function (d) { send('log')(d); }, clear: function () {}, group: function () {}, groupEnd: function () {}, time: function () {}, timeEnd: function () {} };
var _st = self.setTimeout, _ct = self.clearTimeout, _si = self.setInterval, _ci = self.clearInterval;
self.setTimeout = function (f, ms) { pending++; var id = _st(function () { pending--; delete timers[id]; try { f.apply(null, Array.prototype.slice.call(arguments, 2)); } catch (e) { self.postMessage({ t: 'err', name: e && e.name, x: String(e && e.message || e), stack: e && e.stack }); } }, ms); timers[id] = 1; return id; };
self.clearTimeout = function (id) { if (timers[id]) { delete timers[id]; pending--; } _ct(id); };
self.setInterval = function (f, ms) { pending++; var id = _si(f, ms); timers[id] = 1; return id; };
self.clearInterval = function (id) { if (timers[id]) { delete timers[id]; pending--; } _ci(id); };
var AF = Object.getPrototypeOf(async function () {}).constructor;
self.onmessage = async function (e) {
  var code = String(e.data.code).replace(/^\\s*export\\s+default\\s+/gm, '').replace(/^\\s*export\\s+(?=(async|function|const|let|var|class)\\b)/gm, '');
  try {
    var fn = new AF('console', code);
    await fn(con);
    var t0 = Date.now();
    while (pending > 0 && Date.now() - t0 < 4000) await new Promise(function (r) { _st(r, 20); });
    self.postMessage({ t: 'done' });
  } catch (err) {
    self.postMessage({ t: 'err', name: err && err.name, x: String(err && err.message || err), stack: err && err.stack });
  }
};
`;
export function onRequestGet() {
  return new Response(SRC, { headers: {
    'content-type': 'text/javascript; charset=utf-8',
    'cache-control': 'public, max-age=60',
    'content-security-policy': "default-src 'none'; script-src 'unsafe-eval'",
    'x-content-type-options': 'nosniff',
  } });
}
