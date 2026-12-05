// S8a: gün döngüsü (akşam/gece evresi, URL sabitleri), son işlem gunTonu, sprite pencere ışığı fragmanı
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';

const hic = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : hic), apply: () => hic, set: () => true });
globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => hic }) }; // atlas tuvali için sahte DOM
const { gunEvresi, gunParametresi, isikGucu, GUN_PERIYOT } = await import('../src/render/gun_dongusu.js');
const { sonIslemKaynagi } = await import('../src/render/stil.js');
const { spriteMalzeme, spriteTestAyarla, SPRITE_ISIK_U, SPRITE_LISTE } = await import('../src/render/sprite.js');
const { SPRITE_ISIK } = await import('../src/render/sprite_isik.js');

const P = GUN_PERIYOT;

test('gunEvresi: t=0 gündüz, 0.8·periyot tam gece, akşamda 0<gece<1, şafakta gece söner, döngü sürekli', () => {
  assert.equal(P, 420);
  assert.deepEqual(gunEvresi(0), { aksam: 0, gece: 0 });
  assert.deepEqual(gunEvresi(0.5 * P), { aksam: 0, gece: 0 });
  assert.equal(gunEvresi(0.8 * P).gece, 1);
  for (const f of [0.64, 0.68, 0.72]) {
    const e = gunEvresi(f * P);
    assert.ok(e.gece > 0 && e.gece < 1, `f=${f}`);
    assert.ok(e.aksam > 0 && e.aksam <= 1, `f=${f}`);
  }
  assert.ok(gunEvresi(0.68 * P).aksam > 0.95); // akşam tepesi
  const s = gunEvresi(0.94 * P);
  assert.ok(s.gece > 0 && s.gece < 1 && s.aksam > 0 && s.aksam <= 0.35);
  assert.ok(gunEvresi(1.3 * P).gece === 0 && gunEvresi(-0.2 * P).gece === 1); // periyodik (negatif dahil)
  assert.deepEqual(gunEvresi(10, 100), gunEvresi(110, 100));
  // sürekli: küçük adımda büyük sıçrama yok
  let onceki = gunEvresi(0);
  for (let t = 0.5; t <= P; t += 0.5) {
    const e = gunEvresi(t);
    assert.ok(Math.abs(e.gece - onceki.gece) < 0.05 && Math.abs(e.aksam - onceki.aksam) < 0.05, `t=${t}`);
    onceki = e;
  }
  assert.equal(isikGucu({ aksam: 1, gece: 0 }), 0.7); // S9a: 0.45 → 0.7
  assert.ok(Math.abs(isikGucu({ aksam: 0.5, gece: 0.2 }) - 0.55) < 1e-9);
  assert.equal(isikGucu({ aksam: 1, gece: 1 }), 1);
});

test('gunParametresi: ?saat sabitler, ?gece=0 hep gündüz, geçersiz → döngü (null)', () => {
  assert.equal(gunParametresi(''), null);
  assert.equal(gunParametresi('?saat=oglen'), null);
  assert.equal(gunParametresi('?gece=1'), null);
  assert.deepEqual(gunParametresi('?saat=gece'), { aksam: 0, gece: 1 });
  assert.deepEqual(gunParametresi('?stil=bd&saat=gun'), { aksam: 0, gece: 0 });
  const a = gunParametresi('?saat=aksam');
  assert.ok(a.aksam === 1 && a.gece > 0 && a.gece < 1);
  assert.deepEqual(gunParametresi('?gece=0'), { aksam: 0, gece: 0 });
});

test('son işlem: her kipte uAksam/uGece tanımlı, gunTonu sicak çıktısına uygulanır', () => {
  for (const kip of ['a', 'b', 'c', 'd', 'bd']) {
    const k = sonIslemKaynagi(kip);
    assert.match(k, /uniform float uAksam; uniform float uGece;/, kip);
    assert.match(k, /srgb\(gunTonu\(sicak\(clamp\(d, 0\.0, 1\.0\)\)\)\)/, kip);
  }
});

test('sprite ışık maskesi: 18 kimlik, dosyalar var, hepsi SPRITE_LISTE içinde', () => {
  assert.equal(SPRITE_ISIK.size, 18);
  for (const id of SPRITE_ISIK) {
    assert.ok(SPRITE_LISTE[id], id);
    assert.ok(fs.existsSync(new URL(`../public/sprites/${SPRITE_LISTE[id].cag}/${id}_isik.webp`, import.meta.url)), id);
  }
});

