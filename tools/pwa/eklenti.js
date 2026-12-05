// Vite eklentisi: derleme sonunda dist/sw.js'i yazar (yalnız `vite build`).
// Ön önbellek = derlenen index.html + oyunun JS/CSS/varlıkları + manifest + ikonlar + sprites/models (webp/glb).
// Yalnız olcum.html girdisinin eriştiği çıktılar derleme grafiğinden bulunup hariç tutulur.
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { onbellekListesi, swKaynagiUret } from './onbellek.js';

const KOK = resolve(fileURLToPath(new URL('../..', import.meta.url)));

function dosyalariTopla(dizin, kok = dizin, cikti = []) {
  for (const ad of readdirSync(dizin)) {
    const tam = join(dizin, ad);
    if (statSync(tam).isDirectory()) dosyalariTopla(tam, kok, cikti);
    else cikti.push({ yol: relative(kok, tam).split(sep).join('/'), icerik: readFileSync(tam) });
  }
  return cikti;
}

// Girdi parçalarından erişilebilen tüm çıktı dosyaları (statik + dinamik import, CSS, varlık).
function erisilen(paket, girdiler) {
  const gorulen = new Set();
  const yigin = [...girdiler];
  while (yigin.length) {
    const ad = yigin.pop();
    if (gorulen.has(ad)) continue;
    gorulen.add(ad);
    const p = paket[ad];
    if (!p || p.type !== 'chunk') continue;
    yigin.push(...p.imports, ...p.dynamicImports, ...(p.viteMetadata?.importedCss || []), ...(p.viteMetadata?.importedAssets || []));
  }
  return gorulen;
}

// Yalnız olcum girdisine ait çıktılar (oyun girdisinden erişilmeyenler).
export function olcumCiktilari(paket) {
  const girdi = Object.values(paket).filter((p) => p.type === 'chunk' && p.isEntry);
  const olcum = girdi.filter((p) => /olcum\.html$/.test(p.facadeModuleId || '')).map((p) => p.fileName);
  const oyun = girdi.filter((p) => !/olcum\.html$/.test(p.facadeModuleId || '')).map((p) => p.fileName);
  const oyunSet = erisilen(paket, oyun);
  return [...erisilen(paket, olcum)].filter((f) => !oyunSet.has(f)).concat('olcum.html');
}

export function pwaEklentisi() {
  let disDizin;
  let haric = [];
  return {
    name: 'ut-pwa',
    apply: 'build',
    configResolved(c) { disDizin = resolve(c.root, c.build.outDir); },
    generateBundle(_, paket) { haric = olcumCiktilari(paket); },
    writeBundle() {
      // public/ kopyası derleme başında yapılır; burada dist tamdır (sw.js eski derlemeden kalmış olabilir → listeye girmez).
      const { liste, onbellekAdi } = onbellekListesi(dosyalariTopla(disDizin), { haric });
      const kaynak = swKaynagiUret({
        yardimciKaynak: readFileSync(join(KOK, 'src/pwa/yardimci.js'), 'utf8'),
        sablon: readFileSync(join(KOK, 'src/pwa/sw.js'), 'utf8'),
        liste, onbellekAdi,
      });
      writeFileSync(join(disDizin, 'sw.js'), kaynak);
      this.info?.(`sw.js yazıldı: ${onbellekAdi}, ${liste.length} dosya`);
    },
  };
}
