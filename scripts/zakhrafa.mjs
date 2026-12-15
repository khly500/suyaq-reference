// صفحة «زخرفة الأسماء». تُستدعى من build-site.mjs
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
import fs from 'node:fs';
import path from 'node:path';

const CSS = `<style>
.zk{max-width:640px}
.zk label{display:block;font-size:14px;color:var(--mut);margin:14px 0 6px}
.zk input{width:100%;box-sizing:border-box;font:inherit;font-size:21px;background:var(--p1);color:var(--tx);border:1px solid var(--bd);border-radius:14px;padding:14px}
.zk-list{display:grid;gap:8px;margin-top:12px}
.zk-list button{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:58px;font:inherit;font-size:23px;line-height:2;text-align:start;background:var(--p1);color:var(--tx);border:1px solid var(--bd);border-radius:14px;padding:6px 16px;cursor:pointer}
.zk-list bdi{overflow-wrap:anywhere;min-width:0}
.zk-list small{font-size:13px;color:var(--mut);white-space:nowrap}
</style>`;

export default function ({ page, write, ROOT, SITE, NAME }) {
  const core = fs.readFileSync(path.join(ROOT, 'scripts', 'zakhrafa-core.cjs'), 'utf8').replace(/\r\n/g, '\n');
  const url = '/tools/name-decoration/';
  const title = 'زخرفة الأسماء والنصوص بالعربي والإنجليزي';
  const description = 'اكتب اسمك وخذ أشكالاً مزخرفة كثيرة بالعربي والإنجليزي، انسخها للانستقرام وتيك توك والألعاب.';
  write('tools/name-decoration/index.html', page({
    title: `${title} | ${NAME}`, description, path: url,
    ld: [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: title, description, url: SITE + url, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Web', offers: { '@type': 'Offer', price: '0', priceCurrency: 'SAR' } }],
    body: `${CSS}<div class="crumb"><a href="/">${NAME}</a> / <a href="/tools/">الأدوات</a> / زخرفة الأسماء</div><h1>${title}</h1><p class="lead">اكتب اسمك، واضغط الشكل اللي يعجبك وينتسخ.</p>
<div class="zk" data-zk><label for="zk">الاسم أو النص</label><input id="zk" type="text" maxlength="40" dir="auto" autocomplete="off" placeholder="تطويع"><p class="lead" data-msg role="status"></p><div class="zk-list"></div></div>
<noscript><p class="lead">هذه الأداة تحتاج تفعيل جافاسكربت.</p></noscript>
<h2>ملاحظات</h2><ul class="l"><li>اكتب بالإنجليزي تطلع لك أشكال أكثر.</li><li>بعض التطبيقات والألعاب لا تقبل كل الرموز، فجرّب شكلاً ثانياً.</li></ul><p class="lead"><a href="/tools/">أدوات أخرى</a></p><script>${core}</script>`,
  }));
  return [url];
}
