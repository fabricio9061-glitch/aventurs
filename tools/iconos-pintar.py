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

# Juego de interfaz. Cada capa es una máscara en una cuadrícula de 64 puntos.
TONOS={
 'oro':'e6a43c 74380e fff0a0','plata':'acbed2 354056 fffff4','piel':'bf6536 512310 ffb66c',
 'luz':'ffedb6 b87c37 ffffff','fondo':'382437 100e16 725045','rubí':'e5363d 670d25 ffaf7a',
 'jade':'26b689 074638 b7ffad','azul':'309cdf 0a286f c4ffff','magia':'9b55f8 371062 ffd5ff'}
def figura(tipo,*args):
    def aplicar(d,k):
        v=[i*k for i in args]
        if tipo=='p': d.polygon(v,fill=255)
        if tipo=='l': d.line(v[1:],fill=255,width=v[0],joint='curve')
        if tipo=='e':
            x,y,a,b=v
            d.ellipse((x-a,y-b,x+a,y+b),fill=255)
        if tipo=='r': d.rounded_rectangle(v[:4],radius=v[4],fill=255)
    return aplicar
def p(*v): return figura('p',*v)
def l(*v): return figura('l',*v)
def e(x,y,a,b=None): return figura('e',x,y,a,a if b is None else b)
def r(x,y,u,v,w=2): return figura('r',x,y,u,v,w)
def aro(x,y,a,b):
    def f(d,k):
        e(x,y,a)(d,k)
        d.ellipse(((x-b)*k,(y-b)*k,(x+b)*k,(y+b)*k),fill=0)
    return f
def joya(x,y,a): return p(x,y-a,x+a,y,x,y+a,x-a,y)
def capa(t,*formas):
    return (multi(*formas),*[tuple(bytes.fromhex(c)) for c in TONOS[t].split()],.65)
