// Rakip uygarlıklar (R07a): sabit tablolar + deterministik başlangıç durumu. Saf; DOM/Three.js bilmez.
// Yerleşim kendi alt-tohumuyla (`rakip:<tohum>`) çekilir; oyuncunun `d.rng` dizisine dokunulmaz.
import { rngBaslat, rngSonraki } from '../core/rng.js';
import { KAROLAR } from './karolar.js';
import { karoAt, merkezNokta } from '../world/harita.js';

export const RAKIP_SAYI = 3;

// Çağa uygun Türkçe adlar (çağ kimliği → ad dizisi).
export const RAKIP_ADLARI = {
  gocebe: ['Bozkurt Obası', 'Kartal Boyu', 'Ak Geyik Obası', 'Kızıl Tay Boyu', 'Yağız At Obası'],
  tasdevri: ['Çakmaktaşı Köyü', 'Mağara Kavmi', 'Taş Ocağı Halkı', 'Yamaç Köyü', 'Dikilitaş Kavmi'],
  bronz: ['Tunç Beyliği', 'Kerpiç Kent', 'Bakır Vadisi', 'Kızılırmak Beyliği', 'Höyük Kenti'],
  antik: ['Mermer Site', 'Liman Kenti', 'Zeytin Diyarı', 'Sütunlu Kent', 'Akropol Halkı'],
  ortacag: ['Kale Beyliği', 'Sur Diyarı', 'Kervan Şehri', 'Hisar Beyliği', 'Burç Kenti'],
};

export const RAKIP_KISILIKLERI = {
  baris: { buyume: 0.8, ticaret: 1.2, saldiri: 0.6 },
  tuccar: { buyume: 1, ticaret: 1.4, saldiri: 0.8 },
  saldirgan: { buyume: 1.2, ticaret: 0.7, saldiri: 1.3 },
};

// 'harac' = OYUNCU rakibe öder; 'haracli' (G5) = rakip OYUNCUYA öder (seferle boyun eğdirildi).
export const RAKIP_DURUMLARI = ['baris', 'gergin', 'savas', 'ittifak', 'harac', 'haracli'];
export const RAKIP_NIYET_TURLERI = ['ticaret_teklifi', 'hediye', 'harac_talebi', 'akin', 'savas_ilan', 'ittifak_teklifi'];
export const RAKIP_IDLERI = Array.from({ length: RAKIP_SAYI }, (_, i) => `rakip_${i + 1}`);
export const RAKIP_ILISKI_SINIR = 100; // iliski ∈ [-100, 100]

const RAKIP_MIN_MERKEZ = 12; // oyuncu merkezine en az uzaklık (karo)
const RAKIP_MIN_ARA = 8; // rakipler arası en az uzaklık (karo, olanaklıysa)
const RAKIP_DENEME = 400;
const GECILIR = Object.fromEntries(KAROLAR.map((k) => [k.id, k.gecilir]));

// Dönüş: { rakipler, rng }. `merkez` verilmezse haritanın ortası (yeniOyun'daki ilk merkez binasının ortası).
export function rakipBaslangic(tohum, harita, cag, merkez = merkezNokta({ harita, binalar: [] })) {
  let rng = rngBaslat('rakip:' + tohum);
  const cek = () => { const r = rngSonraki(rng); rng = r.rng; return r.deger; };
  const n = harita.boyut;
  const h = { harita };
  const kenar = 2; // toprak yarıçapı kadar kenar payı
  const uygun = (x, y) => GECILIR[karoAt(h, x, y)] === true
    && Math.hypot(x + 0.5 - merkez.x, y + 0.5 - merkez.y) >= RAKIP_MIN_MERKEZ;
  const merkezler = [];
  for (let i = 0; i < RAKIP_SAYI; i++) {
    let secim = null;
    let yedek = null; // aralık şartı sağlanamazsa en uzak aday
    let yedekAra = -1;
    for (let k = 0; k < RAKIP_DENEME && !secim; k++) {
      const x = kenar + Math.floor(cek() * (n - 2 * kenar));
      const y = kenar + Math.floor(cek() * (n - 2 * kenar));
      if (!uygun(x, y)) continue;
      const ara = merkezler.reduce((m, p) => Math.min(m, Math.hypot(p.x - x, p.y - y)), Infinity);
      if (ara >= RAKIP_MIN_ARA) secim = { x, y };
      else if (ara > yedekAra) { yedek = { x, y }; yedekAra = ara; }
    }
    merkezler.push(secim || yedek || { x: kenar + i, y: kenar });
  }
  const adlar = [...(RAKIP_ADLARI[cag] || RAKIP_ADLARI.gocebe)];
  const kisilikler = Object.keys(RAKIP_KISILIKLERI);
  const rakipler = merkezler.map((m, i) => {
    const ad = adlar.splice(Math.floor(cek() * adlar.length), 1)[0];
    const kisilik = kisilikler[Math.floor(cek() * kisilikler.length)];
    return {
      id: RAKIP_IDLERI[i], ad, kisilik, cag, merkez: m, toprak: 2,
      nufus: 8, guc: 1, iliski: 0, durum: 'baris', niyet: null, kesfedildi: false,
    };
  });
  return { rakipler, rng };
}

