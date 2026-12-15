/* ============================================================
   Aventurs — La silueta propia de cada lugar (v3.93.0)
   escenas.js dibuja una silueta por tipo de zona; acá cada lugar
   tiene la suya, de acuerdo a su nombre (Faroles con sus faroles,
   Bastión con su muralla, Lago Espejo con el reflejo...).
   Devuelven { back, front, light } como las de escenas.js.
   Las cosas van a la derecha (a la izquierda está el texto).
   ============================================================ */

(function (A) {
  'use strict';
  if (!A.Scenes || !A.Scenes.addById || !A.Scenes._kit) return;
  const K = A.Scenes._kit;
  const { W, H, f, hills, peaks, house, pine, roundTree, deadTree, grave, stars, waves, ship } = K;

  // ---------- Piezas nuevas ----------
  // casita con techo de paja (redondeado)
  function cottage(x, w, h, r) {
    const y = H - h; const roof = h * 0.7;
    return {
      body: `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"/><path d="M${f(x - 6)} ${f(y + 2)} Q${f(x + w * 0.1)} ${f(y - roof)} ${f(x + w / 2)} ${f(y - roof)} Q${f(x + w * 0.9)} ${f(y - roof)} ${f(x + w + 6)} ${f(y + 2)} Z"/>`,
      light: `<rect x="${f(x + w * 0.22)}" y="${f(y + h * 0.3)}" width="${f(w * 0.2)}" height="${f(h * 0.25)}"/>` + (r() < 0.6 ? `<rect x="${f(x + w * 0.6)}" y="${f(y + h * 0.3)}" width="${f(w * 0.16)}" height="${f(h * 0.25)}"/>` : ''),
    };
  }
  function smoke(x, y, n) { let s = ''; for (let i = 0; i < n; i++) s += `<circle cx="${f(x + i * 5 + (i % 2) * 2)}" cy="${f(y - i * 8)}" r="${f(3 + i * 1.4)}"/>`; return s; }
  function fence(x0, x1, y) { let s = `<rect x="${f(x0)}" y="${f(y)}" width="${f(x1 - x0)}" height="2"/><rect x="${f(x0)}" y="${f(y + 6)}" width="${f(x1 - x0)}" height="2"/>`; for (let x = x0; x <= x1; x += 12) s += `<rect x="${f(x)}" y="${f(y - 3)}" width="3" height="${f(H - y + 3)}"/>`; return s; }
  function well(x) { return `<rect x="${f(x - 10)}" y="${H - 14}" width="20" height="14"/><rect x="${f(x - 9)}" y="${H - 34}" width="3" height="20"/><rect x="${f(x + 6)}" y="${H - 34}" width="3" height="20"/><path d="M${f(x - 14)} ${H - 32} L${f(x)} ${H - 44} L${f(x + 14)} ${H - 32} Z"/><path d="M${f(x)} ${H - 32} v10" stroke-width="1.2" fill="none"/>`; }
  function lantern(x, y) { return `<rect x="${f(x - 3.5)}" y="${f(y)}" width="7" height="9" rx="1.5"/>`; }
  function crenWall(x0, x1, top) {
    let s = `<rect x="${f(x0)}" y="${f(top)}" width="${f(x1 - x0)}" height="${f(H - top)}"/>`;
    for (let x = x0; x < x1 - 4; x += 10) s += `<rect x="${f(x)}" y="${f(top - 6)}" width="6" height="6"/>`;
    return s;
  }
  function keepTower(x, w, h) {
    const y = H - h; let s = `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"/>`;
    for (let i = 0; i < 3; i++) s += `<rect x="${f(x + i * (w / 3) + 1)}" y="${f(y - 7)}" width="${f(w / 3 - 3)}" height="7"/>`;
    return s;
  }
  function banner(x, y) { return `<path d="M${f(x)} ${f(y)} v-26" stroke-width="2" fill="none"/><path d="M${f(x + 1)} ${f(y - 26)} h16 l-5 6 l5 6 h-16 Z"/>`; }
  function mast(x, h, yard) {
    let s = `<rect x="${f(x - 1.5)}" y="${f(H - 16 - h)}" width="3" height="${f(h)}"/>`;
    for (const k of yard) s += `<rect x="${f(x - k[1] / 2)}" y="${f(H - 16 - h * k[0])}" width="${f(k[1])}" height="3" rx="1.5"/>`;
    return s + `<path d="M${f(x)} ${f(H - 16 - h)} L${f(x - 26)} ${H - 18} M${f(x)} ${f(H - 16 - h)} L${f(x + 26)} ${H - 18}" stroke-width="0.8" fill="none"/>`;
  }
  function crate(x, s) { return `<rect x="${f(x)}" y="${f(H - 14 - s)}" width="${f(s)}" height="${f(s)}"/>`; }
  const smokeK = (x, y, n) => smoke(x, y, n);
  function fern(x, h) { return `<path d="M${f(x)} ${H} q-2 ${f(-h * 0.6)} -7 ${f(-h)} M${f(x)} ${H} q2 ${f(-h * 0.6)} 7 ${f(-h)} M${f(x)} ${H} v${f(-h - 3)}" stroke-width="1.6" fill="none"/>`; }
  function mausoleum(x, w, h) { return `<rect x="${f(x)}" y="${f(H - h)}" width="${f(w)}" height="${f(h)}"/><path d="M${f(x - 6)} ${f(H - h)} L${f(x + w / 2)} ${f(H - h - 20)} L${f(x + w + 6)} ${f(H - h)} Z"/><rect x="${f(x + w / 2 - 1.5)}" y="${f(H - h - 34)}" width="3" height="16"/><rect x="${f(x + w / 2 - 6)}" y="${f(H - h - 28)}" width="12" height="3"/>`; }
  function milestone(x) { return `<rect x="${f(x - 7)}" y="${H - 26}" width="14" height="26" rx="6"/>`; }
  function reed(x, h) { return `<path d="M${f(x)} ${H} l0 ${f(-h)}" stroke-width="1.6" fill="none"/><ellipse cx="${f(x)}" cy="${f(H - h + 5)}" rx="2" ry="5"/>`; }

  const S = {
    // Casas de piedra y techos de paja junto al camino, el pozo y la cerca
    pueblo_inicial(r) {
      let front = ''; let light = '';
      const xs = [[280, 46, 30], [400, 56, 36], [520, 44, 28]];
      for (const [x, w, h] of xs) { const c = cottage(x, w, h, r); front += c.body; light += c.light; }
      front += well(360) + fence(470, 515, H - 18) + roundTree(600, 32, 14) + `<rect x="432" y="${H - 66}" width="6" height="12"/>`;
      return { back: hills(r, 98, 20, 4) + smoke(437, H - 74, 3), front, light };
    },
    // Aldea minera al pie de las montañas: fraguas con humo y el pique de la mina
    aldea_piedrahonda(r) {
      const b = peaks(r, 96, 50, 86, 4, true);
      let front = ''; let light = '';
      for (const [x, w, h] of [[300, 44, 30], [360, 36, 40], [470, 50, 32]]) { const hs = house(x, w, h, r); front += hs.body; light += hs.light; }
      // chimeneas de fragua
      for (const x of [372, 500]) front += `<rect x="${x}" y="${H - 72}" width="9" height="30"/>`;
      light += `<rect x="${f(484)}" y="${H - 14}" width="14" height="10" rx="2"/>`; // la boca de la fragua
      // castillete de la mina
      front += `<path d="M560 ${H} L578 ${H - 60} L596 ${H} M566 ${H - 30} L590 ${H - 30}" stroke-width="4" fill="none"/><circle cx="578" cy="${H - 62}" r="7" fill="none" stroke-width="3"/>`;
      return { back: b.d + smoke(376, H - 80, 3) + smoke(504, H - 80, 4), front, light };
    },
    // Faroles de vidrio azul colgados sobre la calle, entre casas
    aldea_faroles(r) {
      let front = ''; let light = '';
      for (const [x, w, h] of [[270, 40, 46], [330, 46, 34], [520, 50, 40], [585, 40, 52]]) { const hs = house(x, w, h, r); front += hs.body; light += hs.light; }
      // guirnaldas de faroles entre las casas
      const rope = (x0, y0, x1, y1, d) => {
        const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * d]); }
        front += `<path d="M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L')}" stroke-width="1" fill="none"/>`;
        for (const i of [2, 4, 6, 8, 10]) { const p = pts[i]; front += `<path d="M${f(p[0])} ${f(p[1])} v4" stroke-width="1" fill="none"/>`; light += lantern(p[0], p[1] + 4); }
      };
      rope(376, H - 40, 520, H - 46, 18);
      rope(310, H - 60, 590, H - 68, 26);
      // farol de pie
      front += `<rect x="447" y="${H - 50}" width="4" height="50"/><path d="M441 ${H - 60} L449 ${H - 68} L457 ${H - 60} Z"/>`;
      light += `<rect x="443" y="${H - 60}" width="12" height="11" rx="2"/>`;
      return { back: hills(r, 104, 10, 3), front, light: light + stars(r, 8, 30) };
    },
    // Murallas blancas con torres y estandartes, y el sol que sale detrás
    bastion_alba(r) {
      let front = crenWall(270, W, H - 40);
      front += keepTower(300, 34, 76) + keepTower(430, 44, 96) + keepTower(570, 34, 72);
      front += banner(317, H - 83) + banner(452, H - 103) + banner(587, H - 79);
      let light = `<path d="M365 ${H} v-22 a14 14 0 0 1 28 0 v22 Z"/>`;
      light += '<rect x="447" y="40" width="6" height="12" rx="3"/><rect x="313" y="62" width="5" height="9" rx="2.5"/><rect x="583" y="66" width="5" height="9" rx="2.5"/>';
      return { back: `<circle cx="${f(510 + r() * 30)}" cy="34" r="26"/>` + hills(r, 104, 12, 3), front, light };
    },
    // Marcos de vigas en la roca, rieles, la vagoneta y el pico clavado
    minas_olvidadas(r) {
      // la ladera de roca va atrás (clara) para que se vean las bocas oscuras adelante
      const back = `<path d="M240 ${H} L240 ${H - 30} Q300 ${H - 92} 420 ${H - 88} Q540 ${H - 96} ${W} ${H - 70} L${W} ${H} Z"/>`;
      let front = ''; let light = '';
      for (const x of [330, 480]) {
        // la boca (va después del marco)
        front += `<g style="opacity:.5"><rect x="${x}" y="${H - 48}" width="58" height="8"/><rect x="${x}" y="${H - 48}" width="7" height="48"/><rect x="${x + 51}" y="${H - 48}" width="7" height="48"/><path d="M${x + 7} ${H - 40} l10 10 M${x + 51} ${H - 40} l-10 10" stroke-width="3" fill="none"/></g>`;
      }
      front = [330, 480].map((x) => `<rect x="${x + 7}" y="${H - 40}" width="44" height="40"/>`).join('') + front;
      // faroles colgados en las bocas
      light += `<rect x="${356}" y="${H - 36}" width="6" height="8" rx="2"/><rect x="506" y="${H - 36}" width="6" height="8" rx="2"/>`;
      // rieles y vagoneta con mineral
      front += `<rect x="250" y="${H - 5}" width="${W - 250}" height="2"/>`;
      for (let x = 254; x < W; x += 14) front += `<rect x="${x}" y="${H - 4}" width="6" height="4"/>`;
      front += `<path d="M410 ${H - 26} L446 ${H - 26} L442 ${H - 8} L414 ${H - 8} Z"/><circle cx="419" cy="${H - 6}" r="4"/><circle cx="437" cy="${H - 6}" r="4"/><circle cx="420" cy="${H - 28}" r="5"/><circle cx="432" cy="${H - 30}" r="6"/>`;
      // pico clavado y tablas que tapan la boca vieja
      front += `<path d="M570 ${H} L584 ${H - 30}" stroke-width="3" fill="none"/><path d="M572 ${H - 30} Q584 ${H - 38} 598 ${H - 28}" stroke-width="4" fill="none"/>`;
      light += `<circle cx="428" cy="${H - 33}" r="1.6"/><circle cx="436" cy="${H - 31}" r="1.4"/>`;
      return { back: back + back, front, light };
    },
    // Una boca negra en la roca, columnas talladas y antorchas antiguas
    cuevas_ancestrales(r) {
      const back = `<path d="M250 ${H} L262 ${H - 60} L300 ${H - 96} L380 ${H - 112} L470 ${H - 108} L560 ${H - 92} L${W} ${H - 70} L${W} ${H} Z"/>`;
      // columnas talladas y dintel con bajorrelieve
      let front = '';
      for (const x of [366, 498]) front += `<rect x="${x}" y="${H - 64}" width="16" height="64"/><rect x="${x - 3}" y="${H - 70}" width="22" height="6"/><rect x="${x - 3}" y="${H - 6}" width="22" height="6"/>`;
      front += `<rect x="363" y="${H - 80}" width="154" height="10"/>`;
      // la boca
      front += `<path d="M392 ${H} L392 ${H - 40} Q440 ${H - 86} 488 ${H - 40} L488 ${H} Z"/>`;
      // escalones tallados
      front += `<rect x="380" y="${H - 4}" width="120" height="4"/>`;
      let light = '';
      for (const x of [374, 506]) light += `<path d="M${x} ${H - 86} q5 -8 0 -16 q-5 8 0 16 Z"/>`;
      // dibujos antiguos en la roca: espirales, una mano, un ciervo, puntos
      const spiral = (cx, cy) => { const pts = []; for (let i = 0; i <= 24; i++) { const a = i * 0.55; const rr = 0.8 + i * 0.32; pts.push(`${f(cx + Math.cos(a) * rr)} ${f(cy + Math.sin(a) * rr)}`); } return `<path d="M${pts.join(' L')}" stroke-width="1.6" fill="none" style="stroke:rgba(255,170,100,.6)"/>`; };
      light += spiral(300, H - 44) + spiral(590, H - 48);
      light += `<circle cx="330" cy="${H - 70}" r="4"/><rect x="326" y="${H - 80}" width="2" height="7"/><rect x="329" y="${H - 82}" width="2" height="8"/><rect x="332" y="${H - 80}" width="2" height="7"/>`;
      light += `<path d="M538 ${H - 66} h16 l3 -4 M541 ${H - 66} v8 M552 ${H - 66} v8 M556 ${H - 70} l-2 -6 M556 ${H - 70} l3 -5" stroke-width="1.6" fill="none" style="stroke:rgba(255,170,100,.6)"/>`;
      for (let i = 0; i < 5; i++) light += `<circle cx="${420 + i * 10}" cy="${H - 75}" r="1.6"/>`;
      return { back: back + back, front, light };
    },
    // Muelle sobre pilotes, mástiles con velas recogidas, cajones y la grúa
    puerto(r) {
      let front = waves(H - 10, 4, 10, -10);
      front += `<rect x="250" y="${H - 18}" width="200" height="6"/>`;
      for (let x = 256; x < 450; x += 22) front += `<rect x="${x}" y="${H - 14}" width="5" height="14"/>`;
      front += crate(270, 14) + crate(286, 10) + crate(272, 10).replace(`y="${f(H - 24)}"`, `y="${f(H - 38)}"`);
      front += `<ellipse cx="310" cy="${H - 24}" rx="6" ry="7"/>`;
      // grúa de madera
      front += `<rect x="340" y="${H - 80}" width="5" height="62"/><path d="M342 ${H - 78} L392 ${H - 72}" stroke-width="4" fill="none"/><path d="M390 ${H - 72} v24" stroke-width="1" fill="none"/>${crate(384, 12).replace(`y="${f(H - 26)}"`, `y="${f(H - 50)}"`)}`;
      // barcos atracados con velas recogidas
      front += `<path d="M450 ${H - 30} L600 ${H - 30} L588 ${H - 10} L462 ${H - 10} Z"/>` + mast(490, 74, [[1, 40], [0.7, 50], [0.4, 44]]) + mast(550, 60, [[1, 32], [0.6, 42]]);
      front += `<path d="M600 ${H - 22} L${W} ${H - 22} L${W} ${H - 10} L606 ${H - 10} Z"/>` + mast(624, 44, [[1, 22]]);
      let light = `<rect x="468" y="${H - 24}" width="5" height="5"/><rect x="520" y="${H - 24}" width="5" height="5"/><rect x="572" y="${H - 24}" width="5" height="5"/>`;
      return { back: waves(H - 22, 3, 12, 0) + `<path d="M405 34 q6 -5 12 0 q6 -5 12 0" stroke-width="2" fill="none"/><path d="M445 22 q5 -4 10 0 q5 -4 10 0" stroke-width="2" fill="none"/>`, front, light };
    },
    // El lago quieto: la montaña y la luna se ven dos veces, juncos en la orilla
    lago_espejo(r) {
      const line = H - 46;
      const mts = [[330, 52], [420, 70], [520, 46], [590, 58]];
      let back = ''; let refl = '';
      for (const [x, h] of mts) {
        back += `<path d="M${x - 60} ${line} L${x} ${line - h} L${x + 60} ${line} Z"/>`;
        refl += `<path d="M${x - 60} ${line} L${x} ${line + h * 0.75} L${x + 60} ${line} Z"/>`;
      }
      let front = `<rect x="240" y="${line}" width="${W - 240}" height="2"/>`;
      front += `<g style="opacity:.35">${refl}</g>`;
      for (let x = 250; x < 300; x += 6 + r() * 5) front += reed(x, 20 + r() * 24);
      for (let x = 600; x < W; x += 6 + r() * 5) front += reed(x, 16 + r() * 20);
      front += `<ellipse cx="560" cy="${H - 8}" rx="16" ry="3"/><ellipse cx="560" cy="${H - 12}" rx="7" ry="5"/><circle cx="556" cy="${H - 17}" r="2"/><circle cx="564" cy="${H - 17}" r="2"/>`;
      const mx = 470 + r() * 40;
      const light = `<circle cx="${f(mx)}" cy="20" r="10"/><ellipse cx="${f(mx)}" cy="${f(2 * line - 20)}" rx="10" ry="6" style="opacity:.6"/><rect x="${f(mx - 22)}" y="${f(2 * line - 8)}" width="44" height="1.6" style="opacity:.5"/><rect x="${f(mx - 14)}" y="${f(2 * line - 3)}" width="28" height="1.4" style="opacity:.4"/>` + stars(r, 6, 40);
      return { back, front, light };
    },
    // ---------- Primeras tierras ----------
    bosque_sombrio(r) {
      let back = ''; let front = '';
      for (let x = 160; x < W + 20; x += 16 + r() * 12) back += pine(x, 50 + r() * 34, 24);
      for (let x = 230; x < W + 20; x += 30 + r() * 20) front += pine(x, 70 + r() * 30, 34);
      for (let x = 240; x < W; x += 9 + r() * 8) front += fern(x, 10 + r() * 10);
      const ex = 400 + r() * 120;
      return { back, front, light: `<circle cx="${f(ex)}" cy="${H - 22}" r="2"/><circle cx="${f(ex + 8)}" cy="${H - 22}" r="2"/>` };
    },
    cementerio(r) {
      let front = fence(250, W, H - 30).replace(/height="2"/g, 'height="1.6"');
      for (let x = 262; x < W - 10; x += 30 + r() * 16) front += grave(x, 14 + r() * 16, r() < 0.4);
      front += mausoleum(470, 50, 46) + deadTree(600, 76, r);
      return { back: hills(r, 108, 10, 3) + `<rect x="240" y="${H - 16}" width="${W - 240}" height="10" rx="5" style="opacity:.8"/>`, front, light: `<circle cx="${f(380 + r() * 60)}" cy="22" r="11"/><rect x="491" y="${H - 30}" width="8" height="12" rx="4"/>` };
    },
    llanos_alba(r) {
      let front = '';
      for (let x = 230; x < W; x += 5 + r() * 5) front += `<path d="M${f(x)} ${H} l1.4 ${f(-8 - r() * 14)} l1.4 ${f(8 + r() * 12)} Z"/>`;
      front += `<path d="M520 30 q8 -7 16 0 q8 -7 16 0" stroke-width="2.5" fill="none"/>`;
      let rays = ''; for (let i = 0; i < 9; i++) { const a = Math.PI + (i + 0.5) * Math.PI / 9; rays += `<path d="M${f(440 + Math.cos(a) * 46)} ${f(H - 26 + Math.sin(a) * 46)} L${f(440 + Math.cos(a) * 70)} ${f(H - 26 + Math.sin(a) * 70)}" stroke-width="3" stroke-linecap="round" style="stroke:rgba(255,214,120,.5)" fill="none"/>`; }
      return { back: hills(r, 104, 10, 3), front, light: `<circle cx="440" cy="${H - 26}" r="34"/>` + rays };
    },
    camino_real(r) {
      let front = `<path d="M300 ${H} L420 ${H - 40} L460 ${H - 40} L600 ${H} Z" style="opacity:.55"/>`;
      for (let i = 0; i < 6; i++) { const y = H - 6 - i * 6.6; const t = (H - y) / 40; front += `<rect x="${f(300 + 120 * t - 2)}" y="${f(y)}" width="${f(300 - 160 * t)}" height="1.4"/>`; }
      front += milestone(270) + milestone(610) + banner(560, H - 10) + roundTree(350, 40, 14);
      return { back: hills(r, 100, 18, 3), front, light: '' };
    },
    pantano(r) {
      const s = K.SCENES.swamp(r);
      let back = ''; for (let i = 0; i < 5; i++) back += `<ellipse cx="${f(280 + r() * 330)}" cy="${f(60 + r() * 30)}" rx="${f(30 + r() * 30)}" ry="5"/>`;
      return { back, front: s.front + `<path d="M380 ${H - 8} L470 ${H - 22} L474 ${H - 16} L384 ${H - 2} Z"/>`, light: s.light };
    },
    colinas_rotas(r) {
      let front = hills(r, 104, 30, 3);
      front += `<path d="M340 ${H} l8 -20 l-6 -12 l10 -16" stroke-width="3" fill="none" style="opacity:.6"/><path d="M520 ${H} l-6 -18 l8 -10" stroke-width="3" fill="none" style="opacity:.6"/>`;
      // orco vigía con bandera y arpía arriba
      front += `<rect x="452" y="${H - 66}" width="10" height="18"/><circle cx="457" cy="${H - 70}" r="5"/><path d="M466 ${H - 48} v-40" stroke-width="2" fill="none"/><path d="M467 ${H - 88} h16 l-4 6 l4 6 h-16 Z"/>`;
      front += `<path d="M560 26 l10 6 l6 -4 l6 4 l10 -6" stroke-width="3" fill="none"/>`;
      return { back: hills(r, 92, 30, 3), front, light: '' };
    },
    costa_naufragios(r) {
      let front = waves(H - 10, 5, 8, -20);
      front += `<path d="M330 ${H - 6} L430 ${H - 24} L440 ${H - 8} L340 ${H + 2} Z"/>`;
      for (let x = 345; x < 430; x += 12) front += `<path d="M${x} ${H - 6 - (x - 330) * 0.17} l-3 -12" stroke-width="3" fill="none"/>`;
      front += `<path d="M395 ${H - 16} L420 ${H - 84}" stroke-width="4" fill="none"/><path d="M416 ${H - 74} l26 10 l-20 8 Z"/>`;
      front += `<path d="M500 ${H} L520 ${H - 36} L548 ${H - 46} L566 ${H - 22} L580 ${H} Z"/><path d="M590 ${H} L604 ${H - 24} L626 ${H - 30} L${W} ${H - 10} L${W} ${H} Z"/>`;
      return { back: waves(H - 22, 4, 10, 0), front, light: '' };
    },
    montanas(r) { const b = peaks(r, 104, 50, 90, 4, true); const fr = peaks(r, 116, 24, 50, 5, false); return { back: b.d, front: fr.d + `<path d="M520 24 l12 -7 l6 5 l6 -5 l12 7" stroke-width="3" fill="none"/>`, light: b.caps }; },
    torre_del_mago(r) {
      const t = K.tower(470, 34, 96, true, r);
      let front = waves(H - 8, 4, 10, -10) + t.body + `<path d="M420 ${H} L440 ${H - 24} L520 ${H - 24} L540 ${H} Z"/>`;
      let back = ''; for (let i = 0; i < 3; i++) back += K.cloud(330 + i * 120 + r() * 30, 22 + r() * 10, 1.2);
      return { back: back + waves(H - 20, 3, 12, 0), front, light: t.light + `<path d="M570 26 l-8 16 h8 l-10 20" stroke-width="2.4" fill="none" style="stroke:rgba(220,210,255,.85)"/>` + stars(r, 8, 40) };
    },
    puerto_calavera(r) {
      let front = waves(H - 8, 4, 10, -10) + `<rect x="250" y="${H - 18}" width="170" height="6"/>`;
      for (let x = 256; x < 420; x += 22) front += `<rect x="${x}" y="${H - 14}" width="5" height="14"/>`;
      // tabernas torcidas
      for (const [x, w, h] of [[440, 46, 50], [494, 38, 64], [540, 50, 44]]) front += `<path d="M${x} ${H} L${x + 2} ${H - h} L${x + w / 2} ${H - h - 22} L${x + w} ${H - h + 4} L${x + w} ${H} Z"/>`;
      front += `<rect x="300" y="${H - 92}" width="4" height="74"/><path d="M304 ${H - 90} h34 l-6 10 l6 10 h-34 Z"/>` + crate(330, 12) + `<ellipse cx="360" cy="${H - 26}" rx="7" ry="8"/>`;
      front += ship(590, 0.7);
      let light = `<circle cx="321" cy="${H - 80}" r="4" style="fill:rgba(255,255,255,.6)"/><rect x="452" y="${H - 34}" width="7" height="7"/><rect x="508" y="${H - 46}" width="7" height="7"/><rect x="560" y="${H - 28}" width="7" height="7"/>`;
      return { back: waves(H - 22, 3, 12, 0), front, light };
    },
    mar_calaveras(r) {
      let front = waves(H - 12, 6, 9, -30) + ship(420 + r() * 60, 1.1);
      for (const x of [300, 350, 600]) front += `<circle cx="${x}" cy="${H - 14}" r="6"/>`;
      let light = ''; for (const x of [300, 350, 600]) light += `<circle cx="${x - 2}" cy="${H - 15}" r="1.3" style="fill:rgba(120,240,160,.8)"/><circle cx="${x + 2}" cy="${H - 15}" r="1.3" style="fill:rgba(120,240,160,.8)"/>`;
      return { back: waves(H - 26, 4, 12, 0), front, light };
    },
    bosque_suenos(r) {
      let front = ''; for (let x = 260; x < W; x += 60 + r() * 30) front += roundTree(x, 40 + r() * 24, 18 + r() * 6);
      front += `<g><ellipse cx="455" cy="${H - 26}" rx="14" ry="8"/><rect x="444" y="${H - 22}" width="3" height="22"/><rect x="462" y="${H - 22}" width="3" height="22"/><path d="M466 ${H - 30} l8 -14 l4 2 l-6 14 Z"/></g>`;
      let light = ''; for (let i = 0; i < 14; i++) light += `<circle cx="${f(260 + r() * 370)}" cy="${f(10 + r() * 90)}" r="${f(1.5 + r() * 2.5)}"/>`;
      light += `<path d="M476 ${H - 44} l-6 -14 M476 ${H - 44} l6 -12 M472 ${H - 52} l-6 -2 M480 ${H - 52} l6 -2" stroke-width="2" fill="none" style="stroke:rgba(200,255,230,.8)"/>`;
      return { back: hills(r, 104, 14, 3), front, light };
    },
    santuario_roble(r) {
      let front = `<rect x="425" y="${H - 70}" width="14" height="70"/>` + `<circle cx="432" cy="${H - 82}" r="36"/><circle cx="398" cy="${H - 66}" r="22"/><circle cx="466" cy="${H - 66}" r="22"/>`;
      for (const [x, h] of [[300, 30], [340, 22], [520, 22], [560, 30], [600, 26]]) front += `<rect x="${x}" y="${H - h}" width="12" height="${h}"/><rect x="${x - 3}" y="${H - h - 4}" width="18" height="4"/>`;
      return { back: hills(r, 104, 14, 3), front, light: `<circle cx="432" cy="${H - 28}" r="3"/>` };
    },
    desierto(r) {
      let back = ''; for (let i = 0; i < 3; i++) back += `<ellipse cx="${f(300 + i * 140 + r() * 30)}" cy="${H}" rx="${f(110 + r() * 30)}" ry="${f(34 + r() * 18)}"/>`;
      let front = `<ellipse cx="380" cy="${H}" rx="140" ry="20"/><ellipse cx="560" cy="${H}" rx="120" ry="28"/>`;
      front += `<path d="M470 ${H - 20} q8 -8 18 -4 q8 4 4 12 Z"/><rect x="466" y="${H - 12}" width="40" height="3"/>`;
      front += `<path d="M540 60 l8 -5 l4 4 l4 -4 l8 5" stroke-width="2" fill="none"/>`;
      return { back, front, light: `<circle cx="${f(430 + r() * 60)}" cy="26" r="16"/>` };
    },
    ruinas_antorcha(r) {
      let front = crenWall(300, 560, H - 46).replace(/<rect x="(\d+)" y="[^"]+" width="6" height="6"\/>/g, (m, x) => (+x % 20 < 10 ? m : ''));
      front += keepTower(280, 30, 80) + `<path d="M560 ${H} L560 ${H - 70} L574 ${H - 80} L586 ${H - 64} L594 ${H} Z"/>` + `<path d="M400 ${H} v-26 a16 16 0 0 1 32 0 v26 Z" style="opacity:.6"/>`;
      let light = ''; for (const x of [340, 500, 620]) { front += `<rect x="${x - 1.5}" y="${H - 36}" width="3" height="36"/>`; light += K.flame(x, 18).replace(/Z"\/>$/, '" transform="translate(0 -36)"/>'); }
      return { back: hills(r, 108, 12, 3), front, light: light.replace(/Z" transform/g, 'Z" transform') };
    },
    alta_mar(r) {
      let front = ''; for (let i = 0; i < 3; i++) front += `<path d="M${200 + i * 160} ${H} Q${260 + i * 160} ${H - 70} ${330 + i * 160} ${H - 40} Q${300 + i * 160} ${H - 30} ${320 + i * 160} ${H} Z"/>`;
      front += waves(H - 10, 6, 9, -30) + ship(430, 0.9).replace(/<path/, `<path transform="rotate(-8 460 100)"`);
      let back = ''; for (let i = 0; i < 3; i++) back += K.cloud(300 + i * 130, 26, 1.4);
      return { back, front, light: '' };
    },
    bosque_susurros(r) {
      let front = '';
      for (const [x, lean] of [[270, 18], [330, 14], [560, 12], [620, 18]]) { const d = x < 450 ? 1 : -1; front += `<path d="M${x - 6} ${H} Q${x} ${H - 50} ${x + d * lean * 2} ${H - 100} L${x + d * lean * 2 + 6} ${H - 96} Q${x + 6} ${H - 50} ${x + 6} ${H} Z"/><ellipse cx="${x + d * lean * 2}" cy="${H - 96}" rx="26" ry="14"/>`; }
      front += hills(r, 108, 10, 3) + `<ellipse cx="450" cy="${H - 22}" rx="16" ry="7"/><path d="M462 ${H - 24} l8 -18 l6 2 l-4 18 Z"/><rect x="438" y="${H - 18}" width="3" height="14"/><rect x="458" y="${H - 18}" width="3" height="14"/>`;
      return { back: '', front, light: `<circle cx="450" cy="26" r="13"/>` + stars(r, 6, 40) };
    },
    ruinas_perdidas(r) {
      let front = ''; for (let x = 270; x < W; x += 46 + r() * 16) front += K.column(x, 30 + r() * 50, r() < 0.5);
      front += `<rect x="300" y="${H - 6}" width="${W - 300}" height="6"/>`;
      let light = ''; for (let i = 0; i < 12; i++) light += `<rect x="${330 + i * 22}" y="${H - 5}" width="8" height="4" style="opacity:${i % 2 ? '.5' : '.9'}"/>`;
      let ivy = ''; for (let x = 270; x < W; x += 46) ivy += `<path d="M${x - 6} ${H - 40} q6 10 0 20 q-6 10 2 18" stroke-width="2" fill="none"/>`;
      return { back: hills(r, 108, 12, 3), front: front + ivy, light };
    },
    catacumbas(r) {
      let front = ''; for (let x = 250; x < W; x += 60) front += `<path d="M${x} ${H} L${x} ${H - 60} Q${x + 30} ${H - 92} ${x + 60} ${H - 60} L${x + 60} ${H} L${x + 48} ${H} L${x + 48} ${H - 56} Q${x + 30} ${H - 76} ${x + 12} ${H - 56} L${x + 12} ${H} Z"/>`;
      let light = ''; for (let x = 262; x < W; x += 60) for (let y = H - 46; y < H - 4; y += 14) light += `<circle cx="${x + 18 + ((y / 14) % 2) * 10}" cy="${y}" r="4" style="fill:rgba(236,228,204,.35)"/>`;
      for (let x = 280; x < W; x += 120) light += `<circle cx="${x}" cy="${H - 50}" r="3"/>`;
      return { back: '', front, light };
    },
    pradera_ciclopes(r) {
      let front = '';
      for (let i = 0; i < 6; i++) front += `<path d="M${280 + i * 18} ${H} q-6 -30 18 -52" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      front += `<rect x="270" y="${H - 6}" width="130" height="5" rx="2"/>`;
      // cíclope pastoreando a lo lejos
      front += `<rect x="500" y="${H - 70}" width="30" height="40" rx="6"/><circle cx="515" cy="${H - 80}" r="12"/><rect x="502" y="${H - 32}" width="10" height="32"/><rect x="518" y="${H - 32}" width="10" height="32"/><path d="M530 ${H - 66} l20 40" stroke-width="7" fill="none" stroke-linecap="round"/>`;
      front += `<ellipse cx="590" cy="${H - 18}" rx="22" ry="11"/><rect x="574" y="${H - 12}" width="4" height="12"/><rect x="600" y="${H - 12}" width="4" height="12"/>`;
      return { back: hills(r, 100, 20, 3), front, light: `<circle cx="515" cy="${H - 81}" r="4"/>` };
    },
    velmora(r) { const s = K.SCENES.gothic(r); return { ...s, back: s.back, front: s.front + `<path d="M300 30 l8 4 l5 -3 l5 3 l8 -4" stroke-width="2.4" fill="none"/><path d="M350 18 l6 3 l4 -2 l4 2 l6 -3" stroke-width="2" fill="none"/>`, light: s.light.replace(/<circle cx="580" cy="24" r="11"\/>/, '<circle cx="580" cy="24" r="13" style="fill:rgba(255,80,80,.75)"/>') }; },
    jardin_carmesi(r) {
      let front = mausoleum(420, 60, 52);
      for (let x = 260; x < W; x += 40 + r() * 20) if (x < 400 || x > 500) front += grave(x, 16 + r() * 12, false);
      let light = ''; for (let i = 0; i < 22; i++) { const x = 260 + r() * 370; light += `<circle cx="${f(x)}" cy="${f(H - 4 - r() * 34)}" r="${f(2 + r() * 2)}" style="fill:rgba(220,40,60,.8)"/>`; }
      front += `<path d="M420 ${H} q-10 -20 6 -40 q-8 -12 4 -24" stroke-width="2" fill="none"/><path d="M480 ${H} q12 -20 -4 -38" stroke-width="2" fill="none"/>`;
      return { back: hills(r, 106, 14, 3), front, light: light + `<circle cx="${f(560 + r() * 40)}" cy="22" r="11"/>` };
    },
    volcan(r) { const s = K.SCENES.volcano(r); let sm = ''; for (let i = 0; i < 5; i++) sm += `<circle cx="${f(470 + i * 10 + r() * 10)}" cy="${f(20 - i * 4)}" r="${f(8 + i * 3)}"/>`; return { ...s, back: s.back + sm }; },
    infierno(r) {
      let front = ''; for (let x = 230; x < W; x += 30 + r() * 30) front += K.spike(x, 30 + r() * 60, 18 + r() * 14);
      const light = `<path d="M240 ${H} Q330 ${H - 20} 400 ${H - 8} T560 ${H - 14} T${W} ${H - 6} L${W} ${H} Z"/>` + Array.from({ length: 8 }, () => `<circle cx="${f(260 + r() * 370)}" cy="${f(20 + r() * 60)}" r="1.6"/>`).join('');
      return { back: `<rect x="0" y="0" width="${W}" height="${H}" style="opacity:.4"/>`, front, light };
    },
    nido_de_dragones(r) {
      const s = K.SCENES.lair(r);
      return { ...s, front: s.front + `<path d="M520 30 q20 -18 40 0 q10 -6 20 0 q-10 4 -20 2 q-20 10 -40 -2 Z"/><path d="M540 30 l-10 -16 l18 12 Z"/>` };
    },
    abismo_marino(r) {
      let front = ''; for (let x = 240; x < W; x += 30 + r() * 30) { const h = 30 + r() * 50; front += `<path d="M${f(x - 5)} ${H} Q${f(x - 16)} ${f(H - h * 0.5)} ${f(x + 3)} ${f(H - h)} Q${f(x - 3)} ${f(H - h * 0.5)} ${f(x + 5)} ${H} Z"/>`; }
      front += `<ellipse cx="470" cy="56" rx="18" ry="10"/><path d="M486 52 q10 -14 18 -10" stroke-width="1.4" fill="none"/>`;
      const light = `<path d="M400 0 L460 0 L520 ${H} L340 ${H} Z" style="opacity:.12"/><circle cx="504" cy="42" r="3"/>` + stars(r, 10, 70);
      return { back: '', front, light };
    },
    // ---------- Tierras del medio y guaridas ----------
    picos_helados(r) {
      const b = peaks(r, 104, 50, 92, 4, true); const fr = peaks(r, 118, 20, 44, 6, false);
      let front = fr.d; for (let x = 270; x < W; x += 40 + r() * 30) front += K.spike(x, 14 + r() * 16, 8);
      front += `<ellipse cx="470" cy="${H - 34}" rx="11" ry="15"/><circle cx="470" cy="${H - 54}" r="8"/><path d="M459 ${H - 40} l-10 16 M481 ${H - 40} l10 16" stroke-width="6" stroke-linecap="round" fill="none"/><rect x="462" y="${H - 22}" width="6" height="22"/><rect x="473" y="${H - 22}" width="6" height="22"/>`;
      let snow = ''; for (let i = 0; i < 26; i++) snow += `<circle cx="${f(250 + r() * 390)}" cy="${f(r() * 100)}" r="${f(1 + r() * 1.4)}" style="fill:rgba(255,255,255,.7)"/>`;
      return { back: b.d, front, light: b.caps + snow };
    },
    fortaleza_caida(r) {
      let front = `<path d="M280 ${H} L280 ${H - 70} L290 ${H - 80} L300 ${H - 66} L312 ${H - 84} L322 ${H - 70} L322 ${H} Z"/>`;
      front += `<path d="M322 ${H} L322 ${H - 40} L360 ${H - 46} L380 ${H - 30} L420 ${H - 44} L440 ${H - 32} L480 ${H - 40} L480 ${H} Z"/>`;
      front += `<path d="M480 ${H} L480 ${H - 90} L492 ${H - 96} L500 ${H - 84} L512 ${H - 100} L522 ${H - 88} L530 ${H} Z"/>` + `<path d="M560 ${H} L570 ${H - 30} L600 ${H - 36} L620 ${H} Z"/>`;
      front += `<path d="M300 ${H - 84} v-20" stroke-width="2" fill="none"/><path d="M301 ${H - 104} h14 l-6 6 l8 4 h-16 Z"/>`;
      const light = `<path d="M400 ${H} q-2 -20 4 -30 q2 -10 8 -10 q6 0 8 10 q6 10 4 30 Z" style="fill:rgba(150,240,220,.5)"/><rect x="296" y="${H - 50}" width="6" height="10"/><rect x="502" y="${H - 64}" width="6" height="10"/>`;
      return { back: hills(r, 108, 12, 3), front, light };
    },
    trono_goblin(r) {
      let front = ''; for (let x = 200; x < W; x += 18 + r() * 16) front += K.stalactite(x, 12 + r() * 26, 10 + r() * 8);
      // montañas de cosas robadas y el trono de chatarra
      front += `<path d="M260 ${H} Q300 ${H - 30} 350 ${H}"/><path d="M540 ${H} Q580 ${H - 34} 630 ${H}"/>`;
      front += `<rect x="420" y="${H - 50}" width="60" height="50"/><path d="M414 ${H - 50} L426 ${H - 84} L436 ${H - 62} L450 ${H - 96} L464 ${H - 62} L474 ${H - 84} L486 ${H - 50} Z"/>`;
      front += `<path d="M300 ${H - 20} l10 -14 l6 8 M330 ${H - 14} l-6 -16" stroke-width="3" fill="none"/><path d="M580 ${H - 24} h20 v-10 h-20 Z"/>`;
      let light = `<path d="M440 ${H - 60} l3 -8 l4 5 l3 -8 l3 8 l4 -5 l3 8 Z"/>`;
      for (let i = 0; i < 14; i++) light += `<circle cx="${f((i % 2 ? 560 : 270) + r() * 70)}" cy="${f(H - 3 - r() * 16)}" r="2"/>`;
      return { back: `<rect x="240" y="0" width="${W - 240}" height="${H}"/>`, front, light };
    },
    nido_reina_arana(r) {
      let front = ''; const cx = 470; const cy = 50;
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; front += `<path d="M${cx} ${cy} L${f(cx + Math.cos(a) * 170)} ${f(cy + Math.sin(a) * 100)}" stroke-width="1" fill="none"/>`; }
      for (const rr of [20, 40, 62, 86]) { let d = ''; for (let i = 0; i <= 24; i++) { const a = i * Math.PI / 12; const k = i % 2 ? 0.9 : 1; d += `${i ? 'L' : 'M'}${f(cx + Math.cos(a) * rr * 1.6 * k)} ${f(cy + Math.sin(a) * rr * k)} `; } front += `<path d="${d}" stroke-width="1" fill="none"/>`; }
      front += `<path d="M${cx} 0 v32" stroke-width="1" fill="none"/><ellipse cx="${cx}" cy="48" rx="12" ry="15"/><circle cx="${cx}" cy="30" r="8"/>`;
      for (const s of [-1, 1]) for (let k = 0; k < 4; k++) front += `<path d="M${cx + s * 10} ${40 + k * 6} q${s * 18} -14 ${s * 30} ${-4 + k * 8}" stroke-width="3" fill="none"/>`;
      return { back: '', front: `<g style="opacity:.8">${front}</g>`, light: `<circle cx="${cx - 3}" cy="28" r="2" style="fill:rgba(255,60,90,.9)"/><circle cx="${cx + 3}" cy="28" r="2" style="fill:rgba(255,60,90,.9)"/><circle cx="${cx}" cy="32" r="1.6" style="fill:rgba(255,60,90,.9)"/>` };
    },
    corazon_bosque(r) {
      let front = '';
      for (const [x, d] of [[280, 1], [330, 1], [600, -1], [640, -1]]) front += `<path d="M${x - 6} ${H} Q${x} ${H - 50} ${x + d * 50} ${H - 100} L${x + d * 50 + 8} ${H - 96} Q${x + 6} ${H - 50} ${x + 6} ${H} Z"/><ellipse cx="${x + d * 50}" cy="${H - 98}" rx="30" ry="12"/>`;
      front += `<path d="M440 ${H} L446 ${H - 70} L494 ${H - 70} L500 ${H} Z"/><circle cx="470" cy="${H - 84}" r="36"/><circle cx="436" cy="${H - 72}" r="20"/><circle cx="504" cy="${H - 72}" r="20"/>`;
      front += `<path d="M440 ${H} l-20 0 l14 -10 Z M500 ${H} l20 0 l-14 -10 Z"/>`;
      return { back: hills(r, 104, 10, 3), front, light: `<circle cx="458" cy="${H - 46}" r="3"/><circle cx="482" cy="${H - 46}" r="3"/>` + Array.from({ length: 8 }, () => `<circle cx="${f(300 + r() * 320)}" cy="${f(H - 10 - r() * 60)}" r="1.6"/>`).join('') };
    },
    santuario_nueve_colas(r) {
      let front = `<rect x="300" y="${H - 64}" width="8" height="64"/><rect x="380" y="${H - 64}" width="8" height="64"/><path d="M280 ${H - 74} Q344 ${H - 66} 408 ${H - 74} L404 ${H - 64} L284 ${H - 64} Z"/><rect x="292" y="${H - 54}" width="104" height="5"/>`;
      front += `<rect x="450" y="${H - 40}" width="100" height="40"/><path d="M430 ${H - 38} Q500 ${H - 50} 570 ${H - 38} L556 ${H - 54} L444 ${H - 54} Z"/><path d="M460 ${H - 54} Q500 ${H - 64} 540 ${H - 54} L530 ${H - 70} L470 ${H - 70} Z"/>`;
      let light = ''; for (const [x, y] of [[330, H - 30], [600, H - 40], [420, H - 80], [520, H - 84], [470, H - 20]]) light += `<path d="M${x} ${y} q5 -8 0 -16 q-5 8 0 16 Z" style="fill:rgba(110,190,255,.9)"/>`;
      let back = ''; for (let i = 0; i < 5; i++) back += `<ellipse cx="${f(280 + r() * 340)}" cy="${f(70 + r() * 40)}" rx="${f(40 + r() * 30)}" ry="6"/>`;
      return { back, front, light };
    },
    fosa_leviatan(r) {
      let front = waves(H - 20, 4, 12, 0);
      front += `<path d="M300 ${H} Q360 ${H - 40} 440 ${H - 30} Q520 ${H - 20} 560 ${H - 44} Q590 ${H - 60} 620 ${H - 48} L612 ${H - 40} Q590 ${H - 48} 570 ${H - 32} Q520 ${H - 4} 440 ${H - 12} Q370 ${H - 20} 320 ${H} Z" style="opacity:.6"/>`;
      return { back: '', front, light: `<circle cx="608" cy="${H - 50}" r="2.4"/>` + stars(r, 6, 40) };
    },
    torre_archimago(r) {
      let front = `<path d="M440 ${H} L448 ${H - 96} L492 ${H - 96} L500 ${H} Z"/><path d="M440 ${H - 94} L470 ${H - 120} L500 ${H - 94} Z"/>`;
      for (const [x, y] of [[330, 80], [370, 60], [400, 40], [540, 46], [570, 66], [600, 86], [520, 26]]) front += `<rect x="${x}" y="${y}" width="26" height="6"/>`;
      let light = `<rect x="466" y="${H - 80}" width="8" height="10"/><rect x="466" y="${H - 50}" width="8" height="10"/><circle cx="470" cy="4" r="3"/>` + stars(r, 14, H);
      return { back: '', front, light };
    },
    cripta_lich(r) {
      let front = ''; for (let x = 260; x < W; x += 76) front += `<rect x="${x}" y="${H - 80}" width="16" height="80"/><rect x="${x - 4}" y="${H - 86}" width="24" height="6"/>`;
      front += `<rect x="410" y="${H - 26}" width="120" height="26"/><rect x="420" y="${H - 34}" width="100" height="8"/>`;
      const light = `<circle cx="470" cy="${H - 58}" r="10" style="fill:rgba(120,255,190,.4)"/><circle cx="470" cy="${H - 58}" r="5"/><rect x="462" y="${H - 34}" width="16" height="6" style="fill:rgba(120,255,190,.7)"/>` + [268, 344, 572, 648].map((x) => `<circle cx="${x}" cy="${H - 92}" r="3" style="fill:rgba(120,255,190,.8)"/>`).join('');
      return { back: '', front, light };
    },
    castillo_velmora(r) {
      let front = `<path d="M240 ${H} Q440 ${H - 60} ${W} ${H - 30} L${W} ${H} Z"/>`;
      front += crenWall(380, 560, H - 70) + keepTower(360, 30, 96) + keepTower(450, 36, 110).replace(/y="(-?[\d.]+)"/, 'y="$1"') + keepTower(550, 30, 90);
      front += `<path d="M357 ${H - 96} L375 ${H - 120} L393 ${H - 96} Z"/><path d="M547 ${H - 90} L565 ${H - 114} L583 ${H - 90} Z"/>`;
      return { back: '', front, light: `<circle cx="${f(300 + r() * 30)}" cy="26" r="13" style="fill:rgba(255,80,80,.75)"/><path d="M600 30 l8 4 l5 -3 l5 3 l8 -4" stroke-width="2" fill="none" style="stroke:rgba(0,0,0,.6)"/>` };
    },
    circulo_infernal(r) {
      let front = `<ellipse cx="460" cy="${H - 12}" rx="150" ry="14"/>`;
      let light = `<ellipse cx="460" cy="${H - 12}" rx="120" ry="9" fill="none" stroke-width="2" style="stroke:rgba(255,100,40,.85)"/><ellipse cx="460" cy="${H - 12}" rx="80" ry="6" fill="none" stroke-width="1.6" style="stroke:rgba(255,100,40,.7)"/>`;
      for (let i = 0; i < 7; i++) { const a = i * Math.PI * 2 / 7; const x = 460 + Math.cos(a) * 130; const y = H - 14 + Math.sin(a) * 10; front += `<rect x="${f(x - 3)}" y="${f(y - 22)}" width="6" height="22"/>`; light += `<path d="M${f(x)} ${f(y - 24)} q4 -6 0 -12 q-4 6 0 12 Z"/>`; }
      return { back: peaks(r, 110, 20, 40, 5, false).d, front, light };
    },
    lago_hidra(r) {
      let front = `<rect x="240" y="${H - 18}" width="${W - 240}" height="18"/>`;
      for (const [x, h, d] of [[420, 70, -1], [470, 90, 0], [520, 72, 1]]) front += `<path d="M${x - 8} ${H - 16} Q${x - 10 + d * 10} ${H - h * 0.6} ${x + d * 18} ${H - h} L${x + d * 18 + 10} ${H - h + 6} Q${x + 8 + d * 8} ${H - h * 0.5} ${x + 8} ${H - 16} Z"/><ellipse cx="${x + d * 18 + 6}" cy="${H - h}" rx="14" ry="8"/>`;
      for (let x = 260; x < 380; x += 8 + r() * 6) front += reed(x, 18 + r() * 20);
      let light = ''; for (const [x, h, d] of [[420, 70, -1], [470, 90, 0], [520, 72, 1]]) light += `<circle cx="${x + d * 18 + 10}" cy="${H - h - 2}" r="2"/>`;
      let back = ''; for (let i = 0; i < 6; i++) back += `<ellipse cx="${f(300 + r() * 320)}" cy="${f(40 + r() * 40)}" rx="16" ry="24"/>`;
      return { back, front, light };
    },
    grieta_balrog(r) {
      let front = `<path d="M240 ${H} L240 ${H - 30} L420 ${H - 40} L440 ${H} Z"/><path d="M500 ${H} L520 ${H - 44} L${W} ${H - 30} L${W} ${H} Z"/>`;
      front += `<path d="M470 ${H - 40} l-8 -22 l6 6 l2 -10 l2 10 l6 -6 l-8 22 Z"/><path d="M470 ${H - 50} L400 ${H - 90} L420 ${H - 60} L380 ${H - 54} L460 ${H - 40} Z"/><path d="M470 ${H - 50} L540 ${H - 90} L520 ${H - 60} L560 ${H - 54} L480 ${H - 40} Z"/><ellipse cx="470" cy="${H - 36}" rx="12" ry="16"/>`;
      const light = `<path d="M440 ${H} L452 ${H - 20} L446 ${H - 34} L470 ${H - 30} L494 ${H - 34} L488 ${H - 20} L500 ${H} Z"/><circle cx="466" cy="${H - 58}" r="2"/><circle cx="474" cy="${H - 58}" r="2"/>`;
      return { back: '', front, light };
    },
    cima_dragon(r) {
      const front = `<path d="M300 ${H} L470 ${H - 96} L640 ${H} Z"/><path d="M420 ${H - 70} q20 -20 50 -26 q30 6 50 26 q-20 -6 -50 -10 q-30 4 -50 10 Z"/>`;
      return { back: '', front, light: stars(r, 34, H - 30) + `<circle cx="560" cy="24" r="3"/><circle cx="330" cy="18" r="2.4"/>` };
    },
    trono_alamuerte(r) {
      let front = ''; for (let x = 200; x < W; x += 20 + r() * 16) front += K.stalactite(x, 14 + r() * 26, 12 + r() * 8);
      front += `<rect x="430" y="${H - 56}" width="80" height="56"/><path d="M424 ${H - 56} L440 ${H - 96} L456 ${H - 70} L470 ${H - 104} L484 ${H - 70} L500 ${H - 96} L516 ${H - 56} Z"/>`;
      let light = ''; for (const ln of [[260, 60, 300, 90, 290, 120], [580, 50, 600, 80, 590, 120], [340, 120, 370, 104, 400, 120]]) light += `<path d="M${ln[0]} ${ln[1]} L${ln[2]} ${ln[3]} L${ln[4]} ${ln[5]}" stroke-width="3" fill="none" style="stroke:rgba(255,100,30,.85)"/>`;
      light += `<circle cx="462" cy="${H - 40}" r="2.4"/><circle cx="478" cy="${H - 40}" r="2.4"/>`;
      return { back: '', front, light };
    },
    remolino_kraken(r) {
      let front = ''; for (let j = 0; j < 4; j++) { let d = ''; for (let i = 0; i <= 40; i++) { const a = j * 1.6 + i * 0.22; const rr = 110 - i * 2.5; d += `${i ? 'L' : 'M'}${f(470 + Math.cos(a) * rr * 1.5)} ${f(70 + Math.sin(a) * rr * 0.4)} `; } front += `<path d="${d}" stroke-width="3" fill="none"/>`; }
      for (const [x, d] of [[420, -1], [450, -1], [490, 1], [520, 1]]) front += `<path d="M${x} 74 q${d * 10} -30 ${d * -6} -54 q${d * -6} -6 ${d * -2} 6 q${d * 6} 20 ${d * 0} 48 Z"/>`;
      return { back: '', front: front + `<ellipse cx="470" cy="70" rx="24" ry="8"/>`, light: '' };
    },
    altar_cthulhu(r) {
      let front = `<path d="M420 ${H} L428 ${H - 90} L470 ${H - 110} L512 ${H - 90} L520 ${H} Z"/>`;
      for (let x = 260; x < W; x += 40 + r() * 30) if (x < 400 || x > 540) front += `<path d="M${x} ${H} q-12 -30 4 -60 q-2 30 8 60 Z"/>`;
      let light = `<circle cx="462" cy="${H - 76}" r="2.6"/><circle cx="478" cy="${H - 76}" r="2.6"/>`;
      for (let i = 0; i < 6; i++) light += `<rect x="${f(440 + (i % 3) * 22)}" y="${f(H - 50 + Math.floor(i / 3) * 18)}" width="8" height="3" style="fill:rgba(110,255,180,.7)"/>`;
      return { back: waves(H - 100, 3, 10, 0), front, light: light + stars(r, 6, 60) };
    },
    monte_titan(r) {
      const front = `<path d="M300 ${H} L360 ${H - 70} L470 ${H - 112} L580 ${H - 70} L640 ${H} Z"/><path d="M330 ${H} q20 -24 60 -14 l-10 14 Z"/><path d="M610 ${H} q-20 -24 -60 -14 l10 14 Z"/>`;
      return { back: peaks(r, 110, 30, 60, 4, false).d, front, light: `<ellipse cx="440" cy="${H - 66}" rx="6" ry="3"/><ellipse cx="500" cy="${H - 66}" rx="6" ry="3"/>` };
    },
    cubil_tarrasca(r) {
      let front = `<path d="M240 ${H} L250 ${H - 40} L290 ${H - 60} L330 ${H - 30} L340 ${H} Z"/><ellipse cx="480" cy="${H}" rx="130" ry="20"/>`;
      front += `<ellipse cx="480" cy="${H - 20}" rx="90" ry="44"/>`;
      for (let i = 0; i < 7; i++) { const x = 410 + i * 23; front += `<path d="M${x - 8} ${H - 52 + Math.abs(i - 3) * 6} L${x} ${H - 80 + Math.abs(i - 3) * 8} L${x + 8} ${H - 52 + Math.abs(i - 3) * 6} Z"/>`; }
      return { back: hills(r, 104, 18, 3), front, light: `<circle cx="${f(580)}" cy="26" r="14"/>` };
    },
    paso_bruma(r) {
      const front = `<path d="M240 ${H} L240 ${H - 100} L300 ${H - 110} L380 ${H - 40} L400 ${H} Z"/><path d="M${W} ${H} L${W} ${H - 110} L580 ${H - 100} L520 ${H - 40} L500 ${H} Z"/><rect x="446" y="${H - 30}" width="6" height="18"/><circle cx="449" cy="${H - 34}" r="4"/>`;
      let fog = ''; for (let i = 0; i < 6; i++) fog += `<ellipse cx="${f(280 + r() * 340)}" cy="${f(40 + i * 14)}" rx="${f(70 + r() * 60)}" ry="7"/>`;
      return { back: fog, front, light: `<circle cx="456" cy="${H - 26}" r="2.4"/>` };
    },
    bosque_petreo(r) {
      let front = '';
      for (let x = 260; x < W; x += 54 + r() * 20) { const h = 60 + r() * 40; front += `<rect x="${f(x - 6)}" y="${f(H - h)}" width="12" height="${f(h)}"/><path d="M${f(x)} ${f(H - h * 0.7)} l-22 -18 M${f(x)} ${f(H - h * 0.5)} l20 -20 M${f(x)} ${f(H - h)} l-6 -10 M${f(x)} ${f(H - h)} l8 -8" stroke-width="4" fill="none"/>`; }
      const light = `<circle cx="370" cy="${H - 44}" r="2.2"/><circle cx="378" cy="${H - 44}" r="2.2"/><circle cx="560" cy="${H - 70}" r="2.2"/><circle cx="568" cy="${H - 70}" r="2.2"/>`;
      return { back: hills(r, 106, 10, 3), front, light };
    },
    tundra_eterna(r) {
      let front = `<rect x="240" y="${H - 8}" width="${W - 240}" height="8"/>`;
      front += `<ellipse cx="540" cy="${H - 40}" rx="40" ry="26"/><circle cx="500" cy="${H - 46}" r="18"/><path d="M490 ${H - 36} q-10 20 4 32" stroke-width="7" fill="none"/>`;
      for (const x of [512, 528, 552, 568]) front += `<rect x="${x}" y="${H - 24}" width="9" height="20"/>`;
      for (let x = 280; x < 460; x += 40 + r() * 30) front += K.spike(x, 10 + r() * 14, 20);
      let light = ''; for (let i = 0; i < 3; i++) light += `<path d="M${260 + i * 10} ${20 + i * 10} Q450 ${-10 + i * 12} ${W} ${30 + i * 8}" stroke-width="4" fill="none" style="stroke:rgba(140,240,190,.35)"/>`;
      return { back: hills(r, 100, 10, 3), front, light };
    },
    cienaga_primordial(r) {
      let front = `<rect x="240" y="${H - 10}" width="${W - 240}" height="10"/>`;
      for (let x = 260; x < W; x += 60 + r() * 30) { const h = 60 + r() * 40; front += `<path d="M${f(x)} ${H} l0 ${f(-h)}" stroke-width="4" fill="none"/>`; for (let i = 0; i < 6; i++) { const y = H - h + i * 10; front += `<path d="M${f(x)} ${f(y)} q-14 0 -24 14 M${f(x)} ${f(y)} q14 0 24 14" stroke-width="2.4" fill="none"/>`; } }
      let light = ''; for (let i = 0; i < 8; i++) light += `<circle cx="${f(270 + r() * 360)}" cy="${f(H - 12 - r() * 6)}" r="${f(2 + r() * 3)}" fill="none" stroke-width="1.4" style="stroke:rgba(200,220,140,.7)"/>`;
      return { back: '', front, light };
    },
    ruinas_celestes(r) {
      let front = ''; for (let i = 0; i < 6; i++) { const x = 290 + i * 60 + r() * 10; const h = 40 + r() * 40; const y0 = H - 14 - h - r() * 10; front += `<rect x="${f(x - 7)}" y="${f(y0)}" width="14" height="${f(h)}"/><rect x="${f(x - 10)}" y="${f(y0 - 5)}" width="20" height="5"/><rect x="${f(x - 10)}" y="${f(y0 + h)}" width="20" height="5"/>`; }
      let back = ''; for (let i = 0; i < 4; i++) back += K.cloud(290 + i * 100 + r() * 20, 20 + r() * 20, 1);
      let light = ''; for (let i = 0; i < 6; i++) light += `<ellipse cx="${f(290 + i * 60 + 5)}" cy="${H - 4}" rx="12" ry="2" style="opacity:.5"/>`;
      return { back, front, light };
    },
    desierto_cristal(r) {
      let front = `<ellipse cx="380" cy="${H}" rx="150" ry="16"/><ellipse cx="580" cy="${H}" rx="110" ry="22"/>`;
      for (let x = 280; x < W; x += 30 + r() * 30) front += K.crystal(x, 20 + r() * 50, 12 + r() * 10);
      let light = ''; for (let i = 0; i < 10; i++) { const x = 280 + r() * 350; const y = H - 10 - r() * 60; light += `<path d="M${f(x)} ${f(y - 5)} v10 M${f(x - 5)} ${f(y)} h10" stroke-width="1.6" fill="none" style="stroke:rgba(255,255,255,.8)"/>`; }
      return { back: hills(r, 104, 14, 3), front, light: light + `<circle cx="470" cy="22" r="14"/>` };
    },
    abismo_sombras(r) {
      const front = `<path d="M240 ${H} L240 ${H - 30} L420 ${H - 40} L440 ${H} Z"/><path d="M520 ${H} L540 ${H - 46} L${W} ${H - 36} L${W} ${H} Z"/><path d="M440 ${H} L460 ${H - 60} L470 ${H - 120} L490 ${H - 60} L520 ${H} Z" style="opacity:.9"/>`;
      let light = ''; for (const [x, y] of [[470, 40], [478, 66], [464, 90], [300, 60], [600, 70]]) light += `<circle cx="${x - 3}" cy="${y}" r="1.8" style="fill:rgba(176,122,255,.9)"/><circle cx="${x + 3}" cy="${y}" r="1.8" style="fill:rgba(176,122,255,.9)"/>`;
      return { back: front + front, front: `<path d="M455 ${H} L466 ${H - 70} L470 ${H - 120} L478 ${H - 70} L490 ${H} Z"/>`, light };
    },
    cumbre_mundo(r) {
      const front = `<path d="M300 ${H} L470 ${H - 112} L640 ${H} Z"/><path d="M470 ${H - 112} v-8" stroke-width="2" fill="none"/><path d="M471 ${H - 120} h12 l-4 4 l4 4 h-12 Z"/>`;
      let back = ''; for (let i = 0; i < 5; i++) back += K.cloud(280 + i * 80 + r() * 20, 90 + r() * 16, 1.3);
      return { back: back + peaks(r, 110, 20, 50, 5, false).d, front, light: `<path d="M470 ${H - 112} l-14 24 l8 -4 l6 6 l6 -6 l8 4 Z"/>` + stars(r, 10, 40) };
    },
    fin_mundo(r) {
      let front = `<path d="M240 ${H} L240 ${H - 40} L470 ${H - 46} L478 ${H - 30} L466 ${H - 14} L474 ${H} Z"/>`;
      for (const [x, y, s] of [[510, H - 30, 10], [550, H - 12, 7], [590, H - 50, 5], [620, H - 20, 4]]) front += `<rect x="${x}" y="${y}" width="${s}" height="${s}" transform="rotate(20 ${x} ${y})"/>`;
      return { back: front + front, front: '', light: stars(r, 30, H).replace(/<circle cx="([\d.]+)"/g, (m, x) => (+x < 470 ? '<circle cx="-10"' : m)) };
    },
    // ---------- Tierras altas, cielo, espacio e infierno ----------
    nido_fenix(r) {
      let front = `<rect x="462" y="${H - 70}" width="16" height="70"/><path d="M470 ${H - 50} l-40 -20 M470 ${H - 40} l40 -26" stroke-width="5" fill="none"/><ellipse cx="470" cy="${H - 72}" rx="40" ry="9"/>`;
      for (let x = 280; x < W; x += 70) if (Math.abs(x - 470) > 50) front += `<rect x="${x - 5}" y="${H - 60}" width="10" height="60"/><path d="M${x} ${H - 44} l-16 -14" stroke-width="3" fill="none"/>`;
      const light = `<path d="M470 ${H - 80} L410 ${H - 116} L430 ${H - 92} L400 ${H - 90} L462 ${H - 76} Z"/><path d="M470 ${H - 80} L530 ${H - 116} L510 ${H - 92} L540 ${H - 90} L478 ${H - 76} Z"/><ellipse cx="470" cy="${H - 88}" rx="7" ry="12"/>`;
      return { back: hills(r, 108, 10, 3), front, light };
    },
    trono_escarcha(r) {
      let front = ''; for (let x = 270; x < W; x += 30 + r() * 20) front += K.crystal(x, 40 + r() * 60, 16 + r() * 8);
      front += `<rect x="440" y="${H - 50}" width="60" height="50"/><path d="M434 ${H - 50} L446 ${H - 80} L458 ${H - 60} L470 ${H - 92} L482 ${H - 60} L494 ${H - 80} L506 ${H - 50} Z"/>`;
      let snow = ''; for (let i = 0; i < 18; i++) snow += `<circle cx="${f(260 + r() * 380)}" cy="${f(r() * 110)}" r="1.4" style="fill:rgba(255,255,255,.7)"/>`;
      return { back: '', front, light: `<circle cx="464" cy="${H - 34}" r="2.4" style="fill:rgba(128,255,255,.9)"/><circle cx="476" cy="${H - 34}" r="2.4" style="fill:rgba(128,255,255,.9)"/>` + snow };
    },
    forja_primordial(r) {
      const front = `<path d="M300 ${H} L360 ${H - 96} L580 ${H - 96} L640 ${H} Z"/><rect x="380" y="${H - 112}" width="20" height="18"/><rect x="520" y="${H - 108}" width="16" height="14"/><rect x="290" y="${H - 18}" width="40" height="8"/><rect x="302" y="${H - 10}" width="16" height="10"/>`;
      const light = `<path d="M430 ${H} L430 ${H - 40} Q470 ${H - 76} 510 ${H - 40} L510 ${H} Z" style="opacity:.75"/><circle cx="460" cy="${H - 36}" r="3"/><circle cx="480" cy="${H - 36}" r="3"/>`;
      return { back: smokeK(390, H - 116, 4) + smokeK(528, H - 112, 3), front, light };
    },
    palacio_sombras(r) {
      let front = ''; const parts = [[330, 26, 60], [380, 30, 80], [430, 40, 104], [490, 30, 80], [540, 26, 60]];
      for (const [x, w, h] of parts) front += `<rect x="${x}" y="${H - h}" width="${w}" height="${h}"/><path d="M${x - 3} ${H - h} L${x + w / 2} ${H - h - w} L${x + w + 3} ${H - h} Z"/>`;
      return { back: '', front: `<g style="opacity:.55">${front}</g>`, light: `<path d="M434 ${H - 60} q8 6 16 0 M454 ${H - 60} q8 6 16 0" stroke-width="2" fill="none" style="stroke:rgba(190,160,255,.9)"/>` + stars(r, 10, 50) };
    },
    trono_vacio(r) {
      const front = `<ellipse cx="470" cy="${H - 26}" rx="130" ry="16"/><path d="M340 ${H - 26} L380 ${H} L560 ${H} L600 ${H - 26} Z"/><path d="M450 ${H - 30} L450 ${H - 80} L470 ${H - 92} L490 ${H - 80} L490 ${H - 30} Z"/>`;
      const light = [[400, 'rgba(160,112,255,.9)'], [440, 'rgba(255,112,192,.9)'], [500, 'rgba(112,224,255,.9)'], [540, 'rgba(255,224,112,.9)']].map(([x, c]) => `<ellipse cx="${x}" cy="${H - 24}" rx="7" ry="3" style="fill:${c}"/>`).join('') + stars(r, 26, H);
      return { back: '', front, light };
    },
    puertas_cielo(r) {
      let front = ''; for (let i = 0; i < 5; i++) front += K.cloud(330 + i * 34, H - 6 - i * 14, 1.1 - i * 0.08);
      front += `<rect x="470" y="10" width="8" height="56"/><rect x="530" y="10" width="8" height="56"/><path d="M466 12 Q504 -14 542 12" stroke-width="7" fill="none"/>`;
      return { back: '', front, light: `<rect x="478" y="14" width="52" height="52"/>` };
    },
    salones_luz(r) {
      let light = ''; for (let x = 380; x < W; x += 50) light += `<rect x="${x}" y="0" width="14" height="${H - 8}" style="opacity:.45"/>`;
      const front = `<path d="M240 ${H} L270 ${H - 10} L${W} ${H - 10} L${W} ${H} Z"/>` + Array.from({ length: 8 }, (_, i) => `<rect x="${286 + i * 50}" y="${H - 14}" width="22" height="4"/>`).join('');
      return { back: '', front, light: light + `<circle cx="470" cy="40" r="16"/>` };
    },
    empireo(r) {
      let light = ''; const cx = 470; const cy = 58;
      light += `<circle cx="${cx}" cy="${cy}" r="44" fill="none" stroke-width="5" style="stroke:rgba(255,180,60,.8)"/><ellipse cx="${cx}" cy="${cy}" rx="44" ry="16" fill="none" stroke-width="4" style="stroke:rgba(255,210,90,.7)" transform="rotate(40 ${cx} ${cy})"/>`;
      for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; light += `<ellipse cx="${f(cx + Math.cos(a) * 44)}" cy="${f(cy + Math.sin(a) * 44)}" rx="5" ry="3.4" style="fill:#fff"/><circle cx="${f(cx + Math.cos(a) * 44)}" cy="${f(cy + Math.sin(a) * 44)}" r="1.6" style="fill:#3a6ad8"/>`; }
      const front = `<path d="M${cx} ${cy} L${cx - 110} ${cy - 30} L${cx - 70} ${cy + 10} Z"/><path d="M${cx} ${cy} L${cx + 110} ${cy - 30} L${cx + 70} ${cy + 10} Z"/>`;
      return { back: '', front: `<g style="opacity:.4">${front}</g>`, light };
    },
    camino_estrellas(r) {
      const back = `<path d="M330 ${H} L520 0 L540 0 L420 ${H} Z"/>`;
      let light = ''; for (let i = 0; i < 40; i++) { const t = r(); light += `<circle cx="${f(330 + 190 * t + 50 * (1 - t) + r() * 40)}" cy="${f(H - t * H)}" r="${f(0.8 + r())}"/>`; }
      return { back, front: peaks(r, 120, 10, 30, 5, false).d, light: light + stars(r, 20, H) };
    },
    luna_rota(r) {
      let front = ''; for (const [x, y, s] of [[420, 40, 34], [500, 54, 26], [450, 90, 20], [560, 30, 16], [360, 80, 14]]) front += `<path d="M${x - s} ${y} L${x - s * 0.3} ${y - s * 0.8} L${x + s * 0.7} ${y - s * 0.6} L${x + s} ${y + s * 0.2} L${x + s * 0.2} ${y + s * 0.8} L${x - s * 0.8} ${y + s * 0.6} Z"/>`;
      return { back: '', front: `<g style="opacity:.75">${front}</g>`, light: stars(r, 30, H) + `<circle cx="470" cy="66" r="2" style="fill:rgba(128,255,160,.9)"/>` };
    },
    nave_nodriza(r) {
      const front = `<ellipse cx="470" cy="40" rx="190" ry="26"/><ellipse cx="470" cy="22" rx="70" ry="18"/>`;
      let light = ''; for (let i = 0; i < 12; i++) light += `<circle cx="${300 + i * 30}" cy="44" r="3" style="fill:${i % 2 ? 'rgba(128,255,160,.9)' : 'rgba(255,90,90,.9)'}"/>`;
      light += `<path d="M440 64 L500 64 L540 ${H} L400 ${H} Z" style="fill:rgba(160,255,190,.25)"/>`;
      return { back: '', front, light: light + stars(r, 16, H) };
    },
    rio_estigia(r) {
      let front = `<path d="M240 ${H} L240 ${H - 50} L300 ${H - 40} L330 ${H - 20} L330 ${H} Z"/><path d="M${W} ${H} L${W} ${H - 60} L590 ${H - 46} L560 ${H - 20} L560 ${H} Z"/>`;
      front += `<path d="M410 ${H - 24} L510 ${H - 24} L496 ${H - 12} L424 ${H - 12} Z"/><path d="M450 ${H - 24} L456 ${H - 70} L470 ${H - 78} L480 ${H - 66} L478 ${H - 24} Z"/><path d="M490 ${H - 90} L500 ${H - 4}" stroke-width="2" fill="none"/><path d="M450 ${H - 60} l-20 -6 v14" stroke-width="2" fill="none"/>`;
      return { back: `<rect x="240" y="${H - 22}" width="${W - 240}" height="22"/>`, front, light: `<rect x="426" y="${H - 54}" width="8" height="9" rx="2"/>` };
    },
    circulo_pecados(r) {
      let front = ''; for (let i = 0; i < 7; i++) front += `<ellipse cx="470" cy="${H - 6 + i * 0}" rx="${180 - i * 24}" ry="${30 - i * 4}" fill="none" stroke-width="5"/>`;
      let light = ''; for (let i = 0; i < 7; i++) light += `<circle cx="${470 + (180 - i * 24)}" cy="${H - 6}" r="3"/><circle cx="${470 - (180 - i * 24)}" cy="${H - 6}" r="3"/>`;
      return { back: '', front: `<g transform="translate(0 -14)">${front}</g>`, light: `<g transform="translate(0 -14)">${light}</g>` };
    },
    ciudad_dite(r) {
      let front = crenWall(270, W, H - 44) + keepTower(300, 30, 84) + keepTower(420, 36, 100) + keepTower(540, 30, 90);
      let light = `<rect x="270" y="${H - 44}" width="${W - 270}" height="3"/>` + `<path d="M454 ${H} v-20 a14 14 0 0 1 28 0 v20 Z"/>`;
      for (const x of [312, 435, 552]) light += `<rect x="${x}" y="${H - 72}" width="6" height="9"/>`;
      return { back: smokeK(315, H - 100, 4) + smokeK(438, H - 116, 4) + smokeK(555, H - 106, 3), front, light };
    },
    cuna_sol(r) {
      let light = `<circle cx="470" cy="56" r="46"/>`;
      for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; light += `<path d="M${f(470 + Math.cos(a) * 54)} ${f(56 + Math.sin(a) * 54)} L${f(470 + Math.cos(a) * 74)} ${f(56 + Math.sin(a) * 74)}" stroke-width="3" fill="none" style="stroke:rgba(255,220,120,.7)"/>`; }
      const front = `<path d="M430 54 L510 54 L500 74 L440 74 Z"/><path d="M432 80 Q470 92 508 80" stroke-width="3" fill="none"/>`;
      return { back: '', front, light };
    },
    nucleo_colmena(r) {
      const front = `<rect x="420" y="16" width="100" height="16"/><rect x="420" y="${H - 18}" width="100" height="18"/><path d="M300 ${H} L300 40 L420 26 M640 ${H} L640 40 L520 26" stroke-width="6" fill="none"/>`;
      const light = `<rect x="428" y="32" width="84" height="${H - 50}" style="fill:rgba(64,255,128,.22)"/><ellipse cx="470" cy="62" rx="22" ry="16" style="fill:rgba(240,160,176,.85)"/><path d="M470 78 v20" stroke-width="3" style="stroke:rgba(240,160,176,.85)" fill="none"/>`;
      return { back: '', front, light };
    },
    trono_satanas(r) {
      let front = ''; for (let x = 240; x < W; x += 30) if (Math.abs(x - 470) > 50) front += K.spike(x, 30 + r() * 40, 18);
      front += `<rect x="430" y="${H - 70}" width="80" height="70"/><path d="M430 ${H - 70} L410 ${H - 110} L440 ${H - 80} Z M510 ${H - 70} L530 ${H - 110} L500 ${H - 80} Z"/>`;
      for (const x of [440, 470, 500]) front += `<circle cx="${x}" cy="${H - 76}" r="8"/>`;
      let light = `<circle cx="462" cy="${H - 46}" r="2.6" style="fill:rgba(255,50,50,.95)"/><circle cx="478" cy="${H - 46}" r="2.6" style="fill:rgba(255,50,50,.95)"/>`;
      for (let x = 250; x < W; x += 36) light += K.flame(x, 14 + r() * 16);
      return { back: '', front, light };
    },
    sueno_esmeralda(r) {
      let front = ''; for (let x = 270; x < W; x += 66) if (Math.abs(x - 470) > 60) front += roundTree(x, 50 + r() * 20, 20);
      front += `<ellipse cx="470" cy="${H - 14}" rx="60" ry="14"/><path d="M430 ${H - 22} L460 ${H - 70} L480 ${H - 22} Z"/><path d="M466 ${H - 22} L500 ${H - 60} L512 ${H - 18} Z"/><ellipse cx="410" cy="${H - 16}" rx="16" ry="10"/>`;
      let light = ''; for (let i = 0; i < 16; i++) light += `<circle cx="${f(260 + r() * 370)}" cy="${f(10 + r() * 80)}" r="${f(1.4 + r() * 2)}" style="fill:rgba(160,255,210,.8)"/>`;
      return { back: hills(r, 104, 12, 3), front, light };
    },
    cumbre_tormenta(r) {
      let back = ''; for (let i = 0; i < 5; i++) back += K.cloud(280 + i * 80 + r() * 20, 14 + r() * 10, 1.6);
      const front = `<path d="M330 ${H} L470 ${H - 70} L610 ${H} Z"/><path d="M470 ${H - 70} L410 ${H - 100} L440 ${H - 78} L400 ${H - 74} L466 ${H - 66} Z"/><path d="M470 ${H - 70} L530 ${H - 100} L500 ${H - 78} L540 ${H - 74} L474 ${H - 66} Z"/>`;
      const bolt = (x) => `<path d="M${x} 20 l-10 22 h10 l-12 28" stroke-width="2.6" fill="none" style="stroke:rgba(255,240,128,.95)"/>`;
      return { back, front, light: bolt(560) + bolt(620) + bolt(400) };
    },
    linde_sueno(r) {
      let front = ''; for (let x = 270; x < 450; x += 40 + r() * 20) front += deadTree(x, 50 + r() * 20, r);
      for (let x = 480; x < W; x += 56) front += roundTree(x, 50 + r() * 20, 18);
      let back = ''; for (let i = 0; i < 5; i++) back += `<ellipse cx="${f(300 + r() * 320)}" cy="${f(H - 20 - r() * 40)}" rx="70" ry="6"/>`;
      let light = ''; for (let i = 0; i < 10; i++) light += `<circle cx="${f(480 + r() * 150)}" cy="${f(20 + r() * 80)}" r="2" style="fill:rgba(160,255,210,.85)"/>`;
      return { back, front, light };
    },
    picos_dragon(r) {
      const b = peaks(r, 104, 50, 92, 4, false); const fr = peaks(r, 118, 20, 50, 5, false);
      const front = fr.d + `<path d="M440 22 q20 -16 40 0 q10 -6 20 0 q-10 4 -20 2 q-20 10 -40 -2 Z"/><path d="M460 22 l-10 -16 l18 12 Z"/>`;
      let light = ''; for (const [x, y] of [[330, 90], [420, 100], [560, 96]]) light += `<path d="M${x} ${y} l6 10 l-4 8" stroke-width="2" fill="none" style="stroke:rgba(255,120,40,.85)"/>`;
      return { back: b.d + smokeK(330, 40, 3) + smokeK(600, 30, 3), front, light };
    },
    // ---------- El Pasado, el Futuro y la Isla ----------
    grieta_pasado(r) {
      const front = keepTower(440, 60, 60) + crenWall(300, 440, H - 30);
      const light = `<path d="M470 0 L452 24 L462 32 L446 50 L466 60 L470 66 L474 60 L494 50 L478 32 L488 24 Z" style="fill:rgba(120,220,80,.75)"/>` + `<path d="M466 30 q-10 -6 -14 -16 M474 36 q8 -6 14 -14" stroke-width="2" fill="none" style="stroke:rgba(30,90,20,.9)"/>`;
      return { back: hills(r, 106, 12, 3), front, light };
    },
    grieta_futuro(r) {
      const front = `<path d="M240 ${H} L240 ${H - 20} L330 ${H - 36} L400 ${H - 16} L540 ${H - 40} L${W} ${H - 18} L${W} ${H} Z"/>`;
      let light = `<path d="M470 0 L450 26 L460 36 L444 56 L464 72 L470 84 L476 72 L496 56 L480 36 L490 26 Z" style="fill:rgba(64,224,255,.6)"/>`;
      for (const [x, y] of [[466, 30], [474, 46], [462, 60]]) light += `<circle cx="${x}" cy="${y}" r="2" style="fill:rgba(255,64,64,.95)"/>`;
      return { back: '', front, light };
    },
    campamento_ambar(r) {
      let front = ''; for (const [x, w] of [[300, 70], [400, 56], [560, 64]]) { front += `<path d="M${x} ${H} L${x + w / 2} ${H - 50} L${x + w} ${H} Z"/>`; for (let i = 1; i < 4; i++) front += `<path d="M${x + i * w / 4} ${H} q${(w / 2 - i * w / 4) * 0.4} -40 ${w / 2 - i * w / 4} -54" stroke-width="2.4" fill="none"/>`; }
      front += `<rect x="506" y="${H - 50}" width="8" height="50"/>`;
      const light = `<ellipse cx="510" cy="${H - 60}" rx="11" ry="13" style="fill:rgba(255,160,32,.85)"/>` + K.flame(480, 22);
      return { back: hills(r, 104, 14, 3), front, light };
    },
    selva_helechos(r) {
      let front = ''; for (let x = 250; x < W; x += 34 + r() * 20) { const h = 60 + r() * 50; front += `<path d="M${f(x)} ${H} q4 ${f(-h * 0.6)} ${f(16 + r() * 10)} ${f(-h)}" stroke-width="3" fill="none"/>`; for (let i = 1; i < 8; i++) { const t = i / 8; const xx = x + 18 * t * t; const y = H - h * t; front += `<path d="M${f(xx)} ${f(y)} l-14 8 M${f(xx)} ${f(y)} l14 8" stroke-width="2.4" fill="none"/>`; } }
      front += `<ellipse cx="450" cy="${H - 26}" rx="16" ry="8"/><path d="M462 ${H - 30} l14 -16 l8 2 l-12 18 Z"/><path d="M436 ${H - 26} l-20 6" stroke-width="5" fill="none"/>`;
      return { back: '', front, light: `<circle cx="478" cy="${H - 44}" r="2"/>` };
    },
    pantano_brea(r) {
      let front = `<rect x="240" y="${H - 12}" width="${W - 240}" height="12"/>`;
      for (let i = 0; i < 5; i++) front += `<path d="M${380 + i * 16} ${H - 10} q-4 -30 14 -46" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      front += `<ellipse cx="520" cy="${H - 18}" rx="20" ry="12"/><path d="M506 ${H - 10} q-20 -10 -24 8" stroke-width="6" fill="none"/>`;
      let light = ''; for (let i = 0; i < 9; i++) light += `<circle cx="${f(260 + r() * 370)}" cy="${f(H - 14 - r() * 6)}" r="${f(2 + r() * 3)}" fill="none" stroke-width="1.4" style="stroke:rgba(160,150,150,.7)"/>`;
      return { back: '', front, light };
    },
    valle_volcanes(r) {
      let back = ''; let light = '';
      for (const [x, h] of [[330, 70], [480, 96], [600, 60]]) { back += `<path d="M${x - 70} ${H} L${x - 10} ${H - h} L${x + 10} ${H - h} L${x + 70} ${H} Z"/>`; light += `<ellipse cx="${x}" cy="${H - h}" rx="10" ry="3"/><circle cx="${x - 4}" cy="${H - h - 10}" r="2"/>`; }
      let front = ''; for (const [x, s] of [[400, 1], [540, 0.8]]) front += `<ellipse cx="${x}" cy="${H - 24 * s}" rx="${26 * s}" ry="${14 * s}"/><path d="M${x + 20 * s} ${H - 30 * s} q${12 * s} -30 ${24 * s} -40" stroke-width="${7 * s}" fill="none"/><path d="M${x - 22 * s} ${H - 22 * s} q-${14 * s} 6 -${24 * s} 14" stroke-width="${5 * s}" fill="none"/><rect x="${x - 16 * s}" y="${H - 14 * s}" width="${7 * s}" height="${14 * s}"/><rect x="${x + 8 * s}" y="${H - 14 * s}" width="${7 * s}" height="${14 * s}"/>`;
      return { back: back + back, front, light };
    },
    nido_tirano(r) {
      let front = `<ellipse cx="480" cy="${H - 40}" rx="40" ry="22"/><path d="M440 ${H - 42} q-50 10 -80 34" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M510 ${H - 54} q16 -20 24 -40" stroke-width="16" fill="none"/><ellipse cx="548" cy="${H - 98}" rx="26" ry="14"/><rect x="460" y="${H - 22}" width="12" height="22"/><rect x="494" y="${H - 22}" width="12" height="22"/>`;
      for (let i = 0; i < 4; i++) front += `<rect x="${f(280 + i * 30 + r() * 10)}" y="${H - 6}" width="22" height="4" rx="2" transform="rotate(${f(-20 + r() * 40)} ${300 + i * 30} ${H - 4})"/>`;
      const light = `<circle cx="556" cy="${H - 102}" r="2.4"/><path d="M528 ${H - 110} l3 -10 l5 6 l4 -10 l4 10 l5 -6 l3 10 Z"/>`;
      return { back: '', front, light };
    },
    refugio_resistencia(r) {
      let front = `<path d="M240 ${H} L240 ${H - 50} Q300 ${H - 110} 470 ${H - 106} Q600 ${H - 104} ${W} ${H - 60} L${W} ${H} Z"/>`;
      const hole = `<path d="M400 ${H} L400 ${H - 40} Q470 ${H - 100} 540 ${H - 40} L540 ${H} Z"/>`;
      let junk = `<path d="M400 ${H} L412 ${H - 26} L440 ${H - 36} L456 ${H - 20} L480 ${H - 40} L500 ${H - 24} L528 ${H - 30} L540 ${H} Z"/>`;
      return { back: front + front, front: hole + junk, light: `<rect x="462" y="${H - 66}" width="8" height="8"/><path d="M430 ${H - 50} q40 -14 80 0" stroke-width="2" fill="none" style="stroke:rgba(255,200,96,.6)"/>` };
    },
    ciudad_ruinas(r) {
      let front = ''; let light = '';
      for (let x = 250; x < W; x += 40 + r() * 16) { const h = 40 + r() * 70; const w = 26 + r() * 10; front += `<path d="M${f(x)} ${H} L${f(x)} ${f(H - h)} L${f(x + w * 0.4)} ${f(H - h + 10)} L${f(x + w * 0.7)} ${f(H - h - 4)} L${f(x + w)} ${f(H - h + 8)} L${f(x + w)} ${H} Z"/>`; }
      front += `<ellipse cx="540" cy="24" rx="16" ry="5"/><path d="M520 22 h40" stroke-width="2" fill="none"/>`;
      light += `<path d="M532 28 L548 28 L570 ${H} L510 ${H} Z" style="fill:rgba(128,224,255,.2)"/><circle cx="540" cy="27" r="2.4" style="fill:rgba(255,64,48,.95)"/>`;
      return { back: '', front, light };
    },
    fabrica_infinita(r) {
      const s = K.SCENES.factory(r);
      let front = s.front + `<rect x="250" y="${H - 14}" width="${W - 250}" height="5"/>`;
      for (let x = 270; x < W; x += 40) front += `<rect x="${x}" y="${H - 26}" width="12" height="12"/>`;
      let light = s.light; for (let i = 0; i < 10; i++) light += `<circle cx="${f(300 + r() * 320)}" cy="${f(H - 30 - r() * 20)}" r="1.4"/>`;
      return { ...s, front, light };
    },
    torre_datos(r) {
      const front = `<path d="M450 ${H} L462 6 L470 0 L478 6 L490 ${H} Z"/>` + K.SCENES.machine(r).front.replace(/<rect x="(4[3-9]\d|50\d)[^>]*>/g, '');
      let light = ''; for (let y = 14; y < H; y += 10) light += `<rect x="467" y="${y}" width="6" height="3" style="fill:rgba(64,224,255,.9)"/>`;
      light += `<circle cx="470" cy="3" r="2.6" style="fill:rgba(255,64,48,.95)"/>`;
      return { back: K.cloud(380, 30, 1.4) + K.cloud(560, 40, 1.2), front, light };
    },
    nucleo_omega(r) {
      const front = `<ellipse cx="470" cy="60" rx="70" ry="54" fill="none" stroke-width="10"/><rect x="240" y="${H - 10}" width="${W - 240}" height="10"/>` + Array.from({ length: 8 }, (_, i) => `<path d="M${f(470 + Math.cos(i * Math.PI / 4) * 76)} ${f(60 + Math.sin(i * Math.PI / 4) * 60)} L${f(470 + Math.cos(i * Math.PI / 4) * 120)} ${f(60 + Math.sin(i * Math.PI / 4) * 90)}" stroke-width="4" fill="none"/>`).join('');
      const light = `<circle cx="470" cy="60" r="20" style="fill:rgba(255,32,32,.85)"/><circle cx="470" cy="60" r="8" style="fill:rgba(255,200,200,.95)"/>`;
      return { back: '', front, light };
    },
    mar_niebla(r) {
      let back = ''; for (let i = 0; i < 7; i++) back += `<ellipse cx="${f(270 + r() * 360)}" cy="${f(30 + i * 12)}" rx="${f(60 + r() * 60)}" ry="7"/>`;
      const front = `<g style="opacity:.5">${ship(430, 1.1)}</g>` + waves(H - 10, 4, 10, -10);
      return { back: back + back, front, light: `<circle cx="452" cy="${H - 22}" r="2.4" style="fill:rgba(160,255,208,.9)"/><circle cx="476" cy="${H - 22}" r="2.4" style="fill:rgba(160,255,208,.9)"/>` };
    },
    aldea_muralla(r) {
      let front = `<rect x="260" y="6" width="${W - 260}" height="${H - 30}" style="opacity:.6"/>`;
      front += `<path d="M440 ${H - 24} L440 40 Q470 18 500 40 L500 ${H - 24} Z"/>`;
      front += waves(H - 10, 4, 10, -10);
      for (const [x, w] of [[290, 44], [350, 38], [540, 46], [600, 36]]) { const hs = house(x, w, 24, r); front += hs.body.replace(/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"\/>/, (m, a, b, c, d) => `<rect x="${a}" y="${+b - 12}" width="${c}" height="${d}"/>`); front += `<rect x="${x + 4}" y="${H - 14}" width="3" height="14"/><rect x="${x + w - 7}" y="${H - 14}" width="3" height="14"/>`; }
      return { back: '', front, light: `<rect x="464" y="60" width="12" height="16" rx="2"/>` };
    },
    selva_colosal(r) {
      let front = ''; for (const [x, w] of [[280, 46], [400, 60], [560, 52]]) front += `<rect x="${x}" y="0" width="${w}" height="${H}"/><path d="M${x - 10} ${H} q${w / 2 + 10} -20 ${w + 20} 0 Z"/>`;
      front += `<path d="M340 0 q20 40 -4 80 M470 0 q-14 30 10 60" stroke-width="3" fill="none"/>`;
      front += `<ellipse cx="500" cy="${H - 4}" rx="24" ry="5" style="opacity:.7"/>`;
      let back = ''; for (let x = 260; x < W; x += 60) back += `<circle cx="${x}" cy="10" r="34"/>`;
      return { back, front, light: '' };
    },
    cienaga_huesos(r) {
      let front = `<rect x="240" y="${H - 14}" width="${W - 240}" height="14"/>`;
      for (let i = 0; i < 6; i++) { const x = 300 + i * 54; front += `<path d="M${x} ${H - 12} Q${x + 6} ${H - 80} ${x + 40} ${H - 96}" stroke-width="7" fill="none" stroke-linecap="round"/>`; }
      front += `<path d="M290 ${H - 14} L${W} ${H - 14}" stroke-width="6" fill="none"/><ellipse cx="600" cy="${H - 22}" rx="26" ry="16"/>`;
      return { back: `<rect x="240" y="${H - 50}" width="${W - 240}" height="12" rx="6"/>`, front, light: `<circle cx="594" cy="${H - 26}" r="3" style="fill:rgba(0,0,0,.6)"/><circle cx="608" cy="${H - 26}" r="3" style="fill:rgba(0,0,0,.6)"/>` };
    },
    crater_luminoso(r) {
      const back = `<path d="M300 ${H} L420 40 L540 40 L640 ${H} Z"/>`;
      let light = ''; for (let i = 0; i < 9; i++) light += `<ellipse cx="${f(430 + r() * 100)}" cy="${f(46 + r() * 10)}" rx="3" ry="5" style="fill:rgba(192,255,96,.9)"/>`;
      for (let i = 0; i < 6; i++) { const x = 450 + r() * 170; const y = 10 + r() * 24; light += `<path d="M${f(x - 5)} ${f(y - 3)} L${f(x)} ${f(y)} L${f(x + 5)} ${f(y - 3)}" stroke-width="2" fill="none" style="stroke:rgba(192,255,96,.9)"/>`; }
      return { back: back + back, front: `<ellipse cx="480" cy="42" rx="62" ry="6"/>`, light: light + stars(r, 10, 40) };
    },
    costa_titanes(r) {
      let front = `<rect x="240" y="${H - 10}" width="${W - 240}" height="10"/>`;
      for (const [x, s] of [[360, 1], [520, 1.3], [620, 0.7]]) { front += `<ellipse cx="${x}" cy="${H - 30}" rx="${44 * s}" ry="${20 * s}"/>`; }
      front += `<ellipse cx="582" cy="${H - 34}" rx="10" ry="7"/>`;
      return { back: waves(H - 36, 4, 10, 0), front, light: `<circle cx="586" cy="${H - 36}" r="2.4"/>` };
    },
    cumbre_simio(r) {
      const back = `<path d="M300 ${H} Q320 ${H - 90} 470 ${H - 96} Q620 ${H - 90} 640 ${H} Z"/>`;
      const front = `<ellipse cx="430" cy="${H - 50}" rx="18" ry="20"/><ellipse cx="510" cy="${H - 50}" rx="18" ry="20"/><path d="M460 ${H - 22} L470 ${H - 40} L480 ${H - 22} Z"/>` + Array.from({ length: 6 }, (_, i) => `<rect x="${438 + i * 12}" y="${H - 14}" width="8" height="14"/>`).join('') + `<ellipse cx="470" cy="${H - 108}" rx="14" ry="10"/><circle cx="470" cy="${H - 120}" r="7"/><path d="M458 ${H - 110} l-14 -10 M482 ${H - 110} l14 -10" stroke-width="6" fill="none" stroke-linecap="round"/>`;
      return { back: back + back, front, light: '' };
    },
    bahia_abismo(r) {
      let front = waves(H - 30, 4, 10, 0) + `<path d="M250 ${H - 30} L300 ${H - 40} L330 ${H - 30} Z"/>`;
      let ring = ''; for (const [rx, ry] of [[150, 26], [110, 18], [70, 11]]) ring += `<ellipse cx="480" cy="${H - 4}" rx="${rx}" ry="${ry}"/>`;
      return { back: '', front: front + `<g style="opacity:.55">${ring}</g>`, light: `<circle cx="470" cy="${H - 6}" r="2.4"/><circle cx="490" cy="${H - 6}" r="2.4"/>` };
    },
  };

  A.Scenes.addById(S);
})(window.Aventurs);
