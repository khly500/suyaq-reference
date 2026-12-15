// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
// مسارات التعلّم: صفحات ترتّب أدلة الموقع وأدواته بالترتيب لهدف واحد. تُستدعى من build-site.mjs
import HOW from './how.mjs';
const EXTRA = { '/tools/vat/': 'حاسبة ضريبة القيمة المضافة', '/launch/': 'عدّة إطلاق التطبيق', '/mosaed/': 'بوت خدمة العملاء', '/architect/': 'معمار تطويع', '/p/bot-from-files-whatsapp-telegram-javascript/': 'بوت يرد من معلومات محلك ويحوّل لموظف' };
const nameOf = (h) => (HOW.find((g) => `/how/${g.slug}/` === h) || {}).title || EXTRA[h] || h;
const PATHS = [
  { slug: 'open-store', title: 'مسار: افتح متجرك الإلكتروني', desc: 'من اختيار المنصة إلى الدفع والتقسيط والفاتورة والعنوان وخدمة العملاء.', intro: 'خطوات مرتبة لمن يبي يفتح متجراً ويشغّله. كل خطوة دليل فيه التفاصيل والمصادر الرسمية.', steps: [
    ['/how/online-store/', 'اختر المنصة: سلة أو زد أو برمجة خاصة، ومتطلبات المتجر في السعودية.'],
    ['/how/salla-theme/', 'اختر قالب متجرك في سلة وجرّبه قبل الشراء.'],
    ['/how/mada-payment/', 'اربط الدفع بمدى وفيزا عبر بوابة دفع.'],
    ['/how/tabby-payment/', 'أضف التقسيط عبر تابي.'],
    ['/how/tamara-payment/', 'أو أضف التقسيط عبر تمارا.'],
    ['/tools/vat/', 'احسب ضريبة القيمة المضافة لأسعارك.'],
    ['/how/zatca-qr/', 'أصدر فاتورة مبسطة برمز QR.'],
    ['/how/national-address/', 'تحقق من العنوان الوطني للعميل.'],
    ['/how/connect-bot/', 'اربط بوتاً يرد على عملائك.'],
    ['/how/google-search/', 'خلّ متجرك يظهر في قوقل.'] ] },
  { slug: 'build-app', title: 'مسار: ابنِ تطبيقك وانشره', desc: 'من الفكرة والتكلفة إلى البناء بالذكاء الاصطناعي ورمز التحقق والنشر في المتاجر.', intro: 'خطوات مرتبة من فكرة التطبيق إلى نشره في آبل وقوقل بلاي.', steps: [
    ['/how/mobile-app/', 'حدّد المشكلة واختر طريقة البناء.'],
    ['/how/app-cost/', 'احسب تكلفة التشغيل الشهرية.'],
    ['/how/build-with-ai/', 'ابنِ مرحلة مرحلة بالذكاء الاصطناعي.'],
    ['/how/arabic-rtl/', 'اضبط الواجهة العربية (RTL).'],
    ['/how/sms-otp/', 'أضف رمز التحقق للجوال.'],
    ['/how/mada-payment/', 'أضف الدفع إن كان تطبيقك يبيع.'],
    ['/launch/', 'جهّز عدّة إطلاق التطبيق.'],
    ['/how/publish-app/', 'انشر في App Store وقوقل بلاي.'] ] },
  { slug: 'customer-bot', title: 'مسار: بوت يرد على عملائك', desc: 'من فكرة البوت وتجربته إلى ربطه بواتساب ومتجرك وعيادتك.', intro: 'خطوات مرتبة لمن يبي بوت يخدم عملاءه بالسعودي.', steps: [
    ['/mosaed/', 'جرّب شكل الرد بنوع نشاطك.'],
    ['/how/whatsapp-bot/', 'اختر طريقة بوت واتساب: أبسطها رسالة ترحيب.'],
    ['/how/connect-bot/', 'اربطه بمتجر سلة أو واتساب للأعمال أو عيادتك.'],
    ['/architect/', 'ولّد تعليمات البوت بلهجتك وطبيعة عملك.'],
    ['/p/bot-from-files-whatsapp-telegram-javascript/', 'كود بوت يرد من معلومات محلك ويحوّل لموظف.'] ] },
  { slug: 'website-search', title: 'مسار: انشر موقعك وخلّه يظهر في قوقل', desc: 'من شراء النطاق والنشر إلى الظهور في قوقل وضبط العربي.', intro: 'خطوات مرتبة لمن يبي موقعه يطلع للناس.', steps: [
    ['/how/publish-website/', 'انشر موقعك واشترِ نطاقاً.'],
    ['/how/arabic-rtl/', 'اضبط العربي والاتجاه من اليمين.'],
    ['/how/google-search/', 'خلّ موقعك يظهر في قوقل.'],
    ['/how/app-cost/', 'اعرف تكلفة التشغيل الشهرية.'] ] },
];

export default function ({ page, write, NAME }) {
  const crumb = (t) => `<div class="crumb"><a href="/">${NAME}</a> / ${t}</div>`;
  const css = '<style>.pt{counter-reset:s;list-style:none;padding:0;margin:14px 0}.pt li{counter-increment:s;display:flex;gap:12px;align-items:flex-start;margin:0 0 10px;padding:14px;border:1px solid var(--bd);background:var(--p1);border-radius:14px}.pt li:before{content:counter(s);flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:var(--ac);color:var(--acink);font-weight:700}.pt a{font-weight:700}.pt small{display:block;color:var(--mut);margin-top:2px}</style>';
  write('paths/index.html', page({
    title: `مسارات التعلّم: خطوات مرتبة لمشروعك | ${NAME}`,
    description: 'مسارات عربية مرتبة خطوة بخطوة: افتح متجراً، ابنِ تطبيقاً، شغّل بوت عملاء، وانشر موقعك في قوقل.',
    path: '/paths/',
    body: `${crumb('مسارات التعلّم')}${css}<h1>مسارات التعلّم</h1><p class="lead">اختر هدفك، وامشِ على الخطوات بالترتيب.</p><ul class="l">${PATHS.map((x) => `<li><a href="/paths/${x.slug}/">${x.title.replace('مسار: ', '')}</a><small>${x.desc}</small></li>`).join('')}</ul>`,
  }));
  for (const x of PATHS) {
    write(`paths/${x.slug}/index.html`, page({
      title: `${x.title} | ${NAME}`, description: x.desc, path: `/paths/${x.slug}/`,
      body: `${crumb('<a href="/paths/">مسارات التعلّم</a>')}${css}<h1>${x.title}</h1><p class="lead">${x.intro}</p><ol class="pt">${x.steps.map(([h, t]) => `<li><div><a href="${h}">${nameOf(h)}</a><small>${t}</small></div></li>`).join('')}</ol><h2>مسارات أخرى</h2><ul class="l">${PATHS.filter((y) => y !== x).map((y) => `<li><a href="/paths/${y.slug}/">${y.title}</a></li>`).join('')}</ul>`,
    }));
  }
  return ['/paths/', ...PATHS.map((x) => `/paths/${x.slug}/`)];
}
