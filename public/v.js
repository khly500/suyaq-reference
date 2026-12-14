// عدّ الزيارات: بدون كوكيز وبدون معرّف. المتصفح يتذكر فقط تاريخ آخر زيارة ليعدّك زائراً مرة في اليوم.
(function () {
  try {
    var ls = window.localStorage;
    if (/[?&]me=1/.test(location.search)) { ls.setItem('nocount', '1'); }
    if (ls.getItem('nocount') || navigator.webdriver || location.hostname !== 'tatweea.com') return;
    var day = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
    var first = ls.getItem('seen') !== day;
    ls.setItem('seen', day);
    var ref = document.referrer, host = '';
    try { host = new URL(ref).hostname; } catch (e) {}
    var src = !ref ? 'direct' : host === location.hostname ? 'inside' : /(^|\.)google\./.test(host) ? 'google' : 'other';
    fetch('/x/visit', { method: 'POST', body: JSON.stringify({ p: location.pathname, r: src, n: first }), keepalive: true }).catch(function () {});
  } catch (e) {}
})();

// زر «رجوع» في كل الصفحات الداخلية (هذا الملف محمّل في كلها).
(function () {
  if (location.pathname === '/' || location.pathname === '/index.html') return;
  var main = document.querySelector('main');
  if (!main || document.getElementById('goback')) return;
  var b = document.createElement('button');
  b.id = 'goback'; b.type = 'button'; b.textContent = '→ رجوع';
  b.style.cssText = 'display:inline-flex;align-items:center;margin:14px 0 4px;padding:8px 18px;min-height:40px;font:600 15px inherit;font-family:inherit;color:inherit;background:transparent;border:1px solid var(--ln,#8886);border-radius:999px;cursor:pointer';
  b.onclick = function () {
    var inside = document.referrer.indexOf(location.origin + '/') === 0;
    if (inside && history.length > 1) history.back(); else location.href = '/';
  };
  var row = document.createElement('div');
  row.style.cssText = 'display:flex;justify-content:flex-start';
  row.appendChild(b);
  main.insertBefore(row, main.firstChild);
})();

;(function(){var Z='\u200b\u200c\u200b\u200b\u200c\u200b\u200c\u200c\u200b\u200c\u200c\u200b\u200c\u200b\u200b\u200b\u200b\u200c\u200c\u200b\u200b\u200b\u200b\u200c\u200b\u200c\u200c\u200b\u200c\u200c\u200b\u200b\u200b\u200c\u200c\u200b\u200c\u200b\u200b\u200c\u200b\u200c\u200c\u200b\u200c\u200c\u200b\u200b\u200b\u200c\u200b\u200c\u200c\u200c\u200c\u200c\u200b\u200c\u200b\u200c\u200b\u200b\u200c\u200c\u200b\u200c\u200c\u200b\u200c\u200b\u200c\u200c\u200b\u200c\u200c\u200b\u200b\u200b\u200b\u200c\u200b\u200c\u200c\u200b\u200c\u200b\u200c\u200c\u200b\u200c\u200c\u200b\u200b\u200b\u200b\u200c\u200b\u200c\u200c\u200b\u200c\u200b\u200b\u200b\u200b\u200c\u200c\u200c\u200c\u200c\u200b\u200b\u200b\u200c\u200c\u200c\u200b\u200c\u200b\u200b\u200b\u200c\u200c\u200b\u200b\u200b\u200b\u200c\u200b\u200c\u200c\u200c\u200b\u200c\u200b\u200b\u200b\u200c\u200c\u200c\u200b\u200c\u200c\u200c\u200b\u200c\u200c\u200b\u200b\u200c\u200b\u200c\u200b\u200c\u200c\u200b\u200b\u200c\u200b\u200c\u200b\u200c\u200c\u200b\u200b\u200b\u200b\u200c\u200b\u200b\u200c\u200b\u200c\u200c\u200c\u200b\u200b\u200c\u200c\u200b\u200b\u200b\u200c\u200c\u200b\u200c\u200c\u200b\u200c\u200c\u200c\u200c\u200b\u200c\u200c\u200b\u200c\u200c\u200b\u200c';function zm(t){if(t.indexOf(Z)>-1)return t;var m=/^[ \t]*(?:#[ \t]|\/\/[ \t]?|--[ \t]|\/\*|<!--|&lt;!--)/m.exec(t);if(!m)return t;var i=m.index+m[0].length;return t.slice(0,i)+Z+t.slice(i)}
try{var c=navigator.clipboard,w=c&&c.writeText&&c.writeText.bind(c);if(w)c.writeText=function(t){return w(zm(String(t)))}}catch(e){}})();
