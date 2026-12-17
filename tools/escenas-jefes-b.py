"""Piezas de escena de jefes en estilo B (pixel art apagado), dibujadas con código.
Uso: python3 tools/escenas-jefes-b.py  -> assets/escenas-b/*.png"""
import random
from PIL import Image, ImageDraw
OUT = 'assets/escenas-b/'
Z = 3  # cada pixel del dibujo = 3 px

def up(im, z=Z):
    return im.resize((im.width * z, im.height * z), Image.NEAREST)

def strip(frames):
    w, h = frames[0].size
    s = Image.new('RGBA', (w * len(frames), h))
    for i, f in enumerate(frames): s.paste(f, (i * w, 0))
    return s

def rgba(h, a=255):
    h = h.lstrip('#'); return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)

# ---------- grietas ----------
def crack_path(rng, w, h):
    pts, y = [], h // 2
    for x in range(1, w - 1):
        if rng.random() < .45: y += rng.choice((-1, 1))
        y = max(2, min(h - 3, y)); pts.append((x, y))
    return pts

def crack(seed, core, inner, rim, light, w=64, h=12):
    rng = random.Random(seed); im = Image.new('RGBA', (w, h)); px = im.load()
    pts = crack_path(rng, w, h)
    branches = []
    for _ in range(3):
        x0, y0 = pts[rng.randrange(8, w - 12)]; d = rng.choice((-1, 1)); y = y0
        for x in range(x0, min(w - 2, x0 + rng.randint(5, 10))):
            if rng.random() < .6: y += d
            if 1 <= y < h - 1: branches.append((x, y))
    for x, y in pts + branches:  # borde
        for dx, dy, c in ((0, -1, rim), (0, 1, light), (-1, 0, rim), (1, 0, rim)):
            if px[x + dx, y + dy][3] == 0: px[x + dx, y + dy] = c
    thick = set()
    for i, (x, y) in enumerate(pts):  # el centro es más ancho
        t = min(i, len(pts) - i)
        if t > 8: thick.add((x, y + 1))
    for x, y in pts + branches + list(thick): px[x, y] = core
    if inner:
        for i, (x, y) in enumerate(pts):
            if min(i, len(pts) - i) > 6 and i % 3: px[x, y] = inner
    return up(im)

DARK = dict(core=rgba('1a120c'), inner=None, rim=rgba('3a2c20', 150), light=rgba('c8b08a', 110))
HOT = dict(core=rgba('b4501e'), inner=rgba('f0a648'), rim=rgba('3a160c', 200), light=rgba('e07a2a', 120))
for k in range(4):
    crack(10 + k, **DARK).save(f'{OUT}grieta-{k}.png')
    crack(10 + k, **HOT).save(f'{OUT}grieta-roja-{k}.png')

# ---------- ojos de Cthulhu (tira: cerrado, medio, abierto, mira izq, mira der) ----------
def eye(open_, look, iris, iris2, glow):
    w, h = 26, 14; im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im)
    cx, cy = w // 2, h // 2
    lid = rgba('1c2a22')
    if open_ == 0:
        d.line([(3, cy), (w - 4, cy)], fill=lid); d.line([(6, cy + 1), (w - 7, cy + 1)], fill=rgba('0c140e'))
        for x in (7, 11, 15, 19): im.putpixel((x, cy + 2), rgba('0c140e'))
        return up(im)
    ry = 2 if open_ == 1 else 5
    d.ellipse([cx - 11 - 2, cy - ry - 2, cx + 11 + 1, cy + ry + 2], fill=rgba(glow, 70))
    d.ellipse([cx - 11, cy - ry, cx + 11 - 1, cy + ry], fill=rgba(iris2))
    d.ellipse([cx - 9 + look, cy - ry + 1, cx + 8 + look, cy + ry - 1], fill=rgba(iris))
    d.line([(cx + look, cy - ry + 1), (cx + look, cy + ry - 1)], fill=rgba('060806'))
    if ry > 3: d.line([(cx + look - 1, cy - 2), (cx + look - 1, cy + 2)], fill=rgba('060806'))
    if ry > 3: im.putpixel((cx + look + 3, cy - 2), rgba('f4f8e0'))
    d.arc([cx - 12, cy - ry - 1, cx + 11, cy + ry + 1], 180, 360, fill=lid)
    d.arc([cx - 12, cy - ry - 1, cx + 11, cy + ry + 1], 0, 180, fill=rgba('0c140e'))
    return up(im)

