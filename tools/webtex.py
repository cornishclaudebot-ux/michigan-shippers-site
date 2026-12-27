"""One repeat of the foil web for press.py. It tiles along the run, so the web can travel forever.
python webtex.py OUTDIR  ->  web-h.png (height, 16 bit), web-c.png (ink with alpha)"""
import sys, numpy as np
from PIL import Image, ImageDraw
P, WW, S = 2.3, 12.5, 400; h, w = int(P * S), int(WW * S); rng = np.random.default_rng(7)
def noise(fx, fy, lo=0):
    # filtered in frequency space, so every edge wraps
    F = np.fft.rfft2(rng.standard_normal((h, w))); y = np.fft.fftfreq(h, 1 / S)[:, None]; x = np.fft.rfftfreq(w, 1 / S)[None]
    r = (y / fy) ** 2 + (x / fx) ** 2; n = np.fft.irfft2(F * np.exp(-r) * (1 - np.exp(-(x * x + y * y) / max(lo, 1e-6) ** 2) if lo else 1), (h, w)); return n / n.std()
H = .5 + .050 * noise(.9, .9) + .009 * noise(1.6, 22, 2) + .005 * noise(50, 50, 8)      # ripple, cross grain, tooth
yy, xx = np.mgrid[0:h, 0:w] / S; xx = xx - WW / 2
for i in range(5):
    r = np.hypot(xx - (i - 2) * P, yy - P / 2); H -= .11 * np.exp(-((r - 1.055) / .012) ** 2)      # die line round every lid
H -= .09 * np.exp(-(np.minimum(yy, P - yy) / .012) ** 2)                                     # score between rows
Image.fromarray((np.clip(H, 0, 1) * 65535).astype(np.uint16)).save(sys.argv[1] + '/web-h.png')
im = Image.new('RGBA', (w, h), (225, 230, 235, 0)); d = ImageDraw.Draw(im); X = lambda x: (x + WW / 2) * S; t = 5
ink = (226, 231, 236, 235)
for x in [(i - 2.5) * P for i in range(1, 5)]:                                                  # register crosses between lids
    cx, cy = X(x), 0
    for cy in (0, h): d.line((cx - 64, cy, cx + 64, cy), ink, t * 2); d.line((cx, cy - 64, cx, cy + 64), ink, t); d.ellipse((cx - 36, cy - 36, cx + 36, cy + 36), outline=ink, width=t)
for sx in (-1, 1):                                                                               # color control bar on both edges
    for k, c in enumerate([(0, 158, 224), (226, 0, 122), (255, 221, 0), (24, 24, 26), (236, 104, 60)]):
        cx, cy = X(sx * 5.98), h / 2 + (k - 2) * 76; d.rectangle((cx - 32, cy - 32, cx + 32, cy + 32), (*c, 255))
im.save(sys.argv[1] + '/web-c.png')
