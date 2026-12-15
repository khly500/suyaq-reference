// صفحات معاني الأسماء تحت /names/. كل معنى معه شاهد من «لسان العرب». تُستدعى من build-site.mjs
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
import fs from 'node:fs';
import path from 'node:path';

const CSS = `<style>
.nm{max-width:640px}
.nm [hidden]{display:none!important}
.nm input{width:100%;box-sizing:border-box;font:inherit;font-size:19px;background:var(--p1);color:var(--tx);border:1px solid var(--bd);border-radius:14px;padding:14px;margin-top:10px}
.nm h2{font-size:20px;margin:22px 0 10px}
.nm-list{display:flex;flex-wrap:wrap;gap:8px}
.nm-list a{display:block;border:1px solid var(--bd);border-radius:12px;background:var(--p1);padding:10px 16px;color:var(--tx);text-decoration:none;font-size:18px}
.nm-card{border:1px solid var(--bd);border-radius:18px;background:var(--p1);padding:20px}
.nm-card .m{font-size:22px;font-weight:600;margin:0 0 12px}
.nm-card blockquote{margin:12px 0;padding-inline-start:14px;border-inline-start:3px solid var(--bd);color:var(--mut)}
.nm-card dl{display:grid;grid-template-columns:auto 1fr;gap:6px 16px;margin:14px 0 0}
.nm-card dt{color:var(--mut)}.nm-card dd{margin:0}
</style>`;

export const slugOf = (x) => x.en.toLowerCase();
export const readNames = (root) => JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'names.json'), 'utf8'));

// الأسماء تُبحث بلا همزات ولا تاء مربوطة
const FIND = `<script>(function(){var q=document.getElementById('nq');if(!q)return;var n=function(s){return s.toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[\\u064b-\\u0652\\s]/g,'')};q.addEventListener('input',function(){var v=n(q.value),any=false;document.querySelectorAll('[data-g]').forEach(function(g){var c=0;g.querySelectorAll('a').forEach(function(a){var ok=!v||n(a.getAttribute('data-n')).indexOf(v)>-1;a.hidden=!ok;if(ok)c++});g.hidden=!c;any=any||!!c});document.getElementById('nq-none').hidden=any})})();</script>`;

export default function ({ page, write, ROOT, SITE, NAME }) {
  const names = readNames(ROOT);
  const link = (x) => `<a href="/names/${slugOf(x)}/" data-n="${x.name} ${x.en}">${x.name}</a>`;
  const hub = 'معاني الأسماء العربية';
  const hubDesc = 'معنى اسمك أو اسم مولودك وأصله وكتابته بالإنجليزي، ومع كل معنى شاهده من معجم «لسان العرب».';
  const group = (g, title) => `<section data-g><h2>${title}</h2><div class="nm-list">${names.filter((x) => x.g === g).map(link).join('')}</div></section>`;
  write('names/index.html', page({
    title: `${hub} | ${NAME}`, description: hubDesc, path: '/names/',
    ld: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: hub, description: hubDesc, url: SITE + '/names/' }],
    body: `${CSS}<div class="crumb"><a href="/">${NAME}</a> / معاني الأسماء</div><h1>${hub}</h1><p class="lead">ومع كل معنى شاهده من «لسان العرب».</p>
<div class="nm"><input id="nq" type="search" placeholder="اكتب الاسم بالعربي أو الإنجليزي" aria-label="ابحث عن اسم" autocomplete="off"><p class="lead" id="nq-none" hidden role="status">ما لقينا هذا الاسم، نضيف أسماء بالتدريج.</p>${group('m', 'أسماء أولاد')}${group('f', 'أسماء بنات')}</div>${FIND}`,
  }));
  return ['/names/', ...names.map((x) => {
    const url = `/names/${slugOf(x)}/`;
    const title = `معنى اسم ${x.name}`;
    const description = `${title}: ${x.meaning} أصله وكتابته بالإنجليزي (${x.en}) وشاهده من لسان العرب.`;
    const same = names.filter((y) => y !== x && y.root === x.root);
    const others = names.filter((y) => y.g === x.g && y !== x && y.root !== x.root);
    const at = names.filter((y) => y.g === x.g).indexOf(x);
    const more = others.slice(at % others.length).concat(others).slice(0, 8);
    write(`names/${slugOf(x)}/index.html`, page({
      title: `${title} وأصله | ${NAME}`, description, path: url,
      ld: [{ '@context': 'https://schema.org', '@type': 'DefinedTerm', name: x.name, description: x.meaning, url: SITE + url }],
      body: `${CSS}<div class="crumb"><a href="/">${NAME}</a> / <a href="/names/">معاني الأسماء</a> / ${x.name}</div><h1>${title}</h1>
<div class="nm"><div class="nm-card"><p class="m">${x.meaning}</p><blockquote>«${x.quote}»<br><small>لسان العرب لابن منظور</small></blockquote><dl><dt>الأصل</dt><dd>عربي، من الجذر (${x.root.split('').join(' ')})</dd><dt>النوع</dt><dd>${x.g === 'm' ? 'اسم ولد' : 'اسم بنت'}</dd><dt>بالإنجليزي</dt><dd dir="ltr" style="text-align:right">${x.en}</dd></dl></div>
<p class="lead"><a href="/tools/name-decoration/">زخرف الاسم</a> · <a href="/cards/">بطاقة تهنئة بالاسم</a></p>
${same.length ? `<h2>من نفس الأصل</h2><div class="nm-list">${same.map(link).join('')}</div>` : ''}<h2>أسماء ثانية</h2><div class="nm-list">${more.map(link).join('')}</div></div>`,
    }));
    return url;
  })];
}
