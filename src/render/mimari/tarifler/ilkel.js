// İlkel çağ yapıları (göçebe + taş devri): Çadır, Avcı Kulübesi, Toplayıcı Barınağı, Oduncu Kampı, Totem, Şifacı Çadırı, Kulübe, Taş Ocağı,
// Balıkçı Sığınağı, Mağara Resmi Yeri. Her biri 3 varyant. R03: iki çağ aynı `ilkel` stilini paylaşsa da ayrı dil konuşur —
// GÖÇEBE: taşınabilir, açık renk keçe/deri, direkler, canlı kırmızı-mavi-altın keçe desenleri, sancak/flama.
// TAŞ DEVRİ: ağır, taş temelli, koyu saman, kırmızı aşı boyası (okr), dikili taş, koyu kapı boşlukları.
// Oyun zoom'unda her binanın 1–2 iri "kahraman" ayrıntısı vardır; küçük süsler uzak LOD'da (`k.lod`) atılır.
import * as THREE from 'three';
import { Yerel, kemerProfil } from '../geometri.js';
import {
  tipi, sepet, otDemeti, kutukTomruk, totemYuzu, agCercevesi, kayaYuzu,
  ILK_RENK, alev, dikiliTas, desenHalka, flama, sancak, keceYurt,
} from '../parcalar_ilkel.js';
import { cakmakTasi, ogutmeTasi, atesNokta, dumanNokta } from '../parcalar_atolye.js';

export const VARYANT_ADET = 3;
const PI = Math.PI;
const { kirmizi: KIRMIZI, mavi: MAVI, altin: ALTIN, yesil: YESIL, okr: OKR, koyu: KOYU } = ILK_RENK;
const DERI = 0xc9a57a, KUTUK = 0x6b4a2c, KUTUK_A = 0x7a5634, KEMIK = 0xeee4cc, BEYAZ = 0xf2ead8;
const SAMAN_K = 0xb08a3e, SAMAN_A = 0xc89c48, CAMUR = 0x8a6a48, TAS = 0xb8b2a4, TAS_A = 0xcac4b4, TAS_K = 0x9d978a, BLOK = 0xd6ceb8, SU = 0x3f8fb8;
const carp = (hex, f) => new THREE.Color(hex).multiplyScalar(f).getHex();
const ctx = (k, boyut, kaide = 'toprak') => ({ Z: k.kaide(boyut, kaide), Y: new Yerel(k, 0, 0, 0, 0) });

