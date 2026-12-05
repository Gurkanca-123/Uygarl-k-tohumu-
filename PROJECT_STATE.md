# PROJECT_STATE (kısa; ayrıntı: `docs/MIMARI.md`, tasarım: `docs/TASARIM.md`)

**2026-12-04:** Depo özel; yayın Netlify `https://uygarlik-tohumu.netlify.app` (`netlify.toml`); GitHub Pages iş akışı özel depoda başarısız olur (devre dışı bırakma Gurkan onayı bekliyor). Claude bağlamı: `docs/CONTEXT.md`; plan: `docs/MASTER_PLAN.md`; ilerleme: `docs/PROGRESS.md`.

**Durum (2026-10-28):** Ana oyun = ŞEHİR KURMA odaklı (tehdit/çit/iş dağıtımı dahil). Sefer, kahraman, komşu, ayı/tapınak (harabe) görevleri, mevsim görev kartları ve görsel savaş **ana daldan çıkarıldı**, `yan/savas-aksiyon` dalında duruyor (kullanıcı kararı: şehir kurmaya odaklan, bitince tekrar düşünülecek). Sıradaki: şehir kurma derinliği (bina/çağ içeriği, denge, bina modelleri).
**G5 (2026-12-06):** oyuncu seferi ana dala (dar kapsam) geri geldi: `core/sefer.js` (`seferOnizleme`, `seferDuzenle`, tur adımı `o3` `adimSefer`), haraçlı rakip durumu `haracli` (rakip öder; `harac` = oyuncu öder), sabitler `SEFER_*`/`HARAC_*` `data/rakipler.js`'de; Komşular kartında ⚔ Sefer düzenle.
Testler: 424 (423 geçer + 1 `todo`, 2026-12-06). Tarayıcı testi: `npm run build && npm run e2e` (163 kontrol, `npm test`'e dahil değil). Varsayılan görünüm = stil BD (`?stil=eski` eski render; `?stil=a|b|c|d`).

## Oyun (özet)
Sıra tabanlı (tur = gün, mevsim 5 gün, yıl 20 gün), 5 çağ, Önder eylemi/tur, yenilgi yok, zafer sonrası serbest kip. 64×64 harita, keşif sisi.

## Katmanlar (bağımlılık yönü: ui/render → core/world/data; core DOM/three import ETMEZ, testle denetlenir)
- `src/data/` tablolar (`VERI` = `index.js`); `src/core/` saf mantık; `src/world/` harita/keşif/yerleşim/yol; `src/save/kayit.js` kayıt v2.
- `src/render/`: `sahne.js` (kamera/giriş/ışık/mevsim), `harita.js` (karo/yol/ağaç/su/sis), `binalar.js` (54 prosedürel model, durum+seviye görünümleri), `koy.js` (süs, işçi figürleri, kuşlar), `malzeme.js`+`dokular.js` (atlas doku), `onizleme.js` (`binaOnizleme(id, px)` dataURL). Palet/ilkeler: `docs/GORSEL.md`.
- `src/ui/`: `oyun.js` (denetçi), `arayuz.js` (kabuk, pencere sistemi, ana menü, yerleştirme), `paneller.js` (sekme içerikleri), `ogretici.js`, `arayuz.css`. Pencere durumu `localStorage` `ut_ui`, ayar `ut_ayar`.
- `src/main.js` bağlar; `window.__oyun` = { oyun, arayuz, sahne } (hata ayıklama/e2e). three ayrı chunk (~458 KB, gzip 116 KB); uygulama ~127 KB.

## Çekirdek API (UI'nın kullanacağı)
- `yeniOyun(tohum)`, `turIlerlet(durum)` → `{ durum, bildirimler, hata? }`, `mevsimSonunaIlerlet`.
- Komutlar (`src/core/komutlar.js`, `insa.js`): `isAta, insaEt, yukselt, evrimYap, evrimCok, onar, yik, tasi, ormanTemizle, yolYap, yolKaldir, arastirmaSec,
  onderEylemiSec, olayCoz, cagAtla, vergiAyarla, takasYap, evrimYap, evrimCok` → `{ durum, hata? }` (hata Türkçe, durum değişmez). Okuma: `takasKosullari`, `takasOnizleme`.
- Okuma: `src/world/` (`gorunurKaro`, `uygunYerler`, `yerUygunMu`, `kesifli`), `takvim(tur)`.
- Bekleyen olay varken `olayCoz` dışı komutlar kilitli.

## Kısıtlar / bilinenler
- **Bina evrimi** (yerinde dönüşüm, %70, `evrim:<uid>` kuyruğu, `d.istatistik.evrim`): ayrıntı `docs/MIMARI.md`. Denge bulguları: `docs/DENGE_BULGULARI.md`. Uzun sim: `tests/yardimci/uzun_sim.js`.
- Karar (2026-10-30): oyun SIRA TABANLI kalır. ÇOCUKLAR ÇALIŞMAZ: `d.halk` defteri, `COCUK_SURE`=5 tur, çalışma gücü = nüfus − çocuk (`calismaGucu`). Hane/yaşlanma/ölüm/isim BEKLİYOR (`docs/VATANDAS.md`).
- Arayüz durumu doğrudan değiştirmez; `Oyun.komut(fn, ...)` çekirdek komutunu çağırır, her başarılı komut + tur sonu otomatik kayıt (`save/kayit.js`).
- PWA (G4): build'de `tools/pwa/eklenti.js` → `dist/sw.js` (`ut-oyun-<hash>`, ilk/ ve olcum hariç); kayıt `src/pwa/kayit.js` (yalnız PROD, `?sw=0` kaçış), "Yeni sürüm hazır — Yenile". Ayrıntı `docs/PWA.md`; e2e `npm run e2e:pwa`.
- Ticaret (G3): `ui/ticaret.js` modal (⚖ üst çubuk / Pazar-Liman kartı / Komşular); önizleme `takasOnizleme` (takasYap ile ortak `takasDenetle`).
- Eksik (UI): Keşfet'te yön seçimi yok, ses yok; Ayarlar'daki grafik kalitesi (Yüksek/Standart/Performans) `sahne.kaliteAyarla`'ya bağlı; Önder/Araştırma sekmeleri eski düzende; açık tema denenmedi.
- Render: GPU'lu telefonda fps ölçülmedi (SwiftShader'da dolu köy 220–300 ms/kare; bütçe 70 çizim çağrısı, 155 bin üçgen); WebGL1 yedeği yok (`textureGrad`).
- Başlangıç kaynağı `BASLANGIC_KAYNAK` (yiyecek 10, odun 6, deri 2): ilk Çadır ilk günde kurulur; öğretici ilk 5 günü anlatır.
- Bot (50 tohum): Göçebe 24/28/34 tur, 47/50 hedef aralıkta (20–32); denge ayarı aşama 7.
- `TODO(tasarim)` varsayımları: `grep -rn "TODO(tasarim)" src`. Aşama 2/3 varsayım listesi: `docs/MIMARI.md`.
- Köprü yok (su/dağ geçilmez). Keşfet yön seçmez (UI'da yön seçimi eklenebilir).
- Yönelim/tam ekran: `dom.js` (`donusPerdesiKur`, `tamEkranAcKapa`); dikeyde örtü, ⛶ düğmeleri, `ut_tam` öneri bayrağı; `public/manifest.webmanifest` (display fullscreen). Gerçek cihazda denenmedi.

- **Mimari motor (2026-10-30, prototip):** `src/render/mimari/` + `docs/MIMARI_URETIM.md`; `?mimari=yeni` ile TÜM 55 bina (ev 4 varyant, diğerleri 3'er). Sıradaki: şehir geneli bütünlük (çatı renkleri, malzeme, ışık, LOD yoğunluğu). Tam oyun e2e: `MIMARI=yeni npm run e2e`. Kullanıcı kararı: sırayla devam, gerçek cihaz ölçümü yok, görsel kalite öncelikli; büyük kararlar raporlanır.

## Yol haritası (kullanıcı sırası, 2026-10-26)
1) görsel stil: BD seçildi ve varsayılan (bina modelleri oynanış onayından sonra) · 2) dış tehditler: 5 çağın hepsinde çalışıyor + arayüz bağlı (`docs/TEHDIT.md` §12–14) · 3) aksiyon: `docs/AKSIYON.md` (sefer/kahraman/komşu/savaş/hedefler) taslak, 6 karar kullanıcıda · 4) çağ genişletme (kullanıcı düşünüyor): Sanayi ve Modern çağlar eklenebilir (7 çağ?); veri tabloları + çekirdek varsayımları önce tasarım belgesinde ele alınacak, şimdi uygulanmaz. Stil adayı D = referans konsept sanat (`?stil=d`).

