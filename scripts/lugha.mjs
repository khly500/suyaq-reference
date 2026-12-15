// صفحات أدوات النص (تشكيل، عامية وفصحى، أدوات المتاجر). تُستدعى من build-site.mjs
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
const CSS = `<style>
.lg-t{max-width:680px}
.lg-t [hidden]{display:none!important}
.lg-t label{display:block;font-size:14px;color:var(--mut);margin:14px 0 6px}
.lg-t textarea,.lg-t select{width:100%;box-sizing:border-box;font:inherit;font-size:17px;background:var(--p1);color:var(--tx);border:1px solid var(--bd);border-radius:12px;padding:12px 14px;min-height:52px}
.lg-t textarea{min-height:130px}
.lg-out{background:var(--p1);border:1px solid var(--bd);border-radius:14px;padding:18px;margin:14px 0 12px;font-size:21px;line-height:2.3;white-space:pre-wrap;overflow-wrap:anywhere}
.lg-out:empty{display:none}
.lg-out.lg-long{font-size:17px;line-height:2}
.lg-btns{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
</style>`;

// المنطقة الزمنية تختار لهجة الزائر مبدئياً، وتبقى القائمة بيده
const JS = `(function(){
var box=document.querySelector('[data-lugha]');if(!box)return;
var $=function(s){return box.querySelector(s)};
var text=$('textarea'),dir=$('[data-dir]'),dia=$('[data-dia]'),run=$('[data-run]'),copy=$('[data-copy]'),msg=$('[data-msg]'),out=$('.lg-out');
if(dia){
  var z={'Asia/Kuwait':'kw','Africa/Cairo':'eg','Asia/Damascus':'sy','Asia/Amman':'sy','Asia/Beirut':'sy','Asia/Hebron':'sy','Asia/Gaza':'sy','Asia/Baghdad':'iq','Africa/Casablanca':'ma','Africa/Khartoum':'sd','Asia/Aden':'ye'}[Intl.DateTimeFormat().resolvedOptions().timeZone];
  if(z)dia.value=z;
  if(dir){var show=function(){dia.parentNode.hidden=dir.value!=='ammi'};dir.addEventListener('change',show);show()}
}
var SAY={limit:'وصلت حد اليوم، ارجع بكرة.',changed:'ما ضبط التشكيل على هذا النص، جرّب جملة أقصر.'};
copy.hidden=true;
run.addEventListener('click',function(){
  var t=text.value.trim();if(!t){msg.textContent='اكتب النص أولاً.';return}
  run.disabled=true;copy.hidden=true;out.textContent='';msg.textContent='لحظة...';
  fetch('/api/lugha',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({mode:dir?dir.value:box.getAttribute('data-lugha')||'tashkeel',dialect:dia?dia.value:'',text:t})})
  .then(function(r){return r.json()})
  .then(function(d){if(d.text){out.textContent=d.text;msg.textContent='';copy.hidden=false}else msg.textContent=SAY[d.error]||'ما قدرت الحين، جرّب بعد شوي.'})
  .catch(function(){msg.textContent='ما قدرت الحين، تأكد من الإنترنت وجرّب.'})
  .then(function(){run.disabled=false});
});
copy.addEventListener('click',function(){navigator.clipboard.writeText(out.textContent).then(function(){copy.textContent='انتسخ ✓';setTimeout(function(){copy.textContent='نسخ'},1500)})});
})();`;

const DIA = [['sa', 'سعودية'], ['kw', 'كويتية'], ['eg', 'مصرية'], ['sy', 'شامية'], ['iq', 'عراقية'], ['ma', 'مغربية'], ['sd', 'سودانية'], ['ye', 'يمنية']];

