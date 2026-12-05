// G5: oyuncunun komşuya seferi (src/core/sefer.js). Saf; hatada durum değişmez; sonuç rakipRng'den tek çekiş.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { yeniOyun } from '../src/core/oyun_durumu.js';
import { rngSonraki } from '../src/core/rng.js';
import { BULUSLAR } from '../src/data/buluslar.js';
import { CAGLAR } from '../src/data/caglar.js';
import {
  seferOnizleme, seferDuzenle, seferGucu, adimSefer, rakipSavunmasi, seferGanimeti, haracMiktari,
} from '../src/core/sefer.js';
import { rakipGuc, adimRakip } from '../src/core/rakip.js';
import { savunmaHesapla } from '../src/core/savunma.js';
import { isAta } from '../src/core/nufus.js';
import { turIlerlet } from '../src/core/tur.js';
import { akinRakibi } from '../src/core/tehdit.js';
import { serialize, yukle, goc7to8, GOCLER } from '../src/save/kayit.js';
import {
  SEFER_SURE, SEFER_BEKLEME, HARAC_ARALIK, HARAC_ISYAN, SEFER_ILISKI,
} from '../src/data/rakipler.js';

const R = 'rakip_1';
const SIRA = Object.fromEntries(CAGLAR.map((c) => [c.id, c.sira]));
// Antik çağa kadarki tüm buluşlar (tipik Antik oyuncu).
const ANTIK_ONCESI = BULUSLAR.filter((b) => SIRA[b.cag] < SIRA.antik).map((b) => b.id);

// Normal zorluk, Antik çağ, `kisla` adet dolu kışla (4'er asker), rakip_1 keşfedilmiş (nüfus 25, Antik).
function kur({ kisla = 1, asker = 4, rakip = {}, cag = 'antik', buluslar = ANTIK_ONCESI, nufus = 40 } = {}) {
  const d = yeniOyun(7);
  d.zorluk = 'normal';
  d.cag = cag;
  d.buluslar = [...buluslar];
  d.nufus = nufus;
  d.halk = []; // kayıtsız kişiler yetişkin sayılır
  d.atama = {};
  d.olay.aktif = null;
  if (d.tehdit) d.tehdit.aktif = null;
  const m = d.binalar[0];
  for (let i = 0; i < kisla; i++) {
    const uid = `t_kisla_${i}`;
    d.binalar.push({ ...m, uid, id: 'kisla', x: m.x + 4 + i * 3, y: m.y + 4, seviye: 1, hasarli: false });
    if (asker) d.atama[uid] = asker;
  }
  d.kaynaklar = { ...d.kaynaklar, yiyecek: 0, sikke: 0, metal: 0 };
  const r0 = d.rakipler[0];
  const r = { ...r0, kesfedildi: true, cag: 'antik', nufus: 25, iliski: 0, durum: 'baris', niyet: null, kisilik: 'baris', ...rakip };
  r.guc = rakip.guc ?? rakipGuc(r.nufus, SIRA[r.cag]);
  d.rakipler[0] = r;
  return d;
}
// rakipRng'yi ilk çekişi `kosul(u)`yu sağlayan değere ayarlar.
function rngAyarla(d, kosul) {
  for (let k = 1; k < 100000; k++) if (kosul(rngSonraki(k).deger)) { d.rakipRng = k; return rngSonraki(k).deger; }
  throw new Error('uygun rng yok');
}
const gonder = (d, ek) => { const r = seferDuzenle(d, R, ek); assert.equal(r.hata, undefined, r.hata); return r.durum; };
const donus = (d) => ({ ...d, tur: d.sefer.donus });
const hataVe = (d, r, re) => { assert.match(r.hata, re); assert.equal(r.durum, d); };

