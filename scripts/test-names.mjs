// فحص بيانات الأسماء
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
import assert from 'node:assert';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readNames, slugOf } from './names.mjs';

const names = readNames(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'));
assert.ok(names.length >= 70);
assert.equal(new Set(names.map((x) => x.name)).size, names.length);
assert.equal(new Set(names.map(slugOf)).size, names.length);
for (const x of names) {
  assert.ok(['m', 'f'].includes(x.g) && /^[A-Za-z]+$/.test(x.en), x.name);
  assert.ok(x.root.length >= 3 && x.meaning.endsWith('.') && x.quote.length >= 8, x.name);
  assert.ok(!/[<>"]/.test(x.meaning + x.quote + x.name), x.name);
}
console.log('الأسماء: نجح ✓ (' + names.length + ' اسم)');
