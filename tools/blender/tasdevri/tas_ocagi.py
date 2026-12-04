# Taş Ocağı (Taş Devri, 2×2, üretim) — ref "Taş Ocağı": yığılmış iri kaya, ocak ağzı, iskele/merdiven, kesme blok yığını.
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from ortak import *

temizle(23)
KAYA = [malzeme('duz', '#b9b3a8'), malzeme('duz', '#cfc8bc'), malzeme('duz', '#c4bdb1')]
BLOK = [malzeme('duz', '#d6cdbb'), malzeme('duz', '#cbc2b0')]
TAHTA = malzeme('tahta', '#9a6a40')
KUTUK = malzeme('kutuk', '#9a6a40')
KOYU = malzeme('duz', '#2b2119')   # yalnız küçük ocak ağzı
TOPRAK = malzeme('duz', '#a8865a')
TOPRAK2 = malzeme('duz', '#b8966a')
YESIL = malzeme('duz', '#6e8c3a')
IP = malzeme('hasir', '#c9a35a')

# --- zemin: toprak yaması, ocak önü açık toprak, moloz, çalı
yama((0, 0, 0), 0.82, 0.015, TOPRAK, 'zemin', kenar=14, sars=0.05)
yama((0.3, -0.35, 0.015), 0.32, 0.008, TOPRAK2, 'zemin', kenar=9, sars=0.12, oran=(0.8, 1.0))
for x, y in ((-0.15, -0.55), (0.05, -0.7), (0.55, -0.62), (-0.7, -0.25), (0.15, -0.42), (-0.35, -0.72)):
    kaya((x, y, 0.01), (r(0.06, 0.1),) * 2 + (r(0.05, 0.08),), KAYA[RNG.randrange(3)], 'zemin', alt=1)
kaya((-0.72, 0.45, 0), (0.26, 0.24, 0.24), YESIL, 'zemin', alt=1, sars=0.15)
kaya((0.76, 0.5, 0), (0.2, 0.2, 0.2), YESIL, 'zemin', alt=1, sars=0.15)

# --- kaya kütlesi: yığılmış iri bloklar + tepe kayası
kutu((-0.22, 0.3, 0.0), (0.72, 0.62, 0.58), KAYA[0], 'kaya', don=0.15, pah=0.08, sars=0.03)
kutu((0.36, 0.33, 0.0), (0.58, 0.56, 0.74), KAYA[1], 'kaya', don=-0.18, pah=0.08, sars=0.03)
kutu((-0.62, 0.05, 0.0), (0.34, 0.36, 0.36), KAYA[2], 'kaya', don=0.5, pah=0.06, sars=0.03)
kutu((-0.05, 0.38, 0.55), (0.62, 0.5, 0.44), KAYA[2], 'kaya', don=0.32, egim=(0.05, -0.06, ), pah=0.07, sars=0.03)
kutu((0.42, 0.42, 0.72), (0.36, 0.34, 0.26), KAYA[0], 'kaya', don=-0.4, pah=0.05, sars=0.03)
kaya((-0.12, 0.42, 1.12), (0.42, 0.38, 0.3), KAYA[1], 'kaya', alt=2, sars=0.12, zemin=False)
# ocak ağzı (koyu) + ahşap çerçeve
kutu((0.38, 0.06, 0.0), (0.3, 0.06, 0.36), KOYU, 'kaya', don=-0.18)
for dx in (-0.18, 0.18):
    x, y = 0.38 + dx * math.cos(-0.18), 0.04 + dx * math.sin(-0.18)
    silindir((x, y, 0), (x, y, 0.42), 0.025, TAHTA, 'iskele', kenar=5)
silindir((0.18, 0.08, 0.42), (0.58, 0.0, 0.42), 0.026, TAHTA, 'iskele', kenar=5)

# --- iskele: merdiven + kaldıraç direği ve kol, ip ve asılı blok
ray = [((0.62, -0.06, 0), (0.66, 0.16, 0.9)), ((0.76, -0.08, 0), (0.8, 0.14, 0.9))]
for a, b in ray:
    silindir(a, b, 0.018, TAHTA, 'iskele', kenar=5)
for k in range(1, 6):
    t = k / 6
    pa = Vector(ray[0][0]).lerp(Vector(ray[0][1]), t); pb = Vector(ray[1][0]).lerp(Vector(ray[1][1]), t)
    silindir(pa + Vector((-0.02, 0, 0)), pb + Vector((0.02, 0, 0)), 0.012, TAHTA, 'iskele', kenar=4)
silindir((0.72, -0.42, 0), (0.7, -0.4, 0.86), 0.03, KUTUK, 'iskele', kenar=6)
silindir((0.78, -0.36, 0.0), (0.71, -0.4, 0.5), 0.018, TAHTA, 'iskele', kenar=5)      # payanda
silindir((0.82, -0.36, 0.8), (0.22, -0.52, 0.92), 0.022, TAHTA, 'iskele', kenar=5)    # kol
silindir((0.26, -0.51, 0.91), (0.26, -0.51, 0.3), 0.007, IP, 'iskele', kenar=4)
kutu((0.26, -0.51, 0.18), (0.14, 0.12, 0.12), BLOK[0], 'iskele', don=0.3, pah=0.015)

# --- kesilmiş taş blokları + aletler
for i, (x, y, z) in enumerate(((-0.5, -0.42, 0.015), (-0.33, -0.44, 0.015), (-0.42, -0.3, 0.015),
                                (-0.43, -0.4, 0.115), (-0.36, -0.33, 0.115), (-0.41, -0.37, 0.215),
                                (-0.05, -0.62, 0.015), (0.1, -0.6, 0.015), (0.02, -0.61, 0.115))):
    kutu((x, y, z), (0.15, 0.12, 0.1), BLOK[i % 2], 'yigin', don=r(-0.25, 0.25), sars=0.008)
silindir((0.0, -0.3, 0.02), (0.26, -0.24, 0.03), 0.013, TAHTA, 'yigin', kenar=5)          # kazma
kutu((0.27, -0.24, 0.0), (0.05, 0.13, 0.05), KAYA[0], 'yigin', don=0.2, pah=0.01)
silindir((-0.62, -0.1, 0.0), (-0.66, 0.04, 0.34), 0.013, TAHTA, 'yigin', kenar=5)         # dayalı tokmak
kutu((-0.67, 0.02, 0.3), (0.1, 0.07, 0.08), KAYA[1], 'yigin', don=0.4, pah=0.012)

disari('public/models/tasdevri/tas_ocagi.glb', butce=3000, ayak=1.8)
