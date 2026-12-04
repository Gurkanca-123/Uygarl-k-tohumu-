// Tarım ailesi: Çiftlik (Orta Çağ 3×3), Ambar (bronz 2×2), Ağıl, Tahıl Bahçesi, Erzak Çukuru (taş devri), Sulanan Tarla (bronz), Bağ-Bahçe (antik), Kurutma Rafı (göçebe).
// Ortak aile dili: tahta/taş taban, saman-kiremit çatı, mantar taşlı yüksek ambar, silo, ahır; hayvanlar, tarla sıraları ve çitler. Her biri 3 varyant.
import * as THREE from 'three';
import { Yerel, kemerProfil } from '../geometri.js';
import { catiBesik, catiTek } from '../cati.js';
import { kanat } from '../kanat.js';
import { ahirGovde, acikSamanlik, silo, yuksekAmbar, kumes, koyun, inek, tavuk, tarla, korkuluk, samanYigini, kup, sadaf, agilCiti, cardak, mantarTasi } from '../parcalar_tarim.js';
import { kuyu, fici, saman, agac, kovan } from '../parcalar_avlu.js';
import { arabaKasa, cuvalYigini, suKanali, havuz } from '../parcalar_su.js';
import { yalak } from '../parcalar_han.js';
import { sepet, kutukTomruk, boynuz, dikiliTas, desenHalka, flama, alev, ILK_RENK } from '../parcalar_ilkel.js';
import { deriBarinak, cakmakTasi, ogutmeTasi, atesNokta, dumanNokta } from '../parcalar_atolye.js';
import { kerpicKutle, kapiK, pencK, hasirTente, merdivenK, sadufK, hurmaK, payandalar, BRZ, ciniRenk, carp as bCarp } from './bronz.js';

export const VARYANT_ADET = 3;
const PI = Math.PI;

// ===================== ÇİFTLİK (Orta Çağ 3×3) =====================
export function ciftlik(k, c, vr = 0) {
  const S = c.stil, Z = k.kaide(3, 'tas'), Y = new Yerel(k, 0, 0, 0, 0), s = c.s;
  const siva = S.siva[(vr + 1) % S.siva.length];
  const ev = (o) => kanat(Y, S, { Z, h1: 0.2, h2: 0.22 * s, H: 0.27 * s, renk: S.kiremit, doku: S.catiDoku, siva, ...o });
  if (vr === 0) {
    // AVLULU: arkada uzun ahır, solda çiftlik evi, sağda yüksek ambar; avluda kuyu, saman, hayvanlar; önde tarlalar
    ahirGovde(Y, S, { x: -0.1, z: -1.0, y: Z, w: 1.5, d: 0.62, h: 0.4 * s, H: 0.36 * s, cati: 'kiremit' });
    ev({ w: 0.9, d: 0.46, cx: -1.0, cz: 0.05, ry: -PI / 2, cikma: ['x+'], desen: 'carpraz',
      yuz: { 'z-': { kapi: { x: -0.1, w: 0.11, h: 0.19 }, tente: true, zemin: [{ x: 0.2, w: 0.07, h: 0.09 }, { x: -0.32, w: 0.07, h: 0.09 }], ust: [{ x: -0.3, w: 0.085 }, { x: 0.0, w: 0.085, tip: 'cift' }, { x: 0.3, w: 0.085 }] }, 'x+': { ust: [{ x: 0, w: 0.085 }], alinPencere: true } }, baca: [{ x: 0.1, h: 0.17 }] });
    yuksekAmbar(Y, S, { x: 1.0, z: -0.15, y: Z, w: 0.52, d: 0.42 });
    kuyu(Y, S, -0.1, 0.15, Z); samanYigini(Y, 0.45, 0.3, Z, 1.2); arabaKasa(Y, S, -0.4, 0.5, Z, 0.5);
    for (const [x, z, r] of [[0.3, 0.62, 0.3], [0.5, 0.5, 1.0], [0.18, 0.5, -0.5]]) koyun(Y, x, z, Z, r);
    inek(Y, -0.4, -0.45, Z, 0.2); inek(Y, 0.0, -0.5, Z, -0.4, 1, 0xc8a070);
    kumes(Y, S, 0.8, 0.4, Z, 0.4); for (const [x, z] of [[0.7, 0.55], [0.9, 0.55], [0.82, 0.62]]) tavuk(Y, x, z, Z, x * 3);
    tarla(Y, S, { x: -0.55, z: 1.05, y: Z, w: 1.2, d: 0.5, tur: 'bugday', ry: 0 }); tarla(Y, S, { x: 0.75, z: 1.1, y: Z, w: 0.8, d: 0.4, tur: 'sebze' });
    korkuluk(Y, S, -0.55, 0.8, Z); agac(Y, 1.2, 0.85, Z, 'mese', 1.1);
  } else if (vr === 1) {
    // HOLLANDA AMBARLI: büyük açık samanlık, sağ önde çiftlik evi, solda silo, mısır tarlası
    acikSamanlik(Y, S, { x: 0.15, z: -0.85, y: Z, w: 1.5, d: 0.8, h: 0.36 * s, H: 0.34 * s });
    ev({ w: 0.82, d: 0.46, cx: 0.7, cz: 0.4, cikma: ['z+', 'x+'], desen: 'x',
      yuz: { 'z+': { kapi: { x: -0.2, w: 0.11, h: 0.19 }, tente: true, zemin: [{ x: 0.15, w: 0.07, h: 0.09 }, { x: 0.32, w: 0.06 }], ust: [{ x: -0.25, w: 0.085, saksi: true }, { x: 0.0, w: 0.085, tip: 'cift' }, { x: 0.28, w: 0.085 }] }, 'x+': { ust: [{ x: 0, w: 0.085 }], alinPencere: true } }, dorm: [{ x: -0.05, z: 0.3 }], baca: [{ x: 0.2, h: 0.17 }] });
    silo(Y, S, { x: -1.0, z: -0.4, y: Z, r: 0.27, h: 0.8 * s });
    tarla(Y, S, { x: -0.7, z: 0.7, y: Z, w: 0.8, d: 0.9, tur: 'misir', sira: 6 }); tarla(Y, S, { x: -0.1, z: 1.05, y: Z, w: 0.9, d: 0.45, tur: 'bugday' });
    for (const [x, z, r] of [[0.2, -0.3, 0.2], [0.5, -0.35, -0.6], [-0.05, -0.2, 0.9]]) inek(Y, x, z, Z, r, 1, [0xf0ead8, 0xc8a070, 0x6a5040][Math.round(x * 5 + 6) % 3]);
    koyun(Y, -0.4, 0.2, Z, 0.5); koyun(Y, -0.3, 0.3, Z, -0.4);
    yalak(Y, S, 0.7, 0.0, Z, 0.0); samanYigini(Y, -0.6, -0.05, Z, 1.0); arabaKasa(Y, S, 0.3, 0.12, Z, 1.0); fici(Y, 1.2, 0.2, Z); kumes(Y, S, 1.15, 0.7, Z, -0.3);
    korkuluk(Y, S, -0.7, 0.4, Z);
  } else {
    // TAŞ AHIRLI + AĞIL: arka solda taş ahır, arka sağda küçük ev, ortada koyun ağılı, önde meyve bahçesi ve kovanlar
    ahirGovde(Y, S, { x: -0.7, z: -0.9, y: Z, w: 1.0, d: 0.6, h: 0.38 * s, H: 0.3 * s, cati: 'kiremit', tas: true });
    ev({ w: 0.7, d: 0.42, cx: 0.75, cz: -0.85, cikma: ['z+'], desen: 'v',
      yuz: { 'z+': { kapi: { x: -0.18, w: 0.11, h: 0.19 }, tente: true, zemin: [{ x: 0.15, w: 0.07, h: 0.09 }], ust: [{ x: -0.18, w: 0.085, saksi: true }, { x: 0.15, w: 0.085, tip: 'cift' }] }, 'x+': { ust: [{ x: 0, w: 0.085 }], alinPencere: true } }, dorm: [], baca: [{ x: 0.2, h: 0.17 }] });
    const px0 = -0.1, px1 = 1.2, pz0 = -0.1, pz1 = 0.8;
    agilCiti(Y, S, [[px0, pz0], [px1, pz0], [px1, pz1], [px0, pz1]], Z);
    for (let i = 0; i < 6; i++) koyun(Y, px0 + 0.2 + (i % 3) * 0.35, pz0 + 0.2 + Math.floor(i / 3) * 0.35, Z, i * 1.7);
    catiTek(Y, { x0: 1.0, z0: -0.0, w: 0.35, d: 0.25, y: Z + 0.2, yuk: 0.06, oh: 0.04, rake: 0.03, renk: [0xd0aa58, 0xc8a050, 0xb89040], doku: 'saman', kabukRenk: S.kiris });
    for (const sx of [-1, 1]) Y.kutu(0.03, 0.2, 0.03, 1.0 + sx * 0.16, Z, 0.14, 'kutuk', S.kiris);
    yalak(Y, S, 0.4, 0.9, Z, 0.0, 0.3); samanYigini(Y, 1.05, 0.55, Z);
    for (let i = 0; i < 5; i++) agac(Y, -1.1 + (i % 3) * 0.35, 0.35 + Math.floor(i / 3) * 0.4, Z, 'mese', 1.0);
    kovan(Y, -0.9, 1.05, Z); kumes(Y, S, -0.3, 0.4, Z, 0.3); tavuk(Y, -0.2, 0.5, Z, 1); tavuk(Y, -0.35, 0.55, Z, 2);
    inek(Y, -0.4, -0.45, Z, 0.4);
  }
  if (c.sv >= 2) { Y.silindir(0.008, 0.01, 0.26, 5, 0.0, Z, 1.28, 'kutuk', S.kiris); Y.kutu(0.05, 0.055, 0.05, 0.0, Z + 0.26, 1.28, 'duz', S.camIsik, { isil: true }); }
}

