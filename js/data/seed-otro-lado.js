/* ============================================================
   Aventurs — v3.192: El Otro Lado (el mundo espejo)
   Pedido de Anibal: un mundo entero para los niveles 31 a 35.
   Del otro lado del Lago Espejo hay un reino igual al nuestro, pero
   al revés: árboles con las raíces para arriba, un Pueblo Inicial
   vacío, un mar de vidrio. Ahí viven los reflejos. Su reina, Ilvane,
   quiere cruzar el lago y cambiar a cada persona del reino por su
   reflejo. Se entra por el Reflejo del Lago (una puerta en el agua,
   al lado del Lago Espejo).
   La base es Villa Azogue: reflejos que no quieren ser de nadie y
   gente que cayó del otro lado hace años.
   Tres jefes: Narvex, el Ladrón de Caras (32), Vitrea, la Sierpe de
   Cristal (34), e Ilvane, la Reina del Revés (35).
   Equipo propio (vara de v3.187: armas +1,2 de daño promedio y
   armaduras +0,4 de defensa por nivel sobre el equipo eterno del 25).
   Todo lo nuevo está acá; lo de antes no cambia, solo se le suma un camino.
   ============================================================ */

(function (A) {
  'use strict';
  const S = A.Seed = A.Seed || {};
  const B = A.Balance;
  const SRC = 'v392';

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
  // Premios con la vara de v3.185: común ≈ media pieza de su nivel + 8% de la XP del nivel;
  // jefe ≈ una pieza + 20%; llegar a un lugar ≈ 20% de pieza + 5%.
  const XPN = (l) => (B.Progression && B.Progression.xpToNext ? B.Progression.xpToNext(l) : 150000);
  const round = (n, k) => Math.round(n / k) * k;
  const PRIZE = (l, kind) => {
    const f = { visit: [0.2, 0.05], common: [0.5, 0.08], boss: [1, 0.2] }[kind];
    return { xp: round(XPN(l) * f[1], 100), coins: round(gp(l, 'epic') * f[0], 500) };
  };

  // ============================================================
  // Lugares (abajo a la derecha del mapa, pasando el Infierno)
  // ============================================================
  const D_ = 'dream';
  const regions = [
    { id: 'portal_espejo', name: 'Reflejo del Lago', type: 'road', biome: 'portal', portal: 'mirror', tier: [31, 31], connections: ['lago_espejo', 'villa_azogue'], distance: 1, pos: { x: 2400, y: 1045 }, labelAt: 'r', icon: '',
      description: 'En un rincón del Lago Espejo, el agua no refleja el cielo de arriba sino otro: plateado, sin sol. Si metés la mano, del otro lado alguien te la agarra.',
      unlockConditions: { minLevel: 31, requiredQuests: ['mq10a_devorador'], warningText: 'El reflejo del lago es solo un reflejo. Hasta el nivel 31, el agua no te deja pasar.' }, encounter: NO_FIGHT },
    { id: 'villa_azogue', name: 'Villa Azogue', type: 'safe', biome: D_, paisaje: 'espejo', tier: [31, 31], connections: ['portal_espejo', 'bosque_reves', 'ciudad_reves'], distance: 1, pos: { x: 2630, y: 2750 }, labelAt: 'l', icon: '',
      description: 'Un pueblito a orillas de un lago de plata. Las casas tienen las ventanas del lado de adentro y las chimeneas echan el humo para abajo. Acá viven los reflejos que no quieren ser de nadie.',
      unlockConditions: LOCK(31), encounter: FIGHT },
    { id: 'bosque_reves', name: 'Bosque del Revés', type: 'combat', biome: D_, paisaje: 'espejo', tier: [31, 32], connections: ['villa_azogue', 'laberinto_espejos'], distance: 2, pos: { x: 2780, y: 2645 }, labelAt: 't', icon: '',
      description: 'Los árboles tienen las raíces al aire y las ramas enterradas. Las hojas caen para arriba. Si mirás tu sombra, a veces no te está siguiendo.',
      unlockConditions: LOCK(31, 'Del otro lado del espejo todo pega más fuerte. Antes del nivel 31, mejor no.'), encounter: FIGHT },
    { id: 'ciudad_reves', name: 'Pueblo del Revés', type: 'combat', biome: D_, paisaje: 'espejo', tier: [32, 33], connections: ['villa_azogue', 'laberinto_espejos', 'mar_vidrio', 'galeria_caras'], distance: 2, pos: { x: 2810, y: 2890 }, labelAt: 'b', icon: '',
      description: 'Es el Pueblo Inicial, calle por calle... pero al revés, gris y vacío. La gente que camina por acá tiene tu misma ropa. Y no tiene cara.',
      unlockConditions: LOCK(32), encounter: FIGHT },
    { id: 'laberinto_espejos', name: 'Laberinto de Espejos', type: 'combat', biome: D_, paisaje: 'espejo', tier: [33, 34], connections: ['bosque_reves', 'ciudad_reves', 'mar_vidrio', 'jardines_reina'], distance: 2, pos: { x: 3050, y: 2740 }, labelAt: 't', icon: '',
      description: 'Pasillos de cristal que se doblan solos. En cada espejo hay alguien parecido a vos, haciendo algo que vos no hiciste.',
      unlockConditions: LOCK(33), encounter: FIGHT },
    { id: 'mar_vidrio', name: 'Mar de Vidrio', type: 'combat', biome: D_, paisaje: 'espejo', tier: [33, 34], connections: ['ciudad_reves', 'laberinto_espejos', 'jardines_reina', 'grieta_vidrio'], distance: 2, pos: { x: 3080, y: 3000 }, labelAt: 'b', icon: '',
      description: 'Un mar quieto, duro como el vidrio. Se puede caminar arriba, y abajo, entre las olas congeladas, nadan cosas transparentes.',
      unlockConditions: LOCK(33), encounter: FIGHT },
    { id: 'jardines_reina', name: 'Jardines de la Reina', type: 'combat', biome: D_, paisaje: 'espejo', tier: [34, 35], connections: ['laberinto_espejos', 'mar_vidrio', 'trono_reves'], distance: 2, pos: { x: 3320, y: 2850 }, labelAt: 'b', icon: '',
      description: 'Rosas grises, fuentes que caen para arriba y cipreses de plata. Los guardias de la reina caminan en fila, todos iguales, todos sin hacer ruido.',
      unlockConditions: LOCK(34), encounter: FIGHT },
    { id: 'galeria_caras', name: 'Galería de las Caras', type: 'lair', boss: 'narvex', biome: D_, paisaje: 'espejo', tier: [32, 32], connections: ['ciudad_reves'], distance: 1, pos: { x: 2700, y: 3060 }, labelAt: 'b', icon: '',
      description: 'Un salón largo, lleno de máscaras de porcelana colgadas de las paredes. Cada máscara es la cara de alguien del Pueblo del Revés. Algunas todavía parpadean.',
      unlockConditions: LOCK(32), encounter: NO_FIGHT, altar: null },
    { id: 'grieta_vidrio', name: 'Grieta de Cristal', type: 'lair', boss: 'vitrea', biome: D_, paisaje: 'espejo', tier: [34, 34], connections: ['mar_vidrio'], distance: 1, pos: { x: 3350, y: 3060 }, labelAt: 'b', icon: '',
      description: 'Donde el Mar de Vidrio se rompió hay una cueva de cristal helado. Por las paredes se ve pasar, despacio, algo largo y transparente.',
      unlockConditions: LOCK(34), encounter: NO_FIGHT, altar: null },
    { id: 'trono_reves', name: 'Palacio del Revés', type: 'lair', boss: 'reina_reves', biome: D_, paisaje: 'espejo', tier: [35, 35], connections: ['jardines_reina'], distance: 1, pos: { x: 3550, y: 2710 }, labelAt: 'l', icon: '',
      description: 'El castillo de la reina, igual a uno que conocés... pero del otro lado. Desde la torre más alta se ve el Lago Espejo, y a través del lago, tu mundo.',
      unlockConditions: LOCK(35), encounter: NO_FIGHT, altar: null },
  ];
  for (const r of regions) r._source = SRC;
  S.regions = (S.regions || []).concat(regions);
  // el Lago Espejo ahora también lleva al reflejo
  const lago = S.regions.find((x) => x.id === 'lago_espejo');
  if (lago && !(lago.connections || []).includes('portal_espejo')) lago.connections = (lago.connections || []).concat('portal_espejo');

  // ============================================================
  // Criaturas del otro lado
  // ============================================================
  const D = (o) => Object.assign({ icon: '', tameable: false, autoLoot: true, _source: SRC }, o);
  const BOSS_SPAWN = { min: 1, max: 1, weight: 1, groupable: false };
  const own = (id, ch) => ({ itemId: id, chance: ch || 0.45, kind: 'own' });
  const AZ = (ch) => ({ itemId: 'mat_azogue', chance: ch || 0.25, kind: 'related' });
  const LAG = (ch) => ({ itemId: 'mat_lagrima_espejo', chance: ch || 0.06, kind: 'related' });
  const E = ['mirror'];
  const enemies = [
    // ---------------- el Bosque del Revés ----------------
    D({ id: 'polilla_azogue', name: 'Polilla de azogue', tier: 31, category: 'weak', family: ['insect'], tags: ['flying', 'swarm', 'light'], biome: [D_], speed: 13, regions: ['bosque_reves', 'villa_azogue'], spawn: SPAWN(2, 3), ...stats(31, 'weak', { hp: 0.95 }), skills: ['vuelo', 'polvo_sueno', 'destello'],
      description: 'Sus alas son dos espejitos de plata líquida. Cuando las abre de golpe, te ves a vos mismo encandilado.',
      drops: [own('mat_ala_azogue'), AZ(0.2)] }),
    D({ id: 'lobo_cristal', name: 'Lobo de cristal', tier: 31, category: 'normal', family: ['beast', 'construct'], tags: ['pack', 'stone'], biome: [D_], speed: 14, regions: ['bosque_reves'], spawn: SPAWN(1, 2), ...stats(31, 'normal', { dmg: 1.05 }), skills: ['manada', 'mordida', 'espinas'],
      description: 'Un lobo hecho de vidrio rajado. No hace ruido al correr, pero cuando aúlla suena como una copa que se rompe. Si le pegás, te cortás.',
      drops: [own('mat_colmillo_cristal_lobo'), AZ()] }),
    D({ id: 'cuervo_espejo', name: 'Cuervo espejo', tier: 31, category: 'weak', family: ['beast', 'flying'], tags: ['flying', 'agile'], biome: [D_], speed: 15, regions: ['bosque_reves', 'mar_vidrio'], spawn: SPAWN(2, 3), ...stats(31, 'weak'), skills: ['vuelo', 'picotazo', 'robar'],
      description: 'Las plumas de las alas son astillas de espejo. Le gusta todo lo que brilla, sobre todo lo que llevás en la bolsa.',
      drops: [own('mat_pluma_espejo'), AZ(0.2)] }),
    D({ id: 'arbol_reves', name: 'Árbol del revés', tier: 32, category: 'strong', family: ['plant'], tags: ['slow', 'grab', 'regen'], biome: [D_], speed: 8, regions: ['bosque_reves'], spawn: SPAWN(1, 1), ...stats(32, 'strong', { hp: 1.1, dmg: 0.95 }), skills: ['agarre', 'regeneracion', 'piel_gruesa', 'aturdir'],
      description: 'Camina con las ramas y tiene las raíces arriba, como una corona. En el tronco tiene una cara que grita sin hacer ruido.',
      drops: [own('mat_raiz_reves', 0.55), AZ()] }),

    // ---------------- el Pueblo del Revés ----------------
    D({ id: 'vecino_reves', name: 'Vecino sin cara', tier: 32, category: 'normal', family: ['humanoid', 'spirit'], tags: ['charm'], biome: [D_], speed: 11, regions: ['ciudad_reves', 'villa_azogue'], spawn: SPAWN(1, 3), ...stats(32, 'normal'), skills: ['remedo', 'encantar', 'agarre'],
      description: 'Es el reflejo de alguien del Pueblo Inicial. Tiene su ropa y su forma de caminar, pero donde va la cara tiene un espejito ovalado. Se ve tu cara ahí.',
      drops: [own('mat_espejito_ovalado'), AZ()] }),
    D({ id: 'gato_reves', name: 'Gato del revés', tier: 32, category: 'weak', family: ['beast'], tags: ['agile', 'curse'], biome: [D_], speed: 15, regions: ['ciudad_reves'], spawn: SPAWN(1, 3), ...stats(32, 'weak', { dmg: 1.05 }), skills: ['escurridizo', 'zarpazo', 'maldicion'],
      description: 'Un gato negro con ojos de espejo. Del lado de acá, si se te cruza, la mala suerte la tiene él... hasta que te mira.',
      drops: [own('mat_ojo_gato_espejo'), AZ(0.2)] }),
    D({ id: 'sombra_suelta', name: 'Sombra suelta', tier: 32, category: 'weak', family: ['spirit'], tags: ['shadow', 'ethereal'], biome: [D_], speed: 13, regions: ['ciudad_reves', 'laberinto_espejos'], spawn: SPAWN(2, 3), ...stats(32, 'weak', { hp: 0.9 }), skills: ['etereo', 'oscuridad', 'drenar'],
      description: 'La sombra de alguien que se quedó del lado de allá. Se despegó del suelo y anda buscando a quién pegarse.',
      drops: [own('mat_jiron_sombra'), LAG(0.04)] }),
    D({ id: 'espejo_vivo', name: 'Espejo con hambre', tier: 33, category: 'normal', family: ['construct', 'aberration'], tags: ['gaze'], biome: [D_], speed: 9, regions: ['ciudad_reves', 'laberinto_espejos'], spawn: SPAWN(1, 2), ...stats(33, 'normal', { hp: 1.05 }), skills: ['constructo', 'mordida', 'mirada', 'antimagia'],
      description: 'Un espejo de pie con marco de plata, patitas de garra y dientes alrededor del vidrio. Si te ves adentro, ya te está mordiendo.',
      drops: [own('mat_marco_plata'), LAG()] }),
    D({ id: 'marioneta_rota', name: 'Marioneta rota', tier: 33, category: 'normal', family: ['construct'], tags: ['agile', 'charm'], biome: [D_], speed: 13, regions: ['ciudad_reves'], spawn: SPAWN(1, 2), ...stats(33, 'normal', { hp: 0.95 }), skills: ['doble', 'escurridizo', 'encantar'],
      description: 'Un bufón de porcelana rajada. Los hilos suben hasta el cielo y nadie sabe quién los mueve. Baila mientras pelea.',
      drops: [own('mat_porcelana_rajada'), AZ()] }),

    // ---------------- el Laberinto de Espejos ----------------
    D({ id: 'doble_oscuro', name: 'Doble oscuro', tier: 33, category: 'normal', family: ['spirit', 'humanoid'], tags: ['shadow', 'dark'], biome: [D_], speed: 13, regions: ['laberinto_espejos'], spawn: SPAWN(1, 2), ...stats(33, 'normal', { dmg: 1.05 }), skills: ['doble', 'remedo', 'ilusion', 'oscuridad'],
      description: 'Tiene tu misma espada, tu misma forma de pararte y tus mismos ojos... pero blancos. Sabe lo que vas a hacer un segundo antes que vos.',
      drops: [own('mat_humo_doble'), LAG(0.08)] }),
    D({ id: 'guardia_espejo', name: 'Guardia de espejo', tier: 33, category: 'strong', family: ['construct', 'humanoid'], tags: ['armored', 'guard', 'light'], biome: [D_], speed: 10, regions: ['laberinto_espejos', 'jardines_reina'], spawn: SPAWN(1, 1), ...stats(33, 'strong', { armor: 1 }), skills: ['guardia', 'caparazon', 'destello', 'aguante'],
      description: 'Un soldado de la reina con armadura pulida como un espejo y un escudo redondo que te devuelve la luz a los ojos.',
      drops: [own('mat_placa_espejo', 0.55), AZ()] }),
    D({ id: 'dama_vidrio', name: 'Dama de vidrio', tier: 34, category: 'normal', family: ['spirit', 'undead'], tags: ['ethereal', 'scream', 'charm'], biome: [D_], speed: 12, regions: ['laberinto_espejos', 'jardines_reina'], spawn: SPAWN(1, 2), ...stats(34, 'normal', { hp: 0.9 }), skills: ['etereo', 'lamento', 'encantar', 'miedo'],
      description: 'Una dama de la corte con el vestido de vidrio. Se quedó mirándose al espejo tanto tiempo que se volvió reflejo, y ahora llora porque no se puede ver.',
      drops: [own('mat_velo_vidrio'), LAG()] }),

    // ---------------- el Mar de Vidrio ----------------
    D({ id: 'tiburon_vidrio', name: 'Tiburón de vidrio', tier: 33, category: 'normal', family: ['marine', 'beast'], tags: ['aquatic', 'hunter'], biome: [D_], speed: 14, regions: ['mar_vidrio'], spawn: SPAWN(1, 2), ...stats(33, 'normal', { dmg: 1.05, hp: 0.95 }), skills: ['mordida', 'sumergirse', 'sed_sangre'],
      description: 'Nada adentro del mar de vidrio como si fuera agua. Es transparente: solo lo ves cuando ya abrió la boca.',
      drops: [own('mat_diente_vidrio'), AZ()] }),
    D({ id: 'ermitano_vidrio', name: 'Ermitaño de espejo', tier: 34, category: 'strong', family: ['marine', 'beast'], tags: ['armored', 'grab'], biome: [D_], speed: 8, regions: ['mar_vidrio'], spawn: SPAWN(1, 1), ...stats(34, 'strong', { armor: 1, hp: 1.05 }), skills: ['caparazon', 'agarre', 'espinas', 'piel_gruesa'],
      description: 'Un cangrejo ermitaño del tamaño de un carro que se metió adentro de un espejo roto. Las puntas del vidrio le sirven de lanzas.',
      drops: [own('mat_pinza_ermitano_espejo', 0.55), LAG(0.08)] }),

    // ---------------- los Jardines de la Reina ----------------
    D({ id: 'grifo_azogue', name: 'Grifo de azogue', tier: 35, category: 'normal', family: ['beast', 'flying'], tags: ['flying', 'fast'], biome: [D_], speed: 15, regions: ['jardines_reina'], spawn: SPAWN(1, 2), ...stats(35, 'normal'), skills: ['vuelo', 'picada', 'zarpazo', 'rugido'],
      description: 'El grifo de la reina, con las plumas de plata que se derrite y se vuelve a armar. Vigila los jardines desde arriba.',
      drops: [own('mat_pluma_azogue'), LAG(0.08)] }),
    D({ id: 'coloso_azogue', name: 'Coloso de azogue', tier: 35, category: 'strong', family: ['elemental', 'giant'], tags: ['big', 'regen', 'heavy'], biome: [D_], speed: 8, regions: ['jardines_reina'], spawn: SPAWN(1, 1), ...stats(35, 'strong', { hp: 1.1, dmg: 0.95 }), skills: ['gigante', 'pisoton', 'regeneracion', 'gelatinoso'],
      description: 'Un gigante de plata líquida, sin cara. Si le abrís un agujero, el azogue corre y lo vuelve a tapar. Deja charcos brillantes donde pisa.',
      drops: [own('mat_gota_coloso', 0.55), AZ(0.35)] }),
    D({ id: 'caballero_espejos', name: 'Caballero de espejos', tier: 35, category: 'strong', family: ['construct', 'humanoid'], tags: ['armored', 'guard', 'light'], biome: [D_], speed: 10, regions: ['jardines_reina'], spawn: SPAWN(1, 1), ...stats(35, 'strong'), skills: ['guardia', 'barrido', 'destello', 'aguante'],
      description: 'El capitán de la guardia de la reina: una armadura hecha de mil espejos rotos, con un espadón de vidrio. Cada pedazo refleja una pelea distinta.',
      drops: [own('mat_esquirla_capitan', 0.55), LAG(0.1)] }),

    // ---------------- los tres del otro lado ----------------
    D({ id: 'narvex', name: 'Narvex, el Ladrón de Caras', tier: 32, category: 'boss', family: ['spirit', 'humanoid', 'legendary'], tags: ['charm', 'magic', 'dark'], biome: [D_], speed: 13, regions: ['galeria_caras'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(32, 'boss', { hp: 1.55, dmg: 1.2 }), skills: ['ilusion', 'remedo', 'encantar', 'robar', 'miedo', 'invocar', 'enfurecer'], summons: { id: 'vecino_reves', count: 2, hp: 0.5 },
      defeatText: 'Las máscaras del abrigo de {E} se caen y se rompen contra el piso. En el Pueblo del Revés, los vecinos se tocan la cara: por primera vez en años, tienen una.',
      description: 'Un señor altísimo, de abrigo largo, con la cara lisa como un espejo. Le roba la cara a los reflejos y las cuelga de su abrigo. Dicen que está buscando una que le quede bien.',
      drops: [{ itemId: 'mat_mascara_narvex', chance: 1, kind: 'own' }, LAG(0.4), { itemId: 'baston_narvex', chance: 0.2, kind: 'unique' }, { itemId: 'levita_narvex', chance: 0.2, kind: 'unique' }] }),
    D({ id: 'vitrea', name: 'Vitrea, la Sierpe de Cristal', tier: 34, category: 'boss', family: ['marine', 'dragon', 'legendary'], tags: ['big', 'ancient', 'aquatic', 'ice'], biome: [D_], speed: 12, regions: ['grieta_vidrio'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(34, 'boss', { hp: 1.0, dmg: 0.8 }), skills: ['gigante', 'piel_gruesa', 'constriccion', 'mordida', 'rafaga', 'invocar', 'enfurecer'], summons: { id: 'tiburon_vidrio', count: 1, hp: 0.45 },
      defeatText: '{E} se raja de punta a punta con un sonido que se oye en todo el mar. Los pedazos caen despacio, y el Mar de Vidrio, por primera vez, se mueve como agua.',
      description: 'Una serpiente de cristal tan larga que nadie le vio las dos puntas juntas. Cuando nada, el mar se congela atrás de ella: el Mar de Vidrio es su rastro.',
      drops: [{ itemId: 'mat_escama_vitrea', chance: 1, kind: 'own' }, LAG(0.6), { itemId: 'lanza_vitrea', chance: 0.2, kind: 'unique' }, { itemId: 'escamas_vitrea', chance: 0.2, kind: 'unique' }] }),
    D({ id: 'reina_reves', name: 'Ilvane, la Reina del Revés', tier: 35, category: 'boss', family: ['spirit', 'fey', 'legendary'], tags: ['magic', 'charm', 'light', 'ancient'], biome: [D_], speed: 13, regions: ['trono_reves'], spawn: BOSS_SPAWN, autoLoot: false,
      ...stats(35, 'boss', { hp: 1.6, dmg: 1.4 }), skills: ['destello', 'encantar', 'antimagia', 'doble', 'barrido', 'invocar', 'enfurecer'], summons: { id: 'doble_oscuro', count: 1, hp: 0.5 },
      defeatText: 'El vestido de {E} se desarma en mil espejitos que caen como lluvia. En cada uno se ve a una persona de tu mundo, tranquila, sin saber de qué se salvó.',
      description: 'Es el reflejo de una reina que nadie recuerda. Se cansó de copiar lo que hacen los de este lado: quiere cruzar el lago con su ejército y cambiar a cada persona del reino por su reflejo.',
      drops: [{ itemId: 'mat_corona_reves', chance: 1, kind: 'own' }, LAG(0.8), { itemId: 'espada_reves', chance: 0.2, kind: 'unique' }, { itemId: 'vestido_espejos', chance: 0.2, kind: 'unique' }] }),
  ];
  for (const e of enemies) { e.tags = e.tags.concat(E); for (const d of e.drops || []) d.source = SRC; }
  S.enemies = (S.enemies || []).concat(enemies);

  // ============================================================
  // Objetos
  // ============================================================
  const M = (id, name, t, rarity, description, tint, ownOf) => ({ id, name, type: 'item', subtype: 'material', rarity, value: val(t, rarity), weight: 0, stack: 99, description, tint, ownOf, _src: SRC });
  const items = [
    M('mat_ala_azogue', 'Ala de polilla de azogue', 31, 'uncommon', 'Un espejito blando que se dobla como tela. Si lo movés rápido, encandila.', { b: '#a8b0c0', c: '#e8eef8' }, 'polilla_azogue'),
    M('mat_colmillo_cristal_lobo', 'Colmillo de cristal', 31, 'uncommon', 'Un colmillo de vidrio con una raja en el medio. Corta mejor que un cuchillo.', { t: '#c8d8e8', r: '#7088a8' }, 'lobo_cristal'),
    M('mat_pluma_espejo', 'Pluma espejo', 31, 'uncommon', 'Una pluma negra con la punta de espejo. Cuidado al agarrarla: corta.', { b: '#2a2a32', c: '#d0d8e8' }, 'cuervo_espejo'),
    M('mat_raiz_reves', 'Raíz del revés', 32, 'rare', 'Una raíz que crece para arriba. Si la ponés en una maceta, se trepa al techo.', { b: '#7a6a52', c: '#c0b8a8' }, 'arbol_reves'),
    M('mat_espejito_ovalado', 'Espejito ovalado', 32, 'uncommon', 'La cara de un vecino sin cara. Cuando lo mirás, te ves... un poquito distinto.', { b: '#9aa4b4', c: '#eef2fa' }, 'vecino_reves'),
    M('mat_ojo_gato_espejo', 'Ojo de gato espejo', 32, 'uncommon', 'Una canica de plata. Si la mirás de noche, te mira de vuelta.', { b: '#20202a', c: '#d8e0f0' }, 'gato_reves'),
    M('mat_jiron_sombra', 'Jirón de sombra', 32, 'uncommon', 'Un pedazo de sombra que se quedó pegado a tu mano. No pesa nada y está frío.', { b: '#14121c', c: '#5a5070' }, 'sombra_suelta'),
    M('mat_marco_plata', 'Marco de plata mordido', 33, 'rare', 'Un pedazo de marco de espejo con marcas de dientes. De quién, mejor no saberlo.', { t: '#c0c4cc', r: '#7a7e88' }, 'espejo_vivo'),
    M('mat_porcelana_rajada', 'Porcelana rajada', 33, 'uncommon', 'Un pedazo de bufón de porcelana. Todavía tiene media sonrisa pintada.', { b: '#e8e0d4', c: '#7a90b0' }, 'marioneta_rota'),
    M('mat_humo_doble', 'Humo del doble', 33, 'rare', 'Un frasquito de humo negro. Si lo destapás, forma tu silueta por un segundo.', { b: '#1a1820', c: '#f0f0ff' }, 'doble_oscuro'),
    M('mat_placa_espejo', 'Placa espejada', 33, 'rare', 'Una placa de armadura pulida como un espejo. No tiene un solo rayón.', { t: '#d0d8e4', r: '#8a94a8' }, 'guardia_espejo'),
    M('mat_velo_vidrio', 'Velo de vidrio', 34, 'rare', 'Una tela finita de vidrio, blanda como seda. Suena como campanitas cuando la doblás.', { b: '#c8d4e4', c: '#f4f8ff' }, 'dama_vidrio'),
    M('mat_diente_vidrio', 'Diente de vidrio', 33, 'uncommon', 'Transparente y filoso. Si no lo envolvés en un trapo, lo perdés de vista en la mochila.', { t: '#d8e8f4', r: '#88a0b8' }, 'tiburon_vidrio'),
    M('mat_pinza_ermitano_espejo', 'Pinza del ermitaño', 34, 'rare', 'Una pinza enorme, dura como piedra, con pedacitos de espejo pegados.', { t: '#a8684a', r: '#d0d8e4' }, 'ermitano_vidrio'),
    M('mat_pluma_azogue', 'Pluma de azogue', 35, 'rare', 'Una pluma de plata que se derrite en la mano y se vuelve a armar cuando la soltás.', { b: '#b8c0cc', c: '#f0f4fa' }, 'grifo_azogue'),
    M('mat_gota_coloso', 'Gota del coloso', 35, 'rare', 'Una bola de azogue del tamaño de un puño. Rueda sola hacia el lado del lago.', { b: '#9aa2b0', c: '#f4f6fa' }, 'coloso_azogue'),
    M('mat_esquirla_capitan', 'Esquirla del capitán', 35, 'rare', 'Un pedazo de la armadura del capitán. Adentro se ve una pelea que nunca pasó.', { t: '#c4ccda', r: '#7a6aa0' }, 'caballero_espejos'),
    M('mat_azogue', 'Azogue', 32, 'uncommon', 'Plata líquida, la sangre de los espejos. Los herreros del otro lado la usan para todo.', { b: '#a0a8b8', c: '#eef2f8' }),
    M('mat_lagrima_espejo', 'Lágrima de espejo', 33, 'epic', 'Una gota de vidrio perfecta. Dicen que la lloran los reflejos cuando su dueño se muere del otro lado.', { b: '#c8d8f0', c: '#ffffff' }),
    M('mat_mascara_narvex', 'Máscara de Narvex', 32, 'legendary', 'La única máscara que Narvex no robó: la suya. Es lisa, sin ojos ni boca.', { b: '#e8e4dc', c: '#5a3a8a' }, 'narvex'),
    M('mat_escama_vitrea', 'Escama de Vitrea', 34, 'legendary', 'Una escama de cristal del tamaño de un escudo. Si la tocás, se escarcha la mano.', { b: '#c8e0f4', c: '#ffffff', r: '#6a88b0' }, 'vitrea'),
    M('mat_corona_reves', 'Corona del Revés', 35, 'legendary', 'Una corona de agujas de plata que apuntan para abajo. Pesa como si llevara un reino adentro.', { t: '#d0d4e0', c: '#8a6ad0', r: '#5a4a8a' }, 'reina_reves'),
  ];
  for (const it of items) { if (!it.tint) delete it.tint; if (!it.ownOf) delete it.ownOf; }
  items.push(
    { id: 'torta_reves', name: 'Torta del revés', type: 'item', subtype: 'food', icon: '', rarity: 'uncommon', value: 90, weight: 1, stack: 10, foodValue: 14, description: 'Tiene el relleno afuera y la masa adentro. Rara, pero llena igual.', _src: SRC },
  );
  S.items = (S.items || []).concat(items);

  // --- armas y armaduras (vara: +1,2 de daño promedio y +0,4 de defensa por nivel sobre el eterno del 25) ---
  const W = (o) => Object.assign({ type: 'weapon', icon: '', magic: false, _source: SRC }, o);
  const weapons = [
    // Tomé el vidriero, en Villa Azogue (nivel 33)
    W({ id: 'espada_vidrio', name: 'Espada de vidrio negro', damage: '9d8+4', weight: 3, tier: 33, rarity: 'epic', value: gp(33, 'epic'), description: 'Vidrio del otro lado, templado en azogue. Es más dura que el acero y cuando la mirás te ves al revés.' }),
    W({ id: 'hacha_azogue', name: 'Hacha de azogue', damage: '8d10+4', weight: 6, tier: 33, rarity: 'epic', value: gp(33, 'epic'), description: 'El filo es de plata líquida: se acomoda solo después de cada golpe.' }),
    W({ id: 'martillo_reves', name: 'Martillo del revés', damage: '10d8+3', weight: 8, tier: 33, rarity: 'epic', value: gp(33, 'epic'), description: 'La cabeza está del lado del mango y el mango del lado de la cabeza. Igual pega.' }),
    W({ id: 'lanza_espejo', name: 'Lanza de espejo', damage: '9d8+5', weight: 5, tier: 33, rarity: 'epic', value: gp(33, 'epic'), description: 'La punta es un espejo afilado: a veces el enemigo se ve en ella y se queda quieto.', statusEffect: { type: 'shock', chance: 0.15, turns: 1, value: 6 } }),
    W({ id: 'arco_cristal', name: 'Arco de cristal', damage: '9d8+3', weight: 2, tier: 33, rarity: 'epic', value: gp(33, 'epic'), description: 'Un arco transparente con cuerda de azogue. Las flechas salen de un lado del espejo y llegan del otro.' }),
    W({ id: 'daga_reflejo', name: 'Daga del reflejo', damage: '9d6+9', weight: 1, tier: 33, rarity: 'epic', value: gp(33, 'epic'), description: 'Tiene dos hojas: la de verdad y su reflejo. El reflejo también corta, y encandila.', statusEffect: { type: 'blind', chance: 0.2, turns: 2, value: 0 } }),
    W({ id: 'baston_azogue', name: 'Bastón de azogue', damage: '9d6+8', weight: 2, tier: 33, rarity: 'epic', magic: true, value: gp(33, 'epic'), description: 'Una vara de vidrio llena de plata líquida. Cuando lanzás un hechizo, la plata sube hasta la punta.', tint: { c: '#e8eef8', g: '#a8c0e8' } }),
    // de los tres del otro lado
    W({ id: 'baston_narvex', name: 'Bastón de las Mil Caras', damage: '10d6+8', weight: 2, tier: 32, rarity: 'legendary', magic: true, value: gp(32, 'legendary'), description: 'El bastón de Narvex, con caritas de porcelana talladas que cambian de gesto. A veces se ríen de tus enemigos.', statusEffect: { type: 'blind', chance: 0.2, turns: 2, value: 0 }, tint: { c: '#e8e4dc', g: '#8a6ad0' } }),
    W({ id: 'lanza_vitrea', name: 'Colmillo de Vitrea', damage: '10d8+6', weight: 5, tier: 34, rarity: 'legendary', value: gp(34, 'legendary'), description: 'Un colmillo de cristal de la sierpe, en un asta de plata. Lo que toca se escarcha.', statusEffect: { type: 'cold', chance: 0.25, turns: 2, value: 7 }, tint: { c: '#d8ecff', g: '#88b8f0' } }),
    W({ id: 'espada_reves', name: 'Espada del Revés', damage: '10d8+7', weight: 3, tier: 35, rarity: 'legendary', value: gp(35, 'legendary'), bane: { families: ['spirit'], bonus: 6, label: 'Rompereflejos' }, description: 'La espada de la reina. Corta para los dos lados del espejo: contra fantasmas y reflejos pega mucho más fuerte.', tint: { m: '#c8d0dc', c: '#ffffff', g: '#a88ae0' } }),
  ];
  // alto: el simulador (tools/) lo cuenta como equipo que se compra a ese nivel
  for (const w of weapons) if (w.rarity === 'epic') w.alto = true;
  S.weapons = (S.weapons || []).concat(weapons);
  const R = (o) => Object.assign({ type: 'armor', icon: '', magic: false, _source: SRC }, o);
  const armors = [
    R({ id: 'placa_espejo', name: 'Armadura espejada', defense: 17, dodge: 2, weight: 7, tier: 33, rarity: 'epic', value: gp(33, 'epic', 'armor'), description: 'Placas pulidas como espejos. Los golpes resbalan, y el que te pega se ve a sí mismo pegándote.' }),
    R({ id: 'malla_vidrio', name: 'Malla de vidrio', defense: 15, dodge: 4, weight: 4, tier: 33, rarity: 'epic', value: gp(33, 'epic', 'armor'), description: 'Anillos de vidrio irrompible, tejidos uno por uno. Tintinea cuando caminás.' }),
    R({ id: 'manto_azogue', name: 'Manto de azogue', defense: 13, dodge: 6, weight: 1, tier: 33, rarity: 'epic', magic: true, mana: 44, value: gp(33, 'epic', 'armor'), description: 'Una tela gris con hilos de plata líquida que corren solos por adentro.' }),
    R({ id: 'levita_narvex', name: 'Levita de Narvex', defense: 13, dodge: 8, weight: 2, tier: 32, rarity: 'legendary', magic: true, mana: 46, value: gp(32, 'legendary', 'armor'), description: 'El abrigo largo de Narvex. Con él puesto, los enemigos no se acuerdan bien de tu cara.' }),
    R({ id: 'escamas_vitrea', name: 'Escamas de Vitrea', defense: 18, dodge: 3, weight: 6, tier: 34, rarity: 'legendary', value: gp(34, 'legendary', 'armor'), description: 'Escamas de cristal de la sierpe, frías y transparentes. Por adentro se ve tu ropa.' }),
    R({ id: 'vestido_espejos', name: 'Manto de la Reina del Revés', defense: 16, dodge: 6, weight: 3, tier: 35, rarity: 'legendary', magic: true, mana: 52, value: gp(35, 'legendary', 'armor'), description: 'Mil espejitos cosidos en tela de plata. Cada hechizo que lanzás se ve mil veces.' }),
  ];
  for (const r of armors) if (r.rarity === 'epic') r.alto = true;
  S.armors = (S.armors || []).concat(armors);

  // ============================================================
  // Gente de Villa Azogue
  // ============================================================
  const npcs = [
    { id: 'npc_sabia_azogue', name: 'Odila del revés', role: 'sage', roleName: 'Reflejo que se escapó', region: 'villa_azogue', look: 'sage', icon: '', sprite: '', services: {},
      dialog: ['Soy el reflejo de una sabia de tu lado. Un día ella se dio vuelta y yo no. Desde ahí soy yo.', 'La reina dice que los reflejos merecemos vivir de verdad. Puede ser. Pero no en el lugar de otro.', 'Si en el lago ves tu cara y no estás parpadeando, corré.'],
      sells: ['pocion_curacion_suprema', 'pocion_curacion_divina', 'antidoto', 'venda_limpia', 'pocion_purificadora', 'pocion_mana_suprema', 'pocion_mana_divina', 'elixir_vida', 'linterna'] },
    { id: 'npc_herrero_azogue', name: 'Tomé el vidriero', role: 'blacksmith', roleName: 'Vidriero y herrero', region: 'villa_azogue', look: 'blacksmith', icon: '', sprite: '', services: {},
      dialog: ['Acá no hay hierro: hay vidrio y azogue. Bien templado, el vidrio del otro lado corta lo que el acero no.', 'Traeme azogue y te hago una hoja que no se mella nunca.', 'Mi reflejo era herrero también. Él se quedó de tu lado, yo de este. Somos los dos zurdos, eso sí.'],
      sells: ['gema_temple', 'espada_vidrio', 'hacha_azogue', 'martillo_reves', 'lanza_espejo', 'arco_cristal', 'daga_reflejo', 'placa_espejo', 'malla_vidrio'] },
    { id: 'npc_posadera_azogue', name: 'Nela', role: 'tavernkeeper', roleName: 'Posadera, cayó de chica', region: 'villa_azogue', look: 'tavernkeeper', icon: '', sprite: '', services: { restCost: 800 },
      dialog: ['Me caí al lago cuando tenía siete años. Del otro lado me estaba esperando mi reflejo, y me dijo "ahora me toca a mí". Hace treinta años que no la veo.', 'Dormí tranquilo: las camas están del derecho. Me costó años conseguirlas.', 'La torta tiene el relleno afuera. Acá es así. Te acostumbrás.'],
      sells: ['torta_reves', 'carne_cruda', 'semillas', 'hierba_vida', 'pocion_curacion_mayor', 'antidoto', 'venda_limpia', 'pocion_purificadora', 'pocion_curacion_suprema', 'baston_azogue', 'manto_azogue'], crafts: ['alchemy'] },
  ];
  for (const n of npcs) n._source = SRC;
  S.npcs = (S.npcs || []).concat(npcs);

  // ============================================================
  // Misiones (van aparte de la historia principal)
  // ============================================================
  const quests = [
    { id: 'ol1_reflejo', giver: 'npc_tabernera_piedrahonda', requires: 'mq10a_devorador', minLevel: 31, title: 'El reflejo que no se mueve',
      offer: 'Los pescadores del Lago Espejo ya no quieren salir. Dicen que en un rincón del lago el reflejo no copia lo que hacen: se queda mirándolos. Uno metió la mano y algo se la agarró del otro lado. Vos que andás por todos lados... ¿no te animás a ver qué hay?',
      text: 'Brenna te pide ir al Reflejo del Lago, al lado del Lago Espejo, y averiguar qué hay del otro lado.',
      objectives: [{ type: 'visit', region: 'villa_azogue', text: 'Cruzá el Reflejo del Lago y llegá a Villa Azogue' }],
      done: 'Del otro lado del agua hay un pueblito gris. Una señora de pelo blanco te mira desde la puerta y sonríe al revés: "Llegaste del lado bueno. Pasá, que la reina ya sabe que estás acá."', reward: PRIZE(31, 'visit') },
    { id: 'ol2_lobos', giver: 'npc_sabia_azogue', requires: 'ol1_reflejo', minLevel: 31, turnIn: true, title: 'Vidrio en el bosque',
      offer: 'Los lobos de cristal del Bosque del Revés salen cada noche a buscar a los que cruzaron desde tu lado. Huelen que no somos de acá. Echá a unos cuantos, así la gente puede ir a buscar leña.',
      text: 'Odila quiere que derrotes a cuatro lobos de cristal en el Bosque del Revés.',
      objectives: [{ type: 'kill', enemy: 'lobo_cristal', count: 4, text: 'Derrotá a cuatro lobos de cristal' }],
      done: '"Cuatro menos. Pero no salen solos: alguien los manda. Alguien que quiere que nadie llegue al lago."', reward: Object.assign(PRIZE(31, 'common'), { items: [['torta_reves', 3]] }) },
    { id: 'ol3_azogue', giver: 'npc_herrero_azogue', requires: 'ol2_lobos', minLevel: 32, turnIn: true, title: 'Plata que corre',
      offer: 'Si vas a pelear con la reina, vas a necesitar algo mejor que eso que traés. Conseguime cinco frascos de azogue: lo sueltan casi todos los bichos de por acá. Con eso te templo el vidrio.',
      text: 'Tomé necesita cinco de azogue. Lo sueltan las criaturas del otro lado.',
      objectives: [{ type: 'collect', item: 'mat_azogue', count: 5, text: 'Conseguí cinco de azogue' }],
      done: 'Tomé vuelca el azogue en un molde y el vidrio se vuelve negro. "Listo. Y ahora que lo pienso: los vecinos del Pueblo del Revés andan sin cara desde que apareció un tal Narvex..."', reward: PRIZE(32, 'common') },
    { id: 'ol4_narvex', giver: 'npc_sabia_azogue', requires: 'ol3_azogue', minLevel: 32, turnIn: true, hunt: true, title: 'El ladrón de caras',
      offer: 'Narvex vive en la Galería de las Caras, pasando el Pueblo del Revés. Les saca la cara a los reflejos y las cuelga de su abrigo. Sin cara, un reflejo no puede volver a su espejo... y la reina los usa de soldados. Es para nivel 32.',
      text: 'Derrotá a Narvex, el Ladrón de Caras, en la Galería de las Caras (saliendo del Pueblo del Revés) y volvé con Odila.',
      objectives: [{ type: 'kill', enemy: 'narvex', count: 1, text: 'Derrotá a Narvex, el Ladrón de Caras' }],
      done: 'En Villa Azogue entra un montón de gente tocándose la cara, riendo y llorando a la vez. Odila te abraza: "Ahora la reina tiene menos soldados. Y está enojada."', reward: PRIZE(32, 'boss') },
    { id: 'ol5_guardias', giver: 'npc_posadera_azogue', requires: 'ol4_narvex', minLevel: 33, turnIn: true, title: 'Los guardias del laberinto',
      offer: 'Mi reflejo está en el Laberinto de Espejos, lo sé. Pero los guardias de la reina no dejan pasar a nadie. Si cae alguno, capaz que la encuentro... y le pregunto por qué me dejó acá.',
      text: 'Nela quiere que derrotes a tres guardias de espejo en el Laberinto de Espejos.',
      objectives: [{ type: 'kill', enemy: 'guardia_espejo', count: 3, text: 'Derrotá a tres guardias de espejo' }],
      done: 'Nela vuelve del laberinto callada. "La vi. Tiene mi cara de chica, todavía. Me dijo que el lago ya no se puede cruzar de vuelta: la sierpe congeló el mar y por ahí iba el único camino."', reward: PRIZE(33, 'common') },
    { id: 'ol6_vitrea', giver: 'npc_posadera_azogue', requires: 'ol5_guardias', minLevel: 34, turnIn: true, hunt: true, title: 'La sierpe del mar congelado',
      offer: 'Vitrea, la Sierpe de Cristal, duerme en la Grieta de Cristal, al fondo del Mar de Vidrio. Todo lo que nada se congela atrás de ella. La reina la usa para que nadie llegue al palacio por el mar. Es para nivel 34.',
      text: 'Derrotá a Vitrea, la Sierpe de Cristal, en la Grieta de Cristal (saliendo del Mar de Vidrio) y volvé con Nela.',
      objectives: [{ type: 'kill', enemy: 'vitrea', count: 1, text: 'Derrotá a Vitrea, la Sierpe de Cristal' }],
      done: 'El Mar de Vidrio se derrite y vuelve a ser agua. Nela mira el lago de plata: "Ahora sí hay camino al palacio. Y también hay camino de vuelta, para el que quiera."', reward: PRIZE(34, 'boss') },
    { id: 'ol7_reina', giver: 'npc_sabia_azogue', requires: 'ol6_vitrea', minLevel: 35, turnIn: true, hunt: true, title: 'La Reina del Revés',
      offer: 'Ilvane juntó a su ejército en los Jardines. Esta noche, cuando la luna se refleje en el lago, van a cruzar: cada reflejo va a salir y tomar el lugar de su dueño, y nadie de tu lado se va a dar cuenta. Está en el Palacio del Revés. Es para nivel 35.',
      text: 'Derrotá a Ilvane, la Reina del Revés, en el Palacio del Revés (pasando los Jardines de la Reina) y volvé a Villa Azogue.',
      objectives: [{ type: 'kill', enemy: 'reina_reves', count: 1, text: 'Derrotá a Ilvane, la Reina del Revés' }],
      done: 'Cuando volvés, la luna se refleja en el lago como siempre, y el reflejo hace lo mismo que la luna. Odila sonríe del derecho por primera vez: "Los reflejos vamos a seguir acá. Pero cada uno en su lado."', reward: PRIZE(35, 'boss') },
  ];
  for (const q of quests) q._source = SRC;
  S.quests = (S.quests || []).concat(quests);
})(window.Aventurs);