test('denge: Normal Antik, 1 kışla (4 asker) vs nüfus 25 → %45–65; 2 kışla (8) → ≥%75', () => {
  const tek = seferOnizleme(kur(), R);
  const tekBulussuz = seferOnizleme(kur({ buluslar: [] }), R);
  const cift = seferOnizleme(kur({ kisla: 2 }), R);
  assert.equal(tek.olur, true, tek.neden);
  assert.equal(tek.savunma, 68); // guc 63 × 1 + taban 5
  assert.ok(tek.sans >= 0.45 && tek.sans <= 0.65, `tek ${tek.sans}`);
  assert.ok(tekBulussuz.sans >= 0.45 && tekBulussuz.sans <= 0.65, `buluşsuz ${tekBulussuz.sans}`);
  assert.ok(cift.sans >= 0.75, `çift ${cift.sans}`);
  // Göçebe/Taş: kışla kurulamaz → sefer mümkün değil
  for (const cag of ['gocebe', 'tasdevri']) {
    const o = seferOnizleme(kur({ cag, kisla: 0, buluslar: [] }), R);
    assert.equal(o.olur, false); assert.match(o.neden, /Kışla gerekli/);
  }
});

test('kilit nedenleri', () => {
  assert.match(seferOnizleme(kur({ kisla: 0 }), R).neden, /Kışla gerekli \(Antik Çağ\)/);
  assert.match(seferOnizleme(kur({ asker: 0 }), R).neden, /Kışlada asker yok — işçi ata/);
  assert.match(seferOnizleme(kur({ asker: 1 }), R).neden, /En az 2 asker gerekli/);
  assert.match(seferOnizleme(kur({ rakip: { kesfedildi: false } }), R).neden, /Rakip keşfedilmedi/);
  assert.match(seferOnizleme(kur({ rakip: { durum: 'haracli' } }), R).neden, /Zaten haraç ödüyor/);
  const b = kur({ rakip: { seferBekleme: 12 } }); b.tur = 5;
  assert.equal(seferOnizleme(b, R).neden, 'Bekleme: 7 gün.');
  const y = gonder(kur());
  assert.match(seferOnizleme(y, R).neden, /Sefer zaten yolda/);
  const y2 = { ...y, rakipler: y.rakipler.map((r) => ({ ...r, kesfedildi: true })) };
  assert.match(seferOnizleme(y2, 'rakip_2').neden, /Başka bir sefer yolda/);
  // kilitliyken komut hata verir, durum değişmez
  const d = kur({ asker: 1 });
  hataVe(d, seferDuzenle(d, R), /En az 2 asker/);
});

test('önizleme alanları: güç, ganimet, kayıplar, süre', () => {
  const d = kur();
  const o = seferOnizleme(d, R);
  assert.equal(o.saldiri, seferGucu(d));
  assert.equal(o.asker, 4); assert.equal(o.sovalye, 0);
  assert.deepEqual(o.kayipKazanirsa, [0, 1]);
  assert.equal(o.kayipKaybedersen, 2);
  assert.equal(o.sure, SEFER_SURE);
  assert.equal(o.ittifakBozulur, false);
  const g = o.ganimet;
  assert.equal(g.yiyecek + g.sikke + g.metal, 60); // guc 63 × 2 → tavan 60
  assert.deepEqual(seferGanimeti(10), { yiyecek: 8, sikke: 6, metal: 6 });
  // şövalye (kale) gücü katılır
  const k = kur({ kisla: 0, cag: 'ortacag' });
  const m = k.binalar[0];
  k.binalar.push({ ...m, uid: 't_kale', id: 'kale', x: m.x + 6, y: m.y + 6, seviye: 1, hasarli: false });
  k.atama.t_kale = 3;
  const ok = seferOnizleme(k, R);
  assert.equal(ok.sovalye, 3); assert.equal(ok.olur, true); assert.equal(ok.kayipKaybedersen, 2);
});

test('gönderim: d.sefer dondurulur, askerler savunmada yok, atama kilidi, ilişki −10', () => {
  const d = kur();
  const once = structuredClone(d);
  const sv0 = savunmaHesapla(d);
  const o = seferOnizleme(d, R);
  const r = seferDuzenle(d, R);
  assert.deepEqual(d, once); // girdi değişmez
  const y = r.durum;
  assert.deepEqual(y.sefer, { rakipId: R, donus: d.tur + SEFER_SURE, asker: 4, sovalye: 0, saldiri: o.saldiri, savunma: o.savunma, sans: o.sans });
  assert.equal(savunmaHesapla(y), sv0 - 4 * 3); // kışla işçi savunması (3/kişi) düşer, bina sabiti kalır
  assert.equal(y.rakipler[0].iliski, SEFER_ILISKI.gonder);
  assert.ok(r.bildirimler.some((b) => b.kod === 'sefer_yola'));
  hataVe(y, isAta(y, 't_kisla_0', 0), /Askerler seferde/);
  hataVe(y, isAta(y, 't_kisla_0', 2), /Askerler seferde/);
  assert.equal(isAta(y, 'serbest:toplayici', 1).hata, undefined); // diğer işler serbest
});

