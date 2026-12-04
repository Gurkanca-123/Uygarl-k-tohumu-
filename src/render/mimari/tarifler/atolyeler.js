// Atölyeler (1×1): Demirci, Eritme Fırını (bronz); Dokuma Atölyesi (Orta Çağ); Darphane (antik); Alet Yapımcısı (taş devri). Her biri 3 varyant.
// Stil paketi bina çağından gelir (bronz/antik → 'antik', taş devri → 'ilkel'). Ortak: parcalar_atolye.js (+ kanat.js, parcalar.js, parcalar_avlu.js, parcalar_su.js).
import * as THREE from 'three';
import { Yerel, kemerProfil } from '../geometri.js';
import { catiBesik, catiTek } from '../cati.js';
import { kanat } from '../kanat.js';
import { ocak, ors, koruk, suKabi, aletRafi, komurYigini, kilFirin, gerdirme, boyaKazani, tezgah, sutunCephe, deriBarinak, cakmakTasi, ogutmeTasi, atesNokta, dumanNokta } from '../parcalar_atolye.js';
import { fici, saman, agac } from '../parcalar_avlu.js';
import { arabaKasa, cuvalYigini } from '../parcalar_su.js';
import { sepet, kutukTomruk, boynuz, alev, ILK_RENK } from '../parcalar_ilkel.js';
import { kup } from '../parcalar_tarim.js';
import { kerpicKutle, kapiK, pencK, hasirTente, merdivenK, kulceYigini, BRZ, ciniRenk, carp } from './bronz.js';

export const VARYANT_ADET = 3;
const PI = Math.PI;

const govde = (Y, S, w, h, d, x, y, z, siva) => Y.kutu(w, h, d, x, y, z, 'kerpic', siva);
const atlak = (Y, S, o) => catiBesik(Y, { oh: 0.05, rake: 0.04, kal: 0.022, kivrim: 0, renk: S.kiremit, doku: S.catiDoku, kabukRenk: S.kiris, th: 0.009, alin: false, ...o });
function kapiAgzi(Y, S, x, z, y, w, h, parlak = true) { // +z'ye bakan kemerli koyu ağız (+ ışıltı)
  Y.prizma(kemerProfil(w, h, 5), 0, 0.02, 'z', x, y, z, 'duz', 0x1c1410);
  if (parlak) Y.kutu(w * 0.6, h * 0.35, 0.012, x, y + 0.02, z + 0.014, 'duz', 0xff7a2a, { isil: true, arka: true });
}

