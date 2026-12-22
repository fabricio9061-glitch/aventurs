/* ============================================================
   Aventurs — Siete jefes de nivel bajo (v3.307.0)

   Pedido de Anibal: "hay que agregar más jefes de nivel 1-5 al 11-15".
   Había 12 jefes del 1 al 15 y ninguno en el 1, 2, 4 y 9. Se suman:
     1 Colmillo Viejo (Bosque Sombrío)      2 La Rata Reina (debajo del Pueblo)
     4 Malvo el Tuerto (Camino Real)        7 La Mantícora Madre (Pradera de los Cíclopes)
     9 Capitán Sal Negra (Alta Mar)        12 La Bruja de la Ciénaga (Ciénaga Primordial)
    14 El Basilisco Rey (Bosque Petrificado)

   Cada uno trae su guarida, su trofeo, un objeto único y su misión.
   Lo propio de cada uno (habilidad y truco a media vida) está en
   firmas-criaturas.js e identidad.js; el efecto del lugar, en guaridas-fx.js.
   La vida y el daño se afinan en FIX (seed-precision.js) con tools/jefes-todo.js.
   Se carga antes de seed-trofeos.js: las recetas del objeto único salen solas.
   ============================================================ */
(function (A) {
  'use strict';
  const S = A.Seed = A.Seed || {};
  const B = A.Balance;
  const SRC = 'v3307';
  const gp = (t, r, k) => B.Economy.gearPrice(t, r, k);

  // ---------- guaridas ----------
  const NO_FIGHT = { minEnemies: 0, maxEnemies: 0, allowMixed: false, spawnWeights: { weak: 0, normal: 0, strong: 0, boss: 0 } };
  const LAIR = (lvl, o) => Object.assign({ type: 'lair', distance: 1, icon: '', tier: [lvl, lvl], unlockConditions: { minLevel: lvl }, encounter: NO_FIGHT, altar: null, _source: SRC }, o);
  const lairs = [
    LAIR(1, { id: 'claro_colmillo', name: 'Claro del Jabalí', boss: 'colmillo_viejo', biome: 'forest', connections: ['bosque_sombrio'], pos: { x: 1835, y: 1285 }, labelAt: 'l',
      description: 'Un claro con la tierra dada vuelta y los troncos pelados a colmillazos. Hay lanzas viejas clavadas en el barro: ninguna le hizo nada.' }),
    LAIR(2, { id: 'cloacas_pueblo', name: 'Cloacas del Pueblo', boss: 'rata_reina', biome: 'crypt', connections: ['pueblo_inicial'], pos: { x: 2215, y: 1395 }, labelAt: 'r',
      description: 'Túneles de ladrillo debajo de las casas, con el agua hasta los tobillos. En la oscuridad se prenden de a dos cientos de ojitos rojos.' }),
    LAIR(4, { id: 'guarida_malvo', name: 'Guarida de Malvo', boss: 'malvo_tuerto', biome: 'ruins', connections: ['camino_real'], pos: { x: 2345, y: 1500 }, labelAt: 'b',
      description: 'Una torre de vigía abandonada al costado del camino. Los bandidos la llenaron de carretas robadas y nadie volvió a cobrar peaje legal por acá.' }),
    LAIR(7, { id: 'cubil_manticora', name: 'Cubil de la Mantícora', boss: 'manticora_madre', biome: 'mountain', connections: ['pradera_ciclopes'], pos: { x: 2790, y: 1815 }, labelAt: 'b',
      description: 'Una cornisa de piedra roja llena de huesos y púas clavadas en la pared. Se oyen cachorros más adentro.' }),
    LAIR(9, { id: 'galeon_sal_negra', name: 'Galeón de Sal Negra', boss: 'capitan_sal_negra', biome: 'sea', connections: ['alta_mar'], pos: { x: 2170, y: 1985 }, labelAt: 'r',
      description: 'Un galeón de velas negras con el casco blanco de sal. Navega en círculos y no baja el ancla en ningún puerto.' }),
    LAIR(12, { id: 'choza_bruja', name: 'Choza de la Bruja', boss: 'bruja_cienaga', biome: 'swamp', connections: ['cienaga_primordial', 'jardin_carmesi'], pos: { x: 3120, y: 1490 }, labelAt: 'l',
      description: 'Una choza torcida parada sobre raíces, en el borde de la ciénaga. Adentro hierve un caldero y la puerta se abre sola.' }),
    LAIR(14, { id: 'gruta_basilisco', name: 'Gruta del Basilisco', boss: 'basilisco_rey', biome: 'cave', connections: ['bosque_petreo'], pos: { x: 3095, y: 1020 }, labelAt: 'r',
      description: 'Una cueva llena de estatuas: guerreros, ciervos, hasta un pájaro en el aire. Todas miran hacia el fondo con la misma cara de susto.' }),
  ];
  S.regions = (S.regions || []).concat(lairs);
  for (const l of lairs) for (const id of l.connections) {
    const r = S.regions.find((x) => x.id === id);
    if (r && !(r.connections || []).includes(l.id)) r.connections = (r.connections || []).concat(l.id);
  }

  // ---------- los jefes ----------
  const own = (id) => ({ itemId: id, chance: 1, source: SRC, kind: 'own' });
  const rel = (id, ch) => ({ itemId: id, chance: ch || 0.25, source: SRC, kind: 'related' });
  const uni = (id) => ({ itemId: id, chance: 0.25, source: SRC, kind: 'unique' });
  const BOSS = (o) => Object.assign({ icon: '', category: 'boss', spawn: { min: 1, max: 1, weight: 1, groupable: false }, tameable: false, autoLoot: false, _source: SRC }, B.enemyStats(o.tier, 'boss'), o);
  const bosses = [
    BOSS({ id: 'colmillo_viejo', name: 'Colmillo Viejo', tier: 1, family: ['beast'], tags: ['charge'], biome: ['forest'], speed: 11, regions: ['claro_colmillo'],
      skills: ['piel_gruesa', 'enfurecer'], sprite: { t: 'jabali', b: '#4a4038', c: '#8a8a90' },
      description: 'El jabalí de hierro. Tiene puntas de lanza oxidadas metidas en el lomo y un colmillo partido más largo que tu brazo.',
      drops: [own('mat_colmillo_hierro'), rel('mat_colmillo_jabali'), rel('mat_piel'), rel('carne_bestia', 0.5), uni('jb_espada_colmillo')] }),
    BOSS({ id: 'rata_reina', name: 'La Rata Reina', tier: 2, family: ['beast'], tags: ['swarm', 'poison'], biome: ['crypt'], speed: 12, regions: ['cloacas_pueblo'],
      skills: ['infectar', 'invocar', 'enfurecer'], summons: { id: 'rata', count: 1 }, sprite: { t: 'rata', b: '#5a4a48', c: '#c08a80', e: '#ff4040' },
      description: 'Nadie la vio entera: es una rata enorme cubierta de otras ratas. Cuando se mueve, se mueve toda la cloaca.',
      drops: [own('mat_corona_ratas'), rel('mat_diente_rata'), rel('mat_pelo_rata'), rel('mat_cola_rata', 0.4), uni('jb_anillo_ratas')] }),
    BOSS({ id: 'malvo_tuerto', name: 'Malvo el Tuerto', tier: 4, family: ['humanoid'], tags: ['leader'], biome: ['ruins'], speed: 13, regions: ['guarida_malvo'],
      skills: ['lider', 'robar', 'invocar', 'enfurecer'], summons: { id: 'bandido', count: 1, hp: 0.5 }, sprite: { t: 'bandido', b: '#5a3a2a', c: '#a03a2a' },
      description: 'Jefe de los bandidos del Camino Real. Perdió un ojo en un duelo y desde entonces no volvió a perder ninguno.',
      drops: [own('mat_parche_malvo'), rel('mat_tela_panuelo_bandido'), rel('mat_oro'), rel('cuerda'), uni('jb_daga_malvo')] }),
    BOSS({ id: 'manticora_madre', name: 'La Mantícora Madre', tier: 7, family: ['beast', 'flying'], tags: ['flying', 'poison'], biome: ['mountain'], speed: 13, regions: ['cubil_manticora'],
      skills: ['vuelo', 'picadura', 'rugido', 'enfurecer'], sprite: { t: 'manticora', b: '#8a4a2a', c: '#3a1a1a' },
      description: 'El doble de grande que las otras y con el doble de púas. Atrás de ella hay tres cachorros, y no va a dejar que te acerques.',
      drops: [own('mat_cola_manticora'), rel('mat_pua_manticora', 0.5), rel('mat_veneno'), rel('mat_garra'), uni('jb_arco_puas')] }),
    BOSS({ id: 'capitan_sal_negra', name: 'Capitán Sal Negra', tier: 9, family: ['humanoid'], tags: ['pirate', 'leader'], biome: ['sea'], speed: 12, regions: ['galeon_sal_negra'],
      skills: ['lobo_mar', 'disparo', 'invocar', 'enfurecer'], summons: { id: 'grumete_pirata', count: 1, lift: 3 }, sprite: { t: 'pirata', b: '#1a1a24', c: '#d8dce0' },
      description: 'El mar lo devolvió tres veces y cada vez con más sal encima. Tiene la barba blanca y dura, y un cañón para cada visita.',
      drops: [own('mat_brujula_sal'), rel('doblon', 0.6), rel('ron_anejo'), rel('mat_perla'), uni('jb_sable_sal')] }),
    BOSS({ id: 'bruja_cienaga', name: 'La Bruja de la Ciénaga', tier: 12, family: ['humanoid', 'arcane'], tags: ['curse', 'poison'], biome: ['swamp'], speed: 11, regions: ['choza_bruja'],
      skills: ['mente_arcana', 'maldicion', 'curarse', 'enfurecer'], sprite: { t: 'bruja', b: '#2a3a22', c: '#7ab04a' },
      description: 'Vieja como el barro. Dice que le pone al caldero un poco de cada viajero, y te mira como quien elige verdura.',
      drops: [own('mat_ojo_caldero'), rel('mat_belladona', 0.5), rel('mat_hongo_rojo'), rel('pocion_mana'), uni('jb_baculo_cienaga')] }),
    BOSS({ id: 'basilisco_rey', name: 'El Basilisco Rey', tier: 14, family: ['reptile'], tags: ['gaze', 'poison', 'petrify'], biome: ['cave'], speed: 10, regions: ['gruta_basilisco'],
      skills: ['mirada', 'venenoso', 'piel_gruesa', 'enfurecer'], sprite: { t: 'serpiente', s: 1.1, b: '#2a4a3a', c: '#a0b060', a: '#e0c040', e: '#ffd040', o: { big: true, crown: true } },
      description: 'Una cresta de hueso le hace de corona. Las estatuas de su gruta no las talló nadie.',
      drops: [own('mat_cresta_basilisco'), rel('mat_ojo_basilisco', 0.4), rel('mat_escama_ancestral', 0.5), rel('mat_esmeralda'), uni('jb_talisman_basilisco')] }),
  ];
  S.enemies = (S.enemies || []).concat(bosses);

  // ---------- trofeos ----------
  const M = (id, name, tier, ownOf, tint, description) => ({ id, name, type: 'item', subtype: 'material', rarity: 'legendary', value: B.Economy.materialValue(tier, 'legendary'), weight: 0, stack: 99, description, tint, ownOf, trophy: true, _src: SRC });
  const ACC = (o) => Object.assign({ type: 'item', subtype: 'accessory', icon: '', weight: 0, stack: 1, rarity: 'epic', value: gp(o.tier, 'epic'), _source: SRC }, o);
  S.items = (S.items || []).concat([
    M('mat_colmillo_hierro', 'Colmillo de hierro', 1, 'colmillo_viejo', { b: '#8a8a94', c: '#d8dce4' }, 'Partido en la punta y pesado como un martillo. Tiene hierro de verdad adentro.'),
    M('mat_corona_ratas', 'Corona de colas', 2, 'rata_reina', { b: '#a07068', c: '#e0a898' }, 'Colas de rata anudadas en círculo. La reina la llevaba puesta.'),
    M('mat_parche_malvo', 'Parche de Malvo', 4, 'malvo_tuerto', { b: '#2a1a14', c: '#a03a2a' }, 'Cuero negro con una costura roja. Del lado de adentro hay un mapa chiquito del Camino Real.'),
    M('mat_cola_manticora', 'Cola de la Mantícora Madre', 7, 'manticora_madre', { b: '#5a2a1a', c: '#e08a4a' }, 'Todavía tiene púas cargadas. Agarrala del lado que no pincha.'),
    M('mat_brujula_sal', 'Brújula de sal', 9, 'capitan_sal_negra', { b: '#c8a050', c: '#f0f4f8' }, 'No marca el norte: marca dónde está el barco más cerca. Le salen cristales de sal si la dejás quieta.'),
    M('mat_ojo_caldero', 'Ojo del caldero', 12, 'bruja_cienaga', { b: '#3a5a2a', c: '#b0f060' }, 'Quedó flotando cuando se apagó el fuego. Parpadea cuando mentís.'),
    M('mat_cresta_basilisco', 'Cresta del Basilisco Rey', 14, 'basilisco_rey', { b: '#6a7a4a', c: '#e8d060' }, 'La corona de hueso del rey. Está tibia y todo lo que toca se pone un poco gris.'),
    // ---------- objetos únicos (los accesorios) ----------
    ACC({ id: 'jb_anillo_ratas', name: 'Anillo de la Rata Reina', tier: 2, acc: { speed: 2, immune: ['noheal'] }, tint: { a: '#8a8078', g: '#ff5a5a' },
      description: 'Los ojos del anillo te siguen. +2 de velocidad, y las heridas sucias no te cortan la curación.' }),
    ACC({ id: 'jb_talisman_basilisco', name: 'Talismán del Basilisco Rey', tier: 14, acc: { armor: 3, thorns: 0.2, immune: ['petrify'] }, tint: { a: '#6a7a4a', g: '#ffd040' },
      description: 'Un ojo cerrado, tallado en su propia escama. +3 de armadura, devuelve parte del daño y nadie te convierte en piedra.' }),
  ]);

  // ---------- objetos únicos (las armas) ----------
  const W = (o) => Object.assign({ type: 'weapon', icon: '', magic: false, weight: 2, rarity: 'epic', value: gp(o.tier, 'epic'), _source: SRC }, o);
  S.weapons = (S.weapons || []).concat([
    W({ id: 'jb_espada_colmillo', name: 'Espada del Colmillo Viejo', damage: '1d6+1', tier: 1, statusEffect: { type: 'bleed', chance: 0.2, turns: 2, value: 1 },
      description: 'El colmillo del jabalí con un mango de cuero. Corta torcido, y por eso cuesta tanto que cierre.' }),
    W({ id: 'jb_daga_malvo', name: 'Daga de Malvo', damage: '2d4+2', tier: 4, weight: 1, statusEffect: { type: 'blind', chance: 0.2, turns: 1, value: 1 },
      description: 'La que le ganó todos los duelos menos uno. A veces deja al otro sin ver.' }),
    W({ id: 'jb_arco_puas', name: 'Arco de púas', damage: '2d8+3', tier: 7, statusEffect: { type: 'poison', chance: 0.35, turns: 3, value: 2 },
      description: 'Hecho con la cola de la Mantícora Madre. No tira flechas: tira púas con veneno.' }),
    W({ id: 'jb_sable_sal', name: 'Sable de Sal Negra', damage: '3d8+1', tier: 9, statusEffect: { type: 'bleed', chance: 0.35, turns: 3, value: 3 },
      description: 'La hoja tiene sal pegada hasta el filo. Cada corte arde el doble.' }),
    W({ id: 'jb_baculo_cienaga', name: 'Báculo de la Ciénaga', damage: '3d6+3', tier: 12, magic: true, mana: 9, spellBonus: 2, statusEffect: { type: 'poison', chance: 0.3, turns: 3, value: 4 }, tint: { c: '#4a6a2a', g: '#b0f060' },
      description: 'Una raíz retorcida con una luz verde en la punta. +2 de poder mágico y +9 de maná; el golpe envenena.' }),
  ]);

  // ---------- misiones ----------
  const xpn = (l) => B.Progression.xpToNext(l);
  const round = (n, k) => Math.max(k, Math.round(n / k) * k);
  const prize = (l) => ({ xp: round(xpn(l) * 0.2, 5), coins: round(gp(l, 'epic'), 10) });
  const Q = (id, giver, lvl, boss, o) => Object.assign({ id, giver, minLevel: lvl, hunt: true, turnIn: true, _source: SRC, reward: prize(lvl) }, o, {
    offer: `${o.offer} Es para nivel ${lvl}.`, objectives: [{ type: 'kill', enemy: boss, count: 1, text: o.goal }] });
  const quests = [
    Q('sq_jefe_colmillo', 'npc_mercader_pueblo', 1, 'colmillo_viejo', { title: 'El jabalí de hierro', goal: 'Derrotá a Colmillo Viejo',
      offer: 'Un jabalí me volcó la carreta y se fue como si nada, con tres lanzas clavadas en el lomo. Los cazadores le dicen Colmillo Viejo. Tiene su claro en el Bosque Sombrío.',
      text: 'Borgan quiere que derrotes a Colmillo Viejo en el Claro del Jabalí (saliendo del Bosque Sombrío).',
      done: 'Borgan mide el colmillo con las dos manos y no le alcanzan. "Con esto pago la carreta y sobra para vos."' }),
    Q('sq_jefe_rata', 'npc_tabernero_pueblo', 2, 'rata_reina', { title: 'La que manda en el sótano', goal: 'Derrotá a la Rata Reina',
      offer: 'Maté una rata y vinieron diez. Maté diez y a la noche faltaba un jamón entero, con hueso. Hay una reina, te lo juro, y vive en las cloacas de abajo del Pueblo.',
      text: 'Maela quiere que derrotes a la Rata Reina en las Cloacas del Pueblo.',
      done: 'Maela baja al sótano, escucha un rato largo y sube sonriendo. "Nada. Ni una patita."' }),
    Q('sq_jefe_malvo', 'npc_guardia_pueblo', 4, 'malvo_tuerto', { title: 'Se busca: Malvo', goal: 'Derrotá a Malvo el Tuerto',
      offer: 'Los bandidos del Camino Real tienen jefe: Malvo, uno al que le falta un ojo. Se metió en la vieja torre de vigía y cobra por pasar. Yo solo no puedo dejar el Pueblo.',
      text: 'Tomas el guardia quiere que derrotes a Malvo el Tuerto en su guarida (saliendo del Camino Real).',
      done: 'Tomas descuelga el cartel de "Se busca", lo dobla y te lo da. "De recuerdo. Y esto es la recompensa."' }),
    Q('sq_jefe_manticora', 'npc_montero_velmora', 7, 'manticora_madre', { title: 'La madre de las púas', goal: 'Derrotá a la Mantícora Madre',
      offer: 'Cacé mantícoras toda mi vida y nunca vi una así: me dejó un halcón clavado en un árbol, desde el otro lado de la pradera. Tiene el cubil pasando la Pradera de los Cíclopes.',
      text: 'Vasko quiere que derrotes a la Mantícora Madre en su cubil (saliendo de la Pradera de los Cíclopes).',
      done: 'Vasko mira la cola y se saca el sombrero. "A los cachorros los cuido yo. Con ellos todavía se puede hablar."' }),
    Q('sq_jefe_sal_negra', 'npc_capitana_puerto', 9, 'capitan_sal_negra', { title: 'Velas negras', goal: 'Derrotá al Capitán Sal Negra',
      offer: 'Hay un galeón de velas negras dando vueltas en Alta Mar. Es de Sal Negra. Lo vi hundirse yo misma hace seis años, y ahí está otra vez. Sacalo del agua de una buena vez.',
      text: 'Irena quiere que derrotes al Capitán Sal Negra en su galeón (saliendo de Alta Mar).',
      done: 'Irena tira la brújula sobre el mapa. La aguja gira y no se detiene. "Entonces esta vez sí se fue."' }),
    Q('sq_jefe_bruja', 'npc_boticaria_velmora', 12, 'bruja_cienaga', { title: 'Lo que hierve en la ciénaga', goal: 'Derrotá a la Bruja de la Ciénaga',
      offer: 'Le compraba hierbas a una vieja de la ciénaga, hasta que en un frasco encontré un anillo. Con el dedo adentro. La choza está entre el Jardín Carmesí y la Ciénaga Primordial.',
      text: 'Orsolya quiere que derrotes a la Bruja de la Ciénaga en su choza (saliendo del Jardín Carmesí o de la Ciénaga Primordial).',
      done: 'Orsolya tira todos los frascos de la bruja uno por uno. "Voy a tener que cambiar de proveedora."' }),
    Q('sq_jefe_basilisco', 'npc_sabia_bastion', 14, 'basilisco_rey', { title: 'El rey de las estatuas', goal: 'Derrotá al Basilisco Rey',
      offer: 'En una gruta del Bosque Petrificado hay estatuas que nadie esculpió. Una es de mi maestro. Las hace el Basilisco Rey con los ojos. No le sostengas la mirada.',
      text: 'Seren quiere que derrotes al Basilisco Rey en su gruta (saliendo del Bosque Petrificado).',
      done: 'Seren cierra los ojos un momento. "Las estatuas no van a volver. Pero no va a haber ninguna más."' }),
  ];
  for (const q of quests) delete q.goal;
  S.quests = (S.quests || []).concat(quests);
})(window.Aventurs);
