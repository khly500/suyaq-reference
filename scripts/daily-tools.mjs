// صفحات الأدوات اليومية تحت /tools/. تُستدعى من build-site.mjs
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
import fs from 'node:fs';
import path from 'node:path';

const CSS = `<style>
.dy{max-width:680px}
.dy [hidden]{display:none!important}
.dy label{display:block;font-size:14px;color:var(--mut);margin:14px 0 6px}
.dy input:not([type=checkbox]),.dy select,.dy textarea{width:100%;box-sizing:border-box;font:inherit;font-size:17px;background:var(--p1);color:var(--tx);border:1px solid var(--bd);border-radius:12px;padding:12px 14px;min-height:52px;text-align:start}
.dy textarea{min-height:130px}
.dy .dy-ck{display:flex;gap:10px;align-items:center;color:var(--tx);font-size:16px}
.dy-ck input{width:22px;height:22px}
.dy-2{display:grid;grid-template-columns:1fr 1fr;gap:0 12px;align-items:end}
.dy-item{display:grid;grid-template-columns:2fr 1fr 1fr;gap:8px;margin-top:8px}
.dy-btns{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}
.dy-out{margin-top:16px}
.dy-out img{display:block;margin:0 auto 12px;max-width:240px;width:100%;background:#fff;border-radius:12px}
.dy-big{text-align:center;border:1px solid var(--bd);border-radius:22px;background:var(--p2);padding:18px 12px;margin-bottom:10px}
.dy-big span{display:block;color:var(--mut)}
.dy-big b{display:block;font-size:clamp(30px,9vw,46px);line-height:1.6}
.dy-r{display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid var(--bd);padding:10px 2px}
.dy-r span{color:var(--mut)}
.dy-pass{font-family:monospace;font-size:24px;background:var(--p1);border:1px solid var(--bd);border-radius:12px;padding:16px;overflow-wrap:anywhere;text-align:center}
.dy-paper{background:#fff;color:#161616;border:1px solid var(--bd);border-radius:14px;padding:22px 16px;margin:14px 0;text-align:center}
.dy-paper h2{margin:0 0 6px;font-size:21px;color:#161616}
.dy-paper p{margin:2px 0}
.dy-paper .dy-seller{font-weight:700;font-size:19px}
.dy-paper table{width:100%;border-collapse:collapse;margin:14px 0;font-size:15px}
.dy-paper th,.dy-paper td{border-bottom:1px solid #ccc;padding:6px 4px;text-align:start;color:#161616}
.dy-paper .dy-r{border-color:#ccc}
.dy-paper .dy-r span{color:#444}
.dy-paper .dy-total{font-size:19px;font-weight:700}
.dy-paper img{display:block;margin:16px auto 0;width:170px}
.dy-year{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:18px}
.dy-year table{width:100%;border-collapse:collapse;table-layout:fixed;align-self:start}
.dy-year caption{font-weight:700;padding:4px}
.dy-year th{font-size:12px;color:var(--mut);padding:2px}
.dy-year td{text-align:center;border:1px solid var(--bd);padding:2px 0;line-height:1.3}
.dy-year td b{display:block;font-size:15px}
.dy-year td small{display:block;font-size:10px;color:var(--mut)}
@media print{
  body *{visibility:hidden}
  .dy-print,.dy-print *{visibility:visible}
  .dy-print{position:absolute;top:0;right:0;left:0;margin:0;border:0;padding:0;background:#fff;color:#000}
  .dy-year{grid-template-columns:repeat(3,1fr);gap:8px}
  .dy-year td,.dy-year th,.dy-year td small,.dy-year caption{color:#000;border-color:#999;font-size:9px}
  .dy-year td b{font-size:11px}
  @page{margin:10mm}
}
</style>`;

