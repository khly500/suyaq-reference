// السيرة الذاتية: يرتب ما يكتبه الزائر في أقسام، ويرسمها في المتصفح
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
(function (root) {
  var clean = function (s) { return String(s == null ? '' : s).trim(); };
  var lines = function (s) { return clean(s).split('\n').map(function (x) { return x.replace(/^[\s\-•·*]+/, '').trim(); }).filter(Boolean); };

  // values: الحقول المفردة، و exp: قائمة خبرات {job, place, when, tasks}
  function model(v) {
    var out = { name: clean(v.name), title: clean(v.title), contact: [v.phone, v.email, v.city, v.link].map(clean).filter(Boolean), sections: [] };
    var add = function (title, items) { if (items.length) out.sections.push({ title: title, items: items }); };
    add('نبذة', clean(v.summary) ? [{ text: clean(v.summary) }] : []);
    add('الخبرات العملية', (v.exp || []).map(function (e) {
      return { head: [clean(e.job), clean(e.place)].filter(Boolean).join(' · '), sub: clean(e.when), bullets: lines(e.tasks) };
    }).filter(function (e) { return e.head || e.bullets.length; }));
    var list = function (title, value) { var l = lines(value); add(title, l.length ? [{ bullets: l }] : []); };
    list('التعليم', v.education);
    list('الدورات والشهادات', v.courses);
    add('المهارات', lines(v.skills).length ? [{ text: lines(v.skills).join('، ') }] : []);
    add('اللغات', lines(v.languages).length ? [{ text: lines(v.languages).join('، ') }] : []);
    return out;
  }
  function plain(m) {
    var t = [m.name, m.title, m.contact.join(' | ')].filter(Boolean);
    m.sections.forEach(function (s) {
      t.push('', s.title);
      s.items.forEach(function (i) {
        if (i.head) t.push(i.head + (i.sub ? ' (' + i.sub + ')' : ''));
        if (i.text) t.push(i.text);
        (i.bullets || []).forEach(function (b) { t.push('- ' + b); });
      });
    });
    return t.join('\n');
  }

  var api = { model: model, plain: plain };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  var box = document.querySelector('[data-cv]');
  if (!box) return;
  var paper = document.querySelector('.cv-paper');
  var copy = document.querySelector('[data-copy]');
  var el = function (tag, text, cls) { var x = document.createElement(tag); if (text) x.textContent = text; if (cls) x.className = cls; return x; };
  var current;

  function read() {
    var v = { exp: [] };
    box.querySelectorAll('[name]').forEach(function (x) { if (!x.closest('.cv-exp')) v[x.name] = x.value; });
    box.querySelectorAll('.cv-exp').forEach(function (b) {
      var e = {};
      b.querySelectorAll('[name]').forEach(function (x) { e[x.name] = x.value; });
      v.exp.push(e);
    });
    return v;
  }
  function paint() {
    current = model(read());
    paper.textContent = '';
    paper.appendChild(el('h2', current.name || 'اسمك هنا', 'cv-name'));
    if (current.title) paper.appendChild(el('p', current.title, 'cv-title'));
    if (current.contact.length) {
      var c = el('p', '', 'cv-contact');
      current.contact.forEach(function (x) { var s = el('bdi', x); c.appendChild(s); });
      paper.appendChild(c);
    }
    current.sections.forEach(function (s) {
      paper.appendChild(el('h3', s.title));
      s.items.forEach(function (i) {
        if (i.head) { var h = el('p', '', 'cv-head'); h.appendChild(el('b', i.head)); if (i.sub) h.appendChild(el('span', i.sub)); paper.appendChild(h); }
        if (i.text) paper.appendChild(el('p', i.text));
        if (i.bullets && i.bullets.length) { var u = el('ul'); i.bullets.forEach(function (b) { u.appendChild(el('li', b)); }); paper.appendChild(u); }
      });
    });
  }
  box.addEventListener('input', paint);
  document.querySelector('[data-add]').addEventListener('click', function () {
    var all = box.querySelectorAll('.cv-exp');
    var n = all[all.length - 1].cloneNode(true);
    n.querySelectorAll('[name]').forEach(function (x) { x.value = ''; });
    all[all.length - 1].after(n);
    paint();
  });
  copy.addEventListener('click', function () {
    navigator.clipboard.writeText(plain(current)).then(function () {
      copy.textContent = 'انتسخت ✓';
      setTimeout(function () { copy.textContent = 'نسخ النص'; }, 1500);
    });
  });
  document.querySelector('[data-print]').addEventListener('click', function () { window.print(); });
  paint();
})(this);
