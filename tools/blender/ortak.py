# Uygarlık Tohumu — Blender ortak yardımcıları (başsız: blender -b --factory-startup --python <betik.py>)
# Sözleşme: docs/GLB.md. Blender Z yukarı; glTF'e +Y yukarı çıkar. Kapı +Z (oyun) = Blender -Y.
import bpy, bmesh, math, os, random
from mathutils import Vector, Matrix, Euler

KOK = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
RNG = random.Random(1)
_MAL, _SAY, _GRUP = {}, {}, {}


def r(a, b):
    return RNG.uniform(a, b)


def temizle(tohum=1):
    """Sahneyi boşalt, rastgeleyi sabit tohumla başlat."""
    for ob in list(bpy.data.objects):
        bpy.data.objects.remove(ob, do_unlink=True)
    for koleksiyon in (bpy.data.meshes, bpy.data.materials, bpy.data.cameras, bpy.data.lights):
        for v in list(koleksiyon):
            koleksiyon.remove(v)
    RNG.seed(tohum)
    _MAL.clear(); _SAY.clear(); _GRUP.clear()


def _lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def malzeme(doku, hex, isil=False):
    """Ad = doku / doku.N (isil → doku.isil[.N]); Principled Base Color = hex (sRGB → doğrusal)."""
    anahtar = (doku, hex.lower(), isil)
    if anahtar in _MAL:
        return _MAL[anahtar]
    taban = doku + ('.isil' if isil else '')
    n = _SAY.get(taban, 0); _SAY[taban] = n + 1
    ad = taban if n == 0 else f'{taban}.{n}'
    h = hex.lstrip('#')
    rgb = [_lin(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)]
    m = bpy.data.materials.new(ad)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1)
    b.inputs['Roughness'].default_value = 1.0
    if isil:
        b.inputs['Emission Color'].default_value = (*rgb, 1)
        b.inputs['Emission Strength'].default_value = 1.0
    m.diffuse_color = (*rgb, 1)
    _MAL[anahtar] = m
    return m


def _nesne(bm, mat, grup, yumusak=False):
    """yumusak: False (flat) | True (tüm yüzler Shade Smooth) | f(yuz) -> bool (yüz bazlı)."""
    bm.normal_update()
    for f in bm.faces:
        f.smooth = yumusak(f) if callable(yumusak) else bool(yumusak)
    me = bpy.data.meshes.new(grup)
    bm.to_mesh(me); bm.free()
    me.materials.append(mat)
    ob = bpy.data.objects.new(grup, me)
    bpy.context.scene.collection.objects.link(ob)
    _GRUP.setdefault(grup, []).append(ob)
    return ob


def ag(noktalar, yuzler, mat, grup, yumusak=False):
    bm = bmesh.new()
    vs = [bm.verts.new(Vector(p)) for p in noktalar]
    for f in yuzler:
        bm.faces.new([vs[i] for i in f])
    return _nesne(bm, mat, grup, yumusak)


def silindir(p1, p2, yc, mat, grup, kenar=6, yc2=None, yumusak=True):
    """Kütük/direk: p1→p2 arası 5-6 kenarlı silindir. yumusak: yan yüzler Shade Smooth, kapaklar flat."""
    p1, p2 = Vector(p1), Vector(p2)
    d = p2 - p1
    q = Vector((0, 0, 1)).rotation_difference(d.normalized())
    M = Matrix.Translation((p1 + p2) / 2) @ q.to_matrix().to_4x4() @ Matrix.Rotation(r(0, 6.283), 4, 'Z')
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=kenar, radius1=yc,
                          radius2=yc if yc2 is None else yc2, depth=d.length, matrix=M)
    eks = d.normalized()
    return _nesne(bm, mat, grup, (lambda f: abs(f.normal.dot(eks)) < 0.7) if yumusak else False)


def koni(taban, yc, boy, mat, grup, kenar=6, egim=(0.0, 0.0), don=0.0, yumusak=True):
    """Sivri koni (alev): taban merkezi + tepe. yumusak: yan yüzler Shade Smooth, taban flat."""
    tx, ty, tz = taban
    nk = [(yc * math.cos(don + 2 * math.pi * i / kenar), yc * math.sin(don + 2 * math.pi * i / kenar), 0) for i in range(kenar)]
    nk += [(egim[0], egim[1], boy)]
    nk = [(x + tx, y + ty, z + tz) for x, y, z in nk]
    yz = [(i, (i + 1) % kenar, kenar) for i in range(kenar)] + [tuple(reversed(range(kenar)))]
    return ag(nk, yz, mat, grup, (lambda f: len(f.verts) == 3) if yumusak else False)


