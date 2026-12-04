// GLB kapalı (localStorage ut_glb=0): modelVerisi GLB'yi kullanmaz. glbAcik süreç başına önbelleklendiği için ayrı dosya.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

globalThis.localStorage = { getItem: (k) => (k === 'ut_glb' ? '0' : null), setItem() {}, removeItem() {} };
const { glbAcik, glbTestAyarla, parcalariCikar } = await import('../src/render/glb.js');
const { modelVerisi } = await import('../src/render/binalar.js');

test('glb kapalı: önbellekte model olsa da mimari motor kullanılır', () => {
  assert.equal(glbAcik(), false);
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.8), new THREE.MeshStandardMaterial({ name: 'kerpic' })));
  glbTestAyarla('kulube', parcalariCikar(s));
  assert.equal(modelVerisi('kulube', 1, '', 0, true).glb, false);
});
