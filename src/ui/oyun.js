// Oyun denetçisi: durumu tutar, komutları çekirdekten geçirir, kayıt ve bildirim günlüğünü yönetir.
// Arayüz ve çizim durumu DOĞRUDAN değiştirmez; yalnız `komut(fn, ...args)` / `gunuBitir()` / `mevsimSonu()` kullanır.
import { yeniOyun } from '../core/oyun_durumu.js';
import { mevsimSonunaIlerlet } from '../core/komutlar.js';
import { takvim } from '../core/takvim.js';
import {
  kaydet, oku, turIlerletVeKaydet, yedekAl, yedekVar, sonKayadaDon,
  YUVA_SAYISI, gecerliYuva, yuvaAnahtarlari, aktifYuvaOku, aktifYuvaYaz, yuvaGocu,
  disaAktar as kayitDisaAktar, iceAktar as kayitIceAktar,
} from '../save/kayit.js';

const YENILGI_HATA = 'Şehir düştü.';

export function depoAl() {
  try {
    const s = window.localStorage;
    s.setItem('__ut', '1'); s.removeItem('__ut');
    return s;
  } catch {
    const m = new Map();
    return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
  }
}

const rastgeleTohum = () => Math.floor(Math.random() * 1e9) + 1;
const NEDEN = {
  olay: 'Bir olay çıktığı için duruldu.', aclik: 'Açlık başladığı için duruldu.',
  insaat: 'Bir inşaat bittiği için duruldu.', mevsim_sonu: 'Mevsim sonuna gelindi.', en_cok: 'En çok tur sayısına ulaşıldı.',
};

export class Oyun {
  constructor(depo = depoAl()) {
    this.depo = depo;
    this.durum = null;
    this.gecmis = [];       // { gun, seviye, metin }
    this.degisim = {};      // son turda kaynak başına ortalama değişim
    this.sonBildirimler = [];
    this.dinleyiciler = [];
    this.kayitHatasi = false; // son otomatik kayıt yazılamadıysa true; 'hata' yalnız false→true geçişinde yayılır
    // G2: tek yuvadan yuvalara göç (idempotent, eski anahtarlar silinmez), sonra aktif yuva.
    yuvaGocu(depo);
    this.aktifYuva = aktifYuvaOku(depo);
    // Yüklü durumun ait olduğu yuva: otomatik kayıt buraya yazılır (yuvaSec ile aktif yuva değişse bile
    // açık oyun başka yuvanın üstüne yazılmaz; devam/yeni ile ikisi yeniden eşitlenir).
    this.durumYuva = this.aktifYuva;
  }

  get anahtarlar() { return yuvaAnahtarlari(this.durumYuva); }

  dinle(fn) { this.dinleyiciler.push(fn); }
  yay(tip, veri) { for (const f of this.dinleyiciler) f(tip, veri); }

  kayitVar(n = this.aktifYuva) {
    try { return this.depo.getItem(yuvaAnahtarlari(n).otomatik) != null; } catch { return false; }
  }

  // Ham kayıttan hafif özet (tam doğrulama yapmaz). Dönüş: null ya da { tur, cag, nufus, zorluk, yenilgi }.
  kayitOzeti(n = this.aktifYuva) {
    try {
      const m = this.depo.getItem(yuvaAnahtarlari(n).otomatik);
      if (m == null) return null;
      const j = JSON.parse(m);
      if (!j || typeof j !== 'object') return null;
      return { tur: j.tur, cag: j.cag, nufus: j.nufus, zorluk: j.zorluk, yenilgi: !!j.yenilgi?.bitti };
    } catch { return null; }
  }

  // Her yuva için (sıra 1..YUVA_SAYISI) null ya da kayitOzeti.
  yuvaOzetleri() {
    return Array.from({ length: YUVA_SAYISI }, (_, i) => this.kayitOzeti(i + 1));
  }

  // Aktif yuvayı değiştirir ve kalıcı yazar (yükleme yapmaz; ardından devam() ya da yeni()). Dönüş: geçerliyse true.
  yuvaSec(n) {
    if (!gecerliYuva(n)) return false;
    this.aktifYuva = n;
    aktifYuvaYaz(this.depo, n);
    return true;
  }

  // Aktif yuvadan yükler. Dönüş: hata iletisi ya da null.
  devam() {
    const r = oku(this.depo, yuvaAnahtarlari(this.aktifYuva).otomatik, rastgeleTohum());
    if (!r.durum) return 'Kayıt bulunamadı.';
    this.ata(r.durum);
    this.gecmis = [];
    return r.hata ? `Kayıt okunamadı (${r.hata}); yeni oyun başlatıldı.` : null;
  }

  yeni(zorluk, n = this.aktifYuva) {
    this.yuvaSec(n);
    this.ata(yeniOyun(rastgeleTohum(), { zorluk }));
    this.gecmis = [];
    this.kaydetSessiz();
  }

