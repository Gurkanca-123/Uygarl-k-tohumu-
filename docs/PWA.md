# PWA (G4): kurulabilir + çevrimdışı + güvenli güncelleme

## Parçalar
- `public/manifest.webmanifest`: `id`/`start_url`/`scope` = `./` (göreli; Pages'te `/Uygarl-k-tohumu-/`, Netlify'da `/`). İkonlar: 192/512 PNG (`any`), 512 maskable, svg. `index.html`: svg + PNG `icon`, `apple-touch-icon.png`.
- `tools/pwa/onbellek.js` (saf): `onbellekListesi(dosyalar, { haric })` → `{ liste, surum, onbellekAdi }`; `swKaynagiUret(...)`.
- `tools/pwa/eklenti.js`: Vite eklentisi (`vite.config.js`), yalnız `vite build`; derleme sonunda `dist/sw.js` yazar. Yalnız `olcum.html` girdisinin eriştiği parçalar derleme grafiğinden bulunup hariç tutulur (`olcumCiktilari`).
- `src/pwa/yardimci.js` (saf, testli): `atlanmaliMi`, `ilkYoluMu`, `silinecekOnbellekler`, `onbellegeUygunMu`. Derlemede `export`'suz hâliyle sw.js'e gömülür → bu dosyaya `import` yazmayın.
- `src/pwa/sw.js`: SW şablonu (tek başına çalışmaz). `src/pwa/kayit.js`: kayıt + güncelleme akışı (`main.js` → `pwaKur`).

## Ön önbellek
Derlenen `index.html` + `assets/` JS/CSS + manifest + ikonlar + `sprites/**.webp` + `models/**.glb`.
Hariç: `ilk/**`, `olcum.html` ve yalnız ona ait parçalar, `sw.js`, `.map`, `.md`, diğer html'ler, sprites/models altındaki png'ler.
Önbellek adı `ut-oyun-<sürüm>`; sürüm = yollar + dosya içeriklerinden sha256'nın ilk 10 hanesi (her içerik değişikliğinde değişir).

## sw.js davranışı
- install: listeyi `cache.addAll` ile indirir (atomik; biri başarısızsa kurulum başarısız). `skipWaiting` kendiliğinden ÇAĞRILMAZ.
- activate: yalnız `ut-oyun-` önekli ve güncel olmayan önbellekleri siler; `clients.claim()`. localStorage/IndexedDB'ye dokunmaz.
- fetch: GET dışı, başka origin, kapsam altındaki `ilk/` (ve `ilk`), `sw.js` → `respondWith` yok (tarayıcıya kalır).
  Gezinme: ağ önce (3 sn zaman aşımı), olmazsa önbellekteki `index.html`. Diğer varlıklar: önbellek önce, yoksa ağ (200 yanıt güncel önbelleğe eklenir).
- message `'GUNCELLE'` → `skipWaiting()`.

## Güncelleme akışı
1. Açılışta ve sekme görünür olunca `registration.update()`.
2. Yeni sw.js bayt farkı → yeni sürüm kurulur, **bekler** (eski sürüm sayfayı denetlemeye devam eder).
3. Arayüzde kalıcı "Yeni sürüm hazır — Yenile" (`Arayuz.guncellemeBildir`). Tıklanınca `oyun.kaydetSessiz()`, bekleyene `'GUNCELLE'`.
4. `controllerchange` → sayfa bir kez yenilenir (ilk kurulumdaki `clients.claim` yenileme yapmaz). Yeni sürüm etkinleşince eski `ut-oyun-` önbelleği silinir.
Kayıt formatı ve localStorage anahtarları değişmez; SW yalnız Cache Storage kullanır.

## Kaçış: `?sw=0`
Adreste `?sw=0` varsa SW kaydedilmez ve bu kapsamdaki mevcut kayıt kaldırılır (hata ayıklama). Geliştirmede (`npm run dev`) SW hiç kaydedilmez.

## /ilk/ hariç tutma
SW kapsamı (`./`) teknik olarak `ilk/`'i de içerir (`/Uygarl-k-tohumu-/ilk/`). Bu yüzden fetch tarafında `ilkYoluMu` ile atlanır: istekler doğrudan ağa gider, önbelleğe girmez, ön önbellek listesinde yer almaz. `ilk:` önekli localStorage anahtarlarına dokunulmaz.

## Test
- `npm test` → `tests/pwa.test.js` (liste/sürüm, olcum hariç tutma, fetch atlama, önbellek temizleme, üretilen sw.js sözdizimi).
- `npm run build && npm run e2e:pwa` → `tests/e2e/pwa.mjs` (SW denetimi, manifest/ikonlar, çevrimdışı açılış, yeni sürüm + Yenile, eski önbellek silinir, localStorage korunur, /ilk/ SW dışı). Test `dist/sw.js`'i geçici değiştirir, sonunda geri yazar.
