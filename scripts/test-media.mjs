// فحص الصورة والصوت إلى نص
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
import assert from 'node:assert';
import { onRequestPost, wavSeconds, tidy } from '../functions/api/media.js';

const wav = (sec) => { const b = Buffer.alloc(44 + sec * 32000); b.write('RIFF', 0); b.write('WAVE', 8); return b.toString('base64'); };
assert.ok(Math.abs(wavSeconds(wav(10)) - 10) < 0.1);
assert.equal(wavSeconds(Buffer.from('ليس صوتاً').toString('base64')), 0);
assert.equal(tidy('| الصنف | السعر |\n| :--- | ---: |\n| تمر | 5 |'), 'الصنف | السعر \n تمر | 5');

const counts = {};
const DB = { prepare: () => ({ bind: (day, who) => ({ first: async () => ({ n: (counts[who] = (counts[who] || 0) + 1) }) }) }) };
const env = { DB, AI: { run: async (m, i) => (m.includes('whisper') ? { text: ' مرحبا ' } : { response: i.messages ? '**نص**' : '' }) } };
const call = async (body, origin = 'https://t.test') => {
  const r = await onRequestPost({ request: new Request('https://t.test/api/media', { method: 'POST', headers: { origin }, body: JSON.stringify(body) }), env });
  return [r.status, await r.json()];
};
assert.equal((await call({ kind: 'image', data: 'AAAA' }, 'https://x.test'))[0], 403);
assert.equal((await call({ kind: 'video', data: 'AAAA' }))[0], 400);
assert.equal((await call({ kind: 'image', data: 'http://x' }))[0], 400);
assert.equal((await call({ kind: 'audio', data: 'AAAA' }))[0], 400);
assert.equal((await call({ kind: 'audio', data: wav(123) }))[0], 413);
assert.deepEqual(await call({ kind: 'audio', data: wav(2) }), [200, { text: 'مرحبا' }]);
assert.deepEqual(await call({ kind: 'image', data: 'AAAA' }), [200, { text: 'نص' }]);
for (let i = 0; i < 9; i++) await call({ kind: 'image', data: 'AAAA' });
assert.equal((await call({ kind: 'image', data: 'AAAA' }))[0], 429);
console.log('الصورة والصوت: نجح ✓');