test('ittifaktaki rakip: onaysız hata, onaylı ittifak bozulur', () => {
  const d = kur({ rakip: { durum: 'ittifak', iliski: 60 } });
  assert.equal(seferOnizleme(d, R).ittifakBozulur, true);
  hataVe(d, seferDuzenle(d, R), /İttifak bozulur — onay gerekli/);
  const y = gonder(d, { ittifakBoz: true });
  assert.equal(y.rakipler[0].durum, 'gergin');
  assert.equal(y.rakipler[0].iliski, 60 + SEFER_ILISKI.ittifakBoz + SEFER_ILISKI.gonder);
});

test('sonuç deterministik; sefer yokken / dönüş günü değilken rakipRng değişmez', () => {
  const d = kur();
  assert.equal(adimSefer(d), d);
  const y = gonder(d);
  assert.equal(adimSefer(y), y); // dönüş günü değil
  const a = adimSefer(donus(y)), b = adimSefer(donus(y));
  assert.deepEqual(a, b);
  assert.notEqual(a.rakipRng, y.rakipRng);
  assert.equal(a.rakipRng, rngSonraki(y.rakipRng).rng); // TEK çekiş
  assert.equal(a.sefer, null);
});

test('kazanç: ganimet, rakip nüfusu −%10, ilişki −25, bekleme, en çok 1 kayıp', () => {
  const d = kur();
  const y = gonder(d);
  rngAyarla(y, (u) => u < y.sefer.sans / 2); // temiz zafer (kayıpsız)
  const bil = [];
  const z = adimSefer(donus(y), bil);
  const r = z.rakipler[0];
  assert.ok(bil.some((b) => b.kod === 'sefer_zafer' && b.seviye === 'iyi' && /Ganimet/.test(b.metin)));
  assert.equal(z.kaynaklar.yiyecek + z.kaynaklar.sikke + z.kaynaklar.metal, 60);
  assert.equal(r.nufus, 23); assert.equal(r.guc, rakipGuc(23, SIRA.antik));
  assert.equal(r.iliski, SEFER_ILISKI.gonder + SEFER_ILISKI.zafer);
  assert.equal(r.durum, 'gergin');
  assert.equal(r.artArdaZafer, 1);
  assert.equal(r.seferBekleme, y.sefer.donus + SEFER_BEKLEME);
  assert.equal(z.nufus, 40); assert.equal(z.atama.t_kisla_0, 4);
  // dar zafer: 1 asker düşer (kayipUygula)
  const y2 = gonder(kur());
  rngAyarla(y2, (u) => u >= y2.sefer.sans / 2 && u < y2.sefer.sans);
  const z2 = adimSefer(donus(y2));
  assert.equal(z2.nufus, 39); assert.equal(z2.atama.t_kisla_0, 3);
  assert.equal(z2.kayiplar.at(-1).adet, 1);
});

test('güçlü zafer ve art arda 2 zafer → haracli; haraçlı rakip akın/saldırı kaynağı olmaz', () => {
  // güçlü: saldırı ≥ 2 × savunma (zayıf rakip)
  const g = gonder(kur({ kisla: 2, rakip: { nufus: 8 } }));
  assert.ok(g.sefer.saldiri >= 2 * g.sefer.savunma);
  rngAyarla(g, (u) => u < g.sefer.sans);
  const bil = [];
  const gz = adimSefer(donus(g), bil);
  assert.equal(gz.rakipler[0].durum, 'haracli');
  assert.ok(bil.some((b) => b.kod === 'sefer_harac'));
  // art arda ikinci zafer (güçlü değil)
  const a = gonder(kur({ rakip: { artArdaZafer: 1, durum: 'savas', iliski: -60 } }));
  assert.ok(a.sefer.saldiri < 2 * a.sefer.savunma);
  rngAyarla(a, (u) => u < a.sefer.sans);
  const az = adimSefer(donus(a));
  const r = az.rakipler[0];
  assert.equal(r.durum, 'haracli'); assert.equal(r.artArdaZafer, 2); assert.equal(r.savasSayac, 0);
  // haraçlı: akinRakibi seçmez, savaş ordusu gelmez, durum ilişkiyle değişmez
  const h = structuredClone(az);
  h.rakipler = h.rakipler.map((x) => ({ ...x, iliski: x.id === R ? -100 : 100 }));
  h.tur = 200; h.tehdit.sonAkin = 0;
  assert.notEqual(akinRakibi(h)?.id, R);
  h.tur = 205;
  const sonra = adimRakip(h);
  assert.equal(sonra.rakipler[0].durum, 'haracli');
  assert.notEqual(sonra.rakipler[0].niyet?.tur, 'akin');
});

