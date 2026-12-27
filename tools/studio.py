"""Photoreal product stills and turntables of labels, path traced in Blender Cycles.
   python studio.py OUT SIZE SAMPLES FRAMES id [id ...]
   FRAMES 1 = one still, OUT/id.png. FRAMES 25 = 60 degrees each way, OUT/id/00.png to 24.png
   1 unit = 1 inch. Labels are the real printed artwork in images/."""
import bpy, sys, math, random, json, os
from mathutils import Vector, Matrix, noise
ROOT = os.environ['MSS_ROOT']; OUT, SIZE, SPP, FRAMES = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); IDS = sys.argv[5:]
pi, sin, cos = math.pi, math.sin, math.cos

# ---------- materials ----------
class M:
    """tiny node helper"""
    def __init__(s, name, **p):
        s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree; s.b = s.t.nodes['Principled BSDF']; s.p(**p)
    def p(s, **p):
        for k, v in p.items():
            i = s.b.inputs[k.replace('_', ' ')]
            if hasattr(v, 'links') or isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, i)
            else: i.default_value = (*v, 1) if isinstance(v, tuple) and len(v) == 3 and i.type == 'RGBA' else v
        return s
    def n(s, t, ins=None, **a):
        n = s.t.nodes.new('ShaderNode' + t)
        for k, v in a.items(): setattr(n, k, v)
        for k, v in (ins or {}).items():
            if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, n.inputs[k])
            else: n.inputs[k].default_value = v
        return n
    def co(s, scale=(1, 1, 1)): return s.n('Mapping', {'Vector': s.n('TexCoord').outputs['Object'], 'Scale': scale}).outputs[0]
    def noise(s, scale, detail=3, rough=.55, co=None, sc=(1, 1, 1)): return s.n('TexNoise', {'Vector': co or s.co(sc), 'Scale': scale, 'Detail': detail, 'Roughness': rough}).outputs[0]
    def ramp(s, f, a, b, lo=.3, hi=.7):
        r = s.n('ValToRGB', {'Fac': f}); e = r.color_ramp.elements; e[0].position, e[1].position = lo, hi; e[0].color, e[1].color = (*a, 1), (*b, 1); return r.outputs[0]
    def rng(s, f, a, b): return s.n('MapRange', {'Value': f, 'To Min': a, 'To Max': b}).outputs[0]
    def bump(s, h, dist, strength=1, prev=None):
        i = {'Height': h, 'Distance': dist, 'Strength': strength}
        if prev: i['Normal'] = prev
        o = s.n('Bump', i).outputs[0]; s.p(Normal=o); return o

def art(path, foil=False, rough=.46):
    """printed label: ink on paper or foil under a satin varnish"""
    s = M('art', Roughness=rough, Coat_Weight=.07, Coat_Roughness=.3)
    img = s.n('TexImage', image=bpy.data.images.load(os.path.join(ROOT, path), check_existing=True), interpolation='Cubic', extension='EXTEND')
    s.p(Base_Color=img.outputs[0], Alpha=img.outputs[1])
    f = s.noise(60, 4); s.p(Roughness=s.rng(f, rough - .05, rough + .07)); s.bump(f, .0012, .5)
    if foil:
        s.p(Roughness=.45, Metallic=.22, Coat_Weight=.1, Coat_Roughness=.3); s.bump(s.noise(5.5, 5, .62), .03, .55, s.bump(f, .001, .5))
    return s.m
def paper(c=(.86, .84, .78), rough=.6):
    s = M('paper', Base_Color=c, Roughness=rough); s.bump(s.noise(45, 5), .002, .6); return s.m
def liner():
    s = M('liner', Base_Color=(.83, .79, .67), Roughness=.42, Subsurface_Weight=.15, Subsurface_Scale=.05, Coat_Weight=.15); s.bump(s.noise(14, 4), .003, .5); return s.m
