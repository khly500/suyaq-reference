// «علّم الذكاء الاصطناعي لهجتك»: تخمين النموذج، إجابات الزوار، المراجعة، القوائم.
// البيانات في D1 ولا تُنشر كاملة. لا يُحفظ عنوان IP؛ فقط بصمة يومية لمنع الإغراق.
import { COUNTRIES } from './_lahja-data.js';

const MODEL = '@cf/meta/llama-4-scout-17b-16e-instruct';
const DAY_LIMIT = 400;
const HEAD = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
const ADMIN_HEAD = { ...HEAD, 'access-control-allow-origin': '*' };
const out = (o, status = 200, head = HEAD) => new Response(JSON.stringify(o), { status, headers: head });
// شبكات الاستضافة ومزودي VPN: إجابتهم تُحفظ لكنها لا تُعتمد تلقائياً
const VPN = /vpn|proxy|hosting|\bhost|server|datacenter|data ?cent(er|re)|cloud|colocation|m247|datacamp|cdn77|ovh|hetzner|digitalocean|linode|vultr|choopa|constant company|leaseweb|contabo|amazon|google|microsoft|oracle|akamai|fastly|mullvad|nordvpn|proton|surfshark|packethub|tzulo|quadranet|zenlayer|gcore|g-core/i;
const from = (request) => VPN.test(request.cf?.asOrganization || '') ? 'VPN' : request.headers.get('cf-ipcountry') || request.cf?.country || '';
const today = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);

