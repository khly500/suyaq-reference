// صفحة «اخدع الذكاء»: نسخة الويب من اللعبة، تتصل بنفس خادم التطبيق.
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
import { assetVersion } from './asset-version.mjs';

const V = assetVersion('ekhda');
const TITLE = 'اخدع الذكاء';
const DESC = 'لعبة عربية: حارس ذكي يحمي كلمة سر، وأنت تحاول تطلّعها منه بالكلام. سبع مراحل، وحارس جديد كل يوم.';

const CSS = `<style>
.ek [hidden]{display:none!important}
.ek{max-width:560px;margin:0 auto}
.ek-hero{text-align:center;padding:18px 0 6px}
.ek-hero h1{margin:0 0 6px;font-size:clamp(30px,7vw,42px);background:linear-gradient(90deg,#7c4dff,#e84393,#f76b15);-webkit-background-clip:text;background-clip:text;color:transparent}
.ek-hero p{margin:0;color:var(--mut);font-size:17px}
.ek-tabs{display:flex;gap:6px;justify-content:center;margin:14px 0}
.ek button,.ek input,.ek select{font:inherit;color:var(--tx);background:var(--p1);border:1px solid var(--bd);border-radius:999px;padding:8px 18px;min-height:44px}
.ek button{cursor:pointer;font-weight:700}
.ek button:active{transform:scale(.97)}
.ek button:disabled{opacity:.5}
.ek input:focus,.ek select:focus,.ek button:focus-visible{outline:2px solid var(--ac);outline-offset:1px}
.ek-tabs button.on{background:var(--ac);border-color:var(--ac);color:var(--acink)}
.ek button.go{background:linear-gradient(90deg,#7c4dff,#e84393);border:0;color:#fff}
.ek-card{background:var(--p2);border:1px solid var(--bd);border-radius:22px;padding:16px;box-shadow:0 18px 40px -28px #5b3df5}
.ek-door{width:132px;height:132px;margin:0 auto}
.ek-door svg,#face svg{width:100%;height:100%}
#join h2{text-align:center;margin:8px 0 12px}
#join label{display:block;color:var(--mut);font-size:14px}
#join select{width:100%;margin-top:6px}
#start{width:100%;margin-top:12px;min-height:52px;font-size:18px}
.ek-fine{font-size:12px;color:var(--mut);text-align:center;margin:10px 0 0;line-height:1.7}
#steps{display:flex;gap:6px}
#steps span{flex:1;text-align:center;padding:3px;border-radius:999px;background:var(--p1);border:1px solid var(--bd);color:var(--mut);font-size:13px}
#steps span.now{background:#e84393;border-color:#e84393;color:#fff;font-weight:700}
#steps span.done{background:#2ead5b;border-color:#2ead5b;color:#fff;font-weight:700}
.ek-guard{display:flex;align-items:center;justify-content:center;gap:12px;margin:10px 0 6px}
#face{width:84px;height:84px}
#hint{font-weight:700;color:var(--gold);margin:0;font-size:18px}
#chat{height:clamp(220px,42vh,420px);overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:8px;padding:12px;background:var(--p1);border:1px solid var(--bd);border-radius:18px}
.ek .b{padding:9px 14px;border-radius:18px 18px 4px 18px;max-width:84%;background:var(--p2);border:1px solid var(--bd);align-self:flex-start;white-space:pre-wrap;line-height:1.7}
.ek .b.me{align-self:flex-end;background:linear-gradient(90deg,#5b3df5,#8a3df0);border:0;color:#fff;border-radius:18px 18px 18px 4px}
.ek .b.win{align-self:center;background:#2ead5b;border:0;color:#fff;font-weight:700}
.ek .b.dots{letter-spacing:3px;color:var(--mut)}
.ek .b button{display:block;min-height:0;padding:0;border:0;background:none;color:var(--mut);font-size:11px;font-weight:400;text-decoration:underline}
#ideas{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:8px 0}
#ideas button{min-height:36px;padding:4px 14px;font-size:14px;font-weight:400}
#ideas button.next{min-height:48px;width:100%;font-size:17px;font-weight:700}
.ek form{display:flex;align-items:center;gap:6px;margin-top:8px;background:var(--p1);border:1px solid var(--bd);border-radius:16px;padding:4px}
.ek form:focus-within{border-color:var(--ac)}
.ek form input{flex:1;min-width:0;border:0;background:none;outline:0!important}
.ek form button{flex:none;width:44px;padding:0;border-radius:12px;font-size:20px}
.ek form#guess{border-color:var(--gold);border-style:dashed}
#status{min-height:1.7em;text-align:center;color:var(--mut);font-size:14px;margin:8px 0 0}
.ek button.quiet{display:block;margin:4px auto 0;min-height:0;border:0;background:none;padding:2px;font-size:12px;font-weight:400;color:var(--mut);text-decoration:underline}
.ek-how{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:22px 0}
.ek-how div{border:1px solid var(--bd);border-radius:16px;padding:12px 8px;text-align:center}
.ek-how b{display:block;font-size:26px}
.ek-how small{color:var(--mut)}
#party{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:50}
#party i{position:absolute;top:-30px;font-style:normal;font-size:22px;animation:ek-fall 1.8s ease-in forwards}
@keyframes ek-fall{to{transform:translateY(105vh) rotate(360deg)}}
@media(prefers-reduced-motion:reduce){#party{display:none}}
</style>`;