def edge(axis_len=True):
    """wound paper seen from the side: hundreds of fine layers, some proud of the rest"""
    s = M('edge', Roughness=.75); o = s.n('TexCoord').outputs['Object']; x = s.n('SeparateXYZ', {'Vector': o})
    r = s.n('Math', {0: s.n('Math', {0: x.outputs[1], 1: x.outputs[1]}, operation='MULTIPLY').outputs[0], 1: s.n('Math', {0: x.outputs[2], 1: x.outputs[2]}, operation='MULTIPLY').outputs[0]}, operation='ADD').outputs[0]
    r = s.n('Math', {0: r}, operation='SQRT').outputs[0]
    fine = s.n('TexNoise', {'W': r, 'Scale': 95, 'Detail': 3, 'Roughness': .8}, noise_dimensions='1D').outputs[0]
    wide = s.n('TexNoise', {'W': r, 'Scale': 7, 'Detail': 2}, noise_dimensions='1D').outputs[0]
    c = s.ramp(fine, (.40, .35, .26), (.88, .85, .77), .34, .58)
    c2 = s.n('Mix', {0: .28, 6: c, 7: s.ramp(wide, (.66, .61, .5), (.95, .93, .87))}, data_type='RGBA', blend_type='MULTIPLY').outputs[2]
    s.p(Base_Color=c2); s.bump(fine, .035, .8, s.bump(wide, .05, .6)); return s.m
def kraft():
    s = M('kraft', Roughness=.82); f = s.noise(9, 6, .7, sc=(1, 1, 1)); s.p(Base_Color=s.ramp(f, (.27, .165, .085), (.43, .28, .155), .3, .72)); s.bump(s.noise(60, 4), .004, .6); return s.m
def card():
    """corrugated board: pulp fibre, faint flutes, scuffs"""
    s = M('card', Roughness=.8); f = s.noise(3, 9, .72, sc=(1, 1, 7)); g = s.noise(38, 6, .75, sc=(1, 1, 3.2)); big = s.noise(.55, 3)
    a = s.ramp(f, (.375, .235, .125), (.475, .315, .18), .25, .75); b = s.ramp(g, (.72, .68, .62), (1, 1, 1), .28, .55); c = s.ramp(big, (.86, .85, .83), (1, 1, 1))
    m = s.n('Mix', {0: .55, 6: a, 7: b}, data_type='RGBA', blend_type='MULTIPLY').outputs[2]; m = s.n('Mix', {0: 1, 6: m, 7: c}, data_type='RGBA', blend_type='MULTIPLY').outputs[2]
    w = s.n('TexWave', {'Vector': s.co(), 'Scale': 1.25, 'Distortion': .25}, wave_type='BANDS', bands_direction='X').outputs[1]
    s.p(Base_Color=m, Roughness=s.rng(g, .72, .9)); s.bump(w, .006, .28, s.bump(g, .006, .5)); return s.m
def plain(c, r, **k):
    s = M('plain', Base_Color=c, Roughness=r, **k); return s
def steel(brushed=True):
    s = M('steel', Base_Color=(.56, .57, .58), Metallic=1, Roughness=.3, Anisotropic=.5 if brushed else 0); f = s.noise(26, 5, .7, sc=(.25, 1, 60) if brushed else (1, 1, 1)); s.p(Roughness=s.rng(f, .2, .42)); s.bump(f, .0012, .35); return s.m

# ---------- geometry ----------
def mesh(name, v, f, uv=None, mats=(), smooth=True, par=None):
    m = bpy.data.meshes.new(name); m.from_pydata(v, [], f);
    if uv:
        l = m.uv_layers.new()
        for p in m.polygons:
            for i in p.loop_indices: l.data[i].uv = uv[m.loops[i].vertex_index]
    for a in mats: m.materials.append(a)
    if smooth: m.shade_smooth()
    m.validate(); o = bpy.data.objects.new(name, m); bpy.context.collection.objects.link(o); o.parent = par; return o
def grid(fn, nu, nv, mat, par=None, wrap=False, name='g'):
    v, uv, f = [], [], []
    for j in range(nv + 1):
        for i in range(nu + 1): v.append(fn(i / nu, j / nv)); uv.append((i / nu, j / nv))
    for j in range(nv):
        for i in range(nu): a = j * (nu + 1) + i; f.append((a, a + 1, a + nu + 2, a + nu + 1))
    return mesh(name, v, f, uv, [mat], par=par)
def lathe(pr, mat, par=None, n=160, axis='z'):
    def fn(u, w):
        t = w * (len(pr) - 1); k = min(int(t), len(pr) - 2); q = t - k; r = pr[k][0] * (1 - q) + pr[k + 1][0] * q; h = pr[k][1] * (1 - q) + pr[k + 1][1] * q; a = u * 2 * pi
        return (r * cos(a), r * sin(a), h) if axis == 'z' else (h, r * cos(a), r * sin(a))
    o = grid(fn, n, len(pr) - 1, mat, par); return o