const hex = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('');
const norm = (s) => String(s || '').replace(/[ً-ٰٟـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/(^|\s)ال/g, '$1').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
const BAD = /(https?:|www\.|\.com|@|\d{7,}|(.)\2{5,}|كس\s*ام|شرموط|عرص|منيوك|قحب|زبي|fuck|shit)/i;
const clean = (s, max) => String(s ?? '').replace(/[\u0000-\u001F<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const okText = (s, min = 1) => s.length >= min && !BAD.test(s);

async function words(env, cc) {
  const extra = (await env.DB.prepare("SELECT word FROM lj_w WHERE country = ? AND status = 'approved'").bind(cc).all()).results.map((r) => r.word);
  return [...new Set([...COUNTRIES[cc].words, ...extra])];
}

async function guess(env, cc, word) {
  const row = await env.DB.prepare('SELECT guess FROM lj_g WHERE country = ? AND word = ?').bind(cc, word).first();
  if (row) return row.guess;
  try {
    // مهلة ٦ ثوانٍ: لو تأخر النموذج يكمل الزائر بدون تخمين بدل ما تعلق الصفحة
    const slow = new Promise((ok) => setTimeout(ok, 6000, null));
    const r = await Promise.race([slow, env.AI.run(MODEL, {
      messages: [
        { role: 'system', content: 'أنت تشرح مفردات اللهجات العربية. أجب بالمعنى فقط في خمس كلمات أو أقل بالعربية الفصحى، بدون مقدمات ولا علامات تنصيص.' },
        { role: 'user', content: `ما معنى «${word}» في اللهجة ال${COUNTRIES[cc].adj}؟` },
      ],
      max_tokens: 40,
      temperature: 0.2,
    })]);
    const g = clean(String(r?.response || '').split('\n')[0].replace(/["«»]/g, ''), 90);
    if (!g) return null;
    await env.DB.prepare('INSERT OR IGNORE INTO lj_g (country, word, guess) VALUES (?, ?, ?)').bind(cc, word, g).run();
    return g;
  } catch { return null; }
}

const COUNTED = "a.status != 'rejected' AND COALESCE(p.suspect, 0) = 0";

async function board(env, cc, pid) {
  const rows = (await env.DB.prepare(
    `SELECT a.pid, p.nick, SUM(a.status = 'approved') approved, COUNT(*) total FROM lj_a a LEFT JOIN lj_p p ON p.pid = a.pid
     WHERE a.country = ? AND ${COUNTED} GROUP BY a.pid ORDER BY approved DESC, total DESC, MIN(a.id) LIMIT 2000`).bind(cc).all()).results;
  const i = rows.findIndex((r) => r.pid === pid);
  return {
    top: rows.slice(0, 100).map((r) => ({ nick: r.nick || null, approved: r.approved, total: r.total, me: r.pid === pid })),
    me: i < 0 ? null : { rank: i + 1, approved: rows[i].approved, total: rows[i].total, nick: rows[i].nick || null },
    players: rows.length,
  };
}

async function race(env) {
  return (await env.DB.prepare(`SELECT a.country, COUNT(*) n FROM lj_a a LEFT JOIN lj_p p ON p.pid = a.pid WHERE ${COUNTED} GROUP BY a.country ORDER BY n DESC`).all()).results;
}

async function limited(env, request) {
  const who = 'lj:' + (await hex(today() + ':' + (request.headers.get('cf-connecting-ip') || 'local'))).slice(0, 24);
  const r = await env.DB.prepare('INSERT INTO ask_limits (day, who, n) VALUES (?, ?, 1) ON CONFLICT(day, who) DO UPDATE SET n = n + 1 RETURNING n').bind(today(), who).first();
  return r.n > DAY_LIMIT;
}

const isAdmin = (env, k) => !!env.VISITS_KEY && k === env.VISITS_KEY;

export async function onRequestGet({ request, env }) {
  const q = new URL(request.url).searchParams;
  const a = q.get('a');
  if (a === 'race') return out({ race: await race(env) });
  if (a === 'admin') {
    if (!isAdmin(env, q.get('k'))) return out({ error: 'forbidden' }, 403, ADMIN_HEAD);
    const all = async (sql) => (await env.DB.prepare(sql).all()).results;
    const [answers, suggested, nicks, totals] = await Promise.all([
      all("SELECT a.id, a.country, a.word, a.right, a.meaning, a.region, a.ipc, g.guess FROM lj_a a LEFT JOIN lj_p p ON p.pid = a.pid LEFT JOIN lj_g g ON g.country = a.country AND g.word = a.word WHERE a.status = 'pending' AND COALESCE(p.suspect, 0) = 0 ORDER BY a.id LIMIT 100"),
      all("SELECT country, word, meaning FROM lj_w WHERE status = 'pending' ORDER BY rowid LIMIT 100"),
      all('SELECT pid, nick, country FROM lj_p ORDER BY created DESC LIMIT 100'),
      all("SELECT COUNT(*) answers, SUM(status = 'approved') approved, COUNT(DISTINCT pid) players, (SELECT COUNT(*) FROM lj_p) registered FROM lj_a"),
    ]);
    return out({ answers, suggested, nicks, totals: totals[0] }, 200, ADMIN_HEAD);
  }
  const cc = q.get('c');
  if (!Object.hasOwn(COUNTRIES, cc)) return out({ error: 'country' }, 400);
  if (a === 'board') {
    const t = q.get('t') || '';
    const pid = t ? await hex(t) : '';
    const samples = (await env.DB.prepare("SELECT word, meaning FROM lj_a WHERE country = ? AND status = 'approved' AND right = 0 GROUP BY word ORDER BY MAX(id) DESC LIMIT 5").bind(cc).all()).results;
    return out({ ...(await board(env, cc, pid)), samples });
  }
  return out({ error: 'action' }, 400);
}

export async function onRequestPost({ request, env }) {
  let b;
  try { b = JSON.parse((await request.text()).slice(0, 2000)); } catch { return out({ error: 'bad' }, 400); }

  if (b.a === 'mod') {
    if (!isAdmin(env, b.k)) return out({ error: 'forbidden' }, 403, ADMIN_HEAD);
    const status = b.status === 'approved' ? 'approved' : 'rejected';
    if (b.kind === 'answer') await env.DB.prepare('UPDATE lj_a SET status = ? WHERE id = ?').bind(status, Number(b.id)).run();
    else if (b.kind === 'word') await env.DB.prepare('UPDATE lj_w SET status = ? WHERE country = ? AND word = ?').bind(status, String(b.c), String(b.word)).run();
    else if (b.kind === 'nick') await env.DB.prepare('UPDATE lj_p SET nick = NULL WHERE pid = ?').bind(String(b.pid)).run();
    return out({ ok: true }, 200, ADMIN_HEAD);
  }

  if (request.headers.get('origin') !== new URL(request.url).origin) return out({ error: 'origin' }, 403);
  const token = String(b.t || '');
  if (!/^[a-f0-9-]{30,40}$/.test(token)) return out({ error: 'token' }, 400);
  if (await limited(env, request)) return out({ error: 'كثّرت اليوم، ارجع بكرة.' }, 429);
  const pid = await hex(token);

  if (b.a === 'forget') {
    await env.DB.prepare('UPDATE lj_p SET nick = NULL, email = NULL WHERE pid = ?').bind(pid).run();
    return out({ ok: true });
  }

  const cc = b.c;
  if (!Object.hasOwn(COUNTRIES, cc)) return out({ error: 'country' }, 400);
  const country = COUNTRIES[cc];

  if (b.a === 'next') {
    const done = new Set((await env.DB.prepare('SELECT word FROM lj_a WHERE pid = ? AND country = ?').bind(pid, cc).all()).results.map((r) => r.word));
    const skip = new Set(Array.isArray(b.skip) ? b.skip.slice(0, 50).map(String) : []);
    const left = (await words(env, cc)).filter((w) => !done.has(w) && !skip.has(w));
    // سؤال تأكد مرة واحدة بعد ثالث إجابة
    const p = await env.DB.prepare('SELECT ok FROM lj_c WHERE pid = ? AND country = ?').bind(pid, cc).first();
    if (done.size >= 3 && !p) {
      const keys = Object.keys(country.known);
      const word = keys[parseInt(pid.slice(0, 4), 16) % keys.length];
      const options = [...new Set(Object.values(country.known))].sort();
      return out({ check: { word, options } });
    }
    if (!left.length) return out({ done: true, count: done.size });
    const word = left[Math.floor(Math.random() * left.length)];
    return out({ word, guess: await guess(env, cc, word), count: done.size, left: left.length });
  }

  if (b.a === 'check') {
    const right = country.known[String(b.word)];
    if (!right) return out({ error: 'word' }, 400);
    await env.DB.prepare('INSERT OR IGNORE INTO lj_c (pid, country, ok) VALUES (?, ?, ?)').bind(pid, cc, b.choice === right ? 1 : 0).run();
    if (b.choice !== right) {
      await env.DB.prepare('INSERT INTO lj_p (pid, country, suspect, created) VALUES (?, ?, 1, ?) ON CONFLICT(pid) DO UPDATE SET suspect = 1').bind(pid, cc, today()).run();
    }
    return out({ ok: true });
  }

  if (b.a === 'answer') {
    const word = String(b.word || '');
    if (!(await words(env, cc)).includes(word)) return out({ error: 'word' }, 400);
    const right = b.right ? 1 : 0;
    const meaning = right ? clean((await env.DB.prepare('SELECT guess FROM lj_g WHERE country = ? AND word = ?').bind(cc, word).first())?.guess, 90) : clean(b.meaning, 90);
    if (!okText(meaning, 2)) return out({ error: 'اكتب المعنى بكلمات واضحة، بدون روابط.' }, 400);
    const region = clean(b.region, 30);
    // بصمة مملّحة للاتصال (لا يُحفظ العنوان نفسه): حتى لا يعتمد شخص واحد إجابته بمتصفحات متعددة
    const iph = (await hex((env.VISITS_KEY || 'lj') + ':' + (request.headers.get('cf-connecting-ip') || pid))).slice(0, 24);
    const ins = await env.DB.prepare('INSERT OR IGNORE INTO lj_a (country, word, pid, right, meaning, norm, iph, ipc, region, created) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(cc, word, pid, right, meaning, norm(meaning), iph, from(request), okText(region) ? region : '', today()).run();
    if (ins.meta.changes) {
      // يُعتمد المعنى إذا اتفق عليه ثلاثة من نفس الدولة، من اتصالات مختلفة، كلها من داخل البلد (إجابة من خارجه تبقى للمراجعة اليدوية)
      const same = right ? ['a.right = 1', []] : ['a.right = 0 AND a.norm = ?', [norm(meaning)]];
      const n = await env.DB.prepare(`SELECT COUNT(DISTINCT CASE WHEN a.ipc = ? THEN a.iph END) home FROM lj_a a LEFT JOIN lj_p p ON p.pid = a.pid WHERE a.country = ? AND a.word = ? AND ${same[0]} AND ${COUNTED}`).bind(cc.toUpperCase(), cc, word, ...same[1]).first();
      if (n.home >= 3) await env.DB.prepare(`UPDATE lj_a SET status = 'approved' WHERE country = ? AND word = ? AND status = 'pending' AND ipc = ? AND ${same[0].replace(/a\./g, '')}`).bind(cc, word, cc.toUpperCase(), ...same[1]).run();
    }
    return out({ ok: true });
  }

  if (b.a === 'suggest') {
    const word = clean(b.word, 25);
    const meaning = clean(b.meaning, 90);
    if (!okText(word, 2) || !okText(meaning, 2)) return out({ error: 'اكتب الكلمة ومعناها بوضوح.' }, 400);
    await env.DB.prepare('INSERT OR IGNORE INTO lj_w (country, word, pid, meaning) VALUES (?, ?, ?, ?)').bind(cc, word, pid, meaning).run();
    return out({ ok: true });
  }

  if (b.a === 'register') {
    const nick = clean(b.nick, 24);
    const email = clean(b.email, 120).toLowerCase();
    if (!okText(nick, 2)) return out({ error: 'اختر اسماً من حرفين أو أكثر، بدون روابط.' }, 400);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return out({ error: 'البريد غير صحيح.' }, 400);
    await env.DB.prepare('INSERT INTO lj_p (pid, country, nick, email, created) VALUES (?, ?, ?, ?, ?) ON CONFLICT(pid) DO UPDATE SET nick = excluded.nick, email = excluded.email, country = excluded.country')
      .bind(pid, cc, nick, email, today()).run();
    return out({ ok: true });
  }

  return out({ error: 'action' }, 400);
}
