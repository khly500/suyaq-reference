// زر «اسأل تطويع»
(function () {
  var css = document.createElement('style');
  css.textContent = 'body.lock .askb,body.lock .askp{display:none}@media(max-width:700px){.askl{display:none}.askb{padding:0!important;width:46px}}.askb{position:fixed;left:14px;bottom:14px;z-index:60;font:inherit;font-weight:700;font-size:14.5px;cursor:pointer;border:0;border-radius:999px;min-width:46px;height:46px;padding:0 14px;display:flex;align-items:center;justify-content:center;gap:8px;background:#5B3DF5;color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.35)}' +
    '.askp{--ap:var(--s1,var(--p1,#fff));--af:var(--s2,var(--p2,#F4F3FB));--al:var(--ln,var(--bd,#E4E2F2));--at:var(--tx,#1A1638);--am:var(--mu,var(--mut,#4C4870));--aa:var(--em,var(--ac,#5B3DF5));--ai:var(--em-ink,var(--acink,#fff));position:fixed;left:14px;bottom:72px;z-index:60;width:min(376px,calc(100vw - 28px));max-height:min(560px,calc(100vh - 100px));display:flex;flex-direction:column;overflow:hidden;background:var(--ap);color:var(--at);border:1px solid var(--al);border-radius:22px;box-shadow:0 24px 60px -12px rgba(24,14,72,.35),0 4px 14px rgba(24,14,72,.12);direction:rtl;text-align:right;font-size:14.5px;line-height:1.7;transform-origin:bottom left;animation:askin .18s ease-out}' +
    '@keyframes askin{from{opacity:0;transform:translateY(8px) scale(.97)}}@media(prefers-reduced-motion:reduce){.askp{animation:none}}' +
    '.askp::before{content:"";height:4px;flex:none;background:linear-gradient(90deg,#e8407a,#7c4dff,#2f7df6,#19a974,#f5b301,#f26b1d,#e5484d)}' +
    '.askp[hidden]{display:none}' +
    '.askp header{display:flex;align-items:center;gap:11px;padding:12px 16px;border:0;border-bottom:1px solid var(--al);margin:0;position:static;background:none}' +
    '.askp .ava{width:38px;height:38px;flex:none;border-radius:12px;display:grid;place-items:center;font-weight:800;font-size:20px;color:#fff;background:linear-gradient(135deg,#5B3DF5,#b14cf0)}' +
    '.askp .ttl{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.45}.askp .ttl b{font-size:15.5px}.askp .ttl small{color:var(--am);font-size:12px}' +
    '.askp header button{width:32px;height:32px;flex:none;display:grid;place-items:center;font:inherit;font-size:20px;line-height:1;background:none;border:0;border-radius:10px;color:var(--am);cursor:pointer}.askp header button:hover{background:var(--af);color:var(--at)}' +
    '.askp .log{overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;min-height:120px}' +
    '.askp .bot,.askp .me{max-width:88%;padding:10px 14px;border-radius:16px;animation:askin .18s ease-out}' +
    '.askp .bot{align-self:flex-start;background:var(--af);border-start-start-radius:5px}' +
    '.askp .me{align-self:flex-end;background:var(--aa);color:var(--ai);border-start-end-radius:5px;white-space:pre-wrap}' +
    '.askp .bot a{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:8px;background:var(--ap);border:1px solid var(--al);border-radius:12px;padding:9px 12px;color:var(--at);text-decoration:none;font-weight:600}.askp .bot a:hover{border-color:var(--aa)}.askp .bot a small{color:var(--am);font-weight:400;font-size:12px;flex:none}' +
    '.askp form{display:flex;align-items:center;gap:8px;margin:0 12px;padding:5px;border:1px solid var(--al);border-radius:999px;background:var(--af)}.askp form:focus-within{border-color:var(--aa);box-shadow:0 0 0 3px rgba(124,77,255,.18)}' +
    '.askp input{flex:1;min-width:0;font:inherit;font-size:16px;background:none;color:var(--at);border:0;outline:0;box-shadow:none;padding:6px 12px}.askp input:focus,.askp input:focus-visible{outline:0;box-shadow:none;border:0}' +
    '.askp form button{width:38px;height:38px;flex:none;display:grid;place-items:center;border:0;border-radius:50%;background:var(--aa);color:var(--ai);padding:0;cursor:pointer;transition:transform .12s}.askp form button:hover{transform:scale(1.06)}.askp form button:disabled{opacity:.45;cursor:default}' +
    '.askp .note{font-size:11.5px;color:var(--am);text-align:center;padding:8px 14px 11px}';
  css.textContent += '.askp .log{scrollbar-width:thin;scrollbar-color:var(--al) transparent}' +
    '.askp .chips{display:flex;flex-wrap:wrap;gap:7px;flex:none}.askp .chips button{font:inherit;font-size:13px;background:var(--ap);color:var(--aa);border:1px solid var(--al);border-radius:999px;padding:5px 12px;cursor:pointer}.askp .chips button:hover{border-color:var(--aa);background:var(--af)}' +
    '.askp .dots{display:inline-flex;gap:5px;padding:5px 2px}.askp .dots i{width:7px;height:7px;border-radius:50%;background:var(--am);animation:askdot 1s infinite}.askp .dots i:nth-child(2){animation-delay:.15s}.askp .dots i:nth-child(3){animation-delay:.3s}@keyframes askdot{0%,60%,100%{opacity:.3;transform:none}30%{opacity:1;transform:translateY(-4px)}}' +
    '.askb{background-image:linear-gradient(135deg,#5B3DF5,#9d4cf2)!important;border:0!important;color:#fff!important;transition:transform .15s}.askb:hover{transform:translateY(-2px)}';
  document.head.appendChild(css);

  var el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  var btn = el('button', 'askb', ''); btn.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg><span class="askl">اسأل تطويع</span>'; btn.setAttribute('aria-label', 'اسأل تطويع'); btn.type = 'button'; btn.setAttribute('aria-expanded', 'false');
  var panel = el('div', 'askp'); panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'اسأل تطويع');
  var head = el('header'), ttl = el('span', 'ttl');
  ttl.append(el('b', '', 'اسأل تطويع'), el('small', '', 'يوصلك للي تبيه في الموقع'));
  head.append(el('span', 'ava', 'ت'), ttl);
  var close = el('button', '', '×'); close.type = 'button'; close.setAttribute('aria-label', 'إغلاق'); head.appendChild(close);
  var log = el('div', 'log'); log.setAttribute('aria-live', 'polite');
  log.appendChild(el('div', 'bot', 'هلا 👋 قل لي وش تبي، وأوصلك له.'));
  var chips = el('div', 'chips');
  ['أبي أرد على عميل زعلان', 'أحسب تكلفة التوكنز', 'أرفع تطبيق للآيفون'].forEach(function (t) {
    var c = el('button', '', t); c.type = 'button';
    c.onclick = function () { input.value = t; form.requestSubmit(); };
    chips.appendChild(c);
  });
  log.appendChild(chips);
  var form = el('form'), input = el('input'), go = el('button');
  go.setAttribute('aria-label', 'أرسل');
  go.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="m11 6-6 6 6 6"/></svg>';
  input.maxLength = 300; input.placeholder = 'اكتب هنا…'; input.setAttribute('aria-label', 'سؤالك');
  form.append(input, go);
  panel.append(head, log, form, el('div', 'note', 'مساعد آلي يخطئ أحياناً. لا تكتب بيانات شخصية.'));
  document.body.append(btn, panel);

  function toggle(open) { panel.hidden = !open; btn.setAttribute('aria-expanded', String(open)); if (open) input.focus(); }
  btn.onclick = function () { toggle(panel.hidden); };
  close.onclick = function () { toggle(false); };
  panel.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Escape') toggle(false); });

  var busy = false;
  form.onsubmit = function (e) {
    e.preventDefault();
    var q = input.value.trim();
    if (!q || busy) return;
    busy = true; go.disabled = true; input.value = ''; chips.remove();
    log.appendChild(el('div', 'me', q));
    var wait = el('div', 'bot'); wait.innerHTML = '<span class="dots" aria-label="أدور لك"><i></i><i></i><i></i></span>'; log.appendChild(wait); log.scrollTop = log.scrollHeight;
    fetch('/api/ask', { method: 'POST', body: JSON.stringify({ q: q }) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        wait.textContent = d.reply || 'ما قدرت أجاوب.';
        (d.links || []).forEach(function (l) {
          var a = el('a', '', l.title); a.href = l.url; a.appendChild(el('small', '', l.kind)); wait.appendChild(a);
        });
      }, function () { wait.textContent = 'تعذّر الاتصال. جرّب مرة ثانية.'; })
      .then(function () { busy = false; go.disabled = false; log.scrollTop = wait.previousSibling.offsetTop - log.offsetTop - 12; });
  };
})();