// ---------- ortak yerel parçalar ----------
function atesHalka(Y, x, z, y, r = 0.09, n = 7) {
  for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2; Y.kure(0.03, x + Math.cos(a) * r, y + 0.028, z + Math.sin(a) * r, 'moloz', 0x7d7870); }
  alev(Y, x, y, z, 0.6, false); atesNokta(Y, x, y + 0.05, z, 0.5);
}
/** Mızrak: a (dip) → b (uç) sapı + yassı taş uç + kırmızı bağ. */
function mizrak(Y, a, b) {
  Y.kiris(a, b, 0.013, 0.013, 'kutuk', KUTUK_A);
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], n = Math.hypot(...d), u = d.map((v) => v / n);
  Y.kiris(b, [b[0] + u[0] * 0.08, b[1] + u[1] * 0.08, b[2] + u[2] * 0.08], 0.03, 0.01, 'moloz', 0x55555c);
  if (!Y.k.lod) Y.kiris([b[0] - u[0] * 0.03, b[1] - u[1] * 0.03, b[2] - u[2] * 0.03], b, 0.02, 0.02, 'duz', KIRMIZI);
}
/** Boynuzlu öküz kafatası (yüzü yerel +z). */
function kafatasi(Y, x, y, z, s = 1, ry = 0) {
  const A = Y.alt(x, z, ry);
  A.kure(0.045 * s, 0, y, 0, 'kemik', KEMIK, { sy: 1.15 });
  A.kutu(0.05 * s, 0.05 * s, 0.05 * s, 0, y - 0.075 * s, 0.01 * s, 'kemik', KEMIK);
  for (const sx of [-1, 1]) {
    A.kiris([sx * 0.03 * s, y + 0.02 * s, 0], [sx * 0.12 * s, y + 0.05 * s, 0], 0.022 * s, 0.022 * s, 'kemik', 0xd8ccb0);
    A.kiris([sx * 0.12 * s, y + 0.05 * s, 0], [sx * 0.14 * s, y + 0.14 * s, 0], 0.016 * s, 0.016 * s, 'kemik', 0xd8ccb0);
    if (!Y.k.lod) A.kutu(0.016 * s, 0.018 * s, 0.006, sx * 0.018 * s, y - 0.01 * s, 0.045 * s, 'duz', KOYU);
  }
}
/** Geyik boynuzu (dallı), tepe/ganimet süsü. */
function geyikBoynuz(Y, x, y, z, s = 1, ry = 0) {
  const A = Y.alt(x, z, ry), w = 0.014 * s;
  for (const sx of [-1, 1]) {
    const p0 = [sx * 0.02 * s, y, 0], p1 = [sx * 0.09 * s, y + 0.1 * s, 0], p2 = [sx * 0.11 * s, y + 0.22 * s, -0.02 * s];
    A.kiris(p0, p1, w, w, 'kemik', KEMIK); A.kiris(p1, p2, w * 0.85, w * 0.85, 'kemik', KEMIK);
    A.kiris(p1, [sx * 0.05 * s, y + 0.18 * s, 0.02 * s], w * 0.7, w * 0.7, 'kemik', KEMIK);
    if (!Y.k.lod) A.kiris([sx * 0.1 * s, y + 0.16 * s, -0.01 * s], [sx * 0.17 * s, y + 0.21 * s, 0], w * 0.6, w * 0.6, 'kemik', KEMIK);
  }
}
/** Gerili deri çerçeve: iki direk + yatay çubuklar + boyalı deri. */
function geriliDeri(Y, x, z, y, w = 0.26, h = 0.24, ry = 0, renk = 0xd8b890, boya = OKR) {
  const A = Y.alt(x, z, ry);
  for (const sx of [-1, 1]) A.kutu(0.022, h + 0.1, 0.022, sx * w / 2, y, 0, 'kutuk', KUTUK);
  for (const yy of [0.05, h + 0.06]) A.kutu(w + 0.06, 0.016, 0.016, 0, y + yy, 0, 'kutuk', KUTUK_A);
  A.kutu(w - 0.03, h - 0.02, 0.008, 0, y + 0.065, 0.006, 'deri', renk);
  A.kutu(w * 0.5, 0.03, 0.006, 0, y + 0.065 + h * 0.45, 0.012, 'duz', boya, { rz: 0.5 });
  A.kutu(w * 0.5, 0.03, 0.006, 0, y + 0.065 + h * 0.45, 0.013, 'duz', boya, { rz: -0.5 });
}
/** İri sepet: kesik koni hasır, boyalı şerit, dolu ağız. */
function buyukSepet(Y, x, z, y, s = 1, renk = 0xb03a2e) {
  Y.silindir(0.07 * s, 0.05 * s, 0.1 * s, 10, x, y, z, 'hasir', 0xb08850);
  Y.silindir(0.074 * s, 0.074 * s, 0.014 * s, 10, x, y + 0.09 * s, z, 'duz', 0x7a5634);
  Y.silindir(0.066 * s, 0.062 * s, 0.014 * s, 10, x, y + 0.035 * s, z, 'duz', OKR);
  Y.kure(0.066 * s, x, y + 0.1 * s, z, 'duz', renk, { sy: 0.45, det: 1 });
  if (!Y.k.lod) for (let i = 0; i < 3; i++) Y.kure(0.016 * s, x + (i - 1) * 0.03 * s, y + 0.125 * s, z + (i % 2) * 0.02 * s, 'duz', carp(renk, 1.3));
}
/** Büyük taş baltası (sap + bağ + taş ağız), yerel z düzleminde rz eğimli. */
function buyukBalta(Y, x, z, y, rz = 0, ry = 0, s = 1) {
  const A = Y.alt(x, z, ry), hh = 0.28 * s, c = Math.cos(rz), sn = Math.sin(rz);
  A.kutu(0.022 * s, hh, 0.022 * s, 0, y, 0, 'kutuk', KUTUK_A, { rz });
  const ux = -sn * hh * 0.42, uy = c * hh * 0.42; // sapın üst ucuna doğru
  A.kutu(0.1 * s, 0.06 * s, 0.026 * s, ux + c * 0.04 * s, y + hh / 2 + uy - 0.03 * s, 0, 'moloz', 0x6a6e78, { rz });
  A.kutu(0.032 * s, 0.05 * s, 0.032 * s, ux, y + hh / 2 + uy - 0.025 * s, 0, 'duz', KIRMIZI, { rz });
}
/** Kütük yığını: x boyunca uzanan tomruk piramidi + uçlarda dikme kazıklar. */
function kutukYigini(Y, x, z, y, uzun = 0.5, sira = 4, r = 0.034, ry = 0) {
  const A = Y.alt(x, z, ry);
  for (let s = 0; s < sira; s++) for (let i = 0; i < sira - s; i++) kutukTomruk(A, -uzun / 2, (i - (sira - s - 1) / 2) * r * 2.05, y + s * r * 1.75, uzun, 0, r);
  const g = sira * r * 1.05 + 0.02;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) A.kutu(0.026, sira * r * 1.9 + 0.08, 0.026, sx * (uzun / 2 - 0.04), y, sz * g, 'kutuk', KUTUK);
}
/** Su birikintisi: mavi disk + kıyı taşları + sazlık. */
function suBirikintisi(Y, x, z, y, r = 0.25) {
  Y.silindir(r, r * 1.04, 0.012, 14, x, y, z, 'duz', SU);
  Y.silindir(r * 0.6, r * 0.6, 0.013, 12, x - r * 0.2, y, z - r * 0.1, 'duz', 0x6ab4d4);
  if (!Y.k.lod) for (let i = 0; i < 7; i++) { const a = (i / 7) * PI * 2 + 0.4; Y.kure(0.022, x + Math.cos(a) * r * 1.04, y + 0.008, z + Math.sin(a) * r * 1.04, 'moloz', TAS_A, { sy: 0.6 }); }
  if (!Y.k.lod) for (let i = 0; i < 5; i++) Y.kutu(0.008, 0.12 + (i % 3) * 0.03, 0.008, x - r * 0.75 + i * 0.03, y, z + r * 0.55 - (i % 2) * 0.03, 'duz', i % 2 ? 0x6a8a3a : 0x86a44a, { rz: (i - 2) * 0.12 });
}
/** Asılı balık (dikey): gövde + kuyruk. */
function balik(Y, x, y, z, renk = 0xa8bccb) {
  Y.kure(0.022, x, y, z, 'duz', renk, { sy: 2.3, sz: 0.55 });
  Y.koni(0.02, 0.03, 4, x, y - 0.08, z, 'duz', carp(renk, 0.8));
}
/** Taş devri kulübesi: taş temel halkası, çamur sıvalı duvar + okr kuşak, dik konik koyu saman çatı, taş çerçeveli koyu kapı (+z). */
function tasKulube(Y, o) {
  const { x, z, y, r = 0.26, taban = 0.1, duvar = 0.12, cat = 0.44, saman = SAMAN_K, ry = 0, okr = true, tepe = true } = o;
  const A = Y.alt(x, z, ry), L = Y.k.lod;
  A.silindir(r * 1.08, r * 1.16, taban, 12, 0, y, 0, 'moloz', TAS);
  if (!L) for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2 + 0.13; A.kure(0.03 + (i % 3) * 0.007, Math.cos(a) * r * 1.13, y + 0.035 + (i % 2) * 0.03, Math.sin(a) * r * 1.13, 'moloz', [TAS, TAS_A, TAS_K][i % 3], { sy: 0.75 }); }
  const yd = y + taban, yc = yd + duvar;
  A.silindir(r, r * 1.02, duvar, 12, 0, yd, 0, 'toprak', CAMUR);
  if (okr) A.silindir(r * 1.012, r * 1.025, 0.026, 12, 0, yd + duvar * 0.35, 0, 'duz', OKR);
  A.silindir(r * 1.3, r * 1.46, 0.05, 12, 0, yc - 0.045, 0, 'saman', carp(saman, 0.82));
  A.silindir(0.0, r * 1.4, cat, 12, 0, yc - 0.02, 0, 'saman', saman, { yumusak: false });
  A.silindir(r * 0.56, r * 0.6, 0.03, 10, 0, yc - 0.02 + cat * 0.58, 0, 'saman', carp(saman, 0.7));
  if (tepe) { A.koni(r * 0.18, 0.09, 6, 0, yc - 0.03 + cat, 0, 'saman', carp(saman, 0.65)); A.silindir(0.008, 0.008, 0.09, 5, 0, yc + cat + 0.03, 0, 'kutuk', KUTUK); }
  const hD = (taban + duvar) * 0.8, dw = r * 0.5, zf = r * 1.13;
  A.kutu(dw, hD, 0.07, 0, y, zf, 'duz', KOYU);
  for (const sx of [-1, 1]) A.kutu(0.05, hD, 0.08, sx * (dw / 2 + 0.024), y, zf, 'tasBlok', TAS_A);
  A.kutu(dw + 0.13, 0.05, 0.085, 0, y + hD, zf, 'tasBlok', carp(TAS_A, 1.08));
}
/** Okr el izi (yüz yerel +z): avuç + 4 parmak + başparmak. */
function elIzi(A, x, y, z, s = 1, renk = OKR) {
  A.kutu(0.07 * s, 0.075 * s, 0.006, x, y, z, 'duz', renk);
  for (let i = 0; i < 4; i++) A.kutu(0.014 * s, 0.065 * s, 0.006, x - 0.026 * s + i * 0.017 * s, y + 0.072 * s, z, 'duz', renk, { rz: (1.5 - i) * 0.12 });
  A.kutu(0.016 * s, 0.05 * s, 0.006, x + 0.045 * s, y + 0.02 * s, z, 'duz', renk, { rz: -0.8 });
}
/** Hayvan resmi (yüz yerel +z): bizon ya da geyik, iki tonlu. */
function hayvanResmi(A, x, y, z, s = 1, tur = 'bizon', renk = 0x2a1e14, ic = OKR) {
  const L = A.k.lod;
  A.kutu(0.24 * s, 0.1 * s, 0.006, x, y, z, 'duz', renk);
  if (tur === 'bizon') { A.kutu(0.12 * s, 0.06 * s, 0.006, x + 0.05 * s, y + 0.09 * s, z, 'duz', renk, { rz: -0.2 }); A.kutu(0.07 * s, 0.07 * s, 0.006, x + 0.15 * s, y + 0.03 * s, z, 'duz', renk); }
  else { A.kutu(0.04 * s, 0.11 * s, 0.006, x + 0.12 * s, y + 0.08 * s, z, 'duz', renk, { rz: -0.3 }); A.kutu(0.06 * s, 0.035 * s, 0.006, x + 0.16 * s, y + 0.14 * s, z, 'duz', renk); if (!L) for (const d of [-0.4, 0.3]) A.kutu(0.01 * s, 0.1 * s, 0.006, x + 0.15 * s, y + 0.2 * s, z, 'duz', renk, { rz: d }); }
  for (let i = 0; i < 4; i++) A.kutu(0.018 * s, 0.08 * s, 0.006, x - 0.09 * s + i * 0.06 * s, y - 0.075 * s, z, 'duz', renk, { rz: (i % 2 ? 0.2 : -0.15) });
  A.kutu(0.15 * s, 0.05 * s, 0.006, x - 0.01 * s, y + 0.02 * s, z + 0.002, 'duz', ic);
}