def g(*a): return capa('oro',*a)
def s(*a): return capa('plata',*a)
def w(*a): return capa('piel',*a)
def h(*a): return capa('luz',*a)
def k(*a): return capa('fondo',*a)
def red(*a): return capa('rubí',*a)
def j(*a): return capa('jade',*a)
def b(*a): return capa('azul',*a)
def m(*a): return capa('magia',*a)
def persona(x,y,a,t):
    return [t(r(x-a,y+4,x+a,y+a+8,a//2)),k(e(x,y,a*.74)),h(e(x,y,a*.57))]
def hoja(x,y,a,t):
    return [t(r(x-a,y-a,x+a,y+a,4)),h(r(x-a+4,y-a+4,x+a-4,y+a-4,2))]
def calavera(x,y,a):
    return [s(e(x,y,a,a*.84),r(x-a*.6,y,x+a*.6,y+a)),k(e(x-a*.4,y,a*.24),e(x+a*.4,y,a*.24),l(2,x,y+a*.65,x,y+a))]
def gota(x,y,a):return multi(e(x,y,a),p(x-a,y,x,y-a*1.8,x+a,y))
def flecha(y):return p(5,y-5,39,y-5,39,y-13,59,y,39,y+13,39,y+5,5,y+5)
def burbuja():return multi(r(5,8,59,46,13),p(14,43,11,59,33,44))
def nota():return [g(l(7,22,46,22,16,53,9,53,39),l(5,22,25,53,18)),h(e(15,48,11,8),e(46,42,11,8))]
def voz():return [w(r(5,24,25,41)),g(p(12,24,32,8,32,56,12,40)),h(l(5,38,22,44,32,38,42),l(5,46,13,57,32,46,51))]
def huella(x,y,a):
    return multi(e(x,y,a*.77,a),e(x-3,y+a*1.64,a*.51,a*.43))
def gemas(t): return t(joya(12,14,4),joya(52,14,4),joya(12,50,4),joya(52,50,4))
def chispa(x,y,a):return star4(x,y,a,.34)
tacha=red(l(7,8,7,56,56))
barra=g(r(6,5,58,14),r(6,50,58,59))
relampago=p(31,4,53,4,37,25,53,25,18,61,26,37,11,37)
NUEVOS={
 'bleed':[red(gota(28,39,18),gota(51,19,7)),h(e(20,34,3,6),e(24,27,2))],
 'shock':[g(relampago),h(p(33,6,42,6,23,31,19,31))],
 'blind':[g(p(2,32,17,16,44,16,62,32,44,48,17,48)),h(e(32,32,21,12)),b(e(32,32,11)),k(e(32,32,6)),tacha],
 'silence':[s(burbuja()),k(l(6,15,28,49,28)),tacha],
 'paw':[g(e(32,42,18,13),e(32,35,12),e(10,26,6,9),e(24,15,6,10),e(40,15,6,10),e(54,26,6,9)),h(chispa(32,40,9))],
 'trophy':[g(aro(16,22,13,8),aro(48,22,13,8),r(27,30,37,53),r(15,50,49,58)),g(p(12,7,52,7,47,31,32,43,17,31)),h(r(10,5,54,11)),red(joya(32,23,9))],
 'xp':[s(p(32,45,4,16,8,39,18,50,46,50,56,39,60,16)),g(joya(32,31,26)),j(joya(32,31,19)),h(chispa(32,30,13))],
 'up':[g(p(3,32,32,4,61,32,44,32,44,46,20,46,20,32),r(20,50,44,58)),h(chispa(32,25,9))],
 'storm':[g(relampago),s(e(18,23,15,11),e(32,16,14),e(48,23,13,11)),b(l(4,12,38,7,49),l(4,52,37,47,48))],
 'd20':[g(p(32,2,58,16,59,46,32,62,5,46,6,16)),b(p(32,6,54,18,55,44,32,58,9,44,10,18)),h(l(3,9,44,32,14,55,44,9,44),l(3,10,18,32,14,54,18),l(3,32,44,32,58))],
 'search':[w(l(12,36,36,57,57)),g(e(26,26,23),joya(53,53,7)),b(e(26,26,17)),h(chispa(21,20,10))],
 'anvil':[s(p(3,12,61,12,51,28,39,31,39,41,52,51,13,51,24,40,24,33,12,29)),h(r(3,10,61,16)),g(r(10,50,55,57),joya(31,28,6))],
 'campfire':[w(l(10,9,44,54,56),l(10,54,44,9,56)),h(e(9,54,5),e(54,54,5)),red(p(30,3,43,23,52,15,54,38,42,47,21,47,10,35,14,17,22,25)),g(gota(32,36,13)),h(gota(32,40,6))],
 'chest':[w(r(4,10,60,55,10)),k(r(4,27,60,35)),g(r(10,10,17,55),r(47,10,54,55),r(23,24,41,42)),k(e(32,31,4),r(30,31,34,38))],
 'trap':[s(p(4,15,15,30,18,18,27,34,36,20,41,32,56,12,60,38,46,52,17,52,4,38)),w(r(8,47,56,56)),red(e(32,40,8)),g(e(15,51,3),e(49,51,3))],
 'tracks':[g(huella(17,28,12)),h(huella(46,15,11))],
 'lock':[s(aro(32,23,20,12)),g(r(8,25,56,58,6)),k(e(32,38,6),p(32,36,27,51,37,51))],
 'quest':[*hoja(32,32,25,w),red(r(27,12,37,39,4),e(32,47,5))],
 'check':[j(l(13,6,31,24,50,58,11)),h(l(3,6,25,24,43,54,9))],
 'party':[*persona(15,23,12,b),*persona(49,23,12,j),*persona(32,31,17,g)],
 'trade':[g(flecha(18)),j(p(59,41,25,41,25,33,5,46,25,59,25,51,59,51))],
 'voice':voz(),'mute':[*voz(),tacha],'music':nota(),'music_off':[*nota(),tacha],
 'dice':[g(r(5,5,59,59,10)),h(r(9,9,55,55,8)),k(*[e(x,y,5) for x,y in [(19,19),(45,19),(32,32),(19,45),(45,45)]])],
 'user':persona(32,23,22,g),
 'logout':[w(r(5,6,39,58)),k(r(12,12,39,52)),g(flecha(32))],
 'talk':[h(burbuja()),w(e(17,28,4),e(32,28,4),e(47,28,4))],
 'run':[g(e(43,10,8),l(11,40,21,26,37)),s(l(8,17,24,31,18,44,29,57,26),l(9,5,46,20,46,28,36,43,42,38,60)),red(p(33,21,13,5,4,17))],
 'skulls':[*calavera(18,23,15),*calavera(46,23,15),*calavera(32,39,18),red(e(25,39,4),e(39,39,4))],
 'gear':[s(*[l(10,32,32,32+28*math.cos(i*.7854),32+28*math.sin(i*.7854)) for i in range(8)]),g(aro(32,32,23,12)),k(e(32,32,12)),s(joya(32,32,8))],
 'sunrise':[g(sun_rays),g(e(32,35,17)),w(r(2,36,62,43)),h(r(10,46,54,50),r(19,54,45,58))],
 'tent':[w(p(4,53,30,5,60,53)),g(p(7,52,30,7,43,52)),k(p(15,53,28,26,35,53)),s(l(4,30,4,6,54),l(4,30,4,58,55))],
 'shop':[w(r(8,20,56,56)),k(r(15,30,49,48)),g(r(6,47,58,55)),red(p(3,27,11,7,53,7,61,27),r(3,21,61,32,6)),h(p(14,31,18,7,26,7,25,31),p(39,31,38,7,46,7,50,31))],
 'question':[g(l(11,13,22,16,13,25,8,40,8,48,16,47,26,32,37,32,42),e(32,54,6)),h(chispa(19,13,6))],
 'pin':[red(e(32,24,21),p(12,29,32,61,52,29)),g(e(32,24,13)),k(e(32,24,8))],
 'plus':[j(r(25,5,39,59),r(5,25,59,39)),h(chispa(31,30,8))],
 'trash':[s(p(11,18,53,18,48,57,16,57)),w(r(22,23,27,52),r(37,23,42,52)),g(r(5,11,59,20),r(23,4,41,13))],
 'undo':[g(p(3,24,27,5,27,17,48,17,59,29,57,47,39,58,43,36,27,32,27,44))],
 'copy':[*hoja(24,24,20,w),*hoja(39,39,20,g),w(r(27,29,51,34),r(27,41,45,46))],
 'close':[red(l(12,10,10,54,54),l(12,54,10,10,54)),h(chispa(31,31,6))],
 'warning':[g(p(32,3,61,56,3,56)),k(r(28,21,36,39),e(32,47,4))],
 'menu':[g(*[r(6,y,58,y+10,4) for y in (9,27,45)]),h(*[e(12,y,2) for y in (14,32,50)])],
 'pencil':[g(p(5,58,10,41,45,6,58,19,23,54)),red(l(17,44,13,51,6)),s(l(18,38,19,43,14)),k(p(5,58,8,47,16,55))],
 'hourglass':[s(p(10,10,54,10,48,24,36,32,48,40,54,54,10,54,16,40,28,32,16,24)),g(p(17,17,47,17,32,33),p(32,37,16,51,48,51)),barra],
 'arrow-left':[g(p(4,32,28,10,28,24,59,24,59,40,28,40,28,54))],
 'arrow-up':[j(p(32,4,57,30,41,30,41,59,23,59,23,30,7,30))],
 'arrow-down':[red(p(32,60,57,34,41,34,41,5,23,5,23,34,7,34))],
 'upload':[g(p(32,3,54,25,39,25,39,45,25,45,25,25,10,25)),s(l(7,8,40,8,56,56,56,56,40))],
 'download':[j(p(32,47,54,25,39,25,39,4,25,4,25,25,10,25)),s(l(7,8,40,8,56,56,56,56,40))],
 'act-attack':[w(l(9,7,57,27,37)),s(p(14,38,46,6,60,4,57,18,26,50)),h(l(3,20,44,56,8)),g(l(7,8,30,34,56),e(8,56,6)),red(joya(21,43,5))],
 'act-shot':[b(p(5,58,17,25,34,12,54,29,37,47)),m(e(41,23,19)),h(chispa(41,23,17),chispa(17,28,6),chispa(35,51,7))],
 'act-spell':[w(r(3,13,61,55,6)),g(r(6,9,58,51)),m(r(10,13,54,47)),h(l(3,32,10,32,52),chispa(40,25,16),chispa(19,35,8))],
 'act-item':[s(gota(32,37,23),r(22,9,42,26)),red(e(32,39,19,17)),w(r(23,3,41,13)),g(r(16,11,48,18)),h(r(28,27,36,51),r(20,35,44,43))],
 'act-flee':[w(p(15,8,43,8,40,34,58,43,60,54,14,54)),g(r(10,5,47,16),r(10,49,61,57),r(15,29,43,36)),s(p(29,21,6,18,15,26,3,28,17,39)),j(joya(32,32,7))],
}
ICONS.update(NUEVOS)
if __name__=='__main__':
    import base64, json, pathlib, io
    out=pathlib.Path(sys.argv[1])
    out.mkdir(exist_ok=True,parents=True)
    urls={}
    for name,layers in ICONS.items():
        image=compose([shade(mask(fn),base,dark,light,gloss=gl) for fn,base,dark,light,gl in layers])
        image.save(out/(name+'.png'))
        if name in NUEVOS:
            buf=io.BytesIO()
            image.save(buf,'WEBP',lossless=True,method=6)
            urls[name]='data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode()
    (out/'iconos-taller.js').write_text('// Generado por tools/iconos-pintar.py\nwindow.Aventurs.IconosTaller = Object.freeze('+json.dumps(urls,indent=2)+');\n')
