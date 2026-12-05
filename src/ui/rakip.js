// R09: "Komşular" sekmesi. Durumu yalnız okur; diplomasi komutları `a.islem(fn, ...)` ile çekirdeğe gider.
import { CAGLAR } from '../data/caglar.js';
import { KAYNAK, kaynakAcik } from '../core/yardimci.js';
import {
  rakipTeklifCevapla, rakipHediyeVer, rakipBarisIste, rakipSavasIlan, rakipIttifakTeklif, RAKIP_ITTIFAK_ESIK,
} from '../core/rakip.js';
import { seferOnizleme, seferDuzenle } from '../core/sefer.js';
import { h } from './dom.js';

const CAG_AD = Object.fromEntries(CAGLAR.map((c) => [c.id, c.ad]));
const SANCAK = { rakip_1: '#c0392b', rakip_2: '#7d3c98', rakip_3: '#2e86c1' };
const KISILIK_AD = { baris: 'Barışçı', tuccar: 'Tüccar', saldirgan: 'Saldırgan' };
const DURUM_AD = { baris: 'Barış', gergin: 'Gergin', savas: 'Savaş', ittifak: 'İttifak', harac: 'Haraç veriyorsun', haracli: 'Haraç ödüyor' };
const DURUM_RENK = { baris: '#5fa35f', gergin: '#d4a23a', savas: '#c0392b', ittifak: '#2e86c1', harac: '#9b7d5a', haracli: '#c9a227' };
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

// G5: sefer bölümü. Arayüz durumu: a.seferAcik = önizlemesi açık rakip id, a.seferOnay = ittifak onayı bekleyen rakip id.
const ganimetMetni = (g) => Object.entries(g).filter(([, m]) => m > 0)
  .map(([k, m]) => `${m} ${KAYNAK[k]?.simge ?? ''} ${KAYNAK[k]?.ad ?? k}`).join(', ') || '—';

function seferKapat(a) { a.seferAcik = null; a.seferOnay = null; a.yenile(); }

function seferGonder(a, r, o) {
  if (o.ittifakBozulur && a.seferOnay !== r.id) { a.seferOnay = r.id; a.yenile(); return; }
  const sonuc = a.islem(seferDuzenle, r.id, { ittifakBoz: o.ittifakBozulur });
  if (!sonuc?.hata) { a.seferAcik = null; a.seferOnay = null; a.yenile(); }
}

function seferBolumu(a, r) {
  const d = a.d;
  if (d.sefer?.rakipId === r.id) {
    const kalan = Math.max(0, d.sefer.donus - d.tur);
    return h('div', { class: 'sefer-yolda kucuk', 'data-sefer-yolda': r.id }, `⚔ Sefer yolda — dönüş ${kalan} gün`);
  }
  const o = seferOnizleme(d, r.id);
  const acik = a.seferAcik === r.id && o.olur;
  const dugme = h('button', { class: 'sefer-dugme', 'data-sefer': r.id, disabled: !o.olur || acik,
    onclick: () => { a.seferAcik = r.id; a.seferOnay = null; a.yenile(); } }, '⚔ Sefer düzenle');
  if (!o.olur) return h('div', { class: 'sefer' }, dugme, h('div', { class: 'sefer-kilit kucuk soluk' }, o.neden));
  if (!acik) return h('div', { class: 'sefer' }, dugme);
  const onay = o.ittifakBozulur && a.seferOnay === r.id;
  return h('div', { class: 'sefer' },
    h('div', { class: 'sefer-onizleme', 'data-sefer-onizleme': r.id },
      h('div', {}, `Saldırı gücün ${Math.round(o.saldiri)} · Rakip savunması ${Math.round(o.savunma)}`),
      h('div', {}, h('b', {}, `Kazanma şansı %${Math.round(o.sans * 100)}`)),
      h('div', { class: 'kucuk' }, `Olası ganimet: ${ganimetMetni(o.ganimet)}`),
      h('div', { class: 'kucuk' }, `Olası kayıp: kazanırsan 0–${o.kayipKazanirsa[1]}, kaybedersen ${o.kayipKaybedersen} asker`),
      h('div', { class: 'kucuk soluk' }, `${o.sure} gün sürer; askerler bu sürede köyü savunmaz.`),
      o.ittifakBozulur && !onay && h('div', { class: 'neden' }, `${r.ad} ile ittifakınız bozulacak.`),
      h('div', { class: 'sefer-dugmeler' },
        onay
          ? h('button', { class: 'vurgu', 'data-sefer-onay': r.id, onclick: () => seferGonder(a, r, o) }, 'İttifak bozulacak — emin misin?')
          : h('button', { class: 'vurgu', 'data-sefer-gonder': r.id, onclick: () => seferGonder(a, r, o) }, '⚔ Gönder'),
        h('button', { 'data-sefer-vazgec': r.id, onclick: () => seferKapat(a) }, 'Vazgeç'))));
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
    r.durum === 'haracli' && h('div', { class: 'harac-rozet kucuk', 'data-haracli': r.id }, '💰 Haraç ödüyor'),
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
      !savasta && h('button', { onclick: () => a.islem(rakipSavasIlan, r.id) }, '⚔ Savaş ilan et')),
    seferBolumu(a, r));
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
