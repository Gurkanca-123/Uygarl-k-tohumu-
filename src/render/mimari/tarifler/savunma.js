// Savunma yapıları: Sur Parçası ve Çit (komşu bağlantılı çevre parçaları), Nöbet Çiti, Gözcü Direği, Muhafız Kulesi, Kışla. Her biri 3 varyant.
// Çevre parçaları (cit, sur_parcasi): `c.bag` maskesi (1:+x 2:-x 4:+z 8:-z) komşuya uzanan kolları belirler; kollar tüm varyantlarda aynı,
// varyant yalnız düğüm (direk/kule) tepesini değiştirir → zincir bütünlüğü korunur. Kaide yok (taban ZEMIN_Y+0.01), ölçek 1.
import * as THREE from 'three';
import { Yerel, kemerProfil } from '../geometri.js';
import { catiBesik, catiTek } from '../cati.js';
import { surParca, yuvarlakKule, kaleKapisi, sancak } from '../parcalar_kale.js';
import { deriBarinak, atesNokta, dumanNokta, komurYigini } from '../parcalar_atolye.js';
import { sutunCephe } from '../parcalar_atolye.js';
import { hedef, kuyu, agac } from '../parcalar_avlu.js';
import { boynuz, dikiliTas, desenHalka, flama, alev, ILK_RENK, sancak as ilkSancak } from '../parcalar_ilkel.js';
import { kerpicKutle, kapiK, mazgalK, hasirTente, merdivenK, BRZ, ciniRenk, carp } from './bronz.js';

export const VARYANT_ADET = 3;
const PI = Math.PI;
const ZC = 0.31; // ZEMIN_Y + 0.01 (çevre parçaları kaidesiz)
const KOL = [[1, 1, 0], [2, -1, 0], [4, 0, 1], [8, 0, -1]];

// ===================== SUR PARÇASI (Orta Çağ, çevre) =====================
export function surParcasi(k, c, vr = 0) {
  const S = c.stil, Y = new Yerel(k, 0, 0, 0, 0), s = c.s, Z = ZC;
  const h = 0.36 * s;
  const kollar = KOL.filter(([b]) => c.bag & b);
  for (const [, dx, dz] of kollar) surParca(Y, S, { x0: 0, z0: 0, x1: dx * 0.5, z1: dz * 0.5, y: Z, h, t: 0.15, cift: true });
  if (vr === 0) {
    // kare bastion
    Y.kutu(0.36, h + 0.1, 0.36, 0, Z, 0, 'tasBlok', S.tas);
    Y.kutu(0.4, 0.04, 0.4, 0, Z + h + 0.1, 0, 'tasBlok', S.tasAcik);
    for (const t of [0.4]) Y.kutu(0.38, 0.02, 0.38, 0, Z + (h + 0.1) * t, 0, 'tasBlok', S.tasAcik);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) Y.kutu(0.1, 0.08, 0.1, sx * 0.15, Z + h + 0.14, sz * 0.15, 'tasBlok', S.tasAcik);
    for (const sx of [-1, 0, 1]) { Y.kutu(0.06, 0.06, 0.04, sx * 0.14, Z + h + 0.14, 0.19, 'tasBlok', S.tasAcik); Y.kutu(0.04, 0.06, 0.06, 0.19, Z + h + 0.14, sx * 0.14, 'tasBlok', S.tasAcik); }
    if (!k.lod) { Y.kutu(0.014, 0.07, 0.012, 0, Z + h * 0.55, 0.182, 'duz', 0x1c1814, { arka: true }); Y.kutu(0.012, 0.07, 0.014, 0.182, Z + h * 0.55, 0, 'duz', 0x1c1814, { arka: true }); }
  } else if (vr === 1) {
    // yuvarlak kule düğümü
    yuvarlakKule(Y, S, { x: 0, z: 0, y: Z, r: 0.2, h: (h + 0.28), seg: 10, uc: 'kulah', kulahH: 0.3 * s });
  } else {
    // konsollu (machicolation) taş direk + fener + sancak
    Y.kutu(0.34, h + 0.06, 0.34, 0, Z, 0, 'tasBlok', S.tas);
    Y.kutu(0.44, 0.07, 0.44, 0, Z + h + 0.04, 0, 'tasBlok', S.tasAcik);
    for (const t of [-1, 0, 1]) for (const sd of [-1, 1]) { Y.kutu(0.05, 0.08, 0.05, t * 0.14, Z + h - 0.02, sd * 0.2, 'tasBlok', S.tas); Y.kutu(0.05, 0.08, 0.05, sd * 0.2, Z + h - 0.02, t * 0.14, 'tasBlok', S.tas); }
    Y.kutu(0.3, 0.05, 0.3, 0, Z + h + 0.11, 0, 'tasBlok', S.tasAcik);
    sancak(Y, S, 0, 0, Z + h + 0.16, 0.26, 0xb03a2e);
    if (c.sv >= 1) Y.kutu(0.05, 0.06, 0.05, 0.12, Z + h + 0.16, 0.12, 'duz', S.camIsik, { isil: true });
  }
}