// ===================== AMBAR (bronz 2×2) =====================
export function ambar(k, c, vr = 0) {
  // R04a: bronz tahıl ambarı — kubbeli kerpiç siloları, payandalı depo, gömülü küpler (pithos)
  const S = c.stil, Z = k.kaide(2, 'tas'), Y = new Yerel(k, 0, 0, 0, 0), s = c.s, L = k.lod, cn = ciniRenk(S);
  const kubbe = (x, z, r, h, renk = S.siva[0]) => {
    Y.silindir(r, r * 1.06, h, 10, x, Z, z, 'kerpic', renk);
    Y.ekle(new THREE.SphereGeometry(r, 10, 4, 0, PI * 2, 0, PI / 2), x, Z + h, z, 'kerpic', bCarp(renk, 1.06), { yumusak: true, sy: 1.15 });
    Y.silindir(r * 0.25, r * 0.28, 0.04, 6, x, Z + h + r * 1.1, z, 'tahta', S.kirisAcik);
    if (!L) Y.kutu(r * 0.5, r * 0.5, 0.012, x, Z + 0.04, z + r * 1.04, 'tahta', S.kapi, { arka: true });
    return Z + h + r * 1.15 + 0.04;
  };
  const kupGomu = (x, z, b = 1) => { Y.silindir(0.07 * b, 0.05 * b, 0.12 * b, 8, x, Z, z, 'kerpic', BRZ.terra); Y.silindir(0.04 * b, 0.07 * b, 0.03 * b, 8, x, Z + 0.12 * b, z, 'kerpic', bCarp(BRZ.terra, 1.08)); };
  if (vr === 0) {
    // KUBBE SIRASI: üç kubbeli silo, önde merdivenli kerpiç depo
    for (let i = 0; i < 3; i++) { const yt = kubbe(-0.55 + i * 0.5, -0.45, 0.22, (0.3 + (i % 2) * 0.06) * s, S.siva[i % S.siva.length]); if (i === 1) merdivenK(Y, 0.09, -0.2, Z, yt - Z - 0.04, 0); }
    const yt = kerpicKutle(Y, S, { x: -0.3, z: 0.35, y: Z, w: 0.6, d: 0.36, h: 0.24 * s }); kapiK(Y, S, -0.3, 0.53, Z + 0.03, 0.14, 0.18, 0, true);
    hasirTente(Y, S, { x: -0.42, z: 0.35, y: yt, w: 0.26, d: 0.24, h: 0.1 });
    cuvalYigini(Y, S, 0.3, 0.45, Z, 0.3); arabaKasa(Y, S, 0.62, 0.15, Z, 0.5); for (let i = 0; i < (L ? 2 : 4); i++) kupGomu(0.2 + i * 0.13, 0.8, 0.9);
  } else if (vr === 1) {
    // BÜYÜK DEPO: payandalı uzun kerpiç blok, dama merdiven, damda hasır, önde küp sırası
    const yt = kerpicKutle(Y, S, { z: -0.25, y: Z, w: 1.3, d: 0.62, h: 0.36 * s });
    payandalar(Y, S, 0, 0.06, Z + 0.03, 1.3, 0.33 * s, 8); kapiK(Y, S, -0.3, 0.075, Z + 0.03, 0.16, 0.24, 0, true); pencK(Y, S, 0.25, Z + 0.22, 0.075);
    merdivenK(Y, 0.5, 0.08, Z, yt - Z + 0.04, 0); hasirTente(Y, S, { x: -0.3, z: -0.3, y: yt, w: 0.5, d: 0.36, h: 0.12 });
    for (let i = 0; i < (L ? 3 : 6); i++) kupGomu(-0.6 + i * 0.16, 0.45 + (i % 2) * 0.12, 1.1);
    cuvalYigini(Y, S, 0.55, 0.6, Z, 0.4); kup(Y, S, 0.7, 0.4, Z, 1.0, cn);
  } else {
    // AVLULU AMBAR: alçak kerpiç avlu duvarı, iki yüksek kubbe, kâtip odası
    for (const sz of [-1, 1]) Y.kutu(1.6, 0.12, 0.06, 0, Z, sz * 0.8, 'kerpic', S.siva[0]); Y.kutu(0.06, 0.12, 1.6, -0.8, Z, 0, 'kerpic', S.siva[0]);
    for (const sz of [-1, 1]) Y.kutu(0.06, 0.12, 0.55, 0.8, Z, sz * 0.52, 'kerpic', S.siva[0]);
    kubbe(-0.4, -0.35, 0.26, 0.42 * s, S.siva[1 % S.siva.length]); kubbe(0.2, -0.4, 0.22, 0.34 * s, S.siva[2 % S.siva.length]);
    kerpicKutle(Y, S, { x: -0.35, z: 0.4, y: Z, w: 0.4, d: 0.3, h: 0.22 * s, kiris: 1 }); kapiK(Y, S, -0.35, 0.55, Z + 0.03, 0.11, 0.16);
    cuvalYigini(Y, S, 0.3, 0.35, Z, 0.5); cuvalYigini(Y, S, 0.5, 0.15, Z, 1.2); for (let i = 0; i < (L ? 1 : 3); i++) kupGomu(0.2 + i * 0.14, 0.62);
  }
}

