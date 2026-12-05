// R01: kayıt yazma hatalarına dayanıklılık ve Oyun denetçisinin kayıt davranışı.
import test from 'node:test';
import assert from 'node:assert/strict';
import { yeniOyun } from '../src/core/oyun_durumu.js';
import { turIlerletVeKaydet, ANAHTARLAR, oku, yuvaAnahtarlari } from '../src/save/kayit.js';
import { Oyun } from '../src/ui/oyun.js';

const mapDepo = (m = new Map()) => ({ m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) });
const firlatanDepo = (ilk = null) => ({ getItem: () => ilk, setItem: () => { throw new Error('QuotaExceededError'); } });

test('oku: bozuk kayıt yedeklenemezse fırlatmaz, yeni oyun ve hata iletisi döner', () => {
  const r = oku(firlatanDepo('{bozuk json'), ANAHTARLAR.otomatik, 5);
  assert.ok(r.durum);
  assert.equal(r.durum.tur, yeniOyun(5).tur);
  assert.match(r.hata, /bozuk kayıt yedeklenemedi/);
});

test('turIlerletVeKaydet: yazma hatasında fırlatmaz, kayitHatasi ve ilerlemiş durum döner', () => {
  const d = yeniOyun(2);
  const r = turIlerletVeKaydet(firlatanDepo(), d);
  assert.ok(!r.hata);
  assert.equal(r.kayitHatasi, true);
  assert.equal(r.durum.tur, d.tur + 1);
});

test('Oyun.mevsimSonu: YENİ durum kaydedilir', () => {
  const depo = mapDepo();
  const oyun = new Oyun(depo);
  oyun.ata(yeniOyun(2));
  const r = oyun.mevsimSonu();
  assert.ok(!r.hata, r.hata);
  assert.ok(oyun.durum.tur > 1);
  // G2: Oyun otomatik kaydı aktif yuvaya (varsayılan 1) yazar.
  assert.equal(JSON.parse(depo.getItem(yuvaAnahtarlari(1).otomatik)).tur, oyun.durum.tur);
});

test('Oyun.gunuBitir: kayıt hatası yalnız bir kez bildirilir, oyun ilerler; düzelince bayrak sessizce iner', () => {
  const depo = mapDepo();
  let bozuk = false;
  const asil = depo.setItem;
  depo.setItem = (k, v) => { if (bozuk) throw new Error('dolu'); return asil(k, v); };
  const oyun = new Oyun(depo);
  const hatalar = [];
  oyun.dinle((tip, veri) => { if (tip === 'hata') hatalar.push(veri); });
  oyun.ata(yeniOyun(2));
  bozuk = true;
  const t0 = oyun.durum.tur;
  assert.ok(!oyun.gunuBitir().hata);
  assert.ok(!oyun.gunuBitir().hata);
  assert.equal(hatalar.length, 1);
  assert.equal(oyun.kayitHatasi, true);
  assert.equal(oyun.durum.tur, t0 + 2);
  bozuk = false;
  assert.equal(oyun.kaydetSessiz(), true);
  assert.equal(oyun.kayitHatasi, false);
  assert.equal(hatalar.length, 1);
});
