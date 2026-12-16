// صفحة تعريف إنجليزية وحدة بالموقع.
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
const CSS = `<style>
.back{display:none}
.en{direction:ltr;text-align:center;max-width:860px;margin:0 auto;padding:6px 0 10px}
.en-hero{position:relative;overflow:hidden;background:#0d0820;color:#fff;border-radius:34px;padding:clamp(48px,11vw,110px) 18px;box-shadow:0 40px 80px -36px #7c4dff}
.en-hero:before{content:"";position:absolute;inset:-60%;background:conic-gradient(#7c4dff,#e84393,#f76b15,#f4b400,#2ead5b,#2b7fff,#7c4dff);filter:blur(70px);opacity:.6;animation:en-spin 14s linear infinite}
.en-hero:after{content:"";position:absolute;inset:4px;border-radius:30px;background:rgba(13,8,32,.62)}
.en-in{position:relative;z-index:1}
.en .en-word{display:block;width:100%;height:auto;margin:0 auto;overflow:visible}
.en-word text{font-family:inherit;font-size:190px;font-weight:700;direction:rtl;filter:url(#en-bend)}
@media(prefers-reduced-motion:reduce){.en-word text{filter:none}}
.en .en-name{font-size:clamp(16px,4vw,24px);letter-spacing:.55em;text-indent:.55em;margin:0 0 34px;font-weight:700;text-transform:uppercase;opacity:.85}
.en h1{font-size:clamp(34px,9vw,70px);line-height:1.12;margin:0 0 22px;color:#fff;font-weight:900}
.en h1 span{display:block;background:linear-gradient(90deg,#ffd166,#ff6fae,#b794ff);-webkit-background-clip:text;background-clip:text;color:transparent}
.en .en-sub{font-size:clamp(18px,4vw,24px);line-height:1.6;margin:0 auto;max-width:540px;opacity:.95}
.en-go{display:inline-block;margin-top:36px;background:linear-gradient(90deg,#f76b15,#e84393,#7c4dff);color:#fff;font-weight:800;font-size:22px;border-radius:999px;padding:17px 46px;text-decoration:none;box-shadow:0 18px 40px -14px #e84393;animation:en-pulse 2.4s ease-in-out infinite}
.en-three{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:18px 0 0}
.en-three b{display:block;border:1px solid var(--bd);border-radius:20px;background:var(--p2);padding:18px 6px;font-size:clamp(15px,3.4vw,20px)}
@keyframes en-spin{to{transform:rotate(360deg)}}
@keyframes en-pulse{50%{transform:scale(1.06)}}
@media(prefers-reduced-motion:reduce){.en-hero:before,.en-go{animation:none}}
</style>`;

export default function ({ page, write }) {
  const body = `${CSS}
<div class="en" lang="en" dir="ltr">
  <div class="en-hero"><div class="en-in">
    <svg class="en-word" viewBox="0 0 700 320" role="img" aria-label="تطويع">
      <defs>
        <linearGradient id="en-ink" x1="1" x2="0"><stop offset="0" stop-color="#f4b400"/><stop offset=".3" stop-color="#f76b15"/><stop offset=".55" stop-color="#e84393"/><stop offset=".8" stop-color="#a78bfa"/><stop offset="1" stop-color="#38bdf8"/></linearGradient>
        <filter id="en-bend" x="-30%" y="-60%" width="160%" height="220%">
          <feTurbulence type="fractalNoise" baseFrequency="0.008 0.022" numOctaves="2" seed="7" result="wild"/>
          <feDisplacementMap in="SourceGraphic" in2="wild" xChannelSelector="R" yChannelSelector="G" scale="0">
            <animate attributeName="scale" dur="7s" repeatCount="indefinite" values="170;170;0;0;170" keyTimes="0;0.08;0.42;0.92;1" calcMode="spline" keySplines="0 0 1 1;.2 .8 .2 1;0 0 1 1;.6 0 .8 .2"/>
          </feDisplacementMap>
        </filter>
      </defs>
      <text x="350" y="205" text-anchor="middle" fill="url(#en-ink)">تطويع</text>
    </svg>
    <p class="en-name">Tatweea</p>
    <h1>AI learned English first.<span>Now it learns us.</span></h1>
    <p class="en-sub">The Arabic home of artificial intelligence. Born in Saudi Arabia, built for every Arab, and free.</p>
    <a class="en-go" href="/" lang="ar" dir="rtl">ادخل تطويع ←</a>
  </div></div>
  <div class="en-three"><b>Our language</b><b>Our dialects</b><b>Our tools</b></div>
</div>`;
  write('en/index.html', page({ title: 'Tatweea: we make AI speak Arabic', description: 'Tatweea is a free Arabic home for people who build with artificial intelligence. Made in Saudi Arabia, for every Arab.', path: '/en/', body }).replace('content="ar_AR"', 'content="en_US"'));
  return ['/en/'];
}
