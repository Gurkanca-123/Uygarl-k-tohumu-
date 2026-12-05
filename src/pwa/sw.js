// Service worker kaynak şablonu. Tek başına çalışmaz: derlemede tools/pwa/eklenti.js başına
// src/pwa/yardimci.js'i (export'suz) ve şu sabitleri ekleyip dist/sw.js'i yazar:
//   ONBELLEK_ADI  — 'ut-oyun-<sürüm>' (sürüm = liste + dosya içeriklerinden kısa hash)
//   ON_ONBELLEK   — sw.js'e göreli ön önbellek yolları (ilk öğe index.html)
// Kurallar: skipWaiting yalnız 'GUNCELLE' mesajıyla; localStorage/IndexedDB'ye asla dokunulmaz.
/* global ONBELLEK_ADI, ON_ONBELLEK, atlanmaliMi, silinecekOnbellekler, onbellegeUygunMu */

const GEZINME_ZAMAN_ASIMI = 3000; // ms; ağ bu sürede yanıt vermezse önbellekteki index.html
const INDEX_URL = new URL('index.html', self.location).href;

// Kurulum: tüm listeyi indir (addAll atomiktir: biri başarısızsa kurulum başarısız olur).
// HTTP önbelleğini atlamak için cache: 'reload'.
self.addEventListener('install', (olay) => {
  olay.waitUntil(
    caches.open(ONBELLEK_ADI).then((c) => c.addAll(ON_ONBELLEK.map((y) => new Request(new URL(y, self.location).href, { cache: 'reload' })))),
  );
});

// Etkinleşme: yalnız eski `ut-oyun-` önbelleklerini sil, açık sekmeleri hemen denetle.
self.addEventListener('activate', (olay) => {
  olay.waitUntil((async () => {
    const adlar = await caches.keys();
    await Promise.all(silinecekOnbellekler(adlar, ONBELLEK_ADI).map((a) => caches.delete(a)));
    await self.clients.claim();
  })());
});

// Kullanıcı "Yenile"ye bastığında arayüz bekleyen sürüme 'GUNCELLE' gönderir.
self.addEventListener('message', (olay) => {
  const v = olay.data;
  if (v === 'GUNCELLE' || (v && v.tip === 'GUNCELLE')) self.skipWaiting();
});

function zamanAsimi(soz, ms) {
  return new Promise((coz, reddet) => {
    const t = setTimeout(() => reddet(new Error('zaman aşımı')), ms);
    soz.then((v) => { clearTimeout(t); coz(v); }, (e) => { clearTimeout(t); reddet(e); });
  });
}

// Gezinme: ağ önce; ağ yoksa ya da geç kalırsa önbellekteki index.html. Önbellek de yoksa ağı bekle.
async function gezinme(istek) {
  const ag = fetch(istek);
  try {
    return await zamanAsimi(ag, GEZINME_ZAMAN_ASIMI);
  } catch {
    const c = await caches.open(ONBELLEK_ADI);
    const y = await c.match(INDEX_URL);
    return y || ag;
  }
}

// Diğer varlıklar: önbellek önce; yoksa ağ ve başarılı yanıtı güncel önbelleğe ekle.
async function varlik(istek) {
  const c = await caches.open(ONBELLEK_ADI);
  const y = await c.match(istek);
  if (y) return y;
  const yanit = await fetch(istek);
  if (onbellegeUygunMu(yanit)) c.put(istek, yanit.clone()).catch(() => { /* kota vb.: yok say */ });
  return yanit;
}

self.addEventListener('fetch', (olay) => {
  const istek = olay.request;
  if (atlanmaliMi({ method: istek.method, url: istek.url, kapsam: self.registration.scope })) return; // tarayıcıya bırak
  if (istek.mode === 'navigate') olay.respondWith(gezinme(istek));
  else olay.respondWith(varlik(istek));
});