// ---------- R03b: ilkel tarım ortakları (açık taş, doygun aksan) ----------
const TAS = [0xc4bdae, 0xb8b2a4, 0xd0c8b6, 0xd8d1bf];
const KTK = 0x6b4a2c, KTK_A = 0x8a6238;
const yay = (r, cx, cz, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });
/** Kuru taş sırası (açık çoklu çizgi): iri, düzensiz bloklar; kat 1–2. */
function tasSira(Y, R, pts, y, h = 0.1, kat = 1) {
  const lod = Y.k.lod;
  if (lod) kat = 1; // uzakta tek kat, iri blok
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), n = Math.max(1, Math.round(L / (lod ? 0.2 : 0.11))), ry = Math.atan2(-dz, dx);
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n;
      for (let q = 0; q < kat; q++) Y.kutu((L / n) * (0.92 + R() * 0.16) - q * 0.02, (h * (0.8 + R() * 0.35)) / kat, 0.1 - q * 0.025, x0 + dx * t, y + (q * h) / kat, z0 + dz * t, 'moloz', TAS[(i + j + q) % 4], { ry: ry + (R() - 0.5) * 0.18 });
    }
  }
}
/** Boynuzlu kafatası (hayvan ipucu). */
const kafatasi = (Y, x, y, z, s = 1) => { Y.kure(0.032 * s, x, y + 0.03 * s, z, 'kemik', 0xece2c8); boynuz(Y, x, y + 0.035 * s, z, s * 1.4); };
/** Ağıl kapısı (+z'den geçilir): iki kalın direk, üst kiriş, kafatası, kırmızı bağlar. */
function agilKapi(Y, x, z, y, w, h = 0.34) {
  for (const s of [-1, 1]) Y.silindir(0.028, 0.034, h, 6, x + (s * w) / 2, y, z, 'kutuk', KTK);
  Y.kutu(w + 0.1, 0.035, 0.035, x, y + h - 0.06, z, 'kutuk', KTK_A);
  kafatasi(Y, x, y + h - 0.025, z, 1.2);
  if (!Y.k.lod) for (const s of [-1, 1]) Y.kutu(0.07, 0.022, 0.07, x + (s * w) / 2, y + h - 0.13, z, 'kumas', ILK_RENK.kirmizi);
}
const tasYalak = (Y, x, z, y, ry = 0) => { Y.kutu(0.3, 0.07, 0.12, x, y, z, 'moloz', TAS[2], { ry }); Y.kutu(0.25, 0.012, 0.08, x, y + 0.064, z, 'duz', 0x4a98bc, { ry }); };

