/* ============================================================
   Aventurs — v3.210.0: los siete pecados del Infierno
   Pedido de Anibal (idea anotada en AGENTS.md): los siete pecados pasan a ser
   jefes, uno por círculo. Se entra por el Limbo (el Río Estigia) y se baja en
   espiral: para pasar al círculo siguiente hay que vencer al pecado del círculo
   donde estás. Satanás sigue en el noveno, sobre el lago helado.

     I    Limbo ........ Río Estigia (entrada)
     II   Lujuria ...... Torbellino de la Lujuria
     III  Gula ......... Fango de la Gula
          (Círculo de los Pecados)
     IV   Avaricia ..... Peñas de la Avaricia
     V    Ira .......... Laguna de la Ira
          (Ciudad de Dite)
     VI   Pereza ....... Ciénaga de la Pereza
     VII  Envidia ...... Muro de la Envidia
     VIII Soberbia ..... Torre de la Soberbia
     IX   Traición ..... Trono de Satanás

   Los pecados conservan id, nombre y figura. Los lugares de antes los pueblan
   criaturas nuevas del Infierno. Las partidas que ya habían llegado lejos no
   pierden nada: si ya estuviste más adentro o ya venciste a Satanás, pasás.
   ============================================================ */

(function (A) {
  'use strict';
  const S = A.Seed = A.Seed || {};
  const B = A.Balance;
  const SRC = 'v3209';

  const NO_FIGHT = { minEnemies: 0, maxEnemies: 0, allowMixed: false, spawnWeights: { weak: 0, normal: 0, strong: 0, boss: 0 } };
  function stats(tier, cat, prof) {
    const s = B.enemyStats(tier, cat, prof || {});
    return { health: s.health, damage: s.damage, armor: s.armor, attack: s.attack, difficulty: s.difficulty };
  }
  const val = (t, r) => B.Economy.materialValue(t, r);
  const gp = (t, r, k) => B.Economy.gearPrice(t, r, k);
  const SPAWN = (min, max) => ({ min, max, weight: 1, groupable: true });
  const BOSS_SPAWN = { min: 1, max: 1, weight: 1, groupable: false };
  const LAIR = (o) => Object.assign({ type: 'lair', biome: 'hell', distance: 1, icon: '', encounter: NO_FIGHT, altar: null, _source: SRC }, o);
  const D = (o) => Object.assign({ icon: '', tameable: false, autoLoot: true, _source: SRC }, o);
  const find = (list, id) => (S[list] || []).find((x) => x.id === id);

  // ---------- el orden de la bajada ----------
  // [lugar, pecado, nivel, nombre del lugar, descripción, pos]
  const CIRCLES = [
    ['circ_lujuria', 'pecado_lujuria', 22, 'Torbellino de la Lujuria', 'Un viento caliente que no para nunca arrastra a las almas en círculos. En el centro del remolino, algo te llama por tu nombre con una voz que conocés.', { x: 3050, y: 1950 }],
    ['circ_gula', 'pecado_gula', 22, 'Fango de la Gula', 'Una lluvia sucia y tibia cae sobre un barro que huele a banquete podrido. Algo enorme mastica en la oscuridad.', { x: 3000, y: 2000 }],
    ['circ_avaricia', 'pecado_avaricia', 23, 'Peñas de la Avaricia', 'Almas que empujan rocas de oro cuesta arriba y se las pelean al llegar. El oro brilla, pero pesa como plomo.', { x: 2950, y: 2150 }],
    ['circ_ira', 'pecado_ira', 23, 'Laguna de la Ira', 'Un pantano de agua negra que hierve de golpes. Los que se ahogan acá todavía se pegan entre ellos debajo del agua.', { x: 2900, y: 2200 }],
    ['circ_pereza', 'pecado_pereza', 24, 'Ciénaga de la Pereza', 'Una niebla gris y pesada que da sueño. Cada paso cuesta el doble, y las almas dormidas no se despiertan ni con gritos.', { x: 2800, y: 2350 }],
    ['circ_envidia', 'pecado_envidia', 24, 'Muro de la Envidia', 'Un muro largo de piedra lleno de ojos cosidos con alambre. Del otro lado se oye a alguien que vive la vida que vos querías.', { x: 2750, y: 2300 }],
    ['circ_soberbia', 'pecado_soberbia', 25, 'Torre de la Soberbia', 'Una torre de mármol negro que quiere ser más alta que el cielo. Arriba, alguien se mira en un espejo y no te mira a vos.', { x: 2750, y: 2400 }],
  ];
  // la bajada entera, del Limbo al Trono (los dos lugares de antes quedan entre medio)
  const PATH = ['rio_estigia', 'circ_lujuria', 'circ_gula', 'circulo_pecados', 'circ_avaricia', 'circ_ira',
    'ciudad_dite', 'circ_pereza', 'circ_envidia', 'circ_soberbia', 'trono_satanas'];
  // quién cuida el paso a cada lugar (lo vencés en el lugar anterior)
  const GUARD = { circ_gula: 'pecado_lujuria', circulo_pecados: 'pecado_gula', circ_avaricia: 'pecado_gula',
    circ_ira: 'pecado_avaricia', ciudad_dite: 'pecado_ira', circ_pereza: 'pecado_ira', circ_envidia: 'pecado_pereza',
    circ_soberbia: 'pecado_envidia', trono_satanas: 'pecado_soberbia' };

  // ---------- los lugares ----------
  const regions = CIRCLES.map(([id, boss, tier, name, description, pos]) => LAIR({ id, name, boss, tier: [tier, tier], pos, labelAt: 'b', description, connections: [], unlockConditions: { minLevel: tier } }));
  S.regions = (S.regions || []).concat(regions);
  // caminos: cada uno con el anterior y el siguiente de la bajada (la entrada desde El Fin del Mundo se conserva)
  PATH.forEach((id, i) => {
    const r = find('regions', id);
    if (!r) return;
    r.connections = (r.connections || []).filter((c) => !PATH.includes(c)).concat([PATH[i - 1], PATH[i + 1]].filter(Boolean));
    const g = GUARD[id];
    if (g) {
      const later = PATH.slice(i + 1);
      r.unlockConditions = Object.assign({}, r.unlockConditions, { requiredDefeats: [g], passIfVisited: later, passIfDefeated: ['satanas'] });
      delete r.unlockConditions.warningText;
    }
  });

  // ---------- los pecados pasan a ser jefes ----------
  const SIN = {
    pecado_lujuria: { hp: 1.25, dmg: 1.15, add: ['enfurecer'], trophy: ['mat_beso_lujuria', 'Beso de la Lujuria', 'Una marca roja que flota en el aire como un beso. Si la mirás mucho, te olvidás de lo que estabas haciendo.', { b: '#c03060', c: '#ffb0d0' }],
      uniq: () => R({ id: 'velo_lujuria', name: 'Velo de la Lujuria', defense: 13, dodge: 7, weight: 1, tier: 22, rarity: 'legendary', magic: true, mana: 32, value: gp(22, 'legendary', 'armor'), description: 'Un velo rojo casi transparente. Los enemigos dudan antes de pegarle a quien lo lleva.' }) },
    pecado_gula: { hp: 1.1, dmg: 1.05, add: ['enfurecer'], trophy: ['mat_diente_gula', 'Diente de la Gula', 'Un diente amarillo grande como un puño. Todavía tiene hambre.', { t: '#d0b060', r: '#806020' }],
      uniq: () => W({ id: 'cuchilla_gula', name: 'Cuchilla de la Gula', damage: '7d10+2', weight: 6, tier: 22, rarity: 'legendary', value: gp(22, 'legendary'), description: 'Una cuchilla de carnicero enorme. Cada golpe que da, cura un poco al que la usa.', statusEffect: { type: 'bleed', chance: 0.25, turns: 3, value: 6 }, tint: { m: '#a0a090', c: '#e0d0a0', g: '#806020' } }) },
    pecado_avaricia: { hp: 1.3, dmg: 1.15, add: ['enfurecer'], trophy: ['mat_moneda_avaricia', 'Moneda de la Avaricia', 'Una moneda de oro que pesa como un yunque. No se puede gastar: siempre vuelve.', { b: '#e0b030', c: '#fff090' }],
      uniq: () => R({ id: 'coraza_avaricia', name: 'Coraza de oro de la Avaricia', defense: 15, dodge: 1, weight: 8, tier: 23, rarity: 'legendary', value: gp(23, 'legendary', 'armor'), description: 'Monedas de oro fundidas en placas. Pesa una barbaridad, pero no hay golpe que la abolle.' }) },
    pecado_ira: { hp: 1.2, dmg: 1.15, add: ['enfurecer'], trophy: ['mat_brasa_ira', 'Brasa de la Ira', 'Un carbón que se prende más cuanto más fuerte lo apretás.', { b: '#f04010', c: '#ffc060' }],
      uniq: () => W({ id: 'hacha_ira', name: 'Hacha de la Ira', damage: '7d10+4', weight: 7, tier: 23, rarity: 'legendary', value: gp(23, 'legendary'), description: 'Un hacha de hierro al rojo. Cuanto más pega, más caliente se pone.', statusEffect: { type: 'fire', chance: 0.3, turns: 3, value: 7 }, tint: { m: '#5a2a1a', c: '#ff8040', g: '#ff4010' } }) },
    pecado_pereza: { hp: 1.4, dmg: 1.15, add: ['enfurecer'], trophy: ['mat_bostezo_pereza', 'Bostezo de la Pereza', 'Una nube gris encerrada en un frasco. Si lo abrís, todos alrededor bostezan.', { b: '#8090a0', c: '#d0d8e0' }],
      uniq: () => R({ id: 'manto_pereza', name: 'Manto de la Pereza', defense: 14, dodge: 5, weight: 2, tier: 24, rarity: 'legendary', magic: true, mana: 36, value: gp(24, 'legendary', 'armor'), description: 'Un manto gris y pesado como una frazada. Los golpes llegan cansados.' }) },
    pecado_envidia: { hp: 0.9, dmg: 0.9, add: ['enfurecer'], trophy: ['mat_ojo_envidia', 'Ojo cosido de la Envidia', 'Un ojo verde cosido con alambre. Sigue mirando lo que tienen los demás.', { t: '#406030', c: '#a0e080', r: '#203018' }],
      uniq: () => W({ id: 'daga_envidia', name: 'Daga de la Envidia', damage: '7d6+11', weight: 1, tier: 24, rarity: 'legendary', value: gp(24, 'legendary'), description: 'Una daga verde y fina. Lo que corta se queda con ganas de lo que no tiene.', statusEffect: { type: 'poison', chance: 0.3, turns: 3, value: 7 }, tint: { c: '#a0e080', g: '#406030' } }) },
    pecado_soberbia: { hp: 1.15, dmg: 1.05, add: ['enfurecer'], trophy: ['mat_corona_soberbia', 'Corona de la Soberbia', 'Una corona de mármol negro que se siente liviana en la cabeza y pesadísima en el alma.', { t: '#2a2a30', c: '#e0c060', r: '#605040' }],
      uniq: () => W({ id: 'espada_soberbia', name: 'Espada de la Soberbia', damage: '7d8+11', weight: 3, tier: 25, rarity: 'legendary', value: gp(25, 'legendary'), precision: 2, description: 'Una espada de mármol negro con el filo de oro. No erra, porque no acepta errar. +2 de precisión.', tint: { m: '#2a2a30', c: '#e0c060', g: '#c0a040' } }) },
  };
  const W = (o) => Object.assign({ type: 'weapon', icon: '', magic: false, _source: SRC }, o);
  const R = (o) => Object.assign({ type: 'armor', icon: '', magic: false, _source: SRC }, o);
  const M = (id, name, t, rarity, description, tint, ownOf) => ({ id, name, type: 'item', subtype: 'material', rarity, value: val(t, rarity), weight: 0, stack: 99, description, tint, ownOf, _src: SRC });

  const items = []; const weapons = []; const armors = [];
  for (const [lair, sinId, tier] of CIRCLES) {
    const e = find('enemies', sinId);
    const o = SIN[sinId];
    if (!e || !o) continue;
    const [mid, mname, mdesc, mtint] = o.trophy;
    items.push(M(mid, mname, tier, 'legendary', mdesc, mtint, sinId));
    const u = o.uniq();
    (u.type === 'weapon' ? weapons : armors).push(u);
    Object.assign(e, stats(tier, 'boss', { hp: o.hp, dmg: o.dmg }), {
      tier, category: 'boss', regions: [lair], spawn: BOSS_SPAWN, autoLoot: false, tameable: false,
      family: Array.from(new Set([...(e.family || []), 'legendary'])),
      skills: Array.from(new Set([...(e.skills || []), ...o.add])),
      drops: [{ itemId: mid, chance: 1, kind: 'own', source: SRC }, { itemId: 'mat_cuerno_demonio', chance: 0.4, kind: 'related', source: SRC }, { itemId: u.id, chance: 0.25, kind: 'unique', source: SRC }],
    });
  }
  S.items = (S.items || []).concat(items);
  S.weapons = (S.weapons || []).concat(weapons);
  S.armors = (S.armors || []).concat(armors);

  // las misiones que pedían dos pecados (ahora son jefes y vuelven al otro día): alcanza con uno
  for (const q of S.quests || []) {
    for (const ob of q.objectives || []) {
      if (ob.type === 'kill' && typeof ob.enemy === 'string' && SIN[ob.enemy] && ob.count > 1) {
        ob.count = 1;
        if (ob.text) ob.text = ob.text.replace(/^Derrotá pecados de la (\w+)/, 'Derrotá al Pecado de la $1');
      }
    }
  }

  // ---------- los que ahora viven en los círculos ----------
  const enemies = [
    D({ id: 'condenado_circulo', name: 'Condenado', tier: 22, category: 'normal', family: ['undead', 'humanoid'], tags: ['hell'], biome: ['hell'], speed: 9, regions: ['rio_estigia', 'circulo_pecados'], spawn: SPAWN(1, 3), ...stats(22, 'normal', { hp: 1.05 }), skills: ['no_muerto', 'agarre', 'chillido'],
      description: 'Un alma que arrastra las cadenas que se forjó en vida. No sabe por qué está acá, y se agarra de cualquiera que pase.',
      drops: [{ itemId: 'mat_cadena_condenado', chance: 0.45, kind: 'own' }, { itemId: 'mat_cuerno_demonio', chance: 0.05, kind: 'related' }] }),
    D({ id: 'demonio_circulo', name: 'Demonio del círculo', tier: 24, category: 'normal', family: ['demon'], tags: ['hell', 'fire'], biome: ['hell'], speed: 12, regions: ['circulo_pecados', 'ciudad_dite'], spawn: SPAWN(1, 2), ...stats(24, 'normal', { dmg: 1.05 }), skills: ['zarpazo', 'cuerpo_fuego', 'herida_maldita'],
      description: 'Los que cuidan que nadie salga de su círculo. Tienen cuernos, cola y una hoja de hierro que nunca se enfría.',
      drops: [{ itemId: 'mat_cuerno_demonio', chance: 0.4, kind: 'own' }] }),
    D({ id: 'furia_infernal', name: 'Furia', tier: 23, category: 'normal', family: ['demon', 'flying'], tags: ['hell', 'flying'], biome: ['hell'], speed: 15, regions: ['circulo_pecados', 'ciudad_dite'], spawn: SPAWN(1, 2), ...stats(23, 'normal', { hp: 0.9, dmg: 1.05 }), skills: ['vuelo', 'chillido', 'maldicion'],
      description: 'Una mujer con alas de murciélago y víboras en vez de pelo. Persigue a los que no pagaron sus culpas, y a vos también.',
      drops: [{ itemId: 'mat_vibora_furia', chance: 0.45, kind: 'own' }, { itemId: 'mat_cuerno_demonio', chance: 0.08, kind: 'related' }] }),
    D({ id: 'guardian_dite', name: 'Guardián de Dite', tier: 25, category: 'strong', family: ['demon', 'humanoid'], tags: ['hell', 'armored', 'fire'], biome: ['hell'], speed: 9, regions: ['ciudad_dite'], spawn: SPAWN(1, 1), ...stats(25, 'strong', { hp: 1.1, dmg: 0.95 }), skills: ['piel_gruesa', 'barrido', 'cuerpo_fuego', 'aturdir'],
      description: 'Una armadura negra de tres metros con una alabarda que arde. Cuida las murallas de la ciudad de hierro y no deja entrar a nadie vivo.',
      drops: [{ itemId: 'mat_hierro_dite', chance: 0.5, kind: 'own' }, { itemId: 'mat_cuerno_demonio', chance: 0.2, kind: 'related' }] }),
  ];
  for (const e of enemies) for (const d of e.drops || []) d.source = SRC;
  S.enemies = (S.enemies || []).concat(enemies);
  S.items = S.items.concat([
    M('mat_cadena_condenado', 'Eslabón de condenado', 22, 'uncommon', 'Un eslabón de hierro negro, frío aunque esté en el Infierno.', { t: '#4a4a50', r: '#8a8a90' }, 'condenado_circulo'),
    M('mat_vibora_furia', 'Víbora de furia', 23, 'uncommon', 'Una de las víboras del pelo de una furia. Seca, pero todavía sisea.', { t: '#406030', r: '#80b060' }, 'furia_infernal'),
    M('mat_hierro_dite', 'Hierro de Dite', 25, 'rare', 'Hierro de las murallas de la ciudad del Infierno. Nunca se enfría del todo.', { t: '#2a2020', r: '#c04020' }, 'guardian_dite'),
  ]);
  // las criaturas de antes de los círculos se mudan: los pecados ya no aparecen sueltos
  for (const id of ['circulo_pecados', 'ciudad_dite', 'rio_estigia']) {
    const r = find('regions', id);
    if (r && r.encounter && r.encounter.spawnWeights) r.encounter = Object.assign({}, r.encounter, { spawnWeights: Object.assign({}, r.encounter.spawnWeights, { boss: 0 }) });
  }
})(window.Aventurs);
