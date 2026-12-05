// Oyuncu komutları (TASARIM §1.1). Hepsi saf: (durum, ...) → { durum, hata? }. Geçersiz komut durumu değiştirmez,
// Türkçe `hata` döner. Bekleyen olay varken olayCoz dışındaki komutlar kilitlidir.
import { VERGI } from '../data/denge.js';
import {
  BINA, KAYNAK, kopya, kaynakAcik, calisanBinalar, etkinDegistiriciler, kaynakUygula,
  olayKilitli, OLAY_KILIDI, hataDon, BULUS, depoTavani,
} from './yardimci.js';

export { isAta } from './nufus.js';
export { isDagit, isDagitimAyarla } from './isdagit.js';
export { insaEt, insaEtCok, yukselt, evrimYap, evrimCok, onar, yik, tasi, ormanTemizle, yolYap, yolKaldir } from './insa.js';
export { tehditTavir, tehditTavirSec, haracOde, tahkimatYap, bekciAta, zorlukAyarla, silahDagit, kusatmaKarar } from './tehdit.js';
export { arastirmaSec } from './arastirma.js';
export { onderEylemiSec } from './eylem.js';
export { olayCoz } from './olay.js';
export { cagAtla } from './cag.js';
export { mevsimSonunaIlerlet } from './tur.js';

export const vergiAcik = (d) => d.buluslar.some((id) => BULUS[id].acar.ozellikler.includes('vergi'));

export function vergiAyarla(durum, duzey) {
  if (olayKilitli(durum)) return hataDon(durum, OLAY_KILIDI);
  if (!vergiAcik(durum)) return hataDon(durum, 'Vergi için önce "Para" buluşu gerekir.');
  if (!VERGI.some((v) => v.id === duzey)) return hataDon(durum, 'Geçersiz vergi düzeyi.');
  if (durum.vergi === duzey) return hataDon(durum, 'Vergi zaten bu düzeyde.');
  return { durum: { ...kopya(durum), vergi: duzey } };
}

// Takas oranı: çalışan takas binalarından en iyisi (Pazar 3 → 2, Liman 4 → 3). Tur başı sınır Pazar'dan.
// TODO(tasarim): Liman tek başına takas açar mı belirsiz → açar, tur başı sınır yoksa sınırsız varsayıldı.
export function takasKosullari(d) {
  const binalar = calisanBinalar(d).filter((b) => BINA[b.id].takas);
  if (!binalar.length) return null;
  const oranlar = binalar.map((b) => BINA[b.id].takas);
  const enIyi = oranlar.reduce((a, o) => (o.al / o.ver > a.al / a.ver ? o : a));
  const sinirlar = oranlar.map((o) => o.turBasinaMax).filter((x) => x !== undefined);
  return { ver: enIyi.ver, al: enIyi.al, turBasinaMax: sinirlar.length ? Math.max(...sinirlar) : Infinity };
}

const ticaretKapali = (d) => etkinDegistiriciler(d).some((m) => m.etki?.ticaretKapali);

// Ortak takas kuralları: takasYap ve takasOnizleme aynı sırayla denetler (ileti metinleri tek yerde).
// Dönüş: { k (takasKosullari), verilen (bu tur), hata } — hata takasYap'ın vereceği Türkçe ileti ya da null.
function takasDenetle(durum, ver, al, miktar) {
  const k = takasKosullari(durum);
  const st = durum.istatistik?.takas;
  const verilen = st && st.tur === durum.tur ? st.verilen : 0;
  const sonuc = (hata) => ({ k, verilen, hata });
  if (olayKilitli(durum)) return sonuc(OLAY_KILIDI);
  if (!k) return sonuc('Takas için Pazar Yeri gerekir.');
  if (ticaretKapali(durum)) return sonuc('Ticaret şu an kapalı.');
  if (!kaynakAcik(durum, ver) || !kaynakAcik(durum, al) || ver === al) return sonuc('Geçersiz takas kaynağı.');
  if (!Number.isInteger(miktar) || miktar <= 0) return sonuc('Takas miktarı geçersiz.');
  if ((durum.kaynaklar[ver] || 0) < miktar) return sonuc(`Yeterli ${KAYNAK[ver].ad} yok.`);
  if (verilen + miktar > k.turBasinaMax) return sonuc(`Bu tur en çok ${k.turBasinaMax - verilen} birim daha verilebilir.`);
  if (Math.floor((miktar * k.al) / k.ver) <= 0) return sonuc(`En az ${k.ver} birim vermelisin.`);
  return sonuc(null);
}

// Komut: `miktar` birim `ver` kaynağı verip floor(miktar × al / ver) birim `al` kaynağı alır.
export function takasYap(durum, ver, al, miktar) {
  const { k, verilen, hata } = takasDenetle(durum, ver, al, miktar);
  if (hata) return hataDon(durum, hata);
  const alinan = Math.floor((miktar * k.al) / k.ver);
  const d = kopya(durum);
  kaynakUygula(d, { [ver]: -miktar });
  kaynakUygula(d, { [al]: alinan });
  d.istatistik = { ...d.istatistik, takas: { tur: d.tur, verilen: verilen + miktar } };
  return { durum: d, alinan };
}

// Takas önizlemesi (saf; arayüz için, durum değişmez). Kurallar takasYap ile ortak (takasDenetle).
// Dönüş: { kilit: null | Türkçe neden (hiç takas yapılamaz), oran: {ver, al} | null, kalan (bu tur verilebilecek; sınır yoksa Infinity),
//   turBasinaMax, enCok (stok, kalan ve 'al' depo boşluğuna göre, ver'in katı), alinan, tasan (depo tavanını aşıp boşa gidecek), hata }.
export function takasOnizleme(durum, ver, al, miktar) {
  const { k, verilen, hata } = takasDenetle(durum, ver, al, miktar);
  const kalan = k ? Math.max(0, k.turBasinaMax - verilen) : 0;
  let kilit = null;
  if (olayKilitli(durum)) kilit = OLAY_KILIDI;
  else if (!k) kilit = 'Pazar Yeri yok — takas için Pazar Yeri kur.';
  else if (ticaretKapali(durum)) kilit = 'Ticaret şu an kapalı (kuşatma).';
  else if (kalan < k.ver) kilit = 'Bu tur takas sınırı doldu.';
  const gecerli = kaynakAcik(durum, ver) && kaynakAcik(durum, al) && ver !== al;
  // kaynakUygula ile aynı kırpma: eklenen = min(alinan, max(0, tavan − stok)).
  const bosluk = gecerli ? Math.max(0, depoTavani(durum, al) - (durum.kaynaklar[al] || 0)) : 0;
  let enCok = 0;
  if (!kilit && gecerli) {
    const depoSiniri = Math.floor(bosluk / k.al + 1e-9) * k.ver; // bundan fazlası depoya sığmaz
    const ust = Math.min(Math.floor((durum.kaynaklar[ver] || 0) + 1e-9), kalan, depoSiniri);
    enCok = Math.max(0, Math.floor(ust / k.ver) * k.ver);
  }
  const alinan = k && gecerli && Number.isInteger(miktar) && miktar > 0 ? Math.floor((miktar * k.al) / k.ver) : 0;
  const tasan = Math.max(0, Math.ceil(alinan - bosluk - 1e-9));
  return { kilit, oran: k ? { ver: k.ver, al: k.al } : null, kalan, turBasinaMax: k ? k.turBasinaMax : 0, enCok, alinan, tasan, hata };
}
