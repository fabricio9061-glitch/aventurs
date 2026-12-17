#!/usr/bin/env python3
"""Corta una grilla 4x4 de íconos (768 px, de Higgsfield) en 16 PNG de 64x64 con fondo transparente.

Uso: python3 tools/iconos-ui-b.py grilla.png salida/ id1 id2 ... id16   ("-" salta una celda)
Usa rembg (isnet-general-use) para sacar el fondo gris.
"""
import sys, os
from PIL import Image
from rembg import remove, new_session

src, out, ids = sys.argv[1], sys.argv[2], sys.argv[3:]
os.makedirs(out, exist_ok=True)
img = Image.open(src).convert('RGB')
cell = img.width // 4
session = new_session('isnet-general-use')
for i, name in enumerate(ids):
    if name == '-':
        continue
    r, c = divmod(i, 4)
    m = 10  # deja afuera las líneas de la grilla
    tile = img.crop((c * cell + m, r * cell + m, (c + 1) * cell - m, (r + 1) * cell - m))
    big = tile.resize((tile.width * 2, tile.height * 2), Image.LANCZOS)
    cut = remove(big, session=session).resize(tile.size, Image.LANCZOS)
    a = cut.getchannel('A').point(lambda v: 255 if v > 110 else 0)
    cut.putalpha(a)
    box = a.getbbox()
    if not box:
        print('vacío', name); continue
    cut = cut.crop(box)
    s = max(cut.size)
    sq = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    sq.paste(cut, ((s - cut.width) // 2, (s - cut.height) // 2))
    sq = sq.resize((60, 60), Image.LANCZOS)
    fin = Image.new('RGBA', (64, 64), (0, 0, 0, 0))
    fin.paste(sq, (2, 2))
    a = fin.getchannel('A').point(lambda v: 255 if v > 110 else 0)
    rgb = fin.convert('RGB').quantize(96).convert('RGBA')
    rgb.putalpha(a)
    rgb.save(os.path.join(out, name + '.png'), optimize=True)
    print('ok', name)
