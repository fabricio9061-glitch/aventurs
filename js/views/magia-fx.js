// Animación local en coordenadas de la arena. La nave comparte un único sprite.
// Los efectos cortos sólo dibujan la región entre el origen y el destino.
(function(A){
  'use strict';
  const {sin,cos,round,PI,min,max,abs,hypot}=Math;
  const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const kit=()=>A.CombatFx?.kit;
  let hull;
  // v3.160.0: la nave en estilo B (assets/efectos-b/nave.png); si no cargó, la de siempre.
  const shipB=typeof Image==='function'?new Image():null;
  if(shipB)shipB.src='assets/efectos-b/nave.png?v=2';
  function ship(){
    if(hull) return hull;
    const cv=document.createElement('canvas');
    cv.width=128;cv.height=48;
    const g=cv.getContext('2d');
    if(!g)return null;
    const ink='#100e24',deep='#201c42',steel='#454172',mid='#726fa1',silver='#b0b7dd',
      light='#f1f5ff',gold='#f2ad54',blue='#1a62b8',cyan='#25e9ff',white='#e4ffff';
    function bar(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);}
    function band(y,w,c,h=1){bar(64-w,y,2*w,h,c);}
    function pair(x,y,w,h,c){bar(64+x,y,w,h,c);bar(64-x-w,y,w,h,c);}
    // Aletas y propulsores detrás del casco.
    for(let i=0;i<17;i++){
      const x=51-i,w=min(17,3+i);
      pair(x,5+i,w,1,ink);
      if(i>1)pair(x+2,5+i,w-3,1,i<7?mid:steel);
      pair(x+1,5+i,1,1,silver);
      if(i>4 && i<14)pair(x+4,5+i,2,1,cyan);
    }
    for(let i=0;i<12;i++){
      const w=33-2*i;
      band(27+i,w+2,ink);band(27+i,w,i%4===0?steel:deep);
      pair(w-2,27+i,2,1,mid);
    }
    for(const x of [18,38]){
      const y=x===18?34:29;
      pair(x,y,10,6,ink);pair(x+1,y+1,8,3,steel);pair(x+2,y+3,6,2,blue);
      pair(x+2,y+4,6,1,white);pair(x+3,y+5,4,2,cyan);pair(x+4,y+7,2,2,blue);
    }
    // Cúpula facetada, reflejo asimétrico y cabina presurizada.
    for(let y=0;y<16;y++){
      const w=round(21*Math.sqrt(1-((y-15)/16)**2));
      band(y+2,w+2,ink);
      if(!y)continue;
      band(y+2,w,y<4?silver:steel);
      if(y<2)continue;
      band(y+2,w-2,y<6?cyan:blue);
      bar(64,y+2,w-2,1,y<5?blue:'#273980');
      if(y>5)bar(65+round(y*.35),y+2,w-6-round(y*.35),1,deep);
      if(y<10)bar(62-w+5,y+2,5,1,y<7?white:cyan);
      if(y>6)pair(11+round(y*.3),y+2,2,1,ink);
    }
    band(14,7,ink,4);band(12,6,ink,2);band(11,4,ink);
    band(13,4,'#4bbc91',3);band(12,3,'#beff9b');pair(2,14,2,2,ink);
    // Placas de titanio escalonadas, ventanas y luces de posición.
    const widths=[23,30,36,42,48,53,57,60,62,63,63,61,58,54,49,44,37,29,22];
    const tones=[ink,silver,steel,deep,light,silver,mid,mid,steel,ink,deep,ink,mid,steel,steel,deep,ink,steel,ink];
    widths.forEach((w,i)=>{
      const y=17+i;
      band(y,w,ink);band(y,w-2,tones[i]);
      if(i>=4&&i<=8){
        for(const x of [9,23,37,49]){
          const k=x+round((i-4)*x/20);
          if(k+3<w){pair(k,y,2,1,deep);pair(k+2,y,1,1,silver);}
        }
        bar(64,y,w-2,1,'#20184836');
      }
      if(i>=12&&i<=15)for(let j=5;j<w-4;j+=8)pair(j,y,4,1,i===12?mid:deep);
    });
    for(let x=5;x<58;x+=8){
      pair(x,26,5,2,x%16===5?blue:'#af582d');
      pair(x+1,26,3,1,x%16===5?white:gold);
    }
    for(let j=0;j<5;j++){
      pair(10+j*5,19+round(j*.4),3,1,cyan);
      pair(32+j*3,31,2,1,gold);
    }
    // Emisor central articulado.
    [12,11,10,9,8,8,7,7,6,6,5,4].forEach((w,i)=>{
      band(31+i,w,ink);band(31+i,w-2,[mid,steel,deep,blue,cyan,white,blue,steel,deep,cyan,white,cyan][i]);
    });
    hull=cv;return cv;
  }
  function mountShip(el){
    if(shipB&&shipB.complete&&shipB.naturalWidth){
      const im=shipB.cloneNode();im.alt='';im.style.cssText='display:block;width:100%;height:100%;object-fit:contain;image-rendering:pixelated';
      el.appendChild(im);el.style.filter='none';return true;
    }
    const model=ship();
    if(!model)return false;
    const cv=document.createElement('canvas');cv.width=128;cv.height=48;
    const g=cv.getContext('2d');if(!g)return false;
    g.drawImage(model,0,0);cv.style.cssText='display:block;width:100%;height:100%;image-rendering:pixelated';
    el.appendChild(cv);el.style.filter='none';return true;
  }
  const themes={
    plasma:['#2832a1','#0089fe','#28f7ff','#e8ffff'],
    shock:['#5730aa','#7f8bff','#fff070','#ffffec'],
    blood:['#620832','#dc1748','#ff5263','#ffe0ce'],
    lunar:['#403381','#737ffa','#abeaff','#ffffff'],
    fairy:['#891b98','#fd59d6','#ffb4ed','#fff9ff'],
    holy:['#a54427','#ff9f22','#ffdc53','#fffde0'],
    fire:['#921034','#fa391e','#ff9b21','#fff59c'],
    poison:['#164337','#2aaf57','#a5f630','#fcffbb'],
    dark:['#150e2d','#562396','#b454fb','#f4caff'],
    arcane:['#492199','#9044ee','#ed87ff','#fffaff'],
    ice:['#294b86','#379ee2','#8ef7ff','#ffffff'],
    stone:['#392743','#86554c','#daa86e','#fff3c7'],
    steel:['#232044','#525993','#a4cbff','#f4ffff'],
    leaf:['#154c48','#2eb267','#b1e95e','#f6ffce']
  };
  // Tintas de las firmas existentes.
  const inks={'#7dff8a':'plasma','#d0242c':'blood','#fff36a':'shock','#7af0ff':'shock',
    '#ff9ae8':'fairy','#e8f0ff':'lunar','#e8e4c0':'lunar','#ffe58a':'holy','#fff2a8':'holy',
    '#ffb000':'fire','#ff7a2a':'fire','#ff3a1a':'fire','#ff3a2a':'fire','#9fdcff':'ice',
    '#a050ff':'dark','#7a3aff':'dark','#b8a890':'stone','#9fc4dc':'steel','#c080ff':'arcane'};
  function palette(tint){
    if(!/^#[a-f0-9]{6}$/i.test(tint))return themes.holy;
    const rgb=[1,3,5].map(i=>parseInt(tint.slice(i,i+2),16));
    return [.23,.64,1,1.7].map(v=>'rgb('+rgb.map(c=>min(255,round(c*v+(v>1?65:0)))).join(',')+')');
  }
  function animate(type,a,b,tint,ms=580,power=1,detail={}){
    const k=kit();
    if(!k||!a||!b||typeof requestAnimationFrame!=='function')return false;
    // No volver al efecto antiguo cuando se solicita menos movimiento.
    if(reduced())return true;
    const color=inks[tint]||tint, pal=themes[color]||palette(tint);
    const unit=max(1.5,min(3,(b.r?.width||160)/65));
    const pad=48;
    if(a.r && (type==='bolt'||type==='beam'||type==='drain')){
      const side=Math.sign(b.x-a.x);
      a={x:a.x+side*min(abs(b.x-a.x)*.25,a.r.width*.29), y:a.y-a.r.height*.06};
    }
    const dx=(b.x-a.x)/unit,dy=(b.y-a.y)/unit;
    const cv=document.createElement('canvas');
    cv.width=Math.ceil(abs(dx))+pad*2;cv.height=Math.ceil(abs(dy))+pad*2;
    const g=cv.getContext('2d');if(!g)return false;
    const el=k.spawn('fx-magic-path',min(a.x,b.x)-pad*unit,min(a.y,b.y)-pad*unit,null,ms+60);
    if(!el)return false;
    cv.style.cssText='display:block;image-rendering:pixelated;width:'+round(cv.width*unit)+'px;height:'+round(cv.height*unit)+'px';
    el.appendChild(cv);
    const x0=pad+max(0,-dx),y0=pad+max(0,-dy),len=max(1,hypot(dx,dy)),nx=-dy/len,ny=dx/len;
    function dot(x,y,c,w=1,h=w){
      g.fillStyle=pal[c];g.fillRect(round(x)-(w>>1),round(y)-(h>>1),w,h);
    }
    function ray(x,y,u,v,c,w=1){
      const n=max(1,Math.ceil(max(abs(u-x),abs(v-y))));
      for(let i=0;i<=n;i++)dot(x+(u-x)*i/n,y+(v-y)*i/n,c,w);
    }
    function star(x,y,r){
      dot(x,y,2,3,r*2+1);dot(x,y,2,r*2+1,3);dot(x,y,3,1,r*2+1);dot(x,y,3,r*2+1,1);
    }
    function ring(x,y,r,h,c){
      for(let i=0;i<6.29;i+=.035)dot(x+cos(i)*r,y+sin(i)*h,c);
    }
    function burst(t){
      const f=sin(PI*t),r=round(9*f);
      if(r>0)star(dx,dy,r);
      for(let j=0;j<16;j++){
        const a=j*2.4,s=3+(14+j%5*3)*t;
        const x=dx+cos(a)*s,y=dy+sin(a)*s*.8+t*t*5;
        ray(x,y,x-4*cos(a)*f,y-4*sin(a)*f,1+j%3,j%3===1?2:1);
      }
    }
    function beam(t){
      const orbital=type==='orbital',reach=min(1,t/(orbital ? .21 : .14));
      const width=max(1,round((orbital?4:2)*power*min(1,2-2*t)));
      const steps=max(1,Math.ceil(len*reach));
      const lightning=color==='shock';
      const sample=s=>{
        const z=lightning?(sin(35*s+t*29)*6+sin(s*73)*3)*sin(s*PI):0;
        return [dx*s+nx*z,dy*s+ny*z];
      };
      // Dibujar una capa completa antes de la siguiente mantiene el núcleo continuo.
      for(let layer=0;layer<4;layer++){
        const w=[width*2+3,width*2+1,width+1,max(1,width-1)][layer];
        let x=0,y=0;
        for(let i=1;i<=steps;i++){
          const s=i/steps*reach,[u,v]=sample(s);
          ray(x,y,u,v,layer,w);
          x=u;y=v;
        }
      }
      for(let i=0;i<=steps;i++){
        const s=i/steps*reach,[x,y]=sample(s);
        const twist=sin(s*15-t*20)*(width+5);
        if(lightning && i%19===4){
          const sign=i%2?1:-1;
          ray(x,y,x-6,y+sign*9,2);ray(x-6,y+sign*9,x+3,y+sign*14,3);
        }else if(color==='fairy'||color==='lunar'){
          if(i%12===1)star(x+nx*twist*1.6,y+ny*twist*1.6,i%24===1?2:1);
          dot(x-nx*twist,y-ny*twist,2);
        }else if(!lightning){
          if(abs(twist)>width){
            dot(x+nx*twist,y+ny*twist,2,2);
            dot(x-nx*twist,y-ny*twist,3);
          }
          if(i%9===0)dot(x+nx*(width+5)*sin(t*15+i),y+ny*(width+5)*sin(t*15+i),3);
        }
      }
      star(0,0,5);star(dx*reach,dy*reach,4);
      if(orbital)for(let j=0;j<2;j++){
        const s=(t*2+j/2)%1;
        if(s<reach)ring(dx*s,dy*s,6+5*s,2+s*2,2);
      }
      if(t>.2)burst((t-.2)/.8);
    }
    function flight(t){
      const falling=type==='meteor',drain=type==='drain';
      const p=falling?min(1,t/.8)**2:t;
      if(falling&&t>=.8){burst((t-.8)/.2);return;}
      const arc=falling||color==='plasma'?0:min(16,len*.08);
      if(!falling && !drain && color==='plasma'){
        // Descarga lineal, con un núcleo blanco y dos estelas paralelas.
        const tail=max(0,p-min(.52,52/len));
        for(const [c,w] of [[0,8],[1,6],[2,4],[3,2]])ray(dx*tail,dy*tail,dx*p,dy*p,c,w);
        for(const side of [-1,1]){
          const d=side*(4+2*sin(t*PI));
          ray(dx*tail+nx*d,dy*tail+ny*d,dx*p+nx*d,dy*p+ny*d,2);
        }
        star(dx*p,dy*p,4);
        return;
      }
      for(let i=28;i>=0;i--){
        const u=max(0,p-i*.009),f=1-i/29;
        const x=dx*u,y=dy*u-sin(u*PI)*arc;
        const offset=sin(i*.55+t*24)*(1-f)*8;
        dot(x+nx*offset,y+ny*offset,i>14?1:2,max(1,round(5*f)));
        if(i%4===0)dot(x-nx*offset*2,y-ny*offset*2,3,2);
      }
      const x=dx*p,y=dy*p-sin(p*PI)*arc;
      if(falling){
        for(let j=-8;j<=8;j++){
          const w=round(Math.sqrt(64-j*j));
          dot(x,y+j,0,2*w+3,1);dot(x,y+j,1,2*w+1,1);
          dot(x-w*.4,y+j,2,w+1,1);
        }
        star(x-3,y-3,3);
      }else if(drain||color==='poison'||color==='leaf'){
        for(let j=-2;j<=2;j++){
          const q=j*sin(p*PI)*7;
          dot(x+nx*q,y+ny*q,1,6);dot(x+nx*q,y+ny*q,2,4);dot(x+nx*q-1,y+ny*q-1,3,2);
        }
      }else if(color==='arcane'||color==='holy'){
        // Punta orientada según el recorrido, también cuando se dispara hacia la izquierda.
        for(let i=0;i<14;i++){
          const q=4*sin(i*PI/14);
          ray(x+ny*i-nx*q,y-nx*i-ny*q,x+ny*i+nx*q,y-nx*i+ny*q,2,2);
          dot(x+ny*i,y-nx*i,3,2);
        }
      }else if(color==='fairy'){
        for(let j=0;j<3;j++)star(x+cos(t*7+j*2.1)*9,y+sin(t*7+j*2.1)*9,3);
      }else if(color==='lunar'||color==='ice'){
        for(let i=-9;i<=9;i++)dot(x+nx*i+ny*i*i*.09,y+ny*i-nx*i*i*.09,3,3);
      }else{
        for(let j=0;j<4;j++)dot(x-j,y-j,2,min(11,4+j*2));
        star(x,y,4);
      }
    }
    function local(t){
      if(type==='slash'){
        for(let j=-1;j<=1;j++)for(let i=0;i<55;i++){
          const s=i/55;
          if(s>t*2.4-j*.1||s<t*1.6-.75)continue;
          const x=20-44*s+j*8+sin(s*PI)*7,y=-25+i;
          dot(x,y,1,2+round(6*sin(PI*s)),1);dot(x-1,y,3,1+round(2*sin(PI*s)),1);
        }
      }else if(type==='ward'){
        const r=round(32*min(1,.55+t*2));
        ring(0,0,r,r,1);ring(0,0,r-1,r-1,3);
        for(let j=0;j<12;j++){
          const a=j*PI/6+t*.6,b=a+PI/6;
          ray(cos(a)*r,sin(a)*r,cos(b)*r,sin(b)*r,2);
          ray(cos(a)*r,sin(a)*r,cos(a)*(r-5),sin(a)*(r-5),2,2);
          if(j%3===0)star(cos(a)*r,sin(a)*r,3);
        }
      }else{
        for(let j=0;j<3;j++){
          const r=40*t-j*9;
          if(r>0){ring(0,0,r,r*.8,2);ring(0,0,r+1,r*.8+1,1);}
        }
        for(let j=0;j<12;j++)star(cos(j*2.4)*39*t,sin(j*2.4)*32*t,2);
      }
    }
    // Motas animadas en la misma cuadrícula que el resto del efecto.
    function mote(shape,x,y,t){
      const phase=sin(13*t);
      switch(shape){
        case 'flame':
          for(let i=0;i<10;i++){
            const u=x+phase*i*.22;
            dot(u,y+3-i,1,7-(i>>1),1);
            if(i<7)dot(u,y+3-i,2,5-(i>>1),1);
            if(i<4)dot(u,y+3-i,3,2,1);
          }break;
        case 'cross':dot(x,y,1,5,11);dot(x,y,1,11,5);dot(x,y,2,3,9);dot(x,y,2,9,3);star(x,y,3);break;
        case 'bat':
          for(const d of [-1,1]){
            ray(x,y,x+5*d,y+phase*4-2,2,3);
            ray(x+5*d,y+phase*4-2,x+7*d,y+phase*4+1,2);
            dot(x+3*d,y+phase*2,0,3);
          }
          dot(x,y,0,3,5);dot(x,y-1,3,2,1);break;
        case 'coin':{
          const w=1+round(3*abs(phase));
          dot(x,y,0,2*w+1,9);dot(x,y,2,2*w-1,7);dot(x-w+1,y-1,3,1,4);break;
        }
        case 'clover':
          for(const d of [-2,2])for(const e of [-2,2])dot(x+d,y+e,2,3);
          ray(x,y,x-2,y+6,1);dot(x,y,3);break;
        case 'leaf': case 'feather': case 'thorn':
          for(let i=-5;i<=5;i++){
            const w=max(1,round((6-abs(i))*.8));
            dot(x+i*.65,y-i,shape==='feather'?2:1,w+1,1);dot(x+i*.65,y-i,3);
          }break;
        case 'drop':case 'rock':
          dot(x,y,0,6,6);dot(x,y,1,5);dot(x-1,y-1,2,3);dot(x-1,y-2,3);
          if(shape==='drop')ray(x,y-3,x+1,y-6,2);break;
        case 'heart':
          for(let i=0;i<5;i++)dot(x,y+i,2,9-2*i,1);
          dot(x-2,y-1,2,4);dot(x+2,y-1,2,4);dot(x-2,y-2,3,2);break;
        case 'note':dot(x-2,y+3,2,5,3);ray(x,y+3,x,y-5,3,2);ray(x,y-5,x+4,y-3,2,2);break;
        case 'flake':
          for(let i=0;i<6;i++){
            const a=i*PI/3+t*3;
            ray(x,y,x+5*cos(a),y+5*sin(a),2);
          }dot(x,y,3,3);break;
        case 'claw':for(let i=-1;i<=1;i++)ray(x+i*3-2,y+3,x+i*3+2,y-3,2,2);break;
        case 'horns': for(const d of [-1,1])ray(x,y+2,x+4*d,y-4,3,2);break;
        case 'reticle':ring(x,y,4,4,2);dot(x,y,3);break;
        default: star(x,y,3);
      }
    }
    function field(t){
      const wave=sin(PI*t),open=1-(1-t)**4;
      const {shape='star',count=7}=detail;
      switch(type){
        case 'rise':case 'orbit':case 'drip':case 'shards':case 'puff':case 'boom':{
          if(type==='boom')burst(t);
          const n=min(14,count);
          for(let i=0;i<n;i++){
            const a=i*2*PI/n,tau=a+5*t;
            const u=(t+i*.382)%1,r=10+open*(18+i%4);
            const x=cos(a)*r,y=sin(a)*r;
            if(type==='orbit')mote(shape,30*cos(tau),14*sin(tau)+5*cos(tau),t+i);
            if(type==='rise')mote(shape,25*sin(i*4)+4*cos(tau),30-62*u,t+i);
            if(type==='drip')mote('drop',22*cos(i*4),-19+51*u*u,t+i);
            if(type==='shards')mote('rock',x,y*.7+15*t*t,t);
            if(type==='boom')mote('flame',x,y-6*t,t+i);
            if(type==='puff'){
              const s=round(8*wave)+1;
              dot(x*.8,y*.7-10*t,0,s+2);dot(x*.8,y*.7-10*t,1,s);dot(x*.8-2,y*.7-10*t-2,2,2);
            }
          }break;
        }
        case 'moon':{
          const y=-18-10*open;
          g.save();g.translate(23,-6);
          for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++){
            const d=i*i+j*j;
            if(d<=100)dot(i,j+y,d>80?1:(i+3)**2+(j+2)**2<53?3:2);
          }
          for(const [x,h,s] of [[6,4,4],[-6,8,3],[8,-5,2]])dot(x,y+h,1,s);
          for(let i=0;i<7;i++)star(17*cos(i*4+t),y+11*sin(i*4+t),i%2+1);
          g.restore();
          break;
        }
        case 'reticle':{
          // Dos cortes de luz convergen sin tapar el rostro con una mira.
          for(const side of [-1,1]){
            const x=side*(37-26*open),y=18-32*t;
            ray(x,y,x+side*6,y+10,1,4);
            ray(x,y,x+side*6,y+10,3,1);
            if(t>.28)star(x,y,2);
          }
          break;
        }
        case 'embers':case 'rune':{
          for(let i=0;i<12;i++){
            const u=(i*.37+t)%1, x=(i%2?1:-1)*(14+9*sin(i*7+u*3));
            const y=25-u*49;
            ray(x,y,x-2*sin(i+u*4),y+6*wave,1,2);
            dot(x,y,2,2);
            if(i%3===0)dot(x,y-1,3);
          }
          break;
        }
        case 'zapRing':case 'gear':{
          const gear=type==='gear';
          const radius=gear?9:26;
          const x=gear?-26:0,y=gear?2:0,h=1;
          ring(x,y,radius,radius*h,2);ring(x,y,radius-3,(radius-3)*h,1);
          for(let i=0;i<12;i++){
            const a=i*PI/6+t*(gear?4:1.5);
            const u=x+cos(a)*radius,v=y+sin(a)*radius*h;
            if(gear)dot(u,v,2,4);
            if(type==='zapRing'){
              const mid=a+PI/12,q=radius+sin(i*19+round(t*16))*8;
              ray(u,v,q*cos(mid),q*sin(mid),3,2);
              ray(q*cos(mid),q*sin(mid),radius*cos(a+PI/6),radius*sin(a+PI/6),2,2);
            }
          }
          if(gear){
            ring(23,8,10,10,2);ring(23,8,8,8,1);
            for(let i=0;i<10;i++)dot(23+cos(i*.628-t*3)*10,8+sin(i*.628-t*3)*10,3,4);
            star(23,8,4);
          }
          break;
        }
        case 'wave':case 'gust':case 'ghost':{
          for(let i=0;i<5;i++){
            const u=(t+i*.19)%1;
            if(type==='wave'){
              const x=76*u-38;
              for(let j=0;j<22;j++){
                const w=round(9*(1-j/23));
                dot(x-6*sin(j*.24),28-j*wave*1.8,1,w*2+1,2);
                dot(x-6*sin(j*.24)+w,28-j*wave*1.8,j>16?3:2,2);
              }
              star(x,23-43*wave,2);
            }else{
              for(let j=0;j<19;j++){
                const x=(u-.5)*60+j-9,y=(i-2)*12+sin(j*.25+t*7)*3;
                if(type==='ghost'){
                  for(const d of [-1,1])dot(d*(18+15*u+cos(j*.2)*5),y,1+j%3,2,1);
                }else dot(x,y,j>14?3:2,1+j%2);
              }
            }
          }break;
        }
        case 'sprout':case 'thorns':{
          for(let i=0;i<min(count,6);i++){
            const x=(i-(min(count,6)-1)*.5)*11;
            const h=(shape==='bamboo'?26+9*sin(i*8):45+10*sin(i*8))*open;
            for(let j=0;j<h;j++){
              const u=x+(shape==='bamboo'?0:5*sin(j*.16+t*5+i)),w=round(4*(1-j/h))+1;
              dot(u,29-j,0,2*w+1,1);dot(u,29-j,1,2*w-1,1);dot(u-w+1,29-j,2);
              if(j%10===5){
                if(shape==='tentacle')dot(u+2,29-j,3,3);
                else if(shape==='bamboo')dot(u,29-j,3,8,1);
                else ray(u,29-j,u+(j%20===5?6:-6),22-j,2,2);
              }
            }
          }break;
        }
        case 'crown':{
          const y=-17-10*open;
          for(let x=-13;x<=13;x++){
            const h=5+round(8*abs(cos(x*PI/13)));
            dot(x,y-h/2,1,1,h);dot(x,y-h,3,1,2);dot(x,y,2,1,3);
          }
          for(const d of [-1,0,1])star(d*13,y-13,2);
          break;
        }
        case 'fangs':case 'horns':case 'wings':{
          for(const d of [-1,1]){
            if(type==='wings'){
              for(let i=0;i<6;i++){
                const x=d*(35-i*3),y=-25+i*8-wave*7;
                ray(d*9,i*3,x,y,1,5);ray(d*10,i*3-1,x,y,3,3);
                star(x,y,1);
              }
            }else if(type==='horns'){
              for(let j=0;j<25;j++){
                const w=round(8*(1-j/25))+1;
                dot(d*(3+open*j),6-j*j*.043,1,w);dot(d*(3+open*j),4-j*j*.043,3,w>>1);
              }
            }else{
              for(let j=0;j<18;j++){
                const w=round(7*(1-j/18))+1;
                dot(d*13,d*(27-18*wave-j),1,w,1);
                dot(d*13,d*(27-18*wave-j),3,w-1,1);
                dot(-d*13,d*(27-18*wave-j),2,w,1);
              }
            }
          }break;
        }
        case 'sweep':case 'cut':{
          for(let i=0;i<58;i++){
            if(i/58>t*2.8 || i/58<t*1.9-.8)continue;
            const s=sin(i*PI/58),x=i-29,y=12*s-5;
            if(type==='sweep')dot(x,y,2,1,round(6*s)+1);
            else dot(-x,y+x*.8,2,round(8*s)+1,1);
            dot(type==='sweep'?x:-x,type==='sweep'?y-1:y+x*.8,3,2);
          }break;
        }
      }
    }
    function travel(t){
      const {shape='star'}=detail;
      if(shape==='tongue'){
        const u=min(1,sin(t*PI)*1.6);
        ray(0,0,u*dx,u*dy,1,5);ray(0,0,u*dx,u*dy,2,3);dot(u*dx,u*dy,2,7);return;
      }
      for(let i=0;i<(shape==='web'?1:12);i++){
        const u=max(0,min(1,t*1.3-i*.027)),x=u*dx,y=u*dy;
        const s=sin(i*4+t*11)*min(15,3+i)*sin(u*PI);
        if(shape==='web'){
          for(let j=0;j<8;j++)ray(x,y,x+14*cos(j*PI/4),y+14*sin(j*PI/4),3);
          for(let j=4;j<=12;j+=4)ring(x,y,j,j,2);
        }else if(shape==='wave'){
          if(i%3===0)ring(x,y,3+i,8+i,2);
        }else mote(shape,x+nx*s,y+ny*s,t+i);
      }
    }
    let last=-1;
    const start=performance.now();
    function frame(now){
      if(!el.isConnected)return;
      const t=max(0,(now-start)/ms);
      if(t>=1){el.remove();return;}
      const step=Math.floor(t*ms/32);
      if(step!==last){
        last=step;g.clearRect(0,0,cv.width,cv.height);g.save();g.translate(round(x0),round(y0));
        g.globalAlpha=min(1,(1-t)*(type==='bolt'?14:4));
        if(type==='beam'||type==='orbital')beam(t);
        else if(type==='bolt'||type==='drain'||type==='meteor')flight(t);
        else if(type==='ward'||type==='roar'||type==='slash')local(t);
        else if(type==='travel')travel(t);
        else field(t);
        g.restore();
      }
      requestAnimationFrame(frame);
    }
    frame(start);return true;
  }
  const schools={humano:'arcane',elfo:'lunar',angel:'holy',gnomo:'shock',driade:'leaf',
    infernal:'fire',draconido:'fire',hada:'fairy',alienigena:'plasma',elfo_oscuro:'dark',
    vampiro:'blood',mediano:'poison'};
  const races=new Map(A.Seed.spells.map(s=>[s.id,s.racial]));
  function bolt(a,b,element,id,ms){
    const color=schools[races.get(id)]||element;
    return animate(color==='shock'?'beam':'bolt',a,b,color,ms);
  }
  function effect(type,p,tint,ms=780,shape,count){
    return animate(type,p,p,tint,ms,1,{shape,count});
  }
  function trail(shape,a,b,tint,ms){
    return animate('travel',a,b,tint,ms,1,{shape});
  }
  A.BattleArt={mountShip,animate,bolt,effect,trail};
})(window.Aventurs);
