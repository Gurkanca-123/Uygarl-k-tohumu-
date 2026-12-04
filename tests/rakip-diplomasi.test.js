// R09: rakip diplomasisi komutları (saf, hatada değişmez).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { yeniOyun } from '../src/core/oyun_durumu.js';
import {
  rakipTeklifCevapla, rakipHediyeVer, rakipBarisIste, rakipSavasIlan, rakipIttifakTeklif, durumuIliskiyeGoreAyarla,
} from '../src/core/rakip.js';

// rakip_1 keşfedilmiş, istenen alanlarla; rakip_2 keşfedilmemiş.
function kur(alan = {}, kaynaklar = {}) {
  const d = yeniOyun(7);
  d.rakipler[0] = { ...d.rakipler[0], kesfedildi: true, iliski: 0, durum: 'baris', niyet: null, ...alan };
  d.rakipler[1] = { ...d.rakipler[1], kesfedildi: false };
  d.kaynaklar = { ...d.kaynaklar, yiyecek: 20, odun: 20, ...kaynaklar };
  return d;
}
const R = 'rakip_1';
const niyet = (d, tur, ek = {}) => ({ tur, dogus: d.tur, bitis: d.tur + 10, ver: null, iste: null, ...ek });
const hataVe = (d, r) => { assert.ok(r.hata, 'hata beklenir'); assert.equal(r.durum, d); assert.deepEqual(r.durum, structuredClone(d)); };

test('geçersiz/keşfedilmemiş rakip → hata, durum değişmez', () => {
  const d = kur();
  const once = structuredClone(d);
  for (const id of ['yok', 'rakip_2']) {
    for (const r of [rakipSavasIlan(d, id), rakipHediyeVer(d, id, 'odun', 5), rakipBarisIste(d, id),
      rakipIttifakTeklif(d, id), rakipTeklifCevapla(d, id, true)]) hataVe(d, r);
  }
  assert.deepEqual(d, once);
});

test('ticaret teklifi: kabul öder/alır +8, red −3, yetersiz kaynak hata', () => {
  const d = kur({ iliski: 10 });
  d.rakipler[0].niyet = niyet(d, 'ticaret_teklifi', { ver: { kaynak: 'odun', miktar: 6 }, iste: { kaynak: 'yiyecek', miktar: 6 } });
  const once = structuredClone(d);
  const k = rakipTeklifCevapla(d, R, true);
  assert.equal(k.hata, undefined);
  assert.equal(k.durum.kaynaklar.yiyecek, 14);
  assert.equal(k.durum.kaynaklar.odun, 26);
  assert.equal(k.durum.rakipler[0].iliski, 18);
  assert.equal(k.durum.rakipler[0].niyet, null);
  assert.deepEqual(d, once, 'girdi değişmez');
  const r = rakipTeklifCevapla(d, R, false);
  assert.equal(r.durum.rakipler[0].iliski, 7);
  assert.equal(r.durum.kaynaklar.yiyecek, 20);
  const az = structuredClone(d); az.kaynaklar.yiyecek = 3;
  const h = rakipTeklifCevapla(az, R, true);
  hataVe(az, h);
  assert.match(h.hata, /Yeterli/);
});

test('hediye, haraç, ittifak teklifleri', () => {
  let d = kur();
  d.rakipler[0].niyet = niyet(d, 'hediye', { ver: { kaynak: 'odun', miktar: 3 } });
  let r = rakipTeklifCevapla(d, R, true);
  assert.equal(r.durum.kaynaklar.odun, 23); assert.equal(r.durum.rakipler[0].iliski, 5);
  assert.equal(rakipTeklifCevapla(d, R, false).durum.rakipler[0].iliski, -2);

  d = kur();
  d.rakipler[0].niyet = niyet(d, 'harac_talebi', { iste: { kaynak: 'yiyecek', miktar: 10 } });
  r = rakipTeklifCevapla(d, R, true);
  assert.equal(r.durum.kaynaklar.yiyecek, 10); assert.equal(r.durum.rakipler[0].durum, 'harac'); assert.equal(r.durum.rakipler[0].iliski, 5);
  r = rakipTeklifCevapla(d, R, false);
  assert.equal(r.durum.rakipler[0].iliski, -15); assert.equal(r.durum.rakipler[0].durum, 'baris');

  d = kur({ iliski: 60 });
  d.rakipler[0].niyet = niyet(d, 'ittifak_teklifi');
  r = rakipTeklifCevapla(d, R, true);
  assert.equal(r.durum.rakipler[0].durum, 'ittifak'); assert.equal(r.durum.rakipler[0].iliski, 75);
  assert.equal(rakipTeklifCevapla(d, R, false).durum.rakipler[0].iliski, 55);
});

