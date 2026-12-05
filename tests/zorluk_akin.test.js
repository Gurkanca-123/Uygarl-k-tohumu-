// Zorluk başına yenilgi eşiği, ilk tehdit günü, rakip akını sıklığı, panel adı, en yüksek nüfus ve kayıt v7.
import test from 'node:test';
import assert from 'node:assert/strict';
import { yeniOyun } from '../src/core/oyun_durumu.js';
import { turIlerlet } from '../src/core/tur.js';
import { adimYenilgi, yenilgiArdisik } from '../src/core/yenilgi.js';
import { adimTehdit, akinRakibi, tehditIlkGun, tehditGorunumu, tehditVarsayilan, TEHDIT } from '../src/core/tehdit.js';
import { rngTamsayi } from '../src/core/rng.js';
import { serialize, yukle, goc6to7, GOCLER } from '../src/save/kayit.js';
import { ZORLUK, AKIN_ILK_GUN, TEHDIT_DOGUM_ESIK, TEHDIT_BEKLE_ESIK, YENILGI_ARDISIK, TEHDIT_DOGUM_ILK_GUN } from '../src/data/denge.js';

const oyun = (zorluk, ek = {}) => ({ ...yeniOyun(7, { zorluk }), ...ek });
const ardisik = (d, n) => ({ ...d, tehdit: { ...d.tehdit, artArdaYenilgi: n } });
// Gerginliği dolmuş (bir sonraki adımda doğum) tehdit durumu; `gun` = tur + 1.
const dolu = (zorluk, gun, ek = {}, T = {}) => {
  const d = oyun(zorluk, { tur: gun - 1, huzur: 60, acTur: 0, ...ek });
  return { ...d, tehdit: { ...d.tehdit, gerginlik: TEHDIT_DOGUM_ESIK, nefesKalan: 0, aktif: null, ...T } };
};
// Rakipleri sırayla verilen alanlarla günceller.
const rakipler = (d, alanlar) => ({ ...d, rakipler: d.rakipler.map((r, i) => ({ ...r, ...(alanlar[i] || {}) })) });

test('zorluk alanları: yenilgiArdisik / tehditIlkGun / akinAralik değerleri', () => {
  const al = (z) => [ZORLUK[z].yenilgiArdisik, ZORLUK[z].tehditIlkGun, ZORLUK[z].akinAralik];
  assert.deepEqual(al('kolay'), [3, 18, 40]);
  assert.deepEqual(al('normal'), [5, 18, 25]);
  assert.deepEqual(al('zor'), [3, 15, 20]);
  assert.deepEqual(al('cokzor'), [3, 15, 14]);
  assert.equal(AKIN_ILK_GUN, 40);
  // Alan yoksa sabite düşer (geriye uyum).
  assert.equal(yenilgiArdisik({ zorluk: 'yok' }), ZORLUK.normal.yenilgiArdisik);
  assert.equal(tehditIlkGun({ zorluk: 'normal' }), 18);
  assert.ok(YENILGI_ARDISIK === 3 && TEHDIT_DOGUM_ILK_GUN === 15); // sabitler korunur
});

test('yenilgiArdisik Normal 5: 3 ve 4 yenilgide düşmez, 4\'te uyarı, 5\'te düşüş', () => {
  const t = oyun('normal');
  const b3 = [];
  assert.equal(adimYenilgi(ardisik(t, 3), b3).yenilgi.bitti, false);
  assert.equal(b3.length, 0);
  const b4 = [];
  assert.equal(adimYenilgi(ardisik(t, 4), b4).yenilgi.bitti, false);
  assert.match(b4[0].metin, /Bir yenilgi daha şehri düşürür/);
  const d5 = adimYenilgi(ardisik(t, 5), []);
  assert.equal(d5.yenilgi.bitti, true); assert.equal(d5.yenilgi.neden, 'dusus');
});

