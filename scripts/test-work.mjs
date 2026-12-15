// فحص حاسبات العمل
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
import assert from 'node:assert';
import { createRequire } from 'node:module';
const W = createRequire(import.meta.url)('./work-core.cjs');
assert.deepEqual(W.service('2020-01-01', '2024-12-31'), { y: 5, m: 0, d: 0, years: 5 });
assert.equal(W.service('2024-01-31', '2024-02-29').m, 1);
assert.equal(W.service('2025-01-01', '2024-01-01'), null);
assert.equal(W.endOfService(10000, 5, 'full').amount, 25000);
assert.equal(W.endOfService(10000, 8, 'full').amount, 55000);
assert.equal(W.endOfService(10000, 1.9, 'resign').amount, 0);
assert.equal(W.endOfService(10000, 2, 'resign').amount, 3333.33);
assert.equal(W.endOfService(10000, 5, 'resign').amount, 8333.33);
assert.equal(W.endOfService(10000, 6, 'resign').amount, 23333.33);
assert.equal(W.endOfService(10000, 10, 'resign').amount, 75000);
assert.equal(W.endOfService(10000, 10, 'none').amount, 0);
assert.equal(W.leave(1.5, 0, 0, 9000).balance, 10.5);
assert.equal(W.leave(6.5, 5, 10, 9000).balance, 10);
assert.equal(W.leave(6.5, 5, 10, 9000).value, 3000);
assert.equal(W.gosiRate('old', '2026-12-15'), 9.75);
assert.equal(W.gosiRate('new', '2025-06-30'), 9.75);
assert.equal(W.gosiRate('new', '2026-12-15'), 10.75);
assert.equal(W.gosiRate('new', '2029-01-01'), 11.75);
assert.equal(W.net(10000, 2500, 1000, 'old', '2026-12-15').net, 12281.25);
assert.equal(W.net(50000, 10000, 0, 'old', '2026-12-15').base, 45000);
assert.equal(W.net(8000, 2000, 0, 'foreign', '2026-12-15').net, 10000);
assert.equal(W.num('١٢٬٥٠٠'), 12500);
console.log('حاسبات العمل: نجح ✓');
