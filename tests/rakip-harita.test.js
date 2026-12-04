// R08a: rakip keşfi (sis açılınca), karo sahibi yardımcısı, rakip toprağında inşa yasağı, oyuncuya yakın toprak sınırı.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rakipKaroSahibi, adimRakip, RAKIP_OYUNCU_PAYI } from '../src/core/rakip.js';
import { yeniOyun } from '../src/core/oyun_durumu.js';
import { kesifUygula, kesifli } from '../src/world/kesif.js';
import { yerUygunMu, uygunYerler } from '../src/world/yerlestir.js';
import { merkezNokta } from '../src/world/harita.js';
import { BINALAR } from '../src/data/binalar.js';
import { MEVSIM_TUR } from '../src/data/denge.js';

const rakip = (id, x, y, toprak, ek = {}) => ({
  id, ad: 'Halk ' + id, kisilik: 'baris', cag: 'gocebe', nufus: 10, guc: 10, merkez: { x, y }, toprak,
  iliski: 0, durum: 'barış', niyet: null, kesfedildi: false, ...ek,
});
const oyun = (rakipler) => ({ ...yeniOyun(42), rakipler });

test('rakipKaroSahibi: Öklid toprak, null ve deterministik çakışma', () => {
  const d = { rakipler: [rakip('b', 10, 10, 3), rakip('a', 16, 10, 3)] };
  assert.equal(rakipKaroSahibi(d, 10, 10).id, 'b');
  assert.equal(rakipKaroSahibi(d, 10, 13).id, 'b');
  assert.equal(rakipKaroSahibi(d, 12, 12).id, 'b'); // 4+4 ≤ 9
  assert.equal(rakipKaroSahibi(d, 13, 13), null); // Chebyshev'de içeride, Öklid'de dışarıda
  assert.equal(rakipKaroSahibi(d, 14, 10).id, 'a'); // çakışma: daha yakın merkez
  assert.equal(rakipKaroSahibi(d, 13, 10).id, 'a'); // eşit uzaklık: küçük id
  const ters = { rakipler: [...d.rakipler].reverse() };
  assert.equal(rakipKaroSahibi(ters, 13, 10).id, 'a');
  assert.equal(rakipKaroSahibi(d, 30, 30), null);
  assert.equal(rakipKaroSahibi({}, 1, 1), null);
});

test('keşif: yeni açılan toprak karosu rakibi keşfettirir ve bildirim yazar', () => {
  const d = oyun([rakip('r1', 2, 2, 3), rakip('r2', 2, 40, 3)]);
  assert.equal(kesifli(d, 2, 2), false);
  const bil = [];
  const r = kesifUygula(d, { x: 7.5, y: 2.5 }, 2, bil); // x 5..9 açılır; (5,2) toprakta, merkez açılmaz
  assert.equal(kesifli(d, 2, 2), false);
  assert.deepEqual(r.rakipler, ['r1']);
  assert.equal(d.rakipler[0].kesfedildi, true);
  assert.equal(d.rakipler[1].kesfedildi, false);
  const b = bil.find((x) => x.kod === 'rakip_kesif');
  assert.ok(b && b.metin === 'Halk r1 ile karşılaştınız! Komşu bir halk.');
});

test('keşif: merkez karosu açılınca (toprak 0) keşfedilir', () => {
  const d = oyun([rakip('r1', 3, 50, 0)]);
  kesifUygula(d, { x: 3.5, y: 50.5 }, 1);
  assert.equal(d.rakipler[0].kesfedildi, true);
});

test('keşif: zaten açık karolar yeniden görülünce keşif olmaz', () => {
  const d = oyun([rakip('r1', 2, 2, 3)]);
  kesifUygula(d, { x: 2.5, y: 2.5 }, 4);
  assert.equal(d.rakipler[0].kesfedildi, true);
  d.rakipler = [{ ...d.rakipler[0], kesfedildi: false }];
  const bil = [];
  const r = kesifUygula(d, { x: 2.5, y: 2.5 }, 4, bil);
  assert.equal(r.acilan, 0);
  assert.deepEqual(r.rakipler, []);
  assert.equal(d.rakipler[0].kesfedildi, false);
  assert.equal(bil.length, 0);
});

test('yerleşim: ayak izinin herhangi bir karosu rakip toprağındaysa reddedilir', () => {
  const g = yeniOyun(42);
  const bina = BINALAR.find((b) => b.boyut[0] === 2 && b.boyut[1] === 2 && b.tur !== 'merkez'
    && uygunYerler({ ...g, rakipler: [] }, b.id).length);
  assert.ok(bina, '2×2 yerleşebilir bina bulunmalı');
  const [x, y] = uygunYerler({ ...g, rakipler: [] }, bina.id)[0];
  // Merkez (x+4, y+1): toprak 3 yalnız (x+1, y+1) köşesine değer.
  const ic = oyun([rakip('r1', x + 4, y + 1, 3)]);
  const h = yerUygunMu(ic, bina.id, x, y);
  assert.match(h, /toprağı/);
  assert.ok(!uygunYerler(ic, bina.id).some(([a, b]) => a === x && b === y));
  const dis = oyun([rakip('r1', x + 4, y + 1, 2)]);
  assert.equal(yerUygunMu(dis, bina.id, x, y), null);
});

test('adimRakip: toprak oyuncu merkezine PAY karodan yakın büyümez', () => {
  const g = yeniOyun(42);
  const m = merkezNokta(g);
  const yakin = rakip('yakin', Math.floor(m.x + 10), Math.floor(m.y), 2, { nufus: 100 });
  const uzak = rakip('uzak', Math.floor(m.x + 25), Math.floor(m.y), 2, { nufus: 100 });
  const d = { ...g, tur: MEVSIM_TUR * 4, rakipler: [yakin, uzak] };
  const s = adimRakip(d);
  const sinir = Math.floor(Math.hypot(yakin.merkez.x + 0.5 - m.x, yakin.merkez.y + 0.5 - m.y) - RAKIP_OYUNCU_PAYI);
  assert.ok(sinir <= 2);
  assert.equal(s.rakipler[0].toprak, 2);
  assert.equal(s.rakipler[1].toprak, 3);
  assert.equal(d.rakipler[0].toprak, 2); // girdi değişmez
});
