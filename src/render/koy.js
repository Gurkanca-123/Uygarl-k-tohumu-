// Köy hayatı: baca dumanı / ateş / kıvılcım / kar (GPU parçacıkları, CPU yükü yok), işçi figürleri (yürür, çalışır),
// binalar arası süsler (fıçı, sandık, odun, balya…), kuşlar, yel değirmeni kanatları. Çekirdeği yalnız okur.
import * as THREE from 'three';
import { BINALAR } from '../data/binalar.js';
import { izgara } from '../world/izgara.js';
import { gorunurKaro } from '../world/kesif.js';
import { etkinAtama } from '../core/yardimci.js';
import { ORTAK, binaMat } from './malzeme.js';
import { susGeo, SUS_TIPLERI, ZEMIN_Y, modeliTemizle } from './binalar.js';
import { insaatHazir } from './insaat.js';

const BINA = Object.fromEntries(BINALAR.map((b) => [b.id, b]));
// Figürleri çizimde kameraya çok az kaydır (sprite alt kenarıyla z-çakışması olmasın; ortografik → ekranda yer değişmez).
// Asıl örtme düzeltmesi sprite.js spriteDerinlikEgimi.
const FIGUR_KAYDIR = new THREE.Vector3(1, 1, 1).normalize().multiplyScalar(0.15);
const FIGUR_MAX = 90, KAR_ADET = 700, FIGUR_OLCEK = 1.9;
const hash = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };

// Yaya sayısı: nüfus 4..36'ya sıkıştırılır; işçi figürleri binaların dibinde çoğunlukla sprite arkasında kaldığından yalnız yarısı düşülür.
export function yayaSayisi(nufus, isciSayisi) {
  const n = Math.min(36, Math.max(4, Math.floor(nufus) || 0));
  return Math.max(0, n - Math.floor(Math.max(0, isciSayisi | 0) / 2));
}
// Yaya hedefleri: görünür karodaki binaların kameraya bakan köşesi; merkez ve konutlar ağırlıklı (daha sık seçilir).
const KAPI_AGIRLIK = { merkez: 4, konut: 3 };
export function yayaKapilari(d) {
  const kapilar = [];
  for (const b of d.binalar) {
    const t = BINA[b.id];
    if (!t || t.cevre || gorunurKaro(d, b.x, b.y) === null) continue;
    const [g, h] = t.boyut;
    kapilar.push({ x: b.x + g + 0.15, z: b.y + h + 0.15, w: KAPI_AGIRLIK[t.tur] ?? 1 });
  }
  let top = 0;
  for (const k of kapilar) { top += k.w; k.birikim = top; }
  return kapilar;
}