test('yenilgiArdisik Zor 3: 2\'de uyarı, 3\'te düşüş; Kolay\'da hiç düşüş yok', () => {
  const t = oyun('zor');
  const b2 = [];
  assert.equal(adimYenilgi(ardisik(t, 2), b2).yenilgi.bitti, false);
  assert.match(b2[0].metin, /Bir yenilgi daha şehri düşürür/);
  assert.equal(adimYenilgi(ardisik(t, 3), []).yenilgi.neden, 'dusus');
  const b = [];
  assert.equal(adimYenilgi(ardisik(oyun('kolay'), 9), b).yenilgi.bitti, false);
  assert.equal(b.length, 0);
});

test('tehditIlkGun: Normal gün 17\'de doğum yok (bekler), gün 18\'de doğar; Zor gün 15\'te doğar', () => {
  const n17 = adimTehdit(dolu('normal', 17), []);
  assert.equal(n17.tehdit.aktif, null); assert.equal(n17.tehdit.gerginlik, TEHDIT_BEKLE_ESIK);
  assert.ok(adimTehdit(dolu('normal', 18), []).tehdit.aktif);
  const z14 = adimTehdit(dolu('zor', 14), []);
  assert.equal(z14.tehdit.aktif, null);
  assert.ok(adimTehdit(dolu('zor', 15), []).tehdit.aktif);
});

test('akın: gün < AKIN_ILK_GUN iken uygun rakip olsa da akın yok (normal tehdit)', () => {
  const d = rakipler(dolu('normal', AKIN_ILK_GUN - 1), [{ kesfedildi: true, iliski: -50, durum: 'gergin' }]);
  assert.equal(akinRakibi(d), null);
  const x = adimTehdit(d, []);
  assert.ok(x.tehdit.aktif); assert.notEqual(x.tehdit.aktif.id, 'rakip_akini');
  assert.equal(x.tehdit.sonAkin, 0);
});

test('akın: aralık dolunca keşfedilmiş en düşük ilişkili rakipten rakip_akini; rng çekmez; sonAkin güncellenir', () => {
  const d0 = rakipler(dolu('normal', AKIN_ILK_GUN), [
    { kesfedildi: true, iliski: 10, durum: 'baris' },
    { kesfedildi: true, iliski: -30, durum: 'gergin' },
    { kesfedildi: true, iliski: 15, durum: 'baris' },
  ]);
  const bl = [];
  const x = adimTehdit(d0, bl);
  assert.equal(x.tehdit.aktif.id, 'rakip_akini');
  assert.equal(x.tehdit.aktif.rakipId, d0.rakipler[1].id);
  assert.equal(x.tehdit.sonAkin, d0.tur);
  assert.ok(bl.some((b) => b.kod === 'tehdit_uyari' && b.metin.includes(d0.rakipler[1].ad)));
  // Yalnız gerginlik zarı çekilir (aday seçimi rng'si yok).
  assert.equal(x.tehdit.rng, rngTamsayi(d0.tehdit.rng, 0, 2).rng);
});

test('akın: aralık dolmadan akın yok; eşitlikte id sırası', () => {
  const z = ZORLUK.normal.akinAralik;
  const tur = AKIN_ILK_GUN + 5 - 1;
  const alan = [{ kesfedildi: true, iliski: -10, durum: 'gergin' }, { kesfedildi: true, iliski: -10, durum: 'gergin' }];
  const erken = rakipler(dolu('normal', tur + 1, {}, { sonAkin: tur - z + 1 }), alan);
  assert.equal(akinRakibi(erken), null);
  const tam = rakipler(dolu('normal', tur + 1, {}, { sonAkin: tur - z }), alan);
  assert.equal(akinRakibi(tam).id, [tam.rakipler[0].id, tam.rakipler[1].id].sort()[0]);
});

test('akın: ittifak ve ilişkisi ≥ 20 rakip seçilmez → eski akış', () => {
  const d = rakipler(dolu('normal', AKIN_ILK_GUN + 10), [
    { kesfedildi: true, iliski: -40, durum: 'ittifak' },
    { kesfedildi: true, iliski: 20, durum: 'baris' },
    { kesfedildi: false, iliski: 30, durum: 'baris' },
  ]);
  assert.equal(akinRakibi(d), null);
  const x = adimTehdit(d, []);
  assert.ok(x.tehdit.aktif); assert.notEqual(x.tehdit.aktif.id, 'rakip_akini');
  assert.equal(x.tehdit.sonAkin, 0);
});

