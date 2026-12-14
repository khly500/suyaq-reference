// صفحة «طوّعها»: قوالب n8n. ملفات التنزيل في public/tawwiha/files
import fs from 'node:fs';
export default ({ page, write }) => {
  write('tawwiha/index.html', page({ title: 'طوّعها: قوالب n8n جاهزة للسوق السعودي والخليجي والعربي | تطويع', description: 'قوالب n8n عربية جاهزة: واتساب وسلة وزد والتاريخ الهجري والفواتير والتذكيرات.', path: '/tawwiha/', body: fs.readFileSync(new URL('./tawwiha-body.html', import.meta.url), 'utf8') }));
  return ['/tawwiha/'];
};
