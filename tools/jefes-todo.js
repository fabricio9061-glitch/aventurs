/* ============================================================
   Aventurs — Jefes contra un héroe con todo (v3.253.0)

   Anibal: "las simulaciones con pociones, mascotas y todo eso, porque si no arrojan datos erróneos".
   Cada jefe contra 6 razas con 3 pociones de su nivel, el mejor accesorio de su nivel,
   arma y armadura con la forja al tope y una mascota épica (grifo). Meta: 50-75% de victorias
   con el héroe del MISMO nivel del jefe.

   Uso:  node tools/jefes-todo.js [--peleas=20] [--mas=0] [--jefes=hidra,kraken] [--mascota=grifo|no]
         [--pociones=3] [--forja=tope|0] [--accesorio=0] [--json]
   ============================================================ */
'use strict';
const S = require('./simulador.js');
const args = Object.fromEntries(process.argv.slice(2).map((a) => { const m = /^--([^=]+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] == null ? true : m[2]] : [a, true]; }));
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const G = S.createGame(); const { A } = G;
const RAZAS = args.razas ? String(args.razas).split(',') : ['orco', 'humano', 'gnomo', 'elfo', 'enano', 'hada'];
const F = +(args.peleas || 20), MAS = +(args.mas || 0), PET = args.mascota || 'grifo', POC = args.pociones != null ? +args.pociones : 3;
const FORJA = args.forja != null ? args.forja : 'tope', ACC = args.accesorio !== '0';
const SOLO = args.jefes ? String(args.jefes).split(',') : null;
const accs = A.Data.items.filter((i) => i.subtype === 'accessory' && i.acc);
const sc = (a) => { const x = a.acc; return (x.defense || 0) * 3 + (x.armor || 0) * 3 + (x.precision || 0) * 2 + (x.damage || 0) * 3 + (x.lifesteal || 0) * 20 + (x.regen || 0) * 1.5 + (x.double || 0) * 15; };
const out = {};
for (const b of A.Data.enemies.filter((e) => e.category === 'boss' && (!SOLO || SOLO.includes(e.id))).sort((x, y) => x.tier - y.tier)) {
  const lvl = Math.min(A.Progression.MAX_LEVEL, b.tier + MAS);
  const acc = accs.filter((a) => (a.tier || 1) <= lvl).sort((x, y) => sc(y) - sc(x))[0];
  let win = 0, n = 0;
  for (const r of RAZAS) for (let k = 0; k < F; k++) {
    G.GameMath.random = mulberry32((k + 1) * 7919 + b.tier * 31 + 2);
    const p = S.newCharacter(G, r, { level: lvl, potions: POC, mejora: FORJA, pet: PET === 'no' ? null : (GG) => GG.A.Tame.createPet(GG.A.Data.getById('enemies', PET), lvl) });
    if (acc && ACC) { p.equipment.accessory = acc.id; if (!p.inventory.some((s) => s.itemId === acc.id)) p.inventory.push({ itemId: acc.id, qty: 1 }); }
    A.Combat.start({ enemies: [S.spawn(G, b.id)] });
    let s = 0;
    while (s++ < 3000) { G.drain(); const c = A.State.combat; if (!c || c.result) break; const cur = c.initiative[c.currentActorIdx]; if (!cur || cur.kind !== 'player') continue; S.playerAI(G); }
    const c = A.State.combat; n++; if (c && c.result === 'victory') win++; if (c) A.Combat.finish();
  }
  out[b.id] = [b.name, b.tier, Math.round((win / n) * 100)];
  if (!args.json) console.log(`${b.name.slice(0, 26).padEnd(26)} nv${String(b.tier).padStart(2)}  gana ${String(out[b.id][2]).padStart(3)}%`);
}
if (args.json) console.log(JSON.stringify(out));
else { const v = Object.values(out).map((x) => x[2]); console.log(`Promedio ${Math.round(v.reduce((a, b) => a + b, 0) / v.length)}% · bajo 50%: ${v.filter((x) => x < 50).length} · arriba de 75%: ${v.filter((x) => x > 75).length}`); }
