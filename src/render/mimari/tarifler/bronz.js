// Bronz çağı yapıları (bronz stil paketi, R04a): Kerpiç Ev, Kil Ocağı, Maden Ocağı, Pazar Yeri, Kuyu, Mabet. Her biri 3 varyant.
// Mezopotamya/Hitit kerpiç kenti dili: kalın kerpiç kütle + düz dam + korkuluk, dışa taşan kiriş uçları, hasır gölgelik,
// terrakota/okr ve mavi sırlı çini aksan, basamaklı mabet. Ortak kerpiç parçaları burada dışa verilir (merkez/atölye/çiftlik/savunma kullanır).
import * as THREE from 'three';
import { Yerel, kemerProfil } from '../geometri.js';
import { komurYigini, atesNokta, dumanNokta } from '../parcalar_atolye.js';
import { kup } from '../parcalar_tarim.js';
import { cuvalYigini, arabaKasa } from '../parcalar_su.js';
import { kuyu as kuyuGovde } from '../parcalar_avlu.js';
import { alev, flama } from '../parcalar_ilkel.js';

export const VARYANT_ADET = 3;
const PI = Math.PI;
export const carp = (hex, f) => new THREE.Color(hex).multiplyScalar(f).getHex();

// ---------- Ortak bronz parçaları ----------
export const BRZ = {
  cini: 0x2a8fa8, ciniK: 0x1f5f7a, okr: 0xd08a3a, terra: 0xb8643a, hasir: 0xd9bc78, hasirK: 0xc2a160,
  altin: 0xe2b23a, koyu: 0x1c1410, kirmizi: 0xb8322a, bakir: 0xc8743a, malakit: 0x3aa088, su: 0x3f9cc0, tunc: 0xb08a3a,
};
export const ciniRenk = (S) => S.cini ?? BRZ.cini;

