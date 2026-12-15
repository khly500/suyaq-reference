// فحص حساب المواعيد
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
import assert from 'node:assert';
import { createRequire } from 'node:module';
const M = createRequire(import.meta.url)('./mawaeed-core.cjs');
const one = (id, from) => M.next(id, from)[0];
assert.equal(one('salary', '2026-11-20'), '2026-11-26'); // 27 جمعة
assert.equal(one('salary', '2027-02-01'), '2027-02-28'); // 27 سبت
assert.equal(one('salary', '2026-12-28'), '2027-01-27');
assert.equal(one('citizen-account', '2026-12-15'), '2027-01-10');
assert.equal(one('citizen-account', '2027-04-01'), '2027-04-11'); // 10 سبت
assert.equal(one('social-security', '2026-12-15'), '2027-01-01');
assert.equal(one('ramadan', '2026-12-15'), '2027-02-08');
assert.equal(one('eid-fitr', '2026-12-15'), '2027-03-09');
assert.equal(one('eid-adha', '2026-12-15'), '2027-05-16');
assert.equal(one('school-holidays', '2026-12-15'), '2027-01-08');
assert.equal(one('national-day', '2026-12-15'), '2027-09-23');
assert.equal(one('salary', '2026-12-27'), '2026-12-27'); // يوم الموعد نفسه
assert.equal(M.left(0), 'اليوم');
assert.equal(M.left(5), 'باقي 5 أيام');
assert.equal(M.left(12), 'باقي 12 يوماً');
assert.equal(M.left(102), 'باقي 102 يوم');
assert.equal(M.next('salary', '2026-12-15', 12).length, 12);
console.log('مواعيد: نجح ✓');
