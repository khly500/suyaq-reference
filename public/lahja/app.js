// «علّم الذكاء الاصطناعي لهجتك» — واجهة اللعب والقوائم والاختبار.
(function () {
  var API = '/x/lahja';
  var data = JSON.parse(document.getElementById('lj-data').textContent); // أسماء الدول فقط
  var ls = window.localStorage;

  function token() {
    var t = ls.getItem('lj-t');
    if (!t) { t = crypto.randomUUID(); ls.setItem('lj-t', t); }
    return t;
  }
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'text') n.textContent = attrs[k];
      else if (k === 'on') n.addEventListener('click', attrs[k]);
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function p(text, cls) { return el('p', { class: cls || 'lj-mut', text: text }); }
  function btn(text, fn) { return el('button', { type: 'button', class: 'btn', text: text, on: fn }); }
  function fill(box, kids) { box.textContent = ''; kids.forEach(function (k) { if (k) box.appendChild(k); }); }
  function flag(cc) { return el('img', { class: 'lj-flag', src: '/lahja/flags/' + cc + '.svg', alt: '', width: '32', height: '24' }); }
  function get(q) { return fetch(API + '?' + q).then(function (r) { return r.json(); }); }
  function post(body) {
    body.t = token();
    return fetch(API, { method: 'POST', body: JSON.stringify(body), signal: AbortSignal.timeout(12000) }).then(function (r) {
      return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'خطأ'); return j; });
    });
  }

  // ---------- اللعب ----------
  var game = document.getElementById('lj-game');
  if (game) {
    var cc = game.getAttribute('data-cc');
    var skipped = [];
    var beat = function () { return Number(ls.getItem('lj-beat') || 0); };

    var fail = function (e) {
      fill(game, [p(e && e.message && /[ء-ي]/.test(e.message) ? e.message : 'ما وصلنا للخادم، جرّب مرة ثانية.', 'lj-err'), btn('إعادة', next)]);
    };
    var next = function () {
      fill(game, [p('الذكاء الاصطناعي يفكر…')]);
      post({ a: 'next', c: cc, skip: skipped }).then(show).catch(fail);
    };
    var send = function (word, right, meaning, pick) {
      return post({ a: 'answer', c: cc, word: word, right: right, meaning: meaning, pick: pick }).then(function () {
        if (!right) ls.setItem('lj-beat', beat() + 1);
        refresh();
        next();
      });
    };
    var meaningForm = function (word) {
      var m = el('input', { type: 'text', maxlength: '90', placeholder: 'معناها عندنا…', 'aria-label': 'معنى الكلمة' });
      var err = p('', 'lj-err');
      m.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); m.parentNode.querySelector('.lj-send').click(); } });
      var go = btn('أرسل', function () {
        send(word, false, m.value).catch(function (e) { err.textContent = e.message; });
      });
      go.classList.add('lj-send');
      return [m, go, err];
    };
    // المعنى ومعه الصيغ الأخرى، بدون تكرار
    var fullMeaning = function (d) {
      var first = d.guess.replace(/[.\s]+$/, '');
      var more = (d.also || '').split('، ').filter(function (w) { return w && first.indexOf(w) < 0; });
      return [first].concat(more).join('، ');
    };
    var show = function (d) {
      if (d.q) {
        var q = d.q, err = p('', 'lj-err');
        var reply = function (v) { post({ a: 'q', c: cc, id: q.id, choice: v }).then(next).catch(function (e) { err.textContent = e.message; }); };
        var own = el('input', { type: 'text', maxlength: '90', placeholder: 'المعنى الصح عندنا…', 'aria-label': 'تصحيحك' });
        fill(game, [p('وش رأيك في هذا؟'), p(q.context, 'lj-guess'), p(q.question, 'lj-guess')]
          .concat(q.options.map(function (o) { return btn(o, function () { reply(o); }); }))
          .concat([p('كلها غلط؟ صححها:', 'lj-guess'), own, btn('أرسل', function () { reply(own.value); }), btn('ما أعرفها', function () { skipped.push('q:' + q.id); next(); }), err]));
        return;
      }
      if (d.check) {
        fill(game, [p('سؤال تأكد إنك من أهلها'), el('div', { class: 'lj-word', text: d.check.word }), p('وش معناها؟', 'lj-guess')].concat(
          d.check.options.map(function (o) {
            return btn(o, function () { post({ a: 'check', c: cc, word: d.check.word, choice: o }).then(next).catch(fail); });
          })));
        return;
      }
      if (d.done) {
        var w = el('input', { type: 'text', maxlength: '25', placeholder: 'كلمة من لهجتك', 'aria-label': 'كلمة جديدة' });
        var m = el('input', { type: 'text', maxlength: '90', placeholder: 'ومعناها', 'aria-label': 'معنى الكلمة الجديدة' });
        var msg = p('', 'lj-err');
        fill(game, [p('خلّصت كل الكلمات 👏', 'lj-guess'), p('علّمه كلمة ما يعرفها:'), w, m, btn('أضف الكلمة', function () {
          post({ a: 'suggest', c: cc, word: w.value, meaning: m.value }).then(function () {
            w.value = ''; m.value = ''; msg.textContent = 'وصلت، شكراً. عندك غيرها؟';
          }).catch(function (e) { msg.textContent = e.message; });
        }), msg]);
        return;
      }
      var head = [p('غلبت الذكاء ' + beat() + ' مرة · جاوبت ' + d.count), el('div', { class: 'lj-word', text: d.word }), d.example ? p('مثال: «' + d.example + '»') : null];
      var skip = btn('ما أعرفها', function () {
        skipped.push(d.word);
        post({ a: 'skip', c: cc, word: d.word }).catch(function () {}).then(next);
      });
      var form = meaningForm(d.word);
      var choice = function (m) {
        var item = el('span', { class: 'lj-pick' }, [
          btn(m, function () { send(d.word, false, m, true).catch(fail); }),
          el('button', { type: 'button', class: 'lj-report', text: 'بلّغ', on: function () {
            post({ a: 'report', c: cc, word: d.word, meaning: m }).then(function () { item.remove(); }).catch(fail);
          } }),
        ]);
        return item;
      };
      if (d.options) {
        fill(game, head.concat([p('وش معناها؟', 'lj-guess')], d.options.map(choice), [skip, p('غير كذا؟ اكتب معناها عندكم:', 'lj-guess')], form));
        return;
      }
      var crowd = [];
      if (d.others && d.others.length) {
        crowd.push(p('أهل بلدك قالوا:', 'lj-guess'));
        crowd = crowd.concat(d.others.map(choice));
      }
      var intro = d.guess
        ? [p('الذكاء الاصطناعي يقول: ' + fullMeaning(d), 'lj-guess'), btn('صح', function () { send(d.word, true).catch(fail); }), skip]
        : [p('الذكاء ما قدر يخمّن. علّمه:', 'lj-guess'), skip];
      fill(game, head.concat(intro, crowd, [p(d.guess || crowd.length ? 'غلط؟ اكتب معناها عندكم:' : 'اكتب معناها عندكم:', 'lj-guess')], form));
    };
    // خانة دائمة لجمع كلمات جديدة من أي دولة
    (function () {
      var w = el('input', { type: 'text', maxlength: '25', placeholder: 'الكلمة', 'aria-label': 'كلمة من لهجتك' });
      var m = el('input', { type: 'text', maxlength: '90', placeholder: 'ومعناها', 'aria-label': 'معنى الكلمة' });
      var msg = p('', 'lj-err');
      var send = btn('أضف الكلمة', function () {
        post({ a: 'suggest', c: cc, word: w.value, meaning: m.value }).then(function () {
          w.value = ''; m.value = ''; msg.textContent = 'وصلت، شكراً. عندك غيرها؟';
        }).catch(function (e) { msg.textContent = e.message; });
      });
      game.parentNode.insertBefore(el('div', { class: 'lj-card' }, [p('عندك كلمة من لهجتك؟ علّمنا إياها', 'lj-guess'), w, m, send, msg]), game.nextSibling);
    })();

    var start = document.getElementById('lj-start');
    start.addEventListener('click', next);

    // ---------- ترتيبي والقائمة ----------
    var meBox = document.getElementById('lj-me');
    var boardBox = document.getElementById('lj-board');
    var all = false;

    var registerForm = function () {
      var n = el('input', { type: 'text', maxlength: '24', placeholder: 'الاسم اللي يظهر في القائمة', 'aria-label': 'الاسم' });
      var e = el('input', { type: 'email', maxlength: '120', placeholder: 'بريدك', 'aria-label': 'البريد', dir: 'ltr' });
      var err = p('', 'lj-err');
      return [n, e, btn('سجّل اسمي', function () {
        post({ a: 'register', c: cc, nick: n.value, email: e.value }).then(function () {
          ls.setItem('lj-reg', '1'); refresh();
        }).catch(function (x) { err.textContent = x.message; });
      }), err];
    };

    var renderBoard = function (d) {
      var me = d.me;
      if (me) {
        var lines = [el('p', { class: 'lj-guess', text: 'ترتيبك: رقم ' + me.rank + ' — ' + me.points + ' نقطة' })];
        if (me.nick) {
          lines.push(p(me.waiting ? 'اسمك «' + me.nick + '» محفوظ.' : 'تظهر باسم «' + me.nick + '».'), btn('احذف اسمي وبريدي', function () {
            if (!window.confirm('نحذف اسمك وبريدك؟')) return;
            post({ a: 'forget' }).then(function () { ls.removeItem('lj-reg'); refresh(); });
          }));
        } else {
          lines.push(p('أنت في القائمة لكن بدون اسم لأنك غير مسجل. سجّل عشان يبان اسمك (التسجيل اختياري).'));
          lines = lines.concat(registerForm());
        }
        fill(meBox, [el('div', { class: 'lj-card' }, lines)]);
      } else fill(meBox, []);

      if (!d.top.length) return;
      var rows = d.top.slice(0, all ? 100 : 10).map(function (r, i) {
        return el('div', { class: 'lj-row' + (r.me ? ' me' : '') }, [
          el('b', { text: String(i + 1) }),
          el('span', { class: 'n', text: r.nick || 'غير مسجل' }),
          el('span', { class: 'lj-mut', text: r.points + ' نقطة' }),
        ]);
      });
      if (!all && d.top.length > 10) rows.push(btn('أظهر أول 100', function () { all = true; renderBoard(d); }));
      fill(boardBox, rows);
    };

    var refresh = function () {
      var t = ls.getItem('lj-t') || '';
      get('a=board&c=' + cc + '&t=' + encodeURIComponent(t)).then(function (d) {
        if (d.error) return;
        renderBoard(d);
      }).catch(function () {});
    };
    refresh();
  }

  // ---------- ترتيب الأوائل: الدول ----------
  var ranks = document.getElementById('lj-ranks');
  if (ranks) {
    get('a=race').then(function (d) {
      var counts = {};
      (d.race || []).forEach(function (r) { counts[r.country] = r.n; });
      var rows = Array.prototype.slice.call(ranks.children);
      rows.sort(function (x, y) { return (counts[y.getAttribute('data-cc')] || 0) - (counts[x.getAttribute('data-cc')] || 0); });
      rows.forEach(function (row, i) {
        var n = counts[row.getAttribute('data-cc')] || 0;
        row.querySelector('b').textContent = n ? String(i + 1) : '';
        row.lastChild.textContent = n ? n + ' إجابة' : 'ابدأها أنت';
        ranks.appendChild(row);
      });
    }).catch(function () {});
  }

  // ---------- ترتيب الأوائل: دولة ----------
  var top = document.getElementById('lj-top');
  if (top) {
    var t = ls.getItem('lj-t') || '';
    get('a=board&c=' + top.getAttribute('data-cc') + '&t=' + encodeURIComponent(t)).then(function (d) {
      if (d.error || !d.top.length) return;
      var rows = d.top.map(function (r, i) {
        return el('div', { class: 'lj-row' + (r.me ? ' me' : '') }, [
          el('b', { text: ['🥇', '🥈', '🥉'][i] || String(i + 1) }),
          el('span', { class: 'n', text: r.nick || 'غير مسجل' }),
          el('span', { class: 'lj-mut', text: r.points + ' نقطة' }),
        ]);
      });
      if (d.me) rows.unshift(p('ترتيبك: رقم ' + d.me.rank + ' من ' + d.players + (d.me.nick ? '' : ' (بدون اسم لأنك غير مسجل)'), 'lj-guess'));
      fill(top, rows);
    }).catch(function () {});
  }

  // ---------- اختبر نفسك بلهجة غيرك ----------
  var quiz = document.getElementById('lj-quiz');
  if (quiz) {
    var own = game ? game.getAttribute('data-cc') : '';
    var seen = [], i = 0, score = 0;
    var ask = function () {
      if (i >= 6) {
        fill(quiz, [el('p', { class: 'lj-word', text: score + ' / 6' }), p(score >= 4 ? 'ممتاز، تفهم لهجات غيرك!' : 'اللهجات واسعة، جرّب مرة ثانية.', 'lj-guess'), btn('اختبار جديد', startQuiz)]);
        return;
      }
      post({ a: 'quiz', c: own, skip: seen }).then(function (q) {
        seen.push(q.word);
        fill(quiz, [p('سؤال ' + (i + 1) + ' من 6 · من ' + data[q.cc].name), flag(q.cc), el('div', { class: 'lj-word', text: q.word })].concat(q.options.map(function (o) {
          return btn(o, function () {
            post({ a: 'quizcheck', c: own, from: q.cc, word: q.word, choice: o }).then(function (r) {
              if (r.ok) score++;
              i++;
              fill(quiz, [p(r.ok ? 'صح' : 'غلط', 'lj-word'), p(q.word + ' = ' + r.meaning, 'lj-guess'), btn('التالي', ask)]);
            }).catch(function () {});
          });
        })));
      }).catch(function () { fill(quiz, [p('ما وصلنا للخادم.', 'lj-err'), btn('إعادة', ask)]); });
    };
    var startQuiz = function () { seen = []; i = 0; score = 0; ask(); };
    document.getElementById('lj-qstart').addEventListener('click', startQuiz);
  }
})();
