/* ============================================================
   Aventurs — v3.193: el norte antiguo (el Ginnungagap y Asgard)
   Pedido de Anibal: mitología nórdica, con el tope de nivel en 50.

   Pasando El Fin del Mundo, donde se termina el reino, está lo
   que había antes del mundo: el Ginnungagap, el abismo de antes de que existiera el mundo,
   donde la escarcha de Niflheim y las brasas de Muspelheim se
   tocan. De ese vapor nacieron los primeros gigantes. Del abismo
   sube Yggdrasil, el fresno que sostiene los mundos, y arriba de
   todo, cruzando el puente Bifröst, está Asgard: la ciudad dorada
   de los dioses, que duermen desde hace mil años.

   Dos mundos, uno arriba del otro:
   - El Ginnungagap (41-45). Se entra desde el Mar de la Nada.
     Base: Hrafnvik, la aldea de los cuervos. Jefes: Hrimgar (42),
     Sinmara (44) y Níðhöggr (45). Equipo de tienda del 43.
   - Asgard (46-50). Se sube por el Bifröst desde las Raíces. v3.207.0: ocho jefes más
     (Ratatöskr y Heimdall 46, Freyr 47, Rey de los elfos y Reina de las Valquirias 48,
     Sindri y las Nornas 49, Odín 50), cada uno con trofeo y pieza legendaria propios.
     Base: Valhalla, el salón de los guerreros. Jefes: Fenrir (47),
     Jörmungandr (49) y Surtr (50). Equipo de tienda del 48.
   Vara del equipo (v3.187.0): sobre el eterno del 25, armas +1,2 de
   daño promedio y armaduras +0,4 de defensa por nivel.
   Todo lo nuevo está acá; lo de antes no cambia, solo se le suma un camino.
   ============================================================ */

