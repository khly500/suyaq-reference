// فحص ألعاب الكلمات
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
import assert from 'node:assert';
import { createRequire } from 'node:module';
const G = createRequire(import.meta.url)('./games-core.cjs');

assert.ok(G.FIVE.length >= 150, String(G.FIVE.length));
assert.ok(G.FIVE.every((w) => /^[ء-ي]{5}$/.test(G.norm(w))));
assert.deepEqual(G.score('مدرسة', 'مدرسة'), [2, 2, 2, 2, 2]);
assert.deepEqual(G.score('اابتث', 'بابجد'), [0, 2, 2, 0, 0]);
assert.deepEqual(G.score('ببابا', 'اببجد'), [1, 2, 1, 0, 0]);
assert.equal(G.wordOf(5), G.wordOf(5));
assert.notEqual(G.wordOf(5), G.wordOf(6));
for (let d = 1; d < 400; d++) {
  const p = G.puzzles(d);
  assert.equal(p.length, 5);
  assert.equal(new Set(p.map((x) => x.kind)).size, 5);
  for (const x of p) assert.deepEqual([...x.mixed].sort(), [...x.word].sort());
  assert.ok(p.every((x) => x.mixed.join('') !== x.word), 'غير مبعثرة ' + d);
}
console.log('ألعاب الكلمات: نجح ✓ (' + G.FIVE.length + ' كلمة) ' + [0, 1, 2, 3].map((i) => G.wordOf(G.dayNo(Date.now()) + i)).join(' '));
