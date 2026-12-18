/* ============================================================
   Aventurs — v3.190: el Reino de Nácar
   Bajo el mar, al oeste de Isla Calavera, hay un reino entero hecho
   de nácar y coral: la ciudad de los nacarinos. Hace poco empezó a
   subir desde la fosa una marea negra de tinta que vuelve locas a las
   criaturas, y la reina bajó a frenarla... y no volvió.
   Nivel 26 a 30. Se baja en la Campana del Buzo, una campana de bronce
   que la capitana del Puerto cuelga de un barco sobre el Abismo Marino.
   Tres jefes: Bastirón, el Cangrejo Fortaleza (27), Sirelda, la Reina
   Ahogada (29), y Thalvorn, la Marea Negra (30).
   El mundo trae su propio equipo (nivel 27 y nivel 30), medido con la
   vara de los niveles altos: armas +1,2 de daño promedio y armaduras
   +0,4 de defensa por nivel sobre el equipo eterno del 25.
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
  // Premios con la misma vara que todo el juego (v3.185.0): común ≈ media pieza de equipo de su
  // nivel + 8% de la experiencia del nivel; jefe ≈ una pieza + 20%; llegar a un lugar ≈ 20% + 5%.
  const PIECE = { comun: [0.5, 0.08], jefe: [1, 0.2], llegar: [0.2, 0.05] };
  const round = (n, s) => Math.round(n / s) * s;
  function premio(t, kind) {
    const [c, x] = PIECE[kind];
    return { xp: round(B.Progression.xpToNext(t) * x, 100), coins: round(gp(t, 'epic') * c, 100) };
  }

  // ============================================================
  // Lugares (abajo a la izquierda, al oeste de Isla Calavera)
  // ============================================================
  const regions = [
    { id: 'campana_nacar', name: 'Campana del Buzo', type: 'road', biome: 'coast', tier: [26, 26], connections: ['abismo_marino', 'ciudad_nacar'], distance: 1, pos: { x: 2280, y: 2420 }, labelAt: 'r', icon: '',
      description: 'Una campana de bronce del tamaño de una casa, colgada de la grúa de un barco anclado sobre el Abismo Marino. Adentro queda aire. Abajo, muy abajo, brilla algo blanco como el interior de una concha.',
      unlockConditions: LOCK(26, 'La campana baja más hondo que cualquier barco. Antes del nivel 26, el agua de allá abajo te aplastaría.'), encounter: NO_FIGHT },
    { id: 'ciudad_nacar', name: 'Ciudad de Nácar', type: 'safe', biome: 'sea', tier: [26, 26], connections: ['campana_nacar', 'bosque_kelp', 'jardines_coral'], distance: 1, pos: { x: 2240, y: 2790 }, labelAt: 'r', icon: '',
      description: 'Torres de nácar que brillan con todos los colores, puentes de coral y una burbuja de aire enorme donde vive la gente del fondo del mar. Las campanas de la ciudad suenan solas cuando pasa la corriente.',
      unlockConditions: LOCK(26), encounter: FIGHT },
    { id: 'bosque_kelp', name: 'Bosque de Algas Gigantes', type: 'combat', biome: 'sea', tier: [26, 27], connections: ['ciudad_nacar', 'ruinas_hundidas', 'fosa_tinta'], distance: 2, pos: { x: 2090, y: 2630 }, labelAt: 't', icon: '',
      description: 'Algas más altas que un campanario que se mueven todas juntas, despacio, como si respiraran. Entre los tallos pasan sombras rápidas.',
      unlockConditions: LOCK(26), encounter: FIGHT },
    { id: 'jardines_coral', name: 'Jardines de Coral', type: 'combat', biome: 'sea', tier: [26, 27], connections: ['ciudad_nacar', 'ruinas_hundidas', 'chimeneas_hirvientes'], distance: 2, pos: { x: 2260, y: 2980 }, labelAt: 'r', icon: '',
      description: 'Los jardines de la reina: coral rojo, naranja y violeta, cuidado durante siglos. Desde que llegó la tinta, algunos corales tienen dientes.',
      unlockConditions: LOCK(26), encounter: FIGHT },
    { id: 'ruinas_hundidas', name: 'Ruinas Hundidas', type: 'combat', biome: 'ruins', tier: [27, 28], connections: ['bosque_kelp', 'jardines_coral', 'torre_hundida', 'fosa_tinta', 'chimeneas_hirvientes'], distance: 2, pos: { x: 2060, y: 2840 }, labelAt: 'b', icon: '',
      description: 'Una ciudad de la superficie que se hundió hace mil años, con calles enteras, estatuas y una torre que todavía está de pie. Los nacarinos dicen que no hay que entrar en la torre.',
      unlockConditions: LOCK(27), encounter: FIGHT },
    { id: 'fosa_tinta', name: 'Fosa de la Tinta', type: 'combat', biome: 'abyss', tier: [28, 29], connections: ['bosque_kelp', 'ruinas_hundidas', 'palacio_ahogado'], distance: 2, pos: { x: 1930, y: 2500 }, labelAt: 'r', icon: '',
      description: 'Un tajo en el fondo del mar del que sale tinta negra, como humo. Adentro no se ve nada; solo las lucecitas de los peces que cazan a oscuras.',
      unlockConditions: LOCK(28), encounter: FIGHT },
    { id: 'chimeneas_hirvientes', name: 'Chimeneas Hirvientes', type: 'combat', biome: 'volcano', tier: [29, 30], connections: ['jardines_coral', 'ruinas_hundidas', 'ojo_marea'], distance: 2, pos: { x: 2060, y: 3060 }, labelAt: 'r', icon: '',
      description: 'Torres de piedra negra que escupen agua hirviendo desde el fondo del mundo. Alrededor crecen gusanos rojos y cosas que no necesitan luz para vivir.',
      unlockConditions: LOCK(29), encounter: FIGHT },
    { id: 'torre_hundida', name: 'Torre Hundida', type: 'lair', boss: 'bastiron', biome: 'ruins', tier: [27, 27], connections: ['ruinas_hundidas'], distance: 1, pos: { x: 1870, y: 2770 }, labelAt: 'r', icon: '',
      description: 'La torre de las Ruinas Hundidas no está quieta: cada tanto se mueve unos pasos. Debajo tiene patas.',
      unlockConditions: LOCK(27), encounter: NO_FIGHT, altar: null },
    { id: 'palacio_ahogado', name: 'Palacio Ahogado', type: 'lair', boss: 'reina_ahogada', biome: 'abyss', tier: [29, 29], connections: ['fosa_tinta'], distance: 1, pos: { x: 2130, y: 2430 }, labelAt: 'r', icon: '',
      description: 'El palacio de verano de la reina, en el borde de la fosa. La tinta entró por las ventanas y ahora de adentro sale un canto muy lindo y muy triste.',
      unlockConditions: LOCK(29), encounter: NO_FIGHT, altar: null },
    { id: 'ojo_marea', name: 'Ojo de la Marea', type: 'lair', boss: 'thalvorn', biome: 'abyss', tier: [30, 30], connections: ['chimeneas_hirvientes'], distance: 1, pos: { x: 1860, y: 3020 }, labelAt: 'r', icon: '',
      description: 'El lugar más hondo del mar: un remolino negro que gira al revés, hacia abajo. De ahí sube la tinta. De ahí sube algo que es la tinta.',
      unlockConditions: LOCK(30), encounter: NO_FIGHT, altar: null },
  ];
  for (const r of regions) r._source = SRC;
  S.regions = (S.regions || []).concat(regions);
  // v3.195.0: la Campana baja desde el Abismo Marino (Mar del Sur), no desde Isla Calavera
  for (const id of ['abismo_marino']) {
    const r = S.regions.find((x) => x.id === id);
    if (r && !(r.connections || []).includes('campana_nacar')) r.connections = (r.connections || []).concat('campana_nacar');
  }

  // ============================================================
  // Criaturas del fondo del mar
  // ============================================================
  const D = (o) => Object.assign({ icon: '', tameable: false, autoLoot: true, _source: SRC }, o);
  const BOSS_SPAWN = { min: 1, max: 1, weight: 1, groupable: false };
  const enemies = [
    // ---------------- el Bosque de Algas ----------------
    D({ id: 'anguila_kelp', name: 'Anguila de las algas', tier: 26, category: 'weak', family: ['beast', 'marine'], tags: ['aquatic', 'swarm'], biome: ['sea'], speed: 15, regions: ['bosque_kelp', 'fosa_tinta'], spawn: SPAWN(2, 3), ...stats(26, 'weak', { dmg: 1.05 }), skills: ['calambre', 'mordida', 'escurridizo'],
      description: 'Larga como tres hombres y verde como las algas. Se esconde entre los tallos y, cuando te muerde, te da una patada de rayo que te deja los dedos dormidos.',
      drops: [{ itemId: 'mat_piel_anguila', chance: 0.45, kind: 'own' }, { itemId: 'mat_nacar', chance: 0.25, kind: 'related' }] }),
    D({ id: 'caballito_guerra', name: 'Caballito de guerra', tier: 26, category: 'normal', family: ['beast', 'marine'], tags: ['aquatic', 'armored'], biome: ['sea'], speed: 13, regions: ['bosque_kelp', 'jardines_coral'], spawn: SPAWN(1, 2), ...stats(26, 'normal', { armor: 1 }), skills: ['embestida', 'guardia', 'manada'],
      description: 'Un caballito de mar del tamaño de un caballo, con placas de hueso en el pecho. Eran los corceles de la guardia de la reina; la tinta los volvió salvajes.',
      drops: [{ itemId: 'mat_placa_caballito', chance: 0.45, kind: 'own' }, { itemId: 'mat_nacar', chance: 0.25, kind: 'related' }] }),

    // ---------------- los Jardines de Coral ----------------
    D({ id: 'pez_globo_espina', name: 'Pez globo espinoso', tier: 26, category: 'weak', family: ['beast', 'marine'], tags: ['aquatic', 'poison'], biome: ['sea'], speed: 9, regions: ['jardines_coral'], spawn: SPAWN(2, 3), ...stats(26, 'weak', { hp: 1.1, dmg: 0.95 }), skills: ['espinas', 'venenoso', 'estallido'],
      description: 'Normalmente es del tamaño de un melón. Cuando se enoja se infla como un tonel y cada espina gotea veneno.',
      drops: [{ itemId: 'mat_espina_globo', chance: 0.45, kind: 'own' }, { itemId: 'mat_nacar', chance: 0.2, kind: 'related' }] }),
    D({ id: 'coral_carnivoro', name: 'Coral carnívoro', tier: 27, category: 'normal', family: ['plant', 'marine'], tags: ['aquatic'], biome: ['sea'], speed: 8, regions: ['jardines_coral', 'ruinas_hundidas'], spawn: SPAWN(1, 2), ...stats(27, 'normal', { hp: 1.1, dmg: 0.95 }), skills: ['agarre', 'drenar', 'regeneracion', 'acido'],
      description: 'Un coral rojo que antes adornaba los jardines. La tinta le dio hambre: abre ramas como dedos y te arrastra hacia una boca llena de pólipos.',
      drops: [{ itemId: 'mat_coral_rojo', chance: 0.5, kind: 'own' }, { itemId: 'mat_perla_negra', chance: 0.05, kind: 'related' }] }),

    // ---------------- las Ruinas Hundidas ----------------
    D({ id: 'cangrejo_ermitano', name: 'Cangrejo ermitaño', tier: 27, category: 'normal', family: ['beast', 'marine'], tags: ['aquatic', 'armored'], biome: ['sea', 'ruins'], speed: 10, regions: ['ruinas_hundidas'], spawn: SPAWN(1, 2), ...stats(27, 'normal', { armor: 2, hp: 0.95 }), skills: ['caparazon', 'agarre', 'piel_gruesa'],
      description: 'Lleva puesta una casa: una de verdad, con ventanas y todo, que sacó de las ruinas. Son las crías de lo que vive en la torre.',
      drops: [{ itemId: 'mat_pinza_ermitano', chance: 0.45, kind: 'own' }, { itemId: 'mat_nacar', chance: 0.25, kind: 'related' }] }),
    D({ id: 'guardian_nacar', name: 'Guardián de nácar', tier: 28, category: 'strong', family: ['construct'], tags: ['armored', 'magic'], biome: ['ruins', 'sea'], speed: 10, regions: ['ruinas_hundidas', 'chimeneas_hirvientes'], spawn: SPAWN(1, 1), ...stats(28, 'strong'), skills: ['constructo', 'guardia', 'destello', 'aguante'],
      description: 'Una estatua de nácar que los nacarinos pusieron a cuidar las ruinas. La tinta le entró por las grietas y ahora cuida que nadie salga.',
      drops: [{ itemId: 'mat_nacar_tallado', chance: 0.55, kind: 'own' }, { itemId: 'mat_perla_negra', chance: 0.08, kind: 'related' }] }),

    // ---------------- la Fosa de la Tinta ----------------
    D({ id: 'pez_linterna', name: 'Pez linterna abisal', tier: 28, category: 'weak', family: ['beast', 'marine'], tags: ['aquatic', 'gaze'], biome: ['abyss'], speed: 12, regions: ['fosa_tinta'], spawn: SPAWN(2, 3), ...stats(28, 'weak'), skills: ['destello', 'mordida', 'emboscada'],
      description: 'Todo boca y dientes, con una lucecita colgando sobre la frente. En la oscuridad de la fosa, la luz es lo último que ves.',
      drops: [{ itemId: 'mat_luz_linterna', chance: 0.45, kind: 'own' }, { itemId: 'mat_tinta_negra', chance: 0.25, kind: 'related' }] }),
    D({ id: 'calamar_tinta', name: 'Calamar de tinta', tier: 28, category: 'normal', family: ['beast', 'marine', 'aberration'], tags: ['aquatic'], biome: ['abyss'], speed: 13, regions: ['fosa_tinta', 'palacio_ahogado'], spawn: SPAWN(1, 2), ...stats(28, 'normal'), skills: ['nube_tinta', 'agarre', 'sumergirse'],
      description: 'Un calamar blanco con los ojos negros de tinta. Escupe nubes que te dejan ciego y te agarra mientras no ves.',
      drops: [{ itemId: 'mat_tinta_negra', chance: 0.5, kind: 'own' }, { itemId: 'mat_perla_negra', chance: 0.06, kind: 'related' }] }),
    D({ id: 'sirena_tinta', name: 'Sirena de tinta', tier: 29, category: 'normal', family: ['spirit', 'marine'], tags: ['aquatic', 'magic'], biome: ['abyss'], speed: 13, regions: ['fosa_tinta'], spawn: SPAWN(1, 2), ...stats(29, 'normal', { hp: 0.9, dmg: 1.05 }), skills: ['encantar', 'lamento', 'hechizo', 'etereo'],
      description: 'Eran las damas de la reina. Ahora la tinta les corre por las venas y cantan la misma canción que ella, la que te hace soltar el arma.',
      drops: [{ itemId: 'mat_escama_tinta', chance: 0.45, kind: 'own' }, { itemId: 'mat_perla_negra', chance: 0.08, kind: 'related' }] }),

    // ---------------- las Chimeneas Hirvientes ----------------
    D({ id: 'gusano_chimenea', name: 'Gusano de las chimeneas', tier: 29, category: 'normal', family: ['beast', 'marine'], tags: ['aquatic', 'fire'], biome: ['volcano'], speed: 11, regions: ['chimeneas_hirvientes'], spawn: SPAWN(1, 2), ...stats(29, 'normal', { hp: 1.05 }), skills: ['cuerpo_fuego', 'tragar', 'ignifugo'],
      description: 'Un tubo blanco del alto de un árbol con un penacho rojo arriba. Vive en el agua hirviendo y, cuando sale entero del tubo, quema.',
      drops: [{ itemId: 'mat_penacho_rojo', chance: 0.45, kind: 'own' }, { itemId: 'mat_tinta_negra', chance: 0.2, kind: 'related' }] }),
    D({ id: 'tortuga_brasa', name: 'Tortuga de brasa', tier: 30, category: 'strong', family: ['beast', 'marine', 'giant'], tags: ['aquatic', 'armored', 'fire', 'big'], biome: ['volcano'], speed: 8, regions: ['chimeneas_hirvientes'], spawn: SPAWN(1, 1), ...stats(30, 'strong', { hp: 1.1, dmg: 0.95 }), skills: ['caparazon', 'gigante', 'cuerpo_fuego', 'embestida'],
      description: 'Una tortuga vieja como una montaña, con el caparazón lleno de grietas que brillan rojas por adentro. Duerme sobre las chimeneas para estar calentita.',
      drops: [{ itemId: 'mat_caparazon_brasa', chance: 0.55, kind: 'own' }, { itemId: 'mat_perla_negra', chance: 0.12, kind: 'related' }] }),
    D({ id: 'hijo_marea', name: 'Hijo de la marea', tier: 30, category: 'normal', family: ['elemental', 'aberration'], tags: ['aquatic', 'ethereal'], biome: ['abyss', 'volcano'], speed: 13, regions: ['chimeneas_hirvientes'], spawn: SPAWN(1, 2), ...stats(30, 'normal', { hp: 0.9 }), skills: ['etereo', 'ola', 'nube_tinta', 'gelatinoso'],
      description: 'Agua negra con forma de persona, sin cara. Camina por el fondo dejando una estela de tinta. Si le pegás, el agua se cierra otra vez.',
      drops: [{ itemId: 'mat_tinta_negra', chance: 0.35, kind: 'related' }, { itemId: 'mat_perla_negra', chance: 0.1, kind: 'related' }] }),

    // ---------------- los tres del fondo ----------------
    D({ id: 'bastiron', name: 'Bastirón, el Cangrejo Fortaleza', tier: 27, category: 'boss', family: ['beast', 'marine', 'giant', 'legendary'], tags: ['aquatic', 'armored', 'big'], biome: ['ruins'], speed: 9, regions: ['torre_hundida'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(27, 'boss', { hp: 1.0, dmg: 0.85 }), skills: ['agarre', 'gigante', 'pisoton', 'invocar', 'enfurecer'], summons: { id: 'cangrejo_ermitano', count: 1, hp: 0.5 },
      defeatText: 'Las patas de {E} se doblan y la torre que lleva encima se apoya, por fin, en el fondo. Por las ventanas salen cangrejitos que se van corriendo.',
      description: 'Un cangrejo ermitaño tan grande que se metió adentro de una torre entera y se la puso de caparazón. Lleva mil años caminando por las ruinas y aplasta todo lo que no entra en su torre.',
      drops: [{ itemId: 'mat_pinza_bastiron', chance: 1, kind: 'own' }, { itemId: 'mat_perla_negra', chance: 0.4, kind: 'related' }, { itemId: 'martillo_bastiron', chance: 0.2, kind: 'unique' }, { itemId: 'coraza_bastiron', chance: 0.2, kind: 'unique' }] }),
    D({ id: 'reina_ahogada', name: 'Sirelda, la Reina Ahogada', tier: 29, category: 'boss', family: ['spirit', 'marine', 'legendary'], tags: ['aquatic', 'magic'], biome: ['abyss'], speed: 13, regions: ['palacio_ahogado'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(29, 'boss', { hp: 1.15, dmg: 1.15 }), skills: ['encantar', 'lamento', 'hechizo', 'ola', 'maldicion', 'invocar', 'enfurecer'], summons: { id: 'sirena_tinta', count: 1, hp: 0.5 },
      defeatText: 'La tinta se le escurre a {E} de los ojos y, por un momento, te mira como una persona. "Cuidá a mi hija", dice, y se deshace en espuma blanca.',
      description: 'La reina de Nácar bajó sola a la fosa para frenar la marea negra. La marea la tragó y la devolvió así: hermosa, ahogada y cantando para que todo el reino baje a acompañarla.',
      drops: [{ itemId: 'mat_corona_sirelda', chance: 1, kind: 'own' }, { itemId: 'mat_perla_negra', chance: 0.6, kind: 'related' }, { itemId: 'tridente_sirelda', chance: 0.2, kind: 'unique' }, { itemId: 'manto_sirelda', chance: 0.2, kind: 'unique' }] }),
    D({ id: 'thalvorn', name: 'Thalvorn, la Marea Negra', tier: 30, category: 'boss', family: ['elemental', 'aberration', 'marine', 'giant', 'legendary'], tags: ['aquatic', 'big', 'ancient'], biome: ['abyss'], speed: 11, regions: ['ojo_marea'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(30, 'boss', { hp: 1.0, dmg: 0.95 }), skills: ['nube_tinta', 'ola', 'tragar', 'gigante', 'invocar', 'enfurecer'], summons: { id: 'hijo_marea', count: 1, hp: 0.5 },
      defeatText: 'El remolino se detiene. {E} se deshace en agua clara que sube hacia la superficie, y por primera vez en meses la luz del sol llega hasta el fondo.',
      description: 'No es un animal: es la tinta misma, despierta. Una serpiente de agua negra tan larga que nadie le vio la cola. Sube desde el Ojo de la Marea para oscurecer el mar entero, y después, la tierra.',
      drops: [{ itemId: 'mat_corazon_marea', chance: 1, kind: 'own' }, { itemId: 'mat_perla_negra', chance: 0.8, kind: 'related' }, { itemId: 'espada_marea', chance: 0.2, kind: 'unique' }, { itemId: 'escamas_marea', chance: 0.2, kind: 'unique' }] }),
  ];
  for (const e of enemies) for (const d of e.drops || []) d.source = SRC;
  S.enemies = (S.enemies || []).concat(enemies);

  // ============================================================
  // Objetos
  // ============================================================
  const M = (id, name, t, rarity, description, tint, ownOf) => ({ id, name, type: 'item', subtype: 'material', rarity, value: val(t, rarity), weight: 0, stack: 99, description, tint, ownOf, _src: SRC });
  const items = [
    M('mat_piel_anguila', 'Piel de anguila', 26, 'uncommon', 'Verde y resbalosa. Si la frotás, chispea.', { b: '#3e6a3a', c: '#c8f070' }, 'anguila_kelp'),
    M('mat_placa_caballito', 'Placa de caballito', 26, 'uncommon', 'Una placa de hueso con forma de escudo chiquito. Los nacarinos hacen armaduras con estas.', { b: '#c0a070', c: '#f0e0c0' }, 'caballito_guerra'),
    M('mat_espina_globo', 'Espina de pez globo', 26, 'uncommon', 'Larga como un dedo. La punta todavía tiene veneno: agarrala del otro lado.', { b: '#d0c070', c: '#70a040' }, 'pez_globo_espina'),
    M('mat_coral_rojo', 'Coral rojo', 27, 'rare', 'Una rama de coral rojo vivo. Si la dejás en agua, sigue creciendo.', { b: '#c03a3a', c: '#ff9a8a' }, 'coral_carnivoro'),
    M('mat_pinza_ermitano', 'Pinza de ermitaño', 27, 'uncommon', 'Dura como una piedra. Todavía se cierra sola si le tocás la parte de adentro.', { t: '#c06a3a', r: '#f0b080' }, 'cangrejo_ermitano'),
    M('mat_nacar_tallado', 'Nácar tallado', 28, 'rare', 'Un pedazo de estatua de nácar, con un dibujo que ya nadie sabe leer.', { b: '#e8e0f0', c: '#a0c8e0' }, 'guardian_nacar'),
    M('mat_luz_linterna', 'Luz de pez linterna', 28, 'uncommon', 'Una bolita que sigue brillando aunque el pez ya no esté. Sirve de farol.', { b: '#203040', c: '#a0f0ff' }, 'pez_linterna'),
    M('mat_tinta_negra', 'Tinta negra', 28, 'rare', 'Tinta espesa de la marea. Se mueve sola dentro del frasco, como si buscara salir.', { b: '#0e0e18', c: '#4a4a80' }, 'calamar_tinta'),
    M('mat_escama_tinta', 'Escama de sirena de tinta', 29, 'rare', 'Una escama negra con borde de plata. Si la acercás al oído, se oye un canto lejano.', { b: '#1e2a3a', c: '#c0d0e0' }, 'sirena_tinta'),
    M('mat_penacho_rojo', 'Penacho rojo', 29, 'uncommon', 'Las plumitas rojas del gusano de las chimeneas. Están calientes aunque las saques del agua.', { b: '#d03020', c: '#ffc0a0' }, 'gusano_chimenea'),
    M('mat_caparazon_brasa', 'Caparazón de brasa', 30, 'rare', 'Un pedazo de caparazón con grietas que brillan rojas. Calienta la mochila entera.', { t: '#3a2a20', r: '#ff6a20' }, 'tortuga_brasa'),
    M('mat_nacar', 'Nácar', 26, 'uncommon', 'Lo de adentro de una concha: blanco, liso, con todos los colores cuando lo movés. En el reino del fondo, con esto se hace todo.', { b: '#f0ecf4', c: '#b0d0f0' }),
    M('mat_perla_negra', 'Perla negra', 28, 'epic', 'Una perla del tamaño de un puño, negra como la tinta. Adentro se mueve algo, como una tormenta chiquita.', { b: '#14141e', c: '#8a8ac0' }),
    M('mat_pinza_bastiron', 'Pinza de Bastirón', 27, 'legendary', 'Una pinza del tamaño de una puerta. Con ella Bastirón partía columnas de piedra.', { t: '#a04a2a', c: '#f0c090', r: '#5a2a1a' }, 'bastiron'),
    M('mat_corona_sirelda', 'Corona de Sirelda', 29, 'legendary', 'La corona de la reina, de nácar y perlas negras. Todavía huele a mar limpio.', { b: '#e8e0f0', c: '#2a2a40' }, 'reina_ahogada'),
    M('mat_corazon_marea', 'Corazón de la marea', 30, 'legendary', 'Una gota de agua negra del tamaño de una cabeza, que no se derrama. Adentro late algo.', { b: '#0a0a14', c: '#40a0c0' }, 'thalvorn'),
  ];
  for (const it of items) { if (!it.tint) delete it.tint; if (!it.ownOf) delete it.ownOf; }
  items.push(
    { id: 'pan_alga', name: 'Pan de algas', type: 'item', subtype: 'food', icon: '', rarity: 'uncommon', value: 80, weight: 1, stack: 10, foodValue: 12, description: 'Verde, salado y sorprendentemente rico. Los nacarinos lo hornean en las chimeneas del fondo.', _src: SRC },
  );
  S.items = (S.items || []).concat(items);

  // --- armas y armaduras ---
  // Vara (v3.187.0): sobre el equipo eterno del 25, +1,2 de daño promedio y +0,4 de defensa por nivel.
  // Nácar (nivel 27): espada 7d8+5, placa 15. Abisal (nivel 30): espada 7d8+9, placa 16.
  const W = (o) => Object.assign({ type: 'weapon', icon: '', magic: false, alto: true, _source: SRC }, o);
  const weapons = [
    // Doro, en la Ciudad de Nácar (nivel 27)
    W({ id: 'espada_nacar', name: 'Espada de nácar', damage: '7d8+5', weight: 3, tier: 27, rarity: 'epic', value: gp(27, 'epic'), description: 'Una hoja blanca que brilla con todos los colores. Bajo el agua no se oxida, y arriba tampoco.' }),
    W({ id: 'hacha_nacar', name: 'Hacha de nácar', damage: '7d10+2', weight: 6, tier: 27, rarity: 'epic', value: gp(27, 'epic'), description: 'La usan los leñadores del Bosque de Algas. Corta tallos gruesos como torres de un golpe.' }),
    W({ id: 'martillo_nacar', name: 'Martillo de coral', damage: '8d8+4', weight: 8, tier: 27, rarity: 'epic', value: gp(27, 'epic'), description: 'Un bloque de coral rojo petrificado en un mango de hueso. Pesa como una roca y pega como dos.' }),
    W({ id: 'lanza_nacar', name: 'Lanza de la guardia', damage: '7d8+6', weight: 5, tier: 27, rarity: 'epic', value: gp(27, 'epic'), description: 'La lanza de la guardia de la reina, con punta de espina de pez globo.', statusEffect: { type: 'poison', chance: 0.15, turns: 3, value: 7 } }),
    W({ id: 'arco_nacar', name: 'Arco de ballena', damage: '7d8+4', weight: 2, tier: 27, rarity: 'epic', value: gp(27, 'epic'), description: 'Hecho con una costilla de ballena. Las flechas atraviesan el agua como si fuera aire.' }),
    W({ id: 'daga_nacar', name: 'Daga de anguila', damage: '7d6+8', weight: 1, tier: 27, rarity: 'epic', value: gp(27, 'epic'), description: 'El mango está forrado con piel de anguila: cuando cortás, chispea.', statusEffect: { type: 'shock', chance: 0.15, turns: 1, value: 6 } }),
    W({ id: 'baston_nacar', name: 'Bastón de la corriente', damage: '7d6+7', weight: 2, tier: 27, rarity: 'epic', magic: true, value: gp(27, 'epic'), description: 'Un bastón de coral blanco con una perla en la punta. Cuando lanzás un hechizo, se oye el mar.', tint: { c: '#e0f0ff', g: '#80c0e0' } }),
    // Doro, para los que ya bajaron hasta el fondo (nivel 30)
    W({ id: 'espada_abisal', name: 'Espada abisal', damage: '7d8+9', weight: 3, tier: 30, rarity: 'epic', value: gp(30, 'epic'), description: 'Forjada en las Chimeneas Hirvientes con nácar y caparazón de brasa. La hoja es negra y el filo brilla rojo.' }),
    W({ id: 'hacha_abisal', name: 'Hacha abisal', damage: '7d10+6', weight: 6, tier: 30, rarity: 'epic', value: gp(30, 'epic'), description: 'Un hacha de dos filos templada en agua hirviendo del fondo del mundo.' }),
    W({ id: 'martillo_abisal', name: 'Martillo abisal', damage: '8d8+8', weight: 8, tier: 30, rarity: 'epic', value: gp(30, 'epic'), description: 'Un pedazo de chimenea con mango. Cuando pega, suelta vapor.' }),
    W({ id: 'lanza_abisal', name: 'Lanza abisal', damage: '7d8+10', weight: 5, tier: 30, rarity: 'epic', value: gp(30, 'epic'), description: 'Larga y negra, con la punta de nácar tallado. Los guardianes de las ruinas tenían una igual.' }),
    W({ id: 'arco_abisal', name: 'Arco abisal', damage: '7d8+8', weight: 2, tier: 30, rarity: 'epic', value: gp(30, 'epic'), description: 'La cuerda es un tendón de calamar de tinta. No hace ruido al disparar.' }),
    W({ id: 'daga_abisal', name: 'Daga abisal', damage: '7d6+12', weight: 1, tier: 30, rarity: 'epic', value: gp(30, 'epic'), description: 'Fina como una espina y con una lucecita de pez linterna en el pomo.', statusEffect: { type: 'blind', chance: 0.15, turns: 2, value: 0 } }),
    W({ id: 'baston_abisal', name: 'Bastón abisal', damage: '7d6+11', weight: 2, tier: 30, rarity: 'epic', magic: true, value: gp(30, 'epic'), description: 'Tiene en la punta una perla negra encerrada en nácar. La tormenta de adentro te ayuda con los hechizos.', tint: { c: '#a0a0e0', g: '#5050a0' } }),
    // de los tres del fondo
    W({ id: 'martillo_bastiron', name: 'Martillo de Bastirón', damage: '8d8+9', weight: 9, tier: 27, rarity: 'legendary', value: gp(27, 'legendary'), bane: { families: ['construct'], bonus: 5, label: 'Rompetorres' }, description: 'Una pinza de Bastirón con mango de mástil. Partía columnas: contra lo que está hecho de piedra o metal pega más fuerte.' }),
    W({ id: 'tridente_sirelda', name: 'Tridente de Sirelda', damage: '8d8+9', weight: 5, tier: 29, rarity: 'legendary', value: gp(29, 'legendary'), description: 'El tridente de la reina de Nácar. Al girarlo se oye su canto, y al que pincha lo deja un momento sin fuerzas.', statusEffect: { type: 'shock', chance: 0.25, turns: 1, value: 8 }, tint: { c: '#f0ecf4', g: '#80c0e0' } }),
    W({ id: 'espada_marea', name: 'Espada de la Marea', damage: '8d8+10', weight: 3, tier: 30, rarity: 'legendary', value: gp(30, 'legendary'), description: 'Una espada de agua negra que no se derrama. Los que corta quedan un momento ciegos, como bajo la tinta.', statusEffect: { type: 'blind', chance: 0.3, turns: 2, value: 0 }, tint: { m: '#10141e', c: '#60b0d0', g: '#2a6a8a' } }),
  ];
  S.weapons = (S.weapons || []).concat(weapons);
  const R = (o) => Object.assign({ type: 'armor', icon: '', magic: false, alto: true, _source: SRC }, o);
  const armors = [
    R({ id: 'placa_nacar', name: 'Placa de nácar', defense: 15, dodge: 2, weight: 7, tier: 27, rarity: 'epic', value: gp(27, 'epic', 'armor'), description: 'Placas de caballito de guerra cubiertas de nácar. Los golpes resbalan como el agua.' }),
    R({ id: 'malla_nacar', name: 'Escamas de anguila', defense: 13, dodge: 4, weight: 4, tier: 27, rarity: 'epic', value: gp(27, 'epic', 'armor'), description: 'Piel de anguila con escamas cosidas. Liviana, verde y un poco chispeante.' }),
    R({ id: 'manto_nacar', name: 'Manto de la corriente', defense: 11, dodge: 6, weight: 1, tier: 27, rarity: 'epic', magic: true, mana: 34, value: gp(27, 'epic', 'armor'), description: 'Tejido con algas finas por las tejedoras de la ciudad. Se mueve solo, como si siempre estuviera bajo el agua.' }),
    R({ id: 'placa_abisal', name: 'Placa abisal', defense: 16, dodge: 2, weight: 7, tier: 30, rarity: 'epic', value: gp(30, 'epic', 'armor'), description: 'Caparazón de tortuga de brasa forjado con nácar. Por las juntas se ve un brillo rojo.' }),
    R({ id: 'malla_abisal', name: 'Malla abisal', defense: 14, dodge: 4, weight: 4, tier: 30, rarity: 'epic', value: gp(30, 'epic', 'armor'), description: 'Anillitos de nácar negro. No suena al caminar.' }),
    R({ id: 'manto_abisal', name: 'Manto abisal', defense: 12, dodge: 6, weight: 1, tier: 30, rarity: 'epic', magic: true, mana: 36, value: gp(30, 'epic', 'armor'), description: 'Negro como el fondo del mar y bordado con lucecitas de pez linterna.' }),
    R({ id: 'coraza_bastiron', name: 'Coraza de Bastirón', defense: 16, dodge: 1, weight: 8, tier: 27, rarity: 'legendary', value: gp(27, 'legendary', 'armor'), description: 'Un pedazo del caparazón de Bastirón, todavía con una ventanita de la torre. Nada la abolla.' }),
    R({ id: 'manto_sirelda', name: 'Manto de Sirelda', defense: 13, dodge: 7, weight: 1, tier: 29, rarity: 'legendary', magic: true, mana: 42, value: gp(29, 'legendary', 'armor'), description: 'El manto de la reina, blanco con perlas negras. Cuando lo llevás puesto, el agua y el aire te abren paso.' }),
    R({ id: 'escamas_marea', name: 'Escamas de la Marea', defense: 17, dodge: 3, weight: 6, tier: 30, rarity: 'legendary', value: gp(30, 'legendary', 'armor'), description: 'Escamas de agua negra que se endurecen donde te van a pegar, y se ablandan para que te muevas.' }),
  ];
  S.armors = (S.armors || []).concat(armors);

  // ============================================================
  // Gente de la Ciudad de Nácar
  // ============================================================
  const npcs = [
    { id: 'npc_regente_nacar', name: 'Maelis la regente', role: 'sage', roleName: 'Princesa de Nácar', region: 'ciudad_nacar', look: 'sage', icon: '', sprite: '', services: {},
      dialog: ['Mi madre bajó a la fosa a frenar la tinta. Dijo que volvía antes de la marea alta. Hace tres mareas.', 'Los de arriba creen que el mar es agua y nada más. Acá abajo hay una ciudad que tiene más años que todos sus reinos.', 'Si oís un canto en la fosa, no lo sigas. Por más lindo que sea. Sobre todo si es lindo.'],
      sells: ['pocion_curacion_suprema', 'pocion_curacion_divina', 'antidoto', 'venda_limpia', 'pocion_purificadora', 'pocion_mana_suprema', 'pocion_mana_divina', 'elixir_vida', 'linterna'] },
    { id: 'npc_herrero_nacar', name: 'Doro el forjador', role: 'blacksmith', roleName: 'Forjador de nácar', region: 'ciudad_nacar', look: 'blacksmith', icon: '', sprite: '', services: {},
      dialog: ['¿Fuego bajo el agua? Claro que no. Forjo en las chimeneas del fondo, donde el agua hierve sola.', 'El nácar es más duro que el acero si sabés trabajarlo. Y más lindo, que también importa.', 'Las perlas negras no son perlas. Son tinta que se endureció. No me gusta cómo se mueven.'],
      sells: ['gema_temple', 'espada_nacar', 'hacha_nacar', 'martillo_nacar', 'lanza_nacar', 'arco_nacar', 'daga_nacar', 'placa_nacar', 'malla_nacar',
        'espada_abisal', 'hacha_abisal', 'martillo_abisal', 'lanza_abisal', 'arco_abisal', 'daga_abisal', 'placa_abisal', 'malla_abisal'] },
    { id: 'npc_posadera_nacar', name: 'Mirta la posadera', role: 'tavernkeeper', roleName: 'Posadera de la burbuja', region: 'ciudad_nacar', look: 'merchant', icon: '', sprite: '', services: { restCost: 700 },
      dialog: ['Bienvenido a la burbuja. Respirá tranquilo, que acá el aire es gratis. La cama no.', 'Antes venían cantantes del palacio todas las noches. Ahora el único canto viene de la fosa, y nadie quiere escucharlo.', 'Probá el pan de algas. Los de arriba ponen cara rara, y después piden otro.'],
      sells: ['pan_alga', 'carne_cruda', 'semillas', 'hierba_vida', 'pocion_curacion_mayor', 'antidoto', 'venda_limpia', 'pocion_purificadora', 'pocion_curacion_suprema', 'baston_nacar', 'manto_nacar', 'baston_abisal', 'manto_abisal'], crafts: ['alchemy'] },
  ];
  for (const n of npcs) n._source = SRC;
  S.npcs = (S.npcs || []).concat(npcs);

  // ============================================================
  // Misiones (van aparte de la historia principal)
  // ============================================================
  const quests = [
    { id: 'nc1_campana', giver: 'npc_capitana_puerto', requires: 'ic5_tsunagor', minLevel: 26, title: 'Lo que sube en las redes',
      offer: 'Desde hace un tiempo las redes de mis pescadores salen negras, llenas de tinta... y con perlas adentro. Perlas negras, grandes como un puño. Oru, la herrera de la Muralla, dice que abajo, bien abajo, hay luz, y me armó una campana de bronce para bajar. La colgamos de un barco anclado sobre el Abismo Marino. Yo no me animo. ¿Vos?',
      text: 'Irena te pide bajar en la Campana del Buzo (desde un barco anclado sobre el Abismo Marino) y ver qué hay en el fondo del mar.',
      objectives: [{ type: 'visit', region: 'ciudad_nacar', text: 'Llegá a la Ciudad de Nácar' }],
      done: 'La campana se apoya en el fondo con un golpe suave. Delante tuyo hay torres blancas que brillan con todos los colores y una burbuja de aire enorme. Una chica con una corona chiquita te mira: "Un visitante de arriba. Justo cuando más los necesitamos."', reward: premio(26, 'llegar') },
    { id: 'nc2_caballitos', giver: 'npc_regente_nacar', requires: 'nc1_campana', minLevel: 26, turnIn: true, title: 'Los corceles de la guardia',
      offer: 'Los caballitos de guerra eran los corceles de nuestra guardia. Desde que subió la tinta se volvieron salvajes y atacan a cualquiera en el Bosque de Algas y en los Jardines. No quiero lastimarlos... pero no nos dejan salir.',
      text: 'Maelis quiere que derrotes a cuatro caballitos de guerra.',
      objectives: [{ type: 'kill', enemy: 'caballito_guerra', count: 4, text: 'Derrotá a cuatro caballitos de guerra' }],
      done: '"Tenían tinta en los ojos. Toda la tinta viene de la fosa... y la fosa es adonde fue mi madre."', reward: premio(26, 'comun') },
    { id: 'nc3_perlas', giver: 'npc_herrero_nacar', requires: 'nc2_caballitos', minLevel: 27, turnIn: true, title: 'Perlas que se mueven',
      offer: 'Las perlas negras que suben en las redes de los de arriba no son perlas: son tinta endurecida. Las sueltan las criaturas grandes. Traeme dos y te digo de dónde vienen.',
      text: 'Doro necesita dos perlas negras. Las sueltan los corales carnívoros, los guardianes de nácar, los calamares, las sirenas y las tortugas de brasa.',
      objectives: [{ type: 'collect', item: 'mat_perla_negra', count: 2, text: 'Conseguí dos perlas negras' }],
      done: 'Doro parte una perla con el martillo y la tinta de adentro se arrastra sola hacia el oeste. "Hacia la torre. Algo en la Torre Hundida está juntando tinta."', reward: premio(27, 'comun') },
    { id: 'nc4_bastiron', giver: 'npc_regente_nacar', requires: 'nc3_perlas', minLevel: 27, turnIn: true, hunt: true, title: 'La torre que camina',
      offer: 'En las Ruinas Hundidas hay una torre que camina. Es Bastirón, un cangrejo tan viejo como la ciudad: siempre fue tranquilo. Ahora la tinta lo enloqueció y está aplastando las ruinas para llegar hasta nosotros. Es para nivel 27.',
      text: 'Derrotá a Bastirón, el Cangrejo Fortaleza, en la Torre Hundida (saliendo de las Ruinas Hundidas) y volvé con Maelis.',
      objectives: [{ type: 'kill', enemy: 'bastiron', count: 1, text: 'Derrotá a Bastirón, el Cangrejo Fortaleza' }],
      done: 'Maelis mira la torre quieta desde lejos. "Ese cangrejo me llevaba en la torre cuando era chica. Gracias por no dejarlo sufrir más."', reward: premio(27, 'jefe') },
    { id: 'nc5_tinta', giver: 'npc_posadera_nacar', requires: 'nc4_bastiron', minLevel: 28, turnIn: true, title: 'Nubes en la fosa',
      offer: 'Los calamares de tinta salen de la fosa y le tiran nubes negras a cualquiera que se acerque. Los cazadores ya no se animan a bajar, y sin cazadores no hay pescado en la olla. Espantá a unos cuantos.',
      text: 'Mirta quiere que derrotes a tres calamares de tinta en la Fosa de la Tinta.',
      objectives: [{ type: 'kill', enemy: 'calamar_tinta', count: 3, text: 'Derrotá a tres calamares de tinta' }],
      done: '"Volvieron los cazadores. Uno dice que en el fondo de la fosa, en el palacio de verano, se oye cantar a la reina. Yo no se lo voy a decir a Maelis. Decíselo vos."', reward: premio(28, 'comun') },
    { id: 'nc6_reina', giver: 'npc_regente_nacar', requires: 'nc5_tinta', minLevel: 29, turnIn: true, hunt: true, title: 'El canto del palacio',
      offer: 'Ya sé que canta. La oigo de noche. No es ella: es la tinta usando su voz. Bajá al Palacio Ahogado, en el borde de la fosa, y liberala. No dejes que te cante: si te canta, no vuelvas a mirarla a los ojos. Es para nivel 29.',
      text: 'Derrotá a Sirelda, la Reina Ahogada, en el Palacio Ahogado (saliendo de la Fosa de la Tinta) y volvé con Maelis.',
      objectives: [{ type: 'kill', enemy: 'reina_ahogada', count: 1, text: 'Derrotá a Sirelda, la Reina Ahogada' }],
      done: 'Maelis recibe la corona sin decir nada. Se la pone. Le queda grande. "Entonces ahora soy la reina. Y la reina va a terminar lo que empezó su madre."', reward: premio(29, 'jefe') },
    { id: 'nc7_marea', giver: 'npc_regente_nacar', requires: 'nc6_reina', minLevel: 30, turnIn: true, hunt: true, title: 'La Marea Negra',
      offer: 'Mi madre lo vio antes de que la tragara: la tinta no es una cosa, es alguien. Thalvorn, la Marea Negra, sube desde el Ojo de la Marea, pasando las Chimeneas Hirvientes. Si llega a la superficie, el mar de ustedes también se va a volver negro. Es para nivel 30.',
      text: 'Derrotá a Thalvorn, la Marea Negra, en el Ojo de la Marea (pasando las Chimeneas Hirvientes) y volvé a la Ciudad de Nácar.',
      objectives: [{ type: 'kill', enemy: 'thalvorn', count: 1, text: 'Derrotá a Thalvorn, la Marea Negra' }],
      done: 'Cuando volvés, la ciudad entera suena: todas las campanas al mismo tiempo. Maelis, con la corona de su madre, te espera en la puerta. Arriba, muy arriba, se ve el sol por primera vez desde el fondo del mar.', reward: premio(30, 'jefe') },
  ];
  for (const q of quests) q._source = SRC;
  S.quests = (S.quests || []).concat(quests);
})(window.Aventurs);
