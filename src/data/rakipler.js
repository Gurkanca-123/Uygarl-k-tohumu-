// Rakip uygarlıklar (R07a): sabit tablolar + deterministik başlangıç durumu. Saf; DOM/Three.js bilmez.
// Yerleşim kendi alt-tohumuyla (`rakip:<tohum>`) çekilir; oyuncunun `d.rng` dizisine dokunulmaz.
import { rngBaslat, rngSonraki } from '../core/rng.js';
import { KAROLAR } from './karolar.js';
import { karoAt, merkezNokta } from '../world/harita.js';

export const RAKIP_SAYI = 3;

// Çağa uygun Türkçe adlar (çağ kimliği → ad dizisi).
export const RAKIP_ADLARI = {
  gocebe: ['Bozkurt Obası', 'Kartal Boyu', 'Ak Geyik Obası', 'Kızıl Tay Boyu', 'Yağız At Obası'],
  tasdevri: ['Çakmaktaşı Köyü', 'Mağara Kavmi', 'Taş Ocağı Halkı', 'Yamaç Köyü', 'Dikilitaş Kavmi'],
  bronz: ['Tunç Beyliği', 'Kerpiç Kent', 'Bakır Vadisi', 'Kızılırmak Beyliği', 'Höyük Kenti'],
  antik: ['Mermer Site', 'Liman Kenti', 'Zeytin Diyarı', 'Sütunlu Kent', 'Akropol Halkı'],
  ortacag: ['Kale Beyliği', 'Sur Diyarı', 'Kervan Şehri', 'Hisar Beyliği', 'Burç Kenti'],
};

export const RAKIP_KISILIKLERI = {
  baris: { buyume: 0.8, ticaret: 1.2, saldiri: 0.6 },
  tuccar: { buyume: 1, ticaret: 1.4, saldiri: 0.8 },
  saldirgan: { buyume: 1.2, ticaret: 0.7, saldiri: 1.3 },
};

export const RAKIP_DURUMLARI = ['baris', 'gergin', 'savas', 'ittifak', 'harac'];
export const RAKIP_NIYET_TURLERI = ['ticaret_teklifi', 'hediye', 'harac_talebi', 'akin', 'savas_ilan', 'ittifak_teklifi'];
export const RAKIP_IDLERI = Array.from({ length: RAKIP_SAYI }, (_, i) => `rakip_${i + 1}`);
export const RAKIP_ILISKI_SINIR = 100; // iliski ∈ [-100, 100]

const RAKIP_MIN_MERKEZ = 12; // oyuncu merkezine en az uzaklık (karo)
const RAKIP_MIN_ARA = 8; // rakipler arası en az uzaklık (karo, olanaklıysa)
const RAKIP_DENEME = 400;
const GECILIR = Object.fromEntries(KAROLAR.map((k) => [k.id, k.gecilir]));

// Dönüş: { rakipler, rng }. `merkez` verilmezse haritanın ortası (yeniOyun'daki ilk merkez binasının ortası).
export function rakipBaslangic(tohum, harita, cag, merkez = merkezNokta({ harita, binalar: [] })) {
  let rng = rngBaslat('rakip:' + tohum);
  const cek = () => { const r = rngSonraki(rng); rng = r.rng; return r.deger; };
  const n = harita.boyut;
  const h = { harita };
  const kenar = 2; // toprak yarıçapı kadar kenar payı
  const uygun = (x, y) => GECILIR[karoAt(h, x, y)] === true
    && Math.hypot(x + 0.5 - merkez.x, y + 0.5 - merkez.y) >= RAKIP_MIN_MERKEZ;
  const merkezler = [];
  for (let i = 0; i < RAKIP_SAYI; i++) {
    let secim = null;
    let yedek = null; // aralık şartı sağlanamazsa en uzak aday
    let yedekAra = -1;
    for (let k = 0; k < RAKIP_DENEME && !secim; k++) {
      const x = kenar + Math.floor(cek() * (n - 2 * kenar));
      const y = kenar + Math.floor(cek() * (n - 2 * kenar));
      if (!uygun(x, y)) continue;
      const ara = merkezler.reduce((m, p) => Math.min(m, Math.hypot(p.x - x, p.y - y)), Infinity);
      if (ara >= RAKIP_MIN_ARA) secim = { x, y };
      else if (ara > yedekAra) { yedek = { x, y }; yedekAra = ara; }
    }
    merkezler.push(secim || yedek || { x: kenar + i, y: kenar });
  }
  const adlar = [...(RAKIP_ADLARI[cag] || RAKIP_ADLARI.gocebe)];
  const kisilikler = Object.keys(RAKIP_KISILIKLERI);
  const rakipler = merkezler.map((m, i) => {
    const ad = adlar.splice(Math.floor(cek() * adlar.length), 1)[0];
    const kisilik = kisilikler[Math.floor(cek() * kisilikler.length)];
    return {
      id: RAKIP_IDLERI[i], ad, kisilik, cag, merkez: m, toprak: 2,
      nufus: 8, guc: 1, iliski: 0, durum: 'baris', niyet: null, kesfedildi: false,
    };
  });
  return { rakipler, rng };
}
