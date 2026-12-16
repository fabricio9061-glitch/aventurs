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
      function potion(){
        const tier=/divina|eterno/.test(id)?5:/suprema|elixir_vida/.test(id)?4:/mayor/.test(id)?3:/menor/.test(id)?1:2;
        const form=/curacion|mana/.test(id)?tier:({square:4,drop:3,keg:4,pot:2,blood:1,stone:4,wing:3,sprout:2,ghost:5,shield:4,scarf:2,eternal:5}[sh.o.k]||1+seed%5);
        if(sh.o.k==='ghost'){p.b='#72b8d0';p.c='#e3faff';}
        p.cl=mix(p.b,'#232043',.72);
        const r=[0,6,9,10,11,11][form],top=[0,13,14,16,12,12][form];
        const mana=/mana/.test(id);
        const heart=/elixir_vida|regeneracion/.test(id);
        const body=(d,k)=>{
          const w=r-d, y=top+d, end=29-d;
          if(heart){
            ell(16-w*.46,16,w*.56,w*.56,k);ell(16+w*.46,16,w*.56,w*.56,k);
            poly([[16-w,17],[16,end],[16+w,17],[16,13]],k);
          }else if(form===2||form===5)ell(16,(y+end)/2,w,(end-y)/2,k);
          else poly([[12+d,10+d],[20-d,10+d],[16+w,y],[16+w,form===3?20:end-3],[form===3?16:16+w-3,end],[form===3?16:16-w+3,end],[16-w,form===3?20:end-3],[16-w,y]],k);
        };
        rect(12,6,8,13,'glass');body(0,'glass');body(.85,'line');body(1.55,'b');
        P.recolor(['b'],'b~',(x,y)=>y>24+.24*(x-16)||x>16+r*.57);
        P.recolor(['b'],'c',(x,y)=>y<18+Math.sin(x*.43)&&y>16+Math.sin(x*.43));
        P.recolor(['b'],'cl',(x,y)=>y<=16+Math.sin(x*.43));
        rect(12.8,2.5,6.4,5,'wd');band(11,6,10);
        stroke([[12,8],[12,11],[9.5,14]],.55,'snow');
        if(tier>=3){band(11.5,9,9);gem(16,10.6,1.9,'b');}
        if(tier>=4){for(let x of [11,16,21])poly([[x-1,6],[x-1.5,2],[x+1.3,5.8]],'rim');star(24,7,3);}
        if(mana){dot(16,21.5,3.3,'snow');dot(17.4,20.4,2.8,'b');}
        else if(/curacion/.test(id)){rect(15,18,2,7,'snow');rect(12.5,20.5,7,2,'snow');}
        else if(heart)star(16,21,4);
        else if(id==='antidoto'||sh.o.k==='sprout'){
          poly([[16,24],[10,19],[14,19],[16,21],[17,18],[22,16],[20,21]],'lit');
          stroke([[16,21],[16,25]],.55,'snow');
        }else if(sh.o.k==='wing'||sh.o.k==='keg'){
          poly([[16,17],[20,17],[17,20],[20,20],[13,26],[15,22],[12,22]],'lit');
        }else if(sh.o.k==='blood'||sh.o.k==='drop'){
          poly([[16,17],[18,22],[16,24],[14,22]],'snow');
        }else if(sh.o.k==='ghost'){
          ell(16,21,4,2.3,'snow');dot(16,21,1.7,'line');fine(15,20,'snow');
        }else if(/contra_|piedra/.test(id)){
          poly([[12,19],[16,17],[20,19],[19,23],[16,25],[13,23]],'lit');gem(16,21,2,'b');
        }else gem(16,21,2.5,'c');
        ell(16-r*.68,18,1,2,'snow');fine(19,24,'snow');dot(12,23,.65,'lit');
      }
      function pack(){
        const n=Math.max(0,['bag_basic','bag_reforzada','bag_large','bag_advanced','bag_arcane'].indexOf(id));
        p.b=['#ac6337','#77403a','#667c43','#345881','#6841a6'][n];
        p.stone=['#ffb733','#eb6751','#92f080','#49e1ff','#f679ff'][n];
        stroke([[11,7],[12,3],[20,3],[21,7]],1.4,'leather');
        stroke([[12,5],[13,3.5],[19,3.5]],.45,'seam');
        for(let x of [5,23]){
          ell(x+2,20,3.8,7,'b~');rect(x-1,16,6,8,'b');band(x-1,16,6);
          rect(x+1,18,2,3,'leather');
        }
        rect(6,9,20,18,'leather');rect(7,11,18,17,'b');
        rect(9,18,14,9,'b~');rect(10,19,12,6,'b');
        for(let x of [8,21]){rect(x,11,3,16,'leather');band(x-.5,18,4);put(x+1,24,'rim');}
        poly([[5,8],[8,5],[24,5],[27,8],[26,13],[16,18],[6,13]],'b');
        stroke([[6,12],[16,16.5],[26,12]],.7,'seam');
        for(let x=9;x<24;x+=2)fine(x,7,'lit');
        if(n>1){rect(4,4.5,24,4,'leather');rect(5,5,22,2,'seam');for(let x of [9,21])rect(x,4,2,5,'leather');}
        gem(16,15,2+n*.45);
        if(n>2){stroke([[12,23],[16,25],[20,23]],.55,'rim');star(24,10,2.5);}
        if(n===4){star(4,6,3);star(28,23,2);}
      }
      function bread(){
        const elven=id==='pan_elfico';
        if(elven){
          p.e='#34875c';
          poly([[2,23],[4,10],[15,15],[28,4],[29,21],[16,29]],'e');
          stroke([[4,13],[17,26],[27,10]],.6,'lit');
        }
        ell(16,18,13,8,'brass');ell(16,16,13,8,'b');
        ell(15,14,11,5.5,'c');
        for(let x of [10,16,22]){
          const y=x===16?8:9.5;
          poly([[x+2,y],[x+1,y+4],[x-3,y+8],[x-2,y+3]],'brass');
          stroke([[x+2,y+1],[x,y+5],[x-2,y+7]],.72,'lit');
        }
        for(let x=6;x<26;x+=2)fine(x,18+(x*7)%4,'lit');
        if(elven){
          poly([[3,17],[16,22],[29,16],[24,25],[15,28],[8,25]],'e');
          stroke([[4,18],[16,24],[28,17]],.6,'lit');gem(16,23,2.6,'e');star(24,7,2);
        }
      }
      if(kind==='brew'||kind==='potion') return potion();
      if(kind==='bag'&&id.startsWith('bag_')) return pack();
      if(id==='pan'||id==='pan_elfico')return bread();
      if(/^coin_(gold|silver|copper)$/.test(id)){
        const count=id==='coin_gold'?3:id==='coin_silver'?2:1;
        for(let j=0;j<count;j++){
          const x=count===1?16:[12,21,16][j], y=count===1?16:[19,14,10][j];
          ell(x,y+1.5,9,8,'b~');ell(x,y,9,8,'b');ell(x,y,7,6,'c');ell(x,y,6,5,'b');
          star(x,y,4.5,'lit');star(x-6,y-5,2);
        }
        return;
      }
      if(/^mat_cola_(zorro|kitsune|kyubi)$/.test(id)){
        p.a=id.endsWith('kitsune')?'#cb2646':p.a;
        poly([[4,27],[5,19],[10,14],[8,14],[14,9],[21,8],[28,2],[27,12],[23,18],[25,18],[18,25],[11,26],[8,30]],'b');
        poly([[5,24],[9,18],[16,13],[12,18],[21,13],[14,21]],'b~');
        poly([[14,9],[21,8],[28,2],[27,12],[23,18],[23,13],[18,16],[20,11]],'a');
        stroke([[6,24],[11,28]],1,'leather');stroke([[7,23],[12,27]],.5,'rim');
        if(!id.endsWith('zorro'))gem(10,25,2,'a');
        return;
      }
      if(id==='cetro_igneo'){
        stroke([[4,28],[20,12]],1.55,'leather');
        stroke([[4,27],[19,12]],.45,'seam');
        for(let i=7;i<=16;i+=3)stroke([[i-1,31-i],[i+1,33-i]],.55,'rim');
        poly([[16,16],[13,8],[15,4],[17,10],[21,13],[28,13],[30,16],[23,19]],'brass');
        poly([[17,14],[17,7],[21,9],[24,1],[28,8],[26,13],[22,16]],'m');
        poly([[19,12],[24,6],[25,12],[22,15]],'g');star(22,12,3);gem(5,27,2,'m');return;
      }
      // Evitar adornos sueltos en alimentos y materiales.
      if(kind==='xover' && A.ItemSprites._base(fam) && (organic||it.subtype==='food'||[2,4,5,9,10].includes(sh.o.over))){
        A.ItemSprites._base(fam)(P,sh.o);
      }else if(kind==='xmat'&&[2,4,5,9,10].includes(sh.o.over)){
        A.ItemSprites._ext().shapes.xmat(P,{...sh.o,over:6});
      }else base(P);
      if(kind==='xscroll'){
        for(let x of [6,26]){
          for(let y of [6,25]){band(x-2.4,y,4.8);dot(x,y===6?5.5:27,1.35,'brass');}
          for(let y of [10,22])rect(x===6?9:20,y,3,.6,'wd');
        }
        poly([[20,23],[24,23],[25,30],[22,28],[20,30]],'e~');
        dot(22,23.5,3.2,'brass');dot(22,23,2.6,'e');star(22,23,2,'lit');
      }else if(kind==='xarmor'){
        for(let sign of [-1,1]){
          const x=16+sign*6;
          stroke([[x,8],[16+sign*4,11],[16,13]],.6,'a');
          for(let i=0;i<3;i++)fine(x,14+i*1.6,'lit');
        }
        if(rank>0)gem(16,12.7,1.4+rank*.32,'c');
      }else if(id==='acc_amuleto_vampirico'){
        stroke([[5,4],[8,10],[16,16],[24,10],[27,4]],.8,'rim');
        gem(16,18,5,'g');
      }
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