// ---------- R07b: rakip yapay zekâ adımı tabloları (src/core/rakip.js okur) ----------
export const RAKIP_NUFUS_ARALIK = 5;   // her 5 turda bir nüfus artışı (taban 1 kişi × kişilik × zorluk)
export const RAKIP_NUFUS_TAVAN = 100;
export const RAKIP_TOPRAK_TAVAN = 12;  // toprak yarıçapı üst sınırı (mevsimde en çok +1)
export const RAKIP_TOPRAK_NUFUS = 6;   // toprak hedefi = 2 + floor(nufus / 6)
export const RAKIP_CAG_ARALIK = 20;    // rakip çağ ilerlemesi en erken her 20 turda bir
export const RAKIP_CAG_GUC = 0.5;      // guc = round(nufus × (1 + cagSira × 0,5))
export const RAKIP_NIYET_SURE = 10;    // niyet bitişi: doğduğu tur + 10 (iki mevsim)

// Zorluk anahtarları denge.js ZORLUK ile aynı. cagFark: oyuncu çağ sırasına göre rakibin çıkabileceği üst çağ farkı.
// saldiri: rakip saldırganlık çarpanı (R10 kullanacak; şimdilik yalnız veri).
export const RAKIP_ZORLUK = {
  kolay: { buyume: 0.8, cagFark: -1, saldiri: 0.6 },
  normal: { buyume: 1, cagFark: 0, saldiri: 1 },
  zor: { buyume: 1.3, cagFark: 1, saldiri: 1.3 },
  cokzor: { buyume: 1.6, cagFark: 1, saldiri: 1.6 },
};

// R10: rakip tehditleri (tehdit motoruna bağlı). Savaşta ordu her RAKIP_SAVAS_ARALIK günde bir (yuva boşsa; doluysa bekler).
// Güç = tehditGucu × kırp(rakip nüfus / oyuncu nüfus, RAKIP_GUC_ORAN) × RAKIP_ZORLUK.saldiri × (saldirgan ise ×1,15).
export const RAKIP_SAVAS_ARALIK = 6;
export const RAKIP_GUC_ORAN = [0.6, 1.8];
export const RAKIP_SALDIRGAN_GUC = 1.15;
export const RAKIP_YORGUNLUK_PUSKURTME = 2; // savaşta ardışık püskürtme → rakip 'gergin'e döner
export const RAKIP_TEHDIT_ILISKI = { puskurtme: 5, kismi: -3, yenilgi: -8, harac: 6 };
export const RAKIP_PUSKURTME_NUFUS = 0.1;   // püskürtmede rakip nüfusu −%10
// Tempo: rakip tehdidi yalnız tehdit gerginliği bu eşiğe ulaşmışsa doğar (yoksa bekler) — TEHDIT.md §9 aralık hedefi korunur.
export const RAKIP_GERGINLIK_MIN = 60;

// Kişiliğe göre mevsimlik ilişki kayması (her değişiklik [-100, 100] içine kırpılır).
export const RAKIP_ILISKI_KAYMA = { baris: 2, tuccar: 1, saldirgan: -3 };