export default function ({ page, write, SITE, NAME }) {
  const make = (slug, short, title, description, lead, controls, button, after, mode = '', label = 'النص') => {
    const url = `/tools/${slug}/`;
    write(`tools/${slug}/index.html`, page({
      title: `${title} | ${NAME}`, description, path: url,
      ld: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: title, description, url: SITE + url, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Web', offers: { '@type': 'Offer', price: '0', priceCurrency: 'SAR' } }],
      body: `${CSS}<div class="crumb"><a href="/">${NAME}</a> / <a href="/tools/">الأدوات</a> / ${short}</div><h1>${title}</h1><p class="lead">${lead}</p>
<div class="lg-t" data-lugha="${mode}">${controls}<label>${label} (حتى 600 حرف)<textarea maxlength="600" dir="auto"></textarea></label>
<div class="lg-btns"><button class="btn pri" type="button" data-run>${button}</button></div><p class="lead" data-msg role="status"></p><div class="lg-out${mode ? ' lg-long' : ''}" dir="auto"></div>
<div class="lg-btns"><button class="btn" type="button" data-copy hidden>نسخ</button></div></div>
<noscript><p class="lead">هذه الأداة تحتاج تفعيل جافاسكربت.</p></noscript>${after}<script>${JS}</script>`,
    }));
    return url;
  };
  const style = `<label>الأسلوب<select data-dia><option value="fs">فصحى</option>${DIA.map(([v, n]) => `<option value="${v}"${v === 'sa' ? ' selected' : ''}>${n}</option>`).join('')}</select></label>`;
  const tips = (list) => `<h2>ملاحظات</h2><ul class="l">${list.map((x) => `<li>${x}</li>`).join('')}</ul><p class="lead"><a href="/tools/">أدوات أخرى</a></p>`;
  const store = [
    make('store-names', 'أسماء المتاجر', 'مولّد أسماء المتاجر والحسابات بالعربي', 'اكتب نشاطك ونقترح عليك عشرة أسماء عربية لمتجرك أو حسابك.', 'اكتب وش تبيع أو وش نشاطك.', '', 'اقترح أسماء', tips(['تأكد أن الاسم غير مسجل لغيرك قبل تعتمده.', 'اضغط مرة ثانية لأسماء غيرها.']), 'names', 'نشاطك'),
    make('product-description', 'وصف المنتجات', 'مولّد وصف المنتجات لمتاجر سلة وزد', 'اكتب معلومات منتجك وخذ وصفاً عربياً مرتباً لمتجرك في سلة أو زد.', 'اكتب اسم المنتج ومواصفاته، والوصف يعتمد على اللي تكتبه فقط.', '', 'اكتب الوصف', tips(['كل ما زادت معلوماتك صار الوصف أدق.', 'راجع الوصف قبل النشر.']), 'product', 'معلومات المنتج'),
    make('review-reply', 'ردود التقييمات', 'مولّد ردود على تقييمات العملاء', 'الصق تقييم العميل وخذ رداً مهذباً بلهجتك أو بالفصحى.', 'الصق تقييم العميل، وخذ رداً جاهزاً.', style, 'اكتب الرد', tips(['لا تنشر بيانات العميل في الرد.', 'عدّل الرد بما عندك فعلاً من حل.']), 'review', 'تقييم العميل'),
    make('social-posts', 'منشورات', 'مولّد منشورات تويتر وسناب بالسعودي', 'اكتب موضوعك وخذ ثلاثة منشورات قصيرة لتويتر وسناب بالسعودي أو بلهجتك.', 'اكتب الخبر أو الموضوع، وتطلع لك ثلاث صيغ.', style, 'اكتب المنشورات', `<p class="lead">طول التغريدة تعرفه من <a href="/tools/tweet-counter/">عدّاد التغريدة</a>.</p>`, 'post', 'الموضوع'),
    make('translate', 'مترجم تقني', 'مترجم إنجليزي وعربي يحافظ على المصطلحات التقنية', 'ترجمة بين العربي والإنجليزي تبقي المصطلحات التقنية والأكواد كما هي.', 'الصق النص بأي اللغتين، ويتحدد الاتجاه لحاله.', '', 'ترجم', tips(['المصطلحات التقنية وأسماء المنتجات تبقى بالإنجليزي.', 'راجع الترجمة قبل الاعتماد عليها.']), 'translate'),
  ];
  return [
    ...store,
    make('tashkeel', 'تشكيل النص', 'تشكيل النص العربي', 'أداة تشكيل النصوص العربية مجاناً: اكتب النص وتطلع لك الحركات، ثم انسخه.', 'اكتب النص ويرجع لك مشكولاً. راجعه قبل ما تعتمده.', '', 'شكّل',
      '<h2>متى تحتاج التشكيل؟</h2><ul class="l"><li>قبل إلقاء كلمة أو قراءة نص.</li><li>في دروس الأطفال والقراءة.</li><li>لتوضيح كلمة تلتبس على القارئ.</li></ul>'),
    make('ammiya-fusha', 'عامية وفصحى', 'تحويل العامية إلى فصحى وبالعكس', 'حوّل كلامك العامي إلى فصحى، أو الفصحى إلى لهجتك: سعودية ومصرية وشامية وغيرها.', 'اختر الاتجاه واكتب. راجع النتيجة قبل ما ترسلها.',
      `<label>الاتجاه<select data-dir><option value="fusha">من العامية إلى الفصحى</option><option value="ammi">من الفصحى إلى العامية</option></select></label><label>اللهجة<select data-dia>${DIA.map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select></label>`, 'حوّل',
      '<p class="lead">تبي الذكاء يفهم لهجتك أكثر؟ شارك في <a href="/lahja/">علّم الذكاء لهجتك</a>.</p>'),
  ];
}
