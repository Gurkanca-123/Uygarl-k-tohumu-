// Ön önbellek listesi ve sürüm (saf; dosya sistemi yok). Girdi: derleme çıktısındaki dosyalar
// [{ yol: 'assets/a-123.js', icerik: Buffer|string }], yollar outDir'e göreli ve '/' ayraçlı.
import { createHash } from 'node:crypto';

export const ONBELLEK_ONEK = 'ut-oyun-';

// Kökte ön önbelleğe alınabilecek uzantılar (oyun varlıkları).
const UZANTILAR = new Set(['js', 'css', 'webmanifest', 'json', 'svg', 'png', 'webp', 'jpg', 'jpeg', 'ico', 'glb', 'woff', 'woff2']);
// Sprite/model klasörlerinde yalnız oyunun yüklediği biçimler (.png ana kopyalar hariç).
const OYUN_VARLIK = new Set(['webp', 'glb']);

const uzanti = (yol) => { const ad = yol.split('/').pop(); const i = ad.lastIndexOf('.'); return i < 0 ? '' : ad.slice(i + 1).toLowerCase(); };

// Tek dosya listeye girer mi? `haric`: derleyicinin bildirdiği yalnız-ölçüm (olcum) çıktıları.
export function dahilMi(yol, haric = new Set()) {
  if (!yol || yol.startsWith('/') || yol.includes('..')) return false;
  if (haric.has(yol)) return false;
  const ilk = yol.split('/')[0];
  if (ilk === 'ilk') return false; // public/ilk karşılaştırma kopyası
  const ad = yol.split('/').pop();
  if (ad === 'sw.js' || ad.startsWith('.')) return false;
  if (/^olcum[-.]/.test(ad)) return false; // olcum.html ve olcum-<hash>.js gibi
  const uz = uzanti(yol);
  if (uz === 'map') return false;
  if (uz === 'html') return yol === 'index.html'; // olcum.html, karsilastir.html vb. oyunun girdisi değil
  if (ilk === 'sprites' || ilk === 'models') return OYUN_VARLIK.has(uz);
  return UZANTILAR.has(uz);
}

// → { liste, surum, onbellekAdi }. Liste sıralı, index.html başta; sürüm her yol ve içerikten türetilir.
export function onbellekListesi(dosyalar, { haric = [] } = {}) {
  const h = new Set(haric);
  const secili = dosyalar.filter((d) => dahilMi(d.yol, h));
  const liste = secili.map((d) => d.yol).sort((a, b) => (a === 'index.html' ? -1 : b === 'index.html' ? 1 : a < b ? -1 : a > b ? 1 : 0));
  const icerik = new Map(secili.map((d) => [d.yol, d.icerik]));
  const ozet = createHash('sha256');
  for (const yol of liste) {
    ozet.update(yol); ozet.update('\0');
    ozet.update(createHash('sha256').update(icerik.get(yol) ?? '').digest('hex')); ozet.update('\n');
  }
  const surum = ozet.digest('hex').slice(0, 10);
  return { liste, surum, onbellekAdi: ONBELLEK_ONEK + surum };
}

// sw.js metnini kurar: yardımcılar (export'suz) + sabitler + şablon. Saf.
export function swKaynagiUret({ yardimciKaynak, sablon, liste, onbellekAdi }) {
  const yardimci = yardimciKaynak.replace(/^export\s+/gm, '');
  return [
    `// Uygarlık Tohumu service worker — derlemede üretildi (tools/pwa/eklenti.js); elle değiştirmeyin.`,
    `const ONBELLEK_ADI = ${JSON.stringify(onbellekAdi)};`,
    `const ON_ONBELLEK = ${JSON.stringify(liste, null, 0)};`,
    yardimci,
    sablon,
  ].join('\n');
}
