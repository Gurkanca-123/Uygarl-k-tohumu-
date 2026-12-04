// Çağ atmosferi (R02): oyun çağı kimliğine göre arka plan, sis, güneş, gök/yer dolgusu ve arazi çarpanları.
// Saf veri — three/DOM import etmez. Renkler hex, sunAngle derece (güneş yüksekliği), fogNear/fogFar sis uzaklığı,
// grassTon/grassTonK: çim rengi bu tona bu oranda yaklaşır (bozkır sarısı, kurak Mezopotamya, gür Avrupa yeşili);
// grass/soil RGB çarpanı (mevsim tonundan ÖNCE kanonik renge). saturation/warmth/contrast yalnız amaçlanan renk
// derecelendirmesini belgeler: bunlara karşılık gelen uniform/son işlem YOK (eklenmez); renkler doğrudan palete işlenir.
// (Genel sıcak derecelendirme çağdan bağımsızdır: stil.js uSicak. S7b: serin çağların güneş/gök rengi ılımlı ısıtıldı.)
export const CAG_ATMOSFER = {
  gocebe:  { background:0x9b7448, fog:0xc5a477, fogNear:82, fogFar:145, sun:0xffcf86, sunIntensity:2.6, sunAngle:38, hemiSky:0xe8bc7a, hemiGround:0x80603b, hemiIntensity:1.02, grass:0.94, soil:1.12, saturation:1.06, warmth:1.10, contrast:1.02, grassTon:0xa8954e, grassTonK:0.38 },
  tasdevri:{ background:0x718b82, fog:0xa8bbb0, fogNear:70, fogFar:132, sun:0xeeead6, sunIntensity:2.1, sunAngle:48, hemiSky:0xd5e2d8, hemiGround:0x596653, hemiIntensity:1.18, grass:0.98, soil:0.94, saturation:0.96, warmth:0.94, contrast:0.96, grassTon:0x4f7d5c, grassTonK:0.18 },
  bronz:   { background:0xa97950, fog:0xc9a078, fogNear:90, fogFar:158, sun:0xffd08a, sunIntensity:2.75, sunAngle:58, hemiSky:0xe8c99c, hemiGround:0x79513a, hemiIntensity:0.92, grass:0.82, soil:1.20, saturation:1.04, warmth:1.12, contrast:1.08, grassTon:0xb59a5a, grassTonK:0.48 },
  antik:   { background:0x85b7df, fog:0xb9d4e5, fogNear:125, fogFar:210, sun:0xffe8c6, sunIntensity:2.65, sunAngle:68, hemiSky:0xdfedf8, hemiGround:0x8a8068, hemiIntensity:1.08, grass:1.06, soil:1.00, saturation:1.14, warmth:1.00, contrast:1.04, grassTon:0x8fae4a, grassTonK:0.22 },
  ortacag: { background:0x667786, fog:0x899aa5, fogNear:74, fogFar:140, sun:0xdfe0dc, sunIntensity:1.75, sunAngle:42, hemiSky:0xcad3da, hemiGround:0x465447, hemiIntensity:1.25, grass:1.10, soil:0.90, saturation:0.94, warmth:0.90, contrast:0.98, grassTon:0x2f6b2c, grassTonK:0.28 },
};

export const atmosferAl = (cag) => CAG_ATMOSFER[cag] || CAG_ATMOSFER.ortacag;

// Mevsim × çağ harmanı (sahne.atmosferUygula ve StilBD aynı değerleri kullanır):
// renk: mevsim rengi çağ rengine bu oranda yaklaşır; arka: arka plan/sis rengine mevsim katkısı (küçük);
// siddet: şiddet = mevsim şiddeti × (1 + siddet × (çağ / referans − 1)); referanslar mevsim ortalamalarına yakın.
export const ATMOSFER_KARISIM = { renk: 0.5, arka: 0.2, siddet: 0.7, gunesRef: 2.5, hemiRef: 1.05 };

export const siddetHarmanla = (mevsimSiddet, cagSiddet, ref, pay = ATMOSFER_KARISIM.siddet) =>
  mevsimSiddet * (1 + pay * (cagSiddet / ref - 1));
