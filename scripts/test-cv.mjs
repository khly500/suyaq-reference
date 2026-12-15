// فحص السيرة الذاتية
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
import assert from 'node:assert';
import { createRequire } from 'node:module';
const C = createRequire(import.meta.url)('./cv-core.cjs');
const empty = C.model({});
assert.deepEqual(empty.sections, []);
const m = C.model({ name: 'سارة', phone: '05', exp: [{ job: 'محاسبة', place: 'شركة', when: '2024', tasks: '- أ\n\n• ب' }, {}], skills: 'إكسل\nتحليل' });
assert.deepEqual(m.sections.map((s) => s.title), ['الخبرات العملية', 'المهارات']);
assert.deepEqual(m.sections[0].items[0].bullets, ['أ', 'ب']);
assert.equal(m.sections[0].items.length, 1);
assert.ok(C.plain(m).includes('محاسبة · شركة (2024)'));
assert.ok(!/undefined/.test(C.plain(m)));
console.log('السيرة الذاتية: نجح ✓');
