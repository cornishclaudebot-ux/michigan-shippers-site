"""Cuts the white background off label art so it can sit on glass. Only white that touches the
edge of the picture goes; white paper inside a label stays. Needs Pillow.
   python3 tools/cut-labels.py      writes images/cut/<name>.webp"""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageChops
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'images')
FLAT = ['labels/' + n + '.png' for n in ('fortinos', 'fortinos-red', 'toms-food-markets', 'videojet', 'attention-earth-ground', 'carlon-meter', 'aventics', 'fortinos-gold', 'warning-sight-glass')]
ROUND = ['customers/' + n + '.jpg' for n in ('crazy-cups-raspberry', 'crazy-cups-coconut', 'crazy-cups-cherry', 'lake-lodge', 'brooklyn-bean', 'mucho-gusto')]
LIMIT = {'fortinos-gold': 253, 'warning-sight-glass': 253, 'aventics': 250, 'carlon-meter': 250, 'videojet': 200}   # how white counts as background
os.makedirs(os.path.join(ROOT, 'cut'), exist_ok=True)

for f in FLAT + ROUND:
    name = os.path.splitext(os.path.basename(f))[0]
    im = Image.open(os.path.join(ROOT, f)).convert('RGB')
    if im.width > 760: im = im.resize((760, round(im.height * 760 / im.width)), Image.LANCZOS)
    pad = Image.new('RGB', (im.width + 8, im.height + 8), 'white'); pad.paste(im, (4, 4)); im = pad
    r, g, b = im.split()
    white = ImageChops.darker(ImageChops.darker(r, g), b).point(lambda v, t=LIMIT.get(name, 236): 255 if v >= t else 0)
    ImageDraw.floodfill(white, (0, 0), 128)
    label = white.point(lambda v: 0 if v == 128 else 255)
    box = label.getbbox(); S = 4
    if f in ROUND:                       # a lid is a true circle, so draw one
        m = Image.new('L', (im.width * S, im.height * S), 0)
        ImageDraw.Draw(m).ellipse([(box[0] + 2) * S, (box[1] + 2) * S, (box[2] - 2) * S, (box[3] - 2) * S], fill=255)
    else:                                # smooth the edge and pull it in past the white fringe
        m = label.resize((im.width * S, im.height * S), Image.BICUBIC).filter(ImageFilter.GaussianBlur(5)).point(lambda v: 255 if v > 150 else 0).filter(ImageFilter.MinFilter(7))
    im.putalpha(m.resize(im.size, Image.LANCZOS))
    im = im.crop(im.getchannel('A').getbbox())
    im.thumbnail((680, 680), Image.LANCZOS)
    im.save(os.path.join(ROOT, 'cut', name + '.webp'), quality=88, method=6)
    print(name, im.size)
