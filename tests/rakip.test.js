// R07a: rakip verisi, deterministik başlangıç, şema ve v3→v4 göçü.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  RAKIP_ADLARI, RAKIP_KISILIKLERI, RAKIP_DURUMLARI, RAKIP_NIYET_TURLERI, RAKIP_SAYI, rakipBaslangic,
} from '../src/data/rakipler.js';
import { yeniOyun } from '../src/core/oyun_durumu.js';
import { DURUM_SURUM, suz } from '../src/core/durum.js';
import { serialize, yukle, goc3to4, KAYIT_SURUM } from '../src/save/kayit.js';
import { rngBaslat } from '../src/core/rng.js';
import { karoAt, merkezNokta } from '../src/world/harita.js';
import { KAROLAR } from '../src/data/karolar.js';

const GECILIR = Object.fromEntries(KAROLAR.map((k) => [k.id, k.gecilir]));

test('rakip tabloları ve sürüm', () => {
  assert.equal(RAKIP_SAYI, 3);
  assert.deepEqual(RAKIP_KISILIKLERI.tuccar, { buyume: 1, ticaret: 1.4, saldiri: 0.8 });
  assert.deepEqual(RAKIP_DURUMLARI, ['baris', 'gergin', 'savas', 'ittifak', 'harac']);
  assert.equal(RAKIP_NIYET_TURLERI.length, 6);
  for (const c of ['gocebe', 'tasdevri', 'bronz', 'antik', 'ortacag']) assert.ok(RAKIP_ADLARI[c].length >= RAKIP_SAYI);
  assert.equal(DURUM_SURUM, 4);
  assert.equal(KAYIT_SURUM, 4);
});

test('aynı tohum → aynı rakipler ve rakipRng; oyuncu rng değişmez', () => {
  const a = yeniOyun(42);
  const b = yeniOyun(42);
  assert.deepEqual(a.rakipler, b.rakipler);
  assert.equal(a.rakipRng, b.rakipRng);
  assert.equal(a.rng, rngBaslat(42));
  assert.equal(a.rakipler.length, 3);
  assert.deepEqual(a.rakipler.map((r) => r.id), ['rakip_1', 'rakip_2', 'rakip_3']);
  for (const r of a.rakipler) {
    assert.equal(r.toprak, 2); assert.equal(r.nufus, 8); assert.equal(r.guc, 1); assert.equal(r.iliski, 0);
    assert.equal(r.durum, 'baris'); assert.equal(r.niyet, null); assert.equal(r.kesfedildi, false);
    assert.equal(r.cag, 'gocebe');
    assert.ok(RAKIP_ADLARI.gocebe.includes(r.ad));
    assert.ok(RAKIP_KISILIKLERI[r.kisilik]);
  }
  assert.equal(new Set(a.rakipler.map((r) => r.ad)).size, 3);
});

test('farklı tohumlar farklı yerleşim verir', () => {
  const imza = (t) => JSON.stringify(yeniOyun(t).rakipler.map((r) => r.merkez));
  const imzalar = new Set([1, 2, 3, 4, 5].map(imza));
  assert.ok(imzalar.size >= 4);
});

test('rakip merkezleri geçerli, geçilebilir, uzak ve ayrık', () => {
  for (const t of [1, 7, 42, 99, 1234, 2026]) {
    const d = yeniOyun(t);
    const m = merkezNokta(d);
    const n = d.harita.boyut;
    for (const r of d.rakipler) {
      const { x, y } = r.merkez;
      assert.ok(Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < n && y < n);
      assert.equal(GECILIR[karoAt(d, x, y)], true, `tohum ${t} ${r.id}`);
      assert.ok(Math.hypot(x + 0.5 - m.x, y + 0.5 - m.y) >= 12);
    }
    for (let i = 0; i < d.rakipler.length; i++) {
      for (let j = i + 1; j < d.rakipler.length; j++) {
        const p = d.rakipler[i].merkez; const q = d.rakipler[j].merkez;
        assert.ok(Math.hypot(p.x - q.x, p.y - q.y) >= 8, `tohum ${t}`);
      }
    }
  }
});

