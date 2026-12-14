// ​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌​‌‌​​‌​‌​‌‌​​​​‌​​‌​‌‌‌​​‌‌​​​‌‌​‌‌​‌‌‌‌​‌‌​‌‌​‌​‌‌‌‌‌​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​‌‌​‌​​‌‌​​​‌​​‌‌​​‌​​​‌​‌‌​‌​​‌‌​​​‌​​‌‌​‌​​
const V = new URL(import.meta.url).searchParams.get('v') || '1';
const E = await import('./engine.js?v=' + V);
const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));
const frame = () => new Promise((r) => setTimeout(r, 0));

const weights = fetch('/see/model.bin?v=' + V).then((r) => { if (!r.ok) throw new Error('model'); return r.arrayBuffer(); }).then(E.readWeights);
weights.catch(() => { $('see-status').textContent = 'ما قدرنا نحمّل النموذج. تأكد من الإنترنت وحدّث الصفحة.'; });

const LAYERS = {
  conv1: ['١. أول نظرة: الحواف', 'عشرة «عيون» صغيرة، كل وحدة تمر على الصورة وتدوّر على نمط: حافة، لون، لمعة.'],
  conv2: ['٢. تجميع الحواف', 'تركّب اللي لقته قبل: خطوط تصير زوايا ومنحنيات.'],
  pool1: ['٣. تصغير الصورة', 'تحتفظ بالأقوى من كل أربع نقاط، وتنسى الباقي.'],
  conv3: ['٤. أشكال أكبر', 'بدأت تشوف أجزاء: دائرة، عجلة، بقعة.'],
  conv4: ['٥. أفكار مجردة', 'ما عادت تشبه الصورة عندنا، لكنها تعني شيئاً عند الشبكة.'],
  pool2: ['٦. الخلاصة', 'مئة وتسعة وستين رقماً في كل خريطة. منها يطلع القرار.']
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
    const [r, g, b] = pixel(p);
    img.data.set([r, g, b, 255], p * 4);
  }
  ctx.putImageData(img, 0, 0);
}

function paintMap(canvas, map, side) {
  let max = 0;
  for (const v of map) if (v > max) max = v;
  paint(canvas, side, (p) => color(max ? map[p] / max : 0));
}

