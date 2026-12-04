// Bina sprite'ları (S1): bayrak, doku enjekte edilince binaModeli Sprite döndürür; inşaat/hayalet/dokusuz durumda eski model.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
// Eski model yolu atlas tuvali ister (DOM): no-op sahte tuval
const hic = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : hic), apply: () => hic, set: () => true });
globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => hic }) };
import { spriteAcik, spriteTestAyarla, SPRITE_LISTE, SPRITE_PARLAKLIK } from '../src/render/sprite.js';
import { binaModeli, ZEMIN_Y } from '../src/render/binalar.js';
import { BINALAR } from '../src/data/binalar.js';

const g = BINALAR.find((b) => b.id === 'kulube').boyut[0];
const sahteDoku = () => { const d = new THREE.Texture(); d.image = { width: 200, height: 300 }; return d; };
const spriteBul = (grup) => { let s = null; grup.traverse((o) => { if (o.isSprite) s = o; }); return s; };
const bina = { id: 'kulube', uid: 1, x: 4, y: 4, seviye: 1 };

test('sprite: varsayılan açık, pilot listesi Taş Devri', () => {
  assert.equal(spriteAcik(), true);
  assert.deepEqual(Object.keys(SPRITE_LISTE), ['kulube', 'tas_ocagi', 'ocak_meydani']);
});

test('sprite: doku yokken eski model', () => {
  spriteTestAyarla('kulube', undefined);
  const m = binaModeli(bina, {});
  assert.equal(spriteBul(m), null);
  assert.ok(!m.userData.sprite);
});

test('sprite: doku varken tamam/hasarlı/kapalı durumda Sprite grubu', () => {
  spriteTestAyarla('kulube', sahteDoku());
  const m = binaModeli(bina, {});
  const s = spriteBul(m);
  assert.ok(s);
  const { genislik, taban } = SPRITE_LISTE.kulube;
  const W = g * Math.SQRT2 * genislik;
  assert.ok(Math.abs(s.scale.x - W) < 1e-9);
  assert.ok(Math.abs(s.scale.y - W * 1.5) < 1e-9);
  assert.deepEqual([s.center.x, s.center.y], [0.5, taban]);
  const k = g * 0.9 / Math.sqrt(3);
  assert.ok(Math.abs(s.position.x - k) < 1e-9 && Math.abs(s.position.y - (ZEMIN_Y + k)) < 1e-9 && Math.abs(s.position.z - k) < 1e-9);
  assert.equal(s.castShadow, false);
  assert.equal(m.userData.sprite, true);
  assert.equal(m.userData.g, g);
  assert.ok(Math.abs(m.userData.tepe - (ZEMIN_Y + W * 1.5 * (1 - taban) * 0.82)) < 1e-9);
  assert.deepEqual([m.userData.duman, m.userData.ates, m.userData.pervane], [[], [], null]);
  const ton = (x) => new THREE.Color(x).multiplyScalar(SPRITE_PARLAKLIK);
  assert.ok(s.material.color.equals(ton(0xffffff)));
  const h = spriteBul(binaModeli(bina, { hasarli: true }));
  assert.ok(h.material.color.equals(ton(0x8c8070)));
  const kp = spriteBul(binaModeli(bina, { kapali: true }));
  assert.ok(kp.material.color.equals(ton(0xb8b8bc)));
});

test('sprite: inşaat, iş ve hayalet durumunda sprite yok', () => {
  spriteTestAyarla('kulube', sahteDoku());
  assert.equal(spriteBul(binaModeli(bina, { insa: 0.5 })), null);
  assert.equal(spriteBul(binaModeli(bina, { isi: 'onar' })), null);
  const hy = binaModeli(bina, {}, { hayalet: 0x66ff66 });
  assert.equal(spriteBul(hy), null);
  assert.ok(!hy.userData.sprite);
  spriteTestAyarla('kulube', undefined);
});
