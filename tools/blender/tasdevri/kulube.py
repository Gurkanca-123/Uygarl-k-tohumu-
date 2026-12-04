# Kulübe (Taş Devri, 1×1, konut) — ref "Barınak": eğik direklerden A-çerçeve, deri/saman örtü şeritleri.
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from ortak import *

temizle(11)
RX, RY, H, SIRT = 0.33, 0.36, 0.66, 0.13   # örtü taban elipsi, sırt yüksekliği, sırt yarı boyu (Y)

TAHTA = malzeme('tahta', '#9a6a40')
KUTUK = malzeme('kutuk', '#9a6a40')
DERI = [malzeme('deri', '#c9a57a'), malzeme('deri', '#d3b089'), malzeme('deri', '#bd9a70')]
SAMAN = malzeme('saman', '#d9b766')
KOYU = malzeme('duz', '#2a1d14')   # yalnız küçük kapı içi
TOPRAK = malzeme('duz', '#a8865a')
TAS = [malzeme('duz', '#b9b3a8'), malzeme('duz', '#cfc8bc')]


def P(a, t, it=0.0):
    """Örtü yüzeyi: a = açı (−π/2 = ön/kapı), t = 0 taban → 1 sırt; it = dışa itme."""
    g = Vector((RX * math.cos(a), RY * math.sin(a), 0))
    s = Vector((0, SIRT * math.sin(a), H))
    p = g.lerp(s, t)
    d = Vector((math.cos(a), math.sin(a), 0))
    return p + d * (0.035 * math.sin(math.pi * t) + it)


# --- temel: toprak, taş halkası, odun yığını
yama((0, 0, 0), 0.43, 0.012, TOPRAK, 'temel', kenar=12, sars=0.03)
kutu((0, -0.385, 0.012), (0.16, 0.08, 0.008), TOPRAK, 'temel', don=0.05)   # kapı önü ezilmiş toprak
for i in range(15):
    a = -math.pi / 2 + 2 * math.pi * (i + 0.5) / 15
    if abs(math.sin(a) + 1) < 0.08:   # kapı önünde boşluk
        continue
    rr = 1.0 + r(-0.03, 0.03)
    kaya((0.375 * rr * math.cos(a), 0.395 * rr * math.sin(a), 0.01), (r(0.06, 0.085),) * 2 + (r(0.05, 0.07),),
         TAS[i % 2], 'temel', alt=1, sars=0.18)
for x0, y0, z0 in ((0.0, -0.375, 0.03), (0.0, -0.335, 0.03), (0.01, -0.355, 0.075)):
    silindir((0.22 + x0, y0, z0), (0.41 + x0, y0 + r(-0.02, 0.02), z0), 0.026, KUTUK, 'temel', kenar=5)

# --- iskelet: eğik direkler (tepede çapraz uçlar taşar) + sırt direği
for i in range(10):
    a = -math.pi / 2 + 2 * math.pi * i / 10 + 0.12
    alt = P(a, 0, 0.02)
    hedef = Vector((0, SIRT * (1 if math.sin(a) > 0 else -1), H + 0.01)) if abs(math.sin(a)) > 0.55 else P(a, 1)
    ust = alt + (hedef - alt) * r(1.18, 1.28)
    ust.z = min(ust.z, 0.86)
    silindir(alt, ust, 0.019, TAHTA, 'iskelet', kenar=5)
silindir((0, -SIRT - 0.12, H + 0.035), (0, SIRT + 0.12, H + 0.035), 0.02, TAHTA, 'iskelet', kenar=5)
for s in (-1, 1):   # sırt uçlarında bağ
    silindir((0, s * SIRT - 0.02, H + 0.035), (0, s * SIRT + 0.02, H + 0.035), 0.03, SAMAN, 'iskelet', kenar=5)

# --- örtü: üst üste binen şeritler (kapı altı boş), içerisi koyu
N = 14
for i in range(N):
    a0 = -math.pi / 2 + 2 * math.pi * i / N - 0.05
    a1 = -math.pi / 2 + 2 * math.pi * (i + 1) / N + 0.05
    on = abs(math.sin((a0 + a1) / 2) + 1) < 0.12   # kapı şeridi
    ts = [0.46, 0.7, 0.93] if on else [0.0, 0.45, 0.93]
    it = r(0.0, 0.015)
    nk, am = [], (a0 + a1) / 2   # orta sütun: şerit içinde eğrilik → Shade Smooth yumuşak geçiş
    for t in ts:
        nk += [P(a0, t, it + (r(-0.01, 0.01) if 0 < t < 0.9 else 0)), P(am, t, it), P(a1, t, it)]
    yz = [(3 * k + j, 3 * k + j + 1, 3 * k + j + 4, 3 * k + j + 3) for k in range(len(ts) - 1) for j in (0, 1)]
    mat = SAMAN if i in (3, 9) else DERI[RNG.randrange(3)]
    ag(nk, yz, mat, 'ortu', yumusak=True)
# kapı: içe çekik koyu yüzey
nk, yz = [], []
for j in range(4):
    a = -math.pi / 2 - 0.42 + 0.84 * j / 3
    nk += [P(a, 0.0, -0.025), P(a, 0.5, -0.025)]
for j in range(3):
    yz.append((2 * j, 2 * j + 2, 2 * j + 3, 2 * j + 1))
ag(nk, yz, KOYU, 'ortu')
# kapı yanında toplanmış deri kanadı
silindir(P(-math.pi / 2 + 0.42, 0.02, 0.01), P(-math.pi / 2 + 0.42, 0.48, 0.01), 0.028, DERI[2], 'ortu', kenar=5)

bos('duman', (0.0, SIRT * 0.5, H + 0.1), 0.6)   # tepe yakını
disari('public/models/tasdevri/kulube.glb', butce=1500, ayak=0.9)
