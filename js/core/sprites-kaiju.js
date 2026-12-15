/* ============================================================
   Aventurs — v3.83: los kaijus
   Dibujos propios (pixel art de perfil, miran a la izquierda) para
   las criaturas gigantes del Mar de la Niebla, la Isla Calavera y el
   Abismo. Monstruos del tamaño de una montaña: espinas, placas,
   caparazones, luces que brillan por dentro.
   Usa el mismo lápiz que js/core/sprites.js (espacio de 32×32 que se
   dibuja en la grilla fina de 64×64).
   ============================================================ */

(function (A) {
  'use strict';
  const K = A.Sprites._kit;
  const bez = K.bez, inE = K.inE, inPoly = K.inPoly;
  const GY = 29.5;
  const rad = (d) => d * Math.PI / 180;
  /** púa: base en (x,y), apunta al ángulo (grados), largo len, ancho w */
  const spike = (P, x, y, ang, len, w, k) => {
    const a = rad(ang), dx = Math.cos(a), dy = Math.sin(a);
    P.poly([[x - dy * w, y + dx * w], [x + dx * len, y + dy * len], [x + dy * w, y - dx * w]], k);
  };
  /** placa dorsal dentada (como hoja de arce): base en (x,y), mira al ángulo */
  const plate = (P, x, y, ang, len, w, k, glow) => {
    const a = rad(ang), dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
    const at = (u, v) => [x + dx * len * u + nx * w * v, y + dy * len * u + ny * w * v];
    P.poly([at(0, -1), at(0.35, -1.25), at(0.42, -0.7), at(0.7, -0.85), at(0.74, -0.35), at(1, 0), at(0.74, 0.4), at(0.7, 0.9), at(0.42, 0.75), at(0.35, 1.3), at(0, 1)], k);
    if (glow) P.line([at(0.05, 0), at(0.5, 0)], w * 0.3, w * 0.1, glow);
  };
  const pts = (arr) => arr;

  // ============================================================
  // Tsunagor, el Rey del Abismo (y sus crías): lagarto gigante parado en
  // dos patas, el cuerpo echado un poco para adelante, patas como columnas,
  // cola enorme que barre para atrás y sube; tres filas de placas dentadas
  // por el lomo con una luz azul por dentro; cabeza chica, boca rugiendo.
  // ============================================================
  function planAbyssKing(P, o) {
    const y0 = o.young ? 1.2 : 0; // la cría tiene la cabeza más grande en proporción
    const br = o.breath ? 0.5 : 0;
    // ---- cola: sale de la cadera, barre a la derecha por el piso y levanta la punta ----
    const tail = bez([22, 21], [28.4, 23.2], [31.6, 28.6], [30.4, 18.8 + br], 20);
    for (let i = 2; i < tail.length - 2; i += 2) { // púas dentadas arriba de la cola
      const [x, y] = tail[i], [x2, y2] = tail[i + 1];
      const ang = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI - 90;
      plate(P, x, y - 0.6, ang - 18, Math.max(1.1, 3 - i * 0.09), Math.max(0.5, 1.05 - i * 0.025), 'pl', i % 4 === 2 && i < 12 ? 'g' : null);
    }
    P.line(tail, 3.4, 0.3, 'b', 2.2);
    P.recolor(['b'], 'c', (x, y) => x > 23 && inE(x, y, 27, 27.2, 4.6, 1.5));
    // ---- pata de atrás (lejos) ----
    P.ell(22.6, 22.4, 3.4, 4, 'b~');
    P.line([[23, 24.6], [23.4, 27], [23, GY - 0.8]], 2.4, 2.2, 'b~');
    P.ell(22.2, GY - 0.6, 3, 1.1, 'b~');
    for (const dx of [-2.6, -1.4]) P.line([[22.2 + dx, GY - 0.6], [21.6 + dx, GY + 0.1]], 0.45, 0.15, 'a');
    // ---- placas del lomo: dos filas de hojas dentadas (la de atrás más oscura) ----
    const spine = bez([12.8, 8.6 + y0], [17.2, 7.6], [22.2, 11.6], [24.4, 19.6], 10);
    const top = o.young ? 0.7 : 1;
    spine.forEach(([x, y], i) => {
      if (i === 0 || i > 9) return;
      const big = Math.sin(Math.PI * (i + 0.6) / 11); // más grandes en los hombros
      const len = (4.2 + big * 4.6) * top;
      const ang = -118 + i * 8.6 + br * 2;
      if (i % 2 === 0) plate(P, x + 0.8, y + 0.6, ang + 14, len * 0.85, 1.1 + big * 0.7, 'pl~', null);
      else plate(P, x + 0.2, y + 0.2, ang, len, 1.3 + big * 0.9, 'pl', 'g');
    });
    // ---- cuerpo: pecho alto y ancho, cadera pesada ----
    P.ell(18.4, 22, 5.6, 5.2, 'b'); // cadera
    P.poly([[12.4, 9 + y0], [16, 7 + y0], [20.4, 10.4], [23.6, 17], [23.4, 22], [18, 25.6], [13.2, 22.8], [11.6, 17]], 'b'); // torso
    P.ell(15.2, 14.4 + y0 * 0.5, 4.2, 5.2, 'b'); // pecho
    // panza clara con pliegues (franjas)
    const belly = [[11.8, 12 + y0], [14, 11.4 + y0], [16.4, 16], [17.6, 22.6], [15.2, 24.4], [12.6, 20], [11.4, 15.4]];
    P.recolor(['b'], 'c', (x, y) => inPoly(x, y, belly));
    P.recolor(['c'], 'c~', (x, y) => Math.floor(y * 1.25) % 2 === 0);
    // escamas: piel rugosa
    P.recolor(['b'], 'b~', (x, y) => { const h = ((Math.floor(x * 2) * 73856093) ^ (Math.floor(y * 2) * 19349663)) >>> 0; return h % 6 === 0; });
    // ---- cuello grueso y cabeza chica que ruge ----
    const hx = o.young ? 8.6 : 8.4, hy = (o.young ? 8.6 : 7.4) + br * 0.4;
    const hs = o.young ? 1.25 : 1;
    P.line([[14.4, 11.6 + y0], [11.6, 9.6 + y0], [hx + 1.6, hy + 0.6]], 3.6, 2.6 * hs, 'b');
    P.ell(hx + 0.6, hy - 0.2, 2.6 * hs, 2.1 * hs, 'b'); // cráneo
    P.poly([[hx + 0.4, hy - 2 * hs], [hx - 2.4 * hs, hy - 1.5 * hs], [hx - 4.6 * hs, hy - 0.6 * hs], [hx - 4.8 * hs, hy + 0.5 * hs], [hx - 0.6, hy + 0.8 * hs]], 'b'); // hocico
    const jo = o.blink ? 0.4 : 1;
    P.poly([[hx + 1.2, hy + 1 * hs], [hx - 0.4, hy + 1.2 * hs], [hx - 4 * hs, hy + (1.4 + 1.6 * jo) * hs], [hx - 3.6 * hs, hy + (2.3 + 1.6 * jo) * hs], [hx + 1.8, hy + 2.2 * hs]], 'b'); // mandíbula
    P.poly([[hx + 0.8, hy + 0.9 * hs], [hx - 4.6 * hs, hy + 0.6 * hs], [hx - 3.8 * hs, hy + (1.3 + 1.6 * jo) * hs], [hx + 0.8, hy + 1.6 * hs]], 'r'); // boca
    if (!o.young) P.recolor(['r'], 'g', (x, y) => x > hx - 1.4 * hs); // la luz azul del fondo de la garganta
    for (let i = 0; i < 4; i++) {
      const x = hx - 4.2 * hs + i * 1.05 * hs;
      P.line([[x, hy + 0.6 * hs], [x + 0.1, hy + 1.3 * hs]], 0.3, 0.08, 't');
      P.line([[x + 0.4, hy + (1.2 + 1.5 * jo) * hs], [x + 0.5, hy + (0.6 + 1.5 * jo) * hs]], 0.28, 0.08, 't');
    }
    P.recolor(['b'], 'c', (x, y) => y > hy + 1.7 * hs && x < hx + 1.8 && x > hx - 4.4 * hs && y < hy + 4.6);
    // ceja pesada y ojo chico amarillo
    P.line([[hx - 1.8 * hs, hy - 1.5 * hs], [hx + 0.8, hy - 1.9 * hs]], 0.45, 0.4, 'h');
    P.ell(hx - 0.7 * hs, hy - 0.7 * hs, 0.7, 0.45, o.blink ? 'b~' : 'e');
    P.fine(hx - 4.4 * hs, hy - 0.5 * hs, 'k');
    // placas chicas en la nuca
    for (const [dx, dy, a, l] of [[1.6, -1.4, -120, 1.8], [2.6, -0.6, -105, 2.2]]) plate(P, hx + dx * hs, hy + dy * hs, a, l * hs, 0.75, 'pl', null);
    // ---- brazo de atrás (lejos) ----
    P.line([[16.6, 14.6], [15.6, 18], [13.4, 19.4]], 1.3, 1, 'b~');
    for (const d of [-0.8, 0.2]) P.line([[13.4, 19.4], [12.4 + d, 20.6]], 0.3, 0.12, 'a');
    // ---- pata de adelante: muslo enorme y columna hasta el piso ----
    P.ell(17.2, 23, 4.2, 4.4, 'b');
    P.line([[16.4, 25], [16, 27.4], [16.2, GY - 0.8]], 2.8, 2.6, 'b');
    P.ell(15.2, GY - 0.6, 3.4, 1.2, 'b');
    for (const dx of [-3.2, -2, -0.8]) P.line([[15.4 + dx, GY - 0.6], [14.8 + dx, GY + 0.15]], 0.5, 0.15, 'a');
    P.recolor(['b'], 'b~', (x, y) => y > 25.4 && inE(x, y, 17.2, 23, 4.4, 4.6) && !inE(x, y, 16.6, 22.4, 3.6, 3.6));
    // ---- brazo de adelante: corto y fuerte, garras abiertas ----
    P.line([[14.2, 14.2], [13.2, 17.6], [10.6, 19]], 1.6, 1.15, 'b');
    for (const [dx, dy] of [[-1.4, 0.4], [-1.2, 1.4], [-0.4, 1.9]]) P.line([[10.6, 19], [10.6 + dx, 19 + dy]], 0.36, 0.1, 'a');
  }

  /** olas al pie (para lo que sale del agua) */
  function waves(P, br) {
    P.poly([[0, 27.4 + br * 0.3], [4, 26.6], [8, 27.6], [12, 26.6], [16, 27.4], [20, 26.6], [24, 27.6], [28, 26.6], [32, 27.4], [32, 31], [0, 31]], 'wa');
    for (const x of [2, 9.4, 17, 24.6]) P.line([[x, 27.2], [x + 2.2, 26.7], [x + 4, 27.3]], 0.35, 0.25, 'fo');
  }

  // ============================================================
  // Simio gigante (Gorrak y sus guardianes): jorobado, hombros como
  // montañas, brazos larguísimos que apoyan los nudillos, patas cortas,
  // cabeza chica con la frente pesada y la boca rugiendo.
  // ============================================================
  function planKaijuApe(P, o) {
    const br = o.breath ? 0.5 : 0;
    // brazo de atrás (apoya el puño lejos)
    P.line([[18.6, 12.6], [21.2, 19.6], [21.6, 26.4]], 2.4, 1.8, 'b~', 2.2);
    P.ell(21.6, 27.8, 2.2, 1.7, 'b~');
    // pata de atrás
    P.line([[22.4, 20], [24, 24.4], [23.4, GY - 1]], 2.6, 2, 'b~');
    P.ell(22.6, GY - 0.7, 2.6, 1, 'c~');
    // cuerpo jorobado
    P.poly([[12.6, 10 + br], [16.4, 6.6 + br], [21, 7.4 + br], [24.6, 12], [25.6, 18.6], [23.2, 23.4], [17.4, 23.6], [13.4, 19.6], [11.6, 14.6]], 'b');
    // pelo largo que cuelga del lomo y los brazos
    for (let x = 15; x < 25; x += 1.4) P.line([[x, 8 + (x - 15) * 0.5], [x + 0.6, 10.6 + (x - 15) * 0.6]], 0.35, 0.15, 'b~');
    // pecho pelado
    P.ell(15, 15.6, 2.8, 4, 'c');
    P.recolor(['c'], 'c~', (x, y) => Math.abs(x - 15.2) < 0.25 || (y > 16 && y < 16.5));
    // pata de adelante
    P.line([[19, 20.6], [19.6, 24.6], [18.6, GY - 1]], 2.9, 2.2, 'b');
    P.ell(17.8, GY - 0.7, 2.8, 1.05, 'c');
    // cresta plateada (los guardianes) o cicatrices (el rey)
    if (o.crest) {
      for (let i = 0; i < 9; i++) { const x = 11 + i * 1.4, y = 7.2 + Math.abs(i - 3) * 0.6 + br; spike(P, x, y + 1, -100 + i * 6, 2.4 - Math.abs(i - 3) * 0.15, 0.6, 'a'); }
    }
    // cabeza: frente pesada, hocico de simio, boca abierta con colmillos
    const hx = 11, hy = 10.4 + br;
    P.ell(hx + 0.6, hy - 0.4, 3, 3, 'b');
    P.ell(hx - 1, hy + 1, 2.6, 2.2, 'c'); // cara
    P.line([[hx - 3.2, hy - 1.2], [hx + 0.6, hy - 1.6]], 0.75, 0.7, 'h'); // frente
    P.ell(hx - 1.4, hy - 0.5, 0.55, 0.45, o.blink ? 'c~' : 'e');
    P.fine(hx - 3.2, hy + 0.3, 'k'); // nariz
    const jo = o.blink ? 0.5 : 1;
    P.poly([[hx - 3.4, hy + 1.2], [hx - 0.4, hy + 1], [hx - 0.2, hy + 1.6 + 1.6 * jo], [hx - 3, hy + 1.6 + 1.4 * jo]], 'r');
    P.line([[hx - 3, hy + 1.3], [hx - 2.9, hy + 2.2]], 0.3, 0.1, 't');
    P.line([[hx - 1, hy + 1.2], [hx - 0.9, hy + 2]], 0.3, 0.1, 't');
    P.line([[hx - 2.6, hy + 1.4 + 1.5 * jo], [hx - 2.5, hy + 0.8 + 1.5 * jo]], 0.28, 0.1, 't');
    if (o.scars) {
      P.line([[16, 9], [19.6, 13.4]], 0.22, 0.22, 'sc');
      P.line([[20.6, 10.6], [23.4, 15]], 0.22, 0.22, 'sc');
      P.line([[hx + 0.4, hy - 2.6], [hx + 2.2, hy - 0.6]], 0.2, 0.2, 'sc');
    }
    // brazo de adelante: hombro enorme, antebrazo grueso, puño en el piso
    P.ell(15.4, 12.6 + br, 3.6, 3.4, 'b');
    P.line([[14.8, 14], [12.6, 20], [11.6, 26]], 2.6, 2.2, 'b', 2.1);
    P.ell(11.2, 27.6, 2.6, 1.9, 'c');
    for (const dx of [-1.4, -0.2, 1]) P.fine(11.2 + dx, 26.8, 'c~');
  }

  // ============================================================
  // Varano de hueso: reptil largo como una serpiente, sin patas de atrás,
  // se levanta sobre dos brazos; la cabeza parece una calavera pelada
  // (cuencas negras, un ojo rojo adentro) y el lomo lleva placas de hueso.
  // ============================================================
  function planSkullCrawler(P, o) {
    const br = o.breath ? 0.5 : 0;
    const body = bez([10.6, 13 + br], [18, 15], [16, 27], [24, 27.4], 18);
    const tail = bez([24, 27.4], [29, 27.6], [31.4, 24], [28.6, 21], 14);
    P.line(tail, 2.2, 0.25, 'b');
    P.line(body, 2.6, 2.6, 'b', 3.4);
    P.recolor(['b'], 'c', (x, y) => y > 24 + (x - 14) * 0 && x < 26 && y > 26.4);
    // placas de hueso por el lomo
    for (let i = 2; i < body.length; i += 2) { const [x, y] = body[i]; spike(P, x + 1.6, y - 2.4, -40 - i * 2, 2, 0.8, 'a'); }
    for (let i = 2; i < tail.length - 4; i += 3) { const [x, y] = tail[i]; spike(P, x, y - 1.6, -70 + i * 6, 1.4, 0.5, 'a'); }
    // brazo de atrás
    P.line([[14.4, 16 + br], [16.4, 22], [14.6, GY - 0.6]], 1, 0.8, 'b~');
    for (const d of [-1.4, -0.4]) P.line([[14.6, GY - 0.6], [13.6 + d, GY + 0.1]], 0.3, 0.1, 'a');
    // cuello y cabeza de calavera (mira a la izquierda, boca abierta)
    const hx = 7, hy = 12 + br;
    P.line([[11.4, 14], [hx + 1.6, hy + 0.4]], 2, 1.8, 'b');
    P.ell(hx, hy - 0.4, 3, 2.4, 'sk');
    P.poly([[hx - 1, hy - 2], [hx - 5.6, hy - 0.8], [hx - 5.8, hy + 0.6], [hx - 1, hy + 0.8]], 'sk');
    const jo = o.blink ? 0.4 : 1;
    P.poly([[hx + 1.4, hy + 1.2], [hx - 5, hy + 1.4 + 2.4 * jo], [hx - 4.6, hy + 2.4 + 2.4 * jo], [hx + 2, hy + 2.6]], 'sk');
    P.poly([[hx + 0.8, hy + 0.8], [hx - 5.6, hy + 0.8], [hx - 4.8, hy + 1.4 + 2.4 * jo], [hx + 1, hy + 1.8]], 'r');
    for (let i = 0; i < 5; i++) { const x = hx - 5 + i * 1.2; P.line([[x, hy + 0.7], [x + 0.1, hy + 1.6]], 0.28, 0.08, 't'); P.line([[x + 0.5, hy + 1.2 + 2.2 * jo], [x + 0.6, hy + 0.5 + 2.2 * jo]], 0.26, 0.08, 't'); }
    P.ell(hx - 0.6, hy - 0.8, 1.2, 1, 'k'); // cuenca
    if (!o.blink) P.ell(hx - 0.6, hy - 0.7, 0.45, 0.45, 'e');
    P.fine(hx - 5, hy - 0.4, 'k'); P.fine(hx - 4.4, hy - 0.2, 'k');
    P.recolor(['sk'], 'sk~', (x, y) => y < hy - 1.6 && x > hx - 1); // sombra de la frente
    // brazo de adelante con garras
    P.line([[11, 15.4 + br], [9.6, 21], [10.4, GY - 0.6]], 1.3, 1, 'b');
    for (const d of [-1.8, -0.8, 0.2]) P.line([[10.4, GY - 0.6], [9.4 + d, GY + 0.1]], 0.32, 0.1, 'a');
  }

  // ============================================================
  // Cocodrilo titán: acorazado como una fortaleza, el lomo cubierto de
  // cuernos de roca, la cola con mazas de púas, hocico largo con la boca
  // abierta y cuernos en la nuca.
  // ============================================================
  function planSpikeBack(P, o) {
    const br = o.breath ? 0.4 : 0;
    const tail = bez([24, 21], [29, 21], [31, 24], [31.6, 28], 14);
    P.line(tail, 2.6, 0.6, 'b');
    for (let i = 2; i < tail.length - 1; i += 3) { const [x, y] = tail[i]; spike(P, x, y - 1.6, -60 + i * 5, 2, 0.6, 'a'); }
    for (const x of [23, 14.6]) { P.line([[x + 1.6, 22], [x + 2.2, 26], [x + 1.6, GY - 0.6]], 1.6, 1.4, 'b~'); P.ell(x + 0.8, GY - 0.4, 2, 0.8, 'b~'); }
    P.ell(18, 20.6 + br * 0.4, 8, 5, 'b');
    P.recolor(['b'], 'c', (x, y) => inE(x, y, 17, 25, 7, 2));
    // caparazón de púas: tres filas
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 7; i++) {
        const x = 12 + i * 2 + row * 0.9, y = 16.8 + row * 1.6 + Math.abs(i - 3) * 0.55;
        const len = (3.6 - Math.abs(i - 3) * 0.45) * (1 - row * 0.22);
        spike(P, x, y + br * 0.4, -100 + i * 4, len, 0.85, row === 1 ? 'a~' : 'a');
      }
    }
    // cabeza larga de cocodrilo con boca abierta
    const hx = 9.6, hy = 19.6 + br * 0.4;
    P.ell(hx + 1, hy, 3, 2.4, 'b');
    const jo = o.blink ? 0.4 : 1;
    P.poly([[hx + 0.6, hy - 1.8], [hx - 8.4, hy - 0.4 - 1.2 * jo], [hx - 8.6, hy + 0.6 - 1.2 * jo], [hx, hy + 0.6]], 'b');
    P.poly([[hx + 1, hy + 1], [hx - 8, hy + 2.6], [hx - 7.8, hy + 3.6], [hx + 1.6, hy + 2.6]], 'c');
    P.poly([[hx + 0.4, hy + 0.5], [hx - 8.2, hy + 0.4 - 1.2 * jo], [hx - 7.8, hy + 2.5], [hx + 0.6, hy + 1.2]], 'r');
    for (let i = 0; i < 6; i++) { const x = hx - 7.6 + i * 1.3; P.line([[x, hy - 0.4 - 1.1 * jo + i * 0.2 * jo], [x + 0.1, hy + 0.6 - 0.9 * jo + i * 0.2 * jo]], 0.26, 0.08, 't'); P.line([[x + 0.4, hy + 2.6 - i * 0.05], [x + 0.5, hy + 1.8 - i * 0.05]], 0.26, 0.08, 't'); }
    for (const [dx, a, l] of [[1.6, -140, 2.6], [2.8, -120, 3.2], [3.6, -95, 2.4]]) spike(P, hx + dx, hy - 1.4, a, l, 0.6, 'a');
    P.ell(hx - 0.6, hy - 1.2, 0.6, 0.45, o.blink ? 'b~' : 'e');
    P.fine(hx - 8, hy - 1.4 - 0.6 * jo, 'k');
    for (const x of [16, 9.6]) { P.line([[x + 1.6, 22], [x + 1, 26], [x + 1.4, GY - 0.6]], 1.8, 1.5, 'b'); P.ell(x + 0.6, GY - 0.4, 2.2, 0.85, 'b'); for (const d of [-1.6, -0.6]) P.fine(x + 0.6 + d, GY, 'a'); }
  }

  // ============================================================
  // Araña colosal: patas largas como zancos que arquean por encima del
  // cuerpo, cuerpo chico y alto con dibujo de calavera, colmillos.
  // ============================================================
  function planStiltSpider(P, o) {
    const br = o.breath ? 0.6 : 0;
    const cx = 16, cy = 15 + br;
    const legs = [
      [[-1, 0], [-8, -8.6], [-14.6, GY - cy]], [[-0.6, 0.4], [-4, -12], [-8.4, GY - cy]], [[0.6, 0.4], [6, -12.2], [9.6, GY - cy]], [[1, 0], [10, -8.4], [15, GY - cy]],
    ];
    const leg = (L, far) => {
      const [a, b, c] = L.map(([dx, dy]) => [cx + dx * (far ? 0.84 : 1) + (far ? 1.4 : 0), cy + dy]);
      P.line([a, b], far ? 0.7 : 0.9, far ? 0.55 : 0.7, far ? 'b~' : 'b');
      P.line([b, c], far ? 0.55 : 0.7, 0.2, far ? 'b~' : 'b');
      P.dot(b[0], b[1], far ? 0.7 : 0.9, far ? 'a~' : 'a');
    };
    for (const L of legs) leg(L, true);
    // abdomen y cabeza
    P.ell(cx + 3.6, cy + 1.6, 4.6, 3.6, 'b');
    P.recolor(['b'], 'a', (x, y) => inE(x, y, cx + 4, cy + 1.2, 2.2, 1.8) && !inE(x, y, cx + 3.2, cy + 1, 0.7, 0.6) && !inE(x, y, cx + 4.8, cy + 1, 0.7, 0.6) && !(y > cy + 2.2 && Math.floor(x * 2) % 2 === 0));
    P.ell(cx - 1.6, cy + 1, 2.8, 2.4, 'b');
    for (let i = 0; i < 4; i++) P.dot(cx - 3.2 + (i % 2) * 1.2, cy - 0.2 + Math.floor(i / 2) * 1, 0.4, 'e');
    P.line([[cx - 3.6, cy + 2.6], [cx - 4.6, cy + 4.4], [cx - 3.8, cy + 5]], 0.45, 0.12, 't');
    P.line([[cx - 2.2, cy + 2.8], [cx - 2.8, cy + 4.6], [cx - 2, cy + 5.2]], 0.45, 0.12, 't');
    for (const L of legs) leg(L, false);
    // hilos de tela colgando
    P.line([[cx + 6, cy + 5], [cx + 6.2, GY - 4]], 0.15, 0.15, 'w');
  }

  // ============================================================
  // Ciempiés titán: se levanta en S como una torre de placas, pinzas
  // enormes, patas filosas a cada lado, antenas largas.
  // ============================================================
  function planTitanCentipede(P, o) {
    const br = o.breath ? 0.6 : 0;
    const spine = bez([28, GY - 1], [20, GY - 1], [22, 10], [10, 7 + br], 22);
    // patas de atrás (lejos)
    spine.forEach(([x, y], i) => { if (i > 1 && i % 2 === 0) P.line([[x, y], [x + 2.6, y + 2.2], [x + 2.2, y + 3.6]], 0.4, 0.15, 'a~'); });
    spine.forEach(([x, y], i) => { const r = 2.4 - i * 0.03; P.ell(x, y, r, r, i % 2 ? 'b' : 'h'); });
    spine.forEach(([x, y], i) => { if (i % 2 === 0) P.recolor(['b', 'h'], 'c', (px, py) => inE(px, py, x - 0.9, y + 0.9, 1, 1)); });
    // patas de adelante
    spine.forEach(([x, y], i) => { if (i > 1 && i % 2 === 1) P.line([[x - 1, y + 0.6], [x - 3.2, y + 2.4], [x - 3, y + 3.8]], 0.45, 0.15, 'a'); });
    // cabeza con pinzas y antenas
    const [hx, hy] = spine[spine.length - 1];
    P.ell(hx - 0.6, hy, 2.8, 2.2, 'h');
    P.line([[hx - 1, hy - 1.6], [hx - 3, hy - 5.6], [hx - 6, hy - 6.4]], 0.3, 0.12, 'a');
    P.line([[hx + 0.4, hy - 1.8], [hx + 0.8, hy - 6], [hx - 1.4, hy - 7.6]], 0.3, 0.12, 'a');
    const jo = o.blink ? 0.6 : 1;
    P.line(bez([hx - 2, hy + 0.4], [hx - 6, hy - 1 * jo], [hx - 7.4, hy + 2], [hx - 5, hy + 3], 8), 0.75, 0.2, 'r');
    P.line(bez([hx - 1.4, hy + 1.6], [hx - 5, hy + 3.6 * jo], [hx - 5.4, hy + 5], [hx - 3.2, hy + 5], 8), 0.75, 0.2, 'r');
    P.dot(hx - 2, hy - 0.6, 0.5, 'e');
  }

  // ============================================================
  // Murciélago colosal: cuerpo de bestia encorvada, alas enormes de
  // cuero con garras en cada dedo, cara pelada como calavera con orejas
  // de cuchillo, cola larga con púas.
  // ============================================================
  function planCamazotz(P, o) {
    const fl = o.breath ? 1.4 : 0;
    const wing = (far) => {
      const sx = far ? 18 : 15, sy = 12;
      const k = far ? 'wg~' : 'wg', bk = far ? 'b~' : 'b';
      const wr = far ? [25, 4 + fl] : [8, 3.6 + fl];
      const tips = far ? [[31.6, 3 + fl], [31.6, 11 + fl * 0.6], [30, 18]] : [[0.4, 2 + fl], [0.2, 10 + fl * 0.6], [2.4, 17.6]];
      const poly = [[sx, sy], wr, tips[0], [far ? 30 : 2.4, 7 + fl], tips[1], [far ? 28 : 4.6, 14.6], tips[2], [sx + (far ? 2 : -2), 19]];
      P.poly(poly, k);
      P.line([[sx, sy], wr], 0.8, 0.55, bk);
      for (const t of tips) P.line([wr, t], 0.35, 0.15, bk);
      P.line([wr, [wr[0] + (far ? 0.6 : -0.6), wr[1] - 1.8]], 0.4, 0.1, 'a');
    };
    wing(true);
    const tail = bez([19, 21], [24, 26], [27, 22], [30, 27.6], 12);
    P.line(tail, 1, 0.3, 'b');
    for (let i = 3; i < tail.length; i += 3) spike(P, tail[i][0], tail[i][1] - 0.6, -80, 1.2, 0.4, 'a');
    P.ell(16.4, 16, 3.8, 5, 'b');
    P.recolor(['b'], 'c', (x, y) => inE(x, y, 15.6, 17.4, 2, 3.4));
    P.line([[15, 20], [14.4, 24.6], [13, 25.4]], 0.9, 0.7, 'b');
    P.line([[18, 20], [18.4, 24.6], [17, 25.4]], 0.9, 0.7, 'b~');
    for (const x of [13, 17]) for (const d of [-0.8, 0.2]) P.line([[x, 25.4], [x - 0.6 + d, 26.6]], 0.26, 0.08, 'a');
    // cabeza de calavera con orejas altas
    const hx = 15.6, hy = 9.4;
    spike(P, hx - 1.4, hy - 1.4, -105, 4, 0.9, 'b');
    spike(P, hx + 1.4, hy - 1.2, -75, 3.6, 0.85, 'b~');
    P.ell(hx, hy, 2.4, 2.2, 'b');
    P.ell(hx - 0.6, hy + 0.6, 1.8, 1.4, 'sk');
    P.ell(hx - 1.4, hy, 0.5, 0.45, o.blink ? 'sk~' : 'e');
    P.ell(hx + 0.2, hy, 0.5, 0.45, o.blink ? 'sk~' : 'e');
    P.fine(hx - 1.2, hy + 1.2, 'k'); P.fine(hx - 0.4, hy + 1.2, 'k');
    P.poly([[hx - 2, hy + 1.6], [hx + 0.6, hy + 1.6], [hx, hy + 3], [hx - 1.6, hy + 3]], 'r');
    P.line([[hx - 1.6, hy + 1.7], [hx - 1.5, hy + 2.6]], 0.26, 0.08, 't');
    P.line([[hx + 0.2, hy + 1.7], [hx + 0.1, hy + 2.6]], 0.26, 0.08, 't');
    wing(false);
  }

  // ============================================================
  // Pteranodonte de fuego: alas enormes de roca con grietas de lava,
  // cuerpo de piedra volcánica, cresta doble de cuernos, pico largo.
  // ============================================================
  function planLavaPtero(P, o) {
    const fl = o.breath ? 1.6 : 0;
    const cx = 17, cy = 15;
    const wing = (far) => {
      const k = far ? 'wg~' : 'wg';
      const tipX = far ? 31.6 : 0.6;
      const sg = far ? 1 : -1;
      const poly = [[cx + sg * 1.4, cy - 1.4], [cx + sg * 6, cy - 7.6 + fl * 0.4], [tipX, cy - 9 + fl], [cx + sg * 12.4, cy - 4 + fl * 0.6], [cx + sg * 11, cy - 1 + fl * 0.4], [cx + sg * 8.4, cy + 0.6], [cx + sg * 6.6, cy + 3.4], [cx + sg * 2, cy + 3]];
      P.poly(poly, k);
      P.line([[cx + sg * 1.4, cy - 1.4], [cx + sg * 6, cy - 7.6 + fl * 0.4], [tipX, cy - 9 + fl]], 0.8, 0.3, far ? 'b~' : 'b');
      // grietas de lava en el ala
      P.line([[cx + sg * 4, cy - 2], [cx + sg * 7, cy - 4.4 + fl * 0.3], [cx + sg * 10, cy - 4.6 + fl * 0.5]], 0.22, 0.18, 'f');
      P.line([[cx + sg * 5, cy + 1.4], [cx + sg * 7.6, cy - 0.6]], 0.2, 0.15, 'f');
      for (let i = 0; i < 3; i++) spike(P, cx + sg * (6 + i * 2.6), cy - 7.4 + i * -0.4 + fl * (0.4 + i * 0.2), -90 + sg * 20, 1.4, 0.45, far ? 'b~' : 'b');
    };
    wing(true);
    P.ell(cx, cy + 1, 3.4, 4.2, 'b');
    P.recolor(['b'], 'c', (x, y) => inE(x, y, cx - 0.6, cy + 2.2, 2, 2.6));
    P.line([[cx - 1, cy + 3], [cx - 2.6, cy + 6.4], [cx - 2, cy + 8]], 0.6, 0.3, 'b');
    P.line([[cx + 1, cy + 3], [cx + 1.6, cy + 6.6], [cx + 0.6, cy + 8.2]], 0.6, 0.3, 'b~');
    P.line([[cx + 2.4, cy + 4], [cx + 6, cy + 8.6]], 0.6, 0.2, 'b~');
    P.line([[cx - 1.4, cy + 0.6], [cx - 0.4, cy + 3.6]], 0.2, 0.18, 'f');
    wing(false);
    // cabeza: cresta doble para atrás y pico largo
    const hx = cx - 4.2, hy = cy - 5.4;
    P.line([[cx - 1, cy - 1.6], [hx + 0.6, hy + 0.6]], 1.4, 1.1, 'b');
    spike(P, hx + 0.8, hy - 0.8, -20, 6.4, 0.9, 'r');
    spike(P, hx + 0.6, hy - 0.2, -2, 5.2, 0.7, 'r~');
    P.ell(hx, hy, 2.4, 1.9, 'b');
    P.poly([[hx - 1, hy - 1], [hx - 9, hy + 0.6], [hx - 1, hy + 0.6]], 'a');
    P.poly([[hx - 1, hy + 0.7], [hx - 7, hy + 1.2], [hx - 0.8, hy + 1.6]], 'a~');
    P.ell(hx - 0.4, hy - 0.4, 0.5, 0.4, o.blink ? 'b~' : 'e');
  }

  // ============================================================
  // Polilla del Sol: de perfil con las alas levantadas como velas,
  // dibujo de ojos y llamas en las alas, cuerpo peludo, antenas de pluma.
  // ============================================================
  function planSunMoth(P, o) {
    const fl = o.breath ? 1.4 : 0;
    const eyeSpot = (cx, cy, r) => { P.recolor(['wg', 'wg~', 'a', 'a~'], 'h', (x, y) => inE(x, y, cx, cy, r, r * 0.85)); P.recolor(['h'], 'g', (x, y) => inE(x, y, cx, cy, r * 0.55, r * 0.5)); };
    // ala de atrás (más oscura, asoma arriba a la derecha)
    const back = [[16, 14], [22, 1.4 + fl], [29.6, 0.4 + fl], [31.6, 5 + fl * 0.6], [28.6, 12.4], [22, 16]];
    P.poly(back, 'wg~');
    P.recolor(['wg~'], 'a~', (x, y) => y < 2.6 + fl || x > 30.4);
    // ala de adelante, grande y levantada como una vela
    const front = [[15, 15], [14, 6 + fl], [18, 0.6 + fl], [24.6, 1.6 + fl], [28.6, 6 + fl * 0.6], [27.6, 12], [22, 16.6], [17, 17.6]];
    P.poly(front, 'wg');
    P.recolor(['wg'], 'a', (x, y) => !inPoly(x, y, [[16.4, 15.6], [16, 6.6 + fl], [19, 2.8 + fl], [24, 3.6 + fl], [26.6, 7 + fl * 0.6], [25.8, 11.4], [21.6, 15], [17.6, 16.4]]));
    for (let i = 0; i < 4; i++) P.recolor(['wg'], 'a', (x, y) => Math.abs(Math.atan2(y - 16, x - 15.6) - rad(-100 + i * 22)) < 0.035);
    eyeSpot(21.6, 8.4 + fl * 0.6, 2.4);
    // alas de abajo, chicas
    P.poly([[17, 17.4], [24, 17.8], [28.6, 22.4], [25.4, 26], [19, 22.6]], 'wg~');
    P.poly([[16, 18], [21.6, 19], [24.4, 24.4], [20.6, 27], [16.4, 22]], 'wg');
    eyeSpot(21, 22.6, 1.4);
    // cuerpo peludo (delante de las alas), de la cabeza a la cola en diagonal
    P.line(bez([12, 13.6], [15, 16], [17, 21], [18.4, 26.4], 12), 2.6, 1.2, 'b', 2.6);
    P.recolor(['b'], 'b~', (x, y) => y > 18 && Math.floor(y * 0.9) % 2 === 0);
    P.ell(12.4, 13.2, 2.8, 2.4, 'c'); // collar de pelo
    P.ell(9.6, 12.2, 2.2, 2, 'b');
    P.ell(8.6, 11.8, 1.2, 1.1, o.blink ? 'b~' : 'e');
    P.line(bez([10, 10.4], [8.6, 6], [5.6, 4.6], [3.4, 5.4], 8), 0.3, 0.2, 'a');
    P.line(bez([11, 10.2], [11.4, 5.4], [9.6, 3], [7.4, 3], 8), 0.3, 0.2, 'a');
    for (const [x, y] of [[5.6, 4.8], [8, 3.6], [4.4, 5.4], [9.4, 3.2]]) P.line([[x, y], [x - 0.6, y - 1.2]], 0.2, 0.1, 'a');
    for (const [x0, y0] of [[12, 16.4], [13.6, 17.6], [15, 19]]) P.line([[x0, y0], [x0 - 2.4, y0 + 3.6], [x0 - 3.4, y0 + 4.4]], 0.35, 0.18, 'b~');
  }

  // ============================================================
  // Larva luminosa: oruga gigante con caparazón de placas, se levanta
  // con la cabeza hacia adelante, cuerno, ojos que brillan, manchas de luz.
  // ============================================================
  function planGlowLarva(P, o) {
    const br = o.breath ? 0.6 : 0;
    const segs = [];
    for (let i = 0; i < 8; i++) { const x = 28 - i * 2.4, y = GY - 3 - Math.max(0, i - 4) * 1.6 - (i === 7 ? br : 0); segs.push([x, y, 3.2 - Math.abs(i - 3.4) * 0.16]); }
    for (const [x, y, r] of segs) P.ell(x, y, r, r, 'b');
    segs.forEach(([x, y, r], i) => {
      P.recolor(['b'], 'c', (px, py) => py > y + r * 0.35 && inE(px, py, x, y, r, r));
      if (i < 7) P.recolor(['b'], 'h', (px, py) => Math.abs(px - (x - r + 0.3)) < 0.3 && py < y + r * 0.35 && inE(px, py, x, y, r, r));
      if (i % 2 === 1 && i < 7) P.ell(x, y - r * 0.4, 0.6, 0.5, 'g');
    });
    for (let i = 1; i < 7; i++) { const [x, y, r] = segs[i]; P.line([[x - 0.6, y + r - 0.4], [x - 1, GY]], 0.4, 0.3, 'b~'); }
    const [hx, hy] = segs[7];
    P.ell(hx - 1.6, hy + 0.4, 2.6, 2.4, 'h');
    spike(P, hx - 0.6, hy - 2, -110, 3.2, 0.7, 'a');
    P.ell(hx - 2.6, hy - 0.2, 0.9, 0.8, o.blink ? 'h~' : 'e');
    P.ell(hx - 3, hy + 1.8, 1, 0.6, 'k');
    P.line([[hx - 3.6, hy + 2.2], [hx - 5, hy + 3.8]], 0.25, 0.25, 'w');
  }

  // ============================================================
  // Cangrejo titán: crustáceo parado alto como una torre, caparazón con
  // púas, una pinza gigante levantada y otra chica, ojos en tallos.
  // ============================================================
  function planTitanCrab(P, o) {
    const br = o.breath ? 0.6 : 0;
    const cy = 18 + br * 0.4;
    // patas de atrás (lejos): abiertas hacia los costados
    for (const [x0, x1, x2] of [[20, 26, 28.6], [22, 29, 31.4], [13, 9, 6.6]]) P.line([[x0, cy + 1], [x1, cy - 1.6], [x2, GY]], 1.3, 0.4, 'b~');
    // pinza chica (lejos)
    P.line([[22.6, cy - 1], [26.6, cy - 5], [28.4, cy - 8]], 1, 0.8, 'b~');
    P.poly([[28.4, cy - 8.6], [31, cy - 12], [30.6, cy - 9.4], [31.6, cy - 7.6], [29, cy - 6.6]], 'b~');
    // caparazón ancho y bajo, con púas
    P.ell(17, cy, 9.4, 5.8, 'b');
    P.recolor(['b'], 'c', (x, y) => y > cy + 2 && inE(x, y, 17, cy, 8.6, 5));
    for (let i = 0; i < 8; i++) spike(P, 10.6 + i * 1.9, cy - 4.2 + Math.abs(i - 3.5) * 0.5, -98 + i * 3, 2.8 - Math.abs(i - 3.5) * 0.3, 0.6, 'a');
    for (const [x, y] of [[13, cy - 1.4], [17.4, cy - 2], [21.4, cy - 1]]) P.ell(x, y, 1, 0.7, 'b~');
    // ojos en tallos y boca con barbas
    for (const [x, l] of [[12, 4.6], [14.4, 5.4]]) { P.line([[x + 0.4, cy - 3.4], [x - 0.4, cy - 3.4 - l]], 0.35, 0.3, 'b'); P.dot(x - 0.4, cy - 3.4 - l, 0.75, o.blink ? 'b' : 'e'); }
    for (const [x, y] of [[9.4, cy + 0.4], [9.6, cy + 1.6]]) P.line([[x, y], [x - 1.8, y + 1.4]], 0.3, 0.15, 'a');
    // patas de adelante
    for (const [x0, x1, x2] of [[11, 6.6, 4.6], [14, 11, 10], [20, 23.6, 25]]) P.line([[x0, cy + 2], [x1, cy + 0.6], [x2, GY]], 1.5, 0.45, 'b');
    // pinza gigante levantada al frente (abierta, con dientes)
    P.line([[10.6, cy - 1], [6.4, cy - 3], [5.2, cy - 6.4]], 1.7, 1.5, 'b');
    const px = 5, py = cy - 9;
    P.ell(px + 0.8, py + 0.6, 3.6, 2.8, 'b');
    P.poly([[px - 1.6, py - 0.6], [px - 4.6, py - 5.6], [px - 3, py - 6.6], [px - 0.4, py - 3.2], [px + 0.8, py - 1.6]], 'b'); // dedo de arriba
    P.poly([[px - 1.8, py + 1.4], [px - 5, py + 0.6], [px - 4.6, py + 2], [px - 1.4, py + 2.8]], 'b'); // dedo de abajo
    P.recolor(['b'], 'h', (x, y) => (x < px - 3.2 && y < py - 3.8) || (x < px - 4) && y > py);
    for (let i = 0; i < 3; i++) { P.fine(px - 1.4 - i * 0.9, py - 1.6 - i * 1.3, 'a'); P.fine(px - 2.2 - i * 0.9, py + 1.3, 'a'); }
    for (const [x, y] of [[px + 2.6, py - 1.4], [px + 3.8, py], [px + 0.6, py - 1.8]]) spike(P, x, y, -60, 1.4, 0.4, 'a');
  }

  // ============================================================
  // Tortuga isla: caparazón como una isla de roca con palmeras y pasto
  // encima, cabeza de reptil con colmillos que salen de la boca, patas
  // como columnas.
  // ============================================================
  function planIslandTurtle(P, o) {
    const br = o.breath ? 0.5 : 0;
    // palmeras arriba del caparazón (detrás)
    const palm = (x, y, h, lean) => {
      P.line(bez([x, y], [x + lean * 0.3, y - h * 0.5], [x + lean * 0.8, y - h * 0.8], [x + lean, y - h], 6), 0.4, 0.3, 'wd');
      const tx = x + lean, ty = y - h;
      for (const [a, l] of [[-170, 3], [-140, 2.6], [-30, 2.8], [-5, 3], [-90, 1.8], [160, 2.4], [20, 2.4]]) { const r = rad(a); P.line([[tx, ty], [tx + Math.cos(r) * l, ty + Math.sin(r) * l + 0.8]], 0.5, 0.15, 'pa'); }
    };
    palm(19, 12, 8, -1.4);
    palm(24, 13.4, 6, 1.6);
    // patas de atrás
    for (const x of [24.6, 13.4]) { P.line([[x, 20], [x + 0.4, GY - 0.6]], 2, 1.8, 'b~'); P.ell(x - 0.4, GY - 0.4, 2.4, 0.9, 'b~'); }
    // caparazón de roca
    P.poly([[7.4, 21], [9, 14.6], [13, 11], [19, 9.6 + br * 0.3], [25, 11], [29.4, 15.4], [31, 21], [27, 23], [11, 23]], 'sh');
    P.recolor(['sh'], 'sh~', (x, y) => { const h = ((Math.floor(x * 0.7) * 73856093) ^ (Math.floor(y * 0.9) * 19349663)) >>> 0; return h % 4 === 0; });
    P.recolor(['sh'], 'pa', (x, y) => y < 11.6 + Math.abs(x - 19) * 0.32 + br * 0.3); // pasto arriba
    P.line([[8, 21.4], [30.6, 21.4]], 0.7, 0.7, 'c');
    // cabeza: cuello grueso que sale, boca abierta con colmillos para arriba
    const hx = 5.6, hy = 16.4 + br;
    P.line([[11, 19.6], [hx + 2, hy + 0.6]], 2.6, 2.2, 'b');
    P.ell(hx, hy, 3, 2.4, 'b');
    P.poly([[hx - 1.6, hy - 1.6], [hx - 5, hy - 0.4], [hx - 5, hy + 0.6], [hx, hy + 0.4]], 'b');
    const jo = o.blink ? 0.4 : 1;
    P.poly([[hx + 1, hy + 1.2], [hx - 4.4, hy + 1 + 1.6 * jo], [hx - 4, hy + 2 + 1.6 * jo], [hx + 1.4, hy + 2.6]], 'c');
    P.poly([[hx + 0.6, hy + 0.6], [hx - 5, hy + 0.6], [hx - 4.2, hy + 1 + 1.6 * jo], [hx + 0.8, hy + 1.6]], 'r');
    P.line([[hx - 3.6, hy + 1.4 + 1.6 * jo], [hx - 4, hy - 1.6]], 0.5, 0.2, 't'); // colmillo que sube
    P.line([[hx - 1.4, hy + 1.6 + 1.2 * jo], [hx - 1.6, hy - 0.2]], 0.4, 0.15, 't');
    P.line([[hx - 1.6, hy - 2.2], [hx + 1.6, hy - 2]], 0.5, 0.5, 'h');
    P.ell(hx - 0.6, hy - 1, 0.6, 0.5, o.blink ? 'b~' : 'e');
    P.fine(hx - 4.6, hy - 0.4, 'k');
    // patas de adelante
    for (const x of [21.6, 11]) { P.line([[x, 21], [x - 0.4, GY - 0.6]], 2.3, 2.1, 'b'); P.ell(x - 0.8, GY - 0.4, 2.6, 1, 'b'); for (const d of [-2, -1, 0]) P.fine(x - 0.8 + d, GY, 'a'); }
  }

  // ============================================================
  // Calamar de la niebla: un calamar del tamaño de un barco que sale del
  // agua: manto alto con aletas, ojo enorme, brazos gruesos con ventosas
  // que se enroscan hacia arriba.
  // ============================================================
  function planMistKraken(P, o) {
    const sw = o.breath ? 0.8 : 0;
    const arm = (pts, r0, k) => { P.line(pts, r0, 0.25, k, r0 * 0.75); pts.forEach((q, i) => { if (i % 3 === 1 && i < pts.length - 4) P.fine(q[0], q[1] + 0.3, 'c'); }); };
    arm(bez([20, 26], [29, 26], [31, 16], [27, 9 + sw], 18), 1.8, 'b~');
    arm(bez([12, 26], [2, 25], [1, 14], [5.6, 10 - sw], 18), 1.8, 'b~');
    // manto
    P.poly([[11, 22], [10.6, 12], [12.4, 5], [16, 0.8], [19.6, 5], [21.4, 12], [21, 22]], 'b');
    P.poly([[12.6, 4.6], [8.6, 3.4], [10.4, 7.6]], 'b'); // aletas
    P.poly([[19.4, 4.6], [23.4, 3.4], [21.6, 7.6]], 'b~');
    P.recolor(['b'], 'b~', (x, y) => { const h = ((Math.floor(x * 1.6) * 73856093) ^ (Math.floor(y * 1.6) * 19349663)) >>> 0; return h % 7 === 0; });
    // ojo enorme y pico
    P.ell(14.2, 17.4, 2.2, 2, 'h');
    P.ell(14.2, 17.4, 1.6, 1.4, o.blink ? 'b~' : 'e');
    if (!o.blink) P.ell(14, 17.4, 0.35, 1.1, 'k');
    // brazos de adelante
    arm(bez([14, 22], [8, 24], [6, 18], [9, 15 + sw], 14), 1.5, 'b');
    arm(bez([18, 22], [24, 24], [26, 19], [23, 16 - sw], 14), 1.5, 'b');
    arm(bez([16, 22], [16, 26], [13, 27], [11, 26], 10), 1.6, 'b');
    waves(P, sw);
  }

  // ============================================================
  // Serpiente de la niebla: serpiente de mar gigante que sale del agua
  // en arcos, con aleta dorsal de púas, cabeza con cuernos y la boca
  // abierta.
  // ============================================================
  function planMistSerpent(P, o) {
    const sw = o.breath ? 0.6 : 0;
    const arc1 = bez([22, 28], [22.6, 18], [31, 17], [30.6, 28], 16);
    const neck = bez([14.6, 28], [15, 18], [14, 10], [9, 7.4 + sw], 18);
    const fin = (curve, n0) => { for (let i = n0; i < curve.length - 2; i += 2) { const [x, y] = curve[i], [x2, y2] = curve[i + 1]; const a = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI - 90; plate(P, x, y, a, 2.4, 0.7, 'a', null); } };
    fin(arc1, 2);
    P.line(arc1, 2.2, 2, 'b');
    const rev = neck.slice().reverse();
    for (let i = 3; i < rev.length - 3; i += 2) { const [x, y] = rev[i]; spike(P, x + 1.6, y - 0.4, -30 + i * 2, 2.6, 0.7, 'a'); }
    P.line(neck, 2.8, 1.8, 'b');
    P.recolor(['b'], 'c', (x, y) => { for (const [nx, ny] of neck) if (Math.hypot(x - nx + 1.2, y - ny - 0.6) < 1.1) return true; return false; });
    // cabeza
    const hx = 8, hy = 7.6 + sw;
    P.ell(hx + 0.4, hy, 2.6, 2, 'b');
    spike(P, hx + 1.6, hy - 1.4, -20, 4.4, 0.6, 'a');
    spike(P, hx + 1.2, hy - 0.8, 10, 3.6, 0.5, 'a~');
    const jo = o.blink ? 0.4 : 1;
    P.poly([[hx - 0.6, hy - 1.6], [hx - 5.6, hy - 0.4], [hx - 5.6, hy + 0.4], [hx, hy + 0.4]], 'b');
    P.poly([[hx + 0.6, hy + 0.8], [hx - 5, hy + 1.2 + 1.6 * jo], [hx - 4.6, hy + 2 + 1.6 * jo], [hx + 1, hy + 2]], 'c');
    P.poly([[hx, hy + 0.4], [hx - 5.6, hy + 0.4], [hx - 4.8, hy + 1.2 + 1.6 * jo], [hx + 0.4, hy + 1.2]], 'r');
    for (let i = 0; i < 4; i++) P.line([[hx - 5 + i * 1.3, hy + 0.4], [hx - 4.9 + i * 1.3, hy + 1.1]], 0.26, 0.08, 't');
    P.ell(hx - 0.6, hy - 0.6, 0.55, 0.45, o.blink ? 'b~' : 'e');
    waves(P, sw);
  }

  A.Sprites.addPlans({
    abyssKing: planAbyssKing, kaijuApe: planKaijuApe, skullCrawler: planSkullCrawler, spikeBack: planSpikeBack, stiltSpider: planStiltSpider,
    titanCentipede: planTitanCentipede, camazotz: planCamazotz, lavaPtero: planLavaPtero, sunMoth: planSunMoth, glowLarva: planGlowLarva,
    titanCrab: planTitanCrab, islandTurtle: planIslandTurtle, mistKraken: planMistKraken, mistSerpent: planMistSerpent,
  }, ['camazotz', 'lavaPtero', 'sunMoth']);

  const SP = A.Sprites.SPECIES;
  Object.assign(SP, {
    tsunagor: { plan: 'abyssKing', s: 1.04, p: { b: '#3c4442', c: '#6e766a', h: '#242a2e', pl: '#6c7470', a: '#cfc6ae', e: '#ffd23a', k: '#0a0c0e', t: '#efe8d4', r: '#5a1e22', g: '#6af4ff' } },
    cria_abismo: { plan: 'abyssKing', s: 0.8, o: { young: true }, p: { b: '#34403e', c: '#66746c', h: '#1e2a2c', pl: '#5e6c68', a: '#d8d0b8', e: '#ffe060', k: '#0a0c0e', t: '#efe8d4', r: '#6a2a2a', g: '#60f0ff' } },
    gorrak: { plan: 'kaijuApe', s: 1.08, o: { scars: true }, p: { b: '#2e2622', c: '#8a7262', h: '#140e0c', a: '#8a7060', e: '#ffb020', k: '#0a0606', t: '#f0e0b0', r: '#5a1a1a', sc: '#a08a78' } },
    simio_cresta: { plan: 'kaijuApe', s: 0.92, o: { crest: true }, p: { b: '#3e3e44', c: '#7a6e66', h: '#1e1e22', a: '#d8dae4', e: '#ffcc33', k: '#0a0a0a', t: '#f0e0b0', r: '#5a1a1a' } },
    varano_hueso: { plan: 'skullCrawler', p: { b: '#4a4436', c: '#8a8064', a: '#e6dcc0', sk: '#e8e0cc', e: '#ff3020', k: '#0a0806', t: '#f4ecd8', r: '#4a1416' } },
    cocodrilo_titan: { plan: 'spikeBack', s: 1.04, p: { b: '#46523a', c: '#9a9a70', a: '#c8bc90', e: '#ffcc00', k: '#0a0c06', t: '#f0e8d0', r: '#6a2020' } },
    arana_colosal: { plan: 'stiltSpider', s: 1, p: { b: '#3e3028', a: '#c8a860', e: '#ff4020', t: '#e8dcc0', w: '#d8d4c8' } },
    cienpies_titan: { plan: 'titanCentipede', p: { b: '#7a2e1a', h: '#4a1a10', c: '#c86a3a', a: '#f0c060', e: '#ffee60', r: '#2a0e08' } },
    murcielago_colosal: { plan: 'camazotz', s: 1.04, p: { b: '#3a2a36', c: '#6a4a5a', wg: '#5a2e3e', a: '#e8e0d0', sk: '#d8ccc0', e: '#ff3030', t: '#f0e8d8', r: '#3a0e14' } },
    pteranodonte_fuego: { plan: 'lavaPtero', s: 1.04, p: { b: '#4a3430', c: '#8a5a40', wg: '#5a3226', a: '#e0b890', r: '#ff5020', e: '#ffee60', f: '#ff8a20' } },
    polilla_sol: { plan: 'sunMoth', s: 1.04, p: { b: '#8a5a28', c: '#f4e2b0', wg: '#f0a030', a: '#ff6a20', h: '#4a2a10', e: '#40d0ff', g: '#a8f8ff' } },
    larva_luminosa: { plan: 'glowLarva', s: 1.2, p: { b: '#c8963c', c: '#f0d890', h: '#5a3a18', a: '#f4e8c8', e: '#40d0ff', g: '#a8f8ff', k: '#1a0a04', w: '#f4f0e0' } },
    cangrejo_titan: { plan: 'titanCrab', s: 1.04, p: { b: '#9a3e22', c: '#e08a50', h: '#3a1a10', a: '#f0e0c0', e: '#101010' } },
    tortuga_isla: { plan: 'islandTurtle', s: 1.04, p: { b: '#5a6a46', c: '#a8a878', sh: '#6a6050', pa: '#4a8a3a', wd: '#7a5430', h: '#2e3622', a: '#e0d8c0', e: '#ffdd00', k: '#0a0c06', t: '#f4ecd8', r: '#5a2020' } },
    calamar_niebla: { plan: 'mistKraken', p: { b: '#c4bccc', c: '#f6eef6', h: '#5a4a6a', e: '#ffcc40', k: '#101010', wa: '#2a4a5e', fo: '#d8e8f0' } },
    serpiente_niebla: { plan: 'mistSerpent', p: { b: '#2e5466', c: '#9cc4c4', a: '#c8dcd8', e: '#ffdd00', t: '#f4ecd8', r: '#6a1e24', wa: '#2a4a5e', fo: '#d8e8f0' } },
  });
})(window.Aventurs);
