// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
// صفحة مكتبة تطويع /tatlib/: تعريف بمكتبة npm والواجهة، مع خانة تجربة حية. الواجهة في tatlib-client.js تُنسخ إلى dist/tatlib.js.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));

export default function tatlib({ page, write, NAME }) {
  write('tatlib.js', fs.readFileSync(path.join(HERE, 'tatlib-client.js'), 'utf8'));
  const css = `<style>
.lb{display:grid;gap:10px;margin:14px 0}.lb select,.lb textarea,.lb input{width:100%;box-sizing:border-box;border:1px solid var(--bd);background:var(--p1);color:var(--tx);border-radius:10px;padding:10px;font:inherit}
.lb textarea{min-height:64px;direction:ltr;font-family:ui-monospace,Consolas,monospace}
#lb-out{white-space:pre-wrap;direction:ltr;text-align:left;border:1px solid var(--bd);background:var(--p1);border-radius:10px;padding:12px;min-height:60px;font-family:ui-monospace,Consolas,monospace;font-size:14px}
</style>`;
  const body = `<div class="crumb"><a href="/">${NAME}</a> / <a href="/projects/">مشاريع تطويع</a> / مكتبة تطويع</div>${css}
<h1>مكتبة تطويع للمطور</h1>
<p class="lead">دوال العربي اللي يحتاجها كل مطور في مكتبة واحدة صغيرة، بدون أي اعتماديات: تحقق من الآيبان والهوية والجوال السعودي، تفقيط الريال، التاريخ الهجري، رمز فاتورة زاتكا، وأدوات النص العربي. تشتغل في Node وفي المتصفح.</p>
<h2>ثبّتها</h2>
<pre dir="ltr"><code>npm install tatweea</code></pre>
<pre dir="ltr"><code>import { validateSaudiIban, tafqit } from 'tatweea';

validateSaudiIban('SA03 8000 0000 6080 1016 7519');
// { valid: true, bankCode: '80', bank: { ar: 'مصرف الراجحي' } }

tafqit(2500);
// «فقط ألفان وخمسمئة ريال لا غير»</code></pre>
<p class="lead">كل شي يشتغل على جهازك: ما ترسل أي رقم لأي مكان.</p>
<h2>أضف أكواد وبرومبتات تطويع لمشروعك</h2>
<p class="lead">كل كود أو برومبت في تطويع تضيفه لمشروعك بأمر واحد، بدون نسخ ولصق. يشتغل مع كل الأكواد (بايثون وجافاسكربت وغيرها) ومع البرومبتات.</p>
<pre dir="ltr"><code>npx tatweea search iban
npx tatweea add validate-saudi-iban
npx tatweea add review --dir prompts</code></pre>
<p class="lead">الأكواد تنضاف في مجلد <bdi dir="ltr">tatweea/</bdi> وفوقها سطر المصدر، والبرومبتات تنضاف ملفات <bdi dir="ltr">.md</bdi>. وكل ما نضيف شي جديد للموقع يصير متاحاً للأمر.</p>
<h2>جرّبها هنا</h2>
<p class="lead">هذي الخانة تستخدم <a href="/api/">الواجهة المجانية</a> (200 طلب يومياً لكل جهاز). استخدم أرقاماً تجريبية، وما نحفظ اللي تكتبه.</p>
<div class="lb">
<select id="lb-fn" aria-label="الدالة">
<option value="iban">آيبان سعودي</option>
<option value="saudi-id">هوية أو إقامة</option>
<option value="phone">جوال سعودي</option>
<option value="tafqit">تفقيط مبلغ بالريال</option>
<option value="hijri">تاريخ هجري (اتركه فارغاً لليوم)</option>
<option value="normalize">توحيد نص عربي</option>
</select>
<textarea id="lb-in" aria-label="القيمة" spellcheck="false">SA0380000000608010167519</textarea>
<button class="btn pri" id="lb-go" type="button">جرّب</button>
<div id="lb-out" role="status" aria-live="polite"></div>
</div>
<h2>الدوال</h2>
<ul>
<li><bdi dir="ltr">validateSaudiIban</bdi> · <bdi dir="ltr">validateSaudiId</bdi> · <bdi dir="ltr">normalizeSaudiPhone</bdi>: التحقق السعودي.</li>
<li><bdi dir="ltr">tafqit</bdi> · <bdi dir="ltr">numberToWords</bdi> · <bdi dir="ltr">toHijri</bdi> · <bdi dir="ltr">formatSar</bdi>: المبالغ والتاريخ.</li>
<li><bdi dir="ltr">zatcaQr</bdi>: نص رمز الفاتورة الإلكترونية (المرحلة الأولى).</li>
<li><bdi dir="ltr">normalize</bdi> · <bdi dir="ltr">removeTashkeel</bdi> · <bdi dir="ltr">toWestern</bdi> · <bdi dir="ltr">toArabicDigits</bdi> · <bdi dir="ltr">slugify</bdi> · <bdi dir="ltr">arabicCount</bdi>: النص العربي.</li>
</ul>
<p class="lead">التحقق يتأكد من صحة التنسيق فقط، ولا يضمن سريان الهوية أو نشاط الحساب البنكي.</p>
<p class="lead"><a href="https://www.npmjs.com/package/tatweea" rel="noopener" target="_blank">الصفحة على npm</a> · <a href="https://github.com/khly500/tatweea" rel="noopener" target="_blank">الكود على GitHub</a></p>
<script src="/tatlib.js" defer></script>`;
  write('tatlib/index.html', page({
    title: `مكتبة تطويع: دوال عربية للمطور (آيبان وهوية وتفقيط وهجري) | ${NAME}`,
    description: 'مكتبة npm مجانية بدون اعتماديات: آيبان وهوية وجوال سعودي، تفقيط، هجري، زاتكا، وأمر npx لإضافة أكواد تطويع لمشروعك. جرّبها هنا.',
    path: '/tatlib/', body,
  }));
  return ['/tatlib/'];
}
