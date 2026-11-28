#!/usr/bin/env node
/* ============================================================
   Aventurs — ¿La ficha muestra todo lo que da cada arma y armadura? (v3.31.1)

   Revisa los datos de armas, armaduras y accesorios: cada campo tiene que estar
   en la lista de los que la ficha "Qué te da" sabe contar (js/views/npc.js gainsOf,
   js/systems/accessories.js describe) o en la de los que no hacen nada en la pelea.
   Si alguien agrega un campo nuevo a un objeto y no lo muestra, esto avisa.

   Uso: node tools/efectos-objetos.js
   ============================================================ */
'use strict';
const path = require('path');
global.window = { Aventurs: {} };
for (const f of ['seed-weapons', 'seed-armors', 'seed-items']) require(path.join(__dirname, '..', 'js', 'data', `${f}.js`));
const S = window.Aventurs.Seed;

// Lo que la ficha cuenta
const SHOWN = {
  weapons: ['damage', 'precision', 'mana', 'spellBonus', 'statusEffect', 'drain', 'chain', 'bane', 'weight', 'slots', 'magic'],
  armors: ['defense', 'dodge', 'mana', 'resist', 'weight', 'slots'],
  acc: ['precision', 'damage', 'armor', 'defense', 'speed', 'mana', 'regen', 'crit', 'thorns', 'lifesteal', 'xp', 'gold', 'drops', 'first', 'immune', 'survivor', 'double', 'counter', 'heal'],
};
// Lo que no cambia la pelea (nombre, dibujo, precio, de dónde sale...)
const META = ['id', 'name', 'type', 'icon', 'value', 'rarity', 'tier', 'description', 'starter', 'alto', '_source', 'sprite'];
// Armaduras: "magic" solo dice que es ropa de mago (no protege de hechizos)
const QUIET = { armors: ['magic'] };

let bad = 0;
function check(kind, list, allowed) {
  for (const it of list) {
    for (const k of Object.keys(it)) {
      if (allowed.includes(k) || META.includes(k) || (QUIET[kind] || []).includes(k)) continue;
      bad += 1;
      console.log(`✗ ${kind}: ${it.id} tiene "${k}" y la ficha no lo muestra`);
    }
  }
}
check('weapons', S.weapons, SHOWN.weapons);
check('armors', S.armors, SHOWN.armors);
for (const it of S.items || []) {
  if (!it.acc) continue;
  for (const k of Object.keys(it.acc)) {
    if (SHOWN.acc.includes(k)) continue;
    bad += 1;
    console.log(`✗ accesorio: ${it.id} tiene acc.${k} y la ficha no lo muestra`);
  }
}
const quiet = S.armors.filter((a) => a.magic).length;
console.log(bad ? `\n${bad} efectos sin mostrar.` : `Todo lo que dan ${S.weapons.length} armas, ${S.armors.length} armaduras y los accesorios se muestra en la ficha.`);
if (quiet) console.log(`(Ojo: ${quiet} armaduras tienen "magic", que hoy no hace nada en la pelea.)`);
process.exit(bad ? 1 : 0);