// ===================== ÇADIR (göçebe): uzun keçe yurt, tündük, desenli kuşaklar, direkler =====================
export function cadir(k, c, vr = 0) {
  const { Z, Y } = ctx(k, 1), s = c.s, L = k.lod;
  const kilim = (x, z, ry, r1 = KIRMIZI, r2 = ALTIN) => { Y.kutu(0.26, 0.008, 0.15, x, Z, z, 'kumas', r1, { ry }); Y.kutu(0.18, 0.009, 0.08, x, Z + 0.001, z, 'kumas', r2, { ry }); };
  if (vr === 0) {
    keceYurt(Y, { x: -0.04, z: -0.08, y: Z, r: 0.31, duvar: 0.2 * s, cati: 0.3 * s });
    sancak(Y, -0.4, -0.36, Z, 0.85 * s, KIRMIZI, MAVI);
    kilim(-0.02, 0.4, 0.0); kutukTomruk(Y, -0.44, 0.28, Z, 0.24, 0.3); kutukTomruk(Y, -0.42, 0.34, Z + 0.055, 0.22, 0.2);
    sepet(Y, 0.36, 0.3, Z, 1.3);
  } else if (vr === 1) {
    keceYurt(Y, { x: -0.1, z: -0.1, y: Z, r: 0.27, duvar: 0.19 * s, cati: 0.27 * s, kece: 0xd8c09a, catiR: 0xc9a57a, bant: MAVI, desen: [BEYAZ, KIRMIZI], kapi: 0x2f62a0 });
    tipi(Y, { x: 0.3, z: -0.28, y: Z, r: 0.14, h: 0.46 * s, renk: 0xe8d8b8, kusak: KIRMIZI, kapi: false });
    for (const x of [0.08, 0.44]) Y.kutu(0.022, 0.3, 0.022, x, Z, 0.34, 'kutuk', KUTUK);
    Y.kutu(0.4, 0.014, 0.014, 0.26, Z + 0.29, 0.34, 'kutuk', KUTUK_A);
    Y.kutu(0.16, 0.2, 0.01, 0.2, Z + 0.08, 0.34, 'kumas', KIRMIZI);
    for (let i = 0; i < 3; i++) Y.kutu(0.16, 0.022, 0.012, 0.2, Z + 0.11 + i * 0.055, 0.34, 'duz', [ALTIN, MAVI, ALTIN][i]);
    Y.kutu(0.1, 0.16, 0.01, 0.36, Z + 0.12, 0.34, 'kumas', ALTIN);
    if (!L) for (let i = 0; i < 2; i++) Y.kutu(0.1, 0.02, 0.012, 0.36, Z + 0.16 + i * 0.06, 0.34, 'duz', KIRMIZI);
  } else {
    keceYurt(Y, { x: 0.0, z: -0.1, y: Z, r: 0.29, duvar: 0.2 * s, cati: 0.42 * s, kece: 0x7a5a3e, catiR: 0x6a4c34, bant: BEYAZ, desen: [KIRMIZI, ALTIN], kapi: 0xc0482a });
    for (const sx of [-1, 1]) { Y.silindir(0.014, 0.018, 0.58 * s, 6, sx * 0.3, Z, 0.34, 'kutuk', KUTUK); Y.koni(0.022, 0.06, 5, sx * 0.3, Z + 0.58 * s, 0.34, 'duz', ALTIN); flama(Y, sx * 0.3, Z + 0.4 * s, 0.34, 0.15, 0.1, sx < 0 ? KIRMIZI : MAVI, sx < 0 ? 0 : PI); }
    Y.kiris([-0.3, Z + 0.5 * s, 0.34], [0.3, Z + 0.5 * s, 0.34], 0.01, 0.01, 'duz', 0xc8b890);
    if (!L) for (let i = 0; i < 5; i++) Y.kutu(0.04, 0.07, 0.006, -0.2 + i * 0.1, Z + 0.43 * s, 0.34, 'kumas', [KIRMIZI, ALTIN, MAVI, ALTIN, KIRMIZI][i]);
    kilim(0.0, 0.42, 0.0, MAVI, BEYAZ);
  }
}

// ===================== KULÜBE (taş devri): taş temelli yuvarlak kulübe, dik saman külah, koyu kapı =====================
export function kulube(k, c, vr = 0) {
  const S = c.stil, { Z, Y } = ctx(k, 1), s = c.s, L = k.lod;
  if (vr === 0) {
    tasKulube(Y, { x: 0, z: -0.08, y: Z, r: 0.26, cat: 0.46 * s });
    atesHalka(Y, 0.32, 0.36, Z, 0.07, 6); ogutmeTasi(Y, S, -0.34, 0.34, Z);
    for (let i = 0; i < 5; i++) Y.kutu(0.07, 0.06 + (i % 2) * 0.02, 0.06, -0.42 + i * 0.03, Z, 0.08 - i * 0.09, 'moloz', [TAS, TAS_A][i % 2], { ry: i * 0.5 });
  } else if (vr === 1) {
    tasKulube(Y, { x: -0.13, z: -0.15, y: Z, r: 0.22, cat: 0.42 * s });
    tasKulube(Y, { x: 0.3, z: 0.16, y: Z, r: 0.13, taban: 0.07, duvar: 0.08, cat: 0.26 * s, saman: SAMAN_A, okr: false, ry: -0.6 });
    for (let i = 0; i < 6; i++) Y.kutu(0.08, 0.07, 0.07, -0.4 + i * 0.08, Z, 0.4 - (i % 2) * 0.02, 'moloz', [TAS, TAS_A, TAS_K][i % 3], { ry: i * 0.4 });
    kutukTomruk(Y, 0.18, -0.38, Z, 0.24, 0.0, 0.03); kutukTomruk(Y, 0.2, -0.33, Z + 0.05, 0.2, 0.0, 0.03);
  } else {
    Y.silindir(0.4, 0.47, 0.07, 14, 0, Z, -0.04, 'toprak', 0x6e7a46);
    tasKulube(Y, { x: 0, z: -0.04, y: Z + 0.05, r: 0.27, taban: 0.06, duvar: 0.06, cat: 0.42 * s, saman: 0xa07c38 });
    kafatasi(Y, 0, Z + 0.28, 0.27, 1.3);
    for (let i = 0; i < 3; i++) for (const sx of [-1, 1]) Y.kutu(0.05, 0.05, 0.05, sx * 0.1, Z, 0.36 + i * 0.05, 'moloz', TAS_A, { ry: i });
    const M = dikiliTas(Y, -0.36, 0.26, Z, 0.11, 0.44 * s, 0.07, 0.3, TAS);
    for (let i = 0; i < (L ? 1 : 3); i++) M.kutu(0.07, 0.018, 0.004, 0, Z + 0.12 + i * 0.08, 0.037, 'duz', OKR);
  }
}

// ===================== AVCI KULÜBESİ (göçebe): deri barınak, çıkıntılı direkler, ganimet boynuz, mızraklar =====================
export function avciKulubesi(k, c, vr = 0) {
  const { Z, Y } = ctx(k, 1), s = c.s, L = k.lod;
  if (vr === 0) {
    const h = 0.38 * s, A = Y.alt(0, -0.12, 0);
    A.prizma([[-0.21, 0], [0.21, 0], [0.21, h * 0.35], [-0.15, h]], -0.28, 0.28, 'x', 0, Z, 0, 'deri', 0xc49a6a);
    A.prizma([[-0.15, h * 0.4], [0.06, h * 0.4], [-0.15, h * 0.78]], -0.282, 0.282, 'x', 0, Z, 0, 'duz', OKR);
    for (const sx of [-1, 1]) { A.kiris([sx * 0.3, Z, 0.12], [sx * 0.25, Z + h + 0.17, -0.24], 0.02, 0.02, 'kutuk', KUTUK); A.kiris([sx * 0.3, Z, -0.24], [sx * 0.3, Z + h + 0.14, -0.06], 0.02, 0.02, 'kutuk', KUTUK); }
    A.kutu(0.6, 0.02, 0.02, 0, Z + h * 0.35, 0.21, 'kutuk', KUTUK);
    geyikBoynuz(Y, 0, Z + h + 0.02, -0.27, 1.6); kafatasi(Y, 0, Z + h - 0.02, -0.25, 0.9);
    for (let i = 0; i < 3; i++) mizrak(Y, [0.34 + i * 0.05, Z, 0.36], [0.32 + i * 0.05, Z + 0.5, 0.18]);
    geriliDeri(Y, -0.3, 0.32, Z, 0.24, 0.22, 0.35);
  } else if (vr === 1) {
    tipi(Y, { x: -0.1, z: -0.1, y: Z, r: 0.27, h: 0.6 * s, renk: 0xd0b088, kusak: KIRMIZI });
    Y.silindir(0.2, 0.23, 0.03, 10, -0.1, Z + 0.6 * s * 0.12, -0.1, 'kumas', MAVI);
    Y.silindir(0.016, 0.02, 0.72 * s, 6, 0.29, Z, -0.3, 'kutuk', KUTUK); kafatasi(Y, 0.29, Z + 0.68 * s, -0.27, 1.5);
    if (!L) for (let i = 0; i < 3; i++) Y.kutu(0.012, 0.1, 0.006, 0.3 + i * 0.03, Z + 0.5 * s, -0.27, 'kumas', [KIRMIZI, ALTIN, MAVI][i]);
    for (let i = 0; i < 3; i++) { const a = i * 2.1; mizrak(Y, [0.3 + Math.cos(a) * 0.1, Z, 0.3 + Math.sin(a) * 0.1], [0.3 - Math.cos(a) * 0.03, Z + 0.52, 0.3 - Math.sin(a) * 0.03]); }
    geriliDeri(Y, -0.3, 0.34, Z, 0.26, 0.22, 0.2, 0xe0c49a, MAVI);
  } else {
    const x0 = -0.06, h = 0.44 * s;
    Y.prizma([[x0 - 0.28, 0], [x0 + 0.28, 0], [x0, h]], -0.32, 0.12, 'z', 0, Z, 0, 'deri', 0xa8805a);
    Y.prizma([[x0 - 0.08, 0], [x0 + 0.08, 0], [x0, h * 0.5]], 0.12, 0.126, 'z', 0, Z, 0, 'duz', KOYU);
    for (const zz of [-0.32, 0.12]) { Y.kiris([x0 - 0.28, Z, zz], [x0 + 0.094, Z + h + 0.14, zz], 0.022, 0.022, 'kutuk', KUTUK); Y.kiris([x0 + 0.28, Z, zz], [x0 - 0.094, Z + h + 0.14, zz], 0.022, 0.022, 'kutuk', KUTUK); }
    if (!L) for (let i = 0; i < 3; i++) { const t = 0.3 + i * 0.22; Y.kiris([x0 - 0.28 * (1 - t), Z + h * t, -0.325], [x0 - 0.28 * (1 - t), Z + h * t, 0.125], 0.024, 0.006, 'duz', i % 2 ? MAVI : KIRMIZI, { rz: 0 }); }
    for (const sx of [-1, 1]) { const p = [[sx * 0.15, 0], [sx * 0.2, 0.15], [sx * 0.15, 0.28], [sx * 0.05, 0.33]]; for (let i = 0; i < 3; i++) Y.kiris([x0 + p[i][0], Z + p[i][1], 0.2], [x0 + p[i + 1][0], Z + p[i + 1][1], 0.2], 0.04 - i * 0.008, 0.04 - i * 0.008, 'kemik', BEYAZ); }
    for (let i = 0; i < 2; i++) mizrak(Y, [0.34 + i * 0.06, Z, 0.32], [0.38 + i * 0.05, Z + 0.48, 0.12]);
    kafatasi(Y, 0.38, Z + 0.05, -0.32, 0.9, -0.4);
  }
}

