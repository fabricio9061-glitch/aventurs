// Arte de inventario. Coordenadas de dibujo en 32 unidades, trama final de 64 píxeles.
(function (A) {
  'use strict';
  const { mix, shade, hashStr } = A.Sprites._kit;
  const gold = '#ffbf4a', cream = '#ffefad', ink = '#191325';
  const ranks = {common:0, uncommon:1, rare:2, epic:3, legendary:4};
  function design(it, sh, p, base) {
    const id = (it.id || it.name || '').replace(/^item_bag_/, 'bag_');
    const seed = hashStr(id) >>> 0;
    const rank = ranks[it.rarity] || 0;
    const kind = sh.shape, fam = sh.o.fam || sh.o.base || kind;
    const metal = /^x(blade|axe|hammer|armor|spear|scepter|mace)/.test(kind) ||
      /coin|ingot|amulet|crown|ring|key|gauntlet/.test(fam);
    const jewel = /gem|crystal|core|essence|pearl|orb|eye|vial|brew/.test(fam);
    const organic = it.subtype === 'food' || /pelt|tuft|wing|feather|plant|meat|fabric/.test(fam);
    Object.assign(p, { rim:gold, lit:cream, line:ink, brass:'#9d5026', snow:'#fff9e5',
      stone:p.g || p.c || '#7ef7ff', leather:'#6b352c', seam:'#e49d55', glass:'#9de5ff' });
    function draw(P) {
      const {poly,rect,dot,ell,put,fine}=P;
      const stroke=(pts,w,k)=>P.line(pts,w,w,k);
      function star(x,y,r,k='snow') {
        poly([[x,y-r],[x+.5,y-.5],[x+r*.8,y],[x+.5,y+.5],[x,y+r],[x-.5,y+.5],[x-r*.8,y],[x-.5,y-.5]],k);
        put(x-.5,y-.5,k);
      }
      function gem(x,y,r,k='stone'){
        for(const [d,c] of [[r+.8,'line'],[r+.35,'rim'],[r,k]])
          poly([[x,y-d],[x+d*.78,y],[x,y+d],[x-d*.78,y]],c);
        poly([[x,y-r],[x,y+.3],[x-r*.76,y]],'lit');
        fine(x-.5,y-.5,'snow');
      }
      function band(x,y,w) {
        rect(x,y,w,2.1,'brass');rect(x+.3,y,w-.6,1.25,'rim');rect(x+1,y,w*.26,.6,'lit');
      }
      // Los modelos comparten técnicas de dibujo y materiales, nunca la ilustración de otra versión.
      const v=seed%5, q=(seed>>3)%4, tier=rank+1;
      const accent=['#ff565a','#9e72ff','#31e4dd','#83dc54','#ffa033','#49a6ff','#f366aa'][seed%7];
      const cold=/hielo|escarcha|frio|mana|agua|glacial|luna|niebla/.test(id);
      const hot=/fuego|llama|igne|rojo|sangre|infer|fenix|lava/.test(id);
      const hue=hot?'#ff492a':cold?'#38caff':/sombra|oscuro|vacio|abism/.test(id)?'#aa64ff':accent;
      Object.assign(p,{j:hue,ice:'#c7eeff',dark:'#291737',red:'#b22242',green:'#39794c',spring:'#a6df50',
        trim:rank>1?'#ffce64':'#d99549',steel:'#8897bb',ivory:'#efce96',copper:'#a64e28',violet:'#7043b6',
        light:mix(p.b,cream,.43),deep:mix(p.b,'#221339',.54),shade:'#433150',rose:'#ff6851'});
      const shape=(k,...a)=>poly(Array.from({length:a.length/2},(_,i)=>[a[i*2],a[i*2+1]]),k);
      const edge=(k,w,...a)=>stroke(Array.from({length:a.length/2},(_,i)=>[a[i*2],a[i*2+1]]),w,k);
      function both(fn){for(const d of [-1,1])fn((x)=>16+d*x,d);}
      function crystal(x,y,r,k='j'){
        const w=r*.78;
        shape('line',x,y-r-1,x+w+1,y-r*.25,x+w*.8,y+r*.55,x,y+r+1,x-w*.8,y+r*.55,x-w-1,y-r*.25);
        shape(k,x,y-r,x+w,y-r*.25,x+w*.7,y+r*.5,x,y+r,x-w*.7,y+r*.5,x-w,y-r*.25);
        shape(k+'~',x+w,y-r*.25,x,y+r,x+w*.7,y+r*.5);
        shape('snow',x,y-r,x-w*.35,y-r*.19,x-w,y-r*.25);
        shape('ice',x-w,y-r*.25,x-w*.35,y-r*.19,x,y+r);
        edge('lit',.28,x-w*.35,y-r*.19,x+w,y-r*.25);
      }
      function medallion(x,y,r,k='j'){
        for(const [a,c] of [[r+1,'line'],[r+.5,'trim'],[r-.5,'brass'],[r-1,'dark']])dot(x,y,a,c);
        crystal(x,y,r-.9,k);
      }
      function leaf(x,y,dx,dy,k='green'){
        const a=x+dx*.45,b=y+dy*.45;
        shape(k,x,y,a+dy*.27,b-dx*.27,x+dx,y+dy,a-dy*.27,b+dx*.27);
        shape(k==='green'?'spring':'light',x,y,a+dy*.22,b-dx*.22,x+dx,y+dy);
      }
      function plumage(x,y,d,k){
        for(let n=2;n>=0;n--){
          const a=y+n*2.5;
          shape('line',x,a,x+d*(10-n*2),a-7+n,x+d*(7-n),a-1,x,a+3);
          shape(k,x,a,x+d*(9-n*2),a-6+n,x+d*(6-n),a-1,x,a+2);
          edge('lit',.4,x,a,x+d*(7-n*2),a-4+n);
        }
      }
      function flask(){
        const n=/menor/.test(id)?0:/divina|eterno/.test(id)?4:/suprema|elixir_vida/.test(id)?3:/mayor/.test(id)?2:/mana|curacion/.test(id)?1:v;
        const w=[6,10,10,11,11][n], neck=8;
        if(/mana/.test(id))p.b='#184df4';
        if(/curacion/.test(id))p.b='#df1430';
        if(/invisib/.test(id))p.b='#5cbcd8';
        p.fluid=mix(p.b,'#fefcff',.44);
        p.depth=mix(p.b,'#300d44',.56);
        if(n>=3)both((x,d)=>plumage(x(5),11,d,n===4?'rim':'ice'));
        function bottle(s,c){
          const a=w-s,h=29-s;
          const outline=[
            [4,9,5,13,a,16,a,25,3,h,0,h],
            [3,9,4,12,a-2,14,a,18,a-1,24,6,h,0,h],
            [3,9,4,12,a,16,a-2,24,0,h],
            [3,10,7,11,a,14,a,19,7,24,0,h],
            [4,9,5,13,a,19,8,25,5,h,0,h]
          ][n];
          const pts=[];
          for(let i=0;i<outline.length;i+=2)pts.push([16+outline[i],outline[i+1]]);
          poly([...pts,...pts.slice().reverse().map(([x,y])=>[32-x,y])],c);
        }
        bottle(0,'ice');bottle(.65,'shade');bottle(1.45,'b');
        P.recolor(['b'],'depth',(x,y)=>y<16+Math.cos(x*.6)||x>16+w*.53||y>24+(x-16)*.19);
        P.recolor(['b','depth'],'fluid',(x,y)=>Math.abs(y-16-Math.cos(x*.6))<.8);
        rect(12,4,8,6,'glass');rect(13,2,6,5,'leather');band(10.5,6,11);
        edge('trim',1,11,10,16,13,21,10);gem(16,12,1.85,'b');
        if(n>=2){edge('rim',.75,16-w*.68,24,16,28,16+w*.68,24);star(6,10,2.5);}
        if(n===4)crystal(16,4,3,'b');
        if(/curacion/.test(id)){rect(12.5,19.5,7,2,'snow');rect(15,17,2,7,'snow');}
        else if(/mana/.test(id)){dot(16,21,3.4,'snow');dot(17.35,19.9,2.8,'b');star(18,19,1.7);}
        else if(/vida|sangre/.test(id)){dot(14,20,2.2,'snow');dot(18,20,2.2,'snow');shape('snow',12,20,20,20,16,25);}
        else if(/velocidad|fuerza/.test(id))shape('lit',16,17,20,17,17,20,20,20,13,25,15,22,12,22);
        else if(/antidoto|regenera/.test(id)){leaf(16,24,4,-7,'lit');leaf(16,24,-4,-5,'lit');}
        else star(16,21,4);
        edge('snow',.6,17-w,19,18-w,16,20-w,14.5);dot(18-w,21,.68,'snow');
      }
      function satchel(){
        const n=['bag_basic','bag_reforzada','bag_large','bag_advanced','bag_arcane'].indexOf(id);
        p.b=['#9c5632','#8b3744','#447349','#275189','#6330a2'][n]||'#50303e';
        p.j=['#ffbe45','#ff6148','#b8ed65','#5defff','#fe84ff'][n]||'#ffbc77';
        const top=n===4?4:n>=2?7:6;
        edge('leather',1.6,11,8,12,3,19,2,22,8);
        both((x,d)=>{
          if(n===4)plumage(x(6),10,d,'rim');
          if(n>=1){rect(x(11)-3,15,6,12,'b~');rect(x(11)-3,16,6,5,'leather');band(x(11)-2,19,4);}
        });
        shape('b',5,12,8,top,22,top,26,12,26,26,23,29,9,29,6,26);
        if(n===2||n===3){
          rect(4,3,24,6,n===3?'ice':'ivory');ell(5,6,2.4,3,'brass');dot(5,6,1.5,'lit');
          for(let x of [10,21])rect(x,2.5,2,7,'leather');
        }
        for(let x of [8,18]){rect(x,19,6,8,'leather');rect(x+.4,20,5.2,5,'b');band(x,20,6);put(x+2,23,'rim');}
        shape('b~',6,10,25,10,26,15,16,22,5,16);
        shape('b',6,top+2,22,top,26,top+3,25,14,16,19,6,14);
        edge('trim',.75,6,13,16,18,25,13);
        for(let x of [9,21]){rect(x,9,2.5,8,'leather');band(x-.5,13,3.5);}
        if(n===3){edge('seam',1,4,22,20,9);rect(3,19,5,7,'leather');band(3,20,5);}
        if(n===4){edge('rim',.6,10,10,16,6,22,10);star(26,5,2.5);}
        medallion(16,15,3+Math.max(0,n)*.38);
      }
      function armor(){
        const robe=/robe|tunic|tabard/.test(sh.o.kind),heavy=/plate|chain|brigandine/.test(sh.o.kind);
        const wide=heavy?14:11+v*.5;
        p.b=p.b||p.m||'#5a6884';p.edge=rank>1?'#fbc467':mix(p.c||p.b,cream,.35);
        p.panel=mix(p.b,'#181432',.45);
        shape('panel',6,5,12,2,20,2,26,5,24,19,28,30,16,27,4,30,8,19);
        both(x=>{
          const hem=robe?30:25+v*.8;
          shape('b',16,8,x(8),6,x(9),15,x(6),19,x(10),hem-1,x(2),hem,16,23);
          shape('panel',16,11,x(6),15,x(4),19,x(6),hem-2,16,23);
          edge('edge',.55,x(7),18,x(9),hem-1,x(3),hem-2);
          if(heavy)for(let i=0;i<3;i++){
            const y=10+i*3;shape('b',16,y,x(9),y-3,x(7),y+2,16,y+5);
            edge('edge',.52,16,y+4,x(7),y+1);
          }
          else for(let i=0;i<3;i++)edge(i===0?'edge':'b~',.55,x(7-i),9,16,16+i);
          const h=4+q, style=sh.o.shoulder;
          if(style==='none'||robe){
            shape('b',x(5),6,x(10),6,x(14),17,x(9),19,x(7),11);
            edge('edge',.85,x(9),17,x(14),15);
            if(style!=='wing'&&style!=='fur')return;
          }
          if(style==='round'||style==='fur'){
            dot(x(10),9,4.8,style==='fur'?'ivory':'b');
            if(style==='fur')for(let a=0;a<5;a++)leaf(x(7+a*1.4),9,1,5+a%2,'ivory');
            else edge('edge',.8,x(6),10,x(10),13,x(14),10);
            return;
          }
          if(style==='wing'){plumage(x(5),9,x(1)-16,'edge');return;}
          shape('panel',x(5),6,x(9),h-2,x(wide),h+1,x(wide),16,x(9),14);
          shape('b',x(5),6,x(9),h-2,x(wide),h+1,x(wide-1),12,x(7),10);
          edge('edge',.8,x(6),7,x(10),h-1,x(wide),h+2);
          edge('edge',.6,x(8),10,x(wide-1),12);
          if(style==='layered')for(let n=1;n<=3;n++)edge('edge',.6,x(8),10+n,x(13),12+n);
          if(style==='spiked'||rank>2)shape('edge',x(9),h,x(wide),1+q,x(wide-1),h+3);
          if(rank>=2)gem(x(10),8+q*.4,1.65,'j');
        });
        shape('line',10,3,22,3,16,11);
        edge('edge',1,10,3,16,10,22,3);
        if(robe){edge('b',1.3,10,5,13,2,19,2,22,5);shape('j',12,20,17,20,13,29,12,26,9,28);}
        edge('leather',1.55,9,19,16,21,23,19);edge('trim',.55,9,18,16,20,23,18);
        gem(16,20.5,2.1,'edge');if(sh.o.collar==='hood'||sh.o.kind==='robe'){
          shape('b',8,7,12,1,20,1,24,7,16,12);shape('line',10,7,16,3,22,7,16,11);
          edge('edge',.55,10,7,16,3,22,7);gem(16,13,2.6);
        }else if(sh.o.kind==='chain'||sh.o.kind==='studded'){
          for(let j=0;j<3;j++)for(let i=0;i<5;i++)dot(11+i*2.5,12+j*2.5,.65,'edge');
        }else medallion(16,11,2.6+rank*.33);
      }
      function relic(){
        const wand=/staff|scepter|wand/.test(fam), point=/blade|spear/.test(fam)||id==='daga_colmillo';
        p.m=p.m||'#97a9c5';p.edge=mix(p.m,'#f8ffff',.68);
        const shaft=wand?'wd':'leather';
        const h=point?(fam==='xspear'?18:10):wand?18:19;
        const F=(u,z)=>[3+u+z*.7,29-u+z*.7];
        const facet=(k,...a)=>poly(Array.from({length:a.length/2},(_,i)=>F(a[i*2],a[i*2+1])),k);
        if(fam==='xbow'||fam==='xcrossbow'){
          const d=3+q;
          edge('ice',.36,3,5,26,28);
          edge('wd',1.45,3,5,10,4,16,d,24,9,28,23,26,28);
          edge('trim',.6,4,4,12,3,19,6,23,10,27,22,26,28);
          shape('m',3,5,9,1,8,6,14,9);shape('m',26,28,31,21,26,22,21,17);
          if(fam==='xcrossbow')edge('leather',2.2,5,27,23,9);
          edge('trim',.65,4,28,25,7);shape('edge',21,6,30,2,26,11,25,7);
          gem(21,10,2.4);return;
        }
        if(fam==='whip'){edge('wd',1.3,5,26,9,12,17,5,26,7,29,15,25,22,15,22,11,17,16,11,21,12);edge('rim',.55,6,25,10,12,17,6,26,8);gem(6,25,3);return;}
        stroke([F(1,0),F(h,0)],1.65,shaft);
        stroke([F(1,-1),F(h,-1)],.5,'trim');
        for(let i=2;i<h-1;i+=2.4)stroke([F(i,-1.5),F(i+.65,1.5)],.45,i>7?'brass':'rim');
        gem(4,28,1.9,'j');
        if(point){
          const tip=sh.o.kind==='dagger'?21:26, w=fam==='xspear'?4.5:2.6+(v%3)*.6;
          facet('m',h-1,0,h+2,-w,tip-5,-w*.7,tip,0,tip-6,w,tip-7,w*.52,h+2,w);
          facet('edge',h,-1,h+2,-w,tip-5,-w*.7,tip,0,tip-6,-1,h+3,0);
          facet('m~',h+2,0,tip,0,tip-6,w*.8);
          facet('j',h+2,0,h+4,-.6,tip-4,0,h+4,.65);
          for(let d of [-1,1])facet('trim',h-2,0,h+1,6*d,h+4,(6+q*.55)*d,h,3*d,h+1,0);
          const blade=sh.o.blade||sh.o.head;
          if(/cleaver|hook|glaive/.test(blade))facet('m',h+2,-1,tip-3,-6,tip,0,h+4,2);
          if(/serrated|flame|barbed/.test(blade))for(let j=h+4;j<tip-2;j+=3)facet('m',j,1,j-3,5,j+2,2);
          if(/trident|split|winged|crescent/.test(blade))for(const d of [-1,1])facet('edge',h+1,0,h+2,d*5,tip-2,d*6,tip-5,d*4,h+3,d*3);
          if(/great/.test(sh.o.kind))for(const d of [-1,1])facet('trim',h,d*2,h+6,d*4,h+4,d*1);
          medallion(...F(h,0),2.6);
        }else if(wand){
          const x=22,y=10;
          if(sh.o.head==='wings')both((u,d)=>plumage(20+d*2,14,d,'ice'));
          else if(/sun|star|hex/.test(sh.o.head)){
            for(let i=0;i<8;i++)diamondShard(22,10,i*Math.PI/4,i%2?7:9,'rim');
          }else if(sh.o.head==='eye'){ell(22,10,8,6,'ivory');ell(22,10,4,6,'j');ell(22,10,1,5,'line');star(19,8,2);return;}
          else if(/branch|fork|trio/.test(sh.o.head)){
            edge('wd',1.25,11,6,16,15,26,19);crystal(12,7,3);crystal(26,18,3);
          }else if(hot){shape('rose',15,15,13,6,18,9,18,2,23,6,27,1,29,10,25,16);shape('rim',18,13,21,5,22,10,27,6,24,15);}
          else if(q===0){dot(x,y,8,'trim');dot(x+1,y-1,6.7,null);}
          else {for(let d of [-1,1])facet('trim',15,0,16,d*6,20,d*10,19,d*5,23,d*4,18,d*3);}
          if(fam==='xscepter')edge('rim',.9,14,13,16,18,21,19,27,14);
          crystal(x,y,4.7+v*.28,hot?'rim':'j');star(x+4,y-5,2.6);gem(16,16,2);
        }else if(fam==='scythe'){
          shape('m',6,6,14,2,22,3,29,10,29,21,23,30,24,18,20,11);
          edge('edge',.85,7,6,19,9,25,17,23,29);gem(21,10,3);
        }else{
          if(/axe|halberd/.test(fam)){
            for(const d of [-1,1]){
              if(d===1&&q===1){facet('m',16,0,24,0,22,9);continue;}
              facet('m',16,0,15,6*d,11,10*d,18,11*d,24,7*d,22,6*d,21,0);
              facet('edge',11,10*d,18,11*d,24,7*d,18,8*d);
              facet('m~',16,2*d,16,7*d,21,6*d,20,2*d);
            }
          }else if(fam==='xhammer'){
            facet('m',14,-10,21,-10,23,9,15,10);
            for(let d of [-1,1]){facet('m~',13,7*d,22,7*d,23,11*d,12,11*d);facet('trim',14,6*d,22,6*d,22,7*d,14,7*d);}
          }else{
            for(let d of [-1,1])facet('m',14,d*2,15,d*10,18,d*6,22,d*8,22,0);
            dot(21,11,7,fam==='xclub'?'wd':'m');
          }
          medallion(21,11,3.7);star(16,5,2.4);
        }
      }
      function provisions(){
        const roast=/pollo|ave/.test(id);
        if(fam==='bread'){
          const elven=id==='pan_elfico';
          if(elven){leaf(15,27,-12,-19);leaf(14,27,15,-24);}
          shape('brass',2,18,7,12,22,5,28,8,30,14,26,20,12,27,5,26);
          shape('seam',2,18,8,10,22,5,28,8,29,13,25,17,11,24,4,23);
          edge('lit',.9,5,15,10,10,20,6,25,7);
          for(let i=0;i<4;i++){
            let x=6+i*5,y=14-i*2.5;
            edge('copper',1.25,x,y,x+3,y+2,x+4,y+6);
            edge('lit',.85,x+1,y-1,x+4,y+1,x+5,y+4);
          }
          if(elven){
            shape('green',5,16,15,19,27,10,24,21,12,28,6,26);
            edge('spring',.65,6,17,13,22,26,11);gem(14,22,2.8,'spring');
          }else for(let i=0;i<7;i++)put(10+2*i,22-i,'lit');
        }else if(fam==='cheese'){
          shape('brass',3,15,22,5,29,12,29,23,4,26);shape('rim',4,16,29,12,29,22,4,25);
          shape('lit',3,15,21,5,27,7,29,12);
          for(let [x,y,r] of [[12,12,1],[19,9,2],[23,16,2],[15,21,2.3],[8,19,1.4],[26,21,1]])ell(x,y,r,r*.78,'brass');
        }else if(/huevo/.test(id)){
          for(let x of id==='huevos'?[11,21]:[16]){
            let w=x===16?10:7;
            ell(x,19,w,w,'deep');ell(x,15,w-1,w+3,id==='huevos'?'ivory':'b');
            for(let j=0;j<5;j++)dot(x+Math.sin(j*4)*w*.6,11+j*3,.75+j*.16,'brass');
            star(x-3,11,2);
          }
          if(id!=='huevos')gem(16,20,3);
        }else if(/frutillas|uvas|belladona|baya|dulces/.test(id)){
          for(let [x,y] of [[16,24],[12,19],[21,18],[8,13],[17,12],[25,11]]){
            dot(x,y,4.8,'deep');dot(x-1,y-1,4,'b');ell(x-2,y-2,1.25,.8,'snow');
          }
          leaf(14,9,-11,-4);leaf(15,10,8,-8);leaf(14,9,12,-4);
        }else if(/zanahoria|choclo|platano/.test(id)){
          leaf(20,12,2,-11);leaf(21,12,10,-6);leaf(19,11,-5,-9);
          shape('b',3,29,11,11,18,7,24,13,22,19);
          edge('lit',.9,5,26,12,12,17,9);
          for(let j=0;j<4;j++)edge('deep',.5,18-j*3,21+j*1.5,15-j*3,18+j*1.5);
        }else if(id==='sandia'){
          shape('green',2,15,21,6,30,16,27,23,17,27,7,24);shape('spring',3,15,21,7,29,16,25,22,16,25,8,22);
          shape('rose',4,15,21,6,28,16,22,21,13,22);
          for(let j=0;j<4;j++)dot(11+4*j,16+Math.sin(j)*2,.8,'line');
        }else if(fam==='fruit'){
          ell(16,18,11,11,'deep');ell(12,17,8,10,'b');ell(20,16,8,10,'b');
          ell(11,14,4,5,'light');edge('snow',.75,8,14,10,11,12,11);
          if(id!=='papa_asada'){edge('wd',1,16,10,17,5,22,3);leaf(17,8,-12,-5);leaf(17,8,11,-3);}
          else {edge('lit',2,10,12,17,17,24,12);rect(14,11,6,4,'rim');}
        }else if(fam==='bowl'||fam==='basket'){
          if(id==='arroz'||id==='fideos'||id==='ensalada'){
            ell(16,17,14,9,'steel');ell(16,15,13,8,'ice');
            for(let j=0;j<14;j++)ell(16+Math.sin(j*2)*8,14+Math.cos(j*2)*4,3,2,id==='ensalada'?'green':'ivory');
            if(id==='ensalada')for(let j=0;j<4;j++){leaf(15,19,6*j-10,-12);dot(7+j*6,15+j%2*3,2,'red');}
            else if(id==='fideos')for(let j=0;j<5;j++)edge('rim',.8,7,10+j*2,14,13+j*2,20,9+j*2,24,13+j*2);
            else{dot(16,14,4,'snow');dot(16,14,2.7,'rim');}
            return;
          }
          shape('copper',2,14,30,14,24,26,8,26);
          ell(16,14,14,7,'ivory');ell(16,14,12,5.6,'brass');
          for(let j=0;j<13;j++)ell(16+Math.sin(j*2)*((j%4)*2+4),13+Math.cos(j*2)*3,2.8,2,['green','rose','lit','rim'][j%4]);
          edge('rim',1,4,19,11,23,21,23,28,19);
          for(let x of [10,17,22])edge('ice',.5,x,9,x+2,6,x,3);
        }else if(/pez|pescado/.test(id)){
          shape('steel',3,27,4,16,10,18,15,8,25,5,29,11,24,18,13,22,14,28);
          edge('ice',1,11,20,20,18,26,14);dot(24,10,2,'line');put(23,9,'snow');
          shape('rose',13,12,8,8,22,6);edge('dark',.6,18,8,21,15,25,16);
        }else if(roast){
          edge('ivory',2.5,7,24,21,12);dot(5,23,3,'lit');dot(9,27,3,'ivory');
          ell(20,12,9.5,9,'copper');ell(16,16,7,6,'brass');ell(20,10,8,6,'seam');
          for(let x of [15,19,23])edge('leather',.7,x,7,x+3,12);
          edge('lit',.9,13,10,16,6,20,5);
        }else if(id==='carne_seca'||id==='tocino'){
          for(let i=0;i<3;i++){let y=12+i*6;edge('leather',2.7,5,y+1,14,y,23,y-5);edge('rose',1.5,5,y,14,y-1,23,y-6);edge('ivory',.45,6,y,14,y,23,y-5);}
          edge('rim',1.1,11,7,18,24);
        }else{
          if(/gigante|dragon|reptil/.test(id)){
            for(let i=0;i<3;i++){let x=12+i*6;edge('ivory',1.35,x,5,x-5,22);dot(x,5,2,'ivory');}
            shape('red',3,17,26,9,29,21,7,29);
            for(let i=0;i<3;i++)edge('rose',1.45,7+i*6,16-i*2,10+i*6,26-i*2);
            edge('ivory',.7,4,18,26,10);leaf(8,27,11,-4);return;
          }
          ell(13,19,11,8,'leather');ell(21,14,8,9,'leather');
          ell(13,16,11,8,'ivory');dot(21,12,8,'ivory');dot(21,12,6,'red');ell(13,16,9,6,'red');
          edge('rose',1.4,6,16,12,12,19,14,22,8);
          dot(12,17,3,'snow');dot(12,17,1.7,'brass');leaf(20,23,10,-3);leaf(20,23,5,5);
        }
      }
      function parchment(){
        const color=sh.o.glyph==='cross'?'green':sh.o.glyph==='flame'?'red':'e';
        shape('leather',5,5,26,4,25,26,8,29,5,22);
        shape('ivory',6,5,25,5,24,25,8,28,6,21);
        shape('lit',8,7,23,7,21,22,9,25);
        for(let y of [5,26]){
          band(3,y-1,25);rect(6,y-2,19,3.7,'ivory');rect(7,y-1.4,17,1.2,'snow');
          for(let x of [5,25])rect(x,y-2.4,1.7,4.7,'brass');
        }
        for(let n=0;n<4;n++)rect(9,20+n,5+(n+q)%4,.44,'brass');
        const marks={
          flame:[11,17,12,12,14,14,15,8,20,15,18,19,14,19],
          bolt:[16,9,21,9,16,14,20,14,11,20,15,15,11,15],
          leaf:[11,19,12,13,20,9,19,16],heart:[11,14,12,10,16,12,19,10,21,14,16,19],
          drop:[16,8,20,16,18,19,14,19,12,16],shield:[11,11,16,9,21,11,20,16,16,20,12,16],
          hourglass:[11,10,21,10,12,19,20,19],wind:[9,12,20,12,19,9,22,11,20,14,12,14,19,15,16,19,16,16]
        };
        const m=sh.o.glyph;
        if(marks[m])shape(color,...marks[m]);
        else if(m==='cross'){rect(14,9,3,10,color);rect(11,12,9,3,color);}
        else if(m==='moon'){dot(16,14,5,color);dot(18,12,4,'lit');}
        else if(m==='eye'){ell(16,14,6,3,color);dot(16,14,2,'lit');dot(16,14,1,'dark');}
        else if(m==='skull'){dot(16,13,4,color);rect(14,16,4,3,color);for(let x of [14,18])dot(x,13,1,'lit');}
        else {for(let i=0;i<3+q;i++){let a=i*Math.PI/(3+q);edge(color,.72,16-5*Math.sin(a),14-5*Math.cos(a),16+5*Math.sin(a),14+5*Math.cos(a));}dot(16,14,1.6,'lit');}
        shape('red',19,20,26,19,28,30,24,28,21,31);medallion(23,21,3.4,color);
      }
      function garden(){
        if(/hongo|champin/.test(id)){
          for(let [x,y,s] of [[20,12,1],[8,20,.6]]){
            ell(x,y+7*s,4*s,8*s,'ivory');ell(x,y,10*s,5*s,'deep');ell(x,y-2*s,9*s,7*s,'b');
            for(let j of [-1,0,1])dot(x+j*5*s,y-(j===0?6:2)*s,1.7*s,'snow');
          }
          leaf(16,28,11,-6);leaf(16,29,-10,-4);return;
        }
        if(fam==='cactus'){edge('green',3,15,26,15,6);edge('spring',2,6,10,7,17,15,19,24,13,24,7);dot(15,5,3,'rose');return;}
        if(id==='semillas'){for(let i=0;i<6;i++)leaf(6+i*3,24-i%2*4,4,-10,'seam');return;}
        for(let j of [-1,0,1]){
          const x=16+j*8,y=8+Math.abs(j)*5;
          edge('green',1,14,28,x,y);
          leaf(15,25,j===0?5:j*13,-7);
          leaf(15,20,j===0?-4:j*9,-9);
          if(fam==='clover'||/hoja/.test(id)){dot(x,y,5,'green');dot(x-1,y-1,3,'spring');continue;}
          for(let i=0;i<5;i++){
            const a=i*1.256;ell(x+Math.cos(a)*3,y+Math.sin(a)*3,2.5,2.8,'b');
          }
          dot(x,y,2,'rim');put(x-1,y-1,'snow');
        }
        edge('brass',1.4,11,23,19,25);edge('lit',.55,11,22,19,24);
      }
      function treasure(){
        if(/coin|Coin/.test(fam)){
          if(id==='galletas'){for(let x of [10,21]){dot(x,15+x%3*3,8,'seam');for(let j=0;j<6;j++)dot(x+Math.sin(j)*5,15+x%3*3+Math.cos(j)*5,1,'leather');}return;}
          for(let j=0;j<=v%2;j++){
            const x=13+j*7,y=18-j*6;
            dot(x,y+1,10,'deep');dot(x,y,10,'light');dot(x,y,8.6,'b');dot(x,y,7,'deep');dot(x,y,6.3,'b');
            for(let i=0;i<12;i++)dot(x+Math.sin(i*.524)*8,y+Math.cos(i*.524)*8,.6,'lit');
            star(x,y,5,'lit');star(x-6,y-7,3);
          }
        }else if(fam==='key'){
          edge('b',1.65,5,26,22,9);edge('lit',.55,4,25,21,8);
          for(let x of [5,9])edge('b',1.2,x,31-x,x+3,34-x);
          dot(22,9,7,'b');dot(22,9,4.6,null);gem(22,9,3,'j');
        }else if(fam==='ring'){
          ell(15,19,11,10,'brass');ell(15,18,11,10,'rim');ell(15,19,8,7,null);
          edge('lit',.75,5,16,8,12,16,10,22,12);
          crystal(19,8,6);gem(11,11,2);gem(25,14,2);
        }else if(fam==='amulet'){
          both(x=>{edge('brass',1,x(11),3,x(9),10,16,17);for(let i=0;i<6;i++)dot(x(11-i*1.5),4+i*2.2,1.15,id==='collar_perlas'?'ice':'rim');});
          if(q%2)both((x,d)=>plumage(x(4),18,d,'ivory'));
          if(id.includes('vampirico')){p.j='#e91039';both(x=>shape('snow',x(7),15,x(4),27,x(3),17));}
          medallion(16,19,6+v*.44);gem(16,28,1.65);
        }else if(fam==='crown'){
          shape('rim',3,7,10,14,16,3,22,14,29,7,26,24,6,24);
          edge('brass',1,5,15,16,20,27,15);band(5,22,22);
          for(let x of [5,16,27])gem(x,x===16?6:9,2.4);medallion(16,17,4);
        }else if(fam==='orb'||fam==='pearl'){
          dot(16,14,11,'deep');dot(16,13,10,'light');dot(15,12,8,'b');ell(12,9,4,2,'ice');star(11,9,3);
          shape('trim',3,16,10,22,16,24,23,22,29,16,24,26,8,26);band(8,26,16);gem(16,24,2);
        }else{
          const n=3+q;
          for(let j=0;j<n;j++){
            const a=j*6.283/n;
            diamondShard(16,19,a,8+((j+seed)%4),'deep');
          }
          crystal(16,15,10,'b');star(11,9,3.5);
        }
      }
      function diamondShard(x,y,a,h,k){
        const x1=x+Math.sin(a)*h,y1=y+Math.cos(a)*h;
        leaf(x,y,x1-x,y1-y,k);
      }
      function spoils(){
        if(fam==='eye'){
          for(let i=0;i<5;i++)edge('deep',1,10+i*3,17,7+i*4,24,6+i*5,27+(i%2)*2);
          dot(16,14,11,'deep');dot(16,13,10.5,'ivory');dot(16+q-2,13,8,'b');
          dot(16+q-2,13,6,'j');ell(16+q-2,13,1.3+v*.5,6,'line');star(12,9,3);put(18,15,'snow');
        }else if(fam==='heart'){
          for(let i=0;i<3;i++)edge('deep',1.7,11+i*5,13,10+i*4,7,7+i*6,4);
          shape('b',4,14,9,9,16,13,23,8,28,14,25,22,16,29,7,22);
          dot(10,14,6,'b');dot(22,14,6,'b');
          edge('deep',1,16,12,13,18,18,21,16,27);edge('light',.6,15,14,10,17,6,15);
          star(10,11,2.5);crystal(20,18,4);
        }else if(fam==='scale'||fam==='shell'){
          const n=fam==='shell'?3:2+v%2;
          function plate(x,y,s){
            shape('deep',x-s,y-3,x-s*.6,y-s,x+s*.6,y-s,x+s,y-3,x+s*.7,y+s*.5,x,y+s*1.3,x-s*.7,y+s*.5);
            shape('b',x-s+.8,y-3,x,y-s,x+s-.8,y-3,x,y+s);
            shape('light',x-s+.8,y-3,x,y-s,x,y+s);
            edge('lit',.5,x-s+.8,y-3,x,y-s,x+s-.8,y-3);
            edge('deep',.45,x-s*.6,y,x,y+s*.5,x+s*.6,y);
          }
          for(let i=0;i<n;i++)plate(8+i*16/(n-1),11+((i+v)%3),6.4);
          plate(16,18,8.6);if(rank>1)gem(16,17,2);
        }else if(fam==='feather'||fam==='wing'){
          if(fam==='wing'&&/murcielago|gargola|sucubo/.test(id)){
            shape('b',4,27,10,7,25,3,22,8,29,21,21,18,17,24,12,21);
            for(let [x,y] of [[4,27],[17,24],[29,21],[25,3]])edge('light',.8,x,y,12,8);
            gem(12,8,2.6);return true;
          }
          const many=fam==='wing'||rank>1;
          for(let i=many?2:0;i>=0;i--){
            const x=27-i*7,y=2+i*2;
            shape('deep',5,26,x-10,y+5,x,y,x+1,y+10,16,24);
            for(let j=0;j<5;j++){
              const a=7+j*3,b=25-j*3;
              leaf(a,b,Math.min(10,x-a+2),-3-(j%2),i?'deep':'b');
              leaf(a,b,-1.5-(j%2),-7,i?'b':'light');
            }
            edge('ivory',.6,3,29,14,17,x,y);
          }
          edge('rim',.85,4,23,10,27);
        }else if(fam==='tuft'||/^mat_cola_(kitsune|zorro|kyubi)/.test(id)){
          if(id==='mat_cola_kitsune')p.j='#e63353';
          if(id==='mat_cola_kyubi')p.j=gold;
          for(let j=0;j<4;j++){
            const x=7+j*6,y=3+((j+q)%3)*3;
            shape('deep',7,27,x-4,15,x,y,x+3,17,x,23);
            shape('b',8,25,x-3,14,x,y,x+1,16,x+3,13,x,21);
            shape(/cola/.test(id)?'j':'light',x-3,14,x,y,x+1,16,x-1,13);
          }
          edge('leather',2,6,21,13,27);edge('rim',.7,5,22,12,28);gem(10,24,2.4);
        }else if(fam==='bodyPart'){
          if(/oreja|nariz/.test(id)){
            shape('b',6,24,3,15,14,11,29,2,25,18,17,26,10,28);
            shape('rose',9,20,25,7,21,17,13,24);edge('light',.75,6,19,14,13,25,7);
            dot(15,25,3,'rim');dot(15,25,1.8,null);
          }else if(/carne/.test(id))provisions();
          else {edge('deep',2,4,24,15,27,24,22,26,11,19,6,11,9);edge('b',1.25,4,23,15,26,24,21,25,11,19,6,11,9);shape('b',13,4,6,12,15,11);}
        }else if(fam==='bone'){
          if(/craneo/.test(id)){
            ell(16,13,11,10,'ivory');rect(10,17,12,10,'ivory');
            both(x=>{ell(x(5),14,3.5,4,'line');dot(x(5),15,1.6,'j');edge('brass',.75,x(3),23,x(3),27);});
            shape('line',16,17,18,21,14,21);edge('brass',.6,15,3,13,8,16,9,14,12);
          }else{
            edge('ivory',3,7,25,25,7);edge('lit',.9,5,24,24,5);
            for(let [x,y] of [[5,21],[10,26],[21,5],[26,10]])dot(x,y,4,'ivory');
            for(let i=0;i<2+v%3;i++)edge('brass',.85,11+i*2,17-i*2,15+i*2,21-i*2);
          }
        }else if(fam==='fang'||fam==='horn'||fam==='claw'||fam==='stinger'){
          if(fam==='horn'&&v%2===0){
            edge('deep',3.5,6,25,4,14,12,6,23,7,27,17,21,23,15,20,17,14);
            edge('b',2.5,6,25,4,14,12,6,23,7,27,17,21,23,15,20,17,14);
            for(let i=0;i<4;i++)edge('light',.65,10+i*4,4,12+i*4,9);
            band(3,24,7);return true;
          }
          if(id==='mat_diente_rata'){shape('ivory',8,6,19,3,23,14,15,29,16,18);edge('brass',1.4,9,9,21,6);return true;}
          const n=fam==='claw'?3:/hidra|vampiro|cancerbero/.test(id)?2:1;
          for(let i=0;i<n;i++){
            const x=22-(n-1-i)*6,y=5+i*2,w=7-n+q*.65;
            shape('deep',x-w,y,x+w,y+2,x+w-2,18,x-3,26,x-14,29,x-5,19);
            shape('b',x-w,y,x+w-2,y+1,x+w-4,17,x-4,24,x-14,29,x-5,18);
            edge('light',.85,x-w+1,y+2,x-4,18,x-10,26);
            for(let j=0;j<(fam==='horn'?5:2);j++)edge(j===0?'trim':'deep',.8,x-w,y+j*2,x+w-j*.8,y+3+j*2);
            if(fam==='stinger')crystal(x,7,4);
          }
        }else if(fam==='pelt'||fam==='fabric'){
          const cloth=fam==='fabric';
          if(cloth){
            for(let i=2;i>=0;i--){
              const y=4+i*4;
              shape('deep',4,y+4,18,y,28,y+4,28,y+10,11,y+14,4,y+11);
              shape('b',4,y+4,18,y,28,y+4,12,y+9);
              edge('light',.7,4,y+5,12,y+10,27,y+6);
            }
            edge('brass',2,9,7,21,11,21,23);band(18,14,6);
          }else{
            shape('b',3,6,9,3,15,7,25,3,29,8,24,13,28,23,23,28,16,25,8,30,3,24,7,14);
            for(let i=0;i<5;i++)leaf(8+i*4,8+i%2*2,i-2,16-i%2*5,i%2?'deep':'light');
            edge('leather',1,6,11,25,18);gem(15,14,2.7);
          }
        }else if(fam==='log'){
          if(/mandragora|raiz/.test(id)){
            leaf(16,12,-11,-8);leaf(16,13,1,-12);leaf(16,11,11,-7);
            for(let j=0;j<4;j++)edge('seam',1.25,15,14,8+j*5,21,6+j*6,27+j%2*2);
            ell(16,15,7,6,'seam');dot(13,14,1.2,'dark');dot(19,14,1.2,'dark');dot(16,17,1,'dark');return true;
          }
          for(let i=0;i<3;i++){
            let x=7+i*5,y=19+i*3;
            edge('wd',4,x,y,x+10,y-14);edge('seam',.75,x-2,y,x+8,y-14);
            dot(x,y,4,'ivory');dot(x,y,2.7,'brass');dot(x,y,1.6,'seam');
          }
          leaf(19,9,-6,-7);leaf(20,9,7,-6);
        }else if(fam==='ingot'){
          for(let j=0;j<2;j++){
            const x=2+5*j,y=19-10*j;
            shape('deep',x,y,x+14,y-6,x+22,y-3,x+19,y+5,x+7,y+10,x,y+7);
            shape('b',x,y,x+14,y-6,x+22,y-3,x+7,y+4);
            shape('light',x,y,x+7,y+4,x+7,y+9,x,y+7);
            edge('lit',.6,x,y,x+7,y+4,x+21,y-3);
          }
          star(19,4,3);
        }else if(fam==='rock'||fam==='crystal'){
          if(/chip|circuito|codigo/.test(id)){
            rect(5,5,22,22,'steel');rect(6,6,20,20,'green');
            for(let j=0;j<5;j++){rect(7+j*4,3,1.5,25,'rim');rect(3,7+j*4,25,1.5,'rim');}
            rect(9,9,14,14,'dark');crystal(16,16,6);return true;
          }
          for(let j=0;j<3;j++){
            const x=8+j*8,h=9+(j===1?10:0)+((j+v)%4);
            shape('deep',x-6,23,x-5,25-h,x+3,24-h,x+6,24,x,29);
            shape('b',x-5,25-h,x+3,24-h,x,26,x-6,23);
            shape('light',x-5,25-h,x+3,24-h,x-3,30-h);
            if(fam==='crystal')crystal(x,22-h*.4,h*.65,'b');
          }
          if(fam==='crystal')star(12,6,3);
        }else if(fam==='core'){
          for(let i=0;i<6+v;i++)diamondShard(16,16,i*Math.PI*2/(6+v),14,'steel');
          dot(16,16,11,'shade');dot(16,16,9.5,'trim');dot(16,16,8,'dark');crystal(16,16,7,'b');
          for(let x of [6,26])gem(x,16,2);
        }else if(fam==='goo'||fam==='sap'){
          ell(16,23,13,5,'deep');ell(16,20,10,7,'b');
          shape('b',7,21,14,9,14,4,23,12,25,22);ell(13,16,3,4,'light');
          for(let [x,y] of [[6,10],[23,6],[26,13]]){dot(x,y,2.5,'b');put(x-1,y-1,'snow');}
        }else if(fam==='essence'){
          shape('deep',16,30,5,23,3,12,11,17,10,7,16,1,20,13,28,7,26,21);
          shape('b',16,29,7,22,6,17,14,21,14,8,18,17,25,13,22,23);
          crystal(16,21,6,'j');star(6,7,3);star(26,24,2);
        }else return false;
        return true;
      }
      function goods(){
        if(fam==='potion'||fam==='jar'||fam==='urn'||fam==='vial'){
          if(/cerveza|te_de_|hidromiel|copa_sangre/.test(id)){
            edge('trim',1.6,20,12,28,10,29,18,22,23);
            shape('brass',4,9,23,9,22,25,6,25);for(let x=7;x<22;x+=4)rect(x,10,2.8,15,'seam');
            band(4,12,20);band(4,23,19);ell(14,9,10,3,'ivory');ell(14,9,8,2,'b');
            if(/cerveza/.test(id))for(let i=0;i<5;i++)dot(6+i*4,8-i%2*2,3,'snow');
            else leaf(13,10,8,-7);
            gem(14,18,3);return true;
          }
          const a=fam==='vial'?5:fam==='jar'?11:8;
          rect(12,3,8,10,'leather');band(10,6,12);
          shape('b',12,9,20,9,16+a,14,15+a,25,20,29,12,29,17-a,25,16-a,14);
          edge('light',1,13,10,18-a,15,19-a,22);
          if(fam==='jar'){rect(6,10,20,5,'ivory');edge('brass',.8,6,14,26,14);}
          band(17-a,24,2*a-2);medallion(16,18,Math.min(4,a-2),'j');
        }else if(fam==='book'||fam==='ui:map'){
          shape('ivory',4,7,23,3,28,23,8,29);edge('rim',2,5,7,9,28,28,23);
          shape(fam==='book'?'b':'ivory',4,5,23,2,27,20,8,25);
          edge('trim',.9,9,5,13,24);edge('trim',.55,11,7,21,5,24,19,14,21);
          if(fam==='book')medallion(17,13,4);else{edge('red',1,14,10,21,16);edge('red',1,21,10,14,16);}
        }else if(fam==='mask'||fam==='helm'){
          shape('b',4,11,10,4,22,4,28,11,25,23,16,29,7,23);
          both(x=>{
            shape('deep',x(2),14,x(12),10,x(10),17,x(3),18);
            edge('j',.9,x(4),16,x(10),13);
            shape('trim',x(5),10,x(14),2,x(11),11,x(6),12);
            edge('light',.7,x(10),19,x(3),25);
          });gem(16,10,3);shape('trim',14,14,18,14,16,25);
        }else if(fam==='lantern'||fam==='lamp'){
          dot(16,6,4,'trim');dot(16,6,2.5,null);
          rect(8,11,16,14,'brass');rect(10,12,12,12,'b');star(16,18,6);
          shape('steel',5,12,12,6,20,6,27,12);band(6,11,20);band(6,24,20);rect(9,26,14,2,'leather');
        }else if(fam==='rope'){
          for(let i=0;i<4;i++){ell(12+i*2,16,8,12,'wd');ell(12+i*2,16,6,10,'seam');ell(12+i*2,16,5,9,null);}
          edge('trim',1.5,6,11,24,20,28,28);gem(17,16,2.7);
        }else if(fam==='boots'||fam==='gauntlet'||fam==='cape'){
          if(fam==='cape'){shape('b',12,6,21,6,30,27,12,24,2,30);edge('rim',1,12,6,4,27,12,23,27,26);ell(16,7,7,4,'deep');gem(16,9,3);}
          else if(fam==='boots'){shape('leather',7,5,22,5,18,18,29,23,29,28,6,28);band(5,5,19);band(6,26,23);plumage(13,17,-1,'ice');gem(14,18,3);}
          else{for(let j=0;j<4;j++)edge('steel',2,9+j*4,17,7+j*4,6-j%2*3);rect(7,12,17,12,'b');edge('steel',2.7,20,21,28,12);band(7,24,17);gem(16,17,4);}
        }else if(fam==='saltPile'||id==='sal_conservante'){
          shape('ice',2,24,16,6,30,24,18,28);shape('snow',2,24,16,6,20,19);
          for(let i=0;i<9;i++)dot(4+i*3,23+i%3,1.4,'ivory');
        }else if(fam==='xration'){rect(4,7,24,19,'steel');band(3,7,26);band(3,24,26);rect(6,11,20,11,'dark');star(16,16,5,'spring');}
        else return false;
        return true;
      }
      if(kind==='brew')return flask();
      if(kind==='bag')return satchel();
      if(kind==='xarmor')return armor();
      if(kind==='xscroll')return parchment();
      if(/^x(blade|axe|spear|hammer|bow|crossbow|wand|scepter|staff|mace|club)$|^(whip|halberd|scythe)$/.test(fam)||id==='daga_colmillo')return relic();
      if(['plant','clover','cactus'].includes(fam))return garden();
      if(id==='galletas'||['coins','coin','oldCoin','amulet','key','gem','ring','orb','pearl','crown'].includes(fam))return treasure();
      if(goods())return;
      if(['bread','cheese','berries','fruit','meat','bowl','basket'].includes(fam))return provisions();
      if(!spoils())base(P); // Compatibilidad con familias futuras.
    }
    return {id, draw, finish:(grid,pal,w)=>illuminate(grid,pal,w,seed,metal,jewel,organic)};
  }
  // Distancia a los bordes del material para el bisel. Luz desde arriba a la izquierda.
  function illuminate(grid,pal,w,seed,metal,jewel,organic){
    const colors = new Array(grid.length), light = new Map();
    const index=(x,y)=>y*w+x;
    const at=(x,y)=>x>=0&&y>=0&&x<w&&y<w?grid[index(x,y)]:null;
    let l=w,t=w,r=0,b=0;
    function tone(k,v){
      const n=Math.max(-7,Math.min(8,Math.round(v)));
      const key=k+':'+n;
      if(!light.has(key)){
        const c=pal[k] || pal.b;
        const mid=mix(shade(c,-.12),c,.7);
        light.set(key,n<0?mix(mid,'#190e32',-n*.113):mix(mid,'#fff6d9',n*.111));
      }
      return light.get(key);
    }
    for(let i=0;i<grid.length;i++){
      const k=grid[i]; if(!k) continue;
      const x=i%w,y=Math.floor(i/w);
      l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
      if(k==='snow'||k==='hl'||k==='line'){colors[i]=pal[k];continue;}
      const span=(dx,dy)=>{
        let d=1;
        while(d<10&&at(x+d*dx,y+d*dy)===k)d++;
        return d;
      };
      const left=span(-1,0),right=span(1,0),up=span(0,-1),down=span(0,1);
      const nx=(right-left)/(right+left),ny=(down-up)/(up+down);
      const grain=((x*7+y*31+x*y*13+seed)%17)/17-.5;
      const glint=(x+Math.floor(y*.44)+seed%11)%24;
      let v=nx*2.9+ny*3.6+(45-x*.57-y*.87)*.044;
      if(left===1||up===1)v+=1.1;
      if(right===1||down===1)v-=1.7;
      if(!at(x-1,y)||!at(x,y-1))v+=1.3;
      if(!at(x+1,y)||!at(x,y+1))v-=1.8;
      if(metal||k==='rim'||k==='m'||k==='glass'){
        v+=glint<3?3.1:glint<6?1:glint>16?-1.3:0;
        if(up===1&&left>1&&right>1)v+=1.5;
      }else if(jewel){
        v+=glint<4?2.4:glint>18?-1.2:0;
        if(down===2&&left>1)v+=2;
      }else if(organic)v+=grain*2.8;
      else v+=grain*1.5;
      colors[i]=tone(k,v);
    }
    // Margen transparente y contorno exterior continuo, incluso en puntas finas.
    const out=new Array(grid.length).fill(null);
    if(l>r)return out;
    const scale=Math.min(1.55,(w-6)/Math.max(r-l+1,b-t+1));
    for(let y=2;y<w-2;y++)for(let x=2;x<w-2;x++){
      const u=Math.round((x-(w-1)/2)/scale+(l+r)/2),v=Math.round((y-(w-1)/2)/scale+(t+b)/2);
      if(at(u,v))out[index(x,y)]=colors[index(u,v)];
    }
    const solid=out.slice();
    for(let i=w;i<out.length-w;i++)if(!solid[i]){
      if(solid[i-1]||solid[i+1]||solid[i-w]||solid[i+w])out[i]=ink;
      else if(solid[i-w-1]||solid[i-w+1])out[i]='#100d1d';
    }
    return out;
  }
  A.ItemArt={design};
})(window.Aventurs);