def smoothp(p, n=6):
    """round the corners of a profile"""
    o = [p[0]]
    for i in range(1, len(p) - 1):
        a, b, c = Vector(p[i - 1]), Vector(p[i]), Vector(p[i + 1]); r = min((b - a).length, (c - b).length) * .42; s, e = b + (a - b).normalized() * r, b + (c - b).normalized() * r
        for k in range(n + 1): t = k / n; o.append(tuple(s * (1 - t) ** 2 + b * 2 * t * (1 - t) + e * t * t))
    o.append(p[-1]); return o
def box(w, d, h, bev, mat, loc=(0, 0, 0), par=None, seg=4):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.scale = (w, d, h); bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = seg; b.harden_normals = True; o.data.shade_smooth(); o.data.materials.append(mat); o.location = loc; o.parent = par; return o
def strip(path, s0, s1, w, lift, mat, par=None, x=0, vr=(0, 1), cup=0):
    n = max(6, int((s1 - s0) * 14))
    def fn(u, v):
        s = s0 + (s1 - s0) * v; (y, z), (y2, z2) = path(s - .004), path(s + .004); t = Vector((y2 - y, z2 - z)).normalized(); q = path(s); k = (2 * u - 1) ** 2 * cup
        return (x + (u - .5) * w, q[0] - t.y * -lift * -1 if 0 else q[0] + t.y * lift, q[1] - t.x * lift + k)
    o = grid(fn, 10, n, mat, par)
    for d in o.data.uv_layers[0].data: d.uv = (d.uv[0], 1 - (vr[0] + (vr[1] - vr[0]) * d.uv[1]))
    return o
def empty(loc=(0, 0, 0), rot=(0, 0, 0), par=None):
    o = bpy.data.objects.new('e', None); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; o.parent = par; return o
def lathe_sol(o, t):
    m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = t; m.offset = -1; e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = .7; return o

# ---------- products ----------
def roll(par, arts, w, h, R=2.35, C=1.5, tail=1.62, gap=.13, side=.12, mats=None, order=1, curl=.10):
    """a finished roll. Labels wind over the top and leave at the front onto the table."""
    face = w + side * 2; pitch = h + gap; ln, ed, kr = mats or (liner(), edge(), kraft()); random.seed(len(arts) * 7 + int(R * 100))
    # body, a hair out of round like any wound roll
    def body(u, v): a = u * 2 * pi; r = R + .012 * sin(3 * a + 1) ; return ((v - .5) * face, r * cos(a), R + r * sin(a))
    grid(body, 200, 2, ln, par)
    for s in (-1, 1):
        def end(u, v): a = u * 2 * pi; r = C + .1 + (R - C - .1) * v; return (s * (face / 2 + .012 * noise.noise((r * 9, s, 0)) + .02 * (1 - v)), r * cos(a), R + r * sin(a))
        e = grid(end, 200, 60, ed, par); e.data.transform(Matrix.Translation((0, 0, -R))); e.location.z = R
    k = lathe(smoothp([(C, -face / 2 - .03), (C + .1, -face / 2 - .03), (C + .1, face / 2 + .03), (C, face / 2 + .03), (C, -face / 2 - .03)], 3), kr, par, axis='x'); k.location.z = R
    b = 1.05; drop = R - b; q = pi / 2 * b
    def path(s):
        if s < 0: a = -s / R; return (-R * cos(a), R + R * sin(a))
        if s < drop: return (-R, R - s)
        if s < drop + q: a = (s - drop) / b; return (-R - b + b * cos(a), b - b * sin(a))
        t = s - drop - q; return (-R - b - t, .012 + curl * max(0, t - .5) ** 2 * .22)
    end = drop + q + pitch * tail
    lathe_sol(strip(path, -.25, end, face, .012, ln, par), .008)
    i, s = 0, end - gap / 2 - h * 1
    while s > -2 * pi * R * .94: lathe_sol(strip(path, s, s + h, w, .024, arts[i % len(arts)], par), .006); s -= pitch; i += 1
