// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
// المحفوظات بدون تسجيل: زر «احفظ» في صفحة كل برومبت وكود، وصفحة /saved/ تعرضها. التخزين في متصفح الزائر فقط (localStorage).
export default function fav({ page, write, NAME }) {
  write('fav.js', `// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
(function(){
var K='tw_fav';
function get(){try{var a=JSON.parse(localStorage.getItem(K)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function put(a){try{localStorage.setItem(K,JSON.stringify(a))}catch(e){}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var b=document.getElementById('fav');
if(b){
  var u=b.getAttribute('data-u'),t=b.getAttribute('data-t');
  var paint=function(){var on=get().some(function(x){return x.u===u});b.textContent=on?'محفوظ \\u2713':'احفظ';b.setAttribute('aria-pressed',on?'true':'false')};
  b.addEventListener('click',function(){var a=get(),i=a.findIndex(function(x){return x.u===u});if(i>-1)a.splice(i,1);else a.push({u:u,t:t});put(a);paint()});
  paint();
}
var box=document.getElementById('saved');
if(box){
  var draw=function(){var a=get();if(!a.length){box.innerHTML='<p class="lead">ما حفظت شي بعد. افتح أي برومبت أو كود واضغط «احفظ».</p>';return}
    box.innerHTML='<ul class="l">'+a.map(function(x,i){return '<li><a href="'+esc(x.u)+'">'+esc(x.t)+'</a> <button type="button" class="btn" data-i="'+i+'">حذف</button></li>'}).join('')+'</ul>'};
  box.addEventListener('click',function(e){var i=e.target.getAttribute&&e.target.getAttribute('data-i');if(i===null||i===undefined)return;var a=get();a.splice(+i,1);put(a);draw()});
  draw();
}
})();
`);
  write('saved/index.html', page({
    title: `المحفوظات | ${NAME}`, description: 'البرومبتات والأكواد التي حفظتها بالنجمة في تطويع. تبقى على جهازك وحده، ولا ترسَل إلى أي خادم ولا تحتاج حساباً.', path: '/saved/',
    body: `<div class="crumb"><a href="/">${NAME}</a> / المحفوظات</div><h1>المحفوظات</h1><p class="lead">تُحفظ في متصفحك على هذا الجهاز فقط، ولا نرسلها لأي مكان.</p><div id="saved"></div><noscript><p class="lead">المحفوظات تحتاج تشغيل JavaScript.</p></noscript><script src="/fav.js" defer></script>`,
  }).replace('content="index,follow,max-snippet:-1,max-image-preview:large"', 'content="noindex,follow"'));
  return []; // صفحة خاصة بالزائر: خارج خريطة الموقع
}
