// محرك صغير يشغّل شبكة Tiny VGG داخل المتصفح بدون مكتبات. الأوزان من CNN Explainer (رخصة MIT).​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌​‌‌​​‌​‌​‌‌​​​​‌​​‌​‌‌‌​​‌‌​​​‌‌​‌‌​‌‌‌‌​‌‌​‌‌​‌​‌‌‌‌‌​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​‌‌​‌​​‌‌​​​‌​​‌‌​​‌​​​‌​‌‌​‌​​‌‌​​​‌​​‌‌​‌​​
export const SIZE = 64;
export const PALETTE_SEED = 0x5c4b48; // بذرة ألوان الخرائط
export const CLASSES = ['قارب نجاة', 'دعسوقة', 'بيتزا', 'فلفل رومي', 'باص مدرسي', 'كوالا', 'قهوة إسبريسو', 'باندا حمراء', 'برتقالة', 'سيارة رياضية'];
export const ICONS = ['🛟', '🐞', '🍕', '🫑', '🚌', '🐨', '☕', '🦊', '🍊', '🏎️'];

const CONVS = [['conv1', 3], ['conv2', 10], ['conv3', 10], ['conv4', 10]];

export function readWeights(buf) {
  const f = new Float32Array(buf);
  let at = 0;
  const take = (n) => f.subarray(at, (at += n));
  const w = {};
  for (const [name, inCh] of CONVS) w[name] = { k: take(3 * 3 * inCh * 10), b: take(10), inCh };
  w.out = { k: take(1690 * 10), b: take(10) };
  if (at !== f.length) throw new Error('ملف الأوزان غير مطابق');
  return w;
}

// كل خريطة ميزات مصفوفة مسطحة طولها side×side
function conv(maps, side, { k, b, inCh }) {
  const s = side - 2;
  const out = [];
  for (let o = 0; o < 10; o++) {
    const m = new Float32Array(s * s).fill(b[o]);
    for (let c = 0; c < inCh; c++) {
      const src = maps[c];
      for (let dy = 0; dy < 3; dy++) {
        for (let dx = 0; dx < 3; dx++) {
          const weight = k[((dy * 3 + dx) * inCh + c) * 10 + o];
          for (let y = 0; y < s; y++) {
            const row = (y + dy) * side + dx;
            for (let x = 0; x < s; x++) m[y * s + x] += weight * src[row + x];
          }
        }
      }
    }
    out.push(m);
  }
  return out;
}

const relu = (maps) => maps.map((m) => m.map((v) => (v > 0 ? v : 0)));

function pool(maps, side) {
  const s = side >> 1;
  return maps.map((m) => {
    const out = new Float32Array(s * s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const i = 2 * y * side + 2 * x;
        out[y * s + x] = Math.max(m[i], m[i + 1], m[i + side], m[i + side + 1]);
      }
    }
    return out;
  });
}

function dense(maps, { k, b }) {
  const logits = Float32Array.from(b);
  const n = maps[0].length;
  for (let p = 0; p < n; p++) {
    for (let c = 0; c < 10; c++) {
      const v = maps[c][p];
      if (!v) continue;
      const base = (p * 10 + c) * 10;
      for (let j = 0; j < 10; j++) logits[j] += v * k[base + j];
    }
  }
  const max = Math.max(...logits);
  const exp = Array.from(logits, (v) => Math.exp(v - max));
  const sum = exp.reduce((a, v) => a + v, 0);
  return exp.map((v) => v / sum);
}

// rgba: بكسلات صورة 64×64 كما يعطيها canvas
export function channels(rgba) {
  const rgb = [0, 1, 2].map(() => new Float32Array(SIZE * SIZE));
  for (let p = 0; p < SIZE * SIZE; p++) for (let c = 0; c < 3; c++) rgb[c][p] = rgba[p * 4 + c] / 255;
  return rgb;
}

export function run(w, input) {
  const layers = [];
  const push = (id, maps, side) => { layers.push({ id, maps, side }); return maps; };
  let m = push('conv1', relu(conv(input, 64, w.conv1)), 62);
  m = push('conv2', relu(conv(m, 62, w.conv2)), 60);
  m = push('pool1', pool(m, 60), 30);
  m = push('conv3', relu(conv(m, 30, w.conv3)), 28);
  m = push('conv4', relu(conv(m, 28, w.conv4)), 26);
  m = push('pool2', pool(m, 26), 13);
  return { layers, probs: dense(m, w.out) };
}

// «وين ركّز؟»: نغطي مربعاً من الصورة ونقيس كم نقصت ثقة الشبكة، لكل موضع.
export async function focusMap(w, input, target, base, onStep) {
  const patch = 16, stride = 4, n = (SIZE - patch) / stride + 1;
  const heat = new Float32Array(SIZE * SIZE), count = new Float32Array(SIZE * SIZE);
  for (let gy = 0; gy < n; gy++) {
    for (let gx = 0; gx < n; gx++) {
      const hidden = input.map((ch) => {
        const copy = ch.slice();
        for (let y = gy * stride; y < gy * stride + patch; y++) copy.fill(0.5, y * SIZE + gx * stride, y * SIZE + gx * stride + patch);
        return copy;
      });
      const drop = base - run(w, hidden).probs[target];
      for (let y = gy * stride; y < gy * stride + patch; y++) {
        for (let x = gx * stride; x < gx * stride + patch; x++) { heat[y * SIZE + x] += drop; count[y * SIZE + x]++; }
      }
    }
    if (onStep) await onStep((gy + 1) / n);
  }
  let max = 0;
  for (let p = 0; p < heat.length; p++) { heat[p] = Math.max(0, heat[p] / count[p]); max = Math.max(max, heat[p]); }
  return { heat: max > 0 ? heat.map((v) => v / max) : heat, strength: max };
}
