# تطويع (tatweea.com) · © 2026 خليل الشمردل
# يولّد public/data/gulf-tests/cases.json: حالات اختبار خليجية مشتركة (مدخل ← ناتج متوقع).
# الآيبان والهوية يُحسب المتوقع فيهما بحساب مستقل هنا (لا من كود الموقع)، والتفقيط مكتوب يدوياً بقواعد اللغة.
# أي مكتبة بأي لغة تقرأ cases.json وتقارن ناتجها بحقل expect.
import json, os, re

def iban_ok(s):
    s = re.sub(r'[\s-]', '', s).upper()
    if not re.fullmatch(r'[A-Z]{2}[0-9]{2}[0-9A-Z]+', s):
        return False
    r = s[4:] + s[:4]
    return int(''.join(str(int(c, 36)) for c in r)) % 97 == 1

def iban_make(country, bban):
    r = bban + country + '00'
    chk = 98 - int(''.join(str(int(c, 36)) for c in r)) % 97
    return f'{country}{chk:02d}{bban}'

def sa_id_ok(s):
    if not re.fullmatch(r'[12][0-9]{9}', s):
        return False
    t = 0
    for i, ch in enumerate(s):
        n = int(ch)
        if i % 2 == 0:
            n *= 2
            if n > 9:
                n -= 9
        t += n
    return t % 10 == 0

def sa_id_make(first, body9):
    # يجد رقم التحقق الأخير
    for d in range(10):
        s = f'{first}{body9[:8]}{d}'
        if sa_id_ok(s):
            return s

cases = {'iban': [], 'saudi_id': [], 'phone': [], 'tafqit_sar': [], 'hijri_umalqura': [], 'zatca_qr': []}

# ---- آيبان: أمثلة منشورة في سجل SWIFT لكل دولة (المصدر: SWIFT IBAN Registry) ----
official = [
    ('SA03 8000 0000 6080 1016 7519', 'السعودية'),
    ('AE07 0331 2345 6789 0123 456', 'الإمارات'),
    ('KW81 CBKU 0000 0000 0000 1234 5601 01', 'الكويت'),
    ('BH67 BMAG 0000 1299 1234 56', 'البحرين'),
    ('QA58 DOHB 0000 1234 5678 90AB CDEF G', 'قطر'),
    ('OM81 0180 0000 0129 9123 456', 'عُمان'),
    ('JO94 CBJO 0010 0000 0000 0131 0003 02', 'الأردن'),
]
for s, c in official:
    cases['iban'].append({'input': s, 'expect': {'valid': iban_ok(s)}, 'note': f'مثال سجل SWIFT: {c}', 'source': 'SWIFT IBAN Registry'})
# تعديل رقم واحد يجب أن يكسر المجموع الاختباري
cases['iban'] += [
    {'input': 'SA0380000000608010167518', 'expect': {'valid': False}, 'note': 'آخر رقم مغيّر', 'source': 'mod-97'},
    {'input': 'sa03 8000 0000 6080 1016 7519', 'expect': {'valid': True}, 'note': 'حروف صغيرة ومسافات', 'source': 'mod-97'},
    {'input': 'SA0380000000608010167519 ', 'expect': {'valid': True}, 'note': 'مسافة في النهاية', 'source': 'mod-97'},
    {'input': 'SA03-8000-0000-6080-1016-7519', 'expect': {'valid': True}, 'note': 'شرطات بدل المسافات', 'source': 'mod-97'},
    {'input': 'SA038000000060801016751', 'expect': {'valid': False}, 'note': 'ناقص رقماً (23 بدل 24)', 'source': 'طول السعودية 24'},
    {'input': 'SA03800000006080101675199', 'expect': {'valid': False}, 'note': 'زائد رقمين (26 بدل 24)', 'source': 'طول السعودية 24'},
    {'input': 'AE07033123456789012345', 'expect': {'valid': False}, 'note': 'الإمارات 22 بدل 23', 'source': 'طول الإمارات 23'},
    {'input': '', 'expect': {'valid': False}, 'note': 'نص فارغ', 'source': '-'},
    {'input': 'XX00', 'expect': {'valid': False}, 'note': 'رمز دولة غير مدعوم', 'source': '-'},
]
# آيبانات سعودية مولّدة بحساب مستقل: صحيحة، وتوأمها بخطأ في رقم التحقق
for bban in ['80000000608010167519', '10000000123456789012', '05000000000012345678', '45000000999999999999']:
    ok = iban_make('SA', bban)
    assert iban_ok(ok)
    cases['iban'].append({'input': ok, 'expect': {'valid': True}, 'note': 'مولّد بحساب mod-97', 'source': 'mod-97'})
    bad = ok[:2] + str((int(ok[2]) + 1) % 10) + ok[3:]
    assert not iban_ok(bad)
    cases['iban'].append({'input': bad, 'expect': {'valid': False}, 'note': 'رقم تحقق مغيّر', 'source': 'mod-97'})