/** Kerpiç kütle: taş taban, kalın gövde, düz dam + korkuluk, çini kuşak, +z ve +x cepheden taşan kiriş uçları. Dönüş: dam üstü y. */
export function kerpicKutle(Y, S, o) {
  const { x = 0, z = 0, y, w, d, h, ry = 0, renk = S.siva[0], par = 0.05, kiris = 2, kusak = true, kaide = true } = o;
  const A = Y.alt(x, z, ry), L = Y.k.lod, t = 0.03, y0 = kaide ? y + 0.03 : y, yt = y0 + h;
  if (kaide) A.kutu(w + 0.03, 0.03, d + 0.03, 0, y, 0, 'tasBlok', S.tasAcik);
  A.kutu(w, h, d, 0, y0, 0, 'kerpic', renk);
  if (par) {
    const pr = carp(renk, 1.06);
    for (const sz of [-1, 1]) A.kutu(w + 0.012, par, t, 0, yt, sz * (d / 2 - t / 2 + 0.006), 'kerpic', pr);
    for (const sx of [-1, 1]) A.kutu(t, par, d - 2 * t + 0.012, sx * (w / 2 - t / 2 + 0.006), yt, 0, 'kerpic', pr);
  }
  if (kusak && !L) { A.kutu(w + 0.006, 0.024, 0.006, 0, yt - 0.08, d / 2, 'duz', ciniRenk(S)); A.kutu(0.006, 0.024, d + 0.006, w / 2, yt - 0.08, 0, 'duz', ciniRenk(S)); }
  if (kiris && !L) {
    const yk = yt - 0.07, n = Math.max(2, Math.round(w / 0.12));
    for (let i = 0; i < n; i++) A.silindir(0.014, 0.014, 0.07, 5, -w / 2 + (i + 0.5) * (w / n), yk, d / 2, 'kutuk', S.kirisAcik, { rx: PI / 2 });
    if (kiris > 1) { const m = Math.max(2, Math.round(d / 0.12)); for (let i = 0; i < m; i++) A.silindir(0.014, 0.014, 0.07, 5, w / 2, yk, -d / 2 + (i + 0.5) * (d / m), 'kutuk', S.kirisAcik, { rz: PI / 2 }); }
  }
  return yt;
}
/** Kapı (+z'ye bakar, z = duvar yüzü): ahşap kanat + kalın lento; `cini` ise mavi sırlı çerçeve. */
export function kapiK(Y, S, x, z, y, w = 0.12, h = 0.19, ry = 0, cini = false) {
  const A = Y.alt(x, z, ry);
  if (cini) A.kutu(w + 0.05, h + 0.035, 0.012, 0, y, 0.004, 'duz', ciniRenk(S), { arka: true });
  A.kutu(w, h, 0.02, 0, y, 0.008, 'tahta', S.kapi, { arka: true });
  A.kutu(w + 0.08, 0.026, 0.045, 0, y + h + (cini ? 0.035 : 0), 0.012, 'kutuk', S.kiris);
}
/** Küçük pencere/havalandırma deliği + ahşap lento (+z'ye bakar). */
export function pencK(Y, S, x, y, z, ry = 0) {
  const A = Y.alt(x, z, ry);
  A.kutu(0.05, 0.065, 0.012, 0, y, 0.004, 'duz', BRZ.koyu, { arka: true });
  A.kutu(0.085, 0.014, 0.03, 0, y + 0.065, 0.008, 'kutuk', S.kiris, { arka: true });
}
/** Hasır gölgelik: dört direk, arkaya yükselen kamış örtü. */
export function hasirTente(Y, S, o) {
  const { x = 0, z = 0, y, w, d, h, ry = 0, egim = 0.04 } = o, A = Y.alt(x, z, ry);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) A.kutu(0.022, h + (sz < 0 ? egim : 0), 0.022, sx * (w / 2 - 0.02), y, sz * (d / 2 - 0.02), 'kutuk', S.kiris);
  A.kutu(w + 0.04, 0.016, d + 0.04, 0, y + h + egim / 2 - 0.006, 0, 'saman', BRZ.hasir, { rx: Math.atan2(egim, d) });
  if (!Y.k.lod) for (const sz of [-1, 1]) A.kutu(w + 0.02, 0.018, 0.018, 0, y + h + (sz < 0 ? egim : 0) - 0.02, sz * (d / 2 - 0.02), 'kutuk', S.kirisAcik);
}
/** Dama dayalı ahşap merdiven: ayak yerel +z'de, tepe yerel z=0'da. */
export function merdivenK(Y, x, z, y, h, ry = 0) {
  const A = Y.alt(x, z, ry), n = Math.max(3, Math.round(h / 0.07));
  for (const sx of [-1, 1]) A.kiris([sx * 0.04, y, 0.1], [sx * 0.04, y + h, 0], 0.014, 0.014, 'kutuk', 0x7a5232);
  if (!Y.k.lod) for (let i = 0; i < n; i++) { const f = (i + 0.6) / n; A.kutu(0.09, 0.01, 0.012, 0, y + f * h - 0.005, 0.1 * (1 - f), 'kutuk', 0x7a5232); }
}
/** Basamaklı mazgal (Mezopotamya dişleri) dikdörtgen çevre boyunca. */
export function mazgalK(Y, S, o) {
  const { x = 0, z = 0, y, w, d, renk = S.siva[0], ry = 0, ara = 0.075, basamak = true } = o, A = Y.alt(x, z, ry), L = Y.k.lod, r = carp(renk, 1.06);
  const dis = (px, pz) => { A.kutu(0.045, 0.045, 0.045, px, y, pz, 'kerpic', r); if (basamak && !L) A.kutu(0.024, 0.026, 0.045, px, y + 0.045, pz, 'kerpic', r); };
  const nx = Math.max(2, Math.round(w / ara)), nz = Math.max(2, Math.round(d / ara));
  for (let i = 0; i <= nx; i++) for (const sz of [-1, 1]) dis(-w / 2 + (i * w) / nx, (sz * d) / 2);
  for (let i = 1; i < nz; i++) for (const sx of [-1, 1]) dis((sx * w) / 2, -d / 2 + (i * d) / nz);
}
/** Şaduf (karşı ağırlıklı su kaldıracı): kerpiç ayak, uzun kol, çamur topu ağırlık, kova. Kol yerel +x'e uzanır. */
export function sadufK(Y, S, x, z, y, ry = 0, b = 1) {
  const A = Y.alt(x, z, ry), H = 0.3 * b;
  A.kutu(0.045, H, 0.045, 0, y, 0, 'kerpic', S.siva[0]);
  A.kutu(0.014, 0.05, 0.06, 0, y + H, 0, 'kutuk', S.kiris);
  A.kiris([-0.16 * b, y + H - 0.06 * b, 0], [0.34 * b, y + H + 0.14 * b, 0], 0.018, 0.018, 'kutuk', S.kirisAcik);
  A.kure(0.05 * b, -0.17 * b, y + H - 0.08 * b, 0, 'kerpic', BRZ.terra);
  if (!Y.k.lod) { A.kutu(0.004, 0.14 * b, 0.004, 0.34 * b, y + H, 0, 'duz', 0xb09a70); A.silindir(0.028, 0.02, 0.045, 6, 0.34 * b, y + H - 0.045, 0, 'hasir', BRZ.hasirK); }
}
/** Hurma ağacı: hafif eğik gövde, sarkık yaprak tacı (kahraman siluet öğesi). */
export function hurmaK(Y, x, z, y, b = 1, ry = 0) {
  const A = Y.alt(x, z, ry), H = 0.5 * b, L = Y.k.lod, tx = 0.05 * b;
  A.kiris([0, y, 0], [tx * 0.4, y + H * 0.5, 0], 0.035 * b, 0.035 * b, 'kutuk', 0x8a6a44);
  A.kiris([tx * 0.4, y + H * 0.5, 0], [tx, y + H, 0], 0.03 * b, 0.03 * b, 'kutuk', 0x8a6a44);
  A.kure(0.03 * b, tx, y + H, 0, 'duz', 0xb4421f);
  const n = L ? 5 : 7;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * PI * 2 + 0.3, c = Math.cos(a), s = Math.sin(a), r = 0.2 * b, yp = [0x4f8a3a, 0x5f9a42, 0x6aa84a][i % 3];
    const ort = [tx + c * r * 0.5, y + H + 0.04 * b, s * r * 0.5], uc = [tx + c * r, y + H - 0.07 * b, s * r];
    if (L) A.kiris([tx, y + H, 0], uc, 0.05 * b, 0.01, 'duz', yp);
    else { A.kiris([tx, y + H, 0], ort, 0.055 * b, 0.01, 'duz', yp); A.kiris(ort, uc, 0.045 * b, 0.01, 'duz', yp); }
  }
}
/** Sığır postu biçimli bakır/tunç külçe yığını. */
export function kulceYigini(Y, x, z, y, n = 4) {
  for (let i = 0; i < n; i++) Y.kutu(0.075, 0.013, 0.045, x, y + i * 0.013, z, 'duz', i % 2 ? BRZ.bakir : BRZ.tunc, { ry: (i % 2) * (PI / 2) + 0.1 });
}
/** Basamaklı (çıkıntılı-girintili) cephe payandaları: kerpiç tapınak dili. +z yüzünde. */
export function payandalar(Y, S, x, z, y, w, h, n, renk = S.siva[0]) {
  if (Y.k.lod) return;
  for (let i = 0; i < n; i++) Y.kutu(0.04, h, 0.025, x - w / 2 + ((i + 0.5) * w) / n, y, z + 0.0125, 'kerpic', carp(renk, 1.07));
}