## DEVAM NOTU (yeni oturum için, 2026-10-28)
- **Yan dal:** `yan/savas-aksiyon` (uzak depoda) = sefer/kahraman/komşu/hedef + görsel savaş F1 + görev sıklığı ayarı; kayıt v5. Tasarım belgeleri ana dalda arşiv: `docs/AKSIYON.md`, `docs/SAVAS.md`. Geri almak için: o dalı `main`'e birleştir (kayıt sürümü 5; ana dal kayıt v3 → ana dal eski kayıtları `:bozuk` yedekleyip yeni oyun açar).
- Yedek: `yedek/savas-oncesi` (aksiyon MVP + sıklık işi, savaş öncesi).
- Kullanıcı kararları: BD stil varsayılan; tehdit belgesi `docs/TEHDIT.md` önerileriyle ONAYLANDI; ana oyun şehir kurma; savaş/sefer yan dalda.
- Tehdit API: `tehditGorunumu(d)`, komutlar `tehditTavir`, `haracOde`, `tahkimatYap`, `bekciAta`, `silahDagit`, `kusatmaKarar`, `zorlukAyarla`, `insaEtCok`; `yeniOyun(tohum,{zorluk})`. Detay `docs/TEHDIT.md` §12–14.
- Sıradaki öneri: şehir kurma derinliği — aşama 6 içerik (Haiku metin), aşama 7 denge (bot ölçümüyle), çağ genişletme kararı (Sanayi/Modern), bina modelleri (Tripo: PC'den `TRIPO_API_KEY` ortam sırrı + `api.tripo3d.ai` izni), takas arayüzü, Önder/Araştırma sekmeleri cilası.
- Rol kuralı: tasarım/görsel ajanlarına "kıdemli oyun tasarımcısı/sanat yönetmeni" rolü ver. Fable yok → Opus tasarım/çekirdek, Sonnet UI/test, Haiku metin.

## Kayıt
Sürüm 8 (v7→8: `sefer` null + rakipte isteğe bağlı sefer/haraç alanları; v6→7: `istatistik.enYuksekNufus`, `tehdit.sonAkin`; zincir `GOCLER[1..7]`), alan beyaz listeli (`DURUM_SEMASI`), tipik ~2,5 KB, göç zinciri `GOCLER`.
G2: 3 yuva (`uygarlik-tohumu:yuva{n}` + `_yedek`, aktif `:aktifYuva`); eski `:otomatik` açılışta boşsa yuva 1'e kopyalanır (silinmez); dışa/içe aktar .json (≤ 5 MB) Kayıtlar sayfasında.
