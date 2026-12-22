/* ============================================================
   Aventurs — v3.198: el Reino de Camelot
   Pedido de Anibal: un reino nuevo, Camelot, la fortaleza y corte del
   rey Arturo y la Mesa Redonda. Niveles 20 a 30 (lo eligió él).

   Pasando la Fortaleza Caída (la de los caballeros que siguen de
   guardia aunque ya no respiran), sale hacia el oeste el viejo Camino
   de Camelot. Al final está la ciudad blanca del rey Arturo. El rey
   está viejo y cansado; su sobrino Mordred juntó un ejército en la
   llanura de Camlann, y la hechicera Morgana le presta su magia.
   Merlín guía al que llega. La Mesa Redonda tiene sillas vacías.

   - Camelot (base, 20): el rey Arturo, Merlín, la reina Ginebra,
     Edric el herrero (equipo del 24) y Marta la posadera.
   - Abadía de Glastonbury (base, 26): el hermano Anselmo, que guarda
     las armas de los caballeros del Grial (equipo del 28).
   - Cuatro jefes: el Caballero Verde (22), el Dragón Rojo de
     Vortigern (25), Morgana (28) y Mordred (30).
   Vara del equipo: entre el de su nivel de los otros mundos
   (Vacío 23, eterno 25, Nácar 27, abisal 30).
   Todo lo nuevo está acá; lo de antes no cambia, solo se le suma un camino.
   ============================================================ */

