// S8b: sprite kapalıyken (?sprite=0 / ut_sprite=0) inşaat 3D taslak yolunda kalır. spriteAcik süreç başına önbellekli → ayrı dosya.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const hic = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : hic), apply: () => hic, set: () => true });
globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => hic }) };
globalThis.location = { search: '?sprite=0' };
const { spriteAcik, spriteTestAyarla } = await import('../src/render/sprite.js');
const { insaatTestAyarla } = await import('../src/render/insaat.js');
const { binaModeli } = await import('../src/render/binalar.js');

test('sprite=0: dokular hazır olsa da inşaat aşamaları 3D taslak', () => {
  assert.equal(spriteAcik(), false);
  const d = () => { const t = new THREE.Texture(); t.image = { width: 100, height: 100 }; return t; };
  spriteTestAyarla('kulube', d());
  insaatTestAyarla('temel', d());
  insaatTestAyarla('iskele', d());
  for (const insa of [0.1, 0.3, 0.6, 0.9]) {
    const m = binaModeli({ id: 'kulube', uid: 'b1', x: 2, y: 2, seviye: 1 }, { insa });
    let s = false; m.traverse((o) => { if (o.isSprite) s = true; });
    assert.equal(s, false);
    assert.ok(!m.userData.sprite && !m.userData.insaat && !m.userData.insaatBekliyor);
    assert.match(m.userData.durum, /^i[0-3]$/);
  }
});
