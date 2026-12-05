// R09: "Komşular" sekmesi. Durumu yalnız okur; diplomasi komutları `a.islem(fn, ...)` ile çekirdeğe gider.
import { CAGLAR } from '../data/caglar.js';
import { KAYNAK, kaynakAcik } from '../core/yardimci.js';
import {
  rakipTeklifCevapla, rakipHediyeVer, rakipBarisIste, rakipSavasIlan, rakipIttifakTeklif, RAKIP_ITTIFAK_ESIK,
} from '../core/rakip.js';
import { h } from './dom.js';

const CAG_AD = Object.fromEntries(CAGLAR.map((c) => [c.id, c.ad]));
const SANCAK = { rakip_1: '#c0392b', rakip_2: '#7d3c98', rakip_3: '#2e86c1' };
const KISILIK_AD = { baris: 'Barışçı', tuccar: 'Tüccar', saldirgan: 'Saldırgan' };
const DURUM_AD = { baris: 'Barış', gergin: 'Gergin', savas: 'Savaş', ittifak: 'İttifak', harac: 'Haraç veriyorsun' };
const DURUM_RENK = { baris: '#5fa35f', gergin: '#d4a23a', savas: '#c0392b', ittifak: '#2e86c1', harac: '#9b7d5a' };
const HEDIYE_MIKTAR = 5;

const kaynakMetni = (x) => (x ? `${x.miktar} ${KAYNAK[x.kaynak]?.simge ?? ''} ${KAYNAK[x.kaynak]?.ad ?? x.kaynak}` : '');

function gucMetni(r, d) {
  const o = Math.max(1, d.nufus || 0);
  if (r.guc > o * 1.2) return 'Senden güçlü';
  if (r.guc < o * 0.8) return 'Senden zayıf';
  return 'Sana denk';
}

function niyetMetni(r) {
  const n = r.niyet;
  switch (n.tur) {
    case 'ticaret_teklifi': return `🤝 Ticaret teklifi: ${kaynakMetni(n.ver)} verir, ${kaynakMetni(n.iste)} ister.`;
    case 'hediye': return `🎁 Hediye gönderdi: ${kaynakMetni(n.ver)}.`;
    case 'harac_talebi': return `💰 Haraç istiyor: ${kaynakMetni(n.iste)}.`;
    case 'ittifak_teklifi': return '🛡 İttifak teklif ediyor.';
    case 'akin': return '🔥 Akın hazırlığında!';
    case 'savas_ilan': return '⚔ Size savaş ilan etmeye hazırlanıyor!';
    default: return n.tur;
  }
}

// Hediye için oyuncunun en çok bulunan açık kaynağı (eşitlikte ilk sıradaki).
function hediyeKaynagi(d) {
  let en = null;
  for (const [k, m] of Object.entries(d.kaynaklar || {})) {
    if (!KAYNAK[k] || !kaynakAcik(d, k) || m < HEDIYE_MIKTAR) continue;
    if (!en || m > d.kaynaklar[en]) en = k;
  }
  return en;
}

function iliskiCubugu(v) {
  const yuzde = (v + 100) / 2;
  const renk = v < -20 ? '#c0392b' : v < 20 ? '#d4a23a' : '#5fa35f';
  return h('div', { class: 'baslik kucuk' },
    h('span', { class: 'soluk' }, 'İlişki'),
    h('div', { class: 'cubuk', style: 'flex:1;margin:5px 8px' }, h('i', { style: `width:${yuzde}%;background:${renk}` })),
    h('b', {}, v > 0 ? `+${v}` : `${v}`));
}

function rakipKarti(a, r) {
  const d = a.d;
  const niyet = r.niyet && r.niyet.bitis > d.tur ? r.niyet : null;
  const tehdit = niyet && (niyet.tur === 'akin' || niyet.tur === 'savas_ilan');
  const hk = hediyeKaynagi(d);
  const savasta = r.durum === 'savas';
  const ittifakOlur = !savasta && r.durum !== 'ittifak' && r.iliski >= RAKIP_ITTIFAK_ESIK;
  return h('div', { class: 'oge', 'data-rakip': r.id },
    h('div', { class: 'baslik' },
      h('span', {},
        h('span', { style: `display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px;background:${SANCAK[r.id] || '#888'}` }),
        h('b', {}, r.ad)),
      h('span', { class: 'kucuk', style: `color:${DURUM_RENK[r.durum] || 'inherit'}` }, DURUM_AD[r.durum] || r.durum)),
    h('div', { class: 'soluk kucuk' }, `${CAG_AD[r.cag] || r.cag} · ${KISILIK_AD[r.kisilik] || r.kisilik} · nüfus ${r.nufus} · ${gucMetni(r, d)}`),
    iliskiCubugu(r.iliski || 0),
    niyet && h('div', { class: 'neden' }, niyetMetni(r),
      tehdit
        ? h('div', { class: 'soluk kucuk' }, 'Barış isteyin ya da savunmaya hazırlanın.')
        : h('div', { style: 'display:flex;gap:6px;margin-top:4px' },
          h('button', { class: 'vurgu', onclick: () => a.islem(rakipTeklifCevapla, r.id, true) }, 'Kabul'),
          h('button', { onclick: () => a.islem(rakipTeklifCevapla, r.id, false) }, 'Reddet'))),
    h('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;margin-top:6px' },
      h('button', { disabled: !hk, onclick: () => a.islem(rakipHediyeVer, r.id, hk, HEDIYE_MIKTAR) },
        hk ? `🎁 Hediye (${HEDIYE_MIKTAR} ${KAYNAK[hk].simge ?? KAYNAK[hk].ad})` : '🎁 Hediye (kaynak yok)'),
      savasta && h('button', { onclick: () => a.islem(rakipBarisIste, r.id) }, '🏳 Barış iste'),
      !savasta && r.durum !== 'ittifak' && h('button', { disabled: !ittifakOlur, onclick: () => a.islem(rakipIttifakTeklif, r.id) },
        ittifakOlur ? '🛡 İttifak teklif et' : `🛡 İttifak (ilişki ≥ ${RAKIP_ITTIFAK_ESIK})`),
      !savasta && h('button', { onclick: () => a.islem(rakipSavasIlan, r.id) }, '⚔ Savaş ilan et')));
}

export function rakipSekmesi(a) {
  const liste = (a.d.rakipler || []).filter((r) => r && r.kesfedildi);
  // G3: Ticaret penceresi (takas + komşu teklifleri) sekmenin üstünden de açılır.
  const ticaret = h('button', { class: 'tam-genislik vurgu-yumusak', 'data-ticaret': 'komsu', style: 'margin-bottom:6px', onclick: () => a.ticaretAc() }, '⚖ Ticaret');
  if (!liste.length) {
    return h('div', {}, ticaret, h('div', { class: 'oge soluk' }, "Henüz komşu bir halkla karşılaşmadınız. Önder'in Keşfet eylemiyle çevreyi tarayın."));
  }
  return h('div', {}, ticaret, h('h4', {}, `Komşular (${liste.length})`), liste.map((r) => rakipKarti(a, r)));
}
