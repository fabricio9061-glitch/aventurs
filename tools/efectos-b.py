"""Efectos de pelea en estilo B: pasa las imágenes de Higgsfield (fondo negro) a PNG transparente.
Uso:
  python3 tools/efectos-b.py strip  crudo.png assets/efectos-b/golpe-x.png   # hoja de 4 cuadros (21:9)
  python3 tools/efectos-b.py single crudo.png assets/efectos-b/pasiva-x.png  # imagen sola (1:1)
  python3 tools/efectos-b.py degrid crudo.png crudo-limpio.png              # saca las rayas de grilla si la IA las dibujó
Después sumar el id en LIST de js/views/efectos-b.js (y subir V si se cambió una existente).
"""
import sys, numpy as np
from PIL import Image
def key(im):
    a=np.asarray(im.convert('RGB')).astype(np.float32)
    m=a.max(axis=2)
    al=np.clip((m-10)/50,0,1)
    rgb=np.where(al[...,None]>0, np.clip(a/np.maximum(al[...,None],1e-3),0,255),0)
    return Image.fromarray(np.dstack([rgb,al*255]).astype(np.uint8),'RGBA')
def frames(im,n=4):
    k=key(im); A=np.asarray(k)[...,3]
    col=A.max(axis=0)>40
    segs=[];s=None
    for x,c in enumerate(col):
        if c and s is None:s=x
        if not c and s is not None:
            if x-s>8: segs.append((s,x))
            s=None
    if s is not None: segs.append((s,len(col)))
    # merge to n by joining closest gaps
    while len(segs)>n:
        g=[segs[i+1][0]-segs[i][1] for i in range(len(segs)-1)]
        i=int(np.argmin(g)); segs[i:i+2]=[(segs[i][0],segs[i+1][1])]
    return k,segs
def strip(path,out,cell=192,n=4):
    k,segs=frames(Image.open(path),n)
    A=np.asarray(k)[...,3]
    rows=np.where(A.max(axis=1)>40)[0]; y0,y1=rows[0],rows[-1]+1
    side=max(max(b-a for a,b in segs),y1-y0)+8
    S=Image.new('RGBA',(cell*len(segs),cell))
    for i,(a,b) in enumerate(segs):
        c=Image.new('RGBA',(side,side))
        fr=k.crop((a,y0,b,y1)); c.paste(fr,((side-(b-a))//2,(side-(y1-y0))//2))
        S.paste(c.resize((cell,cell),Image.LANCZOS),(i*cell,0))
    S.save(out); print(out,len(segs))
def single(path,out,cell=192):
    k=key(Image.open(path)); bb=k.getbbox(); k=k.crop(bb)
    side=max(k.size)+8; c=Image.new('RGBA',(side,side)); c.paste(k,((side-k.width)//2,(side-k.height)//2))
    c.resize((cell,cell),Image.LANCZOS).save(out); print(out)

def degrid(src,dst):
    a=np.asarray(Image.open(src).convert('RGB')).astype(int)
    m=a.max(2); sat=m-a.min(2)
    on=(m>40)&(sat<40)
    H,W=m.shape
    rows=np.where(on.mean(1)>0.5)[0]; cols=np.where(on.mean(0)>0.4)[0]
    for r in rows: a[max(0,r-2):r+3,:]=0
    for c in cols: a[:,max(0,c-2):c+3]=0
    Image.fromarray(a.astype(np.uint8)).save(dst); print(src,len(rows),len(cols))
if __name__=='__main__':
    globals()[sys.argv[1]](*sys.argv[2:4])
