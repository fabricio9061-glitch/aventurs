/* ============================================================
   Aventurs — Un dibujo propio para cada objeto (v3.90.0)
   Anibal: "un sprite diferente a cada ítem: armadura, arma, comidas, objetos".

   Antes muchas armas y armaduras salían del mismo molde (todas las espadas
   iguales con otro color). Acá cada familia se arma por partes:
     espada  = hoja × guarda × pomo × empuñadura
     hacha   = filo × espalda × punta × mango
     martillo, maza, bastón, arco, lanza, varita, cetro… igual
     armadura = hombreras × cuello × cinto × emblema × dibujo de la tela
   y el tema del nombre (oricalco, astral, alba, crepúsculo, eterna, plasma,
   infernal, hueso de dino…) pone los colores y un adorno (estrellas, sol,
   luna, llamas, escarcha, circuitos…).

   Cada objeto saca su combinación de su id; si dos de la misma familia
   caen igual, el segundo pasa a la siguiente libre, así que no hay dos
   iguales. Los objetos sueltos que compartían dibujo tienen arreglo propio
   en la tabla FIX.

   Se engancha en A.ItemSprites con A.ItemSprites._extend({ shapes, design }).
   ============================================================ */

(function (A) {
  'use strict';

  if (!A.ItemSprites || !A.ItemSprites._extend || !A.Sprites || !A.Sprites._kit) return;
  const { bez, hashStr } = A.Sprites._kit;
  const hash = hashStr || ((s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; });

  // ============================================================
  // Marco diagonal: s = a lo largo del arma (hacia arriba a la derecha),
  // n = de costado (positivo = abajo a la derecha).
  // ============================================================
  const U = [Math.SQRT1_2, -Math.SQRT1_2], V = [Math.SQRT1_2, Math.SQRT1_2];
  function frame(x0, y0) {
    return (s, n = 0) => [x0 + U[0] * s + V[0] * n, y0 + U[1] * s + V[1] * n];
  }
  const pts = (F, arr) => arr.map(([s, n]) => F(s, n));

  // ============================================================
  // Adornos por tema (encima de hojas, cabezas y armaduras)
  // ============================================================
  function motifAlong(P, F, kind, s0, s1, n0 = 0) {
    if (!kind) return;
    const L = s1 - s0;
    if (kind === 'stars') { for (const t of [0.25, 0.55, 0.82]) { const [x, y] = F(s0 + L * t, n0); P.put(x, y, 'g'); } const [x, y] = F(s0 + L * 0.55, n0); P.fine(x + 0.5, y - 0.5, 'hl'); }
    else if (kind === 'sun') { const [x, y] = F(s0 + 1.6, n0); P.dot(x, y, 1.2, 'g'); P.fine(x, y, 'hl'); }
    else if (kind === 'moon') { const [x, y] = F(s0 + 2, n0); P.dot(x, y, 1.3, 'g'); P.dot(x + 0.6, y - 0.6, 1.0, 'm'); }
    else if (kind === 'flame') { const [a, b] = F(s0 + 1, n0); P.poly([F(s0 + 0.6, n0 - 0.9), F(s0 + L * 0.35, n0), F(s0 + 0.6, n0 + 0.9)], 'g'); P.fine(a, b, 'f'); }
    else if (kind === 'frost') { P.line([F(s0 + 1, n0 - 0.6), F(s1 - 2, n0 - 0.6)], 0.3, 0.3, 'g'); for (const t of [0.35, 0.7]) { const [x, y] = F(s0 + L * t, n0); P.fine(x, y, 'hl'); } }
    else if (kind === 'bolt') { const q = []; for (let i = 0; i <= 5; i++) q.push(F(s0 + 1 + (L - 3) * i / 5, n0 + (i % 2 ? 0.5 : -0.5))); P.line(q, 0.28, 0.28, 'g'); }
    else if (kind === 'void') { P.line([F(s0 + 1, n0), F(s1 - 2, n0)], 0.45, 0.2, 'k'); const [x, y] = F(s0 + L * 0.5, n0); P.fine(x, y, 'g'); }
    else if (kind === 'glow') { P.line([F(s0 + 0.5, n0 + 0.5), F(s1 - 1.5, n0 + 0.3)], 0.3, 0.2, 'g'); }
    else if (kind === 'wave') { const q = []; for (let i = 0; i <= 8; i++) q.push(F(s0 + 1 + (L - 3) * i / 8, n0 + Math.sin(i * 1.4) * 0.45)); P.line(q, 0.25, 0.25, 'g'); }
    else if (kind === 'circuit') { P.line([F(s0 + 1, n0), F(s0 + L * 0.4, n0), F(s0 + L * 0.5, n0 + 0.5), F(s1 - 2, n0 + 0.5)], 0.25, 0.25, 'g'); const [x, y] = F(s0 + L * 0.4, n0); P.fine(x, y, 'hl'); }
    else if (kind === 'bone') { for (const t of [0.3, 0.5, 0.7]) { const [x, y] = F(s0 + L * t, n0); P.fine(x, y, 'm~'); } }
    else if (kind === 'leaf') { const [x, y] = F(s0 + 1, n0); P.poly([[x - 1.5, y + 0.5], [x, y - 1.5], [x + 0.6, y + 0.3]], 'e'); }
    else if (kind === 'web') { const [x, y] = F(s0 + L * 0.45, n0); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; P.line([[x - Math.cos(a) * 1.4, y - Math.sin(a) * 1.4], [x + Math.cos(a) * 1.4, y + Math.sin(a) * 1.4]], 0.15, 0.15, 'g'); } }
    else if (kind === 'blood') { P.line([F(s0 + 1, n0 + 0.4), F(s0 + L * 0.6, n0 + 0.4)], 0.35, 0.1, 'r'); }
    else if (kind === 'runes') { for (let t = 0.2; t < 0.85; t += 0.18) { const [x, y] = F(s0 + L * t, n0); P.fine(x, y, 'g'); } }
    else if (kind === 'gear') { const [x, y] = F(s0 + 1.5, n0); P.dot(x, y, 1.2, 'a'); P.fine(x, y, 'k'); }
    else if (kind === 'amber') { const [x, y] = F(s0 + L * 0.4, n0); P.dot(x, y, 1.1, 'g'); P.fine(x, y, 'k'); }
  }

  // ============================================================
  // Espadas, dagas y mandobles
  // ============================================================
  const BLADES = ['straight', 'tapered', 'leaf', 'flame', 'serrated', 'sabre', 'cleaver', 'crystal', 'broad', 'split', 'needle', 'hooked'];
  const GUARDS = ['cross', 'up', 'down', 'wings', 'disk', 'crescent', 'block', 'claws', 'ring', 'star'];
  const POMMELS = ['ball', 'gem', 'spike', 'ring', 'fish', 'cap', 'claw'];
  const GRIPS = ['wrap', 'dark', 'metal', 'cord'];

  function bladeHalf(style, s, L, w) {
    const t = s / L;
    const tip = (k) => (s > L - k ? Math.max(0, (L - s) / k) : 1);
    switch (style) {
      case 'tapered': return [w * (1 - 0.6 * t) * tip(3), w * (1 - 0.6 * t) * tip(3)];
      case 'leaf': { const h = w * (0.75 + 0.55 * Math.sin(Math.PI * Math.min(1, t * 1.15))) * tip(4); return [h, h]; }
      case 'flame': { const h = w * 0.95 * tip(3); return [h, h]; }
      case 'serrated': { const z = s > 2 && s < L - 4 && Math.floor(s * 1.2) % 2 ? 0.7 : 0; return [w * tip(3), (w + z) * tip(3)]; }
      case 'sabre': return [w * tip(5), w * 1.15 * tip(2)];
      case 'cleaver': { const h = w * (0.8 + 0.8 * t); return [h * (s > L - 2.5 ? (L - s) / 2.5 : 1), h * (s > L - 1 ? 0.3 : 1)]; }
      case 'crystal': { const h = w * (Math.floor(s / 2.5) % 2 ? 1.25 : 0.8) * tip(3); return [h, h]; }
      case 'broad': return [w * 1.3 * tip(5), w * 1.3 * tip(5)];
      case 'split': { const h = w * 1.05; return s > L - 2.5 ? [h, h] : [h * tip(4), h * tip(4)]; }
      case 'needle': return [w * 0.75 * tip(7), w * 0.75 * tip(7)];
      case 'hooked': return [w * tip(3) + (s > L - 6 && s < L - 3 ? 0.9 : 0), w * tip(3)];
      default: return [w * tip(3), w * tip(3)];
    }
  }

  function bladeOffset(style, s, L) {
    if (style === 'flame') return Math.sin(s * 1.15) * 0.45;
    if (style === 'sabre') return -2.4 * (s / L) * (s / L);
    return 0;
  }

  function blade(P, F, style, L, w, o) {
    const left = [], right = [];
    for (let s = 0; s <= L + 0.001; s += 0.5) {
      const [hl, hr] = bladeHalf(style, s, L, w);
      const off = bladeOffset(style, s, L);
      left.push(F(s, off - hl)); right.unshift(F(s, off + hr));
    }
    P.poly([...left, ...right], 'm');
    if (style === 'split') P.poly([F(L - 2.4, bladeOffset(style, L - 2.4, L)), F(L + 0.2, -0.35), F(L + 0.2, 0.35)], null);
    if (style === 'crystal') for (let s = 1.25; s < L - 2; s += 5) P.poly([F(s, -0.9), F(s + 2.5, 0), F(s, 0.9), F(s - 0.4, 0)], 'c');
    // filo con luz
    const edge = [];
    for (let s = 0.8; s < L - 1.5; s += 0.5) { const [hl] = bladeHalf(style, s, L, w); edge.push(F(s, bladeOffset(style, s, L) - hl + 0.35)); }
    if (edge.length > 1) P.line(edge, 0.28, 0.28, 'c');
    // canal del medio
    if (o.fuller && style !== 'crystal') {
      const f = []; for (let s = 1.2; s < L * 0.7; s += 0.5) f.push(F(s, bladeOffset(style, s, L) + 0.15));
      P.line(f, 0.3, 0.3, 'm~');
    }
  }

  function guard(P, F, style, G) {
    if (style === 'up') { P.line([F(1.8, -G), F(0, -G * 0.45), F(0, G * 0.45), F(1.8, G)], 0.65, 0.65, 'a'); }
    else if (style === 'down') { P.line([F(-1.8, -G), F(0, -G * 0.45), F(0, G * 0.45), F(-1.8, G)], 0.65, 0.65, 'a'); }
    else if (style === 'wings') { P.poly([F(0.3, -0.6), F(-0.8, -G - 1.2), F(2.2, -G * 0.6)], 'a'); P.poly([F(0.3, 0.6), F(-0.8, G + 1.2), F(2.2, G * 0.6)], 'a'); P.dot(...F(0, 0), 0.9, 'a'); }
    else if (style === 'disk') { P.dot(...F(0, 0), G * 0.55, 'a'); P.dot(...F(0.2, 0), G * 0.25, 'a~'); }
    else if (style === 'crescent') { P.line(bez(F(2, -G), F(-0.8, -G * 0.4), F(-0.8, G * 0.4), F(2, G), 10), 0.6, 0.6, 'a'); }
    else if (style === 'block') { P.poly([F(-0.7, -G * 0.6), F(0.9, -G * 0.6), F(0.9, G * 0.6), F(-0.7, G * 0.6)], 'a'); P.fine(...F(0.1, 0), 'g'); }
    else if (style === 'claws') { P.line([F(0, -G * 0.4), F(0, G * 0.4)], 0.7, 0.7, 'a'); for (const sg of [-1, 1]) P.line([F(0, sg * G * 0.4), F(1.2, sg * G), F(2.6, sg * G * 0.8)], 0.45, 0.2, 'a'); }
    else if (style === 'ring') { P.dot(...F(0, 0), 1.5, 'a'); }
    else if (style === 'star') { P.line([F(0, -G), F(0, G)], 0.55, 0.55, 'a'); P.poly([F(-1.5, 0), F(0, -1), F(1.6, 0), F(0, 1)], 'a'); P.fine(...F(0, 0), 'g'); }
    else { P.line([F(0, -G), F(0, G)], 0.62, 0.62, 'a'); P.dot(...F(0, -G), 0.55, 'a'); P.dot(...F(0, G), 0.55, 'a'); }
  }

  function grip(P, F, style, gl) {
    const key = style === 'dark' ? 'k' : style === 'metal' ? 'a' : 'wd';
    P.line([F(-0.6), F(-gl)], 0.58, 0.58, key);
    for (let s = 1.3; s < gl; s += 1.3) {
      if (style === 'cord') { P.line([F(-s, -0.5), F(-s - 0.7, 0.5)], 0.18, 0.18, 'a~'); }
      else P.fine(...F(-s, 0.3), style === 'dark' ? 'hl' : style === 'metal' ? 'a~' : 'wd~');
    }
  }

  function pommel(P, F, style, s) {
    const at = F(s);
    if (style === 'gem') { P.dot(...at, 1.05, 'a'); P.dot(...at, 0.55, 'g'); }
    else if (style === 'spike') { P.poly([F(s + 0.6, -0.9), F(s - 2.2, 0), F(s + 0.6, 0.9)], 'a'); }
    else if (style === 'ring') { P.dot(...at, 1.2, 'a'); P.dot(...at, 0.5, null); }
    else if (style === 'fish') { P.poly([F(s + 0.5, 0), F(s - 1.3, -1.3), F(s - 0.6, 0), F(s - 1.3, 1.3)], 'a'); }
    else if (style === 'cap') { P.line([F(s + 0.3, -1), F(s + 0.3, 1)], 0.6, 0.6, 'a'); }
    else if (style === 'claw') { P.dot(...at, 0.8, 'g'); for (const sg of [-1, 1]) P.line([F(s + 0.5, sg * 0.9), F(s - 0.6, sg * 0.6)], 0.3, 0.2, 'a'); }
    else P.dot(...at, 0.95, 'a');
  }

  function bladeWeapon(P, o) {
    const kind = o.kind || 'sword';
    // v3.100.0: dagas más grandes (antes eran muy chiquitas al lado de las espadas)
    const L = kind === 'dagger' ? 14 : kind === 'great' ? 24 : 21;
    const w = (kind === 'great' ? 1.75 : kind === 'dagger' ? 1.4 : 1.4) * (o.wk || 1);
    const F = kind === 'dagger' ? frame(12.5, 19.5) : kind === 'great' ? frame(10, 22) : frame(11.5, 20.5);
    const G = kind === 'great' ? 3.8 : kind === 'dagger' ? 2.6 : 3;
    const gl = kind === 'great' ? 6.5 : kind === 'dagger' ? 5 : 5;
    blade(P, F, o.blade, L, w, o);
    motifAlong(P, F, o.motif, 0.5, L - 1, bladeOffset(o.blade, L * 0.4, L) * 0.5);
    grip(P, F, o.grip, gl);
    guard(P, F, o.guard, G);
    pommel(P, F, o.pommel, -gl - 0.8);
  }

  // ============================================================
  // Hachas
  // ============================================================
  const AXE_EDGE = ['crescent', 'cleaver', 'bearded', 'moon', 'tomahawk', 'wing', 'saw', 'fan'];
  const AXE_BACK = ['none', 'spike', 'double', 'block'];
  const AXE_TOP = ['none', 'spike', 'cap'];
  const HAFTS = ['wood', 'metal', 'wrapped', 'knotted'];

  function haft(P, F, style, s0, s1, w = 0.6) {
    const key = style === 'metal' ? 'a' : 'wd';
    P.line([F(s0), F(s1)], w, w * 0.9, key);
    if (style === 'wrapped') for (let s = s0 + 1.5; s < s0 + 7; s += 1.2) P.line([F(s, -0.6), F(s + 0.5, 0.6)], 0.2, 0.2, 'a');
    else if (style === 'knotted') for (const s of [s0 + 4, s0 + 9, s0 + 14]) if (s < s1 - 2) P.dot(...F(s, 0.2), 0.8, 'wd~');
    else if (style === 'metal') for (let s = s0 + 3; s < s1 - 2; s += 4) P.fine(...F(s, 0.3), 'a~');
    else for (let s = s0 + 2; s < s0 + 6; s += 1.6) P.fine(...F(s, 0.3), 'wd~');
    P.dot(...F(s0), 0.75, key === 'a' ? 'a~' : 'a');
  }

  function axeWeapon(P, o) {
    const F = frame(21, 11);
    haft(P, F, o.haft, -20, o.top === 'spike' ? 6 : 4);
    if (o.top === 'spike') P.poly([F(5, -0.6), F(9, 0), F(5, 0.6)], 'm');
    if (o.top === 'cap') P.dot(...F(4.3), 0.9, 'a');
    const e = o.edge;
    let head;
    if (e === 'cleaver') head = [[-1, 0.4], [-3, 7], [6.5, 7.5], [4, 0.4]];
    else if (e === 'bearded') head = [[0.5, 0.4], [-5, 3], [-6.5, 6.5], [-3, 5.5], [5.5, 7.5], [3.5, 0.4]];
    else if (e === 'moon') head = [[-0.5, 0.4], ...bez([-4.5, 3.5], [-4, 9.5], [8, 9.5], [8.5, 3.5], 10), [3.5, 0.4]];
    else if (e === 'tomahawk') head = [[0.5, 0.4], [-0.5, 6.5], [3.5, 6.5], [3, 0.4]];
    else if (e === 'wing') head = [[0, 0.4], [-3.5, 4], [-2, 5], [-3, 7.5], [1.5, 6.5], [2, 8.5], [6, 6], [3.5, 0.4]];
    else if (e === 'saw') head = [[0, 0.4], [-2.5, 6], [-1.5, 7.2], [0, 6.3], [1.5, 7.5], [3, 6.4], [4.5, 7.6], [5.5, 5.5], [3.5, 0.4]];
    else if (e === 'fan') head = [[1, 0.4], [-4, 7], [-1, 8], [2, 8.4], [5, 8], [7.5, 6.5], [3, 0.4]];
    else head = [[0, 0.4], ...bez([-3, 3], [-3.5, 8], [5.5, 8.5], [6, 3], 9), [3.5, 0.4]];
    P.poly(pts(F, head), 'm');
    // filo
    const far = head.slice(1, -1);
    if (far.length > 2) P.line(pts(F, far.map(([s, n]) => [s, n - 0.45])).slice(1, -1), 0.25, 0.25, 'c');
    if (o.back === 'spike') P.poly([F(0.5, -0.4), F(1.5, -5), F(3, -0.4)], 'm');
    else if (o.back === 'double') P.poly(pts(F, head.map(([s, n]) => [s, -n * 0.85])), 'm');
    else if (o.back === 'block') P.poly([F(0, -0.4), F(0, -3), F(3.5, -3), F(3.5, -0.4)], 'm~');
    P.line([F(-0.5, 0), F(4, 0)], 0.75, 0.75, 'a');
    motifAlong(P, F, o.motif, 0, 5, 3.5);
  }

  // ============================================================
  // Martillos
  // ============================================================
  const HAMMER_HEAD = ['block', 'drum', 'pick', 'octagon', 'mallet', 'star', 'anvil', 'twin'];

  function hammerWeapon(P, o) {
    const F = frame(21, 11.5);
    haft(P, F, o.haft, -20, o.top === 'spike' ? 6.5 : 2.5, 0.62);
    if (o.top === 'spike') P.poly([F(4.5, -0.7), F(8.5, 0), F(4.5, 0.7)], 'm');
    const h = o.head, big = o.big ? 1.2 : 1;
    const W = 6 * big, H = 3.4 * big;
    if (h === 'drum') { P.poly(pts(F, [[-H, -W + 1.2], [H, -W + 1.2], [H, W - 1.2], [-H, W - 1.2]]), 'm'); P.ell(...F(0, -W + 1.2), H * 0.72, H * 0.72, 'm~'); P.ell(...F(0, W - 1.2), H * 0.72, H * 0.72, 'm'); }
    else if (h === 'pick') { P.poly(pts(F, [[-H, 0], [H, 0], [H, W], [-H, W]]), 'm'); P.poly(pts(F, [[-1.4, 0], [-0.5, -W - 1.5], [1.4, 0]]), 'm'); }
    else if (h === 'octagon') P.poly(pts(F, [[-H, -W + 1.5], [-H + 1.5, -W], [H - 1.5, -W], [H, -W + 1.5], [H, W - 1.5], [H - 1.5, W], [-H + 1.5, W], [-H, W - 1.5]]), 'm');
    else if (h === 'mallet') P.poly(pts(F, [[-H - 1.2, -W + 1], [H + 1.2, -W + 1], [H + 1.2, W - 1], [-H - 1.2, W - 1]]), 'wd~');
    else if (h === 'star') { P.poly(pts(F, [[-H, -W + 1.5], [H, -W + 1.5], [H, W - 1.5], [-H, W - 1.5]]), 'm'); for (const sg of [-1, 1]) for (const s of [-1.6, 0, 1.6]) P.poly(pts(F, [[s - 0.7, sg * (W - 1.5)], [s, sg * (W + 0.6)], [s + 0.7, sg * (W - 1.5)]]), 'm'); }
    else if (h === 'anvil') P.poly(pts(F, [[-H, -W], [H, -W + 2], [H, W - 0.5], [-H, W]]), 'm');
    else if (h === 'twin') { P.poly(pts(F, [[-H, -W], [-0.4, -W], [-0.4, W], [-H, W]]), 'm'); P.poly(pts(F, [[0.4, -W], [H, -W], [H, W], [0.4, W]]), 'm~'); }
    else P.poly(pts(F, [[-H, -W], [H, -W], [H, W], [-H, W]]), 'm');
    P.line([F(H - 0.7, -W + 1), F(H - 0.7, W - 1)], 0.25, 0.25, 'c');
    if (o.bands) for (const n of [-W * 0.45, W * 0.45]) P.line([F(-H + 0.2, n), F(H - 0.2, n)], 0.35, 0.35, 'a');
    motifAlong(P, (s, n) => F(n * 0.0 + 0, s), null);
    if (o.motif) { const c = F(0, 0); motifAt(P, c, o.motif); }
  }

  // un adorno chiquito en un punto (centro de una cabeza o de un pecho)
  function motifAt(P, [x, y], kind, r = 1) {
    if (kind === 'stars') { P.put(x, y, 'g'); P.fine(x - 1.5 * r, y + 1.2 * r, 'g'); P.fine(x + 1.4 * r, y - 1.4 * r, 'hl'); }
    else if (kind === 'sun') { P.dot(x, y, 1.3 * r, 'g'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; P.fine(x + Math.cos(a) * 2.2 * r, y + Math.sin(a) * 2.2 * r, 'g'); } }
    else if (kind === 'moon') { P.dot(x, y, 1.6 * r, 'g'); P.dot(x + 0.8 * r, y - 0.6 * r, 1.3 * r, 'g~'); }
    else if (kind === 'flame') { P.poly([[x - 1.4 * r, y + 1.4 * r], [x, y - 2.2 * r], [x + 1.4 * r, y + 1.4 * r]], 'g'); P.fine(x, y + 0.6, 'f'); }
    else if (kind === 'frost') { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; P.line([[x - Math.cos(a) * 1.8 * r, y - Math.sin(a) * 1.8 * r], [x + Math.cos(a) * 1.8 * r, y + Math.sin(a) * 1.8 * r]], 0.22, 0.22, 'g'); } }
    else if (kind === 'bolt') P.line([[x + 1 * r, y - 2 * r], [x - 0.5, y], [x + 0.5, y], [x - 1 * r, y + 2 * r]], 0.3, 0.3, 'g');
    else if (kind === 'void') { P.dot(x, y, 1.4 * r, 'k'); P.fine(x, y, 'g'); }
    else if (kind === 'glow' || kind === 'runes' || kind === 'amber') { P.dot(x, y, 0.9 * r, 'g'); P.fine(x - 0.4, y - 0.4, 'hl'); }
    else if (kind === 'wave') P.line([[x - 1.8 * r, y], [x - 0.9, y - 0.7], [x, y], [x + 0.9, y + 0.7], [x + 1.8 * r, y]], 0.25, 0.25, 'g');
    else if (kind === 'circuit') { P.line([[x - 1.8 * r, y + 1], [x - 0.5, y + 1], [x - 0.5, y - 1], [x + 1.8 * r, y - 1]], 0.22, 0.22, 'g'); P.fine(x + 1.8 * r, y - 1, 'hl'); }
    else if (kind === 'bone') { P.dot(x, y - 0.4, 1.1 * r, 'c'); P.fine(x - 0.5, y - 0.5, 'k'); P.fine(x + 0.5, y - 0.5, 'k'); }
    else if (kind === 'leaf') P.poly([[x - 1.6 * r, y + 1.2 * r], [x + 0.2, y - 1.8 * r], [x + 1.4 * r, y + 0.6]], 'e');
    else if (kind === 'web') { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; P.line([[x - Math.cos(a) * 1.8 * r, y - Math.sin(a) * 1.8 * r], [x + Math.cos(a) * 1.8 * r, y + Math.sin(a) * 1.8 * r]], 0.15, 0.15, 'g'); } }
    else if (kind === 'gear') { P.dot(x, y, 1.5 * r, 'a'); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; P.fine(x + Math.cos(a) * 1.9 * r, y + Math.sin(a) * 1.9 * r, 'a'); } P.fine(x, y, 'k'); }
    else if (kind === 'blood') { P.dot(x, y + 0.4, 0.9 * r, 'r'); P.poly([[x - 0.6, y + 0.2], [x, y - 1.4 * r], [x + 0.6, y + 0.2]], 'r'); }
  }

  // ============================================================
  // Mazas, manguales y garrotes
  // ============================================================
  const MACE_HEAD = ['flanged', 'spiked', 'knobs', 'crown', 'gear', 'star'];

  function maceWeapon(P, o) {
    const h = o.head;
    if (h === 'flail' || h === 'flail2') {
      const F = frame(14, 18);
      haft(P, F, o.haft, -10, 1, 0.65);
      P.dot(...F(1.2), 0.9, 'a');
      const end = h === 'flail2' ? [27, 9] : [25.5, 5.5];
      const q = bez(F(1.6), [F(1.6)[0] + 3, F(1.6)[1] + 2], [end[0] - 3, end[1] + 3], end, 8);
      for (let i = 0; i < q.length; i += 1) P.dot(q[i][0], q[i][1], 0.45, i % 2 ? 'a~' : 'a');
      const [cx, cy] = h === 'flail2' ? [26, 11] : [25, 7.5];
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; P.poly([[cx + Math.cos(a - 0.4) * 2.8, cy + Math.sin(a - 0.4) * 2.8], [cx + Math.cos(a) * 5, cy + Math.sin(a) * 5], [cx + Math.cos(a + 0.4) * 2.8, cy + Math.sin(a + 0.4) * 2.8]], 'm'); }
      P.dot(cx, cy, 3.2, 'm'); P.dot(cx - 0.8, cy - 0.8, 1, 'c');
      if (o.motif) motifAt(P, [cx + 0.5, cy + 0.5], o.motif, 0.7);
      return;
    }
    if (h === 'nunchaku') {
      P.line([[4, 27], [12, 19]], 1.0, 1.0, 'wd'); P.line([[18, 6], [27, 10]], 1.0, 1.0, 'wd');
      P.dot(4, 27, 0.9, 'a'); P.dot(27, 10, 0.9, 'a');
      const q = bez([12, 19], [14, 13], [15, 8], [18, 6], 7);
      for (let i = 0; i < q.length; i++) P.dot(q[i][0], q[i][1], 0.4, 'm');
      for (const [x, y] of [[6, 25], [8, 23], [21, 7.3], [24, 8.6]]) P.fine(x, y, 'a');
      return;
    }
    const F = frame(20.5, 11.5);
    haft(P, F, o.haft, -18, 0, 0.62);
    const [cx, cy] = F(1.5);
    P = scaled(P, ...F(0), 1.2);
    if (h === 'flanged') { for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; P.poly([[cx, cy], [cx + Math.cos(a - 0.25) * 5, cy + Math.sin(a - 0.25) * 5], [cx + Math.cos(a + 0.25) * 5, cy + Math.sin(a + 0.25) * 5]], 'm'); } P.dot(cx, cy, 2.6, 'm~'); }
    else if (h === 'knobs') { P.dot(cx, cy, 3.6, 'm'); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; P.dot(cx + Math.cos(a) * 3.6, cy + Math.sin(a) * 3.6, 1.2, 'm'); } }
    else if (h === 'crown') { P.ell(cx, cy, 3.4, 3, 'm'); for (const a of [-2.4, -1.6, -0.8, 0]) P.poly([[cx + Math.cos(a - 0.25) * 2.8, cy + Math.sin(a - 0.25) * 2.8], [cx + Math.cos(a) * 6, cy + Math.sin(a) * 6], [cx + Math.cos(a + 0.25) * 2.8, cy + Math.sin(a + 0.25) * 2.8]], 'a'); }
    else if (h === 'gear') { for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; P.rect(cx + Math.cos(a) * 4.2 - 0.8, cy + Math.sin(a) * 4.2 - 0.8, 1.6, 1.6, 'm'); } P.dot(cx, cy, 4, 'm'); P.dot(cx, cy, 1.5, 'k'); }
    else if (h === 'star') { const q = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2; const r = i % 2 ? 2.4 : 5.8; q.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } P.poly(q, 'm'); }
    else { for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; P.poly([[cx + Math.cos(a - 0.35) * 3.4, cy + Math.sin(a - 0.35) * 3.4], [cx + Math.cos(a) * 6, cy + Math.sin(a) * 6], [cx + Math.cos(a + 0.35) * 3.4, cy + Math.sin(a + 0.35) * 3.4]], 'm'); } P.dot(cx, cy, 3.8, 'm'); }
    P.dot(cx - 1, cy - 1, 1, 'c');
    if (o.motif) motifAt(P, [cx + 0.4, cy + 0.4], o.motif, 0.7);
  }

  function clubWeapon(P, o) {
    if (o.head === 'stone') {
      P.line([[6, 27], [19, 14]], 0.9, 0.9, 'wd');
      P.poly([[16, 12], [20, 6], [27, 7], [28, 13], [23, 18], [17, 17]], 'm');
      P.poly([[20, 6], [27, 7], [24, 10]], 'c');
      P.line([[15.5, 16], [19, 13.5]], 0.6, 0.6, 'a'); P.line([[16.5, 14], [18, 16.5]], 0.4, 0.4, 'a');
      return;
    }
    if (o.head === 'bone') {
      P.line([[6, 27], [24, 9]], 1.0, 2.6, 't', 1.6);
      P.dot(25, 6.5, 2.2, 't'); P.dot(27, 9, 2.2, 't'); P.dot(5, 28, 1.3, 't');
      P.line([[9, 23], [20, 12]], 0.3, 0.3, 't~');
      return;
    }
    P.line([[6, 27], [24, 9]], 1.1, 3.3, 'wd', 2.0);
    for (const [x, y] of [[19, 11], [22, 12.5], [21, 8], [16, 15], [24, 7], [13.5, 17]]) P.dot(x, y, 0.8, 'wd~');
  }

  // ============================================================
  // Bastones, varitas y cetros
  // ============================================================
  const STAFF_HEAD = ['claw', 'crystal', 'moon', 'star', 'ring', 'branch', 'skull', 'fork', 'crook', 'eye', 'wings', 'trio', 'hex', 'sun', 'cage', 'flame'];
  const SHAFTS = ['plain', 'knotted', 'twisted', 'banded', 'wrapped'];

  function staffShaft(P, F, style, s0, s1) {
    P.line([F(s0), F(s1)], 0.6, 0.52, 'wd');
    if (style === 'knotted') for (const s of [s0 + 5, s0 + 11, s0 + 17]) P.dot(...F(s, 0.25), 0.75, 'wd~');
    else if (style === 'twisted') for (let s = s0 + 1; s < s1 - 1; s += 1.4) P.fine(...F(s, (Math.round(s) % 2 ? 0.35 : -0.35)), 'wd~');
    else if (style === 'banded') for (const s of [s0 + 4, s0 + 12, s1 - 2]) P.line([F(s, -0.75), F(s, 0.75)], 0.4, 0.4, 'a');
    else if (style === 'wrapped') for (let s = s1 - 7; s < s1 - 1; s += 1.1) P.line([F(s, -0.6), F(s + 0.5, 0.6)], 0.18, 0.18, 'a');
    P.dot(...F(s0), 0.6, 'a');
  }

  function staffHead(P, F, h, s) {
    const [cx, cy] = F(s + 2.5);
    switch (h) {
      case 'crystal': P.poly([F(s, -0.6), F(s + 2, -2.4), F(s + 8.5, 0), F(s + 2, 2.4), F(s, 0.6)], 'c'); P.line([F(s + 2, -1), F(s + 7, 0)], 0.25, 0.25, 'hl'); P.line([F(s - 0.3, -1.6), F(s + 1, -2.6)], 0.4, 0.4, 'a'); P.line([F(s - 0.3, 1.6), F(s + 1, 2.6)], 0.4, 0.4, 'a'); break;
      case 'flame': P.poly(pts(F, [[s, -1.2], [s + 3.5, -3], [s + 3, -1.2], [s + 8, -1.5], [s + 6, 0], [s + 9, 1.5], [s + 4.5, 1.8], [s + 4, 3.2], [s, 1.2]]), 'f'); P.poly(pts(F, [[s + 0.5, -0.6], [s + 4.5, -0.3], [s + 5.5, 0.6], [s + 0.5, 0.6]]), 'g'); break;
      case 'moon': P.line(bez(F(s, 0), F(s + 4, -5), F(s + 8.5, -2), F(s + 8, 1.5), 10), 0.9, 0.35, 'a'); P.dot(...F(s + 4.5, 0.6), 1.3, 'g'); P.fine(...F(s + 4.8, 0.2), 'hl'); break;
      case 'star': { const [x, y] = F(s + 4.5); const q = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 4; const r = i % 2 ? 1.6 : 4; q.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } P.line([F(s - 0.5), F(s + 2)], 0.6, 0.6, 'a'); P.poly(q, 'g'); P.dot(x, y, 0.8, 'hl'); break; }
      case 'ring': { const [x, y] = F(s + 4.5); P.dot(x, y, 4, 'a'); P.dot(x, y, 2.9, null); P.dot(x, y, 1.5, 'g'); P.fine(x - 0.5, y - 0.5, 'hl'); P.line([F(s - 0.4), F(s + 0.8)], 0.7, 0.7, 'a'); break; }
      case 'branch': P.line(bez(F(s, 0), F(s + 3, -3), F(s + 6, -2), F(s + 8, -4), 8), 0.45, 0.3, 'wd'); P.line(bez(F(s, 0), F(s + 3, 2.5), F(s + 6, 1), F(s + 7, 3.5), 8), 0.45, 0.3, 'wd'); for (const [a, b] of [[s + 8, -4], [s + 7, 3.5], [s + 5, -3], [s + 4.5, 2]]) { const [x, y] = F(a, b); P.ell(x, y, 1.3, 0.9, 'e'); } P.dot(...F(s + 4.5, 0), 1.4, 'g'); break;
      case 'skull': { const [x, y] = F(s + 3.5); P.line([F(s - 0.5), F(s + 1.5)], 0.6, 0.6, 'a'); P.ell(x, y - 0.4, 3.2, 2.9, 't'); P.rect(x - 1.6, y + 1.6, 3.2, 1.6, 't'); P.dot(x - 1.2, y - 0.4, 0.75, 'g'); P.dot(x + 1.2, y - 0.4, 0.75, 'g'); P.fine(x, y + 1, 'k'); break; }
      case 'fork': P.line([F(s, 0), F(s + 2, -2.4), F(s + 8, -2.6)], 0.5, 0.3, 'a'); P.line([F(s, 0), F(s + 2, 2.4), F(s + 8, 2.6)], 0.5, 0.3, 'a'); P.dot(...F(s + 4.5, 0), 1.6, 'g'); P.fine(...F(s + 4.7, -0.4), 'hl'); break;
      case 'crook': P.line(bez(F(s, 0), F(s + 7, 0), F(s + 9, -5), F(s + 5, -6), 10), 0.6, 0.45, 'wd'); P.dot(...F(s + 4.3, -4.8), 1.2, 'g'); break;
      case 'eye': { const [x, y] = F(s + 4); P.line([F(s - 0.5), F(s + 1)], 0.6, 0.6, 'a'); P.ell(x, y, 3.6, 2.4, 't'); P.dot(x, y, 1.5, 'g'); P.dot(x, y, 0.7, 'k'); P.fine(x - 0.6, y - 0.6, 'hl'); break; }
      case 'wings': { const [x, y] = F(s + 3); P.poly([[x, y], [x - 5, y - 4], [x - 3.5, y - 0.6], [x - 5, y + 1]], 'c'); P.poly([[x, y], [x + 4, y + 5], [x + 0.6, y + 3.5], [x - 1, y + 5]], 'c'); P.dot(x + 0.6, y - 0.6, 1.8, 'g'); P.fine(x, y - 1, 'hl'); break; }
      case 'trio': for (const [a, b] of [[s + 2.5, -2.2], [s + 2.5, 2.2], [s + 5.5, 0]]) { P.line([F(s), F(a, b)], 0.3, 0.3, 'a'); P.dot(...F(a, b), 1.25, 'g'); } break;
      case 'hex': { const [x, y] = F(s + 4); const q = []; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; q.push([x + Math.cos(a) * 3.2, y + Math.sin(a) * 3.2]); } P.line([F(s - 0.5), F(s + 1.2)], 0.6, 0.6, 'a'); P.poly(q, 'a'); P.dot(x, y, 1.8, 'g'); P.fine(x - 0.5, y - 0.6, 'hl'); break; }
      case 'sun': { const [x, y] = F(s + 4); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; P.line([[x, y], [x + Math.cos(a) * (i % 2 ? 3.2 : 4.4), y + Math.sin(a) * (i % 2 ? 3.2 : 4.4)]], 0.35, 0.15, 'a'); } P.dot(x, y, 2.1, 'g'); P.fine(x - 0.5, y - 0.5, 'hl'); break; }
      case 'cage': { const [x, y] = F(s + 4); P.dot(x, y, 2, 'g'); for (const b of [-1, 1]) P.line(bez(F(s, 0), F(s + 1.5, b * 4), F(s + 6.5, b * 4), F(s + 8, 0), 8), 0.3, 0.3, 'a'); P.line([F(s), F(s + 8)], 0.25, 0.25, 'a'); P.fine(x - 0.6, y - 0.6, 'hl'); break; }
      default:
        P.line(bez(F(s, 0), F(s + 1, -3), F(s + 5, -3.5), F(s + 7, -1.5), 8), 0.55, 0.4, 'wd');
        P.line(bez(F(s, 0), F(s + 1, 3), F(s + 5, 3.5), F(s + 7, 1.5), 8), 0.55, 0.4, 'wd');
        P.dot(...F(s + 4, 0), 2.8, 'g'); P.fine(cx, cy - 1, 'hl');
    }
  }

  function staffWeapon(P, o) {
    // v3.100.0: cabeza más grande (antes era una bolita en la punta de un palito)
    const F = frame(19.6, 13.4);
    staffShaft(P, F, o.shaft, -21, 0.5);
    staffHead(scaled(P, ...F(0), 1.4), F, o.head, 0);
  }

  const WAND_TIP = ['star', 'orb', 'gem', 'spark', 'leaf', 'gear', 'heart', 'moon'];
  function wandWeapon(P, o) {
    const F = frame(18, 15);
    const P0 = P;
    P.line([F(-13), F(1)], 0.6, 0.42, 'wd');
    if (o.shaft === 'banded') for (const s of [-9, -5]) P.line([F(s, -0.6), F(s, 0.6)], 0.3, 0.3, 'a');
    if (o.shaft === 'twisted') for (let s = -12; s < 0; s += 1.4) P.fine(...F(s, Math.round(s) % 2 ? 0.3 : -0.3), 'wd~');
    P.dot(...F(-13), 0.7, 'a');
    const [x, y] = F(3.5);
    const t = o.head;
    P = scaled(P0, ...F(1), 1.45);
    if (t === 'star') { const q = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2; const r = i % 2 ? 1.3 : 3.2; q.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } P.poly(q, 'g'); P.fine(x, y, 'hl'); }
    else if (t === 'orb') { P.dot(x, y, 2.2, 'g'); P.fine(x - 0.6, y - 0.6, 'hl'); P.line([F(0.6, -1.2), F(1.3, 0), F(0.6, 1.2)], 0.3, 0.3, 'a'); }
    else if (t === 'gem') { P.poly([[x, y - 3], [x + 2, y], [x, y + 3], [x - 2, y]], 'g'); P.line([[x, y - 2.4], [x, y + 2]], 0.2, 0.2, 'hl'); }
    else if (t === 'spark') { for (const [dx, dy] of [[0, 0], [-1.6, 0], [1.6, 0], [0, -1.6], [0, 1.6]]) P.put(x + dx, y + dy, 'g'); P.fine(x + 2.6, y - 2.6, 'hl'); P.fine(x - 2.4, y - 2, 'g'); P.fine(x + 2.2, y + 2.4, 'g'); }
    else if (t === 'leaf') { P.poly([[x - 2.6, y + 2.6], [x - 0.5, y - 2], [x + 3, y - 3], [x + 2, y + 0.5]], 'e'); P.line([[x - 2.4, y + 2.4], [x + 2.6, y - 2.6]], 0.15, 0.15, 'e~'); P.fine(x, y, 'g'); }
    else if (t === 'gear') { P.dot(x, y, 2.2, 'a'); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; P.fine(x + Math.cos(a) * 2.8, y + Math.sin(a) * 2.8, 'a'); } P.dot(x, y, 0.9, 'g'); }
    else if (t === 'heart') { P.dot(x - 1, y - 0.8, 1.3, 'g'); P.dot(x + 1, y - 0.8, 1.3, 'g'); P.poly([[x - 2.2, y - 0.4], [x + 2.2, y - 0.4], [x, y + 2.6]], 'g'); P.fine(x - 1.2, y - 1.2, 'hl'); }
    else { P.dot(x, y, 2.4, 'g'); P.dot(x + 1.2, y - 1, 1.9, null); }
  }

  const SCEPTER_HEAD = ['crown', 'cage', 'wings', 'fleur', 'disk', 'horns'];
  function scepterWeapon(P, o) {
    const F = frame(19, 14);
    P.line([F(-16), F(0)], 0.62, 0.55, 'a');
    for (const s of [-12, -6]) P.dot(...F(s), 0.75, 'a~');
    P.dot(...F(-16), 0.8, 'a');
    P = scaled(P, ...F(0), 1.35);
    const [x, y] = F(3.5);
    const h = o.head;
    if (h === 'cage') { for (const b of [-1, 1]) P.line(bez(F(0, 0), F(1, b * 3.5), F(6, b * 3.5), F(7, 0), 8), 0.3, 0.3, 'a'); P.dot(x, y, 1.9, 'g'); }
    else if (h === 'wings') { P.poly([[x, y], [x - 4.5, y - 3], [x - 2, y + 0.5]], 'a'); P.poly([[x, y], [x + 3, y + 4.5], [x - 0.5, y + 2]], 'a'); P.dot(x + 0.5, y - 0.5, 1.8, 'g'); }
    else if (h === 'fleur') { P.poly([F(0, -0.8), F(7, 0), F(0, 0.8)], 'a'); P.line(bez(F(1, 0), F(3, -4), F(6, -3.5), F(5, -1.5), 6), 0.4, 0.3, 'a'); P.line(bez(F(1, 0), F(3, 4), F(6, 3.5), F(5, 1.5), 6), 0.4, 0.3, 'a'); P.dot(...F(2), 1.1, 'g'); }
    else if (h === 'disk') { P.dot(x, y, 3.2, 'a'); P.dot(x, y, 2.2, 'g'); P.fine(x - 0.6, y - 0.6, 'hl'); }
    else if (h === 'horns') { P.line(bez(F(0, 0), F(3, -1), F(5, -4), F(4, -5.5), 6), 0.6, 0.2, 'a'); P.line(bez(F(0, 0), F(3, 1), F(5, 4), F(4, 5.5), 6), 0.6, 0.2, 'a'); P.dot(x, y, 1.7, 'g'); }
    else { for (let i = 0; i < 4; i++) { const a = -Math.PI / 4 + (i - 1.5) * 0.7; P.line([[x - 1, y + 1], [x - 1 + Math.cos(a) * 6, y + 1 + Math.sin(a) * 6]], 0.6, 0.3, 'a'); } P.dot(x, y, 2.6, 'g'); }
    P.fine(x - 0.8, y - 0.8, 'hl');
  }

  // ============================================================
  // Arcos y ballestas
  // ============================================================
  const BOW_BODY = ['simple', 'recurve', 'long', 'cupid', 'horned', 'wing', 'segmented', 'pulley'];

  function bowWeapon(P, o) {
    const b = o.body;
    const top = [24, 4], bot = [5.5, 27];
    let ctl = [[31, 14], [18, 32]];
    if (b === 'long') { top[0] = 26; top[1] = 2.5; bot[0] = 3.5; bot[1] = 29; ctl = [[32, 14], [18, 33]]; }
    if (b === 'cupid') ctl = [[33, 10], [22, 35]];
    P.line([top, bot], 0.22, 0.22, o.string || 'hl');
    if (o.arrow) { P.line([[10, 22], [27.5, 4.5]], 0.3, 0.3, 'wd'); P.poly([[27.5, 4.5], [25.6, 5], [27, 6.4]], 'm'); P.line([[10, 22], [8.6, 21.6]], 0.3, 0.3, 'c'); P.line([[10, 22], [10.4, 23.4]], 0.3, 0.3, 'c'); }
    if (b === 'segmented') {
      const q = bez(top, ctl[0], ctl[1], bot, 14);
      for (let i = 0; i < q.length - 1; i++) P.line([q[i], q[i + 1]], 1.0, 1.0, i % 3 === 1 ? 'a' : 'wd');
    } else if (b === 'cupid') {
      P.line(bez(top, [29, 6], [25, 15], [21, 17], 8), 1.0, 1.1, 'wd'); P.line(bez([21, 17], [16, 21], [10, 22], bot, 8), 1.1, 1.0, 'wd');
    } else {
      P.line(bez(top, ctl[0], ctl[1], bot, 18), b === 'long' ? 1.1 : 1.3, b === 'long' ? 1.1 : 1.3, 'wd', 2.1);
    }
    P.dot(22.5, 22, 1.3, 'a');
    if (o.grip) P.line([[21.3, 20.6], [23.7, 23.6]], 0.6, 0.6, 'k');
    if (b === 'recurve') { P.line([top, [26.5, 1.5], [27.5, 3]], 0.55, 0.3, 'wd'); P.line([bot, [2.5, 28], [3.5, 30]], 0.55, 0.3, 'wd'); }
    else if (b === 'horned') { P.line([top, [27, 1], [29, 1.5]], 0.6, 0.25, 'c'); P.line([bot, [2, 29], [2.5, 31]], 0.6, 0.25, 'c'); }
    else if (b === 'wing') { for (const [x, y] of [[27, 7], [28.5, 11], [28, 15]]) P.poly([[x - 1.5, y - 1], [x + 2.5, y - 2.5], [x, y + 1]], 'c'); for (const [x, y] of [[10, 28.5], [14, 28.5], [18, 27]]) P.poly([[x - 1, y - 1.5], [x - 2.5, y + 2.5], [x + 1, y]], 'c'); }
    else if (b === 'pulley') { P.dot(top[0], top[1], 1.4, 'a'); P.dot(bot[0], bot[1], 1.4, 'a'); P.fine(top[0], top[1], 'g'); P.fine(bot[0], bot[1], 'g'); }
    if (o.tips === 'leaf') { P.poly([top, [27.5, 1], [26.5, 5]], 'e'); P.poly([bot, [2, 30.5], [6.5, 29.5]], 'e'); }
    else if (o.tips === 'gem') { P.dot(top[0], top[1], 0.9, 'g'); P.dot(bot[0], bot[1], 0.9, 'g'); }
    else if (o.tips === 'blade') { P.poly([top, [27, 2], [25.5, 5.5]], 'm'); P.poly([bot, [3, 30], [6.5, 28.5]], 'm'); }
    if (o.motif) motifAt(P, [27.5, 13], o.motif, 0.6);
  }

  function crossbowWeapon(P, o) {
    P.line([[5, 27], [21, 11]], 1.3, 1.1, 'wd');
    const arms = o.head === 'heavy' ? [[12, 4], [19, 7], [24, 12], [28, 21]] : [[14, 6], [21, 9], [24, 13], [27, 19]];
    P.line(bez(arms[0], arms[1], arms[2], arms[3], 10), o.head === 'heavy' ? 1.3 : 1.0, 1.0, 'm');
    P.line([arms[0], [19.5, 14.5], arms[3]], 0.3, 0.3, 'hl');
    P.line([[11, 21], [26.5, 5.5]], 0.45, 0.45, 'm');
    P.poly([[26, 4], [29, 3], [28, 6]], 'm');
    P.rect(8.5, 22.5, 3, 2, 'a');
    if (o.motif) motifAt(P, [16, 16], o.motif, 0.7);
  }

  // ============================================================
  // Lanzas
  // ============================================================
  const SPEAR_TIP = ['leaf', 'needle', 'broad', 'barbed', 'winged', 'trident', 'glaive', 'crescent', 'double', 'flame', 'serpent', 'hook'];
  const SPEAR_NECK = ['ring', 'tassel', 'none', 'wrap'];

  function spearWeapon(P, o) {
    const F = frame(21.5, 10.5);
    haft(P, F, o.haft, -25, 0.5, 0.5);
    const t = o.head;
    let q;
    if (t === 'needle') q = [[0, -0.7], [9, 0], [0, 0.7]];
    else if (t === 'broad') q = [[0, -0.6], [2, -2.6], [7, -1.6], [10, 0], [7, 1.6], [2, 2.6], [0, 0.6]];
    else if (t === 'barbed') q = [[0, -0.6], [2.5, -2.8], [2, -0.8], [5, -1.7], [9.5, 0], [5, 1.7], [2, 0.8], [2.5, 2.8], [0, 0.6]];
    else if (t === 'winged') q = [[0, -0.6], [1, -3.2], [1.8, -0.9], [4, -1.6], [9, 0], [4, 1.6], [1.8, 0.9], [1, 3.2], [0, 0.6]];
    else if (t === 'trident') q = null;
    else if (t === 'glaive') q = [[0, -0.7], ...bez([1, -1.2], [5, -2.8], [9, -2], [11, 0.5], 8), [6, 1], [0, 0.7]];
    else if (t === 'crescent') q = null;
    else if (t === 'double') q = [[0, -0.6], [2, -1.9], [4, -0.6], [6, -1.9], [9.5, 0], [6, 1.9], [4, 0.6], [2, 1.9], [0, 0.6]];
    else if (t === 'flame') q = [[0, -0.6], [2, -2], [3, -0.6], [5, -1.8], [7, -0.3], [10, 0.4], [6, 1.6], [4, 0.8], [2.5, 2], [0, 0.6]];
    else if (t === 'serpent') q = [[0, -0.6], [2, -1.6], [3.5, -0.2], [5, -1.6], [6.5, -0.3], [9.5, 0], [6.5, 0.9], [5, 0.2], [3.5, 1.6], [2, 0.2], [0, 0.6]];
    else if (t === 'hook') q = [[0, -0.6], [6, -1.2], [9.5, 0], [6, 1.2], [4, 1.4], [3, 3.6], [2, 1.2], [0, 0.6]];
    else q = [[0, -0.6], [3, -1.9], [9, 0], [3, 1.9], [0, 0.6]];
    if (t === 'trident') {
      P.line([F(0.5, -3), F(0.5, 3)], 0.6, 0.6, 'm');
      for (const n of [-3, 0, 3]) { P.line([F(0.5, n), F(n ? 6 : 7.5, n)], 0.45, 0.45, 'm'); P.poly([F(n ? 5.5 : 7, n - 0.9), F(n ? 8 : 9.5, n), F(n ? 5.5 : 7, n + 0.9)], 'm'); }
    } else if (t === 'crescent') {
      P.line([F(0), F(9)], 0.4, 0.4, 'm'); P.poly([F(8, -0.7), F(10.5, 0), F(8, 0.7)], 'm');
      P.line(bez(F(3, -4), F(5.5, -1.5), F(5.5, 1.5), F(3, 4), 8), 0.65, 0.65, 'm');
    } else {
      P.poly(pts(F, q), 'm');
      P.line([F(1, -0.2), F(7.5, -0.2)], 0.22, 0.22, 'c');
    }
    const neck = o.neck;
    if (neck === 'ring') P.dot(...F(0), 1.1, 'a');
    else if (neck === 'tassel') { P.dot(...F(-0.2), 0.8, 'a'); P.line([F(-0.5, 0.5), F(-3.5, 2.5)], 0.5, 0.2, 'r'); P.line([F(-0.5, 0.5), F(-2.5, 3.2)], 0.4, 0.15, 'r~'); }
    else if (neck === 'wrap') P.line([F(-2.2), F(0)], 0.75, 0.75, 'a');
    if (o.butt) P.poly([F(-24.5, -0.6), F(-27, 0), F(-24.5, 0.6)], 'm');
    if (o.motif) motifAlong(P, F, o.motif, 0.5, 8, 0);
  }

  // ============================================================
  // Armaduras: silueta + hombreras + cuello + cinto + emblema + tela
  // ============================================================
  const SHOULDERS = ['none', 'round', 'spiked', 'layered', 'fur', 'wing', 'square'];
  const COLLARS = ['v', 'high', 'hood', 'fur', 'round'];
  const BELTS = ['none', 'belt', 'sash', 'tassets'];
  const EMBLEMS = ['none', 'diamond', 'cross', 'circle', 'chevron', 'bar'];

  function armorBody(P, kind) {
    if (kind === 'robe') {
      P.poly([[10.5, 6], [21.5, 6], [25, 10], [28, 29.5], [4, 29.5], [7, 10]], 'b');
      P.line([[16, 12], [16, 27.5]], 0.5, 0.5, 'a');
      P.rect(4.5, 27.6, 23, 1.9, 'a');
      return;
    }
    const sleeves = kind !== 'breastplate' && kind !== 'plate';
    if (sleeves) P.poly([[9, 5.5], [23, 5.5], [27.5, 10], [26, 16], [23, 15], [23, 28], [9, 28], [9, 15], [6, 16], [4.5, 10]], 'b');
    else P.poly([[8.5, 6.5], [23.5, 6.5], [25, 12], [23.5, 25], [16, 28.5], [8.5, 25], [7, 12]], 'b');
    if (kind === 'plate' || kind === 'breastplate') {
      P.line([[16, 9.5], [16, 24]], 0.45, 0.45, 'c');
      P.line([[10, 9], [10.5, 18]], 0.35, 0.35, 'c');
      if (kind === 'plate') for (const y of [21.5, 24]) P.line([[10, y], [22, y]], 0.4, 0.4, 'b~');
    }
    if (kind === 'leather' || kind === 'studded') for (let y = 11; y < 20; y += 2) { P.put(11, y, 'b~'); P.put(20, y, 'b~'); }
    if (kind === 'studded') for (let y = 11; y < 20; y += 3) for (let x = 12; x < 21; x += 3) P.put(x, y, 'm');
    if (kind === 'brigandine') for (let y = 10; y < 20; y += 2.5) for (let x = 11; x < 22; x += 2.5) P.put(x, y, 'm');
    if (kind === 'chain') P.recolor(['b'], 'b~', (x, y) => (Math.floor(x) + Math.floor(y)) % 2 === 0 && y > 6);
    if (kind === 'tabard') P.poly([[12.5, 9], [19.5, 9], [19.5, 27.5], [16, 29.5], [12.5, 27.5]], 'c');
  }

  function armorPattern(P, pat) {
    if (pat === 'scales') P.recolor(['b'], 'c', (x, y) => ((Math.floor(y) % 3 === 0) && (Math.floor(x) + Math.floor(y / 3)) % 3 === 0));
    else if (pat === 'stripes') P.recolor(['b'], 'b~', (x, y) => Math.floor(x) % 4 === 0 && y > 9);
    else if (pat === 'quilt') P.recolor(['b'], 'b~', (x, y) => (Math.floor(x) + Math.floor(y)) % 5 === 0 && y > 9);
    else if (pat === 'bands') P.recolor(['b'], 'b~', (x, y) => Math.floor(y) % 3 === 0 && y > 9);
    else if (pat === 'hex') P.recolor(['b'], 'g', (x, y) => (Math.floor(y) % 4 === 0 && Math.floor(x) % 4 === 1) || (Math.floor(y) % 4 === 2 && Math.floor(x) % 4 === 3));
    else if (pat === 'circuit') { P.line([[10, 12], [13, 12], [13, 18], [11, 18]], 0.2, 0.2, 'g'); P.line([[22, 13], [19, 13], [19, 20], [21, 20]], 0.2, 0.2, 'g'); }
    else if (pat === 'stars') for (const [x, y] of [[9, 16], [21, 13], [12, 23], [22, 21], [18, 26], [8, 25]]) P.put(x, y, 'g');
    else if (pat === 'runes') for (const [x, y] of [[12, 12], [20, 12], [13, 19], [19, 19]]) P.put(x, y, 'g');
    else if (pat === 'sheen') P.line([[11, 10], [13, 20]], 0.4, 0.4, 'g');
    else if (pat === 'bone') for (const y of [11, 14, 17]) P.line([[10.5, y], [21.5, y]], 0.45, 0.45, 'c');
    else if (pat === 'feathers') for (let y = 12; y < 27; y += 3) for (let x = 9 + (y % 2); x < 23; x += 3) P.poly([[x, y], [x + 1.2, y + 2.2], [x - 1.2, y + 2.2]], 'c');
    else if (pat === 'web') { for (let i = 0; i < 5; i++) { const a = Math.PI * (0.15 + i * 0.17); P.line([[16, 11], [16 + Math.cos(a) * 9, 11 + Math.sin(a) * 9]], 0.15, 0.15, 'c'); } }
  }

  function armorWeapon(P, o) {
    const kind = o.kind || 'tunic';
    // cuello de atrás (capucha) antes del cuerpo
    if (o.collar === 'hood') P.ell(16, 6.5, 6.5, 5.2, 'b~');
    if (kind === 'robe' && o.collar !== 'hood') P.ell(16, 7, 5.5, 4, 'b~');
    armorBody(P, kind);
    armorPattern(P, o.pat);
    // cuello
    const robe = kind === 'robe';
    if (o.collar === 'high') { P.poly([[12, 3.5], [20, 3.5], [21, 7.5], [11, 7.5]], 'a'); P.line([[12.5, 4.5], [19.5, 4.5]], 0.25, 0.25, 'c'); }
    else if (o.collar === 'fur') { for (let x = 10; x <= 22; x += 2) P.dot(x, 6.3 + Math.abs(16 - x) * 0.08, 1.4, 'wg'); }
    else if (o.collar === 'round') { P.ell(16, 6.5, 3.4, 2.1, null); P.line(bez([12.5, 6], [13, 9], [19, 9], [19.5, 6], 8), 0.35, 0.35, 'a'); }
    else if (o.collar === 'hood') P.poly([[13, 6], [19, 6], [16, 11]], 'b~');
    else P.poly([[13, 5], [19, 5], [16, 9.5]], robe ? 'b~' : null);
    // hombreras
    const sh = o.shoulder;
    if (sh === 'round') { P.ell(6.8, 9.6, 4, 3.3, 'm'); P.ell(25.2, 9.6, 4, 3.3, 'm'); P.line([[4, 9], [8, 7]], 0.25, 0.25, 'c'); }
    else if (sh === 'spiked') { for (const [x, d] of [[6.8, -1], [25.2, 1]]) { P.ell(x, 9.6, 3.6, 3, 'm'); P.poly([[x - 1.2, 7.5], [x + d * 2.2, 2.5], [x + 1.2, 7.5]], 'c'); } }
    else if (sh === 'layered') { for (const [x, d] of [[6.8, -1], [25.2, 1]]) for (let i = 0; i < 3; i++) P.ell(x + d * i * 0.5, 8.8 + i * 1.8, 3.8 - i * 0.4, 1.5, i % 2 ? 'm~' : 'm'); }
    else if (sh === 'fur') { for (const x of [6.5, 25.5]) for (const [dx, dy] of [[-2, 0], [0, -1.2], [2, 0], [0, 1]]) P.dot(x + dx, 9 + dy, 1.7, 'wg'); }
    else if (sh === 'wing') { P.poly([[9, 7], [2, 3], [3.5, 7], [1.5, 9], [7, 11]], 'c'); P.poly([[23, 7], [30, 3], [28.5, 7], [30.5, 9], [25, 11]], 'c'); }
    else if (sh === 'square') { P.rect(3.5, 7.5, 6, 4.5, 'm'); P.rect(22.5, 7.5, 6, 4.5, 'm'); P.line([[3.5, 10], [9.5, 10]], 0.25, 0.25, 'm~'); P.line([[22.5, 10], [28.5, 10]], 0.25, 0.25, 'm~'); }
    // cinto
    const bl = o.belt;
    const by = kind === 'breastplate' || kind === 'plate' ? 19 : 20.5;
    if (bl === 'belt') { P.rect(8.6, by, 14.8, 1.9, 'a'); P.rect(14.8, by - 0.2, 2.4, 2.3, 'c'); P.fine(16, by + 0.9, 'a~'); }
    else if (bl === 'sash') { P.poly([[9, by - 1], [23, by + 1], [23, by + 3], [9, by + 1]], 'a'); P.poly([[19, by + 2], [21, by + 7], [22.5, by + 6.5], [21.5, by + 2.5]], 'a~'); }
    else if (bl === 'tassets') { P.rect(8.6, by, 14.8, 1.5, 'a'); for (const x of [9.5, 13.2, 16.9, 20.6]) P.poly([[x, by + 1.5], [x + 3.2, by + 1.5], [x + 2.9, by + 6], [x + 0.3, by + 6]], x === 13.2 || x === 20.6 ? 'm~' : 'm'); }
    // emblema / adorno del pecho
    const ex = 16, ey = robe ? 15 : 14;
    if (o.motif) motifAt(P, [ex, ey], o.motif, 1.1);
    else if (o.emblem === 'diamond') P.poly([[ex, ey - 2.4], [ex + 1.8, ey], [ex, ey + 2.4], [ex - 1.8, ey]], 'g');
    else if (o.emblem === 'cross') { P.rect(ex - 0.6, ey - 2.4, 1.2, 4.8, 'g'); P.rect(ex - 2, ey - 1, 4, 1.2, 'g'); }
    else if (o.emblem === 'circle') { P.dot(ex, ey, 1.9, 'a'); P.dot(ex, ey, 1, 'g'); }
    else if (o.emblem === 'chevron') P.line([[ex - 2.5, ey - 1], [ex, ey + 1.5], [ex + 2.5, ey - 1]], 0.45, 0.45, 'g');
    else if (o.emblem === 'bar') P.line([[ex - 3, ey + 2], [ex + 3, ey - 2]], 0.5, 0.5, 'a');
    // ruedo
    if (o.hem === 'jagged') for (let x = robe ? 5 : 9.5; x < (robe ? 27 : 22.5); x += 2.6) P.poly([[x, robe ? 29 : 27.5], [x + 1.3, robe ? 31 : 29.8], [x + 2.6, robe ? 29 : 27.5]], 'b');
  }

  // ============================================================
  // Pergaminos con su sello y su dibujo
  // ============================================================
  const GLYPHS = ['flame', 'flake', 'bolt', 'cross', 'shield', 'drop', 'skull', 'leaf', 'fist', 'eye', 'wind', 'wave', 'star', 'thorns', 'moon', 'sun', 'spiral', 'heart', 'hourglass', 'chain'];
  function glyph(P, kind, x, y, k) {
    switch (kind) {
      case 'flame': P.poly([[x - 1.8, y + 2], [x - 1.2, y - 0.4], [x - 0.2, y + 0.6], [x + 0.2, y - 2.4], [x + 1.8, y + 0.4], [x + 1.6, y + 2]], k); break;
      case 'flake': for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; P.line([[x - Math.cos(a) * 2.2, y - Math.sin(a) * 2.2], [x + Math.cos(a) * 2.2, y + Math.sin(a) * 2.2]], 0.28, 0.28, k); } break;
      case 'bolt': P.poly([[x + 0.8, y - 2.6], [x - 1.4, y + 0.4], [x, y + 0.4], [x - 0.8, y + 2.6], [x + 1.6, y - 0.6], [x + 0.2, y - 0.6]], k); break;
      case 'cross': P.rect(x - 0.6, y - 2.2, 1.2, 4.4, k); P.rect(x - 2.2, y - 0.6, 4.4, 1.2, k); break;
      case 'shield': P.poly([[x - 2, y - 2], [x + 2, y - 2], [x + 1.8, y + 0.8], [x, y + 2.4], [x - 1.8, y + 0.8]], k); break;
      case 'drop': P.dot(x, y + 0.7, 1.5, k); P.poly([[x - 1.2, y + 0.2], [x, y - 2.4], [x + 1.2, y + 0.2]], k); break;
      case 'skull': P.ell(x, y - 0.4, 1.9, 1.7, k); P.rect(x - 1, y + 0.8, 2, 1.4, k); P.fine(x - 0.7, y - 0.4, 'b'); P.fine(x + 0.7, y - 0.4, 'b'); break;
      case 'leaf': P.poly([[x - 2, y + 2], [x - 1, y - 1], [x + 2, y - 2], [x + 1, y + 1]], k); break;
      case 'fist': P.rect(x - 1.8, y - 1.2, 3.6, 3, k); P.rect(x - 1.8, y - 2.2, 3.6, 1, k); P.fine(x - 0.6, y - 1.6, 'b'); break;
      case 'eye': P.ell(x, y, 2.2, 1.2, k); P.dot(x, y, 0.6, 'b'); break;
      case 'wind': P.line([[x - 2.2, y - 1], [x + 1.4, y - 1], [x + 1.8, y - 2]], 0.25, 0.25, k); P.line([[x - 2.2, y + 0.4], [x + 2, y + 0.4]], 0.25, 0.25, k); P.line([[x - 1.6, y + 1.8], [x + 1, y + 1.8], [x + 1.4, y + 2.6]], 0.25, 0.25, k); break;
      case 'wave': P.line([[x - 2.4, y], [x - 1.2, y - 1], [x, y], [x + 1.2, y + 1], [x + 2.4, y]], 0.32, 0.32, k); break;
      case 'star': { const q = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2; const r = i % 2 ? 1 : 2.4; q.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } P.poly(q, k); break; }
      case 'thorns': P.line([[x - 2.2, y + 1.6], [x + 2.2, y - 1.6]], 0.25, 0.25, k); for (const t of [-1, 0, 1]) P.poly([[x + t * 1.2 - 0.3, y - t * 0.9], [x + t * 1.2 - 0.6, y - t * 0.9 - 1.3], [x + t * 1.2 + 0.4, y - t * 0.9 - 0.3]], k); break;
      case 'moon': P.dot(x, y, 2, k); P.dot(x + 1, y - 0.8, 1.6, 'b'); break;
      case 'sun': P.dot(x, y, 1.2, k); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; P.fine(x + Math.cos(a) * 2.2, y + Math.sin(a) * 2.2, k); } break;
      case 'spiral': P.line(Array.from({ length: 14 }, (_, i) => { const a = i * 0.7; const r = 0.3 + i * 0.15; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }), 0.22, 0.22, k); break;
      case 'heart': P.dot(x - 0.9, y - 0.6, 1.1, k); P.dot(x + 0.9, y - 0.6, 1.1, k); P.poly([[x - 2, y - 0.3], [x + 2, y - 0.3], [x, y + 2.2]], k); break;
      case 'hourglass': P.poly([[x - 1.6, y - 2.2], [x + 1.6, y - 2.2], [x - 1.6, y + 2.2], [x + 1.6, y + 2.2]], k); break;
      case 'chain': for (const d of [-1.3, 0, 1.3]) { P.dot(x + d, y - d, 0.9, k); P.fine(x + d, y - d, 'b'); } break;
      default: P.dot(x, y, 1.3, k);
    }
  }

  // pluma escalada alrededor de un punto (para agrandar un dibujo chico)
  function scaled(P, cx, cy, k) {
    const m = (x, y) => [cx + (x - cx) * k, cy + (y - cy) * k];
    const mp = (q) => q.map(([x, y]) => m(x, y));
    return {
      put: (x, y, c) => P.dot(...m(x, y), 0.5 * k, c), fine: (x, y, c) => P.fine(...m(x, y), c),
      dot: (x, y, r, c) => P.dot(...m(x, y), r * k, c), ell: (x, y, rx, ry, c) => P.ell(...m(x, y), rx * k, ry * k, c),
      poly: (q, c) => P.poly(mp(q), c), rect: (x, y, w, h, c) => P.poly(mp([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]), c),
      line: (q, r0, r1, c, rm) => P.line(mp(q), r0 * k, r1 * k, c, rm != null ? rm * k : rm),
    };
  }

  function scrollWithGlyph(P, o) {
    // el rollo abierto (como el de siempre) con el dibujo del hechizo encima
    P.poly([[6, 7], [26, 7], [26, 25], [6, 25]], 'b');
    P.line([[8.5, 12], [23.5, 12]], 0.2, 0.2, 'b~');
    P.line([[8.5, 21], [23.5, 21]], 0.2, 0.2, 'b~');
    P.ell(6, 16, 2.2, 10.2, 'wd'); P.ell(26, 16, 2.2, 10.2, 'wd');
    P.ell(6.4, 16, 1.2, 9, 'c'); P.ell(25.6, 16, 1.2, 9, 'c');
    if (o.ribbon) { P.rect(4, 14.5, 4.2, 1.6, 'r'); P.poly([[4.5, 16], [3.5, 20], [5.5, 18.5], [6.5, 20], [6.4, 16]], 'r'); }
    if (o.ring) { P.dot(16, 16.5, 6.2, 'e~'); P.dot(16, 16.5, 5.4, 'b'); }
    glyph(scaled(P, 16, 16.5, o.ring ? 1.75 : 2.1), o.glyph, 16, 16.5, 'e');
    if (o.seal) { P.dot(23.5, 23.5, 2, 'g'); P.fine(23.5, 23.5, 'g~'); }
  }

  // ============================================================
  // Temas: colores + adorno por palabra del nombre
  // ============================================================
  const THEMES = [
    [/plasma|omega|datos|futuro/, { m: '#3e4a58', c: '#7affff', a: '#8a9aaa', wd: '#2a3440', g: '#40f0ff', e: '#7affb0', k: '#10181e' }, 'circuit'],
    [/oricalco/, { m: '#c8763a', c: '#ffc890', a: '#2a9a8a', wd: '#5a3a2a', g: '#5af0d8', e: '#5af0d8' }, 'wave'],
    [/astral/, { m: '#8a9ae8', c: '#eef0ff', a: '#4a3a9a', wd: '#2a2a5a', g: '#d8c8ff', e: '#c8b0ff' }, 'stars'],
    [/estelar|estrellas/, { m: '#3a4a8a', c: '#b8c8ff', a: '#e0c060', wd: '#1e2450', g: '#fff6c0', e: '#fff6c0' }, 'stars'],
    [/alba/, { m: '#efe6cc', c: '#ffffff', a: '#e8b830', wd: '#c89a5a', g: '#ffd84a', e: '#ffe070' }, 'sun'],
    [/crep[uú]sculo/, { m: '#6a4a8a', c: '#f0a070', a: '#c0603a', wd: '#3a2440', g: '#ff9a50', e: '#ffb070' }, 'moon'],
    [/etern/, { m: '#d4ece8', c: '#ffffff', a: '#2a9a90', wd: '#e8e0d0', g: '#50ffe8', e: '#80fff0' }, 'glow'],
    [/primordial/, { m: '#6a5a4a', c: '#c0a070', a: '#4a8a3a', wd: '#4a3a2a', g: '#a0f060', e: '#80c040' }, 'leaf'],
    [/infernal|maldit|demon|fin del mundo/, { m: '#4a1e1e', c: '#ff6a3a', a: '#2a1616', wd: '#2a1a1a', g: '#ff4a1a', f: '#ffb030', e: '#ff6a2a' }, 'flame'],
    [/escarcha|glacial|hielo|helad|lamento/, { m: '#9ad0f0', c: '#f0faff', a: '#4a7aa0', wd: '#5a7a90', g: '#e8f8ff', e: '#bfe8ff' }, 'frost'],
    [/f[eé]nix|crematoria|fuego|ascuas|[ií]gne/, { m: '#c8501e', c: '#ffb050', a: '#6a2a1a', wd: '#3a1a12', g: '#ffd060', f: '#ff7a20', e: '#ffa040' }, 'flame'],
    [/trueno|tormenta|rayo/, { m: '#5a6a9a', c: '#e0e8ff', a: '#3a3a6a', wd: '#2a2a4a', g: '#fff070', e: '#fff070' }, 'bolt'],
    [/vac[ií]o|sombra|oscur|almas/, { m: '#2c2438', c: '#9a6ad0', a: '#1c1624', wd: '#1e1828', g: '#c090ff', e: '#9a6ad0' }, 'void'],
    [/ara[ñn]a|seda/, { m: '#3a2a3a', c: '#d8d0e0', a: '#8a2a4a', wd: '#2a1e2a', g: '#e040a0', e: '#c8c0d0' }, 'web'],
    [/colmena|polilla|[aá]mbar/, { m: '#c88a20', c: '#ffd070', a: '#5a3a1a', wd: '#4a2e18', g: '#ffb020', e: '#ffcf50' }, 'amber'],
    [/sue[nñ]o|natura|sauce|ent\b|ent anciano|bosque/, { m: '#6a8a4a', c: '#c0e0a0', a: '#5a3a2a', wd: '#5a4024', g: '#8af070', e: '#5ab04a' }, 'leaf'],
    [/sagrad|luz|vengador/, { m: '#f0ecd8', c: '#ffffff', a: '#e0c040', wd: '#e8e0d0', g: '#fff2a0', e: '#ffe070' }, 'sun'],
    [/kaiju|v[eé]rtebra|tirano|gorrak|dinosaurio|raptor|triceratops|mamut|abismo|colmillo|hueso|tit[aá]n/, { m: '#e6dac0', c: '#fff8e8', a: '#7a5a3a', wd: '#5a3a22', g: '#ffb060', e: '#c8a070', t: '#e6dac0', r: '#a02a1a' }, 'bone'],
    [/goblin/, { m: '#8a9a6a', c: '#d0e0a0', a: '#5a8a2a', wd: '#4a3a1a', g: '#f0c040', e: '#9ad040' }, null],
    [/engranaje/, { m: '#b8903a', c: '#ffe0a0', a: '#8a6a2a', wd: '#5a4020', g: '#ffd040', e: '#ffd040' }, 'gear'],
    [/sangre/, { m: '#8a2a2a', c: '#ff8080', a: '#3a1a1a', wd: '#2a1414', g: '#ff3040', r: '#c01020' }, 'blood'],
    [/obsidiana/, { m: '#2e2638', c: '#8a6ac0', a: '#4a3a5a', g: '#a07ae0' }, null],
    [/escamas/, { m: '#5a8a7a', c: '#a8e0c8', a: '#3a5a4a', g: '#7af0c0' }, null],
    [/cuerno/, { m: '#c8b080', c: '#f0e0b8', a: '#6a4a2a', g: '#ffd070' }, null],
    [/pirata/, { m: '#b8c0c8', c: '#ffffff', a: '#d4a42c', wd: '#2a1a14', g: '#ff3030' }, null],
    [/caballero|torneo|muralla/, { m: '#c0c8d0', c: '#ffffff', a: '#3a5aa8', wd: '#6a4a2a', g: '#e8c040', r: '#c03030' }, null],
    [/enano|minero/, { m: '#8a8a90', c: '#d0d0d8', a: '#b07a3a', wd: '#5a3a1e', g: '#ffb040' }, null],
    [/caza|rama|corto|recluta|simple|de mano|garrote|porra/, null, null],
  ];

  function themeOf(t) {
    for (const [rx, pal, motif] of THEMES) if (rx.test(t)) return { pal: pal || {}, motif };
    return { pal: {}, motif: null };
  }

  // ============================================================
  // Que no haya dos iguales: cada familia reparte combinaciones
  // ============================================================
  const families = {};
  function lists() {
    const D = A.Data || {};
    return ['weapons', 'armors', 'items'].map((c) => D[c] || []);
  }
  function signature() { return lists().map((l) => l.length).join(','); }

  // opts: array de tamaños; fixed: { index: valor } que el nombre obliga
  function pick(fam, id, sizes, fixed, ok) {
    let F = families[fam];
    const sig = signature();
    if (F && F.sig !== sig) { for (const k of Object.keys(families)) delete families[k]; F = null; }
    if (!F) F = families[fam] = { sig, used: new Set(), by: new Map() };
    if (F.by.has(id)) return F.by.get(id);
    const total = sizes.reduce((a, b) => a * b, 1);
    let n = hash(`${fam}:${id}`) % total;
    const decode = (k) => { const out = []; for (const s of sizes) { out.push(k % s); k = Math.floor(k / s); } return out; };
    let combo;
    for (let tries = 0; tries < total; tries++) {
      combo = decode((n + tries * 7919) % total);
      for (const [i, v] of Object.entries(fixed || {})) combo[i] = v;
      const key = combo.join('.');
      if (ok && !ok(combo)) continue;
      if (!F.used.has(key)) { F.used.add(key); break; }
    }
    F.by.set(id, combo);
    return combo;
  }

  // Antes de repartir, pasar por todos los de la familia en orden fijo, así
  // la combinación no depende de qué objeto se dibujó primero.
  let warmed = '';
  const rawCount = {};
  const rawKey = (sh) => sh.shape + JSON.stringify(sh.o || {});
  function warm() {
    const sig = signature();
    if (warmed === sig) return;
    warmed = sig;
    for (const k of Object.keys(families)) delete families[k];
    const all = [];
    for (const l of lists()) for (const it of l) if (it && it.id) all.push(it);
    all.sort((a, b) => (a.id < b.id ? -1 : 1));
    // cuántos objetos comparten la forma de antes (sin contar armas y armaduras)
    for (const k of Object.keys(rawCount)) delete rawCount[k];
    for (const it of all) {
      if (it.type === 'weapon' || it.type === 'armor' || it.slots != null) continue;
      try { const r = A.ItemSprites._raw(it); const k = rawKey(r); rawCount[k] = (rawCount[k] || 0) + 1; } catch (e) { /* nada */ }
    }
    for (const it of all) { try { A.ItemSprites.shapeOf(it); } catch (e) { /* nada */ } }
  }

  const idx = (arr, v) => Math.max(0, arr.indexOf(v));

  // ============================================================
  // Armas
  // ============================================================
  function designWeapon(it, t, sh) {
    const th = themeOf(t);
    const base = { ...sh.p, ...th.pal };
    const motif = th.motif;
    const id = it.id;
    const s = sh.shape;
    const tier = it.tier || 1;

    if (s === 'sword' || /pu[nñ]o de/.test(t)) {
      let kind = 'sword';
      if (/daga|pu[ñn]al|cuchill/.test(t)) kind = 'dagger';
      else if (/claymore|espad[oó]n|mandoble|matadragones|fin del mundo/.test(t)) kind = 'great';
      if (/pu[nñ]o de/.test(t)) return { shape: 'gauntlet', p: { m: base.m || '#e6dac0', c: base.c || '#fff8e8', a: '#5a3a22', g: '#ffb060' }, o: { runes: true } };
      const fixed = {};
      if (/katana|masamune|cimitarra|alfanje|curva|sable/.test(t)) fixed[0] = idx(BLADES, 'sabre');
      if (/katana|masamune/.test(t)) { fixed[1] = idx(GUARDS, 'ring'); fixed[3] = idx(GRIPS, 'dark'); }
      if (/estoque/.test(t)) fixed[0] = idx(BLADES, 'needle');
      if (/cristal|plasma|astral/.test(t)) fixed[0] = idx(BLADES, 'crystal');
      if (/crematoria|f[eé]nix|fuego/.test(t)) fixed[0] = idx(BLADES, 'flame');
      if (/mordida|diente|hueso|garra/.test(t)) fixed[0] = idx(BLADES, 'serrated');
      if (/claymore/.test(t)) fixed[1] = idx(GUARDS, 'down');
      const c = pick(`sword-${kind}`, id, [BLADES.length, GUARDS.length, POMMELS.length, GRIPS.length, 2], fixed);
      const blade = BLADES[c[0]];
      return {
        shape: 'xblade',
        p: base,
        o: { kind, blade, guard: GUARDS[c[1]], pommel: POMMELS[c[2]], grip: GRIPS[c[3]], fuller: !!c[4] && blade !== 'crystal', motif: motif || (/r[uú]nic|matamuertos/.test(t) ? 'runes' : tier >= 8 ? 'glow' : null), wk: kind === 'great' && /fin del mundo/.test(t) ? 1.15 : 1 },
      };
    }
    if (s === 'axe') {
      const fixed = {};
      if (/doble|guerra/.test(t)) fixed[1] = idx(AXE_BACK, 'double');
      if (/de mano/.test(t)) fixed[0] = idx(AXE_EDGE, 'tomahawk');
      if (/pinza/.test(t)) fixed[0] = idx(AXE_EDGE, 'moon');
      const c = pick('axe', id, [AXE_EDGE.length, AXE_BACK.length, AXE_TOP.length, HAFTS.length], fixed);
      return { shape: 'xaxe', p: base, o: { edge: AXE_EDGE[c[0]], back: AXE_BACK[c[1]], top: AXE_TOP[c[2]], haft: HAFTS[c[3]], motif } };
    }
    if (s === 'hammer') {
      const fixed = {};
      if (/minero/.test(t)) fixed[0] = idx(HAMMER_HEAD, 'pick');
      if (/guerra/.test(t)) fixed[0] = idx(HAMMER_HEAD, 'octagon');
      const c = pick('hammer', id, [HAMMER_HEAD.length, 2, 2, HAFTS.length], fixed);
      return { shape: 'xhammer', p: base, o: { head: HAMMER_HEAD[c[0]], top: c[1] ? 'spike' : 'none', bands: !!c[2], haft: HAFTS[c[3]], big: /mj[oö]l|primordial|kaiju|v[eé]rtebra|maldito/.test(t), motif: motif || (/mj[oö]l/.test(t) ? 'bolt' : null) } };
    }
    if (s === 'mace') {
      let head;
      if (/mangual/.test(t)) head = 'flail';
      else if (/lucero/.test(t)) head = 'flail2';
      else if (/nunchaku/.test(t)) head = 'nunchaku';
      const fixed = {};
      if (/engranaje/.test(t)) fixed[0] = idx(MACE_HEAD, 'gear');
      const c = pick('mace', id, [MACE_HEAD.length, HAFTS.length], fixed);
      return { shape: 'xmace', p: base, o: { head: head || MACE_HEAD[c[0]], haft: HAFTS[c[1]], motif } };
    }
    if (s === 'club') return { shape: 'xclub', p: { ...base, t: '#e6dac0' }, o: { head: /piedra/.test(t) ? 'stone' : /hueso/.test(t) ? 'bone' : 'wood' } };
    if (s === 'staff') {
      const fixed = {};
      const want = /fuego/.test(t) ? 'flame' : /ascuas/.test(t) ? 'cage' : /sauce/.test(t) ? 'crook' : /sue[nñ]o/.test(t) ? 'trio' : /hielo|cristal/.test(t) ? 'crystal' : /estelar|estrella/.test(t) ? 'star' : /alba|sol\b|sagrad|luz/.test(t) ? 'sun'
        : /crep[uú]sculo|luna/.test(t) ? 'moon' : /natura|sue[nñ]o|ent\b|ent anciano|sauce/.test(t) ? 'branch' : /vac[ií]o|oscur/.test(t) ? 'eye' : /trueno|tormenta/.test(t) ? 'fork'
          : /polilla/.test(t) ? 'wings' : /colmena/.test(t) ? 'hex' : /ara[ñn]a/.test(t) ? 'cage' : /datos/.test(t) ? 'hex' : /muerte|calavera|nigro/.test(t) ? 'skull' : null;
      if (want) fixed[0] = idx(STAFF_HEAD, want);
      // la llama solo para los de fuego
      const c = pick('staff', id, [want === 'flame' ? STAFF_HEAD.length : STAFF_HEAD.length - 1, SHAFTS.length], fixed);
      return { shape: 'xstaff', p: { ...base, f: base.f || '#ff6a20', t: '#efe6d0' }, o: { head: STAFF_HEAD[c[0]], shaft: SHAFTS[c[1]] } };
    }
    if (s === 'wand') {
      const fixed = {};
      if (/engranaje/.test(t)) fixed[0] = idx(WAND_TIP, 'gear');
      if (/hada/.test(t)) fixed[0] = idx(WAND_TIP, 'leaf');
      const c = pick('wand', id, [WAND_TIP.length, 3], fixed);
      return { shape: 'xwand', p: { ...base, e: base.e || '#6ac04a' }, o: { head: WAND_TIP[c[0]], shaft: ['plain', 'banded', 'twisted'][c[1]] } };
    }
    if (s === 'scepter') {
      const c = pick('scepter', id, [SCEPTER_HEAD.length], /goblin/.test(t) ? { 0: idx(SCEPTER_HEAD, 'horns') } : /plasma/.test(t) ? { 0: idx(SCEPTER_HEAD, 'disk') } : {});
      return { shape: 'xscepter', p: base, o: { head: SCEPTER_HEAD[c[0]] } };
    }
    if (s === 'bow') {
      const fixed = {};
      if (/largo/.test(t)) fixed[0] = idx(BOW_BODY, 'long');
      if (/pluma|alba/.test(t)) fixed[0] = idx(BOW_BODY, 'wing');
      if (/plasma|datos/.test(t)) fixed[0] = idx(BOW_BODY, 'pulley');
      if (/[eé]lfic/.test(t)) fixed[1] = 1;
      const c = pick('bow', id, [BOW_BODY.length, 4, 2, 2], fixed);
      return { shape: 'xbow', p: { ...base, wd: base.wd || sh.p.wd, e: base.e || '#5ab04a' }, o: { body: BOW_BODY[c[0]], tips: ['none', 'leaf', 'gem', 'blade'][c[1]], arrow: !!c[2], grip: !!c[3], motif, string: /seda/.test(t) ? 'c' : 'hl' } };
    }
    if (s === 'crossbow') return { shape: 'xcrossbow', p: base, o: { head: /plasma/.test(t) ? 'heavy' : 'light', motif } };
    if (s === 'spear') {
      const fixed = {};
      if (/tridente/.test(t)) fixed[0] = idx(SPEAR_TIP, 'trident');
      if (/pica/.test(t)) fixed[0] = idx(SPEAR_TIP, 'needle');
      if (/crep[uú]sculo/.test(t)) fixed[0] = idx(SPEAR_TIP, 'crescent');
      if (/caballero|torneo/.test(t)) fixed[1] = idx(SPEAR_NECK, 'tassel');
      const c = pick('spear', id, [SPEAR_TIP.length, SPEAR_NECK.length, 2, HAFTS.length], fixed);
      return { shape: 'xspear', p: base, o: { head: SPEAR_TIP[c[0]], neck: SPEAR_NECK[c[1]], butt: !!c[2], haft: HAFTS[c[3]], motif } };
    }
    if (s === 'fang' && /daga|abismo|lobo|drag[oó]n/.test(t)) {
      // colmillos que son arma: cada uno su color y su empuñadura
      const v = pick('fangweapon', id, [4]);
      return { shape: 'fang', p: { t: /abismo/.test(t) ? '#c8e8f0' : /drag[oó]n/.test(t) ? '#f0d8b0' : '#f0e8d0', c: '#ffffff', r: /abismo/.test(t) ? '#2a8aa0' : '#a02a1a', a: '#8a5a30' }, o: { curved: v[0] % 2 === 0, blood: !/abismo/.test(t), hilt: /daga/.test(t) } };
    }
    return null;
  }

  // ============================================================
  // Armaduras
  // ============================================================
  function designArmor(it, t, sh) {
    const th = themeOf(t);
    let kind = (sh.o && sh.o.kind) || 'tunic';
    // el nombre manda cuando cayó en la forma genérica
    if (kind === 'tunic' || kind === 'leather') {
      if (/placa/.test(t)) kind = 'plate';
      else if (/malla/.test(t)) kind = 'chain';
      else if (/coraza/.test(t)) kind = 'breastplate';
    }
    const p = { ...sh.p, ...th.pal };
    if (th.pal.m) { p.b = th.pal.m; p.c = th.pal.c; p.a = th.pal.a || p.a; p.m = th.pal.c || p.m; }
    p.wg = p.wg || '#d8c8a8';
    const pat0 = (sh.o && sh.o.scales) ? 'scales' : (sh.o && sh.o.runes) ? 'runes' : (sh.o && sh.o.stars) ? 'stars' : (sh.o && sh.o.sheen) ? 'sheen' : null;
    let pat = pat0;
    if (/omega|exoesqueleto|sigilo|hologr/.test(t)) pat = 'circuit';
    else if (/tortuga|caparaz/.test(t)) pat = 'hex';
    else if (/colmena/.test(t)) pat = 'hex';
    else if (/polilla|plumas/.test(t)) pat = 'feathers';
    else if (/estego|tirano|gorrak|huesos/.test(t)) pat = 'bone';
    else if (/bandas|tablillas/.test(t)) pat = 'bands';
    else if (/acolchad/.test(t)) pat = 'quilt';
    else if (/ara[nñ]a|seda/.test(t)) pat = 'web';
    const fixed = {};
    if (/fur|pieles|piel de|gorrak|mamut|oso|lobo/.test(t)) fixed[0] = idx(SHOULDERS, 'fur');
    if (/alba|[aá]ngel|celestial|polilla|ptero/.test(t)) fixed[0] = idx(SHOULDERS, 'wing');
    if (/torneo|g[oó]tica|completa/.test(t)) fixed[0] = idx(SHOULDERS, 'layered');
    if (/infernal|demon|tirano|volc[aá]n/.test(t)) fixed[0] = idx(SHOULDERS, 'spiked');
    if (/sigilo|sombra|brujo|bruma|nigro/.test(t)) fixed[1] = idx(COLLARS, 'hood');
    if (kind === 'robe') { delete fixed[0]; }
    const c = pick(`armor-${kind}`, it.id, [SHOULDERS.length, COLLARS.length, BELTS.length, EMBLEMS.length, 2], fixed);
    const shoulder = kind === 'robe' ? (['none', 'none', 'fur', 'wing', 'none', 'none', 'round'][c[0]]) : SHOULDERS[c[0]];
    return {
      shape: 'xarmor',
      p,
      o: { kind, shoulder, collar: COLLARS[c[1]], belt: kind === 'robe' && BELTS[c[2]] === 'tassets' ? 'sash' : BELTS[c[2]], emblem: EMBLEMS[c[3]], hem: c[4] ? 'jagged' : 'straight', pat, motif: th.motif && th.motif !== 'bone' ? th.motif : null },
    };
  }

  // ============================================================
  // Pergaminos
  // ============================================================
  function designScroll(it, t, sh) {
    const want = /tiempo/.test(t) ? 'hourglass' : /misil/.test(t) ? 'spiral' : /deseo/.test(t) ? 'heart' : /invenc/.test(t) ? 'chain' : /invisib/.test(t) ? 'moon' : /meteoro/.test(t) ? 'star' : /fuego|llama|quemar|ascua|brasa/.test(t) ? 'flame' : /hielo|escarcha|congel|ventisca|helad/.test(t) ? 'flake'
      : /rayo|chispa|rel[aá]mpago|est[aá]tica|tormenta|trueno/.test(t) ? 'bolt' : /curaci|sanar/.test(t) ? 'cross' : /escudo|armadura|barrera/.test(t) ? 'shield'
        : /veneno/.test(t) ? 'drop' : /maldici|terror|muerte|drenar/.test(t) ? 'skull' : /enredar|regenera/.test(t) ? 'leaf' : /espinas/.test(t) ? 'thorns'
          : /fuerza/.test(t) ? 'fist' : /precisi/.test(t) ? 'eye' : /prisa|escape/.test(t) ? 'wind' : /purific/.test(t) ? 'sun' : /aliento/.test(t) ? 'flame' : null;
    const fixed = {};
    if (want) fixed[0] = idx(GLYPHS, want);
    const ink = /fuego|llama|quemar|ola de fuego|bola de fuego|meteoro|infierno|aliento/.test(t) ? '#e0501a' : /hielo|escarcha|congel|ventisca/.test(t) ? '#3a8ad0'
      : /rayo|chispa|rel[aá]mpago|est[aá]tica|tormenta|trueno/.test(t) ? '#c89a10' : /curaci|regenera|resurrec|vida/.test(t) ? '#2a9a3a' : /veneno|enredar|espinas/.test(t) ? '#4a8a2a'
        : /maldici|terror|oscuro|drenar|caos|perdici|desintegr/.test(t) ? '#6a2a8a' : /divino|purific|sagrad|inmun|invenc/.test(t) ? '#c8a020' : null;
    if (ink) fixed[4] = 0;
    const INKS = ['#a02a2a', '#2a4a9a', '#2a7a5a', '#7a3a8a', '#8a5a1a', '#1a1a2a'];
    const c = pick('scroll', it.id, [GLYPHS.length, 2, 2, 2, INKS.length], fixed);
    const glyphCol = ink || INKS[c[4]];
    return { shape: 'xscroll', p: { ...sh.p, e: glyphCol, r: c[1] ? '#c03030' : '#3a6ac0', g: '#d4a42c' }, o: { glyph: GLYPHS[c[0]], ribbon: !!c[1], ring: !!c[2], seal: !!c[3] } };
  }

  // ============================================================
  // Objetos sueltos que compartían dibujo: arreglo uno por uno
  // ============================================================
  const FIX = {
    // comida
    pan_elfico: (sh) => ({ shape: 'bread', p: { b: '#e0c070', c: '#fff0b0', a: '#5ab04a' }, o: { elven: true } }),
    huevo_dino: () => ({ shape: 'fruit', p: { b: '#d8c8a0', c: '#f4ecd8', a: '#7a8a4a', hl: '#ffffff' }, o: { kind: 'egg', spots: true } }),
    racion_futuro: () => ({ shape: 'xration', p: { b: '#8a9aaa', c: '#d0dce8', g: '#40f0ff', a: '#e05a30' } }),
    uvas: () => ({ shape: 'berries', p: { b: '#7a2a8a', a: '#3a8a3a', wd: '#5a3a1a' }, o: { bunch: true } }),
    fruta_colosal: () => ({ shape: 'fruit', p: { b: '#e05a8a', c: '#ffb0d0', wd: '#5a3a1a', a: '#3a9a3a', g: '#fff4a0' }, o: { kind: 'apple', big: true } }),
    // materiales
    mat_metal_estelar: () => ({ shape: 'ingot', p: { b: '#3a4a8a', c: '#b8c8ff', g: '#fff6c0' }, o: { stars: true } }),
    mat_diente_tiburon: () => ({ shape: 'fang', p: { t: '#f4f0e6', c: '#ffffff', r: '#5a7a9a' }, o: { triangle: true } }),
    mat_diente_lobo: () => ({ shape: 'fang', p: { t: '#e8dcc0', c: '#ffffff', r: '#7a8290' }, o: { curved: true } }),
    mat_colmillo_mamut: () => ({ shape: 'horn', p: { b: '#f0e6cc', c: '#c8b890' }, o: { tusk: true } }),
    mat_diente_tirano: () => ({ shape: 'fang', p: { t: '#e8d8b0', c: '#fff4dc', r: '#8a2a1a', g: '#ffd070' }, o: { curved: true, blood: true, big: true } }),
    mat_colmillo_gorrak: () => ({ shape: 'fang', p: { t: '#d8c8a0', c: '#f8ecd0', r: '#5a3a2a' }, o: { curved: true, chipped: true } }),
    mat_glandula_dilo: () => ({ shape: 'essence', p: { b: '#d0a020', c: '#ffe070', gl: '#cfe3ee', wd: '#8a5a30', hl: '#ffffff' }, o: { kind: 'vial', frill: true } }),
    acc_rubi_fenix: () => ({ shape: 'gem', p: { b: '#e8501a', c: '#fff0a0', g: '#ffd060' }, o: { flame: true } }),
    acc_zafiro_glacial: () => ({ shape: 'gem', p: { b: '#5ab0f0', c: '#ffffff', g: '#e8f8ff' }, o: { frost: true } }),
    mat_escama_ancestral: () => ({ shape: 'scale', p: { b: '#5a6a3a', c: '#c8b070', g: '#ffd070' }, o: { ancient: true } }),
    corazon_fenix: () => ({ shape: 'essence', p: { b: '#e8501a', c: '#ffd060', f: '#ff9a30' }, o: { kind: 'heart', flame: true } }),
    acc_perla_purificadora: () => ({ shape: 'pearl', p: { b: '#f0f4ff', c: '#ffffff', hl: '#ffffff', g: '#a0e0ff' }, o: { halo: true } }),
    nucleo_primordial: () => ({ shape: 'goo', p: { b: '#8a4ad0', c: '#d0a0ff', g: '#ffe0ff' }, o: { core: true } }),
    mat_cristal_astral: () => ({ shape: 'crystal', p: { b: '#8a9ae8', c: '#eef0ff', hl: '#ffffff', g: '#fff6c0' }, o: { stars: true } }),
    polvo_hada: () => ({ shape: 'essence', p: { b: '#f080c0', c: '#ffd0f0', g: '#ffffff' }, o: { kind: 'dust', pouch: true } }),
    idolo_rlyeh: () => ({ shape: 'urn', p: { b: '#2a5a4a', c: '#6aa08a', g: '#60ffd0' }, o: { tentacles: true } }),
    mat_filacteria_lich: () => ({ shape: 'urn', p: { b: '#4a3a6a', c: '#a08ad0', g: '#60ff90', t: '#e8e0c8' }, o: { skull: true } }),
    sello_infernal: () => ({ shape: 'oldCoin', p: { b: '#5a1a1a', c: '#ff6a3a' }, o: { pentagon: true } }),
    mat_oricalco: () => ({ shape: 'ingot', p: { b: '#c8763a', c: '#ffc890', g: '#5af0d8' } }),
    mat_hierro_infernal: () => ({ shape: 'ingot', p: { b: '#3a1e1e', c: '#ff5a2a', g: '#ffb030' }, o: { glow: true } }),
    mat_esencia_pecado: () => ({ shape: 'essence', p: { b: '#6a0a2a', c: '#d02a5a', g: '#ff80a0' }, o: { kind: 'wisp' } }),
    mat_hueso_kaiju: () => ({ shape: 'bone', p: { t: '#c8d0c0' }, o: { vertebra: true } }),
    mat_vendaje: () => ({ shape: 'fabric', p: { b: '#e8dcc0', c: '#c8b890' }, o: { bandage: true, roll: true } }),
    venda_limpia: () => ({ shape: 'fabric', p: { b: '#ffffff', c: '#e0e8f0', r: '#c03030' }, o: { bandage: true } }),
  };

  // Comidas que eran la misma forma con otro color: se les suma un detalle.
  const ADD = {
    tomate: { sepals: true }, naranja: { dimples: true }, cebolla: { onion: true }, ambrosia: { halo: true, big: true },
    pollo_asado: { steam: true }, carne_bestia: { claws: true }, filete: { grill: true },
    miel: { dipper: true }, jalea_real: { crown: true }, frasco_nectar: { flower: true },
    sopa: { spoon: true }, arroz: { sticks: true }, hidromiel: { bee: true },
  };

  // Pociones y otras cosas que ya tenían dibujo único se dejan como están.
  function design(it, t, sh) {
    if (!sh) return null;
    if (ADD[it.id] && A.ItemSprites._base(sh.shape)) return { shape: 'xdeco', p: { g: '#fff6c0', ...sh.p }, o: { ...sh.o, base: sh.shape, ...ADD[it.id] } };
    if (FIX[it.id]) { const f = FIX[it.id](sh); return { shape: 'xdeco', p: f.p, o: { base: f.shape, ...(f.o || {}) } }; }
    if (it.type === 'weapon' || it.damage != null && it.defense == null && it.type !== 'item') return designWeapon(it, t, sh);
    if (sh.shape === 'armor') return designArmor(it, t, sh);
    if (sh.shape === 'scroll') return designScroll(it, t, sh);
    // v3.91.0: objetos (js/core/item-materiales.js)
    const X = A.ItemSprites._ext ? A.ItemSprites._ext() : {};
    if (X.matDesign) { const d = X.matDesign(it, t, sh); if (d) return d; }
    if (X.overDesign && it.slots == null && it.subtype !== 'bag') { const k = rawKey(sh); if ((rawCount[k] || 0) > 1) return X.overDesign(it, t, sh, k); }
    return null;
  }

  // ============================================================
  // Formas nuevas
  // ============================================================
  function ration(P) {
    P.poly([[6, 9], [26, 9], [27, 24], [5, 24]], 'b');
    P.rect(6, 9, 20, 3, 'c');
    P.rect(9, 15, 14, 5, 'c');
    P.line([[10, 17.5], [22, 17.5]], 0.3, 0.3, 'g');
    P.rect(22, 20, 3, 2, 'a');
    for (const x of [8, 12, 16, 20, 24]) P.fine(x, 10.5, 'b~');
  }

  // dibujo de siempre + el detalle que lo hace único
  function deco(P, o) {
    const base = A.ItemSprites._base(o.base) || (o.base === 'xration' ? ration : null);
    if (o.triangle) { P.poly([[6, 6], [26, 6], [16, 28]], 't'); P.recolor(['t'], 'c', (x, y) => y < 9); }
    else if (base) base(P, o);
    if (o.elven) { P.poly([[20, 9], [26, 5], [25, 11]], 'a'); P.poly([[17, 10], [20, 5], [21, 10]], 'a'); P.line([[18, 11], [24, 7]], 0.2, 0.2, 'a~'); }
    if (o.spots) for (const [x, y, r] of [[13, 12, 1.4], [19, 15, 1.1], [14, 20, 1.6], [20, 22, 1], [17, 9, 0.9]]) P.dot(x, y, r, 'a');
    if (o.bunch) { P.line([[16, 3], [16, 8]], 0.6, 0.6, 'wd'); P.poly([[16, 5], [23, 3], [21, 7]], 'a'); }
    if (o.big) for (const [x, y] of [[5, 6], [27, 8], [26, 26]]) { P.fine(x, y, 'g'); P.fine(x + 0.5, y, 'g'); P.fine(x, y + 0.5, 'g'); }
    if (o.stars) for (const [x, y] of [[9, 12], [21, 10], [15, 19], [24, 17]]) { P.fine(x, y, 'g'); P.fine(x + 0.5, y + 0.5, 'hl'); }
    if (o.triangle) for (let y = 9; y < 25; y += 2) { P.fine(6.5 + (y - 6) * 0.47, y, 'r'); P.fine(25.5 - (y - 6) * 0.47, y, 'r'); }
    if (o.tusk) { P.line([[9, 22], [14, 25]], 0.7, 0.7, 'c'); P.line([[10.5, 19], [15.5, 22]], 0.4, 0.4, 'c'); }
    if (o.chipped) { P.poly([[18, 4], [21, 4], [20, 7.5]], null); P.line([[14, 12], [17, 14], [16, 17]], 0.25, 0.25, 'r'); }
    if (o.frill) { P.poly([[4, 6], [10, 3], [12, 10]], 'c'); P.poly([[28, 6], [22, 3], [20, 10]], 'c'); }
    if (o.flame) motifAt(P, [24, 7], 'flame', 1.4);
    if (o.frost) motifAt(P, [24, 7], 'frost', 1.4);
    if (o.ancient) { P.line([[11, 10], [15, 15], [13, 20]], 0.3, 0.3, 'b~'); P.line([[20, 9], [18, 14]], 0.3, 0.3, 'b~'); P.dot(16, 15, 1.2, 'g'); }
    if (o.halo) { P.ell(16, 4.5, 6, 1.8, 'g'); P.ell(16, 4.5, 4.4, 0.9, null); }
    if (o.tentacles) { for (const [x, d] of [[8, -1], [24, 1]]) P.line(bez([x, 22], [x + d * 4, 24], [x + d * 5, 29], [x + d * 2, 30], 8), 1.1, 0.3, 'c'); P.ell(16, 14, 3, 2.2, 'c'); P.dot(14.8, 13.6, 0.7, 'g'); P.dot(17.2, 13.6, 0.7, 'g'); for (const x of [14, 16, 18]) P.line([[x, 15.5], [x, 19]], 0.45, 0.2, 'c'); }
    if (o.skull) { P.ell(16, 16.5, 5, 4.4, 't'); P.dot(14, 16.5, 1.3, 'k'); P.dot(18, 16.5, 1.3, 'k'); P.fine(14, 16.5, 'g'); P.fine(18, 16.5, 'g'); P.rect(13.5, 20, 5, 2, 't'); for (const x of [14.5, 16, 17.5]) P.fine(x, 21, 'k'); }
    if (o.pentagon) { const q = []; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 4 * Math.PI / 5; q.push([16 + Math.cos(a) * 6, 16 + Math.sin(a) * 6]); } q.push(q[0]); P.line(q, 0.4, 0.4, 'c'); }
    if (o.vertebra) { P.poly([[13, 10], [10, 4], [16, 8]], 't'); P.poly([[19, 22], [22, 28], [16, 24]], 't'); P.dot(16, 16, 2.4, 't~'); }
    if (o.roll) { P.dot(24, 23, 4, 'b'); P.dot(24, 23, 2.6, 'c'); P.dot(24, 23, 1, 'b~'); }
    if (o.sepals) { P.poly([[16, 7], [11, 6], [14, 9], [12, 12], [16, 10], [20, 12], [18, 9], [21, 6]], 'a'); }
    if (o.dimples) for (const [x, y] of [[12, 14], [19, 13], [14, 20], [21, 19], [17, 24], [10, 19], [16, 16]]) P.fine(x, y, 'b~');
    if (o.onion) { for (const x of [12, 16, 20]) P.line(bez([16, 8], [x - 3, 12], [x - 3, 20], [16, 27], 8), 0.2, 0.2, 'c'); for (const x of [14, 16, 18]) P.line([[16, 27], [x, 30]], 0.25, 0.15, 'wd'); }
    if (o.steam) for (const x of [6, 10]) P.line(bez([x, 10], [x - 2, 7], [x + 2, 5], [x, 2], 6), 0.3, 0.2, 'hl');
    if (o.claws) for (const d of [0, 2.5, 5]) P.line([[10 + d, 10], [14 + d, 18]], 0.35, 0.25, 'b~');
    if (o.grill) for (const d of [0, 3.5, 7]) P.line([[9 + d, 12], [13 + d, 22]], 0.45, 0.45, 'k');
    if (o.dipper) { P.line([[20, 2], [25, 12]], 0.5, 0.5, 'wd'); for (const y of [2, 3.5]) P.line([[19, y], [22, y - 1]], 0.4, 0.4, 'wd~'); P.dot(18.4, 3, 1.4, 'b'); }
    if (o.crown) { P.poly([[11, 6], [13, 2], [14.5, 5], [16, 1.5], [17.5, 5], [19, 2], [21, 6]], 'a'); P.fine(16, 3, 'hl'); }
    if (o.flower) { for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; P.dot(24 + Math.cos(a) * 1.8, 7 + Math.sin(a) * 1.8, 1.2, 'wd'); } P.dot(24, 7, 1, 'b'); }
    if (o.spoon) { P.line([[18, 12], [27, 3]], 0.5, 0.5, 'm'); P.ell(18, 13, 2, 1.3, 'm'); }
    if (o.sticks) { P.line([[12, 15], [28, 3]], 0.4, 0.4, 'wd'); P.line([[14, 16], [29, 6]], 0.4, 0.4, 'wd'); }
    if (o.bee) { P.ell(25, 7, 2.4, 1.6, 'e'); P.line([[24, 5.6], [24, 8.4]], 0.3, 0.3, 'k'); P.line([[26, 5.8], [26, 8.2]], 0.3, 0.3, 'k'); P.ell(24.6, 4.6, 1.5, 1, 'hl'); }
    if (o.pouch) { P.ell(9, 24, 5, 4.5, 'a'); P.line([[6, 20.5], [12, 20.5]], 0.5, 0.5, 'a~'); }
  }

  A.ItemSprites._pick = (fam, id, sizes, fixed, ok) => pick(fam, id, sizes, fixed, ok);

  A.ItemSprites._extend({
    shapes: {
      xblade: bladeWeapon, xaxe: axeWeapon, xhammer: hammerWeapon, xmace: maceWeapon, xclub: clubWeapon,
      xstaff: staffWeapon, xwand: wandWeapon, xscepter: scepterWeapon, xbow: bowWeapon, xcrossbow: crossbowWeapon,
      xspear: spearWeapon, xarmor: armorWeapon, xscroll: scrollWithGlyph, xration: ration, xdeco: deco,
    },
    design,
    warm,
  });
})(window.Aventurs);