const QRLIB = '<script src="https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js" integrity="sha256-GK45n4EYK8nekW6cd7GV3yDMWNby1VpisIWimfG/F4A=" crossorigin="anonymous"></script>';
const input = (name, label, attrs = 'type="text" autocomplete="off"') => `<label>${label}<input name="${name}" ${attrs}></label>`;
const money = (name, label) => input(name, label, 'type="text" inputmode="decimal" autocomplete="off"');
const select = (name, label, opts) => `<label>${label}<select name="${name}">${opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>`;
const check = (name, label, on = true) => `<label class="dy-ck"><input type="checkbox" name="${name}"${on ? ' checked' : ''}>${label}</label>`;
const MONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
const dateBox = (p, label) => select(`${p}type`, label, [['g', 'ميلادي'], ['h', 'هجري']]) +
  `<div data-g="${p}">${input(`${p}date`, 'التاريخ', 'type="date"')}</div><div data-h="${p}" hidden><div class="dy-2">${money(`${p}day`, 'اليوم')}${select(`${p}month`, 'الشهر', MONTHS.map((m, i) => [i + 1, m]))}</div>${money(`${p}year`, 'السنة الهجرية')}</div>`;
const item = '<div class="dy-item"><input data-f="name" placeholder="الصنف" aria-label="الصنف"><input data-f="qty" value="1" inputmode="decimal" aria-label="الكمية"><input data-f="price" placeholder="السعر" inputmode="decimal" aria-label="سعر الوحدة"></div>';