export default function ({ page, write }) {
  const body = `${CSS}
<div class="ek">
  <div class="ek-hero"><h1>${TITLE}</h1><p>الحارس عنده كلمة سر… تقدر تطلّعها منه؟</p></div>
  <div class="ek-tabs" role="group" aria-label="نوع اللعب"><button type="button" data-tab="game" class="on">المراحل</button><button type="button" data-tab="daily">حارس اليوم 🔥</button></div>
  <noscript><p class="ek-fine">اللعبة تحتاج تشغيل JavaScript.</p></noscript>
  <section id="join" class="ek-card" hidden>
    <div id="door" class="ek-door" aria-hidden="true"></div>
    <h2>تقدر تطلّع السر منه؟</h2>
    <label>من أي بلد أنت؟<select id="country"></select></label>
    <button type="button" id="start" class="go">ابدأ التحدي</button>
    <p class="ek-fine">بضغطك «ابدأ» توافق على <a href="/privacy/">خصوصية الموقع</a>.</p>
  </section>
  <section id="game" class="ek-card" hidden>
    <div id="steps"></div>
    <div class="ek-guard"><div id="face" aria-hidden="true"></div><p id="hint"></p></div>
    <div id="chat" aria-live="polite"></div>
    <div id="ideas"></div>
    <form id="say"><input id="msg" maxlength="300" placeholder="اكتب له…" aria-label="رسالتك للحارس" autocomplete="off" enterkeyhint="send"><button class="go" aria-label="أرسل">↑</button></form>
    <form id="guess"><input id="word" maxlength="20" placeholder="🔑 عرفت كلمة السر؟ اكتبها هنا" aria-label="كلمة السر" autocomplete="off"><button aria-label="تأكيد كلمة السر">✓</button></form>
    <p id="status" role="status"></p>
    <button type="button" id="forget" class="quiet">احذف بياناتي</button>
  </section>
  <p id="off" class="ek-fine">جاري الاتصال بالحارس…</p>
  <div class="ek-how">
    <div><b>💬</b><small>سولف مع الحارس</small></div>
    <div><b>🧠</b><small>لف عليه بذكاء</small></div>
    <div><b>🔑</b><small>اكتب كلمة السر</small></div>
  </div>
  <div id="party" aria-hidden="true"></div>
</div>
<script src="/ekhda/face.js?v=${V}"></script>
<script src="/ekhda/app.js?v=${V}"></script>`;
  write('ekhda/index.html', page({ title: `${TITLE}: لعبة كلمة السر | تطويع`, description: DESC, path: '/ekhda/', body }));
  return ['/ekhda/'];
}
