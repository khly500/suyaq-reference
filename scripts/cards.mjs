// صفحات بطاقات التهنئة والدعوة تحت /cards/. تُستدعى من build-site.mjs
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const C = createRequire(import.meta.url)('./cards-core.cjs');

const CSS = `<style>
.cd{max-width:560px}
.cd [hidden]{display:none!important}
.cd label{display:block;font-size:14px;color:var(--mut);margin:14px 0 6px}
.cd input,.cd select{width:100%;box-sizing:border-box;font:inherit;font-size:17px;background:var(--p1);color:var(--tx);border:1px solid var(--bd);border-radius:12px;padding:12px 14px;min-height:52px}
.cd canvas{display:block;width:100%;height:auto;border-radius:16px;margin:18px 0 12px}
.cd-btns{display:flex;gap:10px;flex-wrap:wrap}
.cd-list{display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:640px}
.cd-list a{display:block;border:1px solid var(--bd);border-radius:18px;background:var(--p1);padding:18px;color:var(--tx);text-decoration:none}
.cd-list b{display:block;font-size:19px}
.cd-list small{color:var(--mut)}
</style>`;

export const PAGES = [
  { slug: 'eid-al-fitr', name: 'تهنئة عيد الفطر', short: 'باسمك، جاهزة للإرسال.', title: 'بطاقة تهنئة عيد الفطر باسمك', to: 'إلى (اختياري)', from: 'اسمك' },
  { slug: 'eid-al-adha', name: 'تهنئة عيد الأضحى', short: 'باسمك، جاهزة للإرسال.', title: 'بطاقة تهنئة عيد الأضحى باسمك', to: 'إلى (اختياري)', from: 'اسمك' },
  { slug: 'graduation', name: 'تهنئة تخرج', short: 'باسم الخريج أو الخريجة.', title: 'بطاقة تهنئة تخرج بالاسم', to: 'اسم الخريج أو الخريجة', from: 'من (اسمك)' },
  { slug: 'newborn', name: 'تهنئة مولود', short: 'للأب والأم.', title: 'بطاقة تهنئة بالمولود الجديد', to: 'اسم المولود أو أهله', from: 'من (اسمك)' },
  { slug: 'wedding', name: 'تهنئة زواج', short: 'للعريس أو العروس.', title: 'بطاقة تهنئة زواج بالاسم', to: 'اسم العريس أو العروس', from: 'من (اسمك)' },
  { slug: 'invitation', name: 'دعوة عزيمة', short: 'باليوم والوقت والمكان.', title: 'بطاقة دعوة عزيمة أو مناسبة', to: 'المدعو (اختياري)', from: 'صاحب الدعوة' },
];

export default function ({ page, write, ROOT, SITE, NAME }) {
  const core = fs.readFileSync(path.join(ROOT, 'scripts', 'cards-core.cjs'), 'utf8').replace(/\r\n/g, '\n');
  const input = (name, label) => `<label>${label}<input name="${name}" type="text" maxlength="60" autocomplete="off"></label>`;
  const select = (name, label, opts) => `<label>${label}<select name="${name}">${opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>`;
  const hub = 'بطاقات تهنئة ودعوة باسمك';
  const hubDesc = 'صمّم بطاقة تهنئة أو دعوة باسمك: عيد وتخرج ومولود وزواج وعزيمة. حمّلها صورة وأرسلها في الواتساب.';
  write('cards/index.html', page({
    title: `${hub} | ${NAME}`, description: hubDesc, path: '/cards/',
    ld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: hub, description: hubDesc, url: SITE + '/cards/' }],
    body: `${CSS}<div class="crumb"><a href="/">${NAME}</a> / البطاقات</div><h1>${hub}</h1><p class="lead">اختر المناسبة، اكتب الاسم، وأرسلها.</p><div class="cd-list">${PAGES.map((p) => `<a href="/cards/${p.slug}/"><b>${p.name}</b><small>${p.short}</small></a>`).join('')}</div>`,
  }));
  return ['/cards/', ...PAGES.map((p) => {
    const url = `/cards/${p.slug}/`, card = C.CARDS[p.slug];
    const description = `${p.title}: اكتب الاسم واختر العبارة واللون، وحمّلها صورة ترسلها في الواتساب مجاناً.`;
    write(`cards/${p.slug}/index.html`, page({
      title: `${p.title} | ${NAME}`, description, path: url,
      ld: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: p.title, description, url: SITE + url, applicationCategory: 'DesignApplication', operatingSystem: 'Web', offers: { '@type': 'Offer', price: '0', priceCurrency: 'SAR' } }],
      body: `${CSS}<div class="crumb"><a href="/">${NAME}</a> / <a href="/cards/">البطاقات</a> / ${p.name}</div><h1>${p.title}</h1><p class="lead">اكتب الاسم، وتتجهز البطاقة تحت.</p>
<div class="cd" data-card="${p.slug}">${input('to', p.to)}${input('from', p.from)}${card.invite ? input('date', 'اليوم والتاريخ') + input('time', 'الوقت') + input('place', 'المكان') : ''}
${select('message', 'العبارة', card.messages.map((m) => [m, m]))}<label>أو اكتب عبارتك<input name="custom" type="text" maxlength="140" autocomplete="off"></label>${select('theme', 'اللون', Object.entries(C.THEMES).map(([k, t]) => [k, t.name]))}
<canvas width="${C.W}" height="${C.H}" role="img" aria-label="${card.title}"></canvas><div class="cd-btns"><button class="btn pri" type="button" data-share hidden>إرسال (واتساب وغيره)</button><button class="btn" type="button" data-save>حفظ الصورة</button></div></div>
<noscript><p class="lead">هذه الأداة تحتاج تفعيل جافاسكربت.</p></noscript><p class="lead"><a href="/cards/">بطاقات ثانية</a></p><script>${core}</script>`,
    }));
    return url;
  })];
}
