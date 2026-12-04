// GLB bina modeli yükleyicisi (Blender pilotu). Sözleşme: docs/GLB.md.
// Yüklenen sahneden parçalar çıkarılır (dünya dönüşümü geometriye pişirilir); binalar.js modelVerisi bunları
// Kurucu.ekle üzerinden geçirir (atlas UV + renk + AO + inşaat/hasar/ölçek akışı aynen).
import * as THREE from 'three';
import { DOKU } from './dokular.js';

// Pilot listesi: id → çağ (dosya: public/models/<cag>/<id>.glb). Dosya yoksa sessizce prosedürel modele düşülür.
export const GLB_LISTE = { kulube: 'tasdevri', tas_ocagi: 'tasdevri', ocak_meydani: 'tasdevri' };

const sonuclar = new Map();   // id → { parcalar, duman, ates } | null (yüklenemedi)
const bekleyen = new Map();   // id → Promise (tekrar isteği tek fetch)
const dinleyiciler = new Set();
let uyarildi = false;

let acik = null;
export function glbAcik() {
  if (acik !== null) return acik;
  acik = true; // varsayılan AÇIK; `?glb=0` ya da localStorage ut_glb=0 kapatır
  try {
    const q = globalThis.location?.search || '';
    if (/[?&]glb=1\b/.test(q)) acik = true;
    else if (/[?&]glb=0\b/.test(q) || globalThis.localStorage?.getItem('ut_glb') === '0') acik = false;
  } catch { acik = true; }
  return acik;
}

const _v = new THREE.Vector3(), _s = new THREE.Vector3();

// Malzeme adı `<doku>` ya da `<doku>.<herhangi>`; bilinmeyen doku → 'duz'. Ad 'isil' içerirse ışıklı malzeme.
function malzemeCoz(mat) {
  const ad = (mat?.name || '').trim();
  const kok = ad.split('.')[0];
  const doku = Object.prototype.hasOwnProperty.call(DOKU, kok) ? kok : 'duz';
  const renk = mat?.color ? mat.color.getHex() : 0xffffff; // getHex: doğrusal → sRGB hex
  return { doku, renk, isil: /isil/i.test(ad) };
}

// gltf.scene (ya da herhangi bir Object3D) → { parcalar:[{geo, doku, renk, isil}], duman, ates }
export function parcalariCikar(kok) {
  kok.updateMatrixWorld(true);
  const parcalar = [], duman = [], ates = [];
  kok.traverse((o) => {
    if (o === kok) return;
    if (o.isMesh) {
      const kaynak = o.geometry;
      if (!kaynak?.getAttribute('position')) return;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', kaynak.getAttribute('position').clone());
      const nor = kaynak.getAttribute('normal');
      if (nor) geo.setAttribute('normal', nor.clone()); // Blender Shade Smooth/Flat korunur
      if (kaynak.index) geo.setIndex(kaynak.index.clone());
      geo.applyMatrix4(o.matrixWorld); // normaller de normal matrisiyle dönüşür
      const mat = Array.isArray(o.material) ? o.material[0] : o.material;
      parcalar.push({ geo, ...malzemeCoz(mat), yumusak: !!nor });
      return;
    }
    const ad = (o.name || '').toLowerCase();
    if (!ad.startsWith('duman') && !ad.startsWith('ates')) return;
    o.getWorldPosition(_v); o.getWorldScale(_s);
    if (ad.startsWith('duman')) duman.push([_v.x, _v.y, _v.z, _s.x, 'is']);
    else ates.push([_v.x, _v.y, _v.z, _s.x]);
  });
  return parcalar.length ? { parcalar, duman, ates } : null;
}

// Eşzamanlı önbellek: yüklenmemiş / yüklenemeyen → null.
export const glbParcalar = (id) => sonuclar.get(id) ?? null;

// Test yardımcısı: önbelleğe sonuç enjekte eder (sonuc undefined → kaldırır).
export function glbTestAyarla(id, sonuc) {
  if (sonuc === undefined) sonuclar.delete(id); else sonuclar.set(id, sonuc);
}

export function glbDinle(fn) { dinleyiciler.add(fn); return () => dinleyiciler.delete(fn); }

export function glbYukle(id, cag = GLB_LISTE[id]) {
  if (sonuclar.has(id)) return Promise.resolve(sonuclar.get(id));
  if (bekleyen.has(id)) return bekleyen.get(id);
  const p = (async () => {
    let r = null;
    try {
      const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
      const url = new URL(`models/${cag}/${id}.glb`, globalThis.document?.baseURI).href;
      r = parcalariCikar((await new GLTFLoader().loadAsync(url)).scene);
    } catch (e) {
      if (!uyarildi) { uyarildi = true; console.warn(`GLB modeli yüklenemedi (${id}); prosedürel modele düşülüyor.`, e?.message || e); }
    }
    sonuclar.set(id, r);
    bekleyen.delete(id);
    if (r) for (const fn of dinleyiciler) fn(id);
    return r;
  })();
  bekleyen.set(id, p);
  return p;
}

export function glbOnyukle(cag) {
  return Promise.all(Object.entries(GLB_LISTE).filter(([, c]) => c === cag).map(([id, c]) => glbYukle(id, c)));
}
