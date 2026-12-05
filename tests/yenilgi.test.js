import test from 'node:test';
import assert from 'node:assert/strict';
import { yeniOyun } from '../src/core/oyun_durumu.js';
import { turIlerlet, mevsimSonunaIlerlet, ADIMLAR } from '../src/core/tur.js';
import { adimYenilgi } from '../src/core/yenilgi.js';
import { kayipHakki } from '../src/core/nufus.js';
import {
  YENILGI_NUFUS, YENILGI_NUFUS_TUR, YENILGI_HUZUR, YENILGI_HUZUR_TUR, YENILGI_ARDISIK, NUFUS_MIN, ZORLUK,
} from '../src/data/denge.js';
import {
  ANAHTARLAR, kaydet, yukle, serialize, goc5to6, turIlerletVeKaydet, sonKayadaDon, yedekAl, KayitHatasi,
} from '../src/save/kayit.js';

const sahteDepo = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), m };
};
const oyun = (zorluk, ek = {}) => ({ ...yeniOyun(7, { zorluk }), ...ek });
// adimYenilgi'yi n tur sürer; her turun bildirimlerini döner.
function sur(d, n) {
  const turlar = [];
  for (let i = 0; i < n; i++) { const b = []; d = adimYenilgi(d, b); turlar.push(b); }
  return { d, turlar };
}
const kodlar = (b) => b.map((x) => x.kod);

test('yenilgi adımı ADIMLAR sonunda (z)', () => {
  assert.equal(ADIMLAR.at(-1)[0], 'z');
  assert.equal(ADIMLAR.at(-1)[2], adimYenilgi);
});

test('nüfus ≤ eşik: her tur uyarı, YENILGI_NUFUS_TUR. turda yenilgi', () => {
  const { d, turlar } = sur(oyun('normal', { nufus: YENILGI_NUFUS }), YENILGI_NUFUS_TUR);
  for (let i = 0; i < YENILGI_NUFUS_TUR - 1; i++) {
    assert.deepEqual(kodlar(turlar[i]), ['yenilgi_uyari']);
    assert.match(turlar[i][0].metin, new RegExp(`${YENILGI_NUFUS_TUR - 1 - i} gün kaldı`));
  }
  assert.deepEqual(kodlar(turlar.at(-1)), ['yenilgi']);
  assert.equal(d.yenilgi.bitti, true); assert.equal(d.yenilgi.neden, 'nufus'); assert.equal(d.yenilgi.tur, d.tur);
});

test('nüfus 0 → anında yenilgi', () => {
  const b = [];
  const d = adimYenilgi(oyun('zor', { nufus: 0 }), b);
  assert.equal(d.yenilgi.bitti, true); assert.equal(d.yenilgi.neden, 'nufus');
  assert.deepEqual(kodlar(b), ['yenilgi']);
});

test('huzur ≤ eşik: YENILGI_HUZUR_TUR. turda isyan', () => {
  const { d, turlar } = sur(oyun('normal', { huzur: YENILGI_HUZUR }), YENILGI_HUZUR_TUR);
  for (let i = 0; i < YENILGI_HUZUR_TUR - 1; i++) assert.deepEqual(kodlar(turlar[i]), ['yenilgi_uyari']);
  assert.equal(d.yenilgi.neden, 'isyan'); assert.equal(d.yenilgi.bitti, true);
});

test('art arda savunma yenilgisi: eşik−1 uyarı, eşikte düşüş', () => {
  const t = oyun('cokzor');
  const esik = ZORLUK.cokzor.yenilgiArdisik;
  const b1 = [];
  const d1 = adimYenilgi({ ...t, tehdit: { ...t.tehdit, artArdaYenilgi: esik - 1 } }, b1);
  assert.match(b1[0].metin, /Bir yenilgi daha şehri düşürür/); assert.equal(d1.yenilgi.bitti, false);
  const d2 = adimYenilgi({ ...d1, tehdit: { ...t.tehdit, artArdaYenilgi: esik } }, []);
  assert.equal(d2.yenilgi.neden, 'dusus');
});

test('Kolay: aynı senaryolarda hiç yenilgi/uyarı yok, sayaçlar 0', () => {
  const t = oyun('kolay', { nufus: 0, huzur: 0 });
  const { d, turlar } = sur({ ...t, tehdit: { ...t.tehdit, artArdaYenilgi: 9 } }, 10);
  assert.equal(turlar.flat().length, 0);
  assert.deepEqual(d.yenilgi, { nufusSayac: 0, huzurSayac: 0, bitti: false, neden: null, tur: null });
});

