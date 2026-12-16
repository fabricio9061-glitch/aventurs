# Íconos 64x64 al estilo de las láminas: forma suave con volumen (normal por campo de distancia),
# luz arriba-izquierda, brillo, contorno oscuro. uso: python3 paint.py outdir
import sys, math, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
S=64; K=8; B=S*K
def mask(fn):
    im=Image.new('L',(B,B),0); d=ImageDraw.Draw(im); fn(d, K); 
    return np.array(im.resize((S,S),Image.LANCZOS))/255.0
def shade(m, base, dark, light, spec=(255,250,230), gloss=0.5, flat=False):
    inside=m>0.5
    dist=ndimage.distance_transform_edt(inside)
    h=np.sqrt(np.clip(dist,0,6)/6.0) if not flat else np.clip(dist,0,2)/2
    gy,gx=np.gradient(ndimage.gaussian_filter(h,1.0))
    nz=np.ones_like(h)*0.22
    n=np.stack([-gx,-gy,nz],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
    L=np.array([-0.55,-0.65,0.52]); L/=np.linalg.norm(L)
    lam=np.clip((n*L).sum(-1),0,1)
    base=np.array(base,float);dark=np.array(dark,float);light=np.array(light,float)
    t=lam[...,None]
    col=np.where(t<0.5, dark+(base-dark)*(t/0.5), base+(light-base)*((t-0.5)/0.5))
    R=2*(n*L).sum(-1,keepdims=True)*n-L
    sp=np.clip(R[...,2],0,1)**18*gloss
    col=col+(np.array(spec)-col)*sp[...,None]
    # textura suave y cuantizado tipo pixel art
    rng=np.random.default_rng(7); col+=rng.normal(0,3,col.shape)
    # borde de abajo-derecha más oscuro, borde de arriba-izquierda con brillo
    sh=ndimage.shift(inside.astype(float),(-1,-1),order=0)
    hl=ndimage.shift(inside.astype(float),(1,1),order=0)
    rimd=inside&(sh<0.5); rimh=inside&(hl<0.5)&~rimd
    col[rimd]=col[rimd]*0.55; col[rimh]=col[rimh]+(np.array(light)-col[rimh])*0.6
    col=np.round(col/8)*8
    return np.clip(col,0,255), inside
def compose(layers):
    out=np.zeros((S,S,4))
    allin=np.zeros((S,S),bool)
    for col,inside in layers:
        out[inside,:3]=col[inside]; out[inside,3]=255; allin|=inside
    ring=ndimage.binary_dilation(allin,iterations=1)&~allin
    out[ring]=[24,14,10,255]
    # borde interior oscuro abajo-derecha (contorno de las láminas)
    return Image.fromarray(out.astype(np.uint8),'RGBA')
def moon(d,k):
    d.ellipse([10*k,8*k,56*k,54*k],fill=255); d.ellipse([22*k,2*k,64*k,46*k],fill=0)
def sun_disc(d,k): d.ellipse([19*k,19*k,45*k,45*k],fill=255)
def sun_rays(d,k):
    c=32*k
    for i in range(8):
        a=i*math.pi/4; r1,r2=24*k,30*k; w=0.22
        pts=[(c+math.cos(a)*r2,c+math.sin(a)*r2),(c+math.cos(a+w)*r1*0.62,c+math.sin(a+w)*r1*0.62),(c+math.cos(a-w)*r1*0.62,c+math.sin(a-w)*r1*0.62)]
        d.polygon(pts,fill=255)
def star4(cx,cy,r,th):
    def f(d,k):
        pts=[]
        for i in range(8):
            a=i*math.pi/4-math.pi/2; rr=r if i%2==0 else r*th
            pts.append(((cx+math.cos(a)*rr)*k,(cy+math.sin(a)*rr)*k))
        d.polygon(pts,fill=255)
    return f
def multi(*fs):
    def f(d,k):
        for g in fs: g(d,k)
    return f
def ell(cx,cy,rx,ry,rot):
    a=math.radians(rot)
    return [(cx+rx*math.cos(t)*math.cos(a)-ry*math.sin(t)*math.sin(a), cy+rx*math.cos(t)*math.sin(a)+ry*math.sin(t)*math.cos(a)) for t in [i*math.pi/40 for i in range(80)]]
def signal_dish(d,k):
    d.polygon([(x*k,y*k) for x,y in ell(26,26,22,11,-40)],fill=255)
def signal_bowl(d,k):
    d.polygon([(x*k,y*k) for x,y in ell(27,25,18,7,-40)],fill=255)
def signal_base(d,k):
    d.polygon([(20*k,40*k),(30*k,40*k),(38*k,58*k),(12*k,58*k)],fill=255)
def signal_arm(d,k):
    d.line([(26*k,26*k),(44*k,16*k)],fill=255,width=3*k); d.ellipse([41*k,12*k,49*k,20*k],fill=255)
def signal_waves(d,k):
    for r in (8,14):
        d.arc([(46-r)*k,(14-r)*k,(46+r)*k,(14+r)*k],-80,10,fill=255,width=3*k)
ICONS={
 'moon':[ (moon,(232,206,120),(150,100,40),(255,246,200),0.6) ],
 'sun':[ (sun_rays,(250,170,50),(170,80,20),(255,230,120),0.2), (sun_disc,(255,200,60),(200,110,20),(255,250,200),0.7) ],
 'stars':[ (multi(star4(22,24,18,0.3)),(255,224,120),(190,120,30),(255,255,230),0.8),
           (multi(star4(46,44,12,0.3),star4(48,14,7,0.32),star4(16,50,6,0.32)),(170,220,255),(70,110,200),(250,255,255),0.8) ],
 'spark':[ (star4(32,32,28,0.22),(255,220,90),(200,120,20),(255,255,220),0.9) ],
 'star':[ (lambda d,k: d.polygon([((32+math.cos(i*math.pi/5-math.pi/2)*(28 if i%2==0 else 12))*k,(34+math.sin(i*math.pi/5-math.pi/2)*(28 if i%2==0 else 12))*k) for i in range(10)],fill=255),(255,205,70),(180,100,20),(255,250,200),0.7) ],
 'signal':[ (signal_base,(120,120,140),(50,50,70),(200,200,220),0.4),(signal_dish,(200,205,220),(90,95,120),(250,250,255),0.8),(signal_bowl,(120,125,150),(60,62,85),(170,175,200),0.2),(signal_arm,(150,150,170),(60,60,80),(220,220,240),0.5),(signal_waves,(110,230,140),(30,130,70),(220,255,220),0.4) ],
}
out=sys.argv[1]
for name,layers in ICONS.items():
    L=[shade(mask(fn),b,dk,lt,gloss=gl) for fn,b,dk,lt,gl in layers]
    compose(L).save(f'{out}/{name}.png')
print('ok')
