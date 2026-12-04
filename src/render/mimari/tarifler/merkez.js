// Merkez binalar (2×2, çağın kimliği): Kamp Ateşi (göçebe), Ocak Meydanı (taş devri), Köy Meydanı (bronz), Agora (antik), Şehir Meydanı (Orta Çağ). 3 varyant.
// Her biri çağının "yerleşim çekirdeği": ateş çemberi → ortak ocak → köy meydanı → stoa/çeşme → belediye + saat kulesi. Merkezler 1.3 ölçekle çizilir (binalar.js).
import * as THREE from 'three';
import { Yerel, kemerProfil } from '../geometri.js';
import { catiBesik, catiTek } from '../cati.js';
import { kanat } from '../kanat.js';
import { tipi, yuvarlakKulube, sepet, kutukTomruk, totemYuzu, boynuz, ILK_RENK, alev, dikiliTas, sancak, keceYurt } from '../parcalar_ilkel.js';
import { atesNokta, dumanNokta, sutunCephe, cakmakTasi } from '../parcalar_atolye.js';
import { deriBarinak } from '../parcalar_atolye.js';
import { kuyu, cesme, fici, saman, agac } from '../parcalar_avlu.js';
import { cuvalYigini } from '../parcalar_su.js';
import { kup } from '../parcalar_tarim.js';
import { tabelaDirek } from '../parcalar_han.js';
import { saatKulesi, flama, kademeliAlin, kemerSirasi } from '../parcalar_lonca.js';
import { portal } from '../parcalar_anit.js';
import { pencere } from '../parcalar.js';
import { kerpicKutle, kapiK, mazgalK, hasirTente, hurmaK, merdivenK, payandalar, BRZ, ciniRenk, carp } from './bronz.js';

export const VARYANT_ADET = 3;
const PI = Math.PI;
const KUTUK = 0x6b4a2c, KUTUK_A = 0x7a5634;

function atesCemberi(Y, x, z, y, r = 0.12, n = 9, buyuk = 1) {
  for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2; Y.kure(0.035 * buyuk + (i % 3) * 0.006, x + Math.cos(a) * r, y + 0.035, z + Math.sin(a) * r, 'moloz', [0x7d7870, 0x8f8a80][i % 2]); }
  for (let i = 0; i < 4; i++) Y.silindir(0.016, 0.016, 0.2 * buyuk, 5, x, y + 0.04, z, 'kutuk', 0x4a3220, { rz: PI / 2 - 0.35, ry: (i / 4) * PI * 2 });
  Y.koni(0.07 * buyuk, 0.07, 6, x, y, z, 'duz', 0xff5a1a, { isil: true }); atesNokta(Y, x, y + 0.06, z, 1.3 * buyuk);
}
function oturak(Y, x, z, y, ry = 0) { const A = Y.alt(x, z, ry); A.silindir(0.04, 0.04, 0.22, 7, 0, y + 0.04 - 0.11, 0, 'kutuk', KUTUK_A, { rz: PI / 2 }); }
const ctx = (k, kaide = 'tas') => ({ Z: k.kaide(2, kaide), Y: new Yerel(k, 0, 0, 0, 0) });
const zemin = (Y, y, r, renk, n = 14) => Y.silindir(r, r * 1.02, 0.014, n, 0, y, 0, 'toprak', renk);

