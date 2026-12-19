#!/usr/bin/env python3
"""Aventurs — corta una grilla 4x4 de objetos en estilo B (Higgsfield) en 16 PNG.

Uso:
  python3 tools/objetos-b.py grilla.png id1,id2,...,id16 [grilla2.png ids2 ...] [--alfa=110] [--fino=id,id]
  python3 tools/objetos-b.py --lista     (actualiza js/core/objetos-b.js)

Cada celda (192 px en una imagen de 768) se pasa por rembg (isnet-general-use),
se recorta al dibujo, se centra en un cuadro de 96x96 (lado mayor al 90%)
y se guarda en assets/objetos-b/<id>.png con 128 colores.
Un id vacío ("-") salta esa celda.
--suave (v3.229.0): bordes suaves y todos los colores (no pixelado), --tam=128 cambia el tamaño.
"""
import sys, os, io
from PIL import Image
import numpy as np
from scipy import ndimage

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'assets', 'objetos-b')
solo = set()
sinhalo = set()
escala = {}
SIZE = 96
SUAVE = False

def fondo(px):
    """Máscara del fondo: píxeles parecidos al gris de las esquinas y conectados al borde."""
    h, w, _ = px.shape
    esq = np.concatenate([px[:6, :6].reshape(-1, 3), px[:6, -6:].reshape(-1, 3), px[-6:, :6].reshape(-1, 3), px[-6:, -6:].reshape(-1, 3)])
    bg = np.median(esq, axis=0)
    cerca = np.abs(px - bg).max(axis=2) < 14
    lab, _ = ndimage.label(cerca)
    borde = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    # huecos grandes del mismo gris (entre el arco y la cuerda, dentro de un anillo) también son fondo
    sizes = ndimage.sum(cerca, lab, range(1, lab.max() + 1))
    borde |= {i + 1 for i, v in enumerate(sizes) if v >= 250}
    return np.isin(lab, list(borde))


def halo(px):
    """Fondo + brillos: píxeles grises/blanquecinos (poco color, no más oscuros que el fondo)
    conectados al borde. El contorno oscuro de cada objeto corta el relleno."""
    esq = np.concatenate([px[:6, :6].reshape(-1, 3), px[:6, -6:].reshape(-1, 3), px[-6:, :6].reshape(-1, 3), px[-6:, -6:].reshape(-1, 3)])
    bg = np.median(esq, axis=0).mean()
    sat = px.max(axis=2) - px.min(axis=2)
    luz = px.mean(axis=2)
    claro = (sat < 22) & (luz > bg - 8)
    lab, _ = ndimage.label(claro)
    borde = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    return np.isin(lab, list(borde))


def rayas(a, px):
    """Líneas de la grilla que cayeron adentro de la celda: tiras grises finitas (≤4 px) y largas (≥50 px)."""
    gris = (px.max(axis=2) - px.min(axis=2)) < 22
    m = a & gris
    out = np.zeros_like(a)
    for largo, ancho in (((1, 50), (5, 1)), ((50, 1), (1, 5))):
        tira = ndimage.binary_opening(m, structure=np.ones(largo))
        grueso = ndimage.binary_opening(tira, structure=np.ones(ancho))
        out |= tira & ~grueso
    # solo cerca del borde de la celda (donde caen las líneas corridas de la grilla)
    h, w = a.shape
    cerca = np.zeros_like(a)
    cerca[:22, :] = cerca[-22:, :] = True
    cerca[:, :22] = cerca[:, -22:] = True
    return ndimage.binary_dilation(out & cerca, iterations=1) & gris


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    opts = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--') and '=' in a)
    alfa = int(opts.get('alfa', 110))
    fino = set(opts.get('fino', '').split(','))
    global solo, escala, SIZE, SUAVE
    SIZE = int(opts.get('tam', SIZE))
    SUAVE = '--suave' in sys.argv
    # --escala=id:0.7,id2:0.8 achica el dibujo (pociones menores más chicas que las mayores)
    escala = {k: float(v) for k, v in (x.split(':') for x in opts.get('escala', '').split(',') if ':' in x)}
    solo = set(opts.get('solo-rembg', '').split(','))
    global sinhalo
    sinhalo = set(opts.get('sin-halo', '').split(','))  # ids donde el fondo no es gris parejo
    from rembg import remove, new_session
    ses = new_session('isnet-general-use')
    for grid, ids in zip(args[0::2], args[1::2]):
        cortar(grid, ids.split(','), ses, remove, alfa, fino)


