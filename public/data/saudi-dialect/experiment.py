# تطويع (tatweea.com) · © 2026 خليل الشمردل
import json, os, random, re, sys, time, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
data = json.load(open(os.path.join(HERE, 'questions.json'), encoding='utf-8'))['items']
LET = ['أ', 'ب', 'ج', 'د']
SYS = 'أجب بحرف الخيار الصحيح فقط (أ أو ب أو ج أو د) بدون أي شرح.'
ORDERS = 3  # ثلاث ترتيبات مختلفة لكل سؤال لإلغاء أثر موضع الجواب


def build(it, seed):
    rnd = random.Random(seed * 1000 + it['id'])
    opts = [it['correct']] + it['wrong']
    rnd.shuffle(opts)
    txt = it['context'] + '\n' + it['question'] + '\n' + '\n'.join(f'{LET[i]}) {o}' for i, o in enumerate(opts))
    return txt, opts.index(it['correct'])


def ask(model, user):
    body = {"model": model, "stream": False, "think": False,
            "messages": [{"role": "system", "content": SYS}, {"role": "user", "content": user}],
            "options": {"temperature": 0, "seed": 7, "num_predict": 12}}
    r = urllib.request.Request("http://127.0.0.1:11434/api/chat", json.dumps(body).encode(), {"Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(r, timeout=900))["message"]["content"].strip()


def parse(a):
    m = re.search(r'[أابجد]', a.replace('أ', 'أ'))
    if not m:
        return None
    ch = m.group(0)
    return 0 if ch in 'أا' else {'ب': 1, 'ج': 2, 'د': 3}[ch]


rows = []
t0 = time.time()
for m in sys.argv[2:]:
    for it in data:
        for s in range(ORDERS):
            user, ci = build(it, s)
            a = ask(m, user)
            p = parse(a)
            rows.append({'model': m, 'id': it['id'], 'kind': it['kind'], 'dialect': it['dialect'], 'order': s,
                         'raw': a, 'picked': p, 'correct_idx': ci, 'ok': p == ci})
    r = [x for x in rows if x['model'] == m]
    print(m, sum(x['ok'] for x in r), '/', len(r), round(time.time() - t0), 's', flush=True)
json.dump({'items': data, 'rows': rows}, open(sys.argv[1], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
