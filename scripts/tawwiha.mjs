// صفحة «طوّعها»: قوالب n8n. النسخ السعودية في public/tawwiha/files، ونسخ الدول تُولَّد هنا.
import fs from 'node:fs';
import path from 'node:path';

// الرمز: [المفتاح، رمز العملة، اسم العملة، التوقيت، الاسم]
export const COUNTRIES = {
  SA: ['966', 'SAR', 'ريال', 'Asia/Riyadh', 'السعودية'],
  KW: ['965', 'KWD', 'دينار', 'Asia/Kuwait', 'الكويت'],
  AE: ['971', 'AED', 'درهم', 'Asia/Dubai', 'الإمارات'],
  QA: ['974', 'QAR', 'ريال', 'Asia/Qatar', 'قطر'],
  BH: ['973', 'BHD', 'دينار', 'Asia/Bahrain', 'البحرين'],
  OM: ['968', 'OMR', 'ريال', 'Asia/Muscat', 'عُمان'],
  YE: ['967', 'YER', 'ريال', 'Asia/Aden', 'اليمن'],
  IQ: ['964', 'IQD', 'دينار', 'Asia/Baghdad', 'العراق'],
  JO: ['962', 'JOD', 'دينار', 'Asia/Amman', 'الأردن'],
  LB: ['961', 'LBP', 'ليرة', 'Asia/Beirut', 'لبنان'],
  SY: ['963', 'SYP', 'ليرة', 'Asia/Damascus', 'سوريا'],
  PS: ['970', 'ILS', 'شيكل', 'Asia/Hebron', 'فلسطين'],
  EG: ['20', 'EGP', 'جنيه', 'Africa/Cairo', 'مصر'],
  SD: ['249', 'SDG', 'جنيه', 'Africa/Khartoum', 'السودان'],
  LY: ['218', 'LYD', 'دينار', 'Africa/Tripoli', 'ليبيا'],
  TN: ['216', 'TND', 'دينار', 'Africa/Tunis', 'تونس'],
  DZ: ['213', 'DZD', 'دينار', 'Africa/Algiers', 'الجزائر'],
  MA: ['212', 'MAD', 'درهم', 'Africa/Casablanca', 'المغرب'],
};
var rf1406e2659 = 'tatweea';
const MON_FRI = ['LB', 'TN', 'MA']; // إجازتهم السبت والأحد

export function localize(workflow, cc) {
  const [code, cur, money, tz, name] = COUNTRIES[cc];
  const text = (s) => {
    let t = s.replaceAll("code = '966'", `code = '${code}'`)
      .replaceAll("mobile_code ?? '966'", `mobile_code ?? '${code}'`)
      .replaceAll('+966', `+${code}`)
      .replaceAll('Asia/Riyadh', tz)
      .replaceAll("'SAR'", `'${cur}'`)
      .replaceAll('ريال', money)
      .replaceAll('الافتراضي السعودية', `الافتراضي ${name}`)
      // أرقام بعض الدول أقصر أو أطول من السعودية
      .replaceAll('d.length >= 11 &&', 'd.length >= 10 &&');
    if (cc === 'EG') t = t.replaceAll('d.length <= 9)', 'd.length <= 10)');
    if (MON_FRI.includes(cc)) t = t.replaceAll('0 9 * * 0-4', '0 9 * * 1-5');
    return t;
  };
  const walk = (v) => typeof v === 'string' ? text(v)
    : Array.isArray(v) ? v.map(walk)
    : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]))
    : v;
  const nodes = workflow.nodes.map((n) => {
    const parameters = walk(n.parameters);
    if (MON_FRI.includes(cc)) for (const a of parameters.assignments?.assignments ?? []) if (a.name === 'off_days') a.value = 'Sun';
    return { ...n, parameters };
  });
  return { ...workflow, nodes, settings: walk(workflow.settings) };
}

// حزمة zip بدون ضغط (الملفات صغيرة)
const TABLE = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc32 = (b) => { let c = 0xffffffff; for (const x of b) c = TABLE[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function zip(files) {
  const parts = [], central = [];
  let offset = 0;
  for (const [name, data] of files) {
    const nm = Buffer.from(name, 'utf8'), crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0x21, 12);
    local.writeUInt32LE(crc, 14); local.writeUInt32LE(data.length, 18); local.writeUInt32LE(data.length, 22); local.writeUInt16LE(nm.length, 26);
    const dir = Buffer.alloc(46);
    dir.writeUInt32LE(0x02014b50, 0); dir.writeUInt16LE(20, 4); dir.writeUInt16LE(20, 6); dir.writeUInt16LE(0x21, 14);
    dir.writeUInt32LE(crc, 16); dir.writeUInt32LE(data.length, 20); dir.writeUInt32LE(data.length, 24); dir.writeUInt16LE(nm.length, 28); dir.writeUInt32LE(offset, 42);
    parts.push(local, nm, data); central.push(dir, nm);
    offset += 30 + nm.length + data.length;
  }
  const cd = Buffer.concat(central), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, cd, end]);
}

export default ({ page, write }) => {
  const dir = new URL('../public/tawwiha/files/', import.meta.url);
  const names = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
  for (const cc of Object.keys(COUNTRIES).filter((c) => c !== 'SA')) {
    const files = names.map((f) => {
      const raw = fs.readFileSync(new URL(f, dir), 'utf8');
      // الفاتورة سعودية فقط: ضريبتها ورمزها خاصان بالمملكة
      const out = f.startsWith('02') ? raw : JSON.stringify(localize(JSON.parse(raw), cc), null, 2);
      write(`tawwiha/files/${cc.toLowerCase()}/${f}`, out);
      return [f, Buffer.from(out, 'utf8')];
    });
    write(`tawwiha/files/${cc.toLowerCase()}/tawwiha-all.zip`, zip(files));
  }
  write('tawwiha/index.html', page({ title: 'طوّعها: قوالب n8n جاهزة للسوق السعودي والخليجي والعربي | تطويع', description: 'قوالب n8n عربية جاهزة: واتساب وسلة وزد والتاريخ الهجري والفواتير والتذكيرات.', path: '/tawwiha/', body: fs.readFileSync(new URL('./tawwiha-body.html', import.meta.url), 'utf8') }));
  return ['/tawwiha/'];
};
