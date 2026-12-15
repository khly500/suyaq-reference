// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
// زر «جرّب هنا» في صفحات البرومبتات: يرسل النص بعد تعبئة المتغيرات، ويعرض الرد نصاً فقط.
function mountTry(btn, out, getText) {
  var busy = false;
  btn.addEventListener('click', async function () {
    if (busy) return;
    var text = getText().trim();
    if (/\{\{[^}]+\}\}/.test(text)) { out.textContent = 'املأ المتغيرات في الأعلى أول، ثم جرّب.'; return; }
    busy = true; btn.disabled = true; out.textContent = 'جاري التجربة…';
    try {
      var r = await fetch('/api/try', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt: text }) });
      var j = await r.json().catch(function () { return {}; });
      if (r.status === 429) out.textContent = 'وصلت حد التجارب اليوم. انسخ البرومبت وجرّبه في أداتك، وارجع بكرة.';
      else if (r.status === 413) out.textContent = j.message || 'البرومبت طويل للتجربة.';
      else if (!r.ok || !j.text) out.textContent = 'تعذّرت التجربة الحين، حاول بعد قليل.';
      else out.textContent = j.text + '\n\n— تجربة سريعة بنموذج مجاني. للنتيجة الأفضل جرّبه في أداتك. تبقى لك ' + j.left + ' من 5 اليوم.';
    } catch (e) { out.textContent = 'تعذّر الاتصال، حاول بعد قليل.'; }
    busy = false; btn.disabled = false;
  });
}

