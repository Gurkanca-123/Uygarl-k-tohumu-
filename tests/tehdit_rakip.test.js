// R10: rakip akınları ve savaş — mevcut tehdit motoruna bağlı (ayrı savaş simülatörü yok).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { yeniOyun } from '../src/core/oyun_durumu.js';
import { adimRakip } from '../src/core/rakip.js';
import {
  adayTehditler, tehditVaris, haracOde, rakipTehditGucu, TEHDIT, tehditGucu,
} from '../src/core/tehdit.js';
import { savunmaHesapla } from '../src/core/savunma.js';
import { CAGLAR } from '../src/data/caglar.js';
import { RAKIP_SAVAS_ARALIK, RAKIP_TEHDIT_ILISKI } from '../src/data/rakipler.js';
import { serialize, yukle } from '../src/save/kayit.js';

const R = 'rakip_1';
// Mevsim dışı tur (niyet seçimi/rng yok), gerginlik hazır, olay yok.
function kur(alan = {}) {
  const d = yeniOyun(7);
  d.tur = 1;
  d.tehdit = { ...d.tehdit, gerginlik: 80, nefesKalan: 0, aktif: null };
  d.rakipler[0] = { ...d.rakipler[0], kesfedildi: true, iliski: -30, durum: 'gergin', niyet: null, ...alan };
  return d;
}
const akinNiyeti = (d) => ({ tur: 'akin', dogus: d.tur, bitis: d.tur + 10, ver: null, iste: null });
const aktifKur = (d, id, guc, rakipId = R) => {
  d.tehdit.aktif = { id, guc, aralik: [guc, guc], kalan: 0, tavir: 'savun', bilinen: true, erteleme: 0, tahkimat: false,
    evre: 'uyari', karar: false, elciDenendi: false, silah: 0, rakipId };
  return d;
};
const rk = (d) => d.rakipler.find((r) => r.id === R);

test('akın niyeti rakip atıflı tehdit + uyarı üretir; niyet tüketilir; rakip RNG akışı değişmez', () => {
  const d0 = kur();
  d0.rakipler[0].niyet = akinNiyeti(d0);
  const b = [];
  const d = adimRakip(d0, b);
  assert.equal(d.tehdit.aktif.id, 'rakip_akini');
  assert.equal(d.tehdit.aktif.rakipId, R);
  assert.equal(rk(d).niyet, null);
  const u = b.find((x) => x.kod === 'tehdit_uyari');
  assert.ok(u && u.metin.includes(rk(d).ad) && u.metin.includes('Rakip akını'), u?.metin);
  assert.equal(d.tehdit.rng, d0.tehdit.rng);
  assert.equal(d.rakipRng, d0.rakipRng);
  assert.equal(d0.tehdit.aktif, null, 'girdi değişmez');
});

test('savaşta her RAKIP_SAVAS_ARALIK günde rakip ordusu', () => {
  let d = kur({ durum: 'savas', iliski: -70 });
  for (let i = 1; i < RAKIP_SAVAS_ARALIK; i++) { d = adimRakip(d, []); assert.equal(d.tehdit.aktif, null, `gün ${i}`); }
  d = adimRakip(d, []);
  assert.equal(d.tehdit.aktif.id, 'rakip_ordusu');
  assert.equal(d.tehdit.aktif.rakipId, R);
  assert.equal(rk(d).savasSayac, 0);
});

test('aktif tehdit / olay / düşük gerginlik varken doğmaz; niyet bekler', () => {
  const a = kur(); a.rakipler[0].niyet = akinNiyeti(a);
  aktifKur(a, 'kurt_surusu', 3, undefined); delete a.tehdit.aktif.rakipId; a.tehdit.aktif.kalan = 2;
  const da = adimRakip(a, []);
  assert.equal(da.tehdit.aktif.id, 'kurt_surusu');
  assert.equal(rk(da).niyet.tur, 'akin');
  const o = kur(); o.rakipler[0].niyet = akinNiyeti(o); o.olay = { ...o.olay, aktif: { id: 'komsu_yardimi' } };
  assert.equal(adimRakip(o, []).tehdit.aktif, null);
  const g = kur(); g.rakipler[0].niyet = akinNiyeti(g); g.tehdit.gerginlik = 10;
  assert.equal(adimRakip(g, []).tehdit.aktif, null);
  // Savaşta yuva doluyken sayaç dolu bekler, boşalınca ordu gelir.
  const s = aktifKur(kur({ durum: 'savas', savasSayac: RAKIP_SAVAS_ARALIK }), 'kurt_surusu', 3);
  delete s.tehdit.aktif.rakipId; s.tehdit.aktif.kalan = 2;
  const s1 = adimRakip(s, []);
  assert.equal(s1.tehdit.aktif.id, 'kurt_surusu');
  s1.tehdit.aktif = null;
  assert.equal(adimRakip(s1, []).tehdit.aktif.id, 'rakip_ordusu');
});

test('güç rakip nüfusu ve zorlukla artar (kolay < cokzor); saldırgan ×1,15', () => {
  const d = kur();
  const t = TEHDIT.rakip_akini;
  const r = rk(d);
  const az = rakipTehditGucu(d, t, { ...r, nufus: 1 });
  const cok = rakipTehditGucu(d, t, { ...r, nufus: 60 });
  assert.ok(az < cok, `${az} < ${cok}`);
  const kolay = rakipTehditGucu({ ...d, zorluk: 'kolay' }, t, { ...r, nufus: 30 });
  const cokzor = rakipTehditGucu({ ...d, zorluk: 'cokzor' }, t, { ...r, nufus: 30 });
  assert.ok(kolay < cokzor, `${kolay} < ${cokzor}`);
  const sal = rakipTehditGucu(d, t, { ...r, nufus: 60, kisilik: 'saldirgan' });
  const bar = rakipTehditGucu(d, t, { ...r, nufus: 60, kisilik: 'baris' });
  assert.ok(sal >= bar);
  assert.ok(cok >= tehditGucu(d, t));
});

