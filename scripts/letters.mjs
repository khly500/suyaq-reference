// صفحات «نماذج الخطابات»: صفحة رئيسية وصفحة لكل خطاب. تُستدعى من build-site.mjs
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const L = createRequire(import.meta.url)('./letters-core.cjs');

const CSS = `<style>
.lw{max-width:680px}
.lw label{display:block;font-size:14px;color:var(--mut);margin:14px 0 6px}
.lw input,.lw select,.lw textarea{width:100%;box-sizing:border-box;font:inherit;font-size:17px;background:var(--p1);color:var(--tx);border:1px solid var(--bd);border-radius:12px;padding:12px 14px;min-height:52px}
.lw textarea{min-height:110px}
.lt-paper{white-space:pre-wrap;background:#fff;color:#111;border:1px solid var(--bd);border-radius:14px;padding:26px 22px;margin:22px 0 12px;font-size:17px;line-height:2.1}
.lt-btns{display:flex;gap:10px;flex-wrap:wrap}
.lg{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px;margin-top:14px}
.lg a{display:block;border:1px solid var(--bd);background:var(--p1);border-radius:16px;padding:16px;color:var(--tx);text-decoration:none!important}
.lg a:hover{border-color:var(--ac)}
.lg b{display:block;margin-bottom:6px}
.lg small{color:var(--mut);line-height:1.7}
@media print{
  body *{visibility:hidden}
  .lt-paper,.lt-paper *{visibility:visible}
  .lt-paper{position:absolute;top:0;right:0;left:0;margin:0;border:0;padding:0;font-size:14pt}
}
</style>`;

const input = (name, label, type = 'text') => `<label for="${name}">${label}</label><input id="${name}" name="${name}" type="${type}" autocomplete="off">`;
const area = (name, label) => `<label for="${name}">${label}</label><textarea id="${name}" name="${name}"></textarea>`;
const select = (name, label, opts) => `<label for="${name}">${label}</label><select id="${name}" name="${name}">${opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>`;
const GENDER = () => select('gender', 'صاحب الخطاب', [['m', 'موظف'], ['f', 'موظفة']]);

const WHO = () => select('who', 'المعروض موجّه إلى', [['emir', 'أمير المنطقة'], ['king', 'خادم الحرمين الشريفين'], ['crown', 'سمو ولي العهد'], ['minister', 'وزير'], ['charity', 'جمعية خيرية'], ['other', 'جهة أخرى']]) + input('where', 'المنطقة أو الوزارة أو الجمعية أو اسم الجهة');
const person = () => select('gender', 'مقدم الطلب', [['m', 'رجل'], ['f', 'امرأة']]) + input('name', 'الاسم الرباعي') + input('id', 'رقم الهوية') + input('city', 'المدينة') + input('phone', 'الجوال') + input('family', 'عدد أفراد الأسرة (اختياري)') + input('income', 'الدخل الشهري (اختياري)');
const petitionForm = (extra = '') => WHO() + person() + extra + area('details', 'اشرح ظرفك باختصار');
const P = (slug, name, short, extra) => ({ slug, name, group: 'maarid', title: `معروض ${name}`, short, form: petitionForm(extra) });
const W = (slug, name, title, short, form, group = 'work') => ({ slug, name, title, short, form, group });