// ---------- R03b: ilkel savunma ortakları (açık taş, kalın sivri kütük, doygun bağ) ----------
const TAS = [0xc4bdae, 0xb8b2a4, 0xd0c8b6, 0xd8d1bf];
const KTK = 0x6b4a2c, KTK_A = 0x8a6238, KTK_U = 0x5e4022;
/** Sivri kütük: kalın gövde + yontulmuş uç. */
const kazik = (Y, x, z, y, h, r = 0.032, renk = 0x7a5634) => { Y.silindir(r, r * 1.08, h, 6, x, y, z, 'kutuk', renk); Y.koni(r, 0.07, 6, x, y + h, z, 'kutuk', KTK_U); };
/** Merdiven: (x0,z0) tabandan (x1,z1) tepeye, basamaklar x yönünde. */
function merdiven(Y, x0, z0, y0, x1, z1, y1, n = 6) {
  for (const s of [-1, 1]) Y.kiris([x0 + s * 0.045, y0, z0], [x1 + s * 0.045, y1, z1], 0.016, 0.016, 'kutuk', KTK_A);
  for (let i = 1; i <= n; i++) { const t = i / (n + 1); Y.kutu(0.1, 0.012, 0.014, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, 'kutuk', KTK_A); }
}
/** Kuru taş sırası (çoklu çizgi). */
function tasSira(Y, R, pts, y, h = 0.1, kat = 1) {
  if (Y.k.lod) kat = 1;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), n = Math.max(1, Math.round(L / (Y.k.lod ? 0.18 : 0.1))), ry = Math.atan2(-dz, dx);
    for (let j = 0; j < n; j++) { const t = (j + 0.5) / n; for (let q = 0; q < kat; q++) Y.kutu((L / n) * (0.92 + R() * 0.16) - q * 0.02, (h * (0.8 + R() * 0.35)) / kat, 0.1 - q * 0.025, x0 + dx * t, y + (q * h) / kat, z0 + dz * t, 'moloz', TAS[(i + j + q) % 4], { ry: ry + (R() - 0.5) * 0.18 }); }
  }
}
const yay = (r, cx, cz, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });

// ===================== ÇİT (göçebe, çevre) =====================
// Kollar tüm varyantlarda aynı kalın sivri kütük duvarı (zincir kesintisiz); varyant düğüm direğini ve bağ rengini değiştirir.
export function cit(k, c, vr = 0) {
  const Y = new Yerel(k, 0, 0, 0, 0), Z = ZC;
  const kollar = KOL.filter(([b]) => c.bag & b);
  const R = k.R;
  const ark = kollar.length ? kollar : [KOL[0], KOL[1]];
  const bagRenk = [ILK_RENK.kirmizi, ILK_RENK.mavi, ILK_RENK.okr][vr % 3];
  // düğüm: kalın sivri direk + renkli bağ
  Y.silindir(0.05, 0.056, 0.36, 6, 0, Z, 0, 'kutuk', 0x6a4828);
  Y.koni(0.05, 0.09, 6, 0, Z + 0.36, 0, 'kutuk', vr === 2 ? ILK_RENK.altin : KTK_U);
  Y.kutu(0.115, 0.035, 0.115, 0, Z + 0.2, 0, 'kumas', bagRenk, { ry: PI / 4 });
  if (vr === 0) boynuz(Y, 0, Z + 0.34, 0, 1.6);
  else if (vr === 1) { flama(Y, 0, Z + 0.28, 0, 0.16, 0.09, ILK_RENK.mavi); if (!k.lod) flama(Y, 0, Z + 0.25, 0, 0.11, 0.06, ILK_RENK.kirmizi, PI); }
  else Y.silindir(0.016, 0.05, 0.12, 6, 0, Z + 0.26, 0, 'kumas', 0x2a1e14);
  for (const [, dx, dz] of ark) {
    const A = Y.alt(0, 0, Math.atan2(-dz, dx));  // yerel x = kol yönü
    const L = kollar.length ? 0.5 : 0.42;
    let i = 0;
    for (let t = 0.1; t < L - 0.015; t += 0.075, i++) {
      const r = 0.03 + R() * 0.006, hh = 0.25 + (i % 2) * 0.04 + (R() - 0.5) * 0.04;
      A.silindir(r, r * 1.08, hh, 6, t, Z, 0, 'kutuk', i % 2 ? 0x7a5634 : 0x6e4c2e); A.koni(r, 0.065, 6, t, Z + hh, 0, 'kutuk', KTK_U);
      if (!k.lod && i % 2 === 0) A.kutu(0.075, 0.02, 0.075, t, Z + 0.17, 0, 'kumas', bagRenk);
    }
    for (const yy of [0.07, 0.17]) A.kutu(L, 0.026, 0.02, L / 2, Z + yy, 0.036, 'kutuk', KTK_A);
  }
}

