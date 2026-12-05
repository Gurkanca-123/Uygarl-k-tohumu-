// G4 PWA uçtan uca testi (Playwright). `npm run build` sonrası `vite preview` ile çalışır; `npm test`'e dahil değil.
// Kullanım: npm run build && node tests/e2e/pwa.mjs
// Senaryo: SW denetimi + manifest/ikonlar → kayıt anahtarları → çevrimdışı açılış → yeni sürüm benzetimi ve "Yenile"
// → eski önbellek silinir, localStorage aynen kalır → /ilk/ SW tarafından yanıtlanmaz. dist/sw.js sonunda eski hâline döner.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
const gerek = createRequire(import.meta.url);
let playwright;
try { playwright = gerek('playwright'); } catch { playwright = gerek(`${process.env.PLAYWRIGHT_DIR || '/node-tools/node_modules'}/playwright`); }
const { chromium } = playwright;

const PORT = Number(process.env.E2E_PORT || 4174), BASE = `http://localhost:${PORT}/`;
const SW_DOSYA = 'dist/sw.js';
const YENI_AD = 'ut-oyun-e2e0000001';
const sonuclar = [];
const kontrol = (ad, ok, ek = '') => { sonuclar.push({ ad, ok }); console.log(`${ok ? 'GEÇTİ' : 'KALDI'}  ${ad}${ek ? ` — ${ek}` : ''}`); };

const swOrijinal = readFileSync(SW_DOSYA, 'utf8');
const sunucu = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' });
const bekle = async () => { for (let i = 0; i < 50; i++) { try { if ((await fetch(BASE)).ok) return; } catch { /* bekle */ } await new Promise((r) => setTimeout(r, 200)); } throw new Error('sunucu açılmadı'); };

const anahtarlar = (sayfa) => sayfa.evaluate(() => {
  const o = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('ilk:') || k.startsWith('uygarlik-tohumu:yuva')) o[k] = localStorage.getItem(k); }
  return o;
});
const onbellekAdlari = (sayfa) => sayfa.evaluate(() => caches.keys());

