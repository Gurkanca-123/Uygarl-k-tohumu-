// Service worker'ın saf yardımcıları (DOM yok, import yok). Hem testte (node) hem de derlemede sw.js'in
// içine gömülerek kullanılır: tools/pwa/eklenti.js bu dosyanın `export ` sözcüklerini atıp sw.js başına ekler.
// Bu yüzden burada YALNIZ `export const` / `export function` biçimi kullanılır; import yazılmaz.

// Oyunun önbellek adlarının öneki; başka önekli önbelleklere (ör. başka uygulama) asla dokunulmaz.
export const ONBELLEK_ONEK = 'ut-oyun-';

// Kapsam (scope) yolunu '/' ile biter hâle getirir.
function kokYolu(kapsam) {
  const p = new URL(kapsam).pathname;
  return p.endsWith('/') ? p : `${p}/`;
}

// Adres, kapsam altındaki `ilk/` karşılaştırma kopyasına mı ait? (…/<kapsam>/ilk ve altı)
export function ilkYoluMu(url, kapsam) {
  const u = new URL(url), k = new URL(kapsam);
  if (u.origin !== k.origin) return false;
  const kok = kokYolu(kapsam);
  if (!u.pathname.startsWith(kok)) return false;
  const kalan = u.pathname.slice(kok.length);
  return kalan === 'ilk' || kalan.startsWith('ilk/');
}

// İstek tarayıcıya mı bırakılmalı (respondWith çağrılmaz)? GET dışı, başka origin, ilk/ yolu, sw.js'in kendisi.
export function atlanmaliMi({ method, url, kapsam }) {
  if ((method || 'GET').toUpperCase() !== 'GET') return true;
  let u;
  try { u = new URL(url); } catch { return true; }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return true;
  if (u.origin !== new URL(kapsam).origin) return true;
  if (ilkYoluMu(url, kapsam)) return true;
  if (u.pathname.split('/').pop() === 'sw.js') return true;
  return false;
}

// Etkinleşmede silinecek önbellekler: yalnız oyunun önekini taşıyan ve güncel olmayanlar.
export function silinecekOnbellekler(adlar, guncel) {
  return adlar.filter((a) => a.startsWith(ONBELLEK_ONEK) && a !== guncel);
}

// Başarılı, aynı-origin, tam (206 değil) yanıt mı? Yalnız bunlar önbelleğe eklenir.
export function onbellegeUygunMu(yanit) {
  return !!yanit && yanit.status === 200 && (yanit.type === 'basic' || yanit.type === 'default');
}
