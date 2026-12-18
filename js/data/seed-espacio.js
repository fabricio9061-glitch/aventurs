/* ============================================================
   Aventurs — v3.211.0: el Espacio entero
   Pedido de Anibal: terminar el Espacio que dejó dibujado ChatGPT
   (docs/espacio/README.md). Los 28 lugares con candado pasan a ser jugables.

   Desde la Luna Rota salen cinco sectores; cada uno termina en una guarida
   con una sola entrada:
     La Infestación (22-23) ... Nido parasitario ...... Reina del Enjambre
     Marte (22-24) ............ Trono de Marte ........ Emperador marciano
     La Cacería (23-24) ....... Templo del Cazador .... Cazador Primordial
     La Colmena (23-25) ....... Núcleo de la Colmena .. La Mente Colmena (ya estaba)
     La Anomalía (24-25) ...... El Ojo del Universo ... El que mira desde afuera

   La Luna Rota ya no lleva directo a la Nave Nodriza: se llega por el
   Puerto orbital y la Torre de enlace, o por el Campo de drones y los Criaderos.
   ============================================================ */

(function (A) {
  'use strict';
  const S = A.Seed = A.Seed || {};
  const B = A.Balance;
  const SRC = 'v3211';

  function stats(tier, cat, prof) {
    const s = B.enemyStats(tier, cat, prof || {});
    return { health: s.health, damage: s.damage, armor: s.armor, attack: s.attack, difficulty: s.difficulty };
  }
  const val = (t, r) => B.Economy.materialValue(t, r);
  const gp = (t, r, k) => B.Economy.gearPrice(t, r, k);
  const SPAWN = (min, max) => ({ min, max, weight: 1, groupable: true });
  const BOSS_SPAWN = { min: 1, max: 1, weight: 1, groupable: false };
  const NO_FIGHT = { minEnemies: 0, maxEnemies: 0, allowMixed: false, spawnWeights: { weak: 0, normal: 0, strong: 0, boss: 0 } };
  const FIGHT = { minEnemies: 1, maxEnemies: 3, allowMixed: true, spawnWeights: { weak: 25, normal: 50, strong: 25, boss: 0 } };
  const find = (list, id) => (S[list] || []).find((x) => x.id === id);
  const D = (o) => Object.assign({ icon: '', tameable: false, autoLoot: true, biome: ['space'], _source: SRC }, o);
  const W = (o) => Object.assign({ type: 'weapon', icon: '', magic: false, _source: SRC }, o);
  const R = (o) => Object.assign({ type: 'armor', icon: '', magic: false, _source: SRC }, o);
  const M = (id, name, t, rarity, description, tint, ownOf) => ({ id, name, type: 'item', subtype: 'material', rarity, value: val(t, rarity), weight: 0, stack: 99, description, tint, ownOf, _src: SRC });

  // ---------- los lugares: [id, nombre, nivel, salidas, descripción] ----------
  // (la posición real la pone el mapa del Espacio; estas son de respaldo)
  const ZONES = [
    // La Infestación
    ['estacion_abandonada', 'Estación abandonada', [22, 22], ['luna_rota', 'hangar_ruinas', 'conductos_ventilacion'], 'Una estación de investigación a la deriva. Las luces de emergencia todavía titilan y en las paredes hay arañazos de adentro para afuera.'],
    ['hangar_ruinas', 'Hangar en ruinas', [22, 23], ['estacion_abandonada', 'laboratorio_contaminado'], 'Naves de carga partidas al medio. Algo hizo nido entre los motores y no le gusta que lo despierten.'],
    ['conductos_ventilacion', 'Conductos de ventilación', [22, 23], ['estacion_abandonada', 'laboratorio_contaminado'], 'Túneles de metal donde hay que ir agachado. Se oye algo que se arrastra justo del otro lado de la chapa.'],
    ['laboratorio_contaminado', 'Laboratorio contaminado', [23, 23], ['hangar_ruinas', 'conductos_ventilacion', 'camara_huevos'], 'Frascos rotos, un líquido verde que se mueve solo y una pizarra que dice "NO ABRIR" con letras temblorosas.'],
    ['camara_huevos', 'Cámara de huevos', [23, 23], ['laboratorio_contaminado', 'nido_parasitario'], 'Cientos de huevos pegados al techo, tibios y transparentes. Adentro, algo se da vuelta cuando pasás.'],
    // La Colmena
    ['puerto_orbital', 'Puerto orbital', [23, 24], ['luna_rota', 'torre_enlace'], 'Un muelle para naves grises. Los alienígenas descargan cajas que zumban y no miran a los costados.'],
    ['campo_drones', 'Campo de drones', [23, 24], ['luna_rota', 'criaderos'], 'Miles de drones flotando en fila, quietos, esperando una orden. Si uno te ve, te ven todos.'],
    ['torre_enlace', 'Torre de enlace', [24, 24], ['puerto_orbital', 'nave_nodriza'], 'Una antena del tamaño de una montaña. Por acá habla la Colmena con todos sus hijos, y el zumbido se te mete en la cabeza.'],
    ['criaderos', 'Criaderos', [24, 24], ['campo_drones', 'nave_nodriza'], 'Tanques llenos de larvas que crecen a la vista. Los soldados de la colmena cuidan cada uno como si fuera un tesoro.'],
    // La Cacería
    ['planeta_caceria', 'Planeta de la Cacería', [23, 23], ['luna_rota', 'selva_cristal', 'barranco_huesos'], 'Un planeta salvaje que alguien usa de coto de caza. Hay trampas escondidas y huellas que no son de animales.'],
    ['selva_cristal', 'Selva de cristal', [23, 24], ['planeta_caceria', 'cementerio_trofeos'], 'Árboles de cristal que suenan como campanas con el viento. Entre los reflejos, algo con muchos colmillos te sigue.'],
    ['barranco_huesos', 'Barranco de huesos', [23, 24], ['planeta_caceria', 'altar_sangre'], 'Una grieta llena de esqueletos de bestias enormes. Todos tienen la misma marca: tres cortes en el cráneo.'],
    ['cementerio_trofeos', 'Cementerio de Trofeos', [24, 24], ['selva_cristal', 'altar_sangre'], 'Cráneos de mil mundos colgados de lanzas. Hay un lugar vacío con tu altura justa.'],
    ['altar_sangre', 'Altar de sangre', [24, 24], ['barranco_huesos', 'cementerio_trofeos', 'templo_cazador'], 'Una piedra negra manchada donde los cazadores ofrecen su mejor presa. Todavía está húmeda.'],
    // La Anomalía
    ['observatorio_abandonado', 'Observatorio abandonado', [24, 24], ['luna_rota', 'estacion_cuarentena', 'senal_perdida'], 'Un telescopio gigante apuntando a un lugar del cielo donde no hay nada. Los que miraban por él se fueron sin cerrar la puerta.'],
    ['estacion_cuarentena', 'Estación de cuarentena', [24, 25], ['observatorio_abandonado', 'eclipse_perpetuo'], 'Puertas selladas desde afuera y carteles de peligro. Adentro, los relojes marcan horas distintas.'],
    ['senal_perdida', 'Señal perdida', [24, 25], ['observatorio_abandonado', 'fragmento_realidad'], 'Una baliza repite un mensaje de auxilio... con tu voz, y con cosas que todavía no dijiste.'],
    ['eclipse_perpetuo', 'Eclipse perpetuo', [25, 25], ['estacion_cuarentena', 'fragmento_realidad'], 'Un sol tapado para siempre por una luna que no está. Las sombras van para el lado equivocado.'],
    ['fragmento_realidad', 'Fragmento de realidad', [25, 25], ['eclipse_perpetuo', 'senal_perdida', 'ojo_del_universo'], 'Un pedazo de mundo flotando suelto: medio bosque, media ciudad, medio mar, todo pegado sin sentido.'],
    // Marte
    ['orbita_marte', 'Órbita de Marte', [22, 23], ['luna_rota', 'colonia_ares', 'canales_marte'], 'Satélites rojos con antenas de cobre dan vueltas al planeta. Los marcianos vigilan quién llega.'],
    ['colonia_ares', 'Colonia Ares', [22, 23], ['orbita_marte', 'minas_fobos'], 'Cúpulas de vidrio sobre la arena roja. Los soldados marcianos patrullan con armas que hacen "piu".'],
    ['canales_marte', 'Canales de Marte', [23, 23], ['orbita_marte', 'ciudad_marciana'], 'Canales rectos de agua roja que cruzan el desierto. Algo largo nada debajo y deja burbujas.'],
    ['minas_fobos', 'Minas de Fobos', [23, 24], ['colonia_ares', 'ciudad_marciana'], 'Túneles en la luna chica de Marte. Los mineros se volvieron raros de tanto respirar polvo de cristal.'],
    ['ciudad_marciana', 'Ciudad marciana', [24, 24], ['minas_fobos', 'canales_marte', 'trono_marte'], 'Torres doradas con forma de cohete y la guardia del emperador en cada esquina.'],
  ];
  // ---------- las guaridas: [id, nombre, jefe, nivel, entrada, descripción] ----------
  const LAIRS = [
    ['nido_parasitario', 'Nido parasitario', 'reina_enjambre', 23, 'camara_huevos', 'Una cueva de carne y metal que late. En el fondo, la madre de todos los parásitos abre los ojos.'],
    ['templo_cazador', 'Templo del Cazador', 'cazador_primordial', 24, 'altar_sangre', 'Un templo de piedra sin techo, con trofeos hasta el cielo. El primer cazador te estaba esperando: sos la presa que eligió.'],
    ['ojo_del_universo', 'El Ojo del Universo', 'ojo_universo', 25, 'fragmento_realidad', 'Al borde de todo hay un ojo más grande que un mundo. No te mira: te lee.'],
    ['trono_marte', 'Trono de Marte', 'emperador_marciano', 24, 'ciudad_marciana', 'Un salón dorado en la punta de la ciudad. El emperador de Marte no se levanta del trono para nadie... salvo para vos.'],
  ];

  const regions = ZONES.map(([id, name, tier, connections, description], i) => ({
    id, name, type: 'combat', biome: 'space', tier, connections, description, distance: 2, icon: '', labelAt: 'b',
    encounter: Object.assign({}, FIGHT), unlockConditions: { minLevel: tier[0] }, pos: { x: 3500 + (i % 6) * 60, y: 300 + Math.floor(i / 6) * 120 }, _source: SRC,
  })).concat(LAIRS.map(([id, name, boss, tier, from, description], i) => ({
    id, name, type: 'lair', boss, biome: 'space', tier: [tier, tier], connections: [from], description, distance: 1, icon: '', labelAt: 't',
    encounter: NO_FIGHT, altar: null, unlockConditions: { minLevel: tier }, pos: { x: 3500 + i * 90, y: 900 }, _source: SRC,
  })));
  S.regions = (S.regions || []).concat(regions);

  // la Luna Rota abre los cinco sectores; la Nave Nodriza se alcanza por la Colmena
  const luna = find('regions', 'luna_rota');
  if (luna) luna.connections = ['camino_estrellas', 'estacion_abandonada', 'planeta_caceria', 'puerto_orbital', 'campo_drones', 'observatorio_abandonado', 'orbita_marte'];
  const nave = find('regions', 'nave_nodriza');
  if (nave) nave.connections = ['torre_enlace', 'criaderos', 'nucleo_colmena'];

  // ---------- criaturas nuevas ----------
  const enemies = [
    // La Infestación
    D({ id: 'parasito_estelar', name: 'Parásito estelar', tier: 22, category: 'weak', family: ['beast', 'insect', 'alien'], tags: ['acid'], speed: 15, regions: ['estacion_abandonada', 'conductos_ventilacion', 'laboratorio_contaminado', 'camara_huevos'], spawn: SPAWN(1, 3), ...stats(22, 'weak'), skills: ['infectar', 'acido', 'escurridizo'],
      description: 'Un bicho del tamaño de una mano, todo patas y boca. Salta a la cara y busca por dónde meterse.',
      drops: [{ itemId: 'mat_quitina_parasito', chance: 0.5, kind: 'own' }, { itemId: 'mat_glandula_larva', chance: 0.1, kind: 'related' }] }),
    D({ id: 'astronauta_infectado', name: 'Astronauta infectado', tier: 22, category: 'normal', family: ['undead', 'humanoid', 'alien'], tags: ['acid'], speed: 9, regions: ['estacion_abandonada', 'hangar_ruinas', 'laboratorio_contaminado', 'estacion_cuarentena'], spawn: SPAWN(1, 2), ...stats(22, 'normal', { hp: 1.05 }), skills: ['infectar', 'agarre', 'chillido'],
      description: 'Todavía lleva el traje y el casco, pero adentro ya no hay nadie. Algo lo maneja desde la nuca.',
      drops: [{ itemId: 'mat_casco_roto', chance: 0.45, kind: 'own' }, { itemId: 'mat_metal_estelar', chance: 0.15, kind: 'related' }] }),
    D({ id: 'acechador_conductos', name: 'Acechador de conductos', tier: 23, category: 'strong', family: ['beast', 'alien'], tags: ['hunter'], speed: 14, regions: ['hangar_ruinas', 'conductos_ventilacion', 'camara_huevos'], spawn: SPAWN(1, 1), ...stats(23, 'strong'), skills: ['emboscada', 'acido', 'zarpazo'],
      description: 'Largo, negro y brillante, con una cabeza sin ojos y dos bocas, una adentro de la otra. Vive en los techos.',
      drops: [{ itemId: 'mat_sangre_acida', chance: 0.5, kind: 'own' }, { itemId: 'mat_garra', chance: 0.2, kind: 'related' }] }),
    // La Cacería
    D({ id: 'felino_cristal', name: 'Felino de cristal', tier: 23, category: 'normal', family: ['beast', 'alien'], tags: ['crystal'], speed: 15, regions: ['planeta_caceria', 'selva_cristal', 'altar_sangre'], spawn: SPAWN(1, 2), ...stats(23, 'normal'), skills: ['emboscada', 'zarpazo', 'destello'],
      description: 'Un gato enorme con el lomo cubierto de cristales. Cuando se queda quieto, desaparece entre los árboles de vidrio.',
      drops: [{ itemId: 'mat_cristal_felino', chance: 0.45, kind: 'own' }, { itemId: 'mat_cristal_astral', chance: 0.1, kind: 'related' }] }),
    D({ id: 'bestia_alfa', name: 'Bestia alfa', tier: 24, category: 'strong', family: ['beast', 'alien'], tags: ['big'], speed: 11, regions: ['barranco_huesos', 'cementerio_trofeos', 'altar_sangre'], spawn: SPAWN(1, 1), ...stats(24, 'strong'), skills: ['embestida', 'rugido', 'piel_gruesa'],
      description: 'La presa favorita de los cazadores: una bestia con cuernos de hueso y espalda de roca. Si no la cazan, caza ella.',
      drops: [{ itemId: 'mat_cuerno_alfa', chance: 0.5, kind: 'own' }, { itemId: 'mat_colmillo', chance: 0.2, kind: 'related' }] }),
    // La Anomalía
    D({ id: 'eco_distorsionado', name: 'Eco distorsionado', tier: 24, category: 'normal', family: ['aberration', 'alien'], tags: ['magic'], speed: 13, regions: ['observatorio_abandonado', 'estacion_cuarentena', 'senal_perdida', 'eclipse_perpetuo', 'fragmento_realidad'], spawn: SPAWN(1, 2), ...stats(24, 'normal'), skills: ['etereo', 'remedo', 'miedo'],
      description: 'Una copia tuya que llegó un segundo tarde. Te imita mal, y cada vez peor.',
      drops: [{ itemId: 'mat_eco_vacio', chance: 0.45, kind: 'own' }, { itemId: 'mat_gema_arcana', chance: 0.08, kind: 'related' }] }),
    D({ id: 'fragmento_errante', name: 'Fragmento errante', tier: 25, category: 'strong', family: ['aberration', 'construct'], tags: ['magic'], speed: 10, regions: ['senal_perdida', 'eclipse_perpetuo', 'fragmento_realidad'], spawn: SPAWN(1, 1), ...stats(25, 'strong'), skills: ['campo_fuerza', 'dividirse', 'rayo_desintegrador'],
      description: 'Un pedazo de realidad que se despegó y anda solo. Tiene un poco de piedra, un poco de cielo y un poco de nada.',
      drops: [{ itemId: 'mat_astilla_realidad', chance: 0.5, kind: 'own' }, { itemId: 'mat_cristal_astral', chance: 0.2, kind: 'related' }] }),
    // Marte
    D({ id: 'explorador_marciano', name: 'Explorador marciano', tier: 22, category: 'normal', family: ['humanoid', 'alien'], tags: ['martian'], speed: 13, regions: ['orbita_marte', 'colonia_ares', 'canales_marte'], spawn: SPAWN(1, 2), ...stats(22, 'normal'), skills: ['disparo', 'vista_aguda', 'escurridizo'],
      description: 'Piel verde, casco de pecera y una pistola de rayos. Anota todo lo que ve en una libretita.',
      drops: [{ itemId: 'mat_pila_rayos', chance: 0.45, kind: 'own' }, { itemId: 'mat_metal_estelar', chance: 0.1, kind: 'related' }] }),
    D({ id: 'soldado_marciano', name: 'Soldado marciano', tier: 23, category: 'normal', family: ['humanoid', 'alien'], tags: ['martian', 'armored'], speed: 11, regions: ['colonia_ares', 'ciudad_marciana'], spawn: SPAWN(1, 3), ...stats(23, 'normal'), skills: ['disparo', 'guardia', 'manada'],
      description: 'Armadura roja, fusil láser y cero sentido del humor. Marchan de a tres y gritan cosas en marciano.',
      drops: [{ itemId: 'mat_pila_rayos', chance: 0.4, kind: 'own' }, { itemId: 'mat_metal_estelar', chance: 0.15, kind: 'related' }] }),
    D({ id: 'gusano_rojo', name: 'Gusano rojo', tier: 23, category: 'strong', family: ['beast', 'alien'], tags: ['big'], speed: 8, regions: ['canales_marte', 'minas_fobos'], spawn: SPAWN(1, 1), ...stats(23, 'strong', { hp: 1.1 }), skills: ['tragar', 'terremoto', 'piel_gruesa'],
      description: 'Un gusano largo como un tren que nada por los canales de agua roja. Abre la boca en cuatro.',
      drops: [{ itemId: 'mat_escama_gusano_rojo', chance: 0.5, kind: 'own' }, { itemId: 'mat_colmillo', chance: 0.15, kind: 'related' }] }),
    D({ id: 'minero_mutante', name: 'Minero mutante', tier: 23, category: 'normal', family: ['humanoid', 'alien'], tags: ['crystal'], speed: 9, regions: ['minas_fobos'], spawn: SPAWN(1, 3), ...stats(23, 'normal', { hp: 1.1, dmg: 0.95 }), skills: ['cabezazo', 'aguante', 'furia'],
      description: 'Le crecen cristales verdes de la espalda y ya no se acuerda de su nombre. Sigue picando la pared por costumbre.',
      drops: [{ itemId: 'mat_cristal_fobos', chance: 0.45, kind: 'own' }, { itemId: 'fragmento_cuarzo', chance: 0.15, kind: 'related' }] }),
    D({ id: 'guardia_imperial', name: 'Guardia imperial', tier: 24, category: 'strong', family: ['humanoid', 'alien'], tags: ['martian', 'armored'], speed: 10, regions: ['ciudad_marciana'], spawn: SPAWN(1, 1), ...stats(24, 'strong'), skills: ['guardia', 'barrido', 'disparo'],
      description: 'La guardia del emperador: armadura dorada y una alabarda láser. Nunca pestañean (no tienen párpados).',
      drops: [{ itemId: 'mat_insignia_imperial', chance: 0.5, kind: 'own' }, { itemId: 'mat_pila_rayos', chance: 0.25, kind: 'related' }] }),
  ];
  // criaturas que ya existían y ahora también viven en los sectores
  const MORE = {
    dron: ['campo_drones', 'puerto_orbital', 'orbita_marte'], gris: ['puerto_orbital', 'torre_enlace'], comandante_gris: ['torre_enlace'],
    robot_centinela: ['campo_drones'], larva_colmena: ['criaderos', 'laboratorio_contaminado', 'camara_huevos'], soldado_colmena: ['criaderos'],
    cazador_estelar: ['planeta_caceria', 'cementerio_trofeos', 'altar_sangre'], medusa_estelar: ['selva_cristal', 'observatorio_abandonado'], gusano_lunar: ['barranco_huesos'],
  };
  for (const [id, list] of Object.entries(MORE)) {
    const e = find('enemies', id);
    if (e) e.regions = Array.from(new Set([...(e.regions || []), ...list]));
  }

  // ---------- los jefes ----------
  const BOSSES = [
    D({ id: 'reina_enjambre', name: 'Reina del Enjambre', tier: 23, lair: 'nido_parasitario', hp: 1.1, dmg: 1.0, family: ['beast', 'insect', 'alien'], tags: ['acid'], speed: 11,
      skills: ['llamar_crias', 'acido', 'infectar', 'piel_gruesa', 'enfurecer'], summons: { id: 'parasito_estelar', count: 2, lift: 2 },
      description: 'Una madre enorme con un saco de huevos que late detrás. Cada parásito de la estación salió de ella, y quiere más.',
      trophy: ['mat_corona_enjambre', 'Corona del Enjambre', 'La cresta de la reina, dura como el acero y todavía tibia.', { t: '#3a4030', c: '#a0e060', r: '#202818' }],
      uniq: W({ id: 'aguijon_reina', name: 'Aguijón de la Reina', damage: '7d6+10', weight: 2, tier: 23, rarity: 'legendary', value: gp(23, 'legendary'), description: 'El aguijón de la Reina del Enjambre montado como estoque. Lo que pincha se llena de ácido.', statusEffect: { type: 'poison', chance: 0.3, turns: 3, value: 7 }, tint: { m: '#3a4030', c: '#a0e060', g: '#608030' } }) }),
    D({ id: 'cazador_primordial', name: 'Cazador Primordial', tier: 24, lair: 'templo_cazador', hp: 1.0, dmg: 1.0, family: ['humanoid', 'alien'], tags: ['hunter'], speed: 14,
      skills: ['emboscada', 'ilusion', 'disparo', 'zarpazo', 'enfurecer'],
      description: 'El primero de los cazadores de estrellas. Lleva la máscara de su primera presa y cuenta los trofeos de mil mundos.',
      trophy: ['mat_mascara_primordial', 'Máscara del Cazador Primordial', 'Una máscara de hueso con tres cortes. El que la usa no puede dejar de buscar presas.', { t: '#c0b090', c: '#f0e0b0', r: '#605040' }],
      uniq: W({ id: 'lanza_cazador', name: 'Lanza del Cazador Primordial', damage: '7d10+4', weight: 5, tier: 24, rarity: 'legendary', value: gp(24, 'legendary'), precision: 2, description: 'Una lanza que se alarga y se achica sola. Nunca falla dos veces seguidas. +2 de precisión.', tint: { m: '#605040', c: '#f0e0b0', g: '#c04020' } }) }),
    D({ id: 'emperador_marciano', name: 'Emperador marciano', tier: 24, lair: 'trono_marte', hp: 1.0, dmg: 1.0, family: ['humanoid', 'alien'], tags: ['martian', 'leader'], speed: 11,
      skills: ['invocar', 'disparo', 'campo_fuerza', 'lider', 'enfurecer'], summons: { id: 'soldado_marciano', count: 1, lift: 2 },
      description: 'El señor de Marte, con capa roja, corona alta y un cetro que dispara rayos. Hace siglos que no pierde una guerra.',
      trophy: ['mat_cetro_marte', 'Cetro de Marte', 'El cetro del emperador. Todavía zumba con un rayo guardado.', { t: '#c09030', c: '#ff5030', r: '#604010' }],
      uniq: R({ id: 'armadura_marciana', name: 'Armadura imperial de Marte', defense: 15, dodge: 2, weight: 7, tier: 24, rarity: 'legendary', value: gp(24, 'legendary', 'armor'), description: 'La armadura dorada del emperador. Los rayos rebotan y vuelven por donde vinieron.' }) }),
    D({ id: 'ojo_universo', name: 'El que mira desde afuera', tier: 25, lair: 'ojo_del_universo', hp: 1.0, dmg: 1.0, family: ['aberration', 'alien'], tags: ['magic'], speed: 12,
      skills: ['mirada', 'mente_arcana', 'rayo_desintegrador', 'miedo', 'enfurecer'],
      description: 'Un ojo del tamaño de un mundo, al borde de todo. Estaba antes que las estrellas y piensa seguir después.',
      trophy: ['mat_pupila_universo', 'Pupila del Universo', 'Un pedazo de la pupila del que mira desde afuera. Adentro se ven estrellas que todavía no nacieron.', { t: '#201030', c: '#c060ff', r: '#100818' }],
      uniq: R({ id: 'manto_estrellas', name: 'Manto de las estrellas que faltan', defense: 14, dodge: 6, weight: 1, tier: 25, rarity: 'legendary', magic: true, mana: 40, value: gp(25, 'legendary', 'armor'), description: 'Un manto negro con estrellas que se mueven. Quien lo lleva ve un instante antes los golpes.' }) }),
  ];
  const items = []; const weapons = []; const armors = [];
  for (const b of BOSSES) {
    const [mid, mname, mdesc, mtint] = b.trophy;
    items.push(M(mid, mname, b.tier, 'legendary', mdesc, mtint, b.id));
    (b.uniq.type === 'weapon' ? weapons : armors).push(b.uniq);
    Object.assign(b, stats(b.tier, 'boss', { hp: b.hp, dmg: b.dmg }), {
      category: 'boss', regions: [b.lair], spawn: BOSS_SPAWN, autoLoot: false,
      family: Array.from(new Set([...b.family, 'legendary'])),
      drops: [{ itemId: mid, chance: 1, kind: 'own' }, { itemId: 'mat_metal_estelar', chance: 0.6, kind: 'related' }, { itemId: b.uniq.id, chance: 0.25, kind: 'unique' }],
    });
    delete b.trophy; delete b.uniq; delete b.lair; delete b.hp; delete b.dmg;
  }
  for (const e of enemies.concat(BOSSES)) for (const d of e.drops || []) d.source = SRC;
  S.enemies = (S.enemies || []).concat(enemies, BOSSES);
  S.weapons = (S.weapons || []).concat(weapons);
  S.armors = (S.armors || []).concat(armors);
  S.items = (S.items || []).concat(items, [
    M('mat_quitina_parasito', 'Quitina de parásito', 22, 'uncommon', 'Un pedazo de caparazón blando y babosito. Sirve para pegar cosas.', { t: '#506040', r: '#a0c070' }, 'parasito_estelar'),
    M('mat_casco_roto', 'Casco roto de astronauta', 22, 'uncommon', 'Un casco rajado con una calcomanía de una estación que ya no existe.', { t: '#d0d0d8', r: '#606070' }, 'astronauta_infectado'),
    M('mat_sangre_acida', 'Sangre ácida', 23, 'rare', 'Un frasco que hay que tener derecho: lo que se derrama, lo agujerea.', { b: '#80c030', c: '#e0ff80' }, 'acechador_conductos'),
    M('mat_cristal_felino', 'Cristal de felino', 23, 'uncommon', 'Un cristal del lomo de un felino de la selva. Brilla cuando hay alguien cerca.', { b: '#60c0e0', c: '#d0f8ff' }, 'felino_cristal'),
    M('mat_cuerno_alfa', 'Cuerno de bestia alfa', 24, 'rare', 'Un cuerno de hueso pesado. Los cazadores lo usan para medir quién es el mejor.', { t: '#e0d0b0', r: '#806040' }, 'bestia_alfa'),
    M('mat_eco_vacio', 'Eco embotellado', 24, 'uncommon', 'Un frasco donde quedó atrapada una voz. Si lo agitás, repite lo último que dijiste.', { b: '#8060c0', c: '#e0d0ff' }, 'eco_distorsionado'),
    M('mat_astilla_realidad', 'Astilla de realidad', 25, 'rare', 'Un pedacito de mundo que no encaja con nada. Visto de costado, no está.', { b: '#c060ff', c: '#ffffff' }, 'fragmento_errante'),
    M('mat_pila_rayos', 'Pila de rayos', 22, 'uncommon', 'La batería de una pistola marciana. Hace cosquillas en los dedos.', { b: '#40e080', c: '#e0ffe0' }, 'explorador_marciano'),
    M('mat_escama_gusano_rojo', 'Escama de gusano rojo', 23, 'rare', 'Una escama roja como Marte, grande como un plato.', { t: '#c04020', r: '#ff8050' }, 'gusano_rojo'),
    M('mat_cristal_fobos', 'Cristal de Fobos', 23, 'uncommon', 'Un cristal verde de las minas. Mejor no respirar su polvo.', { b: '#60c040', c: '#d0ff90' }, 'minero_mutante'),
    M('mat_insignia_imperial', 'Insignia imperial', 24, 'rare', 'Una insignia dorada de la guardia del emperador de Marte.', { t: '#e0b030', r: '#806010' }, 'guardia_imperial'),
  ]);
})(window.Aventurs);