// ===================== KAMP ATEŞİ =====================
// R03: göçebe toplanma anıtı — geniş taş halka, uzun alev + duman, çevrede boyalı toplanma kazıkları ve flamalı ipler.
// Taş kaide yok (çiğnenmiş toprak); silüet: üçayak kazan (v0), uzun tuğ sancağı (v1), bükme fidan kemer (v2).
export function kampAtesi(k, c, vr = 0) {
  const { Z, Y } = ctx(k, 'toprak'), s = c.s, L = k.lod;
  const { kirmizi: KR, mavi: MV, altin: AL, yesil: YS } = ILK_RENK;
  const buyukAtes = (x, z, r = 0.26, g = 1.6) => {
    Y.silindir(r + 0.12, r + 0.14, 0.012, 14, x, Z, z, 'toprak', 0x5a4a38);
    const n = L ? 10 : 14;
    for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2; Y.kutu(0.1, 0.075 + (i % 3) * 0.018, 0.075, x + Math.cos(a) * r, Z, z + Math.sin(a) * r, 'moloz', [0x7d7870, 0x8f8a80, 0x6e6a64][i % 3], { ry: PI / 2 - a }); }
    for (let i = 0; i < 5; i++) Y.silindir(0.024, 0.024, 0.3, 6, x, Z - 0.02, z, 'kutuk', 0x3a2818, { rz: 0.5, ry: (i / 5) * PI * 2 });
    alev(Y, x, Z + 0.02, z, g);
  };
  const kaziklar = (r, n, h, z0 = 0, deri = false) => {
    const ust = [], renk = [KR, MV, AL, YS];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2 + PI / n, x = Math.cos(a) * r, z = z0 + Math.sin(a) * r;
      Y.kutu(0.045, h, 0.045, x, Z, z, 'kutuk', KUTUK); Y.koni(0.034, 0.08, 4, x, Z + h, z, 'kutuk', 0xc9a66a, { ry: PI / 4 });
      Y.kutu(0.05, 0.04, 0.05, x, Z + h * 0.72, z, 'duz', renk[i % 4]);
      ust.push([x, Z + h * 0.84, z]);
    }
    if (L) return;
    for (let i = 0; i < n; i++) {
      const p = ust[i], q = ust[(i + 1) % n], ry = -Math.atan2(q[2] - p[2], q[0] - p[0]);
      Y.kiris(p, q, 0.007, 0.007, 'duz', 0xc8b890);
      if (deri && i % 3 === 0) Y.alt((p[0] + q[0]) / 2, (p[2] + q[2]) / 2, ry).kutu(0.16, 0.13, 0.01, 0, p[1] - 0.135, 0, 'deri', [0xd8b890, 0xb86a50][i % 2]);
      else for (let j = 1; j < 3; j++) { const t = j / 3; Y.alt(p[0] + (q[0] - p[0]) * t, p[2] + (q[2] - p[2]) * t, ry).prizma([[-0.032, 0], [0.032, 0], [0, -0.075]], -0.004, 0.004, 'z', 0, p[1], 0, 'kumas', renk[(i + j) % 4]); }
    }
  };
  const kilim = (x, z, ry, r1, r2) => { Y.kutu(0.3, 0.008, 0.16, x, Z, z, 'kumas', r1, { ry }); Y.kutu(0.2, 0.009, 0.08, x, Z + 0.001, z, 'kumas', r2, { ry }); };
  if (vr === 0) {
    buyukAtes(0, 0.05, 0.26, 1.6);
    const tep = [0, Z + 1.08 * s, 0.05];
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; Y.kiris([Math.cos(a) * 0.4, Z, 0.05 + Math.sin(a) * 0.4], tep, 0.036, 0.036, 'kutuk', KUTUK); }
    Y.silindir(0.04, 0.04, 0.06, 6, 0, tep[1] - 0.06, 0.05, 'duz', KR);
    Y.kiris(tep, [0, Z + 0.64, 0.05], 0.01, 0.01, 'duz', 0x2e2a28);
    Y.silindir(0.1, 0.075, 0.11, 10, 0, Z + 0.54, 0.05, 'duz', 0x2e2a28); Y.silindir(0.105, 0.105, 0.018, 10, 0, Z + 0.64, 0.05, 'duz', 0x4a4440);
    kaziklar(0.62, 10, 0.44 * s);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2 + 0.6; oturak(Y, Math.cos(a) * 0.5, 0.05 + Math.sin(a) * 0.5, Z, -a + PI / 2); }
    keceYurt(Y, { x: -0.6, z: -0.6, y: Z, r: 0.19, duvar: 0.15, cati: 0.2 * s, ry: 0.6 });
    keceYurt(Y, { x: 0.62, z: -0.58, y: Z, r: 0.17, duvar: 0.14, cati: 0.18 * s, kece: 0xd8c09a, catiR: 0xc9a57a, bant: MV, desen: [0xf2ead8, KR], kapi: MV, ry: -0.6 });
    kilim(-0.32, 0.62, 0.3, KR, AL); kilim(0.34, 0.62, -0.3, MV, 0xf2ead8);
  } else if (vr === 1) {
    buyukAtes(0, 0.1, 0.28, 1.9);
    if (!L) for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2; Y.kure(0.04, Math.cos(a) * 0.42, Z + 0.03, 0.1 + Math.sin(a) * 0.42, 'moloz', 0x9a9486, { sy: 0.7 }); }
    sancak(Y, 0.0, -0.38, Z, 1.12 * s, KR, MV);
    Y.silindir(0.08, 0.1, 0.06, 8, 0, Z, -0.38, 'moloz', 0x8f8a80);
    kaziklar(0.66, 12, 0.4 * s, 0.05);
    for (const [x, z, r, kus] of [[-0.62, -0.58, 0.17, KR], [0.64, -0.56, 0.16, MV], [-0.66, 0.6, 0.15, AL]]) tipi(Y, { x, z, y: Z, r, h: 0.52 * s, renk: 0xe2d2b0, kusak: kus });
    for (let i = 0; i < 4; i++) { const a = (i / 4) * PI * 2 + 0.4; oturak(Y, Math.cos(a) * 0.5, 0.1 + Math.sin(a) * 0.5, Z, -a + PI / 2); }
    sepet(Y, 0.6, 0.6, Z, 1.6); sepet(Y, 0.7, 0.5, Z, 1.3); kilim(0.3, 0.66, 0, AL, KR);
  } else {
    buyukAtes(0, 0.05, 0.24, 1.5);
    const seg = L ? 4 : 7, H = 1.14 * s, R = 0.5;
    for (const ry of [PI / 4, -PI / 4]) {
      const A = Y.alt(0, 0.05, ry);
      for (let j = 0; j < seg; j++) { const t0 = (j / seg) * PI, t1 = ((j + 1) / seg) * PI; A.kiris([Math.cos(t0) * R, Z + Math.sin(t0) * H, 0], [Math.cos(t1) * R, Z + Math.sin(t1) * H, 0], 0.036, 0.036, 'kutuk', KUTUK_A); }
      for (const t of [0.22, 0.78]) A.kutu(0.05, 0.05, 0.05, Math.cos(t * PI) * R, Z + Math.sin(t * PI) * H - 0.025, 0, 'duz', ry > 0 ? KR : MV);
    }
    Y.silindir(0.07, 0.07, 0.04, 8, 0, Z + H - 0.01, 0.05, 'duz', AL);
    Y.kiris([0, Z + H, 0.05], [0, Z + H - 0.2, 0.05], 0.008, 0.008, 'duz', 0xc8b890); boynuz(Y, 0, Z + H - 0.26, 0.05, 1.3);
    if (!L) for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; Y.kutu(0.025, 0.16, 0.006, Math.cos(a) * 0.1, Z + H - 0.24, 0.05 + Math.sin(a) * 0.1, 'kumas', [KR, AL, MV][i % 3], { ry: -a }); }
    kaziklar(0.66, 10, 0.4 * s, 0.05, true);
    for (const sx of [-1, 1]) { totemYuzu(Y, sx * 0.58, Z, -0.6, 0.15, 0.28 * s, sx < 0 ? KR : MV, -sx * 0.5); totemYuzu(Y, sx * 0.58, Z + 0.28 * s, -0.6, 0.13, 0.24 * s, AL, -sx * 0.5); boynuz(Y, sx * 0.58, Z + 0.52 * s, -0.6, 1.4, -sx * 0.5); }
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + 1.2; kutukTomruk(Y, Math.cos(a) * 0.44 - Math.sin(a) * 0.2, 0.05 + Math.sin(a) * 0.44 + Math.cos(a) * 0.2, Z, 0.4, -a + PI / 2, 0.04); }
    kilim(-0.4, 0.64, 0.2, KR, AL); kilim(0.4, 0.64, -0.2, YS, 0xf2ead8);
  }
}