// ===================== NÖBET ÇİTİ (taş devri) =====================
export function nobetCiti(k, c, vr = 0) {
  const S = c.stil, Z = k.kaide(1, 'toprak'), Y = new Yerel(k, 0, 0, 0, 0);
  const R = k.R;
  const atesCukuru = (x, z) => { for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; Y.kutu(0.05, 0.04, 0.04, x + Math.cos(a) * 0.08, Z, z + Math.sin(a) * 0.08, 'moloz', TAS[i % 4], { ry: -a }); } alev(Y, x, Z, z, 0.4, false); };
  if (vr === 0) { // YAY SUR: iki kat taş + arkasında sivri kütükler; arkada taş höyük gözcü yeri
    tasSira(Y, R, yay(0.4, 0, -0.04, 0.3, PI - 0.3, 7), Z, 0.15, 2);
    for (let i = 0; i < 7; i++) { const a = 0.38 + (i / 6) * (PI - 0.76); kazik(Y, Math.cos(a) * 0.32, -0.04 + Math.sin(a) * 0.32, Z, 0.22 + (i % 2) * 0.06); }
    for (let i = 0; i < 3; i++) Y.kutu(0.36 - i * 0.08, 0.09, 0.3 - i * 0.07, -0.14 + i * 0.01, Z + i * 0.09, -0.24 - i * 0.015, 'moloz', TAS[i + 1], { ry: 0.15 * i });
    Y.kutu(0.18, 0.02, 0.14, -0.12, Z + 0.27, -0.27, 'deri', 0xc9a57a, { ry: 0.3 });
    Y.silindir(0.016, 0.02, 0.32, 5, -0.24, Z + 0.27, -0.32, 'kutuk', KTK); boynuz(Y, -0.24, Z + 0.59, -0.32, 1.4);
    atesCukuru(0.24, -0.22);
  } else if (vr === 1) { // KÜTÜK BARİYER: taş temel üstünde yatay kütükler; dört direkli yüksek platform + merdiven
    tasSira(Y, R, [[-0.38, 0.24], [0.38, 0.24]], Z, 0.08, 1);
    for (let i = 0; i < 3; i++) Y.silindir(0.03, 0.03, 0.72, 6, 0, Z + 0.11 + i * 0.058 - 0.36, 0.24, 'kutuk', i % 2 ? 0x7a5634 : 0x6a4a2c, { rz: PI / 2 });
    for (const x of [-0.36, 0, 0.36]) kazik(Y, x, 0.27, Z, 0.32, 0.034);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) Y.silindir(0.022, 0.026, 0.46, 6, 0.06 + sx * 0.15, Z, -0.2 + sz * 0.13, 'kutuk', KTK_U);
    Y.kutu(0.38, 0.03, 0.32, 0.06, Z + 0.46, -0.2, 'tahta', 0x9a7648);
    Y.kutu(0.38, 0.07, 0.02, 0.06, Z + 0.49, -0.05, 'kutuk', KTK);
    Y.prizma([[-0.2, 0], [0.2, 0], [0, 0.14]], -0.18, 0.18, 'x', 0.06, Z + 0.62, -0.2, 'deri', 0xd2b088);
    for (const sx of [-1, 1]) Y.silindir(0.014, 0.014, 0.13, 5, 0.06 + sx * 0.17, Z + 0.49, -0.2, 'kutuk', KTK);
    boynuz(Y, 0.06, Z + 0.76, -0.02, 1.4);
    merdiven(Y, -0.3, 0.02, Z, -0.18, -0.12, Z + 0.47, 5);
  } else { // MENHİR HALKASI: açık dikili taşlar arasında dışa eğik kazıklar; kaya çıkıntısı gözcü yeri
    for (let i = 0; i < 5; i++) { const a = 0.35 + (i / 4) * (PI - 0.7), x = Math.cos(a) * 0.38, z = -0.04 + Math.sin(a) * 0.36; dikiliTas(Y, x, z, Z, 0.12, 0.26 + (i % 2) * 0.08, 0.07, PI / 2 - a, TAS[i % 4]); }
    for (let i = 0; i < 4; i++) { const a = 0.35 + ((i + 0.5) / 4) * (PI - 0.7); Y.koni(0.026, 0.2, 5, Math.cos(a) * 0.36, Z + 0.02, -0.04 + Math.sin(a) * 0.34, 'kutuk', 0x6a4a2c, { rx: 0.45 * Math.sin(a), rz: -0.45 * Math.cos(a) }); }
    for (let i = 0; i < 4; i++) Y.kutu(0.34 - i * 0.07, 0.1, 0.3 - i * 0.06, 0.12, Z + i * 0.1, -0.24, 'moloz', TAS[(i + 2) % 4], { ry: -0.2 * i });
    dikiliTas(Y, 0.16, -0.26, Z + 0.4, 0.08, 0.2, 0.05, 0, TAS[3]); Y.kutu(0.082, 0.03, 0.055, 0.16, Z + 0.5, -0.26, 'duz', ILK_RENK.okr);
    merdiven(Y, -0.12, 0.0, Z, 0.0, -0.12, Z + 0.4, 5);
    atesCukuru(-0.26, -0.2);
  }
}

