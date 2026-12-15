// صفحة «السيرة الذاتية». تُستدعى من build-site.mjs
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
import fs from 'node:fs';
import path from 'node:path';

const CSS = `<style>
.cv{max-width:680px}
.cv label{display:block;font-size:14px;color:var(--mut);margin:14px 0 6px}
.cv input,.cv textarea{width:100%;box-sizing:border-box;font:inherit;font-size:17px;background:var(--p1);color:var(--tx);border:1px solid var(--bd);border-radius:12px;padding:12px 14px;min-height:52px}
.cv textarea{min-height:100px}
.cv-exp{border:1px solid var(--bd);border-radius:16px;padding:4px 14px 14px;margin-top:12px}
.cv-paper{background:#fff;color:#161616;border:1px solid var(--bd);border-radius:14px;padding:26px 22px;margin:14px 0 12px;line-height:1.9;overflow-wrap:anywhere}
.cv-paper .cv-name{margin:0;font-size:28px;color:#161616}
.cv-paper .cv-title{margin:2px 0;font-size:17px;color:#444}
.cv-paper .cv-contact{margin:4px 0;font-size:14px;color:#444;display:flex;flex-wrap:wrap;gap:4px 16px}
.cv-paper h3{font-size:17px;color:#161616;border-bottom:2px solid #161616;padding-bottom:2px;margin:18px 0 8px}
.cv-paper p{margin:4px 0;white-space:pre-wrap}
.cv-paper .cv-head{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
.cv-paper .cv-head span{color:#555;font-size:14px}
.cv-paper ul{margin:4px 0;padding-inline-start:20px}
.lt-btns{display:flex;gap:10px;flex-wrap:wrap}
@media print{
  body *{visibility:hidden}
  .cv-paper,.cv-paper *{visibility:visible}
  .cv-paper{position:absolute;top:0;right:0;left:0;margin:0;border:0;padding:0;font-size:12pt}
}
</style>`;

const input = (name, label) => `<label>${label}<input name="${name}" type="text" autocomplete="off"></label>`;
const area = (name, label) => `<label>${label}<textarea name="${name}"></textarea></label>`;

export default function ({ page, write, ROOT, SITE, NAME }) {
  const core = fs.readFileSync(path.join(ROOT, 'scripts', 'cv-core.cjs'), 'utf8').replace(/\r\n/g, '\n');
  const url = '/cv/';
  const title = 'اكتب سيرتك الذاتية بالعربي';
  const description = 'كاتب سيرة ذاتية عربي: عبّئ معلوماتك وتطلع لك سيرة مرتبة، احفظها PDF أو انسخها.';
  write('cv/index.html', page({
    title: `${title} | ${NAME}`, description, path: url,
    ld: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: title, description, url: SITE + url, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Web', offers: { '@type': 'Offer', price: '0', priceCurrency: 'SAR' } }],
    body: `${CSS}<div class="crumb"><a href="/">${NAME}</a> / السيرة الذاتية</div><h1>${title}</h1><p class="lead">عبّئ معلوماتك، والسيرة تترتب تحت. اترك أي خانة لا تحتاجها.</p>
<div class="cv"><div data-cv>
${input('name', 'الاسم')}${input('title', 'المسمى (مثلاً: محاسب)')}${input('phone', 'الجوال')}${input('email', 'البريد')}${input('city', 'المدينة')}${input('link', 'رابط حسابك المهني (اختياري)')}
${area('summary', 'نبذة عنك في سطرين أو ثلاثة')}
<h2>الخبرات</h2><div class="cv-exp">${input('job', 'الوظيفة')}${input('place', 'جهة العمل')}${input('when', 'الفترة (مثلاً: 2022 - 2025)')}${area('tasks', 'أهم ما أنجزته (كل نقطة في سطر)')}</div>
<p><button class="btn" type="button" data-add>أضف خبرة ثانية</button></p>
${area('education', 'التعليم (كل مؤهل في سطر)')}${area('courses', 'الدورات والشهادات (كل واحدة في سطر)')}${area('skills', 'المهارات (كل مهارة في سطر)')}${area('languages', 'اللغات (كل لغة في سطر)')}
</div><h2>سيرتك</h2><div class="cv-paper" dir="rtl"></div>
<div class="lt-btns"><button class="btn pri" type="button" data-print>حفظ PDF أو طباعة</button><button class="btn" type="button" data-copy>نسخ النص</button></div></div>
<noscript><p class="lead">هذه الأداة تحتاج تفعيل جافاسكربت.</p></noscript>
<h2>نصائح قصيرة</h2><ul class="l"><li>خلّها صفحة أو صفحتين.</li><li>ابدأ بأحدث خبرة.</li><li>اكتب ما أنجزته بأرقام إن وجدت، لا قائمة مهامك فقط.</li></ul>
<p class="lead">ومعها <a href="/letters/job-application/">خطاب طلب التوظيف</a>.</p><script>${core}</script>`,
  }));
  return [url];
}
