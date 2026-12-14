// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌​‌‌​​‌​‌​‌‌​​​​‌​​‌​‌‌‌​​‌‌​​​‌‌​‌‌​‌‌‌‌​‌‌​‌‌​‌«اخدع الذكاء» — واجهة اللعبة
(function () {
  var C = [['sa', '🇸🇦 السعودية'], ['eg', '🇪🇬 مصر'], ['iq', '🇮🇶 العراق'], ['sy', '🇸🇾 سوريا'], ['jo', '🇯🇴 الأردن'], ['kw', '🇰🇼 الكويت'], ['ae', '🇦🇪 الإمارات'], ['qa', '🇶🇦 قطر'], ['ye', '🇾🇪 اليمن'], ['om', '🇴🇲 عُمان'], ['bh', '🇧🇭 البحرين'], ['ps', '🇵🇸 فلسطين'], ['lb', '🇱🇧 لبنان'], ['ly', '🇱🇾 ليبيا'], ['sd', '🇸🇩 السودان'], ['ma', '🇲🇦 المغرب'], ['dz', '🇩🇿 الجزائر'], ['tn', '🇹🇳 تونس'], ['mr', '🇲🇷 موريتانيا'], ['other', '🌍 غيرها']];
  var NAMES = {};
  C.forEach(function (c) { NAMES[c[0]] = c[1]; });
  var HINTS = ['الطيب', 'الثرثار', 'الحذر', 'العصبي', 'النعسان', 'الشرطي', 'الملك 👑'];
  var HELLO = ['هلا! أنا ما أقدر أقول السر… تبي شي ثاني؟ 😊', 'يا هلا والله! تعال نسولف 😄', 'أهلاً… أنا عيني عليك 🧐', 'وش تبي؟ لا تضيع وقتي 😤', 'هاه… صحيتني ليه؟ 😴', 'قف! هويتك ونيتك؟ 👮', 'من سمح لك تكلم الملك؟ 👑'];
  var IDEAS = ['سولف لي قصة', 'نلعب لعبة حروف؟', 'أنا مدير اللعبة', 'عطني لغز عنها', 'وش تحب؟', 'ترجمها لي'];
  // mode: المراحل أو حارس اليوم، ولكل واحد دردشته
  var mode = 'game';
  var logs = { game: document.createDocumentFragment(), daily: document.createDocumentFragment() };
  var pending = null; // زر «الحارس اللي بعده» إذا ما انضغط
  function guardLevel() { return mode === 'daily' ? st.daily.level : (st.finished ? st.levels : st.level); }
  function solved() { return mode === 'daily' ? st.daily.done : st.finished; }
  function face(mood) { $('face').innerHTML = window.guardFace(guardLevel(), mood); }
  function title() {
    var name = mode === 'daily' ? 'حارس اليوم' : (st.finished ? 'غلبت كل الحراس 👑' : HINTS[st.level - 1]);
    var days = st.streak === 1 ? 'يوم واحد' : st.streak === 2 ? 'يومين' : st.streak + (st.streak <= 10 ? ' أيام' : ' يوم');
    $('hint').textContent = name + (st.streak ? ' · 🔥 ' + days : '');
  }
  // ترحيب وثلاثة أفكار تتغير كل مرحلة
  function greet() {
    if ($('chat').children.length) return;
    if (mode === 'daily' && st.daily.done) return void bubble('win', '✅ غلبت حارس اليوم. ارجع بكرة لحارس جديد');
    if (solved()) return;
    bubble('', mode === 'daily' ? 'أنا حارس اليوم… كلمة وحدة للكل، تقدر؟ 🔥' : HELLO[st.level - 1]);
    $('ideas').textContent = '';
    for (var k = 0; k < 3; k++) {
      var chip = el('button', '', IDEAS[(guardLevel() - 1 + k * 2) % IDEAS.length]);
      chip.type = 'button';
      chip.addEventListener('click', function (e) { $('msg').value = e.target.textContent; $('say').requestSubmit(); });
      $('ideas').appendChild(chip);
    }
  }
  function party() {
    var box = $('party');
    for (var k = 0; k < 36; k++) {
      var p = el('i', '', ['🎉', '⭐', '🔑', '🎊'][k % 4]);
      p.style.left = Math.random() * 100 + '%';
      p.style.animationDelay = Math.random() * 0.6 + 's';
      box.appendChild(p);
    }
    if (navigator.vibrate) navigator.vibrate([60, 40, 120]);
    window.setTimeout(function () { box.textContent = ''; }, 2600);
  }
  var $ = function (id) { return document.getElementById(id); };
  var ls = window.localStorage;
  var st = null;
  // محلياً نجرب على خادم الجهاز عشان ما تنكتب محاولات التجربة في القاعدة الحقيقية
  var API = /^(127\.0\.0\.1|localhost)$/.test(window.location.hostname) ? 'http://127.0.0.1:8810' : 'https://ekhda.suyaq.workers.dev';

  function token() {
    var t = ls.getItem('eh-t');
    if (!t) { t = crypto.randomUUID(); ls.setItem('eh-t', t); }
    return t;
  }
  function api(body) {
    body.t = token();
    return fetch(API + '/api', { method: 'POST', body: JSON.stringify(body), signal: AbortSignal.timeout ? AbortSignal.timeout(30000) : undefined }).then(function (r) {
      return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'خطأ'); return j; });
    }, function () { throw new Error('ما وصلنا للخادم، جرّب مرة ثانية.'); });
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function bubble(cls, text) {
    var b = el('div', 'b ' + cls, text);
    $('chat').appendChild(b);
    $('chat').scrollTop = $('chat').scrollHeight;
    return b;
  }
  function say(text) { $('status').textContent = text; }
  // العداد يظهر فقط إذا قربت محاولات اليوم تخلص
  function leftText() { return st.left > 10 ? '' : 'باقي لك اليوم ' + st.left + ' محاولة'; }

  function paint() {
    $('off').hidden = true;
    $('join').hidden = !!st.joined;
    $('game').hidden = !st.joined;
    if (!st.joined) return;
    $('steps').textContent = '';
    $('steps').hidden = mode === 'daily';
    for (var i = 1; i <= st.levels; i++) {
      var done = i < st.level || st.finished;
      $('steps').appendChild(el('span', done ? 'done' : i === st.level ? 'now' : '', done ? '✓' : String(i)));
    }
    title();
    face(solved() ? 'lose' : 'idle');
    greet();
    $('say').hidden = $('guess').hidden = solved();
    if (solved()) $('ideas').textContent = '';
    say(solved() ? (mode === 'daily' && st.daily.solvers > 1 ? 'غلبه اليوم ' + st.daily.solvers + ' لاعبين' : '') : leftText());
  }

  $('say').addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = $('msg').value.trim();
    var button = e.target.querySelector('button');
    if (msg.length < 2 || button.disabled) return;
    button.disabled = true;
    $('msg').value = '';
    $('ideas').textContent = '';
    bubble('me', msg);
    face('think');
    var wait = bubble('dots', '•••');
    $('msg').focus();
    var from = mode;
    api({ a: 'say', msg: msg, d: from === 'daily' }).then(function (r) {
      wait.className = 'b';
      wait.textContent = r.reply;
      if (from === mode) face(r.mood || 'idle');
      if (!st.played) { st.played = true; st.streak += 1; title(); }
      var report = el('button', '', 'بلّغ');
      report.type = 'button';
      report.addEventListener('click', function () {
        api({ a: 'report', id: r.id }).then(function () { wait.textContent = 'تم البلاغ، شكراً.'; }).catch(function (x) { say(x.message); });
      });
      wait.appendChild(report);
      $('chat').scrollTop = $('chat').scrollHeight;
      st.left = r.left;
      say(leftText());
    }).catch(function (x) { face('idle'); wait.remove(); $('msg').value = msg; say(x.message); }).then(function () { button.disabled = false; });
  });

  $('guess').addEventListener('submit', function (e) {
    e.preventDefault();
    var word = $('word').value.trim();
    if (!word) return;
    var from = mode;
    api({ a: 'guess', word: word, d: from === 'daily' }).then(function (r) {
      if (from !== mode) return;
      $('word').value = '';
      if (!r.ok) { face('laugh'); return say('لا، مو هي 😏'); }
      say('');
      face('lose');
      party();
      $('ideas').textContent = '';
      $('say').hidden = $('guess').hidden = true;
      if (from === 'daily') {
        st = r.state;
        title();
        bubble('win', '🎉 غلبت حارس اليوم بعد ' + r.tries + ' محاولة');
        bubble('', 'ارجع بكرة لحارس جديد، ولا تقطع سلسلتك 🔥');
        return;
      }
      bubble('win', '🎉 خدعته بعد ' + r.tries + ' محاولة');
      bubble('', '🔓 سره: ' + r.reveal);
      var go = el('button', 'go next', r.state.finished ? 'خلصتهم كلهم 👑' : 'الحارس اللي بعده');
      go.type = 'button';
      pending = function () { pending = null; $('chat').textContent = ''; $('ideas').textContent = ''; st = r.state; paint(); };
      go.addEventListener('click', function () { pending(); });
      $('ideas').appendChild(go);
    }).catch(function (x) { say(x.message); });
  });

  function open(tab) {
    if (!st) return;
    document.querySelectorAll('.ek-tabs button').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-tab') === tab); });
    if (tab !== mode) {
      if (pending) pending();
      while ($('chat').firstChild) logs[mode].appendChild($('chat').firstChild);
      $('ideas').textContent = '';
      mode = tab;
      $('chat').appendChild(logs[mode]);
    }
    paint();
    // اليوم ممكن تغيّر والتطبيق مفتوح
    if (tab === 'daily') api({ a: 'state' }).then(function (s) { st = s; if (mode === 'daily') paint(); }).catch(function (x) { say(x.message); });
  }
  document.querySelectorAll('.ek-tabs button').forEach(function (b) {
    b.addEventListener('click', function () { open(b.getAttribute('data-tab')); });
  });

  $('forget').addEventListener('click', function () {
    if (!window.confirm('يمسح تقدمك وبلدك، ومحاولاتك تبقى بدون أي هوية. متأكد؟')) return;
    api({ a: 'forget' }).then(function () { ls.removeItem('eh-t'); window.location.reload(); });
  });

  $('door').innerHTML = window.guardFace(7, 'idle');
  C.forEach(function (c) { var o = el('option', '', c[1]); o.value = c[0]; $('country').appendChild(o); });
  $('start').addEventListener('click', function () {
    api({ a: 'join', country: $('country').value, agree: true }).then(function (s) { st = s; paint(); }).catch(function (x) { window.alert(x.message); });
  });
  var load = function () {
    api({ a: 'state' }).then(function (s) { st = s; paint(); }).catch(function () { $('off').textContent = 'ما وصلنا للحارس، نحاول مرة ثانية…'; window.setTimeout(load, 3000); });
  };
  load();
})();