test('akın: zorluk turler süzgeci akinci türünü dışlıyorsa akın yok', () => {
  const d = rakipler(dolu('normal', AKIN_ILK_GUN), [{ kesfedildi: true, iliski: -50, durum: 'gergin' }]);
  const eski = ZORLUK.normal.turler;
  ZORLUK.normal.turler = ['hayvan'];
  try { assert.equal(akinRakibi(d), null); } finally { ZORLUK.normal.turler = eski; }
  assert.equal(TEHDIT.rakip_akini.tur, 'akinci');
});

test('panel: rakip tehdidinde görünüm adı "Rakip akını (AD)"', () => {
  const d = rakipler(dolu('normal', AKIN_ILK_GUN), [{ kesfedildi: true, iliski: -50, durum: 'gergin' }]);
  const x = adimTehdit(d, []);
  const g = tehditGorunumu(x);
  assert.equal(g.aktif.ad, `${TEHDIT.rakip_akini.ad} (${d.rakipler[0].ad})`);
  // Panel başlığı (dar ekranda kesilse de rakip adı önde): "AD akını".
  assert.equal(g.aktif.rakipAd, d.rakipler[0].ad);
  assert.equal(g.aktif.kisaAd, `${d.rakipler[0].ad} akını`);
});

test('şema: tehdit.sonAkin varsayılan 0; eksik alanlı kayıt varsayılanla açılır, değer gidiş-dönüşte korunur', () => {
  assert.equal(tehditVarsayilan(1).sonAkin, 0);
  assert.equal(yeniOyun(3).tehdit.sonAkin, 0);
  const ham = JSON.parse(serialize(yeniOyun(3)));
  delete ham.tehdit.sonAkin;
  assert.equal(yukle(JSON.stringify(ham)).tehdit.sonAkin, 0);
  const d = yeniOyun(3);
  assert.equal(yukle(serialize({ ...d, tehdit: { ...d.tehdit, sonAkin: 44 } })).tehdit.sonAkin, 44);
});

test('enYuksekNufus: yeniOyun başlangıç nüfusu; tur sonunda max(önceki, nüfus), düşüşte korunur', () => {
  const d = yeniOyun(7);
  assert.equal(d.istatistik.enYuksekNufus, d.nufus);
  const r1 = turIlerlet({ ...d, istatistik: { ...d.istatistik, enYuksekNufus: 1 } });
  assert.equal(r1.durum.istatistik.enYuksekNufus, r1.durum.nufus);
  const r2 = turIlerlet({ ...d, istatistik: { ...d.istatistik, enYuksekNufus: 99 } });
  assert.equal(r2.durum.istatistik.enYuksekNufus, 99);
});

test('göç 6→7: v6 kayıt açılır, istatistik.enYuksekNufus dolar, diğer alanlar aynen', () => {
  assert.equal(GOCLER[6], goc6to7);
  const ham = JSON.parse(serialize({ ...yeniOyun(5), nufus: 12, istatistik: { serbestKip: true } }));
  ham.surum = 6;
  delete ham.tehdit.sonAkin;
  const g = goc6to7(ham);
  assert.deepEqual(g.istatistik, { serbestKip: true, enYuksekNufus: 12 });
  assert.deepEqual({ ...g, istatistik: ham.istatistik }, ham);
  assert.equal(goc6to7({ ...ham, istatistik: { enYuksekNufus: 30 } }).istatistik.enYuksekNufus, 30);
  assert.equal(goc6to7({ nufus: 4 }).istatistik.enYuksekNufus, 4);
  const y = yukle(JSON.stringify(ham));
  assert.equal(y.surum, 7);
  assert.equal(y.istatistik.enYuksekNufus, 12);
  assert.equal(y.istatistik.serbestKip, true);
  assert.equal(y.tehdit.sonAkin, 0);
});

test('akın: keşfedilmemiş düşman rakip de akın edebilir (niyet yoluyla tutarlı)', () => {
  const d = rakipler(dolu('normal', AKIN_ILK_GUN + 10), [{ kesfedildi: false, iliski: -60, durum: 'gergin' }]);
  assert.equal(akinRakibi(d)?.id, d.rakipler[0].id);
});
