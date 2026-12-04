// R08b: rakip kasabası planı (saf) + RakipCizim yeniden kurma anahtarı (model kurucu taklit edilir).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { yeniOyun } from '../src/core/oyun_durumu.js';
import { CAGLAR } from '../src/data/caglar.js';
import { BINALAR } from '../src/data/binalar.js';
import { rakipKasabaPlani, rakipKaroKumesi, konutSayisi, RAKIP_KONUT_TAVAN } from '../src/render/rakip_plan.js';
import { RakipCizim } from '../src/render/rakip.js';

const BINA = Object.fromEntries(BINALAR.map((b) => [b.id, b]));
const d0 = yeniOyun(7);
const kesifli = (d, ek = {}) => ({ ...d, rakipler: d.rakipler.map((r) => ({ ...r, kesfedildi: true, ...ek })) });

test('plan deterministik; konut sayısı nüfus formülüne uyar ve tavanlıdır', () => {
  const d = kesifli(d0);
  const r = d.rakipler[0];
  assert.deepEqual(rakipKasabaPlani(r, d), rakipKasabaPlani({ ...r }, { ...d }));
  assert.equal(konutSayisi(8), 4);
  assert.equal(konutSayisi(1000), RAKIP_KONUT_TAVAN);
  const cag = CAGLAR.find((c) => c.id === r.cag);
  for (const nufus of [0, 8, 30, 100]) {
    const plan = rakipKasabaPlani({ ...r, nufus }, d);
    const konut = plan.filter((p) => p.id === cag.konut).length;
    assert.ok(konut <= konutSayisi(nufus) && konut >= 1, `nufus ${nufus}: ${konut}`);
    assert.ok(plan.length <= 1 + RAKIP_KONUT_TAVAN + 3);
  }
});

test('çağ binaları CAGLAR tablosuna uyar (merkez merkezde, konut çağın konutu)', () => {
  const d = kesifli(d0);
  for (const cag of CAGLAR) {
    const r = { ...d.rakipler[1], cag: cag.id, nufus: 40, toprak: 6 };
    const plan = rakipKasabaPlani(r, d);
    assert.equal(plan[0].id, cag.merkez);
    const [g, h] = BINA[cag.merkez].boyut;
    assert.equal(plan[0].x + g / 2, r.merkez.x + (g % 2) / 2);
    assert.equal(plan[0].y + h / 2, r.merkez.y + (h % 2) / 2);
    for (const p of plan.slice(1)) {
      assert.equal(BINA[p.id].cag, cag.id);
      assert.ok(p.id === cag.konut || BINA[p.id].tur === 'savunma', p.id);
    }
    // çakışma yok
    const dolu = new Set();
    for (const p of plan) {
      const [bg, bh] = BINA[p.id].boyut;
      for (let j = 0; j < bh; j++) for (let i = 0; i < bg; i++) {
        const k = `${p.x + i},${p.y + j}`;
        assert.ok(!dolu.has(k), `çakışma ${k}`); dolu.add(k);
      }
    }
  }
});

test('keşfedilmemiş rakip: plan boş, sahnede kasaba/sınır yok', () => {
  assert.equal(d0.rakipler.every((r) => !r.kesfedildi), true);
  for (const r of d0.rakipler) assert.deepEqual(rakipKasabaPlani(r, d0), []);
  const grup = new THREE.Group();
  const c = new RakipCizim(grup, { modelKur: () => new THREE.Group(), temizle: () => {} });
  c.guncelle(d0);
  assert.equal(grup.children.length, 0);
});

test('anahtar değişince yeniden kurar, değişmezse kurmaz', () => {
  const grup = new THREE.Group();
  let kurulan = 0;
  const c = new RakipCizim(grup, { modelKur: () => { kurulan++; return new THREE.Group(); }, temizle: () => {} });
  const d = kesifli(d0);
  assert.equal(c.guncelle(d), true);
  assert.equal(grup.children.length, d.rakipler.length);
  const ilk = kurulan;
  assert.ok(ilk > 0);
  assert.ok(grup.children.every((k) => k.children.some((m) => m.isLineLoop)));
  assert.equal(c.guncelle({ ...d, tur: d.tur + 1 }), false);
  assert.equal(kurulan, ilk);
  const d2 = { ...d, rakipler: d.rakipler.map((r, i) => (i === 0 ? { ...r, nufus: r.nufus + 30 } : r)) };
  assert.equal(c.guncelle(d2), true);
  assert.ok(kurulan > ilk);
  assert.equal(grup.children.length, d.rakipler.length);
});

test('S2: rakip karo kümesi = keşfedilmiş kasaba ayak izi + 1 karo pay; keşfedilmemişte boş', () => {
  assert.equal(rakipKaroKumesi(d0.rakipler, d0).size, 0);
  const d = kesifli(d0);
  const k0 = rakipKaroKumesi(d.rakipler, d, 0), k1 = rakipKaroKumesi(d.rakipler, d);
  let bina = 0;
  for (const r of d.rakipler) for (const p of rakipKasabaPlani(r, d)) {
    const [g, h] = BINA[p.id].boyut;
    for (let y = p.y; y < p.y + h; y++) for (let x = p.x; x < p.x + g; x++) { assert.ok(k0.has(`${x},${y}`)); bina++; }
    assert.ok(k1.has(`${p.x - 1},${p.y - 1}`) && k1.has(`${p.x + g},${p.y + h}`));
  }
  assert.equal(k0.size, bina); // plan çakışmasız → pay 0'da yalnız ayak izi
  assert.ok(k1.size > k0.size);
});
