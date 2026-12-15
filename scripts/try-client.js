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

  var box = el('details', { id: 'byo', style: 'margin:14px 0;border:1px solid var(--bd);border-radius:12px;padding:10px 14px' });
  box.appendChild(el('summary', { style: 'cursor:pointer;font-weight:600' }, 'جرّب بمفتاحك: بدون حد، وقارن بين نموذجين'));
  box.appendChild(el('p', { class: 'lead', style: 'font-size:13.5px' }, 'مفتاحك يبقى في متصفحك ويُرسل مباشرة للخدمة التي تختارها، ولا يمر على خوادم تطويع. الاستخدام يُحسب على حسابك عندهم.'));
  var grid = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px' });
  var slots = {};
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(STORE) || '{}'); } catch (e) { saved = {}; }
  ['A', 'B'].forEach(function (id) {
    var c = el('div'), sp = el('select', { 'aria-label': 'الخدمة ' + id }), key = el('input', { type: 'password', placeholder: 'المفتاح', autocomplete: 'off', 'aria-label': 'المفتاح ' + id, style: 'width:100%;box-sizing:border-box;direction:ltr' }), md = el('select', { 'aria-label': 'النموذج ' + id }), ld = el('button', { type: 'button', class: 'btn' }, 'حمّل النماذج'), msg = el('div', { style: 'font-size:13px;min-height:1.2em' });
    var none = el('option', { value: '' }, id === 'A' ? 'اختر الخدمة' : 'بدون (نموذج واحد فقط)');
    sp.appendChild(none);
    for (var k in P) sp.appendChild(el('option', { value: k }, P[k]));
    md.appendChild(el('option', { value: '' }, 'حمّل النماذج أول'));
    var mx = el('input', { type: 'text', placeholder: 'أو اكتب اسم نموذج آخر', autocomplete: 'off', 'aria-label': 'نموذج آخر ' + id, style: 'width:100%;box-sizing:border-box;direction:ltr' });
    var s = saved[id] || {};
    if (s.p) sp.value = s.p;
    if (s.k) key.value = s.k;
    if (s.m) mx.value = s.m;
    ld.addEventListener('click', async function () {
      if (!sp.value || !key.value.trim()) { msg.textContent = 'اختر الخدمة وأدخل المفتاح.'; return; }
      msg.textContent = 'جاري التحميل…'; ld.disabled = true;
      try {
        var ids = await listModels(sp.value, key.value.trim());
        md.textContent = '';
        ids.forEach(function (m) { md.appendChild(el('option', { value: m }, m)); });
        if (s.m && ids.indexOf(s.m) >= 0) md.value = s.m;
        msg.textContent = ids.length ? 'تم: ' + ids.length + ' نموذج.' : 'ما لقيت نماذج.';
      } catch (e) { msg.textContent = e.message || 'تعذّر الاتصال.'; }
      ld.disabled = false;
    });
    [sp, key, md, mx, ld, msg].forEach(function (x) { c.appendChild(x); c.appendChild(el('div', { style: 'height:6px' })); });
    grid.appendChild(c);
    slots[id] = { sp: sp, key: key, md: md, mx: mx };
  });
  box.appendChild(grid);
  var rem = el('input', { type: 'checkbox', id: 'byo-rem' });
  var remL = el('label', { for: 'byo-rem', style: 'display:block;margin:8px 0;font-size:13.5px' }, ' تذكّر المفتاح في هذا المتصفح فقط');
  remL.insertBefore(rem, remL.firstChild);
  rem.checked = !!(saved.A && saved.A.k);
  box.appendChild(remL);
  var run = el('button', { type: 'button', class: 'btn pri' }, 'شغّل');
  box.appendChild(run);
  var res = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-top:12px', 'aria-live': 'polite' });
  box.appendChild(res);
  out.parentNode.insertBefore(box, out.nextSibling);

  run.addEventListener('click', async function () {
    var text = getText().trim();
    if (/\{\{[^}]+\}\}/.test(text)) { res.textContent = 'املأ المتغيرات في الأعلى أول.'; return; }
    var jobs = [];
    ['A', 'B'].forEach(function (id) {
      var s = slots[id];
      var mn = s.mx.value.trim() || s.md.value;
      if (s.sp.value && s.key.value.trim() && mn) jobs.push({ id: id, p: s.sp.value, k: s.key.value.trim(), m: mn });
    });
    if (!jobs.length) { res.textContent = 'اختر خدمة وأدخل المفتاح، ثم اختر نموذجاً من القائمة أو اكتب اسمه.'; return; }
    var data = {};
    ['A', 'B'].forEach(function (id) { var s = slots[id]; data[id] = { p: s.sp.value, k: rem.checked ? s.key.value.trim() : '', m: s.mx.value.trim() || s.md.value }; });
    try { if (rem.checked) localStorage.setItem(STORE, JSON.stringify(data)); else localStorage.removeItem(STORE); } catch (e) {}
    res.textContent = '';
    run.disabled = true;
    await Promise.all(jobs.map(async function (j) {
      var card = el('div', { style: 'border:1px solid var(--bd);border-radius:10px;padding:10px' });
      card.appendChild(el('div', { style: 'font-weight:600;margin-bottom:6px;direction:ltr;text-align:left' }, P[j.p] + ' · ' + j.m));
      var t = el('pre', { class: 'ar', style: 'white-space:pre-wrap;margin:0' }, 'جاري التجربة…');
      card.appendChild(t); res.appendChild(card);
      try { t.textContent = (await ask(j.p, j.k, j.m, text)) || '(رد فاضي)'; } catch (e) { t.textContent = e.message || 'تعذّر الاتصال.'; }
    }));
    run.disabled = false;
  });
}

window.TwTry = { mount: function (btn, out, getText) { mountTry(btn, out, getText); mountByo(out, getText); } };
(function () {
  var btn = document.getElementById('try'), out = document.getElementById('try-out'), body = document.getElementById('body');
  if (btn && out && body) window.TwTry.mount(btn, out, function () { return body.innerText; });
})();
