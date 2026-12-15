// بطاقات التهنئة والدعوة: ترسم الصورة في المتصفح على canvas
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
(function (root) {
  var W = 1080, H = 1350;
  var THEMES = {
    night: { name: 'كحلي وذهبي', bg: ['#14213d', '#0b1226'], ink: '#ffffff', accent: '#e8c37a' },
    green: { name: 'أخضر وعاجي', bg: ['#0f4c3a', '#08291f'], ink: '#fbf6ea', accent: '#d9b86c' },
    plum: { name: 'عنابي', bg: ['#5a1a33', '#2c0b18'], ink: '#fff4f0', accent: '#f0b7a4' },
    ivory: { name: 'فاتح', bg: ['#fbf7ee', '#efe5d0'], ink: '#2b2b2b', accent: '#8a6a2f' },
  };
  var CARDS = {
    'eid-al-fitr': { art: 'lanterns', title: 'عيد فطر مبارك', messages: ['تقبل الله منا ومنكم صالح الأعمال', 'كل عام وأنتم بخير', 'أعاده الله عليكم باليمن والبركات'] },
    'eid-al-adha': { art: 'moon', title: 'عيد أضحى مبارك', messages: ['تقبل الله منا ومنكم صالح الأعمال', 'كل عام وأنتم بخير', 'أعاده الله عليكم بالصحة والسرور'] },
    graduation: { art: 'cap', title: 'مبارك التخرج', messages: ['ألف مبروك، ومنها للأعلى إن شاء الله', 'تعبت ونلت، جعله الله فاتحة خير', 'فرحتنا بك كبيرة، وفقك الله فيما هو قادم'] },
    newborn: { art: 'balloons', title: 'مبارك المولود', messages: ['بورك لكم في الموهوب، وشكرتم الواهب، ورُزقتم برّه', 'جعله الله من مواليد السعادة وقرة عين لكم', 'ألف مبروك، أنبته الله نباتاً حسناً'] },
    wedding: { art: 'rings', title: 'زواج مبارك', messages: ['بارك الله لكما وبارك عليكما وجمع بينكما في خير', 'ألف مبروك، وجعل أيامكما كلها فرحاً', 'بالرفاه والبنين وحياة ملؤها المودة'] },
    invitation: { art: 'cup', title: 'دعوة كريمة', invite: true, messages: ['يسرنا ويشرفنا حضوركم', 'حيّاكم على العشاء، وجودكم يكمل فرحتنا', 'نتشرف بدعوتكم لمشاركتنا المناسبة'] },
  };

  // يقسم النص أسطراً بعرض لا يتجاوز max
  function wrap(measure, text, max) {
    var lines = [], line = '';
    String(text).trim().split(/\s+/).forEach(function (w) {
      var next = line ? line + ' ' + w : w;
      if (line && measure(next) > max) { lines.push(line); line = w; } else line = next;
    });
    if (line) lines.push(line);
    return lines;
  }

  var ART = {
    lanterns: function (x, c) {
      [[190, 150, 1], [890, 210, 0.8]].forEach(function (p) {
        var k = p[2], cx = p[0], y = p[1];
        x.beginPath(); x.moveTo(cx, 40); x.lineTo(cx, y); x.stroke();
        x.beginPath(); x.moveTo(cx - 30 * k, y); x.lineTo(cx + 30 * k, y); x.lineTo(cx + 62 * k, y + 70 * k); x.lineTo(cx + 34 * k, y + 160 * k); x.lineTo(cx - 34 * k, y + 160 * k); x.lineTo(cx - 62 * k, y + 70 * k); x.closePath(); x.stroke();
        x.beginPath(); x.ellipse(cx, y + 85 * k, 15 * k, 32 * k, 0, 0, 7); x.fill();
      });
      crescent(x, c, 540, 270, 100);
    },
    moon: function (x, c) {
      crescent(x, c, 540, 250, 130);
      [[300, 180], [790, 160], [250, 340], [850, 330]].forEach(function (p) { dot(x, p[0], p[1], 8); });
    },
    cap: function (x) {
      x.beginPath(); x.moveTo(540, 150); x.lineTo(760, 240); x.lineTo(540, 330); x.lineTo(320, 240); x.closePath(); x.fill();
      x.beginPath(); x.moveTo(420, 285); x.lineTo(420, 375); x.quadraticCurveTo(540, 440, 660, 375); x.lineTo(660, 285); x.stroke();
      x.beginPath(); x.moveTo(720, 256); x.lineTo(720, 380); x.stroke(); dot(x, 720, 398, 18);
    },
    balloons: function (x) {
      [[420, 230, 70], [540, 185, 85], [660, 240, 66]].forEach(function (p) {
        x.beginPath(); x.ellipse(p[0], p[1], p[2] * 0.82, p[2], 0, 0, 7); x.stroke();
        x.beginPath(); x.moveTo(p[0], p[1] + p[2]); x.quadraticCurveTo(p[0] + 30, p[1] + p[2] + 70, 540, 440); x.stroke();
      });
    },
    rings: function (x) {
      x.save(); x.lineWidth = 14;
      [470, 610].forEach(function (cx) { x.beginPath(); x.arc(cx, 280, 110, 0, 7); x.stroke(); });
      x.restore();
      x.beginPath(); x.moveTo(470, 170); x.lineTo(440, 135); x.lineTo(470, 110); x.lineTo(500, 135); x.closePath(); x.fill();
    },
    cup: function (x) {
      x.beginPath(); x.moveTo(440, 260); x.lineTo(640, 260); x.quadraticCurveTo(630, 390, 540, 390); x.quadraticCurveTo(450, 390, 440, 260); x.stroke();
      x.beginPath(); x.arc(650, 300, 34, -1.4, 1.9); x.stroke();
      x.beginPath(); x.moveTo(400, 410); x.lineTo(680, 410); x.stroke();
      [495, 540, 585].forEach(function (cx) { x.beginPath(); x.moveTo(cx, 235); x.bezierCurveTo(cx - 28, 200, cx + 28, 185, cx, 145); x.stroke(); });
    },
  };
  function dot(x, cx, cy, r) { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
  function crescent(x, c, cx, cy, r) {
    x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
    x.save(); x.fillStyle = c.bg[0]; x.beginPath(); x.arc(cx + r * 0.42, cy - r * 0.18, r * 0.86, 0, 7); x.fill(); x.restore();
  }

  // v: {title, message, to, from, date, time, place}
  function draw(x, slug, theme, v) {
    var card = CARDS[slug], c = THEMES[theme] || THEMES.night;
    var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c.bg[0]); g.addColorStop(0.45, c.bg[0]); g.addColorStop(1, c.bg[1]);
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = c.accent; x.fillStyle = c.accent; x.lineWidth = 6; x.lineCap = 'round'; x.lineJoin = 'round';
    x.strokeRect(40, 40, W - 80, H - 80); x.lineWidth = 2; x.strokeRect(58, 58, W - 116, H - 116); x.lineWidth = 6;
    ART[card.art](x, c);
    x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    // نرسم النص، وإذا طال عن المساحة نصغّره حتى يتسع
    var y, k = 1, end = v.from ? 1130 : 1220;
    var put = function (text, size, font, color, gap, dry) {
      var px = Math.round(size * k);
      x.font = font + ' ' + px + 'px ' + (font === '700' ? '"Reem Kufi", ' : '') + '"IBM Plex Sans Arabic", sans-serif';
      x.fillStyle = color;
      wrap(function (s) { return x.measureText(s).width; }, text, W - 200).slice(0, 4).forEach(function (line) { if (!dry) x.fillText(line, W / 2, y, W - 180); y += px * 1.5; });
      y += (gap || 0) * k;
    };
    var body = function (dry) {
      y = 560;
      put(v.title || card.title, 100, '700', c.accent, 20, dry);
      if (v.to) put(v.to, 60, '600', c.ink, 14, dry);
      put(v.message || card.messages[0], 46, '400', c.ink, 30, dry);
      if (card.invite) {
        [v.date && 'اليوم: ' + v.date, v.time && 'الوقت: ' + v.time, v.place && 'المكان: ' + v.place].filter(Boolean).forEach(function (t) { put(t, 40, '600', c.accent, 0, dry); });
      }
    };
    for (body(true); y > end && k > 0.55; body(true)) k -= 0.05;
    body(false);
    if (v.from) { k = 1; y = Math.max(y + 20, 1180); put(v.from, 46, '600', c.ink); }
    x.font = '400 28px "IBM Plex Sans Arabic", sans-serif'; x.fillStyle = c.accent; x.direction = 'ltr';
    x.fillText('tatweea.com', W / 2, H - 76);
  }

  var api = { CARDS: CARDS, THEMES: THEMES, wrap: wrap, draw: draw, W: W, H: H };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  var box = document.querySelector('[data-card]');
  if (!box) return;
  var slug = box.getAttribute('data-card');
  var canvas = box.querySelector('canvas'), x = canvas.getContext('2d');
  var val = function (n) { var f = box.querySelector('[name="' + n + '"]'); return f ? f.value.trim() : ''; };
  var paint = function () {
    draw(x, slug, val('theme'), { title: val('title'), message: val('custom') || val('message'), to: val('to'), from: val('from'), date: val('date'), time: val('time'), place: val('place') });
  };
  box.addEventListener('input', paint);
  box.addEventListener('change', paint);
  paint();
  // الخطوط تتأخر أحياناً، فنعيد الرسم بعد تحميلها
  Promise.all([document.fonts.load('700 100px "Reem Kufi"', 'عيد'), document.fonts.load('400 46px "IBM Plex Sans Arabic"', 'عيد'), document.fonts.load('600 46px "IBM Plex Sans Arabic"', 'عيد')]).then(paint, paint);

  var file = function (done) { canvas.toBlob(function (b) { done(new File([b], 'card-' + slug + '.png', { type: 'image/png' })); }, 'image/png'); };
  box.querySelector('[data-save]').addEventListener('click', function () {
    file(function (f) {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(f); a.download = f.name; a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
    });
  });
  var share = box.querySelector('[data-share]');
  if (navigator.canShare && typeof File === 'function' && navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] })) {
    share.hidden = false;
    share.addEventListener('click', function () { file(function (f) { navigator.share({ files: [f] }).catch(function () {}); }); });
  }
})(this);