// ===================== TOPLAYICI BARINAĞI (göçebe): alçak açık gölgelik, iri sepetler, toplanmış bitkiler =====================
export function toplayiciBarinagi(k, c, vr = 0) {
  const S = c.stil, { Z, Y } = ctx(k, 1), s = c.s, L = k.lod;
  const calilik = (x, z) => { for (let i = 0; i < 3; i++) Y.kure(0.06, x + (i - 1) * 0.06, Z + 0.06 + (i % 2) * 0.03, z + (i % 2) * 0.03, 'duz', [0x4f7a3a, 0x5a8a42][i % 2]); if (!L) for (let i = 0; i < 4; i++) Y.kure(0.016, x + (i - 1.5) * 0.05, Z + 0.1, z + 0.05, 'duz', 0xc0302a); };
  if (vr === 0) {
    for (const [x, z, h] of [[-0.32, -0.3, 0.27], [0.32, -0.3, 0.27], [-0.32, 0.12, 0.21], [0.32, 0.12, 0.21]]) { Y.kutu(0.03, h * s, 0.03, x, Z, z, 'kutuk', KUTUK); if (!L) for (const sx of [-1, 1]) Y.kutu(0.014, 0.05, 0.014, x + sx * 0.012, Z + h * s, z, 'kutuk', KUTUK, { rz: sx * 0.4 }); }
    Y.kutu(0.76, 0.035, 0.5, 0, Z + 0.225 * s, -0.09, 'saman', 0x9aa050, { rx: 0.12 });
    if (!L) for (let i = 0; i < 5; i++) Y.kure(0.07, -0.28 + i * 0.14, Z + 0.27 * s, -0.12 - (i % 2) * 0.1, 'duz', [0x5a8a3a, 0x6a9a44][i % 2], { sy: 0.4 });
    for (let i = 0; i < 6; i++) otDemeti(Y, -0.3 + i * 0.12, Z + 0.1 * s, 0.15, [0x7a9a4a, 0xa8854e, 0x9a6ad0][i % 3]);
    Y.kutu(0.4, 0.008, 0.22, 0, Z, -0.08, 'kumas', 0xb89860);
    buyukSepet(Y, -0.32, 0.36, Z, 1.8, 0xb03a2e); buyukSepet(Y, -0.04, 0.38, Z, 1.5, 0x6a3a8a); buyukSepet(Y, 0.28, 0.33, Z, 2.0, 0xe0a030);
  } else if (vr === 1) {
    Y.ekle(new THREE.SphereGeometry(0.32, 10, 5, 0, PI * 2, 0, PI / 2), -0.08, Z, -0.12, 'saman', 0x8a8a48, { yumusak: true, sy: 0.8 });
    if (!L) for (let i = 0; i < 4; i++) { const a = (i / 4) * PI; const c0 = Math.cos(a), s0 = Math.sin(a); for (let j = 0; j < 3; j++) { const t0 = (j / 3) * PI, t1 = ((j + 1) / 3) * PI; Y.kiris([-0.08 + Math.cos(t0) * 0.33 * c0, Z + Math.sin(t0) * 0.27, -0.12 + Math.cos(t0) * 0.33 * s0], [-0.08 + Math.cos(t1) * 0.33 * c0, Z + Math.sin(t1) * 0.27, -0.12 + Math.cos(t1) * 0.33 * s0], 0.016, 0.016, 'kutuk', KUTUK_A); } }
    Y.prizma(kemerProfil(0.17, 0.17, 4), 0, 0.03, 'z', -0.08, Z, 0.18, 'duz', KOYU);
    buyukSepet(Y, 0.22, 0.3, Z, 1.6, 0xb03a2e); buyukSepet(Y, 0.38, 0.34, Z, 1.5, 0x5a8a3a); buyukSepet(Y, 0.3, 0.42, Z + 0.15, 1.4, 0xe0a030);
    for (const x of [-0.42, -0.12]) Y.kutu(0.022, 0.28, 0.022, x, Z, 0.34, 'kutuk', KUTUK); Y.kutu(0.36, 0.014, 0.014, -0.27, Z + 0.27, 0.34, 'kutuk', KUTUK_A);
    for (let i = 0; i < 4; i++) otDemeti(Y, -0.38 + i * 0.075, Z + 0.17, 0.34, [0x7a9a4a, 0xc0a040, 0x9a6ad0, 0x5a8a3a][i]);
    calilik(0.36, -0.28);
  } else {
    for (let i = 0; i < 7; i++) { const a = PI + (i / 6) * PI; Y.kutu(0.19, (0.3 + (i % 2) * 0.04) * s, 0.03, Math.cos(a) * 0.38, Z, -0.02 + Math.sin(a) * 0.36, 'deri', [0xc49a6a, 0xa8805a][i % 2], { ry: PI / 2 - a, rx: 0.12 }); }
    if (!L) for (let i = 0; i < 5; i++) { const a = PI + ((i + 0.5) / 6) * PI; otDemeti(Y, Math.cos(a) * 0.33, Z + 0.2, -0.02 + Math.sin(a) * 0.31, [0x7a9a4a, 0x9a6ad0, 0xc0a040][i % 3]); }
    for (const [x, z, r] of [[-0.1, 0.05, 0xb89860], [0.16, 0.0, 0x9a7a50]]) Y.kutu(0.24, 0.008, 0.18, x, Z, z, 'kumas', r);
    for (const [x, z, r] of [[-0.14, 0.06, 0x7a4a2a], [0.16, 0.0, 0xb03a2e]]) Y.kure(0.07, x, Z + 0.01, z, 'duz', r, { sy: 0.45 });
    for (const [x, z] of [[-0.34, 0.32], [0.34, 0.26]]) { Y.silindir(0.095, 0.035, 0.24 * s, 10, x, Z, z, 'hasir', 0xb08850); Y.silindir(0.1, 0.1, 0.016, 10, x, Z + 0.22 * s, z, 'duz', OKR); Y.kure(0.08, x, Z + 0.24 * s, z, 'duz', 0x5a8a3a, { sy: 0.5 }); }
    for (let i = 0; i < 4; i++) { const x = -0.06 + i * 0.07, z = 0.38 - (i % 2) * 0.05; Y.silindir(0.01, 0.012, 0.06, 5, x, Z, z, 'duz', BEYAZ); Y.ekle(new THREE.SphereGeometry(0.035, 7, 3, 0, PI * 2, 0, PI / 2), x, Z + 0.055, z, 'duz', 0xc8302a); }
  }
}