def small_roll(par, a, w, h, R, C, loc, rz, stand=False, mats=None):
    e = empty(loc, (0, 0, rz), par); face = w + .2; ln, ed, kr = mats; g = empty((0, 0, face / 2 if stand else R), (0, -pi / 2 if stand else 0, 0), e)
    grid(lambda u, v: ((v - .5) * face, R * cos(u * 2 * pi), R * sin(u * 2 * pi)), 160, 2, ln, g)
    for s in (-1, 1): grid(lambda u, v: (s * (face / 2 + .01 * noise.noise(((C + (R - C) * v) * 9, s, R))), (C + .08 + (R - C - .08) * v) * cos(u * 2 * pi), (C + .08 + (R - C - .08) * v) * sin(u * 2 * pi)), 160, 50, ed, g)
    lathe(smoothp([(C, -face / 2 - .025), (C + .08, -face / 2 - .025), (C + .08, face / 2 + .025), (C, face / 2 + .025), (C, -face / 2 - .025)], 3), kr, g, axis='x')
    n = max(1, int(2 * pi * R / (h + .1))); step = 2 * pi / n
    for i in range(n):
        def fn(u, v, i=i): a = i * step + (v - .5) * h / R; r = R + .012; return (((u - .5) * w), -r * cos(a), r * sin(a)) if not stand else (((v - .5) * w), -r * cos(i * step + (u - .5) * h / R), -r * sin(i * step + (u - .5) * h / R))
        lathe_sol(grid(fn, 40, 40, a, g), .006)
def pod(par, a, loc=(0, 0, 0), rot=(0, 0, 0)):
    k = 1 / 25.4; e = empty(loc, rot, par); g = empty((0, 0, 22.05 * k), par=e)
    P = [(0,-20.6),(12.6,-20.6),(13.5,-21.25),(14,-21.4),(14.8,-21.95),(15.3,-22.05),(16.95,-22.05),(17.35,-21.95),(17.8,-21.65),(18.2,-21.15),(18.48,-20.3),(18.57,-19.5),(19.7,-6),(21.24,10.8),(21.4,11.2),(21.9,11.7),(22.14,12.1),(22.24,12.7),(22.8,20),(23,20.6),(23.4,20.93),(25,21.12),(25.32,21.25),(25.47,21.45),(25.5,21.75),(25.42,21.95),(25.2,22.05),(22.7,22.05)]
    w = M('pp', Base_Color=(.83, .835, .83), Roughness=.34, Subsurface_Weight=.35, Subsurface_Scale=.12, Subsurface_Radius=(1, .95, .9), Coat_Weight=.06); w.p(Roughness=w.rng(w.noise(7, 5), .3, .5)); w.bump(w.noise(90, 5), .004, .6, w.bump(w.noise(3, 3), .02, .35))
    lathe([(r * k, z * k) for r, z in P], w.m, g, 256)
    def lid(u, v):
        t = u * 2 * pi; r = v * 25.35; q = r / 25.35
        z = 22.25 + .42 * (1 - q * q) ** 2 + .12 * math.exp(-((r - 22.3) / .4) ** 2) + .05 * sin(72 * t) * math.exp(-((r - 23.9) / .75) ** 2) + .16 * noise.noise((r * .16 * cos(t), r * .16 * sin(t), 3.1)) * (1 - q ** 6) + (.05 * noise.noise((cos(t) * 5, sin(t) * 5, 7)) if r > 24.6 else 0)
        return (r * k * cos(t), r * k * sin(t), z * k)
    o = grid(lid, 720, 110, a, g)
    for i, l in enumerate(o.data.loops): c = o.data.vertices[l.vertex_index].co; o.data.uv_layers[0].data[i].uv = (.5 + c.x / 2.0, .5 + c.y / 2.0)
    foil = plain((.8, .81, .82), .28, Metallic=1).m; lathe([(25.38 * k, 22.24 * k), (25.4 * k, 22.12 * k), (22 * k, 22.1 * k)], foil, g, 256); return e
def rest(e):
    bpy.context.view_layer.update(); z = min((o.matrix_world @ v.co).z for o in bpy.data.objects if o.type == 'MESH' and e in (o.parent, o.parent and o.parent.parent) for v in o.data.vertices); e.location.z -= z; return e
