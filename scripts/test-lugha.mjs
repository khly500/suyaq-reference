// فحص أدوات اللغة
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
import assert from 'node:assert';
import { onRequestPost, letters, prompt, MODES } from '../functions/api/lugha.js';

assert.equal(letters('الْعِلْمُ نُورٌ.'), letters('العلم نور'));
assert.notEqual(letters('العلم نور'), letters('العلم'));
assert.ok(prompt('ammi', 'eg').includes('المصرية'));

assert.equal(MODES.length, 8);
for (const m of MODES) assert.ok(!prompt(m, 'sa').includes('{d}'), m);
assert.ok(prompt('review', 'eg').includes('المصرية') && prompt('post', 'fs').includes('الفصحى'));
const counts = {};
const DB = { prepare: () => ({ bind: (day, who) => ({ first: async () => ({ n: (counts[who] = (counts[who] || 0) + 1) }) }) }) };
let reply = 'العِلْمُ';
const env = { DB, AI: { run: async () => ({ response: reply }) } };
const call = async (body, origin = 'https://t.test') => {
  const r = await onRequestPost({ request: new Request('https://t.test/api/lugha', { method: 'POST', headers: { origin }, body: JSON.stringify(body) }), env });
  return [r.status, await r.json()];
};
assert.equal((await call({ mode: 'tashkeel', text: 'العلم' }, 'https://x.test'))[0], 403);
assert.equal((await call({ mode: 'tashkeel', text: 'ا'.repeat(601) }))[0], 400);
assert.equal((await call({ mode: 'other', text: 'العلم' }))[0], 400);
assert.deepEqual(await call({ mode: 'tashkeel', text: 'العلم' }), [200, { text: 'العِلْمُ' }]);
reply = 'الجهل';
assert.equal((await call({ mode: 'tashkeel', text: 'العلم' }))[0], 422);
assert.equal((await call({ mode: 'fusha', text: 'العلم' }))[0], 200);
for (let i = 0; i < 12; i++) await call({ mode: 'fusha', text: 'العلم' });
assert.equal((await call({ mode: 'fusha', text: 'العلم' }))[0], 429);
console.log('أدوات اللغة: نجح ✓');
