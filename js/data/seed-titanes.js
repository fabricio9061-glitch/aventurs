/* ============================================================
   Aventurs — v3.190: El Jardín de los Titanes
   Detrás del Santuario del Roble hay un cerco de piedras que nadie
   cruza: del otro lado está el jardín de los titanes, los gigantes
   que plantaron los primeros bosques del mundo y se quedaron
   dormidos cuidándolo. Para entrar hay que achicarse: la druida
   Sylveth tiene un polvo que te deja del tamaño de una bellota.
   Desde ahí, el pasto es un bosque, un escarabajo es un toro y una
   gota de rocío es un lago.
   Nivel 36 a 40. Se entra desde el Santuario del Roble.
   La base es la Aldea Dedal, de los menudos: gente chiquita que
   vive adentro de una tetera rota de los titanes.
   Tres jefes: Krisza, la Reina Roja (37), Morgrú, el Sapo Rey (39)
   y Bramor, el Titán que Despierta (40).
   El mundo trae su propio equipo (nivel 38 en la tienda, 37-40 de
   los jefes), medido sobre el equipo eterno del 25: armas +1,2 de
   daño promedio y armaduras +0,4 de defensa por nivel.
   Todo lo nuevo está acá; lo de antes no cambia, solo se le suma un camino.
   ============================================================ */

