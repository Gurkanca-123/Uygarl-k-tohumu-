# CHANGELOG ARŞİVİ (aşama 0–3 ayrıntıları)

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

## 2026-12-04 — S7b Sıcak ışık + su hareketi (Opus 5.5)
- `stil.js`: tüm kiplerin son işlemine `sicak()` derecelendirmesi (uSicak, varsayılan 0,6; `?sicak=0` kapatır, `?sicak=0..1`): gölge → sıcak kahve, ışık → altın, doygunluk +%6, parlaklık korunur (sprite'lar dahil). `sahne.js` güneş 0xffe4bf / gök 0xd8e2f2; `cag_atmosfer.js` Taş Devri/Antik/Orta Çağ güneş+gök ılımlı ısıtıldı.
- `harita.js`: su malzemesine kıyı öznitelikleri (`kiyiVerisi`: kenar/köşe kara, BFS uzaklık) → nabız atan köpük bandı + kayan ışık benekleri (kıyıdan uzakta söner); çimen/yol karolarına lekeli çim tonu. Not: varsayılan `bd`'de harita ağları gizli (su `stil_bd.js`'te), bu iki etki yalnız `?stil=eski|a|b|c`'de görünür.
- Test: `tests/stil_sicak.test.js` (uSicak/`?sicak=0`, kaynakta uniform, kiyiVerisi). e2e/görsel kontrol denenmedi.

## 2026-12-04 — S6 Sprite'lar WebP (Opus 5.5)
- `sprite.js`: yükleme `sprites/<cag>/<id>.webp` (mantık aynı; `?sprite=0` ve dosya yoksa eski modele düşme duruyor).
- 61 sprite PNG → WebP (renk q90, alfa kayıpsız, method 6): public/sprites 15.4 MB → 3.0 MB. PNG ana kopyalar silinmedi, `tools/sprite/png/<cag>/` altına taşındı (yayına girmez). `kes.py` artık doğrudan WebP yazar (`PNG=<klasör>` ile PNG de).
- Test: sprite.test.js (.webp var, public/sprites'ta .png yok, RIFF/WEBP başlığı).

## 2026-12-04 — S5 Orta Çağ sprite'ları (Opus 5.5)
- `sprite.js`: `SPRITE_LISTE` 52 giriş (+11 Orta Çağ, `public/sprites/ortacag/`); sur_parcasi çevre zinciri → 3D kalır.
- `tools/sprite/kes.py`: 6 katalog kesimi + 5 üretilen; üst kenardaki tam genişlik katalog çizgisi otomatik silinir.
- Test: sprite.test.js (52 giriş, ortacag önyüklemesi).

## 2026-12-04 — S4 Antik sprite'ları + üretilenlerde ton eşleme (Opus 5.5)
- `sprite.js`: `SPRITE_LISTE` 41 giriş (+11 Antik, `public/sprites/antik/`); Antik ölçekleri oyunda görüntüyle ayarlandı (genislik ayak izine göre çarpan; 2x2/3x3 ≈ 1.0).
- `tools/sprite/kes.py`: üretilen görsel önce 205 px'e (katalog çözünürlüğü) inip kesilenler gibi 3x büyütülür (ton/detay farkı azalır; 8 eski üretilen PNG yeniden üretildi). `CIM` tablosu: üretilende çim silme kapsamı tam/alt/yok (asma, ekin, servi korunur). sulanan_tarla ve demirci yeni üretimle tahil_bahcesi/eritme_firini'nden ayrıldı.
- Test: sprite.test.js (41 giriş, antik önyüklemesi; bronz testi "antik dışı" olarak daraltıldı).

## 2026-12-04 — S3 Bronz sprite'ları + totem (Opus 5.5)
- `sprite.js`: `SPRITE_LISTE` 30 giriş (+totem, +12 Bronz); alet_yapimcisi/magara_resmi/sifaci_cadiri yeni PNG ölçüleri. Yalnız cit/nobet_citi 3D; üretilen görsellerin kaynağı `docs/referans/uretilen/`.
- Test: sprite.test.js (30 giriş, bronz önyüklemesi). PNG'ler tools/sprite/kes.py çıktısı (8'i GenerateImage üretimi); ölçekler oyunda görüntüyle ayarlandı.

## 2026-12-04 — S2 Göçebe + Taş Devri sprite köyü (Opus 5.5)
- `sprite.js`: `SPRITE_LISTE` 17 giriş (8 Göçebe + 9 Taş Devri; totem/cit/nobet_citi bilerek 3D; magara_resmi zayıf eşlemeyle eklendi). `spriteOnyukleListesi(cag)`: çağ + sırası düşük çağlar. Malzeme: `transparent, alphaTest 0.3, depthWrite` (0.02'de üst üste binen sprite'larda kesik kenar/çizgi izi çıktı).
- `tools/sprite/kes.py`: kaide alt bandında çim tonlu pikseller saydamlaşır (bina oyunun toprağına oturur), 3x/4x LANCZOS + UnsharpMask.
- Rakip kasabası ağaç altında kalmasın: `rakip_plan.js rakipKaroKumesi` (ayak izi + 1 pay); `stil_d sacilim` bu karoları ve oyuncu `dolu` orman karolarını atlar, `stil_bd` ek ağaçları süzer; arazi/süs yeniden kurma anahtarına `rakipAnahtar` eklendi.
- Test: sprite.test.js (PNG var, önyükleme, malzeme), rakip-render.test.js (karo kümesi). Oyunda görüntü denenmedi.

## 2026-12-04 — S1 bina sprite'ları (Opus 5.5)
- Yeni `src/render/sprite.js`: `SPRITE_LISTE` (kulube/tas_ocagi/ocak_meydani, Taş Devri), `spriteAcik` (varsayılan açık; `?sprite=0`/`ut_sprite=0`), tembel TextureLoader + önbellek, `spriteDoku/Onyukle/Dinle/TestAyarla`, paylaşılan SpriteMaterial.
- `binalar.js binaModeli`: tamam/hasarlı/kapalı + doku varsa Sprite grubu (alphaTest 0.5, kameraya doğru g·0.9 kaydırma, `userData.sprite`); inşaat/iş/hayalet eski yoldan (GLB kodu duruyor). `sahne.js` + `rakip.js`: sprite döndürülmez; sahne çağ değişiminde önyükler, dinleyiciyle yeniden kurar. Seçim zemin düzlemine ışın — değişmedi.
- Test: `tests/sprite.test.js`, `tests/sprite_kapali.test.js`. Oyunda görüntü denenmedi.

