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
  };

  const defs = {};
  for (const id of Object.keys(Z)) defs[`zone-${id}`] = Z[id];
  A.ItemSprites._addIcons(defs);
  A.ZoneArt = { ids: Object.keys(Z) };
})(window.Aventurs);