// ---------- S7c görünür yaya ağı ----------
// Sprite binalar yoğun köyde zeminin çoğunu ekranda örter; yayalar yalnız ekranda GÖRÜNEN zemin noktaları (düğüm) ve
// aralarındaki görünür doğru parçalarında yürür. Ortografik izometrik eksenler (binalar.js SPRITE_SAG/YUKARI ile aynı).
const YURUNUR_KARO = new Set(['cimen', 'verimli', 'yol', 'kil', 'tasli']);
const E_SAG = new THREE.Vector3(1, 0, -1).normalize(), E_YUK = new THREE.Vector3(-1, 2, -1).normalize(), E_N = new THREE.Vector3(1, 1, 1).normalize();
const DERIN_ALT = 0.28, DERIN_UST = 0.9; // sprite.js SPRITE_DERIN ile aynı
// modeller → sprite örtü listesi: { sx, sy, dz, W, H, taban, g }
export function spriteEngelleri(modeller) {
  const out = [], w = new THREE.Vector3();
  for (const { model } of modeller) {
    if (!model.userData.sprite) continue;
    const sp = model.children[0];
    if (!sp?.isSprite) continue;
    w.copy(model.position).add(sp.position);
    out.push({ sx: w.dot(E_SAG), sy: w.dot(E_YUK), dz: w.dot(E_N), W: sp.scale.x, H: sp.scale.y, taban: sp.center.y, g: model.userData.g || 1 });
  }
  return out;
}
const _p = new THREE.Vector3();
// (x, z) zemin noktası (ayak, biraz yukarı) ekranda bir sprite tarafından örtülüyor mu?
export function noktaOrtulu(x, z, engeller, yukseklik = 0.12) {
  _p.set(x, ZEMIN_Y + yukseklik, z);
  const px = _p.dot(E_SAG), py = _p.dot(E_YUK), pd = _p.dot(E_N);
  for (const e of engeller) {
    const u = (px - e.sx) / e.W + 0.5;
    if (u < 0.12 || u > 0.88) continue;
    const vv = e.taban + (py - e.sy) / e.H;
    if (vv < 0.02 || vv > 0.92) continue;
    const derin = e.dz - (DERIN_ALT + (DERIN_UST - DERIN_ALT) * vv) * e.g;
    if (derin > pd + 0.05) return true;
  }
  return false;
}
// Görünür yaya ağı: bina çevresinde aday düğümler → görünür + yürünebilir olanlar; komşu = ≤ 4.5 karo ve yol boyunca görünür.
export function yayaAgi(d, engeller) {
  const n = d.harita.boyut, iz = izgara(d);
  const yurunur = (x, z) => {
    const tx = Math.floor(x), tz = Math.floor(z);
    if (tx < 0 || tz < 0 || tx >= n || tz >= n || iz[tz * n + tx]) return false;
    const k = gorunurKaro(d, tx, tz);
    return YURUNUR_KARO.has(k); // orman (ağaç örter), su, dağ, kayalık hariç
  };
  const dugum = [], gor = new Set();
  for (const b of d.binalar) {
    const t = BINA[b.id];
    if (!t || t.cevre) continue;
    const [g, h] = t.boyut;
    const agirlik = KAPI_AGIRLIK[t.tur] ?? 1;
    for (const [ox, oz] of [[g + 0.3, h + 0.3], [g / 2, h + 0.4], [g + 0.4, h / 2], [-0.3, h + 0.3], [g + 0.3, -0.3], [g + 1.2, h + 1.2], [g / 2, h + 1.3], [g + 1.3, h / 2]]) {
      const x = b.x + ox, z = b.y + oz, a = `${Math.round(x * 4)},${Math.round(z * 4)}`;
      if (gor.has(a)) continue;
      gor.add(a);
      if (!yurunur(x, z) || noktaOrtulu(x, z, engeller)) continue;
      dugum.push({ x, z, w: agirlik, komsu: [] });
    }
  }
  // köy çevresi: bina kutusunun 3 karo dışına kadar seyrek ızgara (görünür ön meydan/çayır yürüyüşü)
  if (d.binalar.length) {
    let x0 = n, z0 = n, x1 = 0, z1 = 0;
    for (const b of d.binalar) { const [g, h] = BINA[b.id]?.boyut || [1, 1]; x0 = Math.min(x0, b.x); z0 = Math.min(z0, b.y); x1 = Math.max(x1, b.x + g); z1 = Math.max(z1, b.y + h); }
    const adim = Math.max(0.9, Math.sqrt(((x1 - x0 + 5) * (z1 - z0 + 5)) / 160));
    for (let z = z0 - 2; z <= z1 + 3; z += adim) for (let x = x0 - 2; x <= x1 + 3; x += adim) {
      const jx = x + (hash(Math.round(x * 10), Math.round(z * 10)) - 0.5) * 0.4, jz = z + (hash(Math.round(z * 10), Math.round(x * 10) + 5) - 0.5) * 0.4;
      if (!yurunur(jx, jz) || noktaOrtulu(jx, jz, engeller)) continue;
      dugum.push({ x: jx, z: jz, w: jx + jz > x1 + z1 - 1 ? 1.2 : 0.4, komsu: [] }); // ön (kameraya yakın) taraf daha sık
    }
  }
  for (let i = 0; i < dugum.length; i++) for (let j = i + 1; j < dugum.length; j++) {
    const a = dugum[i], b = dugum[j], uz = Math.hypot(a.x - b.x, a.z - b.z);
    if (uz > 3.2 || uz < 0.4) continue;
    let iyi = true;
    const adim = Math.max(2, Math.ceil(uz / 0.35));
    for (let k = 1; k < adim && iyi; k++) {
      const x = a.x + (b.x - a.x) * (k / adim), z = a.z + (b.z - a.z) * (k / adim);
      if (!yurunur(x, z) || noktaOrtulu(x, z, engeller)) iyi = false;
    }
    if (iyi) { a.komsu.push(j); b.komsu.push(i); }
  }
  return dugum.filter((x) => x.komsu.length).length ? dugum : [];
}
// ağırlıklı komşu seçimi (r ∈ [0,1)); geldiği düğümü (mümkünse) seçmez
function komsuSec(ag, i, r, onceki = -1) {
  let k = ag[i].komsu.filter((j) => j !== onceki);
  if (!k.length) k = ag[i].komsu;
  if (!k.length) return i;
  const top = k.reduce((s, j) => s + ag[j].w, 0);
  let acc = 0;
  for (const j of k) { acc += ag[j].w; if (r * top < acc) return j; }
  return k[k.length - 1];
}

// ---------- S8b inşaat tozu + bitiş parlaması (ince ayar sabitleri) ----------
// TOZ: bina başına `adet` döngüsel parçacık, ömür `omur` sn → bir parçacık / (omur/adet) sn; olc = ayak izi g ile ölçeklenir.
export const TOZ = { adet: 3, omur: 1.8, yayilma: 0.32, yukselme: 0.16, boy: 0.34, opaklik: 0.6, olc: 0.8 };
// PARLAMA: tamamlanınca `sure` sn; `kivilcim` adet altın/beyaz kıvılcım + 1 zemin halkası + 1 ışıma.
export const PARLAMA = { sure: 1.2, kivilcim: 12 };
// İnşaattaki sprite binada en az bu kadar işçi figürü (önyüzde) çalışır.
export const INSAAT_ISCI_MIN = 2;
// Önyüz yayı (açı 0 = +x, π/2 = +z); yarıçap köşede ayak izi dışına çıkacak kadar açılır (kare köşesi g/√2 > g/2).
const ON_ACI = [0.2, Math.PI / 2 - 0.2];
const onAci = (a) => Math.min(ON_ACI[1], Math.max(ON_ACI[0], a));
export const onYaricap = (r, aci) => r * (1 + 0.45 * Math.max(0, Math.sin(2 * aci)));

