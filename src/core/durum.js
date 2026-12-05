// Durum nesnesi şeması (TASARIM §10) = kayıt biçimi = alan beyaz listesi. Saf; DOM/Three.js bilmez.
// Şemadaki her alan için tür denetimi yapılır; bilinmeyen alan atılır, eksik/bozuk alan varsayılanla doldurulur (`suz`).
import { CAGLAR } from '../data/caglar.js';
import { KAYNAKLAR } from '../data/kaynaklar.js';
import { BINALAR } from '../data/binalar.js';
import { BULUSLAR } from '../data/buluslar.js';
import { OLAYLAR } from '../data/olaylar.js';
import { EYLEMLER } from '../data/eylemler.js';
import { KAROLAR } from '../data/karolar.js';
import { VERGI, ZORLUK, ISDAGIT_ONCELIKLER, YENILGI_NEDENLERI } from '../data/denge.js';
import { TEHDITLER, TEHDIT_KAYNAKLARI, TEHDIT_TAVIRLARI, TEHDIT_SONUCLARI, TEHDIT_EVRELERI } from '../data/tehditler.js';
import { kesifGecerli } from '../world/kesif.js';
import { RAKIP_IDLERI, RAKIP_KISILIKLERI, RAKIP_DURUMLARI, RAKIP_NIYET_TURLERI, RAKIP_ILISKI_SINIR } from '../data/rakipler.js';

// Sürüm 2 (aşama 3): harita = { tohum, boyut, kesif, degisim } (zemin yeniden üretilir); sürüm 1 göçü save/kayit.js'de.
// Sürüm 3 (tehdit MVP): zorluk + tehdit (docs/TEHDIT.md §8.2); göç GOCLER[2].
// Sürüm 4 (R07a): rakipler + rakipRng; göç GOCLER[3].
// Sürüm 6 (R12b): yenilgi; göç GOCLER[5].
// Sürüm 7: istatistik.enYuksekNufus + tehdit.sonAkin; göç GOCLER[6].
// Sürüm 8 (G5): sefer + rakip sefer/haraç alanları + 'haracli' durumu; göç GOCLER[7].
export const DURUM_SURUM = 8;

const idler = (t) => t.map((x) => x.id);
const KAROKOD = new Set(KAROLAR.map((k) => k.kod));

// Şema dili: 'sayi' | 'metin' | 'mantik' | 'sozluk' (herhangi JSON nesnesi) |
//   { tur:'metin', izinli?, kontrol? } | { tur:'sayi', bos? } (bos: null olabilir) |
//   { tur:'sozlukSayi', anahtarlar? } | { tur:'sozlukMantik', anahtarlar? } | { tur:'metinDizi', izinli? } |
//   { tur:'sozlukMetin', anahtar?(k → bool), izinli? } |
//   { tur:'nesne', alanlar, bos?, varsayilan? } | { tur:'dizi', oge }
const S = {
  sayi: (o = {}) => ({ tur: 'sayi', ...o }),
  metin: (o = {}) => ({ tur: 'metin', ...o }),
  nesne: (alanlar, o = {}) => ({ tur: 'nesne', alanlar, ...o }),
  dizi: (oge) => ({ tur: 'dizi', oge }),
};