// ===================== KERPİÇ EV (1×1) =====================
export function kerpicEv(k, c, vr = 0) {
  const S = c.stil, Z = k.kaide(1, 'tas'), Y = new Yerel(k, 0, 0, 0, 0), s = c.s, L = k.lod;
  const siva = S.siva[vr % S.siva.length], cn = ciniRenk(S);
  if (vr === 0) {
    // AVLULU DAM EVİ: tek kat, damda hasır gölgelik, yan merdiven, önde alçak avlu duvarı
    const yt = kerpicKutle(Y, S, { z: -0.1, y: Z, w: 0.58, d: 0.42, h: 0.27 * s, renk: siva });
    kapiK(Y, S, -0.12, 0.11, Z + 0.03, 0.11, 0.18, 0, true); pencK(Y, S, 0.13, Z + 0.15, 0.11); pencK(Y, S, 0.29, Z + 0.15, -0.1, PI / 2);
    hasirTente(Y, S, { x: -0.1, z: -0.16, y: yt, w: 0.3, d: 0.22, h: 0.12 });
    merdivenK(Y, 0.31, 0.0, Z, yt - Z + 0.04, PI / 2);
    for (const sx of [-1, 1]) Y.kutu(0.17, 0.08, 0.04, sx * 0.21, Z, 0.36, 'kerpic', carp(siva, 1.04));
    Y.kutu(0.04, 0.08, 0.24, -0.36, Z, 0.24, 'kerpic', carp(siva, 1.04));
    kup(Y, S, 0.22, 0.25, Z, 0.9, BRZ.terra); if (!L) kup(Y, S, 0.3, 0.22, Z, 0.7, cn);
    dumanNokta(Y, 0.15, yt + 0.06, -0.2, 0.6);
  } else if (vr === 1) {
    // İKİ KATLI KADEMELİ EV: alt dam teras, üst oda geride; iki merdiven
    const yt = kerpicKutle(Y, S, { z: -0.05, y: Z, w: 0.6, d: 0.48, h: 0.22 * s, renk: siva });
    const yt2 = kerpicKutle(Y, S, { x: 0.1, z: -0.12, y: yt, w: 0.32, d: 0.28, h: 0.18 * s, renk: carp(siva, 1.05), kaide: false, kiris: 1 });
    kapiK(Y, S, -0.14, 0.19, Z + 0.03, 0.11, 0.17); pencK(Y, S, 0.14, Z + 0.12, 0.19); pencK(Y, S, 0.18, yt + 0.07, 0.02); pencK(Y, S, 0.26, yt + 0.07, -0.12, PI / 2);
    hasirTente(Y, S, { x: -0.18, z: 0.05, y: yt, w: 0.2, d: 0.24, h: 0.11 });
    merdivenK(Y, -0.02, 0.02, yt, yt2 - yt + 0.03, 0); merdivenK(Y, -0.32, -0.12, Z, yt - Z + 0.03, -PI / 2);
    for (let i = 0; i < (L ? 1 : 3); i++) kup(Y, S, 0.18 + i * 0.07, 0.3, Z, 0.85, [BRZ.terra, cn, BRZ.okr][i]);
    dumanNokta(Y, 0.2, yt2 + 0.05, -0.18, 0.6);
  } else {
    // L PLANLI EV: yüksek köşe odası, avluda tandır ve hurma
    kerpicKutle(Y, S, { x: -0.06, z: -0.17, y: Z, w: 0.62, d: 0.3, h: 0.24 * s, renk: siva });
    const yt2 = kerpicKutle(Y, S, { x: 0.22, z: 0.1, y: Z, w: 0.2, d: 0.28, h: 0.33 * s, renk: carp(siva, 0.96), kiris: 1 });
    kapiK(Y, S, -0.2, -0.02, Z + 0.03, 0.11, 0.17, 0, true); pencK(Y, S, 0.02, Z + 0.14, -0.02); pencK(Y, S, 0.22, Z + 0.2, 0.24);
    Y.kutu(0.14, 0.012, 0.16, 0.22, yt2 - 0.004, 0.1, 'saman', BRZ.hasir);
    Y.silindir(0.07, 0.085, 0.09, 8, -0.2, Z, 0.25, 'kerpic', BRZ.terra);
    Y.ekle(new THREE.SphereGeometry(0.07, 8, 3, 0, PI * 2, 0, PI / 2), -0.2, Z + 0.09, 0.25, 'kerpic', carp(BRZ.terra, 1.08), { yumusak: true });
    Y.kutu(0.04, 0.03, 0.012, -0.2, Z + 0.02, 0.333, 'duz', 0xff7a2a, { isil: true, arka: true }); atesNokta(Y, -0.2, Z + 0.04, 0.34, 0.6);
    hurmaK(Y, -0.37, 0.3, Z, 0.85); kup(Y, S, 0.02, 0.3, Z, 0.9, cn); if (!L) cuvalYigini(Y, S, 0.06, 0.38, Z, 0.4, 0.8);
  }
}

