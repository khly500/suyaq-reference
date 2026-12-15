// زخرفة الأسماء والنصوص، عربي وإنجليزي. كلها في المتصفح
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
(function (root) {
  var AR = /[ء-ي]/;
  // الحروف التي تتصل بما بعدها، فيجوز مدّها
  var JOIN = 'بتثجحخسشصضطظعغفقكلمنهيئ';
  function stretch(s, n) {
    var out = '', a = Array.from(s);
    a.forEach(function (c, i) {
      out += c;
      var next = a[i + 1] || '';
      if (JOIN.indexOf(c) > -1 && AR.test(next) && next !== 'ء' && !(c === 'ل' && /[اأإآ]/.test(next))) out += 'ـ'.repeat(n);
    });
    return out;
  }
  function marks(s, list) {
    var i = 0;
    return Array.from(s).map(function (c) {
      return AR.test(c) && 'اأإآىةء'.indexOf(c) < 0 ? c + list[i++ % list.length] : c;
    }).join('');
  }
  var FRAMES = [['꧁ ', ' ꧂'], ['『', '』'], ['★彡 ', ' 彡★'], ['♡ ', ' ♡'], ['♛ ', ' ♛'], ['•°¯`• ', ' •´¯°•'], ['✿ ', ' ✿'], ['『★ ', ' ★』'], ['⚔ ', ' ⚔'], ['︵‿ ', ' ‿︵'], ['❖ ', ' ❖'], ['【', '】'], ['☾ ', ' ☽'], ['⫷ ', ' ⫸'], ['▁ ▂ ▄ ', ' ▄ ▂ ▁'], ['༺ ', ' ༻']];

  // حروف يونيكود الرياضية: [بداية الكبيرة، بداية الصغيرة، بداية الأرقام]
  var SETS = [[0x1D400, 0x1D41A, 0x1D7CE], [0x1D468, 0x1D482], [0x1D4D0, 0x1D4EA], [0x1D56C, 0x1D586], [0x1D5D4, 0x1D5EE, 0x1D7EC], [0x1D63C, 0x1D656], [0x1D670, 0x1D68A, 0x1D7F6], [0xFF21, 0xFF41, 0xFF10], [0x24B6, 0x24D0], [0x1F130, 0x1F130], [0x1F170, 0x1F170]];
  function alpha(s, set) {
    return Array.from(s).map(function (c) {
      var n = c.charCodeAt(0);
      if (n >= 65 && n <= 90) return String.fromCodePoint(set[0] + n - 65);
      if (n >= 97 && n <= 122) return String.fromCodePoint(set[1] + n - 97);
      if (n >= 48 && n <= 57 && set[2]) return String.fromCodePoint(set[2] + n - 48);
      return c;
    }).join('');
  }
  var mapped = function (s, from, to) { var t = Array.from(to); return Array.from(s).map(function (c) { var i = from.indexOf(c); return i < 0 ? c : t[i]; }).join(''); };
  var LOW = 'abcdefghijklmnopqrstuvwxyz';
  var SMALL = 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ';
  var FLIP = 'ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz';

  function styles(text) {
    var s = String(text).trim().slice(0, 40), out = [];
    if (!s) return out;
    if (AR.test(s)) {
      out.push(stretch(s, 1), stretch(s, 3));
      out.push(marks(s, ['َ']), marks(s, ['ِ', 'َ', 'ُ']), marks(s, ['ّ', 'ْ']), marks(s, ['ٰ']), marks(s, ['ۘ', 'ۙ']), marks(s, ['ٍ', 'ً']));
      out.push(marks(stretch(s, 1), ['َ', 'ِ']));
      out.push(Array.from(s.replace(/\s+/g, ' ')).join(' '));
    }
    if (/[a-z]/i.test(s)) {
      SETS.forEach(function (set) { out.push(alpha(s, set)); });
      out.push(mapped(s.toLowerCase(), LOW, SMALL), mapped(s.toLowerCase(), LOW, FLIP).split('').reverse().join(''));
      out.push(Array.from(s).join('̲') + '̲', Array.from(s).join('̶') + '̶');
    }
    var base = AR.test(s) ? stretch(s, 2) : alpha(s, SETS[2]);
    FRAMES.forEach(function (f) { out.push(f[0] + base + f[1]); });
    return out.filter(function (x, i) { return x !== s && out.indexOf(x) === i; });
  }

  var api = { styles: styles, stretch: stretch };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  var box = document.querySelector('[data-zk]');
  if (!box) return;
  var input = box.querySelector('input'), list = box.querySelector('.zk-list'), msg = box.querySelector('[data-msg]');
  function paint() {
    var text = input.value.trim() || input.getAttribute('placeholder');
    list.textContent = '';
    styles(text).forEach(function (x) {
      var b = document.createElement('button');
      b.type = 'button';
      var t = document.createElement('bdi'); t.textContent = x;
      var hint = document.createElement('small'); hint.textContent = 'نسخ';
      b.append(t, hint);
      b.addEventListener('click', function () {
        navigator.clipboard.writeText(x).then(function () {
          hint.textContent = 'انتسخ ✓'; msg.textContent = 'انتسخ: ' + x;
          setTimeout(function () { hint.textContent = 'نسخ'; }, 1500);
        });
      });
      list.appendChild(b);
    });
  }
  input.addEventListener('input', paint);
  paint();
})(this);
