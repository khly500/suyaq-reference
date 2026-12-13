// خادم MCP عبر الإنترنت (Streamable HTTP، بدون جلسات): بحث في مكتبة تطويع + أدوات تنفّذ وتتحقق. لا يُخزَّن أي شيء.
import '../../scripts/live-tools.js';
const L = globalThis.SLive;
const TOOLS = [
  { name: 'search_tatweea', description: 'ابحث في مكتبة تطويع عن برومبتات عربية أو أكواد لمعالجة العربية. يعيد معرّفات تُستخدم مع get_tatweea_item.',
    inputSchema: { type: 'object', properties: { query: { type: 'string' }, type: { type: 'string', enum: ['prompt', 'code'] }, limit: { type: 'number' } }, required: ['query'] } },
  { name: 'get_tatweea_item', description: 'اجلب نص برومبت أو كود بمعرّفه، مع متغيراته وملاحظاته.',
    inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'validate_iban', description: 'تحقق من آيبان (السعودية والخليج والدول العربية): الطول والمجموع الاختباري mod-97. يعيد valid والدولة والصيغة المنظّفة.',
    inputSchema: { type: 'object', properties: { iban: { type: 'string' } }, required: ['iban'] } },
  { name: 'validate_saudi_id', description: 'تحقق من الهوية الوطنية أو الإقامة السعودية (10 أرقام، رقم التحقق). يعيد valid ونوعها مواطن أو مقيم. الصيغة فقط، لا يؤكد وجود الشخص.',
    inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
  { name: 'normalize_phone', description: 'حوّل رقم جوال خليجي إلى الصيغة الدولية +966... ويقبل الأرقام الهندية والمسافات. country اختياري: SA AE KW QA BH OM (الافتراضي SA).',
    inputSchema: { type: 'object', properties: { phone: { type: 'string' }, country: { type: 'string' } }, required: ['phone'] } },
  { name: 'tafqit_sar', description: 'اكتب مبلغاً بالريال السعودي تفقيطاً (أسلوب الشيكات)، مثل 1250.50. يعيد النص أو خطأ إن لم يكن رقماً.',
    inputSchema: { type: 'object', properties: { amount: { type: 'string' } }, required: ['amount'] } },
  { name: 'hijri_date', description: 'حوّل تاريخاً ميلادياً بصيغة YYYY-MM-DD إلى الهجري حسب تقويم أم القرى. يعيد نصاً كاملاً مع اليوم والشهر والسنة. ملاحظة: التقويم قد يتغير بالرؤية في رمضان وشوال وذي الحجة.',
    inputSchema: { type: 'object', properties: { date: { type: 'string' } }, required: ['date'] } },
  { name: 'zatca_qr_base64', description: 'ولّد حمولة رمز الفاتورة المبسطة (TLV ثم Base64) من الحقول الخمسة: اسم البائع، الرقم الضريبي، الوقت ISO، الإجمالي شامل الضريبة، مبلغ الضريبة.',
    inputSchema: { type: 'object', properties: { seller: { type: 'string' }, vat_number: { type: 'string' }, timestamp: { type: 'string' }, total: { type: 'string' }, vat: { type: 'string' } }, required: ['seller', 'vat_number', 'timestamp', 'total', 'vat'] } },
];

const norm = (s) => String(s || '').toLowerCase().replace(/[ً-ٰٟـ]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
const HEAD = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'access-control-allow-origin': '*', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type, accept, mcp-protocol-version, mcp-session-id' };
const send = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: HEAD });

async function asset(env, url, path) {
  const r = await env.ASSETS.fetch(new URL(path, url));
  return r.ok ? r.json() : null;
}