export const DURUM_SEMASI = S.nesne({
  surum: S.sayi(),
  tohum: S.sayi(),
  rng: S.sayi(),
  tur: S.sayi(),
  cag: S.metin({ izinli: idler(CAGLAR) }),
  cagBaslangicTuru: S.sayi(),
  kaynaklar: { tur: 'sozlukSayi', anahtarlar: idler(KAYNAKLAR) },
  bilgiHavuz: S.sayi(),
  arastirma: S.nesne({ id: S.metin({ izinli: idler(BULUSLAR) }), ilerleme: S.sayi() }, { bos: true }),
  buluslar: { tur: 'metinDizi', izinli: idler(BULUSLAR) },
  nufus: S.sayi(),
  // Halk defteri (çocuklar; kayıt sürümü DEĞİŞMEZ — eksikse yeniOyun'un başlangıç defteri gelir, kayıtsız kişiler yetişkin sayılır).
  halk: S.dizi(S.nesne({ id: S.sayi(), dogum: S.sayi() })),
  halkSayac: S.sayi(),
  atama: { tur: 'sozlukSayi' },
  huzur: S.sayi(),
  acTur: S.sayi(),
  kayiplar: S.dizi(S.nesne({ tur: S.sayi(), adet: S.sayi() })),
  // secim: seçili eylemin parametresi (Kervan Gönder: { ver, al }); aşama 2'de eklendi, eski kayıtta yoksa null.
  onder: S.nesne({ yorgunluk: S.sayi(), yaraliKalan: S.sayi(), eylem: S.metin({ izinli: idler(EYLEMLER), bos: true }),
    secim: { tur: 'sozluk', bos: true } }),
  binalar: S.dizi(S.nesne({
    uid: S.metin(), id: S.metin({ izinli: idler(BINALAR) }), x: S.sayi(), y: S.sayi(),
    seviye: S.sayi(), insaKalan: S.sayi(), hasarli: 'mantik',
  }, { varsayilan: { seviye: 1, insaKalan: 0, hasarli: false } })),
  insaatSirasi: { tur: 'metinDizi' },
  // Harita (aşama 3): yalnız alt-tohum, boyut, keşif bit kümesi (base64) ve kalıcı karo değişimleri saklanır.
  harita: S.nesne({
    tohum: S.sayi(),
    boyut: S.sayi(),
    kesif: S.metin(),
    degisim: { tur: 'sozlukMetin', anahtar: (k) => /^\d+$/.test(k), izinli: [...KAROKOD] },
  }, { kontrol: (h) => Number.isInteger(h.boyut) && h.boyut >= 8 && h.boyut <= 256 && Number.isInteger(h.tohum)
    && kesifGecerli(h.kesif, h.boyut) && Object.keys(h.degisim).every((k) => Number(k) < h.boyut * h.boyut) }),
  olay: S.nesne({
    aktif: S.nesne({ id: S.metin({ izinli: idler(OLAYLAR) }) }, { bos: true }),
    bekleme: { tur: 'sozlukSayi', anahtarlar: idler(OLAYLAR) },
    zincir: S.dizi(S.nesne({ olay: S.metin({ izinli: idler(OLAYLAR) }), tur: S.sayi() })),
    kurtarmaKullanildi: { tur: 'sozlukMantik', anahtarlar: idler(CAGLAR) },
  }),
  degistiriciler: S.dizi(S.nesne({ id: S.metin(), kalan: S.sayi({ bos: true }), etki: 'sozluk' })),
  kervanlar: S.dizi(S.nesne({ kaynak: S.metin({ izinli: idler(KAYNAKLAR) }), miktar: S.sayi(), tur: S.sayi() })),
  vergi: S.metin({ izinli: idler(VERGI) }),
  istatistik: 'sozluk',
  isDagitim: S.nesne({ oto: 'mantik', oncelik: S.metin({ izinli: ISDAGIT_ONCELIKLER }) }, { varsayilan: { oto: false, oncelik: 'dengeli' } }),
  // Sürüm 3: dış tehdit (TEHDIT.md §8.2).
  zorluk: S.metin({ izinli: Object.keys(ZORLUK) }),
  tehdit: S.nesne({
    gerginlik: S.sayi(), rng: S.sayi(), un: S.sayi(), haracSayac: S.sayi(),
    sonSonuc: S.metin({ izinli: TEHDIT_SONUCLARI, bos: true }), artArdaYenilgi: S.sayi(),
    aktif: S.nesne({
      id: S.metin({ izinli: idler(TEHDITLER) }), guc: S.sayi(), aralik: S.dizi('sayi'), kalan: S.sayi(),
      tavir: S.metin({ izinli: TEHDIT_TAVIRLARI }), bilinen: 'mantik', erteleme: S.sayi(), tahkimat: 'mantik',
      // Tüm çağlar dilimi (sürüm 3 içinde; eksikse varsayılan — göç gerekmez): kuşatma evresi/kararı, elçi, silah.
      evre: S.metin({ izinli: TEHDIT_EVRELERI }), karar: 'mantik', elciDenendi: 'mantik', silah: S.sayi(),
      // R10: rakip kaynaklı tehdit; isteğe bağlı (yoksa eklenmez → motor `a.rakipId ?? null` okur; göç yok).
      rakipId: S.metin({ izinli: RAKIP_IDLERI, bos: true, istege: true }),
    }, { bos: true, varsayilan: { tavir: 'savun', bilinen: false, erteleme: 0, tahkimat: false, evre: 'uyari', karar: false,
      elciDenendi: false, silah: 0 },
      kontrol: (a) => a.aralik.length === 2 }),
    bekleme: { tur: 'sozlukSayi', anahtarlar: idler(TEHDITLER) },
    iliski: { tur: 'sozlukSayi', anahtarlar: TEHDIT_KAYNAKLARI },
    nefesKalan: S.sayi(),
    sonAkin: S.sayi(), // rakip akınlarının son doğduğu tur (akın aralığı); eski kayıtta yoksa varsayılan 0
    gecmis: S.dizi(S.nesne({ tur: S.sayi(), id: S.metin({ izinli: idler(TEHDITLER) }), guc: S.sayi(), savunma: S.sayi(),
      sonuc: S.metin({ izinli: TEHDIT_SONUCLARI }), rakipId: S.metin({ izinli: RAKIP_IDLERI, bos: true, istege: true }) })),
  }),
  // Sürüm 4: rakip uygarlıklar (src/data/rakipler.js). Sayılar `sinir` ile kırpılır; merkez tamsayı, harita içinde
  // (üst sınır kökte, rakipSuz). Bozuk rakip kaydı atılır.
  rakipler: S.dizi(S.nesne({
    id: S.metin({ izinli: RAKIP_IDLERI }), ad: S.metin(), kisilik: S.metin({ izinli: Object.keys(RAKIP_KISILIKLERI) }),
    cag: S.metin({ izinli: idler(CAGLAR) }),
    merkez: S.nesne({ x: S.sayi(), y: S.sayi() },
      { kontrol: (m) => Number.isInteger(m.x) && Number.isInteger(m.y) && m.x >= 0 && m.y >= 0 }),
    toprak: S.sayi({ sinir: [0, Infinity] }), nufus: S.sayi({ sinir: [0, Infinity] }), guc: S.sayi({ sinir: [0, Infinity] }),
    iliski: S.sayi({ sinir: [-RAKIP_ILISKI_SINIR, RAKIP_ILISKI_SINIR] }),
    durum: S.metin({ izinli: RAKIP_DURUMLARI }), niyet: S.nesne({ tur: S.metin({ izinli: RAKIP_NIYET_TURLERI }), dogus: S.sayi(), bitis: S.sayi(), ver: S.nesne({ kaynak: S.metin({ izinli: idler(KAYNAKLAR) }), miktar: S.sayi() }, { bos: true }), iste: S.nesne({ kaynak: S.metin({ izinli: idler(KAYNAKLAR) }), miktar: S.sayi() }, { bos: true }) }, { bos: true, varsayilan: { ver: null, iste: null } }),
    kesfedildi: 'mantik',
    // R10 (eksikse varsayılan; göç yok): savaşta ardışık püskürtme, son ordudan beri geçen gün.
    savasPuskurtme: S.sayi({ sinir: [0, Infinity], istege: true }), savasSayac: S.sayi({ sinir: [0, Infinity], istege: true }),
    // Sürüm 8 (G5, isteğe bağlı): sefer bekleme bitiş günü, art arda sefer zaferi, haraç ödeme sayacı / son ödeme günü.
    seferBekleme: S.sayi({ sinir: [0, Infinity], istege: true }), artArdaZafer: S.sayi({ sinir: [0, Infinity], istege: true }),
    haracOdeme: S.sayi({ sinir: [0, Infinity], istege: true }), haracSon: S.sayi({ sinir: [0, Infinity], istege: true }),
  }, { varsayilan: { toprak: 2, iliski: 0, durum: 'baris', niyet: null, kesfedildi: false } })),
  rakipRng: S.sayi(),
  // Sürüm 8 (G5): yoldaki sefer (yoksa null). Değerler gönderimde dondurulur.
  sefer: S.nesne({
    rakipId: S.metin({ izinli: RAKIP_IDLERI }), donus: S.sayi(), asker: S.sayi({ sinir: [0, Infinity] }),
    sovalye: S.sayi({ sinir: [0, Infinity] }), saldiri: S.sayi({ sinir: [0, Infinity] }), savunma: S.sayi({ sinir: [0, Infinity] }),
    sans: S.sayi({ sinir: [0, 1] }),
  }, { bos: true }),
  // Sürüm 6 (R12b): yenilgi sayaçları/sonucu (eksikse varsayılan).
  yenilgi: S.nesne({ nufusSayac: S.sayi(), huzurSayac: S.sayi(), bitti: 'mantik',
    neden: S.metin({ izinli: YENILGI_NEDENLERI, bos: true }), tur: S.sayi({ bos: true }) },
  { varsayilan: { nufusSayac: 0, huzurSayac: 0, bitti: false, neden: null, tur: null } }),
});