(function (A) {
  'use strict';
  const S = A.Seed = A.Seed || {};
  const B = A.Balance;
  const SRC = 'v393';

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
  const LAIR = (o) => Object.assign({ type: 'lair', distance: 1, icon: '', encounter: NO_FIGHT, altar: null }, o);
  const ZONE = (o) => Object.assign({ type: 'combat', distance: 2, icon: '', encounter: FIGHT }, o);

  // ============================================================
  // Lugares (arriba a la derecha, pasando El Fin del Mundo: el mapa se agrandó para que entren)
  // ============================================================
  const regions = [
    // ---------------- el Ginnungagap (41-45) ----------------
    ZONE({ id: 'ginnungagap', name: 'Ginnungagap', biome: 'abyss', tier: [41, 42], connections: ['fin_mundo', 'hrafnvik', 'niflheim', 'muspelheim'], pos: { x: 4340, y: 880 }, labelAt: 'b',
      description: 'El abismo de antes de todo. De un lado cae escarcha azul, del otro suben chispas rojas, y donde se tocan sale un vapor que respira. Ahí, dicen, nació el primer gigante.',
      unlockConditions: LOCK(41, 'El Ginnungagap es más viejo que el mundo. Antes del nivel 41, el frío y el fuego te deshacen en vapor.') }),
    { id: 'hrafnvik', name: 'Hrafnvik', type: 'safe', biome: 'village', tier: [41, 41], connections: ['ginnungagap', 'niflheim', 'muspelheim', 'raices_yggdrasil'], distance: 1, pos: { x: 4520, y: 730 }, labelAt: 'r', icon: '',
      description: 'La aldea de los cuervos: casas largas de madera con techo de pasto, levantadas sobre una raíz de Yggdrasil ancha como un camino. Siempre hay un fuego prendido y un cuervo mirando.',
      unlockConditions: LOCK(41), encounter: FIGHT },
    ZONE({ id: 'niflheim', name: 'Nieblas de Niflheim', biome: 'mountain', tier: [42, 43], connections: ['ginnungagap', 'hrafnvik', 'glaciar_jotnar', 'raices_yggdrasil'], pos: { x: 4320, y: 580 }, labelAt: 'l',
      description: 'El mundo de la niebla y el hielo. Ríos congelados en plena caída, una niebla tan fría que corta y, entre la niebla, muertos que no se quedaron en su tumba.',
      unlockConditions: LOCK(42) }),
    ZONE({ id: 'muspelheim', name: 'Brasas de Muspelheim', biome: 'volcano', tier: [43, 44], connections: ['ginnungagap', 'hrafnvik', 'forja_muspel', 'raices_yggdrasil'], pos: { x: 4720, y: 920 }, labelAt: 'b',
      description: 'El mundo del fuego. Ríos de lava, cielo rojo y piedras que nunca se enfrían. Los hijos de Muspel afilan sus espadas para el día en que el fuego suba por el fresno.',
      unlockConditions: LOCK(43) }),
    ZONE({ id: 'raices_yggdrasil', name: 'Raíces de Yggdrasil', biome: 'forest', tier: [44, 45], connections: ['niflheim', 'muspelheim', 'hrafnvik', 'pozo_hvergelmir', 'bifrost'], pos: { x: 4640, y: 530 }, labelAt: 'r',
      description: 'Raíces más grandes que montañas, con túneles adentro y musgo que brilla. Arriba se pierde el tronco del fresno que sostiene los mundos. Abajo, algo las está mordiendo.',
      unlockConditions: LOCK(44) }),
    LAIR({ id: 'glaciar_jotnar', name: 'Glaciar de los Jötnar', boss: 'hrimgar', biome: 'mountain', tier: [42, 42], connections: ['niflheim'], pos: { x: 4270, y: 410 }, labelAt: 'l',
      description: 'Un glaciar azul con una sala tallada adentro, tan alta que tiene nubes. En el fondo hay un trono de hielo y, sentado, un gigante que no se movió en cien años.',
      unlockConditions: LOCK(42) }),
    LAIR({ id: 'forja_muspel', name: 'Forja de Muspel', boss: 'sinmara', biome: 'volcano', tier: [44, 44], connections: ['muspelheim'], pos: { x: 4840, y: 1080 }, labelAt: 'b',
      description: 'Una fragua del tamaño de un valle, con un yunque de piedra negra y un río de lava que hace de fuelle. Ahí se forjó la espada de fuego, y ahí la guarda quien la cuida.',
      unlockConditions: LOCK(44) }),
    LAIR({ id: 'pozo_hvergelmir', name: 'Pozo de Hvergelmir', boss: 'nidhogg', biome: 'cave', tier: [45, 45], connections: ['raices_yggdrasil'], pos: { x: 4860, y: 630 }, labelAt: 'r',
      description: 'El pozo hirviente debajo de la raíz más honda del fresno. De ahí salen todos los ríos del mundo, y ahí abajo, enroscado entre huesos, algo mastica la raíz sin parar.',
      unlockConditions: LOCK(45) }),

    // ---------------- Asgard (46-50) ----------------
    ZONE({ id: 'bifrost', name: 'Puente Bifröst', biome: 'sky', tier: [46, 47], connections: ['raices_yggdrasil', 'valhalla', 'asgard', 'torre_vigilante'], pos: { x: 5220, y: 920 }, labelAt: 'l',
      description: 'Un puente de luz de todos los colores que sube del fresno hasta el cielo. Antes lo cuidaba un guardián que oía crecer el pasto. Ahora el puente tiembla y nadie lo cuida.',
      unlockConditions: LOCK(46, 'El Bifröst quema los pies del que no es digno. Antes del nivel 46, no llegás ni a la mitad.') }),
    { id: 'valhalla', name: 'Valhalla', type: 'safe', biome: 'village', tier: [46, 46], connections: ['bifrost', 'asgard', 'puertas_valhalla', 'salon_caidos'], distance: 1, pos: { x: 5030, y: 800 }, labelAt: 'l', icon: '',
      description: 'El salón de los guerreros: un techo de escudos dorados, vigas de lanzas y quinientas cuarenta puertas. Las mesas siguen puestas para un banquete que nadie vino a comer.',
      unlockConditions: LOCK(46), encounter: FIGHT },
    ZONE({ id: 'asgard', name: 'Asgard', biome: 'ruins', tier: [47, 48], connections: ['bifrost', 'valhalla', 'isla_lyngvi', 'jarnvidr', 'campo_vigrid', 'trono_dioses'], pos: { x: 5280, y: 720 }, labelAt: 'b',
      description: 'La ciudad dorada de los dioses: salones con techos de escudos, murallas de oro y un silencio enorme. Los dioses duermen desde hace mil años, y sus guerreros muertos ya no saben por qué pelean.',
      unlockConditions: LOCK(47) }),
    ZONE({ id: 'jarnvidr', name: 'Bosque de Járnviðr', biome: 'darkwood', tier: [48, 49], connections: ['asgard', 'mar_midgard'], pos: { x: 5520, y: 830 }, labelAt: 'r',
      description: 'El bosque de hierro, al este de todo: árboles negros con hojas de metal que cortan, y una bruja vieja que cría lobos. De acá salieron los lobos más grandes del mundo.',
      unlockConditions: LOCK(48) }),
    ZONE({ id: 'mar_midgard', name: 'Orilla del Mar del Mundo', biome: 'coast', tier: [49, 50], connections: ['jarnvidr', 'abrazo_serpiente', 'campo_vigrid', 'nidavellir'], pos: { x: 5560, y: 590 }, labelAt: 'r',
      description: 'El mar que rodea todos los mundos. Las olas son negras, el horizonte se dobla hacia abajo y, muy lejos, algo enorme da vuelta despacio debajo del agua.',
      unlockConditions: LOCK(49) }),
    LAIR({ id: 'isla_lyngvi', name: 'Isla de Lyngvi', boss: 'fenrir', biome: 'mountain', tier: [47, 47], connections: ['asgard'], pos: { x: 5030, y: 600 }, labelAt: 'l',
      description: 'Una isla de piedra en un lago negro, con una roca clavada en el medio y una cadena fina como una cinta. La cinta está rota. Alrededor, huellas del tamaño de una casa.',
      unlockConditions: LOCK(47) }),
    LAIR({ id: 'abrazo_serpiente', name: 'Abrazo de la Serpiente', boss: 'jormungandr', biome: 'sea', tier: [49, 49], connections: ['mar_midgard'], pos: { x: 5660, y: 420 }, labelAt: 'b',
      description: 'El lugar donde la serpiente que rodea el mundo se muerde la cola. El agua hierve de veneno y las escamas sobresalen del mar como islas.',
      unlockConditions: LOCK(49) }),
    LAIR({ id: 'campo_vigrid', name: 'Campo de Vígrid', boss: 'surtr', biome: 'volcano', tier: [50, 50], connections: ['asgard', 'mar_midgard'], pos: { x: 5320, y: 480 }, labelAt: 't',
      description: 'La llanura delante de las murallas de Asgard, de cien leguas por lado. Las viejas canciones dicen que ahí se pelea la última batalla. Hoy el pasto está quemado y huele a hierro.',
      unlockConditions: LOCK(50) }),
    ZONE({ id: 'puertas_valhalla', name: 'Puertas de Valhalla', biome: 'ruins', tier: [46, 47], connections: ['valhalla', 'pozo_wyrd'], pos: { x: 4810, y: 745 }, labelAt: 'l',
      description: 'Los escudos del portón tiemblan al paso de los guerreros caídos. Adentro del salón podés descansar a salvo.',
      unlockConditions: LOCK(46) }),
    ZONE({ id: 'pozo_wyrd', name: 'Pozo de Wyrd', biome: 'forest', tier: [46, 48], connections: ['puertas_valhalla', 'vanaheim', 'yggdrasil', 'camara_destino'], pos: { x: 5136, y: 238 }, labelAt: 'l',
      description: 'Las nornas sacan agua para regar las raíces del fresno. En el reflejo, una sombra alza la espada antes que vos.',
      unlockConditions: LOCK(46) }),
    ZONE({ id: 'vanaheim', name: 'Vanaheim', biome: 'forest', tier: [47, 48], connections: ['pozo_wyrd', 'yggdrasil', 'santuario_vanir'], pos: { x: 5005, y: 0 }, labelAt: 'l',
      description: 'Entre los huertos de los vanir se oyen cascabeles. Algo sigue tu rastro por debajo de los helechos.',
      unlockConditions: LOCK(47) }),
    ZONE({ id: 'yggdrasil', name: 'Yggdrasil', biome: 'forest', tier: [46, 47], connections: ['vanaheim', 'pozo_wyrd', 'alfheim', 'nidavellir', 'copa_eterna'], pos: { x: 5430, y: 40 }, labelAt: 'b',
      description: 'Las ramas del fresno cruzan el cielo. Al pisar la corteza sentís el movimiento de los gusanos bajo tus botas.',
      unlockConditions: LOCK(46) }),
    ZONE({ id: 'alfheim', name: 'Alfheim', biome: 'sky', tier: [47, 48], connections: ['yggdrasil', 'nidavellir', 'palacio_luz'], pos: { x: 5716, y: 0 }, labelAt: 'r',
      description: 'Los puentes de cristal devuelven la luz de las torres élficas. Dos reflejos se mueven contra el sol.',
      unlockConditions: LOCK(47) }),
    ZONE({ id: 'nidavellir', name: 'Nidavellir', biome: 'cave', tier: [47, 49], connections: ['alfheim', 'yggdrasil', 'mar_midgard', 'gran_forja_enana'], pos: { x: 5733, y: 259 }, labelAt: 'r',
      description: 'Los martillos callan cuando entrás en la mina. Un golpe responde desde el otro lado de la roca.',
      unlockConditions: LOCK(47) }),
    LAIR({ id: 'copa_eterna', name: 'Copa del Árbol Eterno', boss: 'ratatoskr', biome: 'forest', tier: [46, 46], connections: ['yggdrasil'], pos: { x: 5430, y: -300 }, labelAt: 't',
      description: 'La rama más alta cruje. De un salto, una ardilla enorme te corta el paso.', unlockConditions: LOCK(46) }),
    LAIR({ id: 'santuario_vanir', name: 'Santuario de los Vanir', boss: 'freyr', biome: 'forest', tier: [47, 47], connections: ['vanaheim'], pos: { x: 4905, y: -235 }, labelAt: 'l',
      description: 'En el centro del huerto hay una espada suspendida en el aire. La punta gira hacia vos.', unlockConditions: LOCK(47) }),
    LAIR({ id: 'palacio_luz', name: 'Palacio de la Luz', boss: 'rey_alfheim', biome: 'sky', tier: [48, 48], connections: ['alfheim'], pos: { x: 5861, y: -220 }, labelAt: 'r',
      description: 'Cada cristal del salón te devuelve una imagen distinta del rey.', unlockConditions: LOCK(48) }),
    LAIR({ id: 'gran_forja_enana', name: 'Gran Forja Enana', boss: 'sindri', biome: 'cave', tier: [49, 49], connections: ['nidavellir'], pos: { x: 5968, y: 330 }, labelAt: 'r',
      description: 'Una lluvia de chispas cae del techo. El herrero deja el yunque y viene hacia vos.', unlockConditions: LOCK(49) }),
    LAIR({ id: 'camara_destino', name: 'Cámara del Destino', boss: 'tres_nornas', biome: 'forest', tier: [49, 49], connections: ['pozo_wyrd'], pos: { x: 4870, y: 250 }, labelAt: 'l',
      description: 'Un hilo de oro te rodea la muñeca. Al otro extremo, tres mujeres esperan tu próximo paso.', unlockConditions: LOCK(49) }),
    LAIR({ id: 'torre_vigilante', name: 'Torre del Vigilante', boss: 'heimdall', biome: 'sky', tier: [46, 46], connections: ['bifrost'], pos: { x: 5450, y: 1030 }, labelAt: 'r',
      description: 'El cuerno suena cuando todavía te faltan cien peldaños para llegar a la torre.', unlockConditions: LOCK(46) }),
    LAIR({ id: 'salon_caidos', name: 'Salón de los Caídos', boss: 'reina_valquirias', biome: 'ruins', tier: [48, 48], connections: ['valhalla'], pos: { x: 5030, y: 1010 }, labelAt: 'b',
      description: 'Una puerta al fondo del refugio da a una arena cubierta de plumas plateadas.', unlockConditions: LOCK(48) }),
    LAIR({ id: 'trono_dioses', name: 'Trono de los Dioses', boss: 'odin', biome: 'ruins', tier: [50, 50], connections: ['asgard'], pos: { x: 5180, y: 520 }, labelAt: 't',
      description: 'Dos cuervos regresan al trono. El dios de un solo ojo se levanta para recibirte.', unlockConditions: LOCK(50) }),
  ];
  for (const r of regions) r._source = SRC;
  S.regions = (S.regions || []).concat(regions);
  // v3.195.0 (Anibal: el Vacío no tiene nada que ver): se baja al Ginnungagap desde El Fin del Mundo
  {
    const r = S.regions.find((x) => x.id === 'fin_mundo');
    if (r && !(r.connections || []).includes('ginnungagap')) r.connections = (r.connections || []).concat('ginnungagap');
  }

  // ============================================================
  // Criaturas del norte antiguo
  // ============================================================
  const D = (o) => Object.assign({ icon: '', tameable: false, autoLoot: true, _source: SRC }, o);
  const BOSS_SPAWN = { min: 1, max: 1, weight: 1, groupable: false };
  const enemies = [
    // ---------------- el Ginnungagap ----------------
    D({ id: 'bruma_ginnunga', name: 'Bruma del Ginnungagap', tier: 41, category: 'weak', family: ['spirit', 'elemental'], tags: ['norse', 'ethereal', 'ice'], biome: ['abyss'], speed: 13, regions: ['ginnungagap', 'niflheim'], spawn: SPAWN(2, 3), ...stats(41, 'weak', { hp: 0.95 }), skills: ['etereo', 'cuerpo_hielo', 'drenar'],
      description: 'Vapor que se levanta donde la escarcha toca el fuego y se queda con ganas de ser algo. Tiene forma de gente a medio hacer, y te roba el calor del cuerpo.',
      drops: [{ itemId: 'mat_vapor_primordial', chance: 0.45, kind: 'own' }, { itemId: 'mat_escarcha_eterna', chance: 0.2, kind: 'related' }] }),
    D({ id: 'lobo_ocaso', name: 'Lobo del ocaso', tier: 41, category: 'normal', family: ['beast'], tags: ['norse', 'pack'], biome: ['abyss', 'volcano'], speed: 15, regions: ['ginnungagap', 'muspelheim'], spawn: SPAWN(1, 2), ...stats(41, 'normal', { dmg: 1.05 }), skills: ['mordida', 'manada', 'aullido'],
      description: 'Un lobo negro con los ojos color de atardecer, de la camada del que persigue al sol por el cielo. Corre en manadas y aúlla cuando se hace de noche.',
      drops: [{ itemId: 'mat_piel_ocaso', chance: 0.45, kind: 'own' }, { itemId: 'mat_escarcha_eterna', chance: 0.2, kind: 'related' }] }),
    D({ id: 'hijo_ymir', name: 'Hijo de Ymir', tier: 42, category: 'strong', family: ['giant'], tags: ['norse', 'big'], biome: ['abyss'], speed: 9, regions: ['ginnungagap'], spawn: SPAWN(1, 1), ...stats(42, 'strong', { hp: 1.1, dmg: 0.95 }), skills: ['gigante', 'pisoton', 'piel_gruesa'],
      description: 'Un gigante hecho de escarcha y de barro caliente, que salió del mismo vapor que el primero de todos. Es lento y torpe, pero cada paso hace temblar el borde del abismo.',
      drops: [{ itemId: 'mat_hueso_ymir', chance: 0.55, kind: 'own' }, { itemId: 'mat_runa_antigua', chance: 0.08, kind: 'related' }] }),
    // ---------------- Niflheim ----------------
    D({ id: 'draugr', name: 'Draugr', tier: 42, category: 'normal', family: ['undead'], tags: ['norse', 'undead', 'ice'], biome: ['mountain'], speed: 10, regions: ['niflheim'], spawn: SPAWN(1, 2), ...stats(42, 'normal', { hp: 1.05 }), skills: ['no_muerto', 'zarpazo', 'maldicion'],
      description: 'Un guerrero muerto que no se quedó en su tumba, azul de frío, con la cota oxidada y los ojos como brasas apagadas. Cuida tesoros que ya no recuerda.',
      drops: [{ itemId: 'mat_anillo_draugr', chance: 0.45, kind: 'own' }, { itemId: 'mat_escarcha_eterna', chance: 0.25, kind: 'related' }] }),
    D({ id: 'espectro_hel', name: 'Espectro de Hel', tier: 42, category: 'weak', family: ['spirit', 'undead'], tags: ['norse', 'ethereal'], biome: ['mountain'], speed: 12, regions: ['niflheim'], spawn: SPAWN(2, 3), ...stats(42, 'weak'), skills: ['etereo', 'chillido', 'miedo'],
      description: 'Las almas que se escapan del reino de Hel andan perdidas por la niebla. Son medio cara viva y medio calavera, y gritan tu nombre aunque nunca te lo dijiste.',
      drops: [{ itemId: 'mat_velo_hel', chance: 0.45, kind: 'own' }, { itemId: 'mat_escarcha_eterna', chance: 0.25, kind: 'related' }] }),
    D({ id: 'jotun_escarcha', name: 'Jötun de escarcha', tier: 43, category: 'strong', family: ['giant'], tags: ['norse', 'big', 'ice'], biome: ['mountain'], speed: 9, regions: ['niflheim'], spawn: SPAWN(1, 1), ...stats(43, 'strong'), skills: ['gigante', 'aliento_hielo', 'cuerpo_hielo', 'pisoton'],
      description: 'Un gigante de piel azul y barba de carámbanos, alto como tres casas. Respira y se congela el aire. Los jötnar odian a los dioses desde antes de que hubiera gente.',
      drops: [{ itemId: 'mat_barba_jotun', chance: 0.55, kind: 'own' }, { itemId: 'mat_runa_antigua', chance: 0.1, kind: 'related' }] }),
    // ---------------- Muspelheim ----------------
    D({ id: 'lagarto_brasa', name: 'Lagarto de brasa', tier: 43, category: 'weak', family: ['beast', 'elemental'], tags: ['norse', 'fire'], biome: ['volcano'], speed: 12, regions: ['muspelheim'], spawn: SPAWN(2, 3), ...stats(43, 'weak', { dmg: 1.05 }), skills: ['cuerpo_fuego', 'mordida', 'ignifugo'],
      description: 'Un lagarto de piedra negra con grietas de fuego en el lomo. Nada en la lava como un pato en un lago y escupe chispas cuando se enoja.',
      drops: [{ itemId: 'mat_escama_brasa', chance: 0.45, kind: 'own' }, { itemId: 'mat_escarcha_eterna', chance: 0.15, kind: 'related' }] }),
    D({ id: 'hijo_muspel', name: 'Hijo de Muspel', tier: 43, category: 'normal', family: ['giant', 'elemental'], tags: ['norse', 'fire'], biome: ['volcano'], speed: 11, regions: ['muspelheim', 'forja_muspel'], spawn: SPAWN(1, 2), ...stats(43, 'normal', { dmg: 1.05, hp: 0.95 }), skills: ['cuerpo_fuego', 'aliento_fuego', 'barrido'],
      description: 'Un guerrero de fuego del tamaño de un oso parado, con armadura de roca y espada al rojo. Sirven a Surtr, y esperan su orden para subir.',
      drops: [{ itemId: 'mat_ascua_muspel', chance: 0.45, kind: 'own' }, { itemId: 'mat_runa_antigua', chance: 0.06, kind: 'related' }] }),
    D({ id: 'jotun_fuego', name: 'Jötun de fuego', tier: 44, category: 'strong', family: ['giant', 'elemental'], tags: ['norse', 'big', 'fire'], biome: ['volcano'], speed: 9, regions: ['muspelheim'], spawn: SPAWN(1, 1), ...stats(44, 'strong', { dmg: 1.05 }), skills: ['gigante', 'cuerpo_fuego', 'fuego_infernal', 'pisoton'],
      description: 'Un gigante de lava enfriada a medias: negro por fuera y naranja por las grietas. Por donde pisa queda la huella ardiendo un día entero.',
      drops: [{ itemId: 'mat_corazon_lava', chance: 0.55, kind: 'own' }, { itemId: 'mat_runa_antigua', chance: 0.1, kind: 'related' }] }),
    // ---------------- las Raíces de Yggdrasil ----------------
    D({ id: 'ardilla_yggdrasil', name: 'Ardilla de Yggdrasil', tier: 44, category: 'weak', family: ['beast'], tags: ['norse'], biome: ['forest'], speed: 17, regions: ['raices_yggdrasil', 'yggdrasil'], spawn: SPAWN(2, 3), ...stats(44, 'weak', { hp: 0.9, dmg: 1.05 }), skills: ['escurridizo', 'mordida', 'chillido'],
      description: 'Grande como un perro y roja como el fuego. Corre de la raíz a la copa del fresno llevando chismes y peleas entre el dragón de abajo y el águila de arriba. Con vos también se pelea.',
      drops: [{ itemId: 'mat_cola_ardilla', chance: 0.45, kind: 'own' }, { itemId: 'mat_runa_antigua', chance: 0.05, kind: 'related' }] }),
    D({ id: 'svartalf', name: 'Svartálf', tier: 44, category: 'normal', family: ['humanoid'], tags: ['norse'], biome: ['forest', 'cave'], speed: 13, regions: ['raices_yggdrasil', 'nidavellir'], spawn: SPAWN(1, 2), ...stats(44, 'normal', { dmg: 1.05 }), skills: ['hoja_envenenada', 'emboscada', 'oscuridad'],
      description: 'Los elfos oscuros que viven en los túneles de las raíces. Forjan mejor que nadie, ven en la oscuridad y no les gusta que la gente de arriba baje a mirar.',
      drops: [{ itemId: 'mat_hierro_negro', chance: 0.45, kind: 'own' }, { itemId: 'mat_runa_antigua', chance: 0.08, kind: 'related' }] }),
    D({ id: 'gusano_raiz', name: 'Gusano de Níðhöggr', tier: 45, category: 'normal', family: ['dragon', 'beast'], tags: ['norse', 'poison'], biome: ['forest', 'cave'], speed: 10, regions: ['raices_yggdrasil', 'pozo_hvergelmir', 'yggdrasil', 'nidavellir'], spawn: SPAWN(1, 2), ...stats(45, 'normal', { hp: 1.1, dmg: 0.95 }), skills: ['mordida', 'venenoso', 'roer'],
      description: 'Las crías del dragón de abajo: gusanos con escamas, sin patas y con una boca llena de dientes. Hacen túneles en las raíces del fresno y lo envenenan por dentro.',
      drops: [{ itemId: 'mat_diente_gusano', chance: 0.45, kind: 'own' }, { itemId: 'mat_runa_antigua', chance: 0.1, kind: 'related' }] }),

    // ---------------- Bifröst y Asgard ----------------
    D({ id: 'cuervo_runico', name: 'Cuervo rúnico', tier: 46, category: 'weak', family: ['beast', 'flying'], tags: ['norse', 'flying'], biome: ['sky', 'ruins'], speed: 16, regions: ['bifrost', 'asgard', 'puertas_valhalla', 'pozo_wyrd', 'yggdrasil', 'alfheim'], spawn: SPAWN(2, 3), ...stats(46, 'weak'), skills: ['vuelo', 'picotazo', 'vista_aguda'],
      description: 'De la familia de los dos cuervos que le contaban todo al dios tuerto. Este tiene runas brillando en las plumas y ya no sabe a quién contarle lo que ve.',
      drops: [{ itemId: 'mat_pluma_runica', chance: 0.45, kind: 'own' }, { itemId: 'mat_hilo_dorado', chance: 0.2, kind: 'related' }] }),
    D({ id: 'einherjar', name: 'Einherjar sin descanso', tier: 46, category: 'normal', family: ['undead', 'humanoid'], tags: ['norse'], biome: ['sky', 'ruins'], speed: 12, regions: ['bifrost', 'asgard', 'puertas_valhalla'], spawn: SPAWN(1, 2), ...stats(46, 'normal', { hp: 1.05 }), skills: ['valiente', 'barrido', 'aguante'],
      description: 'Los guerreros muertos que los dioses juntaron para la última batalla. Pelean todo el día y a la noche se levantan curados, pero sin dioses despiertos ya no saben contra quién pelean, y pelean contra todos.',
      drops: [{ itemId: 'mat_escudo_einherjar', chance: 0.45, kind: 'own' }, { itemId: 'mat_hilo_dorado', chance: 0.25, kind: 'related' }] }),
    D({ id: 'gato_carroza', name: 'Gato de la carroza', tier: 47, category: 'normal', family: ['beast'], tags: ['norse'], biome: ['ruins'], speed: 16, regions: ['asgard', 'vanaheim', 'alfheim'], spawn: SPAWN(1, 2), ...stats(47, 'normal', { hp: 0.95, dmg: 1.05 }), skills: ['zarpazo', 'escurridizo', 'emboscada'],
      description: 'Un gato gris grande como un caballo, de los que tiraban la carroza de la diosa del amor y de la guerra. Sin nadie que lo mande, caza por las calles doradas.',
      drops: [{ itemId: 'mat_bigote_gato', chance: 0.45, kind: 'own' }, { itemId: 'mat_hilo_dorado', chance: 0.25, kind: 'related' }] }),
    D({ id: 'valquiria_caida', name: 'Valquiria caída', tier: 48, category: 'strong', family: ['humanoid', 'flying'], tags: ['norse', 'flying'], biome: ['ruins'], speed: 15, regions: ['asgard', 'pozo_wyrd', 'alfheim'], spawn: SPAWN(1, 1), ...stats(48, 'strong', { dmg: 1.05 }), skills: ['vuelo', 'embestida', 'escudo_fe', 'juicio'],
      description: 'Una guerrera alada con armadura de plata ennegrecida. Antes elegía a los valientes que morían en batalla para llevarlos a Asgard. Ahora elige a cualquiera.',
      drops: [{ itemId: 'mat_pluma_valquiria', chance: 0.55, kind: 'own' }, { itemId: 'mat_manzana_idun', chance: 0.1, kind: 'related' }] }),
    // ---------------- Járnviðr ----------------
    D({ id: 'lobo_hierro', name: 'Lobo de hierro', tier: 48, category: 'normal', family: ['beast'], tags: ['norse', 'pack', 'armored'], biome: ['darkwood'], speed: 14, regions: ['jarnvidr', 'isla_lyngvi', 'vanaheim'], spawn: SPAWN(1, 2), ...stats(48, 'normal', { hp: 1.05 }), skills: ['mordida', 'manada', 'piel_gruesa'],
      description: 'Los lobos que cría la bruja del bosque de hierro tienen el pelo duro como alambre y los dientes de metal. Son nietos del lobo más grande del mundo, y se le parecen.',
      drops: [{ itemId: 'mat_pelo_hierro', chance: 0.45, kind: 'own' }, { itemId: 'mat_hilo_dorado', chance: 0.2, kind: 'related' }] }),
    D({ id: 'bruja_hierro', name: 'Bruja del bosque de hierro', tier: 49, category: 'normal', family: ['giant', 'humanoid'], tags: ['norse'], biome: ['darkwood'], speed: 11, regions: ['jarnvidr'], spawn: SPAWN(1, 1), ...stats(49, 'normal', { hp: 0.95, dmg: 1.05 }), skills: ['maldicion', 'hechizo', 'llamar_manada'],
      description: 'Una giganta vieja de pelo gris y uñas negras, que canta para que nazcan lobos. Donde ella camina, las hojas de hierro tintinean como campanitas.',
      drops: [{ itemId: 'mat_hoja_hierro', chance: 0.45, kind: 'own' }, { itemId: 'mat_manzana_idun', chance: 0.08, kind: 'related' }] }),
    D({ id: 'troll_piedra', name: 'Troll de las montañas', tier: 49, category: 'strong', family: ['giant'], tags: ['norse', 'big'], biome: ['darkwood'], speed: 8, regions: ['jarnvidr', 'nidavellir'], spawn: SPAWN(1, 1), ...stats(49, 'strong', { hp: 1.1, dmg: 0.95 }), skills: ['gigante', 'regeneracion', 'pisoton', 'piel_gruesa'],
      description: 'Una montaña con nariz. De día se queda quieto como una roca para que el sol no lo convierta en piedra de verdad; de noche, baja al bosque con hambre.',
      drops: [{ itemId: 'mat_piedra_troll', chance: 0.55, kind: 'own' }, { itemId: 'mat_manzana_idun', chance: 0.12, kind: 'related' }] }),
    // ---------------- el Mar del Mundo ----------------
    D({ id: 'cria_serpiente', name: 'Cría de la serpiente del mundo', tier: 50, category: 'normal', family: ['dragon', 'aquatic'], tags: ['norse', 'aquatic', 'poison'], biome: ['coast', 'sea'], speed: 13, regions: ['mar_midgard', 'abrazo_serpiente'], spawn: SPAWN(1, 2), ...stats(50, 'normal'), skills: ['colmillos_veneno', 'sumergirse', 'constriccion'],
      description: 'Una serpiente de mar verde y gris, larga como un barco. Es chiquita para su madre, que rodea el mundo entero, y ya tiene su veneno.',
      drops: [{ itemId: 'mat_escama_serpiente', chance: 0.45, kind: 'own' }, { itemId: 'mat_manzana_idun', chance: 0.1, kind: 'related' }] }),
    D({ id: 'jotun_marea', name: 'Jötun de la marea', tier: 50, category: 'strong', family: ['giant', 'aquatic'], tags: ['norse', 'big', 'aquatic'], biome: ['coast'], speed: 9, regions: ['mar_midgard'], spawn: SPAWN(1, 1), ...stats(50, 'strong'), skills: ['gigante', 'ola', 'barrido', 'piel_gruesa'],
      description: 'Un gigante con barba de algas y conchas en los hombros, que camina por el fondo del mar del mundo con el agua por la cintura. Cuando se enoja, levanta olas como paredes.',
      drops: [{ itemId: 'mat_concha_marea', chance: 0.55, kind: 'own' }, { itemId: 'mat_manzana_idun', chance: 0.15, kind: 'related' }] }),

    // ---------------- los tres jefes del Ginnungagap ----------------
    D({ id: 'hrimgar', name: 'Hrimgar, el Jötun del Hielo Eterno', tier: 42, category: 'boss', family: ['giant', 'legendary'], tags: ['norse', 'big', 'ice'], biome: ['mountain'], speed: 10, regions: ['glaciar_jotnar'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(42, 'boss', { hp: 0.95, dmg: 0.95 }), skills: ['gigante', 'aliento_hielo', 'ventisca', 'pisoton', 'cuerpo_hielo', 'invocar', 'enfurecer'], summons: { id: 'bruma_ginnunga', count: 1, hp: 0.4 },
      defeatText: '{E} cae de rodillas y el trono de hielo se parte en dos. Por primera vez en cien años, en el glaciar gotea agua.',
      description: 'El rey de los gigantes de escarcha, con una corona de carámbanos y un hacha que es un pedazo de glaciar. Juntó a los jötnar para trepar el fresno mientras los dioses duermen y congelar Asgard para siempre.',
      drops: [{ itemId: 'mat_corona_hrimgar', chance: 1, kind: 'own' }, { itemId: 'mat_runa_antigua', chance: 0.4, kind: 'related' }, { itemId: 'hacha_hrimgar', chance: 0.2, kind: 'unique' }, { itemId: 'coraza_hrimgar', chance: 0.2, kind: 'unique' }] }),
    D({ id: 'sinmara', name: 'Sinmara, la Guardiana de la Espada', tier: 44, category: 'boss', family: ['giant', 'elemental', 'legendary'], tags: ['norse', 'big', 'fire'], biome: ['volcano'], speed: 12, regions: ['forja_muspel'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(44, 'boss', { hp: 0.72, dmg: 0.82 }), skills: ['cuerpo_fuego', 'aliento_fuego', 'fuego_infernal', 'barrido', 'gigante', 'invocar', 'enfurecer'], summons: { id: 'hijo_muspel', count: 1, hp: 0.45 },
      defeatText: '{E} suelta el martillo y el yunque se enfría de golpe. Los hijos de Muspel se miran entre ellos: sin la forja prendida, no hay espadas nuevas.',
      description: 'La giganta de fuego que cuida la forja de Muspel y la espada que ahí se templó. Tiene el pelo de llamas y un martillo de piedra negra, y le está haciendo armas a todo el ejército del fuego.',
      drops: [{ itemId: 'mat_martillo_sinmara', chance: 1, kind: 'own' }, { itemId: 'mat_runa_antigua', chance: 0.5, kind: 'related' }, { itemId: 'martillo_sinmara', chance: 0.2, kind: 'unique' }, { itemId: 'peto_sinmara', chance: 0.2, kind: 'unique' }] }),
    D({ id: 'nidhogg', name: 'Níðhöggr, el que Roe las Raíces', tier: 45, category: 'boss', family: ['dragon', 'legendary'], tags: ['norse', 'big', 'poison'], biome: ['cave'], speed: 11, regions: ['pozo_hvergelmir'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(45, 'boss', { hp: 1.1, dmg: 1 }), skills: ['mordida', 'roer', 'venenoso', 'gigante', 'barrido', 'invocar', 'enfurecer'], summons: { id: 'gusano_raiz', count: 1, hp: 0.4 },
      defeatText: '{E} suelta la raíz y se hunde en el pozo hirviente, despacio, enroscándose. Arriba, el fresno entero cruje como si suspirara.',
      description: 'Un dragón negro sin alas, largo como un río, que vive enroscado en el pozo de abajo de todo y roe la raíz de Yggdrasil desde el principio del mundo. Ahora muerde más rápido: si la raíz se corta, el fresno cae, y con él todos los mundos.',
      drops: [{ itemId: 'mat_colmillo_nidhogg', chance: 1, kind: 'own' }, { itemId: 'mat_runa_antigua', chance: 0.6, kind: 'related' }, { itemId: 'lanza_nidhogg', chance: 0.2, kind: 'unique' }, { itemId: 'escamas_nidhogg', chance: 0.2, kind: 'unique' }] }),
    // ---------------- los tres jefes de Asgard ----------------
    D({ id: 'fenrir', name: 'Fenrir, el Lobo Desatado', tier: 47, category: 'boss', family: ['beast', 'giant', 'legendary'], tags: ['norse', 'big'], biome: ['mountain'], speed: 15, regions: ['isla_lyngvi'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(47, 'boss', { hp: 1, dmg: 1.05 }), skills: ['mordida', 'zarpazo', 'aullido', 'gigante', 'manada', 'invocar', 'enfurecer'], summons: { id: 'lobo_hierro', count: 1, hp: 0.45 },
      defeatText: '{E} se echa sobre la piedra, jadeando, y apoya la cabeza en las patas. Te mira. Por primera vez en mil años, nadie le tiene miedo, y eso lo calma.',
      description: 'El lobo más grande del mundo, tan grande que cuando abre la boca la mandíbula de abajo toca el suelo y la de arriba el cielo. Los dioses lo ataron con una cinta mágica, pero dormidos no la cuidan, y la cinta se rompió.',
      drops: [{ itemId: 'mat_cinta_gleipnir', chance: 1, kind: 'own' }, { itemId: 'mat_hilo_dorado', chance: 0.6, kind: 'related' }, { itemId: 'garras_fenrir', chance: 0.2, kind: 'unique' }, { itemId: 'piel_fenrir', chance: 0.2, kind: 'unique' }] }),
    D({ id: 'jormungandr', name: 'Jörmungandr, la Serpiente del Mundo', tier: 49, category: 'boss', family: ['dragon', 'aquatic', 'giant', 'legendary'], tags: ['norse', 'big', 'aquatic', 'poison'], biome: ['sea'], speed: 11, regions: ['abrazo_serpiente'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(49, 'boss', { hp: 0.65, dmg: 0.8 }), skills: ['colmillos_veneno', 'constriccion', 'ola', 'venenoso', 'gigante', 'invocar', 'enfurecer'], summons: { id: 'cria_serpiente', count: 1, hp: 0.4 },
      defeatText: '{E} vuelve a morderse la cola y se hunde. El mar se calma de una punta a la otra del mundo, y los barcos de todos los puertos se mecen un poco, sin saber por qué.',
      description: 'Una serpiente tan larga que da la vuelta a todos los mundos por el fondo del mar y se muerde la cola. Si la suelta, el mar se sale de su lugar. La está soltando.',
      drops: [{ itemId: 'mat_veneno_serpiente', chance: 1, kind: 'own' }, { itemId: 'mat_manzana_idun', chance: 0.6, kind: 'related' }, { itemId: 'tridente_jormungandr', chance: 0.2, kind: 'unique' }, { itemId: 'escamas_jormungandr', chance: 0.2, kind: 'unique' }] }),
    D({ id: 'surtr', name: 'Surtr, la Espada de Fuego', tier: 50, category: 'boss', family: ['giant', 'elemental', 'legendary'], tags: ['norse', 'big', 'fire', 'ancient'], biome: ['volcano'], speed: 11, regions: ['campo_vigrid'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(50, 'boss', { hp: 0.7, dmg: 0.8 }), skills: ['gigante', 'aliento_fuego', 'fuego_infernal', 'barrido', 'cuerpo_fuego', 'invocar', 'enfurecer'], summons: { id: 'jotun_fuego', count: 1, hp: 0.3 },
      defeatText: '{E} clava la espada en el suelo y el fuego se le apaga de a poco, como una fragua a la noche. En Asgard, después de mil años, una campana suena sola.',
      description: 'El señor de Muspelheim, un gigante de fuego con una espada que brilla más que el sol. Las canciones dicen que el día que cruce el puente va a prender fuego todos los mundos. Ya cruzó.',
      drops: [{ itemId: 'mat_llama_surtr', chance: 1, kind: 'own' }, { itemId: 'mat_manzana_idun', chance: 0.8, kind: 'related' }, { itemId: 'espada_surtr', chance: 0.2, kind: 'unique' }, { itemId: 'manto_surtr', chance: 0.2, kind: 'unique' }] }),
    D({ id: 'ratatoskr', name: 'Ratatöskr', tier: 46, category: 'boss', family: ['beast', 'legendary'], tags: ['norse'], biome: ['forest'], speed: 17, regions: ['copa_eterna'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(46, 'boss', { hp: 1.0, dmg: 1.0 }), skills: ['escurridizo', 'mordida', 'chillido', 'emboscada', 'roer', 'enfurecer'],
      defeatText: '{E} suelta una última queja y se pierde entre las hojas.', description: 'Corre entre la copa y las raíces llevando insultos de un extremo al otro.',
      drops: [{ itemId: 'mat_diente_ratatoskr', chance: 1, kind: 'own' }, { itemId: 'mat_hilo_dorado', chance: 0.6, kind: 'related' }, { itemId: 'daga_ratatoskr', chance: 0.25, kind: 'unique' }] }),
    D({ id: 'freyr', name: 'Freyr', tier: 47, category: 'boss', family: ['humanoid', 'legendary'], tags: ['norse'], biome: ['forest'], speed: 13, regions: ['santuario_vanir'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(47, 'boss', { hp: 0.8, dmg: 0.85 }), skills: ['valiente', 'regeneracion', 'barrido', 'escudo_fe', 'enfurecer'],
      defeatText: '{E} recoge su espada. Donde cayó la hoja ya brota el trigo.', description: 'El señor de la cosecha pelea con una espada que obedece hasta el menor gesto.',
      drops: [{ itemId: 'mat_espiga_freyr', chance: 1, kind: 'own' }, { itemId: 'mat_manzana_idun', chance: 0.6, kind: 'related' }, { itemId: 'espada_freyr', chance: 0.25, kind: 'unique' }] }),
    D({ id: 'rey_alfheim', name: 'Rey de los elfos', tier: 48, category: 'boss', family: ['humanoid', 'legendary'], tags: ['norse'], biome: ['sky'], speed: 15, regions: ['palacio_luz'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(48, 'boss', { hp: 0.7, dmg: 1.05 }), skills: ['hechizo', 'juicio', 'vista_aguda', 'escudo_fe', 'enfurecer'],
      defeatText: '{E} baja el cetro y todos los reflejos se apagan juntos.', description: 'El soberano de Alfheim concentra en su cetro la luz de las torres.',
      drops: [{ itemId: 'mat_luz_alfheim', chance: 1, kind: 'own' }, { itemId: 'mat_hilo_dorado', chance: 0.6, kind: 'related' }, { itemId: 'baculo_alfheim', chance: 0.25, kind: 'unique' }] }),
    D({ id: 'sindri', name: 'Sindri', tier: 49, category: 'boss', family: ['humanoid', 'legendary'], tags: ['norse'], biome: ['cave'], speed: 10, regions: ['gran_forja_enana'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(49, 'boss', { hp: 0.95, dmg: 0.95 }), skills: ['aguante', 'pisoton', 'barrido', 'cuerpo_fuego', 'enfurecer'],
      defeatText: '{E} apoya el martillo en el yunque y deja que el metal se enfríe.', description: 'El enano que forjó tesoros para los dioses aún lleva el calor de la fragua en los guantes.',
      drops: [{ itemId: 'mat_chispa_sindri', chance: 1, kind: 'own' }, { itemId: 'mat_runa_antigua', chance: 0.6, kind: 'related' }, { itemId: 'martillo_sindri', chance: 0.25, kind: 'unique' }] }),
    D({ id: 'tres_nornas', name: 'Las tres Nornas', tier: 49, category: 'boss', family: ['humanoid', 'legendary'], tags: ['norse'], biome: ['forest'], speed: 12, regions: ['camara_destino'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(49, 'boss', { hp: 1.0, dmg: 1.05 }), skills: ['maldicion', 'hechizo', 'oscuridad', 'regeneracion', 'enfurecer'],
      defeatText: '{E} sueltan el hilo. Por primera vez, el telar queda en silencio.', description: 'Urd, Verdandi y Skuld tejen el pasado, el presente y lo que está por venir.',
      drops: [{ itemId: 'mat_hilo_destino', chance: 1, kind: 'own' }, { itemId: 'mat_runa_antigua', chance: 0.6, kind: 'related' }, { itemId: 'manto_nornas', chance: 0.25, kind: 'unique' }] }),
    D({ id: 'heimdall', name: 'Heimdall', tier: 46, category: 'boss', family: ['humanoid', 'legendary'], tags: ['norse'], biome: ['sky'], speed: 14, regions: ['torre_vigilante'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(46, 'boss', { hp: 0.7, dmg: 0.8 }), skills: ['vista_aguda', 'embestida', 'escudo_fe', 'juicio', 'aguante', 'enfurecer'],
      defeatText: '{E} guarda el cuerno y te deja pasar.', description: 'El guardián del puente oye crecer la hierba. Ya sabía que venías.',
      drops: [{ itemId: 'mat_cuerno_gjallar', chance: 1, kind: 'own' }, { itemId: 'mat_hilo_dorado', chance: 0.6, kind: 'related' }, { itemId: 'espada_heimdall', chance: 0.25, kind: 'unique' }] }),
    D({ id: 'reina_valquirias', name: 'Reina de las Valquirias', tier: 48, category: 'boss', family: ['humanoid', 'legendary'], tags: ['norse'], biome: ['ruins'], speed: 16, regions: ['salon_caidos'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(48, 'boss', { hp: 0.85, dmg: 0.9 }), skills: ['vuelo', 'embestida', 'barrido', 'juicio', 'valiente', 'enfurecer'],
      defeatText: '{E} pliega las alas y te saluda con la lanza.', description: 'La reina elige a los caídos que merecen un lugar en el salón.',
      drops: [{ itemId: 'mat_ala_reina', chance: 1, kind: 'own' }, { itemId: 'mat_manzana_idun', chance: 0.6, kind: 'related' }, { itemId: 'coraza_reina_valquirias', chance: 0.25, kind: 'unique' }] }),
    D({ id: 'odin', name: 'Odín', tier: 50, category: 'boss', family: ['humanoid', 'legendary'], tags: ['norse'], biome: ['ruins'], speed: 15, regions: ['trono_dioses'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(50, 'boss', { hp: 0.65, dmg: 0.75 }), skills: ['hechizo', 'maldicion', 'juicio', 'vista_aguda', 'barrido', 'escudo_fe', 'enfurecer'],
      defeatText: '{E} clava la lanza a tus pies y se inclina. Los cuervos alzan vuelo.', description: 'El Padre de Todos entregó un ojo a cambio de sabiduría. Su lanza conoce el camino hasta tu corazón.',
      drops: [{ itemId: 'mat_ojo_odin', chance: 1, kind: 'own' }, { itemId: 'mat_manzana_idun', chance: 0.6, kind: 'related' }, { itemId: 'lanza_odin', chance: 0.25, kind: 'unique' }] }),
  ];
  for (const e of enemies) for (const d of e.drops || []) d.source = SRC;
  S.enemies = (S.enemies || []).concat(enemies);

  // ============================================================
  // Objetos
  // ============================================================
  const M = (id, name, t, rarity, description, tint, ownOf) => ({ id, name, type: 'item', subtype: 'material', rarity, value: val(t, rarity), weight: 0, stack: 99, description, tint, ownOf, _src: SRC });
  const items = [
    M('mat_vapor_primordial', 'Vapor primordial', 41, 'uncommon', 'Un frasco con vapor que se mueve solo, frío de un lado y tibio del otro. Así era todo antes del mundo.', { b: '#a0b8d0', c: '#f0e0d0' }, 'bruma_ginnunga'),
    M('mat_piel_ocaso', 'Piel de lobo del ocaso', 41, 'uncommon', 'Negra y espesa, con un brillo naranja en las puntas, como el cielo cuando se va el sol.', { t: '#2a2028', r: '#e08040' }, 'lobo_ocaso'),
    M('mat_hueso_ymir', 'Hueso de hijo de Ymir', 42, 'rare', 'Un hueso grande como un remo, frío de un lado y caliente del otro.', { t: '#d8d0c0', r: '#8a8070' }, 'hijo_ymir'),
    M('mat_anillo_draugr', 'Anillo de draugr', 42, 'uncommon', 'Un anillo de oro viejo, helado al tacto. El draugr lo cuidaba más que a su vida, y eso que no tenía.', { b: '#c0a040', c: '#a0d0f0' }, 'draugr'),
    M('mat_velo_hel', 'Velo de Hel', 42, 'uncommon', 'Un pedazo de tela gris que no pesa nada. Si te lo ponés en la cara, ves a los muertos.', { b: '#7a7a8a', c: '#d0d0e0' }, 'espectro_hel'),
    M('mat_barba_jotun', 'Barba de jötun', 43, 'rare', 'Un mechón de carámbanos que no se derriten ni al lado del fuego.', { b: '#90c0e0', c: '#ffffff' }, 'jotun_escarcha'),
    M('mat_escama_brasa', 'Escama de brasa', 43, 'uncommon', 'Negra por fuera y roja por dentro. Sirve para prender un fuego en la nieve.', { t: '#2a1a18', r: '#f05020' }, 'lagarto_brasa'),
    M('mat_ascua_muspel', 'Ascua de Muspel', 43, 'uncommon', 'Un carbón que no se apaga nunca. Los herreros de Hrafnvik pagan bien por uno.', { b: '#f06020', c: '#ffd060' }, 'hijo_muspel'),
    M('mat_corazon_lava', 'Corazón de lava', 44, 'rare', 'Una piedra redonda y caliente que late despacio, como si estuviera viva.', { b: '#c03010', c: '#ffa040' }, 'jotun_fuego'),
    M('mat_cola_ardilla', 'Cola de ardilla del fresno', 44, 'uncommon', 'Roja, peluda y enorme. Dicen que si la escuchás de cerca, todavía chismea.', { t: '#c05020', r: '#f0a060' }, 'ardilla_yggdrasil'),
    M('mat_hierro_negro', 'Hierro negro de svartálf', 44, 'rare', 'Un lingote oscuro que los elfos de las raíces forjan sin luz. No se oxida y casi no pesa.', { t: '#2a2a30', r: '#6a6a80' }, 'svartalf'),
    M('mat_diente_gusano', 'Diente de gusano', 45, 'uncommon', 'Curvo, negro y con veneno verde en la punta.', { t: '#2a3020', r: '#80c040' }, 'gusano_raiz'),
    M('mat_pluma_runica', 'Pluma rúnica', 46, 'uncommon', 'Una pluma negra de cuervo con una runa que brilla celeste.', { b: '#1a1a24', c: '#80d0ff' }, 'cuervo_runico'),
    M('mat_escudo_einherjar', 'Escudo de einherjar', 46, 'rare', 'Un escudo redondo de madera y hierro, abollado por mil batallas que se repiten.', { b: '#8a6a40', c: '#c0c0c0' }, 'einherjar'),
    M('mat_bigote_gato', 'Bigote de gato de la carroza', 47, 'uncommon', 'Un bigote gris, largo como una caña de pescar. Tiembla cuando hay alguien escondido cerca.', { t: '#8a8a90', r: '#d0d0d8' }, 'gato_carroza'),
    M('mat_pluma_valquiria', 'Pluma de valquiria', 48, 'rare', 'Larga, blanca y dura como una hoja de acero. Cuando la tocás, se oye un caballo a lo lejos.', { b: '#e0e0f0', c: '#ffffff' }, 'valquiria_caida'),
    M('mat_pelo_hierro', 'Pelo de lobo de hierro', 48, 'uncommon', 'Un manojo de pelo gris y duro como alambre. Sirve para coser cotas de malla.', { t: '#5a5a60', r: '#9a9aa0' }, 'lobo_hierro'),
    M('mat_hoja_hierro', 'Hoja de hierro', 49, 'rare', 'Una hoja de árbol de metal negro, con el borde filoso. Si la soltás, cae cortando el aire.', { t: '#2a2a2a', r: '#7a8a7a' }, 'bruja_hierro'),
    M('mat_piedra_troll', 'Piedra de troll', 49, 'rare', 'Un pedazo de troll que se quedó al sol. Pesado, gris y con una nariz chiquita.', { b: '#6a6a5a', c: '#a0a090' }, 'troll_piedra'),
    M('mat_escama_serpiente', 'Escama de serpiente del mundo', 50, 'rare', 'Verde y gris, grande como un plato, y fría como el fondo del mar.', { b: '#3a6a5a', c: '#a0d0b0' }, 'cria_serpiente'),
    M('mat_concha_marea', 'Concha de jötun de la marea', 50, 'rare', 'Una concha enorme llena de algas. Si te la acercás a la oreja, se oye el mar del mundo entero.', { b: '#c0a080', c: '#f0e0d0' }, 'jotun_marea'),
    M('mat_escarcha_eterna', 'Escarcha eterna', 41, 'uncommon', 'Hielo del Ginnungagap que no se derrite ni en la mano ni en el fuego.', { b: '#80c0f0', c: '#e0f8ff' }),
    M('mat_runa_antigua', 'Runa antigua', 42, 'epic', 'Una piedra con una runa tallada antes de que hubiera gente para tallarla. Todavía tiene un poco de la magia que sostiene a Yggdrasil.', { b: '#5a6a7a', c: '#80e0ff' }),
    M('mat_hilo_dorado', 'Hilo dorado de Asgard', 46, 'uncommon', 'Un hilo de oro de verdad, fino como un pelo, de los tapices que cuentan las historias de los dioses.', { b: '#e0b030', c: '#fff0a0' }),
    M('mat_manzana_idun', 'Manzana de Iðunn', 48, 'epic', 'Una manzana dorada del huerto de los dioses: el que la come no envejece. Esta está un poco mordida.', { b: '#e0b020', c: '#fff080' }),
    M('mat_corona_hrimgar', 'Corona de Hrimgar', 42, 'legendary', 'Una corona de carámbanos que no se derriten. El que la tiene, nunca siente frío.', { t: '#80c0f0', c: '#ffffff', r: '#3a6a9a' }, 'hrimgar'),
    M('mat_martillo_sinmara', 'Martillo de Sinmara', 44, 'legendary', 'El martillo de piedra negra de la forja de Muspel. Todavía está caliente, y pesa como un yunque.', { t: '#2a2020', c: '#ff8030', r: '#601810' }, 'sinmara'),
    M('mat_colmillo_nidhogg', 'Colmillo de Níðhöggr', 45, 'legendary', 'Negro, largo como una espada y gastado de tanto roer la raíz del mundo.', { t: '#1a1a20', c: '#80c040', r: '#3a4a20' }, 'nidhogg'),
    M('mat_cinta_gleipnir', 'Cinta rota de Gleipnir', 47, 'legendary', 'La cinta que ataba a Fenrir: fina como seda y hecha con el ruido de los pasos de un gato y la barba de una mujer. Rota, pero todavía no se puede cortar.', { b: '#d0d0e0', c: '#ffffff' }, 'fenrir'),
    M('mat_veneno_serpiente', 'Veneno de Jörmungandr', 49, 'legendary', 'Un frasco con una gota verde que se come el vidrio despacio. Hay que cambiarla de frasco cada semana.', { b: '#40a040', c: '#c0ff80' }, 'jormungandr'),
    M('mat_llama_surtr', 'Llama de Surtr', 50, 'legendary', 'Un pedazo del fuego de la espada de Surtr, encerrado en un frasco de hierro negro. El frasco está tibio.', { b: '#ff6020', c: '#fff080' }, 'surtr'),
    // v3.207.0: los ocho jefes que se sumaron en Asgard (cada uno con su trofeo)
    M('mat_diente_ratatoskr', 'Diente de Ratatöskr', 46, 'legendary', 'Un diente largo y anaranjado, gastado de roer la corteza del fresno. Si lo apoyás en la mesa, se oye un chisme.', { t: '#e09040', c: '#fff0d0', r: '#a05020' }, 'ratatoskr'),
    M('mat_cuerno_gjallar', 'Astilla del cuerno del Vigilante', 46, 'legendary', 'Un pedazo del cuerno que avisa cuando llega la última batalla. Todavía zumba despacio.', { b: '#e0d0a0', c: '#fff8e0' }, 'heimdall'),
    M('mat_espiga_freyr', 'Espiga dorada de Freyr', 47, 'legendary', 'Una espiga de trigo de oro que no se seca. Donde la plantás, al otro día hay un campo entero.', { t: '#e0b030', c: '#fff090', r: '#a07010' }, 'freyr'),
    M('mat_luz_alfheim', 'Cristal de luz élfica', 48, 'legendary', 'Un cristal largo que guarda la luz de las torres de Alfheim. De noche alumbra como un farol.', { b: '#c0e8ff', c: '#ffffff' }, 'rey_alfheim'),
    M('mat_ala_reina', 'Pluma de la Reina de las Valquirias', 48, 'legendary', 'Una pluma de plata más larga que un brazo. Corta como una espada y pesa como una hoja.', { b: '#d8d8f0', c: '#ffffff' }, 'reina_valquirias'),
    M('mat_chispa_sindri', 'Chispa de la forja de Sindri', 49, 'legendary', 'Una chispa de la gran forja enana, guardada en un dedal de hierro. No se apaga nunca.', { b: '#ff8020', c: '#ffe080' }, 'sindri'),
    M('mat_hilo_destino', 'Hilo del destino', 49, 'legendary', 'Un hilo de oro del telar de las Nornas. Si lo estirás, se ve por un momento lo que va a pasar.', { t: '#e0c060', c: '#fff4c0', r: '#806020' }, 'tres_nornas'),
    M('mat_ojo_odin', 'Ojo de Odín', 50, 'legendary', 'Una piedra redonda y celeste, del fondo del pozo de la sabiduría. Cuando la mirás, te mira.', { b: '#4080c0', c: '#c0e8ff' }, 'odin'),
  ];
  for (const it of items) { if (!it.tint) delete it.tint; if (!it.ownOf) delete it.ownOf; }
  items.push(
    { id: 'asado_saehrimnir', name: 'Asado de Sæhrímnir', type: 'item', subtype: 'food', icon: '', rarity: 'uncommon', value: 120, weight: 1, stack: 10, foodValue: 16, description: 'Carne del jabalí que en las canciones se cocina todas las noches en Valhalla y a la mañana vuelve a estar entero. En Hrafnvik juran que este es un pedazo de verdad.', _src: SRC },
  );
  S.items = (S.items || []).concat(items);

  // --- armas y armaduras ---
  // Tienda del Ginnungagap (nivel 43, épico): eterno + 21,6 de daño / + 7 de defensa (las del Jardín, del 38, +6 / +2).
  // Tienda de Asgard (nivel 48, épico): otros +6 de daño / +2 de defensa.
  // alto: true = equipo de tienda de nivel alto (las pruebas de tools/ lo usan como equipo comprado).
  const W = (o) => Object.assign({ type: 'weapon', icon: '', magic: false, _source: SRC }, o);
  const weapons = [
    // Eitri, el herrero de Hrafnvik (nivel 43)
    W({ alto: true, id: 'espada_runica', name: 'Espada rúnica', damage: '12d8+2', weight: 3, tier: 43, rarity: 'epic', value: gp(43, 'epic'), description: 'Hoja larga de hierro negro con runas que se prenden cuando pega. Eitri dice que cada runa es una promesa.' }),
    W({ alto: true, id: 'hacha_barbuda', name: 'Hacha barbuda', damage: '10d10+5', weight: 6, tier: 43, rarity: 'epic', value: gp(43, 'epic'), description: 'El hacha de los guerreros del norte, con el filo largo hacia abajo como una barba. Sirve para cortar, enganchar escudos y voltear gigantes.' }),
    W({ alto: true, id: 'martillo_trueno', name: 'Martillo del trueno', damage: '12d8+5', weight: 8, tier: 43, rarity: 'epic', value: gp(43, 'epic'), description: 'Cabeza corta y mango corto, como el del dios del trueno en las canciones. Cuando pega, huele a tormenta.' }),
    W({ alto: true, id: 'lanza_fresno', name: 'Lanza de fresno', damage: '12d8+3', weight: 5, tier: 43, rarity: 'epic', value: gp(43, 'epic'), description: 'El asta es de una rama caída de Yggdrasil y la punta, de hierro negro. Nunca se parte.', statusEffect: { type: 'poison', chance: 0.2, turns: 3, value: 9 } }),
    W({ alto: true, id: 'arco_tejo', name: 'Arco de tejo del norte', damage: '12d8+1', weight: 2, tier: 43, rarity: 'epic', value: gp(43, 'epic'), description: 'Un arco largo de tejo con cuerda de tripa de jötun. Tira tan lejos que la flecha llega con escarcha.' }),
    W({ alto: true, id: 'seax_draugr', name: 'Seax de hueso de draugr', damage: '13d6+7', weight: 1, tier: 43, rarity: 'epic', value: gp(43, 'epic'), description: 'Un cuchillo largo de un solo filo, con mango de hueso. Las heridas que deja no paran de sangrar.', statusEffect: { type: 'bleed', chance: 0.2, turns: 3, value: 9 } }),
    W({ alto: true, id: 'baculo_runas', name: 'Báculo de las runas', damage: '12d6+9', weight: 2, tier: 43, rarity: 'epic', magic: true, value: gp(43, 'epic'), description: 'Un palo de fresno lleno de runas talladas, con un cuervo de hierro arriba. Las völvas leen el futuro con uno igual.', tint: { c: '#80e0ff', g: '#3a8ac0' } }),
    // Hild, la armera de Valhalla (nivel 48)
    W({ alto: true, id: 'espada_valhalla', name: 'Espada de Valhalla', damage: '13d8+4', weight: 3, tier: 48, rarity: 'epic', value: gp(48, 'epic'), description: 'Una de las espadas colgadas en las paredes del salón de los guerreros. Brilla como si la hubieran afilado esta mañana, y hace mil años que nadie la toca.' }),
    W({ alto: true, id: 'hacha_einherjar', name: 'Hacha de einherjar', damage: '11d10+5', weight: 6, tier: 48, rarity: 'epic', value: gp(48, 'epic'), description: 'El hacha de dos manos de los guerreros muertos de Valhalla. Pelearon con ella todos los días durante mil años, y no tiene ni una mella.' }),
    W({ alto: true, id: 'martillo_dorado', name: 'Martillo dorado', damage: '13d8+7', weight: 8, tier: 48, rarity: 'epic', value: gp(48, 'epic'), description: 'Un martillo con cabeza de oro de Asgard, que es más duro que el hierro de abajo. Cuando pega, suena como una campana.' }),
    W({ alto: true, id: 'lanza_valquiria', name: 'Lanza de valquiria', damage: '13d8+5', weight: 5, tier: 48, rarity: 'epic', value: gp(48, 'epic'), description: 'Larga, fina y con alas de plata en la punta. Las valquirias la usaban para señalar a los elegidos.', statusEffect: { type: 'shock', chance: 0.2, turns: 2, value: 10 } }),
    W({ alto: true, id: 'arco_ullr', name: 'Arco del cazador de nieve', damage: '13d8+3', weight: 2, tier: 48, rarity: 'epic', value: gp(48, 'epic'), description: 'El arco del dios de la caza y del invierno, de madera blanca. Las flechas que tira dejan un rastro de nieve.', statusEffect: { type: 'cold', chance: 0.15, turns: 2, value: 0 } }),
    W({ alto: true, id: 'daga_gato', name: 'Garra de gato de la carroza', damage: '14d6+9', weight: 1, tier: 48, rarity: 'epic', value: gp(48, 'epic'), description: 'Una garra de gato de Asgard con empuñadura de oro. Corta en silencio, y lo que corta sangra.', statusEffect: { type: 'bleed', chance: 0.2, turns: 3, value: 10 } }),
    W({ alto: true, id: 'baculo_yggdrasil', name: 'Báculo de Yggdrasil', damage: '13d6+11', weight: 2, tier: 48, rarity: 'epic', magic: true, value: gp(48, 'epic'), description: 'Una rama viva del fresno de los mundos, con hojas que no se caen. La magia de los nueve mundos pasa por ella.', tint: { c: '#c0f080', g: '#60a030' } }),
    // de los jefes del Ginnungagap
    W({ id: 'hacha_hrimgar', name: 'Hacha del Hielo Eterno', damage: '11d10+1', weight: 7, tier: 42, rarity: 'legendary', value: gp(42, 'legendary'), bane: { families: ['giant'], bonus: 6, label: 'Matagigantes' }, description: 'Un pedazo del glaciar de Hrimgar con forma de hacha. No se derrite, y contra los gigantes pega más fuerte.', statusEffect: { type: 'cold', chance: 0.2, turns: 2, value: 0 }, tint: { m: '#a0d0f0', c: '#ffffff', g: '#80c0f0' } }),
    W({ id: 'martillo_sinmara', name: 'Martillo de la forja de Muspel', damage: '13d8+4', weight: 8, tier: 44, rarity: 'legendary', value: gp(44, 'legendary'), description: 'El martillo con el que Sinmara templaba las espadas del fuego. Cada golpe deja la marca al rojo.', statusEffect: { type: 'fire', chance: 0.3, turns: 3, value: 11 }, tint: { m: '#3a2a2a', c: '#ff8030', g: '#ff4010' } }),
    W({ id: 'lanza_nidhogg', name: 'Colmillo del Dragón de Abajo', damage: '13d8+6', weight: 5, tier: 45, rarity: 'legendary', value: gp(45, 'legendary'), description: 'Una lanza con la punta hecha del colmillo de Níðhöggr. Lo que muerde, queda envenenado como la raíz del mundo.', statusEffect: { type: 'poison', chance: 0.3, turns: 3, value: 12 }, tint: { c: '#a0e060', g: '#406020' } }),
    // de los jefes de Asgard
    W({ id: 'garras_fenrir', name: 'Colmillo de Fenrir', damage: '16d6+9', weight: 2, tier: 47, rarity: 'legendary', value: gp(47, 'legendary'), bane: { families: ['beast'], bonus: 6, label: 'Matabestias' }, description: 'Un colmillo del lobo más grande del mundo, con mango de hueso. Contra las bestias pega más fuerte, y las heridas no cierran.', statusEffect: { type: 'bleed', chance: 0.3, turns: 3, value: 12 } }),
    W({ id: 'tridente_jormungandr', name: 'Tridente de la Serpiente', damage: '14d8+6', weight: 5, tier: 49, rarity: 'legendary', value: gp(49, 'legendary'), description: 'Tres colmillos de Jörmungandr en un asta de coral negro. El veneno de la serpiente del mundo gotea de las tres puntas.', statusEffect: { type: 'poison', chance: 0.35, turns: 3, value: 14 }, tint: { c: '#80e080', g: '#2a6a3a' } }),
    W({ id: 'espada_surtr', name: 'Espada de Surtr', damage: '15d8+5', weight: 6, tier: 50, rarity: 'legendary', value: gp(50, 'legendary'), description: 'La espada de fuego que brilla más que el sol, achicada por las brasas hasta que le entra a una mano de gente. Todavía quema.', statusEffect: { type: 'fire', chance: 0.3, turns: 3, value: 14 }, tint: { m: '#ff8030', c: '#ffe080', g: '#ff4010' } }),
    // v3.207.0: de los ocho jefes nuevos de Asgard (cada uno suelta la suya)
    W({ id: 'daga_ratatoskr', name: 'Diente chismoso', damage: '15d6+11', weight: 1, tier: 46, rarity: 'legendary', value: gp(46, 'legendary'), description: 'Un diente de Ratatöskr con mango de rama de fresno. Corta rápido, y las heridas que deja no se cierran.', statusEffect: { type: 'bleed', chance: 0.3, turns: 3, value: 11 }, tint: { c: '#f0a050', g: '#a05020' } }),
    W({ id: 'espada_heimdall', name: 'Espada del Vigilante', damage: '13d8+6', weight: 3, tier: 46, rarity: 'legendary', value: gp(46, 'legendary'), precision: 2, description: 'La espada del que cuida el puente. El que la lleva oye venir el golpe antes que nadie. +2 de precisión.', tint: { m: '#f0e0b0', c: '#ffffff', g: '#e0c060' } }),
    W({ id: 'espada_freyr', name: 'Espada que pelea sola', damage: '14d8+3', weight: 3, tier: 47, rarity: 'legendary', value: gp(47, 'legendary'), description: 'La espada de Freyr. Dicen que si la soltás, sigue peleando un rato. Por las dudas, no la sueltes.', statusEffect: { type: 'shock', chance: 0.2, turns: 2, value: 11 }, tint: { m: '#e0c060', c: '#fff4c0', g: '#80c040' } }),
    W({ id: 'baculo_alfheim', name: 'Cetro de la luz élfica', damage: '14d6+12', weight: 2, tier: 48, rarity: 'legendary', magic: true, value: gp(48, 'legendary'), description: 'El cetro del Rey de los elfos, con un cristal que junta la luz de todas las torres. La magia sale más clara.', tint: { c: '#c0e8ff', g: '#80c0f0' } }),
    W({ id: 'martillo_sindri', name: 'Martillo de Sindri', damage: '14d8+5', weight: 8, tier: 49, rarity: 'legendary', value: gp(49, 'legendary'), description: 'El martillo del mejor herrero de los enanos. Cada golpe suena como un yunque y deja el aire caliente.', statusEffect: { type: 'fire', chance: 0.3, turns: 3, value: 13 }, tint: { m: '#5a4a3a', c: '#ff9040', g: '#ff6010' } }),
    W({ id: 'lanza_odin', name: 'Lanza del Padre de Todos', damage: '15d8+3', weight: 4, tier: 50, rarity: 'legendary', value: gp(50, 'legendary'), precision: 2, description: 'La lanza de Odín, con runas en toda la punta. Conoce el camino hasta el corazón de lo que apuntás. +2 de precisión.', statusEffect: { type: 'shock', chance: 0.25, turns: 2, value: 13 }, tint: { m: '#3a4a6a', c: '#c0e0ff', g: '#80a0e0' } }),
  ];
  S.weapons = (S.weapons || []).concat(weapons);
  const R = (o) => Object.assign({ type: 'armor', icon: '', magic: false, _source: SRC }, o);
  const armors = [
    // Eitri (nivel 43)
    R({ alto: true, id: 'cota_escarcha', name: 'Cota de escarcha', defense: 21, dodge: 2, weight: 7, tier: 43, rarity: 'epic', value: gp(43, 'epic', 'armor'), description: 'Malla de hierro negro templada en el agua de Niflheim. Fría al tacto, más dura que cualquier acero.' }),
    R({ alto: true, id: 'cuero_ocaso', name: 'Cuero de lobo del ocaso', defense: 19, dodge: 4, weight: 4, tier: 43, rarity: 'epic', value: gp(43, 'epic', 'armor'), description: 'Pieles negras de lobo cosidas sobre cuero grueso. Los cazadores de Hrafnvik no usan otra cosa.' }),
    R({ alto: true, id: 'manto_volva', name: 'Manto de völva', defense: 17, dodge: 6, weight: 1, tier: 43, rarity: 'epic', magic: true, mana: 50, value: gp(43, 'epic', 'armor'), description: 'El manto azul de las videntes del norte, con cuentas de vidrio y plumas de cuervo. La magia corre por él como el agua.' }),
    // Hild (nivel 48)
    R({ alto: true, id: 'coraza_valhalla', name: 'Coraza de Valhalla', defense: 23, dodge: 2, weight: 7, tier: 48, rarity: 'epic', value: gp(48, 'epic', 'armor'), description: 'Placas de oro de Asgard sobre malla de hierro negro. Pesa menos de lo que parece, y brilla más de lo que conviene.' }),
    R({ alto: true, id: 'cuero_carroza', name: 'Cuero de gato de la carroza', defense: 21, dodge: 4, weight: 4, tier: 48, rarity: 'epic', value: gp(48, 'epic', 'armor'), description: 'Cuero gris y suave de los gatos de la diosa. El que lo lleva cae siempre parado.' }),
    R({ alto: true, id: 'manto_runas', name: 'Manto de las nueve runas', defense: 19, dodge: 6, weight: 1, tier: 48, rarity: 'epic', magic: true, mana: 56, value: gp(48, 'epic', 'armor'), description: 'Un manto bordado con hilo dorado de Asgard: tiene una runa por cada mundo del fresno, y las nueve brillan.' }),
    // de los jefes
    R({ id: 'coraza_hrimgar', name: 'Coraza del Jötun', defense: 22, dodge: 1, weight: 8, tier: 42, rarity: 'legendary', value: gp(42, 'legendary', 'armor'), description: 'Placas de hielo de glaciar unidas con cadenas. No se derriten, y el que la lleva no siente el frío.' }),
    R({ id: 'peto_sinmara', name: 'Peto de la forja', defense: 21, dodge: 4, weight: 5, tier: 44, rarity: 'legendary', value: gp(44, 'legendary', 'armor'), description: 'Hecho en la forja de Muspel con escamas de lagarto de brasa. Tibio siempre, y el fuego lo acaricia sin quemar.' }),
    R({ id: 'escamas_nidhogg', name: 'Escamas de Níðhöggr', defense: 20, dodge: 6, weight: 2, tier: 45, rarity: 'legendary', magic: true, mana: 54, value: gp(45, 'legendary', 'armor'), description: 'Escamas negras del dragón de abajo, finas como hojas. Los venenos resbalan, y la magia de las raíces corre por ellas.' }),
    R({ id: 'piel_fenrir', name: 'Piel de Fenrir', defense: 23, dodge: 4, weight: 5, tier: 47, rarity: 'legendary', value: gp(47, 'legendary', 'armor'), description: 'Un pedazo de la piel del lobo más grande del mundo, gris y caliente. El que la lleva, no le tiene miedo a nada.' }),
    R({ id: 'escamas_jormungandr', name: 'Escamas de la Serpiente', defense: 25, dodge: 1, weight: 8, tier: 49, rarity: 'legendary', value: gp(49, 'legendary', 'armor'), description: 'Escamas verdes de la serpiente que rodea el mundo, grandes como escudos. Frías como el fondo del mar.' }),
    R({ id: 'manto_surtr', name: 'Manto de ceniza de Surtr', defense: 21, dodge: 6, weight: 2, tier: 50, rarity: 'legendary', magic: true, mana: 60, value: gp(50, 'legendary', 'armor'), description: 'Tejido con la ceniza que deja la espada de Surtr. Siempre está tibio, y la magia del fuego corre por él.' }),
    // v3.207.0: de los jefes nuevos de Asgard
    R({ id: 'coraza_reina_valquirias', name: 'Coraza de la Reina de las Valquirias', defense: 24, dodge: 3, weight: 6, tier: 48, rarity: 'legendary', value: gp(48, 'legendary', 'armor'), description: 'Plata de Asgard con alas grabadas en el pecho. Pesa poco y el que la lleva no cae nunca de espaldas.' }),
    R({ id: 'manto_nornas', name: 'Manto de las Nornas', defense: 21, dodge: 6, weight: 1, tier: 49, rarity: 'legendary', magic: true, mana: 58, value: gp(49, 'legendary', 'armor'), description: 'Tejido en el telar del destino con hilo de oro. La magia corre por él como si ya supiera adónde ir.' }),
  ];
  S.armors = (S.armors || []).concat(armors);

  // ============================================================
  // Gente de Hrafnvik y de Valhalla
  // ============================================================
  const npcs = [
    { id: 'npc_jarl_hrafnvik', name: 'Ragna la jarl', role: 'sage', roleName: 'Jarl de Hrafnvik', region: 'hrafnvik', look: 'captain', icon: '', sprite: '', services: {},
      dialog: ['Mis abuelos bajaron por la raíz cuando los dioses se durmieron, para cuidar el fresno. Nadie nos lo pidió. Alguien tenía que hacerlo.', 'Si el fresno cae, caen todos los mundos: el tuyo también, el de arriba, con su pueblito y sus caminos.', 'Acá no se pregunta de dónde venís. Se pregunta si sabés pelear.'],
      sells: ['pocion_curacion_suprema', 'pocion_curacion_divina', 'antidoto', 'venda_limpia', 'pocion_purificadora', 'pocion_mana_suprema', 'pocion_mana_divina', 'elixir_vida', 'linterna'] },
    { id: 'npc_herrero_hrafnvik', name: 'Eitri el herrero', role: 'blacksmith', roleName: 'Herrero de las raíces', region: 'hrafnvik', look: 'dwarf', icon: '', sprite: '', services: {},
      dialog: ['Aprendí con los svartálfar, allá abajo, en la oscuridad. Me echaron cuando les forjé una espada mejor que las de ellos.', 'Traeme hierro negro, hueso de gigante, escarcha que no se derrite. Con eso se forja algo que dure más que vos.', 'Una runa antigua... con una de esas, el acero se acuerda de cómo era el mundo antes del mundo.'],
      sells: ['gema_temple', 'espada_runica', 'hacha_barbuda', 'martillo_trueno', 'lanza_fresno', 'arco_tejo', 'seax_draugr', 'cota_escarcha', 'cuero_ocaso'] },
    { id: 'npc_skald_hrafnvik', name: 'Sölvi el skald', role: 'tavernkeeper', roleName: 'Skald de la casa larga', region: 'hrafnvik', look: 'tavernkeeper', icon: '', sprite: '', services: { restCost: 1100 },
      dialog: ['¿Hidromiel? Sentate al lado del fuego, que te canto cómo el primer gigante salió del vapor del Ginnungagap.', 'Todas las canciones del norte terminan en una batalla. Yo estoy escribiendo una que no.', 'Si a la noche oís un cuerno a lo lejos, no es nadie. Todavía.'],
      sells: ['asado_saehrimnir', 'carne_cruda', 'semillas', 'hierba_vida', 'pocion_curacion_mayor', 'antidoto', 'venda_limpia', 'pocion_purificadora', 'pocion_curacion_suprema', 'baculo_runas', 'manto_volva'], crafts: ['alchemy'] },
    { id: 'npc_valquiria_valhalla', name: 'Brynja la valquiria', role: 'sage', roleName: 'La última valquiria despierta', region: 'valhalla', look: 'guard', icon: '', sprite: '', services: {},
      dialog: ['Cuando los dioses se durmieron, mis hermanas se fueron una por una. Yo me quedé a cuidar el salón. Alguien tiene que poner la mesa.', 'Los einherjar eran los mejores guerreros del mundo. Sin nadie que los mande, ahora son solo los más tercos.', 'Si los dioses se despiertan y ven todo esto quemado, no van a preguntar quién tuvo la culpa. Van a preguntar quién peleó.'],
      sells: ['pocion_curacion_suprema', 'pocion_curacion_divina', 'antidoto', 'venda_limpia', 'pocion_purificadora', 'pocion_mana_suprema', 'pocion_mana_divina', 'elixir_vida', 'linterna'] },
    { id: 'npc_armera_valhalla', name: 'Hild la armera', role: 'blacksmith', roleName: 'Armera del salón', region: 'valhalla', look: 'dwarf_woman', icon: '', sprite: '', services: {},
      dialog: ['Quinientas cuarenta puertas, y en cada puerta ochocientos guerreros. Las armas de todos pasan por mi yunque.', 'Traeme plumas de valquiria, pelo de lobo de hierro, escamas de la serpiente. El oro de Asgard es lindo, pero blando sin ayuda.', 'Una manzana de Iðunn en el temple y el acero no envejece nunca. Ni el que lo lleva, dicen.'],
      sells: ['gema_temple', 'espada_valhalla', 'hacha_einherjar', 'martillo_dorado', 'lanza_valquiria', 'arco_ullr', 'daga_gato', 'coraza_valhalla', 'cuero_carroza'] },
    { id: 'npc_cocinero_valhalla', name: 'Andvar el cocinero', role: 'tavernkeeper', roleName: 'Cocinero del gran salón', region: 'valhalla', look: 'tavernkeeper', icon: '', sprite: '', services: { restCost: 1300 },
      dialog: ['Todas las noches cocino al jabalí, y todas las mañanas está entero otra vez. Mil años así. Ya le puse nombre.', 'Comé tranquilo, que acá sobra. Lo que falta es gente con hambre.', 'La cama es de piel de oso y el techo, de escudos. Si oís ruido de pelea, no te levantes: son los einherjar, todos los días.'],
      sells: ['asado_saehrimnir', 'carne_cruda', 'semillas', 'hierba_vida', 'pocion_curacion_mayor', 'antidoto', 'venda_limpia', 'pocion_purificadora', 'pocion_curacion_suprema', 'baculo_yggdrasil', 'manto_runas'], crafts: ['alchemy'] },
  ];
  for (const n of npcs) n._source = SRC;
  S.npcs = (S.npcs || []).concat(npcs);

  // ============================================================
  // Misiones (van aparte de la historia principal)
  // Recompensas con la vara de v3.185.0: común ≈ media pieza de su nivel + 8% de la XP del nivel;
  // jefe ≈ una pieza + 20%; llegar ≈ 20% de pieza + 5%. Sin pociones.
  // ============================================================
  const coins = (t, f) => Math.round(gp(t, 'epic') * f / 1000) * 1000;
  const Q = (o) => Object.assign({ _source: SRC }, o);
  const quests = [
    // ---------------- el Ginnungagap (41-45) ----------------
    Q({ id: 'nd1_fondo', giver: 'npc_sabio_torre', requires: 'jt8_bramor', minLevel: 41, title: 'Lo que había antes del mundo',
      offer: 'Los libros más viejos de la torre dicen que el mundo no empezó en el mundo. Antes había un abismo: escarcha de un lado, fuego del otro, y nada en el medio. Siempre creí que era un cuento. Pero desde El Fin del Mundo se ve una luz que no es del Vacío: azul de un lado y roja del otro. Andá a ver si el cuento es verdad.',
      text: 'Velrith el sabio cree que pasando El Fin del Mundo está el Ginnungagap, el abismo de antes de la creación. Bajá y encontrá a la gente que vive sobre las raíces del fresno.',
      objectives: [{ type: 'visit', region: 'hrafnvik', text: 'Bajá por el Ginnungagap hasta Hrafnvik' }],
      done: 'Entre la niebla aparecen casas largas con humo saliendo del techo y una mujer con hacha que te mira de arriba abajo. "Otro que se cayó del borde del mundo. Vos tenés pinta de saber pelear. Pasá, que el fuego está prendido."', reward: { xp: 15800, coins: coins(41, 0.2) } }),
    Q({ id: 'nd2_lobos', giver: 'npc_jarl_hrafnvik', requires: 'nd1_fondo', minLevel: 41, turnIn: true, title: 'Los lobos del ocaso',
      offer: 'Desde hace un mes, los lobos del ocaso suben del abismo de a manadas. Se comen las ovejas, y la semana pasada se llevaron a un chico que juntaba leña. Bajá al Ginnungagap y sacame unos cuantos de encima.',
      text: 'Ragna quiere que derrotes a cuatro lobos del ocaso en el Ginnungagap o en Muspelheim.',
      objectives: [{ type: 'kill', enemy: 'lobo_ocaso', count: 4, text: 'Derrotá a cuatro lobos del ocaso' }],
      done: '"Cuatro menos. Pero los lobos no suben solos: algo los está echando de abajo. Y del lado del hielo hace un frío que no es de esta época."', reward: { xp: 25200, coins: coins(41, 0.5), items: [['asado_saehrimnir', 3]] } }),
    Q({ id: 'nd3_escarcha', giver: 'npc_herrero_hrafnvik', requires: 'nd2_lobos', minLevel: 42, turnIn: true, title: 'Hielo que no se derrite',
      offer: 'La escarcha del Ginnungagap se derrite cuando toca el fuego: así nació el mundo. Pero ahora hay escarcha que no se derrite más, ni en mi fragua. Eso quiere decir que alguien en Niflheim está juntando el frío. Traeme tres pedazos y te digo quién.',
      text: 'Eitri necesita tres pedazos de escarcha eterna. La sueltan las brumas, los lobos, los draugr, los espectros de Hel y los lagartos de brasa.',
      objectives: [{ type: 'collect', item: 'mat_escarcha_eterna', count: 3, text: 'Conseguí tres pedazos de escarcha eterna' }],
      done: 'Eitri tira la escarcha a la fragua y no pasa nada. La mira de cerca: adentro hay una runa. "Hrimgar. El rey de los jötnar se despertó, y está juntando el invierno para trepar el fresno."', reward: { xp: 27000, coins: coins(42, 0.5) } }),
    Q({ id: 'nd4_hrimgar', giver: 'npc_jarl_hrafnvik', requires: 'nd3_escarcha', minLevel: 42, turnIn: true, hunt: true, title: 'El rey del invierno',
      offer: 'Hrimgar, el Jötun del Hielo Eterno, está sentado en su trono adentro del Glaciar de los Jötnar, pasando las Nieblas de Niflheim. Si él cae, el invierno se desarma. Es para nivel 42.',
      text: 'Derrotá a Hrimgar, el Jötun del Hielo Eterno, en el Glaciar de los Jötnar (saliendo de las Nieblas de Niflheim) y volvé con Ragna.',
      objectives: [{ type: 'kill', enemy: 'hrimgar', count: 1, text: 'Derrotá a Hrimgar, el Jötun del Hielo Eterno' }],
      done: 'Ragna levanta el cuerno y toda la aldea grita. Después baja la voz: "Bien. Pero del otro lado del abismo el cielo está rojo. En Muspelheim alguien prendió la forja."', reward: { xp: 67400, coins: coins(42, 1) } }),
    Q({ id: 'nd5_muspel', giver: 'npc_skald_hrafnvik', requires: 'nd4_hrimgar', minLevel: 43, turnIn: true, title: 'Espadas al rojo',
      offer: 'Los hijos de Muspel bajan del lado del fuego con espadas nuevas, todavía al rojo. Alguien se las está forjando. Andá a Muspelheim, tumbá a tres y fijate de dónde salen esas espadas.',
      text: 'Sölvi quiere que derrotes a tres hijos de Muspel en las Brasas de Muspelheim.',
      objectives: [{ type: 'kill', enemy: 'hijo_muspel', count: 3, text: 'Derrotá a tres hijos de Muspel' }],
      done: 'Sölvi da vuelta una de las espadas: tiene una marca de martillo. "La conozco de las canciones. Es de la forja de Sinmara, la que cuida la espada de fuego. Si ella está forjando, es que se preparan para la guerra."', reward: { xp: 28800, coins: coins(43, 0.5), items: [['asado_saehrimnir', 3]] } }),
    Q({ id: 'nd6_sinmara', giver: 'npc_jarl_hrafnvik', requires: 'nd5_muspel', minLevel: 44, turnIn: true, hunt: true, title: 'La forja del fuego',
      offer: 'Sinmara está en la Forja de Muspel, al fondo de las Brasas. Hace armas para todo el ejército del fuego. Apagá esa forja. Es para nivel 44.',
      text: 'Derrotá a Sinmara, la Guardiana de la Espada, en la Forja de Muspel (saliendo de las Brasas de Muspelheim) y volvé con Ragna.',
      objectives: [{ type: 'kill', enemy: 'sinmara', count: 1, text: 'Derrotá a Sinmara, la Guardiana de la Espada' }],
      done: 'Esa noche, del lado del fuego no se oye más el martillo. Pero el fresno sigue temblando, y no es por el fuego ni por el hielo: algo lo está mordiendo desde abajo.', reward: { xp: 76600, coins: coins(44, 1) } }),
    Q({ id: 'nd7_gusanos', giver: 'npc_herrero_hrafnvik', requires: 'nd6_sinmara', minLevel: 44, turnIn: true, title: 'Gusanos en la raíz',
      offer: 'La ardilla del fresno bajó a contar un chisme, como siempre. Pero esta vez no se reía: dice que la raíz de abajo está llena de gusanos con dientes, y que la madera se pone negra. Andá a las Raíces de Yggdrasil y sacame dos.',
      text: 'Eitri quiere que derrotes a dos gusanos de Níðhöggr en las Raíces de Yggdrasil.',
      objectives: [{ type: 'kill', enemy: 'gusano_raiz', count: 2, text: 'Derrotá a dos gusanos de Níðhöggr' }],
      done: '"Son sus crías", dice Eitri, y deja el martillo. "Níðhöggr, el dragón de abajo. En las canciones roe la raíz desde siempre. Pero nunca tan rápido."', reward: { xp: 30600, coins: coins(44, 0.5) } }),
    Q({ id: 'nd8_nidhogg', giver: 'npc_jarl_hrafnvik', requires: 'nd7_gusanos', minLevel: 45, turnIn: true, hunt: true, title: 'El que roe las raíces',
      offer: 'Níðhöggr está en el Pozo de Hvergelmir, debajo de la raíz más honda. Si la raíz se corta, el fresno cae, y con él todos los mundos. Nadie bajó nunca a ese pozo y volvió. Es para nivel 45.',
      text: 'Derrotá a Níðhöggr, el que Roe las Raíces, en el Pozo de Hvergelmir (saliendo de las Raíces de Yggdrasil) y volvé con Ragna.',
      objectives: [{ type: 'kill', enemy: 'nidhogg', count: 1, text: 'Derrotá a Níðhöggr, el que Roe las Raíces' }],
      done: 'El fresno deja de temblar. Ragna te lleva a la punta de la raíz y te señala para arriba: entre las ramas se ve un puente de todos los colores. "Ahí arriba está Asgard. Los dioses duermen. Si querés seguir, el camino es ese."', reward: { xp: 81500, coins: coins(45, 1) } }),
    // ---------------- Asgard (46-50) ----------------
    Q({ id: 'as1_bifrost', giver: 'npc_jarl_hrafnvik', requires: 'nd8_nidhogg', minLevel: 46, title: 'El puente de colores',
      offer: 'Desde que cayó Níðhöggr, de noche baja olor a quemado por el puente. Ni mis abuelos subieron nunca. Cruzá el Bifröst y buscá el salón de los guerreros. Si queda alguien despierto, va a estar ahí.',
      text: 'Ragna te manda a cruzar el Puente Bifröst (desde las Raíces de Yggdrasil) y llegar a Valhalla, el salón de los guerreros.',
      objectives: [{ type: 'visit', region: 'valhalla', text: 'Cruzá el Bifröst y llegá a Valhalla' }],
      done: 'Las quinientas cuarenta puertas están abiertas. En la del medio te espera una mujer con armadura de plata y una lanza apoyada en el hombro. "Mil años esperando a alguien, y viene uno de abajo. Bueno. Pasá, que la mesa está puesta."', reward: { xp: 21600, coins: coins(46, 0.2) } }),
    Q({ id: 'as2_einherjar', giver: 'npc_valquiria_valhalla', requires: 'as1_bifrost', minLevel: 46, turnIn: true, title: 'Guerreros sin dioses',
      offer: 'Los einherjar salieron del salón y pelean contra todo lo que se mueve en el puente y en la ciudad. Antes peleaban entre ellos y a la noche cenaban juntos. Ahora no vuelven. Tumbá a tres: a la noche se levantan curados, y capaz que con la cabeza más fría.',
      text: 'Brynja quiere que derrotes a tres einherjar sin descanso en el Puente Bifröst o en Asgard.',
      objectives: [{ type: 'kill', enemy: 'einherjar', count: 3, text: 'Derrotá a tres einherjar sin descanso' }],
      done: 'Esa noche, tres einherjar vuelven al salón a cenar. Uno te levanta el cuerno. Brynja casi sonríe: "Algo es algo. Pero hay otra cosa suelta en Asgard, y esa no vuelve a cenar. Se oyen aullidos desde la isla."', reward: { xp: 34600, coins: coins(46, 0.5), items: [['asado_saehrimnir', 3]] } }),
    Q({ id: 'as3_fenrir', giver: 'npc_valquiria_valhalla', requires: 'as2_einherjar', minLevel: 47, turnIn: true, hunt: true, title: 'El lobo desatado',
      offer: 'Fenrir, el lobo que los dioses ataron en la Isla de Lyngvi, rompió la cinta. Mientras los dioses duermen, nadie lo puede volver a atar. Hay que ganarle. Es para nivel 47.',
      text: 'Derrotá a Fenrir, el Lobo Desatado, en la Isla de Lyngvi (saliendo de Asgard) y volvé con Brynja.',
      objectives: [{ type: 'kill', enemy: 'fenrir', count: 1, text: 'Derrotá a Fenrir, el Lobo Desatado' }],
      done: 'Brynja escucha todo sin decir nada. Después cuelga la cinta rota en la pared del salón, al lado de mil escudos. "Las canciones dicen que el lobo se come al dios tuerto. Hoy no. Hoy no se comió a nadie."', reward: { xp: 92000, coins: coins(47, 1) } }),
    Q({ id: 'as4_idun', giver: 'npc_armera_valhalla', requires: 'as3_fenrir', minLevel: 48, turnIn: true, title: 'Las manzanas doradas',
      offer: 'Los dioses no envejecen porque comen las manzanas de Iðunn. Pero el huerto quedó solo, y las manzanas se las llevaron las valquirias caídas y los bichos del bosque de hierro. Si los dioses se despiertan sin manzanas, se despiertan viejos. Traeme dos.',
      text: 'Hild necesita dos manzanas de Iðunn. Las sueltan las valquirias caídas, las brujas del bosque de hierro, los trolls, las crías de la serpiente y los jötnar de la marea.',
      objectives: [{ type: 'collect', item: 'mat_manzana_idun', count: 2, text: 'Conseguí dos manzanas de Iðunn' }],
      done: 'Hild guarda las manzanas en un cofre de oro y lo cierra con tres llaves. "Una tenía marcas de dientes de serpiente. Algo grande está saliendo del mar del mundo, y viene mordiendo todo lo que encuentra."', reward: { xp: 39100, coins: coins(48, 0.5) } }),
    Q({ id: 'as5_serpiente', giver: 'npc_valquiria_valhalla', requires: 'as4_idun', minLevel: 49, turnIn: true, hunt: true, title: 'La serpiente que suelta la cola',
      offer: 'Jörmungandr rodea todos los mundos por el fondo del mar y se muerde la cola. Si la suelta, el mar se sale de su lugar. La está soltando. Pasá el Bosque de Járnviðr hasta la Orilla del Mar del Mundo y buscá el lugar donde se muerde. Es para nivel 49.',
      text: 'Derrotá a Jörmungandr, la Serpiente del Mundo, en el Abrazo de la Serpiente (saliendo de la Orilla del Mar del Mundo) y volvé con Brynja.',
      objectives: [{ type: 'kill', enemy: 'jormungandr', count: 1, text: 'Derrotá a Jörmungandr, la Serpiente del Mundo' }],
      done: '"Volvió a morderse la cola", dice Brynja, mirando para el lado del mar. "El mar está quieto. Pero mirá para el otro lado." En el Campo de Vígrid, delante de las murallas, hay una luz más fuerte que el sol.', reward: { xp: 103600, coins: coins(49, 1) } }),
    Q({ id: 'as6_marea', giver: 'npc_cocinero_valhalla', requires: 'as5_serpiente', minLevel: 49, turnIn: true, title: 'Gigantes en la orilla',
      offer: 'Los jötnar de la marea están juntando barcos en la orilla del mar del mundo, para llevar gente de fuego hasta las murallas. Y yo sin sal para el jabalí, que la sal viene de ahí. Tumbá a dos.',
      text: 'Andvar quiere que derrotes a dos jötnar de la marea en la Orilla del Mar del Mundo.',
      objectives: [{ type: 'kill', enemy: 'jotun_marea', count: 2, text: 'Derrotá a dos jötnar de la marea' }],
      done: 'Andvar sala el jabalí con una sonrisa. "Los barcos se quedaron sin capitán. Ahora solo falta el que los esperaba. Comé bien, que mañana es mañana."', reward: { xp: 41400, coins: coins(49, 0.5), items: [['asado_saehrimnir', 3]] } }),
    Q({ id: 'as7_surtr', giver: 'npc_valquiria_valhalla', requires: 'as6_marea', minLevel: 50, turnIn: true, hunt: true, title: 'La espada de fuego',
      offer: 'Surtr cruzó el puente. Está en el Campo de Vígrid, delante de las murallas de Asgard, esperando que los dioses se despierten para pelear la última batalla de las canciones. No hay dioses despiertos. Estás vos. Es para nivel 50.',
      text: 'Derrotá a Surtr, la Espada de Fuego, en el Campo de Vígrid (pasando Asgard) y volvé a Valhalla.',
      objectives: [{ type: 'kill', enemy: 'surtr', count: 1, text: 'Derrotá a Surtr, la Espada de Fuego' }],
      done: 'Cuando volvés, el salón está lleno: einherjar, la gente de Hrafnvik que subió por el puente, Andvar con el jabalí. Brynja te da su lanza. "En Asgard sonó una campana. Capaz que los dioses se están despertando. Capaz que no. Por las dudas, vos quedate cerca."', reward: { xp: 103600, coins: coins(50, 1) } }),
    // v3.207.0: una cacería por cada uno de los ocho jefes que se sumaron en Asgard
    Q({ id: 'asx_ratatoskr', giver: 'npc_cocinero_valhalla', requires: 'as1_bifrost', minLevel: 46, turnIn: true, hunt: true, title: 'El chismoso del fresno',
      offer: 'Una ardilla enorme baja de la copa del fresno y le cuenta a cada einherjar que el otro habló mal de él. Ya se pelearon tres mesas enteras. Subí a la Copa del Árbol Eterno y hacela callar. Es para nivel 46.',
      text: 'Derrotá a Ratatöskr en la Copa del Árbol Eterno (subiendo por Yggdrasil) y volvé con Andvar.',
      objectives: [{ type: 'kill', enemy: 'ratatoskr', count: 1, text: 'Derrotá a Ratatöskr' }],
      done: 'Andvar se ríe tan fuerte que se le cae el cucharón. "¡Por fin! Esta noche se cena en paz. Bueno, en la paz que se puede con einherjar."', reward: { xp: 86600, coins: coins(46, 1) } }),
    Q({ id: 'asx_heimdall', giver: 'npc_valquiria_valhalla', requires: 'as1_bifrost', minLevel: 46, turnIn: true, hunt: true, title: 'El guardián del puente',
      offer: 'El que cuidaba el Bifröst se despertó, pero no reconoce a nadie: toca el cuerno cada vez que alguien pisa el puente, y los einherjar salen a pelear contra cualquiera. Subí a la Torre del Vigilante y demostrale que sos digno. Es para nivel 46.',
      text: 'Derrotá a Heimdall en la Torre del Vigilante (saliendo del Puente Bifröst) y volvé con Brynja.',
      objectives: [{ type: 'kill', enemy: 'heimdall', count: 1, text: 'Derrotá a Heimdall' }],
      done: '"Si te dejó pasar, ya sabe quién sos", dice Brynja. "El cuerno no va a sonar más para nada. Va a sonar cuando tenga que sonar."', reward: { xp: 86600, coins: coins(46, 1) } }),
    Q({ id: 'asx_freyr', giver: 'npc_armera_valhalla', requires: 'as3_fenrir', minLevel: 47, turnIn: true, hunt: true, title: 'La espada que pelea sola',
      offer: 'En el Santuario de los Vanir, el señor de la cosecha soñó que venía la última batalla y se despertó con la espada en la mano. Pelea con todo lo que entra al huerto. Andá a despertarlo del todo. Es para nivel 47.',
      text: 'Derrotá a Freyr en el Santuario de los Vanir (saliendo de Vanaheim) y volvé con Hild.',
      objectives: [{ type: 'kill', enemy: 'freyr', count: 1, text: 'Derrotá a Freyr' }],
      done: 'Hild mira la espiga dorada que le traés. "Donde él pisa crece trigo. Mientras él pelee, no crece nada. Ahora va a haber pan otra vez en el salón."', reward: { xp: 92000, coins: coins(47, 1) } }),
    Q({ id: 'asx_rey_alfheim', giver: 'npc_valquiria_valhalla', requires: 'as3_fenrir', minLevel: 48, turnIn: true, hunt: true, title: 'Mil reflejos del rey',
      offer: 'El Rey de los elfos de luz cerró los puentes de cristal de Alfheim y quema con su cetro a todo el que se acerca. Dice que los dioses lo abandonaron. Andá al Palacio de la Luz y convencelo a tu manera. Es para nivel 48.',
      text: 'Derrotá al Rey de los elfos en el Palacio de la Luz (saliendo de Alfheim) y volvé con Brynja.',
      objectives: [{ type: 'kill', enemy: 'rey_alfheim', count: 1, text: 'Derrotá al Rey de los elfos' }],
      done: 'Brynja levanta el cristal de luz contra la ventana y el salón entero se ilumina. "Los elfos van a volver a abrir los puentes. Los dioses no los abandonaron: estaban dormidos, igual que todos."', reward: { xp: 97700, coins: coins(48, 1) } }),
    Q({ id: 'asx_reina_valquirias', giver: 'npc_valquiria_valhalla', requires: 'as3_fenrir', minLevel: 48, turnIn: true, hunt: true, title: 'La reina de mis hermanas',
      offer: 'Mis hermanas se fueron cuando los dioses se durmieron. La que las mandaba está en el Salón de los Caídos, detrás de Valhalla, eligiendo a cualquiera para llevárselo. No me animo a pelear con ella. Vos sí. Es para nivel 48.',
      text: 'Derrotá a la Reina de las Valquirias en el Salón de los Caídos (saliendo de Valhalla) y volvé con Brynja.',
      objectives: [{ type: 'kill', enemy: 'reina_valquirias', count: 1, text: 'Derrotá a la Reina de las Valquirias' }],
      done: 'Brynja agarra la pluma de plata con las dos manos. Por un rato no dice nada. "Me dijo algo antes de irse, ¿no? Siempre dice algo." Asentís. Ella sonríe por primera vez.', reward: { xp: 97700, coins: coins(48, 1) } }),
    Q({ id: 'asx_sindri', giver: 'npc_armera_valhalla', requires: 'as5_serpiente', minLevel: 49, turnIn: true, hunt: true, title: 'El mejor herrero',
      offer: 'Sindri, el enano que forjó los tesoros de los dioses, prendió la Gran Forja de Nidavellir y está haciendo armas para el ejército del fuego. Dice que el que le gana se queda con la forja. Yo quiero esa forja. Es para nivel 49.',
      text: 'Derrotá a Sindri en la Gran Forja Enana (saliendo de Nidavellir) y volvé con Hild.',
      objectives: [{ type: 'kill', enemy: 'sindri', count: 1, text: 'Derrotá a Sindri' }],
      done: 'Hild prueba la chispa en su yunque y el metal canta. "Ahora sí. Con esto, lo que forjo dura más que los dioses."', reward: { xp: 103600, coins: coins(49, 1) } }),
    Q({ id: 'asx_nornas', giver: 'npc_jarl_hrafnvik', requires: 'as5_serpiente', minLevel: 49, turnIn: true, hunt: true, title: 'El hilo que se corta',
      offer: 'Las tres que tejen el destino de todos se asustaron de lo que vieron en el telar y empezaron a cortar hilos. Cada hilo que cortan es una vida. Bajá a la Cámara del Destino, al lado del Pozo de Wyrd, y pará el telar. Es para nivel 49.',
      text: 'Derrotá a las tres Nornas en la Cámara del Destino (saliendo del Pozo de Wyrd) y volvé con Ragna.',
      objectives: [{ type: 'kill', enemy: 'tres_nornas', count: 1, text: 'Derrotá a las tres Nornas' }],
      done: 'Ragna enrolla el hilo dorado en la muñeca. "No sé qué vieron en el telar. Pero ahora lo van a tener que tejer de nuevo, y esta vez vos estás en la tela."', reward: { xp: 103600, coins: coins(49, 1) } }),
    Q({ id: 'asx_odin', giver: 'npc_valquiria_valhalla', requires: 'as7_surtr', minLevel: 50, turnIn: true, hunt: true, title: 'El Padre de Todos',
      offer: 'La campana despertó al dios tuerto. Se sentó en su trono y no reconoce a nadie: cree que la última batalla todavía no terminó. Subí al Trono de los Dioses y mostrale que ya pasó. Es para nivel 50.',
      text: 'Derrotá a Odín en el Trono de los Dioses (saliendo de Asgard) y volvé con Brynja.',
      objectives: [{ type: 'kill', enemy: 'odin', count: 1, text: 'Derrotá a Odín' }],
      done: 'Brynja se arrodilla cuando le contás. "Te miró con el ojo que le queda y se rió, ¿no? Así se ríe cuando alguien le gana. Hacía mil años que no se reía."', reward: { xp: 103600, coins: coins(50, 1) } }),
  ];
  S.quests = (S.quests || []).concat(quests);
})(window.Aventurs);
