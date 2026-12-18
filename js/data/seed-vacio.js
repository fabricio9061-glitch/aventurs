/* ============================================================
   Aventurs — v3.184: El Vacío
   Más allá del Trono del Vacío, donde el Devorador se comía los
   mundos, quedó lo que no terminó de tragar: pedazos de tierra a
   la deriva, ecos de gente, un mar sin fondo y, en el centro, lo
   que había antes de que hubiera algo.
   Nivel 21 a 25. Se entra desde el Fin del Mundo o el Trono del
   Vacío. El vacío no tiene pueblos: es una nada antigua con hambre que
   quiere borrar el reino. La única base es un campamento de la
   resistencia en el borde (el Faro de la Última Luz). Tres jefes:
   Nhalia, la Tejedora del Vacío (22), Ommoth, el Leviatán de la
   Nada (24), y El Primer Silencio (25).
   Todo lo nuevo está acá (lugares, criaturas, objetos, gente y
   misiones); lo de antes no cambia, solo se le suma un camino.
   ============================================================ */

(function (A) {
  'use strict';
  const S = A.Seed = A.Seed || {};
  const B = A.Balance;
  const SRC = 'v384';

  // ---------- ayudas ----------
  const NO_FIGHT = { minEnemies: 0, maxEnemies: 0, allowMixed: false, spawnWeights: { weak: 0, normal: 0, strong: 0, boss: 0 } };
  const FIGHT = { minEnemies: 1, maxEnemies: 3, allowMixed: true, spawnWeights: { weak: 25, normal: 50, strong: 25, boss: 0 } };
  function stats(tier, cat, prof) {
    const s = B.enemyStats(tier, cat, prof || {});
    return { health: s.health, damage: s.damage, armor: s.armor, attack: s.attack, difficulty: s.difficulty };
  }
  const val = (t, r) => B.Economy.materialValue(t, r);
  const gp = (t, r, k) => B.Economy.gearPrice(t, r, k);
  const SPAWN = (min, max) => ({ min, max, weight: 1, groupable: true });
  const LOCK = (lvl, txt) => ({ minLevel: lvl, warningText: txt });

  // ============================================================
  // Lugares (a la derecha del Trono del Vacío, en el borde del mapa)
  // ============================================================
  const regions = [
    { id: 'umbral_vacio', name: 'Umbral del Vacío', type: 'combat', biome: 'abyss', tier: [21, 22], connections: ['fin_mundo', 'trono_vacio', 'faro_vacio', 'islas_deriva'], distance: 2, pos: { x: 3840, y: 1460 }, labelAt: 'b', icon: '',
      description: 'Donde el Devorador mordió el mundo quedó un borde roto. Pasando el borde no hay nada... y la nada tiene cosas adentro.',
      unlockConditions: LOCK(21, 'Más allá del borde no hay suelo ni aire. Antes del nivel 21 no aguantarías ni un paso.'), encounter: FIGHT },
    { id: 'faro_vacio', name: 'Faro de la Última Luz', type: 'safe', biome: 'abyss', tier: [21, 21], connections: ['umbral_vacio', 'islas_deriva', 'jardin_ecos'], distance: 1, pos: { x: 3870, y: 1290 }, labelAt: 'l', icon: '',
      description: 'El último pedazo del reino antes de la nada: un faro viejo sobre una roca, con carpas y empalizadas de los que vinieron a frenar al vacío. Su luz es lo único que las criaturas no se animan a cruzar.',
      unlockConditions: LOCK(21), encounter: FIGHT },
    { id: 'islas_deriva', name: 'Islas a la Deriva', type: 'combat', biome: 'abyss', tier: [22, 23], connections: ['umbral_vacio', 'faro_vacio', 'mar_nada'], distance: 2, pos: { x: 4000, y: 1580 }, labelAt: 'b', icon: '',
      description: 'Pedazos de mundos que el Devorador no terminó de tragar: medio pueblo, un bosque seco, un puente que no llega a ningún lado. Flotan despacio y chocan entre ellos.',
      unlockConditions: LOCK(22), encounter: FIGHT },
    { id: 'jardin_ecos', name: 'Jardín de los Ecos', type: 'combat', biome: 'abyss', tier: [22, 23], connections: ['faro_vacio', 'nido_tejedora', 'corazon_vacio'], distance: 2, pos: { x: 4010, y: 1180 }, labelAt: 't', icon: '',
      description: 'Estatuas grises de gente que nadie conoce, flores sin color y árboles blancos. Si te quedás quieto, se oye a las estatuas hablar en voz baja.',
      unlockConditions: LOCK(22), encounter: FIGHT },
    { id: 'mar_nada', name: 'Mar de la Nada', type: 'combat', biome: 'abyss', tier: [23, 24], connections: ['islas_deriva', 'fondo_nada', 'corazon_vacio'], distance: 2, pos: { x: 4150, y: 1450 }, labelAt: 'l', icon: '',
      description: 'Un mar negro y quieto que refleja estrellas que no están arriba. No tiene fondo. Algunas sombras abajo son más grandes que las islas.',
      unlockConditions: LOCK(23), encounter: FIGHT },
    { id: 'corazon_vacio', name: 'Corazón del Vacío', type: 'combat', biome: 'abyss', tier: [24, 25], connections: ['jardin_ecos', 'mar_nada', 'cuna_silencio'], distance: 2, pos: { x: 4150, y: 1275 }, labelAt: 'l', icon: '',
      description: 'Anillos de roca negra dan vueltas alrededor de una esfera oscura. Acá el silencio pesa tanto que cuesta escuchar tu propio corazón.',
      unlockConditions: LOCK(24), encounter: FIGHT },
    { id: 'nido_tejedora', name: 'Telar de la Nada', type: 'lair', boss: 'tejedora_vacio', biome: 'abyss', tier: [22, 22], connections: ['jardin_ecos'], distance: 1, pos: { x: 3880, y: 1080 }, labelAt: 't', icon: '',
      description: 'Una tela violeta gigante tendida entre rocas que flotan. En los capullos que cuelgan hay gente de otros mundos, quieta, todavía soñando.',
      unlockConditions: LOCK(22), encounter: NO_FIGHT, altar: null },
    { id: 'fondo_nada', name: 'Fondo sin Fondo', type: 'lair', boss: 'ommoth', biome: 'abyss', tier: [24, 24], connections: ['mar_nada'], distance: 1, pos: { x: 4170, y: 1640 }, labelAt: 'b', icon: '',
      description: 'Lo más hondo del Mar de la Nada, entre costillas de bestias que nadie recuerda. Algo enorme da vueltas abajo y cada tanto se ven sus ojos, muchos, blancos.',
      unlockConditions: LOCK(24), encounter: NO_FIGHT, altar: null },
    { id: 'cuna_silencio', name: 'Cuna del Silencio', type: 'lair', boss: 'primer_silencio', biome: 'abyss', tier: [25, 25], connections: ['corazon_vacio'], distance: 1, pos: { x: 4170, y: 1090 }, labelAt: 't', icon: '',
      description: 'Un trono de piedra negra flotando en el centro de todo. Antes de la luz, antes del Devorador, antes de los dioses, esto ya estaba acá. Y estaba solo.',
      unlockConditions: LOCK(25), encounter: NO_FIGHT, altar: null },
  ];
  for (const r of regions) r._source = SRC;
  S.regions = (S.regions || []).concat(regions);
  // el Fin del Mundo y el Trono del Vacío ahora también llevan al Umbral
  for (const id of ['fin_mundo', 'trono_vacio']) {
    const r = S.regions.find((x) => x.id === id);
    if (r && !(r.connections || []).includes('umbral_vacio')) r.connections = (r.connections || []).concat('umbral_vacio');
  }

  // ============================================================
  // Criaturas del vacío
  // ============================================================
  const D = (o) => Object.assign({ icon: '', tameable: false, autoLoot: true, _source: SRC }, o);
  const BOSS_SPAWN = { min: 1, max: 1, weight: 1, groupable: false };
  const enemies = [
    // ---------------- el Umbral ----------------
    D({ id: 'larva_vacio', name: 'Larva del vacío', tier: 21, category: 'weak', family: ['aberration'], tags: ['void', 'swarm'], biome: ['abyss'], speed: 10, regions: ['umbral_vacio', 'islas_deriva'], spawn: SPAWN(2, 3), ...stats(21, 'weak', { hp: 1.05 }), skills: ['drenar', 'dividirse'],
      description: 'Un gusano gordo y transparente. Adentro se le ven estrellitas, como si se hubiera comido un pedazo de cielo. Si la partís, sigue andando en dos.',
      drops: [{ itemId: 'mat_baba_vacio', chance: 0.45, kind: 'own' }, { itemId: 'mat_esencia_vacio', chance: 0.2, kind: 'related' }] }),
    D({ id: 'acechador_umbral', name: 'Acechador del umbral', tier: 21, category: 'normal', family: ['aberration', 'beast'], tags: ['void', 'pack'], biome: ['abyss'], speed: 14, regions: ['umbral_vacio', 'islas_deriva'], spawn: SPAWN(1, 2), ...stats(21, 'normal', { dmg: 1.05, hp: 0.95 }), skills: ['emboscada', 'oscuridad', 'zarpazo', 'manada'],
      description: 'Flaco, negro, con patas demasiado largas y grietas de luz violeta en el lomo. No tiene ojos: te encuentra por el ruido que hace tu corazón.',
      drops: [{ itemId: 'mat_garra_umbral', chance: 0.45, kind: 'own' }, { itemId: 'mat_esencia_vacio', chance: 0.25, kind: 'related' }] }),

    // ---------------- las Islas a la Deriva ----------------
    D({ id: 'medusa_vacio', name: 'Medusa del vacío', tier: 22, category: 'normal', family: ['aberration'], tags: ['void', 'flying'], biome: ['abyss'], speed: 11, regions: ['islas_deriva', 'mar_nada'], spawn: SPAWN(1, 2), ...stats(22, 'normal', { hp: 0.9 }), skills: ['vuelo', 'paralizar', 'etereo'],
      description: 'Flota sin agua, como si el vacío fuera un mar. Sus tentáculos no queman: te dejan quieto, mirando las estrellas que tiene adentro.',
      drops: [{ itemId: 'mat_campana_vacio', chance: 0.45, kind: 'own' }, { itemId: 'mat_estrella_apagada', chance: 0.06, kind: 'related' }] }),
    D({ id: 'gargola_hueca', name: 'Gárgola hueca', tier: 22, category: 'strong', family: ['construct', 'aberration'], tags: ['void', 'armored'], biome: ['abyss'], speed: 12, regions: ['islas_deriva'], spawn: SPAWN(1, 1), ...stats(22, 'strong', { armor: 1 }), skills: ['caparazon', 'picada', 'vuelo'],
      description: 'Una gárgola de una iglesia que el Devorador se tragó. Tiene el pecho abierto y adentro no hay piedra: hay vacío, y el vacío la mueve.',
      drops: [{ itemId: 'mat_piedra_hueca', chance: 0.55, kind: 'own' }, { itemId: 'mat_esencia_vacio', chance: 0.25, kind: 'related' }] }),

    // ---------------- el Jardín de los Ecos ----------------
    D({ id: 'flor_olvido', name: 'Flor del olvido', tier: 22, category: 'weak', family: ['plant', 'aberration'], tags: ['void'], biome: ['abyss'], speed: 9, regions: ['jardin_ecos'], spawn: SPAWN(2, 3), ...stats(22, 'weak'), skills: ['polvo_sueno', 'drenar', 'paralizar'],
      description: 'Pétalos lilas y caídos alrededor de un agujero negro. Su polen te hace olvidar qué venías a hacer, y mientras pensás, te come.',
      drops: [{ itemId: 'mat_petalo_olvido', chance: 0.45, kind: 'own' }, { itemId: 'mat_esencia_eco', chance: 0.2, kind: 'related' }] }),
    D({ id: 'caballero_vaciado', name: 'Caballero vaciado', tier: 23, category: 'strong', family: ['construct', 'spirit'], tags: ['void', 'armored'], biome: ['abyss'], speed: 11, regions: ['jardin_ecos', 'corazon_vacio'], spawn: SPAWN(1, 1), ...stats(23, 'strong'), skills: ['guardia', 'herida_maldita', 'aguante'],
      description: 'Una armadura vieja y abollada que sigue de guardia. Adentro no hay nadie: solo humo violeta. El caballero se lo comió el vacío; el juramento, no.',
      drops: [{ itemId: 'mat_yelmo_vaciado', chance: 0.55, kind: 'own' }, { itemId: 'mat_esencia_eco', chance: 0.25, kind: 'related' }] }),

    // ---------------- el Mar de la Nada ----------------
    D({ id: 'raya_vacio', name: 'Raya del vacío', tier: 23, category: 'normal', family: ['aberration', 'marine'], tags: ['void', 'flying'], biome: ['abyss'], speed: 15, regions: ['mar_nada'], spawn: SPAWN(1, 2), ...stats(23, 'normal', { hp: 0.9, dmg: 1.05 }), skills: ['vuelo', 'picada', 'paralizar'],
      description: 'Una raya negra del ancho de una casa, con estrellas pintadas en las alas. Planea sobre el mar quieto sin hacer un solo ruido, y la cola pica.',
      drops: [{ itemId: 'mat_ala_raya', chance: 0.45, kind: 'own' }, { itemId: 'mat_estrella_apagada', chance: 0.08, kind: 'related' }] }),
    D({ id: 'cria_ommoth', name: 'Cría de Ommoth', tier: 23, category: 'normal', family: ['aberration', 'marine'], tags: ['void', 'aquatic'], biome: ['abyss'], speed: 12, regions: ['mar_nada'], spawn: SPAWN(1, 2), ...stats(23, 'normal', { hp: 1.05 }), skills: ['mordida', 'sumergirse', 'tragar'],
      description: 'Una ballena chica, sin ojos, con la boca redonda llena de dientes. Las crías siguen a cualquiera que flote cerca... para ver si se come.',
      drops: [{ itemId: 'mat_esencia_vacio', chance: 0.3, kind: 'related' }, { itemId: 'mat_estrella_apagada', chance: 0.06, kind: 'related' }] }),

    // ---------------- el Corazón del Vacío ----------------
    D({ id: 'ojo_errante', name: 'Ojo errante', tier: 24, category: 'normal', family: ['aberration'], tags: ['void', 'gaze'], biome: ['abyss'], speed: 11, regions: ['corazon_vacio'], spawn: SPAWN(1, 2), ...stats(24, 'normal'), skills: ['mirada', 'vision_abismo', 'antimagia'],
      description: 'Un ojo del tamaño de un barril, envuelto en una piel negra rota. Flota buscando algo para mirar, y cuando te encuentra, no parpadea.',
      drops: [{ itemId: 'mat_ojo_errante', chance: 0.5, kind: 'own' }, { itemId: 'mat_estrella_apagada', chance: 0.1, kind: 'related' }] }),
    D({ id: 'coloso_vacio', name: 'Coloso del vacío', tier: 25, category: 'strong', family: ['construct', 'giant', 'aberration'], tags: ['void', 'big'], biome: ['abyss'], speed: 9, regions: ['corazon_vacio'], spawn: SPAWN(1, 1), ...stats(25, 'strong', { hp: 1.1, dmg: 0.95 }), skills: ['gigante', 'pisoton', 'abismal', 'terremoto'],
      description: 'Rocas negras que flotan juntas con forma de gigante, sostenidas por hilos de luz violeta. No tiene cara. Cuando camina, las rocas se separan un poco y se vuelven a juntar.',
      drops: [{ itemId: 'mat_nucleo_coloso', chance: 0.55, kind: 'own' }, { itemId: 'mat_estrella_apagada', chance: 0.12, kind: 'related' }] }),
    D({ id: 'hijo_silencio', name: 'Hijo del silencio', tier: 24, category: 'normal', family: ['spirit', 'aberration'], tags: ['void', 'ethereal'], biome: ['abyss'], speed: 13, regions: ['corazon_vacio'], spawn: SPAWN(1, 2), ...stats(24, 'normal', { hp: 0.9 }), skills: ['etereo', 'miedo', 'lamento'],
      description: 'Una figura alta de humo negro con una máscara blanca sin boca. No hace ruido, y donde está, nadie más puede hacerlo.',
      drops: [{ itemId: 'mat_esencia_eco', chance: 0.3, kind: 'related' }, { itemId: 'mat_estrella_apagada', chance: 0.08, kind: 'related' }] }),

    // ---------------- los tres señores del vacío ----------------
    D({ id: 'tejedora_vacio', name: 'Nhalia, la Tejedora del Vacío', tier: 22, category: 'boss', family: ['aberration', 'insect', 'legendary'], tags: ['void', 'poison', 'big'], biome: ['abyss'], speed: 13, regions: ['nido_tejedora'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(22, 'boss', { hp: 1.15, dmg: 1.15 }), skills: ['telarana', 'colmillos_veneno', 'mordida', 'gigante', 'emboscada', 'invocar', 'enfurecer'], summons: { id: 'larva_vacio', count: 2, hp: 0.5 },
      defeatText: 'Los hilos de {E} se cortan uno por uno. Los capullos se abren despacio y la gente de adentro se despierta, sin saber dónde está.',
      description: 'Teje con hilo de nada. Lo que envuelve en su tela deja de existir para el resto del mundo: nadie lo recuerda, nadie lo busca. Ella sí: los guarda a todos.',
      drops: [{ itemId: 'mat_hilo_nhalia', chance: 1, kind: 'own' }, { itemId: 'mat_estrella_apagada', chance: 0.4, kind: 'related' }, { itemId: 'arco_nhalia', chance: 0.2, kind: 'unique' }, { itemId: 'manto_nhalia', chance: 0.2, kind: 'unique' }] }),
    D({ id: 'ommoth', name: 'Ommoth, el Leviatán de la Nada', tier: 24, category: 'boss', family: ['aberration', 'marine', 'giant', 'legendary'], tags: ['void', 'big', 'ancient', 'aquatic'], biome: ['abyss'], speed: 11, regions: ['fondo_nada'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(24, 'boss', { hp: 0.9, dmg: 0.95 }), skills: ['tragar', 'sumergirse', 'ola', 'gigante', 'piel_gruesa', 'invocar', 'enfurecer'], summons: { id: 'cria_ommoth', count: 1, hp: 0.45 },
      defeatText: 'Los ojos blancos de {E} se apagan de a uno. El cuerpo enorme se hunde en el Mar de la Nada sin hacer olas, y el mar, por primera vez, parece tener fondo.',
      description: 'Nada en el vacío desde antes que existieran los mares. Tiene una fila de ojos blancos y una boca donde entra un barco. El Devorador se comía mundos; Ommoth se come lo que el Devorador dejaba caer.',
      drops: [{ itemId: 'mat_diente_ommoth', chance: 1, kind: 'own' }, { itemId: 'mat_estrella_apagada', chance: 0.6, kind: 'related' }, { itemId: 'arpon_ommoth', chance: 0.2, kind: 'unique' }, { itemId: 'piel_ommoth', chance: 0.2, kind: 'unique' }] }),
    D({ id: 'primer_silencio', name: 'El Primer Silencio', tier: 25, category: 'boss', family: ['aberration', 'spirit', 'legendary'], tags: ['void', 'ancient', 'magic'], biome: ['abyss'], speed: 12, regions: ['cuna_silencio'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(25, 'boss', { hp: 1.15, dmg: 1.1 }), skills: ['abismal', 'antimagia', 'rayo_desintegrador', 'drenar', 'vision_abismo', 'invocar', 'enfurecer'], summons: { id: 'hijo_silencio', count: 1, hp: 0.5 },
      defeatText: 'El anillo de estrellas de {E} se apaga y, por un momento, se oye algo: un sonido chiquito, como una primera palabra. Después el vacío se queda tranquilo.',
      description: 'Antes de la luz hubo silencio, y el silencio no quiere que haya nada más. El Devorador era su hambre y Ommoth su sed: él los mandaba. Ahora que no los tiene, se levanta para borrar el reino entero y volver a estar solo.',
      drops: [{ itemId: 'mat_corazon_silencio', chance: 1, kind: 'own' }, { itemId: 'mat_estrella_apagada', chance: 0.8, kind: 'related' }, { itemId: 'hoja_silencio', chance: 0.2, kind: 'unique' }, { itemId: 'manto_silencio', chance: 0.2, kind: 'unique' }] }),
  ];
  for (const e of enemies) for (const d of e.drops || []) d.source = SRC;
  S.enemies = (S.enemies || []).concat(enemies);

  // ============================================================
  // Objetos
  // ============================================================
  const M = (id, name, t, rarity, description, tint, ownOf) => ({ id, name, type: 'item', subtype: 'material', rarity, value: val(t, rarity), weight: 0, stack: 99, description, tint, ownOf, _src: SRC });
  const items = [
    M('mat_baba_vacio', 'Baba del vacío', 21, 'uncommon', 'Una baba transparente con puntitos que brillan. Si la mirás mucho, parece que se mueven.', { b: '#3a2e4a', c: '#c090ff' }, 'larva_vacio'),
    M('mat_garra_umbral', 'Garra del umbral', 21, 'uncommon', 'Negra, larga y fría como el hielo. No refleja la luz.', { t: '#2a2232', r: '#8a6ac0' }, 'acechador_umbral'),
    M('mat_campana_vacio', 'Campana de medusa del vacío', 22, 'uncommon', 'Una tela violeta que flota sola si la soltás.', { b: '#4a3a6a', c: '#d0b0ff' }, 'medusa_vacio'),
    M('mat_piedra_hueca', 'Piedra hueca', 22, 'rare', 'Un pedazo de gárgola. Por el agujero del medio se ve un cielo que no es este.', { b: '#5a5862', c: '#1a1426' }, 'gargola_hueca'),
    M('mat_petalo_olvido', 'Pétalo del olvido', 22, 'uncommon', 'Lila y blando. Si lo olés, te olvidás de lo que estabas pensando.', { b: '#a88ac0', c: '#e0d0f0' }, 'flor_olvido'),
    M('mat_yelmo_vaciado', 'Yelmo vaciado', 23, 'rare', 'Un yelmo abollado. Adentro todavía queda un poco de humo violeta que no se va.', { t: '#7a7a82', r: '#8a6ac0' }, 'caballero_vaciado'),
    M('mat_ala_raya', 'Ala de raya del vacío', 23, 'rare', 'Una piel negra y lisa con estrellas pintadas. Liviana como una sombra.', { b: '#1e1a2a', c: '#a080d0' }, 'raya_vacio'),
    M('mat_ojo_errante', 'Ojo errante', 24, 'rare', 'Todavía te sigue con la mirada. Conviene guardarlo boca abajo.', { b: '#e8e0f0', c: '#8a4ad0' }, 'ojo_errante'),
    M('mat_nucleo_coloso', 'Núcleo del coloso', 25, 'rare', 'Una piedra negra que flota un poquito sobre la mano. Zumba bajito.', { b: '#1a1622', c: '#a070e0' }, 'coloso_vacio'),
    M('mat_estrella_apagada', 'Estrella apagada', 23, 'epic', 'Una estrella chiquita que el vacío se comió. Ya no brilla, pero todavía está tibia, y pesa como una montaña.', { b: '#2a2440', c: '#f0e0a0' }),
    M('mat_hilo_nhalia', 'Hilo de Nhalia', 22, 'legendary', 'Un hilo violeta más fino que un pelo. Lo que atás con él, el mundo lo olvida.', { b: '#5a3a8a', c: '#e0c0ff' }, 'tejedora_vacio'),
    M('mat_diente_ommoth', 'Diente de Ommoth', 24, 'legendary', 'Un diente negro del largo de un remo. Adentro se ven estrellas, como en un vidrio oscuro.', { t: '#2a2632', c: '#c0a0ff', r: '#5a3a8a' }, 'ommoth'),
    M('mat_corazon_silencio', 'Corazón del Silencio', 25, 'legendary', 'Una piedra negra perfectamente redonda. Si la acercás al oído, no se oye nada... y eso es lo que asusta.', { b: '#0e0a14', c: '#8a6ad0' }, 'primer_silencio'),
  ];
  for (const it of items) { if (!it.tint) delete it.tint; if (!it.ownOf) delete it.ownOf; }
  items.push(
    { id: 'pan_faro', name: 'Pan del faro', type: 'item', subtype: 'food', icon: '', rarity: 'uncommon', value: 70, weight: 1, stack: 10, foodValue: 12, description: 'Pan negro y duro, horneado con la llama del faro. En el vacío, comer algo tibio vale oro.', _src: SRC },
  );
  S.items = (S.items || []).concat(items);

  // --- armas y armaduras ---
  const W = (o) => Object.assign({ type: 'weapon', icon: '', magic: false, _source: SRC }, o);
  const weapons = [
    // el herrero del Faro (nivel 23)
    W({ id: 'espada_umbral', name: 'Espada del umbral', damage: '6d8+5', weight: 3, tier: 23, rarity: 'epic', value: gp(23, 'epic'), description: 'Forjada con garras del umbral. La hoja es tan negra que de lejos parece que no tenés nada en la mano.' }),
    W({ id: 'hacha_hueca', name: 'Hacha de piedra hueca', damage: '6d10+3', weight: 6, tier: 23, rarity: 'epic', value: gp(23, 'epic'), description: 'Un pedazo de gárgola afilado. Cuando pega, por el agujero del medio sopla un viento que viene de otro lado.' }),
    W({ id: 'martillo_coloso', name: 'Martillo del coloso', damage: '7d8+4', weight: 8, tier: 23, rarity: 'epic', value: gp(23, 'epic'), description: 'Una roca de coloso atada a un palo. Flota un poco: pesa menos de lo que pega.' }),
    W({ id: 'lanza_raya', name: 'Lanza de cola de raya', damage: '6d8+6', weight: 5, tier: 23, rarity: 'epic', value: gp(23, 'epic'), description: 'La punta es la cola de una raya del vacío. Pica como la raya, y deja al enemigo un poco quieto.', statusEffect: { type: 'shock', chance: 0.15, turns: 1, value: 5 } }),
    W({ id: 'arco_faro', name: 'Arco del farero', damage: '6d8+4', weight: 2, tier: 23, rarity: 'epic', value: gp(23, 'epic'), description: 'El arco con el que los del faro espantan a lo que se acerca. Las flechas brillan un instante al salir.' }),
    W({ id: 'daga_olvido', name: 'Daga del olvido', damage: '6d6+7', weight: 1, tier: 23, rarity: 'epic', value: gp(23, 'epic'), description: 'Untada con pétalos del olvido. El que recibe el corte se queda un momento sin saber dónde está.', statusEffect: { type: 'blind', chance: 0.2, turns: 2, value: 0 } }),
    W({ id: 'baston_faro', name: 'Bastón de la última luz', damage: '6d6+6', weight: 2, tier: 23, rarity: 'epic', magic: true, value: gp(23, 'epic'), description: 'Tiene en la punta un vidrio del faro. Cuando lanzás un hechizo, se prende como la lámpara.', tint: { c: '#ffe8a0', g: '#ffd060' } }),
    // de los señores del vacío
    W({ id: 'arco_nhalia', name: 'Arco de Nhalia', damage: '7d8+5', weight: 2, tier: 22, rarity: 'legendary', value: gp(22, 'legendary'), description: 'La cuerda es un hilo de Nhalia. Las flechas que tira dejan un hilo violeta que envenena.', statusEffect: { type: 'poison', chance: 0.3, turns: 3, value: 6 }, tint: { c: '#e0c0ff', g: '#a070e0' } }),
    W({ id: 'arpon_ommoth', name: 'Arpón de Ommoth', damage: '7d8+6', weight: 5, tier: 24, rarity: 'legendary', value: gp(24, 'legendary'), bane: { families: ['aberration'], bonus: 5, label: 'Cazavacío' }, description: 'Hecho con un diente de Ommoth. Se clava en lo que no tiene forma: contra las criaturas del vacío pega más fuerte.' }),
    W({ id: 'hoja_silencio', name: 'Hoja del Silencio', damage: '7d8+8', weight: 3, tier: 25, rarity: 'legendary', value: gp(25, 'legendary'), description: 'Una espada negra que no hace ruido: ni al sacarla, ni al cortar. Los enemigos que toca se quedan un momento sin ver.', statusEffect: { type: 'blind', chance: 0.3, turns: 2, value: 0 }, tint: { m: '#1a1622', c: '#c0a0ff', g: '#8a6ad0' } }),
  ];
  S.weapons = (S.weapons || []).concat(weapons);
  const R = (o) => Object.assign({ type: 'armor', icon: '', magic: false, _source: SRC }, o);
  const armors = [
    R({ id: 'placa_hueca', name: 'Armadura de piedra hueca', defense: 13, dodge: 1, weight: 7, tier: 23, rarity: 'epic', value: gp(23, 'epic', 'armor'), description: 'Placas de gárgola unidas con hilo del vacío. Lo que la golpea se pierde un poco adentro.' }),
    R({ id: 'cuero_raya', name: 'Cuero de raya', defense: 11, dodge: 3, weight: 4, tier: 23, rarity: 'epic', value: gp(23, 'epic', 'armor'), description: 'Piel negra de raya del vacío, liviana y con estrellas. De noche cuesta verte.' }),
    R({ id: 'manto_faro', name: 'Manto del farero', defense: 9, dodge: 6, weight: 1, tier: 23, rarity: 'epic', magic: true, mana: 28, value: gp(23, 'epic', 'armor'), description: 'El manto gris de los que cuidan la luz. Tiene cosido adentro un pedacito de vidrio del faro.' }),
    R({ id: 'manto_nhalia', name: 'Manto de Nhalia', defense: 10, dodge: 7, weight: 1, tier: 22, rarity: 'legendary', magic: true, mana: 34, value: gp(22, 'legendary', 'armor'), description: 'Tejido por la Tejedora con hilo de nada. El que lo lleva es un poco más difícil de recordar... y de pegarle.' }),
    R({ id: 'piel_ommoth', name: 'Piel de Ommoth', defense: 14, dodge: 2, weight: 6, tier: 24, rarity: 'legendary', value: gp(24, 'legendary', 'armor'), description: 'Cuero negro y grueso del leviatán, con las marcas de sus ojos blancos. Nada del vacío la atraviesa fácil.' }),
    R({ id: 'manto_silencio', name: 'Manto del Silencio', defense: 13, dodge: 5, weight: 3, tier: 25, rarity: 'legendary', magic: true, mana: 38, value: gp(25, 'legendary', 'armor'), description: 'Negro como lo que había antes de todo. Con él puesto, tus pasos no hacen ruido.' }),
  ];
  S.armors = (S.armors || []).concat(armors);

  // ============================================================
  // Gente del Faro
  // ============================================================
  const npcs = [
    { id: 'npc_farera_vacio', name: 'Ilse la farera', role: 'sage', roleName: 'Guardiana de la luz', region: 'faro_vacio', look: 'sage', icon: '', sprite: '', services: {},
      dialog: ['La luz del faro no se puede apagar nunca. Si se apaga, el vacío entra. Hace cuarenta años que no duermo de noche.', 'Mi abuelo encendió este faro cuando el Devorador todavía comía. Lo encendió para que los barcos de los mundos tragados supieran volver.', 'Allá en el centro hay algo que no hace ruido. Si lo escuchás, ya es tarde.'],
      sells: ['pocion_curacion_suprema', 'pocion_curacion_divina', 'antidoto', 'venda_limpia', 'pocion_purificadora', 'pocion_mana_suprema', 'pocion_mana_divina', 'elixir_vida', 'linterna'] },
    { id: 'npc_herrero_vacio', name: 'Brom el desterrado', role: 'blacksmith', roleName: 'Herrero del vacío', region: 'faro_vacio', look: 'blacksmith', icon: '', sprite: '', services: {},
      dialog: ['Me echaron del Bastión por forjar con cosas raras. Acá nadie se queja: las cosas raras son lo único que hay.', 'Traeme garras, piedras huecas, alas de raya. El vacío hace el metal más duro de lo que el fuego puede.', 'Una estrella apagada pesa como una montaña. Nunca me pude hacer una espada con una. Todavía.'],
      sells: ['gema_temple', 'espada_umbral', 'hacha_hueca', 'martillo_coloso', 'lanza_raya', 'arco_faro', 'daga_olvido', 'placa_hueca', 'cuero_raya'] },
    { id: 'npc_cartografo_vacio', name: 'Tadeo el cartógrafo', role: 'tavernkeeper', roleName: 'Cartógrafo perdido', region: 'faro_vacio', look: 'merchant', icon: '', sprite: '', services: { restCost: 650 },
      dialog: ['Vine a dibujar el mapa del vacío. Hace doce años. Las islas se mueven y tengo que empezar de nuevo cada mañana.', 'Dormí acá, que la luz te cuida. Afuera, lo único que te cuida sos vos.', 'En el Mar de la Nada vi un ojo blanco más grande que el faro. Después vi otro al lado. Y otro.'],
      sells: ['pan_faro', 'carne_cruda', 'semillas', 'hierba_vida', 'pocion_curacion_mayor', 'antidoto', 'venda_limpia', 'pocion_purificadora', 'pocion_curacion_suprema', 'baston_faro', 'manto_faro'], crafts: ['alchemy'] },
  ];
  for (const n of npcs) n._source = SRC;
  S.npcs = (S.npcs || []).concat(npcs);

  // ============================================================
  // Misiones (van aparte de la historia principal)
  // ============================================================
  const quests = [
    { id: 'vd1_borde', giver: 'npc_sabia_bastion', requires: 'mq10a_devorador', minLevel: 21, title: 'Más allá del borde',
      offer: 'Cuando el Devorador cayó, dije que abrió tres caminos. Me equivoqué: abrió cuatro. El cuarto no sube ni baja: va hacia adentro, por el borde que él mordió. Los vigías del Fin del Mundo juran que allá, en la nada, se ve una luz. Andá a ver quién la prendió.',
      text: 'Seren te pide cruzar el Umbral del Vacío (desde el Fin del Mundo o el Trono del Vacío) y encontrar la luz que se ve en la nada.',
      objectives: [{ type: 'visit', region: 'faro_vacio', text: 'Llegá al Faro de la Última Luz' }],
      done: 'Entre las rocas que flotan aparece un faro viejo, con la lámpara prendida. Una mujer de pelo blanco te mira desde la puerta: "Hace cuarenta años que nadie llega caminando. Pasá, que afuera te escuchan."', reward: { xp: 4000, coins: 2500 } },
    { id: 'vd2_acechadores', giver: 'npc_farera_vacio', requires: 'vd1_borde', minLevel: 21, turnIn: true, title: 'Lo que se acerca a la luz',
      offer: 'Desde que cayó el Devorador, los acechadores del umbral se acercan cada noche un poco más al faro. Antes le tenían miedo a la luz. Ahora tienen más hambre que miedo. Echá a unos cuantos.',
      text: 'Ilse quiere que derrotes a cuatro acechadores del umbral.',
      objectives: [{ type: 'kill', enemy: 'acechador_umbral', count: 4, text: 'Derrotá a cuatro acechadores del umbral' }],
      done: '"Cuatro menos. Pero no es el hambre lo que los trae: algo los está echando de más adentro. Del jardín, o del mar."', reward: { xp: 4500, coins: 3000, items: [['pan_faro', 3]] } },
    { id: 'vd3_estrellas', giver: 'npc_herrero_vacio', requires: 'vd2_acechadores', minLevel: 22, turnIn: true, title: 'Estrellas que no brillan',
      offer: 'Las criaturas grandes del vacío tienen adentro estrellas chiquitas que se tragaron. Apagadas, pero tibias. Traeme dos y te digo de dónde vienen... o me hago la espada que siempre quise.',
      text: 'Brom necesita dos estrellas apagadas. Las sueltan las medusas, las rayas, los ojos errantes y los colosos del vacío.',
      objectives: [{ type: 'collect', item: 'mat_estrella_apagada', count: 2, text: 'Conseguí dos estrellas apagadas' }],
      done: 'Brom pone las estrellas en el yunque y el yunque se hunde un dedo. "No son de acá. Son del cielo de otros mundos. Alguien las junta... y las guarda en una tela."', reward: { xp: 5000, coins: 3500, items: [['pocion_curacion_divina', 2]] } },
    { id: 'vd4_tejedora', giver: 'npc_farera_vacio', requires: 'vd3_estrellas', minLevel: 22, turnIn: true, hunt: true, title: 'La tela que hace olvidar',
      offer: 'En el Telar de la Nada, pasando el Jardín de los Ecos, vive Nhalia, la Tejedora. Envuelve gente en su tela y el mundo se olvida de ellos. Mi hermano salió a buscar estrellas hace veinte años... y hasta hace poco yo no me acordaba de que tenía un hermano. Es para nivel 22.',
      text: 'Derrotá a Nhalia, la Tejedora del Vacío, en el Telar de la Nada (pasando el Jardín de los Ecos) y volvé con Ilse.',
      objectives: [{ type: 'kill', enemy: 'tejedora_vacio', count: 1, text: 'Derrotá a Nhalia, la Tejedora del Vacío' }],
      done: 'Ilse llora sin hacer ruido. Detrás de vos entra al faro un hombre flaco y confundido, con hilos violetas en la ropa: "¿Ilse? ¿Cuánto tiempo pasó?"', reward: { xp: 10000, coins: 8000, items: [['elixir_vida', 1]] } },
    { id: 'vd5_ommoth', giver: 'npc_cartografo_vacio', requires: 'vd4_tejedora', minLevel: 24, turnIn: true, hunt: true, title: 'Los ojos del mar',
      offer: 'Sin la tela de Nhalia, las islas se están soltando y caen al Mar de la Nada. Y abajo, Ommoth se las come una por una. Si no lo parás, en un mes no queda tierra para el mapa... ni para el faro. Está en el Fondo sin Fondo. Es para nivel 24.',
      text: 'Derrotá a Ommoth, el Leviatán de la Nada, en el Fondo sin Fondo (saliendo del Mar de la Nada) y volvé con Tadeo.',
      objectives: [{ type: 'kill', enemy: 'ommoth', count: 1, text: 'Derrotá a Ommoth, el Leviatán de la Nada' }],
      done: 'Tadeo dibuja algo en su mapa por primera vez sin borrarlo: "Las islas se quedaron quietas. Ahora sí puedo terminarlo." Pero en el centro del mapa deja un círculo vacío. "Eso no lo voy a dibujar. Eso, nadie."', reward: { xp: 12000, coins: 9500, items: [['elixir_vida', 1]] } },
    { id: 'vd6_silencio', giver: 'npc_farera_vacio', requires: 'vd5_ommoth', minLevel: 25, turnIn: true, hunt: true, title: 'El Primer Silencio',
      offer: 'La luz del faro tiembla. Algo en el centro se levantó: lo que había antes que todo. El Devorador era su hambre, Ommoth era su sed. Ahora viene él mismo. En la Cuna del Silencio, pasando el Corazón del Vacío. Si no volvés, voy a dejar la luz prendida igual. Es para nivel 25.',
      text: 'Derrotá al Primer Silencio en la Cuna del Silencio (pasando el Corazón del Vacío) y volvé al Faro de la Última Luz.',
      objectives: [{ type: 'kill', enemy: 'primer_silencio', count: 1, text: 'Derrotá al Primer Silencio' }],
      done: 'Cuando volvés, el faro brilla más que nunca. Ilse está dormida en la silla, por primera vez en cuarenta años. Afuera, en la nada, se empiezan a prender estrellas chiquitas, una por una.', reward: { xp: 16000, coins: 13000, items: [['elixir_vida', 2]] } },
  ];
  for (const q of quests) q._source = SRC;
  S.quests = (S.quests || []).concat(quests);
})(window.Aventurs);
