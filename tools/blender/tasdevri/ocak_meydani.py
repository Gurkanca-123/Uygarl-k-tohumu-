# Ocak Meydanı (Taş Devri, 2×2, merkez) — ref "Ateş Alanı": taş halkalı ateş çukuru, alev, oturak kütükleri.
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from ortak import *

temizle(37)
Z0 = 0.04   # oturma yüzeyi: disk (0.02) + iç meydan (0.02) üstü
TAS = [malzeme('duz', '#cfc8bc'), malzeme('duz', '#b9b3a8'), malzeme('duz', '#c4bdb1')]
DUZTAS = malzeme('duz', '#d6cdbb')
TOPRAK = malzeme('duz', '#a8865a')
TOPRAK2 = malzeme('duz', '#b8966a')
KUL = malzeme('duz', '#5e4e42')   # yalnız küçük kül çukuru
KUTUK = malzeme('kutuk', '#9a6a40')
KOMUR = malzeme('kutuk', '#6e4a2c')
ALEV = malzeme('duz', '#ffb43a', isil=True)
ALEV2 = malzeme('duz', '#ff7f24', isil=True)
ALEV3 = malzeme('duz', '#ffe07a', isil=True)

# --- zemin: toprak meydan diski (0.02), iç meydan (üstü Z0), kapı önü yassı taş, dağınık kayalar
yama((0, 0, 0), 0.84, 0.02, TOPRAK, 'zemin', kenar=16, sars=0.04)
yama((0, 0, 0.02), 0.72, 0.02, TOPRAK2, 'zemin', kenar=14, sars=0.04)
kutu((0.02, -0.68, 0.03), (0.3, 0.16, 0.025), DUZTAS, 'zemin', don=0.06, pah=0.01)
for a, d in ((200, 0.76), (235, 0.8), (330, 0.74), (10, 0.78), (60, 0.8), (125, 0.76), (300, 0.62)):
    a = math.radians(a)
    kaya((d * math.cos(a), d * math.sin(a), 0.01), (r(0.06, 0.1),) * 2 + (r(0.05, 0.08),),
         TAS[RNG.randrange(3)], 'zemin', alt=1)

# --- halka: ateş taşları, oturak kütükleri, düz oturma taşları (hepsi Z0 üstünde)
yama((0, 0, Z0), 0.27, 0.006, KUL, 'halka', kenar=10, sars=0.05)
for i in range(11):
    a = 2 * math.pi * i / 11 + r(-0.06, 0.06)
    d = 0.34 + r(-0.015, 0.015)
    kutu((d * math.cos(a), d * math.sin(a), Z0), (r(0.15, 0.19), r(0.12, 0.15), r(0.1, 0.14)),
         TAS[i % 3], 'halka', don=a + math.pi / 2, pah=0.035, sars=0.012)
for a in (25, 95, 160):
    a = math.radians(a); d = 0.63
    c = Vector((d * math.cos(a), d * math.sin(a), Z0 + 0.07)); t = Vector((-math.sin(a), math.cos(a), 0)) * 0.2
    silindir(c - t, c + t + Vector((0, 0, 0.01)), 0.07, KUTUK, 'halka', kenar=6)
for a in (-35, -145):
    a = math.radians(a); d = 0.62
    kutu((d * math.cos(a), d * math.sin(a), Z0), (0.22, 0.17, 0.06), DUZTAS, 'halka', don=a, pah=0.025, sars=0.01)

# --- ateş: çadır gibi dizilmiş kütükler, kor, alev konileri
for i in range(5):
    a = 2 * math.pi * i / 5 + 0.3
    silindir((0.22 * math.cos(a), 0.22 * math.sin(a), Z0 + 0.01), (0.03 * math.cos(a), 0.03 * math.sin(a), Z0 + 0.21),
             0.028, KOMUR if i % 2 else KUTUK, 'ocak', kenar=5)
silindir((-0.18, -0.08, Z0 + 0.02), (0.17, 0.1, Z0 + 0.03), 0.03, KOMUR, 'ocak', kenar=5)
for x, y in ((0.08, -0.1), (-0.1, 0.06), (0.05, 0.12), (-0.06, -0.13)):
    kutu((x, y, Z0 + 0.006), (0.06, 0.05, 0.035), ALEV2, 'ocak', don=r(0, 3), sars=0.008)
koni((0, 0, Z0 + 0.01), 0.14, 0.55, ALEV, 'ocak', kenar=6, egim=(0.02, 0.03))
koni((0.07, -0.04, Z0 + 0.01), 0.08, 0.34, ALEV2, 'ocak', kenar=5, egim=(0.05, -0.02), don=0.4)
koni((-0.07, 0.03, Z0 + 0.01), 0.08, 0.3, ALEV2, 'ocak', kenar=5, egim=(-0.05, 0.02), don=1.1)
koni((0.0, -0.06, Z0 + 0.01), 0.07, 0.36, ALEV3, 'ocak', kenar=5, egim=(0.0, -0.02), don=0.7)

bos('ates', (0.0, 0.0, Z0 + 0.1), 0.5)
bos('duman', (0.0, 0.0, Z0 + 0.58), 0.7)
disari('public/models/tasdevri/ocak_meydani.glb', butce=3000, ayak=1.8)