// ---------- أمثلة مرسومة (رسمنا نحن) ----------
const SAMPLES = {
  'برتقالة': (g) => { g.fillStyle = '#6b4a2f'; g.fillRect(0, 0, 320, 320); const r = g.createRadialGradient(130, 130, 10, 160, 170, 115); r.addColorStop(0, '#ffc04d'); r.addColorStop(1, '#e26a00'); g.fillStyle = r; dot(g, 160, 170, 112); g.fillStyle = '#3f7d20'; g.beginPath(); g.ellipse(190, 62, 42, 17, -0.5, 0, 7); g.fill(); for (let i = 0; i < 260; i++) { g.fillStyle = 'rgba(150,60,0,.25)'; dot(g, 70 + (i * 73) % 180, 80 + (i * 47) % 180, 2); } },
  'دعسوقة': (g) => { g.fillStyle = '#4f8a2b'; g.fillRect(0, 0, 320, 320); g.fillStyle = '#111'; dot(g, 160, 76, 45); g.fillStyle = '#d7191c'; dot(g, 160, 178, 108); g.strokeStyle = '#111'; g.lineWidth = 7; g.beginPath(); g.moveTo(160, 72); g.lineTo(160, 286); g.stroke(); g.fillStyle = '#111'; for (const [x, y] of [[108, 145], [212, 145], [95, 210], [225, 210], [130, 252], [190, 252]]) dot(g, x, y, 20); g.fillStyle = '#fff'; dot(g, 143, 62, 8); dot(g, 177, 62, 8); },
  'باص مدرسي': (g) => { g.fillStyle = '#9cc7ea'; g.fillRect(0, 0, 320, 320); g.fillStyle = '#555'; g.fillRect(0, 250, 320, 70); g.fillStyle = '#f5b700'; g.fillRect(22, 90, 276, 160); g.fillStyle = '#26333f'; for (let i = 0; i < 5; i++) g.fillRect(36 + i * 52, 110, 40, 52); g.fillStyle = '#111'; g.fillRect(22, 196, 276, 9); dot(g, 82, 252, 30); dot(g, 240, 252, 30); g.fillStyle = '#bbb'; dot(g, 82, 252, 12); dot(g, 240, 252, 12); }
};
function dot(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
function sample(name) {
  const c = document.createElement('canvas');
  c.width = c.height = 320;
  SAMPLES[name](c.getContext('2d'));
  return c;
}

// ---------- قص مربع من المنتصف وتصغيره بنعومة إلى 64 ----------
function toSquare(src) {
  const w = src.width, h = src.height, side = Math.min(w, h);
  let c = document.createElement('canvas'), size = Math.min(side, 512);
  c.width = c.height = size;
  let g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.fillStyle = '#fff';
  g.fillRect(0, 0, size, size);
  g.drawImage(src, (w - side) / 2, (h - side) / 2, side, side, 0, 0, size, size);
  const shown = c;
  while (size > E.SIZE) {
    const next = Math.max(E.SIZE, size >> 1), n = document.createElement('canvas');
    n.width = n.height = next;
    const ng = n.getContext('2d', { willReadFrequently: true });
    ng.imageSmoothingQuality = 'high';
    ng.drawImage(c, 0, 0, next, next);
    c = n;
    size = next;
  }
  if (c.width < E.SIZE) {
    const n = document.createElement('canvas');
    n.width = n.height = E.SIZE;
    n.getContext('2d').drawImage(c, 0, 0, E.SIZE, E.SIZE);
    c = n;
  }
  return { shown, rgba: c.getContext('2d').getImageData(0, 0, E.SIZE, E.SIZE).data };
}

let job = 0, current = null;

async function look(source) {
  const me = ++job;
  const status = $('see-status');
  status.textContent = 'نحمّل النموذج…';
  const w = await weights;
  if (me !== job) return;
  const { shown, rgba } = toSquare(source);
  const input = E.channels(rgba);
  const { layers, probs } = E.run(w, input);
  current = { shown, input, layers, probs };

  const stage = $('see-stage');
  stage.hidden = false;
  $('see-layers').textContent = '';
  $('see-verdict').textContent = '';
  $('see-bars').textContent = '';
  $('see-focus').hidden = true;
  const photo = $('see-photo');
  photo.width = photo.height = 320;
  photo.getContext('2d').drawImage(shown, 0, 0, 320, 320);
  $('see-channels').replaceChildren(...['أحمر', 'أخضر', 'أزرق'].map((name, c) => {
    const fig = document.createElement('figure'), cv = document.createElement('canvas'), cap = document.createElement('figcaption');
    paint(cv, E.SIZE, (p) => { const v = input[c][p] * 255; return [c === 0 ? v : 0, c === 1 ? v : 0, c === 2 ? v : 0]; });
    cap.textContent = name;
    fig.append(cv, cap);
    return fig;
  }));
  stage.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  status.textContent = 'الذكاء يشوف صورتك طبقة طبقة…';
  await wait(700);

  for (const layer of layers) {
    if (me !== job) return;
    const [title, text] = LAYERS[layer.id];
    const box = document.createElement('section');
    box.className = 'see-layer';
    const h = document.createElement('h3'), p = document.createElement('p'), grid = document.createElement('div');
    h.textContent = title;
    p.textContent = text;
    grid.className = 'see-grid';
    box.append(h, p, grid);
    $('see-layers').append(box);
    layer.maps.forEach((map, i) => {
      const b = document.createElement('button'), cv = document.createElement('canvas');
      b.type = 'button';
      b.style.animationDelay = i * 45 + 'ms';
      b.setAttribute('aria-label', title + '، العين ' + (i + 1));
      paintMap(cv, map, layer.side);
      b.append(cv);
      b.addEventListener('click', () => zoom(layer, i, title));
      grid.append(b);
    });
    await wait(650);
  }
  if (me !== job) return;
  verdict(probs);
  status.textContent = 'خلصت. اضغط أي مربع وشف وش لقت فيه.';
  await focus(me);
}

function verdict(probs) {
  const order = probs.map((p, i) => [p, i]).sort((a, b) => b[0] - a[0]);
  const [best, i] = order[0];
  const v = $('see-verdict');
  const icon = document.createElement('span'), text = document.createElement('p'), note = document.createElement('small');
  icon.className = 'see-icon';
  icon.textContent = E.ICONS[i];
  text.textContent = (best > 0.8 ? 'أنا متأكد: ' : best > 0.45 ? 'أظنها: ' : 'محتار، يمكن: ') + E.CLASSES[i];
  note.textContent = 'أعرف عشرة أشياء فقط. لو وريتني غيرها بخمّن أقرب وحدة منها، وأحياناً بثقة عالية.';
  v.replaceChildren(icon, text, note);
  $('see-bars').replaceChildren(...order.slice(0, 4).map(([p, k]) => {
    const row = document.createElement('div'), name = document.createElement('span'), bar = document.createElement('i'), num = document.createElement('b'), fill = document.createElement('em');
    name.textContent = E.ICONS[k] + ' ' + E.CLASSES[k];
    num.textContent = Math.round(p * 100) + '%';
    bar.append(fill);
    requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = p * 100 + '%'; }));
    setTimeout(() => { fill.style.width = p * 100 + '%'; }, 80);
    row.append(name, bar, num);
    return row;
  }));
}

