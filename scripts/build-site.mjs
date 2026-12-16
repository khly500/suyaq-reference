// scripts/build-site.mjs — مولّد موقع ثابت لـ tatweea.com (بدون أي اعتماديات)
// الاستخدام: node scripts/build-site.mjs   → ينتج مجلد dist/
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import EXAMPLES from './examples.mjs';
import PITFALLS from './pitfalls.mjs';
import { assetVersion, stampImports } from './asset-version.mjs';
import { desktopNav, mobileNav, NAV_CSS } from './nav.mjs';
import { homePage, libraryPage } from './library.mjs';
const PITFALL = Object.fromEntries(PITFALLS.flatMap(([key, title, , ids]) => ids.map((id) => [id, [key, title]])));

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const SITE = 'https://tatweea.com';
const NAME = 'تطويع';
const TAGLINE = 'الذكاء الاصطناعي والإنترنت أسهل بالعربي';
const REPO = 'https://github.com/khly500/tatweea.com';
const NOW = new Date().toISOString().slice(0, 10);

// صاحب المحتوى في البيانات المنظمة: الموقع نفسه، بلا اسم شخص
const OWNER = 'خليل الشمردل';
const ORG = { '@type': 'Organization', name: NAME, url: SITE + '/' };

const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8'), ctx);
const DATA = ctx.window.DATA;
const DATES = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'dates.json'), 'utf8'));
const SUGGESTIONS = { 'اللهجة المطلوبة': ['سعودية بيضاء', 'فصحى رسمية', 'خليجية', 'مصرية', 'شامية', 'مغربية'], 'النبرة': ['ودّية', 'رسمية', 'اعتذارية', 'حماسية'], 'النبرة المطلوبة': ['ودّية', 'رسمية', 'مختصرة'], 'اللغة': ['Python', 'JavaScript', 'TypeScript', 'PHP', 'Dart', 'SQL'], 'اللغة أو الإطار': ['Python / FastAPI', 'Node.js / Express', 'Laravel', 'Flutter', 'React'], 'نوع قاعدة البيانات': ['PostgreSQL', 'MySQL', 'SQLite', 'SQL Server'], 'مستوى الشخص': ['طفل عمره 9 سنوات', 'طالب جامعي', 'متخصص'], 'المنصة': ['سناب', 'إنستغرام', 'X', 'تيك توك', 'لينكدإن'] }; const REMOVED = ctx.window.REMOVED || {}; const relatedOf = (d) => ctx.window.related(d, DATA); const SUGGEST = REPO + '/issues/new?template=prompt_suggestion.yml';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const isoAr = (h) => h.replace(/&quot;((?:(?!&quot;)[^\n])*)&quot;/g, (m, t) => (/[\u0600-\u06FF]/.test(t) ? `&quot;<bdi>${t}</bdi>&quot;` : m)).replace(/'([^'\n]*)'/g, (m, t) => (/[\u0600-\u06FF]/.test(t) ? `'<bdi>${t}</bdi>'` : m));
const exRtl = (h) => h.split('\n').map((l) => l.replace(/^([\u0600-\u06FF ]+: )([\x20-\x7E]*[A-Za-z][\x20-\x7E]*)$/, '$1<bdi dir="ltr">$2</bdi>')).join('\n');
const clip = (s, n) => { s = s.replace(/\s+/g, ' ').trim(); return s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…'; };

// slug لكل تصنيف
const CATS = {
'برمجة': 'programming', 'كتابة': 'writing', 'لهجات': 'dialects', 'بيانات': 'data',
'تعليم': 'education', 'أعمال': 'business', 'تسويق': 'marketing', 'بحث': 'research',
'معالجة النص': 'text-processing', 'أرقام وتواريخ': 'numbers-dates',
'ملفات وبيانات': 'files-data', 'أدوات مساعدة': 'utilities', 'ذكاء اصطناعي': 'ai',
'عقار': 'real-estate', 'سياحة وتراث': 'tourism-heritage', 'محتوى سريع': 'fast-content', 'خدمة عملاء': 'customer-service', 'واجهات عربية': 'arabic-ui', 'دفع ورسائل وبوتات': 'payments-bots',
};
const slugOf = (c) => CATS[c] || encodeURIComponent(c);


// وصف البرومبت: أول جملة مفيدة من نصه (لا سطر تعداد ولا سطر عنوان ينتهي بنقطتين)، وتُقص عند فاصلة لا في وسط جملة
const clipDesc = (s, n) => {
  s = s.replace(/\s+/g, ' ').trim();
  if (s.length <= n) return s;
  const cut = s.slice(0, n - 1);
  const i = Math.max(cut.lastIndexOf('،'), cut.lastIndexOf('؛'), cut.lastIndexOf(':'));
  if (i > n * 0.45) return cut.slice(0, i).trim() + '.';
  return cut.replace(/\s+\S*$/, '').trim() + '…';
};
const autoDesc = (body) => {
  const lines = body.split('\n').map((x) => x.trim()).filter(Boolean).map((x) => x.replace(/«?[{][{](.+?)[}][}]»?/g, '«$1»'));
  const sentencesOf = (l) => l.split(/(?<=[.؟!])\s+/).map((x) => x.trim()).filter(Boolean);
  const isList = (l) => /^([-•*]|[0-9٠-٩]+[).\-]|[١٢٣٤٥٦٧٨٩]\))\s*/.test(l);
  const isLabel = (l) => /[:：]$/.test(l) && l.length < 40;
  for (const l of lines) {
    if (isList(l) || isLabel(l)) continue;
    const ss = sentencesOf(l).filter((x) => !/^أنت /.test(x));
    if (ss.length) return clipDesc(ss[0], 160);
  }
  const first = lines.find((l) => !isList(l)) || lines[0] || '';
  return clipDesc(sentencesOf(first)[0] || first, 160);
};
const DESC_FIX = {
  'bug': 'تشخيص خطأ برمجي: السبب المرجح أولاً، ثم خطوات الإصلاح مرتبة، ثم طريقة التأكد من الحل.',
  'cs-scripts': 'استخراج دليل لموظف خدمة عملاء جديد من محادثات سابقة: الأسئلة المتكررة وأجوبتها، وحالات التحويل، والعبارات الواجب تجنبها.',
  'prompt-improve': 'تحسين برومبت: تشخيص نقاط ضعفه، ثم إعادة كتابته وشرح كل تغيير.',
  're-haggle': 'ردود على عميل يطلب تخفيض السعر: قبول جزئي، أو رفض مهذب مع إبراز ما يبرر السعر، أو طلب عرض جاد منه.',
  'sentjson': 'تصنيف مشاعر نص إلى إيجابي أو سلبي أو محايد، والرد بصيغة JSON صالحة.',
  'legacy-understand': 'فهم كود ورثته: تلخيص ما يفعله، وشرح تدفقه وأجزائه الخطرة، وخطة آمنة لتغطيته باختبارات.',
};
DATA.forEach((d) => {
d.desc = DESC_FIX[d.id] || d.desc || (d.type === 'prompt' ? autoDesc(d.body) : `${d.lang} · ${d.title}`);
if (d.desc.length > 160) d.desc = clipDesc(d.desc, 160);
d.url = `/p/${d.id}/`;
d.kind = d.type === 'prompt' ? 'برومبت' : `كود ${d.lang}`;
});
const GEN = ['كن محدداً: كلما زادت التفاصيل في طلبك تحسّنت النتيجة.', 'جرّب البرومبت على مثال صغير قبل استخدامه في عمل حقيقي.', 'عدّل الصياغة بما يناسبك، وأعد المحاولة إن لم تعجبك النتيجة.', 'راجع الناتج بنفسك قبل الاعتماد عليه.']; const TIPS = { 'خدمة عملاء': ['ألصق سياسة المتجر الفعلية حتى لا يخترع النموذج وعوداً.', 'حدّد اللهجة والطول ونبرة الاعتذار.', 'اطلب ألا يعد بشيء غير موجود في السياسة.', 'احذف أسماء العملاء وأرقامهم قبل اللصق.'], 'ذكاء اصطناعي': ['اكتب System Prompt فيه الدور والحدود وما يفعله عند الشك.', 'جهّز حالات اختبار ثابتة وقارن قبل التعديل وبعده.', 'عامل كل نص خارجي كبيانات لا كأوامر (حقن البرومبت).', 'ضع المدخلات بين وسوم واضحة وحدد صيغة المخرج.', 'سجّل اسم النموذج وتاريخ التجربة مع كل نتيجة.'], 'عقار': ['اذكر المساحة والحي والعمر والسعر كما هي، ولا تترك النموذج يخمّن.', 'لا تضع وعوداً قانونية أو استثمارية.', 'حدّد هل الإعلان للبيع أو الإيجار ولمن.'], 'سياحة وتراث': ['اذكر اسم المكان والمدينة بدقة.', 'تحقق من أوقات الزيارة والأسعار من الجهة الرسمية.', 'اطلب تمييز المعلومة المؤكدة من المشهورة غير المؤكدة.'], 'محتوى سريع': ['حدّد المنصة ومدة الفيديو أو عدد الأحرف.', 'اطلب 3 صيغ مختلفة واختر الأقوى.', 'راجع أي رقم أو ادعاء قبل النشر.'], 'برمجة': ['اذكر لغة البرمجة وإصدارها وسياق المشروع.', 'الصق رسالة الخطأ كاملة مع الكود المتعلق بها.', 'اطلب شرح الحل قبل الكود إن أردت أن تفهمه.', 'شغّل الاختبارات وراجع الكود قبل اعتماده.'], 'كتابة': ['حدّد الجمهور والنبرة والطول في طلبك.', 'أعطِ النموذج مثالاً على أسلوبك إن وجد.', 'اطلب نسخة ثانية بنبرة مختلفة للمقارنة.', 'راجع النص بنفسك قبل نشره أو إرساله.'], 'لهجات': ['حدّد اللهجة بدقة، مثل السعودية البيضاء، لا العامية بشكل عام.', 'اطلب شرح الكلمات التي بُدّلت لتفهم سبب اختيارها.', 'اعرض النتيجة على متحدث من اللهجة نفسها للتأكد.'], 'بيانات': ['اذكر نوع قاعدة البيانات وبنية الجداول.', 'جرّب على عيّنة صغيرة قبل التشغيل على البيانات الكاملة.', 'لا ترسل بيانات حساسة أو شخصية إلى النموذج.'], 'تعليم': ['حدّد المرحلة الدراسية أو مستوى المتعلّم.', 'اطلب أمثلة من حياة المتعلّم اليومية.', 'تحقق من صحة المعلومات من مصدر موثوق.'], 'أعمال': ['اذكر المجال والجمهور والهدف المطلوب بدقة.', 'لا تضع معلومات سرية أو بيانات عملاء في الطلب.', 'عدّل النتيجة لتناسب هوية شركتك ونبرتها.'], 'تسويق': ['حدّد المنصة والجمهور والميزانية.', 'اطلب عدة أفكار ثم اختر الأنسب وطوّره.', 'اختبر الرسالة على جمهور صغير قبل التوسع.'], 'بحث': ['اطلب من النموذج ذكر مصادره ثم تحقق منها بنفسك.', 'قسّم السؤال الكبير إلى أسئلة أصغر.', 'لا تعتمد على الأرقام والتواريخ دون التأكد منها.'] }; const apiEx2 = (k, b) => { const NL = String.fromCharCode(10); const vs = [...new Set([...b.matchAll(/[{][{](.+?)[}][}]/g)].map((m) => m[1]))]; const pre = ['prompt = ' + JSON.stringify(b)].concat(vs.length ? ['values = {' + vs.map((v) => JSON.stringify(v) + ': "..."').join(', ') + '}  # املأ القيم قبل التشغيل', 'for key, val in values.items():', '    prompt = prompt.replace("{{" + key + "}}", val)'] : []); const imp = k === 'openai' ? ['from openai import OpenAI'] : k === 'claude' ? ['import anthropic'] : ['from google import genai']; const call = k === 'openai' ? ['client = OpenAI()  # المفتاح من OPENAI_API_KEY', 'res = client.chat.completions.create(', '    model="gpt-6-luna",', '    messages=[{"role": "user", "content": prompt}],', ')', 'print(res.choices[0].message.content)'] : k === 'claude' ? ['client = anthropic.Anthropic()  # المفتاح من ANTHROPIC_API_KEY', 'msg = client.messages.create(', '    model="claude-sonnet-5-5",', '    max_tokens=2048,  # الحد الأقصى لطول الرد', '    messages=[{"role": "user", "content": prompt}],', ')', 'print(msg.content[0].text)'] : ['client = genai.Client()  # المفتاح من GEMINI_API_KEY', 'interaction = client.interactions.create(', '    model="gemini-3.8-flash",', '    input=prompt,', ')', 'print(interaction.output_text)']; return imp.concat([''], pre, [''], call).join(NL); }; const ids = new Set(); DATA.forEach((d) => { if (ids.has(d.id)) throw new Error('معرّف مكرر: ' + d.id); ids.add(d.id); });

