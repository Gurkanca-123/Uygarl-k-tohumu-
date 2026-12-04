// Sprite kapalı (localStorage ut_sprite=0): doku olsa da eski model. spriteAcik süreç başına önbelleklendiği için ayrı dosya.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const hic = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : hic), apply: () => hic, set: () => true });
globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => hic }) }; // atlas tuvali için sahte DOM
globalThis.localStorage ={ getItem: (k) => (k === 'ut_sprite' ? '0' : null), setItem() {}, removeItem() {} };
const { spriteAcik, spriteTestAyarla } = await import('../src/render/sprite.js');
const { binaModeli } = await import('../src/render/binalar.js');

test('sprite kapalı: önbellekte doku olsa da Sprite kullanılmaz', () => {
  assert.equal(spriteAcik(), false);
  const d = new THREE.Texture(); d.image = { width: 100, height: 100 };
  spriteTestAyarla('kulube', d);
  const m = binaModeli({ id: 'kulube', uid: 1, x: 2, y: 2, seviye: 1 }, {});
  let var_ = false; m.traverse((o) => { if (o.isSprite) var_ = true; });
  assert.equal(var_, false);
  assert.ok(!m.userData.sprite);
});
