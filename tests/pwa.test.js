// G4 PWA: ön önbellek listesi, fetch atlama, önbellek temizleme seçimi, üretilen sw.js sözdizimi.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';
import { onbellekListesi, dahilMi, swKaynagiUret } from '../tools/pwa/onbellek.js';
import { olcumCiktilari } from '../tools/pwa/eklenti.js';
import { atlanmaliMi, ilkYoluMu, silinecekOnbellekler, onbellegeUygunMu, ONBELLEK_ONEK } from '../src/pwa/yardimci.js';
import { swKapaliMi } from '../src/pwa/kayit.js';

const ornekDist = () => [
  { yol: 'index.html', icerik: '<html>oyun</html>' },
  { yol: 'olcum.html', icerik: '<html>olcum</html>' },
  { yol: 'assets/main-AAA.js', icerik: 'ana' },
  { yol: 'assets/main-AAA.js.map', icerik: '{}' },
  { yol: 'assets/main-BBB.css', icerik: 'css' },
  { yol: 'assets/three-CCC.js', icerik: 'three' },
  { yol: 'assets/olcum-DDD.js', icerik: 'olcum' },
  { yol: 'assets/yalniz-olcum-EEE.js', icerik: 'olcum yardimci' },
  { yol: 'manifest.webmanifest', icerik: '{}' },
  { yol: 'ikon.svg', icerik: '<svg/>' },
  { yol: 'ikon-192.png', icerik: 'png' },
  { yol: 'ikon-512.png', icerik: 'png' },
  { yol: 'ikon-maskable-512.png', icerik: 'png' },
  { yol: 'apple-touch-icon.png', icerik: 'png' },
  { yol: 'sprites/gocebe/cadir.webp', icerik: 'webp' },
  { yol: 'sprites/gocebe/cadir.png', icerik: 'ana kopya' },
  { yol: 'models/tasdevri/kulube.glb', icerik: 'glb' },
  { yol: 'sw.js', icerik: 'eski sw' },
  { yol: 'ilk/index.html', icerik: 'ilk' },
  { yol: 'ilk/assets/x.js', icerik: 'ilk js' },
  { yol: 'ilk/OKU.md', icerik: 'not' },
  { yol: 'OKU.md', icerik: 'not' },
  { yol: 'karsilastir.html', icerik: 'gelistirici' },
];

test('ön önbellek: oyun dosyaları dahil, ilk/ · olcum · sw.js · .map · .md · png ana kopya hariç', () => {
  const { liste, onbellekAdi, surum } = onbellekListesi(ornekDist(), { haric: ['assets/yalniz-olcum-EEE.js'] });
  assert.equal(liste[0], 'index.html');
  for (const y of ['assets/main-AAA.js', 'assets/main-BBB.css', 'assets/three-CCC.js', 'manifest.webmanifest', 'ikon.svg', 'ikon-192.png',
    'ikon-512.png', 'ikon-maskable-512.png', 'apple-touch-icon.png', 'sprites/gocebe/cadir.webp', 'models/tasdevri/kulube.glb']) {
    assert.ok(liste.includes(y), `dahil olmalı: ${y}`);
  }
  for (const y of liste) {
    assert.ok(!y.startsWith('ilk/'), `ilk/ girmemeli: ${y}`);
    assert.ok(!/olcum/.test(y), `olcum girmemeli: ${y}`);
    assert.ok(!y.endsWith('.map') && !y.endsWith('.md') && y !== 'sw.js' && y !== 'karsilastir.html', `girmemeli: ${y}`);
  }
  assert.ok(!liste.includes('sprites/gocebe/cadir.png'));
  assert.equal(onbellekAdi, ONBELLEK_ONEK + surum);
  assert.match(surum, /^[0-9a-f]{10}$/);
  assert.equal(dahilMi('../disari.js'), false);
});

test('ön önbellek sürümü: aynı içerik → aynı, içerik/liste değişince → farklı', () => {
  const a = onbellekListesi(ornekDist()).surum;
  assert.equal(onbellekListesi(ornekDist().reverse()).surum, a, 'sıra bağımsız');
  const icerikDegisti = ornekDist().map((d) => (d.yol === 'sprites/gocebe/cadir.webp' ? { ...d, icerik: 'yeni webp' } : d));
  assert.notEqual(onbellekListesi(icerikDegisti).surum, a);
  assert.notEqual(onbellekListesi([...ornekDist(), { yol: 'assets/yeni-FFF.js', icerik: 'x' }]).surum, a);
  // Hariç dosyaların içeriği sürümü etkilemez.
  const ilkDegisti = ornekDist().map((d) => (d.yol === 'ilk/index.html' ? { ...d, icerik: 'başka' } : d));
  assert.equal(onbellekListesi(ilkDegisti).surum, a);
});

