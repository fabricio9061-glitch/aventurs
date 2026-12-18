/* ============================================================
   Aventurs — Mapa del reino (v2.0; v3.1: ficha a la derecha)
   Pergamino dibujado en SVG, con el mismo grafo de caminos de siempre:
     - cada zona con su ícono pixel del bioma
     - caminos curvos de tinta; los que salen de donde estás, en dorado
     - niebla: lo que todavía no conocés aparece como "?"
     - candado y nivel en las zonas que todavía no podés pisar
     - nombres que no se pisan con los caminos (posición fija por zona)
   Tocás una zona y a la derecha aparece su ficha: qué es, cuántos pasos,
   qué te falta, el botón para viajar, quién vive ahí y qué criaturas
   conocés. El mapa queda fijo y entra entero en la pantalla.
   v3.1: en grupo, tu compañero aparece en el mapa (también viajando).
   Rueda o botones para el zoom, arrastrar para moverse, Esc para volver.
   ============================================================ */

(function (A) {
  'use strict';

  // v2.1: lienzo más grande para 31 zonas · v3.11: más ancho, con las Tierras Altas al este
  // v3.12: más ancho todavía: al este de las Tierras Altas, el Cielo, el Espacio y el Infierno profundo
  // v3.38: más ancho otra vez: a la derecha de los tres reinos, las tierras del pasado y del futuro
  // v3.39: el mapa ya no crece solo hacia un costado: crece para todos lados.
  //   Al medio, las Tierras Bajas (donde empezás) y las Altas, más espaciadas que antes.
  //   A la izquierda, el Pasado; a la derecha, el Futuro. Arriba, el Cielo y (en la esquina) el Espacio.
  //   Abajo, el mar y el Infierno. Cada tierra tiene bordes que ondulan (no son recortes).
  // v3.40: el Pueblo Inicial en el medio del mapa y todo alrededor, según cómo se conecta.
  //   Cada tierra toma la forma de sus lugares y caminos (js/views/mapa-tierras.js), con fronteras.
  // v3.193.0 (pedido de Anibal: "hacé el mapa más grande así no está todo pegado"): los lugares
  // se separan un 20% entre sí y cada mundo de afuera (Cielo, Pasado, Isla Calavera, Vacío...) se
  // corre 300 más lejos del centro, así no se tocan. El tamaño del papel sale de dónde quedan.
  const SPREAD = 1.2;
  const PUSH = 260;
  const FAR_PUSH = 0.18; // ...y un poco más cuanto más lejos está (así dos mundos del mismo lado se separan entre sí)
  const MARGIN = 295;
  const CORE = new Set(['low', 'high', 'sea']); // las tierras del medio no se corren
  const BASE = { x: 2127, y: 1364 }; // el Pueblo Inicial en las posiciones de los datos
  let W = 4254;
  let H = 2728;
  const CENTER = { x: 2127, y: 1364 }; // el Pueblo Inicial (en el mapa agrandado)
  const START_H = 1650; // alto de la vista de arranque (v3.193.0: antes 1450)
  const U = () => A.UI;

  let mainEl = null;
  let selectedId = null;
  let view = { x: 0, y: 0, w: W, h: H };
  // v3.14: el mapa llena también el alto de la pantalla (antes quedaba una franja con bandas arriba y abajo)
  let ASP = H / W;
  function containerAsp() {
    const svg = mainEl && mainEl.querySelector('.map2-svg');
    const r = svg ? svg.getBoundingClientRect() : null;
    return r && r.width > 0 && r.height > 0 ? r.height / r.width : H / W;
  }
  /** v3.39: la vista de arranque: del alto de las Tierras Bajas, centrada en lo que conocés (o en p). */
  function tallView(p) {
    ASP = containerAsp();
    let h = START_H;
    let w = h / ASP;
    if (w > W) { w = W; h = w * ASP; }
    let cx = p ? p.x : CENTER.x;
    let cy = p ? p.y : CENTER.y;
    // v3.19.1: si todo lo que conocés entra, se centra en eso (no en el borde del mapa)
    const box = knownBox();
    if (box && box.w + 160 <= w) cx = box.cx;
    if (box && box.h + 140 <= h) cy = box.cy;
    return { x: cx - w / 2, y: cy - h / 2, w, h };
  }
  /** v3.39: lo más lejos que se puede ver (todo el papel que entra), centrado en p. */
  function farView(p) {
    ASP = containerAsp();
    const w = Math.max(W, H / ASP);
    const h = w * ASP;
    return { x: (p ? p.x : W / 2) - w / 2, y: (p ? p.y : H / 2) - h / 2, w, h };
  }
  /** v3.19.1: el rectángulo de las zonas que conocés. */
  function knownBox() {
    const pos = layout();
    const { known } = knowledge();
    let x0 = Infinity; let x1 = -Infinity; let y0 = Infinity; let y1 = -Infinity;
    for (const id of known) { const p = pos[id]; if (p) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); } }
    return x1 >= x0 ? { cx: (x0 + x1) / 2, w: x1 - x0, cy: (y0 + y1) / 2, h: y1 - y0 } : null;
  }
  let userMoved = false; // v3.19.1: si acercaste o arrastraste, al cambiar el tamaño se respeta lo tuyo
  /** v3.19.1: la vista siempre con la misma forma que el recuadro (sin franjas oscuras arriba y abajo). */
  function syncAspect() {
    const svg = mainEl && mainEl.querySelector('.map2-svg');
    if (!svg) return;
    if (!userMoved) { const here = selectedId ? layout()[selectedId] : null; setView(tallView(here)); return; }
    const cx = view.x + view.w / 2;
    const cy = view.y + view.h / 2;
    ASP = containerAsp();
    const w = view.w;
    setView({ x: cx - w / 2, y: cy - (w * ASP) / 2, w });
  }
  let lastLabels = {}; // v3.11.1: dónde quedó cada nombre (para poner al compañero del otro lado)
  let escHandler = null;
  let drag = null;
  let offParty = null;
  let resizeHandler = null;

  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0);
  }
  function seeded(seed) {
    let s = seed || 1;
    return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  }

  /** v3.193.0: separa los lugares y aleja los mundos de afuera; ajusta el tamaño del papel. */
  // v3.200.0 (Anibal: "quedó peor" con brazos largos; las uniones tienen que ser como las de
  // Tierras Altas y Bajas, que comparten borde; "si son islas no deberían conectarse"):
  // cada mundo se acerca al mundo del que sale hasta tocarlo, sin pisar a nadie. Las islas
  // (ISLANDS) quedan sueltas en el mar, donde estaban.
  const islands = () => (A.MapLands && A.MapLands.ISLANDS) || new Set(['isla']);
  const SEA_GAP = 560; // v3.201.0: entre una isla y la costa queda mar (las manchas no se tocan)
  const TOUCH = 285; // distancia entre dos lugares de tierras vecinas: las manchas se tocan y comparten borde
  function spreadOut(pos, regions) {
    const terr = A.MapLands && A.MapLands.territories ? A.MapLands.territories(regions) : {};
    const ISLANDS = islands();
    const acrossSea = A.MapLands?.acrossSea || ((a, b) => ISLANDS.has(a) || ISLANDS.has(b));
    const ids = Object.keys(pos);
    const tOf = (id) => terr[id] || 'low';
    const members = {};
    for (const id of ids) (members[tOf(id)] || (members[tOf(id)] = [])).push(id);
    // 1) todo se separa un poco del centro (más lugar entre los caminos)
    const cen = {};
    for (const id of ids) {
      const c = cen[tOf(id)] || (cen[tOf(id)] = { x: 0, y: 0, n: 0 });
      c.x += pos[id].x; c.y += pos[id].y; c.n++;
    }
    for (const id of ids) {
      const p = pos[id];
      p.x = BASE.x + (p.x - BASE.x) * SPREAD;
      p.y = BASE.y + (p.y - BASE.y) * SPREAD;
    }
    // 2) cada mundo se pega al que lo lleva (de a uno, del centro hacia afuera)
    const byId = {}; for (const r of regions) byId[r.id] = r;
    const placed = new Set([...CORE].filter((t) => members[t]));
    // ¿entra ahí sin pisar a nadie? Dos tierras pegadas: TOUCH; si una es isla, queda mar en el medio (SEA_GAP)
    const fits = (t, dx, dy) => {
      for (const id of members[t]) {
        const x = pos[id].x + dx; const y = pos[id].y + dy;
        for (const o of ids) {
          const to = tOf(o); if (to === t || !placed.has(to)) continue;
          const need = acrossSea(t, to) ? SEA_GAP : TOUCH - 5;
          if (Math.hypot(pos[o].x - x, pos[o].y - y) < need) return false;
        }
      }
      return true;
    };
    for (let guard = 0; guard < 40; guard++) {
      let link = null;
      // primero los mundos que van pegados al continente; las islas, al final, con mar alrededor
      const order = Object.keys(members).sort((x, y) => ISLANDS.has(x) - ISLANDS.has(y));
      for (const t of order) {
        if (placed.has(t)) continue;
        for (const id of members[t]) {
          for (const c of (byId[id] && byId[id].connections) || []) {
            if (pos[c] && placed.has(tOf(c))) { link = { t, b: id, a: c }; break; }
          }
          if (link) break;
        }
        if (link) break;
      }
      if (!link) break;
      const { t, a, b } = link;
      const c = cen[t];
      let dx = pos[b].x - pos[a].x; let dy = pos[b].y - pos[a].y;
      let L = Math.hypot(dx, dy);
      if (L < 1) { dx = c.x / c.n - BASE.x; dy = c.y / c.n - BASE.y; L = Math.hypot(dx, dy) || 1; }
      // la tierra arranca pegada al lugar del que sale y se aleja de a poco hasta no pisar a nadie;
      // si de frente choca con otro mundo, prueba girando un poco (gana la que queda más cerca)
      let best = null;
      for (const deg of [0, 20, -20, 40, -40, 60, -60]) {
        const ang = Math.atan2(dy, dx) + (deg * Math.PI) / 180;
        const ux = Math.cos(ang); const uy = Math.sin(ang);
        for (let k = TOUCH; k < 4000 && (!best || k < best.k); k += 30) {
          const ex = pos[a].x + ux * k - pos[b].x; const ey = pos[a].y + uy * k - pos[b].y;
          if (fits(t, ex, ey)) { best = { k, ex, ey }; break; }
        }
      }
      const mx = best.ex; const my = best.ey;
      for (const id of members[t]) { pos[id].x += mx; pos[id].y += my; }
      placed.add(t);
    }
    let x0 = Infinity; let y0 = Infinity; let x1 = -Infinity; let y1 = -Infinity;
    for (const id of ids) { const p = pos[id]; x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
    if (!(x1 >= x0)) return;
    const ox = MARGIN - x0; const oy = MARGIN - y0;
    for (const id of ids) { pos[id].x = Math.round(pos[id].x + ox); pos[id].y = Math.round(pos[id].y + oy); }
    W = Math.round(x1 - x0 + 2 * MARGIN);
    H = Math.round(y1 - y0 + 2 * MARGIN);
    CENTER.x = Math.round(BASE.x + ox); CENTER.y = Math.round(BASE.y + oy);
  }

  /** Posición y lado de la etiqueta de cada región. */
  // v3.209.0: el acomodo de los lugares tarda (~100 ms) y se pedía varias veces cada vez que abrías
  // o movías el mapa; ahora se calcula una vez y se reusa mientras no cambien los lugares.
  let layoutMemo = null;
  function layoutKey(regions) {
    let k = `${regions.length}`;
    for (const r of regions) k += `|${r.id}:${r.pos ? `${r.pos.x},${r.pos.y}` : ''}:${r.labelAt || ''}:${(r.connections || []).join(',')}`;
    return k;
  }
  function layout() {
    const regions = A.Data.regions;
    const key = layoutKey(regions);
    if (layoutMemo && layoutMemo.key === key) {
      W = layoutMemo.W; H = layoutMemo.H; CENTER.x = layoutMemo.cx; CENTER.y = layoutMemo.cy;
      return structuredClone(layoutMemo.pos);
    }
    const pos = layoutFresh(regions);
    layoutMemo = { key, pos: structuredClone(pos), W, H, cx: CENTER.x, cy: CENTER.y };
    return pos;
  }
  function layoutFresh(regions) {
    const pos = {};
    const seedById = {};
    for (const r of (A.Seed && A.Seed.regions) || []) seedById[r.id] = r;
    for (const r of regions) {
      const src = (r.pos && typeof r.pos.x === 'number') ? r : (seedById[r.id] && seedById[r.id].pos ? seedById[r.id] : null);
      if (src) pos[r.id] = { x: src.pos.x, y: src.pos.y, label: src.labelAt || r.labelAt || 'b' };
    }
    spreadOut(pos, regions);
    A.MapLands?.placeSky?.(pos, regions, W, H);
    // Regiones nuevas del editor: cerca de algún vecino ya ubicado, sin pisar a nadie
    let guard = 0;
    let pending = regions.filter((r) => !pos[r.id]);
    while (pending.length && guard++ < 50) {
      for (const r of pending) {
        const anchor = (r.connections || []).map((id) => pos[id]).find(Boolean) || CENTER;
        const rnd = seeded(hash(r.id));
        let best = null;
        for (let k = 0; k < 24; k++) {
          const ang = rnd() * Math.PI * 2;
          const dist = 95 + rnd() * 50;
          const x = Math.max(60, Math.min(W - 60, anchor.x + Math.cos(ang) * dist));
          const y = Math.max(60, Math.min(H - 60, anchor.y + Math.sin(ang) * dist));
          const near = Object.values(pos).reduce((m, p) => Math.min(m, Math.hypot(p.x - x, p.y - y)), 999);
          if (!best || near > best.near) best = { x, y, near };
        }
        pos[r.id] = { x: best.x, y: best.y, label: 'b' };
      }
      pending = regions.filter((r) => !pos[r.id]);
    }
    A.MapLands?.placeCrater?.(pos, W, H);
    A.MapLands?.placeSpace?.(pos, regions, W, H);
    return pos;
  }

  // ============================================================
  // Conocimiento del jugador
  // ============================================================

  function knowledge() {
    const w = A.State.world || {};
    const visited = new Set(w.visited || []);
    if (w.regionId) visited.add(w.regionId);
    const known = new Set(visited);
    for (const id of visited) {
      const r = A.Data.getById('regions', id);
      for (const c of (r && r.connections) || []) known.add(c);
    }
    return { visited, known };
  }

  function requirements(region) {
    return A.Travel && A.Travel.evaluateRegionRequirements ? A.Travel.evaluateRegionRequirements(region) : [];
  }
  function isLocked(region) { return requirements(region).some((r) => !r.met); }
  function minLevel(region) { return (region.unlockConditions && region.unlockConditions.minLevel) || 1; }

  /** Camino más corto (en tramos) entre dos regiones. */
  function route(fromId, toId) {
    if (fromId === toId) return [fromId];
    const prev = { [fromId]: null };
    const queue = [fromId];
    while (queue.length) {
      const id = queue.shift();
      const r = A.Data.getById('regions', id);
      for (const n of (r && r.connections) || []) {
        if (n in prev) continue;
        prev[n] = id;
        if (n === toId) {
          const path = [toId];
          let cur = id;
          while (cur) { path.unshift(cur); cur = prev[cur]; }
          return path;
        }
        queue.push(n);
      }
    }
    return null;
  }

  let itinerary = null;
  function centerRoute() {
    const pos = layout();
    const pts = (itinerary?.ids || [selectedId]).map(id => pos[id]).filter(Boolean);
    if (!pts.length) return;
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
    const left = Math.min(...xs), right = Math.max(...xs);
    const top = Math.min(...ys), bottom = Math.max(...ys);
    ASP = containerAsp();
    const width = Math.min(Math.max(W, H / ASP), Math.max(1050, right-left+420, (bottom-top+300)/ASP));
    userMoved = true;
    setView({x:(left+right-width)/2,y:(top+bottom-width*ASP)/2,w:width});
  }

  // ============================================================
  // Dibujo
  // ============================================================

  function roadPath(a, b, id) {
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const bend = ((hash(id) % 2) ? 1 : -1) * Math.min(26, len * 0.09);
    const cx = mx + (-dy / len) * bend;
    const cy = my + (dx / len) * bend;
    return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  }

  /** Dibujitos de tinta alrededor de cada zona (árboles, montañas, olas, dunas...). */
  function decor(region, p, boxes) {
    const rnd = seeded(hash(region.id + ':decor'));
    const out = [];
    const spots = [];
    for (let i = 0; i < 5; i++) {
      const ang = rnd() * Math.PI * 2;
      const dist = 44 + rnd() * 26;
      const x = p.x + Math.cos(ang) * dist;
      const y = p.y + Math.sin(ang) * dist * 0.8;
      // no tapar la etiqueta
      if (p.label === 'b' && y > p.y + 20 && Math.abs(x - p.x) < 60) continue;
      if (p.label === 't' && y < p.y - 20 && Math.abs(x - p.x) < 60) continue;
      if (p.label === 'r' && x > p.x + 20 && Math.abs(y - p.y) < 18) continue;
      if (p.label === 'l' && x < p.x - 20 && Math.abs(y - p.y) < 18) continue;
      if (x < 12 || x > W - 12 || y < 12 || y > H - 12) continue;
      if (boxes && boxes.some((b) => x > b[0] - 12 && x < b[2] + 12 && y > b[1] - 10 && y < b[3] + 10)) continue; // v3.11.1
      spots.push([x, y]);
    }
    const b = region.biome;
    for (const [x, y] of spots.slice(0, 4)) {
      if (b === 'forest' || b === 'swamp' || b === 'darkwood' || b === 'grove') {
        out.push(`<path class="ink-tree" d="M ${x} ${y - 9} L ${x + 6} ${y + 3} L ${x - 6} ${y + 3} Z M ${x} ${y + 3} L ${x} ${y + 7}"/>`);
      } else if (b === 'mountain' || b === 'cave' || b === 'volcano') {
        out.push(`<path class="ink-mount" d="M ${x - 11} ${y + 6} L ${x - 2} ${y - 8} L ${x + 3} ${y - 1} L ${x + 6} ${y - 5} L ${x + 12} ${y + 6}"/>`);
      } else if (b === 'sea' || b === 'abyss' || b === 'coast') {
        out.push(`<path class="ink-wave" d="M ${x - 10} ${y} q 5 -5 10 0 t 10 0"/>`);
      } else if (b === 'desert') {
        out.push(`<path class="ink-dune" d="M ${x - 12} ${y + 3} q 12 -12 24 0"/>`);
      } else if (b === 'graveyard' || b === 'crypt') {
        out.push(`<path class="ink-cross" d="M ${x} ${y - 7} L ${x} ${y + 6} M ${x - 4} ${y - 3} L ${x + 4} ${y - 3}"/>`);
      } else if (b === 'ruins') {
        out.push(`<path class="ink-mount" d="M ${x - 7} ${y + 6} L ${x - 7} ${y - 4} M ${x} ${y + 6} L ${x} ${y - 8} M ${x + 7} ${y + 6} L ${x + 7} ${y - 2}"/>`);
      } else if (b === 'dream') {
        out.push(`<path class="ink-spark" d="M ${x} ${y - 6} L ${x + 1.5} ${y - 1.5} L ${x + 6} ${y} L ${x + 1.5} ${y + 1.5} L ${x} ${y + 6} L ${x - 1.5} ${y + 1.5} L ${x - 6} ${y} L ${x - 1.5} ${y - 1.5} Z"/>`);
      } else if (b === 'bloodwood' || b === 'gothic') {
        out.push(`<path class="ink-rose" d="M ${x} ${y + 7} L ${x} ${y - 1} M ${x - 3} ${y - 2} a 3 3 0 1 0 6 0 a 3 3 0 1 0 -6 0"/>`);
      } else if (b === 'hills') {
        out.push(`<path class="ink-mount" d="M ${x - 12} ${y + 5} q 6 -10 12 0 q 6 -8 12 0"/>`);
      } else if (b === 'meadow') {
        out.push(`<path class="ink-grass" d="M ${x - 8} ${y + 4} q 8 -12 16 0 M ${x - 4} ${y + 4} l 0 -5 M ${x + 4} ${y + 4} l 0 -5"/>`);
      } else if (b === 'pirate') {
        out.push(`<path class="ink-wave" d="M ${x - 10} ${y + 4} l 20 0 l -4 5 l -12 0 Z M ${x} ${y + 4} l 0 -12 l 7 4 l -7 3"/>`);
      } else if (b === 'sky') { // v3.12: nubes
        out.push(`<path class="ink-cloud" d="M ${x - 10} ${y + 4} a 4 4 0 0 1 4 -5 a 5 5 0 0 1 9 -1 a 4 4 0 0 1 7 6 Z"/>`);
      } else if (b === 'space') { // v3.12: estrellas
        out.push(`<path class="ink-star" d="M ${x} ${y - 6} L ${x + 1.5} ${y - 1.5} L ${x + 6} ${y} L ${x + 1.5} ${y + 1.5} L ${x} ${y + 6} L ${x - 1.5} ${y + 1.5} L ${x - 6} ${y} L ${x - 1.5} ${y - 1.5} Z"/>`);
      } else if (b === 'jungle') { // v3.38: helechos
        out.push(`<path class="ink-tree" d="M ${x} ${y + 6} q -2 -9 -8 -12 M ${x} ${y + 6} q 2 -10 8 -13 M ${x} ${y + 6} l 0 -14"/>`);
      } else if (b === 'machine' || b === 'factory') { // v3.38: engranajes y edificios
        out.push(`<path class="ink-gear" d="M ${x - 6} ${y + 6} l 0 -12 l 5 0 l 0 -4 l 4 0 l 0 16 Z M ${x + 2} ${y + 6} l 0 -8 l 6 0 l 0 8"/>`);
      } else if (b === 'portal') {
        out.push(`<path class="ink-spark" d="M ${x} ${y - 6} L ${x + 1.5} ${y - 1.5} L ${x + 6} ${y} L ${x + 1.5} ${y + 1.5} L ${x} ${y + 6} L ${x - 1.5} ${y + 1.5} L ${x - 6} ${y} L ${x - 1.5} ${y - 1.5} Z"/>`);
      } else if (b === 'hell' || b === 'lair') {
        out.push(`<path class="ink-fire" d="M ${x - 5} ${y + 5} q -2 -8 3 -12 q 0 6 4 6 q 2 -4 1 -7 q 6 6 2 13 Z"/>`);
      } else {
        out.push(`<path class="ink-grass" d="M ${x - 6} ${y + 4} l 2 -6 M ${x} ${y + 4} l 0 -8 M ${x + 6} ${y + 4} l -2 -6"/>`);
      }
    }
    return out.join('');
  }

  function labelAttrs(p) {
    switch (p.label) {
      case 't': return { x: p.x, y: p.y - 36, anchor: 'middle' };
      case 'l': return { x: p.x - 34, y: p.y + 5, anchor: 'end' };
      case 'r': return { x: p.x + 34, y: p.y + 5, anchor: 'start' };
      default: return { x: p.x, y: p.y + 44, anchor: 'middle' };
    }
  }

  // ============================================================
  // v3.11.1: etiquetas que no se pisan
  //   Cada nombre (y su "Nivel N") prueba varios lados alrededor de su zona y se queda
  //   con el que menos tapa a otros nombres y a otras zonas. Primero las zonas grandes
  //   (el lado que dice la región, si se puede), después las guaridas.
  // ============================================================

  let measureCtx = null;
  const widthCache = new Map();
  const fontsReady = () => !document.fonts || document.fonts.status === 'loaded';
  /** Ancho del texto con la letra del mapa (Cinzel, negrita). */
  function textWidth(txt, size) {
    const key = `${size}|${txt}`;
    if (widthCache.has(key)) return widthCache.get(key);
    let w = String(txt).length * size * 0.72;
    try {
      if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d');
      const fam = (getComputedStyle(document.documentElement).getPropertyValue('--font-display') || '').trim() || 'Cinzel, Georgia, serif';
      measureCtx.font = `700 ${size}px ${fam}`;
      w = measureCtx.measureText(String(txt)).width;
    } catch (e) { /* sin canvas: queda el estimado */ }
    if (fontsReady()) widthCache.set(key, w); // con la letra todavía cargando, se vuelve a medir
    return w;
  }
  // cuando termina de cargar la letra, se vuelven a acomodar los nombres
  if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { widthCache.clear(); try { refreshSvg(); } catch (e) { /* el mapa no está abierto */ } });
  }

  const SIDE_ORDER = ['b', 't', 'r', 'l', 'br', 'tr', 'bl', 'tl'];
  /** Dónde va el nombre según el lado: { x, y, anchor, lvlY, box }. */
  function placeAt(p, side, lair, nameW, lvlW) {
    const fs = lair ? 12 : 14;
    const R = lair ? 23 : 26;
    const g = lair ? 6 : 8; // aire entre el anillo y el texto
    const d = R + g;
    const asc = fs * 0.78, desc = fs * 0.24;
    let x, y, anchor;
    switch (side) {
      case 't': x = p.x; y = p.y - d - desc - 2; anchor = 'middle'; break;
      case 'r': x = p.x + d; y = p.y + fs * 0.32; anchor = 'start'; break;
      case 'l': x = p.x - d; y = p.y + fs * 0.32; anchor = 'end'; break;
      case 'tr': x = p.x + R * 0.72; y = p.y - R * 0.72 - 3; anchor = 'start'; break;
      case 'tl': x = p.x - R * 0.72; y = p.y - R * 0.72 - 3; anchor = 'end'; break;
      case 'br': x = p.x + R * 0.72; y = p.y + R * 0.72 + asc + 1; anchor = 'start'; break;
      case 'bl': x = p.x - R * 0.72; y = p.y + R * 0.72 + asc + 1; anchor = 'end'; break;
      default: x = p.x; y = p.y + d + asc; anchor = 'middle'; break;
    }
    const up = side === 't' || side === 'tr' || side === 'tl';
    const lvlY = lvlW ? (up ? y - fs - 1 : y + 13) : null;
    const span = (w) => (anchor === 'middle' ? [x - w / 2, x + w / 2] : anchor === 'start' ? [x, x + w] : [x - w, x]);
    const [nx0, nx1] = span(nameW);
    let box = [nx0 - 3, y - asc - 2, nx1 + 3, y + desc + 2];
    if (lvlW) {
      const [lx0, lx1] = span(lvlW);
      box = [Math.min(box[0], lx0 - 3), Math.min(box[1], lvlY - 11 * 0.78 - 2), Math.max(box[2], lx1 + 3), Math.max(box[3], lvlY + 11 * 0.24 + 2)];
    }
    return { x, y, anchor, lvlY, box, side };
  }
  const area = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));

  /** { id: { x, y, anchor, lvlY, box, side } } para las zonas que se ven. */
  function placeLabels(regions, pos, known, visited, here) {
    const out = {};
    // lo que no hay que tapar: los círculos de todas las zonas (también las que no se conocen) y tu marca
    const discs = regions.map((r) => {
      const p = pos[r.id]; const R = (r.type === 'lair' ? 18 : 26) + 1;
      return { id: r.id, box: [p.x - R, p.y - R, p.x + R, p.y + R] };
    });
    if (pos[here]) discs.push({ id: '_you', box: [pos[here].x - 12, pos[here].y - 58, pos[here].x + 12, pos[here].y - 30] });
    const placed = [];
    const order = regions.filter((r) => known.has(r.id))
      .sort((a, b) => ((a.id === here ? 0 : a.type === 'lair' ? 2 : 1) - (b.id === here ? 0 : b.type === 'lair' ? 2 : 1)));
    for (const r of order) {
      const p = pos[r.id];
      const lair = r.type === 'lair';
      const nameW = textWidth(r.name, lair ? 12 : 14);
      const showLvl = (isLocked(r) || !visited.has(r.id)) && minLevel(r) > 1;
      const lvlW = showLvl ? textWidth(`Nivel ${minLevel(r)}`, 11) * 0.82 : 0; // (la del nivel no es Cinzel: es más angosta)
      const pref = p.label || 'b';
      const sides = [pref].concat(SIDE_ORDER.filter((x) => x !== pref));
      let best = null;
      sides.forEach((side, rank) => {
        const c = placeAt(p, side, lair, nameW, lvlW);
        let score = rank * (rank < 4 ? 30 : 45);
        for (const o of placed) score += area(c.box, o) * 4;
        for (const dsc of discs) if (dsc.id !== r.id) score += area(c.box, dsc.box) * 3;
        const outX = Math.max(0, 12 - c.box[0]) + Math.max(0, c.box[2] - (W - 12));
        const outY = Math.max(0, 12 - c.box[1]) + Math.max(0, c.box[3] - (H - 12));
        score += (outX + outY) * 60;
        if (!best || score < best.score) best = Object.assign(c, { score });
      });
      out[r.id] = best;
      placed.push(best.box);
    }
    return out;
  }

  function svgHtml() {
    const pos = layout();
    const { visited, known } = knowledge();
    const here = A.State.world.regionId;
    const current = A.Data.getById('regions', here);
    const near = new Set((current && current.connections) || []);
    const regions = A.Data.regions.filter((r) => pos[r.id]);
    const labels = placeLabels(regions, pos, known, visited, here); // v3.11.1
    lastLabels = labels;

    // Caminos (una sola vez cada par)
    const seen = new Set();
    const roads = [];
    for (const r of regions) {
      for (const c of r.connections || []) {
        if (!pos[c]) continue;
        const key = [r.id, c].sort().join('|');
        if (seen.has(key)) continue;
        seen.add(key);
        const a = pos[r.id];
        const b = pos[c];
        const isRoute = (r.id === here && near.has(c)) || (c === here && near.has(r.id));
        const bothKnown = known.has(r.id) && known.has(c);
        const anyKnown = known.has(r.id) || known.has(c);
        if (!anyKnown) continue;
        const cls = isRoute ? 'is-route' : bothKnown ? (visited.has(r.id) && visited.has(c) ? 'is-walked' : 'is-known') : 'is-fog';
        // v3.12: en el Espacio (fondo oscuro) los caminos van en tinta clara
        const ob = A.Data.getById('regions', c);
        const DARK = ['space', 'machine', 'factory']; // v3.38: también en el Mundo de las Máquinas
        const dark = (a.crater && b.crater) || DARK.includes(r.biome) || (ob && DARK.includes(ob.biome));
        // v3.38: el salto de una grieta a la otra punta del mapa va en línea de puntos que brilla
        const portal = (r.portal || (ob && ob.portal)) && Math.hypot(a.x - b.x, a.y - b.y) > 500;
        if (portal && !bothKnown && !isRoute) continue; // v3.39: el salto largo de la grieta, solo si ya conocés las dos puntas
        const curve = a.crater && b.crater && A.MapLands.craterRoads[key];
        const offset = curve ? ` transform="translate(${a.crater.x} ${a.crater.y})"` : '';
        // v3.208.0: el camino a un lugar que cuida un guardián que todavía no venciste va con cadenas
        const chained = [r, ob].some((x) => x && x.unlockConditions && x.unlockConditions.requiredDefeats && requirements(x).some((q) => q.guard && !q.met));
        roads.push(`<path${offset} data-road="${U().esc(key)}" class="road ${cls}${dark ? ' in-space' : ''}${portal ? ' is-portal' : ''}${chained ? ' is-chained' : ''}" d="${curve || roadPath(a, b, key)}"/>`);
      }
    }

    const mw = A.Schools && A.Schools.whereMaster && A.State.player ? A.Schools.whereMaster(A.State.player.raceId) : null;
    const masterReg = mw && mw.region ? mw.region.id : null;
    const nodes = regions.map((r) => {
      const p = pos[r.id];
      const isFog = !known.has(r.id);
      const locked = !isFog && isLocked(r);
      const cls = [
        'node',
        r.id === here ? 'is-current' : '',
        near.has(r.id) ? 'is-near' : '',
        visited.has(r.id) ? 'is-visited' : '',
        isFog ? 'is-fog' : '',
        locked ? 'is-locked' : '',
        r.id === selectedId ? 'is-selected' : '',
        (r.type === 'safe' || r.type === 'road') ? 'is-safe' : 'is-danger',
        r.type === 'lair' ? 'is-lair' : '', // v3.11: guarida de jefe (más chica, con corona)
        r.portal ? `is-portal is-portal-${r.portal}` : '', // v3.38: las grietas del tiempo
      ].filter(Boolean).join(' ');
      const lair = r.type === 'lair';
      const iconUrl = isFog ? '' : (A.ItemSprites && A.ItemSprites.iconUrl ? A.ItemSprites.iconUrl(`zone-${r.id}`) || (A.Atlas && A.Atlas.scene(r.id) || {}).icon || A.ItemSprites.iconUrl(`biome-${r.biome}`) || A.ItemSprites.iconUrl('map') : '');
      const lab = labels[r.id] || labelAttrs(p);
      const lockUrl = locked && A.ItemSprites ? A.ItemSprites.iconUrl('lock') : '';
      return `
        <g class="${cls}" data-region="${U().esc(r.id)}" transform="translate(${p.x} ${p.y})" tabindex="0" role="button" aria-label="${U().esc(isFog ? 'Zona sin explorar' : r.name)}">
          ${r.portal && !isFog ? `<g class="node-rift"><ellipse rx="20" ry="34"/><ellipse class="rift-in" rx="11" ry="25"/></g>` : ''}
          <circle class="node-halo" r="${lair ? 30 : 34}"/>
          <circle class="node-ring" r="${lair ? 23 : 26}"/>
          <circle class="node-disc" r="${lair ? 20 : 22}"/>
          ${isFog ? `<text class="node-q" y="${lair ? 6 : 8}" text-anchor="middle">?</text>` : lair && A.Sprites ? (roundFig(A.Sprites.dataUrl(r.boss), 20) || `<image href="${A.Sprites.dataUrl(r.boss)}" x="-17" y="-17" width="34" height="34" class="node-img"/>`) : `<image href="${iconUrl}" x="-22" y="-22" width="44" height="44" class="node-img node-landscape"/>`}
          ${lair && !isFog && A.ItemSprites ? `<g class="node-crown" transform="translate(${lockUrl ? -17 : 17} -18)"><circle r="8"/><image href="${A.ItemSprites.iconUrl('crown')}" x="-6" y="-6" width="12" height="12"/></g>` : ''}
          ${lockUrl ? `<g class="node-lock" transform="translate(${lair ? 17 : 17} ${lair ? -17 : -17})"><circle r="${lair ? 8 : 10}"/><image href="${lockUrl}" x="${lair ? -6 : -8}" y="${lair ? -6 : -8}" width="${lair ? 12 : 16}" height="${lair ? 12 : 16}"/></g>` : ''}
          ${r.id === masterReg && A.ItemSprites ? `<g class="node-master" transform="translate(-19 19)"><title>${U().esc(`Acá vive ${mw.fem ? 'tu maestra' : 'tu maestro'}`)}</title><circle r="13"/><image href="${A.ItemSprites.iconUrl(mw.school.kind === 'discipline' ? 'swords' : 'book')}" x="-9" y="-9" width="18" height="18"/></g>` : ''}
          ${isFog ? '' : questBadge(r.id, lair)}
          ${isFog ? '' : `<text class="node-label" x="${(lab.x - p.x).toFixed(1)}" y="${(lab.y - p.y).toFixed(1)}" text-anchor="${lab.anchor}">${U().esc(r.name)}</text>`}
          ${!isFog && (locked || !visited.has(r.id)) && minLevel(r) > 1 ? `<text class="node-lvl" x="${(lab.x - p.x).toFixed(1)}" y="${((lab.lvlY != null ? lab.lvlY : lab.y + (p.label === 't' ? -15 : 14)) - p.y).toFixed(1)}" text-anchor="${lab.anchor}">Nivel ${minLevel(r)}</text>` : ''}
        </g>`;
    }).join('');

    const boxes = Object.values(labels).map((l) => l.box);
    const decorHtml = regions.filter((r) => known.has(r.id) && !pos[r.id].crater && !pos[r.id].heaven && !pos[r.id].atlas).map((r) => decor(r, Object.assign({}, pos[r.id], { label: (labels[r.id] && labels[r.id].side) || pos[r.id].label }), boxes)).join('');
    const hp = pos[here];
    const pinUrl = A.ItemSprites ? A.ItemSprites.iconUrl('pin') : '';

    shown = { x: view.x, y: view.y, w: view.w, h: view.h }; gesture = false; clearTimeout(commitTimer); // v3.209.0
    return `
      <svg class="map2-svg" viewBox="${view.x} ${view.y} ${view.w} ${view.h}" preserveAspectRatio="xMidYMid meet" aria-label="Mapa del reino">
        <defs>
          <clipPath id="mp-clip-20"><circle r="20"/></clipPath>
          <clipPath id="mp-clip-15"><circle r="15"/></clipPath>
          <radialGradient id="mp-paper" cx="50%" cy="45%" r="75%">
            <stop offset="0%" stop-color="#f3e3bd"/>
            <stop offset="70%" stop-color="#e6cf9c"/>
            <stop offset="100%" stop-color="#c9a76a"/>
          </radialGradient>
          <filter id="mp-grain" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n"/>
            <feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.12  0 0 0 0.10 0"/>
            <feComposite in2="SourceGraphic" operator="in"/>
          </filter>
        </defs>
        <rect x="-400" y="-400" width="${W + 800}" height="${H + 800}" fill="#191625"/>
        ${A.MapLands ? A.MapLands.html(pos, A.Data.regions, W, H, known) : `<rect width="${W}" height="${H}" fill="url(#mp-paper)"/>`}
        <rect width="${W}" height="${H}" filter="url(#mp-grain)" opacity="0.9"/>
        <rect class="map-frame" x="8" y="8" width="${W - 16}" height="${H - 16}" rx="6"/>
        <g class="map-decor">${decorHtml}</g>
        <g class="map-roads">${roads.join('')}</g>
        <g class="map-nodes">${nodes}</g>
        ${hp ? `<g class="map-you" transform="translate(${hp.x} ${hp.y - 30})"><image href="${pinUrl}" x="-12" y="-26" width="24" height="24"/></g>` : ''}
        ${allyMarker(pos)}
      </svg>
    `;
  }

  // ============================================================
  // v3.1: el compañero en el mapa
  // ============================================================

  /** v3.2: los compañeros del grupo (hasta tres). */
  function mates() {
    if (!(A.Party && A.Party.isActive && A.Party.isActive())) return [];
    const list = A.Party.allies ? A.Party.allies() : [A.Party.ally ? A.Party.ally() : null];
    return list.filter((m) => m && m.online);
  }

  /** Dónde está un compañero: { x, y, m } (en un camino si está viajando). */
  function allySpot(pos, m) {
    if (!m) return null;
    const t = m.traveling;
    if (t && pos[t.fromId] && pos[t.toId]) {
      const k = Math.max(0, Math.min(1, (t.step || 0) / Math.max(1, t.total || 1)));
      return { x: pos[t.fromId].x + (pos[t.toId].x - pos[t.fromId].x) * k, y: pos[t.fromId].y + (pos[t.toId].y - pos[t.fromId].y) * k, m, moving: true };
    }
    const p = m.regionId && pos[m.regionId];
    return p ? { x: p.x, y: p.y, m, moving: false } : null;
  }

  function allyMarker(pos) {
    const seen = {};
    return mates().map((m) => allySpot(pos, m)).filter(Boolean).map((spot) => {
      const url = A.Sprites && A.Sprites.heroUrl ? A.Sprites.heroUrl(spot.m.raceId || 'humano') : '';
      // al lado de la zona, del lado contrario a su nombre (no encima de tu marca); viajando, sobre el camino
      const rawSide = (!spot.moving && spot.m.regionId && ((lastLabels[spot.m.regionId] && lastLabels[spot.m.regionId].side) || (pos[spot.m.regionId] && pos[spot.m.regionId].label))) || 'r';
      const side = rawSide.length > 1 ? rawSide.charAt(0) : rawSide; // 'tr' -> 't'
      const off = ({ r: [-34, -8], l: [34, -8], t: [30, 20], b: [32, -18] })[side] || [32, -14];
      // v3.2: si hay varios en el mismo lugar, uno al lado del otro
      const key = spot.moving ? `${Math.round(spot.x)},${Math.round(spot.y)}` : spot.m.regionId;
      const i = seen[key] = seen[key] == null ? 0 : seen[key] + 1;
      const x = spot.moving ? spot.x + i * 18 : spot.x + off[0] + Math.sign(off[0] || 1) * i * 30;
      const y = spot.moving ? spot.y - 6 - i * 4 : spot.y + off[1];
      return `
      <g class="map-ally ${spot.moving ? 'is-moving' : ''}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
        <circle class="map-ally-ring" r="17"/>
        ${url && url.includes('figuras-b/') ? roundFig(url, 15) : url ? `<image href="${url}" x="-14" y="-16" width="28" height="28"/>` : ''}
        <text class="map-ally-name" y="${31 + (i % 2) * 11}" text-anchor="middle">${U().esc(spot.m.name || 'Compañero')}</text>
      </g>`;
    }).join('');
  }

  /** v3.183.2: figura en estilo B recortada para llenar una ficha redonda de radio r (pedido de Anibal). */
  function roundFig(url, r) {
    const m = /figuras-b\/([^.?]+)\.png/.exec(url || '');
    if (!m) return '';
    const c = (A.FigurasB && A.FigurasB.crop && A.FigurasB.crop[m[1]]) || [6, 6, 180];
    const d = (r * 2).toFixed(1);
    return `<g clip-path="url(#mp-clip-${r})"><svg x="${-r}" y="${-r}" width="${d}" height="${d}" viewBox="${c[0]} ${c[1]} ${c[2]} ${c[2]}"><image href="${url}" width="192" height="192" class="node-img"/></svg></g>`;
  }

  /** Líneas de los compañeros para la ficha de una zona. */
  /** v3.21.6: acá vive el maestro de tu raza. */
  function masterLine(id) {
    const p = A.State.player;
    const mw = p && A.Schools && A.Schools.whereMaster ? A.Schools.whereMaster(p.raceId) : null;
    if (!mw || !mw.region || mw.region.id !== id) return '';
    const face = A.Sprites && A.Sprites.npcHtml ? A.Sprites.npcHtml(mw.npc, { size: 30 }) : '';
    return `<p class="map3-master">${face}<span>Acá vive ${mw.fem ? 'tu maestra' : 'tu maestro'}: <b>${U().esc(mw.npc.name)}</b>. ${mw.fem ? 'Ella' : 'Él'} te enseña ${mw.school.kind === 'discipline' ? 'las técnicas' : 'la magia'} de tu raza.</span></p>`;
  }

  function allyLine(id) {
    return mates().map((m) => {
      const t = m.traveling;
      let text = '';
      if (t && (t.toId === id || t.fromId === id)) {
        const to = A.Data.getById('regions', t.toId);
        text = `${m.name} va de viaje hacia ${to ? to.name : 'otra zona'} (paso ${t.step || 0} de ${t.total || 1}).`;
      } else if (!t && m.regionId === id) {
        text = (A.Party.withMe ? A.Party.withMe(m) : m.together) ? `${m.name} está con vos.` : `${m.name} está acá.`;
      }
      if (!text) return '';
      const url = A.Sprites && A.Sprites.heroHtml ? A.Sprites.heroHtml(m.raceId || 'humano', { size: 28 }) : '';
      return `<p class="map3-ally">${url}<span>${U().esc(text)}</span></p>`;
    }).join('');
  }

  // ============================================================
  // v3.1: quién vive y qué criaturas hay
  // ============================================================

  /** v3.91: globito de misiones sobre el lugar: ? dorado = para entregar o hablar, ! = misión nueva. */
  function questBadge(regionId, lair) {
    const m = A.Quests && A.Quests.regionMarker ? A.Quests.regionMarker(regionId) : null;
    if (!m) return '';
    const parts = [];
    if (m.ready) parts.push(`${m.ready} para entregar`);
    if (m.talk) parts.push(`${m.talk} ${m.talk === 1 ? 'te pide' : 'te piden'} hablar`);
    if (m.offer) parts.push(`${m.offer} ${m.offer === 1 ? 'misión nueva' : 'misiones nuevas'}`);
    const sym = m.kind === 'offer' ? '!' : '?';
    const d = lair ? 23 : 25;
    return `<g class="node-quest is-${m.kind}" transform="translate(${-d} ${-d})"><title>${U().esc('Misiones: ' + parts.join(', '))}</title><g class="node-quest-bob"><circle r="15"/><text y="7" text-anchor="middle">${sym}</text></g></g>`;
  }

  function npcsBlock(r, visited) {
    const npcs = A.Data.npcsInRegion ? A.Data.npcsInRegion(r.id) : [];
    if (!npcs.length) return '';
    if (!visited.has(r.id)) {
      return `
        <div class="map3-sec">
          <h3 class="map3-h">${U().icon('talk', 16)}<span>Habitantes</span></h3>
          <p class="map3-note">${npcs.length} ${npcs.length === 1 ? 'persona vive' : 'personas viven'} acá. Visitá el lugar para conocerlas.</p>
        </div>`;
    }
    return `
      <div class="map3-sec">
        <h3 class="map3-h">${U().icon('talk', 16)}<span>Habitantes</span></h3>
        <ul class="map3-npcs">
          ${npcs.map((n) => {
            const marker = A.Quests ? A.Quests.markerFor(n.id) : null;
            const role = n.roleName || n.role || '';
            return `
              <li class="map3-npc ${marker ? 'has-quest' : ''}">
                ${A.UI && A.UI.portrait ? A.UI.portrait(n, 28, marker) : ''}
                <span class="map3-npc-text"><b>${U().esc(n.name)}</b><small>${U().esc(roleText(n, role))}</small></span>
              </li>`;
          }).join('')}
        </ul>
      </div>`;
  }

  function roleText(n, role) {
    const what = [];
    if ((n.sells || []).length) what.push('vende');
    if (n.role === 'blacksmith') what.push('forja');
    if ((n.teaches || []).length) what.push('enseña magia');
    if (n.services && n.services.restCost != null) what.push('posada');
    if (A.Quests && A.Quests.list().some((q) => q.giver === n.id)) what.push('encargos');
    const label = ({ merchant: 'Mercader', blacksmith: 'Herrero', innkeeper: 'Posadero', guard: 'Guardia', sage: 'Sabio' })[role] || role;
    return [label, what.join(', ')].filter(Boolean).join(' · ');
  }

  // v3.9: qué se consigue en cada lugar. v3.80.2: también el camino, las escenas, las misiones, las brillantes y la Gema de temple.
  // v3.87.0 (boceto B que eligió Anibal): una fila por criatura con lo que suelta al lado,
  // otra con lo del camino y la exploración, y una última con lo que cae muy de vez en cuando. Entra sin bajar.
  const RAR_ORDER = { legendary: 5, epic: 4, rare: 3, uncommon: 2, common: 1 };
  const often = (c) => (c >= 0.35 ? 'seguido' : c >= 0.15 ? 'a veces' : c >= 0.02 ? 'raro' : 'muy raro');
  const DIM_BELOW = 0.1; // lo que cae menos que esto se ve apagado

  function lootIcon(itemId, chance, from, wanted) {
    const d = A.Inventory.resolveData(itemId);
    if (!d) return '';
    const tip = `${d.name} · ${often(chance)}${from ? ` · ${from}` : ''}${wanted ? ' · lo pide una misión' : ''}`;
    return `<span class="map3-li rarity-${U().esc(d.rarity || 'common')} ${chance < DIM_BELOW && !wanted ? 'is-dim' : ''} ${wanted ? 'is-wanted' : ''}" title="${U().esc(tip)}">${U().itemSprite(d, 18)}</span>`;
  }

  /** Lo que suelta una criatura: { itemId: chance } (con lo que pide una misión en curso). */
  function dropsOfFoe(e, wanted) {
    const out = new Map();
    const qChance = (A._pelea && A._pelea.QUEST_DROP_CHANCE) || 0.5;
    for (const dr of e.drops || []) {
      if (!dr.itemId || /^coin_/.test(dr.itemId) || !(dr.chance > 0) || !A.Inventory.resolveData(dr.itemId)) continue;
      const ch = wanted.has(dr.itemId) ? Math.max(dr.chance, qChance) : dr.chance;
      out.set(dr.itemId, Math.max(out.get(dr.itemId) || 0, ch));
    }
    for (const id of (A.Quests && A.Quests.questDropsFor ? A.Quests.questDropsFor(e.id) : [])) if (A.Inventory.resolveData(id)) out.set(id, Math.max(out.get(id) || 0, qChance));
    return out;
  }

  const sortLoot = (wanted) => (a, b) => (wanted.has(b[0]) - wanted.has(a[0])) || (b[1] - a[1]) || ((RAR_ORDER[(A.Inventory.resolveData(b[0]) || {}).rarity] || 1) - (RAR_ORDER[(A.Inventory.resolveData(a[0]) || {}).rarity] || 1));

  function zoneLootBlock(r) {
    const foes = r.type === 'safe' ? [] : A.Data.enemiesInRegion(r.id);
    const isKnown = (e) => !A.Bestiary || A.Bestiary.isKnown(e.id);
    const known = foes.filter(isKnown);
    const Q = A.Quests;
    const wanted = Q && Q.wantedItems ? Q.wantedItems() : new Set();
    const rows = [];
    // una fila por criatura
    for (const e of foes) {
      const ok = isKnown(e);
      const tl = ok && A.Encounter && A.Encounter.timeLabel ? A.Encounter.timeLabel(e) : '';
      const drops = ok ? [...dropsOfFoe(e, wanted).entries()].sort(sortLoot(wanted)) : [];
      rows.push(`
          <li class="map3-row ${ok ? '' : 'is-unknown'}">
            <span class="map3-row-spr" title="${U().esc(ok ? `${e.name}${tl ? ` · ${tl}` : ''}` : 'Todavía no la viste')}">${A.Sprites ? A.Sprites.html(e, { size: 24, silhouette: !ok }) : ''}${tl ? `<span class="map3-row-time">${U().icon(e.time === 'night' ? 'moon' : 'sun', 11)}</span>` : ''}</span>
            <span class="map3-row-name" lang="es">${ok ? U().esc(e.name) : '¿?'}${e.category === 'boss' ? '<span class="map3-row-tag">Jefe</span>' : ''}</span>
            <span class="map3-row-items">${ok ? (drops.length ? drops.map(([id, ch]) => lootIcon(id, ch, '', wanted.has(id))).join('') : '<small>no suelta nada</small>') : '<small>Todavía no la viste</small>'}</span>
          </li>`);
    }
    // lo del lugar: hallazgos fijos, el camino y las escenas al explorar
    const ground = new Map();
    const addG = (id, ch, from) => {
      if (!id || /^coin_/.test(id) || !A.Inventory.resolveData(id)) return;
      const g = ground.get(id) || { ch: 0, from: new Set() };
      g.ch = Math.max(g.ch, ch || 0); g.from.add(from); ground.set(id, g);
    };
    for (const ev of r.events || []) if (ev.type === 'find' && ev.reward) addG(ev.reward, (ev.chance || 0) / 100, 'explorando');
    const road = A.Travel && A.Travel.biomeLootFor ? A.Travel.biomeLootFor(r) : [];
    const roadTotal = road.reduce((s, e) => s + (e.weight || 1), 0) || 1;
    for (const e of road) addG(e.itemId, 0.2 * (e.weight || 1) / roadTotal, 'en el camino');
    const scenes = A.Explore && A.Explore.sceneLootFor ? A.Explore.sceneLootFor(r) : null;
    if (scenes) for (const id of scenes.items) addG(id, 0.1, 'explorando');
    if (ground.size) {
      const list = [...ground.entries()].map(([id, g]) => [id, g.ch, [...g.from].join(' y ')]).sort(sortLoot(wanted));
      rows.push(`
          <li class="map3-row is-ground">
            <span class="map3-row-spr">${U().icon('compass', 20)}</span>
            <span class="map3-row-name">Camino y explorar</span>
            <span class="map3-row-items">${list.map(([id, ch, from]) => lootIcon(id, Math.max(ch, DIM_BELOW), from, wanted.has(id))).join('')}</span>
          </li>`);
    }
    // muy de vez en cuando: las gemas de las brillantes y la Gema de temple (élite y jefes)
    const C = A.Combat || {};
    const rare = new Map();
    if (known.length) {
      if (C.shinyGemsFor) for (const e of known) if (e.category !== 'boss') for (const id of C.shinyGemsFor(e.tier)) rare.set(id, 'las brillantes');
      if (A.Data.getById('items', 'gema_temple')) rare.set('gema_temple', known.some((e) => e.category === 'boss') ? 'los jefes y las élite' : 'las élite');
    }
    if (rare.size) {
      rows.push(`
          <li class="map3-row is-rare">
            <span class="map3-row-spr">${U().icon('star', 18)}</span>
            <span class="map3-row-name">Muy raro</span>
            <span class="map3-row-items">${[...rare.entries()].map(([id, from]) => lootIcon(id, 0.005, from, wanted.has(id))).join('')}</span>
          </li>`);
    }
    if (!rows.length) return '';
    const title = !foes.length ? 'Se consigue' : r.type === 'road' ? 'En el camino y qué suelta' : 'Quién vive y qué suelta';
    return `
      <div class="map3-sec map3-who">
        <h3 class="map3-h" title="Apagado: cae poco. Pasá el mouse por un objeto para ver su nombre.">${U().icon(foes.length ? 'skulls' : 'bag', 16)}<span>${title}</span>${foes.length ? `<span class="map3-count num">${known.length}/${foes.length}</span>` : ''}</h3>
        <ul class="map3-rows">${rows.join('')}</ul>
      </div>`;
  }

  // ============================================================
  // Ficha de la zona elegida
  // ============================================================

  function panorama(id) {
    const scene = A.Atlas?.scene(id);
    return scene ? `<img class="map-panorama" width="288" height="96" alt="" src="${scene.wide}">` : '';
  }

  function cardHtml() {
    itinerary = null;
    const here = A.State.world.regionId;
    const id = selectedId || here;
    const r = A.Data.getById('regions', id);
    const cur = A.Data.getById('regions', here);
    if (!r || !cur) return '';
    const { known, visited } = knowledge();
    if (!known.has(id) && masterLine(id)) {
      // v3.21.6: la zona de tu maestro se ve aunque no hayas llegado
      return `
        <div class="map2-card map3-card is-fog-master">
          <div class="map3-top">
            <span class="map2-card-icon">${U().biomeIcon(r, 40)}</span>
            <div class="map3-top-text">
              <div class="map2-card-name">${U().esc(r.name)}</div>
              <div class="map2-card-pills"><span class="pill pill-tier">Nivel ${minLevel(r)}+</span><span class="map2-meta">Todavía no llegaste</span></div>
            </div>
          </div>
          ${masterLine(id)}
          <p class="map2-card-desc">Seguí los caminos para llegar. Está marcada en el mapa con el libro dorado.</p>
        </div>`;
    }
    if (!known.has(id)) {
      return `
        <div class="map2-card is-fog">
          <span class="map2-card-icon">${U().icon('question', 36)}</span>
          <div class="map2-card-main">
            <div class="map2-card-name">Tierras sin explorar</div>
            <p class="map2-card-desc">Nadie te contó qué hay ahí. Seguí avanzando por los caminos para descubrirlo.</p>
          </div>
        </div>`;
    }
    const reqs = requirements(r);
    const locked = reqs.some((q) => !q.met);
    const isHere = id === here;
    itinerary = isHere ? null : A.Routes.plan(here, id, known);
    const action = isHere ? A.Routes.exits(cur) : A.Routes.itinerary(itinerary);

    return `
      <div class="map2-card map3-card ${locked ? 'is-locked' : ''} ${isHere ? 'is-here' : ''}">
        <div class="map3-top">
          <span class="map2-card-icon">${U().biomeIcon(r, 40)}</span>
          <div class="map3-top-text">
            <div class="map2-card-name">${U().esc(r.name)}${isHere ? '<span class="map2-here-tag">Estás acá</span>' : ''}</div>
            <div class="map2-card-pills">
              <span class="pill ${(r.type === 'safe' || r.type === 'road') ? 'pill-safe' : 'pill-combat'}">${r.type === 'road' ? 'Segura · criaturas en el camino' : r.type === 'safe' ? 'Zona segura' : r.type === 'lair' ? `Guarida de jefe${r.altar ? ' · se invoca' : ''}` : 'Zona de peligro'}</span>
              <span class="pill pill-tier">Nivel ${minLevel(r)}+</span>
              ${visited.has(id) ? '' : '<span class="map2-meta">Sin visitar</span>'}
            </div>
          </div>
        </div>
        ${panorama(id)}
        <p class="map2-card-desc">${U().esc(r.description || '')}</p>
        ${allyLine(id)}
        ${masterLine(id)}
        ${(() => { const w = reqs.find((q) => q.warn); return w ? `<p class="map3-warn">${U().icon('skull', 16)}<span>${U().esc(w.hint)}</span></p>` : ''; })()}
        ${locked ? `<ul class="map2-reqs">${reqs.map((q) => `<li class="${q.met ? 'is-met' : ''}">${U().icon(q.met ? 'check' : 'lock', 14)}<span>${U().esc(q.label)}${q.current != null && q.target != null && !q.met ? ` (${q.current}/${q.target})` : ''}</span></li>`).join('')}</ul>` : ''}
        ${action}
        ${npcsBlock(r, visited)}
        ${zoneLootBlock(r)}
      </div>`;
  }

  // ============================================================
  // Render y eventos
  // ============================================================

  function render() {
    if (!mainEl) return;
    const w = A.State.world;
    if (!w) { mainEl.innerHTML = ''; return; }
    const cur = A.Data.getById('regions', w.regionId);
    if (!selectedId) selectedId = w.regionId;
    mainEl.innerHTML = `
      <section class="map2 map3 world-atlas">
        <header class="map2-head">
          <button class="btn-ghost map2-back" data-map-back title="Volver (Esc)">Volver</button>
          <h2 class="map2-title">${U().icon('map', 26)}<span>Mapa del reino</span></h2>
          ${A.Routes.picker(knowledge().known, w.regionId)}
          <button type="button" data-rt-home class="map2-where" title="Centrar en tu ubicación">${U().icon('pin', 18)}<span>Estás en <b>${U().esc(cur ? cur.name : '')}</b></span></button>
        </header>
        <div class="map3-body">
          <div class="map2-stage">
            ${svgHtml()}
            <button type="button" class="rt-caption" data-rt-center title="Centrar la ruta"><i></i><span data-rt-caption>Salidas directas</span></button>
            <div class="map2-zoom">
              <button data-map-zoom="in" aria-label="Acercar">+</button>
              <button data-map-zoom="out" aria-label="Alejar">−</button>
              <button data-map-zoom="fit" aria-label="Ver todo" title="Ver todo">${U().icon('map', 18)}</button>
            </div>
          </div>
          <aside class="map2-info map3-side">${cardHtml()}</aside>
        </div>
      </section>
    `;
    bind();
    fitHeight();
    fitCard();
  }

  /** v3.87.0: si la ficha no entra, se achica en pasos (descripción a 1 línea, después sin descripción) para no tener que bajar. */
  function fitCard() {
    const box = mainEl && mainEl.querySelector('.map2-info');
    const card = box && box.querySelector('.map3-card');
    if (!card) return;
    card.classList.remove('is-tight', 'is-tighter', 'atlas-short', 'atlas-compact');
    const steps = card.querySelector('.map-panorama')
      ? ['atlas-short', 'atlas-compact', 'is-tight', 'is-tighter']
      : ['is-tight', 'is-tighter'];
    for (const cls of steps) {
      if (box.scrollHeight <= box.clientHeight + 1) return;
      card.classList.add(cls);
    }
  }

  /** v3.1: el mapa ocupa justo lo que queda de pantalla (sin bajar). */
  function fitHeight() {
    const el = mainEl && mainEl.querySelector('.map3');
    if (!el) return;
    if (window.innerWidth <= 900) { el.style.height = ''; return; }
    const top = el.getBoundingClientRect().top + (window.scrollY || 0);
    el.style.height = `${Math.max(420, Math.floor(window.innerHeight - top - 22))}px`;
  }

  /** v3.1: redibuja solo el dibujo (el compañero se movió) sin perder zoom ni ficha. */
  function refreshSvg() {
    const stage = mainEl && mainEl.querySelector('.map2-stage');
    const old = stage && stage.querySelector('.map2-svg');
    if (!old) return;
    const tmp = document.createElement('div');
    tmp.innerHTML = svgHtml();
    const fresh = tmp.querySelector('.map2-svg');
    if (!fresh) return;
    old.replaceWith(fresh);
    bind(true);
  }

  /** v3.96: dónde está cada uno del grupo (lo único del grupo que muestra el mapa). */
  let lastPartyKey = '';
  function partyKey() {
    if (!A.Party || !A.Party.isActive || !A.Party.isActive()) return '';
    try { return JSON.stringify(A.Party.members().map((m) => [m.hid, m.name, m.raceId, m.level, m.regionId, m.traveling, m.together, m.online, m.look])); } catch (e) { return String(Date.now()); }
  }
  function refreshCard(keepScroll) {
    const box = mainEl && mainEl.querySelector('.map2-info');
    if (box) { const top = box.scrollTop; box.innerHTML = cardHtml(); box.scrollTop = keepScroll ? top : 0; fitCard(); }
    mainEl.querySelectorAll('.node').forEach((n) => n.classList.toggle('is-selected', n.dataset.region === selectedId));
    bindCard();
  }

  function setView(v) {
    // Para rutas largas, centrar el papel en el eje que ya entra completo.
    const minW = 820;
    const maxW = Math.max(W, H / ASP);
    const nw = Math.max(Math.min(minW, maxW), Math.min(maxW, v.w));
    const nh = nw * ASP;
    const nx = nw > W ? (W-nw)/2 : Math.max(0, Math.min(W - nw, v.x));
    const ny = nh > H ? (H-nh)/2 : Math.max(0, Math.min(H - nh, v.y));
    view = { x: nx, y: ny, w: nw, h: nh };
    const svg = mainEl && mainEl.querySelector('.map2-svg');
    if (svg) paintView(svg);
  }

  // v3.209.0 (Anibal: "el juego va muy lento"): mientras arrastrás o usás la rueda, el dibujo ya hecho
  // se corre y se agranda como una foto (no se vuelve a pintar el mapa entero en cada movimiento,
  // que tardaba ~150 ms por paso); al soltar, se dibuja una sola vez en la vista nueva.
  let shown = null; // la vista que tiene pintada el svg (su viewBox)
  let gesture = false;
  let commitTimer = null;
  function commitView(svg) {
    clearTimeout(commitTimer); commitTimer = null;
    gesture = false;
    svg = svg || (mainEl && mainEl.querySelector('.map2-svg'));
    if (!svg) return;
    svg.setAttribute('viewBox', `${view.x} ${view.y} ${view.w} ${view.h}`);
    svg.classList.remove('is-moving');
    svg.style.transform = '';
    shown = { x: view.x, y: view.y, w: view.w, h: view.h };
  }
  function paintView(svg) {
    if (!gesture || !shown) { commitView(svg); return; }
    if (!svg.classList.contains('is-moving')) svg.classList.add('is-moving');
    const rw = svg.clientWidth; const rh = svg.clientHeight;
    if (!rw || !rh) { commitView(svg); return; }
    const s = Math.min(rw / shown.w, rh / shown.h);
    const k = shown.w / view.w;
    const s2 = s * k;
    const offX = (rw - shown.w * s) / 2; const offY = (rh - shown.h * s) / 2;
    const tx = offX * (1 - k) + s2 * (shown.x - view.x);
    const ty = offY * (1 - k) + s2 * (shown.y - view.y);
    svg.style.transform = `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${k.toFixed(5)})`;
  }
  function startGesture() { gesture = true; }
  function endGesture(delay) {
    clearTimeout(commitTimer);
    commitTimer = setTimeout(() => commitView(), delay || 0);
  }

  function zoomAt(factor, cx, cy) {
    userMoved = true;
    // v3.58.1: primero el tope de acercar/alejar y con ESE factor se corre la vista
    // (antes, en el tope, el ancho no cambiaba pero la vista sí se corría a la derecha)
    const minW = 820;
    const maxW = Math.max(W, H / ASP);
    const nw = Math.max(Math.min(minW, maxW), Math.min(maxW, view.w * factor));
    const f = nw / view.w;
    if (Math.abs(f - 1) < 1e-6) return;
    setView({ x: cx - (cx - view.x) * f, y: cy - (cy - view.y) * f, w: nw, h: nw * ASP });
  }

  function svgPoint(svg, clientX, clientY) {
    // v3.209.0: el recuadro sin el corrimiento del arrastre (ver paintView)
    const box = svg.getBoundingClientRect();
    const rect = svg.style.transform && svg.parentElement
      ? (() => { const pr = svg.parentElement.getBoundingClientRect(); const l = pr.left + svg.parentElement.clientLeft; const t = pr.top + svg.parentElement.clientTop; return { left: l, top: t, width: svg.clientWidth || box.width, height: svg.clientHeight || box.height }; })()
      : box;
    const scale = Math.max(view.w / rect.width, view.h / rect.height);
    const offX = (rect.width * scale - view.w) / 2;
    const offY = (rect.height * scale - view.h) / 2;
    return { x: view.x + (clientX - rect.left) * scale - offX, y: view.y + (clientY - rect.top) * scale - offY, scale };
  }

  function select(id) {
    selectedId = id;
    refreshCard();
  }

  function travel(id, route) {
    // v3.167: con route, al llegar a cada parada se sigue solo hasta el destino
    const res = route && route.length ? A.Travel.start(id, route) : A.Travel.start(id);
    if (!res || !res.ok) {
      const box = mainEl.querySelector('.map2-info');
      // v3.9: un solo aviso (antes se repetía en cada toque) y, en grupo, el botón para separarse acá mismo
      if (box) box.querySelectorAll('.map2-error').forEach((n) => n.remove());
      if (box && res && res.error) {
        const sep = res.separable && A.Party && A.Party.separate
          ? `<button type="button" class="btn-ghost btn-sm map2-separate" data-map-separate="${U().esc(id)}">${U().icon('map', 14)}<span>Separarme y viajar solo</span></button>` : '';
        box.insertAdjacentHTML('afterbegin', `<div class="map2-error"><p>${U().esc(res.error)}</p>${sep}</div>`);
        const b = box.querySelector('[data-map-separate]');
        if (b) b.addEventListener('click', () => {
          const r = A.Party.separate();
          if (r && r.ok === false && r.error) { b.replaceWith(Object.assign(document.createElement('span'), { className: 'dim', textContent: r.error })); return; }
          b.disabled = true;
          // cuando llega la respuesta del anfitrión, sale el viaje
          let tries = 0;
          const go = () => {
            if (A.Party.guestTogether && A.Party.guestTogether()) { if (++tries < 20) setTimeout(go, 200); return; }
            travel(id, route);
          };
          setTimeout(go, 200);
        });
      }
    }
    // travel:started cierra el mapa desde el shell
  }

  function bindCard() {
    A.Routes.paint(mainEl, itinerary, A.State.world.regionId, selectedId);
    mainEl.querySelectorAll('[data-map-travel]').forEach((b) => b.addEventListener('click', () => travel(b.dataset.mapTravel, (b.dataset.mapRoute || '').split(',').filter(Boolean))));
    mainEl.querySelectorAll('[data-map-select]').forEach((b) => b.addEventListener('click', () => { select(b.dataset.mapSelect); centerRoute(); }));
  }

  function bind(svgOnly) {
    const svg = mainEl.querySelector('.map2-svg');
    if (!svgOnly) {
      mainEl.querySelector('[data-rt-pick]').addEventListener('change', e => { select(e.target.value); centerRoute(); });
      mainEl.querySelector('[data-rt-home]').addEventListener('click', () => { select(A.State.world.regionId); centerRoute(); });
      mainEl.querySelector('[data-rt-center]').addEventListener('click', centerRoute);
      mainEl.querySelector('[data-map-back]').addEventListener('click', closeMap);
      mainEl.querySelectorAll('[data-map-zoom]').forEach((b) => b.addEventListener('click', () => {
        const z = b.dataset.mapZoom;
        if (z === 'fit') { userMoved = true; setView(farView(null)); return; }
        zoomAt(z === 'in' ? 0.8 : 1.25, view.x + view.w / 2, view.y + view.h / 2);
      }));
    }
    mainEl.querySelectorAll('.node').forEach((n) => {
      n.addEventListener('click', (e) => {
        if (drag && drag.moved) return;
        e.stopPropagation();
        select(n.dataset.region);
      });
      n.addEventListener('dblclick', () => {
        const cur = A.Data.getById('regions', A.State.world.regionId);
        if (cur && (cur.connections || []).includes(n.dataset.region)) travel(n.dataset.region);
      });
      n.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(n.dataset.region); } });
    });
    if (svg) {
      svg.addEventListener('wheel', (e) => {
        e.preventDefault();
        const pt = svgPoint(svg, e.clientX, e.clientY);
        startGesture();
        zoomAt(e.deltaY > 0 ? 1.12 : 0.89, pt.x, pt.y);
        endGesture(180);
      }, { passive: false });
      svg.addEventListener('pointerdown', (e) => {
        drag = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, moved: false, id: e.pointerId };
      });
      svg.addEventListener('pointermove', (e) => {
        if (!drag || drag.id !== e.pointerId) return;
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        // 12px de tolerancia: un clic con la mano temblorosa sigue siendo un clic
        if (!drag.moved && Math.hypot(dx, dy) < 12) return;
        if (!drag.moved) { drag.moved = true; userMoved = true; startGesture(); try { svg.setPointerCapture(e.pointerId); } catch (err) {} }
        const pt = svgPoint(svg, e.clientX, e.clientY);
        setView({ x: drag.vx - dx * pt.scale, y: drag.vy - dy * pt.scale, w: view.w, h: view.h });
      });
      const end = () => { if (drag && drag.moved) endGesture(0); setTimeout(() => { drag = null; }, 0); };
      svg.addEventListener('pointerup', end);
      svg.addEventListener('pointercancel', end);
    }
    if (!svgOnly) bindCard();
    else A.Routes.paint(mainEl, itinerary, A.State.world.regionId, selectedId);
    mainEl.querySelectorAll('.node').forEach((n) => n.classList.toggle('is-selected', n.dataset.region === selectedId));
  }

  function closeMap() {
    A.State.ui.showMap = false;
    A.Bus.emit('view:changed');
  }

  const MapView = {
    mount(container) {
      mainEl = container;
      selectedId = A.State.ui.mapFocus || (A.State.world ? A.State.world.regionId : null);
      A.State.ui.mapFocus = null; // v3.21.6: "Ver en el mapa" (tu maestro)
      layout(); // v3.193.0: el tamaño del papel sale de dónde quedan los lugares
      // En pantallas chicas arranca acercado a donde estás
      view = { x: 0, y: 0, w: W, h: H };
      userMoved = false;
      const narrow = (container.clientWidth || window.innerWidth) < 640;
      const here = narrow && selectedId ? layout()[selectedId] : null;
      if (here) {
        const w = 1400; // v3.12: el mismo acercamiento de antes
        const h = w * 0.4;
        view = { x: Math.max(0, Math.min(W - w, here.x - w / 2)), y: Math.max(0, Math.min(H - h, here.y - h / 2)), w, h };
        userMoved = true;
      }
      render();
      if (!here) { // v3.14: arranca llenando el alto, centrado en donde estás
        const cur = selectedId ? layout()[selectedId] : null;
        setView(tallView(cur));
      }
      if (!escHandler) {
        escHandler = (e) => { if (e.key === 'Escape' && A.State.ui.showMap && !A.State.ui.openModal) closeMap(); };
        document.addEventListener('keydown', escHandler);
      }
      // v3.1: el compañero se mueve en el mapa; la pantalla cambia de tamaño
      lastPartyKey = partyKey();
      // v3.96: solo si cambió dónde está alguien del grupo (antes se rehacía con cualquier cosa y la ficha volvía arriba)
      if (!offParty && A.Bus) offParty = A.Bus.on('party:changed', () => {
        const key = partyKey();
        if (key === lastPartyKey) return;
        lastPartyKey = key;
        refreshSvg(); refreshCard(true);
      });
      if (!resizeHandler) { resizeHandler = () => { fitHeight(); syncAspect(); fitCard(); }; window.addEventListener('resize', resizeHandler); }
      // v3.19.1: cuando termina de acomodarse la pantalla, la vista toma la forma justa
      requestAnimationFrame(() => syncAspect());
      setTimeout(() => syncAspect(), 350);
    },
    unmount() {
      clearTimeout(commitTimer); commitTimer = null; gesture = false; // v3.209.0
      if (escHandler) { document.removeEventListener('keydown', escHandler); escHandler = null; }
      if (offParty) { offParty(); offParty = null; }
      if (resizeHandler) { window.removeEventListener('resize', resizeHandler); resizeHandler = null; }
      if (mainEl) mainEl.innerHTML = '';
    },
    route,
    // v3.12: el editor usa el mismo tamaño de mapa
    get W() { return W; }, get H() { return H; }, CENTER, layout, bgHtml: () => (A.MapLands ? A.MapLands.html(layout(), A.Data.regions, W, H) : ''),
  };

  A.Views = A.Views || {};
  A.Views.Map = MapView;
})(window.Aventurs);
