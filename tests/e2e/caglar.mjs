// Çağ vitrini: her çağ için aynı haritada o çağın binalarıyla dolu köy kurar, telefon (740×360 dpr2) ve masaüstü (1280×720) ekran görüntüsü alır.
// Kullanım: npm run build && CIKTI=/tmp/caglar MIMARI_MOD=eski,yeni node tests/e2e/caglar.mjs   (görüntüler depoya EKLENMEZ)
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { yeniOyun } from '../../src/core/oyun_durumu.js';
import { uygunYerler } from '../../src/world/yerlestir.js';
import { BINALAR } from '../../src/data/binalar.js';
import { CAGLAR } from '../../src/data/caglar.js';
import { merkezNokta } from '../../src/world/harita.js';
import { kesfet } from '../../src/world/kesif.js';

const gerek = createRequire(import.meta.url);
let playwright;
try { playwright = gerek('playwright'); } catch { playwright = gerek(`${process.env.PLAYWRIGHT_DIR || '/node-tools/node_modules'}/playwright`); }
const { chromium } = playwright;
const PORT = Number(process.env.E2E_PORT || 4177), URL = `http://localhost:${PORT}/`, CIKTI = process.env.CIKTI || '/tmp/caglar';
mkdirSync(CIKTI, { recursive: true });

function koy(cag) {
  const C = CAGLAR.find((c) => c.id === cag);
  let d = JSON.parse(JSON.stringify(yeniOyun(7)));
  d.cag = cag;
  const m = d.binalar.find((b) => b.id === 'kamp_atesi');
  if (m) m.id = C.merkez;
  d.binalar = d.binalar.filter((b) => b === m);
  let uid = 1000;
  const ekle = (id, seviye = 1) => { const yer = uygunYerler(d, id)[0]; if (yer) d.binalar.push({ uid: `b${uid++}`, id, x: yer[0], y: yer[1], seviye, insaKalan: 0, hasarli: false }); return !!yer; };
  const liste = BINALAR.filter((b) => b.cag === cag && b.id !== C.merkez).map((b) => b.id);
  for (const id of liste) ekle(id);
  for (let i = 0; i < 8; i++) ekle(C.konut, i % 3 === 0 ? 2 : 1);
  d.insaatSirasi = []; d.olay = { ...d.olay, aktif: null }; d.tur = 26;
  return kesfet(d, merkezNokta(d), 14).durum;
}

const sunucu = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' });
const bekle = async () => { for (let i = 0; i < 50; i++) { try { if ((await fetch(URL)).ok) return; } catch { /* bekle */ } await new Promise((r) => setTimeout(r, 200)); } throw new Error('sunucu açılmadı'); };
const EKRANLAR = { tel: { viewport: { width: 740, height: 360 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, masa: { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 } };
let hataSayisi = 0;
try {
  await bekle();
  const tarayici = await chromium.launch({ args: ['--use-gl=swiftshader', '--ignore-gpu-blocklist'] });
  for (const mod of (process.env.MIMARI_MOD || 'eski').split(',')) for (const [ek, sec] of Object.entries(EKRANLAR)) {
    const ctx = await tarayici.newContext(sec);
    const sayfa = await ctx.newPage();
    const hatalar = [];
    sayfa.on('pageerror', (e) => hatalar.push(String(e)));
    sayfa.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
    await sayfa.goto(mod === 'yeni' ? `${URL}?mimari=yeni` : mod === 'eski' ? URL : `${URL}?mimari=${mod}`);
    await sayfa.waitForSelector('.menu');
    for (const cag of (process.env.CAGLAR || CAGLAR.map((c) => c.id).join(',')).split(',')) {
      const d = koy(cag);
      const mz = merkezNokta(d);
      await sayfa.evaluate(({ d, mz }) => { const { oyun, arayuz, sahne } = window.__oyun; arayuz.menuAcik = false; oyun.ata(d); arayuz.yenile(); sahne.guncelle(d); sahne.kamera.zoom = 2.2; sahne.kamera.updateProjectionMatrix(); sahne.odakla(mz.x + 0.5, mz.y + 0.5); }, { d, mz });
      await sayfa.waitForTimeout(2500);
      const yol = `${CIKTI}/${mod}-${cag}-${ek}.png`;
      await sayfa.screenshot({ path: yol });
      console.log(`${yol}  bina=${d.binalar.length}${hatalar.length ? '  HATA: ' + hatalar.slice(-1)[0] : ''}`);
    }
    hataSayisi += hatalar.length;
    await ctx.close();
  }
  await tarayici.close();
} finally { sunucu.kill(); }
console.log(`toplam hata: ${hataSayisi}`);
process.exit(hataSayisi ? 1 : 0);