// ================= DEMİRCİ =================
export function demirci(k, c, vr = 0) {
  // R04a: bronz dökümcü-demirci — kerpiç işlik, hasır revak, ocak bacası, örs, körük, sığır postu külçeler
  const S = c.stil, Z = k.kaide(1, 'tas'), Y = new Yerel(k, 0, 0, 0, 0), s = c.s, L = k.lod;
  const siva = S.siva[vr % S.siva.length], cn = ciniRenk(S);
  if (vr === 0) {
    // AÇIK İŞLİK: arkada kerpiç depo, önde hasır revak altında ocak
    kerpicKutle(Y, S, { x: 0.0, z: -0.27, y: Z, w: 0.64, d: 0.2, h: 0.3 * s, renk: siva });
    Y.kutu(0.05, 0.22, 0.36, -0.3, Z, 0.02, 'kerpic', siva); Y.kutu(0.055, 0.02, 0.365, -0.3, Z + 0.22, 0.02, 'duz', cn);
    hasirTente(Y, S, { x: 0.02, z: 0.04, y: Z, w: 0.6, d: 0.42, h: 0.24 });
    ocak(Y, S, { x: -0.16, z: -0.08, y: Z, w: 0.24, h: 0.18, bacaH: 0.34 * s, doku: 'kerpic', renk: BRZ.terra });
    koruk(Y, S, -0.01, -0.08, Z); ors(Y, S, 0.1, 0.08, Z); suKabi(Y, S, 0.24, 0.14, Z); kulceYigini(Y, 0.27, 0.34, Z, L ? 2 : 4);
    komurYigini(Y, -0.25, 0.3, Z, 0.9);
  } else if (vr === 1) {
    // KAPALI DÖKÜMHANE: çinili kuşaklı blok, kızıl ağız, kerpiç baca
    const yt = kerpicKutle(Y, S, { x: -0.06, z: -0.08, y: Z, w: 0.56, d: 0.42, h: 0.26 * s, renk: siva });
    kapiAgzi(Y, S, -0.06, 0.13, Z + 0.03, 0.2, 0.19); atesNokta(Y, -0.06, Z + 0.09, 0.16, 0.9);
    Y.kutu(0.12, 0.48 * s, 0.12, 0.3, Z, -0.12, 'kerpic', carp(siva, 1.04)); Y.kutu(0.14, 0.03, 0.14, 0.3, Z + 0.48 * s, -0.12, 'duz', cn);
    dumanNokta(Y, 0.3, Z + 0.54 * s, -0.12, 1.0); merdivenK(Y, -0.38, -0.1, Z, yt - Z + 0.03, -PI / 2);
    ors(Y, S, 0.12, 0.3, Z); koruk(Y, S, -0.2, 0.3, Z, PI); kulceYigini(Y, 0.3, 0.22, Z, L ? 2 : 5);
    if (!L) Y.ekle(new THREE.TorusGeometry(0.03, 0.007, 5, 9, PI * 1.6), -0.26, Z + 0.21, 0.152, 'duz', BRZ.tunc, { rz: PI / 2 + 0.3 });
  } else {
    // KADEMELİ İŞLİK: üst odalı kerpiç ev, yanda hasır altında ocak ve alet rafı
    const yt = kerpicKutle(Y, S, { x: -0.14, z: -0.14, y: Z, w: 0.42, d: 0.36, h: 0.24 * s, renk: siva });
    kerpicKutle(Y, S, { x: -0.2, z: -0.2, y: yt, w: 0.22, d: 0.2, h: 0.14 * s, renk: carp(siva, 1.05), kaide: false, kiris: 1, par: 0.04 });
    kapiK(Y, S, -0.2, 0.04, Z + 0.03, 0.11, 0.17, 0, true); pencK(Y, S, -0.2, yt + 0.05, -0.1);
    hasirTente(Y, S, { x: 0.22, z: 0.06, y: Z, w: 0.3, d: 0.5, h: 0.22 });
    ocak(Y, S, { x: 0.22, z: -0.08, y: Z, w: 0.22, h: 0.18, bacaH: 0.32 * s, doku: 'kerpic', renk: BRZ.terra });
    ors(Y, S, 0.2, 0.22, Z); aletRafi(Y, S, -0.1, 0.13, Z, 0, 0.2); kulceYigini(Y, 0.0, 0.32, Z, 3);
    Y.silindir(0.04, 0.04, 0.008, 10, -0.36, Z + 0.17, 0.05, 'duz', BRZ.kirmizi, { rx: PI / 2 }); Y.silindir(0.012, 0.012, 0.012, 7, -0.36, Z + 0.17, 0.058, 'duz', BRZ.altin, { rx: PI / 2 });
    komurYigini(Y, -0.3, 0.3, Z);
  }
}

