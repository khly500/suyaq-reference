// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
// تجربة الأكواد داخل الصفحة: يكتب ملف /play.js (واجهة الصفحة). الكود يعمل في عامل منفصل /play-worker على جهاز الزائر فقط.
export default function play({ write }) {
  write('play.js', `// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
(function(){
var box=document.getElementById('play');if(!box)return;
var call=document.getElementById('play-call'),out=document.getElementById('play-out'),run=document.getElementById('play-run'),body=document.getElementById('body');
function go(){
  out.textContent='...';run.disabled=true;
  var w;try{w=new Worker('/play-worker')}catch(e){out.textContent='المتصفح لا يدعم التشغيل هنا.';run.disabled=false;return}
  var done=function(t){clearTimeout(tm);try{w.terminate()}catch(e){}out.textContent=t;run.disabled=false};
  var tm=setTimeout(function(){done('توقف التنفيذ: استغرق أكثر من ثانيتين.')},2000);
  w.onmessage=function(e){done(e.data.out===''?'(لا ناتج)':(e.data.ok?e.data.out:'خطأ: '+e.data.out))};
  w.onerror=function(){done('تعذّر تشغيل الكود.')};
  w.postMessage({code:body.innerText,call:call.value});
}
run.addEventListener('click',go);
call.addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();go()}});
})();
`);
}
