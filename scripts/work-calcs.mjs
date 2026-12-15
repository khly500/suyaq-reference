// صفحات حاسبات العمل تحت /tools/. تُستدعى من build-site.mjs
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
import fs from 'node:fs';
import path from 'node:path';

const CSS = `<style>
.wk{max-width:640px}
.wk label{display:block;font-size:14px;color:var(--mut);margin:14px 0 6px}
.wk input,.wk select{width:100%;box-sizing:border-box;font:inherit;font-size:19px;background:var(--p1);color:var(--tx);border:1px solid var(--bd);border-radius:12px;padding:12px 14px;text-align:right;min-height:54px}
.wk-2{display:grid;grid-template-columns:1fr 1fr;gap:0 12px;align-items:end}
.wk output{display:block;margin-top:18px}
.wk-big{text-align:center;border:1px solid var(--bd);border-radius:22px;background:var(--p2);padding:20px 12px;margin-bottom:10px}
.wk-big span{display:block;color:var(--mut)}
.wk-big b{display:block;font-size:clamp(30px,9vw,48px);line-height:1.6}
.wk-r{display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid var(--bd);padding:10px 2px}
.wk-r span{color:var(--mut)}
</style>`;

const LAW = ['نظام العمل (وزارة الموارد البشرية)', 'https://www.hrsd.gov.sa/sites/default/files/2025-11/labor-law.pdf'];
const GOSI = ['المؤسسة العامة للتأمينات الاجتماعية', 'https://awareness.gosi.gov.sa/businessJourney.html'];
function field(name, label, type = 'text') { return fieldHtml(name, label, type); }
const fieldHtml = (name, label, type) => `<label for="${name}">${label}</label><input id="${name}" name="${name}" type="${type}"${type === 'text' ? ' inputmode="decimal" autocomplete="off"' : ''}>`;
function select(name, label, opts) { return selectHtml(name, label, opts); }
const selectHtml = (name, label, opts) => `<label for="${name}">${label}</label><select id="${name}" name="${name}">${opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>`;

const UNI = [
  ['40,30,30,0', 'أم القرى: العلمي والإداري والنظري'],
  ['30,20,40,10', 'الإمام محمد بن سعود: المسار الصحي'],
  ['40,30,30,0', 'الإمام محمد بن سعود: العلوم التطبيقية'],
  ['60,40,0,0', 'الإمام محمد بن سعود: الإنساني والإداري والشرعي'],
  ['10,50,40,0', 'فهد للبترول والمعادن: القبول بعد الثانوية'],
  ['30,30,40,0', 'أوزان 30 / 30 / 40'],
  ['', 'أوزان أكتبها بنفسي'],
];
const num = (name, label) => `<div>${field(name, label)}</div>`;
const MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
const ZAKAT_GUIDE = ['هيئة الزكاة والضريبة والجمارك: دليل زكاة الأفراد', 'https://zatca.gov.sa/ar/HelpCenter/guidelines/Documents/Zakat_Individual.pdf'];


