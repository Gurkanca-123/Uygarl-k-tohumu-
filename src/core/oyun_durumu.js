// Simülasyon çekirdeği: sıra tabanlı (tur = gün). DOM/Three.js bilmez. Durum değişmez (immutable) güncellenir.
import { CAGLAR } from '../data/caglar.js';
import { BINALAR } from '../data/binalar.js';
import {
  BASLANGIC_KAYNAK, BASLANGIC_NUFUS, HUZUR_BASLANGIC, HARITA_BOYUT, YENI_KISI_ISI, YETISKIN_YAS, GORUS_BASLANGIC, ZORLUK, VARSAYILAN_ZORLUK,
} from '../data/denge.js';
import { tehditVarsayilan } from './tehdit.js';
import { yeniHarita, merkezKonumu } from '../world/harita.js';
import { bosKesif, kesifUygula } from '../world/kesif.js';
import { DURUM_SURUM } from './durum.js';
import { rngBaslat } from './rng.js';
import { rakipBaslangic } from '../data/rakipler.js';

export const VARSAYILAN_TOHUM = 1;

// §7.4 başlangıç: Kamp Ateşi (merkez 2×2, haritanın ortası) + 1 Çadır, 3 kişi Toplayıcı'da.
// Harita (aşama 3): oyun tohumundan türetilen alt-tohumla üretilir (durum.rng'ye dokunmaz); merkez çevresinde
// GORUS_BASLANGIC yarıçapı açık, gerisi sis.
// secenek.zorluk: ZORLUK anahtarı (varsayılan Normal; TEHDIT.md §6). Geçersizse Normal.
export function yeniOyun(tohum = VARSAYILAN_TOHUM, { zorluk = VARSAYILAN_ZORLUK } = {}) {
  if (!ZORLUK[zorluk]) zorluk = VARSAYILAN_ZORLUK;
  const { baslangic } = ZORLUK[zorluk];
  const ilkCag = CAGLAR[0];
  const merkez = BINALAR.find((b) => b.id === ilkCag.merkez);
  const { x: mx, y: my } = merkezKonumu(HARITA_BOYUT);
  const harita = yeniHarita(tohum, HARITA_BOYUT, bosKesif(HARITA_BOYUT));
  // Rakipler kendi alt-tohumuyla (rakip:<tohum>); d.rng dizisi değişmez.
  const rakip = rakipBaslangic(tohum, harita, ilkCag.id);
  const d = {
    surum: DURUM_SURUM,
    tohum,
    rng: rngBaslat(tohum),
    tur: 0,
    cag: ilkCag.id,
    cagBaslangicTuru: 0,
    kaynaklar: Object.fromEntries(Object.entries(BASLANGIC_KAYNAK).map(([k, v]) => [k, Math.round(v * baslangic)])),
    bilgiHavuz: 0,
    arastirma: null,
    buluslar: [],
    nufus: BASLANGIC_NUFUS,
    halk: Array.from({ length: BASLANGIC_NUFUS }, (_, i) => ({ id: i + 1, dogum: -YETISKIN_YAS })),
    halkSayac: BASLANGIC_NUFUS,
    atama: { [`serbest:${YENI_KISI_ISI}`]: BASLANGIC_NUFUS },
    huzur: HUZUR_BASLANGIC,
    acTur: 0,
    kayiplar: [],
    onder: { yorgunluk: 0, yaraliKalan: 0, eylem: null, secim: null },
    binalar: [
      { uid: 'b1', id: merkez.id, x: mx, y: my, seviye: 1, insaKalan: 0, hasarli: false },
      { uid: 'b2', id: ilkCag.konut, x: mx + merkez.boyut[0], y: my, seviye: 1, insaKalan: 0, hasarli: false },
    ],
    insaatSirasi: [],
    harita,
    olay: { aktif: null, bekleme: {}, zincir: [], kurtarmaKullanildi: {} },
    degistiriciler: [],
    kervanlar: [],
    vergi: 'yok',
    istatistik: { enYuksekNufus: BASLANGIC_NUFUS }, // enYuksekNufus: her tur sonunda max(önceki, nüfus)
    zorluk,
    tehdit: tehditVarsayilan(tohum),
    isDagitim: { oto: false, oncelik: 'dengeli' }, // otomatik iş dağıtımı (varsayılan KAPALI)
    rakipler: rakip.rakipler,
    rakipRng: rakip.rng,
    sefer: null, // G5: yoldaki sefer
    yenilgi: { nufusSayac: 0, huzurSayac: 0, bitti: false, neden: null, tur: null },
  };
  kesifUygula(d, { x: mx + merkez.boyut[0] / 2, y: my + merkez.boyut[1] / 2 }, GORUS_BASLANGIC);
  return d;
}

// Tur çözümlemesi (§1.2 a–o) tur.js'de; geriye uyum için buradan da dışa aktarılır. Dönüş: { durum, bildirimler, hata? }.
export { turIlerlet } from './tur.js';
