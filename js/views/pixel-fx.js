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
  };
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
      for(let j=0;j<15;j++){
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
  function hit(kind,r,crit=false) {
    if(!Object.prototype.hasOwnProperty.call(colors,kind) || !r || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    const kit=A.CombatFx?.kit;
    if(!kit) return false;
    const url=strip(kind);
    if(!url) return false;
    const support=kind==='heal'||kind==='mana';
    const ms=support?760:kind==='shock'?390:510;
    const size=round(Math.max(72,Math.min(224,Math.min(r.width,r.height)*(crit?1.22:1))));
    const el=kit.spawn('fx-pixel-hit',r.left+r.width/2,r.top+r.height*(support ? .57 : .49),null,ms+50);
    if(!el) return false;
    el.style.setProperty('--px-fx-size',size+'px');
    el.style.setProperty('--px-fx-time',ms+'ms');
    el.style.backgroundImage='url("'+url+'")';
    return true;
  }
  A.PixelFx={hit};
})(window.Aventurs);