test('savaşta zafer savasPuskurtme artırır; ikinci püskürtmede rakip yorulur; savaşta savunma yıpranır', () => {
  const d = kur({ rakip: { durum: 'savas', iliski: -60, savasPuskurtme: 0 } });
  const y = gonder(d);
  assert.equal(y.rakipler[0].iliski, -60); // savaştayken gönderim ilişkiyi düşürmez
  rngAyarla(y, (u) => u < y.sefer.sans);
  const z = adimSefer(donus(y));
  assert.equal(z.rakipler[0].durum, 'savas'); assert.equal(z.rakipler[0].savasPuskurtme, 1);
  const y2 = gonder(kur({ rakip: { durum: 'savas', iliski: -60, savasPuskurtme: 1 } }));
  rngAyarla(y2, (u) => u < y2.sefer.sans);
  assert.equal(adimSefer(donus(y2)).rakipler[0].durum, 'gergin');
  const s0 = rakipSavunmasi(kur(), kur().rakipler[0]);
  const yip = kur({ rakip: { durum: 'savas', savasPuskurtme: 2 } });
  assert.equal(rakipSavunmasi(yip, yip.rakipler[0]), Math.round(s0 * 0.8 * 10) / 10);
});

test('kayıp: ceil(asker/2) kayipUygula ile düşer, ilişki −15, zafer serisi sıfırlanır; karşı savaş olasılığı', () => {
  const y = gonder(kur({ rakip: { artArdaZafer: 1 } }));
  rngAyarla(y, (u) => u >= y.sefer.sans);
  const bil = [];
  const z = adimSefer(donus(y), bil);
  assert.equal(z.nufus, 38); assert.equal(z.atama.t_kisla_0, 2);
  assert.ok(bil.some((b) => b.kod === 'kayip' && b.neden === 'sefer'));
  assert.ok(bil.some((b) => b.kod === 'sefer_yenilgi' && b.seviye === 'uyari'));
  const r = z.rakipler[0];
  assert.equal(r.iliski, SEFER_ILISKI.gonder + SEFER_ILISKI.yenilgi);
  assert.equal(r.artArdaZafer, 0);
  assert.notEqual(r.durum, 'savas'); // barışçı + ilişki −25 → karşı savaş yok
  // saldırgan: v = (u−sans)/(1−sans) < 0,5 → savaş; ≥ 0,5 → savaş yok
  const s1 = gonder(kur({ rakip: { kisilik: 'saldirgan' } }));
  const p = s1.sefer.sans;
  rngAyarla(s1, (u) => u >= p && (u - p) / (1 - p) < 0.5);
  const k1 = adimSefer(donus(s1));
  assert.equal(k1.rakipler[0].durum, 'savas');
  assert.equal(k1.rakipler[0].savasSayac, 0);
  const s2 = gonder(kur({ rakip: { kisilik: 'saldirgan' } }));
  rngAyarla(s2, (u) => u >= p && (u - p) / (1 - p) >= 0.5);
  assert.notEqual(adimSefer(donus(s2)).rakipler[0].durum, 'savas');
  // ilişki ≤ −50 olan barışçı da savaş ilan edebilir
  const s3 = gonder(kur({ rakip: { iliski: -40 } }));
  const p3 = s3.sefer.sans;
  rngAyarla(s3, (u) => u >= p3 && (u - p3) / (1 - p3) < 0.5);
  assert.equal(adimSefer(donus(s3)).rakipler[0].durum, 'savas');
});