// ===================== OCAK MEYDANI =====================
// R03: taş devri megalitik ortak ocak — taş döşemeli kaide, anıtsal ocak, dikili taşlar/trilit/dolmen; kamp ateşinden büyük ve yüksek.
export function ocakMeydani(k, c, vr = 0) {
  const { Z, Y } = ctx(k), s = c.s, L = k.lod;
  const { okr: OKR, koyu: KOYU } = ILK_RENK;
  const TAS = [0xcdc6b4, 0xd8d1bf, 0xc4bdab, 0xe0d9c6]; // açık kireçtaşı (koyu gri cel gölgede siyaha dönüyordu)
  const ocak = (x, z, r = 0.3, g = 1.9, y0 = Z) => {
    Y.silindir(r, r * 1.08, 0.07, 12, x, y0, z, 'tasBlok', 0xb4ae9e);
    Y.silindir(r * 0.7, r * 0.7, 0.074, 12, x, y0, z, 'duz', 0x2a2420);
    const n = L ? 8 : 12;
    for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2; Y.kutu(0.11, 0.1, 0.08, x + Math.cos(a) * r * 0.86, y0 + 0.06, z + Math.sin(a) * r * 0.86, 'moloz', TAS[i % 4], { ry: PI / 2 - a }); }
    for (let i = 0; i < 4; i++) Y.silindir(0.026, 0.026, 0.3, 6, x, y0 + 0.04, z, 'kutuk', 0x3a2818, { rz: 0.55, ry: (i / 4) * PI * 2 + 0.3 });
    alev(Y, x, y0 + 0.07, z, g);
  };
  const boya = (A, y, d) => {
    for (let i = 0; i < 2; i++) for (const sx of [-1, 1]) A.kutu(0.08, 0.022, 0.004, sx * 0.026, y + i * 0.07, d / 2 + 0.003, 'duz', OKR, { rz: sx * 0.6 });
    if (!L) { A.silindir(0.045, 0.045, 0.005, 10, 0, y + 0.17, d / 2 + 0.002, 'duz', OKR, { rx: PI / 2 }); A.silindir(0.026, 0.026, 0.006, 8, 0, y + 0.17, d / 2 + 0.003, 'duz', 0xb0aa98, { rx: PI / 2 }); }
  };
  const merkezeBak = (x, z, cz = 0) => Math.atan2(-x, cz - z);
  if (vr === 0) {
    ocak(0, 0.02, 0.3, 1.9);
    for (let i = 1; i < 9; i++) {
      const a = -PI / 2 + (i / 9) * PI * 2, x = Math.cos(a) * 0.74, z = Math.sin(a) * 0.74, h = (0.62 + (i % 3) * 0.1) * s;
      boya(dikiliTas(Y, x, z, Z, 0.18, h, 0.11, merkezeBak(x, z), TAS[i % 4]), Z + h * 0.3, 0.11);
    }
    const th = 1.3 * s, A = Y.alt(0, -0.74, 0);
    for (const sx of [-1, 1]) A.kutu(0.2, th, 0.15, sx * 0.18, Z, 0, 'moloz', TAS[sx < 0 ? 0 : 2]);
    A.kutu(0.66, 0.15, 0.18, 0, Z + th, 0, 'moloz', 0xb0aa98);
    A.kutu(0.16, th * 0.8, 0.02, 0, Z, 0.0, 'duz', KOYU);
    boya(A.alt(-0.18, 0.076), Z + th * 0.45, 0); boya(A.alt(0.18, 0.076), Z + th * 0.45, 0);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * PI * 2 + PI / 4; oturak(Y, Math.cos(a) * 0.48, 0.02 + Math.sin(a) * 0.48, Z, -a + PI / 2); }
  } else if (vr === 1) {
    const dz = -0.58;
    for (const [x, z] of [[-0.32, dz - 0.14], [0.32, dz - 0.14], [-0.34, dz + 0.14], [0.34, dz + 0.14]]) Y.kutu(0.15, 0.56 * s, 0.2, x, Z, z, 'moloz', TAS[(x > 0) + 1]);
    Y.kutu(0.5, 0.5 * s, 0.3, 0, Z, dz, 'duz', KOYU);
    Y.prizma([[-0.32, 0], [0.32, 0], [0.27, 0.13], [-0.2, 0.16]], -0.52, 0.52, 'x', 0, Z + 0.56 * s, dz, 'moloz', 0xa8a292);
    for (const sx of [-1, 1]) { const h = 1.4 * s; boya(dikiliTas(Y, sx * 0.72, -0.46, Z, 0.2, h, 0.13, sx * -0.25, TAS[3]), Z + h * 0.4, 0.13); }
    ocak(0, 0.2, 0.3, 1.8);
    for (let i = 0; i < 7; i++) { const a = 0.15 + (i / 6) * (PI - 0.3), x = Math.cos(a) * 0.62, z = 0.18 + Math.sin(a) * 0.5; Y.kutu(0.12, (0.16 + (i % 2) * 0.06) * s, 0.09, x, Z, z, 'moloz', TAS[i % 4], { ry: PI / 2 - a }); }
    for (const sx of [-1, 1]) Y.kutu(0.36, 0.08, 0.12, sx * 0.62, Z, -0.02, 'tasBlok', 0xb4ae9e, { ry: sx * 0.3 });
  } else {
    const cz = 0.1;
    [[0.52, 0.09], [0.4, 0.09], [0.29, 0.09]].forEach(([r, h], i) => Y.silindir(r, r * 1.04, h, 14, 0, Z + i * 0.09, cz, 'tasBlok', TAS[(i + 1) % 4]));
    if (!L) for (let i = 0; i < 4; i++) Y.kutu(0.14, 0.09, 0.08, 0, Z + i * 0.045 - 0.045, cz + 0.52 + 0.06 - i * 0.06, 'tasBlok', 0xb4ae9e);
    ocak(0, cz, 0.26, 1.8, Z + 0.27);
    const boylar = [0.74, 1.0, 1.42, 1.0, 0.74];
    boylar.forEach((hb, i) => {
      const a = -PI / 2 + (i - 2) * 0.42, x = Math.cos(a) * 0.76, z = cz + Math.sin(a) * 0.72, h = hb * s;
      const A = dikiliTas(Y, x, z, Z, i === 2 ? 0.26 : 0.18, h, 0.13, merkezeBak(x, z, cz), TAS[i % 4]); boya(A, Z + h * 0.35, 0.13);
      if (i === 2) { totemYuzu(A, 0, Z + h * 0.55, 0.05, 0.13, 0.2, 0xa8a292, 0); boynuz(A, 0, Z + h - 0.02, 0, 2.2); }
    });
    for (const sx of [-1, 1]) Y.kutu(0.38, 0.08, 0.12, sx * 0.5, Z, 0.68, 'tasBlok', 0xb4ae9e, { ry: -sx * 0.35 });
  }
}

