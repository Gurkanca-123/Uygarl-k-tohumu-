// R07b: rakip uygarlıkların deterministik yapay zekâ tur adımı. Saf; DOM/Three.js bilmez, girdiyi değiştirmez.
// Yalnız `d.rakipRng` tüketir (d.rng ve d.tehdit.rng'ye dokunmaz). Oyuncu kaynaklarını ve tehdidi değiştirmez;
// niyetler yalnız kaydedilir (çözümü sonraki görevde). Tablolar src/data/rakipler.js.
import { kopya, bildir } from './yardimci.js';
import { rngSonraki } from './rng.js';
import { CAGLAR } from '../data/caglar.js';
import { MEVSIM_TUR, VARSAYILAN_ZORLUK } from '../data/denge.js';
import {
  RAKIP_KISILIKLERI, RAKIP_ZORLUK, RAKIP_NUFUS_ARALIK, RAKIP_NUFUS_TAVAN, RAKIP_TOPRAK_TAVAN, RAKIP_TOPRAK_NUFUS,
  RAKIP_CAG_ARALIK, RAKIP_CAG_GUC, RAKIP_NIYET_SURE, RAKIP_ILISKI_KAYMA, RAKIP_NIYETLER, RAKIP_TAKAS,
  RAKIP_ILISKI_SINIR,
} from '../data/rakipler.js';

const CAG_SIRA = Object.fromEntries(CAGLAR.map((c) => [c.id, c.sira]));
const SIRA_CAG = Object.fromEntries(CAGLAR.map((c) => [c.sira, c]));
const SON_SIRA = Math.max(...CAGLAR.map((c) => c.sira));
const EPS = 1e-9;

export const iliskiKirp = (v) => Math.max(-RAKIP_ILISKI_SINIR, Math.min(RAKIP_ILISKI_SINIR, Math.round(v)));
export const rakipGuc = (nufus, cagSira) => Math.round(nufus * (1 + cagSira * RAKIP_CAG_GUC));

// m. büyüme anındaki artış: floor(k·m) − floor(k·(m−1)) → kesirli hız ek durum tutmadan deterministik birikir.
function nufusArtis(k, m) {
  return Math.floor(k * m + EPS) - Math.floor(k * (m - 1) + EPS);
}

function niyetUygun(n, r, d) {
  if (n.iliskiMin !== undefined && r.iliski < n.iliskiMin) return false;
  if (n.iliskiMax !== undefined && r.iliski > n.iliskiMax) return false;
  if (n.kisilik && !n.kisilik.includes(r.kisilik)) return false;
  if (n.gucOran !== undefined && r.guc < n.gucOran * Math.max(1, d.nufus || 0)) return false;
  return true;
}

function niyetMiktar(tur, r, kisilik) {
  const sira = CAG_SIRA[r.cag] ?? 0;
  const miktar = Math.max(1, Math.round((RAKIP_TAKAS.taban + sira * RAKIP_TAKAS.adim) * kisilik.ticaret));
  if (tur === 'ticaret_teklifi') {
    return { ver: { kaynak: RAKIP_TAKAS.ver[sira], miktar }, iste: { kaynak: RAKIP_TAKAS.iste[sira], miktar } };
  }
  if (tur === 'hediye') return { ver: { kaynak: RAKIP_TAKAS.ver[sira], miktar: Math.max(1, Math.round(miktar / 2)) } };
  if (tur === 'harac_talebi') return { iste: { kaynak: RAKIP_TAKAS.iste[sira], miktar } };
  return {};
}

export function adimRakip(durum, bildirimler = []) {
  if (!Array.isArray(durum.rakipler) || durum.rakipler.length === 0) return durum;
  const d = kopya(durum);
  const tur = d.tur;
  const zorluk = RAKIP_ZORLUK[d.zorluk] || RAKIP_ZORLUK[VARSAYILAN_ZORLUK];
  const oyuncuSira = CAG_SIRA[d.cag] ?? 0;
  const cagTavan = Math.max(0, Math.min(SON_SIRA, oyuncuSira + zorluk.cagFark));
  const mevsim = tur > 0 && tur % MEVSIM_TUR === 0;
  let rng = d.rakipRng;
  const cek = () => { const r = rngSonraki(rng); rng = r.rng; return r.deger; };

  d.rakipler = d.rakipler.map((onceki) => {
    const r = { ...onceki, merkez: { ...onceki.merkez } };
    const kisilik = RAKIP_KISILIKLERI[r.kisilik] || RAKIP_KISILIKLERI.baris;

    // Nüfus: her RAKIP_NUFUS_ARALIK turda, kişilik × zorluk hızında, tavan 100.
    if (tur > 0 && tur % RAKIP_NUFUS_ARALIK === 0) {
      const artis = nufusArtis(kisilik.buyume * zorluk.buyume, tur / RAKIP_NUFUS_ARALIK);
      r.nufus = Math.min(RAKIP_NUFUS_TAVAN, r.nufus + artis);
    }

    // Çağ: en erken her RAKIP_CAG_ARALIK turda bir, zorluğa göre oyuncu çağına bağlı tavana kadar, tek adım.
    const sira = CAG_SIRA[r.cag] ?? 0;
    if (tur > 0 && tur % RAKIP_CAG_ARALIK === 0 && sira < cagTavan) {
      const yeni = SIRA_CAG[sira + 1];
      r.cag = yeni.id;
      bildir(bildirimler, 'rakip_cag', `${r.ad} çağ atladı: ${yeni.ad}.`, 'uyari', { rakip: r.id, cag: yeni.id });
    }
    r.guc = rakipGuc(r.nufus, CAG_SIRA[r.cag] ?? 0);

    if (!mevsim) return r;

    // Toprak: mevsimde en çok +1, nüfusa bağlı hedef, tavan 12.
    const hedef = Math.min(RAKIP_TOPRAK_TAVAN, 2 + Math.floor(r.nufus / RAKIP_TOPRAK_NUFUS));
    if (r.toprak < hedef) r.toprak += 1;

    // İlişki kayması (kırpılır).
    r.iliski = iliskiKirp((r.iliski || 0) + (RAKIP_ILISKI_KAYMA[r.kisilik] || 0));

    // Süresi dolan niyet düşer; bekleyen niyet varsa yenisi seçilmez (rng de çekilmez).
    if (r.niyet && !(r.niyet.bitis > tur)) r.niyet = null;
    if (r.niyet) return r;

    const u = cek(); // rakip başına mevsimde tek çekim
    for (const n of RAKIP_NIYETLER) {
      if (!niyetUygun(n, r, d)) continue;
      if (u < n.sans * (kisilik[n.carpan] ?? 1)) {
        r.niyet = { tur: n.tur, dogus: tur, bitis: tur + RAKIP_NIYET_SURE, ver: null, iste: null, ...niyetMiktar(n.tur, r, kisilik) };
        r.iliski = iliskiKirp(r.iliski + n.iliski);
        bildir(bildirimler, 'rakip_niyet_' + n.tur, n.metin.replace('AD', r.ad), n.seviye, { rakip: r.id, niyet: n.tur });
      }
      break; // öncelik tablosunda yalnız ilk uygun girdi denenir
    }
    return r;
  });
  d.rakipRng = rng;
  return d;
}
