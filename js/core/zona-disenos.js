/* ============================================================
   Aventurs — Un dibujo propio para cada lugar (v3.91.0)
   Antes cada zona usaba el ícono de su tipo (todas las aldeas
   iguales, todas las cuevas iguales...). Acá cada lugar tiene el
   suyo, de acuerdo a su nombre: 'zone-<id del lugar>'.
   Si un lugar no está acá, sigue usando el de su tipo (biome-*).
   Mismo lápiz que los íconos (cuadrícula de 32):
   rect(x,y,w,h,k) poly(pts,k) ell(cx,cy,rx,ry,k) dot(x,y,r,k) put(x,y,k) line(pts,r0,r1,k)
   ============================================================ */

(function (A) {
  'use strict';
  if (!A.ItemSprites || !A.ItemSprites._addIcons) return;

  // un arco de puntos (cuerdas, guirnaldas, olas)
  const sag = (x0, y0, x1, y1, d, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * d]; });

  const Z = {
    // ---------- Pueblos ----------
    // Casas de piedra con techo de paja junto al camino, y el pozo del medio
    pueblo_inicial: { p: { sky: '#bfe0ee', gr: '#6a9a3a', rd: '#d8c08e', st: '#a8a29a', st2: '#8a847c', pj: '#e0b450', pj2: '#b88a30', d: '#5a3a22', y: '#ffd860', wd: '#7a4a2a', w: '#3a6aa8' }, d: (P) => {
      P.ell(16, 14, 15, 12, 'sky');
      P.rect(0, 22, 32, 9, 'gr');
      P.poly([[12, 31], [20, 31], [17.5, 22], [14.5, 22]], 'rd');
      // casa grande (izquierda)
      P.rect(2, 14, 11, 9, 'st'); P.line([[2, 18], [13, 18]], 0.3, 0.3, 'st2');
      P.poly([[0.5, 15], [7.5, 6.5], [14.5, 15]], 'pj'); P.line([[1.5, 14.5], [7.5, 7.5], [13.5, 14.5]], 0.35, 0.35, 'pj2');
      P.rect(6, 18, 3, 5, 'd'); P.rect(10, 16.5, 2, 2, 'y');
      // casa chica (derecha)
      P.rect(21, 16, 9, 7, 'st'); P.poly([[19.5, 17], [25.5, 10], [31.5, 17]], 'pj'); P.line([[20.5, 16.5], [25.5, 11], [30.5, 16.5]], 0.35, 0.35, 'pj2');
      P.rect(22.5, 18.5, 2, 2, 'y'); P.rect(26.5, 19, 2.4, 4, 'd');
      // el pozo
      P.rect(14, 24.5, 5, 3.5, 'st2'); P.rect(14.5, 20, 0.9, 4.5, 'wd'); P.rect(17.6, 20, 0.9, 4.5, 'wd'); P.poly([[13.2, 20.5], [16.5, 17.8], [19.8, 20.5]], 'pj2'); P.rect(14.6, 24.4, 3.8, 0.9, 'w');
    } },
    // Aldea minera al pie de la montaña: casa de piedra, fragua humeante y el pico
    aldea_piedrahonda: { p: { sky: '#c8d4dc', m: '#7c7c8e', m2: '#62627a', sn: '#eef0f6', st: '#8e867a', st2: '#6e665a', rf: '#4a4a56', sm: '#b8b8c0', f: '#ff8a2a', y: '#ffd040', gr: '#6a7a4a', wd: '#7a4a2a', mt: '#b0b8c2' }, d: (P) => {
      P.ell(16, 14, 15, 12, 'sky');
      P.poly([[1, 22], [11, 4], [21, 22]], 'm'); P.poly([[11, 4], [8, 9.5], [10.5, 8.5], [13, 10]], 'sn');
      P.poly([[12, 22], [23, 8], [32, 22]], 'm2'); P.poly([[23, 8], [20.5, 11.5], [23, 10.8], [25.5, 12]], 'sn');
      P.rect(0, 25, 32, 6, 'gr');
      // casa de piedra con techo de pizarra
      P.rect(9, 16, 15, 10, 'st'); for (const [x, y] of [[10, 18], [15, 17.5], [20, 19], [12, 22], [18, 23]]) P.rect(x, y, 3, 1.6, 'st2');
      P.poly([[7.5, 17], [16.5, 10], [25.5, 17]], 'rf');
      P.rect(14.5, 20.5, 4, 5.5, 'f'); P.rect(15.5, 21.5, 2, 2, 'y');
      P.rect(20.5, 8.5, 2.6, 6, 'st2'); P.ell(22.5, 6.5, 2.6, 1.8, 'sm'); P.ell(25.5, 4, 2.2, 1.5, 'sm'); P.ell(27.5, 2, 1.6, 1.1, 'sm');
      // pico y yunque en el suelo
      P.line([[3, 30], [7.5, 22.5]], 0.55, 0.55, 'wd'); P.line([[4, 22.2], [7.4, 22], [10.5, 24]], 0.7, 0.4, 'mt');
      P.rect(25, 26, 5, 1.8, 'st2'); P.rect(26.3, 27.6, 2.4, 2.4, 'st2'); P.poly([[24, 26], [25, 26], [25, 27.2]], 'st2');
    } },
    // Faroles de vidrio azul colgados sobre la calle, de noche
    aldea_faroles: { p: { sky: '#26305a', sky2: '#34407a', st: '#2a2238', rf: '#5a3a4a', wd: '#5a3a22', k: '#1a1420', b: '#3aa8ff', b2: '#a8e4ff', y: '#ffd070', rd: '#6a5a4a', st2: '#4a3e52' }, d: (P) => {
      P.ell(16, 15, 15, 13, 'sky'); P.ell(16, 9, 11, 6, 'sky2');
      P.put(6, 6, 'b2'); P.put(25, 4, 'b2'); P.put(19, 8, 'b2');
      // casas a los costados
      P.rect(1, 14, 8, 14, 'st'); P.poly([[0, 15], [5, 9], [10, 15]], 'rf'); P.rect(3, 18, 2.4, 2.6, 'y');
      P.rect(23, 12, 8, 16, 'st'); P.poly([[22, 13], [27, 7], [32, 13]], 'rf'); P.rect(26, 16, 2.4, 2.6, 'y'); P.rect(26, 22, 2.4, 2.6, 'y');
      P.rect(0, 27, 32, 4, 'rd');
      // dos cuerdas con faroles azules
      P.line(sag(8, 10, 24, 9, 3.5), 0.3, 0.3, 'k');
      P.line(sag(8, 17, 24, 16, 2.5), 0.3, 0.3, 'k');
      const lamp = (x, y) => { P.rect(x - 1.6, y, 3.2, 4, 'b'); P.rect(x - 0.7, y + 0.8, 1.4, 2.2, 'b2'); P.rect(x - 2, y - 0.6, 4, 0.9, 'k'); P.rect(x - 1.2, y + 3.9, 2.4, 0.7, 'k'); };
      lamp(12, 12.6); lamp(16.5, 12.8); lamp(21, 12);
      lamp(11, 19.2); lamp(16, 19.5); lamp(21, 19);
      P.ell(16, 28.5, 8, 1.2, 'st2');
    } },
    // La última fortaleza: murallas blancas, estandartes dorados y el sol que sale
    bastion_alba: { p: { sky: '#ffcf8a', sky2: '#ffe6bc', sun: '#ffc040', sun2: '#fff2b0', w: '#f2f0e8', w2: '#c4c0b4', w3: '#a8a498', k: '#3a3430', gt: '#4a2e1c', gd: '#f0c030', bl: '#2a4a8a', gr: '#7a9a4a' }, d: (P) => {
      P.ell(16, 15, 15, 13, 'sky'); P.ell(16, 17, 13, 7, 'sky2');
      P.dot(16, 8, 4, 'sun'); P.dot(16, 8, 2.4, 'sun2');
      P.rect(0, 27, 32, 4, 'gr');
      // muralla con almenas
      P.rect(6, 17, 20, 11, 'w2'); for (let x = 6.5; x < 25; x += 3) P.rect(x, 15.4, 1.8, 1.8, 'w2');
      // torres más claras adelante
      for (const x of [1, 24]) { P.rect(x, 10, 7, 18, 'w'); for (let i = 0; i < 3; i++) P.rect(x + i * 2.6, 8.4, 1.8, 1.8, 'w'); P.rect(x + 5.4, 10, 1.6, 18, 'w3'); P.rect(x + 2.8, 14, 1.4, 2.6, 'k'); }
      // portón en arco
      P.ell(16, 22, 3.4, 3.2, 'gt'); P.rect(12.6, 22, 6.8, 6, 'gt');
      P.line([[16, 19], [16, 28]], 0.2, 0.2, 'w3');
      // estandartes dorados en las torres y escudo sobre el portón
      for (const x of [4.5, 27.5]) { P.line([[x, 8.4], [x, 1.5]], 0.3, 0.3, 'k'); P.poly([[x, 1.6], [x + (x < 16 ? 5 : -5), 2.8], [x, 5]], 'gd'); }
      P.rect(14.4, 14.6, 3.2, 3.2, 'bl'); P.poly([[14.4, 17.8], [16, 19], [17.6, 17.8]], 'bl'); P.dot(16, 16.4, 0.7, 'gd');
    } },

    // ---------- Cuevas ----------
    // Galerías abandonadas: marco de vigas, rieles y la vagoneta volcada
    minas_olvidadas: { p: { r: '#7c6c5a', r2: '#5e5042', k: '#140e0a', wd: '#9a6a3a', wd2: '#6a4424', mt: '#8a929c', mt2: '#5a6068', ore: '#ffc850', y: '#ffd860' }, d: (P) => {
      P.ell(16, 18, 15.5, 13, 'r'); P.ell(7, 10, 6, 5, 'r2'); P.ell(25, 9, 6, 5, 'r2');
      P.rect(9, 10, 14, 18, 'k'); P.ell(16, 11, 7, 3, 'k');
      // vigas
      P.rect(8, 10, 2.6, 19, 'wd'); P.rect(21.4, 10, 2.6, 19, 'wd'); P.rect(6.5, 8, 19, 2.8, 'wd'); P.line([[7, 9.4], [25, 9.4]], 0.25, 0.25, 'wd2');
      P.line([[10.6, 11], [13, 13.5]], 0.45, 0.45, 'wd2'); P.line([[21.4, 11], [19, 13.5]], 0.45, 0.45, 'wd2');
      // rieles hacia adentro
      P.line([[11, 31], [14.5, 18]], 0.4, 0.3, 'mt'); P.line([[21, 31], [17.5, 18]], 0.4, 0.3, 'mt');
      for (const y of [29, 26, 23.4, 21, 19]) { const k = (31 - y) / 13; P.line([[11 + 3.5 * k - 0.6, y], [21 - 3.5 * k + 0.6, y]], 0.35, 0.35, 'wd2'); }
      // vagoneta con mineral
      P.poly([[1.5, 22], [8, 22], [7, 27], [2.5, 27]], 'mt2'); P.rect(1.5, 21.4, 6.5, 1, 'mt');
      P.dot(3.5, 21, 1.2, 'ore'); P.dot(6, 20.8, 1, 'ore'); P.dot(3.4, 27.6, 1.1, 'k'); P.dot(6.2, 27.6, 1.1, 'k');
      // farol colgado
      P.line([[16, 10.8], [16, 13]], 0.2, 0.2, 'wd2'); P.rect(15, 13, 2, 2.4, 'y');
    } },
    // Boca negra en la roca con dibujos tallados antes de los reinos
    cuevas_ancestrales: { p: { r: '#9a8a72', r2: '#7a6c58', r3: '#5e5242', k: '#120c08', c: '#d8603a', c2: '#ffcc66', gl: '#6ad8c8' }, d: (P) => {
      P.poly([[0, 31], [1, 12], [5, 5], [12, 2], [21, 2.5], [28, 6], [31.5, 13], [32, 31]], 'r');
      P.poly([[0, 31], [1, 12], [5, 5], [9, 4], [5, 15], [4, 31]], 'r2'); P.poly([[28, 6], [31.5, 13], [32, 31], [27, 31], [29, 16]], 'r2');
      // la boca (arco tallado)
      P.ell(16, 17, 7.5, 8, 'r3'); P.rect(8.5, 17, 15, 14, 'r3');
      P.ell(16, 18, 6, 6.8, 'k'); P.rect(10, 18, 12, 13, 'k');
      // dibujos antiguos: espiral, mano, ciervo, puntos
      const sp = []; for (let i = 0; i <= 18; i++) { const a = i * 0.55; const rr = 0.4 + i * 0.13; sp.push([4.8 + Math.cos(a) * rr, 21 + Math.sin(a) * rr]); }
      P.line(sp, 0.32, 0.32, 'c');
      P.ell(26.5, 21, 1.5, 1.8, 'c'); for (const [dx, dy] of [[-1.4, -2.6], [-0.4, -3.2], [0.6, -3.2], [1.5, -2.5]]) P.line([[26.5 + dx * 0.6, 20], [26.5 + dx, 21 + dy]], 0.3, 0.3, 'c'); P.line([[27.8, 21.4], [29.2, 20]], 0.3, 0.3, 'c');
      P.line([[10, 8], [14, 8], [15, 6.5]], 0.3, 0.3, 'c'); P.line([[10.5, 8], [10, 10.5]], 0.25, 0.25, 'c'); P.line([[13.5, 8], [14, 10.5]], 0.25, 0.25, 'c'); P.line([[15, 6.5], [14.4, 5], [15.6, 4.2]], 0.22, 0.22, 'c');
      for (const [x, y] of [[19, 6], [21, 5.4], [23, 6], [25, 7]]) P.put(x, y, 'c2');
      P.dot(16, 26, 0.8, 'gl'); P.put(13, 29, 'gl'); P.put(19, 28, 'gl');
    } },

    // ---------- Agua ----------
    // Muelle de tablas, mástiles con velas recogidas, cajones y una gaviota
    puerto: { p: { sky: '#c4e2f4', w: '#3a7ab8', w2: '#2a62a0', wd: '#8a5a30', wd2: '#5e3a1e', sl: '#ece4cc', rp: '#c8a878', cr: '#b88a4a', gu: '#ffffff', k: '#2a2a30', rd: '#b03a2a' }, d: (P) => {
      P.ell(16, 14, 15, 12, 'sky');
      P.rect(0, 21, 32, 10, 'w'); P.line([[1, 25], [5, 24], [9, 25]], 0.3, 0.3, 'w2'); P.line([[20, 29], [24, 28], [28, 29]], 0.3, 0.3, 'w2');
      // barco atracado
      P.poly([[14, 19], [31, 19], [29, 23.5], [16, 23.5]], 'wd2'); P.rect(15, 18.4, 16, 1, 'rd');
      P.rect(20.4, 3, 1, 16, 'wd2'); P.rect(26.4, 6, 1, 13, 'wd2');
      P.rect(17.5, 6, 7, 1.6, 'sl'); P.rect(18, 11, 6, 1.6, 'sl'); P.rect(24, 9, 6, 1.4, 'sl');
      P.line([[20.9, 3], [14.5, 18.6]], 0.15, 0.15, 'rp'); P.line([[20.9, 3], [26.9, 6]], 0.15, 0.15, 'rp'); P.line([[26.9, 6], [31, 18.6]], 0.15, 0.15, 'rp');
      P.poly([[21.4, 3], [24.5, 3.8], [21.4, 4.8]], 'rd');
      // muelle
      P.rect(0, 20, 14, 2.4, 'wd'); for (let x = 1.5; x < 14; x += 3.2) { P.line([[x, 20.2], [x, 22.2]], 0.15, 0.15, 'wd2'); P.rect(x - 0.6, 22.4, 1.2, 5, 'wd2'); }
      // cajones y barril
      P.rect(1.5, 15.5, 4.5, 4.5, 'cr'); P.line([[1.5, 15.5], [6, 20]], 0.2, 0.2, 'wd2'); P.line([[6, 15.5], [1.5, 20]], 0.2, 0.2, 'wd2');
      P.rect(6.5, 17, 3.4, 3, 'cr'); P.ell(11.6, 18.2, 1.6, 1.9, 'wd'); P.line([[10, 17.4], [13.2, 17.4]], 0.15, 0.15, 'k'); P.line([[10, 19], [13.2, 19]], 0.15, 0.15, 'k');
      // gaviota
      P.line([[5, 7], [7, 5.6], [8.4, 7], [9.8, 5.6], [11.8, 7]], 0.3, 0.3, 'gu'); P.line([[5.6, 6.6], [7, 5.6], [8.4, 7], [9.8, 5.6], [11.2, 6.6]], 0.15, 0.15, 'k');
    } },
    // Un lago tan quieto que el cielo se ve dos veces: montaña y luna reflejadas, juncos y un sapo
    lago_espejo: { p: { sky: '#9ac8e8', sky2: '#c8e4f6', m: '#6a7a9a', m2: '#8a9ab8', sn: '#f4f6fa', mo: '#fff4c0', gr: '#5a8a3a', gr2: '#3e6a2a', w: '#7ab0dc', wr: '#5a7aa8', wm: '#a8c6e8', fr: '#6aa03a', fr2: '#c8e070', k: '#1a2a1a', rd: '#7a5a3a' }, d: (P) => {
      P.ell(16, 16, 15.5, 14.5, 'sky'); P.ell(16, 8, 12, 6, 'sky2');
      P.dot(24, 6, 2.6, 'mo');
      P.poly([[3, 16], [12, 5], [21, 16]], 'm2'); P.poly([[12, 5], [9.6, 8], [12, 7.4], [14.2, 8.6]], 'sn');
      P.poly([[12, 16], [19, 8], [28, 16]], 'm'); P.poly([[19, 8], [17.4, 10], [19, 9.6], [20.6, 10.6]], 'sn');
      P.rect(1, 15.6, 30, 1.2, 'gr2');
      // el espejo del agua (dado vuelta)
      P.ell(16, 22.5, 15.5, 7.5, 'w');
      P.poly([[5, 16.8], [12, 25], [19, 16.8]], 'wm'); P.poly([[13, 16.8], [19, 22.5], [26, 16.8]], 'wr');
      P.dot(24, 26.5, 1.8, 'mo'); P.line([[4, 20], [9, 20]], 0.2, 0.2, 'wm'); P.line([[20, 25.5], [27, 25.5]], 0.2, 0.2, 'wm');
      // juncos y sapo en la orilla
      for (const [x, h] of [[2.5, 9], [4, 11], [5.3, 8]]) { P.line([[x, 30], [x, 30 - h]], 0.3, 0.2, 'gr'); }
      P.ell(4, 21.5, 0.6, 1.4, 'rd');
      P.ell(26, 28.2, 3.4, 2, 'fr'); P.dot(24.6, 26.4, 0.9, 'fr'); P.dot(27.4, 26.4, 0.9, 'fr'); P.put(24.4, 26, 'k'); P.put(27.2, 26, 'k'); P.ell(26, 29, 2, 0.8, 'fr2');
    } },
    // ---------- Primeras tierras ----------
    // Bosque oscuro con ojos entre los helechos
    bosque_sombrio: { p: { sky: '#3a4a3a', b: '#2e5a32', b2: '#24482a', b3: '#1a3820', wd: '#4a3220', fe: '#3a7a3a', e: '#ffe04a' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      for (const [x, top, k] of [[6, 6, 'b2'], [26, 5, 'b2'], [16, 2, 'b']]) { P.poly([[x, top], [x - 6, top + 9], [x + 6, top + 9]], k); P.poly([[x, top + 5], [x - 7.5, top + 16], [x + 7.5, top + 16]], k); P.rect(x - 1, top + 16, 2, 10, 'wd'); }
      P.rect(0, 26, 32, 5, 'b3');
      for (const x of [4, 10, 20, 27]) { P.line([[x, 30], [x - 3, 23]], 0.5, 0.3, 'fe'); P.line([[x, 30], [x + 3, 22.5]], 0.5, 0.3, 'fe'); P.line([[x, 30], [x, 21.5]], 0.5, 0.3, 'fe'); }
      P.put(13, 22, 'e'); P.put(15, 22, 'e');
    } },
    // Lápidas torcidas en la niebla, una cripta chica y la reja
    cementerio: { p: { sky: '#8a94a4', fg: '#c8ced8', s: '#a0a6ae', s2: '#7a808a', k: '#3a3e46', gr: '#4a5a3a', mo: '#f0eedc' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.dot(24, 7, 3.2, 'mo');
      P.rect(0, 24, 32, 7, 'gr');
      P.poly([[6, 25], [5.4, 14], [8, 11.5], [10.8, 13.5], [11.4, 25]], 's'); P.rect(7, 16, 3, 0.9, 'k'); P.rect(7.4, 18.4, 2.2, 0.9, 'k');
      P.rect(15, 12, 2.4, 13, 's2'); P.rect(12.4, 15, 7.6, 2.2, 's2');
      P.poly([[22, 25], [22.6, 17], [25, 15.4], [27.6, 17.4], [27, 25]], 's');
      for (let x = 1; x < 32; x += 2.6) P.rect(x, 21, 0.7, 5, 'k'); P.rect(0, 22, 32, 0.6, 'k');
      P.ell(9, 26.5, 9, 1.6, 'fg'); P.ell(24, 27.5, 8, 1.4, 'fg');
    } },
    // Pastizal abierto donde el sol sale primero, con un halcón
    llanos_alba: { p: { sky: '#ffc88a', sky2: '#ffe2b8', sun: '#ffb040', sun2: '#fff0a0', g: '#a8b84a', g2: '#7a9a3a', g3: '#c8c870', k: '#3a2a1a' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.ell(16, 18, 14, 6, 'sky2');
      P.dot(16, 19, 6, 'sun'); P.dot(16, 19, 3.6, 'sun2');
      P.rect(0, 19, 32, 12, 'g'); P.ell(8, 20, 12, 2.4, 'g2'); P.ell(24, 21, 10, 2, 'g3');
      for (const [x, h] of [[3, 5], [6, 4], [11, 6], [20, 5], [25, 6], [29, 4]]) { P.line([[x, 30], [x - 0.6, 30 - h]], 0.3, 0.15, 'g2'); P.line([[x + 1, 30], [x + 1.8, 30 - h + 1]], 0.3, 0.15, 'g2'); }
      P.line([[20, 7], [23, 5], [25, 6.5], [27, 5], [30, 7]], 0.45, 0.3, 'k');
    } },
    // Vieja calzada de piedra con mojón y estandarte caído
    camino_real: { p: { sky: '#bcd8e8', g: '#7aa04a', g2: '#5a8a3a', st: '#c8beaa', st2: '#9a907c', wd: '#6a4a2a', bn: '#a83a2a', gd: '#e0b040', k: '#4a4038' }, d: (P) => {
      P.ell(16, 13, 15, 12, 'sky'); P.rect(0, 13, 32, 18, 'g'); P.ell(16, 13, 16, 2, 'g2');
      P.poly([[8, 31], [24, 31], [18, 13], [14, 13]], 'st');
      for (const [y, a, b] of [[28, 9, 23], [24, 10.4, 21.6], [20.5, 11.6, 20.4], [17.4, 12.6, 19.4], [15, 13.4, 18.6]]) { P.line([[a, y], [b, y]], 0.2, 0.2, 'st2'); }
      P.line([[16, 31], [16, 28]], 0.2, 0.2, 'st2'); P.line([[13.5, 24], [13.8, 20.5]], 0.2, 0.2, 'st2'); P.line([[18.5, 24], [18.2, 20.5]], 0.2, 0.2, 'st2');
      P.rect(25, 16, 3.6, 8, 'st2'); P.ell(26.8, 16, 1.8, 1.2, 'st2'); P.rect(25.6, 18, 2.4, 0.7, 'k');
      P.rect(4, 8, 1, 16, 'wd'); P.poly([[5, 8.5], [11, 9.5], [10, 12], [11, 15], [5, 14]], 'bn'); P.dot(7.6, 11.6, 0.9, 'gd');
    } },
    // Aguas estancadas, vapor y un tronco medio hundido
    pantano: { p: { sky: '#8a9a7a', w: '#4a6a4a', w2: '#3a5a3a', mud: '#5a4a2a', g: '#6a8a3a', br: '#6a4a2a', lp: '#8ab84a', vp: '#c8d8a8', k: '#2a2a1a', e: '#e8e040' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      P.ell(9, 9, 4, 2, 'vp'); P.ell(21, 7, 5, 2, 'vp');
      P.rect(0, 17, 32, 14, 'mud'); P.ell(16, 23, 14, 6, 'w'); P.ell(16, 24, 9, 3, 'w2');
      P.line([[3, 15], [12, 21]], 1.2, 0.9, 'br'); P.line([[5, 16], [5, 12], [3.5, 10.5]], 0.4, 0.3, 'br');
      for (const [x, top] of [[24, 10], [27, 12], [29, 9]]) { P.line([[x, 20], [x - 0.5, top]], 0.4, 0.3, 'g'); P.ell(x - 0.5, top + 2, 1.1, 2.4, 'br'); }
      P.ell(20, 23, 2.6, 1.2, 'lp'); P.ell(11, 26, 2, 1, 'lp');
      P.dot(15, 22, 1.3, 'k'); P.put(14.6, 21.4, 'e'); P.dot(17, 22, 1.3, 'k'); P.put(16.8, 21.4, 'e');
    } },
    // Lomas peladas partidas por grietas, con un orco de guardia arriba
    colinas_rotas: { p: { sky: '#c8d8e4', g: '#9aa05a', g2: '#7a8a4a', r: '#8a8070', k: '#2a1e14', bn: '#8a2a1a', wd: '#5a3a22' }, d: (P) => {
      P.ell(16, 14, 15, 13, 'sky');
      P.ell(9, 27, 12, 12, 'g2'); P.ell(24, 26, 11, 13, 'g'); P.rect(0, 26, 32, 5, 'g2');
      P.line([[6, 17], [8, 21], [6.5, 25], [9, 30]], 0.6, 0.3, 'k'); P.line([[22, 15], [24.5, 19], [22.5, 23], [25, 28]], 0.6, 0.3, 'k');
      P.poly([[13, 21], [16, 17], [19, 21]], 'r');
      // el orco vigía con su bandera
      P.rect(23.4, 9.4, 2.4, 4, 'k'); P.dot(24.6, 8.6, 1.3, 'k');
      P.line([[27, 13.4], [27, 5]], 0.3, 0.3, 'wd'); P.poly([[27.2, 5], [30.4, 6], [27.2, 7.4]], 'bn');
    } },
    // Cascos podridos entre las rocas
    costa_naufragios: { p: { sky: '#a8c0d0', w: '#3a6a90', w2: '#5a8ab0', fo: '#e8f0f4', r: '#5a5e66', r2: '#40444c', wd: '#6a4a2a', wd2: '#4a3018', sl: '#c8c0a8' }, d: (P) => {
      P.ell(16, 13, 15, 12, 'sky'); P.rect(0, 18, 32, 13, 'w'); P.line([[2, 22], [7, 21], [12, 22]], 0.3, 0.3, 'w2');
      // casco partido y mástil roto
      P.poly([[6, 19], [22, 22], [19, 27], [8, 25]], 'wd'); for (const x of [9, 12, 15, 18]) P.line([[x, 20], [x - 1, 25.6]], 0.25, 0.25, 'wd2');
      P.line([[13, 21], [17, 8]], 0.55, 0.45, 'wd2'); P.poly([[16.6, 9], [22, 12], [17, 15]], 'sl'); P.line([[17, 15], [21.5, 17]], 0.2, 0.2, 'sl');
      P.poly([[22, 31], [24, 21], [28, 19], [31, 24], [32, 31]], 'r'); P.poly([[0, 31], [1, 25], [5, 26], [6, 31]], 'r2');
      P.ell(22, 27, 3, 1, 'fo'); P.ell(5, 28, 3, 0.8, 'fo');
    } },
    // Picos grises de filo cortante y un águila arriba
    montanas: { p: { sky: '#a8c4dc', m: '#7c7c8e', m2: '#62627a', m3: '#8e8ea0', sn: '#f4f4f8', k: '#3a2a20' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      P.poly([[0, 30], [8, 12], [15, 30]], 'm3'); P.poly([[8, 12], [6, 16.5], [8.2, 15], [10, 17]], 'sn');
      P.poly([[6, 30], [17, 3], [28, 30]], 'm'); P.poly([[17, 3], [13.4, 11], [16, 9], [18, 11.5], [20.6, 9.4]], 'sn');
      P.poly([[18, 30], [26, 14], [32, 30]], 'm2'); P.line([[17, 3], [15, 15], [16.5, 24]], 0.3, 0.2, 'm2');
      P.line([[24, 6], [26.4, 4.6], [27.4, 5.6], [28.4, 4.6], [30.6, 6]], 0.4, 0.3, 'k');
    } },
    // La torre de piedra azulada sola junto al mar, con tormenta encima
    torre_del_mago: { p: { sky: '#4a4a7a', cl: '#6a6a9a', y: '#ffe070', s: '#7a8ab8', s2: '#5a6a98', rf: '#4a2a8a', w: '#3a6ab0', fo: '#c8e0f0', d: '#1e1a30' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.ell(8, 6, 6, 2.6, 'cl'); P.ell(24, 5, 6, 2.6, 'cl');
      P.line([[25, 7], [23.4, 10.6], [25, 10.6], [23, 14.6]], 0.4, 0.3, 'y');
      P.rect(0, 25, 32, 6, 'w'); P.ell(16, 25.6, 9, 1.4, 'fo');
      P.poly([[11, 26], [12, 10], [20, 10], [21, 26]], 's'); P.rect(18.6, 10, 2.4, 16, 's2');
      P.poly([[10, 11], [16, 0.5], [22, 11]], 'rf'); P.put(15.6, 0.6, 'y');
      P.rect(14.6, 13, 2.8, 3.6, 'y'); P.rect(14.6, 19, 2.8, 2.4, 'y'); P.rect(14.6, 23, 2.8, 3, 'd');
      for (const [x, y] of [[5, 13], [27, 16], [3, 20]]) P.put(x, y, 'y');
    } },
    // Puerto sin bandera ni ley: muelle con calavera, ron y bandera negra
    puerto_calavera: { p: { sky: '#6a6a8a', w: '#2a4a6a', wd: '#6a4224', wd2: '#4a2a14', k: '#1a1418', t: '#e8e0c8', rum: '#a8601a', gd: '#e0b040', l: '#ffc860' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.rect(0, 22, 32, 9, 'w');
      // choza del puerto
      P.rect(15, 11, 15, 12, 'wd'); for (let y = 13; y < 23; y += 2.4) P.line([[15, y], [30, y]], 0.15, 0.15, 'wd2'); P.poly([[13.5, 12], [22.5, 5], [31.5, 12]], 'wd2');
      P.rect(18, 15, 3, 3, 'l'); P.rect(24, 17, 3.4, 6, 'k');
      // cartel con la calavera
      P.rect(19.4, 6.8, 6.4, 3.8, 'k'); P.dot(22.6, 8.4, 1.3, 't'); P.put(22, 9.6, 't'); P.put(23, 9.6, 't');
      // muelle, barril de ron y bandera negra
      P.rect(0, 21, 16, 2, 'wd'); for (const x of [2, 7, 12]) P.rect(x, 23, 1.2, 5, 'wd2');
      P.ell(9, 18.4, 2.4, 2.8, 'rum'); P.line([[6.8, 17.4], [11.2, 17.4]], 0.15, 0.15, 'k'); P.line([[6.8, 19.6], [11.2, 19.6]], 0.15, 0.15, 'k');
      P.rect(3, 4, 0.8, 17, 'wd2'); P.poly([[3.8, 4.4], [10, 5], [9, 7.4], [10, 9.6], [3.8, 9.4]], 'k'); P.dot(6.6, 6.6, 1, 't');
      P.put(2.6, 21.6, 'gd');
    } },
    // Aguas negras y un barco sin nombre con velas rotas; calaveras flotando
    mar_calaveras: { p: { sky: '#3a3a52', w: '#1a2a3a', w2: '#2a3e52', wd: '#3a2a22', sl: '#8a8478', k: '#0e0a0e', t: '#e8e0c8', gr: '#7ad890' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.rect(0, 22, 32, 9, 'w'); P.line([[1, 26], [6, 25], [11, 26]], 0.3, 0.3, 'w2'); P.line([[20, 29], [25, 28], [30, 29]], 0.3, 0.3, 'w2');
      P.poly([[6, 17], [26, 17], [23, 23], [9, 23]], 'wd'); P.rect(23, 14.6, 4, 2.6, 'wd');
      P.rect(15.4, 3, 1.2, 14.4, 'wd'); P.rect(9.4, 7, 1, 10.4, 'wd');
      P.poly([[16.6, 4.5], [24, 7], [22, 10], [24, 14], [16.6, 14.5]], 'sl'); P.poly([[10.4, 8], [14.8, 9.4], [13.4, 12], [14.8, 15.4], [10.4, 15.4]], 'sl');
      P.dot(20, 9.6, 0.9, 'k');
      P.rect(16.6, 1.6, 4, 2.4, 'k'); P.dot(18.6, 2.8, 0.7, 't');
      P.dot(5, 27, 1.5, 't'); P.put(4.4, 26.6, 'k'); P.put(5.4, 26.6, 'k'); P.dot(27, 25, 1.3, 't'); P.put(26.4, 24.6, 'k'); P.put(27.4, 24.6, 'k');
      P.put(12, 19, 'gr'); P.put(18, 19, 'gr');
    } },
    // Bosque soñado: hojas que brillan y un ciervo de luz
    bosque_suenos: { p: { sky: '#3a3a7a', b: '#5a4aa8', b2: '#7a62c8', g: '#9af0d0', y: '#fff6b0', wd: '#4a3a6a', gr: '#3a6a6a', dr: '#e0fff4' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      for (const [x, y, r] of [[7, 9, 6.5], [25, 8, 6.5]]) { P.rect(x - 1, y + 4, 2, 14, 'wd'); P.ell(x, y, r, r * 0.8, 'b'); P.ell(x - 1, y - 1, r * 0.6, r * 0.45, 'b2'); }
      P.rect(0, 25, 32, 6, 'gr');
      // ciervo de luz
      P.ell(16, 19, 4, 2.4, 'dr'); P.rect(13, 20, 0.9, 5, 'dr'); P.rect(18.2, 20, 0.9, 5, 'dr'); P.rect(14.8, 20.5, 0.9, 4.5, 'dr');
      P.line([[19, 18], [20.6, 14]], 0.7, 0.6, 'dr'); P.ell(21.2, 13.6, 1.4, 1, 'dr');
      P.line([[20.6, 12.6], [19.6, 9.6], [18.4, 9]], 0.2, 0.2, 'g'); P.line([[19.8, 10.6], [21.2, 9.6]], 0.2, 0.2, 'g'); P.line([[21.6, 12.6], [23, 9.6], [24.4, 9.4]], 0.2, 0.2, 'g');
      for (const [x, y] of [[4, 20], [11, 5], [28, 19], [13, 13], [29, 12]]) P.dot(x, y, 0.8, 'y');
    } },
    // Círculo de piedras alrededor del roble antiguo
    santuario_roble: { p: { sky: '#b8d8a8', st: '#9a948a', st2: '#7a746a', gr: '#5a8a3a', gr2: '#4a7a2a', wd: '#6a4a2a', b: '#3a7a3a', b2: '#4a8a3a', g: '#c8f0a0', ac: '#a8702a' }, d: (P) => {
      P.ell(16, 14, 15, 13, 'sky'); P.ell(16, 26, 16, 5, 'gr');
      P.rect(14, 12, 4, 15, 'wd'); P.line([[14, 26], [11, 28]], 0.5, 0.3, 'wd'); P.line([[18, 26], [21, 28]], 0.5, 0.3, 'wd');
      P.ell(16, 8, 11, 6.5, 'b'); P.ell(10, 10, 5, 4, 'b2'); P.ell(22, 9.6, 5, 4, 'b2'); P.ell(16, 4, 6, 3.4, 'b2');
      for (const [x, h, k] of [[3, 7, 'st'], [8, 5, 'st2'], [24, 5, 'st2'], [29, 7, 'st']]) { P.rect(x - 1.6, 26 - h, 3.2, h, k); }
      P.rect(1, 18.4, 9, 1.4, 'st2'); P.rect(22, 18.4, 9, 1.4, 'st2');
      P.put(12, 12, 'ac'); P.put(20, 11, 'ac'); P.dot(16, 18, 1, 'g');
    } },
    // Dunas, sol que no perdona y un cráneo medio enterrado
    desierto: { p: { sky: '#ffe0a0', y: '#ffd040', y2: '#fff2a0', s: '#e8c070', s2: '#d0a650', s3: '#f2d488', t: '#f0ead8', k: '#5a4028' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.dot(23, 8, 4.6, 'y'); P.dot(23, 8, 2.6, 'y2');
      P.ell(6, 30, 18, 10, 's'); P.ell(28, 31, 14, 9, 's2'); P.ell(14, 31, 10, 4, 's3');
      P.line([[2, 22], [9, 20.5], [15, 22.5]], 0.25, 0.2, 's2');
      P.ell(22, 26.6, 3.2, 2.4, 't'); P.dot(21, 26.4, 0.8, 'k'); P.dot(23, 26.4, 0.8, 'k'); P.rect(20.4, 27.8, 3.2, 1.6, 's');
      P.line([[7, 12], [9, 10.8], [11, 12]], 0.3, 0.2, 'k');
    } },
    // Fortaleza en ruinas con antorchas encendidas
    ruinas_antorcha: { p: { sky: '#5a4a5a', s: '#a89878', s2: '#857560', k: '#2a201a', f: '#ff8a2a', y: '#ffe070', gr: '#5a6a3a' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.rect(0, 26, 32, 5, 'gr');
      P.rect(2, 10, 8, 17, 's'); P.poly([[2, 10], [4, 8], [5.6, 10], [7.2, 7.4], [10, 10]], 's');
      P.rect(22, 13, 8, 14, 's'); P.poly([[22, 13], [24.4, 11], [26, 13.6], [28, 10.6], [30, 13]], 's');
      P.rect(10, 18, 12, 9, 's2'); P.ell(16, 21, 3, 2.6, 'k'); P.rect(13, 21, 6, 6, 'k');
      P.rect(5, 15, 2, 3, 'k'); P.rect(25, 17, 2, 3, 'k');
      for (const x of [11.6, 20.4]) { P.rect(x - 0.4, 13, 0.8, 5, 'k'); P.ell(x, 11.6, 1.2, 2, 'f'); P.dot(x, 12, 0.6, 'y'); }
    } },
    // Olas oscuras que rompen contra el casco, sin tierra a la vista
    alta_mar: { p: { sky: '#6a8aa8', sky2: '#8aa8c4', w: '#1e4a7a', w2: '#2e6aa6', fo: '#e8f4fa', wd: '#7a4a2a', sl: '#f2ecda' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.ell(16, 8, 12, 5, 'sky2');
      P.poly([[0, 31], [0, 20], [5, 16], [10, 21], [16, 17], [22, 22], [27, 15], [32, 19], [32, 31]], 'w');
      P.poly([[0, 31], [0, 25], [6, 22], [12, 26], [19, 23], [26, 27], [32, 24], [32, 31]], 'w2');
      P.line([[3, 17], [5, 16], [7, 17.6]], 0.5, 0.4, 'fo'); P.line([[24, 16.6], [27, 15], [29, 16]], 0.5, 0.4, 'fo'); P.line([[9, 26], [12, 26], [14, 25]], 0.4, 0.3, 'fo');
      // barco escorado a lo lejos
      P.poly([[11, 15], [20, 13.4], [19, 16.4], [12, 17.4]], 'wd'); P.line([[15.4, 14.6], [14, 5]], 0.4, 0.3, 'wd'); P.poly([[14.2, 5.6], [19.6, 11.4], [15.2, 13]], 'sl');
    } },
    // Árboles que se inclinan a escuchar; un lobo aúlla bajo la luna
    bosque_susurros: { p: { sky: '#2a3a52', b: '#2a4a4a', b2: '#1e3a3c', wd: '#2a1e18', m: '#e0e6f0', wv: '#5a6a7a', wh: '#8a9aaa' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.dot(16, 7, 3.6, 'm');
      // árboles inclinados hacia el centro
      P.poly([[2, 31], [4, 12], [9, 4], [7, 14], [6, 31]], 'b'); P.ell(8, 6, 5, 3.4, 'b2');
      P.poly([[30, 31], [28, 12], [23, 4], [25, 14], [26, 31]], 'b'); P.ell(24, 6, 5, 3.4, 'b2');
      P.rect(0, 27, 32, 4, 'b2');
      // lobo aullando en la loma
      P.ell(16, 25, 4, 2, 'wv'); P.line([[13, 25], [12.6, 27.6]], 0.5, 0.5, 'wv'); P.line([[18.6, 25], [19, 27.6]], 0.5, 0.5, 'wv');
      P.line([[18.6, 24], [20, 20.4]], 0.9, 0.7, 'wv'); P.poly([[19.6, 19.4], [21.6, 18], [21, 20.6]], 'wv'); P.line([[12.2, 24.4], [10.6, 22.6]], 0.5, 0.3, 'wv');
      P.line([[22, 17], [23.6, 15.6]], 0.15, 0.15, 'wh'); P.line([[22.6, 18.4], [24.4, 17.6]], 0.15, 0.15, 'wh');
    } },
    // Columnas rotas cubiertas de musgo y un mosaico
    ruinas_perdidas: { p: { sky: '#a8c8a8', s: '#d8ccb0', s2: '#b0a488', ms: '#5a9a3a', ms2: '#3a7a2a', mo1: '#3a7ab0', mo2: '#c8603a', mo3: '#e8c050', gr: '#6a8a4a' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.rect(0, 24, 32, 7, 'gr');
      // mosaico en el suelo
      for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) P.rect(8 + i * 3.2, 25 + j * 2.6, 2.8, 2.2, ['mo1', 'mo2', 'mo3'][(i + j) % 3]);
      for (const [x, h, br] of [[5, 18, false], [15, 12, true], [26, 16, false]]) {
        P.rect(x - 2, 24 - h, 4, h, 's'); P.line([[x - 1, 24 - h], [x - 1, 24]], 0.2, 0.2, 's2'); P.line([[x + 1, 24 - h], [x + 1, 24]], 0.2, 0.2, 's2');
        if (br) P.poly([[x - 2, 24 - h], [x - 0.5, 24 - h - 2.4], [x + 1, 24 - h - 0.6], [x + 2, 24 - h - 1.6], [x + 2, 24 - h]], 's');
        else P.rect(x - 3, 24 - h - 1.6, 6, 1.6, 's2');
        P.ell(x - 1.4, 24 - h * 0.5, 1.4, 3, 'ms'); P.dot(x + 1, 22, 1, 'ms2');
      }
      P.rect(2, 4.4, 28, 1.8, 's2'); P.line([[3, 6.2], [3.6, 9]], 0.6, 0.3, 'ms');
    } },
    // Pasillo forrado de huesos con cráneos en los nichos
    catacumbas: { p: { s: '#6e665a', s2: '#524a40', k: '#120c08', t: '#ece4cc', t2: '#c8bca0', c: '#ffc860' }, d: (P) => {
      P.ell(16, 16, 15, 15, 's');
      P.ell(16, 18, 7, 8, 'k'); P.rect(9, 18, 14, 13, 'k');
      for (const [x, y] of [[4, 9], [4, 16], [4, 23], [28, 9], [28, 16], [28, 23], [10, 5], [22, 5], [16, 3.4]]) { P.ell(x, y, 2.6, 2.2, 's2'); P.dot(x, y, 1.5, 't'); P.put(x - 0.8, y - 0.4, 'k'); P.put(x + 0.4, y - 0.4, 'k'); }
      for (let y = 11; y < 31; y += 2.4) { P.line([[8.6, y], [9.4, y + 1]], 0.4, 0.4, 't2'); P.line([[23.4, y], [22.6, y + 1]], 0.4, 0.4, 't2'); }
      P.rect(15.4, 22, 1.2, 4, 't2'); P.ell(16, 21, 1.2, 1.6, 'c');
    } },
    // Pradera inmensa con costillas gigantes y la silueta de un cíclope
    pradera_ciclopes: { p: { sky: '#bcdcf0', g: '#8ab84a', g2: '#6a9a3a', t: '#ece4cc', t2: '#c8bca0', cy: '#8a7a6a', e: '#fff0a0', k: '#2a1e14' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.rect(0, 20, 32, 11, 'g'); P.ell(16, 20, 18, 3, 'g2');
      // cíclope a lo lejos
      P.rect(21, 8, 6, 9, 'cy'); P.dot(24, 6, 2.6, 'cy'); P.dot(24, 5.8, 1, 'e'); P.put(23.6, 5.4, 'k');
      P.rect(21, 16, 2.2, 5, 'cy'); P.rect(24.8, 16, 2.2, 5, 'cy'); P.line([[21, 9], [18.6, 15]], 0.8, 0.7, 'cy'); P.line([[27, 9], [29.4, 3]], 0.8, 0.7, 'cy');
      // costillas gigantes en el pasto
      for (const x of [3, 7, 11, 15]) P.line([[x, 29], [x - 1, 22], [x + 2, 17.5]], 0.6, 0.4, 't');
      P.line([[2, 29.4], [17, 29.4]], 0.6, 0.6, 't2');
    } },
    // La ciudad de la noche: torres góticas, luna roja y murciélagos
    velmora: { p: { sky: '#2a1a34', m: '#e04050', s: '#3a3446', s2: '#2a2434', w: '#ffc860', k: '#140f18', bt: '#0a0610' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.dot(23, 7, 4.2, 'm');
      P.rect(1, 20, 30, 11, 's2');
      for (const [x, w, top] of [[2, 6, 13], [9, 5, 9], [15, 6, 4], [22, 5, 10], [27, 4, 15]]) {
        P.rect(x, top + 3, w, 28 - top, 's'); P.poly([[x - 0.5, top + 3], [x + w / 2, top - 3], [x + w + 0.5, top + 3]], 's');
      }
      for (const [x, y] of [[4, 17], [10.6, 13], [17.4, 8], [17.4, 13], [23.6, 15], [4, 22], [11, 21], [18, 20], [24, 22]]) P.rect(x, y, 1.4, 2.2, 'w');
      for (const [x, y] of [[7, 5], [11, 3]]) { P.line([[x - 1.6, y - 0.6], [x, y + 0.4], [x + 1.6, y - 0.6]], 0.4, 0.3, 'bt'); }
    } },
    // Rosales rojos sobre tumbas de mármol
    jardin_carmesi: { p: { sky: '#3a1a2a', m: '#f0d8d8', mb: '#e8e2da', mb2: '#b8b0a8', r: '#d02a3a', r2: '#8a1a2a', gr: '#2a3a22', g: '#3a5a2a' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.dot(7, 7, 3, 'm');
      P.rect(0, 24, 32, 7, 'gr');
      P.rect(11, 12, 10, 13, 'mb'); P.ell(16, 12, 5, 4, 'mb'); P.rect(15, 9, 2, 6, 'mb2'); P.rect(13, 11, 6, 1.8, 'mb2');
      P.rect(2, 18, 6, 7, 'mb2'); P.rect(24, 17, 6, 8, 'mb2');
      // rosales que trepan
      P.line([[11, 25], [12, 20], [10.6, 16], [12.4, 12]], 0.4, 0.3, 'g'); P.line([[21, 25], [20, 19], [21.6, 15]], 0.4, 0.3, 'g'); P.line([[2, 25], [4, 20], [3, 17]], 0.4, 0.3, 'g'); P.line([[30, 25], [27, 21], [28.6, 17]], 0.4, 0.3, 'g');
      for (const [x, y] of [[12.4, 12], [10.6, 16], [12, 20.6], [21.6, 15], [20, 19.6], [3, 17], [4, 21], [28.6, 17], [27, 21.4], [16, 24]]) { P.dot(x, y, 1.3, 'r'); P.put(x - 0.4, y - 0.4, 'r2'); }
    } },
    // La montaña que respira humo y lava por los costados
    volcan: { p: { sky: '#8a5a4a', sm: '#6a6068', sm2: '#8a8088', r: '#4a3430', r2: '#5c4238', l: '#ff7a20', y: '#ffd040' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      P.ell(13, 6, 4, 3, 'sm'); P.ell(18, 3.4, 4.6, 2.8, 'sm2'); P.ell(23, 5, 3.4, 2.4, 'sm');
      P.poly([[0, 30], [12, 11], [20, 11], [32, 30]], 'r2'); P.poly([[0, 30], [12, 11], [14, 11], [8, 30]], 'r');
      P.ell(16, 11, 4.4, 1.6, 'l'); P.dot(16, 10.6, 1.4, 'y');
      P.line([[14, 12], [12, 18], [13, 23], [11, 30]], 0.9, 0.6, 'l'); P.line([[18.4, 12], [20, 17], [23, 24]], 0.7, 0.5, 'l');
      P.put(10, 14, 'y'); P.put(22, 10, 'y');
    } },
    // Abajo de todo: ríos de magma y cielo rojo
    infierno: { p: { sky: '#7a1a10', sky2: '#a83a1a', r: '#2a1410', r2: '#3e1e16', l: '#ff6a10', y: '#ffd040', w: '#fff0a0' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.ell(16, 8, 12, 5, 'sky2');
      P.poly([[0, 22], [4, 8], [8, 20]], 'r'); P.poly([[24, 20], [28, 6], [32, 22]], 'r');
      P.rect(0, 20, 32, 11, 'r2');
      P.poly([[12, 31], [14, 26], [12, 22], [16, 20], [20, 22], [18, 26], [21, 31]], 'l'); P.line([[16, 21], [15, 25], [17, 29]], 0.5, 0.4, 'y');
      P.poly([[0, 27], [6, 25], [11, 27], [11, 28.6], [0, 29]], 'l'); P.poly([[22, 26], [28, 25], [32, 27], [32, 29], [22, 28]], 'l');
      P.put(8, 14, 'y'); P.put(23, 12, 'y'); P.put(16, 16, 'w');
    } },
    // Cáscaras de huevo del tamaño de un hombre en un cráter
    nido_de_dragones: { p: { sky: '#c88a5a', r: '#6a4a3a', r2: '#4a3428', n: '#8a6a4a', e1: '#4a8a5a', e2: '#c84a2a', sh: '#e8dcc0', sp: '#ffe070', wg: '#3a2a22' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      P.line([[20, 6], [23, 4], [25, 5.4], [28, 3.6]], 0.5, 0.3, 'wg'); P.poly([[23, 4.6], [24.6, 2], [25, 5]], 'wg');
      P.ell(16, 26, 15, 6, 'r'); P.ell(16, 24, 12, 4, 'n');
      P.ell(10, 20, 3.4, 4.6, 'e1'); P.put(9, 18, 'sp'); P.put(11, 21, 'sp');
      P.ell(22, 19.4, 3.6, 5, 'e2'); P.put(21, 17, 'sp');
      // cáscara rota
      P.poly([[14, 23], [15, 18], [16.4, 20], [17.6, 17.6], [19, 23]], 'sh');
      P.poly([[0, 31], [2, 22], [6, 24], [5, 31]], 'r2'); P.poly([[32, 31], [30, 21], [26, 24], [27, 31]], 'r2');
    } },
    // Donde el océano se cierra como una boca: luz que baja y peces de linterna
    abismo_marino: { p: { w: '#1e4466', w2: '#123048', k: '#06101a', lt: '#6ab0d8', y: '#ffe070', t: '#8a4a9a', t2: '#b07ac0' }, d: (P) => {
      P.ell(16, 16, 15, 15, 'w'); P.ell(16, 21, 13, 10, 'w2'); P.ell(16, 25, 9, 6, 'k');
      P.poly([[13, 1], [19, 1], [21, 14], [11, 14]], 'lt');
      // pez linterna
      P.ell(22, 21, 3.4, 2.2, 'k'); P.line([[23.6, 19.2], [25, 16], [26.4, 16.6]], 0.2, 0.2, 'w'); P.dot(26.4, 16.6, 0.9, 'y'); P.put(20.6, 20.6, 'y');
      P.line([[4, 30], [5, 24], [3.6, 20], [5.6, 16]], 0.7, 0.4, 't'); P.line([[28, 30], [27, 25], [29, 22]], 0.6, 0.3, 't2');
      for (const [x, y] of [[8, 10], [9, 6], [24, 9]]) P.put(x, y, 'lt');
    } },
    // ---------- Tierras del medio y guaridas ----------
    // Cumbres blancas, viento y un yeti
    picos_helados: { p: { sky: '#c8e0f4', m: '#a8b8cc', m2: '#8a9ab0', sn: '#ffffff', ic: '#a8e0ff', ye: '#8a9aac', k: '#3a4a5a', fl: '#ffffff' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      P.poly([[0, 30], [9, 5], [18, 30]], 'm'); P.poly([[9, 5], [5, 14], [8, 12], [10, 14.4], [12.4, 12]], 'sn');
      P.poly([[13, 30], [23, 8], [32, 30]], 'm2'); P.poly([[23, 8], [19.6, 15], [22, 13.4], [24.4, 15.4], [26.6, 13]], 'sn');
      P.rect(0, 25, 32, 6, 'sn'); P.poly([[3, 25], [4, 20], [5.4, 25]], 'ic'); P.poly([[27, 25], [28.4, 19], [29.6, 25]], 'ic');
      P.ell(16, 21, 3.4, 4, 'ye'); P.dot(16, 16.4, 2.2, 'ye'); P.put(15.2, 16, 'k'); P.put(16.6, 16, 'k'); P.line([[12.6, 19], [11.4, 23]], 0.8, 0.7, 'ye'); P.line([[19.4, 19], [20.6, 23]], 0.8, 0.7, 'ye'); P.rect(14, 24.6, 1.6, 2, 'ye'); P.rect(16.6, 24.6, 1.6, 2, 'ye');
      for (const [x, y] of [[5, 4], [27, 5], [3, 15], [29, 14], [12, 3]]) P.put(x, y, 'fl');
    } },
    // Fortaleza que perdió su guerra: torre partida y un caballero espectral de guardia
    fortaleza_caida: { p: { sky: '#6a7484', s: '#8a8478', s2: '#6a6458', k: '#1e1a18', gh: '#9ae0d0', gh2: '#5ab0a0', gr: '#4a5a3a', bn: '#6a2a2a' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.rect(0, 26, 32, 5, 'gr');
      P.poly([[1, 27], [1, 8], [3, 6], [5, 9], [7, 5], [9, 9], [9, 27]], 's'); P.rect(4, 13, 2, 3, 'k');
      P.poly([[9, 27], [9, 16], [14, 18], [17, 14], [20, 17], [24, 13], [24, 27]], 's2');
      P.poly([[24, 27], [24, 10], [27, 12], [29, 8], [31, 11], [31, 27]], 's'); P.rect(26.6, 15, 2, 3, 'k');
      P.line([[4.6, 6], [4.6, 1]], 0.25, 0.25, 'k'); P.poly([[4.8, 1.2], [8, 2], [6, 3], [8, 4], [4.8, 4]], 'bn');
      // caballero fantasma
      P.ell(16, 21, 3, 4.6, 'gh'); P.ell(16, 15.6, 2, 2.2, 'gh'); P.rect(14.8, 15.4, 2.4, 0.6, 'k'); P.poly([[13, 25], [16, 23], [19, 25], [17.4, 27], [14.6, 27]], 'gh2');
      P.line([[19.6, 26], [21, 14]], 0.3, 0.3, 'gh2'); P.line([[19.6, 18], [22.4, 18.4]], 0.3, 0.3, 'gh2');
    } },
    // Caverna llena de cosas robadas y un trono de chatarra con corona
    trono_goblin: { p: { r: '#6a5a48', r2: '#4a3e30', k: '#1a120c', mt: '#8a929c', mt2: '#5a6068', gd: '#f0c030', gd2: '#c8901a', gb: '#6aa040', e: '#ffe040', rd: '#c03a2a' }, d: (P) => {
      P.ell(16, 16, 15.5, 15, 'r'); P.ell(16, 18, 12, 11, 'k');
      // pilas de botín
      P.ell(6, 28, 6, 3, 'gd2'); for (const [x, y] of [[4, 26.6], [6.6, 26], [8, 27.6], [5, 28.4]]) P.dot(x, y, 0.9, 'gd');
      P.ell(26, 28, 6, 3, 'gd2'); for (const [x, y] of [[24, 26.6], [27, 26], [28, 27.6]]) P.dot(x, y, 0.9, 'gd');
      // trono de chatarra
      P.rect(10, 12, 12, 16, 'mt2'); P.poly([[9, 12], [11, 6], [13, 10], [16, 4], [19, 10], [21, 6], [23, 12]], 'mt'); P.rect(9, 20, 14, 3, 'mt');
      P.line([[11, 14], [13, 18]], 0.3, 0.3, 'mt'); P.line([[21, 14], [19.4, 18]], 0.3, 0.3, 'mt');
      // goblin coronado
      P.ell(16, 18, 3, 3.4, 'gb'); P.poly([[12.6, 16], [11, 14.4], [13.6, 16.6]], 'gb'); P.poly([[19.4, 16], [21, 14.4], [18.4, 16.6]], 'gb');
      P.put(15, 17.6, 'e'); P.put(16.6, 17.6, 'e'); P.poly([[13.6, 15], [14, 12.6], [15, 14], [16, 12], [17, 14], [18, 12.6], [18.4, 15]], 'gd'); P.put(15.6, 13.8, 'rd');
      P.rect(13.6, 21, 4.8, 3.4, 'rd');
    } },
    // Telarañas gruesas tapando la entrada y la reina colgando
    nido_reina_arana: { p: { r: '#5a5048', r2: '#3e3630', k: '#0e0a0c', wb: '#e8e8f0', sp: '#2a1a2a', sp2: '#6a2a5a', e: '#ff4060' }, d: (P) => {
      P.ell(16, 16, 15.5, 15, 'r'); P.ell(16, 18, 11.5, 11, 'k');
      // telaraña
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; P.line([[16, 16], [16 + Math.cos(a) * 12, 16 + Math.sin(a) * 12]], 0.18, 0.18, 'wb'); }
      for (const rr of [3.5, 7, 10.5]) { const pts = []; for (let i = 0; i <= 16; i++) { const a = i * Math.PI / 8; const k = rr * (i % 2 ? 0.88 : 1); pts.push([16 + Math.cos(a) * k, 16 + Math.sin(a) * k]); } P.line(pts, 0.16, 0.16, 'wb'); }
      // la reina
      P.line([[16, 2], [16, 9]], 0.15, 0.15, 'wb');
      P.ell(16, 16, 3.6, 4.4, 'sp'); P.dot(16, 11, 2.2, 'sp'); P.line([[15, 15], [16, 19]], 0.5, 0.5, 'sp2');
      for (const s of [-1, 1]) for (const [dy, sx, ey] of [[-1, 6, -4], [0.5, 7, 0], [2, 6.4, 4], [3.4, 4.6, 7]]) P.line([[16 + s * 2.6, 15 + dy], [16 + s * (2.6 + sx * 0.5), 13 + dy + ey * 0.2], [16 + s * (2.6 + sx), 15 + dy + ey]], 0.4, 0.25, 'sp');
      P.put(15, 10.4, 'e'); P.put(16.6, 10.4, 'e'); P.put(15.8, 11.4, 'e');
    } },
    // Claro donde los árboles se inclinan hacia el árbol más viejo, que tiene cara
    corazon_bosque: { p: { sky: '#7ab07a', b: '#2e6a32', b2: '#3e7a3a', wd: '#5a3a22', wd2: '#3a2414', g: '#a8f0a0', gr: '#4a7a2a', e: '#d8ff80' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      P.poly([[0, 31], [2, 10], [10, 3], [6, 12], [5, 31]], 'wd2'); P.ell(8, 5, 5, 3, 'b'); P.poly([[32, 31], [30, 10], [22, 3], [26, 12], [27, 31]], 'wd2'); P.ell(24, 5, 5, 3, 'b');
      P.rect(0, 27, 32, 4, 'gr');
      // árbol viejo con cara
      P.poly([[10, 28], [12, 12], [20, 12], [22, 28]], 'wd'); P.line([[10, 28], [7, 30]], 0.7, 0.4, 'wd'); P.line([[22, 28], [25, 30]], 0.7, 0.4, 'wd');
      P.ell(16, 9, 9, 6, 'b2'); P.ell(12, 7, 4, 3, 'b'); P.ell(21, 7.4, 4, 3, 'b');
      P.ell(13.6, 17, 1.2, 1, 'wd2'); P.ell(18.4, 17, 1.2, 1, 'wd2'); P.put(13.4, 16.6, 'e'); P.put(18.2, 16.6, 'e');
      P.line([[13.4, 22], [16, 23], [18.6, 22]], 0.35, 0.35, 'wd2'); P.line([[16, 18], [15.6, 20]], 0.25, 0.25, 'wd2');
      for (const [x, y] of [[4, 20], [28, 18], [9, 24], [24, 23]]) P.put(x, y, 'g');
    } },
    // Templo de madera roja entre la niebla, con fuego azul
    santuario_nueve_colas: { p: { sky: '#3a3a5a', fg: '#8a8aa8', rd: '#c03028', rd2: '#8a1e1a', k: '#1a1418', rf: '#2a2a34', bf: '#5ab0ff', bf2: '#c8ecff', st: '#8a8478' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      // torii adelante
      P.rect(3, 12, 2, 17, 'rd'); P.rect(27, 12, 2, 17, 'rd'); P.poly([[0, 9], [32, 9], [30.6, 11.4], [1.4, 11.4]], 'rd'); P.rect(1.6, 13.4, 28.8, 1.4, 'rd2'); P.rect(0, 8.4, 32, 0.8, 'k');
      // templo atrás
      P.rect(10, 17, 12, 10, 'rd2'); P.poly([[7, 18], [16, 13], [25, 18]], 'rf'); P.poly([[9, 15.4], [16, 12], [23, 15.4], [22, 16], [10, 16]], 'rf');
      P.rect(14.2, 21, 3.6, 6, 'k');
      P.rect(0, 27, 32, 4, 'st');
      // fuego azul (fuegos fatuos)
      for (const [x, y] of [[8, 22], [24, 21], [16, 5]]) { P.ell(x, y, 1.4, 2.2, 'bf'); P.dot(x, y + 0.6, 0.7, 'bf2'); }
      P.ell(8, 28, 8, 1.4, 'fg'); P.ell(24, 29, 8, 1.2, 'fg');
    } },
    // El fondo desaparece: una sombra larga da vueltas abajo
    fosa_leviatan: { p: { w: '#2a5a8a', w2: '#1a3a60', k: '#040a12', lv: '#1e4a5a', lv2: '#3a7a8a', e: '#ffe040', fo: '#c8e4f4' }, d: (P) => {
      P.ell(16, 16, 15, 15, 'w'); P.ell(16, 18, 12, 11, 'w2'); P.ell(16, 19, 8.5, 8, 'k');
      // el leviatán dando vueltas
      const pts = []; for (let i = 0; i <= 28; i++) { const a = 0.4 + i * 0.2; const rr = 10.4 - i * 0.06; pts.push([16 + Math.cos(a) * rr, 18 + Math.sin(a) * rr * 0.8]); }
      P.line(pts, 1.8, 0.6, 'lv'); P.line(pts.slice(0, 22), 0.5, 0.3, 'lv2');
      P.ell(pts[0][0] + 0.6, pts[0][1] - 0.4, 2.6, 1.8, 'lv'); P.put(pts[0][0] + 1.2, pts[0][1] - 1, 'e');
      for (const [x, y] of [[6, 5], [26, 6], [16, 2.6]]) P.ell(x, y, 2, 0.6, 'fo');
    } },
    // Torre negra sin sombra, con escaleras que flotan alrededor
    torre_archimago: { p: { sky: '#3a2a5a', sky2: '#5a3a8a', s: '#2a2438', s2: '#1a1626', p1: '#a070ff', p2: '#e0c8ff', st: '#6a6a8a', y: '#ffe070' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.ell(16, 6, 9, 4, 'sky2');
      P.poly([[11, 30], [12.6, 8], [19.4, 8], [21, 30]], 's'); P.poly([[17.6, 8], [19.4, 8], [21, 30], [19, 30]], 's2');
      P.poly([[11, 9], [16, 0.5], [21, 9]], 's2'); P.dot(16, 1.4, 1, 'p2');
      P.rect(14.8, 11, 2.4, 3, 'p1'); P.rect(14.8, 18, 2.4, 3, 'p1'); P.rect(15, 25, 2, 5, 'p1');
      // escalones flotando
      for (const [x, y] of [[5, 25], [7, 21], [4, 17], [24, 22], [26, 18], [25, 13], [6, 12]]) { P.rect(x, y, 4, 1.4, 'st'); P.put(x + 1, y + 1.6, 'p1'); }
      for (const [x, y] of [[3, 6], [28, 8], [27, 27]]) P.put(x, y, 'y');
    } },
    // Cripta sellada con el altar y el hueco de la cajita
    cripta_lich: { p: { s: '#5a5868', s2: '#3e3c4a', k: '#0e0c14', t: '#ece4cc', gr: '#7affc0', gr2: '#2a8a6a', c: '#a080ff' }, d: (P) => {
      P.ell(16, 16, 15.5, 15, 's2');
      P.rect(3, 6, 4, 24, 's'); P.rect(25, 6, 4, 24, 's'); P.rect(2, 4, 28, 3, 's');
      P.ell(16, 13, 8, 7, 'k'); P.rect(8, 13, 16, 17, 'k');
      // altar con el hueco
      P.rect(9, 22, 14, 5, 's'); P.rect(10.4, 20.6, 11.2, 1.6, 's'); P.rect(14.4, 20.2, 3.2, 2.2, 'k'); P.dot(16, 21.2, 0.8, 'gr');
      // calavera con corona flotando sobre el altar
      P.dot(16, 13, 2.8, 't'); P.rect(14.6, 15, 2.8, 1.6, 't'); P.put(15, 12.6, 'gr'); P.put(16.6, 12.6, 'gr');
      P.poly([[13.2, 11], [13.6, 8.6], [14.8, 10], [16, 8], [17.2, 10], [18.4, 8.6], [18.8, 11]], 'c');
      P.ell(16, 13, 5.4, 5.4, 'gr2'); P.dot(16, 13, 2.8, 't'); P.rect(14.6, 15, 2.8, 1.6, 't'); P.put(15, 12.6, 'gr'); P.put(16.6, 12.6, 'gr');
      P.poly([[13.2, 11], [13.6, 8.6], [14.8, 10], [16, 8], [17.2, 10], [18.4, 8.6], [18.8, 11]], 'c');
      for (const x of [5, 27]) { P.ell(x, 4, 1, 1.6, 'gr'); }
    } },
    // Castillo sobre la colina, ventanas tapiadas y siempre de noche
    castillo_velmora: { p: { sky: '#1e1428', m: '#c83040', s: '#2e283a', s2: '#221c2c', hl: '#3a2a30', wd: '#5a3a22', bt: '#0a0610' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.dot(8, 7, 3.6, 'm');
      P.ell(16, 31, 18, 7, 'hl');
      P.rect(7, 14, 18, 12, 's'); for (let x = 7; x < 25; x += 3) P.rect(x, 12.6, 1.8, 1.6, 's');
      for (const [x, w, top] of [[4, 5, 6], [23, 5, 8], [13.5, 5, 2]]) { P.rect(x, top + 3, w, 24 - top, 's2'); P.poly([[x - 0.6, top + 3], [x + w / 2, top - 3], [x + w + 0.6, top + 3]], 's2'); }
      // ventanas tapiadas con tablas
      for (const [x, y] of [[5.4, 13], [24.4, 15], [15, 8], [10, 18], [20, 18]]) { P.rect(x, y, 2, 3, 'bt'); P.line([[x - 0.3, y + 0.6], [x + 2.3, y + 2.2]], 0.2, 0.2, 'wd'); }
      P.ell(16, 23, 2.4, 2.2, 'bt'); P.rect(13.6, 23, 4.8, 3, 'bt');
      P.line([[24, 6], [25.6, 7], [27, 5.6]], 0.3, 0.2, 'bt');
    } },
    // Círculo grabado en la roca con velas negras que no se apagan
    circulo_infernal: { p: { r: '#3a2420', r2: '#2a1814', l: '#ff5020', l2: '#ffb030', cd: '#1a1418', fl: '#ffd050', k: '#0a0606' }, d: (P) => {
      P.ell(16, 16, 15.5, 15, 'r'); P.ell(16, 20, 13, 7, 'r2');
      const ring = (rx, ry) => { const pts = []; for (let i = 0; i <= 36; i++) { const a = i * Math.PI / 18; pts.push([16 + Math.cos(a) * rx, 20 + Math.sin(a) * ry]); } return pts; };
      P.line(ring(11, 5.6), 0.35, 0.35, 'l'); P.line(ring(7.6, 3.8), 0.25, 0.25, 'l');
      const st = []; for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * 4 * Math.PI / 5; st.push([16 + Math.cos(a) * 7.4, 20 + Math.sin(a) * 3.7]); } P.line(st, 0.25, 0.25, 'l2');
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.3; const x = 16 + Math.cos(a) * 12.4; const y = 20 + Math.sin(a) * 6.4; P.rect(x - 0.8, y - 4, 1.6, 4, 'cd'); P.ell(x, y - 5, 0.7, 1.2, 'fl'); }
      P.dot(16, 20, 1.6, 'k');
    } },
    // Lago verde y caliente con tres cabezas asomando
    lago_hidra: { p: { sky: '#6a8a5a', w: '#3a8a4a', w2: '#5ab060', st: '#c8e8b0', hd: '#2a6a4a', hd2: '#4a9a6a', e: '#ffe040', k: '#0a1a0a', mud: '#4a3a22' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.rect(0, 20, 32, 11, 'mud'); P.ell(16, 25, 15, 6, 'w'); P.ell(12, 26, 6, 2, 'w2');
      for (const [x0, top, lean] of [[9, 9, -3], [16, 5, 0], [23, 9, 3]]) {
        P.line([[x0, 26], [x0 + lean * 0.3, 18], [x0 + lean, top + 2]], 1.6, 1.1, 'hd'); P.line([[x0 - 0.8, 25], [x0 + lean * 0.3 - 0.8, 18]], 0.4, 0.3, 'hd2');
        P.ell(x0 + lean + (lean >= 0 ? 0.8 : -0.8), top, 2.8, 1.8, 'hd'); P.put(x0 + lean + (lean >= 0 ? 1 : -1.6), top - 0.8, 'e'); P.line([[x0 + lean + (lean >= 0 ? 2 : -2), top + 0.8], [x0 + lean + (lean >= 0 ? 3.2 : -3.2), top + 0.6]], 0.2, 0.2, 'k');
      }
      for (const [x, y] of [[4, 8], [28, 6], [20, 2]]) P.ell(x, y, 1.6, 2.4, 'st');
    } },
    // Grieta que baja al fuego de la tierra, con una sombra de cuernos
    grieta_balrog: { p: { r: '#3a2820', r2: '#2a1a14', l: '#ff6010', y: '#ffd040', w: '#fff0a0', k: '#0a0404', sm: '#5a4a48' }, d: (P) => {
      P.ell(16, 16, 15.5, 15, 'r');
      P.poly([[12, 31], [10, 22], [13, 16], [11, 9], [16, 3], [21, 9], [19, 16], [22, 22], [20, 31]], 'l');
      P.poly([[14, 31], [13, 23], [15, 17], [14, 10], [16, 6], [18, 10], [17, 17], [19, 23], [18, 31]], 'y'); P.line([[16, 8], [16, 30]], 0.4, 0.3, 'w');
      // sombra con cuernos y alas
      P.ell(16, 14, 3.6, 4, 'k'); P.poly([[13, 11], [11, 6], [14, 9.6]], 'k'); P.poly([[19, 11], [21, 6], [18, 9.6]], 'k');
      P.poly([[13, 15], [5, 9], [7, 16], [4, 19], [12.6, 18]], 'k'); P.poly([[19, 15], [27, 9], [25, 16], [28, 19], [19.4, 18]], 'k');
      P.put(15, 13, 'l'); P.put(16.8, 13, 'l');
      P.poly([[0, 31], [3, 20], [8, 24], [10, 31]], 'r2'); P.poly([[32, 31], [29, 20], [24, 24], [22, 31]], 'r2');
    } },
    // El pico más alto, donde las estrellas se pueden tocar
    cima_dragon: { p: { sky: '#141a40', sky2: '#2a2a6a', m: '#4a4a6a', m2: '#34344e', sn: '#c8d0f0', st: '#ffffff', y: '#ffe070', dr: '#e0c050' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.ell(16, 10, 12, 6, 'sky2');
      for (const [x, y] of [[4, 8], [8, 4], [25, 4], [28, 10], [20, 2], [12, 9]]) P.put(x, y, 'st');
      P.dot(24, 8, 1, 'y');
      P.poly([[2, 31], [16, 9], [30, 31]], 'm'); P.poly([[16, 9], [24, 22], [30, 31], [20, 31]], 'm2'); P.poly([[16, 9], [13.6, 13.4], [16, 12.4], [18, 14]], 'sn');
      // dragón dorado enroscado en la punta
      P.line([[11, 14], [13, 11], [16, 10], [19, 11], [21, 14]], 0.8, 0.5, 'dr'); P.ell(10.6, 14.6, 1.6, 1.1, 'dr'); P.poly([[17, 10], [20, 5], [21, 10.6]], 'dr');
    } },
    // Caverna de roca fundida con grietas de lava
    trono_alamuerte: { p: { r: '#1e1614', r2: '#2e2220', l: '#ff5a10', y: '#ffc030', k: '#080404', s: '#3a2c28' }, d: (P) => {
      P.ell(16, 16, 15.5, 15, 'r2'); P.ell(16, 18, 12, 11, 'r');
      for (const ln of [[[3, 8], [7, 12], [5, 18], [9, 24]], [[29, 6], [25, 12], [27, 17], [23, 23]], [[10, 3], [13, 7]], [[20, 28], [24, 31]]]) P.line(ln, 0.6, 0.3, 'l');
      // trono de piedra negra
      P.rect(11, 12, 10, 14, 's'); P.poly([[10, 12], [12, 6], [14, 10], [16, 4], [18, 10], [20, 6], [22, 12]], 's'); P.rect(10, 20, 12, 3, 's');
      P.rect(13, 13, 6, 7, 'k'); P.put(14.6, 15, 'y'); P.put(16.8, 15, 'y');
      P.ell(16, 28, 9, 2, 'l'); P.ell(16, 28, 5, 1, 'y');
    } },
    // Remolino que no para nunca y brazos en el ojo del agua
    remolino_kraken: { p: { w: '#2a5a8a', w2: '#3a7ab0', fo: '#d8ecf8', k: '#0a1424', t: '#a83a5a', t2: '#d86a8a' }, d: (P) => {
      P.ell(16, 16, 15, 15, 'w');
      for (let j = 0; j < 3; j++) { const sp = []; for (let i = 0; i <= 30; i++) { const a = j * 2.1 + i * 0.32; const rr = 13 - i * 0.38; sp.push([16 + Math.cos(a) * rr, 16 + Math.sin(a) * rr]); } P.line(sp, 0.6, 0.3, j === 0 ? 'fo' : 'w2'); }
      P.dot(16, 16, 3.4, 'k');
      for (const [a, l] of [[0.3, 8], [1.9, 7], [3.4, 8], [4.8, 7]]) { const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push([16 + Math.cos(a + t * 0.9) * (2 + l * t), 16 + Math.sin(a + t * 0.9) * (2 + l * t) - Math.sin(t * Math.PI) * 2]); } P.line(pts, 1.1, 0.35, 't'); P.put(pts[5][0], pts[5][1], 't2'); }
    } },
    // Piedra negra con dibujos que duelen de mirar, en el fondo del mar
    altar_cthulhu: { p: { w: '#1a3a4a', w2: '#0e2430', s: '#1e1e28', s2: '#2e2e3e', g: '#6affb0', t: '#3a7a5a', t2: '#5aa07a', e: '#e0ff60' }, d: (P) => {
      P.ell(16, 16, 15, 15, 'w'); P.ell(16, 26, 15, 5, 'w2');
      // monolito
      P.poly([[9, 29], [10.6, 6], [16, 2], [21.4, 6], [23, 29]], 's'); P.poly([[16, 2], [21.4, 6], [23, 29], [18, 29]], 's2');
      // cara de pulpo tallada
      P.ell(16, 11, 3.6, 3.4, 't'); P.put(14.6, 10.6, 'e'); P.put(16.8, 10.6, 'e');
      for (const x of [13.6, 15.2, 16.8, 18.4]) P.line([[x, 13.6], [x + (x < 16 ? -0.6 : 0.6), 17], [x, 19]], 0.4, 0.25, 't2');
      // glifos
      for (const [x, y] of [[12, 21], [14.6, 23], [18, 21.4], [19.6, 24.4], [13, 25.6], [16.6, 26]]) P.put(x, y, 'g');
      P.line([[3, 30], [4, 24], [2.6, 20]], 0.6, 0.3, 't'); P.line([[29, 30], [28, 25], [30, 21]], 0.6, 0.3, 't');
    } },
    // La montaña que tiene ojos: el titán sentado hace mil años
    monte_titan: { p: { sky: '#b0c4d8', m: '#8a8070', m2: '#6e6458', m3: '#5a5248', sn: '#f4f4f8', e: '#ffd040', k: '#2a2018', ms: '#6a8a4a' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      P.poly([[0, 31], [6, 10], [16, 3], [26, 10], [32, 31]], 'm'); P.poly([[16, 3], [26, 10], [32, 31], [22, 31]], 'm2');
      P.poly([[16, 3], [12, 6], [14, 6.6], [16, 5.4], [18, 6.6], [20, 6]], 'sn');
      // cara de roca
      P.poly([[10.6, 13], [14.4, 12], [14.4, 14]], 'm3'); P.poly([[21.4, 13], [17.6, 12], [17.6, 14]], 'm3');
      P.ell(12.6, 14.6, 1.4, 0.9, 'k'); P.ell(19.4, 14.6, 1.4, 0.9, 'k'); P.put(12.4, 14.2, 'e'); P.put(19.2, 14.2, 'e');
      P.line([[16, 14], [15.4, 18], [16.6, 18.4]], 0.4, 0.3, 'm3'); P.line([[12.6, 22], [16, 23], [19.4, 22]], 0.5, 0.4, 'k');
      // manos de piedra apoyadas
      P.ell(4, 28, 4, 2.6, 'm3'); P.ell(28, 28, 4, 2.6, 'm3'); P.ell(10, 30, 6, 1.4, 'ms'); P.ell(23, 30, 5, 1.2, 'ms');
    } },
    // Hondonada entre arena y roca con un caparazón enorme
    cubil_tarrasca: { p: { sky: '#e8b878', s: '#e2bc66', r: '#7a5a48', sh: '#6a5a3a', sh2: '#8a7a4a', sp: '#d8d0b8', k: '#2a1e14', e: '#ff8020' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      P.poly([[0, 31], [0, 18], [6, 14], [10, 20], [10, 31]], 'r'); P.ell(22, 31, 16, 8, 's');
      // caparazón con púas
      P.ell(17, 22, 11, 7, 'sh'); P.ell(17, 20.6, 8.6, 5, 'sh2');
      for (const [x, y] of [[10, 18], [13, 15], [17, 14], [21, 15], [24, 18]]) P.poly([[x - 1.3, y + 1.4], [x, y - 2.6], [x + 1.3, y + 1.4]], 'sp');
      P.line([[11, 22], [23, 22]], 0.2, 0.2, 'sh'); P.line([[17, 16], [17, 28]], 0.2, 0.2, 'sh');
      P.ell(6.6, 25, 3, 2.2, 'sh'); P.put(5.4, 24.4, 'e'); P.line([[4.4, 26.4], [7, 26.4]], 0.15, 0.15, 'k');
    } },
    // Paso entre montañas donde la niebla no se levanta nunca
    paso_bruma: { p: { sky: '#b0b8c4', m: '#6a7080', m2: '#525868', fg: '#e0e4ea', fg2: '#c8ced8', rd: '#9a907c', k: '#3a3430' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      P.poly([[0, 31], [0, 6], [6, 3], [11, 14], [12, 31]], 'm'); P.poly([[32, 31], [32, 6], [26, 2], [21, 14], [20, 31]], 'm2');
      P.poly([[12, 31], [20, 31], [17, 14], [15, 14]], 'rd');
      P.ell(16, 16, 14, 3, 'fg'); P.ell(10, 22, 10, 2.4, 'fg2'); P.ell(23, 26, 9, 2.4, 'fg'); P.ell(16, 10, 8, 2, 'fg2');
      // viajero con farol
      P.rect(15.4, 19, 1.4, 3.6, 'k'); P.dot(16.1, 18.2, 0.8, 'k'); P.put(17.2, 20, 'fg');
    } },
    // Árboles convertidos en piedra y ojos que miran fijo
    bosque_petreo: { p: { sky: '#a8a098', st: '#8a8680', st2: '#6a6660', st3: '#a8a49e', gr: '#7a766e', e: '#ffd040', k: '#1a1814' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.rect(0, 26, 32, 5, 'gr');
      for (const [x, h, w] of [[6, 22, 3], [16, 25, 4], [26, 20, 3]]) {
        P.rect(x - w / 2, 27 - h, w, h, 'st'); P.line([[x - w / 2 + 0.6, 27 - h], [x - w / 2 + 0.6, 27]], 0.2, 0.2, 'st3');
        P.line([[x, 27 - h * 0.7], [x - 5, 27 - h * 0.9], [x - 6, 27 - h]], 0.6, 0.3, 'st2'); P.line([[x, 27 - h * 0.55], [x + 5, 27 - h * 0.78], [x + 6.4, 27 - h * 0.92]], 0.6, 0.3, 'st2');
        P.line([[x - 2, 27 - h * 0.3], [x + 1, 27 - h * 0.4]], 0.2, 0.2, 'st2');
      }
      P.ell(11, 18, 1.6, 1.1, 'k'); P.put(10.6, 17.6, 'e'); P.put(11.6, 17.6, 'e');
      P.ell(22, 12, 1.6, 1.1, 'k'); P.put(21.6, 11.6, 'e'); P.put(22.6, 11.6, 'e');
    } },
    // Hielo hasta donde da la vista y algo enorme a lo lejos
    tundra_eterna: { p: { sky: '#d0e4f4', sky2: '#a8c8e8', ic: '#e8f4fc', ic2: '#b8d8f0', ic3: '#8ab8e0', mm: '#6a7a8a', k: '#2a3440', au: '#8af0c0' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.ell(16, 6, 12, 3, 'sky2');
      P.line([[3, 7], [9, 5], [16, 7], [23, 4.6], [29, 6.4]], 0.6, 0.4, 'au');
      P.rect(0, 18, 32, 13, 'ic'); P.ell(8, 18.6, 10, 1.6, 'ic2'); P.line([[3, 24], [12, 22.6], [18, 25], [28, 23]], 0.2, 0.2, 'ic3'); P.line([[6, 28], [14, 27], [24, 29]], 0.2, 0.2, 'ic3');
      // mamut gigante lejos
      P.ell(23, 14, 5, 3.6, 'mm'); P.dot(18.6, 13, 2.4, 'mm'); P.line([[17.4, 14], [16.4, 17], [17.4, 18]], 0.7, 0.4, 'mm'); P.line([[18, 15], [16, 16.4]], 0.25, 0.2, 'ic');
      for (const x of [19.6, 21.6, 25, 27]) P.rect(x, 16, 1.4, 2.6, 'mm');
      P.poly([[2, 18.4], [4, 13], [6, 18.4]], 'ic2'); P.poly([[9, 18.4], [10.4, 15], [12, 18.4]], 'ic3');
    } },
    // Pantano de antes de los hombres: helechos gigantes y barro que respira
    cienaga_primordial: { p: { sky: '#8a9a5a', mud: '#5a4a2a', mud2: '#7a6a3a', w: '#4a6a3a', fe: '#3a7a2a', fe2: '#5a9a3a', bb: '#a8b870', k: '#2a2a14' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      for (const [x, s] of [[5, 1], [26, 0.9]]) { P.line([[x, 30], [x, 8]], 0.7, 0.5, 'fe'); for (let i = 0; i < 6; i++) { const y = 9 + i * 3.4; P.line([[x, y], [x - 5 * s, y + 2.6]], 0.5, 0.2, i % 2 ? 'fe' : 'fe2'); P.line([[x, y], [x + 5 * s, y + 2.6]], 0.5, 0.2, i % 2 ? 'fe2' : 'fe'); } }
      P.rect(0, 22, 32, 9, 'mud'); P.ell(16, 25, 11, 4, 'w');
      for (const [x, y, r] of [[13, 24, 1.6], [18, 25.4, 1.2], [21, 23.6, 0.9], [10, 26.4, 0.8]]) { P.dot(x, y, r, 'bb'); P.put(x - r * 0.4, y - r * 0.5, 'mud2'); }
      P.line([[12, 28], [20, 28.6]], 0.2, 0.2, 'mud2');
    } },
    // Una ciudad que cayó del cielo: columnas flotando sobre el suelo
    ruinas_celestes: { p: { sky: '#a8d0f4', sky2: '#d8ecfc', s: '#f2ecdc', s2: '#c8c0a8', gd: '#e8c050', cl: '#ffffff', sh: '#7a9ab8', gr: '#8ab060' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.ell(16, 10, 12, 6, 'sky2');
      P.ell(6, 6, 4, 1.6, 'cl'); P.ell(25, 4, 5, 1.8, 'cl');
      P.rect(0, 27, 32, 4, 'gr');
      for (const [x, y, h] of [[6, 10, 13], [16, 6, 15], [26, 11, 12]]) {
        P.rect(x - 2, y, 4, h, 's'); P.rect(x - 3, y - 1.6, 6, 1.6, 's2'); P.rect(x - 3, y + h, 6, 1.4, 's2'); P.line([[x - 0.8, y], [x - 0.8, y + h]], 0.2, 0.2, 's2');
        P.ell(x, 28.4, 3, 0.8, 'sh'); P.put(x, y + h + 2.4, 'gd');
      }
      P.rect(3, 4, 14, 1.4, 's2'); P.poly([[17, 4], [19, 3], [18, 5.4]], 's2');
    } },
    // La arena se volvió vidrio: cristales que brillan al mediodía
    desierto_cristal: { p: { sky: '#e8f0f8', y: '#fff8c0', s: '#c8e0f0', s2: '#a8c8e4', c: '#7ad0f0', c2: '#c8f4ff', c3: '#4a9ad0', w: '#ffffff' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.dot(16, 7, 3.6, 'y');
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; P.line([[16 + Math.cos(a) * 4.6, 7 + Math.sin(a) * 4.6], [16 + Math.cos(a) * 6.4, 7 + Math.sin(a) * 6.4]], 0.3, 0.2, 'y'); }
      P.ell(8, 31, 16, 9, 's'); P.ell(26, 31, 12, 8, 's2');
      for (const [x, h, w] of [[6, 10, 3.2], [10, 6, 2.4], [22, 12, 3.6], [27, 7, 2.6], [16, 5, 2]]) { P.poly([[x - w / 2, 28], [x - w / 2, 28 - h * 0.7], [x, 28 - h], [x + w / 2, 28 - h * 0.7], [x + w / 2, 28]], 'c'); P.poly([[x, 28 - h], [x + w / 2, 28 - h * 0.7], [x + w / 2, 28], [x, 28]], 'c3'); P.line([[x - w / 4, 27], [x - w / 4, 28 - h * 0.6]], 0.2, 0.2, 'c2'); }
      P.put(22, 17, 'w'); P.put(6, 19, 'w');
    } },
    // Grieta donde la luz se pierde; sombras con ojos
    abismo_sombras: { p: { s: '#3a3a4a', s2: '#24242e', k: '#050408', sh: '#141018', e: '#b07aff', e2: '#ffffff' }, d: (P) => {
      P.ell(16, 16, 15.5, 15, 's');
      P.poly([[10, 0], [22, 0], [20, 8], [24, 16], [19, 24], [21, 32], [11, 32], [13, 24], [8, 16], [12, 8]], 'k');
      P.poly([[0, 31], [2, 14], [7, 18], [9, 31]], 's2'); P.poly([[32, 31], [30, 12], [25, 18], [23, 31]], 's2');
      // sombras con ojos subiendo
      for (const [x, y] of [[14, 12], [18, 18], [14.6, 25]]) { P.ell(x, y, 2.6, 3.6, 'sh'); P.put(x - 1, y - 1, 'e'); P.put(x + 0.6, y - 1, 'e'); }
      P.put(16, 4, 'e2');
    } },
    // La montaña más alta: arriba se ve todo y algo mira desde el cielo
    cumbre_mundo: { p: { sky: '#3a5a9a', sky2: '#7a9ad0', m: '#8a8ca0', m2: '#6a6c80', sn: '#ffffff', cl: '#e8f0fa', fl: '#e04040', e: '#ffe070' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.ell(16, 20, 14, 8, 'sky2');
      P.poly([[2, 31], [16, 2], [30, 31]], 'm'); P.poly([[16, 2], [30, 31], [21, 31]], 'm2');
      P.poly([[16, 2], [11.4, 11], [14, 9.6], [16, 12], [18.6, 9.4], [20.6, 11]], 'sn');
      P.ell(6, 22, 6, 2, 'cl'); P.ell(26, 20, 6, 2, 'cl'); P.ell(16, 27, 9, 2, 'cl');
      P.line([[16, 2], [16, -1]], 0.25, 0.25, 'm2'); P.poly([[16.2, -1], [19.4, 0], [16.2, 1.2]], 'fl');
      P.ell(6, 6, 2.2, 1.2, 'sky2'); P.dot(6, 6, 0.8, 'e'); P.ell(26, 7, 2, 1, 'sky2'); P.dot(26, 7, 0.7, 'e');
    } },
    // Acá el mapa termina: el suelo se corta y abajo no hay nada
    fin_mundo: { p: { sky: '#1a1a2a', st: '#ffffff', g: '#7a8a5a', r: '#6a5a48', r2: '#4a3e30', k: '#000000', mp: '#e8d8b0', mp2: '#a89060' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      for (const [x, y] of [[5, 6], [12, 3], [25, 5], [28, 12], [22, 26], [26, 22], [20, 18]]) P.put(x, y, 'st');
      // borde del mundo
      P.poly([[0, 14], [16, 14], [17, 17], [15, 20], [17, 23], [14, 27], [15, 31], [0, 31]], 'r'); P.rect(0, 12.4, 16, 2, 'g');
      P.line([[16, 14], [17, 17], [15, 20], [17, 23], [14, 27]], 0.3, 0.3, 'r2');
      for (const [x, y] of [[19, 22], [22, 27], [21, 15.6]]) P.rect(x, y, 1.6, 1.4, 'r2');
      // el borde del mapa, enrollado
      P.rect(4, 6, 8, 5, 'mp'); P.ell(12, 8.5, 0.9, 2.6, 'mp2'); P.line([[5, 8], [10, 8]], 0.15, 0.15, 'mp2'); P.line([[5, 9.4], [9, 9.4]], 0.15, 0.15, 'mp2');
    } },
    // ---------- Tierras altas, cielo, espacio e infierno ----------
    // Nido de piedra en la punta del árbol petrificado, con el ave de fuego
    nido_fenix: { p: { sky: '#ffb070', sky2: '#ffd8a0', st: '#8a8680', st2: '#6a6660', n: '#7a5a3a', f: '#ff6a10', f2: '#ffc030', w: '#fff0a0' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.ell(16, 20, 12, 8, 'sky2');
      P.rect(14, 18, 4, 13, 'st'); P.line([[14, 22], [8, 18]], 0.7, 0.4, 'st2'); P.line([[18, 21], [24, 17]], 0.7, 0.4, 'st2');
      P.ell(16, 17.4, 8, 2.6, 'n'); P.line([[9, 17], [23, 17.6]], 0.2, 0.2, 'st2');
      // fénix con alas abiertas
      P.poly([[16, 15], [5, 4], [9, 11], [4, 12], [12, 15]], 'f'); P.poly([[16, 15], [27, 4], [23, 11], [28, 12], [20, 15]], 'f');
      P.ell(16, 12.6, 2.4, 3.4, 'f2'); P.dot(16, 8.6, 1.6, 'f2'); P.poly([[16, 6], [15, 3.4], [16.6, 4.6], [17.6, 2.6], [17, 6.4]], 'f'); P.put(16.4, 8.4, 'w');
      P.poly([[14.6, 15], [16, 20], [17.4, 15]], 'f');
    } },
    // Palacio de hielo azul con el trono escarchado
    trono_escarcha: { p: { sky: '#a8d0f0', ic: '#c8ecff', ic2: '#8ac8f0', ic3: '#5aa0d8', w: '#ffffff', k: '#2a4a6a', e: '#80ffff' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      for (const [x, h, w] of [[4, 18, 3], [9, 24, 3.4], [16, 28, 4], [23, 24, 3.4], [28, 18, 3]]) { P.poly([[x - w / 2, 30], [x - w / 2, 30 - h + 3], [x, 30 - h], [x + w / 2, 30 - h + 3], [x + w / 2, 30]], 'ic2'); P.line([[x - w / 4, 30], [x - w / 4, 30 - h + 4]], 0.25, 0.25, 'w'); }
      P.rect(10, 15, 12, 16, 'ic'); P.poly([[10, 15], [12, 10], [14, 13], [16, 8], [18, 13], [20, 10], [22, 15]], 'ic'); P.rect(9, 24, 14, 3, 'ic3');
      P.ell(16, 19.6, 2.6, 3, 'k'); P.put(15, 19, 'e'); P.put(16.6, 19, 'e'); P.poly([[13.6, 17.4], [14, 15.4], [15, 16.8], [16, 15], [17, 16.8], [18, 15.4], [18.4, 17.4]], 'w');
    } },
    // Un horno del tamaño de una montaña, con algo moviéndose adentro
    forja_primordial: { p: { sky: '#5a3a30', m: '#4a3a34', m2: '#3a2c28', st: '#6a5a50', k: '#120806', l: '#ff7010', y: '#ffd040', an: '#8a929c', an2: '#5a6068' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      P.poly([[1, 31], [8, 6], [24, 6], [31, 31]], 'm'); P.poly([[24, 6], [31, 31], [25, 31], [20, 6]], 'm2');
      P.rect(6, 4, 20, 3, 'st'); P.rect(12, 1, 3, 4, 'st'); P.rect(18, 2, 3, 3, 'st');
      P.ell(16, 18, 7, 6, 'st'); P.ell(16, 18.6, 5.4, 4.8, 'k'); P.rect(10.6, 18.6, 10.8, 6, 'k');
      P.ell(16, 21, 3.6, 2.6, 'l'); P.put(14.6, 19.4, 'y'); P.put(17, 19.4, 'y');
      P.rect(4, 26, 8, 2.2, 'an'); P.rect(6.4, 28, 3.2, 3, 'an2'); P.poly([[2.6, 26], [4, 26], [4, 27.4]], 'an');
      P.line([[22, 30], [27, 25]], 0.5, 0.4, 'an2'); P.rect(25.6, 23, 3.6, 2.4, 'an');
    } },
    // Palacio que solo se ve con los ojos cerrados: siluetas que se desvanecen
    palacio_sombras: { p: { sky: '#1a1428', p1: '#3a2a5a', p2: '#5a4a8a', p3: '#2a2040', e: '#c0a0ff', cr: '#e0d0ff', k: '#08060c' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      for (const [x, w, top, k] of [[2, 6, 12, 'p3'], [24, 6, 12, 'p3'], [8, 5, 7, 'p1'], [19, 5, 7, 'p1'], [12.5, 7, 2, 'p2']]) { P.rect(x, top + 3, w, 28 - top, k); P.poly([[x - 0.5, top + 3], [x + w / 2, top - 2], [x + w + 0.5, top + 3]], k); }
      P.ell(16, 24, 2.8, 3, 'k'); P.rect(13.2, 24, 5.6, 6, 'k');
      // ojos cerrados (el palacio que se ve así) y corona
      P.line([[12, 15], [14, 16.4], [16, 15]], 0.3, 0.3, 'e'); P.line([[16, 15], [18, 16.4], [20, 15]], 0.3, 0.3, 'e');
      P.poly([[13.6, 11], [14, 8.6], [15, 10], [16, 8], [17, 10], [18, 8.6], [18.4, 11]], 'cr');
      for (const [x, y] of [[4, 20], [27, 18], [10, 22], [22, 21]]) P.put(x, y, 'e');
    } },
    // Plataforma de piedra sobre la nada con cuatro huecos para los sellos
    trono_vacio: { p: { k: '#06040c', k2: '#120c22', st: '#6a6478', st2: '#4a4458', g: '#a070ff', g2: '#ff70c0', g3: '#70e0ff', g4: '#ffe070', w: '#ffffff' }, d: (P) => {
      P.ell(16, 16, 15.5, 15, 'k'); P.ell(16, 10, 12, 7, 'k2');
      for (const [x, y] of [[5, 6], [26, 5], [3, 17], [29, 20], [8, 28], [24, 28]]) P.put(x, y, 'w');
      P.ell(16, 19, 12, 5, 'st'); P.poly([[4, 19], [28, 19], [24, 26], [8, 26]], 'st2'); P.ell(16, 18, 12, 4.6, 'st');
      P.poly([[13, 13], [13, 5], [16, 3], [19, 5], [19, 13]], 'st2'); P.rect(12, 13, 8, 3, 'st2');
      for (const [x, y, k] of [[9, 18, 'g'], [23, 18, 'g2'], [12.6, 21, 'g3'], [19.4, 21, 'g4']]) { P.ell(x, y, 1.6, 0.9, 'k'); P.put(x, y - 0.4, k); }
    } },
    // Escalera de nubes que sube a un portón de luz
    puertas_cielo: { p: { sky: '#8ac8f0', sky2: '#c8e8fc', c: '#ffffff', c2: '#dfe8f4', gd: '#f0c840', gd2: '#c89a20', lt: '#fff8d0' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.ell(16, 9, 11, 6, 'sky2');
      // portón dorado
      P.rect(10, 4, 2.4, 14, 'gd'); P.rect(19.6, 4, 2.4, 14, 'gd'); P.ell(16, 5, 6, 3, 'gd'); P.ell(16, 5.6, 3.6, 2, 'sky2');
      P.rect(12.4, 6, 7.2, 12, 'lt'); for (const x of [13.6, 16, 18.4]) P.line([[x, 6], [x, 18]], 0.2, 0.2, 'gd2');
      // escalera de nubes
      for (const [y, w] of [[19, 10], [22, 14], [25, 18], [28, 22]]) { P.ell(16, y, w / 2, 1.6, 'c'); P.ell(16 - w / 3, y + 0.6, w / 4, 1.2, 'c2'); }
      P.dot(6, 9, 1.8, 'c'); P.dot(8, 8.4, 1.4, 'c'); P.dot(26, 11, 1.8, 'c');
    } },
    // Salones sin techo con columnas de luz sólida
    salones_luz: { p: { sky: '#f8f0c8', sky2: '#fffbe8', lt: '#ffe890', lt2: '#fff8d0', fl: '#e8dcb0', fl2: '#d0c090', w: '#ffffff', gd: '#e0b030' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.ell(16, 12, 11, 8, 'sky2');
      P.poly([[0, 31], [4, 24], [28, 24], [32, 31]], 'fl'); for (const x of [8, 16, 24]) P.line([[x, 24], [x + (x - 16) * 0.3, 31]], 0.2, 0.2, 'fl2');
      for (const x of [5, 11, 21, 27]) { P.rect(x - 1.6, 3, 3.2, 21, 'lt'); P.line([[x - 0.6, 3], [x - 0.6, 24]], 0.3, 0.3, 'lt2'); P.ell(x, 24, 2.4, 0.8, 'gd'); }
      P.dot(16, 13, 3, 'w'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; P.line([[16 + Math.cos(a) * 4, 13 + Math.sin(a) * 4], [16 + Math.cos(a) * 6, 13 + Math.sin(a) * 6]], 0.3, 0.2, 'gd'); }
    } },
    // El cielo más alto: rueda de fuego llena de ojos
    empireo: { p: { sky: '#fff0c0', sky2: '#ffffff', f: '#ff9a20', f2: '#ffd040', e: '#ffffff', ir: '#3a6ad8', k: '#1a1a30', wg: '#f4f0e0' }, d: (P) => {
      P.ell(16, 16, 15, 15, 'sky'); P.ell(16, 16, 10, 10, 'sky2');
      const ring = (rx, ry, rot) => { const pts = []; for (let i = 0; i <= 32; i++) { const a = i * Math.PI / 16; const x = Math.cos(a) * rx; const y = Math.sin(a) * ry; pts.push([16 + x * Math.cos(rot) - y * Math.sin(rot), 16 + x * Math.sin(rot) + y * Math.cos(rot)]); } return pts; };
      P.line(ring(11, 11, 0), 0.9, 0.9, 'f'); P.line(ring(11, 4.4, 0.7), 0.7, 0.7, 'f2');
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; const x = 16 + Math.cos(a) * 11; const y = 16 + Math.sin(a) * 11; P.ell(x, y, 1.6, 1.1, 'e'); P.put(x - 0.4, y - 0.4, 'ir'); }
      P.poly([[16, 16], [4, 8], [8, 14]], 'wg'); P.poly([[16, 16], [28, 8], [24, 14]], 'wg');
      P.dot(16, 16, 2.4, 'e'); P.dot(16, 16, 1.2, 'ir'); P.put(15.8, 15.8, 'k');
    } },
    // Sendero de polvo de estrellas que sube hasta el negro
    camino_estrellas: { p: { k: '#0e0a24', k2: '#1e1650', st: '#ffffff', y: '#ffe070', p1: '#b07ad8', dust: '#e0d0ff', dust2: '#9a8ad8', m: '#7a7a8e' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'k'); P.ell(16, 22, 13, 8, 'k2');
      for (const [x, y] of [[5, 6], [24, 4], [28, 13], [4, 15], [10, 3], [20, 9]]) P.put(x, y, 'st');
      P.dot(25, 8, 1.2, 'y');
      P.poly([[4, 31], [14, 31], [17.4, 10], [16, 3]], 'dust2'); P.poly([[7, 31], [11.6, 31], [16.6, 9], [16, 4]], 'dust');
      for (const [x, y] of [[9, 26], [12, 20], [14, 15], [15.4, 10]]) P.put(x, y, 'y');
      P.poly([[18, 31], [24, 22], [32, 31]], 'm'); P.poly([[0, 31], [0, 24], [4, 28]], 'm');
    } },
    // Una luna partida en pedazos que flotan
    luna_rota: { p: { k: '#0e0a24', st: '#ffffff', m: '#d8d4c8', m2: '#b0aca0', m3: '#8a867a', g: '#80ffa0' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'k');
      for (const [x, y] of [[4, 5], [27, 6], [5, 24], [28, 25], [14, 2]]) P.put(x, y, 'st');
      P.poly([[6, 10], [12, 5], [16, 9], [14, 16], [8, 17]], 'm'); P.ell(10, 10, 1.4, 1.2, 'm3');
      P.poly([[18, 8], [25, 9], [27, 16], [20, 17], [17, 12]], 'm2'); P.ell(23, 13, 1.6, 1.2, 'm3');
      P.poly([[9, 20], [16, 19], [18, 26], [12, 28], [8, 25]], 'm'); P.ell(13, 24, 1.6, 1.2, 'm3');
      P.poly([[21, 21], [25, 20], [26, 24], [22, 25]], 'm2');
      P.put(16.6, 17.6, 'g'); P.put(19.4, 18.4, 'g');
    } },
    // Nave más grande que una ciudad, con luces que parpadean
    nave_nodriza: { p: { k: '#0e0a24', st: '#ffffff', s: '#7a8494', s2: '#5a6474', s3: '#9aa4b4', l: '#80ffa0', r: '#ff5050', bm: '#a0ffc0' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'k');
      for (const [x, y] of [[4, 5], [27, 4], [26, 26], [5, 26]]) P.put(x, y, 'st');
      P.ell(16, 13, 14, 5, 's'); P.ell(16, 14.4, 14, 3.4, 's2'); P.ell(16, 10, 6, 3.6, 's3');
      for (let i = 0; i < 7; i++) P.put(5 + i * 3.6, 14.6, i % 2 ? 'l' : 'r');
      P.poly([[12, 17], [20, 17], [24, 30], [8, 30]], 'bm');
      P.ell(16, 29, 4, 1, 'l');
    } },
    // Río negro que no refleja nada y el barquero con su farol
    rio_estigia: { p: { sky: '#2a1a1a', r: '#3a2424', r2: '#2a1818', w: '#0a0808', w2: '#1a1414', wd: '#4a3a2a', cl: '#3a3448', l: '#ffc860', fg: '#5a4a4a' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      P.poly([[0, 31], [0, 12], [8, 16], [6, 31]], 'r'); P.poly([[32, 31], [32, 10], [25, 15], [26, 31]], 'r2');
      P.poly([[5, 31], [8, 18], [24, 18], [27, 31]], 'w'); P.line([[10, 24], [16, 24]], 0.15, 0.15, 'w2'); P.line([[14, 28], [22, 28]], 0.15, 0.15, 'w2');
      // barquero
      P.poly([[10, 22], [22, 22], [20, 24.4], [12, 24.4]], 'wd');
      P.poly([[14, 22], [15, 15], [17, 13.6], [18.4, 15.4], [18, 22]], 'cl'); P.dot(16.6, 13.6, 1.4, 'cl');
      P.line([[20, 12], [22, 26]], 0.25, 0.25, 'wd'); P.line([[13, 16], [11, 15]], 0.3, 0.3, 'cl'); P.line([[11, 15], [11, 17]], 0.15, 0.15, 'wd'); P.rect(10.2, 17, 1.6, 1.8, 'l');
      P.ell(10, 19, 4, 0.9, 'fg'); P.ell(24, 20, 4, 0.9, 'fg');
    } },
    // Siete círculos de piedra, uno dentro del otro
    circulo_pecados: { p: { r: '#4a2020', l: '#ff5020', s: '#7a5a50', s2: '#5a3e36', s3: '#3e2822', k: '#140806', y: '#ffc040' }, d: (P) => {
      P.ell(16, 16, 15.5, 15, 'r');
      const ks = ['s', 's2', 's', 's2', 's', 's3', 'k'];
      for (let i = 0; i < 7; i++) { const rx = 14 - i * 2; const ry = 9.4 - i * 1.34; P.ell(16, 19 - i * 0.4, rx, ry, ks[i]); }
      for (let i = 0; i < 6; i++) { const rx = 14 - i * 2; P.put(16 + rx - 0.8, 19 - i * 0.4, 'l'); P.put(16 - rx + 0.4, 19 - i * 0.4, 'l'); }
      P.dot(16, 16.4, 1, 'y');
      P.ell(16, 4, 10, 2, 'l');
    } },
    // Ciudad de murallas al rojo vivo con torres que echan humo
    ciudad_dite: { p: { sky: '#6a1a10', sm: '#3a2a28', s: '#5a1e14', s2: '#3e140e', l: '#ff6a10', y: '#ffc040', k: '#1a0604' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      for (const [x, y] of [[8, 5], [16, 3], [24, 5]]) { P.ell(x, y, 2.6, 1.6, 'sm'); }
      for (const [x, w, top] of [[3, 5, 9], [13.5, 5, 5], [24, 5, 8]]) { P.rect(x, top, w, 22 - top, 's2'); for (let i = 0; i < 2; i++) P.rect(x + i * 3, top - 1.6, 1.8, 1.6, 's2'); P.rect(x + 1.6, top + 3, 1.6, 2, 'y'); }
      P.rect(1, 16, 30, 8, 's'); for (let x = 1; x < 31; x += 3) P.rect(x, 14.4, 1.8, 1.6, 's');
      P.line([[1, 16.4], [31, 16.4]], 0.3, 0.3, 'l'); P.ell(16, 20.6, 2.4, 2.2, 'k'); P.rect(13.6, 20.6, 4.8, 3.4, 'k');
      P.rect(0, 24, 32, 7, 'k'); for (const [x, y] of [[3, 26], [9, 28], [15, 26.4], [21, 28.6], [27, 26]]) P.ell(x, y, 1.6, 0.8, 'l');
    } },
    // Cuna de oro flotando en el centro de un sol
    cuna_sol: { p: { s1: '#ff9a20', s2: '#ffd040', s3: '#fff4b0', w: '#ffffff', gd: '#e0a020', gd2: '#b07a10', bb: '#ffd8b0' }, d: (P) => {
      P.ell(16, 16, 15, 15, 's1'); P.ell(16, 16, 11.5, 11.5, 's2'); P.ell(16, 16, 8, 8, 's3');
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; P.line([[16 + Math.cos(a) * 12.4, 16 + Math.sin(a) * 12.4], [16 + Math.cos(a) * 14.6, 16 + Math.sin(a) * 14.6]], 0.5, 0.3, 'w'); }
      // cuna
      P.poly([[9, 17], [23, 17], [21, 22], [11, 22]], 'gd'); P.line([[9, 17], [23, 17]], 0.4, 0.4, 'gd2'); P.line([[10, 23.4], [16, 25.4], [22, 23.4]], 0.4, 0.4, 'gd2');
      P.dot(14, 15.6, 2, 'bb'); P.put(13.4, 15.2, 'gd2'); P.ell(18, 16.4, 3, 1.4, 'w');
    } },
    // Tanque de luz verde con un cerebro flotando
    nucleo_colmena: { p: { k: '#0e1418', mt: '#5a6474', mt2: '#3a424e', g: '#40ff80', g2: '#a0ffc0', br: '#f0a0b0', br2: '#c07080', bb: '#e0fff0' }, d: (P) => {
      P.ell(16, 16, 15.5, 15, 'k');
      P.rect(8, 6, 16, 20, 'g'); P.rect(9.6, 6, 2, 20, 'g2');
      P.rect(6.6, 3, 18.8, 3.6, 'mt'); P.rect(6.6, 26, 18.8, 4, 'mt'); P.rect(6.6, 26, 18.8, 1, 'mt2');
      for (const x of [3, 29]) { P.line([[x, 30], [x, 8], [7, 6]], 0.5, 0.5, 'mt2'); }
      P.ell(16, 15, 5.4, 4.4, 'br'); P.line([[16, 11], [16, 19]], 0.25, 0.25, 'br2'); P.line([[12, 13.6], [14.4, 15], [12.4, 17]], 0.2, 0.2, 'br2'); P.line([[20, 13.6], [17.6, 15], [19.6, 17]], 0.2, 0.2, 'br2');
      P.line([[16, 19.4], [16, 24]], 0.3, 0.2, 'br2');
      for (const [x, y] of [[11, 22], [20, 9], [21, 21]]) P.put(x, y, 'bb');
    } },
    // Trono de huesos y fuego en el fondo del infierno
    trono_satanas: { p: { r: '#4a0a08', f: '#ff4010', f2: '#ffb020', t: '#e8dcc0', t2: '#b0a080', k: '#100404', e: '#ff3030' }, d: (P) => {
      P.ell(16, 16, 15.5, 15, 'r');
      for (const [x, h] of [[3, 12], [7, 16], [25, 16], [29, 12]]) P.poly([[x - 2.6, 31], [x, 31 - h], [x + 2.6, 31]], 'f');
      P.rect(9, 10, 14, 17, 't2'); P.rect(8, 20, 16, 3, 't');
      for (const [x, y] of [[9.6, 9], [16, 7], [22.4, 9]]) { P.dot(x, y, 2, 't'); P.put(x - 0.8, y - 0.4, 'k'); P.put(x + 0.4, y - 0.4, 'k'); }
      P.poly([[8, 6], [6, 1.4], [9.6, 5]], 't'); P.poly([[24, 6], [26, 1.4], [22.4, 5]], 't');
      P.rect(12, 12, 8, 8, 'k'); P.put(14, 14.6, 'e'); P.put(17.4, 14.6, 'e');
      P.ell(16, 28, 10, 2.4, 'f2');
    } },
    // Bosque verde esmeralda y un dragón dormido en el centro
    sueno_esmeralda: { p: { sky: '#2a6a5a', g: '#3ac890', g2: '#7af0c0', g3: '#1a8a6a', dr: '#4ad8a0', dr2: '#2a9a7a', y: '#fff6b0', fg: '#c0ffe8' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      for (const [x, y] of [[6, 8], [26, 8]]) { P.rect(x - 0.8, y + 3, 1.6, 12, 'g3'); P.ell(x, y, 5, 4, 'g'); P.ell(x - 1, y - 1, 3, 2, 'g2'); }
      P.ell(16, 26, 15, 5, 'g3');
      // dragón dormido enroscado
      P.ell(16, 22.4, 7, 3.6, 'dr'); P.line([[22, 23], [26, 25], [24, 27.4], [19, 27]], 0.9, 0.4, 'dr2');
      P.ell(10, 21.4, 2.6, 1.8, 'dr'); P.line([[8.6, 21], [10.6, 21]], 0.2, 0.2, 'dr2');
      P.poly([[14, 19.4], [17, 13], [20, 19.4]], 'dr2'); P.poly([[17, 19.4], [21, 15], [22.6, 20]], 'dr2');
      for (const [x, y] of [[5, 18], [27, 17], [12, 5], [20, 4]]) P.put(x, y, 'y');
      P.ell(16, 30, 12, 1.2, 'fg');
    } },
    // Pico pelado con rayos que no paran y una sombra con alas
    cumbre_tormenta: { p: { sky: '#3a3a52', cl: '#5a5a74', cl2: '#4a4a62', m: '#6a6a7a', m2: '#52525e', y: '#fff080', k: '#14141c' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      P.ell(8, 5, 7, 3, 'cl'); P.ell(22, 4, 8, 3.4, 'cl2'); P.ell(16, 7, 7, 2.4, 'cl');
      P.line([[8, 7], [6, 11], [8.6, 11], [5.6, 16.6]], 0.5, 0.3, 'y'); P.line([[25, 6.6], [27, 10], [24.6, 10.4], [26.6, 14]], 0.5, 0.3, 'y');
      P.poly([[4, 31], [16, 13], [28, 31]], 'm'); P.poly([[16, 13], [28, 31], [21, 31]], 'm2');
      // sombra alada en la punta
      P.poly([[16, 13], [10, 8.6], [13, 12.6], [9, 13.4], [15, 14.6]], 'k'); P.poly([[16, 13], [22, 8.6], [19, 12.6], [23, 13.4], [17, 14.6]], 'k'); P.dot(16, 11.6, 1.2, 'k');
    } },
    // Donde el mundo despierto se gasta: árboles de luz verde y niebla tibia
    linde_sueno: { p: { sky: '#3a5a6a', fg: '#a8d8c8', fg2: '#c8f0e0', tr: '#5ad8a0', tr2: '#a0ffd0', wd: '#2a4a4a', gr: '#2a5a4a', y: '#ffffff' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.rect(0, 25, 32, 6, 'gr');
      // la mitad izquierda dormida, la derecha soñada
      for (const [x, h] of [[5, 16], [10, 12]]) { P.rect(x - 0.8, 25 - h, 1.6, h, 'wd'); P.line([[x, 25 - h * 0.6], [x - 3, 25 - h * 0.8]], 0.3, 0.2, 'wd'); P.line([[x, 25 - h * 0.7], [x + 3, 25 - h * 0.95]], 0.3, 0.2, 'wd'); }
      for (const [x, h] of [[21, 16], [27, 13]]) { P.rect(x - 0.8, 25 - h + 3, 1.6, h - 3, 'tr'); P.ell(x, 25 - h + 2, 4, 3.4, 'tr'); P.ell(x - 1, 25 - h + 1, 2, 1.6, 'tr2'); }
      P.ell(16, 22, 14, 2.4, 'fg'); P.ell(10, 25, 10, 1.6, 'fg2'); P.ell(22, 18, 6, 1.4, 'fg2');
      for (const [x, y] of [[18, 6], [24, 4], [29, 9], [15, 12]]) P.put(x, y, 'y');
    } },
    // Arriba del nido viven los dragones viejos: rocas negras y quemadas
    picos_dragon: { p: { sky: '#7a4a3a', m: '#2a2220', m2: '#3a302c', sc: '#5a4a44', l: '#ff7020', sm: '#5a4a4a', dr: '#1a1414', y: '#ffc040' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      P.ell(9, 6, 3, 1.6, 'sm'); P.ell(22, 4, 3.4, 1.6, 'sm');
      P.poly([[0, 31], [7, 9], [14, 31]], 'm2'); P.poly([[9, 31], [19, 4], [29, 31]], 'm'); P.poly([[22, 31], [28, 14], [32, 31]], 'm2');
      P.line([[19, 4], [17, 14], [19, 22]], 0.4, 0.3, 'sc'); P.line([[12, 22], [14, 26]], 0.3, 0.3, 'l'); P.line([[23, 18], [25, 23]], 0.3, 0.3, 'l');
      // dragón viejo encaramado
      P.ell(19, 5, 2.6, 1.6, 'dr'); P.poly([[18, 5], [12, 1], [15, 5.6]], 'dr'); P.poly([[20, 5], [27, 1], [23, 5.6]], 'dr'); P.line([[21, 5], [23.4, 6.6]], 0.5, 0.3, 'dr'); P.put(23.2, 6.2, 'y');
    } },
    // ---------- El Pasado, el Futuro y la Isla ----------
    // Tajo en el aire en lo alto de una torre, que huele a selva
    grieta_pasado: { p: { sky: '#4a3a6a', s: '#8a8478', s2: '#6a6458', p1: '#6ad040', p2: '#c0ff90', k: '#1a3a10', fe: '#3a8a2a', w: '#ffffff' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      P.rect(9, 20, 14, 11, 's'); for (let x = 9; x < 23; x += 3) P.rect(x, 18.4, 1.8, 1.8, 's'); P.rect(20, 20, 3, 11, 's2');
      P.poly([[16, 1.5], [12, 7], [14, 9], [11, 13], [15, 16], [16, 18], [17, 16], [21, 13], [18, 9], [20, 7]], 'p1');
      P.poly([[16, 4], [14, 8], [15.4, 10], [13.4, 13], [16, 15.4], [18.6, 13], [16.6, 10], [18, 8]], 'k');
      P.line([[15, 12], [13, 9.6]], 0.4, 0.2, 'fe'); P.line([[16.6, 12.6], [18.4, 10.4]], 0.4, 0.2, 'fe'); P.line([[16, 13], [16, 8]], 0.3, 0.2, 'fe');
      for (const [x, y] of [[9, 4], [23, 5], [7, 12], [25, 13]]) P.put(x, y, 'p2');
    } },
    // Tajo en el aire que zumba, con luces rojas del otro lado
    grieta_futuro: { p: { sky: '#2a2a3a', s: '#6a6a7a', s2: '#4a4a5a', p1: '#ff4040', p2: '#ffb0b0', k: '#0a0a14', c: '#40e0ff', w: '#ffffff' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      P.poly([[0, 31], [5, 22], [13, 26], [20, 21], [27, 25], [32, 22], [32, 31]], 's2');
      P.poly([[16, 2], [11, 8], [13, 11], [10, 15], [14, 19], [16, 24], [18, 19], [22, 15], [19, 11], [21, 8]], 'c');
      P.poly([[16, 4.6], [13.4, 8.6], [14.6, 11], [12.8, 14.6], [16, 20], [19.2, 14.6], [17.4, 11], [18.6, 8.6]], 'k');
      for (const [x, y] of [[14.6, 9.6], [17, 12], [15, 15.6], [17.4, 17]]) P.put(x, y, 'p1');
      P.line([[16, 8], [16, 18]], 0.15, 0.15, 'p2');
      for (const [x, y] of [[7, 6], [26, 8], [5, 15], [28, 16]]) P.put(x, y, 'c');
    } },
    // Chozas de hueso y hojas gigantes con una piedra de ámbar
    campamento_ambar: { p: { sky: '#f0c870', g: '#5a9a3a', g2: '#3a7a2a', t: '#ece4cc', lf: '#4a8a2a', lf2: '#6ab040', am: '#ffa020', am2: '#ffe080', f: '#ff7020', wd: '#7a5a3a' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.rect(0, 24, 32, 7, 'g2');
      // choza de costillas y hojas
      for (const x of [4, 7, 10, 13]) P.line([[x, 25], [x + (8.6 - x) * 0.5, 12]], 0.5, 0.4, 't');
      P.poly([[2, 25], [8.6, 10], [15, 25]], 'lf'); P.line([[8.6, 10], [8.6, 25]], 0.2, 0.2, 'lf2'); P.line([[5, 18], [8.6, 14], [12, 18]], 0.2, 0.2, 'lf2');
      P.ell(8.6, 22, 1.8, 3, 'wd');
      // piedra de ámbar sobre un tótem
      P.rect(22, 14, 3, 11, 'wd'); P.ell(23.5, 10, 4, 4.6, 'am'); P.ell(22.6, 9, 1.6, 2, 'am2'); P.put(24, 11, 'wd');
      // fogata
      P.ell(17, 26.6, 3, 1, 'wd'); P.poly([[15.6, 26], [17, 21.6], [18.4, 26]], 'f'); P.dot(17, 25, 0.7, 'am2');
      P.line([[28, 25], [30, 16]], 0.6, 0.4, 't'); P.line([[30, 16], [27, 14]], 0.5, 0.3, 't');
    } },
    // Helechos más altos que una casa y algo que corre entre las hojas
    selva_helechos: { p: { sky: '#a8d070', fe: '#2a7a2a', fe2: '#4aa03a', fe3: '#6ac050', gr: '#2a5a1a', dn: '#7a8a3a', e: '#ffe040' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.rect(0, 26, 32, 5, 'gr');
      const fern = (x, top, s, k) => { P.line([[x, 30], [x + s * 2, top]], 0.5, 0.3, k); for (let i = 0; i < 7; i++) { const t = i / 7; const y = 30 - (30 - top) * t; const xx = x + s * 2 * t; P.line([[xx, y], [xx - 4 + t * 1.5, y + 2]], 0.5, 0.15, k); P.line([[xx, y], [xx + 4 - t * 1.5, y + 2]], 0.5, 0.15, k); } };
      fern(5, 4, 1, 'fe'); fern(27, 5, -1, 'fe'); fern(16, 2, 0.3, 'fe2');
      // raptor asomando
      P.ell(12, 21, 3.4, 2, 'dn'); P.line([[9, 21], [6, 20]], 0.7, 0.3, 'dn'); P.line([[14.6, 20], [17, 17]], 0.8, 0.6, 'dn'); P.ell(18, 16.6, 1.8, 1, 'dn'); P.put(18, 16, 'e');
      P.line([[11, 22.6], [10.4, 26]], 0.4, 0.3, 'dn'); P.line([[13, 22.6], [13.6, 26]], 0.4, 0.3, 'dn');
      fern(22, 14, -0.4, 'fe3');
    } },
    // Charcos de brea negra que burbujean y huesos pegados
    pantano_brea: { p: { sky: '#a88a5a', mud: '#5a4a30', tar: '#141010', tar2: '#3a3434', t: '#e0d8c0', t2: '#a89a80', fe: '#4a7a2a', bb: '#6a6060' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.rect(0, 18, 32, 13, 'mud');
      P.ell(15, 24, 13, 5, 'tar'); P.ell(11, 23, 4, 1.2, 'tar2');
      for (const [x, y, r] of [[19, 22, 1.4], [22, 25, 1], [9, 26, 0.9]]) { P.dot(x, y, r, 'bb'); P.put(x - 0.4, y - 0.6, 'tar2'); }
      // costillas y cráneo de mamut atascados
      for (const x of [12, 14.6, 17.2]) P.line([[x, 24], [x - 0.6, 18], [x + 1.4, 15.6]], 0.5, 0.35, 't');
      P.ell(24, 21, 3, 2.4, 't'); P.line([[22, 22], [19.6, 25], [21, 27]], 0.7, 0.4, 't2'); P.put(24.6, 20.4, 'tar');
      P.line([[3, 18], [2, 10]], 0.4, 0.3, 'fe'); P.line([[2, 12], [5, 9]], 0.3, 0.2, 'fe'); P.line([[29, 18], [30, 11]], 0.4, 0.3, 'fe');
    } },
    // Volcanes jóvenes y manadas que pastan entre la ceniza
    valle_volcanes: { p: { sky: '#d88a5a', r: '#5a3e34', r2: '#4a3028', l: '#ff7020', y: '#ffd040', g: '#7a8a4a', sm: '#8a7a7a', dn: '#4a5a3a' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      for (const [x, top, w, k] of [[8, 6, 9, 'r'], [24, 9, 8, 'r2']]) { P.poly([[x - w, 24], [x - 2, top], [x + 2, top], [x + w, 24]], k); P.ell(x, top, 2, 0.8, 'l'); P.ell(x + 1, top - 3, 2, 1.4, 'sm'); }
      P.line([[7, 7], [5, 14]], 0.5, 0.3, 'l'); P.put(8.6, 3, 'y');
      P.rect(0, 23, 32, 8, 'g');
      // manada de saurópodos
      for (const [x, s] of [[12, 1], [22, 0.8]]) { P.ell(x, 25, 3 * s, 1.8 * s, 'dn'); P.line([[x + 2.4 * s, 24], [x + 4.4 * s, 19.6]], 0.6 * s, 0.4 * s, 'dn'); P.dot(x + 4.6 * s, 19.4, 0.8 * s, 'dn'); P.line([[x - 2.6 * s, 25], [x - 5 * s, 26.4]], 0.5 * s, 0.2, 'dn'); P.rect(x - 2 * s, 26, 0.9, 2.4 * s, 'dn'); P.rect(x + 1.4 * s, 26, 0.9, 2.4 * s, 'dn'); }
    } },
    // Claro aplastado con huesos roídos y el rey lagarto con corona
    nido_tirano: { p: { sky: '#90b860', g: '#5a7a3a', t: '#e8e0c8', dn: '#6a4a3a', dn2: '#8a6a4a', gd: '#f0c030', e: '#ffd040', k: '#1a120c', fe: '#2a6a2a' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.ell(16, 27, 16, 5, 'g');
      P.line([[2, 26], [1, 10]], 0.5, 0.3, 'fe'); P.line([[30, 26], [31, 9]], 0.5, 0.3, 'fe');
      // tiranosaurio
      P.ell(17, 18, 6, 4, 'dn'); P.line([[11, 18], [4, 22]], 1.4, 0.4, 'dn');
      P.ell(23, 11, 4.4, 3, 'dn'); P.line([[21, 15], [22, 12]], 1.4, 1.2, 'dn'); P.rect(23, 12.4, 4, 1.2, 'dn2'); P.line([[23.4, 13], [27, 13]], 0.15, 0.15, 't');
      P.put(23.6, 10, 'e'); P.line([[20.4, 19], [22.6, 20]], 0.3, 0.3, 'dn2');
      P.line([[15, 21], [14.6, 27]], 0.9, 0.6, 'dn'); P.line([[19, 21], [19.6, 27]], 0.9, 0.6, 'dn');
      P.poly([[21, 8.4], [21.4, 6], [22.4, 7.4], [23.4, 5.4], [24.4, 7.4], [25.4, 6], [25.6, 8.6]], 'gd');
      for (const [x, y] of [[6, 28], [26, 28.6], [10, 29.4]]) { P.line([[x - 1.6, y], [x + 1.6, y]], 0.4, 0.4, 't'); P.dot(x - 1.8, y, 0.6, 't'); P.dot(x + 1.8, y, 0.6, 't'); }
    } },
    // Túnel de tren tapado con chatarra; adentro, luz de los últimos humanos
    refugio_resistencia: { p: { sky: '#3a3e48', r: '#5a5650', r2: '#46423c', k: '#100e0c', mt: '#7a828c', mt2: '#5a6068', rs: '#a0602a', l: '#ffc860', g: '#60c060', rd: '#c03a2a' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      P.ell(16, 19, 15, 12, 'r'); P.rect(1, 19, 30, 12, 'r'); P.ell(16, 20, 10, 9, 'k'); P.rect(6, 20, 20, 11, 'k');
      for (let a = Math.PI; a <= 2 * Math.PI + 0.01; a += Math.PI / 6) P.rect(16 + Math.cos(a) * 12 - 1, 20 + Math.sin(a) * 10.4 - 1, 2, 2, 'r2');
      // barricada de chatarra
      P.poly([[6, 31], [7, 24], [11, 22], [13, 25], [17, 21], [21, 24], [25, 22], [26, 31]], 'mt2');
      P.rect(9, 25, 5, 2, 'rs'); P.rect(18, 26, 6, 2, 'mt'); P.line([[12, 23], [16, 28]], 0.4, 0.4, 'mt'); P.dot(22, 23.6, 1.2, 'rs');
      P.rect(15, 17, 2, 2, 'l'); P.ell(16, 14.6, 2, 0.8, 'l');
      P.rect(14, 28, 4, 2, 'l');
      P.rect(2, 26, 2, 5, 'mt'); P.put(2.6, 26.6, 'g'); P.rect(28, 26, 2, 5, 'mt'); P.put(28.6, 26.6, 'rd');
    } },
    // Edificios rotos y drones que patrullan
    ciudad_ruinas: { p: { sky: '#6a6a72', b: '#3e424a', b2: '#2e3238', b3: '#4e525a', k: '#141618', w: '#8a9aa8', dr: '#22262c', l: '#ff4030', c: '#80e0ff' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      P.poly([[2, 31], [2, 10], [5, 8], [6, 12], [9, 9], [9, 31]], 'b'); P.poly([[10, 31], [10, 5], [16, 5], [17, 9], [15, 12], [17, 31]], 'b3');
      P.poly([[18, 31], [18, 14], [22, 12], [24, 16], [24, 31]], 'b2'); P.poly([[25, 31], [25, 9], [30, 11], [30, 31]], 'b');
      for (const [x, y] of [[3, 14], [6, 18], [11, 8], [13.6, 14], [11, 20], [19.6, 18], [26.4, 14], [28, 20], [11, 26]]) P.rect(x, y, 1.6, 2, 'k');
      P.put(12, 8.6, 'w'); P.put(27, 20.6, 'w');
      // dron con haz
      P.ell(21, 6, 3, 1.4, 'dr'); P.line([[17, 5], [25, 5]], 0.25, 0.25, 'dr'); P.put(21, 6.4, 'l');
      P.poly([[20.4, 7.2], [21.6, 7.2], [24, 13], [18, 13]], 'c');
    } },
    // Cintas que no paran, brazos de metal y chispas
    fabrica_infinita: { p: { sky: '#3a3a42', b: '#5a6270', b2: '#3a404a', k: '#1a1a1e', mt: '#8a929c', y: '#ffc030', w: '#ffffff', rb: '#7a8494', l: '#ff4030' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      P.rect(1, 22, 30, 3, 'k'); for (let x = 2; x < 31; x += 2.4) P.dot(x, 23.4, 0.6, 'mt'); P.rect(3, 25, 2, 6, 'b2'); P.rect(27, 25, 2, 6, 'b2');
      // robots armados sobre la cinta
      for (const x of [6, 13, 20, 27]) { P.rect(x - 1.6, 17.6, 3.2, 4.4, 'rb'); P.rect(x - 1.2, 15.4, 2.4, 2, 'rb'); P.put(x - 0.6, 16, 'l'); }
      // brazo de metal soldando
      P.line([[16, 2], [16, 6], [11, 10], [13, 14]], 0.9, 0.6, 'b'); P.dot(16, 6, 1.2, 'mt'); P.dot(11, 10, 1, 'mt');
      for (const [x, y] of [[14, 15], [12, 13], [14.6, 12.6], [11.4, 15.4]]) P.put(x, y, 'y'); P.put(13, 14.4, 'w');
      P.line([[24, 3], [24, 8], [28, 11]], 0.8, 0.5, 'b2');
    } },
    // Aguja negra que toca las nubes, llena de luces
    torre_datos: { p: { sky: '#2a3040', cl: '#4a5060', b: '#14161c', b2: '#22262e', c: '#40e0ff', c2: '#a0f4ff', l: '#ff4030' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      P.poly([[12, 31], [14.4, 4], [16, 0.5], [17.6, 4], [20, 31]], 'b'); P.poly([[16, 0.5], [17.6, 4], [20, 31], [17, 31]], 'b2');
      P.ell(8, 9, 7, 2, 'cl'); P.ell(25, 11, 7, 2, 'cl');
      for (let y = 7; y < 30; y += 3) { P.put(15, y, 'c'); if (y % 2) P.put(17, y + 1, 'c2'); }
      P.put(16, 1, 'l');
      // líneas de datos
      P.line([[3, 30], [3, 22], [12, 18]], 0.25, 0.25, 'c'); P.line([[29, 30], [29, 24], [20, 20]], 0.25, 0.25, 'c'); P.put(3, 22, 'c2'); P.put(29, 24, 'c2');
    } },
    // Sala fría y redonda con un ojo rojo que piensa
    nucleo_omega: { p: { k: '#0e1016', mt: '#3a404c', mt2: '#262a34', mt3: '#525a68', r: '#ff2020', r2: '#ff9a9a', w: '#ffffff', c: '#40a0c0' }, d: (P) => {
      P.ell(16, 16, 15.5, 15, 'mt2'); P.ell(16, 16, 12, 11.5, 'k');
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; P.line([[16 + Math.cos(a) * 12.4, 16 + Math.sin(a) * 12], [16 + Math.cos(a) * 15, 16 + Math.sin(a) * 14.6]], 0.4, 0.4, 'mt3'); }
      P.ell(16, 16, 7, 7, 'mt'); P.ell(16, 16, 5.4, 5.4, 'r'); P.ell(16, 16, 3, 3, 'r2'); P.dot(16, 16, 1.4, 'w');
      for (const [x, y] of [[7, 8], [25, 8], [7, 24], [25, 24]]) P.put(x, y, 'c');
    } },
    // Niebla espesa que no se levanta nunca y un barco fantasma
    mar_niebla: { p: { sky: '#9aa4ac', w: '#5a6a78', fg: '#e0e4e8', fg2: '#c4ccd4', gh: '#b8d0d0', gh2: '#90a8a8', l: '#a0ffd0' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.rect(0, 22, 32, 9, 'w');
      P.poly([[9, 18], [24, 18], [22, 22], [11, 22]], 'gh2'); P.rect(16, 6, 0.9, 12, 'gh2');
      P.poly([[17, 7], [22, 9], [21, 12], [22.4, 16], [17, 16.4]], 'gh'); P.poly([[15.6, 9], [12, 10.4], [12.6, 14], [11.6, 16.4], [15.6, 16.4]], 'gh');
      P.put(13, 19.6, 'l'); P.put(19, 19.6, 'l');
      P.ell(4, 12, 5, 1.6, 'fg'); P.ell(28, 10, 5, 1.4, 'fg2'); P.ell(16, 23, 15, 1.6, 'fg'); P.ell(10, 26, 10, 1.6, 'fg2'); P.ell(25, 28, 7, 1.4, 'fg');
    } },
    // Pueblo de pescadores pegado a una muralla más alta que una torre
    aldea_muralla: { p: { sky: '#a8d0e0', wl: '#8a8070', wl2: '#6e6658', wd: '#8a5a30', rf: '#6a8a3a', w: '#3a7ab0', n: '#c8b890', y: '#ffd860', gt: '#3a2a1a' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      P.rect(1, 2, 30, 18, 'wl'); for (let y = 4; y < 20; y += 3) P.line([[1, y], [31, y]], 0.2, 0.2, 'wl2'); for (let x = 4; x < 31; x += 5) P.line([[x, 2], [x, 20]], 0.15, 0.15, 'wl2');
      P.ell(16, 13, 4, 4.4, 'gt'); P.rect(12, 13, 8, 7, 'gt'); P.rect(12, 12, 8, 0.8, 'wd'); for (const x of [13.4, 16, 18.6]) P.line([[x, 9], [x, 20]], 0.25, 0.25, 'wd');
      P.rect(0, 25, 32, 6, 'w');
      // chozas de pescadores sobre pilotes
      for (const [x, w] of [[2, 7], [23, 7]]) { P.rect(x, 18, w, 5, 'wd'); P.poly([[x - 1, 18.6], [x + w / 2, 14.6], [x + w + 1, 18.6]], 'rf'); P.rect(x + 2, 19.6, 1.6, 1.6, 'y'); P.rect(x + 1, 23, 0.8, 4, 'wd'); P.rect(x + w - 1.8, 23, 0.8, 4, 'wd'); }
      P.line([[12, 22], [16, 24], [20, 22]], 0.2, 0.2, 'n'); P.line([[13, 23], [19, 23]], 0.15, 0.15, 'n');
    } },
    // Árboles que diez personas no abrazan y una huella enorme
    selva_colosal: { p: { sky: '#70a860', wd: '#5a3e24', wd2: '#3e2a18', lf: '#2a6a2a', lf2: '#3e8a32', gr: '#3a5a22', mud: '#5a4428', vn: '#4a8a3a' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      P.rect(2, 6, 9, 25, 'wd'); P.rect(8, 6, 3, 25, 'wd2'); P.rect(23, 8, 8, 23, 'wd'); P.rect(28, 8, 3, 23, 'wd2');
      P.ell(6, 5, 8, 5, 'lf'); P.ell(27, 6, 7, 5, 'lf'); P.ell(16, 3, 8, 4, 'lf2');
      P.line([[4, 10], [5, 16], [3.6, 22]], 0.3, 0.3, 'vn'); P.line([[25, 12], [26, 18]], 0.3, 0.3, 'vn'); P.line([[11, 7], [14, 12], [13, 16]], 0.3, 0.3, 'vn');
      P.rect(0, 26, 32, 5, 'gr');
      // huella gigante
      P.ell(17, 27, 4, 2, 'mud'); for (const [x, y] of [[13.4, 24.6], [16, 23.8], [18.6, 24], [21, 25]]) P.dot(x, y, 0.9, 'mud');
    } },
    // Agua negra y costillas del tamaño de puentes
    cienaga_huesos: { p: { sky: '#5a6458', w: '#141a16', w2: '#28302a', t: '#e0d8c0', t2: '#b0a68a', fg: '#8a9a88', fe: '#3a5a2a' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.rect(0, 20, 32, 11, 'w'); P.line([[2, 25], [8, 24.4]], 0.2, 0.2, 'w2'); P.line([[22, 28], [29, 27.4]], 0.2, 0.2, 'w2');
      // costillas enormes como arcos
      for (const [x, h] of [[4, 14], [10, 17], [16, 18], [22, 16], [28, 13]]) { P.line([[x - 3, 22], [x - 2, 22 - h * 0.7], [x + 1, 22 - h], [x + 3, 22 - h * 0.85]], 0.8, 0.45, 't'); }
      P.line([[1, 21.4], [31, 21.4]], 0.6, 0.6, 't2');
      P.ell(26, 24, 4, 2.4, 't'); P.put(25, 23.4, 'w'); P.put(27.4, 23.4, 'w');
      P.ell(8, 12, 7, 1.4, 'fg'); P.ell(22, 10, 7, 1.2, 'fg');
    } },
    // Volcán dormido con capullos que brillan como faroles
    crater_luminoso: { p: { sky: '#1e1e3a', r: '#4a3a40', r2: '#3a2c32', k: '#120c14', g: '#c0ff60', g2: '#f0ffb0', mo: '#e0d0a0' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      for (const [x, y] of [[6, 5], [12, 3], [25, 4]]) P.put(x, y, 'mo');
      P.poly([[0, 31], [9, 12], [23, 12], [32, 31]], 'r'); P.poly([[23, 12], [32, 31], [24, 31]], 'r2');
      P.ell(16, 13, 7, 2.4, 'k');
      // capullos brillantes en el fondo y polillas
      for (const [x, y] of [[12, 13], [15, 12.6], [18, 13.2], [20.4, 12.8]]) { P.ell(x, y, 0.9, 1.3, 'g'); P.put(x - 0.2, y - 0.4, 'g2'); }
      for (const [x, y] of [[10, 7], [19, 5], [23, 8]]) { P.line([[x - 1.2, y - 0.6], [x, y], [x + 1.2, y - 0.6]], 0.4, 0.3, 'g'); }
      for (const [x, y] of [[8, 22], [22, 24], [14, 27]]) P.put(x, y, 'g');
    } },
    // Playa de arena negra con islotes que son caparazones
    costa_titanes: { p: { sky: '#9ab4c4', w: '#2a5a7a', w2: '#4a7aa0', s: '#2a2624', s2: '#3e3834', sh: '#5a6a4a', sh2: '#7a8a5a', fo: '#e8f0f4', e: '#ffd040' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.rect(0, 14, 32, 12, 'w'); P.line([[2, 18], [8, 17.4]], 0.2, 0.2, 'w2');
      // caparazones-islote
      P.ell(9, 15, 7, 3.6, 'sh'); P.ell(9, 14, 5, 2.4, 'sh2'); P.line([[5, 13], [7, 16]], 0.2, 0.2, 'sh'); P.line([[11, 12.6], [12, 16]], 0.2, 0.2, 'sh');
      P.ell(24, 17, 5, 2.6, 'sh'); P.ell(24, 16.2, 3.4, 1.6, 'sh2'); P.ell(29.4, 17.6, 1.6, 1.1, 'sh'); P.put(30, 17.2, 'e');
      P.ell(16, 30, 18, 6, 's'); P.ell(10, 26, 10, 1.6, 's2'); P.ell(16, 24.6, 14, 1, 'fo');
    } },
    // Cima pelada con forma de calavera; el rey de la isla se golpea el pecho
    cumbre_simio: { p: { sky: '#e0a060', m: '#7a6a5a', m2: '#5e5044', k: '#1a120c', ap: '#3a2a22', ap2: '#6a5040', jg: '#3a7a2a' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky');
      P.ell(16, 18, 13, 12, 'm'); P.rect(3, 18, 26, 13, 'm'); P.poly([[22, 8], [29, 18], [29, 31], [24, 31]], 'm2');
      // la calavera de la montaña
      P.ell(11, 18, 3, 3.4, 'k'); P.ell(21, 18, 3, 3.4, 'k'); P.poly([[15, 22], [16, 20], [17, 22]], 'k');
      for (let x = 10; x < 23; x += 2.4) P.rect(x, 25, 1.6, 2.4, 'k');
      P.rect(0, 28, 32, 3, 'jg');
      // el gran simio arriba
      P.ell(16, 6, 3.6, 3, 'ap'); P.dot(16, 2.4, 1.8, 'ap'); P.ell(16, 3, 1, 0.6, 'ap2');
      P.line([[12.6, 5], [10, 2]], 0.9, 0.7, 'ap'); P.line([[19.4, 5], [22, 2]], 0.9, 0.7, 'ap');
    } },
    // Pozo tan hondo que el agua es negra, mar adentro
    bahia_abismo: { p: { sky: '#7a9ab4', w: '#2a5a8a', w2: '#3a7ab0', k: '#04080e', k2: '#0e1a2a', fo: '#d8ecf8', isl: '#3a6a2a', e: '#ffe040' }, d: (P) => {
      P.ell(16, 15, 15, 14, 'sky'); P.rect(0, 13, 32, 18, 'w');
      P.ell(4, 13, 5, 2, 'isl'); P.poly([[2, 13], [4, 9], [6, 13]], 'isl');
      P.ell(17, 22, 12, 7, 'w2'); P.ell(17, 22, 9.6, 5.6, 'k2'); P.ell(17, 22.6, 7, 4, 'k');
      P.ell(17, 22, 12, 7, 'w2'); P.ell(17, 22, 9.6, 5.6, 'k2'); P.ell(17, 22.6, 7, 4, 'k');
      P.put(15, 23, 'e'); P.put(19, 23, 'e');
      P.line([[6, 17], [9, 16.4], [12, 17]], 0.3, 0.2, 'fo'); P.line([[22, 30], [27, 29.4], [30, 30]], 0.3, 0.2, 'fo');
    } },
  };

  const defs = {};
  for (const id of Object.keys(Z)) defs[`zone-${id}`] = Z[id];
  A.ItemSprites._addIcons(defs);
  A.ZoneArt = { ids: Object.keys(Z) };
})(window.Aventurs);