// ================= ERİTME FIRINI =================
export function eritmeFirini(k, c, vr = 0) {
  // R04a: bakır/kalay eritme — kil fırın, körükler, cüruf, külçe; kerpiç rüzgâr siperi ve hasır gölgelik
  const S = c.stil, Z = k.kaide(1, 'tas'), Y = new Yerel(k, 0, 0, 0, 0), s = c.s, L = k.lod, cn = ciniRenk(S);
  const cevherKup = (x, z, y) => kup(Y, S, x, z, y, 0.8, BRZ.malakit);
  if (vr === 0) {
    // AÇIK FIRIN: ortada kil fırın, iki körük, arkada yay biçimli kerpiç siper ve hasır
    for (let i = 0; i < 4; i++) { const a = PI + 0.4 + i * 0.55; Y.kutu(0.18, 0.2, 0.06, Math.cos(a) * 0.32, Z, Math.sin(a) * 0.3 - 0.05, 'kerpic', S.siva[i % S.siva.length], { ry: -a + PI / 2 }); }
    kilFirin(Y, S, { x: 0.02, z: -0.02, y: Z, r: 0.15, h: 0.5 * s });
    koruk(Y, S, -0.2, 0.1, Z, -PI / 2); koruk(Y, S, 0.22, 0.08, Z, PI / 2);
    hasirTente(Y, S, { x: 0.0, z: -0.26, y: Z, w: 0.6, d: 0.2, h: 0.24 });
    komurYigini(Y, -0.3, 0.3, Z, 0.9, 0x3a3430); kulceYigini(Y, 0.2, 0.32, Z, L ? 2 : 4); cevherKup(0.32, 0.22, Z);
  } else if (vr === 1) {
    // FIRIN SEKİSİ: kerpiç seki üstünde üç kızıl pota ocağı, arkada duvar ve baca
    kerpicKutle(Y, S, { z: -0.28, y: Z, w: 0.7, d: 0.16, h: 0.28 * s, renk: S.siva[1 % S.siva.length] });
    Y.kutu(0.66, 0.1, 0.2, 0, Z, -0.06, 'kerpic', BRZ.terra); Y.kutu(0.68, 0.016, 0.22, 0, Z + 0.1, -0.06, 'duz', cn);
    for (let i = 0; i < 3; i++) { const x = -0.22 + i * 0.22; Y.silindir(0.06, 0.05, 0.05, 8, x, Z + 0.1, -0.06, 'kerpic', carp(BRZ.terra, 0.85)); Y.silindir(0.045, 0.045, 0.006, 8, x, Z + 0.15, -0.06, 'duz', 0xff7a2a, { isil: true }); atesNokta(Y, x, Z + 0.17, -0.06, 0.5); }
    Y.kutu(0.1, 0.56 * s, 0.1, 0.28, Z, -0.3, 'kerpic', carp(S.siva[0], 1.04)); dumanNokta(Y, 0.28, Z + 0.6 * s, -0.3, 1.0);
    for (let i = 0; i < (L ? 1 : 3); i++) koruk(Y, S, -0.22 + i * 0.22, 0.16, Z, PI);
    kulceYigini(Y, 0.3, 0.3, Z, 5); arabaKasa(Y, S, -0.25, 0.32, Z, 0.3);
  } else {
    // RÜZGÂR FIRINI: yüksek konik kerpiç fırın, çini bilezik, yanında kömür höyüğü ve revak
    Y.silindir(0.11, 0.19, 0.5 * s, 9, -0.12, Z, -0.1, 'kerpic', BRZ.terra); Y.silindir(0.125, 0.125, 0.03, 9, -0.12, Z + 0.3 * s, -0.1, 'duz', cn);
    Y.silindir(0.1, 0.11, 0.04, 9, -0.12, Z + 0.5 * s, -0.1, 'kerpic', carp(BRZ.terra, 0.85)); dumanNokta(Y, -0.12, Z + 0.56 * s, -0.1, 1.1);
    Y.prizma(kemerProfil(0.1, 0.1, 4), 0, 0.02, 'z', -0.12, Z, 0.08, 'duz', BRZ.koyu); Y.kutu(0.06, 0.04, 0.012, -0.12, Z + 0.02, 0.1, 'duz', 0xff7a2a, { isil: true, arka: true }); atesNokta(Y, -0.12, Z + 0.05, 0.11, 0.8);
    Y.ekle(new THREE.SphereGeometry(0.17, 9, 4, 0, PI * 2, 0, PI / 2), 0.24, Z, -0.18, 'toprak', 0x3a3028, { yumusak: true }); dumanNokta(Y, 0.24, Z + 0.18, -0.18, 0.8);
    hasirTente(Y, S, { x: 0.18, z: 0.24, y: Z, w: 0.34, d: 0.24, h: 0.2 });
    koruk(Y, S, 0.08, 0.06, Z, PI / 2); kulceYigini(Y, 0.18, 0.24, Z, L ? 2 : 4); cevherKup(-0.32, 0.3, Z); komurYigini(Y, -0.3, 0.18, Z, 0.8, 0x8a5a3a);
  }
}