// ===================== AĞIL (taş devri 2×2) =====================
export function agil(k, c, vr = 0) {
  const S = c.stil, Z = k.kaide(2, 'toprak'), Y = new Yerel(k, 0, 0, 0, 0), R = k.R;
  if (vr === 0) { // YUVARLAK: iki sıra kuru taş halka, önde boynuzlu kapı, arkada deri barınak
    tasSira(Y, R, yay(0.8, 0, 0, PI / 2 + 0.28, PI / 2 + PI * 2 - 0.28, 20), Z, 0.17, 2);
    agilKapi(Y, 0, 0.8, Z, 0.42);
    deriBarinak(Y, S, { x: 0.0, z: -0.42, y: Z, w: 0.6, d: 0.32, h: 0.3, ry: 0 });
    for (let i = 0; i < 5; i++) koyun(Y, -0.36 + i * 0.18, 0.1 + (i % 2) * 0.22, Z, i * 1.3);
    tasYalak(Y, 0.46, -0.05, Z, 0.4); saman(Y, -0.48, -0.05, Z, 0.3);
    sepet(Y, -0.35, 0.52, Z, 1.3);
  } else if (vr === 1) { // DİKDÖRTGEN: alçak taş temel + çalı örgü, iki bölme, boynuzlu direk
    const a = 0.8, b = 0.66;
    const cevre = [[-0.14, b], [-a, b], [-a, -b], [a, -b], [a, b], [0.14, b]];
    tasSira(Y, R, cevre, Z, 0.08, 1); tasSira(Y, R, [[0.2, -b], [0.2, 0.15]], Z, 0.08, 1);
    for (let i = 0; i + 1 < cevre.length; i++) {
      const [x0, z0] = cevre[i], [x1, z1] = cevre[i + 1], n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / (k.lod ? 0.3 : 0.18)));
      for (let j = 0; j < n; j++) { const t = (j + 0.5) / n; Y.kure(0.06 + R() * 0.015, x0 + (x1 - x0) * t, Z + 0.12, z0 + (z1 - z0) * t, 'duz', [0x5a7a3a, 0x6a6a34, 0x4f6a34][j % 3]); }
    }
    agilKapi(Y, 0, b, Z, 0.26);
    deriBarinak(Y, S, { x: -0.36, z: -0.4, y: Z, w: 0.62, d: 0.32, h: 0.3, ry: 0 });
    for (let i = 0; i < 4; i++) koyun(Y, -0.55 + (i % 2) * 0.3, 0.05 + Math.floor(i / 2) * 0.26, Z, i * 0.9);
    for (let i = 0; i < 2; i++) koyun(Y, 0.45 + i * 0.18, 0.2 - i * 0.3, Z, i * 2.1, 0.85);
    Y.silindir(0.03, 0.04, 0.62, 6, 0.55, Z, -0.42, 'kutuk', KTK); kafatasi(Y, 0.55, Z + 0.62, -0.42, 1.5);
    flama(Y, 0.55, Z + 0.4, -0.42, 0.18, 0.1, ILK_RENK.kirmizi); tasYalak(Y, 0.5, 0.45, Z, PI / 2);
  } else { // İKİ HALKA: büyük taş halka + menhir, küçük yavru ağılı, saman ambarı
    tasSira(Y, R, yay(0.5, -0.32, -0.22, PI / 2 + 0.36, PI / 2 + PI * 2 - 0.36, 14), Z, 0.15, 2);
    agilKapi(Y, -0.32, 0.28, Z, 0.32, 0.3);
    tasSira(Y, R, yay(0.3, 0.5, 0.45, PI + 0.5, PI * 3 - 0.5, 10), Z, 0.1, 1);
    dikiliTas(Y, -0.32, -0.42, Z, 0.13, 0.5, 0.08, 0, TAS[3]); Y.kutu(0.13, 0.035, 0.085, -0.32, Z + 0.3, -0.42, 'duz', ILK_RENK.okr);
    kafatasi(Y, -0.32, Z + 0.5, -0.42, 1.3);
    for (let i = 0; i < 3; i++) koyun(Y, -0.5 + i * 0.18, -0.1 + (i % 2) * 0.16, Z, i * 1.3);
    for (let i = 0; i < 2; i++) koyun(Y, 0.48 + i * 0.12, 0.38 + i * 0.1, Z, i * 2, 0.7);
    Y.silindir(0.2, 0.22, 0.14, 8, 0.5, Z, -0.45, 'kutuk', 0x7a5634); Y.silindir(0.0, 0.27, 0.24, 8, 0.5, Z + 0.14, -0.45, 'saman', 0xc8a85a, { yumusak: false });
    Y.kutu(0.29, 0.03, 0.29, 0.5, Z + 0.2, -0.45, 'kumas', ILK_RENK.mavi, { ry: PI / 8 });
    tasYalak(Y, -0.7, 0.45, Z, 0.5);
  }
}

