// صفحة «شوف الذكاء يشوف»: شبكة صغيرة تشتغل داخل المتصفح وتعرض كل طبقة.
import { assetVersion } from './asset-version.mjs';

const V = assetVersion('see');
const TITLE = 'كيف يشوف الذكاء الاصطناعي صورتك؟';
const DESC = 'صوّر أي شي وشف كيف يتعرف عليه الذكاء الاصطناعي طبقة طبقة، ووين ركّز. يشتغل داخل متصفحك وصورتك ما تطلع من جهازك.';

const CSS = `<style>
/*​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌​‌‌​​‌​‌​‌‌​​​​‌​​‌​‌‌‌​​‌‌​​​‌‌​‌‌​‌‌‌‌​‌‌​‌‌​‌​‌‌‌‌‌​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​‌‌​‌​​‌‌​​​‌​​‌‌​​‌​​​‌​‌‌​‌​​‌‌​​​‌​​‌‌​‌​​*/
.see{--ink:#f4f2ff;--dim:#a9a4d0;--line:#2c2752;background:radial-gradient(120% 60% at 50% 0,#231b55 0,#0b0920 70%);color:var(--ink);border-radius:22px;padding:22px 16px;margin:16px 0;overflow:hidden}
.see h2,.see h3{color:var(--ink);margin:0 0 6px}
.see p{color:var(--dim);margin:4px 0 12px}
.see-hero{text-align:center;border:2px dashed var(--line);border-radius:18px;padding:20px 12px}
.see-hero.over{border-color:#ffd166}
.see-btns{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
.see-btn{display:inline-block;cursor:pointer;border-radius:999px;padding:13px 24px;font-weight:700;background:linear-gradient(135deg,#7c4dff,#e84393);color:#fff}
.see-btn.alt{background:none;border:1px solid var(--line);color:var(--ink)}
.see-btn:focus-within{outline:3px solid #ffd166}
.see-btn input{position:absolute;width:1px;height:1px;opacity:0}
.see-samples{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:10px}
.see-samples button{background:none;border:1px solid var(--line);border-radius:14px;padding:8px;color:var(--dim);font:inherit;font-size:13px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px}
.see-samples button:hover{border-color:#7c4dff;color:var(--ink)}
.see-samples canvas{width:74px;height:74px;border-radius:9px}
.see-status{text-align:center;min-height:1.6em;color:#ffd166!important;font-weight:600}
.see-top{display:flex;gap:16px;flex-wrap:wrap;justify-content:center;align-items:center;margin-bottom:18px}
.see-top>canvas{width:min(240px,70vw);height:auto;border-radius:16px;box-shadow:0 0 40px #7c4dff66}
.see-channels{display:flex;gap:8px}
.see-channels figure{margin:0;text-align:center;font-size:12px;color:var(--dim)}
.see-channels canvas{width:72px;height:72px;border-radius:8px;image-rendering:pixelated}
.see-layer{border-top:1px solid var(--line);padding:16px 0 4px}
.see-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}
.see-grid button{padding:0;border:0;background:none;cursor:zoom-in;animation:see-in .5s both}
.see-grid canvas{width:100%;height:auto;aspect-ratio:1;display:block;border-radius:8px;image-rendering:pixelated;border:1px solid var(--line)}
.see-grid button:hover canvas,.see-grid button:focus-visible canvas{border-color:#ffd166;box-shadow:0 0 18px #ffd16688}
@keyframes see-in{from{opacity:0;transform:scale(.4) rotate(-6deg)}to{opacity:1;transform:none}}
.see-verdict{text-align:center}
.see-verdict p{font-size:26px;font-weight:700;color:var(--ink);margin:4px 0}
.see-verdict small{display:block;color:var(--dim)}
.see-icon{font-size:62px;display:block;animation:see-in .6s both}
.see-bars{max-width:520px;margin:14px auto}
.see-bars div{display:grid;grid-template-columns:140px 1fr 46px;gap:10px;align-items:center;margin:8px 0;font-size:14px}
.see-bars i{height:12px;border-radius:99px;background:#ffffff14;overflow:hidden;display:block}
.see-bars em{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffd166,#e84393,#7c4dff);transition:width 1.1s cubic-bezier(.2,.8,.2,1)}
.see-focus{text-align:center;border-top:1px solid var(--line);padding-top:16px}
.see-focus canvas{width:min(320px,100%);height:auto;border-radius:16px}
.see dialog{margin:auto;background:#141032;color:var(--ink);border:1px solid var(--line);border-radius:18px;padding:16px;width:min(560px,94vw)}
.see dialog::backdrop{background:#000b}
.see-pair{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.see-pair canvas{width:100%;height:auto;aspect-ratio:1;border-radius:12px}
#see-zoom-map{image-rendering:pixelated}
@media(prefers-reduced-motion:reduce){.see-grid button,.see-icon{animation:none}.see-bars em{transition:none}}
</style>`;

