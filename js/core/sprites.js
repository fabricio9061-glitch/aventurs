/* ============================================================
   Aventurs — Sprites pixel art 32×32 (v1.9.0), pintados a 64×64 desde v3.47
   Cada criatura se DIBUJA con código (sin imágenes externas):
     1. un "plan" de cuerpo (bestia, ave, humanoide, dragón…) con
        proporciones y partes propias de cada especie
     2. sombreado automático (luz arriba-izquierda) y contorno
     3. se pinta en un canvas 32×32 y se usa como <img> pixelada
   Un enemigo nuevo del editor también tiene dibujo: se elige el plan
   por su familia/tags, y en el editor se puede copiar la forma de
   otra criatura y cambiar los colores.

   API:
     A.Sprites.html(enemigoOId, { size, flip })  -> <span class="px-sprite"><img></span>
     A.Sprites.petHtml(mascota, { size })         -> mira a la derecha
     A.Sprites.heroHtml(razaId, { size, weapon })  -> personaje del jugador
     A.Sprites.heroFor(jugador, { size })          -> con el arma que tiene equipada
     A.Sprites.dataUrl(enemigoOId)                 -> PNG en data URL
   (Los ítems usan el mismo motor: ver js/core/item-sprites.js)
   ============================================================ */

(function (A) {
  'use strict';

  const N = 32;
  // v3.47: las criaturas se pintan al doble de detalle (64×64) con el mismo
  // plan: R = cuántos píxeles finos entran en un píxel del plan; W = lado de la grilla.
  const HI = 2;
  let R = 1, W = N;
  // v3.47: cada trazo del lápiz tiene un número (para dibujar la línea donde
  // una parte de adelante tapa a una de atrás del mismo color).
  let PID = null, pidNow = 0;

  // ============================================================
  // Colores
  // ============================================================

  function rgb(hx) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hx || '');
    if (!m) return [255, 0, 255];
    const n = parseInt(m[1], 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  }
  function hex(r, g, b) {
    const c = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
    return `#${c(r)}${c(g)}${c(b)}`;
  }
  /** amt > 0 aclara, amt < 0 oscurece (−1..1). */
  function shade(h, amt) {
    const [r, g, b] = rgb(h);
    const t = amt < 0 ? 0 : 255;
    const p = Math.abs(amt);
    return hex(r + (t - r) * p, g + (t - g) * p, b + (t - b) * p);
  }
  function mix(a, b, t) {
    const x = rgb(a), y = rgb(b);
    return hex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t);
  }
  function hsl(h, s, l) {
    s /= 100; l /= 100;
    const k = (n) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return hex(f(0) * 255, f(8) * 255, f(4) * 255);
  }
  function hashStr(str) {
    let h = 7;
    for (const ch of String(str || '')) h = (h * 31 + ch.charCodeAt(0)) % 100003;
    return h;
  }

  // ============================================================
  // Grilla y primitivas (coordenadas en píxeles; el centro del píxel x es x+0.5)
  // ============================================================

  function put(g, x, y, k) {
    x = Math.floor(x); y = Math.floor(y);
    if (x < 0 || y < 0 || x >= W || y >= W) return;
    g[y * W + x] = k;
    if (PID) PID[y * W + x] = pidNow;
  }
  function get(g, x, y) {
    if (x < 0 || y < 0 || x >= W || y >= W) return null;
    return g[y * W + x];
  }
  function ellR(g, cx, cy, rx, ry, k) {
    if (rx <= 0 || ry <= 0) return;
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1.0001) put(g, x, y, k);
      }
    }
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function polyR(g, pts, k) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (inPoly(x + 0.5, y + 0.5, pts)) put(g, x, y, k);
      }
    }
  }
  function dotR(g, cx, cy, r, k) {
    if (r < 0.72) { put(g, cx, cy, k); return; }
    ellR(g, cx, cy, r, r, k);
  }
  /** Trazo con grosor variable: radio r0 al inicio, rm a la mitad (opcional), r1 al final. */
  function lineR(g, pts, r0, r1, k, rm) {
    if (pts.length === 1) { dotR(g, pts[0][0], pts[0][1], r0, k); return; }
    const lens = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      lens.push(l); total += l;
    }
    const radius = (t) => {
      if (rm == null) return r0 + (r1 - r0) * t;
      return t < 0.5 ? r0 + (rm - r0) * (t / 0.5) : rm + (r1 - rm) * ((t - 0.5) / 0.5);
    };
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
      const l = lens[i - 1];
      const steps = Math.max(1, Math.ceil(l / (0.3 * R)));
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const d = acc + l * t;
        dotR(g, ax + (bx - ax) * t, ay + (by - ay) * t, radius(total ? d / total : 0), k);
      }
      acc += l;
    }
  }
  function bez(p0, p1, p2, p3, n = 14) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([
        u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
        u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
      ]);
    }
    return out;
  }
  function inE(x, y, cx, cy, rx, ry) {
    const dx = (x - cx) / rx, dy = (y - cy) / ry;
    return dx * dx + dy * dy <= 1;
  }

  /**
   * "Lápiz" con escala: los planes dibujan en un espacio de 32×32 y el lápiz
   * los achica o agranda desde el piso (para criaturas chicas o grandes).
   */
  function makePen(g, s = 1, dx = 0) {
    const OX = 16, OY = 30;
    // X/Y: en píxeles del plan (32); XR/YR: en píxeles finos de la grilla (32·R)
    const X = (x) => OX + (x - OX) * s + dx;
    const Y = (y) => OY + (y - OY) * s;
    const XR = (x) => X(x) * R, YR = (y) => Y(y) * R;
    const P = (pts) => pts.map(([x, y]) => [XR(x), YR(y)]);
    const sR = s * R;
    const step = (fn) => (...a) => { pidNow++; fn(...a); };
    return {
      g, s,
      // un píxel del plan = un cuadradito de R×R (ojos, dientes, narices…)
      put: step((x, y, k) => {
        const px = Math.floor(X(x)) * R, py = Math.floor(Y(y)) * R;
        for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) put(g, px + i, py + j, k);
      }),
      // v3.47: un solo píxel fino (en la grilla de 64 es medio píxel del plan)
      fine: step((x, y, k) => put(g, XR(x), YR(y), k)),
      ell: step((cx, cy, rx, ry, k) => ellR(g, XR(cx), YR(cy), rx * sR, ry * sR, k)),
      dot: step((cx, cy, r, k) => dotR(g, XR(cx), YR(cy), r * sR, k)),
      poly: step((pts, k) => polyR(g, P(pts), k)),
      rect: step((x, y, w, h, k) => polyR(g, P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]), k)),
      line: step((pts, r0, r1, k, rm) => lineR(g, P(pts), r0 * sR, r1 * sR, k, rm != null ? rm * sR : null)),
      /** v3.28: baja 1 píxel (del plan) todo lo que está arriba de la línea y (para respirar) */
      shiftDown: (y) => {
        const cy = Math.max(1, Math.min(N - 1, Math.floor(Y(y)))) * R;
        for (let n = 0; n < R; n++) shiftRowsDown(g, cy);
      },
      /** cambia de color los píxeles de "from" que cumplan test(x, y) (centro del píxel, en coords del plan) */
      recolor: (from, to, test) => {
        for (let py = 0; py < W; py++) {
          for (let px = 0; px < W; px++) {
            const k = g[py * W + px];
            if (!k || !from.includes(k)) continue;
            const lx = OX + ((px + 0.5) / R - dx - OX) / s;
            const ly = OY + ((py + 0.5) / R - OY) / s;
            if (test(lx, ly)) g[py * W + px] = to;
          }
        }
      },
    };
  }

  // ============================================================
  // Paleta, sombreado y contorno
  // ============================================================

  // Claves que no se sombrean (ojos, brillos, dientes, fuego…)
  const FLAT = new Set(['e', 'k', 'o', 'hl', 't', 'g', 'f', 'r', 'p']);
  // Claves que no reciben contorno alrededor
  const NO_OUTLINE = new Set(['g', 'f']);

  function resolvePalette(p) {
    const b = p.b || '#8a7a68';
    const pal = {
      b,
      c: p.c || shade(b, 0.3),
      a: p.a || '#d8c070',
      h: p.h || shade(b, -0.22),
      e: p.e || '#ffdd33',
      k: p.k || '#120c08',
      hl: p.hl || '#fffaf0',
      t: p.t || '#efe6d0',
      g: p.g || '#a8f0ff',
      f: p.f || '#ffd060',
      r: p.r || '#d0302a',
      sk: p.sk || '#d8a882',
      cl: p.cl || '#5a6a8a',
      cl2: p.cl2 || shade(p.cl || '#5a6a8a', -0.35),
      m: p.m || '#a8b0ba',
      wd: p.wd || '#7a5430',
      wg: p.wg || shade(p.b || '#8a7a68', -0.1),
    };
    for (const key of Object.keys(p)) if (!(key in pal)) pal[key] = p[key];
    pal.o = p.o || mix(shade(pal.b, -0.62), '#100804', 0.45);
    pal.p = p.p || '#120c08';
    for (const key of Object.keys(pal)) pal[`${key}~`] = shade(pal[key], -0.26);
    return pal;
  }

  function outlineOf(c) { return mix(shade(c, -0.6), '#0e0805', 0.45); }

  // v3.47: luz cálida y sombra fría (las sombras tiran a violeta, los brillos a crema)
  const WARM = '#fff2c4', COOL = '#1a1230';
  const litMemo = new Map();
  function lit(base, amt) {
    if (!amt) return base;
    const key = base + amt.toFixed(3);
    let v = litMemo.get(key);
    if (!v) { v = litRaw(base, amt); litMemo.set(key, v); }
    return v;
  }
  function litRaw(base, amt) {
    return amt > 0 ? mix(base, WARM, Math.min(0.6, amt * 1.05)) : mix(base, COOL, Math.min(0.75, -amt * 1.2));
  }
  const TEXTURE = true;
  let texOn = true; // v3.100.0: los objetos van sin textura de pelo/escamas
  const baseKey = (k) => (k && k.endsWith('~') ? k.slice(0, -1) : k);

  /**
   * v3.47: sombreado con volumen para la grilla fina (64×64): cada parte se
   * ilumina desde arriba a la izquierda según cuánto le falta para el borde,
   * con bandas y un tramado en las uniones; línea oscura donde una parte de
   * adelante tapa otra del mismo color (pata sobre el cuerpo, cabeza sobre el
   * cuello); brillo en ojos y narices; contorno de un píxel fino.
   */
  function finalizeHi(g, pal) {
    const w = W, C = 7;
    const col = new Array(w * w).fill(null);
    const TEX = new Uint8Array(w * w);
    const run = (x, y, dx, dy, k) => {
      let n = 0;
      while (n < C) { const v = get(g, x + dx * (n + 1), y + dy * (n + 1)); if (v !== k) break; n++; }
      return n + 1; // 1 = está en el borde
    };
    for (let y = 0; y < w; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const k = g[i];
        if (!k) continue;
        const base = pal[k] || '#ff00ff';
        const bk = baseKey(k);
        if (FLAT.has(bk)) {
          let c = base;
          // brillo: esquina de arriba a la derecha de un ojo/nariz oscuro, arriba a la izquierda de un ojo de color
          if (bk === 'k' && get(g, x, y - 1) !== k && get(g, x + 1, y) !== k && get(g, x - 1, y) === k && get(g, x, y + 1) === k) c = mix(base, '#ffffff', 0.6);
          if (bk === 'e' && get(g, x, y - 1) !== k && get(g, x - 1, y) !== k && (get(g, x + 1, y) === k || get(g, x, y + 1) === k)) c = mix(base, '#ffffff', 0.55);
          col[i] = c;
          continue;
        }
        const du = run(x, y, 0, -1, k), dd = run(x, y, 0, 1, k), dl = run(x, y, -1, 0, k), dr = run(x, y, 1, 0, k);
        // volumen: arriba/izquierda más claro, abajo/derecha más oscuro
        const v = (dd - du) / (dd + du), hz = (dr - dl) / (dr + dl);
        const L = 0.68 * v + 0.32 * hz;
        const dith = (x + y) & 1;
        let amt;
        if (L > 0.6 || (L > 0.5 && dith)) amt = 0.13;
        else if (L < -0.58 || (L < -0.48 && dith)) amt = -0.2;
        else if (L < -0.16 || (L < -0.08 && dith)) amt = -0.09;
        else amt = 0;
        // bordes de la parte
        if (dd === 1) amt = -0.34;
        else if (du === 1) amt = Math.max(amt, 0) + 0.2;
        else if (dd === 2) amt = Math.min(amt, -0.2);
        else if (dr === 1) amt = Math.min(amt, -0.16);
        else if (dl === 1) amt += 0.05;
        // textura (pelo, escamas, piedra): trazos cortos sueltos adentro de las partes grandes
        if (TEXTURE && texOn && du > 2 && dd > 2 && dl > 2 && dr > 2 && amt <= 0) {
          const hsh = ((x * 73856093) ^ (y * 19349663) ^ (x * y * 83492791)) >>> 0;
          if (hsh % 11 === 0 || (get(g, x - 1, y - 1) === k && TEX[(y - 1) * w + x - 1])) {
            if (!TEX[i - w - 1] || hsh % 11 === 0) { TEX[i] = hsh % 11 === 0 ? 1 : 0; amt -= 0.1; }
          }
        }
        // una parte de adelante sobre otra del mismo color: línea oscura en el borde
        if (PID) {
          const me = PID[i];
          for (const [ox, oy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
            const nx = x + ox, ny = y + oy;
            const nk = get(g, nx, ny);
            if (!nk || baseKey(nk) !== bk) continue;
            if (PID[ny * w + nx] < me) { amt = -0.46; break; }
          }
        }
        col[i] = lit(base, amt);
      }
    }
    // contorno: un píxel fino, más suave arriba (le llega la luz)
    for (let y = 0; y < w; y++) {
      for (let x = 0; x < w; x++) {
        if (g[y * w + x]) continue;
        let found = null, fromTop = false;
        for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
          const k = get(g, x + dx, y + dy);
          if (k && !NO_OUTLINE.has(baseKey(k))) { found = k; fromTop = dy === 1; break; }
        }
        if (!found) continue;
        const o = outlineOf(pal[found] || '#444444');
        col[y * w + x] = fromTop ? mix(o, pal[found] || '#444444', 0.22) : o;
      }
    }
    return col;
  }

  /** Pasa de claves a colores: sombreado por bordes + contorno exterior. */
  function finalize(g, pal) {
    if (R > 1) return finalizeHi(g, pal);
    const col = new Array(N * N).fill(null);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const k = g[y * N + x];
        if (!k) continue;
        const base = pal[k] || '#ff00ff';
        if (FLAT.has(k.replace('~', ''))) { col[y * N + x] = base; continue; }
        const same = (xx, yy) => get(g, xx, yy) === k;
        const up = same(x, y - 1), dn = same(x, y + 1), lf = same(x - 1, y), rt = same(x + 1, y);
        let c = base;
        if (!dn) c = shade(base, -0.3);
        else if (!up) c = shade(base, 0.22);
        else if (!rt) c = shade(base, -0.16);
        else if (!lf) c = shade(base, 0.1);
        else if (!same(x, y + 2)) c = shade(base, -0.1);
        col[y * N + x] = c;
      }
    }
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        if (g[y * N + x]) continue;
        for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
          const k = get(g, x + dx, y + dy);
          if (k && !NO_OUTLINE.has(k.replace('~', ''))) { col[y * N + x] = outlineOf(pal[k] || '#444444'); break; }
        }
      }
    }
    return col;
  }

  // ============================================================
  // Partes compartidas
  // ============================================================

  /** Ala de murciélago de perfil (levantada sobre el lomo). */
  function batWingSide(P, x, y, sz, far) {
    const k = far ? 'wg~' : 'wg';
    const bone = far ? 'a~' : 'a';
    const d = far ? 2.4 : 0;
    const s = sz || 1;
    const pts = [
      [x - 2 + d, y + 1.5], [x - 1.5 + d, y - 8 * s], [x + 2.5 + d, y - 12 * s], [x + 6 + d, y - 10.5 * s],
      [x + 9 * s + d, y - 6 * s], [x + 7 * s + d, y - 5 * s], [x + 5.5 * s + d, y - 2 * s], [x + 3.5 * s + d, y - 3 * s], [x + 2 + d, y + 1],
    ];
    P.poly(pts, k);
    P.line([[x - 1.5 + d, y + 0.5], [x - 1.5 + d, y - 8 * s], [x + 2.5 + d, y - 12 * s]], 0.6, 0.45, bone);
    P.line([[x - 1.5 + d, y - 8 * s], [x + 9 * s + d, y - 6 * s]], 0.45, 0.4, bone);
    P.line([[x - 1.5 + d, y - 8 * s], [x + 5.5 * s + d, y - 2 * s]], 0.45, 0.4, bone);
  }

  /** Ala de plumas de perfil. */
  function featherWingSide(P, x, y, sz, far) {
    const k = far ? 'wg~' : 'wg';
    const d = far ? 2.4 : 0;
    const s = sz || 1;
    P.poly([[x - 2 + d, y + 2], [x - 1 + d, y - 6 * s], [x + 3 + d, y - 11 * s], [x + 8 * s + d, y - 12 * s], [x + 11 * s + d, y - 9 * s], [x + 9 * s + d, y - 4 * s], [x + 4 + d, y + 1]], k);
    for (let i = 0; i < 4; i++) {
      const fx = x + (2 + i * 2.2) * s + d, fy = y - (9.5 - i * 1.6) * s;
      P.line([[fx, fy], [fx + 1.5 * s, fy + 3.5 * s]], 0.45, 0.3, far ? 'o' : 'wg~');
    }
  }

  /** Púas, cerdas o llamas sobre la línea del lomo. */
  function ridge(P, x0, x1, topY, kind, key) {
    for (let x = x0; x <= x1; x += kind === 'bristles' ? 1.6 : kind === 'plates' ? 3.2 : kind === 'knobs' ? 2 : 2.6) {
      const y = topY(x);
      if (kind === 'bristles') P.line([[x, y + 0.6], [x + 0.8, y - 1.6]], 0.45, 0.35, key || 'h');
      else if (kind === 'flames') { P.line([[x, y + 0.8], [x + 0.4, y - 2.2]], 0.9, 0.3, 'f'); P.put(x, y - 0.4, 'c'); }
      else if (kind === 'plates') P.poly([[x - 1.4, y + 0.8], [x - 0.6, y - 3.4], [x + 0.6, y - 3.8], [x + 1.5, y + 0.8]], key || 'a'); // v3.38: placas del estegosaurio
      else if (kind === 'knobs') P.dot(x, y + 0.2, 0.9, key || 'a'); // v3.38: lomo del anquilosaurio
      else P.poly([[x - 1.1, y + 0.6], [x + 0.3, y - 2.4], [x + 1.2, y + 0.6]], key || 'a');
    }
  }

  // ============================================================
  // PLAN: bestia (cuadrúpedo de perfil, mira a la izquierda)
  // ============================================================

  function planBeast(P, o) {
    const GY = 29.5;
    const len = o.len || 17, h = o.h || 9;
    const leg = o.leg != null ? o.leg : 5;
    const lw = o.legW || 1.5;
    const rx = len / 2, ry = h / 2;
    const cx = o.cx || 18;
    const cy = GY - leg - ry + (o.low ? 1.6 : 0.6);
    const xl = cx - rx, xr = cx + rx;
    const fxp = xl + 3.2 + lw * 0.4, bxp = xr - 3.2 - lw * 0.4;
    const legTop = cy + ry * 0.15;

    const drawLeg = (x, key, front) => {
      let pts;
      if (o.low) {
        const dir = front ? -1 : 1;
        pts = [[x, legTop], [x + dir * 2, GY - 2.4], [x + dir * 2.4, GY - 0.8]];
      } else {
        pts = [[x, legTop], [x + (front ? 0.3 : 0.9), cy + ry * 0.6 + leg * 0.45], [x + (front ? -0.2 : 0.3), GY - 1.2]];
      }
      P.line(pts, lw, lw * 0.82, key);
      const f = pts[pts.length - 1];
      if (o.feet === 'hoof') P.rect(f[0] - lw, GY - 2.1, lw * 2, 2.1, key.endsWith('~') ? 'a~' : 'a');
      else P.ell(f[0] - 0.6, GY - 0.95, lw + 0.55, 0.95, key);
      if (o.claws) { P.put(f[0] - lw - 1.4, GY - 1, 'a'); P.put(f[0] - lw - 0.4, GY - 1, 'a'); }
    };

    const lk = o.legKey || 'b'; // v3.7: patas de otro color (panda)
    if (leg > 0) { drawLeg(fxp + 2.2, `${lk}~`, true); drawLeg(bxp + 2.2, `${lk}~`, false); }
    // v3.7: varias colas (kitsune)
    const nt = o.tails || 1;
    // v3.8: abiertas en abanico (de casi vertical a casi horizontal), para que se cuenten bien
    // (cola por medio un poco más oscura, así se distinguen una de otra)
    const spread = Math.min(2.3, 0.36 * (nt - 1));
    for (let i = nt - 1; i >= 0; i--) {
      beastTail(P, xr - 1.2, cy - ry * 0.25, nt > 1 ? { ...o, _ang: -1.05 - spread / 2 + (spread * i) / (nt - 1), _thin: nt > 4, tailKey: i % 2 ? 'b~' : o.tailKey } : o);
    }
    if (o.wings === 'bat') batWingSide(P, cx + 1, cy - ry + 1.5, o.wingSize, true);
    if (o.wings === 'feather') featherWingSide(P, cx + 1, cy - ry + 1.5, o.wingSize, true);
    P.ell(cx, cy, rx, ry, 'b');
    if (o.hump) P.ell(xl + rx * 0.72, cy - ry * 0.42, rx * 0.55, ry * 0.78, 'b');
    if (o.belly !== false) P.recolor(['b'], 'c', (x, y) => inE(x, y, cx - 0.5, cy + ry * 0.62, rx * 0.8, ry * 0.52));
    if (o.stripes) for (let s = xl + 4; s < xr - 2; s += 2.8) P.recolor(['b'], 'b~', (x, y) => Math.abs(x - s - (y - cy) * 0.35) < 0.55 && y < cy + ry * 0.25);
    if (o.spots) [[0.25, -0.25], [-0.15, -0.05], [0.5, 0.1], [0.0, -0.5], [-0.35, -0.4]].forEach(([dx, dy]) =>
      P.recolor(['b'], 'b~', (x, y) => inE(x, y, cx + dx * rx * 2, cy + dy * ry * 2, 1.2, 0.9)));
    if (o.back) ridge(P, xl + 3, xr - 2.5, (x) => cy - ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)) + 0.3, o.back, o.back === 'bristles' ? 'h' : 'a');
    if (leg > 0) { drawLeg(fxp, lk, true); drawLeg(bxp, lk, false); }
    // v3.12: pelo largo que cuelga de la panza (el mamut)
    if (o.shaggy) {
      for (let x = xl + 2; x < xr - 1; x += 1.6) {
        const yb = cy + ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)) - 0.6;
        P.line([[x, yb], [x - 0.4, yb + 2.2 + ((x * 7) % 3) * 0.5]], 0.75, 0.45, 'b~');
      }
    }

    // cabeza (v3.12: hasta tres, como el Cancerbero: las de atrás, más arriba y más a la derecha)
    const hr = o.head || 4;
    const hx0 = xl + (o.headX != null ? o.headX : 1.3);
    const hy0 = cy - ry * (o.headLow ? 0.05 : 0.5) - (o.neck || 0);
    const nHeads = Math.max(1, Math.min(3, o.heads || 1));
    const HEAD_OFF = nHeads === 3 ? [[2.5, -9], [7, -4.5], [0, 0]] : nHeads === 2 ? [[4.2, -6], [0, 0]] : [[0, 0]];
    for (const [ox, oy] of HEAD_OFF) {
      const hx = hx0 + ox, hy = hy0 + oy;
      if (o.mane) P.ell(hx + 2.4, hy + 1.4, hr * (o.mane === 'lion' ? 1.45 : 1.2), hr * (o.mane === 'lion' ? 1.5 : 1.3), 'h');
      if (o.neck) P.line([[xl + 3.6, cy - ry * 0.3], [hx + 1, hy + 0.6]], Math.min(ry * 0.8, hr * 0.85), hr * 0.72, 'b');
      if (o.sphinx) continue; // v3.53.6: la cara la dibuja después (de persona)
      beastEars(P, hx, hy, hr, o, true);
      // v3.38: gorguera del triceratops (detrás de la cabeza)
      if (o.frill) { P.ell(hx + hr * 0.8, hy - hr * 0.45, hr * 0.85, hr * 1.15, 'a'); P.recolor(['a'], 'a~', (x, y) => !inE(x, y, hx + hr * 0.8, hy - hr * 0.45, hr * 0.55, hr * 0.85)); }
      P.ell(hx, hy, hr, hr * (o.headRy || 0.92), 'b');
      beastEars(P, hx, hy, hr, o, false);

      // hocico
      const sl = o.snout != null ? o.snout : 3.5;
      if (sl > 0) {
        const sh = o.snoutH || Math.max(2.2, hr * 0.72);
        const scx = hx - hr * 0.55 - sl / 2 + 0.6, scy = hy + hr * 0.28;
        P.ell(scx, scy, sl / 2 + 0.8, sh / 2, 'b');
        if (o.muzzle !== false) P.recolor(['b'], 'c', (x, y) => y > scy + 0.1 && inE(x, y, scx, scy, sl / 2 + 0.8, sh / 2));
        const tipX = scx - sl / 2 - 0.8;
        P.put(tipX + 0.35, scy - sh / 2 + 0.55, 'k');
        const my = scy + 0.45;
        for (let x = tipX + 1; x < scx + sl / 2; x += 1) P.put(x, my, 'o');
        if (o.jaw === 'open' || o.fangs) { P.put(tipX + 1.2, my + 1, 't'); P.put(tipX + 3, my + 1, 't'); }
        if (o.horns === 'tusks') { P.put(tipX + 1.4, my - 1, 't'); P.put(tipX + 1.4, my - 2, 't'); P.put(tipX + 0.4, my - 2.8, 't'); }
      } else if (o.beak) {
        // v3.7: pico de águila (grifo)
        P.poly([[hx - hr + 0.6, hy - 0.8], [hx - hr - 3.4, hy + 0.4], [hx - hr - 2.6, hy + 2.4], [hx - hr - 1.6, hy + 1.2], [hx - hr + 0.6, hy + 1.8]], 'a');
      } else {
        P.put(hx - hr + 0.6, hy + hr * 0.3, 'k');
        P.put(hx - hr + 1.6, hy + hr * 0.55, 'o');
      }
      // ojo
      const ex = hx - hr * 0.42, ey = hy - hr * 0.28;
      if (o.eyePatch) P.ell(ex + 0.5, ey + 0.4, 1.5, 1.3, o.eyePatch); // v3.7: panda
      if (o.eyes === 'glow') { P.put(ex, ey, 'e'); P.put(ex + 1, ey, 'e'); }
      else { P.put(ex, ey, 'k'); P.put(ex + 1, ey, 'e'); if (hr >= 4.6) { P.put(ex, ey + 1, 'k'); P.put(ex + 1, ey + 1, 'e'); } }
      // cuernos
      if (o.horns === 'goat') P.line(bez([hx + 0.4, hy - hr * 0.75], [hx + 1, hy - hr - 3], [hx + 4.5, hy - hr - 3], [hx + 5.5, hy - hr * 0.2], 10), 1.0, 0.45, 'a');
      if (o.horns === 'tri') { // v3.38: dos cuernos largos sobre los ojos y uno chico en la nariz
        P.line([[hx - hr * 0.2, hy - hr * 0.7], [hx - hr * 1.2, hy - hr - 2.6], [hx - hr * 2.2, hy - hr - 3.6]], 0.9, 0.3, 't');
        P.line([[hx - hr - 2.4, hy + hr * 0.05], [hx - hr - 3.2, hy - hr * 0.6]], 0.7, 0.3, 't');
      }
      if (o.horns === 'bull') P.line([[hx + 0.4, hy - hr * 0.7], [hx - 1.6, hy - hr - 1.2], [hx - 1, hy - hr - 3.2]], 0.9, 0.4, 'a');
      // v3.7: el cuerno del unicornio, derecho hacia adelante, con la espiral marcada
      if (o.horns === 'unicorn') {
        const x0 = hx - hr * 0.35, y0 = hy - hr * 0.78, x1 = x0 - 2.6, y1 = y0 - 5.2;
        P.line([[x0, y0], [x1, y1]], 0.95, 0.25, 'a');
        for (let t = 0.25; t < 0.9; t += 0.25) P.put(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 'c');
      }
      // v3.12: trompa que cuelga hasta casi el suelo y colmillos curvos hacia adelante y arriba (el mamut)
      if (o.trunk) {
        P.line(bez([hx - hr * 0.55, hy + hr * 0.15], [hx - hr - 1.4, hy + hr * 0.8], [hx - hr - 1.8, hy + hr + 4.2], [hx - hr - 0.2, hy + hr + 5.6], 12), 1.9, 0.95, 'b');
      }
      if (o.tusks) {
        P.line(bez([hx - hr * 0.25, hy + hr * 0.55], [hx - hr - 0.2, hy + hr + 2.4], [hx - hr - 3.6, hy + hr + 2], [hx - hr - 4, hy + hr * 0.1], 12), 1.05, 0.5, 't');
      }
          if (ox || oy) P.recolor(['b'], 'b~', (x, y) => inE(x, y, hx - 1, hy, hr + 2.5, hr + 1.2)); // las de atrás, más oscuras
    }
    // v3.53.10: la esfinge griega: cabeza de mujer con pelo rubio trenzado y
    // diadema de oro, sobre un pecho de persona que tapa el pelo y las plumas
    if (o.sphinx) {
      const hx = hx0 + 1.6, hy = hy0 - 4.2;
      // pecho y cuello (de persona), tapados por el pelo y un collar de plumas
      P.ell(hx + 1.4, hy + hr + 2.4, hr * 0.85, hr * 0.95, 'sk');
      P.line([[hx + 0.6, hy + 1], [hx + 1.2, hy + hr + 2.4]], 1.2, 1.2, 'sk');
      P.ell(hx + 1.4, hy + hr + 3.8, hr * 1.0, 1.9, 'c'); // pelaje de león que sube por el pecho
      // pelo largo detrás
      P.poly([[hx - hr * 0.5, hy - hr * 0.7], [hx + hr * 1.1, hy - hr * 0.8], [hx + hr * 1.5, hy + hr * 1.2], [hx + hr * 1.2, hy + hr * 2.4], [hx + hr * 0.3, hy + hr * 1.4]], 'h');
      // v3.53.11: la cara de frente, como la de los personajes (ojos de color, pelo largo)
      humanHead(P, hx + 0.4, hy + 0.2, hr * 0.82, { head: 'human', hair: 'long', hat: 'none', eyes: 'color', mouth: 'none', hero: true, blink: o.blink }, 'sk');
      { const my = hy + 0.2 + hr * 0.82 * 0.6; P.fine(hx + 0.15, my, 'r'); P.fine(hx + 0.65, my, 'r'); P.fine(hx + 0.4, my + 0.45, 'r'); }
      // trenzas a los costados
      for (const dx of [-hr * 0.95, hr * 1.75]) {
        const pts = [];
        for (let i = 0; i <= 7; i++) pts.push([hx + dx * 0.62 + 0.4 + Math.sin(i * 1.4) * 0.3, hy + 1.6 + i * 0.85]);
        P.line(pts, 0.6, 0.4, 'h~');
      }
      // diadema de oro
      P.line(bez([hx - hr * 0.55, hy - hr * 0.45], [hx - hr * 0.2, hy - hr * 0.95], [hx + hr * 1.0, hy - hr * 0.95], [hx + hr * 1.35, hy - hr * 0.45], 10), 0.4, 0.4, 'a');
      P.fine(hx + 0.4, hy - hr * 0.86, 'e');
    }
    if (o.wings === 'bat') batWingSide(P, cx - 1, cy - ry + 1.5, o.wingSize, false);
    if (o.wings === 'feather') featherWingSide(P, cx - 1, cy - ry + 1.5, o.wingSize, false);
    // v3.53.6: la quimera: una cabeza de cabra que sale del lomo
    if (o.goatHead) {
      // v3.53.9: cabeza de carnero que sale del pecho, de costado, con el cuerno enrulado
      const gx = xl + 1.2, gy = cy + ry * 0.75;
      P.line([[gx + 3, gy - 0.4], [gx + 1, gy]], 1.8, 1.6, 'gt');
      P.ell(gx, gy, 2.4, 2.1, 'gt');
      P.poly([[gx - 1.2, gy - 0.6], [gx - 4.4, gy + 0.8], [gx - 4.2, gy + 2.2], [gx - 0.6, gy + 2.2]], 'gt');
      P.line([[gx - 4, gy + 1.7], [gx - 1.4, gy + 1.9]], 0.25, 0.25, 'o');
      P.fine(gx - 3.4, gy + 2.4, 't'); P.fine(gx - 2.4, gy + 2.4, 't');
      const curl = [];
      for (let i = 0; i <= 16; i++) { const t = i / 16, an = -Math.PI * 0.6 + t * Math.PI * 1.9, r = 2.3 - t * 1.4; curl.push([gx + 0.9 + Math.cos(an) * r, gy - 0.6 + Math.sin(an) * r]); }
      P.line(curl, 0.85, 0.4, 'a');
      P.fine(gx - 1.4, gy - 0.4, 'e2');
      P.fine(gx - 3.8, gy + 0.9, 'k');
    }
  }

  function beastEars(P, hx, hy, hr, o, far) {
    const e = o.ears || 'pointy';
    if (e === 'none') return;
    const d = far ? 1.8 : 0;
    const ek = o.earKey || 'b'; // v3.7: orejas de otro color (panda)
    const k = far ? `${ek}~` : ek;
    if (e === 'pointy' || e === 'cat') {
      const tall = e === 'cat' ? 2.6 : 3;
      P.poly([[hx - 0.4 + d, hy - hr * 0.5], [hx + hr * 0.25 + d, hy - hr - tall], [hx + hr * 0.95 + d, hy - hr * 0.3]], k);
      if (!far) P.poly([[hx + 0.5, hy - hr * 0.6], [hx + hr * 0.3, hy - hr - tall + 1.6], [hx + hr * 0.7, hy - hr * 0.55]], 'c');
    } else if (e === 'round') {
      P.ell(hx + hr * 0.45 + d, hy - hr * 0.82, hr * 0.42, hr * 0.42, k);
      if (!far) P.ell(hx + hr * 0.45, hy - hr * 0.8, hr * 0.22, hr * 0.22, 'a');
    } else if (e === 'small') {
      P.poly([[hx + 0.4 + d, hy - hr * 0.7], [hx + 1.6 + d, hy - hr - 1.3], [hx + 2.4 + d, hy - hr * 0.55]], k);
    } else if (e === 'long') {
      P.ell(hx + 1.6 + d, hy - hr - 2.4, 1.1, 3.4, k);
    }
  }

  function beastTail(P, x0, y0, o) {
    const t = o.tail || 'thin';
    const k = o.tailKey || 'b';
    if (t === 'none') return;
    if (t === 'thin') P.line(bez([x0, y0 + 2], [x0 + 4, y0 + 6], [x0 + 6, y0 + 1], [x0 + 8.5, y0 - 1.5]), 0.65, 0.45, o.tailKey || 'a');
    else if (t === 'bushy') {
      P.line(bez([x0 - 0.5, y0], [x0 + 3.5, y0 - 1], [x0 + 5.5, y0 + 2.5], [x0 + 5, y0 + 7.5]), 1.3, 1.0, k, 2.2);
      if (o.tailTip) P.dot(x0 + 5, y0 + 7.2, 1.3, o.tailTip);
    } else if (t === 'up') P.line(bez([x0, y0], [x0 + 2.5, y0 - 1], [x0 + 3.5, y0 - 6], [x0 + 2, y0 - 10]), 0.9, 0.8, k);
    else if (t === 'curl') P.line([[x0, y0], [x0 + 1.8, y0 - 1], [x0 + 2.4, y0 - 2.6], [x0 + 1.2, y0 - 3.2], [x0 + 0.8, y0 - 2]], 0.55, 0.45, k);
    else if (t === 'short') P.dot(x0 + 0.6, y0, 1.4, k);
    // v3.38: cola gruesa de dinosaurio, con maza (anquilosaurio) o con púas (estegosaurio)
    else if (t === 'club' || t === 'thag' || t === 'dino') {
      const pts = bez([x0 - 1, y0], [x0 + 3, y0 + 0.5], [x0 + 6, y0 + 2.5], [Math.min(30.5, x0 + 9.5), y0 + 4.5], 12);
      P.line(pts, 2.4, 0.8, k);
      const e = pts[pts.length - 1];
      if (t === 'club') P.ell(e[0] - 0.4, e[1], 2.2, 1.8, 'a');
      if (t === 'thag') for (const [dx, dy] of [[-2.6, -1.4], [-0.6, -0.8]]) { P.line([[e[0] + dx, e[1] + dy], [e[0] + dx + 1.6, e[1] + dy - 3.2]], 0.6, 0.2, 'a'); P.line([[e[0] + dx + 0.4, e[1] + dy + 0.6], [e[0] + dx + 2.6, e[1] + dy - 1.6]], 0.5, 0.2, 'a'); }
    }
    // v3.7: cola de penacho para arriba (kitsune: varias, abiertas en abanico con _dx)
    else if (t === 'plume') {
      let pts;
      if (o._ang != null) {
        const L = o._thin ? 8 : 9;
        const ca = Math.cos(o._ang), sa = Math.sin(o._ang);
        const tip = [Math.min(30.5 + (o.tailRoom || 0), x0 + 1.5 + ca * L), Math.max(1.5, y0 + sa * L)];
        pts = bez([x0 - 0.5, y0], [x0 + 2.2, y0 - 0.3], [x0 + 1.5 + ca * L * 0.55 + 1, y0 + sa * L * 0.55], tip);
      } else {
        const dx = o._dx || 0;
        pts = bez([x0 - 0.5, y0], [x0 + 3, y0 - 0.5], [x0 + 5 + dx, y0 - 4], [x0 + 3 + dx * 1.6, y0 - 9 + Math.abs(dx) * 0.4]);
      }
      if (o._thin) P.line(pts, 0.75, 0.6, k, 1.2);
      else P.line(pts, 1.1, 0.9, k, 1.9);
      const e = pts[pts.length - 1];
      if (o.tailTip) P.dot(e[0], e[1], o._thin ? 0.95 : 1.2, o.tailTip);
    }
    else if (t === 'stinger') {
      const pts = bez([x0, y0], [x0 + 6, y0 - 3], [x0 + 4, y0 - 14], [x0 - 4.5, y0 - 13.5], 12);
      pts.forEach((p, i) => { if (i % 2 === 0) P.dot(p[0], p[1], 1.5 - i * 0.04, 'b~'); });
      const e = pts[pts.length - 1];
      P.poly([[e[0] + 0.5, e[1] - 1.4], [e[0] - 2.8, e[1] + 1.4], [e[0] + 0.8, e[1] + 1.2]], 'a');
    } else if (t === 'lizard') P.line(bez([x0 - 0.5, y0 + 0.5], [x0 + 3, y0 + 1], [x0 + 6, y0 + 3], [Math.min(30, x0 + 9), y0 + 5.5]), 2.0, 0.5, k);
    else if (t === 'snake') {
      const pts = bez([x0, y0], [x0 + 5, y0 - 1], [x0 + 6, y0 - 7], [x0 + 3, y0 - 9], 12);
      const sk = o.snakeKey || 'c~';
      P.line(pts, 0.9, 1.0, sk);
      const e = pts[pts.length - 1];
      P.ell(e[0] - 0.5, e[1] - 0.6, 1.8, 1.3, sk);
      if (o.snakeKey) { P.ell(e[0] - 1.8, e[1] - 0.2, 1.2, 0.8, sk); P.line([[e[0] - 2.8, e[1]], [e[0] - 4, e[1] + 0.2], [e[0] - 4.4, e[1] - 0.4]], 0.22, 0.2, 'r'); }
      P.put(e[0] - 1, e[1] - 1, 'e');
    }
  }

  // ============================================================
  // PLAN: dragón (de perfil, alas levantadas) — también hidra
  // ============================================================

  function planDragon(P, o) {
    const GY = 29.5;
    const heads = o.heads || 1;
    const cx = 19, cy = 21.5, rx = 7.6, ry = 4.8;
    if (o.wings !== false) dragonWing(P, cx - 1, cy - 3.5, true, o);
    P.line([[cx - 4.5, cy + 1], [cx - 4.2, GY - 1.4]], 1.5, 1.3, 'b~');
    P.line([[cx + 5, cy + 1], [cx + 5.4, GY - 1.4]], 1.7, 1.3, 'b~');
    const tail = bez([cx + rx - 1, cy - 0.5], [cx + rx + 5, cy - 1], [cx + rx + 4, GY - 0.5], [cx + 3, GY - 1.6], 16);
    P.line(tail, 2.3, 0.6, 'b');
    const tt = tail[tail.length - 1];
    P.poly([[tt[0] + 0.8, tt[1] - 1.8], [tt[0] - 2.8, tt[1] + 0.1], [tt[0] + 0.8, tt[1] + 1.4]], 'a');
    P.ell(cx, cy, rx, ry, 'b');
    P.recolor(['b'], 'c', (x, y) => inE(x, y, cx - 1, cy + ry * 0.7, rx * 0.85, ry * 0.55));
    for (let s = cx - rx + 2; s < cx + rx - 1; s += 2) P.recolor(['c'], 'c~', (x) => Math.abs(x - s) < 0.5);
    ridge(P, cx - rx + 2, cx + rx - 1, (x) => cy - ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)) + 0.4, 'spikes', 'a');
    const leg = (x, front) => {
      P.line([[x, cy + 1], [x + (front ? -0.8 : 0.6), cy + 4], [x + (front ? -0.3 : 0.2), GY - 1.3]], 1.9, 1.5, 'b');
      P.ell(x - 0.8, GY - 0.9, 2.2, 0.9, 'b');
      P.put(x - 2.6, GY - 1, 'a'); P.put(x - 1.6, GY - 1, 'a');
    };
    leg(cx - 5.5, true); leg(cx + 4, false);
    const headsAt = heads === 1
      ? [{ base: [cx - rx + 2.5, cy - 2], hx: 6.5, hy: 8.5 }]
      : [{ base: [cx - rx + 3, cy - 2.5], hx: 14, hy: 5 }, { base: [cx - rx + 2, cy - 1.5], hx: 6, hy: 9.5 }, { base: [cx - rx + 4.5, cy - 3], hx: 24, hy: 8, flip: true }];
    for (const hd of headsAt) {
      const neck = bez(hd.base, [hd.base[0] - 2, hd.base[1] - 4], [hd.hx + (hd.flip ? -3 : 3), hd.hy + 5], [hd.hx + (hd.flip ? -1.5 : 1.5), hd.hy + 1.5], 12);
      P.line(neck, heads > 1 ? 1.7 : 2.4, heads > 1 ? 1.3 : 1.7, 'b');
      dragonHead(P, hd.hx, hd.hy, hd.flip, heads > 1 ? 0.82 : 1);
    }
    if (o.wings !== false) dragonWing(P, cx - 3, cy - 3.5, false, o);
    if (o.lava) P.recolor(['b'], 'f', (x, y) => ((Math.floor(x) * 7 + Math.floor(y) * 13) % 17 === 0));
  }

  function dragonHead(P, hx, hy, flip, s) {
    const d = flip ? -1 : 1;
    P.ell(hx, hy, 3.4 * s, 2.5 * s, 'b');
    P.ell(hx - d * 3.2 * s, hy + 0.7 * s, 2.5 * s, 1.5 * s, 'b');
    P.recolor(['b'], 'c', (x, y) => y > hy + 0.9 * s && inE(x, y, hx - d * 2 * s, hy + 0.9 * s, 4.5 * s, 1.3 * s));
    P.line([[hx + d * 1 * s, hy - 1.6 * s], [hx + d * 3.4 * s, hy - 3.6 * s], [hx + d * 5 * s, hy - 4 * s]], 0.8 * s, 0.35, 'a');
    if (s >= 1) P.line([[hx + d * 2 * s, hy - 0.8 * s], [hx + d * 4.6 * s, hy - 1.6 * s]], 0.6, 0.3, 'a');
    P.put(hx - d * 0.8 * s - (flip ? 0 : 0.6), hy - 0.8 * s, 'e');
    P.put(hx - d * 5.3 * s, hy + 0.1, 'k');
    P.put(hx - d * 4.4 * s, hy + 1.7 * s, 't');
    P.put(hx - d * 2.4 * s, hy + 1.7 * s, 't');
  }

  function dragonWing(P, x, y, far, o) {
    const k = far ? 'wg~' : 'wg';
    const bone = far ? 'o' : 'wg~';
    const d = far ? 3.5 : 0;
    const big = o.big ? 1.1 : 1;
    const top = Math.max(1, y - 17 * big) + (o.breath ? 3 : 0); // v3.31: aletea
    const pts = [[x + 1 + d, y + 0.5], [x - 0.5 + d, y - 8], [x + 1.5 + d, top + 2], [x + 6 + d, top], [x + 11 * big + d, top + 3], [x + 12.5 * big + d, y - 8],
      [x + 10.5 * big + d, y - 8.5], [x + 8.5 * big + d, y - 5], [x + 6.2 + d, y - 6.5], [x + 4 + d, y - 2.5]];
    P.poly(pts, k);
    P.line([[x + 1 + d, y], [x - 0.5 + d, y - 8], [x + 1.5 + d, top + 2]], 0.8, 0.5, far ? 'wg~' : 'b');
    P.line([[x - 0.5 + d, y - 8], [x + 6 + d, top + 0.5]], 0.4, 0.35, bone);
    P.line([[x - 0.5 + d, y - 8], [x + 11 * big + d, top + 3.5]], 0.4, 0.35, bone);
    P.line([[x - 0.5 + d, y - 8], [x + 12.5 * big + d, y - 8.5]], 0.4, 0.35, bone);
  }

  // ============================================================
  // PLAN: aves y murciélago
  // ============================================================

  function planBird(P, o) {
    const GY = 29.5;
    const cx = 17, cy = 18.5;
    const tail = o.tail === 'flame'
      ? [[cx + 5, cy + 1], [cx + 13, cy + 7], [cx + 10, cy + 5.5], [cx + 13, cy + 10.5], [cx + 7, cy + 5]]
      : [[cx + 5, cy], [cx + 12, cy + 4.5], [cx + 11.5, cy + 6.5], [cx + 5, cy + 4]];
    if (o.snakeTail) {
      const st = bez([cx + 4, cy + 2], [cx + 13, cy + 1], [cx + 14, cy + 11], [cx + 8, GY - 1.5], 14);
      P.line(st, 2, 1, 'sn');
      st.forEach(([x, y], i) => { if (i % 3 === 1) P.put(x, y - 1, 'sn~'); });
      const [tx, ty] = st[st.length - 1];
      P.ell(tx - 1.2, ty, 1.8, 1.3, 'sn'); P.put(tx - 1.8, ty - 0.6, 'e'); P.put(tx - 3.4, ty + 0.4, 'r');
    } else P.poly(tail, o.tail === 'flame' ? 'f' : 'b~');
    if (o.tail === 'flame') P.line([[cx + 6, cy + 2.5], [cx + 11, cy + 6]], 0.8, 0.4, 'c');
    if (o.wing === 'spread') { const u = o.breath ? 3 : 0; P.poly([[cx - 1, cy - 3], [cx + 3, cy - 13 + u], [cx + 7, cy - 15 + u], [cx + 6.5, cy - 9 + u * 0.6], [cx + 3, cy - 3]], 'wg~'); }
    for (const lx of [cx - 1.5, cx + 1.2]) {
      P.line([[lx, cy + 5], [lx - 0.3, GY - 1.2]], 0.5, 0.45, 'a');
      P.line([[lx - 2, GY - 0.8], [lx + 1, GY - 0.8]], 0.5, 0.5, 'a');
    }
    P.ell(cx, cy, 7, 6.2, 'b');
    P.recolor(['b'], 'c', (x, y) => inE(x, y, cx - 2.5, cy + 2.2, 4.2, 4));
    if (o.chest === 'bars') for (let y = cy - 1; y < cy + 6; y += 2) P.recolor(['c'], 'b~', (x, yy) => Math.abs(yy - y) < 0.5 && (Math.floor(x) % 2 === 0));
    const hx = cx - 6, hy = cy - 6;
    P.ell(hx, hy, 4.1, 3.9, o.headKey || 'b');
    if (o.comb) {
      for (const [x, h] of [[hx - 1.6, 2.2], [hx, 3], [hx + 1.6, 2.4]]) P.ell(x, hy - 3.4 - h * 0.4, 1, h * 0.7, 'r');
      P.ell(hx - 3.6, hy + 2.8, 0.9, 1.4, 'r');
    }
    if (o.crest) {
      P.line([[hx + 1, hy - 3], [hx + 3, hy - 7], [hx + 5.5, hy - 7.5]], 0.7, 0.4, 'f');
      P.line([[hx + 2, hy - 2.5], [hx + 5, hy - 5]], 0.6, 0.35, 'c');
    }
    if (o.beak === 'hook') P.poly([[hx - 2.8, hy - 1], [hx - 6.8, hy], [hx - 6.2, hy + 2.4], [hx - 5.2, hy + 1], [hx - 2.8, hy + 1.5]], 'a');
    else P.poly([[hx - 3, hy - 0.8], [hx - 6.6, hy + 0.6], [hx - 3, hy + 1.8]], 'a');
    P.put(hx - 4.4, hy + 0.6, 'o');
    P.put(hx - 1.4, hy - 1, 'k'); P.put(hx - 0.4, hy - 1, 'e');
    if (o.wing === 'spread') {
      const u = o.breath ? 3 : 0; // v3.31: aletea
      P.poly([[cx - 4, cy - 2], [cx - 1, cy - 12 + u * 0.6], [cx + 4, cy - 17 + u], [cx + 9, cy - 16 + u], [cx + 8, cy - 10 + u * 0.6], [cx + 5, cy - 5], [cx + 2, cy + 1]], 'wg');
      for (let i = 0; i < 4; i++) P.line([[cx + i * 2.2, cy - 14 + i * 2 + u * 0.8], [cx + 1.5 + i * 2.2, cy - 9 + i * 2 + u * 0.6]], 0.45, 0.35, 'wg~');
      if (o.tail === 'flame') P.recolor(['wg'], 'f', (x, y) => y < cy - 13);
    } else {
      P.ell(cx + 1.5, cy + 0.2, 5, 3.6, 'wg');
      for (let i = 0; i < 3; i++) P.line([[cx + 1 + i * 1.8, cy + 1.5], [cx + 3.5 + i * 1.8, cy + 3.2]], 0.45, 0.35, 'wg~');
    }
  }

  function planOwl(P) {
    P.ell(16, 19.5, 8.6, 9.6, 'b');
    P.poly([[9.5, 6], [11, 10.5], [13.5, 8]], 'b');
    P.poly([[22.5, 6], [21, 10.5], [18.5, 8]], 'b');
    P.ell(16, 13.6, 7.4, 5.6, 'c');
    P.ell(12.6, 13.2, 2.8, 2.8, 'hl'); P.ell(19.4, 13.2, 2.8, 2.8, 'hl');
    P.ell(12.6, 13.2, 1.9, 1.9, 'e'); P.ell(19.4, 13.2, 1.9, 1.9, 'e');
    P.ell(12.8, 13.2, 0.9, 0.9, 'k'); P.ell(19.2, 13.2, 0.9, 0.9, 'k');
    P.poly([[15, 15], [17, 15], [16, 18]], 'a');
    P.recolor(['b'], 'c', (x, y) => y > 19 && inE(x, y, 16, 22.5, 5.2, 6));
    for (let y = 20; y < 28; y += 2) for (let x = 13; x < 20; x += 2) P.put(x + (y % 4 === 0 ? 0 : 1), y, 'h');
    P.ell(8.6, 20.5, 2.4, 6.5, 'b~'); P.ell(23.4, 20.5, 2.4, 6.5, 'b~');
    for (const x of [13, 14.5, 17.5, 19]) P.put(x, 29, 'a');
  }

  function planBat(P, o = {}) {
    const u = o.breath ? 4 : 0; // v3.31: aletea (las alas bajan)
    const wing = (d) => {
      const X = (v) => 16 + d * v;
      P.poly([[X(2), 13], [X(6), 7 + u * 0.5], [X(10), 6 + u], [X(15), 9 + u * 1.4], [X(14.5), 18 + u], [X(12), 15.5 + u * 0.8], [X(10), 19 + u * 0.6], [X(7.5), 16 + u * 0.4], [X(5), 20], [X(3), 17]], 'wg');
      P.line([[X(2.5), 13.5], [X(6), 7 + u * 0.5], [X(10), 6 + u]], 0.6, 0.45, 'a');
      P.line([[X(6), 7 + u * 0.5], [X(14.5), 17.5 + u]], 0.45, 0.4, 'a');
      P.line([[X(6), 7 + u * 0.5], [X(10), 18.5 + u * 0.6]], 0.45, 0.4, 'a');
      P.line([[X(6), 7 + u * 0.5], [X(5), 19.5]], 0.45, 0.4, 'a');
    };
    wing(-1); wing(1);
    P.ell(16, 17, 3.6, 5.2, 'b');
    P.recolor(['b'], 'c', (x, y) => inE(x, y, 16, 18.5, 2.2, 3));
    P.poly([[12.8, 10.5], [12.6, 4.5], [15, 8.5]], 'b'); P.poly([[19.2, 10.5], [19.4, 4.5], [17, 8.5]], 'b');
    P.ell(16, 11.2, 3.7, 3.3, 'b');
    P.put(14, 10.5, 'e'); P.put(17, 10.5, 'e');
    P.put(15, 13, 't'); P.put(16, 13, 't');
    P.put(14.5, 22.5, 'a'); P.put(16.5, 22.5, 'a');
  }

  // ============================================================
  // PLAN: bichos (araña, escorpión, cangrejo)
  // ============================================================

  function planSpider(P) {
    const legs = (far) => {
      const k = far ? 'b~' : 'b';
      for (let i = 0; i < 4; i++) {
        const sx = 12 + i * 2.3 + (far ? 1.5 : 0), sy = 19.5;
        const kx = 6 - i * 0.6 + (far ? 1.5 : 0) + i * 4.6, ky = 11 + i * 0.6 - (far ? 1 : 0);
        const fx = 2 + i * 7.8 + (far ? 1.6 : 0), fy = 29.2;
        P.line([[sx, sy], [kx, ky], [fx, fy]], 0.75, 0.5, k);
      }
    };
    legs(true);
    P.ell(21, 17, 8.2, 7.4, 'b');
    P.recolor(['b'], 'c', (x, y) => (Math.abs(x - 21) < 1.1 && y > 13 && y < 21) || inE(x, y, 21, 14, 2.4, 1.4) || inE(x, y, 21, 20.4, 2.6, 1.6));
    legs(false);
    P.ell(11.5, 21, 5, 4.2, 'b');
    for (const [x, y] of [[8.5, 19.5], [10, 19], [8, 21], [9.6, 20.6]]) P.put(x, y, 'e');
    P.put(7.5, 24, 'a'); P.put(9.5, 24.5, 'a'); P.put(7.6, 25, 'a');
  }

  function planScorpion(P) {
    const GY = 29.5;
    for (let i = 0; i < 4; i++) P.line([[12 + i * 2.6, 24], [10 + i * 3.2, 27], [9 + i * 3.4, GY - 0.8]], 0.55, 0.45, i % 2 ? 'b~' : 'b');
    for (let i = 0; i < 5; i++) P.ell(12 + i * 2.6, 23.5, 2.6, 2.7 - i * 0.12, 'b');
    const tail = bez([24, 22], [30, 19], [29.5, 8], [21, 6.5], 10);
    tail.forEach((p, i) => P.dot(p[0], p[1], 1.9 - i * 0.07, i % 2 ? 'b' : 'b~'));
    const tp = tail[tail.length - 1];
    P.poly([[tp[0] + 0.4, tp[1] - 1.5], [tp[0] - 3.2, tp[1] + 2.2], [tp[0] + 0.6, tp[1] + 1.4]], 'a');
    P.line([[10, 22.5], [7, 20], [5, 17.5]], 0.9, 0.8, 'b');
    P.ell(4, 15.5, 2.8, 2.2, 'c');
    P.ell(2.6, 13.6, 1.6, 1.2, 'c');
    P.put(3.5, 14.5, 'o');
    P.line([[11, 25], [7, 25.5], [5, 23]], 0.8, 0.7, 'b~');
    P.ell(3.8, 22.5, 2.2, 1.7, 'c~');
    P.put(9.5, 21.5, 'e'); P.put(10.5, 21.5, 'e');
  }

  function planCrab(P) {
    for (const d of [-1, 1]) {
      for (let i = 0; i < 3; i++) P.line([[16 + d * (5 + i * 1.6), 22], [16 + d * (9 + i * 2), 25 + i * 0.6], [16 + d * (10 + i * 2.2), 29]], 0.6, 0.45, 'b~');
      P.line([[16 + d * 7, 19], [16 + d * 10.5, 14], [16 + d * 11, 11]], 1.1, 0.9, 'b');
      P.ell(16 + d * 11.2, 8.6, 3.2, 3.6, 'b');
      P.poly([[16 + d * 10.6, 5.4], [16 + d * 11.6, 8.6], [16 + d * 13.2, 4.6]], null);
      P.recolor(['b'], 'c', (x, y) => inE(x, y, 16 + d * 10.6, 7.6, 1.5, 1.5));
      P.line([[16 + d * 3, 15.5], [16 + d * 3.4, 11.5]], 0.5, 0.5, 'b');
      P.put(16 + d * 3.4 - (d < 0 ? 1 : 0), 10.6, 'e');
    }
    P.ell(16, 20, 10.2, 6.3, 'b');
    P.recolor(['b'], 'c', (x, y) => y < 18 && inE(x, y, 16, 19, 7, 3.8) && ((Math.floor(x) + Math.floor(y)) % 3 === 0));
    P.line([[13, 23.5], [19, 23.5]], 0.45, 0.45, 'o');
  }

  // ============================================================
  // PLAN: serpiente
  // ============================================================

  function planSerpent(P, o) {
    const path = bez([29, 26.5], [22, 30], [10, 27], [14, 21], 16)
      .concat(bez([14, 21], [18, 16], [19, 11], [11, 9], 14).slice(1));
    P.line(path, 0.9, o.big ? 2.7 : 2.3, 'b', o.big ? 2.9 : 2.5);
    P.line(path.slice(6, path.length - 3).map(([x, y]) => [x + 0.7, y + 0.9]), 0.8, 1.0, 'c', 1.0);
    if (o.fin) {
      for (let i = 14; i < path.length - 3; i += 2) {
        const [x, y] = path[i];
        P.poly([[x - 0.8, y - 1.6], [x + 1.6, y - 4], [x + 1.6, y - 1.2]], 'a');
      }
    }
    path.forEach(([x, y], i) => { if (i % 4 === 2 && i < path.length - 5) P.put(x - 0.5, y - 1.2, 'b~'); });
    const hx = 9, hy = 8.6;
    P.ell(hx, hy, 4.2, 2.9, 'b');
    P.ell(hx - 2.8, hy + 0.6, 2.4, 1.9, 'b');
    P.put(hx - 0.6, hy - 1.3, 'e'); P.put(hx - 1.6, hy - 1.3, 'k');
    P.put(hx - 4.6, hy, 'k');
    if (o.crown) for (const [x, h] of [[hx - 1.5, 3.2], [hx + 0.8, 4.2], [hx + 3, 3.2]]) P.poly([[x - 1, hy - 2], [x, hy - 2 - h], [x + 1, hy - 2]], 'a');
    if (!o.breath) { // v3.31: la lengua entra y sale
      P.line([[hx - 4.8, hy + 1.5], [hx - 7, hy + 2]], 0.4, 0.4, 'r');
      P.put(hx - 7.6, hy + 1.2, 'r'); P.put(hx - 7.6, hy + 2.8, 'r');
    }
  }

  // ============================================================
  // PLAN: limo, fantasma, elemental, gólem, árbol, ojo, pulpo, pez, tortuga
  // ============================================================

  function planSlime(P) {
    P.ell(16, 22.5, 12.4, 8.2, 'b');
    P.ell(16, 17, 8.4, 8.2, 'b');
    P.recolor(['b'], null, (x, y) => y > 29.6);
    P.ell(7.5, 28.6, 1.6, 1.2, 'b'); P.ell(24.6, 28.8, 1.5, 1.1, 'b');
    P.recolor(['b'], 'c', (x, y) => inE(x, y, 16, 23, 9, 5.2) && ((Math.floor(x * 1.7 + y) % 7) === 0));
    P.line([[9.5, 15], [11.5, 11.5], [14, 10]], 0.7, 0.55, 'hl');
    P.rect(12, 18, 2, 3, 'k'); P.rect(18, 18, 2, 3, 'k');
    P.put(12, 18, 'hl'); P.put(18, 18, 'hl');
    P.line([[14.5, 23.5], [16, 24.3], [17.5, 23.5]], 0.45, 0.45, 'k');
  }

  function planGhost(P, o) {
    if (o.hair) P.poly([[7.5, 9], [5.5, 25], [9, 21], [11, 26], [13, 13], [19, 13], [21, 26], [23, 21], [26.5, 25], [24.5, 9]], 'h');
    P.poly([[8, 13], [8.5, 24], [10, 28.5], [12, 25], [14, 29.5], [16, 26], [18, 29.5], [20, 25], [22, 28.5], [23.5, 24], [24, 13]], 'b');
    if (o.hood) P.ell(16, 11.5, 9.6, 9.8, 'cl');
    P.ell(16, 12, 8, 8.4, 'b');
    P.recolor(['b'], 'c', (x, y) => inE(x, y, 14.5, 11, 4.5, 5));
    if (o.hood) {
      P.recolor(['b', 'c'], 'cl', (x, y) => y < 8.5 || !inE(x, y, 16, 13, 6, 6.8));
      P.recolor(['b', 'c'], 'k', (x, y) => inE(x, y, 16, 13, 5.5, 6.2));
      P.put(13.5, 12.5, 'e'); P.put(14.5, 12.5, 'e'); P.put(17.5, 12.5, 'e'); P.put(18.5, 12.5, 'e');
    } else {
      P.ell(13, 12, 1.5, 2.2, 'k'); P.ell(19, 12, 1.5, 2.2, 'k');
      P.put(13, 12, 'e'); P.put(19, 12, 'e');
      P.ell(16, o.scream ? 17.5 : 17, o.scream ? 1.6 : 1.4, o.scream ? 2.4 : 1, 'k');
    }
    P.line([[9, 16], [5.5, 18], [4, 21.5]], 1.6, 0.5, 'b');
    P.line([[23, 16], [26.5, 18], [28, 21.5]], 1.6, 0.5, 'b');
    if (o.chains) for (const [x, y] of [[5, 22], [6, 23.5], [27, 22], [26, 23.5], [7, 25]]) P.put(x, y, 'a');
  }

  function planElemental(P, o) {
    const kind = o.kind || 'fire';
    if (kind === 'fire') {
      P.poly([[8, 29], [5.5, 21], [7.5, 15], [6, 8], [10, 11.5], [10.5, 3.5], [14, 9], [16, 1], [18, 9], [21.5, 3.5], [22, 11.5], [26, 8], [24.5, 15], [26.5, 21], [24, 29]], 'b');
      P.poly([[11, 28], [9.5, 21], [11, 16], [12.5, 11], [14.5, 14], [16, 7], [17.5, 14], [19.5, 11], [21, 16], [22.5, 21], [21, 28]], 'c');
      P.poly([[13.5, 27], [13, 22], [14.5, 19], [16, 15], [17.5, 19], [19, 22], [18.5, 27]], 'f');
      P.ell(13.4, 17.6, 1.3, 1.7, 'k'); P.ell(18.6, 17.6, 1.3, 1.7, 'k');
      P.put(13.4, 17.4, 'hl'); P.put(18.6, 17.4, 'hl');
      P.ell(16, 22.4, 1.8, 1.1, 'k');
      for (const [x, y] of [[4, 6], [27.5, 12], [3.5, 15], [28, 4]]) P.put(x, y, 'c');
    } else if (kind === 'storm') { // v3.31: nube de tormenta con rayos
      const zig = (pts, w) => { P.line(pts, w, w * 0.7, 'c'); };
      zig([[12, 16], [9, 21], [12, 21.5], [8, 28.5]], 0.9);
      zig([[20, 16], [23, 20.5], [20.5, 21], [24.5, 28.5]], 0.9);
      zig([[16, 17], [14, 22], [17.5, 22.5], [15, 29.5]], 1.1);
      P.line([[15.5, 18], [14.6, 21.5]], 0.4, 0.4, 'f');
      for (const [x, y, rx, ry] of [[9, 12, 4.6, 3.8], [16, 9.5, 6, 5.2], [23, 12, 4.6, 3.8], [12.5, 14.5, 4.4, 3], [19.5, 14.5, 4.4, 3]]) P.ell(x, y, rx, ry, 'b');
      P.recolor(['b'], 'b~', (x, y) => y > 15.5);
      P.recolor(['b'], 'hl', (x, y) => inE(x, y, 14, 6.2, 3, 0.8));
      P.ell(13.2, 11.6, 1.3, 1.1, 'k'); P.ell(18.8, 11.6, 1.3, 1.1, 'k');
      P.put(13.2, 11.6, 'e'); P.put(18.8, 11.6, 'e');
      for (const [x, y] of [[4, 6], [28, 7], [3.5, 19], [28.5, 21], [6, 26]]) P.put(x, y, 'c');
    } else if (kind === 'wisp') { // v3.31: llamita flotante
      P.poly([[16, 2], [19.5, 9], [22, 15], [21.5, 20.5], [16, 24.5], [10.5, 20.5], [10, 15], [12.5, 9]], 'b');
      P.poly([[16, 7], [18.5, 12], [19.6, 17], [16, 21.5], [12.4, 17], [13.5, 12]], 'c');
      P.ell(16, 17, 2.6, 3.2, 'f');
      P.line([[16, 24], [15, 27], [16.5, 29.5]], 1.2, 0.3, 'b');
      P.put(14.6, 16, 'e'); P.put(17.4, 16, 'e');
      for (const [x, y] of [[7, 8], [25, 6], [6, 22], [26, 24]]) P.put(x, y, 'c');
    } else if (kind === 'ice') {
      P.poly([[16, 3], [21, 10], [16, 13], [11, 10]], 'c');
      P.poly([[11, 13], [21, 13], [23, 22], [16, 28.5], [9, 22]], 'b');
      P.poly([[9, 13.5], [3, 9], [5, 18]], 'b'); P.poly([[23, 13.5], [29, 9], [27, 18]], 'b');
      P.poly([[12, 24], [10, 29.5], [14.5, 27]], 'c'); P.poly([[20, 24], [22, 29.5], [17.5, 27]], 'c');
      P.line([[13, 15], [16, 26]], 0.45, 0.45, 'f'); P.line([[19, 15], [17, 24]], 0.45, 0.45, 'hl');
      P.put(14, 8.5, 'e'); P.put(18, 8.5, 'e');
      for (const [x, y] of [[5, 5], [27, 4], [3, 24], [28.5, 25]]) P.put(x, y, 'f');
    } else {
      for (let a = 0; a < 12; a++) {
        const ang = a / 12 * Math.PI * 2;
        P.put(16 + Math.cos(ang) * 13.5, 15.5 + Math.sin(ang) * 13, a % 3 === 0 ? 'f' : 'c');
      }
      P.ell(16, 15.5, 9.4, 9.4, 'b');
      P.line(bez([9, 12], [12, 7], [20, 7], [22, 12], 10), 0.6, 0.6, 'c');
      P.line(bez([10, 20], [13, 24], [19, 24.5], [23, 19], 10), 0.6, 0.6, 'c');
      P.ell(16, 15.5, 4, 4, 'c');
      P.ell(16, 15.5, 2.2, 2.2, 'f');
      P.put(14, 14, 'e'); P.put(18, 14, 'e');
      P.line([[13, 26], [16, 29.5], [19, 26]], 0.6, 0.6, 'b~');
    }
  }

  function planGolem(P, o) {
    const lava = !!o.lava;
    P.rect(9, 23, 5, 6, 'b~'); P.rect(18, 23, 5, 6, 'b~');
    P.rect(8, 27.5, 6.5, 2, 'b'); P.rect(17.5, 27.5, 6.5, 2, 'b');
    P.poly([[7, 10], [25, 10], [26.5, 13], [25, 24], [7, 24], [5.5, 13]], 'b');
    P.rect(11.5, 4, 9, 7, 'b');
    P.rect(13, 7, 2, 1, 'g'); P.rect(17, 7, 2, 1, 'g');
    for (const d of [-1, 1]) {
      const x = d < 0 ? 1.5 : 25.5;
      P.rect(x, 11, 5, 11, 'b~');
      P.rect(x - 0.5, 21, 6, 5, 'b');
    }
    P.poly([[16, 13.5], [18.5, 16.5], [16, 19.5], [13.5, 16.5]], lava ? 'f' : 'g');
    const crack = lava ? 'f' : 'o';
    P.line([[9, 11], [11, 14], [10, 17]], 0.45, 0.45, crack);
    P.line([[22, 19], [20, 21.5], [21.5, 23]], 0.45, 0.45, crack);
    P.line([[3, 14], [4.5, 17]], 0.45, 0.45, crack);
    P.line([[12.5, 4.5], [14, 6]], 0.45, 0.45, crack);
    if (!lava) P.recolor(['b'], 'c', (x, y) => ((Math.floor(x) * 5 + Math.floor(y) * 3) % 11 === 0));
  }

  function planTree(P, o) {
    for (const d of [-1, 1]) P.line([[16 + d * 3, 26], [16 + d * 7, 28.5], [16 + d * 9, 29.5]], 1.2, 0.5, 'b');
    P.poly([[10, 29.5], [11.5, 14], [20.5, 14], [22, 29.5]], 'b');
    for (const x of [13, 16, 19]) P.line([[x, 16], [x + 0.3, 28]], 0.4, 0.4, 'b~');
    for (const d of [-1, 1]) {
      P.line([[16 + d * 4, 17], [16 + d * 9, 13], [16 + d * 11.5, 8.5]], 1.3, 0.6, 'b');
      P.line([[16 + d * 9, 13], [16 + d * 13, 14]], 0.7, 0.45, 'b');
      P.ell(16 + d * 12, 7.5, 3.4, 2.6, 'a');
      P.ell(16 + d * 13.4, 13.4, 1.8, 1.5, 'a');
    }
    P.ell(16, 8, 9.5, 6.4, 'a'); P.ell(11, 10.5, 4.5, 3.6, 'a'); P.ell(21, 10.5, 4.5, 3.6, 'a');
    P.recolor(['a'], 'c', (x, y) => ((Math.floor(x * 1.3) + Math.floor(y * 2.1)) % 5 === 0));
    if (o.flowers) for (const [x, y] of [[10, 6], [19, 4], [23, 9], [14, 10]]) P.put(x, y, 'r');
    P.ell(13.5, 18.5, 1.5, 1.3, 'k'); P.ell(18.5, 18.5, 1.5, 1.3, 'k');
    P.put(13.5, 18.5, 'e'); P.put(18.5, 18.5, 'e');
    P.ell(16, 23, 2.4, 1.3, 'k');
  }

  function planEye(P) {
    for (const [x, y] of [[6, 4], [10, 1.5], [16, 0.8], [22, 1.5], [26, 4]]) {
      P.line(bez([16 + (x - 16) * 0.35, 9], [16 + (x - 16) * 0.6, 6], [x, y + 3], [x, y + 1.4], 8), 0.6, 0.5, 'b~');
      P.dot(x, y + 1, 1.3, 'hl');
      P.put(x, y + 1, 'e');
    }
    P.ell(16, 18.5, 11.2, 10.4, 'b');
    P.recolor(['b'], 'c', (x, y) => ((Math.floor(x) * 3 + Math.floor(y) * 7) % 13 === 0));
    P.ell(16, 15.5, 5.8, 5, 'hl');
    P.ell(16, 15.5, 3.2, 3.2, 'e');
    P.rect(15.5, 13.5, 1, 4, 'k');
    P.line([[10.5, 11.2], [16, 9.6], [21.5, 11.2]], 0.6, 0.6, 'b~');
    P.ell(16, 24.6, 6.4, 2.4, 'k');
    for (let x = 11; x <= 21; x += 2) { P.put(x, 23.2, 't'); P.put(x + 1, 26, 't'); }
  }

  function planTentacle(P, o) {
    const big = !!o.big;
    const base = 15.5;
    for (const [dx, curl] of [[-9, 1], [-6, 0.6], [-2.5, 0.2], [2.5, -0.2], [6, -0.6], [9, -1]]) {
      const p0 = [16 + dx * 0.35, base];
      const p3 = [16 + dx * (big ? 1.62 : 1.45), 27.5];
      const pts = bez(p0, [16 + dx * 0.6, base + 6], [p3[0] - dx * 0.4, 30], p3, 12);
      P.line(pts, big ? 2.1 : 1.8, 0.6, 'b');
      P.line([[p3[0], p3[1]], [p3[0] + curl * 2, p3[1] - 2.2], [p3[0] + curl * 3.2, p3[1] - 1]], 0.6, 0.45, 'b');
      pts.forEach(([x, y], i) => { if (i % 3 === 1 && i > 2) P.put(x + 0.4, y + 0.9, 'c'); });
    }
    P.ell(16, 10.5, big ? 8.8 : 8, big ? 9.4 : 8.6, 'b');
    P.recolor(['b'], 'c', (x, y) => y < 12 && ((Math.floor(x) * 5 + Math.floor(y) * 3) % 9 === 0));
    P.ell(12, 13.5, 2, 1.7, 'e'); P.ell(20, 13.5, 2, 1.7, 'e');
    P.rect(11, 13, 2, 1, 'k'); P.rect(19, 13, 2, 1, 'k');
  }

  /** v3.14: un solo brazo de tentáculo que sale del agua y se enrosca (los del Kraken). */
  function planTentacleArm(P) {
    const pts = bez([15, 31], [5, 22], [27, 15], [18, 6], 16);
    P.line(pts, 4.6, 1.3, 'b');
    P.line([[18, 6], [19.6, 3.6], [22.2, 3.8], [22.6, 6.2], [20.8, 7.4]], 1.0, 0.45, 'b');
    pts.forEach(([x, y], i) => { if (i > 1 && i < 14 && i % 2 === 0) P.put(x + (i < 8 ? 1.6 : -1.3), y + 0.2, 'c'); });
    P.recolor(['b'], 'c', (x, y) => ((Math.floor(x) * 7 + Math.floor(y) * 5) % 11 === 0));
    P.ell(15, 30.6, 9, 1.5, 'c');
    P.rect(7, 30, 2, 1, 'c'); P.rect(22, 30, 2, 1, 'c');
  }

  function planFish(P) {
    P.poly([[24.5, 17], [30.5, 8.5], [29, 17], [30.5, 25]], 'b~');
    P.poly([[12.5, 12.6], [17.5, 5], [20, 12.6]], 'b');
    P.ell(15, 17.4, 12.6, 5.3, 'b');
    P.poly([[2.3, 17.5], [6, 13.2], [6, 21.6]], 'b');
    P.recolor(['b'], 'c', (x, y) => y > 18.4);
    P.poly([[11, 20.5], [14.5, 26.5], [16, 20.5]], 'b~');
    for (const x of [9, 10.5, 12]) P.line([[x, 15], [x - 0.5, 18]], 0.4, 0.4, 'o');
    P.put(5.5, 15.5, 'k'); P.put(6.5, 15.5, 'k'); P.put(5.5, 15, 'hl');
    P.line([[3, 19], [8, 19.6]], 0.45, 0.45, 'o');
    for (let x = 3.5; x < 8; x += 1.4) P.put(x, 20, 't');
  }

  function planTurtle(P, o) {
    const GY = 29.5;
    const big = !!o.big;
    // v3.47: patas gruesas arriba, con la pata ancha y uñas
    const leg = (x, k, top = 23) => {
      P.line([[x, top], [x + 0.5, 26.5], [x - 0.2, GY - 1.2]], 2.1, 1.75, k, 1.9);
      P.ell(x - 0.6, GY - 0.9, 2.3, 1.05, k);
      for (const c of [-2.4, -1.2, 0]) P.fine(x - 0.4 + c, GY - 0.6, k.endsWith('~') ? 't~' : 't');
    };
    P.poly([[26.5, 23], [30, 25.5], [26, 25.5]], 'b');
    P.ell(5.5, big ? 17 : 19.5, big ? 4.2 : 3.6, big ? 3.4 : 3, 'b');
    P.line([[9.5, 22.5], [6, big ? 18.5 : 20.5]], 2.2, 2, 'b');
    P.ell(17, 23.5, 11.5, 9.5, 'c');
    P.recolor(['c'], null, (x, y) => y > 24.2);
    for (const x of [14.8, 25]) leg(x, 'b~', 24.6);
    P.rect(6, 23.5, 22.5, 1.6, 'a~');
    for (const [x, y] of [[12, 18], [17, 16], [22, 18], [14.5, 21.5], [19.5, 21.5]]) {
      P.line([[x - 2, y], [x - 1, y - 2], [x + 1, y - 2], [x + 2, y], [x + 1, y + 2], [x - 1, y + 2], [x - 2, y]], 0.4, 0.4, 'a');
    }
    if (o.spikes) for (let x = 9; x <= 25; x += 3.2) {
      const y = 23.5 - 9.5 * Math.sqrt(Math.max(0, 1 - ((x - 17) / 11.5) ** 2));
      P.poly([[x - 1.2, y + 1.4], [x + 0.3, y - 2.6], [x + 1.4, y + 1.4]], 'a');
    }
    for (const x of [9.5, 19.5]) leg(x, 'b');
    if (o.horns) P.line([[6.5, big ? 14 : 17], [8.5, big ? 11 : 14.5], [8, big ? 9.5 : 13]], 0.8, 0.35, 'a');
    P.put(3.6, big ? 16 : 18.6, 'k'); P.put(4.6, big ? 16 : 18.6, 'e');
    P.line([[2, big ? 18.4 : 20.4], [5.5, big ? 18.6 : 20.6]], 0.45, 0.45, 'o');
    if (o.fangs) { P.put(2.5, big ? 19.4 : 21.4, 't'); P.put(4.2, big ? 19.4 : 21.4, 't'); }
  }

  // ============================================================
  // v3.31: formas nuevas para que cada bicho sea lo que dice su nombre
  // (escarabajo, hormiga, gusano, larva, sanguijuela, calamar, medusa,
  // polilla, dron). o.breath / o.blink = cuadros de la animación.
  // ============================================================

  /** Escarabajo de perfil: caparazón redondo, cabeza chica, 6 patas, antenas y cuerno. */
  function planBeetle(P, o) {
    const GY = 29.5, cx = 20, cy = 20.5;
    const step = o.breath ? 0.8 : 0;
    for (let i = 0; i < 3; i++) {
      const x = 15 + i * 4.6 + 1.4;
      P.line([[x, cy + 3], [x - 1.5 + i * 1.4, cy + 6], [x - 2.4 + i * 2.2 + (i === 1 ? step : 0), GY - 0.6]], 0.55, 0.45, 'b~');
    }
    P.ell(cx + 0.5, cy + 3, 9.5, 3.4, 'h');
    for (let x = cx - 6; x < cx + 9; x += 2.2) P.recolor(['h'], 'h~', (xx) => Math.abs(xx - x) < 0.5);
    P.ell(cx + 1, cy, 10.2, 7.8, 'b');
    P.recolor(['b'], null, (x, y) => y > cy + 2.6);
    P.recolor(['b'], 'c', (x, y) => inE(x, y, cx - 2.5, cy - 4, 5, 2));
    P.line([[cx - 8.6, cy + 2], [cx + 10.8, cy + 2]], 0.5, 0.5, 'b~');
    P.line([[cx - 2, cy - 7.4], [cx - 6, cy - 3], [cx - 8.8, cy + 1.6]], 0.45, 0.45, 'b~');
    if (o.ore) for (const [x, y] of [[cx + 3, cy - 4], [cx + 6.5, cy - 1.5], [cx + 1, cy - 0.5], [cx + 8, cy - 5]]) { P.put(x, y, 'a'); P.put(x + 1, y, 'a~'); }
    const tx = cx - 9.6, ty = cy - 0.2;
    P.ell(tx, ty, 3.6, 3.8, 'b');
    P.recolor(['b'], 'c', (x, y) => inE(x, y, tx - 1, ty - 2.2, 1.8, 0.9));
    const hx = tx - 3.6, hy = cy + 1;
    P.ell(hx, hy, 2.8, 2.5, 'h');
    if (o.horn !== false) P.line([[hx - 1.2, hy - 1.4], [hx - 3.2, hy - 3.6], [hx - 3.6, hy - 6], [hx - 2.6, hy - 8]], 1.4, 0.5, 'a');
    P.put(hx - 2.8, hy + 1.6, 'a~'); P.put(hx - 3.4, hy + 2.4, 'a~');
    P.line([[hx + 0.4, hy - 2], [hx + 0.2, hy - 4.2], [hx - 1.4, hy - 5.4]], 0.35, 0.35, 'b~');
    P.put(hx - 0.8, hy - 0.4, 'e');
    for (let i = 0; i < 3; i++) {
      const x = 14 + i * 4.6;
      P.line([[x, cy + 2.6], [x - 2 + i * 1.6, cy + 5.4], [x - 3.6 + i * 2.6 - (i === 0 ? step : 0), GY - 0.4]], 0.65, 0.5, 'b');
    }
  }

  /** Hormiga soldado de perfil: cabeza grande con pinzas, tórax, abdomen alto y aguijón. */
  function planAnt(P, o) {
    const GY = 29.5;
    const step = o.breath ? 0.8 : 0;
    const legs = (far) => {
      const k = far ? 'b~' : 'b', d = far ? 1.2 : 0;
      P.line([[14 + d, 20], [10 + d, 22], [8.6 + d - (far ? 0 : step), GY - 0.5]], 0.5, 0.4, k);
      P.line([[15.5 + d, 20.5], [15 + d, 24], [13.6 + d, GY - 0.5]], 0.5, 0.4, k);
      P.line([[17 + d, 20], [20.5 + d, 23], [21.5 + d + (far ? 0 : step), GY - 0.5]], 0.5, 0.4, k);
    };
    legs(true);
    if (o.wings) P.poly([[17, 16], [24, 7], [28.5, 8], [22, 16]], 'g');
    P.ell(24.2, 18.8, 5.8, 4.8, 'b');
    for (const x of [22, 24.4, 26.6]) P.recolor(['b'], 'b~', (xx, y) => Math.abs(xx - x) < 0.45 && y < 21 && inE(xx, y, 24.2, 18.8, 5.8, 4.8));
    P.recolor(['b'], 'c', (x, y) => inE(x, y, 23, 16, 3, 1.4));
    P.poly([[29.4, 20.8], [31.2, 23.6], [28.6, 22.6]], 'a');
    P.line([[18, 20.2], [19.6, 19.6]], 0.9, 0.9, 'b~');
    P.ell(15.6, 19.2, 3, 2.3, 'b');
    P.ell(9.8, 15.6, 4.4, 3.8, 'b');
    P.recolor(['b'], 'c', (x, y) => inE(x, y, 9, 13.4, 2, 1));
    P.line([[12.6, 17.4], [14.2, 18.6]], 0.8, 0.7, 'b');
    const jaw = o.breath ? 0.8 : 0;
    P.line([[6.6, 17.2], [3.8, 18.4 + jaw], [3.2, 20.4 + jaw], [4.6, 19.8 + jaw]], 0.6, 0.4, 'a');
    P.line([[7.4, 18.6], [5.2, 20.6 - jaw * 0.3], [5.8, 21.8]], 0.55, 0.4, 'a~');
    P.line([[9, 12], [8, 7.6], [4.6, 6.4]], 0.4, 0.4, 'b~');
    P.line([[10.4, 12.2], [10.6, 8], [7.6, 5.2]], 0.4, 0.4, 'b');
    P.put(7.2, 14.4, 'e'); P.put(8.2, 14.4, 'e');
    legs(false);
  }

  /** Gusano gigante saliendo de la tierra: anillos, boca redonda con dientes (o ventosa). */
  function planWorm(P, o) {
    const GY = 29.5;
    const leech = o.kind === 'leech';
    const lift = o.breath ? -1 : 0;
    const path = leech
      ? bez([27, GY - 1.4], [28, 9 + lift], [11, 7 + lift], [6.5, GY - 4], 22)
      : bez([22, GY + 1], [26, 16], [20, 6 + lift], [10, 8.5 + lift], 22);
    const r0 = leech ? 3.2 : 4.6, r1 = leech ? 2.6 : 3.4;
    if (!leech) P.ell(22, GY - 0.2, 7.6, 2, 'h');
    path.forEach(([x, y], i) => P.dot(x, y, r0 + (r1 - r0) * i / (path.length - 1), Math.floor(i / 2) % 2 ? 'b~' : 'b'));
    path.forEach(([x, y], i) => { if (i > 1 && i < path.length - 3) P.dot(x + 0.9, y + 1.2, 1.1, 'c'); });
    if (leech) path.forEach(([x, y], i) => { if (i % 4 === 1 && i < path.length - 3) P.put(x - 0.2, y - 2.2, 'a'); });
    if (!leech) {
      P.rect(14, GY - 0.6, 3, 1, 'h'); P.rect(27.5, GY - 0.6, 2, 1, 'h');
      P.put(13.4, GY - 2.4, 'h'); P.put(29, GY - 3, 'h');
    }
    const [hx, hy] = path[path.length - 1];
    if (leech) {
      P.ell(hx - 1, hy + 0.6, 2.8, 3, 'b');
      P.ell(hx - 2, hy + 1.6, 1.9, 1.9, 'r');
      P.ell(hx - 2, hy + 1.6, 0.9, 0.9, 'k');
      for (const [dx, dy] of [[-1.6, 0], [-0.4, -0.6], [-2.6, 1.4], [-0.2, 2.8]]) P.put(hx + dx, hy + dy, 't');
      P.put(hx + 0.6, hy - 1.8, 'e'); P.put(hx + 2, hy - 2, 'e');
    } else {
      const open = o.breath ? 0.5 : 0;
      P.ell(hx - 1, hy, 3.4, 3.8 + open, 'b');
      P.ell(hx - 2.2, hy + 0.4, 2.4, 3 + open, 'k');
      for (let a = 0; a < 8; a++) {
        const ang = a / 8 * Math.PI * 2;
        P.put(hx - 2.2 + Math.cos(ang) * 1.9, hy + 0.4 + Math.sin(ang) * (2.3 + open), 't');
      }
      P.put(hx - 2.2, hy + 0.4, 'r');
      if (o.eyes) { P.put(hx + 1, hy - 3, 'e'); P.put(hx + 2.2, hy - 2.4, 'e'); }
    }
  }

  /** Larva de perfil: gorda y en anillos, cabecita con pinzas y patitas. */
  function planLarva(P, o) {
    const GY = 29.5;
    const sq = o.breath ? 0.6 : 0;
    const segs = [[25.5, 25.5, 3.6], [22, 24.4, 4.4], [18, 23.6, 5], [13.8, 23.4, 5.1], [9.8, 23.8, 4.6]];
    segs.forEach(([x, y, r], i) => P.ell(x - (i > 2 ? sq : 0), y + sq * 0.5, r * 0.95 + sq * 0.3, r - sq * 0.4, 'b'));
    P.recolor(['b'], 'c', (x, y) => y > 25.6);
    for (const [x, y, r] of segs.slice(0, 4)) P.recolor(['b', 'c'], 'h', (xx, yy) => Math.abs(xx - (x - r * 0.5)) < 0.5 && Math.abs(yy - y) < r - 0.6);
    for (const [x, y] of [[22, 21], [18, 19.4], [13.8, 19.2]]) { P.put(x, y, 'a'); P.put(x + 1, y + 0.4, 'a'); }
    for (const x of [8, 10.6, 13.2]) P.line([[x, 27], [x - 0.8, GY - 0.4]], 0.45, 0.4, 'h');
    const hx = 5.4, hy = 23.2;
    P.ell(hx, hy, 3, 2.8, 'h');
    P.line([[hx - 2.4, hy + 1.4], [hx - 3.8, hy + 2.6], [hx - 2.8, hy + 3.4]], 0.45, 0.4, 'a');
    P.put(hx - 1.2, hy - 1, 'e');
    P.put(hx + 0.4, hy - 1.2, 'e');
  }

  /** Calamar de frente: manto largo con aletas, ojos grandes, brazos y dos tentáculos largos. */
  function planSquid(P, o) {
    const sw = o.breath ? 1 : 0;
    for (const [dx, k] of [[-5.5, 'b~'], [-3.2, 'b'], [-1.1, 'b~'], [1.1, 'b'], [3.2, 'b~'], [5.5, 'b']]) {
      const x0 = 16 + dx * 0.7, x3 = 16 + dx * 1.25 + (dx < 0 ? -sw : sw) * 0.6;
      P.line(bez([x0, 20], [x0 + dx * 0.2, 24], [x3 - dx * 0.2, 26], [x3, 28.4 - Math.abs(dx) * 0.25], 8), 1.1, 0.45, k);
    }
    for (const d of [-1, 1]) {
      const pts = bez([16 + d * 2, 21], [16 + d * 6, 25], [16 + d * (11 + sw), 22 + sw], [16 + d * (12.5 + sw), 27.5], 12);
      P.line(pts, 0.6, 0.5, 'b');
      const e = pts[pts.length - 1];
      P.ell(e[0], e[1], 1.3, 1.6, 'b');
      P.put(e[0], e[1], 'c');
    }
    P.poly([[16, 1.5], [9.5, 7], [6, 9.5], [10.8, 11], [21.2, 11], [26, 9.5], [22.5, 7]], 'b');
    P.poly([[10.8, 5], [21.2, 5], [22.6, 18.5], [16, 21.5], [9.4, 18.5]], 'b');
    P.recolor(['b'], 'c', (x, y) => y > 5 && y < 18 && ((Math.floor(x) * 5 + Math.floor(y) * 3) % 9 === 0));
    P.recolor(['b'], 'b~', (x, y) => y > 4 && y < 19 && Math.abs(x - 16) < 0.6);
    P.ell(12.4, 16.4, 2.2, 2.2, 'hl'); P.ell(19.6, 16.4, 2.2, 2.2, 'hl');
    P.ell(12.6, 16.6, 1.3, 1.4, 'e'); P.ell(19.4, 16.6, 1.3, 1.4, 'e');
    P.put(12.6, 16.6, 'k'); P.put(19.4, 16.6, 'k');
  }

  /** Medusa: campana translúcida con borde ondulado, brazos con volados y hilos colgando. */
  function planJelly(P, o) {
    const pulse = o.breath ? 1 : 0;
    const rx = 10.5 - pulse * 0.8, ry = 10 + pulse * 0.6, cy = 15;
    P.ell(16, cy, rx, ry, 'b');
    P.recolor(['b'], null, (x, y) => y > cy + 0.6);
    for (const dx of [-7.5, -4.5, 4.5, 7.5]) {
      const pts = [];
      for (let i = 0; i <= 9; i++) pts.push([16 + dx * (1 - pulse * 0.08) + Math.sin(i * 0.9 + dx + pulse) * 0.9, cy + 1 + i * 1.5]);
      pts.forEach(([x, y], i) => P.put(x, y, i > 5 ? 'c~' : 'c'));
    }
    for (const dx of [-2.2, 2.2]) {
      const pts = [];
      for (let i = 0; i <= 8; i++) pts.push([16 + dx + Math.sin(i * 1.1 + dx + pulse) * 1.4, cy + 0.5 + i * 1.6]);
      P.line(pts, 1.4, 0.6, 'a');
      pts.forEach(([x, y], i) => { if (i % 2) P.put(x + (dx < 0 ? -1 : 1), y, 'a~'); });
    }
    for (let x = 16 - rx + 1; x <= 16 + rx - 1; x += 2.2) P.ell(x, cy + 0.6, 1.1, 0.9, 'b~');
    P.ell(16, cy - 2, rx - 3.5, ry - 4.5, 'c');
    P.recolor(['c'], 'b', (x, y) => y < cy - 7.5 || (y > cy - 0.2 && y < cy + 0.8 && Math.abs(x - 16) > 2));
    P.line([[10, cy - 4], [12, cy - 7], [15, cy - 8.2]], 0.5, 0.45, 'hl');
    for (const [x, y] of [[13, cy - 3], [16, cy - 1.8], [19, cy - 3]]) P.put(x, y, 'e');
  }

  /** Polilla de frente: 4 alas con ojos dibujados, cuerpo peludo y antenas de pluma. */
  function planMoth(P, o) {
    const up = o.breath ? -2.5 : 0;
    const wing = (d) => {
      const X = (v) => 16 + d * v;
      P.poly([[X(1.5), 13], [X(4), 5 + up], [X(9), 2.5 + up], [X(14.5), 4 + up], [X(15), 9 + up * 0.6], [X(11), 14], [X(2), 16]], 'wg');
      P.poly([[X(1.5), 16], [X(9), 15], [X(12.5), 19], [X(10.5), 24], [X(6), 25], [X(2), 21]], 'wg~');
      P.ell(X(9.5), 8 + up * 0.8, 2.4, 2.2, 'c');
      P.ell(X(9.5), 8 + up * 0.8, 1.3, 1.2, 'a');
      P.put(X(9.5) - (d < 0 ? 1 : 0), 8 + up * 0.8, 'k');
      P.line([[X(3), 12], [X(13), 6 + up]], 0.4, 0.4, 'b~');
      P.ell(X(7.5), 20.5, 1.6, 1.5, 'c');
      for (const v of [5, 8, 11]) P.put(X(v), 14 + (v === 8 ? -0.5 : 0), 'c');
    };
    wing(-1); wing(1);
    P.ell(16, 17, 2.6, 7, 'b');
    for (let y = 13; y < 24; y += 2) P.recolor(['b'], 'b~', (x, yy) => Math.abs(yy - y) < 0.5 && yy > 16);
    P.ell(16, 10.5, 3.4, 2.6, 'c');
    P.ell(16, 8, 2.6, 2.2, 'b');
    P.put(14.6, 7.8, 'e'); P.put(17.4, 7.8, 'e');
    for (const d of [-1, 1]) {
      P.line([[16 + d * 1, 6], [16 + d * 3, 3], [16 + d * 5.5, 1.6]], 0.4, 0.4, 'a');
      P.put(16 + d * 2.6, 2.6, 'a'); P.put(16 + d * 4, 1.4, 'a'); P.put(16 + d * 4.4, 3, 'a');
    }
  }

  /** Dron explorador: esfera con lente, dos hélices arriba y un cañoncito abajo. */
  function planDrone(P, o) {
    const spin = !!o.breath;
    P.line([[16, 22], [16, 26]], 0.6, 0.6, 'm~');
    P.rect(13.5, 25.5, 5, 1.6, 'm');
    for (const d of [-1, 1]) {
      P.line([[16 + d * 5, 12], [16 + d * 9, 8], [16 + d * 10, 7]], 0.7, 0.6, 'm~');
      P.rect(16 + d * 10 - 0.8, 5.6, 1.6, 1.8, 'm~');
      if (spin) { P.rect(16 + d * 10 - 2, 4.6, 4, 1, 'a'); }
      else { P.rect(16 + d * 10 - 5, 4.6, 10, 1, 'a'); }
      P.line([[16 + d * 8, 15.5], [16 + d * 10.5, 19], [16 + d * 10, 22]], 0.5, 0.45, 'm~');
    }
    P.ell(16, 15.5, 7.4, 7, 'm');
    P.recolor(['m'], 'm~', (x, y) => y > 18.5);
    P.rect(8.8, 15, 14.4, 1, 'm~');
    P.ell(16, 13.8, 3.4, 3.2, 'k');
    P.ell(16, 13.8, 2.2, 2.1, 'e');
    P.put(15, 12.8, 'hl');
    P.line([[16, 8.6], [16, 4]], 0.4, 0.4, 'm~');
    P.put(16, 3, 'a');
    for (const x of [11, 21]) P.put(x, 18.5, 'a');
  }

  // ============================================================
  // PLAN: humanoide (de frente)
  // ============================================================

  const HSIZE = {
    tiny: { hr: 3.7, hy: 16.5, sh: 3.6, wa: 3.0, tt: 20.0, tb: 25.0, leg: 2, gap: 1, ar: 0.95 },
    small: { hr: 4.0, hy: 13.2, sh: 4.4, wa: 3.6, tt: 17.2, tb: 23.5, leg: 3, gap: 1, ar: 1.1 },
    medium: { hr: 4.3, hy: 8.4, sh: 5.4, wa: 4.2, tt: 12.6, tb: 21.0, leg: 3, gap: 1, ar: 1.25 },
    large: { hr: 4.3, hy: 7.2, sh: 7.0, wa: 5.6, tt: 11.2, tb: 21.0, leg: 4, gap: 1, ar: 1.7 },
    huge: { hr: 4.1, hy: 7.0, sh: 9.0, wa: 7.0, tt: 10.8, tb: 21.5, leg: 5, gap: 1, ar: 2.15 },
  };

  function planHumanoid(P, o) {
    const S = HSIZE[o.size || 'medium'] || HSIZE.medium;
    const { hr, hy, sh, wa, tt, tb, ar } = S;
    const GY = 29.5;
    const outfit = o.outfit || 'tunic';
    const lower = o.lower || 'legs';
    const skel = o.body === 'skeleton';
    const skinKey = skel ? 't' : 'sk';
    const wSide = o.weaponSide === 'right' ? 1 : -1;
    const pose = o.pose || 'down';
    const handOf = (d) => {
      if (pose === 'forward') return [16 + d * (sh + 3.6), tt + 2.2];
      if (pose === 'up') return [16 + d * (sh + 2.4), tt - 2.6];
      if (pose === 'cast' && d === -wSide) return [16 + d * (sh + 2.6), tt + 1];
      return [16 + d * (sh + 1.1), tb + 0.4];
    };
    const elbowOf = (d) => {
      if (pose === 'forward') return [16 + d * (sh + 1.4), tt + 2];
      if (pose === 'up') return [16 + d * (sh + 1.6), tt + 0.5];
      return [16 + d * (sh + 0.9), (tt + tb) / 2];
    };

    // atrás: capa, alas, cola, pelo largo
    if (o.cloak) P.poly([[16 - sh - 0.4, tt - 0.4], [16 + sh + 0.4, tt - 0.4], [16 + sh + 3.2, GY - 0.6], [16 - sh - 3.2, GY - 0.6]], 'cl2');
    if (o.wings) humanWings(P, tt, o.wings, o.breath ? (o.wingFlap || 1) : 0);
    const sw = o.breath ? 1 : 0; // v3.28: la cola se mueve al respirar
    if (o.tail === 'demon') { P.line(bez([17, tb], [23, tb + 4], [26 + sw, 27], [27 + sw, 22 - sw], 12), 0.6, 0.5, skinKey); P.poly([[27 + sw, 20 - sw], [25.6 + sw, 22.6 - sw], [28.6 + sw, 22.4 - sw]], 'a'); }
    if (o.tail === 'lizard') {
      P.line(bez([18, tb], [22, tb + 3], [25, 28], [30, 28.5 - sw * 2], 12), 2, 0.6, o.tailKey || skinKey);
      if (o.tailSpikes) for (const [x, y] of [[21.5, tb + 1.2], [24.5, 25.8], [27.5, 26.6 - sw]]) P.put(x, y, 'a');
    }
    if (o.hair === 'long' || o.hair === 'snakes') P.ell(16, hy + 2.2, hr + 1.1, hr + 2.6, 'h');

    // parte de abajo
    if (lower === 'legs') {
      if (skel) {
        for (const d of [-1, 1]) {
          P.line([[16 + d * 2, tb], [16 + d * 2.2, GY - 1]], 0.65, 0.6, 't');
          P.rect(16 + d * 2.2 - (d < 0 ? 2 : 0), GY - 1, 2, 1, 't');
        }
      } else if (o.legs === 'bird') {
        for (const d of [-1, 1]) {
          P.line([[16 + d * 2, tb], [16 + d * 2.6, tb + 4], [16 + d * 1.6, GY - 1]], 0.7, 0.5, 'a');
          P.line([[16 + d * 0.2, GY - 0.6], [16 + d * 3.4, GY - 0.6]], 0.5, 0.5, 'a');
        }
      } else {
        const legKey = { armor: 'm~', loincloth: skinKey, none: skinKey, fur: 'cl', rags: 'cl2', shell: skinKey, leaves: skinKey, dress: skinKey, suit: 'cl', feathers: 'cl2' }[outfit] || 'cl2';
        const lw = S.leg, gap = S.gap;
        P.rect(16 - gap - lw, tb - 0.5, lw, GY - tb + 0.5, legKey);
        P.rect(16 + gap, tb - 0.5, lw, GY - tb + 0.5, legKey);
        const bootKey = { armor: 'm', loincloth: 'sk~', none: 'sk~', rags: 'sk~', shell: 'sk~', leaves: 'sk~', dress: 'k' }[outfit] || o.boots || 'wd~';
        P.rect(16 - gap - lw - 0.5, GY - 2.2, lw + 0.5, 2.2, bootKey);
        P.rect(16 + gap, GY - 2.2, lw + 0.5, 2.2, bootKey);
        if (outfit === 'rags') { P.rect(16 - gap - lw, tb + 2.5, lw, 2, skinKey); P.rect(16 + gap, tb + 2.5, lw, 2, skinKey); }
      }
    } else if (lower === 'robe') {
      P.poly([[16 - wa - 0.5, tb - 1.5], [16 + wa + 0.5, tb - 1.5], [16 + wa + 3, GY], [16 - wa - 3, GY]], 'cl');
      P.rect(16 - wa - 3, GY - 1.2, (wa + 3) * 2, 1.2, 'a');
      P.line([[16, tb], [16, GY - 1.5]], 0.45, 0.45, 'cl~');
    } else if (lower === 'serpent' || lower === 'fishtail') {
      const key = lower === 'fishtail' ? (o.tailKey || 'cl') : 'b';
      const path = bez([16, tb - 1], [11, tb + 4], [9, GY + 0.5], [16, GY - 1.6], 12)
        .concat(bez([16, GY - 1.6], [21, GY - 2.6], [24, GY - 1.2], [26.5, GY - 5], 10).slice(1));
      P.line(path, wa + 0.6, lower === 'fishtail' ? 0.8 : 0.6, key, 2.4);
      P.line(path.slice(3, 16).map(([x, y]) => [x + 0.9, y + 0.6]), 0.8, 0.8, lower === 'fishtail' ? `${key}~` : 'c');
      if (lower === 'fishtail') {
        const e = path[path.length - 1];
        P.poly([[e[0] - 0.5, e[1] + 0.5], [e[0] + 4, e[1] - 4.5], [e[0] + 2, e[1] + 0.5], [e[0] + 4.5, e[1] + 3]], 'a');
      }
    }

    // torso
    if (skel) {
      P.line([[16, tt + 0.5], [16, tb]], 0.6, 0.6, 't');
      for (let y = tt + 1.6, i = 0; i < 4; y += 1.8, i++) P.line([[16 - sh + 1.4 + i * 0.4, y], [16 + sh - 1.4 - i * 0.4, y]], 0.45, 0.45, 't');
      P.rect(14, tb - 1.2, 4, 1.5, 't');
    } else {
      const torsoKey = { loincloth: skinKey, none: skinKey, shell: skinKey, leaves: skinKey, fur: skinKey, armor: 'm' }[outfit] || 'cl';
      P.poly([[16 - sh, tt], [16 + sh, tt], [16 + wa, tb], [16 - wa, tb]], torsoKey);
      P.ell(16 - sh + 0.6, tt + 0.6, 1.1, 1, torsoKey); P.ell(16 + sh - 0.6, tt + 0.6, 1.1, 1, torsoKey);
      if (outfit === 'tunic' || outfit === 'rags' || outfit === 'feathers') {
        P.poly([[14.6, tt - 0.2], [17.4, tt - 0.2], [16, tt + 2.2]], skinKey);
        P.rect(16 - wa, tb - 2, wa * 2, 1.2, 'a');
        if (outfit === 'rags') for (let x = 16 - wa; x < 16 + wa; x += 2) P.put(x, tb, 'cl');
        if (outfit === 'feathers') P.recolor(['cl'], 'cl~', (x, y) => (Math.floor(x) + Math.floor(y)) % 3 === 0);
      }
      if (outfit === 'armor') {
        P.ell(16 - sh, tt + 0.8, 2.2, 1.7, 'm'); P.ell(16 + sh, tt + 0.8, 2.2, 1.7, 'm');
        P.line([[16, tt + 2], [16, tb - 2]], 0.45, 0.45, 'm~');
        P.rect(16 - wa, tb - 2, wa * 2, 1.4, 'a');
        if (o.tabard) P.poly([[14, tt + 1.5], [18, tt + 1.5], [18, tb + 3], [16, tb + 4], [14, tb + 3]], 'cl');
      }
      if (outfit === 'loincloth' || outfit === 'none' || outfit === 'fur') {
        P.line([[16 - sh * 0.55, tt + 2.6], [15.2, tt + 3.2]], 0.4, 0.4, 'sk~');
        P.line([[16 + sh * 0.55, tt + 2.6], [16.8, tt + 3.2]], 0.4, 0.4, 'sk~');
        P.line([[16, tt + 4.2], [16, tb - 2.5]], 0.4, 0.4, 'sk~');
        if (o.belly) P.ell(16, tb - 3, wa * 0.85, 2.6, skinKey);
        if (outfit === 'fur') P.recolor([skinKey], 'c', (x, y) => inE(x, y, 16, (tt + tb) / 2 + 1, wa * 0.7, (tb - tt) * 0.38));
        if (outfit !== 'none' || o.loin) P.poly([[16 - wa - 0.4, tb - 1.6], [16 + wa + 0.4, tb - 1.6], [16 + wa - 1, tb + 3.2], [16 - wa + 1, tb + 3.2]], 'cl');
        if (outfit === 'loincloth') P.rect(16 - wa - 0.4, tb - 1.8, wa * 2 + 0.8, 1.2, 'a');
      }
      if (outfit === 'robe') { P.line([[16, tt + 0.5], [16, tb]], 0.45, 0.45, 'a'); P.rect(16 - wa, tb - 2, wa * 2, 1.2, 'a'); }
      if (outfit === 'suit') {
        P.poly([[14.2, tt - 0.2], [17.8, tt - 0.2], [16, tt + 5]], 'hl');
        P.poly([[15.2, tt + 0.6], [16.8, tt + 0.6], [16, tt + 2.6]], 'cl2');
      }
      if (outfit === 'dress') {
        P.poly([[16 - wa, tb - 1.5], [16 + wa, tb - 1.5], [16 + wa + 2.4, tb + 4.5], [16 - wa - 2.4, tb + 4.5]], 'cl');
        P.poly([[16 - sh + 0.6, tt - 0.6], [16 + sh - 0.6, tt - 0.6], [16 + 2, tt + 2], [16 - 2, tt + 2]], skinKey);
      }
      if (outfit === 'shell') { P.ell(14.2, tt + 2.6, 1.6, 1.3, 'a'); P.ell(17.8, tt + 2.6, 1.6, 1.3, 'a'); P.rect(16 - wa, tb - 1.6, wa * 2, 1.2, 'a'); }
      if (outfit === 'leaves') {
        P.line([[16 - sh + 1, tt + 1], [16 + wa, tb - 1]], 1.4, 1.4, 'cl');
        P.poly([[16 - wa - 0.5, tb - 1.8], [16 + wa + 0.5, tb - 1.8], [16 + wa + 2, tb + 3.5], [16 + 1, tb + 2], [16 - 1, tb + 3.6], [16 - wa - 2, tb + 3]], 'cl');
      }
    }

    // brazos
    for (const d of [-1, 1]) {
      const s0 = [16 + d * (sh - 0.4), tt + 1.3];
      const el = elbowOf(d), hd = handOf(d);
      if (skel) { P.line([s0, el, hd], 0.6, 0.55, 't'); P.dot(hd[0], hd[1] + 0.3, 0.9, 't'); continue; }
      const sleeve = { tunic: 'cl', armor: 'm', robe: 'cl', suit: 'cl', rags: 'cl', feathers: 'cl' }[outfit] || skinKey;
      P.line([s0, el], ar, ar * 0.95, sleeve);
      P.line([el, hd], ar * 0.95, ar * 0.9, outfit === 'robe' || outfit === 'suit' ? sleeve : (outfit === 'armor' ? 'm~' : skinKey));
      if (outfit === 'robe') P.ell(hd[0], hd[1] - 1, ar * 1.5, ar * 1.2, 'cl');
      P.dot(hd[0], hd[1] + 0.4, ar * 1.05, skinKey);
      if (o.claws) { P.put(hd[0] - 1, hd[1] + 1.8, 'a'); P.put(hd[0], hd[1] + 2.2, 'a'); P.put(hd[0] + 1, hd[1] + 1.8, 'a'); }
      if (o.furry) P.line([[s0[0], s0[1] - 0.5], [s0[0] + d * 1.6, s0[1] + 1]], 0.7, 0.4, 'h');
    }

    if (o.hero) heroBody(P, o, S, skinKey);

    // cabeza(s)
    const heads = o.heads === 2 ? [16 - hr * 1.3, 16 + hr * 1.3] : [16]; // v3.31: el ettin con las dos cabezas separadas
    for (const hx of heads) humanHead(P, hx, hy, hr, o, skinKey, heads.length > 1);

    // arma y escudo
    if (o.weapon && o.weapon !== 'none') weapon(P, handOf(wSide), wSide, o.weapon);
    if (o.weapon2) weapon(P, handOf(-wSide), -wSide, o.weapon2);
    if (o.shield) shield(P, handOf(-wSide), o.shield);

    if (o.hero) heroTop(P, o, S, skinKey);
    if (o.breath) P.shiftDown(o.breathY != null ? o.breathY : tt + 2.5);

    if (o.fire) for (const [x, y] of [[16 - sh - 1, tt - 1], [16 + sh + 1, tt - 1.5], [16 - sh, tt - 3], [16 + sh - 0.5, tt - 3.5]]) {
      P.line([[x, y + 1.5], [x + 0.3, y - 1.5]], 0.9, 0.3, 'f');
    }
    // v3.58.0: el que camina dormido (zetas que suben)
    if (o.sleep) {
      const zz = (x, y, n) => { for (let i = 0; i < n; i++) { P.fine(x + i * 0.5, y, 'g'); P.fine(x + i * 0.5, y + (n - 1) * 0.5, 'g'); P.fine(x + (n - 1 - i) * 0.5, y + i * 0.5, 'g'); } };
      zz(22.5, 6.5, 3); zz(25, 3.5, 4); zz(28, 0.5, 5);
    }
  }

  // ============================================================
  // v3.28: detalles de los personajes jugables (solo héroes)
  // ============================================================

  /** Detalles del cuerpo: van arriba de brazos y ropa, abajo de la cabeza. */
  function heroBody(P, o, S, skinKey) {
    const { sh, tt, tb } = S;
    const alt = !!o.breath; // segundo cuadro de la animación
    // hebilla del cinturón
    P.recolor(['a'], 'f', (x, y) => Math.abs(x - 16) < 1.1 && y > tb - 2.2 && y < tb - 0.6);
    if (o.strap) {
      // correa cruzada con bolsita
      P.line([[16 - sh + 0.8, tt + 0.4], [16 + S.wa - 0.6, tb - 2.4]], 0.6, 0.6, o.strap);
      P.rect(16 + S.wa - 1.8, tb - 3.6, 2.2, 2, o.strap);
    }
    if (o.collar) for (const d of [-1, 1]) P.poly([[16 + d * 2.2, tt + 0.4], [16 + d * 5.4, tt - 4.4], [16 + d * 4.8, tt + 1.6]], o.collar);
    if (o.pauldron) {
      const d = o.weaponSide === 'right' ? -1 : 1;
      P.ell(16 + d * (sh + 0.2), tt + 0.8, 2.6, 1.8, 'm');
      for (const dx of [-1.2, 0.8]) P.poly([[16 + d * (sh + dx), tt - 0.6], [16 + d * (sh + dx + 0.4), tt - 2.8], [16 + d * (sh + dx + 1), tt - 0.6]], 't');
    }
    if (o.tattoo) for (const d of [-1, 1]) {
      P.line([[16 + d * (sh + 0.2), tt + 2.4], [16 + d * (sh + 0.9), tt + 4.2], [16 + d * (sh + 0.4), tt + 6]], 0.4, 0.4, o.tattoo);
      P.line([[16 + d * 1.6, tt + 1.6], [16 + d * 3.4, tt + 2.6]], 0.4, 0.4, o.tattoo);
    }
    if (o.bracers) for (const d of [-1, 1]) P.rect(16 + d * (sh + 1.1) - 1.6, tb - 2.6, 3.2, 1.3, o.bracers);
    if (o.core) { P.dot(16, tt + 3.4, 1.4, 'm~'); P.dot(16, tt + 3.4, 0.9, alt ? 'a' : 'g'); }
    if (o.gem) P.put(15.5, tb - 1.6, alt ? 'hl' : 'g');
  }

  /** Detalles de la cabeza y brillos: van al final. */
  function heroTop(P, o, S) {
    const { hr, hy } = S;
    const r = hr, alt = !!o.breath;
    if (o.circlet) {
      P.recolor(['h', 'sk'], o.circlet, (x, y) => Math.abs(y - (hy - r * 0.5)) < 0.5 && inE(x, y, 16, hy, r + 0.3, r * 1.05 + 0.3));
      P.put(15.5, hy - r * 0.5, 'g');
    }
    if (o.braids) P.recolor(['h'], 'a', (x, y) => (Math.abs(y - (hy + r + 1.6)) < 0.5 || Math.abs(y - (hy + r + 3.6)) < 0.5) && Math.abs(x - 16) < 1.3);
    if (o.goggles) {
      const y = hy - r * 0.3 - 1.2;
      P.rect(16 - r - 0.4, y - 0.4, r * 2 + 0.8, 0.9, 'k');
      for (const d of [-1, 1]) { P.dot(16 + d * 1.7, y, 1.15, 'm'); P.put(16 + d * 1.7 - 0.5, y, 'g'); }
    }
    if (o.blooms) for (const [x, y] of o.blooms) { P.dot(16 + x * r, hy + y * r, 0.95, 'a'); P.put(16 + x * r, hy + y * r, 'f'); }
    if (o.sparkles) {
      const pts = alt ? o.sparkles[1] : o.sparkles[0];
      for (const [x, y, big] of pts) {
        P.put(x, y, 'hl');
        if (big) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) P.put(x + dx, y + dy, 'g');
      }
    }
  }

  function humanWings(P, tt, kind, lift = 0) {
    for (const d of [-1, 1]) {
      // v3.28: lift levanta las puntas (aleteo)
      const X = (v) => 16 + d * v;
      const tt0 = tt;
      const ttf = (v) => tt0 - lift * Math.max(0, (v - 4) / 8);
      if (kind === 'feather') {
        P.poly([[X(2), ttf(2) + 1], [X(6), ttf(6) - 7], [X(12), ttf(12) - 9], [X(15), ttf(15) - 5], [X(13.5), ttf(13.5) + 1], [X(10), ttf(10) + 6], [X(5), ttf(5) + 4]], 'wg');
        for (let i = 0; i < 4; i++) P.line([[X(6 + i * 2), ttf(6 + i * 2) - 6 + i], [X(6.5 + i * 2), ttf(6.5 + i * 2) + 1 + i]], 0.45, 0.35, 'wg~');
      } else {
        P.poly([[X(2), ttf(2) + 2], [X(5), ttf(5) - 6], [X(10), ttf(10) - 9], [X(15), ttf(15) - 6], [X(14.5), ttf(14.5) + 3], [X(12), ttf(12) + 1], [X(10), ttf(10) + 5], [X(7.5), ttf(7.5) + 2.5], [X(5), ttf(5) + 6]], 'wg');
        P.line([[X(3), ttf(3) + 1], [X(5), ttf(5) - 6], [X(10), ttf(10) - 9]], 0.55, 0.45, 'a');
        P.line([[X(5), ttf(5) - 6], [X(14.5), ttf(14.5) + 2.5]], 0.45, 0.4, 'a');
        P.line([[X(5), ttf(5) - 6], [X(10), ttf(10) + 4.5]], 0.45, 0.4, 'a');
      }
    }
  }

  function humanHead(P, hx, hy, hr, o, skinKey, small) {
    const head = o.head || 'human';
    const hair = o.hair || 'none';
    const hat = o.hat || 'none';
    const r = small ? hr * 0.9 : hr;
    const L = hx - r, R = hx + r;
    // v3.28.1: en los héroes el ojo derecho es el espejo exacto del izquierdo (antes quedaba 1 píxel corrido)
    const RX = (lx, rx, w = 1) => (o.hero ? 2 * hx - w - Math.floor(lx) : rx);

    // detrás de la cabeza: capucha, orejas, cuernos
    if (hat === 'hood') P.ell(hx, hy - 0.4, r + 1.6, r + 1.5, 'cl2');
    if (o.ears === 'goblin') { P.poly([[L + 0.6, hy - 0.4], [L - 3.6, hy - 2.8], [L + 0.6, hy + 1.6]], skinKey); P.poly([[R - 0.6, hy - 0.4], [R + 3.6, hy - 2.8], [R - 0.6, hy + 1.6]], skinKey); }
    if (o.ears === 'elf') { P.poly([[L + 0.6, hy], [L - 2.4, hy - 3.6], [L + 0.6, hy + 1.4]], skinKey); P.poly([[R - 0.6, hy], [R + 2.4, hy - 3.6], [R - 0.6, hy + 1.4]], skinKey); }
    if (o.ears === 'round') { P.dot(L + 0.2, hy - r * 0.7, 1.4, 'h'); P.dot(R - 0.2, hy - r * 0.7, 1.4, 'h'); }
    if (o.horns === 'curved') {
      for (const d of [-1, 1]) P.line(bez([hx + d * r * 0.55, hy - r * 0.6], [hx + d * (r + 1.5), hy - r * 0.5], [hx + d * (r + 2.2), hy - r - 1.5], [hx + d * (r + 1.2), hy - r - 3], 8), 1.0, 0.35, 'a');
    }
    if (o.horns === 'big') {
      for (const d of [-1, 1]) P.line(bez([hx + d * r * 0.6, hy - r * 0.55], [hx + d * (r + 2.5), hy - r * 0.3], [hx + d * (r + 4.5), hy - r + 0.5], [hx + d * (r + 4.5), hy - r - 1.5], 8), 1.4, 0.4, 'a');
    }
    if (o.horns === 'small') for (const d of [-1, 1]) P.poly([[hx + d * r * 0.3, hy - r * 0.75], [hx + d * r * 0.65, hy - r - 2], [hx + d * r * 0.85, hy - r * 0.5]], 'a');

    // cabeza según tipo
    if (head === 'skull') {
      P.ell(hx, hy - 0.3, r * 0.95, r, 't');
      P.rect(hx - r * 0.55, hy + r * 0.45, r * 1.1, 2, 't');
      P.ell(hx - r * 0.42, hy, 1.3, 1.4, 'k'); P.ell(hx + r * 0.42, hy, 1.3, 1.4, 'k');
      P.put(hx - r * 0.42, hy, 'e'); P.put(hx + r * 0.42 - 1, hy, 'e');
      P.put(hx - 0.5, hy + 1.6, 'k');
      for (let x = hx - r * 0.45; x < hx + r * 0.5; x += 2) P.put(x, hy + r * 0.62, 'k');
    } else if (head === 'robot') {
      P.rect(hx - r, hy - r * 0.95, r * 2, r * 1.9, 'm');
      P.rect(hx - r + 0.6, hy - 0.8, r * 2 - 1.2, 2, o.blink ? 'e~' : 'e');
      P.line([[hx, hy - r - 0.5], [hx, hy - r - 2.5]], 0.4, 0.4, 'a');
      P.put(hx - 0.5, hy - r - 3.2, 'g');
      for (let x = hx - 2; x <= hx + 1; x += 1.5) P.put(x, hy + r * 0.55, 'o');
    } else if (head === 'alien') {
      P.ell(hx, hy - 0.8, r * 1.18, r * 1.15, skinKey);
      P.ell(hx, hy + r * 0.45, r * 0.7, r * 0.6, skinKey);
      if (o.blink) {
        P.line([[hx - r * 0.9, hy + 0.2], [hx - 0.8, hy + 0.8]], 0.5, 0.5, 'k');
        P.line([[hx + r * 0.9, hy + 0.2], [hx + 0.8, hy + 0.8]], 0.5, 0.5, 'k');
      } else {
        P.poly([[hx - r * 0.9, hy - 1.2], [hx - 0.6, hy - 0.4], [hx - 1.2, hy + 1.6], [hx - r * 0.8, hy + 0.8]], 'k');
        P.poly([[hx + r * 0.9, hy - 1.2], [hx + 0.6, hy - 0.4], [hx + 1.2, hy + 1.6], [hx + r * 0.8, hy + 0.8]], 'k');
        P.put(hx - r * 0.65, hy - 0.6, 'hl'); P.put(hx + r * 0.65 - 1, hy - 0.6, 'hl');
      }
      P.put(hx - 0.5, hy + r * 0.75, 'o');
    } else if (head === 'wolf') {
      for (const d of [-1, 1]) P.poly([[hx + d * r * 0.25, hy - r * 0.6], [hx + d * r * 0.85, hy - r - 2.8], [hx + d * r * 1.05, hy - r * 0.2]], skinKey);
      P.ell(hx, hy, r, r * 0.92, skinKey);
      P.ell(hx, hy + r * 0.48, r * 0.58, r * 0.5, 'c');
      P.rect(hx - 1, hy + r * 0.12, 2, 1, 'k');
      { const ek = o.blink ? 'k' : 'e'; P.put(hx - r * 0.45, hy - r * 0.2, ek); P.put(RX(hx - r * 0.45, hx + r * 0.45 - 1), hy - r * 0.2, ek); }
      P.put(hx - 1.4, hy + r * 0.85, 't'); P.put(hx + 0.4, hy + r * 0.85, 't');
    } else if (head === 'bull') {
      for (const d of [-1, 1]) {
        P.line([[hx + d * r * 0.7, hy - r * 0.45], [hx + d * (r + 2.6), hy - r * 0.6], [hx + d * (r + 3.4), hy - r - 2.6]], 1.1, 0.4, 'a');
        P.ell(hx + d * (r + 0.4), hy - 0.2, 1.4, 0.9, skinKey);
      }
      P.ell(hx, hy, r * 1.08, r, skinKey);
      P.ell(hx, hy + r * 0.55, r * 0.66, r * 0.42, 'c');
      P.put(hx - 1.4, hy + r * 0.55, 'k'); P.put(hx + 0.4, hy + r * 0.55, 'k');
      { const ek = o.blink ? `${skinKey}~` : 'e'; P.put(hx - r * 0.5, hy - r * 0.25, ek); P.put(RX(hx - r * 0.5, hx + r * 0.5 - 1), hy - r * 0.25, ek); }
      if (o.ring) P.put(hx - 0.5, hy + r * 0.95, 'a');
    } else if (head === 'octopus') {
      // v3.7: Cthulhu: cabeza de pulpo, ojos que brillan y tentáculos en la cara
      P.ell(hx, hy - 0.8, r * 1.08, r * 1.15, skinKey);
      P.recolor([skinKey], `${skinKey}~`, (x, y) => y < hy - r * 0.6 && (Math.floor(x) + Math.floor(y)) % 2 === 0);
      P.rect(hx - r * 0.6 - 0.5, hy - r * 0.25, 2, 1, 'e'); P.rect(hx + r * 0.6 - 1.5, hy - r * 0.25, 2, 1, 'e');
      for (const dx of [-0.65, -0.22, 0.22, 0.65]) P.line(bez([hx + dx * r, hy + r * 0.35], [hx + dx * r * 1.1, hy + r + 1.4], [hx + dx * r * 1.6, hy + r + 2.6], [hx + dx * r * 1.25, hy + r + 4.2], 8), 0.8, 0.35, skinKey);
    } else if (head === 'fish') {
      // v3.7: profundo: cabeza de pez, ojos saltones, aleta y agallas
      P.line([[hx - 0.5, hy - r - 0.5], [hx + 1.5, hy - r - 2.5], [hx + 3, hy - r + 0.5]], 0.9, 0.4, 'a');
      P.ell(hx, hy, r * 1.1, r * 0.95, skinKey);
      P.ell(hx - r * 0.55, hy - r * 0.25, 1.4, 1.4, 'hl'); P.ell(hx + r * 0.55, hy - r * 0.25, 1.4, 1.4, 'hl');
      P.put(hx - r * 0.55, hy - r * 0.25, 'e'); P.put(hx + r * 0.55, hy - r * 0.25, 'e');
      P.line([[hx - r * 0.7, hy + r * 0.5], [hx + r * 0.7, hy + r * 0.5]], 0.45, 0.45, 'o');
      for (const d of [-1, 1]) P.line([[hx + d * r * 0.95, hy + 0.2], [hx + d * r * 0.95, hy + r * 0.6]], 0.35, 0.35, `${skinKey}~`);
    } else if (head === 'lizard') {
      P.ell(hx, hy - 0.2, r * 0.92, r, skinKey);
      P.ell(hx, hy + r * 0.5, r * 0.6, r * 0.5, skinKey);
      P.put(hx - 1.2, hy + r * 0.35, 'k'); P.put(hx + 0.2, hy + r * 0.35, 'k');
      { const ek = o.blink ? `${skinKey}~` : 'e'; P.put(hx - r * 0.55, hy - r * 0.25, ek); P.put(RX(hx - r * 0.55, hx + r * 0.55 - 1), hy - r * 0.25, ek); }
      P.line([[hx - 1.5, hy + r * 0.85], [hx + 1.5, hy + r * 0.85]], 0.4, 0.4, 'o');
      P.recolor([skinKey], `${skinKey}~`, (x, y) => y < hy - r * 0.4 && (Math.floor(x) + Math.floor(y)) % 2 === 0);
    } else {
      // humano (y variantes: cíclope, bestia)
      P.ell(hx, hy, r, r * 1.02, skinKey);
      if (head === 'beast') { P.ell(hx, hy + r * 0.45, r * 0.55, r * 0.42, 'c'); P.rect(hx - 1, hy + r * 0.2, 2, 1, 'k'); }
      const eyeY = hy - r * 0.05;
      if (head === 'cyclops') {
        P.ell(hx, eyeY - 0.4, 2.1, 1.7, 'hl');
        P.ell(hx, eyeY - 0.4, 1.1, 1.1, 'e');
        P.put(hx - 0.5, eyeY - 0.5, 'k');
      } else if (hat !== 'helmet-full' && hat !== 'hood') {
        if (o.eyes === 'glow') {
          const ek = o.blink ? 'o' : 'e';
          P.rect(hx - r * 0.55 - 0.5, eyeY + (o.blink ? 0.6 : 0), 2, 1, ek); P.rect(RX(hx - r * 0.55 - 0.5, hx + r * 0.55 - 1.5, 2), eyeY + (o.blink ? 0.6 : 0), 2, 1, ek);
        } else if (o.blink) {
          // v3.28: parpadeo: el ojo cerrado es una rayita
          const ex1 = hx - Math.max(1.5, r * 0.42), ex2 = RX(ex1, hx + Math.max(1.5, r * 0.42) - 1);
          P.put(ex1, eyeY + 1, 'o'); P.put(ex2, eyeY + 1, 'o');
        } else {
          const ex1 = hx - Math.max(1.5, r * 0.42), ex2 = RX(ex1, hx + Math.max(1.5, r * 0.42) - 1);
          P.rect(ex1, eyeY, 1, 2, o.eyeKey || 'k'); P.rect(ex2, eyeY, 1, 2, o.eyeKey || 'k');
          if (o.eyes === 'color') { P.put(ex1, eyeY + 1, 'e'); P.put(ex2, eyeY + 1, 'e'); }
          if (o.brows) { P.put(ex1 - 1, eyeY - 1, 'o'); P.put(ex1, eyeY - 0.6, 'o'); P.put(ex2 + 1, eyeY - 1, 'o'); P.put(ex2, eyeY - 0.6, 'o'); }
        }
        // v2.1: parche de pirata sobre un ojo
        if (o.patch) {
          const px = hx + Math.max(1.5, r * 0.42) - 1.5;
          P.rect(px, eyeY - 0.5, 2.6, 2.6, 'k');
          P.line([[hx - r, eyeY - 2], [px, eyeY - 0.4]], 0.35, 0.35, 'k');
        }
      }
      if (o.nose === 'big') P.rect(hx - 1, eyeY + 1.6, 2, 1.4, `${skinKey}~`);
      if (o.nose === 'long') P.rect(hx - 0.5, eyeY + 1.2, 1.2, 2.6, `${skinKey}~`);
      const my = hy + r * 0.62;
      const mouth = o.mouth || 'line';
      if (mouth === 'line') P.rect(hx - 1, my, 2, 0.8, 'o');
      if (mouth === 'grin' || mouth === 'teeth') { P.rect(hx - 2, my - 0.2, 4, 1, 'k'); P.put(hx - 1.5, my - 0.2, 't'); P.put(hx + 0.5, my - 0.2, 't'); }
      if (mouth === 'fangs') { P.rect(hx - 1.5, my - 0.2, 3, 0.8, 'o'); P.put(hx - 1.5, my + 0.8, 't'); P.put(RX(hx - 1.5, hx + 0.5), my + 0.8, 't'); }
      if (mouth === 'tusks') { P.rect(hx - 1.5, my, 3, 0.8, 'o'); P.put(hx - 2.6, my - 0.6, 't'); P.put(hx - 2.6, my - 1.6, 't'); P.put(RX(hx - 2.6, hx + 1.6), my - 0.6, 't'); P.put(RX(hx - 2.6, hx + 1.6), my - 1.6, 't'); }
    }

    // pelo
    const top = (y, cut) => P.recolor([skinKey], 'h', (x, yy) => yy < y && inE(x, yy, hx, hy, r + 0.2, r * 1.05 + 0.2) && (!cut || cut(x, yy)));
    if (hair === 'short' || hair === 'long' || hair === 'slick' || hair === 'messy' || hair === 'curly') {
      top(hy - r * 0.35, hair === 'slick' ? (x, y) => !(Math.abs(x - hx) < 1 && y > hy - r * 0.6) : null);
      P.recolor([skinKey], 'h', (x, y) => y < hy + 0.6 && (x < L + 1.1 || x > R - 1.1) && inE(x, y, hx, hy, r + 0.2, r * 1.05));
      if (hair === 'curly') for (let x = L + 0.5; x < R; x += 1.6) P.dot(x, hy - r + 0.4, 0.9, 'h');
      if (hair === 'messy') { P.put(hx - 2, hy - r - 0.6, 'h'); P.put(hx + 1, hy - r - 0.8, 'h'); }
    }
    if (hair === 'long') { P.rect(L - 0.6, hy - 0.5, 1.6, r + 3, 'h'); P.rect(R - 1, hy - 0.5, 1.6, r + 3, 'h'); }
    if (hair === 'mohawk') P.rect(hx - 1, hy - r - 2, 2, r + 0.5, 'h');
    if (hair === 'wild') {
      top(hy - r * 0.3);
      for (let i = -2; i <= 2; i++) P.poly([[hx + i * 1.9 - 1.2, hy - r + 1], [hx + i * 2.3, hy - r - 2.4 + Math.abs(i) * 0.6], [hx + i * 1.9 + 1.2, hy - r + 1]], 'h');
    }
    if (hair === 'snakes') {
      top(hy - r * 0.3);
      for (const ang of [-2.8, -2.2, -1.57, -0.95, -0.35]) {
        const bx = hx + Math.cos(ang) * r, by = hy + Math.sin(ang) * r;
        const ex = hx + Math.cos(ang) * (r + 3.2), ey = hy + Math.sin(ang) * (r + 3.2);
        P.line([[bx, by], [(bx + ex) / 2 + 0.8, (by + ey) / 2], [ex, ey]], 0.6, 0.55, 'h');
        P.put(ex, ey, 'e');
      }
    }
    if (hair === 'leaves') {
      for (const [dx, dy, rr] of [[-r, -1, 2], [r, -1, 2], [-r * 0.6, -r, 2.4], [r * 0.6, -r, 2.4], [0, -r - 0.6, 2.2], [-r - 0.6, 2, 1.8], [r + 0.6, 2, 1.8]]) P.ell(hx + dx, hy + dy, rr, rr * 0.8, 'h');
      for (const [dx, dy] of [[-r * 0.6, -r - 0.4], [r * 0.5, -r - 1]]) P.put(hx + dx, hy + dy, 'a');
    }
    if (hair === 'flame') for (let i = -2; i <= 2; i++) P.line([[hx + i * 1.8, hy - r * 0.6], [hx + i * 2.2, hy - r - 3 + Math.abs(i)]], 0.9, 0.3, 'f');

    // barba / máscara
    if (o.beard) {
      P.recolor([skinKey], 'h', (x, y) => y > hy + r * 0.2 && inE(x, y, hx, hy, r + 0.2, r * 1.05));
      P.ell(hx, hy + r + (o.beard === 'long' ? 2 : 0.8), r * 0.75, o.beard === 'long' ? 3.2 : 1.8, 'h');
      P.rect(hx - 1, hy + r * 0.55, 2, 0.8, 'o');
    }
    if (o.mask) P.recolor([skinKey], 'cl2', (x, y) => y > hy + r * 0.15 && inE(x, y, hx, hy, r + 0.2, r * 1.05));

    // sombreros y cascos
    if (hat === 'hood') {
      P.recolor([skinKey, 'h'], 'cl2', (x, y) => y < hy - r * 0.3 || x < L + 0.8 || x > R - 0.8);
      if (o.eyes === 'glow' || o.shadowFace) {
        P.recolor([skinKey], 'k', (x, y) => y < hy + r * 0.3);
        P.put(hx - r * 0.45, hy - 0.2, 'e'); P.put(hx + r * 0.45 - 1, hy - 0.2, 'e');
      } else {
        P.rect(hx - Math.max(1.5, r * 0.42), hy - r * 0.05, 1, 2, 'k'); P.rect(hx + Math.max(1.5, r * 0.42) - 1, hy - r * 0.05, 1, 2, 'k');
      }
    }
    if (hat === 'wizard') {
      P.ell(hx, hy - r * 0.55, r + 3.2, 1.3, 'cl');
      P.poly([[hx - r + 0.4, hy - r * 0.6], [hx + r - 0.4, hy - r * 0.6], [hx + 3, hy - r - 3], [hx + 6, hy - r - 3.6], [hx + 1.5, hy - r - 2]], 'cl');
      P.rect(hx - r + 0.6, hy - r * 0.95, r * 2 - 1.2, 1, 'a');
      P.put(hx - 0.5, hy - r - 1, 'a');
    }
    if (hat === 'helmet' || hat === 'horned') {
      P.recolor([skinKey, 'h'], 'm', (x, y) => y < hy - r * 0.25 && inE(x, y, hx, hy, r + 0.3, r * 1.05 + 0.3));
      P.ell(hx, hy - r * 0.35, r + 0.6, 0.9, 'm~');
      P.rect(hx - 0.5, hy - r * 0.3, 1, 2.4, 'm');
      if (hat === 'horned') for (const d of [-1, 1]) P.line([[hx + d * r * 0.8, hy - r * 0.6], [hx + d * (r + 2), hy - r - 1], [hx + d * (r + 1.6), hy - r - 3]], 0.8, 0.35, 't');
    }
    if (hat === 'helmet-full') {
      P.ell(hx, hy, r + 0.4, r * 1.05 + 0.4, 'm');
      P.rect(hx - r + 0.8, hy - 0.4, r * 2 - 1.6, 1.2, 'k');
      P.put(hx - r * 0.45, hy - 0.4, 'e'); P.put(hx + r * 0.45 - 1, hy - 0.4, 'e');
      P.line([[hx, hy + 1.2], [hx, hy + r * 0.9]], 0.4, 0.4, 'm~');
      P.line([[hx, hy - r - 0.4], [hx + 2, hy - r - 2], [hx + 5, hy - r - 1.2]], 0.9, 0.5, 'cl');
    }
    if (hat === 'crown') {
      P.rect(hx - r + 0.6, hy - r * 0.9, r * 2 - 1.2, 1.4, 'a');
      for (let x = hx - r + 0.8; x < hx + r - 0.5; x += 2) P.put(x, hy - r * 0.9 - 1, 'a');
      P.put(hx - 0.5, hy - r * 0.9, 'g');
    }
    if (hat === 'gnome') P.poly([[hx - r - 0.6, hy - r * 0.3], [hx + r + 0.6, hy - r * 0.3], [hx + 1.5, hy - r - 5.5], [hx + 4.5, hy - r - 6], [hx + 0.5, hy - r - 4]], 'a');
    // v2.1: sombrero de tres picos (capitanes pirata)
    if (hat === 'tricorn') {
      P.poly([[hx - r - 2.6, hy - r * 0.45], [hx + r + 2.6, hy - r * 0.45], [hx + r * 0.6, hy - r - 2.2], [hx, hy - r - 3.2], [hx - r * 0.6, hy - r - 2.2]], 'cl2');
      P.rect(hx - r - 2, hy - r * 0.62, r * 2 + 4, 1, 'a');
      P.put(hx - 0.5, hy - r - 1.4, 't');
    }
    if (hat === 'bandana') { P.rect(hx - r, hy - r * 0.55, r * 2, 1.4, 'cl2'); P.line([[R - 0.5, hy - r * 0.4], [R + 2, hy + 0.8]], 0.5, 0.5, 'cl2'); }
    if (hat === 'halo') {
      const ring = [];
      for (let i = 0; i <= 18; i++) { const t = (i / 18) * Math.PI * 2; ring.push([hx + Math.cos(t) * r * 0.95, hy - r - 2.6 + Math.sin(t) * 1.2]); }
      P.line(ring, 0.55, 0.55, 'g');
    }
  }

  function weapon(P, hand, d, kind) {
    const [x, y] = hand;
    if (kind === 'sword' || kind === 'bigsword' || kind === 'dagger') {
      const len = kind === 'dagger' ? 4.5 : kind === 'bigsword' ? 13 : 10;
      const w = kind === 'bigsword' ? 0.95 : 0.65;
      P.line([[x, y - 1.2], [x, y - 1.2 - len]], w, w * 0.6, 'm');
      P.put(x - 0.5, y - 1.2 - len + 0.5, 'hl');
      P.line([[x - 2.2, y - 1.2], [x + 2.2, y - 1.2]], 0.5, 0.5, 'a');
      P.put(x, y + 1.2, 'a');
    } else if (kind === 'axe' || kind === 'greataxe') {
      P.line([[x, y + 2.5], [x, y - 10]], 0.55, 0.5, 'wd');
      P.poly([[x, y - 10], [x + d * 4.2, y - 12], [x + d * 4.8, y - 6.6], [x, y - 7.4]], 'm');
      if (kind === 'greataxe') P.poly([[x, y - 10], [x - d * 4.2, y - 12], [x - d * 4.8, y - 6.6], [x, y - 7.4]], 'm');
    } else if (kind === 'club') {
      P.line([[x, y + 1], [x + d * 1.2, y - 8.5]], 0.75, 1.9, 'wd');
      P.put(x + d * 2.4, y - 6.5, 'wd~'); P.put(x + d * 0.4, y - 8.6, 'wd~');
    } else if (kind === 'hammer') {
      P.line([[x, y + 2.5], [x, y - 10]], 0.55, 0.55, 'wd');
      P.rect(x - 3, y - 13, 6, 3.4, 'm');
    } else if (kind === 'staff' || kind === 'staff-skull') {
      P.line([[x, 29.2], [x, y - 12]], 0.55, 0.55, 'wd');
      if (kind === 'staff-skull') { P.ell(x, y - 13.4, 1.8, 1.7, 't'); P.put(x - 1, y - 13.4, 'e'); P.put(x + 0.4, y - 13.4, 'e'); }
      else { P.dot(x, y - 13.2, 1.7, 'g'); P.put(x - 0.5, y - 13.8, 'hl'); P.line([[x - 1.6, y - 11.2], [x + 1.6, y - 11.2]], 0.45, 0.45, 'wd'); }
    } else if (kind === 'spear' || kind === 'trident') {
      P.line([[x, y + 4], [x, y - 12]], 0.5, 0.5, 'wd');
      if (kind === 'spear') P.poly([[x - 1.1, y - 12], [x, y - 15.5], [x + 1.1, y - 12]], 'm');
      else { P.line([[x - 2, y - 12], [x + 2, y - 12]], 0.45, 0.45, 'm'); for (const dx of [-2, 0, 2]) P.line([[x + dx, y - 12], [x + dx, y - 15]], 0.45, 0.4, 'm'); }
    } else if (kind === 'bow') {
      P.line(bez([x + d * 0.5, y - 9], [x + d * 4, y - 6], [x + d * 4, y + 2], [x + d * 0.5, y + 5], 10), 0.6, 0.6, 'wd');
      P.line([[x + d * 0.6, y - 9], [x + d * 0.6, y + 5]], 0.3, 0.3, 'hl');
    } else if (kind === 'whip') {
      P.line(bez([x, y], [x + d * 4, y + 2], [x + d * 1, y + 6], [x + d * 5, 29], 12), 0.6, 0.45, 'f');
    } else if (kind === 'wand') {
      P.line([[x, y], [x + d * 1.2, y - 4.5]], 0.45, 0.45, 'wd');
      P.put(x + d * 1.4, y - 5.4, 'g');
    } else if (kind === 'gun') {
      P.rect(x - 1.6, y - 1.6, 3.2, 1.6, 'm');
      P.put(x + d * 2, y - 1.6, 'g');
    } else if (kind === 'scythe') {
      P.line([[x, 29], [x, y - 12]], 0.5, 0.5, 'wd');
      P.line(bez([x, y - 12], [x - d * 3, y - 14], [x - d * 7, y - 12], [x - d * 8, y - 8], 8), 0.9, 0.35, 'm');
    }
  }

  function shield(P, hand, kind) {
    const [x, y] = hand;
    if (kind === 'kite') {
      P.poly([[x - 2.6, y - 4.5], [x + 2.6, y - 4.5], [x + 2.4, y], [x, y + 3.8], [x - 2.4, y]], 'm');
      P.line([[x, y - 4], [x, y + 2.5]], 0.45, 0.45, 'a'); P.line([[x - 1.8, y - 2.2], [x + 1.8, y - 2.2]], 0.45, 0.45, 'a');
    } else {
      P.ell(x, y - 1, 3.3, 3.3, 'm');
      P.ell(x, y - 1, 2.5, 2.5, 'wd');
      P.ell(x, y - 1, 1.1, 1.1, 'a');
    }
  }

  // ============================================================
  // v3.38: el pasado y el futuro (dinosaurios y máquinas)
  // ============================================================

  /** Dinosaurio de dos patas, de perfil (tiranosaurio, raptor, dilofosaurio, espinosaurio). */
  function planDino(P, o) {
    const GY = 29.5;
    const kind = o.kind || 'rex';
    const rex = kind === 'rex', raptor = kind === 'raptor', spino = kind === 'spino', dilo = kind === 'dilo';
    const step = o.breath ? 0.7 : 0;
    const cx = raptor ? 17.5 : 19, cy = raptor ? 17.5 : 16.5;
    const rx = raptor ? 5.6 : 6.8, ry = raptor ? 3.6 : 4.6;
    // cola (larga y gruesa, para atrás)
    const tail = raptor
      ? bez([cx + rx - 1.5, cy - 0.6], [cx + rx + 3, cy - 1.6], [cx + rx + 6, cy - 2.6], [31, cy - 4.6], 14)
      : bez([cx + rx - 1.5, cy], [cx + rx + 3, cy + 0.5], [cx + rx + 6, cy + 2.5], [31, cy + 5.5], 14);
    P.line(tail, raptor ? 1.9 : 2.8, 0.5, 'b');
    if (raptor) { const e = tail[tail.length - 1]; P.line([[e[0] - 4, e[1] - 0.6], [e[0] - 0.5, e[1] - 1.8]], 0.6, 0.4, 'h'); }
    // pata de atrás (lejos)
    const leg = (x, far) => {
      const k = far ? 'b~' : 'b';
      const ft = far ? -step : step;
      P.ell(x, cy + 2, raptor ? 2.4 : 3.2, raptor ? 3.4 : 4, k);
      P.line([[x, cy + 4], [x + 1.6, GY - 4.5], [x + 0.6 + ft, GY - 1]], raptor ? 1 : 1.5, raptor ? 0.8 : 1.2, k);
      P.ell(x - 0.8 + ft, GY - 0.7, raptor ? 2 : 2.6, 0.8, k);
      P.put(x - 2.8 + ft, GY - 0.9, 'a');
      if (raptor) P.line([[x - 0.4 + ft, GY - 1.6], [x - 1.2 + ft, GY - 3.2]], 0.45, 0.3, 'a');
    };
    leg(cx + 2.4, true);
    // vela del espinosaurio
    if (spino) {
      const top = (x) => cy - ry - 4.5 - 2.8 * Math.sin(Math.PI * Math.max(0, Math.min(1, (x - (cx - rx + 1)) / (rx * 2 - 2))));
      P.poly([[cx - rx + 1, cy - ry + 1.2], [cx - rx + 2, top(cx - rx + 2)], [cx, top(cx)], [cx + rx - 2, top(cx + rx - 2)], [cx + rx, cy - ry + 1.6]], 'a');
      for (let x = cx - rx + 2.5; x < cx + rx - 1; x += 2.2) P.line([[x, cy - ry + 1], [x, top(x) + 0.8]], 0.3, 0.3, 'a~');
    }
    P.ell(cx, cy, rx, ry, 'b');
    P.recolor(['b'], 'c', (x, y) => inE(x, y, cx - 1, cy + ry * 0.75, rx * 0.8, ry * 0.5));
    if (o.stripes) for (let s = cx - rx + 3; s < cx + rx; s += 2.6) P.recolor(['b'], 'b~', (x, y) => Math.abs(x - s - (y - cy) * 0.3) < 0.5 && y < cy + 1);
    if (raptor) for (let x = cx - rx + 1; x < cx + rx; x += 1.7) P.put(x, cy - ry + 0.2, 'h');
    // cuello y cabeza (mira a la izquierda)
    const big = rex ? 1.25 : raptor ? 0.85 : spino ? 1 : 0.9;
    const hx = cx - rx - (rex ? 1.2 : 2.2), hy = cy - ry - (rex ? 2.6 : 3.6);
    P.line([[cx - rx + 2.5, cy - 1], [hx + 2.4, hy + 1.8]], rex ? 3.2 : 2, rex ? 2.8 : 1.6, 'b');
    if (dilo) { // dos crestas y gorguera
      P.poly([[hx + 2.5, hy - 1.2], [hx + 1, hy - 5.5], [hx - 1.5, hy - 2.2]], 'r');
      P.ell(hx + 3, hy + 2, 3.6, 3.2, 'a');
    }
    const len = 4.2 * big + (spino ? 2.2 : 0);
    P.ell(hx, hy, 3.4 * big, 2.6 * big, 'b');
    P.ell(hx - len + 1.6, hy + 0.5, len - 0.6, (spino ? 1.5 : 2.1) * big, 'b');
    P.recolor(['b'], 'c', (x, y) => y > hy + 1.2 * big && inE(x, y, hx - len / 2, hy + 1.2 * big, len + 2, 1.4 * big));
    const jaw = o.blink ? 0 : o.jaw === 'open' || rex ? 1 : 0;
    const my = hy + 0.6 * big + 0.3;
    for (let x = hx - len * 1.85 + 1.6; x < hx + 1.4; x += 1) P.put(x, my, 'o');
    if (jaw) for (let x = hx - len * 1.85 + 2.2; x < hx; x += 1.8) { P.put(x, my - 1, 't'); P.put(x + 0.9, my + 1, 't'); }
    else for (let x = hx - len * 1.85 + 2.2; x < hx; x += 2.2) P.put(x, my - 1, 't');
    P.put(hx - len * 1.85 + 1.4, hy - 0.6 * big, 'k');
    P.put(hx - 0.6, hy - 1.1 * big, 'k'); P.put(hx + 0.4, hy - 1.1 * big, 'e');
    if (rex) P.line([[hx - 1.6, hy - 2.2 * big], [hx + 1.2, hy - 2.4 * big]], 0.5, 0.5, 'b~'); // ceja
    if (o.crown) { const kx = hx + 0.4, ky = hy - 2.6 * big - 0.6; P.poly([[kx - 2.6, ky + 1], [kx - 2.6, ky - 1.6], [kx - 1.3, ky - 0.4], [kx, ky - 2.2], [kx + 1.3, ky - 0.4], [kx + 2.6, ky - 1.6], [kx + 2.6, ky + 1]], 'm'); P.put(kx, ky - 0.2, 'r'); }
    // bracito
    const ax = cx - rx + 2, ay = cy + 0.5;
    P.line([[ax, ay], [ax - (raptor ? 3.2 : 2), ay + (raptor ? 2.4 : 1.6)], [ax - (raptor ? 3.6 : 2.6), ay + (raptor ? 3.6 : 2.2)]], raptor ? 0.6 : 0.55, 0.45, 'b~');
    leg(cx + 0.6, false);
  }

  /** Pterodáctilo con las alas abiertas (mira a la izquierda). */
  function planPtero(P, o) {
    const u = o.breath ? 3 : 0;
    const cx = 17, cy = 16.5;
    const wing = (far) => {
      const k = far ? 'wg~' : 'wg';
      const d = far ? 1 : 0;
      const tipX = far ? 30.5 : 2.5, mid = far ? 24 : 8.5;
      P.poly([[cx + (far ? 1 : -1), cy - 1], [mid, cy - 6 + u * 0.6 - d], [tipX, cy - 4 + u], [mid + (far ? -1 : 1), cy + 1 + u * 0.4], [cx + (far ? 2 : -2), cy + 3]], k);
      P.line([[cx + (far ? 1 : -1), cy - 1], [mid, cy - 6 + u * 0.6 - d], [tipX, cy - 4 + u]], 0.55, 0.4, far ? 'b~' : 'b');
    };
    wing(true);
    P.ell(cx, cy, 4.4, 2.8, 'b');
    P.recolor(['b'], 'c', (x, y) => inE(x, y, cx, cy + 1.4, 3.4, 1.4));
    P.line([[cx + 3.6, cy + 0.6], [cx + 6.5, cy + 2]], 0.6, 0.3, 'b');
    for (const x of [cx - 0.5, cx + 2]) P.line([[x, cy + 2.4], [x + 1.4, cy + 4.6]], 0.4, 0.35, 'a');
    // cuello, cabeza con cresta para atrás y pico largo
    const hx = cx - 5, hy = cy - 4.5;
    P.line([[cx - 2.5, cy - 1], [hx + 1, hy + 1]], 1.2, 1, 'b');
    P.poly([[hx + 0.6, hy - 1.4], [hx + 6.5, hy - 4.6], [hx + 2.2, hy + 0.4]], 'r');
    P.ell(hx, hy, 2.2, 1.7, 'b');
    P.poly([[hx - 1.4, hy - 0.4], [hx - 8.6, hy + 1.4], [hx - 1.2, hy + 1.4]], 'a');
    P.put(hx - 0.4, hy - 0.6, 'e');
    wing(false);
  }

  /** Tanque de guerra con orugas y torreta (mira a la izquierda). */
  function planTank(P, o) {
    const GY = 29.5;
    const roll = o.breath ? 1 : 0;
    P.rect(4, GY - 6, 25, 6, 'h');
    P.ell(5.5, GY - 3, 2.8, 3, 'h'); P.ell(27.5, GY - 3, 2.8, 3, 'h');
    for (let x = 5 + roll; x < 29; x += 3.4) P.ell(x, GY - 3, 1.3, 1.3, 'm~');
    for (let x = 4 + roll * 0.8; x < 30; x += 1.7) P.put(x, GY - 6.2, 'h~');
    P.poly([[5, GY - 6], [7.5, GY - 11], [27, GY - 11], [29, GY - 6]], 'm');
    P.recolor(['m'], 'm~', (x, y) => y > GY - 7.6);
    P.ell(18, GY - 13, 6.4, 3.4, 'm');
    P.rect(13, GY - 13, 10, 2.6, 'm');
    P.line([[12, GY - 13.4], [1.2, GY - 14.2]], 0.95, 0.85, 'm~');
    P.rect(0.6, GY - 15.4, 2, 2.4, 'm~');
    P.put(1.2, GY - 14.2, o.blink ? 'k' : 'g');
    P.line([[20, GY - 16], [22, GY - 21.5]], 0.3, 0.3, 'm~');
    P.put(22, GY - 22, 'e');
    P.rect(14.5, GY - 14.6, 3, 1, 'g');
    for (const x of [9, 16, 23]) P.put(x, GY - 8.5, 'a');
  }

  /** v3.38: OMEGA, el cerebro de las máquinas: un núcleo flotante con un ojo, un anillo y cables. */
  function planCore(P, o) {
    const cx = 16, cy = 14;
    const u = o.breath ? 1 : 0;
    for (const [x0, x1] of [[10, 6], [13, 12], [19, 20], [22, 26]]) P.line(bez([x0, cy + 6], [x0, cy + 10], [x1, cy + 11], [x1 + (x1 > 16 ? 1 : -1), 29.5 - u]), 0.6, 0.45, 'h');
    const ring = (front) => {
      for (let x = 2.6; x <= 29.4; x += 0.5) {
        const dy = 3.2 * Math.sqrt(Math.max(0, 1 - ((x - cx) / 13.4) ** 2));
        P.put(x, cy + (front ? dy : -dy), front ? 'a' : 'a~');
      }
    };
    ring(false);
    P.ell(cx, cy, 8.4, 8.4, 'm');
    P.recolor(['m'], 'm~', (x, y) => y > cy + 4 || Math.abs(x - cx) > 6.4);
    for (let a = 0; a < 6; a++) { const ang = a * Math.PI / 3 + 0.5; P.line([[cx + Math.cos(ang) * 5.6, cy + Math.sin(ang) * 5.6], [cx + Math.cos(ang) * 8, cy + Math.sin(ang) * 8]], 0.35, 0.35, 'h'); }
    P.ell(cx, cy, 4.6, 4.6, 'k');
    if (o.blink) P.rect(cx - 3.6, cy - 0.5, 7.2, 1, 'e');
    else { P.ell(cx, cy, 3.4, 3.4, 'e'); P.ell(cx, cy, 1.4, 1.4, 'g'); P.put(cx - 1.6, cy - 1.6, 'hl'); }
    ring(true);
  }


  // ============================================================
  // v3.53.2: el querubín de la Biblia, de frente: cuerpo de hombre oscuro,
  // cuatro caras (hombre adelante, león, buey y águila coronada arriba) y
  // cuatro alas grandes y negras llenas de ojos.
  // ============================================================

  function planCherub(P, o) {
    const fl = o.breath ? 0.8 : 0; // aletea: las alas de arriba suben un poco
    const eye = (x, y) => { // ojo grande en las alas: párpado, blanco, iris de color y pupila
      P.ell(x, y, 1.3, 0.85, 'ld');
      P.ell(x, y, 0.95, 0.55, 'hl');
      P.fine(x - 0.25, y - 0.25, 'e'); P.fine(x + 0.25, y - 0.25, 'e'); P.fine(x - 0.25, y + 0.25, 'e'); P.fine(x + 0.25, y + 0.25, 'k');
    };
    // aureola dorada detrás de las cabezas
    P.ell(16, 6.2, 6.2, 6.2, 'a');
    P.ell(16, 6.2, 5.3, 5.3, 'g');
    P.recolor(['g'], null, () => true);
    for (const d of [-1, 1]) {
      const X = (x) => 16 + d * x;
      // alas de abajo: plumas largas que cuelgan
      [[14.6, 23, 1.6], [13.2, 27.2, 1.5], [10.4, 29.4, 1.4], [7, 28.4, 1.3]].forEach(([tx, ty, r], i) => {
        P.line([[X(3.2), 14], [X((3.2 + tx) / 2 + 1), (14 + ty) / 2], [X(tx), ty]], 1.3, 0.5, i % 2 ? 'w2~' : 'wg~', r);
      });
      // alas de arriba: plumas abiertas hacia arriba y afuera
      [[6.8, 0.4 - fl, 1.5], [10.8, 1.2 - fl, 1.6], [14, 4.6 - fl, 1.6], [15.2, 9.4 - fl, 1.5], [14.4, 13.6, 1.4]].forEach(([tx, ty, r], i) => {
        P.line([[X(3.4), 12.6], [X((3.4 + tx) / 2 + 0.4), (12.6 + ty) / 2 - 0.6], [X(tx), ty]], 1.4, 0.55, i % 2 ? 'w2' : 'wg', r);
      });
      for (const [x, y] of [[10.2, 4.6 - fl], [12.6, 8.4 - fl], [8.4, 9.6], [12.4, 12.4]]) eye(X(x), y);
      for (const [x, y] of [[10, 18.6], [12.4, 22.4], [8.6, 24.6], [10.6, 27]]) eye(X(x), y);
    }
    // brazos colgando
    for (const d of [-1, 1]) P.line([[16 + d * 3.1, 13.4], [16 + d * 3.7, 17.4], [16 + d * 3.2, 21.6]], 1.0, 0.75, 'b~');
    // piernas juntas, sin tocar el piso (vuela)
    for (const d of [-1, 1]) {
      P.line([[16 + d * 1.2, 20], [16 + d * 1.4, 24.4], [16 + d * 0.8, 28]], 1.25, 0.7, 'b');
      P.ell(16 + d * 0.9, 28.5, 0.9, 0.6, 'b~');
    }
    // torso con pecho y panza marcados
    P.poly([[12.8, 12.4], [19.2, 12.4], [18.6, 17], [17.8, 20.4], [14.2, 20.4], [13.4, 17]], 'b');
    P.recolor(['b'], 'h', (x, y) => y > 12.8 && y < 20.2 && (Math.abs(x - 16) < 0.22 || (Math.abs(y - 15) < 0.22 && Math.abs(x - 16) < 2.4)));
    // cara de león (izquierda): melena grande y hocico
    const mane = [];
    for (let i = 0; i < 16; i++) { const an = (i / 16) * Math.PI * 2, rr = i % 2 ? 2.9 : 3.9; mane.push([10.6 + Math.cos(an) * rr, 8.2 + Math.sin(an) * rr]); }
    P.poly(mane, 'h2');
    P.ell(10.6, 8.4, 2.3, 2.4, 'li');
    P.ell(10, 9.6, 1.3, 0.9, 'c');
    P.fine(9.6, 7.4, 'k'); P.fine(11.4, 7.4, 'k'); P.fine(10.4, 9.2, 'k'); P.fine(9.8, 9.2, 'k');
    // cara de buey (derecha): cuernos curvos y hocico ancho
    P.line(bez([22, 6.2], [24.4, 5.6], [25.4, 4.2], [24.6, 2.4], 8), 0.6, 0.3, 't');
    P.line(bez([20.4, 5.4], [20.6, 4], [21.6, 3.2], [22.2, 2.6], 6), 0.45, 0.25, 't');
    P.ell(21.4, 8.2, 2.3, 2.6, 'ox');
    P.ell(21.6, 10.2, 1.7, 1.1, 'c');
    P.fine(20.6, 7.4, 'k'); P.fine(22.4, 7.4, 'k'); P.fine(21.1, 10.2, 'k'); P.fine(22.1, 10.2, 'k');
    // cabeza de águila arriba, con corona
    P.ell(16, 4.4, 2.4, 2.2, 'eg');
    P.poly([[14.9, 5], [17.1, 5], [16.4, 7.4], [15.8, 7.6]], 'bk');
    P.fine(14.9, 4, 'f'); P.fine(17.1, 4, 'f');
    P.poly([[13.4, 2.6], [18.6, 2.6], [18.9, 0.2], [17.8, 1.4], [16.9, -0.2], [16, 1.2], [15.1, -0.2], [14.2, 1.4], [13.1, 0.2]], 'a');
    P.fine(16, 1.8, 'r'); P.fine(14.4, 2, 'r'); P.fine(17.6, 2, 'r');
    // cara de hombre adelante, lisa y pálida
    P.ell(16, 9.2, 2.1, 2.6, 'sk');
    P.fine(15.1, 8.8, 'k'); P.fine(16.9, 8.8, 'k');
    P.fine(16, 10, 'sk~'); P.line([[15.4, 10.9], [16.6, 10.9]], 0.25, 0.25, 'sk~');
  }


  // ============================================================
  // v3.53.15: Alafeliz: dragoncita-hada tipo lagartija/rana verde, ojos
  // amarillos grandes y sonrisa, alas de mariposa de colores (celeste,
  // violeta, naranja), patitas violetas y cola rayada enroscada. Vuela.
  // ============================================================

  function planFaerieDragon(P, o) {
    // v3.54.3: rehecha en el estilo de Nemora: de perfil mirando a la izquierda,
    // vuela con las patitas colgando; alas de mariposa (la de atrás más oscura,
    // la de adelante deja ver el cuerpo), cola rayada que termina en espiral.
    const fl = o.breath ? 1 : 0; // aletea
    // ---- ala de atrás (asoma a la derecha, más oscura) ----
    const farW = [[18.6, 13.4], [20.4, 7 - fl], [23.6, 3.4 - fl], [27, 2.6 - fl], [29.6, 3.8 - fl], [28.4, 6.8], [29.4, 9.6], [26.6, 11.4], [23.4, 13.6]];
    P.poly(farW, 'w2');
    P.recolor(['w2'], 'w1', (x, y) => y < 5.6 - fl);
    P.recolor(['w2'], 'w3', (x, y) => y > 9.4);
    P.line([[18.6, 13.4], [20.4, 7 - fl], [23.6, 2.6 - fl], [27.4, 1.6 - fl]], 0.45, 0.3, 'v');
    // ---- ala de adelante: arriba celeste a violeta, abajo naranja ----
    const nearW = [[13.6, 14.2], [14.6, 8.6 - fl], [16.8, 3.4 - fl], [20.6, 0.6 - fl], [24.4, 1 - fl], [23.6, 4.4], [25.6, 7.2], [22.8, 9.4], [22.6, 12.6], [19.6, 14.8]];
    P.poly(nearW, 'w1');
    P.recolor(['w1'], 'w2', (x, y) => y > 5.4 - fl * 0.5 + (x - 14) * 0.18);
    P.recolor(['w1', 'w2'], 'w3', (x, y) => y > 9.4 + (x - 14) * 0.1);
    // ala de abajo, chica y naranja con borde rosa
    const lowW = [[17.6, 14.6], [22.6, 13.6], [27, 15.4], [26.4, 18.8], [23, 19.6], [20, 17.8]];
    P.poly(lowW, 'w4');
    P.recolor(['w4'], 'w3', (x, y) => y < 15.4 || x < 20.4);
    // ---- cola: sale de atrás, baja y se enrosca en espiral (anillos) ----
    const tail = bez([21.2, 19.6], [25.2, 19.6], [29, 22.2], [28.2, 25.6], 12);
    for (let i = 1; i <= 16; i++) { const an = i * 0.46, r = 2.8 - i * 0.13; tail.push([25.4 + Math.cos(an) * r, 25.6 + Math.sin(an) * r * 0.9]); }
    const tw = (i) => Math.max(0.32, 1.4 - i * 0.04);
    for (let i = 0; i < tail.length - 1; i++) P.line([tail[i], tail[i + 1]], tw(i), tw(i + 1), Math.floor(i / 2) % 2 ? 'ts' : 'tl');
    // pata de atrás del otro lado (colgando)
    P.line([[18.6, 20.6], [19.2, 22.8], [18.4, 24.4]], 0.75, 0.5, 'pl~');
    // ---- cuerpo: chiquito y redondo, panza clara con pliegues ----
    P.ell(16.8, 18.2, 5, 3.4, 'b');
    P.recolor(['b'], 'c', (x, y) => inE(x, y, 15.6, 21, 4.4, 1.9));
    for (let x = 12.6; x < 20; x += 1.5) P.recolor(['c'], 'c~', (xx) => Math.abs(xx - x) < 0.25);
    // ---- cuello corto que sube a la cabeza ----
    P.line(bez([14.4, 18], [12.2, 16.8], [11.4, 15], [10.4, 13.2], 10), 2.6, 2.2, 'b');
    P.recolor(['b'], 'c', (x, y) => y > 13.8 && y < 20 && x < 13.4 && !inE(x, y, 16.8, 18.2, 5, 3.4) && (x - 9.6) < (y - 13.8) * 0.75);
    // ---- patas violetas colgando, con deditos de rana ----
    P.ell(19.6, 19.2, 1.9, 1.8, 'b');
    P.line([[20, 20.6], [21.4, 22.6], [20.6, 24.6]], 0.85, 0.55, 'pl');
    for (const [dx, dy] of [[-0.9, 0.5], [0, 0.9], [0.9, 0.5]]) P.ell(20.6 + dx, 24.9 + dy, 0.42, 0.4, 'pl~');
    P.line([[13.4, 20.4], [12.8, 22.6], [13.6, 24.2]], 0.8, 0.5, 'pl');
    for (const [dx, dy] of [[-0.9, 0.4], [0, 0.8], [0.8, 0.5]]) P.ell(13.6 + dx, 24.5 + dy, 0.4, 0.38, 'pl~');
    // bracito de adelante, las manitos juntas
    P.line([[11.8, 17], [10.4, 18.4], [11.2, 19.6]], 0.8, 0.6, 'pl');
    P.ell(11.4, 19.8, 0.65, 0.5, 'pl~');
    // ---- lo que queda detrás del ala de adelante se ve a través ----
    P.recolor(['b', 'b~', 'c', 'c~'], 'wsee', (x, y) => inPoly(x, y, nearW));
    // nervaduras, borde oscuro y puntitos blancos de mariposa
    for (const [tx, ty] of [[18.6, 1.6 - fl], [23.2, 1.2 - fl], [24.6, 6.8], [22.4, 12]]) P.line([[14.8, 10.6 - fl * 0.5], [tx, ty]], 0.28, 0.18, 'v');
    for (const [tx, ty] of [[26.4, 16], [23.6, 19]]) P.line([[19.4, 15.2], [tx, ty]], 0.24, 0.16, 'v');
    P.line([[24.4, 1 - fl], [23.6, 4.4], [25.6, 7.2], [22.8, 9.4], [22.6, 12.6], [19.6, 14.8]], 0.38, 0.28, 'v');
    P.line([[27, 15.4], [26.4, 18.8], [23, 19.6]], 0.32, 0.24, 'v');
    for (const [x, y] of [[23.4, 5.4], [23.8, 8.2], [22, 11.4], [25.6, 17.6], [23.8, 18.6]]) P.fine(x, y, 'hl');
    // borde de adelante naranja y garritas en la punta
    P.line([[13.6, 14.2], [14.6, 8.6 - fl], [16.8, 3.4 - fl], [20.6, 0.6 - fl]], 0.7, 0.45, 'w4');
    P.line([[20.6, 0.6 - fl], [22.2, -0.4 - fl]], 0.3, 0.12, 'v');
    // ---- cabeza de perfil: redonda de rana, hocico corto y sonrisa enorme ----
    const hx = 8.4, hy = 11.2;
    P.ell(hx, hy, 4, 3.2, 'b');
    P.poly([[hx - 1.6, hy - 1.8], [hx - 5.2, hy - 0.4], [hx - 5.6, hy + 1.2], [hx - 4, hy + 3], [hx + 1.2, hy + 3]], 'b');
    P.recolor(['b'], 'h', (x, y) => y < hy - 1.4 && x > hx - 2.4);
    P.recolor(['b'], 'c', (x, y) => y > hy + 1.6 && inE(x, y, hx - 1.2, hy + 2.4, 4.4, 1.2));
    // orejitas/cuernitos para atrás
    P.line(bez([hx + 1.6, hy - 2.2], [hx + 3, hy - 3.4], [hx + 4, hy - 4], [hx + 4.4, hy - 5.6], 8), 0.55, 0.15, 'h~');
    P.line(bez([hx + 0.4, hy - 2.6], [hx + 1.2, hy - 4], [hx + 2, hy - 4.8], [hx + 2, hy - 6], 8), 0.45, 0.12, 'h~');
    // sonrisa grande que llega casi hasta el ojo, con lengüita rosa
    P.poly([...bez([hx - 5.2, hy + 0.6], [hx - 3.6, hy + 3.4], [hx - 0.4, hy + 3.4], [hx + 1.8, hy + 0.4], 10), [hx - 1.6, hy + 1.2]], 'mo');
    P.ell(hx - 2.2, hy + 2.3, 1.5, 0.55, 'm2');
    P.fine(hx - 4.2, hy + 1.2, 't'); P.fine(hx - 0.4, hy + 1.2, 't');
    // ojo grande amarillo y saltón
    P.ell(hx - 0.2, hy - 1.8, 2.1, 1.9, 'b');
    P.ell(hx - 0.4, hy - 1.7, 1.6, 1.45, 'e');
    P.ell(hx - 0.9, hy - 1.6, 0.35, 0.85, 'k');
    P.fine(hx + 0.2, hy - 2.4, 'hl');
    // nariz
    P.fine(hx - 4.6, hy - 0.2, 'k');
    // polvito de hada flotando
    for (const [x, y] of [[2.6, 17 - fl], [5.4, 21.4], [3, 24.6 - fl], [28.6, 14.6 - fl], [8.6, 4.4 - fl]]) P.fine(x, y, 'g');
  }



  // ============================================================
  // v3.53.16: Nemora, la dragona que sueña (dibujo propio): verde musgo,
  // tranquila, echada sobre las patas de adelante y con el cuello alto.
  // Alas verdes claras que dejan ver el cuerpo a través, dos cuernos
  // largos color hueso, aletas violetas en el cuello y la quijada, ojos
  // celestes que brillan, crin de hojas por el lomo con florcitas, y la
  // punta de la cola como una hoja grande.
  // ============================================================

  function planDreamDragon(P, o) {
    const GY = 29.5;
    const fl = o.breath ? 1 : 0; // aletea
    // ---- ala de atrás (más oscura, asoma a la derecha) ----
    const farW = [[19, 15], [22, 7 - fl], [26.4, 3.2 - fl], [30.6, 4.4 - fl], [29.4, 8.4], [31, 11.6], [27.6, 13], [25.4, 16.6]];
    P.poly(farW, 'w2');
    for (const [tx, ty] of [[30.4, 4.8 - fl], [30.6, 11.6]]) P.line([[22.2, 7.6 - fl], [tx, ty]], 0.3, 0.2, 'wb~');
    P.line([[19, 15], [22, 7 - fl], [26.4, 3.2 - fl], [30.6, 4.4 - fl]], 0.55, 0.35, 'wb~');
    // ---- ala de adelante: membrana primero (lo que tapa se aclara al final, se ve a través) ----
    const nearW = [[15.6, 17], [16.8, 9.6 - fl], [19.4, 4.2 - fl], [23.4, 1.8 - fl], [26.6, 2.6 - fl], [25.2, 6.6], [27, 9.6], [24.4, 11.6], [24.8, 15], [21.8, 17.6], [18.4, 18.4]];
    P.poly(nearW, 'wg');
    // ---- cola: sale de atrás, se levanta a la derecha y termina en una hoja ----
    const tail = bez([24.6, 23.4], [30.6, 26.6], [32, 21], [29.4, 17.6], 16);
    P.line(tail, 2.3, 0.7, 'b');
    const tt = tail[tail.length - 1];
    const leaf = [[tt[0] + 0.6, tt[1] + 0.6], [tt[0] + 2, tt[1] - 1.6], [tt[0] + 1.6, tt[1] - 4], [tt[0] + 0.2, tt[1] - 5.8], [tt[0] - 1.4, tt[1] - 3.8], [tt[0] - 1.2, tt[1] - 1.2]];
    P.poly(leaf, 'lf');
    P.line([[tt[0], tt[1]], [tt[0] + 0.3, tt[1] - 5.2]], 0.2, 0.12, 'lf~');
    // pata de atrás del otro lado
    P.line([[22.4, 23], [23.4, 26], [22.2, GY - 1]], 1.5, 1.1, 'b~');
    // ---- cuerpo ----
    P.ell(19.2, 22.4, 7, 4.4, 'b');
    P.recolor(['b'], 'c', (x, y) => inE(x, y, 18, 26.2, 6.4, 2.3));
    for (let s = 13.4; s < 24; s += 1.7) P.recolor(['c'], 'c~', (x) => Math.abs(x - s) < 0.3);
    // ---- cuello (sube adelante hacia la cabeza) ----
    const neck = bez([15.4, 21], [12.4, 19.6], [11.4, 16.4], [8.8, 13.2], 14);
    P.line(neck, 2.8, 2.1, 'b');
    P.recolor(['b'], 'c', (x, y) => y > 13.6 && y < 22.6 && x < 15.6 && !inE(x, y, 19.2, 22.4, 7, 4.4) && (x - 8.2) < (y - 13.6) * 0.78);
    for (let y = 15; y < 22; y += 1.3) P.recolor(['c'], 'c~', (x, yy) => Math.abs(yy - y) < 0.22);
    // ---- aletas violetas por la nuca (para atrás, como velas con varillas) ----
    for (const [x, y, w, h] of [[10.4, 13.6, 3.6, 2.6], [12, 15.8, 3.6, 2.4], [13.8, 17.8, 3, 2]]) {
      P.poly([[x, y], [x + w, y - h], [x + w * 0.85, y - h * 0.2], [x + w * 0.6, y + 1.2], [x + 0.6, y + 1.4]], 'fn');
      P.line([[x + 0.3, y + 0.4], [x + w * 0.95, y - h * 0.9]], 0.2, 0.12, 'fn~');
    }
    // ---- muslo de atrás y patas ----
    P.ell(23.2, 23.8, 3.2, 3, 'b');
    P.line([[24, 25.6], [25.2, 27.4], [23.8, GY - 0.8]], 1.5, 1.2, 'b');
    P.ell(23, GY - 0.7, 2.1, 0.8, 'b');
    for (const dx of [-1.8, -0.9, 0]) P.fine(23 + dx - 0.4, GY - 0.3, 'a');
    P.line([[14.2, 23.4], [13.6, 26.4], [13.2, GY - 1]], 1.8, 1.4, 'b');
    P.ell(12.4, GY - 0.8, 2.2, 0.85, 'b');
    for (const dx of [-2, -1.1, -0.2]) P.fine(12.4 + dx, GY - 0.3, 'a');
    // ---- crin de hojas y florcitas por el lomo ----
    for (const [x, y, r] of [[23.6, 18.4, 1.1], [25.6, 19.6, 1], [27, 21.4, 0.8]]) {
      P.poly([[x - r, y + 0.7], [x + r * 0.2, y - r * 1.5], [x + r, y + 0.6]], 'lf');
    }
    for (const [x, y] of [[24.6, 18.8], [17.6, 17.8]]) { P.ell(x, y, 0.6, 0.6, 'fw'); P.fine(x, y, 'fy'); }
    // ---- lo que queda detrás del ala de adelante se ve a través ----
    P.recolor(['b', 'b~', 'c', 'c~'], 'wsee', (x, y) => inPoly(x, y, nearW));
    P.recolor(['fn', 'fn~'], 'wsf', (x, y) => inPoly(x, y, nearW));
    // varillas y borde del ala
    for (const [tx, ty] of [[26.4, 2.8 - fl], [26.8, 9.6], [24.6, 14.8]]) P.line([[17.2, 9.6 - fl], [tx, ty]], 0.4, 0.22, 'wb');
    P.line([[15.6, 17], [16.8, 9.6 - fl], [19.4, 4.2 - fl], [23.4, 1.8 - fl]], 0.75, 0.45, 'b');
    P.line([[23.4, 1.8 - fl], [24.6, 0.8 - fl]], 0.3, 0.12, 'a');
    // ---- cabeza (de perfil, hocico largo y calmo) ----
    const hx = 7.4, hy = 11.8;
    P.ell(hx + 0.4, hy, 3.2, 2.5, 'b');
    P.poly([[hx - 0.6, hy - 2], [hx - 5.4, hy - 0.4], [hx - 5.8, hy + 1.2], [hx - 4.6, hy + 2], [hx + 0.8, hy + 2.3]], 'b');
    P.recolor(['b'], 'c', (x, y) => y > hy + 1.1 && x < hx + 2.4 && inE(x, y, hx - 1.6, hy + 2, 5, 1.2));
    // aleta violeta en la quijada
    P.poly([[hx + 1.2, hy + 1.4], [hx + 4.4, hy + 2], [hx + 2.6, hy + 3.4], [hx + 0.6, hy + 2.8]], 'fn');
    // cuernos largos color hueso, para atrás y curvándose hacia arriba
    const horn = bez([hx + 1.2, hy - 1.8], [hx + 4.8, hy - 3.4], [hx + 7, hy - 4.4], [hx + 7.4, hy - 7.8], 12);
    P.line(horn, 0.9, 0.18, 'a');
    for (let i = 2; i < horn.length - 2; i += 3) P.fine(horn[i][0], horn[i][1] + 0.35, 'a~');
    const horn2 = bez([hx + 0.2, hy - 2], [hx + 2.2, hy - 4.6], [hx + 3.6, hy - 5.8], [hx + 3.2, hy - 8], 10);
    P.line(horn2, 0.65, 0.15, 'a~');
    // cuernitos en la nariz y la ceja
    P.poly([[hx - 4.2, hy - 0.6], [hx - 3.8, hy - 2.2], [hx - 3.2, hy - 0.9]], 'a');
    P.poly([[hx - 1.4, hy - 1.7], [hx - 0.8, hy - 3.1], [hx - 0.2, hy - 1.8]], 'a');
    // ojo que brilla celeste, tranquilo (medio cerrado)
    P.ell(hx - 0.9, hy - 0.5, 1, 0.55, 'e');
    P.line([[hx - 2.1, hy - 1.2], [hx + 0.2, hy - 1.1]], 0.25, 0.25, 'b~');
    P.fine(hx - 2.6, hy - 0.4, 'g'); P.fine(hx + 0.6, hy - 0.8, 'g');
    // nariz y colmillitos
    P.fine(hx - 5.2, hy + 0.2, 'k');
    P.fine(hx - 4.2, hy + 2.3, 't'); P.fine(hx - 2.6, hy + 2.5, 't');
    // lucecitas de sueño flotando
    for (const [x, y] of [[2.6, 17 - fl], [5, 21.2], [2, 24.4 - fl], [9.4, 5.6 - fl]]) P.fine(x, y, 'g');
  }


  // ============================================================
  // v3.55.0: dragón estelar: serpiente que flota, piel de cielo de noche con
  // estrellas y nubes de nebulosa, casco dorado de caballero con una cresta
  // de hoja para atrás y una gema en la frente, aletas de nebulosa por el
  // lomo, bigotes de luz y una estrellita en la punta de la cola.
  // ============================================================

  function planStarDragon(P, o) {
    const GY = 29.5;
    const fl = o.breath ? 1 : 0; // aletea
    // ---- ala de atrás (más oscura, asoma a la derecha) ----
    const farW = [[19, 15], [22, 7 - fl], [26.4, 3.2 - fl], [30.6, 4.4 - fl], [29.4, 8.4], [31, 11.6], [27.6, 13], [25.4, 16.6]];
    P.poly(farW, 'w2');
    for (const [tx, ty] of [[30.4, 4.8 - fl], [30.6, 11.6]]) P.line([[22.2, 7.6 - fl], [tx, ty]], 0.3, 0.2, 'wb~');
    P.line([[19, 15], [22, 7 - fl], [26.4, 3.2 - fl], [30.6, 4.4 - fl]], 0.55, 0.35, 'wb~');
    // ---- ala de adelante: membrana primero (lo que tapa se aclara al final, se ve a través) ----
    const nearW = [[15.6, 17], [16.8, 9.6 - fl], [19.4, 4.2 - fl], [23.4, 1.8 - fl], [26.6, 2.6 - fl], [25.2, 6.6], [27, 9.6], [24.4, 11.6], [24.8, 15], [21.8, 17.6], [18.4, 18.4]];
    P.poly(nearW, 'wg');
    // ---- cola: sale de atrás, se levanta a la derecha y termina en una hoja ----
    const tail = bez([24.6, 23.4], [30.6, 26.6], [32, 21], [29.4, 17.6], 16);
    P.line(tail, 2.3, 0.7, 'b');
    const tt = tail[tail.length - 1];
    // estrella de cuatro puntas en la punta de la cola
    const sx = tt[0] + 0.2, sy = tt[1] - 2.2;
    P.poly([[sx, sy - 3], [sx + 0.7, sy - 0.7], [sx + 2.4, sy], [sx + 0.7, sy + 0.7], [sx, sy + 2.6], [sx - 0.7, sy + 0.7], [sx - 2.4, sy], [sx - 0.7, sy - 0.7]], 'f');
    P.dot(sx, sy, 0.8, 'g');
    // pata de atrás del otro lado
    P.line([[22.4, 23], [23.4, 26], [22.2, GY - 1]], 1.5, 1.1, 'b~');
    // ---- cuerpo ----
    P.ell(19.2, 22.4, 7, 4.4, 'b');
    P.recolor(['b'], 'c', (x, y) => inE(x, y, 18, 26.2, 6.4, 2.3));
    for (let s = 13.4; s < 24; s += 1.7) P.recolor(['c'], 'c~', (x) => Math.abs(x - s) < 0.3);
    // ---- cuello (sube adelante hacia la cabeza) ----
    const neck = bez([15.4, 21], [12.4, 19.6], [11.4, 16.4], [8.8, 13.2], 14);
    P.line(neck, 2.8, 2.1, 'b');
    P.recolor(['b'], 'c', (x, y) => y > 13.6 && y < 22.6 && x < 15.6 && !inE(x, y, 19.2, 22.4, 7, 4.4) && (x - 8.2) < (y - 13.6) * 0.78);
    for (let y = 15; y < 22; y += 1.3) P.recolor(['c'], 'c~', (x, yy) => Math.abs(yy - y) < 0.22);
    // ---- piel de cielo de noche: nubes de nebulosa y estrellas ----
    P.recolor(['b'], 'n', (x, y) => inE(x, y, 21.6, 20.6, 2.8, 1.5) || inE(x, y, 12.8, 17, 1, 1.8) || inE(x, y, 29.6, 21.4, 1.1, 2.2));
    P.recolor(['b', 'n'], 'g', (x, y) => (((Math.floor(x * 2) * 73856093) ^ (Math.floor(y * 2) * 19349663)) >>> 0) % 19 === 0);
    // ---- rayas celestes que brillan (como constelaciones) ----
    const near = (pts, w) => (x, y) => { for (let i = 0; i < pts.length - 1; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], vx = bx - ax, vy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy))); if (Math.hypot(x - ax - vx * t, y - ay - vy * t) < w) return true; } return false; };
    for (const pts of [bez([10, 13.4], [12.2, 15.4], [12.4, 18.6], [15, 20.6], 12), bez([15.6, 19.4], [18.4, 18.6], [20.4, 21.4], [24.4, 20.4], 12),
      bez([16.8, 23.4], [19.4, 22.2], [21.4, 24.6], [23.4, 23], 10), bez([24.2, 21.4], [26.6, 22.6], [27.6, 25], [29.6, 23.6], 10), [[13.2, 21.6], [15, 23.6]]]) {
      P.recolor(['b', 'n', 'g'], 'r', near(pts, 0.28));
    }
    // ---- crin fucsia que cae por la nuca y el lomo ----
    const mane = [[9.4, 9.4], [12.2, 9.4], [14.2, 11.4 - fl * 0.4], [15.4, 14.4], [15.4, 17.6], [14.4, 16.4], [14, 19], [12.8, 16.6], [12, 15.2], [11, 14], [10, 12.6]];
    P.poly(mane, 'mn');
    for (const pts of [[[10.4, 10.2], [13.2, 12], [14.8, 16.2]], [[10.8, 12], [12.8, 14], [13.8, 18]]]) P.line(pts, 0.2, 0.12, 'mn~');
    // ---- muslo de atrás y patas ----
    P.ell(23.2, 23.8, 3.2, 3, 'b');
    P.line([[24, 25.6], [25.2, 27.4], [23.8, GY - 0.8]], 1.5, 1.2, 'b');
    P.ell(23, GY - 0.7, 2.1, 0.8, 'b');
    for (const dx of [-1.8, -0.9, 0]) P.fine(23 + dx - 0.4, GY - 0.3, 'a');
    P.line([[14.2, 23.4], [13.6, 26.4], [13.2, GY - 1]], 1.8, 1.4, 'b');
    P.ell(12.4, GY - 0.8, 2.2, 0.85, 'b');
    for (const dx of [-2, -1.1, -0.2]) P.fine(12.4 + dx, GY - 0.3, 'a');
    // ---- brazaletes dorados en las patas ----
    P.line([[13.95, 24.9], [13.8, 26.1]], 1.95, 1.75, 'a');
    P.line([[12.3, 25.4], [15.3, 25.4]], 0.14, 0.14, 'a~');
    P.fine(13.6, 25, 'gm');
    P.line([[24.6, 26.4], [25, 27.3]], 1.6, 1.5, 'a');
    // ---- crin de hojas y florcitas por el lomo ----
    for (const [x, y, r] of [[23.6, 18.4, 1.1], [25.6, 19.6, 1], [27, 21.4, 0.8]]) {
      P.poly([[x - r, y + 0.7], [x + r * 0.5, y - r * 1.4], [x + r, y + 0.6]], 'a');
    }
    // ---- lo que queda detrás del ala de adelante se ve a través ----
    P.recolor(['b', 'b~', 'c', 'c~', 'n', 'g', 'r'], 'wsee', (x, y) => inPoly(x, y, nearW));
    P.recolor(['fn', 'fn~', 'mn', 'mn~'], 'wsf', (x, y) => inPoly(x, y, nearW));
    // varillas y borde del ala
    for (const [tx, ty] of [[26.4, 2.8 - fl], [26.8, 9.6], [24.6, 14.8]]) P.line([[17.2, 9.6 - fl], [tx, ty]], 0.4, 0.22, 'wb');
    P.line([[15.6, 17], [16.8, 9.6 - fl], [19.4, 4.2 - fl], [23.4, 1.8 - fl]], 0.75, 0.45, 'b');
    P.line([[23.4, 1.8 - fl], [24.6, 0.8 - fl]], 0.3, 0.12, 'a');
    for (const [x, y] of [[20.4, 6 - fl], [22.6, 9.4], [19.4, 12.4], [24, 4.4 - fl]]) P.fine(x, y, 'g'); // estrellas en el ala
    // ---- cabeza (de perfil, hocico largo y calmo) ----
    const hx = 7.4, hy = 11.8;
    P.ell(hx + 0.4, hy, 3.2, 2.5, 'b');
    P.poly([[hx - 0.6, hy - 2], [hx - 5.4, hy - 0.4], [hx - 5.8, hy + 1.2], [hx - 4.6, hy + 2], [hx + 0.8, hy + 2.3]], 'b');
    P.recolor(['b'], 'c', (x, y) => y > hy + 1.1 && x < hx + 2.4 && inE(x, y, hx - 1.6, hy + 2, 5, 1.2));
    // aleta violeta en la quijada
    P.poly([[hx + 1.2, hy + 1.4], [hx + 4.4, hy + 2], [hx + 2.6, hy + 3.4], [hx + 0.6, hy + 2.8]], 'mn');
    // casco dorado de caballero: tapa la frente y el hocico, cresta de hoja para atrás
    P.poly([[hx - 4.8, hy - 0.4], [hx - 2.8, hy - 1.8], [hx - 0.8, hy - 2.8], [hx + 1.4, hy - 3.3], [hx + 3.2, hy - 3.1],
      [hx + 9.6, hy - 6.6 - fl * 0.5], [hx + 4.8, hy - 1.4], [hx + 3.8, hy + 0.2], [hx + 2.8, hy + 1.6], [hx + 1.2, hy + 1], [hx + 0.4, hy - 0.4], [hx - 2, hy - 0.5], [hx - 3.6, hy]], 'a');
    P.poly([[hx + 3.6, hy - 0.4], [hx + 8.2, hy - 1.8 - fl * 0.5], [hx + 4.2, hy + 1]], 'a~');
    P.line([[hx + 3, hy - 2.5], [hx + 8.6, hy - 5.8 - fl * 0.5]], 0.18, 0.12, 'a~');
    P.line([[hx - 4, hy - 0.3], [hx - 2, hy - 1.1], [hx + 0.2, hy - 1.3]], 0.15, 0.15, 'a~');
    for (const [x, y] of [[hx + 2.3, hy + 0.4], [hx - 3, hy - 0.6]]) P.fine(x, y, 'hl');
    // gema en la frente
    P.poly([[hx - 0.4, hy - 3.9], [hx + 0.5, hy - 2.9], [hx - 0.4, hy - 2], [hx - 1.3, hy - 2.9]], 'gm');
    P.fine(hx - 0.7, hy - 3.2, 'hl');
    // ojo que brilla celeste, tranquilo (medio cerrado)
    P.ell(hx - 0.9, hy - 0.5, 1, 0.55, 'e');
    if (!o.blink) P.fine(hx - 0.6, hy - 0.5, 'k');
    // nariz y colmillitos
    P.fine(hx - 5.2, hy + 0.2, 'k');
    P.fine(hx - 4.2, hy + 2.3, 't'); P.fine(hx - 2.6, hy + 2.5, 't');
    // lucecitas de sueño flotando
    for (const [x, y] of [[2.6, 17 - fl], [5, 21.2], [2, 24.4 - fl], [9.4, 5.6 - fl]]) P.fine(x, y, 'g');
  }


  // ============================================================
  // v3.53.4: el Trono (ofanim): ruedas doradas entrelazadas llenas de ojos,
  // resplandor y aureola, seis alas blancas y ojos en llamas alrededor.
  // ============================================================

  function planThrone(P, o) {
    const CX = 16, CY = 15.2;
    const fl = o.breath ? 0.8 : 0;
    const pol = (an, r) => [CX + Math.cos(an) * r, CY + Math.sin(an) * r];
    const R = Math.PI / 180;
    // seis alas blancas: un borde de adelante curvo y plumas largas en abanico
    const wing = (deg, flip, lift) => {
      const base = deg * R;
      const root = pol(base, 3.5);
      // cuerpo del ala
      P.poly([root, pol(base - flip * 0.42, 7.5), pol(base - flip * 0.18, 13.4 - lift), pol(base + flip * 0.12, 13 - lift), pol(base + flip * 0.36, 9), pol(base + flip * 0.5, 5)], 'wg');
      // plumas largas (las puntas)
      for (let j = 0; j < 5; j++) {
        const an = base - flip * 0.2 + flip * j * 0.14;
        P.line([pol(base + flip * j * 0.08, 6.5), pol(an, 14.6 - j * 1.1 - lift)], 0.75, 0.3, j % 2 ? 'w2' : 'wg');
      }
      // hueso del ala (borde de adelante)
      P.line([root, pol(base - flip * 0.36, 7.6), pol(base - flip * 0.2, 13 - lift)], 0.5, 0.3, 'w2');
    };
    for (const [deg, f, lift] of [[-120, 1, fl], [-60, -1, fl], [180, 1, 0], [0, -1, 0], [120, -1, -fl], [60, 1, -fl]]) wing(deg, f, lift);
    // resplandor y aureola
    P.ell(CX, CY, 6.6, 6.6, 'g');
    for (let i = 0; i < 16; i++) { const an = (i / 16) * Math.PI * 2 + 0.2; P.line([pol(an, 6), pol(an, i % 2 ? 7.6 : 8.8)], 0.35, 0.2, 'g'); }
    for (let i = 0; i < 72; i++) P.fine(...pol((i / 72) * Math.PI * 2, 10.4), 'g');
    // ruedas doradas entrelazadas (tres anillos girados)
    const ring = (rot, key) => {
      const pts = [];
      for (let i = 0; i <= 28; i++) {
        const t = (i / 28) * Math.PI * 2, x = Math.cos(t) * 5.4, y = Math.sin(t) * 2.4;
        pts.push([CX + x * Math.cos(rot) - y * Math.sin(rot), CY + x * Math.sin(rot) + y * Math.cos(rot)]);
      }
      P.line(pts, 0.95, 0.95, key);
      return pts;
    };
    P.ell(CX, CY, 2.2, 2.2, 'c');
    const rings = [ring(Math.PI / 3, 'a~'), ring(-Math.PI / 3, 'a'), ring(0, 'a')];
    // ojos azules sobre las ruedas
    const eye = (x, y) => { P.fine(x - 0.5, y, 'hl'); P.fine(x, y, 'e'); P.fine(x + 0.5, y, 'hl'); };
    rings.forEach((pts, r) => { for (const i of [3, 10, 17, 24]) { const q = pts[(i + r * 2) % 28]; eye(q[0], q[1]); } });
    eye(CX, CY);
    // ojos en llamas entre las alas (giran: en el otro cuadro se corren un poco)
    for (const deg of [-90, -30, 30, 90, 150, 210]) {
      const an = (deg + (o.breath ? 7 : 0)) * R;
      const head = pol(an, 10.4), tail = pol(an - 0.32, 13.6);
      P.line([head, tail], 0.55, 0.12, 'r');
      P.dot(head[0], head[1], 0.85, 'f');
      P.fine(head[0], head[1], 'k');
    }
  }


  // ============================================================
  // v3.53.5: la Mente Colmena: un cerebro gigante que late, con tres ojos
  // verdes, aura psíquica y cables que bajan hasta los enchufes de la colmena.
  // ============================================================

  function planBrain(P, o) {
    const pu = o.breath ? 0.5 : 0; // late: se hincha un poco
    const sw = o.breath ? 0.7 : 0; // los cables se mecen
    // aura psíquica (anillos cortados)
    for (const [r, k] of [[14.2, 'g'], [12.8, 'g~']]) {
      for (let i = 0; i < 40; i++) {
        if (i % 5 === 4) continue;
        const an = (i / 40) * Math.PI * 2;
        P.fine(16 + Math.cos(an) * r, 10.5 + Math.sin(an) * r * 0.72, k);
      }
    }
    // cables / tentáculos hasta el piso, con enchufes de metal
    for (const [x0, x1, c] of [[10, 4.5, -2], [12.5, 9, -1], [15, 13.5, 0], [17, 18.5, 0], [19.5, 23, 1], [22, 27.5, 2]]) {
      P.line(bez([x0, 17], [x0 + c * 1.5 + sw * c * 0.4, 21], [x1 - c * 0.8, 24], [x1, 27.4], 10), 0.85, 0.6, c % 2 ? 'cl' : 'b~');
      P.rect(x1 - 1, 27.2, 2, 1.6, 'm');
      P.fine(x1, 27.8, 'g');
    }
    // base de la colmena: placa de metal con luces
    P.rect(3, 28.6, 26, 1.4, 'm~');
    for (let x = 5; x < 28; x += 3) P.fine(x, 29.2, 'g');
    // tronco (médula) que baja del cerebro
    P.line([[16, 14], [16, 19.5]], 2.0, 1.2, 'c~');
    // el cerebro: dos mitades con pliegues
    P.ell(10.6, 9.4, 7.0 + pu, 6.8 + pu, 'b');
    P.ell(21.4, 9.4, 7.0 + pu, 6.8 + pu, 'b');
    P.ell(16, 12.6, 9.6 + pu, 4.4 + pu, 'b');
    // pliegues: líneas onduladas más oscuras
    const fold = (pts) => P.line(pts, 0.35, 0.3, 'b~');
    for (const side of [-1, 1]) {
      const X = (x) => 16 + side * x;
      fold(bez([X(1.2), 3.6], [X(4.6), 1.8], [X(7.4), 5.2], [X(10.4), 3.8], 12));
      fold(bez([X(1.4), 7.2], [X(4.4), 5.2], [X(7), 9], [X(11.6), 7.4], 12));
      fold(bez([X(3.2), 10.6], [X(6), 9], [X(8.4), 12.4], [X(12.4), 11], 12));
      fold(bez([X(6.4), 2.4], [X(5.4), 4.6], [X(8.6), 6], [X(9), 8.2], 8));
      fold(bez([X(11.6), 4.6], [X(12.6), 7], [X(11.4), 9], [X(13.6), 10.4], 8));
    }
    // la raya del medio
    P.line([[16, 2.6 - pu], [16.4, 6], [15.7, 9.4], [16, 11.4]], 0.45, 0.3, 'h');
    // venas que brillan
    P.line(bez([7, 13.4], [9, 12.2], [10.6, 14.6], [12.8, 13.6], 8), 0.25, 0.2, 'r');
    P.line(bez([25, 13.4], [23, 12.2], [21.4, 14.6], [19.2, 13.6], 8), 0.25, 0.2, 'r');
    // tres ojos verdes abajo, al frente
    for (const [x, r] of [[11.4, 1.15], [16, 1.5], [20.6, 1.15]]) {
      P.ell(x, 14.2, r + 0.45, r, 'k');
      P.ell(x, 14.2, r, r - 0.3, 'e');
      if (!o.blink) { P.fine(x, 14.2, 'k'); P.fine(x - 0.5, 13.8, 'hl'); }
      else P.recolor(['e'], 'b~', (xx, yy) => Math.abs(xx - x) < r + 0.5 && Math.abs(yy - 14.2) < r);
    }
  }


  // ============================================================
  // v3.53.7: el Serafín: sin cuerpo. Un núcleo lleno de ojos (uno grande al
  // centro) envuelto por seis alas oscuras con ojos: dos arriba abiertas,
  // dos a los costados y dos que bajan y se cierran abajo. Los ojos arden.
  // ============================================================

  function planSeraph(P, o) {
    const fl = o.breath ? 0.8 : 0;
    const eye = (x, y, r) => {
      P.ell(x, y, r + 0.75, r * 0.7 + 0.45, 'ld'); // párpado
      P.ell(x, y, r + 0.3, r * 0.7, 'hl');
      P.ell(x, y, r * 0.55, r * 0.55, 'e');
      if (!o.blink) P.fine(x, y, 'k'); else P.recolor(['hl', 'e'], 'ld', (xx, yy) => inE(xx, yy, x, y, r + 0.45, r * 0.8));
    };
    const strand = (pts, r0, k) => P.line(pts, r0, 0.2, k);
    for (const d of [-1, 1]) {
      const X = (x) => 16 + d * x;
      // alas de abajo: bajan y se cierran en punta
      [[0, 'wg'], [1.2, 'w2'], [2.4, 'wg']].forEach(([o2, k]) => strand(bez([X(3.4 + o2), 16], [X(7.4 + o2), 20.6], [X(5 + o2 * 0.6), 26.4], [X(0.8 + o2 * 0.3), 30], 14), 1.5, k));
      // alas de los costados: casi horizontales
      [[-1.2, 'wg'], [0.4, 'w2'], [2, 'wg'], [3.4, 'w2']].forEach(([dy, k]) => strand(bez([X(4), 13 + dy * 0.4], [X(8), 11.4 + dy], [X(12), 10.6 + dy * 1.1 - fl * 0.5], [X(15.6), 9.4 + dy * 1.3 - fl * 0.6], 12), 1.4, k));
      // alas de arriba: suben abiertas
      [[-1, 'wg'], [0.6, 'w2'], [2.2, 'wg']].forEach(([dx, k]) => strand(bez([X(3), 10.4], [X(5.4 + dx * 0.4), 6], [X(8.6 + dx), 2.6 - fl], [X(11.4 + dx * 1.2), 0.4 - fl], 12), 1.5, k));
      // ojos sobre las alas
      eye(X(6.2), 6.6 - fl * 0.5, 0.7); eye(X(8.4), 3.6 - fl, 0.6);
      eye(X(8.4), 12, 0.7); eye(X(11.6), 11, 0.6);
      eye(X(6.2), 21, 0.7); eye(X(4.6), 25, 0.6);
    }
    // el núcleo: una franja de ojos en fila (el grande al medio) y manchas rojas abajo
    P.ell(16, 13.6, 6.2, 4.6, 'b');
    P.recolor(['b', 'wg', 'w2'], 'rd', (x, y) => y > 15.4 && y < 24 && Math.abs(x - 16) < 7 && ((Math.floor(x * 2) * 5 + Math.floor(y * 2) * 3) % 7 === 0));
    for (const [dx, r] of [[3.6, 1.0], [6.4, 0.85], [8.8, 0.7], [10.8, 0.6]]) { eye(16 - dx, 13.2 + dx * 0.08, r); eye(16 + dx, 13.2 + dx * 0.08, r); }
    eye(16, 13.2, 2.0);
  }

  // ============================================================
  // v3.53.6: el Devorador de almas: un ojo con una boca enorme abajo que
  // se traga almas (fantasmitas celestes que entran girando).
  // ============================================================

  function planSoulEater(P, o) {
    const b = o.breath ? 0.5 : 0;
    // tentáculos que cuelgan
    for (const [x0, x1, c] of [[9, 6, -1], [12, 10.5, -0.5], [16, 16, 0], [20, 21.5, 0.5], [23, 26, 1]]) {
      P.line(bez([x0, 20], [x0 + c * 2, 24], [x1 - c * 2 + b * c, 26], [x1 + b * c * 2, 28.6], 10), 1.3, 0.3, 'b~');
    }
    P.ell(16, 13.4, 10.2 + b, 9.6 + b, 'b');
    P.recolor(['b'], 'c', (x, y) => y < 9 && ((Math.floor(x * 1.3) + Math.floor(y)) % 5 === 0));
    // la boca: redonda, con dientes alrededor
    P.ell(16, 17, 5.8, 4.6, 'h');
    P.ell(16, 17.2, 4.8, 3.6, 'k');
    for (let i = 0; i < 12; i++) {
      const an = (i / 12) * Math.PI * 2;
      const x = 16 + Math.cos(an) * 4.7, y = 17.2 + Math.sin(an) * 3.6;
      P.line([[x, y], [16 + Math.cos(an) * 3.6, 17.2 + Math.sin(an) * 2.6]], 0.45, 0.15, 't');
    }
    // el ojo grande arriba
    P.ell(16, 7.6, 4.2, 2.8, 'hl');
    P.ell(16, 7.6, 2.4, 2.4, 'e');
    if (!o.blink) P.rect(15.6, 5.6, 0.8, 4, 'k'); else P.recolor(['hl', 'e'], 'b~', (x, y) => inE(x, y, 16, 7.6, 4.4, 3));
    P.line(bez([11.2, 6], [13, 3.8], [19, 3.8], [20.8, 6], 10), 0.5, 0.4, 'b~');
    // almas que entran a la boca
    const soul = (x, y, dir, tl) => {
      P.line(bez([x, y], [x + dir * 2, y - 1.4], [x + dir * 3.4, y + 1], [x + dir * tl, y - 0.6], 10), 0.9, 0.15, 'g');
      P.ell(x, y, 1.3, 1.5, 'g');
      P.fine(x - 0.5, y - 0.3, 'k'); P.fine(x + 0.5, y - 0.3, 'k'); P.fine(x, y + 0.5, 'k');
    };
    soul(4.2, 12.4 - b, -1, 4); soul(27.6, 14.6 + b, 1, 4); soul(6.4, 24.2, -1, 4.5);
    for (const [x, y] of [[7.2, 13.8], [9.6, 15.4], [24.8, 15.6], [22.6, 16.6], [8.8, 21.8], [11, 19.8]]) P.fine(x, y, 'g');
  }

  // ============================================================
  // v3.53.6: el Horror del vacío: no tiene forma fija. Una masa oscura
  // con estrellas adentro, muchos ojos de distintos tamaños y tentáculos.
  // ============================================================

  function planVoidHorror(P, o) {
    const b = o.breath ? 0.6 : 0;
    for (const [x0, y0, x1, y1, c] of [[8, 18, 2, 27.5, -1], [12, 21, 9, 29.2, 0.6], [17, 22, 18.6, 29.4, -0.6], [22, 20, 27, 28.6, 1], [24, 14, 30.4, 18, 1.2], [8, 12, 1.2, 9, -1.2]]) {
      P.line(bez([x0, y0], [(x0 + x1) / 2 + c * 3, (y0 + y1) / 2 - c], [x1 - c * 2 + b, y1 - 2], [x1 + b * c, y1], 12), 1.3, 0.25, 'b~');
    }
    // la masa: varias bolas que se mueven
    for (const [x, y, rx, ry] of [[15, 14, 8.4, 7.6], [10, 9.6, 5, 4.6], [21.4, 10, 5.4, 5.2], [11.6, 19, 5.2, 4], [20.4, 19.2, 5.8, 4.2], [16, 5.4, 4, 3.4]]) P.ell(x + (x > 16 ? b : -b), y, rx, ry, 'b');
    // borde violeta y estrellas adentro
    P.recolor(['b'], 'c', (x, y) => ((Math.floor(x * 2) * 7 + Math.floor(y * 2) * 13) % 23 === 0));
    for (const [x, y] of [[9, 13], [13.2, 6.6], [19.4, 15.4], [23.6, 8.4], [12.4, 21.4], [18, 4.2], [7.6, 9], [22.8, 20.6], [15.4, 18.2]]) P.fine(x, y, 'g');
    // ojos de muchos tamaños
    const eye = (x, y, r) => {
      P.ell(x, y, r + 0.35, r * 0.75, 'hl');
      P.ell(x, y, r * 0.55, r * 0.55, 'e');
      if (!o.blink) P.fine(x, y, 'k'); else P.recolor(['hl', 'e'], 'b~', (xx, yy) => inE(xx, yy, x, y, r + 0.5, r * 0.8));
    };
    eye(15.4, 12.4, 2.6); eye(9.4, 8.6, 1.4); eye(21.6, 9.2, 1.7); eye(19.8, 18.4, 1.2); eye(11.2, 18, 1.0); eye(16.4, 5, 0.9); eye(24.4, 13.4, 0.8); eye(6.6, 14, 0.8);
  }


  // ============================================================
  // v3.53.13: el Leviatán: sale del agua con un cuello largo de serpiente,
  // costillas marcadas, aletas con púas en la nuca, cabeza alargada con la
  // boca abierta de colmillos finos, zarcillos colgando, muchos ojos rojos y
  // tentáculos gruesos enroscados alrededor.
  // ============================================================

  function planLeviathan(P, o) {
    const sw = o.breath ? 0.7 : 0;
    // tentáculos gruesos atrás, enroscados, con ventosas
    const tent = (pts, r0) => {
      P.line(pts, r0, 0.5, 'b~', r0 * 0.8);
      pts.forEach((q, i) => { if (i % 3 === 1 && i < pts.length - 3) P.fine(q[0] - 0.5, q[1] + 0.4, 'c'); });
    };
    tent(bez([21, 30], [30, 27], [31.5, 15], [27, 7 - sw], 18), 2.4);
    tent(bez([27, 7 - sw], [24, 3.6], [21.6, 7], [24.2, 9.4], 10), 0.8);
    tent(bez([12, 30], [2, 28.4], [0.4, 18], [4.6, 13 + sw], 18), 2.2);
    tent(bez([4.6, 13 + sw], [7.4, 10.4], [9.4, 14], [7, 15.6], 10), 0.7);
    // aletas con púas en la nuca (membrana entre púas)
    for (const [x, y] of [[17.6, 8.6], [19.6, 12.2], [21, 16.2], [21.6, 20.4]]) {
      P.poly([[x - 1.6, y - 0.6], [x + 3.6, y - 2.4 + sw * 0.3], [x + 2.6, y + 0.4], [x + 3.4, y + 1.6], [x - 1, y + 2]], 'a');
      P.line([[x - 1, y], [x + 3.6, y - 2.4 + sw * 0.3]], 0.3, 0.15, 'a~');
    }
    // el cuello grueso en S
    const neck = bez([18.4, 31.5], [21.4, 22], [17.2, 13.4], [13.6, 8.6], 20);
    P.line(neck, 5.2, 3.4, 'b', 4.2);
    // costillas al frente
    P.line(bez([14.2, 30], [17, 22], [13.8, 15], [10.8, 11.6], 20), 2.0, 1.0, 'c', 1.6);
    P.recolor(['c'], 'h', (x, y) => Math.floor(y * 1.1) % 2 === 0);
    // cabeza grande de perfil, la boca abierta
    P.poly([[16.8, 9.4], [14.6, 4.2], [10, 1.4], [4.4, 1.2], [0.6, 3.2], [3.6, 5.2], [9, 5.8], [13.6, 9.8]], 'b'); // arriba
    P.poly([[14.4, 10.8], [9.6, 8.8], [4.4, 9.4], [1.6, 11.4], [5.6, 12.4], [11, 13.2], [14, 13]], 'b'); // mandíbula
    P.poly([[13.6, 9.6], [9, 5.8], [3.6, 5.2], [1.8, 6], [3, 8], [4.4, 9.4], [9.6, 8.8], [14.2, 10.6]], 'k'); // boca
    for (let i = 0; i < 7; i++) {
      P.line([[2.8 + i * 1.5, 5.4 + i * 0.12], [3.1 + i * 1.5, 7 + i * 0.1]], 0.3, 0.1, 't');
      P.line([[3.6 + i * 1.4, 9.4 - i * 0.05], [3.9 + i * 1.4, 7.9 - i * 0.05]], 0.3, 0.1, 't');
    }
    // zarcillos que cuelgan de la mandíbula
    for (const [x, l] of [[3, 4.6], [5, 6], [7.2, 6.8], [9.4, 6], [11.6, 4.8]]) {
      const y = 12 + (x - 3) * 0.1;
      P.line([[x, y], [x - 0.5 + sw * 0.4, y + l * 0.5], [x + 0.2, y + l]], 0.35, 0.12, 'b~');
    }
    // ojos rojos en fila sobre la cabeza, con su hueco oscuro
    for (const [x, y, r] of [[5.4, 2.6, 0.75], [7.6, 2.4, 1.0], [9.8, 2.6, 0.85], [12, 3.6, 0.75], [13.8, 5.2, 0.6], [8.6, 4.2, 0.5], [11, 5, 0.45]]) {
      P.ell(x, y, r + 0.35, r + 0.3, 'h');
      if (!o.blink || r < 0.7) P.ell(x, y, r, r, 'e');
    }
  }

  // ============================================================
  // v3.54.4: Brasanegra, igual de pose que Nemora (de perfil, echado sobre
  // las patas de adelante y con el cuello alto) pero de lava: cuerpo de
  // basalto con grietas encendidas, alas de cuero rojo oscuro con el borde
  // en brasa, púas de roca por el lomo y la nuca, cuernos gruesos que se
  // tuercen, ojo de fuego, la boca abierta con lava adentro y chispas.
  // ============================================================

  function planMagmaDragon(P, o) {
    const GY = 29.5;
    const fl = o.breath ? 1 : 0; // aletea
    // ---- ala de atrás ----
    const farW = [[19, 15], [22, 7 - fl], [26.4, 3.2 - fl], [30.6, 4.4 - fl], [29.4, 8.4], [31, 11.6], [27.6, 13], [25.4, 16.6]];
    P.poly(farW, 'w2');
    for (const [tx, ty] of [[30.4, 4.8 - fl], [30.6, 11.6]]) P.line([[22.2, 7.6 - fl], [tx, ty]], 0.3, 0.2, 'wb~');
    P.line([[19, 15], [22, 7 - fl], [26.4, 3.2 - fl], [30.6, 4.4 - fl]], 0.55, 0.35, 'wb~');
    P.line([[30.6, 4.4 - fl], [29.4, 8.4], [31, 11.6], [27.6, 13]], 0.3, 0.3, 'f~');
    // ---- ala de adelante ----
    const nearW = [[15.6, 17], [16.8, 9.6 - fl], [19.4, 4.2 - fl], [23.4, 1.8 - fl], [26.6, 2.6 - fl], [25.2, 6.6], [27, 9.6], [24.4, 11.6], [24.8, 15], [21.8, 17.6], [18.4, 18.4]];
    P.poly(nearW, 'wg');
    // ---- cola: gruesa, con púas, termina en una punta de roca ----
    const tail = bez([24.6, 23.4], [30.6, 26.6], [32, 21], [29.4, 17.6], 16);
    P.line(tail, 2.5, 0.8, 'b');
    for (let i = 3; i < tail.length - 2; i += 3) { const [x, y] = tail[i]; P.poly([[x - 0.7, y - 1.6], [x + 0.6, y - 3.2 + (i > 9 ? 0.6 : 0)], [x + 0.9, y - 1.4]], 'a~'); }
    const tt = tail[tail.length - 1];
    P.poly([[tt[0] - 1.4, tt[1] + 0.4], [tt[0] + 1.8, tt[1] + 0.6], [tt[0] + 0.6, tt[1] - 2.4], [tt[0] + 0.4, tt[1] - 5]], 'a');
    // pata de atrás del otro lado
    P.line([[22.4, 23], [23.4, 26], [22.2, GY - 1]], 1.6, 1.2, 'b~');
    // ---- cuerpo ----
    P.ell(19.2, 22.4, 7.2, 4.6, 'b');
    P.recolor(['b'], 'c', (x, y) => inE(x, y, 18, 26.2, 6.4, 2.3));
    for (let s = 13.4; s < 24; s += 1.7) P.recolor(['c'], 'c~', (x) => Math.abs(x - s) < 0.3);
    P.recolor(['c'], 'f~', (x, y) => y < 24.6 && ((Math.floor(x * 2) + Math.floor(y * 2)) % 9 === 0));
    // ---- cuello ----
    const neck = bez([15.4, 21], [12.4, 19.6], [11.4, 16.4], [8.8, 13.2], 14);
    P.line(neck, 3, 2.2, 'b');
    P.recolor(['b'], 'c', (x, y) => y > 13.6 && y < 22.6 && x < 15.6 && !inE(x, y, 19.2, 22.4, 7.2, 4.6) && (x - 8.2) < (y - 13.6) * 0.78);
    for (let y = 15; y < 22; y += 1.3) P.recolor(['c'], 'c~', (x, yy) => Math.abs(yy - y) < 0.22);
    // ---- púas de roca por la nuca ----
    for (const [x, y, h] of [[10.6, 13.2, 2.8], [12.4, 15.2, 2.6], [14.2, 17.2, 2.2]]) {
      P.poly([[x - 0.2, y + 1.2], [x + 2.6, y - h], [x + 2.2, y + 0.8]], 'a');
    }
    // ---- muslo de atrás y patas ----
    P.ell(23.2, 23.8, 3.4, 3.2, 'b');
    P.line([[24, 25.6], [25.2, 27.4], [23.8, GY - 0.8]], 1.6, 1.3, 'b');
    P.ell(23, GY - 0.7, 2.2, 0.85, 'b');
    for (const dx of [-1.8, -0.9, 0]) P.fine(23 + dx - 0.4, GY - 0.3, 't');
    P.line([[14.2, 23.4], [13.6, 26.4], [13.2, GY - 1]], 1.9, 1.5, 'b');
    P.ell(12.4, GY - 0.8, 2.3, 0.9, 'b');
    for (const dx of [-2, -1.1, -0.2]) P.fine(12.4 + dx, GY - 0.3, 't');
    // ---- púas de roca por el lomo ----
    for (const [x, y, r] of [[17.6, 17.8, 1.1], [20.4, 17.6, 1.2], [23.2, 18.2, 1.1], [25.6, 19.6, 1], [27.2, 21.4, 0.8]]) {
      P.poly([[x - r, y + 0.8], [x + r * 0.3, y - r * 1.9], [x + r, y + 0.7]], 'a');
    }
    // ---- grietas de lava en el cuerpo (ramas que salen del pecho) ----
    const vein = (pts, r) => { P.line(pts, r, 0.15, 'f'); P.line(pts, r * 0.4, 0.08, 'g'); };
    vein([[15.2, 21.4], [17.4, 20.6], [19.6, 21.4], [21.4, 20.2], [23.4, 21]], 0.5);
    vein([[19.6, 21.4], [20.2, 23.4]], 0.32);
    vein([[23.4, 21], [24.6, 23.2], [26, 23.4]], 0.32);
    vein([[22.2, 24], [23.6, 26.4]], 0.28);
    vein([[11.6, 17.2], [12.6, 18.6], [12.2, 20]], 0.3);
    vein([[14.4, 24.4], [13.8, 26.6]], 0.26);
    // ---- lo que queda detrás del ala se ve oscuro a través ----
    P.recolor(['b', 'b~', 'c', 'c~'], 'wsee', (x, y) => inPoly(x, y, nearW));
    P.recolor(['a', 'a~'], 'wsf', (x, y) => inPoly(x, y, nearW));
    // varillas y borde del ala, borde de abajo en brasa
    for (const [tx, ty] of [[26.4, 2.8 - fl], [26.8, 9.6], [24.6, 14.8]]) P.line([[17.2, 9.6 - fl], [tx, ty]], 0.4, 0.22, 'wb');
    P.line([[26.6, 2.6 - fl], [25.2, 6.6], [27, 9.6], [24.4, 11.6], [24.8, 15], [21.8, 17.6]], 0.35, 0.35, 'f');
    P.line([[15.6, 17], [16.8, 9.6 - fl], [19.4, 4.2 - fl], [23.4, 1.8 - fl]], 0.8, 0.5, 'b');
    P.line([[23.4, 1.8 - fl], [24.8, 0.6 - fl]], 0.35, 0.12, 'a');
    // ---- cabeza (de perfil, más pesada, la boca abierta) ----
    const hx = 7.4, hy = 11.8;
    P.ell(hx + 0.4, hy, 3.3, 2.6, 'b');
    P.poly([[hx - 0.6, hy - 2.1], [hx - 5.6, hy - 0.8], [hx - 6, hy + 0.6], [hx - 1, hy + 1], [hx + 0.8, hy + 1.6]], 'b'); // arriba
    P.poly([[hx + 0.8, hy + 1.4], [hx - 1, hy + 1.4], [hx - 4.8, hy + 2.6], [hx - 4.4, hy + 3.4], [hx + 1.2, hy + 2.8]], 'b'); // mandíbula
    P.poly([[hx - 0.8, hy + 1], [hx - 5.6, hy + 0.7], [hx - 4.8, hy + 2.5], [hx - 1, hy + 1.5]], 'k'); // boca
    P.line([[hx - 4.6, hy + 1.3], [hx - 1.4, hy + 1.3]], 0.3, 0.3, 'f');
    P.fine(hx - 2.6, hy + 1.3, 'g');
    for (const x of [hx - 4.8, hx - 3.4, hx - 2]) { P.fine(x, hy + 0.9, 't'); P.fine(x + 0.6, hy + 2.2, 't'); }
    P.recolor(['b'], 'c', (x, y) => y > hy + 2.5 && x < hx + 1.4 && x > hx - 4.6);
    // púa en la quijada
    P.poly([[hx + 1.2, hy + 1.4], [hx + 4.6, hy + 2.6], [hx + 1.2, hy + 3.2]], 'a');
    // cuernos gruesos: uno grande que va atrás y se curva hacia arriba, otro chico
    const horn = bez([hx + 1.2, hy - 1.8], [hx + 5, hy - 2.6], [hx + 7.4, hy - 3.6], [hx + 7.2, hy - 7.6], 12);
    P.line(horn, 1.2, 0.2, 'a');
    for (let i = 2; i < horn.length - 2; i += 2) P.fine(horn[i][0], horn[i][1] + 0.5, 'a~');
    const horn2 = bez([hx + 0.2, hy - 2], [hx + 1.6, hy - 4.4], [hx + 3, hy - 5.2], [hx + 3.6, hy - 6.8], 10);
    P.line(horn2, 0.8, 0.15, 'a~');
    // cuernitos en la nariz y la ceja
    P.poly([[hx - 4.4, hy - 0.9], [hx - 4, hy - 2.6], [hx - 3.3, hy - 1.2]], 'a');
    P.poly([[hx - 1.6, hy - 1.8], [hx - 0.6, hy - 3.6], [hx - 0.1, hy - 1.8]], 'a');
    // ojo de fuego, enojado (ceja baja)
    P.poly([[hx - 2, hy - 0.9], [hx + 0.2, hy - 1.3], [hx - 0.2, hy - 0.1], [hx - 1.6, hy - 0.2]], o.blink ? 'b~' : 'e');
    if (!o.blink) P.fine(hx - 0.7, hy - 0.7, 'g');
    P.line([[hx - 2.4, hy - 1.3], [hx + 0.6, hy - 1.9]], 0.3, 0.3, 'b~');
    P.fine(hx - 5.2, hy - 0.4, 'k');
    // humito y chispas
    for (const [x, y] of [[2.4, 16.6 - fl], [4.6, 20.4], [1.8, 23.8 - fl], [9.6, 5.2 - fl], [3.4, 9.2 + fl]]) P.fine(x, y, y < 12 ? 'g' : 'f');
  }

  // ============================================================
  // v3.58.0: criaturas que parecían fantasmas, con dibujo propio
  // ============================================================

  /** Unos y ceros que flotan (código), en píxeles finos. */
  function codeBit(P, x, y, one, k) {
    if (one) { for (let i = 0; i < 4; i++) P.fine(x + 0.5, y + i * 0.5, k); P.fine(x, y + 0.5, k); P.fine(x, y + 1.5, k); P.fine(x + 1, y + 1.5, k); return; }
    for (const [dx, dy] of [[0, 0], [0.5, 0], [1, 0], [0, 0.5], [1, 0.5], [0, 1], [1, 1], [0, 1.5], [0.5, 1.5], [1, 1.5]]) P.fine(x + dx, y + dy, k);
  }

  /** Titán celeste: un gigante de mármol que sostiene un pedazo de cielo con los brazos. */
  function planSkyTitan(P, o) {
    const GY = 29.5, u = o.breath ? 0.5 : 0;
    // el cielo que sostiene (con estrellas) y las nubes de abajo
    P.ell(16, 4.4 - u, 15, 3.8, 'sky');
    P.recolor(['sky'], 'sky~', (x, y) => y > 5.4 - u);
    for (const [x, rx] of [[3.5, 2.6], [8.5, 3.2], [16, 3.6], [23.5, 3.2], [28.5, 2.6]]) P.ell(x, 7.6 - u, rx, 1.5, 'c');
    for (const [x, y] of [[5.5, 3.6], [10.5, 2.2], [14.5, 4.4], [19.5, 2.4], [25, 3.8], [8, 5.2], [22, 5.4], [17.5, 2.8], [28, 4.6]]) P.fine(x, y - u, 'hl');
    P.put(12.5, 2.6 - u, 'g'); P.put(23, 2.4 - u, 'g');
    // piernas (abiertas, firmes en el piso)
    for (const d of [-1, 1]) {
      P.line([[16 + d * 2.8, 20], [16 + d * 4.4, 24.6], [16 + d * 4.8, GY - 1.8]], 2.4, 1.9, 'b');
      P.rect(16 + d * 4.8 - 2.6, GY - 2, 5.2, 2, 'b~');
      P.rect(16 + d * 4.6 - 1.8, 24, 3.6, 1, 'a');
    }
    // brazos levantados hasta el cielo
    for (const d of [-1, 1]) {
      P.line([[16 + d * 5.6, 12.6], [16 + d * 8.6, 11], [16 + d * 9.8, 8.2 - u]], 2, 1.6, 'b');
      P.ell(16 + d * 9.8, 7.6 - u, 2, 1.5, 'b');
      P.rect(16 + d * 8.8 - 1.7, 9.6, 3.4, 1.2, 'a');
    }
    // torso
    P.poly([[9.2, 11.4], [22.8, 11.4], [21.4, 16.5], [19.8, 20.8], [12.2, 20.8], [10.6, 16.5]], 'b');
    P.ell(13.3, 13.9, 2.6, 1.9, 'c'); P.ell(18.7, 13.9, 2.6, 1.9, 'c');
    P.line([[16, 12.6], [16, 19.6]], 0.3, 0.3, 'b~');
    for (const y of [16.9, 18.7]) { P.line([[13.4, y], [15.3, y]], 0.3, 0.3, 'b~'); P.line([[16.7, y], [18.6, y]], 0.3, 0.3, 'b~'); }
    // cinturón dorado y faldón
    P.poly([[12.2, 20.8], [19.8, 20.8], [20.8, 25], [11.2, 25]], 'cl');
    P.recolor(['cl'], 'cl~', (x) => Math.floor(x) % 3 === 0);
    P.rect(11.8, 19.8, 8.4, 1.5, 'a');
    P.put(15.5, 19.9, 'g');
    // cabeza chica entre los hombros, barba de nube
    P.ell(16, 10.4, 2.8, 2.7, 'b');
    P.ell(16, 12.6, 2.9, 1.9, 'c');
    P.ell(14.2, 12.9, 1.2, 1.4, 'c'); P.ell(17.8, 12.9, 1.2, 1.4, 'c');
    P.rect(14.4, 9.8, 1.2, 0.8, 'e'); P.rect(16.6, 9.8, 1.2, 0.8, 'e');
    P.rect(13.6, 8.6, 4.8, 0.6, 'a');
    // vetas del mármol
    P.recolor(['b'], 'b~', (x, y) => ((Math.floor(x * 2) * 3 + Math.floor(y * 2) * 5) % 23 === 0));
  }

  /** Virus de la IA: un virus de máquina (cápsula de seis lados con pantalla, cola y patitas) entre unos y ceros. */
  function planVirus(P, o) {
    const u = o.breath ? 0.6 : 0, cy = 9.4 - u;
    const hex = (r, dy = 0) => Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 6 + i * Math.PI / 3; return [16 + Math.cos(a) * r, cy + dy + Math.sin(a) * r]; });
    // patitas (tres por lado, dobladas)
    for (const d of [-1, 1]) {
      for (const [kx, fx, w] of [[6.5, 8.5, 0.55], [4.8, 6, 0.5], [3, 3.4, 0.45]]) {
        P.line([[16 + d * 2.6, 23.4 - u], [16 + d * kx, 21.2 - u], [16 + d * fx, 29]], w, w * 0.8, d < 0 ? 'b' : 'b~');
      }
    }
    // cola (vaina con anillos) y plato de abajo
    P.rect(14.4, 16.4 - u, 3.2, 6.6, 'b~');
    for (let y = 17 - u; y < 22.6 - u; y += 1.4) P.rect(14.4, y, 3.2, 0.6, 'c');
    P.poly([[11.6, 22.6 - u], [20.4, 22.6 - u], [19.4, 24.2 - u], [12.6, 24.2 - u]], 'b');
    P.rect(13.6, 15.4 - u, 4.8, 1.3, 'a');
    // cápsula de seis lados con pantalla negra
    P.poly(hex(7.2), 'b');
    for (const [x, y] of hex(7.2)) P.line([[16, cy], [x, y]], 0.3, 0.3, 'c');
    P.recolor(['b'], 'c', (x, y) => y < cy - 3.8 && x < 17);
    P.poly(hex(5), 'k');
    // ojos cuadrados y boca de dientes de sierra
    if (o.blink) { P.rect(12.8, cy - 0.6, 2.4, 0.6, 'g'); P.rect(16.8, cy - 0.6, 2.4, 0.6, 'g'); }
    else { P.rect(12.8, cy - 2, 2.4, 2.2, 'e'); P.rect(16.8, cy - 2, 2.4, 2.2, 'e'); P.rect(13.8, cy - 1.2, 1, 1, 'k'); P.rect(17.8, cy - 1.2, 1, 1, 'k'); }
    P.line([[12.6, cy + 2.4], [13.6, cy + 1.6], [14.6, cy + 2.4], [15.6, cy + 1.6], [16.6, cy + 2.4], [17.6, cy + 1.6], [18.6, cy + 2.4], [19.4, cy + 1.8]], 0.3, 0.3, 'g');
    // líneas de pantalla
    P.recolor(['k'], 'k~', (x, y) => Math.floor(y * 2) % 3 === 0);
    // pedacitos cortados (falla de imagen) y unos y ceros
    for (const [x, y, w] of [[23.6, 6.2, 3], [3.2, 12, 2.6], [24.2, 13.4, 2], [5.6, 4.4, 2.2]]) P.rect(x, y - u, w, 0.5, 'g');
    for (const [x, y, one] of [[2.4, 6.8, 1], [27.6, 8.8, 0], [3.4, 16.6, 0], [26.8, 17.4, 1], [6.6, 1.2, 0], [24.6, 1.6, 1], [28.4, 24.2, 0], [1.8, 23.4, 1]]) codeBit(P, x, y, one, 'g');
  }

  /** Pesadilla: un caballo de humo que galopa (patas y cola se deshacen en humo). */
  function planNightmare(P, o) {
    const u = o.breath ? 0.6 : 0;
    // cola de humo
    P.line(bez([24.5, 14.5], [28.5, 11.5], [30, 17], [31, 21 - u], 12), 1.9, 0.4, 'c');
    P.line(bez([24.5, 16], [27.5, 17], [27.5, 22], [29.5, 25.5 - u], 10), 1.2, 0.3, 'c~');
    // patas de lejos
    P.line([[21.5, 19], [24.5, 22.5], [23.6, 26.8]], 1.3, 0.8, 'b~');
    P.line([[12, 18.5], [8.6, 20.4], [9.6, 23.6]], 1.2, 0.8, 'b~');
    // cuerpo y cuello
    P.ell(18, 16.2, 7.6, 4.4, 'b');
    P.line([[12.4, 15.6], [10.6, 11.6], [9.4, 8.8]], 2.9, 2, 'b');
    // cabeza (mira a la izquierda, hocico abajo)
    P.poly([[11, 7.6], [8.4, 5.6], [5.4, 7.8], [2.6, 11.2], [2.6, 13], [4.6, 13.4], [7.4, 11.4], [10.4, 10.6]], 'b');
    P.poly([[8.4, 6.4], [9, 2.8], [10.4, 6.2]], 'b');
    P.recolor(['b'], 'c', (x, y) => inE(x, y, 6, 8.6, 2.8, 1.6));
    // patas de cerca
    P.line([[13.6, 18.8], [12.4, 23.4], [12.6, 27.2]], 1.4, 0.9, 'b');
    P.line([[22.6, 19.2], [25.4, 23.2], [23.8, 27.2]], 1.5, 0.9, 'b');
    // panza oscura y costillas de luz
    P.recolor(['b'], 'b~', (x, y) => y > 18.4 && x > 11.5);
    for (let i = 0; i < 3; i++) P.line(bez([16.4 + i * 2.2, 13.4], [15.2 + i * 2.2, 15.6], [15.4 + i * 2.2, 17.6], [16.8 + i * 2.2, 19], 8), 0.3, 0.3, 't');
    // las patas se deshacen en humo
    P.recolor(['b', 'b~'], 'c', (x, y) => y > 24.6);
    P.recolor(['c'], null, (x, y) => y > 25.8 && (Math.floor(x * 2) + Math.floor(y * 2)) % 2 === 0);
    for (const [x0, y0, d] of [[12.6, 26.6, -1], [23.8, 26.6, 1], [9.6, 23.2, -1], [23.6, 26.2, -1]]) P.line(bez([x0, y0], [x0 + d * 0.4, y0 + 1.6], [x0 + d * 2.6, y0 + 2.2], [x0 + d * 3.2, y0 + 0.6], 8), 0.5, 0.15, 'c~');
    // crin de humo que se levanta
    for (let i = 0; i < 6; i++) {
      const t = i / 5, bx = 10.6 + t * 3.4, by = 5.8 + t * 8;
      P.line([[bx, by], [bx + 2.4, by - 2.6 - (i % 2) * 0.8 + u], [bx + 4, by - 3.2 + u]], 1, 0.25, 'c');
    }
    // ojo encendido, ollar y humito de la nariz
    if (o.blink) P.rect(6.6, 8.6, 1.6, 0.5, 'k');
    else { P.rect(6.6, 8.2, 1.6, 1, 'e'); P.fine(6.8, 8.4, 'hl'); }
    P.fine(3.4, 12, 'k');
    for (const [x, y] of [[1.4, 13.6], [0.8, 14.8], [1.8, 15.6]]) P.fine(x, y - u, 'c');
  }

  /** Sombra viviente: una sombra larga que sale de un charco oscuro y estira las manos hacia tus pies. */
  // v3.106: unicornio con cuerpo de caballo (sobre la base de la pesadilla):
  // cuello arqueado, cabeza chica de hocico redondo, patas finas con cascos,
  // crin y cola de mechones, cuerno largo en espiral.
  function planUnicorn(P, o) {
    const u = o.breath ? 0.5 : 0;
    // cola: sale hacia atrás en curva y cae en mechones
    P.line(bez([24.6, 14.2], [28.4, 12.6], [30.2, 16.6], [30.6, 22.4 - u], 12), 1.9, 0.5, 'h');
    P.line(bez([24.8, 15.2], [27.2, 16.6], [27.6, 21], [28.6, 24.6 - u], 10), 1.3, 0.3, 'h~');
    P.line(bez([25.6, 14], [29.2, 14.4], [31, 19], [31.2, 21.6 - u], 8), 0.8, 0.25, 'h');
    // patas de lejos
    P.line([[21.4, 19], [23.6, 22.6], [23.2, 26.6], [23.4, 28.2]], 1.25, 0.65, 'b~');
    P.line([[12.6, 18.8], [12.4, 23], [12.6, 26.8], [12.4, 28.2]], 1.15, 0.65, 'b~');
    P.rect(22.6, 28.1, 1.7, 1.1, 'a~'); P.rect(11.6, 28.1, 1.7, 1.1, 'a~');
    // cuerpo, pecho, grupa y cuello arqueado
    P.ell(18, 16.4, 7.2, 4, 'b');
    P.ell(12.6, 15.8, 3.4, 3.6, 'b');
    P.ell(22.8, 15.6, 3.6, 3.7, 'b');
    P.line(bez([12.6, 14.6], [12.2, 11.4], [10.6, 8.8], [8.6, 6.8], 10), 3, 2, 'b');
    // cabeza chica, hocico redondo (mira a la izquierda)
    P.ell(8, 7.2, 2.6, 2.3, 'b');
    P.line([[7.4, 8.2], [5.4, 10], [4, 11.2]], 2.2, 1.9, 'b');
    P.ell(4, 11.3, 1.6, 1.4, 'b');
    P.recolor(['b'], 'c', (x, y) => inE(x, y, 4.2, 11.4, 1.4, 1.1));
    P.poly([[8.6, 5.6], [9.4, 2.4], [10.2, 5.4]], 'b');
    // patas de cerca, finas, con rodilla, menudillo y casco
    P.line([[14, 18.6], [13.6, 22.2], [13.8, 23.4], [13.4, 26.8], [13.2, 28]], 1.45, 0.7, 'b');
    P.line([[23, 18.8], [25.2, 22.6], [24.6, 26.6], [24.8, 28]], 1.5, 0.7, 'b');
    P.rect(12.3, 28, 1.9, 1.2, 'a'); P.rect(23.8, 28, 1.9, 1.2, 'a');
    // panza con sombra suave
    P.recolor(['b'], 'b~', (x, y) => y > 18.6 && x > 12 && x < 24.5 && y < 20.6);
    // crin: mechones que caen por el costado del cuello
    for (let i = 0; i < 6; i++) {
      const t = i / 5, bx = 8.6 + t * 4.2, by = 5.4 + t * 8.2;
      P.line([[bx, by], [bx + 1.6, by + 1.4 + u * 0.5], [bx + 2, by + 3.6 + u]], 1.1, 0.3, i % 2 ? 'h~' : 'h');
    }
    P.line([[8.4, 5.2], [7.2, 6.6], [6.6, 8]], 0.9, 0.3, 'h'); // flequillo
    // cuerno en espiral
    P.line([[7.6, 5.4], [4.6, 0.6]], 0.95, 0.25, 'a');
    for (let i = 0; i < 4; i++) P.fine(7 - i * 0.75, 4.4 - i * 1.2, 'a~');
    // ojo grande con brillo, ollar y rubor
    if (o.blink) P.rect(6.4, 7.6, 1.6, 0.5, 'k');
    else { P.rect(6.4, 7, 1.6, 1.4, 'e'); P.fine(6.6, 7.2, 'hl'); P.fine(7.6, 8, 'hl'); }
    P.fine(3, 11, 'k');
    P.fine(5.6, 10.2, 'r');
  }

  function planShadow(P, o) {
    const u = o.breath ? 0.6 : 0;
    // el charco en el piso
    P.ell(18.5, 28.4, 11.5, 1.7, 'b');
    // brazo de atrás (colgando)
    P.line([[20.4, 13.6 + u], [24, 18.4], [25, 23]], 1, 0.4, 'b~');
    // cuerpo estirado e inclinado hacia adelante, con los bordes deshilachados
    P.poly([[18.4, 28.6], [25.2, 28.6], [23.8, 23], [23.2, 17.4], [21.8, 12.2 + u], [17.6, 10 + u], [13.6, 11 + u], [14.4, 15.4], [16.4, 20], [17.2, 24.6]], 'b');
    for (const [x, y] of [[23.4, 15.4], [24.2, 20], [24.6, 24.2]]) P.poly([[x - 0.8, y - 1], [x + 1.8, y + 0.2], [x - 0.4, y + 1.2]], 'b');
    // cabeza alargada
    P.ell(14.6, 7.8 + u, 3, 3.6, 'b');
    P.line([[16, 6 + u], [18.6, 4 + u], [20.4, 4.6 + u]], 0.8, 0.2, 'b');
    // brazo de adelante: largo, baja hasta el piso con dedos de garra
    P.line([[16, 12.4 + u], [11.6, 16.6], [7.4, 22.4], [5.4, 25.6]], 1.2, 0.6, 'b');
    for (const [dx, dy] of [[-2.8, 2.6], [-1.4, 3.2], [0, 3.2], [1, 2.4]]) P.line([[5.4, 25.6], [5.4 + dx * 0.6, 25.6 + dy * 0.5], [5.4 + dx, 25.6 + dy]], 0.4, 0.2, 'b');
    // borde de luz del lado de la luz
    P.recolor(['b'], 'c', (x, y) => y < 27 && y > 4 && !inE(x, y, 15.2, 8.2 + u, 2.4, 3) && !inPoly(x - 0.6, y, [[18.4, 28.6], [25.2, 28.6], [23.8, 23], [23.2, 17.4], [21.8, 12.2], [17.6, 10], [13.6, 11], [14.4, 15.4], [16.4, 20], [17.2, 24.6]]) && x < 19);
    // ojos encendidos y una sonrisa finita
    if (o.blink) { P.rect(12.8, 8.4 + u, 1.2, 0.4, 'e~'); P.rect(15.2, 8.4 + u, 1.2, 0.4, 'e~'); }
    else { P.rect(12.8, 7.8 + u, 1.2, 1, 'e'); P.rect(15.2, 7.8 + u, 1.2, 1, 'e'); }
    P.line([[12.8, 10.6 + u], [14.2, 11.2 + u], [16, 10.6 + u]], 0.25, 0.25, 'e~');
    // olas en el charco
    for (const x of [10, 14, 26.5]) P.line([[x, 28.4], [x + 2, 28.4]], 0.25, 0.25, 'c');
  }

  /** Eco del vacío: algo que el Devorador se comió, partido en dos mitades que se separan, con ecos alrededor. */
  function planEcho(P, o) {
    const u = o.breath ? 0.7 : 0;
    // ecos (anillos cortados) detrás
    for (const r of [12.6, 14.6]) {
      for (let a = -0.9; a <= 0.9; a += 0.06) {
        if (Math.floor(a * 8) % 3 === 0) continue;
        P.fine(16 + Math.cos(a + Math.PI) * r, 14 + Math.sin(a + Math.PI) * r * 0.9, 'c~');
        P.fine(16 + Math.cos(a) * r, 14 + Math.sin(a) * r * 0.9, 'c~');
      }
    }
    const crack = [[15.4, 2.6], [14, 6.4], [15.8, 9.6], [14.2, 13], [16, 16.4], [14.4, 19.6], [15.6, 23.2], [14.8, 26.6]];
    const half = (d, sx, sy) => {
      const edge = crack.map(([x, y]) => [x + (d > 0 ? 1.2 : 0) + sx, y + sy]);
      const outer = [[16, 2.4], [10.4, 3.8], [6.8, 8.4], [5.8, 14], [7, 19.6], [9.6, 23.6], [12.6, 27.4], [15, 28]]
        .map(([x, y]) => [d < 0 ? x + sx : 32 - x + sx, y + sy]);
      P.poly(outer.concat(edge.slice().reverse()), d < 0 ? 'b' : 'b~');
      // ojo grande en cada mitad
      const ex = (d < 0 ? 10.8 : 21.2) + sx, ey = 11 + sy;
      P.ell(ex, ey, 2.6, 2.2, 'k');
      if (o.blink) P.rect(ex - 2, ey, 4, 0.5, 'e~');
      else { P.ell(ex, ey, 1.8, 1.6, 'e'); P.ell(ex + d * 0.4, ey, 0.7, 1.2, 'k'); P.fine(ex - 1, ey - 0.8, 'hl'); }
      // media boca con dientes
      const my = 19.6 + sy;
      for (let i = 0; i < 3; i++) {
        const x = (d < 0 ? 9.6 + i * 1.6 : 19.2 + i * 1.6) + sx;
        P.poly([[x, my], [x + 1.4, my], [x + 0.7, my + 1.6]], 't');
      }
      // estrellitas del vacío adentro
      for (const [x, y] of [[9, 6.6], [12.4, 15.6], [8.4, 16.8], [11.6, 24.4], [13, 8]]) P.fine((d < 0 ? x : 32 - x) + sx, y + sy, 'hl');
    };
    half(-1, -1.6, -u);
    half(1, 1.6, u);
    // borde de luz arriba a la izquierda
    P.recolor(['b'], 'c', (x, y) => !inE(x, y, 11.6, 15.6, 6.6, 12.4) && y < 15 && x < 12);
    // pedazos sueltos y chispas en la grieta
    for (const [x, y, s] of [[16, 5.4, 0.8], [16.4, 12, 0.6], [15.6, 21.4, 0.7], [27.6, 4, 0.7], [3.4, 25.6, 0.6]]) P.poly([[x - s, y], [x, y - s * 1.3], [x + s, y + 0.2], [x, y + s]], 'c');
    for (const [x, y] of [[16, 8.4], [15.8, 15.4], [16.2, 18.6], [16, 25]]) P.fine(x, y, 'e');
  }

  /** Aparición: una figura alta con velo y pelo largo que le tapa la cara, manos de hueso y el vestido hecho jirones. */
  function planApparition(P, o) {
    const u = o.breath ? 0.6 : 0;
    // pelo largo de atrás
    P.poly([[12, 6 - u], [20, 6 - u], [22.4, 17], [20, 19], [12, 19], [9.6, 17]], 'h');
    // vestido largo que se abre abajo en jirones
    const hem = [];
    for (let i = 0; i <= 10; i++) hem.push([24.6 - i * 1.72, 25.4 + (i % 2 ? 3.4 : 0.6) + (i % 3 === 0 ? 0.8 : 0)]);
    P.poly([[12.4, 11.4 - u], [19.6, 11.4 - u], [21.6, 17], [24.6, 25]].concat(hem).concat([[7.4, 25], [10.4, 17]]), 'b');
    P.recolor(['b'], 'b~', (x, y) => y > 22 && Math.floor(x * 2) % 4 === 0);
    P.recolor(['b'], null, (x, y) => y > 26.4 && (Math.floor(x * 2) + Math.floor(y * 2)) % 2 === 0);
    for (const x of [12, 16, 20]) P.line([[x, 14], [x + (x - 16) * 0.3, 24]], 0.3, 0.3, 'b~');
    // mangas que cuelgan y manos de hueso que se estiran
    for (const d of [-1, 1]) {
      P.line([[16 + d * 3.4, 12.4 - u], [16 + d * 7, 15.6], [16 + d * 9.4, 18.4]], 1.7, 1.2, 'b');
      P.poly([[16 + d * 8.2, 17.6], [16 + d * 11.2, 19.4], [16 + d * 9.6, 21.6]], 'b~');
      const hx = 16 + d * 10.8, hy = 20.4;
      P.dot(hx, hy, 0.8, 'a');
      for (const [fx, fy] of [[1.6, 1.2], [1.2, 2.4], [0.2, 2.8]]) P.line([[hx, hy], [hx + d * fx, hy + fy]], 0.3, 0.2, 'a');
    }
    // cabeza con velo y el pelo que cae por delante
    P.ell(16, 7.4 - u, 3.4, 3.8, 'c');
    P.poly([[12.2, 5 - u], [16, 2.4 - u], [19.8, 5 - u], [21.4, 12 - u], [10.6, 12 - u]], 'c');
    P.recolor(['c'], 'c~', (x, y) => y > 9 - u && Math.floor(x * 2) % 3 === 0);
    P.poly([[13.2, 4.4 - u], [18.8, 4.4 - u], [19.4, 14 - u], [17.6, 12.6 - u], [16.4, 14.6 - u], [15, 12.4 - u], [13.6, 14.2 - u], [12.6, 9 - u]], 'h');
    // un solo ojo que se ve entre el pelo
    if (o.blink) P.rect(16.2, 8.2 - u, 1.2, 0.4, 'e~');
    else { P.rect(16.2, 7.6 - u, 1.2, 1.2, 'e'); P.fine(16.4, 7.8 - u, 'hl'); }
    P.fine(17, 10.4 - u, 'k');
    // niebla
    for (const [x, y] of [[5, 27.4], [27, 26.4], [9, 29], [23.4, 29]]) P.line([[x - 1.4, y], [x + 1.4, y]], 0.3, 0.3, 'c~');
  }

  /** Alma condenada: un alma encorvada, con grilletes, que arrastra una bola de hierro y llora brasas. */
  function planDamned(P, o) {
    const u = o.breath ? 0.5 : 0;
    // bola de hierro en el piso
    P.ell(25.6, 26.8, 3, 2.7, 'm');
    P.recolor(['m'], 'm~', (x, y) => y > 27.6 || x > 27.2);
    P.fine(24.4, 25.4, 'hl'); P.fine(24.9, 25.4, 'hl');
    // pierna de atrás
    P.line([[19.4, 19.6], [21, 24.4], [21.4, 28.4]], 1.6, 1.3, 'c~');
    P.rect(20, 28, 3, 1.4, 'c~');
    // torso encorvado con trapos
    P.poly([[10.2, 11.2 + u], [16, 9 + u], [21.6, 12], [22, 20.6], [15, 21.6], [11.6, 16.2]], 'b');
    for (let x = 15.4; x < 21.6; x += 1.4) P.poly([[x, 20.6], [x + 1.2, 20.6], [x + 0.5, 22.6]], 'b');
    P.recolor(['b'], 'b~', (x, y) => y > 17.8 && Math.floor(x * 2) % 3 === 0);
    P.line([[17.4, 12.6], [18.6, 15], [17.8, 17.2]], 0.25, 0.25, 'f');
    P.line([[20.4, 14.2], [19.8, 16.8]], 0.25, 0.25, 'f');
    // pierna de adelante (paso arrastrado)
    P.line([[15.6, 20.4], [14, 24.4], [13, 28.4]], 1.7, 1.4, 'c');
    P.rect(11.2, 28, 3.4, 1.4, 'c~');
    P.line([[14.6, 23], [14, 25.4]], 0.25, 0.25, 'f');
    // cadena de la muñeca a la bola
    const chain = bez([9.4, 22 + u], [9.6, 28.6], [17, 29.6], [23, 27.6], 20);
    chain.forEach(([x, y], i) => P.ell(x, y, i % 2 ? 0.75 : 0.5, i % 2 ? 0.45 : 0.6, i % 2 ? 'm' : 'm~'));
    // brazo que cuelga con grillete
    P.line([[12.6, 12.6 + u], [10.2, 17], [9.4, 20.6 + u]], 1.5, 1.2, 'c');
    P.dot(9.4, 21.4 + u, 1, 'c');
    P.rect(8, 19.4 + u, 2.8, 1.4, 'm');
    // cabeza gacha, con el pelo que cae
    P.ell(9, 12 + u, 3.4, 3.2, 'c');
    P.recolor(['c'], 'h', (x, y) => inE(x, y, 9, 12 + u, 3.5, 3.3) && (y < 10.6 + u || (x > 10.4 && y < 13.4 + u)));
    P.line([[11.6, 11 + u], [12.4, 14.4 + u]], 0.5, 0.3, 'h');
    // collar de hierro con un pedazo de cadena rota
    P.rect(11, 13.8 + u, 3, 1.2, 'm');
    for (const [x, y] of [[12, 15.6], [12.4, 16.8], [12, 18]]) P.ell(x, y + u, 0.45, 0.6, 'm~');
    // ojo que llora brasas y boca que se queja
    if (o.blink) P.rect(6.8, 12.2 + u, 1.4, 0.4, 'k');
    else P.rect(6.8, 11.6 + u, 1.4, 1, 'e');
    P.line([[7.2, 12.8 + u], [7, 14.6 + u], [7.4, 16.4 + u]], 0.28, 0.22, 'e');
    P.fine(7.4, 17.6 + u, 'e');
    P.rect(6.4, 14 + u, 1.6, 0.7, 'k');
    // chispas
    for (const [x, y] of [[24, 9], [4.4, 18], [27.6, 15], [5.6, 6], [19, 5]]) P.fine(x, y - u, 'f');
  }

  // v3.56.0: dragón anciano: viejo y pesado, agachado con la cabeza baja
  // y la boca abierta. Piel gris azulada llena de púas negras, una
  // melena de púas alrededor de la cabeza, panza clara manchada, alas rojas
  // levantadas con huesos negros y la tela rasgada y con agujeros.
  // ============================================================

  function planElderDragon(P, o) {
    const GY = 29.5;
    const fl = o.breath ? 1 : 0; // aletea
    const spike = (x, y, ang, len, w, k) => { // púa: base en (x,y), apunta al ángulo (grados)
      const a = ang * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a);
      P.poly([[x - dy * w, y + dx * w], [x + dx * len, y + dy * len], [x + dy * w, y - dx * w]], k);
    };
    // ---- ala de atrás (asoma arriba, más oscura) ----
    const FR = [20.6, 3.4 - fl];
    const farT = [[26.4, 1 - fl], [30.4, 4.6 - fl], [30.6, 10.4]];
    P.poly([[18.6, 15], FR, farT[0], [26.6, 3.4], farT[1], [28.4, 6.8], [29.4, 8.4], farT[2], [26.4, 10.6], [24.6, 14]], 'w2');
    for (const t of farT) P.line([FR, t], 0.35, 0.18, 'wb~');
    P.line([[18.6, 15], FR], 0.6, 0.4, 'wb~');
    // ---- ala de adelante, levantada: brazo que sube hacia atrás y dedos largos que bajan ----
    const W0 = [17, 16.4], WE = [17.4, 8.6 - fl], WR = [19.8, 2.4 - fl]; // hombro, codo y muñeca
    const tips = [[26.8, 1.4 - fl], [30.6, 6.4 - fl], [31, 13], [28.6, 19.4]];
    // borde de atrás: entre dedo y dedo la tela se mete hacia la muñeca (como un arco)
    const nearW = [W0, WE, WR, tips[0]];
    for (let k = 0; k < tips.length; k++) {
      const t1 = tips[k], t2 = tips[k + 1] || [21, 19.8];
      for (const [u, d] of [[0.25, 0.14], [0.5, 0.24], [0.75, 0.14]]) {
        const m = [t1[0] + (t2[0] - t1[0]) * u, t1[1] + (t2[1] - t1[1]) * u];
        nearW.push([m[0] + (WR[0] - m[0]) * d, m[1] + (WR[1] - m[1]) * d]);
      }
      if (tips[k + 1]) nearW.push(t2);
    }
    nearW.push([18.8, 19.6]);
    P.poly(nearW, 'wg');
    // ---- cola: larga y baja hacia la derecha, con púas y aleta roja ----
    const tail = bez([24.4, 22], [29, 22.6], [30.6, 26.4], [31.6, 28.6], 16);
    P.poly([[26.6, 24.6], [29.6, 27.8], [31.8, 28.8], [30.6, 29.4], [28.4, 28.8], [26, 27]], 'wg~'); // aleta de abajo
    P.line(tail, 2.6, 0.6, 'b');
    for (let i = 2; i < tail.length - 2; i += 2) { const [x, y] = tail[i]; spike(x, y - 1.4 + i * 0.06, -70 + i * 3, 1.8 - i * 0.06, 0.5, 'h'); }
    // pata de atrás del otro lado
    P.line([[21.6, 23.4], [22.6, 26.2], [21.4, GY - 0.9]], 1.4, 1.1, 'b~');
    // ---- cuerpo: lomo alto en los hombros, cae hacia la cadera ----
    P.ell(18.4, 21.6, 7.4, 5, 'b');
    P.ell(14.6, 19.4, 4.4, 4.4, 'b');
    P.recolor(['b'], 'c', (x, y) => inE(x, y, 16.6, 25.6, 6.8, 2.2));
    P.recolor(['c'], 'b~', (x, y) => { const h = ((Math.floor(x * 2) * 73856093) ^ (Math.floor(y * 2) * 19349663)) >>> 0; return y < 25.2 && h % 5 === 0; });
    P.recolor(['b'], 'b~', (x, y) => { const h = ((Math.floor(x * 2 + 0.5) * 2654435761) ^ (Math.floor(y * 2) * 40503)) >>> 0; return h % 11 === 0; });
    // ---- cuello grueso que baja hacia la cabeza ----
    const neck = bez([14, 18.6], [12.4, 18.2], [10.8, 18.8], [9.4, 20.2], 12);
    P.line(neck, 3.4, 2.6, 'b');
    P.recolor(['b'], 'c', (x, y) => x < 12.6 && y > 21.6 && y < 24.6 && !inE(x, y, 18.4, 21.6, 7.4, 5));
    // ---- muslo de atrás y patas (garras claras, gruesas) ----
    P.ell(23, 23.6, 3.4, 3.2, 'b');
    P.line([[23.8, 25.4], [25, 27.4], [23.6, GY - 0.9]], 1.7, 1.3, 'b');
    P.ell(22.8, GY - 0.7, 2.3, 0.9, 'b');
    for (const dx of [-2, -1, 0]) P.line([[22.6 + dx, GY - 0.5], [22.2 + dx, GY + 0.1]], 0.35, 0.15, 'a');
    P.line([[12.6, 21.4], [11.6, 25], [11.2, GY - 1]], 2.2, 1.6, 'b');
    P.ell(10.4, GY - 0.8, 2.4, 0.95, 'b');
    for (const dx of [-2.2, -1.2, -0.2]) P.line([[10.4 + dx, GY - 0.6], [9.9 + dx, GY + 0.1]], 0.4, 0.15, 'a');
    // ---- púas negras por todo el lomo (más largas en los hombros) ----
    for (const [x, y, ang, len] of [[11.6, 16.4, -120, 2.6], [13.2, 15.2, -105, 3.4], [15, 14.8, -90, 3.8], [16.8, 15.2, -78, 3.6], [18.6, 16, -68, 3.2],
      [20.4, 16.8, -60, 2.8], [22.2, 17.6, -50, 2.6], [24, 18.6, -42, 2.2], [25.4, 20, -35, 1.8]]) spike(x, y, ang, len, 0.75, 'h');
    // púas chicas sueltas en el costado
    for (const [x, y] of [[17, 19.6], [20, 20.6], [14.6, 21], [22.4, 21.6], [18.6, 22.8]]) spike(x, y, -60, 1.1, 0.35, 'h~');
    // ---- lo que queda detrás del ala se ve a través ----
    P.recolor(['b', 'b~', 'c', 'c~'], 'wsee', (x, y) => inPoly(x, y, nearW));
    P.recolor(['h', 'h~'], 'wsf', (x, y) => inPoly(x, y, nearW));
    // agujeros en la tela del ala
    for (const [x, y, r] of [[23.4, 8.6, 0.6], [27.2, 12.4, 0.55], [24.2, 15.2, 0.45], [25.6, 4.6, 0.4], [28.4, 16.6, 0.4]]) P.recolor(['wg', 'wg~'], null, (px, py) => inE(px, py, x, y, r * 1.4, r));
    // huesos negros del ala (dedos desde la muñeca) y el brazo
    for (const t of tips) P.line([WR, t], 0.45, 0.2, 'wb');
    P.line([W0, WE, WR], 0.85, 0.55, 'wb');
    P.line([WR, [20.8, 0.6 - fl]], 0.4, 0.12, 'a'); // garra de la muñeca
    // ---- cabeza baja, boca abierta, melena de púas ----
    const hx = 8, hy = 20.4;
    // melena: púas negras para atrás y para arriba alrededor de la nuca
    for (const [ang, len] of [[-160, 2.6], [-135, 3.8], [-112, 4.8], [-90, 5.2], [-68, 5], [-45, 4.6], [-22, 4], [0, 3.4], [25, 3], [55, 2.6], [85, 2.2]]) {
      const a = ang * Math.PI / 180; spike(hx + 2 + Math.cos(a) * 1.8, hy - 0.2 + Math.sin(a) * 1.8, ang, len, 0.95, 'h');
    }
    P.ell(hx + 0.6, hy, 3.2, 2.6, 'b');
    P.poly([[hx - 0.4, hy - 2.2], [hx - 4.8, hy - 1.2], [hx - 5.4, hy + 0.4], [hx - 1, hy + 0.7], [hx + 1, hy + 1.2]], 'b'); // hocico
    P.poly([[hx + 1, hy + 1.2], [hx - 0.6, hy + 1.4], [hx - 4.4, hy + 3.4], [hx - 4, hy + 4.4], [hx + 1.6, hy + 3.2]], 'b'); // mandíbula caída
    P.poly([[hx - 0.2, hy + 0.8], [hx - 5, hy + 0.5], [hx - 4.4, hy + 3.3], [hx - 0.2, hy + 1.6]], 'r~'); // boca abierta
    P.recolor(['r~'], 'k', (x, y) => x > hx - 1.6);
    // colmillos: dos largos arriba, uno abajo
    for (const [x, l] of [[hx - 4.4, 1.5], [hx - 2.6, 1.1]]) P.line([[x, hy + 0.4], [x + 0.1, hy + 0.4 + l]], 0.36, 0.08, 't');
    P.line([[hx - 3.4, hy + 3], [hx - 3.5, hy + 2]], 0.34, 0.08, 't');
    P.recolor(['b'], 'c', (x, y) => y > hy + 2.8 && x < hx + 1.4);
    // ceja pesada y cuernitos en la nariz
    spike(hx - 3.8, hy - 1.2, -110, 1.4, 0.4, 'h');
    spike(hx - 1.2, hy - 1.9, -120, 1.8, 0.5, 'h');
    // ojo amarillo chiquito y enojado
    P.ell(hx - 0.8, hy - 0.6, 1, 0.55, o.blink ? 'b~' : 'e');
    if (!o.blink) P.fine(hx - 0.6, hy - 0.6, 'k');
    P.line([[hx - 2.2, hy - 1.4], [hx + 0.6, hy - 1.9]], 0.3, 0.3, 'h');
    P.fine(hx - 4.8, hy - 0.6, 'k');
  }

  // ============================================================
  // v3.57.0: guiverno: dragón de dos patas con las alas como brazos.
  // Parado y echado hacia adelante, cuello largo, cabeza de pico ganchudo
  // con la boca abierta y un cuerno para atrás, alas enormes levantadas
  // con un dedo con garra en la muñeca, cresta rojiza por el lomo y una
  // cola larga y fina como látigo que termina en un aguijón.
  // ============================================================

  function planWyvern(P, o) {
    const GY = 29.5;
    const fl = o.breath ? 1 : 0; // aletea
    // ---- ala de atrás (del lado de la cabeza, asoma arriba a la izquierda) ----
    const FS = [13.4, 15], FE = [11.4, 9.4 - fl], FW = [8.6, 5.4 - fl];
    const farT = [[2.4, 3.2 - fl], [1.4, 8.4 - fl], [4, 12]];
    P.poly([FS, FE, FW, farT[0], [3.2, 5.4 - fl], farT[1], [3.6, 9.6], farT[2], [7, 12.6], [10.4, 14.6]], 'w2');
    for (const t of farT) P.line([FW, t], 0.3, 0.15, 'wb~');
    P.line([FS, FE, FW], 0.7, 0.45, 'b~');
    P.line([FW, [9.2, 3.6 - fl]], 0.3, 0.1, 'a');
    // ---- cola larga y fina, látigo con aguijón ----
    const tail = bez([21.4, 19.6], [28.6, 18.4], [32.4, 23.6], [29.6, 27], 16)
      .concat(bez([29.6, 27], [27.8, 29], [25.4, 28.6], [24.6, 26.8], 8).slice(1));
    P.line(tail, 2, 0.35, 'b');
    for (let i = 1; i < 14; i += 2) { const [x, y] = tail[i]; P.poly([[x - 0.6, y - 0.8], [x + 0.2, y - 2 + i * 0.05], [x + 0.6, y - 0.7]], 'fn'); }
    const tt = tail[tail.length - 1];
    P.poly([[tt[0] + 0.6, tt[1] + 0.5], [tt[0] - 0.4, tt[1] - 2.2], [tt[0] - 0.9, tt[1] + 0.3]], 'a');
    P.line([[tt[0] + 0.5, tt[1] + 0.4], [tt[0] + 1.4, tt[1] + 1]], 0.25, 0.1, 'a~');
    // ---- pata de atrás (la de lejos, adelantada) ----
    P.line([[15.6, 20.6], [13.4, 23.6], [15.2, 26.4], [14.2, GY - 0.9]], 1.4, 0.8, 'b~');
    P.line([[14.2, GY - 0.7], [12.4, GY - 0.4]], 0.5, 0.3, 'b~');
    for (const dx of [-2.2, -1.2]) P.fine(14 + dx, GY - 0.1, 'a~');
    // ---- cuerpo: pecho alto adelante, cadera atrás ----
    P.ell(17.4, 19.4, 5.4, 3.4, 'b');
    P.ell(14.2, 18.2, 2.8, 3, 'b');
    P.recolor(['b'], 'c', (x, y) => inE(x, y, 14.6, 21.6, 4, 1.3) || inE(x, y, 12.6, 19.6, 1.6, 2.4));
    for (let s = 10.6; s < 19; s += 1.1) P.recolor(['c'], 'c~', (x) => Math.abs(x - s) < 0.22);
    // ---- cuello largo que se curva hacia abajo y adelante ----
    const neck = bez([13.6, 17.4], [11.6, 13.4], [9, 13], [7.4, 15.4], 14);
    P.line(neck, 2.2, 1.5, 'b');
    P.recolor(['b'], 'c', (x, y) => x < 13.2 && x > 8.4 && y > 14.6 && !inE(x, y, 14.2, 18.2, 2.8, 3) && (y - 14.6) > (x - 9) * 0.55);
    // cresta rojiza por la nuca y el lomo
    for (let i = 1; i < neck.length - 2; i += 2) { const [x, y] = neck[i]; P.poly([[x - 0.5, y - 1.2], [x + 0.6, y - 2.8], [x + 0.9, y - 1]], 'fn'); }
    for (const [x, y] of [[15.4, 15.4], [17, 15.8], [18.6, 16.2], [20.2, 16.8]]) P.poly([[x - 0.6, y + 0.4], [x + 0.4, y - 1.4], [x + 0.8, y + 0.5]], 'fn');
    // ---- pata de adelante (la cercana): muslo fuerte, rodilla atrás, pie con garras ----
    P.ell(20.2, 21, 2.6, 2.4, 'b');
    P.line([[20.6, 22.4], [22.2, 25], [20.6, 27.4], [19.4, GY - 0.9]], 1.6, 0.9, 'b');
    P.line([[19.4, GY - 0.8], [17.4, GY - 0.6]], 0.6, 0.35, 'b');
    for (const dx of [-2.4, -1.4, -0.4]) P.line([[19.2 + dx, GY - 0.5], [18.8 + dx, GY + 0.1]], 0.3, 0.12, 'a');
    P.line([[19.8, GY - 0.6], [20.8, GY]], 0.3, 0.12, 'a'); // espolón
    // ---- ala de adelante: brazo que sube, muñeca arriba, tela grande hacia atrás ----
    const W0 = [15.6, 16.4], WE = [18.2, 10.6 - fl], WR = [14.6, 3.4 - fl];
    const tips = [[21.6, 0.8 - fl], [29.4, 2.2 - fl], [31.4, 8.4 - fl], [29.6, 14.8]];
    const nearW = [W0, WE, WR, tips[0]];
    for (let k = 0; k < tips.length; k++) {
      const t1 = tips[k], t2 = tips[k + 1] || [22.4, 18.4];
      for (const [u, d] of [[0.3, 0.1], [0.5, 0.15], [0.7, 0.1]]) {
        const m = [t1[0] + (t2[0] - t1[0]) * u, t1[1] + (t2[1] - t1[1]) * u];
        nearW.push([m[0] + (WR[0] - m[0]) * d, m[1] + (WR[1] - m[1]) * d]);
      }
      if (tips[k + 1]) nearW.push(t2);
    }
    nearW.push([19.4, 18]);
    P.poly(nearW, 'wg');
    // venitas de la tela
    for (let k = 0; k < tips.length - 1; k++) {
      const a = tips[k], b = tips[k + 1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      P.line([[WR[0] + (m[0] - WR[0]) * 0.35, WR[1] + (m[1] - WR[1]) * 0.35], [WR[0] + (m[0] - WR[0]) * 0.8, WR[1] + (m[1] - WR[1]) * 0.8]], 0.15, 0.1, 'wg~');
    }
    // lo que queda detrás del ala se ve a través
    P.recolor(['b', 'b~', 'c', 'c~'], 'wsee', (x, y) => inPoly(x, y, nearW));
    P.recolor(['fn', 'fn~'], 'wsf', (x, y) => inPoly(x, y, nearW));
    // huesos (dedos) y brazo
    for (const t of tips) P.line([WR, t], 0.4, 0.18, 'wb');
    P.line([W0, WE], 1.2, 0.8, 'b');
    P.line([WE, WR], 0.8, 0.5, 'b');
    // dedo con garra en la muñeca
    P.line([WR, [13.4, 2.4 - fl], [12.6, 3 - fl]], 0.4, 0.15, 'a');
    P.line([WR, [13.2, 4.6 - fl]], 0.35, 0.12, 'a');
    // ---- cabeza: pico ganchudo hacia abajo, boca abierta, cuerno para atrás ----
    const hx = 6.4, hy = 16.4;
    P.ell(hx + 0.8, hy - 0.4, 2.2, 1.8, 'b');
    P.poly([[hx + 0.4, hy - 2], [hx - 2.4, hy - 1.4], [hx - 4, hy - 0.2], [hx - 4.4, hy + 1.4], [hx - 3.6, hy + 2.4], [hx - 3.4, hy + 1], [hx - 1, hy + 0.4], [hx + 1.6, hy + 0.6]], 'b'); // pico de arriba, ganchudo
    P.poly([[hx + 1.4, hy + 0.8], [hx - 1, hy + 1.4], [hx - 2.8, hy + 3.4], [hx - 2.2, hy + 3.8], [hx + 0.4, hy + 2.4], [hx + 1.6, hy + 1.6]], 'b'); // mandíbula abierta
    P.poly([[hx + 0.6, hy + 0.7], [hx - 3.2, hy + 1.2], [hx - 2.6, hy + 3.2], [hx + 0.4, hy + 1.6]], 'k'); // boca
    P.recolor(['k'], 'r~', (x, y) => inE(x, y, hx - 0.8, hy + 1.6, 1.2, 0.45));
    P.recolor(['b'], 'c', (x, y) => y > hy + 2.2 && y < hy + 4.2 && x > hx - 2.4 && x < hx + 1.8);
    P.fine(hx - 2, hy + 1.3, 't'); P.fine(hx - 1, hy + 1.1, 't');
    // cuerno curvo para atrás y arriba + crestita
    P.line(bez([hx + 1.4, hy - 1.6], [hx + 3.2, hy - 2.2], [hx + 4.2, hy - 3.2], [hx + 4.4, hy - 5], 10), 0.75, 0.12, 'a~');
    P.poly([[hx + 2.6, hy - 0.4], [hx + 4.6, hy - 1.6], [hx + 3.4, hy + 0.4]], 'fn');
    // ojo chiquito, malo
    P.ell(hx - 0.6, hy - 0.9, 0.75, 0.45, o.blink ? 'b~' : 'e');
    if (!o.blink) P.fine(hx - 0.5, hy - 0.9, 'k');
    P.line([[hx - 1.6, hy - 1.4], [hx + 0.4, hy - 1.7]], 0.25, 0.25, 'b~');
    P.fine(hx - 3.4, hy - 0.4, 'k');
  }

  // ============================================================
  // v3.57.0: un dibujo propio para cada dragón que quedaba con el genérico.
  // batWing arma la tela de un ala de murciélago: hombro, codo, muñeca, las
  // puntas de los dedos y entre dedo y dedo la tela se mete hacia la muñeca.
  // ============================================================

  function batWing(W0, WE, WR, tips, end, d = 0.14) {
    const pts = [W0, WE, WR, tips[0]];
    for (let k = 0; k < tips.length; k++) {
      const t1 = tips[k], t2 = tips[k + 1] || end;
      for (const [u, f] of [[0.3, d * 0.65], [0.5, d], [0.7, d * 0.65]]) {
        const m = [t1[0] + (t2[0] - t1[0]) * u, t1[1] + (t2[1] - t1[1]) * u];
        pts.push([m[0] + (WR[0] - m[0]) * f, m[1] + (WR[1] - m[1]) * f]);
      }
      if (tips[k + 1]) pts.push(t2);
    }
    pts.push(end);
    return pts;
  }

  // Dragón joven: chiquito y cabezón, sentado sobre la cola, ojos grandes,
  // alitas cortas levantadas, cuernitos y humito saliendo de la nariz.
  function planYoungDragon(P, o) {
    const GY = 29.5;
    const fl = o.breath ? 1 : 0;
    // alita de atrás
    P.poly(batWing([19.4, 18.6], [21.4, 14 - fl], [22.4, 10 - fl], [[25.6, 9.6 - fl], [28, 12.6 - fl], [27.4, 16.4]], [22.4, 19], 0.18), 'w2');
    // cola enroscada al costado
    const tail = bez([21, 26.6], [27.6, 28.6], [30, 23.6], [27, 21.6], 14);
    P.line(tail, 2.2, 0.6, 'b');
    for (let i = 2; i < tail.length - 2; i += 3) { const [x, y] = tail[i]; P.poly([[x - 0.5, y - 0.9], [x + 0.4, y - 2], [x + 0.7, y - 0.6]], 'a'); }
    const tt = tail[tail.length - 1];
    P.poly([[tt[0] + 0.4, tt[1] + 0.6], [tt[0] - 1.4, tt[1] - 1.2], [tt[0] + 1.2, tt[1] - 1.4]], 'a');
    // cuerpo sentado (pera) y panza con rayas
    P.ell(17.4, 23.6, 5.2, 5.4, 'b');
    P.recolor(['b'], 'c', (x, y) => inE(x, y, 15.4, 24.6, 3, 4));
    for (let y = 20.6; y < 29; y += 1.2) P.recolor(['c'], 'c~', (x, yy) => Math.abs(yy - y) < 0.2);
    // pata de atrás (muslo redondo) y pie
    P.ell(20.4, 25.8, 3, 3, 'b');
    P.ell(18.8, GY - 0.8, 2.8, 0.9, 'b');
    for (const dx of [-2.4, -1.4, -0.4]) P.fine(18.8 + dx, GY - 0.3, 'a');
    // bracito con garritas
    P.line([[14.8, 21], [13, 23.6], [12.4, 25.2]], 1.1, 0.8, 'b~');
    for (const dx of [-0.8, 0, 0.8]) P.fine(12.4 + dx * 0.6, 25.8, 'a');
    // pinchitos por el lomo
    for (const [x, y] of [[19.6, 18.6], [21.2, 20.2], [22.2, 22.2]]) P.poly([[x - 0.7, y + 0.4], [x + 0.6, y - 1.2], [x + 0.8, y + 0.6]], 'a');
    // alita de adelante
    const nearW = batWing([17.6, 19], [19.4, 14.4 - fl], [20.6, 10.2 - fl], [[24, 9.2 - fl], [26.6, 11.8 - fl], [26.4, 15.6]], [21, 19.4], 0.2);
    P.poly(nearW, 'wg');
    P.recolor(['b', 'b~', 'c', 'c~', 'a'], 'wsee', (x, y) => inPoly(x, y, nearW));
    for (const t of [[24, 9.2 - fl], [26.6, 11.8 - fl], [26.4, 15.6]]) P.line([[20.6, 10.2 - fl], t], 0.3, 0.15, 'wb');
    P.line([[17.6, 19], [19.4, 14.4 - fl], [20.6, 10.2 - fl]], 0.75, 0.5, 'b');
    // cuello corto
    P.line([[15.4, 19.6], [13.6, 16.6]], 2.6, 2.4, 'b');
    // cabeza grande y redonda, hocico corto
    const hx = 11.6, hy = 13.4;
    P.ell(hx + 0.6, hy, 4, 3.4, 'b');
    P.poly([[hx - 1.4, hy - 1.8], [hx - 5, hy - 0.6], [hx - 5.6, hy + 1], [hx - 5, hy + 2.4], [hx - 1, hy + 3], [hx + 1, hy + 2]], 'b');
    P.recolor(['b'], 'c', (x, y) => y > hy + 1.6 && y < hy + 3.4 && x < hx + 1.6);
    // sonrisa
    P.line([[hx - 5, hy + 1.6], [hx - 3, hy + 2], [hx - 1.2, hy + 1.6]], 0.2, 0.2, 'k');
    P.fine(hx - 3.6, hy + 2.3, 't');
    // cuernitos
    P.line(bez([hx + 1.6, hy - 2.6], [hx + 3, hy - 3.6], [hx + 4, hy - 4], [hx + 4.8, hy - 4.6], 8), 0.75, 0.15, 'a');
    P.line(bez([hx + 3, hy - 1.6], [hx + 4.4, hy - 2], [hx + 5.4, hy - 2.2], [hx + 6, hy - 2.8], 8), 0.6, 0.12, 'a~');
    // orejita
    P.poly([[hx + 3.4, hy + 0.2], [hx + 5.8, hy - 0.4], [hx + 4, hy + 1.6]], 'wg');
    // ojo grande y brillante
    P.ell(hx - 0.8, hy - 0.4, 1.5, 1.4, 'hl');
    if (!o.blink) { P.ell(hx - 1.2, hy - 0.2, 0.9, 1.1, 'e'); P.ell(hx - 1.4, hy - 0.1, 0.5, 0.7, 'k'); P.fine(hx - 1.2, hy - 0.7, 'hl'); }
    else P.line([[hx - 2.2, hy - 0.2], [hx + 0.6, hy - 0.2]], 0.25, 0.25, 'k');
    P.fine(hx - 4.8, hy - 0.2, 'k');
    // humito de la nariz
    for (const [x, y, r] of [[4.6, 11.4 - fl, 0.8], [3.2, 9.4 - fl, 1], [4.4, 7.2 - fl, 0.7]]) P.dot(x, y, r, 'n');
  }

  // Dragón rojo: parado en las patas de atrás, con las garras de adelante
  // en el aire, las alas abiertas de par en par y la cabeza para arriba
  // largando un chorro de fuego.
  function planRedDragon(P, o) {
    const GY = 29.5;
    const fl = o.breath ? 1 : 0;
    // ala de atrás (asoma arriba)
    const far = batWing([17.4, 15], [19.6, 7 - fl], [22.4, 1.4 - fl], [[17.6, 0.6 - fl], [26.4, 0.4 - fl]], [21, 13], 0.1);
    P.poly([[17.4, 15], [19.6, 7 - fl], [22.4, 1.4 - fl], [27.4, 0.8 - fl], [25.4, 4], [21, 13]], 'w2');
    // cola por el piso hacia la derecha
    const tail = bez([21.6, 25.4], [26, 28.6], [29.6, 29], [31.6, 26.4], 14);
    P.line(tail, 2.4, 0.5, 'b');
    for (let i = 1; i < tail.length - 2; i += 2) { const [x, y] = tail[i]; P.poly([[x - 0.5, y - 1], [x + 0.4, y - 2.3], [x + 0.8, y - 0.8]], 'a'); }
    const tt = tail[tail.length - 1];
    P.poly([[tt[0] - 1.2, tt[1] + 0.6], [tt[0] + 0.4, tt[1] - 2.4], [tt[0] + 0.8, tt[1] + 0.4]], 'a');
    // pata de atrás de lejos
    P.line([[22.4, 24], [24.6, 26.4], [23.6, GY - 0.9]], 1.6, 1.1, 'b~');
    P.ell(23.4, GY - 0.7, 2, 0.8, 'b~');
    // torso parado y en diagonal
    P.line([[20.6, 23.4], [16.4, 16]], 4.4, 3.4, 'b');
    P.recolor(['b'], 'c', (x, y) => (x - 14.4) < (y - 16) * 0.62 && (x - 12.2) > (y - 16) * 0.5 && y > 15.6 && y < 27);
    for (let y = 16.6; y < 27; y += 1.3) P.recolor(['c'], 'c~', (x, yy) => Math.abs(yy - y) < 0.24);
    // muslo y pata de atrás cercana
    P.ell(21, 24.4, 3.6, 3.4, 'b');
    P.line([[21.4, 26.4], [22.4, 28], [20.8, GY - 0.9]], 1.7, 1.3, 'b');
    P.ell(20, GY - 0.7, 2.4, 0.9, 'b');
    for (const dx of [-2.4, -1.4, -0.4]) P.line([[20 + dx, GY - 0.6], [19.6 + dx, GY + 0.1]], 0.35, 0.12, 'a');
    // brazos con garras en el aire
    P.line([[15.6, 18.6], [12.6, 20], [10.4, 18.6]], 1.2, 0.8, 'b~');
    for (const [dx, dy] of [[-1.2, -0.8], [-1.4, 0.2], [-0.8, 1]]) P.line([[10.4, 18.6], [10.4 + dx, 18.6 + dy]], 0.3, 0.1, 'a');
    P.line([[16.6, 20.2], [13.6, 22.6], [11.6, 22]], 1.3, 0.9, 'b');
    for (const [dx, dy] of [[-1.2, -0.8], [-1.4, 0.2], [-0.8, 1]]) P.line([[11.6, 22], [11.6 + dx, 22 + dy]], 0.32, 0.1, 'a');
    // púas por el lomo
    for (const [x, y] of [[18.6, 14.4], [20.2, 16.6], [21.8, 18.8], [23.4, 21.2]]) P.poly([[x - 0.4, y + 0.6], [x + 1.6, y - 1], [x + 0.8, y + 1.2]], 'a');
    // ala de adelante abierta de par en par
    const WR = [26.6, 2 - fl];
    const tips = [[31.4, 0.8 - fl], [31.6, 7.6 - fl], [31, 13.6], [28.4, 18.8]];
    const nearW = batWing([18.6, 16.4], [22.4, 9 - fl], WR, tips, [22.6, 18.4], 0.16);
    P.poly(nearW, 'wg');
    P.recolor(['b', 'b~', 'c', 'c~'], 'wsee', (x, y) => inPoly(x, y, nearW));
    P.recolor(['a', 'a~'], 'wsf', (x, y) => inPoly(x, y, nearW));
    for (const t of tips) P.line([WR, t], 0.4, 0.18, 'wb');
    P.line([[18.6, 16.4], [22.4, 9 - fl], WR], 1, 0.6, 'b');
    P.line([WR, [26, 0.4 - fl]], 0.35, 0.1, 'a');
    // cuello que sube
    const neck = bez([16, 16.4], [14.2, 13.4], [12.8, 12], [10.8, 11], 12);
    P.line(neck, 2.6, 1.9, 'b');
    P.recolor(['b'], 'c', (x, y) => y > 11.6 && y < 16.6 && x < 15 && (x - 10.4) < (y - 11.6) * 0.7 && (x - 10) > (y - 11.6) * 0.2);
    // cabeza que mira adelante y un poco arriba, boca abierta
    const hx = 9.4, hy = 10;
    P.ell(hx + 0.6, hy + 0.2, 2.4, 2, 'b');
    P.poly([[hx + 1.2, hy - 1.8], [hx - 3.4, hy - 2.6], [hx - 4.4, hy - 2], [hx - 4.2, hy - 1], [hx - 0.4, hy - 0.2]], 'b'); // hocico de arriba
    P.poly([[hx - 0.2, hy + 0.4], [hx - 3.8, hy + 0.6], [hx - 4, hy + 1.6], [hx + 0.6, hy + 2]], 'b'); // mandíbula
    P.poly([[hx - 0.2, hy - 0.4], [hx - 4.2, hy - 1.2], [hx - 4, hy + 0.6], [hx - 0.2, hy + 0.6]], 'k');
    P.fine(hx - 3.6, hy - 0.9, 't'); P.fine(hx - 2.2, hy - 0.6, 't'); P.fine(hx - 3.2, hy + 0.4, 't');
    // cuernos para atrás
    P.line(bez([hx + 1.4, hy - 1.4], [hx + 3.4, hy - 2], [hx + 4.6, hy - 3.4], [hx + 5.2, hy - 5.4], 10), 0.8, 0.12, 'a');
    P.line(bez([hx + 1.8, hy], [hx + 3.4, hy], [hx + 4.4, hy - 1], [hx + 5, hy - 2.2], 8), 0.6, 0.12, 'a~');
    // ojo enojado
    P.ell(hx - 0.4, hy - 1.4, 0.75, 0.45, o.blink ? 'b~' : 'e');
    P.line([[hx - 1.6, hy - 2], [hx + 0.6, hy - 1.7]], 0.22, 0.22, 'b~');
    // chorro de fuego hacia adelante y arriba
    const fx = hx - 4, fy = hy - 0.4;
    P.poly([[fx + 0.4, fy - 1], [fx - 2.4, fy - 2.4 - fl], [fx - 3.2, fy - 4.4], [fx - 5.4, fy - 4.6 - fl], [fx - 4.8, fy - 2.4], [fx - 5.6, fy - 0.4 + fl], [fx - 3, fy + 0.4], [fx - 2.4, fy + 1.6], [fx + 0.4, fy + 1]], 'f');
    P.poly([[fx + 0.2, fy - 0.6], [fx - 2, fy - 1.6 - fl], [fx - 3.6, fy - 1.8], [fx - 2.4, fy + 0.2], [fx + 0.2, fy + 0.6]], 'g');
    for (const [x, y] of [[0.8, 3.4 - fl], [2.6, 2.6], [0.6, 7.2 + fl], [4.4, 3.6]]) P.fine(x, y, 'f');
  }

  // Dragón de la tormenta: volando dentro de una nube, cuerpo largo de
  // costado, alas grandes con venas de rayo, cresta de plumas blancas,
  // ojos que brillan y rayos que caen de la nube.
  function planStormDragon(P, o) {
    const fl = o.breath ? 1 : 0;
    // nube de atrás
    for (const [x, y, rx, ry] of [[6, 26.4, 5, 2.6], [13, 27.4, 5.4, 2.4], [21, 26.8, 5.6, 2.6], [27.4, 27.6, 4.6, 2.2], [17, 25, 4, 2]]) P.ell(x, y, rx, ry, 'n');
    P.recolor(['n'], 'n~', (x, y) => y > 28);
    // rayo de la nube al piso
    P.line([[9.4, 28.4], [8.2, 29.4], [9.4, 30.2], [8.4, 31.6]], 0.35, 0.2, 'g');
    P.line([[24.6, 29], [25.8, 30], [24.8, 30.8], [25.6, 31.8]], 0.3, 0.2, 'g');
    // ala de atrás
    P.poly(batWing([14.6, 14.6], [12.4, 9 - fl], [9.6, 3.6 - fl], [[3.4, 1.6 - fl], [2, 6.4 - fl], [4.6, 10.4]], [10.6, 13.6], 0.12), 'w2');
    // cola larga ondulada, punta de rayo
    const tail = bez([21.4, 17], [26, 13.4], [27.6, 21.6], [31.4, 18.4], 16);
    P.line(tail, 2, 0.4, 'b');
    const tt = tail[tail.length - 1];
    P.poly([[tt[0] - 0.4, tt[1] - 0.4], [tt[0] + 0.6, tt[1] - 2.6], [tt[0] + 0.2, tt[1] - 1.2], [tt[0] + 1, tt[1] - 1.4], [tt[0] - 0.2, tt[1] + 1.2]], 'g');
    // patas encogidas
    P.line([[19.6, 18.4], [20.6, 21], [19.4, 22]], 1.3, 0.8, 'b~');
    P.line([[13.2, 17.4], [13.4, 20], [12, 20.8]], 1.1, 0.7, 'b~');
    // cuerpo largo de costado
    P.ell(16.6, 16.4, 6.2, 3, 'b');
    P.recolor(['b'], 'c', (x, y) => inE(x, y, 16, 18.4, 5.6, 1.2));
    for (let s = 11; s < 22; s += 1.3) P.recolor(['c'], 'c~', (x) => Math.abs(x - s) < 0.2);
    P.line([[18.6, 18], [19.8, 20.6], [18.2, 21.8]], 1.5, 1, 'b');
    for (const dx of [-1.2, -0.4]) P.fine(18.2 + dx, 22.2, 'a');
    P.line([[12.4, 17.6], [12, 20.4], [10.6, 20.8]], 1.2, 0.8, 'b');
    for (const dy of [-0.4, 0.4]) P.fine(10, 20.8 + dy, 'a');
    // cresta de plumas blancas por el lomo
    for (let x = 12.4; x < 23; x += 1.8) P.poly([[x - 0.6, 13.8 + (x - 16) * 0.05], [x + 1.6, 12 + fl * 0.4], [x + 1, 14.4]], 'fn');
    // ala de adelante con venas de rayo
    const WR = [14.2, 1.6 - fl];
    const tips = [[21.6, 0.6 - fl], [29, 3 - fl], [30.6, 9 - fl], [27.6, 13.4]];
    const nearW = batWing([17, 14.4], [18.6, 8.4 - fl], WR, tips, [21.6, 14.6], 0.14);
    P.poly(nearW, 'wg');
    P.recolor(['b', 'b~', 'c', 'c~', 'fn', 'fn~'], 'wsee', (x, y) => inPoly(x, y, nearW));
    for (const t of tips) P.line([WR, t], 0.4, 0.18, 'wb');
    for (const [a, b, c] of [[[20, 4], [22.4, 6.4], [21.4, 7.2]], [[24.4, 7], [26.2, 9.6], [25, 10]]]) P.line([a, b, c, [c[0] + 1.6, c[1] + 2]], 0.18, 0.18, 'g');
    P.line([[17, 14.4], [18.6, 8.4 - fl], WR], 1, 0.6, 'b');
    P.line([WR, [13, 0.4 - fl]], 0.3, 0.1, 'a');
    // cuello que va hacia adelante
    const neck = bez([12, 15.6], [9.6, 14.8], [8, 13.4], [6.6, 12.4], 10);
    P.line(neck, 2, 1.5, 'b');
    for (let i = 1; i < neck.length - 1; i += 2) { const [x, y] = neck[i]; P.poly([[x - 0.4, y - 1], [x + 1.8, y - 2.4 + fl * 0.3], [x + 1, y - 0.6]], 'fn'); }
    // cabeza fina
    const hx = 5.4, hy = 11.4;
    P.ell(hx + 0.6, hy, 2, 1.6, 'b');
    P.poly([[hx, hy - 1.4], [hx - 4, hy - 0.4], [hx - 4.4, hy + 0.6], [hx - 3.6, hy + 1.2], [hx + 1, hy + 1.4]], 'b');
    P.line([[hx - 4, hy + 0.5], [hx, hy + 0.7]], 0.15, 0.15, 'k');
    P.fine(hx - 2.8, hy + 0.9, 't');
    // cuernos largos para atrás como rayos
    P.line([[hx + 1.2, hy - 1.2], [hx + 3, hy - 2.4], [hx + 2.8, hy - 3], [hx + 5, hy - 4.6]], 0.55, 0.12, 'a');
    P.line([[hx + 1.4, hy - 0.2], [hx + 3.4, hy - 0.8], [hx + 3.2, hy - 1.4], [hx + 5.4, hy - 2]], 0.45, 0.1, 'a~');
    // ojo que brilla
    P.ell(hx - 0.8, hy - 0.4, 0.75, 0.45, o.blink ? 'b~' : 'g');
    P.fine(hx - 3.8, hy - 0.2, 'k');
    // chispitas
    for (const [x, y] of [[1.6, 16 - fl], [3.4, 19.4], [30.4, 22 + fl], [24, 23]]) P.fine(x, y, 'g');
  }

  // Dragón esmeralda: echado y enroscado en el piso, medio dormido, alas
  // plegadas sobre el lomo, cristales verdes en la espalda y un aliento de
  // niebla verde que sale en espiral.
  function planEmeraldDragon(P, o) {
    const GY = 29.5;
    const fl = o.breath ? 0.6 : 0;
    // cola que da la vuelta por atrás
    const tail = bez([25, 25.4], [31.6, 25], [31.4, 29.4], [25.6, 29.6], 14)
      .concat(bez([25.6, 29.6], [21, 29.8], [17, 29.8], [14.4, 29.2], 8).slice(1));
    P.line(tail, 2.2, 0.6, 'b~');
    const tt = tail[tail.length - 1];
    P.poly([[tt[0] + 0.6, tt[1] - 0.6], [tt[0] - 2.2, tt[1] - 1.6], [tt[0] - 1.2, tt[1] + 0.4]], 'gm');
    // cuerpo echado
    P.ell(18.6, 24.4, 8.2, 3.8, 'b');
    P.recolor(['b'], 'c', (x, y) => inE(x, y, 17.6, 27.6, 7, 1.4));
    for (let s = 11; s < 26; s += 1.4) P.recolor(['c'], 'c~', (x) => Math.abs(x - s) < 0.22);
    // escamas como gemas
    P.recolor(['b'], 'b~', (x, y) => { const h = ((Math.floor(x * 1.4) * 73856093) ^ (Math.floor(y * 1.4 + (Math.floor(x * 1.4) % 2) * 0.5) * 19349663)) >>> 0; return h % 4 === 0; });
    // pata de atrás plegada
    P.ell(23.6, 26, 3.2, 2.6, 'b');
    P.ell(21.6, GY - 0.7, 2.6, 0.8, 'b');
    for (const dx of [-2.2, -1.2]) P.fine(21.6 + dx, GY - 0.3, 'a');
    // ala plegada sobre el lomo
    const WR = [19.8, 13.6 - fl];
    const tips = [[30.4, 17.4], [29.4, 21], [24.6, 23]];
    const wing = batWing([12.6, 22], [15.6, 16.6 - fl], WR, tips, [16.6, 23.2], 0.12);
    P.poly(wing, 'wg');
    for (const t of tips) P.line([WR, t], 0.32, 0.16, 'wb');
    P.line([[12.6, 22], [15.6, 16.6 - fl], WR], 0.9, 0.6, 'b');
    P.line([WR, [19.4, 12.2 - fl]], 0.3, 0.1, 'a');
    // cristales en el lomo, detrás del ala
    for (const [x, y, h] of [[22.4, 16, 2.8], [25, 17.6, 2.4], [27.4, 19.6, 2], [17.6, 16.4, 2.2]]) {
      P.poly([[x - 0.6, y + 0.6], [x - 0.2, y - h], [x + 0.6, y - h + 0.4], [x + 0.8, y + 0.6]], 'gm');
      P.line([[x - 0.1, y - h + 0.4], [x, y]], 0.12, 0.12, 'hl');
    }
    // patas de adelante estiradas
    P.line([[13.6, 25.4], [10.6, 27.4], [8.4, GY - 0.8]], 1.6, 1.2, 'b');
    P.ell(7.6, GY - 0.7, 2.2, 0.8, 'b');
    for (const dx of [-2, -1, 0]) P.fine(7.4 + dx, GY - 0.3, 'a');
    // cuello que sube un poco
    const neck = bez([12.6, 23.4], [10, 21.6], [9.6, 19], [8.6, 16.6], 12);
    P.line(neck, 2.4, 1.9, 'b');
    for (let i = 1; i < neck.length - 1; i += 3) { const [x, y] = neck[i]; P.poly([[x - 0.2, y - 1.2], [x + 0.6, y - 3], [x + 1.2, y - 1]], 'gm'); }
    // cabeza larga apoyada, ojos medio cerrados
    const hx = 7.2, hy = 15.8;
    P.ell(hx + 0.6, hy, 2.4, 1.8, 'b');
    P.poly([[hx, hy - 1.4], [hx - 4.4, hy - 0.4], [hx - 4.8, hy + 0.8], [hx - 4, hy + 1.6], [hx + 1, hy + 1.6]], 'b');
    P.recolor(['b'], 'c', (x, y) => y > hy + 1 && y < hy + 1.8 && x < hx + 2);
    P.line([[hx - 4.4, hy + 0.9], [hx + 0.2, hy + 1]], 0.15, 0.15, 'k');
    // cuernos lisos para atrás
    P.line(bez([hx + 1.4, hy - 1.2], [hx + 3.6, hy - 2], [hx + 4.8, hy - 2.2], [hx + 6.2, hy - 1.6], 10), 0.6, 0.12, 'a');
    // aleta-oreja
    P.poly([[hx + 2.4, hy + 0.2], [hx + 4.8, hy + 0.8], [hx + 2.6, hy + 1.6]], 'wg');
    // ojo medio dormido
    P.line([[hx - 1.6, hy - 0.4], [hx + 0.2, hy - 0.5]], 0.32, 0.25, o.blink ? 'b~' : 'e');
    P.line([[hx - 1.8, hy - 0.9], [hx + 0.4, hy - 1]], 0.2, 0.2, 'b~');
    P.fine(hx - 4.2, hy - 0.1, 'k');
    // aliento de niebla verde en espiral
    const mist = bez([hx - 4.8, hy + 0.4], [hx - 7.6, hy - 1], [hx - 5, hy - 5.4 - fl], [hx - 2.2, hy - 4 - fl], 12);
    mist.forEach(([x, y], i) => P.dot(x, y, 0.35 + i * 0.05, 'g'));
    for (const [x, y, r] of [[2.2, 9.6 - fl, 0.7], [5, 7.6 - fl, 0.5], [1.4, 6 - fl, 0.4]]) P.dot(x, y, r, 'g');
  }

  // Hidra: sin alas, el cuerpo metido en el agua del lago y varios cuellos
  // largos de serpiente, cada uno a otra altura, con aletas y lengua bífida.
  function planHydra(P, o) {
    const fl = o.breath ? 0.8 : 0;
    const n = Math.max(2, Math.min(3, o.heads || 3));
    // v3.88.1: parada en el piso, con cuatro patas cortas (antes salía de un charco y no pegaba con el lugar)
    const GY = 29.5;
    const leg = (x, top, k, dir) => {
      P.line([[x, top], [x + dir * 0.9, GY - 2.2], [x + dir * 0.5, GY - 0.9]], 1.7, 1.4, k);
      P.ell(x + dir * 0.5 - 0.5, GY - 0.8, 1.7, 0.8, k);
      for (const dx of [-2, -1]) P.fine(x + dir * 0.5 + dx, GY - 0.5, 'a');
    };
    // patas de atrás (las del otro lado, más oscuras)
    leg(14.6, 25, 'b~', -1); leg(23.6, 25, 'b~', 1);
    // cola en el piso, que se enrosca atrás
    const tail = bez([25.4, 25], [30, 25.6], [31.6, 22.4], [29.6, 19.6], 12);
    P.line(tail, 2.4, 0.5, 'b');
    for (let i = 1; i < tail.length - 2; i += 2) { const [x, y] = tail[i]; P.poly([[x - 0.4, y - 0.8], [x + 1.4, y - 1.6], [x + 0.8, y + 0.2]], 'fn'); }
    // cuerpo
    P.ell(19, 23.6, 8, 4.2, 'b');
    for (const [x, y] of [[14.4, 19.8], [17.4, 19.4], [20.4, 19.6], [23.2, 20.4]]) P.poly([[x - 0.8, y + 0.6], [x + 0.4, y - 1.6], [x + 1, y + 0.6]], 'fn');
    if (o.moss) P.recolor(['b'], 'lf', (x, y) => { const h = ((Math.floor(x * 1.6) * 73856093) ^ (Math.floor(y * 1.6) * 19349663)) >>> 0; return y < 23 && h % 5 === 0; });
    // patas de adelante
    leg(12.4, 25.6, 'b', -1); leg(21.6, 25.8, 'b', 1);
    // cuellos y cabezas
    const heads = n === 3
      ? [{ base: [17.4, 20.4], c1: [17, 15], c2: [12, 15.4], hd: [8.4, 12.2], k: 'b~' }, { base: [14.6, 21.4], c1: [12.6, 18], c2: [8, 21.4], hd: [5, 19.4], k: 'b' }, { base: [19.4, 20.4], c1: [19.6, 12], c2: [16.4, 8], hd: [13.2, 5.6], k: 'b' }]
      : [{ base: [15, 21], c1: [12.6, 17], c2: [8.4, 18.6], hd: [5.6, 15.8], k: 'b' }, { base: [18.6, 20.4], c1: [18.8, 13], c2: [14.4, 9], hd: [10.6, 7], k: 'b' }];
    heads.forEach((H, idx) => {
      const sway = idx % 2 ? fl : -fl;
      const hd = [H.hd[0], H.hd[1] + sway];
      const neck = bez(H.base, H.c1, H.c2, [hd[0] + 1.6, hd[1] + 0.6], 14);
      P.line(neck, 2, 1.3, H.k);
      // panza del cuello
      neck.forEach(([x, y], i) => { if (i % 2 === 0 && i > 1) P.fine(x - 0.6, y + 0.7, 'c'); });
      const hx = hd[0], hy = hd[1], hk = H.k;
      P.ell(hx + 0.8, hy, 1.9, 1.5, hk);
      P.poly([[hx + 0.2, hy - 1.2], [hx - 3, hy - 0.4], [hx - 3.4, hy + 0.6], [hx - 2.6, hy + 1.3], [hx + 1, hy + 1.3]], hk);
      // aleta en la nuca
      P.poly([[hx + 1.2, hy - 1.2], [hx + 3.6, hy - 2.4], [hx + 3, hy - 0.6], [hx + 3.8, hy + 0.4], [hx + 2, hy + 0.6]], 'fn');
      // boca, lengua bífida
      P.line([[hx - 3, hy + 0.6], [hx + 0.4, hy + 0.7]], 0.15, 0.15, 'k');
      if (idx !== 0) { P.line([[hx - 3.2, hy + 0.7], [hx - 4.6, hy + 0.9]], 0.15, 0.15, 'r'); P.fine(hx - 4.9, hy + 0.5, 'r'); P.fine(hx - 4.9, hy + 1.2, 'r'); }
      P.fine(hx - 2.2, hy + 1, 't');
      // ojo
      P.ell(hx - 0.6, hy - 0.4, 0.6, 0.4, o.blink ? 'b~' : 'e');
      P.fine(hx - 2.8, hy - 0.2, 'k');
    });
  }

  const PLANS = {
    skyTitan: planSkyTitan, virus: planVirus, nightmare: planNightmare, unicorn: planUnicorn, shadow: planShadow, echo: planEcho, apparition: planApparition, damned: planDamned, // v3.58.0
    youngDragon: planYoungDragon, redDragon: planRedDragon, stormDragon: planStormDragon, emeraldDragon: planEmeraldDragon, hydra: planHydra, // v3.57.0
    wyvern: planWyvern, // v3.57.0
    elderDragon: planElderDragon, // v3.56.0
    magmaDragon: planMagmaDragon, // v3.54.0
    dino: planDino, ptero: planPtero, tank: planTank, core: planCore, // v3.38
    beast: planBeast, dragon: planDragon, bird: planBird, owl: planOwl, bat: planBat,
    spider: planSpider, scorpion: planScorpion, crab: planCrab, serpent: planSerpent,
    slime: planSlime, ghost: planGhost, elemental: planElemental, golem: planGolem,
    tree: planTree, eye: planEye, tentacle: planTentacle, tentacleArm: planTentacleArm, fish: planFish, turtle: planTurtle,
    humanoid: planHumanoid, cherub: planCherub, throne: planThrone, brain: planBrain, seraph: planSeraph, soulEater: planSoulEater, voidHorror: planVoidHorror, leviathan: planLeviathan, faerieDragon: planFaerieDragon, dreamDragon: planDreamDragon, starDragon: planStarDragon, // v3.53.2
    beetle: planBeetle, ant: planAnt, worm: planWorm, larva: planLarva, squid: planSquid, jelly: planJelly, moth: planMoth, drone: planDrone,
  };

  // ============================================================
  // Especies (los 78 enemigos del juego)
  // ============================================================

  const SPECIES = {

    devorador_almas: { plan: 'soulEater', p: { b: '#3a1a3a', c: '#5a2a5a', h: '#a03a6a', k: '#120612', t: '#f0e6d8', hl: '#f4ecd8', e: '#ffd040', g: '#a8f0ff' } }, // v3.53.6
    horror_vacio: { plan: 'voidHorror', p: { b: '#140e20', c: '#4a2a7a', hl: '#e8ffe8', e: '#3aff8a', k: '#050208', g: '#d8c8ff' } }, // v3.53.6

    serafin: { plan: 'seraph', p: { b: '#efe6e0', wg: '#f4eeea', w2: '#d6c2ba', rd: '#b04a3a', ld: '#9a6a62', hl: '#ffffff', e: '#2aa6b8', k: '#0a2a30' } }, // v3.53.8

    mente_colmena: { plan: 'brain', p: { b: '#d88aa8', h: '#7a2a4a', c: '#b0607a', cl: '#4a8a70', m: '#7a8a96', g: '#7affa0', e: '#40ff80', k: '#0c2a14', hl: '#eaffea', r: '#ff5a8a' } }, // v3.53.5

    trono: { plan: 'throne', p: { a: '#e0aa20', c: '#f8d860', wg: '#f4f4f8', w2: '#d4d6e2', g: '#fff3a0', e: '#2a5ad8', hl: '#ffffff', r: '#e03018', f: '#ffb020', k: '#5a1a08' } }, // v3.53.4

    querubin: { plan: 'cherub', p: { b: '#eee8de', h: '#bdb2a4', h2: '#d07a1a', c: '#f0dcb0', wg: '#f4f0ea', w2: '#d6cec4', ld: '#8a7a70', sk: '#e0cca4', li: '#e0aa50', ox: '#7a4a2a', eg: '#f4f0e6', bk: '#f0b020', a: '#e2b23a', e: '#5ad0c0', hl: '#ece4d0', t: '#e8dcc0', f: '#ff9a20' } }, // v3.53.2

    // ---------- v2.1: criaturas nuevas ----------
    escarabajo_minero: { plan: 'beetle', s: 0.9, p: { b: '#3a4a5a', c: '#7a9ab0', h: '#2a2a30', a: '#e0b050', e: '#ffcc33' }, o: { ore: true } },
    sapo_gigante: { plan: 'beast', s: 0.9, p: { b: '#5a7a2a', c: '#c8d070', a: '#e0e0a0', e: '#ffdd00' }, o: { len: 16, h: 7, leg: 3, legW: 2, head: 4.8, snout: 1.5, snoutH: 3.6, ears: 'none', tail: 'none', neck: 0, spots: true, jaw: 'open' } },
    hombre_lagarto: { plan: 'humanoid', p: { sk: '#4a8a4a', cl: '#6a4a2a', cl2: '#4a3020', h: '#2a5a2a', a: '#d0c060', m: '#b8b8c0', wd: '#5a3a1a', e: '#ffdd00' }, o: { size: 'medium', head: 'lizard', outfit: 'loincloth', weapon: 'spear', tail: 'lizard' } },
    grumete_pirata: { plan: 'humanoid', p: { sk: '#d8a07a', cl: '#e8e0d0', cl2: '#a02a2a', h: '#3a2414', m: '#c0c0c8', wd: '#5a3a1a', e: '#201510' }, o: { size: 'small', hat: 'bandana', outfit: 'rags', weapon: 'dagger' } },
    contrabandista: { plan: 'humanoid', p: { sk: '#c89070', cl: '#3a3a4a', cl2: '#222230', h: '#2a1a10', m: '#b0b0b8', wd: '#5a3a1a', e: '#201510' }, o: { size: 'medium', hat: 'hood', cloak: true, outfit: 'tunic', weapon: 'dagger', mask: true } },
    loro_pirata: { plan: 'bird', s: 0.82, p: { b: '#2aa04a', c: '#e03a2a', wg: '#2a6ad0', a: '#f0c030', e: '#101010' }, o: { beak: 'hook', chest: 'plain' } },
    pirata: { plan: 'humanoid', p: { sk: '#c8906a', cl: '#e6dcc8', cl2: '#2a4a8a', h: '#5a3a1a', m: '#c8d0da', wd: '#5a3a1a', a: '#d4a42c', e: '#201510' }, o: { size: 'medium', hat: 'bandana', beard: 'short', outfit: 'tunic', weapon: 'sword' } },
    ahogado: { plan: 'humanoid', p: { sk: '#7aa0a0', cl: '#3a5a5a', cl2: '#2a3a3a', h: '#2a4a3a', e: '#a0fff0' }, o: { size: 'medium', hair: 'messy', outfit: 'rags', weapon: 'none', eyes: 'glow' } },
    momia: { plan: 'humanoid', p: { sk: '#d8ccaa', cl: '#c8bc98', cl2: '#a89c78', h: '#c8bc98', e: '#60ff60' }, o: { size: 'medium', outfit: 'rags', weapon: 'none', eyes: 'glow' } },
    gusano_arena: { plan: 'worm', s: 1.04, p: { b: '#b08a50', c: '#e0c890', h: '#8a6a3a', a: '#f0e8d0', e: '#ff4020', r: '#c03020' } },
    // v3.31: cada uno con su forma (antes eran gusano, escorpión, fantasma…)
    larva_colmena: { plan: 'larva', p: { b: '#6a8a3a', c: '#c0e080', h: '#3a4a2a', a: '#e0ff90', e: '#ff40ff' } },
    sanguijuela_gigante: { plan: 'worm', p: { b: '#3a2a2a', c: '#6a4a3a', a: '#a05a3a', e: '#ff3030', r: '#a02020' }, o: { kind: 'leech' } },
    soldado_colmena: { plan: 'ant', p: { b: '#2a3a2a', c: '#5a7a4a', a: '#c0ff40', e: '#ff40ff', g: '#a0ffb0' }, o: { wings: true } },
    medusa_abisal: { plan: 'jelly', p: { b: '#8a5ac8', c: '#e0b8ff', a: '#c080e0', e: '#ffffff' } },
    dron: { plan: 'drone', s: 0.9, p: { m: '#9aa4b4', a: '#40e0ff', e: '#ff3030' } },
    elem_rayo: { plan: 'elemental', p: { b: '#3a4a7a', c: '#fff070', f: '#ffffff', e: '#ffffff' }, o: { kind: 'storm' } },
    fuego_fatuo: { plan: 'elemental', s: 0.7, p: { b: '#2a8a6a', c: '#9affc0', f: '#f0fff8', e: '#103a2a' }, o: { kind: 'wisp' } },
    hada_traviesa: { plan: 'humanoid', p: { sk: '#f0d8f0', h: '#f0a0e0', cl: '#a0e0d0', cl2: '#70c0b0', a: '#fff0a0', wg: '#d0f0ff', g: '#9af0d0', e: '#7a3ac8' }, o: { size: 'tiny', hair: 'long', outfit: 'leaves', wings: 'feather', pose: 'cast' } },
    polilla_onirica: { plan: 'moth', s: 0.9, p: { b: '#9a8ad0', c: '#d0c8f0', wg: '#b0a0e8', a: '#f0e0a0', e: '#9af0d0' } },
    yeti: { plan: 'humanoid', p: { sk: '#c8d4e0', h: '#f2f4f8', c: '#9aa8bc', cl: '#e8ecf2', a: '#b8c4d4', wd: '#6a7a8a', e: '#3a6ac8' }, o: { size: 'large', head: 'beast', hair: 'wild', outfit: 'fur', furry: true, claws: true, mouth: 'fangs', weapon: 'none' } },
    // v3.81: los simios de la Isla Calavera
    gorrak: { plan: 'humanoid', s: 1.08, p: { sk: '#3a2c26', h: '#1e1612', c: '#6a5a50', cl: '#241a16', cl2: '#241a16', a: '#8a7060', wd: '#4a3a2a', t: '#f0e0b0', e: '#ffb020' }, o: { size: 'huge', head: 'beast', hair: 'none', outfit: 'fur', furry: true, claws: true, mouth: 'fangs', weapon: 'none', brows: true, eyes: 'glow' } },
    simio_cresta: { plan: 'humanoid', p: { sk: '#4a4a4e', h: '#d8d8e0', c: '#7a7a80', cl: '#3a3a3e', cl2: '#3a3a3e', a: '#c8c8d0', wd: '#5a4a3a', e: '#ffcc33' }, o: { size: 'large', head: 'beast', hair: 'wild', outfit: 'fur', furry: true, claws: true, mouth: 'fangs', weapon: 'none' } },
    leviatan: { plan: 'leviathan', p: { b: '#1c4450', h: '#12303a', c: '#2e6a6c', a: '#4a8a84', e: '#ff5a1e', k: '#08141a', t: '#e0e8dc', g: '#cfeee6' } }, // v3.53.13
    leon: { plan: 'beast', p: { b: '#d0a050', c: '#ecd090', h: '#8a4a1a', a: '#2a1a10', e: '#ffcc33' }, o: { len: 18, h: 9, leg: 5.5, legW: 1.6, head: 4.4, snout: 2.4, ears: 'round', mane: 'lion', tail: 'thin', tailTip: 'h', neck: 1 } },
    panda: { plan: 'beast', p: { b: '#f2f2ee', c: '#f2f2ee', h: '#26262a', a: '#e8e0d0', e: '#101010' }, o: { len: 19, h: 11, leg: 4.5, legW: 2.3, head: 4.8, snout: 2.4, snoutH: 2.6, ears: 'round', tail: 'short', neck: 0, headLow: true, legKey: 'h', earKey: 'h', eyePatch: 'h' } },
    profundo: { plan: 'humanoid', p: { sk: '#3a7a7a', h: '#1a4a4a', cl: '#2a5a5a', cl2: '#1a3a3a', a: '#8ac0b0', hl: '#e8f0d0', m: '#a0b0b0', wd: '#4a3a2a', e: '#101010' }, o: { size: 'medium', head: 'fish', outfit: 'loincloth', weapon: 'trident', claws: true } },
    grifo: { plan: 'beast', p: { b: '#c89a4a', c: '#f2ead8', h: '#f2ead8', wg: '#8a5a2a', a: '#f0c030', e: '#ffcc33' }, o: { len: 18, h: 9, leg: 5.5, legW: 1.5, head: 3.8, snout: 0, beak: true, ears: 'pointy', mane: 'horse', wings: 'feather', tail: 'thin', tailTip: 'b', claws: true, neck: 2 } },
    kitsune: { plan: 'beast', s: 0.9, dx: -3, p: { b: '#f4ecdc', c: '#ffffff', a: '#c83a2a', e: '#ff6a20' }, o: { len: 16, h: 7.5, leg: 4.5, legW: 1.3, head: 3.9, snout: 4, snoutH: 2.3, ears: 'pointy', tail: 'plume', tailTip: 'a', tails: 1, tailRoom: 3.5, neck: 1.5, eyes: 'glow' } },
    kyubi: { plan: 'beast', s: 0.98, dx: -3.5, p: { b: '#f4ecdc', c: '#ffffff', a: '#c83a2a', e: '#ff6a20' }, o: { len: 16, h: 7.5, leg: 4.5, legW: 1.3, head: 3.9, snout: 4, snoutH: 2.3, ears: 'pointy', tail: 'plume', tailTip: 'a', tails: 9, tailRoom: 3.5, neck: 1.5, eyes: 'glow' } }, // v3.8: la de nueve colas
    cthulhu: { plan: 'humanoid', p: { sk: '#3a6a4a', h: '#1a3a2a', cl: '#1a2a20', cl2: '#0e1a14', wg: '#2a3a2e', a: '#6a8a5a', e: '#e0ff60' }, o: { size: 'huge', head: 'octopus', wings: 'bat', outfit: 'none', claws: true, weapon: 'none' } },
    unicornio: { plan: 'unicorn', s: 1, p: { b: '#eef0fc', c: '#fbe4f6', h: '#a8d4fa', a: '#f6c844', e: '#2a40c8', o: '#8a93e0', r: '#f4c0e4' } }, // v3.106: forma de caballo
    ciervo_astral: { plan: 'beast', s: 0.96, p: { b: '#c8d0f0', c: '#ffffff', a: '#9af0d0', e: '#3a6ac8' }, o: { len: 16, h: 9, leg: 7, legW: 1.2, head: 3.6, snout: 3.4, snoutH: 2.4, ears: 'pointy', tail: 'thin', neck: 3, horns: 'goat' } },
    pesadilla: { plan: 'nightmare', s: 1, p: { b: '#3a2a5a', c: '#8a6ac0', e: '#ff3a6a', t: '#d0c0f0' } }, // v3.58.0: caballo de humo
    // v3.58.0: dibujos propios para los que parecían fantasmas
    titan_celeste: { plan: 'skyTitan', s: 1, p: { b: '#e8e0d0', c: '#ffffff', a: '#e0c060', cl: '#5a7ad0', sky: '#3a5ab0', e: '#80d8ff', g: '#fff0a0' } },
    virus_ia: { plan: 'virus', s: 1, p: { b: '#2aa050', c: '#80ffa0', a: '#c0ffd0', e: '#ffffff', g: '#60ff90', k: '#0a1a10' } },
    sombra_viviente: { plan: 'shadow', s: 1, p: { b: '#1a1420', c: '#7a6a9a', e: '#c090ff' } },
    eco_vacio: { plan: 'echo', s: 1, p: { b: '#1a1426', c: '#4a3a6a', e: '#c090ff', t: '#d8d0f0' } },
    durmiente: { plan: 'humanoid', p: { sk: '#a8e0b8', h: '#6a7a60', cl: '#5a9a78', cl2: '#3a6a50', a: '#d8f0e0', g: '#e8fff0', e: '#e8fff0' }, o: { size: 'medium', hair: 'messy', hat: 'gnome', outfit: 'rags', pose: 'forward', weapon: 'none', sleep: true, blink: true } },
    esqueleto_pirata: { plan: 'humanoid', p: { t: '#e8e0c8', cl: '#5a4a3a', cl2: '#8a1a1a', m: '#a0a8b0', wd: '#5a3a1a', e: '#60c0ff' }, o: { size: 'medium', body: 'skeleton', head: 'skull', hat: 'bandana', weapon: 'sword' } },
    contramaestre: { plan: 'humanoid', p: { sk: '#b8805a', cl: '#6a3a2a', cl2: '#2a2a2a', h: '#2a1a12', m: '#a8b0ba', wd: '#5a3a1a', a: '#d4a42c', e: '#201510' }, o: { size: 'large', hat: 'bandana', beard: 'long', outfit: 'tunic', weapon: 'axe', brows: true } },
    capitan_pirata: { plan: 'humanoid', p: { sk: '#d0986e', h: '#141010', cl: '#7a1a1a', cl2: '#1a1418', a: '#d4a42c', t: '#e8e0c8', m: '#c8d0da', wd: '#5a3a1a', e: '#201510' }, o: { size: 'medium', hat: 'tricorn', patch: true, beard: 'long', outfit: 'suit', cloak: true, weapon: 'sword', weapon2: 'gun' } },
    huargo: { plan: 'beast', s: 1, p: { b: '#4a4a5a', c: '#7a7a8a', a: '#e0e0e0', e: '#ffcc33' }, o: { len: 18, h: 9, leg: 5.5, legW: 1.7, head: 4.4, snout: 4.4, ears: 'pointy', tail: 'bushy', jaw: 'open', neck: 2 } },
    bruja: { plan: 'humanoid', p: { sk: '#a8c090', h: '#3a3a3a', cl: '#2a2a3a', cl2: '#1a1a24', a: '#8a6a3a', wd: '#4a3a2a', g: '#a060ff', e: '#a0ff60' }, o: { size: 'medium', hat: 'wizard', hair: 'long', nose: 'long', outfit: 'robe', lower: 'robe', weapon: 'staff', pose: 'cast' } },
    centauro: { plan: 'humanoid', p: { sk: '#c8906a', h: '#5a3a1a', cl: '#8a6a3a', cl2: '#6a4a2a', a: '#c9a24a', m: '#c0c0c8', wd: '#6a4a2a', e: '#201510' }, o: { size: 'large', hair: 'long', beard: 'short', outfit: 'fur', weapon: 'bow' } },
    murcielago_vampiro: { plan: 'bat', s: 0.95, p: { b: '#3a0a14', c: '#8a1a2a', wg: '#5a0a1a', a: '#e0e0e0', e: '#ff2020' } },
    siervo_sangre: { plan: 'humanoid', p: { sk: '#c8c0c8', h: '#3a2a2a', cl: '#4a2a2a', cl2: '#2a1a1a', m: '#a0a0a8', wd: '#5a3a1a', e: '#ff3030' }, o: { size: 'medium', hair: 'messy', outfit: 'rags', weapon: 'dagger', mouth: 'fangs', eyes: 'glow' } },
    noble_vampira: { plan: 'humanoid', p: { sk: '#ece6f0', h: '#f0eef4', cl: '#5a0a1a', cl2: '#1a0a12', a: '#d4af37', g: '#ff3050', e: '#ff1a2a', m: '#c0c0c8' }, o: { size: 'medium', hair: 'long', outfit: 'dress', cloak: true, mouth: 'fangs', eyes: 'glow', weapon: 'whip' } },
    bestia_sangre: { plan: 'beast', s: 1.05, p: { b: '#4a0e16', c: '#8a2a2a', a: '#e0e0e0', e: '#ff2020' }, o: { len: 18, h: 9, leg: 5.5, legW: 1.8, head: 4.6, snout: 4.2, ears: 'pointy', tail: 'bushy', jaw: 'open', eyes: 'glow', neck: 2 } },
    draconido_salvaje: { plan: 'humanoid', p: { sk: '#3a7a4a', cl: '#6a4a2a', cl2: '#4a3020', h: '#2a4a2a', a: '#e0d080', m: '#b0b0b8', wd: '#5a3a1a', e: '#ffdd00' }, o: { size: 'large', head: 'lizard', horns: 'small', outfit: 'loincloth', tail: 'lizard', weapon: 'spear' } },
    guiverno: { plan: 'wyvern', p: { b: '#6a7448', c: '#c4bc8a', a: '#e2dcc0', fn: '#8a4438', wg: '#76785e', w2: '#4e523c', wb: '#3a3c2a', wsee: '#5c6044', wsf: '#6e4a3c', e: '#ffd23a', t: '#f0e8d4', r: '#a0303a' } }, // v3.57.0: guiverno, dibujo propio
    // ---------- Tier 1 ----------
    cuervo: { plan: 'bird', s: 0.86, p: { b: '#2a2a38', c: '#3e3e56', wg: '#26263a', a: '#d9a030', e: '#ffd23f' }, o: { beak: 'short' } },
    murcielago: { plan: 'bat', s: 0.9, p: { b: '#5a3d5c', c: '#7a5a7a', wg: '#6e4466', a: '#3a2638', e: '#ff5050' } },
    rata: { plan: 'beast', s: 0.8, p: { b: '#7d6d5c', c: '#b7a48e', a: '#e6a6a6', e: '#ff4040' }, o: { len: 17, h: 8, leg: 3, legW: 1.4, head: 3.8, snout: 4.4, snoutH: 2.8, ears: 'round', tail: 'thin', neck: 0 } },
    buho: { plan: 'owl', s: 0.88, p: { b: '#8a6a40', c: '#e6d2a8', h: '#6a4a2a', a: '#e0a030', e: '#ffcc33' } },
    arana: { plan: 'spider', s: 0.92, p: { b: '#30242f', c: '#b03050', e: '#ff3030', a: '#d0d0d0' } },
    gato: { plan: 'beast', s: 0.84, p: { b: '#4a4a54', c: '#8a8a96', a: '#d07080', e: '#a0ff60' }, o: { len: 15, h: 7.5, leg: 5, legW: 1.3, head: 4, snout: 0, ears: 'cat', tail: 'up', stripes: true, neck: 1 } },
    zorro: { plan: 'beast', s: 0.88, p: { b: '#d0702a', c: '#f3e6d0', a: '#2a1a10', e: '#ffcc33' }, o: { len: 16, h: 7.5, leg: 4.5, legW: 1.3, head: 3.9, snout: 4.2, snoutH: 2.4, ears: 'pointy', tail: 'bushy', tailTip: 'c', neck: 1.5 } },
    perro_salvaje: { plan: 'beast', s: 0.92, p: { b: '#8a6a48', c: '#c8a878', e: '#ffcc33' }, o: { len: 16, h: 8, leg: 5.5, legW: 1.4, head: 4, snout: 4, ears: 'pointy', tail: 'up', spots: true, neck: 1.5, jaw: 'open' } },
    serpiente: { plan: 'serpent', s: 0.9, p: { b: '#4a8a3a', c: '#d8d070', a: '#2a5a20', e: '#ffdd00', r: '#e03030' } },
    halcon: { plan: 'bird', s: 0.92, p: { b: '#7a5a3a', c: '#efe6d0', wg: '#6a4a2a', a: '#f0b030', e: '#ffcc33' }, o: { beak: 'hook', wing: 'spread', chest: 'bars' } },
    kobold: { plan: 'humanoid', p: { sk: '#b8642e', cl: '#6a5a40', cl2: '#4a3a28', h: '#7a3a1a', a: '#8a6a3a', m: '#c0c0c8', wd: '#6a4a2a', e: '#ffee55' }, o: { size: 'tiny', head: 'lizard', horns: 'small', outfit: 'rags', weapon: 'spear', tail: 'lizard' } },
    rata_gigante: { plan: 'beast', s: 0.9, p: { b: '#5a4a40', c: '#8a7060', a: '#c08080', e: '#ff3030' }, o: { len: 19, h: 9.5, leg: 4, legW: 1.8, head: 4.6, snout: 4.6, snoutH: 3.2, ears: 'round', tail: 'thin', jaw: 'open', back: 'bristles', neck: 0 } },
    esqueleto: { plan: 'humanoid', p: { t: '#e8e0c8', m: '#9aa0a8', a: '#8a6a3a', wd: '#7a5a3a', e: '#60c0ff' }, o: { size: 'medium', body: 'skeleton', head: 'skull', weapon: 'sword', shield: 'round' } },

    // ---------- Tier 2 ----------
    goblin: { plan: 'humanoid', p: { sk: '#6a9a3a', cl: '#6a4a2a', cl2: '#4a3a28', h: '#2a2a1a', a: '#8a6a3a', m: '#b0b0b8', e: '#ffdd33' }, o: { size: 'small', ears: 'goblin', nose: 'big', mouth: 'grin', outfit: 'rags', weapon: 'dagger', eyes: 'color', brows: true } },
    lobo: { plan: 'beast', p: { b: '#7a8290', c: '#d0d4d8', h: '#5c646e', e: '#ffcc33' }, o: { len: 17, h: 8.5, leg: 6, legW: 1.5, head: 4.3, snout: 4.6, snoutH: 2.8, ears: 'pointy', tail: 'bushy', neck: 1.5, jaw: 'open' } },
    jabali: { plan: 'beast', p: { b: '#5a4030', c: '#7a5a40', h: '#2a1a10', a: '#f0e8d0', e: '#ff6020' }, o: { len: 18, h: 10, leg: 4, legW: 1.7, head: 4.8, snout: 3.2, snoutH: 3.6, ears: 'small', tail: 'curl', back: 'bristles', horns: 'tusks', feet: 'hoof', headLow: true, muzzle: false } },
    zombi: { plan: 'humanoid', p: { sk: '#7a9a6a', cl: '#5a4a6a', cl2: '#3a3448', h: '#2a2a20', a: '#4a3a2a', e: '#ff4040' }, o: { size: 'medium', pose: 'forward', outfit: 'rags', mouth: 'teeth', hair: 'messy', eyes: 'glow' } },
    slime: { plan: 'slime', s: 0.9, p: { b: '#50c050', c: '#9ae890', k: '#103010' } },
    tortuga: { plan: 'turtle', s: 0.95, p: { b: '#6a8a4a', c: '#8a6a30', a: '#5a4020', e: '#101010' } },
    aguila: { plan: 'bird', p: { b: '#5a3a20', c: '#7a5a3a', h: '#f2ece0', wg: '#4a2c16', a: '#f0c030', e: '#ffcc33' }, o: { beak: 'hook', wing: 'spread', headKey: 'h' } },
    escorpion: { plan: 'scorpion', s: 0.95, p: { b: '#a07030', c: '#c89048', a: '#3a2408', e: '#ff3030' } },
    bandido: { plan: 'humanoid', p: { sk: '#d8a880', cl: '#6a4a3a', cl2: '#2e2626', h: '#3a2414', a: '#2a1a10', m: '#b8b8c0', wd: '#5a3a1a', e: '#201510' }, o: { size: 'medium', hat: 'hood', mask: true, outfit: 'tunic', weapon: 'dagger', cloak: true } },
    fantasma: { plan: 'ghost', s: 0.95, p: { b: '#a8c0d8', c: '#e2ecf8', k: '#203040', e: '#80e0ff' } },
    diablillo: { plan: 'humanoid', p: { sk: '#c03a2a', cl: '#5a1a1a', a: '#f0d080', wg: '#7a2a2a', h: '#2a0a0a', m: '#b0b0b8', wd: '#3a1a10', e: '#ffee00' }, o: { size: 'tiny', horns: 'small', wings: 'bat', tail: 'demon', outfit: 'none', mouth: 'grin', weapon: 'trident', eyes: 'glow' } },
    arpia: { plan: 'humanoid', p: { sk: '#d8b0a0', h: '#5a2a4a', wg: '#9a6a8a', cl: '#7a4a6a', cl2: '#5a3a4a', a: '#e0c040', e: '#ffee00' }, o: { size: 'medium', wings: 'feather', hair: 'wild', outfit: 'feathers', legs: 'bird', claws: true, eyes: 'glow' } },
    hobgoblin: { plan: 'humanoid', p: { sk: '#c07030', cl: '#5a3a2a', cl2: '#3a2a1a', m: '#8a929c', h: '#2a1a10', a: '#8a6a3a', wd: '#5a3a1a', e: '#ffee00' }, o: { size: 'large', outfit: 'armor', hat: 'helmet', ears: 'goblin', weapon: 'sword', shield: 'kite', eyes: 'glow' } },

    // ---------- Tier 3 ----------
    necrofago: { plan: 'humanoid', p: { sk: '#8a8a9a', cl: '#4a3a3a', cl2: '#2a2222', h: '#3a3a44', a: '#d0c8b0', e: '#ffcc00' }, o: { size: 'medium', pose: 'forward', outfit: 'rags', mouth: 'fangs', claws: true, ears: 'goblin', eyes: 'glow' } },
    cangrejo: { plan: 'crab', s: 0.9, p: { b: '#d04a2a', c: '#f08a5a', a: '#f0c0a0', e: '#201010' } },
    orco: { plan: 'humanoid', p: { sk: '#5a8a3a', cl: '#6a5a4a', cl2: '#3a3a3a', m: '#a0a0a8', h: '#1a1a1a', a: '#8a6a3a', wd: '#5a3a1a', e: '#ff3030' }, o: { size: 'large', mouth: 'tusks', hair: 'mohawk', outfit: 'loincloth', weapon: 'axe', brows: true } },
    oso: { plan: 'beast', p: { b: '#6a4a2a', c: '#9a7a5a', a: '#e8e0d0', e: '#1a0a0a' }, o: { len: 21, h: 12, leg: 5, legW: 2.4, head: 5, snout: 3.2, snoutH: 3.2, ears: 'round', tail: 'short', hump: true, claws: true, neck: 0, headLow: true } },
    banshee: { plan: 'ghost', p: { b: '#c8d0e0', c: '#eef2fa', h: '#e2e8f4', k: '#302040', e: '#ff5080' }, o: { hair: true, scream: true } },
    drow: { plan: 'humanoid', p: { sk: '#4a4a6a', h: '#f0f0ff', cl: '#2a1a3a', cl2: '#1a1028', m: '#c0b0ff', a: '#a080ff', e: '#ff4040' }, o: { size: 'medium', ears: 'elf', hair: 'long', outfit: 'tunic', cloak: true, weapon: 'dagger', weapon2: 'dagger', eyes: 'glow' } },
    gargola: { plan: 'humanoid', p: { sk: '#7a7a80', a: '#5a5a62', wg: '#66666e', cl: '#5a5a60', h: '#4a4a52', e: '#ff6020' }, o: { size: 'medium', horns: 'curved', wings: 'bat', outfit: 'none', claws: true, tail: 'demon', mouth: 'fangs', eyes: 'glow' } },
    sirena: { plan: 'humanoid', p: { sk: '#a8dccc', h: '#2a8aa0', cl: '#2a7a9a', a: '#f0e0a0', m: '#e0d080', wd: '#c0a050', e: '#203040' }, o: { size: 'medium', hair: 'long', lower: 'fishtail', outfit: 'shell', weapon: 'trident' } },
    driade: { plan: 'humanoid', p: { sk: '#a6c078', h: '#3a903a', cl: '#4a8a3a', a: '#f0a0c0', e: '#a0ff60' }, o: { size: 'medium', hair: 'leaves', outfit: 'leaves', eyes: 'glow', pose: 'cast' } },
    salamandra: { plan: 'beast', s: 1, p: { b: '#d05020', c: '#f0a030', f: '#ffd040', r: '#ff2020', e: '#ffee00' }, o: { len: 20, h: 6.5, leg: 3, legW: 1.4, low: true, head: 3.6, snout: 3, ears: 'none', tail: 'lizard', back: 'flames', neck: 0.5 } },
    osgo: { plan: 'humanoid', p: { sk: '#8a6a3a', h: '#5a3a1a', c: '#b08a5a', cl: '#5a4a3a', a: '#6a5a4a', wd: '#4a2a12', e: '#ffcc00' }, o: { size: 'large', head: 'beast', ears: 'round', hair: 'wild', outfit: 'fur', weapon: 'club', furry: true, eyes: 'glow' } },
    ogro: { plan: 'humanoid', p: { sk: '#b0a070', cl: '#6a5030', cl2: '#4a3020', h: '#3a2a1a', a: '#8a6a3a', wd: '#6a4a2a', e: '#ff3030' }, o: { size: 'huge', outfit: 'loincloth', weapon: 'club', mouth: 'teeth', belly: true, hair: 'messy', brows: true } },
    mago_oscuro: { plan: 'humanoid', p: { sk: '#c8b0a0', cl: '#3a2a5a', cl2: '#241838', a: '#d0b060', wd: '#5a3a2a', g: '#ff40ff', e: '#ff40ff' }, o: { size: 'medium', hat: 'hood', lower: 'robe', outfit: 'robe', weapon: 'staff', eyes: 'glow' } },
    nigromante: { plan: 'humanoid', p: { sk: '#a0b0a0', cl: '#232328', cl2: '#141418', a: '#e8e0c8', wd: '#3a3a3a', t: '#e0dac8', g: '#60ff60', e: '#60ff60' }, o: { size: 'medium', hat: 'hood', lower: 'robe', outfit: 'robe', weapon: 'staff-skull', eyes: 'glow' } },
    tiburon: { plan: 'fish', p: { b: '#6a7a8a', c: '#e0e8f0', e: '#101820' } },
    licantropo: { plan: 'humanoid', p: { sk: '#5a4a3a', c: '#9a8a7a', h: '#3a2a1a', cl: '#4a3a5a', a: '#e8e0d0', e: '#ff3030' }, o: { size: 'large', head: 'wolf', outfit: 'fur', claws: true, furry: true } },
    minotauro: { plan: 'humanoid', p: { sk: '#7a4a2a', c: '#a07050', cl: '#5a3a2a', a: '#e0d0b0', m: '#a0a0a8', wd: '#5a3a1a', e: '#ff3030' }, o: { size: 'large', head: 'bull', outfit: 'loincloth', weapon: 'greataxe', ring: true } },
    troll: { plan: 'humanoid', p: { sk: '#5a7a6a', h: '#3a4a2a', cl: '#4a3a2a', a: '#5a4a3a', wd: '#5a4a3a', e: '#ffcc00' }, o: { size: 'huge', hair: 'wild', mouth: 'tusks', outfit: 'loincloth', weapon: 'club', nose: 'long', ears: 'goblin', eyes: 'glow' } },

    // ---------- Tier 4-10 ----------
    ettin: { plan: 'humanoid', p: { sk: '#a08060', h: '#4a3a2a', cl: '#5a4a3a', cl2: '#3a2a1a', a: '#6a5a4a', wd: '#5a3a1a', e: '#ff3030' }, o: { size: 'huge', heads: 2, outfit: 'loincloth', weapon: 'club', hair: 'messy', mouth: 'teeth' } },
    ent: { plan: 'tree', p: { b: '#5a4030', a: '#3a7a3a', c: '#6aaa4a', e: '#ffcc00' } },
    brightwing: { plan: 'faerieDragon', s: 0.92, p: { b: '#4fb88a', h: '#2f8a70', c: '#e2d6a0', e: '#ffc21a', w1: '#5fd4f0', w2: '#8a5ae0', w3: '#d04ab8', w4: '#ff8a2a', v: '#2a1a40', wsee: '#8ac4c0', pl: '#a8488e', tl: '#e8a458', ts: '#6a3020', m2: '#f06a98', mo: '#4a1830', g: '#fff0a0', t: '#f4f0e0' } }, // v3.54.3: Alafeliz de perfil, estilo Nemora
    tentaculo: { plan: 'squid', s: 0.94, p: { b: '#8a3a6a', c: '#c06a9a', e: '#ffee00' } },
    medusa: { plan: 'humanoid', p: { sk: '#8ab07a', h: '#3a7a3a', b: '#4a8a4a', c: '#c8d088', cl: '#6a4a2a', a: '#d0c060', wd: '#6a4a2a', e: '#ffee00' }, o: { size: 'medium', hair: 'snakes', lower: 'serpent', weapon: 'bow', outfit: 'tunic', eyes: 'glow' } },
    espectro: { plan: 'ghost', p: { b: '#6a6a8a', c: '#9a9ab8', cl: '#24243a', e: '#ff2040' }, o: { hood: true } },
    sucubo: { plan: 'humanoid', p: { sk: '#c06080', h: '#2a1020', cl: '#5a2a4a', wg: '#4a2a4a', a: '#f0d0f0', e: '#ff80ff' }, o: { size: 'medium', horns: 'curved', wings: 'bat', tail: 'demon', hair: 'long', outfit: 'dress', eyes: 'glow' } },
    elem_arcano: { plan: 'elemental', p: { b: '#6a40c0', c: '#b090ff', f: '#f0e8ff', e: '#ffffff' }, o: { kind: 'arcane' } },
    // v3.9: el camino de la Torre del Mago
    aprendiz_renegado: { plan: 'humanoid', p: { sk: '#e0c0a0', cl: '#2a5a8a', cl2: '#1a3a5a', a: '#e0c060', wd: '#6a4a2a', g: '#7ad8ff', e: '#7ad8ff', h: '#5a3a20' }, o: { size: 'medium', hat: 'hood', lower: 'robe', outfit: 'robe', weapon: 'staff' } },
    chispa_arcana: { plan: 'elemental', s: 0.62, p: { b: '#2a8ad0', c: '#7ad8ff', f: '#f0fbff', e: '#ffffff' }, o: { kind: 'arcane' } },
    vampiro: { plan: 'humanoid', p: { sk: '#e0e0e8', h: '#1a1a1a', cl: '#24121a', cl2: '#7a1020', a: '#c0c0c0', e: '#ff2020' }, o: { size: 'medium', hair: 'slick', mouth: 'fangs', outfit: 'suit', cloak: true, eyes: 'glow' } },
    elem_fuego: { plan: 'elemental', p: { b: '#e04a10', c: '#ffa030', f: '#fff0a0', e: '#fff8c0' }, o: { kind: 'fire' } },
    naga: { plan: 'humanoid', p: { sk: '#3a8a8a', b: '#3a8a8a', c: '#c0e0a0', h: '#1a4a4a', m: '#c0c0a0', a: '#d0b050', wd: '#7a6a3a', cl: '#2a5a5a', e: '#ffdd00' }, o: { size: 'medium', head: 'lizard', lower: 'serpent', weapon: 'trident', outfit: 'none', loin: true } },
    elem_hielo: { plan: 'elemental', p: { b: '#7ab8ea', c: '#cfeeff', f: '#ffffff', e: '#1a3a6a' }, o: { kind: 'ice' } },
    manticora: { plan: 'beast', p: { b: '#c08040', c: '#e0b070', h: '#8a4a20', wg: '#7a3a2a', a: '#2a1a10', e: '#ff3030' }, o: { len: 18, h: 9, leg: 5.5, legW: 1.6, head: 4.4, snout: 1.6, ears: 'round', mane: 'lion', wings: 'bat', tail: 'stinger', jaw: 'open', neck: 1 } },
    serp_marina: { plan: 'serpent', p: { b: '#2a6a9a', c: '#80c0d0', a: '#a0e0f0', e: '#ffee00', r: '#ff6060' }, o: { fin: true, big: true } },
    golem: { plan: 'golem', p: { b: '#8a8a80', c: '#a0a094', g: '#60c0ff', e: '#60c0ff' } },
    golem_tinta: { plan: 'golem', s: 0.85, p: { b: '#1e2a4a', c: '#34466e', g: '#7ad8ff', e: '#b0f0ff' } }, // v3.9
    aparicion: { plan: 'apparition', p: { b: '#4a5a4a', c: '#8aa08a', a: '#c8c8b0', h: '#141a14', e: '#a0ff60' } }, // v3.58.0: dibujo propio
    alma_condenada: { plan: 'damned', p: { b: '#5a2a2a', c: '#a05a4a', h: '#1a0e0e', m: '#8a8a96', e: '#ffcc40', f: '#ff7a20' } }, // v3.58.0
    fenix: { plan: 'bird', p: { b: '#e05020', c: '#ffc040', wg: '#ff7030', a: '#ffee80', f: '#ffd040', e: '#ffffff' }, o: { wing: 'spread', crest: true, tail: 'flame' } },
    contemplador: { plan: 'eye', p: { b: '#8a3a5a', c: '#b05a7a', t: '#f0e8e0', e: '#40ff80' } },
    quimera: { plan: 'beast', p: { b: '#a07a4a', c: '#d0b080', h: '#6a4a2a', wg: '#f0ece0', a: '#e0d0a8', e: '#ffcc00', e2: '#e03020', gt: '#8aa2aa', sn: '#6a9a3a' }, o: { snakeKey: 'sn', len: 18, h: 9, leg: 5.5, legW: 1.6, head: 4.4, snout: 2.2, ears: 'round', mane: 'lion', back: 'bristles', wings: 'feather', wingSize: 0.8, tail: 'snake', goatHead: true, jaw: 'open', fangs: true, neck: 1 } },
    golem_lava: { plan: 'golem', p: { b: '#4a3030', c: '#2a1a1a', g: '#ff7020', f: '#ffb030', e: '#ffcc00' }, o: { lava: true } },
    ciclope: { plan: 'humanoid', p: { sk: '#c0a080', cl: '#6a5040', cl2: '#4a3020', h: '#5a3a1a', a: '#8a6a3a', wd: '#6a4a2a', e: '#3070ff' }, o: { size: 'huge', head: 'cyclops', outfit: 'loincloth', weapon: 'club', mouth: 'teeth' } },
    cab_muerte: { plan: 'humanoid', p: { m: '#3a3a46', cl: '#5a0a14', cl2: '#2a0a10', a: '#b0a070', t: '#d8d0c0', e: '#ff2020' }, o: { size: 'large', outfit: 'armor', hat: 'helmet-full', weapon: 'bigsword', cloak: true, shield: 'kite', tabard: true } },
    dragon_joven: { plan: 'youngDragon', p: { b: '#e0702a', c: '#ffd27a', a: '#fff0c8', wg: '#f0a040', w2: '#a8481a', wb: '#8a3410', wsee: '#d88a40', e: '#3a9a3a', hl: '#ffffff', t: '#ffffff', n: '#9a9aa4' } }, // v3.57.0: dibujo propio
    dragon_rojo: { plan: 'redDragon', p: { b: '#a8261a', c: '#f0b45a', a: '#f0e4c8', wg: '#d24a2c', w2: '#6e1a10', wb: '#4a0e08', wsee: '#b0402a', wsf: '#c8806a', e: '#ffee44', f: '#ff8a1a', g: '#fff27a', t: '#ffffff' } }, // v3.57.0
    dragon_tormenta: { plan: 'stormDragon', p: { b: '#3a4e7a', c: '#9ab4d8', a: '#dce8f8', fn: '#eef4ff', wg: '#4a5e8a', w2: '#2a3658', wb: '#1e2640', wsee: '#4e6290', n: '#5a6274', g: '#fff27a', t: '#ffffff' } }, // v3.57.0
    dragon_esmeralda: { plan: 'emeraldDragon', p: { b: '#1e8a5a', c: '#a8e0b0', a: '#e8f0d8', wg: '#2aa86a', wb: '#0e5a36', gm: '#5affb0', hl: '#e8fff0', e: '#7affc8', g: '#9affc0' } }, // v3.57.0
    hidra_primordial: { plan: 'hydra', p: { b: '#3a5a2a', c: '#9ab060', a: '#d0d0b0', fn: '#6a8a3a', lf: '#7aa83a', w: '#2a5a7a', e: '#ffcc30', r: '#d04050', g: '#a8e0ff' }, o: { heads: 2, moss: true } }, // v3.57.0
    archimago: { plan: 'humanoid', p: { sk: '#e0c8b0', h: '#e8e8e8', cl: '#2a3a8a', cl2: '#1a2a6a', a: '#d0b060', wd: '#6a4a2a', g: '#80c0ff', e: '#1a1a3a' }, o: { size: 'medium', hat: 'wizard', beard: 'long', lower: 'robe', outfit: 'robe', weapon: 'staff' } },
    lich: { plan: 'humanoid', p: { t: '#d8d0b8', sk: '#d8d0b8', cl: '#2a1a3a', cl2: '#1a1028', a: '#d0b050', wd: '#3a2a3a', g: '#60ff90', e: '#60ff90' }, o: { size: 'medium', head: 'skull', hat: 'crown', lower: 'robe', outfit: 'robe', weapon: 'staff', cloak: true } },
    senor_vampiro: { plan: 'humanoid', p: { sk: '#e8e0f0', h: '#e6e2ee', cl: '#1a0a12', cl2: '#8a1020', a: '#d4af37', g: '#ff3050', e: '#ff1010' }, o: { size: 'medium', hair: 'slick', mouth: 'fangs', outfit: 'suit', cloak: true, hat: 'crown', eyes: 'glow' } },
    demonio_mayor: { plan: 'humanoid', p: { sk: '#8a1a1a', cl: '#2a0a0a', wg: '#4a0a0a', a: '#2a2222', h: '#1a0505', m: '#5a5a5a', wd: '#2a1a1a', e: '#ffcc00' }, o: { size: 'huge', horns: 'big', wings: 'bat', tail: 'demon', outfit: 'loincloth', mouth: 'fangs', weapon: 'trident', eyes: 'glow' } },
    hidra: { plan: 'hydra', p: { b: '#2e7a5a', c: '#a8d0a8', a: '#d0d0c0', fn: '#8a4a7a', w: '#2a5a6a', e: '#ffee00', r: '#d04050', g: '#a8e0ff' }, o: { heads: 3 } }, // v3.57.0: dibujo propio
    balrog: { plan: 'humanoid', p: { sk: '#3a1a10', cl: '#2a0a05', wg: '#4a1a0a', a: '#1a0a05', f: '#ff8020', h: '#2a0a05', e: '#ffdd00' }, o: { size: 'huge', horns: 'big', wings: 'bat', hair: 'flame', weapon: 'whip', fire: true, outfit: 'none', eyes: 'glow', mouth: 'fangs' } },
    dragon_estelar: { plan: 'starDragon', dx: -1, p: { b: '#262c78', c: '#8a7ae0', a: '#f2c23a', fn: '#c25ad8', wg: '#5466d0', w2: '#2e2a80', wb: '#22206a', wsee: '#6a74d8', wsf: '#8a5ac0', n: '#5a2a9a', e: '#fff3b0', g: '#eaf4ff', f: '#ffd860', gm: '#5af0ff', mn: '#b8307e', r: '#5ae8ff', t: '#f4f0e0' } }, // v3.55.1: dragón estelar en la pose de Nemora
    ysera: { plan: 'dreamDragon', dx: -1, p: { b: '#4e9a4a', c: '#c8d89a', a: '#efe6c8', fn: '#9a5ab8', wg: '#9ee8b8', w2: '#5aa878', wb: '#3e7a48', wsee: '#7cc88c', wsf: '#9aa8c8', lf: '#8ad04a', fw: '#f4d8ec', fy: '#ffd84a', e: '#7af0ff', g: '#b8fff0', t: '#f4f0e0' } }, // v3.53.16: Nemora, dibujo propio
    dragon_anciano: { plan: 'elderDragon', p: { b: '#5a6880', c: '#ddd4c0', a: '#ece2c8', h: '#2a2832', wg: '#b8463a', w2: '#6e2620', wb: '#1a161c', wsee: '#7a4048', wsf: '#3a1c20', e: '#ffcc30', t: '#f0e8d4', d: '#1a1218', r: '#a0303a' } }, // v3.56.0: dragón anciano, dibujo propio
    kraken: { plan: 'tentacle', p: { b: '#6a2a4a', c: '#a04a7a', e: '#ffcc00' }, o: { big: true } },
    tentaculo_kraken: { plan: 'tentacleArm', p: { b: '#5a2a5a', c: '#d08ad0' } },
    alamuerte: { plan: 'magmaDragon', dx: -1, p: { b: '#443a36', c: '#6a4a3a', a: '#7a6a60', h: '#241e1c', wg: '#6a2418', w2: '#4a1a12', wb: '#2a1612', wsee: '#5a2a20', wsf: '#7a3a2a', f: '#ff6a12', g: '#ffd23a', e: '#ffb020', t: '#ecdcc0', k: '#1a0604' } }, // v3.54.4: Brasanegra como Nemora
    titan: { plan: 'humanoid', p: { sk: '#d8c8a0', h: '#e8e0d0', cl: '#6a6a8a', m: '#d4af37', a: '#d4af37', wd: '#6a4a2a', g: '#80c0ff', e: '#80c0ff' }, o: { size: 'huge', outfit: 'armor', beard: 'long', hair: 'long', hat: 'crown', weapon: 'hammer', eyes: 'glow' } },
    tarrasca: { plan: 'turtle', p: { b: '#6a5a3a', c: '#4a3a2a', a: '#c0b090', e: '#ff3030' }, o: { spikes: true, horns: true, big: true, fangs: true } },
  };

  // ---------- Personajes del jugador (9 razas) ----------
  const HEROES = {
    humano: { p: { sk: '#e2b08a', h: '#5a3a20', cl: '#3a5a8a', cl2: '#3a3040', a: '#8a6a3a', m: '#c0c8d0', wd: '#6a4a2a', e: '#2a1a10' }, o: { size: 'medium', hair: 'short', outfit: 'tunic', strap: 'wd~' } },
    elfo: { p: { sk: '#f0d4b4', h: '#ead070', cl: '#3a7a3a', cl2: '#4a3a2a', a: '#c0a040', m: '#d0d8e0', wd: '#7a5a3a', e: '#2a6a3a', g: '#70f0a0' }, o: { size: 'medium', hair: 'long', ears: 'elf', outfit: 'tunic', cloak: true, circlet: 'a' } },
    enano: { p: { sk: '#d8a080', h: '#b05a2a', cl: '#7a5a3a', cl2: '#4a3a2a', a: '#c0a040', m: '#a8b0b8', wd: '#6a4a2a', t: '#efe6d0', e: '#2a1a10' }, o: { size: 'small', hair: 'short', beard: 'long', hat: 'horned', outfit: 'tunic', defaultWeapon: 'axe', braids: true } },
    orco: { p: { sk: '#6a9a40', h: '#1a1a1a', cl: '#6a4a2a', cl2: '#3a3a3a', a: '#a0a0a8', m: '#b0b0b8', wd: '#5a3a1a', e: '#3a0a0a' }, o: { size: 'large', hair: 'mohawk', mouth: 'tusks', outfit: 'loincloth', brows: true, defaultWeapon: 'axe', pauldron: true } },
    mediano: { p: { sk: '#eab890', h: '#8a5a2a', cl: '#b0702a', cl2: '#5a6a3a', a: '#6a4a2a', m: '#c0c8d0', wd: '#6a4a2a', e: '#2a1a10' }, o: { size: 'small', hair: 'curly', outfit: 'tunic', defaultWeapon: 'dagger', boots: 'sk' } },
    gnomo: { p: { sk: '#f0c4a4', h: '#ececec', cl: '#4a5aa0', cl2: '#3a3050', a: '#c83a30', m: '#c0c8d0', wd: '#7a5a3a', g: '#80d0ff', e: '#2a2a6a' }, o: { size: 'tiny', hat: 'gnome', beard: 'short', outfit: 'tunic', defaultWeapon: 'wand', goggles: true } },
    alienigena: { p: { sk: '#9ac0a0', cl: '#5a4a8a', cl2: '#3a3a5a', a: '#c0c0c0', m: '#b0b8c8', g: '#70ff90', e: '#101010' }, o: { size: 'medium', head: 'alien', outfit: 'tunic', defaultWeapon: 'gun', gem: true } },
    robot: { p: { sk: '#a0a8b0', m: '#8a929c', cl: '#6a7280', cl2: '#4a5058', a: '#ffcc33', g: '#40e0ff', e: '#40e0ff', wd: '#5a5a5a' }, o: { size: 'medium', head: 'robot', outfit: 'armor', core: true } },
    draconido: { p: { sk: '#4a8a6a', cl: '#8a3a2a', cl2: '#4a3a2a', a: '#e8e0c0', m: '#b8b8c0', wd: '#5a3a1a', e: '#ffcc00' }, o: { size: 'medium', head: 'lizard', horns: 'small', outfit: 'tunic', tail: 'lizard', tailKey: 'sk', tailSpikes: true } },
    // v1.9.2: tres razas nuevas
    goliat: { p: { sk: '#8fa0b4', h: '#2a2a34', cl: '#6a4a32', cl2: '#3e3226', c: '#d8c8a0', a: '#c9a24a', m: '#c0c8d0', wd: '#5a3a1a', e: '#101820' }, o: { size: 'large', outfit: 'loincloth', hair: 'short', brows: true, defaultWeapon: 'hammer', tattoo: 'h' } },
    infernal: { p: { sk: '#c0483a', h: '#1e141a', cl: '#4a1e3e', cl2: '#2a1024', a: '#e8b040', m: '#c0c8d0', wd: '#4a2a1a', e: '#ffd040', g: '#ff8030' }, o: { size: 'medium', hair: 'long', horns: 'curved', tail: 'demon', outfit: 'robe', lower: 'robe', defaultWeapon: 'staff', eyes: 'color' } },
    angel: { p: { sk: '#f4dcc4', h: '#f0cc78', cl: '#f4efe2', cl2: '#cbc2ae', a: '#d4a42c', wg: '#ffffff', m: '#d8dce4', wd: '#8a6a3a', e: '#3a6ab8', g: '#ffe680' }, o: { size: 'medium', hair: 'long', wings: 'feather', hat: 'halo', outfit: 'robe', lower: 'robe', defaultWeapon: 'sword', wingFlap: 2, sparkles: [[[3, 9, 1], [28, 15]], [[29, 7, 1], [4, 16]]] } },
    // v3.0: tres razas nuevas
    vampiro: { p: { sk: '#ece4ee', h: '#1c1418', cl: '#6a0e1e', cl2: '#1e1016', a: '#d4af37', m: '#c8d0da', wd: '#3a2a2a', e: '#e02030', g: '#ff3040' }, o: { size: 'medium', hair: 'short', cloak: true, mouth: 'fangs', outfit: 'suit', eyes: 'glow', defaultWeapon: 'sword', collar: 'cl' } },
    minotauro: { p: { sk: '#9a6a42', c: '#c8a070', cl: '#4a5a2a', cl2: '#3a2a1a', a: '#e8dcc0', m: '#b0b0b8', wd: '#5a3a1a', e: '#2a1a10' }, o: { size: 'large', head: 'bull', outfit: 'loincloth', ring: true, defaultWeapon: 'greataxe', bracers: 'm' } },
    hada: { p: { sk: '#f6e0f2', h: '#ff9ad8', cl: '#9ae6d4', cl2: '#6cc4b0', a: '#fff0a0', wg: '#e0f6ff', g: '#b0f8e0', e: '#6a3ac8', m: '#d0d8e0', wd: '#8a6a3a' }, o: { size: 'tiny', hair: 'long', outfit: 'leaves', wings: 'feather', defaultWeapon: 'wand', wingFlap: 3, sparkles: [[[5, 8, 1], [26, 21], [9, 26]], [[27, 9, 1], [4, 20], [23, 27]]] } },
    // v3.3: tres razas nuevas
    licantropo: { p: { sk: '#6a5a4a', c: '#a8988a', h: '#3a2a1a', cl: '#5a4632', cl2: '#3a2a1a', a: '#e8e0d0', m: '#b0b0b8', wd: '#5a3a1a', e: '#ffcc33' }, o: { size: 'large', head: 'wolf', outfit: 'fur', claws: true, furry: true, defaultWeapon: 'dagger' } },
    elfo_oscuro: { p: { sk: '#6a5a8a', h: '#ececf4', cl: '#2a2238', cl2: '#1a1424', a: '#a080d0', m: '#c8d0da', wd: '#3a2a3a', e: '#e060e0', g: '#c080ff' }, o: { size: 'medium', hair: 'long', ears: 'elf', outfit: 'suit', cloak: true, eyes: 'glow', defaultWeapon: 'dagger', circlet: 'm' } },
    driade: { p: { sk: '#8aa060', h: '#4a8a3a', cl: '#6a4a2a', cl2: '#4a3a1a', a: '#e0b0d0', m: '#d0d8e0', wd: '#7a5a3a', e: '#3a6a2a', g: '#b0f070' }, o: { size: 'medium', hair: 'leaves', outfit: 'leaves', defaultWeapon: 'staff', blooms: [[-0.9, 0.1], [0.75, -0.85], [1.05, 0.5]] } },
  };

  // ============================================================
  // Elección automática para enemigos nuevos del editor
  // ============================================================

  function planFor(e) {
    const fam = e.family || [];
    const tags = e.tags || [];
    const has = (f) => fam.includes(f);
    if (has('dragon')) return { plan: 'dragon', o: {} };
    if (has('demon')) return { plan: 'humanoid', o: { size: tags.includes('small') ? 'tiny' : 'large', horns: 'curved', wings: 'bat', tail: 'demon', outfit: 'none', eyes: 'glow', mouth: 'fangs' } };
    if (has('construct')) return { plan: 'golem', o: {} };
    if (has('elemental')) return { plan: 'elemental', o: { kind: tags.includes('ice') ? 'ice' : tags.includes('fire') ? 'fire' : 'arcane' } };
    if (has('plant')) return { plan: 'tree', o: {} };
    if (has('spirit') || tags.includes('ethereal')) return { plan: 'ghost', o: {} };
    if (has('undead')) return has('humanoid') || !has('beast')
      ? { plan: 'humanoid', o: { size: 'medium', body: 'skeleton', head: 'skull', weapon: 'sword' } }
      : { plan: 'beast', o: { eyes: 'glow' } };
    if (has('marine') || has('aquatic')) return has('humanoid') ? { plan: 'humanoid', o: { lower: 'fishtail', hair: 'long', outfit: 'shell', weapon: 'trident' } } : { plan: 'fish', o: {} };
    if (has('insect')) return { plan: tags.includes('poison') ? 'spider' : 'scorpion', o: {} };
    if (has('humanoid')) {
      if (has('arcane')) return { plan: 'humanoid', o: { hat: 'hood', lower: 'robe', outfit: 'robe', weapon: 'staff', eyes: 'glow' } };
      if (has('giant')) return { plan: 'humanoid', o: { size: 'huge', outfit: 'loincloth', weapon: 'club' } };
      if (tags.includes('small')) return { plan: 'humanoid', o: { size: 'small', ears: 'goblin', outfit: 'rags', weapon: 'dagger' } };
      return { plan: 'humanoid', o: { size: 'medium', outfit: 'tunic', hair: 'short', weapon: 'sword' } };
    }
    if (has('giant')) return { plan: 'humanoid', o: { size: 'huge', outfit: 'loincloth', weapon: 'club' } };
    if (has('arcane')) return { plan: 'eye', o: {} };
    if (has('flying')) return { plan: 'bird', o: { wing: 'spread' } };
    return { plan: 'beast', o: {} };
  }

  function autoPalette(e) {
    const tags = e.tags || [];
    if (tags.includes('fire')) return { b: '#d04a1a', c: '#f0a030', a: '#ffd060', sk: '#c84a20', cl: '#5a1a0a', e: '#ffee00', f: '#ffc040' };
    if (tags.includes('ice')) return { b: '#6aa8d8', c: '#d0ecff', a: '#ffffff', sk: '#a8d0ec', cl: '#3a6a9a', e: '#1a3a6a', f: '#ffffff' };
    if (tags.includes('poison')) return { b: '#5a8a2a', c: '#b0d040', a: '#d0e070', sk: '#7aa04a', cl: '#3a4a2a', e: '#ff3030' };
    if ((e.family || []).includes('undead')) return { b: '#8a8a7a', c: '#b0b0a0', t: '#e0d8c0', sk: '#8a9a80', cl: '#3a3442', e: '#60c0ff' };
    const h = hashStr(e.id || e.name) % 360;
    return {
      b: hsl(h, 32, 42), c: hsl((h + 20) % 360, 30, 64), a: '#d8c070', e: '#ffdd33',
      sk: hsl((h + 25) % 360, 30, 58), cl: hsl((h + 180) % 360, 30, 36), h: hsl(h, 25, 25),
    };
  }

  /** Forma + colores finales de un enemigo (especie, o automática, más lo cambiado en el editor). */
  // v3.154.1: pedido de Anibal, vuelven los dibujos nuevos (bestiario-*.js). En true usa los planos viejos de v3.107.1.
  const CLASSIC_CREATURES = false;
  function specFor(enemy) {
    const e = enemy || {};
    const ov = (e.sprite && typeof e.sprite === 'object') ? e.sprite : {};
    let base = SPECIES[ov.t] || SPECIES[e.id] || (e.species && SPECIES[e.species]);
    // v3.12: también una raza de los héroes como dibujo (ángel, infernal, alienígena, robot…)
    if (ov.t && !SPECIES[ov.t] && HEROES[ov.t]) {
      const h = HEROES[ov.t];
      base = { plan: 'humanoid', o: { ...h.o, weapon: h.o.defaultWeapon || 'sword' }, p: h.p };
    }
    if (!base) {
      const pf = planFor(e);
      base = { plan: pf.plan, o: pf.o, p: autoPalette(e) };
    }
    if (ov.t && !SPECIES[ov.t] && PLANS[ov.t]) {
      const pf = planFor(e);
      base = { plan: ov.t, o: ov.t === pf.plan ? pf.o : {}, p: { ...autoPalette(e), ...(base.p || {}) } };
    }
    const p = { ...(base.p || {}) };
    const humanoid = base.plan === 'humanoid';
    if (ov.b) p[humanoid ? 'sk' : 'b'] = ov.b;
    if (ov.c) p[humanoid ? 'cl' : 'c'] = ov.c;
    if (ov.a) p.a = ov.a;
    if (ov.e) p.e = ov.e;
    // v3.12: también alas, pelo, ropa y lo demás de la paleta (las criaturas nuevas del Cielo, el Espacio y el Infierno)
    for (const [k, v] of Object.entries(ov)) if (!['t', 'b', 'c', 'a', 'e', 'tc'].includes(k) && typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)) p[k] = v;
    if (typeof ov.tc === 'string' && /^#[0-9a-f]{6}$/i.test(ov.tc)) p.t = ov.tc; // ("t" ya es el dibujo: el color de los dientes/huesos va como "tc")
    // v3.8: en combate, el kitsune muestra las colas que tiene ahora
    let o = base.o || {};
    // v3.12: la forma también se puede cambiar (tamaño, alas, cuernos, arma…)
    if (ov.o && typeof ov.o === 'object') o = { ...o, ...ov.o };
    if (ov.s > 0) base = { ...base, s: ov.s };
    if (o.tails && e.tails > 0) o = { ...o, tails: Math.min(9, e.tails) };
    if (o.tails >= 9 && !ov.a) { p.a = '#3a8aff'; p.e = '#7ad8ff'; } // con nueve colas despierta: fuego azul en las puntas y los ojos
    // v3.9: una criatura brillante cambia de colores (gira el tono y brilla un poco más)
    if (e.shiny) for (const k of Object.keys(p)) if (typeof p[k] === 'string' && /^#[0-9a-f]{6}$/i.test(p[k])) p[k] = shinyHex(p[k]);
    // v3.12: la élite (y los jefes en su forma suprema) se ve dorada, con los ojos rojos
    if (e.elite) { for (const k of Object.keys(p)) if (typeof p[k] === 'string' && /^#[0-9a-f]{6}$/i.test(p[k])) p[k] = goldHex(p[k]); p.e = '#ff2a2a'; }
    // El editor conserva las formas, escalas y colores personalizados.
    const id = e.id || e.species;
    const portrait = !CLASSIC_CREATURES && A.CreatureArt && Object.prototype.hasOwnProperty.call(A.CreatureArt, id) && A.CreatureArt[id];
    const defaults = portrait && A.Seed && A.Seed.enemies.find(item => item.id === id);
    const edited = Object.keys(ov).some(k => JSON.stringify(ov[k]) !== JSON.stringify(defaults?.sprite?.[k]));
    const dynamicTails = id !== 'kitsune' && o.tails && e.tails > 0 && e.tails !== base.o.tails;
    const artId = portrait && !edited && !dynamicTails ? id : null;
    // v3.184.0: criaturas que solo tienen figura B (sin dibujo de Anibal), como las del Vacío
    const figB = !artId && !edited && A.FigurasB && A.FigurasB.ids.has(id) ? id : null;
    return { artId, figB, elite: !!e.elite, shiny: !!e.shiny, plan: base.plan, s: base.s || 1, dx: base.dx || 0, o, p };
  }

  // ============================================================
  // Render y caché
  // ============================================================

  const cache = new Map();

  // v3.31: las criaturas también se mueven en loop. Cuadro 1 = respira
  // (o aletea / flota), cuadro 2 = parpadea. Los que vuelan o flotan suben
  // 1 píxel; los que pisan el piso bajan el lomo 1 píxel (las patas quedan).
  const FLOATERS = new Set(['faerieDragon', 'soulEater', 'voidHorror', 'seraph', 'throne', 'cherub', 'ptero', 'core', 'bat', 'ghost', 'virus', 'echo', 'apparition', 'elemental', 'eye', 'jelly', 'moth', 'drone', 'fish', 'tentacle']);
  const NO_SQUASH = new Set(['humanoid', 'worm', 'tank']);

  function shiftRowsDown(g, cut) {
    for (let y = cut; y >= 1; y--) {
      for (let x = 0; x < W; x++) {
        const up = g[(y - 1) * W + x];
        const i = y * W + x;
        if (y === cut) { if (up) { g[i] = up; if (PID) PID[i] = PID[i - W]; } } else { g[i] = up; if (PID) PID[i] = PID[i - W]; }
      }
    }
    for (let x = 0; x < W; x++) g[x] = null;
  }

  function animateGrid(g, plan, frame) {
    if (frame === 1) {
      if (FLOATERS.has(plan)) {
        g.copyWithin(0, W * R); g.fill(null, W * (W - R));
        if (PID) PID.copyWithin(0, W * R);
        return;
      }
      if (NO_SQUASH.has(plan)) return;
      let top = -1, bot = -1;
      for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) if (g[y * W + x]) { if (top < 0) top = y; bot = y; }
      if (top >= 0 && bot - top > 6 * R) {
        const cut = top + Math.round((bot - top) * 0.55);
        for (let n = 0; n < R; n++) shiftRowsDown(g, cut);
      }
      return;
    }
    // parpadeo: los ojos ('e') se tapan con el color de arriba (si son ojos chicos)
    const eyes = [];
    for (let i = 0; i < W * W; i++) if (g[i] === 'e') eyes.push(i);
    if (!eyes.length || eyes.length > 14 * R * R) return;
    for (const i of eyes) {
      let up = null, dn = null;
      for (let d = 1; d <= R && !up; d++) { const v = i >= W * d ? g[i - W * d] : null; if (v && v !== 'e') up = v; }
      for (let d = 1; d <= R && !dn; d++) { const v = i < W * (W - d) ? g[i + W * d] : null; if (v && v !== 'e') dn = v; }
      g[i] = up || dn || 'k';
    }
  }

  // Centinela: píxeles a resolución nativa. El punto es transparente.
  const wolfRows = [
    '.....................000',
    '..........000.......0020',
    '..........0200......0220',
    '..........02200....00520',
    '..........022200..005320',
    '..........05222000023320',
    '..........05522200256320',
    '.........0055522225362200',
    '.........02255522556322200',
    '.........0225552253632264000',
    '.........022222255663226644000',
    '.........022555573555224426220',
    '.........025777751552266644200',
    '........00277771155222666644200',
    '.......00219ee9155552666444644000',
    '.....0002771e911557526666442224200',
    '.0000025777511157755526664442222200000000000000',
    '.01555177787777775522546664442222233333333333300',
    '.011111888888777155522244464442266666666666665300000',
    '.00111888777111152222224444444422666666666555553303000',
    '..011188118811122227776244442444266666655555555353553000',
    '..00211811811a17227777447444222242555555555553333533553000',
    '...00118aaaaa7722777747744444222222555553336666553335553300',
    '...0211aaaa772228877777722244225555255353556655553335555530',
    '...007777777227888777774222224225555335355665555533355555300',
    '....02222200027887777742222552223543335355655553553355555530',
    '....0000000.0277877774422225554424333443565555533535555555300',
    '............0027877774222222444444344433555555543335555555530',
    '.............0227747422533424444444444335555544433335555535300',
    '.............002774422233344444444444433554444433333355555353000',
    '..............02274222533377777744477733354444433333335355333330',
    '..............02227222533377777777773333335444433333337335533000',
    '..............002272255333777777773333343334444433333377335330',
    '...............020772533333337000334444333344444433033377337300',
    '...............000777533333000300034444330333444433303377777330',
    '.................07755333430.000.034443300033344443333377777030',
    '................007755333430.....03444330.000333444333337773000',
    '................077755334430.....03443300...00333444333337700',
    '................0777553334300....0344300.....000366633003370',
    '................0777533333330....034430........0366633000330',
    '................0775533333330....034430........03666300.0030',
    '................0775533333330...0034430........0366330...000',
    '..............000775533033330.000344430......000366330',
    '............00033773333333330.033444430....00037666330',
    '............03377273333333330.0343333300...033772773300',
    '............03772277333333330.0333333330...037722773330',
    '............03333333333300000.0000000000...033333333330',
    '............0000000000000..................000000000000',
  ];

  function wolfCols(p, frame) {
    const base = SPECIES.lobo.p;
    const tint = (k, color) => p[k] === base[k] ? color : mix(color, p[k], 0.72);
    const palette = {
      0: '#0c0c17', 1: '#10121f', 2: tint('h', '#212337'), 3: tint('h', '#343952'),
      4: tint('b', '#525e7a'), 5: tint('b', '#798eaa'), 6: tint('b', '#a6bfd0'),
      7: tint('c', '#d4e3e7'), 8: tint('c', '#fff7df'), a: '#982e37',
      9: frame === 2 ? '#10121f' : tint('e', '#f9ac25'),
      e: frame === 2 ? '#10121f' : tint('e', '#fff887'),
    };
    const cols = new Array(W * W).fill(null);
    wolfRows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) cols[(y + 11) * W + x] = palette[row[x]] || null;
    });
    if (frame === 1) animateGrid(cols, 'beast', frame);
    return { cols, w: W };
  }

  // Cada entrada contiene un dibujo propio en píxeles, con su propia
  // paleta. Las filas no incluyen el margen transparente exterior.
  // Kitsune conserva el cuerpo del bestiario. Las colas crecen detrás de él.
  const foxStages = new Map();
  function kitsuneArt(art, count) {
    const n = Math.min(9, Math.max(1, Math.floor(count || 1)));
    if (foxStages.has(n)) return foxStages.get(n);
    const [x0, y0, colors, rows, eyes] = art;
    const grid = Array.from({length:64}, () => Array(64).fill('.'));
    const tips = [[10,15],[18,7],[28,3],[39,2],[49,5],[57,12],[62,22],[62,33],[61,45]];
    const fans = [[5],[3,6],[2,5,7],[1,3,5,7],[1,3,5,6,8],[0,2,4,5,7,8],[0,2,3,4,5,7,8],[0,1,2,3,4,5,6,8],[0,1,2,3,4,5,6,7,8]];
    for (const k of fans[n-1]) {
      const [tx,ty] = tips[k];
      const dx = tx-38, dy = ty-42, length = Math.hypot(dx,dy);
      const width = Math.min(8.4, 4.9 + (9-n)*0.52, length*0.235);
      for (let y=0; y<51; y++) for (let x=0; x<64; x++) {
        const t = ((x-38)*dx+(y-42)*dy)/(length*length);
        if (t<0 || t>1) continue;
        const u = ((x-38)*dy-(y-42)*dx)/length + Math.sin(t*6.28)*width*0.33;
        const r = 0.8 + width*Math.pow(Math.sin(Math.PI*t),0.83)*(1.28-t*0.56);
        const edge = r-Math.abs(u);
        if (edge<0) continue;
        const tip = t > 0.72 + 0.075*Math.sin(2*u+k);
        const light = u/r + 0.23*Math.sin(1.9*u+8*t) + 0.1*Math.sin(3*u-14*t) + 0.55*(t-0.4);
        const ramp = tip ? 'YZ[\\]' : 'PNQOTM';
        grid[y][x] = edge<0.85 ? 'K' : edge<1.5 ? (tip?'Y':'N') :
          ramp[Math.max(0,Math.min(ramp.length-1,Math.floor((light+1)*ramp.length/2)))];
      }
    }
    // Borde del lomo en el dibujo original, sin las colas fijas.
    const limit = [20,21,22,23,24,31,33,34,35,36,36,37,37,37,37];
    rows.forEach((row,y) => {
      const end = y<11 ? 0 : y<20 ? 18 : limit[y-20] || row.length;
      for(let x=0; x<end; x++) if(row[x] && row[x]!=='.') grid[y+y0][x+x0] = row[x];
      if(y>=25 && y<35) grid[y+y0][x0+end-1]='K';
    });
    grid[35][12] = '^';
    grid[34][13] = '^';
    if (n===9) { grid[34][14]='Z'; grid[33][13]='Y'; grid[33][14]='Z'; grid[35][11]='Y'; }
    const accents = n===9 ? '1638872261d53a93ff65dbffbafaff7ad8ff' : '790f2bb8183dec345bef698bffb1c4ff794e';
    const stage = [0,0,colors+accents,grid.map(row=>row.join('').replace(/\.+$/,'')),[[12,35],[13,34],[14,34]]];
    foxStages.set(n,stage);
    return stage;
  }

  // Refuerzo local de luminosidad a resolución nativa. Conserva la silueta
  // transparente y limita el cambio para que no se formen halos.
  function definePixels(cols) {
    const light = new Float32Array(cols.length);
    const colors = new Map();
    for (let i = 0; i < cols.length; i++) {
      const c = cols[i];
      if (!c) continue;
      if (!colors.has(c)) {
        const [r,g,b] = rgb(c);
        colors.set(c, { r, g, b, l: (r * 3 + g * 6 + b) / 10, variants: [] });
      }
      light[i] = colors.get(c).l;
    }
    for (let i = 0; i < cols.length; i++) {
      if (!cols[i]) continue;
      const { r,g,b,variants } = colors.get(cols[i]);
      const l = light[i], x = i % W;
      const mean = ((x && cols[i-1] ? light[i-1] : l) +
                    (x < W-1 && cols[i+1] ? light[i+1] : l) +
                    (cols[i-W] ? light[i-W] : l) +
                    (cols[i+W] ? light[i+W] : l)) / 4;
      const d = Math.max(-14, Math.min(14, Math.round((l - mean) * 0.32)));
      if (d) cols[i] = variants[d+14] ||= hex(r+d,g+d,b+d);
    }
  }

  // Centro, ancho y alto de cada ojo visible en la lámina de 192 px.
  // Sin entrada: mantener el reposo, sin pintar ojos ni desplazar el cuerpo.
  const eyeRegions = {"cuervo":[[56,102,7,7]],
    "murcielago":[[73,106,7,7]],
    "rata":[[55,127,6,7]],
    "buho":[[36,132,8,11],[56,130,14,15]],
    "gato":[[36,136,7,9],[58,135,15,12]],
    "zorro":[[52,128,10,8]],
    "perro_salvaje":[[52,105,7,6]],
    "serpiente":[[66,70,13,11]],
    "halcon":[[50,103,6,6]],
    "kobold":[[82,78,7,8]],
    "rata_gigante":[[50,105,8,7]],
    "goblin":[[66,64,11,9]],
    "tsunagor":[[43,42,8,6]],
    "jabali":[[63,111,8,7]],
    "tortuga":[[42,109,8,7]],
    "aguila":[[40,115,7,6]],
    "bandido":[[69,68,5,4],[84,65,9,5]],
    "diablillo":[[43,100,9,8]],
    "arpia":[[40,65,3,4],[51,66,7,7]],
    "hobgoblin":[[58,72,7,8],[78,69,12,10]],
    "cangrejo":[[72,107,6,10],[98,107,12,12]],
    "orco":[[52,54,8,9]],
    "oso":[[50,69,8,7]],
    "drow":[[38,60,5,4],[50,57,6,6]],
    "sirena":[[28,59,3,4],[40,58,6,6]],
    "driade":[[57,65,3,3],[66,63,6,5]],
    "salamandra":[[47,120,10,9]],
    "osgo":[[66,70,6,5]],
    "ogro":[[61,44,6,4]],
    "tiburon":[[57,65,8,8]],
    "licantropo":[[40,62,7,6]],
    "minotauro":[[66,68,5,4]],
    "troll":[[44,56,6,5]],
    "ettin":[[43,49,5,6],[86,40,5,5]],
    "brightwing":[[31,94,5,5]],
    "tentaculo":[[96,102,14,14]],
    "medusa":[[55,74,5,6],[67,73,10,9]],
    "sucubo":[[47,61,6,5]],
    "vampiro":[[51,52,6,7]],
    "naga":[[52,54,3,3],[65,52,6,5]],
    "manticora":[[32,102,6,4]],
    "serp_marina":[[43,54,6,5]],
    "fenix":[[29,84,5,4]],
    "contemplador":[[58,104,38,40]],
    "quimera":[[30,92,4,3],[71,59,4,3],[140,39,4,3]],
    "ciclope":[[61,62,12,12]],
    "dragon_joven":[[37,88,6,6]],
    "archimago":[[73,64,4,4],[83,64,6,4]],
    "senor_vampiro":[[82,48,6,5]],
    "demonio_mayor":[[60,64,3,3],[70,64,5,4]],
    "hidra":[[30,64,6,4],[76,33,5,4],[139,60,5,4],[72,86,6,4],[34,124,5,5]],
    "balrog":[[56,64,8,5]],
    "dragon_anciano":[[38,57,7,4]],
    "kraken":[[104,109,18,15]],
    "alamuerte":[[39,52,9,6]],
    "titan":[[77,39,5,4]],
    "tarrasca":[[32,88,6,6]],
    "sapo_gigante":[[68,74,19,15]],
    "hombre_lagarto":[[65,56,8,7]],
    "grumete_pirata":[[55,65,5,4]],
    "contrabandista":[[28,61,3,4],[42,57,7,5]],
    "loro_pirata":[[44,115,5,5]],
    "pirata":[[75,60,6,4]],
    "hada_traviesa":[[46,92,3,4],[56,91,6,6]],
    "polilla_onirica":[[50,101,11,11]],
    "ciervo_astral":[[36,81,8,4]],
    "yeti":[[46,52,7,5]],
    "leviatan":[[49,61,10,7]],
    "leon":[[37,72,5,5]],
    "panda":[[57,63,8,7]],
    "profundo":[[80,65,6,5]],
    "grifo":[[39,84,9,5]],
    "kitsune1":[[36,106,9,6]],
    "kitsune2":[[36,106,9,6]],
    "kitsune3":[[36,106,9,6]],
    "kitsune4":[[36,106,9,6]],
    "kitsune5":[[36,106,9,6]],
    "kitsune6":[[36,106,9,6]],
    "kitsune7":[[36,106,9,6]],
    "kitsune8":[[36,106,9,6]],
    "kitsune9":[[36,106,9,6]],
    "kyubi":[[24,85,4,6],[39,84,8,6]],
    "cthulhu":[[64,61,5,7],[81,65,8,5]],
    "unicornio":[[60,55,8,6]],
    "pesadilla":[[36,64,10,9]],
    "contramaestre":[[58,41,4,4],[74,39,6,5]],
    "capitan_pirata":[[91,52,4,4],[105,51,6,4]],
    "huargo":[[43,106,9,6]],
    "bruja":[[85,64,3,4],[95,63,5,5]],
    "centauro":[[83,60,3,4],[90,58,5,4]],
    "murcielago_vampiro":[[77,90,7,6]],
    "siervo_sangre":[[43,67,4,4],[56,64,7,6]],
    "noble_vampira":[[85,43,4,5],[97,41,8,5]],
    "bestia_sangre":[[35,93,8,6]],
    "draconido_salvaje":[[88,46,4,3]],
    "guiverno":[[36,103,7,6]],
    "aprendiz_renegado":[[88,75,4,4],[97,73,6,4]],
    "rey_goblin":[[64,62,8,7],[86,59,14,12]],
    "ent_anciano":[[74,71,8,9],[96,70,12,11]],
    "lobo_bruma":[[36,103,9,6]],
    "grifo_tormenta":[[29,100,8,4]],
    "gigante_niebla":[[55,44,4,4],[68,41,7,5]],
    "cocatriz":[[51,55,11,9]],
    "basilisco":[[39,84,11,7]],
    "gargola_antigua":[[23,93,4,4],[42,91,8,6]],
    "lobo_escarcha":[[40,106,11,9]],
    "mamut":[[76,75,8,6]],
    "yeti_anciano":[[53,55,4,5],[71,51,9,6]],
    "hidra_joven":[[34,74,6,4],[77,35,6,4],[137,62,6,4]],
    "naga_ancestral":[[63,52,3,4],[75,49,7,5]],
    "guardian_celeste":[[62,57,4,4],[74,55,9,5]],
    "angel_caido":[[49,73,6,6],[58,70,9,7]],
    "esfinge":[[25,74,4,4],[38,71,8,6]],
    "escorpion_cristal":[[74,143,4,3],[87,142,5,4]],
    "demonio_sombras":[[38,69,4,4],[51,66,7,5]],
    "roc":[[39,101,8,4]],
    "titan_celeste":[[76,40,4,4],[88,38,7,4]],
    "dragon_tormenta":[[33,89,8,6]],
    "sierpe_vacio":[[61,74,6,5]],
    "fenix_ancestral":[[64,51,5,4]],
    "rey_escarcha":[[78,39,3,3],[88,38,5,3]],
    "reina_sombras":[[68,41,3,4],[78,40,8,6]],
    "pez_abisal":[[74,102,18,18]],
    "calamar_gigante":[[99,99,14,15]],
    "cangrejo_abisal":[[86,98,8,8]],
    "sacerdote_profundo":[[83,79,12,12]],
    "sabueso_infernal":[[46,93,10,8]],
    "demonio_menor":[[33,90,4,4],[49,88,9,7]],
    "cultista_dragon":[[65,58,6,5]],
    "dragon_rojo":[[39,70,6,6]],
    "gaviota_ladrona":[[54,94,11,9]],
    "angel_coro":[[74,61,4,4],[83,62,6,4]],
    "arcangel":[[62,53,4,3]],
    "principado":[[65,61,4,4],[75,60,6,4]],
    "virtud":[[78,69,3,4],[86,68,5,4]],
    "dominacion":[[80,57,6,4]],
    "trono":[[91,97,25,21]],
    "querubin":[[56,86,4,6],[69,86,8,7]],
    "serafin":[[60,57,10,10],[131,57,10,10],[52,94,10,7],[135,94,10,7],[62,129,8,7],[126,131,8,7]],
    "soldado_colmena":[[89,83,13,14]],
    "cancerbero":[[32,82,6,4],[71,49,6,4],[100,73,6,4]],
    "pecado_pereza":[[55,92,5,4],[82,85,11,4]],
    "pecado_gula":[[78,45,4,4],[100,45,6,5]],
    "pecado_avaricia":[[51,71,4,5],[66,69,8,7]],
    "pecado_envidia":[[62,53,6,6]],
    "pecado_lujuria":[[61,65,3,4],[73,63,6,6]],
    "pecado_ira":[[63,70,3,3],[79,65,5,4]],
    "pecado_soberbia":[[91,59,8,4]],
    "dios":[[88,47,3,3],[100,46,6,4]],
    "satanas":[[71,68,6,5]],
    "mente_colmena":[[92,84,27,27]],
    "ysera":[[35,68,8,6]],
    "aurelion_sol":[[32,68,7,6]],
    "volibear":[[39,52,8,6]],
    "pesadilla_esmeralda":[[38,66,6,6]],
    "hada_pesadilla":[[43,81,4,5],[55,79,10,8]],
    "dragon_esmeralda":[[37,54,7,5]],
    "guiverno_ancestral":[[38,95,5,6]],
    "draconido_elite":[[82,45,5,3]],
    "sacerdote_dragon":[[83,53,5,4]],
    "compsognato":[[47,91,6,6]],
    "velocirraptor":[[53,53,8,8]],
    "cazador_tribu":[[64,81,5,4]],
    "pterodactilo":[[59,100,7,6]],
    "dilofosaurio":[[53,69,10,8]],
    "triceratops":[[59,115,5,4]],
    "estegosaurio":[[33,129,4,5]],
    "anquilosaurio":[[45,140,6,7]],
    "espinosaurio":[[51,86,6,5]],
    "raptor_alfa":[[41,68,6,7]],
    "braquiosaurio":[[36,23,4,5]],
    "tirano_rey":[[58,54,7,6]],
    "calamar_niebla":[[103,96,10,11]],
    "serpiente_niebla":[[46,64,6,6]],
    "simio_cresta":[[47,82,4,4],[65,79,7,5]],
    "varano_hueso":[[48,71,6,6]],
    "cocodrilo_titan":[[77,96,5,7]],
    "murcielago_colosal":[[72,123,6,6]],
    "pteranodonte_fuego":[[51,96,5,3]],
    "polilla_sol":[[42,102,13,12]],
    "cangrejo_titan":[[66,102,5,6],[90,100,8,8]],
    "tortuga_isla":[[37,112,6,5]],
    "cria_abismo":[[48,124,11,12]],
    "gorrak":[[38,46,4,4],[60,45,7,5]],
    "lobo":[[46,116,11,8]],
    "hero:humano":[[109,48,6,4]],
    "hero:elfo":[[114,44,6,5]],
    "hero:enano":[[100,76,6,4]],
    "hero:orco":[[105,37,5,4]],
    "hero:mediano":[[109,80,5,5]],
    "hero:gnomo":[[99,91,5,4],[110,90,3,4]],
    "hero:alienigena":[[98,48,19,13],[115,50,6,9]],
    "hero:draconido":[[118,40,6,5]],
    "hero:goliat":[[113,20,5,4]],
    "hero:infernal":[[112,47,6,4]],
    "hero:angel":[[114,45,6,5]],
    "hero:vampiro":[[111,40,6,4]],
    "hero:minotauro":[[111,39,6,4]],
    "hero:hada":[[112,49,5,5]],
    "hero:licantropo":[[126,36,6,4]],
    "hero:elfo_oscuro":[[116,43,6,4]],
    "hero:driade":[[115,51,6,4]]};
  function figureId(spec) {
    if (spec.raceArt) return 'hero:' + spec.raceArt;
    if (spec.artId !== 'kitsune') return spec.artId;
    return 'kitsune' + Math.max(1, Math.min(9, Math.floor(spec.o.tails || 1)));
  }

  // Compartir la ubicación entre las dos resoluciones. El párpado toma
  // su color del contorno local y sigue una curva de un píxel de grosor.
  function drawEyes(spec, frame, size, shift, read, write, pure) {
    const regions = eyeRegions[figureId(spec)];
    if (!regions || (frame !== 2 && !spec.elite)) return;
    const scale = 192 / size;
    for (const [x,y,w,h] of regions) {
      const cx = Math.floor(x/scale), cy = Math.floor(y/scale);
      const rx = Math.max(.5, w/(2*scale)), ry = Math.max(.5, h/(2*scale));
      if (frame !== 2) {
        // Ojos rojos de la élite: solo se pintan los píxeles del ojo de verdad,
        // buscados en los colores originales (antes del oro): los que se
        // distinguen de la piel de alrededor por color o brillo. Si la zona
        // no cae justo sobre el ojo, no se pinta nada encima de la cara.
        const look = i => (pure ? pure(i) : read(i));
        const lum = c => c[0]*3+c[1]*6+c[2];
        const ring = [];
        for (let i=0;i<16;i++) {
          const a = i*Math.PI/8;
          const sx = cx+Math.round((rx+2)*Math.cos(a)), sy = cy+Math.round((ry+2)*Math.sin(a));
          if (sx<0 || sy<0 || sx>=size || sy>=size) continue;
          const c = look(sy*size+sx);
          if (c) ring.push([c[0],c[1],c[2]]);
        }
        if (!ring.length) continue;
        const med = [0,1,2].map(j => ring.map(c=>c[j]).sort((p,q)=>p-q)[Math.floor(ring.length/2)]);
        const skin = lum(med);
        const ex = rx+1, ey = ry+1;
        for (let dy=-Math.ceil(ey);dy<=ey;dy++) for (let dx=-Math.ceil(ex);dx<=ex;dx++) {
          if ((dx/ex)**2 + (dy/ey)**2 > 1) continue;
          const y = cy + dy, x = cx + dx;
          if (x<0 || y<0 || x>=size || y>=size) continue;
          const c = look(y*size+x);
          if (!c) continue;
          const l = lum(c), far = Math.hypot(c[0]-med[0], c[1]-med[1], c[2]-med[2]);
          if (!(l > skin*1.2 + 120 || (far > 90 && l > skin*0.8))) continue;
          const pos = (y + shift(y))*size + x;
          if (read(pos)) write(pos, l > 1900 ? [255,120,90] : [232,34,26]);
        }
        continue;
      }
      const rim = [];
      for (let i=0;i<16;i++) {
        const angle = i*Math.PI/8;
        const sx = cx+Math.round((rx+1)*Math.cos(angle));
        const sy = cy+Math.round((ry+1)*Math.sin(angle));
        if (sx<0 || sy<0 || sx>=size || sy>=size) continue;
        const c = read(sy*size+sx);
        if (c) rim.push(c);
      }
      const luma = c => c[0]*3+c[1]*6+c[2];
      rim.sort((a,b)=>luma(a)-luma(b));
      const skin = rim[Math.floor(rim.length*.68)] || [64,53,60];
      const line = skin.map(c=>Math.round(6+c*.18));
      for (let dx=-Math.floor(rx);dx<=rx;dx++) {
        const arc = Math.sqrt(Math.max(0,1-(dx/rx)**2));
        const reach = Math.floor(ry*arc);
        const lid = Math.round(ry*.26*arc);
        for (let dy=-reach;dy<=reach;dy++) {
          const pos = (cy+dy)*size+cx+dx;
          if (!read(pos)) continue;
          const shade = .97-.34*Math.abs(dy)/ry-.14*Math.abs(dx)/rx;
          write(pos, Math.abs(dy-lid)<Math.max(1,ry*.12) ? line : skin.map(c=>Math.round(c*shade)));
        }
      }
    }
  }

  // Trabajar en el contorno exterior antes de aplicar colores de élite o brillo.
  // Respetar zonas claras interiores (pelaje, dientes, nieve y destellos).
  // v3.136.0: el borde que quedó mezclado con el fondo blanco del dibujo original
  // (mismo color que el de adentro pero aclarado hacia el blanco) vuelve al color
  // de adentro. Primero el anillo de adentro y después el borde. El blanco de verdad
  // (pelo, alas, fantasmas) no cambia porque no es más claro que lo de adentro.
  function unmatte(size, rings, alpha, read, write) {
    const n = size * size, dist = new Uint8Array(n), cap = rings + 1;
    for (let i = 0; i < n; i++) dist[i] = alpha(i) ? cap : 0;
    for (let d = 1; d <= rings; d++) {
      for (let i = 0; i < n; i++) {
        if (dist[i] !== cap) continue;
        const x = i % size, y = (i / size) | 0;
        const near = x === 0 || y === 0 || x === size - 1 || y === size - 1 ||
          dist[i-1] === d-1 || dist[i+1] === d-1 || dist[i-size] === d-1 || dist[i+size] === d-1;
        if (near) dist[i] = d;
      }
    }
    const lum = c => c[0] * .299 + c[1] * .587 + c[2] * .114;
    for (let ring = rings; ring >= 1; ring--) {
      const edits = [];
      for (let i = 0; i < n; i++) {
        if (dist[i] !== ring) continue;
        const x = i % size, y = (i / size) | 0, p = read(i), lp = lum(p);
        let best = null, bestL = 1e9;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= size || yy >= size) continue;
          const j = yy * size + xx;
          if (dist[j] <= ring) continue;
          const q = read(j), lq = lum(q);
          if (lp - lq < 25 || lq >= bestL) continue;
          let lo = 9, hi = -9, sum = 0, k = 0;
          for (let c = 0; c < 3; c++) {
            const room = 255 - q[c];
            if (room <= 20) continue;
            const t = (p[c] - q[c]) / room;
            lo = Math.min(lo, t); hi = Math.max(hi, t); sum += t; k++;
          }
          if (k < 2 || lo < .12 || hi - lo > .35 || sum / k < .2) continue;
          best = [q[0], q[1], q[2]]; bestL = lq;
        }
        if (best) edits.push([i, best]);
      }
      for (const [i, c] of edits) write(i, c);
    }
  }

  function cleanOutline(size, read, write) {
    const edits = [];
    for (let i=0; i<size*size; i++) {
      if (!read(i, true)) continue;
      const x=i%size, y=Math.floor(i/size);
      if (x && y && x<size-1 && y<size-1 && read(i-1,true) && read(i+1,true) &&
          read(i-size,true) && read(i+size,true)) continue;
      const color = read(i);
      if (Math.min(...color)<158 || Math.max(...color)-Math.min(...color)>65) continue;
      let anchor=null, count=0;
      for (let dy=-1;dy<=1;dy++) for (let dx=-1;dx<=1;dx++) {
        if ((!dx&&!dy)||x+dx<0||x+dx>=size||y+dy<0||y+dy>=size) continue;
        const j=i+dy*size+dx;
        if (!read(j,true)) continue;
        count++;
        const c=read(j);
        if (!anchor || c[1]<anchor[1]) anchor=c;
      }
      if (!anchor) edits.push([i,null]);
      else edits.push([i,anchor.map(v=>Math.round(v*(anchor[1]<145 ? .64 : .46)+10))]);
    }
    for (const [i,c] of edits) write(i,c);
  }

  // La lámina grande del lobo tiene el pelo plateado. Usar la gama gris
  // oscura de su miniatura manteniendo el ámbar del ojo y el rojo de la boca.
  function wolfCoat(data) {
    const ramp=[[16,13,29],[28,24,44],[41,36,57],[57,52,73],[89,88,112],[136,138,157],[183,183,196]];
    for (let i=0;i<data.length;i+=4) {
      if (!data[i+3]) continue;
      const r=data[i],g=data[i+1],b=data[i+2];
      if (r>g+34 || g>b+36) continue;
      const t=(r*3+g*6+b)*6/2550, k=Math.min(5,Math.floor(t));
      for(let j=0;j<3;j++) data[i+j]=Math.round(ramp[k][j]+(ramp[k+1][j]-ramp[k][j])*(t-k));
    }
  }

  // Huecos entre patas, lomo y cola con restos del fondo original.
  // Las zonas se expresan en coordenadas de 192 px, antes de animar.
  function clearMatte(id,size,read,clear) {
    if (id!=='lobo' && id!=='kitsune') return;
    const boxes=id==='lobo'
      ? [[109,44,122,56],[110,58,135,80],[149,102,161,122],[123,119,135,136],
         [66,140,89,157],[101,141,110,151],[109,149,115,167]]
      : [[121,132,126,146],[100,148,106,155],[45,155,57,174]];
    const scale=192/size;
    for(const [x0,y0,x1,y1] of boxes) {
      for(let y=Math.floor(y0/scale);y<=Math.floor(y1/scale);y++) {
        for(let x=Math.floor(x0/scale);x<=Math.floor(x1/scale);x++) {
          const i=y*size+x,c=read(i);
          if(!c) continue;
          const [r,g,b]=c;
          if(id==='lobo' ? g>=(size===64?105:127) && b-r<47 :
            size===192 && (x0!==45 || x<139-y*.52) && g>=88 && Math.max(r,g,b)-Math.min(r,g,b)<26) clear(i);
        }
      }
    }
  }

  // v3.117: restos del fondo de los dibujos nuevos (js/core/sprites-limpieza.js).
  const cleanMasks = new Map();
  function cleanMask(id, big) {
    const lists = A.SpriteClean && id && A.SpriteClean[id];
    if (!lists) return null;
    const key = id + (big ? ':hd' : ':sm');
    if (!cleanMasks.has(key)) {
      const size = big ? 192 : 64, mask = new Uint8Array(size * size);
      let pos = 0;
      for (const tok of (lists[big ? 0 : 1] || '').split(' ')) {
        if (!tok) continue;
        const [gap, len] = tok.split('.');
        pos += parseInt(gap, 36);
        const n = len ? parseInt(len, 36) : 1;
        mask.fill(1, pos, Math.min(mask.length, pos + n));
        pos += n;
      }
      cleanMasks.set(key, mask);
    }
    return cleanMasks.get(key);
  }

  function portraitFrame(spec, art, frame) {
    const [x0, y0, colors, rows] = art;
    const raw = colors.match(/.{6}/g).map(h => '#' + h);
    const tint = artTint(spec, artColors(art));
    const palette = tint ? raw.map(c => hex(...tint(rgb(c)))) : raw;
    const cols = new Array(W * W).fill(null);
    const float = FLOATERS.has(spec.plan);
    const cut = Math.floor(rows.length * 0.58);
    const shift = y => {
      return frame !== 1 ? 0 : float ? -1 : y < cut ? 1 : 0;
    };
    const bg = W === 64 && spec.artId ? cleanMask(spec.artId, false) : null;
    const pureCols = spec.elite ? new Array(W * W).fill(null) : null;
    rows.forEach((row,y) => {
      const offset = (y0 + y + shift(y)) * W + x0;
      const plain = (y0 + y) * W + x0;
      for (let x=0; x<row.length; x++) {
        if (row[x] !== '.' && !(bg && bg[plain+x])) {
          cols[offset+x] = palette[row.charCodeAt(x)-65];
          if (pureCols) pureCols[plain+x] = raw[row.charCodeAt(x)-65];
        }
      }
    });
    const moved = i => i+shift(Math.floor(i/W)-y0)*W;
    clearMatte(spec.artId,W,i=>cols[moved(i)] && rgb(cols[moved(i)]),i=>{cols[moved(i)]=null;});
    unmatte(W, 1, i => cols[i], i => rgb(cols[i]), (i,c) => { cols[i] = hex(...c); });
    cleanOutline(W, (i,test) => test ? cols[i] : rgb(cols[i]),
      (i,c) => { cols[i] = c ? hex(...c) : null; });
    definePixels(cols);
    drawEyes(spec, frame, W, y => shift(y-y0),
      i => cols[i] && rgb(cols[i]), (i,c) => { cols[i] = hex(...c); },
      pureCols && (i => pureCols[i] && rgb(pureCols[i])));
    return {cols,w:W};
  }

  // Los héroes usan el mismo formato indexado que el bestiario.
  // La mano está en coordenadas del lienzo final de 64 × 64.
  function raceFrame(spec) {
    const art = A.RaceArt[spec.raceArt];
    const [left, top, , rows, , hand] = art;
    const frame = spec.raceFrame;
    const result = portraitFrame(spec, art, frame);
    const { cols } = result;
    if (frame === 1 && spec.o.wingFlap) {
      // Las puntas de las alas se alzan mientras el torso baja.
      const edge = left + Math.floor((hand[0] - left) * 0.42);
      for (let x = left; x < edge; x++) {
        const rise = Math.round(spec.o.wingFlap * (edge - x) / (edge - left));
        for (let y = 0; y < W; y++) cols[y*W+x] = cols[(y+rise)*W+x] || null;
      }
    }
    if (spec.o.weapon === 'none') return result;
    const x = hand[0];
    const y = hand[1] + (frame === 1 && hand[1] - top < Math.floor(rows.length * 0.58) ? 1 : 0);
    const g = new Array(W * W).fill(null);
    weapon(makePen(g), [x / 2, y / 2], 1, spec.o.weapon);
    const layer = finalize(g, resolvePalette(spec.p));
    for (let i = 0; i < layer.length; i++) {
      if (!layer[i]) continue;
      if (cols[i] && i % W < x - 4 && Math.floor(i / W) < y - 6) continue;
      const grip = Math.abs(i % W - x) <= 2 && Math.abs(Math.floor(i / W) - y) <= 1;
      if (!grip || !cols[i]) cols[i] = layer[i];
    }
    return result;
  }

  function renderCols(spec, frame) {
    const keepR = R, keepW = W, keepPid = PID;
    R = HI; W = N * HI;
    PID = new Int32Array(W * W); pidNow = 0;
    try {
      if (spec.npcArt && W === 64) return portraitFrame(spec, A.NpcArt[spec.npcArt], frame);
      if (spec.raceArt && W === 64) return raceFrame(spec);
      if (spec.artId && W === 64) {
        const art = A.CreatureArt[spec.artId];
        return portraitFrame(spec, spec.artId === 'kitsune' ? kitsuneArt(art, spec.o.tails) : art, frame);
      }
      // Las formas y escalas personalizadas del editor conservan el generador.
      if (!CLASSIC_CREATURES && spec.o === SPECIES.lobo.o && spec.s === 1 && W === 64) return wolfCols(spec.p, frame);
      const g = new Array(W * W).fill(null);
      const P = makePen(g, spec.s || 1, spec.dx || 0);
      let o = spec.o || {};
      if (frame) o = { ...o, breath: frame === 1, blink: frame === 2 || !!o.sleep }; // v3.58.0: el durmiente tiene siempre los ojos cerrados
      (PLANS[spec.plan] || planBeast)(P, o);
      if (frame && spec.plan !== 'humanoid') animateGrid(g, spec.plan, frame);
      return { cols: finalize(g, resolvePalette(spec.p || {})), w: W };
    } finally { R = keepR; W = keepW; PID = keepPid; }
  }

  function colsToSvg(res) {
    const { cols, w } = res;
    let rects = '';
    for (let y = 0; y < w; y++) {
      let x = 0;
      while (x < w) {
        const c = cols[y * w + x];
        if (!c) { x++; continue; }
        let x2 = x + 1;
        while (x2 < w && cols[y * w + x2] === c) x2++;
        rects += `<rect x="${x}" y="${y}" width="${x2 - x}" height="1" fill="${c}"/>`;
        x = x2;
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${w}" shape-rendering="crispEdges">${rects}</svg>`;
  }

  function colsToUrl(res) {
    const { cols, w } = res;
    try {
      if (typeof document !== 'undefined' && document.createElement) {
        const cv = document.createElement('canvas');
        cv.width = w; cv.height = w;
        const ctx = cv.getContext && cv.getContext('2d');
        if (ctx) {
          const img = ctx.createImageData(w, w);
          for (let i = 0; i < w * w; i++) {
            const c = cols[i];
            if (!c) continue;
            const [r, g, b] = rgb(c);
            img.data[i * 4] = r; img.data[i * 4 + 1] = g; img.data[i * 4 + 2] = b; img.data[i * 4 + 3] = 255;
          }
          ctx.putImageData(img, 0, 0);
          return cv.toDataURL('image/png');
        }
      }
    } catch (err) { /* sin canvas: SVG */ }
    return `data:image/svg+xml;utf8,${encodeURIComponent(colsToSvg(res))}`;
  }

  // v3.21.4: la silueta se dibuja en el dibujo mismo (un filtro CSS
  // la dejaba vacía en el iPhone).
  function urlForSpec(spec, silhouette, frame) {
    const key = (silhouette ? 'sil:' : '') + (frame ? `f${frame}:` : '') + JSON.stringify(spec);
    if (cache.has(key)) return cache.get(key);
    const res = renderCols(spec, frame);
    if (silhouette) res.cols = res.cols.map((c) => (c ? '#76644a' : null));
    const url = colsToUrl(res);
    cache.set(key, url);
    return url;
  }

  function resolve(enemyOrId) {
    if (!enemyOrId) return null;
    if (typeof enemyOrId === 'string') return (A.Data && A.Data.getById && A.Data.getById('enemies', enemyOrId)) || { id: enemyOrId };
    return enemyOrId;
  }

  function imgTag(url, size, cls) {
    const c = ['px-sprite'];
    if (cls) c.push(cls);
    return `<span class="${c.join(' ')}" style="--px-size:${size}px"><img src="${url}" alt="" draggable="false"></span>`;
  }

  // v3.47: el dibujo fino (64×64) achicado se ve mejor suavizado
  function spriteTag(url, size, cls) {
    return imgTag(url, size, [cls, size < 60 ? 'px-soft' : ''].filter(Boolean).join(' '));
  }

  // ---------- API ----------

  function dataUrl(enemyOrId) {
    const e = resolve(enemyOrId);
    if (!e) return '';
    const spec = specFor(e);
    // Con figura en estilo B (como los jefes en el mapa), se usa esa imagen.
    const b = figBId(spec);
    if (b && !spec.elite && !spec.shiny) return 'assets/figuras-b/' + b + '.png?v=' + A.FigurasB.v;
    return urlForSpec(spec);
  }

  function html(enemyOrId, opts = {}) {
    // v3.51: el rival de un duelo se dibuja como su héroe, mirando para el otro lado
    if (enemyOrId && typeof enemyOrId === 'object' && enemyOrId.pvpHid && enemyOrId.raceId) {
      const w = enemyOrId.weaponId && A.Data ? A.Data.getById('weapons', enemyOrId.weaponId) : null;
      return heroHtml(enemyOrId.raceId, { ...opts, weapon: weaponKindOf(w), cls: [opts.cls || '', 'is-flipped'].join(' ').trim() });
    }
    const e = resolve(enemyOrId);
    if (!e) return '';
    const cls = [opts.flip ? 'is-flipped' : '', opts.cls || ''].filter(Boolean).join(' ');
    const spec = specFor(e);
    if (opts.silhouette || opts.still) {
      const tag = spriteTag(urlForSpec(spec, !!opts.silhouette), opts.size || 48, cls);
      if (opts.silhouette) {
        // v3.192.1: con figura en estilo B, la silueta sale de esa figura (al cargar,
        // upgradeFigure la pinta de un color). Sin esto, las criaturas que solo tienen
        // figura B mostraban la silueta genérica (un fantasma).
        const b = figBId(spec);
        return b ? tag.replace('<span ', '<span data-figure-sil="' + b + '" ') : tag;
      }
      return hdTag(tag, spec, opts.size || 48);
    }
    const seed = `${(enemyOrId && typeof enemyOrId === 'object' && enemyOrId.instanceId) || e.id || e.name || ''}|${opts.seed || ''}`;
    return hdTag(animTag(spec, opts.size || 48, cls, seed), spec, opts.size || 48);
  }

  // v3.31: la criatura en loop, igual que los héroes (3 dibujos apilados, css/personajes.css)
  // Cada lámina contiene 16 originales en una cuadrícula 4 × 4.
  // Las miniaturas y los sprites personalizados siguen usando el lienzo de 64.
  const hdIndex = {
  "cuervo": 0,
  "murcielago": 1,
  "rata": 2,
  "buho": 3,
  "arana": 4,
  "gato": 5,
  "zorro": 6,
  "perro_salvaje": 7,
  "serpiente": 8,
  "halcon": 9,
  "kobold": 10,
  "rata_gigante": 11,
  "esqueleto": 12,
  "goblin": 13,
  "tsunagor": 14,
  "jabali": 15,
  "zombi": 16,
  "slime": 17,
  "tortuga": 18,
  "aguila": 19,
  "escorpion": 20,
  "bandido": 21,
  "fantasma": 22,
  "diablillo": 23,
  "arpia": 24,
  "hobgoblin": 25,
  "necrofago": 26,
  "cangrejo": 27,
  "orco": 28,
  "oso": 29,
  "drow": 30,
  "sirena": 31,
  "driade": 32,
  "banshee": 33,
  "salamandra": 34,
  "osgo": 35,
  "gargola": 36,
  "ogro": 37,
  "mago_oscuro": 38,
  "nigromante": 39,
  "tiburon": 40,
  "licantropo": 41,
  "minotauro": 42,
  "troll": 43,
  "ettin": 44,
  "ent": 45,
  "brightwing": 46,
  "tentaculo": 47,
  "medusa": 48,
  "espectro": 49,
  "sucubo": 50,
  "elem_arcano": 51,
  "vampiro": 52,
  "elem_fuego": 53,
  "naga": 54,
  "elem_hielo": 55,
  "manticora": 56,
  "serp_marina": 57,
  "golem": 58,
  "aparicion": 59,
  "fenix": 60,
  "contemplador": 61,
  "quimera": 62,
  "golem_lava": 63,
  "ciclope": 64,
  "cab_muerte": 65,
  "dragon_joven": 66,
  "archimago": 67,
  "lich": 68,
  "senor_vampiro": 69,
  "demonio_mayor": 70,
  "hidra": 71,
  "balrog": 72,
  "dragon_anciano": 73,
  "kraken": 74,
  "alamuerte": 75,
  "titan": 76,
  "tarrasca": 77,
  "escarabajo_minero": 78,
  "sapo_gigante": 79,
  "hombre_lagarto": 80,
  "grumete_pirata": 81,
  "contrabandista": 82,
  "loro_pirata": 83,
  "pirata": 84,
  "ahogado": 85,
  "momia": 86,
  "gusano_arena": 87,
  "hada_traviesa": 88,
  "polilla_onirica": 89,
  "ciervo_astral": 90,
  "yeti": 91,
  "leviatan": 92,
  "leon": 93,
  "panda": 94,
  "profundo": 95,
  "grifo": 96,
  "kitsune1": 97,
  "kitsune2": 98,
  "kitsune3": 99,
  "kitsune4": 100,
  "kitsune5": 101,
  "kitsune6": 102,
  "kitsune7": 103,
  "kitsune8": 104,
  "kitsune9": 105,
  "kyubi": 106,
  "cthulhu": 107,
  "unicornio": 108,
  "pesadilla": 109,
  "esqueleto_pirata": 110,
  "contramaestre": 111,
  "capitan_pirata": 112,
  "huargo": 113,
  "bruja": 114,
  "centauro": 115,
  "murcielago_vampiro": 116,
  "siervo_sangre": 117,
  "noble_vampira": 118,
  "bestia_sangre": 119,
  "draconido_salvaje": 120,
  "guiverno": 121,
  "aprendiz_renegado": 122,
  "chispa_arcana": 123,
  "golem_tinta": 124,
  "rey_goblin": 125,
  "reina_arana": 126,
  "ent_anciano": 127,
  "tentaculo_kraken": 128,
  "escorpion_gigante": 129,
  "lobo_bruma": 130,
  "espectro_bruma": 131,
  "grifo_tormenta": 132,
  "gigante_niebla": 133,
  "treant_piedra": 134,
  "cocatriz": 135,
  "basilisco": 136,
  "gargola_antigua": 137,
  "lobo_escarcha": 138,
  "mamut": 139,
  "yeti_anciano": 140,
  "elem_ventisca": 141,
  "gusano_cienaga": 142,
  "hidra_joven": 143,
  "naga_ancestral": 144,
  "lodo_primordial": 145,
  "guardian_celeste": 146,
  "elem_arcano_mayor": 147,
  "angel_caido": 148,
  "esfinge": 149,
  "escorpion_cristal": 150,
  "golem_cristal": 151,
  "djinn": 152,
  "gusano_cristal": 153,
  "sombra_viviente": 154,
  "caballero_abismo": 155,
  "devorador_almas": 156,
  "demonio_sombras": 157,
  "roc": 158,
  "titan_celeste": 159,
  "dragon_tormenta": 160,
  "horror_vacio": 161,
  "sierpe_vacio": 162,
  "heraldo_vacio": 163,
  "fenix_ancestral": 164,
  "rey_escarcha": 165,
  "golem_primordial": 166,
  "reina_sombras": 167,
  "devorador": 168,
  "pez_abisal": 169,
  "medusa_abisal": 170,
  "calamar_gigante": 171,
  "cangrejo_abisal": 172,
  "sacerdote_profundo": 173,
  "sabueso_infernal": 174,
  "alma_condenada": 175,
  "demonio_menor": 176,
  "torturador": 177,
  "cultista_dragon": 178,
  "dragon_rojo": 179,
  "fuego_fatuo": 180,
  "sanguijuela_gigante": 181,
  "gaviota_ladrona": 182,
  "momia_real": 183,
  "elem_rayo": 184,
  "eco_vacio": 185,
  "angel_coro": 186,
  "arcangel": 187,
  "principado": 188,
  "potestad": 189,
  "virtud": 190,
  "dominacion": 191,
  "trono": 192,
  "querubin": 193,
  "serafin": 194,
  "gris": 195,
  "dron": 196,
  "medusa_estelar": 197,
  "larva_colmena": 198,
  "cazador_estelar": 199,
  "soldado_colmena": 200,
  "gusano_lunar": 201,
  "robot_centinela": 202,
  "comandante_gris": 203,
  "cancerbero": 204,
  "barquero": 205,
  "pecado_pereza": 206,
  "pecado_gula": 207,
  "pecado_avaricia": 208,
  "pecado_envidia": 209,
  "pecado_lujuria": 210,
  "pecado_ira": 211,
  "pecado_soberbia": 212,
  "dios": 213,
  "satanas": 214,
  "mente_colmena": 215,
  "ysera": 216,
  "aurelion_sol": 217,
  "volibear": 218,
  "pesadilla_esmeralda": 219,
  "durmiente": 220,
  "hada_pesadilla": 221,
  "arbol_sonador": 222,
  "dragon_esmeralda": 223,
  "guiverno_ancestral": 224,
  "draconido_elite": 225,
  "sacerdote_dragon": 226,
  "compsognato": 227,
  "velocirraptor": 228,
  "cazador_tribu": 229,
  "pterodactilo": 230,
  "dilofosaurio": 231,
  "triceratops": 232,
  "estegosaurio": 233,
  "anquilosaurio": 234,
  "espinosaurio": 235,
  "raptor_alfa": 236,
  "braquiosaurio": 237,
  "tirano_rey": 238,
  "dron_cazador": 239,
  "perro_robot": 240,
  "nanoenjambre": 241,
  "androide_soldado": 242,
  "arana_mecanica": 243,
  "tanque_oruga": 244,
  "mech_guerra": 245,
  "virus_ia": 246,
  "exterminador": 247,
  "omega": 248,
  "calamar_niebla": 249,
  "serpiente_niebla": 250,
  "arana_colosal": 251,
  "cienpies_titan": 252,
  "simio_cresta": 253,
  "varano_hueso": 254,
  "cocodrilo_titan": 255,
  "murcielago_colosal": 256,
  "larva_luminosa": 257,
  "pteranodonte_fuego": 258,
  "polilla_sol": 259,
  "cangrejo_titan": 260,
  "tortuga_isla": 261,
  "cria_abismo": 262,
  "gorrak": 263,
  "lobo": 264,
  "hero:humano": 265,
  "hero:elfo": 266,
  "hero:enano": 267,
  "hero:orco": 268,
  "hero:mediano": 269,
  "hero:gnomo": 270,
  "hero:alienigena": 271,
  "hero:robot": 272,
  "hero:draconido": 273,
  "hero:goliat": 274,
  "hero:infernal": 275,
  "hero:angel": 276,
  "hero:vampiro": 277,
  "hero:minotauro": 278,
  "hero:hada": 279,
  "hero:licantropo": 280,
  "hero:elfo_oscuro": 281,
  "hero:driade": 282
};
  const hdSheets = new Map(), hdFrames = new Map(), hdSpecs = new Map();
  // v3.155.0: figuras en estilo B (js/core/figuras-b.js). Se cambia el dibujo de
  // píxeles por el PNG pintado; elite y brillante se tiñen al cargar (upgradeFigure).
  const bSpecs = new Map(), bFrames = new Map();
  function figBId(spec) {
    const B = A.FigurasB;
    if (!B || !spec) return null;
    let id = spec.npcArt || spec.figNpc || (spec.raceArt ? 'hero-' + spec.raceArt : spec.artId || spec.figB);
    // Gente sin retrato propio (los viajes, por ejemplo): una figura por tipo.
    if (!id && spec.lookKey) id = 'look-' + spec.lookKey;
    // El kitsune tiene un dibujo por cada cantidad de colas (1 a 9).
    if (id === 'kitsune' && spec.o && spec.o.tails > 0) id = 'kitsune' + Math.min(9, Math.max(1, Math.floor(spec.o.tails)));
    return id && B.ids.has(id) ? id : null;
  }
  function bTag(markup, spec) {
    const id = figBId(spec);
    if (!id) return null;
    const url = 'assets/figuras-b/' + id + '.png?v=' + A.FigurasB.v;
    let out = markup.replace('class="px-sprite', 'class="px-sprite px-b' + (A.FigurasB.big && A.FigurasB.big.has(id) ? ' px-big' : ''))
      .replace(/(<img[^>]*?) src="[^"]*"/g, '$1 src="' + url + '"');
    const tone = spec.elite ? 2 : spec.shiny ? 1 : 0;
    // Segundo cuadro (parpadeo, cola, alas o fuego): va en px-f1 y el CSS lo alterna.
    const anim = A.FigurasB.anim && A.FigurasB.anim[id];
    // Las figuras sueltas (NPC) no traen los cuadros extra: se agregan para poder animarlas.
    if (anim && !out.includes('class="px-f1"')) {
      out = out.replace(/(<img [^>]*>)/, '$1<img class="px-f1" src="' + url + '" alt="" draggable="false"><img class="px-f2" src="' + url + '" alt="" draggable="false">');
      out = out.replace('class="px-sprite px-b', 'class="px-sprite px-anim px-b');
      if (!out.includes('--px-d')) out = out.replace(/style="([^"]*)"/, (m, st) => 'style="' + st + ';--px-d:-' + (Math.random() * 4).toFixed(2) + 's"');
    }
    if (anim && out.includes('class="px-f1"')) {
      // anim = 'tail' | 'wings' | 'fire' | 'eyes', o dos juntos ('wings eyes').
      // Movimiento: <id>-b.png en px-f1, alterna con la base. Ojos cerrados: <id>-e.png en px-f2, encima.
      const parts = anim.split(' ');
      const mv = parts.find(p => p !== 'eyes');
      const q = '.png?v=' + ((A.FigurasB.animV && A.FigurasB.animV[id]) || A.FigurasB.v) + '"';
      out = out.replace('class="px-sprite px-b', 'class="px-sprite px-b ' + parts.map(p => 'px-b-' + p).join(' '));
      if (mv) out = out.replace(/(<img class="px-f1"[^>]*?) src="[^"]*"/, '$1 src="assets/figuras-b/' + id + '-b' + q);
      if (parts.includes('eyes')) out = out.replace(/(<img class="px-f2"[^>]*?) src="[^"]*"/, '$1 src="assets/figuras-b/' + id + '-e' + q);
    }
    if (tone && A.CreatureArt && A.CreatureArt[spec.artId]) {
      const key = id + ':' + tone;
      // v3.180.1: también se tiñen los cuadros de la animación (cola, alas, ojos), así el jefe supremo se mueve.
      bSpecs.set(key, { spec, urls: [...out.matchAll(/<img[^>]*? src="([^"]*)"/g)].map(m => m[1]) });
      out = out.replace('<span ', '<span data-figure-b="' + key + '" ');
    }
    return out;
  }
  function bRender(key) {
    if (!bFrames.has(key)) {
      const { spec, urls } = bSpecs.get(key);
      const tint = artTint(spec, artColors(A.CreatureArt[spec.artId]));
      const memo = new Map();
      const one = url => new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => {
          const cv = document.createElement('canvas');
          cv.width = im.naturalWidth; cv.height = im.naturalHeight;
          const ctx = cv.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(im, 0, 0);
          const img = ctx.getImageData(0, 0, cv.width, cv.height), px = img.data;
          for (let k = 0; k < px.length; k += 4) {
            if (!px[k+3]) continue;
            const v = (px[k]<<16) | (px[k+1]<<8) | px[k+2];
            if (!memo.has(v)) memo.set(v, tint([px[k], px[k+1], px[k+2]]));
            px.set(memo.get(v), k);
          }
          ctx.putImageData(img, 0, 0);
          resolve(cv.toDataURL('image/png'));
        };
        im.onerror = reject;
        im.src = url;
      });
      const cache = new Map();
      bFrames.set(key, Promise.all(urls.map(u => { if (!cache.has(u)) cache.set(u, one(u)); return cache.get(u); })));
    }
    return bFrames.get(key);
  }

  // Silueta de una figura B: cada píxel visible pasa al color de las siluetas (se guarda la transparencia).
  const silFrames = new Map();
  function silRender(id) {
    if (!silFrames.has(id)) {
      silFrames.set(id, new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => {
          try {
            const cv = document.createElement('canvas');
            cv.width = im.naturalWidth; cv.height = im.naturalHeight;
            const ctx = cv.getContext('2d', { willReadFrequently: true });
            ctx.drawImage(im, 0, 0);
            const img = ctx.getImageData(0, 0, cv.width, cv.height), px = img.data;
            for (let k = 0; k < px.length; k += 4) {
              if (!px[k+3]) continue;
              px[k] = 0x76; px[k+1] = 0x64; px[k+2] = 0x4a;
            }
            ctx.putImageData(img, 0, 0);
            resolve(cv.toDataURL('image/png'));
          } catch (err) { reject(err); }
        };
        im.onerror = reject;
        im.src = 'assets/figuras-b/' + id + '.png?v=' + A.FigurasB.v;
      }));
    }
    return silFrames.get(id);
  }

  function hdTag(markup, spec, size) {
    const b = bTag(markup, spec);
    if (b) return b;
    if ((size < 64 && spec.artId !== 'lobo') || (!spec.artId && !spec.raceArt)) return markup;
    const slot = hdIndex[figureId(spec)];
    if (!Number.isInteger(slot)) return markup;
    const key = [slot, spec.elite ? 2 : spec.shiny ? 1 : 0, spec.raceArt ? spec.o.weapon : ''].join(':');
    if (!/^[a-z0-9:_-]+$/i.test(key)) return markup;
    hdSpecs.set(key, { spec, slot });
    return markup.replace('<span ', '<span data-figure="' + key + '" ');
  }

  function hdSheet(page) {
    if (!hdSheets.has(page)) {
      const pending = new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = reject;
        im.src = 'assets/figuras/' + page + '.webp';
      });
      if (hdSheets.size >= 6) hdSheets.delete(hdSheets.keys().next().value);
      hdSheets.set(page, pending);
    }
    return hdSheets.get(page);
  }

  function hdGear(pixels, spec, hand, shift) {
    const saved = [R, W, PID, pidNow];
    try {
      R = 6; W = 192; PID = new Int32Array(W * W); pidNow = 0;
      const grid = new Array(W * W).fill(null);
      const x = hand[0] * 3, y = hand[1] * 3 + shift;
      weapon(makePen(grid), [x/R, y/R], 1, spec.o.weapon);
      const layer = finalize(grid, resolvePalette(spec.p));
      for (let i = 0; i < layer.length; i++) {
        if (!layer[i]) continue;
        const dx = i % W - x, dy = Math.floor(i/W) - y;
        if (pixels[i*4+3] && ((dx < -12 && dy < -18) || (Math.abs(dx) <= 6 && Math.abs(dy) <= 4))) continue;
        pixels.set(rgb(layer[i]), i*4);
        pixels[i*4+3] = 255;
      }
    } finally { [R, W, PID, pidNow] = saved; }
  }

  function hdRender(sheet, slot, spec) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 192;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sheet, slot % 4 * 192, (slot >> 2) % 4 * 192, 192,192, 0,0,192,192);
    const base = ctx.getImageData(0,0,192,192).data;
    const bg = spec.artId ? cleanMask(spec.artId, true) : null;
    if (bg) for (let i=0;i<bg.length;i++) if (bg[i]) base[i*4+3] = 0;
    clearMatte(spec.artId,192,i=>base[i*4+3] && base.subarray(i*4,i*4+3),i=>{base[i*4+3]=0;});
    unmatte(192, 2, i => base[i*4+3], i => base.subarray(i*4,i*4+3), (i,c) => base.set(c,4*i));
    cleanOutline(192, (i,test) => test ? base[i*4+3] : base.subarray(i*4,i*4+3),
      (i,c) => { if (c) base.set(c,4*i); else base[i*4+3]=0; });
    if (spec.artId === 'lobo') wolfCoat(base);
    const art = spec.raceArt ? A.RaceArt[spec.raceArt] : A.CreatureArt[spec.artId];
    const [left,top,,rows,,hand] = art;
    const floating = FLOATERS.has(spec.plan);
    const pureBase = spec.elite ? base.slice() : null;
    if (spec.elite || spec.shiny) {
      // El tono sale de la paleta del dibujo chico, así el brillante es igual en todos los tamaños.
      const tint = artTint(spec, artColors(art));
      const palette = new Map();
      for (let k=0; k<base.length; k+=4) {
        if (!base[k+3]) continue;
        const v = (base[k]<<16) | (base[k+1]<<8) | base[k+2];
        if (!palette.has(v)) palette.set(v, tint([base[k],base[k+1],base[k+2]]));
        base.set(palette.get(v),k);
      }
    }
    return [0,1,2].map(frame => {
      const img = ctx.createImageData(192,192), pixels = img.data;
      // Mantener fijas las patas al respirar y mover las alas de forma gradual.
      const offset = y => {
        if (frame !== 1) return 0;
        return floating ? -3 : Math.round(Math.min(1, Math.max(0, (top + rows.length - y/3) / (rows.length * .44))) * 3);
      };
      for (let y=0;y<192;y++) {
        const source = y - offset(y);
        if (source>=0 && source<192) pixels.set(base.subarray(source*768,source*768+768),y*768);
      }
      if (frame === 1 && hand && spec.o.wingFlap) {
        const width = Math.round((hand[0]-left)*1.26);
        for (let j=0;j<width;j++) {
          const up = Math.round(3*spec.o.wingFlap*(1-j/width));
          for (let i=(left*3+j)*4;i<pixels.length;i+=768) {
            if (i+up*768 < pixels.length) pixels.copyWithin(i,i+up*768,i+up*768+4);
            else pixels.fill(0,i,i+4);
          }
        }
      }
      if (hand && spec.o.weapon !== 'none') hdGear(pixels, spec, hand, offset(hand[1]*3));
      drawEyes(spec, frame, 192, offset,
        i => pixels[4*i+3] && pixels.subarray(4*i,4*i+3),
        (i,c) => pixels.set(c,4*i),
        pureBase && (i => pureBase[4*i+3] && pureBase.subarray(4*i,4*i+3)));
      ctx.putImageData(img,0,0);
      return cv.toDataURL('image/png');
    });
  }

  // El primer fotograma visible dispara la mejora del grupo. Si falla la
  // descarga o el navegador bloquea el lienzo, queda el dibujo original.
  async function upgradeFigure(event) {
    const node = event.target?.parentElement;
    const silId = node?.dataset?.figureSil;
    if (silId) {
      delete node.dataset.figureSil;
      try {
        const url = await silRender(silId);
        const im = node.querySelector('img');
        if (node.isConnected && im) { im.src = url; node.classList.add('px-b'); if (A.FigurasB.big && A.FigurasB.big.has(silId)) node.classList.add('px-big'); }
      } catch (_) { silFrames.delete(silId); }
      return;
    }
    const bKey = node?.dataset?.figureB;
    if (bKey && bSpecs.has(bKey)) {
      delete node.dataset.figureB;
      try {
        const urls = await bRender(bKey);
        if (node.isConnected) Array.from(node.children).filter(im => im.tagName === 'IMG').forEach((im, i) => { if (urls[i]) im.src = urls[i]; });
      } catch (_) { bFrames.delete(bKey); }
      return;
    }
    const key = node?.dataset?.figure;
    if (!key || !hdSpecs.has(key)) return;
    delete node.dataset.figure;
    const {spec,slot} = hdSpecs.get(key);
    try {
      if (!hdFrames.has(key)) {
        const frames = hdSheet(slot >> 4).then(sheet => hdRender(sheet,slot,spec));
        if (hdFrames.size >= 48) hdFrames.delete(hdFrames.keys().next().value);
        hdFrames.set(key,frames);
      }
      const urls = await hdFrames.get(key);
      if (!node.isConnected) return;
      Array.from(node.children).forEach((im,i) => {
        if (im.tagName === 'IMG' && urls[i]) im.src = urls[i];
      });
      node.classList.add('px-detail');
    } catch (_) {
      hdFrames.delete(key);
      hdSheets.delete(slot >> 4);
    }
  }
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('load', upgradeFigure, true);
  }

  function animTag(spec, size, cls, seed) {
    const f = [0, 1, 2].map((i) => urlForSpec(spec, false, i));
    // v3.122.0: el desfase sale solo del dibujo (antes sumaba un contador que cambiaba en cada
    // redibujo: el html nunca era igual y la pelea/ficha se rehacían enteras a cada rato)
    const delay = -((hashStr(String(seed)) % 37) * 0.13).toFixed(2);
    const c = ['px-sprite', cls, 'px-anim', FLOATERS.has(spec.plan) ? 'px-float' : '', size < 60 ? 'px-soft' : ''].filter(Boolean).join(' ');
    return `<span class="${c}" style="--px-size:${size}px;--px-d:${delay}s"><img src="${f[0]}" alt="" draggable="false"><img class="px-f1" src="${f[1]}" alt="" draggable="false"><img class="px-f2" src="${f[2]}" alt="" draggable="false"></span>`;
  }

  function svg(enemyOrId) {
    const e = resolve(enemyOrId);
    return e ? colsToSvg(renderCols(specFor(e))) : '';
  }

  function petHtml(pet, opts = {}) {
    if (!pet) return '';
    let enemy = (A.Data && A.Data.getById && A.Data.getById('enemies', pet.species)) || { id: pet.species, family: pet.family, tags: pet.tags, name: pet.name };
    // v3.8: en combate, tu kitsune muestra las colas que le crecieron
    // v3.172: con las figuras B se ve siempre (fuera de la pelea también), así se anima su cola.
    if (pet.tails > 0) enemy = { ...enemy, tails: pet.tails };
    if (pet.shiny) enemy = { ...enemy, shiny: true }; // v3.9: tu mascota brillante
    return html(enemy, { flip: true, ...opts });
  }

  // ============================================================
  // v2.0: retratos de los habitantes (por rol, o por id si tiene look propio)
  // ============================================================

  const NPC_LOOKS = {
    merchant: { p: { sk: '#e2b08a', h: '#6a4a2a', cl: '#3a6a4a', cl2: '#4a3a2a', a: '#c9a24a', e: '#2a1a10' }, o: { size: 'medium', hair: 'short', beard: 'short', outfit: 'tunic', weapon: 'none' } },
    tavernkeeper: { p: { sk: '#f0c8a0', h: '#a8402a', cl: '#8a4a6a', cl2: '#5a3a3a', a: '#e8dcc0', e: '#2a1a10' }, o: { size: 'medium', hair: 'long', outfit: 'dress', weapon: 'none' } },
    blacksmith: { p: { sk: '#c8906a', h: '#2a2422', cl: '#5a4030', cl2: '#3a2a20', a: '#8a6a3a', m: '#9aa2ac', wd: '#5a3a1a', e: '#2a1a10' }, o: { size: 'large', beard: 'long', outfit: 'tunic', weapon: 'hammer', brows: true } },
    sage: { p: { sk: '#ecd0b0', h: '#ececec', cl: '#3a3a8a', cl2: '#2a2a5a', a: '#e0c060', wd: '#6a4a2a', g: '#80d0ff', e: '#2a2a6a' }, o: { size: 'medium', beard: 'long', hat: 'wizard', outfit: 'robe', lower: 'robe', weapon: 'staff' } },
    healer: { p: { sk: '#f0d0b0', h: '#e8d8a0', cl: '#e8e4d8', cl2: '#b8b0a0', a: '#c8302a', e: '#3a6ab0' }, o: { size: 'medium', hair: 'long', hat: 'hood', outfit: 'robe', lower: 'robe', weapon: 'none' } },
    guard: { p: { sk: '#e0b08a', h: '#4a3a2a', cl: '#6a2a2a', m: '#a8b0ba', a: '#c9a24a', wd: '#6a4a2a', e: '#2a1a10' }, o: { size: 'medium', hat: 'helmet', outfit: 'armor', tabard: true, weapon: 'spear' } },
    villager: { p: { sk: '#e2b08a', h: '#7a5a3a', cl: '#8a7a5a', cl2: '#5a4a3a', a: '#6a4a2a', e: '#2a1a10' }, o: { size: 'medium', hair: 'short', outfit: 'tunic', weapon: 'none' } },
    // v2.0: la capitana del puerto (casaca azul, pelo largo, sable)
    captain: { p: { sk: '#d8a07a', h: '#2a1a14', cl: '#2a4a7a', cl2: '#1a2a4a', a: '#d4a42c', m: '#c8d0da', wd: '#5a3a1a', e: '#2a1a10' }, o: { size: 'medium', hair: 'long', outfit: 'armor', tabard: true, weapon: 'sword' } },
    // v2.1: ciudades nuevas
    dwarf: { p: { sk: '#d8a07a', h: '#8a3a1a', cl: '#5a4a3a', cl2: '#3a2a20', a: '#c9a24a', m: '#9aa2ac', wd: '#5a3a1a', e: '#2a1a10' }, o: { size: 'small', hair: 'short', beard: 'long', brows: true, outfit: 'tunic', weapon: 'hammer' } },
    dwarf_woman: { p: { sk: '#e8b890', h: '#c86a2a', cl: '#6a3a4a', cl2: '#4a2a3a', a: '#e8dcc0', e: '#2a1a10' }, o: { size: 'small', hair: 'long', outfit: 'dress', weapon: 'none' } },
    pirate: { p: { sk: '#c8906a', h: '#2a1a12', cl: '#e6dcc8', cl2: '#8a1a1a', a: '#d4a42c', m: '#c8d0da', wd: '#5a3a1a', e: '#201510' }, o: { size: 'medium', hat: 'bandana', patch: true, beard: 'short', outfit: 'tunic', weapon: 'none' } },
    pirate_woman: { p: { sk: '#d8a07a', h: '#5a1a0a', cl: '#2a4a3a', cl2: '#1a1418', a: '#d4a42c', t: '#e8e0c8', m: '#c8d0da', wd: '#5a3a1a', e: '#201510' }, o: { size: 'medium', hair: 'long', hat: 'tricorn', outfit: 'tunic', weapon: 'dagger' } },
    druid: { p: { sk: '#e8c8a0', h: '#5a8a3a', cl: '#3a6a3a', cl2: '#2a4a2a', a: '#c9a24a', wd: '#6a4a2a', g: '#9af0d0', e: '#2a5a2a' }, o: { size: 'medium', hair: 'leaves', outfit: 'robe', lower: 'robe', weapon: 'staff' } },
    noble: { p: { sk: '#ece6f0', h: '#f0eef4', cl: '#5a0a1a', cl2: '#1a0a12', a: '#d4af37', g: '#ff3050', e: '#ff1a2a' }, o: { size: 'medium', hair: 'long', hat: 'crown', outfit: 'dress', cloak: true, mouth: 'fangs', eyes: 'glow', weapon: 'none' } },
    noble_apothecary: { p: { sk: '#e6e0ea', h: '#2a1a2a', cl: '#3a1a3a', cl2: '#5a0a1a', a: '#c0c0c0', g: '#ff3050', e: '#ff2a3a', wd: '#3a2a2a' }, o: { size: 'medium', hair: 'slick', outfit: 'robe', lower: 'robe', mouth: 'fangs', weapon: 'wand' } },
  };
  const NPC_ROLE_LOOK = {
    merchant: 'merchant', shopkeeper: 'merchant', vendor: 'merchant',
    innkeeper: 'tavernkeeper', tavernkeeper: 'tavernkeeper',
    blacksmith: 'blacksmith',
    sage: 'sage', wizard: 'sage', mage: 'sage',
    healer: 'healer', priest: 'healer',
    guard: 'guard', quest: 'guard', captain: 'captain', noble: 'noble',
  };

  function npcSpec(npc) {
    // Los retratos se identifican por personaje, sin depender de su nombre o tienda.
    if (npc && A.NpcArt && Object.prototype.hasOwnProperty.call(A.NpcArt, npc.id)) {
      const base = A.Seed?.npcs?.find(n => n.id === npc.id);
      if (!base || ['look', 'heroRace', 'heroWeapon'].every(k => npc[k] === undefined || npc[k] === base[k])) {
        return { npcArt: npc.id, plan: 'humanoid' };
      }
    }
    // Personajes personalizados y maestros sin retrato individual.
    if (npc && npc.heroRace && HEROES[npc.heroRace]) return heroSpec(npc.heroRace, npc.heroWeapon);
    const look = (npc && npc.look && NPC_LOOKS[npc.look]) || NPC_LOOKS[NPC_ROLE_LOOK[(npc && npc.role) || ''] || 'villager'];
    const lookKey = (npc && npc.look) || NPC_ROLE_LOOK[(npc && npc.role) || ''] || 'villager';
    // v3.190.0: gente que solo tiene figura B propia (sin retrato de Anibal), como la regente de Nácar
    const figNpc = npc && A.FigurasB && A.FigurasB.ids.has(npc.id) ? npc.id : null;
    return { plan: 'humanoid', s: 1, o: { ...look.o, weaponSide: 'right' }, p: look.p, lookKey, figNpc };
  }

  function npcHtml(npc, opts = {}) {
    const spec = npcSpec(npc);
    const tag = spriteTag(urlForSpec(spec), opts.size || 48, ['px-npc', opts.cls || ''].filter(Boolean).join(' '));
    return bTag(tag, spec) || tag;
  }

  function heroSpec(raceId, weaponKind, frame) {
    const h = HEROES[raceId] || HEROES.humano;
    const o = { ...h.o, weaponSide: 'right', hero: true };
    // v3.28: cuadros de la animación (1 = respira, 2 = parpadea)
    if (frame === 1) o.breath = true;
    if (frame === 2) o.blink = true;
    o.weapon = weaponKind || h.o.defaultWeapon || 'sword';
    const raceArt = A.RaceArt && Object.prototype.hasOwnProperty.call(A.RaceArt, raceId) ? raceId : null;
    return { plan: 'humanoid', s: 1, o, p: h.p, raceArt, raceFrame: frame || 0 };
  }

  /** v3.1: la imagen del héroe sola (para dibujarla en el mapa). */
  function heroUrl(raceId, weapon) {
    // v3.180.1: con figura en estilo B (las fichas del grupo en el mapa), se usa esa imagen.
    const spec = heroSpec(raceId, weapon);
    const b = figBId(spec);
    return b ? 'assets/figuras-b/' + b + '.png?v=' + A.FigurasB.v : urlForSpec(spec);
  }

  // v3.28: el héroe se mueve en loop (respira, aletea, parpadea). Son 3 dibujos
  // apilados que se prenden y apagan con CSS (css/personajes.css), sin filtros.
  function heroHtml(raceId, opts = {}) {
    const size = opts.size || 48;
    const cls = ['px-hero', opts.cls || ''].filter(Boolean).join(' ');
    const base = heroSpec(raceId, opts.weapon);
    if (opts.still) return hdTag(spriteTag(urlForSpec(base), size, cls), base, size);
    const f = [0, 1, 2].map((i) => urlForSpec(heroSpec(raceId, opts.weapon, i)));
    const delay = -((hashStr(`${raceId}|${opts.seed || ''}`) % 37) * 0.13).toFixed(2);
    return hdTag(`<span class="px-sprite ${cls} px-anim${size < 60 ? ' px-soft' : ''}" style="--px-size:${size}px;--px-d:${delay}s"><img src="${f[0]}" alt="" draggable="false"><img class="px-f1" src="${f[1]}" alt="" draggable="false"><img class="px-f2" src="${f[2]}" alt="" draggable="false"></span>`, base, size);
  }

  /** Tipo de arma a dibujar según el arma equipada (por nombre/id). */
  function weaponKindOf(w) {
    if (!w) return 'none';
    const t = `${w.id || ''} ${w.name || ''}`.toLowerCase();
    if (/daga|cuchill|puñal|colmillo/.test(t)) return 'dagger';
    if (/alabarda/.test(t)) return 'greataxe';
    if (/hacha/.test(t)) return 'axe';
    if (/martillo|maza|mjol|mjöl/.test(t)) return 'hammer';
    if (/garrote|porra/.test(t)) return 'club';
    if (/varita/.test(t)) return 'wand';
    if (/bast[oó]n|b[aá]culo|cetro|vara/.test(t)) return 'staff';
    if (/arco|ballesta/.test(t)) return 'bow';
    if (/lanza|tridente|pica/.test(t)) return 'spear';
    if (/guada[nñ]a/.test(t)) return 'scythe';
    if (/l[aá]ser|blaster|pistola/.test(t)) return 'gun';
    if (/mandoble|matamuertos|excalibur|agon[ií]a|crematoria/.test(t)) return 'bigsword'; // v3.12: las legendarias
    return 'sword';
  }

  function heroFor(player, opts = {}) {
    if (!player) return '';
    const w = player.equipment && player.equipment.weapon && A.Data ? A.Data.getById('weapons', player.equipment.weapon) : null;
    return heroHtml(player.raceId, { seed: player.hid || player.id || player.name || '', ...opts, weapon: weaponKindOf(w) });
  }

  function clearCache() { cache.clear(); hdFrames.clear(); hdSheets.clear(); }

  // ---------- Para el editor ----------
  const PLAN_LABELS = {
    beast: 'Bestia', dragon: 'Dragón', bird: 'Ave', owl: 'Búho', bat: 'Murciélago', spider: 'Araña', scorpion: 'Escorpión',
    crab: 'Cangrejo', serpent: 'Serpiente', slime: 'Limo', ghost: 'Fantasma', elemental: 'Elemental', golem: 'Gólem',
    tree: 'Árbol', eye: 'Ojo flotante', tentacle: 'Pulpo', tentacleArm: 'Tentáculo', fish: 'Pez', turtle: 'Tortuga', humanoid: 'Humanoide',
    beetle: 'Escarabajo', ant: 'Hormiga', worm: 'Gusano', larva: 'Larva', squid: 'Calamar', jelly: 'Medusa', moth: 'Polilla', drone: 'Dron',
    cherub: 'Querubín', throne: 'Trono', brain: 'Cerebro', seraph: 'Serafín', soulEater: 'Devorador de almas', voidHorror: 'Horror del vacío', leviathan: 'Leviatán', faerieDragon: 'Dragoncito hada', dreamDragon: 'Dragona del sueño', starDragon: 'Dragón estelar', elderDragon: 'Dragón anciano', wyvern: 'Guiverno', youngDragon: 'Dragón joven', redDragon: 'Dragón rojo', stormDragon: 'Dragón de la tormenta', emeraldDragon: 'Dragón esmeralda', hydra: 'Hidra', dino: 'Dinosaurio', ptero: 'Pterodáctilo', tank: 'Tanque', core: 'Núcleo', // v3.38
  };

  /** Opciones del selector "Forma": cuerpos genéricos + copiar la forma de otra criatura. */
  function shapeOptions() {
    const names = {};
    for (const e of (A.Data && A.Data.enemies) || []) names[e.id] = e.name;
    const generic = Object.keys(PLAN_LABELS).map((k) => ({ value: k, label: `Cuerpo: ${PLAN_LABELS[k]}` }));
    const copies = Object.keys(SPECIES).map((id) => ({ value: id, label: `Igual que: ${names[id] || id}` }))
      .sort((a, b) => a.label.localeCompare(b.label, 'es'));
    // v3.12: también como una raza de los héroes (ángel, infernal, alienígena…)
    const raceName = (id) => (((A.Data && A.Data.getById && A.Data.getById('races', id)) || {}).name || id);
    const races = Object.keys(HEROES).filter((id) => !SPECIES[id]).map((id) => ({ value: id, label: `Como la raza: ${raceName(id)}` }));
    return generic.concat(copies, races);
  }

  function shapeLabel(enemy) {
    const e = enemy || {};
    const ov = e.sprite || {};
    if (ov.t && SPECIES[ov.t]) return `igual que ${((A.Data && A.Data.getById && A.Data.getById('enemies', ov.t)) || {}).name || ov.t}`;
    if (ov.t && HEROES[ov.t]) return `como la raza ${(((A.Data && A.Data.getById && A.Data.getById('races', ov.t)) || {}).name || ov.t).toLowerCase()}`; // v3.12
    if (ov.t && PLANS[ov.t]) return PLAN_LABELS[ov.t];
    if (SPECIES[e.id]) return 'dibujo propio';
    return PLAN_LABELS[planFor(e).plan];
  }

  /** Colores efectivos (para mostrarlos en el editor). */
  function colorsFor(enemy) {
    const spec = specFor(enemy || {});
    const pal = resolvePalette(spec.p);
    const humanoid = spec.plan === 'humanoid';
    return { t: spec.plan, b: humanoid ? pal.sk : pal.b, c: humanoid ? pal.cl : pal.c, e: pal.e, a: pal.a };
  }

  /** Herramientas del motor para otros dibujos (ítems). */
  function renderCustom(key, draw, palette, s, hi, finish) {
    const k = `custom:${hi ? 'hi:' : ''}${key}`;
    if (cache.has(k)) return cache.get(k);
    if (hi) {
      // v3.100.0: objetos a 64×64 con el mismo sombreado con volumen que las criaturas
      const keepR = R, keepW = W, keepPid = PID, keepTex = texOn;
      R = HI; W = N * HI; PID = new Int32Array(W * W); pidNow = 0; texOn = false;
      try {
        const g = new Array(W * W).fill(null);
        draw(makePen(g, s || 1));
        const url = colsToUrl({ cols: (finish || finalize)(g, resolvePalette(palette || {}), W), w: W });
        cache.set(k, url);
        return url;
      } finally { R = keepR; W = keepW; PID = keepPid; texOn = keepTex; }
    }
    const g = new Array(N * N).fill(null);
    draw(makePen(g, s || 1));
    const url = colsToUrl({ cols: finalize(g, resolvePalette(palette || {})), w: N });
    cache.set(k, url);
    return url;
  }

  /** v3.9: el color de una criatura brillante: tono girado y un poco más vivo. */
  /** v3.12: un color pasado a dorado según lo claro que es (del oro viejo al oro brillante). */
  function goldHex(hex) {
    const n = parseInt(hex.slice(1), 16);
    const l = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    const lo = [96, 64, 12], hi = [255, 230, 130];
    const k = Math.min(1, 0.12 + l * 1.1);
    return '#' + lo.map((v, i) => Math.round(v + (hi[i] - v) * k).toString(16).padStart(2, '0')).join('');
  }

  function shinyHex(hex) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    let h = 0, s = 0; const l = (mx + mn) / 2;
    if (mx !== mn) {
      const d = mx - mn;
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h /= 6;
    }
    h = (h + 0.45) % 1;
    s = Math.min(1, s * 1.25 + 0.08);
    const l2 = Math.min(0.92, l * 1.08 + 0.03);
    const q = l2 < 0.5 ? l2 * (1 + s) : l2 + s - l2 * s;
    const pp = 2 * l2 - q;
    const f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? pp + (q - pp) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? pp + (q - pp) * (2 / 3 - t) * 6 : pp; };
    const to = (x) => Math.round(Math.max(0, Math.min(1, x)) * 255).toString(16).padStart(2, '0');
    return `#${to(f(h + 1 / 3))}${to(f(h))}${to(f(h - 1 / 3))}`;
  }

  // v3.113: alfas/campeones y brillantes sobre el arte nuevo (bestiario y razas).
  // goldHex/shinyHex aplastaban los tonos: la élite quedaba una estatua lisa y
  // los brillantes negros o grises apenas cambiaban. Acá se respeta la luz de
  // cada píxel (contornos oscuros, brillos claros) y se elige un solo tono para
  // toda la figura, así no queda manchada.
  function hslOf([r, g, b]) {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    if (mx === mn) return [0, 0, l];
    const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    let h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h / 6, s, l];
  }
  function rgbOf(h, s, l) {
    if (!s) return [l, l, l].map(v => Math.round(v * 255));
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
    return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map(v => Math.round(Math.max(0, Math.min(1, v)) * 255));
  }
  // Un color por píxel del dibujo chico (los tonos que más se ven pesan más).
  const artColorsCache = new WeakMap();
  function artColors(art) {
    if (!artColorsCache.has(art)) {
      const pal = art[2].match(/.{6}/g).map(h => rgb('#' + h)), out = [];
      for (const row of art[3]) for (let x = 0; x < row.length; x++) if (row[x] !== '.') out.push(pal[row.charCodeAt(x) - 65]);
      artColorsCache.set(art, out);
    }
    return artColorsCache.get(art);
  }
  function artTint(spec, colors) {
    if (!spec.elite && !spec.shiny) return null;
    if (spec.elite) {
      // Oro con todo el rango de luz: sombra casi negra, brillo crema, y un
      // poco del color propio para que se lean ojos, ropa y escamas.
      let stops = [[0, [26, 14, 4]], [0.28, [112, 66, 12]], [0.55, [205, 146, 38]], [0.8, [250, 214, 96]], [1, [255, 248, 210]]];
      // Si la criatura ya es dorada (fénix, escorpión, dragón anciano), su
      // élite va en oro rojo para que se note la diferencia.
      let gx = 0, gy = 0, sat = 0;
      for (const c of colors) {
        const [h, s2, l] = hslOf(c), w = s2 * (1 - Math.abs(l - 0.5) * 2);
        gx += Math.cos(h * 2 * Math.PI) * w; gy += Math.sin(h * 2 * Math.PI) * w; sat += w;
      }
      const hue = ((Math.atan2(gy, gx) / (2 * Math.PI)) + 1) % 1;
      if (sat / Math.max(1, colors.length) > 0.33 && hue > 0.07 && hue < 0.13) {
        stops = [[0, [30, 6, 6]], [0.28, [118, 30, 22]], [0.55, [206, 78, 48]], [0.8, [250, 160, 110]], [1, [255, 232, 214]]];
      }
      // Las figuras oscuras (cuervo, araña) se estiran para que el oro brille
      // igual: su píxel más claro (sin contar destellos) llega a oro claro.
      const lums = colors.map(([r, g, b]) => (0.299 * r + 0.587 * g + 0.114 * b) / 255).sort((a, b) => a - b);
      const top = Math.max(0.35, lums[Math.floor(lums.length * 0.92)] || 1);
      const lift = Math.max(1.08, Math.min(2.2, 0.85 / top));
      return ([r, g, b]) => {
        const l = Math.min(1, (0.299 * r + 0.587 * g + 0.114 * b) / 255 * lift + 0.02);
        let i = 1; while (i < stops.length - 1 && stops[i][0] < l) i++;
        const [t0, c0] = stops[i - 1], [t1, c1] = stops[i], k = (l - t0) / (t1 - t0);
        const gold = c0.map((v, j) => v + (c1[j] - v) * k);
        const keep = Math.min(0.3, hslOf([r, g, b])[1] * 0.35);
        return gold.map((v, j) => Math.round(v * (1 - keep) + [r, g, b][j] * keep));
      };
    }
    // Brillante: gira el tono de la figura; lo gris o negro toma el tono
    // principal ya girado (un lobo negro sale azul acero, no verde barro).
    let sx = 0, sy = 0;
    for (const c of colors) {
      const [h, s, l] = hslOf(c);
      const w = s * (1 - Math.abs(l - 0.5) * 2);
      sx += Math.cos(h * 2 * Math.PI) * w; sy += Math.sin(h * 2 * Math.PI) * w;
    }
    const strong = Math.hypot(sx, sy) > colors.length * 0.05;
    const main = strong ? ((Math.atan2(sy, sx) / (2 * Math.PI)) + 1) % 1 : 0.13;
    let dull = (main + 0.45) % 1;
    // Girar un azul oscuro da marrón barro: lo apagado va a azul acero.
    if (dull > 0.03 && dull < 0.24) dull = 0.6;
    const lums = colors.map(c => hslOf(c)[2]).sort((a, b) => a - b);
    const darkFig = (lums[Math.floor(lums.length * 0.5)] || 0) < 0.3;
    return c => {
      const [h, s, l] = hslOf(c);
      if (s < 0.22 || (l < 0.12 && s < 0.5)) {
        // Una figura negra sale plateada: se aclara, pero el contorno sigue oscuro.
        const l2 = darkFig && l > 0.07 ? 0.22 + l * 1.35 : l * 1.06 + 0.02;
        return rgbOf(dull, darkFig ? 0.38 : Math.max(s, 0.32), Math.min(0.92, l2));
      }
      return rgbOf((h + 0.45) % 1, Math.min(1, s * 1.15 + 0.05), Math.min(0.94, l * 1.05 + 0.02));
    };
  }

  A.Sprites = {
    html, svg, dataUrl, petHtml, heroHtml, heroUrl, heroFor, npcHtml, weaponKindOf, clearCache,
    colorsFor, shapeOptions, shapeLabel, specFor,
    SPECIES, HEROES: Object.keys(HEROES), PLANS: Object.keys(PLANS), PLAN_LABELS,
    _kit: { N, bez, inE, inPoly, shade, mix, hashStr, hsl, renderCustom, imgTag },
    /** v3.83: otros archivos suman dibujos propios (planes) y especies. */
    addPlans(plans, floaters) { Object.assign(PLANS, plans); for (const f of floaters || []) FLOATERS.add(f); cache.clear(); },
  };
})(window.Aventurs);
