// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
// البحث الشامل: صفحة /search/ تبحث في كل صفحات الموقع (برومبتات وأكواد وأدوات وأدلة وغيرها). يُبنى الفهرس من الصفحات المبنية في dist.
import fs from 'node:fs';
import path from 'node:path';

const SECTIONS = [['guide', 'أدلة'], ['tool', 'أدوات'], ['code', 'أكواد'], ['prompt', 'برومبتات'], ['page', 'صفحات أخرى']];
const dec = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

export default function siteSearch({ page, write, DIST, DATA, NAME }) {
  const byUrl = new Map(DATA.map((d) => [d.url, d]));
  const items = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const f = path.join(dir, e.name);
      if (e.isDirectory()) { if (!['en', 'search', 'og', 'fonts', 'api', 'data', 'launch'].includes(e.name) || dir !== DIST) walk(f); continue; }
      if (e.name !== 'index.html') continue;
      const url = '/' + path.relative(DIST, dir).split(path.sep).join('/') + (dir === DIST ? '' : '/');
      if (url === '/' || url.startsWith('/c/') || url === '/search/' || url === '/prompts/' || url === '/codes/') continue;
      const h = fs.readFileSync(f, 'utf8');
      const t = (h.match(/<title>([^<]*)<\/title>/) || [])[1];
      const d = (h.match(/<meta name="description" content="([^"]*)"/) || [])[1];
      if (!t) continue;
      const title = dec(t).replace(/\s*\|\s*(منصة )?تطويع\s*$/, '');
      const rec = byUrl.get(url);
      const kind = rec ? (rec.type === 'code' ? 'code' : 'prompt') : url.startsWith('/tools/') ? 'tool' : url.startsWith('/how/') ? 'guide' : 'page';
      items.push({ id: url, title: rec ? rec.title : title, en: rec ? rec.en || '' : '', cat: rec ? rec.cat : '', desc: rec ? rec.desc : dec(d || ''), body: '', k: kind });
    }
  };
  walk(DIST);
  write('search-index.json', JSON.stringify(items.map((x) => ({ id: x.id, title: x.title, en: x.en, cat: x.cat, desc: x.desc.slice(0, 200), k: x.k }))));
  write('sitesearch.js', `// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
(function(){
var $=function(i){return document.getElementById(i)};
var SEC=${JSON.stringify(SECTIONS)};
var q=$('sq'),out=$('sr'),list=null;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function show(v){
  v=v.trim();
  if(!v||!list){out.innerHTML='';return}
  var res=SSearch.search(list,v);
  if(!res.length){out.innerHTML='<p class="lead">ما لقينا شي لهذي الكلمة. جرّب كلمة ثانية، أو تصفّح <a href="/prompts/">البرومبتات</a> و<a href="/codes/">الأكواد</a> و<a href="/tools/">الأدوات</a> و<a href="/how/">الأدلة</a>.</p>';return}
  var h='';
  SEC.forEach(function(s){
    var r=res.filter(function(d){return d.k===s[0]}).slice(0,10);
    if(!r.length)return;
    h+='<h2>'+s[1]+'</h2><ul class="l">'+r.map(function(d){return '<li><a href="'+esc(d.id)+'">'+esc(d.title)+'</a>'+(d.desc?'<small>'+esc(d.desc.slice(0,110))+'</small>':'')+'</li>'}).join('')+'</ul>';
  });
  out.innerHTML=h;
}
function run(){var v=q.value;show(v);try{history.replaceState(null,'',v.trim()?'?q='+encodeURIComponent(v.trim()):location.pathname)}catch(e){}}
q.addEventListener('input',run);
document.querySelector('form').addEventListener('submit',function(e){e.preventDefault();run()});
var p=new URLSearchParams(location.search).get('q');if(p)q.value=p;
fetch('/search-index.json').then(function(r){return r.json()}).then(function(j){list=j;if(q.value)show(q.value)});
q.focus();
})();
`);
  const body = `<style>.sf input{width:100%;box-sizing:border-box;font:inherit;color:var(--tx);background:var(--p1,var(--s1));border:1px solid var(--bd,var(--ln));border-radius:999px;padding:12px 20px;min-height:48px}</style>
<h1>ابحث في الموقع</h1>
<form class="sf" role="search"><input id="sq" type="search" aria-label="ابحث في برومبتات وأكواد وأدوات وأدلة ${NAME}" autocomplete="off" spellcheck="false" enterkeyhint="search"></form>
<div id="sr" aria-live="polite"></div>
<noscript><p class="lead">البحث يحتاج تشغيل JavaScript.</p></noscript>
<script src="/search.js"></script><script src="/sitesearch.js"></script>`;
  write('search/index.html', page({ title: `ابحث في الموقع | ${NAME}`, description: 'ابحث في برومبتات تطويع وأكوادها وأدواتها وأدلتها ومقالاتها بالعربي، والنتائج تظهر وأنت تكتب بدون حساب.', path: '/search/', body }));
}