for name, iris, iris2, glow in (('ojo', 'c8d86a', '5a7a2e', 'a0d060'), ('ojo-rojo', 'e0704a', '7a2a1c', 'e05030')):
    strip([eye(0, 0, iris, iris2, glow), eye(1, 0, iris, iris2, glow), eye(2, 0, iris, iris2, glow),
           eye(2, -3, iris, iris2, glow), eye(2, 3, iris, iris2, glow)]).save(f'{OUT}{name}.png')

# ---------- libros del archimago (2 cuadros, hojas que se mueven) ----------
def book(cover, cover2, flap):
    w, h = 20, 14; im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im)
    d.polygon([(1, 5), (10, 7), (19, 5), (19, 12), (10, 13), (1, 12)], fill=rgba(cover2))
    d.polygon([(2, 4), (10, 6), (18, 4), (18, 11), (10, 12), (2, 11)], fill=rgba(cover))
    page, page2 = rgba('d8ccae'), rgba('b0a488')
    d.polygon([(3, 4 - flap), (10, 6), (10, 11), (3, 10)], fill=page)
    d.polygon([(10, 6), (17, 4 - flap), (17, 10), (10, 11)], fill=page2)
    for y in (6, 8): d.line([(4, y - flap // 2), (8, y + 1)], fill=rgba('8a7e66')); d.line([(12, y + 1), (16, y - flap // 2)], fill=rgba('8a7e66'))
    d.line([(10, 6), (10, 12)], fill=rgba('5a4e3c'))
    return up(im)
for name, c, c2 in (('libro-rojo', '6e3028', '3e1a16'), ('libro-azul', '2e3e6a', '1a2240')):
    strip([book(c, c2, 0), book(c, c2, 2)]).save(f'{OUT}{name}.png')

# ---------- velas ----------
def flame(d, x, y, f):
    d.point([(x, y - 3 - f)], fill=rgba('e8a040', 200))
    d.line([(x, y - 2), (x, y)], fill=rgba('f0b858'))
    d.point([(x - 1 + f, y - 1)], fill=rgba('d8782c'))
    d.point([(x, y)], fill=rgba('fff0b8'))

def candelabra(f):
    w, h = 18, 28; im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im)
    metal, metal2 = rgba('6a5a44'), rgba('3a3024')
    d.line([(9, 12), (9, 26)], fill=metal); d.line([(8, 13), (8, 26)], fill=metal2)
    d.rectangle([5, 25, 12, 27], fill=metal2); d.line([(6, 25), (11, 25)], fill=metal)
    d.line([(2, 14), (16, 14)], fill=metal); d.line([(2, 15), (16, 15)], fill=metal2)
    for x, top in ((3, 8), (9, 5), (15, 8)):
        d.rectangle([x - 1, top, x, 13], fill=rgba('c8bc9c')); d.line([(x, top), (x, 13)], fill=rgba('8e8468'))
        flame(d, x, top - 1, (f + x) % 2)
    return up(im)
strip([candelabra(0), candelabra(1)]).save(f'{OUT}candelabro.png')

def candle(f):
    w, h = 8, 20; im = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im)
    d.rectangle([2, 8, 5, 19], fill=rgba('c8bc9c')); d.line([(5, 8), (5, 19)], fill=rgba('8e8468'))
    d.line([(2, 8), (2, 11)], fill=rgba('e0d6bc')); d.point([(3, 9)], fill=rgba('e0d6bc'))
    flame(d, 3, 6, f); flame(d, 4, 6, 1 - f)
    return up(im)
strip([candle(0), candle(1)]).save(f'{OUT}vela.png')
print('ok')
