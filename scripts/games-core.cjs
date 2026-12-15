// لعبتا الكلمات: «الكلمة المخبأة» و«فكّ الحروف». كلها في المتصفح
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
(function (root) {
  var norm = function (s) { return String(s).replace(/[أإآ]/g, 'ا'); };
  var WORDS = ('مدرسة مكتبة حديقة سيارة طائرة سفينة غزالة زرافة دجاجة حمامة نحلة فراشة سلحفاة ثعلبان برتقال تفاحة فراولة ملوخية طماطم بصلة ليمونة زيتونة شوكولا مظلة حقيبة محفظة نافذة ستارة سجادة وسادة بطانية ملعقة سكين صحون طاولة خزانة ثلاجة غسالة مكنسة مروحة شاشة هاتف حاسوب طابعة كاميرا ساعة نظارة قميص معطف حذاء جوارب عمامة قفازات مفتاح دفتر ممحاة مسطرة مقلمة رسالة جريدة مجلة قصيدة حكاية رواية لوحة تمثال متحف مسرح ملعب مسجد مصنع مزرعة مخبز مطعم فندق سوبر مطار محطة ميناء شارع رصيف جسور نفقات قلعة قصور خيمة صحراء واحة جزيرة شلال بحيرة محيط غيمة عاصفة صاعقة ضباب ربيع خريف شتاء صيفية زهور وردة نخلة شجرة أوراق جذور ثمار بذور صخرة رمال تلال هضبة وادي كهوف بركان زلزال كوكب نجوم هلال شروق غروب فجرا مساء صباح ظهيرة طبيب مهندس معلم طيار نجار حداد خياط رسام كاتب شاعر بحار صياد مزارع طباخ خباز حلاق سائق شرطي جندي قاضي محامي ممرضة صيدلي عالم تلميذ صديق جيران ضيوف عروس عريس أطفال أجداد أحفاد فرحة بسمة ضحكة دمعة حنين أمانة شجاعة كرامة حكمة صداقة محبة رحمة عدالة حرية سلام أحلام آمال ذكرى هدية مفاجأة رحلة نزهة سباق مباراة بطولة كؤوس ميدان فريق لاعب حارس هدف شبكة مضرب دراجة قطار حافلة مركبة شراع مجداف مرساة بوصلة خريطة منارة فانوس مصباح شمعة موقد فرن قدور إبريق فنجان زجاجة سلة صندوق حبال سلالم مطرقة منشار مسمار برغي مقص إبرة خيوط قماش حرير صوف قطن ذهب فضة نحاس حديد لؤلؤ مرجان ياقوت زمرد مدينة قرية بلدية منطقة عاصمة دولة حكومة وزارة سفارة شرطة محكمة جامعة كلية معامل مختبر مصلحة مؤسسة شركة بقالة مغسلة ورشة صيدلة عيادة مشفى حمامات مطابخ غرفة صالة شرفة حوشة بوابة عتبة سقوف جدار أعمدة مصعد موقف ممشى رياضة سباحة ملاكمة فروسية رماية مطالعة قراءة كتابة حساب جغرافي تاريخ علوم لغات أدبي فنون رسمة صورة شاطئ ساحل مرفأ قارب زورق باخرة غواصة مروحية منطاد صاروخ مقعد مقود عجلة محرك وقود بنزين مازوت كهرب شاحنة جرافة رافعة عربة هودج سرج لجام حدوة قافلة مسافر سائح دليل تذكرة جواز تأشيرة حقائب أمتعة خرائط سياحة إجازة عطلة أعياد حفلة وليمة ضيافة مائدة فطور غداء عشاء سحور حلوى معمول كنافة بسبوسة مهلبية شوربة سلطة فطيرة شطيرة معجنة بهارات زعفران قرنفل نعناع بقدونس كزبرة كمون فلفل شطة خردل زنجبيل هيلة عصير قهوة لبنة زبدة قشطة دقيق سكرة ملحة زيتون عنقود رمانة خوخة تينة مشمشة كرزة موزة شمامة جزرة خيارة فاصوليا بازلاء باذنجان كوسة سبانخ ملفوف قرنبيط قرعة فستق لوزة جوزة بندق صنوبر كستنا حمائم عصافير ببغاء طاووس نعامة بطريق دلافين حيتان أسماك قرش أخطبوط سرطان ضفادع تماسيح أفاعي عقرب عنكبوت جرادة بعوضة ذبابة نملة دودة خنفسة قنفذ سنجاب فأرة أرانب جراء خروف نعجة ماعزة بقرة جاموس حصان مهرة بغلة ناقة بعير فيلة أسود نمور فهود ذئاب ضباع غزلان وعول').split(' ');
  var FIVE = WORDS.filter(function (w, i) { return norm(w).length === 5 && WORDS.indexOf(w) === i; });
  var BANK = {
    'حيوان': 'أرنب ثعلب جمل حصان خروف دجاجة ذئب زرافة سلحفاة صقر ضفدع طاووس غزال فراشة فيل قرد كنغر نمر هدهد تمساح دلفين نعامة أخطبوط عصفور',
    'طعام': 'برتقال تفاح رمان زيتون عدس فراولة خيار طماطم بطيخ ليمون عسل جبنة خبز كمثرى مشمش جزر بصل ملفوف سمسم قرفة',
    'في البيت': 'ثلاجة غسالة مكنسة نافذة ستارة سجادة وسادة خزانة مروحة طاولة كرسي سرير مرآة مصباح ملعقة إبريق فنجان مطبخ شرفة',
    'الطبيعة': 'صحراء جزيرة شلال بحيرة محيط عاصفة ضباب زهرة نخلة شجرة صخرة هضبة بركان كوكب هلال غروب شروق نهر جبل',
    'مهنة': 'طبيب مهندس معلم طيار نجار حداد خياط رسام كاتب بحار صياد مزارع طباخ خباز حلاق سائق قاضي محامي صيدلي',
    'مدينة عربية': 'القاهرة بغداد دمشق بيروت الرباط تونس الجزائر الخرطوم صنعاء مسقط الدوحة المنامة الكويت عمان طرابلس نواكشوط مقديشو الرياض أبوظبي القدس',
  };
  Object.keys(BANK).forEach(function (k) { BANK[k] = BANK[k].split(' '); });

  // ترتيب ثابت يبدو عشوائياً، فيتفق الجميع على كلمة اليوم
  function mix(seed) {
    var x = seed >>> 0 || 1;
    return function () { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
  }
  function shuffle(list, rnd) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  var dayNo = function (ms) { return Math.floor((ms + 3 * 3600e3) / 864e5) - 20800; };
  var wordOf = function (day) { return shuffle(FIVE, mix(7))[((day % FIVE.length) + FIVE.length) % FIVE.length]; };

  // 2 في مكانه، 1 موجود في مكان ثان، 0 غير موجود
  function score(guess, answer) {
    var g = norm(guess).split(''), a = norm(answer).split(''), out = g.map(function () { return 0; }), left = {};
    a.forEach(function (c, i) { if (g[i] === c) out[i] = 2; else left[c] = (left[c] || 0) + 1; });
    g.forEach(function (c, i) { if (out[i] !== 2 && left[c] > 0) { out[i] = 1; left[c]--; } });
    return out;
  }

  function puzzles(seed) {
    var rnd = mix(seed * 2654435761);
    return shuffle(Object.keys(BANK), rnd).slice(0, 5).map(function (kind) {
      var word = shuffle(BANK[kind], rnd)[0], letters = word.split(''), mixed = letters;
      for (var k = 0; k < 9 && mixed.join('') === word; k++) mixed = shuffle(letters, rnd);
      return { kind: kind, word: word, mixed: mixed };
    });
  }

  var api = { norm: norm, FIVE: FIVE, BANK: BANK, score: score, wordOf: wordOf, dayNo: dayNo, puzzles: puzzles };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  var box = document.querySelector('[data-game]');
  if (!box) return;
  var el = function (tag, text, cls) { var x = document.createElement(tag); if (text !== undefined) x.textContent = text; if (cls) x.className = cls; return x; };
  var btn = function (text, fn, cls) { var b = el('button', text, cls || 'btn'); b.type = 'button'; b.addEventListener('click', function () { fn(b); }); return b; };
  var load = function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  var save = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var today = dayNo(Date.now());
  var share = function (text) {
    return btn('انسخ نتيجتك', function (b) { navigator.clipboard.writeText(text).then(function () { b.textContent = 'انتسخت ✓ الصقها لمن تبي'; }); }, 'btn pri');
  };

  var GAMES = {};
  GAMES.word = function () {
    var board = box.querySelector('.gm-board'), keys = box.querySelector('.gm-keys'), msg = box.querySelector('[data-msg]'), end = box.querySelector('.gm-end');
    var answer, rows, typed, daily, used;
    var SIZE = 5, TRIES = 6, NAMES = ['غير موجود', 'في مكان ثاني', 'في مكانه'];
    function start(isDaily) {
      daily = isDaily;
      answer = daily ? wordOf(today) : FIVE[Math.floor(Math.random() * FIVE.length)];
      var saved = daily && load('gm-word');
      rows = saved && saved.day === today ? saved.rows : [];
      typed = '';
      paint();
    }
    var done = function () { return rows.length >= TRIES || rows.some(function (r) { return norm(r) === norm(answer); }); };
    function paint() {
      used = {};
      board.textContent = '';
      for (var i = 0; i < TRIES; i++) {
        var line = el('div', undefined, 'gm-row'), word = rows[i] || (i === rows.length ? typed : ''), marks = rows[i] ? score(rows[i], answer) : null;
        for (var j = 0; j < SIZE; j++) {
          var cell = el('div', word.charAt(j), 'gm-cell' + (marks ? ' s' + marks[j] : word.charAt(j) ? ' on' : ''));
          if (marks) { cell.setAttribute('aria-label', word.charAt(j) + ': ' + NAMES[marks[j]]); used[word.charAt(j)] = Math.max(used[word.charAt(j)] === undefined ? -1 : used[word.charAt(j)], marks[j]); }
          line.appendChild(cell);
        }
        board.appendChild(line);
      }
      keys.querySelectorAll('[data-k]').forEach(function (k) { var u = used[k.getAttribute('data-k')]; k.className = u === undefined ? '' : 's' + u; });
      end.textContent = '';
      if (!done()) return;
      var won = norm(rows[rows.length - 1]) === norm(answer);
      msg.textContent = won ? 'أحسنت! طلعتها من ' + rows.length + ' محاولات.' : 'انتهت المحاولات. الكلمة: ' + answer;
      var grid = rows.map(function (r) { return score(r, answer).map(function (s) { return s === 2 ? '🟩' : s === 1 ? '🟨' : '⬜'; }).join(''); }).join('\n');
      if (daily) end.appendChild(share('الكلمة المخبأة ' + today + ' — ' + (won ? rows.length : 'X') + '/' + TRIES + '\n' + grid + '\nhttps://tatweea.com/games/hidden-word/'));
      end.appendChild(btn('العب كلمة ثانية', function () { msg.textContent = ''; start(false); }));
    }
    function press(k) {
      if (done()) return;
      msg.textContent = '';
      if (k === '⌫') typed = typed.slice(0, -1);
      else if (k === 'إدخال') {
        if (typed.length < SIZE) { msg.textContent = 'أكمل خمسة حروف.'; return; }
        rows.push(typed); typed = '';
        if (daily) save('gm-word', { day: today, rows: rows });
      } else if (typed.length < SIZE) typed += k;
      paint();
    }
    ['ض ص ث ق ف غ ع ه خ ح ج', 'ش س ي ب ل ا ت ن م ك ط', 'ذ د ز ر و ة ى ظ ئ ء ؤ', 'إدخال ⌫'].forEach(function (r) {
      var line = el('div');
      r.split(' ').forEach(function (k) { var b = btn(k, function () { press(k); }, ''); if (k.length === 1 && k !== '⌫') b.setAttribute('data-k', k); line.appendChild(b); });
      keys.appendChild(line);
    });
    document.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.key === 'Enter') { if (e.target.tagName !== 'BUTTON') press('إدخال'); }
      else if (e.key === 'Backspace') press('⌫');
      else if (/^[ء-ي]$/.test(norm(e.key))) press(norm(e.key));
    });
    start(true);
  };

  GAMES.letters = function () {
    var stage = box.querySelector('.gm-stage'), list, i, hits, picked, daily;
    function start(isDaily) {
      daily = isDaily;
      list = puzzles(daily ? today : Math.floor(Math.random() * 1e6) + 1);
      var saved = daily && load('gm-letters');
      var ok = saved && saved.day === today;
      i = ok ? saved.hits.length : 0; hits = ok ? saved.hits : []; picked = [];
      paint();
    }
    function next(won) {
      hits.push(won ? 1 : 0); i++; picked = [];
      if (daily) save('gm-letters', { day: today, hits: hits });
      paint(won ? 'صح!' : 'الكلمة كانت: ' + list[i - 1].word);
    }
    function paint(note) {
      stage.textContent = '';
      stage.appendChild(el('p', note || '', 'gm-note'));
      if (i >= list.length) {
        var total = hits.reduce(function (a, b) { return a + b; }, 0);
        stage.appendChild(el('p', 'نتيجتك ' + total + ' من ' + list.length, 'gm-score'));
        if (daily) stage.appendChild(share('فكّ الحروف ' + today + ' — ' + total + '/' + list.length + '\n' + hits.map(function (h) { return h ? '🟩' : '⬜'; }).join('') + '\nhttps://tatweea.com/games/unscramble/'));
        stage.appendChild(btn('العب جولة ثانية', function () { start(false); }));
        return;
      }
      var p = list[i];
      stage.appendChild(el('p', 'الكلمة ' + (i + 1) + ' من ' + list.length + ' · ' + p.kind, 'gm-note'));
      var slots = el('div', undefined, 'gm-row gm-slots');
      p.mixed.forEach(function (c, n) {
        var cell = btn(picked[n] === undefined ? '' : p.mixed[picked[n]], function () { picked.splice(n, 1); paint(); }, 'gm-cell');
        cell.setAttribute('aria-label', picked[n] === undefined ? 'فارغ' : 'شيل ' + p.mixed[picked[n]]);
        slots.appendChild(cell);
      });
      stage.appendChild(slots);
      var pool = el('div', undefined, 'gm-row gm-pool');
      p.mixed.forEach(function (c, n) {
        var b = btn(c, function () {
          picked.push(n);
          var made = picked.map(function (x) { return p.mixed[x]; }).join('');
          if (made.length < p.word.length) paint();
          else if (made === p.word || BANK[p.kind].indexOf(made) > -1) next(true);
          else { picked = []; paint('مو هذي، جرّب ترتيباً ثانياً.'); }
        }, 'gm-cell on');
        b.disabled = picked.indexOf(n) > -1;
        pool.appendChild(b);
      });
      stage.appendChild(pool);
      stage.appendChild(btn('ما عرفتها', function () { next(false); }));
    }
    start(true);
  };

  GAMES[box.getAttribute('data-game')]();
})(this);