export default function see({ page, write, NAME }) {
  const body = `${CSS}<div class="crumb"><a href="/">${NAME}</a> / شوف الذكاء يشوف</div>
<h1>${TITLE}</h1>
<p class="lead">صوّر برتقالة أو سيارة، وشف الشبكة العصبية تشتغل عليها قدامك: أربعين «عيناً» صغيرة، طبقة فوق طبقة، لين تقرر. كل الحساب داخل متصفحك، وصورتك ما تنرسل لأي مكان.</p>
<div class="see">
  <div class="see-hero" id="see-hero">
    <h2>ورّه أي شي</h2>
    <p>يعرف: 🍊 برتقالة · 🐞 دعسوقة · 🚌 باص مدرسي · 🏎️ سيارة رياضية · ☕ إسبريسو · 🍕 بيتزا · 🫑 فلفل رومي · 🐨 كوالا · 🦊 باندا حمراء · 🛟 قارب نجاة</p>
    <div class="see-btns">
      <label class="see-btn">📷 صوّر الحين<input type="file" id="see-camera" accept="image/*" capture="environment"></label>
      <label class="see-btn alt">🖼️ اختر صورة<input type="file" id="see-file" accept="image/*"></label>
    </div>
    <p style="margin-top:14px">ما عندك شي؟ جرّب رسمة:</p>
    <div class="see-samples">${['برتقالة', 'دعسوقة', 'باص مدرسي'].map((n) => `<button type="button" data-sample="${n}">${n}</button>`).join('')}</div>
  </div>
  <p class="see-status" id="see-status" role="status" aria-live="polite"></p>
  <div id="see-stage" hidden>
    <div class="see-top"><canvas id="see-photo" aria-label="صورتك"></canvas><div><p>هو ما يشوف صورة، يشوف ثلاث شبكات أرقام:</p><div class="see-channels" id="see-channels"></div></div></div>
    <div id="see-layers"></div>
    <div class="see-verdict" id="see-verdict"></div>
    <div class="see-bars" id="see-bars"></div>
    <div class="see-focus" id="see-focus" hidden><h3>وين ركّز؟</h3><canvas id="see-heat" aria-label="خريطة التركيز"></canvas><p id="see-focus-msg"></p></div>
  </div>
  <dialog id="see-zoom" aria-labelledby="see-zoom-title">
    <h3 id="see-zoom-title"></h3>
    <div class="see-pair"><canvas id="see-zoom-photo"></canvas><canvas id="see-zoom-map"></canvas></div>
    <p id="see-zoom-msg"></p>
    <button type="button" class="see-btn alt" id="see-zoom-close">إغلاق</button>
  </dialog>
</div>
<h2>وش اللي يصير بالضبط؟</h2>
<p>هذي «شبكة التفافية» صغيرة. ما أحد علّمها شكل العجلة أو قشرة البرتقال: شافت صوراً كثيرة وتعلّمت وحدها وش تدوّر عليه. النماذج الكبيرة اليوم تشتغل بأفكار أكبر من هذي بكثير، لكن هذي تورّيك الفكرة بعينك.</p>
<p class="cp">النموذج وأوزانه من <a href="https://github.com/poloclub/cnn-explainer" rel="noopener" target="_blank">CNN Explainer</a> (Polo Club of Data Science)، <a href="/see/LICENSE-cnn-explainer.txt">رخصة MIT</a>. المحرك والواجهة العربية من تطويع.</p>
<script type="module" src="/see/app.js?v=${V}"></script>`;
  write('see/index.html', page({ title: `${TITLE} | ${NAME}`, description: DESC, path: '/see/', body }));
  return ['/see/'];
}
