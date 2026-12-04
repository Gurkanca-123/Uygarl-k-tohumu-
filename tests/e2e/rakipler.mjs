// Rakip vitrini: yeni oyun, rakipleri keşfedilmiş ve büyümüş yapar, harita genel görünümü + her rakibe yakın kare çeker.
// Kullanım: npm run build && CIKTI=/tmp/rakip node tests/e2e/rakipler.mjs   (görüntüler depoya EKLENMEZ)
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { yeniOyun } from '../../src/core/oyun_durumu.js';
import { merkezNokta } from '../../src/world/harita.js';
import { kesfet } from '../../src/world/kesif.js';

const gerek = createRequire(import.meta.url);
let playwright;
try { playwright = gerek('playwright'); } catch { playwright = gerek(`${process.env.PLAYWRIGHT_DIR || '/node-tools/node_modules'}/playwright`); }
const { chromium } = playwright;
const PORT = Number(process.env.E2E_PORT || 4178), URL = `http://localhost:${PORT}/`, CIKTI = process.env.CIKTI || '/tmp/rakip';
const CAG = process.env.CAG || 'tasdevri';
mkdirSync(CIKTI, { recursive: true });

let d = JSON.parse(JSON.stringify(yeniOyun(Number(process.env.TOHUM || 7))));
d.cag = CAG;
d.rakipler = d.rakipler.map((r, i) => ({ ...r, cag: CAG, nufus: 30 + i * 12, toprak: 5 + i, kesfedildi: true }));
for (const r of d.rakipler) d = kesfet(d, r.merkez, 9).durum;
d = kesfet(d, merkezNokta(d), 12).durum;
d.tur = 30;
// Komşular sekmesi vitrini: bir ticaret teklifi ve bir akın uyarısı göster.
d.rakipler[0].niyet = { tur: 'ticaret_teklifi', dogus: 30, bitis: 34, ver: { kaynak: 'deri', miktar: 4 }, iste: { kaynak: 'yiyecek', miktar: 4 } };
if (d.rakipler[1]) { d.rakipler[1].iliski = -35; d.rakipler[1].niyet = { tur: 'akin', dogus: 30, bitis: 34, ver: null, iste: null }; }

const sunucu = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' });
const bekle = async () => { for (let i = 0; i < 50; i++) { try { if ((await fetch(URL)).ok) return; } catch { /* bekle */ } await new Promise((r) => setTimeout(r, 200)); } throw new Error('sunucu açılmadı'); };
let hata = 0;
try {
  await bekle();
  const tarayici = await chromium.launch({ args: ['--use-gl=swiftshader', '--ignore-gpu-blocklist'] });
  for (const [ek, sec] of Object.entries({ tel: { viewport: { width: 740, height: 360 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, masa: { viewport: { width: 1280, height: 720 } } })) {
    const ctx = await tarayici.newContext(sec);
    const sayfa = await ctx.newPage();
    const hatalar = [];
    sayfa.on('pageerror', (e) => hatalar.push(String(e)));
    sayfa.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
    await sayfa.goto(URL);
    await sayfa.waitForSelector('.menu');
    const kareler = [['genel', merkezNokta(d), 0.9], ...d.rakipler.map((r) => [r.id, r.merkez, 2.0])];
    await sayfa.evaluate((d) => { const { oyun, arayuz, sahne } = window.__oyun; arayuz.menuAcik = false; oyun.ata(d); arayuz.yenile(); sahne.guncelle(d); }, d);
    for (const [ad, m, z] of kareler) {
      await sayfa.evaluate(({ m, z }) => { const s = window.__oyun.sahne; s.kamera.zoom = z; s.kamera.updateProjectionMatrix(); s.odakla(m.x + 0.5, m.y + 0.5); }, { m, z });
      await sayfa.waitForTimeout(2500);
      const yol = `${CIKTI}/rakip-${CAG}-${ad}-${ek}.png`;
      await sayfa.screenshot({ path: yol });
      console.log(yol + (hatalar.length ? '  HATA: ' + hatalar.slice(-1)[0] : ''));
    }
    await sayfa.evaluate(() => { const a = window.__oyun.arayuz; a.sekmeTikla('komsu'); });
    await sayfa.waitForTimeout(800);
    const kyol = `${CIKTI}/komsular-${CAG}-${ek}.png`;
    await sayfa.screenshot({ path: kyol });
    console.log(kyol + (hatalar.length ? '  HATA: ' + hatalar.slice(-1)[0] : ''));
    hata += hatalar.length;
    await ctx.close();
  }
  await tarayici.close();
} finally { sunucu.kill(); }
console.log(`toplam hata: ${hata}`);
process.exit(hata ? 1 : 0);
