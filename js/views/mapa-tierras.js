/* ============================================================
   v3.40: las tierras del mapa, dibujadas alrededor de los lugares.
   ------------------------------------------------------------
   Cada lugar pertenece a una tierra (Tierras Bajas, Altas, el Mar,
   el Cielo, el Espacio, el Infierno, el Pasado y el Futuro).
   La forma de cada tierra sale de dónde están sus lugares y sus
   caminos: nada de rectángulos. Entre dos tierras se dibuja la
   frontera; alrededor de todo, la costa y el mar.
   ============================================================ */
(function (A) {
  'use strict';

  /** A qué tierra pertenece cada lugar (lo que no está acá es de las Tierras Bajas, o de su vecino). */
  const TERR = {
    sea: ['mar_calaveras', 'mar_niebla', 'alta_mar', 'abismo_marino', 'fosa_leviatan', 'remolino_kraken', 'altar_cthulhu', 'bahia_abismo'],
    high: ['lago_hidra', 'trono_alamuerte', 'monte_titan', 'paso_bruma', 'bastion_alba', 'bosque_petreo', 'tundra_eterna',
      'cienaga_primordial', 'ruinas_celestes', 'desierto_cristal', 'abismo_sombras', 'cumbre_mundo', 'fin_mundo', 'nido_fenix',
      'trono_escarcha', 'forja_primordial', 'palacio_sombras', 'trono_vacio', 'sueno_esmeralda', 'cumbre_tormenta', 'linde_sueno',
      'picos_dragon', 'grieta_futuro'],
    sky: ['puertas_cielo', 'arcangeles', 'principados', 'potestades', 'virtudes',
      'salones_luz', 'tronos', 'querubines', 'empireo', 'cuna_sol'],
    space: ['camino_estrellas', 'luna_rota', 'nave_nodriza', 'nucleo_colmena', 'estacion_abandonada', 'hangar_ruinas', 'conductos_ventilacion', 'laboratorio_contaminado', 'camara_huevos', 'nido_parasitario', 'planeta_caceria', 'selva_cristal', 'barranco_huesos', 'cementerio_trofeos', 'altar_sangre', 'templo_cazador', 'puerto_orbital', 'campo_drones', 'torre_enlace', 'criaderos', 'observatorio_abandonado', 'estacion_cuarentena', 'senal_perdida', 'eclipse_perpetuo', 'fragmento_realidad', 'ojo_del_universo', 'orbita_marte', 'colonia_ares', 'canales_marte', 'minas_fobos', 'ciudad_marciana', 'trono_marte'],
    hell: ['rio_estigia', 'circulo_pecados', 'ciudad_dite', 'trono_satanas', 'circ_lujuria', 'circ_gula', 'circ_avaricia', 'circ_ira', 'circ_pereza', 'circ_envidia', 'circ_soberbia'], // v3.209.0: los siete círculos
    past: ['campamento_ambar', 'selva_helechos', 'pantano_brea', 'valle_volcanes', 'nido_tirano'],
    future: ['refugio_resistencia', 'ciudad_ruinas', 'fabrica_infinita', 'torre_datos', 'nucleo_omega'],
    isla: ['aldea_muralla', 'selva_colosal', 'cienaga_huesos', 'crater_luminoso', 'costa_titanes', 'cumbre_simio'], // v3.81 (v3.83: la Bahía del Abismo es mar)
    void: ['umbral_vacio', 'faro_vacio', 'islas_deriva', 'jardin_ecos', 'mar_nada', 'corazon_vacio', 'nido_tejedora', 'fondo_nada', 'cuna_silencio'], // v3.184
    nacar: ['campana_nacar', 'ciudad_nacar', 'bosque_kelp', 'jardines_coral', 'ruinas_hundidas', 'fosa_tinta', 'chimeneas_hirvientes', 'torre_hundida', 'palacio_ahogado', 'ojo_marea'], // v3.190
    garden: ['puerta_jardin', 'aldea_dedal', 'pastizal_alto', 'huerta_titanes', 'estanque_rocio', 'lecho_titanes', 'hormiguero_rojo', 'nenufar_sapo', 'almohada_titan'], // v3.190
    ginnunga: ['ginnungagap', 'hrafnvik', 'niflheim', 'muspelheim', 'raices_yggdrasil', 'glaciar_jotnar', 'forja_muspel', 'pozo_hvergelmir'], // v3.193
    asgard: ['copa_eterna', 'santuario_vanir', 'palacio_luz', 'gran_forja_enana', 'camara_destino', 'torre_vigilante', 'salon_caidos', 'trono_dioses',
    'puertas_valhalla', 'pozo_wyrd', 'vanaheim', 'yggdrasil', 'alfheim', 'nidavellir', 'bifrost', 'valhalla', 'asgard', 'jarnvidr', 'mar_midgard', 'isla_lyngvi', 'abrazo_serpiente', 'campo_vigrid'], // v3.193
    camelot: ['camino_camelot', 'camelot', 'campos_torneo', 'bosque_brocelianda', 'capilla_verde', 'lago_dama', 'colinas_gales', 'pozo_vortigern', 'tierra_baldia', 'abadia_glaston', 'castillo_grial', 'brumas_avalon', 'torre_morgana', 'llanura_camlann', 'campo_camlann'], // v3.198
    mirror: ['villa_azogue', 'bosque_reves', 'ciudad_reves', 'laberinto_espejos', 'mar_vidrio', 'jardines_reina', 'galeria_caras', 'grieta_vidrio', 'trono_reves'], // v3.192
  };
  const NAMES = {
    low: 'Tierras Bajas', high: 'Tierras Altas', sea: 'Mar del Sur', sky: 'El Cielo',
    space: 'El Espacio', hell: 'El Infierno', past: 'El Pasado', future: 'El Futuro', isla: 'Isla Calavera', void: 'El Vacío', nacar: 'Reino de Nácar', garden: 'Jardín de los Titanes', ginnunga: 'Ginnungagap', asgard: 'Asgard', mirror: 'El Otro Lado', camelot: 'Reino de Camelot',
  };
  // Los mundos insulares conservan sus rutas, pero el paisaje deja agua alrededor.
  const ISLANDS = new Set(['isla', 'past', 'future', 'mirror', 'garden', 'sky', 'space', 'void', 'hell']);
  // Ginnungagap y Asgard comparten una isla al otro lado del estrecho.
  const nordic = t => t === 'ginnunga' || t === 'asgard';
  const acrossSea = (a, b) => a !== b && (ISLANDS.has(a) || ISLANDS.has(b) || nordic(a) !== nordic(b));
  const ORDER = ['sea', 'low', 'high', 'sky', 'space', 'hell', 'past', 'future', 'isla', 'void', 'nacar', 'garden', 'ginnunga', 'asgard', 'mirror', 'camelot'];
  const OF = {};
  for (const t of Object.keys(TERR)) for (const id of TERR[t]) OF[id] = t;

  /** La tierra de cada lugar del mapa (los nuevos del editor: la de su vecino). */
  function territories(regions) {
    const seed = new Set(((A.Seed && A.Seed.regions) || []).map((r) => r.id));
    const out = {};
    for (const r of regions) if (OF[r.id] || seed.has(r.id)) out[r.id] = OF[r.id] || 'low';
    for (let pass = 0; pass < 4; pass++) {
      for (const r of regions) {
        if (out[r.id]) continue;
        const n = (r.connections || []).find((c) => out[c]);
        if (n) out[r.id] = out[n];
        else if (pass === 3) out[r.id] = 'low';
      }
    }
    return out;
  }

  function seeded(seed) {
    let s = seed || 1;
    return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  }
  /** Ruido suave (para que las costas y fronteras ondulen). */
  function makeNoise(seed) {
    const rnd = seeded(seed);
    const N = 64; const tab = [];
    for (let i = 0; i < N * N; i++) tab.push(rnd() * 2 - 1);
    const at = (i, j) => tab[((j % N + N) % N) * N + ((i % N + N) % N)];
    const sm = (t) => t * t * (3 - 2 * t);
    const one = (x, y) => {
      const i = Math.floor(x); const j = Math.floor(y); const fx = sm(x - i); const fy = sm(y - j);
      const a = at(i, j) + (at(i + 1, j) - at(i, j)) * fx;
      const b = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * fx;
      return a + (b - a) * fy;
    };
    return (x, y) => 0.65 * one(x / 230, y / 230) + 0.35 * one(x / 80 + 17, y / 80 + 31);
  }

  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax; const dy = by - ay;
    const L = dx * dx + dy * dy || 1;
    let t = ((px - ax) * dx + (py - ay) * dy) / L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const qx = ax + dx * t - px; const qy = ay + dy * t - py;
    return Math.sqrt(qx * qx + qy * qy);
  }

  /** Las líneas donde el campo pasa por cero (cuadrados que marchan), unidas en vueltas. */
  function contours(F, nx, ny, G) {
    const segs = [];
    const P = (i, j) => F[j * nx + i];
    const lerp = (a, b) => a / (a - b);
    for (let j = 0; j < ny - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        const a = P(i, j); const b = P(i + 1, j); const c = P(i + 1, j + 1); const d = P(i, j + 1);
        const k = (a > 0 ? 8 : 0) | (b > 0 ? 4 : 0) | (c > 0 ? 2 : 0) | (d > 0 ? 1 : 0);
        if (k === 0 || k === 15) continue;
        // puntos en los lados: arriba (a-b), derecha (b-c), abajo (d-c), izquierda (a-d)
        const top = () => [`h${i},${j}`, (i + lerp(a, b)) * G, j * G];
        const right = () => [`v${i + 1},${j}`, (i + 1) * G, (j + lerp(b, c)) * G];
        const bot = () => [`h${i},${j + 1}`, (i + lerp(d, c)) * G, (j + 1) * G];
        const left = () => [`v${i},${j}`, i * G, (j + lerp(a, d)) * G];
        const add = (p, q) => segs.push([p, q]);
        const mid = (a + b + c + d) / 4 > 0;
        switch (k) {
          case 1: case 14: add(left(), bot()); break;
          case 2: case 13: add(bot(), right()); break;
          case 3: case 12: add(left(), right()); break;
          case 4: case 11: add(top(), right()); break;
          case 6: case 9: add(top(), bot()); break;
          case 7: case 8: add(left(), top()); break;
          case 5: if (mid) { add(left(), top()); add(bot(), right()); } else { add(left(), bot()); add(top(), right()); } break;
          case 10: if (mid) { add(top(), right()); add(left(), bot()); } else { add(left(), top()); add(bot(), right()); } break;
          default: break;
        }
      }
    }
    // unir los pedacitos por sus puntas
    const byKey = new Map();
    segs.forEach((s, n) => { for (const p of s) { const l = byKey.get(p[0]) || []; l.push(n); byKey.set(p[0], l); } });
    const used = new Uint8Array(segs.length);
    const loops = [];
    for (let n0 = 0; n0 < segs.length; n0++) {
      if (used[n0]) continue;
      used[n0] = 1;
      const pts = [segs[n0][0], segs[n0][1]];
      let guard = 0;
      while (guard++ < 100000) {
        const end = pts[pts.length - 1];
        const next = (byKey.get(end[0]) || []).find((m) => !used[m]);
        if (next == null) break;
        used[next] = 1;
        const s = segs[next];
        const other = s[0][0] === end[0] ? s[1] : s[0];
        if (other[0] === pts[0][0]) break;
        pts.push(other);
      }
      if (pts.length >= 12) loops.push(pts.map((p) => [p[1], p[2]]));
    }
    return loops;
  }

  /** Camino SVG suave y cerrado por los puntos de una vuelta. */
  function loopD(pts) {
    const q = pts;
    const n = q.length;
    if (n < 3) return '';
    const m = (i) => [(q[i % n][0] + q[(i + 1) % n][0]) / 2, (q[i % n][1] + q[(i + 1) % n][1]) / 2];
    let d = `M ${m(0)[0].toFixed(0)} ${m(0)[1].toFixed(0)}`;
    for (let i = 1; i <= n; i++) {
      const c = q[i % n]; const e = m(i);
      d += ` Q ${c[0].toFixed(0)} ${c[1].toFixed(0)} ${e[0].toFixed(0)} ${e[1].toFixed(0)}`;
    }
    return `${d} Z`;
  }

  const G = 19; // tamaño de la grilla
  const RAD = { node: 167, road: 133, seaNode: 215, seaRoad: 120 };
  const AMP = 92; // cuánto ondulan las orillas
  const FAR = 300;

  /** Calcula las tierras: campo de cada una, contornos y lugares para el nombre y los dibujitos. */
  function compute(pos, regions, W, H) {
    const terr = territories(regions);
    const used = ORDER.filter((t) => regions.some((r) => terr[r.id] === t && pos[r.id]));
    const ti = Object.fromEntries(used.map((t, i) => [t, i]));
    const T = used.length;
    // lo que forma cada tierra: sus lugares y la mitad de cada camino que sale de ellos
    const feats = used.map(() => []);

    const seen = new Set();
    for (const r of regions) {
      const p = pos[r.id]; if (!p) continue;
      if (p.atlas) continue; // La isla espacial ya incluye su costa.
      const t = ti[terr[r.id]];
      const sea = terr[r.id] === 'sea';
      feats[t].push({ x: p.x, y: p.y, rad: sea ? RAD.seaNode : RAD.node });
      for (const c of r.connections || []) {
        const q = pos[c]; if (!q) continue;
        const key = [r.id, c].sort().join('|');
        if (seen.has(key)) continue;
        seen.add(key);
        const o = regions.find((x) => x.id === c);
        const len = Math.hypot(p.x - q.x, p.y - q.y);
        // v3.199.0 (Anibal: uniones naturales, como Tierras Altas y Bajas): entre dos tierras distintas
        // hay un paso de tierra (v3.200.0: cortito, porque map.js pega cada mundo al suyo); adentro de una tierra, los caminos largos no.
        if (acrossSea(terr[r.id], terr[c])) continue;
        const cross = terr[r.id] !== terr[c];
        if (!cross && (r.portal || (o && o.portal)) && len > 600) continue;
        if (len > (cross ? 700 : 1100)) continue; // v3.200.0: un paso largo entre tierras se veía como un brazo; los mundos ya se tocan
        const mx = (p.x + q.x) / 2; const my = (p.y + q.y) / 2;
        const tc = ti[terr[c]];
        const seaC = terr[c] === 'sea';
        feats[t].push({ ax: p.x, ay: p.y, bx: mx, by: my, rad: sea ? RAD.seaRoad : cross ? (len > 480 ? 62 : 166) : RAD.road });
        feats[tc].push({ ax: mx, ay: my, bx: q.x, by: q.y, rad: seaC ? RAD.seaRoad : cross ? (len > 480 ? 62 : 166) : RAD.road });
      }
    }
    // La meseta septentrional es paisaje. No agrega destinos, rutas ni
    // condiciones de viaje. Si el editor movió Asgard, respetar el espacio
    // disponible sin cubrir otro reino o cortar el dibujo con el marco.
    const a = pos.asgard;
    const north = a && ti.asgard != null && a.y > 1440 && W - a.x > 1010 &&
      !regions.some(r => {
        const p = pos[r.id];
        return p && terr[r.id] !== 'asgard' && p.x > a.x - 640 && p.x < a.x + 1190 &&
          p.y > a.y - 1630 && p.y < a.y - 150;
      });
    if (north) {
      const ridge = [
        [-260,-1050,211], [40,-1140,247], [355,-1150,226], [638,-980,290],
        [-205,-745,254], [170,-775,333], [511,-663,285], [741,-508,186],
        [-197,-444,220], [30,-430,215], [335,-439,236], [570,-335,225]
      ];
      for (const [dx, dy, rad] of ridge) feats[ti.asgard].push({x:a.x+dx, y:a.y+dy, rad});
    }
    const heaven = pos.puertas_cielo?.heaven;
    if (heaven) {
      for (const [dx,dy,rad] of [[345,441,199],[503,336,171],[700,333,205],
        [913,290,177],[1059,454,226],[926,674,179],[656,704,196],[400,740,170]]) {
        feats[ti.sky].push({x:heaven.x+dx, y:heaven.y+dy, rad});
      }
    }
    const crater = pos.rio_estigia?.crater;
    if (crater) {
      // Misma costa irregular que las demás islas, con la cuenca cerrada.
      for (const [dx,dy,rad] of [
        [235,310,210],[416,200,240],[650,210,278],[864,170,220],
        [1044,351,208],[938,510,219],[669,468,333],[390,491,235],[249,520,156],
      ]) feats[ti.hell].push({x:crater.x+dx,y:crater.y+dy,rad});
    }
    for (const l of feats) {
      for (const f of l) {
        if (f.ax != null) { f.x0 = Math.min(f.ax, f.bx); f.x1 = Math.max(f.ax, f.bx); f.y0 = Math.min(f.ay, f.by); f.y1 = Math.max(f.ay, f.by); }
        else { f.x0 = f.x1 = f.x; f.y0 = f.y1 = f.y; }
      }
    }
    const nx = Math.ceil(W / G) + 1; const ny = Math.ceil(H / G) + 1;
    // Relieve compartido por los reinos vecinos. Las tres escalas forman
    // penínsulas, caletas y pequeñas irregularidades sobre la misma costa.
    const relief = makeNoise(395);
    const noises = used.map((t, i) => makeNoise(4001 + i * 97));
    const D = used.map(() => new Float32Array(nx * ny));
    const terrain = new Float32Array(nx * ny);
    const nodeD = new Float32Array(nx * ny);
    const roadD = new Float32Array(nx * ny);
    // Cada lugar solo afecta a su vecindad. Las distancias de caminos
    // y pueblos se reutilizan para dejar libres los rótulos.
    nodeD.fill(FAR);
    roadD.fill(FAR);
    for (let t = 0; t < T; t++) {
      const field = D[t];
      field.fill(FAR);
      for (const f of feats[t]) {
        const reach = FAR + f.rad;
        const left = Math.max(1, Math.floor((f.x0 - reach) / G));
        const right = Math.min(nx - 2, Math.ceil((f.x1 + reach) / G));
        const top = Math.max(1, Math.floor((f.y0 - reach) / G));
        const bottom = Math.min(ny - 2, Math.ceil((f.y1 + reach) / G));
        const distances = f.ax != null ? roadD : nodeD;
        for (let j = top; j <= bottom; j++) {
          for (let i = left; i <= right; i++) {
            const x = i * G, y = j * G, k = j * nx + i;
            const d = f.ax != null ? segDist(x, y, f.ax, f.ay, f.bx, f.by) : Math.hypot(x - f.x, y - f.y);
            if (d < distances[k]) distances[k] = d;
            if (d - f.rad < field[k]) field[k] = d - f.rad;
          }
        }
      }
    }
    for (let j = 1; j < ny - 1; j++) {
      for (let i = 1; i < nx - 1; i++) {
        const x = i * G, y = j * G;
        terrain[j * nx + i] = AMP * relief(x * .72, y * .72)
          + 49 * relief(x * 2.4, y * 2.4) + 29 * relief(x * 6, y * 6);
      }
    }
    // Promediar el campo de distancias antes de recortar. Así los pueblos
    // y cruces no dejan una sucesión de círculos sobre la orilla.
    const tmp = new Float32Array(nx * ny);
    for (let t = 0; t < T; t++) {
      const field = D[t];
      const radius = 5;
      for (let y = 1; y < ny - 1; y++) {
        for (let x = 1; x < nx - 1; x++) {
          const k = y * nx + x;
          let sum = 0;
          for (let d = -radius; d <= radius; d++) {
            sum += field[y * nx + Math.max(1, Math.min(nx - 2, x + d))];
          }
          tmp[k] = sum / (2 * radius + 1);
        }
      }
      for (let y = 1; y < ny - 1; y++) {
        for (let x = 1; x < nx - 1; x++) {
          const k = y * nx + x;
          if (field[k] > 145) continue;
          let sum = 0;
          for (let d = -radius; d <= radius; d++) {
            sum += tmp[Math.max(1, Math.min(ny - 2, y + d)) * nx + x];
          }
          const base = sum / (2 * radius + 1) - 28;
          const detail = noises[t](x * G * 3, y * G * 3) * 24;
          const rough = base + terrain[k] + detail;
          // Mantener tierra en los pasos y evitar que la costa invada otra isla.
          const blend = Math.min(1, nodeD[k] / 105);
          field[k] += blend * Math.max(-70, Math.min(67, rough - field[k]));
        }
      }
    }
    // campo de cada tierra: positivo adentro (cerca de lo suyo y más cerca de lo suyo que de lo ajeno)
    const F = used.map(() => new Float32Array(nx * ny));
    const coast = new Float32Array(nx * ny);
    const seaI = ti.sea;
    for (let k = 0; k < nx * ny; k++) {
      let c = -1e9;
      for (let t = 0; t < T; t++) {
        let other = 1e9;
        for (let u = 0; u < T; u++) if (u !== t && D[u][k] < other) other = D[u][k];
        const v = Math.min((other - D[t][k]) / 2, -D[t][k]);
        F[t][k] = v;
        // Una frontera entre dos tierras es interior, nunca una costa.
        if (t !== seaI) {
          const land = -D[t][k];
          c = Math.max(c, seaI == null ? land : Math.min(land, (D[seaI][k] + land) / 2));
        }
      }
      coast[k] = c;
    }
    const out = { used, nx, ny, F, nodeD, roadD, terr, north };
    out.loops = used.map((t, i) => contours(F[i], nx, ny, G));
    out.coast = contours(coast, nx, ny, G);
    out.coastF = coast;
    return out;
  }

  // v3.228.0 (Anibal: "sacá esas líneas de los laterales del mapa"): el mar sigue más allá del borde,
  // así al ver todo el mapa no quedan franjas oscuras a los costados.
  const SEA_PAD = 20000;
  const DEFS = `
    <linearGradient id="mt-ocean" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="__H__">
      <stop offset="0%" stop-color="#a9c3bf"/><stop offset="100%" stop-color="#7fa2a3"/>
    </linearGradient>
    <linearGradient id="mt-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fffaf0"/><stop offset="100%" stop-color="#d7ebf5"/>
    </linearGradient>
    <linearGradient id="mt-space" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#2e2756"/><stop offset="100%" stop-color="#16112e"/>
    </linearGradient>
    <linearGradient id="mt-hell" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#9a4a2a"/><stop offset="100%" stop-color="#5a1a10"/>
    </linearGradient>
    <linearGradient id="mt-past" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#8fb25a"/><stop offset="100%" stop-color="#5f8a3e"/>
    </linearGradient>
    <linearGradient id="mt-future" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#4a5262"/><stop offset="100%" stop-color="#262b36"/>
    </linearGradient>
    <linearGradient id="mt-isla" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#6f8f4a"/><stop offset="100%" stop-color="#3f5a30"/>
    </linearGradient>
    <radialGradient id="mt-void" cx="0.5" cy="0.5" r="0.7">
      <stop offset="0%" stop-color="#05030a"/><stop offset="100%" stop-color="#2a1a42"/>
    </radialGradient>
    <linearGradient id="mt-nacar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#3f7d8c"/><stop offset="100%" stop-color="#173a4a"/>
    </linearGradient>
    <linearGradient id="mt-garden" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#8ab858"/><stop offset="100%" stop-color="#5a8a3a"/>
    </linearGradient>
    <linearGradient id="mt-ginnunga" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#9ab8cc"/><stop offset="48%" stop-color="#5a6070"/><stop offset="100%" stop-color="#a8482a"/>
    </linearGradient>
    <linearGradient id="mt-asgard" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f0dc98"/><stop offset="100%" stop-color="#c8a454"/>
    </linearGradient>
    <linearGradient id="mt-camelot" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#a8b8d8"/><stop offset="100%" stop-color="#7a8cb8"/>
    </linearGradient>
    <linearGradient id="mt-mirror" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#9aa4b8"/><stop offset="50%" stop-color="#c8d0de"/><stop offset="100%" stop-color="#7a7e98"/>
    </linearGradient>`;
  const FILL = {
    low: '#ecdcae', high: '#d9bf8d', sea: '#6e9799', sky: 'url(#mt-sky)', space: 'url(#mt-space)',
    hell: 'url(#mt-hell)', past: 'url(#mt-past)', future: 'url(#mt-future)', isla: 'url(#mt-isla)', void: 'url(#mt-void)', nacar: 'url(#mt-nacar)', garden: 'url(#mt-garden)', ginnunga: 'url(#mt-ginnunga)', asgard: 'url(#mt-asgard)', mirror: 'url(#mt-mirror)', camelot: 'url(#mt-camelot)',
  };
  const BAND = { low: '#c9b27a', high: '#a8875a', sea: '#4e7779', sky: '#a9c9dc', space: '#7466b0', hell: '#d0703c', past: '#4d7a2c', future: '#7d8aa3', isla: '#2f4426', void: '#8a5ad0', nacar: '#e8e0f0', garden: '#3f6a2a', ginnunga: '#2a3040', asgard: '#8a6a2a', mirror: '#e8eef8', camelot: '#34406a' };

  /** Dibujitos de cada tierra, en x,y. */
  function art(t, x, y, rnd) {
    const f = (v) => v.toFixed(0);
    switch (t) {
      case 'sky': return `<path class="mt-cloud" d="M ${f(x - 26)} ${f(y + 8)} a 10 10 0 0 1 10 -12 a 13 13 0 0 1 23 -3 a 10 10 0 0 1 18 9 a 7 7 0 0 1 1 6 Z"/>`;
      case 'space': return `<circle class="mt-star" cx="${f(x)}" cy="${f(y)}" r="${rnd() < 0.2 ? 2.2 : 1.2}"/><circle class="mt-star" cx="${f(x + 14 + rnd() * 20)}" cy="${f(y - 10 + rnd() * 20)}" r="1"/>`;
      case 'hell': return `<path class="mt-ember" d="M ${f(x - 5)} ${f(y + 5)} q -2 -8 3 -12 q 0 6 4 6 q 2 -4 1 -7 q 6 6 2 13 Z"/>`;
      case 'past': return rnd() < 0.3
        ? `<path class="mt-volc" d="M ${f(x - 22)} ${f(y + 12)} L ${f(x - 5)} ${f(y - 12)} L ${f(x + 5)} ${f(y - 12)} L ${f(x + 22)} ${f(y + 12)} Z"/><path class="mt-smoke" d="M ${f(x)} ${f(y - 14)} q -6 -8 0 -14 q 6 -6 0 -12"/>`
        : `<path class="mt-fern" d="M ${f(x)} ${f(y + 8)} q -2 -10 -9 -14 M ${f(x)} ${f(y + 8)} q 2 -12 9 -15 M ${f(x)} ${f(y + 8)} l 0 -16"/>`;
      case 'future': { const h = 30 + rnd() * 30; return `<rect class="mt-tower" x="${f(x - 8)}" y="${f(y - h)}" width="16" height="${f(h)}"/><rect class="mt-lit" x="${f(x - 3)}" y="${f(y - h + 7)}" width="3" height="3"/><rect class="mt-lit" x="${f(x + 1)}" y="${f(y - h + 18)}" width="3" height="3"/>`; }
      case 'isla': return rnd() < 0.25 // v3.81: montañas con forma de calavera y palmeras
        ? `<path class="mt-volc" d="M ${f(x - 20)} ${f(y + 12)} Q ${f(x - 18)} ${f(y - 16)} ${f(x)} ${f(y - 16)} Q ${f(x + 18)} ${f(y - 16)} ${f(x + 20)} ${f(y + 12)} Z"/><circle class="mt-skull" cx="${f(x - 6)}" cy="${f(y - 4)}" r="3.5"/><circle class="mt-skull" cx="${f(x + 6)}" cy="${f(y - 4)}" r="3.5"/>`
        : `<path class="mt-fern" d="M ${f(x)} ${f(y + 10)} q 2 -10 0 -18 M ${f(x)} ${f(y - 8)} q -7 -3 -11 3 M ${f(x)} ${f(y - 8)} q 7 -3 11 3 M ${f(x)} ${f(y - 8)} q -3 -6 -8 -7 M ${f(x)} ${f(y - 8)} q 3 -6 8 -7"/>`;
      case 'void': return rnd() < 0.3 // v3.184: grietas violetas en la nada
        ? `<path d="M ${f(x - 14)} ${f(y + 6)} l 8 -6 l 4 4 l 9 -10" fill="none" stroke="#a070e0" stroke-width="2" opacity="0.8"/>`
        : `<circle class="mt-star" cx="${f(x)}" cy="${f(y)}" r="${rnd() < 0.2 ? 1.8 : 1}" style="fill:#c8a8ff"/>`;
      case 'nacar': return rnd() < 0.35 // v3.190: corales y burbujas bajo el mar
        ? `<path d="M ${f(x)} ${f(y + 10)} l 0 -10 l -6 -6 M ${f(x)} ${f(y)} l 6 -8 M ${f(x + 3)} ${f(y - 4)} l 5 1" fill="none" stroke="#f08a7a" stroke-width="2.2" stroke-linecap="round" opacity="0.85"/>`
        : `<circle cx="${f(x)}" cy="${f(y)}" r="${rnd() < 0.3 ? 2.6 : 1.5}" fill="none" stroke="#d8f0ff" stroke-width="1" opacity="0.7"/>`;
      case 'garden': { // v3.190: pasto gigante y flores grandes como árboles
        const r = rnd();
        if (r < 0.45) return `<path d="M ${f(x - 6)} ${f(y + 8)} q 1 -12 -4 -20 M ${f(x)} ${f(y + 8)} q 0 -14 3 -24 M ${f(x + 6)} ${f(y + 8)} q 2 -10 7 -16" fill="none" stroke="#2f5a20" stroke-width="2"/>`;
        if (r < 0.75) return `<path d="M ${f(x)} ${f(y + 10)} L ${f(x)} ${f(y - 6)}" stroke="#3f6a2a" stroke-width="2"/><circle cx="${f(x)}" cy="${f(y - 8)}" r="5" fill="${rnd() < 0.5 ? '#f0e0f0' : '#f0c040'}" stroke="#a07040" stroke-width="1"/><circle cx="${f(x)}" cy="${f(y - 8)}" r="1.8" fill="#c08020"/>`;
        return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="9" ry="4" fill="#4a8a3a" stroke="#2f5a20" stroke-width="1"/>`;
      }
      case 'ginnunga': { // v3.193: escarcha de un lado, brasas del otro (el abismo de antes de todo)
        const r = rnd();
        if (r < 0.4) return `<path d="M ${f(x - 5)} ${f(y)} L ${f(x + 5)} ${f(y)} M ${f(x)} ${f(y - 5)} L ${f(x)} ${f(y + 5)} M ${f(x - 3.5)} ${f(y - 3.5)} L ${f(x + 3.5)} ${f(y + 3.5)} M ${f(x - 3.5)} ${f(y + 3.5)} L ${f(x + 3.5)} ${f(y - 3.5)}" stroke="#eaf6ff" stroke-width="1.3" opacity="0.8"/>`;
        if (r < 0.75) return `<circle cx="${f(x)}" cy="${f(y)}" r="${rnd() < 0.4 ? 2.4 : 1.4}" fill="#ff8a3a" opacity="0.75"/>`;
        return `<path d="M ${f(x - 10)} ${f(y + 6)} L ${f(x - 3)} ${f(y - 10)} L ${f(x + 2)} ${f(y - 2)} L ${f(x + 10)} ${f(y + 6)} Z" fill="#3a3e4a" stroke="#1e2028" stroke-width="1" opacity="0.8"/>`;
      }
      case 'asgard': { // v3.193: nubes doradas y piedras con runas
        const r = rnd();
        if (r < 0.45) return `<path d="M ${f(x - 12)} ${f(y)} q 4 -7 10 -3 q 5 -6 11 0 q 6 0 4 5 Z" fill="#fff8e0" stroke="#c8a454" stroke-width="1" opacity="0.8"/>`;
        if (r < 0.8) return `<rect x="${f(x - 3)}" y="${f(y - 8)}" width="6" height="12" rx="2" fill="#b89a5a" stroke="#6a5020" stroke-width="1"/><path d="M ${f(x)} ${f(y - 5)} L ${f(x)} ${f(y + 1)} M ${f(x)} ${f(y - 4)} l 2 2" stroke="#4ac0e0" stroke-width="1"/>`;
        return `<circle cx="${f(x)}" cy="${f(y)}" r="1.6" fill="#fff4b0" opacity="0.9"/>`;
      }
      case 'camelot': { // v3.198: torrecitas de piedra con techo azul, robles y colinas (tierra azul de estandarte)
        const r = rnd();
        if (r < 0.2) return `<rect x="${f(x - 3)}" y="${f(y - 10)}" width="6" height="13" fill="#e8e4d8" stroke="#6a6458" stroke-width="1"/><path d="M ${f(x - 4)} ${f(y - 10)} L ${f(x)} ${f(y - 16)} L ${f(x + 4)} ${f(y - 10)} Z" fill="#4a6aa8" stroke="#2a3a6a" stroke-width="1"/>`;
        if (r < 0.6) return `<circle cx="${f(x)}" cy="${f(y - 4)}" r="6" fill="#4a7a4a" stroke="#2a4a2a" stroke-width="1"/><path d="M ${f(x)} ${f(y + 2)} L ${f(x)} ${f(y + 7)}" stroke="#5a4028" stroke-width="2"/>`;
        return `<path class="mt-hill" d="M ${f(x - 12)} ${f(y + 5)} q 12 -12 24 0"/>`;
      }
      case 'mirror': return rnd() < 0.4 // v3.192: espejitos y árboles al revés
        ? `<path d="M ${f(x)} ${f(y - 12)} l 6 8 l -6 8 l -6 -8 Z" fill="rgba(245,248,255,0.55)" stroke="#6a7290" stroke-width="1.2"/>`
        : `<path d="M ${f(x)} ${f(y - 10)} l 0 12 M ${f(x)} ${f(y + 2)} l -6 6 M ${f(x)} ${f(y + 2)} l 6 6 M ${f(x)} ${f(y - 10)} l -5 -4 M ${f(x)} ${f(y - 10)} l 5 -4" fill="none" stroke="#5a6078" stroke-width="1.6" opacity="0.8"/>`;
      case 'sea': return `<path class="mt-wave" d="M ${f(x - 20)} ${f(y)} q 10 -8 20 0 t 20 0"/>`;
      case 'high': return rnd() < 0.5
        ? `<path class="mt-peak" d="M ${f(x - 18)} ${f(y + 10)} L ${f(x)} ${f(y - 14)} L ${f(x + 18)} ${f(y + 10)}"/><path class="mt-snow" d="M ${f(x - 6)} ${f(y - 6)} L ${f(x)} ${f(y - 14)} L ${f(x + 6)} ${f(y - 6)}"/>`
        : `<path class="mt-hill" d="M ${f(x - 16)} ${f(y + 6)} q 16 -18 32 0"/>`;
      default: return rnd() < 0.5
        ? `<path class="mt-grass" d="M ${f(x - 6)} ${f(y)} l 3 -7 M ${f(x)} ${f(y)} l 0 -9 M ${f(x + 6)} ${f(y)} l -3 -7"/>`
        : `<path class="mt-hill" d="M ${f(x - 14)} ${f(y + 5)} q 14 -14 28 0"/>`;
    }
  }
  const DENSITY = { low: 0.035, high: 0.05, sea: 0.05, sky: 0.08, space: 0.22, hell: 0.1, past: 0.12, future: 0.09, isla: 0.12, void: 0.2, nacar: 0.16, garden: 0.14, ginnunga: 0.18, asgard: 0.12, mirror: 0.14, camelot: 0.1 };

  let cache = { key: '', html: '' };
  // v3.122.0: el dibujo de las tierras tarda en calcularse (se trababa al abrir el mapa la primera vez):
  // se guarda en el navegador y la próxima vez sale enseguida (con otra versión del juego se rehace)
  const VER = ((document.currentScript && document.currentScript.src.match(/[?&]v=([\w.]+)/)) || [])[1] || '';
  const STORE = 'aventurs:map-lands';
  function stored(key) {
    try { const s = JSON.parse(localStorage.getItem(STORE) || 'null'); return s && s.key === key ? s.html : null; } catch (e) { return null; }
  }
  function store(key, out) {
    try { localStorage.setItem(STORE, JSON.stringify({ key, html: out })); } catch (e) { /* sin lugar: se calcula cada vez */ }
  }
  /** Todo el dibujo de las tierras (va debajo de los caminos y los lugares). */
  // Carta del norte. Las raíces bajan hacia el pozo y el paso de Vígrid.
  function northArt({x, y}) {
    const trees = [[-112,0],[-72,-22],[-44,5],[-16,-34],[9,3],[42,-10],[81,-29],[105,4]];
    const peaks = [[-126,6,0.69],[-82,-8,1.06],[-26,4,1.34],[41,-5,0.94],[93,8,1.17],[137,5,0.72]];
    return `<g transform="translate(${x+180} ${y-829})" pointer-events="none"
        stroke-linejoin="round" stroke-linecap="round" stroke="#553d23" stroke-width="4">
      <g fill="none" stroke="#916739" stroke-width="8">
        <path d="M-13 36 Q-95 110 -217 105 T-350 182 M-185 107 Q-231 99 -293 63 M-95 86 Q-151 132 -141 177"/>
        <path d="M14 34 Q121 111 211 96 T354 136 M144 96 Q233 106 240 167 M48 59 Q76 119 73 164"/>
      </g>
      <g transform="translate(-330 -97)">
        ${trees.map(([u,v])=>`<path transform="translate(${u} ${v})" fill="#668454" d="M0 17v-22h-25l13-22h-8L0-67l19 40h-8L25-5H0"/>`).join('')}
      </g>
      <g transform="translate(343 -108)" fill="#d2e5ac">
        <path d="M-95 5Q0-79 95 5Q0 40-95 5Z" fill="#829d69"/>
        ${[-54,0,54].map(u=>`<path transform="translate(${u} ${u?0:-28})" d="M-13 5v-57l-9 2 22-55 22 55-9-2V5Z M0-27v17"/>`).join('')}
      </g>
      <g fill="#a77642">
        <path d="M-23-123Q5-18-64 30L-123 64-40 48-72 86-9 53 9 96 22 52 91 81 59 42 121 48Q4 12 27-125Z"/>
        <path d="M-5-36Q-30-115-145-143Q-64-135-26-107L0-90 89-151 145-145Q55-127 10-31Z"/>
        <path d="M-13 24Q13-20 1-71M16 14L6-2" fill="none" stroke="#674624"/>
        <path fill="#45684b" d="M-184-100Q-220-147-169-178Q-181-218-106-221Q-70-268-26-247Q26-294 80-239Q153-245 157-197Q231-165 179-111Q165-76 108-106Q65-63 16-98Q-55-64-83-101Q-134-74-184-100Z"/>
        <path fill="#83a265" stroke="#395740" d="M-169-164Q-159-211-102-197Q-88-229-54-211Q2-265 45-221Q99-229 116-193Q155-211 176-159Q112-178 83-142Q32-179 6-135Q-13-177-69-158Q-95-185-169-164Z"/>
        <path d="M-136-190l27-10m60 12 36-21m32 12 29 13m50 8 20 9" fill="none" stroke="#c2ce7a" stroke-width="7"/>
      </g>
      <g transform="translate(-352 182)">
        <path d="M-46-7V15Q0 45 46 15V-7" fill="#99826a"/>
        <ellipse cy="-7" rx="48" ry="22" fill="#e9d29c"/><ellipse cy="-6" rx="34" ry="13" fill="#518c91"/>
        <path d="M-18-6Q-10-14 10-8" stroke="#eeefd6" fill="none"/>
      </g>
      <g transform="translate(363 216)">
        ${peaks.map(([u,v,s])=>`<g transform="translate(${u} ${v}) scale(${s})"><path fill="#967456" d="M-59 0L0-82 56 0"/><path fill="#e9daac" d="M-26-46L0-82 25-45 4-55-5-41-11-55Z"/></g>`).join('')}
        <path fill="#49372c" d="M-28 10v-34Q0-65 28-24V10Z"/><path d="M-12 7v-26Q0-38 12-19V7" fill="#eba644"/>
      </g>
      <g fill="#422e1c" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="34" stroke="none">
        <text y="210" font-size="52" letter-spacing="6">ASGARD</text>
      </g>
    </g>`;
  }

  // Coordenadas del diseño aprobado en docs/cielo. Los caminos reales salen
  // de las conexiones del seed, igual que en el resto del mapa.
  const skyPins = {
    puertas_cielo: [337,801], arcangeles: [304,550], principados: [351,326],
    potestades: [652,239], virtudes: [1064,287], salones_luz: [1110,505],
    tronos: [1060,722], querubines: [725,806], empireo: [565,545], cuna_sol: [793,477],
  };
  // El SVG contiene solo paisaje y puntos en preparación. Las cuatro
  // fichas activas siguen usando el viaje, las misiones y la selección del mapa.
  const spacePins = {
    camino_estrellas: [904, 987, 'b'], luna_rota: [1010, 805, 'b'],
    nave_nodriza: [1010, 406, 'b'], nucleo_colmena: [1010, 225, 't'],
    // v3.213.0: los 28 lugares de los cinco sectores (centros de los marcadores del dibujo)
    estacion_abandonada: [470, 929, 'b'], hangar_ruinas: [218, 813, 'b'], conductos_ventilacion: [568, 707, 'b'],
    laboratorio_contaminado: [326, 550, 'b'], camara_huevos: [543, 461, 'b'], nido_parasitario: [332, 323, 'b'],
    planeta_caceria: [1582, 844, 'b'], selva_cristal: [1884, 774, 'b'], barranco_huesos: [1511, 635, 'b'],
    cementerio_trofeos: [1854, 491, 'b'], altar_sangre: [1536, 466, 'b'], templo_cazador: [1659, 312, 'b'],
    puerto_orbital: [866, 637, 'b'], campo_drones: [1193, 641, 'b'], torre_enlace: [817, 458, 'b'],
    criaderos: [1251, 436, 'b'], observatorio_abandonado: [1104, 1073, 'b'], estacion_cuarentena: [930, 1325, 'b'],
    senal_perdida: [1413, 1147, 'b'], eclipse_perpetuo: [1245, 1434, 'b'], fragmento_realidad: [1517, 1375, 'b'],
    ojo_del_universo: [1766, 1224, 'b'], orbita_marte: [615, 1164, 'b'], colonia_ares: [340, 1265, 'b'],
    canales_marte: [574, 1417, 'b'], minas_fobos: [242, 1455, 'b'], ciudad_marciana: [411, 1540, 'b'],
    trono_marte: [568, 1622, 'b'],
  };
  function placeSpace(pos, regions, W, H) {
    const ids = Object.keys(spacePins);
    if (!ids.every(id => pos[id]) ||
        regions.some(r => spacePins[r.id] && r._patched?.includes('pos'))) return;
    const scale = 0.52;
    const x = Math.round(pos.camino_estrellas.x - 904 * scale);
    const y = 35;
    const width = 2100 * scale, height = 1860 * scale;
    // Si el editor ocupó este estrecho, conservar el dibujo automático.
    if (x < 0 || x + width > W || y + height > H ||
        Object.entries(pos).some(([id,p]) => !spacePins[id] &&
          p.x > x-155 && p.x < x+width+155 && p.y < y+height+155)) return;
    const atlas = {x, y, width, height};
    for (const [id, [u,v,label]] of Object.entries(spacePins)) {
      pos[id] = {x:Math.round(x+scale*u), y:Math.round(y+scale*v), label, atlas};
    }
  }

  function placeSky(pos, regions, W, H) {
    const sky = regions.filter(r => skyPins[r.id]);
    if (sky.length !== TERR.sky.length || sky.some(r => r._patched?.includes('pos'))) return;
    const others = Object.entries(pos).filter(([id]) => !skyPins[id]);
    // Buscar un claro al norte sin desplazar otros mundos.
    for (let radius = 0; radius <= 700; radius += 50) {
      for (let i = 0; i < (radius ? 16 : 1); i++) {
        const x = Math.round(2160 + radius * Math.cos(i * Math.PI / 8));
        const y = Math.round(345 + radius * Math.sin(i * Math.PI / 8));
        if (x < 0 || y < 0 || x + 1440 > W || y + 1080 > H) continue;
        if (others.some(([,p]) => Math.hypot((p.x-x-720)/1040, (p.y-y-540)/775) < 1)) continue;
        const heaven = {x, y};
        for (const [id, [dx,dy]] of Object.entries(skyPins)) {
          pos[id] = { x:x+dx, y:y+dy, label:'b', heaven };
        }
        return;
      }
    }
  }
  function skyArt({x, y}) {
    const random = seeded(3204);
    // Las regiones vecinas comparten exactamente la misma frontera en sentido inverso.
    const borders = new Map();
    function border(points) {
      let d = 'M' + points[0];
      for (let i = 1; i < points.length; i++) {
        const a = points[i-1], b = points[i], key = [a.join(','),b.join(',')].sort().join('|');
        if (!borders.has(key)) {
          const steps = Math.ceil(Math.hypot(b[0]-a[0], b[1]-a[1]) / 14);
          const line = [a];
          for (let j = 1; j < steps; j++) {
            line.push(a.map((v,k) => Math.round(v + (b[k]-v)*j/steps + random()*9-4.5)));
          }
          borders.set(key, [...line, b]);
        }
        const line = borders.get(key);
        const segment = line[0].join(',') === a.join(',') ? line : line.slice().reverse();
        d += 'L' + segment.slice(1).join(' ');
      }
      return d + 'Z';
    }
    const patches = [
      ['#f3ecd7', [[0, 650], [390, 670], [520, 790], [560, 1100], [0, 1100]]],
      ['#c2dce4', [[0, 436], [288, 425], [475, 513], [470, 644], [390, 670], [0, 650]]],
      ['#e9d7aa', [[0, 436], [288, 425], [475, 513], [556, 397], [497, 289], [451, 0], [0, 0]]],
      ['#cfdfc6', [[451, 0], [497, 289], [556, 397], [737, 350], [871, 256], [862, 0]]],
      ['#b9d4dc', [[862, 0], [871, 256], [957, 398], [1115, 418], [1440, 283], [1440, 0]]],
      ['#a4bfce', [[1440, 283], [1115, 418], [957, 398], [927, 568], [1086, 656], [1440, 599]]],
      ['#ebd3a1', [[1440, 599], [1086, 656], [927, 568], [841, 669], [1050, 1100], [1440, 1100]]],
      ['#f4dfb2', [[1050, 1100], [841, 669], [647, 641], [520, 790], [560, 1100]]],
    ];
    const sun = Array.from({length:32}, (_,i) =>
      `<path transform="rotate(${i*11.25})" d="M-4 -30L0 -${i%2 ? 55 : 82} 4 -30Z" fill="#edba53" stroke="#ae782e"/>`).join('');
    const names = [['Ángeles',427,716],['Dominaciones',970,435],['Serafines',565,460]];
    const clouds = [[230,362],[457,258],[526,790],[710,627],[845,322],[1183,618],[955,771],[656,376],[393,626],[892,565]];
    return `<g clip-path="url(#mt-clip-sky)" pointer-events="none">
      <g transform="translate(${x} ${y})">
        <rect width="1440" height="1080" fill="#f8efcf"/>
        ${patches.map(([fill,points]) => `<path d="${border(points)}" fill="${fill}" stroke="#83673f" stroke-opacity=".35" stroke-dasharray="5 6"/>`).join('')}
        ${clouds.map(([dx,dy]) => art('sky',dx,dy,random)).join('')}
        ${[[260,441],[777,671],[984,526],[395,721],[867,323],[463,390],[1051,613],[583,713],[723,506],[269,656],[1084,389]].map(([u,v]) =>
          `<path transform="translate(${u} ${v})" d="M0-9L2-2 8 0 2 2 0 9-2 2-8 0-2-2Z" fill="#fff5bf" stroke="#bd9e60"/>`).join('')}
        <g transform="translate(793 477)">${sun}</g>
        <text class="mt-title" x="752" y="145" text-anchor="middle">El Cielo</text>
        ${names.map(([name,x,y]) => `<text x="${x}" y="${y}" text-anchor="middle" fill="#684e2c" font-family="var(--font-display,serif)" letter-spacing="2" font-size="18">${name}</text>`).join('')}
      </g>
    </g>`;
  }

  // El relieve y los caminos usan las mismas coordenadas locales (1280 × 800).
  // Los círculos son rótulos de paisaje, no regiones nuevas de la partida.
  const craterPins = {
    rio_estigia: [146, 178, 'b'], circulo_pecados: [1040, 175, 'b'],
    ciudad_dite: [884, 626, 'b'], trono_satanas: [642, 509, 'b'],
    // v3.209.0: las guaridas de los siete pecados, una en cada círculo (II a VIII)
    circ_lujuria: [555, 84, 'b'], circ_gula: [889, 88, 'b'], circ_avaricia: [1014, 366, 'b'],
    circ_ira: [1046, 626, 'b'], circ_pereza: [607, 764, 't'], circ_envidia: [359, 576, 'b'],
    circ_soberbia: [305, 386, 'b'],
  };
  const craterRoads = {
    'circulo_pecados|rio_estigia': 'M146 178 C430 91 676 32 1040 175',
    'circulo_pecados|ciudad_dite': 'M1040 175 Q1280 451 884 626',
    'ciudad_dite|trono_satanas': 'M884 626 C708 720 315 685 214 554 Q183 423 380 397 Q370 545 642 509',
  };
  function placeCrater(pos, W, H) {
    const ids = Object.keys(craterPins);
    if (!ids.every(id => pos[id])) return;
    const others = Object.entries(pos).filter(([id]) => !ids.includes(id));
    const cx = Math.round(ids.reduce((s,id) => s + pos[id].x, 0) / ids.length);
    const cy = Math.round(ids.reduce((s,id) => s + pos[id].y, 0) / ids.length);
    // Con mapas editados, buscar mar libre cerca del emplazamiento original.
    for (let radius = 0; radius <= 600; radius += 50) {
      for (let i = 0; i < (radius ? 16 : 1); i++) {
        const x = Math.round(cx + radius * Math.cos(i * Math.PI / 8));
        const y = Math.round(cy + radius * Math.sin(i * Math.PI / 8));
        if (x < 690 || y < 480 || x > W - 690 || y > H - 480) continue;
        if (others.some(([,p]) => Math.hypot((p.x-x)/900, (p.y-y)/665) < 1)) continue;
        const crater = { x: x - 640, y: y - 400 };
        for (const id of ids) {
          const [dx,dy,label] = craterPins[id];
          pos[id] = { x: crater.x + dx, y: crater.y + dy, label, crater };
        }
        return;
      }
    }
  }
  // Nueve rótulos geográficos (v3.209.0: del II al VIII, la guarida de cada pecado).
  function craterArt({x,y}) {
    const circles = [
      [238,99,'I · Limbo'], [555,47,'II · Lujuria'], [889,51,'III · Gula'],
      [1014,330,'IV · Avaricia'], [1046,589,'V · Ira'], [607,728,'VI · Pereza'],
      [359,540,'VII · Envidia'], [305,350,'VIII · Soberbia'], [642,433,'IX · Traición'],
    ];
    // El borde de las terrazas acompaña las curvas de los caminos.
    const rim = 'M180 242 C510 124 894 136 980 236 C1120 375 937 530 780 566 M780 566 Q576 611 439 557 M204 342 Q500 190 780 235 Q964 252 921 395 Q901 490 797 533';
    return `<g transform="translate(${x} ${y})" pointer-events="none" text-anchor="middle">
      <path d="${rim}" fill="none" stroke="#48180f" stroke-width="15" opacity=".25"/>
      <path d="${rim}" fill="none" stroke="#ec9b56" stroke-width="4" opacity=".5"/>
      <path fill="#91b6b6" stroke="#542a1b" stroke-width="4" d="M499 415 Q552 380 588 390 T684 383 Q757 372 805 419 L789 449 Q823 486 754 521 Q740 549 667 544 Q608 565 552 523 Q497 527 505 481 Q472 450 499 415Z"/>
      <path fill="none" stroke="#dfefdb" stroke-width="3" opacity=".7" d="M507 455l45 -9 27 22 -9 23 M552 446l-6 -27 M765 417l-32 36 23 26 M733 453l-36 3"/>
      <text class="mt-title is-hell" x="609" y="193" style="fill:#ffdda6">El Infierno</text>
      ${circles.map(([cx,cy,name],i) => `<text x="${cx}" y="${cy}" font-family="var(--font-display,serif)" font-size="18" font-weight="bold" fill="${i===8?'#293c41':'#ffe0ab'}" stroke="${i===8?'#b9d6d4':'#632514'}" stroke-width="4" paint-order="stroke">${name}</text>`).join('')}
    </g>`;
  }

  // v3.207.0: el dibujo de Yggdrasil y los nombres del norte solo se ven cuando ya conocés Yggdrasil
  function html(pos, regions, W, H, known) {
    const seenNorth = !!(known && known.has('yggdrasil'));
    const key = `${W}x${H}|${seenNorth ? 'N' : ''}|${regions.map((r) => { const p = pos[r.id]; return p ? `${r.id}:${Math.round(p.x)},${Math.round(p.y)}:${(r.connections || []).join('.')}` : ''; }).join(';')}`;
    if (cache.key === key) return cache.html;
    const kept = stored(`${VER}|${key}`);
    if (kept) { cache = { key, html: kept }; return kept; }
    const M = compute(pos, regions, W, H);
    const { used, nx, ny, F, nodeD, roadD } = M;
    const rnd = seeded(7331);
    const fills = []; const clips = []; const bands = []; const lines = []; const decos = []; const titles = [];
    used.forEach((t, i) => {
      if (t === 'space' && pos.camino_estrellas?.atlas) {
        const {x,y,width,height} = pos.camino_estrellas.atlas;
        titles.push(`<image href="assets/mapa/espacio.svg?v=3.213.0" x="${x}" y="${y}" width="${width}" height="${height}" pointer-events="none" aria-label="El Espacio"/>`);
        return;
      }
      const d = M.loops[i].map(loopD).join(' ');
      if (!d) return;
      clips.push(`<clipPath id="mt-clip-${t}"><path d="${d}" clip-rule="evenodd"/></clipPath>`);
      fills.push(`<path class="mt-fill is-${t}" d="${d}" fill="${FILL[t]}" fill-rule="evenodd"/>`);
      if (t !== 'sea') bands.push(`<path class="mt-band" d="${d}" stroke="${BAND[t]}" clip-path="url(#mt-clip-${t})"/>`);
      if (t !== 'sea') lines.push(`<path class="mt-border" d="${d}"/>`);
      if (t === 'sky' && pos.puertas_cielo?.heaven) {
        decos.push(skyArt(pos.puertas_cielo.heaven));
        return;
      }
      if (t === 'hell' && pos.rio_estigia?.crater) {
        const {x,y} = pos.rio_estigia.crater;
        decos.push(`<g class="mt-art is-hell" clip-path="url(#mt-clip-hell)">${[[85,220],[258,295],[406,79],[722,70],[992,128],[1157,286],[1030,458],[901,527],[762,602],[485,707],[281,490],[165,395],[409,278],[799,305]].map(([dx,dy])=>art(t,x+dx,y+dy,rnd)).join('')}</g>`);
        titles.push(craterArt(pos.rio_estigia.crater));
        return;
      }
      // dibujitos y nombre, lejos de los lugares y los caminos
      const art1 = [];
      let best = null;
      for (let j = 1; j < ny - 1; j++) {
        for (let k0 = 1; k0 < nx - 1; k0++) {
          const k = j * nx + k0;
          const v = F[i][k];
          if (v < 28) continue;
          if (seenNorth && M.north && t === "asgard" && j * G < pos.asgard.y - 515 && j * G > pos.asgard.y - 1160 && Math.abs(k0 * G - pos.asgard.x - 180) < 540) continue;
          if (v > 40) {
            // el nombre entra entero adentro, sin tapar lugares ni caminos
            const half = Math.ceil((NAMES[t].length * 11) / G);
            let room = 1e9;
            for (let dx = -half; dx <= half; dx++) {
              const kk = j * nx + Math.max(0, Math.min(nx - 1, k0 + dx));
              room = Math.min(room, F[i][kk] - 30, nodeD[kk] - 75, roadD[kk] - 30);
            }
            if ((!best || room > best.room)) best = { room, x: k0 * G, y: j * G };
          }
          if (nodeD[k] > 62 && roadD[k] > 30 && rnd() < DENSITY[t]) art1.push(art(t, k0 * G + (rnd() - 0.5) * G, j * G + (rnd() - 0.5) * G, rnd));
        }
      }
      decos.push(`<g class="mt-art is-${t}">${art1.join('')}</g>`);
      if (seenNorth && M.north && t === 'asgard') titles.push(northArt(pos.asgard));
      else if (best) titles.push(`<text class="mt-title is-${t}" x="${best.x}" y="${best.y + 10}" text-anchor="middle">${NAMES[t]}</text>`);
    });
    // olas en el mar de afuera
    const waves = [];
    for (let j = 2; j < ny - 2; j += 3) {
      for (let i = 2; i < nx - 2; i += 3) {
        const k = j * nx + i;
        if (M.coastF[k] < -60 && rnd() < 0.18) waves.push(art('sea', i * G + rnd() * 20, j * G + rnd() * 20, rnd));
      }
    }
    const coastD = M.coast.map(loopD).join(' ');
    const out = `
      <defs>${DEFS.replace('__H__', H)}${clips.join('')}</defs>
      <g class="map-tierras">
        <rect x="${-SEA_PAD}" y="${-SEA_PAD}" width="${W + 2 * SEA_PAD}" height="${H + 2 * SEA_PAD}" fill="url(#mt-ocean)"/>
        <g class="mt-waves">${waves.join('')}</g>
        <path fill="none" stroke="#d4ebd8" opacity=".28" stroke-width="83" stroke-linejoin="round" d="${coastD}"/>
        <path class="mt-glow" d="${coastD}"/>
        ${fills.join('')}
        ${decos.join('')}
        ${bands.join('')}
        ${lines.join('')}
        <path class="mt-coast" d="${coastD}"/>
        ${titles.join('')}
      </g>`;
    cache = { key, html: out };
    store(`${VER}|${key}`, out);
    return out;
  }

  A.MapLands = { placeSpace, placeSky, placeCrater, craterRoads, TERR, NAMES, ISLANDS, acrossSea, territories, compute, html };
})(window.Aventurs = window.Aventurs || {});