def cortar(grid, ids, ses, remove, alfa, fino):
    img = Image.open(grid).convert('RGB')
    n = 4
    cw, ch = img.width // n, img.height // n
    os.makedirs(OUT, exist_ok=True)
    for k, iid in enumerate(ids):
        if not iid or iid == '-':
            continue
        r, c = divmod(k, n)
        pad = 4  # saca las líneas de la grilla
        cell = img.crop((c * cw + pad, r * ch + pad, (c + 1) * cw - pad, (r + 1) * ch - pad))
        cut = remove(cell, session=ses).convert('RGBA')
        lim = 30 if iid in fino else alfa
        a = np.array(cut.getchannel('A')) > lim
        # además: lo que NO es fondo gris conectado al borde también es dibujo
        # (rembg a veces se come el relleno de cosas blancas: colmillos, perlas, huesos)
        if iid not in solo:
            a |= ~fondo(np.array(cell).astype(int))
        # brillos y auras claras alrededor del dibujo (sobre el gris del fondo) también son fondo
        if iid not in sinhalo:  # --sin-halo=ids: hojas de acero, vidrio y plata (grises como el fondo)
            a &= ~halo(np.array(cell).astype(int))
        a = ndimage.binary_opening(a, iterations=1)
        a &= ~rayas(a, np.array(cell).astype(int))
        # las líneas de la grilla quedan pegadas al borde de la celda: se borra una franja
        a[:8, :] = False; a[-8:, :] = False; a[:, :8] = False; a[:, -8:] = False
        lab, nl = ndimage.label(a)
        if nl > 1:  # saca motitas sueltas
            sizes = ndimage.sum(a, lab, range(1, nl + 1))
            keep = [i + 1 for i, v in enumerate(sizes) if v >= max(40, sizes.max() * 0.02)]
            a = np.isin(lab, keep)
        if SUAVE:
            suave(cell, a, iid)
            continue
        # colores de la imagen original (rembg pone negro donde cree que es fondo)
        cut = cell.convert('RGBA')
        cut.putalpha(Image.fromarray((a * 255).astype('uint8')))
        box = cut.getchannel("A").getbbox()
        if not box:
            print('vacío:', iid)
            continue
        cut = cut.crop(box)
        w, h = cut.size
        f = (SIZE * 0.9 * escala.get(iid, 1)) / max(w, h)
        cut = cut.resize((max(1, round(w * f)), max(1, round(h * f))), Image.LANCZOS)
        al = cut.getchannel('A').point(lambda v: 255 if v > 128 else 0)
        rgb = cut.convert('RGB').quantize(128, method=Image.MEDIANCUT).convert('RGB')
        cut = rgb.convert('RGBA'); cut.putalpha(al)
        out = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
        out.paste(cut, ((SIZE - cut.width) // 2, (SIZE - cut.height) // 2), cut)
        out.save(os.path.join(OUT, iid + '.png'), optimize=True)
        print('ok', iid)


def suave(cell, a, iid):
    """v3.229.0: recorte sin pixelado. Los colores del borde se estiran hacia afuera
    (así el borde suave no mezcla gris del fondo) y la máscara se difumina apenas."""
    px = np.array(cell.convert('RGB'))
    _, (iy, ix) = ndimage.distance_transform_edt(~a, return_indices=True)
    px = px[iy, ix]  # cada píxel de afuera toma el color del dibujo más cercano
    al = ndimage.gaussian_filter(a.astype(float) * 255, 1.0)
    al[al < 10] = 0
    img = Image.fromarray(px.astype('uint8')).convert('RGBA')
    img.putalpha(Image.fromarray(al.clip(0, 255).astype('uint8')))
    box = img.getchannel('A').getbbox()
    if not box:
        print('vacío:', iid); return
    img = img.crop(box)
    w, h = img.size
    f = (SIZE * 0.9 * escala.get(iid, 1)) / max(w, h)
    img = img.resize((max(1, round(w * f)), max(1, round(h * f))), Image.LANCZOS)
    out = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
    out.paste(img, ((SIZE - img.width) // 2, (SIZE - img.height) // 2))
    out.save(os.path.join(OUT, iid + '.png'), optimize=True)
    print('ok', iid)

if __name__ == '__main__' and '--lista' not in sys.argv:
    main()


def lista():
    """Reescribe js/core/objetos-b.js con los ids que hay en assets/objetos-b/."""
    ids = sorted(f[:-4] for f in os.listdir(OUT) if f.endswith('.png'))
    path = os.path.join(ROOT, 'js', 'core', 'objetos-b.js')
    src = open(path, encoding='utf8').read()
    a = src.index('/*IDS*/') + len('/*IDS*/')
    b = src.index('/*FIN*/')
    body = "'" + ' '.join(ids) + "'"
    open(path, 'w', encoding='utf8').write(src[:a] + body + src[b:])
    print(len(ids), 'objetos en la lista')


if __name__ == '__main__' and '--lista' in sys.argv:
    lista()
