// صفحات ألعاب الكلمات تحت /games/. تُستدعى من build-site.mjs
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
import fs from 'node:fs';
import path from 'node:path';

const CSS = `<style>
.gm{max-width:520px;margin-inline:auto;text-align:center}
.gm-row{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-bottom:6px}
.gm-cell{width:clamp(40px,12vw,56px);height:clamp(44px,13vw,58px);display:flex;align-items:center;justify-content:center;font:inherit;font-size:26px;font-weight:700;border:2px solid var(--bd);border-radius:10px;background:var(--p1);color:var(--tx);padding:0}
.gm-cell.on{border-color:var(--mut)}
button.gm-cell{cursor:pointer}
button.gm-cell:disabled{opacity:.25}
.gm .s2{background:#1a7f4b;border-color:#1a7f4b;color:#fff}
.gm .s1{background:#b7791f;border-color:#b7791f;color:#fff}
.gm .s0{background:#5b5b66;border-color:#5b5b66;color:#fff}
.gm-keys{margin-top:14px}
.gm-keys div{display:flex;gap:4px;margin-bottom:6px;justify-content:center}
.gm-keys button{flex:1;min-width:0;height:48px;font:inherit;font-size:18px;border:1px solid var(--bd);border-radius:8px;background:var(--p2);color:var(--tx);cursor:pointer;padding:0}
.gm-note{color:var(--mut);min-height:1.6em;margin:6px 0}
.gm-score{font-size:30px;font-weight:700}
.gm-slots{margin:14px 0}
.gm-pool{margin-bottom:18px}
.gm-end,.gm-stage{display:flex;flex-direction:column;gap:10px;align-items:center}
.gm-stage .gm-row{width:100%}
.gm-end{margin-top:10px}
.gm-list{display:grid;gap:12px;max-width:520px}
.gm-list a{display:block;border:1px solid var(--bd);border-radius:18px;background:var(--p1);padding:18px;color:var(--tx);text-decoration:none}
.gm-list b{display:block;font-size:21px}
.gm-list small{color:var(--mut)}
</style>`;

export const GAMES = [
  {
    slug: 'hidden-word', kind: 'word', name: 'الكلمة المخبأة', short: 'خمّن كلمة من خمسة حروف في ست محاولات.',
    title: 'الكلمة المخبأة: لعبة تخمين الكلمات العربية',
    description: 'لعبة كلمات عربية يومية: خمّن الكلمة المكوّنة من خمسة حروف في ست محاولات، وانسخ نتيجتك.',
    lead: 'كلمة من خمسة حروف كل يوم، وعندك ست محاولات.',
    body: '<div class="gm" data-game="word"><div class="gm-board"></div><p class="gm-note" data-msg role="status"></p><div class="gm-end"></div><div class="gm-keys"></div></div>',
    how: ['الأخضر: الحرف في مكانه.', 'البرتقالي: الحرف موجود لكن في مكان ثاني.', 'الرمادي: الحرف غير موجود.', 'الهمزات على الألف (أ إ آ) تُكتب ألفاً.'],
  },
  {
    slug: 'unscramble', kind: 'letters', name: 'فكّ الحروف', short: 'رتّب الحروف المبعثرة وطلّع خمس كلمات.',
    title: 'فكّ الحروف: رتّب الحروف وكوّن الكلمة',
    description: 'لعبة ترتيب الحروف العربية: خمس كلمات مبعثرة كل يوم مع تلميح، رتّبها وانسخ نتيجتك.',
    lead: 'خمس كلمات كل يوم. اضغط الحروف بالترتيب الصحيح.',
    body: '<div class="gm" data-game="letters"><div class="gm-stage" aria-live="polite"></div></div>',
    how: ['فوق كل كلمة تلميح يقول لك نوعها.', 'اضغط الحرف في الخانة عشان ترجعه.', 'إذا علّقت اضغط «ما عرفتها» وتطلع لك.'],
  },
];

export default function ({ page, write, ROOT, SITE, NAME }) {
  const core = fs.readFileSync(path.join(ROOT, 'scripts', 'games-core.cjs'), 'utf8').replace(/\r\n/g, '\n');
  const hub = 'ألعاب كلمات عربية';
  const hubDesc = 'ألعاب كلمات عربية قصيرة تلعبها من المتصفح: الكلمة المخبأة وفكّ الحروف، تحدٍّ جديد كل يوم.';
  write('games/index.html', page({
    title: `${hub} | ${NAME}`, description: hubDesc, path: '/games/',
    ld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: hub, description: hubDesc, url: SITE + '/games/' }],
    body: `${CSS}<div class="crumb"><a href="/">${NAME}</a> / الألعاب</div><h1>${hub}</h1><p class="lead">تحدٍّ جديد كل يوم، بلا تحميل ولا تسجيل.</p><div class="gm-list">${GAMES.map((g) => `<a href="/games/${g.slug}/"><b>${g.name}</b><small>${g.short}</small></a>`).join('')}</div>`,
  }));
  return ['/games/', ...GAMES.map((g) => {
    const url = `/games/${g.slug}/`;
    write(`games/${g.slug}/index.html`, page({
      title: `${g.title} | ${NAME}`, description: g.description, path: url,
      ld: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: g.title, description: g.description, url: SITE + url, applicationCategory: 'GameApplication', operatingSystem: 'Web', offers: { '@type': 'Offer', price: '0', priceCurrency: 'SAR' } }],
      body: `${CSS}<div class="crumb"><a href="/">${NAME}</a> / <a href="/games/">الألعاب</a> / ${g.name}</div><h1>${g.name}</h1><p class="lead">${g.lead}</p>${g.body}
<noscript><p class="lead">اللعبة تحتاج تفعيل جافاسكربت.</p></noscript>
<h2>طريقة اللعب</h2><ul class="l">${g.how.map((x) => `<li>${x}</li>`).join('')}</ul><p class="lead"><a href="/games/">ألعاب ثانية</a></p><script>${core}</script>`,
    }));
    return url;
  })];
}
