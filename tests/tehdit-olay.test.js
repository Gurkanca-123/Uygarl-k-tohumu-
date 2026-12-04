// R11: felaket olayları (uyarı → zincir / hazırlıklı yol), zorluk kotuOlay/kurtarma, tek-kriz temposu.
import test from 'node:test';
import assert from 'node:assert/strict';
import { adimOlay, olayCoz, olayAgirligi, uygunOlaylar } from '../src/core/olay.js';
import { OLAY, etkinDegistiriciler } from '../src/core/yardimci.js';
import { dogrula } from '../src/data/dogrula.js';
import { VERI } from '../src/data/index.js';
import { rngBaslat } from '../src/core/rng.js';
import { durum, binaEkle, K, CAG_SIRASI } from './yardimci/durum.js';

const YENI = ['kuraklik_belirtisi', 'kuraklik', 'yangin', 'yayilan_salgin', 'salgin_dalgasi', 'kitlik', 'deprem', 'cekirge_surusu'];
const aktif = (id, ek = {}) => durum({ olay: { aktif: { id }, bekleme: {}, zincir: [], kurtarmaKullanildi: {} }, ...ek });
const binali = (d, n) => { for (let i = 0; i < n; i++) d = binaEkle(d, 'cadir', K + 2 + 2 * i, K + 10); return d; };
const mod = (d, id) => etkinDegistiriciler(d).find((m) => m.id === id);
const YAZ = { gun: 30, mevsim: 'yaz' };

// Her olayın uygun olacağı en küçük durum (çağ verilir).
const HAZIR = {
  kuraklik_belirtisi: (cag) => [durum({ cag }), YAZ],
  yangin: (cag) => [binali(durum({ cag }), 5), YAZ],
  yayilan_salgin: (cag) => [durum({ cag, nufus: 20 }), YAZ],
  kitlik: (cag) => [durum({ cag, kaynaklar: { yiyecek: 0 } }), YAZ],
  deprem: (cag) => [binali(durum({ cag }), 3), YAZ],
  cekirge_surusu: (cag) => [durum({ cag }), YAZ],
};
const BEKLENEN = {
  kuraklik_belirtisi: ['tasdevri', 'bronz', 'antik', 'ortacag'],
  yangin: CAG_SIRASI,
  yayilan_salgin: ['bronz', 'antik', 'ortacag'],
  kitlik: CAG_SIRASI,
  deprem: ['tasdevri', 'bronz', 'antik', 'ortacag'],
  cekirge_surusu: ['bronz', 'antik', 'ortacag'],
};

test('yeni olaylar şemada geçerli, kötü, en az 2 seçenekli; veri doğrulayıcı temiz', () => {
  assert.deepEqual(dogrula(VERI), []);
  for (const id of YENI) {
    const o = OLAY[id];
    assert.ok(o, id);
    assert.equal(o.kotu, true, id);
    assert.ok(o.secenekler.length >= 2, id);
  }
});

test('yeni olaylar yalnız doğru çağlarda uygun', () => {
  for (const [id, kur] of Object.entries(HAZIR)) {
    for (const cag of CAG_SIRASI) {
      const [d, z] = kur(cag);
      const var_ = uygunOlaylar(d, 'rastgele', z).some((o) => o.id === id);
      assert.equal(var_, BEKLENEN[id].includes(cag), `${id} @ ${cag}`);
    }
  }
  // Barbar akını Taş/Bronz'da yok (tehditler.js cagMin: 'antik').
  assert.equal(VERI.TEHDITLER.find((t) => t.id === 'barbar_akini').cagMin, 'antik');
});

test('kuraklık: kabullen → 3 gün sonra Kuraklık (tarım ×0,6); su biriktir → zincir yok, hafif ×0,85', () => {
  const d = aktif('kuraklik_belirtisi', { cag: 'tasdevri', tur: 20, kaynaklar: { odun: 30 } });
  const kabul = olayCoz(d, 1).durum;
  assert.deepEqual(kabul.olay.zincir, [{ olay: 'kuraklik', tur: 23 }]);
  const gelen = adimOlay({ ...kabul, tur: 22 });
  assert.equal(gelen.olay.aktif.id, 'kuraklik');
  assert.equal(mod(olayCoz(gelen, 0).durum, 'kuraklik').etki.uretim.carpan, 0.6);
  const hazir = olayCoz(d, 0).durum;
  assert.deepEqual(hazir.olay.zincir, []);
  assert.equal(mod(hazir, 'kuraklik_hafif').etki.uretim.carpan, 0.85);
  assert.equal(hazir.kaynaklar.odun, 30 - 12); // 6 × (1 + çağSırası 1)
});

