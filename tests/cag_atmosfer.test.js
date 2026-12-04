// R02: çağ atmosferi veri sözleşmesi (saf modül; three import edilmez)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CAG_ATMOSFER, atmosferAl, siddetHarmanla, ATMOSFER_KARISIM } from '../src/render/cag_atmosfer.js';

const CAGLAR = ['gocebe', 'tasdevri', 'bronz', 'antik', 'ortacag'];
const RENKLER = ['background', 'fog', 'sun', 'hemiSky', 'hemiGround'];
const SAYILAR = ['fogNear', 'fogFar', 'sunIntensity', 'sunAngle', 'hemiIntensity', 'grass', 'soil', 'saturation', 'warmth', 'contrast'];

test('beş oyun çağının her biri tanımlı ve tam alanlı', () => {
  assert.deepEqual(Object.keys(CAG_ATMOSFER).sort(), [...CAGLAR].sort());
  for (const c of CAGLAR) {
    const e = atmosferAl(c);
    assert.equal(e, CAG_ATMOSFER[c]);
    for (const k of RENKLER) assert.ok(Number.isInteger(e[k]) && e[k] >= 0 && e[k] <= 0xffffff, `${c}.${k}`);
    for (const k of SAYILAR) assert.ok(Number.isFinite(e[k]), `${c}.${k}`);
  }
});

test('bilinmeyen/boş çağ orta çağa düşer', () => {
  for (const c of [undefined, null, '', 'uzay']) assert.equal(atmosferAl(c), CAG_ATMOSFER.ortacag);
});

test('sis, şiddet, açı ve çarpanlar makul aralıkta', () => {
  for (const c of CAGLAR) {
    const e = CAG_ATMOSFER[c];
    assert.ok(e.fogNear > 0 && e.fogNear < e.fogFar && e.fogFar <= 300, `${c} sis`);
    assert.ok(e.sunIntensity > 0.5 && e.sunIntensity < 4, `${c} güneş`);
    assert.ok(e.hemiIntensity > 0.3 && e.hemiIntensity < 2, `${c} hemi`);
    assert.ok(e.sunAngle > 10 && e.sunAngle < 85, `${c} açı`);
    for (const k of ['grass', 'soil', 'saturation', 'warmth', 'contrast']) assert.ok(e[k] >= 0.7 && e[k] <= 1.3, `${c}.${k}`);
  }
});

test('çağ atmosferleri birbirinden ayrışır', () => {
  for (const k of ['background', 'fog', 'sun', 'hemiSky', 'sunAngle']) {
    assert.equal(new Set(CAGLAR.map((c) => CAG_ATMOSFER[c][k])).size, CAGLAR.length, k);
  }
  const imza = CAGLAR.map((c) => JSON.stringify(CAG_ATMOSFER[c]));
  assert.equal(new Set(imza).size, CAGLAR.length);
});

test('şiddet harmanı: referansta mevsim korunur, çağ yönünde sonlu kayar', () => {
  const K = ATMOSFER_KARISIM;
  assert.equal(siddetHarmanla(2.6, K.gunesRef, K.gunesRef), 2.6);
  for (const c of CAGLAR) {
    const e = CAG_ATMOSFER[c];
    for (const m of [2.2, 2.9]) {
      const v = siddetHarmanla(m, e.sunIntensity, K.gunesRef);
      assert.ok(Number.isFinite(v) && v > 0 && v < 4.5, `${c} ${m}`);
      assert.equal(Math.sign(v - m), Math.sign(e.sunIntensity - K.gunesRef));
    }
  }
});
