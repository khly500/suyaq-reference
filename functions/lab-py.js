// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
// عامل المختبر لبايثون (Pyodide): يحمّل المفسّر من jsDelivr ويشتغل على جهاز الزائر. لا يصل لصفحة الموقع، والشبكة له إلى jsDelivr فقط.
const BASE = 'https://cdn.jsdelivr.net/pyodide/v0.29.5/full/';
const SRC = `
var BASE = '${BASE}';
var HELPER = [
  'import ast',
  'def __lab_run(src):',
  '    g = {"__name__": "__main__"}',
  '    tree = ast.parse(src, "<exec>", "exec")',
  '    last = None',
  '    if tree.body and isinstance(tree.body[-1], ast.Expr):',
  '        last = ast.Expression(tree.body.pop().value)',
  '    exec(compile(tree, "<exec>", "exec"), g)',
  '    if last is not None:',
  '        v = eval(compile(last, "<exec>", "eval"), g)',
  '        if v is not None: print(repr(v))'
].join('\\n');
var py = null, initP = null, lines = [];
var post = function (m) { self.postMessage(m); };
self.onmessage = async function (e) {
  var m = e.data;
  try {
    if (!py) {
      if (!initP) initP = (async function () {
        post({ t: 'status', x: 'load' });
        importScripts(BASE + 'pyodide.js');
        var p = await loadPyodide({ indexURL: BASE });
        p.setStdout({ batched: function (s) { post({ t: 'log', l: 'log', x: s }); } });
        p.setStderr({ batched: function (s) { post({ t: 'log', l: 'err', x: s }); } });
        p.setStdin({ stdin: function () { return lines.length ? lines.shift() : undefined; } });
        py = p;
        post({ t: 'ready', x: String(py.runPython("import sys; '.'.join(map(str, sys.version_info[:3]))")) });
      })();
      await initP;
    }
    if (m.t !== 'run') return;
    lines = String(m.stdin || '').split('\\n');
    if (lines.length === 1 && lines[0] === '') lines = [];
    try {
      post({ t: 'status', x: 'pkgs' });
      await py.loadPackagesFromImports(m.code, { messageCallback: function () {}, errorCallback: function () {} });
    } catch (x) {}
    post({ t: 'status', x: 'run' });
    py.globals.set('__lab_src', m.code);
    await py.runPythonAsync(HELPER + '\\n__lab_run(__lab_src)');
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
