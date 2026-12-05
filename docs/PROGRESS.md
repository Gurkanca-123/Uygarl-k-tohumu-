# PROGRESS (Mühendis) — revize plan sırası: R01 → R02 → R03a/b → R04 → R05 (+varsayılan motor) → R06 → R07a/b → R08a/b → R09 → R10 → R11 → R12 → R13…
Claude komutu: `/workspace/projects/ut-report/run-claude.sh <ID> code` (istemler `ut-report/runs/<ID>.txt`, Codex özetleri `ut-report/codex/`).
| Adım | Commit | Test | Claude $ | Not |
|---|---|---|---|---|
| Keşif + plan | 9f02c4d | 248+1 todo | 0 | CONTEXT.md, MASTER_PLAN.md |
| Kararlar + Netlify | ae137da | 248+1 todo | 0 | depo özel, netlify.toml, ilk yayın |
| P01 + plan revizyonu | d153fac | 248+1 todo | 0 | Gurkan önceliği: görsel, rakipler, tehdit, zorluk öne |
| R01 kayıt güvenliği | 69b1351 | 252+1 todo, e2e 163/163 | 0,44 | mevsimSonu eski durumu kaydetme hatası düzeltildi |
| R02 çağ atmosferi | 7fbc1f2 | 257+1 todo | 1,02 | + tests/e2e/caglar.mjs (çağ vitrini) |
| R03a Göçebe/Taş 12 bina | cd61ce4 | 259+1 todo | 5,30 | taş tonları Mühendis'çe açıldı |
Bilinen: GitHub Pages iş akışı push'ta başarısız (depo özel; gh belirtecinde `workflow` izni yok) — Gurkan izni olmadan dokunulmuyor.
| R03b 8 bina (tarım/savunma/alet) | (bu) | 259+1 todo | 3,11 | Göçebe güneşi yükseltildi |
| R04a Bronz 12 bina + bronz stili | (bu) | 261+1 todo | 4,06 | Mezopotamya/Hitit kerpiç kenti |
| R05 yeni motor varsayılan | 80b3bb1 | 261+1 todo, e2e 163/163 | 0 | Antik/Orta Çağ tam yeniden yazım ertelendi (zaten güçlü) |
| R07a rakip veri modeli + kayıt v4 | (bu) | 269+1 todo, e2e 163/163 | 0,88 | 3 rakip, tohumlu yerleşim, göç 3→4 |
| Netlify yayını (görsel yenileme) | cafe0e0 | canlı 200, konsol hatası 0 | 0 | https://uygarlik-tohumu.netlify.app — 'Powered by Netlify' rozeti telefonda Günü bitir düğmesini örtüyor |
Sıradaki: R07b (rakip YZ turu) → R08a (keşif + toprak engeli) → R08b (rakip köy çizimi) → R09 (diplomasi + panel) → R10 (rakip akınları) → R11 → R12. İstemler: ut-report/codex/R07_out.md, R08_out.md.
| R07b rakip YZ turu | (bu) | 276+1 todo | 0,94 | niyet şeması nesneye Mühendis'çe çevrildi (v4 içinde; yayındaki v4 kayıtlarında niyet hep null) |
| R08a keşif + rakip toprağına inşa yasağı | (bu) | 282+1 todo | 0,84 | |
| R08b rakip kasabaları haritada | (bu) | 286+1 todo | 0,68 | + tests/e2e/rakipler.mjs; not: rakip konutları orman karolarında ağaçların altında kalıyor (cila) |

## DURMA NOTU (2026-12-04 ~14:15 İstanbul)
Claude 5 saatlik kotası doldu; **sıfırlanma 16:30 (İstanbul)**. Yarım kalan değişiklik YOK (R09 hiç başlamadan API kota hatası verdi).
Devam sırası: R09 (istem hazır: `ut-report/runs/R09.txt`, aynen yeniden çalıştır) → R12a (zorluk 4 seviye; RAKIP_ZORLUK anahtarlarını da kolay/normal/zor/cokzor'a taşı) → R10 (rakip akınları, `ut-report/codex/R08_out.md` ===R10===) → R11 (tehdit/olay içeriği) → R12b (yenilgi, Normal+; Kolay'da yok). İstem taslakları: `ut-report/codex/R11_out.md`.
Cila notu: rakip konutları orman karolarında ağaç altında kalıyor (rakip kasaba karolarında ağaçları gizle).

