// Bina SPRITE'ları (el boyaması referanstan kesilmiş şeffaf PNG). 3D harita/kamera aynen; yalnız tamam/hasarlı/kapalı
// binalar sprite ile çizilir (binalar.js binaModeli). Dosya: public/sprites/<cag>/<id>.webp. Yoksa eski modele düşülür.
import * as THREE from 'three';
import { CAGLAR } from '../data/caglar.js';
import { BINALAR } from '../data/binalar.js';
import { SPRITE_ISIK } from './sprite_isik.js';
import { ORTAK } from './malzeme.js';

// genislik: ayak izinin ekran genişliğine (g·√2) göre çarpan; taban: Sprite.center.y (kaide elipsi merkezi)
// Yalnız cit, nobet_citi ve sur_parcasi bilerek yok (çevre zinciri) → 3D model kalır.
// Bazı PNG'ler kesilmedi, üretildi: kaynakları docs/referans/uretilen/ (GenerateImage).
// duman (isteğe bağlı): baca noktaları [[u, v, s?], ...] görüntü kesri (u soldan, v üstten, 0..1), s ölçek (vars. 1)
const S = (cag, genislik, taban, duman) => (duman ? { cag, genislik, taban, duman } : { cag, genislik, taban });
export const SPRITE_LISTE = {
  kulube: S('tasdevri', 1.4, 0.15, [[0.5, 0.12, 0.7]]),
  tas_ocagi: S('tasdevri', 0.95, 0.13),
  ocak_meydani: S('tasdevri', 0.72, 0.2, [[0.5, 0.22, 1.1]]),
  alet_yapimcisi: S('tasdevri', 1.4, 0.22),
  erzak_cukuru: S('tasdevri', 1.3, 0.15),
  balikci_siginagi: S('tasdevri', 1.3, 0.15),
  tahil_bahcesi: S('tasdevri', 0.98, 0.4),
  agil: S('tasdevri', 0.9, 0.17),
  magara_resmi: S('tasdevri', 0.85, 0.22),
  kamp_atesi: S('gocebe', 0.8, 0.2, [[0.5, 0.2, 1.1]]),
  cadir: S('gocebe', 1.3, 0.15, [[0.5, 0.15, 0.6]]),
  avci_kulubesi: S('gocebe', 1.25, 0.15),
  toplayici_barinagi: S('gocebe', 1.35, 0.15),
  oduncu_kampi: S('gocebe', 1.3, 0.15),
  kurutma_rafi: S('gocebe', 1.25, 0.15),
  gozcu_diregi: S('gocebe', 1.15, 0.13),
  sifaci_cadiri: S('gocebe', 1.4, 0.22),
  totem: S('gocebe', 0.9, 0.12),
  koy_meydani: S('bronz', 1.0, 0.22),
  kerpic_ev: S('bronz', 1.4, 0.22),
  kil_ocagi: S('bronz', 1.3, 0.15),
  maden_ocagi: S('bronz', 0.9, 0.15),
  eritme_firini: S('bronz', 1.35, 0.15, [[0.62, 0.12, 1.2]]),
  demirci: S('bronz', 1.35, 0.15),
  sulanan_tarla: S('bronz', 0.98, 0.4),
  ambar: S('bronz', 0.95, 0.13),
  pazar_yeri: S('bronz', 1.0, 0.22),
  kuyu: S('bronz', 0.8, 0.15),
  muhafiz_kulesi: S('bronz', 1.1, 0.13),
  mabet: S('bronz', 1.0, 0.2),
  // Antik
  agora: S('antik', 1.0, 0.2, [[0.17, 0.22, 0.8]]),
  tas_ev: S('antik', 1.3, 0.15, [[0.32, 0.17]]),
  mermer_ocagi: S('antik', 0.95, 0.2),
  bag_bahce: S('antik', 1.0, 0.2),
  darphane: S('antik', 1.2, 0.15),
  liman: S('antik', 1.0, 0.2, [[0.32, 0.1, 0.8]]),
  su_kemeri: S('antik', 0.95, 0.2),
  hamam: S('antik', 1.0, 0.15),
  kutuphane: S('antik', 1.0, 0.15),
  tiyatro: S('antik', 1.0, 0.2), // S9 yeniden üretildi
  kisla: S('antik', 1.0, 0.2), // S9 üretildi (sade Antik kışla)
  // Orta Çağ (sur_parcasi çevre zinciri → 3D kalır)
  sehir_meydani: S('ortacag', 1.0, 0.2), // S9 yeniden: kemerli belediye + saat kulesi (bacası yok)
  yari_ahsap_ev: S('ortacag', 1.3, 0.15, [[0.27, 0.15], [0.6, 0.1, 0.8]]),
  ciftlik: S('ortacag', 1.0, 0.2, [[0.27, 0.15]]),
  degirmen: S('ortacag', 0.9, 0.15),
  dokuma_atolyesi: S('ortacag', 1.2, 0.2, [[0.68, 0.06]]),
  manastir: S('ortacag', 1.0, 0.2),
  lonca_binasi: S('ortacag', 1.0, 0.15), // S9 üretildi (açık sıvalı yarı ahşap)
  han: S('ortacag', 1.0, 0.15, [[0.52, 0.12]]),
  darussifa: S('ortacag', 1.0, 0.15),
  kale: S('ortacag', 1.0, 0.15),
  katedral: S('ortacag', 1.0, 0.2), // S9 yeniden: sade, tek kuleli
};
const CAG_SIRA = Object.fromEntries(CAGLAR.map((c) => [c.id, c.sira]));

