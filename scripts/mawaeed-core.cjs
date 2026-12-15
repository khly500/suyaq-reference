// حساب مواعيد «العدادات»: يعمل في المتصفح وفي البناء، ويختبره scripts/test-mawaeed.mjs
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
(function (root) {
  var DAY = 864e5;
  var utc = function (y, m, d) { return new Date(Date.UTC(y, m - 1, d)); };
  var iso = function (t) { return t.toISOString().slice(0, 10); };
  var parse = function (s) { return new Date(s + 'T00:00:00Z'); };
  // تاريخ اليوم بتوقيت الرياض
  var today = function (now) { return iso(new Date((now || Date.now()) + 3 * 3600e3)); };

  // يوم ثابت كل شهر. shift: الجمعة تتقدم للخميس، والسبت يتأخر للأحد
  function monthly(day, shift, from, count) {
    var out = [], s = parse(from), y = s.getUTCFullYear(), m = s.getUTCMonth() + 1;
    m -= 1; // قد يقع موعد الشهر السابق بعد ترحيله
    while (out.length < count) {
      var d = utc(y, m, day);
      if (shift) {
        if (d.getUTCDay() === 5) d = new Date(d - DAY);
        else if (d.getUTCDay() === 6) d = new Date(+d + DAY);
      }
      if (iso(d) >= from) out.push(iso(d));
      m++;
    }
    return out;
  }

  var HF = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura-nu-latn', { timeZone: 'UTC', month: 'numeric', day: 'numeric' });
  // مناسبة بتاريخ هجري (أم القرى)
  function hijri(month, day, from, count) {
    var out = [];
    for (var t = +parse(from); out.length < count; t += DAY) {
      var p = {};
      HF.formatToParts(new Date(t)).forEach(function (x) { p[x.type] = +x.value; });
      if (p.month === month && p.day === day) { out.push(iso(new Date(t))); t += 300 * DAY; }
    }
    return out;
  }

  function yearly(month, day, from, count) {
    var out = [];
    for (var y = parse(from).getUTCFullYear(); out.length < count; y++) {
      var s = iso(utc(y, month, day));
      if (s >= from) out.push(s);
    }
    return out;
  }

  // من التقويم الدراسي لوزارة التعليم (1448 وبداية 1449)
  var SCHOOL = [
    ['2027-01-08', 'إجازة منتصف العام'],
    ['2027-02-19', 'إجازة يوم التأسيس'],
    ['2027-02-26', 'إجازة عيد الفطر'],
    ['2027-05-07', 'إجازة عيد الأضحى'],
    ['2027-06-24', 'إجازة نهاية العام الدراسي'],
    ['2027-08-22', 'بداية العام الدراسي الجديد'],
  ];

  function next(id, from, count) {
    count = count || 1;
    if (id === 'salary') return monthly(27, true, from, count);
    if (id === 'citizen-account') return monthly(10, true, from, count);
    if (id === 'social-security') return monthly(1, false, from, count);
    if (id === 'ramadan') return hijri(9, 1, from, count);
    if (id === 'eid-fitr') return hijri(10, 1, from, count);
    if (id === 'eid-adha') return hijri(12, 10, from, count);
    if (id === 'national-day') return yearly(9, 23, from, count);
    if (id === 'founding-day') return yearly(2, 22, from, count);
    if (id === 'school-holidays') return SCHOOL.filter(function (x) { return x[0] >= from; }).slice(0, count).map(function (x) { return x[0]; });
    return [];
  }
  var label = function (s) { var r = SCHOOL.filter(function (x) { return x[0] === s; })[0]; return r ? r[1] : ''; };

  var days = function (from, to) { return Math.round((parse(to) - parse(from)) / DAY); };
  // «باقي ٣ أيام» بقواعد العدد العربية
  function left(n) {
    if (n === 0) return 'اليوم';
    if (n === 1) return 'باقي يوم واحد';
    if (n === 2) return 'باقي يومان';
    var r = n % 100;
    return 'باقي ' + n + ' ' + (r >= 3 && r <= 10 ? 'أيام' : r >= 11 ? 'يوماً' : 'يوم');
  }
  var G = new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  var H = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
  var greg = function (s) { return G.format(parse(s)); };
  var hij = function (s) { return H.format(parse(s)); };

  var api = { next: next, label: label, days: days, left: left, greg: greg, hij: hij, today: today };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Mawaeed = api;

  if (typeof document === 'undefined') return;
  function paint() {
    var t = today();
    document.querySelectorAll('[data-ev]').forEach(function (el) {
      var id = el.getAttribute('data-ev');
      var set = function (sel, v) { var x = el.querySelector(sel); if (x) x.textContent = v; };
      var rows = el.querySelector('tbody');
      var list = next(id, t, rows ? 12 : 1);
      var d = list[0];
      if (!d) return;
      set('.mw-n', left(days(t, d)));
      set('.mw-d', (label(d) ? label(d) + ' · ' : '') + greg(d) + ' · ' + hij(d));
      if (rows) rows.innerHTML = list.map(function (s) {
        return '<tr><td>' + (label(s) || greg(s)) + '</td><td>' + (label(s) ? greg(s) : hij(s)) + '</td><td>' + left(days(t, s)) + '</td></tr>';
      }).join('');
    });
  }
  paint();
  setInterval(paint, 60000);
})(this);