// ===================== TAHIL BAHÇESİ (taş devri 2×2) =====================
export function tahilBahcesi(k, c, vr = 0) {
  const S = c.stil, Z = k.kaide(2, 'toprak'), Y = new Yerel(k, 0, 0, 0, 0), R = k.R;
  // ekin sıraları: toprak sırt + sap bandı + açık başak tepesi (uzaktan çizgili okunur)
  const ekin = (x, z, w, d, n, y = Z) => {
    Y.kutu(w + 0.04, 0.02, d + 0.04, x, y, z, 'toprak', 0x5a4028);
    for (let i = 0; i < n; i++) {
      const zz = z - d / 2 + (d * (i + 0.5)) / n, g = d / n;
      Y.kutu(w * 0.97, 0.1, g * 0.42, x, y + 0.02, zz, 'ekin', 0xd2ae40);
      Y.kutu(w * 0.95, 0.04, g * 0.55, x, y + 0.115, zz, 'ekin', 0xf2d670);
    }
  };
  const tasKenar = (x, z, w, d) => tasSira(Y, R, [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2], [x - w / 2, z - d / 2]], Z, 0.06, 1);
  const isaret = (x, z, h = 0.26) => { dikiliTas(Y, x, z, Z, 0.08, h, 0.06, 0, TAS[3]); Y.kutu(0.085, 0.03, 0.065, x, Z + h * 0.5, z, 'duz', ILK_RENK.okr); };
  const demet = (x, z) => { Y.koni(0.055, 0.2, 6, x, Z, z, 'saman', 0xe0c060); Y.kutu(0.065, 0.018, 0.065, x, Z + 0.07, z, 'duz', ILK_RENK.kirmizi, { ry: PI / 4 }); };
  if (vr === 0) { // TERAS: üç basamak ekin, taş istinat, köşe menhirleri, korkuluk
    for (let i = 0; i < 3; i++) {
      const z = -0.52 + i * 0.5, w = 1.15 - i * 0.1, y = Z + (2 - i) * 0.05;
      if (i < 2) Y.kutu(w + 0.08, (2 - i) * 0.05, 0.42, -0.1, Z, z, 'toprak', 0x6a4a2c);
      ekin(-0.1, z, w, 0.36, 3, y); tasKenar(-0.1, z, w + 0.06, 0.42);
    }
    for (const [x, z] of [[-0.78, -0.78], [0.62, -0.78], [-0.78, 0.74]]) isaret(x, z);
    korkuluk(Y, S, 0.72, 0.1, Z, -0.4); ogutmeTasi(Y, S, 0.62, 0.62, Z);
    sepet(Y, 0.78, 0.4, Z, 1.4); demet(0.5, 0.78); demet(0.36, 0.8);
  } else if (vr === 1) { // YUVARLAK PARSELLER: taş halkalı üç tarla, ortada boyalı sınır taşı
    for (const [x, z, r] of [[-0.4, -0.35, 0.34], [0.42, -0.3, 0.3], [0.0, 0.42, 0.32]]) {
      tasSira(Y, R, yay(r + 0.04, x, z, 0, PI * 2, 9), Z, 0.07, 1);
      Y.silindir(r, r, 0.03, 12, x, Z, z, 'toprak', 0x5a4028);
      for (let h = 0; h < 2; h++) { const rr = r * (0.3 + h * 0.4); Y.silindir(rr, rr + 0.04, 0.1, 10, x, Z + 0.03, z, 'ekin', 0xd2ae40); Y.silindir(rr * 0.8, rr, 0.035, 10, x, Z + 0.13, z, 'ekin', 0xf2d670); }
    }
    dikiliTas(Y, 0.0, -0.05, Z, 0.11, 0.46, 0.07, 0.3, TAS[3]); Y.kutu(0.11, 0.035, 0.075, 0.0, Z + 0.3, -0.05, 'duz', ILK_RENK.okr, { ry: 0.3 });
    isaret(-0.8, 0.4); isaret(0.8, 0.35, 0.22);
    korkuluk(Y, S, 0.5, 0.55, Z, 0.5); ogutmeTasi(Y, S, -0.55, 0.62, Z); sepet(Y, -0.72, 0.05, Z, 1.3); demet(0.75, -0.75); demet(0.62, -0.78);
  } else { // ÇİTLİ TARLA: geniş yedi sıra, deri barınak, başak demetleri, taş köşeler
    agilCiti(Y, S, [[-0.82, -0.62], [0.3, -0.62], [0.3, 0.55], [-0.82, 0.55]], Z, 0x6b4a2c, 0.12);
    ekin(-0.26, -0.04, 0.95, 1.0, 7);
    korkuluk(Y, S, -0.26, -0.04, Z + 0.02);
    for (const [x, z] of [[-0.82, -0.62], [0.3, -0.62], [0.3, 0.55], [-0.82, 0.55]]) isaret(x, z, 0.2);
    deriBarinak(Y, S, { x: 0.64, z: -0.32, y: Z, w: 0.42, d: 0.36, h: 0.28, ry: PI / 2 });
    for (const [x, z] of [[0.5, 0.25], [0.64, 0.3], [0.78, 0.25], [0.57, 0.42], [0.72, 0.42]]) demet(x, z);
    ogutmeTasi(Y, S, 0.46, 0.7, Z); sepet(Y, 0.75, 0.7, Z, 1.4);
  }
}

// ===================== ERZAK ÇUKURU (taş devri 1×1) =====================
export function erzakCukuru(k, c, vr = 0) {
  const S = c.stil, Z = k.kaide(1, 'toprak'), Y = new Yerel(k, 0, 0, 0, 0), R = k.R;
  // geniş koyu çukur: toprak set + kara ağız + açık taş halka
  const cukur = (x, z, r) => {
    Y.silindir(r + 0.06, r + 0.09, 0.05, 12, x, Z, z, 'toprak', 0x6a5034);
    Y.silindir(r, r * 0.9, 0.012, 12, x, Z + 0.045, z, 'duz', 0x16100c);
    const n = k.lod ? 8 : 12;
    for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2 + 0.2; Y.kutu(0.075, 0.05 + R() * 0.02, 0.06, x + Math.cos(a) * (r + 0.1), Z + 0.02, z + Math.sin(a) * (r + 0.1), 'moloz', TAS[i % 4], { ry: -a }); }
  };
  if (vr === 0) { // YARI KAPALI: kütük kapak, deri örtü, sepet sırası
    cukur(-0.06, -0.06, 0.25);
    for (let i = 0; i < 4; i++) kutukTomruk(Y, -0.36, 0.0 + i * 0.065, Z + 0.05, 0.58, 0, 0.03);
    Y.kutu(0.3, 0.012, 0.22, -0.12, Z + 0.06, -0.18, 'deri', 0xc9a57a, { ry: 0.35 }); Y.kutu(0.3, 0.014, 0.03, -0.12, Z + 0.062, -0.18, 'duz', ILK_RENK.kirmizi, { ry: 0.35 });
    for (const [x, z, s] of [[0.33, 0.3, 1.5], [0.2, 0.36, 1.3], [0.36, 0.14, 1.3]]) sepet(Y, x, z, Z, s);
    Y.silindir(0.016, 0.02, 0.34, 5, -0.36, Z, 0.3, 'kutuk', KTK); kafatasi(Y, -0.36, Z + 0.34, 0.3, 1.1);
  } else if (vr === 1) { // DERİ ÖRTÜLÜ: taşla tutturulmuş deri kapak, uzun işaret direği, çuvallar
    cukur(0, -0.04, 0.27);
    Y.silindir(0.3, 0.3, 0.02, 12, 0, Z + 0.05, -0.04, 'deri', 0xc9a57a);
    desenHalka(Y, 0, -0.04, Z + 0.09, 0.26, 8, [ILK_RENK.kirmizi, ILK_RENK.mavi], 0.035);
    for (const [x, z] of [[-0.12, 0.06], [0.13, -0.12], [0.02, -0.2]]) Y.kure(0.045, x, Z + 0.09, z, 'moloz', TAS[3]);
    Y.silindir(0.016, 0.022, 0.56, 6, 0.36, Z, -0.36, 'kutuk', KTK); flama(Y, 0.36, Z + 0.4, -0.36, 0.16, 0.1, ILK_RENK.mavi); flama(Y, 0.36, Z + 0.28, -0.36, 0.12, 0.07, ILK_RENK.kirmizi);
    cuvalYigini(Y, S, -0.3, 0.34, Z, 0.35); sepet(Y, 0.3, 0.34, Z, 1.5);
  } else { // ÇATILI: çukurun üstünde saman sundurma, yanda sepet ve küp
    cukur(0, 0, 0.24);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) Y.kiris([sx * 0.3, Z, sz * 0.26], [sx * 0.02, Z + 0.34, sz * 0.26], 0.026, 0.026, 'kutuk', KTK);
    Y.kutu(0.04, 0.03, 0.62, 0, Z + 0.33, 0, 'kutuk', KTK_A);
    Y.prizma([[-0.3, 0], [0.3, 0], [0, 0.32]], -0.24, 0.24, 'x', 0, Z + 0.04, 0, 'saman', 0xc8a85a);
    boynuz(Y, 0, Z + 0.36, 0.27, 1.5);
    sepet(Y, -0.36, 0.36, Z, 1.5); sepet(Y, 0.36, -0.34, Z, 1.3); kup(Y, S, 0.34, 0.32, Z, 1.0, 0xa86a44);
  }
}