const dokular = new Map();    // id → Texture | null (yüklenemedi)
const maskeler = new Map();   // id → ışık maskesi Texture | null (S8a; yalnız SPRITE_ISIK kimlikleri)
// S8a: pencere/kapı ışığı gücü (gece + 0.45·akşam), tüm maskeli sprite malzemelerinde paylaşılır; sahne döngüsü yazar.
export const SPRITE_ISIK_U = { uIsik: { value: 0 } };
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

export const spriteMaske = (id) => maskeler.get(id) ?? null;

// Test yardımcısı: önbelleğe doku (ve isteğe bağlı ışık maskesi) enjekte eder (undefined → kaldırır).
export function spriteTestAyarla(id, doku, maske) {
  for (const k of [...malzemeler.keys()]) if (k.startsWith(`${id}|`)) { malzemeler.get(k).dispose(); malzemeler.delete(k); }
  if (doku === undefined) dokular.delete(id); else dokular.set(id, doku);
  if (maske === undefined) maskeler.delete(id); else maskeler.set(id, maske);
}

// Işık maskesi (yarım çözünürlük gri; beyaz = pencere/kapı). Yüklenemezse sessizce null.
async function maskeYukle(id, cag) {
  if (!SPRITE_ISIK.has(id)) return null;
  try {
    const url = new URL(`sprites/${cag}/${id}_isik.webp`, globalThis.document?.baseURI).href;
    const m = await new THREE.TextureLoader().loadAsync(url);
    m.generateMipmaps = true;
    m.minFilter = THREE.LinearMipmapLinearFilter;
    m.needsUpdate = true;
    return m;
  } catch { return null; }
}

export function spriteDinle(fn) { dinleyiciler.add(fn); return () => dinleyiciler.delete(fn); }

