// Köy canlılığı (S7a): yaya sayısı kuralı ve kapı hedefleri.
import test from 'node:test';
import assert from 'node:assert/strict';
// render modülleri atlas tuvali ister (DOM): no-op sahte tuval
const hic = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : hic), apply: () => hic, set: () => true });
globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => hic }) };
const { yayaSayisi, yayaKapilari } = await import('../src/render/koy.js');
const { yeniOyun } = await import('../src/core/oyun_durumu.js');
const { kesifli } = await import('../src/world/kesif.js');

test('yayaSayisi: nüfus 4..36 aralığına sıkışır, işçilerin yarısı düşülür, 0 altına inmez', () => {
  assert.equal(yayaSayisi(0, 0), 4);
  assert.equal(yayaSayisi(2, 1), 4);
  assert.equal(yayaSayisi(10, 3), 9);
  assert.equal(yayaSayisi(100, 0), 36);
  assert.equal(yayaSayisi(100, 30), 21);
  assert.equal(yayaSayisi(20, 25), 8);
  assert.equal(yayaSayisi(4, 40), 0);
  assert.equal(yayaSayisi(undefined, 0), 4);
});

test('yayaKapilari: yalnız görünür binalar, kameraya bakan köşe, merkez/konut ağırlıklı, çevre yok', () => {
  const d0 = yeniOyun(7);
  const n = d0.harita.boyut;
  const acik = [], kapali = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) (kesifli(d0, x, y) ? acik : kapali).push([x, y]);
  assert.ok(acik.length >= 4 && kapali.length >= 1);
  const [a, b, c, e] = acik, [k] = kapali;
  const d = { ...d0, binalar: [
    { id: 'kamp_atesi', uid: 1, x: a[0], y: a[1] },
    { id: 'cadir', uid: 2, x: b[0], y: b[1] },
    { id: 'kurutma_rafi', uid: 3, x: c[0], y: c[1] },
    { id: 'cit', uid: 4, x: e[0], y: e[1] },
    { id: 'cadir', uid: 5, x: k[0], y: k[1] },
  ] };
  const kapilar = yayaKapilari(d);
  assert.equal(kapilar.length, 3); // çit (çevre) ve sisli karodaki çadır yok
  const [kamp, cadir, raf] = kapilar;
  assert.ok(kamp.w > cadir.w && cadir.w > raf.w, 'merkez > konut > diğer');
  // kapı = (x + g + 0.15, y + h + 0.15): kamp ateşi 2×2, çadır 1×1
  assert.ok(Math.abs(kamp.x - (a[0] + 2.15)) < 1e-9 && Math.abs(kamp.z - (a[1] + 2.15)) < 1e-9);
  assert.ok(Math.abs(cadir.x - (b[0] + 1.15)) < 1e-9 && Math.abs(cadir.z - (b[1] + 1.15)) < 1e-9);
  assert.equal(kapilar.at(-1).birikim, kapilar.reduce((t, x) => t + x.w, 0));
});

test('S7c noktaOrtulu: sprite önündeki nokta görünür, arkasındaki (ekranda üst üste) örtülü', async () => {
  const THREE = await import('three');
  const { noktaOrtulu } = await import('../src/render/koy.js');
  const N = new THREE.Vector3(1, 1, 1).normalize(), R = new THREE.Vector3(1, 0, -1).normalize(), U = new THREE.Vector3(-1, 2, -1).normalize();
  // 2x2 bina, merkez (10, 0, 10); sprite kameraya 0.9g kaydırılmış
  const w = new THREE.Vector3(10, 0, 10).addScaledVector(N, 1.8);
  const e = { sx: w.dot(R), sy: w.dot(U), dz: w.dot(N), W: 3, H: 3, taban: 0.15, g: 2 };
  assert.equal(noktaOrtulu(12.5, 12.5, [e]), false); // ön köşenin önü
  assert.equal(noktaOrtulu(8.2, 8.2, [e]), true); // binanın arkası (ekranda sprite'ın içinde)
  assert.equal(noktaOrtulu(20, 2, [e]), false); // ekranda uzak
});