// ===================== ODUNCU KAMPI (göçebe): çapraz baltalar, çıkıntılı sehpalar, iri kütük yığınları =====================
export function oduncuKampi(k, c, vr = 0) {
  const { Z, Y } = ctx(k, 1), s = c.s, L = k.lod;
  const kutuk = (x, z) => { Y.silindir(0.075, 0.085, 0.1, 9, x, Z, z, 'kutuk', 0xc9a66a); buyukBalta(Y, x - 0.02, z, Z + 0.06, 0.5, 0); buyukBalta(Y, x + 0.02, z, Z + 0.06, -0.5, 0); };
  const yonga = (x, z) => { if (!L) for (let i = 0; i < 6; i++) Y.kutu(0.03, 0.008, 0.018, x + (i % 3 - 1) * 0.05, Z, z + (i > 2 ? 0.04 : -0.02), 'kutuk', 0xd8b880, { ry: i * 1.1 }); };
  const sehpa = (x, z, h = 0.24) => { for (const sz of [-1, 1]) { Y.kiris([x - 0.09, Z, z + sz * 0.06], [x + 0.07, Z + h, z + sz * 0.06], 0.024, 0.024, 'kutuk', KUTUK); Y.kiris([x + 0.09, Z, z + sz * 0.06], [x - 0.07, Z + h, z + sz * 0.06], 0.024, 0.024, 'kutuk', KUTUK); } };
  if (vr === 0) {
    kutukYigini(Y, 0.0, -0.24, Z, 0.62, 4, 0.036);
    kutuk(0.24, 0.26); yonga(0.24, 0.38);
    for (const x of [-0.37, -0.03]) sehpa(x, 0.2, 0.24 * s);
    Y.ekle(new THREE.CylinderGeometry(0.042, 0.046, 0.56, 8), -0.2, Z + 0.2 * s, 0.2, 'kutuk', KUTUK_A, { rz: PI / 2 });
    for (const sx of [-1, 1]) Y.kure(0.038, -0.2 + sx * 0.28, Z + 0.2 * s, 0.2, 'kutuk', 0xc9a66a);
  } else if (vr === 1) {
    for (const x of [-0.26, 0.2]) sehpa(x, 0.12, 0.26 * s);
    Y.ekle(new THREE.CylinderGeometry(0.045, 0.05, 0.84, 8), -0.03, Z + 0.25 * s, 0.12, 'kutuk', KUTUK_A, { rz: PI / 2 });
    for (const sx of [-1, 1]) Y.kure(0.04, -0.03 + sx * 0.42, Z + 0.25 * s, 0.12, 'kutuk', 0xc9a66a);
    Y.silindir(0.018, 0.022, 0.72 * s, 6, 0.3, Z, -0.32, 'kutuk', KUTUK);
    buyukBalta(Y, 0.3, -0.31, Z + 0.4 * s, 0.6, 0, 1.3); buyukBalta(Y, 0.3, -0.31, Z + 0.4 * s, -0.6, 0, 1.3);
    flama(Y, 0.3, Z + 0.6 * s, -0.32, 0.16, 0.1, KIRMIZI, PI);
    kutukYigini(Y, -0.12, -0.3, Z, 0.5, 3, 0.034); yonga(0.1, 0.36);
  } else {
    const tx = -0.12, tz = -0.14, n = L ? 8 : 12;
    for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2; Y.kiris([tx + Math.cos(a) * 0.27, Z, tz + Math.sin(a) * 0.27], [tx + Math.cos(a) * 0.02, Z + 0.66 * s, tz + Math.sin(a) * 0.02], 0.04, 0.04, 'kutuk', i % 2 ? KUTUK_A : 0x8a6238); }
    Y.silindir(0.04, 0.05, 0.06, 6, tx, Z + 0.64 * s, tz, 'duz', KIRMIZI);
    kutukYigini(Y, 0.24, 0.3, Z, 0.36, 3, 0.03, PI / 2);
    kutuk(-0.24, 0.32); yonga(-0.1, 0.4);
  }
}

// ===================== TOTEM (göçebe): yükselen oyma yüz yığını, canlı boya =====================
export function totem(k, c, vr = 0) {
  const { Z, Y } = ctx(k, 1), s = c.s, L = k.lod;
  const ring = (r, n) => { for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2; Y.kure(0.05 + (i % 3) * 0.01, Math.cos(a) * r, Z + 0.035, Math.sin(a) * r, 'moloz', i % 2 ? 0xb4ae9e : 0x9a9486, { sy: 0.7 }); } };
  if (vr === 0) {
    ring(0.38, L ? 8 : 12);
    const katlar = [[KIRMIZI, 0.2, 0.19], [MAVI, 0.2, 0.18], [ALTIN, 0.19, 0.17], [YESIL, 0.18, 0.16]];
    let yy = Z;
    for (const [renk, h, w] of katlar) { totemYuzu(Y, 0, yy, 0, w, h * s, renk, 0); yy += h * s; }
    const kanat = (sx, renk, w) => Y.prizma(sx > 0 ? [[0.07, 0], [w, 0.1], [w - 0.03, 0.17], [0.07, 0.15]] : [[-0.07, 0], [-0.07, 0.15], [-(w - 0.03), 0.17], [-w, 0.1]], -0.02, 0.02, 'z', 0, yy - 0.2 * s, 0, 'kutuk', renk);
    for (const sx of [-1, 1]) { kanat(sx, KIRMIZI, 0.4); if (!L) Y.prizma(sx > 0 ? [[0.25, 0.06], [0.37, 0.12], [0.35, 0.165], [0.25, 0.15]] : [[-0.25, 0.06], [-0.25, 0.15], [-0.35, 0.165], [-0.37, 0.12]], 0.021, 0.024, 'z', 0, yy - 0.2 * s, 0, 'duz', ALTIN); }
    Y.koni(0.04, 0.12, 5, 0, yy - 0.11 * s, 0.13, 'kutuk', ALTIN, { rx: PI / 2 });
    Y.kutu(0.15, 0.05, 0.15, 0, yy, 0, 'kutuk', 0x1a1410); Y.koni(0.06, 0.1, 6, 0, yy + 0.05, 0, 'duz', KIRMIZI);
  } else if (vr === 1) {
    for (const sx of [-1, 1]) {
      let yy = Z; for (const [renk, h] of (sx < 0 ? [[KIRMIZI, 0.24], [ALTIN, 0.22], [MAVI, 0.22]] : [[MAVI, 0.24], [KIRMIZI, 0.22], [ALTIN, 0.22]])) { totemYuzu(Y, sx * 0.28, yy, 0, 0.15, h * s, renk, 0); yy += h * s; }
      Y.koni(0.05, 0.09, 5, sx * 0.28, Z + 0.68 * s + 0.07, 0, 'kutuk', 0x1a1410);
    }
    Y.kutu(0.78, 0.07, 0.09, 0, Z + 0.68 * s, 0, 'kutuk', KIRMIZI); Y.kutu(0.6, 0.025, 0.095, 0, Z + 0.68 * s + 0.023, 0, 'duz', ALTIN);
    for (const sx of [-1, 1]) Y.prizma([[0, 0], [sx * 0.1, 0.07], [0, 0.07]], -0.045, 0.045, 'z', sx * 0.39, Z + 0.68 * s, 0, 'kutuk', KIRMIZI);
    if (!L) for (let i = 0; i < 7; i++) Y.kutu(0.03, 0.12 + (i % 3) * 0.03, 0.006, -0.18 + i * 0.06, Z + 0.68 * s - 0.12 - (i % 3) * 0.03, 0.0, 'kumas', [KIRMIZI, ALTIN, MAVI, BEYAZ, YESIL, ALTIN, KIRMIZI][i]);
    atesHalka(Y, 0, 0.32, Z, 0.07, 6); ring(0.42, L ? 6 : 10);
  } else {
    for (let i = 0; i < 3; i++) Y.silindir(0.2 - i * 0.05, 0.24 - i * 0.05, 0.06, 8, 0, Z + i * 0.06, 0, 'moloz', [TAS, TAS_A, TAS][i], { yumusak: false });
    const ph = 0.6 * s;
    Y.silindir(0.065, 0.075, ph, 8, 0, Z + 0.18, 0, 'kutuk', 0x8a6238);
    totemYuzu(Y, 0, Z + 0.22, 0, 0.16, 0.2 * s, KIRMIZI, 0); totemYuzu(Y, 0, Z + 0.22 + 0.21 * s, 0, 0.15, 0.19 * s, MAVI, 0);
    for (const [yb, renk] of [[0.5, KIRMIZI], [0.58, ALTIN]]) Y.silindir(0.08, 0.08, 0.025, 8, 0, Z + 0.18 + yb * s, 0, 'duz', renk);
    kafatasi(Y, 0, Z + 0.18 + ph + 0.03, 0.02, 1.5);
    Y.kutu(0.6, 0.03, 0.03, 0, Z + 0.62 * s, 0, 'kutuk', KUTUK);
    for (const sx of [-1, 1]) for (let i = 0; i < (L ? 1 : 3); i++) Y.kutu(0.03, 0.16, 0.006, sx * (0.22 + i * 0.035), Z + 0.62 * s - 0.15, 0.02, 'kumas', [KIRMIZI, ALTIN, MAVI][i]);
    if (!L) for (const [x, z] of [[0.26, 0.24], [-0.26, 0.22], [0.0, 0.32]]) { Y.silindir(0.04, 0.03, 0.03, 8, x, Z, z, 'toprak', OKR); Y.kure(0.02, x, Z + 0.035, z, 'duz', 0xc0302a); }
  }
}