## R09 — Diplomasi komutları + Komşular sekmesi (4 Ara 2026, Claude $0.94)
- `src/core/rakip.js`: 5 diplomasi komutu + `durumuIliskiyeGoreAyarla`; `src/ui/rakip.js` Komşular sekmesi (🏳, Çağ'dan önce): ilişki çubuğu, niyet, Kabul/Reddet, Hediye, İttifak, Savaş ilan, Barış iste.
- Test: 294 (293 geçti, 1 todo). e2e `tests/e2e/rakipler.mjs` artık Komşular sekmesini de çeker.
- Not: Barış iste → 'gergin' kuralı, ilişki ≥ −20 ise ortak ayar 'baris' yapıyor (bilinçli).

## R12a — Zorluk Kolay/Normal/Zor/Çok Zor (4 Ara 2026, Claude $1.44)
- `ZORLUK` 4 anahtar (kolay/normal/zor/cokzor) + yenilgi/merhamet/baslangic/uretim/tuketim/kotuOlay/kurtarma alanları; `RAKIP_ZORLUK` yeni anahtarlar + `saldiri`.
- Ekonomi çarpanları (başlangıç kaynak, üretim, yiyecek tüketimi) bağlandı; merhamet yalnız Kolay'da.
- Kayıt sürüm 5 (`goc4to5`: barisci/rahat → kolay). Yeni Oyun → "Zorluk seç" adımı (tarayıcıda doğrulandı: Zor seçimi durumda 'zor').
- Test: 300 (299 geçti, 1 todo). Ekran: ut-report/rakip/zorluk-menu-tel.png

## R10 — Rakip akınları ve savaş (4 Ara 2026, Claude $2.34)
- `rakip_akini` / `rakip_ordusu` tehditleri (yalnız rakip tetikler, normal havuzda yok); akın niyeti → atıflı uyarı; savaşta 6 günde bir ordu. Güç × nüfus oranı (0,6–1,8) × zorluk `saldiri` × saldırgan 1,15; oyuncu RNG'si çekilmez.
- Sonuç → kaynak rakibin ilişkisi (püskürtme +5 & rakip nüfus −%10, kısmi −3, yenilgi −8, haraç +6); savaşta 2 püskürtme → 'gergin'.
- Sapmalar: rakip tehdidi nefes süresi + gerginlik ≥ 60 (`RAKIP_GERGINLIK_MIN`) bekler (antik aralık ölçütü için); şemada `istege` (eksik alan eklenmez).
- Test: 309 (308 geçti, 1 todo).

## R11 — Felaket olayları (4 Ara 2026, Claude $1.35)
- 8 yeni olay: kuraklik_belirtisi→kuraklik, yangin, yayilan_salgin→salgin_dalgasi, kitlik, deprem, cekirge_surusu (hepsi uyarılı/seçenekli; bedelli seçenek korur).
- Kötü olay ağırlığı × zorluk `kotuOlay`; `komsu_yardimi` kurtarması yalnız Kolay. Aktif tehdit varken kötü olay çıkmaz (tek kriz). Yeni koşul `binaSayisiMin`.
- Not: Göçebe bot dengesi tam sınırda (40/50, eşik 40) — yangın yumuşatıldı; izlenmeli.
- Test: 319 (318 geçti, 1 todo).

## R12b — Yenilgi (4 Ara 2026, Claude $1.63)
- `src/core/yenilgi.js` (adım 'z', yalnız Normal/Zor/Çok Zor): nüfus ≤2 → 3 gün, huzur ≤5 → 5 gün uyarılı geri sayım; art arda 3. savunma yenilgisi → düşüş (2.'de uyarı); nüfus 0 → anında. Nüfus tabanı yenilgi açık zorlukta 0.
- Düşünce tüm komut/tur kilitli; kayıt v6 (`goc5to6`, eski art arda yenilgi ≤2'ye kırpılır); yenilgi öncesi durum `ANAHTARLAR.yedek`'te, 'Şehir Düştü' penceresi: 'Son kayda dön' / 'Yeni Oyun'.
- Denge riski: pasif oyunda Normal'de Bronz+ art arda savunma yenilgisiyle düşüyor — denge turu gerekebilir. "En yüksek nüfus" istatistiği henüz tutulmuyor.
- docs/referans/kirpim/: Blender pilotu için Taş satırı kırpımları (Gurkan kataloğundan).
- Test: 331 (330 geçti, 1 todo).

## Ara vitrin (4 Ara 2026)
- `tests/e2e/vitrin.mjs` (yeni; `SADECE=akin,...` süzgeci): Komşular (hediye + savaş ilanı sonrası), rakip akını uyarısı, yangın olayı, yenilgi uyarısı, Şehir Düştü ekranı — tel + masa, 0 konsol hatası. Görüntüler ut-report/rakip/vitrin-*.png.
- Düzeltme: yenilgi penceresinde etiket/değer bitişikti (satır flex).
- Açık notlar: tehdit panel başlığında rakip adı yok (yalnız bildirimde); pasif Normal'de Bronz+ düşüş riski; Göçebe bot dengesi sınırda.
- Sıradaki: Blender pilotu (Blender 4.2.3 /workspace/tools'a kuruldu; istemler hazır: ut-report/runs/V1.txt yükleyici, V2.txt 3 Taş binası).

## V1 — GLB yükleyici (4 Ara 2026, Claude $0.90)
- `src/render/glb.js`: GLTFLoader tembel, tek fetch, eşzamanlı önbellek, `GLB_LISTE` (kulube, tas_ocagi, ocak_meydani), `?glb=0` / `ut_glb=0` kapatır. `modelVerisi` GLB parçalarını `Kurucu.ekle`'den geçirir (inşaat/hasar/ölçek/AO aynen); sahne çağ değişince önyükler, yükleme bitince yeniden kurar. Sözleşme: docs/GLB.md.
- Test: 335 (334 geçti, 1 todo).

## V2 / V2b — Blender pilotu (4 Ara 2026, Claude $1.16 + $1.04)
- `tools/blender/ortak.py` + `tools/blender/tasdevri/{kulube,tas_ocagi,ocak_meydani}.py` → `public/models/tasdevri/*.glb` (696 / 1013 / 1108 üçgen; 41 / 68 / 72 KB). Lisans: docs/LISANSLAR.md.
- İlk sürüm oyunda çok koyu/çizgiliydi (düz normaller cel ışıkta, 'toprak'/'kutuk' atlas çizgileri, AO bandı). V2b: GLB normalleri korunur (Shade Smooth örtü/kütük/alev), zemin 'duz', açık palet. Kaya/taş bloklar 'duz' dokuya alındı (moloz/tasBlok atlası siyah-beyaz benek yapıyordu — "Taş taşları çok koyu" cilası da karşılandı).
- Önce/sonra: ut-report/rakip/glb-karsilastirma-{genel,merkez,tasocagi,kulube}-{tel,masa}.png (betik ut-report/glb-shot.mjs). Not: e2e'de `npx vite preview` öldürülünce alt süreç kalabiliyor — port çakışmasında eski dist sunulur.
- Test: 336 (335 geçti, 1 todo).

## S1 — Bina sprite'ları (Gurkan: GLB'ler reddedildi; 4 Ara 2026, Claude $0.69)
- `public/sprites/tasdevri/{kulube,tas_ocagi,ocak_meydani}.png`: docs/referans/cag-yapi-seti.png'den kesildi (etiketsiz; kenara bağlı koyu panel → şeffaf, renk arındırma ile hale yok, 3x LANCZOS; tools/sprite/kes.py). Ateş Alanı'nın yanındaki ağaç kesimden çıkarıldı.
- `src/render/sprite.js` + binaModeli: tamam/hasarlı/kapalı binalar THREE.Sprite (alfa testli, kameraya doğru kaydırılmış, döndürülmez); inşaat/iş/hayalet eski yoldan. `?sprite=0` / `ut_sprite=0` → GLB/prosedürel. GLB kodu duruyor. Ölçekler elle ayarlandı (kulube 1.4, tas_ocagi 0.95, ocak_meydani 0.72); parlaklık ×1.15 (son geçiş karartıyor).
- Önce/sonra: ut-report/sprite/karsilastirma-{genel,merkez,tasocagi,kulube}-{tel,masa}.png (betik ut-report/sprite-shot.mjs).
- Test: 341 (340 geçti, 1 todo).

## S2 — Göçebe + Taş Devri sprite köyü (4 Ara 2026, Claude $0.83)
- 17 bina sprite (S1'in 3'ü yeniden kesildi + 14 yeni): `public/sprites/gocebe/*` (8), `public/sprites/tasdevri/*` (9). Kesici: tools/sprite/kes.py (A = cag-yapi-seti.png, büyük çizim → 3x; B = cag-yapi-seti-genis.png, küçük → 4x; LANCZOS + UnsharpMask).
- Kaide: alt bantta çim tonlu (ton ≥54°, doygun) pikseller saydamlaşır, siluet kenarı yumuşak solar → bina oyunun kendi zeminine (köy toprağı/çim) oturur; yeşil "çim halısı" uyumsuzluğu giderildi. Malzeme alphaTest 0.3 (0.02'de üst üste binen sprite'larda kesik kenar izi çıkıyordu).
- Rakip kasabaları aynı sprite'ları kullanır (binaModeli ortak). Rakip ayak izi + 1 karo ağaçsız (rakip_plan.rakipKaroKumesi; stil_d/stil_bd süzer).
- 3D kalanlar: totem (referansta karşılık yok), cit + nobet_citi (çevre zinciri parçaları).

| Bina (çağ) | Kaynak | Referans yapı | Eşleme |
|---|---|---|---|
| kulube (taş) | A | Barınak (Kulübe) | iyi |
| tas_ocagi (taş) | A | Taş Ocağı | iyi |
| ocak_meydani (taş) | A | Ateş Alanı | iyi |
| tahil_bahcesi (taş) | A | Tarla (Tunç) | iyi |
| agil (taş) | A | Ahır (Tunç) | orta (ahır ≠ açık ağıl) |
| erzak_cukuru (taş) | B | İlkel Depo (Erzak) | iyi |
| balikci_siginagi (taş) | B | Balıkçı Barınağı | iyi |
| alet_yapimcisi (taş) | B | Seramik Atölyesi (Tunç) | orta |
| magara_resmi (taş) | B | Maden Ocağı (Demir) | ZAYIF (mağara ağzı; resim yok) |
| oduncu_kampi (göçebe) | A | Odun Toplama Kulübesi | iyi |
| avci_kulubesi (göçebe) | A | Avcı Kulübesi | iyi |
| toplayici_barinagi (göçebe) | A | Toplayıcı Kulübesi | iyi |
| kamp_atesi (göçebe) | B | Ateş Alanı | iyi (ocak_meydani ile aynı yapı, küçük çizim) |
| cadir (göçebe) | B | Barınak (Kulübe) | orta (kulube ile aynı yapı, küçük çizim) |
| kurutma_rafi (göçebe) | B | Deri İşleme | iyi |
| sifaci_cadiri (göçebe) | B | İlkel Ocak (Pişirme) | ZAYIF (çadır değil, kil ocak) |
| gozcu_diregi (göçebe) | B | Gözetleme Platformu | iyi |

- Görüntüler: ut-report/sprite/koy-{gocebe,tasdevri}-sonra-{genel,yakin}-{tel,masa}.png, önce/sonra once-sonra-{gocebe,tasdevri}-yakin-masa.png, rakipler ut-report/sprite/rakip/ (betik ut-report/koy-shot.mjs; tests/e2e/rakipler.mjs).
- Kalan kusurlar: kaide kenarında yer yer noktalı koyu kırıntı; B kaynaklılar (küçük çizim, 4x) A'lılardan yumuşak; sprite'larda mevsim ışığı/animasyon yok; inşaat hâli hâlâ 3D.
- Test: 342 geçti.

## S3 — Üretilen görseller + Bronz sprite'ları (4 Ara 2026, Claude $0.26)
- Gurkan: "sen hallet" → referansta karşılığı olmayan/zayıf binalar GenerateImage ile aynı tarzda üretildi (stil referansı: kesilmiş kulube/çadır/ocak_meydani sprite'ları, Bronz için katalogdan Depo/Tunç Atölyesi kesimi). 10 deneme, 8 seçildi; kaynaklar docs/referans/uretilen/<id>.jpg (1024 px). Aynı hattan geçer: tools/sprite/kes.py ('G' kaynağı, 0.6x küçültme, çim diski tümüyle saydamlaşır).
- Sprite listesi 30 giriş (9 Göçebe, 9 Taş Devri, 12 Bronz). Yalnız cit + nobet_citi 3D (çevre zinciri).
- Claude S3 (liste + test) 5 saatlik sınıra takıldı ama işi bitirmişti (test geçti). Claude kotası sıfırlanma: 21:40 (İstanbul). magara_resmi ölçeğini (0.85) ben ayarladım.

| Bina | Çağ | Kaynak | Not |
|---|---|---|---|
| sifaci_cadiri | göçebe | ÜRETİLDİ | süslü deri yurt + şifalı ot rafı (eski İlkel Ocak eşlemesi kalktı) |
| totem | göçebe | ÜRETİLDİ | kurt başlı direk, bez çaputlar, T dikilitaş (2. deneme; 1.si Kuzey Amerika totemiydi, elendi) |
| magara_resmi | taş | ÜRETİLDİ | kaya sığınağı, avcı/geyik/el izi resmi (eski Maden Ocağı eşlemesi kalktı) |
| alet_yapimcisi | taş | ÜRETİLDİ | çakmaktaşı atölyesi (Seramik Atölyesi artık kil_ocagi'nın) |
| koy_meydani | bronz | ÜRETİLDİ | taş döşeli meydan, ocak, sancak direği, sundurma |
| kerpic_ev | bronz | ÜRETİLDİ | kerpiç ev, düz dam, merdiven (katalog Konut ahşap ev → zayıftı) |
| pazar_yeri | bronz | ÜRETİLDİ | tezgâhlar, bronz külçe, araba (katalogdaki Orta Çağ pazarı uymuyordu) |
| mabet | bronz | ÜRETİLDİ | basamaklı kerpiç tapınak, boynuz süsleri (katalog Tapınak Orta Çağ kilisesi) |
| eritme_firini | bronz | A Tunç Atölyesi (Ergitme) | iyi |
| ambar | bronz | A Depo (Ambar) | iyi |
| muhafiz_kulesi | bronz | A Nöbet Kulesi | iyi |
| sulanan_tarla | bronz | A Tarla | iyi ama tahil_bahcesi ile aynı çizim |
| demirci | bronz | A Demir Atölyesi (3. Çağ) | iyi; eritme_firini'ne çok benziyor |
| kuyu | bronz | B Kuyu | iyi (küçük çizim, 4x) |
| kil_ocagi | bronz | B Seramik Atölyesi | iyi (köy görüntüsünde yer bulunamadı, oyunda denenmedi) |
| maden_ocagi | bronz | B Maden Ocağı (3. Çağ) | iyi (köy görüntüsünde yer bulunamadı, oyunda denenmedi) |

- Görüntüler: ut-report/sprite/koy-bronz-sonra-{genel,yakin}-{tel,masa}.png, once-sonra-bronz-yakin-masa.png, bina-{sifaci_cadiri,totem,magara_resmi,alet_yapimcisi}-sonra-{tel,masa}.png, duzeltilen-3-bina-masa.png.
- Kalan: üretilenler biraz daha "detaylı/gerçekçi", kesilenler daha düz boyalı — yan yana fark ediliyor; Bronz'da çim yerine hafif tozlu kaide izi; inşaat hâli 3D; mevsim ışığı yok.
- Test: 344 (343 geçti, 1 todo).

## S4 — Antik Çağ sprite'ları + ton eşleme + ayrıştırma (4 Ara 2026, Claude $0.30)
- Antik 11 bina sprite oldu (`public/sprites/antik/`). Liste 41 giriş; 3D kalan yalnız cit + nobet_citi. `?sprite=0` duruyor.
- Üretilenler bu kez kesilmiş Antik sprite'ları (tas_ev, kutuphane, hamam) stil referansı yapılarak "düşük detay, düz renk alanları" istemiyle üretildi (7 deneme, 6 seçildi; bag_bahce 1. deneme fazla detaylıydı, yenilendi).
- Ton eşleme: kes.py üretilen görseli önce katalog çözünürlüğüne (205 px) indirip kesilenler gibi 3x büyütüyor → aynı yumuşaklık. Eski 8 üretilen PNG de bu hatla yenilendi (fark hafif ama yönü doğru).
- Ayrıştırma: sulanan_tarla (yeşil arpa + sulama kanalları + şaduf) ve demirci (arduvaz çatı, örs, silah rafı) yeni üretim; artık tahil_bahcesi / eritme_firini ile aynı çizim değil.
- kil_ocagi / maden_ocagi: köy vitrini betiğine (ut-report/koy-shot.mjs, ZORLA=1) uygun kaynak karosu yoksa yedek yer eklendi; Bronz ve Antik görüntülerinde görünüyorlar. Oyunda yalnız uygun arazide kurulurlar (değişmedi).

| Bina | Kaynak | Not |
|---|---|---|
| tas_ev | A Taş Ev (Demir satırı) | iyi |
| kisla | A Kışla | iyi (ahşap talim alanı; Antik için biraz sade) |
| hamam | B Hamam (Orta Çağ) | iyi (kubbeli) |
| kutuphane | B Kütüphane (Rönesans, sütunlu) | iyi |
| darphane | B Banka (Rönesans) | iyi; altın arma, darphane gibi duruyor |
| agora | ÜRETİLDİ | sütunlu stoa, tezgâhlar, heykel |
| mermer_ocagi | ÜRETİLDİ | basamaklı beyaz ocak, vinç, bloklar |
| bag_bahce | ÜRETİLDİ | asma sıraları, iki ağaç, taş duvar (2. deneme) |
| liman | ÜRETİLDİ | taş rıhtım, iskele, kürekli gemi, amforalar |
| su_kemeri | ÜRETİLDİ | 3 kemer, su kanalı, havuz |
| tiyatro | ÜRETİLDİ | basamaklı oturma, sahne binası, serviler (en düz/sade olanı) |

- Görüntüler: ut-report/sprite/koy-antik-{once,sonra}-{genel,yakin}-{tel,masa}.png, once-sonra-antik-genel-masa.png, antik-sprite-pafta.png, antik-sprite-yakin.png, ayrim-tarla-demirci.png, koy-bronz-sonra-*.png, bina-{tiyatro,liman,demirci,sulanan_tarla,kil_ocagi,maden_ocagi}-sonra-{tel,masa}.png.
- Kalan kusurlar: liman vitrinde iç karaya yerleşti (betik yedeği; oyunda kıyıda) — kendi su parçası iç karada tuhaf durabilir; tiyatro diğerlerinden düz/plastik; tiyatro çim diskinden sol altta küçük yeşil iz; kisla Antik için sade; inşaat hâli 3D; mevsim ışığı yok; sprite klasörleri toplam ~12 MB (PNG, sıkıştırma/WebP sonraki iş).
- Test: 345 (344 geçti, 1 todo). Build temiz.
- Sırada: Orta Çağ sprite'ları.

## S5 — Orta Çağ sprite'ları (4 Ara 2026, Claude $0.34)
- 11 Orta Çağ binası sprite (`public/sprites/ortacag/`); liste 52. 3D kalan: cit, nobet_citi, sur_parcasi (çevre zinciri).

| Bina | Kaynak | Not |
|---|---|---|
| yari_ahsap_ev | A Şehir Evi | iyi |
| degirmen | A Değirmen | iyi (katalog çizgisi otomatik silindi) |
| han | A Han | iyi |
| lonca_binasi | B Lonca Binası | iyi |
| darussifa | B Hastalık Evi | iyi (bacadan duman) |
| kale | B Kale | iyi |
| sehir_meydani | ÜRETİLDİ | çeşme, tezgâhlar, yarı ahşap köşe evi (ev yari_ahsap_ev'e benziyor) |
| ciftlik | ÜRETİLDİ | sazdan çatılı çiftlik evi, kırmızı ahır, bostan, ekin, saman |
| dokuma_atolyesi | ÜRETİLDİ | tezgâh, boyalı kumaşlar, çıkrık |
| manastir | ÜRETİLDİ | çan kuleli şapel, revaklı avlu, kuyu |
| katedral | ÜRETİLDİ | iki kuleli Gotik katedral (katalog Tapınak küçük şapeldi) |

- Görüntüler: ut-report/sprite/koy-ortacag-{once,sonra}-{genel,yakin}-{tel,masa}.png, once-sonra-ortacag-genel-masa.png, ortacag-sprite-pafta.png, bina-{katedral,degirmen}-sonra-{tel,masa}.png.
- Kalan kusurlar: sehir_meydani'ndaki ev yari_ahsap_ev'e benziyor; katedral diğerlerinden biraz daha detaylı; lonca kesiminde sol altta küçük koyu kırıntı.
- Test: 346 (345 geçti, 1 todo). Build temiz.
- Sırada: Rönesans ve sonrası (katalogda B Rönesans satırı var: Konak, Akademi, Liman, Büyük Atölye, Hastane, Kütüphane, Banka, Tersane, Matbaa, Gözlemevi, Büyük Bahçe).

## S6 — Sprite dosyaları küçültüldü: PNG → WebP (4 Ara 2026, Claude $0.23)
- Yöntem: WebP, renk kalitesi 90, alfa KAYIPSIZ (alpha_quality 100), method 6. Alfa birebir aynı → alphaTest 0.3 kenarı kaymaz (61 dosyada en büyük alfa farkı 0, kenar pikseli değişimi 0).
- Denenen ve elenen: pngquant (80-98 kalite): yalnız 16 → 13 MB, ayrıntılı sprite'ların çoğu kalite eşiğini tutturamadığı için atlandı; alfa da nicemleniyor (kenarda 150-480 px değişim).
- Sprite görüntü farkı (çim rengi zemine bindirilmiş): en düşük PSNR 38.7 dB (sulanan_tarla), ortanca 41.2 dB. 2x yakın karşılaştırmada fark görülmedi.
- Oyun içi: PNG (905e87f) ve WebP sürümleriyle aynı köyler (Taş Devri, Bronz, Orta Çağ; genel+yakın, tel+masa). Fark haritasında binalarda yalnız ince sıkıştırma gürültüsü var, kenar/siluet kayması yok; büyük farklar su, ağaç sallanması ve koyun gibi animasyonlardan. Konsol hatası yok.

| Klasör | PNG (KB) | WebP (KB) |
|---|---|---|
| gocebe | 2552 | 536 |
| tasdevri | 2744 | 556 |
| bronz | 3664 | 716 |
| antik | 3216 | 564 |
| ortacag | 3608 | 680 |
| **Toplam** | **15788 (~15.4 MB)** | **3056 (~3.0 MB)** — %81 küçük |

- PNG ana kopyalar silinmedi: `tools/sprite/png/<cag>/` (dist'e girmez). `tools/sprite/kes.py` artık WebP yazar.
- Görüntüler: ut-report/sprite/webp/koy-{tasdevri,bronz,ortacag}-{png,webp}-{genel,yakin}-{tel,masa}.png, png-webp-{bronz,ortacag}-yakin-masa.png, fark-ortacag-yakin-masa.png; ut-report/sprite/png-webp-yakin-karsilastirma.png (2x piksel yakın).
- Test: 347 (346 geçti, 1 todo). Build temiz; dist/sprites yalnız .webp.

## S7 — Köy canlılığı, ilk görünür deneme (4 Ara 2026, Claude $2.69: S7a $1.12 + S7b $1.57; S7c Mühendis)
- Referans: `docs/referans/oyunlar/` (Banished 5, Anno 1800 4, Rise of Kingdoms 4, Forge of Empires 4; 1280 px, 2.9 MB) + `NOT.md` (kaynaklar + Codex "neyi alıyoruz" 12 madde). YALNIZ iç referans; `public/`/build'e girmez, oyuna bağlı değil.
- Neyi alıyoruz (özet): sıcak ama yumuşak gün ışığı/serin gölge (Banished), yalnız konut/atölyeden ince rüzgârlı duman (Banished), seyrek ama sürekli yürüyen halk (Banished/Anno), düşük genlikli su + kıyı köpüğü (FoE), düşük kontrastlı zemin doku varyasyonu, inşa aşamaları/tamamlanma parıltısı (sonraki turlar).
- Eklenen: 13 sprite binaya baca dumanı (görüntü-kesri noktası → ekran düzlemi), yürüyen yayalar (nüfus 4..36; yalnız ekranda görünen zemin ağında), daha dolgun duman, düz boyalı figürler, sıcak renk derecelendirmesi (`?sicak=0` kapatır), suda kayan ışık benekleri + nabız atan kıyı köpüğü, çimde hafif prosedürel ton lekesi.
- Kritik düzeltme (S7c): sprite düzlemi kameraya g·0.9 kaydırıldığı için önündeki her şeyi örtüyordu (ilk denemede 24 yayadan 1'i, dumanın çoğu görünmüyordu). `spriteDerinlikEgimi` derinliği uv.y ile geri iter; yayalar `noktaOrtulu` ile yalnız görünür düğümlerde yürür.
- Önce/sonra: `ut-report/sprite/canlilik/` (tasdevri/bronz/ortacag × genel/yakın × tel/masa; `karsilastir-*.jpg` yan yana). Test 355+1 todo, build temiz.
- Not (araç): Read aracı aynı yoldaki görseli önbellekliyor — doğrulama ekranlarını benzersiz adla kaydet.
- Kalan: yoğun köy içinde zemin görünmediği için yayalar çoğunlukla köy kenarında/ön meydanda; sıcaklık hafif (bilinçli); su hareketi durağan ekranda zor görülür (video/GIF gerekebilir); dumanlı bina sayısı Bronz'da az (2); işçi figürleri bina dibinde hâlâ çoğunlukla gizli; Netlify sprite 404 (dokunulmadı).

## S8 — Akşam/gece pencere ışıkları + sprite inşaat aşamaları (4 Ara 2026, Claude $3.32: S8a $1.09 + S8b $2.23; maske/varlık/ayar Mühendis)
- Oyunda saat dilimi yoktu (tur/mevsim var) → karar: yalnız görsel, sürekli ortam döngüsü (`render/gun_dongusu.js`, 7 dk: %62 gündüz, kısa akşam, ılımlı gece, şafak; açılış hep gündüz). `?gece=0` kapatır, `?saat=gun|aksam|gece` sabitler. Karartma son işlemde (`stil.js` `gunTonu`): gece ×0.45 lacivert, yalnız çok parlak + doygun sıcak pikseller (pencere, ateş) korunur. UI etkilenmez. `?stil=eski`'de yok.
- Pencere ışıkları: `tools/sprite/isik.py` sezgisel maske (koyu, kompakt, açık duvarla çevrili bileşenler; kiremit üstü elenir) + elle izin listesi (18 konut/kamu: tas_ev, yari_ahsap_ev, han, katedral, manastır, kale, hamam, kütüphane…) → `public/sprites/<cag>/<id>_isik.webp` (toplam ~200 KB) + `render/sprite_isik.js`. Sprite shader'ında titreyen sıcak ışık (gece 1, akşam 0.45). İlkel kulübelerde maske gürültülü olduğu için yok.
- İnşaat aşamaları (sprite yolu; `?sprite=0` 3D taslak aynen): i0 temel · i1 temel+ahşap iskele · i2 temel + binanın sprite'ı alttan %55 açık, soluk ton · i3 tam, hafif soluk. Ortak varlıklar GenerateImage (kendi üretimimiz): `docs/referans/uretilen/insaat_{temel,iskele}.jpg` → `tools/sprite/insaat.py` → `public/sprites/ortak/insaat_*.webp`. Toz bulutçuğu, önyüzde ≥2 işçi, bitince 1.2 sn altın kıvılcım + halka parlaması (`koy.js` `bitenBinalar`).
- S7 kalanı: yayalar zaten suya girmiyor (yaya ağı düğüm + kenar örnekleri `YURUNUR_KARO` ile süzülüyor); yoğun köy dağılımı bu turda yapılmadı.
- Ekranlar: `ut-report/sprite/canlilik/s8/` (`karsilastir-gece-ortacag-yakin-{masa,tel}.jpg`, `karsilastir-aksam-gece-*`, `karsilastir-insaat-{bronz,antik,ortacag}-{masa,tel}.jpg`). Test 368 geçer + 1 todo, build temiz.
- Kalan: aynı türdeki binalar aynı fazda titrer; hasarlı/kapalı binaların penceresi de yanar; parlama derinlik testsiz (önündeki binanın üstünden görünür); akşam pencereleri zayıf; tamamlanma parlaması yalnız birim testte doğrulandı (ekran görüntüsü yok); yoğun köyde yaya dağılımı.

## S9 — Cila: S8 kusurları, yaya dağılımı, 5 zayıf sprite (5 Ara 2026, Claude $2.62: S9a; sprite/maske Mühendis)
- Pencere ışığı: faz artık bina konumundan (vertex shader, `modelMatrix[3].xz` hash) → aynı tip binalar ayrı titrer; hasarlı/kapalı binalar ışımaz; akşam gücü 0.45→0.7.
- Bitiş parıltısı: derinlik testi açık (öndeki binanın arkasında kalır), kendi binasının önüne g·0.9 kaydırılır; yalnız `i*`→`''` (kapalıya geçiş, ilk kurulum, çağ/bina sayısı değişimi tetiklemez; karede ≤3).
- Yaya dağılımı: yol karoları + bina arası boş karolar aday düğüm, baş görünüyorsa kabul, merkeze uzaklıkla azalan ağırlık (köy dışı ≤0.15), son 2 dk çok seçilen hedef cezası. Gerçek oyunda ölçüm (NUFUS 36, 8 sn örnek): köy kutusu içinde %22 → %56–61, 1 karodan fazla dışarıda %45–48 → %7–19. Su/dağ yasağı aynen.
- Sprite'lar (GenerateImage → kes.py, 205 px ton eşleme, WebP; eski kaynaklar `docs/referans/uretilen/<id>_s4.jpg`): tiyatro (mat taş, çimsiz), katedral (sade tek kule), kışla (sade Antik: sütunlu sundurma + talim avlusu), şehir meydanı (kemerli belediye + saat kulesi + çeşme; bacasız → duman testi 12), lonca (açık sıvalı yarı ahşap, çekiç tabelası). Lonca pencere maskesi elle (`isik.py` `ELLE`); kışla maskesi gürültülü → yok.
- CHANGELOG_DEV 71 kayıttan 5'e indirildi, eskiler `docs/CHANGELOG_ARSIV.md` başına.
- Ekranlar: `ut-report/sprite/s9/` (`karsilastir-koy-{antik,ortacag}-{genel,yakin}-{tel,masa}.jpg`, `karsilastir-bina-*`, `koy-ortacag-{gece,aksam}-*`, `bina-*-gece-*`). Test 371 + 1 todo, build temiz.
- Kalan: yayaların bir kısmı hâlâ köy önündeki çayırda (kutunun 1 karo yakınında); lonca bu kamera açısında kalenin arkasında; katedral ekranda büyük duruyor (ölçek 1.0, gerekirse 0.9); parıltı ve titreme durağan ekranda görülemez (video yok).

## 2026-12-05 — /ilk/ karşılaştırma kopyası (karar bekliyor)
- Gurkan: "görsellerde yapaylık var, ilk hâli daha iyiydi". Main'deki iş geri ALINMADI.
- `4e59988` (9f02c4d'nin ebeveyni) worktree'de `--base /Uygarl-k-tohumu-/ilk/` ile derlendi → `public/ilk/` (1.1 MB, SW yok). Canlı: https://gurkanca-123.github.io/Uygarl-k-tohumu-/ilk/
- Kaynağa tek değişiklik: index.html'de localStorage anahtarlarına `ilk:` öneki (ana v6 kaydını okumaz/bozmaz; canlıda doğrulandı). Not: `public/ilk/OKU.md`.
- Şimdiki sürümü orijinale en yakın gösteren: `?sprite=0&glb=0&mimari=eski&sicak=0&gece=0` (kalan fark: R02 çağ atmosferi zemin tonu, yayalar, su parıltısı — parametresi yok).
- Ekranlar: ut-report/ilk/ (dortlu-*, karsilastir-*).

## G1 — Denge (5 Ara 2026, Claude $1.66)
- Zorluk alanları (`ZORLUK[z]`): `yenilgiArdisik` (Normal 5; Zor/Çok Zor 3; Kolay yenilgisiz), `tehditIlkGun` (Kolay/Normal 18, Zor/Çok Zor 15), `akinAralik` (gün 40 sonrası en az aralık: Kolay 40, Normal 25, Zor 20, Çok Zor 14).
- Rakip akını: gerginlik dolup tehdit doğarken aralık dolduysa ittifakta olmayan, ilişkisi < 20 en düşman rakip akın eder (rng çekmez; `tehdit.sonAkin`). Keşif şartı yok (niyet yolundaki akınla tutarlı).
- Göçebe→Taş geçiş bedeli odun 25→22, taş 15→13: Göçebe bot ölçütü 40/50 → 48/50 (test eşiği 43'e çekildi = güvenli pay).
- Tehdit paneli başlığı rakip adıyla ("Yağız At Obası akını"); bildirim adı "Rakip akını (AD)".
- `istatistik.enYuksekNufus` her tur; Çağ panelinde (her çağ), zafer ve yenilgi pencerelerinde. Kayıt v7 (`goc6to7`).
- Ölçüm aracı: `node tests/yardimci/denge_olc.js [tohum] [gün] [strateji] [çağ]` (önce/sonra tabloları ut-report/oynanis/denge-*.md).
- Özet (8 tohum): pasif Normal yeni oyun düşüş günü ortanca 63→101; çağ başlangıcından 60 günde pasif Normal düşüş Taş 8/8→0, Bronz 1/8→0, Orta Çağ 5/8→0. Zor/Çok Zor pasif hâlâ çoğunlukla düşüyor. Orta-geç akın/100 gün (hazırlıklı) Normal ~1→2,4–3,4; Zor ~1,5→3–3,6; Çok Zor ~1,2→3,5–4,5.
- e2e `oyna.mjs`: Yeni Oyun artık zorluk sayfası açtığı için 'Normal' tıklaması eklendi (eski kırık); 163/163.

## G2 — 3 kayıt yuvası + dışa/içe aktar (5 Ara 2026, Claude $2.55)
- `uygarlik-tohumu:yuva1..3` (+ `_yedek`), aktif yuva `uygarlik-tohumu:aktifYuva`. Açılışta tek seferlik kayıpsız göç: eski otomatik + yedek → Yuva 1 (yuva boşsa; eski anahtarlar silinmez). `ilk:` anahtarlarına dokunulmaz (canlı benzeri denemede doğrulandı).
- Menü → 💾 Kayıtlar: her yuvada Aç / Yeni oyun (onaylı) / ⬇ Dışa aktar (.json indir) / ⬆ İçe aktar (dosya seç; yukle() doğrulaması, ≤5 MB, dolu yuvada onay). Devam düğmesi "Yuva N · Gün G".
- Yedek tohum denetimi: yuvaya başka oyun gelince eski oyunun yedeği silinmez ama "Son kayda dön" yalnız aynı oyunun yedeğini açar.
- Test: 399 (398 + 1 todo); e2e 187/187 (yeni Kayıtlar senaryosu 844×390 + 720×360).
- Sıradaki: G3 ticaret, G4 PWA (başlanmadı). CHANGELOG_DEV son 5 kayda indirildi.

## G3 — Ticaret penceresi (6 Ara 2026, Claude $2.80)
- `src/ui/ticaret.js` (yeni): oran + kaynak bina ("Pazar Yeri: 3 ver → 2 al"), "Bu tur N/20 birim", ver/al kaynak çipleri (stoklu, aynı kaynak seçilemez), miktar −/+ (adım = oran), En çok, önizleme "18 🪵 Odun → 12 🔨 Alet" + depo taşma uyarısı, Takas yap; kilitliyse neden (Pazar Yeri yok / ticaret kapalı (kuşatma) / tur sınırı doldu / olay). Alt bölüm: karşılaşılmış komşuların ticaret teklifleri (Kabul/Reddet).
- Açılış: Pazar Yeri/Liman kartı, Komşular sekmesi üstü, üst çubukta ⚖ (yalnız takas açıkken ya da bekleyen teklif varken; teklif sayısıyla).
- Çekirdek: `takasOnizleme(d, ver, al, miktar)` (kilit, oran, kalan, enCok, alinan, tasan, hata); `takasYap` davranışı/metinleri aynı.
- Test: 403 (402 + 1 todo); e2e 253/253 (ticaret 844×390, 720×360, 1280×720). Ekranlar ut-report/oynanis/g3-*.

## G4 — PWA (6 Ara 2026, Claude $1.81)
- Manifest: id/start_url/scope './', ikonlar 192/512 PNG + maskable 512 + svg; apple-touch-icon (ikonlar mevcut ikon.svg'den üretildi).
- `dist/sw.js` derlemede üretilir (`tools/pwa/eklenti.js`, saf liste `tools/pwa/onbellek.js`): oyun kabuğu + sprite/model ön önbelleği (87 dosya), önbellek adı içerik hash'li `ut-oyun-<sürüm>`; ilk/** ve olcum hariç.
- SW: gezinme ağ önce (3 sn) → önbellekteki index.html; varlıklar önbellek önce. `…/ilk/` istekleri hiç yanıtlanmaz (scope teknik olarak kapsar, fetch tarafında atlanır); yalnız eski `ut-oyun-` önbellekleri silinir; localStorage'a dokunmaz.
- Güncelleme: bekleyen yeni sürümde kalıcı "Yeni sürüm hazır — Yenile" bildirimi → kaydet → GUNCELLE → tek yenileme; açılışta ve sekme görünür olunca update(). `?sw=0` SW'yi kaydetmez ve var olanı kaldırır. Ayrıntı: docs/PWA.md.
- Test: 411 (410 + 1 todo); e2e:pwa 17/17 (çevrimdışı açılış, sürüm güncelleme, eski önbellek silme, ilk:/yuva anahtarları korunur, /ilk/ SW dışı); e2e 253/253.

## G5 — Komşuya sefer (6 Ara 2026, Claude $3.44; Codex salt-okunur plan)
- Komşular sekmesi, keşfedilmiş rakip kartı: "⚔ Sefer düzenle" (kilitliyse neden: Kışla gerekli (Antik Çağ) / Kışlada asker yok / en az 2 asker / Sefer yolda / Bekleme N gün / Zaten haraç ödüyor). Önizleme: saldırı gücün vs rakip savunması, kazanma şansı %, olası ganimet, olası kayıp, "3 gün sürer; askerler bu sürede köyü savunmaz", ⚔ Gönder / Vazgeç; ittifaktaki rakipte ikinci dokunuş onayı ("İttifak bozulacak — emin misin?").
- Çekirdek `src/core/sefer.js`: seferGucu (kışla askeri ×7, kale şövalyesi ×12, × (1 + 0,5 × çağ sırası) × 4 askeri buluş ×1,05), rakipSavunmasi (guc × zorluk.saldiri + 5; savaşta püskürtmeyle yıpranır), şans S²/(S²+D²) %5–95; seferDuzenle (değerler dondurulur, ilişki −10); tur adımı 'o3' sonucu d.rakipRng'den tek çekişle (sefer/haraç yoksa çekiş yok).
- Zafer: ganimet guc×2 (≤60; yiyecek/sikke/metal), rakip nüfusu −%10, ilişki −25, 0–1 kayıp; savaşta savasPuskurtme +1 (yorgunluk → barışa yanaşma). Güçlü zafer (S ≥ 2D) ya da art arda 2 zafer → yeni durum `haracli`: 10 günde bir sikke öder (max(2, guc/4) ≤15), ilişki −2; isyan şansı %8 + ödeme × %4 → savaş. Haraçlı rakip akın/savaş/haraç niyeti kurmaz.
- Yenilgi: ceil(asker/2) kayıp (kayipUygula, kayıp penceresine tabi), ilişki −15; saldırgan ya da ilişki ≤ −50 ise %50 karşı savaş ilanı. Her sefer sonrası 20 gün bekleme. Seferdeyken kışla/kale işçi savunması sayılmaz ve atama kilitli.
- Kayıt v8 (`goc7to8`: sefer = null; rakip alanları isteğe bağlı). Sefer sonucu bildirimleri toast olarak çıkar.
- Denge: botlar sefer kullanmaz; denge_olc (8×120 yeni oyun, 8×60 Antik) ve bot.js 50 (48/50) önce/sonra birebir aynı (ut-report/oynanis/g5-denge-*.md). Normal Antik, 4 asker vs nüfus 25 rakip %59; 8 asker %85.
- Test: 424 (423 + 1 todo); e2e 281/281 (sefer 844×390 + 1280×720); e2e:pwa 17/17. Ekranlar ut-report/oynanis/g5-*.
