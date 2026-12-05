// G3: takasOnizleme — kilit nedenleri, enCok (stok / tur sınırı / depo boşluğu / ver katı), alinan/tasan, takasYap ile tutarlı hata.
import test from 'node:test';
import assert from 'node:assert/strict';
import { takasOnizleme, takasYap } from '../src/core/komutlar.js';
import { depoTavani } from '../src/core/yardimci.js';
import { durum, binaEkle, K } from './yardimci/durum.js';

const pazarli = (kaynaklar = { yiyecek: 0, odun: 60, tas: 0, deri: 0, kil: 0 }, ek = {}) =>
  binaEkle(durum({ cag: 'bronz', tur: 30, kaynaklar, ...ek }), 'pazar_yeri', K + 4, K + 4);

test('takasOnizleme: kilit nedenleri (Pazar yok / ticaret kapalı / tur sınırı / olay)', () => {
  const yok = takasOnizleme(durum({ cag: 'bronz' }), 'odun', 'kil', 3);
  assert.match(yok.kilit, /Pazar Yeri yok/);
  assert.equal(yok.oran, null);
  assert.equal(yok.enCok, 0);
  const d = pazarli();
  const acik = takasOnizleme(d, 'odun', 'kil', 3);
  assert.equal(acik.kilit, null);
  assert.deepEqual(acik.oran, { ver: 3, al: 2 });
  assert.equal(acik.kalan, 20);
  const kapali = { ...d, degistiriciler: [{ id: 'karantina', kalan: 2, etki: { ticaretKapali: true } }] };
  assert.match(takasOnizleme(kapali, 'odun', 'kil', 3).kilit, /kapalı/);
  const dolu = { ...d, istatistik: { ...d.istatistik, takas: { tur: 30, verilen: 18 } } };
  const p = takasOnizleme(dolu, 'odun', 'kil', 3);
  assert.equal(p.kalan, 2);
  assert.match(p.kilit, /sınırı doldu/);
  assert.equal(p.enCok, 0);
  assert.equal(takasOnizleme({ ...dolu, tur: 31 }, 'odun', 'kil', 3).kilit, null); // yeni tur: sınır sıfırlanır
  const olayli = { ...d, olay: { ...d.olay, aktif: { id: 'firtina' } } };
  assert.match(takasOnizleme(olayli, 'odun', 'kil', 3).kilit, /bekleyen olayı çöz/);
});

test('takasOnizleme: enCok stok, tur sınırı, depo boşluğu ve ver katıyla sınırlı', () => {
  // stok: 10 odun → 9 (3'ün katı)
  assert.equal(takasOnizleme(pazarli({ odun: 10, kil: 0 }), 'odun', 'kil', 3).enCok, 9);
  // tur sınırı: 60 odun, sınır 20 → 18
  assert.equal(takasOnizleme(pazarli(), 'odun', 'kil', 3).enCok, 18);
  const d = pazarli();
  assert.equal(takasOnizleme({ ...d, istatistik: { ...d.istatistik, takas: { tur: 30, verilen: 10 } } }, 'odun', 'kil', 3).enCok, 9);
  // depo boşluğu: kilde 3 boşluk → en çok 1 paket (3 ver → 2 al) sığar
  const tavan = depoTavani(d, 'kil');
  const dar = pazarli({ odun: 60, kil: tavan - 3 });
  assert.equal(takasOnizleme(dar, 'odun', 'kil', 3).enCok, 3);
  // depo dolu → 0
  assert.equal(takasOnizleme(pazarli({ odun: 60, kil: tavan }), 'odun', 'kil', 3).enCok, 0);
  // geçersiz kaynak / aynı kaynak → 0
  assert.equal(takasOnizleme(d, 'odun', 'odun', 3).enCok, 0);
  assert.equal(takasOnizleme(d, 'odun', 'mermer', 3).enCok, 0);
});

test('takasOnizleme: alinan ve depo taşması (tasan); takasYap ile aynı sonuç', () => {
  const d = pazarli();
  const p = takasOnizleme(d, 'odun', 'kil', 15);
  assert.equal(p.alinan, 10);
  assert.equal(p.tasan, 0);
  assert.equal(p.hata, null);
  assert.equal(takasYap(d, 'odun', 'kil', 15).alinan, p.alinan);
  const tavan = depoTavani(d, 'kil');
  const dar = pazarli({ odun: 60, kil: tavan - 3 });
  const t = takasOnizleme(dar, 'odun', 'kil', 9);
  assert.equal(t.alinan, 6);
  assert.equal(t.tasan, 3);
  assert.equal(t.hata, null); // takasYap engellemez; fazla boşa gider
  assert.equal(takasYap(dar, 'odun', 'kil', 9).durum.kaynaklar.kil, tavan);
  assert.equal(takasOnizleme(d, 'odun', 'kil', 2).alinan, 1);
});

test('takasOnizleme.hata her girdide takasYap hatasıyla aynı', () => {
  const d = pazarli({ yiyecek: 4, odun: 25, tas: 7, deri: 1, kil: 0 });
  const kapali = { ...d, degistiriciler: [{ id: 'k', kalan: 1, etki: { ticaretKapali: true } }] };
  const olayli = { ...d, olay: { ...d.olay, aktif: { id: 'firtina' } } };
  const yari = { ...d, istatistik: { ...d.istatistik, takas: { tur: 30, verilen: 14 } } };
  const durumlar = [d, kapali, olayli, yari, durum({ cag: 'bronz' })];
  const kaynaklar = ['yiyecek', 'odun', 'tas', 'deri', 'kil', 'mermer', 'yok'];
  const miktarlar = [0, 1, 2, 3, 6, 7, 9, 21, 30, -3, 2.5];
  let tohum = 7;
  const sec = (dizi) => { tohum = (tohum * 1103515245 + 12345) % 2147483648; return dizi[tohum % dizi.length]; };
  for (let i = 0; i < 300; i++) {
    const s = sec(durumlar), ver = sec(kaynaklar), al = sec(kaynaklar), m = sec(miktarlar);
    const beklenen = takasYap(s, ver, al, m).hata ?? null;
    assert.equal(takasOnizleme(s, ver, al, m).hata, beklenen, `${ver}→${al} ×${m}`);
  }
});
