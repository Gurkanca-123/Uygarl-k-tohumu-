// G2: 3 kayıt yuvası, tek yuvadan göç, dışa/içe aktarma, aktif yuva kalıcılığı.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANAHTARLAR, YUVA_SAYISI, AKTIF_YUVA_ANAHTAR, ICE_AKTAR_SINIR, yuvaAnahtarlari, aktifYuvaOku, aktifYuvaYaz, yuvaGocu,
  disaAktar, iceAktar, kaydet, yukle, serialize, turIlerletVeKaydet, sonKayadaDon, yedekVar, KayitHatasi, KAYIT_SURUM,
} from '../src/save/kayit.js';
import { yeniOyun } from '../src/core/oyun_durumu.js';
import { Oyun } from '../src/ui/oyun.js';
import { ZORLUK } from '../src/data/denge.js';

const mapDepo = (m = new Map()) => ({ m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) });
const kopya = (m) => new Map(m);
const Y1 = yuvaAnahtarlari(1), Y2 = yuvaAnahtarlari(2), Y3 = yuvaAnahtarlari(3);
// Yenilgiye bir tur kalmış durum (yenilgi.test.js kalıbı).
const yenilgiOncesi = (tohum = 3) => {
  const t = yeniOyun(tohum, { zorluk: 'normal' });
  return { ...t, tehdit: { ...t.tehdit, artArdaYenilgi: ZORLUK.normal.yenilgiArdisik } };
};

test('yuva anahtarları: 3 yuva, biçim uygarlik-tohumu:yuvaN(_yedek); geçersiz yuva hata', () => {
  assert.equal(YUVA_SAYISI, 3);
  assert.deepEqual(Y2, { otomatik: 'uygarlik-tohumu:yuva2', yedek: 'uygarlik-tohumu:yuva2_yedek' });
  assert.equal(AKTIF_YUVA_ANAHTAR, 'uygarlik-tohumu:aktifYuva');
  for (const n of [0, 4, 1.5, '1', null]) assert.throws(() => yuvaAnahtarlari(n), KayitHatasi);
  // eski anahtarlar dışa açık ve değişmedi
  assert.equal(ANAHTARLAR.otomatik, 'uygarlik-tohumu:otomatik');
  assert.equal(ANAHTARLAR.yedek, 'uygarlik-tohumu:otomatik_yedek');
});

test('göç: eski otomatik + yedek yuva 1\'e kopyalanır, eski anahtarlar ve ilk: anahtarları değişmez, idempotent', () => {
  const depo = mapDepo();
  const eski = serialize(yeniOyun(5)), eskiYedek = serialize(yeniOyun(6));
  depo.setItem(ANAHTARLAR.otomatik, eski);
  depo.setItem(ANAHTARLAR.yedek, eskiYedek);
  depo.setItem('ilk:uygarlik-tohumu:otomatik', 'ilk-kayit');
  depo.setItem('ilk:uygarlik-tohumu:otomatik_yedek', 'ilk-yedek');
  const okunan = [];
  const izleyen = { getItem: (k) => { okunan.push(k); return depo.getItem(k); }, setItem: depo.setItem };
  assert.deepEqual(yuvaGocu(izleyen), [ANAHTARLAR.otomatik, ANAHTARLAR.yedek]);
  assert.equal(depo.getItem(Y1.otomatik), eski);
  assert.equal(depo.getItem(Y1.yedek), eskiYedek);
  assert.equal(depo.getItem(ANAHTARLAR.otomatik), eski);      // eski silinmez
  assert.equal(depo.getItem(ANAHTARLAR.yedek), eskiYedek);
  assert.equal(depo.getItem('ilk:uygarlik-tohumu:otomatik'), 'ilk-kayit');
  assert.equal(depo.getItem('ilk:uygarlik-tohumu:otomatik_yedek'), 'ilk-yedek');
  assert.ok(okunan.every((k) => !k.startsWith('ilk:')), 'ilk: anahtarı okunmamalı');
  assert.equal(depo.getItem(Y2.otomatik), null);
  // ikinci çalıştırma hiçbir şey yapmaz
  const once = kopya(depo.m);
  assert.deepEqual(yuvaGocu(depo), []);
  assert.deepEqual(depo.m, once);
});

