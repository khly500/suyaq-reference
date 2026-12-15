// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
// صفحة المختبر /lab/: تجربة بايثون وجافاسكربت وSQL وHTML في المتصفح. الواجهة في lab-client.js تُنسخ إلى dist/lab.js.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));

export default function lab({ page, write, NAME }) {
  const js = fs.readFileSync(path.join(HERE, 'lab-client.js'), 'utf8');
  write('lab.js', js);
  const css = `<style>
#lab{--lm:ui-monospace,'Cascadia Mono',Consolas,'SFMono-Regular',Menlo,'DejaVu Sans Mono','Courier New',monospace,'IBM Plex Sans Arabic'}
.lab-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:14px 0 10px}
.lab-bar select,.lab-bar .btn{font:inherit;font-size:14px;padding:8px 12px;border-radius:10px;border:1px solid var(--bd);background:var(--p1);color:var(--tx);cursor:pointer}
.lab-bar .pri{background:var(--ac);color:var(--acink);border-color:var(--ac);font-weight:700;padding:8px 22px}
.lab-bar .pri:disabled{opacity:.6;cursor:wait}
.lab-bar .sp{flex:1}
.lab-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;direction:rtl}
@media (max-width:900px){.lab-grid{grid-template-columns:1fr}}
.lab-ed{display:flex;direction:ltr;border:1px solid var(--bd);border-radius:12px;background:var(--p1);overflow:hidden;min-height:380px;max-height:70vh}
.lab-ed pre,.lab-ed textarea{font-family:var(--lm);font-size:var(--fs,14px);line-height:1.6;margin:0;padding:12px 10px 20px;tab-size:4}
#gut{width:46px;flex:none;text-align:right;color:var(--mut);background:var(--p2);overflow:hidden;white-space:pre;user-select:none;border-right:1px solid var(--bd);opacity:.8}
#gut .bad{background:#c0392b;color:#fff;display:inline-block;width:100%}
.ed-wrap{position:relative;flex:1;min-width:0}
#hl{position:absolute;top:0;left:0;right:0;bottom:0;overflow:hidden;pointer-events:none;white-space:pre;color:var(--tx)}
#code{position:relative;display:block;width:100%;height:100%;border:0;outline:0;resize:none;background:transparent;color:transparent;-webkit-text-fill-color:transparent;caret-color:var(--tx);white-space:pre;overflow:auto;min-width:0}
#code::selection{background:rgba(110,150,255,.35);-webkit-text-fill-color:transparent}
:root{--tk:#ff8fb8;--ts:#a5e075;--tn:#f2b36b;--tc:#7f8f88;--tf:#7cc4ff;--tb:#e5c07b;--ta:#d7a8ff;--tt:#ff7b8c}
[data-theme=light]{--tk:#b0176a;--ts:#1a7a2e;--tn:#a85400;--tc:#5f6f68;--tf:#0b62b5;--tb:#7a5c00;--ta:#6a2fb5;--tt:#b3202f}
#hl .t-k{color:var(--tk);font-weight:600}#hl .t-s{color:var(--ts)}#hl .t-n{color:var(--tn)}#hl .t-c{color:var(--tc);font-style:italic}#hl .t-f{color:var(--tf)}#hl .t-b{color:var(--tb)}#hl .t-a{color:var(--ta)}#hl .t-t{color:var(--tt)}
.lab-out{display:flex;flex-direction:column;gap:10px;min-width:0}
#framewrap{border:1px solid var(--bd);border-radius:12px;overflow:hidden;background:#fff}
#frame{width:100%;height:420px;border:0;display:block;background:#fff}
#out{direction:ltr;text-align:left;border:1px solid var(--bd);border-radius:12px;background:var(--p1);padding:10px 12px;font:13.5px/1.6 var(--lm);min-height:140px;flex:1;max-height:50vh;overflow:auto;white-space:pre-wrap;word-break:break-word}
#out .l-err{color:#ff7b72}#out .l-warn{color:var(--gold)}#out .l-mut{color:var(--mut);font-family:inherit;direction:rtl;text-align:right}
#out .tw{overflow:auto;margin:4px 0 12px}#out table{border-collapse:collapse;font-size:13px}#out th,#out td{border:1px solid var(--bd);padding:4px 10px;text-align:left}#out th{background:var(--p2)}#out .nul{color:var(--mut);font-style:italic}
#explain{border:1px solid var(--gold);border-radius:12px;padding:10px 14px;background:var(--p1)}
#explain p{margin:6px 0 0;line-height:1.8}#explain .at{color:var(--mut)}
#meta,#hint,#ver{font-size:13px;color:var(--mut)}
#stdinbox{margin:10px 0 0}#stdinbox summary{cursor:pointer;color:var(--mut);font-size:14px}
#stdin{width:100%;margin-top:6px;direction:ltr;font:13.5px var(--lm);background:var(--p1);color:var(--tx);border:1px solid var(--bd);border-radius:10px;padding:8px 10px;min-height:56px}
.lab-note{font-size:13px;color:var(--mut);margin-top:12px;line-height:1.8}
</style>`;
  const body = `${css}<div class="crumb"><a href="/">${NAME}</a> / المختبر</div>
<h1>المختبر: جرّب كودك</h1>
<p class="lead">الصق أي كود بايثون أو جافاسكربت أو SQL أو HTML وشغّله هنا. كل شي يشتغل على جهازك ولا يُرسل لأي مكان. وإذا طلع خطأ نشرحه لك بالعربي.</p>
<div id="lab">
<div class="lab-bar">
<select id="lang" aria-label="اللغة"><option value="python">بايثون</option><option value="javascript">جافاسكربت</option><option value="sql">SQL</option><option value="html">HTML</option></select>
<select id="ex" aria-label="أمثلة"></select>
<button class="btn pri" id="run" type="button">شغّل</button>
<span class="sp"></span>
<button class="btn" id="cp" type="button">نسخ الكود</button>
<button class="btn" id="sh" type="button">رابط للمشاركة</button>
<button class="btn" id="dl" type="button">تنزيل</button>
<button class="btn" id="fm" type="button" aria-label="تصغير الخط">A−</button>
<button class="btn" id="fp" type="button" aria-label="تكبير الخط">A+</button>
<button class="btn" id="rst" type="button">إعادة</button>
<button class="btn" id="clr" type="button">مسح الناتج</button>
</div>
<div id="hint" role="status"></div>
<div class="lab-grid">
<div>
<div class="lab-ed"><pre id="gut" aria-hidden="true">1</pre><div class="ed-wrap"><pre id="hl" aria-hidden="true" dir="ltr"></pre><textarea id="code" dir="ltr" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off" aria-label="الكود"></textarea></div></div>
<details id="stdinbox"><summary>المدخلات (لدالة input في بايثون)</summary><textarea id="stdin" dir="ltr" placeholder="سطر لكل input()"></textarea></details>
</div>
<div class="lab-out">
<div id="framewrap" hidden><iframe id="frame" title="معاينة"></iframe></div>
<div id="out" aria-live="polite"></div>
<div id="explain" hidden></div>
<div><span id="meta" role="status"></span> <span id="ver"></span></div>
</div>
</div>
<p class="lab-note">اضغط <b>Ctrl</b> + <b>Enter</b> للتشغيل. الكود يتحفظ في متصفحك فقط، و«رابط للمشاركة» يحفظ الكود داخل الرابط نفسه ولا يُرسل لأحد. الشبكة محجوبة عن الكود (للأمان)، ومكتبات بايثون العلمية مثل numpy وpandas تُحمَّل تلقائياً. بايثون وSQL يحمّلان محركهما أول مرة فقط.</p>
</div>
<script src="/lab.js" defer></script>`;
  write('lab/index.html', page({
    title: `المختبر: جرّب كود بايثون وجافاسكربت وSQL وHTML | ${NAME}`,
    description: 'جرّب كودك أونلاين بالعربي: بايثون وجافاسكربت وSQL وHTML. يشتغل في متصفحك، ويشرح لك الأخطاء بالعربي.',
    path: '/lab/', body,
  }));
  return ['/lab/'];
}
