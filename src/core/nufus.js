// Nüfus (TASARIM §2.5, §7.3): açlık sayacı, kayıp kilidi, nüfus tabanı, göç, doğum; iş atama komutu. Saf.
//
// Ölüm sarmalı kuralları (§7.3): nüfus NUFUS_MIN'in altına inmez · her KAYIP_PENCERE turluk kayan pencerede en çok
// max(1, floor(nüfus × KAYIP_ORAN)) kişi kaybedilir (açlık + göç + hastalık + saldırı toplamı) · kemer sıkma tuketim/uretim'de ·
// doğum için huzur ≥ DOGUM_HUZUR_MIN (40).
import {
  NUFUS_MIN, KAYIP_PENCERE, KAYIP_ORAN, ACLIK_OLUM_TUR, GOC_HUZUR_ESIK, GOC_OLASILIK,
  DOGUM_HUZUR_MIN, DOGUM_YIYECEK_KISI, DOGUM_NUFUS_BOLEN, COCUK_SURE,
} from '../data/denge.js';
import {
  BINA, kopya, mevcutCag, sonTur, bildir, zar, atamaDuzelt, kisiEkle, halkCikar, calismaGucu, cocukSayisi, barinmaKapasitesi, binaBul,
  isciYuvasi, SERBEST, SERBEST_ONEK, olayKilitli, OLAY_KILIDI, hataDon, depoTavani,
} from './yardimci.js';
import { yenilgiAcik } from './yenilgi.js';
import { SEFER_BINALAR } from '../data/rakipler.js';

// Penceredeki kayıplar: tur > d.tur − KAYIP_PENCERE (bu tur dahil son 3 tur).
export function penceredekiKayip(d) {
  return d.kayiplar.filter((k) => k.tur > d.tur - KAYIP_PENCERE).reduce((a, k) => a + k.adet, 0);
}
export function kayipSiniri(d) {
  return Math.max(1, Math.floor(d.nufus * KAYIP_ORAN));
}
// Nüfus tabanı (R12b): yenilgi açık zorlukta 0 (şehir dağılabilir), Kolay'da NUFUS_MIN.
export const nufusTabani = (d) => (yenilgiAcik(d) ? 0 : NUFUS_MIN);
// Şu an kaybedilebilecek en çok kişi.
export function kayipHakki(d) {
  return Math.max(0, Math.min(kayipSiniri(d) - penceredekiKayip(d), d.nufus - nufusTabani(d)));
}

// Kopya üstünde: en çok `istenen` kişi kaybı uygular (kilit + taban). Dönüş: kaybedilen sayı.
export function kayipUygula(d, istenen, neden, bildirimler) {
  if (!(istenen > 0)) return 0;
  const n = Math.min(istenen, kayipHakki(d));
  if (n > 0) {
    d.nufus -= n;
    halkCikar(d, n);
    d.kayiplar = [...d.kayiplar.filter((k) => k.tur > d.tur - KAYIP_PENCERE), { tur: d.tur, adet: n }];
    atamaDuzelt(d);
    bildir(bildirimler, 'kayip', `${n} kişi kaybedildi (${neden}).`, 'uyari', { adet: n, neden });
  }
  if (n < istenen) {
    bildir(bildirimler, 'kayip_kilidi', `Kayıp kilidi ${istenen - n} kişiyi kurtardı (${neden}).`, 'bilgi');
  }
  return n;
}

// Adım i: açlık sayacı. acTur ≥ ACLIK_OLUM_TUR → 1 ölüm adayı (k adımında kilide tabi) ve acTur = 1.
export function adimAclik(durum, bildirimler = []) {
  const d = kopya(durum);
  const st = sonTur(d);
  if (st.aclik) {
    d.acTur += 1;
    if (d.acTur >= ACLIK_OLUM_TUR) {
      st.olumAdayi = (st.olumAdayi || 0) + 1;
      d.acTur = 1;
    }
  } else {
    d.acTur = 0;
  }
  return d;
}