(function (A) {
  'use strict';
  const S = A.Seed = A.Seed || {};
  const B = A.Balance;
  const SRC = 'v390';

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
  // Lugares (arriba a la izquierda del mapa, pasando el Santuario del Roble)
  // ============================================================
  const regions = [
    { id: 'puerta_jardin', name: 'Cerco de los Titanes', type: 'combat', biome: 'meadow', tier: [36, 37], connections: ['santuario_roble', 'aldea_dedal', 'pastizal_alto'], distance: 2, pos: { x: 1500, y: 660 }, labelAt: 'b', icon: '',
      description: 'Un cerco de piedras paradas, cada una alta como una torre. Para el que está achicado, el pasto que crece entre ellas es una selva, y una hormiga que pasa es un caballo con pinzas.',
      unlockConditions: LOCK(36, 'Del tamaño de una bellota, cualquier bicho del jardín es más grande que vos. Antes del nivel 36, te comen de un bocado.'), encounter: FIGHT },
    { id: 'aldea_dedal', name: 'Aldea Dedal', type: 'safe', biome: 'village', tier: [36, 36], connections: ['puerta_jardin', 'pastizal_alto', 'huerta_titanes'], distance: 1, pos: { x: 1300, y: 520 }, labelAt: 't', icon: '',
      description: 'Un pueblo entero adentro de una tetera rota de los titanes. Las casas son dedales, las escaleras son cucharitas y en la plaza hay un botón de abrigo que hace de mesa para cuarenta.',
      unlockConditions: LOCK(36), encounter: FIGHT },
    { id: 'pastizal_alto', name: 'Pastizal Alto', type: 'combat', biome: 'meadow', tier: [36, 37], connections: ['puerta_jardin', 'aldea_dedal', 'hormiguero_rojo', 'estanque_rocio'], distance: 2, pos: { x: 1230, y: 770 }, labelAt: 'b', icon: '',
      description: 'Hojas de pasto altas como pinos, tréboles como paraguas y dientes de león que sueltan semillas grandes como ovejas. Abajo, entre los tallos, siempre se mueve algo.',
      unlockConditions: LOCK(36), encounter: FIGHT },
    { id: 'huerta_titanes', name: 'Huerta de los Titanes', type: 'combat', biome: 'grove', tier: [37, 38], connections: ['aldea_dedal', 'estanque_rocio', 'lecho_titanes'], distance: 2, pos: { x: 1070, y: 340 }, labelAt: 't', icon: '',
      description: 'Zapallos como casas, flores con tallos como árboles y una regadera oxidada tirada de costado, grande como un castillo. Los titanes la plantaron hace mil años y sigue dando.',
      unlockConditions: LOCK(37), encounter: FIGHT },
    { id: 'estanque_rocio', name: 'Estanque del Rocío', type: 'combat', biome: 'swamp', tier: [38, 39], connections: ['pastizal_alto', 'huerta_titanes', 'nenufar_sapo', 'lecho_titanes'], distance: 2, pos: { x: 880, y: 600 }, labelAt: 'b', icon: '',
      description: 'Un charco que dejó una huella de titán, lleno de rocío. Para vos es un lago, con nenúfares como islas y gotas como piedras de cristal en la orilla.',
      unlockConditions: LOCK(38), encounter: FIGHT },
    { id: 'lecho_titanes', name: 'Lecho de los Titanes', type: 'combat', biome: 'meadow', tier: [39, 40], connections: ['huerta_titanes', 'estanque_rocio', 'almohada_titan'], distance: 2, pos: { x: 700, y: 340 }, labelAt: 't', icon: '',
      description: 'Colinas verdes que suben y bajan despacio: no son colinas, son los titanes dormidos, tapados de musgo y de flores. Si apoyás la oreja en el suelo, se oye un corazón.',
      unlockConditions: LOCK(39), encounter: FIGHT },
    { id: 'hormiguero_rojo', name: 'Hormiguero Rojo', type: 'lair', boss: 'reina_roja', biome: 'cave', tier: [37, 37], connections: ['pastizal_alto'], distance: 1, pos: { x: 1020, y: 900 }, labelAt: 'b', icon: '',
      description: 'Una montaña de tierra roja con mil agujeros. Adentro, túneles que huelen a vinagre y salas llenas de huevos blancos. En la más honda vive la que manda.',
      unlockConditions: LOCK(37), encounter: NO_FIGHT, altar: null },
    { id: 'nenufar_sapo', name: 'Nenúfar del Sapo Rey', type: 'lair', boss: 'morgru', biome: 'swamp', tier: [39, 39], connections: ['estanque_rocio'], distance: 1, pos: { x: 660, y: 780 }, labelAt: 'b', icon: '',
      description: 'El nenúfar más grande del estanque, con una flor blanca abierta en el medio como un trono. Alrededor flotan sombreritos, botas chiquitas y otras cosas de los que se acercaron.',
      unlockConditions: LOCK(39), encounter: NO_FIGHT, altar: null },
    { id: 'almohada_titan', name: 'Almohada del Titán', type: 'lair', boss: 'bramor', biome: 'meadow', tier: [40, 40], connections: ['lecho_titanes'], distance: 1, pos: { x: 450, y: 210 }, labelAt: 't', icon: '',
      description: 'Un campo de flores blancas que es la almohada del más viejo de los titanes. Su cara es una montaña de piedra con barba de musgo. Desde hace días, los párpados se le mueven.',
      unlockConditions: LOCK(40), encounter: NO_FIGHT, altar: null },
  ];
  for (const r of regions) r._source = SRC;
  S.regions = (S.regions || []).concat(regions);
  // el Santuario del Roble ahora también lleva al cerco
  {
    const r = S.regions.find((x) => x.id === 'santuario_roble');
    if (r && !(r.connections || []).includes('puerta_jardin')) r.connections = (r.connections || []).concat('puerta_jardin');
  }

  // ============================================================
  // Criaturas del jardín (para uno achicado, todas son gigantes)
  // ============================================================
  const D = (o) => Object.assign({ icon: '', tameable: false, autoLoot: true, _source: SRC }, o);
  const BOSS_SPAWN = { min: 1, max: 1, weight: 1, groupable: false };
  const enemies = [
    // ---------------- el Cerco y el Pastizal ----------------
    D({ id: 'hormiga_roja', name: 'Hormiga roja', tier: 36, category: 'weak', family: ['insect'], tags: ['garden', 'swarm'], biome: ['meadow'], speed: 14, regions: ['puerta_jardin', 'pastizal_alto'], spawn: SPAWN(2, 3), ...stats(36, 'weak', { hp: 1.05 }), skills: ['mordida', 'acido', 'manada'],
      description: 'Para vos es grande como un caballo, roja y brillante, con pinzas que cortan una rama. Nunca anda sola: si ves una, hay veinte mirándote.',
      drops: [{ itemId: 'mat_pinza_hormiga', chance: 0.45, kind: 'own' }, { itemId: 'mat_polen_titan', chance: 0.2, kind: 'related' }] }),
    D({ id: 'saltamontes_gigante', name: 'Saltamontes del cerco', tier: 36, category: 'normal', family: ['insect'], tags: ['garden'], biome: ['meadow'], speed: 16, regions: ['puerta_jardin', 'pastizal_alto'], spawn: SPAWN(1, 2), ...stats(36, 'normal', { hp: 0.95, dmg: 1.05 }), skills: ['embestida', 'derribo', 'escurridizo'],
      description: 'Verde como el pasto y del tamaño de un carro. No lo ves hasta que salta, y cuando salta, ya te cayó encima.',
      drops: [{ itemId: 'mat_pata_saltamontes', chance: 0.45, kind: 'own' }, { itemId: 'mat_polen_titan', chance: 0.2, kind: 'related' }] }),
    D({ id: 'escarabajo_cornudo', name: 'Escarabajo cornudo', tier: 37, category: 'strong', family: ['insect'], tags: ['garden', 'armored'], biome: ['meadow'], speed: 10, regions: ['pastizal_alto'], spawn: SPAWN(1, 1), ...stats(37, 'strong', { armor: 1 }), skills: ['caparazon', 'embestida', 'cabezazo'],
      description: 'Negro y brillante como una armadura recién lustrada, con un cuerno curvo en la frente. Empuja piedras del doble de su tamaño, y a vos también.',
      drops: [{ itemId: 'mat_elitro_escarabajo', chance: 0.55, kind: 'own' }, { itemId: 'mat_gota_ambar', chance: 0.08, kind: 'related' }] }),

    // ---------------- la Huerta ----------------
    D({ id: 'oruga_espinas', name: 'Oruga de espinas', tier: 37, category: 'weak', family: ['insect'], tags: ['garden'], biome: ['grove'], speed: 8, regions: ['huerta_titanes'], spawn: SPAWN(2, 3), ...stats(37, 'weak'), skills: ['espinas', 'venenoso', 'gloton'],
      description: 'Gorda, amarilla y llena de pelitos que pican. Se come una hoja de zapallo en una tarde, y si no hay hojas, lo que haya.',
      drops: [{ itemId: 'mat_seda_oruga', chance: 0.45, kind: 'own' }, { itemId: 'mat_polen_titan', chance: 0.3, kind: 'related' }] }),
    D({ id: 'abeja_guardiana', name: 'Abeja guardiana', tier: 37, category: 'normal', family: ['insect', 'flying'], tags: ['garden', 'flying'], biome: ['grove'], speed: 15, regions: ['huerta_titanes'], spawn: SPAWN(1, 2), ...stats(37, 'normal', { hp: 0.9, dmg: 1.05 }), skills: ['vuelo', 'picadura', 'venenoso'],
      description: 'Rayada, peluda y grande como un perro. Cuida las flores de los titanes desde hace mil años, y no le gusta nada que la gente chiquita las toque.',
      drops: [{ itemId: 'mat_aguijon_abeja', chance: 0.45, kind: 'own' }, { itemId: 'mat_polen_titan', chance: 0.3, kind: 'related' }] }),
    D({ id: 'caracol_huerta', name: 'Caracol de huerta', tier: 38, category: 'normal', family: ['beast'], tags: ['garden', 'armored'], biome: ['grove'], speed: 7, regions: ['huerta_titanes'], spawn: SPAWN(1, 2), ...stats(38, 'normal', { hp: 1.1, dmg: 0.95 }), skills: ['caparazon', 'gelatinoso', 'acido'],
      description: 'La casa en la espalda es grande como la tuya. Es lento, pero deja una baba que te pega al suelo, y después llega.',
      drops: [{ itemId: 'mat_concha_caracol', chance: 0.45, kind: 'own' }, { itemId: 'mat_gota_ambar', chance: 0.06, kind: 'related' }] }),

    // ---------------- el Estanque ----------------
    D({ id: 'libelula_vidrio', name: 'Libélula de vidrio', tier: 38, category: 'normal', family: ['insect', 'flying'], tags: ['garden', 'flying'], biome: ['swamp'], speed: 18, regions: ['estanque_rocio'], spawn: SPAWN(1, 2), ...stats(38, 'normal', { hp: 0.85, dmg: 1.05 }), skills: ['vuelo', 'rafaga', 'picada'],
      description: 'Alas transparentes como ventanas y un cuerpo azul que brilla. Vuela tan rápido que el aire silba, y caza en el aire todo lo que se mueve.',
      drops: [{ itemId: 'mat_ala_libelula', chance: 0.45, kind: 'own' }, { itemId: 'mat_gota_ambar', chance: 0.06, kind: 'related' }] }),
    D({ id: 'rana_dardo', name: 'Rana dardo', tier: 38, category: 'normal', family: ['beast', 'aquatic'], tags: ['garden', 'aquatic', 'poison'], biome: ['swamp'], speed: 13, regions: ['estanque_rocio', 'nenufar_sapo'], spawn: SPAWN(1, 2), ...stats(38, 'normal', { hp: 1.05 }), skills: ['lengua', 'venenoso', 'escurridizo'],
      description: 'Chiquita para los titanes, grande como un ternero para vos. Tiene la piel naranja y azul, y el que la toca se queda dormido.',
      drops: [{ itemId: 'mat_piel_rana', chance: 0.45, kind: 'own' }, { itemId: 'mat_gota_ambar', chance: 0.06, kind: 'related' }] }),
    D({ id: 'chinche_agua', name: 'Chinche de agua', tier: 39, category: 'strong', family: ['insect', 'aquatic'], tags: ['garden', 'aquatic'], biome: ['swamp'], speed: 12, regions: ['estanque_rocio'], spawn: SPAWN(1, 1), ...stats(39, 'strong'), skills: ['emboscada', 'agarre', 'drenar'],
      description: 'Espera quieta abajo de una hoja hasta que algo se acerca al agua. Después te agarra con las patas de adelante y te chupa con el pico.',
      drops: [{ itemId: 'mat_pico_chinche', chance: 0.55, kind: 'own' }, { itemId: 'mat_gota_ambar', chance: 0.1, kind: 'related' }] }),

    // ---------------- el Lecho de los Titanes ----------------
    D({ id: 'sueno_titan', name: 'Sueño de titán', tier: 39, category: 'normal', family: ['spirit', 'fey'], tags: ['garden', 'ethereal'], biome: ['meadow'], speed: 12, regions: ['lecho_titanes'], spawn: SPAWN(1, 2), ...stats(39, 'normal', { hp: 0.9 }), skills: ['etereo', 'ilusion', 'polvo_sueno'],
      description: 'Los titanes sueñan tan fuerte que los sueños se les escapan y caminan solos: figuras de niebla verde con forma de ciervos, de pájaros o de gente grande.',
      drops: [{ itemId: 'mat_bruma_sueno', chance: 0.45, kind: 'own' }, { itemId: 'mat_gota_ambar', chance: 0.08, kind: 'related' }] }),
    D({ id: 'guardian_musgo', name: 'Guardián de musgo', tier: 40, category: 'strong', family: ['plant', 'giant'], tags: ['garden', 'big'], biome: ['meadow'], speed: 8, regions: ['lecho_titanes'], spawn: SPAWN(1, 1), ...stats(40, 'strong', { hp: 1.1, dmg: 0.95 }), skills: ['gigante', 'regeneracion', 'pisoton', 'piel_gruesa'],
      description: 'Un pedazo de musgo y piedra que se levantó de la espalda de un titán para cuidarle el sueño. Tiene flores en los hombros y se cura con la tierra.',
      drops: [{ itemId: 'mat_musgo_titan', chance: 0.55, kind: 'own' }, { itemId: 'mat_gota_ambar', chance: 0.12, kind: 'related' }] }),

    // ---------------- los tres jefes del jardín ----------------
    D({ id: 'reina_roja', name: 'Krisza, la Reina Roja', tier: 37, category: 'boss', family: ['insect', 'giant', 'legendary'], tags: ['garden', 'big'], biome: ['cave'], speed: 12, regions: ['hormiguero_rojo'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(37, 'boss', { hp: 1.15, dmg: 1.05 }), skills: ['mordida', 'acido', 'picadura', 'gigante', 'venenoso', 'invocar', 'enfurecer'], summons: { id: 'hormiga_roja', count: 2, hp: 0.5 },
      defeatText: '{E} se desploma sobre sus huevos. En los túneles, miles de hormigas se quedan quietas a la vez, sin saber a quién obedecer.',
      description: 'La madre de todas las hormigas rojas del jardín, larga como un barco, con alas rotas y la panza llena de huevos. Sus hijas se están comiendo las raíces de las flores de los titanes, y ella les dice dónde morder.',
      drops: [{ itemId: 'mat_corona_krisza', chance: 1, kind: 'own' }, { itemId: 'mat_gota_ambar', chance: 0.4, kind: 'related' }, { itemId: 'hacha_krisza', chance: 0.2, kind: 'unique' }, { itemId: 'coraza_krisza', chance: 0.2, kind: 'unique' }] }),
    D({ id: 'morgru', name: 'Morgrú, el Sapo Rey', tier: 39, category: 'boss', family: ['beast', 'aquatic', 'giant', 'legendary'], tags: ['garden', 'big', 'aquatic', 'poison'], biome: ['swamp'], speed: 11, regions: ['nenufar_sapo'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(39, 'boss', { hp: 1.05, dmg: 1 }), skills: ['lengua', 'tragar', 'venenoso', 'ola', 'gigante', 'invocar', 'enfurecer'], summons: { id: 'rana_dardo', count: 1, hp: 0.45 },
      defeatText: '{E} suelta un último croar que hace temblar el agua y se hunde despacio. Las ranitas del estanque, por primera vez, cantan sin miedo.',
      description: 'Un sapo verrugoso del tamaño de una colina, con una corona de flor de nenúfar. Se cree el dueño del agua del jardín, y al que quiere tomar le cobra: con la lengua.',
      drops: [{ itemId: 'mat_lengua_morgru', chance: 1, kind: 'own' }, { itemId: 'mat_gota_ambar', chance: 0.6, kind: 'related' }, { itemId: 'lanza_morgru', chance: 0.2, kind: 'unique' }, { itemId: 'piel_morgru', chance: 0.2, kind: 'unique' }] }),
    D({ id: 'bramor', name: 'Bramor, el Titán que Despierta', tier: 40, category: 'boss', family: ['giant', 'legendary'], tags: ['garden', 'big', 'ancient'], biome: ['meadow'], speed: 11, regions: ['almohada_titan'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(40, 'boss', { hp: 1.15, dmg: 1.05 }), skills: ['pisoton', 'rugido', 'barrido', 'gigante', 'invocar', 'enfurecer'], summons: { id: 'guardian_musgo', count: 1, hp: 0.3 },
      defeatText: '{E} se sienta despacio, con los ojos pesados, y bosteza. Un bostezo largo que vuela las semillas de todo el jardín. Después apoya la cabeza en las flores y vuelve a dormir.',
      description: 'El más viejo de los titanes jardineros, el que plantó el primer roble del mundo. Lleva mil años dormido y se está despertando de mal humor: soñó que la gente chiquita le pisaba las flores. Despierto, no distingue un pueblo de un hormiguero.',
      drops: [{ itemId: 'mat_semilla_bramor', chance: 1, kind: 'own' }, { itemId: 'mat_gota_ambar', chance: 0.8, kind: 'related' }, { itemId: 'martillo_bramor', chance: 0.2, kind: 'unique' }, { itemId: 'manto_bramor', chance: 0.2, kind: 'unique' }] }),
  ];
  for (const e of enemies) for (const d of e.drops || []) d.source = SRC;
  S.enemies = (S.enemies || []).concat(enemies);

  // ============================================================
  // Objetos
  // ============================================================
  const M = (id, name, t, rarity, description, tint, ownOf) => ({ id, name, type: 'item', subtype: 'material', rarity, value: val(t, rarity), weight: 0, stack: 99, description, tint, ownOf, _src: SRC });
  const items = [
    M('mat_pinza_hormiga', 'Pinza de hormiga roja', 36, 'uncommon', 'Roja, curva y filosa como una hoz. Los menudos las usan para cortar pasto.', { t: '#b03020', r: '#601810' }, 'hormiga_roja'),
    M('mat_pata_saltamontes', 'Pata de saltamontes', 36, 'uncommon', 'Larga, verde y con pinchitos. Si la doblás, salta sola.', { t: '#6a9a3a', r: '#3a5a20' }, 'saltamontes_gigante'),
    M('mat_elitro_escarabajo', 'Élitro de escarabajo', 37, 'rare', 'El ala dura de un escarabajo cornudo: negra, brillante y más dura que el acero.', { b: '#1a1a22', c: '#5a6a8a' }, 'escarabajo_cornudo'),
    M('mat_seda_oruga', 'Seda de oruga', 37, 'uncommon', 'Un ovillo de hilo amarillo, suave y fuerte. Una oruga del jardín hace un capullo grande como una carpa.', { b: '#e8d070', c: '#fff4c0' }, 'oruga_espinas'),
    M('mat_aguijon_abeja', 'Aguijón de abeja guardiana', 37, 'uncommon', 'Largo como una lanza para un menudo. Todavía gotea un poco de veneno.', { t: '#3a3020', r: '#e0b030' }, 'abeja_guardiana'),
    M('mat_concha_caracol', 'Concha de caracol', 38, 'rare', 'Un pedazo de la casa de un caracol de huerta, en espiral y con rayas marrones. Dura y liviana.', { b: '#b08850', c: '#e8d0a0' }, 'caracol_huerta'),
    M('mat_ala_libelula', 'Ala de libélula', 38, 'rare', 'Transparente como vidrio, con venitas azules. Si la soplás, zumba.', { b: '#c0e0f0', c: '#ffffff' }, 'libelula_vidrio'),
    M('mat_piel_rana', 'Piel de rana dardo', 38, 'uncommon', 'Naranja con manchas azules. Mejor tocarla con guantes.', { b: '#f08020', c: '#3080e0' }, 'rana_dardo'),
    M('mat_pico_chinche', 'Pico de chinche de agua', 39, 'rare', 'Un tubo duro y filoso, como una aguja de coser de titán.', { t: '#4a3a2a', r: '#2a2018' }, 'chinche_agua'),
    M('mat_bruma_sueno', 'Bruma de sueño', 39, 'rare', 'Un frasco con niebla verde que cambia de forma. A veces es un ciervo, a veces una casa.', { b: '#80c0a0', c: '#e0fff0' }, 'sueno_titan'),
    M('mat_musgo_titan', 'Musgo de titán', 40, 'rare', 'Un puñado de musgo verde oscuro que crece en tu mano mientras lo mirás.', { b: '#3a6a2a', c: '#90d060' }, 'guardian_musgo'),
    M('mat_polen_titan', 'Polen de titán', 36, 'uncommon', 'Granos de polen dorados, grandes como canicas. Los menudos hacen pan con ellos.', { b: '#e0b020', c: '#fff080' }),
    M('mat_gota_ambar', 'Gota de ámbar', 37, 'epic', 'Una gota de resina del primer roble que plantaron los titanes, dura y dorada. Adentro hay una semillita que todavía está viva.', { b: '#c07820', c: '#ffd070' }),
    M('mat_corona_krisza', 'Corona de Krisza', 37, 'legendary', 'Las antenas y la cabeza roja de la Reina, duras como el bronce. Todas las hormigas del jardín la siguen.', { t: '#c02818', c: '#ff7050', r: '#601008' }, 'reina_roja'),
    M('mat_lengua_morgru', 'Lengua de Morgrú', 39, 'legendary', 'Larga como un río y pegajosa todavía. Lo que toca, no lo suelta.', { b: '#c05060', c: '#ffa0a8' }, 'morgru'),
    M('mat_semilla_bramor', 'Semilla de Bramor', 40, 'legendary', 'Una semilla grande como tu cabeza, que Bramor llevaba en el bolsillo. Si la plantás, en mil años crece un roble como el primero.', { b: '#6a4a20', c: '#c0e070' }, 'bramor'),
  ];
  for (const it of items) { if (!it.tint) delete it.tint; if (!it.ownOf) delete it.ownOf; }
  items.push(
    { id: 'pan_polen', name: 'Pan de polen', type: 'item', subtype: 'food', icon: '', rarity: 'uncommon', value: 90, weight: 1, stack: 10, foodValue: 14, description: 'Una miga de pan de los menudos, dorada y dulce, hecha con polen de las flores de los titanes. Una sola te llena el día.', _src: SRC },
  );
  S.items = (S.items || []).concat(items);

  // --- armas y armaduras ---
  // Vara (v3.187.0): sobre el equipo eterno del 25, +1,2 de daño promedio y +0,4 de defensa por nivel.
  // Tienda (nivel 38, épico): eterno + 15,6 de daño / + 5 de defensa. Jefes (legendario): un poco más.
  // alto: true = equipo de tienda de nivel alto (las pruebas de tools/ lo usan como equipo comprado).
  const W = (o) => Object.assign({ type: 'weapon', icon: '', magic: false, _source: SRC }, o);
  const weapons = [
    // el herrero de la Aldea Dedal (nivel 38)
    W({ alto: true, id: 'espada_aguja', name: 'Espada aguja', damage: '11d8+1', weight: 3, tier: 38, rarity: 'epic', value: gp(38, 'epic'), description: 'Una aguja de coser de los titanes, afilada y con empuñadura. Para un menudo es la mejor espada del mundo.' }),
    W({ alto: true, id: 'hacha_pinza_roja', name: 'Hacha de pinza roja', damage: '9d10+5', weight: 6, tier: 38, rarity: 'epic', value: gp(38, 'epic'), description: 'El filo es la pinza de una hormiga roja. Corta tallos de pasto de un golpe, y otras cosas también.' }),
    W({ alto: true, id: 'martillo_dedal', name: 'Martillo dedal', damage: '11d8+4', weight: 8, tier: 38, rarity: 'epic', value: gp(38, 'epic'), description: 'Un dedal de titán clavado en un palo. Suena como una campana cuando pega.' }),
    W({ alto: true, id: 'lanza_aguijon', name: 'Lanza de aguijón', damage: '11d8+2', weight: 5, tier: 38, rarity: 'epic', value: gp(38, 'epic'), description: 'La punta es el aguijón de una abeja guardiana, con veneno todavía.', statusEffect: { type: 'poison', chance: 0.2, turns: 3, value: 8 } }),
    W({ alto: true, id: 'arco_saltamontes', name: 'Arco de pata de saltamontes', damage: '11d8', weight: 2, tier: 38, rarity: 'epic', value: gp(38, 'epic'), description: 'Dos patas de saltamontes y una cuerda de seda de oruga. Tira tan fuerte como salta el bicho.' }),
    W({ alto: true, id: 'daga_espina', name: 'Daga de espina de rosa', damage: '12d6+4', weight: 1, tier: 38, rarity: 'epic', value: gp(38, 'epic'), description: 'Una espina de los rosales de los titanes, larga como tu brazo. Las heridas que deja sangran.', statusEffect: { type: 'bleed', chance: 0.2, turns: 3, value: 8 } }),
    W({ alto: true, id: 'baston_brote', name: 'Bastón del brote', damage: '11d6+7', weight: 2, tier: 38, rarity: 'epic', magic: true, value: gp(38, 'epic'), description: 'Un brote de roble de los titanes que no para de crecer. Cuando lanzás un hechizo, le sale una hoja nueva.', tint: { c: '#b0f070', g: '#60c030' } }),
    // de los tres jefes del jardín
    W({ id: 'hacha_krisza', name: 'Hacha de la Reina Roja', damage: '10d10+2', weight: 6, tier: 37, rarity: 'legendary', value: gp(37, 'legendary'), bane: { families: ['insect'], bonus: 6, label: 'Matabichos' }, description: 'Hecha con la pinza más grande de Krisza. Las hormigas le tienen miedo, y los demás bichos también: contra los insectos pega más fuerte.' }),
    W({ id: 'lanza_morgru', name: 'Lengua del Sapo Rey', damage: '12d8+2', weight: 5, tier: 39, rarity: 'legendary', value: gp(39, 'legendary'), description: 'Una lanza con la punta pegajosa como la lengua de Morgrú. Lo que pincha se queda pegado... y dormido.', statusEffect: { type: 'poison', chance: 0.3, turns: 3, value: 10 }, tint: { c: '#ffa0a8', g: '#c05060' } }),
    W({ id: 'martillo_bramor', name: 'Puño de Bramor', damage: '13d8+1', weight: 8, tier: 40, rarity: 'legendary', value: gp(40, 'legendary'), description: 'Una piedra de la mano de Bramor, con musgo y florcitas. Pega como un titán que se despierta de mal humor: el que la recibe, cae al suelo.', statusEffect: { type: 'prone', chance: 0.25, turns: 1, value: 0 }, tint: { m: '#6a6a5a', c: '#90d060', g: '#c0f080' } }),
  ];
  S.weapons = (S.weapons || []).concat(weapons);
  const R = (o) => Object.assign({ type: 'armor', icon: '', magic: false, _source: SRC }, o);
  const armors = [
    R({ alto: true, id: 'placa_escarabajo', name: 'Armadura de élitro', defense: 19, dodge: 2, weight: 7, tier: 38, rarity: 'epic', value: gp(38, 'epic', 'armor'), description: 'Placas negras de ala de escarabajo, brillantes como recién lustradas. Más duras que el acero y más livianas.' }),
    R({ alto: true, id: 'cuero_rana', name: 'Cuero de concha y rana', defense: 17, dodge: 4, weight: 4, tier: 38, rarity: 'epic', value: gp(38, 'epic', 'armor'), description: 'Piel de rana curtida con pedazos de concha de caracol en el pecho. Los cazadores menudos no usan otra cosa.' }),
    R({ alto: true, id: 'manto_libelula', name: 'Manto de ala de libélula', defense: 15, dodge: 6, weight: 1, tier: 38, rarity: 'epic', magic: true, mana: 44, value: gp(38, 'epic', 'armor'), description: 'Tejido con alas de libélula y seda de oruga. Brilla azul cuando la magia pasa por él.' }),
    R({ id: 'coraza_krisza', name: 'Coraza de la Reina Roja', defense: 20, dodge: 1, weight: 8, tier: 37, rarity: 'legendary', value: gp(37, 'legendary', 'armor'), description: 'El caparazón rojo de Krisza, duro como el bronce. Huele un poco a vinagre, y las hormigas no se te acercan.' }),
    R({ id: 'piel_morgru', name: 'Piel de Morgrú', defense: 19, dodge: 4, weight: 4, tier: 39, rarity: 'legendary', value: gp(39, 'legendary', 'armor'), description: 'Verde, verrugosa y siempre fresca. Los venenos resbalan sobre ella como el agua.' }),
    R({ id: 'manto_bramor', name: 'Manto de musgo de Bramor', defense: 17, dodge: 6, weight: 2, tier: 40, rarity: 'legendary', magic: true, mana: 48, value: gp(40, 'legendary', 'armor'), description: 'Un pedazo del musgo que tapaba a Bramor mientras dormía. Le crecen florcitas, y la magia de la tierra corre por él.' }),
  ];
  S.armors = (S.armors || []).concat(armors);

  // ============================================================
  // Gente de la Aldea Dedal (los menudos)
  // ============================================================
  const npcs = [
    { id: 'npc_alcaldesa_dedal', name: 'Doña Pizca', role: 'sage', roleName: 'Alcaldesa de los menudos', region: 'aldea_dedal', look: 'sage', icon: '', sprite: '', services: {},
      dialog: ['Los menudos vivimos acá desde que una abuela se achicó para cuidar las flores de los titanes y le gustó tanto que se quedó. Ya somos trescientos.', 'Los titanes no son malos. Duermen. Y mientras duermen, el jardín crece. El problema es cuando se despiertan.', 'Hablá bajito cerca del Lecho, que los titanes tienen el sueño liviano.'],
      sells: ['pocion_curacion_suprema', 'pocion_curacion_divina', 'antidoto', 'venda_limpia', 'pocion_purificadora', 'pocion_mana_suprema', 'pocion_mana_divina', 'elixir_vida', 'linterna'] },
    { id: 'npc_herrero_dedal', name: 'Tornillo el herrero', role: 'blacksmith', roleName: 'Herrero de la tetera', region: 'aldea_dedal', look: 'blacksmith', icon: '', sprite: '', services: {},
      dialog: ['Forjo con lo que los titanes perdieron: agujas, botones, un clavo que me dura diez años. Y con lo que los bichos dejan.', 'Traeme pinzas, élitros, conchas. Un escarabajo del jardín es mejor que cualquier mina de hierro.', 'Una gota de ámbar del primer roble... con eso se podría forjar algo que no se rompa nunca.'],
      sells: ['gema_temple', 'espada_aguja', 'hacha_pinza_roja', 'martillo_dedal', 'lanza_aguijon', 'arco_saltamontes', 'daga_espina', 'placa_escarabajo', 'cuero_rana'] },
    { id: 'npc_panadera_dedal', name: 'Miga la panadera', role: 'tavernkeeper', roleName: 'Posadera del botón', region: 'aldea_dedal', look: 'merchant', icon: '', sprite: '', services: { restCost: 1000 },
      dialog: ['¿Una miga? Con una miga de pan de polen comés todo el día, y si sos de arriba, dos días.', 'Las camas son de pétalo de rosa. No te muevas mucho que se deshojan.', 'De noche, si escuchás un trueno, no es tormenta: es un titán que ronca.'],
      sells: ['pan_polen', 'carne_cruda', 'semillas', 'hierba_vida', 'pocion_curacion_mayor', 'antidoto', 'venda_limpia', 'pocion_purificadora', 'pocion_curacion_suprema', 'baston_brote', 'manto_libelula'], crafts: ['alchemy'] },
  ];
  for (const n of npcs) n._source = SRC;
  S.npcs = (S.npcs || []).concat(npcs);

  // ============================================================
  // Misiones (van aparte de la historia principal)
  // Recompensas con la vara de v3.185.0: común ≈ media pieza de su nivel + 8% de la XP del nivel;
  // jefe ≈ una pieza + 20%; llegar ≈ 20% de pieza + 5%. Sin pociones.
  // ============================================================
  const quests = [
    { id: 'jt1_achicarse', giver: 'npc_druida_santuario', requires: 'mq10a_devorador', minLevel: 36, title: 'Del tamaño de una bellota',
      offer: 'Detrás del santuario hay un cerco de piedras que nunca te dejé cruzar. Del otro lado está el jardín de los titanes, los que plantaron los primeros bosques. Desde hace un mes, las flores que salen de ahí vienen mordidas y la tierra tiembla de noche. Te voy a soplar este polvo: vas a quedar del tamaño de una bellota. Así se entra. Buscá a los menudos.',
      text: 'Sylveth te achica con su polvo para que cruces el Cerco de los Titanes (desde el Santuario del Roble) y encuentres a la gente chiquita que vive en el jardín.',
      objectives: [{ type: 'visit', region: 'aldea_dedal', text: 'Cruzá el cerco achicado y llegá a la Aldea Dedal' }],
      done: 'Entre el pasto gigante aparece una tetera rota con ventanitas iluminadas. Una señora del tamaño de tu mano (o sea, de tu tamaño) te apunta con una aguja: "¿Otro de arriba? Pasá, pasá, que afuera hay hormigas."', reward: { xp: 11000, coins: 52000 } },
    { id: 'jt2_hormigas', giver: 'npc_alcaldesa_dedal', requires: 'jt1_achicarse', minLevel: 36, turnIn: true, title: 'Mil patitas',
      offer: 'Las hormigas rojas se volvieron locas: muerden las raíces de las flores de los titanes y ya entraron dos veces a la aldea. Sacá de encima a unas cuantas, que necesito que los míos puedan salir a buscar polen.',
      text: 'Doña Pizca quiere que derrotes a cinco hormigas rojas en el Cerco o en el Pastizal Alto.',
      objectives: [{ type: 'kill', enemy: 'hormiga_roja', count: 5, text: 'Derrotá a cinco hormigas rojas' }],
      done: '"Cinco menos, quedan cinco mil. Las hormigas no hacen nada sin que la reina les diga. Y esta reina tiene hambre de flores de titán."', reward: { xp: 17500, coins: 130000, items: [['pan_polen', 3]] } },
    { id: 'jt3_ambar', giver: 'npc_herrero_dedal', requires: 'jt2_hormigas', minLevel: 37, turnIn: true, title: 'Gotas del primer roble',
      offer: 'Los bichos grandes del jardín tragan gotas de ámbar del primer roble, el que plantó Bramor. Si las tienen en la panza, es que el roble está largando resina, y el roble solo llora cuando su dueño se va a despertar. Traeme dos y te digo si es verdad.',
      text: 'Tornillo necesita dos gotas de ámbar. Las sueltan los escarabajos, los caracoles, las libélulas, las ranas, las chinches y los guardianes de musgo.',
      objectives: [{ type: 'collect', item: 'mat_gota_ambar', count: 2, text: 'Conseguí dos gotas de ámbar' }],
      done: 'Tornillo mira las gotas contra la luz: adentro, las semillitas se mueven. "Es verdad. Bramor se está despertando. Y la Reina Roja lo sabe: por eso apura a sus hijas a comer todo lo que puedan antes."', reward: { xp: 19000, coins: 156000 } },
    { id: 'jt4_reina', giver: 'npc_alcaldesa_dedal', requires: 'jt3_ambar', minLevel: 37, turnIn: true, hunt: true, title: 'La que manda en el hormiguero',
      offer: 'Krisza, la Reina Roja, vive en lo más hondo del Hormiguero Rojo, pasando el Pastizal Alto. Si ella cae, las hormigas vuelven a ser hormigas. Es para nivel 37.',
      text: 'Derrotá a Krisza, la Reina Roja, en el Hormiguero Rojo (saliendo del Pastizal Alto) y volvé con Doña Pizca.',
      objectives: [{ type: 'kill', enemy: 'reina_roja', count: 1, text: 'Derrotá a Krisza, la Reina Roja' }],
      done: 'Doña Pizca te da un abrazo que casi te rompe una costilla. "¡Las flores dejaron de temblar!" Después se pone seria: "Ahora el agua. Sin agua del estanque, el jardín no aguanta."', reward: { xp: 47500, coins: 311000 } },
    { id: 'jt5_chinches', giver: 'npc_panadera_dedal', requires: 'jt4_reina', minLevel: 38, turnIn: true, title: 'Agua para el pan',
      offer: 'Para hacer pan hace falta agua, y el agua está en el Estanque del Rocío. Pero en la orilla esperan las chinches de agua, quietas debajo de las hojas, y ya se llevaron a tres aguateros. Sacame dos de ahí.',
      text: 'Miga quiere que derrotes a dos chinches de agua en el Estanque del Rocío.',
      objectives: [{ type: 'kill', enemy: 'chinche_agua', count: 2, text: 'Derrotá a dos chinches de agua' }],
      done: '"¡Ahora sí hay pan para todos!" Miga baja la voz: "Pero los aguateros dicen que el que de verdad manda en el agua es otro. Uno que croa."', reward: { xp: 20500, coins: 187000, items: [['pan_polen', 3]] } },
    { id: 'jt6_sapo', giver: 'npc_alcaldesa_dedal', requires: 'jt5_chinches', minLevel: 39, turnIn: true, hunt: true, title: 'El dueño del agua',
      offer: 'Morgrú, el Sapo Rey, se sienta en el nenúfar más grande y se cree dueño de todo el estanque. Antes nos dejaba sacar un poco de agua a cambio de moscas. Ahora dice que el agua es suya, y al que se acerca se lo come. Para llegar al Lecho de los Titanes hay que pasar por su agua. Es para nivel 39.',
      text: 'Derrotá a Morgrú, el Sapo Rey, en el Nenúfar del Sapo Rey (saliendo del Estanque del Rocío) y volvé con Doña Pizca.',
      objectives: [{ type: 'kill', enemy: 'morgru', count: 1, text: 'Derrotá a Morgrú, el Sapo Rey' }],
      done: 'Esa tarde, los menudos van en fila al estanque con baldes que son dedales. Las ranitas cantan. Y a lo lejos, en el Lecho, una colina verde se da vuelta en sueños.', reward: { xp: 55000, coins: 448000 } },
    { id: 'jt7_suenos', giver: 'npc_herrero_dedal', requires: 'jt6_sapo', minLevel: 39, turnIn: true, title: 'Sueños que caminan',
      offer: 'Bramor sueña cada vez más fuerte, y los sueños se le escapan: andan por el Lecho de los Titanes con forma de ciervos de niebla. Si siguen saliendo, se va a despertar del todo. Deshacé tres y traeme la bruma: quiero ver qué está soñando.',
      text: 'Tornillo quiere que derrotes a tres sueños de titán en el Lecho de los Titanes.',
      objectives: [{ type: 'kill', enemy: 'sueno_titan', count: 3, text: 'Derrotá a tres sueños de titán' }],
      done: 'Tornillo abre el frasco y la bruma toma forma: gente chiquita pisando flores, muchas, muchas. "Sueña que lo pisamos. Se va a despertar enojado. Andá antes de que abra los ojos, y llevate esto: es lo mejor que forjé en mi vida."', reward: { xp: 22000, coins: 224000 } },
    { id: 'jt8_bramor', giver: 'npc_alcaldesa_dedal', requires: 'jt7_suenos', minLevel: 40, turnIn: true, hunt: true, title: 'El titán que despierta',
      offer: 'Bramor se está despertando. No es malo: es el jardinero más viejo del mundo, y soñó que le pisábamos las flores. Despierto y enojado, no distingue una aldea de un hormiguero. Hay que ganarle para que se canse y vuelva a dormir. Está en la Almohada del Titán, al final del Lecho. Es para nivel 40.',
      text: 'Derrotá a Bramor, el Titán que Despierta, en la Almohada del Titán (pasando el Lecho de los Titanes) y volvé a la Aldea Dedal.',
      objectives: [{ type: 'kill', enemy: 'bramor', count: 1, text: 'Derrotá a Bramor, el Titán que Despierta' }],
      done: 'Cuando volvés, la aldea entera está en la plaza del botón. El jardín se quedó quieto y de lejos se oye un ronquido tranquilo. Doña Pizca sonríe: "Se durmió. Y antes de dormirse, te miró a vos, ¿no? Ahora va a soñar con alguien chiquito que cuida sus flores."', reward: { xp: 55000, coins: 538000 } },
  ];
  for (const q of quests) q._source = SRC;
  S.quests = (S.quests || []).concat(quests);
})(window.Aventurs);
