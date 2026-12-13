// تطويع (tatweea.com) · © 2026 خليل الشمردل
// يشغّل حالات public/data/gulf-tests/cases.json على أدوات تطويع (scripts/live-tools.js). يفشل عند أي اختلاف.
import fs from 'node:fs';
import vm from 'node:vm';

const live = { TextEncoder, btoa, Intl, Date };
vm.runInNewContext(fs.readFileSync(new URL('./live-tools.js', import.meta.url), 'utf8'), live);
const L = live.SLive;
const { cases } = JSON.parse(fs.readFileSync(new URL('../public/data/gulf-tests/cases.json', import.meta.url), 'utf8'));

const run = {
  iban: (c) => ({ valid: L.ibanAny(c.input).valid }),
  saudi_id: (c) => { const r = L.saudiId(c.input); return r.valid ? { valid: true, type: r.type } : { valid: false }; },
  phone: (c) => { const r = L.phoneAny(c.input, c.country); return { e164: r ? r.value : null }; },
  tafqit_sar: (c) => ({ text: L.tafqit(c.input, 'SAR') }),
  hijri_umalqura: (c) => {
    const r = L.hijri(c.input);
    if (!r) return null;
    const ad = (t) => Number(t.replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660));
    const m = r.match(/،\s*([٠-٩]+)\s+(.+?)\s+([٠-٩]+)\s*هـ/);
    return m ? { day: ad(m[1]), month: m[2], year: ad(m[3]) } : { raw: r };
  },
  zatca_qr: (c) => { try { return { base64: L.zatca(c.input) }; } catch (e) { return { error: true }; } },
};

let total = 0, bad = 0;
for (const [kind, list] of Object.entries(cases)) {
  for (const c of list) {
    total++;
    const got = run[kind](c);
    if (JSON.stringify(got) !== JSON.stringify(c.expect)) {
      bad++;
      console.log(`✗ ${kind} ${JSON.stringify(c.input)}\n   متوقع: ${JSON.stringify(c.expect)}\n   فعلي:  ${JSON.stringify(got)}  (${c.note})`);
    }
  }
}
console.log(`اختبارات الخليج: ${total} حالة · فشل ${bad}`);
if (bad) process.exit(1);
