// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
// تجربة المكتبة في /library/: ترسل القيمة بطلب POST للواجهة وتعرض الناتج. نص فقط، بلا innerHTML.
(function () {
  var fn = document.getElementById('lb-fn'), inp = document.getElementById('lb-in'), out = document.getElementById('lb-out'), go = document.getElementById('lb-go');
  if (!fn || !inp || !out || !go) return;
  var samples = { iban: 'SA0380000000608010167519', 'saudi-id': '1087654321', phone: '0555123456', tafqit: '12345.67', hijri: '', normalize: 'أَحْمَدُ إبراهيمُ' };
  var keys = { iban: 'value', 'saudi-id': 'value', phone: 'value', tafqit: 'amount', hijri: 'date', normalize: 'text' };
  fn.addEventListener('change', function () { inp.value = samples[fn.value] || ''; out.textContent = ''; });
  async function run() {
    var f = fn.value, body = {};
    if (inp.value.trim()) body[keys[f]] = inp.value.trim();
    out.textContent = '…';
    try {
      var r = await fetch('/api/v1/' + f, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
      var j = await r.json();
      out.textContent = JSON.stringify(j, null, 2);
    } catch (e) { out.textContent = 'تعذّر الاتصال، حاول بعد قليل.'; }
  }
  go.addEventListener('click', run);
  inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) run(); });
})();