export function spriteYukle(id) {
  const bilgi = SPRITE_LISTE[id];
  if (!bilgi) return Promise.resolve(null);
  if (dokular.has(id)) return Promise.resolve(dokular.get(id));
  if (bekleyen.has(id)) return bekleyen.get(id);
  const p = (async () => {
    let d = null;
    const maskeP = maskeYukle(id, bilgi.cag); // aynı anda; doku bildiriminden önce hazır olsun (malzeme yeniden kurulmasın)
    try {
      const url = new URL(`sprites/${bilgi.cag}/${id}.webp`, globalThis.document?.baseURI).href;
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
    maskeler.set(id, await maskeP);
    dokular.set(id, d);
    bekleyen.delete(id);
    if (d) for (const fn of dinleyiciler) fn(id);
    return d;
  })();
  bekleyen.set(id, p);
  return p;
}

// Verilen çağ ve sırası daha düşük tüm çağlar (Taş Devri'nde Göçebe binaları da durur).
export function spriteOnyukleListesi(cag) {
  const ust = CAG_SIRA[cag] ?? 0;
  return Object.keys(SPRITE_LISTE).filter((id) => (CAG_SIRA[SPRITE_LISTE[id].cag] ?? Infinity) <= ust);
}
export function spriteOnyukle(cag) {
  return Promise.all(spriteOnyukleListesi(cag).map((id) => spriteYukle(id)));
}

// Paylaşılan malzeme (bina başına yeni malzeme yok → modeliTemizle'de atılması gerekmez).
// S7c derinlik eğimi: sprite düzlemi zemine gömülmesin diye kameraya g*0.9 kaydırılır (binalar.js). Bu, binanın önündeki
// yaya/duman/ağacı da örtüyordu. Çözüm: çizilen derinliği uv.y'ye göre geri it — alt kenar ≈ ön köşe derinliği
// (merkez + 0.62g: zemin hâlâ arkada), üst kenar ≈ bina merkezi. Ortografik kamerada görünüm z'si = (1,1,1) yönü.
export const SPRITE_DERIN = { alt: 0.28, ust: 0.9 }; // g katı: düzlemden geri itme (alt kenar, üst kenar)
// S8a: maske verilirse aynı onBeforeCompile fragment'e gece pencere ışığı ekler (alfa testi sonrası, opak piksellerde):
// isik = maske.r · uIsik · titre; titre = 0.85 + 0.15·(iki frekanslı sinüs). Maskesiz → shader aynen.
// S9a: faz BİNA başına — malzeme kimlik başına paylaşıldığından faz uniform olamaz; vertex shader sprite'ın dünya
// konumundan (modelMatrix[3].xz) hash ile türetir, varying vIsikFaz ile fragment'e geçirir (aynı tip binalar ayrı titrer).
export const SPRITE_ISIK_RENK = [1.0, 0.5, 0.14];
export const SPRITE_ISIK_FAZ_VS = `
\t{ vec2 fq = fract(modelMatrix[3].xz * vec2(0.1031, 0.1137));
\t  fq += dot(fq, fq.yx + 33.33);
\t  vIsikFaz = fract((fq.x + fq.y) * fq.x) * 6.2832; }`;
export const spriteIsikFragmani = () => `
\t{ float titre = 0.85 + 0.15 * (0.6 * sin(uZaman * 7.3 + vIsikFaz) + 0.4 * sin(uZaman * 13.1 + vIsikFaz * 2.7));
\t  float isik = texture2D(uIsikMaske, vMapUv).r * uIsik * titre * smoothstep(0.3, 0.9, diffuseColor.a);
\t  outgoingLight += vec3(${SPRITE_ISIK_RENK.map((v) => v.toFixed(2)).join(', ')}) * isik * 2.2; }`;
export function spriteDerinlikEgimi(m, g, maske = null) {
  m.userData.derinG = g;
  m.userData.isikMaske = maske;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uDerinG = { value: g };
    sh.vertexShader = 'uniform float uDerinG;\n' + (maske ? 'varying float vIsikFaz;\n' : '') + sh.vertexShader.replace('gl_Position = projectionMatrix * mvPosition;',
      `mvPosition.z -= mix(${SPRITE_DERIN.alt.toFixed(3)}, ${SPRITE_DERIN.ust.toFixed(3)}, uv.y) * uDerinG;\n\tgl_Position = projectionMatrix * mvPosition;${maske ? SPRITE_ISIK_FAZ_VS : ''}`);
    if (!maske) return;
    Object.assign(sh.uniforms, SPRITE_ISIK_U, { uZaman: ORTAK.uZaman, uIsikMaske: { value: maske } });
    sh.fragmentShader = 'uniform sampler2D uIsikMaske; uniform float uIsik; uniform float uZaman; varying float vIsikFaz;\n'
      + sh.fragmentShader.replace('outgoingLight = diffuseColor.rgb;', `outgoingLight = diffuseColor.rgb;${spriteIsikFragmani()}`);
  };
  m.customProgramCacheKey = () => (maske ? 'spriteDerin|isik' : 'spriteDerin');
}
// S9a: renkli malzeme (hasarlı 'h' / kapalı 'k': SPRITE_RENK ≠ beyaz) ışık maskesi almaz → gece pencereler yanmaz.
// Önbellek anahtarı `${id}|${renk}` renge göre ayrı; maskesiz program anahtarı 'spriteDerin'.
export function spriteMalzeme(id, doku, renk = 0xffffff) {
  const k = `${id}|${renk}`;
  const maske = renk === 0xffffff ? (maskeler.get(id) ?? null) : null;
  let m = malzemeler.get(k);
  if (!m || m.map !== doku || m.userData.isikMaske !== maske) {
    m?.dispose();
    // yumuşak alfa: kaide kenarındaki solma görünsün; sıralama three'nin saydam sıralamasıyla (renderOrder yok)
    m = new THREE.SpriteMaterial({ map: doku, transparent: true, alphaTest: 0.3, depthWrite: true, toneMapped: false, color: renk });
    m.color.multiplyScalar(SPRITE_PARLAKLIK); // son geçişin serin gölge tonu el boyamasını karartıyor; hafif telafi
    spriteDerinlikEgimi(m, BINALAR.find((b) => b.id === id)?.boyut?.[0] ?? 1, maske);
    malzemeler.set(k, m);
  }
  return m;
}