test('yayılan salgın: görmezden gel → Salgın Dalgası (nüfus kaybı); karantina → yalnız üretim ×0,8', () => {
  const d = aktif('yayilan_salgin', { cag: 'bronz', tur: 20, nufus: 20 });
  const yok = olayCoz(d, 1).durum;
  assert.equal(yok.olay.zincir[0].olay, 'salgin_dalgasi');
  const dalga = adimOlay({ ...yok, tur: 22 });
  assert.equal(dalga.olay.aktif.id, 'salgin_dalgasi');
  const son = olayCoz(dalga, 0).durum;
  assert.ok(son.nufus < 20);
  assert.ok(son.huzur < dalga.huzur);
  const kar = olayCoz(d, 0).durum;
  assert.deepEqual(kar.olay.zincir, []);
  assert.equal(kar.nufus, 20);
  assert.equal(mod(kar, 'karantina').etki.uretim.carpan, 0.8);
});

test('çekirge: duman yalnız odun; erken hasat ×0,7; hiçbir şey ×0,4', () => {
  const d = aktif('cekirge_surusu', { cag: 'bronz', tur: 20, kaynaklar: { odun: 40, yiyecek: 0 } });
  const duman = olayCoz(d, 0).durum;
  assert.equal(duman.kaynaklar.odun, 40 - 30);
  assert.equal(mod(duman, 'cekirge'), undefined);
  assert.equal(mod(olayCoz(d, 1).durum, 'cekirge').etki.uretim.carpan, 0.7);
  assert.equal(mod(olayCoz(d, 2).durum, 'cekirge').etki.uretim.carpan, 0.4);
});

test('yangın: bırak yansın 1–2 bina hasarı; söndür hasarsız (odun + huzur bedeli)', () => {
  for (let t = 1; t <= 10; t++) {
    const d = binali(aktif('yangin', { tur: 20, rng: rngBaslat(t), kaynaklar: { odun: 20 } }), 5);
    const yan = olayCoz(d, 1).durum.binalar.filter((b) => b.hasarli).length;
    assert.ok(yan >= 1 && yan <= 2, `tohum ${t}: ${yan}`);
    const son = olayCoz(d, 0).durum;
    assert.equal(son.binalar.filter((b) => b.hasarli).length, 0);
    assert.equal(son.kaynaklar.odun, 15);
  }
});

test('deprem: kaldır en çok 1 hasar, bekle 1–2 hasar + huzur−; kıtlık: avlan yiyecek verir', () => {
  for (let t = 1; t <= 10; t++) {
    const d = binali(aktif('deprem', { cag: 'tasdevri', tur: 30, rng: rngBaslat(t), kaynaklar: { tas: 20, odun: 20 } }), 4);
    assert.ok(olayCoz(d, 0).durum.binalar.filter((b) => b.hasarli).length <= 1);
    const bek = olayCoz(d, 1).durum;
    assert.ok(bek.binalar.filter((b) => b.hasarli).length >= 1);
    assert.ok(bek.huzur < d.huzur);
  }
  const k = aktif('kitlik', { tur: 20, kaynaklar: { yiyecek: 0 } });
  assert.equal(olayCoz(k, 3).durum.kaynaklar.yiyecek, 8);
  assert.ok(olayCoz(k, 1).hata); // deri yok → komşudan alınamaz
});

test('zorluk: kotuOlay çarpanı (Çok Zor ağırlık > Kolay); kurtarma yalnız Kolay', () => {
  const o = OLAY.yangin;
  assert.ok(olayAgirligi(durum({ zorluk: 'cokzor' }), o) > olayAgirligi(durum({ zorluk: 'kolay' }), o));
  assert.equal(olayAgirligi(durum({ zorluk: 'normal' }), OLAY.bereketli_calilik), olayAgirligi(durum({ zorluk: 'cokzor' }), OLAY.bereketli_calilik));
  for (const zorluk of ['kolay', 'normal', 'zor', 'cokzor']) {
    const d = adimOlay(durum({ tur: 10, acTur: 2, zorluk, kaynaklar: { yiyecek: 0 } }));
    assert.equal(d.olay.aktif?.id === 'komsu_yardimi', zorluk === 'kolay', zorluk);
  }
});

test('tek-kriz: aktif tehdit varken kötü olay havuz dışı; iyi olay kalır', () => {
  const d = binali(durum({ cag: 'bronz', nufus: 20, kaynaklar: { yiyecek: 0 } }), 5);
  assert.ok(uygunOlaylar(d, 'rastgele', YAZ).some((o) => o.kotu));
  const t = { ...d, tehdit: { ...(d.tehdit || {}), aktif: { id: 'haydutlar' } } };
  const havuz = uygunOlaylar(t, 'rastgele', YAZ);
  assert.equal(havuz.filter((o) => o.kotu).length, 0);
});

test('aynı tohum = aynı sonuç', () => {
  const kur = () => binali(durum({ cag: 'antik', tur: 30, nufus: 20, rng: rngBaslat(42), kaynaklar: { yiyecek: 0 } }), 5);
  const a = adimOlay(kur()), b = adimOlay(kur());
  assert.deepEqual(a.olay, b.olay);
  if (a.olay.aktif) assert.deepEqual(olayCoz(a, 0).durum.binalar, olayCoz(b, 0).durum.binalar);
  const y = (t) => olayCoz(binali(aktif('yangin', { tur: 20, rng: rngBaslat(t) }), 5), 1).durum.binalar;
  assert.deepEqual(y(7), y(7));
});