test('koşul düzelince sayaç sıfırlanır', () => {
  let { d } = sur(oyun('normal', { nufus: 1, huzur: 1 }), 2);
  assert.equal(d.yenilgi.nufusSayac, 2); assert.equal(d.yenilgi.huzurSayac, 2);
  d = adimYenilgi({ ...d, nufus: 10, huzur: 60 }, []);
  assert.equal(d.yenilgi.nufusSayac, 0); assert.equal(d.yenilgi.huzurSayac, 0);
});

test('kilit: bitmiş oyunda turIlerlet/mevsimSonu durumu değiştirmez', () => {
  const t = oyun('normal');
  const d = { ...t, yenilgi: { ...t.yenilgi, bitti: true, neden: 'nufus', tur: 5 } };
  const r = turIlerlet(d);
  assert.equal(r.durum, d); assert.equal(r.hata, 'Şehir düştü.'); assert.equal(r.bildirimler.length, 0);
  const m = mevsimSonunaIlerlet(d);
  assert.equal(m.durum, d); assert.ok(m.hata);
});

test('gerçek tur: artArdaYenilgi eşikte → turIlerlet sonunda yenilgi', () => {
  const t = oyun('normal');
  const r = turIlerlet({ ...t, tehdit: { ...t.tehdit, artArdaYenilgi: ZORLUK.normal.yenilgiArdisik } });
  assert.equal(r.durum.yenilgi.bitti, true);
  assert.ok(r.bildirimler.some((b) => b.kod === 'yenilgi'));
});

test('nüfus tabanı: Normal 0, Kolay NUFUS_MIN', () => {
  const kayipsiz = { nufus: 2, kayiplar: [] };
  assert.equal(kayipHakki({ ...oyun('normal'), ...kayipsiz }), 1); // taban 0: 2 kişiden 1 kaybedilebilir (sınır 1)
  assert.equal(kayipHakki({ ...oyun('kolay'), ...kayipsiz }), 2 - NUFUS_MIN);
});

test('göç 5→6: yenilgi varsayılanı eklenir, sürüm 6 yüklenir', () => {
  const ham = JSON.parse(serialize(oyun('normal')));
  delete ham.yenilgi; ham.surum = 5;
  assert.equal(goc5to6(ham).yenilgi.bitti, false);
  assert.equal(goc5to6({ ...ham, tehdit: { ...ham.tehdit, artArdaYenilgi: 5 } }).tehdit.artArdaYenilgi, YENILGI_ARDISIK - 1);
  const y = yukle(JSON.stringify(ham));
  assert.equal(y.surum, 8); // 5→6→7→8 zinciri
  assert.deepEqual(y.yenilgi, { nufusSayac: 0, huzurSayac: 0, bitti: false, neden: null, tur: null });
});

test('yedek: yenilgi turunda önceki durum yedeğe; bitmiş durum yedeği ezmez; sonKayadaDon geri yükler', () => {
  const depo = sahteDepo();
  const t = oyun('normal');
  const onceki = { ...t, tehdit: { ...t.tehdit, artArdaYenilgi: ZORLUK.normal.yenilgiArdisik } };
  const r = turIlerletVeKaydet(depo, onceki);
  assert.equal(r.durum.yenilgi.bitti, true);
  assert.equal(yukle(depo.getItem(ANAHTARLAR.yedek)).yenilgi.bitti, false);
  assert.equal(yukle(depo.getItem(ANAHTARLAR.otomatik)).yenilgi.bitti, true);
  const yedekMetin = depo.getItem(ANAHTARLAR.yedek);
  // Bitmiş durumla ezme denemeleri.
  assert.throws(() => kaydet(depo, ANAHTARLAR.yedek, r.durum), KayitHatasi);
  assert.equal(yedekAl(depo, r.durum, r.durum), false);
  assert.equal(depo.getItem(ANAHTARLAR.yedek), yedekMetin);
  // Geri dön.
  const g = sonKayadaDon(depo);
  assert.equal(g.durum.yenilgi.bitti, false);
  assert.equal(g.durum.tur, onceki.tur);
  assert.equal(yukle(depo.getItem(ANAHTARLAR.otomatik)).yenilgi.bitti, false);
  assert.equal(sonKayadaDon(sahteDepo()).durum, null);
});
