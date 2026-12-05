// S8a: görsel gün döngüsü (yalnız ortam; oyun sıra tabanlı, saat dilimi yok). Saf: DOM/three yok, testlenir.
// Döngü kesirleri: 0–0.62 gündüz · 0.62–0.74 akşam · 0.74–0.88 gece · 0.88–1.0 şafak. t = 0 gündüz başı.
export const GUN_PERIYOT = 420; // sn
export const GUN_KESIR = { aksam: 0.62, gece: 0.74, safak: 0.88 };

const ss = (x) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };

// → { aksam: 0..1, gece: 0..1 } (sürekli; sınırlarda sıçrama yok)
export function gunEvresi(t, periyot = GUN_PERIYOT) {
  const p = periyot > 0 ? periyot : GUN_PERIYOT;
  const f = (((t / p) % 1) + 1) % 1;
  const { aksam: A, gece: G, safak: S } = GUN_KESIR;
  if (f < A) return { aksam: 0, gece: 0 };
  if (f < G) { // akşam: ton 0→1 (ortada tepe), sonra kısmen (0.4) söner; gece yumuşak 0→1
    const u = (f - A) / (G - A);
    const aksam = u < 0.5 ? ss(u / 0.5) : 1 - 0.6 * ss((u - 0.5) / 0.5);
    return { aksam, gece: ss(u) };
  }
  if (f < S) { // gece: kalan akşam tonu ilk üçte birde söner
    const v = (f - G) / (S - G);
    return { aksam: 0.4 * (1 - ss(v / 0.3)), gece: 1 };
  }
  const w = (f - S) / (1 - S); // şafak: gece 1→0, hafif akşam (pembe) tonu
  return { aksam: 0.35 * Math.sin(Math.PI * w), gece: 1 - ss(w) };
}

// Pencere/ateş ışığı gücü (sprite uIsik): gece + 0.7·akşam, 0..1 (S9a: akşam 0.45 → 0.7, pencereler daha erken yanar)
export const isikGucu = (e) => Math.min(1, e.gece + 0.7 * e.aksam);

// URL: `?saat=gun|aksam|gece` sabit evre (ekran görüntüsü), `?gece=0` hep gündüz; aksi/geçersiz → null (döngü).
const SABIT = { gun: { aksam: 0, gece: 0 }, aksam: { aksam: 1, gece: 0.35 }, gece: { aksam: 0, gece: 1 } };
export function gunParametresi(arama) {
  try {
    const q = new URLSearchParams(arama ?? globalThis.location?.search ?? '');
    const s = q.get('saat');
    if (s && SABIT[s]) return { ...SABIT[s] };
    if (q.get('gece') === '0') return { ...SABIT.gun };
  } catch { /* döngü */ }
  return null;
}
