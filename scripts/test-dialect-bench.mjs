// تجربة اللهجة: سلامة البيانات المنشورة.
import fs from 'node:fs';
const d = JSON.parse(fs.readFileSync(new URL('../public/data/saudi-dialect/results.json', import.meta.url), 'utf8'));
const bad = [];
const models = [...new Set(d.rows.map((r) => r.model))];
for (const m of models) {
  const n = d.rows.filter((r) => r.model === m).length;
  if (n !== d.items.length * 3) bad.push(`${m}: ${n} صفاً بدل ${d.items.length * 3}`);
}
d.items.forEach((it) => { if (!it.correct || it.wrong.length !== 3) bad.push(`سؤال ${it.id} ناقص`); });
d.rows.forEach((r, i) => { if (r.picked === null || typeof r.ok !== 'boolean') bad.push(`صف ${i} غير مقروء`); });
console.log(`تجربة اللهجة: ${d.rows.length} رداً (${models.length} نماذج × ${d.items.length} سؤالاً × 3 ترتيبات) · فشل ${bad.length}`);
if (bad.length) { bad.slice(0, 8).forEach((b) => console.error('  ' + b)); process.exit(1); }
