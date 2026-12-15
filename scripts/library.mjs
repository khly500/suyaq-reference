// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
// يقسم تطبيق المكتبة إلى: رئيسية خفيفة (مربعات وبحث)، وصفحتي /codes/ و/prompts/ فيهما قائمة المكتبة. تُستدعى من build-site.mjs
const HOME_JS = `<script>
(function(){
var $=function(i){return document.getElementById(i)};
$('archf').addEventListener('submit',function(e){e.preventDefault();var v=$('idea').value.trim();location.href='/architect/'+(v?'#idea='+encodeURIComponent(v):'')});
var q=$('q'),sb=$('sbox');
function sync(){sb.classList.toggle('has',!!q.value)}
function go(){var v=q.value.trim();location.href='/prompts/'+(v?'?q='+encodeURIComponent(v):'')}
q.addEventListener('input',sync);
q.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();go()}});
$('go').addEventListener('click',go);
$('sx').addEventListener('click',function(){q.value='';sync();q.focus()});
var tr=$('tries');['مراجعة كود','رد على شكوى','لهجة سعودية','استخراج JSON','إعلان عقار','الأرقام العربية'].forEach(function(t){var b=document.createElement('button');b.type='button';b.textContent=t;b.addEventListener('click',function(){q.value=t;go()});tr.appendChild(b)});
addEventListener('keydown',function(e){var t=(document.activeElement||{}).tagName;if(e.key==='/'&&t!=='INPUT'&&t!=='TEXTAREA'){e.preventDefault();q.focus()}});
$('theme').addEventListener('click',function(){var r=document.documentElement,n=r.dataset.theme==='dark'?'light':'dark';r.dataset.theme=n;try{localStorage.setItem('theme',n)}catch(e){}});
var h=location.hash;if(h==='#lib')location.replace('/prompts/');else if(h&&h.length>1&&h!=='#build'&&h!=='#q')location.replace('/prompts/'+h);
})();
</script>`;

export function homePage(app) {
  let t = app;
  const n0 = t.length;
  t = t.replace(/<div id="lib"[\s\S]*?(?=<section class="about")/, '');
  t = t.replace(/<div id="topc" hidden>[\s\S]*?<\/div>\s*/, '');
  t = t.replace(/<script src="\/search\.js[^"]*"><\/script>\s*/, '');
  const parts = [...t.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  const big = parts.find((m) => m[1].includes("'use strict'"));
  if (!big) throw new Error('library.mjs: سكربت المكتبة غير موجود');
  t = t.slice(0, big.index) + HOME_JS + t.slice(big.index + big[0].length);
  if (t.length >= n0) throw new Error('library.mjs: الرئيسية لم تخف');
  return t;
}

export function libraryPage(raw, { type, h1, sub, headHtml }) {
  let t = raw;
  const must = (re, to, label) => { if (!re.test(t)) throw new Error('library.mjs: لم أجد ' + label); t = t.replace(re, () => to); };
  must(/<meta charset="utf-8">\s*<meta name="viewport"[^>]*>\s*<title>[\s\S]*?<meta name="description"[^>]*>/, headHtml, 'الرأس');
  must(/<nav class="doors"[\s\S]*?<\/nav>\s*<section class="picks"[\s\S]*?<\/section>\s*<section class="buildsec"[\s\S]*?<\/section>/, '<form id="archf" hidden><input id="idea"></form>', 'المربعات');
  must(/<section class="about"[\s\S]*?<\/section>/, '<div id="topc" hidden><h2>الأكثر نسخاً</h2><p class="newl"></p></div>', 'قسم من هو تطويع');
  must(/<h1 id="ht">[\s\S]*?<\/h1>/, `<h1 id="ht">${h1}</h1>`, 'العنوان');
  must(/<p id="sub">[\s\S]*?<\/p>/, `<p id="sub">${sub}</p>`, 'الوصف');
  must(/if\(!fromHash\(false\)\)refresh\(\);/, `st.type='${type}';try{var _q=new URLSearchParams(location.search).get('q');if(_q){q.value=_q;st.q=_q;syncSearch()}}catch(e){}\nif(!fromHash(false))refresh();`, 'بداية المكتبة');
  return t;
}
