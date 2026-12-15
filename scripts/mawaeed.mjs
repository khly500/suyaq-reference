// صفحات «عدادات المواعيد»: صفحة رئيسية وصفحة لكل موعد. تُستدعى من build-site.mjs
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const M = require('./mawaeed-core.cjs');

const CSS = `<style>
.mw{max-width:760px;margin:0 auto}
.mw-big{text-align:center;border:1px solid var(--bd);border-radius:26px;background:var(--p2);padding:30px 14px;margin:18px 0}
.mw-big .mw-n{display:block;font-size:clamp(38px,11vw,70px);font-weight:700;line-height:1.5}
.mw-d{display:block;color:var(--mut);line-height:1.9}
.mw-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;margin-top:14px}
.mw-g a{display:block;border:1px solid var(--bd);background:var(--p1);border-radius:16px;padding:16px;color:var(--tx);text-decoration:none!important}
.mw-g a:hover{border-color:var(--ac)}
.mw-g b{display:block;font-size:16px}
.mw-g .mw-n{display:block;font-size:26px;font-weight:700;margin:6px 0 2px}
.mw-g .mw-d{font-size:13px}
.mw table{width:100%;border-collapse:collapse;margin-top:8px}
.mw th,.mw td{border-bottom:1px solid var(--bd);padding:10px 6px;text-align:right;font-size:14.5px}
.mw td:last-child{white-space:nowrap}
.mw td{padding-inline-start:4px}
</style>`;

const MOF = ['وزارة المالية', 'https://www.mof.gov.sa/mediacenter/Payroll/Pages/2025.aspx'];
const CA = ['حساب المواطن: الأسئلة الشائعة', 'https://ca.gov.sa/faq'];
const HRSD = ['وزارة الموارد البشرية والتنمية الاجتماعية', 'https://www.hrsd.gov.sa/ministry-services/services/69888'];
const MOE = ['وزارة التعليم: التقويم الدراسي', 'https://www.moe.gov.sa/ar/education/generaleducation/Pages/academicCalendar.aspx'];
const UQ = 'محسوب بتقويم أم القرى. ودخول الشهر الشرعي يثبت برؤية الهلال.';

const EVENTS = [
  { id: 'salary', name: 'الراتب', h1: 'كم باقي على الراتب', rule: 'رواتب موظفي الدولة يوم 27 من كل شهر ميلادي. إذا وافق الجمعة تُصرف الخميس قبله، وإذا وافق السبت تُصرف الأحد بعده.', src: MOF },
  { id: 'citizen-account', name: 'حساب المواطن', h1: 'كم باقي على حساب المواطن', rule: 'يُودع الدعم يوم 10 من كل شهر ميلادي. إذا وافق الجمعة يُقدَّم إلى الخميس، وإذا وافق السبت يُؤخَّر إلى الأحد.', src: CA },
  { id: 'social-security', name: 'الضمان الاجتماعي', h1: 'كم باقي على الضمان الاجتماعي', rule: 'يُصرف معاش الضمان الاجتماعي المطور يوم 1 من كل شهر ميلادي. وإذا وافق عطلة تعلن الوزارة موعد الإيداع.', src: HRSD },
  { id: 'ramadan', name: 'رمضان', h1: 'كم باقي على رمضان', rule: UQ },
  { id: 'eid-fitr', name: 'عيد الفطر', h1: 'كم باقي على عيد الفطر', rule: UQ },
  { id: 'eid-adha', name: 'عيد الأضحى', h1: 'كم باقي على عيد الأضحى', rule: UQ },
  { id: 'school-holidays', name: 'إجازات المدارس', h1: 'كم باقي على الإجازة', rule: 'إجازات التعليم العام حسب التقويم الدراسي المعتمد.', src: MOE },
  { id: 'national-day', name: 'اليوم الوطني', h1: 'كم باقي على اليوم الوطني السعودي', rule: 'اليوم الوطني السعودي يوم 23 سبتمبر من كل عام.' },
  { id: 'founding-day', name: 'يوم التأسيس', h1: 'كم باقي على يوم التأسيس', rule: 'يوم التأسيس السعودي يوم 22 فبراير من كل عام.' },
];

export default function ({ page, write, ROOT, SITE }) {
  const core = fs.readFileSync(path.join(ROOT, 'scripts', 'mawaeed-core.cjs'), 'utf8').replace(/\r\n/g, '\n');
  const script = `<script>${core}</script>`;
  const t = M.today();
  const urls = [];
  const add = (p, o) => { write(p.slice(1) + 'index.html', page({ ...o, path: p })); urls.push(p); };
  const full = (d) => (M.label(d) ? M.label(d) + ' · ' : '') + M.greg(d) + ' · ' + M.hij(d);
  const card = (e) => {
    const d = M.next(e.id, t)[0];
    return `<a href="/mawaeed/${e.id}/" data-ev="${e.id}"><b>${e.name}</b><span class="mw-n">${M.left(M.days(t, d))}</span><span class="mw-d">${full(d)}</span></a>`;
  };

  add('/mawaeed/', {
    title: 'كم باقي؟ الراتب وحساب المواطن ورمضان والإجازات | تطويع',
    description: 'عدادات المواعيد في السعودية: كم باقي على الراتب وحساب المواطن والضمان ورمضان والعيدين وإجازات المدارس.',
    body: `${CSS}<div class="mw"><h1>كم باقي؟</h1><p class="lead">عدادات المواعيد التي تهمك، بتوقيت الرياض.</p><div class="mw-g">${EVENTS.map(card).join('')}</div></div>${script}`,
  });

  for (const e of EVENTS) {
    const list = M.next(e.id, t, 12).slice(0, /salary|citizen|social|school/.test(e.id) ? 12 : 3);
    const d = list[0];
    const school = e.id === 'school-holidays';
    const rows = list.map((s) => `<tr><td>${M.label(s) || M.greg(s)}</td><td>${M.label(s) ? M.greg(s) : M.hij(s)}</td><td>${M.left(M.days(t, s))}</td></tr>`).join('');
    // الجدول للمواعيد المتكررة داخل السنة فقط
    const table = /salary|citizen|social|school/.test(e.id)
      ? `<h2>${school ? 'المواعيد القادمة' : 'مواعيد الأشهر القادمة'}</h2><table><thead><tr><th>${school ? 'المناسبة' : 'التاريخ'}</th><th>${school ? 'التاريخ' : 'الهجري'}</th><th>المتبقي</th></tr></thead><tbody>${rows}</tbody></table>`
      : '';
    add(`/mawaeed/${e.id}/`, {
      title: `${e.h1}؟ | تطويع`,
      description: `${e.h1}؟ الموعد القادم بالميلادي والهجري مع عدّاد يومي بتوقيت الرياض.`,
      body: `${CSS}<div class="mw"><div class="crumb"><a href="/">تطويع</a> / <a href="/mawaeed/">المواعيد</a> / ${e.name}</div><h1>${e.h1}؟</h1>
<div data-ev="${e.id}"><div class="mw-big"><span class="mw-n">${M.left(M.days(t, d))}</span><span class="mw-d">${full(d)}</span></div>${table}</div>
<h2>متى الموعد؟</h2><p class="lead">${e.rule}</p>${e.src ? `<p class="lead">المصدر: <a href="${e.src[1]}" rel="noopener" target="_blank">${e.src[0]}</a></p>` : ''}
<h2>عدادات ثانية</h2><div class="mw-g">${EVENTS.filter((x) => x !== e).map(card).join('')}</div></div>${script}`,
    });
  }
  return urls;
}
