// GLB yükleyici (V1): parça çıkarma, modelVerisi'nde GLB önceliği ve mimari motora düşüş. Ağ yok (sahte sahne).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { parcalariCikar, glbParcalar, glbTestAyarla, glbAcik, GLB_LISTE } from '../src/render/glb.js';
import { modelVerisi, glbGecersiz, ZEMIN_Y } from '../src/render/binalar.js';

const ucgen = (g) => (g ? g.getAttribute('position').count / 3 : 0);

function sahteSahne() {
  const s = new THREE.Scene();
  const govde = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.8), new THREE.MeshStandardMaterial({ name: 'kerpic.duvar', color: 0xaa8855 }));
  govde.position.set(0, 0.25, 0);
  const cati = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.4, 4), new THREE.MeshStandardMaterial({ name: 'saman', color: 0xccbb77 }));
  cati.position.set(0.1, 0.7, 0); cati.scale.set(2, 1, 1);
  const pencere = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.1), new THREE.MeshStandardMaterial({ name: 'duz.isil', color: 0xffcc66 }));
  pencere.position.set(0, 0.3, 0.41);
  const garip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), new THREE.MeshStandardMaterial({ name: 'bilinmeyen.3' }));
  garip.position.y = 0.05;
  const kap = new THREE.Group(); kap.position.set(0.2, 0, 0); // ebeveyn dönüşümü de pişirilmeli
  const duman = new THREE.Object3D(); duman.name = 'duman_baca'; duman.position.set(0, 0.9, 0); duman.scale.setScalar(0.5);
  const ates = new THREE.Object3D(); ates.name = 'ates'; ates.position.set(0.1, 0.05, 0.3);
  kap.add(duman);
  s.add(govde, cati, pencere, garip, kap, ates);
  return s;
}

test('glb: varsayılan açık, pilot listesi Taş Devri', () => {
  assert.equal(glbAcik(), true);
  assert.deepEqual(Object.values(GLB_LISTE), ['tasdevri', 'tasdevri', 'tasdevri']);
});

test('glb: parça çıkarma (doku/renk/isil/duman/ates, dönüşüm pişirme)', () => {
  const r = parcalariCikar(sahteSahne());
  assert.equal(r.parcalar.length, 4);
  const [govde, cati, pencere, garip] = r.parcalar;
  assert.deepEqual([govde.doku, govde.renk, govde.isil], ['kerpic', 0xaa8855, false]);
  assert.deepEqual([cati.doku, cati.isil], ['saman', false]);
  assert.deepEqual([pencere.doku, pencere.isil], ['duz', true]);
  assert.equal(garip.doku, 'duz');
  govde.geo.computeBoundingBox();
  assert.ok(Math.abs(govde.geo.boundingBox.min.y) < 1e-6 && Math.abs(govde.geo.boundingBox.max.y - 0.5) < 1e-6);
  cati.geo.computeBoundingBox();
  assert.ok(Math.abs(cati.geo.boundingBox.max.x - (0.1 + 2 * 0.6)) < 1e-4, 'ölçek + konum pişirilmeli');
  assert.equal(r.duman.length, 1);
  const [dx, dy, dz, ds, tip] = r.duman[0];
  assert.deepEqual([+dx.toFixed(4), +dy.toFixed(4), dz, ds, tip], [0.2, 0.9, 0, 0.5, 'is']);
  assert.deepEqual(r.ates[0].map((n) => +n.toFixed(4)), [0.1, 0.05, 0.3, 1]);
  assert.equal(parcalariCikar(new THREE.Scene()), null);
});

test('glb: modelVerisi GLB varken parçaları kullanır, yokken mimari motora düşer', () => {
  const mimari = modelVerisi('kulube', 1, '', 0, true);
  assert.equal(mimari.glb, false);
  glbTestAyarla('kulube', parcalariCikar(sahteSahne()));
  assert.ok(glbParcalar('kulube'));
  const v = modelVerisi('kulube', 1, '', 2, true, 1); // varyant/lod yok sayılır
  assert.equal(v.glb, true);
  assert.notEqual(v.ana, mimari.ana);
  assert.ok(ucgen(v.isil) >= 2, 'ışıklı pencere ayrı geometride');
  assert.ok(v.ana.getAttribute('uv') && v.ana.getAttribute('aHucre') && v.ana.getAttribute('color'));
  assert.ok(Math.abs(v.ana.boundingBox.min.y - ZEMIN_Y) < 0.05, 'taban ZEMIN_Y');
  assert.equal(v.duman.length, 1);
  assert.ok(v.duman[0][1] > ZEMIN_Y + 0.9, 'duman ZEMIN_Y kadar kaydırılıp ölçeklenir');
  assert.equal(v.ates.length, 1);
  assert.equal(modelVerisi('kulube', 1, '', 0, true), v, 'tek varyant: aynı önbellek girdisi');
  // inşaat ve hasar akışı Kurucu üzerinden çalışır
  const insa = modelVerisi('kulube', 1, 'i0', 0, true);
  assert.equal(insa.glb, true); assert.equal(insa.duman.length, 0);
  assert.equal(modelVerisi('kulube', 1, 'h', 0, true).ates.length, 0);
  // eski motor (yeni=false) GLB'yi kullanmaz
  assert.equal(modelVerisi('kulube', 1, '', 0, false).glb, false);
  // GLB kaldırılınca mimari motora geri döner
  glbTestAyarla('kulube', undefined); glbGecersiz('kulube');
  const geri = modelVerisi('kulube', 1, '', 0, true);
  assert.equal(geri.glb, false);
  assert.equal(ucgen(geri.ana) > 0, true);
});

test('glb: GLB normalleri korunur, dünya dönüşümüyle döner ve modelVerisi pürüzsüz bırakır', () => {
  const g = new THREE.ConeGeometry(0.5, 0.6, 6); // pürüzsüz yan normalleri taşır
  const s = new THREE.Scene();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ name: 'saman' }));
  m.rotation.y = Math.PI / 2; s.add(m);
  const r = parcalariCikar(s);
  const [p] = r.parcalar;
  assert.equal(p.yumusak, true);
  const kn = g.getAttribute('normal'), n = p.geo.getAttribute('normal');
  assert.ok(n && n.count === kn.count);
  const bek = new THREE.Vector3().fromBufferAttribute(kn, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
  assert.ok(new THREE.Vector3().fromBufferAttribute(n, 0).distanceTo(bek) < 1e-5, 'normal döndürülmeli');
  // normalsiz parça → yumusak false (düz hesaplanır)
  const d = new THREE.BufferGeometry(); d.setAttribute('position', g.getAttribute('position').clone());
  const s2 = new THREE.Scene(); s2.add(new THREE.Mesh(d, new THREE.MeshStandardMaterial()));
  assert.equal(parcalariCikar(s2).parcalar[0].yumusak, false);
  // modelVerisi: yan yüz üçgeninin köşe normalleri farklı kalmalı (flat'e çevrilmemeli)
  glbTestAyarla('kulube', r); glbGecersiz('kulube');
  const an = modelVerisi('kulube', 1, '', 0, true).ana.getAttribute('normal');
  const v = (i) => new THREE.Vector3().fromBufferAttribute(an, i);
  assert.ok(v(0).distanceTo(v(1)) > 1e-3 || v(1).distanceTo(v(2)) > 1e-3, 'pürüzsüz normal korunmalı');
  glbTestAyarla('kulube', undefined); glbGecersiz('kulube');
});
