// محرك يشغّل شبكة EfficientNetV2-B3 داخل المتصفح بدون مكتبات. الأوزان من Keras Applications (رخصة Apache 2.0).​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌​‌‌​​‌​‌​‌‌​​​​‌​​‌​‌‌‌​​‌‌​​​‌‌​‌‌​‌‌‌‌​‌‌​‌‌​‌​‌‌‌‌‌​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​‌‌​‌​​‌‌​​​‌​​‌‌​​‌​​​‌​‌‌​‌​​‌‌​​​‌​​‌‌​‌​​
export const SIZE = 300;
export const PALETTE_SEED = 0x5c4b48; // بذرة ألوان الخرائط
const MEAN = [0.485, 0.456, 0.406], STD = [0.229, 0.224, 0.225];

export function readModel(buf) {
  const len = new DataView(buf).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, len)));
  const base = 4 + len;
  const load = (op, count, outs) => {
    const q = new Int8Array(buf, base + op.w, count);
    const sc = new Float32Array(buf, base + op.sc, outs);
    const w = new Float32Array(count);
    for (let i = 0; i < count; i++) w[i] = q[i] * sc[i % outs];
    op.w = w;
    op.b = new Float32Array(buf, base + op.b, outs);
    delete op.sc;
  };
  const prep = (op) => {
    if (op.t === 'se') {
      load(op.reduce, op.reduce.in * op.reduce.out, op.reduce.out);
      load(op.expand, op.expand.in * op.expand.out, op.expand.out);
    } else if (op.t === 'dw') load(op, op.k * op.k * op.in, op.in);
    else load(op, op.k * op.k * op.in * op.out, op.out);
  };
  prep(head.stem);
  for (const b of head.blocks) b.ops.forEach(prep);
  prep(head.top);
  load(head.dense, head.dense.in * head.dense.out, head.dense.out);
  return head;
}

const tensor = (h, w, c) => ({ h, w, c, d: new Float32Array(h * w * c) });

function activate(d, act) {
  if (act !== 'swish') return;
  for (let i = 0; i < d.length; i++) d[i] = d[i] / (1 + Math.exp(-d[i]));
}

// حشو «same» كما في TensorFlow
function same(n, k, s) {
  const out = Math.ceil(n / s);
  return [out, Math.max((out - 1) * s + k - n, 0) >> 1];
}

// y[o] += x[c] * w[c][o] لكل قناة دخل، أربع قنوات معاً
function mix(x, xi, w, wi, cin, cout, y, yi) {
  let c = 0;
  for (; c + 3 < cin; c += 4) {
    const a = x[xi + c], b = x[xi + c + 1], e = x[xi + c + 2], f = x[xi + c + 3];
    const p = wi + c * cout, q = p + cout, r = q + cout, s = r + cout;
    for (let o = 0; o < cout; o++) y[yi + o] += a * w[p + o] + b * w[q + o] + e * w[r + o] + f * w[s + o];
  }
  for (; c < cin; c++) {
    const a = x[xi + c], p = wi + c * cout;
    for (let o = 0; o < cout; o++) y[yi + o] += a * w[p + o];
  }
}

function conv(x, op) {
  const { k, s, out: cout, w, b } = op;
  const [oh, ph] = same(x.h, k, s), [ow, pw] = same(x.w, k, s);
  const y = tensor(oh, ow, cout);
  for (let i = 0; i < oh; i++) {
    for (let j = 0; j < ow; j++) {
      const at = (i * ow + j) * cout;
      y.d.set(b, at);
      for (let dy = 0; dy < k; dy++) {
        const r = i * s - ph + dy;
        if (r < 0 || r >= x.h) continue;
        for (let dx = 0; dx < k; dx++) {
          const col = j * s - pw + dx;
          if (col < 0 || col >= x.w) continue;
          mix(x.d, (r * x.w + col) * x.c, w, (dy * k + dx) * x.c * cout, x.c, cout, y.d, at);
        }
      }
    }
  }
  activate(y.d, op.act);
  return y;
}

