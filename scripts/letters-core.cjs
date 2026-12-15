// نصوص الخطابات الجاهزة: تُبنى بها الصفحة ثم تتحدث في المتصفح مع كتابة الزائر
// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌
(function (root) {
  var DOTS = '............';
  var G = new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
  var day = function (s) {
    var d = new Date(s + 'T00:00:00Z');
    return !s || isNaN(d) ? DOTS : G.format(d);
  };
  // عدد أيام الإجازة شاملاً أول وآخر يوم
  function span(from, to) {
    var a = new Date(from + 'T00:00:00Z'), b = new Date(to + 'T00:00:00Z');
    return !from || !to || isNaN(a) || isNaN(b) || b < a ? 0 : Math.round((b - a) / 864e5) + 1;
  }
  var days = function (n) { return n === 1 ? 'يوم واحد' : n === 2 ? 'يومين' : n + ' ' + (n % 100 >= 3 && n % 100 <= 10 ? 'أيام' : n % 100 >= 11 ? 'يوماً' : 'يوم'); };
  var num = function (s) {
    var n = Number(String(s || '').replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 0x660; }).replace(/[,٬\s]/g, '').replace('٫', '.'));
    return isFinite(n) && n > 0 ? n : 0;
  };
  var money = function (n) { return n.toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' ريال'; };

  function get(v) { return function (k, alt) { var x = String(v[k] == null ? '' : v[k]).trim(); return x || (alt == null ? DOTS : alt); }; }
  var join = function (lines) { return lines.filter(function (x) { return x !== null; }).join('\n'); };
  var head = function (v) { return 'التاريخ: ' + day(v.today); };

  var KINDS = {
    resignation: function (v, f) {
      return join([head(v), '', 'السادة / ' + f('company') + ' المحترمين', 'عناية: ' + f('manager', 'المدير المباشر'), '', 'السلام عليكم ورحمة الله وبركاته،', '', 'الموضوع: استقالة', '',
        'أتقدم إليكم باستقالتي من وظيفة (' + f('job') + ')، على أن يكون آخر يوم عمل لي ' + day(v.last) + '، مع التزامي بمدة الإشعار وتسليم ما بعهدتي من مهام.',
        f('reason', '') ? 'وسبب استقالتي: ' + f('reason', '') + '.' : null,
        'أشكركم على ما لقيته من تعاون خلال فترة عملي، وأرجو التكرم بتصفية مستحقاتي وتزويدي بشهادة خدمة.', '',
        'وتقبلوا خالص التحية،', '', 'الاسم: ' + f('name'), 'التوقيع: ' + DOTS]);
    },
    leave: function (v, f) {
      var n = span(v.from, v.to);
      return join([head(v), '', 'السادة / ' + f('company') + ' المحترمين', 'عناية: ' + f('manager', 'المدير المباشر'), '', 'السلام عليكم ورحمة الله وبركاته،', '', 'الموضوع: طلب ' + f('type', 'إجازة سنوية'), '',
        'أرجو التكرم بالموافقة على منحي ' + f('type', 'إجازة سنوية') + ' لمدة ' + (n ? days(n) : DOTS) + '، من ' + day(v.from) + ' إلى ' + day(v.to) + '.',
        f('reason', '') ? 'وذلك بسبب: ' + f('reason', '') + '.' : null,
        f('cover', '') ? 'وسيتولى ' + f('cover', '') + ' متابعة أعمالي خلال الإجازة.' : null, '',
        'وتقبلوا خالص التحية،', '', 'مقدم الطلب: ' + f('name'), 'الوظيفة: ' + f('job'), 'التوقيع: ' + DOTS]);
    },
    salary: function (v, f) {
      var she = v.gender === 'f';
      var basic = num(v.basic), housing = num(v.housing), other = num(v.other), total = basic + housing + other;
      var parts = [];
      if (basic) parts.push('الأساسي ' + money(basic));
      if (housing) parts.push('بدل السكن ' + money(housing));
      if (other) parts.push('بدلات أخرى ' + money(other));
      return join([head(v), '', 'إلى: ' + f('to', 'من يهمه الأمر'), '', 'السلام عليكم ورحمة الله وبركاته،', '', 'الموضوع: تعريف بالراتب', '',
        'تشهد ' + f('company') + ' بأن ' + (she ? 'السيدة' : 'السيد') + ' / ' + f('name') + (f('id', '') ? '، ' + 'رقم الهوية ' + f('id', '') : '') + '، ' + (she ? 'تعمل' : 'يعمل') + ' لديها بوظيفة (' + f('job') + ') منذ ' + day(v.start) + '، ' + (she ? 'ولا تزال' : 'ولا يزال') + ' على رأس العمل.',
        'ويبلغ الراتب الشهري الإجمالي ' + (total ? money(total) : DOTS) + (parts.length > 1 ? ' (' + parts.join('، ') + ')' : '') + '.',
        'وقد ' + (she ? 'أُعطيت هذا الخطاب بناءً على طلبها' : 'أُعطي هذا الخطاب بناءً على طلبه') + '، دون أدنى مسؤولية على الجهة تجاه الغير.', '',
        'اسم المسؤول: ' + f('signer'), 'المنصب: ' + DOTS, 'التوقيع: ' + DOTS, 'الختم:']);
    },
    complaint: function (v, f) {
      return join([head(v), '', 'السادة / ' + f('to') + ' المحترمين', '', 'السلام عليكم ورحمة الله وبركاته،', '', 'الموضوع: شكوى بشأن ' + f('subject'), '',
        'أنا ' + f('name') + '، أتقدم إليكم بهذه الشكوى، وتفاصيلها:', f('details'),
        f('ref', '') ? 'رقم الطلب أو المعاملة: ' + f('ref', '') : null, '',
        'وعليه أرجو التكرم بـ' + f('want') + '، وإفادتي بما يتم.', '',
        'وتقبلوا خالص التحية،', '', 'الاسم: ' + f('name'), 'الجوال: ' + f('phone'), 'التوقيع: ' + DOTS]);
    },
    'no-objection': function (v, f) {
      var she = v.gender === 'f';
      return join([head(v), '', 'إلى: ' + f('to', 'من يهمه الأمر'), '', 'السلام عليكم ورحمة الله وبركاته،', '', 'الموضوع: عدم ممانعة', '',
        'تفيد ' + f('company') + ' بأن ' + (she ? 'السيدة' : 'السيد') + ' / ' + f('name') + (f('id', '') ? '، رقم الهوية ' + f('id', '') : '') + '، ' + (she ? 'تعمل' : 'يعمل') + ' لديها بوظيفة (' + f('job') + ')، وأنه لا مانع لديها من ' + f('purpose') + '.',
        'وقد ' + (she ? 'أُعطيت هذا الخطاب بناءً على طلبها.' : 'أُعطي هذا الخطاب بناءً على طلبه.'), '',
        'اسم المسؤول: ' + f('signer'), 'المنصب: ' + DOTS, 'التوقيع: ' + DOTS, 'الختم:']);
    },
  };

  // المعاريض: صيغة واحدة، يختلف فيها الموضوع والطلب
  var TO = {
    king: function () { return 'خادم الحرمين الشريفين الملك سلمان بن عبدالعزيز آل سعود حفظه الله'; },
    crown: function () { return 'صاحب السمو الملكي الأمير محمد بن سلمان بن عبدالعزيز، ولي العهد رئيس مجلس الوزراء حفظه الله'; },
    emir: function (x) { return 'سمو أمير منطقة ' + x + ' حفظه الله'; },
    minister: function (x) { return 'معالي وزير ' + x + ' حفظه الله'; },
    charity: function (x) { return 'سعادة رئيس جمعية ' + x + ' سلمه الله'; },
    other: function (x) { return x; },
  };
  function petition(subject, ask) {
    return function (v, f) {
      var to = (TO[v.who] || TO.other)(f('where'));
      return join([head(v), '', 'بسم الله الرحمن الرحيم', '', to, '', 'السلام عليكم ورحمة الله وبركاته،', '', 'الموضوع: ' + subject, '',
        'أنا ' + (v.gender === 'f' ? 'المواطنة' : 'المواطن') + ' / ' + f('name') + '، رقم الهوية ' + f('id') + '، من سكان ' + f('city') + '.',
        f('family', '') ? 'وأعول أسرة عدد أفرادها ' + f('family', '') + '.' : null,
        f('income', '') ? 'ودخلي الشهري ' + f('income', '') + '.' : null, '',
        f('details'), '',
        'لذا أرجو التكرم ' + ask(v, f) + '.',
        'وقد أرفقت ما يثبت ذلك، سائلاً الله أن يجزيكم خير الجزاء، والله يحفظكم ويرعاكم.'.replace('سائلاً', v.gender === 'f' ? 'سائلةً' : 'سائلاً'), '',
        (v.gender === 'f' ? 'مقدمة الطلب: ' : 'مقدم الطلب: ') + f('name'), 'الجوال: ' + f('phone'), 'التوقيع: ' + DOTS]);
    };
  }
  var amount = function (f) { var n = num(f('amount', '')); return n ? ' وقدره ' + money(n) : ''; };
  KINDS['aid'] = petition('طلب مساعدة مالية', function (v, f) { return 'بمساعدتي مالياً لتجاوز ما أمر به من ظروف'; });
  KINDS['debt'] = petition('طلب المساعدة في سداد دين', function (v, f) { return 'بمساعدتي في سداد الدين الذي علي' + amount(f); });
  KINDS['treatment'] = petition('طلب علاج', function (v, f) { return 'بالأمر بعلاج ' + f('patient', 'المريض') + ' في ' + f('hospital', 'مستشفى متخصص'); });
  KINDS['housing'] = petition('طلب مسكن', function () { return 'بالنظر في منحي مسكناً يؤويني وأسرتي'; });
  KINDS['job-petition'] = petition('طلب وظيفة', function (v, f) { return 'بمساعدتي في الحصول على وظيفة تناسب مؤهلي (' + f('degree') + ')'; });
  KINDS['transfer'] = petition('طلب نقل', function (v, f) { return 'بالموافقة على نقلي من ' + f('from') + ' إلى ' + f('dest'); });
  KINDS['loan-relief'] = petition('طلب إعفاء من قرض', function (v, f) { return 'بإعفائي من المبلغ المتبقي من قرض ' + f('lender') + amount(f); });

  KINDS['job-application'] = function (v, f) {
    return join([head(v), '', 'السادة / ' + f('company') + ' المحترمين', '', 'السلام عليكم ورحمة الله وبركاته،', '', 'الموضوع: طلب توظيف على وظيفة ' + f('job'), '',
      'أتقدم إليكم بطلب العمل لديكم على وظيفة (' + f('job') + ').', 'مؤهلي: ' + f('degree') + '.',
      f('experience', '') ? 'وخبرتي: ' + f('experience', '') + '.' : null, 'وسيرتي الذاتية مرفقة، ويسعدني إجراء مقابلة في الوقت الذي ترونه.', '',
      'وتقبلوا خالص التحية،', '', 'الاسم: ' + f('name'), 'الجوال: ' + f('phone'), f('email', '') ? 'البريد: ' + f('email', '') : null]);
  };
  KINDS['grievance'] = function (v, f) {
    return join([head(v), '', 'السادة / ' + f('to') + ' المحترمين', '', 'السلام عليكم ورحمة الله وبركاته،', '', 'الموضوع: تظلم من ' + f('subject'), '',
      'أتظلم إليكم من القرار أو الإجراء الصادر بتاريخ ' + day(v.date) + ' بشأن ' + f('subject') + '، وأسباب تظلمي:', f('details'), '',
      'لذا أرجو إعادة النظر فيه و' + f('want') + '.', '', 'وتقبلوا خالص التحية،', '', 'الاسم: ' + f('name'), 'الجوال: ' + f('phone'), 'التوقيع: ' + DOTS]);
  };
  KINDS['claim'] = function (v, f) {
    var n = num(v.amount);
    return join([head(v), '', 'السيد / ' + f('to') + ' المحترم', '', 'السلام عليكم ورحمة الله وبركاته،', '', 'الموضوع: مطالبة بمبلغ مالي', '',
      'أفيدكم بأن لي في ذمتكم مبلغاً قدره ' + (n ? money(n) : DOTS) + ' مقابل ' + f('reason') + '، وكان موعد سداده ' + day(v.due) + '.',
      'آمل سداده خلال ' + f('grace', '15') + ' يوماً من تاريخ هذا الخطاب، وإلا فسأضطر للمطالبة به عن طريق الجهات المختصة، مع حفظ كامل حقي.', '',
      'وتقبلوا التحية،', '', 'الاسم: ' + f('name'), 'الجوال: ' + f('phone'), 'التوقيع: ' + DOTS]);
  };
  KINDS['advance'] = function (v, f) {
    var n = num(v.amount);
    return join([head(v), '', 'السادة / ' + f('company') + ' المحترمين', 'عناية: ' + f('manager', 'الموارد البشرية'), '', 'السلام عليكم ورحمة الله وبركاته،', '', 'الموضوع: طلب سلفة على الراتب', '',
      'أرجو التكرم بالموافقة على صرف سلفة قدرها ' + (n ? money(n) : DOTS) + '، على أن تُخصم من راتبي على ' + f('months') + ' أشهر.',
      f('reason', '') ? 'وذلك بسبب: ' + f('reason', '') + '.' : null, '', 'وتقبلوا خالص التحية،', '', 'الاسم: ' + f('name'), 'الوظيفة: ' + f('job'), 'التوقيع: ' + DOTS]);
  };
  KINDS['experience'] = function (v, f) {
    return join([head(v), '', 'السادة / ' + f('company') + ' المحترمين', 'عناية: الموارد البشرية', '', 'السلام عليكم ورحمة الله وبركاته،', '', 'الموضوع: طلب شهادة خدمة', '',
      'أرجو التكرم بتزويدي بشهادة خدمة عن فترة عملي لديكم بوظيفة (' + f('job') + ') من ' + day(v.from) + ' إلى ' + day(v.to) + '.', '',
      'وتقبلوا خالص التحية،', '', 'الاسم: ' + f('name'), 'الجوال: ' + f('phone'), 'التوقيع: ' + DOTS]);
  };
  KINDS['absence'] = function (v, f) {
    return join([head(v), '', 'السادة / ' + f('company') + ' المحترمين', 'عناية: ' + f('manager', 'المدير المباشر'), '', 'السلام عليكم ورحمة الله وبركاته،', '', 'الموضوع: اعتذار عن غياب', '',
      'أعتذر عن غيابي يوم ' + day(v.date) + '، وذلك بسبب ' + f('reason') + '.', 'وأرجو قبول عذري، مع حرصي على تعويض ما فاتني من عمل.', '',
      'وتقبلوا خالص التحية،', '', 'الاسم: ' + f('name'), 'التوقيع: ' + DOTS]);
  };
  KINDS['authorization'] = function (v, f) {
    return join([head(v), '', 'إلى: ' + f('to', 'من يهمه الأمر'), '', 'السلام عليكم ورحمة الله وبركاته،', '', 'الموضوع: تفويض', '',
      'أنا ' + f('name') + '، رقم الهوية ' + f('id') + '، أفوض ' + f('agent') + '، رقم الهوية ' + f('agent_id') + '، في ' + f('task') + '.',
      'ويسري هذا التفويض حتى ' + day(v.until) + '، في الغرض المذكور فقط.', '',
      'المفوِّض: ' + f('name'), 'التوقيع: ' + DOTS, '', 'المفوَّض: ' + f('agent'), 'التوقيع: ' + DOTS]);
  };

  function letter(kind, values) { return KINDS[kind](values, get(values)); }
  var api = { letter: letter, span: span, kinds: Object.keys(KINDS) };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  var box = document.querySelector('[data-letter]');
  if (!box) return;
  var out = box.parentNode.querySelector('.lt-paper');
  var copy = box.parentNode.querySelector('[data-copy]');
  function paint() {
    var v = { today: new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10) };
    box.querySelectorAll('[name]').forEach(function (x) { v[x.name] = x.value; });
    out.textContent = letter(box.getAttribute('data-letter'), v);
  }
  box.addEventListener('input', paint);
  box.addEventListener('change', paint);
  copy.addEventListener('click', function () {
    navigator.clipboard.writeText(out.innerText).then(function () {
      copy.textContent = 'انتسخ ✓';
      setTimeout(function () { copy.textContent = 'نسخ الخطاب'; }, 1500);
    });
  });
  box.parentNode.querySelector('[data-print]').addEventListener('click', function () { window.print(); });
  paint();
})(this);
