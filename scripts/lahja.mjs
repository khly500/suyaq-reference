// صفحات «علّم الذكاء الاصطناعي لهجتك»: الرئيسية، صفحة لكل دولة، وشروط المشاركة.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { COUNTRIES } from '../functions/x/_lahja-data.js';

// رقم يتغير مع كل تعديل حتى لا يبقى الزائر على نسخة محفوظة قديمة
const VER = crypto.createHash('sha1').update(fs.readFileSync(new URL('../public/lahja/app.js', import.meta.url))).digest('hex').slice(0, 8);
const TITLE = 'علّم الذكاء الاصطناعي لهجتك';
const NOTE = `<div class="lj-how"><b>💡 كيف تنحسب النقاط؟</b><ul>
<li>ضغطت «صح» أو اخترت معنى: <b>نقطة</b></li>
<li>كتبت المعنى بنفسك: <b>نقطة</b>، وإذا طلع صحيح تصير <b>ثلاث</b></li>
<li>أضفت كلمة جديدة وطلعت صحيحة: <b>ثلاث</b></li>
<li>«ما أعرفها»: بدون نقاط</li>
<li>القائمة لمن يشارك من داخل بلده، والعشوائي أو المسيء ما ينحسب</li>
</ul></div>`;
const CSS = `<style>
.lj-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;margin:14px 0}
.lj-grid a{display:flex;align-items:center;gap:10px;border:1px solid var(--bd);background:var(--p1);border-radius:12px;padding:12px;color:var(--tx);text-decoration:none!important;font-weight:600}
.lj-grid a:hover{border-color:var(--ac)}
.lj-flag{width:32px;height:24px;border-radius:4px;object-fit:cover;box-shadow:0 0 0 1px var(--bd)}
.lj-card{border:1px solid var(--bd);background:var(--p1);border-radius:16px;padding:20px;margin:14px 0;text-align:center}
.lj-word{font-size:44px;font-weight:700;line-height:1.5;margin:6px 0}
.lj-guess{font-size:19px;margin:8px 0 4px}
.lj-mut{color:var(--mut);font-size:14px}
.lj-how{border:1px solid var(--bd);border-radius:12px;padding:12px 16px;margin:12px 0;font-size:15px;color:var(--mut)}
.lj-how b{color:var(--tx)}
.lj-how ul{margin:8px 0 0;padding-inline-start:20px}
.lj-how li{margin:4px 0}
.lj-pick{display:inline-flex;flex-direction:column;align-items:center;vertical-align:top}
.lj-report{background:none;border:0;color:var(--mut);font:inherit;font-size:12px;cursor:pointer;padding:2px 8px}
.lj-card input,.lj-card select{width:100%;max-width:420px;margin:8px auto 0;display:block;font:inherit;padding:12px 14px;border-radius:10px;border:1px solid var(--bd);background:var(--p2);color:var(--tx)}
.lj-card .btn{min-width:110px;justify-content:center;min-height:44px;background:var(--p2);color:var(--tx);border:1px solid var(--bd);margin:4px;transition:background .15s,color .15s}
@media(hover:hover){.lj-card .btn:hover{background:var(--ac);border-color:var(--ac);color:var(--p1)}}
.lj-card .btn:active,.lj-card .btn:focus-visible{background:var(--ac);border-color:var(--ac);color:var(--p1)}
.lj-row{display:flex;gap:10px;align-items:center;color:var(--tx);text-decoration:none!important;padding:9px 4px;border-bottom:1px solid var(--bd)}
.lj-row b{min-width:32px}.lj-row span.n{flex:1}.lj-row.me{background:var(--p2);border-radius:8px;font-weight:700}
.lj-bar{height:8px;border-radius:99px;background:var(--ac);min-width:6px}
.lj-err{color:var(--gold);margin-top:8px}
</style>`;

