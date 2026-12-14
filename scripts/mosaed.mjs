// صفحة «جرب المساعد السعودي».
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
import { assetVersion } from './asset-version.mjs';

const V = assetVersion('mosaed');
const TITLE = 'المساعد السعودي';
const PLACES = [['rest', '🍔', 'مطعم'], ['cafe', '☕', 'كوفي'], ['shop', '🛍️', 'متجر'], ['clinic', '🏥', 'عيادة'], ['salon', '💈', 'حلاق'], ['chalet', '🏕️', 'شاليه'], ['laundry', '🧺', 'مغسلة'], ['chat', '💬', 'سوالف']];
const DESC = 'تبي بوت يرد بالسعودي لمتجرك أو مطعمك أو عيادتك؟ اختر نوع محلك وجرّبه الآن، مجاناً وبدون تسجيل.';

const CSS = `<style>
.ms [hidden]{display:none!important}
.ms{max-width:560px;margin:0 auto}
.ms h1{text-align:center;margin:14px 0 4px}
.ms .lead{text-align:center}
.ms button,.ms input{font:inherit;color:var(--tx);background:var(--p1);border:1px solid var(--bd);border-radius:999px;padding:8px 18px;min-height:44px}
.ms button{cursor:pointer;font-weight:700}
.ms button:disabled{opacity:.5}
.ms-pick{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:14px 0}
.ms .ms-pick button{border-radius:18px;padding:10px 4px;background:var(--p2);line-height:1.5}
.ms-pick b{display:block;font-size:26px}
.ms-where{text-align:center;font-weight:700;margin:8px 0}
#box{scroll-margin-top:80px}
.ms .ms-pick button.on{background:var(--ac);border-color:var(--ac);color:var(--acink)}
#chat{height:clamp(260px,48vh,460px);overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:8px;padding:12px;background:var(--p2);border:1px solid var(--bd);border-radius:18px}
.ms .b{padding:9px 14px;border-radius:18px 18px 4px 18px;max-width:84%;background:var(--p1);border:1px solid var(--bd);align-self:flex-start;white-space:pre-wrap;line-height:1.7}
.ms .b.me{align-self:flex-end;background:var(--ac);border-color:var(--ac);color:var(--acink);border-radius:18px 18px 18px 4px}
.ms form{display:flex;gap:6px;margin-top:8px}
.ms form input{flex:1;min-width:0}
.ms button.quiet{display:block;margin:6px auto 0;border:0;background:none;min-height:36px;font-weight:400;color:var(--mut);text-decoration:underline}
.ms-fine{font-size:13px;color:var(--mut);text-align:center;line-height:1.8}
</style>`;

export default function ({ page, write }) {
  const body = `${CSS}
<div class="ms">
  <h1>تبي موظف سعودي ذكي لمحلك؟</h1>
  <p class="lead">لمتجرك، لمطعمك، لعيادتك… اختر محلك وكلّمه كأنك زبون.</p>
  <noscript><p class="ms-fine">المحادثة تحتاج تشغيل JavaScript.</p></noscript>
  <div id="pick" class="ms-pick" role="group" aria-label="نوع المحل" hidden>${PLACES.map(([k, i, n]) => `<button type="button" data-kind="${k}" aria-pressed="false"><b>${i}</b>${n}</button>`).join('')}</div>
  <section id="box" hidden>
    <p id="where" class="ms-where"></p>
    <div id="chat" aria-live="polite"></div>
    <form id="say"><input id="msg" maxlength="300" placeholder="اكتب له…" aria-label="رسالتك" autocomplete="off" enterkeyhint="send"><button>أرسل</button></form>
    <button type="button" id="again" class="quiet">ابدأ من جديد</button>
  </section>
  <p class="ms-fine">تجربة: المحل والأسعار والطلبات وهمية، فلا تكتب اسمك الحقيقي ولا عنوانك. رسالتك تُرسل لنموذج ذكاء في Cloudflare عشان يرد، وما نحفظها. <a href="/privacy/">الخصوصية</a></p>
</div>
<script src="/mosaed/app.js?v=${V}"></script>`;
  write('mosaed/index.html', page({ title: 'تبي بوت لمتجرك أو مطعمك؟ جرّبه بالسعودي | تطويع', description: DESC, path: '/mosaed/', body }));
  return ['/mosaed/'];
}
