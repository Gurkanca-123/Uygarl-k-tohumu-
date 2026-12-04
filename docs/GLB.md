# GLB bina modeli sözleşmesi (Blender → oyun)

Yükleyici: `src/render/glb.js` · kullanım: `src/render/binalar.js` `modelVerisi` (yeni mimari motor açıkken).

## Dosya
- Yol: `public/models/<cag>/<id>.glb` (ör. `public/models/tasdevri/kulube.glb`). URL `document.baseURI`'ye göre çözülür (GitHub Pages alt yolu).
- Oyuna tanıtma: `glb.js` `GLB_LISTE`'ye `id: '<cag>'` ekle. Dosya yoksa/bozuksa konsola tek uyarı, prosedürel modele düşülür.
- Kapatma: `?glb=0` ya da `localStorage.ut_glb = '0'`.

## Geometri
- Birim = karo: 1×1 bina ~0.9 genişlik, 2×2 ~1.8. Y yukarı, taban y=0 (yükleyici ZEMIN_Y kadar kaydırır), merkez orijinde. Kapı +Z yönüne.
- Oyun, prosedürel modellerdeki gibi ek ölçek uygular (konut/üretim ×1.24, merkez ×1.3, seviye başına +0.04); modeli bu ölçek olmadan hazırla.
- Doku koordinatı (UV) ve köşe rengi yok sayılır: UV atlas üzerinden dünya konumundan üretilir. Normaller dışa aktarılır: Blender'daki Shade Smooth/Flat aynen kullanılır (normal yoksa düz hesaplanır).
- İnşaat aşamaları parçaların yüksekliğine göre gösterilir: binayı birkaç nesneye böl (temel, duvar, çatı) ki inşaat kademeli görünsün.
- Tek seviye, tek varyant, LOD yok (V1).

## Malzeme
- Ad `<doku>` veya `<doku>.<herhangi>`; doku: `saman, deri, kutuk, tahta, kerpic, tasBlok, moloz, kiremit, arduvaz, yariAhsap, mermer, kumas, toprak, ekin, hasir, duz`. Bilinmeyen → `duz`.
- Renk = Base Color (baseColorFactor); doku görüntüsü kullanılmaz.
- Adında `isil` geçen malzeme ışıklı çizilir (pencere ışığı, ateş parıltısı); ör. `duz.isil`.

## Boş nesneler (Empty)
- Adı `duman…` → duman kaynağı (konum, ölçek = scale.x, tip 'is').
- Adı `ates…` → ateş/kıvılcım kaynağı (konum, ölçek = scale.x).
