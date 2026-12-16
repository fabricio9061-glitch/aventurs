/* ============================================================
   Aventurs — Efectos de las pasivas de raza (v3.25.0)
   Cada pasiva tiene su propio dibujo cuando actúa en la pelea:
     humano      Determinación      un escudo de luz y "¡En pie!"
     elfo        Ojo certero        una mira que se cierra sobre el blanco
     mediano     Suerte             tréboles y una moneda que gira
     dracónido   Sangre de dragón   una llamarada que va a la criatura
     vampiro     Sed de sangre      gotas que vuelven a vos; murciélagos en el Frenesí
     enano       Piel de roca       placas de piedra que frenan el golpe
     orco        Instinto salvaje   zarpazos rojos y un aura de furia
     robot       Núcleo             el núcleo brilla y suelta un arco eléctrico
     goliat      Golpe de gigante   el suelo se raja bajo la criatura
     minotauro   Embestida          polvo, rayas y dos cuernos
     gnomo       Ingenio            engranajes que giran
     alienígena  Apoyo orbital      la nave nodriza va de criatura en criatura tirando su rayo
     infernal    Llama interior     fuego del infierno en el blanco
     ángel       Bendición divina   luz que baja y plumas
     hada        Polvo de hada      un chorro de polvo brillante (y "zzz")
     licántropo  Sangre lunar       una luna llena detrás y un aullido
     elfo oscuro Cazador de sombras humo oscuro que se enrosca
     dríade      Corteza espinosa   espinas que salen y pinchan

   Solo dibuja (no cambia reglas). La capa y los ayudantes son los de
   A.CombatFx (A.CombatFx.kit). Estilos en css/pasivas.css.
   ============================================================ */