// Önceki durum kodları (uid → kod) ile şimdiki karşılaştırılır; inşaat ('i*') → tamam ('' ya da kapalı 'k') geçenler.
// İlk kurulumda (önceki boş) hiçbir şey dönmez.
export function bitenBinalar(onceki, simdi) {
  if (!onceki?.size) return [];
  return simdi.filter(({ uid, kod }) => (onceki.get(uid) ?? '').startsWith('i') && (kod === '' || kod === 'k')).map((x) => x.uid);
}
// Yalnız inşaattaki sprite binalar: kameraya bakan iki kenarın (+x, +z) dibinde toz yayıcıları [x,y,z, tohum, olc, 5, hiz].
export function tozYayicilari(modeller) {
  const out = [];
  for (const { b, model } of modeller) {
    if (!model.userData.insaat) continue;
    const [g, h] = BINA[b.id]?.boyut || [1, 1];
    const cx = model.position.x, cz = model.position.z, s = (b.x | 0) * 64 + (b.y | 0);
    for (let k = 0; k < TOZ.adet; k++) {
      const u = hash(s * 7 + k, 41) - 0.5, xKenar = hash(s, k + 43) < 0.5;
      const x = xKenar ? cx + g / 2 : cx + u * g * 0.9, z = xKenar ? cz + u * h * 0.9 : cz + h / 2;
      out.push([x + 0.12, ZEMIN_Y + 0.04, z + 0.12, (k / TOZ.adet + hash(s, 47)) % 1, TOZ.olc * Math.sqrt(g), 5, 1 / TOZ.omur]);
    }
  }
  return out;
}
// Tek bina için parlama örnekleri [x,y,z, tohum, başlangıç, tip, ölçek].
export function parlamaOrnekleri(x, z, g, tepe, baslangic) {
  const out = [];
  for (let k = 0; k < PARLAMA.kivilcim; k++) out.push([x, ZEMIN_Y + 0.05, z, hash(k, 61 + Math.round(x * 13 + z * 7)), baslangic, 0, g]);
  out.push([x, ZEMIN_Y + 0.03, z, 0, baslangic, 1, g]);
  out.push([x, (ZEMIN_Y + (tepe ?? ZEMIN_Y + g)) / 2, z, 0, baslangic, 2, g]);
  return out;
}

// ---------- parçacık gölgelendiricisi (tip: 0 duman, 1 is, 2 alev, 3 kıvılcım, 4 kar, 5 inşaat tozu) ----------
const P_VS = `
attribute vec3 aKonum; attribute vec4 aVeri;
uniform float uZaman; uniform float uRuzgar; uniform vec3 uMerkez;
varying float vA; varying vec2 vUv; varying float vT; varying float vTip;
void main() {
  float tohum = aVeri.x, olc = aVeri.y, tip = aVeri.z;
  float t = fract(uZaman * aVeri.w + tohum);
  vec3 p = aKonum; float boy = 0.1;
  if (tip < 1.5) {
    float r = 0.6 + 0.4 * uRuzgar;
    p += vec3(t * 0.45 * r + sin(t * 5.0 + tohum * 30.0) * 0.05, t * 1.25, t * 0.2 * r + cos(t * 4.0 + tohum * 20.0) * 0.05) * olc;
    boy = mix(0.08, 0.46, sqrt(t)) * olc;
    vA = smoothstep(0.0, 0.12, t) * (1.0 - t) * (tip > 0.5 ? 0.75 : 0.8);
  } else if (tip < 2.5) {
    p += vec3(sin(uZaman * 9.0 + tohum * 40.0) * 0.012, t * 0.2, cos(uZaman * 7.0 + tohum * 30.0) * 0.012) * olc;
    boy = mix(0.13, 0.025, t) * olc;
    vA = smoothstep(0.0, 0.15, t) * (1.0 - t);
  } else if (tip < 3.5) {
    float a = tohum * 63.0;
    p += vec3(sin(a) * t * 0.18 + sin(t * 12.0 + a) * 0.02, t * 0.75, cos(a) * t * 0.18) * olc;
    boy = 0.022 * olc;
    vA = (1.0 - t) * step(0.05, t);
  } else if (tip < 4.5) {
    vec3 k = aKonum;
    k.xz = uMerkez.xz + mod(k.xz - uMerkez.xz + 22.0, 44.0) - 22.0;
    p = k + vec3(sin(t * 6.28 + tohum * 9.0) * 0.25, 7.0 - t * 7.0, cos(t * 5.0 + tohum * 7.0) * 0.2 + t * 0.6 * uRuzgar);
    boy = 0.045 * olc;
    vA = smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.9, 1.0, t)) * 0.9;
  } else {
    float a = tohum * 41.0, s = 1.0 - (1.0 - t) * (1.0 - t); // inşaat tozu: alçak, yana yayılan, yavaşlayan
    p += vec3(cos(a) * s * ${TOZ.yayilma.toFixed(2)}, s * ${TOZ.yukselme.toFixed(2)}, sin(a) * s * ${TOZ.yayilma.toFixed(2)}) * olc;
    boy = mix(0.09, ${TOZ.boy.toFixed(2)}, s) * olc;
    vA = smoothstep(0.0, 0.1, t) * (1.0 - t) * (1.0 - t) * ${TOZ.opaklik.toFixed(2)};
  }
  vT = t; vTip = tip; vUv = uv;
  vec4 mv = viewMatrix * vec4(p, 1.0);
  mv.xy += position.xy * boy;
  gl_Position = projectionMatrix * mv;
}`;
const P_FS = `
varying float vA; varying vec2 vUv; varying float vT; varying float vTip;
void main() {
  float d = length(vUv - 0.5) * 2.0;
  float a = vA * (1.0 - smoothstep(0.35, 1.0, d));
  if (a < 0.01) discard;
  vec3 c;
  if (vTip < 0.5) c = mix(vec3(0.9, 0.89, 0.87), vec3(0.64, 0.65, 0.7), vT);
  else if (vTip < 1.5) c = mix(vec3(0.25, 0.22, 0.2), vec3(0.45, 0.44, 0.44), vT);
  else if (vTip < 2.5) c = mix(vec3(1.0, 0.9, 0.45), vec3(1.0, 0.3, 0.05), vT) * (1.6 - d * 0.6);
  else if (vTip < 3.5) c = vec3(1.0, 0.7, 0.3) * 1.6;
  else if (vTip < 4.5) c = vec3(1.0);
  else c = mix(vec3(0.80, 0.70, 0.55), vec3(0.88, 0.82, 0.72), vT);
  gl_FragColor = vec4(c, a);
}`;