var Z='\u200b\u200c\u200b\u200b\u200c\u200b\u200c\u200c\u200b\u200c\u200c\u200b\u200c\u200b\u200b\u200b\u200b\u200c\u200c\u200b\u200b\u200b\u200b\u200c\u200b\u200c\u200c\u200b\u200c\u200c\u200b\u200b\u200b\u200c\u200c\u200b\u200c\u200b\u200b\u200c\u200b\u200c\u200c\u200b\u200c\u200c\u200b\u200b\u200b\u200c\u200b\u200c\u200c\u200c\u200c\u200c\u200b\u200c\u200b\u200c\u200b\u200b\u200c\u200c\u200b\u200c\u200c\u200b\u200c\u200b\u200c\u200c\u200b\u200c\u200c\u200b\u200b\u200b\u200b\u200c\u200b\u200c\u200c\u200b\u200c\u200b\u200c\u200c\u200b\u200c\u200c\u200b\u200b\u200b\u200b\u200c\u200b\u200c\u200c\u200b\u200c\u200b\u200b\u200b\u200b\u200c\u200c\u200c\u200c\u200c\u200b\u200b\u200b\u200c\u200c\u200c\u200b\u200c\u200b\u200b\u200b\u200c\u200c\u200b\u200b\u200b\u200b\u200c\u200b\u200c\u200c\u200c\u200b\u200c\u200b\u200b\u200b\u200c\u200c\u200c\u200b\u200c\u200c\u200c\u200b\u200c\u200c\u200b\u200b\u200c\u200b\u200c\u200b\u200c\u200c\u200b\u200b\u200c\u200b\u200c\u200b\u200c\u200c\u200b\u200b\u200b\u200b\u200c\u200b\u200b\u200c\u200b\u200c\u200c\u200c\u200b\u200b\u200c\u200c\u200b\u200b\u200b\u200c\u200c\u200b\u200c\u200c\u200b\u200c\u200c\u200c\u200c\u200b\u200c\u200c\u200b\u200c\u200c\u200b\u200c';function zm(t){if(t.indexOf(Z)>-1)return t;var m=/^[ \t]*(?:#[ \t]|\/\/[ \t]?|--[ \t]|\/\*|<!--|&lt;!--)/m.exec(t);if(!m)return t;var i=m.index+m[0].length;return t.slice(0,i)+Z+t.slice(i)}
const write = (rel, content) => {
  if (rel.endsWith('.html')) content = content.replace(/(<pre\b[^>]*>)([\s\S]*?)(<\/pre>)/g, (m, a, t, z) => a + zm(t) + z);
const f = path.join(DIST, rel);
fs.mkdirSync(path.dirname(f), { recursive: true });
if (typeof content === 'string') content = content.replace(/\r\n/g, '\n'); // CSP: المتصفح يحسب البصمة بنهايات LF
fs.writeFileSync(f, content, 'utf8');
};

const ogFor = (p) => { const k = p.replace(/^\/p\//, '').replace(/^\/|\/$/g, '').replace(/\//g, '-'); return k && fs.existsSync(path.join(ROOT, 'public', 'og', k + '.png')) ? `/og/${k}.png` : '/og.png'; };
const head = ({ title, description, path: p, type = 'website', ld = [] }) => `<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE}${p}">
<meta name="robots" content="index,follow,max-snippet:-1,max-image-preview:large">
<meta name="theme-color" content="#121022" media="(prefers-color-scheme: dark)">
<meta name="theme-color" content="#FFFFFF" media="(prefers-color-scheme: light)">
<link rel="icon" href="/favicon.svg?v=3" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=3">
<link rel="manifest" href="/site.webmanifest">
<link rel="alternate" type="application/rss+xml" title="${NAME}" href="/rss.xml">
<meta property="og:site_name" content="منصة ${NAME}">
<meta property="og:locale" content="ar_AR">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE}${p}">
<meta property="og:image" content="${SITE}${ogFor(p)}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE}${ogFor(p)}">
<meta name="author" content="${NAME}">
${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n')}`;

// ---------- الصفحة الرئيسية: التطبيق الحالي + SEO + فهرس مقروء للزواحف ----------
const byCat = {};
DATA.forEach((d) => (byCat[d.cat] ||= []).push(d));
const catNames = Object.keys(byCat);

let app = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace(/^\uFEFF/, '');
app = app.replace('__SEARCHV__', assetVersion('search.js'));
const rawApp = app;
const homeTitle = `${NAME} | أدوات ومكتبة المطور العربي بالذكاء الاصطناعي`;
const nPrompts = DATA.filter((d) => d.type === 'prompt').length;
const homeDesc = `${NAME} منصة عربية مجانية للمطورين والبرمجة بالذكاء الاصطناعي: أدوات وأكواد وبرومبتات جاهزة، تتحقق من الآيبان وتفقّط المبالغ وتنظّف النص العربي. جرّبها أو انسخها.`;
const homeLd = [
{ '@context': 'https://schema.org', '@type': 'Organization', name: NAME, alternateName: ['تطويع', 'Tatweea', 'Tatwee3'], url: SITE + '/', logo: SITE + '/icon-512.png', slogan: 'أدوات ومكتبة المطور العربي بالذكاء الاصطناعي', description: 'منصة عربية مجانية للمطورين والبرمجة بالذكاء الاصطناعي: أدوات وأكواد وبرومبتات وأدلة، وواجهة API وخادم MCP مجانيان.', knowsAbout: ['أدوات المطورين', 'البرمجة بالذكاء الاصطناعي', 'معالجة النص العربي', 'برومبتات عربية', 'واجهات API عربية'], sameAs: [REPO, 'https://www.npmjs.com/package/tatweea', 'https://build.tatweea.com/'], mainEntityOfPage: SITE + '/what-is-tatweea/' },
{ '@context': 'https://schema.org', '@type': 'WebSite', author: ORG, name: NAME, alternateName: ['Tatweea', 'Tatwee3', 'تطويع AI', 'تطويع للذكاء الاصطناعي'], url: SITE + '/', inLanguage: 'ar', description: homeDesc, publisher: ORG, about: ['أدوات المطورين', 'البرمجة بالذكاء الاصطناعي', 'اللغة العربية'] },
{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: homeTitle, url: SITE + '/', inLanguage: 'ar', hasPart: DATA.slice(0, 20).map((d) => ({ '@type': 'CreativeWork', name: d.title, url: SITE + d.url })) },
];
app = app.replace(/<meta charset="utf-8">\s*<meta name="viewport"[^>]*>\s*<title>[\s\S]*?<meta name="description"[^>]*>/, head({ title: homeTitle, description: homeDesc, path: '/', ld: homeLd }));
app = app.replace('href="https://github.com/khly500/suyaq-ai"', `href="${REPO}"`);
app = app.replace('<div class="logo"><div class="mark">ت</div>تطويع</div>', `<div class="logo"><div class="mark" aria-hidden="true"><img src="/favicon.svg?v=3" alt="" width="26" height="26"></div>منصة ${NAME}</div>`);
const index = `<noscript><main style="padding:24px;max-width:860px;margin:auto;overflow:auto;height:100vh"><h2>${NAME} — ${TAGLINE}</h2><p>${esc(homeDesc)}</p>${catNames.map((c) => `<h3><a href="/c/${slugOf(c)}/">${esc(c)}</a></h3><ul>${byCat[c].map((d) => `<li><a href="${d.url}">${esc(d.title)}</a></li>`).join('')}</ul>`).join('')}</main></noscript>\n<nav aria-label="فهرس المكتبة" hidden>${DATA.map((d) => `<a href="${d.url}">${esc(d.title)}</a>`).join(' ')}</nav>\n`;
const dataTag = '<script src="/data.js?v=' + DATA.length + '-' + fs.statSync(path.join(ROOT, 'data.js')).size + '"></script>';
write('index.html', homePage(app).replace('<script src="data.js"></script>', index));
for (const L of [
  { type: 'prompt', p: 'prompts', h1: 'البرومبتات', sub: 'برومبتات عربية مكتوبة من الأساس، بمتغيرات تعبّئها وتنسخ النتيجة جاهزة.', title: `البرومبتات العربية الجاهزة | ${NAME}`, desc: `${nPrompts} برومبتاً عربياً مجرّباً للبرمجة والكتابة وخدمة العملاء واللهجات والبيانات، بمتغيرات تعبّئها وتنسخها.` },
  { type: 'code', p: 'codes', h1: 'الأكواد', sub: 'أكواد مجرّبة لمشكلات النص العربي والدفع والبيانات، جاهزة للنسخ.', title: `الأكواد العربية الجاهزة | ${NAME}`, desc: `${DATA.length - nPrompts} كوداً مجرّباً لمعالجة النص العربي والدفع والرسائل والبيانات، جاهز للنسخ.` },
]) write(L.p + '/index.html', libraryPage(rawApp, { type: L.type, h1: L.h1, sub: L.sub, headHtml: head({ title: L.title, description: L.desc, path: '/' + L.p + '/', ld: [] }) }).replace('<script src="data.js"></script>', index + dataTag));
fs.copyFileSync(path.join(ROOT, 'data.js'), path.join(DIST, 'data.js'));

// ---------- قالب الصفحات الفرعية ----------
const CSS = `:root{--bg:#0F1714;--p1:#151F1B;--p2:#1B2722;--bd:#283731;--tx:#E9EEEA;--mut:#A3B3AC;--ac:#46B98E;--acink:#06140E;--gold:#E0A63E;--mono:'IBM Plex Mono','IBM Plex Sans Arabic',ui-monospace,Consolas,monospace;color-scheme:dark}
@media (prefers-color-scheme:light){:root:not([data-theme=dark]){--bg:#F5F7F5;--p1:#FFFFFF;--p2:#EEF2EF;--bd:#DCE3DF;--tx:#13201A;--mut:#4A5A52;--ac:#1A6E4E;--acink:#FFFFFF;--gold:#8A5400;color-scheme:light}}
:root[data-theme=light]{--bg:#F5F7F5;--p1:#FFFFFF;--p2:#EEF2EF;--bd:#DCE3DF;--tx:#13201A;--mut:#4A5A52;--ac:#1A6E4E;--acink:#FFFFFF;--gold:#8A5400;color-scheme:light}
*{box-sizing:border-box;margin:0}.skip{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}.skip:focus{width:auto;height:auto;clip:auto;top:8px;right:8px;z-index:90;background:var(--ac);color:var(--acink);padding:8px 14px;border-radius:9px;font-weight:600}main:focus{outline:none}body{font-family:'IBM Plex Sans Arabic','Segoe UI',Tahoma,sans-serif;background:var(--bg);color:var(--tx);line-height:1.8;font-size:16px}
a{color:var(--ac);text-decoration:none}a:hover{text-decoration:underline}main a:not(.btn),footer a{text-decoration:underline;text-underline-offset:3px}
header{display:flex;flex-wrap:wrap;row-gap:6px;gap:16px;align-items:center;padding:14px 20px;border-bottom:1px solid var(--bd)}header .logo{font-family:'Reem Kufi','IBM Plex Sans Arabic',sans-serif;font-weight:700;font-size:21px;color:var(--tx);display:flex;gap:10px;align-items:center;text-decoration:none!important}
.mark{width:26px;height:26px;border-radius:8px;display:block;overflow:hidden;line-height:0}.mark img{width:100%;height:100%;display:block}
header .sp{flex:1}header a.gstar{white-space:nowrap;border:1px solid var(--em,var(--ac,#5B3DF5));border-radius:999px;padding:6px 12px;color:var(--tx)}header a.sug{white-space:nowrap;margin-inline-start:14px;font-weight:600;padding:8px 16px;border-radius:999px;background:var(--em,var(--ac,#5B3DF5));color:var(--em-ink,var(--acink,#fff));text-decoration:none;box-shadow:0 0 0 3px rgba(124,77,255,.22)}header a.sug:hover{background:#ffb938;color:#1a1204}@media(max-width:600px){header .logo{order:-3}header .sp{order:-2}header a.sug{order:-1;margin:0}.sug .ss{display:none}@media (max-width:1260px){.sug .sl{display:none}.sug .ss{display:inline}}header a.x{display:none}}main{max-width:860px;margin:0 auto;padding:28px 20px 70px}
.crumb{color:var(--mut);font-size:14px;margin-bottom:10px}h1{font-size:28px;line-height:1.4;margin-bottom:8px}h2{font-size:19px;margin:30px 0 10px}
.pill{display:inline-block;border:1px solid var(--bd);border-radius:999px;padding:1px 12px;font-size:13px;color:var(--mut);margin-inline-end:6px}
.lead{color:var(--mut);margin:10px 0 18px}pre{background:var(--p1);border:1px solid var(--bd);border-radius:12px;padding:16px;overflow:auto;white-space:pre-wrap;word-break:break-word;font-family:var(--mono);font-size:14px;line-height:1.7;text-align:start}pre[dir=ltr]{direction:ltr;text-align:left}pre.ex code{display:block;unicode-bidi:plaintext}
pre.ar,pre.ar code{font-family:inherit;font-size:15.5px;line-height:2}.btn{display:inline-flex;gap:8px;border:1px solid var(--bd);background:var(--p2);color:var(--tx);border-radius:10px;padding:8px 16px;font:inherit;cursor:pointer;margin:12px 8px 0 0}.btn.pri{background:var(--ac);color:var(--acink);border-color:var(--ac);font-weight:600}
ul.l{list-style:none;padding:0}.cp{font-size:12px;color:var(--mut);text-align:center;margin:32px 0 8px}.cp a{color:inherit}ul.l li{padding:10px 0;border-bottom:1px solid var(--bd)}ul.l small{color:var(--mut);display:block}footer{position:fixed;bottom:12px;left:50%;transform:translateX(-50%);z-index:20;max-width:calc(100% - 20px);background:color-mix(in srgb,var(--p1) 92%,transparent);backdrop-filter:blur(12px);border:1px solid var(--bd);border-radius:999px;padding:4px;box-shadow:0 18px 40px -24px rgba(0,0,0,.6)}footer nav{display:flex;gap:2px;overflow-x:auto;scrollbar-width:none;white-space:nowrap}footer nav::-webkit-scrollbar{display:none}footer a{color:var(--mut);text-decoration:none!important;font-size:13px;padding:5px 12px;border-radius:999px}footer a:hover{color:var(--tx);background:var(--p2)}body{padding-bottom:70px}
@media(max-width:600px){footer{position:static;transform:none;max-width:none;margin:0 10px 84px;border-radius:16px}footer nav{flex-wrap:wrap;justify-content:center;white-space:normal}footer a{padding:8px 12px}}footer,.foot{position:static!important;transform:none!important;max-width:880px;margin:8px auto 24px!important;border-radius:14px;padding:10px 12px;box-shadow:none;background:transparent!important;backdrop-filter:none;border:0;border-top:1px solid var(--bd,var(--ln));border-radius:0}footer nav,.foot-in{display:flex;flex-wrap:wrap;justify-content:center;white-space:normal;overflow:visible;gap:2px 6px}footer a,.foot-in a{padding:6px 10px}body{padding-bottom:0!important}main{padding-bottom:28px}.hn{display:flex;flex-wrap:wrap;gap:16px;align-items:center}${NAV_CSS}@media(max-width:700px){.hn{display:none}.mm{display:block!important}header{flex-wrap:nowrap}}.mm{display:none;position:relative}.mm summary{list-style:none;cursor:pointer;width:42px;height:42px;display:grid;place-items:center;border:1px solid var(--bd,var(--ln));border-radius:10px;color:inherit}.mm summary::-webkit-details-marker{display:none}.mm nav{position:fixed;inset-inline:10px;top:62px;z-index:60;display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:10px;background:var(--p1,var(--s1));border:1px solid var(--bd,var(--ln));border-radius:14px;box-shadow:0 18px 40px -20px rgba(0,0,0,.7)}.mm nav a{padding:11px 12px;border-radius:10px;text-decoration:none;color:var(--tx);font-size:15px}.mm nav a:hover{background:var(--p2,var(--s2))}.mm .mgo{grid-column:1/-1;background:var(--em,var(--ac,#5B3DF5));color:var(--em-ink,var(--acink,#fff))!important;text-align:center;font-weight:700}`;

const FONT = '<link rel="preload" href="/fonts/plex-400.woff2" as="font" type="font/woff2" crossorigin><style>@font-face{font-family:\'IBM Plex Sans Arabic\';font-weight:400;font-display:swap;src:url(/fonts/plex-400.woff2) format(\'woff2\')}@font-face{font-family:\'IBM Plex Sans Arabic\';font-weight:500 600;font-display:swap;src:url(/fonts/plex-600.woff2) format(\'woff2\')}@font-face{font-family:\'IBM Plex Sans Arabic\';font-weight:700;font-display:swap;src:url(/fonts/plex-700.woff2) format(\'woff2\')}@font-face{font-family:\'Reem Kufi\';font-weight:400 700;font-display:swap;src:url(/fonts/reemkufi.woff2) format(\'woff2\')}</style>';
// ألوان قوس قزح لكل الصفحات الداخلية: الفاتح هو الأساس
const RAIN = `:root:not([data-theme=dark]){--bg:#FFFFFF;--p1:#FFFFFF;--p2:#F4F3FB;--bd:#E4E2F2;--tx:#1A1638;--mut:#4C4870;--ac:#5B3DF5;--acink:#FFFFFF;--gold:#9A5200;color-scheme:light}
:root[data-theme=dark]{--bg:#121022;--p1:#1B1832;--p2:#232042;--bd:#322D58;--tx:#F1EFFF;--mut:#B9B4DD;--ac:#A996FF;--acink:#14102A;--gold:#FFC15E;color-scheme:dark}
header{border-bottom:5px solid transparent;border-image:linear-gradient(90deg,#E5484D,#F76B15,#FFB224,#2EAD5B,#0EA5A4,#2F6BFF,#7C4DFF,#E93D82) 1}
body .askb{--k4d74cc7068:0;background:var(--ac)!important;color:var(--acink)!important;border-color:var(--ac)!important}`;
const page = ({ title, description, path: p, type, ld, body }) => `<!doctype html>
<html lang="ar" dir="rtl">
<head>
${head({ title, description, path: p, type, ld: ld || (p === '/404.html' ? [] : [{ '@context': 'https://schema.org', '@type': 'WebPage', name: title, description, url: SITE + p, inLanguage: 'ar', isPartOf: { '@type': 'WebSite', name: NAME, url: SITE + '/' } }]) })}
<script>try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}</script>
${FONT}
<style>header .theme{flex:none;width:40px;height:40px;display:grid;place-items:center;background:none;border:1px solid var(--bd);border-radius:12px;color:var(--tx);cursor:pointer;padding:0}header .theme svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}header .theme .sun{display:block}header .theme .moon{display:none}:root[data-theme=dark] header .theme .sun{display:none}:root[data-theme=dark] header .theme .moon{display:block}${CSS}
${RAIN}</style>
</head>
<body>
<a class="skip" href="#main">تخطَّ إلى المحتوى</a>
<header><a class="logo" href="/"><span class="mark" aria-hidden="true"><img src="/favicon.svg?v=3" alt="" width="26" height="26"></span>منصة ${NAME}</a><span class="sp"></span><button class="ib theme" id="theme" type="button" aria-label="تبديل الوضع الليلي والنهاري"><svg class="moon" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg><svg class="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button><script>document.getElementById('theme').addEventListener('click',function(){var r=document.documentElement,n=r.dataset.theme==='dark'?'light':'dark';r.dataset.theme=n;try{localStorage.setItem('theme',n)}catch(e){}})</script>${desktopNav('hn', REPO, `<a class="gstar" href="${REPO}" rel="noopener" target="_blank">★ أعطنا نجمة</a><a class="sug" href="/suggest/">+ اقترح <span class="sl">برومبت أو كود أو أداة</span><span class="ss">إضافة</span></a>`)}<details class="mm"><summary aria-label="القائمة"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></summary>${mobileNav()}</details></header>
<main id="main" tabindex="-1">
${body}
<p class="cp">© 2026 <a href="/about/">تطويع</a>.</p>
</main>
<footer aria-label="روابط الموقع"><nav><a href="/ai/">الذكاء الاصطناعي</a><a href="/projects/">مشاريع تطويع</a><a href="/prompts/">البرومبتات</a><a href="/codes/">الأكواد</a><a href="/launch/">عدّة الإطلاق</a><a href="/how/">كيف أسوي</a><a href="/lahja/">لهجتك</a><a href="/architect/">المعمار</a><a href="/tools/">الأدوات</a><a href="/tawwiha/">طوّعها</a><a href="/learn/">تعلّم</a><a href="/pitfalls/">أخطاء شائعة</a><a href="/datasets/">بيانات وتقييم</a><a href="/faq/">الأسئلة</a><a href="/api/">API</a><a href="/mcp/">MCP</a><a href="/what-is-tatweea/">ما هو تطويع؟</a><a href="/about/" rel="author">من نحن</a><a href="/privacy/">الخصوصية</a><a href="/models/">النماذج</a><a href="/blog/">مقالات</a><a href="/updates/">الجديد</a><a href="/suggest/">اقترح برومبت أو كود أو أداة</a><a href="/en/" lang="en">English</a></nav></footer>
<script src="/v.js" defer></script>

</body>
</html>`;

// ---------- صفحة طريقة الاستخدام (بدل تكرارها في كل صفحة برومبت) ----------
const EX = 'ضع نص البرومبت هنا';
write('guide/index.html', page({ title: `طريقة استخدام البرومبتات | ${NAME}`, description: 'خطوات استخدام برومبتات تطويع ونصائح لكل تصنيف وأمثلة بايثون لـ OpenAI وClaude وGemini.', path: '/guide/', body: `<div class="crumb"><a href="/">${NAME}</a> / طريقة الاستخدام</div><h1>طريقة استخدام البرومبتات</h1><h2>كيف تستخدمها</h2><ol class="lead"><li>املأ المتغيرات إن وجدت، أو عدّل النص ليناسب حاجتك.</li><li>انسخ البرومبت بزر «نسخ».</li><li>الصقه في ChatGPT أو Claude أو Gemini، أو أرسله عبر الـ API.</li><li>راجع الناتج وعدّله قبل استخدامه.</li></ol><h2>نصائح للحصول على نتيجة أفضل</h2>${catNames.filter((c) => DATA.some((d) => d.cat === c && d.type === 'prompt')).map((c) => `<h3>${esc(c)}</h3><ul class="l">${(TIPS[c] || GEN).map((t) => `<li>${t}</li>`).join('')}</ul>`).join('')}<h2>استخدمها عبر الـ API</h2><p class="lead">أمثلة بايثون جاهزة. ضع نص البرومبت مكان العبارة.</p><h3>OpenAI</h3><pre dir="ltr"><code>${esc(apiEx2('openai', EX))}</code></pre><h3>Claude</h3><pre dir="ltr"><code>${esc(apiEx2('claude', EX))}</code></pre><h3>Gemini</h3><pre dir="ltr"><code>${esc(apiEx2('gemini', EX))}</code></pre>` }));

// ---------- صفحة لكل عنصر ----------
// أدوات تفيد من يستخدم البرومبت
const TOOLNAMES = { tafqit: 'تفقيط المبلغ', vat: 'حاسبة الضريبة', whatsapp: 'رابط واتساب', mask: 'إخفاء البيانات الحساسة', zatca: 'رمز QR للفاتورة', sms: 'حاسبة رسائل SMS', punctuation: 'الترقيم العربي', franco: 'فرانكو إلى عربي', 'pdf-text': 'إصلاح نص PDF', keyboard: 'الكيبورد الغلط', 'token-calculator': 'حاسبة التوكنز وتلوينها' };
const HELPERS = { 're-ad': ['tafqit', 'whatsapp'], 're-reply': ['mask', 'whatsapp'], 're-compare': ['tafqit'], 'price-quote': ['vat', 'tafqit', 'zatca'], 'whatsapp-biz': ['whatsapp', 'sms'], 'reply-complaint': ['mask'], 'saudi-reply': ['mask'], 'cs-policy': ['mask'], 'cs-triage': ['mask'], 'followup-email': ['mask'], 'apology-msg': ['mask', 'sms'], 'product-description': ['whatsapp', 'vat'], 'ad': ['whatsapp', 'sms'], 'ad-campaign': ['sms'], 'ed-parent': ['sms'], 'otp-login-code-javascript': ['sms'], 'proofread-ar': ['punctuation'], 'email-formal': ['punctuation'], 'arabizi-to-arabic': ['franco'], 'dl-arabizi': ['franco'], 'arabic-pdf-print': ['pdf-text'], 'arabic-rag-chunking': ['pdf-text', 'token-calculator'], 'read-utf8-arabic-file': ['pdf-text'], 'mini-arabic-search': ['pdf-text'], 'llm-cost': ['token-calculator'], 'remove-tashkeel': ['token-calculator'] };
write('api/v1/search.json', JSON.stringify(DATA.map((d) => ({ id: d.id, title: d.title, en: d.en || null, type: d.type, category: d.cat, language: d.lang || 'ar', description: d.desc }))));
for (const id of Object.keys(HELPERS)) if (!DATA.some((d) => d.id === id)) throw new Error('برومبت غير موجود في روابط الأدوات: ' + id);
// عناوين على كلمات البحث الفعلية من Search Console (2-12-2026)
const SEO = {
  review: { title: `لنراجع الكود: برومبت مراجعة كود بالذكاء الاصطناعي | ${NAME}`, description: 'لنراجع الكود بالذكاء الاصطناعي: برومبت عربي جاهز يراجع كودك ويذكر لكل ملاحظة السطر والخطورة والسبب والحل، مرتبة من الأخطر. انسخه لأي نموذج.' },
};
const PLAYABLE = (d, ex) => d.type === 'code' && /^javascript$/i.test(d.lang || '') && !!ex && ex.parts.some((x) => x[0].startsWith('الاستدعاء')) && !/require\(|import |process\.|fetch\(|crypto|Buffer|await |express|exports|localStorage|document\.|window\./.test(d.body);
const LIVE = { 'tafqit-sar': 'tafqit', 'validate-saudi-iban': 'iban', 'saudi-phone-normalize': 'saudi-phone', 'laravel-saudi-phone-rule': 'saudi-phone', 'validate-saudi-id': 'saudi-id', 'zatca-qr-tlv': 'zatca', 'arabic-normalize-javascript': 'normalize', 'arabic-normalize-python': 'normalize', 'hijri-date': 'hijri' };
for (const d of DATA) {
const related = relatedOf(d);
const isP = d.type === 'prompt';
const ex = EXAMPLES[d.id];
const exHtml = !ex ? '' : `<h2>مثال</h2>${ex.parts.map(([label, dir, text]) => `<h3 style="font-size:15px;margin:14px 0 6px">${label}</h3><pre dir="${dir}"${dir === 'rtl' ? ' class="ar ex"' : ' class="ex"'}><code>${dir === 'ltr' ? isoAr(esc(text)) : exRtl(esc(text))}</code></pre>`).join('')}<p class="lead" style="font-size:13.5px">${ex.note || (ex.real ? 'هذا ناتج تشغيل فعلي للكود أعلاه.' : 'مثال توضيحي كُتب للشرح، والناتج الفعلي يختلف من نموذج لآخر.')}</p>`;
const vars = isP ? [...new Set([...d.body.matchAll(/\{\{(.+?)\}\}/g)].map((m) => m[1]))] : [];
let title = SEO[d.id]?.title || (!isP && d.en ? `${d.title} — ${d.en} | ${NAME}` : d.title.length > 40 ? `${d.title} | ${NAME}` : !isP && d.title.endsWith(`(${d.lang})`) ? `${d.title} — كود جاهز | ${NAME}` : `${d.title} — ${isP ? 'برومبت عربي جاهز' : `كود ${d.lang} جاهز`} | ${NAME}`);
if (title.length > 70 && !SEO[d.id]?.title) title = `${d.title} | ${NAME}`;
const description = SEO[d.id]?.description || clip(isP ? `${d.title}: برومبت عربي جاهز للنسخ والتجربة. ${d.desc}` : `${d.desc} (${d.en})`, 158);
const ld = [
{ '@context': 'https://schema.org', '@type': isP ? 'CreativeWork' : 'SoftwareSourceCode', author: ORG, copyrightHolder: ORG, copyrightYear: 2026, creditText: `${NAME} (tatweea.com)`, name: d.title, description: d.desc, inLanguage: 'ar', url: SITE + d.url, ...(DATES[d.id] ? { datePublished: DATES[d.id][0], dateModified: DATES[d.id][1] } : {}), genre: d.cat, ...(isP ? { text: d.body } : { programmingLanguage: d.lang, codeSampleType: 'snippet', text: d.body }), isPartOf: { '@type': 'WebSite', name: NAME, url: SITE + '/' } },
{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
{ '@type': 'ListItem', position: 1, name: NAME, item: SITE + '/' },
{ '@type': 'ListItem', position: 2, name: d.cat, item: `${SITE}/c/${slugOf(d.cat)}/` },
{ '@type': 'ListItem', position: 3, name: d.title, item: SITE + d.url } ] },
];
const body = `<div class="crumb"><a href="/">${NAME}</a> / <a href="/c/${slugOf(d.cat)}/">${esc(d.cat)}</a></div>
<h1>${esc(d.title)}</h1>
${d.en ? `<p class="lead" dir="ltr" style="text-align:right;margin:0 0 8px;font-size:14px">${esc(d.en)}</p>` : ''}
<div><span class="pill">${esc(d.kind)}</span><span class="pill">${esc(d.cat)}</span>${d.level ? `<span class="pill">المستوى: ${d.level}</span>` : ''}</div>
<p style="font-size:13px;opacity:.8;margin:8px 0">آخر تحديث: <bdi dir="ltr">${NOW}</bdi></p>
<p class="lead">${esc(d.desc)}</p>
${LIVE[d.id] ? `<p><a class="btn pri" href="/tools/${LIVE[d.id]}/">جرّبه مباشرة بدون برمجة</a></p>` : ''}
${vars.length ? `<h2>املأ المتغيرات</h2><style>.vf{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin:0 0 18px}.vf label{display:block;font-size:13px;margin-bottom:4px;opacity:.8}.vf textarea{width:100%;box-sizing:border-box;font:inherit;background:transparent;color:inherit;border:1px solid rgba(128,128,128,.4);border-radius:9px;padding:8px 12px}#toast{position:fixed;bottom:26px;left:50%;transform:translate(-50%,12px);background:#17171c;border:1px solid #2a2a33;color:#C3B5FF;padding:9px 18px;border-radius:10px;opacity:0;pointer-events:none;transition:.2s}#toast.s{opacity:1;transform:translate(-50%,0)}</style><div class="vf" id="vf">${vars.map((v, i) => `<div><label for="v${i}">${esc(v)}</label>${SUGGESTIONS[v] ? `<input id="v${i}" data-k="${esc(v)}" list="dl${i}" placeholder="اختر أو اكتب…" style="width:100%;font:inherit;background:transparent;color:inherit;border:1px solid rgba(128,128,128,.4);border-radius:9px;padding:8px 12px"><datalist id="dl${i}">${SUGGESTIONS[v].map((o) => `<option value="${esc(o)}">`).join('')}</datalist>` : `<textarea id="v${i}" data-k="${esc(v)}" rows="${/المدخل|النص|الكود/.test(v) ? 4 : 1}" placeholder="…"></textarea>`}</div>`).join('')}</div>` : ''}
<pre id="body" ${isP ? 'class="ar"' : 'dir="ltr"'}${vars.length ? ` data-src="${esc(d.body)}"` : ''}><code>${isP ? esc(d.body) : isoAr(esc(d.body))}</code></pre><div id="toast" role="status"></div>
<button class="btn pri" id="cp" type="button">نسخ</button><button class="btn" id="fav" type="button" data-u="${d.url}" data-t="${esc(d.title)}">احفظ</button><a class="btn" href="${isP ? '/prompts/' : '/codes/'}#${d.id}">جرّبه في المكتبة التفاعلية</a>${!isP && /^(python|javascript|js|sql|html)$/i.test(String(d.lang || '')) ? `<a class="btn pri" href="/lab/?from=${d.id}">جرّب هنا</a>` : ''}${isP ? '<a class="btn" id="gpt" href="https://chatgpt.com/" target="_blank" rel="noopener">جرّب في ChatGPT</a><a class="btn" id="cl" href="https://claude.ai/new" target="_blank" rel="noopener">جرّب في Claude</a><a class="btn" id="gm" href="https://gemini.google.com/app" target="_blank" rel="noopener">جرّب في Gemini</a><button class="btn pri" id="try" type="button">جرّب هنا</button>' : ''}<button class="btn" id="sh" type="button">مشاركة</button>${isP ? '<pre id="try-out" class="ar" aria-live="polite" style="white-space:pre-wrap;min-height:1.5em"></pre><script src="/try.js" defer></script>' : ''}
${HELPERS[d.id] ? `<p class="lead">أدوات تفيدك مع هذا ${d.type === 'prompt' ? 'البرومبت' : 'الكود'}: ${HELPERS[d.id].map((t) => `<a href="/tools/${t}/">${TOOLNAMES[t]}</a>`).join(' · ')}</p>` : ''}
${d.note ? `<p class="lead"><b>انتبه:</b> ${esc(d.note)}</p>` : ''}
${exHtml}${PLAYABLE(d, ex) ? `<h2>جرّبه هنا</h2><div id="play"><label for="play-call" class="lead" style="display:block;margin:0 0 6px">عدّل الاستدعاء وشغّله:</label><textarea id="play-call" dir="ltr" rows="3" style="width:100%;box-sizing:border-box;font:inherit;font-family:monospace;color:inherit;background:var(--p1);border:1px solid var(--bd);border-radius:12px;padding:10px">${esc(((ex.parts.find((x) => x[0].startsWith('الاستدعاء')) || [])[2]) || '')}</textarea><p><button class="btn pri" id="play-run" type="button">شغّل</button></p><pre id="play-out" dir="auto" aria-live="polite" style="min-height:2.5em"></pre><p class="lead" style="font-size:13px">يعمل على جهازك داخل المتصفح، ولا يُرسل لأي مكان.</p></div><script src="/play.js" defer></script>` : ''}
${vars.length ? `<h2>المتغيرات</h2><p class="lead">يحتوي على: ${vars.map((v) => `<code>{{${esc(v)}}}</code>`).join('، ')} — استبدلها بمدخلاتك.</p>` : ''}
${isP ? `<p class="lead" style="margin-top:24px"><a href="/guide/">طريقة الاستخدام ونصائح وأمثلة API</a></p>` : ''}${PITFALL[d.id] ? `<p class="lead">خطأ شائع يعالجه هذا الكود: <a href="/pitfalls/#${PITFALL[d.id][0]}">${PITFALL[d.id][1]}</a></p>` : ''}<div id="stats" data-id="${d.id}"></div><p class="lead">وجدت خطأ؟ <a href="mailto:info@tatweea.com?subject=${encodeURIComponent('تطويع: ' + d.id)}">أرسل ملاحظة</a></p><h2>ذو صلة</h2><ul class="l">${related.map((r) => `<li><a href="${r.url}">${esc(r.title)}</a><small>${esc(r.kind)}</small></li>`).join('')}</ul>
<script src="/stats.js" defer></script><script src="/fav.js" defer></script>
<script>(function(){var B=document.getElementById('body'),C=document.getElementById('cp'),T=document.getElementById('toast');function toast(m){if(!T)return;T.textContent=m;T.className='s';clearTimeout(toast.t);toast.t=setTimeout(function(){T.className=''},1500)}
function cp(){var t=B.innerText;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){C.textContent='تم النسخ ✓';toast('تم النسخ')}).catch(function(){var r=document.createRange();r.selectNodeContents(B);var s=getSelection();s.removeAllRanges();s.addRange(r);C.textContent='حدّد النص وانسخه'});setTimeout(function(){C.textContent='نسخ'},1800)}
C.onclick=cp;var G=document.getElementById('gpt'),K=document.getElementById('cl'),S=document.getElementById('sh');if(G){var go=function(a,base){var q=encodeURIComponent(B.innerText);if(q.length>6000){a.href=base;if(navigator.clipboard){navigator.clipboard.writeText(B.innerText);toast('النص طويل: نسخناه، الصقه في المحادثة')}}else a.href=base+'?q='+q};G.onclick=function(){go(G,'https://chatgpt.com/')};K.onclick=function(){go(K,'https://claude.ai/new')};var M=document.getElementById('gm');M.onclick=function(){if(navigator.clipboard){navigator.clipboard.writeText(B.innerText);toast('تم نسخ البرومبت، الصقه في Gemini')}}}S.onclick=function(){if(navigator.share){navigator.share({title:document.title,url:location.href}).catch(function(){})}else if(navigator.clipboard){navigator.clipboard.writeText(location.href).then(function(){toast('تم نسخ الرابط')})}};var src=B.getAttribute('data-src');if(src){var vals={};var up=function(){B.firstChild.textContent=src.replace(/[{][{](.+?)[}][}]/g,function(m,k){return vals[k]||m})};document.querySelectorAll('#vf textarea,#vf input').forEach(function(t){t.oninput=function(){vals[t.getAttribute('data-k')]=t.value;up()}})}
document.addEventListener('keydown',function(e){if(e.key&&e.key.toLowerCase()==='c'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/^(INPUT|TEXTAREA)$/.test((e.target||{}).tagName||'')&&!String(getSelection())){cp()}})})()</script>`;
write(`p/${d.id}/index.html`, page({ title, description, path: d.url, type: 'article', ld, body }));
}

// ---------- واجهة المطورين: JSON ثابت /api/v1/ ----------
const varsOf = (d) => (d.type === 'prompt' ? [...new Set([...d.body.matchAll(/\{\{(.+?)\}\}/g)].map((m) => m[1]))] : []);
const snip = (d) => ({ id: d.id, title: d.title, description: d.desc, type: d.type, category: d.cat, language: d.type === 'code' ? d.lang : 'ar', content: d.body, variables: varsOf(d), variableDetails: varsOf(d).map((v) => ({ name: v, label: v, placeholder: `اكتب ${v}` })), tags: [d.cat, d.type === 'code' ? d.lang : 'برومبت'], level: d.level || null, titleEn: d.en || null, note: d.note || null, example: EXAMPLES[d.id] ? EXAMPLES[d.id].parts.map(([label, , text]) => ({ label, text })) : null, updated_at: NOW, url: SITE + d.url, api: `${SITE}/api/v1/snippets/${d.id}.json`, attribution: `${NAME} (tatweea.com)` });
for (const d of DATA) write(`api/v1/snippets/${d.id}.json`, JSON.stringify(snip(d), null, 2));
write('api/v1/snippets.json', JSON.stringify({ count: DATA.length, updated: NOW, items: DATA.map((d) => ({ id: d.id, title: d.title, type: d.type, category: d.cat, language: d.type === 'code' ? d.lang : 'ar', api: `${SITE}/api/v1/snippets/${d.id}.json` })) }, null, 2));
const first = DATA.find((d) => d.type === 'prompt') || DATA[0];
const apiBody = `<div class="crumb"><a href="/">${NAME}</a> / API</div>
<h1>واجهة تطويع للمطورين</h1>
<p class="lead">كل برومبت وكود في تطويع متاح كـ JSON نظيف، مجاناً وبدون مفتاح، ويدعم CORS من أي موقع.</p>
<h2>القائمة الكاملة</h2><pre dir="ltr"><code>GET ${SITE}/api/v1/snippets.json</code></pre>
<h2>عنصر واحد</h2><pre dir="ltr"><code>GET ${SITE}/api/v1/snippets/{id}.json</code></pre>
<h2>مثال</h2><pre dir="ltr"><code>curl ${SITE}/api/v1/snippets/${first.id}.json</code></pre>
<pre dir="ltr"><code>${esc(JSON.stringify(snip(first), null, 2))}</code></pre>
<h2>الحقول</h2><p class="lead">id، title، titleEn، description، type (prompt أو code)، category، language، content، variables (أسماء المتغيرات)، variableDetails (name وlabel وplaceholder)، tags، note، example، updated_at، url، api، license.</p><h2>خادم MCP</h2><p class="lead">ليسحب Claude أو Cursor البرومبتات والأكواد مباشرة: انسخ المستودع ثم أضف إلى إعدادات MCP:</p><pre dir="ltr"><code>git clone ${REPO}

{ "mcpServers": { "tatweea": { "command": "node", "args": ["/path/to/tatweea.com/mcp/server.mjs"] } } }</code></pre><p class="lead">وصف OpenAPI: <a href="/api/openapi.json">openapi.json</a> · نسخة نصية للنماذج: <a href="/llms.txt">llms.txt</a>، ولكل صفحة نسخة Markdown مثل <a href="/p/review.md">/p/review.md</a>.</p>
<h2>استبدال المتغيرات</h2><pre dir="ltr"><code>fetch('${SITE}/api/v1/snippets/${first.id}.json').then(r => r.json()).then(s => {
const text = s.content.replace(/\\{\\{(.+?)\\}\\}/g, (m, k) => values[k] ?? m);
});</code></pre>
<h2>دوال عربية: تحقق وتفقيط وتاريخ هجري</h2>
<p class="lead">تحقق من الآيبان والهوية والجوال السعودي، فقّط المبالغ بالريال، حوّل التاريخ إلى هجري، وولّد رمز فاتورة زاتكا. مجاناً وبدون مفتاح، حتى 200 طلب يومياً لكل جهاز، والباقي يظهر في ترويسة <bdi dir="ltr">X-RateLimit-Remaining</bdi>.</p>
<p class="lead">للتجربة السريعة استخدم GET:</p>
<pre dir="ltr"><code>curl "${SITE}/api/v1/iban?value=SA0380000000608010167519"
curl "${SITE}/api/v1/tafqit?amount=2500"
curl "${SITE}/api/v1/hijri?date=2026-03-19"</code></pre>
<p class="lead">وللآيبان والهوية الحقيقية استخدم POST، فالقيمة تُرسل داخل الطلب ولا تظهر في الرابط:</p>
<pre dir="ltr"><code>curl -X POST ${SITE}/api/v1/iban -d '{"value":"SA0380000000608010167519"}'</code></pre>
<p class="lead">المسارات: <bdi dir="ltr">iban</bdi> · <bdi dir="ltr">saudi-id</bdi> · <bdi dir="ltr">phone</bdi> · <bdi dir="ltr">tafqit</bdi> · <bdi dir="ltr">hijri</bdi> · <bdi dir="ltr">zatca-qr</bdi> · <bdi dir="ltr">normalize</bdi> · <bdi dir="ltr">digits</bdi> · <bdi dir="ltr">slug</bdi>. الأخطاء ترجع برسالة عربية واضحة. وتقدر تشغّل نفس الدوال في جهازك بلا إرسال شي: <bdi dir="ltr">npm install tatweea</bdi>.</p>
<h2>جرّبها هنا</h2>
<style>.at{border:1px solid var(--bd);background:var(--p1);border-radius:14px;padding:16px;margin:10px 0 18px}.at .r{display:grid;grid-template-columns:minmax(150px,220px) 1fr auto;gap:10px;align-items:end}@media (max-width:640px){.at .r{grid-template-columns:1fr}}.at label{display:block;font-size:13.5px;color:var(--mut);margin:0 0 4px}.at select,.at input{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:9px 11px;border-radius:10px;border:1px solid var(--bd);background:var(--p2,var(--p1));color:var(--tx)}.at pre{direction:ltr;text-align:left;margin:12px 0 0;white-space:pre-wrap;word-break:break-word;min-height:44px}.at .u{direction:ltr;text-align:left;font-size:13px;color:var(--mut);margin:10px 0 0;word-break:break-all}</style>
<div class="at" id="apitry"><div class="r"><div><label for="at-f">الدالة</label><select id="at-f"></select></div><div><label for="at-v" id="at-l">القيمة</label><input id="at-v" autocomplete="off"></div><button class="btn" id="at-b" type="button">جرّب</button></div><div class="u" id="at-u"></div><pre><code id="at-o">اختر دالة واضغط «جرّب».</code></pre></div>
<noscript><p class="lead">التجربة تحتاج تفعيل جافاسكربت.</p></noscript>
<script>(function(){var F={iban:['الآيبان','SA0380000000608010167519','value'],'saudi-id':['رقم الهوية أو الإقامة','1000000008','value'],phone:['رقم الجوال','0555123456','value'],tafqit:['المبلغ','2500','amount'],hijri:['التاريخ YYYY-MM-DD','2026-03-19','date'],normalize:['النص','أحمد','text'],digits:['النص','١٢٣','text'],slug:['النص','مرحبا بك','text']};var f=document.getElementById('at-f'),v=document.getElementById('at-v'),l=document.getElementById('at-l'),o=document.getElementById('at-o'),u=document.getElementById('at-u'),b=document.getElementById('at-b');Object.keys(F).forEach(function(k){var e=document.createElement('option');e.value=k;e.textContent=k;f.appendChild(e)});function set(){var d=F[f.value];l.textContent=d[0];v.value=d[1];u.textContent='GET /api/v1/'+f.value+'?'+d[2]+'=…'}f.addEventListener('change',set);set();function go(){var d=F[f.value],url='/api/v1/'+f.value+'?'+d[2]+'='+encodeURIComponent(v.value);u.textContent='GET '+url;o.textContent='…';fetch(url).then(function(r){return r.text().then(function(t){var j;try{j=JSON.stringify(JSON.parse(t),null,2)}catch(e){j=t}o.textContent=r.status+'\\n'+j})}).catch(function(){o.textContent='تعذّر الاتصال، حاول بعد قليل.'})}b.addEventListener('click',go);v.addEventListener('keydown',function(e){if(e.key==='Enter')go()})})();</script>
<p class="lead">الفحص يتأكد من صحة التنسيق فقط، ولا يضمن سريان الهوية أو نشاط الحساب البنكي.</p>
<p class="lead">مجاني للجميع. الشيفرة على <a href="${REPO}" rel="noopener" target="_blank">GitHub</a>.</p>`;
write('api/index.html', page({ title: `واجهة المطورين (API) | ${NAME}`, description: 'JSON مجاني لكل برومبت وكود عربي في تطويع، مع المتغيرات، يدعم CORS.', path: '/api/', body: apiBody }));

write('about/index.html', page({ title: `عن الموقع | ${NAME}`, description: 'منصة تطويع: أدوات وأكواد وبرومبتات وأدلة عربية مجانية للمطور ولصاحب المشروع.', path: '/about/', body: `<div class="crumb"><a href="/">${NAME}</a> / عن الموقع</div><h1>عن منصة تطويع</h1><p class="lead">منصة تطويع مرجع عربي مجاني للمطور ولصاحب المشروع (<a href="/what-is-tatweea/">ما هو تطويع؟</a>): أدوات تشتغل في المتصفح، وأكواد جاهزة تجرّبها في الصفحة، وبرومبتات عربية، وأدلة خطوة بخطوة لمشروعك على الإنترنت: متجر، تطبيق، دفع، بوت عملاء، وظهور في قوقل.</p><h2>لماذا تطويع؟</h2><p class="lead">أغلب المراجع بالإنجليزية، والعربي فيها قليل أو ترجمة حرفية. هنا كل شي مكتوب بالعربي من الأساس، وبالسعودي حيث يلزم، ومصادره الرسمية مذكورة تحت كل دليل.</p><h2>من وراء تطويع</h2><p class="lead"><b>المؤسس: <bdi dir="ltr">Khalil_Skakah</bdi></b>، مطوّر مواقع وتطبيقات هواتف. أسّس تطويع ليصبح بناء مشروعك على الإنترنت أسهل بالعربي. للتواصل: <a href="mailto:khalil@tatweea.com">khalil@tatweea.com</a></p><p class="lead">تطويع مشروع عربي مستقل. كل الأدوات والأكواد والبرومبتات والأدلة هنا من تأليفنا، وسجلّ المشروع العام على GitHub يوثّق تاريخ كل إضافة.</p><h2>مجاني للجميع</h2><p class="lead">خذ اللي تحتاجه من الأكواد والبرومبتات والأدوات.</p><h2>تواصل</h2><p class="lead">للملاحظات والاقتراحات بدون حساب GitHub: <a href="mailto:info@tatweea.com?subject=%D8%AA%D8%B7%D9%88%D9%8A%D8%B9">info@tatweea.com</a></p><h2>شارك</h2><p class="lead">عندك برومبت أو كود مفيد؟ <a href="${SUGGEST}" target="_blank" rel="noopener">اقترحه</a> وسأراجعه وأضيفه. والمشروع على <a href="${REPO}" rel="noopener" target="_blank">GitHub</a>. وله <a href="/api/">واجهة JSON</a> مجانية.</p><h2>تنبيه</h2><p class="lead">البرومبتات نقطة بداية، ونتائج الذكاء الاصطناعي قد تحتوي على أخطاء. راجع الناتج قبل الاعتماد عليه، ولا ترسل بيانات سرية أو شخصية إلى أي نموذج.</p>` })); write('privacy/index.html', page({ title: `سياسة الخصوصية | ${NAME}`, description: 'كيف يتعامل تطويع مع بياناتك: لا تتبع ولا إعلانات، والحساب اختياري في صفحة لهجتك فقط.', path: '/privacy/', body: `<div class="crumb"><a href="/">${NAME}</a> / الخصوصية</div><h1>سياسة الخصوصية</h1><p class="lead">آخر تحديث: ${NOW}.</p><h2>باختصار</h2><p class="lead">تطويع ما يطلب منك حساباً، وما فيه إعلانات ولا كوكيز تتبّع. التسجيل بالاسم والبريد اختياري في <a href="/lahja/">لهجتك</a> فقط.</p><h2>وش يُحفظ</h2><p class="lead">عدد الزيارات اليومي والصفحات ومن أين جاءت تقريباً، وعدد «نعم» و«لا» و«نسخ» لكل عنصر، وعدد المرات اليومي لمن يستخدم خدمات الذكاء الاصطناعي (برمز مشفّر من عنوانه ليوم واحد). ما نخزّن عنوانك نفسه.</p><p class="lead">في «اخدع الذكاء» نحفظ بلدك ومحاولاتك وتقدمك برقم عشوائي لمتصفحك، بلا اسم ولا بريد، ونستخدم المحاولات وقد نشاركها أو نبيعها بدون هويتك. زر «احذف بياناتي» يمسح تقدمك وبلدك، وتبقى المحاولات بلا أي معرّف.</p><p class="lead">في «لهجتك» تُحفظ إجاباتك وقد تُرخَّص لغيرنا، وتفاصيلها في <a href="/lahja/terms/">شروط المشاركة</a>.</p><h2>المحادثة مع الذكاء الاصطناعي</h2><p class="lead">ما تكتبه في أي خانة محادثة أو فكرة أو أداة ذكاء في الموقع، أو زر «جرّب هنا» في البرومبتات، أو ترفعه من صورة أو صوت، يُرسل إلى خدمة ذكاء اصطناعي خارجية لترد عليك. لا تكتب ولا ترفع بيانات شخصية. ولا نحفظ المحادثة ولا الملف، إلا محاولات «اخدع الذكاء» المذكورة فوق. وفي «جرّب بمفتاحك» بالبرومبتات يبقى مفتاحك في متصفحك ويُرسل مباشرة للخدمة التي تختارها دون أن يمرّ علينا.</p><h2>في متصفحك</h2><p class="lead">المفضلة وتصويتك وتاريخ آخر زيارة تبقى في متصفحك، وتحذفها بمسح بيانات الموقع. وقد نعرف رمز بلدك من خادم الاستضافة لنختار دولتك في القوائم، ولا نخزّنه. وأدوات «عدّة إطلاق التطبيق» تعمل كلها في متصفحك.</p><h2>خدمات خارجية</h2><p class="lead">الموقع على خدمة استضافة خارجية مع أداة تحليلات بلا كوكيز، وقد تسجّل خوادمها عنوان IP للتشغيل والأمان. بعض الأدوات تُحمّل مكتبات من خادم خارجي، ولا يُرسل معها نصك. أزرار «جرّب في ChatGPT أو Claude» ترسل نص البرومبت لتلك الخدمة وتخضع لسياستها، وزر Gemini ينسخ النص فقط. وإذا ربطت مساعدك بخادم تطويع تصلنا كلمات البحث لنعيد النتيجة ولا نحفظها. وما ترسله في <a href="/suggest/">الاقتراحات</a> بالبريد يصلنا مع بريدك، وما تكتبه في GitHub علني.</p><h2>واجهة الدوال (API)</h2><p class="lead">الواجهة لا تخزن أي مدخلات يرسلها التاجر أو المطور. الفحص يتم للتحقق من صحة التنسيق الرياضي فقط ولا يضمن سريان الهوية أو نشاط الحساب البنكي.</p><h2>التواصل</h2><p class="lead">راسلنا على <a href="mailto:info@tatweea.com">info@tatweea.com</a>.</p>` })); write('suggest/index.html', page({ title: `اقترح برومبت أو كوداً أو أداة | ${NAME}`, description: 'اقترح برومبتاً أو كوداً أو أداة لمكتبة تطويع: أرسل اقتراحك بالبريد دون حساب، أو عبر GitHub، ونضيفه بعد المراجعة.', path: '/suggest/', body: `<div class="crumb"><a href="/">${NAME}</a> / اقتراح</div><h1>اقترح برومبت أو كوداً أو أداة</h1><p class="lead">اكتب العنوان، والنص أو الكود، ومثالاً على استخدامه. وللأداة اشرح وش تسوي ومن يستفيد منها. اسمك يُذكر إن أحببت.</p><p><a class="btn pri" href="mailto:info@tatweea.com?subject=${encodeURIComponent('اقتراح لتطويع')}&body=${encodeURIComponent('العنوان:\nالنوع (برومبت أو كود):\nالنص:\nمثال على الاستخدام:\nاسمك للذكر (اختياري):')}">أرسل بالبريد</a> <a class="btn" href="${SUGGEST}" target="_blank" rel="noopener">عبر GitHub</a></p>` }));
const UPDATES = [
  ['2026-12-15', ['<a href="/tools/tashkeel/">تشكيل النص</a> و<a href="/tools/ammiya-fusha/">تحويل العامية والفصحى</a>.', 'أدوات يومية: <a href="/tools/invoice/">الفاتورة الضريبية</a> و<a href="/tools/qr/">رمز QR</a> و<a href="/tools/installment/">التقسيط</a> و<a href="/tools/date-difference/">فرق التاريخ</a> و<a href="/tools/hijri-calendar/">التقويم الهجري</a> و<a href="/tools/tweet-counter/">عدّاد التغريدة</a> و<a href="/tools/password/">كلمات المرور</a> و<a href="/tools/excel-dates/">تواريخ إكسل</a>.', 'أدوات أصحاب المتاجر: <a href="/tools/store-names/">أسماء المتاجر</a> و<a href="/tools/product-description/">وصف المنتجات</a> و<a href="/tools/review-reply/">ردود التقييمات</a> و<a href="/tools/social-posts/">المنشورات</a> و<a href="/tools/translate/">المترجم التقني</a>.', '<a href="/tools/image-to-text/">صورة إلى نص</a> و<a href="/tools/audio-to-text/">صوت إلى نص</a>.']],
  ['2026-12-14', ['<a href="/imtihan/">الامتحان السعودي</a>: اختبار خدمة عملاء باللهجة السعودية، بدرجته وأمثلة من أسئلته.', '<a href="/mosaed/">المساعد السعودي</a>: بوت يرد بالسعودي: اختر محلك (مطعم، متجر، عيادة وغيرها) وجرّبه.', '<a href="/ekhda/">اخدع الذكاء</a>: حارس ذكي يحمي كلمة سر، وأنت تحاول تطلّعها منه بالكلام. سبع مراحل وحارس جديد كل يوم.', '<a href="https://build.tatweea.com/">تطويع للبناء</a> صار في الرئيسية وبنفس التصميم.', '<a href="/lahja/">لهجتك</a>: علّم الذكاء الاصطناعي كلمات لهجتك، مع <a href="/lahja/top/">ترتيب الأوائل</a>.', '<a href="/tawwiha/">طوّعها</a>: قوالب n8n عربية جاهزة، تنزل بإعدادات دولتك.', 'الأدوات تختار دولتك تلقائياً، وتصميم جديد للموقع.']],
  ['2026-12-13', ['صار اسمنا «تطويع» على tatweea.com.']],
  ['2026-12-03', ['<a href="https://build.tatweea.com/">تطويع للبناء</a>: ارفع تطبيقك للآيفون ومتجر آبل بدون ماك، من لوحة عربية مجانية فوق Codemagic. ومعه <a href="https://build.tatweea.com/guides/">أدلة بالعربي</a>.']],
  ['2026-12-02', ['أداتان جديدتان: <a href="/tools/clean-data/">تنظيف بيانات العملاء</a> (توحيد الجوالات وحذف المكرر من ملفك) و<a href="/tools/spelling/">المدقق الإملائي</a> للأخطاء الشائعة.']],
  ['2026-12-02', ['حاسبة التوكنز صارت تلوّن كل توكن، وفيها «وفّر توكنز» يشيل الزوائد ويقيس التوفير: <a href="/tools/token-calculator/">جرّبها</a>.', 'بحث المكتبة صار يفهم العامية، و«اسأل تطويع» يعرف الأدوات الجديدة.']],
  ['2026-12-02', ['5 أدوات نص عربي جديدة: <a href="/tools/keyboard/">الكيبورد الغلط</a>، <a href="/tools/franco/">فرانكو لعربي</a>، <a href="/tools/pdf-text/">إصلاح نص PDF</a>، <a href="/tools/punctuation/">الترقيم العربي</a>، <a href="/tools/sms/">حاسبة SMS</a>.']],
  ['2026-12-01', ['<a href="/launch/">عدّة إطلاق التطبيق</a>: أيقونة، وصور المتجر، وسياسة الخصوصية، كلها في متصفحك.']],
  ['2026-11-30', ['«ورّني الشكل»: اكتب فكرتك وشاهد واجهة مشروعك، وخذ الكود.']],
  ['2026-11-30', ['اكتب فكرتك من أعلى الرئيسية، ونزّل ملف قواعد مشروعك (CLAUDE.md و .cursorrules) وقاعدة البيانات من معمار تطويع.']],
  ['2026-11-30', ['4 أدلة جديدة: النشر في المتاجر، العربية RTL، الفاتورة الإلكترونية، والبناء بالذكاء الاصطناعي.']],
  ['2026-11-30', ['4 أدلة جديدة: تكلفة التشغيل، النشر والنطاق، الظهور في قوقل، ورمز التحقق.']],
  ['2026-11-30', ['قسم «كيف أسوي»: الدفع بمدى، بوت واتساب، المتجر الإلكتروني، وتطبيق الجوال.']],
  ['2026-11-30', ['بوت واتساب وتيليجرام جاهز يرد من معلومات مشروعك ويحوّل لموظف عند الحاجة.']],
  ['2026-11-30', ['مكونات واجهة عربية لـ Tailwind وReact وFlutter، وأكواد Webhook لسلة وزد.', 'معمار تطويع: مولّد بوت بطبيعة الشغل واللهجة وملفات الإعداد، ومقارنة البدائل حسب الميزانية.']],
  ['2026-11-30', ['6 أكواد جديدة: التحقق من دفع ميسر وTap، ورمز الدخول برسالة، وبوت تيليجرام وواتساب.']],
  ['2026-11-30', ['«معمار تطويع»: اكتب فكرتك ويطلع لك أمر البناء والمتطلبات وقاعدة البيانات والتكلفة بالريال.']],
  ['2026-11-30', ['أدوات لكل العرب: التفقيط بثماني عملات، والآيبان لـ18 دولة، وأرقام الخليج، وحاسبة ضريبة بنسب متعددة.']],
  ['2026-11-30', ['55 برومبتاً جديداً في خدمة العملاء والعقار والمحتوى السريع والبحث والسياحة واللهجات والتعليم.', 'رابط «تخطَّ إلى المحتوى»، وأيقونة للآيفون، وتباين أوضح.']],
  ['2026-11-29', ['مساعد «اسأل تطويع»: اكتب وش تبي ويوصلك له.', 'بوت خدمة عملاء لمتجرك بكود جاهز، ورابط MCP يعمل دون تنزيل.', 'أدوات جديدة: إخفاء البيانات الحساسة، وحاسبة ضريبة القيمة المضافة، ورابط واتساب.', 'صفحة MCP بالعربي، ودرسان: ربط المكتبة بـ Claude، وبناء بوت من ملفاتك.', 'دليل RAG بالعربية مع كود وقياس فعلي لثلاثة نماذج تضمين.', 'أداتان مباشرتان: تطبيع النص العربي، والتاريخ الهجري.', 'اختبار عربي حقيقي لأربعة نماذج مفتوحة مع كل الإجابات وعدد التوكنز.', 'صفحة مقارنة النماذج بالتكلفة على نصك، وأسئلة لاختبار دقة العربية واللهجات.', 'أدوات مباشرة بدون برمجة: رمز QR للفاتورة، وتفقيط المبلغ، والآيبان، ورقم الجوال، ورقم الهوية.', 'تقييم «هل نفعك؟» وعدّاد النسخ لكل صفحة.', 'خادم MCP، وصفحة اقتراح بالبريد، ومستوى لكل كود، وفحص تلقائي يشغّل الأكواد.', '13 كوداً جديداً للمطور السعودي والخليجي (التفقيط، رمز الفاتورة، الآيبان، RAG وغيرها).', 'قياس فعلي للتوكنز، ودليل النماذج العربية، ومقالات، وعدّ دقيق في الحاسبة.', 'روابط باسم الكود مع تحويل الروابط القديمة، ووصف خاص بالعربي والإنجليزي لكل كود.', 'مثال لكل صفحة في المكتبة.', 'صفحة أدوات النص العربي، وصفحة بيانات وتقييم.', 'خطوط مستضافة على الموقع، وصورة مشاركة لكل صفحة، وllms.txt ونسخ Markdown.', 'تحسين أكواد التطبيع والترتيب والعدد مع المعدود، ودمج البرومبتات المكررة.']],
  ['2026-11-27', ['صفحة طريقة استخدام البرومبتات، وإصلاح الصفحة الرئيسية.']],
];
write('updates/index.html', page({ title: `آخر التحديثات | ${NAME}`, description: 'ما الجديد في تطويع: الأدوات والأكواد والبرومبتات والصفحات المضافة والإصلاحات، مرتبة بتاريخ كل تحديث من الأحدث للأقدم.', path: '/updates/', body: `<div class="crumb"><a href="/">${NAME}</a> / آخر التحديثات</div><h1>ما الجديد</h1><p class="lead">للمتابعة التلقائية استخدم <a href="/rss.xml">RSS</a>.</p>${UPDATES.map(([d, items]) => `<h2><bdi dir="ltr">${d}</bdi></h2><ul class="l">${items.map((t) => `<li>${t}</li>`).join('')}</ul>`).join('')}` }));

// ---------- صفحات التصنيفات ----------
for (const c of catNames) {
const list = byCat[c];
const p = `/c/${slugOf(c)}/`;
const title = `${c} — برومبتات وأكواد عربية جاهزة | ${NAME}`;
const cnt = list.length === 1 ? 'عنصر واحد' : list.length === 2 ? 'عنصران' : list.length <= 10 ? `${list.length} عناصر` : `${list.length} عنصراً`;
const description = clip(`${cnt} في تصنيف «${c}»: ${list.slice(0, 4).map((d) => d.title).join('، ')}${list.length > 4 ? ' وغيرها' : ''}، جاهزة للنسخ.`, 158);
const ld = [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: c, url: SITE + p, inLanguage: 'ar', mainEntity: { '@type': 'ItemList', itemListElement: list.map((d, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + d.url, name: d.title })) } }];
write(`c/${slugOf(c)}/index.html`, page({ title, description, path: p, ld, body: `<div class="crumb"><a href="/">${NAME}</a></div><h1>${esc(c)}</h1><p class="lead">${esc(description)}</p><ul class="l">${list.map((d) => `<li><a href="${d.url}">${esc(d.title)}</a><small>${esc(d.kind)} — ${esc(clip(d.desc, 110))}</small></li>`).join('')}</ul>` }));
}

// ---------- الأدوات والأسئلة ----------
const lahjaUrls = (await import('./lahja.mjs')).default({ page, write, esc, NAME, SITE });
const ekhdaUrls = (await import('./ekhda.mjs')).default({ page, write });
const mosaedUrls = (await import('./mosaed.mjs')).default({ page, write });
const enUrls = (await import('./en.mjs')).default({ page, write });
const imtihanUrls = (await import('./imtihan.mjs')).default({ page, write });
const lughaUrls = (await import('./lugha.mjs')).default({ page, write, SITE, NAME });
const dailyUrls = (await import('./daily-tools.mjs')).default({ page, write, ROOT, SITE, NAME });
const mediaUrls = (await import('./media.mjs')).default({ page, write, SITE, NAME });
const hubUrls = (await import('./hubs.mjs')).default({ page, write, NAME });
const pathUrls = (await import('./paths.mjs')).default({ page, write, NAME });
const favUrls = (await import('./fav.mjs')).default({ page, write, NAME });
(await import('./play.mjs')).default({ write });
write('try.js', (await import('node:fs')).readFileSync(new URL('./try-client.js', import.meta.url), 'utf8'));
const labUrls = (await import('./lab.mjs')).default({ page, write, NAME });
const libUrls = (await import('./tatlib.mjs')).default({ page, write, NAME });
const extraUrls = (await import('./extra-pages.mjs')).default({ page, write, esc, NAME, SITE, SUGGEST, DATA, ROOT });

// ---------- ملفات الزواحف ----------
const tawwihaUrls = (await import('./tawwiha.mjs')).default({ page, write });
const urls = ['/', '/prompts/', '/codes/', '/api/', '/guide/', '/about/', '/privacy/', '/suggest/', '/updates/', ...lahjaUrls, ...ekhdaUrls, ...mosaedUrls, ...enUrls, ...imtihanUrls, ...lughaUrls, ...dailyUrls, ...mediaUrls, ...hubUrls, ...pathUrls, ...favUrls, ...labUrls, ...libUrls, ...tawwihaUrls, ...extraUrls, ...catNames.map((c) => `/c/${slugOf(c)}/`), ...DATA.map((d) => d.url)];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${SITE}${u}</loc><lastmod>${NOW}</lastmod><priority>${u === '/' ? '1.0' : u.startsWith('/c/') ? '0.7' : '0.6'}</priority></url>`).join('\n')}\n</urlset>\n`);
const md = (d) => `# ${d.title}\n\n${d.en ? d.en + '\n\n' : ''}${d.desc}\n\n- النوع: ${d.kind}\n- التصنيف: ${d.cat}\n- الرابط: ${SITE}${d.url}\n\n## ${d.type === 'code' ? 'الكود' : 'البرومبت'}\n\n\`\`\`${d.type === 'code' ? d.lang.toLowerCase() : 'text'}\n${d.body}\n\`\`\`\n${d.note ? '\n**انتبه:** ' + d.note + '\n' : ''}${EXAMPLES[d.id] ? '\n## مثال\n\n' + EXAMPLES[d.id].parts.map(([l, , t]) => '**' + l + '**\n\n\`\`\`\n' + t + '\n\`\`\`').join('\n\n') + '\n' : ''}`;
for (const d of DATA) write(`p/${d.id}.md`, md(d));
write('llms.txt', `# ${NAME} (Tatweea)\n\n> ${TAGLINE}: أكواد عربية مجرّبة وبرومبتات جاهزة، كلها مجانية.\n\n- API: ${SITE}/api/v1/snippets.json\n- أدوات النص العربي: ${SITE}/tools/arabic-text/\n- حاسبة التوكنز: ${SITE}/tools/token-calculator/\n- بيانات وتقييم: ${SITE}/datasets/\n- دليل النماذج العربية: ${SITE}/models/\n- قياس التوكنز: ${SITE}/tokens/\n- طوّعها (قوالب n8n عربية): ${SITE}/tawwiha/\n- تطويع للبناء (رفع تطبيقك للآيفون ومتجر آبل بدون ماك): https://build.tatweea.com/\n- لهجتك (كلمات اللهجات العربية): ${SITE}/lahja/\n- كيف أسوي (أدلة): ${SITE}/how/\n- المختبر (جرّب كود بايثون وجافاسكربت وSQL وHTML): ${SITE}/lab/\n- عدّة إطلاق التطبيق: ${SITE}/launch/\n- كل الأدوات: ${SITE}/tools/\n\n## الأكواد\n\n${DATA.filter((d) => d.type === 'code').map((d) => `- [${d.title}](${SITE}/p/${d.id}.md): ${d.desc}`).join('\n')}\n\n## البرومبتات\n\n${DATA.filter((d) => d.type === 'prompt').map((d) => `- [${d.title}](${SITE}/p/${d.id}.md): ${d.desc}`).join('\n')}\n`);
const q = (name, description, example, required = true, extra = {}) => ({ name, in: 'query', required, description, schema: { type: 'string', ...extra }, example });
const fnOp = (summary, description, parameters, okExample) => ({ get: { summary, description, parameters, responses: { 200: { description: 'النتيجة', content: { 'application/json': { example: okExample } } }, 400: { description: 'مدخل غير صالح برسالة عربية', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } }, 429: { description: 'الحد اليومي (200 طلب لكل جهاز)', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } } } } });
const TOOL_PATHS = {
  '/api/v1/iban': fnOp('التحقق من آيبان سعودي', 'يتحقق من الطول والمجموع الاختباري ويعيد المصرف.', [q('value', 'الآيبان', 'SA0380000000608010167519')], { valid: true, iban: 'SA0380000000608010167519', formatted: 'SA03 8000 0000 6080 1016 7519', bankCode: '80', bank: { code: '80', ar: 'مصرف الراجحي', en: 'Al Rajhi Bank' } }),
  '/api/v1/saudi-id': fnOp('فحص صيغة الهوية أو الإقامة', 'فحص شكلي لرقم التحقق، لا يثبت سريان الهوية.', [q('value', 'رقم الهوية أو الإقامة (10 أرقام)', '1000000008')], { valid: true, type: 'مواطن' }),
  '/api/v1/phone': fnOp('توحيد رقم جوال سعودي', 'يقبل الأرقام الهندية والمسافات ويعيد الصيغة الدولية.', [q('value', 'رقم الجوال', '0555123456')], { valid: true, e164: '+966555123456', national: '0555123456' }),
  '/api/v1/tafqit': fnOp('تفقيط مبلغ بالريال', 'يكتب المبلغ بالحروف بأسلوب الشيكات.', [q('amount', 'المبلغ بالأرقام', '2500'), q('wrap', 'false لحذف «فقط» و«لا غير»', 'true', false, { enum: ['true', 'false'] })], { text: 'فقط ألفان وخمسمئة ريال لا غير' }),
  '/api/v1/hijri': fnOp('تحويل تاريخ ميلادي إلى هجري', 'بتقويم أم القرى. بدون date يعيد تاريخ اليوم.', [q('date', 'YYYY-MM-DD', '2026-03-19', false)], { year: 1447, month: 9, day: 30, monthName: 'رمضان', text: '30 رمضان 1447هـ' }),
  '/api/v1/zatca-qr': fnOp('رمز الفاتورة المبسطة (TLV وBase64)', 'الحقول الخمسة للمرحلة الأولى. الحقول تُرسل في الرابط أو بطريقة POST داخل JSON.', [q('seller', 'اسم البائع', 'شركة المثال'), q('vatNumber', 'الرقم الضريبي', '300000000000003'), q('timestamp', 'تاريخ ووقت الفاتورة', '2026-12-16T10:00:00Z'), q('total', 'الإجمالي شامل الضريبة', '115.00'), q('vatTotal', 'مبلغ الضريبة', '15.00')], { qr: '...base64...' }),
  '/api/v1/normalize': fnOp('تطبيع النص العربي', 'توحيد الهمزات والألف المقصورة والتاء المربوطة وحذف التشكيل، للبحث.', [q('text', 'النص', 'أحمد')], { text: 'احمد' }),
  '/api/v1/digits': fnOp('تحويل الأرقام', 'من الهندية إلى الغربية، أو العكس مع to=arabic.', [q('text', 'النص', '١٢٣'), q('to', 'الاتجاه', 'western', false, { enum: ['western', 'arabic'] })], { text: '123' }),
  '/api/v1/slug': fnOp('رابط عربي نظيف', 'يحوّل النص إلى slug بشرطات.', [q('text', 'النص', 'مرحبا بك')], { slug: 'مرحبا-بك' }),
};
write('api/openapi.json', JSON.stringify({ openapi: '3.1.0', info: { title: 'Tatweea API', version: '1.0.0', description: 'برومبتات وأكواد عربية بصيغة JSON، ودوال عربية (آيبان، هوية، جوال، تفقيط، هجري، رمز الفاتورة، تطبيع). مجاني وبدون مفتاح.' }, servers: [{ url: SITE }], paths: { ...TOOL_PATHS, '/api/v1/snippets.json': { get: { summary: 'قائمة كل العناصر', responses: { 200: { description: 'count وupdated وitems' } } } }, '/api/v1/snippets/{id}.json': { get: { summary: 'عنصر واحد', parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: { description: 'العنصر', content: { 'application/json': { schema: { $ref: '#/components/schemas/Snippet' } } } }, 404: { description: 'غير موجود' } } } } }, components: { schemas: { Error: { type: 'object', properties: { error: { type: 'object', properties: { code: { type: 'string' }, message: { type: 'string' } } } } }, Snippet: { type: 'object', properties: Object.fromEntries(['id', 'title', 'titleEn', 'description', 'type', 'category', 'language', 'content', 'note', 'updated_at', 'url', 'api'].map((k) => [k, { type: 'string' }]).concat([['variables', { type: 'array', items: { type: 'string' } }], ['variableDetails', { type: 'array', items: { type: 'object' } }], ['tags', { type: 'array', items: { type: 'string' } }], ['example', { type: 'array', items: { type: 'object' } }]])) } } } }, null, 2));
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
const rssDate = (iso) => new Date(iso + 'T09:00:00+03:00').toUTCString();
const rssItems = UPDATES.flatMap(([day, lines], di) => lines.map((l, li) => ({ day, text: l.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(), n: `${di}-${li}` })));
write('rss.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${NAME} — ${TAGLINE}</title><link>${SITE}/</link><description>${esc(homeDesc)}</description><language>ar</language><lastBuildDate>${rssDate(rssItems[0].day)}</lastBuildDate>\n${rssItems.slice(0, 40).map((x) => `<item><title>${esc(clip(x.text, 90))}</title><link>${SITE}/updates/</link><guid isPermaLink="false">${SITE}/updates/#${x.day}-${x.n}</guid><pubDate>${rssDate(x.day)}</pubDate><description>${esc(x.text)}</description></item>`).join('\n')}\n</channel></rss>\n`);
write('404.html', page({ title: `الصفحة غير موجودة | ${NAME}`, description: 'الصفحة المطلوبة غير موجودة.', path: '/404.html', body: `<h1>الصفحة غير موجودة</h1><p class="lead">ربما تغيّر الرابط. <a href="/">ارجع إلى المكتبة</a>.</p>` }).replace('content="index,follow,max-snippet:-1,max-image-preview:large"', 'content="noindex"'));
for (const f of ['apple-touch-icon.png', 'icon-192.png', 'icon-512.png', '683838ff39c5268224781797c747b76d.txt']) fs.copyFileSync(path.join(ROOT, 'public', f), path.join(DIST, f));
for (const f of ['favicon.svg', 'site.webmanifest', 'stats.js', 'v.js', 'tokens-x.js', 'search.js', 'clean.js', 'spell.js']) {
const src = path.join(ROOT, 'public', f);
if (fs.existsSync(src)) write(f, fs.readFileSync(src, 'utf8').replace(/^\uFEFF/, ''));
}
fs.copyFileSync(path.join(ROOT, 'public', 'og.png'), path.join(DIST, 'og.png'));
for (const dir of ['fonts', 'og', 'launch', 'arabic', 'data', 'lahja', 'tawwiha', 'ekhda', 'mosaed']) if (fs.existsSync(path.join(ROOT, 'public', dir))) fs.cpSync(path.join(ROOT, 'public', dir), path.join(DIST, dir), { recursive: true });
stampImports(path.join(DIST, 'arabic'), assetVersion('arabic'));
// favicon.ico: ملف ICO يحتوي صورة PNG 32×32 (المصدر نص base64 في public لأن المستودع يُحرَّر نصياً)
{
  const png = Buffer.from(fs.readFileSync(path.join(ROOT, 'public', 'favicon-32.png.b64'), 'utf8').trim(), 'base64');
  const ico = Buffer.alloc(22);
  ico.writeUInt16LE(0, 0); ico.writeUInt16LE(1, 2); ico.writeUInt16LE(1, 4);
  ico.writeUInt8(32, 6); ico.writeUInt8(32, 7); ico.writeUInt8(0, 8); ico.writeUInt8(0, 9);
  ico.writeUInt16LE(1, 10); ico.writeUInt16LE(32, 12); ico.writeUInt32LE(png.length, 14); ico.writeUInt32LE(22, 18);
  fs.writeFileSync(path.join(DIST, 'favicon.ico'), Buffer.concat([ico, png]));
}
// security.txt (RFC 9116)
write('.well-known/security.txt', [
  `Contact: ${REPO}/security/advisories/new`,
  `Expires: ${new Date(Date.now() + 300 * 864e5).toISOString().replace(/\.\d+Z$/, 'Z')}`,
  'Preferred-Languages: ar, en',
  `Canonical: ${SITE}/.well-known/security.txt`,
  `Policy: ${REPO}/blob/main/SECURITY.md`,
  '',
].join('\n'));
// CSP بالبصمات: نحسب sha256 لكل سكربت مضمّن (غير JSON-LD) في كل صفحات dist، فلا نحتاج 'unsafe-inline' للسكربتات
const scriptHashes = (() => {
  const set = new Set();
  (function walk(d) {
    for (const f of fs.readdirSync(d)) {
      const p = path.join(d, f);
      if (fs.statSync(p).isDirectory()) walk(p);
      else if (p.endsWith('.html')) {
        for (const m of fs.readFileSync(p, 'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
          if (/\bsrc\s*=/i.test(m[1]) || /ld\+json/i.test(m[1]) || !m[2].trim()) continue;
          set.add(`'sha256-${crypto.createHash('sha256').update(m[2], 'utf8').digest('base64')}'`);
        }
      }
    }
  })(DIST);
  return [...set].sort().join(' ');
})();
(await import('./sitesearch.mjs')).default({ page, write, DIST, DATA, NAME });
write('_redirects', ['/terms /about/ 301', '/terms/ /about/ 301', '/experiments/saudi-dialect /lahja/ 301', '/experiments/saudi-dialect/ /lahja/ 301', '/data/saudi-dialect/* /lahja/ 301'].concat(Object.entries(REMOVED).flatMap(([a, b]) => ['/p/' + a + ' /p/' + b + '/ 301', '/p/' + a + '/ /p/' + b + '/ 301']).concat(Object.entries(REMOVED).map(([a, b]) => '/api/v1/snippets/' + a + '.json /api/v1/snippets/' + b + '.json 301'), ['/api/v1/snippets /api/v1/snippets.json 301', '/api/v1/snippets/ /api/v1/snippets.json 301'])).join(String.fromCharCode(10)) + String.fromCharCode(10)); write('_headers', `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: DENY\n  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()\n  Strict-Transport-Security: max-age=31536000\n  Cross-Origin-Opener-Policy: same-origin\n  Content-Security-Policy: default-src 'self'; script-src 'self' ${scriptHashes} https://static.cloudflareinsights.com https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:; connect-src 'self' https://cloudflareinsights.com https://ekhda.suyaq.workers.dev https://api.anthropic.com https://api.openai.com https://generativelanguage.googleapis.com https://openrouter.ai https://api.deepseek.com https://api.groq.com https://api.mistral.ai; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'\n/arabic/*\n  Cache-Control: public, max-age=0, must-revalidate\n/tokens-x.js\n  Cache-Control: public, max-age=0, must-revalidate\n/see/model.bin\n  Cache-Control: public, max-age=31536000, immutable\n/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n/og/*\n  Cache-Control: public, max-age=86400\n/data.js\n  Content-Type: text/javascript; charset=utf-8\n  Cache-Control: public, max-age=0, must-revalidate\n/api/*\n  Access-Control-Allow-Origin: *\n  Cache-Control: public, max-age=3600\n/p/*\n  Cache-Control: public, max-age=3600\nhttps://:project.pages.dev/*\n  X-Robots-Tag: noindex\nhttps://:version.:project.pages.dev/*\n  X-Robots-Tag: noindex\n`);
console.log(`✅ ${DATA.length} عنصر → ${DATA.length} صفحة + ${catNames.length} تصنيف + sitemap/robots/rss/404 → dist/`);
