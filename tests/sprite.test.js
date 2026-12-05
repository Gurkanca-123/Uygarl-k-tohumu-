// Bina sprite'ları (S1): bayrak, doku enjekte edilince binaModeli Sprite döndürür; inşaat/hayalet/dokusuz durumda eski model.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
// Eski model yolu atlas tuvali ister (DOM): no-op sahte tuval
const hic = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : hic), apply: () => hic, set: () => true });
globalThis.document ??= { createElement: () => ({ width: 0, height: 0, getContext: () => hic }) };
import fs from 'node:fs';
import { spriteAcik, spriteTestAyarla, SPRITE_LISTE, SPRITE_PARLAKLIK, spriteOnyukleListesi } from '../src/render/sprite.js';
import { binaModeli, ZEMIN_Y } from '../src/render/binalar.js';
import { BINALAR } from '../src/data/binalar.js';

const g = BINALAR.find((b) => b.id === 'kulube').boyut[0];
const sahteDoku = () => { const d = new THREE.Texture(); d.image = { width: 200, height: 300 }; return d; };
const spriteBul = (grup) => { let s = null; grup.traverse((o) => { if (o.isSprite) s = o; }); return s; };
const bina = { id: 'kulube', uid: 1, x: 4, y: 4, seviye: 1 };

test('sprite: varsayılan açık; Göçebe + Taş Devri + Bronz + Antik listesi, her girişin WebP dosyası var', () => {
  assert.equal(spriteAcik(), true);
  assert.equal(Object.keys(SPRITE_LISTE).length, 52);
  for (const [id, b] of Object.entries(SPRITE_LISTE)) {
    assert.ok(BINALAR.find((x) => x.id === id && x.cag === b.cag), id);
    assert.ok(fs.existsSync(new URL(`../public/sprites/${b.cag}/${id}.webp`, import.meta.url)), id);
    assert.ok(b.genislik > 0 && b.taban > 0 && b.taban < 1, id);
  }
  for (const id of ['cit', 'nobet_citi', 'sur_parcasi']) assert.ok(!SPRITE_LISTE[id], id);
});

test('sprite: public/sprites altında PNG kalmadı; her giriş geçerli WebP (RIFF....WEBP)', () => {
  const kok = new URL('../public/sprites/', import.meta.url);
  const pngler = fs.readdirSync(kok, { recursive: true }).filter((f) => String(f).toLowerCase().endsWith('.png'));
  assert.deepEqual(pngler, []);
  for (const [id, b] of Object.entries(SPRITE_LISTE)) {
    const fd = fs.openSync(new URL(`${b.cag}/${id}.webp`, kok), 'r');
    const bas = Buffer.alloc(12);
    try { fs.readSync(fd, bas, 0, 12, 0); } finally { fs.closeSync(fd); }
    assert.equal(bas.toString('ascii', 0, 4), 'RIFF', id);
    assert.equal(bas.toString('ascii', 8, 12), 'WEBP', id);
  }
});

test('sprite: önyükleme verilen çağı ve alt çağları kapsar', () => {
  const g = spriteOnyukleListesi('gocebe');
  assert.ok(g.length === 9 && g.every((id) => SPRITE_LISTE[id].cag === 'gocebe'));
  const td = spriteOnyukleListesi('tasdevri');
  assert.ok(td.length === 18 && td.every((id) => SPRITE_LISTE[id].cag !== 'bronz'));
  const hepsi = new Set(Object.keys(SPRITE_LISTE));
  assert.deepEqual(new Set(spriteOnyukleListesi('ortacag')), hepsi);
});

test('sprite: bronz önyüklemesi bronz + taş devri + göçebe içerir; göçebe bronz içermez', () => {
  const b = spriteOnyukleListesi('bronz');
  assert.deepEqual(new Set(b), new Set(Object.keys(SPRITE_LISTE).filter((id) => !['antik', 'ortacag'].includes(SPRITE_LISTE[id].cag))));
  for (const cag of ['bronz', 'tasdevri', 'gocebe']) assert.ok(b.some((id) => SPRITE_LISTE[id].cag === cag), cag);
  assert.ok(!spriteOnyukleListesi('gocebe').some((id) => SPRITE_LISTE[id].cag === 'bronz'));
});

test('sprite: antik önyüklemesi antik + bronz + taş devri + göçebe içerir; bronz antik içermez', () => {
  const a = spriteOnyukleListesi('antik');
  for (const cag of ['antik', 'bronz', 'tasdevri', 'gocebe']) assert.ok(a.some((id) => SPRITE_LISTE[id].cag === cag), cag);
  assert.ok(!spriteOnyukleListesi('bronz').some((id) => SPRITE_LISTE[id].cag === 'antik'));
});

