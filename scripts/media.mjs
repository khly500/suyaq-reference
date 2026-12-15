// صفحتا «صورة إلى نص» و«صوت إلى نص». تُستدعى من build-site.mjs
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
const CSS = `<style>
.md{max-width:680px}
.md [hidden]{display:none!important}
.md label{display:block;font-size:14px;color:var(--mut);margin:14px 0 6px}
.md input{width:100%;box-sizing:border-box;font:inherit;background:var(--p1);color:var(--tx);border:1px dashed var(--bd);border-radius:12px;padding:16px 14px}
.md textarea{width:100%;box-sizing:border-box;font:inherit;font-size:17px;line-height:2;min-height:260px;background:var(--p1);color:var(--tx);border:1px solid var(--bd);border-radius:14px;padding:14px;margin-bottom:10px}
</style>`;

// الصورة تُصغّر، والصوت يُحوّل إلى WAV خفيف، كله قبل الإرسال
const JS = `(function(){
var box=document.querySelector('[data-media]');if(!box)return;
var kind=box.getAttribute('data-media'),$=function(s){return box.querySelector(s)};
var file=$('input'),msg=$('[data-msg]'),res=$('[data-res]'),out=$('textarea'),copy=$('[data-copy]');
var SAY={limit:'وصلت حد اليوم، ارجع بكرة.',long:'المقطع أطول من دقيقتين.',empty:kind==='image'?'ما لقيت نصاً في الصورة.':'ما سمعت كلاماً واضحاً.',big:'الملف كبير.',bad:'ما قدرت أقرأ هذا الملف.'};
var b64=function(u8){var s='';for(var i=0;i<u8.length;i+=32768)s+=String.fromCharCode.apply(null,u8.subarray(i,i+32768));return btoa(s)};
function image(f){
  return createImageBitmap(f).then(function(b){
    var k=Math.min(1,1600/Math.max(b.width,b.height)),c=document.createElement('canvas');
    c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);
    var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(b,0,0,c.width,c.height);
    return c.toDataURL('image/jpeg',0.85).split(',')[1];
  });
}
function audio(f){
  var AC=window.AudioContext||window.webkitAudioContext,ac=new AC();
  return f.arrayBuffer().then(function(a){return ac.decodeAudioData(a)}).then(function(buf){
    ac.close();
    if(buf.duration>121)throw {say:'long'};
    var off=new OfflineAudioContext(1,Math.max(1,Math.ceil(buf.duration*16000)),16000),src=off.createBufferSource();
    src.buffer=buf;src.connect(off.destination);src.start();
    return off.startRendering();
  }).then(function(r){
    var d=r.getChannelData(0),n=d.length,peak=0;
    for(var j=0;j<n;j++)if(Math.abs(d[j])>peak)peak=Math.abs(d[j]);
    if(peak<0.02)throw {say:'empty'}; // تسجيل صامت: النموذج يخترع كلاماً لو أرسلناه
    var v=new DataView(new ArrayBuffer(44+n*2));
    var w=function(o,s){for(var i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
    w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
    v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
    for(var i=0;i<n;i++){var s=Math.max(-1,Math.min(1,d[i]));v.setInt16(44+i*2,s<0?s*32768:s*32767,true)}
    return b64(new Uint8Array(v.buffer));
  });
}
file.addEventListener('change',function(){
  var f=file.files[0];if(!f)return;
  res.hidden=true;out.value='';msg.textContent='لحظة...';file.disabled=true;
  (kind==='image'?image(f):audio(f))
  .then(function(data){return fetch('/api/media',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kind:kind,data:data})}).then(function(r){return r.json()})},function(e){return {error:e&&e.say||'bad'}})
  .then(function(d){if(d.text){out.value=d.text;res.hidden=false;msg.textContent=''}else msg.textContent=SAY[d.error]||'ما قدرت الحين، جرّب بعد شوي.'})
  .catch(function(){msg.textContent='ما قدرت الحين، تأكد من الإنترنت وجرّب.'})
  .then(function(){file.disabled=false;file.value=''});
});
copy.addEventListener('click',function(){navigator.clipboard.writeText(out.value).then(function(){copy.textContent='انتسخ ✓';setTimeout(function(){copy.textContent='نسخ'},1500)})});
})();`;

export default function ({ page, write, SITE, NAME }) {
  const make = (kind, slug, short, title, description, lead, label, accept, tips) => {
    const url = `/tools/${slug}/`;
    write(`tools/${slug}/index.html`, page({
      title: `${title} | ${NAME}`, description, path: url,
      ld: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: title, description, url: SITE + url, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Web', offers: { '@type': 'Offer', price: '0', priceCurrency: 'SAR' } }],
      body: `${CSS}<div class="crumb"><a href="/">${NAME}</a> / <a href="/tools/">الأدوات</a> / ${short}</div><h1>${title}</h1><p class="lead">${lead}</p>
<div class="md" data-media="${kind}"><label>${label}<input type="file" accept="${accept}"></label><p class="lead" data-msg role="status"></p>
<div data-res hidden><textarea dir="auto" aria-label="النص المستخرج"></textarea><button class="btn" type="button" data-copy>نسخ</button></div></div>
<noscript><p class="lead">هذه الأداة تحتاج تفعيل جافاسكربت.</p></noscript>
<h2>ملاحظات</h2><ul class="l">${tips.map((x) => `<li>${x}</li>`).join('')}</ul><p class="lead"><a href="/tools/">أدوات أخرى</a></p><script>${JS}</script>`,
    }));
    return url;
  };
  return [
    make('image', 'image-to-text', 'صورة إلى نص', 'تحويل الصورة إلى نص عربي', 'ارفع صورة ورقة أو إعلان أو جدول وخذ النص العربي منها، وانسخه.', 'صوّر الورقة أو اختر صورة، ويطلع لك النص.', 'الصورة', 'image/*', ['أفضل نتيجة: صورة واضحة ونص مطبوع.', 'راجع الأرقام والأسماء قبل ما تعتمدها.']),
    make('audio', 'audio-to-text', 'صوت إلى نص', 'تحويل الصوت إلى نص عربي', 'ارفع تسجيلاً صوتياً وخذ الكلام مكتوباً بالعربي، حتى دقيقتين للمقطع.', 'اختر تسجيلاً لا يتجاوز دقيقتين، ويطلع لك مكتوباً.', 'التسجيل الصوتي', 'audio/*,.opus,.ogg,.m4a', ['أفضل نتيجة: صوت واضح بلا ضجيج.', 'راجع النص قبل ما تعتمده.']),
  ];
}