// ---------- S8b bitiş parlaması (tek seferlik; aVeri: tohum, başlangıç zamanı, tip 0 kıvılcım / 1 zemin halkası / 2 ışıma, ölçek) ----------
const PARLAMA_VS = `
attribute vec3 aKonum; attribute vec4 aVeri;
uniform float uZaman;
varying float vA; varying vec2 vUv; varying float vT; varying float vTip;
void main() {
  float tohum = aVeri.x, tip = aVeri.z, olc = aVeri.w;
  float t = (uZaman - aVeri.y) / ${PARLAMA.sure.toFixed(2)};
  vT = t; vTip = tip; vUv = uv; vA = 0.0;
  if (t < 0.0 || t > 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec3 p = aKonum; float boy;
  if (tip < 0.5) {
    float gec = fract(tohum * 7.31) * 0.25, tt = clamp((t - gec) / (1.0 - gec), 0.0, 1.0);
    float a = tohum * 6.2832, r = (0.2 + fract(tohum * 3.7) * 0.4) * olc * (0.35 + 0.65 * tt);
    p += vec3(cos(a) * r, (tt * (0.7 + fract(tohum * 5.3) * 0.7) - tt * tt * 0.25) * olc, sin(a) * r);
    boy = (0.06 + fract(tohum * 9.1) * 0.05) * olc * (1.0 - tt * 0.6);
    vA = step(gec, t) * smoothstep(0.0, 0.06, tt) * (1.0 - tt);
  } else if (tip < 1.5) {
    float r = mix(0.25, 1.3, 1.0 - pow(1.0 - t, 3.0)) * olc;
    p += vec3(position.x, 0.0, -position.y) * r * 2.0;
    vA = smoothstep(0.0, 0.08, t) * (1.0 - t);
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
    return;
  } else {
    boy = mix(0.5, 1.8, sqrt(t)) * olc;
    vA = smoothstep(0.0, 0.06, t) * (1.0 - t) * (1.0 - t) * 0.6;
  }
  vec4 mv = viewMatrix * vec4(p, 1.0);
  mv.xy += position.xy * boy;
  gl_Position = projectionMatrix * mv;
}`;
const PARLAMA_FS = `
varying float vA; varying vec2 vUv; varying float vT; varying float vTip;
void main() {
  float d = length(vUv - 0.5) * 2.0, a; vec3 c;
  if (vTip < 0.5) { a = vA * (1.0 - smoothstep(0.15, 1.0, d)); c = mix(vec3(1.0, 0.97, 0.86), vec3(1.0, 0.74, 0.3), vT) * (1.5 - d * 0.5); }
  else if (vTip < 1.5) { a = vA * smoothstep(0.6, 0.82, d) * (1.0 - smoothstep(0.86, 1.0, d)); c = vec3(1.0, 0.9, 0.66); }
  else { a = vA * pow(max(0.0, 1.0 - d), 2.0); c = vec3(1.0, 0.93, 0.78); }
  if (a < 0.005) discard;
  gl_FragColor = vec4(c, a);
}`;

