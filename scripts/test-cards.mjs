// فحص البطاقات
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
import assert from 'node:assert';
import { createRequire } from 'node:module';
const C = createRequire(import.meta.url)('./cards-core.cjs');

assert.deepEqual(C.wrap((s) => s.length, 'اب جد هو زح', 5), ['اب جد', 'هو زح']);
const texts = [];
const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : k === 'measureText' ? (s) => ({ width: s.length * 20 }) : k === 'fillText' ? (s) => texts.push(s) : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
for (const slug of Object.keys(C.CARDS)) {
  texts.length = 0;
  C.draw(ctx, slug, 'night', { to: 'سارة', from: 'محمد', date: 'الخميس', place: 'بيتنا' });
  assert.ok(texts.includes('سارة') && texts.includes('محمد') && texts.includes('tatweea.com'), slug);
  assert.equal(texts.includes('المكان: بيتنا'), !!C.CARDS[slug].invite, slug);
}
console.log('البطاقات: نجح ✓');