// Doğum denetimi her `dogumAraligi` turda bir: (tur + 1) % aralık === 0 (4. gün, 8. gün, …).
// TODO(tasarim): aralık çağ başından değil oyun başından sayılır varsayıldı; kayıp penceresi kayan pencere varsayıldı.
export const dogumTuruMu = (d) => (d.tur + 1) % mevcutCag(d).dogumAraligi === 0;
export function dogumSartlari(d) {
  const bos = Math.max(0, barinmaKapasitesi(d) - d.nufus);
  const eksik = [];
  if (bos < 1) eksik.push('boş barınak yok');
  const gereken = d.nufus * DOGUM_YIYECEK_KISI;
  if ((d.kaynaklar.yiyecek || 0) < gereken) {
    const tavan = depoTavani(d, 'yiyecek');
    eksik.push(gereken > tavan ? `yiyecek ${gereken} gerekli ama depo tavanı ${Math.floor(tavan)} (depo/ambar ekle)` : `yiyecek < ${gereken}`);
  }
  if (d.huzur < DOGUM_HUZUR_MIN) eksik.push(`huzur < ${DOGUM_HUZUR_MIN}`);
  if (d.acTur !== 0) eksik.push('açlık sürüyor');
  return { uygun: eksik.length === 0, eksik, adet: Math.min(1 + Math.floor(d.nufus / DOGUM_NUFUS_BOLEN), bos) };
}

// Adım k: kayıp (açlık + göç) → doğum.
export function adimNufus(durum, bildirimler = []) {
  const d = kopya(durum);
  const st = sonTur(d);
  if (st.olumAdayi) kayipUygula(d, st.olumAdayi, 'açlık', bildirimler);
  if (d.huzur < GOC_HUZUR_ESIK && zar(d) < GOC_OLASILIK) kayipUygula(d, 1, 'huzursuzluk, göç', bildirimler);
  if (dogumTuruMu(d)) {
    const s = dogumSartlari(d);
    if (s.uygun && s.adet > 0) {
      kisiEkle(d, s.adet, true);
      bildir(bildirimler, 'dogum', `${s.adet} çocuk doğdu (${COCUK_SURE} tur çalışamaz).`, 'iyi', { adet: s.adet });
    }
  }
  return d;
}

// Komut: iş ata. `hedef` = bina uid'si ya da 'serbest:<iş>'; `adet` = o yuvadaki yeni kişi sayısı (ücretsiz, sınırsız değişiklik).
// İnşaattaki binaya önceden işçi atanabilir: bina b adımında tamamlandığı tur üretime başlar (§1.2 b); o zamana dek işçi bekler
// (işsiz sayılmaz).
export function isAta(durum, hedef, adet) {
  if (olayKilitli(durum)) return hataDon(durum, OLAY_KILIDI);
  if (!Number.isInteger(adet) || adet < 0) return hataDon(durum, 'Kişi sayısı geçersiz.');
  if (hedef.startsWith(SERBEST_ONEK)) {
    if (!SERBEST[hedef.slice(SERBEST_ONEK.length)]) return hataDon(durum, 'Böyle bir serbest iş yok.');
  } else {
    const b = binaBul(durum, hedef);
    if (!b) return hataDon(durum, 'Böyle bir bina yok.');
    const t = BINA[b.id];
    const yuva = isciYuvasi(b);
    if (yuva === 0) return hataDon(durum, `${t.ad} işçi almaz.`);
    if (durum.sefer && SEFER_BINALAR.includes(b.id)) return hataDon(durum, 'Askerler seferde.'); // G5
    if (adet > yuva) return hataDon(durum, `${t.ad} en çok ${yuva} işçi alır.`);
  }
  const toplam = Object.entries(durum.atama).reduce((a, [k, n]) => a + (k === hedef ? 0 : n), 0) + adet;
  if (toplam > calismaGucu(durum)) return hataDon(durum, `Yeterli çalışabilir kişi yok (${calismaGucu(durum)}; ${cocukSayisi(durum)} çocuk çalışamaz).`);
  const d = kopya(durum);
  if (adet === 0) delete d.atama[hedef];
  else d.atama[hedef] = adet;
  return { durum: d };
}
