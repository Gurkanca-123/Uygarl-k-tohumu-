// S8b sprite inşaat aşamaları: aşama seçimi, 3D yedek + yerinde çevirme, bitiş tespiti, toz yayıcıları.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
// render modülleri atlas tuvali ister (DOM): no-op sahte tuval
const hic = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : hic), apply: () => hic, set: () => true });
globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => hic }) };
const { spriteTestAyarla } = await import('../src/render/sprite.js');
const { insaatTestAyarla, insaatAsamasi, INSAAT_BINA } = await import('../src/render/insaat.js');
const { binaModeli, ZEMIN_Y } = await import('../src/render/binalar.js');
const { bitenBinalar, tozYayicilari, parlamaOrnekleri, TOZ, PARLAMA } = await import('../src/render/koy.js');

const { BINALAR } = await import('../src/data/binalar.js');
const sahteDoku = (en = 200, boy = 300) => { const d = new THREE.Texture(); d.image = { width: en, height: boy }; return d; };
const spritelar = (grup) => { const s = []; grup.traverse((o) => { if (o.isSprite) s.push(o); }); return s; };
const bina = { id: 'kulube', uid: 'b1', x: 4, y: 4, seviye: 1 };
const insaIcin = { i0: 0.1, i1: 0.3, i2: 0.6, i3: 0.9 };

const kulubeDoku = sahteDoku();
spriteTestAyarla('kulube', kulubeDoku);
insaatTestAyarla('temel', sahteDoku(615, 429));
insaatTestAyarla('iskele', sahteDoku(615, 717));

test('insaatAsamasi: i0 temel · i1 temel+iskele · i2 temel+yarım bina · i3 bina; diğer kodlar null', () => {
  assert.deepEqual(insaatAsamasi('i0'), { temel: true, iskele: false, bina: null });
  assert.deepEqual(insaatAsamasi('i1'), { temel: true, iskele: true, bina: null });
  assert.equal(insaatAsamasi('i2').temel, true);
  assert.equal(insaatAsamasi('i2').bina.acilma, 0.55);
  assert.equal(insaatAsamasi('i3').temel, false);
  assert.equal(insaatAsamasi('i3').bina.acilma, 1);
  for (const k of ['', 'h', 'k', 'y']) assert.equal(insaatAsamasi(k), null);
});

test('binaModeli: inşaattaki sprite bina aşamaya göre katmanlar; userData sprite/insaat', () => {
  const bek = { i0: ['temel'], i1: ['temel', 'iskele'], i2: ['temel', 'bina'], i3: ['bina'] };
  for (const [kod, insa] of Object.entries(insaIcin)) {
    const m = binaModeli(bina, { insa });
    assert.equal(m.userData.durum, kod);
    assert.equal(m.userData.sprite, true, kod);
    assert.equal(m.userData.insaat, true, kod);
    assert.deepEqual(m.userData.duman, []);
    const s = spritelar(m);
    assert.deepEqual(s.map((x) => x.name), bek[kod], kod);
    const b = s.find((x) => x.name === 'bina');
    if (b) {
      assert.equal(b.material.userData.acilma, INSAAT_BINA[kod].acilma);
      assert.equal(b.material.map, kulubeDoku); // binanın kendi sprite'ı
      assert.notEqual(b.material.color.getHex(), 0xffffff); // taslak tonu
    }
    for (const x of s) assert.equal(typeof x.material.onBeforeCompile, 'function'); // derinlik eğimi
  }
  // aynı (id, aşama) malzemesi paylaşılır; i2 ≠ i3
  const a = spritelar(binaModeli(bina, { insa: 0.6 })).find((x) => x.name === 'bina').material;
  const b2 = spritelar(binaModeli(bina, { insa: 0.6 })).find((x) => x.name === 'bina').material;
  const c = spritelar(binaModeli(bina, { insa: 0.9 })).find((x) => x.name === 'bina').material;
  assert.equal(a, b2);
  assert.notEqual(a, c);
});

test('binaModeli: hayalet ve sprite listesinde olmayan bina inşaatta eski 3D yolda', () => {
  const h = binaModeli(bina, {}, { hayalet: 0x66ff66 });
  assert.equal(spritelar(h).length, 0);
  const cit = binaModeli({ id: 'cit', uid: 'b2', x: 1, y: 1, seviye: 1 }, { insa: 0.1 });
  assert.equal(spritelar(cit).length, 0);
  assert.ok(!cit.userData.insaat && !cit.userData.insaatBekliyor);
});

