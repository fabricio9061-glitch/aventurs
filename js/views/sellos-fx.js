// Sellos de lanzamiento, técnicas y pasivas. Cada animación se dibuja una sola vez.
// Las escuelas comparten la forma de su emblema, pero el trazo cambia con el rango.
(function (A) {
  'use strict';
  const palette = {
    humano:'7241d3 c27cff f6d5ff', elfo:'4370cb 7acfff f7ffff',
    mediano:'188551 83ed57 fff98d', draconido:'a53217 ff7627 ffe15a',
    vampiro:'920f49 eb215b ffaaac', elfo_oscuro:'5516a5 975cff efabff',
    gnomo:'26609c 4fe9ff fff68c', alienigena:'137d7a 46ffad e4ff94',
    infernal:'a51538 ff462c ffad28', angel:'c4791c ffca51 fffff0',
    hada:'b436b7 ff79cf afffff', driade:'19754e 62dd80 e7ff8b',
    enano:'966139 e4a963 fff1a4', orco:'a12c20 ff5834 ffda76',
    robot:'2e66b6 4cd2ff dbffff', goliat:'715d51 d9a87e fff4cf',
    minotauro:'aa461e f09435 fff1be', licantropo:'4957a9 939eff edffff',
    ice:'315dd1 4ecbff e6ffff', heal:'128466 41ed8a eaffbe',
    poison:'5c8c20 a3f430 f0ffb5', paw:'9c572d f6a550 fff3bd',
    star:'b26a25 ffcc41 ffffd8', water:'154bab 239cff 88ffff',
    wind:'388482 7de0c9 ebffff', lock:'604aa0 b49af4 f2deff',
    coin:'b36a15 ffd03a fffdab', down:'973454 ff6277 ffe7d2',
    up:'228467 69ffaa fffdaa', sight:'a65c1f ffc764 fffacc',
  };
  const schools = {arcane:'humano', light:'elfo', nature:'driade', shadow:'elfo_oscuro',
    fire:'draconido', holy:'angel', ice:'ice'};
  const exceptions = {
    chispa:'gnomo', estatica:'gnomo', relampago:'gnomo', trueno:'gnomo',
    tormenta_arcana:'gnomo', tormenta_vacio:'elfo_oscuro', singularidad:'alienigena',
    piel_de_piedra:'enano', nube_venenosa:'poison', drenar_vida:'vampiro',
    prisa:'wind', ojo_de_halcon:'sight', llamas_infierno:'infernal',
  };
  const icons = {
    paw:'paw', shield:'enano', poison:'poison', feather:'wind', fist:'orco', heart:'heal',
    skull:'poison', 'biome-abyss':'water', fire:'draconido', skulls:'poison', bleed:'vampiro',
    spark:'gnomo', coins:'coin', gear:'robot', eye:'elfo_oscuro', cold:'ice', swords:'orco',
    crown:'star', stars:'hada', target:'sight', 'arrow-up':'up', heal:'heal', spell:'humano',
    compass:'sight', warning:'infernal', blind:'elfo_oscuro', 'arrow-down':'down',
    hourglass:'lock', lock:'lock', grab:'lock', breath:'wind', ice:'ice', moon:'elfo',
    sun:'angel', storm:'gnomo', food:'heal',
  };
  const states = {weak:'down', shred:'down', exposed:'sight', stagger:'down', fear:'infernal',
    blind:'elfo_oscuro', silence:'lock', noheal:'lock', manaburn:'gnomo', dispel:'wind',
    grab:'lock', prone:'down', stun:'star', steal:'coin', rally:'up', fury:'orco', vigor:'heal',
    immune:'enano', buff:'up'};
  const ranks = [1,5,9,13,17,21,25];
  const spells = new Map(), tech = new Map(), passives = new Map();
  for (const s of A.Seed.spells) {
    const emblem = s.racial || exceptions[s.id] || (s.heal ? 'heal' : schools[s.school]);
    const rank = s.racial ? ranks.indexOf(s.schoolRank || 1) :
      s.heal ? 2 : s.area ? 5 : s.damage ? 3 : 1;
    spells.set(s.id, [emblem, s.racial && s.heal && !s.schoolRank ? 2 : rank]);
  }
  for (const race of A.Seed.races) passives.set(race.passive, race.id);
  for (const [race, first] of Object.entries(A.Techniques.TECH)) {
    tech.set(first.id, [race,0]);
    for (const d of A.Techniques.DISC[race]) tech.set(d.id,[race,ranks.indexOf(d.rank)]);
  }
  const cache = new Map();
  const {round, sin, cos, PI, abs} = Math;
  function strip(id, mode) {
    const key = id + '/' + mode;
    if (cache.has(key)) return cache.get(key);
    const canvas = document.createElement('canvas');
    canvas.width = 400; canvas.height = 40;
    const g = canvas.getContext('2d');
    if (!g) return null;
    const colors = ['#140f29', ...palette[id].split(' ').map(s=>'#'+s), '#ffffff'];
    function dot(x,y,c,w=1,h=w) {
      g.fillStyle=colors[c];
      g.fillRect(round(x)-(w>>1),round(y)-(h>>1),w,h);
    }
    function line(x,y,u,v,c,w=1) {
      const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)));
      for(let i=0;i<=n;i++) dot(x+(u-x)*i/n,y+(v-y)*i/n,c,w);
    }
    function ring(x,y,r,h,c,start=0,len=2*PI) {
      for(let a=start;a<=start+len;a+=.04) dot(x+cos(a)*r,y+sin(a)*h,c);
    }
    function disk(x,y,r,c) {
      for(let i=-r;i<=r;i++) dot(x,y+i,c,2*Math.floor(Math.sqrt(r*r-i*i))+1,1);
    }
    function spark(x,y,r=2) {
      dot(x,y,3,1,2*r+1);dot(x,y,3,2*r+1,1);dot(x,y,4);
    }
    function glyph(t) {
      const pulse=round(2*sin(t*PI));
      for(const d of [-1,1]){
        switch(id){
          case 'humano':
            line(0,-10,d*7,0,2,3);line(d*7,0,0,10,2,3);
            line(0,-10,d*7,0,3);line(d*7,0,0,10,3);spark(0,0,pulse+1);break;
          case 'elfo':
            if(d<0)break;
            for(let x=-9;x<=9;x++)for(let y=-9;y<=9;y++)
              if(x*x+y*y<=81 && (x-4)**2+(y+3)**2>65)dot(x,y,x*x+y*y>60?3:2);
            spark(5,-4,1+pulse);break;
          case 'mediano':
            for(const j of [-1,1]){
              disk(d*4,j*4,4,2);dot(d*5,j*5,3,3,2);line(0,0,d*4,j*4,1);
            }
            line(0,0,-3,10,2,2);spark(0,0);break;
          case 'draconido': case 'infernal':
            for(let i=0;i<15;i++){
              const x=d*(3+Math.sin(i*.31)*2),y=7-i;
              dot(x,y,1,Math.max(1,7-(i>>1)),1);dot(x,y,2,Math.max(1,5-(i>>1)),1);
            }
            if(id==='infernal'){
              line(d*4,-2,d*9,-7,2,3);line(d*9,-7,d*9,-11,3);line(d*4,1,0,4,4,2);
            }else{
              for(let j=0;j<17+pulse;j++)dot(sin(j*.4+t*6)*j*.15,8-j,j<10?3:2,Math.max(1,8-(j>>1)),1);
            }break;
          case 'vampiro':
            line(d*2,-2,d*9,-6,2,3);line(d*9,-6,d*7,3,1,2);
            line(d*7,3,d*4,0,2,2);line(d*4,0,d*3,6,3);
            disk(0,4,3,2);line(0,-2,0,4,2,3);dot(-1,3,4);break;
          case 'elfo_oscuro': case 'sight':
            if(id==='sight'){ring(0,0,7,7,2);line(d*5,0,d*10,0,3);line(0,d*5,0,d*10,3);dot(0,0,4,3);break;}
            for(let i=-9;i<=9;i++)dot(i,d*(3+pulse)*(1-i*i/81),2,2);
            disk(0,0,3,3);dot(0,0,0,2,5);dot(1,-1,4);break;
          case 'gnomo':
            line(4,-10,-4,1,2,4);line(-4,1,4,-1,2,3);line(4,-1,-4,10,2,4);
            line(4,-10,-4,1,3,2);line(-4,1,4,-1,3,2);line(4,-1,-4,10,3,2);break;
          case 'alienigena':
            ring(0,0,7,7,1);ring(0,0,10,3,2);disk(0,0,4,2);disk(-1,-1,2,3);
            dot(d*10*cos(t*6),d*3*sin(t*6),4,2);break;
          case 'angel':
            for(let j=0;j<3;j++)line(d*3,j*3,d*(10-j*2),j*4-5-pulse,3,2);
            ring(0,-7,5,2,2);line(0,-3,0,8,2,3);spark(0,1,3);break;
          case 'hada':
            disk(d*6,-4,4,2);disk(d*4,4,3,2);disk(d*7,-5,2,3);dot(d*4,4,3,2);
            line(d*2,0,d*9,-8,1);line(0,-3,d*3,-8,3);dot(0,0,4,1,9);break;
          case 'driade':
            for(let j=0;j<10;j++){
              const w=1+round(3*sin(j*.34));
              dot(d*(j+1),4-j,2,w,2*w-1);dot(d*(j+1),4-j,3);
            }
            line(0,9,0,-8,3,2);dot(0,-5,2,5,6);dot(0,-7,3,3);break;
          case 'enano':
            for(let j=-8;j<10;j++){
              const w=8-round(Math.max(0,j-1)**2/8);
              dot(d*w,j,3,2);dot(d*w/2,j,d<0?2:1,w,1);
            }
            line(-8,-8,8,-8,3);line(0,-7,0,7,3);dot(0,-1,3,7,2);break;
          case 'orco': case 'licantropo':
            if(id==='licantropo')ring(0,0,10,10,2,.2+t,4.5);
            for(let j=-1;j<=1;j++)for(let i=-8;i<=8;i++){
              const x=j*5-i*.48;
              dot(x,i,2,abs(i)<6?3:1,1);dot(x-1,i,3);
            }break;
          case 'robot':
            for(let i=0;i<6;i++){
              const a=PI*i/3+t;
              line(9*cos(a),9*sin(a),9*cos(a+PI/3),9*sin(a+PI/3),2,2);
            }
            dot(0,0,1,10);dot(0,0,3,6);dot(0,0,2,3);break;
          case 'goliat':
            for(let j=0;j<16;j++){
              const w=round(j*.64);
              dot(d*w/2,j-8,d<0?2:1,w+1,1);
              if(j<7)dot(d*w/2,j-8,3,w+1,1);
            }
            line(-10,8,10,8,2,2);break;
          case 'minotauro':
            line(0,1,d*7,-1,2,4);line(d*7,-1,d*10,-6,3,3);
            line(d*10,-6,d*9,-10,3);dot(0,3,1,9,8);dot(d*2,2,3,2);
            dot(0,7,2,6,3);dot(1,7,0);dot(-1,7,0);dot(-2,2,3,2);break;
          case 'ice':
            for(let a=0;a<6;a++){
              const u=cos(a*PI/3),v=sin(a*PI/3);
              line(0,0,10*u,10*v,2,2);line(5*u,5*v,7*u+d*3*v,7*v-d*3*u,3);
            }spark(0,0);break;
          case 'heal':dot(0,0,2,6,18);dot(0,0,2,18,6);spark(0,0,7);break;
          case 'poison':disk(0,-2,7,2);dot(0,5,2,9,5);dot(d*3,-1,0,4);dot(d*2,7,0,1,3);break;
          case 'paw':disk(0,4,5,2);disk(d*3,-5,2,3);disk(d*8,-1,2,2);break;
          case 'star':line(0,0,d*6,d*6,2,2);line(0,0,-d*6,d*6,2,2);spark(0,0,9);break;
          case 'water':case 'wind':
            for(let j=-1;j<=1;j++)for(let i=-8;i<=8;i++)dot(i,j*5+sin(i*.4+t*6)*2,j===0?3:2,2);break;
          case 'lock':ring(0,-3,5,6,3);dot(0,3,2,15,11);disk(0,2,2,0);dot(0,5,0,2,4);break;
          case 'coin':disk(0,0,8,2);ring(0,0,6,6,1);dot(0,0,3,3,9);break;
          case 'down':case 'up':{
            const dir=id==='up'?-1:1;
            for(const j of [-1,1])line(0,dir*(j*4+3),d*7,dir*(j*4-3),j===1?3:2,3);
            break;
          }
        }
      }
    }
    for(let f=0;f<10;f++){
      const t=f/10, a=t*PI, r=11+5*sin(a);
      g.save();g.translate(20+40*f,20);
      g.beginPath();g.rect(-20,-20,40,40);g.clip();
      g.globalAlpha=Math.min(1,.42+f*.3,(10-f)*.31);
      // Cada rango tiene una silueta distinta incluso sin color.
      if(mode===0 || mode===6) {
        for(let i=0;i<3;i++)ring(0,0,r,r,2,a+i*2*PI/3,1.45);
      }
      if(mode===1 || mode===6){
        for(let i=0;i<4;i++){
          const b=a*.5+i*PI/2;
          line(r*cos(b),r*sin(b),-r*sin(b),r*cos(b),2);
          spark(r*cos(b),r*sin(b),1);
        }
      }
      if(mode===2 || mode===7){
        ring(0,11,r,3,2);ring(0,13,r-3,3,1);
        for(let i=-3;i<=3;i++)dot(i*5,15-((t*28+i*i*5)%30),3,2);
      }
      if(mode===3 || mode===5){
        for(let i=0;i<8;i++){
          const b=i*PI/4+(mode===5?a:0);
          line(11*cos(b),11*sin(b),r*cos(b),r*sin(b),i%2?2:3,2);
        }
      }
      if(mode===4 || mode===5){
        for(let i=0;i<6;i++){
          const b=a+i*PI/3;
          spark(r*cos(b),r*sin(b),i%2?1:2);
        }
      }
      spark(14*cos(2*a),14*sin(2*a),1);
      g.translate(0,round((mode===7?5-10*t:3-3*sin(a))));
      disk(0,0,10,0);
      glyph(t);
      g.restore();
    }
    const url=canvas.toDataURL('image/png');
    cache.set(key,url);
    return url;
  }
  function draw(r, id, mode, side) {
    if(!r || !palette[id] || !A.CombatFx?.kit || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    const url=strip(id,mode);
    if(!url) return false;
    const size=Math.max(40,Math.min(side?100:132,round(Math.min(r.width,r.height)*(side ? .52 : .68))));
    const ms=mode===7?720:mode===6?760:540;
    const el=A.CombatFx.kit.spawn('fx-pixel-hit',r.left+r.width*(side || .5),r.top+r.height*(side ? .32 : .46),null,ms+50);
    if(!el) return false;
    el.style.setProperty('--px-fx-size',size+'px');
    el.style.setProperty('--px-fx-time',ms+'ms');
    el.style.backgroundImage='url("'+url+'")';
    return true;
  }
  A.SealFx = {
    spell:(r,id)=>spells.has(id) && draw(r,...spells.get(id),.82),
    technique:(r,id)=>tech.has(id) && draw(r,...tech.get(id),.82),
    passive:(r,id)=>draw(r,passives.get(id),7,.18),
    creature:(r,skill)=>draw(r,icons[skill?.icon],skill?.kind==='passive'?7:3,.8),
    status:(r,id)=>draw(r,states[id],3),
  };
})(window.Aventurs);