(function (A) {
  'use strict';

  const K = () => (A.CombatFx && A.CombatFx.kit) || null;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const isHero = (k) => k === 'player' || String(k || '').startsWith('hero:');
  const isEnemy = (k) => String(k || '').startsWith('enemy');
  const last = new Map(); // "<id>|<tarjeta>" -> último efecto (para no repetir en golpes seguidos)

  // ---------- Dibujos (SVG chicos, se pintan con currentColor) ----------
  const SVG = {
    clover: '<svg viewBox="0 0 20 20"><g fill="currentColor"><circle cx="7" cy="7" r="4"/><circle cx="13" cy="7" r="4"/><circle cx="7" cy="13" r="4"/><circle cx="13" cy="13" r="4"/></g><path d="M10 10 L15 19" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>',
    reticle: '<svg viewBox="0 0 100 100"><g fill="none" stroke="currentColor" stroke-width="4"><circle cx="50" cy="50" r="34"/><circle cx="50" cy="50" r="6"/><path d="M50 4 V24 M50 76 V96 M4 50 H24 M76 50 H96"/></g></svg>',
    gear: '<svg viewBox="0 0 40 40"><path fill="currentColor" d="M17 2h6l1 5 4 2 4-3 4 4-3 4 2 4 5 1v6l-5 1-2 4 3 4-4 4-4-3-4 2-1 5h-6l-1-5-4-2-4 3-4-4 3-4-2-4-5-1v-6l5-1 2-4-3-4 4-4 4 3 4-2z"/><circle cx="20" cy="20" r="6" fill="#1a1426"/></svg>',
    horns: '<svg viewBox="0 0 80 40"><g fill="currentColor"><path d="M30 34 C14 34 4 22 2 4 C12 18 22 22 34 24 Z"/><path d="M50 34 C66 34 76 22 78 4 C68 18 58 22 46 24 Z"/></g></svg>',
    claw: '<svg viewBox="0 0 60 80"><g fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"><path d="M10 6 L22 74"/><path d="M28 2 L34 76"/><path d="M46 6 L44 74"/></g></svg>',
    bat: '<svg viewBox="0 0 40 20"><path fill="currentColor" d="M20 6 l3 -4 1 4 c4 -4 10 -5 16 -2 c-4 2 -6 6 -6 10 c-3 -3 -6 -3 -8 0 c-2 -2 -4 -2 -6 0 c-2 -3 -5 -3 -8 0 c0 -4 -2 -8 -6 -10 c6 -3 12 -2 16 2 l1 -4 z"/></svg>',
    ship: '', // v3.28.2: pixel art (shipSvg más abajo)
    moon: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#f3efd8"/><g fill="#d9d2b0"><circle cx="34" cy="38" r="9"/><circle cx="62" cy="62" r="12"/><circle cx="66" cy="30" r="5"/><circle cx="36" cy="70" r="5"/></g></svg>',
    feather: '<svg viewBox="0 0 20 40"><path fill="currentColor" d="M10 0 C18 10 18 26 10 34 C2 26 2 10 10 0 Z"/><path d="M10 4 V40" stroke="#c8a84a" stroke-width="1.4"/></svg>',
    thorn: '<svg viewBox="0 0 20 60"><path fill="currentColor" d="M10 0 L18 60 H2 Z"/></svg>',
    shield: '<svg viewBox="0 0 80 96"><path d="M40 4 L74 16 V44 C74 68 58 84 40 92 C22 84 6 68 6 44 V16 Z" fill="currentColor" fill-opacity=".22" stroke="currentColor" stroke-width="5"/><path d="M40 26 C48 18 60 26 52 38 L40 50 L28 38 C20 26 32 18 40 26 Z" fill="currentColor"/></svg>',
    rock: '<svg viewBox="0 0 40 40"><path fill="currentColor" d="M6 14 L18 4 L34 8 L38 24 L28 36 L10 34 L2 24 Z"/><path d="M14 12 L22 20 L30 16 M18 26 L22 20" stroke="#4a4038" stroke-width="2" fill="none"/></svg>',
    coin: '<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="13" fill="#f2c14e" stroke="#a87a1a" stroke-width="2.5"/><path d="M15 8 V22 M11 11 H18 M11 19 H18" stroke="#a87a1a" stroke-width="2.5" fill="none"/></svg>',
    crack: '<svg viewBox="0 0 160 40" preserveAspectRatio="none"><path d="M80 2 L70 14 L54 18 L40 30 L18 34 M70 14 L74 26 L64 38 M80 2 L92 16 L108 18 L120 30 L144 32 M92 16 L90 30 L100 38" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };

  // v3.28.2: la nave nodriza en pixel art (cada letra es un píxel; '.' = vacío)
  // la mitad izquierda; la derecha es su espejo (con sombra en vez de brillo)
  const SHIP_HALF = [
    '..............oooooo',
    '............ooDDhhhD',
    '...........oDDhhhDkk',
    '..........oDDhhDDDek',
    '..........oDDDDDDDkk',
    '......oooooorrrrrrrr',
    '...ooogggggggggggggg',
    '..ogghhggggggggggggg',
    '.ogghggggggggggggggg',
    'osmmmmmmmmmmmmmmmmmm',
    'osYyssYyssYyssYyssYy',
    '.ossssssssssssssssss',
    '..oooossssssssssssss',
    '.....ooooooaaaaoooaa',
    '...........oaao..oaa',
  ];
  const SHIP_PX = SHIP_HALF.map((row, y) => row + row.split('').reverse().map((ch, x) => {
    if (ch === 'h') return y <= 4 ? 'd' : 'm';
    if (ch === 'g' && x >= 14 && y >= 6 && y <= 8) return 'm'; // el borde derecho, en sombra
    return ch;
  }).join(''));
  const SHIP_PAL = {
    o: '#1a1c2c', D: '#5fd0f0', d: '#2a8ab8', h: '#e6fbff', r: '#6a7490',
    g: '#b8c4dc', m: '#8090b0', s: '#4a5470', Y: '#fff6b0', y: '#ffc83a', a: '#7fe0ff',
    k: '#7ad04a', e: '#101010',
  };
  /** Dibuja una grilla de letras como SVG de cuadraditos (se ve nítido a cualquier tamaño). */
  function pixelSvg(rows, pal) {
    const w = rows[0].length;
    const h = rows.length;
    let out = '';
    rows.forEach((row, y) => {
      let x = 0;
      while (x < row.length) {
        const ch = row[x];
        let n = 1;
        while (x + n < row.length && row[x + n] === ch) n++;
        if (ch !== '.' && pal[ch]) out += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${pal[ch]}"${ch === 'Y' ? ` class="pv-lt" style="animation-delay:${(x % 6) * 120}ms"` : ''}/>`;
        x += n;
      }
    });
    return `<svg viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${out}</svg>`;
  }
  SVG.ship = pixelSvg(SHIP_PX, SHIP_PAL);

  // ---------- Piezas ----------
  function at(key) { const k = K(); return k ? k.centerOf(key) : null; }
  function put(cls, x, y, html, ttl, vars) {
    const k = K();
    if (!k) return null;
    const el = k.spawn(`pv ${cls}`, x, y, html, ttl);
    if (el && vars) for (const n of Object.keys(vars)) el.style.setProperty(`--${n}`, vars[n]);
    return el;
  }
  /** Aura que late alrededor de la tarjeta (color propio de cada pasiva). */
  function aura(key, color, ttl = 900) {
    const c = at(key);
    if (!c) return;
    if (A.BattleArt?.effect('rune',c,color,ttl)) return;
    put('pv-aura', c.x, c.y, null, ttl, { c: color, w: `${Math.max(70, c.r.width * 1.25)}px`, h: `${Math.max(80, c.r.height * 1.15)}px` });
  }
  /** Un dibujo grande que aparece sobre la tarjeta y se va. */
  function glyph(key, svg, color, size, ttl = 900, cls = '') {
    const c = at(key);
    if (!c) return null;
    const type = {'is-lock':'reticle','is-rockshell':'ward','is-wings':'wings','is-charge':'horns','is-pop':'ward','is-claw':'slash'}[cls];
    if (type === 'reticle' && A.BattleArt) return A.BattleArt.effect(type,c,color,ttl);
    if (type && A.BattleArt?.effect(type,c,color,ttl)) return;
    return put(`pv-glyph ${cls}`, c.x, c.y, svg, ttl, { c: color, s: `${size || Math.max(60, c.r.width)}px` });
  }
  /** Partículas que salen (dir 1) o suben (dir 0) desde la tarjeta. */
  function particles(key, svg, color, n, opts = {}) {
    const c = at(key);
    if (!c) return;
    const shape = Object.keys(SVG).find(id=>SVG[id]===svg) ||
      ({'is-drop':'drop','is-ember':'flame'}[opts.cls] || 'star');
    if (A.BattleArt?.effect(shape==='bat'?'orbit':shape==='rock'?'shards':'rise',c,color,opts.ttl||800,shape,n)) return;
    const { r } = c;
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + rnd(-0.3, 0.3);
      const dist = rnd(opts.min || 30, opts.max || 60);
      const x = opts.from === 'bottom' ? r.left + r.width * rnd(0.15, 0.85) : c.x;
      const y = opts.from === 'bottom' ? r.bottom - rnd(4, 18) : c.y;
      const dx = opts.rise ? rnd(-14, 14) : Math.cos(ang) * dist;
      const dy = opts.rise ? -rnd(opts.min || 40, opts.max || 80) : Math.sin(ang) * dist + (opts.fall ? 30 : 0);
      const el = put(`pv-part ${opts.cls || ''}`, x, y, svg, opts.ttl || 1000, { c: color, s: `${opts.size || 14}px`, dx: `${dx}px`, dy: `${dy}px`, rot: `${Math.round(rnd(-200, 200))}deg` });
      if (el) el.style.animationDelay = `${Math.round(rnd(0, opts.spread || 200))}ms`;
    }
  }
  /** Un chorro que va de una tarjeta a otra (polvo, fuego, humo). */
  function stream(fromKey, toKey, cls, color, n = 7, ttl = 700, size = [7, 13]) {
    const a = at(fromKey);
    const b = at(toKey);
    if (!a || !b) return;
    const tint = {'is-blood':'blood', 'is-fire':'fire', 'is-dust':'fairy'}[cls];
    if (tint && A.BattleArt?.animate(cls === 'is-blood' ? 'drain' : 'bolt', a, b, tint, ttl)) return;
    for (let i = 0; i < n; i++) {
      const el = put(`pv-stream ${cls}`, a.x, a.y - a.r.height * 0.05, null, ttl + 200, { c: color, dx: `${b.x - a.x + rnd(-12, 12)}px`, dy: `${b.y - a.y + rnd(-12, 12)}px`, s: `${Math.round(rnd(size[0], size[1]))}px` });
      if (el) el.style.animationDelay = `${i * 45}ms`;
    }
  }
  function label(key, text, color, dy = -40) {
    const c = at(key);
    if (!c) return;
    put('pv-label', c.x, c.r.top + dy * 0.2, `<span>${text}</span>`, 1300, { c: color });
  }
  /** Arco eléctrico de una tarjeta a otra (zigzag). */
  function arc(fromKey, toKey, color) {
    const a = at(fromKey);
    const b = at(toKey);
    if (!a || !b) return;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.max(20, Math.hypot(dx, dy));
    const pts = [];
    for (let i = 0; i <= 8; i++) pts.push(`${(i / 8) * 100},${i === 0 || i === 8 ? 10 : 10 + rnd(-9, 9)}`);
    put('pv-arc', a.x, a.y, `<svg viewBox="0 0 100 20" preserveAspectRatio="none"><polyline points="${pts.join(' ')}"/></svg>`, 520, { c: color, len: `${len}px`, rot: `${Math.atan2(dy, dx)}rad` });
  }

  // La nave va bien arriba de la arena (en el celular, sin tapar a las criaturas)
  function shipW(ar) { return Math.max(110, Math.min(230, ar.width * 0.3)); }
  function shipY(ar) { return ar.top + Math.min(70, shipW(ar) * 0.375 * 0.7 + 4); }

  // ---------- La nave nodriza (una sola, que se mueve de criatura en criatura) ----------
  const SHIP_MOVE = 420; // lo que tarda en ir de una criatura a la otra
  let ship = null;       // { el, leave }
  function shipH(ar) { return shipW(ar) * 0.375; }
  function placeShip(x, y) { if (ship && ship.el) { ship.el.style.left = `${Math.round(x)}px`; ship.el.style.top = `${Math.round(y)}px`; } }
  function shipArrive(x, ar) {
    const k = K();
    if (!k) return null;
    if (ship && ship.el && ship.el.isConnected) { clearTimeout(ship.leave); ship.el.classList.remove('is-leaving'); return ship; }
    const el = k.spawn('pv pv-ship2', x, shipY(ar), null, 12000);
    if (!el) return null;
    if (!A.BattleArt?.mountShip(el)) el.innerHTML = SVG.ship;
    el.style.setProperty('--w', `${shipW(ar)}px`);
    el.style.setProperty('--move', `${SHIP_MOVE}ms`);
    ship = { el, leave: null };
    shipLeaveLater(1800); // si no dispara a nadie, igual se va
    return ship;
  }
  function shipLeaveLater(ms) {
    if (!ship) return;
    clearTimeout(ship.leave);
    const s = ship;
    s.leave = setTimeout(() => {
      if (!s.el || !s.el.isConnected) return;
      s.el.classList.add('is-leaving');
      setTimeout(() => s.el.remove(), 700);
      if (ship === s) ship = null;
    }, ms);
  }
  /** Va encima de esta criatura y le tira el rayo (el rayo pega SHIP_MOVE después de llamarla). */
  function shipVisit(key, ar) {
    const c = at(key);
    if (!c) return;
    const sh = shipH(ar);
    const y = Math.max(ar.top + sh * 0.55, c.r.top - sh * 0.65);
    const half = shipW(ar) / 2;
    const x = Math.max(ar.left + half, Math.min(ar.left + ar.width - half, c.x));
    if (!ship || !ship.el || !ship.el.isConnected) shipArrive(x, ar);
    placeShip(x, y);
    clearTimeout(ship && ship.leave);
    K().later(SHIP_MOVE, () => {
      const target = at(key) || c;
      const top = y + sh * 0.375;
      if (!A.BattleArt?.animate('orbital', {x, y:top}, target, 'plasma', 430)) {
        put('pv-beam', target.x, top, null, 650, { h: `${Math.max(30, target.y - top)}px`, w: `${Math.max(24, target.r.width * 0.42)}px` });
        put('pv-beam-hit', target.x, target.y, null, 650, { s: `${Math.max(50, target.r.width * 0.9)}px` });
      }
      shipLeaveLater(750);
    });
  }

  // ---------- Cada pasiva ----------
  const FX = {
    // Humano: Determinación (el golpe que te volteaba te deja en pie)
    determinacion(ev) {
      const h = ev.heroKey;
      glyph(h, SVG.shield, '#ffd76a', null, 1100, 'is-pop');
      aura(h, '#ffd76a', 1100);
      particles(h, null, '#fff1b0', 10, { cls: 'is-dot', rise: true, from: 'bottom', min: 50, max: 100 });
      label(h, '¡En pie!', '#ffd76a');
    },
    // Elfo: Ojo certero (crítico con 19)
    ojo_certero(ev) {
      if (!ev.target) return;
      glyph(ev.target, SVG.reticle, '#9fe870', null, 700, 'is-lock');
    },
    // Mediano: Suerte (el golpe que te iba a pegar falla)
    suerte(ev) {
      const h = ev.heroKey;
      aura(h, '#5fcf5a', 800);
      particles(h, SVG.clover, '#5fcf5a', 8, { min: 60, max: 100, size: 24, spread: 120 });
      label(h, '¡Suerte!', '#8ff07a');
      const c = at(h);
      if (c && !A.BattleArt?.effect('orbit',c,'holy',850,'coin',3)) put('pv-coin', c.x, c.r.top + c.r.height * 0.15, SVG.coin, 900);
    },
    // Dracónido: Sangre de dragón (prende fuego)
    sangre_dragon(ev) {
      if (!ev.target) return;
      stream(ev.heroKey, ev.target, 'is-fire', '#ff8a2a', 10, 600, [14, 24]);
      aura(ev.heroKey, '#ff6a2a', 700);
    },
    // Vampiro: Sed de sangre (robo de vida) y el Frenesí
    colmillos(ev) {
      const h = ev.heroKey;
      if (ev.kind === 'attack') { aura(h, '#d0242c', 600); return; } // golpe en Frenesí
      if (ev.kind === 'passive') { // empieza el Frenesí
        aura(h, '#d0242c', 1200);
        particles(h, SVG.bat, 'blood', 7, { min: 70, max: 120, size: 38, ttl: 1200, cls: 'is-bat', spread: 150 });
        label(h, '¡Frenesí!', '#ff4a5a');
        return;
      }
      const from = ev.lastTarget && at(ev.lastTarget) ? ev.lastTarget : null;
      if (from) stream(from, h, 'is-blood', '#d0242c', 8, 650, [10, 16]);
      else particles(h, null, '#d0242c', 7, { cls: 'is-drop', min: 30, max: 50 });
    },
    // Enano: Piel de roca (el golpe pega menos)
    piel_roca(ev) {
      const h = ev.heroKey;
      glyph(h, '<i></i><i></i><i></i><i></i><i></i><i></i>', '#b9a68a', null, 800, 'is-rockshell');
      particles(h, SVG.rock, '#8a7a66', 5, { min: 30, max: 54, size: 12, fall: true });
    },
    // Orco: Instinto salvaje (te hirieron y pegás más)
    furia(ev) {
      const h = ev.heroKey;
      if (ev.kind === 'attack') { if (ev.target) glyph(ev.target, SVG.claw, '#ff3a2a', null, 600, 'is-claw'); return; }
      aura(h, '#e0402a', 900);
      particles(h, null, '#ff5a3a', 8, { cls: 'is-ember', rise: true, from: 'bottom', min: 50, max: 90 });
    },
    // Robot: Núcleo de sobrecarga (descarga)
    cuerpo_metal(ev) {
      if (ev.kind !== 'attack') return; // (el cartel de la descarga ya sale con el golpe)
      const h = ev.heroKey;
      const c = at(h);
      if (c && !A.BattleArt?.effect('zapRing',c,'plasma',600)) put('pv-core', c.x, c.y, null, 800, { s: `${Math.max(60, c.r.width * 0.7)}px` });
      if (ev.target && !A.BattleArt?.animate('beam', at(h), at(ev.target), 'shock', 520)) { arc(h, ev.target, '#7cd8ff'); arc(h, ev.target, '#e6fbff'); }
    },
    // Goliat: Golpe de gigante (crítico)
    golpe_gigante(ev) {
      if (!ev.target) return;
      const c = at(ev.target);
      if (!c) return;
      if (A.PixelFx?.hit('earth',c.r,true)) return;
      put('pv-crack', c.x, c.r.bottom - 4, SVG.crack, 1100, { c: '#3a2a1a', w: `${Math.max(120, c.r.width * 1.6)}px` });
      put('pv-quake', c.x, c.r.bottom - 6, null, 700, { w: `${Math.max(120, c.r.width * 1.8)}px` });
      particles(ev.target, SVG.rock, '#8a7a66', 6, { min: 30, max: 70, size: 12, fall: true });
    },
    // Minotauro: Embestida arrolladora
    embestida(ev) {
      if (ev.kind !== 'attack') return;
      const h = ev.heroKey;
      const c = at(h);
      if (!c) return;
      glyph(h, SVG.horns, '#e8dcc0', Math.max(70, c.r.width * 0.9), 700, 'is-charge');
      if (A.BattleArt?.effect("gust",c,"stone",540)) return;
      for (let i = 0; i < 5; i++) {
        const d = put('pv-dust', c.r.left + c.r.width * rnd(0.1, 0.6), c.r.bottom - rnd(2, 12), null, 800, { dx: `${-rnd(20, 50)}px`, s: `${Math.round(rnd(14, 24))}px` });
        if (d) d.style.animationDelay = `${i * 50}ms`;
      }
    },
    // Gnomo: Ingenio (hechizo más barato)
    ingenio(ev) {
      const h = ev.heroKey;
      const c = at(h);
      if (!c) return;
      if (A.BattleArt?.effect('gear',c,'holy',950)) return;
      put('pv-gear', c.x - c.r.width * 0.28, c.r.top + c.r.height * 0.25, SVG.gear, 1100, { c: '#e0b44a', s: '44px' });
      put('pv-gear is-rev', c.x + c.r.width * 0.26, c.r.top + c.r.height * 0.4, SVG.gear, 1100, { c: '#7cc6ff', s: '32px' });
      particles(h, null, '#7cc6ff', 6, { cls: 'is-dot', rise: true, from: 'bottom', min: 30, max: 60 });
    },
    // Alienígena: Apoyo orbital. v3.25.2: la nave llega después de tu hechizo, se pone encima de cada
    // criatura, le tira el rayo, pasa a la siguiente y al final se va.
    mente_expansiva(ev) {
      const k = K();
      const ar = k && k.arenaRect();
      if (!ar) return;
      if (ev.kind === 'spell') { shipVisit(ev.target, ar); return; }
      // el anuncio: la nave baja sobre vos (después va a cada criatura)
      const h = ev.heroKey;
      const c = at(h);
      if (c && !A.BattleArt?.effect('rune',c,'plasma',700)) put('pv-signal', c.x, c.r.top + c.r.height * 0.15, null, 900, { c: '#7fe0ff' });
      shipArrive(c ? c.x : ar.left + ar.width / 2, ar);
    },
    // Infernal: Llama interior (+daño a tus hechizos)
    llama_interior(ev) {
      if (!ev.target) return;
      const c = at(ev.target);
      if (!c) return;
      if (A.PixelFx?.hit('fire',c.r)) return;
      for (let i = 0; i < 9; i++) {
        const f = put('pv-hellfire', c.r.left + c.r.width * rnd(0.15, 0.85), c.r.bottom - rnd(4, 20), null, 900, { h: `${Math.round(rnd(34, 60))}px` });
        if (f) f.style.animationDelay = `${Math.round(rnd(0, 200))}ms`;
      }
    },
    // Ángel: Bendición divina (una luz protege al más herido) y cuando frena el golpe
    bendicion(ev) {
      const h = ev.heroKey;
      const c = at(h);
      if (!c) return;
      if (ev.kind === 'buff') {
        const k = K();
        const ar = k && k.arenaRect();
        const top = ar ? ar.top : 0;
        if (A.BattleArt?.effect('wings',c,'holy',930)) {
          particles(h,SVG.feather,'#fff6d8',6);
          return;
        }
        put('pv-holy', c.x, top, null, 1100, { h: `${Math.max(60, c.r.bottom - top)}px`, w: `${Math.max(50, c.r.width * 0.9)}px` });
        particles(h, SVG.feather, '#fff6d8', 6, { min: 20, max: 40, size: 12, fall: true, ttl: 1300, spread: 400, cls: 'is-feather' });
      } else {
        glyph(h, '<i></i><i></i>', '#ffe9a0', null, 800, 'is-wings');
      }
    },
    // Hada: Polvo de hada (duerme o marea)
    polvo_hada(ev) {
      if (!ev.target) return;
      stream(ev.heroKey, ev.target, 'is-dust', '#ff9ae8', 12, 700, [10, 16]);
      const c = at(ev.target);
      if (!c) return;
      particles(ev.target, null, '#ffd0f4', 12, { cls: 'is-dot', min: 24, max: 54, spread: 500 });
      if (ev.effect === 'stun' || ev.effect === 'sleep') {
        if (A.PixelFx?.hit('sleep',c.r)) return;
        for (let i = 0; i < 3; i++) {
          const z = put('pv-zzz', c.x + c.r.width * 0.18, c.r.top + c.r.height * 0.25, `<span>z</span>`, 1400, { s: `${18 + i * 7}px` });
          if (z) z.style.animationDelay = `${300 + i * 260}ms`;
        }
      }
    },
    // Licántropo: Sangre lunar (forma bestial)
    sangre_lobo(ev) {
      const h = ev.heroKey;
      const c = at(h);
      if (!c) return;
      if (ev.kind === 'heal') { aura(h, '#c8d0ff', 700); return; }
      if (ev.kind !== 'passive') return; // los golpes en forma bestial ya muestran su número
      const ms = Math.max(56, c.r.width * 0.6);
      if (A.BattleArt?.effect('moon',c,'lunar',1250)) {
        A.BattleArt.animate('roar',c,c,'lunar',850);
        label(h, 'Forma bestial', '#dfe4ff');
        return;
      }
      put('pv-moon', c.x + c.r.width * 0.35, c.r.top - ms * 0.15, SVG.moon, 1500, { s: `${ms}px` });
      aura(h, '#c8d0ff', 1000);
      label(h, 'Forma bestial', '#dfe4ff');
      for (let i = 0; i < 3; i++) {
        const w = put('pv-howl', c.x, c.r.top + c.r.height * 0.3, null, 900, { s: `${Math.max(60, c.r.width)}px` });
        if (w) w.style.animationDelay = `${200 + i * 160}ms`;
      }
    },
    // Elfo oscuro: Cazador de sombras (veneno y daño extra)
    cazador_sombras(ev) {
      if (!ev.target) return;
      const c = at(ev.target);
      if (!c) return;
      if (A.BattleArt?.effect('ghost',c,'dark',820)) return;
      for (let i = 0; i < 7; i++) {
        const s = put('pv-shadow', c.r.left + c.r.width * rnd(0.15, 0.85), c.r.top + c.r.height * rnd(0.35, 0.9), null, 1100, { s: `${Math.round(rnd(30, 52))}px`, dx: `${rnd(-20, 20)}px` });
        if (s) s.style.animationDelay = `${Math.round(rnd(0, 250))}ms`;
      }
    },
    // Dríade: Corteza espinosa (el que te pega se pincha)
    corteza_espinosa(ev) {
      const h = ev.heroKey;
      const c = at(h);
      if (c) {
        if (A.BattleArt?.effect('thorns',c,'leaf',730,'thorn',5)) {
          if (ev.target) A.BattleArt.trail('thorn',c,at(ev.target),'leaf',480);
          return;
        }
        for (let i = 0; i < 9; i++) {
          const ang = -Math.PI / 2 + (i - 4) * 0.36;
          put('pv-thorn', c.x + Math.cos(ang) * c.r.width * 0.32, c.y + c.r.height * 0.1 + Math.sin(ang) * c.r.height * 0.3, SVG.thorn, 800, { c: '#8a6a2a', rot: `${ang + Math.PI / 2}rad`, s: `${Math.round(rnd(26, 40))}px` });
        }
      }
      if (ev.target && isEnemy(ev.target)) particles(ev.target, SVG.thorn, '#8a6a2a', 6, { min: 24, max: 46, size: 16 });
    },
  };

  /** Qué pasiva de raza dibuja esta frase (o null). */
  function passiveOf(entry) {
    const fx = entry.fx || {};
    if (fx.orbital) return 'mente_expansiva';
    const id = fx.passive || entry.passive || null;
    if (id && FX[id]) return id;
    if (fx.kind === 'spell' && Array.isArray(entry.extras) && entry.extras.some((x) => x && x.label === 'llama')) return 'llama_interior';
    return null;
  }

  let lastEnemy = null; // la última criatura que golpeaste (para el robo de vida y la descarga)

  /**
   * Llamado por A.CombatFx.play para cada frase. delay = cuándo cae (ms desde ahora).
   * heroKey = la tarjeta del héroe dueño de la frase (en grupo, "hero:<id>").
   */
  function play(entry, delay, heroKey) {
    if (!entry || !entry.fx) return;
    const fx = entry.fx;
    if ((fx.kind === 'attack' || fx.kind === 'spell') && isEnemy(fx.target) && isHero(fx.actor)) lastEnemy = fx.target;
    const id = passiveOf(entry);
    if (!id) return;
    // Los golpes que te pegan: solo si te pegaron (Piel de roca, Bendición, Determinación) o si fallaron (Suerte)
    const res = entry.result;
    if ((id === 'piel_roca' || id === 'determinacion' || (id === 'bendicion' && fx.kind === 'attack')) && !(res === 'hit' || res === 'crit')) return;
    if (id === 'suerte' && fx.kind === 'attack' && res !== 'evaded') return;
    // Ojo certero y Golpe de gigante: solo en el crítico
    if ((id === 'ojo_certero' || id === 'golpe_gigante') && res !== 'crit') return;
    const hk = isHero(fx.target) ? fx.target : isHero(fx.actor) ? fx.actor : heroKey;
    const target = isEnemy(fx.target) ? fx.target : null;
    const ev = { id, kind: fx.kind, heroKey: hk, target, lastTarget: lastEnemy, effect: fx.effect };
    // las de varios golpes seguidos, una vez cada tanto por tarjeta (menos la nave, que dispara a cada una)
    const key = `${id}|${fx.kind === 'spell' && id === 'mente_expansiva' ? fx.target : hk}|${fx.kind}`;
    const t = performance.now() + Math.max(0, delay);
    const gap = id === 'cazador_sombras' ? 1800 : 700;
    if ((last.get(key) || -1e9) > t - gap) return;
    last.set(key, t);
    const k = K();
    if (!k) return;
    // la nave sale antes, así llega encima de la criatura justo cuando cae el daño
    const lead = id === 'mente_expansiva' && fx.kind === 'spell' ? SHIP_MOVE + 120 : 0;
    // El emblema acompaña al dueño, incluso cuando la nave se adelanta al impacto.
    if (id !== 'mente_expansiva' || !fx.orbital || !fx.chain) {
      if (onceSeal(hk, id, t)) k.later(Math.max(0, delay), () => A.SealFx?.passive(k.spriteRect(hk), id));
    }
    k.later(Math.max(0, delay - lead), () => { try { FX[id](ev); } catch (e) { console.error(e); } });
  }

  function onceSeal(hero, id, t) {
    const key = 'seal|' + hero + '|' + id;
    if (last.has(key) && t - last.get(key) < 720) return false;
    last.set(key, t);
    return true;
  }

  function reset() { last.clear(); lastEnemy = null; if (ship) { clearTimeout(ship.leave); if (ship.el) ship.el.remove(); ship = null; } }

  A.PassiveFx = { play, reset, passiveOf, FX, _svg: SVG };
})(window.Aventurs = window.Aventurs || {});
