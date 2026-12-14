// ​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌​‌‌​​‌​‌​‌‌​​​​‌​​‌​‌‌‌​​‌‌​​​‌‌​‌‌​‌‌‌‌​‌‌​‌‌​‌​‌‌‌‌‌​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​‌‌​‌​​‌‌​​​‌​​‌‌​​‌​​​‌​‌‌​‌​​‌‌​​​‌​​‌‌​‌​​
const V = new URL(import.meta.url).searchParams.get('v') || '1';
const SIZE = 300;
const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const STAGES = {
  1: ['١. الحواف', 'أول نظرة: خطوط وحدود وفروق ضوء.'],
  2: ['٢. الألوان والملمس', 'تلاحظ الناعم والخشن واللامع.'],
  3: ['٣. النقوش', 'دوائر وشبكات وتكرارات.'],
  4: ['٤. الأجزاء', 'عجلة، مقبض، أذن، ورقة.'],
  5: ['٥. الأشياء', 'الأجزاء تتجمع وتصير شيئاً له شكل.'],
  6: ['٦. المعنى', 'ما عادت تشبه صورتك، لكنها عند الشبكة أوضح ما تكون.']
};

// ألوان الخرائط: من ليلي إلى بنفسجي إلى وردي إلى أصفر
const STOPS = [[10, 8, 32], [91, 61, 245], [232, 67, 147], [255, 209, 102], [255, 255, 240]];
function color(t) {
  const x = Math.min(0.9999, Math.max(0, t)) * (STOPS.length - 1), i = x | 0, f = x - i;
  return [0, 1, 2].map((c) => STOPS[i][c] + (STOPS[i + 1][c] - STOPS[i][c]) * f);
}

function paint(canvas, side, pixel) {
  canvas.width = canvas.height = side;
  const ctx = canvas.getContext('2d'), img = ctx.createImageData(side, side);
  for (let p = 0; p < side * side; p++) {
    const [r, g, b, a = 255] = pixel(p);
    img.data.set([r, g, b, a], p * 4);
  }
  ctx.putImageData(img, 0, 0);
}
const paintMap = (canvas, map, side) => paint(canvas, side, (p) => color(map[p] / 255));

// ---------- قص مربع من المنتصف وتصغيره بنعومة ----------
function toSquare(src) {
  const side = Math.min(src.width, src.height);
  let c = document.createElement('canvas'), size = Math.max(SIZE, Math.min(side, 1200));
  c.width = c.height = size;
  let g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  g.fillStyle = '#fff';
  g.fillRect(0, 0, size, size);
  g.drawImage(src, (src.width - side) / 2, (src.height - side) / 2, side, side, 0, 0, size, size);
  while (size > SIZE) {
    const next = Math.max(SIZE, size >> 1), n = document.createElement('canvas');
    n.width = n.height = next;
    g = n.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high';
    g.drawImage(c, 0, 0, next, next);
    c = n;
    size = next;
  }
  return { shown: c, rgba: g.getImageData(0, 0, SIZE, SIZE).data };
}

const info = fetch('/see/names.json?v=' + V).then((r) => r.json());
let worker = null, job = 0, current = null;

function start() {
  if (worker) return;
  worker = new Worker('/see/worker.js?v=' + V, { type: 'module' });
  worker.onmessage = onMessage;
  worker.onerror = fail;
}

function fail() {
  $('see-status').textContent = 'ما قدرنا نشغّل النموذج. تأكد من الإنترنت وحدّث الصفحة.';
  $('see-progress').hidden = true;
  worker?.terminate();
  worker = null;
}

function progress(done, label) {
  $('see-progress').hidden = false;
  $('see-fill').style.width = Math.round(done * 100) + '%';
  $('see-status').textContent = label + ' ' + Math.round(done * 100) + '%';
}

function look(source) {
  start();
  const { shown, rgba } = toSquare(source);
  current = { shown, job: ++job };
  $('see-stage').hidden = false;
  $('see-layers').textContent = '';
  $('see-verdict').textContent = '';
  $('see-bars').textContent = '';
  $('see-focus').hidden = true;
  const photo = $('see-photo');
  photo.width = photo.height = 320;
  photo.getContext('2d').drawImage(shown, 0, 0, 320, 320);
  $('see-channels').replaceChildren(...['أحمر', 'أخضر', 'أزرق'].map((name, c) => {
    const fig = document.createElement('figure'), cv = document.createElement('canvas'), cap = document.createElement('figcaption');
    paint(cv, SIZE, (p) => { const v = rgba[p * 4 + c]; return [c === 0 ? v : 0, c === 1 ? v : 0, c === 2 ? v : 0]; });
    cap.textContent = name;
    fig.append(cv, cap);
    return fig;
  }));
  $('see-status').textContent = 'نجهّز العقل (أول مرة تاخذ شوي، حوالي ١٥ ميجا)…';
  $('see-photo').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  worker.postMessage({ job, rgba });
}

function onMessage({ data }) {
  if (data.t === 'load') return progress(data.done, 'نجيب العقل…');
  if (data.job !== job) return;
  if (data.t === 'error') return fail();
  if (data.t === 'start') return progress(0, 'الذكاء يشوف صورتك…');
  if (data.t === 'step') return progress(data.done, 'الذكاء يشوف صورتك…');
  if (data.t === 'stage') return addStage(data);
  if (data.t === 'done') return finish(data);
}