# ---- الهوية الوطنية / الإقامة (خوارزمية لون المعدّلة: 10 أرقام، تبدأ 1 مواطن أو 2 مقيم) ----
for first, body in [('1', '000000001'), ('1', '234567890'), ('1', '023456789'), ('2', '000000001'), ('2', '345678901'), ('1', '987654321')]:
    s = sa_id_make(first, body)
    cases['saudi_id'].append({'input': s, 'expect': {'valid': True, 'type': 'مواطن' if first == '1' else 'مقيم'}, 'note': 'رقم تحقق محسوب بحساب مستقل', 'source': 'خوارزمية الهوية (لون المعدّلة)'})
    bad = s[:9] + str((int(s[9]) + 1) % 10)
    cases['saudi_id'].append({'input': bad, 'expect': {'valid': False}, 'note': 'رقم التحقق مغيّر', 'source': 'خوارزمية الهوية'})
cases['saudi_id'] += [
    {'input': '3000000001', 'expect': {'valid': False}, 'note': 'تبدأ بـ 3', 'source': 'تبدأ بـ 1 أو 2 فقط'},
    {'input': '100000000', 'expect': {'valid': False}, 'note': '9 أرقام فقط', 'source': 'الطول 10'},
    {'input': '10000000011', 'expect': {'valid': False}, 'note': '11 رقماً', 'source': 'الطول 10'},
    {'input': '', 'expect': {'valid': False}, 'note': 'فارغ', 'source': '-'},
]
good = sa_id_make('1', '000000001')
ar = ''.join(chr(0x660 + int(c)) for c in good)
cases['saudi_id'].append({'input': ar, 'expect': {'valid': True, 'type': 'مواطن'}, 'note': 'أرقام هندية عربية', 'source': 'تطبيع الأرقام'})

# ---- الجوال (الصيغة الدولية الناتجة) ----
P = cases['phone']
for inp, exp, note in [
    ('0501234567', '+966501234567', 'محلي بصفر'),
    ('501234567', '+966501234567', 'بدون صفر'),
    ('966501234567', '+966501234567', 'مع رمز الدولة'),
    ('+966 50 123 4567', '+966501234567', 'بمسافات'),
    ('00966501234567', '+966501234567', 'بصيغة 00'),
    ('٠٥٠١٢٣٤٥٦٧', '+966501234567', 'أرقام هندية'),
    ('0401234567', None, 'لا يبدأ بـ 5'),
    ('05012345', None, 'قصير'),
    ('05012345678', None, 'طويل'),
    ('', None, 'فارغ'),
]:
    P.append({'input': inp, 'country': 'SA', 'expect': {'e164': exp}, 'note': note, 'source': 'خطة الترقيم السعودية: الجوال 9 أرقام تبدأ بـ 5 (هيئة الاتصالات)'})
for inp, exp, c, note in [
    ('+971501234567', '+971501234567', 'AE', 'إماراتي دولي'),
    ('+96551234567', '+96551234567', 'KW', 'كويتي دولي'),
    ('+97433123456', '+97433123456', 'QA', 'قطري دولي'),
    ('+97336123456', '+97336123456', 'BH', 'بحريني دولي'),
    ('+96892123456', '+96892123456', 'OM', 'عُماني دولي'),
]:
    P.append({'input': inp, 'country': c, 'expect': {'e164': exp}, 'note': note, 'source': 'خطط الترقيم الوطنية'})