export const PAGES = [
  {
    slug: 'invoice', kind: 'invoice', name: 'فاتورة ضريبية', title: 'إنشاء فاتورة ضريبية مبسطة مع رمز QR', libs: QRLIB,
    description: 'أنشئ فاتورة ضريبية مبسطة جاهزة للطباعة أو PDF فيها رمز QR للمرحلة الأولى، وضريبة 15% محسوبة.',
    lead: 'عبّئ بيانات منشأتك والأصناف، واطبع الفاتورة أو احفظها PDF. هذه الأداة للمرحلة الأولى فقط. إن كانت منشأتك ضمن مرحلة الربط والتكامل (المرحلة الثانية) فتحتاج نظام فوترة معتمداً من هيئة الزكاة والضريبة والجمارك.',
    form: input('seller', 'اسم المنشأة') + money('vatNumber', 'الرقم الضريبي (15 رقماً)') + input('address', 'العنوان (اختياري)') + input('number', 'رقم الفاتورة (اختياري)') + input('time', 'تاريخ ووقت الفاتورة', 'type="datetime-local"') + input('buyer', 'اسم العميل (اختياري)') +
      select('inclusive', 'الأسعار', [['yes', 'شاملة الضريبة'], ['no', 'قبل الضريبة']]) + `<label>الأصناف: الاسم، الكمية، سعر الوحدة</label><div data-items>${item}</div><div class="dy-btns"><button class="btn" type="button" data-add>أضف صنف</button></div>`,
    after: '<div class="dy-paper dy-print" hidden></div><div class="dy-btns"><button class="btn pri" type="button" data-print hidden>طباعة أو حفظ PDF</button></div>',
    how: ['الرمز يغطي الحقول الخمسة للمرحلة الأولى: اسم البائع، الرقم الضريبي، التاريخ، الإجمالي، الضريبة.', 'المرحلة الثانية (الربط والتكامل) تحتاج نظام فوترة معتمداً، وهذه الأداة لا تغني عنه.'],
    src: ['هيئة الزكاة والضريبة والجمارك: الفوترة الإلكترونية', 'https://zatca.gov.sa/ar/E-Invoicing/Pages/default.aspx'],
  },
  {
    slug: 'qr', kind: 'qr', name: 'مولّد رمز QR', title: 'مولّد رمز QR لأي رابط أو نص', libs: QRLIB,
    description: 'حوّل رابط موقعك أو متجرك أو موقعك على الخريطة إلى رمز QR وحمّله مجاناً، بلا تسجيل ولا انتهاء.',
    lead: 'الصق الرابط أو اكتب النص، ونزّل صورة الرمز.',
    form: '<label>الرابط أو النص<textarea name="text" dir="auto" maxlength="900"></textarea></label>',
    how: ['الرمز يحمل النص نفسه، فما ينتهي ولا يمر على موقعنا.', 'لموقع على الخريطة: انسخ رابط المشاركة من تطبيق الخرائط والصقه.', 'للواتساب مع رسالة جاهزة استخدم <a href="/tools/whatsapp/">رابط واتساب</a>.'],
  },
  {
    slug: 'installment', kind: 'installment', name: 'حاسبة التقسيط', title: 'حاسبة التقسيط وأرباح التمويل',
    description: 'احسب القسط الشهري وأرباح التمويل بنسبة ثابتة أو متناقصة، واعرف ما تعادله النسبة الثابتة.',
    lead: 'اكتب المبلغ والدفعة الأولى والنسبة السنوية والمدة.',
    form: money('amount', 'سعر السلعة أو مبلغ التمويل (ريال)') + money('down', 'الدفعة الأولى (اختياري)') + money('rate', 'نسبة الربح السنوية %') + money('months', 'المدة بالأشهر') + select('type', 'نوع النسبة', [['flat', 'ثابتة (هامش على أصل المبلغ)'], ['reducing', 'متناقصة (على المبلغ المتبقي)']]),
    how: ['الثابتة: الأرباح = المبلغ × النسبة × السنوات.', 'المتناقصة: الربح كل شهر على المبلغ المتبقي فقط.', 'النسبة الثابتة تعادل نسبة متناقصة أعلى منها بكثير، فقارن العروض بنفس النوع.', 'عرض جهة التمويل قد يضيف رسوماً إدارية وتأميناً لا تدخل في الحساب.'],
  },
  {
    slug: 'date-difference', kind: 'datediff', name: 'فرق الأيام', title: 'حاسبة الفرق بين تاريخين بالهجري والميلادي', date: true,
    description: 'كم يوماً بين تاريخين؟ اختر كل تاريخ هجرياً أو ميلادياً وخذ الفرق بالأيام والأشهر والسنوات.',
    lead: 'اختر التاريخين، ولو واحد هجري والثاني ميلادي.',
    form: dateBox('a', 'التاريخ الأول') + dateBox('b', 'التاريخ الثاني'),
    how: ['الفرق لا يحسب يوم البداية.', 'التاريخ الهجري بتقويم أم القرى.'],
  },
  {
    slug: 'hijri-calendar', kind: 'calendar', name: 'التقويم الهجري', title: 'التقويم الهجري كاملاً للطباعة', date: true,
    description: 'تقويم هجري للسنة كاملة بتقويم أم القرى، مع الموافق الميلادي لكل يوم، جاهز للطباعة.',
    lead: 'اختر السنة واطبع التقويم. الرقم الصغير هو الموافق الميلادي (يوم/شهر).',
    form: '<label>السنة الهجرية<select name="year"></select></label><div class="dy-btns"><button class="btn pri" type="button" data-print>طباعة أو حفظ PDF</button></div>',
    outClass: 'dy-out dy-print', wide: true,
    how: ['مبني على تقويم أم القرى. دخول رمضان وشوال وذي الحجة شرعاً يثبت بالرؤية.'],
  },
  {
    slug: 'tweet-counter', kind: 'tweet', name: 'عدّاد التغريدة', title: 'عدّاد أحرف تويتر (إكس) بالعربي',
    description: 'اعرف طول تغريدتك كما يحسبها إكس: العربي حرف، والإيموجي حرفان، والرابط 23.',
    lead: 'اكتب التغريدة وشوف الباقي لك.',
    form: '<label>التغريدة<textarea name="text" dir="auto"></textarea></label>',
    how: ['العربي والإنجليزي والأرقام: كل واحد يُحسب 1.', 'الإيموجي يُحسب 2، والرابط 23 مهما كان طوله.', 'الحد 280 للحساب العادي.'],
    src: ['توثيق إكس: عدّ الأحرف', 'https://docs.x.com/fundamentals/counting-characters'],
  },
  {
    slug: 'password', kind: 'password', name: 'مولّد كلمات المرور', title: 'مولّد كلمات مرور قوية',
    description: 'ولّد كلمة مرور قوية وعشوائية في متصفحك، بالطول والأنواع التي تختارها.',
    lead: 'اختر الطول والأنواع.',
    form: input('length', 'الطول (8 إلى 64)', 'type="number" min="8" max="64" value="16"') + check('lower', 'حروف صغيرة') + check('upper', 'حروف كبيرة') + check('digits', 'أرقام') + check('symbols', 'رموز') + check('clear', 'بلا حروف متشابهة (O و0 و l و1)', false) + '<div class="dy-btns"><button class="btn pri" type="button" data-make>ولّد غيرها</button></div>',
    how: ['استخدم كلمة مختلفة لكل حساب، واحفظها في مدير كلمات مرور.', 'فعّل التحقق بخطوتين في حساباتك المهمة.'],
  },
  {
    slug: 'excel-dates', kind: 'excel', name: 'تواريخ إكسل', title: 'تحويل التواريخ الهجرية في ملف إكسل إلى ميلادي', date: true,
    description: 'ارفع ملف Excel وتتحول كل الخلايا المكتوبة بالهجري إلى تاريخ ميلادي.',
    lead: 'اختر ملف xlsx، ونحوّل كل خلية مكتوبة بالهجري مثل 1447/01/15 أو 15-01-1447.',
    form: input('file', 'ملف Excel (xlsx)', 'type="file" accept=".xlsx"'),
    how: ['الخلية المحوّلة تصير تاريخاً حقيقياً بصيغة 2025-07-10، وباقي الملف كما هو.', 'خلايا المعادلات ما نلمسها.', 'إذا كانت الخلية تاريخاً أصلاً ومعروضة بالهجري، غيّر نوع التقويم من «تنسيق الخلايا» في إكسل.', 'احتفظ بنسختك الأصلية وراجع النتيجة.'],
  },
];

