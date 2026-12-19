/* ============================================================
   Aventurs — Precisión y defensa acotadas de las criaturas (v3.251.0; v3.253.0 acotadas)

   v3.251.0: Anibal: "la hidra casi no me golpeó, yo tengo una defensa de 25".
   v3.253.0: Anibal: "tendríamos que regular la precisión y la defensa". Todas las
   criaturas (débiles, normales, fuertes y jefes) pasan a la regla acotada de
   A.Balance.Acotada: precisión = nivel/2 + (2, 3, 4, 5) y defensa = nivel/2 + (10, 11, 12, 13)
   según la categoría. Cada especie conserva ±1 de lo suyo (si en su ficha tenía más
   puntería o más defensa que las de su nivel, se le nota).
   Va después de todos los seeds (el nivel ya está en la escala del 1 al 40).
   ============================================================ */
(function (A) {
  'use strict';
  const B = A.Balance;
  const K = B.Acotada;
  const E = B.Enemy;
  const CAT = B.CATEGORY;
  // Jefes medidos con la regla acotada contra un héroe de SU nivel con todo (3 pociones, accesorio, forja al tope y
  // mascota épica): meta 50-75% de victorias. Los que quedaban muy difíciles pegan menos (dmg); los fáciles, más
  // vida (hp). A ningún jefe se le baja la vida. (ver docs/precision-acotada.md)
  const FIX = /*FIX*/{ rey_goblin: { dmg: 0.43 }, reina_arana: { dmg: 0.7 }, ent_anciano: { dmg: 0.43 }, archimago: { dmg: 0.94 }, lich: { dmg: 0.8 }, senor_vampiro: { dmg: 0.56 }, kraken: { dmg: 0.62 }, kyubi: { dmg: 0.7 }, fenix_ancestral: { dmg: 0.7 }, hidra: { dmg: 0.53 }, balrog: { dmg: 0.83 }, golem_primordial: { dmg: 0.8 }, tirano_rey: { dmg: 0.7 }, reina_sombras: { hp: 1.4, dmg: 1.3 }, alamuerte: { dmg: 0.94, hp: 1.08 }, omega: { hp: 1.08 }, titan: { dmg: 0.7 }, caballero_verde: { dmg: 0.7 }, bastiron: { dmg: 0.94 }, morgana: { dmg: 0.94 }, emperador_marciano: { dmg: 0.8 }, mente_colmena: { hp: 1.4, dmg: 1.15 }, thalvorn: { hp: 1.08 }, mordred: { dmg: 0.8 }, pecado_lujuria: { dmg: 0.8 }, pecado_gula: { dmg: 0.7 }, pecado_ira: { dmg: 0.7 }, vitrea: { dmg: 0.7 }, pecado_pereza: { dmg: 0.94 }, pecado_envidia: { dmg: 0.94 }, reina_reves: { dmg: 0.88 }, pecado_soberbia: { dmg: 0.88 }, reina_roja: { dmg: 0.8 }, tarrasca: { dmg: 0.88 }, leviatan: { dmg: 0.94 }, morgru: { dmg: 0.94 }, bramor: { dmg: 0.88 }, aurelion_sol: { dmg: 0.88 }, nidhogg: { dmg: 0.94 }, heimdall: { hp: 1.36 }, fenrir: { dmg: 0.88 }, freyr: { dmg: 0.8 }, satanas: { dmg: 0.88, hp: 1.08 }, rey_alfheim: { dmg: 0.94 }, sindri: { dmg: 0.94 }, reina_valquirias: { dmg: 0.94 }, cthulhu: { hp: 1.4, dmg: 1.5 }, devorador: { hp: 1.4, dmg: 1.15 }, dios: { hp: 1.18 }, primer_silencio: { hp: 1.36 }, odin: { hp: 1.4, dmg: 1.15 }, narvex: { hp: 1.26 }, surtr: { hp: 1.08 }, reina_enjambre: { hp: 1.17 }, ojo_universo: { hp: 1.08 } }/*FIX*/;
  const sign1 = (v) => Math.max(-1, Math.min(1, Math.round(v)));
  // Héroe típico de cada nivel (promedio de las 18 razas con el equipo del simulador), medido con el motor:
  // antes (OLD_*) y con la regla acotada (NEW_*). Sirven para que las criaturas comunes sigan pegando lo mismo
  // por turno (si ahora pegan más seguido, cada golpe baja un poco) y duren lo mismo (si ahora les pegás menos,
  // tienen un poco menos de vida). Los jefes no: Anibal quiere que sean difíciles (se miden aparte).
  const OLD_DEF = [13.9, 13.9, 14.9, 14.9, 15.9, 15.9, 16.9, 16.9, 17.9, 17.9, 18.9, 18.9, 19.9, 19.9, 20.9, 20.9, 21.9, 22.9, 23.9, 23.9, 24.9, 25.9, 27.9, 27.9, 28.9, 29.9, 30.9, 30.9, 31.9, 32.9, 33.9, 33.9, 34.9, 35.9, 36.9, 36.9, 37.9, 38.9, 39.9, 39.9];
  const OLD_PREC = [2.6, 3.3, 4.7, 5.7, 6.7, 7.7, 8.7, 9.7, 10.7, 11.7, 12.7, 13.7, 14.7, 15.7, 16.7, 17.7, 18.7, 19.7, 20.7, 21.7, 23.7, 24.7, 26.7, 27.7, 29.7, 30.7, 32.7, 33.7, 35.7, 36.7, 38.7, 39.7, 41.7, 42.7, 44.3, 45.3, 47.7, 48.7, 50.7, 51.7];
  const NEW_DEF = [10.2, 11.2, 11.2, 12.2, 12.2, 13.2, 13.2, 14.2, 14.2, 15.2, 15.2, 16.2, 16.2, 17.2, 17.2, 18.2, 18.2, 20.2, 20.2, 21.2, 21.2, 22.2, 23.2, 24.2, 24.2, 25.2, 25.2, 26.2, 26.2, 27.2, 27.2, 28.2, 28.2, 29.2, 29.2, 30.2, 30.2, 31.2, 31.2, 32.2];
  const NEW_PREC = [1.4, 2.2, 2.5, 3.5, 3.5, 4.5, 4.5, 5.5, 5.5, 6.5, 6.5, 7.5, 7.5, 8.5, 8.5, 9.5, 9.5, 10.5, 10.5, 11.5, 11.5, 12.5, 12.5, 13.5, 13.5, 14.5, 14.5, 15.5, 15.5, 16.5, 16.5, 17.5, 17.5, 18.5, 18.2, 19.2, 19.5, 20.5, 20.5, 21.5];
  // chance media de pegar (interpola entre los dos enteros vecinos, porque los promedios tienen decimales)
  const hit = (atk, def) => { const lo = Math.floor(def); const f = def - lo; return B.hitChance(atk, lo) * (1 - f) + B.hitChance(atk, lo + 1) * f; };
  const hitA = (atk, def) => { const lo = Math.floor(atk); const f = atk - lo; return hit(lo, def) * (1 - f) + hit(lo + 1, def) * f; };
  for (const e of (A.Seed && A.Seed.enemies) || []) {
    if (!e) continue;
    const cat = CAT[e.category] ? e.category : 'normal';
    const c = CAT[cat];
    const t = Math.max(1, Math.round(e.tier || 1));
    const offA = e.attack != null ? sign1((e.attack - (E.attack(t) + c.atk)) / 2) : 0;
    const offD = e.difficulty != null ? sign1((e.difficulty - (E.defense(t) + c.def)) / 2) : 0;
    const oldA = e.attack != null ? e.attack : E.attack(t) + c.atk;
    const oldD = e.difficulty != null ? e.difficulty : E.defense(t) + c.def;
    e.attack = Math.max(0, K.enemyAttack(t, cat) + offA);
    e.difficulty = K.enemyDefense(t, cat) + offD;
    if (cat === 'boss') {
      const f = FIX[e.id];
      if (f && f.dmg && e.damage != null) e.damage = B.damageToNotation(B.avgOf(e.damage) * f.dmg);
      if (f && f.hp && e.health != null) e.health = Math.round(e.health * f.hp);
      continue;
    }
    const L = Math.min(40, t) - 1;
    const kDmg = Math.sqrt(hit(oldA, OLD_DEF[L]) / hit(e.attack, NEW_DEF[L])); // a medias: Anibal quiere que peguen más
    const kHp = Math.sqrt(hitA(NEW_PREC[L], e.difficulty) / hitA(OLD_PREC[L], oldD));
    if (e.damage != null && isFinite(kDmg) && kDmg > 0) e.damage = B.damageToNotation(B.avgOf(e.damage) * kDmg);
    if (e.health != null && isFinite(kHp) && kHp > 0) e.health = Math.max(3, Math.round(e.health * kHp));
  }
  // Las curvas que usan las criaturas que suben de nivel al aparecer (y las que no tienen ficha): acotadas también.
  // Con la categoría que suma encounter/combat (débil −1, normal 0, fuerte +1, jefe +2) da 2, 3, 4 y 5.
  E.attack = (t) => K.bono(t) + 3;
  E.defense = (t) => K.bono(t) + 11;
})(window.Aventurs);
