// G5: oyuncunun komşu/rakip köye seferi. Saf; DOM/Three.js bilmez, girdiyi değiştirmez. Tablolar src/data/rakipler.js.
// Akış: seferOnizleme (okuma) → seferDuzenle (komut; d.sefer, değerler gönderimde dondurulur) → adimSefer ('o3' tur adımı;
// dönüş gününde sonuç d.rakipRng'den TEK çekişle). Sefer yokken ve haraç günü yokken rng ÇEKİLMEZ (botlar/eski testler aynı kalır).
// Haraçlı rakip ('haracli' = rakip oyuncuya öder) ödemesi ve isyanı da bu adımda.
import {
  BINA, kopya, bildir, hataDon, kaynakUygula, calisanBinalar, kuruluSayisi, etkinAtama, olayKilitli, OLAY_KILIDI, KAYNAK,
} from './yardimci.js';
import { rngSonraki } from './rng.js';
import { CAGLAR } from '../data/caglar.js';
import { VARSAYILAN_ZORLUK } from '../data/denge.js';
import {
  RAKIP_ZORLUK, RAKIP_YORGUNLUK_PUSKURTME,
  SEFER_SURE, SEFER_BEKLEME, SEFER_MIN_ASKER, SEFER_BINALAR, SEFER_GUC, SEFER_CAG_CARPAN, SEFER_BULUS_CARPAN, SEFER_BULUSLAR,
  SEFER_SAVUNMA_TABAN, SEFER_YIPRANMA, SEFER_SANS_US, SEFER_SANS_ARALIK, SEFER_GANIMET_ORAN, SEFER_GANIMET_TAVAN,
  SEFER_GANIMET_PAY, SEFER_NUFUS_KAYIP, SEFER_ILISKI, SEFER_GUCLU_ZAFER, SEFER_ARDISIK_ZAFER, SEFER_KARSI_SAVAS,
  SEFER_KARSI_ILISKI, HARAC_ARALIK, HARAC_MIKTAR, HARAC_ILISKI, HARAC_ISYAN,
} from '../data/rakipler.js';
import { iliskiKirp, durumuIliskiyeGoreAyarla, rakipGuc } from './rakip.js';
import { kayipUygula, kayipHakki } from './nufus.js';

const CAG_SIRA = Object.fromEntries(CAGLAR.map((c) => [c.id, c.sira]));
const yuvarla1 = (x) => Math.round(x * 10) / 10;
const sovalyeMi = (b) => BINA[b.id].isciTuru === 'sovalye';

// Sefer süresince işçileri seferde olan bina mı? (savunma, isAta, otomatik dağıtım okur)
export const seferdeBinaMi = (d, b) => !!d?.sefer && !!b && SEFER_BINALAR.includes(b.id);
export const SEFER_ATAMA_KILIDI = 'Askerler seferde.';

// Çalışan kışla/kale binalarına fiilen atanmış kişiler.
export function seferBirlikleri(d) {
  const etkin = etkinAtama(d);
  let asker = 0, sovalye = 0;
  for (const b of calisanBinalar(d)) {
    if (!SEFER_BINALAR.includes(b.id)) continue;
    if (sovalyeMi(b)) sovalye += etkin[b.uid] || 0;
    else asker += etkin[b.uid] || 0;
  }
  return { asker, sovalye };
}

export function seferBulusCarpani(d) {
  return SEFER_BULUSLAR.reduce((c, id) => (d.buluslar?.includes(id) ? c * SEFER_BULUS_CARPAN : c), 1);
}

// Saldırı = (asker × k1 + şövalye × k2) × (1 + cagSira × 0,5) × buluş çarpanı. `birlik` verilmezse atanmış işçilerden.
export function seferGucu(d, birlik = seferBirlikleri(d)) {
  const sira = CAG_SIRA[d.cag] ?? 0;
  const ham = birlik.asker * SEFER_GUC.asker + birlik.sovalye * SEFER_GUC.sovalye;
  return yuvarla1(ham * (1 + sira * SEFER_CAG_CARPAN) * seferBulusCarpani(d));
}

// Rakip savunması = guc × zorluk saldırı çarpanı + taban; savaştaysa püskürtülen ordu sayısıyla yıpranır.
export function rakipSavunmasi(d, r) {
  const z = RAKIP_ZORLUK[d.zorluk] || RAKIP_ZORLUK[VARSAYILAN_ZORLUK];
  let s = (r.guc || 0) * z.saldiri + SEFER_SAVUNMA_TABAN;
  if (r.durum === 'savas') s *= Math.max(SEFER_YIPRANMA.alt, 1 - SEFER_YIPRANMA.adim * (r.savasPuskurtme || 0));
  return yuvarla1(s);
}

