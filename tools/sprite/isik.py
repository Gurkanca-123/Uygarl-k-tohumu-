# Gece pencere/kapı ışık maskesi (S8): `python3 tools/sprite/isik.py uret`. Sezgisel: koyu, küçük, kompakt bileşenler; çevresi daha açık duvar.
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
# sezginin kaçırdığı yapılar için elle pencere dikdörtgenleri (u0, v0, u1, v1; görüntü kesri)
ELLE = {'lonca_binasi': [(0.175, 0.29, 0.21, 0.35), (0.215, 0.455, 0.265, 0.53), (0.435, 0.495, 0.48, 0.57), (0.565, 0.305, 0.605, 0.365), (0.755, 0.385, 0.795, 0.445), (0.205, 0.68, 0.27, 0.79, 0.45)]}
AYAR = {}  # (koyu eşik, yerel fark, halka parlaklığı)
def maske(path):
    import os
    ke, yf, hp = AYAR.get(os.path.basename(path)[:-4], (0.33, 0.12, 0.38))
    im = np.asarray(Image.open(path).convert('RGBA')).astype(float)/255
    rgb, a = im[..., :3], im[..., 3]
    L = rgb @ [0.299, 0.587, 0.114]
    H, W = L.shape
    yerel = nd.uniform_filter(L, size=max(9, W//25))
    koyu = (L < ke) & (L < yerel - yf) & (a > 0.9)
    lab, n = nd.label(koyu)
    out = np.zeros_like(L)
    alan_min, alan_max = (W*0.012)**2, (W*0.09)**2
    for i, sl in enumerate(nd.find_objects(lab), 1):
        if sl is None: continue
        bm = lab[sl] == i; ar = bm.sum()
        h, w = bm.shape
        if ar < alan_min or ar > alan_max: continue
        if bm.sum()/(h*w) < 0.45: continue           # kompakt
        if not (0.4 < h/max(w,1) < 5): continue    # pencere/kapı oranı
        cy = (sl[0].start+sl[0].stop)/2/H
        if cy < 0.12 or cy > 0.92: continue
        # çevre halkası açık mı?
        dil = nd.binary_dilation(lab == i, iterations=3) & ~(lab == i)
        if L[dil].mean() < hp: continue
        r, g_, b = rgb[dil].mean(0)
        if r > g_ * 1.45 and r > 0.45: continue   # kırmızı/turuncu kiremit çatı üstündeki gölgeler
        if (dil.sum() and (np.abs(np.diff(L[sl], axis=1)).mean() > 0.25)): continue
        out[lab == i] = 1
    for r in ELLE.get(os.path.basename(path)[:-4], []):
        u0, v0, u1, v1 = r[:4]
        out[int(v0 * H):int(v1 * H), int(u0 * W):int(u1 * W)] = r[4] if len(r) > 4 else 1
    out = nd.gaussian_filter(out, 1.0)
    return out, a
# ---- toplu üretim: tools/sprite/png/<cag>/<id>.png → public/sprites/<cag>/<id>_isik.webp (yarım çözünürlük, gri)
# elle gözden geçirilmiş izin listesi (gerçek pencere/kapısı olan, maskesi temiz çıkan yapılar); ilkel kulübelerde sezgi gürültülü
IZIN = {'tas_ev', 'hamam', 'kutuphane', 'darphane', 'liman', 'yari_ahsap_ev', 'han', 'sehir_meydani', 'dokuma_atolyesi', 'ciftlik',
        'darussifa', 'degirmen', 'kale', 'katedral', 'lonca_binasi', 'manastir', 'muhafiz_kulesi', 'eritme_firini'}
def uret():
    import glob, os
    kok = os.path.dirname(os.path.abspath(__file__))
    repo = os.path.dirname(os.path.dirname(kok))
    ids = []
    for f in sorted(glob.glob(os.path.join(kok, 'png', '*', '*.png'))):
        cag, ad = f.split(os.sep)[-2], os.path.basename(f)[:-4]
        if ad not in IZIN: continue
        m, a = maske(f)
        if (m > 0.5).sum() < 40: continue
        m = np.maximum(m * 1.6, nd.gaussian_filter(m, 4.0) * 1.3)  # çekirdek + yumuşak hale (sahte ışıma)
        im = Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8), 'L')
        im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
        im.save(os.path.join(repo, 'public', 'sprites', cag, ad + '_isik.webp'), quality=80, method=6)
        ids.append(ad)
    with open(os.path.join(repo, 'src', 'render', 'sprite_isik.js'), 'w') as o:
        o.write('// Üretildi: tools/sprite/isik.py — gece pencere/kapı ışık maskesi olan sprite kimlikleri (public/sprites/<cag>/<id>_isik.webp)\n')
        o.write('export const SPRITE_ISIK = new Set(' + repr(ids).replace("'", '"') + ');\n')
    print(len(ids), 'maske:', ids)

if __name__ == "__main__" and len(sys.argv) > 1 and sys.argv[1] == "uret":
    uret(); sys.exit()
if __name__ == "__main__":
    from PIL import ImageDraw
    fs = sys.argv[1:]; T = 300
    sheet = Image.new('RGB', (T*4, T*((len(fs)+3)//4)), (20, 20, 40))
    for k, f in enumerate(fs):
        m, a = maske(f)
        base = np.asarray(Image.open(f).convert('RGB')).astype(float)/255 * 0.35
        g = np.clip(base + m[..., None]*np.array([1.0, 0.7, 0.3]), 0, 1) * a[..., None]
        t = Image.fromarray((g*255).astype(np.uint8)); t.thumbnail((T, T))
        sheet.paste(t, ((k % 4)*T, (k//4)*T))
    sheet.save('/tmp/pencere-deneme.png')

