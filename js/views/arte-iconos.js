// Miniaturas de combate. Una textura de 40 x 40 por combinación, sin animación.
((A) => {
  'use strict';
  const cache = new Map();
  const colors = {
    violet:['#341957','#8241ce','#c895ff','#fff3ff'],
    ice:['#143367','#2076cf','#65eaff','#edffff'],
    jade:['#074147','#119b87','#70f9b5','#ebffdb'],
    ember:['#721232','#f54721','#ffac28','#fffabe'],
    rose:['#670f43','#de1955','#ff779e','#fff1de'],
    gold:['#733715','#d88923','#ffda65','#fffdd5'],
    shadow:['#21133c','#6334a0','#ae84fc','#eddcff']
  };
  const edge='#100c20', brass='#955020', gold='#ffd476', cream='#fffbd5';
  function paint(kind, hue, extra) {
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=40;
    const c=canvas.getContext('2d');
    const [dark,mid,light,white]=colors[hue];
    function grad(x,y,r,palette) {
      const g=c.createRadialGradient(x,y,0,x,y,r);
      palette.forEach((v,i)=>g.addColorStop(i/(palette.length-1),v));
      return g;
    }
    const glow=(x,y,r)=>grad(x,y,r,[light+'90',mid+'55',dark+'00']);
    c.fillStyle=glow(20,20,20); c.fillRect(0,0,40,40);
    function draw(path,fill,stroke=edge,w=1.5) {
      c.beginPath(); path();
      if(stroke){ c.lineWidth=w;c.strokeStyle=stroke;c.lineJoin='round';c.stroke(); }
      if(fill){ c.fillStyle=fill;c.fill(); }
    }
    const poly=(pts,f,s,w)=>draw(()=>{
      c.moveTo(pts[0],pts[1]);
      for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
      c.closePath();
    },f,s,w);
    const disk=(x,y,r,f,s,w)=>draw(()=>c.arc(x,y,r,0,Math.PI*2),f,s,w);
    function star(x,y,r,f=cream) {
      poly([x,y-r,x+r*.23,y-r*.23,x+r*.8,y,x+r*.23,y+r*.23,x,y+r,x-r*.23,y+r*.23,x-r*.8,y,x-r*.23,y-r*.23],f,null);
    }
    function gem(x,y,r) {
      poly([x,y-r,x+r*.72,y,x,y+r,x-r*.72,y],mid,edge,3);
      poly([x,y-r,x+r*.72,y,x,y+r,x-r*.72,y],mid,gold,1.6);
      poly([x,y-r,x,y+1,x-r*.72,y],white,null);
      poly([x,y+1,x+r*.72,y,x,y+r],dark,null);
      star(x,y,3);
    }
    const shine=grad(15,11,23,[white,light,mid,dark]);
    const metal=grad(14,10,25,[cream,gold,brass,'#512538']);
    function mirror(fn) {
      fn(); c.save();c.translate(40,0);c.scale(-1,1);fn();c.restore();
    }
    switch(kind) {
      case 'tails':
        for(const [x,y,a] of [[19,35,-.61],[21,35,.61],[20,36,0]]) {
          c.save();c.translate(x,y);c.rotate(a);
          poly([0,0,-6,-6,-8,-14,-6,-21,-1,-27,1,-33,6,-25,7,-17,5,-9], '#9388ac',edge,2);
          poly([-1,-3,-6,-11,-5,-20,0,-27,2,-29,4,-22,2,-13], '#fff4ed',null);
          poly([-6,-21,-1,-27,1,-33,6,-25,6,-19,2,-23,1,-18,-1,-22,-5,-18], '#d92c52',null);
          poly([-4,-23,1,-31,1,-26], '#ff9a93',null);c.restore();
        }
        gem(20,30,5);break;
      case 'heart':
        poly([20,35,5,20,4,12,9,7,16,7,20,11,24,7,31,7,36,12,35,20],shine,brass,3);
        poly([20,32,8,19,7,13,10,10,15,10,20,15,25,10,30,10,33,14,32,19],mid,light);
        poly([8,18,20,22,31,18,20,31],dark,null);
        poly([20,22,31,18,20,28],light,null);
        star(12,14,6);star(32,7,6);break;
      case 'book':
        mirror(()=>{
          poly([20,37,13,33,2,32,4,9,14,10,20,14],dark,brass,3);
          poly([20,34,13,30,4,29,6,7,15,8,20,12],gold,edge);
          poly([20,31,13,27,5,27,6,5,14,6,20,10],grad(8,8,24,[cream,'#ebbb91','#8e5a74']),brass);
          for(let y=11;y<=23;y+=4)poly([8,y,15,y+1,17,y+3,8,y+1],'#93536e',null);
          poly([3,31,3,24,9,31],gold,null);
        });
        poly([17,34,20,12,23,34,20,38],dark,brass);
        disk(20,16,14,glow(20,16,14),null);gem(20,16,11);star(29,6,5);break;
      case 'vial':
        poly([14,5,26,5,25,14,34,21,32,30,25,37,15,37,8,30,6,21,15,14], '#a2d2ed',edge,3);
        poly([16,12,24,12,24,16,32,22,29,30,24,35,15,35,10,30,8,22,16,16], '#422e54',cream);
        poly([9,22,17,20,24,23,31,21,29,29,24,34,16,34,11,29],shine,light);
        poly([14,3,26,3,24,11,16,11],metal);
        poly([12,9,28,9,27,13,13,13],gold,brass);
        gem(20,13,4);star(13,22,5);disk(24,27,2,white,null);break;
      case 'boot':
        poly([12,6,28,6,24,21,29,26,35,27,37,34,9,34,9,25,13,21],metal,edge,3);
        poly([13,9,26,9,22,21,29,29,12,29],shine,brass);
        poly([9,5,30,5,28,11,11,11],gold,brass);
        poly([11,31,35,31,35,33,11,33],gold,null);
        poly([20,21,11,13,1,10,6,17,3,17,9,23,6,23,14,27],white,dark,2);
        poly([5,14,18,22,15,25,8,21,13,22],light,null);gem(19,23,5);break;
      case 'paw':
        for(const [x,y] of [[7,17],[15,10],[25,10],[33,17],[20,26],[14,29],[26,29]])disk(x,y,y>20?6:4,grad(x-1,y-2,7,[white,light,mid,dark]));
        star(20,26,5);break;
      case 'bolt':
        poly([22,3,34,3,23,16,32,15,9,38,16,23,6,24],shine,dark,4);
        poly([23,5,29,5,18,19,26,18,14,31,20,20,11,21],white,light);
        star(14,10,5);star(30,26,5);break;
      case 'fire':
        poly([20,37,10,34,5,26,7,15,12,21,15,11,13,2,22,7,27,16,31,10,35,22,32,31,27,35],mid,dark,2);
        poly([20,36,11,30,10,23,15,26,20,16,19,9,25,20,25,25,30,20,30,29,26,34],light,null);
        poly([20,36,16,31,22,22,25,31],white,null);star(8,8,4);break;
      case 'moon':
        draw(()=>{c.moveTo(25,4);c.bezierCurveTo(-3,1,-3,41,25,36);c.lineTo(36,27);c.bezierCurveTo(14,35,9,9,25,4)},shine,light,2);
        star(28,15,10);star(35,7,3);break;
      case 'leaf':
        poly([6,33,5,21,12,12,23,10,35,3,33,20,27,30,16,34],shine,dark,3);
        poly([4,37,28,13,21,22,30,20,19,25,13,32],white,null);
        poly([13,25,13,16,16,22,22,15,20,22],dark,null);star(9,10,6);break;
      case 'shield':
        poly([20,3,35,9,32,25,26,33,20,37,9,28,5,9],metal,edge,3);
        poly([20,6,32,11,29,24,20,34,12,25,8,11],shine,gold,2);
        poly([20,7,31,11,28,24,20,33],dark,null);gem(20,18,9);break;
      case 'heal':
        poly([15,4,25,4,25,15,36,15,36,25,25,25,25,36,15,36,15,25,4,25,4,15,15,15],shine,dark,3);
        star(20,20,13);star(31,8,5);star(9,31,4);break;
      case 'coin':
        disk(20,20,16,metal,edge,3);disk(20,20,13,metal,gold,2);gem(20,20,10);star(9,9,6);break;
      case 'ice':
        mirror(()=>poly([18,35,6,25,3,13,15,19],shine,dark));
        gem(20,19,17);star(11,10,5);break;
      case 'skull':
        disk(20,17,14,shine,dark,2);
        poly([13,22,27,22,27,33,13,33],light,null);
        mirror(()=>{
          poly([8,15,18,19,16,24,10,23],edge,null);
          poly([15,29,17,29,17,34,15,34],dark,null);
        });
        poly([20,23,23,28,17,28],dark,null);star(12,11,4);break;
      case 'vortex':
        disk(20,20,13,shine,light);
        disk(20,20,9,edge,white);
        c.save();c.translate(20,20);c.rotate(-.55);
        draw(()=>c.ellipse(0,0,21,5,0,0,Math.PI),null,light,3);
        draw(()=>c.ellipse(0,0,21,5,0,0,Math.PI),null,white,1);
        c.restore();star(9,9,5);break;
      case 'slash':
        for(let i=0;i<3;i++) {
          poly([3+i*7,32+i*2,9+i*7,16+i*3,23+i*7,3+i*2,13+i*7,19+i*3],shine,mid);
        }
        star(24,21,8);break;
      case 'beam':
        poly([2,30,32,5,36,9,7,37],mid,dark,2);
        poly([3,33,32,6,34,8,5,36],light,null);
        poly([4,35,31,7,33,8],white,null);
        for(const [x,y] of [[13,26],[20,19]]) {
          draw(()=>c.ellipse(x,y,9,3,.8,0,Math.PI*2),null,light,1.5);
        }
        star(31,8,9);star(10,13,4);break;
      case 'comet':
        poly([3,37,12,21,5,24,20,9,32,19,16,34,19,27],shine,dark);
        poly([6,35,24,12,28,16],white,null);
        disk(25,15,11,grad(23,13,14,[white,light,mid,dark]),light);
        star(24,14,10);star(10,10,5);break;
      case 'star':
        poly([20,2,24,15,37,19,25,24,20,38,15,24,3,19,16,15],shine,light,2);
        star(20,19,12);star(9,9,4);star(31,31,5);break;
    }
    if(extra) { star(33,31,6,gold);star(36,24,3);star(26,35,3); }
    return canvas.toDataURL();
  }
  function image(spec,size,extra=false) {
    if(!spec) return '';
    const b=A.IconosB?.spec(spec,size,extra); if(b) return b; // v3.165.0: estilo B
    const key=spec+extra;
    if(!cache.has(key)) {
      try { cache.set(key,paint(...spec.split(' '),extra)); }
      catch { return ''; } // Conserva el dibujo anterior si no hay canvas.
    }
    return `<img class="battle-icon" alt="" aria-hidden="true" width="${size}" height="${size}" src="${cache.get(key)}">`;
  }
  const actions={spell:'book violet',item:'vial rose',flee:'boot jade',cover:'shield ice',power:'slash ember',techs:'book ember',technique:'slash ice',tame:'paw gold'};
  const skills={heart:'heart rose',stars:'star violet',fire:'fire ember',cold:'ice ice',ice:'ice ice',storm:'bolt ice',spark:'bolt gold',paw:'paw gold',coins:'coin gold',shield:'shield ice',heal:'heal jade',poison:'skull jade',skull:'skull shadow',skulls:'skull shadow',moon:'moon ice',sun:'star gold',spell:'book violet',bleed:'slash rose',swords:'slash ice',breath:'fire ice'};
  const spells=[
    [/venen|cienaga/,'skull jade'],[/curacion|aliento$|regenerar|balsamo|purificar|savia|manos_luz/,'heal jade'],
    [/sangre|carmesi|vampir|insaciable/,'heart rose'],[/corazon_dragon/,'heart ember'],[/corazon_bosque/,'heart jade'],
    [/espinas|bosque|raices|enred/,'leaf jade'],[/suerte|fortuna|afortunado|destino|moneda/,'coin jade'],
    [/gravit|singular|vacio|eclipse/,'vortex shadow'],[/mental|sueno|bruma/,'vortex violet'],
    [/helado|ventisca|congel/,'ice ice'],[/luna|plata/,'moon ice'],[/oscur|noche|invisib/,'moon shadow'],
    [/maldicion|terror|penumbra/,'skull shadow'],[/plasma|estelar|concentrado/,'beam ice'],
    [/tormenta_arcana|resonancia/,'bolt violet'],[/tesla|electri|estatica|relampago|trueno|tormenta|descarga|circuito/,'bolt ice'],
    [/escamas/,'shield ember'],[/escudo|piel/,'shield violet'],[/protector|santuario/,'shield gold'],
    [/garra|furia_salvaje/,'slash ember'],[/duelo|estocada|sello_multiple/,'slash gold'],[/daga/,'slash shadow'],
    [/meteoro|lanza_azufre|bola_de_fuego/,'comet ember'],[/fuego|infer|llama|ascua|quemar|brasas|dragon|cenizas|azufre|infierno|abrasador|apocalipsis/,'fire ember'],
    [/sagrada|divin|celestial|justicia/,'heal gold'],[/lanza_luz|chispa$|prisa|halcon/,'star gold'],
    [/hadas?|feerico|estrellas/,'star rose'],[/dardo|misil/,'comet violet']
  ];
  A.CombatIcons={
    action(id,role,duel){
      if (id==='flee' && duel) return A.IconosB?.action('yield',40) || '';
      const key = id==='attack' && role==='mage' ? 'shot' : id;
      const b = A.IconosB?.action(key,40); if (b) return b; // v3.165.0: estilo B
      const src = A.IconosTaller?.['act-'+key];
      if (src) return `<img class="battle-icon battle-forged" src="${src}" alt="" draggable="false">`;
      return image(id==='attack' ? (role==='mage'?'comet violet':'slash ice') : actions[id],40);
    },
    skill:(id,icon)=>image(id==='colas_zorro'?'tails rose':skills[icon],26),
    spell:sprite
  };
  function sprite(s,size) {
    const spec=spells.find(([re])=>re.test(s.id))?.[1] || 'star violet';
    return image(spec,size,/mayor|suprema|eterna|lluvia|tormenta|gran_|total|divina|desatado|reino_|avatar|apocalipsis/.test(s.id));
  }
})(window.Aventurs);
