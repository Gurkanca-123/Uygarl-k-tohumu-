// G1 denge ölçümü: her zorlukta N tohum, uzun simülasyon botu (ekonomi oynar) iki tehdit stratejisiyle:
// 'pasif' (tehdide hiç hazırlanmaz) ve 'hazirlikli'. Ölçülen: düşüş oranı/günü/nedeni, tehdit ve rakip akını sayısı
// (gün 40'tan sonra = orta-geç). Yeni oyunda tests/yardimci/bot.js botu (Göçebe→Taş iyi oynar), çağ başlangıcında uzun_sim botu, ulaşılan çağ ve çağ atlama günleri.
// Çalıştırma: `node tests/yardimci/denge_olc.js [tohum=12] [gun=200] [strateji=pasif,hazirlikli] [cag=]` → markdown tablo.
import { yeniOyun } from '../../src/core/oyun_durumu.js';
import { vergiAyarla } from '../../src/core/komutlar.js';
import { botTuru as uzunTur } from './uzun_sim.js';
import { botTuru as gocebeTur } from './bot.js';
import { cagBaslangic, CAG_SIRASI } from './durum.js';

export function olcOyun(tohum, { gun = 200, zorluk = 'normal', strateji = 'pasif', cag = null } = {}) {
  let d = cag ? { ...cagBaslangic(cag, tohum), zorluk } : yeniOyun(tohum, { zorluk });
  d = vergiAyarla(d, 'yok').durum;
  const s = { tohum, dusus: null, neden: null, tehdit: 0, akin: 0, ordu: 0, akinGec: 0, cagGun: {}, sonCag: d.cag, maxNufus: d.nufus };
  for (let i = 0; i < gun; i++) {
    const r = (cag ? uzunTur : gocebeTur)(d, { tehditStrateji: strateji });
    d = r.durum;
    for (const b of r.bildirimler || []) {
      if (b.kod !== 'tehdit_uyari') continue;
      s.tehdit++;
      if (b.tehdit === 'rakip_akini') { s.akin++; if (d.tur >= 40) s.akinGec++; }
      if (b.tehdit === 'rakip_ordusu') s.ordu++;
    }
    if (d.cag !== s.sonCag) { s.cagGun[d.cag] = d.tur; s.sonCag = d.cag; }
    s.maxNufus = Math.max(s.maxNufus, d.nufus);
    if (d.yenilgi?.bitti) { s.dusus = d.tur; s.neden = d.yenilgi.neden; break; }
  }
  s.gun = d.tur;
  return s;
}

const ort = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
const med = (a) => { if (!a.length) return '—'; const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };

export function olcTablo({ tohum = 12, gun = 200, stratejiler = ['pasif', 'hazirlikli'], cag = null, zorluklar = ['kolay', 'normal', 'zor', 'cokzor'] } = {}) {
  const satir = [];
  for (const strateji of stratejiler) for (const zorluk of zorluklar) {
    const r = Array.from({ length: tohum }, (_, i) => olcOyun(i + 1, { gun, zorluk, strateji, cag }));
    const dusen = r.filter((x) => x.dusus != null);
    const nedenler = {}; for (const x of dusen) nedenler[x.neden] = (nedenler[x.neden] || 0) + 1;
    const cagSira = (c) => CAG_SIRASI.indexOf(c);
    const cagDag = {}; for (const x of r) cagDag[x.sonCag] = (cagDag[x.sonCag] || 0) + 1;
    const hayatta = r.filter((x) => x.dusus == null);
    satir.push({ strateji, zorluk, dusen: `${dusen.length}/${tohum}`, ilkDusus: dusen.length ? Math.min(...dusen.map((x) => x.dusus)) : '—',
      ortancaDusus: med(dusen.map((x) => x.dusus)), nedenler: JSON.stringify(nedenler),
      tehdit100: (ort(r.map((x) => x.tehdit / Math.max(1, x.gun))) * 100).toFixed(1),
      akin100: (ort(r.map((x) => x.akin / Math.max(1, x.gun))) * 100).toFixed(1),
      akinGec: ort(hayatta.map((x) => x.akinGec)).toFixed(1), ordu: ort(r.map((x) => x.ordu)).toFixed(1),
      cag: Object.entries(cagDag).sort((a, b) => cagSira(a[0]) - cagSira(b[0])).map(([c, n]) => `${c}:${n}`).join(' '),
      tasGun: med(r.map((x) => x.cagGun.tasdevri).filter(Boolean)), bronzGun: med(r.map((x) => x.cagGun.bronz).filter(Boolean)),
      antikGun: med(r.map((x) => x.cagGun.antik).filter(Boolean)) });
  }
  return satir;
}

export function markdown(satir) {
  const b = ['strateji', 'zorluk', 'dusen', 'ilkDusus', 'ortancaDusus', 'nedenler', 'tehdit100', 'akin100', 'akinGec', 'ordu', 'cag', 'tasGun', 'bronzGun', 'antikGun'];
  return [`| ${b.join(' | ')} |`, `|${b.map(() => '---').join('|')}|`, ...satir.map((s) => `| ${b.map((k) => s[k]).join(' | ')} |`)].join('\n');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const tohum = Number(process.argv[2]) || 12, gun = Number(process.argv[3]) || 200;
  const stratejiler = (process.argv[4] || 'pasif,hazirlikli').split(','), cag = process.argv[5] || null;
  const t0 = Date.now();
  console.log(markdown(olcTablo({ tohum, gun, stratejiler, cag })));
  console.log(`\n(${tohum} tohum × ${gun} gün${cag ? ` · başlangıç ${cag}` : ''}; ${Math.round((Date.now() - t0) / 1000)} sn)`);
}
