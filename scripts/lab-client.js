// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
// واجهة المختبر. الكود يُشغَّل في عمال منفصلين (/lab-js و/lab-py و/lab-sql) وإطار معزول (/lab-html)، كلها على جهاز الزائر.
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var LANGS = { python: 'بايثون', javascript: 'جافاسكربت', sql: 'SQL', html: 'HTML' };
  var INDENT = { python: '    ', javascript: '  ', sql: '  ', html: '  ' };
  var EX = {
    python: [
      ['مرحباً بك', 'name = "تطويع"\nprint(f"أهلاً بك في {name}")\n\nfor i in range(1, 4):\n    print(i, "×", i, "=", i * i)\n'],
      ['قوائم وقواميس', 'orders = [\n    {"city": "الرياض", "total": 250},\n    {"city": "جدة", "total": 120},\n    {"city": "الرياض", "total": 90},\n]\n\nby_city = {}\nfor o in orders:\n    by_city[o["city"]] = by_city.get(o["city"], 0) + o["total"]\n\nprint(by_city)\nmax(by_city, key=by_city.get)\n'],
      ['دالة وتكرار', 'def fib(n):\n    a, b = 0, 1\n    out = []\n    for _ in range(n):\n        out.append(a)\n        a, b = b, a + b\n    return out\n\nfib(10)\n'],
      ['إدخال من المستخدم', 'name = input("وش اسمك؟ ")\nprint("هلا والله", name)\n# اكتب الاسم في خانة «المدخلات» تحت المحرر ثم شغّل\n']
    ],
    javascript: [
      ['مرحباً بك', 'const name = "تطويع";\nconsole.log(`أهلاً بك في ${name}`);\n\nfor (let i = 1; i <= 3; i++) {\n  console.log(i, "×", i, "=", i * i);\n}\n'],
      ['مصفوفات', 'const orders = [\n  { city: "الرياض", total: 250 },\n  { city: "جدة", total: 120 },\n  { city: "الرياض", total: 90 },\n];\n\nconst byCity = orders.reduce((acc, o) => {\n  acc[o.city] = (acc[o.city] || 0) + o.total;\n  return acc;\n}, {});\n\nconsole.log(byCity);\n'],
      ['async و await', 'const wait = (ms) => new Promise((r) => setTimeout(r, ms));\n\nasync function main() {\n  console.log("بدأنا");\n  await wait(500);\n  console.log("بعد نصف ثانية");\n}\n\nmain();\n'],
      ['تنسيق عربي', 'const n = 1234567.891;\nconsole.log(new Intl.NumberFormat("ar-SA").format(n));\nconsole.log(new Intl.NumberFormat("ar-SA", { style: "currency", currency: "SAR" }).format(n));\nconsole.log(new Intl.DateTimeFormat("ar-SA-u-ca-islamic", { dateStyle: "full" }).format(new Date()));\n']
    ],
    sql: [
      ['جدول واستعلام', 'CREATE TABLE orders (id INTEGER PRIMARY KEY, city TEXT, total REAL);\nINSERT INTO orders (city, total) VALUES\n  (\'الرياض\', 250), (\'جدة\', 120), (\'الرياض\', 90), (\'الدمام\', 300);\n\nSELECT city, COUNT(*) AS orders, SUM(total) AS total\nFROM orders\nGROUP BY city\nORDER BY total DESC;\n'],
      ['ربط جدولين', 'CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);\nCREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, total REAL);\nINSERT INTO customers VALUES (1, \'سارة\'), (2, \'علي\');\nINSERT INTO orders VALUES (1, 1, 200), (2, 1, 80), (3, 2, 150);\n\nSELECT c.name, SUM(o.total) AS total\nFROM customers c JOIN orders o ON o.customer_id = c.id\nGROUP BY c.name;\n']
    ],
    html: [
      ['زر وعدّاد', '<button id="b">اضغط</button>\n<p>العدد: <b id="n">0</b></p>\n\n<style>\n  body { font-family: sans-serif; padding: 16px; }\n  button { padding: 8px 16px; font-size: 16px; }\n</style>\n\n<script>\n  let n = 0;\n  document.getElementById("b").onclick = () => {\n    n++;\n    document.getElementById("n").textContent = n;\n    console.log("ضغطة رقم", n);\n  };\n</script>\n'],
      ['صفحة عربية', '<!doctype html>\n<html lang="ar" dir="rtl">\n<body style="font-family: sans-serif; text-align: center; padding: 40px">\n  <h1>مرحباً بك</h1>\n  <p>هذي صفحة تجريبية بالعربي.</p>\n</body>\n</html>\n']
    ]
  };

  var ta = $('code'), gut = $('gut'), out = $('out'), exp = $('explain'), meta = $('meta'), frame = $('frame');
  var lang = 'python', running = false, stopFn = null, cur = null, pyW = null, sqlW = null, tm = null, t0 = 0;

  // ———— تلوين الكود (محلي بالكامل، بدون مكتبات) ————
  var hl = $('hl');
  function SET(s) { var o = Object.create(null); s.split(' ').forEach(function (w) { o[w] = 1; }); return o; }
  var KW = {
    python: SET('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case'),
    javascript: SET('break case catch class const continue debugger default delete do else export extends finally for function if import in instanceof let new return super switch this throw try typeof var void while with yield async await of static get set true false null undefined NaN Infinity'),
    sql: SET('select from where group by order having limit offset insert into values update set delete create table drop alter add column index view primary key foreign references not null unique default check and or in is like between exists case when then else end as join inner left right outer full cross on union all distinct asc desc with pragma if autoincrement integer text real blob numeric varchar int true false')
  };
  var BI = {
    python: SET('print len range int str float list dict set tuple input open sum min max abs sorted enumerate zip map filter isinstance type bool round any all repr reversed super self cls bytes format id iter next pow divmod hash chr ord'),
    javascript: SET('console document window Math JSON Object Array String Number Boolean Promise Map Set Date Intl RegExp Error parseInt parseFloat setTimeout setInterval fetch require module exports Symbol BigInt'),
    sql: SET('')
  };
  var R_STR_PY = /(?:[rRbBfFuU]{1,2})?(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*(?:"|(?=\n)|$)|'(?:\\.|[^'\\\n])*(?:'|(?=\n)|$))/y;
  var R_NUM = /0[xX][\da-fA-F]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?n?|\.\d+/y;
  var RULES_HL = {
    python: [['c', /#[^\n]*/y], ['s', R_STR_PY], ['n', R_NUM], ['id', /[A-Za-z_][\w]*/y], ['', /[ \t\r\n]+/y]],
    javascript: [['c', /\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/y], ['s', /"(?:\\.|[^"\\\n])*(?:"|(?=\n)|$)|'(?:\\.|[^'\\\n])*(?:'|(?=\n)|$)|`(?:\\[\s\S]|[^`\\])*(?:`|$)/y], ['n', R_NUM], ['id', /[A-Za-z_$][\w$]*/y], ['', /[ \t\r\n]+/y]],
    sql: [['c', /--[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/y], ['s', /'(?:''|[^'])*(?:'|$)|"[^"\n]*"?/y], ['n', R_NUM], ['id', /[A-Za-z_]\w*/y], ['', /[ \t\r\n]+/y]],
    css: [['c', /\/\*[\s\S]*?(?:\*\/|$)/y], ['s', /"[^"\n]*"?|'[^'\n]*'?/y], ['k', /@[\w-]+/y], ['n', /#[\da-fA-F]{3,8}\b|\d+(?:\.\d+)?(?:px|em|rem|%|vh|vw|s|ms|deg)?/y], ['a', /[\w-]+(?=\s*:)/y], ['', /[\w-]+/y], ['', /[ \t\r\n]+/y]]
  };
  function esc(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function sp(c, t) { return c ? '<span class="t-' + c + '">' + esc(t) + '</span>' : esc(t); }
  function lex(l, s) {
    var rules = RULES_HL[l], kw = KW[l] || Object.create(null), bi = BI[l] || Object.create(null), ci = l === 'sql';
    var out = '', i = 0, n = s.length, def = false;
    while (i < n) {
      var hit = null, k, m;
      for (k = 0; k < rules.length; k++) { var re = rules[k][1]; re.lastIndex = i; m = re.exec(s); if (m && m[0]) { hit = [rules[k][0], m[0]]; break; } }
      if (!hit) { out += esc(s.charAt(i)); i++; def = false; continue; }
      var cls = hit[0], t = hit[1];
      if (cls === 'id') {
        var key = ci ? t.toLowerCase() : t;
        if (kw[key]) cls = 'k'; else if (def) cls = 'f'; else if (bi[t]) cls = 'b'; else if (s.charAt(i + t.length) === '(') cls = 'f'; else cls = '';
        def = (cls === 'k' && (t === 'def' || t === 'class' || t === 'function'));
      } else if (t.trim()) def = false;
      out += sp(cls, t); i += t.length;
    }
    return out;
  }
  function hlHtml(s) {
    var out = '', i = 0, n = s.length, m;
    var reTag = /<\/?[A-Za-z][\w:-]*/y, reDoc = /<!doctype[^>]*>?/iy, reAttr = /[^\s=>\/"']+/y, reVal = /"[^"]*"?|'[^']*'?|[^\s>"']+/y;
    while (i < n) {
      if (s.substr(i, 4) === '<!--') { var e = s.indexOf('-->', i + 4); e = e < 0 ? n : e + 3; out += sp('c', s.slice(i, e)); i = e; continue; }
      reDoc.lastIndex = i; if ((m = reDoc.exec(s))) { out += sp('k', m[0]); i += m[0].length; continue; }
      reTag.lastIndex = i;
      if ((m = reTag.exec(s))) {
        var name = m[0].replace(/^<\/?/, '').toLowerCase(), closing = m[0].charAt(1) === '/';
        out += sp('t', m[0]); i += m[0].length;
        var selfClose = false;
        while (i < n && s.charAt(i) !== '>') {
          var ch = s.charAt(i);
          if (/\s/.test(ch)) { out += ch; i++; continue; }
          if (ch === '=') { out += '='; i++; reVal.lastIndex = i; if ((m = reVal.exec(s)) && m[0]) { out += sp('s', m[0]); i += m[0].length; } continue; }
          if (ch === '/') { out += '/'; selfClose = true; i++; continue; }
          reAttr.lastIndex = i; if ((m = reAttr.exec(s)) && m[0]) { out += sp('a', m[0]); i += m[0].length; selfClose = false; continue; }
          out += esc(ch); i++;
        }
        if (i < n) { out += sp('t', '>'); i++; }
        if (!closing && !selfClose && (name === 'script' || name === 'style')) {
          var endAt = s.toLowerCase().indexOf('</' + name, i); if (endAt < 0) endAt = n;
          out += lex(name === 'script' ? 'javascript' : 'css', s.slice(i, endAt)); i = endAt;
        }
        continue;
      }
      var nx = s.indexOf('<', i + 1); if (nx < 0) nx = n;
      out += esc(s.slice(i, nx)); i = nx;
    }
    return out;
  }
  function paint() {
    var v = ta.value;
    if (v.length > 60000) { hl.textContent = v + '\n'; return; }
    hl.innerHTML = (lang === 'html' ? hlHtml(v) : lex(lang, v)) + '\n';
    hl.scrollTop = ta.scrollTop; hl.scrollLeft = ta.scrollLeft;
  }

  // ———— المحرر ————
  function lines() { var n = ta.value.split('\n').length, s = ''; for (var i = 1; i <= n; i++) s += i + '\n'; gut.textContent = s; paint(); }
  function save() { try { localStorage.setItem('tw_lab_' + lang, ta.value); } catch (e) {} }
  function load(l) { var v = null; try { v = localStorage.getItem('tw_lab_' + l); } catch (e) {} return v; }
  function setCode(v) { ta.value = v; lines(); }
  function fillExamples() {
    var s = $('ex'); s.innerHTML = '<option value="">أمثلة جاهزة…</option>';
    EX[lang].forEach(function (e, i) { var o = document.createElement('option'); o.value = i; o.textContent = e[0]; s.appendChild(o); });
  }
  function setLang(l, keep) {
    if (!keep) save();
    lang = l; $('lang').value = l; try { localStorage.setItem('tw_lab_lang', l); } catch (e) {}
    $('stdinbox').hidden = l !== 'python';
    $('framewrap').hidden = l !== 'html';
    fillExamples();
    if (!keep) { var v = load(l); setCode(v !== null ? v : EX[l][0][1]); }
    clearOut();
  }
  function hint(t) { var h = $('hint'); h.textContent = t || ''; }

  function detect(c) {
    var s = c.trim();
    if (!s) return null;
    if (/^<(!doctype|html|head|body|div|section|main|style|script|h[1-6]|p|button|form|table|ul|a|img|span)\b/i.test(s)) return 'html';
    var js = /\b(const|let|var|function|console\.|=>|document\.|require\()/.test(s);
    var py = /^\s*(def |import |from \S+ import |print\(|class \w+.*:|elif |async def )/m.test(s) || /^\s*(for|while|if) .*:\s*$/m.test(s) || /\bprint\(/.test(s) && !js;
    if (!js && /^\s*(select|insert\s+into|create\s+table|update\s+\w+\s+set|delete\s+from|with\s+\w+\s+as|drop\s+table|alter\s+table|pragma)\b/im.test(s)) return 'sql';
    if (py && !js) return 'python';
    if (js && !py) return 'javascript';
    return null;
  }

  ta.addEventListener('input', function () { lines(); save(); });
  ta.addEventListener('scroll', function () { gut.scrollTop = ta.scrollTop; hl.scrollTop = ta.scrollTop; hl.scrollLeft = ta.scrollLeft; });
  ta.addEventListener('focus', warm);
  ta.addEventListener('paste', function () {
    setTimeout(function () {
      var d = detect(ta.value);
      if (d && d !== lang) { var c = ta.value; save(); lang = d; $('lang').value = d; $('stdinbox').hidden = d !== 'python'; $('framewrap').hidden = d !== 'html'; fillExamples(); clearOut(); ta.value = c; lines(); save(); hint('تعرّفنا على اللغة: ' + LANGS[d] + '. تقدر تغيّرها من القائمة.'); }
    }, 0);
  });
  ta.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run(); return; }
    var s = ta.selectionStart, en = ta.selectionEnd, v = ta.value, ind = INDENT[lang];
    if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); ta.setRangeText(ind, s, en, 'end'); lines(); save(); return; }
    if (e.key === 'Tab' && e.shiftKey) {
      e.preventDefault();
      var ls = v.lastIndexOf('\n', s - 1) + 1;
      if (v.substr(ls, ind.length) === ind) { ta.setRangeText('', ls, ls + ind.length, 'preserve'); ta.selectionStart = Math.max(ls, s - ind.length); ta.selectionEnd = Math.max(ls, en - ind.length); lines(); save(); }
      return;
    }
    if (e.key === 'Enter' && s === en && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      var ls2 = v.lastIndexOf('\n', s - 1) + 1, line = v.slice(ls2, s), sp = (line.match(/^[ \t]*/) || [''])[0], extra = '';
      if (/[:{(\[]\s*$/.test(line)) extra = ind;
      if (sp || extra) { e.preventDefault(); ta.setRangeText('\n' + sp + extra, s, en, 'end'); lines(); save(); }
    }
  });

  // ———— الناتج ————
  function clearOut() { out.textContent = ''; exp.hidden = true; exp.textContent = ''; meta.textContent = ''; }
  function addLine(l, x) {
    var d = document.createElement('div'); d.className = 'ln l-' + l; d.textContent = x;
    out.appendChild(d); out.scrollTop = out.scrollHeight;
  }
  function setBusy(b) { running = b; if (!b) stopFn = null; $('run').textContent = b ? 'إيقاف' : 'شغّل'; }
  function finish(note) {
    clearTimeout(tm); setBusy(false);
    var ms = Math.round(performance.now() - t0);
    meta.textContent = (note ? note + ' · ' : '') + 'المدة: ' + (ms >= 1000 ? (ms / 1000).toFixed(1) + ' ث' : ms + ' م.ث');
    if (!out.childNodes.length && !note && lang !== 'html') { var d = document.createElement('div'); d.className = 'ln l-mut'; d.textContent = 'اكتمل التشغيل بدون ناتج. اطبع شي بـ ' + (lang === 'python' ? 'print()' : 'console.log()') + ' عشان تشوفه هنا.'; out.appendChild(d); }
  }
  function kill(w, msg) { try { w.terminate(); } catch (e) {} if (w === pyW) pyW = null; if (w === sqlW) sqlW = null; addLine('err', msg); finish('توقف'); }

  // ———— شرح الأخطاء بالعربي ————
  var Q = function (m) { return '«' + m + '»'; };
  var RULES = {
    python: [
      [/^NameError: name '(.+)' is not defined/, function (m) { return 'الاسم ' + Q(m[1]) + ' غير معرّف. إما كتبته بحروف مختلفة (بايثون يفرّق بين الكبير والصغير)، أو تستخدمه قبل ما تعطيه قيمة، أو نسيت import.'; }],
      [/^UnboundLocalError: .*'(.+)'/, function (m) { return 'تستخدم المتغير ' + Q(m[1]) + ' داخل دالة قبل ما تعطيه قيمة فيها. إذا تقصد متغيراً من خارج الدالة فاكتب global ' + m[1] + ' أول الدالة.'; }],
      [/^IndentationError/, function () { return 'المسافات في بداية السطر غير صحيحة. بايثون يعتمد عليها لتحديد الكتل: استخدم نفس العدد (4 مسافات) داخل كل if وfor وdef، ولا تخلط التاب مع المسافات.'; }],
      [/^SyntaxError: .*never closed/, function () { return 'فيه قوس أو علامة اقتباس مفتوحة وما انقفلت. شف الحرف اللي عليه السهم ^ وأغلقه.'; }],
      [/^SyntaxError: expected ':'/, function () { return 'ناقصك النقطتين : في آخر السطر (بعد if أو for أو while أو def أو class).'; }],
      [/^SyntaxError: invalid syntax/, function () { return 'خطأ في كتابة الكود نفسه. غالباً قوس أو اقتباس ناقص، أو نقطتين : ناقصة، أو كلمة في غير مكانها. شف السطر اللي فوق السهم ^ والسطر اللي قبله.'; }],
      [/^SyntaxError/, function () { return 'خطأ في كتابة الكود (قواعد اللغة). شف السطر اللي عليه السهم ^ والسطر اللي قبله.'; }],
      [/^TypeError: unsupported operand type\(s\) for (.+): '(\w+)' and '(\w+)'/, function (m) { return 'ما تقدر تسوي العملية ' + Q(m[1]) + ' بين ' + m[2] + ' و' + m[3] + '. حوّل أحدهما لنوع الثاني، مثل int() للنص الرقمي أو str() للرقم.'; }],
      [/^TypeError: can only concatenate str/, function () { return 'تجمع نصاً مع رقم. حوّل الرقم بـ str() أو استخدم f-string مثل f"{x}".'; }],
      [/^TypeError: '(\w+)' object is not callable/, function (m) { return 'تحاول تستدعي قيمة من نوع ' + m[1] + ' كأنها دالة (بأقواس). غالباً سميت متغيراً باسم دالة مثل list أو str، أو كتبت () في مكان غلط.'; }],
      [/^TypeError: '(\w+)' object is not subscriptable/, function (m) { return 'ما تقدر تستخدم [ ] مع قيمة من نوع ' + m[1] + '. غالباً الدالة رجّعت None أو رقماً بدل قائمة أو قاموس.'; }],
      [/^TypeError: '(\w+)' object is not iterable/, function (m) { return 'ما تقدر تمرّ بحلقة for على قيمة من نوع ' + m[1] + '. الحلقة تحتاج قائمة أو نصاً أو شي يتكرر.'; }],
      [/^TypeError: .*takes (\d+) positional arguments? but (\d+) (?:were|was) given/, function (m) { return 'الدالة تنتظر ' + m[1] + ' وسيطاً وأنت مرّرت ' + m[2] + '. راجع عدد الوسائط عند الاستدعاء.'; }],
      [/^TypeError: .*missing (\d+) required positional argument/, function (m) { return 'ناقصك ' + m[1] + ' من الوسائط المطلوبة عند استدعاء الدالة.'; }],
      [/^TypeError: .*unexpected keyword argument '(.+)'/, function (m) { return 'الدالة ما تعرف الوسيط ' + Q(m[1]) + '. راجع اسمه في تعريف الدالة.'; }],
      [/^TypeError/, function () { return 'نوع القيمة ما يناسب العملية. اقرأ رسالة الخطأ تحت: تذكر نوع القيمة اللي تحاول تتعامل معها.'; }],
      [/^ValueError: invalid literal for int\(\) with base 10: (.+)/, function (m) { return 'تحاول تحوّل ' + m[1] + ' إلى رقم صحيح وهو ليس رقماً صالحاً. تأكد أنه أرقام فقط بدون مسافات أو حروف.'; }],
      [/^ValueError: could not convert string to float: (.+)/, function (m) { return 'تحاول تحوّل ' + m[1] + ' إلى رقم عشري وهو ليس رقماً صالحاً.'; }],
      [/^ValueError: not enough values to unpack/, function () { return 'تفكّ قيمة لمتغيرات أكثر من عدد العناصر الموجودة.'; }],
      [/^ValueError: too many values to unpack/, function () { return 'تفكّ قيمة لمتغيرات أقل من عدد العناصر الموجودة.'; }],
      [/^ValueError/, function () { return 'القيمة من النوع الصحيح لكنها غير مقبولة هنا. اقرأ الرسالة تحت.'; }],
      [/^IndexError/, function () { return 'تطلب عنصراً رقمه أكبر من عدد عناصر القائمة. تذكر أن الترقيم يبدأ من 0، فآخر عنصر رقمه len(القائمة) - 1.'; }],
      [/^KeyError: (.+)/, function (m) { return 'المفتاح ' + m[1] + ' غير موجود في القاموس. استخدم .get(' + m[1] + ') إذا ممكن يغيب، أو تحقق بـ in قبل الوصول.'; }],
      [/^AttributeError: '(\w+)' object has no attribute '(.+)'/, function (m) { return 'القيمة من نوع ' + m[1] + ' ما عندها خاصية أو دالة اسمها ' + Q(m[2]) + '. تأكد من الاسم، ومن نوع القيمة (ممكن تكون None).'; }],
      [/^AttributeError: module '(.+)' has no attribute '(.+)'/, function (m) { return 'المكتبة ' + m[1] + ' ما فيها ' + Q(m[2]) + '. تأكد من الاسم أو من إصدار المكتبة.'; }],
      [/^ZeroDivisionError/, function () { return 'قسمة على صفر. تأكد أن المقسوم عليه ما يكون صفراً قبل القسمة.'; }],
      [/^ModuleNotFoundError: No module named '(.+)'/, function (m) { return 'المكتبة ' + Q(m[1]) + ' غير متوفرة في المختبر. نحمّل المكتبات العلمية المشهورة تلقائياً (مثل numpy وpandas)، وغيرها ما يشتغل هنا.'; }],
      [/^ImportError: cannot import name '(.+)'/, function (m) { return 'ما لقينا ' + Q(m[1]) + ' داخل هذي المكتبة. تأكد من الاسم الصحيح.'; }],
      [/^RecursionError/, function () { return 'دالة تستدعي نفسها بلا توقف. أضف شرط توقف (حالة أساسية) يُنهي الاستدعاء.'; }],
      [/^FileNotFoundError/, function () { return 'الملف غير موجود. المختبر ما يقرأ ملفات جهازك، فاكتب البيانات داخل الكود مباشرة.'; }],
      [/^EOFError/, function () { return 'الكود ينتظر إدخالاً من input() وما لقي. اكتب المدخلات في خانة «المدخلات» تحت المحرر، سطر لكل input.'; }],
      [/^AssertionError/, function () { return 'فشل شرط assert في الكود: الشرط اللي توقعته ما تحقق.'; }],
      [/^OverflowError/, function () { return 'الرقم أكبر من اللي تقدر العملية تتحمله.'; }],
      [/^MemoryError/, function () { return 'الكود استهلك ذاكرة أكثر من المتاح في المتصفح. جرّب بيانات أصغر.'; }]
    ],
    javascript: [
      [/^ReferenceError: Cannot access '(.+)' before initialization/, function (m) { return 'تستخدم ' + Q(m[1]) + ' قبل السطر اللي تعرّفه فيه بـ let أو const. انقل التعريف فوق.'; }],
      [/^ReferenceError: (.+) is not defined/, function (m) { return 'الاسم ' + Q(m[1]) + ' غير معرّف. إما كتبته بحروف مختلفة (جافاسكربت يفرّق بين الكبير والصغير)، أو تستخدمه قبل ما تعرّفه، أو هو خاص بالمتصفح أو Node ولا يوجد هنا.'; }],
      [/^TypeError: Cannot read properties of (undefined|null) \(reading '(.+)'\)/, function (m) { return 'تحاول تقرأ ' + Q(m[2]) + ' من قيمة فارغة (' + m[1] + '). يعني الشي اللي قبل النقطة ما له قيمة. تأكد أنه معرّف، أو استخدم ?. مثل obj?.' + m[2] + '.'; }],
      [/^TypeError: Cannot set properties of (undefined|null) \(setting '(.+)'\)/, function (m) { return 'تحاول تكتب ' + Q(m[2]) + ' على قيمة فارغة (' + m[1] + '). تأكد أن الكائن معرّف قبل ما تعدّل عليه.'; }],
      [/^TypeError: (.+) is not a function/, function (m) { return Q(m[1]) + ' ليست دالة. غالباً الاسم غلط، أو القيمة من نوع ثاني، أو الدالة غير موجودة على هذا النوع.'; }],
      [/^TypeError: (.+) is not a constructor/, function (m) { return Q(m[1]) + ' ما تنفع مع new. تأكد أنها كلاس أو دالة بانية.'; }],
      [/^TypeError: (.+) is not iterable/, function (m) { return Q(m[1]) + ' ما تقدر تمرّ عليها بحلقة for...of أو تفكّها بـ ...؛ تحتاج مصفوفة أو نصاً أو شي قابل للتكرار.'; }],
      [/^TypeError: Assignment to constant variable/, function () { return 'تحاول تغيّر قيمة متغير معرّف بـ const. استخدم let إذا تبي تغيّر قيمته.'; }],
      [/^TypeError: Failed to fetch|^TypeError: NetworkError/, function () { return 'الشبكة محجوبة في المختبر (للأمان)، فما تقدر تستدعي fetch. اكتب بيانات تجريبية داخل الكود.'; }],
      [/^SyntaxError: Identifier '(.+)' has already been declared/, function (m) { return 'عرّفت ' + Q(m[1]) + ' أكثر من مرة بنفس الاسم. غيّر الاسم أو احذف التعريف المكرر.'; }],
      [/^SyntaxError: Unexpected end of input/, function () { return 'الكود انتهى قبل ما ينتهي شي مفتوح: غالباً قوس أو { ما انقفلت. عدّ الأقواس.'; }],
      [/^SyntaxError: (Unexpected token|Unexpected identifier|Unexpected string|Unexpected number|missing \) after argument list|Invalid or unexpected token)/, function () { return 'خطأ في كتابة الكود: فيه رمز أو كلمة في غير مكانها. غالباً فاصلة أو قوس أو اقتباس ناقص قبل الموضع اللي في الرسالة.'; }],
      [/^SyntaxError: Cannot use import statement/, function () { return 'import غير مدعومة في المختبر. اكتب الكود كله في مكان واحد.'; }],
      [/^SyntaxError: await is only valid/, function () { return 'تستخدم await داخل دالة عادية. اجعلها async function.'; }],
      [/^SyntaxError: .*JSON|^SyntaxError: Unexpected token .* in JSON|is not valid JSON/, function () { return 'النص اللي تحلله بـ JSON.parse ليس JSON صحيحاً. غالباً اقتباس مفرد بدل مزدوج، أو فاصلة زايدة في الآخر.'; }],
      [/^SyntaxError/, function () { return 'خطأ في كتابة الكود (قواعد اللغة). راجع الأقواس والفواصل والاقتباسات.'; }],
      [/^RangeError: Maximum call stack size exceeded/, function () { return 'دالة تستدعي نفسها بلا توقف. أضف شرط توقف (حالة أساسية) يُنهي الاستدعاء.'; }],
      [/^RangeError: Invalid array length/, function () { return 'طول المصفوفة غير صالح (سالب أو ضخم جداً).'; }],
      [/^RangeError/, function () { return 'قيمة خارج المدى المسموح. اقرأ الرسالة تحت.'; }],
      [/^TypeError/, function () { return 'نوع القيمة ما يناسب العملية. اقرأ الرسالة تحت وتأكد من نوع القيمة.'; }]
    ],
    sql: [
      [/no such table: (.+)/, function (m) { return 'الجدول ' + Q(m[1]) + ' غير موجود. أنشئه بـ CREATE TABLE في نفس التشغيل (كل تشغيل يبدأ بقاعدة فارغة)، وتأكد من الاسم.'; }],
      [/no such column: (.+)/, function (m) { return 'العمود ' + Q(m[1]) + ' غير موجود. تأكد من اسمه وأنه في الجدول اللي تستعلم منه.'; }],
      [/ambiguous column name: (.+)/, function (m) { return 'العمود ' + Q(m[1]) + ' موجود في أكثر من جدول. حدّد الجدول قبله مثل orders.' + m[1] + '.'; }],
      [/table (.+) already exists/, function (m) { return 'الجدول ' + m[1] + ' موجود من قبل. غيّر الاسم أو استخدم CREATE TABLE IF NOT EXISTS.'; }],
      [/near "(.+)": syntax error/, function (m) { return 'خطأ في كتابة الأمر قرب ' + Q(m[1]) + '. غالباً فاصلة ناقصة أو زايدة، أو كلمة في غير مكانها، أو ; ناقصة بين أمرين.'; }],
      [/incomplete input/, function () { return 'الأمر ناقص: غالباً قوس أو علامة اقتباس ما انقفلت.'; }],
      [/UNIQUE constraint failed: (.+)/, function (m) { return 'تحاول تدخل قيمة مكررة في ' + Q(m[1]) + ' وهو يمنع التكرار (مفتاح أساسي أو UNIQUE).'; }],
      [/NOT NULL constraint failed: (.+)/, function (m) { return 'العمود ' + Q(m[1]) + ' لا يقبل قيمة فارغة وما أعطيته قيمة.'; }],
      [/(\d+) values for (\d+) columns/, function (m) { return 'عدد القيم (' + m[1] + ') لا يساوي عدد الأعمدة (' + m[2] + ').'; }],
      [/no such function: (.+)/, function (m) { return 'الدالة ' + Q(m[1]) + ' غير موجودة. المختبر يستخدم SQLite، وبعض دوال MySQL وPostgreSQL غير متوفرة فيه.'; }]
    ]
  };
  function explain(l, text) {
    var last = String(text).trim().split('\n').filter(function (x) { return x.trim(); }).pop() || '';
    var rs = RULES[l] || [];
    for (var i = 0; i < rs.length; i++) { var m = (l === 'sql' ? text : last).match(rs[i][0]); if (m) return rs[i][1](m); }
    return null;
  }
  function showErr(l, raw, line) {
    var h = document.createElement('div'); h.className = 'ln l-err'; h.textContent = raw; out.appendChild(h);
    var why = explain(l, raw);
    exp.hidden = false; exp.textContent = '';
    var b = document.createElement('b'); b.textContent = 'شرح الخطأ'; exp.appendChild(b);
    if (line) { var s = document.createElement('span'); s.className = 'at'; s.textContent = ' · السطر ' + line; exp.appendChild(s); }
    var p = document.createElement('p'); p.textContent = why || 'ما عندنا شرح جاهز لهذا الخطأ. اقرأ الرسالة الحمراء فوق: أول كلمة فيها نوع الخطأ، وآخرها سببه.'; exp.appendChild(p);
    if (line) { goLine(line); }
  }
  function goLine(n) {
    var v = ta.value.split('\n'), pos = 0, i;
    for (i = 0; i < n - 1 && i < v.length; i++) pos += v[i].length + 1;
    ta.setAttribute('data-err', n);
    gut.setAttribute('data-err', n);
    hilite(n);
  }
  function hilite(n) {
    var nums = gut.textContent.split('\n'), r = document.createDocumentFragment();
    gut.textContent = '';
    nums.forEach(function (x, i) { if (x === '') return; var s = document.createElement('span'); s.textContent = x + '\n'; if (i + 1 === n) s.className = 'bad'; gut.appendChild(s); });
  }
  function jsLine(stack) { var m = /<anonymous>:(\d+):\d+/.exec(stack || ''); if (!m) return 0; var n = +m[1] - 2; return n > 0 ? n : 0; }
  function pyClean(t) {
    var L = String(t).split('\n'), res = [], skip = false, started = false, seen = 0;
    for (var i = 0; i < L.length; i++) {
      var x = L[i];
      if (/^\s*File "/.test(x)) {
        var mine = /"<exec>"/.test(x);
        if (mine) seen++;
        skip = !mine || seen === 1 || /in __lab_run/.test(x);
        if (!skip) started = true;
      } else if (!/^\s{3,}/.test(x) && !/^\s*\^/.test(x)) { skip = false; }
      if (started && !skip) res.push(x.replace('File "<exec>"', 'File "main.py"'));
    }
    var s = res.join('\n').replace(/^\n+|\s+$/g, '');
    return s ? (/^Traceback/.test(s) ? s : 'Traceback (most recent call last):\n' + s) : String(t).trim().split('\n').pop();
  }
  function pyLine(t) { var re = /File "<exec>", line (\d+)(?!.*__lab_run)/g, m, n = 0; var L = String(t).split('\n'); for (var i = 0; i < L.length; i++) { if (/in __lab_run/.test(L[i])) continue; var mm = /File "<exec>", line (\d+)/.exec(L[i]); if (mm) n = +mm[1]; } return n; }

  // ———— التشغيل ————
  function run() {
    if (running) { if (stopFn) stopFn(); return; }
    var c = ta.value;
    if (!c.trim()) { hint('اكتب كوداً أو اختر مثالاً أولاً.'); return; }
    hint(''); clearOut(); lines(); save(); setBusy(true); t0 = performance.now();
    ({ python: runPy, javascript: runJs, sql: runSql, html: runHtml })[lang](c);
  }
  function runJs(c) {
    var w; try { w = new Worker('/lab-js'); } catch (e) { addLine('err', 'متصفحك لا يدعم التشغيل هنا.'); finish('توقف'); return; }
    cur = w; stopFn = function () { kill(w, 'أوقفت التشغيل.'); };
    tm = setTimeout(function () { kill(w, 'توقف التنفيذ: استغرق أكثر من 5 ثوانٍ. غالباً فيه حلقة ما تنتهي.'); }, 5000);
    w.onmessage = function (e) {
      var m = e.data;
      if (m.t === 'log') addLine(m.l, m.x);
      else if (m.t === 'err') { clearTimeout(tm); w.terminate(); showErr('javascript', (m.name ? m.name + ': ' : '') + m.x, jsLine(m.stack)); finish('انتهى بخطأ'); }
      else if (m.t === 'done') { clearTimeout(tm); w.terminate(); finish(); }
    };
    w.onerror = function () { kill(w, 'تعذّر تشغيل الكود.'); };
    w.postMessage({ code: c });
  }
  function newPy() {
    var w = new Worker('/lab-py');
    w.onmessage = function (e) {
      var m = e.data;
      if (w !== pyW) return;
      if (m.t === 'status') { if (m.x === 'load') meta.textContent = 'جاري تحميل بايثون… أول مرة فقط (حوالي 10 ميجا)، وبعدها يشتغل بسرعة.'; else if (m.x === 'pkgs') meta.textContent = 'يجهّز المكتبات… المكتبات الكبيرة مثل scikit-learn تاخذ وقت أول مرة.'; else if (m.x === 'run') { meta.textContent = 'يشتغل…'; clearTimeout(tm); tm = setTimeout(function () { kill(w, 'توقف التنفيذ: استغرق أكثر من 15 ثانية. غالباً فيه حلقة ما تنتهي. (التشغيل القادم يعيد تجهيز بايثون)'); }, 15000); } }
      else if (m.t === 'ready') { $('ver').textContent = 'Python ' + m.x; if (!running) meta.textContent = 'بايثون جاهز.'; }
      else if (m.t === 'log') addLine(m.l, m.x);
      else if (m.t === 'err') { clearTimeout(tm); showErr('python', pyClean(m.x), pyLine(m.x)); finish('انتهى بخطأ'); }
      else if (m.t === 'done') { clearTimeout(tm); finish(); }
    };
    w.onerror = function () { if (w === pyW) { pyW = null; clearTimeout(tm); addLine('err', 'تعذّر تحميل بايثون. تأكد من اتصالك بالإنترنت وجرّب مرة ثانية.'); finish('توقف'); } };
    return w;
  }
  function warm() { if (lang === 'python' && !pyW && !running) { pyW = newPy(); pyW.postMessage({ t: 'warm' }); } }
  function runPy(c) {
    if (!pyW) pyW = newPy();
    var pw = pyW; stopFn = function () { clearTimeout(tm); kill(pw, 'أوقفت التشغيل. (التشغيل القادم يعيد تجهيز بايثون)'); };
    clearTimeout(tm);
    pyW.postMessage({ t: 'run', code: c, stdin: $('stdin').value });
  }
  function runSql(c) {
    if (!sqlW) {
      sqlW = new Worker('/lab-sql');
      sqlW.onerror = function () { sqlW = null; clearTimeout(tm); addLine('err', 'تعذّر تحميل محرك SQL. تأكد من اتصالك بالإنترنت وجرّب مرة ثانية.'); finish('توقف'); };
    }
    var w = sqlW; stopFn = function () { clearTimeout(tm); kill(w, 'أوقفت التشغيل.'); };
    w.onmessage = function (e) {
      var m = e.data;
      if (m.t === 'status') meta.textContent = 'جاري تحميل محرك SQL… أول مرة فقط.';
      else if (m.t === 'tables') renderTables(m.x);
      else if (m.t === 'err') { clearTimeout(tm); showErr('sql', m.x, 0); finish('انتهى بخطأ'); }
      else if (m.t === 'done') { clearTimeout(tm); finish(); }
    };
    tm = setTimeout(function () { kill(w, 'توقف التنفيذ: استغرق أكثر من 10 ثوانٍ.'); }, 10000);
    w.postMessage({ code: c });
  }
  function renderTables(res) {
    if (!res.length) { var d = document.createElement('div'); d.className = 'ln l-mut'; d.textContent = 'تم تنفيذ الأوامر بنجاح. ما فيه نتائج للعرض (استخدم SELECT لعرض البيانات).'; out.appendChild(d); return; }
    res.forEach(function (r, k) {
      var cap = document.createElement('div'); cap.className = 'ln l-mut'; cap.textContent = 'النتيجة ' + (k + 1) + ' · ' + r.values.length + ' صف'; out.appendChild(cap);
      var wrap = document.createElement('div'); wrap.className = 'tw'; var t = document.createElement('table'), th = document.createElement('tr');
      r.columns.forEach(function (c) { var x = document.createElement('th'); x.textContent = c; th.appendChild(x); }); t.appendChild(th);
      r.values.forEach(function (row) { var tr = document.createElement('tr'); row.forEach(function (v) { var td = document.createElement('td'); td.textContent = v === null ? 'NULL' : String(v); if (v === null) td.className = 'nul'; tr.appendChild(td); }); t.appendChild(tr); });
      wrap.appendChild(t); out.appendChild(wrap);
    });
  }
  var htmlCode = null;
  function runHtml(c) {
    if (!/tailwindcss|cdn\.tailwind|<link[^>]+tailwind/i.test(c) && /class="[^"]*\b(flex|grid|p[xy]?-\d|m[xy]?-\d|text-(xs|sm|lg|\d?xl|slate|gray)|bg-\w+-\d{2,3}|rounded(-\w+)?|w-full|max-w-\w+|space-[xy]-\d|border-\w+-\d{2,3})\b/.test(c)) {
      c = '<script src="https://cdn.tailwindcss.com"><\/script>' + c;
      var d = document.createElement('div'); d.className = 'ln l-mut'; d.textContent = 'كودك يستخدم أصناف Tailwind، فأضفنا مكتبتها تلقائياً للمعاينة.'; out.appendChild(d);
    }
    htmlCode = c;
    frame.src = '/lab-html?' + Date.now();
    tm = setTimeout(function () { htmlCode = null; addLine('err', 'تعذّر تحميل المعاينة.'); finish('توقف'); }, 8000);
  }
  window.addEventListener('message', function (e) {
    if (e.source !== frame.contentWindow || !e.data) return;
    if (e.data.labReady && htmlCode !== null) { var c = htmlCode; htmlCode = null; e.source.postMessage({ code: c }, '*'); finish(); }
    else if (e.data.lab && !/cdn\.tailwindcss\.com should not be used/.test(e.data.x)) addLine(e.data.l, e.data.x);
  });

  // ———— أزرار ————
  $('run').addEventListener('click', run);
  $('lang').addEventListener('change', function () { hint(''); setLang(this.value); });
  $('ex').addEventListener('change', function () { var i = this.value; if (i === '') return; setCode(EX[lang][+i][1]); save(); this.value = ''; clearOut(); });
  $('clr').addEventListener('click', clearOut);
  $('cp').addEventListener('click', function () { var b = this; (navigator.clipboard ? navigator.clipboard.writeText(ta.value) : Promise.reject()).then(function () { b.textContent = 'تم النسخ ✓'; setTimeout(function () { b.textContent = 'نسخ الكود'; }, 1500); }, function () { ta.select(); }); });
  // رابط مشاركة: الكود يُحفظ داخل الرابط نفسه (بعد #) ولا يُرسل لأي سيرفر.
  function b64e(s) { var b = new TextEncoder().encode(s), r = ''; for (var i = 0; i < b.length; i++) r += String.fromCharCode(b[i]); return btoa(r).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function b64d(t) { t = t.replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '='; var r = atob(t), b = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) b[i] = r.charCodeAt(i); return new TextDecoder().decode(b); }
  function flash(btn, txt, back) { btn.textContent = txt; setTimeout(function () { btn.textContent = back; }, 1800); }
  $('sh').addEventListener('click', function () {
    var b = this, code = ta.value;
    if (!code.trim()) { hint('اكتب كوداً أولاً ثم أنشئ الرابط.'); return; }
    var url = location.origin + '/lab/#' + lang.charAt(0) + '=' + b64e(code);
    if (url.length > 8000) { hint('الكود طويل على رابط واحد. استخدم «تنزيل» وأرسل الملف.'); return; }
    history.replaceState(null, '', url);
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { flash(b, 'تم نسخ الرابط ✓', 'رابط للمشاركة'); }, function () { hint('انسخ الرابط من شريط العنوان.'); });
  });
  $('dl').addEventListener('click', function () {
    var ext = { python: 'main.py', javascript: 'main.js', sql: 'query.sql', html: 'index.html' }[lang];
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ta.value], { type: 'text/plain;charset=utf-8' })); a.download = ext;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });
  var fs = 14; try { fs = +localStorage.getItem('tw_lab_fs') || 14; } catch (e) {}
  function setFs(v) { fs = Math.max(11, Math.min(22, v)); $('lab').style.setProperty('--fs', fs + 'px'); try { localStorage.setItem('tw_lab_fs', fs); } catch (e) {} }
  $('fm').addEventListener('click', function () { setFs(fs - 1); });
  $('fp').addEventListener('click', function () { setFs(fs + 1); });
  setFs(fs);
  $('rst').addEventListener('click', function () { if (ta.value.trim() && !confirm('تمسح الكود الحالي وترجع للمثال؟')) return; setCode(EX[lang][0][1]); save(); clearOut(); });

  // ———— فتح كود من صفحات الموقع ————
  function wrapCalls(text, l) {
    if (l === 'python') {
      // كل استدعاء في سطر مستقل يُعرض ناتجه (مثل المثال المكتوب في الصفحة)، لا آخر واحد فقط
      var KW = /^(print|def|class|for|while|if|elif|else|with|import|from|return|assert|del|raise|try|except|finally|lambda|await|async|yield|global|nonlocal|pass|break|continue)\b/;
      var seen = false;
      var py = text.split('\n').map(function (r) {
        var m = /^[A-Za-z_][\w.]*\(.*\)\s*$/.exec(r);
        if (!m || KW.test(r) || (r.match(/\(/g) || []).length !== (r.match(/\)/g) || []).length || /#/.test(r)) return r;
        seen = true; return '_tw_show(' + r.trim() + ')';
      });
      return seen ? 'def _tw_show(v):\n    if v is not None:\n        print(repr(v))\n' + py.join('\n') : text;
    }
    if (l !== 'javascript') return text;
    var rows = text.split('\n'), stmts = [], buf = '', depth = 0;
    rows.forEach(function (r, i) {
      buf += (buf ? '\n' : '') + r;
      depth += (r.match(/[\(\[\{]/g) || []).length - (r.match(/[\)\]\}]/g) || []).length;
      var next = rows[i + 1];
      if (depth <= 0 && !(next !== undefined && /^\s*(\.|\?\.)/.test(next))) { stmts.push(buf); buf = ''; depth = 0; }
    });
    if (buf) stmts.push(buf);
    var printed = false, lastDecl = null;
    var res = stmts.map(function (s) {
      var t = s.trim();
      if (!t || t.split('\n').every(function (x) { return /^\s*(\/\/.*)?$/.test(x); })) return s;
      var dm = /^(?:const|let|var)\s+(\w+)\s*=/.exec(t);
      lastDecl = dm ? dm[1] : null;
      if (/^(const|let|var|function|class|if|for|while|import|export|async function|try|switch)\b/.test(t)) return s;
      if (/^console\./.test(t)) { printed = true; return s; }
      var body = s.replace(/;\s*$/, ''), comments = '', m;
      while ((m = /^(\s*\/\/[^\n]*\n)/.exec(body))) { comments += m[1]; body = body.slice(m[1].length); }
      if (/;/.test(body.replace(/(["'`])(?:\\.|(?!\1).)*\1/g, ''))) return s;
      printed = true;
      return comments + 'console.log(' + body.trim() + ');';
    });
    if (lastDecl && !printed && !/console\./.test(text)) res.push('console.log(' + lastDecl + ');');
    return res.join('\n');
  }
  function looksNode(c) { return /^\s*import\s.+from\s|require\(|process\.env|createServer|express\(|\bapp\.(get|post|use)\(/m.test(c); }
  function fromParam() {
    var id = (new URLSearchParams(location.search).get('from') || '').toLowerCase();
    if (!/^[a-z0-9-]{1,80}$/.test(id)) return false;
    fetch('/p/' + id + '.md').then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
      var m = /^```(\w+)\n([\s\S]*?)\n```[ \t]*$/m.exec(t); if (!m) throw 0;
      var fl = m[1].toLowerCase(); fl = fl === 'js' ? 'javascript' : fl;
      var code = m[2].replace(/\s+$/, '') + '\n';
      var call = /\*\*الاستدعاء[^*\n]*\*\*\s*^```\w*\n([\s\S]*?)\n```[ \t]*$/m.exec(t);
      var title = (/^#\s+(.+)$/m.exec(t) || [])[1];
      if (LANGS[fl]) {
        code = code.replace(/^\s*export\s+default\s+/gm, '').replace(/^export\s+(?=(async|function|const|let|var|class)\b)/gm, '');
        var seed = /^#\s*محتوى (\S+):\n((?:#.*\n)+?)#\s*بعد التشغيل/m.exec(call ? call[1] + '\n' : '');
        if (fl === 'python' && seed) {
          // الكود يقرأ ملفاً: نجهّز الملف من المثال، ونطبع الملف الناتج بعد التشغيل
          var rows = seed[2].replace(/^# ?/gm, '').replace(/\n+$/, '');
          code = 'open(' + JSON.stringify(seed[1]) + ', "w", encoding="utf-8").write(' + JSON.stringify(rows + '\n') + ')  # جهّزنا الملف للتجربة\n\n' + code + '\nprint(open("out.csv", encoding="utf-8-sig").read())\n';
        } else if (call) code += '\n' + (fl === 'python' ? '# ' : fl === 'sql' ? '-- ' : '// ') + 'مثال الاستدعاء:\n' + wrapCalls(call[1].replace(/\s+$/, ''), fl) + '\n';
        setLang(fl, true); setCode(code); save();
        hint(looksNode(code) ? 'هذا الكود مكتوب لسيرفر (Node) وما يشتغل كامل في المختبر، لكن تقدر تجرّب أجزاءً منه وتعدّل عليه.' : 'فتحنا لك الكود: ' + (title || id) + '. نشغّله لك الحين، وتقدر تعدّل عليه وتشغّله من جديد.');
        // كود من مكتبة الموقع نفسها (مو رابط مشاركة): نشغّله تلقائياً إلا لو مكتوب لسيرفر
        if (!looksNode(code)) setTimeout(function () { if (!running) run(); }, 400);
      } else {
        setLang('javascript', true); setCode(code);
        hint('هذا الكود بلغة ' + fl + ' وما يشتغل في المختبر (اللغات المتاحة: بايثون، جافاسكربت، SQL، HTML)، لكن تقدر تنسخه.');
      }
    }).catch(function () { hint('ما قدرنا نفتح هذا الكود. ألصقه هنا بنفسك.'); });
    return true;
  }

  // ———— بدء ————
  var startLang = 'python'; try { var sl = localStorage.getItem('tw_lab_lang'); if (LANGS[sl]) startLang = sl; } catch (e) {}
  setLang(startLang, true);
  var saved = load(startLang);
  setCode(saved !== null ? saved : EX[startLang][0][1]);
  function fromHash() {
    var m = /^#([pjsh])=([\w-]+)$/.exec(location.hash); if (!m) return false;
    var l = { p: 'python', j: 'javascript', s: 'sql', h: 'html' }[m[1]], c;
    try { c = b64d(m[2]); } catch (e) { hint('رابط المشاركة تالف.'); return false; }
    setLang(l, true); setCode(c);
    hint('هذا كود وصلك برابط مشاركة. راجعه قبل ما تشغّله، ما نشغّل أي كود تلقائياً.');
    return true;
  }
  if (!fromHash() && !fromParam()) { /* آخر ما كتبه الزائر */ }
})();