export const PAGES = [
  {
    slug: 'zakat', kind: 'zakat', name: 'حاسبة الزكاة', group: 'life', src: ZAKAT_GUIDE,
    title: 'حاسبة زكاة المال',
    description: 'احسب زكاة مالك: النصاب بسعر الذهب أو الفضة اليوم، والمقدار 2.5٪.',
    lead: 'اكتب المبلغ الذي مر عليه سنة هجرية، وسعر الجرام اليوم.',
    form: field('money', 'المال الذي حال عليه الحول (ريال)') + field('silver', 'سعر جرام الفضة اليوم (ريال)') + field('gold', 'سعر جرام الذهب الخالص اليوم (ريال)'),
    how: ['النصاب: قيمة 85 جراماً من الذهب الخالص أو 595 جراماً من الفضة الخالصة، ونصاب النقود أقلهما.', 'إذا بلغ مالك النصاب وحال عليه الحول فزكاته ربع العشر: المبلغ مقسوماً على 40.', 'لزكاة الأسهم وعروض التجارة والديون تفاصيل في دليل الهيئة.'],
  },
  {
    slug: 'age', kind: 'age', name: 'حاسبة العمر', group: 'life',
    title: 'حاسبة العمر بالهجري والميلادي',
    description: 'احسب عمرك بالهجري والميلادي بالسنوات والأشهر والأيام، وكم باقي على يوم ميلادك.',
    lead: 'اختر تاريخ ميلادك بالميلادي.',
    form: field('birth', 'تاريخ الميلاد', 'date'),
    how: ['العمر الهجري محسوب بتقويم أم القرى، وهو أكبر من الميلادي لأن السنة الهجرية أقصر بنحو 11 يوماً.', 'إذا تعرف تاريخك بالهجري فقط، حوّله أولاً من أداة تحويل التاريخ.'],
  },
  {
    slug: 'hijri-to-gregorian', kind: 'h2g', name: 'من هجري إلى ميلادي', group: 'life',
    title: 'تحويل التاريخ من هجري إلى ميلادي',
    description: 'حوّل أي تاريخ هجري إلى ميلادي بتقويم أم القرى المعتمد في السعودية.',
    lead: 'اكتب اليوم واختر الشهر واكتب السنة الهجرية.',
    form: '<div class="wk-2">' + num('hday', 'اليوم') + `<div>${select('hmonth', 'الشهر', MONTHS.map((m, i) => [i + 1, m]))}</div>` + '</div>' + field('hyear', 'السنة الهجرية'),
    how: ['التحويل بتقويم أم القرى.', 'للعكس من ميلادي إلى هجري استخدم <a href="/tools/hijri/">أداة التاريخ الهجري</a>.'],
  },  {
    slug: 'weighted-ratio', kind: 'ratio', name: 'النسبة الموزونة', group: 'student',
    src: [['جامعة أم القرى: القبول', 'https://uqu.edu.sa/App/Admission'], ['جامعة الإمام: حساب النسبة المركبة', 'https://units.imamu.edu.sa/deanships/admission/Pages/admission/calculate.html'], ['جامعة الملك فهد للبترول: القبول', 'https://apply.kfupm.edu.sa/undergraduate-regular-admissions/']],
    title: 'حاسبة النسبة الموزونة للقدرات والتحصيلي',
    description: 'احسب نسبتك الموزونة (المركبة) من الثانوية والقدرات والتحصيلي، بأوزان جامعتك أو أوزان تكتبها.',
    lead: 'اختر جامعتك واكتب درجاتك، وتظهر نسبتك.',
    form: select('preset', 'الجامعة والمسار', UNI) +
      '<div class="wk-2">' + num('school', 'نسبة الثانوية') + num('gat', 'درجة القدرات') + num('tahsili', 'درجة التحصيلي') + num('step', 'درجة STEP (إن لزمت)') + '</div>' +
      '<p class="lead">الأوزان (من 100):</p><div class="wk-2">' + num('w_school', 'وزن الثانوية') + num('w_gat', 'وزن القدرات') + num('w_tahsili', 'وزن التحصيلي') + num('w_step', 'وزن STEP') + '</div>',
    how: ['كل درجة تُضرب في وزنها، ويُجمع الناتج ويُقسم على 100.', 'الأوزان والحد الأدنى للقبول تختلف حسب الجامعة والمسار والسنة، وتقدر تعدّل الأوزان من الخانات.'],
  },
  {
    slug: 'end-of-service', kind: 'eos', name: 'مكافأة نهاية الخدمة', src: LAW,
    title: 'حاسبة مكافأة نهاية الخدمة في السعودية',
    description: 'احسب مكافأة نهاية الخدمة حسب نظام العمل السعودي: استقالة أو انتهاء عقد، من تاريخ المباشرة وآخر راتب.',
    lead: 'اكتب آخر راتب وتاريخ المباشرة، وتظهر مكافأتك.',
    form: field('wage', 'آخر راتب شهري (الأساسي مع البدلات الثابتة)') + field('start', 'أول يوم عمل', 'date') + field('end', 'آخر يوم عمل', 'date') +
      select('reason', 'كيف انتهى العقد؟', [['full', 'انتهى العقد أو أنهاه صاحب العمل'], ['resign', 'استقالة'], ['full', 'ترك العمل لقوة قاهرة'], ['full', 'العاملة: خلال 6 أشهر من الزواج أو 3 من الوضع'], ['none', 'فصل بموجب المادة 80']]),
    how: ['نصف أجر شهر عن كل سنة من الخمس الأولى، وأجر شهر عن كل سنة بعدها، وكسور السنة بنسبتها (المادة 84).', 'في الاستقالة: لا شيء قبل سنتين، والثلث من سنتين إلى خمس، والثلثان فوق خمس ودون عشر، وكاملة من عشر سنوات (المادة 85).', 'تُستحق كاملة عند ترك العمل لقوة قاهرة، وللعاملة خلال ستة أشهر من زواجها أو ثلاثة من وضعها (المادة 87).'],
  },
  {
    slug: 'annual-leave', kind: 'leave', name: 'رصيد الإجازة السنوية', src: LAW,
    title: 'حاسبة رصيد الإجازة السنوية وقيمتها',
    description: 'احسب رصيد إجازتك السنوية وقيمتها المالية حسب نظام العمل السعودي: 21 يوماً أو 30 بعد خمس سنوات.',
    lead: 'اكتب تاريخ المباشرة، ويظهر رصيدك وقيمته.',
    form: field('start', 'أول يوم عمل', 'date') + field('end', 'احسب حتى تاريخ', 'date') + field('carried', 'أيام باقية لك من سنوات سابقة (إن وجدت)') + field('taken', 'أيام أخذتها من سنتك الحالية') + field('wage', 'راتبك الشهري (لحساب قيمة الرصيد)'),
    how: ['21 يوماً على الأقل عن كل سنة، وتصير 30 يوماً على الأقل بعد خمس سنوات متصلة عند نفس صاحب العمل (المادة 109).', 'إذا تركت العمل قبل استعمال إجازتك فلك أجرتها، وأجرة أجزاء السنة بنسبة ما عملت (المادة 111).', 'أجر اليوم هو الراتب الشهري مقسوماً على 30 (المادة 2). وسنتك الحالية تبدأ من تاريخ مباشرتك.'],
  },
  {
    slug: 'net-salary', kind: 'net', name: 'الراتب بعد التأمينات', src: GOSI,
    title: 'حاسبة الراتب بعد خصم التأمينات الاجتماعية',
    description: 'احسب صافي راتبك بعد خصم التأمينات الاجتماعية للسعودي (النظام السابق والجديد) وغير السعودي.',
    lead: 'اكتب راتبك، ويظهر الخصم والصافي.',
    form: field('basic', 'الراتب الأساسي') + field('housing', 'بدل السكن') + field('other', 'بدلات ثانية') +
      select('kind', 'أنت', [['old', 'سعودي مسجل قبل 3 يوليو 2024'], ['new', 'سعودي أول تسجيل من 3 يوليو 2024'], ['foreign', 'غير سعودي']]),
    how: ['الخصم من الأساسي وبدل السكن، وحدّه الأعلى 45,000 ريال شهرياً.', 'المسجل قبل 3 يوليو 2024: المعاشات 9٪ وساند 0.75٪.', 'المسجل لأول مرة بعدها: المعاشات ترتفع نصف نقطة كل يوليو من 2025 حتى تصل 11٪، ومعها ساند 0.75٪.', 'غير السعودي لا يُخصم من راتبه اشتراك تأمينات.'],
  },
];

