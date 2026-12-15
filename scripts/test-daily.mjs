// فحص الأدوات اليومية
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
import assert from 'node:assert';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const D = require('./daily-core.cjs');
const { h2g } = require('./work-core.cjs');

// الفاتورة: شاملة وغير شاملة
assert.deepEqual([D.invoice([{ qty: '2', price: '57.5' }], true).vat, D.invoice([{ qty: '2', price: '57.5' }], true).net], [15, 100]);
assert.equal(D.invoice([{ qty: '1', price: '١٠٠' }, { price: '' }], false).total, 115);
assert.deepEqual(Buffer.from(D.tlv(['أ', '3']), 'base64').toString('utf8'), '\x01\x02أ\x02\x013');

// التقسيط
const flat = D.installment(120000, 20000, 5, 60, 'flat');
assert.equal(flat.monthly, 2083.33);
assert.equal(flat.profit, 25000);
assert.ok(flat.apr > 9 && flat.apr < 9.3, String(flat.apr));
assert.equal(D.installment(1200, 0, 0, 12, 'reducing').monthly, 100);
assert.equal(D.installment(100000, 0, 12, 12, 'reducing').monthly, 8884.88);
assert.equal(D.installment(100, 100, 5, 12, 'flat'), null);

// التغريدة
assert.equal(D.tweet('مرحبا').weight, 5);
assert.equal(D.tweet('👨‍👩‍👧').weight, 2);
assert.equal(D.tweet('漢').weight, 2);
assert.equal(D.tweet('شوف https://tatweea.com/tools/very/long/path/here').weight, 4 + 23);
assert.equal(D.tweet('© 2026').weight, 6);

// كلمة المرور
for (let i = 0; i < 50; i++) {
  const p = D.password(16, { lower: true, upper: true, digits: true, symbols: true }, true);
  assert.equal(p.length, 16);
  assert.ok(/[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p) && /[^a-zA-Z0-9]/.test(p) && !/[O0oIl1]/.test(p), p);
}
assert.equal(D.password(16, {}), '');

// إكسل: نصنع ملفاً صغيراً ثم نحوله ونقرأه
assert.deepEqual(D.hijriText('١٤٤٧/١/١٥ هـ'), { y: 1447, m: 1, d: 15 });
assert.equal(D.hijriText('2025/01/15'), null);
const file = (name, text) => { const data = new TextEncoder().encode(text); return { name, method: 0, data, size: data.length, crc: D.crc32(data) }; };
const book = D.zip([
  file('xl/workbook.xml', '<workbook><workbookPr/></workbook>'),
  file('xl/styles.xml', '<styleSheet xmlns="x"><cellXfs count="1"><xf numFmtId="0"/></cellXfs></styleSheet>'),
  file('xl/sharedStrings.xml', '<sst><si><t>1447/01/01</t></si><si><t>اسم</t></si></sst>'),
  file('xl/worksheets/sheet1.xml', '<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c><c r="C1" s="0"/><c r="D1" t="inlineStr"><is><t>15-01-1447</t></is></c></row></sheetData></worksheet>'),
]);
const r = await D.excel(book, h2g);
assert.equal(r.changed, 2);
const parts = Object.fromEntries(D.unzip(r.bytes).map((f) => [f.name, new TextDecoder().decode(f.data)]));
const serial = (g) => Math.round((Date.parse(g) - Date.UTC(1899, 11, 30)) / 864e5);
assert.ok(parts['xl/worksheets/sheet1.xml'].includes(`<c r="A1" s="1"><v>${serial(h2g(1447, 1, 1))}</v></c>`));
assert.ok(parts['xl/worksheets/sheet1.xml'].includes('<c r="B1" t="s"><v>1</v></c><c r="C1" s="0"/>'));
assert.ok(parts['xl/styles.xml'].includes('cellXfs count="2"') && parts['xl/styles.xml'].includes('numFmtId="200"'));
await assert.rejects(D.excel(new Uint8Array(30), h2g), /xlsx/);
console.log('الأدوات اليومية: نجح ✓');