test('olcumCiktilari: yalnız olcum girdisinden erişilen parçalar hariç, ortak parça kalır', () => {
  const paket = {
    'assets/main-AAA.js': { type: 'chunk', isEntry: true, facadeModuleId: '/k/index.html', fileName: 'assets/main-AAA.js', imports: ['assets/three-CCC.js'], dynamicImports: [], viteMetadata: { importedCss: new Set(['assets/main-BBB.css']), importedAssets: new Set() } },
    'assets/olcum-DDD.js': { type: 'chunk', isEntry: true, facadeModuleId: '/k/olcum.html', fileName: 'assets/olcum-DDD.js', imports: ['assets/three-CCC.js', 'assets/yalniz-olcum-EEE.js'], dynamicImports: [] },
    'assets/three-CCC.js': { type: 'chunk', isEntry: false, fileName: 'assets/three-CCC.js', imports: [], dynamicImports: [] },
    'assets/yalniz-olcum-EEE.js': { type: 'chunk', isEntry: false, fileName: 'assets/yalniz-olcum-EEE.js', imports: [], dynamicImports: [] },
    'assets/main-BBB.css': { type: 'asset', fileName: 'assets/main-BBB.css' },
  };
  const h = olcumCiktilari(paket);
  assert.ok(h.includes('assets/olcum-DDD.js') && h.includes('assets/yalniz-olcum-EEE.js') && h.includes('olcum.html'));
  assert.ok(!h.includes('assets/three-CCC.js') && !h.includes('assets/main-AAA.js') && !h.includes('assets/main-BBB.css'));
});

test('fetch atlama: ilk/ yolları, başka origin, GET dışı, sw.js atlanır; normal varlık atlanmaz', () => {
  const kapsam = 'https://ornek.github.io/Uygarl-k-tohumu-/';
  const k = (url, method = 'GET') => atlanmaliMi({ method, url, kapsam });
  assert.equal(k('https://ornek.github.io/Uygarl-k-tohumu-/ilk/'), true);
  assert.equal(k('https://ornek.github.io/Uygarl-k-tohumu-/ilk'), true);
  assert.equal(k('https://ornek.github.io/Uygarl-k-tohumu-/ilk/index.html'), true);
  assert.equal(k('https://ornek.github.io/Uygarl-k-tohumu-/ilk/assets/main-x.js?v=1'), true);
  assert.equal(k('https://baska.example.com/Uygarl-k-tohumu-/assets/a.js'), true);
  assert.equal(k('https://ornek.github.io/Uygarl-k-tohumu-/assets/a.js', 'POST'), true);
  assert.equal(k('https://ornek.github.io/Uygarl-k-tohumu-/sw.js'), true);
  assert.equal(k('chrome-extension://abc/x.js'), true);
  assert.equal(k('https://ornek.github.io/Uygarl-k-tohumu-/assets/main-AAA.js'), false);
  assert.equal(k('https://ornek.github.io/Uygarl-k-tohumu-/'), false);
  assert.equal(k('https://ornek.github.io/Uygarl-k-tohumu-/sprites/gocebe/cadir.webp'), false);
  // "ilk" ile başlayan ama ilk/ olmayan dosya atlanmaz; kök kapsamda da çalışır.
  assert.equal(k('https://ornek.github.io/Uygarl-k-tohumu-/ilkbahar.webp'), false);
  assert.equal(ilkYoluMu('http://localhost:4173/ilk/index.html', 'http://localhost:4173/'), true);
  assert.equal(ilkYoluMu('http://localhost:4173/assets/ilk/x.js', 'http://localhost:4173/'), false);
});

test('önbellek temizleme: yalnız eski ut-oyun- silinir, güncel ve başka önekler korunur', () => {
  const adlar = ['ut-oyun-aaaa', 'ut-oyun-bbbb', 'ut-oyun-cccc', 'baska-uygulama-v1', 'workbox-precache', 'ut-oyunX'];
  assert.deepEqual(silinecekOnbellekler(adlar, 'ut-oyun-cccc'), ['ut-oyun-aaaa', 'ut-oyun-bbbb']);
  assert.deepEqual(silinecekOnbellekler(['baska'], 'ut-oyun-x'), []);
});

test('önbelleğe uygun yanıt: yalnız 200 ve aynı-origin', () => {
  assert.equal(onbellegeUygunMu({ status: 200, type: 'basic' }), true);
  assert.equal(onbellegeUygunMu({ status: 206, type: 'basic' }), false);
  assert.equal(onbellegeUygunMu({ status: 200, type: 'opaque' }), false);
  assert.equal(onbellegeUygunMu(null), false);
});

test('?sw=0 algılanır', () => {
  assert.equal(swKapaliMi('https://a.b/Uygarl-k-tohumu-/?sw=0'), true);
  assert.equal(swKapaliMi('https://a.b/Uygarl-k-tohumu-/?stil=eski&sw=0'), true);
  assert.equal(swKapaliMi('https://a.b/Uygarl-k-tohumu-/?sw=1'), false);
  assert.equal(swKapaliMi('https://a.b/'), false);
});

test('üretilen sw.js sözdizimi geçerli, sabitler gömülü, skipWaiting yalnız mesajda', () => {
  const kaynak = swKaynagiUret({
    yardimciKaynak: readFileSync(new URL('../src/pwa/yardimci.js', import.meta.url), 'utf8'),
    sablon: readFileSync(new URL('../src/pwa/sw.js', import.meta.url), 'utf8'),
    liste: ['index.html', 'assets/a.js'], onbellekAdi: 'ut-oyun-0123456789',
  });
  assert.doesNotThrow(() => new Script(kaynak));
  assert.ok(!/^\s*export\s/m.test(kaynak) && !/^\s*import\s/m.test(kaynak));
  assert.match(kaynak, /const ONBELLEK_ADI = "ut-oyun-0123456789";/);
  assert.equal((kaynak.match(/skipWaiting\(\)/g) || []).length, 1);
  assert.ok(!/localStorage|indexedDB/.test(kaynak.replace(/\/\/.*$/gm, '')), 'kalıcı depoya dokunmaz');
});