// ===================== SULANAN TARLA (bronz 2×2) =====================
export function sulananTarla(k, c, vr = 0) {
  // R04a: Mezopotamya sulaması — kerpiç setli kanal, şaduflar, hurmalık, düz damlı bekçi kulübesi
  const S = c.stil, Z = k.kaide(2, 'tas'), Y = new Yerel(k, 0, 0, 0, 0), s = c.s, L = k.lod;
  const kulube = (x, z, w = 0.32) => { kerpicKutle(Y, S, { x, z, y: Z, w, d: 0.26, h: 0.2 * s, kiris: 1 }); kapiK(Y, S, x, z + 0.13, Z + 0.03, 0.09, 0.14); };
  if (vr === 0) {
    suKanali(Y, S, { x: -0.1, z: 0.0, y: Z, w: 0.14, uzun: 1.85, ry: 0, kenarH: 0.05 });
    for (const sx of [-1, 1]) for (let j = 0; j < 2; j++) tarla(Y, S, { x: -0.1 + sx * 0.5, z: -0.5 + j * 0.9, y: Z, w: 0.6, d: 0.72, tur: j ? 'sebze' : 'bugday', sira: 5, ry: 0 });
    sadufK(Y, S, 0.06, -0.3, Z, PI, 1.0); sadufK(Y, S, -0.26, 0.45, Z, 0, 0.9);
    kulube(-0.68, 0.78); hurmaK(Y, 0.75, 0.78, Z, 1.0); hurmaK(Y, 0.55, 0.85, Z, 0.8, 1);
  } else if (vr === 1) {
    // HAVUZ TARLALARI: kerpiç setli dört havuz, kesişen kanallar, ortada şaduf
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const x = -0.42 + i * 0.84, z = -0.4 + j * 0.8;
      for (const sz of [-1, 1]) Y.kutu(0.76, 0.05, 0.05, x, Z, z + sz * 0.34, 'kerpic', S.siva[0]);
      for (const sx of [-1, 1]) Y.kutu(0.05, 0.05, 0.72, x + sx * 0.36, Z, z, 'kerpic', S.siva[0]);
      Y.kutu(0.68, 0.016, 0.62, x, Z, z, 'duz', BRZ.su);
      if (!L) for (let q = 0; q < 6; q++) Y.kutu(0.02, 0.07, 0.02, x - 0.25 + (q % 3) * 0.25, Z + 0.016, z - 0.15 + Math.floor(q / 3) * 0.3, 'ekin', 0x6aa040);
    }
    suKanali(Y, S, { x: 0.0, z: 0.0, y: Z + 0.03, w: 0.1, uzun: 0.1, ry: 0 }); sadufK(Y, S, 0.0, 0.0, Z + 0.05, 0.6, 1.1);
    hurmaK(Y, -0.85, 0.85, Z, 0.95); hurmaK(Y, 0.85, -0.85, Z, 0.9, 2);
  } else {
    // SEKİ TARLALARI: üç kademe, kerpiç istinat setleri, yan kanal, bekçi kulübesi
    for (let i = 0; i < 3; i++) { tarla(Y, S, { x: -0.1, z: -0.55 + i * 0.55, y: Z + i * 0.04, w: 1.3 - i * 0.12, d: 0.42, tur: i === 1 ? 'sebze' : 'bugday', sira: 4 }); Y.kutu(1.36 - i * 0.12, 0.05 + i * 0.04, 0.05, -0.1, Z, -0.55 + i * 0.55 + 0.26, 'kerpic', S.siva[i % S.siva.length]); }
    suKanali(Y, S, { x: 0.72, z: 0.0, y: Z, w: 0.1, uzun: 1.8, ry: 0, kenarH: 0.04 }); sadufK(Y, S, 0.6, -0.3, Z, PI, 1.0);
    kulube(-0.6, 0.85, 0.3); hurmaK(Y, 0.78, 0.72, Z, 0.95); hurmaK(Y, 0.8, -0.75, Z, 0.85, 1);
  }
}