// ===================== GÖZCÜ DİREĞİ (göçebe) =====================
export function gozcuDiregi(k, c, vr = 0) {
  const S = c.stil, Z = k.kaide(1, 'toprak'), Y = new Yerel(k, 0, 0, 0, 0), s = c.s;
  const K = ILK_RENK;
  const bag = (x, y, z, renk = K.kirmizi, r = 0.05) => Y.kutu(r * 2, 0.026, r * 2, x, y, z, 'kumas', renk, { ry: PI / 4 });
  const kecePerde = (x, z, y, w, ry) => { const A = Y.alt(x, z, ry); A.kutu(w, 0.12, 0.014, 0, y, 0, 'kumas', K.kece); A.kutu(w, 0.025, 0.018, 0, y + 0.02, 0, 'duz', K.kirmizi); if (!k.lod) for (let i = 0; i < 3; i++) A.kutu(0.035, 0.035, 0.02, -w / 3 + (i * w) / 3, y + 0.065, 0, 'duz', K.mavi, { rz: PI / 4 }); };
  if (vr === 0) { // İKİZ BAĞLI DİREK: iki gövde renkli bağlarla sarılı, korkuluklu platform, deri tente, tepede tuğ
    const P = 0.86 * s;
    for (const sx of [-1, 1]) Y.silindir(0.026, 0.034, P + 0.06, 6, sx * 0.03, Z, 0, 'kutuk', sx > 0 ? KTK : 0x7a5634);
    for (let i = 0; i < 4; i++) bag(0, Z + 0.12 + i * 0.19 * s, 0, i % 2 ? K.mavi : K.kirmizi, 0.06);
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, -1]]) Y.kiris([dx * 0.3, Z, dz * 0.3], [dx * 0.04, Z + 0.32 * s, dz * 0.04], 0.022, 0.022, 'kutuk', KTK);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) Y.kiris([sx * 0.13, Z + P, sz * 0.13], [sx * 0.03, Z + P - 0.18, sz * 0.02], 0.016, 0.016, 'kutuk', KTK);
    Y.kutu(0.36, 0.03, 0.36, 0, Z + P, 0, 'tahta', 0x9a7648);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) Y.kutu(0.022, 0.26, 0.022, sx * 0.165, Z + P + 0.03, sz * 0.165, 'kutuk', KTK);
    kecePerde(0, -0.17, Z + P + 0.03, 0.33, 0); kecePerde(-0.17, 0, Z + P + 0.03, 0.33, PI / 2); kecePerde(0.17, 0, Z + P + 0.03, 0.33, PI / 2);
    Y.koni(0.27, 0.14, 4, 0, Z + P + 0.29, 0, 'deri', 0xd2b088, { ry: PI / 4 });
    ilkSancak(Y, 0, 0, Z + P + 0.36, 0.62, K.kirmizi, K.mavi);
    merdiven(Y, 0.0, 0.38, Z, 0.0, 0.2, Z + P, 8);
  } else if (vr === 1) { // ÜÇAYAK: tepede bağlı üç uzun sırık, ara platform, merdiven, kafatası, tuğ
    const H = 1.12 * s, P = 0.62 * s;
    for (let i = 0; i < 3; i++) { const a = (i / 3) * PI * 2 + 0.5; Y.kiris([Math.cos(a) * 0.36, Z, Math.sin(a) * 0.36], [Math.cos(a) * 0.03, Z + H, Math.sin(a) * 0.03], 0.034, 0.034, 'kutuk', i ? KTK : 0x7a5634); }
    bag(0, Z + H - 0.1, 0, K.kirmizi, 0.07); bag(0, Z + H - 0.06, 0, K.mavi, 0.06);
    Y.silindir(0.22, 0.2, 0.03, 6, 0, Z + P, 0, 'tahta', 0x9a7648);
    if (!k.lod) for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; Y.kutu(0.018, 0.12, 0.018, Math.cos(a) * 0.2, Z + P + 0.03, Math.sin(a) * 0.2, 'kutuk', KTK); }
    desenHalka(Y, 0, 0, Z + P + 0.02, 0.215, 6, [K.kirmizi, K.mavi, K.altin], 0.045);
    Y.kure(0.045, 0, Z + H - 0.02, 0.07, 'kemik', 0xece2c8); boynuz(Y, 0, Z + H, 0.07, 2.0);
    ilkSancak(Y, 0, 0, Z + H, 0.42, K.mavi, K.kirmizi, 0.6);
    merdiven(Y, 0.0, 0.42, Z, 0.0, 0.2, Z + P, 6);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2 + 0.2; Y.kutu(0.07, 0.05, 0.06, Math.cos(a) * 0.42, Z, Math.sin(a) * 0.42, 'moloz', TAS[i % 4], { ry: -a }); }
  } else { // DÖRT AYAKLI KULE: içe eğik ayaklar, çapraz bağlar, keçe korkuluk, konik deri dam, uzun tuğ
    const P = 0.78 * s;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) Y.kiris([sx * 0.26, Z, sz * 0.26], [sx * 0.15, Z + P + 0.3, sz * 0.15], 0.034, 0.034, 'kutuk', KTK);
    for (const [a, b] of [[[-0.25, 0.05, 0.25], [0.17, P - 0.05, 0.17]], [[0.25, 0.05, 0.25], [-0.17, P - 0.05, 0.17]], [[-0.25, 0.05, -0.25], [0.17, P - 0.05, -0.17]], [[0.25, 0.05, -0.25], [-0.17, P - 0.05, -0.17]]]) Y.kiris([a[0], Z + a[1], a[2]], [b[0], Z + b[1], b[2]], 0.018, 0.018, 'kutuk', KTK_A);
    for (let i = 0; i < 2; i++) { const y = Z + 0.3 + i * 0.3 * s; bag(0.22 - i * 0.03, y, 0.22 - i * 0.03, i ? K.mavi : K.kirmizi, 0.035); bag(-0.22 + i * 0.03, y, 0.22 - i * 0.03, i ? K.mavi : K.kirmizi, 0.035); }
    Y.kutu(0.42, 0.03, 0.42, 0, Z + P, 0, 'tahta', 0x9a7648);
    for (const [x, z, ry] of [[0, 0.2, 0], [0, -0.2, 0], [0.2, 0, PI / 2], [-0.2, 0, PI / 2]]) kecePerde(x, z, Z + P + 0.03, 0.4, ry);
    Y.koni(0.3, 0.2, 8, 0, Z + P + 0.3, 0, 'deri', 0xd2b088);
    Y.silindir(0.31, 0.31, 0.025, 8, 0, Z + P + 0.29, 0, 'duz', K.kirmizi);
    ilkSancak(Y, 0, 0, Z + P + 0.48, 0.55, K.kirmizi, K.altin, -0.4);
    merdiven(Y, 0.0, 0.42, Z, 0.0, 0.22, Z + P, 7);
  }
}

