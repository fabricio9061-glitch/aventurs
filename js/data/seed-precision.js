/* ============================================================
   Aventurs — Precisión y defensa acotadas de las criaturas (v3.251.0; v3.255.0 acotadas)

   v3.251.0: Anibal: "la hidra casi no me golpeó, yo tengo una defensa de 25".
   v3.255.0: Anibal: "tendríamos que regular la precisión y la defensa". Todas las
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
  // mascota épica): meta 50-75% de victorias. A los que quedaban muy difíciles se les baja la precisión (atk, hasta −3)
  // y después la defensa (def); a los fáciles se les sube la vida (hp, hasta ×1,4) y después el daño (dmg).
  // v3.281.0 (combate estilo D&D, Anibal eligió el plan): todos los jefes tienen la mitad de la vida y 1,5 veces el daño
  // (DND_BOSS) y el FIX se volvió a medir encima de eso. Para los difíciles, dmg puede bajar hasta 0,67 (= el daño de antes).
  // Antes: a ningún jefe se le bajaba la vida ni el daño, salvo la Hidra (v3.267.0, lo eligió Anibal): para que todos sus números
  // superen a los de la Hidra joven (precisión, defensa, armadura y daño) tiene la mitad de la vida.
  const FIX = /*FIX*/{ rey_goblin: { atk: -3, def: -6, dmg: 0.7 }, lich: { atk: -3, def: -2 }, fenix_ancestral: { atk: -3, def: -3 }, golem_primordial: { atk: -3, def: -2 }, mordred: { atk: -3, def: -1 }, narvex: { hp: 1.08 }, pecado_envidia: { atk: -2, hp: 1.54 }, reina_roja: { atk: -2 }, bramor: { atk: -1 }, reina_valquirias: { atk: -1 }, primer_silencio: { hp: 1.26 }, reina_arana: { atk: -3, def: -2 }, senor_vampiro: { atk: -3, def: -6 }, hidra: { hp: 0.75 }, tirano_rey: { atk: -3, def: -2, hp: 1.28 }, caballero_verde: { atk: -3, def: -4 }, bastiron: { atk: -2 }, emperador_marciano: { atk: -2 }, pecado_lujuria: { atk: -3, def: -2, dmg: 0.87 }, pecado_ira: { atk: -3, def: -3 }, reina_reves: { atk: -2, hp: 1.17 }, tarrasca: { atk: -2 }, aurelion_sol: { atk: -2 }, nidhogg: { atk: -1 }, fenrir: { atk: -2, hp: 1.17 }, rey_alfheim: { atk: -2, hp: 1.53 }, cthulhu: { hp: 1.4, dmg: 1.62 }, surtr: { hp: 1.6 }, ent_anciano: { atk: -3, def: -6, hp: 1.41 }, kraken: { atk: -3, def: -6 }, balrog: { atk: -3, def: -1 }, omega: { hp: 1.08 }, morgana: { atk: -1 }, mente_colmena: { hp: 1.6, dmg: 1.28 }, pecado_gula: { atk: -3, def: -4 }, vitrea: { atk: -3, def: -3, hp: 1.43 }, leviatan: { atk: -2 }, freyr: { atk: -3, def: -1, hp: 1.19 }, sindri: { atk: -2, hp: 1.29 }, devorador: { hp: 1.4, dmg: 1.15 }, odin: { hp: 1.4, dmg: 1.07 }, kyubi: { atk: -3, def: -5 }, reina_sombras: { hp: 1.4, dmg: 1.32 }, titan: { atk: -3, def: -3 }, thalvorn: { hp: 1.08 }, pecado_pereza: { atk: -2 }, pecado_soberbia: { atk: -3, def: -1 }, heimdall: { hp: 1.26 }, dios: { hp: 1.6, dmg: 1.27 }, ojo_universo: { hp: 1.6 }, gorrak: { hp: 1.57 }, reina_enjambre: { hp: 1.51 }, ratatoskr: { hp: 1.25 }, tres_nornas: { hp: 1.24 }, tsunagor: { hp: 1.29 }, morgru: { hp: 1.16 }, satanas: { hp: 1.29 }, reina_ahogada: { dmg: 0.91 }, tejedora_vacio: { hp: 1.13 }, jormungandr: { hp: 1.58 }, ysera: { dmg: 0.78, hp: 1.19 }, pecado_avaricia: { dmg: 0.86 }, sinmara: { hp: 1.22 }, ommoth: { hp: 1.19 } }/*FIX*/;
  const DND_BOSS = { hp: 0.5, dmg: 1.5 }; // v3.281.0
  const sign1 = (v) => Math.max(-1, Math.min(1, Math.round(v)));
  // Héroe típico de cada nivel (promedio de las 18 razas con el equipo del simulador), medido con el motor:
  // antes (OLD_*) y con la regla acotada (NEW_*). Como ahora les pegás menos seguido, las criaturas comunes tienen
  // un poco menos de vida (a medias), así las peleas duran parecido. El daño NO se toca (Anibal: "no quiero que cada
  // golpe saque menos vida"). Los jefes no: Anibal quiere que sean difíciles (se miden aparte).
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
      // v3.281.0: combate estilo D&D (Anibal eligió "todo el plan"): los jefes dejan de ser esponjas de 25 rondas.
      // La mitad de la vida y más daño por golpe: la pelea dura la mitad y es igual de difícil.
      if (e.health != null) e.health = Math.max(10, Math.round(e.health * DND_BOSS.hp));
      if (e.damage != null) e.damage = B.damageToNotation(B.avgOf(e.damage) * DND_BOSS.dmg);
      const f = FIX[e.id];
      if (f && f.atk) e.attack = Math.max(0, e.attack + f.atk);
      if (f && f.def) e.difficulty = Math.max(5, e.difficulty + f.def);
      if (f && f.dmg && e.damage != null) e.damage = B.damageToNotation(B.avgOf(e.damage) * f.dmg);
      if (f && f.hp && e.health != null) e.health = Math.round(e.health * f.hp);
      continue;
    }
    const L = Math.min(40, t) - 1;
    const kHp = Math.sqrt(hitA(NEW_PREC[L], e.difficulty) / hitA(OLD_PREC[L], oldD));
    if (e.health != null && isFinite(kHp) && kHp > 0) e.health = Math.max(3, Math.round(e.health * kHp));
  }
  // v3.267.0: Anibal: "la hidra joven sigue teniendo mejores estadísticas que la hidra". La joven queda por debajo de
  // la Hidra en precisión, defensa, armadura y daño. Como le pegás más seguido, sube un poco su vida (igual que arriba),
  // así la pelea dura parecido.
  const all = (A.Seed && A.Seed.enemies) || [];
  const HEAD_DICE = { hidra: '4d8+6', hidra_joven: '2d10+4' }; // v3.270.0: dados de cada mordida. v3.287.0: el ×1,5 de los jefes D&D que el dado de cabeza le pisaba. v3.288.0: 4d8+6, lo pidió Anibal (antes 3d6+3)
  const hb = all.find((e) => e && e.id === 'hidra'), hj = all.find((e) => e && e.id === 'hidra_joven');
  if (hb && hj) {
    const L = Math.min(40, Math.round(hj.tier || 1)) - 1;
    const oldD = hj.difficulty;
    hj.attack = Math.max(0, Math.min(hj.attack, hb.attack - 1));
    hj.difficulty = Math.max(5, Math.min(hj.difficulty, hb.difficulty - 1));
    hj.armor = Math.max(0, Math.min(hj.armor || 0, (hb.armor || 0) - 1));
    // v3.270.0: Anibal: "quiero que cada cabeza pegue lo que saca en sus dados". El daño de las dos es lo que tira
    // CADA cabeza (la Hidra 7 mordidas, la joven 3): la Hidra pega más por ronda, la joven más por mordida.
    hb.damage = HEAD_DICE.hidra;
    hj.damage = HEAD_DICE.hidra_joven;
    const k = Math.sqrt(hitA(NEW_PREC[L], hj.difficulty) / hitA(NEW_PREC[L], oldD));
    if (hj.health != null && isFinite(k) && k > 0) hj.health = Math.round(hj.health * k);
  }
  // Las curvas que usan las criaturas que suben de nivel al aparecer (y las que no tienen ficha): acotadas también.
  // Con la categoría que suma encounter/combat (débil −1, normal 0, fuerte +1, jefe +2) da 2, 3, 4 y 5.
  E.attack = (t) => K.bono(t) + 3;
  E.defense = (t) => K.bono(t) + 11;
})(window.Aventurs);
