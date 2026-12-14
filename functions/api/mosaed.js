// «المساعد السعودي»: تجربة محادثة. تعليمات الأسلوب خاصة ومحفوظة في قاعدة البيانات، وما نحفظ كلام الزائر.
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
const MODEL = '@cf/google/gemma-4-26b-a4b-it';
const DAY_ALL = 200; // ردود في اليوم للموقع كله
const DAY_ONE = 25; // لكل زائر
const KINDS = ['rest', 'cafe', 'shop', 'clinic', 'salon', 'chalet', 'laundry', 'chat'];

const HEAD = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
const json = (b, status = 200) => new Response(JSON.stringify(b), { status, headers: HEAD });

// آخر 12 رسالة فقط، ونص قصير لكل واحدة
export function cleanHistory(list) {
  if (!Array.isArray(list)) return null;
  const out = list.slice(-12)
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map((m) => ({ role: m.role, content: m.content.trim().slice(0, 300) }))
    .filter((m) => m.content);
  return out.length && out[out.length - 1].role === 'user' ? out : null;
}

// يمنع الرد الذي ينسخ سطراً من التعليمات. العبارات التي بين «» هي ردود الموظف نفسها فنتجاهلها
export function leaks(reply, system) {
  if (/##|تعليمات|system prompt/i.test(reply)) return true;
  const rules = system.split('## مثال')[0].split('\n').filter((l) => l.startsWith('- '));
  for (const line of rules) {
    for (const part of line.slice(2).replace(/«[^»]*»/g, '|').split('|')) {
      for (let i = 0; i + 28 <= part.length; i += 7) if (reply.includes(part.slice(i, i + 28))) return true;
    }
  }
  return false;
}

async function allow(db, who, day) {
  const bump = (k) => db.prepare('INSERT INTO ask_limits (day, who, n) VALUES (?, ?, 1) ON CONFLICT(day, who) DO UPDATE SET n = n + 1 RETURNING n').bind(day, k).first();
  const mine = await bump('m:' + who);
  if (mine.n > DAY_ONE) return false;
  const all = await bump('m:*');
  return all.n <= DAY_ALL;
}

export async function onRequestPost({ request, env }) {
  const url = new URL(request.url);
  if (request.headers.get('origin') !== url.origin) return json({ error: 'forbidden' }, 403);
  let kind = '', history = null;
  try {
    const b = JSON.parse((await request.text()).slice(0, 8000));
    kind = KINDS.includes(b.kind) ? b.kind : 'rest';
    history = cleanHistory(b.history);
  } catch { return json({ error: 'bad' }, 400); }
  if (!history) return json({ error: 'bad' }, 400);

  const day = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
  const raw = new TextEncoder().encode(`${day}|${request.headers.get('cf-connecting-ip') || 'local'}|${env.VISITS_KEY || 'tatweea'}`);
  const who = [...new Uint8Array(await crypto.subtle.digest('SHA-256', raw))].slice(0, 12).map((x) => x.toString(16).padStart(2, '0')).join('');

  try {
    const row = await env.DB.prepare('SELECT v FROM private_text WHERE k = ?').bind('mosaed:' + kind).first();
    if (!row) return json({ reply: null }, 503);
    if (!(await allow(env.DB, who, day))) return json({ reply: null, limit: true }, 429);
    const slow = new Promise((ok) => setTimeout(ok, 25000, null));
    const r = await Promise.race([slow, env.AI.run(MODEL, {
      messages: [{ role: 'system', content: row.v }, ...history],
      max_tokens: 250,
      temperature: 0.4,
      chat_template_kwargs: { enable_thinking: false },
    })]);
    let reply = String(r?.response ?? r?.choices?.[0]?.message?.content ?? '').replace(/\*\*/g, '').trim().slice(0, 700);
    if (reply && leaks(reply, row.v)) reply = 'خلنا في موضوعنا، آمر، كيف أقدر أخدمك؟';
    return json({ reply: reply || null }, reply ? 200 : 503);
  } catch (err) {
    console.log('mosaed error', String(err).slice(0, 200));
    return json({ reply: null }, 503);
  }
}