export function seferSansi(saldiri, savunma) {
  const s = saldiri ** SEFER_SANS_US, d = savunma ** SEFER_SANS_US;
  const ham = s + d > 0 ? s / (s + d) : 0;
  return Math.round(Math.min(SEFER_SANS_ARALIK[1], Math.max(SEFER_SANS_ARALIK[0], ham)) * 100) / 100;
}

// Ganimet: toplam = min(tavan, round(guc × oran)), paylara bölünür (kalan ilk kaynağa). Depo tavanı uygulamada.
export function seferGanimeti(guc) {
  const toplam = Math.min(SEFER_GANIMET_TAVAN, Math.round((guc || 0) * SEFER_GANIMET_ORAN));
  const g = {};
  let dagitilan = 0;
  for (const [k, p] of Object.entries(SEFER_GANIMET_PAY)) { g[k] = Math.floor(toplam * p); dagitilan += g[k]; }
  const ilk = Object.keys(SEFER_GANIMET_PAY)[0];
  g[ilk] += toplam - dagitilan;
  return g;
}

const kayipSayilari = (b) => ({ asker: Math.ceil(b.asker / 2), sovalye: Math.ceil(b.sovalye / 2) });

function kilitNedeni(d, r, birlik) {
  if (!r) return 'Böyle bir komşu yok.';
  if (!r.kesfedildi) return 'Rakip keşfedilmedi.';
  if (olayKilitli(d)) return OLAY_KILIDI;
  if (d.sefer) return d.sefer.rakipId === r.id ? 'Sefer zaten yolda.' : 'Başka bir sefer yolda.';
  if (r.durum === 'haracli') return 'Zaten haraç ödüyor.';
  if ((r.seferBekleme || 0) > d.tur) return `Bekleme: ${r.seferBekleme - d.tur} gün.`;
  if (!SEFER_BINALAR.some((id) => kuruluSayisi(d, id) > 0)) return 'Kışla gerekli (Antik Çağ).';
  const n = birlik.asker + birlik.sovalye;
  if (n === 0) return 'Kışlada asker yok — işçi ata.';
  if (n < SEFER_MIN_ASKER) return `En az ${SEFER_MIN_ASKER} asker gerekli.`;
  return null;
}

// Okuma: { olur, neden, saldiri, savunma, sans, ganimet, kayipKazanirsa, kayipKaybedersen, sure, ittifakBozulur, asker, sovalye }.
export function seferOnizleme(d, rakipId) {
  const r = (d.rakipler || []).find((x) => x && x.id === rakipId) || null;
  const birlik = seferBirlikleri(d);
  const neden = kilitNedeni(d, r, birlik);
  const saldiri = seferGucu(d, birlik);
  const savunma = r ? rakipSavunmasi(d, r) : 0;
  const k = kayipSayilari(birlik);
  return {
    olur: !neden, neden, saldiri, savunma, sans: seferSansi(saldiri, savunma), ganimet: seferGanimeti(r?.guc || 0),
    kayipKazanirsa: [0, Math.min(1, birlik.asker + birlik.sovalye)], kayipKaybedersen: k.asker + k.sovalye,
    sure: SEFER_SURE, ittifakBozulur: r?.durum === 'ittifak', asker: birlik.asker, sovalye: birlik.sovalye,
  };
}

