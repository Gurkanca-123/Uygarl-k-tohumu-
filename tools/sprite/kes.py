# Bina sprite kesici: kenara bağlı koyu panel -> şeffaf, renk arındırma, 3x LANCZOS + hafif keskinleştirme, kaide alt kenarında yumuşak solma.
import os, sys
from PIL import Image, ImageFilter
import numpy as np
from scipy import ndimage as nd
REF = os.environ.get('REF', '/workspace/projects/uygarlik-tohumu/docs/referans')
A = Image.open(f'{REF}/cag-yapi-seti.png').convert('RGB')
B = Image.open(f'{REF}/cag-yapi-seti-genis.png').convert('RGB')
S = 1672 / 819
# id: (kaynak, x0, x1, y0, y1 [gösterim koord. 819 gen.], esik(t0,t1), tutma oranı)
H = {
 'kulube':            ('A', 186, 294, 6, 71.5, (18, 42), 0.02),
 'tas_ocagi':         ('A', 378, 482, 6, 71.5, (18, 42), 0.02),
 'ocak_meydani':      ('A', 722, 793, 14, 71.5, (34, 70), 0.999),
 'oduncu_kampi':      ('A', 290, 378, 4, 71.5, (18, 42), 0.05),
 'avci_kulubesi':     ('A', 494, 584, 4, 71.5, (18, 42), 0.05),
 'toplayici_barinagi':('A', 612, 708, 4, 71.5, (18, 42), 0.05),
 'tahil_bahcesi':     ('A', 298, 394, 96, 156, (18, 42), 0.05),
 'agil':              ('A', 404, 494, 96, 156, (18, 42), 0.05),
 'kamp_atesi':        ('B', 460, 520, 30, 76.5, (30, 62), 0.3),
 'cadir':             ('B', 161, 220, 30, 76.5, (18, 42), 0.3),
 'erzak_cukuru':      ('B', 520, 580, 30, 76.5, (18, 42), 0.05),
 'balikci_siginagi':  ('B', 580, 640, 30, 76.5, (18, 42), 0.05),
 'kurutma_rafi':      ('B', 640, 700, 30, 76.5, (18, 42), 0.05),
 'sifaci_cadiri':     ('B', 700, 760, 30, 76.5, (18, 42), 0.05),
 'gozcu_diregi':      ('B', 760, 818, 30, 76.5, (18, 42), 0.05),
 # Bronz (Tunç satırı; demirci ve maden ocağı Demir satırından)
 'eritme_firini':     ('A', 508, 612, 97, 154, (18, 42), 0.05),
 'ambar':             ('A', 624, 720, 97, 154, (18, 42), 0.05),
 'muhafiz_kulesi':    ('A', 728, 796, 95, 154, (18, 42), 0.05),
 'sulanan_tarla':     ('A', 298, 394, 96, 156, (18, 42), 0.05),
 'demirci':           ('A', 304, 408, 186, 245, (18, 42), 0.05),
 'kuyu':              ('B', 537, 573, 103, 148, (18, 42), 0.05),
 'kil_ocagi':         ('B', 640, 700, 103, 150, (18, 42), 0.05),
 'maden_ocagi':       ('B', 700, 760, 176, 219, (18, 42), 0.05),
 # Antik (A Demir satırı: Taş Ev, Kışla; B Orta Çağ: Hamam; B Rönesans: Kütüphane, Banka→Darphane)
 'tas_ev':            ('A', 212, 296, 181, 244, (18, 42), 0.05),
 'kisla':             ('A', 518, 640, 180, 244, (18, 42), 0.05),
 'hamam':             ('B', 624, 684, 251, 292, (18, 42), 0.05),
 'kutuphane':         ('B', 478, 546, 323, 366, (18, 42), 0.05),
 'darphane':          ('B', 541, 592, 323, 366, (18, 42), 0.2),
 # Orta Çağ (A 4. satır: Şehir Evi, Değirmen, Han; B Orta Çağ: Lonca, Hastalık Evi→Darüşşifa, Kale)
 'yari_ahsap_ev':     ('A', 204, 310, 271, 334, (18, 42), 0.05),
 'degirmen':          ('A', 418, 494, 271, 334, (18, 42), 0.05),
 'han':               ('A', 614, 722, 271, 334, (18, 42), 0.05),
 'lonca_binasi':      ('B', 519, 572, 249, 292, (18, 42), 0.05),
 'darussifa':         ('B', 573, 624, 249, 292, (18, 42), 0.05),
 'kale':              ('B', 750, 815, 249, 292, (18, 42), 0.05),
}
# Üretilen (GenerateImage, docs/referans/uretilen/<id>.jpg; 1024 px, düz koyu arka plan): tüm kare, küçültülür
for _n in ['sifaci_cadiri', 'magara_resmi', 'totem', 'alet_yapimcisi', 'kerpic_ev', 'koy_meydani', 'pazar_yeri', 'mabet',
           'agora', 'mermer_ocagi', 'bag_bahce', 'liman', 'su_kemeri', 'tiyatro',
           'sulanan_tarla', 'demirci', 'sehir_meydani', 'ciftlik', 'dokuma_atolyesi', 'manastir', 'katedral',
           'kisla', 'lonca_binasi']:   # S9: tiyatro/katedral/sehir_meydani yeniden üretildi (eskiler <id>_s4.jpg), kisla/lonca katalog kesiminden üretilene geçti   # S4: tahil_bahcesi / eritme_firini ile aynı çizimden ayrıldı
  H[_n] = ('G:' + _n, 0, 1024, 0, 1024, (18, 42), 0.05)