function addStage({ stage, side, maps }) {
  const [title, text] = STAGES[stage];
  const box = document.createElement('section');
  box.className = 'see-layer';
  const h = document.createElement('h3'), p = document.createElement('p'), grid = document.createElement('div');
  h.textContent = title;
  p.textContent = text;
  grid.className = 'see-grid';
  maps.forEach((map, i) => {
    const b = document.createElement('button'), cv = document.createElement('canvas');
    b.type = 'button';
    b.style.animationDelay = i * 45 + 'ms';
    b.setAttribute('aria-label', title + '، العين ' + (i + 1));
    paintMap(cv, map, side);
    b.append(cv);
    b.addEventListener('click', () => zoom(map, side, title + ' · العين ' + (i + 1)));
    grid.append(b);
  });
  box.append(h, p, grid);
  $('see-layers').append(box);
}

async function finish({ top, heat, side }) {
  const me = job;
  const { names, careful } = await info;
  if (me !== job) return;
  $('see-progress').hidden = true;
  $('see-status').textContent = 'خلصت. اضغط أي مربع وشف وش لقت فيه.';
  // صنف قد يحرج لو كان غلط: ما نذكره إلا بثقة عالية جداً
  // صنفان لهما نفس الاسم العربي (مثل لابتوب) نجمعهما
  const byName = new Map();
  for (const [p, i] of top) {
    const seen = byName.get(names[i]);
    if (seen) seen[0] += p;
    else byName.set(names[i], [p, i]);
  }
  const merged = [...byName.values()].sort((a, b) => b[0] - a[0]);
  const safe = merged.filter(([p, i]) => p >= 0.85 || !careful.includes(i));
  const [best, idx] = merged[0];
  const sure = safe[0] && safe[0][1] === idx && best >= 0.35;

  const icon = document.createElement('span'), text = document.createElement('p'), note = document.createElement('small');
  icon.className = 'see-icon';
  icon.textContent = sure ? (best > 0.7 ? '🎯' : '🤔') : '🤷';
  text.textContent = sure ? (best > 0.7 ? 'أنا متأكد: ' : 'أظنها: ') + names[idx] : 'والله ما أنا متأكد';
  note.textContent = sure
    ? 'أعرف ألف شي، وأغلط أحياناً. أحسن نتيجة لما يكون الشي لحاله وقريب ومضوّي.'
    : 'قرّب من الشي وخلّه لحاله في النص، بإضاءة زينة. ما تعلّمت على الأشخاص، وأعرف ألف شي فقط.';
  $('see-verdict').replaceChildren(icon, text, note);

  $('see-bars').replaceChildren(...(sure ? safe.slice(0, 4).filter(([p]) => p >= 0.01) : []).map(([p, k]) => {
    const row = document.createElement('div'), name = document.createElement('span'), bar = document.createElement('i'), num = document.createElement('b'), fill = document.createElement('em');
    name.textContent = names[k];
    num.textContent = Math.round(p * 100) + '%';
    bar.append(fill);
    setTimeout(() => { fill.style.width = p * 100 + '%'; }, 60);
    row.append(name, bar, num);
    return row;
  }));

  if (!sure) return;
  $('see-focus').hidden = false;
  const cv = $('see-heat'), g = cv.getContext('2d'), small = document.createElement('canvas');
  cv.width = cv.height = 320;
  paint(small, side, (p) => [...color(heat[p]), 30 + heat[p] * 200]);
  g.filter = 'grayscale(1) brightness(.6)';
  g.drawImage(current.shown, 0, 0, 320, 320);
  g.filter = 'none';
  g.imageSmoothingQuality = 'high';
  g.drawImage(small, 0, 0, 320, 320);
  $('see-focus-msg').textContent = 'الأماكن المضيئة هي اللي خلته يقول «' + names[idx] + '».';
}

// ---------- تكبير خريطة وحدة ----------
function zoom(map, side, title) {
  const d = $('see-zoom');
  paintMap($('see-zoom-map'), map, side);
  const g = $('see-zoom-photo');
  g.width = g.height = 320;
  g.getContext('2d').drawImage(current.shown, 0, 0, 320, 320);
  $('see-zoom-title').textContent = title;
  $('see-zoom-msg').textContent = 'المضيء يعني: «لقيت هنا الشي اللي أدوّر عليه». قارنه بصورتك.';
  d.showModal();
}

async function fromFile(file) {
  if (!file) return;
  try {
    look(await createImageBitmap(file, { imageOrientation: 'from-image' }));
  } catch (e) {
    $('see-status').textContent = 'ما قدرنا نفتح الملف. جرّب صورة JPG أو PNG.';
  }
}

for (const id of ['see-camera', 'see-file']) {
  $(id).addEventListener('change', (e) => { fromFile(e.target.files[0]); e.target.value = ''; });
  // نبدأ تحميل العقل أول ما يضغط الزر، قبل ما يخلص تصويره
  $(id).addEventListener('click', start);
}
const drop = $('see-hero');
drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
drop.addEventListener('dragleave', () => drop.classList.remove('over'));
drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); fromFile(e.dataTransfer.files[0]); });
$('see-zoom-close').addEventListener('click', () => $('see-zoom').close());
$('see-zoom').addEventListener('click', (e) => { if (e.target === $('see-zoom')) $('see-zoom').close(); });