// ===================== MUHAFIZ KULESİ (bronz) =====================
export function muhafizKulesi(k, c, vr = 0) {
  // R04a: kerpiç gözetleme kulesi — kalın gövde, basamaklı mazgallı parapet, taşan kirişler, ok mazgalları, yükseltilmiş kapı
  const S = c.stil, Z = k.kaide(1, 'tas'), Y = new Yerel(k, 0, 0, 0, 0), s = c.s, L = k.lod, cn = ciniRenk(S), sv = S.siva[vr % S.siva.length];
  const okDelik = (x, y, z, ry = 0) => Y.alt(x, z, ry).kutu(0.018, 0.08, 0.012, 0, y, 0.004, 'duz', BRZ.koyu, { arka: true });
  if (vr === 0) {
    // KARE KULE: yüksek kapıya merdiven, tepede mazgal ve flama
    const yt = kerpicKutle(Y, S, { y: Z, w: 0.38, d: 0.38, h: 0.56 * s, renk: sv, par: 0.02 });
    mazgalK(Y, S, { y: yt + 0.02, w: 0.36, d: 0.36, renk: sv, ara: 0.072 });
    kapiK(Y, S, 0, 0.19, Z + 0.2 * s, 0.1, 0.15); merdivenK(Y, 0.0, 0.19, Z, 0.2 * s, 0);
    okDelik(-0.09, Z + 0.38 * s, 0.19); okDelik(0.09, Z + 0.38 * s, 0.19); okDelik(0.19, Z + 0.3 * s, 0, PI / 2);
    Y.silindir(0.008, 0.01, 0.22, 5, 0.15, yt, -0.15, 'kutuk', S.kiris); flama(Y, 0.15, yt + 0.12, -0.15, 0.14, 0.1, BRZ.kirmizi);
  } else if (vr === 1) {
    // KULE + KARAKOL: önde alçak nöbet odası, tepede hasır gözcü gölgeliği ve işaret ateşi
    const yt = kerpicKutle(Y, S, { x: 0.05, z: -0.1, y: Z, w: 0.32, d: 0.32, h: 0.5 * s, renk: sv, par: 0 });
    mazgalK(Y, S, { x: 0.05, z: -0.1, y: yt, w: 0.3, d: 0.3, renk: sv, basamak: false, ara: 0.075 });
    kerpicKutle(Y, S, { x: -0.04, z: 0.2, y: Z, w: 0.5, d: 0.24, h: 0.2 * s, renk: carp(sv, 1.04), kiris: 1 }); kapiK(Y, S, -0.12, 0.32, Z + 0.03, 0.1, 0.15, 0, true);
    hasirTente(Y, S, { x: 0.05, z: -0.1, y: yt, w: 0.24, d: 0.24, h: 0.13, egim: 0.03 });
    okDelik(0.21, Z + 0.32 * s, -0.1, PI / 2); okDelik(0.05, Z + 0.36 * s, 0.06);
    Y.silindir(0.045, 0.035, 0.04, 7, 0.24, Z + 0.23 * s, 0.22, 'duz', 0x3a3632); alev(Y, 0.24, Z + 0.23 * s + 0.04, 0.22, 0.45, !L);
  } else {
    // YUVARLAK KULE: hafif daralan kerpiç silindir, çini bilezik, dairesel mazgal, dış rampa
    const H = 0.52 * s;
    Y.silindir(0.2, 0.2, 0.03, 10, 0, Z, 0, 'tasBlok', S.tasAcik); Y.silindir(0.17, 0.19, H, 10, 0, Z + 0.03, 0, 'kerpic', sv);
    Y.silindir(0.175, 0.175, 0.025, 10, 0, Z + 0.03 + H - 0.1, 0, 'duz', cn); Y.silindir(0.19, 0.18, 0.03, 10, 0, Z + 0.03 + H, 0, 'kerpic', carp(sv, 1.06));
    const yt = Z + 0.06 + H, n = L ? 7 : 10;
    for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2; Y.kutu(0.05, 0.05, 0.04, Math.cos(a) * 0.17, yt, Math.sin(a) * 0.17, 'kerpic', carp(sv, 1.06), { ry: -a }); if (!L) Y.kutu(0.026, 0.026, 0.04, Math.cos(a) * 0.17, yt + 0.05, Math.sin(a) * 0.17, 'kerpic', carp(sv, 1.06), { ry: -a }); }
    if (!L) for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2 + 0.3; Y.silindir(0.012, 0.012, 0.07, 5, Math.cos(a) * 0.19, yt - 0.075 - 0.035, Math.sin(a) * 0.19, 'kutuk', S.kirisAcik, { rz: PI / 2, ry: -a }); }
    for (let i = 0; i < 5; i++) Y.kutu(0.12, 0.04 * (i + 1), 0.07, 0.26, Z, 0.32 - i * 0.07, 'kerpic', carp(sv, 0.97), { arka: true });
    kapiK(Y, S, 0.12, 0.13, Z + 0.2, 0.08, 0.13, PI / 4); okDelik(-0.13, Z + 0.3 * s, 0.12, -PI / 4);
    Y.silindir(0.008, 0.01, 0.2, 5, -0.08, yt, -0.08, 'kutuk', S.kiris); flama(Y, -0.08, yt + 0.1, -0.08, 0.13, 0.09, cn);
  }
}