const MORE = [
  P('aid', 'طلب مساعدة مالية', 'لظرف مادي.', ''),
  P('debt', 'سداد دين', 'بمبلغ الدين وظرفك.', input('amount', 'مبلغ الدين')),
  P('treatment', 'طلب علاج', 'لك أو لأحد أسرتك.', input('patient', 'المريض (مثلاً: والدي فلان)') + input('hospital', 'المستشفى المطلوب (اختياري)')),
  P('loan-relief', 'إعفاء من قرض', 'لقرض تعذر سداده.', input('lender', 'جهة القرض') + input('amount', 'المبلغ المتبقي (اختياري)')),
  P('housing', 'طلب مسكن', 'لمن لا يملك مسكناً.', ''),
  P('job-petition', 'طلب وظيفة', 'معروض لمسؤول بطلب عمل.', input('degree', 'مؤهلك')),
  P('transfer', 'طلب نقل', 'نقل عمل أو دراسة.', input('from', 'من') + input('dest', 'إلى')),
  W('job-application', 'طلب توظيف', 'نموذج خطاب طلب توظيف', 'ترسله مع سيرتك الذاتية.', input('name', 'اسمك') + input('company', 'اسم الشركة') + input('job', 'الوظيفة المطلوبة') + input('degree', 'مؤهلك') + input('experience', 'خبرتك باختصار (اختياري)') + input('phone', 'جوالك') + input('email', 'بريدك (اختياري)')),
  W('advance', 'طلب سلفة', 'نموذج خطاب طلب سلفة من الراتب', 'بالمبلغ وعدد أشهر الخصم.', input('name', 'اسمك') + input('company', 'اسم جهة العمل') + input('manager', 'المدير (اختياري)') + input('job', 'وظيفتك') + input('amount', 'المبلغ') + input('months', 'تُخصم على كم شهر') + input('reason', 'السبب (اختياري)')),
  W('experience', 'طلب شهادة خدمة', 'نموذج خطاب طلب شهادة خبرة', 'بعد ترك العمل أو أثناءه.', input('name', 'اسمك') + input('company', 'اسم جهة العمل') + input('job', 'وظيفتك') + input('from', 'من تاريخ', 'date') + input('to', 'إلى تاريخ', 'date') + input('phone', 'جوالك')),
  W('absence', 'اعتذار عن غياب', 'نموذج خطاب اعتذار عن غياب', 'قصير وواضح.', input('name', 'اسمك') + input('company', 'اسم الجهة') + input('manager', 'المدير (اختياري)') + input('date', 'يوم الغياب', 'date') + input('reason', 'السبب')),
  W('grievance', 'تظلم', 'نموذج خطاب تظلم', 'من قرار أو إجراء.', input('name', 'اسمك') + input('phone', 'جوالك') + input('to', 'الجهة') + input('subject', 'موضوع التظلم') + input('date', 'تاريخ القرار', 'date') + area('details', 'أسباب تظلمك') + input('want', 'المطلوب (مثلاً: إلغاء الخصم)'), 'general'),
  W('claim', 'مطالبة مالية', 'نموذج خطاب مطالبة مالية', 'لاسترداد مبلغ لك.', input('name', 'اسمك') + input('phone', 'جوالك') + input('to', 'اسم المدين') + input('amount', 'المبلغ') + input('reason', 'مقابل ماذا') + input('due', 'موعد السداد المتفق عليه', 'date') + input('grace', 'المهلة بالأيام (15)'), 'general'),
  W('authorization', 'تفويض', 'نموذج خطاب تفويض', 'تفوض شخصاً بمهمة محددة.', input('name', 'اسمك') + input('id', 'رقم هويتك') + input('agent', 'اسم المفوَّض') + input('agent_id', 'رقم هويته') + input('task', 'التفويض في (مثلاً: استلام وثيقتي)') + input('until', 'حتى تاريخ', 'date') + input('to', 'موجّه إلى (اختياري)'), 'general'),
];
const GROUPS = [['maarid', 'المعاريض'], ['work', 'خطابات العمل'], ['general', 'خطابات عامة']];

