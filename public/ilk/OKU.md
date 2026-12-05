# /ilk/ — karşılaştırma kopyası (5 Ara 2026)
Commit `4e59988` (S1 sprite işinden önceki hâl, `9f02c4d`'nin ebeveyni) `vite build --base /Uygarl-k-tohumu-/ilk/` ile derlendi; elle değiştirilmez.
Kaynağa tek değişiklik: `index.html` başına localStorage anahtarlarına `ilk:` öneki ekleyen küçük betik (ana sürümün v6 kaydını okumaz/bozmaz). Service worker yok.
Yeniden üretmek: `git worktree add /tmp/ut-ilk 4e59988`, aynı betiği index.html'e ekle, build, `dist/` → `public/ilk/`.