// ================= DOKUMA ATÖLYESİ =================
export function dokumaAtolyesi(k, c, vr = 0) {
  const S = c.stil, Z = k.kaide(1, 'tas'), Y = new Yerel(k, 0, 0, 0, 0), s = c.s;
  const siva = S.siva[(vr + 1) % S.siva.length];
  if (vr === 0) {
    kanat(Y, S, { Z, w: 0.56, d: 0.4, h1: 0.18, h2: 0.2 * s, H: 0.22 * s, cx: 0.0, cz: -0.08, cikma: ['z+'], desen: 'carpraz', renk: S.kiremit, doku: S.catiDoku, siva,
      yuz: { 'z+': { kapi: { x: 0.14, w: 0.1, h: 0.16 }, zemin: [{ x: -0.14, w: 0.14, h: 0.09, tip: 'cift' }], ust: [{ x: -0.14, w: 0.14, tip: 'cift' }, { x: 0.14, w: 0.08 }] }, 'x+': { ust: [{ x: 0, w: 0.085 }] } },
      baca: [{ x: -0.15, h: 0.14 }] });
    gerdirme(Y, S, { x: -0.3, z: 0.36, y: Z, w: 0.36, h: 0.26, ry: 0 }); boyaKazani(Y, S, 0.06, 0.38, Z, 3);
  } else if (vr === 1) {
    kanat(Y, S, { Z, w: 0.5, d: 0.4, h1: 0.18, h2: 0.22 * s, H: 0.24 * s, cx: -0.05, cz: -0.1, cikma: ['z+', 'x+'], desen: 'ince', renk: S.kiremit, doku: S.catiDoku, siva,
      yuz: { 'z+': { kapi: { x: -0.12, w: 0.1, h: 0.16 }, zemin: [{ x: 0.12, w: 0.1, h: 0.09 }], ust: [{ x: -0.12, w: 0.08 }, { x: 0.1, w: 0.12, tip: 'cift' }] }, 'x+': { zemin: [{ x: 0, w: 0.07, h: 0.09 }], ust: [{ x: 0, w: 0.085 }] } }, baca: [{ x: 0.12, h: 0.14 }] });
    gerdirme(Y, S, { x: 0.36, z: 0.3, y: Z, w: 0.26, h: 0.24, ry: PI / 2 }); gerdirme(Y, S, { x: -0.32, z: 0.36, y: Z, w: 0.28, h: 0.22, ry: 0 });
    tezgah(Y, S, 0.08, 0.38, Z, 0.2);
  } else {
    const a = kanat(Y, S, { Z, w: 0.5, d: 0.38, h1: 0.18, h2: 0.22 * s, H: 0.26 * s, cx: 0.0, cz: -0.1, cikma: ['z+'], desen: 'v', renk: S.kiremit, doku: S.catiDoku, siva,
      yuz: { 'z+': { kapi: { x: 0.14, w: 0.1, h: 0.16 }, zemin: [{ x: -0.12, w: 0.12, h: 0.09, tip: 'cift' }], ust: [{ x: -0.12, w: 0.1 }, { x: 0.14, w: 0.08 }] }, 'x+': { ust: [{ x: 0, w: 0.085 }] } } });
    // kurutma tavanarası: yan alında kafesli (jaluzi) açıklık
    const g = a.W.alt(0.25 + 0.05, a.czU, Math.PI / 2, a.yU + 0.2 * s + 0.06); g.cephe = true;
    for (let i = 0; i < 4; i++) g.kutu(0.14 - i * 0.025, 0.012, 0.02, 0, i * 0.026, 0.004, 'tahta', 0x6a4a2c, { rx: -0.35 });
    boyaKazani(Y, S, -0.3, 0.4, Z, 3); gerdirme(Y, S, { x: 0.3, z: 0.38, y: Z, w: 0.3, h: 0.24, ry: PI / 2 });
  }
}

