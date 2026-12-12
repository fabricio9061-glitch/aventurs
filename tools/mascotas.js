/* ============================================================
   Aventurs — Prueba de mascotas (Node.js, no se carga en el juego)

   Para cada criatura que se puede domar mide cuánto ayuda como mascota:
   un humano del nivel pedido con esa mascota (del mismo nivel) juega
   rachas de 3 peleas contra parejas de criaturas de su nivel y del
   anterior. Las rachas usan las mismas semillas para todas las mascotas
   (y sin mascota), así la diferencia es la mascota y no la suerte.

   Uso (desde la carpeta del proyecto):
     node tools/mascotas.js                       -> niveles 6, 12 y 20
     node tools/mascotas.js --niveles=6,12        -> solo esos niveles
     node tools/mascotas.js --rachas=200          -> cuántas rachas por mascota y nivel (300)
     node tools/mascotas.js --guardar=antes.json  -> guarda los resultados
     node tools/mascotas.js --comparar=antes.json -> muestra cuánto cambió cada número
   ============================================================ */

'use strict';

const fs = require('fs');
const S = require('./simulador.js');

const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.split('=')[1] : d; };
const NIVELES = arg('niveles', '6,12,20').split(',').map(Number);
const RACHAS = Number(arg('rachas', 300));
const RAZA = arg('raza', 'humano');
const SOLO = arg('mascotas', '') ? arg('mascotas').split(',') : null; // --mascotas=kitsune,fenix: solo esas

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const G = S.createGame();
const { A } = G;
const porNivel = {};
for (const e of A.Data.enemies) (porNivel[e.tier] = porNivel[e.tier] || []).push(e);
const criaturas = (niveles) => niveles.flatMap((t) => (porNivel[t] || []).filter((e) => e.category !== 'boss' && (e.regions || []).length));
const domables = A.Data.enemies.filter((e) => e.tameable).sort((a, b) => (a.tier - b.tier) || a.name.localeCompare(b.name));

function racha(nivel, petId) {
  const lista = criaturas([nivel - 1, nivel]);
  let ganadas = 0, ko = 0;
  for (let n = 0; n < RACHAS; n++) {
    const s = (nivel * 7919 + n * 2654435761) >>> 0;
    G.GameMath.random = mulberry32(s);
    const elegir = mulberry32(s ^ 0x9E3779B9);
    S.newCharacter(G, RAZA, {
      level: nivel, noItems: true, potions: 1,
      pet: petId ? (GG) => GG.A.Tame.createPet(GG.A.Data.getById('enemies', petId), nivel) : null,
    });
    let f = 0, petKO = false;
    for (; f < 3; f++) {
      const e = lista[Math.floor(elegir() * lista.length)];
      const r = S.runFight(G, [e.id, e.id]);
      if (r.petKO) petKO = true;
      if (r.result !== 'victory') break;
    }
    if (f === 3) ganadas++;
    if (petKO) ko++;
  }
  return { gana: ganadas / RACHAS, ko: ko / RACHAS };
}

const antes = arg('comparar') ? JSON.parse(fs.readFileSync(arg('comparar'), 'utf8')) : null;
const out = {};
const pc = (v) => String(Math.round(v * 100)).padStart(3);
for (const L of NIVELES) {
  const base = racha(L, null);
  out['sin@' + L] = base;
  console.log(`\n=== Nivel ${L} · ${RAZA} · ${RACHAS} rachas de 3 peleas contra parejas · sin mascota: ${pc(base.gana)}% ===`);
  const filas = [];
  for (const e of domables) {
    if ((e.tier || 1) > L) continue;
    if (SOLO && !SOLO.includes(e.id)) continue;
    const r = racha(L, e.id);
    out[e.id + '@' + L] = r;
    const rar = A.Tame.rarityOf ? A.Tame.rarityOf(e) : '-';
    const prev = antes && antes[e.id + '@' + L];
    const d = prev ? Math.round((r.gana - prev.gana) * 100) : null;
    filas.push({ e, r, rar, line: `${e.name.padEnd(17)} t${String(e.tier).padEnd(2)} ${String(rar).padEnd(11)} gana ${pc(r.gana)}% (+${Math.round((r.gana - base.gana) * 100)})${d != null ? ' [' + (d >= 0 ? '+' : '') + d + ']' : ''}  cae ${pc(r.ko)}%` });
  }
  filas.sort((a, b) => b.r.gana - a.r.gana).forEach((f) => console.log(f.line));
}
if (arg('guardar')) fs.writeFileSync(arg('guardar'), JSON.stringify(out, null, 1));
