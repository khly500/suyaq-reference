// فحص الزخرفة
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
import assert from 'node:assert';
import { createRequire } from 'node:module';
const Z = createRequire(import.meta.url)('./zakhrafa-core.cjs');

assert.equal(Z.stretch('محمد', 1), 'مـحـمـد');
assert.equal(Z.stretch('سلام', 1), 'سـلام'); // ما نفصل اللام ألف
assert.equal(Z.stretch('دارء', 1), 'دارء');
assert.deepEqual(Z.styles('  '), []);
const ar = Z.styles('سارة'), en = Z.styles('Sara7');
assert.ok(ar.length >= 20 && en.length >= 25, ar.length + ' ' + en.length);
assert.equal(new Set(en).size, en.length);
assert.ok(en.includes('𝐒𝐚𝐫𝐚𝟕'));
assert.ok(![...ar, ...en].some((x) => x.includes('undefined')));
console.log('الزخرفة: نجح ✓ (' + ar.length + ' عربي، ' + en.length + ' إنجليزي)');