test('göç: yuva 1 doluysa dokunmaz; yalnız boş olan yedek kopyalanır; eski yoksa hiçbir şey yazılmaz', () => {
  const depo = mapDepo();
  const yuva1 = serialize(yeniOyun(9));
  depo.setItem(Y1.otomatik, yuva1);
  depo.setItem(ANAHTARLAR.otomatik, serialize(yeniOyun(5)));
  depo.setItem(ANAHTARLAR.yedek, 'eski-yedek');
  assert.deepEqual(yuvaGocu(depo), [ANAHTARLAR.yedek]);
  assert.equal(depo.getItem(Y1.otomatik), yuva1);
  assert.equal(depo.getItem(Y1.yedek), 'eski-yedek');
  const bos = mapDepo();
  assert.deepEqual(yuvaGocu(bos), []);
  assert.equal(bos.m.size, 0);
});

test('Oyun kurucusu göçü çalıştırır; eski tek yuvalı kayıt Yuva 1\'den devam eder', () => {
  const depo = mapDepo();
  const d = { ...yeniOyun(4), tur: 7 };
  depo.setItem(ANAHTARLAR.otomatik, serialize(d));
  const oyun = new Oyun(depo);
  assert.equal(oyun.aktifYuva, 1);
  assert.equal(oyun.devam(), null);
  assert.equal(oyun.durum.tur, 7);
  assert.equal(depo.getItem(ANAHTARLAR.otomatik), serialize(d));
});

test('yuva ayrımı: yuva 2\'ye kayıt/tur/yedek yuva 1\'i ve eski anahtarları değiştirmez', () => {
  const depo = mapDepo();
  kaydet(depo, Y1.otomatik, yeniOyun(1));
  const y1Metin = depo.getItem(Y1.otomatik);
  const r = turIlerletVeKaydet(depo, yenilgiOncesi(), 2);
  assert.equal(r.durum.yenilgi.bitti, true);
  assert.equal(yukle(depo.getItem(Y2.yedek)).yenilgi.bitti, false);   // yedek yuva 2'ye özel
  assert.equal(yukle(depo.getItem(Y2.otomatik)).yenilgi.bitti, true);
  assert.equal(depo.getItem(Y1.otomatik), y1Metin);
  assert.equal(depo.getItem(Y1.yedek), null);
  assert.equal(depo.getItem(ANAHTARLAR.yedek), null);
  assert.equal(yedekVar(depo, 2), true);
  assert.equal(yedekVar(depo, 1), false);
  // yuva 2 yedeğine bitmiş durum yazılamaz
  assert.throws(() => kaydet(depo, Y2.yedek, r.durum), KayitHatasi);
  // son kayda dön yalnız yuva 2'yi değiştirir
  assert.equal(sonKayadaDon(depo, 1).durum, null);
  const g = sonKayadaDon(depo, 2);
  assert.equal(g.durum.yenilgi.bitti, false);
  assert.equal(yukle(depo.getItem(Y2.otomatik)).yenilgi.bitti, false);
  assert.equal(depo.getItem(Y1.otomatik), y1Metin);
});

test('Oyun: yeni(zorluk, 2) yuva 2\'ye yazar, yuva 1 korunur; yuvaSec + devam geri döner; yuvaOzetleri', () => {
  const depo = mapDepo();
  const oyun = new Oyun(depo);
  oyun.yeni('normal');
  oyun.gunuBitir();
  const y1Metin = depo.getItem(Y1.otomatik);
  const y1Tur = oyun.durum.tur;
  oyun.yeni('kolay', 2);
  assert.equal(oyun.aktifYuva, 2);
  oyun.gunuBitir(); oyun.gunuBitir();
  assert.equal(depo.getItem(Y1.otomatik), y1Metin);
  assert.equal(JSON.parse(depo.getItem(Y2.otomatik)).tur, oyun.durum.tur);
  const oz = oyun.yuvaOzetleri();
  assert.equal(oz.length, 3);
  assert.deepEqual(oz[0], { tur: y1Tur, cag: 'gocebe', nufus: oz[0].nufus, zorluk: 'normal', yenilgi: false });
  assert.equal(oz[1].zorluk, 'kolay');
  assert.equal(oz[2], null);
  // yuvaSec yalnız seçer; açık oyun hâlâ kendi yuvasına (2) kaydeder
  assert.equal(oyun.yuvaSec(1), true);
  oyun.gunuBitir();
  assert.equal(depo.getItem(Y1.otomatik), y1Metin);
  assert.equal(oyun.devam(), null);
  assert.equal(oyun.durum.tur, y1Tur);
  assert.equal(oyun.yuvaSec(4), false);
  assert.equal(oyun.aktifYuva, 1);
});

