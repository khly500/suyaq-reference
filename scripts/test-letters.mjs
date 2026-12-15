// فحص الخطابات
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
import assert from 'node:assert';
import { createRequire } from 'node:module';
const L = createRequire(import.meta.url)('./letters-core.cjs');
assert.equal(L.span('2027-01-01', '2027-01-05'), 5);
assert.equal(L.span('2027-01-05', '2027-01-01'), 0);
assert.equal(L.kinds.length, 19);
for (const k of L.kinds) {
  const t = L.letter(k, {});
  assert.ok(t.includes('............'), k);
  assert.ok(!/undefined|NaN|Invalid/.test(t), k);
}
assert.ok(L.letter('leave', { from: '2027-01-01', to: '2027-01-05' }).includes('5 أيام'));
const s = L.letter('salary', { gender: 'f', name: 'سارة', basic: '١٠٠٠٠', housing: '2500' });
assert.ok(s.includes('12,500 ريال') && s.includes('تعمل') && s.includes('طلبها'));
assert.ok(L.letter('debt', { who: 'emir', where: 'الجوف', amount: '50000' }).includes('50,000 ريال'));
assert.ok(L.letter('aid', { who: 'charity', where: 'البر', gender: 'f' }).includes('مقدمة الطلب'));
console.log('الخطابات: نجح ✓');