// ===================== KİL OCAĞI (1×1) =====================
function firinK(Y, x, z, y, r, h, ry = 0) {
  const A = Y.alt(x, z, ry);
  A.silindir(r, r * 1.08, h, 10, 0, y, 0, 'kerpic', BRZ.terra);
  A.ekle(new THREE.SphereGeometry(r, 10, 4, 0, PI * 2, 0, PI / 2), 0, y + h, 0, 'kerpic', carp(BRZ.terra, 1.07), { yumusak: true });
  A.silindir(r * 0.3, r * 0.36, 0.05, 7, 0, y + h + r * 0.85, 0, 'kerpic', carp(BRZ.terra, 0.9));
  A.prizma(kemerProfil(r * 0.7, r * 0.75, 4), 0, 0.02, 'z', 0, y, r * 1.0, 'duz', BRZ.koyu);
  A.kutu(r * 0.45, r * 0.32, 0.012, 0, y + 0.01, r * 1.05, 'duz', 0xff7a2a, { isil: true, arka: true });
  return y + h + r * 0.85 + 0.05;
}
function cark(Y, x, z, y, renk) {
  Y.silindir(0.07, 0.09, 0.05, 9, x, y, z, 'tahta', 0x8a5a32); Y.silindir(0.06, 0.06, 0.012, 9, x, y + 0.05, z, 'kerpic', renk);
  Y.kure(0.03, x, y + 0.075, z, 'kerpic', renk, { sy: 1.3 });
}
export function kilOcagi(k, c, vr = 0) {
  const S = c.stil, Z = k.kaide(1, 'tas'), Y = new Yerel(k, 0, 0, 0, 0), s = c.s, L = k.lod, cn = ciniRenk(S);
  const kRenk = [BRZ.terra, BRZ.okr, cn, 0xa86a44];
  if (vr === 0) {
    const yf = firinK(Y, -0.1, -0.12, Z, 0.17, 0.2 * s);
    atesNokta(Y, -0.1, Z + 0.05, 0.08, 0.8); dumanNokta(Y, -0.1, yf, -0.12, 0.9);
    kerpicKutle(Y, S, { x: 0.25, z: -0.2, y: Z, w: 0.24, d: 0.3, h: 0.2 * s, renk: S.siva[0], kiris: 1 }); pencK(Y, S, 0.25, Z + 0.1, -0.05);
    for (let i = 0; i < (L ? 3 : 7); i++) kup(Y, S, -0.32 + (i % 4) * 0.07, 0.25 + Math.floor(i / 4) * 0.08, Z, 0.75, kRenk[i % 4]);
    cark(Y, 0.24, 0.24, Z, BRZ.terra);
  } else if (vr === 1) {
    // İKİ KÜÇÜK FIRIN + hasır altında çömlekçi çarkı ve raf
    const y1 = firinK(Y, -0.22, -0.2, Z, 0.12, 0.16 * s); firinK(Y, 0.08, -0.24, Z, 0.11, 0.13 * s, 0.4);
    dumanNokta(Y, -0.22, y1, -0.2, 0.8); atesNokta(Y, -0.22, Z + 0.04, -0.07, 0.6);
    hasirTente(Y, S, { x: 0.18, z: 0.2, y: Z, w: 0.36, d: 0.3, h: 0.22 });
    cark(Y, 0.18, 0.22, Z, BRZ.okr);
    Y.kutu(0.3, 0.02, 0.08, -0.22, Z + 0.14, 0.25, 'tahta', 0x8a6a44); for (const sx of [-1, 1]) Y.kutu(0.02, 0.14, 0.02, -0.22 + sx * 0.13, Z, 0.25, 'kutuk', S.kiris);
    for (let i = 0; i < (L ? 2 : 4); i++) kup(Y, S, -0.32 + i * 0.065, 0.25, Z + 0.16, 0.6, kRenk[i]);
    for (let i = 0; i < (L ? 1 : 3); i++) kup(Y, S, -0.3 + i * 0.08, 0.36, Z, 0.8, kRenk[(i + 2) % 4]);
  } else {
    // ATÖLYE + ÖNDE YÜKSEK FIRIN: düz damlı işlik, hasır revak altında kuruyan küpler
    kerpicKutle(Y, S, { x: 0.05, z: -0.24, y: Z, w: 0.56, d: 0.26, h: 0.24 * s, renk: S.siva[2 % S.siva.length] });
    kapiK(Y, S, 0.18, -0.11, Z + 0.03, 0.1, 0.17, 0, true);
    hasirTente(Y, S, { x: 0.14, z: 0.06, y: Z, w: 0.36, d: 0.28, h: 0.2 });
    const yf = firinK(Y, -0.22, 0.14, Z, 0.13, 0.3 * s, -0.5); dumanNokta(Y, -0.22, yf, 0.14, 1.0); atesNokta(Y, -0.15, Z + 0.04, 0.24, 0.7);
    for (let i = 0; i < (L ? 3 : 6); i++) kup(Y, S, 0.02 + (i % 3) * 0.08, 0.04 + Math.floor(i / 3) * 0.1, Z, 0.8, kRenk[i % 4]);
    komurYigini(Y, -0.3, -0.1, Z, 0.8, 0x8a5a3a);
  }
}