async function call(env, url, name, input) {
  const args = input && typeof input === 'object' ? input : {};
  if (name === 'search_tatweea') {
    const terms = norm(args.query).split(/\s+/).filter(Boolean).slice(0, 10);
    const all = await asset(env, url, '/api/v1/search.json');
    return all.filter((d) => !args.type || d.type === args.type)
      .map((d) => {
        const head = norm(`${d.title} ${d.en || ''} ${d.category} ${d.id}`), body = norm(d.description);
        return [d, terms.reduce((n, t) => n + (head.includes(t) ? 3 : 0) + (body.includes(t) ? 1 : 0), 0)];
      })
      .filter(([, score]) => score > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, Math.max(1, Math.min(Number(args.limit) || 10, 30)))
      .map(([d]) => ({ ...d, url: `${url.origin}/p/${d.id}/` }));
  }
  if (name === 'get_tatweea_item') {
    const id = String(args.id || '');
    const item = /^[a-z0-9-]{1,80}$/.test(id) ? await asset(env, url, `/api/v1/snippets/${id}.json`) : null;
    if (!item) throw new Error('لا يوجد عنصر بهذا المعرّف: ' + id.slice(0, 80));
    return item;
  }
  if (name === 'validate_iban') { const r = L.ibanAny(String(args.iban || '').slice(0, 60)); return r; }
  if (name === 'validate_saudi_id') return L.saudiId(String(args.id || '').slice(0, 30));
  if (name === 'normalize_phone') {
    const c = String(args.country || 'SA').toUpperCase();
    if (!L.PHONES[c]) throw new Error('رمز دولة غير مدعوم، المتاح: ' + Object.keys(L.PHONES).join(' '));
    const r = L.phoneAny(String(args.phone || '').slice(0, 30), c);
    return r ? { valid: true, e164: r.value, country: r.country } : { valid: false };
  }
  if (name === 'tafqit_sar') {
    const r = L.tafqit(String(args.amount || '').slice(0, 30), 'SAR');
    if (r === null) throw new Error('اكتب مبلغاً بالأرقام، مثل 1250.50');
    return { text: r };
  }
  if (name === 'hijri_date') {
    const r = L.hijri(String(args.date || '').slice(0, 12));
    if (!r) throw new Error('اكتب التاريخ بصيغة YYYY-MM-DD، مثل 2025-03-01');
    const m = r.match(/،\s*([٠-٩]+)\s+(.+?)\s+([٠-٩]+)\s*هـ/);
    const n = (t) => Number(t.replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660));
    return m ? { text: r, day: n(m[1]), month: m[2], year: n(m[3]) } : { text: r };
  }
  if (name === 'zatca_qr_base64') {
    const v = [args.seller, args.vat_number, args.timestamp, args.total, args.vat].map((x) => String(x == null ? '' : x).slice(0, 300));
    if (v.some((x) => !x)) throw new Error('الحقول الخمسة كلها مطلوبة');
    try { return { base64: L.zatca(v) }; } catch (e) { throw new Error(e.message); }
  }
  throw new Error('أداة غير معروفة');
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: HEAD });
}

export async function onRequestGet() {
  return send({ jsonrpc: '2.0', id: null, error: { code: -32000, message: 'خادم MCP: أرسل الطلبات بطريقة POST. الشرح في /mcp/' } }, 405);
}

export async function onRequestPost({ request, env }) {
  const url = new URL(request.url);
  let req;
  try { req = JSON.parse((await request.text()).slice(0, 20000)); } catch { return send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }, 400); }
  if (!req || Array.isArray(req) || typeof req.method !== 'string') return send({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid request' } }, 400);
  const { id, method } = req;
  const params = req.params && typeof req.params === 'object' ? req.params : {};
  if (id === undefined) return new Response(null, { status: 202, headers: HEAD }); // إشعار
  const ok = (result) => send({ jsonrpc: '2.0', id, result });
  if (method === 'initialize') return ok({ protocolVersion: params.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'tatweea', version: '1.0.0' } });
  if (method === 'ping') return ok({});
  if (method === 'tools/list') return ok({ tools: TOOLS });
  if (method === 'tools/call') {
    try { return ok({ content: [{ type: 'text', text: JSON.stringify(await call(env, url, params.name, params.arguments), null, 2) }] }); }
    catch (e) { return ok({ content: [{ type: 'text', text: e.message }], isError: true }); }
  }
  return send({ jsonrpc: '2.0', id, error: { code: -32601, message: 'Method not found' } });
}