// ===================== BAĞ-BAHÇE (antik 2×2) =====================
export function bagBahce(k, c, vr = 0) {
  const S = c.stil, Z = k.kaide(2, 'tas'), Y = new Yerel(k, 0, 0, 0, 0), s = c.s;
  const R = k.R;
  const asma = (x, z, w, d, sira) => { for (let i = 0; i < sira; i++) { const zz = z - d / 2 + (d * (i + 0.5)) / sira; Y.kutu(w, 0.014, 0.014, x, Z + 0.15, zz, 'kutuk', 0x5a4030); for (const px of [-0.5, -0.17, 0.17, 0.5]) Y.silindir(0.009, 0.012, 0.16, 5, x + px * w, Z, zz, 'kutuk', 0x5a4030); Y.kutu(w * 0.97, 0.07, 0.05, x, Z + 0.08, zz, 'duz', 0x5a9a3a); if (!k.lod) for (let j = 0; j < Math.round(w / 0.08); j++) Y.kure(0.02, x - w / 2 + 0.03 + j * 0.08, Z + 0.07, zz + 0.03, 'duz', j % 3 === 0 ? 0x6a3a5a : 0x8aa850); } };
  const sikma = (x, z) => { Y.kutu(0.4, 0.18 * s, 0.34, x, Z, z, 'tasBlok', S.tasKrem); catiBesik(Y, { x0: x, z0: z, w: 0.4, d: 0.34, y: Z + 0.18 * s, H: 0.1, oh: 0.05, rake: 0.04, kal: 0.02, kivrim: 0, renk: S.kiremit, doku: S.catiDoku, kabukRenk: S.kiris, alin: false, sutun: 4 }); Y.prizma(kemerProfil(0.1, 0.13, 4), 0, 0.02, 'z', x, Z, z + 0.17, 'tahta', 0x4a2e1c); Y.silindir(0.05, 0.055, 0.04, 8, x + 0.28, Z, z + 0.1, 'tahta', 0x8a5a32); };
  const amfora = (x, z, s2 = 1) => { Y.ekle(new THREE.SphereGeometry(0.04 * s2, 8, 6), x, Z + 0.07 * s2, z, 'kerpic', 0xa86a44, { sy: 1.3, yumusak: true }); Y.silindir(0.015 * s2, 0.025 * s2, 0.04 * s2, 6, x, Z + 0.12 * s2, z, 'kerpic', 0xa86a44); Y.silindir(0.02, 0.012, 0.03, 6, x, Z, z, 'kerpic', 0x9a5c3a); };
  if (vr === 0) {
    asma(-0.15, -0.3, 1.0, 0.8, 4); asma(-0.15, 0.55, 1.0, 0.4, 2); sikma(0.6, -0.4); for (const [x, z] of [[0.45, 0.1], [0.6, 0.2], [0.72, 0.1]]) amfora(x, z);
    agac(Y, 0.65, 0.65, Z, 'zeytin', 1.0);
  } else if (vr === 1) {
    for (let i = 0; i < 9; i++) agac(Y, -0.6 + (i % 3) * 0.55, -0.55 + Math.floor(i / 3) * 0.55, Z, 'zeytin', 1.0 + R() * 0.2);
    for (const [x0, z0, x1, z1] of [[-0.9, 0.85, 0.9, 0.85], [0.9, 0.85, 0.9, -0.85]]) Y.k.cit(Y.nokta(x0, 0, z0)[0], Y.nokta(x0, 0, z0)[2], Y.nokta(x1, 0, z1)[0], Y.nokta(x1, 0, z1)[2], Z, 0x8a8478, 0.08);
    amfora(-0.8, 0.6); amfora(-0.68, 0.7); cuvalYigini(Y, S, 0.7, 0.62, Z, 0.4);
  } else {
    cardak(Y, S, { x: -0.1, z: -0.2, y: Z, w: 0.8, d: 0.7 }); asma(-0.1, 0.62, 0.9, 0.3, 2);
    // küçük sütunlu köşk
    Y.kutu(0.34, 0.03, 0.3, 0.62, Z, -0.55, 'mermer', S.tasAcik);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) Y.silindir(0.016, 0.02, 0.2, 7, 0.62 + sx * 0.13, Z + 0.03, -0.55 + sz * 0.11, 'mermer', S.tasAcik);
    catiBesik(Y, { x0: 0.62, z0: -0.55, w: 0.38, d: 0.34, y: Z + 0.23, H: 0.08, oh: 0.03, rake: 0.03, kal: 0.02, kivrim: 0, renk: S.kiremit, doku: S.catiDoku, kabukRenk: S.kiris, alin: false, sutun: 3 });
    for (const [x, z] of [[0.55, 0.35], [0.7, 0.45], [0.62, 0.3]]) amfora(x, z, 0.9); agac(Y, 0.7, 0.75, Z, 'selvi', 1.0);
  }
}