// ===================== MADEN OCAĞI (2×2) =====================
export function madenOcagi(k, c, vr = 0) {
  const S = c.stil, Z = k.kaide(2, 'tas'), Y = new Yerel(k, 0, 0, 0, 0), s = c.s, L = k.lod;
  const cevher = (x, z, n = 6, s2 = 1) => { for (let i = 0; i < (L ? Math.min(n, 3) : n); i++) Y.ekle(new THREE.DodecahedronGeometry(0.04 * s2 * (0.7 + (i % 3) * 0.2)), x + (i % 3) * 0.06 * s2 - 0.06, Z + 0.035 + Math.floor(i / 3) * 0.04, z + (i % 2) * 0.05, 'moloz', [BRZ.malakit, BRZ.bakir, 0x7a6a58][i % 3], { sy: 0.8, ry: i }); };
  const arabaRay = (x0, z0, x1, z1) => { const dx = x1 - x0, dz = z1 - z0, Lr = Math.hypot(dx, dz); const A = Y.alt((x0 + x1) / 2, (z0 + z1) / 2, Math.atan2(-dz, dx)); for (const sz of [-1, 1]) A.kutu(Lr, 0.012, 0.014, 0, Z, sz * 0.045, 'duz', 0x6a5a48); if (!L) for (let i = 0; i < Math.round(Lr / 0.1); i++) A.kutu(0.025, 0.012, 0.14, -Lr / 2 + 0.05 + i * 0.1, Z - 0.004, 0, 'kutuk', S.kiris); };
  const kulube = (x, z, ry) => { const yt = kerpicKutle(Y, S, { x, z, y: Z, w: 0.36, d: 0.28, h: 0.22 * s, ry, kiris: 1 }); const A = Y.alt(x, z, ry); A.kutu(0.1, 0.17, 0.02, 0.06, Z + 0.03, 0.148, 'tahta', S.kapi, { arka: true }); return yt; };
  if (vr === 0) {
    // YAMAÇ GALERİSİ: kayalık tepe, kiriş çerçeveli ağız, raylı araba, malakit yığınları, bekçi kulübesi
    Y.ekle(new THREE.SphereGeometry(0.66, 12, 5, 0, PI * 2, 0, PI / 2), 0.05, Z, -0.42, 'moloz', S.tas, { yumusak: true, sy: 0.7 });
    Y.kutu(0.7, 0.24, 0.12, 0.05, Z, 0.1, 'moloz', carp(S.tas, 0.92));
    for (const sx of [-1, 1]) Y.kutu(0.07, 0.36, 0.07, 0.05 + sx * 0.2, Z, 0.2, 'kutuk', S.kiris); Y.kutu(0.56, 0.08, 0.09, 0.05, Z + 0.36, 0.2, 'kutuk', S.kirisAcik);
    Y.kutu(0.34, 0.3, 0.06, 0.05, Z, 0.15, 'duz', 0x120d09, { arka: true });
    arabaRay(0.05, 0.25, 0.15, 0.85); arabaKasa(Y, S, 0.1, 0.55, Z, PI / 2 + 0.1); cevher(0.45, 0.45, 8, 1.2); cevher(0.6, 0.75, 6);
    kulube(-0.55, 0.45, 0.3); kulceYigini(Y, -0.2, 0.7, Z, 4);
  } else if (vr === 1) {
    // AÇIK OCAK: basamaklı çukur, rampa, hasır altında ayıklama
    for (let i = 0; i < 4; i++) Y.silindir(0.7 - i * 0.14, 0.74 - i * 0.14, 0.07 * s, 11, -0.1, Z - 0.035 * i, -0.15, 'moloz', [carp(S.tas, 0.95), S.tasAcik, BRZ.okr, BRZ.malakit][i], { yumusak: false });
    Y.kiris([-0.1, Z + 0.04, 0.75], [-0.1, Z, 0.4], 0.12, 0.016, 'tahta', 0x8a6238);
    hasirTente(Y, S, { x: 0.6, z: 0.55, y: Z, w: 0.42, d: 0.34, h: 0.24 }); cevher(0.6, 0.55, 8, 1.2); for (let i = 0; i < (L ? 1 : 3); i++) Y.silindir(0.04, 0.03, 0.05, 8, 0.45 + i * 0.09, Z, 0.78, 'hasir', BRZ.hasirK);
    kulube(-0.6, 0.6, -0.2); cevher(0.7, -0.4, 6, 1.1);
  } else {
    // KUYU OCAĞI: kiriş kule ve makara, yanında kerpiç ambar ve külçe
    for (const sx of [-1, 1]) Y.kiris([sx * 0.22, Z, -0.3], [0.0, Z + 0.66 * s, -0.3], 0.05, 0.05, 'kutuk', S.kiris);
    Y.kutu(0.08, 0.05, 0.06, 0.0, Z + 0.64 * s, -0.3, 'kutuk', S.kirisAcik);
    Y.silindir(0.1, 0.1, 0.03, 10, 0.0, Z + 0.6 * s, -0.3, 'kutuk', S.kirisAcik, { rx: PI / 2 });
    Y.kutu(0.004, 0.42, 0.004, 0.0, Z + 0.2, -0.3, 'duz', 0xb09a70); Y.silindir(0.04, 0.03, 0.05, 8, 0.0, Z + 0.16, -0.3, 'hasir', BRZ.hasirK);
    Y.kutu(0.38, 0.12, 0.32, 0.0, Z, -0.3, 'tasBlok', S.tas, { arka: true }); Y.kutu(0.26, 0.01, 0.2, 0.0, Z + 0.12, -0.3, 'duz', 0x120d09);
    kulube(0.55, -0.35, -PI / 2); cevher(0.5, 0.25, 9, 1.4); cevher(-0.5, 0.35, 7, 1.2); arabaKasa(Y, S, 0.1, 0.45, Z, 0.4);
    komurYigini(Y, -0.3, 0.7, Z, 1.2, 0x6a6a78); kulceYigini(Y, 0.3, 0.7, Z, 5);
  }
}

