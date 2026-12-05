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

// ---------- S9a yoğun köyde yaya dağılımı ----------
const yogunKoy = async () => {
  const THREE = await import('three');
  const { bitKodla, kesifBayt } = await import('../src/world/kesif.js');
  const { spriteTestAyarla } = await import('../src/render/sprite.js');
  const { binaModeli } = await import('../src/render/binalar.js');
  const { BINALAR } = await import('../src/data/binalar.js');
  const doku = (width, height) => { const t = new THREE.Texture(); t.image = { width, height }; return t; };
  spriteTestAyarla('kulube', doku(597, 390)); spriteTestAyarla('ocak_meydani', doku(435, 288)); // gerçek WebP boyutları
  const d0 = yeniOyun(7), n = d0.harita.boyut;
  const degisim = {};
  for (let z = 22; z < 44; z++) for (let x = 22; x < 44; x++) degisim[z * n + x] = 'c';
  const binalar = [{ id: 'ocak_meydani', uid: 'm', x: 31, y: 31 }];
  let u = 0;
  for (let z = 26; z < 40; z += 2) for (let x = 26; x < 40; x += 2) if (!(x >= 30 && x <= 32 && z >= 30 && z <= 32)) binalar.push({ id: 'kulube', uid: `k${u++}`, x, y: z });
  for (let x = 26; x < 40; x++) if (x % 2) degisim[35 * n + x] = 'y'; // yol: z = 35 sırasındaki bina araları
  for (let z = 26; z < 40; z++) degisim[z * n + 33] = 'y'; // yol: x = 33 sütunu
  const SU = [27, 29]; degisim[SU[1] * n + SU[0]] = 's'; // köy içinde bir su karosu
  const d = { ...d0, cag: 'tasdevri', binalar, harita: { ...d0.harita, degisim, kesif: bitKodla(new Uint8Array(kesifBayt(n)).fill(255)) } };
  const modeller = binalar.map((b) => {
    const [g, h] = BINALAR.find((x) => x.id === b.id).boyut;
    const model = binaModeli({ ...b, seviye: 1 }, {});
    model.position.set(b.x + g / 2, 0, b.y + h / 2);
    model.updateMatrixWorld(true);
    return { b, model };
  });
  return { d, modeller, SU };
};

test('S9a yayaAgi: yoğun köyde (10+ sprite) düğümler ve ağırlık çoğunlukla köy içinde; suda düğüm yok', async (t) => {
  const { spriteEngelleri, yayaAgi, koyKutusu, kutuDisinda, YAYA_AG } = await import('../src/render/koy.js');
  const { d, modeller, SU } = await yogunKoy();
  const eng = spriteEngelleri(modeller);
  assert.ok(eng.length >= 10, `sprite engeli ${eng.length}`);
  const ag = yayaAgi(d, eng), kutu = koyKutusu(d);
  assert.ok(ag.length >= 20, `düğüm ${ag.length}`);
  const ic = ag.filter((x) => !kutuDisinda(x.x, x.z, kutu));
  const wTop = ag.reduce((s, x) => s + x.w, 0), wIc = ic.reduce((s, x) => s + x.w, 0);
  const oranN = ic.length / ag.length, oranW = wIc / wTop;
  t.diagnostic(`S9a ölçüm: engel ${eng.length}, düğüm ${ag.length}, iç ${ic.length} (%${Math.round(oranN * 100)}), iç ağırlık %${Math.round(oranW * 100)}, yol ${ag.filter((x) => x.tur === 'yol').length}, aralık ${ag.filter((x) => x.tur === 'aralik').length}, bağlı ${ag.filter((x) => x.komsu.length).length}`);
  assert.ok(oranN >= 0.5, `iç düğüm oranı ${oranN}`);
  assert.ok(oranW >= 0.6, `iç ağırlık oranı ${oranW}`);
  assert.ok(ag.some((x) => x.tur === 'yol') && ag.some((x) => x.tur === 'aralik'), 'yol ve bina arası düğümleri var');
  assert.ok(!ag.some((x) => Math.floor(x.x) === SU[0] && Math.floor(x.z) === SU[1]), 'su karosunda düğüm yok');
  for (const x of ag) if (kutuDisinda(x.x, x.z, kutu, YAYA_AG.disPay)) assert.ok(x.w <= YAYA_AG.disTavan + 1e-9);
  assert.ok(ag.filter((x) => x.komsu.length).length / ag.length >= 0.8, 'düğümlerin çoğu bağlı');
});

test('S9a dugumAgirligi/komsuSec: merkezden uzaklaştıkça azalır, dışarıda tavan; yoğun düğüm cezalı', async () => {
  const { dugumAgirligi, komsuSec, etkinAgirlik, YAYA_AG } = await import('../src/render/koy.js');
  const k = { x0: 10, z0: 10, x1: 20, z1: 20 };
  const m = dugumAgirligi(15, 15, k, 1), kenar = dugumAgirligi(19.5, 19.5, k, 1), dis = dugumAgirligi(23, 15, k, 4);
  assert.equal(m, 1);
  assert.ok(kenar < m && kenar > 0.3);
  assert.ok(dis <= YAYA_AG.disTavan);
  assert.ok(dugumAgirligi(20.9, 15, k, 1) > YAYA_AG.disTavan, '1 karo pay içinde tavan yok');
  const ag = [{ w: 1, komsu: [1, 2] }, { w: 1, komsu: [0] }, { w: 1, komsu: [0] }];
  const say = [0, 6, 0];
  assert.ok(etkinAgirlik(ag, 1, say) < etkinAgirlik(ag, 2, say));
  let s1 = 0;
  for (let i = 0; i < 100; i++) if (komsuSec(ag, 0, (i + 0.5) / 100, -1, say) === 1) s1++;
  assert.ok(s1 < 40, `cezalı düğüm ${s1}/100`);
});
