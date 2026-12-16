// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
// قائمة الموقع العليا: خمسة أقسام، وتحت كل قسم مجموعته. تُستدعى من build-site.mjs.
// لتحديث الصفحة الرئيسية (ملف ثابت): node scripts/nav.mjs --home
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const GROUPS = [
  { t: 'الأدوات', href: '/tools/', items: [
    ['المختبر: جرّب كودك', '/lab/'], ['الفاتورة الضريبية', '/tools/invoice/'], ['رمز الفاتورة (زاتكا)', '/tools/zatca/'], ['ضريبة القيمة المضافة', '/tools/vat/'],
    ['التحقق من الآيبان', '/tools/iban/'], ['رقم الجوال', '/tools/saudi-phone/'], ['فحص الهوية والإقامة', '/tools/saudi-id/'],
    ['تنظيف بيانات العملاء', '/tools/clean-data/'], ['أدوات النص العربي', '/tools/arabic-text/'],
    ['أسماء المتاجر', '/tools/store-names/'], ['وصف المنتجات', '/tools/product-description/'], ['ردود التقييمات', '/tools/review-reply/'],
    ['كل الأدوات ←', '/tools/'] ] },
  { t: 'البرومبتات', href: '/prompts/', items: [['تجربة البرومبتات', '/prompts/#review'], ['كل البرومبتات ←', '/prompts/']] },
  { t: 'الأكواد', href: '/codes/', items: [['تجربة الأكواد', '/lab/'], ['كل الأكواد ←', '/codes/']] },
  { t: 'الذكاء الاصطناعي', href: '/ai/', items: [
    ['المعمار', '/architect/'], ['طوّعها: قوالب n8n', '/tawwiha/'], ['النماذج', '/models/'],
    ['بيانات وتقييم', '/datasets/'], ['حاسبة التوكنز', '/tools/token-calculator/'], ['إخفاء البيانات', '/tools/mask/'],
    ['API', '/api/'], ['MCP', '/mcp/'], ['كل أعمال الذكاء ←', '/ai/'] ] },
  { t: 'الأدلة', href: '/how/', items: [
    ['كيف أسوي', '/how/'], ['مسارات التعلّم', '/paths/'], ['المحفوظات', '/saved/'], ['عدّة إطلاق التطبيق', '/launch/'], ['تعلّم', '/learn/'], ['أخطاء شائعة', '/pitfalls/'], ['مقالات', '/blog/'],
    ['تطويع للبناء: أدلة الآيفون', 'https://build.tatweea.com/guides/'] ] },
  { t: 'مشاريع تطويع', href: '/projects/', items: [
    ['لهجتك', '/lahja/'], ['اخدع الذكاء', '/ekhda/'], ['الامتحان السعودي', '/imtihan/'], ['كل المشاريع ←', '/projects/'] ] },
];

const ext = (h) => (h.startsWith('http') ? ' rel="noopener"' : '');
const link = ([t, h]) => `<a href="${h}"${ext(h)}>${t}</a>`;

export function desktopNav(cls, REPO, extra = '') {
  const dd = GROUPS.map((g) => g.plain ? `<div class="dd"><a class="nr" href="${g.href}">${g.t}</a></div>` : `<div class="dd"><a href="${g.href}">${g.t}</a><div class="ddm">${g.items.map(link).join('')}</div></div>`).join('');
  return `<nav class="${cls}" aria-label="أقسام الموقع">${dd}${extra}</nav>`;
}

export function mobileNav() {
  let lib = false;
  const body = GROUPS.map((g) => { if (g.plain) { const h = lib ? '' : '<b class="mh">المكتبة</b>'; lib = true; return h + link([g.t, g.href]); } return `<b class="mh"><a href="${g.href}">${g.t}</a></b>${g.items.slice(0, -1).map(link).join('')}`; }).join('');
  return `<nav aria-label="القائمة">${body}<b class="mh">المساعدة</b><a href="/faq/">الأسئلة</a><a href="/what-is-tatweea/">ما هو تطويع؟</a><a href="/about/">من نحن</a><a href="/updates/">الجديد</a><a class="mgo" href="/suggest/">+ اقترح برومبت أو كود أو أداة</a></nav>`;
}

export const NAV_CSS = `.dd>a.nr::after{content:none}.dd{position:relative}.dd>a{display:block;padding:6px 11px;border-radius:8px;white-space:nowrap}.dd>a::after{content:" ▾";font-size:.7em;opacity:.6}.ddm{display:none;position:absolute;inset-inline-start:0;top:100%;z-index:70;min-width:240px;padding:6px;background:var(--p1,var(--s1));border:1px solid var(--bd,var(--ln));border-radius:12px;box-shadow:0 18px 40px -20px rgba(0,0,0,.7)}.dd:hover .ddm,.dd:focus-within .ddm{display:grid}.ddm a{padding:9px 12px!important;border-radius:8px;text-decoration:none;color:var(--tx);font-size:14.5px;white-space:nowrap}.ddm a:hover{background:var(--p2,var(--s2))}.mm nav{max-height:calc(100vh - 80px);overflow-y:auto;overscroll-behavior:contain}.mm nav .mh{grid-column:1/-1;margin-top:8px;padding:2px 12px;font-size:12.5px;opacity:.75}.mm nav .mh a{padding:0;color:inherit;font-weight:700}`;

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url) && process.argv.includes('--home')) {
  const f = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'index.html');
  let t = fs.readFileSync(f, 'utf8');
  const a = t.length;
  t = t.replace(/<nav class="tnav"[^>]*>[\s\S]*?<\/nav>/, () => desktopNav('tnav'));
  t = t.replace(/(<details class="mm">[\s\S]*?<\/summary>)<nav[\s\S]*?<\/nav>(<\/details>)/, (_m, s, e) => s + mobileNav() + e);
  t = t.includes('/*NAVCSS*/') ? t.replace(/\/\*NAVCSS\*\/[\s\S]*?<\/style>/, () => `/*NAVCSS*/${NAV_CSS}</style>`) : t.replace('</style>', () => `/*NAVCSS*/${NAV_CSS}</style>`);
  fs.writeFileSync(f, t);
  console.log('index.html محدّث', a, '→', t.length);
}
