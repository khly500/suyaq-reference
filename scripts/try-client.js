// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
// زر «جرّب هنا» في صفحات البرومبتات: يرسل النص بعد تعبئة المتغيرات، ويعرض الرد نصاً فقط.
(function () {
  var btn = document.getElementById('try'), out = document.getElementById('try-out'), body = document.getElementById('body');
  if (!btn || !out || !body) return;
  var busy = false;
  btn.addEventListener('click', async function () {
    if (busy) return;
    var text = body.innerText.trim();
    if (/\{\{[^}]+\}\}/.test(text)) { out.textContent = 'املأ المتغيرات في الأعلى أول، ثم جرّب.'; return; }
    busy = true; btn.disabled = true; out.textContent = 'جاري التجربة…';
    try {
      var r = await fetch('/api/try', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt: text }) });
      var j = await r.json().catch(function () { return {}; });
      if (r.status === 429) out.textContent = 'وصلت حد التجارب اليوم. انسخ البرومبت وجرّبه في أداتك، وارجع بكرة.';
      else if (r.status === 413) out.textContent = j.message || 'البرومبت طويل للتجربة.';
      else if (!r.ok || !j.text) out.textContent = 'تعذّرت التجربة الحين، حاول بعد قليل.';
      else out.textContent = j.text + '\n\n— تجربة سريعة بنموذج مجاني. للنتيجة الأفضل جرّبه في أداتك. تبقى لك ' + j.left + ' من 5 اليوم.';
    } catch (e) { out.textContent = 'تعذّر الاتصال، حاول بعد قليل.'; }
    busy = false; btn.disabled = false;
  });
})();
