/* ============================================================
   Aventurs — Efecto propio para cada habilidad (v3.69.0; v3.73: sin efectos dobles)
   Antes muchas habilidades solo mostraban su cartel y un brillo
   ("Mejora", estrellitas, el golpe de siempre). Ahora cada una tiene
   su dibujo:
     - técnicas y disciplinas de los guerreros (Guardia de piedra,
       Rugido de guerra, Terremoto, Cornada brutal, Rey del laberinto...)
     - hechizos de raza y de escuela (Enredadera, Flecha lunar, Toque
       vampírico, Escamas ardientes, Pacto carmesí, Voto protector...)
     - activas de criaturas y mascotas que no tenían (Mordida feroz,
       Aliento de fuego, Pisotón, Ola gigante, Drenar vida, Sanar...)
     - pasivas de criaturas cuando actúan (Caparazón, Escudo de fe y
       cuando se rompe, Etéreo, Ilusiones, Renacer, Dividirse...)
   Las que ya tenían dibujo propio (pasivas de raza en pasivas-fx.js,
   estados de criaturas en habilidades-fx.js) no se tocan.

   Solo dibuja (no cambia reglas). Usa la capa de A.CombatFx (kit).
   Estilos en css/firmas.css.
   ============================================================ */

(function (A) {
  'use strict';

  const K = () => (A.CombatFx && A.CombatFx.kit) || null;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const last = new Map(); // "<id>|<tarjeta>" -> último efecto

  // ---------- Dibujos ----------
  const SVG = {
    crown: '<svg viewBox="0 0 60 40"><path d="M4 34 L8 8 L20 22 L30 4 L40 22 L52 8 L56 34 Z" fill="currentColor" stroke="#7a4a10" stroke-width="2.5" stroke-linejoin="round"/><rect x="4" y="32" width="52" height="6" fill="currentColor" stroke="#7a4a10" stroke-width="2.5"/><circle cx="30" cy="22" r="4" fill="#e0303a"/><circle cx="16" cy="28" r="2.6" fill="#3a8aff"/><circle cx="44" cy="28" r="2.6" fill="#3a8aff"/></svg>',
    leaf: '<svg viewBox="0 0 20 20"><path d="M2 18 C2 6 10 2 18 2 C18 12 12 18 2 18 Z" fill="currentColor"/><path d="M3 17 L15 5" stroke="#1d4a18" stroke-width="1.4"/></svg>',
    flame: '<svg viewBox="0 0 20 28"><path d="M10 0 C14 8 20 11 18 19 C17 25 13 28 10 28 C6 28 2 25 2 19 C2 13 7 11 6 4 C9 7 9 9 10 0 Z" fill="currentColor"/><path d="M10 12 C12 16 14 18 13 22 C12 25 8 25 7 22 C6 19 9 17 10 12 Z" fill="#fff3b0"/></svg>',
    flake: '<svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M12 1 V23 M2.5 6.5 L21.5 17.5 M21.5 6.5 L2.5 17.5"/><path d="M8 3 L12 6 L16 3 M8 21 L12 18 L16 21"/></g></svg>',
    drop: '<svg viewBox="0 0 16 22"><path d="M8 0 C12 8 16 12 16 15 C16 19 12 22 8 22 C4 22 0 19 0 15 C0 12 4 8 8 0 Z" fill="currentColor"/><ellipse cx="5" cy="15" rx="2" ry="3" fill="#fff" fill-opacity=".5"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 0 L15 9 L24 12 L15 15 L12 24 L9 15 L0 12 L9 9 Z" fill="currentColor"/></svg>',
    rune: '<svg viewBox="0 0 100 100"><g fill="none" stroke="currentColor" stroke-width="3.5"><circle cx="50" cy="50" r="44"/><circle cx="50" cy="50" r="34" stroke-dasharray="6 5"/><path d="M50 16 L79 66 H21 Z"/><path d="M50 84 L21 34 H79 Z" stroke-opacity=".6"/></g></svg>',
    hex: '<svg viewBox="0 0 100 100"><g fill="none" stroke="currentColor" stroke-width="3"><path d="M50 4 L90 27 V73 L50 96 L10 73 V27 Z" fill="currentColor" fill-opacity=".12"/><path d="M50 28 L69 39 V61 L50 72 L31 61 V39 Z"/><path d="M50 4 V28 M90 27 L69 39 M90 73 L69 61 M50 96 V72 M10 73 L31 61 M10 27 L31 39"/></g></svg>',
    vine: '<svg viewBox="0 0 30 100" preserveAspectRatio="none"><path d="M15 100 C2 80 28 66 14 48 C4 34 26 22 16 0" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><g fill="currentColor"><path d="M14 70 C4 66 2 58 6 56 C10 60 14 62 14 70 Z"/><path d="M16 40 C26 36 28 28 24 26 C20 30 16 32 16 40 Z"/><path d="M15 18 C7 14 6 8 9 6 C12 10 15 12 15 18 Z"/></g></svg>',
    tentacle: '<svg viewBox="0 0 30 100" preserveAspectRatio="none"><path d="M15 100 C0 78 30 60 12 40 C0 26 22 12 20 2" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/><g fill="#f4d0e0"><circle cx="11" cy="80" r="2.5"/><circle cx="18" cy="62" r="2.5"/><circle cx="12" cy="44" r="2.2"/><circle cx="15" cy="26" r="2"/></g></svg>',
    arc: '<svg viewBox="0 0 120 120"><path d="M14 96 C24 40 70 10 112 18" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><path d="M14 96 C24 40 70 10 112 18" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
    wave: '<svg viewBox="0 0 120 80" preserveAspectRatio="none"><path d="M0 80 V40 C20 10 40 0 60 18 C70 28 64 40 54 38 C70 50 96 30 120 44 V80 Z" fill="currentColor" fill-opacity=".85"/><path d="M0 40 C20 10 40 0 60 18 C70 28 64 40 54 38" fill="none" stroke="#e8fbff" stroke-width="4"/></svg>',
    gust: '<svg viewBox="0 0 100 30"><path d="M0 10 H64 C76 10 80 0 70 0 M0 22 H84 C96 22 98 30 88 30" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>',
    fang: '<svg viewBox="0 0 60 30"><g fill="currentColor"><path d="M6 0 L14 26 L22 0 Z"/><path d="M38 0 L46 26 L54 0 Z"/></g></svg>',
    bamboo: '<svg viewBox="0 0 10 40"><rect x="2" y="0" width="6" height="40" rx="2" fill="currentColor"/><g stroke="#2f6a1a" stroke-width="2"><path d="M2 12 H8 M2 26 H8"/></g></svg>',
    note: '<svg viewBox="0 0 20 24"><path d="M7 18 V3 L18 0 V15" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="5" cy="19" r="4" fill="currentColor"/><circle cx="16" cy="16" r="4" fill="currentColor"/></svg>',
    cross: '<svg viewBox="0 0 20 20"><path d="M7 0 H13 V7 H20 V13 H13 V20 H7 V13 H0 V7 H7 Z" fill="currentColor"/></svg>',
  };
  const PSVG = (n) => (A.PassiveFx && A.PassiveFx._svg && A.PassiveFx._svg[n]) || SVG.star;

  // ---------- Ayudantes ----------
  function cardKeys() {
    const k = K();
    const root = k && k.root && k.root();
    if (!root) return [];
    return [...root.querySelectorAll('[data-fx-key]')].map((el) => el.dataset.fxKey).filter((x) => x && x !== 'arena');
  }
  function C(key) { const k = K(); return k ? k.centerOf(key) : null; }
  /** Las tarjetas del otro lado (las de enfrente de quien actúa). */
  function foesOf(actor) {
    const a = C(actor);
    if (!a) return [];
    const ar = K().arenaRect();
    const mid = ar ? ar.left + ar.width / 2 : a.x;
    const left = a.x < mid;
    return cardKeys().filter((key) => { const c = C(key); return c && (left ? c.x > mid : c.x < mid); });
  }
  function friendsOf(actor) {
    const a = C(actor);
    if (!a) return [];
    const ar = K().arenaRect();
    const mid = ar ? ar.left + ar.width / 2 : a.x;
    const left = a.x < mid;
    return cardKeys().filter((key) => { const c = C(key); return c && (left ? c.x < mid : c.x > mid); });
  }
  function put(cls, x, y, html, ttl, vars) {
    const el = K().spawn(cls, x, y, html, ttl);
    if (el && vars) for (const [n, v] of Object.entries(vars)) if (v != null) el.style.setProperty(`--${n}`, v);
    return el;
  }
  const px = (n) => `${Math.round(n)}px`;

  // ---------- Recetas (cada una es un dibujo armado) ----------
  function motif(svg){
    for(const [id,value] of Object.entries(SVG))if(value===svg)return id;
    for(const [id,value] of Object.entries(A.PassiveFx?._svg||{}))if(value===svg)return id;
    return 'star';
  }
  const R = {
    /** Una cúpula sobre la tarjeta: de luz, de piedra, de metal... */
    shield(key, c, look) {
      const p = C(key); if (!p) return;
      if (A.BattleArt?.animate('ward', p, p, look === 'stone' ? 'stone' : c, 940)) return;
      const s = Math.max(p.r.width, p.r.height) * 1.05;
      put(`sg-dome is-${look || 'light'}`, p.x, p.y, look === 'hex' ? SVG.hex : null, 1250, { c, s: px(s) });
      if (look === 'stone') for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        put('sg-chip', p.x + Math.cos(ang) * s * 0.62, p.y + Math.sin(ang) * s * 0.5, PSVG('rock'), 1000, { c: '#8a8070', dx: px(-Math.cos(ang) * s * 0.16), dy: px(-Math.sin(ang) * s * 0.12), s: px(rnd(16, 24)), d: `${i * 40}ms` });
      }
    },
    /** Una columna de luz que baja. */
    pillar(key, c) {
      const p = C(key); if (!p) return;
      if (A.BattleArt?.animate('orbital', {x:p.x, y:K().arenaRect()?.top ?? p.r.top-80}, p, c, 790, 1.2)) return;
      put('sg-pillar', p.x, p.r.bottom, null, 1100, { c, w: px(p.r.width * 0.55), h: px(p.r.bottom - 10) });
    },
    /** Dibujitos que suben desde los pies. */
    rise(key, svg, c, n) {
      const p = C(key); if (!p) return;
      if (A.BattleArt?.effect('rise',p,c,910,motif(svg),n)) return;
      for (let i = 0; i < (n || 8); i++) {
        put('sg-rise', p.x + rnd(-0.42, 0.42) * p.r.width, p.r.bottom - rnd(0, p.r.height * 0.3), svg, 1300, { c, dy: px(-rnd(0.5, 0.95) * p.r.height), s: px(rnd(12, 20)), d: `${Math.round(rnd(0, 380))}ms`, rot: `${Math.round(rnd(-40, 40))}deg` });
      }
    },
    /** Anillos que se abren (un grito, un rugido, un pulso). */
    roar(key, c, shake) {
      const p = C(key); if (!p) return;
      if (A.BattleArt?.animate('roar', p, p, c, 780)) {
        if (shake) K().playCardFx('arena', 'fx-arena-shake', 420);
        return;
      }
      for (let i = 0; i < 3; i++) put('sg-ring', p.x, p.y, null, 900, { c, s: px(p.r.height * 0.6), d: `${i * 150}ms` });
      if (shake) K().playCardFx('arena', 'fx-arena-shake', 420);
    },
    /** El suelo se raja bajo cada blanco. */
    quake(keys, c) {
      K().playCardFx('arena', 'fx-arena-shake', 420);
      for (const key of keys) {
        const p = C(key); if (!p) continue;
        if (A.PixelFx?.hit('earth', p.r)) continue;
        put('sg-crack', p.x, p.r.bottom - 6, PSVG('crack'), 1100, { c: c || '#3a2a1a', w: px(p.r.width * 1.1) });
        for (let i = 0; i < 6; i++) put('sg-bit', p.x + rnd(-0.4, 0.4) * p.r.width, p.r.bottom - 8, PSVG('rock'), 900, { c: '#8a7a62', dx: px(rnd(-40, 40)), dy: px(-rnd(30, 80)), s: px(rnd(8, 16)), d: `${Math.round(rnd(0, 120))}ms` });
      }
    },
    /** Un chorro que sale de quien lo lanza y llega a cada blanco (aliento). */
    stream(from, keys, svg, c, n) {
      const a = C(from); if (!a) return;
      for (const key of keys) {
        const b = C(key); if (!b) continue;
        if (A.BattleArt?.trail(motif(svg),a,b,c,680)) continue;
        for (let i = 0; i < (n || 12); i++) {
          put('sg-fly', a.x - Math.sign(a.x - b.x) * a.r.width * 0.3, a.y - a.r.height * 0.1, svg, 900, { c, dx: px(b.x - a.x + rnd(-35, 35)), dy: px(b.y - a.y + rnd(-40, 30)), s: px(rnd(20, 36)), d: `${Math.round(i * 22 + rnd(0, 30))}ms`, rot: `${Math.round(rnd(0, 360))}deg` });
        }
      }
    },
    /** Zarpazos o tajos grandes que cruzan la tarjeta. */
    slash(key, c, n, wide) {
      const p = C(key); if (!p) return;
      if (n === 1 && A.BattleArt?.effect(wide?'sweep':'cut',p,c,430)) return;
      if (n >= 2 && A.BattleArt?.animate('slash', p, p, c, 510)) return;
      for (let i = 0; i < (n || 1); i++) {
        put(`sg-slash${wide ? ' is-wide' : ''}`, p.x + (i - (n - 1) / 2) * 16, p.y, SVG.arc, 600, { c, s: px(p.r.height * (wide ? 1.2 : 0.85)), rot: `${(i % 2 ? -1 : 1) * 12 + (wide ? 70 : 0)}deg`, d: `${i * 90}ms` });
      }
    },
    /** Gotas que caen (veneno, sangre, ácido). */
    drip(key, c, n) {
      const p = C(key); if (!p) return;
      if (A.BattleArt?.effect('drip',p,c,650,'drop',n)) return;
      for (let i = 0; i < (n || 7); i++) put('sg-drip', p.x + rnd(-0.35, 0.35) * p.r.width, p.r.top + p.r.height * rnd(0.15, 0.45), SVG.drop, 1000, { c, dy: px(rnd(30, 60)), s: px(rnd(8, 13)), d: `${Math.round(rnd(0, 300))}ms` });
    },
    /** Un rayo recto de quien lo lanza al blanco. */
    beam(from, key, c, w) {
      const a = C(from); const b = C(key); if (!a || !b) return;
      if (c === '#ff8fb0' && A.BattleArt?.trail('tongue',a,b,c,500)) return;
      const origin = from === key ? {x:b.x, y:K().arenaRect()?.top ?? b.r.top-100} : a;
      if (c !== '#ff8fb0' && A.BattleArt?.animate(from === key ? 'orbital' : 'beam', origin, b, c, 540, (w || 10)/12)) return;
      const dx = b.x - a.x; const dy = b.y - a.y;
      put('sg-beam', a.x, a.y, null, 700, { c, len: px(Math.hypot(dx, dy)), rot: `${Math.atan2(dy, dx)}rad`, w: px(w || 10) });
      put('sg-flash', b.x, b.y, null, 600, { c, s: px(b.r.height * 0.7) });
    },
    /** Lo que se le saca al blanco vuelve a quien lo lanzó (vida, sangre). */
    drain(fromTarget, toActor, c, svg) {
      const a = C(fromTarget); const b = C(toActor); if (!a || !b) return;
      if (svg && A.BattleArt?.effect('rise',a,c,800,motif(svg))) return;
      if (!svg && A.BattleArt?.animate('drain', a, b, c, 650)) return;
      for (let i = 0; i < 10; i++) put('sg-fly is-arc', a.x + rnd(-20, 20), a.y + rnd(-20, 20), svg || SVG.drop, 1000, { c, dx: px(b.x - a.x), dy: px(b.y - a.y), s: px(rnd(13, 20)), d: `${i * 50}ms`, arc: px(rnd(-60, -20)) });
    },
    /** Dibujitos que giran alrededor de la tarjeta. */
    orbit(key, svg, c, n) {
      const p = C(key); if (!p) return;
      if (A.BattleArt?.effect('orbit',p,c,1020,motif(svg),n)) return;
      const box = put('sg-orbit', p.x, p.y, null, 1300, { rx: px(p.r.width * 0.55) });
      if (!box) return;
      for (let i = 0; i < (n || 4); i++) {
        const d = document.createElement('i');
        d.innerHTML = svg;
        d.style.setProperty('--a', `${(i / (n || 4)) * 360}deg`);
        d.style.setProperty('--c', c);
        box.appendChild(d);
      }
    },
    /** Carga: polvo detrás y cuernos (o la marca que se quiera) en el blanco. */
    charge(from, key, svg, c) {
      const a = C(from); if (!a) return;
      const b = key ? C(key) : null;
      if (A.BattleArt?.effect('gust',a,'stone',460)) {
        if (b) A.BattleArt.effect('horns',b,c||'holy',590);
        return;
      }
      const dir = b ? Math.sign(b.x - a.x) || 1 : 1;
      for (let i = 0; i < 7; i++) put('sg-dust', a.x - dir * rnd(10, 50), a.r.bottom - rnd(4, 20), null, 800, { dx: px(-dir * rnd(30, 70)), dy: px(-rnd(5, 25)), s: px(rnd(14, 28)), d: `${i * 30}ms` });
      if (b) put('sg-stamp', b.x, b.y, svg || PSVG('horns'), 800, { c: c || '#e8dcc0', s: px(b.r.width * 0.75) });
    },
    /** Una ola que cruza de un lado al otro. */
    wave(keys, c) {
      for (const key of keys) {
        const p = C(key); if (!p) continue;
        if (A.BattleArt?.effect('wave',p,c,740)) continue;
        put('sg-wave', p.x, p.r.bottom, SVG.wave, 1100, { c, w: px(p.r.width * 1.5), h: px(p.r.height * 0.75) });
        for (let i = 0; i < 8; i++) put('sg-bit is-round', p.x + rnd(-0.5, 0.5) * p.r.width, p.r.bottom - p.r.height * 0.5, null, 900, { c: '#d8f4ff', dx: px(rnd(-40, 40)), dy: px(-rnd(20, 60)), s: px(rnd(5, 9)), d: `${Math.round(200 + rnd(0, 200))}ms` });
      }
    },
    /** Ráfagas de viento. */
    gust(from, keys, c) {
      const a = C(from);
      for (const key of keys) {
        const p = C(key); if (!p) continue;
        if (A.BattleArt?.effect('gust',p,c,740)) continue;
        const dir = a ? Math.sign(p.x - a.x) || 1 : 1;
        for (let i = 0; i < 5; i++) put('sg-gust', p.x - dir * p.r.width * 0.7, p.r.top + p.r.height * rnd(0.15, 0.85), SVG.gust, 800, { c, dx: px(dir * p.r.width * 1.4), s: px(rnd(70, 110)), flip: dir < 0 ? '-1' : '1', d: `${i * 60}ms` });
      }
    },
    /** Algo que crece del suelo (raíces, tentáculos, bambú). */
    sprout(key, svg, c, n) {
      const p = C(key); if (!p) return;
      if (A.BattleArt?.effect('sprout',p,c,960,motif(svg),n)) return;
      for (let i = 0; i < (n || 4); i++) {
        const f = (i + 0.5) / (n || 4) - 0.5;
        put('sg-sprout', p.x + f * p.r.width * 0.9, p.r.bottom, svg, 1300, { c, h: px(p.r.height * rnd(0.55, 0.85)), w: px(rnd(18, 26)), rot: `${Math.round(f * 30)}deg`, d: `${i * 70}ms` });
      }
    },
    /** La luna llena detrás. */
    moon(key) {
      const p = C(key); if (!p) return;
      if (A.BattleArt?.effect('moon',p,'lunar',1100)) return;
      put('sg-moon', p.x, p.r.top + p.r.height * 0.3, PSVG('moon'), 1500, { s: px(p.r.height * 0.9) });
    },
    /** Algo que cae del cielo sobre el blanco (roca, estrella, meteoro). */
    meteor(key, svg, c, big) {
      const p = C(key); if (!p) return;
      const fromX = p.x - 160; const fromY = p.r.top - 240;
      if (A.BattleArt?.animate('meteor', {x:fromX, y:Math.max(fromY, K().arenaRect()?.top ?? 0)}, p, c, 600)) {
        if (big) K().later(480, () => K().playCardFx('arena', 'fx-arena-shake', 420));
        return;
      }
      put('sg-fall', fromX, fromY, svg, 700, { c, dx: px(p.x - fromX), dy: px(p.y - fromY), s: px(big ? 56 : 34) });
      K().later(480, () => { put('sg-flash', p.x, p.y, null, 600, { c, s: px(p.r.height * (big ? 1.1 : 0.8)) }); if (big) K().playCardFx('arena', 'fx-arena-shake', 420); });
    },
    /** Pedazos que vuelan (un escudo que se rompe). */
    shards(key, c) {
      const p = C(key); if (!p) return;
      if (A.BattleArt?.effect('shards',p,c,650)) return;
      put('sg-flash', p.x, p.y, null, 500, { c, s: px(p.r.height * 0.9) });
      for (let i = 0; i < 14; i++) {
        const ang = rnd(0, Math.PI * 2);
        put('sg-shard', p.x + Math.cos(ang) * p.r.width * 0.4, p.y + Math.sin(ang) * p.r.height * 0.4, null, 800, { c, dx: px(Math.cos(ang) * rnd(40, 90)), dy: px(Math.sin(ang) * rnd(40, 90)), rot: `${Math.round(rnd(0, 360))}deg` });
      }
    },
    /** Copias de la criatura que se desvanecen (esquiva, ilusión, etéreo). */
    ghost(key, n, spread, c) {
      if (A.BattleArt?.effect('ghost',C(key),c||'lunar',760)) return;
      const k = K();
      const root = k.root && k.root();
      const card = root && root.querySelector(`[data-fx-key="${String(key).replace(/"/g, '')}"]`);
      const el = card && card.querySelector('.cb-sprite img');
      if (!el || !el.src) return;
      const r = el.getBoundingClientRect();
      for (let i = 0; i < (n || 2); i++) {
        const g = put('sg-ghost', r.left, r.top, null, 900, { dx: px((i % 2 ? -1 : 1) * (spread || 30) * (1 + Math.floor(i / 2))), c: c || 'rgba(200,220,255,.8)', d: `${i * 60}ms` });
        if (!g) continue;
        g.style.width = px(r.width); g.style.height = px(r.height);
        const img = document.createElement('img');
        img.src = el.src; img.alt = '';
        if (el.closest('.is-flipped')) img.style.transform = 'scaleX(-1)';
        g.appendChild(img);
      }
    },
    /** Un anillo eléctrico (pulso, campo). */
    zapRing(key, c) {
      const p = C(key); if (!p) return;
      if (A.BattleArt?.effect('zapRing',p,c,650)) return;
      put('sg-zapring', p.x, p.y, null, 900, { c, s: px(Math.max(p.r.width, p.r.height) * 1.1) });
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + rnd(0, 0.5);
        put('sg-bolt', p.x, p.y, null, 500, { c, len: px(p.r.height * 0.7), rot: `${ang}rad`, d: `${i * 50}ms` });
      }
    },
    /** Una corona arriba y brillo dorado. */
    crown(key) {
      const p = C(key); if (!p) return;
      if (A.BattleArt?.effect('crown',p,'holy',1150)) return;
      put('sg-crown', p.x, p.r.top - 6, SVG.crown, 1500, { c: '#ffd04a', s: px(Math.min(70, p.r.width * 0.6)) });
      R.rise(key, SVG.star, '#ffe27a', 10);
    },
    /** Una mira que se cierra sobre el blanco. */
    reticle(key, c) {
      const p = C(key); if (!p) return;
      if (A.BattleArt) return A.BattleArt.effect('reticle',p,c,730);
      put('sg-reticle', p.x, p.y, PSVG('reticle'), 900, { c, s: px(p.r.height * 0.8) });
    },
    /** Una explosión grande. */
    boom(key, c) {
      const p = C(key); if (!p) return;
      if (A.BattleArt?.effect('boom',p,c,610)) {
        K().playCardFx('arena','fx-arena-shake',420);
        return;
      }
      put('sg-flash is-boom', p.x, p.y, null, 700, { c, s: px(p.r.height * 1.5) });
      for (let i = 0; i < 12; i++) {
        const ang = rnd(0, Math.PI * 2);
        put('sg-fly', p.x, p.y, SVG.flame, 800, { c, dx: px(Math.cos(ang) * rnd(50, 110)), dy: px(Math.sin(ang) * rnd(40, 90)), s: px(rnd(14, 24)), d: `${Math.round(rnd(0, 100))}ms` });
      }
      K().playCardFx('arena', 'fx-arena-shake', 420);
    },
    /** Agua que salpica (se hunde, sale del agua). */
    splash(key) {
      const p = C(key); if (!p) return;
      if (A.BattleArt?.effect('wave',p,'ice',720)) return;
      put('sg-wave is-low', p.x, p.r.bottom, SVG.wave, 900, { c: '#3aa0d8', w: px(p.r.width * 1.2), h: px(p.r.height * 0.4) });
      for (let i = 0; i < 12; i++) put('sg-bit is-round', p.x + rnd(-0.4, 0.4) * p.r.width, p.r.bottom - 10, null, 900, { c: '#bfeaff', dx: px(rnd(-50, 50)), dy: px(-rnd(40, 100)), s: px(rnd(5, 10)), d: `${Math.round(rnd(0, 150))}ms` });
    },
    /** Un sello mágico en el suelo o detrás. */
    rune(key, c) {
      const p = C(key); if (!p) return;
      if (A.BattleArt?.effect('rune',p,c,940)) return;
      put('sg-rune', p.x, p.r.bottom - 8, SVG.rune, 1200, { c, s: px(p.r.width * 1.1) });
    },
    /** Marcas de colmillos sobre el blanco. */
    fangs(key, c) {
      const p = C(key); if (!p) return;
      if (A.BattleArt?.effect('fangs',p,c,530)) return;
      put('sg-stamp is-fang', p.x, p.y - p.r.height * 0.1, SVG.fang, 650, { c, s: px(p.r.width * 0.55) });
    },
    /** Notas que salen (para curarse comiendo, cantar, etc.). */
    puff(key, c) {
      const p = C(key); if (!p) return;
      if (A.BattleArt?.effect('puff',p,c,610)) return;
      for (let i = 0; i < 8; i++) put('sg-dust', p.x + rnd(-0.3, 0.3) * p.r.width, p.y + rnd(-0.2, 0.3) * p.r.height, null, 900, { dx: px(rnd(-50, 50)), dy: px(-rnd(10, 50)), s: px(rnd(18, 34)), c, d: `${i * 40}ms` });
    },
  };

  // ---------- Colores ----------
  const COL = {
    fire: '#ff7a2a', ice: '#9fdcff', holy: '#ffe58a', shadow: '#7a3aff', blood: '#d0242c', poison: '#6fcf3a',
    acid: '#b8f03a', nature: '#5fbf4a', arcane: '#c080ff', light: '#e8f0ff', zap: '#fff36a', stone: '#b8a890',
    metal: '#9fc4dc', gold: '#ffd04a', water: '#3aa0d8', wind: '#e8f4ff', rage: '#ff3a2a', moon: '#e8e4c0',
  };

  // ============================================================
  // Técnicas y disciplinas de los guerreros (e = { me, target, foes, friends })
  // ============================================================
  const TECH = {
    // nacimiento
    guardia_piedra: (e) => R.shield(e.me, COL.stone, 'stone'),
    rugido_guerra: (e) => { R.roar(e.me, COL.rage, true); e.friends.forEach((k) => k !== e.me && R.rise(k, PSVG('claw'), COL.rage, 3)); },
    aullido_manada: (e) => { R.moon(e.me); R.roar(e.me, COL.moon); },
    pulso_interferencia: (e) => { R.zapRing(e.me, COL.zap); e.foes.forEach((k) => R.beam(e.me, k, COL.zap, 6)); },
    barrido_colosal: (e) => e.foes.forEach((k, i) => K().later(i * 80, () => R.slash(k, COL.stone, 1, true))),
    cornada_brutal: (e) => R.charge(e.me, e.target, PSVG('horns'), '#f0e4c8'),
    // enano
    muralla_piedra: (e) => R.shield(e.me, COL.stone, 'stone'),
    fortaleza_ancestral: (e) => { R.shield(e.me, '#d8b060', 'stone'); R.rune(e.me, '#ffd04a'); },
    martillo_montana: (e) => { R.meteor(e.target, PSVG('rock'), COL.stone, true); },
    juramento_piedra: (e) => { R.shield(e.me, COL.stone, 'stone'); R.rise(e.me, PSVG('rock'), COL.stone, 6); },
    golpe_sismico: (e) => R.quake(e.foes),
    rey_montana: (e) => { R.crown(e.me); R.shield(e.me, '#d8b060', 'stone'); },
    // orco
    clamor_salvaje: (e) => { R.roar(e.me, COL.rage, true); e.foes.forEach((k) => R.rise(k, SVG.star, '#ffb050', 4)); },
    horda_imparable: (e) => { R.roar(e.me, COL.rage); e.friends.forEach((k) => R.rise(k, PSVG('claw'), COL.rage, 4)); },
    golpe_brutal: (e) => { R.rise(e.me, PSVG('claw'), COL.rage, 6); R.slash(e.target, COL.rage, 2); },
    sed_batalla: (e) => { R.rise(e.me, SVG.drop, COL.blood, 10); R.roar(e.me, COL.blood); },
    masacre: (e) => e.foes.forEach((k, i) => K().later(i * 70, () => R.slash(k, COL.rage, 3))),
    masacre_alto: (e) => e.foes.forEach((k, i) => K().later(i * 70, () => R.slash(k, COL.rage, 3))),
    caudillo_guerra: (e) => { R.crown(e.me); R.roar(e.me, COL.rage, true); },
    // robot
    campo_electromagnetico: (e) => { R.zapRing(e.me, '#7af0ff'); R.shield(e.me, '#7af0ff', 'hex'); },
    protocolo_asalto: (e) => { if (e.target) R.reticle(e.target, '#ff4040'); R.zapRing(e.me, '#ff8040'); },
    descarga_nucleo: (e) => { R.zapRing(e.me, COL.zap); if (e.target) R.beam(e.me, e.target, COL.zap, 12); },
    blindaje_reactivo: (e) => R.shield(e.me, COL.metal, 'hex'),
    protocolo_exterminio: (e) => e.foes.forEach((k) => R.reticle(k, '#ff3030')),
    modo_guerra: (e) => { R.zapRing(e.me, '#ff5040'); R.rise(e.me, SVG.star, '#ff8a50', 10); },
    // goliat
    onda_impacto: (e) => R.quake(e.foes),
    ruptura_terreno: (e) => R.quake(e.foes),
    pisoton_titanico: (e) => R.quake(e.foes),
    fuerza_montana: (e) => { R.rise(e.me, PSVG('rock'), COL.stone, 8); R.roar(e.me, COL.stone); },
    lanzamiento_roca: (e) => R.meteor(e.target, PSVG('rock'), COL.stone, true),
    terremoto: (e) => { R.quake(e.foes); K().later(250, () => R.quake(e.foes)); },
    // minotauro
    rompelineas: (e) => { R.charge(e.me, e.target, PSVG('horns')); e.foes.forEach((k) => k !== e.target && R.slash(k, '#e8dcc0', 1)); },
    tormenta_cuernos: (e) => e.foes.forEach((k, i) => K().later(i * 90, () => R.charge(e.me, k, PSVG('horns')))),
    embestida_furiosa: (e) => R.charge(e.me, e.target, PSVG('horns'), '#ff9a7a'),
    furia_laberinto: (e) => { R.roar(e.me, COL.rage, true); R.rise(e.me, PSVG('horns'), '#e8dcc0', 5); },
    estampida: (e) => { R.charge(e.me, null); R.quake(e.foes); e.foes.forEach((k) => R.charge(e.me, k, PSVG('horns'))); },
    rey_laberinto: (e) => { R.crown(e.me); R.rise(e.me, PSVG('horns'), '#e8dcc0', 5); },
    // licántropo
    rastro_presa: (e) => { if (e.target) { R.reticle(e.target, '#ff6a3a'); R.slash(e.target, COL.blood, 3); } },
    caceria_lunar: (e) => { R.moon(e.me); if (e.target) R.slash(e.target, COL.moon, 3); },
    desgarro: (e) => { if (e.target) { R.slash(e.target, COL.blood, 3); R.drip(e.target, COL.blood); } },
    llamado_manada: (e) => { R.moon(e.me); R.roar(e.me, COL.moon, true); },
    frenesi_lunar: (e) => { R.moon(e.me); R.rise(e.me, PSVG('claw'), COL.blood, 6); },
    alfa_manada: (e) => { R.crown(e.me); R.moon(e.me); },
  };

  // ============================================================
  // Hechizos (al lanzarlos: e = { me, target, foes, friends })
  // CAST = cuando se lanza (mejoras, curas, grupo) · HIT = sobre cada blanco al pegar
  // ============================================================
  const CAST = {
    escudo_arcano: (e) => R.shield(e.me, COL.arcane, 'hex'),
    piel_de_piedra: (e) => R.shield(e.me, COL.stone, 'stone'),
    prisa: (e) => { R.gust(null, [e.me], '#c8e8ff'); R.rise(e.me, SVG.star, '#c8e8ff', 6); },
    fuerza_arcana: (e) => R.orbit(e.me, SVG.star, COL.arcane, 5),
    ojo_de_halcon: (e) => { if (e.target) R.reticle(e.target, '#ffe08a'); R.rise(e.me, PSVG('feather'), '#d8b080', 5); },
    invisibilidad: (e) => R.ghost(e.me, 2, 24),
    furia_salvaje: (e) => { R.rise(e.me, SVG.flame, COL.fire, 10); R.roar(e.me, COL.rage); },
    regenerar: (e) => R.rise(e.me, SVG.leaf, COL.nature, 10),
    purificar: (e) => R.pillar(e.me, '#fff8d8'),
    espinas: (e) => R.sprout(e.me, PSVG('thorn'), '#7a5a2a', 6),
    resonancia_arcana: (e) => { R.rune(e.me, COL.arcane); R.orbit(e.me, SVG.star, COL.arcane, 3); },
    velo_luna: (e) => { R.moon(e.me); R.ghost(e.me, 2, 16); },
    paso_afortunado: (e) => R.rise(e.me, PSVG('clover'), '#5fbf4a', 8),
    destino_favorable: (e) => { R.rise(e.me, PSVG('coin'), COL.gold, 6); R.rise(e.me, PSVG('clover'), '#5fbf4a', 5); },
    racha_suerte: (e) => R.rise(e.me, PSVG('clover'), '#5fbf4a', 12),
    gran_fortuna: (e) => e.friends.forEach((k) => R.rise(k, PSVG('coin'), COL.gold, 6)),
    escamas_ardientes: (e) => { R.shield(e.me, COL.fire, 'light'); R.rise(e.me, SVG.flame, COL.fire, 8); },
    corazon_dragon: (e) => { R.rise(e.me, SVG.flame, COL.fire, 10); R.roar(e.me, COL.fire); },
    forma_dragon: (e) => { R.boom(e.me, COL.fire); R.rise(e.me, SVG.flame, '#ffb03a', 12); },
    pacto_carmesi: (e) => { R.rune(e.me, COL.blood); R.drip(e.me, COL.blood, 10); },
    sed_insaciable: (e) => { R.rise(e.me, SVG.drop, COL.blood, 10); R.orbit(e.me, PSVG('bat'), '#3a1a2a', 4); },
    senor_noche: (e) => { R.crown(e.me); R.orbit(e.me, PSVG('bat'), '#2a1020', 6); },
    maldicion_penumbra: (e) => e.target && R.rune(e.target, COL.shadow),
    maestria_duelo: (e) => { R.orbit(e.me, PSVG('reticle'), COL.arcane, 3); R.rune(e.me, '#ffe08a'); },
    avatar_arcano: (e) => { R.rune(e.me, COL.arcane); R.orbit(e.me, SVG.star, COL.arcane, 6); R.pillar(e.me, COL.arcane); },
    voto_protector: (e) => e.friends.forEach((k) => R.shield(k, COL.holy, 'light')),
    bendicion_lunar: (e) => { R.moon(e.me); e.friends.forEach((k) => R.rise(k, SVG.star, COL.moon, 5)); },
    santuario_luminoso: (e) => e.friends.forEach((k) => { R.pillar(k, COL.holy); R.rise(k, PSVG('feather'), '#fff8e0', 4); }),
    gracia_divina: (e) => e.friends.forEach((k) => R.pillar(k, COL.holy)),
    intervencion_divina: (e) => e.friends.forEach((k) => { R.pillar(k, COL.holy); R.shield(k, COL.holy, 'light'); }),
    raices_protectoras: (e) => { R.sprout(e.me, SVG.vine, '#4a8a2a', 5); R.shield(e.me, COL.nature, 'light'); },
    savia_vital: (e) => e.friends.forEach((k) => R.rise(k, SVG.leaf, COL.nature, 8)),
    sueno_compartido: (e) => e.foes.forEach((k) => R.rise(k, SVG.star, '#f4d8ff', 6)),
    manos_luz: (e) => R.pillar(e.target || e.me, COL.holy),
    balsamo_savia: (e) => R.rise(e.target || e.me, SVG.leaf, COL.nature, 10),
    curacion: (e) => A.PixelFx?.hit('heal', K()?.spriteRect(e.target || e.me)) || R.rise(e.target || e.me, SVG.cross, '#7dff8a', 8),
    curacion_mayor: (e) => { R.pillar(e.target || e.me, '#b8ffb8'); R.rise(e.target || e.me, SVG.cross, '#7dff8a', 8); },
    curacion_suprema: (e) => { R.pillar(e.target || e.me, COL.holy); R.rise(e.target || e.me, SVG.cross, '#7dff8a', 10); },
    curacion_divina: (e) => { R.pillar(e.target || e.me, '#fff4c0'); R.rise(e.target || e.me, PSVG('feather'), '#fff8e0', 8); },
    segundo_aliento: (e) => R.rise(e.me, SVG.leaf, '#9fe07a', 8),
    corazon_bosque: (e) => e.friends.forEach((k) => R.rise(k, SVG.leaf, COL.nature, 6)),
  };
  const HIT = {
    dardo_arcano: (e) => A.PixelFx?.hit('arcane', K()?.spriteRect(e.target)) || R.rune(e.target, COL.arcane),
    flecha_lunar: (e) => { R.rise(e.target, SVG.star, COL.moon, 5); },
    dardo_venenoso: (e) => A.PixelFx?.hit('poison', K()?.spriteRect(e.target)) || R.drip(e.target, COL.poison),
    aliento_de_brasas: (e) => A.PixelFx?.hit('fire', K()?.spriteRect(e.target)) || R.rise(e.target, SVG.flame, COL.fire, 5),
    descarga: (e) => A.PixelFx?.hit('shock', K()?.spriteRect(e.target)) || R.zapRing(e.target, COL.zap),
    rayo_de_plasma: (e) => R.beam(e.me, e.target, '#7dff8a', 12),
    ascua_infernal: (e) => A.PixelFx?.hit('fire', K()?.spriteRect(e.target)) || R.rise(e.target, SVG.flame, '#ff4a1a', 6),
    luz_sagrada: (e) => A.PixelFx?.hit('holy', K()?.spriteRect(e.target)) || R.pillar(e.target, COL.holy),
    toque_vampirico: (e) => R.drain(e.target, e.me, COL.blood),
    chispas_de_hada: (e) => { R.rise(e.target, SVG.star, '#ff9ae8', 5); R.rise(e.target, SVG.star, '#9ae8ff', 5); },
    manto_oscuridad: (e) => A.PixelFx?.hit('dark', K()?.spriteRect(e.target)) || R.puff(e.target, '#1c1028'),
    enredadera: (e) => A.PixelFx?.hit('vines', K()?.spriteRect(e.target)) || R.sprout(e.target, SVG.vine, '#3a8a2a', 4),
    enredar: (e) => A.PixelFx?.hit('vines', K()?.spriteRect(e.target)) || R.sprout(e.target, SVG.vine, '#3a8a2a', 5),
    drenar_vida: (e) => R.drain(e.target, e.me, '#a050ff'),
    niebla_sangre: (e) => { R.puff(e.target, '#8a1020'); R.drain(e.target, e.me, COL.blood); },
    lanza_sangre: (e) => R.beam(e.me, e.target, COL.blood, 10),
    marea_carmesi: (e) => { R.wave([e.target], COL.blood); R.drain(e.target, e.me, COL.blood); },
    meteoro: (e) => R.meteor(e.target, SVG.flame, COL.fire, true),
    lluvia_estrellas: (e) => R.meteor(e.target, SVG.star, '#fff2a8'),
    rayo_estelar: (e) => R.beam(e.me, e.target, '#fff2a8', 10),
    singularidad: (e) => A.PixelFx?.hit('dark', K()?.spriteRect(e.target)) || R.orbit(e.target, SVG.star, '#5a2aa0', 8),
    colapso_gravitatorio: (e) => A.PixelFx?.hit('dark', K()?.spriteRect(e.target)) || R.orbit(e.target, SVG.star, '#5a2aa0', 8),
    campo_gravitatorio: (e) => A.PixelFx?.hit('dark', K()?.spriteRect(e.target)) || R.orbit(e.target, SVG.star, '#7a5ad0', 5),
    senal_orbital: (e) => R.reticle(e.target, '#7dff8a'),
    bombardeo_orbital: (e) => { R.reticle(e.target, '#7dff8a'); R.beam(e.target, e.target, '#7dff8a', 18); },
    lanza_plasma: (e) => R.beam(e.me, e.target, '#7dff8a', 14),
    dominio_mental: (e) => R.roar(e.target, '#d080ff'),
    sello_cenizas: (e) => R.rune(e.target, COL.fire),
    lluvia_azufre: (e) => R.meteor(e.target, SVG.flame, '#ffb000'),
    llamarada_abismo: (e) => A.PixelFx?.hit('fire', K()?.spriteRect(e.target)) || R.rise(e.target, SVG.flame, '#ff3a1a', 10),
    infierno_desatado: (e) => R.boom(e.target, '#ff3a1a'),
    lanza_azufre: (e) => R.beam(e.me, e.target, '#ffb000', 12),
    apocalipsis: (e) => R.meteor(e.target, SVG.flame, '#ff3a1a', true),
    rayo_justicia: (e) => A.PixelFx?.hit('holy', K()?.spriteRect(e.target)) || R.pillar(e.target, COL.holy),
    juicio_divino: (e) => A.PixelFx?.hit('holy', K()?.spriteRect(e.target)) || R.pillar(e.target, '#fff4c0'),
    lanza_luz: (e) => R.beam(e.me, e.target, COL.holy, 12),
    coro_celestial: (e) => { R.pillar(e.target, COL.holy); R.rise(e.target, SVG.note, COL.holy, 4); },
    coro_celestial_alto: (e) => { R.pillar(e.target, COL.holy); R.rise(e.target, SVG.note, COL.holy, 6); },
    polvo_estrellas: (e) => R.rise(e.target, SVG.star, '#fff2a8', 8),
    danza_hadas: (e) => R.orbit(e.target, SVG.star, '#ff9ae8', 5),
    rayo_feerico: (e) => R.beam(e.me, e.target, '#ff9ae8', 10),
    bruma_encantada: (e) => R.puff(e.target, '#f4d8ff'),
    reino_suenos: (e) => R.rise(e.target, SVG.star, '#f4d8ff', 6),
    reino_suenos_alto: (e) => R.rise(e.target, SVG.star, '#f4d8ff', 9),
    espinas_bosque: (e) => R.sprout(e.target, PSVG('thorn'), '#7a5a2a', 6),
    furia_bosque: (e) => A.PixelFx?.hit('vines', K()?.spriteRect(e.target)) || R.sprout(e.target, SVG.vine, '#2a7a1a', 6),
    bosque_despierto: (e) => A.PixelFx?.hit('vines', K()?.spriteRect(e.target)) || R.sprout(e.target, SVG.vine, '#2a7a1a', 4),
    veneno_cienaga: (e) => { R.drip(e.target, COL.poison, 9); R.puff(e.target, '#4a6a2a'); },
    moneda_aire: (e) => R.rise(e.target, PSVG('coin'), COL.gold, 4),
    garra_ignea: (e) => R.slash(e.target, COL.fire, 3),
    aliento_abrasador: (e) => R.rise(e.target, SVG.flame, COL.fire, 8),
    furia_dragon: (e) => R.boom(e.target, COL.fire),
    daga_sombra: (e) => R.slash(e.target, COL.shadow, 1),
    noche_cerrada: (e) => A.PixelFx?.hit('dark', K()?.spriteRect(e.target)) || R.puff(e.target, '#120a1c'),
    toque_penumbra: (e) => R.rune(e.target, COL.shadow),
    eclipse_arcano: (e) => R.rune(e.target, COL.shadow),
    eclipse_total: (e) => { R.puff(e.target, '#120a1c'); R.rune(e.target, COL.shadow); },
    flecha_plata: (e) => R.beam(e.me, e.target, '#e8f0ff', 6),
    rayo_luna: (e) => R.beam(e.me, e.target, COL.moon, 12),
    lluvia_lunar: (e) => R.meteor(e.target, SVG.star, COL.moon),
    luna_eterna: (e) => { R.moon(e.target); R.pillar(e.target, COL.moon); },
    sello_duelo: (e) => R.rune(e.target, '#ffe08a'),
    sello_multiple: (e) => R.rune(e.target, '#ffe08a'),
    estocada_sellada: (e) => { R.rune(e.target, '#ffe08a'); R.slash(e.target, '#ffe08a', 1); },
    circuito_arcano: (e) => A.PixelFx?.hit('shock', K()?.spriteRect(e.target)) || R.zapRing(e.target, '#7af0ff'),
    tormenta_conductora: (e) => A.PixelFx?.hit('shock', K()?.spriteRect(e.target)) || R.zapRing(e.target, COL.zap),
    bobina_tesla: (e) => A.PixelFx?.hit('shock', K()?.spriteRect(e.target)) || R.zapRing(e.target, '#7af0ff'),
    red_electrica: (e) => A.PixelFx?.hit('shock', K()?.spriteRect(e.target)) || R.zapRing(e.target, COL.zap),
    rayo_concentrado: (e) => R.beam(e.me, e.target, COL.zap, 14),
    gran_tormenta: (e) => R.meteor(e.target, SVG.star, COL.zap),
    nube_venenosa: (e) => A.PixelFx?.hit('poison', K()?.spriteRect(e.target)) || R.puff(e.target, '#6a9a2a'),
    misil_arcano: (e) => A.PixelFx?.hit('arcane', K()?.spriteRect(e.target)) || R.orbit(e.target, SVG.star, COL.arcane, 3),
    relampago: (e) => A.PixelFx?.hit('shock', K()?.spriteRect(e.target)) || R.zapRing(e.target, COL.zap),
    trueno: (e) => A.PixelFx?.hit('shock', K()?.spriteRect(e.target)) || R.zapRing(e.target, COL.zap),
    estatica: (e) => A.PixelFx?.hit('shock', K()?.spriteRect(e.target)) || R.zapRing(e.target, '#c8f0ff'),
    congelar: (e) => A.PixelFx?.hit('ice', K()?.spriteRect(e.target)) || R.shield(e.target, COL.ice, 'ice'),
    tormenta_vacio: (e) => A.PixelFx?.hit('dark', K()?.spriteRect(e.target)) || R.orbit(e.target, SVG.star, '#5a2aa0', 6),
    llamas_infierno: (e) => A.PixelFx?.hit('fire', K()?.spriteRect(e.target)) || R.rise(e.target, SVG.flame, '#ff3a1a', 10),
    ventisca_eterna: (e) => A.PixelFx?.hit('ice', K()?.spriteRect(e.target)) || R.rise(e.target, SVG.flake, COL.ice, 10),
    ventisca: (e) => A.PixelFx?.hit('ice', K()?.spriteRect(e.target)) || R.rise(e.target, SVG.flake, COL.ice, 8),
    ola_de_fuego: (e) => R.wave([e.target], COL.fire),
    quemar: (e) => A.PixelFx?.hit('fire', K()?.spriteRect(e.target)) || R.rise(e.target, SVG.flame, COL.fire, 6),
  };

  // ============================================================
  // Habilidades de criaturas y mascotas (las activas que no tenían dibujo y las pasivas)
  // e = { me (quien la usa), target, foes, friends, res }
  // ============================================================
  const SKILL = {
    // Habilidades adicionales de especies y mascotas.
    chupasangre:e=>R.drain(e.target,e.me,COL.blood),
    roer:e=>R.fangs(e.target,COL.acid),
    capullo:e=>A.PixelFx?.hit('web',K()?.spriteRect(e.target)) || R.sprout(e.target,SVG.vine,COL.wind,4),
    siete_vidas:e=>R.rise(e.me,SVG.cross,COL.nature,9),
    finta:e=>R.ghost(e.me,2,28),
    constriccion:e=>R.sprout(e.target,SVG.tentacle,COL.nature,4),
    vista_aguda:e=>R.reticle(e.target,COL.gold),
    peste:e=>R.puff(e.target,COL.poison),
    acorralar:e=>R.reticle(e.target,COL.rage),
    revolcon:e=>R.gust(null,[e.me],COL.stone),
    absorber:e=>R.drain(e.target,e.me,COL.nature),
    esconderse:e=>R.ghost(e.me,2,22),
    alzar_vuelo:e=>R.gust(e.me,[e.target],COL.wind),
    aguijon_hondo:e=>R.drip(e.target,COL.poison,9),
    tenaza:e=>R.fangs(e.target,COL.blood),
    abrazo_oso:e=>R.slash(e.target,COL.stone,2),
    cola_suelta:e=>R.shards(e.me,COL.nature),
    frenesi:e=>R.slash(e.target,COL.rage,3),
    puas:e=>R.sprout(e.target,PSVG('thorn'),COL.stone,5),
    astas_estelares:e=>R.rise(e.target,SVG.star,COL.moon,8),
    rey_selva:e=>{R.crown(e.me);R.roar(e.me,COL.gold);},
    garra_real:e=>R.slash(e.target,COL.gold,3),
    zorro_humo:e=>R.puff(e.me,'#7ad0ff'),
    cuerno_luz:e=>R.pillar(e.target,COL.holy),
    acecho_bruma:e=>R.puff(e.target,COL.shadow),
    mordisquitos:e=>R.fangs(e.target,COL.blood),
    garra_hoz:e=>R.slash(e.target,COL.metal,1,true),
    vuelo_rasante:e=>R.gust(e.me,[e.target],COL.wind),
    tres_cuernos:e=>R.charge(e.me,e.target,PSVG('horns')),
    robar:e=>R.orbit(e.me,PSVG('coin'),COL.gold,4),
    // golpes
    mordida: (e) => R.drip(e.target, COL.blood, 7),
    zarpazo: (e) => R.drip(e.target, COL.blood, 8),
    infectar: (e) => { R.drip(e.target, COL.poison, 6); R.puff(e.target, '#8aa040'); },
    colmillos_veneno: (e) => R.drip(e.target, COL.poison, 9),
    picadura: (e) => R.drip(e.target, COL.poison, 7),
    hoja_envenenada: (e) => R.drip(e.target, COL.poison, 8),
    picotazo: (e) => R.reticle(e.target, '#ffe08a'),
    picada: (e) => R.gust(e.me, [e.target], COL.wind),
    embestida: (e) => R.charge(e.me, e.target, PSVG('horns')),
    derribo: (e) => R.charge(e.me, e.target, null),
    aturdir: (e) => R.rise(e.target, SVG.star, '#ffe08a', 6),
    cabezazo: (e) => R.rise(e.target, SVG.star, '#ffe08a', 6),
    agarre: (e) => R.sprout(e.target, SVG.tentacle, '#a87050', 3),
    acido: (e) => R.drip(e.target, COL.acid, 10),
    drenar: (e) => R.drain(e.target, e.me, '#a050ff'),
    beber_sangre: (e) => R.drain(e.target, e.me, COL.blood),
    disparo: (e) => R.reticle(e.target, '#ff5040'),
    paralizar: (e) => { R.drip(e.target, '#e0f040', 5); R.zapRing(e.target, '#e0f040'); },
    herida_maldita: (e) => { R.slash(e.target, COL.shadow, 2); R.rune(e.target, COL.shadow); },
    romper_guardia: (e) => R.shards(e.target, '#d8d8d8'),
    tragar: (e) => R.puff(e.target, '#4a2a3a'),
    lengua: (e) => R.beam(e.me, e.target, '#ff8fb0', 8),
    doble: (e) => R.ghost(e.me, 1, 26),
    barrido: (e) => e.foes.forEach((k) => R.slash(k, '#e8dcc0', 1, true)),
    // v3.236.0: los barridos sin cola
    tajo_circular: (e) => e.foes.forEach((k) => R.slash(k, '#e8dcc0', 1, true)),
    latigo_llamas: (e) => e.foes.forEach((k) => R.slash(k, '#ff7a2a', 1, true)),
    barrido_pinzas: (e) => e.foes.forEach((k) => R.slash(k, '#d8a070', 1, true)),
    giro_torreta: (e) => e.foes.forEach((k) => R.slash(k, '#c8d0d8', 1, true)),
    tres_cabezas: (e) => R.drip(e.target || e.foes[0], COL.blood, 6),
    siete_cabezas: (e) => R.drip(e.target || e.foes[0], COL.blood, 6), // v3.254.0: la Hidra jefe
    ocho_tentaculos: (e) => e.foes.forEach((k) => R.sprout(k, SVG.tentacle, '#8a3a6a', 3)),
    // alientos y temblores (desde quien la usa a los de enfrente)
    aliento_fuego: (e) => R.stream(e.me, e.foes, SVG.flame, COL.fire, 14),
    aliento_hielo: (e) => R.stream(e.me, e.foes, SVG.flake, COL.ice, 14),
    ventisca: (e) => { R.stream(e.me, e.foes, SVG.flake, COL.ice, 10); R.gust(e.me, e.foes, COL.ice); },
    fuego_infernal: (e) => R.stream(e.me, e.foes, SVG.flame, '#ff3a1a', 16),
    cataclismo: (e) => { R.stream(e.me, e.foes, SVG.flame, '#ff3a1a', 10); e.foes.forEach((k) => R.meteor(k, SVG.flame, '#ff3a1a', true)); },
    aliento_atomico: (e) => { R.stream(e.me, e.foes, SVG.star, '#6af4ff', 14); e.foes.forEach((k) => R.zapRing(k, '#6af4ff')); }, // v3.81
    caida_cielo: (e) => e.foes.forEach((k) => R.meteor(k, SVG.flame, COL.fire, true)),
    aliento_sueno: (e) => R.stream(e.me, e.foes, SVG.star, '#f4d8ff', 12),
    pisoton: (e) => R.quake(e.foes),
    terremoto: (e) => { R.quake(e.foes); K().later(260, () => R.quake(e.foes)); },
    ola: (e) => R.wave(e.foes, COL.water),
    rafaga: (e) => R.gust(e.me, e.foes, COL.wind),
    // hechizos de criaturas
    hechizo: (e) => R.rune(e.me, COL.arcane),
    rompecielos: (e) => e.foes.forEach((k) => R.meteor(k, SVG.star, COL.zap, true)),
    juicio: (e) => e.foes.forEach((k) => R.pillar(k, COL.holy)),
    rayo_desintegrador: (e) => e.foes.slice(0, 1).forEach((k) => R.beam(e.me, k, '#7dff8a', 16)),
    fuego_zorro: (e) => R.orbit(e.me, SVG.flame, '#7ad0ff', 5),
    gracia_sol: (e) => { R.pillar(e.me, COL.holy); e.foes.forEach((k) => R.rise(k, SVG.star, COL.holy, 4)); },
    // apoyo
    curarse: (e) => R.rise(e.me, SVG.cross, '#7dff8a', 8),
    merienda: (e) => { R.sprout(e.me, SVG.bamboo, '#7ac04a', 3); R.rise(e.me, SVG.leaf, '#9fe07a', 6); },
    curar_aliados: (e) => e.friends.forEach((k) => R.pillar(k, '#b8ffb8')),
    guardia: (e) => A.PixelFx?.hit('guard', K()?.spriteRect(e.me)) || R.shield(e.me, COL.metal, 'light'),
    aullido: (e) => { R.moon(e.me); R.roar(e.me, COL.moon); },
    grito: (e) => R.roar(e.me, COL.rage, true),
    vigor: (e) => R.rise(e.me, SVG.cross, '#ffb050', 8),
    bendicion_vida: (e) => e.friends.forEach((k) => R.pillar(k, '#b8ffb8')),
    invocar: (e) => R.rune(e.me, COL.arcane),
    invocar_dos: (e) => R.rune(e.me, COL.arcane),
    invocar_tres: (e) => R.rune(e.me, COL.arcane),
    llamar_crias: (e) => R.puff(e.me, '#c8b89a'),
    llamar_manada: (e) => { R.moon(e.me); R.roar(e.me, COL.moon); },
    // pasivas (cuando actúan)
    caparazon: (e) => R.shield(e.me, '#8aa060', 'stone'),
    gelatinoso: (e) => R.shield(e.me, '#7ad06a', 'jelly'),
    escurridizo: (e) => R.ghost(e.me, 2, 30),
    etereo: (e) => R.ghost(e.me, 2, 18, '#bfe8ff'),
    ilusion: (e) => { R.ghost(e.me, 3, 34); R.puff(e.me, '#d8c8ff'); },
    colas_zorro: (e) => R.ghost(e.me, 3, 30, '#ffb070'),
    escudo_fe: (e) => R.shield(e.me, COL.holy, 'light'),
    campo_fuerza: (e) => R.shield(e.me, '#7af0ff', 'hex'),
    escudo_tormenta: (e) => { R.shield(e.me, COL.zap, 'light'); R.zapRing(e.me, COL.zap); },
    escudo_oro: (e) => { R.shield(e.me, COL.gold, 'light'); R.orbit(e.me, PSVG('coin'), COL.gold, 6); },
    escudo_fe_roto: (e) => R.shards(e.me, COL.holy),
    campo_fuerza_roto: (e) => R.shards(e.me, '#7af0ff'),
    escudo_tormenta_roto: (e) => R.shards(e.me, COL.zap),
    escudo_oro_roto: (e) => { R.shards(e.me, COL.gold); R.drain(e.me, e.me, COL.gold, PSVG('coin')); },
    placas_adamantita: (e) => R.shield(e.me, '#5a5048', 'stone'),
    piel_gruesa: (e) => R.shield(e.me, '#a08060', 'stone'),
    regeneracion: (e) => R.rise(e.me, SVG.cross, '#7dff8a', 6),
    regeneracion_divina: (e) => { R.pillar(e.me, COL.holy); R.rise(e.me, SVG.cross, '#fff08a', 6); },
    sed_sangre: (e) => R.rise(e.me, SVG.drop, COL.blood, 7),
    pacto_sangre: (e) => R.drip(e.me, COL.blood, 8),
    espinas: (e) => R.sprout(e.me, PSVG('thorn'), '#7a5a2a', 6),
    renacer: (e) => { R.pillar(e.me, COL.fire); R.rise(e.me, PSVG('feather'), '#ff9a3a', 10); },
    aguante: (e) => R.shield(e.me, '#ffb050', 'light'),
    emboscada: (e) => R.puff(e.me, '#2a3a2a'),
    sumergirse: (e) => R.splash(e.me),
    estallido: (e) => R.boom(e.me, COL.fire),
    dividirse: (e) => R.ghost(e.me, 2, 44),
    enfurecer: (e) => R.roar(e.me, COL.rage, true),
    furia: (e) => R.rise(e.me, PSVG('claw'), COL.rage, 5),
    no_muerto: (e) => R.puff(e.me, '#5a6a5a'),
    constructo: (e) => R.shield(e.me, COL.metal, 'hex'),
    esencia: (e) => R.orbit(e.me, SVG.star, '#9fdcff', 4),
    pureza: (e) => R.pillar(e.me, '#fff8e0'),
    cuerpo_fuego: (e) => R.rise(e.me, SVG.flame, COL.fire, 6),
    ignifugo: (e) => R.shield(e.me, COL.fire, 'light'),
    cuerpo_hielo: (e) => R.rise(e.me, SVG.flake, COL.ice, 6),
    venenoso: (e) => R.drip(e.me, COL.poison, 6),
    abismal: (e) => R.sprout(e.me, SVG.tentacle, '#2a1a4a', 4),
    mente_arcana: (e) => R.orbit(e.me, SVG.star, COL.arcane, 4),
    valiente: (e) => R.shield(e.me, '#ffd04a', 'light'),
    lider: (e) => R.crown(e.me),
    manada: (e) => R.roar(e.me, COL.moon),
    gigante: (e) => R.quake([e.me]),
    lobo_mar: (e) => R.splash(e.me),
    vuelo: (e) => R.gust(null, [e.me], COL.wind),
  };
  // estas ya tienen dibujo propio en habilidades-fx.js (A.SkillFx): no se repiten
  const HAS_OWN = ['ceniza_ardiente','bramido_triple','remedo','escamas_brillo','polvo_sueno', 'bostezo', 'calambre', 'chillido', 'telarana', 'encantar', 'mirada', 'miedo', 'rugido', 'telepatia', 'maldicion', 'maldicion_sangre', 'vision_abismo', 'antimagia', 'oscuridad', 'nube_tinta', 'tierra_ojos', 'destello', 'abduccion'];
  // golpes: se dibujan cuando el golpe entra (en la tarjeta que lo recibe)
  const ON_HIT = new Set(['mordida', 'zarpazo', 'infectar', 'colmillos_veneno', 'picadura', 'hoja_envenenada', 'picotazo', 'picada', 'embestida', 'derribo', 'aturdir', 'cabezazo', 'agarre', 'acido', 'drenar', 'beber_sangre', 'disparo', 'paralizar', 'herida_maldita', 'romper_guardia', 'lengua', 'tres_cabezas', 'siete_cabezas', 'tragar']);

  for(const [id,skill] of Object.entries(A.Skills?.LIB||{})){
    if(skill.act==='strike'||skill.act==='multi') ON_HIT.add(id);
  }
  const isHero = (k) => k === 'player' || String(k || '').startsWith('hero:');

  /** Qué habilidad de criatura actúa en esta frase: { id, me, target } o null. */
  function creatureSkill(entry) {
    const fx = entry.fx || {};
    if (entry.dodgeSkill) return { id: entry.dodgeSkill, me: fx.target };
    if (entry.softened) return { id: entry.softened, me: fx.target };
    if (fx.skill) {
      // las de los héroes no (las pasivas de raza van por pasivas-fx.js)
      const on = fx.skillOn || fx.actor || fx.target;
      if (isHero(on) && !fx.skillOn) return null;
      return { id: fx.skill, me: on, target: fx.target && fx.target !== on ? fx.target : null };
    }
    if (entry.sign?.skill && !entry.skill && fx.actor && !isHero(fx.actor) &&
        ['attack','heal','buff','cast'].includes(fx.kind)) {
      return {id:entry.sign.skill, me:fx.actor, target:fx.target};
    }
    if (entry.skill && fx.actor && !isHero(fx.actor)) return { id: entry.skill, me: fx.actor, target: fx.target };
    return null;
  }

  function once(key, gap, t) {
    if ((last.get(key) || -1e9) > t - gap) return false;
    last.set(key, t);
    return true;
  }

  function run(fn, e, delay) {
    const k = K();
    if (!k || !fn) return;
    k.later(Math.max(0, delay), () => {
      try {
        e.foes = e.foes || foesOf(e.me);
        e.friends = e.friends || friendsOf(e.me);
        if (!e.target && e.foes.length) e.target = e.foes[0];
        // v3.227.0: lo que se dibuja sobre una tarjeta la sigue si se corre
        // (antes, si un jefe llamaba ayuda justo al pegarle, el escudo quedaba en el lugar viejo)
        const made = [];
        const spawn0 = k.spawn;
        k.spawn = function () { const el = spawn0.apply(this, arguments); if (el) made.push(el); return el; };
        try { fn(e); } finally { k.spawn = spawn0; }
        if (made.length && !travels(fn)) follow(made, e.anchor || e.me);
      } catch (err) { console.error(err); }
    });
  }

  /** Corre los dibujos con la tarjeta mientras duran (si un aliado aparece y las tarjetas se acomodan). */
  function follow(els, key) {
    const k = K();
    const p0 = key && C(key);
    if (!p0 || typeof requestAnimationFrame !== 'function') return;
    const t0 = performance.now();
    const base = new Map(els.map((el) => [el, [parseFloat(el.style.left) || 0, parseFloat(el.style.top) || 0]]));
    const step = () => {
      const live = els.filter((el) => el.isConnected);
      if (!live.length || performance.now() - t0 > 2500) return;
      const p = C(key);
      if (p) {
        const dx = Math.round(p.x - p0.x); const dy = Math.round(p.y - p0.y);
        for (const el of live) {
          const [x, y] = base.get(el);
          const l = `${x + dx}px`; const tp = `${y + dy}px`;
          if (el.style.left !== l) el.style.left = l;
          if (el.style.top !== tp) el.style.top = tp;
        }
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /**
   * Llamado por A.CombatFx.play para cada frase. delay = cuándo cae (ms desde ahora).
   * me = la tarjeta del héroe dueño de la frase.
   */
  function play(entry, delay, me) {
    if (!entry || !entry.fx || !K()) return;
    const fx = entry.fx;
    const t = performance.now() + Math.max(0, delay);
    const res = entry.result;
    const landed = !res || res === 'hit' || res === 'crit';

    // 1) técnicas y disciplinas de los guerreros
    if (fx.tech && TECH[fx.tech]) {
      const who = fx.actor || fx.target || me;
      if (once(`t:${fx.tech}|${who}`, 900, t)) {
        run(TECH[fx.tech], { me: who, target: fx.target && fx.target !== who ? fx.target : null }, delay);
      }
      return;
    }
    // 2) hechizos: al lanzarlo (una vez) y en cada blanco al pegar
    const sid = entry.spellId || (entry.sign && entry.sign.spell) || fx.spell || null;
    if (sid) {
      const who = fx.actor || me;
      // Ignorar avisos de maná, golpes encadenados y curas secundarias de un mismo lanzamiento.
      const launch = !fx.chain && !fx.orbital && (fx.kind === 'spell' || (!fx.passive && !entry.passive)) &&
        (fx.kind === 'spell' || fx.kind === 'cast' || fx.kind === 'buff' ||
         (fx.kind === 'heal' && CAST[sid]) || (fx.kind === 'status' && entry.type === 'player'));
      if ((launch || (fx.kind === 'heal' && entry.type === 'player')) && CAST[sid] && once(`c:${sid}|${who}`, 1200, t)) {
        const tgt = fx.kind === 'heal' ? fx.target || who : fx.target && fx.target !== who ? fx.target : null;
        run(CAST[sid], { me: who, target: tgt }, delay);
      }
      if (HIT[sid] && fx.kind === 'spell' && !fx.orbital && fx.target && !fx.miss && landed && once(`h:${sid}|${fx.actor || me}|${fx.target}`, 500, t)) {
        run(HIT[sid], { me: fx.actor || me, target: fx.target }, delay);
      }
      return;
    }
    // 3) habilidades de criaturas y mascotas
    const sk = creatureSkill(entry);
    if (!sk || !SKILL[sk.id] || HAS_OWN.includes(sk.id)) return;
    if (ON_HIT.has(sk.id)) {
      if (fx.kind !== 'attack' || !landed || !fx.target) return;
      if (once(`s:${sk.id}|${fx.target}`, 500, t)) run(SKILL[sk.id], { me: sk.me, target: fx.target, anchor: fx.target }, delay);
      return;
    }
    if (once(`s:${sk.id}|${sk.me}`, 1100, t)) run(SKILL[sk.id], { me: sk.me, target: sk.target || null }, delay);
  }

  /** v3.73.0: dibuja con recorrido propio (rayo, columna, lo que cae o viaja): el viejo no tiene que viajar también. */
  const travels = (fn) => /R\.(beam|drain|meteor|pillar|stream|wave|gust|charge)\(/.test(String(fn));
  const ownSkill = (id) => !!(id && SKILL[id] && !HAS_OWN.includes(id) && !ON_HIT.has(id));

  /**
   * v3.73.0: qué partes del efecto viejo (genérico) no hay que dibujar porque esta frase ya tiene el suyo.
   * { bolt: lo que viaja, impact: el efecto del elemento en el blanco, beam: la luz de la cura, aura: el brillo de "Mejora" } o null.
   */
  function owns(entry) {
    if (!entry || !entry.fx) return null;
    const fx = entry.fx;
    if (fx.orbital) return null;
    const sg = entry.sign || {};
    const sid = entry.spellId || sg.spell || fx.spell || null;
    if (fx.kind === 'spell') {
      if (sid && HIT[sid]) return { bolt: !fx.miss && travels(HIT[sid]), impact: true };
      if (sg.tech && TECH[sg.tech]) return { bolt: true, impact: true };
      if (ownSkill(sg.skill)) return { bolt: true, impact: true };
      return null;
    }
    if (fx.kind === 'heal') {
      if ((sid && CAST[sid]) || ownSkill(sg.skill) || ownSkill(fx.skill) || (sg.skill && ON_HIT.has(sg.skill) && SKILL[sg.skill])) return { beam: true };
      return null;
    }
    if (fx.kind === 'buff') {
      if ((fx.tech && TECH[fx.tech]) || (sid && CAST[sid])) return { aura: true };
      return null;
    }
    return null;
  }

  function reset() { last.clear(); }

  A.SignFx = { play, reset, owns, R, TECH, CAST, HIT, SKILL, HAS_OWN, _svg: SVG };
})(window.Aventurs = window.Aventurs || {});
