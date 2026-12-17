"""Anima una imagen quieta de assets/efectos-b en una tira de cuadros, sin IA.
Uso: python3 tools/efectos-b-animar.py <center|seal|up|down|fly|roll> entrada.png salida.png
  center: golpes, pasivas, estados · seal: círculos · up: escudos · down: columnas · fly: proyectiles · roll: rayos
Después poner la cantidad de cuadros en LIST de js/views/efectos-b.js (id:N)."""
import sys, math, numpy as np
from PIL import Image
rng = np.random.default_rng(7)
def load(p): return np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)
def scaled(a, s):
    H, W = a.shape[:2]; im = Image.fromarray(a.astype(np.uint8), 'RGBA')
    w, h = max(1, round(W*s)), max(1, round(H*s)); im = im.resize((w, h), Image.NEAREST)
    out = Image.new('RGBA', (W, H)); out.paste(im, ((W-w)//2, (H-h)//2)); return np.asarray(out).astype(np.float32)
def blocks(H, W, b=6):
    n = rng.random(((H+b-1)//b, (W+b-1)//b)); return np.kron(n, np.ones((b, b)))[:H, :W]
def radial(H, W):
    y, x = np.mgrid[0:H, 0:W]; r = np.hypot(x-W/2, y-H/2); return r / r.max()
def angle(H, W):
    y, x = np.mgrid[0:H, 0:W]; return (np.arctan2(y-H/2, x-W/2) + math.pi) / (2*math.pi)
def bright(a, k):
    o = a.copy(); o[..., :3] = np.clip(o[..., :3]*k + (k-1)*40, 0, 255); return o
def mask(a, m):
    o = a.copy(); o[..., 3] *= m; return o
def burst(a, mode):
    H, W = a.shape[:2]; R = radial(H, W); N = blocks(H, W); A = angle(H, W); Y = np.mgrid[0:H, 0:W][0]/H
    fr = []
    if mode == 'seal':      # el círculo se dibuja girando
        for t in (.25, .5, .75, 1.0): fr.append(bright(mask(a, (A <= t).astype(float)), 1.0 + .15*(t == 1)))
    elif mode == 'up':      # aparece de abajo hacia arriba (escudos, columnas de suelo)
        for t in (.3, .55, .8, 1.0): fr.append(mask(a, (Y >= 1-t).astype(float)))
    elif mode == 'down':    # cae de arriba (columnas de luz)
        for t in (.3, .55, .8, 1.0): fr.append(mask(a, (Y <= t).astype(float)))
    else:                   # sale del centro
        for s in (.35, .6, .85, 1.0): fr.append(scaled(mask(a, (R <= s*1.2).astype(float)), .55 + .45*s))
    fr.append(bright(a, 1.18)); fr.append(a)
    for t in (.35, .7):     # se deshace en cuadraditos, de afuera hacia adentro
        fr.append(scaled(mask(a, (N*0.6 + R*0.4 > t).astype(float)), 1.0 + .06*t))
    return fr
def flicker(a, n=4):        # proyectiles: la cola tiembla y titila
    H, W = a.shape[:2]; fr = []
    for i in range(n):
        o = a.copy(); tail = np.zeros((H, W)); tail[:, :int(W*.55)] = 1
        N = blocks(H, W, 4); o[..., 3] *= np.where(tail > 0, np.where(N > .25, 1, .35), 1)
        o = np.roll(o, [0, 1, 0, -1][i], axis=0) * 0 + np.where(tail[..., None] > 0, np.roll(o, [0, 1, 0, -1][i], axis=0), o)
        fr.append(bright(o, 1 + .08*(i % 2)))
    return fr
def roll(a, n=4):           # rayos: el dibujo corre a lo largo
    W = a.shape[1]; return [bright(np.roll(a, int(W*i/n*.37), axis=1), 1 + .1*(i % 2)) for i in range(n)]
def save(frames, out):
    H, W = frames[0].shape[:2]; S = Image.new('RGBA', (W*len(frames), H))
    for i, f in enumerate(frames): S.paste(Image.fromarray(np.clip(f, 0, 255).astype(np.uint8), 'RGBA'), (i*W, 0))
    S.save(out)
if __name__ == '__main__':
    kind, src, out = sys.argv[1:4]; a = load(src)
    fr = flicker(a) if kind == 'fly' else roll(a) if kind == 'roll' else burst(a, kind)
    save(fr, out); print(out, len(fr))