test('aktif yuva kalıcıdır; geçersiz/eksik değer 1\'e düşer', () => {
  const depo = mapDepo();
  assert.equal(aktifYuvaOku(depo), 1);
  assert.equal(aktifYuvaYaz(depo, 3), true);
  assert.equal(depo.getItem(AKTIF_YUVA_ANAHTAR), '3');
  assert.equal(aktifYuvaOku(depo), 3);
  assert.throws(() => aktifYuvaYaz(depo, 0), KayitHatasi);
  for (const v of ['0', '4', 'x', '2.5', '']) { depo.setItem(AKTIF_YUVA_ANAHTAR, v); assert.equal(aktifYuvaOku(depo), 1, v); }
  const o1 = new Oyun(depo);
  o1.yuvaSec(2);
  const o2 = new Oyun(depo);
  assert.equal(o2.aktifYuva, 2);
  assert.equal(o2.kayitVar(), false);
});

test('disaAktar/iceAktar gidiş-dönüş: dosya adı, doğrulanmış metin, başka yuvaya aynı durum', () => {
  const depo = mapDepo();
  const d = { ...yeniOyun(12), tur: 41 };
  kaydet(depo, Y1.otomatik, d);
  const r = disaAktar(depo, 1);
  assert.equal(r.dosyaAdi, `uygarlik-tohumu-yuva1-gun42-${d.cag}.json`);
  assert.equal(r.metin, serialize(yukle(depo.getItem(Y1.otomatik))));
  assert.equal(JSON.parse(r.metin).surum, KAYIT_SURUM);
  const g = iceAktar(depo, 3, r.metin);
  assert.ok(!g.hata, g.hata);
  assert.deepEqual(g.durum, yukle(r.metin));
  assert.equal(depo.getItem(Y3.otomatik), r.metin);
  assert.equal(depo.getItem(Y3.yedek), null);
  assert.deepEqual(yukle(depo.getItem(Y3.otomatik)), yukle(depo.getItem(Y1.otomatik)));
  // boş yuva dışa aktarılamaz
  assert.throws(() => disaAktar(depo, 2), KayitHatasi);
});

test('iceAktar: bozuk / JSON değil / yeni sürüm / sürümsüz / boyut sınırı → Türkçe hata, depo değişmez', () => {
  const depo = mapDepo();
  kaydet(depo, Y2.otomatik, yeniOyun(2));
  depo.setItem(ANAHTARLAR.otomatik, 'eski');
  const once = kopya(depo.m);
  const gecerli = serialize(yeniOyun(3));
  const buyuk = JSON.stringify({ ...JSON.parse(gecerli), dolgu: 'x'.repeat(ICE_AKTAR_SINIR) });
  const kotu = ['{çöp', 'merhaba', '[]', 'null', '', JSON.stringify({ a: 1 }),
    JSON.stringify({ ...JSON.parse(gecerli), surum: KAYIT_SURUM + 1 }), buyuk, undefined];
  for (const m of kotu) {
    const r = iceAktar(depo, 2, m);
    assert.equal(typeof r.hata, 'string', String(m).slice(0, 20));
    assert.ok(!r.durum);
    assert.deepEqual(depo.m, once);
  }
  assert.match(iceAktar(depo, 2, buyuk).hata, /5 MB/);
  assert.match(iceAktar(depo, 2, JSON.stringify({ ...JSON.parse(gecerli), surum: KAYIT_SURUM + 1 })).hata, /yeni bir sürüm/);
  // sınırın hemen altı kabul edilir (boyut denetimi tam sınırda)
  const sinirda = gecerli + ' '.repeat(ICE_AKTAR_SINIR - gecerli.length);
  assert.equal(sinirda.length, ICE_AKTAR_SINIR);
  assert.ok(!iceAktar(depo, 2, sinirda).hata);
  assert.ok(iceAktar(depo, 2, sinirda + ' ').hata);
});

