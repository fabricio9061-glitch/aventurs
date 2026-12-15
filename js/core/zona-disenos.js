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
  };

  const defs = {};
  for (const id of Object.keys(Z)) defs[`zone-${id}`] = Z[id];
  A.ItemSprites._addIcons(defs);
  A.ZoneArt = { ids: Object.keys(Z) };
})(window.Aventurs);