# çim kaidesi silme kapsamı (üretilenler): 'tam' = tüm görüntüde yeşil zemin saydam (ilk 8); 'alt' = kesilenler gibi yalnız alt bant; 'yok'
CIM = {'agora': 'alt', 'mermer_ocagi': 'alt', 'su_kemeri': 'alt', 'tiyatro': 'alt', 'bag_bahce': 'yok', 'liman': 'yok', 'sulanan_tarla': 'yok', 'demirci': 'yok',
       'sehir_meydani': 'alt', 'ciftlik': 'alt', 'dokuma_atolyesi': 'alt', 'manastir': 'alt', 'katedral': 'alt', 'kisla': 'alt', 'lonca_binasi': 'alt'}
# üretilen görsel önce katalog çözünürlüğüne indirilir (1024 -> G_PX), sonra kesilenler gibi 3x büyütülür:
# aynı yumuşaklık/fırça izi → kesilen sprite'larla ton ve detay farkı azalır
G_PX = int(os.environ.get('G_PX', 205))
OLCEK = {'A': 3, 'B': 4, 'G': 3}
TON0 = float(os.environ.get('TON0', 54))   # bu tondan (derece) yeşile doğru = çim   # genis katalogda bina küçük: daha çok büyüt
def kes(n, k, x0, x1, y0, y1, esik, tut):
  if k.startswith('G:'):
    gi = Image.open(f'{REF}/uretilen/{k[2:]}.jpg').convert('RGB').crop((x0, y0, x1, y1))
    gi = gi.resize((G_PX, round(G_PX * gi.height / gi.width)), Image.LANCZOS)
    c = np.asarray(gi).astype(np.float32); k = 'G'
  else:
    im = A if k == 'A' else B
    c = np.asarray(im.crop((int(x0*S), int(y0*S), int(x1*S), int(y1*S)))).astype(np.float32)
  h, w, _ = c.shape
  # arka plan: kenar şeritlerindeki koyu piksellerin satır bazlı medyanı (komşu bina kırıntıları dışarıda), dikeyde yumuşatılmış
  kenarlar = np.concatenate([c[:, :4], c[:, -4:]], 1)
  lum = kenarlar.mean(2)
  genel = np.median(kenarlar[lum < 70].reshape(-1, 3), 0) if (lum < 70).any() else np.array([25, 32, 36.])
  satir = np.array([np.median(r[l < 70], 0) if (l < 70).sum() >= 3 else genel for r, l in zip(kenarlar, lum)])
  satir = nd.gaussian_filter1d(satir, 6, axis=0)
  bg = np.broadcast_to(satir[:, None, :], c.shape)
  d = np.sqrt(((c - bg) ** 2).sum(2))
  a = np.clip((d - esik[0]) / (esik[1] - esik[0]), 0, 1)
  lab, _ = nd.label(a < 0.5)
  kenar = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
  alpha = np.where(np.isin(lab, list(kenar)), a, 1.0)
  # kapalı boşluklar (ör. asılı deriler arası): arka plana çok yakın ve yeterince büyükse onlar da şeffaf
  lab3, k3 = nd.label(a < 0.12)
  if k3:
    boy3 = nd.sum(np.ones_like(a), lab3, range(1, k3 + 1))
    bos = np.isin(lab3, [i + 1 for i, b in enumerate(boy3) if b >= 120])
    alpha = np.where(bos, a, alpha)
  on = alpha > 0.5
  lab2, kk = nd.label(on)
  if kk > 1:
    boy = nd.sum(on, lab2, range(1, kk + 1))
    keep = np.isin(lab2, [i + 1 for i, b in enumerate(boy) if b >= boy.max() * tut])
    alpha = alpha * nd.binary_dilation(keep, iterations=2)
  alpha = nd.gaussian_filter(alpha, 0.6)
  aa = np.clip(alpha, 1e-3, 1)[..., None]
  col = np.clip((c - (1 - aa) * bg) / aa, 0, 255)
  col = np.where(alpha[..., None] > 0.02, col, 0)
  o = Image.fromarray(np.dstack([col, alpha * 255]).astype(np.uint8), 'RGBA')
  bb = o.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox(); o = o.crop(bb)
  f = OLCEK[k]
  rgb = o.convert('RGB').resize((round(o.width * f), round(o.height * f)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=2.2, percent=70, threshold=2))
  al = np.asarray(o.getchannel('A').resize(rgb.size, Image.LANCZOS)).astype(np.float32) / 255
  # kaide solması: alt %40'ta siluet kenarına uzaklıkla alfa yumuşar (zemine karışır)
  ic = nd.distance_transform_edt(al > 0.5)
  H_ = al.shape[0]; yy = np.arange(H_)[:, None] / H_
  bant = np.clip((yy - 0.6) / 0.25, 0, 1)
  sol = np.clip(ic / (6 * max(f, 3)), 0, 1)
  al = al * (1 - bant * (1 - sol))
  # çim kaidesi: alt bantta yeşil (çim) pikseller saydamlaşır → bina oyunun kendi zeminine (toprak/çim) oturur
  rr = np.asarray(rgb).astype(np.float32)
  mx = rr.max(2); mn = rr.min(2); r_, g_, b_ = rr[..., 0], rr[..., 1], rr[..., 2]
  doy = (mx - mn) / np.maximum(mx, 1)
  ton = np.where(mx == r_, 60 * (g_ - b_) / np.maximum(mx - mn, 1), np.where(mx == g_, 120 + 60 * (b_ - r_) / np.maximum(mx - mn, 1), 0))
  yesil = np.clip((ton - (TON0 - 7 if k == 'G' else TON0)) / 8, 0, 1) * np.clip((ton < 170), 0, 1) * np.clip((doy - 0.3) / 0.15, 0, 1)
  yesil = nd.gaussian_filter(yesil, 1.2)
  cim = CIM.get(n, 'tam') if k == 'G' else 'alt'
  bant2 = np.ones_like(yy) if cim == 'tam' else np.clip((yy - 0.45) / 0.2, 0, 1) * (cim != 'yok')
  al = al * (1 - 0.95 * yesil * bant2)
  al = nd.gaussian_filter(al, 0.7) * (al > 0.02)
  for i in range(int(0.05 * H_)):   # katalog satır çizgisi (üst kenarda tam genişlik altın çizgi) kalmasın
    if (al[i] > 0.3).mean() > 0.6: al[i] = 0
  al[al < 0.06] = 0   # sönük artık alfa yok (dikdörtgen kenar çizgisi/derinlik izi oluşmasın)
  return Image.fromarray(np.dstack([np.asarray(rgb), (al * 255).astype(np.uint8)]), 'RGBA')
if __name__ == '__main__':
  cikti = sys.argv[1] if len(sys.argv) > 1 else '.'
  sec = sys.argv[2].split(',') if len(sys.argv) > 2 else list(H)
  for n in sec:
    o = kes(n, *H[n])
    # oyun WebP yükler (kayıpsız alfa, renk q90: PNG'nin ~1/5'i, gözle fark yok); PNG ana kopya tools/sprite/png/<cag>/
    o.save(f'{cikti}/{n}.webp', 'WEBP', quality=90, alpha_quality=100, method=6)
    if os.environ.get('PNG'): o.save(f'{os.environ["PNG"]}/{n}.png', optimize=True)
    print(n, o.size)