test('ortak dokular yokken 3D taslak + insaatBekliyor; yüklenince yenidenKur sprite döndürür', () => {
  insaatTestAyarla('temel', undefined);
  const m = binaModeli(bina, { insa: 0.1 });
  assert.equal(spritelar(m).length, 0);
  assert.equal(m.userData.insaatBekliyor, true);
  insaatTestAyarla('temel', sahteDoku(615, 429));
  const yeni = m.userData.yenidenKur();
  assert.equal(yeni.userData.insaat, true);
  assert.deepEqual(spritelar(yeni).map((x) => x.name), ['temel']);
});

test('bitenBinalar (S9a): yalnız i* → \'\'; k geçişi, ilk kurulum, bina sayısı/çağ değişimi yok; karede en çok 3', () => {
  assert.deepEqual(bitenBinalar(new Map(), [{ uid: 'b1', kod: '' }]), []);
  const onceki = new Map([['b1', 'i3'], ['b2', 'i1'], ['b3', ''], ['b4', 'i2'], ['b5', 'h'], ['b6', 'i0']]);
  const simdi = [{ uid: 'b1', kod: '' }, { uid: 'b2', kod: 'i2' }, { uid: 'b3', kod: '' }, { uid: 'b4', kod: 'k' }, { uid: 'b5', kod: '' }, { uid: 'b6', kod: '' }];
  assert.deepEqual(bitenBinalar(onceki, simdi), ['b1', 'b6']); // b4 'k' → parlama yok
  assert.deepEqual(bitenBinalar(onceki, simdi, { cagDegisti: true }), []);
  assert.deepEqual(bitenBinalar(onceki, [...simdi, { uid: 'b7', kod: 'i0' }]), [], 'bina sayısı değişti → tam yeniden kurulum');
  assert.deepEqual(bitenBinalar(onceki, simdi.slice(1)), []);
  const cok = Array.from({ length: 6 }, (_, i) => `c${i}`);
  assert.equal(bitenBinalar(new Map(cok.map((u) => [u, 'i3'])), cok.map((uid) => ({ uid, kod: '' }))).length, PARLAMA.enCok);
  assert.equal(PARLAMA.enCok, 3);
});

test('tozYayicilari: yalnız inşaattaki sprite binalar, bina başına TOZ.adet, tip 5, ön kenar dibinde', () => {
  const ins = binaModeli(bina, { insa: 0.3 });
  ins.position.set(5, 0, 5);
  const tam = binaModeli({ ...bina, uid: 'b9', x: 8 }, {});
  tam.position.set(9, 0, 5);
  const uc = binaModeli({ id: 'cit', uid: 'b2', x: 1, y: 1, seviye: 1 }, { insa: 0.1 });
  const out = tozYayicilari([{ b: bina, model: ins }, { b: { ...bina, uid: 'b9', x: 8 }, model: tam }, { b: { id: 'cit', uid: 'b2', x: 1, y: 1 }, model: uc }]);
  assert.equal(out.length, TOZ.adet);
  for (const e of out) {
    assert.equal(e[5], 5);
    const [gx, gz] = BINALAR.find((x) => x.id === 'kulube').boyut;
    assert.ok(e[0] >= 5 + gx / 2 || e[2] >= 5 + gz / 2, 'kameraya bakan (+x ya da +z) kenarın dibinde');
    assert.ok(Math.abs(e[6] - 1 / TOZ.omur) < 1e-9);
  }
});

test('parlamaOrnekleri: kıvılcım + halka + ışıma, hepsi aynı başlangıçta', () => {
  const o = parlamaOrnekleri(3, 4, 2, 2.5, 10);
  assert.equal(o.length, PARLAMA.kivilcim + 2);
  assert.ok(PARLAMA.kivilcim >= 10 && PARLAMA.kivilcim <= 14);
  assert.ok(o.every((e) => e[4] === 10));
  assert.deepEqual(o.slice(-2).map((e) => e[5]), [1, 2]);
  // S9a: kameraya (1,1,1) yönünde g·0.9 kaydırılmış (ortografikte ekranda yer aynı, derinlik sprite düzleminde)
  const k = (2 * PARLAMA.onKaydir) / Math.sqrt(3);
  assert.equal(PARLAMA.onKaydir, 0.9);
  for (const e of o) { assert.ok(Math.abs(e[0] - (3 + k)) < 1e-9); assert.ok(Math.abs(e[2] - (4 + k)) < 1e-9); }
  assert.ok(Math.abs(o.at(-2)[1] - (ZEMIN_Y + 0.03 + k)) < 1e-9);
});

test('S9a parlama malzemesi: derinlik testi açık, yazma kapalı (öndeki binayı örtmez)', async () => {
  const { KoyCizim } = await import('../src/render/koy.js');
  const kc = new KoyCizim(new THREE.Group());
  assert.equal(kc.parlama.material.depthTest, true);
  assert.equal(kc.parlama.material.depthWrite, false);
});