// ===================== KÖY MEYDANI =====================
export function koyMeydani(k, c, vr = 0) {
  // R04a: SURLU KERPİÇ MEYDAN — çağın en yüksek yapısı. Mazgallı sur, çinili kapı kulesi + sancak, saray salonu, sunak, hurma.
  const { Y } = ctx(k), Z = k.kaide(2, 'tas'), s = c.s, S = c.stil, L = k.lod;
  const siva = S.siva[vr % S.siva.length], cn = ciniRenk(S);
  const sur = (x, z, w, d, h = 0.2 * s) => {
    Y.kutu(w, h, d, x, Z, z, 'kerpic', siva);
    const uz = Math.max(w, d), n = Math.max(2, Math.round(uz / 0.12));
    for (let i = 0; i <= n; i++) { const f = -uz / 2 + (i * uz) / n; Y.kutu(0.05, 0.05, 0.05, x + (w > d ? f : 0), Z + h, z + (w > d ? 0 : f), 'kerpic', carp(siva, 1.06)); }
  };
  const kule = (x, z, w, h, sancakli, renk2) => {
    const yt = kerpicKutle(Y, S, { x, z, y: Z, w, d: w, h, renk: carp(siva, 1.03), par: 0, kiris: 1 });
    mazgalK(Y, S, { x, z, y: yt, w: w - 0.02, d: w - 0.02, renk: siva, ara: 0.07 });
    if (!L) for (let i = 0; i < 3; i++) Y.kure(0.022, x, Z + h * (0.35 + i * 0.2), z + w / 2 + 0.008, 'duz', BRZ.altin);
    Y.kutu(w * 0.7, h * 0.85, 0.01, x, Z + 0.06, z + w / 2 + 0.002, 'duz', cn, { arka: true });
    if (sancakli) sancak(Y, x, z, yt + 0.05, 0.5, BRZ.kirmizi, renk2);
    return yt;
  };
  const kapiKemeri = (x, z, w, h) => { Y.kutu(w, 0.12, 0.2, x, Z + h, z, 'kerpic', siva); Y.prizma(kemerProfil(w * 0.8, h, 5), 0, 0.02, 'z', x, Z, z + 0.1, 'duz', BRZ.koyu); Y.kutu(w + 0.02, 0.025, 0.21, x, Z + h + 0.12, z, 'duz', cn); };
  const sunak = (x, z) => { Y.kutu(0.3, 0.08, 0.3, x, Z, z, 'tasBlok', S.tasAcik); Y.kutu(0.2, 0.06, 0.2, x, Z + 0.08, z, 'kerpic', BRZ.terra); alev(Y, x, Z + 0.14, z, 0.8, !L); };
  if (vr === 0) {
    sur(0, -0.86, 1.76, 0.08); for (const sx of [-1, 1]) sur(sx * 0.86, 0, 0.08, 1.64); for (const sx of [-1, 1]) sur(sx * 0.58, 0.86, 0.56, 0.08);
    for (const sx of [-1, 1]) kule(sx * 0.2, 0.86, 0.22, 0.66 * s, sx < 0, cn); kapiKemeri(0, 0.86, 0.2, 0.3 * s);
    const yt = kerpicKutle(Y, S, { z: -0.52, y: Z, w: 1.0, d: 0.42, h: 0.34 * s }); kapiK(Y, S, 0, -0.31, Z + 0.03, 0.16, 0.24, 0, true);
    payandalar(Y, S, 0, -0.31, Z + 0.03, 1.0, 0.31 * s, 6); hasirTente(Y, S, { x: 0.25, z: -0.55, y: yt, w: 0.36, d: 0.26, h: 0.12 });
    sunak(0, 0.1); hurmaK(Y, -0.55, 0.45, Z, 1.0); hurmaK(Y, 0.6, 0.35, Z, 0.9, 1); kuyu(Y, S, 0.4, 0.55, Z);
    for (let i = 0; i < (L ? 2 : 4); i++) kup(Y, S, -0.65 + i * 0.08, -0.15, Z, 1.0, [BRZ.terra, cn, BRZ.okr, BRZ.terra][i]);
  } else if (vr === 1) {
    sur(0, -0.86, 1.76, 0.08); sur(0.86, 0, 0.08, 1.64); sur(-0.86, -0.3, 0.08, 1.04); sur(0.25, 0.86, 1.2, 0.08);
    kule(-0.62, 0.62, 0.36, 0.82 * s, true, BRZ.altin); kapiKemeri(-0.62, 0.86, 0.22, 0.28 * s);
    const yt = kerpicKutle(Y, S, { x: 0.45, z: -0.35, y: Z, w: 0.6, d: 0.8, h: 0.32 * s }); kapiK(Y, S, 0.45, 0.05, Z + 0.03, 0.15, 0.22, 0, true);
    merdivenK(Y, 0.1, -0.5, Z, yt - Z + 0.04, -PI / 2); hasirTente(Y, S, { x: 0.45, z: -0.55, y: yt, w: 0.3, d: 0.3, h: 0.12 });
    for (const [x, z, ry] of [[-0.45, -0.3, 0.2], [-0.05, -0.55, -0.1]]) { const A = Y.alt(x, z, ry); for (const sx of [-1, 1]) A.kutu(0.02, 0.2, 0.02, sx * 0.12, Z, 0, 'kutuk', S.kiris); if (!L) A.kutu(0.26, 0.07, 0.07, 0, Z, 0.06, 'kerpic', S.siva[1 % S.siva.length]); A.kutu(0.3, 0.014, 0.2, 0, Z + 0.2, 0.05, 'saman', BRZ.hasir, { rx: 0.2 }); }
    sunak(-0.1, 0.25); kuyu(Y, S, 0.3, 0.5, Z); hurmaK(Y, -0.6, -0.6, Z, 0.95); cuvalYigini(Y, S, 0.6, 0.55, Z, 0.3);
  } else {
    // KALE HÖYÜĞÜ: arkada yükseltilmiş teras üstünde kuleli saray; önde kapı kuleleri
    const t = kerpicKutle(Y, S, { z: -0.45, y: Z, w: 1.5, d: 0.8, h: 0.14 * s, renk: carp(siva, 0.97), par: 0.04, kiris: 0 });
    const yt = kerpicKutle(Y, S, { x: -0.15, z: -0.5, y: t, w: 0.9, d: 0.5, h: 0.3 * s, kaide: false, par: 0.04 });
    const yk = kerpicKutle(Y, S, { x: 0.45, z: -0.5, y: t, w: 0.3, d: 0.3, h: 0.6 * s, kaide: false, par: 0, kiris: 1, renk: carp(siva, 1.04) });
    mazgalK(Y, S, { x: 0.45, z: -0.5, y: yk, w: 0.28, d: 0.28, renk: siva }); sancak(Y, 0.45, -0.5, yk + 0.05, 0.45, BRZ.kirmizi, cn);
    kapiK(Y, S, -0.15, -0.25, t, 0.15, 0.22, 0, true); Y.kiris([-0.15, Z, 0.2], [-0.15, t, -0.05], 0.22, 0.03, 'kerpic', siva);
    for (const sx of [-1, 1]) { sur(sx * 0.86, 0.3, 0.08, 1.1); sur(sx * 0.58, 0.86, 0.5, 0.08); kule(sx * 0.2, 0.86, 0.2, 0.5 * s, false); }
    kapiKemeri(0, 0.86, 0.2, 0.26 * s); hasirTente(Y, S, { x: -0.35, z: -0.5, y: yt, w: 0.3, d: 0.26, h: 0.12 });
    sunak(0.35, 0.3); hurmaK(Y, -0.55, 0.45, Z, 0.95); kup(Y, S, 0.6, 0.6, Z, 1.0, BRZ.terra); kup(Y, S, 0.68, 0.55, Z, 0.9, cn);
  }
}