# ---- التفقيط بالريال: المتوقع مكتوب يدوياً (أسلوب الشيكات المعتاد) ----
T = [
    ('0', 'فقط صفر ريال لا غير'),
    ('1', 'فقط ريال واحد لا غير'),
    ('2', 'فقط ريالان لا غير'),
    ('3', 'فقط ثلاثة ريالات لا غير'),
    ('10', 'فقط عشرة ريالات لا غير'),
    ('11', 'فقط أحد عشر ريالاً لا غير'),
    ('12', 'فقط اثنا عشر ريالاً لا غير'),
    ('100', 'فقط مئة ريال لا غير'),
    ('103', 'فقط مئة وثلاثة ريالات لا غير'),
    ('200', 'فقط مئتا ريال لا غير'),
    ('300', 'فقط ثلاثمئة ريال لا غير'),
    ('1000', 'فقط ألف ريال لا غير'),
    ('2000', 'فقط ألفا ريال لا غير'),
    ('10000', 'فقط عشرة آلاف ريال لا غير'),
    ('1000000', 'فقط مليون ريال لا غير'),
    ('2000000', 'فقط مليونا ريال لا غير'),
    ('0.5', 'فقط خمسون هللة لا غير'),
    ('0.01', 'فقط هللة واحدة لا غير'),
    ('0.02', 'فقط هللتان لا غير'),
    ('1.01', 'فقط ريال واحد وهللة واحدة لا غير'),
    ('3.99', 'فقط ثلاثة ريالات وتسع وتسعون هللة لا غير'),
    ('21.01', 'فقط واحد وعشرون ريالاً وهللة واحدة لا غير'),
    ('1250.50', 'فقط ألف ومئتان وخمسون ريالاً وخمسون هللة لا غير'),
]
for v, e in T:
    cases['tafqit_sar'].append({'input': v, 'expect': {'text': e}, 'note': '', 'source': 'قواعد العدد والمعدود في العربية، أسلوب كتابة المبالغ في الشيكات'})

# ---- التاريخ الهجري (أم القرى): بدايات أشهر منشورة في جدول أم القرى (جامعة أوترخت) وإعلان المحكمة العليا ----
for g, d, m, y, note in [
    ('2025-03-01', 1, 'رمضان', 1446, 'غرة رمضان 1446 (السبت)'),
    ('2025-03-30', 1, 'شوال', 1446, 'غرة شوال 1446 (الأحد)'),
    ('2025-06-26', 1, 'محرم', 1447, 'غرة محرم 1447 (الخميس)'),
]:
    cases['hijri_umalqura'].append({'input': g, 'expect': {'day': d, 'month': m, 'year': y}, 'note': note, 'source': 'جدول أم القرى (Utrecht University) وإعلان المحكمة العليا'})
cases['hijri_umalqura'] += [
    {'input': 'غير تاريخ', 'expect': None, 'note': 'مدخل غير صالح يعيد null', 'source': '-'},
    {'input': '2025/03/01', 'expect': None, 'note': 'الصيغة المقبولة YYYY-MM-DD فقط', 'source': '-'},
]

# ---- رمز الفاتورة المبسطة (ZATCA TLV): 5 حقول ثم Base64، المتوقع محسوب بحساب مستقل هنا ----
import base64
def tlv(values):
    out = bytearray()
    for i, v in enumerate(values, 1):
        b = v.encode('utf-8')
        assert len(b) < 256
        out += bytes([i, len(b)]) + b
    return base64.b64encode(bytes(out)).decode()
for vals, note in [
    (['Bobs Records', '310122393500003', '2022-04-25T15:30:00Z', '1000.00', '150.00'], 'مثال إنجليزي'),
    (['شركة تطويع', '300000000000003', '2026-01-15T09:00:00Z', '115.00', '15.00'], 'اسم بائع عربي (UTF-8)'),
    (['س', '399999999900003', '2026-12-13T00:00:00Z', '0.00', '0.00'], 'أقصر اسم ومبالغ صفرية'),
    (['A' * 255, '310122393500003', '2022-04-25T15:30:00Z', '1.15', '0.15'], 'اسم بحد 255 بايت'),
]:
    cases['zatca_qr'].append({'input': vals, 'expect': {'base64': tlv(vals)}, 'note': note, 'source': 'مواصفة TLV للفاتورة المبسطة (هيئة الزكاة والضريبة والجمارك): الحقول 1-5'})
cases['zatca_qr'].append({'input': ['A' * 256, '310122393500003', '2022-04-25T15:30:00Z', '1.15', '0.15'], 'expect': {'error': True}, 'note': 'حقل أطول من 255 بايت يجب أن يُرفض', 'source': 'طول الحقل بايت واحد'})

out = {
    'version': 1,
    'about': 'حالات اختبار خليجية مشتركة من تطويع. كل حالة: input ثم expect. شغّلها على مكتبتك بأي لغة وقارن.',
    'credit': 'تطويع (tatweea.com) · © 2026 خليل الشمردل',
    'counts': {k: len(v) for k, v in cases.items()},
    'cases': cases,
}
d = os.path.join(os.path.dirname(__file__), '..', 'public', 'data', 'gulf-tests')
os.makedirs(d, exist_ok=True)
with open(os.path.join(d, 'cases.json'), 'w', encoding='utf-8', newline='\n') as f:
    json.dump(out, f, ensure_ascii=False, indent=1)
print(out['counts'], 'total', sum(out['counts'].values()))
