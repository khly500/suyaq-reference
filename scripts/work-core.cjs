// حاسبات العمل: مكافأة نهاية الخدمة، الإجازة السنوية، الراتب بعد التأمينات. في المتصفح وفي الفحص
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
(function (root) {
  var latin = function (s) {
    return String(s).replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x660); })
      .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x6F0); });
  };
  var num = function (s) {
    var n = Number(latin(s == null ? '' : s).replace(/[,٬\s]/g, '').replace('٫', '.'));
    return isFinite(n) && n >= 0 ? n : 0;
  };
  var round = function (n) { return Math.round((n + 1e-9) * 100) / 100; };
  var parse = function (s) { var d = new Date(s + 'T00:00:00Z'); return isNaN(d) ? null : d; };

  function addMonths(d, n) {
    var x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1));
    var last = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate();
    x.setUTCDate(Math.min(d.getUTCDate(), last));
    return x;
  }
  // مدة الخدمة من أول يوم عمل إلى آخر يوم عمل (شاملاً)
  function service(start, end) {
    var a = parse(start), b = parse(end);
    if (!a || !b || b < a) return null;
    var stop = new Date(+b + 864e5), months = 0;
    while (addMonths(a, months + 1) <= stop) months++;
    var days = Math.round((stop - addMonths(a, months)) / 864e5);
    var y = Math.floor(months / 12), m = months % 12;
    return { y: y, m: m, d: days, years: y + m / 12 + days / 365 };
  }

  // المادتان 84 و85 و87 و80. reason: full | resign | none
  function endOfService(wage, years, reason) {
    var full = wage * (0.5 * Math.min(years, 5) + Math.max(years - 5, 0));
    var share = 1;
    if (reason === 'none') share = 0;
    else if (reason === 'resign') share = years < 2 ? 0 : years <= 5 ? 1 / 3 : years < 10 ? 2 / 3 : 1;
    return { full: round(full), share: share, amount: round(full * share) };
  }

  // المادتان 109 و111. الشهر 30 يوماً (المادة 2)
  function leave(years, carried, taken, wage) {
    var yearly = years >= 5 ? 30 : 21;
    var part = years - Math.floor(years);
    var accrued = yearly * part;
    var balance = Math.max(carried + accrued - taken, 0);
    return { yearly: yearly, accrued: round(accrued), balance: round(balance), value: round(balance * wage / 30) };
  }

  // نسبة المشترك. kind: old (مشترك قبل 3 يوليو 2024) | new | foreign
  function gosiRate(kind, today) {
    if (kind === 'foreign') return 0;
    var pension = 9;
    if (kind === 'new') {
      [['2025-07-01', 9.5], ['2026-07-01', 10], ['2027-07-01', 10.5], ['2028-07-01', 11]].forEach(function (s) { if (today >= s[0]) pension = s[1]; });
    }
    return pension + 0.75;
  }
  function net(basic, housing, other, kind, today) {
    var rate = gosiRate(kind, today);
    var base = Math.min(basic + housing, 45000);
    var cut = base * rate / 100;
    return { rate: rate, base: round(base), cut: round(cut), total: round(basic + housing + other), net: round(basic + housing + other - cut) };
  }

  // النسبة الموزونة: مجموع (الدرجة × الوزن). الأوزان مجموعها 100
  function weighted(scores, weights) {
    var sum = 0, total = 0, missing = false;
    for (var i = 0; i < weights.length; i++) {
      if (!weights[i]) continue;
      if (scores[i] === '' || scores[i] == null) missing = true;
      var v = num(scores[i]);
      if (v > 100) return { error: 'كل درجة من 100' };
      sum += v * weights[i];
      total += weights[i];
    }
    if (total !== 100) return { error: 'مجموع الأوزان لازم يكون 100، وهو الآن ' + total };
    if (missing) return null;
    return { value: round(sum / 100) };
  }

  // الزكاة: النصاب أقل النصابين (85 غ ذهب أو 595 غ فضة)، والمقدار ربع العشر
  function zakat(money, goldGram, silverGram) {
    var list = [];
    if (goldGram > 0) list.push(85 * goldGram);
    if (silverGram > 0) list.push(595 * silverGram);
    if (!list.length) return null;
    var nisab = Math.min.apply(null, list);
    return { nisab: round(nisab), due: money >= nisab ? round(money / 40) : 0 };
  }

  // تقويم أم القرى
  var HF = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura-nu-latn', { timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric' });
  function g2h(t) {
    var p = {};
    HF.formatToParts(new Date(t)).forEach(function (x) { if (x.type !== 'literal') p[x.type] = parseInt(x.value, 10); });
    return { y: p.year || p.relatedYear, m: p.month, d: p.day };
  }
  function h2g(y, m, d) {
    if (!(y >= 1343 && y <= 1500 && m >= 1 && m <= 12 && d >= 1 && d <= 30)) return null;
    var guess = Date.UTC(622, 6, 19) + Math.round((y - 1) * 354.36708 + (m - 1) * 29.53059 + d - 1) * 864e5;
    for (var k = -6; k <= 6; k++) {
      var h = g2h(guess + k * 864e5);
      if (h.y === y && h.m === m && h.d === d) return new Date(guess + k * 864e5).toISOString().slice(0, 10);
    }
    return null;
  }

  // العمر بالتقويمين
  function age(birth, today) {
    var s = service(birth, today);
    var a = parse(birth), b = parse(today);
    if (!s || !a || !b) return null;
    var g = service(birth, new Date(+b - 864e5).toISOString().slice(0, 10)) || { y: 0, m: 0, d: 0 };
    var hb = g2h(+a), ht = g2h(+b);
    var months = (ht.y - hb.y) * 12 + ht.m - hb.m - (ht.d < hb.d ? 1 : 0);
    var at = function (n) {
      var i = hb.m - 1 + n, y = hb.y + Math.floor(i / 12), m = i % 12 + 1;
      return h2g(y, m, hb.d) || h2g(y, m, 29);
    };
    var anchor = at(months);
    var hijri = anchor ? { y: Math.floor(months / 12), m: months % 12, d: Math.round((b - parse(anchor)) / 864e5) } : null;
    var total = Math.round((b - a) / 864e5);
    var next = null;
    for (var y = b.getUTCFullYear(); next === null; y++) {
      var c = addMonths(a, (y - a.getUTCFullYear()) * 12);
      if (c >= b) next = Math.round((c - b) / 864e5);
    }
    return { greg: { y: g.y, m: g.m, d: g.d }, hijri: hijri, days: total, next: next };
  }

  var api = { zakat: zakat, g2h: g2h, h2g: h2g, age: age, weighted: weighted, num: num, service: service, endOfService: endOfService, leave: leave, gosiRate: gosiRate, net: net };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  var box = document.querySelector('[data-work]');
  if (!box) return;
  var kind = box.getAttribute('data-work');
  var out = box.querySelector('output');
  var val = function (n) { var x = box.querySelector('[name="' + n + '"]'); return x ? x.value : ''; };
  var fmt = function (n) { return n.toLocaleString('en-US', { maximumFractionDigits: 2 }); };
  var riyal = function (n) { return '<bdi dir="ltr">' + fmt(n) + '</bdi> ريال'; };
  var row = function (a, b) { return '<div class="wk-r"><span>' + a + '</span><b>' + b + '</b></div>'; };
  var big = function (a, b) { return '<div class="wk-big"><span>' + a + '</span><b>' + b + '</b></div>'; };
  var today = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);

  function paint() {
    var html = '';
    if (kind === 'eos') {
      var s = service(val('start'), val('end')), w = num(val('wage'));
      if (s && w) {
        var r = endOfService(w, s.years, val('reason'));
        html = big('المكافأة المستحقة', riyal(r.amount)) + row('مدة الخدمة', 'سنوات: ' + s.y + ' · أشهر: ' + s.m + ' · أيام: ' + s.d) + row('المكافأة الكاملة', riyal(r.full)) + row('المستحق منها', r.share === 1 ? 'كاملة' : r.share === 0 ? 'لا شيء' : r.share < 0.5 ? 'الثلث' : 'الثلثان');
      }
    } else if (kind === 'leave') {
      var sv = service(val('start'), val('end')), wg = num(val('wage'));
      if (sv) {
        var l = leave(sv.years, num(val('carried')), num(val('taken')), wg);
        html = big('رصيد إجازتك', '<bdi dir="ltr">' + fmt(l.balance) + '</bdi> يوم') + row('استحقاقك السنوي', l.yearly + ' يوماً') + row('المستحق من سنتك الحالية', fmt(l.accrued) + ' يوم') + (wg ? row('قيمة الرصيد لو تركت العمل', riyal(l.value)) : '');
      }
    } else if (kind === 'net') {
      var basic = num(val('basic'));
      if (basic) {
        var n = net(basic, num(val('housing')), num(val('other')), val('kind'), today);
        html = big('راتبك بعد الخصم', riyal(n.net)) + row('إجمالي الراتب', riyal(n.total)) + row('خصم التأمينات (' + fmt(n.rate) + '٪)', riyal(n.cut)) + row('الأجر الخاضع للتأمينات', riyal(n.base));
      }
    }
    else if (kind === 'zakat') {
      var money = num(val('money'));
      var z = zakat(money, num(val('gold')), num(val('silver')));
      if (money && z) html = big('زكاتك', riyal(z.due)) + row('النصاب اليوم', riyal(z.nisab)) + (z.due ? '' : row('الحكم', 'مالك أقل من النصاب، فلا زكاة فيه'));
    } else if (kind === 'age') {
      var ag = val('birth') ? age(val('birth'), today) : null;
      var parts = function (x) { return 'سنوات: ' + x.y + ' · أشهر: ' + x.m + ' · أيام: ' + x.d; };
      if (ag) html = big('عمرك بالميلادي', parts(ag.greg)) + (ag.hijri ? big('عمرك بالهجري', parts(ag.hijri)) : '') + row('عدد الأيام اللي عشتها', fmt(ag.days)) + row('باقي على يوم ميلادك', ag.next === 0 ? 'اليوم' : fmt(ag.next) + ' يوم');
    } else if (kind === 'h2g') {
      var hd = num(val('hday')), hm = num(val('hmonth')), hy = num(val('hyear'));
      if (hd && hy >= 1000) {
        var g = h2g(hy, hm, hd);
        html = g ? big('الموافق بالميلادي', new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(g + 'T00:00:00Z'))) + row('بالأرقام', '<bdi dir="ltr">' + g + '</bdi>') : row('انتبه', 'هذا التاريخ غير موجود في تقويم أم القرى');
      }
    }
    else if (kind === 'ratio') {
      var keys = ['school', 'gat', 'tahsili', 'step'];
      var res = weighted(keys.map(val), keys.map(function (k) { return num(val('w_' + k)); }));
      if (res) html = res.error ? row('انتبه', res.error) : big('نسبتك الموزونة', '<bdi dir="ltr">' + fmt(res.value) + '%</bdi>');
    }
    out.innerHTML = html;
  }
  var end = box.querySelector('[name="end"]');
  if (end && !end.value) end.value = today;
  var pick = box.querySelector('[name="preset"]');
  function fill() {
    if (!pick || !pick.value) return;
    pick.value.split(',').forEach(function (w, i) { box.querySelector('[name="w_' + ['school', 'gat', 'tahsili', 'step'][i] + '"]').value = w; });
  }
  if (pick) {
    fill();
    pick.addEventListener('change', function () { fill(); paint(); });
    box.addEventListener('input', function (e) { if (/^w_/.test(e.target.name)) pick.value = ''; });
  }
  box.addEventListener('input', paint);
  box.addEventListener('change', paint);
  paint();
})(this);