// ===================== ŞİFACI ÇADIRI (göçebe): desenli şifa çadırı, ot demetleri, kemik muskalar =====================
export function sifaciCadiri(k, c, vr = 0) {
  const S = c.stil, { Z, Y } = ctx(k, 1), s = c.s, L = k.lod;
  const kazan = (x, z) => { Y.silindir(0.06, 0.045, 0.06, 8, x, Z + 0.03, z, 'duz', 0x3a3632); for (let i = 0; i < 3; i++) Y.kiris([x + Math.cos(i * 2.1) * 0.07, Z, z + Math.sin(i * 2.1) * 0.07], [x, Z + 0.12, z], 0.01, 0.01, 'kutuk', KUTUK); Y.silindir(0.05, 0.05, 0.008, 8, x, Z + 0.085, z, 'duz', 0x5ad08a); dumanNokta(Y, x, Z + 0.1, z, 0.8); };
  const muska = (x0, x1, z, y) => { Y.kiris([x0, y, z], [x1, y, z], 0.008, 0.008, 'duz', 0xc8b890); const n = L ? 2 : 5; for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * (i + 0.5) / n; Y.kutu(0.004, 0.04, 0.004, x, y - 0.04, z, 'duz', 0xc8b890); if (i % 2) Y.kure(0.022, x, y - 0.06, z, 'kemik', KEMIK, { sy: 1.2 }); else Y.kutu(0.012, 0.05, 0.012, x, y - 0.09, z, 'kemik', KEMIK); } };
  if (vr === 0) {
    const r = 0.3, h = 0.68 * s, tx = -0.05, tz = -0.1;
    tipi(Y, { x: tx, z: tz, y: Z, r, h, renk: BEYAZ, kusak: MAVI });
    for (const [f, renk] of [[0.1, KIRMIZI], [0.5, ALTIN], [0.62, KIRMIZI]]) Y.silindir(r * (1 - f - 0.04) * 1.02, r * (1 - f) * 1.02, 0.03, 10, tx, Z + h * f, tz, 'kumas', renk);
    const egim = Math.atan(r / h), yf = 0.4;
    Y.silindir(0.07, 0.07, 0.01, 12, tx, Z + h * yf - 0.005, tz + r * (1 - yf) + 0.01, 'duz', ALTIN, { rx: PI / 2 - egim });
    Y.silindir(0.035, 0.035, 0.012, 10, tx, Z + h * yf - 0.006, tz + r * (1 - yf) + 0.013, 'duz', KIRMIZI, { rx: PI / 2 - egim });
    Y.kiris([-0.42, Z + 0.32, 0.26], [0.0, Z + 0.32, 0.36], 0.01, 0.01, 'kutuk', KUTUK_A);
    for (const x of [-0.42, 0.0]) Y.kutu(0.02, 0.33, 0.02, x, Z, x < 0 ? 0.26 : 0.36, 'kutuk', KUTUK);
    for (let i = 0; i < (L ? 3 : 5); i++) otDemeti(Y, -0.36 + i * 0.08, Z + 0.22, 0.28 + i * 0.018, [0x7a9a4a, 0x9a6ad0, 0xc0a040][i % 3]);
    muska(0.18, 0.44, 0.34, Z + 0.34); for (const x of [0.18, 0.44]) Y.kutu(0.02, 0.36, 0.02, x, Z, 0.34, 'kutuk', KUTUK);
    kazan(0.34, 0.08);
  } else if (vr === 1) {
    keceYurt(Y, { x: -0.08, z: -0.12, y: Z, r: 0.27, duvar: 0.19 * s, cati: 0.28 * s, kece: BEYAZ, catiR: 0xe8ddc4, bant: YESIL, desen: [BEYAZ, KIRMIZI], kapi: YESIL });
    for (const zz of [0.3, 0.42]) { Y.kutu(0.3, 0.035, 0.08, -0.22, Z, zz, 'toprak', 0x5a4028); for (let q = 0; q < (L ? 2 : 5); q++) { Y.kutu(0.012, 0.05, 0.012, -0.34 + q * 0.06, Z + 0.035, zz, 'duz', 0x4a7a32); Y.kure(0.02, -0.34 + q * 0.06, Z + 0.09, zz, 'duz', [0x9a6ad0, 0xe0b04a, 0xd04a5a, 0xf2eee4, 0x5ad08a][q]); } }
    Y.silindir(0.016, 0.02, 0.62 * s, 6, 0.34, Z, -0.3, 'kutuk', KUTUK); Y.kure(0.04, 0.34, Z + 0.64 * s, -0.3, 'kemik', KEMIK, { sy: 1.2 });
    Y.kutu(0.3, 0.02, 0.02, 0.34, Z + 0.52 * s, -0.3, 'kutuk', KUTUK_A); muska(0.22, 0.46, -0.29, Z + 0.52 * s);
    kazan(0.3, 0.3); otDemeti(Y, 0.18, Z, 0.4, 0x7a9a4a);
  } else {
    const a0 = 0.24, n = 6, cx = -0.04, cz = -0.08;
    for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2 + PI / 6; if (Math.abs(Math.sin(a) - 1) < 1e-6) continue; Y.kutu(0.28, 0.22 * s, 0.025, cx + Math.cos(a) * a0, Z, cz + Math.sin(a) * a0, 'deri', [BEYAZ, 0x5a9ab8, 0xd8b890][i % 3], { ry: PI / 2 - a }); if (!L) Y.kutu(0.055, 0.055, 0.01, cx + Math.cos(a) * (a0 + 0.016), Z + 0.08 * s, cz + Math.sin(a) * (a0 + 0.016), 'duz', i % 2 ? KIRMIZI : ALTIN, { rz: PI / 4, ry: PI / 2 - a }); }
    Y.kutu(0.13, 0.17 * s, 0.03, cx, Z, cz + a0, 'duz', KOYU); Y.kutu(0.2, 0.03, 0.035, cx, Z + 0.17 * s, cz + a0, 'duz', YESIL);
    Y.koni(0.34, 0.36 * s, 6, cx, Z + 0.22 * s, cz, 'deri', 0x9a7a50, { ry: PI / 6 });
    Y.koni(0.12, 0.13 * s, 6, cx, Z + 0.22 * s + 0.23 * s, cz, 'kumas', YESIL, { ry: PI / 6 });
    for (let i = 0; i < (L ? 3 : 7); i++) { const a = PI * 0.15 + (i / 6) * PI * 0.7; otDemeti(Y, cx + Math.cos(a) * 0.3, Z + 0.12 * s, cz + Math.sin(a) * 0.3, [0x7a9a4a, 0x9a6ad0, 0xc0a040][i % 3]); }
    for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; Y.kure(0.035, 0.3 + Math.cos(a) * 0.12, Z + 0.025, 0.3 + Math.sin(a) * 0.12, 'moloz', [0x7ab8c8, 0xb4ae9e][i % 2], { sy: 0.7 }); }
    kazan(0.3, 0.3); muska(-0.44, -0.2, 0.36, Z + 0.3); for (const x of [-0.44, -0.2]) Y.kutu(0.02, 0.32, 0.02, x, Z, 0.36, 'kutuk', KUTUK);
  }
}