let cikis = 0;
try {
  await bekle();
  const tarayici = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await tarayici.newContext({ viewport: { width: 844, height: 390 } });
  const sayfa = await ctx.newPage();
  const hatalar = [];
  sayfa.on('pageerror', (e) => hatalar.push(String(e)));

  // 1) İlk ziyaret: SW kurulur ve sayfayı denetler; manifest ve ikonları alınır.
  await sayfa.goto(BASE);
  await sayfa.waitForSelector('.menu');
  await sayfa.evaluate(() => navigator.serviceWorker.ready);
  await sayfa.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 });
  kontrol('1: service worker sayfayı denetliyor', true);
  const ilkAdlar = await onbellekAdlari(sayfa);
  const eskiAd = ilkAdlar.find((a) => a.startsWith('ut-oyun-'));
  kontrol('1: ut-oyun- ön önbelleği kuruldu', !!eskiAd, String(eskiAd));
  const mf = await sayfa.evaluate(async () => {
    const r = await fetch(document.querySelector('link[rel=manifest]').href);
    const j = await r.json();
    const ikonlar = await Promise.all(j.icons.map(async (i) => ({ src: i.src, purpose: i.purpose, durum: (await fetch(new URL(i.src, r.url))).status })));
    return { durum: r.status, id: j.id, start: j.start_url, scope: j.scope, ikonlar };
  });
  kontrol('1: manifest alındı (id/start_url/scope göreli)', mf.durum === 200 && mf.id === './' && mf.start === './' && mf.scope === './', JSON.stringify({ id: mf.id, start: mf.start, scope: mf.scope }));
  kontrol('1: tüm ikonlar 200, maskable var', mf.ikonlar.length >= 4 && mf.ikonlar.every((i) => i.durum === 200) && mf.ikonlar.some((i) => i.purpose === 'maskable'), JSON.stringify(mf.ikonlar.map((i) => `${i.src}:${i.durum}`)));
  const appleDurum = await sayfa.evaluate(async () => (await fetch(document.querySelector('link[rel=apple-touch-icon]').href)).status);
  kontrol('1: apple-touch-icon 200', appleDurum === 200);

  // 2) Kayıt anahtarları: 'ilk:deneme' + gerçek bir yuva kaydı (Yeni Oyun → Normal yuva 1'e yazar).
  await sayfa.evaluate(() => localStorage.setItem('ilk:deneme', 'ilk-kopya-verisi'));
  await sayfa.locator('.menu button', { hasText: 'Yeni Oyun' }).first().click();
  await sayfa.locator('.menu button', { hasText: 'Normal' }).first().click();
  await sayfa.waitForSelector('.ust .chip');
  await sayfa.reload();
  await sayfa.waitForSelector('.menu');
  const once = await anahtarlar(sayfa);
  kontrol('2: ilk:deneme ve yuva anahtarı yazıldı', once['ilk:deneme'] === 'ilk-kopya-verisi' && Object.keys(once).some((k) => /^uygarlik-tohumu:yuva\d$/.test(k)), Object.keys(once).join(', '));

  // 3) Çevrimdışı yeniden yükleme → ana menü açılır.
  await ctx.setOffline(true);
  await sayfa.reload();
  await sayfa.waitForSelector('.menu', { timeout: 15000 });
  kontrol('3: çevrimdışı yeniden yüklemede ana menü açıldı', true);
  await ctx.setOffline(false);

  // 4) Yeni sürüm benzetimi: sw.js'deki önbellek adını değiştir → update() → "Yeni sürüm hazır" → Yenile.
  writeFileSync(SW_DOSYA, swOrijinal.replace(/ut-oyun-[0-9a-f]{6,}/g, YENI_AD));
  await sayfa.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r.update(); });
  const dugme = sayfa.locator('.guncelleme button', { hasText: 'Yenile' });
  await dugme.waitFor({ state: 'visible', timeout: 20000 });
  const metin = await sayfa.locator('.guncelleme').innerText();
  kontrol('4: "Yeni sürüm hazır — Yenile" bildirimi görünür', /Yeni sürüm hazır/.test(metin), metin.replace(/\s+/g, ' '));
  await sayfa.evaluate(() => { window.__eskiSayfa = true; });
  const yuklendi = sayfa.waitForEvent('load', { timeout: 20000 });
  await dugme.click();
  await yuklendi;
  await sayfa.waitForSelector('.menu');
  kontrol('4: sayfa yenilendi', await sayfa.evaluate(() => !window.__eskiSayfa));
  await sayfa.waitForFunction(([yeni, eski]) => caches.keys().then((k) => k.includes(yeni) && !k.includes(eski)), [YENI_AD, eskiAd], { timeout: 15000 }).catch(() => {});
  const sonAdlar = await onbellekAdlari(sayfa);
  kontrol('4: yeni önbellek aktif', sonAdlar.includes(YENI_AD), sonAdlar.join(', '));
  kontrol('4: eski ut-oyun- önbelleği silindi', !sonAdlar.includes(eskiAd) && sonAdlar.filter((a) => a.startsWith('ut-oyun-')).length === 1);
  const denetci = await sayfa.evaluate(() => navigator.serviceWorker.controller?.state);
  kontrol('4: yeni sürüm sayfayı denetliyor', denetci === 'activated' || denetci === 'activating', String(denetci));

  // 5) localStorage anahtarları aynen duruyor.
  const sonra = await anahtarlar(sayfa);
  kontrol('5: ilk: ve yuva anahtarları değişmedi', JSON.stringify(sonra) === JSON.stringify(once));

  // 6) /ilk/ isteği SW tarafından yanıtlanmaz ve önbelleğe girmez.
  const [yanit] = await Promise.all([
    sayfa.waitForResponse((r) => r.url().endsWith('/ilk/index.html')),
    sayfa.evaluate(() => fetch('./ilk/index.html').then((r) => r.status)),
  ]);
  kontrol('6: ilk/index.html SW\'den gelmedi', !yanit.fromServiceWorker(), `durum ${yanit.status()}`);
  const ilkOnbellekte = await sayfa.evaluate(async () => !!(await caches.match('./ilk/index.html')) || !!(await caches.match('./ilk/')));
  kontrol('6: ilk/ önbellekte yok', !ilkOnbellekte);
  const ilkListede = await sayfa.evaluate(async () => {
    for (const ad of await caches.keys()) { const c = await caches.open(ad); if ((await c.keys()).some((r) => new URL(r.url).pathname.startsWith('/ilk'))) return true; }
    return false;
  });
  kontrol('6: hiçbir önbellek girdisi /ilk altında değil', !ilkListede);

  kontrol('sayfa hatası yok', hatalar.length === 0, hatalar.slice(0, 3).join(' | '));
  await tarayici.close();
} catch (e) {
  console.error('HATA:', e);
  cikis = 1;
} finally {
  writeFileSync(SW_DOSYA, swOrijinal); // dist/sw.js eski hâline
  sunucu.kill();
}
const kalan = sonuclar.filter((s) => !s.ok).length;
console.log(`\n${sonuclar.length - kalan}/${sonuclar.length} kontrol geçti`);
process.exit(cikis || (kalan ? 1 : 0));
