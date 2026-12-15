/* ============================================================
   Aventurs — La silueta propia de cada lugar (v3.91.0)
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
  };

  A.Scenes.addById(S);
})(window.Aventurs);