LIE = 1.415   # a pod on its side sits on its rim and its base
def jar(par, a, w, h, fill):
    glass = plain((1, 1, 1), .02, Transmission_Weight=1, IOR=1.5).m
    out = smoothp([(0, 0), (1.32, 0), (1.45, .13), (1.45, 3.05), (1.42, 3.3), (1.2, 3.52), (1.2, 4.0)], 8); inn = smoothp([(1.1, 4.0), (1.1, 3.5), (1.31, 3.24), (1.34, 3.0), (1.34, .3), (1.2, .17), (0, .2)], 8); lathe(out + inn, glass, par, 200)
    if fill == 'caramel':
        s = M('caramel', Base_Color=(.50, .185, .03), Roughness=.16, Subsurface_Weight=.6, Subsurface_Scale=.25, Subsurface_Radius=(1, .45, .12), Coat_Weight=.4, Coat_Roughness=.05)
        lathe(smoothp([(0, .204), (1.198, .174), (1.3385, .304), (1.3385, 2.98), (1.31, 3.02), (0, 3.0)], 6), s.m, par, 200)
    else:
        s = M('nut', Roughness=.42, Coat_Weight=.15); f = s.noise(5, 6, .7); s.p(Base_Color=s.ramp(f, (.10, .035, .012), (.27, .105, .035), .3, .7)); s.bump(s.noise(9, 5, .6, sc=(1, 1, .35)), .03, .6); random.seed(4)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=18, radius=1); proto = bpy.context.object; proto.data.shade_smooth(); proto.data.materials.append(s.m)
        for v in proto.data.vertices: t = v.co.z; v.co.x *= (1 - .28 * t) ; v.co.y *= (1 - .28 * t); v.co *= 1 + .04 * noise.noise(v.co * 2.2)
        pts = []
        for lay in range(13):
            for ring, cnt in ((1.09, 16), (.72, 10), (.36, 5), (0, 1)):
                for i in range(cnt):
                    t = (i + lay * .5 + random.uniform(-.12, .12)) / cnt * 2 * pi; q = bpy.data.objects.new('n', proto.data); bpy.context.collection.objects.link(q); q.parent = par
                    q.location = (ring * cos(t), ring * sin(t), .42 + lay * .212 + random.uniform(-.03, .03)); z = random.uniform(.9, 1.06); q.scale = (.215 * z, .2 * z, .27 * z); q.rotation_euler = [random.uniform(0, 6.3) for _ in range(3)]
        bpy.data.objects.remove(proto)
    metal = plain((.70, .55, .29), .24, Metallic=1, Coat_Weight=.5, Coat_Roughness=.12); metal.bump(metal.noise(40, 3), .001, .4)
    def lidf(u, v, pr=smoothp([(0, 4.16), (1.0, 4.16), (1.06, 4.19), (1.24, 4.19), (1.33, 4.1), (1.33, 3.68), (1.36, 3.62), (1.3, 3.58)], 7)):
        t = v * (len(pr) - 1); i = min(int(t), len(pr) - 2); q = t - i; r = pr[i][0] * (1 - q) + pr[i + 1][0] * q; z = pr[i][1] * (1 - q) + pr[i + 1][1] * q; a_ = u * 2 * pi
        if 3.7 < z < 4.06 and r > 1.3: r += .007 * sin(a_ * 110)
        return (r * cos(a_), r * sin(a_), z)
    lathe_sol(grid(lidf, 880, 160, metal.m, par), .02)
    r = 1.4585; lathe_sol(grid(lambda u, v: (r * sin((u - .5) * w / r), -r * cos((u - .5) * w / r), 1.6 + (v - .5) * h), 120, 4, a, par), .006)
def carton(par, a, w, h, x=0, z=0):
    W, D, H, c = 8.2, 6.0, 5.4, card()
    def wob(o, amp=.035):
        s = o.modifiers.new('sd', 'SUBSURF'); s.subdivision_type = 'SIMPLE'; s.levels = s.render_levels = 5; t = bpy.data.textures.new('c', 'CLOUDS'); t.noise_scale = 2.4; d = o.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = amp; d.texture_coords = 'GLOBAL'; return o
    wob(box(W, D, H - .16, .06, c, (0, 0, (H - .16) / 2), par))
    for s in (-1, 1): f = wob(box(W - .03, D / 2 - .035, .15, .035, c, (0, s * (D / 4 + .008), H - .07), par), .03); f.rotation_euler.x = s * -.006
    tp = M('tape', Base_Color=(.52, .36, .19), Roughness=.2, Alpha=.6, Coat_Weight=.7, Coat_Roughness=.06); tp.bump(tp.noise(1.3, 3, .5, sc=(.5, 1.8, 1)), .02, .4)
    q = H + .045
    def tape(u, v):
        s = (v - .5) * (W + 4.2); e = W / 2 + .035; y = (u - .5) * 1.9; n = .012 * noise.noise((s * 1.4, y * 2, 0))
        if abs(s) <= e: return (s, y, q + n)
        k = abs(s) - e; return (math.copysign(e + min(k, .05) * .5 + abs(n) + .012, s), y, q - k)
    grid(tape, 24, 300, tp.m, par)
    lathe_sol(grid(lambda u, v: (x + (u - .5) * w, -D / 2 - .035 - .008 * noise.noise((u * 3, v * 3, 2)), H / 2 + z + (v - .5) * h), 40, 40, a, par), .006)
