// واجهة محادثة «المساعد السعودي». المحادثة تبقى في الصفحة فقط وتروح إذا سكرتها.
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
(() => {
  const $ = (id) => document.getElementById(id);
  const PLACE = {
    rest: ['🍔 مطعم', 'مرحبا، حياك الله في المطعم. كيف أقدر أخدمك؟', 'أبي برجر لحم'],
    cafe: ['☕ كوفي', 'مرحبا، حياك الله. وش تحب تشرب؟', 'وش عندكم قهوة؟'],
    shop: ['🛍️ متجر', 'مرحبا، حياك الله في المتجر. كيف أقدر أخدمك؟', 'عندكم سماعة؟'],
    clinic: ['🏥 عيادة', 'مرحبا، حياك الله في العيادة. كيف أقدر أخدمك؟', 'أبي موعد أسنان'],
    salon: ['💈 حلاق', 'مرحبا، حياك الله. تبي تحجز؟', 'أبي أحجز حلاقة'],
    chalet: ['🏕️ شاليه', 'مرحبا، حياك الله. تبي تحجز الشاليه؟', 'كم سعر الليلة؟'],
    laundry: ['🧺 مغسلة', 'مرحبا، حياك الله في المغسلة. كيف أقدر أخدمك؟', 'كم غسيل الثوب؟'],
    chat: ['💬 سوالف', 'مرحبا، وش أخبارك؟', 'وش رايك بالقهوة السعودية؟'],
  };
  let kind = 'rest', history = [], busy = false, round = 0;

  function bubble(text, me) {
    const d = document.createElement('div');
    d.className = me ? 'b me' : 'b';
    d.textContent = text;
    $('chat').appendChild(d);
    $('chat').scrollTop = $('chat').scrollHeight;
    return d;
  }

  function start(k) {
    kind = k; history = []; busy = false; round++;
    $('chat').textContent = '';
    bubble(PLACE[k][1]);
    $('where').textContent = PLACE[k][0];
    $('msg').placeholder = 'اكتب له… مثل: ' + PLACE[k][2];
    $('box').hidden = false;
    for (const b of document.querySelectorAll('[data-kind]')) {
      b.classList.toggle('on', b.dataset.kind === k);
      b.setAttribute('aria-pressed', String(b.dataset.kind === k));
    }
    $('say').querySelector('button').disabled = false;
  }

  async function send(e) {
    e.preventDefault();
    const text = $('msg').value.trim();
    if (!text || busy) return;
    const mine = round;
    busy = true;
    $('msg').value = '';
    bubble(text, true);
    history.push({ role: 'user', content: text });
    const wait = bubble('…');
    let reply = null, limit = false;
    try {
      const r = await fetch('/api/mosaed', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind, history: history.slice(-12) }) });
      const d = await r.json();
      reply = d.reply; limit = d.limit;
    } catch { /* انقطاع الشبكة */ }
    if (mine !== round) return; // غيّر المكان أثناء الانتظار
    if (reply) {
      wait.textContent = reply;
      history.push({ role: 'assistant', content: reply });
    } else {
      history.pop();
      wait.textContent = limit ? 'خلصت ردود اليوم، حياك بكرة 🌷' : 'ما وصلني ردك، أرسلها مرة ثانية.';
      if (!limit) $('msg').value = text;
    }
    busy = false;
    $('chat').scrollTop = $('chat').scrollHeight;
  }

  for (const b of document.querySelectorAll('[data-kind]')) b.addEventListener('click', () => { start(b.dataset.kind); $('box').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  $('say').addEventListener('submit', send);
  $('again').addEventListener('click', () => start(kind));
  $('pick').hidden = false;
})();
