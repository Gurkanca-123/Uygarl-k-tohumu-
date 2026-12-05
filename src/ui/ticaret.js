// G3: Ticaret penceresi — Pazar Yeri / Liman takası (takasYap) + komşu ticaret teklifleri (rakipTeklifCevapla).
// Çekirdeği yalnız okur (takasOnizleme); durum değişikliği `a.islem(fn, ...)` ile. Seçim (ver, al, miktar) arayüz nesnesinde
// (`a.ticaret`) tutulur, kayda girmez.
import { KAYNAKLAR } from '../data/kaynaklar.js';
import { takasYap, takasKosullari, takasOnizleme } from '../core/komutlar.js';
import { rakipTeklifCevapla } from '../core/rakip.js';
import { KAYNAK, kaynakAcik, depoTavani, calisanBinalar, BINA } from '../core/yardimci.js';
import { h } from './dom.js';

const kAd = (r) => `${KAYNAK[r]?.simge ?? ''} ${KAYNAK[r]?.ad ?? r}`;
const tamSayi = (v) => Math.floor((v || 0) + 1e-6);

// Süresi dolmamış komşu ticaret teklifleri (üst çubuk ⚖ düğmesi de bunu kullanır). Karşılaşılmamış halkın teklifi
// rakipTeklifCevapla'da reddedildiğinden (Komşular sekmesiyle aynı) yalnız keşfedilenler.
export function ticaretTeklifleri(d) {
  return (d?.rakipler || []).filter((r) => r?.kesfedildi && r.niyet?.tur === 'ticaret_teklifi' && r.niyet.bitis > d.tur);
}

// Üst çubuk ⚖ düğmesi görünsün mü: takas açık ya da bekleyen ticaret teklifi var.
export const ticaretGorunur = (d) => !!d && (!!takasKosullari(d) || ticaretTeklifleri(d).length > 0);

// Oranı veren bina adı (en iyi oran; Liman 4 → 3, Pazar Yeri 3 → 2).
function oranKaynagi(d, oran) {
  const b = calisanBinalar(d).find((x) => BINA[x.id].takas && BINA[x.id].takas.ver === oran.ver && BINA[x.id].takas.al === oran.al);
  return b ? BINA[b.id].ad : 'Pazar';
}

// Seçimi geçerli tut: açık kaynaklar arasında, ver ≠ al; ilk açılışta en bol kaynak verilir.
function secimHazirla(a, d, acik) {
  const s = a.ticaret || (a.ticaret = { ver: null, al: null, miktar: 0 });
  if (!acik.includes(s.ver)) s.ver = [...acik].sort((x, y) => (d.kaynaklar[y] || 0) - (d.kaynaklar[x] || 0))[0] ?? null;
  if (!acik.includes(s.al) || s.al === s.ver) {
    // en az dolu (depo oranı) kaynak alınır
    s.al = acik.filter((r) => r !== s.ver).sort((x, y) => (d.kaynaklar[x] || 0) / depoTavani(d, x) - (d.kaynaklar[y] || 0) / depoTavani(d, y))[0] ?? null;
  }
  return s;
}

function kaynakSecici(etiket, acik, d, secili, yasak, kilit, sec, anahtar) {
  return h('div', { class: 'tc-satir' },
    h('span', { class: 'tc-etiket' }, etiket),
    h('div', { class: 'tc-cipler', 'data-tc': anahtar }, acik.map((r) => h('button', {
      class: `tc-cip${r === secili ? ' secili' : ''}`, 'data-kaynak': r, disabled: kilit || r === yasak,
      title: `${KAYNAK[r].ad}: ${tamSayi(d.kaynaklar[r])}`, 'aria-pressed': r === secili ? 'true' : 'false', onclick: () => sec(r),
    }, h('span', { class: 'sim' }, KAYNAK[r].simge), h('span', { class: 'tc-ad' }, KAYNAK[r].ad), h('b', {}, tamSayi(d.kaynaklar[r]))))));
}

function teklifBolumu(a, d) {
  const liste = ticaretTeklifleri(d);
  const kilitli = !!d.olay?.aktif;
  return h('div', { class: 'tehdit-blok tc-teklif' },
    h('h4', {}, '🤝 Komşu teklifleri'),
    liste.length ? liste.map((r) => {
      const n = r.niyet;
      const yeter = !n.iste || (d.kaynaklar[n.iste.kaynak] || 0) >= n.iste.miktar;
      return h('div', { class: 'oge', 'data-teklif': r.id },
        h('div', { class: 'baslik' }, h('b', {}, r.ad), h('span', { class: 'soluk kucuk' }, `${Math.max(0, n.bitis - d.tur)} gün`)),
        h('div', { class: 'kucuk' }, `Verir: ${n.ver ? `${n.ver.miktar} ${kAd(n.ver.kaynak)}` : '—'} · İster: ${n.iste ? `${n.iste.miktar} ${kAd(n.iste.kaynak)}` : '—'}`),
        !yeter ? h('div', { class: 'neden' }, `Yeterli ${KAYNAK[n.iste.kaynak]?.ad ?? n.iste.kaynak} yok.`) : null,
        h('div', { class: 'tc-dugmeler' },
          h('button', { class: 'vurgu', disabled: kilitli || !yeter, onclick: () => a.islem(rakipTeklifCevapla, r.id, true) }, 'Kabul'),
          h('button', { disabled: kilitli, onclick: () => a.islem(rakipTeklifCevapla, r.id, false) }, 'Reddet')));
    }) : h('div', { class: 'soluk kucuk' }, 'Şu an teklif yok.'));
}