(function (A) {
  'use strict';
  const S = A.Seed = A.Seed || {};
  const B = A.Balance;
  const SRC = 'v398';

  // ---------- ayudas ----------
  const NO_FIGHT = { minEnemies: 0, maxEnemies: 0, allowMixed: false, spawnWeights: { weak: 0, normal: 0, strong: 0, boss: 0 } };
  const FIGHT = { minEnemies: 1, maxEnemies: 3, allowMixed: true, spawnWeights: { weak: 25, normal: 50, strong: 25, boss: 0 } };
  const CALM = { minEnemies: 1, maxEnemies: 2, allowMixed: true, spawnWeights: { weak: 40, normal: 45, strong: 15, boss: 0 } };
  function stats(tier, cat, prof) {
    const s = B.enemyStats(tier, cat, prof || {});
    return { health: s.health, damage: s.damage, armor: s.armor, attack: s.attack, difficulty: s.difficulty };
  }
  const val = (t, r) => B.Economy.materialValue(t, r);
  const gp = (t, r, k) => B.Economy.gearPrice(t, r, k);
  const SPAWN = (min, max) => ({ min, max, weight: 1, groupable: true });
  const LOCK = (lvl, txt) => ({ minLevel: lvl, warningText: txt });
  // Premios con la vara de v3.185: común ≈ media pieza de su nivel + 8% de la XP del nivel;
  // jefe ≈ una pieza + 20%; llegar a un lugar ≈ 20% de pieza + 5%.
  const XPN = (l) => (B.Progression && B.Progression.xpToNext ? B.Progression.xpToNext(l) : 50000);
  const round = (n, k) => Math.round(n / k) * k;
  const PRIZE = (l, kind) => {
    const f = { visit: [0.2, 0.05], common: [0.5, 0.08], boss: [1, 0.2] }[kind];
    return { xp: round(XPN(l) * f[1], 100), coins: round(gp(l, 'epic') * f[0], 100) };
  };
  const ZONE = (o) => Object.assign({ type: 'combat', distance: 2, icon: '', encounter: FIGHT }, o);
  const LAIR = (o) => Object.assign({ type: 'lair', distance: 1, icon: '', encounter: NO_FIGHT, altar: null }, o);
  const SAFE = (o) => Object.assign({ type: 'safe', distance: 1, icon: '', encounter: CALM }, o);

  // ============================================================
  // Lugares (al oeste de las Tierras Bajas, pasando la Fortaleza Caída)
  // ============================================================
  const regions = [
    ZONE({ id: 'camino_camelot', name: 'Camino de Camelot', biome: 'plains', tier: [20, 21], connections: ['fortaleza_caida', 'camelot'], distance: 2, pos: { x: 1420, y: 1600 }, labelAt: 'r',
      description: 'Una calzada de piedra blanca que sale de la Fortaleza Caída hacia el oeste, entre colinas verdes y robles. Al fondo, sobre una loma, brillan las torres de una ciudad.',
      unlockConditions: LOCK(20, 'En el Camino de Camelot patrullan caballeros de verdad. Antes del nivel 20, ni te dejan pasar el primer mojón.') }),
    SAFE({ id: 'camelot', name: 'Camelot', biome: 'village', tier: [20, 20], connections: ['camino_camelot', 'campos_torneo', 'colinas_gales'], pos: { x: 1260, y: 1690 }, labelAt: 'b',
      description: 'La ciudad blanca del rey Arturo: murallas de piedra clara, torres con banderas azules y, en el gran salón, una mesa redonda donde nadie se sienta en la cabecera. Hay más sillas vacías que ocupadas.',
      unlockConditions: LOCK(20) }),
    ZONE({ id: 'campos_torneo', name: 'Campos del Torneo', biome: 'meadow', tier: [21, 22], connections: ['camelot', 'bosque_brocelianda'], pos: { x: 1090, y: 1620 }, labelAt: 't',
      description: 'Carpas a rayas, tribunas de madera y la valla de la justa. Antes venían caballeros de todo el reino a ganarse un lugar en la Mesa. Ahora vienen a desafiar al rey, y no con lanzas de torneo.',
      unlockConditions: LOCK(21) }),
    ZONE({ id: 'bosque_brocelianda', name: 'Bosque de Brocelianda', biome: 'forest', tier: [22, 23], connections: ['campos_torneo', 'capilla_verde', 'lago_dama'], pos: { x: 920, y: 1690 }, labelAt: 'l',
      description: 'Un bosque tan viejo que los robles tienen nombre. Entre las raíces se prenden lucecitas azules, y dicen que en algún lugar de acá Merlín se quedó dormido cien años por culpa de un hechizo.',
      unlockConditions: LOCK(22) }),
    LAIR({ id: 'capilla_verde', name: 'Capilla Verde', boss: 'caballero_verde', biome: 'grove', tier: [22, 22], connections: ['bosque_brocelianda'], pos: { x: 770, y: 1610 }, labelAt: 't',
      description: 'Una loma de pasto con una boca negra, tapada de musgo y acebo. Hace frío aunque sea verano. Adentro se oye a alguien afilando un hacha, despacio.',
      unlockConditions: LOCK(22) }),
    ZONE({ id: 'lago_dama', name: 'Lago de la Dama', biome: 'coast', tier: [23, 24], connections: ['bosque_brocelianda', 'colinas_gales', 'tierra_baldia'], pos: { x: 960, y: 1810 }, labelAt: 'l',
      description: 'Un lago quieto, de agua plateada, con niebla todas las mañanas. De este lago salió la espada del rey, de la mano de una dama que nadie volvió a ver. Algo grande nada abajo.',
      unlockConditions: LOCK(23) }),
    ZONE({ id: 'colinas_gales', name: 'Colinas de Gales', biome: 'mountain', tier: [24, 25], connections: ['camelot', 'lago_dama', 'pozo_vortigern', 'tierra_baldia'], pos: { x: 1150, y: 1800 }, labelAt: 'r',
      description: 'Montes verdes y pelados, con cascadas, brezo y mojones de piedra. Por las noches tiembla el suelo: debajo de una colina dormía un dragón rojo, y ya no duerme.',
      unlockConditions: LOCK(24) }),
    LAIR({ id: 'pozo_vortigern', name: 'Pozo de Vortigern', boss: 'dragon_vortigern', biome: 'cave', tier: [25, 25], connections: ['colinas_gales'], pos: { x: 1320, y: 1830 }, labelAt: 'r',
      description: 'Debajo de una torre que nunca se pudo terminar hay una caverna con un lago negro. Las paredes están quemadas. Las piedras de la torre se caen solas cada vez que algo respira ahí abajo.',
      unlockConditions: LOCK(25) }),
    ZONE({ id: 'tierra_baldia', name: 'Tierra Baldía', biome: 'ruins', tier: [25, 26], connections: ['lago_dama', 'colinas_gales', 'abadia_glaston', 'llanura_camlann'], pos: { x: 1080, y: 1930 }, labelAt: 'b',
      description: 'Desde que el rey se enfermó, esta tierra no da nada: árboles secos, campos partidos, casas vacías. Los cuervos son los únicos que engordan. Dicen que solo se cura si alguien encuentra el Grial.',
      unlockConditions: LOCK(25) }),
    SAFE({ id: 'abadia_glaston', name: 'Abadía de Glastonbury', biome: 'village', tier: [26, 26], connections: ['tierra_baldia', 'castillo_grial'], pos: { x: 900, y: 1950 }, labelAt: 'b',
      description: 'Una abadía de piedra en lo alto de una loma, con un espino que florece en invierno. Los monjes cuidan a los que vienen de la Tierra Baldía y guardan, bajo llave, las armas de los caballeros del Grial.',
      unlockConditions: LOCK(26) }),
    ZONE({ id: 'castillo_grial', name: 'Castillo del Grial', biome: 'ruins', tier: [26, 27], connections: ['abadia_glaston', 'brumas_avalon'], pos: { x: 740, y: 1890 }, labelAt: 'l',
      description: 'Un castillo en ruinas con vitrales rotos y un altar de piedra que todavía brilla, aunque está vacío. Los caballeros que salieron a buscar el Grial llegaron hasta acá. No se fueron más.',
      unlockConditions: LOCK(26) }),
    ZONE({ id: 'brumas_avalon', name: 'Brumas de Ávalon', biome: 'dream', tier: [27, 28], connections: ['castillo_grial', 'torre_morgana', 'llanura_camlann'], pos: { x: 790, y: 2010 }, labelAt: 'b',
      description: 'Una isla que solo aparece cuando hay niebla: manzanos con frutas que brillan, piedras paradas en ronda y un agua violeta que no hace olas. Es la isla de Morgana, y a ella no le gustan las visitas.',
      unlockConditions: LOCK(27) }),
    LAIR({ id: 'torre_morgana', name: 'Torre de Morgana', boss: 'morgana', biome: 'arcane', tier: [28, 28], connections: ['brumas_avalon'], pos: { x: 640, y: 1990 }, labelAt: 'l',
      description: 'Una torre negra en la punta de la isla, con tormenta violeta siempre encima. Arriba de todo hay un círculo de runas en el piso, un caldero que hierve verde y cuervos que miran todo.',
      unlockConditions: LOCK(28) }),
    ZONE({ id: 'llanura_camlann', name: 'Llanura de Camlann', biome: 'plains', tier: [28, 29], connections: ['tierra_baldia', 'brumas_avalon', 'campo_camlann'], pos: { x: 980, y: 2040 }, labelAt: 'b',
      description: 'El campamento de Mordred: carpas negras, estandartes rojos y fogatas hasta donde se ve. Sus soldados se preparan para marchar sobre Camelot.',
      unlockConditions: LOCK(28, 'La llanura está llena de soldados de Mordred. Antes del nivel 28, te ven llegar desde lejos.') }),
    LAIR({ id: 'campo_camlann', name: 'Campo de Camlann', boss: 'mordred', biome: 'ruins', tier: [30, 30], connections: ['llanura_camlann'], pos: { x: 1170, y: 2050 }, labelAt: 'r',
      description: 'El campo de la última batalla: lanzas rotas clavadas en el barro, estandartes rasgados y un árbol seco bajo un cielo rojo. En el medio espera Mordred, con la corona del rey puesta sobre el yelmo.',
      unlockConditions: LOCK(30) }),
  ];
  for (const r of regions) r._source = SRC;
  S.regions = (S.regions || []).concat(regions);
  // la Fortaleza Caída ahora también lleva al Camino de Camelot
  const fort = S.regions.find((x) => x.id === 'fortaleza_caida');
  if (fort && !(fort.connections || []).includes('camino_camelot')) fort.connections = (fort.connections || []).concat('camino_camelot');

  // ============================================================
  // Criaturas de Camelot
  // ============================================================
  const D = (o) => Object.assign({ icon: '', tameable: false, autoLoot: true, _source: SRC }, o);
  const BOSS_SPAWN = { min: 1, max: 1, weight: 1, groupable: false };
  const own = (id, ch) => ({ itemId: id, chance: ch || 0.45, kind: 'own' });
  const AC = (ch) => ({ itemId: 'mat_acero_camelot', chance: ch || 0.25, kind: 'related' });
  const GR = (ch) => ({ itemId: 'mat_luz_grial', chance: ch || 0.06, kind: 'related' });
  const T = ['camelot'];
  const enemies = [
    // ---------------- el Camino de Camelot ----------------
    D({ id: 'escudero_renegado', name: 'Escudero renegado', tier: 20, category: 'weak', family: ['humanoid'], tags: ['agile'], biome: ['plains'], speed: 12, regions: ['camino_camelot', 'campos_torneo'], spawn: SPAWN(2, 3), ...stats(20, 'weak'), skills: ['valiente', 'escurridizo', 'robar'],
      description: 'Un muchacho con una cota abollada que le queda grande. Lo echaron de Camelot antes de que lo nombraran caballero, y ahora le cobra peaje a los que pasan.',
      drops: [own('mat_espuela_rota'), AC(0.2)] }),
    D({ id: 'lebrel_caza', name: 'Lebrel de caza', tier: 20, category: 'weak', family: ['beast'], tags: ['pack', 'fast', 'hunter'], biome: ['plains'], speed: 15, regions: ['camino_camelot', 'campos_torneo'], spawn: SPAWN(2, 3), ...stats(20, 'weak', { dmg: 1.05 }), skills: ['manada', 'mordida', 'rastreo'],
      description: 'Un perro flaco y gris, con collar de clavos. Era de las cacerías del rey; ahora caza para el que le dé de comer.',
      drops: [own('mat_collar_clavos'), AC(0.15)] }),
    D({ id: 'caballero_negro', name: 'Caballero negro', tier: 21, category: 'normal', family: ['humanoid'], tags: ['armored', 'guard'], biome: ['plains'], speed: 10, regions: ['camino_camelot', 'campos_torneo', 'llanura_camlann'], spawn: SPAWN(1, 2), ...stats(21, 'normal', { armor: 1 }), skills: ['guardia', 'barrido', 'aguante'],
      description: 'Armadura negra, yelmo cerrado y escudo sin escudo de armas. Se para en los puentes y no deja pasar a nadie sin pelear. Nadie sabe quién es abajo del yelmo.',
      drops: [own('mat_placa_negra'), AC()] }),
    D({ id: 'saqueador_sajon', name: 'Saqueador sajón', tier: 21, category: 'normal', family: ['humanoid'], tags: ['charge'], biome: ['plains'], speed: 12, regions: ['camino_camelot', 'tierra_baldia'], spawn: SPAWN(1, 3), ...stats(21, 'normal', { dmg: 1.05, hp: 0.95 }), skills: ['embestida', 'furia', 'grito'],
      description: 'Vino del otro lado del mar con un hacha, un escudo redondo y ganas de quedarse con lo que encuentre. Mordred les prometió tierras a todos los que peleen para él.',
      drops: [own('mat_escudo_tilo'), AC()] }),

    // ---------------- los Campos del Torneo ----------------
    D({ id: 'corcel_negro', name: 'Corcel de guerra', tier: 21, category: 'normal', family: ['beast'], tags: ['charge', 'fast', 'armored'], biome: ['meadow'], speed: 15, regions: ['campos_torneo'], spawn: SPAWN(1, 2), ...stats(21, 'normal', { hp: 1.05 }), skills: ['embestida', 'pisoton', 'derribo'],
      description: 'Un caballo negro con barda roja de hierro. Perdió a su jinete en una justa y ya no deja que nadie se le acerque.',
      drops: [own('mat_herradura_guerra'), AC()] }),
    D({ id: 'campeon_torneo', name: 'Campeón del torneo', tier: 22, category: 'strong', family: ['humanoid', 'leader'], tags: ['armored', 'charge', 'leader'], biome: ['meadow'], speed: 11, regions: ['campos_torneo'], spawn: SPAWN(1, 1), ...stats(22, 'strong', { armor: 1 }), skills: ['embestida', 'derribo', 'guardia', 'valiente'],
      description: 'Ganó todas las justas de los últimos diez años y nunca lo sentaron en la Mesa Redonda. Ahora pelea para Mordred, que le prometió la silla del rey.',
      drops: [own('mat_lanza_justa', 0.55), AC(0.35)] }),

    // ---------------- el Bosque de Brocelianda ----------------
    D({ id: 'korrigan', name: 'Korrigan', tier: 22, category: 'weak', family: ['fey', 'goblinoid'], tags: ['small', 'agile', 'charm'], biome: ['forest'], speed: 14, regions: ['bosque_brocelianda'], spawn: SPAWN(2, 3), ...stats(22, 'weak'), skills: ['escurridizo', 'ilusion', 'robar'],
      description: 'Un duendecito de alas finitas y farol en la mano. Baila en ronda alrededor de las piedras, y el que entra a la ronda baila con ellos hasta que se le gastan los zapatos.',
      drops: [own('mat_farol_korrigan'), GR(0.03)] }),
    D({ id: 'hada_oscura', name: 'Hada del bosque oscuro', tier: 23, category: 'normal', family: ['fey'], tags: ['flying', 'charm', 'magic', 'nature'], biome: ['forest'], speed: 13, regions: ['bosque_brocelianda', 'brumas_avalon'], spawn: SPAWN(1, 2), ...stats(23, 'normal', { hp: 0.9 }), skills: ['vuelo', 'encantar', 'polvo_sueno', 'espinas'],
      description: 'Tiene alas de polilla y una corona de espinas. Le hizo caso a Morgana cuando prometió que el bosque volvería a ser de las hadas.',
      drops: [own('mat_ala_polilla_hada'), GR(0.05)] }),
    D({ id: 'jabali_rey', name: 'Jabalí rey', tier: 23, category: 'strong', family: ['beast'], tags: ['charge', 'big', 'heavy'], biome: ['forest'], speed: 11, regions: ['bosque_brocelianda'], spawn: SPAWN(1, 1), ...stats(23, 'strong', { hp: 1.1, dmg: 0.95 }), skills: ['embestida', 'piel_gruesa', 'furia', 'derribo'],
      description: 'Un jabalí del tamaño de una carreta, con cerdas de plata y colmillos como sables. Los cazadores del rey lo persiguen hace años. Él también los persigue a ellos.',
      drops: [own('mat_cerda_plata', 0.55), AC()] }),

    // ---------------- el Lago de la Dama ----------------
    D({ id: 'cisne_negro', name: 'Cisne negro', tier: 23, category: 'weak', family: ['beast', 'flying'], tags: ['flying', 'aquatic', 'curse'], biome: ['coast'], speed: 13, regions: ['lago_dama'], spawn: SPAWN(2, 3), ...stats(23, 'weak'), skills: ['vuelo', 'picotazo', 'maldicion'],
      description: 'Dicen que eran princesas a las que Morgana les cambió la forma. Si es así, no se acuerdan: atacan a todo lo que se acerca al agua.',
      drops: [own('mat_pluma_cisne_negro'), GR(0.04)] }),
    D({ id: 'ninfa_lago', name: 'Doncella del lago', tier: 24, category: 'normal', family: ['spirit', 'fey'], tags: ['aquatic', 'charm', 'magic'], biome: ['coast'], speed: 12, regions: ['lago_dama'], spawn: SPAWN(1, 2), ...stats(24, 'normal', { hp: 0.9 }), skills: ['encantar', 'ola', 'curarse', 'lamento'],
      description: 'Una doncella hecha de agua, con el vestido que se le derrite en el borde. Sirvió a la Dama del Lago; ahora que la Dama no aparece, ahoga a cualquiera que toque el agua.',
      drops: [own('mat_gota_doncella'), GR(0.07)] }),
    D({ id: 'afanc', name: 'Afanc', tier: 24, category: 'strong', family: ['marine', 'beast'], tags: ['aquatic', 'grab', 'big'], biome: ['coast'], speed: 9, regions: ['lago_dama'], spawn: SPAWN(1, 1), ...stats(24, 'strong', { hp: 1.1 }), skills: ['agarre', 'sumergirse', 'mordida', 'piel_gruesa'],
      description: 'Medio castor, medio cocodrilo, y más grande que un bote. Vive en el fondo del lago y tapa los ríos con troncos para que el agua no se escape.',
      drops: [own('mat_escama_afanc', 0.55), AC()] }),

    // ---------------- las Colinas de Gales ----------------
    D({ id: 'cria_dragon_rojo', name: 'Cría de dragón rojo', tier: 24, category: 'normal', family: ['dragon'], tags: ['fire', 'flying'], biome: ['mountain'], speed: 13, regions: ['colinas_gales', 'pozo_vortigern'], spawn: SPAWN(1, 2), ...stats(24, 'normal'), skills: ['vuelo', 'aliento_fuego', 'zarpazo'],
      description: 'Del tamaño de un perro grande, con escamas rojas que todavía no se endurecieron. Desde que el dragón de abajo se despertó, salen de las grietas de las colinas.',
      drops: [own('mat_escama_cria_roja'), AC()] }),
    D({ id: 'bestia_buscada', name: 'Bestia Buscada', tier: 25, category: 'strong', family: ['beast', 'aberration'], tags: ['fast', 'poison', 'hunter'], biome: ['mountain'], speed: 14, regions: ['colinas_gales', 'bosque_brocelianda'], spawn: SPAWN(1, 1), ...stats(25, 'strong', { dmg: 1.05 }), skills: ['colmillos_veneno', 'escurridizo', 'mordida', 'aullido'],
      description: 'Cabeza de serpiente, cuerpo de leopardo, patas de ciervo. De la panza le sale un ruido como de treinta perros ladrando. Un rey pasó la vida entera persiguiéndola y nunca la alcanzó.',
      drops: [own('mat_piel_bestia_buscada', 0.55), GR(0.06)] }),
    D({ id: 'gigante_monte', name: 'Gigante del monte', tier: 25, category: 'strong', family: ['giant'], tags: ['big', 'heavy', 'slow'], biome: ['mountain'], speed: 8, regions: ['colinas_gales'], spawn: SPAWN(1, 1), ...stats(25, 'strong', { hp: 1.15, dmg: 0.95 }), skills: ['gigante', 'pisoton', 'cabezazo', 'aguante'],
      description: 'Vive en las cimas y baja a los valles a buscar ovejas... y pastores. Usa un roble arrancado de garrote, con raíces y todo.',
      drops: [own('mat_diente_gigante_monte', 0.55), AC()] }),

    // ---------------- la Tierra Baldía ----------------
    D({ id: 'cuervo_baldio', name: 'Cuervo de la tierra baldía', tier: 25, category: 'weak', family: ['beast', 'flying'], tags: ['flying', 'swarm'], biome: ['ruins'], speed: 15, regions: ['tierra_baldia', 'llanura_camlann', 'campo_camlann'], spawn: SPAWN(2, 3), ...stats(25, 'weak'), skills: ['vuelo', 'picotazo', 'carronero'],
      description: 'Negros, gordos y callados. Son los únicos que comen bien en la Tierra Baldía, y siguen a los ejércitos porque saben lo que viene después.',
      drops: [own('mat_pluma_cuervo_baldio'), AC(0.15)] }),
    D({ id: 'caballero_espectral', name: 'Caballero del Grial', tier: 26, category: 'normal', family: ['undead', 'spirit'], tags: ['ethereal', 'armored', 'undead'], biome: ['ruins'], speed: 11, regions: ['tierra_baldia', 'castillo_grial'], spawn: SPAWN(1, 2), ...stats(26, 'normal'), skills: ['etereo', 'guardia', 'lamento', 'no_muerto'],
      description: 'Salió a buscar el Grial hace cincuenta años y lo encontró: se quedó mirándolo hasta que se le acabó la vida. Su fantasma todavía cuida el altar, aunque el Grial ya no esté.',
      drops: [own('mat_yelmo_oxidado'), GR(0.09)] }),

    // ---------------- el Castillo del Grial ----------------
    D({ id: 'guardian_grial', name: 'Guardián del altar', tier: 27, category: 'strong', family: ['humanoid', 'celestial'], tags: ['armored', 'guard', 'holy', 'light'], biome: ['ruins'], speed: 10, regions: ['castillo_grial'], spawn: SPAWN(1, 1), ...stats(27, 'strong', { armor: 1 }), skills: ['guardia', 'escudo_fe', 'juicio', 'aguante'],
      description: 'Un caballero de armadura blanca y dorada que no envejece. Juró cuidar el altar del Grial hasta que llegue alguien digno. Hasta ahora, nadie le pareció digno.',
      drops: [own('mat_escudo_altar', 0.55), GR(0.12)] }),

    // ---------------- las Brumas de Ávalon ----------------
    D({ id: 'aprendiz_morgana', name: 'Aprendiz de Morgana', tier: 27, category: 'normal', family: ['humanoid'], tags: ['magic', 'curse', 'dark'], biome: ['dream'], speed: 12, regions: ['brumas_avalon', 'llanura_camlann'], spawn: SPAWN(1, 2), ...stats(27, 'normal', { hp: 0.9, dmg: 1.05 }), skills: ['hechizo', 'maldicion', 'drenar', 'curar_aliados'],
      description: 'Una de las chicas que Morgana se llevó a la isla para enseñarle magia. Aprendió rápido. Lo que le enseñaron, mejor no saberlo.',
      drops: [own('mat_grimorio_avalon'), GR(0.08)] }),
    D({ id: 'gato_palug', name: 'Gato de Palug', tier: 28, category: 'strong', family: ['beast', 'aberration'], tags: ['agile', 'hunter', 'big'], biome: ['dream'], speed: 14, regions: ['brumas_avalon'], spawn: SPAWN(1, 1), ...stats(28, 'strong', { dmg: 1.05 }), skills: ['zarpazo', 'emboscada', 'sed_sangre', 'rugido'],
      description: 'Un gato negro del tamaño de un caballo, con pelo de punta y ojos amarillos. Dicen que se comió a ciento ochenta guerreros. Morgana lo deja suelto en la niebla.',
      drops: [own('mat_bigote_palug', 0.55), AC()] }),

    // ---------------- la Llanura de Camlann ----------------
    D({ id: 'soldado_mordred', name: 'Soldado de Mordred', tier: 28, category: 'normal', family: ['humanoid'], tags: ['guard', 'pack'], biome: ['plains'], speed: 11, regions: ['llanura_camlann', 'campo_camlann'], spawn: SPAWN(1, 3), ...stats(28, 'normal'), skills: ['guardia', 'manada', 'barrido'],
      description: 'Armadura negra, escudo rojo y lanza. Eran soldados de Camelot. Mordred les dijo que el rey estaba muerto, y le creyeron.',
      drops: [own('mat_escudo_rojo'), AC()] }),
    D({ id: 'capitan_mordred', name: 'Capitán de Mordred', tier: 29, category: 'strong', family: ['humanoid', 'leader'], tags: ['armored', 'leader'], biome: ['plains'], speed: 11, regions: ['llanura_camlann'], spawn: SPAWN(1, 1), ...stats(29, 'strong', { armor: 1 }), skills: ['lider', 'barrido', 'furia', 'aguante'],
      description: 'Era caballero de la Mesa Redonda y su silla sigue vacía en el salón. Le ganó el rencor: dice que Arturo nunca lo valoró. Pelea con un espadón de dos manos.',
      drops: [own('mat_insignia_traidor', 0.55), GR(0.1)] }),

    // ---------------- los cuatro jefes ----------------
    D({ id: 'caballero_verde', name: 'El Caballero Verde', tier: 22, category: 'boss', family: ['giant', 'fey', 'legendary'], tags: ['nature', 'regen', 'big', 'armored'], biome: ['grove'], speed: 10, regions: ['capilla_verde'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(22, 'boss', { hp: 1.15, dmg: 0.95 }), skills: ['gigante', 'barrido', 'regeneracion', 'valiente', 'invocar', 'enfurecer'], summons: { id: 'korrigan', count: 2, hp: 0.5 },
      defeatText: '{E} cae de rodillas y se ríe. "Un golpe por otro golpe, y me lo devolviste bien. Andá, que en Camelot te van a dar una silla."',
      description: 'Un gigante verde, de barba verde y armadura de hojas de acebo. Hace un año entró a caballo al salón de Camelot y desafió a todos: "Un golpe por otro golpe". Nadie le pudo ganar, y desde entonces espera en su capilla a que alguien venga a cobrarse el suyo.',
      drops: [{ itemId: 'mat_acebo_verde', chance: 1, kind: 'own' }, GR(0.4), { itemId: 'hacha_verde', chance: 0.2, kind: 'unique' }, { itemId: 'faja_verde', chance: 0.2, kind: 'unique' }] }),
    D({ id: 'dragon_vortigern', name: 'El Dragón Rojo de Vortigern', tier: 25, category: 'boss', family: ['dragon', 'legendary'], tags: ['fire', 'flying', 'big', 'ancient'], biome: ['cave'], speed: 12, regions: ['pozo_vortigern'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(25, 'boss', { hp: 1.0, dmg: 0.9 }), skills: ['vuelo', 'aliento_fuego', 'zarpazo', 'piel_gruesa', 'gigante', 'invocar', 'enfurecer'], summons: { id: 'cria_dragon_rojo', count: 1, hp: 0.5 },
      defeatText: '{E} se desploma en el lago negro y el agua hierve. Arriba, por primera vez en cien años, las piedras de la torre se quedan quietas.',
      description: 'Hace mucho, un rey quiso levantar una torre en esta colina y se le caía todas las noches. Un niño llamado Merlín le explicó por qué: abajo había dos dragones peleando. El blanco se fue. El rojo se quedó, y ahora se despertó con hambre.',
      drops: [{ itemId: 'mat_corazon_dragon_rojo', chance: 1, kind: 'own' }, GR(0.5), { itemId: 'colmillo_vortigern', chance: 0.2, kind: 'unique' }, { itemId: 'escamas_vortigern', chance: 0.2, kind: 'unique' }] }),
    D({ id: 'morgana', name: 'Morgana, la Hechicera de Ávalon', tier: 28, category: 'boss', family: ['humanoid', 'fey', 'legendary'], tags: ['magic', 'curse', 'dark', 'charm'], biome: ['arcane'], speed: 13, regions: ['torre_morgana'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(28, 'boss', { hp: 1.3, dmg: 1.1 }), skills: ['hechizo', 'maldicion', 'encantar', 'ilusion', 'drenar', 'invocar', 'enfurecer'], summons: { id: 'aprendiz_morgana', count: 1, hp: 0.5 },
      defeatText: 'El bastón de {E} se parte y la niebla de Ávalon se levanta como una sábana. Desde la torre se ve, lejos, Camelot. Ella la mira y dice, bajito: "Era de los dos, hermano."',
      description: 'La media hermana del rey, criada por las hadas de Ávalon. Sabe más magia que nadie, salvo Merlín, y lo odia por eso. Le dio a Mordred un ejército, una armadura que no se raya y un plan.',
      drops: [{ itemId: 'mat_cuervo_morgana', chance: 1, kind: 'own' }, GR(0.6), { itemId: 'baculo_morgana', chance: 0.2, kind: 'unique' }, { itemId: 'manto_morgana', chance: 0.2, kind: 'unique' }] }),
    D({ id: 'mordred', name: 'Mordred, el Traidor', tier: 30, category: 'boss', family: ['humanoid', 'legendary'], tags: ['armored', 'leader', 'dark'], biome: ['ruins'], speed: 12, regions: ['campo_camlann'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(30, 'boss', { hp: 1.0, dmg: 0.88 }), skills: ['lider', 'barrido', 'furia', 'guardia', 'herida_maldita', 'invocar', 'enfurecer'], summons: { id: 'soldado_mordred', count: 2, hp: 0.5 },
      defeatText: '{E} cae en el barro de Camlann y la corona robada rueda hasta tus pies. Los soldados de negro tiran las lanzas. Del lado de Camelot suenan las campanas.',
      description: 'El sobrino del rey. Se crió en la corte, se sentó en la Mesa Redonda y esperó su turno. Se cansó de esperar: se puso la corona de Arturo sobre el yelmo y juntó un ejército para tomar Camelot.',
      drops: [{ itemId: 'mat_corona_robada', chance: 1, kind: 'own' }, GR(0.8), { itemId: 'clarent', chance: 0.2, kind: 'unique' }, { itemId: 'armadura_mordred', chance: 0.2, kind: 'unique' }] }),
  ];
  for (const e of enemies) { e.tags = e.tags.concat(T); for (const d of e.drops || []) d.source = SRC; }
  S.enemies = (S.enemies || []).concat(enemies);

  // ============================================================
  // Objetos
  // ============================================================
  const M = (id, name, t, rarity, description, tint, ownOf) => ({ id, name, type: 'item', subtype: 'material', rarity, value: val(t, rarity), weight: 0, stack: 99, description, tint, ownOf, _src: SRC });
  const items = [
    M('mat_espuela_rota', 'Espuela rota', 20, 'uncommon', 'La espuela de un escudero que no llegó a caballero. Todavía tiene el escudo de su señor grabado.', { t: '#b8a070', r: '#6a5a3a' }, 'escudero_renegado'),
    M('mat_collar_clavos', 'Collar de clavos', 20, 'uncommon', 'Un collar de cuero con clavos de hierro. En la chapita dice el nombre del perro: "Cabal".', { b: '#5a3a22', c: '#a0a0a8' }, 'lebrel_caza'),
    M('mat_placa_negra', 'Placa negra', 21, 'uncommon', 'Un pedazo de armadura pintada de negro. Abajo de la pintura hay un escudo de armas tapado.', { t: '#3a3a42', r: '#1a1a20' }, 'caballero_negro'),
    M('mat_escudo_tilo', 'Escudo de tilo', 21, 'uncommon', 'Un escudo redondo de madera de tilo, con el centro de hierro. Tiene más hachazos que pintura.', { b: '#8a6a42', c: '#5a5a60' }, 'saqueador_sajon'),
    M('mat_herradura_guerra', 'Herradura de guerra', 21, 'uncommon', 'Una herradura enorme, con clavos para no resbalar en el barro. Trae suerte, pero de la pesada.', { t: '#8a8a92', r: '#4a4a52' }, 'corcel_negro'),
    M('mat_lanza_justa', 'Punta de lanza de justa', 22, 'rare', 'La punta de una lanza de torneo, astillada. La rompió contra un escudo y ganó igual.', { t: '#d0c8b0', r: '#7a5a3a' }, 'campeon_torneo'),
    M('mat_farol_korrigan', 'Farolito de korrigan', 22, 'uncommon', 'Un farol del tamaño de un dedal. La lucecita de adentro no se apaga y se mueve sola, como buscando la ronda.', { b: '#e8c060', c: '#fff4c0' }, 'korrigan'),
    M('mat_ala_polilla_hada', 'Ala de hada oscura', 23, 'rare', 'Un ala de polilla con dos ojos pintados. Si la soplás, suelta un polvito que da sueño.', { b: '#a08a6a', c: '#5a3a4a' }, 'hada_oscura'),
    M('mat_cerda_plata', 'Cerda de plata', 23, 'rare', 'Un pelo del jabalí rey, duro como un alambre y brillante como la plata. Los arqueros lo usan para las cuerdas.', { b: '#c0c4cc', c: '#f0f2f6' }, 'jabali_rey'),
    M('mat_pluma_cisne_negro', 'Pluma de cisne negro', 23, 'uncommon', 'Una pluma negra con la punta roja. Pesa más de lo que debería, como si tuviera algo adentro.', { b: '#18161c', c: '#a02a2a' }, 'cisne_negro'),
    M('mat_gota_doncella', 'Gota de la doncella', 24, 'rare', 'Una gota de agua que no se seca nunca. Si la ponés al sol, se ve el lago adentro.', { b: '#8ab0d0', c: '#e8f4ff' }, 'ninfa_lago'),
    M('mat_escama_afanc', 'Escama de afanc', 24, 'rare', 'Una escama del tamaño de una mano, dura y verde oscura. Huele a barro de lago.', { t: '#4a5a3a', r: '#2a3a22' }, 'afanc'),
    M('mat_escama_cria_roja', 'Escama de cría roja', 24, 'uncommon', 'Una escamita roja, todavía blanda. Está tibia aunque haga frío.', { b: '#b03a2a', c: '#f08a4a' }, 'cria_dragon_rojo'),
    M('mat_piel_bestia_buscada', 'Piel de la Bestia Buscada', 25, 'rare', 'Un pedazo de piel de leopardo con manchas que se mueven. Si la apoyás en el oído, se oyen ladridos lejos.', { b: '#c0a060', c: '#3a2a1a' }, 'bestia_buscada'),
    M('mat_diente_gigante_monte', 'Muela de gigante', 25, 'rare', 'Una muela del tamaño de un puño. Mejor no preguntar qué masticaba.', { t: '#e0d8c0', r: '#8a7a5a' }, 'gigante_monte'),
    M('mat_pluma_cuervo_baldio', 'Pluma de cuervo baldío', 25, 'uncommon', 'Una pluma negra, opaca, que no brilla con ninguna luz.', { b: '#1a1a20', c: '#4a4a58' }, 'cuervo_baldio'),
    M('mat_yelmo_oxidado', 'Yelmo de buscador', 26, 'rare', 'El yelmo de un caballero que buscó el Grial. Adentro todavía hay una oración rayada con la punta de un cuchillo.', { t: '#8a5a3a', r: '#4a3a2a' }, 'caballero_espectral'),
    M('mat_escudo_altar', 'Escudo del altar', 27, 'rare', 'Un escudo blanco con una copa dorada pintada. Brilla un poco en la oscuridad.', { t: '#f0ece0', r: '#c8a040' }, 'guardian_grial'),
    M('mat_grimorio_avalon', 'Hoja de grimorio de Ávalon', 27, 'rare', 'Una hoja escrita con tinta violeta. Las letras cambian de lugar si no las mirás.', { b: '#e8dcc0', c: '#6a3a9a' }, 'aprendiz_morgana'),
    M('mat_bigote_palug', 'Bigote del Gato de Palug', 28, 'rare', 'Un bigote largo como una espada, duro como el hierro. Tiembla cuando hay peligro cerca.', { b: '#20202a', c: '#e8e8f0' }, 'gato_palug'),
    M('mat_escudo_rojo', 'Escudo rojo de Mordred', 28, 'uncommon', 'Un escudo pintado de rojo encima del azul de Camelot. Se ve el azul en los raspones.', { b: '#8a2a2a', c: '#3a5a9a' }, 'soldado_mordred'),
    M('mat_insignia_traidor', 'Insignia del traidor', 29, 'rare', 'Una insignia de la Mesa Redonda con el nombre rayado. El que la llevaba se sentaba a tres sillas del rey.', { t: '#c8a040', r: '#5a2a2a' }, 'capitan_mordred'),
    M('mat_acero_camelot', 'Acero de Camelot', 22, 'uncommon', 'Acero claro, forjado en las fraguas de la ciudad blanca. Casi todos los que usan armadura en este reino llevan un poco.', { b: '#c8ccd4', c: '#f0f2f8' }),
    M('mat_luz_grial', 'Luz del Grial', 26, 'epic', 'Una chispa dorada que quedó flotando donde estuvo el Grial. Calienta la mano y cura los raspones.', { b: '#f0c860', c: '#fff8d8' }),
    M('mat_acebo_verde', 'Rama de acebo verde', 22, 'legendary', 'La rama que el Caballero Verde llevaba en la mano. Nunca se seca, y en invierno da frutos rojos.', { b: '#2a6a3a', c: '#c02a2a' }, 'caballero_verde'),
    M('mat_corazon_dragon_rojo', 'Corazón del dragón rojo', 25, 'legendary', 'Late todavía, despacito, y quema si lo tocás sin guantes.', { b: '#a02a1a', c: '#ffb050' }, 'dragon_vortigern'),
    M('mat_cuervo_morgana', 'Pluma del cuervo de Morgana', 28, 'legendary', 'Una pluma negra con reflejos violetas. Si la soltás, cae hacia donde está la persona que más te odia.', { b: '#20182a', c: '#9a5ad0' }, 'morgana'),
    M('mat_corona_robada', 'Corona robada', 30, 'legendary', 'La corona de Arturo, abollada por la batalla. Pesa como si tuviera todo un reino adentro.', { t: '#e8c050', c: '#3a5a9a', r: '#8a6a2a' }, 'mordred'),
  ];
  for (const it of items) { if (!it.tint) delete it.tint; if (!it.ownOf) delete it.ownOf; }
  items.push(
    { id: 'pastel_camelot', name: 'Pastel de carne de Camelot', type: 'item', subtype: 'food', icon: '', rarity: 'uncommon', value: 70, weight: 1, stack: 10, foodValue: 13, description: 'El pastel que se sirve en la Mesa Redonda: masa dorada, carne con hierbas y una corona dibujada con el cuchillo.', _src: SRC },
    { id: 'pan_abadia', name: 'Pan de la abadía', type: 'item', subtype: 'food', icon: '', rarity: 'uncommon', value: 80, weight: 1, stack: 10, foodValue: 14, description: 'Pan negro con miel y nueces que hornean los monjes de Glastonbury. Dicen que le rezan antes de meterlo al horno.', _src: SRC },
  );
  S.items = (S.items || []).concat(items);

  // --- armas y armaduras (entre el equipo de su nivel de los otros mundos) ---
  const W = (o) => Object.assign({ type: 'weapon', icon: '', magic: false, _source: SRC }, o);
  const weapons = [
    // Edric el herrero, en Camelot (nivel 24)
    W({ id: 'espada_camelot', name: 'Espada de Camelot', damage: '6d8+6', weight: 3, tier: 24, rarity: 'epic', value: gp(24, 'epic'), description: 'Acero claro con la empuñadura envuelta en cuero azul. Es la espada que el rey les da a los caballeros nuevos.' }),
    W({ id: 'hacha_sajona', name: 'Hacha de los sajones', damage: '6d10+4', weight: 6, tier: 24, rarity: 'epic', value: gp(24, 'epic'), description: 'La hacha barbuda de un jefe sajón, rehecha en la fragua de Edric con acero de Camelot.' }),
    W({ id: 'maza_mesa', name: 'Maza de la Mesa Redonda', damage: '7d8+5', weight: 7, tier: 24, rarity: 'epic', value: gp(24, 'epic'), description: 'Una maza con cabeza de bronce en forma de mesa redonda. Edric dice que es un chiste. Pega en serio.' }),
    W({ id: 'lanza_justa', name: 'Lanza de justa', damage: '6d8+7', weight: 5, tier: 24, rarity: 'epic', value: gp(24, 'epic'), description: 'Una lanza de guerra con una banderita azul. A caballo o a pie, entra igual.', statusEffect: { type: 'shock', chance: 0.15, turns: 1, value: 5 } }),
    W({ id: 'arco_largo_gales', name: 'Arco largo galés', damage: '6d8+5', weight: 2, tier: 24, rarity: 'epic', value: gp(24, 'epic'), description: 'Un arco de tejo más alto que el que lo usa. Los arqueros de las colinas tiran tan lejos que la flecha baja del cielo.' }),
    W({ id: 'daga_escudero', name: 'Daga de misericordia', damage: '6d6+8', weight: 1, tier: 24, rarity: 'epic', value: gp(24, 'epic'), description: 'Una daga fina y larga que entra por las juntas de las armaduras. La llevan todos los escuderos.', statusEffect: { type: 'bleed', chance: 0.2, turns: 2, value: 5 } }),
    W({ id: 'vara_merlin', name: 'Vara de roble de Brocelianda', damage: '6d6+7', weight: 2, tier: 24, rarity: 'epic', magic: true, value: gp(24, 'epic'), description: 'Una vara de roble viejo con un cristal en la punta. Merlín las talla en los ratos libres y se las vende a los que le caen bien.', tint: { c: '#e8f4ff', g: '#8ab8f0' } }),
    // el hermano Anselmo, en la Abadía de Glastonbury (nivel 28)
    W({ id: 'espada_grial', name: 'Espada del buscador', damage: '7d8+6', weight: 3, tier: 28, rarity: 'epic', value: gp(28, 'epic'), description: 'La espada de un caballero del Grial. Tiene una copa grabada en la hoja y no se oxida aunque la dejes bajo la lluvia.' }),
    W({ id: 'hacha_guardian', name: 'Hacha del guardián', damage: '7d10+3', weight: 6, tier: 28, rarity: 'epic', value: gp(28, 'epic'), description: 'Una hacha de hoja blanca que usaban los que cuidaban el altar. Pesa menos de lo que parece.' }),
    W({ id: 'martillo_abadia', name: 'Martillo de la abadía', damage: '8d8+5', weight: 8, tier: 28, rarity: 'epic', value: gp(28, 'epic'), description: 'Un martillo de constructor de catedrales, con la cabeza de hierro bendito. Los monjes dicen que es para las piedras.' }),
    W({ id: 'lanza_longinos', name: 'Lanza del altar', damage: '7d8+7', weight: 5, tier: 28, rarity: 'epic', value: gp(28, 'epic'), description: 'Una lanza que estuvo cien años apoyada al lado del altar. La punta todavía brilla un poco.', statusEffect: { type: 'shock', chance: 0.15, turns: 1, value: 6 } }),
    W({ id: 'arco_avalon', name: 'Arco de manzano de Ávalon', damage: '7d8+5', weight: 2, tier: 28, rarity: 'epic', value: gp(28, 'epic'), description: 'Tallado en una rama de los manzanos de la isla. Huele a manzana y nunca falla con niebla.' }),
    W({ id: 'daga_peregrino', name: 'Daga del peregrino', damage: '7d6+9', weight: 1, tier: 28, rarity: 'epic', value: gp(28, 'epic'), description: 'Una daga corta con una concha en el pomo. Los peregrinos la llevan para el camino, que es largo y tiene bandidos.', statusEffect: { type: 'bleed', chance: 0.2, turns: 2, value: 6 } }),
    W({ id: 'baculo_espino', name: 'Báculo del espino santo', damage: '7d6+8', weight: 2, tier: 28, rarity: 'epic', magic: true, value: gp(28, 'epic'), description: 'Una rama del espino de la abadía, el que florece en invierno. Cuando lanzás un hechizo, le salen flores.', tint: { c: '#fff4f0', g: '#f0b0c0' } }),
    // de los cuatro jefes
    W({ id: 'hacha_verde', name: 'Hacha del Caballero Verde', damage: '7d10+3', weight: 7, tier: 22, rarity: 'legendary', value: gp(22, 'legendary'), description: 'Un hacha enorme de hoja verde. El que la recibe de un golpe... vuelve a ponerse de pie si es digno.', statusEffect: { type: 'bleed', chance: 0.2, turns: 2, value: 5 }, tint: { m: '#3a7a4a', c: '#a0e0a0', g: '#5ac06a' } }),
    W({ id: 'colmillo_vortigern', name: 'Colmillo del Dragón Rojo', damage: '7d6+9', weight: 2, tier: 25, rarity: 'legendary', value: gp(25, 'legendary'), description: 'Un colmillo del dragón, afilado como daga. Sigue caliente: lo que corta se prende fuego.', statusEffect: { type: 'fire', chance: 0.25, turns: 2, value: 6 }, tint: { c: '#ffd0a0', g: '#f06a2a' } }),
    W({ id: 'baculo_morgana', name: 'Báculo de Morgana', damage: '7d6+10', weight: 2, tier: 28, rarity: 'legendary', magic: true, value: gp(28, 'legendary'), description: 'Un bastón de madera negra con una esfera violeta en la punta. Susurra hechizos que todavía no aprendiste.', statusEffect: { type: 'curse', chance: 0.2, turns: 2, value: 6 }, tint: { c: '#e0c8ff', g: '#9a5ad0' } }),
    W({ id: 'clarent', name: 'Clarent, la espada robada', damage: '7d8+10', weight: 3, tier: 30, rarity: 'legendary', value: gp(30, 'legendary'), bane: { families: ['humanoid'], bonus: 5, label: 'Traiciona traidores' }, description: 'La espada de la paz de Camelot, la que se usaba para nombrar caballeros. Mordred la robó y con ella peleó contra su rey.', tint: { m: '#d0d4dc', c: '#ffffff', g: '#e0b040' } }),
    // premio de la última misión (la Excalibur del lago ya existe en el juego: esta es la de la piedra)
    W({ id: 'caliburno', name: 'Caliburno, la espada de la piedra', damage: '7d8+12', weight: 3, tier: 30, rarity: 'legendary', value: gp(30, 'legendary'), bane: { families: ['undead', 'demon'], bonus: 6, label: 'Hoja del rey' }, description: 'La espada que Arturo sacó de la piedra cuando era chico, la que lo hizo rey. Brilla tanto que encandila, y contra muertos y demonios corta todavía más.', statusEffect: { type: 'blind', chance: 0.15, turns: 1, value: 0 }, tint: { m: '#e0e8f4', c: '#ffffff', g: '#8ac8ff' } }),
  ];
  // alto: el simulador (tools/) lo cuenta como equipo que se compra a ese nivel
  for (const w of weapons) if (w.rarity === 'epic') w.alto = true;
  S.weapons = (S.weapons || []).concat(weapons);
  const R = (o) => Object.assign({ type: 'armor', icon: '', magic: false, _source: SRC }, o);
  const armors = [
    // Edric (nivel 24)
    R({ id: 'placa_camelot', name: 'Armadura de Camelot', defense: 13, dodge: 2, weight: 7, tier: 24, rarity: 'epic', value: gp(24, 'epic', 'armor'), description: 'Placas claras con una sobrevesta azul y la corona del rey bordada en el pecho.' }),
    R({ id: 'cota_escudero', name: 'Cota del caballero andante', defense: 11, dodge: 4, weight: 4, tier: 24, rarity: 'epic', value: gp(24, 'epic', 'armor'), description: 'Malla fina debajo de un gambesón de lana. Liviana para viajar de reino en reino buscando aventuras.' }),
    R({ id: 'tunica_merlin', name: 'Túnica de estrellas', defense: 9, dodge: 6, weight: 1, tier: 24, rarity: 'epic', magic: true, mana: 30, value: gp(24, 'epic', 'armor'), description: 'Una túnica azul con estrellas bordadas en hilo de plata. De noche las estrellas se mueven de lugar.' }),
    // Anselmo (nivel 28)
    R({ id: 'placa_grial', name: 'Armadura del Grial', defense: 15, dodge: 2, weight: 7, tier: 28, rarity: 'epic', value: gp(28, 'epic', 'armor'), description: 'Placas blancas con una copa dorada en el pecho. Los monjes las guardaron limpias cincuenta años, esperando a alguien.' }),
    R({ id: 'cota_peregrino', name: 'Cota del peregrino', defense: 13, dodge: 4, weight: 4, tier: 28, rarity: 'epic', value: gp(28, 'epic', 'armor'), description: 'Malla bajo un hábito gris de peregrino. Nadie sospecha de un monje hasta que saca la espada.' }),
    R({ id: 'habito_abadia', name: 'Hábito del espino', defense: 11, dodge: 6, weight: 1, tier: 28, rarity: 'epic', magic: true, mana: 35, value: gp(28, 'epic', 'armor'), description: 'Un hábito de lana tejido por las monjas de la abadía, con una ramita del espino cosida adentro.' }),
    // de los cuatro jefes
    R({ id: 'faja_verde', name: 'Faja verde', defense: 12, dodge: 6, weight: 1, tier: 22, rarity: 'legendary', magic: true, mana: 30, value: gp(22, 'legendary', 'armor'), description: 'Una faja de seda verde con hilos de oro. Dicen que el que la lleva puesta no puede morir de un golpe de hacha.' }),
    R({ id: 'escamas_vortigern', name: 'Escamas del Dragón Rojo', defense: 15, dodge: 2, weight: 7, tier: 25, rarity: 'legendary', value: gp(25, 'legendary', 'armor'), description: 'Escamas rojas cosidas sobre cuero. Ni el fuego del mismo dragón las atraviesa.' }),
    R({ id: 'manto_morgana', name: 'Manto de plumas de Morgana', defense: 13, dodge: 7, weight: 2, tier: 28, rarity: 'legendary', magic: true, mana: 40, value: gp(28, 'legendary', 'armor'), description: 'Un manto de plumas de cuervo negras y violetas. Cuando lanzás un hechizo, se levanta solo como alas.' }),
    R({ id: 'armadura_mordred', name: 'Armadura del Traidor', defense: 18, dodge: 2, weight: 8, tier: 30, rarity: 'legendary', value: gp(30, 'legendary', 'armor'), description: 'Placas negras con pinchos y ribetes rojos, hechas con la magia de Morgana. No se rayan con nada.' }),
  ];
  for (const r of armors) if (r.rarity === 'epic') r.alto = true;
  S.armors = (S.armors || []).concat(armors);

  // ============================================================
  // Gente de Camelot y de la Abadía de Glastonbury
  // ============================================================
  const npcs = [
    { id: 'npc_rey_arturo', name: 'El rey Arturo', role: 'noble', roleName: 'Rey de Camelot', region: 'camelot', look: 'noble', icon: '', sprite: '', services: {},
      dialog: ['Cuando era chico saqué una espada de una piedra y me hicieron rey. Nadie me avisó que después había que seguir siendo rey todos los días.', 'La Mesa es redonda para que nadie se siente en la cabecera. Igual hay quien quiere la cabecera.', 'Mordred es mi sobrino. Lo vi crecer en este salón. Todavía no entiendo en qué momento lo perdí.'],
      sells: [] },
    { id: 'npc_merlin', name: 'Merlín', role: 'sage', roleName: 'Mago de la corte', region: 'camelot', look: 'sage', icon: '', sprite: '', services: {},
      dialog: ['Yo vivo para atrás: me acuerdo de lo que va a pasar y me olvido de lo que pasó. Por eso sé que vas a volver. No me acuerdo si sano.', 'Morgana fue mi mejor alumna. Eso es lo que más me asusta.', 'Si te cruzás una ronda de korrigans en Brocelianda, no bailes. Te lo digo por experiencia: me costó cien años.'],
      sells: ['pocion_curacion_suprema', 'pocion_curacion_divina', 'antidoto', 'venda_limpia', 'pocion_purificadora', 'pocion_mana_suprema', 'pocion_mana_divina', 'elixir_vida', 'linterna', 'vara_merlin', 'tunica_merlin'] },
    { id: 'npc_ginebra', name: 'La reina Ginebra', role: 'noble', roleName: 'Reina de Camelot', region: 'camelot', look: 'noble', icon: '', sprite: '', services: {},
      dialog: ['El rey no duerme. Se queda mirando la Mesa toda la noche, contando las sillas vacías.', 'Los caballeros se fueron a buscar el Grial y no volvió ninguno. Si encontrás uno, decile que acá todavía lo esperan.', 'En Camelot siempre hay lugar en la mesa para el que pelea por los demás.'],
      sells: [] },
    { id: 'npc_herrero_camelot', name: 'Edric el herrero', role: 'blacksmith', roleName: 'Herrero de la corte', region: 'camelot', look: 'blacksmith', icon: '', sprite: '', services: {},
      dialog: ['Forjé las armaduras de media Mesa Redonda. La mitad está en la Tierra Baldía y la otra mitad está con Mordred. Qué negocio.', 'Traeme acero de Camelot y pedazos de lo que vayas cazando. Con eso te hago algo que no se dobla.', 'La espada del rey no la hice yo. Ojalá. Esa salió de una piedra, y la otra, de un lago.'],
      sells: ['gema_temple', 'espada_camelot', 'hacha_sajona', 'maza_mesa', 'lanza_justa', 'arco_largo_gales', 'daga_escudero', 'placa_camelot', 'cota_escudero'] },
    { id: 'npc_posadera_camelot', name: 'Marta la posadera', role: 'tavernkeeper', roleName: 'Posadera de El Dragón Blanco', region: 'camelot', look: 'tavernkeeper', icon: '', sprite: '', services: { restCost: 600 },
      dialog: ['Bienvenido a El Dragón Blanco. Le puse así porque el rojo me parecía de mal gusto.', 'Los caballeros vienen, comen pastel, cuentan aventuras que nunca pasaron y se van sin pagar. Vos tenés cara de que pagás.', 'Si vas a la Tierra Baldía, llevá comida de acá. Allá no crece ni el pasto.'],
      sells: ['pastel_camelot', 'carne_cruda', 'semillas', 'hierba_vida', 'pocion_curacion_mayor', 'antidoto', 'venda_limpia', 'pocion_purificadora', 'pocion_curacion_suprema'], crafts: ['alchemy'] },
    { id: 'npc_monje_glaston', name: 'El hermano Anselmo', role: 'tavernkeeper', roleName: 'Monje guardián de la abadía', region: 'abadia_glaston', look: 'sage', icon: '', sprite: '', services: { restCost: 700 },
      dialog: ['Los caballeros del Grial dejaban acá sus armas antes de entrar al castillo. "A buscar la copa se va limpio", decían. No volvieron a buscarlas.', 'El espino de la abadía florece en invierno. Es la única cosa viva en tres leguas a la redonda.', 'Comé, dormí y rezá si sabés. Si no sabés, comé y dormí, que también sirve.'],
      sells: ['pan_abadia', 'carne_cruda', 'semillas', 'hierba_vida', 'pocion_curacion_mayor', 'antidoto', 'venda_limpia', 'pocion_purificadora', 'pocion_curacion_suprema', 'gema_temple', 'espada_grial', 'hacha_guardian', 'martillo_abadia', 'lanza_longinos', 'arco_avalon', 'daga_peregrino', 'baculo_espino', 'placa_grial', 'cota_peregrino', 'habito_abadia'], crafts: ['alchemy'] },
  ];
  for (const n of npcs) n._source = SRC;
  S.npcs = (S.npcs || []).concat(npcs);

  // ============================================================
  // Misiones (van aparte de la historia principal)
  // ============================================================
  const quests = [
    { id: 'cm1_camino', giver: 'npc_guardia_pueblo', requires: 'mq9d_sombras', minLevel: 20, title: 'El camino blanco',
      offer: 'Pasando la Fortaleza Caída, los muertos que hacen guardia se apartaron de un camino de piedra blanca que nadie había visto. Mi abuelo decía que por ahí se llegaba a Camelot, la ciudad del rey de la Mesa Redonda. Yo creía que era un cuento. ¿Vas a ver?',
      text: 'Tomas el guardia te pide seguir el Camino de Camelot, saliendo de la Fortaleza Caída, y llegar a la ciudad.',
      objectives: [{ type: 'visit', region: 'camelot', text: 'Seguí el Camino de Camelot y llegá a Camelot' }],
      done: 'Las puertas de la ciudad blanca están abiertas. Un viejo de barba larga y sombrero en punta te espera en la entrada: "Llegaste justo a tiempo. O un poco tarde. Nunca me acuerdo cuál de las dos. Pasá, que el rey quiere conocerte."', reward: PRIZE(20, 'visit') },
    { id: 'cm2_negros', giver: 'npc_rey_arturo', requires: 'cm1_camino', minLevel: 20, turnIn: true, title: 'Los caballeros sin escudo',
      offer: 'Hay caballeros de armadura negra cortando el camino. No llevan escudo de armas porque les da vergüenza decir a quién sirven. Yo sé a quién: a mi sobrino. Echalos del camino, así los mercaderes vuelven a Camelot.',
      text: 'El rey Arturo quiere que derrotes a cuatro caballeros negros en el Camino de Camelot o en los Campos del Torneo.',
      objectives: [{ type: 'kill', enemy: 'caballero_negro', count: 4, text: 'Derrotá a cuatro caballeros negros' }],
      done: 'Arturo asiente despacio. "Cuatro menos. Antes los nombraba yo caballeros. Ahora mando a alguien a pelear contra ellos." Te ofrece una silla en la Mesa Redonda. Está gastada: era de un caballero que se fue con Mordred.', reward: Object.assign(PRIZE(20, 'common'), { items: [['pastel_camelot', 3]] }) },
    { id: 'cm3_acero', giver: 'npc_herrero_camelot', requires: 'cm2_negros', minLevel: 21, turnIn: true, title: 'Acero para la Mesa',
      offer: 'Si te vas a sentar en la Mesa, vas a necesitar algo mejor que eso. Conseguime cinco de acero de Camelot: lo llevan encima los caballeros, los soldados y hasta los caballos de guerra.',
      text: 'Edric necesita cinco de acero de Camelot. Lo sueltan los que pelean con armas o armadura: caballeros, escuderos, soldados, sajones, gigantes, lebreles y corceles de guerra.',
      objectives: [{ type: 'collect', item: 'mat_acero_camelot', count: 5, text: 'Conseguí cinco de acero de Camelot' }],
      done: 'Edric mete el acero en la fragua y le pega hasta que canta. "Listo. Ahora andá a ver a la reina, que anda preocupada por un gigante verde que vino a la corte el año pasado."', reward: PRIZE(21, 'common') },
    { id: 'cm4_verde', giver: 'npc_ginebra', requires: 'cm3_acero', minLevel: 22, turnIn: true, hunt: true, title: 'Un golpe por otro golpe',
      offer: 'El año pasado entró un gigante verde a caballo al salón y desafió a todos: "Que alguien me pegue un golpe con mi hacha, y en un año yo le devuelvo el golpe". Un caballero le cortó la cabeza... y el gigante la levantó del piso y se fue. Pasó el año. Nuestro caballero no volvió de la Capilla Verde. Es para nivel 22.',
      text: 'Derrotá al Caballero Verde en la Capilla Verde (saliendo del Bosque de Brocelianda) y volvé con la reina Ginebra.',
      objectives: [{ type: 'kill', enemy: 'caballero_verde', count: 1, text: 'Derrotá al Caballero Verde' }],
      done: 'Ginebra se tapa la boca cuando le contás que el gigante se rió al caer. "Entonces era una prueba, no una venganza. Y la pasaste." Del bosque vuelve caminando, flaco y vivo, el caballero que nadie esperaba ver.', reward: PRIZE(22, 'boss') },
    { id: 'cm5_hadas', giver: 'npc_merlin', requires: 'cm4_verde', minLevel: 23, turnIn: true, title: 'El bosque de Merlín',
      offer: 'Brocelianda era mi bosque. Ahí dormí cien años, pero esa es otra historia. Ahora las hadas oscuras le hacen caso a Morgana y no dejan pasar a nadie hacia el lago. Espantá a unas cuantas.',
      text: 'Merlín quiere que derrotes a cuatro hadas del bosque oscuro en Brocelianda.',
      objectives: [{ type: 'kill', enemy: 'hada_oscura', count: 4, text: 'Derrotá a cuatro hadas del bosque oscuro' }],
      done: '"Bien. El camino al lago está libre." Merlín se rasca la barba. "Ahora viene la parte que me acuerdo mal: el lago, una espada, una dama... y algo con dientes."', reward: PRIZE(23, 'common') },
    { id: 'cm6_afanc', giver: 'npc_posadera_camelot', requires: 'cm5_hadas', minLevel: 24, turnIn: true, title: 'Lo que nada en el lago',
      offer: 'Mi marido es pescador en el Lago de la Dama. Hace un mes que no saca nada: dice que el afanc tapó los ríos y se está comiendo todos los peces. Y ayer casi se come el bote. Con mi marido adentro.',
      text: 'Marta quiere que derrotes a dos afancs en el Lago de la Dama.',
      objectives: [{ type: 'kill', enemy: 'afanc', count: 2, text: 'Derrotá a dos afancs' }],
      done: 'Marta te sirve el pastel más grande que viste. "Mi marido dice que con el afanc fuera, de noche se ve una mano blanca que sale del agua. Que señala hacia las colinas. Él no sabe qué quiere decir. Merlín seguro que sí."', reward: Object.assign(PRIZE(24, 'common'), { items: [['pastel_camelot', 3]] }) },
    { id: 'cm7_dragon', giver: 'npc_merlin', requires: 'cm6_afanc', minLevel: 25, turnIn: true, hunt: true, title: 'El dragón de la torre',
      offer: 'Cuando era chico, un rey quería levantar una torre en las Colinas de Gales y se le caía todas las noches. Yo le dije por qué: abajo peleaban un dragón rojo y uno blanco. El blanco se fue. El rojo se quedó dormido... hasta ahora. Morgana lo despertó. Es para nivel 25.',
      text: 'Derrotá al Dragón Rojo de Vortigern en el Pozo de Vortigern (saliendo de las Colinas de Gales) y volvé con Merlín.',
      objectives: [{ type: 'kill', enemy: 'dragon_vortigern', count: 1, text: 'Derrotá al Dragón Rojo de Vortigern' }],
      done: 'Merlín se queda mirando el fuego un rato largo. "Me acuerdo de este momento. Es cuando me doy cuenta de que el rey está enfermo, y de que la tierra se enferma con él. Andá a la abadía de Glastonbury. Ahí empieza la parte triste."', reward: PRIZE(25, 'boss') },
    { id: 'cm8_grial', giver: 'npc_monje_glaston', requires: 'cm7_dragon', minLevel: 26, turnIn: true, title: 'Los que buscaron el Grial',
      offer: 'Los caballeros que buscaron el Grial no descansan. Siguen dando vueltas por el castillo, cuidando un altar vacío, y atacan a todo el que llega. Liberalos: derrotalos, así sus almas pueden irse.',
      text: 'El hermano Anselmo quiere que derrotes a cuatro caballeros del Grial en la Tierra Baldía o en el Castillo del Grial.',
      objectives: [{ type: 'kill', enemy: 'caballero_espectral', count: 4, text: 'Derrotá a cuatro caballeros del Grial' }],
      done: 'Anselmo prende cuatro velas en la capilla. "Gracias. Uno de ellos, antes de irse, dijo algo: que el Grial no se perdió. Que se lo llevó Morgana a Ávalon, para que la tierra no se cure nunca y el rey no se levante más."', reward: Object.assign(PRIZE(26, 'common'), { items: [['pan_abadia', 3]] }) },
    { id: 'cm9_morgana', giver: 'npc_monje_glaston', requires: 'cm8_grial', minLevel: 28, turnIn: true, hunt: true, title: 'La hechicera de Ávalon',
      offer: 'Morgana vive en su torre, en la punta de Ávalon. La isla aparece solo con niebla: pasando el Castillo del Grial, seguí la bruma. Ella le dio a Mordred su ejército y su armadura. Si cae ella, Mordred queda solo. Es para nivel 28.',
      text: 'Derrotá a Morgana, la Hechicera de Ávalon, en la Torre de Morgana (pasando las Brumas de Ávalon) y volvé con el hermano Anselmo.',
      objectives: [{ type: 'kill', enemy: 'morgana', count: 1, text: 'Derrotá a Morgana, la Hechicera de Ávalon' }],
      done: 'Esa noche el espino de la abadía se llena de flores, y en la Tierra Baldía aparece pasto. Anselmo llora sin vergüenza. "La tierra se está curando. Ahora volvé a Camelot. El rey te necesita: Mordred ya marcha."', reward: PRIZE(28, 'boss') },
    { id: 'cm10_llanura', giver: 'npc_rey_arturo', requires: 'cm9_morgana', minLevel: 29, turnIn: true, title: 'La llanura de Camlann',
      offer: 'Mordred juntó su ejército en la llanura de Camlann. Sus capitanes eran caballeros de mi Mesa: los conozco a todos por el nombre. Si caen los capitanes, los soldados vuelven a casa. Por favor, no me pidas que vaya a verlos.',
      text: 'El rey Arturo quiere que derrotes a tres capitanes de Mordred en la Llanura de Camlann.',
      objectives: [{ type: 'kill', enemy: 'capitan_mordred', count: 3, text: 'Derrotá a tres capitanes de Mordred' }],
      done: 'Arturo escucha los nombres de los tres capitanes y no dice nada. Después se para, se pone la armadura y saca la espada. "Ahora queda uno solo, y ese es mío también. Pero no puedo pelear contra mi sobrino. ¿Vas en mi lugar?"', reward: PRIZE(29, 'common') },
    { id: 'cm11_mordred', giver: 'npc_rey_arturo', requires: 'cm10_llanura', minLevel: 30, turnIn: true, hunt: true, title: 'La última batalla',
      offer: 'Mordred espera en el Campo de Camlann, con mi corona puesta sobre el yelmo y Clarent en la mano, la espada con la que yo nombraba caballeros. Llevá esto. Es la espada que saqué de la piedra cuando era chico. Hace años que pesa demasiado para mí. Es para nivel 30.',
      text: 'Derrotá a Mordred, el Traidor, en el Campo de Camlann (saliendo de la Llanura de Camlann) y volvé con el rey Arturo.',
      objectives: [{ type: 'kill', enemy: 'mordred', count: 1, text: 'Derrotá a Mordred, el Traidor' }],
      done: 'Le devolvés la corona al rey. Arturo la mira, la deja en el centro de la Mesa Redonda y se sienta en una silla cualquiera. "Quedate con la espada. La piedra me la dio para defender el reino, y el reino ahora lo defendiste vos." Las campanas de Camelot suenan toda la noche.', reward: Object.assign(PRIZE(30, 'boss'), { items: [['caliburno', 1]] }) },
  ];
  for (const q of quests) q._source = SRC;
  S.quests = (S.quests || []).concat(quests);
})(window.Aventurs);
