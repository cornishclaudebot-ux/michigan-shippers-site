"""Turns studio.py output into the pictures pages use. Needs Pillow and numpy.
   python3 tools/pack-renders.py STILLS_FOLDER [TURNS_FOLDER]"""
import sys, os, glob
import numpy as np
from PIL import Image
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'images', '3d')
def feather(i):
    """fade the cast shadow to nothing before the picture ends, or its edge shows as a box on the glass"""
    p = np.asarray(i).astype(np.float32); a = p[..., 3] / 255; h, w = a.shape; y, x = np.mgrid[0:h, 0:w]
    d = np.minimum(np.minimum(x, w - 1 - x) / w, np.minimum(y, h - 1 - y) / h); f = np.clip(d / .2, 0, 1); f = f * f * (3 - 2 * f)
    shadow = np.clip((34 - p[..., :3].max(-1)) / 22, 0, 1) * np.clip((.985 - a) / .03, 0, 1)   # near black and see through
    p[..., 3] = 255 * (a * (1 - shadow) + np.clip((a - .1) / .9, 0, 1) * f * shadow); return Image.fromarray(p.round().astype(np.uint8), 'RGBA')
def solid(i): return i.getchannel('A').point(lambda v: 255 if v > 250 else 0).getbbox()   # the product, without its shadow
def around(boxes, size, pad=.05):
    """one crop for a whole set, so the product fills the frame and never jumps between angles"""
    l, t, r, b = min(x[0] for x in boxes), min(x[1] for x in boxes), max(x[2] for x in boxes), max(x[3] for x in boxes); p = round(pad * max(r - l, b - t))
    return max(0, l - p), max(0, t - p), min(size[0], r + p), min(size[1], b + p)
def save(i, dst, w):
    i = feather(i)
    if i.width > w: i = i.resize((w, round(i.height * w / i.width)), Image.LANCZOS)
    os.makedirs(os.path.dirname(dst), exist_ok=True); i.save(dst, quality=82, alpha_quality=85, method=5)
load = lambda f: Image.open(f).convert('RGBA')
for f in glob.glob(sys.argv[1] + '/*.png'):
    n = os.path.basename(f)[:-4]; save(load(f), f'{out}/{n}.webp', 1100 if n == 'hero' else 700)
for d in glob.glob(sys.argv[2] + '/*') if len(sys.argv) > 2 else []:
    fs = sorted(glob.glob(d + '/*.png'))
    if len(fs) != 25: print('skipped, not 25 angles:', d); continue
    ims = [load(f) for f in fs]; box = around([solid(i) for i in ims], ims[0].size)
    for f, i in zip(fs, ims): save(i.crop(box), f"{out}/{os.path.basename(d)}/{os.path.basename(f)[:-4]}.webp", 640)
