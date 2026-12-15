// أدوات يومية: فاتورة، QR، تقسيط، فرق التاريخ، تقويم، عداد تغريدة، كلمات مرور، تواريخ إكسل. كلها في المتصفح
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
(function (root) {
  var latin = function (s) {
    return String(s == null ? '' : s).replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 1632; }).replace(/[۰-۹]/g, function (d) { return d.charCodeAt(0) - 1776; });
  };
  var num = function (v) {
    var s = latin(v).replace(/[\s,٬%]/g, '').replace(/٫/g, '.');
    return /^\d+(\.\d+)?$/.test(s) ? Number(s) : null;
  };
  var round = function (n) { return Math.round((n + Number.EPSILON) * 100) / 100; };

  // --- الفاتورة: items = [{name, qty, price}]
  function invoice(items, inclusive) {
    var lines = [], sum = 0;
    items.forEach(function (i) {
      var qty = num(i.qty || '1'), price = num(i.price);
      if (price === null || qty === null) return;
      var line = round(qty * price);
      lines.push({ name: String(i.name || '').trim() || 'صنف', qty: qty, price: price, line: line });
      sum = round(sum + line);
    });
    var vat = round(inclusive ? sum * 15 / 115 : sum * 0.15);
    return { lines: lines, net: inclusive ? round(sum - vat) : sum, vat: vat, total: inclusive ? sum : round(sum + vat) };
  }
  // رمز المرحلة الأولى: خمسة حقول TLV ثم Base64
  function tlv(values) {
    var enc = new TextEncoder(), bytes = [];
    values.forEach(function (value, i) {
      var v = enc.encode(String(value));
      if (v.length > 255) throw new Error('الحقل أطول من 255 بايت');
      bytes.push(i + 1, v.length);
      for (var j = 0; j < v.length; j++) bytes.push(v[j]);
    });
    return btoa(String.fromCharCode.apply(null, bytes));
  }

  // --- التقسيط. type: flat (هامش ثابت على أصل المبلغ) | reducing (متناقص)
  var payment = function (p, i, n) { return i ? p * i / (1 - Math.pow(1 + i, -n)) : p / n; };
  function installment(amount, down, rate, months, type) {
    var p = amount - (down || 0), n = Math.round(months);
    if (!(p > 0) || !(n >= 1 && n <= 600) || !(rate >= 0 && rate <= 100)) return null;
    var monthly = type === 'flat' ? (p + p * rate / 100 * n / 12) / n : payment(p, rate / 1200, n);
    var lo = 0, hi = 1;
    for (var k = 0; k < 80; k++) { var mid = (lo + hi) / 2; if (payment(p, mid, n) > monthly) hi = mid; else lo = mid; }
    var total = monthly * n;
    return { financed: round(p), monthly: round(monthly), total: round(total), profit: round(total - p), apr: round(lo * 1200) };
  }

  // --- عد التغريدة حسب إعدادات twitter-text v3: الحد 280، والرابط 23
  var URL_RE = /(https?:\/\/[^\s]+|(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|net|org|sa|co|io|me|app|ai)(?![a-z0-9-])(?:\/[^\s]*)?)/gi;
  var light = function (c) { return c <= 4351 || (c >= 8192 && c <= 8205) || (c >= 8208 && c <= 8223) || (c >= 8242 && c <= 8247); };
  var EMOJI = /\p{Extended_Pictographic}|\p{Regional_Indicator}|⃣/u;
  function tweet(text) {
    var s = String(text).normalize('NFC'), links = 0;
    var rest = s.replace(URL_RE, function () { links++; return ''; });
    var total = links * 23;
    var parts = typeof Intl !== 'undefined' && Intl.Segmenter ? Array.from(new Intl.Segmenter().segment(rest), function (x) { return x.segment; }) : Array.from(rest);
    parts.forEach(function (g) {
      if (EMOJI.test(g) && (g.codePointAt(0) > 8192 || g.indexOf('️') > -1)) { total += 2; return; }
      Array.from(g).forEach(function (ch) { total += light(ch.codePointAt(0)) ? 1 : 2; });
    });
    return { weight: total, left: 280 - total, links: links };
  }

  // --- كلمة مرور من مولد المتصفح الآمن
  var SETS = { lower: 'abcdefghijklmnopqrstuvwxyz', upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', digits: '0123456789', symbols: '!@#$%^&*()-_=+[]{}?' };
  function random(max) {
    var box = new Uint32Array(1), limit = Math.floor(4294967296 / max) * max;
    do { crypto.getRandomValues(box); } while (box[0] >= limit);
    return box[0] % max;
  }
  function password(length, use, clear) {
    var sets = Object.keys(SETS).filter(function (k) { return use[k]; }).map(function (k) { return clear ? SETS[k].replace(/[O0oIl1]/g, '') : SETS[k]; });
    var n = Math.min(64, Math.max(8, Math.round(length) || 16));
    if (!sets.length) return '';
    var all = sets.join(''), out = sets.map(function (s) { return s[random(s.length)]; });
    while (out.length < n) out.push(all[random(all.length)]);
    for (var i = out.length - 1; i > 0; i--) { var j = random(i + 1), t = out[i]; out[i] = out[j]; out[j] = t; }
    return out.join('');
  }

  // --- ملف إكسل: نحول الخلايا النصية المكتوبة بالهجري إلى تاريخ ميلادي حقيقي
  var CRC = (function () {
    var t = [];
    for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }

  function unzip(buf) {
    var d = new DataView(buf.buffer, buf.byteOffset, buf.byteLength), end = -1;
    for (var i = buf.length - 22; i >= 0 && i > buf.length - 65600; i--) if (d.getUint32(i, true) === 0x06054b50) { end = i; break; }
    if (end < 0) throw new Error('هذا ليس ملف xlsx');
    var count = d.getUint16(end + 10, true), at = d.getUint32(end + 16, true), files = [];
    for (var f = 0; f < count; f++) {
      var nl = d.getUint16(at + 28, true), xl = d.getUint16(at + 30, true), cl = d.getUint16(at + 32, true), local = d.getUint32(at + 42, true);
      var start = local + 30 + d.getUint16(local + 26, true) + d.getUint16(local + 28, true), csize = d.getUint32(at + 20, true);
      files.push({ name: new TextDecoder().decode(buf.subarray(at + 46, at + 46 + nl)), method: d.getUint16(at + 10, true), crc: d.getUint32(at + 16, true), size: d.getUint32(at + 24, true), data: buf.subarray(start, start + csize) });
      at += 46 + nl + xl + cl;
    }
    return files;
  }
  function zip(files) {
    var enc = new TextEncoder(), parts = [], dir = [], offset = 0;
    var head = function (size, sig) { var b = new Uint8Array(size), d = new DataView(b.buffer); d.setUint32(0, sig, true); return [b, d]; };
    files.forEach(function (f) {
      var name = enc.encode(f.name), l = head(30, 0x04034b50), c = head(46, 0x02014b50);
      l[1].setUint16(4, 20, true); l[1].setUint16(6, 0x800, true); l[1].setUint16(8, f.method, true); l[1].setUint16(12, 33, true);
      l[1].setUint32(14, f.crc, true); l[1].setUint32(18, f.data.length, true); l[1].setUint32(22, f.size, true); l[1].setUint16(26, name.length, true);
      c[1].setUint16(4, 20, true); c[1].setUint16(6, 20, true); c[1].setUint16(8, 0x800, true); c[1].setUint16(10, f.method, true); c[1].setUint16(14, 33, true);
      c[1].setUint32(16, f.crc, true); c[1].setUint32(20, f.data.length, true); c[1].setUint32(24, f.size, true); c[1].setUint16(28, name.length, true); c[1].setUint32(42, offset, true);
      parts.push(l[0], name, f.data); dir.push(c[0], name);
      offset += 30 + name.length + f.data.length;
    });
    var dirSize = dir.reduce(function (n, x) { return n + x.length; }, 0), e = head(22, 0x06054b50);
    e[1].setUint16(8, files.length, true); e[1].setUint16(10, files.length, true); e[1].setUint32(12, dirSize, true); e[1].setUint32(16, offset, true);
    var all = parts.concat(dir, [e[0]]), out = new Uint8Array(offset + dirSize + 22), p = 0;
    all.forEach(function (x) { out.set(x, p); p += x.length; });
    return out;
  }
  function read(f) {
    if (f.method === 0) return Promise.resolve(new TextDecoder().decode(f.data));
    var stream = new Blob([f.data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Response(stream).text();
  }
  function write(f, text) {
    var data = new TextEncoder().encode(text);
    f.method = 0; f.data = data; f.size = data.length; f.crc = crc32(data);
  }
  var unxml = function (s) { return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, function (m, n) { return String.fromCodePoint(+n); }).replace(/&amp;/g, '&'); };
  var textOf = function (x) {
    var out = '';
    x.replace(/<rPh\b[\s\S]*?<\/rPh>/g, '').replace(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g, function (m, t) { out += t; return m; });
    return unxml(out);
  };
  // يقبل 1446/09/01 أو 01-09-1446 مع «هـ» أو بدونها
  function hijriText(s) {
    var m = latin(s).replace(/[‎‏؜]/g, '').trim().match(/^(\d{1,4})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{1,4})\s*(?:هـ|ه)?$/);
    if (!m) return null;
    var y = m[1].length === 4 ? +m[1] : m[3].length === 4 ? +m[3] : 0;
    var d = m[1].length === 4 ? +m[3] : +m[1];
    return y >= 1343 && y <= 1500 ? { y: y, m: +m[2], d: d } : null;
  }
  function excel(buf, h2g) {
    var files, byName = {};
    try { files = unzip(buf); } catch (e) { return Promise.reject(new Error('هذا ليس ملف xlsx')); }
    files.forEach(function (f) { byName[f.name] = f; });
    var styles = byName['xl/styles.xml'], book = byName['xl/workbook.xml'];
    var sheets = files.filter(function (f) { return /^xl\/worksheets\/[^/]+\.xml$/.test(f.name); });
    if (!styles || !book || !sheets.length) return Promise.reject(new Error('هذا ليس ملف xlsx'));
    var shared = byName['xl/sharedStrings.xml'];
    return Promise.all([read(styles), read(book), shared ? read(shared) : ''].concat(sheets.map(read))).then(function (x) {
      var css = x[0], strings = (x[2].match(/<si\b[\s\S]*?<\/si>|<si\/>/g) || []).map(textOf);
      var shift = /<workbookPr\b[^>]*date1904="(1|true)"/.test(x[1]) ? 1462 : 0;
      var xfs = css.match(/<cellXfs\b[^>]*count="(\d+)"/);
      if (!xfs) throw new Error('ما قدرت أقرأ تنسيقات الملف');
      var style = +xfs[1], changed = 0, bad = 0, samples = [];
      sheets.forEach(function (f, i) {
        var before = changed;
        var xml = x[3 + i].replace(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g, function (cell, attrs, body) {
          if (!body || /<f[\s>\/]/.test(body)) return cell;
          var type = (attrs.match(/\bt="(\w+)"/) || [])[1], text = '';
          if (type === 's') text = strings[+(body.match(/<v>(\d+)<\/v>/) || [])[1]] || '';
          else if (type === 'inlineStr') text = textOf(body);
          else if (type === 'str') text = unxml((body.match(/<v>([\s\S]*?)<\/v>/) || [])[1] || '');
          var h = text && hijriText(text);
          if (!h) return cell;
          var g = h2g(h.y, h.m, h.d);
          if (!g) { bad++; return cell; }
          changed++;
          if (samples.length < 5) samples.push([text.trim(), g]);
          var serial = Math.round((Date.parse(g + 'T00:00:00Z') - Date.UTC(1899, 11, 30)) / 864e5) - shift;
          var ref = (attrs.match(/\br="([A-Z]+\d+)"/) || [])[1];
          return '<c' + (ref ? ' r="' + ref + '"' : '') + ' s="' + style + '"><v>' + serial + '</v></c>';
        });
        if (changed > before) write(f, xml);
      });
      if (changed) {
        var fmt = '<numFmt numFmtId="200" formatCode="[$-409]yyyy\\-mm\\-dd;@"/>';
        if (/<numFmts\b[^>]*\/>/.test(css)) css = css.replace(/<numFmts\b[^>]*\/>/, '<numFmts count="1">' + fmt + '</numFmts>');
        else if (/<numFmts\b/.test(css)) css = css.replace(/(<numFmts\b[^>]*count=")(\d+)("[^>]*>)/, function (m, a, n, b) { return a + (+n + 1) + b + fmt; });
        else css = css.replace(/<styleSheet\b[^>]*>/, function (m) { return m + '<numFmts count="1">' + fmt + '</numFmts>'; });
        css = css.replace(/(<cellXfs\b[^>]*count=")(\d+)("[^>]*>)([\s\S]*?)(<\/cellXfs>)/, function (m, a, n, b, inner, z) {
          return a + (+n + 1) + b + inner + '<xf numFmtId="200" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>' + z;
        });
        write(styles, css);
      }
      return { bytes: changed ? zip(files) : null, changed: changed, bad: bad, samples: samples };
    });
  }

  var api = { latin: latin, num: num, invoice: invoice, tlv: tlv, installment: installment, tweet: tweet, password: password, hijriText: hijriText, excel: excel, zip: zip, unzip: unzip, crc32: crc32 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  var box = document.querySelector('[data-daily]');
  if (!box) return;
  var kind = box.getAttribute('data-daily');
  var W = root.TW; // حاسبات التاريخ من work-core
  var $ = function (s) { return box.querySelector(s); };
  var val = function (n) { var x = $('[name="' + n + '"]'); return !x ? '' : x.type === 'checkbox' ? x.checked : x.value; };
  var el = function (tag, text, cls) { var x = document.createElement(tag); if (text !== undefined) x.textContent = text; if (cls) x.className = cls; return x; };
  var fmt = function (n) { return n.toLocaleString('en-US', { maximumFractionDigits: 2 }); };
  var out = $('.dy-out');
  var on = function (fn) { box.addEventListener('input', fn); box.addEventListener('change', fn); fn(); };
  var clear = function (msg) { out.textContent = ''; if (msg) out.appendChild(el('p', msg, 'lead')); };
  var row = function (a, b, big) { var r = el('div', undefined, big ? 'dy-big' : 'dy-r'); r.appendChild(el('span', a)); r.appendChild(el('b', b)); out.appendChild(r); };
  var button = function (text, fn, main) { var b = el('button', text, main ? 'btn pri' : 'btn'); b.type = 'button'; b.addEventListener('click', function () { fn(b); }); return b; };
  var copyBtn = function (get) {
    return button('نسخ', function (b) { navigator.clipboard.writeText(get()).then(function () { b.textContent = 'انتسخ ✓'; setTimeout(function () { b.textContent = 'نسخ'; }, 1500); }); });
  };
  var qrImage = function (text) {
    if (!root.qrcode) throw new Error('تعذّر تحميل راسم الرمز، تأكد من الإنترنت');
    root.qrcode.stringToBytes = root.qrcode.stringToBytesFuncs['UTF-8'];
    var q = root.qrcode(0, 'M'); q.addData(text); q.make();
    var img = el('img'); img.src = q.createDataURL(8, 32); img.alt = 'رمز QR';
    return img;
  };

  var KINDS = {};
  KINDS.invoice = function () {
    var paper = $('.dy-paper'), list = $('[data-items]'), print = $('[data-print]');
    var now = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 16);
    if (!val('time')) $('[name="time"]').value = now;
    var paint = function () {
      var items = Array.from(list.children, function (r) { var q = function (n) { return r.querySelector('[data-f="' + n + '"]').value; }; return { name: q('name'), qty: q('qty'), price: q('price') }; });
      var inv = invoice(items, val('inclusive') === 'yes');
      var seller = String(val('seller')).trim(), vatNo = latin(val('vatNumber')).replace(/\s/g, ''), time = val('time');
      paper.textContent = '';
      var problem = !seller ? 'اكتب اسم المنشأة.' : !/^3\d{13}3$/.test(vatNo) ? 'الرقم الضريبي 15 رقماً يبدأ بـ 3 وينتهي بـ 3.' : !time ? 'اختر تاريخ الفاتورة.' : !inv.lines.length ? 'أضف صنفاً بسعره.' : '';
      print.hidden = !!problem;
      paper.hidden = !!problem;
      clear(problem);
      if (problem) return;
      paper.appendChild(el('h2', 'فاتورة ضريبية مبسطة'));
      paper.appendChild(el('p', seller, 'dy-seller'));
      paper.appendChild(el('p', 'الرقم الضريبي: ' + vatNo));
      if (val('address')) paper.appendChild(el('p', val('address')));
      if (val('number')) paper.appendChild(el('p', 'رقم الفاتورة: ' + val('number')));
      paper.appendChild(el('p', 'التاريخ: ' + time.replace('T', ' ')));
      if (val('buyer')) paper.appendChild(el('p', 'العميل: ' + val('buyer')));
      var table = el('table'), head = el('tr');
      ['الصنف', 'الكمية', 'السعر', 'المجموع'].forEach(function (t) { head.appendChild(el('th', t)); });
      table.appendChild(head);
      inv.lines.forEach(function (l) { var tr = el('tr'); [l.name, fmt(l.qty), fmt(l.price), fmt(l.line)].forEach(function (t) { tr.appendChild(el('td', t)); }); table.appendChild(tr); });
      paper.appendChild(table);
      [['المجموع قبل الضريبة', inv.net], ['ضريبة القيمة المضافة 15%', inv.vat], ['الإجمالي شامل الضريبة', inv.total]].forEach(function (x, i) {
        var r = el('div', undefined, i === 2 ? 'dy-r dy-total' : 'dy-r'); r.appendChild(el('span', x[0])); r.appendChild(el('b', fmt(x[1]) + ' ريال')); paper.appendChild(r);
      });
      var stamp = new Date(time.slice(0, 16) + ':00+03:00').toISOString().replace('.000', '');
      try { paper.appendChild(qrImage(tlv([seller, vatNo, stamp, inv.total.toFixed(2), inv.vat.toFixed(2)]))); }
      catch (e) { print.hidden = true; clear(e.message); }
    };
    $('[data-add]').addEventListener('click', function () {
      var n = list.lastElementChild.cloneNode(true);
      n.querySelectorAll('input').forEach(function (x) { x.value = x.getAttribute('data-f') === 'qty' ? '1' : ''; });
      list.appendChild(n); paint();
    });
    print.addEventListener('click', function () { window.print(); });
    on(paint);
  };

  KINDS.qr = function () {
    on(function () {
      var text = String(val('text')).trim();
      clear(text ? '' : 'اكتب الرابط أو النص ويطلع الرمز.');
      if (!text) return;
      try {
        var img = qrImage(text); out.appendChild(img);
        var a = el('a', 'تنزيل صورة الرمز', 'btn pri'); a.href = img.src; a.download = 'qr.gif'; out.appendChild(a);
      } catch (e) { clear(e.message.indexOf('overflow') > -1 ? 'النص أطول من سعة الرمز.' : e.message); }
    });
  };

  KINDS.installment = function () {
    on(function () {
      var amount = num(val('amount')), rate = num(val('rate') || '0'), months = num(val('months'));
      var r = amount && months && rate !== null ? installment(amount, num(val('down') || '0') || 0, rate, months, val('type')) : null;
      clear(r ? '' : 'اكتب المبلغ والنسبة والمدة.');
      if (!r) return;
      row('القسط الشهري', fmt(r.monthly) + ' ريال', true);
      row('مبلغ التمويل', fmt(r.financed) + ' ريال');
      row('تكلفة التمويل (الأرباح)', fmt(r.profit) + ' ريال');
      row('مجموع الأقساط', fmt(r.total) + ' ريال');
      if (val('type') === 'flat') row('تعادل نسبة متناقصة سنوية', fmt(r.apr) + '%');
    });
  };

  var iso = function (p) {
    if (val(p + 'type') === 'h') {
      var y = num(val(p + 'year')), d = num(val(p + 'day'));
      return y && d ? W.h2g(y, +val(p + 'month'), d) : null;
    }
    return val(p + 'date') || null;
  };
  KINDS.datediff = function () {
    var both = function (s) { var h = W.g2h(Date.parse(s + 'T00:00:00Z')); return s + ' م · ' + h.y + '/' + h.m + '/' + h.d + ' هـ'; };
    var span = function (x) { return 'سنوات: ' + x.y + ' · أشهر: ' + x.m + ' · أيام: ' + x.d; };
    on(function () {
      ['a', 'b'].forEach(function (p) {
        var h = val(p + 'type') === 'h';
        $('[data-g="' + p + '"]').hidden = h; $('[data-h="' + p + '"]').hidden = !h;
      });
      var a = iso('a'), b = iso('b');
      clear(a && b ? '' : 'اختر التاريخين.');
      if (!a || !b) return;
      if (a > b) { var t = a; a = b; b = t; }
      var days = Math.round((Date.parse(b) - Date.parse(a)) / 864e5), r = W.age(a, b);
      row('الفرق بالأيام', fmt(days), true);
      row('بالأسابيع', Math.floor(days / 7) + ' أسبوع و' + (days % 7) + ' يوم');
      if (r) { row('بالميلادي', span(r.greg)); if (r.hijri) row('بالهجري', span(r.hijri)); }
      row('من', both(a)); row('إلى', both(b));
    });
  };

  var HMONTHS = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
  KINDS.calendar = function () {
    var year = $('[name="year"]'), now = W.g2h(Date.now() + 3 * 3600e3).y;
    if (!year.options.length) for (var y = now - 2; y <= now + 3; y++) { var o = el('option', y + ' هـ'); o.value = y; year.appendChild(o); }
    year.value = now;
    $('[data-print]').addEventListener('click', function () { window.print(); });
    var paint = function () {
      var y = +year.value;
      clear();
      out.appendChild(el('h2', 'التقويم الهجري ' + y + ' هـ'));
      var grid = el('div', undefined, 'dy-year');
      HMONTHS.forEach(function (name, i) {
        var start = W.h2g(y, i + 1, 1), next = i === 11 ? W.h2g(y + 1, 1, 1) : W.h2g(y, i + 2, 1);
        if (!start || !next) return;
        var t = Date.parse(start), days = Math.round((Date.parse(next) - t) / 864e5);
        var table = el('table'), cap = el('caption', name), head = el('tr');
        table.appendChild(cap);
        ['أحد', 'إثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'].forEach(function (d) { head.appendChild(el('th', d)); });
        table.appendChild(head);
        var tr = el('tr'), first = new Date(t).getUTCDay();
        for (var b = 0; b < first; b++) tr.appendChild(el('td'));
        for (var d = 1; d <= days; d++) {
          var g = new Date(t + (d - 1) * 864e5), td = el('td');
          td.appendChild(el('b', String(d))); td.appendChild(el('small', g.getUTCDate() + '/' + (g.getUTCMonth() + 1)));
          tr.appendChild(td);
          if (g.getUTCDay() === 6 || d === days) { table.appendChild(tr); tr = el('tr'); }
        }
        grid.appendChild(table);
      });
      out.appendChild(grid);
    };
    year.addEventListener('change', paint);
    paint();
  };

  KINDS.tweet = function () {
    on(function () {
      var text = val('text'), r = tweet(text);
      clear();
      row(r.left >= 0 ? 'الباقي من 280' : 'زائد عن الحد بـ', String(Math.abs(r.left)), true);
      row('المحسوب', String(r.weight));
      row('الأحرف', String(Array.from(text).length));
      row('الكلمات', String((text.match(/[^\s]+/g) || []).length));
      if (r.links) row('الروابط (كل رابط 23)', String(r.links));
    });
  };

  KINDS.password = function () {
    var make = function () {
      var p = password(num(val('length')), { lower: val('lower'), upper: val('upper'), digits: val('digits'), symbols: val('symbols') }, val('clear'));
      clear(p ? '' : 'اختر نوعاً واحداً على الأقل.');
      if (!p) return;
      var line = el('p', p, 'dy-pass'); line.dir = 'ltr'; out.appendChild(line);
      out.appendChild(copyBtn(function () { return p; }));
    };
    $('[data-make]').addEventListener('click', make);
    on(make);
  };

  KINDS.excel = function () {
    var file = $('[name="file"]');
    file.addEventListener('change', function () {
      var f = file.files[0];
      if (!f) return;
      if (f.size > 20e6) { clear('الملف أكبر من 20 ميجا.'); return; }
      clear('لحظة...');
      f.arrayBuffer().then(function (b) { return excel(new Uint8Array(b), W.h2g); }).then(function (r) {
        clear(r.changed ? '' : 'ما لقيت خلايا مكتوبة بالهجري مثل 1447/01/15.');
        if (r.bad) out.appendChild(el('p', 'تواريخ غير موجودة في أم القرى وبقيت كما هي: ' + r.bad, 'lead'));
        if (!r.changed) return;
        row('تواريخ تحولت', fmt(r.changed), true);
        r.samples.forEach(function (s) { row(s[0], s[1]); });
        var a = el('a', 'تنزيل الملف المحوّل', 'btn pri');
        a.href = URL.createObjectURL(new Blob([r.bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
        a.download = 'ميلادي-' + f.name;
        out.appendChild(a);
      }).catch(function (e) { clear(e && e.message ? e.message : 'ما قدرت أقرأ الملف.'); });
    });
  };

  KINDS[kind]();
})(this);