// Öncelik sırasıyla niyet tablosu: mevsim başına rakip başına TEK rakipRng çekimi `u`; koşulu tutan ilk girdide
// u < sans × kişilik[carpan] ise niyet doğar. iliskiMin/Max: ilişki aralığı; gucOran: rakip guc ≥ oran × oyuncu nüfusu.
// metin içinde AD yer tutucusu rakip adıyla değiştirilir.
export const RAKIP_NIYETLER = [
  { tur: 'savas_ilan', iliskiMax: -60, kisilik: ['saldirgan'], gucOran: 1.2, sans: 0.5, carpan: 'saldiri', iliski: -15,
    metin: 'AD sana savaş ilan etmeye hazırlanıyor!', seviye: 'uyari' },
  { tur: 'akin', iliskiMax: -20, sans: 0.4, carpan: 'saldiri', iliski: -8,
    metin: 'AD sınırlarına akın düzenlemeyi düşünüyor.', seviye: 'uyari' },
  { tur: 'harac_talebi', iliskiMax: 10, gucOran: 1.5, sans: 0.4, carpan: 'saldiri', iliski: -5,
    metin: 'AD senden haraç istiyor.', seviye: 'uyari' },
  { tur: 'ittifak_teklifi', iliskiMin: 60, sans: 0.4, carpan: 'ticaret', iliski: 3,
    metin: 'AD ittifak öneriyor.', seviye: 'iyi' },
  { tur: 'ticaret_teklifi', iliskiMin: -20, sans: 0.5, carpan: 'ticaret', iliski: 2,
    metin: 'AD ticaret teklif ediyor.', seviye: 'bilgi' },
  { tur: 'hediye', iliskiMin: 20, sans: 0.3, carpan: 'ticaret', iliski: 4,
    metin: 'AD sana hediye göndermek istiyor.', seviye: 'iyi' },
];

// Takas/hediye/haraç miktarları: round((taban + cagSira × adim) × kişilik.ticaret). Kaynak çağ sırası indeksli.
export const RAKIP_TAKAS = {
  ver: ['deri', 'alet', 'kil', 'tas', 'alet'],
  iste: ['yiyecek', 'odun', 'odun', 'yiyecek', 'odun'],
  taban: 10, adim: 5,
};

// ---------- G5: oyuncunun komşuya seferi (src/core/sefer.js okur) ----------
export const SEFER_SURE = 3;            // gönderimden dönüşe gün
export const SEFER_BEKLEME = 20;        // aynı rakibe yeni sefer için bekleme (gün, rakip başına)
export const SEFER_MIN_ASKER = 2;       // asker + şövalye toplamı en az
export const SEFER_BINALAR = ['kisla', 'kale']; // işçileri sefere giden binalar (isciTuru asker / sovalye)
export const SEFER_GUC = { asker: 7, sovalye: 12 }; // kişi başı saldırı katsayısı
export const SEFER_CAG_CARPAN = 0.5;    // × (1 + cagSira × 0,5)
export const SEFER_BULUS_CARPAN = 1.05; // aşağıdaki buluşların her biri için ×1,05
export const SEFER_BULUSLAR = ['mizrak_ucu', 'tunc_dokum', 'demir_isleme', 'muhendislik'];
export const SEFER_SAVUNMA_TABAN = 5;   // rakip savunması = guc × RAKIP_ZORLUK.saldiri + taban
export const SEFER_YIPRANMA = { adim: 0.1, alt: 0.6 }; // savaşta × max(alt, 1 − adim × savasPuskurtme)
export const SEFER_SANS_US = 2;         // şans = S^us / (S^us + D^us), kırpılır
export const SEFER_SANS_ARALIK = [0.05, 0.95];
export const SEFER_GANIMET_ORAN = 2;    // toplam ganimet = rakip guc × 2 …
export const SEFER_GANIMET_TAVAN = 60;  // … en çok 60 (depo tavanını aşmaz)
export const SEFER_GANIMET_PAY = { yiyecek: 0.4, sikke: 0.3, metal: 0.3 };
export const SEFER_NUFUS_KAYIP = 0.1;   // zaferde rakip nüfusu −%10
export const SEFER_ILISKI = { gonder: -10, zafer: -25, yenilgi: -15, ittifakBoz: -30 };
export const SEFER_GUCLU_ZAFER = 2;     // saldırı ≥ 2 × savunma → güçlü zafer (haraca bağlanır)
export const SEFER_ARDISIK_ZAFER = 2;   // ya da art arda 2 zafer
export const SEFER_KARSI_SAVAS = 0.5;   // yenilgide (saldırgan ya da ilişki ≤ −50) rakibin savaş ilanı olasılığı
export const SEFER_KARSI_ILISKI = -50;
// Haraçlı rakip: her HARAC_ARALIK günde max(taban, round(guc / bolen)) sikke öder (tavanlı); ödeme başına ilişki −2.
export const HARAC_ARALIK = 10;
export const HARAC_MIKTAR = { kaynak: 'sikke', taban: 2, bolen: 4, tavan: 15 };
export const HARAC_ILISKI = -2;
export const HARAC_ISYAN = { taban: 0.08, adim: 0.04, iliski: -20 }; // şans = taban + önceki ödeme sayısı × adim