def panel(par, a, w, h, kind='grey'):
    W, H, T = 6.2, 6.8, .5
    if kind == 'grey': s = M('coat', Base_Color=(.42, .44, .45), Roughness=.42, Coat_Weight=.15); s.bump(s.noise(34, 2, .4), .006, .55); mt = s.m
    else: mt = steel()
    e = empty((0, 0, H / 2), par=par); box(W + .7, 1.6, H + .7, .1, mt, (0, 1.12, 0), e); box(W + .16, .1, H + .16, .03, plain((.012, .012, .013), .7).m, (0, .3, 0), e); box(W, T, H, .075, mt, (0, 0, 0), e, 6)
    st = steel(False)
    for i in (-1, 1):
        for j in (-1, 1):
            g = empty((i * (W / 2 - .5), -T / 2, j * (H / 2 - .5)), (pi / 2, 0, 0), e); lathe(smoothp([(0, .035), (.085, .035), (.1, .06), (.1, .12), (.19, .1), (.24, 0)], 5), st, g, 64)
            pts = [(cos(t * pi / 3) * .088, sin(t * pi / 3) * .088, .036) for t in range(6)]; mesh('hex', pts, [tuple(range(6))], None, [plain((.01, .01, .01), .6).m], False, g)
    lathe_sol(grid(lambda u, v: ((u - .5) * w, -T / 2 - .012, (v - .5) * h), 30, 30, a, e), .006)
def dots(par):
    cols = [(.62, .012, .018), (.9, .46, .008), (.012, .30, .085), (.012, .115, .50), (.88, .16, .008)]; mats = (liner(), edge(), kraft())
    at = [(-2.35, .9, .32), (.05, 1.35, .05), (2.45, .85, -.25), (-1.2, -1.75, .2), (1.45, -1.7, -.12)]
    for c, (x, y, r) in zip(cols, at):
        s = M('dot', Base_Color=c, Roughness=.38, Coat_Weight=.15); s.bump(s.noise(50, 3), .001, .5)
        e = empty((x, y, 0), (0, 0, r), par); R, C, W, D = 1.08, .5, 1.28, 1.0; ln, ed, kr = mats; g = empty((0, 0, R), par=e)
        grid(lambda u, v: ((v - .5) * W, R * cos(u * 2 * pi), R * sin(u * 2 * pi)), 160, 2, ln, g)
        for q in (-1, 1): grid(lambda u, v: (q * (W / 2 + .008 * noise.noise((v * 6, q, r))), (C + .08 + (R - C - .08) * v) * cos(u * 2 * pi), (C + .08 + (R - C - .08) * v) * sin(u * 2 * pi)), 160, 50, ed, g)
        lathe(smoothp([(C, -W / 2 - .02), (C + .08, -W / 2 - .02), (C + .08, W / 2 + .02), (C, W / 2 + .02), (C, -W / 2 - .02)], 3), kr, g, axis='x')
        for i in range(6):
            def fn(u, v, i=i): t, rr = u * 2 * pi, (.004 + v * .996) * D / 2; a_ = i * pi / 3 + .5 + rr * sin(t) / R; return (rr * cos(t), -(R + .012) * cos(a_), (R + .012) * sin(a_))
            lathe_sol(grid(fn, 72, 8, s.m, g), .006)

CUT = 'images/cut/%s.webp'
def hero(par):
    """what they sell, on one table"""
    m = (liner(), edge(), kraft()); A = lambda n, **k: art(CUT % n, **k)
    e = empty((-.2, .6, 0), (0, 0, -.42), par); roll(e, [A('fortinos'), A('fortinos-red')], 2.7, 2.7, 2.7, 1.5, 1.55, mats=m)
    small_roll(par, A('videojet'), 2.5, 1.98, 1.45, .75, (3.6, 1.9, 0), -.25, True, m)
    j = empty((-4.15, .55, 0), (0, 0, .16), par); jar(j, A('toms-food-markets'), 3.7, 1.88, 'caramel')
    rest(pod(par, art(CUT % 'crazy-cups-raspberry', True), (2.15, -2.1, 0), (LIE, 0, .12)))
    rest(pod(par, art(CUT % 'mucho-gusto', True), (4.25, -1.5, 0), (LIE, 0, .42)))