async function focus(me) {
  const { shown, input, probs } = current;
  const top = probs.indexOf(Math.max(...probs));
  const box = $('see-focus'), cv = $('see-heat'), msg = $('see-focus-msg');
  box.hidden = false;
  cv.width = cv.height = 320;
  const g = cv.getContext('2d');
  g.drawImage(shown, 0, 0, 320, 320);
  msg.textContent = 'نغطي أجزاء من الصورة ونشوف متى يضيع…';
  const w = await weights;
  const { heat, strength } = await E.focusMap(w, input, top, probs[top], async (done) => {
    msg.textContent = 'نغطي أجزاء من الصورة ونشوف متى يضيع… ' + Math.round(done * 100) + '%';
    await frame();
  });
  if (me !== job) return;
  const small = document.createElement('canvas');
  paint(small, E.SIZE, (p) => color(heat[p]));
  const sg = small.getContext('2d'), data = sg.getImageData(0, 0, E.SIZE, E.SIZE);
  for (let p = 0; p < E.SIZE * E.SIZE; p++) data.data[p * 4 + 3] = 40 + heat[p] * 190;
  sg.putImageData(data, 0, 0);
  g.filter = 'grayscale(1) brightness(.55)';
  g.drawImage(shown, 0, 0, 320, 320);
  g.filter = 'none';
  g.drawImage(small, 0, 0, 320, 320);
  msg.textContent = strength < 0.03
    ? 'ما فيه جزء واحد يعتمد عليه: حتى لو غطينا أي مربع يبقى على رأيه.'
    : 'الأماكن المضيئة هي اللي لو غطيناها قلّت ثقته. هناك كان ينظر.';
}

// ---------- تكبير خريطة وحدة ----------
function zoom(layer, i, title) {
  const d = $('see-zoom');
  paintMap($('see-zoom-map'), layer.maps[i], layer.side);
  const g = $('see-zoom-photo');
  g.width = g.height = 320;
  g.getContext('2d').drawImage(current.shown, 0, 0, 320, 320);
  $('see-zoom-title').textContent = title + ' · العين ' + (i + 1);
  const max = Math.max(...layer.maps[i]);
  $('see-zoom-msg').textContent = max
    ? 'المضيء يعني: «لقيت هنا الشي اللي أدوّر عليه». قارنه بصورتك.'
    : 'هذي العين ما لقت شي في صورتك، فبقيت مظلمة.';
  d.showModal();
}

async function fromFile(file) {
  if (!file) return;
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    await look(bmp);
  } catch (e) {
    $('see-status').textContent = 'ما قدرنا نفتح الملف. جرّب صورة JPG أو PNG.';
  }
}

for (const id of ['see-camera', 'see-file']) {
  $(id).addEventListener('change', (e) => { fromFile(e.target.files[0]); e.target.value = ''; });
}
for (const b of document.querySelectorAll('[data-sample]')) {
  const name = b.dataset.sample;
  const cv = sample(name);
  b.prepend(cv);
  b.addEventListener('click', () => look(sample(name)));
}
const drop = $('see-hero');
drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
drop.addEventListener('dragleave', () => drop.classList.remove('over'));
drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); fromFile(e.dataTransfer.files[0]); });
$('see-zoom-close').addEventListener('click', () => $('see-zoom').close());
$('see-zoom').addEventListener('click', (e) => { if (e.target === $('see-zoom')) $('see-zoom').close(); });
