# CHANGELOG_DEV (yalnız son kayıtlar; eskiler `docs/CHANGELOG_ARSIV.md`)

## 2026-12-05 — S9a S8 kusurları + yoğun köyde yaya dağılımı (Opus 5.5)
- `sprite.js`: pencere titreme fazı bina başına (vertex'te `modelMatrix[3].xz` hash → `vIsikFaz`; `uIsikFaz`/`kimlikFaz` kalktı); renkli (h/k) malzemede ışık maskesi yok. `gun_dongusu.js`: `isikGucu` = gece + 0.7·akşam. `koy.js` parlama: depthTest açık/depthWrite kapalı, örnekler kameraya g·0.9 kaydırılır; `bitenBinalar` yalnız i*→'' (k, ilk kurulum, bina sayısı/çağ değişimi hariç), karede ≤3.
- `koy.js` yaya ağı: adaylara yol karoları + iki bina arası boş karolar; düğüm ayağı ya da başı (0.3) görünürse kabul; ağırlık merkeze uzaklıkla azalır, kutudan >1 karo dışarıda ≤0.15; hedef seçiminde son 120 sn yoğunluk cezası (`YAYA_AG`, `koyKutusu`, `dugumAgirligi`, `komsuSec`, `agirlikliSec` dışa açık). Yoğun sahte köy (46 sprite, gerçek WebP oranı): iç düğüm %49→%68, iç ağırlık %61→%83, yürüyüşte 1 karodan dışarı %25→%8.
- Test: gun_dongusu/insaat/koy güncellendi (+3 test); npm test (371 geçer, 1 todo) + build geçti; tarayıcıda/e2e ve gerçek GPU'da shader derlemesi denenmedi.

## 2026-12-04 — S8b Sprite inşaat aşamaları + bitiş parlaması (Opus 5.5)
- Yeni `render/insaat.js`: i0 temel · i1 temel+iskele · i2 temel + bina sprite'ı alttan %55 açık (uv.y eşiği, 3 px geçiş, ton 0xd8c8b0, doygunluk 0.72) · i3 bina (0xeee4d4); ortak dokular `sprites/ortak/insaat_*.webp` ilk inşaat modelinde tembel yüklenir. `binalar.js` `spriteInsaatModeli`; doku yokken 3D taslak + `insaatBekliyor`, `koy.js` yüklenince yerinde çevirir. `?sprite=0` yolu aynen.
- `koy.js`: inşaat tozu (parçacık tip 5, bina başına 1/0.6 sn, ön kenarlar), inşaattaki sprite binada ≥2 işçi önyüzde (+x/+z yayı), `bitenBinalar` ile i*→''/k geçişinde 1.2 sn parlama (12 kıvılcım + zemin halkası + ışıma, additive, derinlik testi yok). Test: `tests/insaat.test.js` (+7), `tests/insaat_kapali.test.js` (+1); npm test (368 geçer, 1 todo) + build geçti; tarayıcıda/e2e denenmedi (shader derlemesi gerçek GPU'da doğrulanmadı).

## 2026-12-04 — S8a Akşam/gece akışı + sprite pencere ışıkları (Opus 5.5)
- Yeni `render/gun_dongusu.js` (saf): `gunEvresi(t, 420)` → {aksam, gece} (gündüz %62, akşam, gece, şafak; sürekli), `isikGucu`, `gunParametresi` (`?saat=gun|aksam|gece` sabit, `?gece=0` hep gündüz). `sahne.js` döngüsü her kare stil + `SPRITE_ISIK_U.uIsik`'i günceller (stil yoksa ışık 0).
- `stil.js`: tüm kiplerde `sicak()` sonrası `gunTonu()` (uAksam/uGece): akşam turuncu-pembe ×0.85 + mor gölge; gece ×0.45, lacivert, doygunluk −%30, parlak-sıcak pikseller korunur. `sprite.js`: SPRITE_ISIK kimliklerinde `<id>_isik.webp` maskesi doku ile birlikte yüklenir (hata → sessiz); maskeli malzemede fragment'e titreyen sıcak pencere ışığı (önbellek anahtarı `spriteDerin|isik`, maskesiz shader aynen).
- Test: yeni `tests/gun_dongusu.test.js` (+5), `stil_sicak.test.js` regex'i gunTonu'ya uyarlandı. npm test (360 geçer, 1 todo) + build geçti; tarayıcıda görsel olarak denenmedi.

## 2026-12-04 — S7c Görünürlük düzeltmesi: sprite derinlik eğimi + görünür yaya ağı (Muhendis)
- `sprite.js` `spriteDerinlikEgimi`: sprite derinliği uv.y ile geri itilir (alt 0.28g, üst 0.9g) → önündeki yaya/duman/ağaç artık örtülmüyor.
- `koy.js`: `spriteEngelleri` + `noktaOrtulu` + `yayaAgi` — yayalar yalnız ekranda görünen yürünür zemin düğümlerinde/aralarında yürür; boştaki halk merkez çevresinde dönmüyor; figürler düz boyalı (MeshBasic); duman daha dolgun/opak (sprite bacası ×1.5).
- `stil.js` sıcaklık: serin gölge + altın ışık, varsayılan 0.8. Test: koy/sprite S7c testleri.

## 2026-12-04 — S7a Köy canlılığı: sprite baca dumanı + yürüyen yayalar (Opus 5.5)
- `sprite.js` `S(cag, genislik, taban, duman)`: 13 girişe baca noktası [u, v, s?]; `binalar.js` `spriteDumani` bunları kamera ekran eksenlerine (sahne.js OFSET ∝ (1,1,1) → sağ (1,0,-1), yukarı (-1,2,-1)) çevirir. Hasarlı: tek az 'is'; kapalı: duman yok.
- `koy.js`: işçi ölçeği 1.3 → 1.9, `FIGUR_MAX` 90; yaya katmanı (`yayaSayisi`, `yayaKapilari`): görünür bina kapıları arasında düz yürüyüş, 1–3 sn bekleme, merkez/konut ağırlıklı, hash ile deterministik. Test: sprite.test.js (+2), yeni koy.test.js. Tarayıcıda görsel olarak denenmedi.