test('püskürtme / kısmi / yenilgi kaynak rakibin ilişkisini değiştirir; püskürtmede rakip nüfusu −%10', () => {
  const pd = aktifKur(kur({ nufus: 20 }), 'rakip_akini', 0);
  const p = structuredClone(pd);
  assert.equal(tehditVaris(p, []), 'puskurtme');
  assert.equal(rk(p).iliski, -30 + RAKIP_TEHDIT_ILISKI.puskurtme);
  assert.equal(rk(p).nufus, 18);
  assert.equal(p.tehdit.gecmis.at(-1).rakipId, R);
  assert.ok((p.tehdit.iliski.rakip || 0) < 0, 'genel rakip ilişkisi de komşudaki gibi işler (TEHDIT_PUSKURTME.iliski)');

  const y = structuredClone(aktifKur(kur(), 'rakip_akini', 9999));
  assert.equal(tehditVaris(y, []), 'yenilgi');
  assert.equal(rk(y).iliski, -30 + RAKIP_TEHDIT_ILISKI.yenilgi);

  const k = kur();
  const sav = savunmaHesapla(k);
  assert.ok(sav > 0, 'başlangıç savunması > 0');
  aktifKur(k, 'rakip_akini', sav * 1.5);
  assert.equal(tehditVaris(k, []), 'kismi');
  assert.equal(rk(k).iliski, -30 + RAKIP_TEHDIT_ILISKI.kismi);
});

test('haraç: başarılı ödeme ilişkiyi artırır; yetersiz kaynakta hata, durum değişmez', () => {
  const d = aktifKur(kur(), 'rakip_ordusu', 10);
  d.kaynaklar = { ...d.kaynaklar, yiyecek: 100 };
  const r = haracOde(d);
  assert.equal(r.hata, undefined);
  assert.equal(r.durum.tehdit.aktif, null);
  assert.equal(rk(r.durum).iliski, -30 + RAKIP_TEHDIT_ILISKI.harac);
  assert.ok(r.durum.kaynaklar.yiyecek < 100);
  assert.ok(r.bildirimler[0].metin.includes(rk(d).ad));

  const z = aktifKur(kur(), 'rakip_ordusu', 10);
  z.kaynaklar = { ...z.kaynaklar, yiyecek: 0 };
  const h = haracOde(z);
  assert.ok(h.hata && h.hata.includes('yetersiz'), h.hata);
  assert.equal(h.durum, z);
});

test('savaşta 2 ardışık püskürtme → rakip gergine döner (barışa yanaşır)', () => {
  let d = aktifKur(kur({ durum: 'savas', iliski: -45 }), 'rakip_ordusu', 0);
  tehditVaris(d, []);
  assert.equal(rk(d).durum, 'savas');
  assert.equal(rk(d).savasPuskurtme, 1);
  aktifKur(d, 'rakip_ordusu', 0);
  const b = [];
  tehditVaris(d, b);
  assert.equal(rk(d).durum, 'gergin');
  assert.equal(rk(d).savasPuskurtme, 0);
  assert.ok(b.some((x) => x.kod === 'rakip_yorgun' && x.metin.includes('savaştan yoruldu')));
  // Araya yenilgi girerse sayaç sıfırlanır.
  d = aktifKur(kur({ durum: 'savas', iliski: -45, savasPuskurtme: 1 }), 'rakip_ordusu', 9999);
  tehditVaris(d, []);
  assert.equal(rk(d).durum, 'savas');
  assert.equal(rk(d).savasPuskurtme, 0);
});

test('rakip_* normal aday havuzunda hiçbir çağda yok', () => {
  for (const c of CAGLAR) {
    const d = { ...kur(), cag: c.id };
    assert.ok(!adayTehditler(d).some((t) => t.id.startsWith('rakip_')), c.id);
  }
  assert.ok(TEHDIT.rakip_akini.yalnizRakip && TEHDIT.rakip_ordusu.yalnizRakip);
});

test('kayıt: rakipId/savaş sayaçları olmayan eski kayıt yüklenir; rakip tehdidi gidiş-dönüş', () => {
  const eski = aktifKur(kur(), 'kurt_surusu', 3);
  delete eski.tehdit.aktif.rakipId;
  eski.tehdit.iliski = { komsu: 4 };
  const y = yukle(serialize(eski));
  assert.equal(y.tehdit.aktif.id, 'kurt_surusu');
  assert.equal(y.tehdit.aktif.rakipId ?? null, null);
  assert.equal(y.tehdit.iliski.rakip ?? 0, 0);
  assert.equal(rk(y).savasPuskurtme ?? 0, 0);

  const yeni = aktifKur(kur({ durum: 'savas', savasPuskurtme: 1, savasSayac: 3 }), 'rakip_ordusu', 7);
  const y2 = yukle(serialize(yeni));
  assert.equal(y2.tehdit.aktif.rakipId, R);
  assert.equal(rk(y2).savasPuskurtme, 1);
  assert.equal(rk(y2).savasSayac, 3);
});