test('sprite: ortaçağ önyüklemesi ortaçağ + antik içerir; antik ortaçağ içermez', () => {
  const o = spriteOnyukleListesi('ortacag');
  for (const cag of ['ortacag', 'antik']) assert.ok(o.some((id) => SPRITE_LISTE[id].cag === cag), cag);
  assert.ok(!spriteOnyukleListesi('antik').some((id) => SPRITE_LISTE[id].cag === 'ortacag'));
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
  assert.equal(m.userData.duman.length, 1); // kulübe bacası (S7a)
  assert.deepEqual([m.userData.ates, m.userData.pervane], [[], null]);
  const ton = (x) => new THREE.Color(x).multiplyScalar(SPRITE_PARLAKLIK);
  assert.ok(s.material.color.equals(ton(0xffffff)));
  // yumuşak alfa: kaide solması görünür, three saydam sıralaması (renderOrder elle verilmez)
  assert.deepEqual([s.material.transparent, s.material.alphaTest, s.material.depthWrite], [true, 0.3, true]);
  assert.equal(s.renderOrder, 0);
  const h = spriteBul(binaModeli(bina, { hasarli: true }));
  assert.ok(h.material.color.equals(ton(0x8c8070)));
  const kp = spriteBul(binaModeli(bina, { kapali: true }));
  assert.ok(kp.material.color.equals(ton(0xb8b8bc)));
});

test('sprite dumanı (S7a): duman verilen girişlerde tamam → baca dumanı, hasarlı → az is, kapalı → yok', () => {
  const dumanli = Object.entries(SPRITE_LISTE).filter(([, b]) => b.duman);
  assert.equal(dumanli.length, 12); // S9: yeni sehir_meydani bacasız
  for (const [id, bilgi] of dumanli) {
    spriteTestAyarla(id, sahteDoku());
    const b = { id, uid: 1, x: 4, y: 4, seviye: 1 };
    const tamam = binaModeli(b, {}).userData.duman;
    assert.equal(tamam.length, bilgi.duman.length, id);
    for (const e of tamam) {
      assert.equal(e.length, 4, id); // tip yok = baca dumanı
      assert.ok(e.every(Number.isFinite) && e[1] > ZEMIN_Y, id);
    }
    const h = binaModeli(b, { hasarli: true }).userData.duman;
    assert.ok(h.length === 1 && h[0][4] === 'is', id);
    assert.deepEqual(binaModeli(b, { kapali: true }).userData.duman, [], id);
    spriteTestAyarla(id, undefined);
  }
});

test('sprite dumanı: görüntü noktası ekran düzleminde (u=0.5 → sprite ekseni, v yukarı → y artar)', () => {
  spriteTestAyarla('kamp_atesi', sahteDoku());
  const m = binaModeli({ id: 'kamp_atesi', uid: 1, x: 4, y: 4, seviye: 1 }, {});
  const s = spriteBul(m), [x, y, z] = m.userData.duman[0];
  // u = 0.5 → sağ bileşen sıfır: (x − sx) = (z − sz)
  assert.ok(Math.abs((x - s.position.x) - (z - s.position.z)) < 1e-9);
  const { taban } = SPRITE_LISTE.kamp_atesi, H = s.scale.y;
  const beklenen = (1 - 0.2 - taban) * H * (2 / Math.sqrt(6)) + 0.3 / Math.sqrt(3); // + kameraya 0.3 kaydırma
  assert.ok(Math.abs(y - s.position.y - beklenen) < 1e-9);
  spriteTestAyarla('kamp_atesi', undefined);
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

test('S7c sprite derinlik eğimi: malzeme gölgelendiricisi uv.y ile geri itilir (g katı)', async () => {
  const THREE = await import('three');
  const { spriteDerinlikEgimi, SPRITE_DERIN } = await import('../src/render/sprite.js');
  const m = new THREE.SpriteMaterial();
  spriteDerinlikEgimi(m, 3);
  const sh = { uniforms: {}, vertexShader: 'void main(){ vec4 mvPosition; gl_Position = projectionMatrix * mvPosition; }' };
  m.onBeforeCompile(sh);
  assert.equal(sh.uniforms.uDerinG.value, 3);
  assert.match(sh.vertexShader, /mvPosition\.z -= mix\(0\.280, 0\.900, uv\.y\) \* uDerinG/);
  assert.ok(SPRITE_DERIN.alt < SPRITE_DERIN.ust);
});