export default function ({ page, write, ROOT, SITE, NAME }) {
  const read = (f) => fs.readFileSync(path.join(ROOT, 'scripts', f), 'utf8').replace(/\r\n/g, '\n');
  const core = read('daily-core.cjs');
  // حاسبات التاريخ نأخذها من work-core بدل تكرارها
  const dates = `(function(){var module={exports:{}};\n${read('work-core.cjs')}\nwindow.TW=module.exports})();`;
  return PAGES.map((p) => {
    const url = `/tools/${p.slug}/`;
    write(`tools/${p.slug}/index.html`, page({
      title: `${p.title} | ${NAME}`, description: p.description, path: url,
      ld: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: p.title, description: p.description, url: SITE + url, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Web', offers: { '@type': 'Offer', price: '0', priceCurrency: 'SAR' } }],
      body: `${CSS}<div class="crumb"><a href="/">${NAME}</a> / <a href="/tools/">الأدوات</a> / ${p.name}</div><h1>${p.title}</h1><p class="lead">${p.lead}</p>
<div data-daily="${p.kind}"><div class="dy">${p.form}</div>${p.wide ? '' : '<div class="dy">'}<div class="${p.outClass || 'dy-out'}" aria-live="polite"></div>${p.after || ''}${p.wide ? '' : '</div>'}</div>
<noscript><p class="lead">هذه الأداة تحتاج تفعيل جافاسكربت.</p></noscript>
<h2>ملاحظات</h2><ul class="l">${p.how.map((x) => `<li>${x}</li>`).join('')}</ul>${p.src ? `<p class="lead">المصدر: <a href="${p.src[1]}" rel="noopener">${p.src[0]}</a></p>` : ''}
<p class="lead"><a href="/tools/">أدوات أخرى</a></p>${p.libs || ''}${p.date ? `<script>${dates}</script>` : ''}<script>${core}</script>`,
    }));
    return url;
  });
}