test('rakipBaslangic saf: aynı girdi aynı çıktı, çağ adı çağa uygun', () => {
  const d = yeniOyun(5);
  const a = rakipBaslangic(5, d.harita, 'bronz');
  const b = rakipBaslangic(5, d.harita, 'bronz');
  assert.deepEqual(a, b);
  assert.ok(a.rakipler.every((r) => r.cag === 'bronz' && RAKIP_ADLARI.bronz.includes(r.ad)));
});

test('şema rakip alanlarını kırpar/atar', () => {
  const v = yeniOyun(3);
  const ham = JSON.parse(JSON.stringify(v));
  ham.rakipler[0].iliski = 500;
  ham.rakipler[0].nufus = -4;
  ham.rakipler[0].guc = -1;
  ham.rakipler[1].iliski = -999;
  ham.rakipler[1].niyet = 'akin';
  ham.rakipler[2].durum = 'yok_boyle';
  ham.rakipler.push({ ...ham.rakipler[0], id: 'rakip_9' });
  ham.rakipler.push({ ...ham.rakipler[0], kisilik: 'kotu' });
  ham.rakipler.push({ ...ham.rakipler[0], cag: 'uzay' });
  ham.rakipler.push({ ...ham.rakipler[0], niyet: 'dans' });
  ham.rakipler.push({ ...ham.rakipler[0], merkez: { x: 1.5, y: 3 } });
  ham.rakipler.push({ ...ham.rakipler[0], merkez: { x: 64, y: 3 } });
  ham.rakipler.push({ ...ham.rakipler[0] }); // yinelenen kimlik
  ham.rakipRng = 'x';
  const s = suz(ham, v);
  assert.equal(s.rakipler.length, 3);
  assert.equal(s.rakipler[0].iliski, 100);
  assert.equal(s.rakipler[0].nufus, 0);
  assert.equal(s.rakipler[0].guc, 0);
  assert.equal(s.rakipler[1].iliski, -100);
  assert.equal(s.rakipler[1].niyet, 'akin');
  assert.equal(s.rakipler[2].durum, 'baris'); // geçersiz durum → varsayılan
  assert.equal(s.rakipRng, v.rakipRng);
});

test('v3→v4 göçü eski alanları korur, rakip ekler', () => {
  const d = yeniOyun(11);
  const v3 = JSON.parse(JSON.stringify(d));
  delete v3.rakipler; delete v3.rakipRng;
  v3.surum = 3; v3.tur = 37; v3.nufus = 9; v3.zorluk = 'kolay';
  const g = goc3to4(v3);
  assert.equal(g.tur, 37); assert.equal(g.nufus, 9); assert.equal(g.zorluk, 'kolay');
  assert.deepEqual(g.tehdit, v3.tehdit);
  assert.deepEqual(g.rakipler, d.rakipler);
  assert.equal(g.rakipRng, d.rakipRng);
  const y = yukle(JSON.stringify(v3));
  assert.equal(y.surum, 4); assert.equal(y.tur, 37); assert.equal(y.nufus, 9);
  assert.deepEqual(y.rakipler, d.rakipler);
  // çağ korunur
  const ileri = goc3to4({ ...v3, cag: 'antik' });
  assert.ok(ileri.rakipler.every((r) => r.cag === 'antik'));
});

test('serialize/yukle rakip durumunu korur', () => {
  const d = yeniOyun(8);
  d.rakipler = d.rakipler.map((r, i) => (i === 0 ? { ...r, iliski: -35, durum: 'gergin', niyet: 'harac_talebi', kesfedildi: true, nufus: 14, guc: 3 } : r));
  d.rakipRng = 123456;
  const y = yukle(serialize(d));
  assert.deepEqual(y.rakipler, d.rakipler);
  assert.equal(y.rakipRng, 123456);
});
