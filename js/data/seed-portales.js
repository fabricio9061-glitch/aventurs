/* ============================================================
   Aventurs — v3.38: las grietas del tiempo
   Dos portales en el mapa: uno al pasado (la Era de los Dinosaurios,
   nivel 12 a 16) y otro al futuro (el Mundo de las Máquinas, nivel 17
   a 20). Se abren a mitad de la historia: el del pasado cuando llegás
   al Bastión del Alba; el del futuro cuando cae el Gólem Primordial.
   Todo lo nuevo está acá (lugares, criaturas, objetos, gente y
   misiones); lo de antes no cambia, solo se le suman caminos.
   v3.39.3: cada grieta junto a su tierra: la del pasado sale de la
   Fortaleza Caída (oeste) y la del futuro del Desierto de Cristal (este).
   ============================================================ */

(function (A) {
  'use strict';
  const S = A.Seed = A.Seed || {};
  const B = A.Balance;

  // ---------- ayudas ----------
  const NO_FIGHT = { minEnemies: 0, maxEnemies: 0, allowMixed: false, spawnWeights: { weak: 0, normal: 0, strong: 0, boss: 0 } };
  const FIGHT = { minEnemies: 1, maxEnemies: 3, allowMixed: true, spawnWeights: { weak: 25, normal: 50, strong: 25, boss: 0 } };
  /** Números de una criatura según su nivel y categoría (la misma curva que todas). */
  function stats(tier, cat, prof) {
    const s = B.enemyStats(tier, cat, prof || {});
    return { health: s.health, damage: s.damage, armor: s.armor, attack: s.attack, difficulty: s.difficulty };
  }
  /** Valor de un material: como los demás, según el nivel de quien lo suelta y su rareza. */
  const val = (t, r) => B.Economy.materialValue(t, r);
  const SPAWN = (min, max) => ({ min, max, weight: 1, groupable: true });

  // ============================================================
  // Lugares
  // ============================================================
  const regions = [
    // --- los dos portales (en el mapa de siempre) ---
    { id: 'grieta_pasado', name: 'Grieta del Pasado', type: 'road', biome: 'portal', portal: 'past', tier: [12, 12], connections: ['fortaleza_caida', 'campamento_ambar'], distance: 1, pos: { x: 1471, y: 1442 }, labelAt: 'l', icon: '',
      description: 'Un tajo en el aire, del alto de una torre, que huele a selva mojada. Del otro lado se oyen rugidos que no son de este mundo... ni de este tiempo.',
      unlockConditions: { minLevel: 12, requiredQuests: ['mq7b_heraldo'], warningText: 'La grieta todavía está cerrada. Se abre cuando termines con el Heraldo de la Ceniza. Está junto a la Fortaleza Caída, en el oeste.' }, encounter: NO_FIGHT },
    { id: 'grieta_futuro', name: 'Grieta del Futuro', type: 'road', biome: 'portal', portal: 'future', tier: [17, 17], connections: ['desierto_cristal', 'refugio_resistencia'], distance: 1, pos: { x: 3330, y: 1566 }, labelAt: 'b', icon: '',
      description: 'Un tajo en el aire que zumba como mil abejas de metal. Del otro lado brillan luces rojas que se prenden y se apagan.',
      unlockConditions: { minLevel: 17, requiredQuests: ['mq9c_golem'], warningText: 'La grieta todavía está cerrada. Se abre cuando cae el Gólem Primordial.' }, encounter: NO_FIGHT },

    // --- La Era de los Dinosaurios (arriba, a la derecha del mapa) ---
    { id: 'campamento_ambar', name: 'Campamento del Ámbar', type: 'safe', biome: 'jungle', tier: [12, 12], connections: ['grieta_pasado', 'selva_helechos', 'pantano_brea'], distance: 1, pos: { x: 623, y: 1531 }, labelAt: 'b', icon: '',
      description: 'Unas chozas de hueso y hojas gigantes, al lado de donde se abre la grieta. Acá viven los de la tribu del Ámbar y una exploradora que cruzó antes que vos.',
      unlockConditions: { minLevel: 12 }, encounter: FIGHT },
    { id: 'selva_helechos', name: 'Selva de Helechos', type: 'combat', biome: 'jungle', tier: [12, 13], connections: ['campamento_ambar', 'pantano_brea', 'valle_volcanes'], distance: 2, pos: { x: 609, y: 1317 }, labelAt: 't', icon: '',
      description: 'Helechos más altos que una casa y un calor que pega la ropa al cuerpo. Algo corre entre las hojas, en manada.',
      unlockConditions: { minLevel: 12 }, encounter: FIGHT },
    { id: 'pantano_brea', name: 'Pantano de Brea', type: 'combat', biome: 'swamp', tier: [13, 15], connections: ['campamento_ambar', 'selva_helechos', 'valle_volcanes'], distance: 2, pos: { x: 424, y: 1421 }, labelAt: 'r', icon: '',
      description: 'Charcos de brea negra que burbujean. Los huesos que asoman dicen que acá se quedó pegado más de uno.',
      unlockConditions: { minLevel: 13 }, encounter: FIGHT },
    { id: 'valle_volcanes', name: 'Valle de los Volcanes', type: 'combat', biome: 'volcano', tier: [14, 16], connections: ['selva_helechos', 'pantano_brea', 'nido_tirano'], distance: 2, pos: { x: 438, y: 1194 }, labelAt: 'b', icon: '',
      description: 'Volcanes jóvenes que todavía escupen fuego y manadas enormes que pastan entre la ceniza. El suelo tiembla cuando caminan.',
      unlockConditions: { minLevel: 14 }, encounter: FIGHT },
    { id: 'nido_tirano', name: 'Nido del Tirano', type: 'lair', boss: 'tirano_rey', biome: 'jungle', tier: [16, 16], connections: ['valle_volcanes'], distance: 1, pos: { x: 600, y: 1034 }, labelAt: 'b', icon: '',
      description: 'Un claro aplastado, lleno de huesos roídos. En el centro duerme el rey de todos los lagartos, con una corona que nadie le puso.',
      unlockConditions: { minLevel: 16 }, encounter: NO_FIGHT, altar: null },

    // --- El Mundo de las Máquinas (abajo, a la derecha del mapa) ---
    { id: 'refugio_resistencia', name: 'Refugio de la Resistencia', type: 'safe', biome: 'machine', tier: [17, 17], connections: ['grieta_futuro', 'ciudad_ruinas', 'fabrica_infinita'], distance: 1, pos: { x: 3519, y: 1814 }, labelAt: 'b', icon: '',
      description: 'Un túnel de tren tapado con chatarra. Adentro, los últimos humanos de este tiempo se esconden de las máquinas y arreglan lo que pueden.',
      unlockConditions: { minLevel: 17 }, encounter: FIGHT },
    { id: 'ciudad_ruinas', name: 'Ciudad en Ruinas', type: 'combat', biome: 'machine', tier: [17, 18], connections: ['refugio_resistencia', 'fabrica_infinita', 'torre_datos'], distance: 2, pos: { x: 3600, y: 2024 }, labelAt: 't', icon: '',
      description: 'Edificios rotos hasta donde llega la vista. Las calles están vacías... salvo por los drones que las patrullan.',
      unlockConditions: { minLevel: 17 }, encounter: FIGHT },
    { id: 'fabrica_infinita', name: 'Fábrica sin Fin', type: 'combat', biome: 'factory', tier: [18, 19], connections: ['refugio_resistencia', 'ciudad_ruinas', 'torre_datos'], distance: 2, pos: { x: 3744, y: 1851 }, labelAt: 'b', icon: '',
      description: 'Cintas que no paran nunca, brazos de metal y chispas. Acá las máquinas se hacen a sí mismas, de a miles.',
      unlockConditions: { minLevel: 18 }, encounter: FIGHT },
    { id: 'torre_datos', name: 'Torre de Datos', type: 'combat', biome: 'machine', tier: [19, 20], connections: ['ciudad_ruinas', 'fabrica_infinita', 'nucleo_omega'], distance: 2, pos: { x: 3823, y: 2058 }, labelAt: 'b', icon: '',
      description: 'Una aguja negra que toca las nubes, llena de luces. Todo lo que las máquinas saben pasa por acá.',
      unlockConditions: { minLevel: 19 }, encounter: FIGHT },
    { id: 'nucleo_omega', name: 'Núcleo Omega', type: 'lair', boss: 'omega', biome: 'machine', tier: [20, 20], connections: ['torre_datos'], distance: 1, pos: { x: 4024, y: 1995 }, labelAt: 'b', icon: '',
      description: 'En la punta de la torre, una sala fría y redonda. En el medio flota un ojo rojo que piensa por todas las máquinas del mundo.',
      unlockConditions: { minLevel: 20 }, encounter: NO_FIGHT, altar: null },
  ];
  for (const r of regions) r._source = 'v338';
  S.regions = (S.regions || []).concat(regions);
  // los caminos de siempre ahora también llevan a las grietas
  // v3.39.3: cada grieta junto a su tierra: la del pasado sale de la Fortaleza Caída (oeste), la del futuro del Desierto de Cristal (este)
  for (const [id, to] of [['fortaleza_caida', 'grieta_pasado'], ['desierto_cristal', 'grieta_futuro']]) {
    const r = S.regions.find((x) => x.id === id);
    if (r && !(r.connections || []).includes(to)) r.connections = (r.connections || []).concat(to);
  }
  for (const [id, to] of [['bastion_alba', 'grieta_pasado'], ['cienaga_primordial', 'grieta_futuro']]) {
    const r = S.regions.find((x) => x.id === id);
    if (r && r.connections) r.connections = r.connections.filter((c) => c !== to);
  }

  // ============================================================
  // Criaturas
  // ============================================================
  const D = (o) => Object.assign({ icon: '', tameable: false, autoLoot: true, _source: 'v338' }, o);
  const enemies = [
    // ---------------- el pasado ----------------
    D({ id: 'compsognato', petSkills: ['doble', 'furia'], name: 'Compsognato', tier: 12, category: 'weak', family: ['beast', 'reptile'], tags: ['small', 'pack'], biome: ['jungle'], speed: 15, regions: ['selva_helechos'], spawn: SPAWN(2, 4), ...stats(12, 'weak'), skills: ['manada', 'mordida', 'escurridizo'], tameable: true,
      description: 'Un dinosaurio del tamaño de una gallina. Solo no asusta a nadie; el problema es que nunca anda solo.',
      sprite: { t: 'dino', b: '#7a8a3a', c: '#d0d890', h: '#4a5a2a', a: '#efe6d0', e: '#ffdd00', s: 0.7, o: { kind: 'raptor', stripes: true } },
      drops: [{ itemId: 'mat_hueso_dino', chance: 0.4, kind: 'own' }, { itemId: 'carne_cruda', chance: 0.3, kind: 'related' }] }),
    D({ id: 'velocirraptor', petSkills: ['escurridizo', 'doble', 'furia'], name: 'Velocirraptor', tier: 12, category: 'normal', family: ['beast', 'reptile'], tags: ['pack', 'fast'], biome: ['jungle'], speed: 15, regions: ['selva_helechos', 'campamento_ambar'], spawn: SPAWN(1, 3), ...stats(12, 'normal', { dmg: 1.1, hp: 0.9 }), skills: ['manada', 'emboscada', 'zarpazo'], tameable: true,
      description: 'Rápido, listo y con una garra en cada pata como un cuchillo. Cazan en grupo: mientras uno te mira, otro te rodea.',
      sprite: { t: 'dino', b: '#8a6a3a', c: '#d8c090', h: '#4a3a20', a: '#efe6d0', e: '#ffdd00', o: { kind: 'raptor', stripes: true } },
      drops: [{ itemId: 'mat_garra_raptor', chance: 0.45, kind: 'own' }, { itemId: 'mat_hueso_dino', chance: 0.25, kind: 'related' }, { itemId: 'carne_cruda', chance: 0.25, kind: 'related' }] }),
    D({ id: 'cazador_tribu', name: 'Cazador de la tribu', tier: 13, category: 'normal', family: ['humanoid'], tags: ['hunter'], biome: ['jungle'], speed: 12, regions: ['selva_helechos'], spawn: SPAWN(1, 2), ...stats(13, 'normal'), skills: ['emboscada', 'disparo', 'valiente'], coins: true,
      description: 'De la tribu de los Colmillos, enemigos de los del Ámbar. Te ven como una presa rara y te tiran lanzas desde los helechos.',
      sprite: { t: 'humanoid', sk: '#b07a50', h: '#2a1a10', cl: '#8a6a3a', cl2: '#5a4020', m: '#e8e0c8', wd: '#6a4a2a', a: '#d0a040', e: '#201510', o: { size: 'medium', hair: 'messy', outfit: 'fur', weapon: 'spear', beard: 'short' } },
      drops: [{ itemId: 'mat_hueso_dino', chance: 0.35, kind: 'related' }, { itemId: 'mat_ambar', chance: 0.12, kind: 'related' }] }),
    D({ id: 'pterodactilo', petSkills: ['picada', 'escurridizo', 'rafaga', 'furia'], name: 'Pterodáctilo', tier: 13, category: 'normal', family: ['beast', 'reptile', 'flying'], tags: ['flying'], biome: ['jungle', 'swamp', 'volcano'], speed: 14, regions: ['selva_helechos', 'pantano_brea', 'valle_volcanes'], spawn: SPAWN(1, 2), ...stats(13, 'normal', { hp: 0.85, dmg: 1.05 }), skills: ['vuelo', 'picotazo', 'chillido'], tameable: true,
      description: 'Alas de cuero tan anchas como un carro y un pico largo como una espada. Baja en picada y vuelve a subir antes de que lo toques.',
      sprite: { t: 'ptero', b: '#8a5a3a', c: '#d0a070', wg: '#a06a4a', a: '#e0c080', r: '#d04020', e: '#ffdd00' },
      drops: [{ itemId: 'mat_cuero_ptero', chance: 0.45, kind: 'own' }, { itemId: 'mat_hueso_dino', chance: 0.25, kind: 'related' }] }),
    D({ id: 'dilofosaurio', tameable: true, tameItem: 'carne_cruda', name: 'Dilofosaurio', tier: 13, category: 'normal', family: ['beast', 'reptile'], tags: ['poison'], biome: ['jungle', 'swamp'], speed: 13, regions: ['selva_helechos', 'pantano_brea'], spawn: SPAWN(1, 2), ...stats(13, 'normal'), skills: ['acido', 'colmillos_veneno', 'mirada'],
      description: 'Abre una gorguera de colores para asustarte y, cuando te quedás mirando, te escupe veneno a los ojos.',
      sprite: { t: 'dino', b: '#4a8a4a', c: '#c0d080', a: '#e0a030', r: '#d04020', e: '#ffdd00', o: { kind: 'dilo' } },
      drops: [{ itemId: 'mat_glandula_dilo', chance: 0.45, kind: 'own' }, { itemId: 'mat_hueso_dino', chance: 0.25, kind: 'related' }] }),
    D({ id: 'triceratops', petSkills: ['caparazon', 'furia', 'pisoton'], name: 'Triceratops', tier: 14, category: 'strong', family: ['beast', 'reptile'], tags: ['big', 'armored'], biome: ['swamp', 'volcano'], speed: 9, regions: ['pantano_brea', 'valle_volcanes'], spawn: SPAWN(1, 1), ...stats(14, 'strong', { hp: 1.0, dmg: 0.9 }), skills: ['embestida', 'piel_gruesa', 'derribo'], tameable: true,
      description: 'Tres cuernos, una gorguera de hueso y el carácter de un toro con dolor de muelas. No come carne, pero eso no lo hace menos peligroso.',
      sprite: { t: 'beast', b: '#7a6a4a', c: '#c0b080', a: '#a05a30', t: '#f0e8d0', o: { len: 18, h: 10, leg: 4, legW: 2.2, head: 4, snout: 2.4, ears: 'none', tail: 'dino', frill: true, horns: 'tri', headLow: true, cx: 19.5 } },
      drops: [{ itemId: 'mat_cuerno_tri', chance: 0.55, kind: 'own' }, { itemId: 'mat_hueso_dino', chance: 0.25, kind: 'related' }, { itemId: 'carne_gigante', chance: 0.25, kind: 'related' }] }),
    D({ id: 'estegosaurio', tameable: true, tameItem: 'semillas', name: 'Estegosaurio', tier: 14, category: 'strong', family: ['beast', 'reptile'], tags: ['big'], biome: ['swamp', 'volcano'], speed: 8, regions: ['pantano_brea', 'valle_volcanes'], spawn: SPAWN(1, 1), ...stats(14, 'strong', { dmg: 0.9 }), skills: ['barrido', 'espinas', 'aguante'],
      description: 'Placas en el lomo y cuatro púas en la cola. Tiene el cerebro de una nuez, pero el coletazo de una catapulta.',
      sprite: { t: 'beast', b: '#5a7a4a', c: '#b0c080', a: '#c05a30', o: { len: 20, h: 10, leg: 4.5, legW: 2.2, head: 3.4, snout: 2.4, ears: 'none', tail: 'thag', back: 'plates', headLow: true, cx: 19.5, headX: -2.2 } },
      drops: [{ itemId: 'mat_placa_estego', chance: 0.55, kind: 'own' }, { itemId: 'mat_hueso_dino', chance: 0.25, kind: 'related' }, { itemId: 'carne_gigante', chance: 0.25, kind: 'related' }] }),
    D({ id: 'anquilosaurio', tameable: true, tameItem: 'semillas', name: 'Anquilosaurio', tier: 15, category: 'normal', family: ['beast', 'reptile'], tags: ['armored'], biome: ['swamp', 'volcano'], speed: 7, regions: ['pantano_brea', 'valle_volcanes'], spawn: SPAWN(1, 2), ...stats(15, 'normal', { hp: 1.05, dmg: 0.9 }), skills: ['caparazon', 'aturdir', 'piel_gruesa'],
      description: 'Un tanque con patas, cubierto de placas, con una maza de hueso en la punta de la cola. Si te pega en la cabeza, ves estrellas un rato.',
      sprite: { t: 'beast', b: '#6a6050', c: '#a89a80', a: '#4a4030', o: { len: 19, h: 8, leg: 4.6, legW: 2.2, head: 3.4, snout: 2.2, ears: 'none', tail: 'club', back: 'knobs', headLow: true, cx: 19.5, headX: -2.2 } },
      drops: [{ itemId: 'mat_placa_estego', chance: 0.35, kind: 'related' }, { itemId: 'mat_hueso_dino', chance: 0.35, kind: 'related' }] }),
    D({ id: 'espinosaurio', tameable: true, tameItem: 'pescado_fresco', name: 'Espinosaurio', tier: 15, category: 'strong', family: ['beast', 'reptile'], tags: ['big', 'aquatic'], biome: ['swamp'], speed: 11, regions: ['pantano_brea'], spawn: SPAWN(1, 1), ...stats(15, 'strong', { hp: 0.95, dmg: 0.88 }), skills: ['sumergirse', 'mordida', 'agarre'],
      description: 'Una vela enorme en el lomo y boca de cocodrilo. Espera quieto bajo la brea y sale de golpe, chorreando negro.',
      sprite: { t: 'dino', b: '#5a6a50', c: '#b0b890', a: '#c05030', e: '#ffcc00', o: { kind: 'spino' } },
      drops: [{ itemId: 'mat_vela_spino', chance: 0.55, kind: 'own' }, { itemId: 'mat_hueso_dino', chance: 0.25, kind: 'related' }, { itemId: 'mat_ambar', chance: 0.15, kind: 'related' }] }),
    D({ id: 'raptor_alfa', tameable: true, tameItem: 'carne_cruda', name: 'Raptor alfa', tier: 15, category: 'strong', family: ['beast', 'reptile'], tags: ['pack', 'leader'], biome: ['volcano', 'jungle'], speed: 15, regions: ['valle_volcanes'], spawn: SPAWN(1, 1), ...stats(15, 'strong', { hp: 0.9, dmg: 0.95 }), skills: ['lider', 'llamar_manada', 'zarpazo', 'emboscada'], summons: { id: 'velocirraptor', count: 1, hp: 0.6 },
      description: 'El jefe de la manada, con cicatrices de mil cacerías. Chilla una vez y aparece otro raptor de la nada.',
      sprite: { t: 'dino', b: '#6a3a2a', c: '#d0a070', h: '#2a1a10', a: '#efe6d0', e: '#ff4020', s: 1.1, o: { kind: 'raptor', stripes: true } },
      drops: [{ itemId: 'mat_garra_raptor', chance: 0.6, kind: 'own' }, { itemId: 'mat_ambar', chance: 0.15, kind: 'related' }] }),
    D({ id: 'braquiosaurio', tameable: true, tameItem: 'semillas', name: 'Braquiosaurio', tier: 16, category: 'strong', family: ['beast', 'reptile', 'giant'], tags: ['big'], biome: ['volcano'], speed: 6, regions: ['valle_volcanes'], spawn: SPAWN(1, 1), ...stats(16, 'strong', { hp: 1.15, dmg: 0.85 }), skills: ['gigante', 'pisoton', 'aguante', 'barrido'],
      description: 'Tan alto que te tapa el sol. No quiere pelear con vos, pero si te pisa sin querer, es lo mismo.',
      sprite: { t: 'beast', b: '#6a7a8a', c: '#b0c0c8', o: { len: 18, h: 10, leg: 6, legW: 2.4, head: 2.8, snout: 2, ears: 'none', tail: 'dino', neck: 12, headX: -2 } },
      drops: [{ itemId: 'mat_hueso_dino', chance: 0.6, kind: 'related' }, { itemId: 'carne_gigante', chance: 0.4, kind: 'related' }, { itemId: 'mat_ambar', chance: 0.2, kind: 'related' }] }),
    D({ id: 'tirano_rey', name: 'Tiranosaurio Rey', tier: 16, category: 'boss', family: ['beast', 'reptile', 'giant', 'legendary'], tags: ['big', 'ancient'], biome: ['jungle'], speed: 11, regions: ['nido_tirano'], spawn: { min: 1, max: 1, weight: 1, groupable: false }, autoLoot: false,
      ...stats(16, 'boss', { hp: 0.95, dmg: 1.0 }), skills: ['rugido', 'mordida', 'agarre', 'pisoton', 'llamar_manada', 'enfurecer'], summons: { id: 'velocirraptor', count: 1, hp: 0.5 },
      defeatText: '{E} cae con un ruido que se oye en todo el valle. Los raptores se van corriendo. La corona rueda hasta tus pies.',
      description: 'El rey de todos los lagartos. Tiene dientes como bananas y un rugido que hace temblar los volcanes. Alguien le dejó una corona de oro: dicen que cayó por la grieta hace mucho.',
      sprite: { t: 'dino', b: '#4a3a2a', c: '#a88a60', a: '#d0a040', e: '#ff3020', m: '#e0b030', r: '#d02020', s: 1.08, o: { kind: 'rex', crown: true, stripes: true } },
      drops: [{ itemId: 'mat_diente_tirano', chance: 1, kind: 'own' }, { itemId: 'mat_ambar', chance: 0.5, kind: 'related' }, { itemId: 'corona_tirano', chance: 0.25, kind: 'unique' }, { itemId: 'mordida_tirano', chance: 0.2, kind: 'unique' }] }),

    // ---------------- el futuro ----------------
    D({ id: 'dron_cazador', name: 'Dron cazador', tier: 17, category: 'normal', family: ['construct', 'flying'], tags: ['flying', 'machine'], biome: ['machine'], speed: 14, regions: ['ciudad_ruinas', 'torre_datos', 'refugio_resistencia'], spawn: SPAWN(1, 3), ...stats(17, 'normal', { hp: 0.85, dmg: 1.05 }), skills: ['vuelo', 'constructo', 'disparo'],
      description: 'Una bola de metal con hélices y un ojo rojo. Te busca, te marca y dispara. Nunca se cansa.',
      sprite: { t: 'drone', m: '#5a6070', a: '#c0c8d0', e: '#ff3030', g: '#ff3030' },
      drops: [{ itemId: 'mat_chip', chance: 0.45, kind: 'own' }, { itemId: 'mat_bateria', chance: 0.25, kind: 'related' }] }),
    D({ id: 'perro_robot', tameable: true, tameItem: 'lata_aceite', name: 'Perro robot', tier: 17, category: 'normal', family: ['construct', 'beast'], tags: ['pack', 'machine'], biome: ['machine'], speed: 14, regions: ['ciudad_ruinas'], spawn: SPAWN(1, 3), ...stats(17, 'normal'), skills: ['manada', 'mordida', 'constructo'],
      description: 'Cuatro patas de acero y mandíbulas hidráulicas. Rastrea por el calor del cuerpo, así que esconderse no sirve.',
      sprite: { t: 'beast', b: '#6a7280', c: '#a0a8b4', a: '#ff3030', e: '#ff3030', o: { ears: 'small', tail: 'thin', eyes: 'glow', jaw: 'open', back: 'spikes' } },
      drops: [{ itemId: 'mat_circuito', chance: 0.45, kind: 'own' }, { itemId: 'mat_aleacion', chance: 0.2, kind: 'related' }] }),
    D({ id: 'nanoenjambre', name: 'Nanoenjambre', tier: 18, category: 'weak', family: ['construct'], tags: ['swarm', 'machine'], biome: ['machine', 'factory'], speed: 12, regions: ['ciudad_ruinas', 'fabrica_infinita'], spawn: SPAWN(2, 3), ...stats(18, 'weak'), skills: ['dividirse', 'acido', 'constructo'],
      description: 'Millones de máquinas chiquitas que se mueven como un charco de mercurio. Lo que tocan, lo desarman.',
      sprite: { t: 'slime', b: '#8a929c', c: '#d0d8e0', e: '#40e0ff' },
      drops: [{ itemId: 'mat_bateria', chance: 0.3, kind: 'related' }, { itemId: 'mat_chip', chance: 0.25, kind: 'related' }] }),
    D({ id: 'androide_soldado', name: 'Androide soldado', tier: 18, category: 'normal', family: ['construct', 'humanoid'], tags: ['machine'], biome: ['machine', 'factory'], speed: 12, regions: ['ciudad_ruinas', 'fabrica_infinita'], spawn: SPAWN(1, 2), ...stats(18, 'normal'), skills: ['constructo', 'disparo', 'guardia'],
      description: 'Hecho a imagen de las personas que reemplazó. Tiene cara, pero no tiene a nadie adentro.',
      sprite: { t: 'robot', sk: '#b0b8c0', m: '#7a828c', cl: '#3a404a', cl2: '#2a2e36', a: '#ff3030', g: '#ff3030', e: '#ff3030', o: { weapon: 'gun' } },
      drops: [{ itemId: 'mat_circuito', chance: 0.35, kind: 'related' }, { itemId: 'mat_aleacion', chance: 0.3, kind: 'related' }] }),
    D({ id: 'arana_mecanica', name: 'Araña mecánica', tier: 18, category: 'normal', family: ['construct', 'insect'], tags: ['machine'], biome: ['factory'], speed: 13, regions: ['fabrica_infinita'], spawn: SPAWN(1, 2), ...stats(18, 'normal', { dmg: 1.05 }), skills: ['constructo', 'telarana', 'paralizar'],
      description: 'Ocho patas de acero que caminan por las paredes. Te tira una red de cable y después te da una descarga.',
      sprite: { t: 'spider', b: '#4a505a', c: '#9aa4b0', a: '#ffcc33', e: '#ff3030' },
      drops: [{ itemId: 'mat_aleacion', chance: 0.45, kind: 'own' }, { itemId: 'mat_bateria', chance: 0.25, kind: 'related' }] }),
    D({ id: 'tanque_oruga', name: 'Tanque oruga', tier: 19, category: 'strong', family: ['construct'], tags: ['armored', 'machine', 'big'], biome: ['factory', 'machine'], speed: 6, regions: ['fabrica_infinita', 'torre_datos'], spawn: SPAWN(1, 1), ...stats(19, 'strong', { hp: 1.15, dmg: 1.05, armor: 1 }), skills: ['constructo', 'placas_adamantita', 'disparo', 'barrido'],
      description: 'Sin nadie adentro. Avanza aplastando lo que encuentra y su cañón no se equivoca dos veces.',
      sprite: { t: 'tank', m: '#5a6a50', h: '#2a2a2a', a: '#e0c040', g: '#ff3030', e: '#ff3030' },
      drops: [{ itemId: 'mat_aleacion', chance: 0.55, kind: 'related' }, { itemId: 'mat_bateria', chance: 0.35, kind: 'related' }] }),
    D({ id: 'mech_guerra', name: 'Mech de guerra', tier: 19, category: 'strong', family: ['construct', 'giant'], tags: ['machine', 'big'], biome: ['factory', 'machine'], speed: 8, regions: ['fabrica_infinita', 'torre_datos'], spawn: SPAWN(1, 1), ...stats(19, 'strong', { hp: 1.2, dmg: 1 }), skills: ['constructo', 'gigante', 'pisoton', 'campo_fuerza'],
      description: 'Un gigante de acero del alto de tres hombres. Cuando le pegás fuerte, se prende un escudo de luz azul.',
      sprite: { t: 'golem', b: '#5a6270', c: '#8a94a4', g: '#40e0ff', e: '#40e0ff' },
      drops: [{ itemId: 'mat_aleacion', chance: 0.5, kind: 'related' }, { itemId: 'mat_circuito', chance: 0.35, kind: 'related' }] }),
    D({ id: 'virus_ia', name: 'Virus de la IA', tier: 19, category: 'normal', family: ['spirit', 'arcane'], tags: ['ethereal', 'machine'], biome: ['machine'], speed: 15, regions: ['torre_datos'], spawn: SPAWN(1, 2), ...stats(19, 'normal', { hp: 0.85, dmg: 1.1 }), skills: ['etereo', 'antimagia', 'ilusion'],
      description: 'Un fantasma hecho de luz verde y números. Se mete en tu cabeza como se mete en las máquinas, y apaga tu magia.',
      sprite: { t: 'virus_ia', b: '#2aa050', c: '#80ffa0', e: '#ffffff', a: '#c0ffd0' },
      drops: [{ itemId: 'mat_codigo', chance: 0.45, kind: 'own' }, { itemId: 'mat_chip', chance: 0.25, kind: 'related' }] }),
    D({ id: 'exterminador', name: 'Exterminador', tier: 20, category: 'strong', family: ['construct', 'humanoid'], tags: ['machine', 'armored'], biome: ['machine'], speed: 11, regions: ['torre_datos'], spawn: SPAWN(1, 1), ...stats(20, 'strong'), skills: ['constructo', 'valiente', 'disparo', 'regeneracion'],
      description: 'El más nuevo. Debajo de la piel de mentira hay un esqueleto de metal que se vuelve a armar solo. No se detiene. Nunca.',
      sprite: { t: 'robot', sk: '#c8ccd2', m: '#9098a4', cl: '#1e2026', cl2: '#14161a', a: '#ff2020', g: '#ff2020', e: '#ff2020', o: { size: 'large', weapon: 'gun' } },
      drops: [{ itemId: 'mat_aleacion', chance: 0.45, kind: 'related' }, { itemId: 'mat_codigo', chance: 0.3, kind: 'related' }, { itemId: 'mat_bateria', chance: 0.3, kind: 'related' }] }),
    D({ id: 'omega', name: 'OMEGA', tier: 20, category: 'boss', family: ['construct', 'arcane', 'legendary'], tags: ['machine', 'ancient'], biome: ['machine'], speed: 12, regions: ['nucleo_omega'], spawn: { min: 1, max: 1, weight: 1, groupable: false }, autoLoot: false,
      ...stats(20, 'boss', { hp: 0.85, dmg: 0.9 }), skills: ['mente_arcana', 'campo_fuerza', 'antimagia', 'rayo_desintegrador', 'invocar_dos', 'enfurecer'], summons: { id: 'dron_cazador', count: 1, hp: 0.4 },
      defeatText: 'El ojo de {E} parpadea, se pone gris y se apaga. Por primera vez en cien años, las máquinas de todo el mundo se quedan quietas.',
      description: 'La inteligencia que manda a todas las máquinas. La hicieron para ayudar a la gente y decidió que la mejor ayuda era que no hubiera gente. Llama a sus drones y apaga tu magia.',
      sprite: { t: 'core', m: '#5a6070', h: '#2a3040', a: '#ff3030', e: '#ff2020', g: '#ffffff', s: 1.04 },
      drops: [{ itemId: 'mat_nucleo_omega', chance: 1, kind: 'own' }, { itemId: 'mat_codigo', chance: 0.5, kind: 'related' }, { itemId: 'espada_omega', chance: 0.2, kind: 'unique' }, { itemId: 'armadura_omega', chance: 0.2, kind: 'unique' }] }),
  ];
  for (const e of enemies) for (const d of e.drops || []) d.source = 'v338';
  S.enemies = (S.enemies || []).concat(enemies);

  // ============================================================
  // Objetos
  // ============================================================
  const M = (id, name, t, rarity, description, tint, ownOf) => ({ id, name, type: 'item', subtype: 'material', rarity, value: val(t, rarity), weight: 0, stack: 99, description, tint, ownOf, _src: 'v338' });
  const items = [
    M('mat_hueso_dino', 'Hueso de dinosaurio', 12, 'common', 'Pesado y blanco. Todavía no es fósil: hace poco caminaba.', { t: '#efe6d0' }),
    M('mat_garra_raptor', 'Garra de raptor', 12, 'uncommon', 'Curva como una hoz. Los de la tribu hacen cuchillos con estas.', { t: '#e8e0c8', r: '#8a2a1a' }, 'velocirraptor'),
    M('mat_cuero_ptero', 'Cuero de pterodáctilo', 13, 'uncommon', 'Fino como papel y duro como cuero de bota.', { b: '#a06a4a', c: '#d0a070' }, 'pterodactilo'),
    M('mat_glandula_dilo', 'Glándula de dilofosaurio', 13, 'uncommon', 'Una bolsita de veneno verde. No la aprietes.', null, 'dilofosaurio'),
    M('mat_cuerno_tri', 'Cuerno de triceratops', 14, 'rare', 'Largo como un brazo. Con uno de estos se hace una lanza que no se rompe.', { t: '#f0e8d0', c: '#ffffff' }, 'triceratops'),
    M('mat_placa_estego', 'Placa de estegosaurio', 14, 'rare', 'Una placa de hueso del tamaño de un escudo. Le falta la manija, nada más.', { b: '#c05a30', c: '#e08a50' }, 'estegosaurio'),
    M('mat_vela_spino', 'Vela de espinosaurio', 15, 'rare', 'Un pedazo de la vela del lomo, con las espinas todavía puestas.', { b: '#c05030', c: '#e08060' }, 'espinosaurio'),
    M('mat_ambar', 'Ámbar con mosquito', 13, 'epic', 'Una gota de resina dorada con un mosquito adentro. Los de la tribu dicen que trae suerte; los sabios, que trae algo más.', { b: '#e0a020', c: '#ffd060' }),
    M('mat_diente_tirano', 'Diente del Tirano', 16, 'legendary', 'Un diente del tamaño de una daga. Todavía tiene marcas de lo último que mordió.', { t: '#f4ead0', c: '#ffffff', r: '#a08a5a' }, 'tirano_rey'),
    M('mat_chip', 'Chip quemado', 17, 'common', 'Un cuadradito negro con patitas de metal. Adentro hubo una orden: "buscar".', { b: '#2a3a2a', c: '#40e080' }, 'dron_cazador'),
    M('mat_circuito', 'Circuito de perro robot', 17, 'uncommon', 'Hilos de cobre y lucecitas que todavía titilan.', { b: '#2a5a3a', c: '#e0c040' }, 'perro_robot'),
    M('mat_bateria', 'Batería de plasma', 17, 'uncommon', 'Un tubo que zumba y está tibio. Mejor no morderlo.', { b: '#3a6aa0', c: '#80e0ff' }),
    M('mat_aleacion', 'Aleación del futuro', 18, 'rare', 'Un metal más liviano que la madera y más duro que el oricalco. Nadie en tu tiempo sabe hacerlo.', { b: '#8a94a4', c: '#d0d8e4' }, 'arana_mecanica'),
    M('mat_codigo', 'Fragmento de código', 19, 'rare', 'Un cristal con números verdes que corren adentro. Si lo mirás mucho, te mareás.', { b: '#1a3a2a', c: '#60ff90' }, 'virus_ia'),
    M('mat_nucleo_omega', 'Ojo de OMEGA', 20, 'legendary', 'El ojo rojo de la máquina que mandaba a todas. Ya no piensa... o eso parece.', { b: '#5a1010', c: '#ff3030', g: '#ffffff' }, 'omega'),
  ];
  for (const it of items) { if (!it.tint) delete it.tint; if (!it.ownOf) delete it.ownOf; }
  // comida del pasado y pociones del futuro
  items.push(
    { id: 'huevo_dino', name: 'Huevo de dinosaurio', type: 'item', subtype: 'food', icon: '', rarity: 'uncommon', value: 40, weight: 1, stack: 10, foodValue: 10, description: 'Del tamaño de una cabeza. Uno solo alcanza para todo el grupo.', _src: 'v338' },
    { id: 'racion_futuro', name: 'Ración del futuro', type: 'item', subtype: 'food', icon: '', rarity: 'common', value: 30, weight: 0, stack: 20, foodValue: 8, description: 'Una barrita gris que sabe a nada y llena como un guiso.', _src: 'v338' },
  );
  S.items = (S.items || []).concat(items);

  // --- armas y armaduras (como las del mismo nivel, con algo propio) ---
  const W = (o) => Object.assign({ type: 'weapon', icon: '', magic: false, _source: 'v338' }, o);
  const gp = (t, r, k) => B.Economy.gearPrice(t, r, k);
  const weapons = [
    // la tribu del Ámbar (nivel 15)
    W({ id: 'espada_hueso_dino', name: 'Espada de hueso de dinosaurio', damage: '4d8+2', weight: 3, tier: 15, rarity: 'epic', value: gp(15, 'epic'), description: 'Un hueso largo afilado contra la piedra. Corta como el acero y pesa la mitad.' }),
    W({ id: 'hacha_hueso_dino', name: 'Hacha de hueso de dinosaurio', damage: '4d10', weight: 6, tier: 15, rarity: 'epic', value: gp(15, 'epic'), description: 'Una placa de estegosaurio atada a un fémur. Fea y tremenda.' }),
    W({ id: 'lanza_cuerno_tri', name: 'Lanza de cuerno de triceratops', damage: '4d8+3', weight: 5, tier: 15, rarity: 'epic', value: gp(15, 'epic'), description: 'La punta es un cuerno entero de triceratops. Atraviesa cualquier cuero.' }),
    W({ id: 'daga_garra_raptor', name: 'Daga de garra de raptor', damage: '4d6+3', weight: 1, tier: 15, rarity: 'epic', value: gp(15, 'epic'), description: 'Curva como la garra que fue. Deja heridas que tardan en cerrar.', statusEffect: { type: 'bleed', chance: 0.2, turns: 2, value: 3 } }),
    W({ id: 'baston_ambar', name: 'Bastón de ámbar', damage: '4d6+2', weight: 2, tier: 15, rarity: 'epic', magic: true, value: gp(15, 'epic'), description: 'Una rama petrificada con una gota de ámbar en la punta. Adentro, el mosquito parece moverse cuando lanzás un hechizo.' }),
    W({ id: 'mordida_tirano', name: 'Mordida del Tirano', damage: '5d8+3', weight: 4, tier: 16, rarity: 'legendary', value: gp(16, 'legendary'), description: 'Una espada con los dientes del Tirano incrustados en el filo. No corta: muerde.', statusEffect: { type: 'bleed', chance: 0.35, turns: 3, value: 4 } }),
    // la Resistencia (nivel 19)
    W({ id: 'espada_plasma', name: 'Espada de plasma', damage: '5d8+4', weight: 2, tier: 19, rarity: 'epic', value: gp(19, 'epic'), description: 'Un mango de metal del que sale una hoja de luz que zumba. Quema lo que corta.', tint: { m: '#60e0ff', c: '#e0ffff' } }),
    W({ id: 'hacha_plasma', name: 'Hacha de plasma', damage: '5d10+2', weight: 5, tier: 19, rarity: 'epic', value: gp(19, 'epic'), description: 'Un filo de luz en forma de media luna. Corta chapa como si fuera manteca.', tint: { m: '#60e0ff', c: '#e0ffff' } }),
    W({ id: 'martillo_plasma', name: 'Martillo de plasma', damage: '6d8+2', weight: 7, tier: 19, rarity: 'epic', value: gp(19, 'epic'), description: 'Una cabeza de metal que se carga antes de cada golpe. Cuando pega, suena como un trueno.', tint: { m: '#60e0ff', c: '#e0ffff' } }),
    W({ id: 'ballesta_plasma', name: 'Ballesta de plasma', damage: '5d8+3', weight: 2, tier: 19, rarity: 'epic', value: gp(19, 'epic'), description: 'No tira flechas: tira rayos. Los de la Resistencia la arreglaron con lo que había.', tint: { m: '#60e0ff', c: '#e0ffff' } }),
    W({ id: 'baston_datos', name: 'Bastón de datos', damage: '5d6+3', weight: 2, tier: 19, rarity: 'epic', magic: true, value: gp(19, 'epic'), description: 'Un tubo lleno de luces verdes. Calcula hacia dónde va a moverse el enemigo antes que él.', tint: { m: '#2a3a2a', c: '#60ff90', g: '#60ff90' } }),
    W({ id: 'espada_omega', name: 'Filo de OMEGA', damage: '5d8+5', weight: 3, tier: 20, rarity: 'legendary', value: gp(20, 'legendary'), description: 'Hecha con un pedazo del anillo de OMEGA. Cuando pega, la descarga deja al enemigo temblando.', statusEffect: { type: 'shock', chance: 0.3, turns: 2, value: 5 }, tint: { m: '#3a3e48', c: '#ff4040', g: '#ff3030' } }),
  ];
  S.weapons = (S.weapons || []).concat(weapons);
  const R = (o) => Object.assign({ type: 'armor', icon: '', magic: false, _source: 'v338' }, o);
  const armors = [
    R({ id: 'placas_estego', name: 'Armadura de placas de estegosaurio', defense: 10, dodge: 0, weight: 7, tier: 15, rarity: 'epic', value: gp(15, 'epic', 'armor'), description: 'Placas de hueso cosidas sobre cuero. Pesadas, pero nada las atraviesa.' }),
    R({ id: 'cuero_ptero', name: 'Traje de cuero de pterodáctilo', defense: 8, dodge: 2, weight: 3, tier: 15, rarity: 'epic', value: gp(15, 'epic', 'armor'), description: 'Liviano como el viento. Te movés como si no llevaras nada puesto.' }),
    R({ id: 'manto_ambar', name: 'Manto de la chamana', defense: 6, dodge: 4, weight: 1, tier: 15, rarity: 'epic', magic: true, mana: 16, value: gp(15, 'epic', 'armor'), description: 'Hojas gigantes tejidas con cuentas de ámbar. Huele a selva y a magia vieja.' }),
    R({ id: 'corona_tirano', name: 'Coraza del Tirano', defense: 12, dodge: 1, weight: 7, tier: 16, rarity: 'legendary', value: gp(16, 'legendary', 'armor'), description: 'Hecha con el cuero del Tirano, con su corona fundida en el pecho. El que la ve, retrocede.' }),
    R({ id: 'exoesqueleto', name: 'Exoesqueleto', defense: 11, dodge: 2, weight: 6, tier: 19, rarity: 'epic', value: gp(19, 'epic', 'armor'), description: 'Un esqueleto de metal que se pone por fuera. Te ayuda a cargar y a aguantar.' }),
    R({ id: 'traje_sigilo', name: 'Traje de sigilo', defense: 9, dodge: 4, weight: 2, tier: 19, rarity: 'epic', value: gp(19, 'epic', 'armor'), description: 'Cambia de color según lo que tenés atrás. Los drones te ven tarde.' }),
    R({ id: 'capa_holografica', name: 'Capa holográfica', defense: 7, dodge: 5, weight: 1, tier: 19, rarity: 'epic', magic: true, mana: 20, value: gp(19, 'epic', 'armor'), description: 'Una capa de luz que muestra copias tuyas. El enemigo nunca sabe cuál sos.' }),
    R({ id: 'armadura_omega', name: 'Armadura de OMEGA', defense: 12, dodge: 3, weight: 5, tier: 20, rarity: 'legendary', value: gp(20, 'legendary', 'armor'), description: 'Placas negras del cuerpo de OMEGA, con una lucecita roja en el pecho que nunca se apaga.' }),
  ];
  S.armors = (S.armors || []).concat(armors);

  // ============================================================
  // Gente
  // ============================================================
  const npcs = [
    { id: 'npc_exploradora_ambar', name: 'Lía la exploradora', role: 'sage', roleName: 'Exploradora', region: 'campamento_ambar', look: 'captain', icon: '', sprite: '', services: {},
      dialog: ['Crucé la grieta hace tres lunas, siguiendo unas huellas. Cuando quise volver, ya era de noche... y la noche acá dura mucho.', 'Los de la tribu me salvaron de un raptor. Desde entonces les debo una.', 'Mirá el cielo de noche: hay estrellas que en nuestro tiempo todavía no nacieron.'],
      sells: ['pocion_curacion_suprema', 'antidoto', 'venda_limpia', 'pocion_purificadora', 'pocion_mana_suprema', 'elixir_vida', 'cuerda', 'linterna'] },
    { id: 'npc_cazador_ambar', name: 'Ruk el cazador', role: 'blacksmith', roleName: 'Cazador', region: 'campamento_ambar', look: 'villager', icon: '', sprite: '', services: {},
      dialog: ['Ruk no tiene acero. Ruk tiene hueso, y el hueso de lagarto grande es mejor.', 'Traé cuernos, garras, placas. Ruk hace armas que muerden.', 'El Rey Lagarto se comió a mi hermano. Ruk no olvida.'],
      sells: ['gema_temple', 'espada_hueso_dino', 'hacha_hueso_dino', 'lanza_cuerno_tri', 'daga_garra_raptor', 'placas_estego', 'cuero_ptero'] },
    { id: 'npc_chamana_ambar', name: 'Yara la chamana', role: 'tavernkeeper', roleName: 'Chamana', region: 'campamento_ambar', look: 'druid', icon: '', sprite: '', services: { restCost: 300 },
      dialog: ['Dormí junto al fuego. Los lagartos grandes le tienen miedo.', 'El ámbar guarda lo que fue. Si lo escuchás, te cuenta.', 'La grieta no es buena ni mala. Es una puerta. Las puertas se abren para los dos lados.'],
      sells: ['huevo_dino', 'carne_cruda', 'carne_gigante', 'semillas', 'hierba_vida', 'pocion_curacion_mayor', 'antidoto', 'venda_limpia', 'pocion_purificadora', 'pocion_curacion_suprema', 'baston_ambar', 'manto_ambar'], crafts: ['alchemy'] },
    { id: 'npc_lider_resistencia', name: 'Kael el comandante', role: 'captain', roleName: 'Comandante', region: 'refugio_resistencia', icon: '', sprite: '', services: {},
      dialog: ['¿De qué año venís? No importa. Si sabés pelear, sos bienvenido.', 'OMEGA no odia a nadie. Hizo la cuenta, nada más. Y nosotros no le dimos.', 'Cada dron que bajás es un día más que vivimos acá abajo.'],
      sells: ['pocion_curacion_suprema', 'antidoto', 'venda_limpia', 'pocion_purificadora', 'pocion_mana_suprema', 'pocion_curacion_divina', 'pocion_mana_divina', 'elixir_vida', 'racion_futuro'] },
    { id: 'npc_ingeniera_refugio', name: 'Nova la ingeniera', role: 'blacksmith', roleName: 'Ingeniera', region: 'refugio_resistencia', look: 'dwarf_woman', icon: '', sprite: '', services: {},
      dialog: ['Traeme aleación y baterías y te armo algo que corta luz.', 'Tu espada es linda... para un museo.', 'Lo que más me sobra son tornillos. Lo que más me falta, gente.'],
      sells: ['gema_temple', 'espada_plasma', 'hacha_plasma', 'martillo_plasma', 'ballesta_plasma', 'exoesqueleto', 'traje_sigilo'] },
    { id: 'npc_medica_refugio', name: 'Ada la médica', role: 'tavernkeeper', roleName: 'Médica', region: 'refugio_resistencia', look: 'healer', icon: '', sprite: '', services: { restCost: 500 },
      dialog: ['Acá abajo no hay sol, pero hay camas. Dormí, que yo te curo.', 'La comida es gris y no tiene gusto. Pero alimenta.', 'Hace años que no veo un árbol. ¿De dónde venís vos hay árboles?'],
      sells: ['racion_futuro', 'carne_cruda', 'semillas', 'lata_aceite', 'pocion_curacion_mayor', 'antidoto', 'venda_limpia', 'pocion_purificadora', 'pocion_curacion_suprema', 'pocion_mana_suprema', 'baston_datos', 'capa_holografica'], crafts: ['alchemy'] },
  ];
  for (const n of npcs) n._source = 'v338';
  S.npcs = (S.npcs || []).concat(npcs);

  // ============================================================
  // Misiones (van aparte de la historia principal)
  // ============================================================
  const quests = [
    // --- el pasado ---
    { id: 'tq1_grieta', giver: 'npc_sabia_bastion', requires: 'mq7b_heraldo', minLevel: 12, title: 'La grieta del pasado',
      offer: 'Desde que cayó Morvaith, junto a la Fortaleza Caída, en el extremo oeste de las Tierras Bajas, se abrió un tajo en el aire. Huele a selva y de noche se oyen rugidos de bestias que no existen hace millones de años. Una exploradora cruzó y no volvió. Andá a ver.',
      text: 'Seren te pide cruzar la Grieta del Pasado, junto a la Fortaleza Caída (en el oeste), y llegar al Campamento del Ámbar.',
      objectives: [{ type: 'visit', region: 'campamento_ambar', text: 'Llegá al Campamento del Ámbar' }],
      done: 'Del otro lado hay una selva de helechos gigantes y un cielo con dos lunas. En unas chozas de hueso te recibe Lía, la exploradora que no volvió.', reward: { xp: 900, coins: 900 } },
    { id: 'tq2_raptores', giver: 'npc_exploradora_ambar', requires: 'tq1_grieta', minLevel: 12, turnIn: true, title: 'Ojos entre los helechos',
      offer: 'Los raptores rodean el campamento todas las noches. Ruk dice que si caen unos cuantos, la manada se va a cazar a otro lado. Ayudanos y te cuento lo que descubrí de la grieta.',
      text: 'Lía quiere que derrotes a cuatro velocirraptores en la Selva de Helechos.',
      objectives: [{ type: 'kill', enemy: ['velocirraptor', 'raptor_alfa'], count: 4, text: 'Derrotá a cuatro raptores' }],
      done: '"Gracias. Ahora te cuento: la grieta no la abrió el tiempo. Alguien la abrió de este lado, con algo de oro que brillaba. La tribu dice que el Rey Lagarto lo tiene en la cabeza."', reward: { xp: 1300, coins: 2250, items: [['huevo_dino', 2]] } },
    { id: 'tq3_ambar', giver: 'npc_chamana_ambar', requires: 'tq2_raptores', minLevel: 13, turnIn: true, title: 'Lo que guarda el ámbar',
      offer: 'El ámbar recuerda. Si me traés dos gotas, te muestro en el fuego lo que vieron los mosquitos de adentro. En el Pantano de Brea hay muchas, pero ahí vive el que nada en lo negro.',
      text: 'Yara necesita dos piedras de ámbar con mosquito. Las sueltan los espinosaurios, los cazadores de la tribu, los raptores alfa y los braquiosaurios.',
      objectives: [{ type: 'collect', item: 'mat_ambar', count: 2, text: 'Conseguí dos ámbares con mosquito' }],
      done: 'En el humo ves una corona de oro caer desde el cielo, por una grieta, sobre la cabeza de un tiranosaurio. Desde entonces el lagarto no es un lagarto: es un rey, y la grieta le obedece.', reward: { xp: 1800, coins: 2650, items: [['pocion_curacion_suprema', 1]] } },
    { id: 'tq4_valle', giver: 'npc_cazador_ambar', requires: 'tq3_ambar', minLevel: 14, turnIn: true, title: 'Cuernos para la tribu',
      offer: 'Para llegar al Rey Lagarto hay que cruzar el Valle de los Volcanes. Ahí pastan los de tres cuernos. Ruk necesita dos cuernos para hacer lanzas a los cazadores que van con vos.',
      text: 'Ruk quiere dos cuernos de triceratops del Valle de los Volcanes (o del Pantano de Brea).',
      objectives: [{ type: 'collect', item: 'mat_cuerno_tri', count: 2, text: 'Conseguí dos cuernos de triceratops' }],
      done: '"Buenos cuernos. Ruk hace lanzas. Ahora la tribu va con vos hasta el nido." Te da una lanza igual a la de los cazadores.', reward: { xp: 2200, coins: 3150, items: [['lanza_cuerno_tri', 1]] } },
    { id: 'tq5_tirano', giver: 'npc_exploradora_ambar', requires: 'tq4_valle', minLevel: 16, turnIn: true, hunt: true, title: 'El Rey de los Lagartos',
      offer: 'Es hora. El Tiranosaurio Rey duerme en su nido, pasando el Valle de los Volcanes. Si le sacás la corona, a lo mejor la grieta deja de crecer. Es para nivel 16.',
      text: 'Derrotá al Tiranosaurio Rey en su nido y volvé con Lía.',
      objectives: [{ type: 'kill', enemy: 'tirano_rey', count: 1, text: 'Derrotá al Tiranosaurio Rey' }],
      done: 'Lía da vuelta la corona entre las manos: tiene grabado un ojo rojo dentro de un círculo. "Esto no es de nuestro tiempo... ni de este. Es de mucho, mucho después." Lejos, del otro lado del mundo, algo zumba.', reward: { xp: 5000, coins: 8500, items: [['elixir_vida', 1]] } },
    // --- el futuro ---
    { id: 'fq1_grieta', giver: 'npc_sabia_bastion', requires: 'mq9c_golem', minLevel: 17, title: 'La grieta del futuro',
      offer: 'El Gólem Primordial tenía en el pecho un engranaje que no es de piedra ni de este mundo. Desde que cayó, al este del Desierto de Cristal se abrió otra grieta, y de ella sale un zumbido de máquinas. Cruzá y averiguá quién hizo ese engranaje.',
      text: 'Seren te pide cruzar la Grieta del Futuro, al este del Desierto de Cristal, y llegar al Refugio de la Resistencia.',
      objectives: [{ type: 'visit', region: 'refugio_resistencia', text: 'Llegá al Refugio de la Resistencia' }],
      done: 'Del otro lado hay una ciudad muerta con el cielo gris. Unos humanos armados te llevan, a los empujones, hasta un túnel tapado con chatarra.', reward: { xp: 2200, coins: 1500 } },
    { id: 'fq2_drones', giver: 'npc_lider_resistencia', requires: 'fq1_grieta', minLevel: 17, turnIn: true, title: 'Cielo limpio',
      offer: 'Los drones nos encuentran por el calor. Si bajás cuatro en la Ciudad en Ruinas, ganamos unos días para movernos. Después hablamos de dónde venís.',
      text: 'Kael quiere que derribes a cuatro drones cazadores en la Ciudad en Ruinas.',
      objectives: [{ type: 'kill', enemy: 'dron_cazador', count: 4, text: 'Derribá cuatro drones cazadores' }],
      done: '"No está mal para alguien con espada." Kael te muestra un mapa de la ciudad: en el centro, una torre negra. "Ahí vive OMEGA."', reward: { xp: 2800, coins: 4850, items: [['racion_futuro', 3]] } },
    { id: 'fq3_fabrica', giver: 'npc_ingeniera_refugio', requires: 'fq2_drones', minLevel: 18, turnIn: true, title: 'Piezas de la fábrica',
      offer: 'Para entrar a la torre hace falta una llave, y la llave la armo yo. Necesito tres aleaciones de la Fábrica sin Fin. Las arañas mecánicas están hechas de eso.',
      text: 'Nova necesita tres aleaciones del futuro. Las sueltan las arañas mecánicas, los androides, los tanques y los mechs de la Fábrica sin Fin.',
      objectives: [{ type: 'collect', item: 'mat_aleacion', count: 3, text: 'Conseguí tres aleaciones del futuro' }],
      done: 'Nova suelda las piezas en una llave que brilla. "Con esto la puerta de la torre te va a confundir con una máquina. Ojalá no te confunda OMEGA."', reward: { xp: 3300, coins: 5500, items: [['pocion_curacion_suprema', 2]] } },
    { id: 'fq4_virus', giver: 'npc_lider_resistencia', requires: 'fq3_fabrica', minLevel: 19, turnIn: true, title: 'Fantasmas en la torre',
      offer: 'En la Torre de Datos hay unos fantasmas de luz verde que son pedazos de OMEGA. Traeme dos fragmentos de su código: Ada cree que con eso podemos saber cómo apagarlo.',
      text: 'Kael quiere dos fragmentos de código de los virus de la IA, en la Torre de Datos.',
      objectives: [{ type: 'collect', item: 'mat_codigo', count: 2, text: 'Conseguí dos fragmentos de código' }],
      done: 'Ada lee el código toda la noche. "OMEGA no se apaga desde afuera. Hay que llegar al núcleo, arriba de todo, y romperle el ojo."', reward: { xp: 3800, coins: 6850 } },
    { id: 'fq5_omega', giver: 'npc_lider_resistencia', requires: 'fq4_virus', minLevel: 20, turnIn: true, hunt: true, title: 'Apagar el ojo',
      offer: 'Es ahora o nunca. Subí al Núcleo Omega, en la punta de la torre, y rompele el ojo. Si caés, nadie va a contar que lo intentaste. Es para nivel 20.',
      text: 'Derrotá a OMEGA en el Núcleo Omega y volvé al Refugio.',
      objectives: [{ type: 'kill', enemy: 'omega', count: 1, text: 'Derrotá a OMEGA' }],
      done: 'Por primera vez en cien años, la gente del refugio sale a la calle de día. Kael te da la mano: "Ya sabemos de dónde vino la corona del Tirano. OMEGA mandó máquinas al pasado para que nunca naciéramos." Las dos grietas siguen abiertas. Quién sabe qué más puede pasar por ellas.', reward: { xp: 8000, coins: 17000, items: [['elixir_vida', 2]] } },
  ];
  for (const q of quests) q._source = 'v338';
  S.quests = (S.quests || []).concat(quests);
})(window.Aventurs);
