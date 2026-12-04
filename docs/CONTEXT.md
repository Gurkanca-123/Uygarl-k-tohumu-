# CONTEXT (Claude için kısa bağlam — bunu oku, depoyu gezme)
Uygarlık Tohumu: yatay-öncelikli, SIRA TABANLI Türkçe şehir kurma. 5 çağ (Göçebe→Orta Çağ), 55 bina, 64×64 harita + keşif sisi, tur = gün (mevsim 5 gün, yıl 20 gün). Yenilgi Normal+ zorlukta (`core/yenilgi.js`, uyarılı; Kolay'da yok), zafer sonrası serbest kip.
## Komutlar
`npm ci` · `npm run dev` (Vite) · `npm test` (node --test, 249: 248 geçer+1 todo) · `npm run build` · `npm run e2e` (Playwright, build gerekir, `npm test`'te yok; `MIMARI=yeni` = yeni motor).
Çıktıyı kıs: `npm test 2>&1 | grep -E "^ℹ (tests|pass|fail)|✖"` · `npm run build 2>&1 | tail -3`.
## Yığın
Vanilla ES modülleri, Vite 5.4, three 0.158.0 (sabit, yeni bağımlılık YASAK — önce Gurkan'a sor). Dağıtım: GitHub Pages (`.github/workflows/deploy.yml`: test→build→deploy).
## Katmanlar (bağımlılık: ui/render → core/world/data; core DOM/three import ETMEZ)
- `src/data/` tablolar (`index.js`→`VERI`; binalar 55, olaylar 29, buluslar 25, caglar 5, kaynaklar 13, eylemler 11, tehditler 14, denge.js, dogrula.js). Denge/içerik değişikliği burada.
- `src/core/` saf mantık, değişmez durum: `yeniOyun(tohum,{zorluk})`, `turIlerlet(d)`→`{durum,bildirimler,hata?}`, `mevsimSonunaIlerlet`; komutlar `komutlar.js`/`insa.js` (`isAta, insaEt, yukselt, evrimYap, onar, yik, tasi, yolYap, arastirmaSec, onderEylemiSec, olayCoz, cagAtla, vergiAyarla, takasYap, tahkimatYap...`)→`{durum,hata?}` (hata Türkçe, durum değişmez). Tur sırası `tur.js` `ADIMLAR`; RNG `rng.js` (tohumlu, deterministik). Büyük: `tehdit.js`(630), `insa.js`(445), `uretim.js`.
- `src/world/` harita üretimi, keşif sisi, yerleşim (`yerUygunMu`, `uygunYerler`), yol.
- `src/render/` three: `sahne.js` (457 sat; renderer, kamera, giriş, RAF döngüsü `baslat`, kalite `kaliteAyarla`, bina yeniden kurma `guncelle`), `harita.js` (InstancedMesh karo), `binalar.js` (1921 sat, 54 prosedürel model, ÇOK BÜYÜK: yalnız `grep -n` ile aç), `koy.js` (süs/işçi/kuş), `mimari/` (yeni motor, `?mimari=yeni`, 55 bina tarifi), `stil*.js` (varsayılan stil BD), `malzeme.js`+`dokular.js` (atlas).
- `src/ui/` `oyun.js` (denetçi, otomatik kayıt, `Oyun.komut(fn,...)`), `arayuz.js` (kabuk/pencere/menü, 717 sat), `paneller.js`, `ogretici.js`, `tehdit.js`, `arayuz.css`. Ayarlar localStorage `ut_ayar`, pencere `ut_ui`, tam ekran `ut_tam`.
- `src/save/kayit.js` kayıt sürüm 6 (yenilgi öncesi yedek `ANAHTARLAR.yedek`; göç zinciri `GOCLER`, alan beyaz listesi `DURUM_SEMASI`, bozuk kayıt `:bozuk`), anahtar `uygarlik-tohumu:otomatik` (~1,7–2,5 KB). localStorage yoksa bellek Map'i.
- `src/main.js` bağlar; hata ayıklama `window.__oyun={oyun,arayuz,sahne}`. `olcum.html`/`src/dev/olcum.js` ölçüm sayfası, `karsilastir.html` stil karşılaştırma.
## Kurallar
Metinler Türkçe. Arayüz durumu doğrudan değiştirmez. Mevcut kayıt alanını silme; yeni alanda göç + test. Her çekirdek özelliği `tests/` altında test ister. Yatay telefon öncelikli; dikeyde "Telefonu yan çevirin" örtüsü (`#donus-perde`) tıklamayı engeller (testte yatay viewport kullan).
## Bilinen boşluklar
Ses yok · servis çalışanı/çevrimdışı yok · tek kayıt yuvası · takas UI yok (çekirdek `takasYap` var) · gerçek telefonda fps ölçülmedi · `tests/bot.test.js` kabul todo'su (27≠30 tur) · `PROJECT_STATE.md` kısmen eski · `docs/ekran` 49 MB PNG (.git 54 MB).
## Token kuralları
1) Önce bu dosya, sonra yalnız isimli dosya/fonksiyon (`grep -n`, `sed -n 'A,Bp'`). 2) `docs/TASARIM.md` vb. baştan okuma; bölüm başlığı bul. 3) Küçük diff, ≤3–6 dosya, refaktör yok. 4) Kısa rapor (≤25 satır). 5) Ağır analiz/iz sürme Codex'te; görev metni Codex çıktısını içerir. 6) Bitince `CHANGELOG_DEV.md`'ye 1–2 satır; `PROJECT_STATE.md` kısa kalsın.
Plan: `docs/MASTER_PLAN.md` (P01–P16).