// ===================== KURUTMA RAFI (göçebe 1×1) =====================
export function kurutmaRafi(k, c, vr = 0) {
  const S = c.stil, Z = k.kaide(1, 'toprak'), Y = new Yerel(k, 0, 0, 0, 0), R = k.R;
  const K = ILK_RENK;
  // asılı şeritler: deri, et, balık, keçe (renkli uçlu) dönüşümlü; rafHatti yerel x boyunca
  const rafHatti = (x, z, y, L, n, ry = 0, bas = 0) => {
    const A = Y.alt(x, z, ry);
    A.kutu(L, 0.024, 0.024, 0, y, 0, 'kutuk', KTK_A);
    for (let i = 0; i < n; i++) {
      const lx = -L / 2 + 0.05 + ((L - 0.1) * i) / Math.max(1, n - 1), t = (i + bas) % 4, h = 0.13 + R() * 0.05;
      if (t === 0) A.kutu(0.04, h, 0.008, lx, y - h, 0, 'deri', 0xc9a57a);
      else if (t === 1) A.kutu(0.03, h * 0.85, 0.012, lx, y - h * 0.85, 0, 'kumas', 0xa8402e);
      else if (t === 2) { A.prizma([[0, 0], [0.026, -0.05], [0, -0.11], [-0.026, -0.05]], -0.006, 0.006, 'z', lx, y, 0, 'duz', 0xb8c4cc); if (!k.lod) A.prizma([[0, 0], [0.02, -0.035], [-0.02, -0.035]], -0.005, 0.005, 'z', lx, y - 0.1, 0, 'duz', 0x8a98a4); }
      else { A.kutu(0.05, h, 0.008, lx, y - h, 0, 'kumas', K.kece); A.kutu(0.052, 0.025, 0.01, lx, y - h, 0, 'duz', i % 2 ? K.mavi : K.kirmizi); }
    }
  };
  const kilim = (x, z, w, d) => { Y.kutu(w, 0.012, d, x, Z, z, 'kumas', K.kece); for (const s of [-1, 1]) Y.kutu(w, 0.014, 0.03, x, Z, z + s * (d / 2 - 0.035), 'duz', K.kirmizi); if (!k.lod) for (let i = 0; i < 3; i++) Y.kutu(0.04, 0.016, 0.04, x - w / 3 + (i * w) / 3, Z, z, 'duz', K.mavi, { ry: PI / 4 }); };
  if (vr === 0) { // UZUN ÇİFT A-ÇATKI: iki kat ip, altta keçe kilim, uçlarda flama
    kilim(0, 0.02, 0.78, 0.3);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) Y.kiris([sx * 0.4, Z, sz * 0.17], [sx * 0.4, Z + 0.5, 0], 0.03, 0.03, 'kutuk', KTK);
      Y.kutu(0.06, 0.03, 0.06, sx * 0.4, Z + 0.44, 0, 'kumas', K.kirmizi);
      flama(Y, sx * 0.4, Z + 0.5, 0, 0.14, 0.08, sx > 0 ? K.mavi : K.kirmizi, sx > 0 ? 0 : PI);
    }
    rafHatti(0, 0, Z + 0.48, 0.86, k.lod ? 5 : 9);
    rafHatti(0, 0, Z + 0.3, 0.7, k.lod ? 4 : 7, 0, 2);
    sepet(Y, 0.3, 0.34, Z, 1.4); sepet(Y, -0.32, -0.34, Z, 1.2);
  } else if (vr === 1) { // GERGİ ÇERÇEVESİ + SEKİ: gerilmiş büyük deri, alçak seki üstünde keçe ve balık
    const A = Y.alt(-0.12, -0.2, 0.25);
    for (const s of [-1, 1]) A.silindir(0.022, 0.026, 0.56, 6, s * 0.24, Z, 0, 'kutuk', KTK);
    for (const yy of [0.08, 0.52]) A.kutu(0.56, 0.024, 0.024, 0, Z + yy, 0, 'kutuk', KTK_A);
    A.prizma([[-0.19, 0.11], [0.19, 0.12], [0.17, 0.3], [0.2, 0.48], [-0.18, 0.48], [-0.2, 0.3]], -0.006, 0.006, 'z', 0, Z, 0, 'deri', 0xd8b890);
    A.kutu(0.24, 0.09, 0.01, 0, Z + 0.25, 0.006, 'duz', K.okr, { rz: PI / 4 });
    if (!k.lod) for (let i = 0; i < 4; i++) A.kutu(0.006, 0.05, 0.006, -0.21 + i * 0.14, Z + 0.47, 0.01, 'duz', 0xe8dcc0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) Y.kutu(0.03, 0.2, 0.03, 0.12 + sx * 0.24, Z, 0.22 + sz * 0.13, 'kutuk', KTK);
    for (let i = 0; i < 5; i++) Y.kutu(0.55, 0.018, 0.045, 0.12, Z + 0.2, 0.12 + i * 0.05, 'kutuk', i % 2 ? KTK_A : 0x7a5634);
    Y.kutu(0.2, 0.012, 0.24, -0.01, Z + 0.22, 0.22, 'kumas', K.kece); Y.kutu(0.2, 0.014, 0.03, -0.01, Z + 0.222, 0.32, 'duz', K.kirmizi);
    Y.kutu(0.16, 0.012, 0.24, 0.26, Z + 0.22, 0.22, 'kumas', K.mavi); Y.kutu(0.04, 0.016, 0.04, 0.26, Z + 0.225, 0.22, 'duz', K.altin, { ry: PI / 4 });
    if (!k.lod) for (let i = 0; i < 3; i++) Y.prizma([[0, 0], [0.022, -0.045], [0, -0.1], [-0.022, -0.045]], -0.005, 0.005, 'z', 0.04 + i * 0.08, Z + 0.235, 0.12, 'duz', 0xb8c4cc, { rx: -PI / 2 });
    sepet(Y, 0.36, -0.3, Z, 1.5); kutukTomruk(Y, -0.4, 0.38, Z, 0.26, 0.2, 0.035);
  } else { // TÜTSÜ ÜÇAYAĞI: uzun sehpa, üç kolda asılı et-balık, altta ateş, tepede tuğ
    const H = 0.66;
    for (let i = 0; i < 3; i++) { const a = (i / 3) * PI * 2 + 0.5; Y.kiris([Math.cos(a) * 0.36, Z, Math.sin(a) * 0.36], [0, Z + H, 0], 0.032, 0.032, 'kutuk', KTK); }
    Y.kutu(0.08, 0.04, 0.08, 0, Z + H - 0.08, 0, 'kumas', K.kirmizi); Y.kutu(0.07, 0.03, 0.07, 0, Z + H - 0.04, 0, 'kumas', K.mavi, { ry: PI / 4 });
    for (let i = 0; i < 3; i++) { const a = (i / 3) * PI * 2 + 0.5 + PI / 3; rafHatti(Math.cos(a) * 0.12, Math.sin(a) * 0.12, Z + 0.42, 0.26, 3, -a + PI / 2, i); }
    for (let i = 0; i < 7; i++) { const a = (i / 7) * PI * 2; Y.kutu(0.06, 0.045, 0.05, Math.cos(a) * 0.1, Z, Math.sin(a) * 0.1, 'moloz', TAS[i % 4], { ry: -a }); }
    alev(Y, 0, Z, 0, 0.45, true);
    Y.silindir(0.01, 0.012, 0.28, 5, 0, Z + H, 0, 'kutuk', KTK); Y.koni(0.022, 0.06, 6, 0, Z + H + 0.28, 0, 'duz', K.altin);
    flama(Y, 0, Z + H + 0.12, 0, 0.18, 0.1, K.kirmizi); if (!k.lod) flama(Y, 0, Z + H + 0.02, 0, 0.12, 0.07, K.mavi);
    kutukTomruk(Y, 0.2, 0.36, Z, 0.24, 0, 0.035); sepet(Y, -0.36, 0.3, Z, 1.4);
  }
}