def kutu(merkez, boyut, mat, grup, don=0.0, egim=(0.0, 0.0), pah=0.0, sars=0.0):
    """Kutu/blok; merkez = taban ortası. pah = kenar kırpma, sars = köşe itme."""
    bx, by, bz = boyut
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * bx, v.co.y * by, v.co.z * bz))
    if pah:
        bmesh.ops.bevel(bm, geom=list(bm.verts) + list(bm.edges), offset=pah, segments=1,
                        profile=0.5, affect='EDGES')
    for v in bm.verts:
        if sars:
            v.co += Vector((r(-sars, sars), r(-sars, sars), r(-sars, sars)))
        v.co.z += bz / 2
    M = Matrix.Translation(Vector(merkez)) @ Euler((egim[0], egim[1], don)).to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=M, verts=bm.verts)
    return _nesne(bm, mat, grup)


def kaya(merkez, boyut, mat, grup, alt=1, sars=0.22, zemin=True):
    """Kaya: alt bölünmüş ikosfer + rastgele köşe itme, düz gölge; zemin=True → z<0 kırpılır."""
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=alt, radius=1.0)
    don = Matrix.Rotation(r(0, 6.283), 3, 'Z')
    for v in bm.verts:
        k = 1 + r(-sars, sars)
        p = v.co * k
        p = Vector((p.x * boyut[0] / 2, p.y * boyut[1] / 2, p.z * boyut[2] / 2))
        p = don @ p + Vector(merkez)
        if zemin and p.z < 0:
            p.z = 0
        v.co = p
    return _nesne(bm, mat, grup)


def yama(merkez, yc, boy, mat, grup, kenar=12, sars=0.08, oran=(1.0, 1.0)):
    """Düzensiz yassı disk (toprak meydan, kül): üst ngon + yan yüzler."""
    cx, cy, cz = merkez
    ust, alt = [], []
    for i in range(kenar):
        a = 2 * math.pi * i / kenar
        k = yc * (1 + r(-sars, sars))
        x, y = cx + k * math.cos(a) * oran[0], cy + k * math.sin(a) * oran[1]
        alt.append((x, y, cz)); ust.append((x, y, cz + boy))
    yz = [tuple(range(kenar, 2 * kenar))]
    yz += [(i, (i + 1) % kenar, kenar + (i + 1) % kenar, kenar + i) for i in range(kenar)]
    return ag(alt + ust, yz, mat, grup)


def bos(ad, konum, olcek=1.0):
    """duman* / ates* boşu."""
    ob = bpy.data.objects.new(ad, None)
    ob.empty_display_type = 'SPHERE'
    ob.location = konum
    ob.scale = (olcek, olcek, olcek)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def birlestir():
    """Her grubu (temel/duvar/çatı gibi) tek nesneye topla — inşaat aşamaları için."""
    for grup, obs in list(_GRUP.items()):
        bm, mats = bmesh.new(), []
        for ob in obs:
            m = ob.data.materials[0]
            if m not in mats:
                mats.append(m)
            n0 = len(bm.faces)
            bm.from_mesh(ob.data)
            bm.faces.ensure_lookup_table()
            for i in range(n0, len(bm.faces)):
                bm.faces[i].material_index = mats.index(m)
        for ob in obs:
            me = ob.data
            bpy.data.objects.remove(ob, do_unlink=True)
            bpy.data.meshes.remove(me)
        me = bpy.data.meshes.new(grup)
        bm.to_mesh(me); bm.free()   # yüz bazlı smooth/flat bayrakları from_mesh ile korunur
        for m in mats:
            me.materials.append(m)
        ob = bpy.data.objects.new(grup, me)
        bpy.context.scene.collection.objects.link(ob)
    _GRUP.clear()


def disari(yol, butce=1500, ayak=0.9):
    """Grupları birleştir, denetle, GLB yaz (+Y yukarı, Draco yok, UV yok)."""
    birlestir()
    ucgen, mx, mz = 0, 0.0, 0.0
    for ob in bpy.data.objects:
        if ob.type != 'MESH':
            continue
        for p in ob.data.polygons:
            ucgen += len(p.vertices) - 2
        for v in ob.data.vertices:
            mx = max(mx, abs(v.co.x), abs(v.co.y)); mz = max(mz, v.co.z)
    tam = os.path.join(KOK, yol)
    os.makedirs(os.path.dirname(tam), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=tam, export_format='GLB', export_yup=True, export_apply=True,
                              use_selection=False, export_normals=True, export_texcoords=False,
                              export_draco_mesh_compression_enable=False, export_cameras=False,
                              export_lights=False, export_animations=False, export_materials='EXPORT')
    with open(tam, 'rb') as f:
        bas = f.read(4)
    boy = os.path.getsize(tam)
    print(f'[GLB] {yol} ucgen={ucgen}/{butce} {"OK" if ucgen <= butce else "ASIM"} '
          f'ayak={2 * mx:.2f}/{ayak} {"OK" if 2 * mx <= ayak + 1e-6 else "ASIM"} yukseklik={mz:.2f} '
          f'baslik={bas!r} boyut={boy / 1024:.1f}KB nesne={[o.name for o in bpy.data.objects]}')