// ===================== PAZAR YERİ (2×2) =====================
function tezgahK(Y, S, x, z, ry, renk, y) {
  const A = Y.alt(x, z, ry);
  for (const sx of [-1, 1]) { A.kutu(0.022, 0.24, 0.022, sx * 0.15, y, -0.08, 'kutuk', S.kiris); A.kutu(0.022, 0.18, 0.022, sx * 0.15, y, 0.1, 'kutuk', S.kiris); }
  A.kutu(0.36, 0.014, 0.24, 0, y + 0.205, 0.01, 'saman', BRZ.hasir, { rx: 0.3 });
  A.kutu(0.3, 0.07, 0.08, 0, y, -0.02, 'kerpic', S.siva[1 % S.siva.length]);
  A.kutu(0.32, 0.012, 0.1, 0, y + 0.07, -0.02, 'kumas', renk);
  if (!Y.k.lod) for (let i = 0; i < 4; i++) A.kutu(0.04, 0.03, 0.05, -0.1 + i * 0.065, y + 0.082, -0.02, 'duz', [0xb03a2e, 0xe0b04a, 0x5a8a3a, BRZ.cini][i]);
}
export function pazarYeri(k, c, vr = 0) {
  const S = c.stil, Z = k.kaide(2, 'tas'), Y = new Yerel(k, 0, 0, 0, 0), s = c.s, L = k.lod, cn = ciniRenk(S);
  const renkler = [0xb03a2e, cn, 0xe0b04a, 0x5a8a3a, BRZ.okr];
  if (vr === 0) {
    // U DÜKKÂN SIRASI: üç kerpiç dükkân bloğu, önlerinde hasır tenteler; ortada kuyu ve hurma
    kerpicKutle(Y, S, { z: -0.72, y: Z, w: 1.3, d: 0.3, h: 0.26 * s });
    for (const sx of [-1, 1]) kerpicKutle(Y, S, { x: sx * 0.75, z: -0.05, y: Z, w: 0.3, d: 0.8, h: 0.22 * s, renk: S.siva[1 % S.siva.length], kiris: 1 });
    for (let i = 0; i < 3; i++) { kapiK(Y, S, -0.4 + i * 0.4, -0.57, Z + 0.03, 0.12, 0.17, 0, i === 1); tezgahK(Y, S, -0.4 + i * 0.4, -0.38, 0, renkler[i], Z); }
    tezgahK(Y, S, 0.5, 0.15, -PI / 2, renkler[3], Z);
    kuyuGovde(Y, S, 0.0, 0.2, Z); hurmaK(Y, -0.35, 0.55, Z, 1.0);
    kup(Y, S, -0.1, 0.75, Z, 1.0, BRZ.terra); kup(Y, S, 0.0, 0.8, Z, 0.9, cn); if (!L) cuvalYigini(Y, S, 0.55, 0.7, Z, 0.4);
  } else if (vr === 1) {
    // REVAKLI ÇARŞI: uzun kerpiç dükkân bloğu + önünde hasır revak, tezgâhlar ve araba
    const yt = kerpicKutle(Y, S, { z: -0.55, y: Z, w: 1.6, d: 0.42, h: 0.3 * s });
    payandalar(Y, S, 0, -0.34, Z + 0.03, 1.6, yt - Z - 0.03, 6, S.siva[0]);
    for (let i = 0; i < 5; i++) kapiK(Y, S, -0.64 + i * 0.32, -0.33, Z + 0.03, 0.11, 0.17, 0, i === 2);
    hasirTente(Y, S, { x: 0, z: -0.15, y: Z, w: 1.5, d: 0.34, h: 0.24 });
    for (let i = 0; i < 4; i++) { const A = Y.alt(-0.52 + i * 0.35, -0.12, 0); A.kutu(0.24, 0.08, 0.1, 0, Z, 0, 'kerpic', S.siva[1 % S.siva.length]); if (!L) for (let q = 0; q < 3; q++) A.kure(0.025, -0.07 + q * 0.07, Z + 0.1, 0, 'duz', renkler[(i + q) % 5]); }
    tezgahK(Y, S, -0.4, 0.5, 0.0, renkler[0], Z); tezgahK(Y, S, 0.05, 0.55, 0.0, renkler[1], Z);
    arabaKasa(Y, S, 0.6, 0.45, Z, 0.5); hurmaK(Y, -0.75, 0.6, Z, 1.0); for (let i = 0; i < 3; i++) kup(Y, S, 0.3 + i * 0.08, 0.8, Z, 0.9, [BRZ.terra, cn, BRZ.okr][i]);
  } else {
    // AÇIK MEYDAN: ortada basamaklı kaide üstünde çinili dikili taş (stel), çevrede tezgâh halkası
    for (let i = 0; i < 3; i++) Y.kutu(0.6 - i * 0.14, 0.05, 0.6 - i * 0.14, 0.0, Z + i * 0.05, 0.0, 'tasBlok', i % 2 ? S.tas : S.tasAcik);
    Y.kutu(0.12, 0.42 * s, 0.07, 0.0, Z + 0.15, 0.0, 'tasBlok', S.tasAcik); Y.kutu(0.13, 0.08, 0.075, 0.0, Z + 0.15 + 0.3 * s, 0.0, 'duz', cn);
    Y.kure(0.03, 0.0, Z + 0.15 + 0.42 * s + 0.03, 0.0, 'duz', BRZ.altin);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2 + 0.2; tezgahK(Y, S, Math.cos(a) * 0.72, Math.sin(a) * 0.72, -a + PI / 2 + PI, renkler[i], Z); }
    for (const [x, z] of [[-0.5, 0.85], [0.55, 0.85]]) { Y.silindir(0.01, 0.013, 0.36, 5, x, Z, z, 'kutuk', S.kiris); flama(Y, x, Z + 0.22, z, 0.14, 0.12, x > 0 ? cn : BRZ.kirmizi); }
    for (let i = 0; i < 3; i++) cuvalYigini(Y, S, -0.3 + i * 0.3, -0.9, Z, i);
  }
}