// ================= DARPHANE (antik) =================
export function darphane(k, c, vr = 0) {
  const S = c.stil, Z = k.kaide(1, 'tas'), Y = new Yerel(k, 0, 0, 0, 0), s = c.s;
  if (vr === 0) {
    for (let i = 0; i < 3; i++) Y.kutu(0.7 - i * 0.04, 0.025, 0.7 - i * 0.04, 0, Z + i * 0.025, 0, 'mermer', i % 2 ? S.tasAcik : S.tasKrem ?? S.tasAcik);
    govde(Y, S, 0.4, 0.3 * s, 0.34, 0, Z + 0.075, -0.1, 0xe8d8b8);
    sutunCephe(Y, S, { x: 0, z: 0.2, y: Z + 0.075, w: 0.36, h: 0.3 * s, adet: 4, derin: 0.14 });
    atlak(Y, S, { x0: 0, z0: -0.1, w: 0.46, d: 0.42, y: Z + 0.075 + 0.3 * s, H: 0.09 * s });
    Y.silindir(0.03, 0.03, 0.01, 9, 0, Z + 0.075 + 0.3 * s + 0.1, 0.27, 'duz', S.altin, { rx: PI / 2 });
    Y.kutu(0.07, 0.15, 0.02, 0, Z + 0.075, 0.11, 'tahta', 0x6a4a2a, { arka: true });
  } else if (vr === 1) {
    govde(Y, S, 0.5, 0.3 * s, 0.42, 0, Z, -0.02, 0xe8d8b8);
    atlak(Y, S, { x0: 0, z0: -0.02, w: 0.5, d: 0.42, y: Z + 0.3 * s, H: 0.15 * s });
    Y.prizma(kemerProfil(0.14, 0.2, 6), 0, 0.03, 'z', 0, Z, 0.19, 'tahta', 0x4a2e1c);
    for (const sx of [-1, 1]) { Y.prizma(kemerProfil(0.06, 0.12, 5), 0, 0.02, 'z', sx * 0.17, Z + 0.1, 0.19, 'duz', 0xffc070, { isil: true }); Y.kutu(0.09, 0.012, 0.03, sx * 0.17, Z + 0.09, 0.2, 'tasBlok', S.tas); }
    Y.silindir(0.008, 0.01, 0.4, 5, 0.32, Z, 0.3, 'kutuk', S.kiris); Y.kutu(0.12, 0.07, 0.008, 0.38, Z + 0.34, 0.3, 'kumas', 0x6a3a8a);
    Y.kutu(0.07, 0.06, 0.06, -0.3, Z, 0.32, 'tahta', 0x9a6a3a, { ry: 0.3 }); Y.silindir(0.03, 0.03, 0.01, 8, -0.3, Z + 0.065, 0.32, 'duz', S.altin);
  } else {
    // THOLOS: yuvarlak hücre + çevre sütunlar + konik çatı
    Y.silindir(0.4, 0.42, 0.04, 14, 0, Z, 0, 'mermer', S.tasAcik);
    Y.silindir(0.22, 0.22, 0.3 * s, 12, 0, Z + 0.04, 0, 'kerpic', 0xe8d8b8);
    const n = k.lod ? 5 : 8;
    for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2; Y.silindir(0.022, 0.028, 0.3 * s, 8, Math.cos(a) * 0.32, Z + 0.04, Math.sin(a) * 0.32, 'mermer', S.tasAcik); Y.kutu(0.06, 0.014, 0.06, Math.cos(a) * 0.32, Z + 0.04 + 0.3 * s, Math.sin(a) * 0.32, 'mermer', S.tasAcik, { ry: -a }); }
    Y.silindir(0.37, 0.37, 0.035, 14, 0, Z + 0.04 + 0.3 * s + 0.014, 0, 'mermer', S.tasAcik);
    Y.silindir(0.0, 0.34, 0.22 * s, 14, 0, Z + 0.09 + 0.3 * s, 0, 'kiremit', S.kiremit[0], { yumusak: false });
    Y.kure(0.025, 0, Z + 0.09 + 0.3 * s + 0.22 * s, 0, 'duz', S.altin);
    Y.prizma(kemerProfil(0.12, 0.2, 5), 0, 0.03, 'z', 0, Z + 0.04, 0.215, 'tahta', 0x4a2e1c);
  }
}

