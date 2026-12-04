// Ara rapor vitrini (R09–R12b): Komşular (diplomasi sonrası), rakip akını uyarısı, felaket olayı, yenilgi uyarısı, yenilgi ekranı.
// Kullanım: npm run build && CIKTI=/tmp/vitrin node tests/e2e/vitrin.mjs   (görüntüler depoya EKLENMEZ)
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { yeniOyun } from '../../src/core/oyun_durumu.js';
import { merkezNokta } from '../../src/world/harita.js';
import { kesfet } from '../../src/world/kesif.js';
import { rakipHediyeVer, rakipSavasIlan } from '../../src/core/rakip.js';
import { rakipTehditDogur } from '../../src/core/tehdit.js';

const gerek = createRequire(import.meta.url);
let playwright;
try { playwright = gerek('playwright'); } catch { playwright = gerek(`${process.env.PLAYWRIGHT_DIR || '/node-tools/node_modules'}/playwright`); }
const { chromium } = playwright;
const PORT = Number(process.env.E2E_PORT || 4179), URL = `http://localhost:${PORT}/`, CIKTI = process.env.CIKTI || '/tmp/vitrin';
mkdirSync(CIKTI, { recursive: true });
const kopya = (x) => JSON.parse(JSON.stringify(x));

// Taban: Taş Devri, Normal, rakipler keşfedilmiş, biraz kaynak.
let taban = kopya(yeniOyun(7, { zorluk: 'normal' }));
taban.cag = 'tasdevri'; taban.tur = 30; taban.nufus = Math.max(taban.nufus, 6);
taban.kaynaklar = { ...taban.kaynaklar, yiyecek: 40, odun: 30, tas: 15, deri: 12 };
taban.rakipler = taban.rakipler.map((r, i) => ({ ...r, cag: 'tasdevri', nufus: 30 + i * 12, toprak: 5 + i, kesfedildi: true }));
for (const r of taban.rakipler) taban = kesfet(taban, r.merkez, 9).durum;
taban = kesfet(taban, merkezNokta(taban), 12).durum;
const [r1, r2] = taban.rakipler;

// 1) Komşular: r1'e hediye, r2'ye savaş ilanı (gerçek komutlar)
let komsu = rakipHediyeVer(taban, r1.id, 'yiyecek', 5).durum;
const sv = rakipSavasIlan(komsu, r2.id); if (sv.hata) console.log('savaş:', sv.hata); else komsu = sv.durum;
// 2) Rakip akını uyarısı
const akin = kopya(taban); akin.rakipler[1].iliski = -40; akin.tehdit.nefesKalan = 0; akin.tehdit.gerginlik = 80;
if (!rakipTehditDogur(akin, akin.rakipler[1], 'rakip_akini', [])) console.log('akın doğmadı'); if (akin.tehdit.aktif) akin.tehdit.aktif.bilinen = true;
// 3) Felaket olayı
const olay = kopya(taban); olay.olay.aktif = { id: process.env.OLAY || 'yangin' };
// 4) Yenilgi uyarısı: huzur çökük, bir gün bitir
const uyari = kopya(taban); uyari.nufus = 2; uyari.halk = (uyari.halk || []).slice(0, 2);
// 5) Yenilgi ekranı
const dus = kopya(taban); dus.yenilgi = { nufusSayac: 0, huzurSayac: 0, bitti: true, neden: 'dusus', tur: 30 };

const SAHNE = [
  ['komsular', komsu, async (s) => s.evaluate(() => window.__oyun.arayuz.sekmeTikla('komsu'))],
  ['akin', akin, async (s) => s.evaluate(() => { const a = window.__oyun.arayuz; if (!a.tehditAcik) a.tehditTikla(); a.yenile(); })],
  ['olay', olay, null],
  ['yenilgi-uyari', uyari, async (s) => { await s.evaluate(() => window.__oyun.oyun.gunuBitir()); await s.waitForTimeout(300); }],
  ['yenilgi-ekran', dus, null],
];

const sunucu = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' });
const bekle = async () => { for (let i = 0; i < 50; i++) { try { if ((await fetch(URL)).ok) return; } catch { /* bekle */ } await new Promise((r) => setTimeout(r, 200)); } throw new Error('sunucu açılmadı'); };
let hata = 0;
try {
  await bekle();
  const tarayici = await chromium.launch({ args: ['--use-gl=swiftshader', '--ignore-gpu-blocklist'] });
  for (const [ek, sec] of Object.entries({ tel: { viewport: { width: 740, height: 360 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, masa: { viewport: { width: 1280, height: 720 } } })) {
    for (const [ad, d, eylem] of SAHNE.filter(([ad]) => !process.env.SADECE || process.env.SADECE.split(',').includes(ad))) {
      const ctx = await tarayici.newContext(sec);
      const sayfa = await ctx.newPage();
      const hatalar = [];
      sayfa.on('pageerror', (e) => hatalar.push(String(e)));
      sayfa.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
      await sayfa.goto(URL);
      await sayfa.waitForSelector('.menu');
      await sayfa.evaluate((d) => { const { oyun, arayuz, sahne } = window.__oyun; arayuz.menuAcik = false; oyun.ata(d); arayuz.yenile(); sahne.guncelle(d); }, d);
      await sayfa.waitForTimeout(1500);
      if (eylem) { await eylem(sayfa); await sayfa.waitForTimeout(1200); }
      const yol = `${CIKTI}/vitrin-${ad}-${ek}.png`;
      await sayfa.screenshot({ path: yol });
      console.log(yol + (hatalar.length ? '  HATA: ' + hatalar.slice(-1)[0] : ''));
      hata += hatalar.length;
      await ctx.close();
    }
  }
  await tarayici.close();
} finally { sunucu.kill(); }
console.log(`toplam hata: ${hata}`);
process.exit(hata ? 1 : 0);
