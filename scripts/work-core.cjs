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

  var api = { weighted: weighted, num: num, service: service, endOfService: endOfService, leave: leave, gosiRate: gosiRate, net: net };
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
  paint();
})(this);