// Komut: sefer düzenle → { durum, hata?, bildirimler }. İttifaktaki rakibe { ittifakBoz: true } olmadan gönderilmez.
export function seferDuzenle(durum, rakipId, { ittifakBoz } = {}) {
  const o = seferOnizleme(durum, rakipId);
  if (!o.olur) return { ...hataDon(durum, o.neden), bildirimler: [] };
  if (o.ittifakBozulur && ittifakBoz !== true) return { ...hataDon(durum, 'İttifak bozulur — onay gerekli'), bildirimler: [] };
  const d = kopya(durum);
  const bildirimler = [];
  const i = d.rakipler.findIndex((x) => x && x.id === rakipId);
  const r = { ...d.rakipler[i] };
  if (o.ittifakBozulur) {
    r.durum = 'gergin';
    r.iliski = iliskiKirp((r.iliski || 0) + SEFER_ILISKI.ittifakBoz);
    bildir(bildirimler, 'sefer_ittifak', `${r.ad} ile ittifak bozuldu.`, 'uyari', { rakip: r.id });
  }
  if (r.durum !== 'savas') r.iliski = iliskiKirp((r.iliski || 0) + SEFER_ILISKI.gonder);
  if (!o.ittifakBozulur) durumuIliskiyeGoreAyarla(r);
  d.rakipler = d.rakipler.map((x, j) => (j === i ? r : x));
  d.sefer = { rakipId, donus: d.tur + SEFER_SURE, asker: o.asker, sovalye: o.sovalye, saldiri: o.saldiri, savunma: o.savunma, sans: o.sans };
  bildir(bildirimler, 'sefer_yola', `⚔ Sefer ${r.ad} üzerine yola çıktı (${SEFER_SURE} gün).`, 'bilgi', { rakip: r.id });
  return { durum: d, bildirimler };
}

// Kopya üstünde: kışla/kale atamalarından düşüp kayipUygula ile nüfustan çıkarır (kayıp kilidine tabi). Dönüş: kaybedilen.
function birlikKaybet(d, kayip, bildirimler) {
  const istenen = kayip.asker + kayip.sovalye;
  if (!(istenen > 0)) return 0;
  let kalan = Math.min(istenen, kayipHakki(d));
  const dus = (sovalye, n) => {
    for (const b of d.binalar) {
      if (n <= 0 || kalan <= 0) break;
      if (!SEFER_BINALAR.includes(b.id) || sovalyeMi(b) !== sovalye || !(d.atama[b.uid] > 0)) continue;
      const az = Math.min(n, kalan, d.atama[b.uid]);
      d.atama[b.uid] -= az;
      if (d.atama[b.uid] === 0) delete d.atama[b.uid];
      n -= az; kalan -= az;
    }
  };
  dus(false, kayip.asker);
  dus(true, kayip.sovalye);
  return kayipUygula(d, istenen, 'sefer', bildirimler);
}

const kaynakMetni = (g) => Object.entries(g).filter(([, m]) => m > 0)
  .map(([k, m]) => `${Math.round(m)} ${KAYNAK[k]?.simge ?? ''} ${KAYNAK[k]?.ad ?? k}`).join(', ');