function depthwise(x, op) {
  const { k, s, w, b } = op, c = x.c;
  const [oh, ph] = same(x.h, k, s), [ow, pw] = same(x.w, k, s);
  const y = tensor(oh, ow, c);
  for (let i = 0; i < oh; i++) {
    for (let j = 0; j < ow; j++) {
      const at = (i * ow + j) * c;
      y.d.set(b, at);
      for (let dy = 0; dy < k; dy++) {
        const r = i * s - ph + dy;
        if (r < 0 || r >= x.h) continue;
        for (let dx = 0; dx < k; dx++) {
          const col = j * s - pw + dx;
          if (col < 0 || col >= x.w) continue;
          const src = (r * x.w + col) * c, wi = (dy * k + dx) * c;
          for (let n = 0; n < c; n++) y.d[at + n] += x.d[src + n] * w[wi + n];
        }
      }
    }
  }
  activate(y.d, op.act);
  return y;
}

function pooled(x) {
  const m = new Float32Array(x.c);
  for (let i = 0; i < x.d.length; i++) m[i % x.c] += x.d[i];
  for (let n = 0; n < x.c; n++) m[n] /= x.h * x.w;
  return m;
}

function linear(v, op) {
  const out = Float32Array.from(op.b);
  mix(v, 0, op.w, 0, op.in, op.out, out, 0);
  return out;
}

// «انتباه القنوات»: الشبكة تقرر أي العيون أهم لهذي الصورة
function squeeze(x, op) {
  const mid = linear(pooled(x), op.reduce);
  activate(mid, 'swish');
  const gate = linear(mid, op.expand).map((v) => 1 / (1 + Math.exp(-v)));
  for (let i = 0; i < x.d.length; i++) x.d[i] *= gate[i % x.c];
  return x;
}

// rgba: بكسلات صورة SIZE×SIZE كما يعطيها canvas
export function prepare(rgba) {
  const x = tensor(SIZE, SIZE, 3);
  for (let p = 0; p < SIZE * SIZE; p++) {
    for (let c = 0; c < 3; c++) x.d[p * 3 + c] = (rgba[p * 4 + c] / 255 - MEAN[c]) / STD[c];
  }
  return x;
}

// onStage(رقم المرحلة، المخرج) بعد كل مرحلة؛ onStep(نسبة) لشريط التقدم
export function run(model, input, onStage, onStep) {
  let x = conv(input, model.stem);
  const total = model.blocks.length;
  model.blocks.forEach((block, i) => {
    let y = x;
    for (const op of block.ops) y = op.t === 'se' ? squeeze(y, op) : op.t === 'dw' ? depthwise(y, op) : conv(y, op);
    if (block.res) for (let n = 0; n < y.d.length; n++) y.d[n] += x.d[n];
    x = y;
    if (onStep) onStep((i + 1) / total);
    if (onStage && model.blocks[i + 1]?.stage !== block.stage) onStage(block.stage, x);
  });
  const feat = conv(x, model.top);
  const logits = linear(pooled(feat), model.dense);
  let max = -Infinity;
  for (const v of logits) if (v > max) max = v;
  const exp = Array.from(logits, (v) => Math.exp(v - max));
  const sum = exp.reduce((a, v) => a + v, 0);
  return { probs: exp.map((v) => v / sum), feat };
}

// «وين ركّز؟»: نجمع خرائط الطبقة الأخيرة بحسب وزنها في الجواب (Class Activation Map)
export function focusMap(model, feat, cls) {
  const { w, out } = model.dense;
  const heat = new Float32Array(feat.h * feat.w);
  for (let p = 0; p < heat.length; p++) {
    let v = 0;
    for (let c = 0; c < feat.c; c++) v += feat.d[p * feat.c + c] * w[c * out + cls];
    heat[p] = Math.max(0, v);
  }
  let max = 0;
  for (const v of heat) if (v > max) max = v;
  return { heat: max ? heat.map((v) => v / max) : heat, side: feat.w };
}

// أقوى عشر خرائط في مرحلة، كل وحدة مطبّعة من 0 إلى 255
export function strongest(x, count = 10) {
  const mean = pooled(x);
  const order = Array.from(mean.keys()).sort((a, b) => mean[b] - mean[a]).slice(0, count);
  return order.map((c) => {
    let lo = Infinity, hi = -Infinity;
    for (let p = c; p < x.d.length; p += x.c) { lo = Math.min(lo, x.d[p]); hi = Math.max(hi, x.d[p]); }
    const map = new Uint8Array(x.h * x.w);
    for (let p = 0; p < map.length; p++) map[p] = hi > lo ? ((x.d[p * x.c + c] - lo) / (hi - lo)) * 255 : 0;
    return map;
  });
}