test('haraç: her HARAC_ARALIK günde sikke öder, ilişki −2; isyanda savaş', () => {
  const d = kur({ rakip: { durum: 'haracli', haracOdeme: 0, haracSon: 0, iliski: -30 } });
  d.tur = HARAC_ARALIK - 1;
  assert.equal(adimSefer(d), d); // gün dolmadı → rng çekilmez
  d.tur = HARAC_ARALIK;
  rngAyarla(d, (u) => u >= HARAC_ISYAN.taban);
  const bil = [];
  const z = adimSefer(d, bil);
  const r = z.rakipler[0];
  assert.equal(z.kaynaklar.sikke, haracMiktari(d.rakipler[0]));
  assert.equal(haracMiktari(d.rakipler[0]), 15); // round(63/4)=16 → tavan 15
  assert.equal(haracMiktari({ guc: 3 }), 2);
  assert.equal(r.haracOdeme, 1); assert.equal(r.haracSon, HARAC_ARALIK); assert.equal(r.iliski, -32);
  assert.equal(z.rakipRng, rngSonraki(d.rakipRng).rng);
  assert.ok(bil.some((b) => b.kod === 'harac_odendi'));
  assert.equal(adimSefer({ ...z, tur: HARAC_ARALIK + 1 }).rakipRng, z.rakipRng); // ertesi gün çekiş yok
  // isyan: şans = taban + önceki ödeme × adım
  const i = kur({ rakip: { durum: 'haracli', haracOdeme: 3, haracSon: 0, iliski: -30 } });
  i.tur = HARAC_ARALIK;
  rngAyarla(i, (u) => u < HARAC_ISYAN.taban + 3 * HARAC_ISYAN.adim && u >= HARAC_ISYAN.taban);
  const bil2 = [];
  const iz = adimSefer(i, bil2);
  assert.equal(iz.rakipler[0].durum, 'savas'); assert.equal(iz.rakipler[0].savasSayac, 0);
  assert.equal(iz.rakipler[0].iliski, -50); assert.equal(iz.kaynaklar.sikke, 0);
  assert.ok(bil2.some((b) => b.kod === 'harac_isyan' && /haraç ödemeyi kesti, isyan!/.test(b.metin)));
});

test('tur akışı: 3 gün sonra sefer turIlerlet içinde döner (o3)', () => {
  let d = gonder(kur());
  for (let i = 0; i < SEFER_SURE; i++) {
    assert.ok(d.sefer, `gün ${i}`);
    const r = turIlerlet({ ...d, olay: { ...d.olay, aktif: null } });
    d = r.durum;
    if (i === SEFER_SURE - 1) assert.ok(r.bildirimler.some((b) => /^sefer_(zafer|yenilgi)$/.test(b.kod)));
  }
  assert.equal(d.sefer, null);
  assert.ok(d.rakipler[0].seferBekleme > d.tur);
});

test('kayıt: sefer ve rakip alanları gidiş-dönüş; goc7to8; v7 kayıt açılır', () => {
  const y = gonder(kur({ rakip: { artArdaZafer: 1, haracOdeme: 2, haracSon: 10, seferBekleme: 0 } }));
  const geri = yukle(serialize(y));
  assert.deepEqual(geri.sefer, y.sefer);
  assert.equal(geri.rakipler[0].artArdaZafer, 1); assert.equal(geri.rakipler[0].haracOdeme, 2);
  const h = yukle(serialize({ ...y, rakipler: y.rakipler.map((r, i) => (i ? r : { ...r, durum: 'haracli' })) }));
  assert.equal(h.rakipler[0].durum, 'haracli');
  assert.equal(GOCLER[7], goc7to8);
  assert.equal(goc7to8({ tur: 3 }).sefer, null);
  const v7 = JSON.parse(serialize(yeniOyun(5)));
  v7.surum = 7; delete v7.sefer;
  const a = yukle(JSON.stringify(v7));
  assert.equal(a.surum, 8); assert.equal(a.sefer, null);
  assert.equal(a.rakipler[0].seferBekleme, undefined); // isteğe bağlı alan eklenmez
  // bozuk sefer → null
  assert.equal(yukle(JSON.stringify({ ...v7, surum: 8, sefer: { rakipId: 'yok' } })).sefer, null);
});