// ===================== KIŞLA (antik 2×2) =====================
export function kisla(k, c, vr = 0) {
  const S = c.stil, Z = k.kaide(2, 'tas'), Y = new Yerel(k, 0, 0, 0, 0), s = c.s;
  const govde = (w, h, d, x, z, renk = S.siva[0]) => Y.kutu(w, h, d, x, Z, z, 'kerpic', renk);
  const cati = (x, z, w, d, y, H) => catiBesik(Y, { x0: x, z0: z, w, d, y, H, oh: 0.05, rake: 0.04, kal: 0.022, kivrim: 0, renk: S.kiremit, doku: S.catiDoku, kabukRenk: S.kiris, th: 0.009, alin: false });
  const cadirYap = (x, z, ry, renk = 0xe8dcc0) => { const A = Y.alt(x, z, ry); A.prizma([[-0.1, 0], [0.1, 0], [0, 0.14]], -0.14, 0.14, 'x', 0, Z, 0, 'kumas', renk); A.kutu(0.01, 0.17, 0.01, 0.0, Z, 0.145, 'kutuk', S.kiris, { arka: true }); };
  if (vr === 0) {
    // KASTRUM: dört köşe kulesi + sur + ön kapı + iç kışla binası
    const a = 0.62, hs = 0.3 * s;
    surParca(Y, S, { x0: -a, z0: a, x1: -0.2, z1: a, y: Z, h: hs, t: 0.1, ok: false }); surParca(Y, S, { x0: 0.2, z0: a, x1: a, z1: a, y: Z, h: hs, t: 0.1, ok: false });
    surParca(Y, S, { x0: a, z0: a, x1: a, z1: -a, y: Z, h: hs, t: 0.1, ok: false }); surParca(Y, S, { x0: a, z0: -a, x1: -a, z1: -a, y: Z, h: hs, t: 0.1, ok: false }); surParca(Y, S, { x0: -a, z0: -a, x1: -a, z1: a, y: Z, h: hs, t: 0.1, ok: false });
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) yuvarlakKule(Y, S, { x: sx * a, z: sz * a, y: Z, r: 0.12, h: hs + 0.16, seg: 8, uc: 'kulah', kulahH: 0.22 });
    kaleKapisi(Y, S, { x: 0, z: a, y: Z, w: 0.34, h: 0.4 * s, kuleR: 0.1, kopruBoy: 0.16 });
    govde(0.8, 0.2, 0.34, 0.0, -0.45); cati(0.0, -0.45, 0.8, 0.34, Z + 0.2, 0.1);
    for (const sx of [-1, 1]) { Y.kutu(0.05, 0.2, 0.05, sx * 0.33, Z, -0.26, 'tasBlok', S.tasAcik); }
    hedef(Y, S, 0.4, 0.2, Z); hedef(Y, S, 0.55, 0.0, Z); sancak(Y, S, -0.4, 0.2, Z, 0.34, 0xb03a2e);
    for (let i = 0; i < 3; i++) Y.kutu(0.05, 0.13, 0.018, -0.5 + i * 0.07, Z, 0.55, 'duz', 0x6a5a4a, { ry: 0.1 * i });
  } else if (vr === 1) {
    // UZUN KIŞLA + SÜTUNLU REVAK + BAYRAK DİREĞİ + TALİM ALANI
    govde(1.4, 0.26 * s, 0.55, 0.0, -0.35); cati(0.0, -0.35, 1.4, 0.55, Z + 0.26 * s, 0.14 * s);
    sutunCephe(Y, S, { x: 0.0, z: -0.02, y: Z, w: 1.2, h: 0.2 * s, adet: 7, derin: 0.12, alinlik: false });
    for (const x of [-0.45, -0.15, 0.15, 0.45]) { Y.prizma(kemerProfil(0.09, 0.13, 4), 0, 0.02, 'z', x, Z, -0.075, 'tahta', 0x4a2e1c); }
    Y.silindir(0.012, 0.016, 0.7, 6, 0.75, Z, 0.45, 'kutuk', S.kiris); Y.kutu(0.18, 0.1, 0.01, 0.84, Z + 0.62, 0.45, 'kumas', 0xb03a2e);
    for (let i = 0; i < 3; i++) hedef(Y, S, -0.5 + i * 0.35, 0.55, Z);
    for (const x of [-0.7, 0.7]) Y.kutu(0.07, 0.14, 0.05, x, Z, 0.2, 'duz', 0x6a5a4a);
  } else {
    // PALİSATLI KAMP: sivri uçlu çit çemberi, gözcü kulesi, kapı, çadırlar
    const r = 0.8;
    for (let i = 0; i < 36; i++) { const q = (i / 36) * PI * 2; if (Math.sin(q) > 0.9 || (k.lod && i % 2)) continue; Y.silindir(0.014, 0.018, 0.22, 5, Math.cos(q) * r, Z, Math.sin(q) * r, 'kutuk', 0x6a4a2c); Y.koni(0.02, 0.04, 5, Math.cos(q) * r, Z + 0.22, Math.sin(q) * r, 'kutuk', 0x5e4022); }
    for (const sx of [-1, 1]) { Y.kutu(0.05, 0.34, 0.05, sx * 0.14, Z, 0.8, 'kutuk', 0x5e4022); Y.koni(0.05, 0.06, 4, sx * 0.14, Z + 0.34, 0.8, 'kutuk', 0x5e4022); }
    Y.kutu(0.34, 0.03, 0.04, 0, Z + 0.3, 0.8, 'kutuk', 0x5e4022);
    cadirYap(-0.35, -0.2, 0.2); cadirYap(0.0, -0.4, -0.1, 0xd8c8a8); cadirYap(0.38, -0.15, 0.4); cadirYap(-0.35, 0.3, -0.3, 0xd8c8a8);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) Y.kutu(0.03, 0.4, 0.03, 0.55 + sx * 0.1, Z, 0.35 + sz * 0.1, 'kutuk', 0x5e4022);
    Y.kutu(0.26, 0.025, 0.26, 0.55, Z + 0.4, 0.35, 'tahta', 0x8a6a44); Y.koni(0.22, 0.12, 4, 0.55, Z + 0.46, 0.35, S.catiDoku, S.kiremit[0], { ry: PI / 4 });
    Y.kiris([0.45, Z, 0.5], [0.5, Z + 0.4, 0.4], 0.012, 0.012, 'kutuk', 0x7a5634);
    atesNokta(Y, 0.0, Z + 0.04, 0.2, 0.8); for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; Y.kure(0.03, Math.cos(a) * 0.08, Z + 0.03, 0.2 + Math.sin(a) * 0.08, 'moloz', 0x7d7870); } Y.koni(0.05, 0.045, 6, 0, Z, 0.2, 'duz', 0xff5a1a, { isil: true });
    hedef(Y, S, 0.3, 0.6, Z);
  }
}
void komurYigini; void kuyu; void agac; void catiTek; void THREE;
