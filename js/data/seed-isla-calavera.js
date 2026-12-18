/* ============================================================
   Aventurs — v3.81: la Isla Calavera
   Una isla perdida en la niebla, al sur del Mar de las Calaveras,
   donde viven criaturas del tamaño de una montaña (los kaijus).
   Nivel 20 a 24. Se llega cruzando el Mar de la Niebla desde el Mar
   de las Calaveras. Dos jefes: Gorrak, el Simio Colosal (nivel 22),
   y Tsunagor, el Rey del Abismo (nivel 24).
   Todo lo nuevo está acá (lugares, criaturas, objetos, gente y
   misiones); lo de antes no cambia, solo se le suma un camino.
   ============================================================ */

(function (A) {
  'use strict';
  const S = A.Seed = A.Seed || {};
  const B = A.Balance;
  const SRC = 'v381';

  // ---------- ayudas ----------
  const NO_FIGHT = { minEnemies: 0, maxEnemies: 0, allowMixed: false, spawnWeights: { weak: 0, normal: 0, strong: 0, boss: 0 } };
  const FIGHT = { minEnemies: 1, maxEnemies: 3, allowMixed: true, spawnWeights: { weak: 25, normal: 50, strong: 25, boss: 0 } };
  /** Números de una criatura según su nivel y categoría (la misma curva que todas). */
  function stats(tier, cat, prof) {
    const s = B.enemyStats(tier, cat, prof || {});
    return { health: s.health, damage: s.damage, armor: s.armor, attack: s.attack, difficulty: s.difficulty };
  }
  const val = (t, r) => B.Economy.materialValue(t, r);
  const gp = (t, r, k) => B.Economy.gearPrice(t, r, k);
  const SPAWN = (min, max) => ({ min, max, weight: 1, groupable: true });
  const LOCK = (lvl, txt) => ({ minLevel: lvl, warningText: txt });

  // ============================================================
  // Lugares (abajo a la izquierda del mapa, en el mar del sur)
  // ============================================================
  const regions = [
    { id: 'mar_niebla', name: 'Mar de la Niebla', type: 'combat', biome: 'sea', tier: [20, 20], connections: ['mar_calaveras', 'aldea_muralla', 'bahia_abismo'], distance: 2, pos: { x: 1560, y: 2400 }, labelAt: 'b', icon: '',
      description: 'Pasando el Mar de las Calaveras, una niebla espesa que no se levanta nunca. Los marineros dicen que adentro hay una isla con forma de calavera... y que lo que vive ahí es más grande que los barcos.',
      unlockConditions: LOCK(20, 'La niebla es demasiado peligrosa. Ningún capitán te lleva antes del nivel 20.'), encounter: FIGHT },
    { id: 'aldea_muralla', name: 'Aldea de la Muralla', type: 'safe', biome: 'jungle', paisaje: 'isla', tier: [20, 20], connections: ['mar_niebla', 'selva_colosal', 'costa_titanes'], distance: 1, pos: { x: 1290, y: 2400 }, labelAt: 'b', icon: '',
      description: 'Un pueblo de pescadores pegado a una muralla de piedra más alta que una torre. Nadie sabe quién la levantó, pero todos saben para qué: para que lo de adentro no salga.',
      unlockConditions: LOCK(20), encounter: FIGHT },
    { id: 'selva_colosal', name: 'Selva Colosal', type: 'combat', biome: 'jungle', paisaje: 'isla', tier: [20, 21], connections: ['aldea_muralla', 'cienaga_huesos', 'crater_luminoso'], distance: 2, pos: { x: 1130, y: 2240 }, labelAt: 't', icon: '',
      description: 'Árboles tan gruesos que diez personas no los abrazan, y huellas en el barro donde entra una casa entera. Del otro lado de la muralla, todo es demasiado grande.',
      unlockConditions: LOCK(20), encounter: FIGHT },
    { id: 'cienaga_huesos', name: 'Ciénaga de los Huesos', type: 'combat', biome: 'swamp', tier: [21, 22], connections: ['selva_colosal', 'crater_luminoso', 'cumbre_simio', 'costa_titanes'], distance: 2, pos: { x: 960, y: 2380 }, labelAt: 'b', icon: '',
      description: 'Agua negra y costillas del tamaño de puentes. Acá vienen a morir los gigantes de la isla, y otros vienen a comerse lo que queda.',
      unlockConditions: LOCK(21), encounter: FIGHT },
    { id: 'crater_luminoso', name: 'Cráter Luminoso', type: 'combat', biome: 'volcano', tier: [22, 23], connections: ['selva_colosal', 'cienaga_huesos'], distance: 2, pos: { x: 890, y: 2180 }, labelAt: 't', icon: '',
      description: 'Un volcán dormido con el fondo lleno de capullos que brillan como faroles. De noche se abren, y el cielo de la isla se llena de alas.',
      unlockConditions: LOCK(22), encounter: FIGHT },
    { id: 'costa_titanes', name: 'Costa de los Titanes', type: 'combat', biome: 'coast', tier: [23, 24], connections: ['aldea_muralla', 'cienaga_huesos'], distance: 2, pos: { x: 1130, y: 2540 }, labelAt: 'b', icon: '',
      description: 'Una playa de arena negra con islotes que se mueven: son caparazones. Cuando el mar se retira de golpe, hay que correr.',
      unlockConditions: LOCK(23), encounter: FIGHT },
    { id: 'cumbre_simio', name: 'Cumbre del Simio', type: 'lair', boss: 'gorrak', biome: 'mountain', tier: [22, 22], connections: ['cienaga_huesos'], distance: 1, pos: { x: 770, y: 2330 }, labelAt: 'l', icon: '',
      description: 'La cima pelada de la montaña con forma de calavera. Desde acá, el rey de la isla mira su selva y se golpea el pecho para que todos sepan quién manda.',
      unlockConditions: LOCK(22), encounter: NO_FIGHT, altar: null },
    { id: 'bahia_abismo', name: 'Bahía del Abismo', type: 'lair', boss: 'tsunagor', biome: 'abyss', tier: [24, 24], connections: ['mar_niebla'], distance: 2, pos: { x: 1660, y: 2600 }, labelAt: 'r', icon: '',
      description: 'Mar adentro, lejos de la isla, el fondo se abre en un pozo tan hondo que el agua es negra. Ahí duerme el rey de los kaijus. A veces se prende una luz azul allá abajo, y los peces salen volando del agua para escapar.',
      unlockConditions: LOCK(24), encounter: NO_FIGHT, altar: null },
  ];
  for (const r of regions) r._source = SRC;
  S.regions = (S.regions || []).concat(regions);
  // el Mar de las Calaveras ahora también lleva a la niebla
  {
    const r = S.regions.find((x) => x.id === 'mar_calaveras');
    if (r && !(r.connections || []).includes('mar_niebla')) r.connections = (r.connections || []).concat('mar_niebla');
  }

  // ============================================================
  // Criaturas (los kaijus y lo que vive con ellos)
  // ============================================================
  const D = (o) => Object.assign({ icon: '', tameable: false, autoLoot: true, _source: SRC }, o);
  const BOSS_SPAWN = { min: 1, max: 1, weight: 1, groupable: false };
  const enemies = [
    // ---------------- el Mar de la Niebla ----------------
    D({ id: 'calamar_niebla', tameable: true, tameItem: 'pescado_fresco', name: 'Calamar de la niebla', tier: 20, category: 'normal', family: ['marine', 'aquatic'], tags: ['aquatic'], biome: ['sea'], speed: 12, regions: ['mar_niebla'], spawn: SPAWN(1, 2), ...stats(20, 'normal', { hp: 0.95 }), skills: ['nube_tinta', 'agarre', 'sumergirse', 'escurridizo'],
      description: 'Blanco como la niebla de la que sale. Te agarra del bote con un brazo y con los otros nueve busca de qué agarrarte a vos.',
      drops: [{ itemId: 'mat_tinta_niebla', chance: 0.45, kind: 'own' }, { itemId: 'mat_hueso_kaiju', chance: 0.2, kind: 'related' }] }),
    D({ id: 'serpiente_niebla', tameable: true, tameItem: 'pescado_fresco', name: 'Serpiente de la niebla', tier: 20, category: 'strong', family: ['marine', 'reptile', 'aquatic'], tags: ['aquatic', 'big'], biome: ['sea'], speed: 12, regions: ['mar_niebla'], spawn: SPAWN(1, 1), ...stats(20, 'strong', { hp: 1.05, dmg: 0.95 }), skills: ['sumergirse', 'tragar', 'piel_gruesa'],
      description: 'Una serpiente de mar tan larga que nunca se le ve la cola. Da vueltas alrededor de los barcos que se meten en la niebla, cada vez más cerca.',
      drops: [{ itemId: 'mat_hueso_kaiju', chance: 0.4, kind: 'related' }, { itemId: 'mat_tinta_niebla', chance: 0.25, kind: 'related' }] }),

    // ---------------- la Selva Colosal ----------------
    D({ id: 'arana_colosal', tameable: true, tameItem: 'carne_cruda', name: 'Araña colosal', tier: 20, category: 'normal', family: ['insect', 'giant'], tags: ['poison', 'big'], biome: ['jungle'], speed: 13, regions: ['selva_colosal', 'aldea_muralla'], spawn: SPAWN(1, 2), ...stats(20, 'normal'), skills: ['telarana', 'colmillos_veneno', 'emboscada'],
      description: 'Camina sobre ocho patas altas como torres, tan finas que de lejos parecen árboles secos. Tiene una calavera dibujada en el lomo y la tela, como sogas de barco.',
      drops: [{ itemId: 'mat_seda_colosal', chance: 0.45, kind: 'own' }, { itemId: 'mat_hueso_kaiju', chance: 0.2, kind: 'related' }] }),
    D({ id: 'cienpies_titan', tameable: true, tameItem: 'carne_cruda', name: 'Ciempiés titán', tier: 20, category: 'weak', family: ['insect', 'giant'], tags: ['poison'], biome: ['jungle', 'swamp'], speed: 13, regions: ['selva_colosal', 'cienaga_huesos'], spawn: SPAWN(2, 3), ...stats(20, 'weak'), skills: ['colmillos_veneno', 'escurridizo'],
      description: 'Se levanta del barro como una torre de placas, más alto que los árboles, con cien patas que suenan como lluvia y unas pinzas que cortan troncos.',
      drops: [{ itemId: 'mat_hueso_kaiju', chance: 0.25, kind: 'related' }, { itemId: 'fruta_colosal', chance: 0.25, kind: 'related' }] }),
    D({ id: 'simio_cresta', tameable: true, tameItem: 'manzana', instinct: true, name: 'Simio de cresta plateada', tier: 21, category: 'normal', family: ['beast', 'humanoid'], tags: ['pack'], biome: ['jungle', 'mountain'], speed: 13, regions: ['selva_colosal', 'cienaga_huesos'], spawn: SPAWN(1, 3), ...stats(21, 'normal'), skills: ['manada', 'rugido', 'aturdir'],
      description: 'Los guardianes de Gorrak: simios del doble de alto que un hombre, con una cresta de pelo plateado. Andan en grupo y tiran piedras antes de acercarse.',
      drops: [{ itemId: 'mat_pelo_simio', chance: 0.45, kind: 'own' }, { itemId: 'fruta_colosal', chance: 0.3, kind: 'related' }] }),
    D({ id: 'varano_hueso', tameable: true, tameItem: 'carne_cruda', name: 'Varano de hueso', tier: 21, category: 'strong', family: ['beast', 'reptile'], tags: ['big', 'armored'], biome: ['jungle', 'swamp'], speed: 12, regions: ['selva_colosal', 'cienaga_huesos'], spawn: SPAWN(1, 1), ...stats(21, 'strong', { hp: 0.95, dmg: 0.95 }), skills: ['mordida', 'placas_adamantita', 'emboscada'],
      description: 'Un reptil largo como una serpiente, sin patas de atrás: se arrastra con dos brazos. La cabeza parece una calavera pelada y el lomo, una fila de huesos. Es lo único en la isla que caza simios.',
      drops: [{ itemId: 'mat_hueso_kaiju', chance: 0.55, kind: 'related' }, { itemId: 'carne_gigante', chance: 0.3, kind: 'related' }] }),

    // ---------------- la Ciénaga de los Huesos ----------------
    D({ id: 'cocodrilo_titan', tameable: true, tameItem: 'carne_cruda', name: 'Cocodrilo titán', tier: 22, category: 'strong', family: ['beast', 'reptile', 'giant'], tags: ['big', 'aquatic'], biome: ['swamp'], speed: 10, regions: ['cienaga_huesos'], spawn: SPAWN(1, 1), ...stats(22, 'strong', { hp: 1.05, dmg: 0.95 }), skills: ['sumergirse', 'agarre', 'piel_gruesa', 'gigante'],
      description: 'Un cocodrilo del largo de un barco, con el lomo cubierto de cuernos de roca como una fortaleza. Lo que parece un islote de piedras en el agua negra tiene ojos, y los ojos te miran.',
      drops: [{ itemId: 'mat_hueso_kaiju', chance: 0.4, kind: 'related' }, { itemId: 'carne_gigante', chance: 0.35, kind: 'related' }, { itemId: 'mat_cristal_atomico', chance: 0.08, kind: 'related' }] }),
    D({ id: 'murcielago_colosal', tameable: true, tameItem: 'carne_cruda', name: 'Murciélago colosal', tier: 21, category: 'normal', family: ['beast', 'flying'], tags: ['flying'], biome: ['swamp', 'volcano'], speed: 15, regions: ['cienaga_huesos', 'crater_luminoso'], spawn: SPAWN(1, 2), ...stats(21, 'normal', { hp: 0.9, dmg: 1.05 }), skills: ['vuelo', 'chillido', 'sed_sangre'],
      description: 'Alas como velas de barco, con una garra en cada dedo, y una cara pelada que parece una calavera. Cuando pasa por encima tapa la luna entera, y lo primero que se oye es el chillido.',
      drops: [{ itemId: 'mat_hueso_kaiju', chance: 0.3, kind: 'related' }, { itemId: 'mat_seda_colosal', chance: 0.15, kind: 'related' }] }),

    // ---------------- el Cráter Luminoso ----------------
    D({ id: 'larva_luminosa', tameable: true, tameItem: 'semillas', name: 'Larva luminosa', tier: 22, category: 'weak', family: ['insect'], tags: ['swarm'], biome: ['volcano'], speed: 9, regions: ['crater_luminoso'], spawn: SPAWN(2, 3), ...stats(22, 'weak', { hp: 1.1, dmg: 0.9 }), skills: ['telarana', 'caparazon'],
      description: 'Una oruga del tamaño de una casa, con placas en el lomo y un cuerno, que brilla por dentro. Escupe hilo para hacerse el capullo... o para atarte a vos.',
      drops: [{ itemId: 'mat_seda_colosal', chance: 0.35, kind: 'related' }, { itemId: 'mat_escama_polilla', chance: 0.15, kind: 'related' }] }),
    D({ id: 'pteranodonte_fuego', tameable: true, tameItem: 'carne_cruda', name: 'Pteranodonte de fuego', tier: 22, category: 'normal', family: ['beast', 'reptile', 'flying'], tags: ['flying', 'fire'], biome: ['volcano'], speed: 15, regions: ['crater_luminoso', 'costa_titanes'], spawn: SPAWN(1, 2), ...stats(22, 'normal', { hp: 0.85, dmg: 1.05 }), skills: ['vuelo', 'picada', 'ignifugo', 'aliento_fuego'],
      description: 'Anida en la lava y tiene la piel de piedra volcánica, con grietas de fuego en las alas. Cuando bate las alas cerca del suelo, levanta un viento que quema.',
      drops: [{ itemId: 'mat_hueso_kaiju', chance: 0.3, kind: 'related' }, { itemId: 'mat_cristal_atomico', chance: 0.06, kind: 'related' }] }),
    D({ id: 'polilla_sol', tameable: true, tameItem: 'semillas', name: 'Polilla del Sol', tier: 23, category: 'strong', family: ['insect', 'flying', 'giant'], tags: ['flying', 'big'], biome: ['volcano'], speed: 13, regions: ['crater_luminoso'], spawn: SPAWN(1, 1), ...stats(23, 'strong', { hp: 0.9, dmg: 0.95 }), skills: ['vuelo', 'destello', 'polvo_sueno', 'rafaga', 'curarse'],
      description: 'Una polilla gigante con alas de oro y ojos como faroles. Los de la aldea dicen que cuida la isla, pero no le gusta nada que la crucen sin permiso.',
      drops: [{ itemId: 'mat_escama_polilla', chance: 0.55, kind: 'own' }, { itemId: 'mat_cristal_atomico', chance: 0.12, kind: 'related' }] }),

    // ---------------- la Costa de los Titanes ----------------
    D({ id: 'cangrejo_titan', tameable: true, tameItem: 'pescado_fresco', name: 'Cangrejo titán', tier: 23, category: 'strong', family: ['marine', 'giant'], tags: ['armored', 'big'], biome: ['coast'], speed: 9, regions: ['costa_titanes'], spawn: SPAWN(1, 1), ...stats(23, 'strong', { hp: 1.0, dmg: 0.95, armor: 1 }), skills: ['caparazon', 'agarre', 'barrido', 'gigante'],
      description: 'Un cangrejo del tamaño de una casa, con pinzas que parten un barco en dos. Se entierra en la arena negra y solo se le ven los ojos.',
      drops: [{ itemId: 'mat_pinza_titan', chance: 0.55, kind: 'own' }, { itemId: 'mat_hueso_kaiju', chance: 0.25, kind: 'related' }] }),
    D({ id: 'tortuga_isla', name: 'Tortuga isla', tier: 24, category: 'strong', family: ['marine', 'reptile', 'giant'], tags: ['armored', 'big', 'ancient'], biome: ['coast'], speed: 6, regions: ['costa_titanes'], spawn: SPAWN(1, 1), ...stats(24, 'strong', { hp: 1.2, dmg: 0.85 }), skills: ['caparazon', 'gigante', 'pisoton', 'aguante'],
      description: 'Tan vieja que le crecen palmeras en el caparazón. Los pescadores la confunden con un islote... hasta que el islote se levanta.',
      drops: [{ itemId: 'mat_caparazon_isla', chance: 0.55, kind: 'own' }, { itemId: 'mat_cristal_atomico', chance: 0.12, kind: 'related' }] }),
    D({ id: 'cria_abismo', tameable: true, tameItem: 'pescado_fresco', name: 'Cría del abismo', tier: 23, category: 'normal', family: ['beast', 'reptile', 'aquatic'], tags: ['aquatic'], biome: ['coast', 'abyss'], speed: 13, regions: ['costa_titanes'], spawn: SPAWN(1, 2), ...stats(23, 'normal'), skills: ['mordida', 'sumergirse', 'regeneracion'],
      description: 'Una de las crías de Tsunagor. Ya es más grande que un caballo y en el lomo le brilla una luz azul que todavía no aprendió a escupir.',
      drops: [{ itemId: 'mat_cristal_atomico', chance: 0.15, kind: 'related' }, { itemId: 'mat_hueso_kaiju', chance: 0.3, kind: 'related' }] }),

    // ---------------- los dos reyes de la isla ----------------
    D({ id: 'gorrak', name: 'Gorrak, el Simio Colosal', tier: 22, category: 'boss', family: ['beast', 'giant', 'legendary'], tags: ['big', 'ancient', 'kaiju'], biome: ['mountain'], speed: 12, regions: ['cumbre_simio'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(22, 'boss', { hp: 0.9, dmg: 0.9 }), skills: ['rugido', 'agarre', 'pisoton', 'gigante', 'llamar_manada', 'enfurecer'], summons: { id: 'simio_cresta', count: 1, hp: 0.5 },
      defeatText: '{E} se golpea el pecho una última vez y cae de espaldas. La montaña entera tiembla. Abajo, en la selva, los simios se quedan callados.',
      description: 'El rey de la isla: un simio del alto de una torre, con el pelo negro lleno de cicatrices de mil peleas contra lagartos. No odia a nadie, pero no deja que nadie suba a su montaña.',
      drops: [{ itemId: 'mat_colmillo_gorrak', chance: 1, kind: 'own' }, { itemId: 'mat_cristal_atomico', chance: 0.4, kind: 'related' }, { itemId: 'puno_gorrak', chance: 0.2, kind: 'unique' }, { itemId: 'piel_gorrak', chance: 0.2, kind: 'unique' }] }),
    D({ id: 'tsunagor', name: 'Tsunagor, el Rey del Abismo', tier: 24, category: 'boss', family: ['beast', 'reptile', 'giant', 'legendary'], tags: ['big', 'ancient', 'aquatic', 'kaiju'], biome: ['abyss'], speed: 11, regions: ['bahia_abismo'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(24, 'boss', { hp: 0.9, dmg: 0.85 }), skills: ['aliento_atomico', 'ola', 'pisoton', 'piel_gruesa', 'gigante', 'llamar_manada', 'enfurecer'], summons: { id: 'cria_abismo', count: 1, hp: 0.45 },
      defeatText: 'La luz azul del lomo de {E} se apaga de a una espina. Se hunde despacio en el mar y el agua, por primera vez en mil años, se queda quieta.',
      description: 'El rey de los kaijus: un lagarto del tamaño de una montaña que camina en dos patas por el fondo del mar. No vive en la isla, pero cuando sale a la superficie la isla entera tiembla. Las placas del lomo le brillan de azul y, cuando se enoja, escupe un rayo de luz que hierve el mar.',
      drops: [{ itemId: 'mat_escama_tsunagor', chance: 1, kind: 'own' }, { itemId: 'mat_cristal_atomico', chance: 0.6, kind: 'related' }, { itemId: 'colmillo_abismo', chance: 0.2, kind: 'unique' }, { itemId: 'escamas_tsunagor', chance: 0.2, kind: 'unique' }] }),
  ];
  for (const e of enemies) for (const d of e.drops || []) d.source = SRC;
  S.enemies = (S.enemies || []).concat(enemies);

  // ============================================================
  // Objetos
  // ============================================================
  const M = (id, name, t, rarity, description, tint, ownOf) => ({ id, name, type: 'item', subtype: 'material', rarity, value: val(t, rarity), weight: 0, stack: 99, description, tint, ownOf, _src: SRC });
  const items = [
    M('mat_hueso_kaiju', 'Hueso de kaiju', 20, 'common', 'Un pedazo de hueso del tamaño de un remo. En la isla los usan para hacer cercos.', { t: '#efe6d0' }),
    M('mat_tinta_niebla', 'Tinta de la niebla', 20, 'uncommon', 'Una tinta blanca, rara, que se vuelve niebla si destapás el frasco.', { b: '#c8c4d0', c: '#f2eef6' }, 'calamar_niebla'),
    M('mat_seda_colosal', 'Seda colosal', 20, 'uncommon', 'Un hilo grueso como un dedo y más fuerte que una cadena.', { b: '#e0d8c0', c: '#ffffff' }, 'arana_colosal'),
    M('mat_pelo_simio', 'Pelo de cresta plateada', 21, 'uncommon', 'Un mechón de pelo plateado y duro como alambre. Los de la aldea lo trenzan para hacer sogas.', { b: '#a0a0a8', c: '#e0e0e8' }, 'simio_cresta'),
    M('mat_escama_polilla', 'Escama de la Polilla del Sol', 23, 'rare', 'Polvo dorado que no se apaga. Brilla de noche como una vela.', { b: '#f0a030', c: '#ffe090' }, 'polilla_sol'),
    M('mat_pinza_titan', 'Pinza de cangrejo titán', 23, 'rare', 'Una pinza que no entra en un carro. El borde corta como un hacha.', { b: '#a04a2a', c: '#e08a50' }, 'cangrejo_titan'),
    M('mat_caparazon_isla', 'Placa de tortuga isla', 24, 'rare', 'Un pedazo de caparazón con musgo y todo. Pesa como una piedra y aguanta como diez.', { b: '#5a6a3a', c: '#8a9a5a' }, 'tortuga_isla'),
    M('mat_cristal_atomico', 'Cristal atómico', 22, 'epic', 'Una piedra azul que zumba y está tibia. Los gigantes de la isla la buscan y se la comen: dicen que por eso crecen tanto.', { b: '#2a8aa0', c: '#6af4ff' }),
    M('mat_colmillo_gorrak', 'Colmillo de Gorrak', 22, 'legendary', 'Un colmillo amarillo del largo de un brazo. Todavía huele a selva.', { t: '#f4ead0', c: '#ffffff', r: '#a08a5a' }, 'gorrak'),
    M('mat_escama_tsunagor', 'Escama de Tsunagor', 24, 'legendary', 'Una escama negra del tamaño de un escudo, con una vena azul que todavía brilla.', { b: '#262e30', c: '#6af4ff' }, 'tsunagor'),
  ];
  for (const it of items) { if (!it.tint) delete it.tint; if (!it.ownOf) delete it.ownOf; }
  items.push(
    { id: 'fruta_colosal', name: 'Fruta colosal', type: 'item', subtype: 'food', icon: '', rarity: 'uncommon', value: 60, weight: 1, stack: 10, foodValue: 12, description: 'Una fruta del tamaño de una sandía, dulce y jugosa. Los simios se pelean por ellas.', _src: SRC },
  );
  S.items = (S.items || []).concat(items);

  // --- armas y armaduras (como las del mismo nivel, con algo propio) ---
  const W = (o) => Object.assign({ type: 'weapon', icon: '', magic: false, _source: SRC }, o);
  const weapons = [
    // la herrera de la Aldea de la Muralla (nivel 22)
    W({ id: 'espada_kaiju', name: 'Espada de hueso de kaiju', damage: '6d8+3', weight: 3, tier: 22, rarity: 'epic', value: gp(22, 'epic'), description: 'Un hueso de kaiju afilado durante un mes entero. Corta como el acero y no se mella nunca.' }),
    W({ id: 'hacha_pinza', name: 'Hacha de pinza de titán', damage: '6d10+1', weight: 6, tier: 22, rarity: 'epic', value: gp(22, 'epic'), description: 'Media pinza de cangrejo titán con un mango de hueso. El filo ya venía de fábrica.' }),
    W({ id: 'martillo_kaiju', name: 'Martillo de vértebra', damage: '7d8+2', weight: 8, tier: 22, rarity: 'epic', value: gp(22, 'epic'), description: 'Una vértebra de kaiju clavada en un palo. No es linda, pero cuando pega, pega.' }),
    W({ id: 'lanza_muralla', name: 'Lanza de la Muralla', damage: '6d8+4', weight: 5, tier: 22, rarity: 'epic', value: gp(22, 'epic'), description: 'La lanza de los guardias de la muralla, larga para pinchar desde arriba de la pared.' }),
    W({ id: 'arco_seda', name: 'Arco de seda colosal', damage: '6d8+2', weight: 2, tier: 22, rarity: 'epic', value: gp(22, 'epic'), description: 'La cuerda es un hilo de araña colosal. Tira flechas que pasan de lado a lado a un jabalí.' }),
    W({ id: 'daga_colmillo', name: 'Daga de colmillo', damage: '6d6+5', weight: 1, tier: 22, rarity: 'epic', value: gp(22, 'epic'), description: 'Un colmillo de varano, curvo y con veneno seco en la punta.', statusEffect: { type: 'poison', chance: 0.2, turns: 3, value: 4 } }),
    W({ id: 'baston_polilla', name: 'Bastón de la polilla', damage: '6d6+4', weight: 2, tier: 22, rarity: 'epic', magic: true, value: gp(22, 'epic'), description: 'Una rama del cráter con escamas de la Polilla del Sol pegadas. Brilla cuando lanzás un hechizo.', tint: { c: '#ffe090', g: '#ffd040' } }),
    // de los reyes de la isla
    W({ id: 'puno_gorrak', name: 'Puño de Gorrak', damage: '7d8+5', weight: 8, tier: 22, rarity: 'legendary', value: gp(22, 'legendary'), bane: { families: ['giant'], bonus: 5, label: 'Matagigantes' }, description: 'Un garrote de piedra con los colmillos de Gorrak incrustados. Gorrak lo usaba para pelear con los lagartos gigantes: contra los gigantes pega más fuerte.' }),
    W({ id: 'colmillo_abismo', name: 'Colmillo del Abismo', damage: '7d8+6', weight: 3, tier: 24, rarity: 'legendary', value: gp(24, 'legendary'), description: 'Una espada hecha con una espina del lomo de Tsunagor. Cuando pega, la luz azul corre por el filo y sacude al enemigo.', statusEffect: { type: 'shock', chance: 0.3, turns: 2, value: 6 }, tint: { m: '#2a3436', c: '#6af4ff', g: '#6af4ff' } }),
  ];
  S.weapons = (S.weapons || []).concat(weapons);
  const R = (o) => Object.assign({ type: 'armor', icon: '', magic: false, _source: SRC }, o);
  const armors = [
    R({ id: 'placas_tortuga', name: 'Armadura de caparazón', defense: 13, dodge: 0, weight: 8, tier: 22, rarity: 'epic', value: gp(22, 'epic', 'armor'), description: 'Placas de tortuga isla atadas con seda colosal. Pesada como una puerta, y igual de difícil de atravesar.' }),
    R({ id: 'cuero_varano', name: 'Cuero de varano', defense: 10, dodge: 3, weight: 4, tier: 22, rarity: 'epic', value: gp(22, 'epic', 'armor'), description: 'El cuero escamoso de un varano de hueso. Liviano y duro.' }),
    R({ id: 'manto_polilla', name: 'Manto de alas de polilla', defense: 8, dodge: 6, weight: 1, tier: 22, rarity: 'epic', magic: true, mana: 26, value: gp(22, 'epic', 'armor'), description: 'Tejido con escamas doradas de la Polilla del Sol. De noche brilla un poco.' }),
    R({ id: 'piel_gorrak', name: 'Piel de Gorrak', defense: 13, dodge: 2, weight: 6, tier: 22, rarity: 'legendary', value: gp(22, 'legendary', 'armor'), description: 'El pelo negro del rey de la isla, duro como alambre. Los simios no se animan a atacar a quien la lleva.' }),
    R({ id: 'escamas_tsunagor', name: 'Escamas de Tsunagor', defense: 14, dodge: 2, weight: 6, tier: 24, rarity: 'legendary', value: gp(24, 'legendary', 'armor'), description: 'Escamas negras con venas azules que todavía brillan. El fuego del mar no las atraviesa.' }),
  ];
  S.armors = (S.armors || []).concat(armors);

  // ============================================================
  // Gente
  // ============================================================
  const npcs = [
    { id: 'npc_jefa_muralla', name: 'Abuela Tamu', role: 'sage', roleName: 'Guardiana de la muralla', region: 'aldea_muralla', look: 'druid', icon: '', sprite: '', services: {},
      dialog: ['La muralla la hicieron los abuelos de mis abuelos. Nosotros solo la cuidamos... y rezamos para que alcance.', 'Gorrak no es malo. Es el rey. Mientras él vive, los lagartos del agua no suben a la selva.', 'Si ves una luz azul en la bahía, no mires. Corré.'],
      sells: ['pocion_curacion_suprema', 'pocion_curacion_divina', 'antidoto', 'venda_limpia', 'pocion_purificadora', 'pocion_mana_suprema', 'pocion_mana_divina', 'elixir_vida', 'cuerda', 'linterna'] },
    { id: 'npc_herrera_muralla', name: 'Oru la herrera', role: 'blacksmith', roleName: 'Herrera de hueso', region: 'aldea_muralla', look: 'dwarf_woman', icon: '', sprite: '', services: {},
      dialog: ['Acá no hay hierro. Hay huesos de gigantes, y sobran.', 'Traeme pinzas, escamas, pelo plateado. Con eso hago cosas que no se rompen.', 'Mi marido subió a la montaña a ver a Gorrak de cerca. Volvió sin una oreja y con una historia.'],
      sells: ['gema_temple', 'espada_kaiju', 'hacha_pinza', 'martillo_kaiju', 'lanza_muralla', 'arco_seda', 'daga_colmillo', 'placas_tortuga', 'cuero_varano'] },
    { id: 'npc_pescador_muralla', name: 'Neko el pescador', role: 'tavernkeeper', roleName: 'Pescador', region: 'aldea_muralla', look: 'villager', icon: '', sprite: '', services: { restCost: 600 },
      dialog: ['Dormí tranquilo: la muralla aguanta. Casi siempre.', '¿Fruta colosal? Una sola alcanza para el almuerzo de todo el pueblo.', 'Te llevé por la niebla porque pagaste. Para volver, vas a tener que pagar de nuevo... si volvés.'],
      sells: ['fruta_colosal', 'carne_cruda', 'carne_gigante', 'semillas', 'hierba_vida', 'pocion_curacion_mayor', 'antidoto', 'venda_limpia', 'pocion_purificadora', 'pocion_curacion_suprema', 'baston_polilla', 'manto_polilla'], crafts: ['alchemy'] },
  ];
  for (const n of npcs) n._source = SRC;
  S.npcs = (S.npcs || []).concat(npcs);

  // ============================================================
  // Misiones (van aparte de la historia principal)
  // ============================================================
  const quests = [
    { id: 'ic1_niebla', giver: 'npc_tabernero_calavera', minLevel: 20, title: 'La isla en la niebla',
      offer: 'Hace unas semanas volvió un barco de la niebla, al sur del Mar de las Calaveras. Sin tripulación. Con las marcas de unos dientes en el casco... dientes del tamaño de una puerta. Un pescador de allá dice que hay una isla con un pueblo detrás de una muralla. Andá a ver qué hay, que yo pago.',
      text: 'Tuerto Salvo te pide cruzar el Mar de la Niebla, al sur del Mar de las Calaveras, y llegar a la Aldea de la Muralla.',
      objectives: [{ type: 'visit', region: 'aldea_muralla', text: 'Llegá a la Aldea de la Muralla' }],
      done: 'La niebla se abre de golpe y aparece la isla: una montaña con forma de calavera y, pegado a la costa, un pueblo de pescadores junto a una muralla gigante. Del otro lado se oye un rugido que hace temblar los techos.', reward: { xp: 3300, coins: 2500 } },
    { id: 'ic2_simios', giver: 'npc_jefa_muralla', requires: 'ic1_niebla', minLevel: 20, turnIn: true, title: 'Visitas del otro lado',
      offer: 'Los simios de cresta plateada están bajando hasta la muralla. Eso no pasa nunca, salvo que algo los asuste allá arriba. Echá a unos cuantos de la Selva Colosal y fijate qué los tiene así.',
      text: 'La Abuela Tamu quiere que eches a cuatro simios de cresta plateada de la Selva Colosal.',
      objectives: [{ type: 'kill', enemy: 'simio_cresta', count: 4, text: 'Derrotá a cuatro simios de cresta plateada' }],
      done: '"Cuatro menos. Pero si bajan, es porque algo los está echando desde abajo: desde la ciénaga. Y lo que vive en la ciénaga viene del mar."', reward: { xp: 4500, coins: 8500, items: [['fruta_colosal', 3]] } },
    { id: 'ic3_cristal', giver: 'npc_herrera_muralla', requires: 'ic2_simios', minLevel: 21, turnIn: true, title: 'La piedra que hace crecer',
      offer: 'Los gigantes de la isla comen unas piedras azules que zumban. Si me traés dos, averiguo qué son. En la Ciénaga de los Huesos los cocodrilos titán se las tragan; en el cráter, la polilla las guarda en el capullo.',
      text: 'Oru necesita dos cristales atómicos. Los sueltan las criaturas grandes de la Ciénaga de los Huesos, el Cráter Luminoso y la Costa de los Titanes.',
      objectives: [{ type: 'collect', item: 'mat_cristal_atomico', count: 2, text: 'Conseguí dos cristales atómicos' }],
      done: 'Oru pone los cristales al lado del fuego y el fuego se vuelve azul. "Esto no es de la isla. Viene del fondo del mar, de la bahía. Y lo que vive en la bahía se los come desde hace mil años."', reward: { xp: 5000, coins: 9650, items: [['pocion_curacion_divina', 2]] } },
    { id: 'ic4_gorrak', giver: 'npc_jefa_muralla', requires: 'ic3_cristal', minLevel: 22, turnIn: true, hunt: true, title: 'El rey de la montaña',
      offer: 'Gorrak no va a dejar que bajes a la bahía sin probarte. Subí a la Cumbre del Simio y demostrale que sos fuerte. No hace falta que lo odies: con que lo venzas, alcanza. Es para nivel 22.',
      text: 'Derrotá a Gorrak, el Simio Colosal, en la Cumbre del Simio y volvé con la Abuela Tamu.',
      objectives: [{ type: 'kill', enemy: 'gorrak', count: 1, text: 'Derrotá a Gorrak, el Simio Colosal' }],
      done: '"Lo venciste y no te mató. Eso quiere decir que te respetó." La Abuela Tamu señala el mar: allá lejos, en la bahía, se prende una luz azul. "Ahora que el rey está herido, el otro va a subir. Preparate."', reward: { xp: 10000, coins: 22000, items: [['elixir_vida', 1]] } },
    { id: 'ic5_tsunagor', giver: 'npc_jefa_muralla', requires: 'ic4_gorrak', minLevel: 24, turnIn: true, hunt: true, title: 'La luz azul de la bahía',
      offer: 'Tsunagor se despertó. Si sale del agua, no hay muralla que lo pare. No vive en la isla: vive en el mar. Navegá por el Mar de la Niebla hasta la Bahía del Abismo, mar adentro, y hacelo volver al fondo. Es para nivel 24.',
      text: 'Derrotá a Tsunagor, el Rey del Abismo, en la Bahía del Abismo (mar adentro, saliendo del Mar de la Niebla) y volvé a la Aldea de la Muralla.',
      objectives: [{ type: 'kill', enemy: 'tsunagor', count: 1, text: 'Derrotá a Tsunagor, el Rey del Abismo' }],
      done: 'Esa noche, en la aldea, hacen la fiesta más grande que vio la isla. Arriba en la montaña, Gorrak se golpea el pecho, pero esta vez suena distinto: suena a gracias.', reward: { xp: 14000, coins: 35500, items: [['elixir_vida', 2]] } },
  ];
  for (const q of quests) q._source = SRC;
  S.quests = (S.quests || []).concat(quests);
})(window.Aventurs);
