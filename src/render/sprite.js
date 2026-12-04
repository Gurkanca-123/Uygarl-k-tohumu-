// Bina SPRITE'ları (el boyaması referanstan kesilmiş şeffaf PNG). 3D harita/kamera aynen; yalnız tamam/hasarlı/kapalı
// binalar sprite ile çizilir (binalar.js binaModeli). Dosya: public/sprites/<cag>/<id>.png. Yoksa eski modele düşülür.
import * as THREE from 'three';

// genislik: ayak izinin ekran genişliğine (g·√2) göre çarpan; taban: Sprite.center.y (kaide elipsi merkezi)
export const SPRITE_LISTE = {
  kulube: { cag: 'tasdevri', genislik: 1.4, taban: 0.15 },
  tas_ocagi: { cag: 'tasdevri', genislik: 0.95, taban: 0.13 },
  ocak_meydani: { cag: 'tasdevri', genislik: 0.72, taban: 0.2 },
};

const dokular = new Map();    // id → Texture | null (yüklenemedi)
const bekleyen = new Map();   // id → Promise
export const SPRITE_PARLAKLIK = 1.15;
const malzemeler = new Map(); // `${id}|${renk}` → SpriteMaterial (paylaşılır)
const dinleyiciler = new Set();
let uyarildi = false;

let acik = null;
export function spriteAcik() {
  if (acik !== null) return acik;
  acik = true; // varsayılan AÇIK; `?sprite=0` ya da localStorage ut_sprite=0 kapatır
  try {
    const q = globalThis.location?.search || '';
    if (/[?&]sprite=1\b/.test(q)) acik = true;
    else if (/[?&]sprite=0\b/.test(q) || globalThis.localStorage?.getItem('ut_sprite') === '0') acik = false;
  } catch { acik = true; }
  return acik;
}

// Eşzamanlı: yüklenmemiş / yüklenemeyen / listede olmayan → null.
export const spriteDoku = (id) => dokular.get(id) ?? null;

// Test yardımcısı: önbelleğe doku enjekte eder (undefined → kaldırır).
export function spriteTestAyarla(id, doku) {
  for (const k of [...malzemeler.keys()]) if (k.startsWith(`${id}|`)) { malzemeler.get(k).dispose(); malzemeler.delete(k); }
  if (doku === undefined) dokular.delete(id); else dokular.set(id, doku);
}

export function spriteDinle(fn) { dinleyiciler.add(fn); return () => dinleyiciler.delete(fn); }

export function spriteYukle(id) {
  const bilgi = SPRITE_LISTE[id];
  if (!bilgi) return Promise.resolve(null);
  if (dokular.has(id)) return Promise.resolve(dokular.get(id));
  if (bekleyen.has(id)) return bekleyen.get(id);
  const p = (async () => {
    let d = null;
    try {
      const url = new URL(`sprites/${bilgi.cag}/${id}.png`, globalThis.document?.baseURI).href;
      d = await new THREE.TextureLoader().loadAsync(url);
      d.colorSpace = THREE.SRGBColorSpace;
      d.generateMipmaps = true;
      d.minFilter = THREE.LinearMipmapLinearFilter;
      d.anisotropy = 4;
      d.needsUpdate = true;
    } catch (e) {
      d = null;
      if (!uyarildi) { uyarildi = true; console.warn(`Sprite yüklenemedi (${id}); eski modele düşülüyor.`, e?.message || e); }
    }
    dokular.set(id, d);
    bekleyen.delete(id);
    if (d) for (const fn of dinleyiciler) fn(id);
    return d;
  })();
  bekleyen.set(id, p);
  return p;
}

export function spriteOnyukle(cag) {
  return Promise.all(Object.keys(SPRITE_LISTE).filter((id) => SPRITE_LISTE[id].cag === cag).map((id) => spriteYukle(id)));
}

// Paylaşılan malzeme (bina başına yeni malzeme yok → modeliTemizle'de atılması gerekmez).
export function spriteMalzeme(id, doku, renk = 0xffffff) {
  const k = `${id}|${renk}`;
  let m = malzemeler.get(k);
  if (!m || m.map !== doku) {
    m?.dispose();
    m = new THREE.SpriteMaterial({ map: doku, alphaTest: 0.5, depthWrite: true, toneMapped: false, color: renk });
    m.color.multiplyScalar(SPRITE_PARLAKLIK); // son geçişin serin gölge tonu el boyamasını karartıyor; hafif telafi
    malzemeler.set(k, m);
  }
  return m;
}
