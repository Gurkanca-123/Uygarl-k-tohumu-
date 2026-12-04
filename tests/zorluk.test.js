// R12a: dört zorluk düzeyi (kolay/normal/zor/cokzor) — veri, göç, ekonomi çarpanları, merhamet.
import test from 'node:test';
import assert from 'node:assert/strict';
import { durum, binaEkle, K } from './yardimci/durum.js';
import { yeniOyun } from '../src/core/oyun_durumu.js';
import { hamUretimHesapla } from '../src/core/uretim.js';
import { yiyecekIhtiyaci } from '../src/core/tuketim.js';
import { tehditGucu, TEHDIT } from '../src/core/tehdit.js';
import { goc4to5, serialize, yukle } from '../src/save/kayit.js';
import { ZORLUK, VARSAYILAN_ZORLUK, MERHAMET_ZORLUK, BASLANGIC_KAYNAK } from '../src/data/denge.js';
import { RAKIP_ZORLUK } from '../src/data/rakipler.js';

const ANAHTARLAR = ['kolay', 'normal', 'zor', 'cokzor'];
const ALANLAR = ['ad', 'sira', 'turler', 'siklik', 'guc', 'uyariEk', 'kayip', 'kayipTavan', 'olum', 'hasarMax',
  'haracKademe', 'yenilgi', 'merhamet', 'baslangic', 'uretim', 'tuketim', 'kotuOlay', 'kurtarma', 'aciklama'];

test('ZORLUK: yalnız 4 anahtar, tüm alanlar, sıra 0..3, mvp yok', () => {
  assert.deepEqual(Object.keys(ZORLUK), ANAHTARLAR);
  assert.deepEqual(Object.keys(RAKIP_ZORLUK), ANAHTARLAR);
  ANAHTARLAR.forEach((id, i) => {
    const z = ZORLUK[id];
    for (const a of ALANLAR) assert.ok(a in z, `${id}.${a}`);
    assert.equal(z.sira, i);
    assert.equal(z.mvp, undefined);
    assert.equal(typeof z.aciklama, 'string');
    assert.ok(Number.isFinite(RAKIP_ZORLUK[id].saldiri));
  });
  assert.equal(VARSAYILAN_ZORLUK, 'normal');
  assert.equal(MERHAMET_ZORLUK, 'kolay');
  assert.equal(ZORLUK.kolay.yenilgi, false);
  assert.ok(ANAHTARLAR.filter((id) => id !== 'kolay').every((id) => ZORLUK[id].yenilgi && !ZORLUK[id].kurtarma));
  assert.deepEqual(ANAHTARLAR.map((id) => ZORLUK[id].merhamet), [true, false, false, false]);
});

test('göç 4→5: barisci/rahat → kolay, diğerleri aynen; kayıt yüklemede uygulanır', () => {
  assert.equal(goc4to5({ zorluk: 'barisci' }).zorluk, 'kolay');
  assert.equal(goc4to5({ zorluk: 'rahat' }).zorluk, 'kolay');
  assert.equal(goc4to5({ zorluk: 'normal' }).zorluk, 'normal');
  assert.equal(goc4to5({ zorluk: 'zor' }).zorluk, 'zor');
  for (const [eski, yeni] of [['barisci', 'kolay'], ['rahat', 'kolay'], ['zor', 'zor']]) {
    const v4 = JSON.parse(serialize(yeniOyun(7)));
    v4.surum = 4; v4.zorluk = eski;
    const r = yukle(JSON.stringify(v4));
    assert.equal(r.surum, 5);
    assert.equal(r.zorluk, yeni);
  }
});

test('başlangıç kaynakları zorluk çarpanıyla yuvarlanır', () => {
  for (const id of ANAHTARLAR) {
    const d = yeniOyun(5, { zorluk: id });
    for (const [k, v] of Object.entries(BASLANGIC_KAYNAK)) assert.equal(d.kaynaklar[k], Math.round(v * ZORLUK[id].baslangic), `${id}.${k}`);
  }
  assert.ok(yeniOyun(5, { zorluk: 'kolay' }).kaynaklar.yiyecek > yeniOyun(5, { zorluk: 'cokzor' }).kaynaklar.yiyecek);
});

test('üretim çarpanı: kolay > normal > cokzor; vergi sikkesi etkilenmez; toplam = parçalar', () => {
  let t = durum({ nufus: 6, atama: { 'serbest:toplayici': 6 } });
  t = binaEkle(t, 'oduncu_kampi', K + 1, K + 10, { uid: 'o' });
  const uret = (zorluk) => hamUretimHesapla({ ...t, zorluk });
  const [k, n, c] = ['kolay', 'normal', 'cokzor'].map(uret);
  assert.ok(n.toplam.yiyecek > 0);
  assert.ok(k.toplam.yiyecek > n.toplam.yiyecek && n.toplam.yiyecek > c.toplam.yiyecek);
  assert.ok(Math.abs(k.toplam.yiyecek - n.toplam.yiyecek * 1.15) < 1e-9);
  const parcaTop = Object.values(k.kaynaklar).reduce((s, p) => s + (p.yiyecek || 0), 0);
  assert.ok(Math.abs(parcaTop - k.toplam.yiyecek) < 1e-9);
  const vk = hamUretimHesapla({ ...t, zorluk: 'kolay', vergi: 'yuksek' });
  const vn = hamUretimHesapla({ ...t, zorluk: 'normal', vergi: 'yuksek' });
  assert.equal(vk.kaynaklar.vergi?.sikke, vn.kaynaklar.vergi?.sikke);
});

test('tüketim çarpanı: kolay < normal < cokzor', () => {
  const t = durum({ nufus: 10 });
  const [k, n, c] = ['kolay', 'normal', 'cokzor'].map((zorluk) => yiyecekIhtiyaci({ ...t, zorluk }));
  assert.ok(Math.abs(k - n * 0.9) < 1e-9 && Math.abs(c - n * 1.2) < 1e-9);
  assert.ok(k < n && n < c);
});

test('merhamet yalnız kolay: art arda yenilgi gücü yalnız kolayda düşürür', () => {
  const t = durum({ tur: 20 });
  const yenik = (zorluk) => ({ ...t, zorluk, tehdit: { ...t.tehdit, artArdaYenilgi: 9 } });
  for (const id of ['normal', 'zor', 'cokzor']) {
    assert.equal(tehditGucu(yenik(id), TEHDIT.kurt_surusu), tehditGucu({ ...t, zorluk: id }, TEHDIT.kurt_surusu), id);
  }
  assert.ok(tehditGucu(yenik('kolay'), TEHDIT.kurt_surusu) <= tehditGucu({ ...t, zorluk: 'kolay' }, TEHDIT.kurt_surusu));
});
