// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
// صفحتا القسمين: الذكاء الاصطناعي، ومشاريع تطويع. روابط وأوصاف فقط. تُستدعى من build-site.mjs
const CSS = '<style>.tg{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px;margin-top:14px}.tg a{display:block;border:1px solid var(--bd);background:var(--p1);border-radius:14px;padding:18px;color:var(--tx);text-decoration:none!important}.tg a:hover{border-color:var(--ac)}.tg b{display:block;font-size:17px;margin-bottom:6px}.tg small{display:block;color:var(--mut);font-size:13.5px;line-height:1.7}</style>';
const tiles = (xs) => `<div class="tg">${xs.map(([t, s, h]) => `<a href="${h}"><b>${t}</b><small>${s}</small></a>`).join('')}</div>`;

export default function ({ page, write, NAME }) {
  const crumb = (t) => `<div class="crumb"><a href="/">${NAME}</a> / ${t}</div>`;
  write('ai/index.html', page({
    title: `الذكاء الاصطناعي: برومبتات وأكواد وأدوات بالعربي | ${NAME}`,
    description: 'كل شغل الذكاء الاصطناعي في مكان واحد: مكتبة البرومبتات والأكواد، المعمار، قوالب n8n، النماذج، التقييم، و API وMCP.',
    path: '/ai/',
    body: `${crumb('الذكاء الاصطناعي')}${CSS}<h1>الذكاء الاصطناعي</h1><p class="lead">كل ما تحتاجه عشان تشتغل مع الذكاء الاصطناعي بالعربي.</p>${tiles([
      ['البرومبتات', 'برومبتات عربية مكتوبة من الأساس، انسخها وجرّبها.', '/prompts/'],
      ['الأكواد', 'أكواد عربية مجرّبة وجاهزة للنسخ.', '/codes/'],
      ['المعمار', 'اكتب فكرتك، وتطلع لك خطة بناء وواجهة أولية.', '/architect/'],
      ['طوّعها', 'قوالب n8n عربية جاهزة.', '/tawwiha/'],
      ['النماذج', 'دليل النماذج العربية والمقارنة بينها.', '/models/'],
      ['بيانات وتقييم', 'مقاييس واختبارات للنماذج بالعربي.', '/datasets/'],
      ['حاسبة التوكنز', 'كم توكناً يستهلك نصك وكم يكلفك؟', '/tools/token-calculator/'],
      ['إخفاء البيانات', 'اخفِ الهويات والجوالات قبل لصق النص في أي نموذج.', '/tools/mask/'],
      ['API', 'JSON مجاني لكل برومبت وكود.', '/api/'],
      ['MCP', 'اربط الذكاء الاصطناعي بمكتبة تطويع.', '/mcp/'],
    ])}`,
  }));
  write('projects/index.html', page({
    title: `مشاريع تطويع | ${NAME}`,
    description: 'مشاريع تطويع: لهجتك، اخدع الذكاء، الامتحان السعودي، ومكتبة تطويع للمطور.',
    path: '/projects/',
    body: `${crumb('مشاريع تطويع')}${CSS}<h1>مشاريع تطويع</h1><p class="lead">تجارب نبنيها ونتعلم منها، وتقدر تشارك فيها.</p>${tiles([
      ['لهجتك', 'علّم الذكاء الاصطناعي كلمات لهجتك.', '/lahja/'],
      ['اخدع الذكاء', 'حارس ذكي وكلمة سر، تقدر تطلّعها منه؟', '/ekhda/'],
      ['الامتحان السعودي', 'كم يجيب الذكاء في خدمة عملاء بالسعودي؟', '/imtihan/'],
      ['مكتبة تطويع', 'دوال عربية للمطور وأمر npx tatweea لإضافة أكواد الموقع لمشروعك.', '/tatlib/'],
    ])}`,
  }));
  return ['/ai/', '/projects/'];
}