  // Dönüş: { dosyaAdi, metin } ya da { hata }.
  disaAktar(n = this.aktifYuva) {
    try { return kayitDisaAktar(this.depo, n); } catch (e) { return { hata: `Dışa aktarılamadı: ${e.message}.` }; }
  }

  // Dönüş: { durum } ya da { hata } (depo değişmez). Açık oyunun yuvasına yazıldıysa o oyun yeni durumla değişir
  // (yoksa sonraki otomatik kayıt içe aktarılanı ezerdi).
  iceAktar(n, metin) {
    if (!gecerliYuva(n)) return { hata: 'Geçersiz yuva.' };
    const r = kayitIceAktar(this.depo, n, metin);
    if (r.hata) return r;
    if (this.durum && n === this.durumYuva) { this.ata(r.durum, n); this.gecmis = []; }
    return r;
  }

  ata(durum, yuva = this.aktifYuva) {
    this.durumYuva = yuva;
    this.durum = durum;
    this.degisim = {};
    this.sonBildirimler = [];
    this.yay('durum', null);
  }

  // Dönüş: yazma başarılıysa true.
  kaydetSessiz() {
    let ok = true;
    try { kaydet(this.depo, this.anahtarlar.otomatik, this.durum); } catch { ok = false; }
    return this.kayitSonucu(ok);
  }

  kayitSonucu(ok) {
    if (!ok && !this.kayitHatasi) this.yay('hata', 'Kayıt yazılamadı.');
    this.kayitHatasi = !ok;
    return ok;
  }

  bildirimEkle(liste, gun) {
    for (const b of liste) this.gecmis.push({ gun, seviye: b.seviye, metin: b.metin, kod: b.kod });
    if (this.gecmis.length > 150) this.gecmis.splice(0, this.gecmis.length - 150);
  }

  // Komut çağırır. Dönüş: çekirdeğin sonucu ({ durum, hata? }); hata varsa durum değişmez ve hata yayılır.
  komut(fn, ...args) {
    if (this.durum?.yenilgi?.bitti) { this.yay('hata', YENILGI_HATA); return { durum: this.durum, hata: YENILGI_HATA }; }
    const r = fn(this.durum, ...args);
    if (r.hata) { this.yay('hata', r.hata); return r; }
    this.durum = r.durum;
    if (r.bildirimler?.length) {
      this.bildirimEkle(r.bildirimler, takvim(this.durum.tur).gun);
      this.yay('bildirim', r.bildirimler);
    }
    this.kaydetSessiz();
    this.yay('durum', null);
    return r;
  }

  turSonrasi(onceki, sonuc, turSayisi) {
    const d = sonuc.durum;
    const fark = {};
    for (const [k, v] of Object.entries(d.kaynaklar)) fark[k] = (v - (onceki.kaynaklar[k] || 0)) / Math.max(1, turSayisi);
    this.degisim = fark;
    this.durum = d;
    this.sonBildirimler = sonuc.bildirimler;
    this.bildirimEkle(sonuc.bildirimler, takvim(onceki.tur).gun + turSayisi - 1);
    this.yay('durum', null);
    this.yay('tur', { bildirimler: sonuc.bildirimler, turSayisi, neden: sonuc.neden });
  }

  // R12b: yenilgi öncesi yedek var mı / yedeğe dön (otomatik yuvaya da yazılır).
  yedekVar() { return yedekVar(this.depo, this.anahtarlar, this.durum?.tohum); }

  sonKayadaDon() {
    const yuva = this.durumYuva;
    const r = sonKayadaDon(this.depo, yuva, this.durum?.tohum);
    if (!r.durum) { this.yay('hata', r.hata); return r.hata; }
    this.ata(r.durum, yuva);
    this.kayitSonucu(!r.kayitHatasi);
    return null;
  }

  gunuBitir() {
    if (this.durum?.yenilgi?.bitti) { this.yay('hata', YENILGI_HATA); return { durum: this.durum, hata: YENILGI_HATA }; }
    const onceki = this.durum;
    const r = turIlerletVeKaydet(this.depo, this.durum, this.anahtarlar);
    if (r.hata) { this.yay('hata', r.hata); return r; }
    this.kayitSonucu(!r.kayitHatasi);
    this.turSonrasi(onceki, r, 1);
    return r;
  }

  mevsimSonu() {
    const onceki = this.durum;
    const r = mevsimSonunaIlerlet(this.durum);
    if (r.hata) { this.yay('hata', r.hata); return r; }
    yedekAl(this.depo, onceki, r.durum, this.anahtarlar); // yenilgiyle bittiyse ÖNCE yenilgi öncesi durum yedeğe
    const bildirimler = [...r.bildirimler, { kod: 'ilerleme', seviye: 'bilgi', metin: `${r.turSayisi} gün ilerledi. ${NEDEN[r.neden] || ''}`.trim() }];
    this.turSonrasi(onceki, { durum: r.durum, bildirimler, neden: r.neden }, r.turSayisi);
    this.kaydetSessiz(); // turSonrasi this.durum'u günceller; YENİ durum kaydedilir
    return r;
  }
}
