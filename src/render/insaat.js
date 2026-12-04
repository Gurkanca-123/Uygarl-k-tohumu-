// S8b sprite inşaat aşamaları: i0 temel · i1 temel+iskele · i2 temel+yarım açılmış bina · i3 bina (taslak tonu).
// Ortak varlıklar public/sprites/ortak/insaat_{temel,iskele}.webp; ilk inşaat modelinde tembel yüklenir (binalar.js).
// Yüklenmeden önce binalar.js eski 3D taslağa düşer; koy.js yüklenince o modelleri yerinde sprite'a çevirir.
import * as THREE from 'three';
import { SPRITE_PARLAKLIK, spriteDerinlikEgimi } from './sprite.js';

// ---- ince ayar sabitleri (ekran görüntüsünde ayarlanacak) ----
// genislik: g·√2 ayak izi ekran genişliğine çarpan; taban: Sprite.center.y; en/boy: görsel piksel (yüklenmeden oran için)
// one: kameraya doğru ek kaydırma (aynı yerdeki katmanlar z-çakışmasın; büyük = önde)
export const INSAAT_VARLIK = {
  temel: { dosya: 'insaat_temel', genislik: 1.0, taban: 0.45, en: 615, boy: 429, one: 0 },
  iskele: { dosya: 'insaat_iskele', genislik: 0.8, taban: 0.2, en: 615, boy: 717, one: 0.06 },
};
export const INSAAT_BINA_ONE = 0.04;   // i2/i3 bina sprite'ının temel üstündeki ek kaydırması
export const INSAAT_YUMUSAK_PX = 3;    // açılma eşiğinin üst kenar geçişi (doku pikseli)
// acilma: görselin alttan açık kısmı (0..1); renk: çarpan; doygun: 1 = aynen, 0 = gri
export const INSAAT_BINA = {
  i2: { acilma: 0.55, renk: 0xd8c8b0, doygun: 0.72 },
  i3: { acilma: 1.0, renk: 0xeee4d4, doygun: 0.9 },
};

// Aşama seçimi (saf): hangi katmanlar çizilir.
export function insaatAsamasi(kod) {
  switch (kod) {
    case 'i0': return { temel: true, iskele: false, bina: null };
    case 'i1': return { temel: true, iskele: true, bina: null };
    case 'i2': return { temel: true, iskele: false, bina: INSAAT_BINA.i2 };
    case 'i3': return { temel: false, iskele: false, bina: INSAAT_BINA.i3 };
    default: return null;
  }
}

// ---- doku önbelleği (sprite.js spriteYukle ile aynı yükleme ayarları) ----
const dokular = new Map(); // ad → Texture | null (null = yüklenemedi)
let bekleyen = null;
export const insaatDoku = (ad) => dokular.get(ad) ?? null;
export const insaatHazir = () => !!(dokular.get('temel') && dokular.get('iskele'));
export function insaatYukle() {
  if (bekleyen) return bekleyen;
  bekleyen = Promise.all(Object.entries(INSAAT_VARLIK).map(async ([ad, v]) => {
    if (dokular.has(ad)) return dokular.get(ad);
    let d = null;
    try {
      const url = new URL(`sprites/ortak/${v.dosya}.webp`, globalThis.document?.baseURI).href;
      d = await new THREE.TextureLoader().loadAsync(url);
      d.colorSpace = THREE.SRGBColorSpace;
      d.generateMipmaps = true;
      d.minFilter = THREE.LinearMipmapLinearFilter;
      d.anisotropy = 4;
      d.needsUpdate = true;
    } catch (e) {
      d = null;
      if (globalThis.window) console.warn(`İnşaat sprite'ı yüklenemedi (${ad}); 3D taslak kalıyor.`, e?.message || e);
    }
    if (!dokular.has(ad)) dokular.set(ad, d); // bu arada (test) enjekte edilmişse ezme
    return dokular.get(ad);
  }));
  return bekleyen;
}
// Test yardımcısı: doku enjekte et (undefined → kaldır).
export function insaatTestAyarla(ad, doku) {
  for (const [k, m] of [...malzemeler]) if (k.startsWith(`${ad}|`)) { m.dispose(); malzemeler.delete(k); }
  if (doku === undefined) dokular.delete(ad); else dokular.set(ad, doku);
}

// ---- malzemeler ----
const malzemeler = new Map(); // `${ad}|${g}` (temel/iskele) ya da `${id}|${kod}` (bina) → SpriteMaterial
// Temel/iskele: paylaşılan (g başına; derinlik eğimi g'ye bağlı).
export function insaatKatmanMalzeme(ad, g) {
  const doku = insaatDoku(ad);
  const k = `${ad}|${g}`;
  let m = malzemeler.get(k);
  if (!m || m.map !== doku) {
    m?.dispose();
    m = new THREE.SpriteMaterial({ map: doku, transparent: true, alphaTest: 0.3, depthWrite: true, toneMapped: false });
    m.color.multiplyScalar(SPRITE_PARLAKLIK);
    spriteDerinlikEgimi(m, g);
    malzemeler.set(k, m);
  }
  return m;
}
// Bina sprite'ı, aşama başına: alttan açılma eşiği (uv.y) + hafif doygunluk düşürme + taslak tonu.
export function insaatBinaMalzeme(id, kod, doku, g) {
  const a = INSAAT_BINA[kod];
  const k = `${id}|${kod}`;
  let m = malzemeler.get(k);
  if (!m || m.map !== doku) {
    m?.dispose();
    m = new THREE.SpriteMaterial({ map: doku, transparent: true, alphaTest: 0.3, depthWrite: true, toneMapped: false, color: a.renk });
    m.color.multiplyScalar(SPRITE_PARLAKLIK);
    spriteDerinlikEgimi(m, g);
    const derin = m.onBeforeCompile;
    const yum = INSAAT_YUMUSAK_PX / Math.max(1, doku?.image?.height || 512);
    m.userData.acilma = a.acilma;
    m.onBeforeCompile = (sh, r) => {
      derin(sh, r);
      sh.uniforms.uAcilma = { value: a.acilma };
      sh.uniforms.uYumusak = { value: yum };
      sh.uniforms.uDoygun = { value: a.doygun };
      sh.fragmentShader = 'uniform float uAcilma; uniform float uYumusak; uniform float uDoygun;\n' + sh.fragmentShader
        .replace('#include <alphatest_fragment>', 'diffuseColor.a *= 1.0 - smoothstep(uAcilma - uYumusak, uAcilma, vMapUv.y);\n#include <alphatest_fragment>')
        .replace('outgoingLight = diffuseColor.rgb;',
          'outgoingLight = mix(vec3(dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114))), diffuseColor.rgb, uDoygun);');
    };
    m.customProgramCacheKey = () => 'spriteDerin|insaat';
    malzemeler.set(k, m);
  }
  return m;
}
