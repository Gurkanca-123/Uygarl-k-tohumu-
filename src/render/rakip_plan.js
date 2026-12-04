// R08b: rakip kasabası yerleşim planı (saf; three/DOM import ETMEZ). render/rakip.js bu planı çizer.
// Plan deterministiktir: Math.random yok; açı ofseti rakip id'sinden türetilir.
import { CAGLAR } from '../data/caglar.js';
import { BINALAR } from '../data/binalar.js';
import { KAROLAR } from '../data/karolar.js';
import { karoAt } from '../world/harita.js';

const BINA = Object.fromEntries(BINALAR.map((b) => [b.id, b]));
const CAG = Object.fromEntries(CAGLAR.map((c) => [c.id, c]));
const GECILIR = Object.fromEntries(KAROLAR.map((k) => [k.id, k.gecilir]));

export const RAKIP_KONUT_TAVAN = 12;
export const RAKIP_RENK = { rakip_1: 0xc0392b, rakip_2: 0x7d3c98, rakip_3: 0x2e86c1 };
export const rakipRengi = (id) => RAKIP_RENK[id] ?? 0x7f8c8d;
export const konutSayisi = (nufus) => Math.min(RAKIP_KONUT_TAVAN, 3 + Math.floor((nufus || 0) / 6));
const savunmaSayisi = (nufus) => ((nufus || 0) >= 30 ? 3 : 2);

// Yeniden kurma anahtarı: yalnız çizimi etkileyen alanlar.
export const rakipAnahtar = (rakipler = []) =>
  JSON.stringify(rakipler.map((r) => [r.id, r.cag, r.nufus, r.toprak, r.kesfedildi, r.merkez?.x, r.merkez?.y]));

function idKarma(id) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967296; // [0,1)
}

// Dönüş: [{ id, x, y }] (x,y sol-üst karo; konum dönüşümü oyuncu binalarıyla aynı). Keşfedilmemişse [].
export function rakipKasabaPlani(rakip, d) {
  if (!rakip?.kesfedildi || !rakip.merkez) return [];
  const cag = CAG[rakip.cag] || CAGLAR[0];
  const mx = rakip.merkez.x, my = rakip.merkez.y;
  const dolu = new Set();
  const uygun = (x, y, [g, h]) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < g; i++) {
      if (dolu.has(`${x + i},${y + j}`)) return false;
      if (d?.harita && GECILIR[karoAt(d, x + i, y + j)] !== true) return false;
    }
    return true;
  };
  const isaretle = (x, y, [g, h]) => { for (let j = 0; j < h; j++) for (let i = 0; i < g; i++) dolu.add(`${x + i},${y + j}`); };
  const plan = [];
  const koy = (id, x, y) => { const b = BINA[id].boyut; isaretle(x, y, b); plan.push({ id, x, y }); };

  // merkez: 2×2 ortası rakip merkezinde (su/dağ olsa da merkez her zaman çizilir)
  const mb = BINA[cag.merkez].boyut;
  koy(cag.merkez, mx - Math.floor(mb[0] / 2), my - Math.floor(mb[1] / 2));
  isaretle(mx + 1, my - 2, [1, 1]); // sancak karosu boş kalsın

  // halka yerleşimi: yarıçap r, deneme açıları id ofsetinden başlayarak eşit adımlı
  const ofset = idKarma(rakip.id) * Math.PI * 2;
  const halka = (id, adet, r0, r1) => {
    const boyut = BINA[id].boyut;
    let kondu = 0;
    for (let r = r0; r <= r1 && kondu < adet; r += 1) {
      const adim = Math.max(6, Math.round(r * 2 * Math.PI));
      for (let k = 0; k < adim && kondu < adet; k++) {
        const a = ofset + (k / adim) * Math.PI * 2;
        const x = Math.round(mx + Math.cos(a) * r - boyut[0] / 2);
        const y = Math.round(my + Math.sin(a) * r - boyut[1] / 2);
        if (!uygun(x, y, boyut)) continue;
        koy(id, x, y); kondu++;
      }
    }
  };
  halka(cag.konut, konutSayisi(rakip.nufus), 2.5, 5.5);
  const savunma = BINALAR.filter((b) => b.cag === cag.id && b.tur === 'savunma')
    .sort((a, b) => a.boyut[0] * a.boyut[1] - b.boyut[0] * b.boyut[1])[0];
  if (savunma) {
    const dis = Math.max(5, Math.min(rakip.toprak || 2, 7));
    halka(savunma.id, savunmaSayisi(rakip.nufus), dis, dis + 2);
  }
  return plan;
}

// S2: keşfedilmiş rakip kasabalarının kapladığı karolar (ayak izi + `pay` karo halka) → Set("x,y").
// Arazi süsü (ağaç/çalı) bu karolarda çıkmaz.
export function rakipKaroKumesi(rakipler = [], d, pay = 1) {
  const k = new Set();
  for (const r of rakipler || []) for (const p of rakipKasabaPlani(r, d)) {
    const [g, h] = BINA[p.id].boyut;
    for (let y = p.y - pay; y < p.y + h + pay; y++) for (let x = p.x - pay; x < p.x + g + pay; x++) k.add(`${x},${y}`);
  }
  return k;
}