// ===================== KUYU (1×1) =====================
export function kuyu(k, c, vr = 0) {
  const S = c.stil, Z = k.kaide(1, 'tas'), Y = new Yerel(k, 0, 0, 0, 0), s = c.s, L = k.lod, cn = ciniRenk(S);
  if (vr === 0) {
    // ŞADUFLU KUYU: kalın kerpiç bilezik, çinili ağız, karşı ağırlıklı kol, terrakota yalak
    Y.silindir(0.17, 0.2, 0.14 * s, 10, -0.08, Z, 0, 'kerpic', S.siva[0]); Y.silindir(0.18, 0.18, 0.025, 10, -0.08, Z + 0.14 * s, 0, 'duz', cn);
    Y.silindir(0.12, 0.12, 0.012, 10, -0.08, Z + 0.15 * s, 0, 'duz', BRZ.su);
    sadufK(Y, S, -0.32, 0.0, Z, 0, 1.0);
    Y.kutu(0.22, 0.06, 0.08, 0.15, Z, 0.27, 'kerpic', BRZ.terra, { ry: 0.3 }); Y.kutu(0.18, 0.01, 0.05, 0.15, Z + 0.06, 0.27, 'duz', BRZ.su, { ry: 0.3 });
    kup(Y, S, 0.28, -0.2, Z, 0.9, BRZ.terra); if (!L) kup(Y, S, 0.33, -0.12, Z, 0.75, cn);
  } else if (vr === 1) {
    // KUYU EVİ: dört kerpiç ayak üstünde düz dam, çini kuşaklı, makara kirişi
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) Y.kutu(0.08, 0.3 * s, 0.08, sx * 0.17, Z, sz * 0.15, 'kerpic', S.siva[0]);
    kerpicKutle(Y, S, { y: Z + 0.3 * s, w: 0.46, d: 0.4, h: 0.07, kaide: false, par: 0.04 });
    Y.silindir(0.13, 0.14, 0.1, 9, 0, Z, 0, 'tasBlok', S.tasAcik); Y.silindir(0.1, 0.1, 0.012, 9, 0, Z + 0.09, 0, 'duz', BRZ.su);
    Y.silindir(0.02, 0.02, 0.36, 6, 0, Z + 0.24 * s - 0.18, 0, 'kutuk', S.kirisAcik, { rz: PI / 2 }); Y.kutu(0.004, 0.12, 0.004, 0, Z + 0.12, 0, 'duz', 0xb09a70);
    for (let i = 0; i < (L ? 1 : 3); i++) kup(Y, S, -0.3 + i * 0.07, 0.32, Z, 0.85, [BRZ.terra, cn, BRZ.okr][i]);
  } else {
    // BASAMAKLI SARNIÇ: taş kaplı inişli havuz, alçak kerpiç duvar, hasır gölgelik
    for (let i = 0; i < 3; i++) Y.kutu(0.52 - i * 0.1, 0.03, 0.44 - i * 0.08, 0, Z + 0.06 - i * 0.03, 0.0, 'tasBlok', i % 2 ? S.tas : S.tasAcik);
    Y.kutu(0.26, 0.01, 0.2, 0, Z + 0.005, 0.0, 'duz', BRZ.su);
    for (const sx of [-1, 1]) Y.kutu(0.05, 0.12, 0.5, sx * 0.3, Z, 0.0, 'kerpic', S.siva[0]); Y.kutu(0.65, 0.12, 0.05, 0, Z, -0.26, 'kerpic', S.siva[0]);
    Y.kutu(0.65, 0.02, 0.055, 0, Z + 0.12, -0.26, 'duz', cn);
    hasirTente(Y, S, { z: -0.12, y: Z + 0.12, w: 0.6, d: 0.26, h: 0.2 });
    kup(Y, S, 0.34, 0.33, Z, 0.9, BRZ.terra); if (!L) kup(Y, S, -0.34, 0.33, Z, 0.85, cn);
  }
}