export default function ({ page, write, esc, NAME, SITE }) {
  const flag = (cc) => `<img class="lj-flag" src="/lahja/flags/${cc}.svg" alt="" width="32" height="24" loading="lazy">`;
  const grid = (skip) => `<div class="lj-grid">${Object.entries(COUNTRIES).filter(([cc]) => cc !== skip).map(([cc, c]) => `<a href="/lahja/${c.slug}/">${flag(cc)}<span>${esc(c.name)}</span></a>`).join('')}</div>`;
  const data = JSON.stringify(Object.fromEntries(Object.entries(COUNTRIES).map(([cc, c]) => [cc, { slug: c.slug, name: c.name, known: c.known }]))).replace(/</g, '\\u003c');
  const scripts = `<script type="application/json" id="lj-data">${data}</script><script src="/lahja/app.js?v=${VER}" defer></script>`;
  const urls = ['/lahja/', '/lahja/terms/'];
  const quiz = `<h2 id="quiz">اختبر نفسك بلهجة دول غيرك</h2><div id="lj-quiz" class="lj-card"><p class="lj-mut">كلمة من بلد ثاني، وش معناها؟</p><button type="button" class="btn" id="lj-qstart">ابدأ الاختبار</button></div>`;

  write('lahja/index.html', page({
    title: `${TITLE} | ${NAME}`,
    description: 'الذكاء الاصطناعي يخمّن معنى كلمة من لهجتك، وأنت تصحّح له. اختر بلدك وابدأ، بدون تسجيل.',
    path: '/lahja/',
    body: `${CSS}<div class="crumb"><a href="/">${NAME}</a> / لهجتك</div><h1>${TITLE}</h1>
<p class="lead">الذكاء الاصطناعي يخمّن معنى كلمة من لهجتك، وأنت تقول له: صح، أو تكتب معناها عندكم. اختر بلد لهجتك. أو <a href="#quiz">اختبر نفسك بلهجة دول غيرك</a>.</p>
<p><a class="btn" href="/lahja/top/">🏆 ترتيب الأوائل</a></p>
${grid()}
${quiz}
<p class="lj-mut"><a href="/lahja/terms/">شروط المشاركة</a></p>${scripts}`,
  }));

  for (const [cc, c] of Object.entries(COUNTRIES)) {
    urls.push(`/lahja/${c.slug}/`);
    write(`lahja/${c.slug}/index.html`, page({
      title: `كلمات ${c.adj} ومعناها | ${TITLE}`,
      description: `كلمات من اللهجة ال${c.adj} مثل ${c.words.slice(0, 4).join('، ')}. الذكاء الاصطناعي يخمّن معناها وأنت تصحّح له.`,
      path: `/lahja/${c.slug}/`,
      body: `${CSS}<div class="crumb"><a href="/">${NAME}</a> / <a href="/lahja/">لهجتك</a> / ${esc(c.name)}</div>
<h1>${flag(cc)} كلمات ${c.adj} ومعناها</h1><p class="lead">${c.call}: يخمّن معنى الكلمة، وأنت تصحّح له.</p>
${NOTE}
<p><a class="btn" href="/lahja/top/${c.slug}/">🏆 ترتيب أوائل ${esc(c.name)}</a></p>
<div id="lj-game" class="lj-card" data-cc="${cc}">
<button type="button" class="btn" id="lj-start">أوافق وأبدأ</button>
<p class="lj-mut"><a href="/lahja/terms/">الشروط</a></p></div>
<div id="lj-me"></div>
<h2>أبطال ${esc(c.name)}</h2><div id="lj-board"><p class="lj-mut">كن أول اسم في القائمة.</p></div>
<div id="lj-samples"></div>
${quiz}
<h2>من كلمات اللهجة ال${c.adj}</h2><p class="lead">${c.words.map(esc).join('، ')}.</p>
<h2>لهجات ثانية</h2>${grid(cc)}${scripts}`,
    }));
  }

  // ترتيب الأوائل: صفحة لكل الدول، وصفحة لكل دولة
  urls.push('/lahja/top/');
  write('lahja/top/index.html', page({
    title: `ترتيب الأوائل | ${TITLE}`,
    description: 'أبطال كل دولة عربية في تعليم الذكاء الاصطناعي لهجتهم.',
    path: '/lahja/top/',
    body: `${CSS}<div class="crumb"><a href="/">${NAME}</a> / <a href="/lahja/">لهجتك</a> / ترتيب الأوائل</div><h1>🏆 ترتيب الأوائل</h1>
<p class="lead">الدول مرتبة بعدد الإجابات. اضغط على دولتك وشوف أبطالها.</p>
${NOTE}
<div id="lj-ranks">${Object.entries(COUNTRIES).map(([cc, c]) => `<a class="lj-row" data-cc="${cc}" href="/lahja/top/${c.slug}/"><b></b>${flag(cc)}<span class="n">أبطال ${esc(c.name)}</span><span class="lj-mut"></span></a>`).join('')}</div>
<p><a class="btn" href="/lahja/">شارك وارفع دولتك</a></p>${scripts}`,
  }));
  for (const [cc, c] of Object.entries(COUNTRIES)) {
    urls.push(`/lahja/top/${c.slug}/`);
    write(`lahja/top/${c.slug}/index.html`, page({
      title: `أبطال ${c.name} | ترتيب الأوائل`,
      description: `أوائل المشاركين في تعليم الذكاء الاصطناعي اللهجة ال${c.adj}.`,
      path: `/lahja/top/${c.slug}/`,
      body: `${CSS}<div class="crumb"><a href="/">${NAME}</a> / <a href="/lahja/">لهجتك</a> / <a href="/lahja/top/">ترتيب الأوائل</a> / ${esc(c.name)}</div>
<h1>${flag(cc)} أبطال ${esc(c.name)}</h1>
${NOTE}
<div id="lj-top" data-cc="${cc}"><p class="lj-mut">كن أول اسم في القائمة.</p></div>
<p><a class="btn" href="/lahja/${c.slug}/">شارك وادخل القائمة</a></p>${scripts}`,
    }));
  }

  write('lahja/terms/index.html', page({
    title: `شروط المشاركة في لهجتك | ${NAME}`,
    description: 'ماذا يحدث لإجاباتك واسمك وبريدك في صفحة علّم الذكاء الاصطناعي لهجتك.',
    path: '/lahja/terms/',
    body: `<div class="crumb"><a href="/">${NAME}</a> / <a href="/lahja/">لهجتك</a> / الشروط</div><h1>شروط المشاركة</h1>
<h2>إجاباتك</h2><p class="lead">بمشاركتك تمنح تطويع حقاً دائماً وغير حصري في استخدام إجاباتك وكلماتك المقترحة ونشرها وتعديلها وترخيصها لجهات أخرى، ومنها شركات الذكاء الاصطناعي، تجارياً وبمقابل، دون مقابل لك. لا تكتب في الإجابة أي معلومة شخصية. المعنى الذي تكتبه قد يظهر لمشاركين من بلدك ليصوتوا عليه، بدون اسمك.</p>
<h2>التسجيل اختياري</h2><p class="lead">تقدر تشارك بدون تسجيل. إذا سجّلت نحفظ الاسم الذي اخترته (يظهر في القائمة) وبريدك (لا يظهر لأحد ولا نبيعه ولا نعطيه لغيرنا). رتبتك مربوطة بمتصفحك الحالي.</p>
<h2>ما نحفظه</h2><p class="lead">الإجابة والبلد وتاريخها، ورمز البلد الذي تتصل منه، ومعرّف عشوائي يُحفظ في متصفحك حتى لا يتكرر عليك السؤال، وبصمة مشفّرة لاتصالك لمنع التلاعب. لا نحفظ عنوان IP نفسه.</p>
<h2>الحذف</h2><p class="lead">زر «احذف اسمي وبريدي» في صفحة بلدك يمسحهما، وتبقى الإجابات بدون اسم. وللمساعدة: <a href="mailto:info@tatweea.com">info@tatweea.com</a>.</p>
<h2>الاعتماد والقوائم</h2><p class="lead">لنا قبول أو رفض أي إجابة أو اسم. القوائم ترتيب معنوي بلا جوائز.</p>`,
  }));
  return urls;
}