// Pencere içeriği (pencereKabuk parametreleri).
export function ticaretPenceresi(a) {
  const d = a.d;
  const acik = KAYNAKLAR.filter((k) => kaynakAcik(d, k.id)).map((k) => k.id);
  const s = secimHazirla(a, d, acik);
  const k = takasKosullari(d);
  const adim = k?.ver || 1;
  // Miktarı geçerli aralıkta tut: en az bir paket, en çok enCok (enCok bir paketten azsa bir paket; hata nedeni gösterilir).
  let p = takasOnizleme(d, s.ver, s.al, s.miktar);
  const hedef = p.enCok >= adim ? Math.min(Math.max(adim, s.miktar - (s.miktar % adim)), p.enCok) : adim;
  if (hedef !== s.miktar) { s.miktar = hedef; p = takasOnizleme(d, s.ver, s.al, s.miktar); }
  const kilit = !!p.kilit;
  const ayarla = (m) => { s.miktar = m; a.yenile(); };
  const govde = [];

  govde.push(h('div', { class: 'tc-ust' },
    k ? h('span', { class: 'tc-oran' }, `${oranKaynagi(d, k)}: `, h('b', {}, `${k.ver} ver → ${k.al} al`)) : h('span', { class: 'soluk' }, 'Takas binası yok'),
    k ? h('span', { class: 'tc-sinir', 'data-tc': 'sinir' }, Number.isFinite(p.turBasinaMax) ? `Bu tur ${p.kalan}/${p.turBasinaMax} birim` : 'Tur sınırı yok') : null));
  if (kilit) govde.push(h('div', { class: 'tc-kilit', 'data-tc': 'kilit' }, `🔒 ${p.kilit}`));

  govde.push(kaynakSecici('Ver', acik, d, s.ver, s.al, kilit, (r) => { s.ver = r; a.yenile(); }, 'ver'));
  govde.push(kaynakSecici('Al', acik, d, s.al, s.ver, kilit, (r) => { s.al = r; a.yenile(); }, 'al'));

  const azalt = !kilit && s.miktar - adim >= adim;
  const artir = !kilit && s.miktar + adim <= p.enCok;
  govde.push(h('div', { class: 'tc-satir tc-miktar' },
    h('span', { class: 'tc-etiket' }, 'Miktar'),
    h('button', { class: 'tc-adim', 'aria-label': 'Azalt', disabled: !azalt, onclick: () => ayarla(s.miktar - adim) }, '−'),
    h('b', { class: 'tc-deger', 'data-tc': 'miktar' }, s.miktar),
    h('button', { class: 'tc-adim', 'aria-label': 'Artır', disabled: !artir, onclick: () => ayarla(s.miktar + adim) }, '+'),
    h('button', { class: 'tc-encok', 'data-tc': 'encok', disabled: kilit || p.enCok < adim || s.miktar === p.enCok, onclick: () => ayarla(p.enCok) },
      `En çok${p.enCok >= adim ? ` (${p.enCok})` : ''}`)));

  if (!kilit && s.ver && s.al) {
    govde.push(h('div', { class: 'tc-onizleme', 'data-tc': 'onizleme' },
      `${s.miktar} ${kAd(s.ver)} → ${p.alinan} ${kAd(s.al)}`));
    if (p.tasan > 0) govde.push(h('div', { class: 'neden', 'data-tc': 'tasan' }, `⚠ Depo dolu: ${p.tasan} ${KAYNAK[s.al].ad} boşa gider.`));
  }
  govde.push(h('button', { class: 'vurgu tam-genislik tc-yap', 'data-tc': 'yap', disabled: kilit || !!p.hata, onclick: () => {
    const m = s.miktar, ver = s.ver, al = s.al;
    const r = a.islem(takasYap, ver, al, m);
    if (!r.hata) a.toast([{ metin: `Takas: ${m} ${kAd(ver)} → ${r.alinan} ${kAd(al)}`, seviye: 'iyi' }]);
  } }, '⚖ Takas yap'));
  if (!kilit && p.hata) govde.push(h('div', { class: 'neden', 'data-tc': 'hata' }, p.hata));

  govde.push(teklifBolumu(a, d));
  return { baslik: 'Ticaret', ikon: '⚖', govde };
}
