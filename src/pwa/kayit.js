// Service worker kaydı ve güncelleme akışı (yalnız üretim derlemesi). Ayrıntı: docs/PWA.md.
// - `?sw=0`: kaydetmez ve bu kapsamda var olan kaydı kaldırır (hata ayıklama kaçışı).
// - Bekleyen yeni sürüm → arayüzde kalıcı "Yeni sürüm hazır — Yenile"; tıklanınca oyun kaydedilir,
//   bekleyen sürüme 'GUNCELLE' gider, controllerchange'de sayfa bir kez yenilenir.
// - Açılışta ve sekme görünür olunca registration.update() (eski önbellekte takılmasın).

export function swKapaliMi(adres = globalThis.location?.href || '') {
  try { return new URL(adres).searchParams.get('sw') === '0'; } catch { return false; }
}

export function pwaKur({ oyun, arayuz }) {
  if (!import.meta.env.PROD) return;
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  const sw = navigator.serviceWorker;
  if (swKapaliMi()) {
    sw.getRegistrations?.().then((liste) => liste.forEach((r) => r.unregister())).catch(() => {});
    return;
  }

  let istendi = false, yenilendi = false;
  // İlk kurulumdaki clients.claim de controllerchange doğurur: yalnız kullanıcı "Yenile" dediyse yenile.
  sw.addEventListener('controllerchange', () => {
    if (!istendi || yenilendi) return;
    yenilendi = true;
    location.reload();
  });

  const guncelle = (bekleyen) => {
    istendi = true;
    try { if (oyun.durum) oyun.kaydetSessiz(); } catch { /* kayıt zaten her işlemde yazılıyor */ }
    bekleyen.postMessage('GUNCELLE');
  };

  const kaydet = async () => {
    let kayit;
    try { kayit = await sw.register('./sw.js', { scope: './' }); } catch { return; }
    // Etkin bir sürüm varken bekleyen yeni sürüm = güncelleme (ilk kurulumda bekleyen olmaz).
    const bekleyeniBildir = () => {
      if (kayit.waiting && kayit.active) arayuz.guncellemeBildir(() => guncelle(kayit.waiting));
    };
    bekleyeniBildir();
    kayit.addEventListener('updatefound', () => {
      const yeni = kayit.installing;
      yeni?.addEventListener('statechange', () => { if (yeni.state === 'installed') bekleyeniBildir(); });
    });
    const denetle = () => kayit.update().catch(() => { /* çevrimdışı */ });
    denetle();
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') denetle(); });
  };

  if (document.readyState === 'complete') kaydet();
  else window.addEventListener('load', kaydet, { once: true });
}