// جرّب بمفتاحك: المفتاح يبقى في المتصفح ويُرسل مباشرة للخدمة، ولا يمر على خوادم تطويع.
function mountByo(out, getText) {
  var P = { anthropic: 'Claude (Anthropic)', openai: 'OpenAI', gemini: 'Gemini (Google)', openrouter: 'OpenRouter (مئات النماذج)', deepseek: 'DeepSeek', groq: 'Groq', mistral: 'Mistral' };
  var BASE = { openai: 'https://api.openai.com/v1', openrouter: 'https://openrouter.ai/api/v1', deepseek: 'https://api.deepseek.com', groq: 'https://api.groq.com/openai/v1', mistral: 'https://api.mistral.ai/v1' };
  var STORE = 'tw_byo';
  function el(tag, attrs, text) { var e = document.createElement(tag); for (var k in (attrs || {})) e.setAttribute(k, attrs[k]); if (text) e.textContent = text; return e; }

  async function listModels(p, key) {
    var r;
    if (p === 'anthropic') r = await fetch('https://api.anthropic.com/v1/models?limit=100', { headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' } });
    else if (BASE[p]) r = await fetch(BASE[p] + '/models', { headers: { authorization: 'Bearer ' + key } });
    else r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': key } });
    if (!r.ok) throw new Error(errText(r.status));
    var j = await r.json();
    if (p === 'anthropic') return (j.data || []).map(function (m) { return m.id; });
    if (BASE[p] && p !== 'openai') return (j.data || []).map(function (m) { return m.id; }).filter(function (id) { return id && !/(embed|whisper|tts|moderation|guard|ocr|rerank)/i.test(id); }).sort();
    if (p === 'openai') return (j.data || []).map(function (m) { return m.id; }).filter(function (id) { return /^(gpt|o\d)/.test(id) && !/(embed|audio|realtime|image|tts|whisper|transcribe|moderation|search|instruct)/.test(id); }).sort();
    return (j.models || []).filter(function (m) { return (m.supportedGenerationMethods || []).indexOf('generateContent') >= 0; }).map(function (m) { return String(m.name).replace(/^models\//, ''); });
  }
  function errText(s) {
    if (s === 401 || s === 403) return 'المفتاح غير صالح أو ما له صلاحية.';
    if (s === 429) return 'تجاوز حسابك الحد عند الخدمة. حاول بعد قليل.';
    return 'تعذّر الطلب (رمز ' + s + ').';
  }
  async function ask(p, key, model, prompt) {
    var r, j;
    if (p === 'anthropic') {
      r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }, body: JSON.stringify({ model: model, max_tokens: 1500, messages: [{ role: 'user', content: prompt }] }) });
      if (!r.ok) throw new Error(errText(r.status));
      j = await r.json();
      return (j.content || []).map(function (c) { return c.text || ''; }).join('');
    }
    if (BASE[p]) {
      r = await fetch(BASE[p] + '/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key }, body: JSON.stringify({ model: model, messages: [{ role: 'user', content: prompt }] }) });
      if (!r.ok) throw new Error(errText(r.status));
      j = await r.json();
      return j.choices && j.choices[0] && j.choices[0].message ? j.choices[0].message.content : '';
    }
    r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }) });
    if (!r.ok) throw new Error(errText(r.status));
    j = await r.json();
    var c = j.candidates && j.candidates[0] && j.candidates[0].content;
    return c && c.parts ? c.parts.map(function (x) { return x.text || ''; }).join('') : '';
  }

  if (!document.getElementById('byo-css')) {
    var st = el('style', { id: 'byo-css' });
    st.textContent = '.byo{--b-bd:var(--bd,var(--ln,#dcdcdc));--b-p1:var(--p1,var(--s1,#fff));--b-p2:var(--p2,var(--s2,#eee));--b-mut:var(--mut,var(--mu,#666));--b-ac:var(--ac,var(--em,#5b3df5));--b-ink:var(--acink,var(--em-ink,#fff));--b-tx:var(--tx,#111);--b-bg:var(--bg,transparent);margin:18px 0;border:1px solid var(--b-bd);border-radius:16px;background:var(--b-p1);overflow:hidden}'
      + '.byo>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:10px;padding:14px 18px;font-weight:700}.byo>summary::-webkit-details-marker{display:none}'
      + '.byo>summary .tag{font-size:12px;font-weight:600;padding:2px 10px;border-radius:999px;background:var(--b-p2);border:1px solid var(--b-bd);color:var(--b-mut)}'
      + '.byo>summary::after{content:"▾";margin-inline-start:auto;opacity:.6;transition:transform .2s}.byo[open]>summary::after{transform:rotate(180deg)}'
      + '.byo-body{padding:2px 18px 18px;border-top:1px solid var(--b-bd)}'
      + '.byo-note{font-size:13px;color:var(--b-mut);margin:14px 0;line-height:1.8}'
      + '.byo-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px}'
      + '.byo-card{border:1px solid var(--b-bd);border-radius:14px;padding:14px 14px 10px;background:var(--b-bg)}'
      + '.byo-card h4{margin:0 0 4px;font-size:14px;display:flex;align-items:center;gap:8px}.byo-card h4 i{font-style:normal;display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--b-ac);color:var(--b-ink);font-size:12px}'
      + '.byo-card h4 small{font-weight:400;color:var(--b-mut);font-size:12px}'
      + '.byo label.f{display:block;font-size:12.5px;color:var(--b-mut);margin:11px 0 4px}'
      + '.byo input[type=text],.byo input[type=password],.byo select{width:100%;height:42px;padding:0 12px;border:1px solid var(--b-bd);border-radius:10px;background:var(--b-p1);color:var(--b-tx);font:inherit;font-size:14px}'
      + '.byo input:focus-visible,.byo select:focus-visible,.byo-run:focus-visible,.byo .mini:focus-visible{outline:2px solid var(--b-ac);outline-offset:1px}'
      + '.byo .ltr{direction:ltr;text-align:left}.byo .row{display:flex;gap:8px}.byo .row select{flex:1;min-width:0}'
      + '.byo .mini{height:42px;padding:0 14px;border:1px solid var(--b-bd);border-radius:10px;background:var(--b-p2);color:var(--b-tx);cursor:pointer;font:inherit;font-size:13px;white-space:nowrap}.byo .mini:disabled{opacity:.6}'
      + '.byo .stt{font-size:12.5px;min-height:1.4em;margin-top:8px;color:var(--b-mut)}.byo .stt.ok{color:var(--b-ac)}.byo .stt.err{color:#d6455d}'
      + '.byo-bar{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin-top:16px}'
      + '.byo-bar label{font-size:13px;color:var(--b-mut);display:flex;align-items:center;gap:8px;cursor:pointer}'
      + '.byo-run{height:44px;padding:0 30px;border:0;border-radius:12px;background:var(--b-ac);color:var(--b-ink);font:inherit;font-weight:700;cursor:pointer}.byo-run:disabled{opacity:.6;cursor:wait}'
      + '.byo-res{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;margin-top:16px}'
      + '.byo-out{border:1px solid var(--b-bd);border-radius:14px;overflow:hidden;background:var(--b-bg)}'
      + '.byo-out .hd{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:10px 14px;background:var(--b-p2);border-bottom:1px solid var(--b-bd);font-size:13px}'
      + '.byo-out .hd b{direction:ltr;unicode-bidi:embed;font-weight:600;overflow-wrap:anywhere}.byo-out .meta{color:var(--b-mut);font-size:12px;display:flex;gap:10px;align-items:center;white-space:nowrap}'
      + '.byo-out .meta button{border:1px solid var(--b-bd);background:var(--b-p1);color:var(--b-tx);border-radius:8px;padding:2px 10px;font:inherit;font-size:12px;cursor:pointer}'
      + '.byo-out .bd{padding:14px;white-space:pre-wrap;line-height:1.9;font-size:15px;max-height:480px;overflow:auto;overflow-wrap:anywhere}.byo-out .bd.wait{color:var(--b-mut)}';
    document.head.appendChild(st);
  }
  var box = el('details', { id: 'byo', class: 'byo' });
  var sm = el('summary'); sm.appendChild(document.createTextNode('جرّب بمفتاحك')); sm.appendChild(el('span', { class: 'tag' }, 'بدون حد')); sm.appendChild(el('span', { class: 'tag' }, 'قارن بين نموذجين'));
  box.appendChild(sm);
  var body2 = el('div', { class: 'byo-body' });
  box.appendChild(body2);
  body2.appendChild(el('p', { class: 'byo-note' }, 'مفتاحك يبقى في متصفحك ويُرسل مباشرة للخدمة التي تختارها، ولا يمر على خوادم تطويع. الاستخدام يُحسب على حسابك عندهم.'));
  var grid = el('div', { class: 'byo-grid' });
  var slots = {};
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(STORE) || '{}'); } catch (e) { saved = {}; }
  function field(label, node, forId) { var w = el('div'); var l = el('label', { class: 'f' }, label); if (forId) l.setAttribute('for', forId); w.appendChild(l); w.appendChild(node); return w; }
  ['A', 'B'].forEach(function (id, idx) {
    var c = el('div', { class: 'byo-card' });
    var h = el('h4'); h.appendChild(el('i', {}, String(idx + 1))); h.appendChild(document.createTextNode(idx ? 'النموذج الثاني' : 'النموذج الأول')); if (idx) h.appendChild(el('small', {}, '(اختياري للمقارنة)'));
    c.appendChild(h);
    var sp = el('select', { id: 'byo-sp' + id }), key = el('input', { type: 'password', id: 'byo-k' + id, class: 'ltr', placeholder: 'ألصق مفتاح API هنا', autocomplete: 'off', spellcheck: 'false' }), md = el('select', { id: 'byo-m' + id }), ld = el('button', { type: 'button', class: 'mini' }, 'حمّل القائمة'), msg = el('div', { class: 'stt', 'aria-live': 'polite' });
    sp.appendChild(el('option', { value: '' }, idx ? 'بدون (نموذج واحد فقط)' : 'اختر الخدمة'));
    for (var k in P) sp.appendChild(el('option', { value: k }, P[k]));
    md.appendChild(el('option', { value: '' }, 'حمّل القائمة أول'));
    var mx = el('input', { type: 'text', id: 'byo-x' + id, class: 'ltr', placeholder: 'مثال: اسم النموذج', autocomplete: 'off', spellcheck: 'false' });
    var s = saved[id] || {};
    if (s.p) sp.value = s.p;
    if (s.k) key.value = s.k;
    if (s.m) mx.value = s.m;
    ld.addEventListener('click', async function () {
      if (!sp.value || !key.value.trim()) { msg.className = 'stt err'; msg.textContent = 'اختر الخدمة وأدخل المفتاح أول.'; return; }
      msg.className = 'stt'; msg.textContent = 'جاري التحميل…'; ld.disabled = true;
      try {
        var ids = await listModels(sp.value, key.value.trim());
        md.textContent = '';
        ids.forEach(function (m) { md.appendChild(el('option', { value: m }, m)); });
        if (s.m && ids.indexOf(s.m) >= 0) md.value = s.m;
        msg.className = 'stt ok'; msg.textContent = ids.length ? 'تم تحميل ' + ids.length + ' نموذج.' : 'ما لقيت نماذج.';
      } catch (e) { msg.className = 'stt err'; msg.textContent = e.message || 'تعذّر الاتصال.'; }
      ld.disabled = false;
    });
    c.appendChild(field('الخدمة', sp, 'byo-sp' + id));
    c.appendChild(field('مفتاح API', key, 'byo-k' + id));
    var row = el('div', { class: 'row' }); row.appendChild(md); row.appendChild(ld);
    c.appendChild(field('النموذج', row, 'byo-m' + id));
    c.appendChild(field('أو اكتب اسم نموذج آخر', mx, 'byo-x' + id));
    c.appendChild(msg);
    grid.appendChild(c);
    slots[id] = { sp: sp, key: key, md: md, mx: mx };
  });
  body2.appendChild(grid);
  var bar = el('div', { class: 'byo-bar' });
  var rem = el('input', { type: 'checkbox', id: 'byo-rem' });
  var remL = el('label', { for: 'byo-rem' }); remL.appendChild(rem); remL.appendChild(document.createTextNode('تذكّر المفتاح في هذا المتصفح فقط'));
  rem.checked = !!(saved.A && saved.A.k);
  var run = el('button', { type: 'button', class: 'byo-run' }, 'شغّل');
  bar.appendChild(remL); bar.appendChild(run);
  body2.appendChild(bar);
  var res = el('div', { class: 'byo-res', 'aria-live': 'polite' });
  body2.appendChild(res);
  out.parentNode.insertBefore(box, out.nextSibling);
  function note(t) { res.textContent = ''; res.appendChild(el('p', { class: 'byo-note', style: 'grid-column:1/-1;margin:0' }, t)); }

  run.addEventListener('click', async function () {
    var text = getText().trim();
    if (/\{\{[^}]+\}\}/.test(text)) { note('املأ المتغيرات في الأعلى أول.'); return; }
    var jobs = [];
    ['A', 'B'].forEach(function (id) {
      var s = slots[id];
      var mn = s.mx.value.trim() || s.md.value;
      if (s.sp.value && s.key.value.trim() && mn) jobs.push({ id: id, p: s.sp.value, k: s.key.value.trim(), m: mn });
    });
    if (!jobs.length) { note('اختر خدمة وأدخل المفتاح، ثم اختر نموذجاً من القائمة أو اكتب اسمه.'); return; }
    var data = {};
    ['A', 'B'].forEach(function (id) { var s = slots[id]; data[id] = { p: s.sp.value, k: rem.checked ? s.key.value.trim() : '', m: s.mx.value.trim() || s.md.value }; });
    try { if (rem.checked) localStorage.setItem(STORE, JSON.stringify(data)); else localStorage.removeItem(STORE); } catch (e) {}
    res.textContent = '';
    run.disabled = true; run.textContent = 'جاري التشغيل…';
    await Promise.all(jobs.map(async function (j) {
      var card = el('div', { class: 'byo-out' });
      var hd = el('div', { class: 'hd' });
      hd.appendChild(el('b', {}, P[j.p].replace(/ \(.*\)$/, '') + ' · ' + j.m));
      var meta = el('span', { class: 'meta' });
      hd.appendChild(meta);
      var t = el('div', { class: 'bd wait' }, 'جاري التجربة…');
      card.appendChild(hd); card.appendChild(t); res.appendChild(card);
      var t0 = Date.now();
      try {
        var txt = (await ask(j.p, j.k, j.m, text)) || '(رد فاضي)';
        t.className = 'bd'; t.textContent = txt;
        meta.appendChild(el('span', {}, ((Date.now() - t0) / 1000).toFixed(1) + ' ث'));
        var cb = el('button', { type: 'button' }, 'نسخ');
        cb.addEventListener('click', function () { try { navigator.clipboard.writeText(txt).then(function () { cb.textContent = 'تم النسخ'; setTimeout(function () { cb.textContent = 'نسخ'; }, 1500); }); } catch (e) {} });
        meta.appendChild(cb);
      } catch (e) { t.className = 'bd'; t.textContent = e.message || 'تعذّر الاتصال.'; }
    }));
    run.disabled = false; run.textContent = 'شغّل';
  });
}

window.TwTry = { mount: function (btn, out, getText) { mountTry(btn, out, getText); mountByo(out, getText); } };
(function () {
  var btn = document.getElementById('try'), out = document.getElementById('try-out'), body = document.getElementById('body');
  if (btn && out && body) window.TwTry.mount(btn, out, function () { return body.innerText; });
})();