const sahteDoku = () => { const d = new THREE.Texture(); d.image = { width: 200, height: 300 }; return d; };
const derle = (m) => {
  const sh = { uniforms: {}, vertexShader: THREE.ShaderLib.sprite.vertexShader, fragmentShader: THREE.ShaderLib.sprite.fragmentShader };
  m.onBeforeCompile(sh);
  return sh;
};

test('spriteMalzeme: maskeli kimlikte fragment uIsik içerir (derinlik eğimi korunur); maskesizde fragment değişmez', () => {
  const maske = sahteDoku();
  const dHan = sahteDoku();
  spriteTestAyarla('han', dHan, maske);
  const m = spriteMalzeme('han', dHan);
  const sh = derle(m);
  assert.match(sh.fragmentShader, /uniform float uIsik;/);
  assert.match(sh.fragmentShader, /texture2D\(uIsikMaske, vMapUv\)\.r \* uIsik \* titre/);
  assert.ok(sh.fragmentShader.indexOf('uIsikMaske, vMapUv') > sh.fragmentShader.indexOf('#include <alphatest_fragment>'));
  assert.match(sh.vertexShader, /uniform float uDerinG;/);
  assert.equal(sh.uniforms.uIsik, SPRITE_ISIK_U.uIsik); // paylaşılan
  assert.equal(sh.uniforms.uIsikMaske.value, maske);
  assert.equal(m.customProgramCacheKey(), 'spriteDerin|isik');

  spriteTestAyarla('kulube', sahteDoku());
  const k = spriteMalzeme('kulube', sahteDoku());
  const sk = derle(k);
  assert.equal(sk.fragmentShader, THREE.ShaderLib.sprite.fragmentShader);
  assert.doesNotMatch(sk.fragmentShader, /uIsik/);
  assert.match(sk.vertexShader, /uniform float uDerinG;/);
  assert.equal(k.customProgramCacheKey(), 'spriteDerin');

  // S9a: faz bina başına — vertex shader modelMatrix[3].xz'den türetir, varying ile fragment'e; faz uniform'u yok
  assert.match(sh.vertexShader, /varying float vIsikFaz;/);
  assert.match(sh.vertexShader, /fract\(modelMatrix\[3\]\.xz \*/);
  assert.match(sh.vertexShader, /vIsikFaz = fract\(/);
  assert.match(sh.fragmentShader, /varying float vIsikFaz;/);
  assert.match(sh.fragmentShader, /sin\(uZaman \* 7\.3 \+ vIsikFaz\)/);
  assert.doesNotMatch(sh.fragmentShader, /uIsikFaz/);
  assert.equal(sh.uniforms.uIsikFaz, undefined);
  assert.ok(sh.vertexShader.indexOf('vIsikFaz = ') > sh.vertexShader.indexOf('void main'), 'faz main içinde hesaplanır');
  assert.doesNotMatch(sk.vertexShader, /vIsikFaz/); // maskesizde vertex de yalın

  // S9a: hasarlı/kapalı (renk ≠ beyaz) malzemede ışık yok; beyaz malzeme etkilenmez, önbellek renk başına ayrı
  for (const renk of [0x8c8070, 0xb8b8bc]) {
    const mr = spriteMalzeme('han', dHan, renk);
    assert.notEqual(mr, m);
    assert.equal(mr.userData.isikMaske, null);
    assert.equal(mr.customProgramCacheKey(), 'spriteDerin');
    const sr = derle(mr);
    assert.doesNotMatch(sr.fragmentShader, /uIsik/);
    assert.equal(spriteMalzeme('han', dHan, renk), mr, 'önbellekten');
  }
  assert.equal(spriteMalzeme('han', dHan), m, 'beyaz malzeme maskeli kalır');

  // maske sonradan kalkarsa malzeme yeniden kurulur (maskesiz program)
  spriteTestAyarla('han', dHan);
  const m2 = spriteMalzeme('han', dHan);
  assert.notEqual(m2, m);
  assert.equal(m2.customProgramCacheKey(), 'spriteDerin');
  spriteTestAyarla('han', undefined); spriteTestAyarla('kulube', undefined);
});