// ================= ALET YAPIMCISI (taş devri) =================
export function aletYapimcisi(k, c, vr = 0) {
  const S = c.stil, Z = k.kaide(1, 'toprak'), Y = new Yerel(k, 0, 0, 0, 0), s = c.s, R = k.R;
  const TAS = [0xc4bdae, 0xb8b2a4, 0xd0c8b6, 0xd8d1bf], CAKMAK = [0x7a8aa4, 0xd8d1bf, 0x9aa6b8], KTK = 0x6b4a2c;
  // taş tezgâh: iki ayak taşı + kalın açık levha + üstünde yarım işler
  const tezgah = (x, z, ry = 0, w = 0.36) => {
    const A = Y.alt(x, z, ry);
    for (const sx of [-1, 1]) A.kutu(0.09, 0.11, 0.16, sx * w * 0.33, Z, 0, 'moloz', TAS[sx > 0 ? 1 : 2]);
    A.kutu(w, 0.05, 0.22, 0, Z + 0.11, 0, 'moloz', TAS[3], { ry: 0.04 });
    A.kutu(0.06, 0.035, 0.045, -0.08, Z + 0.16, 0.02, 'moloz', CAKMAK[0], { ry: 0.5 }); A.kure(0.03, 0.1, Z + 0.185, -0.03, 'moloz', TAS[0]);
    if (!Y.k.lod) for (let i = 0; i < 3; i++) A.koni(0.016, 0.03, 3, 0.02 + i * 0.03, Z + 0.16, 0.06, 'duz', CAKMAK[i % 3], { rz: 1.2 });
  };
  // iri balta tabelası: dikili sap + açık taş ağız + okr bağ
  const iriBalta = (x, z, ry, h = 0.56) => {
    const A = Y.alt(x, z, ry);
    A.silindir(0.024, 0.03, h, 6, 0, Z, 0, 'kutuk', KTK);
    A.prizma([[0, 0], [0.17, -0.05], [0.2, 0.06], [0.17, 0.16], [0, 0.1]], -0.022, 0.022, 'z', 0.02, Z + h - 0.18, 0, 'moloz', TAS[3]);
    A.kutu(0.065, 0.06, 0.065, 0, Z + h - 0.15, 0, 'kumas', ILK_RENK.okr);
  };
  // yonga yığını: açık taş tepecik + mavimsi çakmak yongaları
  const yonga = (x, z, n = 8) => {
    Y.koni(0.12, 0.07, 7, x, Z, z, 'moloz', TAS[1]);
    for (let i = 0; i < (Y.k.lod ? 3 : n); i++) Y.koni(0.022, 0.04, 3, x + (R() - 0.5) * 0.2, Z + 0.02 + R() * 0.04, z + (R() - 0.5) * 0.16, 'duz', CAKMAK[i % 3], { rx: R() - 0.5, rz: R() - 0.5 });
  };
  const mizrak = (a, b) => { Y.kiris(a, b, 0.016, 0.016, 'kutuk', 0x8a6238); const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d); Y.kiris(b, [b[0] + (d[0] / L) * 0.1, b[1] + (d[1] / L) * 0.1, b[2] + (d[2] / L) * 0.1], 0.04, 0.014, 'moloz', CAKMAK[1]); };
  if (vr === 0) { // DERİ SUNDURMA: önde taş tezgâh, yanda iri balta tabelası, yonga yığını
    deriBarinak(Y, S, { x: -0.08, z: -0.16, y: Z, w: 0.52, d: 0.4, h: 0.32 * s, ry: 0 });
    tezgah(-0.05, 0.2, 0.1); iriBalta(0.36, 0.2, -0.5);
    yonga(0.24, -0.26); kutukTomruk(Y, -0.38, 0.36, Z, 0.22, 0.3, 0.04);
    sepet(Y, -0.36, 0.08, Z, 1.3); boynuz(Y, -0.08, Z + 0.32 * s + 0.02, -0.16, 1.4);
  } else if (vr === 1) { // YUVARLAK KULÜBE + MIZRAK SEHPASI: tepede kemik, önde örs taşı, yongalar
    Y.silindir(0.24, 0.26, 0.2, 10, -0.08, Z, -0.12, 'kutuk', 0x7a5634);
    Y.silindir(0.0, 0.32, 0.28 * s, 10, -0.08, Z + 0.2, -0.12, 'saman', 0xc8a85a, { yumusak: false });
    Y.silindir(0.33, 0.33, 0.03, 10, -0.08, Z + 0.2, -0.12, 'duz', ILK_RENK.okr);
    Y.prizma(kemerProfil(0.12, 0.15, 4), 0, 0.02, 'z', -0.08, Z, 0.135, 'duz', 0x1c1410);
    boynuz(Y, -0.08, Z + 0.2 + 0.28 * s, -0.12, 1.6);
    for (const sz of [-1, 1]) Y.silindir(0.02, 0.024, 0.4, 6, 0.38, Z, sz * 0.16, 'kutuk', KTK);
    Y.kutu(0.03, 0.03, 0.4, 0.38, Z + 0.36, 0, 'kutuk', KTK);
    for (let i = 0; i < 3; i++) mizrak([0.24, Z, -0.12 + i * 0.12], [0.37, Z + 0.4, -0.12 + i * 0.12]);
    tezgah(0.05, 0.3, 0, 0.32); yonga(-0.3, 0.3, 7); yonga(0.32, 0.36, 5);
  } else { // AÇIK İŞLİK: deri rüzgârlık, dev el baltası menhiri, iki tezgâh, ateş
    for (const [x, ry] of [[-0.25, 0.3], [0.25, -0.3]]) Y.kutu(0.3, 0.28 * s, 0.025, x, Z, -0.26, 'deri', 0xc9a57a, { ry });
    for (const x of [-0.39, 0.39]) Y.silindir(0.02, 0.024, 0.32, 6, x, Z, -0.2, 'kutuk', KTK);
    Y.kutu(0.24, 0.03, 0.028, -0.25, Z + 0.2, -0.24, 'duz', ILK_RENK.okr, { ry: 0.3 }); Y.kutu(0.24, 0.03, 0.028, 0.25, Z + 0.2, -0.24, 'duz', ILK_RENK.okr, { ry: -0.3 });
    Y.prizma([[-0.08, 0], [0.08, 0], [0.11, 0.16], [0.07, 0.36], [0, 0.5], [-0.07, 0.36], [-0.11, 0.16]], -0.04, 0.04, 'z', 0, Z, -0.16, 'moloz', TAS[3]);
    if (!k.lod) for (const [x, y] of [[-0.04, 0.12], [0.04, 0.24], [-0.03, 0.34]]) Y.kutu(0.05, 0.04, 0.012, x, Z + y, -0.115, 'duz', TAS[1], { rz: 0.6 });
    Y.kutu(0.17, 0.035, 0.085, 0, Z + 0.2, -0.16, 'duz', ILK_RENK.okr);
    tezgah(-0.26, 0.1, 0.35, 0.3); tezgah(0.28, 0.05, -0.35, 0.3);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; Y.kutu(0.05, 0.04, 0.04, 0.02 + Math.cos(a) * 0.09, Z, 0.32 + Math.sin(a) * 0.09, 'moloz', TAS[i % 4], { ry: -a }); }
    alev(Y, 0.02, Z, 0.32, 0.45, true);
    yonga(-0.3, 0.36, 6); yonga(0.34, 0.36, 5);
  }
}

void fici; void saman; void agac;