// Kök süzgeç sonrası: harita dışı merkezli ya da yinelenen kimlikli rakip atılır (geri kalan durum korunur).
function rakipSuz(d) {
  if (!d || !Array.isArray(d.rakipler) || !d.harita) return d;
  const n = d.harita.boyut;
  const gorulen = new Set();
  d.rakipler = d.rakipler.filter((r) => {
    if (r.merkez.x >= n || r.merkez.y >= n || gorulen.has(r.id)) return false;
    gorulen.add(r.id);
    return true;
  });
  return d;
}

const YOK = Symbol('yok');
const duzNesne = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const kopya = (x) => JSON.parse(JSON.stringify(x));

// Değeri şemaya göre süzer. Geçersizse `varsayilan` döner (varsayilan da yoksa YOK → üst düzey atar).
function suzDeger(deger, sema, varsayilan) {
  const v = varsayilan === undefined ? YOK : varsayilan;
  const tur = typeof sema === 'string' ? sema : sema.tur;
  if (deger === null && sema.bos) return null;
  if (deger === undefined) return v;
  switch (tur) {
    case 'sayi':
      if (typeof deger !== 'number' || !Number.isFinite(deger)) return v;
      return sema.sinir ? Math.min(sema.sinir[1], Math.max(sema.sinir[0], deger)) : deger;
    case 'mantik':
      return typeof deger === 'boolean' ? deger : v;
    case 'metin':
      if (typeof deger !== 'string') return v;
      if (sema.izinli && !sema.izinli.includes(deger)) return v;
      if (sema.kontrol && !sema.kontrol(deger)) return v;
      return deger;
    case 'sozluk':
      return duzNesne(deger) ? kopya(deger) : v;
    case 'sozlukSayi':
    case 'sozlukMantik': {
      if (!duzNesne(deger)) return v;
      const tip = tur === 'sozlukSayi' ? 'number' : 'boolean';
      const sonuc = {};
      for (const [k, x] of Object.entries(deger)) {
        if (sema.anahtarlar && !sema.anahtarlar.includes(k)) continue;
        if (typeof x === tip && (tip !== 'number' || Number.isFinite(x))) sonuc[k] = x;
      }
      return sonuc;
    }
    case 'sozlukMetin': {
      if (!duzNesne(deger)) return v;
      const sonuc = {};
      for (const [k, x] of Object.entries(deger)) {
        if (sema.anahtar && !sema.anahtar(k)) continue;
        if (typeof x === 'string' && (!sema.izinli || sema.izinli.includes(x))) sonuc[k] = x;
      }
      return sonuc;
    }
    case 'metinDizi':
      if (!Array.isArray(deger)) return v;
      return deger.filter((x) => typeof x === 'string' && (!sema.izinli || sema.izinli.includes(x)));
    case 'dizi':
      if (!Array.isArray(deger)) return v;
      return deger.map((x) => suzDeger(x, sema.oge, undefined)).filter((x) => x !== YOK);
    case 'nesne': {
      if (!duzNesne(deger)) return v;
      const sonuc = {};
      for (const [alan, alt] of Object.entries(sema.alanlar)) {
        const vars = duzNesne(varsayilan) ? varsayilan[alan] : sema.varsayilan?.[alan];
        if (alt.istege && deger[alan] === undefined) continue; // isteğe bağlı alan yoksa eklenmez (R10)
        const x = suzDeger(deger[alan], alt, vars);
        if (x === YOK) return v; // zorunlu alan eksik/bozuk → nesne geçersiz
        sonuc[alan] = x;
      }
      if (sema.kontrol && !sema.kontrol(sonuc)) return v;
      return sonuc;
    }
    default:
      throw new Error(`Bilinmeyen şema türü: ${tur}`);
  }
}

// Ham nesneyi beyaz listeye göre süzer; eksik alanlar `varsayilan` (yeniOyun çıktısı) ile doldurulur.
export function suz(ham, varsayilan) {
  const sonuc = suzDeger(ham, DURUM_SEMASI, varsayilan);
  return rakipSuz(kopya(sonuc === YOK ? varsayilan : sonuc));
}

export const DURUM_ALANLARI = Object.keys(DURUM_SEMASI.alanlar);
