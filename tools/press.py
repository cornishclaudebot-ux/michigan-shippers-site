"""Full screen hero: printed foil lids running over steel rollers. python press.py OUT.png W H SAMPLES CAM"""
import sys, os
OUTF, W, H, SP, CAM = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), os.environ.get('STUDIO', 'studio.py'))).read().split('\ndef shoot(')[0]
sys.argv = ['x', '/tmp/x', '100', '1', '1']; exec(src)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
LANES = ['crazy-cups-raspberry', 'mucho-gusto', 'crazy-cups-coconut', 'brooklyn-bean', 'crazy-cups-cherry']
D, P = 2.0, 2.3; WW = P * 5 + .5
C = [(24, 11.5, 0, 0), (9.5, 8.2, 1.7, 1), (4.2, 3.1, 1.25, -1), (-1.6, 5.2, 1.7, 1), (-19, -1.2, 0, 0)]
seg = []; th = []
for (a, b, r, t), (a2, b2, r2, t2) in zip(C, C[1:]):
    dx, dz = a2 - a, b2 - b; L = math.hypot(dx, dz); th.append(math.atan2(dz, dx) - math.asin((t2 * r2 - t * r) / L))
at = lambda c, q: (c[0] + c[3] * c[2] * math.sin(q), c[1] - c[3] * c[2] * math.cos(q))
for i, q in enumerate(th):
    p, e = at(C[i], q), at(C[i + 1], q); seg.append(('l', p, e, q, math.hypot(e[0] - p[0], e[1] - p[1])))
    if i + 1 < len(th):
        dq = (th[i + 1] - q + pi) % (2 * pi) - pi; seg.append(('a', C[i + 1], q, dq, abs(dq) * C[i + 1][2]))
TOT = sum(s[4] for s in seg)
def pos(s, lift=0):
    for g in seg:
        if s <= g[4] or g is seg[-1]:
            k = s / g[4]
            if g[0] == 'l': y, z, q = g[1][0] + (g[2][0] - g[1][0]) * k, g[1][1] + (g[2][1] - g[1][1]) * k, g[3]
            else: q = g[2] + g[3] * k; y, z = at(g[1], q)
            return y + math.sin(q) * lift, z - math.cos(q) * lift
        s -= g[4]
def rib(s0, s1, x0, x1, lift, mat, nu, nv):
    return grid(lambda u, v: (x0 + (x1 - x0) * u, *pos(s1 + (s0 - s1) * v, lift)), nu, nv, mat)
f = M('foil', Base_Color=(.80, .81, .83), Metallic=1, Roughness=.27); n = f.noise(5, 5, .6); f.p(Roughness=f.rng(f.noise(40, 4), .2, .36)); f.bump(n, .01, .35)
rib(0, TOT, -WW / 2, WW / 2, 0, f.m, 60, 1400)
mats = [art(CUT % l, True) for l in LANES]
LAB = []
def labels(off):
    for o in LAB: bpy.data.meshes.remove(o.data)
    LAB.clear(); s = .8 - P + off
    while s < TOT + P:
        for i, m in enumerate(mats): x = (i - 2) * P; LAB.append(rib(s, s + D, x - D / 2, x + D / 2, .012, m, 32, 44))
        s += P
labels(0)
st = steel(); dark = M('dk', Base_Color=(.018, .022, .028), Roughness=.45, Metallic=.5).m
def cyl(y, z, r, half, m, seg_=200, bev=.06): o = lathe(smoothp([(0, -half), (r - bev, -half), (r, -half + bev), (r, half - bev), (r - bev, half), (0, half)], 3), m, None, seg_, axis='x'); o.location = (0, y, z); return o
for y, z, r, t in C[1:-1]: cyl(y, z, r - .012, WW / 2 + .5, st); cyl(y, z, .42, WW / 2 + 1.9, st)
cyl(9.6, 11.9, 1.45, WW / 2 + .5, M('rub', Base_Color=(.02, .02, .022), Roughness=.55).m); cyl(9.6, 11.9, .42, WW / 2 + 1.9, st)   # rubber nip roller
paint = plain((.045, .10, .17), .38, Coat_Weight=.3).m
for sx in (-1, 1):
    b = box(.7, 22, 15, .12, paint, (sx * (WW / 2 + 1.7), 5.5, 5.5))
    for y, z, r, t in C[1:-1] + [(9.6, 11.9, 1, 1)]: cap = cyl(y, z, .95, .5, st, 6 if False else 120); cap.location.x = sx * (WW / 2 + 1.45)
mesh('floor', [(-80, -60, -2.4), (80, -60, -2.4), (80, 80, -2.4), (-80, 80, -2.4)], [(0, 1, 2, 3)], None, [M('fl', Base_Color=(.012, .02, .032), Roughness=.32).m], False)
area((-10, -9, 19), 12, 5, 5200, (1, .96, .9), (0, 0, 4)); area((13, -12, 12), 3, 14, 2300, (.72, .86, 1), (0, 0, 4)); area((0, 17, 21), 18, 4, 5200, (.8, .9, 1), (0, 3, 4)); area((-22, 8, 9), 4, 14, 1500, (.45, .68, 1), (0, 4, 5))
w = sc.world = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.03, .055, .09, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .6
cams = {'wide': ((-9.5, -23, 13.5), (-4.6, 0, 3.6), 48, 21), 'tall': ((-6.5, -24, 14.5), (.1, 0, 4.9), 66, 22.5)}
loc, look, mm, foc = cams[CAM]; cam = bpy.data.cameras.new('c'); cam.lens, cam.sensor_width = mm, 36; cam.sensor_fit = 'HORIZONTAL'; co = bpy.data.objects.new('c', cam); bpy.context.collection.objects.link(co); sc.camera = co
co.location = loc; co.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); cam.dof.use_dof = True; cam.dof.focus_distance = foc; cam.dof.aperture_fstop = float(os.environ.get('F', .06)); cam.dof.aperture_blades = 9
r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = W, H; cy_ = sc.cycles
pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices()
for d_ in pr.devices: d_.use = d_.type == 'METAL'
cy_.device = 'GPU'; cy_.samples = SP; cy_.use_adaptive_sampling = True; cy_.adaptive_threshold = .015; cy_.use_denoising = True; cy_.denoiser = 'OPENIMAGEDENOISE'; cy_.max_bounces = 10; cy_.sample_clamp_indirect = 8
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = float(os.environ.get('EXP', 0)); r.image_settings.file_format = 'PNG'; r.use_persistent_data = True
N = int(os.environ.get('N', 0))
if not N: r.filepath = os.path.abspath(OUTF); bpy.ops.render.render(write_still=True); print('OK')
else:
    os.makedirs(OUTF, exist_ok=True)
    for k in range(N):
        p = os.path.abspath(f'{OUTF}/{k:03d}.png')
        if os.path.exists(p): continue
        labels(P * k / N); cy_.seed = k; r.filepath = p; bpy.ops.render.render(write_still=True); print('F', k, flush=True)
    print('OK')