test('iceAktar: eski sürüm kayıt göçle yüklenir; yazma hatasında { hata } döner', () => {
  const depo = mapDepo();
  const ham = { ...JSON.parse(serialize(yeniOyun(4))), surum: 6 };
  delete ham.istatistik.enYuksekNufus;
  const r = iceAktar(depo, 1, JSON.stringify(ham));
  assert.ok(!r.hata, r.hata);
  assert.equal(r.durum.surum, KAYIT_SURUM);
  assert.equal(JSON.parse(depo.getItem(Y1.otomatik)).surum, KAYIT_SURUM);
  const dolu = { getItem: () => null, setItem: () => { throw new Error('dolu'); } };
  assert.match(iceAktar(dolu, 1, serialize(yeniOyun(1))).hata, /yazılamadı/);
});

test('iceAktar: yenilgiyle bitmiş kayıt aktarılır ama yedeğe yazılmaz', () => {
  const depo = mapDepo();
  const bitmis = turIlerletVeKaydet(mapDepo(), yenilgiOncesi()).durum;
  assert.equal(bitmis.yenilgi.bitti, true);
  const r = iceAktar(depo, 2, serialize(bitmis));
  assert.ok(!r.hata, r.hata);
  assert.equal(r.durum.yenilgi.bitti, true);
  assert.equal(depo.getItem(Y2.yedek), null);
  assert.equal(yukle(depo.getItem(Y2.otomatik)).yenilgi.bitti, true);
});

test('Oyun.disaAktar/iceAktar: hata nesnesi; açık oyunun yuvasına aktarılınca açık oyun yenilenir', () => {
  const depo = mapDepo();
  const oyun = new Oyun(depo);
  assert.match(oyun.disaAktar(1).hata, /boş/);
  oyun.yeni('normal');
  const dosya = oyun.disaAktar();
  assert.ok(dosya.dosyaAdi.startsWith('uygarlik-tohumu-yuva1-gun1-'));
  const baska = serialize({ ...yeniOyun(77), tur: 9 });
  assert.ok(!oyun.iceAktar(1, baska).hata);
  assert.equal(oyun.durum.tur, 9);
  oyun.kaydetSessiz();
  assert.equal(JSON.parse(depo.getItem(Y1.otomatik)).tur, 9);
  // başka yuvaya aktarma açık oyunu değiştirmez
  assert.ok(!oyun.iceAktar(3, dosya.metin).hata);
  assert.equal(oyun.durum.tur, 9);
  assert.equal(oyun.iceAktar(4, baska).hata, 'Geçersiz yuva.');
  assert.ok(oyun.iceAktar(2, '{').hata);
  assert.equal(depo.getItem(Y2.otomatik), null);
});

test('yedek tohum denetimi: yuvaya başka oyun gelince eski oyunun yedeği "Son kayda dön"e çıkmaz (silinmez)', () => {
  const depo = mapDepo();
  const onceki = yenilgiOncesi(3);
  turIlerletVeKaydet(depo, onceki, Y2);
  assert.ok(depo.getItem(Y2.yedek));
  assert.equal(yedekVar(depo, Y2, onceki.tohum), true);
  assert.equal(yedekVar(depo, Y2, 999), false);
  assert.match(sonKayadaDon(depo, 2, 999).hata, /Bu oyuna ait/);
  assert.ok(depo.getItem(Y2.yedek), 'yedek silinmedi');
  assert.equal(sonKayadaDon(depo, 2, onceki.tohum).durum.tohum, onceki.tohum);
});