const BASE = [
  {
    slug: 'resignation', name: 'خطاب استقالة', title: 'نموذج خطاب استقالة', short: 'رسمي ومختصر، بتاريخ آخر يوم عمل.',
    form: input('name', 'اسمك') + input('company', 'اسم جهة العمل') + input('manager', 'المدير (اختياري)') + input('job', 'وظيفتك') + input('last', 'آخر يوم عمل', 'date') + input('reason', 'السبب (اختياري)'),
  },
  {
    slug: 'leave', name: 'طلب إجازة', title: 'نموذج خطاب طلب إجازة', short: 'سنوية أو مرضية أو اضطرارية.',
    form: input('name', 'اسمك') + input('company', 'اسم جهة العمل') + input('manager', 'المدير (اختياري)') + input('job', 'وظيفتك') +
      select('type', 'نوع الإجازة', ['إجازة سنوية', 'إجازة مرضية', 'إجازة اضطرارية', 'إجازة بدون راتب', 'إجازة زواج', 'إجازة اختبارات'].map((x) => [x, x])) +
      input('from', 'من تاريخ', 'date') + input('to', 'إلى تاريخ', 'date') + input('reason', 'السبب (اختياري)') + input('cover', 'من يغطي مكانك (اختياري)'),
  },
  {
    slug: 'salary', name: 'تعريف بالراتب', title: 'نموذج خطاب تعريف بالراتب', short: 'تعبّيه جهة العمل وتختمه.',
    lead: 'هذا الخطاب تصدره جهة العمل: يُعبّأ ثم يوقَّع ويُختم منها.',
    form: input('company', 'اسم الجهة') + input('name', 'اسم الموظف') + GENDER() + input('id', 'رقم الهوية (اختياري)') + input('job', 'الوظيفة') + input('start', 'تاريخ المباشرة', 'date') +
      input('basic', 'الراتب الأساسي') + input('housing', 'بدل السكن') + input('other', 'بدلات أخرى') + input('to', 'موجّه إلى (اختياري)') + input('signer', 'اسم المسؤول الموقّع'),
  },
  {
    slug: 'complaint', name: 'خطاب شكوى', title: 'نموذج خطاب شكوى', short: 'لشركة أو جهة، بتفاصيل وطلب واضح.',
    form: input('name', 'اسمك') + input('phone', 'جوالك') + input('to', 'الجهة التي تشكو إليها') + input('subject', 'موضوع الشكوى') + area('details', 'ماذا حدث؟') + input('ref', 'رقم الطلب أو المعاملة (اختياري)') + input('want', 'المطلوب (مثلاً: استرجاع المبلغ)'),
  },
  {
    slug: 'no-objection', name: 'عدم ممانعة', title: 'نموذج خطاب عدم ممانعة', short: 'من جهة العمل للموظف.',
    lead: 'هذا الخطاب تصدره جهة العمل: يُعبّأ ثم يوقَّع ويُختم منها.',
    form: input('company', 'اسم الجهة') + input('name', 'اسم الموظف') + GENDER() + input('id', 'رقم الهوية (اختياري)') + input('job', 'الوظيفة') + input('purpose', 'لا مانع من (مثلاً: التحاقه بالدراسة المسائية)') + input('to', 'موجّه إلى (اختياري)') + input('signer', 'اسم المسؤول الموقّع'),
  },
];
export const LETTERS = [...BASE.map((x) => ({ ...x, group: x.slug === 'complaint' ? 'general' : 'work' })), ...MORE];

export default function ({ page, write, esc, ROOT, SITE, NAME }) {
  const core = fs.readFileSync(path.join(ROOT, 'scripts', 'letters-core.cjs'), 'utf8').replace(/\r\n/g, '\n');
  const urls = [];
  const add = (p, o) => { write(p.slice(1) + 'index.html', page({ ...o, path: p })); urls.push(p); };
  const grid = (list) => `<div class="lg">${list.map((x) => `<a href="/letters/${x.slug}/"><b>${x.name}</b><small>${x.short}</small></a>`).join('')}</div>`;
  const all = GROUPS.map(([g, t]) => `<h2>${t}</h2>${grid(LETTERS.filter((x) => x.group === g))}`).join('');
  const cards = (l) => grid(LETTERS.filter((x) => x !== l && x.group === l.group));

  add('/letters/', {
    title: `معاريض ونماذج خطابات جاهزة | ${NAME}`,
    description: 'معاريض وخطابات عربية جاهزة: مساعدة مالية وسداد دين واستقالة وإجازة وتعريف بالراتب وغيرها.',
    body: `${CSS}<div class="crumb"><a href="/">${NAME}</a> / الخطابات</div><h1>المعاريض والخطابات</h1><p class="lead">اختر الخطاب، عبّئ بياناتك، ثم انسخه أو احفظه PDF.</p>${all}`,
  });

  for (const l of LETTERS) {
    add(`/letters/${l.slug}/`, {
      title: `${l.title} جاهز للتعبئة | ${NAME}`,
      description: `${l.title} بالعربي: عبّئ البيانات ثم انسخه أو احفظه PDF.`,
      ld: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: l.title, url: `${SITE}/letters/${l.slug}/`, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Web', offers: { '@type': 'Offer', price: '0', priceCurrency: 'SAR' } }],
      body: `${CSS}<div class="crumb"><a href="/">${NAME}</a> / <a href="/letters/">الخطابات</a> / ${l.name}</div><h1>${l.title}</h1><p class="lead">${l.lead || 'عبّئ الخانات، والخطاب يتكتب تحتها.'}</p>
<div class="lw"><div data-letter="${l.slug}">${l.form}</div><div class="lt-paper" dir="rtl">${esc(L.letter(l.slug, {}))}</div>
<div class="lt-btns"><button class="btn pri" type="button" data-copy>نسخ الخطاب</button><button class="btn" type="button" data-print>حفظ PDF أو طباعة</button></div></div>
<h2>غيرها</h2>${cards(l)}<script>${core}</script>`,
    });
  }
  return urls;
}
