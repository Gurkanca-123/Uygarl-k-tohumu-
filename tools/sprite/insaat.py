# S8 inşaat katmanları: docs/referans/uretilen/insaat_{temel,iskele}.jpg (GenerateImage, düz gri zemin)
# → public/sprites/ortak/insaat_<ad>.webp. Kenardan taşan gri zemin akış dolgusuyla saydamlaştırılır; kes.py 'G' gibi
# 205 px'e küçültülüp 3x büyütülür (el boyaması yumuşaklığı).
import os, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
kok = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
for ad in ['temel', 'iskele']:
    im = Image.open(os.path.join(kok, 'docs/referans/uretilen', f'insaat_{ad}.jpg')).convert('RGB')
    a = np.asarray(im).astype(float)
    zemin = np.median(np.concatenate([a[:8].reshape(-1, 3), a[-8:].reshape(-1, 3), a[:, :8].reshape(-1, 3), a[:, -8:].reshape(-1, 3)]), 0)
    fark = np.abs(a - zemin).max(2)
    sat = a.max(2) - a.min(2)
    gri = (fark < 16) & (sat < 10)
    lab, _ = nd.label(gri)
    kenar = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    alan = np.bincount(lab.ravel())
    kapali = {i for i in range(1, len(alan)) if alan[i] > 300}  # çerçeve içinde kapanmış zemin parçaları da arka plan
    arka = np.isin(lab, list(kenar | kapali))
    alfa = (~arka).astype(float)
    alfa = nd.binary_opening(alfa > 0.5, iterations=1).astype(float)
    alfa = nd.gaussian_filter(alfa, 0.8)
    ys, xs = np.where(alfa > 0.3)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    rgba = np.dstack([a, alfa * 255])[y0:y1, x0:x1].astype(np.uint8)
    o = Image.fromarray(rgba, 'RGBA')
    k = 205 / o.width
    o = o.resize((205, max(1, round(o.height * k))), Image.LANCZOS).resize((615, max(1, round(o.height * k)) * 3), Image.LANCZOS)
    o = o.filter(ImageFilter.UnsharpMask(1.2, 60, 2))
    o.save(os.path.join(kok, 'public/sprites/ortak', f'insaat_{ad}.webp'), quality=90, alpha_quality=100, method=6)
    print(ad, o.size)