function seferSonucu(d, u, bildirimler) {
  const s = d.sefer;
  d.sefer = null;
  const i = (d.rakipler || []).findIndex((x) => x && x.id === s.rakipId);
  if (i < 0) return;
  const r = { ...d.rakipler[i] };
  const kazandi = u < s.sans;
  if (kazandi) {
    const alinan = kaynakUygula(d, seferGanimeti(r.guc));
    const kayip = u >= s.sans / 2 ? 1 : 0; // dar zafer: 1 kayıp (önce asker)
    const olen = birlikKaybet(d, s.asker > 0 ? { asker: kayip, sovalye: 0 } : { asker: 0, sovalye: kayip }, bildirimler);
    r.nufus = Math.max(0, Math.round((r.nufus || 0) * (1 - SEFER_NUFUS_KAYIP)));
    r.guc = rakipGuc(r.nufus, CAG_SIRA[r.cag] ?? 0);
    r.iliski = iliskiKirp((r.iliski || 0) + SEFER_ILISKI.zafer);
    r.artArdaZafer = (r.artArdaZafer || 0) + 1;
    const guclu = s.saldiri >= SEFER_GUCLU_ZAFER * s.savunma;
    const ganimetMetin = kaynakMetni(alinan) || 'ganimet yok (depo dolu)';
    bildir(bildirimler, 'sefer_zafer', `⚔ ${r.ad} seferi zaferle döndü! Ganimet: ${ganimetMetin}${olen ? `; ${olen} asker düştü` : ''}.`,
      'iyi', { rakip: r.id, sonuc: 'zafer', ganimet: alinan, kayip: olen });
    if (guclu || r.artArdaZafer >= SEFER_ARDISIK_ZAFER) {
      r.durum = 'haracli';
      r.savasSayac = 0; r.savasPuskurtme = 0; r.haracOdeme = 0; r.haracSon = d.tur;
      if (r.niyet && ['akin', 'savas_ilan', 'harac_talebi'].includes(r.niyet.tur)) r.niyet = null;
      bildir(bildirimler, 'sefer_harac', `💰 ${r.ad} boyun eğdi; artık sana haraç ödeyecek.`, 'iyi', { rakip: r.id });
    } else if (r.durum === 'savas') {
      r.savasPuskurtme = (r.savasPuskurtme || 0) + 1;
      if (r.savasPuskurtme >= RAKIP_YORGUNLUK_PUSKURTME) {
        r.durum = 'gergin'; r.savasPuskurtme = 0; r.savasSayac = 0;
        bildir(bildirimler, 'rakip_yorgun', `${r.ad} savaştan yoruldu, barışa yanaşıyor.`, 'iyi', { rakip: r.id });
      }
    }
  } else {
    const k = kayipSayilari(s);
    const olen = birlikKaybet(d, k, bildirimler);
    r.iliski = iliskiKirp((r.iliski || 0) + SEFER_ILISKI.yenilgi);
    r.artArdaZafer = 0;
    bildir(bildirimler, 'sefer_yenilgi', `⚔ ${r.ad} seferi bozguna uğradı; ${olen ? `${olen} asker kaybedildi` : 'askerler kayıpsız geri çekildi'}.`, 'uyari',
      { rakip: r.id, sonuc: 'yenilgi', kayip: olen });
    // Karşı savaş: aynı çekişten türetilir (u ∈ [sans, 1) → v ∈ [0, 1)).
    const v = s.sans < 1 ? (u - s.sans) / (1 - s.sans) : 1;
    if (r.durum !== 'savas' && (r.kisilik === 'saldirgan' || r.iliski <= SEFER_KARSI_ILISKI) && v < SEFER_KARSI_SAVAS) {
      r.durum = 'savas'; r.savasSayac = 0; r.savasPuskurtme = 0;
      bildir(bildirimler, 'sefer_karsi_savas', `${r.ad} seferine karşılık sana savaş ilan etti!`, 'uyari', { rakip: r.id });
    }
  }
  durumuIliskiyeGoreAyarla(r);
  r.seferBekleme = d.tur + SEFER_BEKLEME;
  d.rakipler = d.rakipler.map((x, j) => (j === i ? r : x));
}

export const haracMiktari = (r) => Math.min(HARAC_MIKTAR.tavan, Math.max(HARAC_MIKTAR.taban, Math.round((r.guc || 0) / HARAC_MIKTAR.bolen)));
const haracGunu = (d, r) => r && r.durum === 'haracli' && d.tur - (r.haracSon || 0) >= HARAC_ARALIK;

// Tur adımı 'o3' (o2 Rakipler'den sonra).
export function adimSefer(durum, bildirimler = []) {
  const seferDonus = !!durum.sefer && durum.tur >= durum.sefer.donus;
  const harac = (durum.rakipler || []).some((r) => haracGunu(durum, r));
  if (!seferDonus && !harac) return durum;
  const d = kopya(durum);
  let rng = d.rakipRng;
  const cek = () => { const x = rngSonraki(rng); rng = x.rng; return x.deger; };
  if (seferDonus) seferSonucu(d, cek(), bildirimler);
  d.rakipler = (d.rakipler || []).map((onceki) => {
    if (!haracGunu(d, onceki)) return onceki;
    const r = { ...onceki };
    const odeme = r.haracOdeme || 0;
    if (cek() < HARAC_ISYAN.taban + odeme * HARAC_ISYAN.adim) {
      r.durum = 'savas'; r.savasSayac = 0; r.savasPuskurtme = 0; r.artArdaZafer = 0; r.haracOdeme = 0; r.haracSon = d.tur;
      r.iliski = iliskiKirp((r.iliski || 0) + HARAC_ISYAN.iliski);
      bildir(bildirimler, 'harac_isyan', `${r.ad} haraç ödemeyi kesti, isyan!`, 'uyari', { rakip: r.id });
      return r;
    }
    const alinan = kaynakUygula(d, { [HARAC_MIKTAR.kaynak]: haracMiktari(r) });
    r.haracOdeme = odeme + 1; r.haracSon = d.tur;
    r.iliski = iliskiKirp((r.iliski || 0) + HARAC_ILISKI);
    bildir(bildirimler, 'harac_odendi', `💰 ${r.ad} haraç ödedi: ${kaynakMetni(alinan) || 'depo dolu'}.`, 'iyi', { rakip: r.id });
    return r;
  });
  d.rakipRng = rng;
  return d;
}
