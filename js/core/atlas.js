// Atlas de Aventurs. Cada entrada elige una luz, un terreno, un hito y un detalle de primer plano.
(function(A){
  'use strict';
  const art={
    pueblo_inicial:'dawn meadow village well', bosque_sombrio:'dusk forest oak mushrooms',
    cementerio:'moon heath chapel graves', llanos_alba:'sunrise meadow mill wheat',
    camino_real:'day meadow highway banners', aldea_piedrahonda:'amber peaks village chimney',
    minas_olvidadas:'copper peaks mine rails', pantano:'bog swamp willow reeds',
    colinas_rotas:'day hills arch stones', costa_naufragios:'storm sea wreck rocks',
    puerto:'day sea port pier', montanas:'storm peaks summit pines',
    torre_del_mago:'dusk sea spire runes', puerto_calavera:'sunset sea port skull',
    mar_calaveras:'moon sea corsair rocks', bosque_suenos:'dream forest bloom wisps',
    santuario_roble:'dawn forest oak henge', desierto:'amber dunes pyramid cactus',
    ruinas_antorcha:'sunset hills ruin braziers', cuevas_ancestrales:'dusk stone cave runes',
    alta_mar:'day sea ship gulls', bosque_susurros:'mist forest willow wisps',
    ruinas_perdidas:'jungle forest temple vines', catacumbas:'copper stone crypt skull',
    pradera_ciclopes:'day meadow ribs wheat', velmora:'blood heath city lamps',
    jardin_carmesi:'blood forest arch roses', volcan:'fire peaks volcano ash',
    infierno:'fire lava forge braziers', nido_de_dragones:'sunset peaks nest eggs',
    abismo_marino:'deep abyss trench coral', aldea_faroles:'moon forest village lights',
    lago_espejo:'dawn lake island pines', picos_helados:'ice snow summit ice',
    fortaleza_caida:'mist heath ruin banners', trono_goblin:'copper stone throne loot',
    nido_reina_arana:'moon stone cave webs', corazon_bosque:'jungle forest bloom roots',
    santuario_nueve_colas:'dream forest shrine lamps', fosa_leviatan:'deep abyss ribs eyes',
    torre_archimago:'void peaks spire eclipse', cripta_lich:'ghost stone crypt candles',
    castillo_velmora:'blood hills castle bats', circulo_infernal:'fire stone ritual candles',
    lago_hidra:'bog lake island eyes', grieta_balrog:'fire lava rift chains',
    cima_dragon:'cosmos peaks summit comet', trono_alamuerte:'fire stone throne ash',
    remolino_kraken:'storm sea vortex tentacles', altar_cthulhu:'ghost abyss temple tentacles',
    monte_titan:'amber peaks titan rocks', cubil_tarrasca:'copper dunes cave spikes',
    paso_bruma:'mist peaks pass pines', bastion_alba:'dawn hills castle banners',
    bosque_petreo:'mist heath snags stones', tundra_eterna:'ice snow glacier aurora',
    cienaga_primordial:'bog swamp roots reeds', ruinas_celestes:'sky clouds temple floating',
    desierto_cristal:'dream dunes crystals prism', abismo_sombras:'void stone rift eyes',
    cumbre_mundo:'sky snow summit flag', fin_mundo:'dusk clouds cliff stars',
    nido_fenix:'sunrise heath firetree sparks', trono_escarcha:'ice snow castle ice',
    forja_primordial:'copper lava forge chains', palacio_sombras:'void clouds castle eclipse',
    trono_vacio:'cosmos clouds throne pillars', puertas_cielo:'sky clouds gate stairs',
    salones_luz:'dawn clouds temple stairs', empireo:'sunrise clouds halo floating',
    camino_estrellas:'cosmos space stardust comet', luna_rota:'void space moon debris',
    nave_nodriza:'cosmos space shipyard satellites',
    estacion_abandonada:'cosmos space shipyard debris', hangar_ruinas:'dusk space wreck cables', conductos_ventilacion:'copper cyber factory cables', laboratorio_contaminado:'alien cyber reactor bubbles', camara_huevos:'alien cave nest eggs', nido_parasitario:'alien cave nest pods', puerto_orbital:'cosmos space port satellites', campo_drones:'neon space data lights', torre_enlace:'cosmos space spire satellites', criaderos:'alien space reactor pods', planeta_caceria:'jungle forest ruin bones', selva_cristal:'dream forest crystals prism', barranco_huesos:'dusk stone ribs bones', cementerio_trofeos:'moon heath graves skull', altar_sangre:'blood stone ritual candles', templo_cazador:'blood jungle temple skull', observatorio_abandonado:'cosmos peaks spire stars', estacion_cuarentena:'void cyber factory lights', senal_perdida:'void space data bolt', eclipse_perpetuo:'void space moon eclipse', fragmento_realidad:'void space island floating', ojo_del_universo:'void space vortex eyes', orbita_marte:'sunset space moon satellites', colonia_ares:'amber dunes city lights', canales_marte:'sunset dunes highway reeds', minas_fobos:'copper stone mine crystals', ciudad_marciana:'amber dunes skyline lamps', trono_marte:'amber dunes throne banners', rio_estigia:'blood lava boat bones',
    circulo_pecados:'fire lava ritual pillars', ciudad_dite:'fire lava city ash',
    cuna_sol:'amber clouds halo stairs', nucleo_colmena:'alien cyber reactor cables',
    trono_satanas:'blood lava throne spikes', sueno_esmeralda:'ghost forest oak wisps',
    cumbre_tormenta:'storm peaks summit bolt', linde_sueno:'dream lake arch wisps',
    picos_dragon:'sunset peaks summit spikes', grieta_pasado:'jungle forest rift ferns',
    grieta_futuro:'neon cyber rift cables', campamento_ambar:'amber forest tents bones',
    selva_helechos:'jungle forest roots ferns', pantano_brea:'copper swamp snags bubbles',
    valle_volcanes:'sunset lava volcano ash', nido_tirano:'jungle hills nest bones',
    refugio_resistencia:'neon cyber mine rails', ciudad_ruinas:'storm cyber skyline smoke',
    fabrica_infinita:'copper cyber factory chimney', torre_datos:'neon cyber data cables',
    nucleo_omega:'neon space reactor satellites', mar_niebla:'mist sea ship rocks',
    aldea_muralla:'dawn sea wall pier', selva_colosal:'jungle forest oak vines',
    cienaga_huesos:'mist swamp ribs reeds', crater_luminoso:'ghost hills nest pods',
    costa_titanes:'storm sea island spikes', cumbre_simio:'sunrise peaks skull rocks',
    bahia_abismo:'moon sea vortex eyes',
    umbral_vacio:'void clouds cliff stars', faro_vacio:'void clouds spire lights',
    islas_deriva:'void clouds island floating', jardin_ecos:'ghost heath ruin wisps',
    mar_nada:'void sea island eyes', corazon_vacio:'void space rift eclipse',
    nido_tejedora:'void stone cave webs', fondo_nada:'void abyss ribs eyes', cuna_silencio:'void clouds throne eclipse',
    campana_nacar:'storm sea cliff pier', ciudad_nacar:'deep abyss city lights', bosque_kelp:'deep abyss willow vines',
    jardines_coral:'deep abyss coral pods', ruinas_hundidas:'deep abyss ruin pillars', fosa_tinta:'deep abyss rift eyes',
    chimeneas_hirvientes:'fire abyss spikes smoke', torre_hundida:'deep abyss spire pillars', palacio_ahogado:'deep abyss castle stairs', ojo_marea:'deep abyss vortex eyes',
    puerta_jardin:'day meadow stones vines', aldea_dedal:'dawn meadow village lamps',
    pastizal_alto:'day meadow wheat ferns', huerta_titanes:'sunrise forest bloom vines',
    estanque_rocio:'dawn lake island reeds', lecho_titanes:'mist hills titan bloom',
    hormiguero_rojo:'copper hills cave eggs', nenufar_sapo:'bog lake island reeds', almohada_titan:'sunset meadow titan bloom',
    ginnungagap:'void abyss rift sparks', hrafnvik:'mist snow village lamps', niflheim:'ice snow glacier ribs',
    muspelheim:'fire lava volcano sparks', raices_yggdrasil:'ghost forest roots runes', glaciar_jotnar:'ice snow castle throne',
    forja_muspel:'copper lava forge chains', pozo_hvergelmir:'bog stone well roots',
    bifrost:'sky clouds arch stairs', valhalla:'amber clouds temple banners', asgard:'amber clouds city pillars',
    jarnvidr:'storm forest snags wisps', mar_midgard:'storm sea cliff rocks', isla_lyngvi:'moon lake island stones',
    abrazo_serpiente:'storm sea vortex spikes', campo_vigrid:'blood lava gate ash',
    // v3.209.0: las guaridas de los siete pecados
    circ_lujuria:'blood lava vortex wisps', circ_gula:'bog lava ritual bones', circ_avaricia:'amber lava rocks loot',
    circ_ira:'fire lava trench smoke', circ_pereza:'mist lava reeds snags', circ_envidia:'ghost lava wall eyes', circ_soberbia:'dusk lava spire runes',
    // v3.208.0: los seis coros nuevos del Cielo
    arcangeles:'day clouds spire banners', principados:'sky clouds castle flag', potestades:'storm clouds wall rift',
    virtudes:'dawn clouds pillars sparks', tronos:'sunset clouds throne eyes', querubines:'amber clouds stairs halo',
    // v3.207.0: los seis parajes nuevos de Asgard
    puertas_valhalla:'amber clouds gate banners', pozo_wyrd:'dawn forest well roots', vanaheim:'sunrise forest bloom vines',
    yggdrasil:'dawn forest oak roots', alfheim:'sky clouds spire lights', nidavellir:'copper stone mine sparks',
    // v3.192.0: El Otro Lado
    portal_espejo:'dream lake shrine runes', villa_azogue:'moon lake village lights', bosque_reves:'dusk forest snags eyes',
    ciudad_reves:'mist heath village chimney', laberinto_espejos:'ice snow crystals runes', mar_vidrio:'ice sea island eyes',
    jardines_reina:'dusk heath pillars flag', galeria_caras:'ghost stone pillars eyes', grieta_vidrio:'ice stone cave crystals', trono_reves:'dusk clouds castle spire',
    // v3.198.0: el Reino de Camelot
    camino_camelot:'day meadow highway flag', camelot:'day meadow castle banners', campos_torneo:'day meadow tents flag',
    bosque_brocelianda:'mist forest stones wisps', capilla_verde:'mist forest cave vines', lago_dama:'dawn lake island reeds',
    colinas_gales:'storm hills cliff rocks', pozo_vortigern:'fire stone cave smoke', tierra_baldia:'storm heath snags debris',
    abadia_glaston:'dusk meadow temple lamps', castillo_grial:'ghost stone ruin pillars', brumas_avalon:'moon lake island stones',
    torre_morgana:'dusk clouds spire runes', llanura_camlann:'blood heath tents flag', campo_camlann:'blood heath snags ash',
    // v3.225.0: las guaridas de Asgard tenían el dibujo de su tipo en la ficha
    copa_eterna:'dawn forest oak floating', santuario_vanir:'sunrise forest shrine bloom', palacio_luz:'sky clouds castle lights',
    gran_forja_enana:'fire stone forge sparks', camara_destino:'mist forest well runes', torre_vigilante:'sky clouds spire aurora',
    salon_caidos:'amber clouds temple braziers', trono_dioses:'amber clouds throne banners',
    // v3.307.0: las guaridas de los jefes de nivel bajo
    claro_colmillo:'dusk forest snags stones', cloacas_pueblo:'copper stone crypt eyes', guarida_malvo:'sunset hills ruin loot',
    cubil_manticora:'amber peaks cave spikes', galeon_sal_negra:'storm sea corsair ribs', choza_bruja:'bog swamp willow wisps', gruta_basilisco:'mist stone cave stones'
  };
  // Cénit, horizonte, sombra, suelo, vegetación, reflejo, luz, agua.
  const palettes={
    day:'3375bf b9eaff 202441 687c3b 2c6444 bed765 fff7cc 28799d',
    dawn:'6585c7 ffd795 37223e 8b8b43 416443 e3ce68 fff1bb 409bb6',
    sunrise:'b65473 ffd475 45223e c37734 80422e ffc55c fff8c2 5a70a3',
    amber:'d46b45 ffd78c 462439 d1884a 724631 f3c16a fff6ca 388b95',
    sunset:'723c86 ff9459 261837 854343 563044 ff9963 ffe791 6c4674',
    storm:'1f355c 88a9be 12182d 49546a 244159 92b6bb d5faff 18477a',
    mist:'64809a e2dcca 263143 657468 36505a b9c699 ffe6ac 517d83',
    moon:'141744 6382ba 100f27 3c4368 23315a 70a7ca ffda77 204178',
    dusk:'392264 b888dc 16102d 524278 224765 9585b8 86f5ff 254879',
    dream:'693986 ffa7c5 271438 705399 b04583 f9a2da fff3af 5177ae',
    jungle:'25889d f6e58e 13273c 648344 13634b 9adc4f fff092 188f87',
    bog:'22485a b6cc69 152232 525c34 2c5745 98b935 d6ff5e 305445',
    blood:'2b163e da4355 150e25 64304d 601839 de485f ff9c58 572640',
    copper:'281f38 dc7845 170f22 774537 573138 da894c ffd26e 623548',
    fire:'400f36 ff651d 160f25 5b2935 4a1928 f5511e ffe566 d22d12',
    ice:'3a659f c9faff 192b52 7194bf 345789 d2f6ff ffffff 3288be',
    deep:'0c4e80 03152e 060e25 1d4667 135068 22c2c6 68fffb 113e68',
    ghost:'062445 51eabc 0a1931 296571 126152 74ffc5 d2ff95 126076',
    sky:'4c92de ffefbd 433c77 858ac7 677abd ffe8bb fff9d4 85abd2',
    cosmos:'08082b 693b9c 08091d 444286 393380 75d6ff fff0b2 292352',
    void:'0c0820 732583 09071b 382058 391956 b55eff f8b3ff 32185a',
    alien:'0e1732 218b74 090e23 2e5468 12574b 53ff9a abffb0 188879',
    neon:'13143e d94390 0d1028 354178 1d265b 44cde1 67ffff 214789'
  };
  const cache=new Map(), W=288,H=96;
  function scene(id,phase){
    if(!Object.hasOwn(art,id))return null;
    const [tone,land,site,detail]=art[id].split(' ');
    // El mapa usa la paleta original. En exteriores cambia la luz de los materiales.
    const outdoors=!['abyss','lava','space','stone','cyber'].includes(land)
      && !['blood','fire','void','ghost','cosmos','alien','neon','deep'].includes(tone);
    const hour=outdoors && ['morning','afternoon','night','dawn'].includes(phase) ? phase : '';
    const key=hour ? id+'@'+hour : id;
    if(cache.has(key))return cache.get(key);
    const colors=name=>palettes[name].split(' ').map(h=>parseInt(h,16));
    const base=colors(tone);
    const evening=hour==='night'||hour==='dawn';
    const daylight={morning:'day',afternoon:'sunrise',night:'moon',dawn:'dusk'}[hour];
    const swatch=daylight ? colors(daylight) : base;
    const [sky,haze,ink,earth,green,lime,light,blue]=base.map((c,i)=>{
      if(!hour)return c;
      if(i===6)return evening?0xffcf6a:c;
      const weight=i<2?(evening ? .94 : .68):(evening ? .68 : .2);
      return mix(c,swatch[i],weight);
    });
    let seed=17;
    for(const ch of id)seed=(Math.imul(seed,31)+ch.charCodeAt(0))>>>0;
    function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n);}
    const pixels=new Uint32Array(W*H);
    function mix(a,b,t){
      const channel=n=>Math.round(((a>>n)&255)*(1-t)+((b>>n)&255)*t);
      return channel(16)<<16|channel(8)<<8|channel(0);
    }
    function box(x,y,w,h,c){
      const x0=Math.max(0,Math.round(x)),x1=Math.min(W,Math.round(x+w));
      if(x0>=x1)return;
      for(let j=Math.max(0,Math.round(y));j<Math.min(H,Math.round(y+h));j++)pixels.fill(c,j*W+x0,j*W+x1);
    }
    function dot(x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<W&&y<H)pixels[y*W+x]=c;}
    function line(x,y,u,v,c,w=1){
      const m=Math.ceil(Math.max(1,Math.abs(u-x),Math.abs(v-y)));
      for(let j=0;j<=m;j++)box(x+(u-x)*j/m,y+(v-y)*j/m,w,w,c);
    }
    function oval(x,y,a,b,c){
      for(let j=-b;j<=b;j++){let r=Math.round(a*Math.sqrt(Math.max(0,1-j*j/(b*b))));box(x-r,y+j,2*r+1,1,c);}
    }
    function peak(x,y,u,v,z,c){
      for(let j=y;j<=z;j++){const f=(j-y)/(z-y||1);box(x+(u-x)*f,j,1+(v-u)*f,1,c);}
    }
    function spark(x,y,c,r=2){box(x-r,y,2*r+1,1,c);box(x,y-r,1,2*r+1,c);dot(x,y,0xfffee4);}
    const near=mix(ink,earth,.51), bark=mix(ink,0x80412b,.38), gold=0xffbf53, cream=0xffefcc;
    const sea=['sea','lake','swamp','lava'].includes(land), night=hour?evening:['moon','void','cosmos','blood','alien','neon','dusk','ghost','deep'].includes(tone);
    const snow=land==='snow', space=land==='space', clouds=land==='clouds', forest=land==='forest';
    const masonry=['sky','ice','dawn'].includes(tone)?mix(cream,haze,.42):mix(earth,0xb9a0a9,.54);
    const roof=['day','dawn','amber'].includes(tone)?0xb3472c:mix(sky,ink,.45);
    const sunX=rand(2)?112+rand(14):164+rand(15),sunY=16+rand(16)+(hour==='afternoon'?7:0);
    const skySeed=seed;
    for(let y=0;y<H;y++)box(0,y,W,1,mix(sky,haze,Math.min(1,Math.floor(y/3)/21)));
    if(night||space)for(let i=0;i<180;i++){
      const x=rand(W),y=rand(54);
      if(i%22===0)spark(x,y,light,1+rand(2));else dot(x,y,mix(sky,light,.3+rand(6)/10));
    }
    // Mantener el mismo relieve y la misma posición de las casas al cambiar la hora.
    if(hour){
      seed=skySeed;
      if(['moon','dusk'].includes(tone))for(let i=0;i<180;i++){rand(W);rand(54);rand(10);}
    }
    if(!space&&land!=='abyss'&&!['stone','cyber'].includes(land)){
      const sun=tone==='blood'?0xff5d49:night?0xe5e4ff:0xfff7ce;
      for(let r=20;r>=10;r-=3)oval(sunX,sunY,r,r,mix(mix(sky,haze,sunY/64),sun,(21-r)*.037));
      oval(sunX,sunY,9,9,sun);
      if(hour?evening:tone==='moon'||tone==='dusk')oval(sunX+4,sunY-3,8,8,mix(sky,haze,.3));
    }
    function cloud(x,y,s,c){
      for(let j=0;j<9;j++){const r=2+rand(s);oval(x+rand(4*s)-2*s,y-Math.floor(r*.6),r*2,r,c);}
      box(x-4*s,y,s*8,2,c);
    }
    if(!space)for(let j=0;j<10;j++){
      const y=10+rand(36);cloud(rand(W),y,2+rand(5),mix(mix(sky,haze,y/65),night?ink:cream,.25));
    }
    if(detail==='aurora')for(let x=0;x<W;x++){
      let y=10+Math.round(Math.sin(x/22)*6);box(x,y,1,rand(8)+4,mix(sky,0x68ffbe,.65));
    }
    function mountain(x,y,w,b,c,cap){
      peak(x,y,x-w,x+w,b,c);peak(x,y,x+Math.round(w*.25),x+w,b,mix(c,ink,.4));
      for(let i=0;i<w;i++){
        const h=rand(Math.max(1,b-y-3));
        const d=Math.round(w*h/(b-y));
        line(x-rand(d+1),y+h,x-d,y+h+rand(5),mix(c,haze,.14));
      }
      if(cap){
        const z=Math.round((b-y)*.29),r=Math.round(w*.29);
        peak(x,y,x-r,x+r,y+z,cap);
        for(let k=0;k<7;k++)line(x-r+rand(r*2+1),y+z,x-r+rand(r*2+1),y+z+rand(4),cap);
      }
    }
    if(!space){
      for(let j=0;j<3;j++){
        const c=mix(haze,ink,[.28,.48,.66][j]);
        for(let x=-15;x<W+25;x+=19+rand(22)){
          const high=land==='peaks'||snow||land==='stone';
          if(land==='dunes')oval(x,63,58,9+rand(15),mix(c,earth,.35));
          else if(land==='cyber'){
            for(let t=0;t<4;t++){let u=x+t*10,h=10+rand(34);box(u,61-h,12,h,c);for(let k=0;k<8;k++)box(u+rand(10),61-rand(h),2,1,light);}
          }else if(!high&&land!=='lava'){
            const ridge=land==='meadow'?7:land==='sea'||land==='lake'?9:14;
            oval(x,66+j*3,35+rand(28),ridge+rand(10),c);
          }else mountain(x,(high?12:32)+j*6+rand(15),24+rand(20),64+j*4,c,high&&land!=='stone'?mix(haze,cream,.57):null);
        }
      }
    }
    if(clouds)for(let x=0;x<W;x+=16)cloud(x,62+rand(12),9,mix(cream,sky,.35));
    const floor=sea?blue:space?ink:snow?lime:clouds?masonry:earth;
    for(let y=59;y<H;y++)box(0,y,W,1,mix(floor,ink,(y-59)/51));
    for(let i=0;i<950;i++){
      let x=rand(W),y=59+rand(37);
      box(x,y,1+rand(sea?10:6),1,mix(floor,rand(2)?lime:ink,.15+rand(4)*.09));
    }
    function pine(x,y,h,c){
      box(x-1,y-h,2,h,bark);
      for(let j=0;j<4;j++){
        const a=y-h+j*h*.16,w=h*(.12+j*.035);
        peak(x,Math.round(a),x-w,x+w,Math.round(a+h*.41),c);
        line(x,Math.round(a),x-w,Math.round(a+h*.41),mix(c,snow?cream:lime,snow?.8:.32));
      }
    }
    function bush(x,y,r,c){
      oval(x,y,r,Math.ceil(r*.69),mix(c,ink,.41));
      for(let j=0;j<16;j++){
        const a=rand(r*2)-r,b=rand(r)-r;
        const u=x+a,v=y+b+Math.floor(Math.abs(a)*.39);
        oval(u,v,2+rand(Math.ceil(r*.45)),2+rand(Math.ceil(r*.28)),c);
        box(u-2,v-2,2+rand(5),1,mix(c,lime,.39));
      }
    }
    if(['meadow','forest','heath','swamp','lake','hills','snow'].includes(land)){
      for(let i=0;i<80;i++){const x=rand(W);pine(x,60+rand(4),(forest?19:5)+rand(forest?26:11),mix(green,ink,rand(6)/10));}
    }
    function tree(x,y,h,c,bare=false){
      const w=Math.ceil(h/9);
      peak(x,y-h,x-w,x+w,y,bark);line(x-w+1,y,x,y-h,mix(bark,earth,.56),2);
      for(let d of [-1,1])for(let j=0;j<4;j++){
        let u=x+d*(h*.23+rand(Math.round(h*.31))),v=y-h+rand(Math.round(h*.44));
        line(x,y-h*.34,u,v,bark,w*.45);line(u,v,u+d*4,v-8,bark,2);
        if(!bare)bush(Math.round(u),Math.round(v)-5,Math.ceil(h*.23),c);
        line(x,y-6,x+d*rand(16),y+2,bark,2);
      }
      if(!bare)bush(x,y-h,Math.ceil(h*.33),c);
    }
    if(forest||land==='swamp')for(let x of [8,53,87,203,236,276])tree(x,64+rand(10),27+rand(26),green);
    function path(w,c){
      for(let y=61;y<96;y++){
        let a=y-61,x=144+Math.round(Math.sin(a*.21)*a*.37),r=Math.floor(2+a*w/34);
        box(x-r-2,y,r*2+4,1,near);box(x-r,y,r*2,1,c);
        if(y%4===0)box(x-r,y,r*2,1,mix(c,ink,.35));
        for(let j=-r;j<r;j+=7+Math.floor(a*.26))dot(x+j,y,near);
      }
    }
    if(!sea&&!space&&!clouds&&!['stone','lava','peaks','snow','dunes'].includes(land))path(site==='highway'?29:13,mix(earth,cream,.45));
    function banner(x,y,h,c){
      box(x,y-h,2,h,bark);box(x,y-h,1,h,gold);dot(x,y-h-1,light);
      for(let i=0;i<14;i++)box(x+i,y-h+2+Math.round(Math.sin(i*.44)*1.5),1,11-(i>10?3:0),c);
      spark(x+6,y-h+7,gold,3);
    }
    function tower(x,y,w,h,spike=true){
      const l=x-Math.floor(w/2),t=y-h;
      box(l-1,t-1,w+2,h+1,ink);box(l,t,w,h,masonry);box(x+1,t,Math.ceil(w/2),h,near);
      for(let j=0;j<h;j+=4)box(l+rand(w-2),t+j,2,1,mix(ink,masonry,.47));
      box(l-2,t,w+4,3,ink);box(l-2,t,w+4,1,cream);
      if(spike){
        peak(x,t-w-4,l-3,l+w+3,t-1,ink);peak(x,t-w-2,l-2,l+w+1,t-2,roof);
        line(x,t-w-2,l-2,t-2,mix(roof,gold,.55));box(x,t-w-6,1,6,gold);
      }else for(let i=l-1;i<l+w+1;i+=4)box(i,t-4,3,4,masonry);
      for(let j=t+5;j<y-2;j+=9){box(x-2,j-1,4,6,ink);box(x-1,j,2,4,light);}
    }
    function house(x,y,w,c){
      const h=Math.floor(w*.6),t=y-h;
      box(x-w/2,t,w,h,bark);box(x-w/2+1,t,w-3,h-1,0xe0b676);
      box(x+3,t-9,4,10,near);peak(x,t-h,x-w*.72,x+w*.72,t+2,ink);
      peak(x,t-h+1,x-w*.64,x+w*.64,t,c);line(x,t-h,x-w*.63,t,0xffc67b);
      for(let i=0;i<4;i++)box(x-w*.42+i*2,t-i*2,w*.84-i*4,1,mix(c,ink,.24));
      box(x-2,y-8,5,8,bark);box(x-6,y-7,3,4,light);box(x+4,y-7,3,4,light);
      for(let j=0;j<3;j++)box(x-w/2+j*w/2,t+1,1,h-1,bark);
    }
    function gate(x,y,w,h,c){
      const t=y-h;
      oval(x,t,w,w,c);box(x-w,t,2*w+1,h,c);
      oval(x,t,w-5,w-5,ink);box(x-w+5,t,2*w-9,h,ink);
      for(let d of [-1,1]){
        box(x+d*(w-2)-2,t,4,h,near);
        for(let j=0;j<h;j+=5)box(x+d*(w-2)-3,t+j,6,1,masonry);
        line(x+d*(w-1),t,x+d*(w-1),y,cream);
      }
      box(x-2,t-w-1,5,6,gold);
    }
    function skull(x,y,s){
      const bone=mix(masonry,cream,.42);
      oval(x,y,12*s,10*s,bone);box(x-7*s,y+4*s,14*s,10*s,bone);
      for(let d of [-1,1])oval(x+d*5*s,y,3*s,4*s,ink);
      peak(x,y+3*s,x-2*s,x+2*s,y+6*s,ink);
      for(let j=-4;j<=4;j+=4)box(x+j*s,y+10*s,s,4*s,ink);
    }
    function pillar(x,y,h){
      box(x-4,y-h,9,h,near);box(x-4,y-h,5,h,masonry);box(x-3,y-h,1,h,cream);
      for(let j of [y-4,y-h]){box(x-6,j,13,4,masonry);box(x-6,j,13,1,cream);box(x-5,j+3,11,1,bark);}
    }
    function crystal(x,y,h,c){
      const w=Math.ceil(h*.22);
      peak(x,y-h,x-w,x+w,y-5,c);
      box(x-w,y-5,2*w,5,c);line(x,y-h,x-w,y-5,cream);line(x,y-h,x+1,y,light);
      peak(x,y-h,x+2,x+w,y,mix(c,ink,.5));
      spark(x-2,y-h+8,light,2);
    }
    function flame(x,y,r){
      oval(x,y,r,r,0xec4d1d);peak(x+1,y-3*r,x-r,x+r,y,0xff8d2b);
      oval(x,y,r-1,r-1,0xffdb57);line(x,y-r,x,y,cream);
    }
    function boat(x,y,big,pirate){
      const mast=big?38:23;
      for(let j=0;j<9;j++)box(x-25+j,y-9+j,50-2*j,1,j%3===0?bark:0x915135);
      box(x-26,y-10,52,2,gold);box(x-1,y-mast-9,2,mast,bark);
      line(x,y-mast-6,x-24,y-11,cream);line(x,y-mast-6,x+23,y-11,cream);
      if(big){
        for(let j=0;j<2;j++){
          const top=y-41+15*j,w=11+j*4;
          box(x-w-3,top-1,2*w+6,2,bark);
          for(let n=0;n<13;n++){
            let a=Math.round(Math.sin(n/4)*2);
            box(x-w-a,top+n,w*2+2*a,1,pirate?ink:cream);
            box(x-w-a,top+n,4,1,pirate?near:0xd9a766);
          }
        }
        if(pirate)skull(x,y-26,1);else line(x,y-39,x,y-15,0xb83531,3);
      }else peak(x+2,y-29,x+2,x+17,y-12,cream);
      box(x,y-mast-10,12,5,pirate?ink:0xbe3535);
    }
    function peaks(){
      mountain(117,33,38,65,near,snow?cream:lime);mountain(171,28,37,65,earth,masonry);
      mountain(144,10,36,67,earth,snow||tone==='sky'||tone==='cosmos'?0xf7fffa:masonry);
    }
    switch(site){
      case 'village':case 'wall':
        if(site==='wall')for(let x=54;x<242;x+=16)tower(x,61,16,36,false);
        for(let j=0;j<8;j++)house(83+17*j,59+rand(6),15+rand(5),roof);
        house(144,63,26,tone==='dawn'?0xc97726:roof);house(124,68,18,roof);house(166,68,19,roof);
        break;
      case 'chapel':case 'crypt':
        tower(144,61,21,28,site==='chapel');gate(144,64,10,13,masonry);
        box(143,4,3,14,ink);box(138,8,13,3,ink);box(143,22,2,8,light);
        for(let x of [122,166])pillar(x,64,21);
        break;
      case 'mill':
        house(115,63,20,roof);tower(148,65,14,28);
        for(let d of [-1,1]){
          line(147,37,147+d*18,37+d*16,bark,3);line(147,37,147+d*18,37-d*16,bark,3);
          for(let j=0;j<4;j++){
            line(148+d*7+j,37+d*5,148+d*19+j,37+d*16,cream);
            line(147+d*6,37-d*6+j,147+d*18,37-d*17+j,cream);
          }
        }
        oval(148,37,3,3,gold);break;
      case 'highway':
        path(32,0xa5a399);box(123,35,4,36,bark);box(114,39,25,6,0x935c33);box(115,39,22,1,cream);
        box(117,48,16,5,0x68361e);banner(160,69,47,0x2648a3);
        for(let d of [-1,1])for(let j=0;j<9;j++){let x=144+d*(16+j*10);box(x,61+j,10,7,near);box(x,60+j,9,3,masonry);}
        break;
      case 'oak':case 'bloom':case 'willow':case 'roots':case 'firetree':
        tree(144,67,44,site==='firetree'?0xe95323:site==='bloom'?lime:green);
        if(site==='willow')for(let i=0;i<40;i++){let x=113+rand(64);box(x,29+rand(10),1,rand(20)+4,green);}
        if(site==='firetree')flame(144,31,8);
        if(site==='roots')for(let d of [-1,1])for(let i=0;i<6;i++)line(144,43,144+d*(12+rand(25)),66+rand(5),bark,3);
        if(site==='bloom')spark(144,44,light,7);
        break;
      case 'snags':for(let x of [116,142,168])tree(x,63,25+rand(21),near,true);break;
      case 'mine':case 'cave':case 'forge':
        mountain(141,16,53,69,near,masonry);gate(144,68,21,21,site==='mine'?bark:earth);
        if(site==='mine'){box(119,30,50,5,0xa66032);box(120,30,48,1,gold);for(let x of [124,161])box(x,35,4,34,bark);}
        if(site==='forge'){flame(144,55,10);box(124,62,40,4,gold);}
        for(let x of [121,167])flame(x,52,3);break;
      case 'arch':case 'ruin':case 'temple':case 'gate':
        if(site==='ruin'){tower(118,65,14,28,false);tower(169,65,14,18,false);}
        if(site==='gate'||site==='temple'){
          for(let x of [114,126,162,174])pillar(x,64,38);
          peak(144,11,105,183,26,masonry);box(104,25,81,4,gold);box(108,29,74,2,ink);
        }
        gate(144,66,18,24,masonry);
        if(site==='arch'){
          // Luz entre las piedras del arco.
          for(let j=-12;j<=12;j++){
            const start=42-Math.floor(Math.sqrt(144-j*j));
            for(let y=start;y<55;y++)dot(144+j,y,mix(sky,haze,Math.floor(y/3)/21));
            const hill=52+Math.round(3*Math.sin(j/6));
            box(144+j,hill,1,66-hill,mix(green,haze,.42));box(144+j,59,1,7,green);
          }
          for(let i=0;i<6;i++)line(132+rand(22),28+rand(5),143,32,near);
          path(16,masonry);
          for(let j=0;j<7;j++){box(125,43+j*3,5,1,ink);box(158,43+j*3,5,1,ink);}
          for(let j=0;j<4;j++)line(135+j*6,24+Math.abs(2-j),137+j*5,29,near);
          if(id==='colinas_rotas')for(let x of [96,111,177,190]){
            box(x,48,6,17,near);box(x,49,3,16,masonry);box(x-1,48,8,2,cream);
          }
        }
        if(site==='ruin'||site==='temple')for(let j=0;j<8;j++)box(136+rand(16),46+rand(18),2,2,light);
        if(site==='gate'){box(131,35,27,31,light);for(let i=-12;i<=12;i+=4)box(144+i,36,1,30,gold);}
        if(site==='temple')for(let j=0;j<5;j++)box(111-j*2,63+j*2,66+j*4,2,j%2?near:masonry);
        break;
      case 'spire':tower(144,66,18,40);tower(154,65,9,24);spark(144,6,light,5);break;
      case 'city':case 'castle':
        for(let i=0;i<11;i++)tower(84+i*12,62,12,12+rand(25),i%2===0);
        for(let i of [-1,1])tower(144+i*19,64,11,31);
        tower(144,64,16,37);box(123,46,43,18,masonry);gate(144,65,10,11,near);
        for(let x of [127,159])box(x,48,3,10,roof);
        break;
      case 'port':
        for(let i=0;i<7;i++)house(74+12*i,63,14,roof);
        tower(124,63,12,27);boat(155,70,true,id==='puerto_calavera');break;
      case 'wreck':case 'boat':case 'ship':case 'corsair':
        boat(144,69,site==='ship'||site==='corsair',site==='corsair');
        if(site==='wreck'){line(146,68,113,21,bark,4);line(111,44,143,26,bark,3);box(119,66,54,5,blue);}
        break;
      case 'pyramid':peak(112,34,77,146,63,earth);peak(149,14,101,187,66,0xffc669);peak(149,14,146,187,66,0xb06435);
        for(let j=0;j<8;j++)box(146-j*5,24+j*5,7+j*8,1,earth);
        box(143,52,10,14,ink);break;
      case 'summit':case 'titan':case 'skull':peaks();
        if(site==='titan'){for(let x of [133,149])box(x,40,7,3,light);}
        if(site==='skull')skull(144,42,2);break;
      case 'pass':case 'cliff':case 'trench':
        for(let d of [-1,1]){const x=144+d*39;mountain(x,15,37,72,near,masonry);box(x-19,45,38,33,near);}
        if(site==='pass')cloud(143,54,5,haze);
        else if(site==='cliff'){box(0,64,147,32,near);box(0,63,147,4,lime);banner(137,64,23,roof);}
        else {box(125,56,38,40,ink);for(let j=0;j<10;j++)box(125+rand(35),54,1,rand(40),blue);}
        break;
      case 'volcano':case 'nest':
        for(let y=23;y<70;y++){
          let r=13+Math.round((y-23)*.92);
          box(144-r,y,2*r,1,near);box(144-r,y,r-3,1,mix(near,earth,.47));
          box(144-r,y,3,1,earth);box(145+r*.5,y,4,1,ink);
        }
        oval(144,23,15,5,ink);oval(144,23,13,3,gold);
        if(site==='volcano'){
          for(let d of [-1,1]){line(144,24,144+d*18,44,0xff6726,4);line(144+d*18,44,144+d*13,62,gold,2);}
          cloud(142,8,5,near);flame(144,23,5);
          for(let j=0;j<48;j++)dot(122+rand(44),rand(21),gold);
          line(161,46,176,66,0xff5917,3);line(129,45,107,68,0xfe9e21,2);
        }else{oval(144,58,29,11,bark);for(let i=0;i<3;i++)oval(131+i*13,51+rand(6),6,10,detail==='pods'?light:cream);}
        break;
      case 'glacier':case 'crystals':
        for(let i=0;i<7;i++)crystal(111+11*i,64+rand(8),19+rand(21),blue);
        crystal(144,65,51,lime);break;
      case 'ribs':
        for(let d of [-1,1])for(let j=0;j<4;j++){
          const x=144+d*(10+7*j);
          line(x,66,x+d*5,40-j*3,cream,3);line(x+d*5,40-j*3,x-d*3,33-j*3,cream,2);
        }break;
      case 'shrine':
        for(let x of [127,158]){box(x,24,5,43,0xb42320);box(x,26,1,39,0xff7738);box(x-1,59,7,9,ink);}
        box(120,33,49,4,0xbb2920);box(114,22,60,5,0xe8472c);box(111,19,66,4,ink);
        for(let d of [-1,1])line(144+d*30,20,144+d*37,15,ink,3);
        box(141,23,7,12,gold);box(142,24,5,9,ink);break;
      case 'island':
        oval(144,61,41,8,near);mountain(150,30,34,63,earth,masonry);
        if(tone==='dawn')for(let x of [123,130,144,161])pine(x,60,22+rand(14),green);
        else for(let x of [127,150,166])crystal(x,56,14+rand(13),near);
        break;
      case 'throne':
        for(let i=0;i<6;i++)box(114+i*3,68-i*3,60-i*6,3,i%2?near:masonry);
        box(131,24,26,33,ink);peak(144,12,131,157,27,ink);
        for(let d of [-1,1]){crystal(144+d*13,55,36,lime);box(142+d*10,42,5,16,gold);}
        box(135,41,18,4,roof);spark(144,26,light,5);break;
      case 'ritual':case 'vortex':
        for(let i=0;i<8;i++)oval(144,60,48-i*6,19-i*2,i%2?ink:site==='ritual'?0xff7836:blue);
        if(site==='ritual')for(let x of [116,132,154,170])flame(x,48,4);
        else for(let j=0;j<10;j++)line(118+rand(52),47+rand(17),144,60,light);
        break;
      case 'rift':
        for(let i=0;i<3;i++)oval(144,43,15-i*3,33-i*3,[near,light,ink][i]);
        line(146,16,141,40,lime,2);line(141,40,147,45,lime,2);line(147,45,141,68,lime,2);break;
      case 'halo':case 'reactor':
        for(let i=0;i<5;i++)oval(144,40,29-i*3,29-i*3,[gold,ink,light,near,sky][i]);
        oval(144,40,13,13,light);spark(144,40,cream,16);
        for(let d of [-1,1])line(144+d*23,43,144+d*63,29,lime,2);break;
      case 'moon':
        oval(144,41,29,29,0xe3e2ef);oval(150,43,24,25,0x9d9ebc);
        for(let i=0;i<10;i++)oval(135+rand(29),24+rand(32),2+rand(4),3,0x656486);
        line(143,11,136,42,ink,4);line(136,42,151,38,ink,4);line(151,38,143,72,ink,5);break;
      case 'stardust':
        for(let j=0;j<500;j++){let y=rand(96),x=144+Math.sin(y/17)*24+rand(22)-11;dot(x,y,rand(2)?light:lime);}
        for(let j=0;j<9;j++)spark(144+Math.sin(j*.6)*24,j*10,cream,3);break;
      case 'shipyard':
        oval(144,40,40,13,ink);oval(144,35,37,10,masonry);oval(144,29,19,12,near);
        oval(144,28,14,9,blue);oval(139,24,6,3,light);box(108,38,72,4,ink);
        for(let x=111;x<179;x+=8)box(x,39,4,2,light);
        for(let x of [135,144,153])line(x,51,x+(x-144),79,lime,2);break;
      case 'tents':
        for(let x of [121,167,143]){let y=x===143?66:60;peak(x,y-31,x-17,x+17,y,0xe09b4e);peak(x,y-19,x-6,x+7,y,ink);line(x-3,y-34,x+15,y,bark,2);}
        flame(142,71,4);break;
      case 'skyline':case 'factory':case 'data':
        for(let x=80;x<214;x+=16){
          const h=16+rand(26);box(x,64-h,13,h,ink);box(x,64-h,3,h,near);
          for(let i=0;i<16;i++)box(x+rand(5)*2,65-rand(h),2,1,lime);
        }
        if(site==='data'){box(136,21,16,45,ink);box(140,11,8,33,near);box(143,5,2,58,light);spark(144,12,light,4);}
        else if(site==='factory')for(let x of [132,151]){box(x,19,10,43,bark);box(x,27,10,5,cream);cloud(x,14,4,near);}
        else {line(139,19,154,62,near,9);line(140,21,156,58,lime,1);}
        break;
    }
    if(site==='nest'){
      for(let j=0;j<25;j++)line(125+rand(25),60+rand(4),140+rand(25),62+rand(5),j%2?bark:earth,2);
      for(let x of [131,144,157])for(let j=0;j<5;j++)oval(x+rand(5)-2,50+rand(7),1,1,earth);
    }
    if(site==='summit'||site==='volcano'||site==='titan'){
      for(let i=0;i<42;i++){
        const u=rand(39),x=144+(rand(2)?1:-1)*Math.round((u*.59)*rand(9)/9);
        line(x,24+u,x+(x<144?-4:4),29+u,mix(earth,ink,.24+rand(5)/10));
      }
    }
    if(sea&&site!=='vortex'&&site!=='trench'){
      for(let y=71;y<96;y++)for(let x=0;x<W;x++){
        const u=Math.max(0,Math.min(W-1,x+rand(5)-2));
        pixels[y*W+x]=mix(pixels[y*W+x],pixels[(138-y)*W+u],.32);
      }
      for(let j=0;j<78;j++)box(rand(W),71+rand(25),1+rand(7),1,mix(blue,light,.47));
    }
    if(land==='stone'||land==='abyss'){
      for(let x=0;x<W;x+=7){let h=rand(22)+(Math.abs(x-144)>45?16:0);for(let y=0;y<h;y++)box(x-5,y,Math.ceil(11*(1-y/h)),1,near);line(x-6,0,x-5,h,ink,2);}
    }
    if(forest||land==='swamp')for(let x of [16,65,221,274])tree(x,88,65+rand(16),mix(green,ink,.43));
    if(!space&&!clouds)for(let i=0;i<32;i++){
      const x=rand(2)?rand(92):199+rand(89),y=79+rand(17);
      if(forest||land==='meadow'||land==='heath')bush(x,y,4+rand(8),green);
      else if(!sea||i%4===0){
        const r=4+rand(12),h=2+rand(6);
        oval(x,y,r,h,ink);oval(x-2,y-2,r-1,h-1,near);box(x-r+3,y-h-1,r,1,masonry);
      }
    }
    for(let d of [-1,1]){
      const x=144+d*31;
      switch(detail){
        case 'well':if(d<0){oval(135,75,9,4,near);box(127,68,17,7,masonry);oval(135,68,8,3,ink);for(let u of [127,142])box(u,59,2,10,bark);peak(135,53,124,146,60,roof);}break;
        case 'mushrooms':
          for(let j=0;j<8;j++){let u=x+d*rand(93),y=70+rand(22);box(u-1,y,2,6,cream);oval(u,y,4,2,0x5985d6);box(u-2,y-2,4,1,light);}break;
        case 'roses':case 'pods':
          for(let j=0;j<18;j++){let u=x+d*rand(96),y=71+rand(24);box(u,y,1,4,cream);oval(u,y,3,2,detail==='roses'?0xe42548:light);dot(u-1,y-1,cream);}break;
        case 'graves':case 'stones':case 'henge':case 'pillars':
          for(let i=0;i<5;i++){const u=x+d*i*17,y=68+rand(16);if(detail==='pillars')pillar(u,y,23+rand(27));else if(detail==='graves'){box(u-2,y-15,5,16,near);box(u-6,y-11,13,4,near);box(u-6,y-11,13,1,cream);}else mountain(u,y-9-rand(11),8,y,near,masonry);}break;
        case 'banners':case 'flag':if(site!=='highway'&&d===1)banner(x-7,64,32,0xbb243c);break;
        case 'wheat':case 'reeds':case 'ferns':case 'coral':case 'spikes':
          for(let j=0;j<32;j++){const u=x+d*rand(110),y=81+rand(15),h=3+rand(12);
            line(u,y,u+d*3,y-h,green,2);line(u,y-5,u-d*4,y-h,detail==='coral'?0xea5362:lime);
            if(detail==='wheat')box(u+d*3,y-h,2,5,gold);
            if(detail==='ferns')for(let f=0;f<3;f++)line(u,y-3-f*3,u+d*6,y-6-f*3,green,2);
            if(detail==='spikes')peak(u,y-h-5,u-4,u+4,y,ink);
          }break;
        case 'rails':line(144+d*4,58,144+d*26,95,ink,3);line(144+d*4,58,144+d*26,95,cream);for(let i=0;i<7;i++)box(137-i*3,63+i*5,15+i*6,2,bark);break;
        case 'pier':box(x-22,73,47,5,bark);for(let i=0;i<4;i++)box(x-22+14*i,67,4,18,bark);break;
        case 'rocks':case 'debris':case 'floating':case 'satellites':
          for(let j=0;j<12;j++){let u=x+d*rand(118),y=detail==='rocks'?80+rand(12):12+rand(66);oval(u,y,6,4,near);box(u-4,y-4,8,2,masonry);}break;
        case 'pines':for(let j=0;j<9;j++)pine(x+d*j*13,78+rand(12),18+rand(28),green);break;
        case 'skull':if(d===1)skull(x,62,1);break;
        case 'tentacles':for(let i=0;i<3;i++){let u=x+d*i*25;line(u,80,u+d*6,55,0x562458,7);line(u+d*6,55,u-d*6,35+i*6,0x703871,5);line(u-d*6,35+i*6,u-d*14,45+i*6,0xbf6791,2);}break;
        case 'cactus':for(let i=0;i<4;i++){let u=x+d*i*31;box(u,54,5,26,green);box(u-6,63,16,4,green);box(u-6,57,3,8,green);}break;
        case 'lamps':case 'lights':case 'candles':case 'braziers':
          for(let i=0;i<4;i++){let u=x+d*i*27,y=detail==='candles'?65:42+rand(17);box(u-1,y,3,76-y,bark);if(detail==='braziers'||detail==='candles')flame(u,y,3);else{box(u-4,y-5,9,11,ink);box(u-3,y-4,7,8,detail==='lights'?0x47ddff:gold);box(u-1,y-3,3,6,cream);}}break;
        case 'gulls':case 'bats':for(let j=0;j<5;j++){let u=x+d*rand(82),y=10+rand(25);line(u-4,y,u,y+3,ink);line(u,y+3,u+4,y,ink);}break;
        case 'eyes':for(let i=0;i<3;i++)box(x+d*i*17,66-i*3,5,2,light);break;
        case 'vines':case 'cables':case 'chains':case 'webs':
          for(let i=0;i<6;i++){let u=x+d*i*24;for(let n=0;n<35;n++){
            let z=Math.round(-2+Math.sin(n/11)*(10+i*4));
            box(u+d*n,z,2,2,detail==='webs'?masonry:detail==='vines'?green:ink);
            if(n%5===0&&detail==='chains')dot(u+d*n,z,earth);
            if(n%9===0&&detail==='vines')oval(u+d*n,z+2,2,4,lime);
          }}break;
        case 'ice':case 'prism':case 'runes':for(let j=0;j<5;j++)crystal(x+d*20*j,78,12+rand(20),lime);break;
        case 'roots':case 'bones':for(let i=0;i<6;i++){let u=x+d*(7+rand(94)),y=69+rand(20),a=rand(16)-8,c=detail==='bones'?masonry:bark;line(u,y,u-d*11,y+a,c,2);oval(u,y,2,2,c);oval(u-d*11,y+a,2,2,c);}break;
        case 'stairs':for(let i=0;i<13;i++){box(132-3*i,59+3*i,24+6*i,3,masonry);box(132-3*i,59+3*i,24+6*i,1,cream);}break;
        case 'eggs':break;
        case 'stars':case 'wisps':case 'sparks':case 'loot':
          for(let i=0;i<15;i++)spark(x+d*rand(98),24+rand(60),light,1+rand(2));break;
        case 'eclipse':oval(113,24,15,15,light);oval(114,24,14,14,ink);break;
        case 'bolt':line(x,0,x-12,21,light,2);line(x-12,21,x,16,light,2);line(x,16,x-14,40,light,2);break;
        case 'comet':line(77,1,111,25,light);spark(111,25,cream,4);break;
        case 'smoke':case 'chimney':cloud(x,18,5,near);break;
        default:for(let i=0;i<18;i++){let u=x+d*rand(100),y=rand(65)+20;if(detail==='bubbles')oval(u,y,2,2,earth);else if(detail==='ash')dot(u,y,gold);else spark(u,y,light,1+rand(2));}
      }
    }
    function encode(round){
      const cv=document.createElement('canvas'),width=round?H:W;
      cv.width=width;cv.height=H;
      const ctx=cv.getContext('2d'),data=ctx.createImageData(width,H);
      for(let i=0;i<width*H;i++){
        const x=i%width,y=Math.floor(i/width);
        if(round&&((x-47.5)**2+(y-47.5)**2>48**2))continue;
        const c=pixels[y*W+x+(round?96:0)];
        data.data[i*4]=c>>16;data.data[i*4+1]=(c>>8)&255;data.data[i*4+2]=c&255;data.data[i*4+3]=255;
      }
      ctx.putImageData(data,0,0);return cv.toDataURL();
    }
    const result={icon:A.ZoneMedals?.[id] || encode(true),wide:encode(false)};
    cache.set(key,result);return result;
  }
  A.Atlas={scene,ids:Object.keys(art)};
})(window.Aventurs);
