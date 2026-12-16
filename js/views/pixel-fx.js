// Tiras de diez cuadros, generadas una sola vez para cada elemento.
(function (A) {
  'use strict';
  const colors = {
    fire: ['#952140','#f0441d','#ff9b21','#ffdc47','#fffbd7'],
    ice: ['#304889','#397de1','#50cdff','#acfaff','#ffffff'],
    shock: ['#502fa3','#866aff','#8acaff','#fff190','#ffffeb'],
    arcane: ['#452196','#9042ec','#d56dff','#ffc2ff','#ffffff'],
    heal: ['#12584e','#12be83','#51ed99','#c3ff89','#ffffde'],
    mana: ['#273691','#3669f4','#4abaff','#8affff','#f5ffff'],
    poison: ['#183225','#408d32','#91ec27','#d7ff58','#f9ffdf'],
    dark: ['#120d27','#522496','#9f55fe','#e0a7ff','#fff3ff'],
    holy: ['#b04e1a','#e89722','#ffd345','#fff591','#ffffff'],
    earth: ['#312338','#784039','#c47a42','#f7bf69','#ffe6b8'],
    bleed: ['#480e2c','#991138','#f52b44','#ff8567','#ffe2b6'],
    guard: ['#142042','#22467e','#44acdc','#ffd06a','#ffffe4'],
    vines: ['#143337','#22844c','#78ce37','#d6fa64','#ffffc0'],
    web: ['#132440','#416085','#80badd','#bfeaff','#ffffff'],
    hearts: ['#790d49','#b92a59','#ff477c','#ff9ec9','#fff5f9'],
    sleep: ['#312256','#6049b3','#a098ff','#ffe396','#fffffb'],
  };
  const durations = { poison: 720, dark: 650, holy: 620, earth: 520, bleed: 490, guard: 720, vines: 760, web: 900, hearts: 850, sleep: 950 };
  const cache = new Map();
  const {sin, cos, PI, round, abs} = Math;
  function strip(kind) {
    if (cache.has(kind)) return cache.get(kind);
    const canvas = document.createElement('canvas');
    canvas.width=640; canvas.height=64;
    const g=canvas.getContext('2d');
    if (!g) return '';
    function dot(x,y,c,w=1,h=w) {
      g.fillStyle=colors[kind][c];
      g.fillRect(round(x)-(w>>1),round(y)-(h>>1),w,h);
    }
    function line(x,y,u,v,c,w=1) {
      const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)));
      for(let i=0;i<=n;i++) dot(x+(u-x)*i/n,y+(v-y)*i/n,c,w);
    }
    function star(x,y,s) {
      dot(x,y,2,3,s*2+1); dot(x,y,2,s*2+1,3);
      dot(x,y,4,1,s*2+1); dot(x,y,4,s*2+1,1);
    }
    function ring(r,h,y,c) {
      for(let a=0;a<2*PI;a+=.025) dot(cos(a)*r,y+sin(a)*h,c);
    }
    for(let f=0;f<10;f++) {
      g.save();
      g.translate(f*64+32,32);
      g.beginPath(); g.rect(-32,-32,64,64); g.clip();
      const t=f/10, wave=1-(1-t)**3, fade=Math.min(1,(1-t)*2);
      g.globalAlpha=fade;
      if (kind==='fire') {
        for(let j=-3;j<=3;j++) {
          const x=j*(2+wave*4), y=12+cos(j*3)*3-t*17;
          const h=(40-abs(j)*6+sin(j*7)*5)*sin(PI*(.09+t));
          for(let k=0;k<h;k++) {
            const s=k/h,w=Math.ceil((1-s)*5),a=x+sin(j*2+s*6+f*.8)*s*5;
            dot(a,y-k,0,2*w+3,1);dot(a,y-k,1,2*w+1,1);
            if(s<.78) dot(a,y-k,2,w+2,1);
            if(s<.48) dot(a,y-k,3,w,1);
            if(s<.25) dot(a,y-k,4,2,1);
          }
        }
      } else if (kind==='ice') {
        for(let j=0;j<8;j++){
          const a=j*PI/4+.21,x=sin(a),y=cos(a);
          const len=(j%2?15:22)*sin(PI*(.1+t*.96));
          for(let k=0;k<len;k++){
            const r=18*t+k,w=4*sin(PI*(k/len)**.65);
            line(r*x-w*y,r*y+w*x,r*x+w*y,r*y-w*x,0,2);
            line(r*x-w*y,r*y+w*x,r*x,r*y,2);
            line(r*x,r*y,r*x+w*y,r*y-w*x,3);
            dot(r*x,r*y,4);
          }
        }
        star(0,0,round(5*fade));
      } else if (kind==='shock') {
        for(let j=-2;j<=2;j++){
          let x=0,y=0;
          for(let k=1;k<=5;k++){
            const a=j*2*PI/5+sin(k*43+j*11+(f>>1)*17)*.35;
            const r=k*(3+3*wave), u=r*sin(a),v=r*cos(a);
            line(x,y,u,v,1,4);line(x,y,u,v,2,2);line(x,y,u,v,4);
            if(k===3)line(u,v,u+6*cos(a),v-6*sin(a),3);
            x=u;y=v;
          }
        }
        star(0,0,6);
      } else if(kind==='arcane') {
        const r=7+17*wave;
        ring(r,r,0,2);ring(r-3,r-3,0,1);
        for(let j=0;j<6;j++){
          const a=j*PI/3+t*1.5,b=a+2*PI/3;
          const x=r*cos(a),y=r*sin(a);
          line(x,y,r*cos(b),r*sin(b),3);
          star(x,y,j%2?1:2);
        }
        star(0,0,round(8*fade));
      } else if(kind==='poison') {
        for(let j=0;j<9;j++){
          const x=(j%2?1:-1)*(12+j*1.5+2*sin(f+j)),y=24-48*((t+j*.37)%1);
          const s=2+j%3;
          for(let a=0;a<PI*2;a+=.14) dot(x+s*cos(a),y+s*sin(a),2);
          dot(x-1,y-s+1,4,2);
        }
        const y=11-23*t;
        for(let k=-10;k<=6;k++){
          const w=round(Math.sqrt(120-k*k));
          dot(0,y+k,0,2*w+3,1);dot(0,y+k,k<-6?3:2,2*w-1,1);
        }
        for(const d of [-1,1]){
          dot(d*5,y,0,6,5);dot(d*4,y+1,0,5,5);
          dot(d*5,y-1,3,2,1);dot(d*4,y+8,2,3,5);
        }
        dot(0,y+4,0,3);dot(0,y+8,3,3,5);dot(-4,y-7,4,4,2);
      } else if(kind==='dark') {
        for(let j=0;j<4;j++){
          for(let k=0;k<54;k++){
            const a=j*PI/2+t*5+k*.052,r=30-k*.45-4*t;
            const x=r*cos(a),y=r*sin(a)*.78;
            dot(x,y,0,3+round(k/9));dot(x,y,1,2+round(k/14));
            dot(x,y,k>26?3:2,2);
          }
        }
        const s=5+5*sin(t*PI);
        for(let k=-s;k<=s;k++) dot(0,k,0,1+2*round(Math.sqrt(s*s-k*k)),1);
        ring(s,s,0,3);star(0,0,round(4*fade));
      } else if(kind==='holy') {
        const h=round(18*wave);
        ring(h,h,0,2);ring(h-2,h-2,0,1);
        for(let j=0;j<12;j++){
          const a=j*PI/6,l=h+(j%2?5:11)*fade;
          line(h*cos(a),h*sin(a),l*cos(a),l*sin(a),3,2);
        }
        for(let k=-29;k<29;k++){
          const w=round(10*(1-abs(k)/29)**4*fade);
          dot(0,k,1,w*2+3,1);dot(0,k,3,w*2+1,1);dot(0,k,4);
        }
        star(0,0,round(14*fade));
      } else if(kind==='earth') {
        for(const j of [-2,2,-1,1,0]){
          const h=(43-abs(j)*9)*wave*fade;
          for(let k=0;k<h;k++){
            const x=j*(9+k*.14),w=round(Math.min(7,(h-k)*.55)),y=21-k;
            dot(x,y,0,2*w+3,1);dot(x,y,1,w*2+1,1);
            dot(x-w/2,y,2,w+1,1);dot(x-w,y,3);
            if(k>h-7)dot(x,y,3,w+1,1);
          }
        }
        for(let j=-5;j<=5;j++)dot(j*5,20-(10+j*j%17)*sin(t*PI),2,3);
      } else if(kind==='bleed') {
        for(let j=-2;j<=2;j++){
          const x=j*10,y=-16+38*t*t+cos(j*3)*7,s=5-abs(j);
          for(let k=-2*s;k<=s;k++){
            const w=round(k<0?s+k/2:Math.sqrt(s*s-k*k));
            dot(x,y+k,0,2*w+3,1);dot(x,y+k,2,w*2+1,1);
            dot(x+w/2,y+k,1,w+1,1);
          }
          dot(x-1,y-1,4,1,3);
        }
      } else if(kind==='guard') {
        const y=round(12*(1-wave));
        for(let k=-18;k<=20;k++){
          const w=round(k<-12?(k+18)*2.6:16-Math.max(0,k-3)**2/18);
          dot(0,k+y,0,2*w+3,1);dot(0,k+y,3,2*w+1,1);
          if(w>3 && k<17){
            dot(0,k+y,1,w*2-5,1);dot((3-w)/2,k+y,2,w-2,1);
            const x=f*6-27-k*.6;
            if(abs(x)<w-4) dot(x,k+y,4,2,1);
          }
        }
        star(0,y-2,7);
      } else if(kind==='vines') {
        for(const d of [-1,1]){
          for(let k=0;k<50*wave;k++){
            const x=d*(12+8*sin(k*.19+t*3)),y=25-k;
            dot(x,y,0,7,1);dot(x,y,1,5,1);dot(x-1,y,3,2,1);
            if(k%9===6){
              const dir=k%18===6?d:-d;
              for(let i=1;i<10;i++){
                const w=round(3*sin(i*PI/10));
                dot(x+dir*i,y-i,2,w*2+1,1);dot(x+dir*i,y-i,3);
              }
            }
          }
        }
      } else if(kind==='web') {
        for(let j=0;j<8;j++){
          const a=j*PI/4+.15,b=a+PI/4,r=29*wave;
          line(0,0,r*cos(a),r*sin(a),1,3);line(0,0,r*cos(a),r*sin(a),4);
          for(let k=1;k<=3;k++){
            const s=k*r/3,x=.77*s*cos((a+b)/2),y=.77*s*sin((a+b)/2);
            for(const u of [a,b]) line(x,y,s*cos(u),s*sin(u),3);
          }
        }
      } else if(kind==='hearts') {
        for(let j=0;j<5;j++){
          const a=j*2*PI/5+t*2,x=19*cos(a),y=11-24*t+12*sin(a);
          for(let k=0;k<6;k++){
            const w=5-k;
            dot(x,y+k,0,2*w+3,1);dot(x,y+k,2,2*w+1,1);
          }
          for(const d of [-1,1]){dot(x+d*3,y-2,0,6,4);dot(x+d*3,y-1,2,5,4);}
          dot(x-3,y-2,4,2);
        }
      } else if(kind==='sleep') {
        const y=12-22*t;
        for(let i=-13;i<=13;i++)for(let j=-13;j<=13;j++){
          const d=i*i+j*j;
          if(d<=169 && (i-6)**2+(j+4)**2>121)dot(i-6,j+y,d>143?2:3);
        }
        for(let j=0;j<3;j++){
          const x=5+j*7,u=y+4-j*9,s=4+j;
          line(x,u,x+s,u,4,2);line(x+s,u,x,u+s,4,2);line(x,u+s,x+s,u+s,4,2);
        }
      } else {
        const r=10+16*wave;
        ring(r,r*.26,18-t*12,1);ring(r-2,r*.26,16-t*12,3);
        for(let j=0;j<5;j++){
          const x=(j-2)*10+sin(j+t*4)*2, y=19-((t+j*.37)%1)*43;
          if(kind==='heal'){
            dot(x,y,0,5,11);dot(x,y,0,11,5);
            dot(x,y,2,3,9);dot(x,y,2,9,3);
            dot(x,y-1,4,1,7);dot(x,y-1,4,7,1);
          } else {
            for(let k=-6;k<=6;k++){
              const w=round((6-abs(k))*.6);
              dot(x,y+k,1,w*2+1,1);dot(x-w/2,y+k,3,w+1,1);dot(x,y+k,4);
            }
          }
        }
      }
      for(let j=0;j<(durations[kind]?7:15);j++){
        const a=j*2.4,r=5+(j%5+4)*3*wave;
        const x=r*cos(a),y=r*sin(a)-(kind==='fire'?t*10:0);
        if((j+f)%5===0)star(x,y,1);else dot(x,y,2+j%3,j%2+1);
      }
      g.restore();
    }
    const url=canvas.toDataURL('image/png');
    cache.set(kind,url);
    return url;
  }
  function hit(kind,r,crit=false,small=false) {
    if(!Object.prototype.hasOwnProperty.call(colors,kind) || !r || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    const kit=A.CombatFx?.kit;
    if(!kit) return false;
    const url=strip(kind);
    if(!url) return false;
    const support=kind==='heal'||kind==='mana';
    const ms=durations[kind] || (support?760:kind==='shock'?390:510);
    const size=round(Math.max(72,Math.min(224,Math.min(r.width,r.height)*(small ? .68:crit?1.22:1))));
    const el=kit.spawn('fx-pixel-hit',r.left+r.width/2,r.top+r.height*(kind==='earth' ? .64 : support ? .57 : .49),null,ms+50);
    if(!el) return false;
    el.style.setProperty('--px-fx-size',size+'px');
    el.style.setProperty('--px-fx-time',ms+'ms');
    el.style.backgroundImage='url("'+url+'")';
    return true;
  }
  A.PixelFx={hit};
})(window.Aventurs);
