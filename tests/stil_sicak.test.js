// S7b: sıcak renk derecelendirmesi (uSicak, ?sicak=0) + su kıyı öznitelikleri (saf yardımcılar)
import test from 'node:test';
import assert from 'node:assert/strict';

const hic = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : hic), apply: () => hic, set: () => true });
globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => hic }) }; // atlas tuvali için sahte DOM
const { sicakParametresi, SICAK_VARSAYILAN, sonIslemKaynagi } = await import('../src/render/stil.js');
const { kiyiVerisi } = await import('../src/render/harita.js');

test('uSicak: varsayılan 0,8; ?sicak=0 kapatır; sayı 0..1 kırpılır; geçersiz → varsayılan', () => {
  assert.equal(SICAK_VARSAYILAN, 0.8);
  assert.equal(sicakParametresi(''), 0.8);
  assert.equal(sicakParametresi('?stil=bd'), 0.8);
  assert.equal(sicakParametresi('?sicak=0'), 0);
  assert.equal(sicakParametresi('?stil=a&sicak=0.3'), 0.3);
  assert.equal(sicakParametresi('?sicak=5'), 1);
  assert.equal(sicakParametresi('?sicak=abc'), 0.8);
});

test('son işlem gölgelendiricisi her kipte uSicak tanımlar ve çıktıya uygular', () => {
  for (const kip of ['a', 'b', 'c', 'd', 'bd']) {
    const k = sonIslemKaynagi(kip);
    assert.match(k, /uniform float uSicak;/, kip);
    assert.match(k, /srgb\((gunTonu\()?sicak\(clamp\(d, 0\.0, 1\.0\)\)\)/, kip); // S8a: gunTonu sicak'tan sonra
  }
});

test('kiyiVerisi: kara komşu / köşe bayrakları ve kıyı uzaklığı', () => {
  // 4×1 şerit: kara su su su (sağ kenar harita dışı = sis, kara sayılmaz)
  const n = 4, karo = new Array(n * n).fill('su');
  for (let y = 0; y < n; y++) karo[y * n] = 'cimen';
  const liste = [1, 2, 3].map((x) => n + x); // y=1 satırı
  const { kiyi, kose, mesafe } = kiyiVerisi(karo, n, liste);
  assert.deepEqual([...kiyi.slice(0, 4)], [0, 1, 0, 0]); // x=1: −x kara
  assert.deepEqual([...kose.slice(0, 4)], [0, 1, 0, 1]);
  assert.deepEqual([...kiyi.slice(8, 12)], [0, 0, 0, 0]); // x=3: harita kenarı sis → kara değil
  assert.deepEqual([...mesafe], [1, 2, 3]);
});