function parcacikMesh(toplama) {
  const g = new THREE.InstancedBufferGeometry();
  const taban = new THREE.PlaneGeometry(1, 1);
  g.index = taban.index;
  g.setAttribute('position', taban.getAttribute('position'));
  g.setAttribute('uv', taban.getAttribute('uv'));
  g.setAttribute('aKonum', new THREE.InstancedBufferAttribute(new Float32Array(3), 3));
  g.setAttribute('aVeri', new THREE.InstancedBufferAttribute(new Float32Array(4), 4));
  g.instanceCount = 0;
  const m = new THREE.ShaderMaterial({
    uniforms: { uZaman: ORTAK.uZaman, uRuzgar: ORTAK.uRuzgar, uMerkez: { value: new THREE.Vector3() } },
    vertexShader: P_VS, fragmentShader: P_FS, transparent: true, depthWrite: false,
    blending: toplama ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  const mesh = new THREE.Mesh(g, m);
  mesh.frustumCulled = false;
  return mesh;
}
function parcacikDoldur(mesh, liste) { // liste: [x,y,z, tohum, olc, tip, hiz]
  const g = mesh.geometry, n = liste.length;
  const k = new Float32Array(Math.max(1, n) * 3), v = new Float32Array(Math.max(1, n) * 4);
  liste.forEach((e, i) => { k.set(e.slice(0, 3), i * 3); v.set(e.slice(3, 7), i * 4); });
  g.setAttribute('aKonum', new THREE.InstancedBufferAttribute(k, 3));
  g.setAttribute('aVeri', new THREE.InstancedBufferAttribute(v, 4));
  g.instanceCount = n;
}

// ---------- figür geometrileri ----------
function figurGeo() {
  const govde = new THREE.CylinderGeometry(0.028, 0.046, 0.085, 6).translate(0, 0.085, 0);
  const omuz = new THREE.SphereGeometry(0.03, 6, 3, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.6, 0.9).translate(0, 0.127, 0);
  const g1 = mergeBasit([govde, omuz], [0xffffff, 0xf0f0f0]);
  const bas = new THREE.IcosahedronGeometry(0.026, 1).translate(0, 0.162, 0);
  const sac = new THREE.SphereGeometry(0.028, 6, 3, 0, Math.PI * 2, 0, Math.PI / 2.2).translate(0, 0.166, -0.003);
  const bacak1 = new THREE.BoxGeometry(0.016, 0.045, 0.018).translate(-0.014, 0.022, 0);
  const bacak2 = new THREE.BoxGeometry(0.016, 0.045, 0.018).translate(0.014, 0.022, 0);
  const g2 = mergeBasit([bas, sac, bacak1, bacak2], [0xe0b48a, 0x3a2618, 0x4a3828, 0x4a3828]);
  return { govde: g1, bas: g2 };
}
function mergeBasit(geos, renkler) {
  const pos = [], nor = [], col = [];
  const c = new THREE.Color();
  geos.forEach((geo, gi) => {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.computeVertexNormals();
    c.setHex(renkler[gi]);
    const p = g.getAttribute('position'), n = g.getAttribute('normal');
    for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(c.r, c.g, c.b); }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
const KIYAFET = [0xb04a32, 0x3f6ea8, 0x6a8a3a, 0xc8a050, 0x8a5a9a, 0xd8d0c0, 0x7a5a3a, 0x3a8a8a];

export class KoyCizim {
  constructor(grup) {
    this.grup = grup;
    this.duman = parcacikMesh(false); this.duman.renderOrder = 7;
    this.ates = parcacikMesh(true); this.ates.renderOrder = 8;
    this.kar = parcacikMesh(false); this.kar.renderOrder = 9;
    this.kar.visible = false;
    grup.add(this.duman, this.ates, this.kar);
    // S8b bitiş parlaması: ayrı toplamalı (additive) mesh; derinlik testi yok (bina sprite'ının önünde görünsün)
    this.parlama = parcacikMesh(true);
    this.parlama.material.dispose();
    this.parlama.material = new THREE.ShaderMaterial({
      uniforms: { uZaman: ORTAK.uZaman }, vertexShader: PARLAMA_VS, fragmentShader: PARLAMA_FS,
      transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    });
    this.parlama.renderOrder = 10;
    this.parlamalar = []; // [{ bitis, ornekler }]
    this.oncekiDurum = new Map(); // uid → durum kodu (bitiş tespiti)
    this.insaatUid = new Set();
    grup.add(this.parlama);
    const kar = [];
    for (let i = 0; i < KAR_ADET; i++) kar.push([hash(i, 1) * 44, 0.3, hash(i, 2) * 44, hash(i, 3), 0.7 + hash(i, 4) * 0.6, 4, 0.07 + hash(i, 5) * 0.05]);
    parcacikDoldur(this.kar, kar);

    const fg = figurGeo();
    const fm = new THREE.MeshBasicMaterial({ vertexColors: true }); // düz boyalı (sprite tarzı); Lambert arkadan ışıkta kararıyordu
    this.figurGovde = new THREE.InstancedMesh(fg.govde, fm, FIGUR_MAX);
    this.figurBas = new THREE.InstancedMesh(fg.bas, fm, FIGUR_MAX);
    for (const m of [this.figurGovde, this.figurBas]) { m.count = 0; m.castShadow = false; m.frustumCulled = false; grup.add(m); }
    const c = new THREE.Color();
    for (let i = 0; i < FIGUR_MAX; i++) { this.figurGovde.setColorAt(i, c.setHex(KIYAFET[i % KIYAFET.length])); this.figurBas.setColorAt(i, c.setHex(0xffffff)); }
    this.figurler = [];

    // kuşlar
    const kg = new THREE.BufferGeometry();
    kg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.04, -0.12, 0.03, -0.02, 0, 0, -0.02, 0, 0, 0.04, 0, 0, -0.02, 0.12, 0.03, -0.02], 3));
    kg.computeVertexNormals();
    this.kus = new THREE.InstancedMesh(kg, new THREE.MeshBasicMaterial({ color: 0x2a2622, side: THREE.DoubleSide }), 7);
    this.kus.frustumCulled = false;
    grup.add(this.kus);
    this.kusMerkez = new THREE.Vector3(32, 3, 32);

    this.sus = [];
    this.pervaneler = [];
    this.m4 = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.v = new THREE.Vector3(); this.s = new THREE.Vector3(); this.Y = new THREE.Vector3(0, 1, 0);
  }

  mevsim(id) { this.kar.visible = id === 'kis'; }

  // modeller: [{ b, model }] (konumlanmış bina grupları)
  binalar(d, modeller) {
    const duman = [], ates = [];
    this.engeller = spriteEngelleri(modeller);
    this.pervaneler = [];
    const w = new THREE.Vector3();
    for (const { b, model } of modeller) {
      model.updateMatrixWorld(true);
      const u = model.userData;
      const t0 = hash(b.x * 64 + b.y, 9);
      u.duman.forEach(([x, y, z, s, tip], i) => {
        w.set(x, y, z); model.localToWorld(w);
        const n = tip === 'is' ? 7 : 6;
        for (let k = 0; k < n; k++) duman.push([w.x, w.y, w.z, (k / n + t0 + i * 0.3) % 1, s, tip === 'is' ? 1 : 0, 0.16 + (tip === 'is' ? 0.04 : 0)]);
      });
      u.ates.forEach(([x, y, z, s], i) => {
        w.set(x, y, z); model.localToWorld(w);
        const n = Math.max(4, Math.round(5 * s));
        for (let k = 0; k < n; k++) {
          const ox = (hash(k, i + 3) - 0.5) * 0.08 * s, oz = (hash(k, i + 7) - 0.5) * 0.08 * s;
          ates.push([w.x + ox, w.y, w.z + oz, (k / n + t0) % 1, Math.max(0.6, s * 0.75), 2, 1.1 + hash(k, 2) * 0.6]);
        }
        for (let k = 0; k < 3; k++) ates.push([w.x, w.y + 0.04, w.z, (k / 3 + t0 * 2) % 1, Math.max(0.7, s * 0.6), 3, 0.55 + hash(k, 5) * 0.3]);
      });
      if (u.pervane) this.pervaneler.push(u.pervane);
    }
    duman.push(...tozYayicilari(modeller));
    this.insaatUid = new Set(modeller.filter(({ model }) => model.userData.insaat).map(({ b }) => b.uid));
    this.insaatBekleyen = modeller.filter(({ model }) => model.userData.insaatBekliyor);
    this.sonD = d; this.sonModeller = modeller;
    // bitiş parlaması: önceki kayıtta inşaatta olan, şimdi tamamlanmış binalar
    const simdi = modeller.map(({ b, model }) => ({ uid: b.uid, kod: model.userData.durum ?? '' }));
    const biten = new Set(bitenBinalar(this.oncekiDurum, simdi));
    this.oncekiDurum = new Map(simdi.map((x) => [x.uid, x.kod]));
    if (biten.size) {
      const t0 = ORTAK.uZaman.value;
      for (const { b, model } of modeller) {
        if (!biten.has(b.uid)) continue;
        this.parlamalar.push({ bitis: t0 + PARLAMA.sure, ornekler: parlamaOrnekleri(model.position.x, model.position.z, model.userData.g || 1, model.userData.tepe, t0) });
      }
      parcacikDoldur(this.parlama, this.parlamalar.flatMap((p) => p.ornekler));
    }
    parcacikDoldur(this.duman, duman);
    parcacikDoldur(this.ates, ates);
    this.susKur(d);
    this.figurKur(d);
  }

  susKur(d) {
    for (const m of this.sus) { this.grup.remove(m); m.dispose(); }
    this.sus = [];
    const n = d.harita.boyut, iz = izgara(d);
    const cag = ({ gocebe: 0, tasdevri: 1, bronz: 2, antik: 3, ortacag: 4 })[d.cag] ?? 0;
    const tipler = cag === 0 ? ['odun', 'tas', 'deri', 'sepet'] : cag === 1 ? ['odun', 'tas', 'sepet', 'balya', 'cit'] : ['fici', 'sandik', 'odun', 'balya', 'cit', 'sepet'];
    const yerler = Object.fromEntries(SUS_TIPLERI.map((t) => [t, []]));
    const goruldu = new Set();
    for (const b of d.binalar) {
      const [g, h] = BINA[b.id].boyut;
      for (let y = b.y - 1; y <= b.y + h; y++) for (let x = b.x - 1; x <= b.x + g; x++) {
        if (x < 0 || y < 0 || x >= n || y >= n) continue;
        const i = y * n + x;
        if (goruldu.has(i) || iz[i]) continue;
        goruldu.add(i);
        const karo = gorunurKaro(d, x, y);
        if (karo !== 'cimen' && karo !== 'verimli') continue;
        const r = hash(x * 7 + 3, y * 11 + 5);
        if (r > 0.38) continue;
        const tip = tipler[Math.floor(hash(x, y + 99) * tipler.length)];
        yerler[tip].push([x + 0.25 + hash(x, y + 1) * 0.5, y + 0.25 + hash(x + 1, y) * 0.5, hash(x + 2, y + 3) * 6.28]);
      }
    }
    const mat = binaMat();
    for (const [tip, liste] of Object.entries(yerler)) {
      if (!liste.length) continue;
      const im = new THREE.InstancedMesh(susGeo(tip), mat, liste.length);
      liste.forEach(([x, z, ry], i) => {
        this.q.setFromAxisAngle(this.Y, ry);
        this.m4.compose(this.v.set(x, 0, z), this.q, this.s.set(1, 1, 1));
        im.setMatrixAt(i, this.m4);
      });
      im.instanceMatrix.needsUpdate = true;
      im.castShadow = true; im.receiveShadow = true;
      im.computeBoundingSphere();
      this.grup.add(im);
      this.sus.push(im);
    }
  }

  figurKur(d) {
    const atama = etkinAtama(d);
    const merkez = d.binalar.find((b) => BINA[b.id].tur === 'merkez');
    const yuvalar = [];
    for (const b of d.binalar) {
      const on = this.insaatUid.has(b.uid); // S8b: inşaattaki sprite binada işçiler kameraya bakan önyüzde (+x/+z) çalışır
      const n = Math.min(4, Math.max(on ? INSAAT_ISCI_MIN : 0, atama[b.uid] || 0));
      const [g, h] = BINA[b.id].boyut;
      for (let i = 0; i < n; i++) yuvalar.push({ cx: b.x + g / 2, cz: b.y + h / 2, r: g / 2 + 0.16 + hash(i, b.x) * 0.1, calis: true, on });
    }
    // boştaki halk artık merkez çevresinde dönmüyor (sprite arkasında kalıyordu) → görünür yaya ağında yürür (S7c)
    const eski = this.figurler;
    this.figurler = yuvalar.slice(0, FIGUR_MAX).map((y, i) => {
      const o = eski[i];
      let aci = o && Math.hypot(o.cx - y.cx, o.cz - y.cz) < 0.01 ? o.aci : hash(i, 3) * 6.28;
      if (y.on) aci = onAci(o && o.on && Math.hypot(o.cx - y.cx, o.cz - y.cz) < 0.01 ? o.aci : ON_ACI[0] + hash(i, 3) * (ON_ACI[1] - ON_ACI[0]));
      return { ...y, aci, hedef: y.on ? onAci(aci + (hash(i, 4) - 0.5) * 1.2) : aci + (hash(i, 4) - 0.5) * 3, bekle: hash(i, 5) * 2, hiz: 0.22 + hash(i, 6) * 0.12, faz: hash(i, 8) * 10 };
    });
    // yayalar (S7c): yalnız ekranda görünen zemin ağında düğümden komşu düğüme yürür, varınca 1–3 sn bekler (hash → deterministik)
    const ag = yayaAgi(d, this.engeller || []);
    this.ag = ag;
    const baslar = ag.map((x, i) => i).filter((i) => ag[i].komsu.length);
    const yaya = baslar.length ? Math.min(FIGUR_MAX - this.figurler.length, yayaSayisi(d.nufus, this.figurler.length)) : 0;
    for (let j = 0; j < yaya; j++) {
      const i = this.figurler.length;
      const kaynak = baslar[Math.floor(hash(i, 21) * baslar.length)];
      const hedef = komsuSec(ag, kaynak, hash(i, 22));
      const ilerleme = hash(i, 23); // başlangıçta yolun bir yerinde
      const x = ag[kaynak].x + (ag[hedef].x - ag[kaynak].x) * ilerleme, z = ag[kaynak].z + (ag[hedef].z - ag[kaynak].z) * ilerleme;
      this.figurler.push({ yaya: true, x, z, kapi: hedef, onceki: kaynak, adim: 0, bekle: 0, yon: Math.atan2(ag[hedef].z - z, ag[hedef].x - x), hiz: 0.35 + hash(i, 24) * 0.15, faz: hash(i, 8) * 10 });
    }
    this.figurGovde.count = this.figurBas.count = this.figurler.length;
    this.figurGovde.instanceColor.needsUpdate = true;
    this.figurBas.instanceColor.needsUpdate = true;
    if (merkez) this.kusMerkez.set(merkez.x + 1, 3.2, merkez.y + 1);
  }

  // S8b: ortak inşaat dokuları yüklenince 3D taslağa düşmüş inşaat modellerini yerinde sprite aşamasına çevir
  // (sahne yalnız bina anahtarı değişince yeniden kurar; grup nesnesi aynı kalır → seçim/konum bozulmaz).
  insaatCevir() {
    const bekleyen = this.insaatBekleyen;
    this.insaatBekleyen = [];
    for (const { model } of bekleyen) {
      const yeni = model.userData.yenidenKur?.();
      if (!yeni?.userData.sprite) continue;
      modeliTemizle(model);
      for (const c of [...yeni.children]) model.add(c);
      model.userData = yeni.userData;
      model.rotation.y = 0; // sprite grubu döndürülmez
    }
    if (this.sonD) this.binalar(this.sonD, this.sonModeller);
  }

  // dt saniye, t toplam süre
  tik(dt, t, hedef) {
    this.kar.material.uniforms.uMerkez.value.copy(hedef);
    if (this.insaatBekleyen?.length && insaatHazir()) this.insaatCevir();
    if (this.parlamalar.length && this.parlamalar.some((p) => p.bitis < t)) {
      this.parlamalar = this.parlamalar.filter((p) => p.bitis >= t);
      parcacikDoldur(this.parlama, this.parlamalar.flatMap((p) => p.ornekler));
    }
    for (const p of this.pervaneler) p.rotation.z -= dt * 0.9;
    const { m4, q, v, s, Y } = this;
    s.setScalar(FIGUR_OLCEK);
    this.figurler.forEach((f, i) => {
      if (f.yaya) return this.yayaTik(f, i, dt, t);
      let y = ZEMIN_Y, yon;
      if (f.bekle > 0) {
        f.bekle -= dt;
        if (f.calis) y += Math.abs(Math.sin(t * 7 + f.faz)) * 0.012; // çalışma (eğil-kalk)
        yon = f.aci + Math.PI; // binaya dön
        if (f.bekle <= 0) f.hedef = f.on
          ? onAci(f.aci + (hash(i, Math.floor(t)) > 0.5 ? 1 : -1) * (0.25 + hash(i + 1, Math.floor(t)) * 0.6))
          : f.aci + (hash(i, Math.floor(t)) > 0.5 ? 1 : -1) * (0.6 + hash(i + 1, Math.floor(t)) * 2.2);
      } else {
        const fark = f.hedef - f.aci, adim = (f.hiz * dt) / f.r;
        if (Math.abs(fark) <= adim) { f.aci = f.hedef; f.bekle = (f.calis ? 2 : 1) + hash(i, Math.floor(t * 3)) * 3; }
        else f.aci += Math.sign(fark) * adim;
        y += Math.abs(Math.sin(t * 11 + f.faz)) * 0.012; // yürüme sekmesi
        yon = f.aci + Math.sign(fark) * Math.PI / 2;
      }
      const r = f.on ? onYaricap(f.r, f.aci) : f.r;
      const x = f.cx + Math.cos(f.aci) * r, z = f.cz + Math.sin(f.aci) * r;
      q.setFromAxisAngle(Y, -yon + Math.PI / 2);
      m4.compose(v.set(x, y, z).add(FIGUR_KAYDIR), q, s);
      this.figurGovde.setMatrixAt(i, m4);
      this.figurBas.setMatrixAt(i, m4);
    });
    if (this.figurler.length) { this.figurGovde.instanceMatrix.needsUpdate = true; this.figurBas.instanceMatrix.needsUpdate = true; }
    // kuşlar: merkez üstünde gevşek daire
    for (let i = 0; i < 7; i++) {
      const a = t * (0.18 + i * 0.012) + i * 0.9, r = 2.2 + (i % 3) * 0.9;
      const kanat = Math.sin(t * 9 + i * 2) * 0.6;
      q.setFromAxisAngle(Y, -a);
      m4.compose(v.set(this.kusMerkez.x + Math.cos(a) * r, this.kusMerkez.y + (i % 4) * 0.35 + Math.sin(t + i) * 0.15, this.kusMerkez.z + Math.sin(a) * r), q, s.set(1, 1 + kanat, 1));
      this.kus.setMatrixAt(i, m4);
    }
    this.kus.instanceMatrix.needsUpdate = true;
  }

  // yaya: hedef kapıya düz çizgide yürür; varınca bekler, sonra ağırlıklı yeni kapı (adım sayacıyla hash → deterministik)
  yayaTik(f, i, dt, t) {
    const { m4, q, v, s, Y } = this;
    const k = this.ag[f.kapi];
    let y = ZEMIN_Y;
    if (f.bekle > 0) {
      f.bekle -= dt;
      if (f.bekle <= 0) { f.adim++; const yeni = komsuSec(this.ag, f.kapi, hash(i * 131 + f.adim, 31), f.onceki); f.onceki = f.kapi; f.kapi = yeni; }
    } else {
      const dx = k.x - f.x, dz = k.z - f.z, uz = Math.hypot(dx, dz), adim = f.hiz * dt;
      if (uz <= adim) { f.x = k.x; f.z = k.z; f.bekle = hash(i * 131 + f.adim, 33) < 0.5 ? 0.05 : 1 + hash(i * 131 + f.adim, 32) * 2; } // yarısı durmadan devam eder
      else {
        f.x += (dx / uz) * adim; f.z += (dz / uz) * adim;
        f.yon = Math.atan2(dz, dx);
        y += Math.abs(Math.sin(t * 11 + f.faz)) * 0.012; // yürüme sekmesi
      }
    }
    q.setFromAxisAngle(Y, -f.yon + Math.PI / 2);
    m4.compose(v.set(f.x, y, f.z).add(FIGUR_KAYDIR), q, s);
    this.figurGovde.setMatrixAt(i, m4);
    this.figurBas.setMatrixAt(i, m4);
  }
}