// ===================== TAŞ OCAĞI (taş devri 2×2): basamaklı kaya yüzü, göze batan kesme bloklar =====================
export function tasOcagi(k, c, vr = 0) {
  const { Z, Y } = ctx(k, 2), s = c.s, L = k.lod;
  const blok = (x, z, y, w, h, d, ry = 0, renk = BLOK) => { Y.kutu(w, h, d, x, y, z, 'tasBlok', renk, { ry }); if (!L) Y.kutu(w * 0.6, 0.016, 0.004, x, y + h * 0.55, z + d / 2 + 0.002, 'duz', OKR, { ry }); };
  const yigin = (x, z) => { for (let i = 0; i < 3; i++) blok(x - 0.18 + i * 0.18, z, Z, 0.16, 0.11, 0.14, 0, [BLOK, 0xccc4ae, BLOK][i]); for (let i = 0; i < 2; i++) blok(x - 0.09 + i * 0.18, z, Z + 0.11, 0.16, 0.11, 0.14, 0, 0xe0d8c4); blok(x, z, Z + 0.22, 0.16, 0.11, 0.14, 0, 0xd0c8b2); };
  const kizak = (x, z, ry, w = 0.36, h = 0.18, d = 0.22, renk = BLOK) => { const A = Y.alt(x, z, ry); for (let i = 0; i < 3; i++) A.silindir(0.03, 0.03, 0.34, 7, -0.12 + i * 0.12, Z - 0.14, 0, 'kutuk', KUTUK_A, { rx: PI / 2 }); A.kutu(w, h, d, 0, Z + 0.058, 0, 'tasBlok', renk); if (!L) A.kutu(w * 0.5, 0.02, 0.004, 0, Z + 0.058 + h * 0.5, d / 2 + 0.002, 'duz', OKR); };
  if (vr === 0) {
    kayaYuzu(Y, null, { x: 0, z: -0.62, y: Z, w: 1.8, d: 0.62, h: 0.72 * s, adim: 4 });
    for (let i = 0; i < 4; i++) for (let j = 0; j < (L ? 2 : 4); j++) blok((-0.54 + j * 0.36 + (i % 2) * 0.1) * (1 - 0.18 * i), -0.31 - 0.0992 * i + 0.012, Z + (0.72 * s / 4) * i + 0.01, 0.2, 0.15 * s, 0.03, 0, i % 2 ? 0xd0c8b2 : BLOK);
    if (!L) for (let i = 0; i < 6; i++) Y.kure(0.1 + (i % 3) * 0.03, -0.75 + i * 0.3, Z + 0.72 * s, -0.75 + (i % 2) * 0.08, 'moloz', [TAS, TAS_K][i % 2], { sy: 0.6 });
    yigin(0.45, 0.35); kizak(-0.35, 0.3, 0.2);
    Y.kiris([-0.1, Z, 0.55], [-0.3, Z + 0.2, 0.34], 0.03, 0.03, 'kutuk', KUTUK);
    cakmakTasi(Y, 0.05, 0.62, Z, 8, 1.5); cakmakTasi(Y, -0.7, 0.62, Z, 6, 1.3);
  } else if (vr === 1) {
    const kat = [[0.62, 1.3, -0.62, -0.1], [0.46, 1.05, -0.68, -0.12], [0.3, 0.72, -0.74, -0.14]];
    kat.forEach(([w, d, x, z], i) => Y.kutu(w, 0.25 * s, d, x, Z + i * 0.25 * s, z, 'moloz', carp(TAS, 0.9 + i * 0.08)));
    kat.forEach(([w, d, x, z], i) => { for (let j = 0; j < (L ? 1 : 3); j++) Y.kutu(0.03, 0.17 * s, 0.2, x + w / 2 + 0.006, Z + i * 0.25 * s + 0.03, z - d * 0.3 + j * d * 0.3, 'tasBlok', j % 2 ? 0xd0c8b2 : BLOK); });
    const tx = 0.12, tz = -0.08, th = 0.88 * s;
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.4; Y.kiris([tx + Math.cos(a) * 0.4, Z, tz + Math.sin(a) * 0.4], [tx, Z + th, tz], 0.04, 0.04, 'kutuk', KUTUK); }
    Y.kutu(0.08, 0.06, 0.08, tx, Z + th - 0.03, tz, 'duz', KIRMIZI);
    Y.kiris([tx, Z + th - 0.03, tz], [tx, Z + 0.4, tz], 0.012, 0.012, 'duz', 0xc8b890);
    Y.kutu(0.3, 0.16, 0.22, tx, Z + 0.25, tz, 'tasBlok', BLOK, { ry: 0.3 });
    yigin(0.52, 0.45); for (let i = 0; i < 2; i++) blok(0.6, -0.4 + i * 0.22, Z, 0.24, 0.13, 0.18, 0.2);
    cakmakTasi(Y, -0.1, 0.6, Z, 8, 1.5);
  } else {
    const kaya = (x, z, r, ry, ac = 0.05) => { for (const sx of [-1, 1]) Y.ekle(new THREE.DodecahedronGeometry(r), x + sx * (r * 0.32 + ac), Z + r * 0.62, z, 'moloz', sx < 0 ? TAS : TAS_K, { sx: 0.62, sy: 0.85, ry }); if (!L) for (let i = 0; i < 2; i++) Y.kutu(0.025, 0.07, 0.05, x, Z + r * (0.9 + i * 0.3), z, 'kutuk', 0xc9a66a); };
    kaya(-0.5, -0.5, 0.34, 0.2); kaya(0.35, -0.6, 0.28, -0.3, 0.04); kaya(0.7, 0.05, 0.2, 0.6, 0.03);
    dikiliTas(Y, -0.1, -0.2, Z, 0.2, 0.9 * s, 0.13, 0.15, BLOK);
    kizak(-0.05, 0.42, 0.1, 0.72, 0.14, 0.2, 0xccc4ae);
    yigin(-0.6, 0.35); cakmakTasi(Y, 0.45, 0.45, Z, 9, 1.6); cakmakTasi(Y, 0.15, -0.05, Z, 6, 1.3);
  }
}

// ===================== BALIKÇI SIĞINAĞI (taş devri): su kıyısı saman sundurma, büyük ağ, balık, şamandıra =====================
export function balikciSiginagi(k, c, vr = 0) {
  const { Z, Y } = ctx(k, 1), s = c.s, L = k.lod;
  const kano = (x, z, ry) => { const A = Y.alt(x, z, ry); A.prizma([[-0.17, 0.045], [0.17, 0.045], [0.14, 0.0], [-0.14, 0.0]], -0.05, 0.05, 'z', 0, Z, 0, 'kutuk', 0x8a5a32); A.kutu(0.26, 0.01, 0.07, 0, Z + 0.04, 0, 'duz', 0x3a2618); A.koni(0.05, 0.1, 4, 0.19, Z + 0.025, 0, 'kutuk', 0x8a5a32, { rz: -PI / 2 }); };
  const samandira = (x, z, y, n, w) => { for (let i = 0; i < n; i++) Y.kure(0.025, x - w / 2 + (w * i) / Math.max(1, n - 1), y, z, 'duz', i % 2 ? ALTIN : KIRMIZI, { det: 1 }); };
  const balikIpi = (x0, x1, z, y, n) => { Y.kiris([x0, y, z], [x1, y, z], 0.01, 0.01, 'kutuk', KUTUK_A); for (let i = 0; i < (L ? 2 : n); i++) balik(Y, x0 + (x1 - x0) * (i + 0.5) / n, y - 0.05, z + 0.01, i % 2 ? 0x9ab0c0 : 0xc8d4dc); };
  const buyukAg = (x, z, ry, w = 0.42, h = 0.34) => { agCercevesi(Y, x, z, Z, w, h, ry); const A = Y.alt(x, z, ry); for (let i = 0; i < 4; i++) A.kure(0.03, -w / 2 + 0.05 + i * (w - 0.1) / 3, Z + h + 0.07, 0.01, 'duz', i % 2 ? ALTIN : KIRMIZI, { det: 1 }); };
  if (vr === 0) {
    const kx = -0.04;
    Y.prizma([[-0.36, 0], [-0.02, 0], [-0.02, 0.36 * s]], -0.24, 0.24, 'x', kx, Z, 0, 'duz', 0x2a2018);
    Y.kiris([kx, Z, -0.38], [kx, Z + 0.4 * s, 0.0], 0.62, 0.045, 'saman', SAMAN_K);
    for (const sx of [-1, 1]) Y.kutu(0.03, 0.38 * s, 0.03, kx + sx * 0.26, Z, -0.02, 'kutuk', KUTUK);
    if (!L) for (let i = 0; i < 4; i++) Y.kure(0.035, kx - 0.21 + i * 0.14, Z + 0.17 * s + (i % 2) * 0.04, -0.2 + (i % 2) * 0.04, 'moloz', TAS_A, { sy: 0.7 });
    suBirikintisi(Y, 0.24, 0.3, Z, 0.2); kano(0.24, 0.3, 0.4); samandira(0.24, 0.42, Z + 0.015, L ? 1 : 3, 0.2);
    buyukAg(-0.32, 0.3, 0.35);
    balikIpi(kx - 0.24, kx + 0.24, 0.0, Z + 0.33 * s, 5);
  } else if (vr === 1) {
    suBirikintisi(Y, 0.05, 0.16, Z, 0.36);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) Y.kutu(0.035, 0.22, 0.035, -0.06 + sx * 0.17, Z, -0.12 + sz * 0.14, 'kutuk', KUTUK);
    Y.kutu(0.44, 0.03, 0.36, -0.06, Z + 0.2, -0.12, 'tahta', 0x8a6a44);
    Y.kutu(0.36, 0.17, 0.28, -0.06, Z + 0.23, -0.14, 'hasir', 0x9a8a50);
    Y.kutu(0.1, 0.12, 0.02, -0.06, Z + 0.23, 0.0, 'duz', KOYU);
    Y.silindir(0.0, 0.34, 0.3 * s, 4, -0.06, Z + 0.38, -0.14, 'saman', SAMAN_K, { ry: PI / 4, yumusak: false });
    Y.kiris([-0.06, Z + 0.2, 0.05], [-0.06, Z, 0.3], 0.08, 0.016, 'tahta', 0x8a6a44);
    kano(0.25, 0.32, 0.5); buyukAg(-0.36, 0.3, 0.5, 0.36, 0.3); samandira(0.15, 0.08, Z + 0.015, L ? 1 : 4, 0.3);
    balikIpi(0.14, 0.44, -0.36, Z + 0.3, 4); for (const x of [0.14, 0.44]) Y.kutu(0.02, 0.32, 0.02, x, Z, -0.36, 'kutuk', KUTUK);
  } else {
    tasKulube(Y, { x: -0.16, z: -0.16, y: Z, r: 0.2, taban: 0.05, duvar: 0.1, cat: 0.32 * s, saman: 0x8a9a5a, okr: false });
    for (const [x, z, ry] of [[0.28, -0.22, 0.3], [0.32, 0.02, -0.2]]) { const A = Y.alt(x, z, ry); A.ekle(new THREE.CylinderGeometry(0.02, 0.09, 0.28, 9, 1, true), 0, Z + 0.09, 0, 'hasir', 0xb08850, { rz: PI / 2 }); A.silindir(0.092, 0.092, 0.02, 9, 0.13, Z + 0.08, 0, 'duz', KUTUK, { rz: PI / 2 }); }
    buyukAg(-0.18, 0.32, 0.0, 0.5, 0.36);
    suBirikintisi(Y, 0.28, 0.32, Z, 0.17); samandira(0.28, 0.32, Z + 0.015, L ? 1 : 3, 0.18);
    balikIpi(0.12, 0.46, -0.42, Z + 0.28, 4); for (const x of [0.12, 0.46]) Y.kutu(0.02, 0.3, 0.02, x, Z, -0.42, 'kutuk', KUTUK);
  }
}

