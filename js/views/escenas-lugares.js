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
  const { W, H, f, hills, peaks, house, roundTree, stars, waves } = K;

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
  };

  A.Scenes.addById(S);
})(window.Aventurs);