// ===================== MABET (2×2) — çağın ikinci en yüksek yapısı =====================
export function mabet(k, c, vr = 0) {
  const S = c.stil, Z = k.kaide(2, 'tas'), Y = new Yerel(k, 0, 0, 0, 0), s = c.s, L = k.lod, cn = ciniRenk(S);
  const sv = S.siva[0], boynuz = (x, y, z) => { for (const sx of [-1, 1]) Y.koni(0.022, 0.07, 5, x + sx * 0.04, y, z, 'duz', BRZ.altin, { rz: -sx * 0.35 }); };
  const mesale = (x, y, z) => { Y.silindir(0.025, 0.018, 0.05, 6, x, y, z, 'duz', 0x3a3632); Y.koni(0.022, 0.05, 6, x, y + 0.05, z, 'duz', 0xff5a1a, { isil: true }); atesNokta(Y, x, y + 0.07, z, 0.6); };
  if (vr === 0) {
    // ZİGURAT: üç kademe, payandalı cepheler, önde merkez merdiven; tepede çini kaplı türbe ve altın boynuzlar
    const kat = [[1.5, 0.2], [1.1, 0.18], [0.72, 0.16]]; let y = Z;
    for (let i = 0; i < 3; i++) {
      const [w, h] = kat[i], r = carp(sv, 1 - i * 0.03);
      Y.kutu(w, h * s, w * 0.9, 0, y, -0.1, 'kerpic', r); Y.kutu(w + 0.02, 0.02, w * 0.9 + 0.02, 0, y + h * s, -0.1, 'kerpic', carp(r, 1.07));
      payandalar(Y, S, 0, -0.1 + (w * 0.9) / 2, y, w, h * s, Math.round(w / 0.16), r); y += h * s + 0.02;
    }
    const n = L ? 6 : 12, yTop = y;
    for (let i = 0; i < n; i++) Y.kutu(0.24, (yTop - Z) / n, 0.08, 0, Z + (i * (yTop - Z)) / n, 0.6 - i * (0.62 / n), 'kerpic', i % 2 ? carp(sv, 1.08) : sv, { arka: true });
    for (const sx of [-1, 1]) Y.kutu(0.04, 0.06, 0.66, sx * 0.14, Z + (yTop - Z) * 0.5, 0.3, 'kerpic', carp(sv, 1.04), { rx: Math.atan2(yTop - Z, 0.62) });
    const yt = kerpicKutle(Y, S, { z: -0.18, y: yTop, w: 0.4, d: 0.32, h: 0.2 * s, renk: cn, kaide: false, par: 0.04, kusak: false });
    Y.kutu(0.13, 0.17, 0.02, 0, yTop, 0.025, 'duz', 0xffc070, { isil: true }); boynuz(0, yt + 0.04, -0.18);
    for (const sx of [-1, 1]) { mesale(sx * 0.62, Z + 0.22 * s, 0.24); mesale(sx * 0.17, yTop, 0.0); }
  } else if (vr === 1) {
    // HİTİT TAPINAĞI: yüksek höyük üstünde payandalı tapınak, iki yanında mazgallı kapı kuleleri, önde sunak ateşi
    Y.kutu(1.5, 0.16 * s, 1.3, 0, Z, -0.1, 'tasBlok', S.tas); Y.kutu(1.52, 0.02, 1.32, 0, Z + 0.16 * s, -0.1, 'tasBlok', S.tasAcik);
    const y0 = Z + 0.16 * s + 0.02;
    for (let i = 0; i < 5; i++) Y.kutu(0.3, (0.18 * s) / 5, 0.06, 0, Z + (i * 0.18 * s) / 5, 0.6 - i * 0.05, 'tasBlok', i % 2 ? S.tas : S.tasAcik, { arka: true });
    const yt = kerpicKutle(Y, S, { z: -0.3, y: y0, w: 0.9, d: 0.6, h: 0.46 * s, renk: sv, par: 0.04 });
    payandalar(Y, S, 0, 0.0, y0 + 0.03, 0.9, 0.46 * s, 7, sv);
    for (const sx of [-1, 1]) { kerpicKutle(Y, S, { x: sx * 0.3, z: 0.12, y: y0, w: 0.22, d: 0.22, h: 0.68 * s, renk: carp(sv, 1.03), par: 0, kiris: 1, kaide: false }); mazgalK(Y, S, { x: sx * 0.3, z: 0.12, y: y0 + 0.68 * s, w: 0.2, d: 0.2, renk: sv }); }
    kapiK(Y, S, 0, 0.0, y0 + 0.03, 0.16, 0.28, 0, true);
    Y.kutu(0.6, 0.03, 0.4, 0, yt, -0.3, 'saman', BRZ.hasir); boynuz(0, yt + 0.03, -0.3);
    Y.kutu(0.16, 0.08, 0.12, 0, y0, 0.42, 'tasBlok', S.tasAcik); alev(Y, 0, y0 + 0.08, 0.42, 0.6, !L);
  } else {
    // AK MABET: iki kademeli teras, yan rampa, kademeli kule türbe (iki oda üst üste), hurmalar
    const t1 = kerpicKutle(Y, S, { z: -0.15, y: Z, w: 1.4, d: 1.1, h: 0.24 * s, renk: carp(sv, 1.06), par: 0.04, kiris: 1 });
    const t2 = kerpicKutle(Y, S, { z: -0.25, y: t1, w: 0.9, d: 0.7, h: 0.2 * s, renk: carp(sv, 1.03), par: 0.04, kaide: false });
    Y.kiris([0.62, Z, 0.55], [0.62, t1, -0.05], 0.14, 0.03, 'kerpic', sv); Y.kiris([0.3, t1, 0.25], [0.3, t2, -0.05], 0.14, 0.03, 'kerpic', carp(sv, 1.05));
    const t3 = kerpicKutle(Y, S, { z: -0.3, y: t2, w: 0.46, d: 0.38, h: 0.2 * s, renk: cn, kaide: false, par: 0.03, kusak: false, kiris: 1 });
    kerpicKutle(Y, S, { z: -0.32, y: t3, w: 0.24, d: 0.2, h: 0.22 * s, renk: carp(sv, 1.08), kaide: false, par: 0.03, kiris: 0 });
    Y.kutu(0.14, 0.16, 0.02, 0, t2, -0.11, 'duz', 0xffc070, { isil: true }); Y.kutu(0.2, 0.025, 0.04, 0, t2 + 0.16, -0.1, 'duz', BRZ.altin);
    hurmaK(Y, -0.7, 0.6, Z, 1.0); hurmaK(Y, -0.4, 0.68, Z, 0.85, 2); mesale(0.4, t1, 0.25); mesale(-0.3, t1, 0.25);
  }
}
