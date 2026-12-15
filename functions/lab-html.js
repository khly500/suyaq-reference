// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
// إطار معاينة HTML: معزول (sandbox) فلا يصل لموقعنا. يستقبل الكود من صفحة المختبر ويعرضه ويرسل لها رسائل الكونسول والأخطاء.
const PAGE = `<!doctype html><meta charset="utf-8"><body><script>
addEventListener('message', function (e) {
  if (e.source !== parent) return;
  var shim = '<script>(function(){var f=function(v){try{return typeof v==="string"?v:JSON.stringify(v)}catch(x){return String(v)}};var s=function(l){return function(){parent.postMessage({lab:1,l:l,x:Array.prototype.map.call(arguments,f).join(" ")},"*")}};console.log=s("log");console.info=s("log");console.warn=s("warn");console.error=s("err");addEventListener("error",function(ev){parent.postMessage({lab:1,l:"err",x:ev.message+(ev.lineno?" (سطر "+ev.lineno+")":"")},"*")});addEventListener("unhandledrejection",function(ev){parent.postMessage({lab:1,l:"err",x:String(ev.reason)},"*")})})();<\\/script>';
  document.open(); document.write(shim + e.data.code); document.close();
});
parent.postMessage({ labReady: 1 }, '*');
<\/script>`;
export function onRequestGet() {
  return new Response(PAGE, { headers: {
    'content-type': 'text/html; charset=utf-8',
    'cache-control': 'public, max-age=60',
    'content-security-policy': "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' https:; style-src 'unsafe-inline' https:; img-src data: blob: https:; font-src data: https:; media-src data: blob: https:; connect-src https:; sandbox allow-scripts allow-modals allow-forms; frame-ancestors 'self'",
    'x-content-type-options': 'nosniff',
  } });
}
