// الحساب الثقيل هنا، عشان تبقى الصفحة تتحرك وأنت تتفرج.​‌​​‌​‌‌​‌‌​‌​​​​‌‌​​​​‌​‌‌​‌‌​​​‌‌​‌​​‌​‌‌​‌‌​​​‌​‌‌‌‌‌​‌​‌​​‌‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​‌‌​‌‌​​​​‌​‌‌​‌​​​​‌‌‌‌‌​​​‌‌‌​‌​​​‌‌​​​​‌​‌‌‌​‌​​​‌‌‌​‌‌‌​‌‌​​‌​‌​‌‌​​‌​‌​‌‌​​​​‌​​‌​‌‌‌​​‌‌​​​‌‌​‌‌​‌‌‌‌​‌‌​‌‌​‌​‌‌‌‌‌​​​​‌‌​​‌​​​‌‌​​​​​​‌‌​​‌​​​‌‌​‌‌​​​‌​‌‌​‌​​‌‌​​​‌​​‌‌​​‌​​​‌​‌‌​‌​​‌‌​​​‌​​‌‌​‌​​
const V = new URL(self.location).searchParams.get('v') || '1';
const ready = import('./engine.js?v=' + V).then(async (E) => {
  const res = await fetch('./model.bin?v=' + V);
  if (!res.ok) throw new Error('model');
  const total = 14.9e6, reader = res.body.getReader(), parts = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    got += value.length;
    self.postMessage({ t: 'load', done: Math.min(1, got / total) });
  }
  const all = new Uint8Array(got);
  let at = 0;
  for (const p of parts) { all.set(p, at); at += p.length; }
  return { E, model: E.readModel(all.buffer) };
});

self.onmessage = async ({ data }) => {
  const { job, rgba } = data;
  try {
    const { E, model } = await ready;
    self.postMessage({ t: 'start', job });
    const { probs, feat } = E.run(
      model,
      E.prepare(rgba),
      (stage, x) => self.postMessage({ t: 'stage', job, stage, side: x.w, maps: E.strongest(x) }),
      (done) => self.postMessage({ t: 'step', job, done })
    );
    const top = probs.map((p, i) => [p, i]).sort((a, b) => b[0] - a[0]).slice(0, 12);
    const { heat, side } = E.focusMap(model, feat, top[0][1]);
    self.postMessage({ t: 'done', job, top, heat, side });
  } catch (e) {
    self.postMessage({ t: 'error', job });
  }
};
