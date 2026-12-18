/* ============================================================
   Aventurs — v3.218.0: misiones que faltaban en los mundos nuevos
   Pedido de Anibal: revisar misiones, botín y recompensas para que todo
   siga teniendo sentido.

   - El Infierno, el Espacio y el Cielo no tenían misiones propias: sus
     jefes (los siete pecados, la Reina del Enjambre, el Cazador, el
     Emperador de Marte y el Ojo) no los pedía nadie. Ahora Seren te los
     encarga después del Devorador, como hizo con los cuatro guardianes.
   - La historia terminaba en el nivel 25 (Dios) y el juego llega al 50:
     sigue con un capítulo por mundo (Nácar, El Otro Lado, Titanes,
     Ginnungagap y Asgard), cada uno con el jefe final de ese mundo.
   - Textos viejos: Satanás, la Mente Colmena y Dios explican el camino
     nuevo (pecados, sectores del espacio, coros del cielo) y las pruebas
     de escuela ya no dicen "2 pecados" ni lugares donde no están.
   - El demonio de los círculos dejaba casi nada: suma botín de su nivel.

   Premios con la vara de v3.185 (igual que seed-camelot.js).
   Se carga después de los mundos y antes de seed-jefes-ajuste.js.
   ============================================================ */

(function (A) {
  'use strict';
  const S = A.Seed = A.Seed || {};
  const B = A.Balance;
  const SRC = 'v3218';
  const XPN = (l) => (B.Progression && B.Progression.xpToNext ? B.Progression.xpToNext(l) : 50000);
  const round = (n, k) => Math.round(n / k) * k;
  const PRIZE = (l, kind) => {
    const f = { visit: [0.2, 0.05], common: [0.5, 0.08], boss: [1, 0.2] }[kind];
    return { xp: round(XPN(l) * f[1], 100), coins: round(B.Economy.gearPrice(l, 'epic') * f[0], 100) };
  };
  const find = (id) => (S.quests || []).find((q) => q.id === id);
  const KILL = (enemy, text, count) => ({ type: 'kill', enemy, count: count || 1, text });
  const SEREN = 'npc_sabia_bastion';

  // ============================================================
  // El Infierno: un pecado por círculo (v3.212.0 los hizo jefes)
  // ============================================================
  const SINS = [
    ['lujuria', 22, 'Torbellino de la Lujuria', 'el segundo círculo', 'Te promete lo que más querés. No le creas.', 'El torbellino se calma y la máscara rosa cae al barro. El camino a la Gula queda abierto.'],
    ['gula', 22, 'Fango de la Gula', 'el tercer círculo', 'Se come todo lo que cae al fango, incluso a los que vienen a pararla.', 'El fango deja de tragar. Más abajo, en las Peñas, se oye el ruido de monedas contadas una y otra vez.'],
    ['avaricia', 23, 'Peñas de la Avaricia', 'el cuarto círculo', 'Cuenta y recuenta un tesoro que nunca le alcanza.', 'Las monedas ruedan peñas abajo y nadie las junta. Detrás, la Laguna de la Ira hierve.'],
    ['ira', 23, 'Laguna de la Ira', 'el quinto círculo, antes de la Ciudad de Dite', 'Pelea con todo lo que se mueve, y con lo que no, también.', 'La laguna deja de hervir. Las puertas de Dite crujen: el camino sigue hacia la Ciénaga de la Pereza.'],
    ['pereza', 24, 'Ciénaga de la Pereza', 'el sexto círculo', 'Te da sueño solo de mirarlo. Si te sentás, no te levantás más.', 'La ciénaga se queda quieta, pero ahora de verdad. Más allá se levanta el Muro de la Envidia.'],
    ['envidia', 24, 'Muro de la Envidia', 'el séptimo círculo', 'Quiere todo lo que tenés: tu espada, tu cara y tu nombre.', 'El muro se agrieta. Arriba de todo, en su torre, la Soberbia ni se molesta en mirar.'],
    ['soberbia', 25, 'Torre de la Soberbia', 'el octavo círculo', 'Se cree más que Satanás. Demostrale que no.', 'La torre se viene abajo. Solo queda el noveno círculo: el lago helado y el Trono de Satanás.'],
  ];
  const sinQuests = SINS.map(([sin, lvl, place, circle, offer, done], i) => {
    const id = 'if' + (i + 1) + '_' + sin;
    const first = i === 0;
    return {
      id, giver: SEREN, minLevel: lvl, _source: SRC,
      requires: first ? 'mq10a_devorador' : 'if' + i + '_' + SINS[i - 1][0],
      auto: !first, turnIn: first,
      next: i < SINS.length - 1 ? 'if' + (i + 2) + '_' + SINS[i + 1][0] : undefined,
      title: first ? 'Los siete círculos' : 'El pecado de la ' + sin,
      offer: first
        ? 'Para llegar a Satanás hay que bajar los nueve círculos del Infierno. Se entra por el Río Estigia, en el Fin del Mundo, y en cada círculo un pecado cierra el paso al siguiente. El primero es la Lujuria. ' + offer
        : 'El siguiente pecado es la ' + sin + '. ' + offer,
      text: `Bajá al ${place} (${circle} del Infierno) y vencé al Pecado de la ${sin}. Es para nivel ${lvl}.`,
      objectives: [KILL('pecado_' + sin, 'Derrotá al Pecado de la ' + sin)],
      done, reward: PRIZE(lvl, 'boss'),
    };
  });

  // ============================================================
  // El Espacio: los cuatro jefes de los sectores (v3.213.0)
  // ============================================================
  const SPACE = [
    ['es1_enjambre', 'reina_enjambre', 23, 'Algo anida en las estrellas', 'Por el Camino de las Estrellas (en la Cumbre del Mundo) se llega a la Luna Rota. Desde ahí salen cinco caminos. En la Estación abandonada algo pone huevos sin parar: la madre de todos los parásitos. Si sale de ahí, no para hasta el reino.',
      'Desde la Luna Rota entrá a la Estación abandonada, bajá hasta la Cámara de huevos y vencé a la Reina del Enjambre en su nido. Es para nivel 23.',
      'Derrotá a la Reina del Enjambre', 'El nido deja de latir. Los huevos del techo se apagan uno por uno. Lejos, en otro planeta, alguien sonríe: el Cazador ya eligió su próxima presa.'],
    ['es2_cazador', 'cazador_primordial', 24, 'La presa elegida', 'El Cazador Primordial te vio pelear con la Reina. Ahora te quiere en su colección.',
      'Desde la Luna Rota viajá al Planeta de la Cacería, llegá al Altar de sangre y vencé al Cazador Primordial en su templo. Es para nivel 24.',
      'Derrotá al Cazador Primordial', 'El primer cazador cae entre sus trofeos. El lugar vacío con tu altura queda vacío para siempre.'],
    ['es3_emperador', 'emperador_marciano', 24, 'El trono rojo', 'El emperador de Marte se enteró de lo del Cazador y juntó a su guardia. Dice que el cielo entero es suyo.',
      'Desde la Luna Rota bajá a la Órbita de Marte, cruzá hasta la Ciudad marciana y vencé al Emperador marciano en su trono. Es para nivel 24.',
      'Derrotá al Emperador marciano', 'El emperador se levanta del trono por fin... para caerse. Los marcianos bajan las armas que hacen "piu".'],
    ['es4_ojo', 'ojo_universo', 25, 'El que mira desde afuera', 'En el Observatorio abandonado apuntaban a un lugar del cielo donde no hay nada. Hay algo. Y ya te está leyendo.',
      'Desde la Luna Rota entrá al Observatorio abandonado, seguí hasta el Fragmento de realidad y vencé al Ojo del Universo. Es para nivel 25.',
      'Derrotá al Ojo del Universo', 'El ojo se cierra. Por un momento las sombras vuelven a ir para el lado correcto.'],
  ];
  const spaceQuests = SPACE.map(([id, enemy, lvl, title, offer, text, otext, done], i) => ({
    id, giver: SEREN, minLevel: lvl, _source: SRC, title, offer, text, done,
    requires: i === 0 ? 'mq10a_devorador' : SPACE[i - 1][0],
    auto: i > 0, turnIn: i === 0, next: SPACE[i + 1] ? SPACE[i + 1][0] : undefined,
    objectives: [KILL(enemy, otext)], reward: PRIZE(lvl, 'boss'),
  }));

  // ============================================================
  // El Cielo: los coros hasta la Cuna del Sol (v3.204.0)
  // ============================================================
  const skyQuests = [
    { id: 'ci1_puertas', giver: SEREN, requires: 'mq10a_devorador', minLevel: 21, turnIn: true, _source: SRC, next: 'ci2_serafin',
      title: 'Las Puertas del Cielo',
      offer: 'El camino de arriba sale de la Cumbre del Mundo. Los ángeles no dejan pasar a cualquiera: cada coro cuida la entrada al siguiente. Empezá por las Puertas y mostrales que no venís a robar nada.',
      text: 'Subí a las Puertas del Cielo (por la Cumbre del Mundo) y vencé a tres ángeles del coro.',
      objectives: [{ type: 'visit', region: 'puertas_cielo' }, KILL('angel_coro', 'Derrotá a tres ángeles del coro', 3)],
      done: 'Los ángeles bajan las trompetas. "Pasá", dice uno, "pero arriba no somos tan amables."', reward: PRIZE(21, 'common') },
    { id: 'ci2_serafin', giver: SEREN, requires: 'ci1_puertas', minLevel: 25, auto: true, _source: SRC,
      title: 'El guardián de la Cuna',
      offer: 'Coro por coro, hasta el Empíreo. El Serafín cuida la entrada a la Cuna del Sol.',
      text: 'Subí coro por coro (Arcángeles, Principados, Potestades, Virtudes, Salones de la Luz, Tronos y Querubines) hasta El Empíreo y vencé al Serafín: sin eso no se entra a la Cuna del Sol. Es para nivel 25.',
      objectives: [KILL('serafin', 'Derrotá al Serafín')],
      done: 'El Serafín pliega sus seis alas y se hace a un lado. La luz de la Cuna del Sol te llama.', reward: PRIZE(25, 'common') },
  ];

  // ============================================================
  // La historia sigue: un capítulo por mundo, del 26 al 50
  // ============================================================
  const STORY = [
    ['mq11a_nacar', 29, 30, 'thalvorn', 'Lo que dejó la marea', 'Dios tenía razón: esto recién empieza. Del fondo del Mar del Sur sube una marea negra que no es de agua.',
      'Seren cree que la marea negra sale del Reino de Nácar, bajo el mar. Seguí la historia de Isla Calavera hasta Tsunagor; después Irena, la capitana del Puerto, te lleva a la Campana del Buzo. Vencé a Thalvorn, la Marea Negra. Es para nivel 30.',
      'Derrotá a Thalvorn, la Marea Negra', 'La marea negra se retira. Pero en los charcos que deja, tu reflejo tarda un segundo de más en moverse.'],
    ['mq11b_reves', 30, 35, 'reina_reves', 'El reflejo que se atrasa', 'Tu reflejo no te sigue. Brenna, la tabernera de Piedrahonda, dice que en el Lago Espejo pasa lo mismo.',
      'Hablá con Brenna, la tabernera de Piedrahonda, y cruzá a El Otro Lado. Vencé a la Reina del Revés en su trono. Es para nivel 35.',
      'Derrotá a la Reina del Revés', 'El mundo espejo se queda quieto. Sylveth, la druida, te manda a buscar: "Algo enorme está soñando debajo del Gran Roble."'],
    ['mq11c_titanes', 31, 40, 'bramor', 'El sueño del titán', 'Sylveth dice que el Gran Roble tiembla: un titán dormido sueña debajo, y sus sueños se escapan.',
      'Hablá con Sylveth en el Santuario del Roble, achicate y entrá al Jardín de los Titanes. Vencé a Bramor, el titán que sueña. Es para nivel 40.',
      'Derrotá a Bramor', 'Bramor despierta y deja de soñar. En el silencio, desde el Fin del Mundo, sopla un viento helado que huele a principio de todo.'],
    ['mq11d_ginnungagap', 32, 45, 'nidhogg', 'Antes del principio', 'Velrith encontró en sus libros un abismo más viejo que el mundo, al otro lado del Fin del Mundo.',
      'Hablá con Velrith en la Torre del Mago y bajá a Ginnungagap por el Fin del Mundo. Vencé a Nidhogg, el que roe la raíz. Es para nivel 45.',
      'Derrotá a Nidhogg', 'Nidhogg suelta la raíz. Arriba, entre las ramas del árbol del mundo, se ve un puente de colores.'],
    ['mq11e_asgard', 33, 50, 'surtr', 'El fin de los dioses', 'El puente de colores lleva a Asgard. Allá los dioses esperan una batalla que dicen que ya está escrita.',
      'Cruzá el Bifröst con el jarl de Hrafnvik y seguí la historia de Asgard hasta el campo de Vigrid. Vencé a Surtr. Es para nivel 50.',
      'Derrotá a Surtr', 'La espada de fuego de Surtr se apaga. Los dioses te miran sin saber qué decir: la batalla que estaba escrita no pasó así. Seren sonríe: "¿Viste? Siempre hay un camino que todavía no existe."'],
  ];
  const storyQuests = STORY.map(([id, chapter, lvl, enemy, title, offer, text, otext, done], i) => ({
    id, main: true, chapter, giver: SEREN, minLevel: lvl, auto: true, _source: SRC, title, offer, text, done,
    requires: i === 0 ? 'mq10d_dios' : STORY[i - 1][0], next: STORY[i + 1] ? STORY[i + 1][0] : undefined,
    // la misión del mundo ya paga el jefe entero: esta es el agradecimiento de Seren
    objectives: [KILL(enemy, otext)], reward: PRIZE(lvl, 'visit'),
  }));

  S.quests = (S.quests || []).concat(sinQuests, spaceQuests, skyQuests, storyQuests);
  const dios = find('mq10d_dios');
  if (dios && !dios.next) dios.next = 'mq11a_nacar';

  // ============================================================
  // Textos viejos que ya no cuadran con los mundos nuevos
  // ============================================================
  const TEXT = {
    mq10b_satanas: 'El primer camino baja por el Río Estigia (en el Fin del Mundo). En cada círculo del Infierno un pecado cierra el paso al siguiente; vencé a los siete y en el noveno, sobre el lago helado, te espera Satanás. Es para nivel 25.',
    mq10c_colmena: 'El segundo camino sale de la Cumbre del Mundo por el Camino de las Estrellas hasta la Luna Rota. Desde ahí, por el Puerto orbital o el Campo de drones, se llega a la Nave Nodriza. En su núcleo piensa la Mente Colmena. Es para nivel 25.',
    mq10d_dios: 'El último camino sube por las Puertas del Cielo (en la Cumbre del Mundo), coro por coro, hasta El Empíreo. Vencé al Serafín que cuida la entrada y en la Cuna del Sol te espera Dios, que quiere ver si de verdad sos tan fuerte. Es para nivel 25.',
  };
  for (const [id, text] of Object.entries(TEXT)) { const q = find(id); if (q) q.text = text; }
  const sat = find('mq10b_satanas');
  if (sat) sat.offer = 'El camino de abajo baja por los nueve círculos hasta el trono de Satanás.';

  // Pruebas de escuela: los pecados ahora son jefes (uno solo, en su círculo)
  const SIN_PLACE = { lujuria: 'el Torbellino de la Lujuria', avaricia: 'las Peñas de la Avaricia', ira: 'la Laguna de la Ira', envidia: 'el Muro de la Envidia', soberbia: 'la Torre de la Soberbia' };
  for (const q of S.quests || []) {
    if (!q.school) continue;
    for (const o of q.objectives || []) {
      const m = o.type === 'kill' && typeof o.enemy === 'string' && o.enemy.match(/^pecado_(\w+)$/);
      if (!m || !SIN_PLACE[m[1]]) continue;
      o.count = 1;
      o.text = 'Derrotá al Pecado de la ' + m[1];
      q.text = q.text.replace(/a (?:2|dos|un) pecados? de la (\w+) \([^)]*\)/i, (_, s) => `al Pecado de la ${s} (en ${SIN_PLACE[s]}, en el Infierno)`);
    }
  }
  const PLACE_FIX = { serafin: 'El Empíreo, en el Cielo', querubin: 'Querubines y El Empíreo, en el Cielo', robot_centinela: 'La Nave Nodriza o el Campo de drones', comandante_gris: 'La Nave Nodriza, la Torre de enlace o el Puerto orbital' };
  for (const q of S.quests || []) {
    if (!q.school) continue;
    const o = (q.objectives || [])[0];
    if (o && o.type === 'kill' && PLACE_FIX[o.enemy]) q.text = q.text.replace(/\([^)]*\)/, '(' + PLACE_FIX[o.enemy] + ')');
  }

  // ============================================================
  // Anibal eligió "igualar todo a la vara": las misiones viejas del 12 al 25
  // pagaban 30% a 100% más monedas que las nuevas del mismo nivel. La XP no cambia.
  // ============================================================
  const COINS = { mq9a_fenix: 3900, mq9b_escarcha: 5600, mq9c_golem: 8100, mq9d_sombras: 11700, mq8_sombra: 16800, mq10a_devorador: 16800, mq10b_satanas: 34900, mq10c_colmena: 34900, mq10d_dios: 34900,
    sq_hidra: 5600, sq_jefe_demonio: 3300, sq_jefe_volibear: 11700, sq_jefe_titan: 14000, sq_jefe_ysera: 14000, sq_jefe_aurelion: 14000,
    tq1_grieta: 700, tq2_raptores: 1600, tq3_ambar: 2000, tq4_valle: 2400, tq5_tirano: 6800, fq2_drones: 4100, fq3_fabrica: 4900, fq4_virus: 5800, fq5_omega: 14000,
    ic2_simios: 7000, ic3_cristal: 8400, ic4_gorrak: 20200, ic5_tsunagor: 29100, vd2_acechadores: 8400, vd3_estrellas: 10100, vd4_tejedora: 20200, vd5_ommoth: 29100, vd6_silencio: 34900 };
  for (const [id, coins] of Object.entries(COINS)) { const q = find(id); if (q && q.reward) q.reward.coins = coins; }

  // ============================================================
  // Botín: el demonio de los círculos dejaba solo un cuerno
  // ============================================================
  const dem = (S.enemies || []).find((e) => e.id === 'demonio_circulo');
  if (dem && (dem.drops || []).length < 2) {
    dem.drops = (dem.drops || []).concat([
      { itemId: 'mat_esencia_pecado', chance: 0.25, kind: 'related', source: SRC },
      { itemId: 'mat_hierro_infernal', chance: 0.2, kind: 'related', source: SRC },
    ]);
  }
})(window.Aventurs);