B = lambda n, **k: art(CUT % n, **k)
def shelf(par):
    m = (liner(), edge(), kraft())
    small_roll(par, B('fortinos-red'), 2.5, 2.5, 1.55, .75, (-1.75, .7, 0), .3, True, m); small_roll(par, B('toms-food-markets'), 1.9, 3.0, 1.55, .75, (1.75, .9, 0), -.2, True, m); small_roll(par, B('videojet'), 2.6, 2.05, 1.5, .75, (.15, -2.1, 0), .55, False, m)
def podset(n):
    def f(p):
        a = art(CUT % n, True); pod(p, a, (.9, .75, 0), (0, 0, .5)); rest(pod(p, a, (-.45, -1.15, 0), (LIE, 0, -.16)))
    return f
SPAN = {'jar-toms': 35, 'jar-fortinos': 35}   # degrees each way. a jar label is lost past this
SCENES = {
  'hero': (hero, dict(tilt=17, yaw=0, fit=.99)), 'shelf': (shelf, dict(tilt=22, yaw=0)),
  **{'pod-' + n: (podset(n), dict(tilt=26, yaw=0, fit=.95)) for n in ('crazy-cups-raspberry', 'crazy-cups-coconut', 'crazy-cups-cherry', 'brooklyn-bean', 'lake-lodge', 'mucho-gusto')},
  'roll-fortinos': (lambda p: roll(p, [B('fortinos')], 2.5, 2.5), dict(tilt=24, yaw=36)),
  'roll-fortinos-red': (lambda p: roll(p, [B('fortinos-red')], 2.5, 2.5), dict(tilt=24, yaw=36)),
  'roll-videojet': (lambda p: roll(p, [B('videojet')], 2.6, 2.05, tail=1.9), dict(tilt=24, yaw=36)),
  'jar-fortinos': (lambda p: jar(p, B('fortinos-gold'), 2.5, 2.5, 'nuts'), dict(tilt=9, yaw=-14, fit=.88)),
  'jar-toms': (lambda p: jar(p, B('toms-food-markets'), 3.9, 1.98, 'caramel'), dict(tilt=9, yaw=-14, fit=.88)),
  'carton-aventics': (lambda p: carton(p, B('aventics'), 2.4, 3.65, -1.9), dict(tilt=21, yaw=-32)),
  'carton-toms': (lambda p: carton(p, B('toms-food-markets'), 4, 2.03), dict(tilt=21, yaw=-32)),
  'carton-videojet': (lambda p: carton(p, B('videojet'), 3, 2.36, -1.6), dict(tilt=21, yaw=-32)),
  'panel-ground': (lambda p: panel(p, B('attention-earth-ground'), 3, 3.78), dict(tilt=5, yaw=-26)),
  'panel-sight-glass': (lambda p: panel(p, B('warning-sight-glass'), 2.95, 4.2), dict(tilt=5, yaw=-26)),
  'panel-carlon': (lambda p: panel(p, B('carlon-meter'), 3.4, 3.55, 'steel'), dict(tilt=5, yaw=-26)),
  'panel-videojet': (lambda p: panel(p, B('videojet'), 3.6, 2.84, 'steel'), dict(tilt=5, yaw=-26)),
  'dots': (dots, dict(tilt=27, yaw=-8)),
}
# ---------- studio ----------
def area(loc, sx, sy, power, col=(1, 1, 1), at=(0, 0, 0)):
    d = bpy.data.lights.new('a', 'AREA'); d.shape = 'RECTANGLE'; d.size, d.size_y, d.energy, d.color = sx, sy, power, col; o = bpy.data.objects.new('a', d); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def shoot(id):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; fn, o = SCENES[id]; wide = id == 'hero'
    top = empty(); fn(top); top.rotation_euler.z = 0; bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get(); V = [ob.matrix_world @ v.co for ob in bpy.data.objects if ob.type == 'MESH' for v in list(ob.data.vertices)[::max(1, len(ob.data.vertices) // 400)]]
    cx = (min(v.x for v in V) + max(v.x for v in V)) / 2; cy = (min(v.y for v in V) + max(v.y for v in V)) / 2
    for ob in bpy.data.objects:
        if ob.parent == top: ob.location.x -= cx; ob.location.y -= cy
    V = [Vector((v.x - cx, v.y - cy, v.z)) for v in V]; S = max(v.length for v in V); zc = max(v.z for v in V) / 2
    asp = 1.25 if wide else 1; t = math.radians(o['tilt']); yaw0 = math.radians(o['yaw']); cam = bpy.data.cameras.new('c'); cam.lens, cam.sensor_width = 85, 36; co = bpy.data.objects.new('c', cam); bpy.context.collection.objects.link(co); sc.camera = co
    f = Vector((0, cos(t), -sin(t))); up = Vector((0, sin(t), cos(t))); half = 18 / 85 * o.get('fit', .95); angs = [yaw0] if FRAMES == 1 else [yaw0 + math.radians(x) for x in range(-60, 61, 10)]
    lo, hi = S, S * 20
    def ext(d):
        L = [9, -9, 9, -9]
        for a in angs:
            ca, sa = cos(a), sin(a)
            for v in V:
                p = Vector((v.x * ca - v.y * sa, v.x * sa + v.y * ca, v.z - zc)); q = d + p.dot(f); x, y = p.x / q, p.dot(up) / q; L = [min(L[0], x), max(L[1], x), min(L[2], y), max(L[3], y)]
        return L
    for _ in range(26):
        d = (lo + hi) / 2; L = ext(d)
        if (L[1] - L[0]) / 2 < half and (L[3] - L[2]) / 2 < half / asp: hi = d
        else: lo = d
    L = ext(hi); co.location = Vector((0, 0, zc)) - f * hi; co.rotation_euler = f.to_track_quat('-Z', 'Y').to_euler(); cam.shift_x = (L[0] + L[1]) / 2 * 85 / 36; cam.shift_y = (L[2] + L[3]) / 2 * 85 / 36
    cam.dof.use_dof = True; cam.dof.focus_distance = hi - S * .35; cam.dof.aperture_fstop = 85 / 1000 / (S * .012)
    mesh('floor', [(-S * 9, -S * 9, 0), (S * 9, -S * 9, 0), (S * 9, S * 9, 0), (-S * 9, S * 9, 0)], [(0, 1, 2, 3)], None, [plain((.16, .19, .23), .5).m], False).is_shadow_catcher = True
    k = S * S; c = (0, 0, zc)
    area((-1.9 * S, -1.5 * S, 2.6 * S), 1.7 * S, 1.7 * S, 150 * k, (1, .975, .94), c); area((2.7 * S, -.5 * S, 1.3 * S), .7 * S, 2.4 * S, 46 * k, (.86, .93, 1), c); area((.3 * S, 2.7 * S, 2.3 * S), 2.8 * S, .8 * S, 95 * k, (.93, .97, 1), c)
    w = sc.world = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.42, .50, .60, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .42
    r = sc.render; r.engine = 'CYCLES'; r.resolution_x = SIZE; r.resolution_y = round(SIZE / asp); r.film_transparent = True; cy_ = sc.cycles; cy_.film_transparent_glass = True; cy_.film_transparent_roughness = .1
    P = bpy.context.preferences.addons['cycles'].preferences; P.compute_device_type = 'METAL'; P.get_devices()
    for d_ in P.devices: d_.use = d_.type == 'METAL'
    cy_.device = 'GPU'; cy_.samples = SPP; cy_.use_adaptive_sampling = True; cy_.adaptive_threshold = .012; cy_.use_denoising = True; cy_.denoiser = 'OPENIMAGEDENOISE'; cy_.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; cy_.max_bounces = 14; cy_.transmission_bounces = 12; cy_.transparent_max_bounces = 16; cy_.sample_clamp_indirect = 10; r.use_persistent_data = True
    sc.view_settings.view_transform = 'Khronos PBR Neutral'; sc.view_settings.exposure = float(os.environ.get('EXP', 0)); r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
    for i in range(FRAMES):
        top.rotation_euler.z = yaw0 + (math.radians(SPAN.get(id, 60) * (2 * i / (FRAMES - 1) - 1)) if FRAMES > 1 else 0); r.filepath = os.path.join(OUT, id, '%02d.png' % i) if FRAMES > 1 else os.path.join(OUT, id + '.png')
        if not os.path.exists(r.filepath): bpy.ops.render.render(write_still=True)
os.makedirs(OUT, exist_ok=True)
import time
done = lambda i: os.path.exists(os.path.join(OUT, i, '%02d.png' % (FRAMES - 1)) if FRAMES > 1 else os.path.join(OUT, i + '.png'))
for i in [i for i in IDS or SCENES if not done(i)]: t0 = time.time(); shoot(i); print('DONE', i, round(time.time() - t0, 1), flush=True)
