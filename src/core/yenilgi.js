// R12b yenilgi denetimi (tur adımı 'z', en son). Saf; DOM/Three.js bilmez. Yalnız ZORLUK[d.zorluk].yenilgi açıkken
// çalışır (Kolay'da hiçbir şey yapmaz). Uyarılı: koşul her tur 'yenilgi_uyari' bildirir; sayaç dolunca 'yenilgi'.
import {
  ZORLUK, VARSAYILAN_ZORLUK, YENILGI_NUFUS, YENILGI_NUFUS_TUR, YENILGI_HUZUR, YENILGI_HUZUR_TUR, YENILGI_ARDISIK,
} from '../data/denge.js';
import { bildir } from './yardimci.js';

export const yenilgiVarsayilan = () => ({ nufusSayac: 0, huzurSayac: 0, bitti: false, neden: null, tur: null });
export const yenilgiAcik = (d) => !!(ZORLUK[d.zorluk] || ZORLUK[VARSAYILAN_ZORLUK]).yenilgi;
// Düşüş eşiği: zorluğun `yenilgiArdisik`'i (alan yoksa YENILGI_ARDISIK).
export const yenilgiArdisik = (d) => (ZORLUK[d.zorluk] || ZORLUK[VARSAYILAN_ZORLUK]).yenilgiArdisik ?? YENILGI_ARDISIK;
export const YENILGI_METNI = { nufus: 'Halk dağıldı', isyan: 'Halk ayaklandı', dusus: 'Şehir düşman eline geçti' };

export function adimYenilgi(durum, bildirimler = []) {
  if (!yenilgiAcik(durum) || durum.yenilgi?.bitti) return durum;
  const y = { ...yenilgiVarsayilan(), ...(durum.yenilgi || {}) };
  const uyari = (metin, ek) => bildir(bildirimler, 'yenilgi_uyari', metin, 'uyari', ek);
  let neden = null;

  if (durum.nufus <= 0) neden = 'nufus';
  if (durum.nufus <= YENILGI_NUFUS) {
    y.nufusSayac += 1;
    const kalan = YENILGI_NUFUS_TUR - y.nufusSayac;
    if (kalan <= 0) neden = neden || 'nufus';
    else if (!neden) uyari(`Şehir dağılmanın eşiğinde: ${kalan} gün kaldı`, { neden: 'nufus', kalan });
  } else y.nufusSayac = 0;

  if (durum.huzur <= YENILGI_HUZUR) {
    y.huzurSayac += 1;
    const kalan = YENILGI_HUZUR_TUR - y.huzurSayac;
    if (kalan <= 0) neden = neden || 'isyan';
    else if (!neden) uyari(`Halk ayaklanmanın eşiğinde: ${kalan} gün kaldı`, { neden: 'isyan', kalan });
  } else y.huzurSayac = 0;

  const ardisik = durum.tehdit?.artArdaYenilgi || 0;
  const esik = yenilgiArdisik(durum);
  if (ardisik >= esik) neden = neden || 'dusus';
  else if (ardisik === esik - 1 && !neden) uyari('Bir yenilgi daha şehri düşürür', { neden: 'dusus', kalan: 1 });

  if (neden) {
    Object.assign(y, { bitti: true, neden, tur: durum.tur });
    bildir(bildirimler, 'yenilgi', `Şehir düştü: ${YENILGI_METNI[neden]}.`, 'uyari', { neden });
  }
  return { ...durum, yenilgi: y };
}
