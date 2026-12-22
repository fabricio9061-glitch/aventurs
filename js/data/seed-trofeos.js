/* ============================================================
   Aventurs — v3.44: el botín de los jefes sirve para fabricar
   Cada jefe suelta siempre su trofeo (la corona del Rey Goblin, el
   corazón del Ent...). Con esos trofeos, cualquier herrero te forja
   el equipo especial de ese jefe, sin depender de la suerte:
     - los objetos únicos que ya soltaba (Masamune, Gungnir, la Armadura
       del Vacío...): cuanto más raro era que cayera, más trofeos pide;
     - los jefes que no soltaban equipo (Rey Goblin, Reina Araña, Ent,
       Leviatán, Kitsune, Cthulhu, Hidra) ahora tienen el suyo, nuevo.
   Las recetas aparecen en "Botín de jefes" (pestaña Forjar) cuando ya
   le ganaste a ese jefe o tenés su trofeo.
   Todo está acá; lo de antes no cambia.
   ============================================================ */

(function (A) {
  'use strict';
  const S = A.Seed = A.Seed || {};
  const B = A.Balance;
  const gp = (t, r, k) => B.Economy.gearPrice(t, r, k);

  // ---------- equipo nuevo de los jefes que no soltaban nada ----------
  const W = (o) => Object.assign({ type: 'weapon', icon: '', magic: false, weight: 2, _source: 'v344' }, o);
  const weapons = [
    // Rey Goblin (nivel 3)
    W({ id: 'jf_espada_rey_goblin', name: 'Espada del Rey Goblin', damage: '2d4+2', tier: 4, rarity: 'epic', value: gp(4, 'epic'),
      statusEffect: { type: 'bleed', chance: 0.3, turns: 3, value: 2 },
      description: 'Fundida con el oro de su corona. Fea, torcida y con muchas ganas de cortar: las heridas sangran.' }),
    W({ id: 'jf_cetro_rey_goblin', name: 'Cetro del Rey Goblin', damage: '1d8+1', tier: 4, rarity: 'epic', value: gp(4, 'epic'), weight: 1, magic: true, mana: 4, spellBonus: 1,
      description: 'Un palo de oro con un rubí en la punta. El rey lo usaba para pegarle a sus súbditos; a vos te da +1 de poder mágico y +4 de maná.' }),
    // Reina Araña (nivel 5)
    W({ id: 'jf_daga_reina_arana', name: 'Daga de la Reina Araña', damage: '2d6+1', tier: 6, rarity: 'epic', value: gp(6, 'epic'), weight: 1,
      statusEffect: { type: 'poison', chance: 0.4, turns: 3, value: 2 },
      description: 'Un colmillo de la reina con mango de seda dura. Cada tajo deja veneno.' }),
    W({ id: 'jf_baston_reina_arana', name: 'Bastón de la Reina Araña', damage: '2d4+2', tier: 6, rarity: 'epic', value: gp(6, 'epic'), magic: true, mana: 5, spellBonus: 1,
      statusEffect: { type: 'poison', chance: 0.3, turns: 3, value: 2 },
      description: 'Ocho patas de araña atadas en espiral. +1 de poder mágico, +5 de maná, y su golpe envenena.' }),
    // Ent Anciano (nivel 6)
    W({ id: 'jf_hacha_ent', name: 'Hacha del Corazón del Bosque', damage: '2d8+2', tier: 7, rarity: 'epic', value: gp(7, 'epic'), weight: 4,
      description: 'Madera viva del Ent, más dura que el hierro. El filo vuelve a crecer cuando se mella.' }),
    W({ id: 'jf_baculo_ent', name: 'Báculo del Ent Anciano', damage: '2d6+1', tier: 7, rarity: 'epic', value: gp(7, 'epic'), magic: true, mana: 6, spellBonus: 1,
      statusEffect: { type: 'poison', chance: 0.25, turns: 3, value: 2 },
      description: 'Una rama del Ent que todavía late. +1 de poder mágico y +6 de maná; sus espinas envenenan.' }),
  ];

  const ACC = (o) => Object.assign({ type: 'item', subtype: 'accessory', icon: '', weight: 0, stack: 1, _source: 'v344' }, o);
  const items = [
    ACC({ id: 'jf_anillo_rey_goblin', name: 'Anillo del Rey Goblin', tier: 4, rarity: 'epic', value: gp(4, 'epic'), acc: { gold: 0.4, precision: 1 },
      tint: { a: '#d8a830', g: '#c83a3a' }, description: 'El anillo que el rey se robó primero. +1 de precisión y +40% de monedas de los caídos.' }),
    ACC({ id: 'jf_colgante_reina_arana', name: 'Colgante de la Reina Araña', tier: 6, rarity: 'epic', value: gp(6, 'epic'), acc: { immune: ['poison'], defense: 2 },
      tint: { a: '#7a5aa0', g: '#9a3ae0' }, description: 'Su corazón seco, envuelto en seda. El veneno no te toca y esquivás mejor (+2 de defensa).' }),
    ACC({ id: 'jf_amuleto_ent', name: 'Amuleto del Corazón del Ent', tier: 7, rarity: 'epic', value: gp(7, 'epic'), acc: { regen: 2, heal: 0.3 },
      tint: { a: '#6a8a3a', g: '#a0e060' }, description: 'Late despacio, como un tambor. +2 de vida al empezar tu turno y las curas te curan un 30% más.' }),
    ACC({ id: 'jf_talisman_leviatan', name: 'Talismán del Leviatán', tier: 8, rarity: 'legendary', value: gp(8, 'legendary'), acc: { armor: 5, thorns: 0.3 },
      tint: { a: '#2a6a8a', g: '#7ae0ff' }, description: 'Una escama del Leviatán, dura como un escudo. +5 de armadura y parte del daño que te hacen vuelve al que te pegó.' }),
    ACC({ id: 'jf_talisman_kyubi', name: 'Talismán de las nueve colas', tier: 8, rarity: 'legendary', value: gp(8, 'legendary'), acc: { crit: 3, speed: 3 },
      tint: { a: '#e0a040', g: '#ff7ab0' }, description: 'Nueve pelos de cola trenzados. Más rápido (+3) y críticos más seguidos.' }),
    ACC({ id: 'jf_amuleto_cthulhu', name: "Amuleto del Ojo de R'lyeh", tier: 11, rarity: 'legendary', value: gp(11, 'legendary'), acc: { lifesteal: 0.3, damage: 5 },
      tint: { a: '#2a4a4a', g: '#40e0a0' }, description: 'El ojo te mira aunque lo tengas colgado. +5 de daño y parte de lo que pegás vuelve como vida.' }),
    ACC({ id: 'jf_colgante_hidra', name: 'Colgante de la Hidra', tier: 15, rarity: 'legendary', value: gp(15, 'legendary'), acc: { double: 0.2, regen: 3, immune: ['poison'] },
      tint: { a: '#3a7a4a', g: '#b0f060' }, description: 'Su corazón todavía hace crecer cabezas. A veces pegás dos veces, +3 de vida por turno y el veneno no te toca.' }),
  ];
  S.weapons = (S.weapons || []).concat(weapons);
  S.items = (S.items || []).concat(items);

  // ---------- las recetas ----------
  const byId = {};
  for (const k of ['weapons', 'armors', 'items']) for (const x of S[k] || []) byId[x.id] = Object.assign({ _k: k }, x);
  const isGear = (it) => it && (it._k === 'weapons' || it._k === 'armors' || (it._k === 'items' && it.subtype === 'accessory'));
  const isMat = (it) => it && it._k === 'items' && it.subtype === 'material';
  /** Cuanto más raro era que cayera, más trofeos pide. */
  const trophiesFor = (chance) => (chance >= 0.25 ? 2 : chance >= 0.1 ? 3 : chance >= 0.05 ? 4 : 5);
  const workshopOf = (it) => (it._k === 'items' || it.magic ? 'enchant' : 'forge');

  // lo nuevo: [jefe, objeto, trofeos, otros materiales]
  const NEW = [
    ['rey_goblin', 'jf_espada_rey_goblin', 2, [['mat_oro', 1], ['mat_hierro', 2]]],
    ['rey_goblin', 'jf_cetro_rey_goblin', 2, [['mat_rubi', 1], ['mat_madera', 1]]],
    ['rey_goblin', 'jf_anillo_rey_goblin', 2, [['mat_oro', 1]]],
    ['reina_arana', 'jf_daga_reina_arana', 2, [['mat_veneno', 2], ['mat_seda_arana', 2]]],
    ['reina_arana', 'jf_baston_reina_arana', 2, [['mat_amatista', 1], ['mat_seda_arana', 2]]],
    ['reina_arana', 'jf_colgante_reina_arana', 2, [['mat_seda_arana', 3]]],
    ['ent_anciano', 'jf_hacha_ent', 2, [['mat_madera', 3], ['mat_hierro', 2]]],
    ['ent_anciano', 'jf_baculo_ent', 2, [['mat_esmeralda', 1], ['mat_madera', 2]]],
    ['ent_anciano', 'jf_amuleto_ent', 2, [['mat_esmeralda', 1]]],
    ['leviatan', 'jf_talisman_leviatan', 3, [['mat_escama_serpiente_marina', 2], ['mat_perla', 1]]],
    ['kyubi', 'jf_talisman_kyubi', 3, [['mat_cola_kitsune', 3], ['polvo_hada', 2]]],
    ['cthulhu', 'jf_amuleto_cthulhu', 3, [['idolo_rlyeh', 1], ['mat_esencia_sombra', 1]]],
    ['hidra', 'jf_colgante_hidra', 3, [['mat_colmillo_hidra', 2], ['mat_escama_ancestral', 1]]],
  ];

  // v3.229.0: lo nuevo de un jefe va con su nivel (la Kitsune, el Leviatán y Cthulhu subieron al 30, 44 y 50
  // en v3.224.0 y sus talismanes seguían del 8 al 11). Si el jefe está muy arriba, el objeto sube a su nivel y precio.
  for (const [bid, iid] of NEW) {
    const boss = (S.enemies || []).find((e) => e.id === bid), it = byId[iid];
    const src = [].concat(S.weapons || [], S.items || []).find((x) => x.id === iid);
    if (!boss || !src || !(boss.tier > (src.tier || 0) + 3)) continue;
    src.tier = it.tier = boss.tier;
    src.value = it.value = gp(boss.tier, src.rarity);
  }

  const recipes = [];
  const bosses = (S.enemies || []).filter((e) => e.category === 'boss');
  const trophyOf = (boss) => ((boss.drops || []).find((d) => d.kind === 'own' && d.chance >= 1) || {}).itemId;
  function add(boss, item, qty, mats) {
    const trophy = trophyOf(boss);
    if (!trophy || !byId[trophy] || !item) return;
    const verb = item._k === 'items' ? 'Engarzar' : workshopOf(item) === 'enchant' ? 'Encantar' : 'Forjar';
    recipes.push({
      id: `rj_${boss.id}_${item.id}`, name: `${verb} ${item.name}`, result: item.id, workshop: workshopOf(item),
      tier: item.tier || boss.tier, boss: boss.id, trophy, _source: 'v344',
      ingredients: [{ itemId: trophy, qty }].concat(mats.filter(([id]) => byId[id]).map(([itemId, q]) => ({ itemId, qty: q }))),
      description: `Con ${qty} × ${byId[trophy].name}: lo que deja ${boss.name}, en manos de un buen herrero.`,
    });
  }
  for (const boss of bosses) {
    // lo que ya soltaba de vez en cuando, ahora seguro con sus trofeos
    const related = (boss.drops || []).filter((d) => d.kind === 'related' && isMat(byId[d.itemId])).slice(0, 2).map((d) => [d.itemId, 1]);
    for (const d of boss.drops || []) {
      if (d.kind !== 'unique' || !isGear(byId[d.itemId])) continue;
      add(boss, byId[d.itemId], trophiesFor(d.chance), related);
    }
    for (const [bid, iid, qty, mats] of NEW) if (bid === boss.id) add(boss, byId[iid], qty, mats);
  }
  S.recipes = (S.recipes || []).concat(recipes);
})(window.Aventurs);
