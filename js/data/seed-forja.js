/* ============================================================
   Aventurs — Botín y forja con sentido (v3.229.0)

   Pedido de Anibal: "fijate el drop y la forja, que todos los crafteos
   tengan sentido". Después de los niveles por amenaza (v3.224.0) se revisó
   cada receta contra dónde cae cada material:
   - Materiales que no caían en ningún lado: ahora se compran o se encuentran
     cerca del nivel de lo que se fabrica con ellos (los que se juntan en el
     camino están en BIOME_LOOT_POOLS de js/systems/travel.js).
   - La plata y el acero los piden recetas del 3 al 9: los venden los herreros
     del Puerto y de Piedrahonda (antes la plata solo caía de la Potestad, del 45).
   - El hierro infernal (equipo del crepúsculo y eterno, 23-25) ahora también
     lo suelta Alamuerte y sale en los volcanes del 20 para arriba.
   - Lo único de cada jefe va con el nivel del jefe (ver EQUIPO en seed-amenaza.js):
     los que lo compartían con uno mucho más bajo dejan de soltarlo.

   Se carga después de seed-amenaza.js y antes de seed-trofeos.js (así las
   recetas de trofeos ya ven el botín corregido). No toca los seeds.
   ============================================================ */

(function (A) {
  'use strict';
  const S = A.Seed = A.Seed || {};
  const SRC = 'v3229';

  const npc = (id) => (S.npcs || []).find((n) => n.id === id);
  const enemy = (id) => (S.enemies || []).find((e) => e.id === id);

  // ---------- Tiendas ----------
  const SELL = {
    npc_herrero_puerto: ['mat_acero', 'mat_cobre', 'mat_carbon'], // "el acero del puerto es el mejor del reino"
    npc_herrero_piedrahonda: ['mat_plata', 'mat_cobre', 'mat_carbon'], // los enanos sacan plata de las minas
    npc_tabernero_pueblo: ['mat_hilo'],
    npc_buhonero_faroles: ['mat_hilo'],
  };
  for (const [id, list] of Object.entries(SELL)) {
    const n = npc(id);
    if (!n) continue;
    n.sells = n.sells || [];
    for (const it of list) if (!n.sells.includes(it)) n.sells.push(it);
  }
  // Hay dos "espada_runica" y gana la de Eitri (nivel 43): Velmora (nivel 7) no la puede vender.
  const velmora = npc('npc_boticaria_velmora');
  if (velmora && velmora.sells) velmora.sells = velmora.sells.filter((x) => x !== 'espada_runica');

  // ---------- Botín que se suma ----------
  // [criatura, material, probabilidad]
  const ADD = [
    ['troll', 'mat_corazon', 0.15], // el corazón que no para de curarse (orbe de regeneración, superviviente)
    ['bruja', 'mat_mandragora', 0.08], // elixir de vida
    ['golem', 'mat_diamante', 0.05], // matadragones
    ['alamuerte', 'mat_hierro_infernal', 0.3], // por las grietas de Brasanegra sube fuego del infierno
  ];
  for (const [eid, item, chance] of ADD) {
    const e = enemy(eid);
    if (!e) continue;
    e.drops = e.drops || [];
    if (!e.drops.some((d) => d.itemId === item)) e.drops.push({ itemId: item, chance, kind: 'related', source: SRC });
  }

  // ---------- Lo único de los jefes, con el nivel del jefe ----------
  // Si un arma o armadura única la sueltan varios y uno está 10 niveles o más por debajo del más alto,
  // el de abajo deja de soltarla (ej.: Masamune es del Balrog, no del dragón anciano; el Lamento helado
  // es del Kraken, no del Lich). Después, si el objeto quedó muy abajo del que lo da, sube a su nivel
  // con la misma vara que seed-amenaza.js. Se calcula con los niveles de ahora, así sigue valiendo
  // si un jefe se mueve otra vez.
  const B = A.Balance;
  const lerp = (pts, t) => { for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, va] = pts[i - 1], [b, vb] = pts[i]; return va + (vb - va) * (t - a) / (b - a); } return pts[pts.length - 1][1]; };
  const DMG = [[1, 3], [10, 14.5], [20, 30], [25, 38], [50, 71]];
  const DEF = [[1, 1], [10, 7], [20, 12], [25, 14], [50, 24]];
  const reDice = (notation, add) => {
    const m = String(notation).match(/^(\d+)d(\d+)([+-]\d+)?$/);
    if (!m) return notation;
    const f = +m[2], flat = +(m[3] || 0), target = B.avgOf(notation) + add;
    const n = Math.max(1, Math.round((target - flat) / ((f + 1) / 2)));
    const rest = Math.round(target - n * (f + 1) / 2);
    return n + 'd' + f + (rest ? (rest > 0 ? '+' : '') + rest : '');
  };
  const gear = {};
  for (const it of [].concat(S.weapons || [], S.armors || [])) gear[it.id] = it;
  const givers = {};
  for (const e of S.enemies || []) {
    if (e.category !== 'boss' && e.category !== 'strong') continue;
    for (const d of e.drops || []) if (d.kind === 'unique' && gear[d.itemId]) (givers[d.itemId] = givers[d.itemId] || []).push(e);
  }
  S.forja = { quitado: [], subido: [] };
  for (const [id, list] of Object.entries(givers)) {
    const top = Math.max(...list.map((e) => e.tier || 1));
    const keep = list.filter((e) => (e.tier || 1) > top - 10);
    for (const e of list) {
      if (keep.includes(e)) continue;
      e.drops = e.drops.filter((d) => d.itemId !== id);
      S.forja.quitado.push(e.id + ':' + id);
    }
    const it = gear[id];
    const to = Math.min(...keep.map((e) => e.tier || 1));
    const from = it.tier || 1;
    if (to <= from + 3) continue;
    if (it.type === 'weapon' && it.damage) it.damage = reDice(it.damage, lerp(DMG, to) - lerp(DMG, from));
    if (it.type === 'armor' && it.defense != null) it.defense = Math.round(it.defense + lerp(DEF, to) - lerp(DEF, from));
    if (it.value && B.Economy) it.value = Math.round(it.value * B.Economy.gearPrice(to, it.rarity) / B.Economy.gearPrice(from, it.rarity));
    it.tier = to;
    it._forja = from;
    S.forja.subido.push(id + ':' + from + '>' + to);
  }
})(window.Aventurs);