const sourceLine = (src) => `<p class="lead">المصدر: ${(Array.isArray(src[0]) ? src : [src]).map((x) => `<a href="${x[1]}" rel="noopener" target="_blank">${x[0]}</a>`).join(' · ')}</p>`;

export default function ({ page, write, ROOT, SITE, NAME }) {
  const core = fs.readFileSync(path.join(ROOT, 'scripts', 'work-core.cjs'), 'utf8').replace(/\r\n/g, '\n');
  return PAGES.map((p) => {
    const url = `/tools/${p.slug}/`;
    const others = PAGES.filter((x) => x !== p && x.group === p.group).map((x) => `<a href="/tools/${x.slug}/">${x.name}</a>`).join(' · ');
    write(url.slice(1) + 'index.html', page({
      title: `${p.title} | ${NAME}`, description: p.description, path: url,
      ld: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: p.title, description: p.description, url: SITE + url, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Web', offers: { '@type': 'Offer', price: '0', priceCurrency: 'SAR' } }],
      body: `${CSS}<div class="crumb"><a href="/">${NAME}</a> / <a href="/tools/">الأدوات</a> / ${p.name}</div><h1>${p.title}</h1><p class="lead">${p.lead}</p>
<div class="wk" data-work="${p.kind}">${p.form}<output aria-live="polite"></output></div><noscript><p class="lead">هذه الأداة تحتاج تفعيل جافاسكربت.</p></noscript>
<h2>كيف تُحسب؟</h2>${p.how.map((h) => `<p class="lead">${h}</p>`).join('')}${p.src ? sourceLine(p.src) : ''}
${others ? `<p class="lead">حاسبات ثانية: ${others}</p>` : ''}<script>${core}</script>`,
    }));
    return url;
  });
}