## 2026-12-04 — V2b GLB koyuluk/çizgi düzeltmesi (Opus 5.5)
- `glb.js parcalariCikar`: GLB `normal` özniteliği kopyalanır (matrixWorld ile döner), parça `yumusak: !!normal`; `binalar.js` GLB dalı `yumusak: p.yumusak` geçirir (AO/malzeme değişmedi). `docs/GLB.md`: Shade Smooth/Flat aynen kullanılır. Test: normal korunması + dönüşüm + modelVerisi'nde pürüzsüzlük.
- `ortak.py`: `_nesne/ag(yumusak=bool|f(yüz))`; silindir yan yüzleri ve koni yan yüzleri Shade Smooth (kapak/taban flat), `birlestir` yüz bayrağını korur; kaya/kutu flat. Kulübe örtü şeritleri orta sütunlu + smooth. Toprak disk/yamalar 'duz'; palet aydınlatıldı (saman #d9b766, deri #c9a57a, ahşap #9a6a40, toprak #a8865a, kaya #b9b3a8/#cfc8bc, kesme taş #d6cdbb). Ocak meydanı: disk 0.02 + iç meydan 0.02, halka/kütük/ateş Z0=0.04. Üçgen: 696 / 1013 / 1108. Oyunda görüntü denenmedi.

## 2026-12-04 — V2 Blender pilotu (Opus 5.5)
- `tools/blender/ortak.py` (temizle, malzeme(doku,hex[,isil]) sRGB→doğrusal, silindir/koni/kutu(pah,sars)/kaya(ikosfer)/yama/ag, bos, grup birleştirme, disari: GLB +Y, Draco/UV yok, üçgen/ayak izi/başlık/boyut yazdırır). `tools/blender/tasdevri/{kulube,tas_ocagi,ocak_meydani}.py` → `public/models/tasdevri/*.glb`: 640 / 1013 / 1102 üçgen, 44.6 / 71.5 / 74.2 KB (düz normal ayrık köşe → 2×2'ler 60 KB üstü). Gruplar: temel/iskelet/ortu, zemin/kaya/iskele/yigin, zemin/halka/ocak. `docs/LISANSLAR.md` açıldı. Oyunda görüntü denenmedi.

## 2026-12-04 — V1 GLB yükleyici (Opus 5.5)
- Yeni `render/glb.js` (`glbYukle` tek fetch + dinamik GLTFLoader, `glbParcalar` eşzamanlı önbellek, `parcalariCikar`, `glbOnyukle(cag)`, `glbDinle`, `glbAcik` — `?glb=0`/`ut_glb=0` kapatır, `GLB_LISTE` pilot: kulube/tas_ocagi/ocak_meydani). `binalar.js` `modelVerisi`: yeni motor + GLB varsa parçalar `Kurucu.ekle`'den geçer (anahtar `|g`, tek varyant/LOD), `glbGecersiz(id)`. `sahne.js`: çağ değişince önyükleme, yükleme bitince binalar yeniden kurulur. Sözleşme `docs/GLB.md`. Testler `tests/glb.test.js`, `tests/glb_kapali.test.js`. Gerçek .glb dosyası henüz yok (V2 Blender); tarayıcıda yükleme denenmedi.

## 2026-12-04 — R12b yenilgi (Opus 5.5)
- `core/yenilgi.js` `adimYenilgi` (ADIMLAR 'z'; yalnız `ZORLUK.yenilgi`): nüfus ≤2 ×3 gün / huzur ≤5 ×5 gün / art arda 3 savunma yenilgisi; her tur `yenilgi_uyari`, nüfus 0 anında. Sabitler `denge.js` `YENILGI_*`. `nufus.js` taban yenilgi açıkken 0 (Kolay'da NUFUS_MIN). `turIlerlet`/`mevsimSonunaIlerlet` ve `ui/oyun.js` komut/tur kilidi ('Şehir düştü.'). Kayıt v6 (`goc5to6`, eski artArdaYenilgi ≤2'ye kırpılır), `ANAHTARLAR.yedek` (bitmiş durumla yazılamaz), `yedekAl`/`sonKayadaDon`. `arayuz.js` kapatılamaz 'Şehir Düştü' penceresi. `tests/yenilgi.test.js` (12); 4 eski test yeni tabana uyarlandı. Ölçüm: pasif Bronz+ Normal oyun 'dusus' ile düşüyor.

## 2026-12-04 — R11 felaket olayları (Opus 5.5)
- `data/olaylar.js` +8: `kuraklik_belirtisi`→`kuraklik`, `yangin`, `yayilan_salgin`→`salgin_dalgasi`, `kitlik`, `deprem`, `cekirge_surusu` (hepsi kötü, hazırlıklı seçenek bedelli). `core/olay.js`: kötü olay ağırlığı × `ZORLUK.kotuOlay`; kurtarma yalnız `ZORLUK.kurtarma` (Kolay); aktif tehdit varken kötü olay havuz dışı; yeni koşul `binaSayisiMin`. `tests/tehdit-olay.test.js` (10); 2 kurtarma testi Kolay'a alındı. Bot Göçebe ölçütü 40/50 (sınırda).

## 2026-12-04 — R10 rakip akınları ve savaş (Opus 5.5)
- Tehdit motoruna bağlı (ayrı simülatör yok). `data/tehditler.js` kaynak `rakip` + `rakip_akini`/`rakip_ordusu` (`yalnizRakip`, agirlik 0; ordu Bronz+ istila benzeri sonuç, sabit tazminat). `data/rakipler.js` R10 sabitleri. `core/tehdit.js` `rakipTehditDogur`/`rakipTehditGucu`/`tehditAdi`, sonuç → rakip ilişkisi/nüfusu, savaşta 2 püskürtme → 'gergin'. `core/rakip.js` `rakipSaldirilari` (akın niyeti; savaşta 6 günde bir; yuva/olay/nefes/gerginlik<60 ise bekler). Şema: `istege` alanı (rakipId, savasPuskurtme, savasSayac; sürüm bump yok). `tests/tehdit_rakip.test.js` (9 test); `tehdit_caglar` sayım testi yalnız-rakip satırları hariç sayar.

## 2026-12-04 — R12a dört zorluk düzeyi (Opus 5.5)
- `data/denge.js` `ZORLUK` = kolay/normal/zor/cokzor (+yenilgi, merhamet, baslangic, uretim, tuketim, kotuOlay, kurtarma, aciklama; mvp kalktı), `MERHAMET_ZORLUK='kolay'`; `RAKIP_ZORLUK` +`saldiri` (yalnız veri). Çekirdek: başlangıç kaynağı/üretim (vergi hariç)/yiyecek tüketimi çarpanı, merhamet yalnız `merhamet:true`. Kayıt v5 (`goc4to5`: barisci/rahat→kolay). Menü: Yeni Oyun → zorluk seçimi. `tests/zorluk.test.js` (6 test).

## 2026-12-04 — R09 rakip diplomasisi + Komşular sekmesi (Opus 5.5)
- `core/rakip.js`: `rakipTeklifCevapla/HediyeVer/BarisIste/SavasIlan/IttifakTeklif`, `durumuIliskiyeGoreAyarla` (adimRakip mevsiminde de); `ui/rakip.js` `rakipSekmesi` (Çağ'dan önce 🏳); `tests/rakip-diplomasi.test.js` (7 test).

## 2026-12-04 — R08b rakip kasabası çizimi (Opus 5.5)
- `render/rakip_plan.js` (saf deterministik plan: çağ merkezi + min(12,3+⌊nüfus/6⌋) konut + 2–3 savunma, su/dağ atlanır), `render/rakip.js` `RakipCizim` (binaModeli, renkli sancak, LineLoop toprak; yalnız anahtar değişince kurar), `sahne.js` ayrı `rakipGrup`. Test `tests/rakip-render.test.js`.

## 2026-12-04 — R08a rakip keşfi + toprak inşa yasağı (Opus 5.5)
- `rakipKaroSahibi` (Öklid, eşitlikte yakın merkez→küçük id), `kesifUygula` yeni açılan karo rakip merkezi/toprağına değince `kesfedildi`+'rakip_kesif' bildirimi, `yerUygunMu`/`uygunYerler` rakip toprağını reddeder, toprak büyümesi oyuncu merkezine ≥8 karo pay bırakır; `tests/rakip-harita.test.js` (6 test).

## 2026-12-04 — R07b rakip YZ adımı (Opus 5.5)
- `src/core/rakip.js` `adimRakip` (ADIMLAR `o2`, yalnız `rakipRng`), `RAKIP_ZORLUK`/`RAKIP_NIYETLER`/`RAKIP_TAKAS` tabloları, 7 test; AÇIK: şema `niyet` metin → nesne niyet kayıtta null'a düşüyor, 3 kayıt testi kırık (şema+göç v5 gerekli).

## 2026-12-04 — R07a rakip verisi + durum/kayıt v4 (Opus 5.5)
- `src/data/rakipler.js` (tablolar + `rakipBaslangic`, alt-tohum `rakip:<tohum>`), `yeniOyun` `rakipler`/`rakipRng`, `DURUM_SURUM`=4 (şema `sinir` kırpma, harita dışı/yinelenen rakip atılır), `goc3to4`; `tests/rakip.test.js` (8); tehdit testlerinde sabit sürüm 3→4.

## 2026-12-04 — R04a Bronz Çağı kerpiç kenti, 12 bina (Opus 5.5)
- Yeni `bronz` stil paketi (`MIMARI_CAGLAR`'a eklendi, oyun çağı bronz→bronz); `bronz.js` 6 tarif + ortak kerpiç parçaları (kerpicKutle, kapiK, mazgalK, hasirTente, sadufK, hurmaK, kulce…), koyMeydani/demirci/eritmeFirini/ambar/sulananTarla/muhafizKulesi yeniden; test R04A (tavan 2400/3600, köy meydanı > mabet > diğerleri). Ekran görüntüsü incelemesi yapılmadı.

## 2026-12-04 — R03b ilkel dil 8 binaya (Opus 5.5)
- `ciftlik.js` agil/tahilBahcesi/erzakCukuru/kurutmaRafi, `savunma.js` cit/nobetCiti/gozcuDiregi, `atolyeler.js` aletYapimcisi yeniden (3 varyant; açık kuru taş `tasSira`, kafatası/boynuz, keçe/kırmızı-mavi aksan, merdiven, tuğ); test R03B listesi (tavan 2400, cit/nobet_citi 1200; merkez testine girmez). Ekran görüntüsü incelemesi yapılmadı.

## 2026-12-04 — R03a Göçebe/Taş Devri bina seti, dilim 1 (Opus 5.5)
- `tarifler/ilkel.js` 10 tarif + `merkez.js` `kampAtesi`/`ocakMeydani` yeniden: göçebe = keçe yurt/tündük, sancak, flama, canlı keçe deseni; taş devri = taş temelli kulübe, dik koyu saman, okr boya, menhir/trilit/dolmen. `parcalar_ilkel.js`: `alev, dikiliTas, desenHalka, flama, sancak, keceYurt, ILK_RENK`. Test: `mimari.test.js` R03a (12 kimlik, üçgen tavanı merkez 3600/diğer 2400, belirleyicilik, merkez yüksekliği). Ekran görüntüsü incelemesi yapılmadı (koordinatörde).

## 2026-12-04 — R02 çağ atmosferi temeli (Opus 5.5)
- Yeni `src/render/cag_atmosfer.js` (`CAG_ATMOSFER`, `atmosferAl`, `siddetHarmanla`); `sahne.js` `atmosferUygula`/`gunesAciUygula` (çağ|mevsim değişince, mevsim tabanı üstüne çağ harmanı; yeni ışık/ağ/geçiş yok); `harita.js` `cagRenkAyarla` (eski stil karo rengi); `stil_bd.js` palet çim/toprak çarpanı, `isik()` sonunda atmosfer, `tik()` çağ algısı + arazi anahtarında çağ. Test: `tests/cag_atmosfer.test.js`. Ekran görüntüsü incelemesi yapılmadı.

## 2026-12-04 — R01 kayıt güvenliği + boşta kare tasarrufu (Opus 5.5)
- `kayit.js`: `oku` bozuk-yedek yazımı ve `turIlerletVeKaydet` yazımı fırlatmaz (`kayitHatasi: true`). `oyun.js`: `kayitSonucu` ile 'hata' yalnız false→true geçişinde; `mevsimSonu` artık YENİ durumu kaydediyor (hata düzeltmesi). `sahne.js`: `document.hidden` iken çizim yok; performans kalitesinde ortam ~15 fps. Test: `tests/oyun_kayit.test.js`.

## 2026-10-30 — Çocuklar çalışmaz + halk defteri (kullanıcı kararı) (Sonnet 5.5)
- `denge.js`: `COCUK_SURE = 5` (1 mevsim), `YETISKIN_YAS`. `yardimci.js`: `halkEkle/halkCikar/cocukSayisi/calismaGucu`; `kisiEkle(d, n, cocuk)`; işçi hesapları (`yaraliSayisi`, `etkinAtama`, `issizSayisi`, `atamaDuzelt`) ve `isAta` çalışma gücüne bağlandı.
- Doğum: çocuk doğar, atanmaz, işsiz sayılmaz, yiyecek tüketir. Kayıp: önce çocuklar. Göçmen/başlangıç: yetişkin. Şema: `halk[{id,dogum}]`, `halkSayac` (kayıt sürümü 3 AYNI; eski kayıt açılır, herkes yetişkin).
- UI: İş panelinde "👶 N çocuk" satırı, nüfus çipinde çocuk sayısı, "N/çalışma gücü çalışıyor".
- Denge etkisi: Göçebe bot ortanca 28→33 tur; test bandı 20–32 → 20–36 (43/50). Ayrıntı `docs/DENGE_BULGULARI.md`. Testler: `tests/cocuk.test.js` (7) + 3 eski test güncellendi; toplam 236 (235 geçer + 1 todo). Uzun sim değişmezlerine halk denetimi eklendi (0 ihlal).

## 2026-10-30 — Denge düzeltmeleri (kullanıcı onaylı) (Sonnet 5.5)
- Taş Ocağı: `karo:tasli` bitişiklik bonusu (+%25/karo, max 2). Çağ penceresi: yiyecek bozulması yüzünden ulaşılamayan geçiş maliyeti için 💡 ipucu (`cagSartlari().ipuclari`; şartı değiştirmez).
- `tests/denge_ipuclari.test.js` (2); toplam 229 (228 geçer + 1 todo). `docs/VATANDAS.md`: bireysel vatandaş "defter" tasarım önerisi (UYGULANMADI, onay bekliyor).

## 2026-10-30 — Bina evrimi + uzun simülasyon altyapısı (Sonnet 5.5)
- **Evrim (yerinde dönüşüm):** `binalar.js` `evrim:` alanı (çadır→kulübe→kerpiç→taş ev→yarı ahşap; tahıl bahçesi→sulanan tarla→çiftlik; alet yapımcısı→demirci; çit→sur; kurutma rafı→erzak çukuru).
  `denge.js` `EVRIM_MALIYET = 0.70`. `core/insa.js`: `evrimMaliyeti/evrimEdilebilirMi/evrimYap/evrimCok/evrimAdaylari`; kuyruk girdisi `evrim:<uid>` (eşzamanlı sınıra sayılmaz, eski bina çalışmaya devam eder),
  ödenen+hedef `d.istatistik.evrim[uid]` (KAYIT ŞEMASI/SÜRÜMÜ DEĞİŞMEDİ, eski kayıtlar açılır). Seviye = min(max(1, eski−1), hedef sınırı). Evrim sırasında hedefin 3×3 alanı `izgara()` ile ayrılır; bitişte sığmazsa iptal + iade.
  `cag.js`: çağ atlayınca `evrim_hazir` bildirimi (otomatik dönüşüm yok). UI: bina kartında "🔄 Evrim → X" (maliyet çipleri, eksik şart, iki dokunuş onay) + "Tüm … → X" toplu seçim.
- `dogrula.js`: evrim hedefi doğrulaması. `render/binalar.js`: evrim sürerken yükseltme görünümü. `isdagit.js`: evrimdeki bina işçi alabilir.
- Testler: `tests/evrim.test.js` (23), `tests/uzun_sim.test.js` (7); toplam 227 (226 geçer + 1 todo). `tests/yardimci/uzun_sim.js`: tüm çağlar botu + değişmez denetimi; `node tests/yardimci/uzun_sim.js <tohum> <gün> <zorluk> [çağ]`.
- `docs/DENGE_BULGULARI.md`: ölçüm + 9 denge bulgusu (HİÇBİR SAYI DEĞİŞMEDİ).
## 2026-10-30 — Kalan tüm binalar yeni mimari motorda: 55/55 (Sonnet 5.5)
- Eklenen aileler: tarım (çiftlik, ambar, ağıl, tahıl bahçesi, erzak çukuru, sulanan tarla, bağ-bahçe, kurutma rafı), lonca binası, darüşşifa, savunma (sur parçası, çit, nöbet çiti, gözcü direği, muhafız kulesi, kışla), ilkel çağ (10), bronz (6), antik (7), merkezler (5). Hepsi 3 varyant; çevre parçaları (cit, sur_parcasi) komşu maskesiyle uyumlu.
- Yeni parça modülleri: `parcalar_tarim/lonca/ilkel.js`. `tests/mimari.test.js` kayıtlı tüm binaları otomatik denetler. `tests/e2e/oyna.mjs`: `MIMARI=yeni npm run e2e` ile tam oyun yeni motor açıkken.
- Oyun verisi/mekanik değişmedi; yeni motor hâlâ varsayılan KAPALI. Şehir geneli bütünlük (çatı rengi, ışık, LOD) bir sonraki ortak aşama.

## 2026-10-30 — Kale, manastır, han ve atölyeler (Sonnet 5.5)
- Yeni tarifler (her biri 3 varyant): `kale`, `manastir`, `han`, `demirci`, `eritme_firini`, `dokuma_atolyesi`, `darphane`, `alet_yapimcisi`. Ortak parça modülleri: `parcalar_kale/avlu/han/atolye.js`. `antik` ve `ilkel` stil paketleri kullanıma alındı.
- `tests/mimari.test.js`: kayıtlı tüm binalar için ortak denetim (≥3 varyant, üçgen/bellek/taşma, LOD, durumlar). Denetim `yari_ahsap_ev` atölyeli varyantının karo dışına taştığını yakaladı; küçültüldü (görsel karakter korundu).
- Oyun verisi/mekanik değişmedi; yeni motor varsayılan kapalı.

## 2026-10-30 — Katedral + su değirmeni + ortak üretim sistemi (Sonnet 5.5)
- `tarifler/katedral.js` (3 varyant, ~13 bin üçgen, vitray/gül pencere/uçan payanda/ikiz kule) ve `tarifler/degirmen.js` (3 varyant, dönen su çarkı ayrı geometri + kanal/savak/köprü). Ortak: `kanat.js` (evden çıkarıldı), `parcalar_anit.js`, `parcalar_su.js`, `Yerel` ölçeği.
- `binalar.js`: pervane mesh'i `v.pervane.geo/ry` destekler (eski rüzgâr değirmeni aynen). Oyun mekaniği/veri dokunulmadı. Yeni motor yine varsayılan KAPALI.
- KARAR/RAPOR: 'Değirmen' görseli rüzgâr değirmeninden SU değirmenine döndü (araştırma `su_degirmeni`; işlev aynı). Katedral tekil olduğundan varyant oyun başına tek. Sol/arka yüzler ayrıntısız (kamera sabit).

## 2026-10-30 — Ev prototipi 2. görsel geçiş + kamera LOD'u (Sonnet 5.5)
- Ev: toprak tonlu çatı paleti (ocra/kahve karışımı, yosunlu dilim, yaşlı dilim), kapı feneri, taş taban kuşağı, baca çömleği, alçak bahçe çitleri, varyanta özgü iskelet deseni (carpraz/x/v/ince). Kullanıcı kararı: gerçek cihaz ölçümü yok; görsel kalite öncelikli.
- LOD: `mimariLod` (zoom 2.0 eşiği, histerezis) + `sahne.js` bağlantısı (yalnız mimari motorlu binalar etkilenir). Testler 9 → 11 (kaynak sınırları, LOD).

## 2026-10-30 — Prosedürel mimari motor temeli + yarı ahşap ev prototipi (Sonnet 5.5)
- Yeni `src/render/mimari/` (geometri, çatı, parçalar, çağ stilleri, varyasyon, `yari_ahsap_ev` 4 varyant); ayrıntı: `docs/MIMARI_URETIM.md`. Varsayılan KAPALI (`?mimari=yeni`). `binalar.js`'e yalnız kanca eklendi (`modelVerisi` dışa açık + `vr/yeni/lod` parametreleri); eski modeller değişmedi. Geri dönüş: dal `yedek/mimari-oncesi`.
- Ölçüm/karşılaştırma: `olcum.html` (build'e dahil, `vite.config.js` iki girişli), `karsilastir.html` (dev), `tests/e2e/mimari.mjs`, `tests/mimari.test.js` (7 test). `npm test` 203/204 (+1 todo), e2e 111/111.
- Konut üçgeni 3,5–4,7 bin (eski 0,87 bin) — gerçek telefonda ölçülmedi (yalnız SwiftShader). Çağ verisi (5 çağ) değişmedi; altı çağ stil paketi taslak.

## 2026-10-29 — Ekran bildirimleri azaltıldı (Sonnet 5.5)
- `arayuz.js`: toast yalnız önemli kodlar için (`ONEMLI_KOD`/`KRITIK_KOD`); inşaat bitti, iş dağıtımı, keşif, doğum, göçmen vb. yalnız Günlük'e düşer. En çok 2 toast, 3 satır, 4 sn. Ayarlar → "Ekran bildirimleri" (Önemli / Hepsi / Yalnız kritik), `ut_ayar.bildirim`. Testler geçti, build tamam; telefonda denenmedi.

## 2026-10-29 — Kalan yapıların ayrıntı geçişi (Sonnet 5.5)
- `binalar.js` ekleri: kil ocağı (çömlek rafı, çanak istifi, çömlekçi çarkı), maden (lamba, renkli cevher, vinç), mermer ocağı (yatan sütun, yarı heykel, altın damar), bağ bahçe (asma çardağı, üzüm, fıçı), kulübe, nöbet çiti (meşale, sancak), mağara resmi (meşale, el izleri), kışla (mankenler, silah rafı, sancaklar), manastır (kuyu, rahipler), darüşşifa (şifalı ot bahçesi, çeşme), lonca (sancak, sandıklar), ağıl. Böylece 54 yapının tamamı bu seanstaki görsel turdan geçti. Telefonda/oyun içinde denenmedi (kullanıcı deneyecek).

## 2026-10-29 — Göçebe/Taş Devri küçük yapılar zenginleştirildi (Sonnet 5.5)
- `binalar.js`: çadır (kafatası direği, ateş, süs flamaları), avcı kulübesi (boynuz, et şeritleri, yay), toplayıcı (ot demetleri, havan, çalı), oduncu (testere tezgâhı, talaş), kurutma rafı (balık/et, ateş), gözcü direği (taş yığını, uyarı ateşi), şifacı (havan, kökler, şifa taşları), taş ocağı (kazmalar, moloz), alet yapımcısı (çakmaktaşı, bileme taşı), erzak çukuru (çuvallar, sepetler), balıkçı (kayık, ağ çerçevesi). Önizleme ile kontrol edildi; oyun içi/telefon denenmedi.

## 2026-10-29 — Tarım/üretim yapıları yeniden tasarlandı (Sonnet 5.5)
- `binalar.js`: `tarla` yardımcısına başaklar (tüm tarlalar), `koyun`/`tavuk` figürleri; `ciftlik` (koyun sürüsü, kümes, silo), `sulanan_tarla` (şaduf+havuz, korkuluk, hayvanlar), `ambar` (samanlı çatı, havalandırma, rampa, çuvallar), `demirci` (açık demirhane: ocak, örs, körük, su teknesi, alet rafı), `eritme_firini` (taş bantlı konik fırın, yükleme platformu, kalıplar, cüruf), `pazar_yeri` (orta çeşme, flama ipleri, sepetler), `kuyu` (makara, kova, yalak, çiçekler). Önizleme ile kontrol edildi; oyun içi/telefon denenmedi.

## 2026-10-28 — Üretim/ekonomi yapıları yeniden tasarlandı (Sonnet 5.5)
- `binalar.js`: `degirmen` (halkalı konik kule, galeri, saman külah, çuval istifi, kulübe), `han` (çıkmalı iskelet, balkon, tabela, fener, ahır, araba), `hamam` (iki kubbe + ışık delikleri, altın alem, üç kemerli revak, çini şerit, havlu ipi), `dokuma_atolyesi` (boya küpleri, yün balyası, çatı penceresi), `su_kemeri` (üst sıra kemer, payandalar), `liman` (vinç, sandıklar, fener, ağ). Önizlemeyle kontrol edildi; oyun içi/telefon denenmedi.

## 2026-10-28 — Anıt yapılar yeniden tasarlandı (Sonnet 5.5)
- `binalar.js`: `mabet` (boyalı kuşaklı 4 katlı zigurat, köşe mangalları, altın piramit çatılı tepe tapınağı, geniş merdiven), `kutuphane` (başlıklı sütun cephesi, mavi friz, alınlık+sikke, kemerli ışıklı pencereler, heykel/defne), `tiyatro` (ışınsal merdivenli cavea, üst galeri sütunları, mozaik orkestra, iki katlı skene, meşaleler), `katedral` (uçan payandalar, sivri çıkıntılar, haçlar, çok katlı portal, kandiller), `kale` (sürgülü kapı + köprü, kule bayrakları, okçu delikleri). Önizleme ile kontrol edildi; oyun içi/telefon denenmedi.

## 2026-10-28 — Çağ merkezleri yeniden tasarlandı (Sonnet 5.5)
- `binalar.js`: ortak `kutukOturak/kazan/kurutma`; `kamp_atesi` (büyük ateş, iki boyalı çadır, totem, kazan, kurutma), `ocak_meydani` (saman ev, kemik kapı, ayakta taş halkası, mağara resmi levhası), `koy_meydani` (boyalı frisli yönetim evi, merlon, kuyu, bronz başlıklı dikili taş), `agora` (sütun başlıklı tapınak cephesi, alınlık/akroter, heykel, defne, çeşme), `sehir_meydani` (sivri kemerli galeri, çıkmalı iskelet kat, çatı pencereleri, saat kulesi, çeşme, tezgâh, kandiller). Önizleme ile kontrol edildi; oyun içi/telefon denenmedi.

## 2026-10-28 — Ev grubu yeniden tasarlandı (Sonnet 5.5)
- `binalar.js`: `M.kerpic_ev` (kirişli düz dam, kemerli kapı, biber şeritleri, tente, Sv2 üst oda, Sv3 çatı bahçesi), `M.tas_ev` (tek katman saçaklı kırma çatı, sütunlu sundurma+alınlık, zeytin ağacı; eski çift çatı katmanı kaldırıldı), `M.yari_ahsap_ev` (çıkmalı ahşap iskelet üst kat, çapraz payandalar, çatı penceresi, fener, fıçı). Önizlemeyle kontrol edildi; oyun içi/telefon denenmedi.

## 2026-10-28 — Buğulu görüntü düzeltmesi (Sonnet 5.5)
- Neden: (1) büyütülen binalarda derz/tümsek ayrıntısı (`stil.js` `net`) devreye girip duvarları benekli gösteriyordu, (2) geniş parlama + AO + köy dışı doygunluk düşüşü + yakın sis görüntüyü soluklaştırıyordu.
- `stil.js` bd: `net` ×0,3, parlama eşiği/şiddeti düşürüldü (0,5→0,28), AO daha hafif, kontrast 1,07→1,14, köy dışı doygunluk 0,68→0,86, kenar logaritmik ağırlığı azaltıldı; `sahne.js` sis 72–125 → 95–150. `binalar.js`: bina ölçeği grup yerine geometriye pişirildi (tekdüze 1,24; merkez 1,30; +0,04/seviye; zemin ZEMIN_Y sabit). Ekran: `docs/ekran/koy-net-yakin.png`. Telefonda denenmedi.

## 2026-10-28 — Temiz low-poly görünüm (Sonnet 5.5)
- `malzeme.js`: `yamala` seçeneği `atlasK` (doku etkisi; 1 = tam). `binaMat` 0,28: duvar/çatı dokusu gürültüsü azaldı, köşeli yüzeyler ve vertex renkleri öne çıktı. Bilinen: kiremitli çatılarda üst üste binen katmanlardan z-fight benzeri benek (ev modellerinde çatı geometrisi sadeleştirilecek).

## 2026-10-28 — Ana vitrin yapıları: Totem + Darphane yeniden tasarlandı (Sonnet 5.5)
- `binalar.js`: `parca()` yardımcısı (yerel çerçeve + yaw), `M.totem` (ayı/kurt/kartal katları, boyalı kanat, tüy tacı, adak çanağı), `M.darphane` (kemerli portal, demir parmaklıklı pencereler, altın sikke madalyonu, ocak ışıklı pencere, örs/sikke/külçe, bayrak). Önizleme ile 2 tur eleştirildi; oyun içi/telefon denenmedi. Sıradaki: aynı yöntemle diğer yapılar.

## 2026-10-28 — Bina ayrıntı geçişi 1 (Sonnet 5.5)
- `binalar.js` ortak parçalar: pencere (çıta, denizlik, lento, rastgele renkli panjur), kapı (lento, eşik taşı, kol); `birlestir`: konuma bağlı el boyaması değer değişimi + üst solma/taban kiri. Tüm 54 bina etkilenir. Fark ince; asıl sıçrama için çağ çağ yeniden modelleme gerekir. Denenmedi: telefon.

## 2026-10-28 — Yapılar büyütüldü (Sonnet 5.5)
- `binalar.js` `binaModeli`: yatay ×1,14 (merkez ×1,20), dikey ×1,35; her seviye +0,04 yatay / +0,05 dikey (yükseltme gözle görülür). Çit/sur ve önizleme değişmedi. Ekran: `docs/ekran/koy-buyuk-orta.png`. Telefonda denenmedi.

## 2026-10-28 — Bina taşıma (Sonnet 5.5)
- `insa.js` `tasi(durum, uid, x, y)` (+ `tasimaMaliyeti`, `tasimaEdilebilirMi`, `tasimaZemini`), `denge.js` `TASIMA_MALIYET` 0,20. Seviye/hasar/işçi korunur; merkez, çit/sur ve işi süren bina taşınmaz. Bina kartında "↔ Taşı" (yerleştirme akışı yeniden kullanıldı). Test eklendi (197). e2e/telefon denenmedi.

## 2026-10-28 — Aksiyon/savaş yan dala alındı (kullanıcı kararı)
- `src/` ve `tests/` `8a51198` durumuna döndürüldü (tehdit 5 çağda + çit/sur + iş dağıtımı kalır; sefer/kahraman/komşu/hedef/savaş/görev sıklığı ayarı çıkar). Hepsi `yan/savas-aksiyon` dalında (HEAD `1a7ca0c`). Kayıt sürümü 3'e döndü. Testler 196 (195+1 todo).

## 2026-10-28 — Savaş F1: Ayı Avı görsel otomatik savaş (Opus 5.5 çekirdek+sahne, Sonnet 5.5 UI+düzeltme)
- Çekirdek `core/savas.js`, veri `birimler|rutbeler|savas.js`, kayıt v5; savaş sonucu tek `sefer.rng` çekimiyle tutarlı (1000 girdide sahne=çekirdek %100), ölüm yok, nüfus ≥2. Savaş Kapalı = eski hesaplamalı yol (Göçebe 40/50 birebir). `turIlerlet(d,{siklik,savasSahnesi})`.
- Sahne `render/savas.js` (~38 çağrı, 9,7 bin üçgen, 7,5–22 sn, atla/1×/2×). UI `ui/savas.js`: Ayarlar'da Savaş sahnesi, 'Savaş hazır' kartı, 3×3 yerleşim (öneri/otomatik/sürükle, canlı yüzdeler), sonuç kartı, ordu −/+, Lider rütbesi. `mevsimSonunaIlerlet` savaş hazırken durur (`neden:'savas'`). Shader hatası (objectNormal) düzeltildi.
- Testler 252 (251+1 todo); e2e 292 + savas_ui 129. Gerçek cihaz denenmedi. Kalan: ayı/figür ayrıntısı, ufuk, F2–F5.

## 2026-10-28 — Görev sıklığı azaltma (Sonnet 5.5) + savaş tasarımı `docs/SAVAS.md` (Opus 5.5)
- Karar isteyen öğe oyun başına 7,2→3,6 (≈ her 8 turda bir); mevsim kartı çağda en çok 2 set, isteğe bağlı, 4 tur sonra kapanır; aynı anda 1 bekleyen karar; işaret ≤2; toast birleştirme (`src/ui/toast.js`); destan ara adımları sessiz; Ayarlar'da Görev sıklığı Az/Normal/Çok (`ut_ayar.siklik` → `turIlerlet(durum,{siklik})`, çekirdek saf). Göçebe 40/50 hedefte, ortanca ~26, ayı destanı %90. Testler 242 (241+1 todo), e2e 292/292.
- Yedek: `yedek/savas-oncesi` dalı (savaş fazı öncesi sağlam sürüm).

## 2026-10-28 — Aksiyon MVP: sefer, kahraman, komşu, hedef (Opus 5.5 çekirdek, Sonnet 5.5 UI+denge)
- Çekirdek: `seferler|kahramanlar|komsular|hedefler.js`, `core/sefer|kahraman|komsu|hedef.js`, kayıt v4 (`goc3to4`), ayrı RNG akışları. Avcı/Kaşif, Keşif/Ayı Avı/Harabe, 1 komşu, Ayı destanı + 4 görev kartı. Seferde ölüm yok.
- UI: `src/ui/aksiyon.js` (Seferler penceresi: Sefer/Yolda/Kahraman/Komşu/Hedef), harita işaretleri, 6. gün kahraman teklifi, 🎯 hedef rozeti.
- Denge: `SEFER_SANS` [0,3;1,4], eşikler/ödül çarpanı, zorluklar yükseltildi; r=1 → büyük %35/başarı %30/kısmi %17/başarısız %18. Bot ölçümünde (kahramanlar hep ekipte) büyük başarı ~%49: telefonda gerçek oynanışla ayarlanacak. Seferli bot Göçebe 41/50 hedefte, ayı destanı 43/50.
- Testler 233 (232+1 todo), e2e 292/292. Gerçek cihaz denenmedi.
## 2026-10-28 — Doğum ipucu (Sonnet 5.5)
- Orta Çağ'da nüfus durması: yiyecek şartı (nüfus×2) depo tavanını (300) aşıyordu; ek depo/ambar gerekiyor. `dogumSartlari` yiyecek mesajı tavanı da söyler; İş sekmesi özetine "👶 Doğum yok: …" satırı eklendi. Testler 196 (195+1 todo); derleme/e2e bu ortamda denenmedi (vite yok).

## 2026-10-27 — Tehditler 5 çağda + arayüz bağlantısı (Opus 5.5 çekirdek, Sonnet 5.5 UI) + aksiyon tasarımı
- Çekirdek: 10 tehdit tanımı, çağ başına 2–6 aday, gerginlik/darbe artışı, kuşatma evresi (3 tur, surla aşınma), `silahDagit`, `kusatmaKarar`, Önder eylemleri `nobet_tut`/`elci_gonder`. Pasif oyun ölçümü: çağ başına 1/2/3/4,85/5,65 tehdit, kayıp ~%9–15; nüfus ≥2 korunur. Kayıt sürümü 3 aynı.
- UI: tehdit penceresi tüm seçenekler (elçi hatası düzeldi), kuşatma karar penceresi, çip. e2e 163/163, testler 196 (195+1 todo). Gerçek cihaz denenmedi.
- `docs/AKSIYON.md` yazıldı (sefer/kahraman/komşu/savaş/hedefler; onay bekliyor).

## 2026-10-26 — Pencereleri küçültme (Sonnet 5.5)
- Kök yazı `clamp(11px,2.6vh,15px)`, rem tabanlı; sekme penceresi ≤%38×%62, bina/karo kartı sol altta ≤%30×%50, −/+ ≤44px; sağ sekmeler etiketsiz ikon; İş sekmesi tek satır durum + daraltılabilir listeler. e2e 103/103 (viewport içinde/örtmeme kontrolleri). Gerçek cihaz denenmedi. Kalan: kartta "Yükseltme:" satırı alt kenarda hafif kesik; kart seçilen yapıya yakın konumlanmıyor.

## 2026-10-26 — İş sekmesi "Kadro" + otomatik iş dağıtımı (Sonnet 5.5)
- Çekirdek `src/core/isdagit.js`: `dagitimOnerisi` (kaynak ihtiyacı ağırlığı: depo doluluğu, açlıkta yiyecek ×3, öncelik ×3; savunma/bilgi yuvaları), komutlar `isDagit`, `isDagitimAyarla({oto, oncelik})`, tur adımı `b2` (oto açıksa). Durum alanı `isDagitim { oto:false, oncelik:'dengeli' }` (varsayılan KAPALI; eski kayıt eksikse varsayılan). `ISDAGIT_ONCELIKLER` denge.js.
- UI (`paneller.js isSekmesi`): özet, öncelik çipleri, ⚡ Boştakileri dağıt, Otomatik anahtarı; üretim türüne göre gruplu kartlar (eksik yuvalar önce, ●●○ noktalar, 'üretmiyor' etiketi, ada dokununca haritada odak). `tur.test.js` adım listesi b2'yi içerir. Testler 182 (181+1 todo). Gerçek cihaz/e2e denenmedi.

## 2026-10-26 — Arayüz sadeleştirme (Sonnet 5.5)
- İşçi rozeti artık yalnız seçili binada (haritadaki rozet kalabalığı kalktı); boşta işçi varsa 👥 çipine dokunmak İş sekmesini açar. Dar ekranda (≤960px) üst çubuk çipleri sıkıştırıldı (ek ayrıntılar gizli). e2e'deki rozet kontrolleri (seçimsiz rozet bekleyenler) güncellenmedi/yeniden koşulmadı.

## 2026-10-26 — Çit çizme + çit modeli + tehdit arayüzü (Sonnet 5.5)
- Çit/sur: İnşa'dan Çit/Sur Parçası seçince çizim kipi (`arayuz.js cizimBaslat/cizimOlay`, sahne `cizimKipi/cizimOnizleme/onCizim`): tek parmak sürükleyerek çizer (hızlı harekette 4 yönlü doldurur, aynı hücreden başlayınca siler), iki parmak kaydırır, ✋/✏ ile kaydırma kipi, ↶ geri al, yeşil işaretler = halkadaki boşluk, `Kur (N)` → `insaEtCok`. Önizleme komşu bağlantılıdır.
- Model: `M.cit` / `M.sur_parcasi` komşu maskesine (`baglantiMaskeleri`, world/cevre.js) göre kollu; çevre parçaları döndürülmez, iskelesiz. Tamamlanan çit/sur bildirimi tek satırda toplanır (`insa.js`).
- Tehdit arayüzü (`src/ui/tehdit.js`): üst çubuk çipi (Sakin/Tedirgin/Gergin, aktifken ⚔ + kalan gün, yeni uyarıda pencere kendiliğinden açılır, oyunu durdurmaz); pencere: metin, varış/güç/savunma, renkli bar, tavır (Savun/Saklan/Haraç), Acil Tahkimat, savunma dökümü, çevre durumu + Çit/Sur çiz düğmeleri, zorluk düşürme. Nöbet/Elçi/Silah yok.
- Testler 174 (173+1 todo). Tarayıcıda (SwiftShader) çizim/kurulum/pencere elle denendi; dokunmatik gerçek cihazda ve e2e senaryosu denenmedi.

## 2026-10-26 — Tehdit MVP + çit/sur (Opus 5.5) + bina kartında iş atama (Sonnet 5.5)
- Tehdit: Göçebe+Taş Devri 3 tehdit, gerginlik/uyarı/tavır/haraç/tahkimat/bekçi, zorluk (Barışçıl/Rahat/Normal/Zor), kayıt v3. Bot 50 tohum: 50/50 hedefte, tur 25/28/32, nüfus ≥3.
- Çit/sur: `cit` binası, kapalı halka bonusu, `insaEtCok`. UI: bina kartı −/+/doldur/boşalt + 👷 rozeti.
- Testler 173 (172+1 todo), e2e 70/70. Gerçek cihaz denenmedi.

## 2026-10-26 — BD varsayılan + ilk dakika (Sonnet 5.5) + tehdit tasarımı (Opus 5.5)
- Varsayılan görünüm bd; `?stil=eski|0` eski render; WebGL2 yoksa/hata olursa eski görünüme düşer. Ayarlar kalitesi uygulanıyor.
- `BASLANGIC_KAYNAK` odun 6, deri 2 (ilk Çadır ilk gün); öğretici 5 adımlı ve duruma tepkili. Bot: 24/28/34, 47/50 hedefte. Testler 143 (142+1 todo), e2e 46/46.
- `docs/TEHDIT.md` (dış tehditler tasarımı, taslak).

## 2026-10-26 — BD turu 2: köy odağı, dağ, çim/ağaç (Opus 5.5)
- `stil_bd.js`/`stil.js` (yalnız bd dalı): köy avlusu/patika 1/8 karo uzaklık dokusu, sıcak ışık havuzu + köy dışı doygunluk düşüşü, ağaç açıklığı, seçili bina çerçevesi; dağ faset/sırt/kar; çim ton lekeleri; 4 ağaç türü, koru/yaşlı ağaç. Yüksek: 74–106 çağrı, 194–215 bin üçgen. Kalan: ağaç tacı halı gibi, avlu içi malzeme ayrımı yok, uzak çakıl gürültüsü. Bina modelleri bilerek değişmedi (oynanış onayından sonra).

## 2026-10-26 — Stil BD: B (cel) + D (arazi) birleşimi (Opus 5.5)
- `src/render/stil_bd.js` (`?stil=bd`, D alt sınıfı), `stil.js` bd geçişi, `sahne.kaliteAyarla(Yüksek|Standart|Performans)` (ilk kez render'a bağlı), ağaç/süs LOD, yalnız etkilenen arazi öbeklerinin yeniden boyanması. Ölçüm (SwiftShader): Yüksek 81–116 çağrı / 195–220 bin üçgen; bina eklerken ~30–50 ms. Kalan: dağ faset, benzersiz çağa özgü bina silüetleri (binalar.js), düz çim alanları. Telefonda ölçülmedi.

## 2026-10-26 — Stil D: referans konsepte yakın (Opus 5.5)
- `src/render/stil_d.js` (`?stil=d`): yükseklik alanı arazi (falez, çukur su, kumsal), yoğun bitki, otlayan hayvan, iskele/tekne, patikalar; `stil.js` d kipi (altın saat ışığı, AO, parlama). Yalnız görsel; seçim/yerleştirme aynı. Tam keşifli haritada ~100 çizim çağrısı, 297–314 bin üçgen (bütçe sınırında). Bina/keşif değişince arazi yeniden kuruluyor (~50–150 ms tahmin). Eksik: benzersiz el boyaması binalar, şelale/nehir, yüksek dağ, ağaç LOD. Ekran: `docs/ekran/stil-d-*.png`.

## 2026-10-26 — Stil adayları (Opus 5.5)
- `src/render/stil.js`: `?stil=a|b|c` (A maket/tilt-shift, B çizgi film, C boyalı); parametresiz görünüm değişmez. `tests/e2e/stil.mjs`, `docs/ekran/stil-*.png`, `docs/GORSEL.md` "Stil adayları". Kullanıcı seçecek. Tahmini ek maliyet 1–4 ms/kare (GPU'lu telefonda ölçülmedi).

## 2026-10-26 — Dikey örtü + tam ekran + manifest (Yapan: Sonnet 5.5)
- `dom.js`: `donusPerdesiKur` (dikeyde "Telefonu yan çevirin" örtüsü, matchMedia+resize), tam ekran yardımcıları (webkit yedekli, `screen.orientation.lock('landscape')` try/catch). `arayuz.js`: üst çubukta ⛶ düğmesi, ana menüde "⛶ Tam ekran", Devam/Yeni oyun sonrası bir kez kapatılabilir öneri (`ut_tam` localStorage). `arayuz.css`: örtü + animasyonlu telefon.
- `index.html`: theme-color, apple/mobile-web-app-capable, manifest + ikon; `public/manifest.webmanifest` (fullscreen, landscape) + `public/ikon.svg`. Service worker yok. e2e'ye örtü kontrolü eklendi.
- Gerçek cihazda denenmedi (tam ekran/kilit API'si Playwright'ta sınırlı).

## 2026-10-26 — Görsel yenileme: köy/bina (Opus 5.5) + arayüz pencereleri (Sonnet 5.5)
- Render: 54 binanın tamamı çağa özgü prosedürel model (inşaat/hasar/kapalı/Sv görünümleri), süs, işçi figürleri, dokulu karo/yol, ağaç/su/kar/mevsim ışığı, gerçek model yerleştirme önizlemesi, `onizleme.js`.
- UI: sağ sekmeler → açılır-kapanır pencere sistemi, ana menü (Devam/Yeni/Ayarlar/Hakkında), inşa kategorileri, görsel cila.
- npm test 141+1 todo, build ve e2e 33/33 geçti. Ekran: `docs/ekran/koy-*.png`, `ui-*.png`. Gerçek cihaz denenmedi.

## 2026-10-26 — Aşama 4+5: sahne + arayüz (Yapan: Sonnet 5.5)
- Eklendi: `src/render/{sahne,harita,binalar}.js`, `src/ui/{oyun,arayuz,paneller,ogretici,dom}.js` + `arayuz.css`, `src/main.js`, `tests/e2e/oyna.mjs` (`npm run e2e`).
- Çekirdek/veri/world/save DEĞİŞMEDİ. `vite.config.js`: three ayrı chunk. `index.html`: `#arayuz` kökü.
- npm test 141+1 todo; build geçti; e2e 33/33 (telefon 844×390 dokunmatik + masaüstü, Playwright/SwiftShader). Ekran: `docs/ekran/`.

## 2026-10-26 — Aşama 0–3 özeti
- 0 tasarım (Opus*), 1 veri+durum+kayıt, 2 simülasyon çekirdeği, 3 harita/keşif/yerleşim (hepsi Opus 5.5; *Fable kredisi yok).
- Testler 142 (141 + 1 todo), derleme geçti. Ayrıntı: arşiv.

## 2026-10-26 — Token verimliliği
- `PROJECT_STATE.md` küçüldü (ayrıntı `docs/MIMARI.md`), changelog arşivlendi, `CLAUDE.md`'ye token kuralları (Sonnet 5.5, koordinasyon).
## 2026-10-26 — İskelet
- Depo yapısı, Vite+Three.js kurulumu, Pages iş akışı, `CLAUDE.md`, `docs/MODEL_PLANI.md`, yer tutucu çekirdek ve test.
- Yapan: Sonnet 5.5 (koordinasyon).

## 2026-10-26 — Tasarım belgesi (aşama 0)
- `docs/TASARIM.md` yazıldı (tur akışı, kaynaklar, binalar, 5 çağ, buluşlar, olaylar, denge, kayıt, MVP, veri şeması).
- Yapan: Opus 5.5 (Fable kullanım kredisi yetersiz olduğu için Fable yerine). Sayılar elle kontrol edildi, simülasyonla doğrulanmadı.

## 2026-10-26 — Aşama 1: veri katmanı ve durum nesnesi iskeleti
- `src/data/`: kaynaklar, karolar, binalar (5 merkez + 49), buluslar (25), olaylar (21), eylemler (8), mevsimler, denge, caglar (5 çağ tam,
  konut = bina id), `index.js`, `dogrula.js` (çapraz başvuru, döngü, çağ sırası, olay seçenek kuralları). Sayılar TASARIM §4–§7'den birebir;
  belirsizler `TODO(tasarim)`.
- `src/core/`: `durum.js` (şema = beyaz liste, `suz`), `rng.js` (saf mulberry32), `takvim.js`; `yeniOyun(tohum)` §7.4 alanlarıyla;
  `turIlerlet` yalnız `tur + 1` (mevsim/yıl `takvim`dan türetilir).
- `src/save/kayit.js`: sürüm numaralı, beyaz listeli serialize/yukle, göç zinciri, enjekte depo, `:bozuk` yedeği; RNG durumu kayıtta.
- `docs/TASARIM.md` §11: 5 açık soru cevaplandı (kullanıcı varsayılanları onayladı).
- Testler: 36/36 geçti (`npm test`); `npm run build` geçti.
- Yapan: Opus 5.5.

## 2026-10-26 — Aşama 2: simülasyon çekirdeği
- `src/core/`: `turIlerlet` §1.2 a–o (tur.js birleştirici; eylem, insa, uretim, tuketim, nufus, huzur, arastirma, olay, cag, sonuc,
  savunma, yardimci). Saf, tohumlu RNG; dönüş `{ durum, bildirimler, hata? }`. Adım p çekirdek dışında: `kayit.js` `turIlerletVeKaydet`.
- Komutlar (`komutlar.js`): isAta, insaEt, yukselt, onar, yik, arastirmaSec, onderEylemiSec, olayCoz, cagAtla, vergiAyarla, takasYap,
  mevsimSonunaIlerlet. Geçersiz komut durumu değiştirmez, Türkçe hata. Bekleyen olay diğer komutları kilitler.
- Kullanıcı kararları belgeye işlendi: doğum huzur eşiği 40 (§7.3.7), `ILK_OLAY_TUR` = 6 net tanımı (§6.2: gösterim günü, gün 1–5
  olaysız). §1.2 p notu. `denge.js`: `ATOLYE_GURULTU_CAG`, `YOL_CAG`, `KESIF_BONUS_TOPLANIR`. Şema: `onder.secim`.
- Testler: 118 (117 geçti + 1 `todo` = §9 kabul ölçütü, denge aşama 7). `npm run build` geçti.
- Bot (50 tohum): 50/50 bitirir, tur 30/33/46 (min/ortanca/max), 20–32 aralığında 24/50, en düşük nüfus 3. Sayı değiştirilmedi.
- Yapan: Opus 5.5.

## 2026-10-26 — Aşama 3: harita üretimi, keşif ve bina yerleştirme
- Kullanıcı kararı: harita 64×64 (`denge.js` `HARITA_BOYUT`, kodda gömülü değil; testle denetlenir), keşif sisi, yerleşim sınırı
  8/11/15/20/26 (`YERLESIM_YARICAP`), başlangıç görüşü 6, Keşfet yarıçapı 5. "Açık alan 8 → 16" kuralı ve `CAGLAR.acikAlan` kaldırıldı.
- `src/world/`: `harita.js` (tohumlu üretim, ayrı alt-tohum → `durum.rng`'ye dokunmaz; göl/nehir/gölet, orman, verimli, kil, taşlık/
  cevher/mermer kümeleri kademeli uzaklıkta, dağ/kayalık; garanti denetimi + deterministik yeniden deneme), `kesif.js`, `izgara.js`,
  `yerlestir.js`, `yol.js`. Karolar: +`kil`, `kayalik`, `dag`, `yol`; `gecilir`, `gizliGorunum`, `kesifBildir`.
- Çekirdek: `insaEt` gerçek yerleşim (sis, sınır, çakışma, karo şartı); `ormanTemizle` (inşaat sırası, 1 tur, +5 odun → çimen),
  `yolYap`/`yolKaldir` (Bronz+, 1 taş); `yolCarpani` gerçek BFS bağlantısıyla; Sur Parçası sınır kenarında +1; Keşfet eylemi harita
  keşfi + yönlü bildirim ("Kuzeyde bir taşlık bulundu."); Gözcü Direği/Muhafız Kulesi/Kale tamamlanınca görüş açar; çağ atlayınca
  keşfedilmiş topraktaki yeni görünür kaynak bildirilir. Bitişiklik görünür karoyla. Kil Ocağı `karoBitisik: kil`.
- Kayıt v2: `harita = { tohum, boyut, kesif, degisim }`; `GOCLER[1]` (16×16 → 64×64, binalar +24 kayar, altları çimen, köy keşfedilmiş).
- Testler: 142 (141 geçti + 1 `todo` §9). Yeni: `harita.test.js` (determinizm, 200 tohum garanti, uzaklık sırası, keşif, bulgu,
  Keşfet eylemi, görüş, kayıt boyutu < 20 KB, v1 göçü), `yerlestir.test.js` (sis, sınır, çakışma, karo şartı gerçek haritada,
  temizleme, elle sayılan bitişiklik, Sulanan Tarla, yol, Sur). Eski testler `K + x` kaydırmasıyla düz test zemininde.
  `npm test` ve `npm run build` geçti.
- Bot (50 tohum, gerçek harita): 50/50, tur 27/31/42, 20–32 aralığında 42/50, en düşük nüfus 3. Sayı ayarı yok.
- Yapan: Opus 5.5.