// ===================== MAĞARA RESMİ YERİ (taş devri 2×2): dramatik kaya duvar, iri okr el izleri, hayvan resimleri =====================
export function magaraResmi(k, c, vr = 0) {
  const { Z, Y } = ctx(k, 2), s = c.s, L = k.lod;
  const boyaKap = (x, z) => { for (let i = 0; i < 3; i++) { Y.silindir(0.035, 0.028, 0.035, 8, x + i * 0.08, Z, z, 'toprak', 0x6a4a30); Y.silindir(0.03, 0.03, 0.006, 8, x + i * 0.08, Z + 0.032, z, 'duz', [OKR, ALTIN, 0x1a1410][i]); } };
  if (vr === 0) {
    const zf = -0.36, h = 0.68 * s;
    Y.kutu(1.6, h, 0.24, 0, Z, zf - 0.12, 'moloz', 0xb8ae9c);
    for (const sx of [-1, 1]) dikiliTas(Y, sx * 0.82, zf - 0.1, Z, 0.26, h + 0.24, 0.26, sx * 0.2, TAS_K);
    for (let i = 0; i < (L ? 3 : 6); i++) Y.kure(0.16 + (i % 3) * 0.04, -0.62 + i * (L ? 0.62 : 0.25), Z + h - 0.02, zf - 0.16, 'moloz', [TAS, TAS_K, 0x9a8e7e][i % 3], { sy: 0.6 });
    const A = Y.alt(0, zf, 0);
    A.kutu(1.36, h * 0.74, 0.012, 0, Z + 0.08, 0.002, 'duz', 0xdccab0);
    hayvanResmi(A, -0.38, Z + 0.3 * s, 0.012, 1.7, 'bizon'); hayvanResmi(A, 0.26, Z + 0.24 * s, 0.012, 1.3, 'geyik', 0x3a2414, ALTIN);
    elIzi(A, -0.04, Z + 0.4 * s, 0.012, 1.6); elIzi(A, 0.5, Z + 0.46 * s, 0.012, 1.5); elIzi(A, -0.56, Z + 0.14, 0.012, 1.4, 0xd05a2a);
    if (!L) elIzi(A, 0.1, Z + 0.14, 0.012, 1.2, 0xd05a2a);
    alev(Y, 0.0, Z + 0.02, 0.32, 1.1); for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; Y.kure(0.04, Math.cos(a) * 0.13, Z + 0.03, 0.32 + Math.sin(a) * 0.13, 'moloz', 0x7d7870); }
    boyaKap(-0.6, 0.4); for (const [x, z] of [[-0.3, 0.6], [0.36, 0.58]]) kutukTomruk(Y, x, z, Z, 0.26, 0.3);
  } else if (vr === 1) {
    Y.ekle(new THREE.SphereGeometry(0.66, 12, 6, 0, PI * 2, 0, PI / 2), 0, Z, -0.36, 'moloz', 0xb3ad9f, { yumusak: true, sx: 1.25, sy: 0.85 });
    if (!L) for (let i = 0; i < 5; i++) Y.kure(0.14, -0.6 + i * 0.3, Z + 0.32 + (i % 2) * 0.1, -0.5 - (i % 2) * 0.1, 'moloz', [TAS, TAS_K][i % 2], { sy: 0.65 });
    Y.prizma(kemerProfil(0.46, 0.44 * s, 6), 0, 0.03, 'z', 0, Z, 0.24, 'duz', 0x0e0a08);
    for (const sx of [-1, 1]) Y.kutu(0.13, 0.46 * s, 0.14, sx * 0.295, Z, 0.23, 'moloz', TAS_K);
    Y.kutu(0.78, 0.12, 0.17, 0, Z + 0.44 * s, 0.22, 'moloz', TAS);
    for (const sx of [-1, 1]) {
      const A = dikiliTas(Y, sx * 0.64, 0.14, Z, 0.42, 0.62 * s, 0.1, -sx * 0.35, 0xb0a690);
      hayvanResmi(A, -0.05, Z + 0.36 * s, 0.052, 1.1, sx < 0 ? 'bizon' : 'geyik'); elIzi(A, 0.02, Z + 0.1, 0.052, 1.3);
      Y.silindir(0.016, 0.02, 0.46 * s, 6, sx * 0.45, Z, 0.4, 'kutuk', KUTUK); Y.silindir(0.035, 0.03, 0.04, 7, sx * 0.45, Z + 0.46 * s, 0.4, 'duz', 0x3a2a1e); alev(Y, sx * 0.45, Z + 0.49 * s, 0.4, 0.55, false);
    }
    const B = Y.alt(0, 0.305, 0); for (const sx of [-1, 1]) elIzi(B, sx * 0.295 - 0.03, Z + 0.22 * s, 0.0, 1.1);
    boyaKap(-0.1, 0.62);
  } else {
    for (let i = 0; i < 5; i++) {
      const a = PI + 0.25 + (i / 4) * (PI - 0.5), r = 0.72, h = (0.5 + (i % 2 ? 0 : 0.18) + (i === 2 ? 0.12 : 0)) * s;
      const x = Math.cos(a) * r, z = 0.05 + Math.sin(a) * r * 0.85;
      const A = dikiliTas(Y, x, z, Z, 0.36, h, 0.12, Math.atan2(-x, -(z - 0.05)), [0xa8a08c, 0x9a9486][i % 2]);
      if (i % 2) elIzi(A, 0, Z + h * 0.45, 0.062, 1.5); else hayvanResmi(A, -0.04, Z + h * 0.5, 0.062, 1.0, i === 2 ? 'bizon' : 'geyik');
      if (!L) A.kutu(0.26, 0.018, 0.004, 0, Z + h * 0.16, 0.062, 'duz', OKR);
    }
    alev(Y, 0.0, Z + 0.02, 0.15, 1.2); for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2; Y.kure(0.045, Math.cos(a) * 0.15, Z + 0.03, 0.15 + Math.sin(a) * 0.15, 'moloz', 0x7d7870); }
    for (const [x, z, r] of [[-0.42, 0.5, KIRMIZI], [0.42, 0.5, 0xd8b890]]) Y.kutu(0.3, 0.01, 0.2, x, Z, z, 'deri', r, { ry: x });
    boyaKap(0.2, 0.62);
  }
}