// ===================== AGORA =====================
export function agora(k, c, vr = 0) {
  const { Y } = ctx(k), Z = k.kaide(2, 'tas'), s = c.s, S = c.stil;
  const stoa = (x, z, w, ry = 0) => { const A = Y.alt(x, z, ry); A.kutu(w + 0.06, 0.04, 0.34, 0, Z, 0, 'mermer', S.tasAcik); A.kutu(w, 0.28 * s, 0.16, 0, Z + 0.04, -0.07, 'tasBlok', S.tasKrem ?? S.tasAcik); catiTek(A, { x0: 0, z0: -0.03, w: w + 0.04, d: 0.3, y: Z + 0.34 * s, yuk: 0.07, oh: 0.03, rake: 0.03, renk: S.kiremit, doku: S.catiDoku, kabukRenk: S.kiris }); const n = Math.round(w / 0.16); for (let i = 0; i <= n; i++) { A.silindir(0.02, 0.026, 0.26 * s, 8, -w / 2 + (w * i) / n, Z + 0.04, 0.1, 'mermer', S.tasAcik); A.kutu(0.06, 0.014, 0.06, -w / 2 + (w * i) / n, Z + 0.3 * s, 0.1, 'mermer', S.tasAcik); } A.kutu(w + 0.04, 0.035, 0.1, 0, Z + 0.31 * s, 0.1, 'mermer', S.tasAcik); };
  const heykel = (x, z) => { Y.kutu(0.14, 0.14, 0.14, x, Z, z, 'mermer', S.tasAcik); Y.kutu(0.1, 0.03, 0.1, x, Z + 0.14, z, 'mermer', S.tasAcik); Y.silindir(0.02, 0.03, 0.14, 7, x, Z + 0.17, z, 'mermer', 0xf0ece0); Y.kure(0.025, x, Z + 0.34, z, 'mermer', 0xf0ece0); };
  if (vr === 0) {
    stoa(0.0, -0.8, 1.9); cesme(Y, S, 0.0, 0.1, Z, 0.2); heykel(-0.6, 0.35); heykel(0.6, 0.35); for (let i = 0; i < 4; i++) Y.kutu(0.5 - i * 0.08, 0.03, 0.14, 0.0, Z + i * 0.03 - 0.0, 0.85 - i * 0.0, 'mermer', i % 2 ? S.tasAcik : S.tasKrem ?? S.tasAcik, { arka: true });
    agac(Y, -0.85, 0.7, Z, 'zeytin', 1.1); agac(Y, 0.85, 0.75, Z, 'selvi', 1.0);
  } else if (vr === 1) {
    stoa(0.0, -0.85, 1.8); stoa(-0.85, 0.0, 1.5, -PI / 2);
    Y.silindir(0.4, 0.42, 0.04, 14, 0.25, Z, 0.25, 'mermer', S.tasAcik); Y.silindir(0.3, 0.3, 0.012, 14, 0.25, Z + 0.04, 0.25, 'duz', 0x4a98bc); for (let i = 0; i < 4; i++) Y.silindir(0.02, 0.026, 0.2, 7, 0.25 + Math.cos(i * 1.57 + 0.78) * 0.34, Z + 0.04, 0.25 + Math.sin(i * 1.57 + 0.78) * 0.34, 'mermer', S.tasAcik);
    Y.silindir(0.04, 0.05, 0.2, 7, 0.25, Z + 0.04, 0.25, 'mermer', S.tasAcik); heykel(0.8, -0.2); agac(Y, 0.8, 0.8, Z, 'zeytin', 1.0);
  } else {
    // TAPINAK CEPHELİ AGORA: ortada küçük tholos/sunak + çevre sütun sırası
    for (let i = 0; i < 3; i++) Y.silindir(0.5 - i * 0.07, 0.52 - i * 0.07, 0.04, 12, 0.0, Z + i * 0.04, 0.0, 'mermer', S.tasAcik);
    const n = 8; for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2; Y.silindir(0.02, 0.026, 0.26 * s, 8, Math.cos(a) * 0.3, Z + 0.12, Math.sin(a) * 0.3, 'mermer', S.tasAcik); Y.kutu(0.06, 0.014, 0.06, Math.cos(a) * 0.3, Z + 0.12 + 0.26 * s, Math.sin(a) * 0.3, 'mermer', S.tasAcik, { ry: -a }); }
    Y.silindir(0.34, 0.34, 0.03, 12, 0.0, Z + 0.12 + 0.26 * s + 0.014, 0.0, 'mermer', S.tasAcik); Y.silindir(0.0, 0.32, 0.16, 12, 0.0, Z + 0.17 + 0.26 * s, 0.0, 'kiremit', S.kiremit[0], { yumusak: false }); Y.kure(0.02, 0.0, Z + 0.33 + 0.26 * s, 0.0, 'duz', S.altin);
    stoa(0.0, -0.84, 1.7); heykel(-0.75, 0.5); heykel(0.75, 0.5);
  }
}