test('niyet yok / süresi dolmuş / tehdit → hata', () => {
  const d = kur();
  hataVe(d, rakipTeklifCevapla(d, R, true));
  const eski = kur(); eski.rakipler[0].niyet = { ...niyet(eski, 'hediye'), bitis: eski.tur };
  hataVe(eski, rakipTeklifCevapla(eski, R, true));
  for (const tur of ['akin', 'savas_ilan']) {
    const t = kur(); t.rakipler[0].niyet = niyet(t, tur);
    const r = rakipTeklifCevapla(t, R, false);
    hataVe(t, r);
    assert.match(r.hata, /tehdit/);
  }
});

test('hediye ver: ilişki += min(15, ceil(m/3)), sınır 100, geçersiz miktar/kaynak', () => {
  const d = kur();
  assert.equal(rakipHediyeVer(d, R, 'odun', 5).durum.rakipler[0].iliski, 2);
  const r = rakipHediyeVer(d, R, 'odun', 20);
  assert.equal(r.durum.rakipler[0].iliski, 7); assert.equal(r.durum.kaynaklar.odun, 0);
  const cok = kur({}, { odun: 48 }); // ceil(48/3)=16 → 15 ile sınırlı
  assert.equal(rakipHediyeVer(cok, R, 'odun', 48).durum.rakipler[0].iliski, 15);
  const ust = kur({ iliski: 95 });
  assert.equal(rakipHediyeVer(ust, R, 'odun', 18).durum.rakipler[0].iliski, 100);
  hataVe(d, rakipHediyeVer(d, R, 'odun', 21));
  hataVe(d, rakipHediyeVer(d, R, 'odun', 0));
  hataVe(d, rakipHediyeVer(d, R, 'odun', 2.5));
  hataVe(d, rakipHediyeVer(d, R, 'yokkaynak', 5));
});

test('savaş ilanı, barış isteme, ittifak teklifi', () => {
  const d = kur({ iliski: 0, durum: 'ittifak' });
  const s = rakipSavasIlan(d, R);
  assert.equal(s.durum.rakipler[0].durum, 'savas'); assert.equal(s.durum.rakipler[0].iliski, -40);
  hataVe(s.durum, rakipSavasIlan(s.durum, R));
  hataVe(d, rakipBarisIste(d, R)); // savaşta değil
  const b = rakipBarisIste(s.durum, R);
  assert.equal(b.durum.rakipler[0].durum, 'gergin'); assert.equal(b.durum.rakipler[0].iliski, -30);
  const kotu = kur({ iliski: -50, durum: 'savas' });
  const h = rakipBarisIste(kotu, R);
  hataVe(kotu, h); assert.match(h.hata, /barışa yanaşmıyor; önce hediye gönderin/);
  const sinir = kur({ iliski: -100 });
  assert.equal(rakipSavasIlan(sinir, R).durum.rakipler[0].iliski, -100);

  const az = kur({ iliski: 49 });
  const ih = rakipIttifakTeklif(az, R);
  hataVe(az, ih); assert.match(ih.hata, /50/);
  hataVe(s.durum, rakipIttifakTeklif(s.durum, R));
  assert.equal(rakipIttifakTeklif(kur({ iliski: 50 }), R).durum.rakipler[0].durum, 'ittifak');
});

test('durumuIliskiyeGoreAyarla', () => {
  assert.equal(durumuIliskiyeGoreAyarla({ iliski: -21, durum: 'baris' }).durum, 'gergin');
  assert.equal(durumuIliskiyeGoreAyarla({ iliski: -20, durum: 'gergin' }).durum, 'baris');
  for (const s of ['savas', 'ittifak', 'harac']) assert.equal(durumuIliskiyeGoreAyarla({ iliski: -90, durum: s }).durum, s);
  assert.equal(durumuIliskiyeGoreAyarla({ iliski: 250, durum: 'baris' }).iliski, 100);
  // hediye reddi sonrası eşik altına düşünce gergin
  const d = kur({ iliski: -19 });
  d.rakipler[0].niyet = niyet(d, 'hediye');
  assert.equal(rakipTeklifCevapla(d, R, false).durum.rakipler[0].durum, 'gergin');
});