// ===================== ŞEHİR MEYDANI =====================
export function sehirMeydani(k, c, vr = 0) {
  const { Y } = ctx(k), Z = k.kaide(2, 'tas'), s = c.s, S = c.stil;
  const siva = S.siva[(vr + 2) % S.siva.length];
  const ev = (o) => kanat(Y, S, { Z, h1: 0.2, h2: 0.22 * s, H: 0.26 * s, renk: S.kiremit, doku: S.catiDoku, siva, ...o });
  if (vr === 0) {
    // BELEDİYE + SAAT KULESİ: arka geniş kanat, mahyada saat kulesi; önde çeşme
    const a = ev({ w: 1.4, d: 0.52, cx: 0.0, cz: -0.55, cikma: ['z+'], desen: 'carpraz', yuz: { 'z+': { kapi: { x: 0, w: 0.14, h: 0.2 }, tente: true, zemin: [{ x: -0.35, w: 0.08, h: 0.11, tip: 'kemer' }, { x: 0.35, w: 0.08, h: 0.11, tip: 'kemer' }, { x: -0.18, w: 0.07, h: 0.1 }, { x: 0.18, w: 0.07, h: 0.1 }], ust: [{ x: -0.45, w: 0.09 }, { x: -0.22, w: 0.09, tip: 'cift' }, { x: 0.22, w: 0.09, tip: 'cift' }, { x: 0.45, w: 0.09 }] } }, baca: [{ x: -0.55, h: 0.16 }] });
    saatKulesi(Y, S, { x: 0.0, z: -0.55, y: a.cati.yR - 0.04, w: 0.24, h: 0.3 });
    cesme(Y, S, 0.0, 0.5, Z, 0.18); tabelaDirek(Y, S, -0.7, 0.55, Z, 0.46, 0.0); tabelaDirek(Y, S, 0.7, 0.6, Z, 0.46, 0.0);
    for (let i = 0; i < 3; i++) { Y.silindir(0.008, 0.01, 0.3, 5, -0.3 + i * 0.3, Z, 0.0, 'kutuk', S.kiris); Y.kutu(0.05, 0.07, 0.05, -0.3 + i * 0.3, Z + 0.3, 0.0, 'duz', S.camIsik, { isil: true }); }
  } else if (vr === 1) {
    // KEMERLİ ÇARŞI SARAYI: çarşı katlı belediye + yan lonca evi, ortada taş meydan haçı
    const b = ev({ w: 1.2, d: 0.5, cx: -0.1, cz: -0.6, cikma: ['z+', 'x+'], desen: 'x', yuz: { 'z+': { kapi: { x: 0, w: 0.14, h: 0.2 }, zemin: [{ x: -0.3, w: 0.08, h: 0.11 }, { x: 0.3, w: 0.08, h: 0.11 }], ust: [{ x: -0.4, w: 0.09 }, { x: -0.15, w: 0.09 }, { x: 0.15, w: 0.09, tip: 'cift' }, { x: 0.4, w: 0.09 }] }, 'x+': { ust: [{ x: 0, w: 0.09 }], alinPencere: true } }, dorm: [{ x: 0.0, z: 0.3 }], baca: [{ x: 0.45, h: 0.16 }] });
    const L = ev({ w: 0.8, d: 0.46, cx: 0.78, cz: 0.1, ry: -PI / 2, cikma: ['x+'], desen: 'ince', alinKiris: false, yuz: { 'x+': { zemin: [{ x: 0, w: 0.09, h: 0.12, tip: 'kemer' }], ust: [{ x: -0.1, w: 0.09 }, { x: 0.1, w: 0.09 }], alinPencere: true }, 'z-': { zemin: [{ x: -0.2, w: 0.08, h: 0.1 }, { x: 0.2, w: 0.08, h: 0.1 }], ust: [{ x: -0.2, w: 0.08 }, { x: 0.2, w: 0.08, tip: 'cift' }] } } }); void L;
    // meydan haçı
    for (let i = 0; i < 3; i++) Y.kutu(0.3 - i * 0.07, 0.04, 0.3 - i * 0.07, -0.25, Z + i * 0.04, 0.4, 'tasBlok', i % 2 ? S.tas : S.tasAcik);
    Y.kutu(0.05, 0.3, 0.05, -0.25, Z + 0.12, 0.4, 'tasBlok', S.tasKrem); Y.kutu(0.16, 0.04, 0.05, -0.25, Z + 0.32, 0.4, 'tasBlok', S.tasKrem); Y.koni(0.03, 0.06, 4, -0.25, Z + 0.4, 0.4, 'tasBlok', S.tasKrem, { ry: PI / 4 });
    kuyu(Y, S, 0.4, 0.6, Z); void b;
  } else {
    // KULELİ SARAY MEYDANI: kare belediye kulesi + salon, yuvarlak köşe kulesi, bayraklar
    const a = ev({ w: 1.1, d: 0.5, cx: -0.15, cz: -0.55, cikma: ['z+'], desen: 'v', yuz: { 'z+': { kapi: { x: -0.2, w: 0.14, h: 0.2 }, tente: true, zemin: [{ x: 0.15, w: 0.08, h: 0.11 }, { x: 0.35, w: 0.08, h: 0.11 }], ust: [{ x: -0.3, w: 0.09 }, { x: 0.0, w: 0.09, tip: 'cift' }, { x: 0.3, w: 0.09 }] } }, dorm: [{ x: 0.2, z: 0.3 }], baca: [{ x: -0.4, h: 0.16 }] });
    Y.kutu(0.36, 0.7 * s, 0.36, 0.7, Z, -0.55, 'tasBlok', S.tasKrem); Y.kutu(0.42, 0.04, 0.42, 0.7, Z + 0.7 * s, -0.55, 'tasBlok', S.tasAcik);
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) Y.kutu(0.09, 0.08, 0.09, 0.7 + dx * 0.16, Z + 0.74 * s, -0.55 + dz * 0.16, 'tasBlok', S.tasAcik);
    Y.koni(0.3, 0.3, 4, 0.7, Z + 0.78 * s, -0.55, 'arduvaz', S.arduvazUst, { ry: PI / 4 }); for (const y of [0.3, 0.5]) pencere(Y.alt(0.7, -0.37, 0), S, { x: 0, y: Z + y * s, w: 0.07, h: 0.12, tip: 'kemer', panjur: null, isikli: true });
    flama(Y.alt(-0.3, -0.29, 0), S, 0.0, Z + 0.36, 0xb03a2e); flama(Y.alt(0.3, -0.29, 0), S, 0.0, Z + 0.36, 0x2f5f8a);
    cesme(Y, S, 0.1, 0.45, Z, 0.16); tabelaDirek(Y, S, -0.7, 0.55, Z, 0.46, 0.0); void a;
  }
}
void saman; void fici; void kemerSirasi; void kademeliAlin; void portal; void sutunCephe; void THREE;
