/* ============================================================
   Aventurs — Técnicas de nacimiento de los guerreros (v3.10)

   Del dossier de razas: cada raza guerrera trae una técnica propia, una vez por
   pelea, con un botón en el combate. Los números crecen por tramo de nivel
   (1-4 · 5-8 · 9-12 · 13-16 · 17-20). La pelea la ejecuta combat.js (playerTechnique).
   Medido con tools/hordas.js: era lo que faltaba para que los guerreros
   no quedaran 30 puntos abajo de los magos contra grupos.
   ============================================================ */
(function (A) {
  'use strict';
  const band = (p) => (A.Passives && A.Passives.band ? A.Passives.band(p) : 0);
  const DICE = ['1d4', '1d6', '1d8', '1d10', '2d6'];

  const TECH = {
    enano: {
      id: 'guardia_piedra', name: 'Guardia de piedra', icon: 'shield',
      text: (b) => `Te plantás como una roca: +${[2, 3, 4, 5, 6][b]} de armadura por 2 rondas. No gasta tu ataque: pegás igual.`,
      buff: (b) => ({ armor: [2, 3, 4, 5, 6][b] }), turns: 2, free: true,
      say: 'Clavás los pies en el suelo y levantás la guardia: sos una roca.',
    },
    orco: {
      id: 'rugido_guerra', name: 'Rugido de guerra', icon: 'warning',
      text: (b) => `Un rugido que te enciende: +${[1, 2, 3, 4, 5][b]} de daño por 2 rondas (en grupo, tus compañeros +1). No gasta tu ataque.`,
      buff: (b) => ({ damage: [1, 2, 3, 4, 5][b] }), turns: 2, allies: { damage: 1 }, free: true,
      say: 'Soltás un rugido de guerra que hace temblar a tus enemigos.',
    },
    licantropo: {
      id: 'aullido_manada', name: 'Aullido de manada', icon: 'paw',
      // v3.11 (dossier): además llama a un lobo que pelea a tu lado (no es tu mascota: se va al terminar)
      // (medido: con el lobo Y el ataque en el mismo turno subía 10 a 20 puntos; sin el ataque queda parejo, como pedía el dossier)
      text: (b) => `Aullás a la luna: +1 de precisión${[0, 0, 1, 1, 2][b] ? ` y +${[0, 0, 1, 1, 2][b]} de daño` : ''} por 2 rondas (en grupo, tus compañeros también +1 de precisión), y un lobo de la manada pelea a tu lado: ${WOLF.hp[b]} de vida, ${WOLF.dmg[b]} de daño, ${WOLF.attacks[b]} ataques desde la ronda siguiente.${TECH.licantropo.free ? ' No gasta tu ataque.' : ' Ese turno no atacás.'}`,
      buff: (b) => ({ precision: 1, damage: [0, 0, 1, 1, 2][b] }), turns: 2, allies: { precision: 1 }, free: false,
      wolf: null, // se completa abajo
      say: 'Aullás a la luna y la manada que llevás adentro te responde.',
    },
    robot: {
      id: 'pulso_interferencia', name: 'Pulso de interferencia', icon: 'spark',
      text: (b) => `Una descarga a todos los enemigos: ${DICE[b]} de daño a cada uno, y quedan encandilados (pegan peor) 2 rondas.`,
      area: { dice: (b) => DICE[b], status: 'blind', turns: 2 },
      say: 'Tu núcleo suelta un pulso que llena el aire de chispas.',
    },
    goliat: {
      id: 'barrido_colosal', name: 'Barrido colosal', icon: 'swords',
      text: () => 'Un golpe con tu arma que alcanza a todos los enemigos (cada uno con su tirada), con el 70% del daño. Si hay uno solo, le pega un 30% más fuerte.',
      sweep: 0.7, sweepSolo: 1.3,
      say: 'Girás con el arma bien abierta y barrés todo lo que tenés enfrente.',
    },
    minotauro: {
      id: 'cornada_brutal', name: 'Cornada brutal', icon: 'swords',
      text: () => 'Una cornada con el 50% más de daño y +1 de precisión; si pega, lo voltea un turno (le cuesta defenderse). No se suma a tu Embestida.',
      gore: { mult: 1.5, prec: 1, status: 'prone', turns: 1 },
      say: 'Bajás la cabeza y cargás con toda tu fuerza.',
    },
  };

  // v3.11: el lobo del Aullido (dossier: 6/10/14 de vida, 1d4 / 1d4+1 / 1d6+1, 2/3/3 ataques).
  // Precisión +2 y defensa 10, más un tercio y la mitad del nivel del licántropo.
  const WOLF = { hp: [6, 10, 14, 18, 22], dmg: ['1d4', '1d4+1', '1d6+1', '1d8+1', '1d8+3'], attacks: [2, 3, 3, 3, 4], prec: 2, def: 10 };
  TECH.licantropo.wolf = WOLF;

  // ---------------------------------------------------------------
  // v3.13 (dossier, sección 9): las disciplinas de los guerreros. Dos técnicas más por raza
  // (niveles 5 y 9) que se aprenden con su maestro. No gastan maná, ocupan tu ataque del turno
  // y tienen espera (en turnos tuyos). Nunca se suman al Golpe fuerte (son otra acción).
  // Lo que hacen (lo ejecuta combat.js, playerDiscipline):
  //   strike { mult, prec, vsStatus: { types, mult } }  un golpe con tu arma a tu blanco
  //   double { mult, n }        varios golpes seguidos (si el blanco cae, siguen con otro)
  //   sweep { mult, status }    un golpe a cada enemigo (cada uno con su tirada)
  //   random { hits, mult, status }  golpes a enemigos al azar
  //   cleave { mult }           además, un golpe a otro enemigo
  //   splash { mult, status }   además, un golpe a cada uno de los demás (no a tu blanco)
  //   chase { mult }            si tu blanco cae, saltás sobre otro
  //   buff { turns, mods(b), allies }  una mejora para vos (y tus compañeros)
  //   foes { status, value(b), turns }  un estado a todos los enemigos
  //   bleed { value(b), turns } y mark { prec, turns }  sobre tu blanco, si le pegaste
  //   ai: cuándo la usa el simulador ('always' apenas está lista, 'area2' con 2 o más enemigos)
  // ---------------------------------------------------------------
  const MUR = [2, 3, 3, 4, 5];
  const CLAMOR = [2, 2, 3, 3, 4];
  const ZAP = [2, 3, 4, 5, 6];
  const PREY = [1, 2, 2, 3, 3];
  const HUNT = [2, 2, 3, 3, 4];
  const pct = (x) => `${Math.round(A.Balance.techMult(x) * 100)}%`; // v3.236.0: con el ajuste de las técnicas
  const DISC = {
    enano: [
      { id: 'muralla_piedra', rank: 5, name: 'Muralla de piedra', icon: 'shield', cd: 4, ai: 'always',
        strike: { mult: 1 }, buff: { turns: 2, mods: (b) => ({ armor: MUR[b] }), allies: { armor: 1 } },
        text: (b) => `Pegás con la guardia alta: un golpe normal y, por 2 rondas, +${MUR[b]} de armadura (en grupo, tus compañeros +1).`,
        say: 'Levantás la guardia y avanzás como una pared de piedra.' },
      { id: 'fortaleza_ancestral', rank: 9, name: 'Fortaleza ancestral', icon: 'crown', cd: 6, ai: 'always',
        strike: { mult: 1 }, buff: { turns: 2, mods: () => ({ dmgTaken: 0.3 }) },
        text: () => 'Un golpe y te volvés una fortaleza: por 2 rondas, todo el daño que recibís baja un 30%.',
        say: 'Te plantás como una fortaleza de tus ancestros: nada te mueve.' },
    ],
    orco: [
      { id: 'clamor_salvaje', rank: 5, name: 'Clamor salvaje', icon: 'warning', cd: 4, ai: 'always',
        strike: { mult: 1.2 }, foes: { status: 'stagger', value: (b) => CLAMOR[b], turns: 2 },
        text: (b) => `Un grito salvaje y un golpe al ${pct(1.2)}: todos los enemigos quedan desequilibrados (−${CLAMOR[b]} de precisión en su próximo ataque).`,
        say: 'Soltás un clamor salvaje que hace temblar las piernas de tus enemigos.' },
      { id: 'horda_imparable', rank: 9, name: 'Horda imparable', icon: 'swords', cd: 5, ai: 'always',
        double: { n: 2, mult: 1 },
        text: () => 'Dos golpes seguidos, cada uno con su tirada y con todo tu daño. Si el primero tumba a tu blanco, el segundo va a otro.',
        say: 'Atacás como una horda entera: un golpe, y otro, sin respirar.' },
    ],
    robot: [
      { id: 'campo_electromagnetico', rank: 5, name: 'Campo electromagnético', icon: 'spark', cd: 5, ai: 'always',
        strike: { mult: 1 }, buff: { turns: 2, mods: () => ({}), touch: { status: 'shock', chance: 0.3, turns: 2, zap: (b) => ZAP[b] } },
        text: (b) => `Un golpe normal y un campo te rodea 2 rondas: el que te pega de cerca recibe una descarga de ${ZAP[b]} y puede quedar electrizado (30%).`,
        say: 'Tu núcleo zumba y un campo eléctrico te envuelve.' },
      { id: 'protocolo_asalto', rank: 9, name: 'Protocolo de asalto', icon: 'target', cd: 5, ai: 'always',
        strike: { mult: 1.5, prec: 4, vsStatus: { types: ['shock', 'blind', 'stun'], mult: 2 } },
        text: () => 'Un golpe calculado: +4 de precisión y el 150% del daño; contra un blanco electrizado, ciego o aturdido, el doble.',
        say: 'Calculás el ángulo perfecto y golpeás.' },
    ],
    goliat: [
      { id: 'onda_impacto', rank: 5, name: 'Onda de impacto', icon: 'hammer', cd: 4, ai: 'always',
        strike: { mult: 1.3, status: { type: 'prone', chance: 0.3, turns: 1 } }, splash: { mult: 0.5, status: { type: 'prone', chance: 0.3, turns: 1 } },
        text: () => `Golpeás el suelo con todo: tu blanco recibe un golpe al ${pct(1.3)} y los demás, uno al ${pct(0.5)}; cualquiera puede caer derribado (30%).`,
        say: 'Golpeás el suelo con todo y la onda tira a tus enemigos para atrás.' },
      { id: 'ruptura_terreno', rank: 9, name: 'Ruptura de terreno', icon: 'hammer', cd: 5, ai: 'area2',
        sweep: { mult: 1, status: { type: 'prone', chance: 0.5, turns: 1 } },
        text: () => 'Partís el suelo bajo tus enemigos: todos reciben tu daño entero (cada uno con su tirada) y la mitad cae derribada.',
        say: 'El suelo se parte bajo tus pies y se traga a tus enemigos.' },
    ],
    minotauro: [
      { id: 'rompelineas', rank: 5, name: 'Rompelíneas', icon: 'swords', cd: 4, ai: 'always',
        strike: { mult: 1.3 }, cleave: { mult: 0.6 },
        text: () => `Cargás a través de la fila: tu blanco recibe un golpe al ${pct(1.3)} y otro enemigo, uno al ${pct(0.6)}.`,
        say: 'Cargás con la cabeza baja y atravesás la fila enemiga.' },
      { id: 'tormenta_cuernos', rank: 9, name: 'Tormenta de cuernos', icon: 'swords', cd: 6, ai: 'always',
        random: { hits: 3, mult: 0.8, status: { type: 'prone', chance: 0.3, turns: 1 } },
        text: () => `Tres cornadas a enemigos al azar, cada una con su tirada y el ${pct(0.8)} del daño; cada una puede derribar (30%).`,
        say: 'Girás como una tormenta y repartís cornadas para todos lados.' },
    ],
    licantropo: [
      { id: 'rastro_presa', rank: 5, name: 'Rastro de presa', icon: 'paw', cd: 4, ai: 'always',
        strike: { mult: 1 }, bleed: { value: (b) => PREY[b], turns: 3 }, mark: { prec: 2, turns: 3 },
        text: (b) => `Marcás a tu presa y le pegás: si acertás, sangra (${PREY[b]} por turno, 3 turnos) y por 3 rondas le pegás con +2 de precisión. La marca es tuya.`,
        say: 'Olés a tu presa y le clavás los dientes: ya no se te escapa.' },
      { id: 'caceria_lunar', rank: 9, name: 'Cacería lunar', icon: 'moon', cd: 5, ai: 'always',
        strike: { mult: 1.4 }, bleed: { value: (b) => HUNT[b], turns: 3 }, chase: { mult: 0.7 },
        text: (b) => `Un salto feroz: un golpe al ${pct(1.4)} que hace sangrar (${HUNT[b]} por turno). Si tumbás a tu presa, saltás sobre otra con un golpe al ${pct(0.7)}.`,
        say: 'La luna te llena y saltás sobre tu presa.' },
    ],
  };
  // ---------------------------------------------------------------
  // v3.14: cuatro técnicas más por raza (nivel 13 y 21 con el maestro; 17 y 25 con una prueba).
  // Más fuertes y con más espera: el guerrero no tenía magia de los sabios, así que
  // no pierde nada; esto es lo que lo acompaña hasta el nivel 25.
  // ---------------------------------------------------------------
  const BRUTAL = [3, 3, 3, 4, 5];
  const TEAR = [4, 4, 4, 5, 6];
  const prone = (chance) => ({ type: 'prone', chance, turns: 1 });
  DISC.enano.push(
    { id: 'martillo_montana', rank: 13, name: 'Provocación', icon: 'shield', cd: 4, ai: 'always',
      strike: { mult: 1.6, status: prone(0.4) }, buff: { turns: 2, mods: (b) => ({ armor: [3, 3, 3, 4, 5][b], reflect: 0.25, taunt: 1 }) },
      text: (b) => `Golpeás el escudo y gritás: un golpe al ${pct(1.6)} que puede voltear a tu blanco (40%) y, por 2 rondas, todos los enemigos te pegan a vos (no a tu mascota ni a tus compañeros), con +${[3, 3, 3, 4, 5][b]} de armadura, y el que te pega recibe el 25% del golpe.`,
      say: 'Golpeás el arma contra el escudo y gritás: que vengan todos a vos.' },
    { id: 'juramento_piedra', rank: 17, name: 'Juramento de piedra', icon: 'shield', cd: 6, ai: 'always',
      strike: { mult: 1 }, buff: { turns: 3, mods: () => ({ armor: 5, dmgTaken: 0.2 }), allies: { armor: 2 } },
      text: () => 'Jurás por tus ancestros: un golpe normal y, por 3 rondas, +5 de armadura y todo el daño que recibís baja un 20% (en grupo, tus compañeros +2 de armadura).',
      say: 'Golpeás el escudo y jurás por tus ancestros: de acá no te mueve nadie.' },
    { id: 'golpe_sismico', rank: 21, name: 'Golpe sísmico', icon: 'hammer', cd: 5, ai: 'area2',
      sweep: { mult: 1, status: prone(0.4) },
      text: () => 'Golpeás el suelo y tiembla todo: cada enemigo recibe tu daño entero (cada uno con su tirada) y puede caer (40%).',
      say: 'Tu golpe parte el suelo y la onda alcanza a todos.' },
    { id: 'rey_montana', rank: 25, name: 'Rey bajo la montaña', icon: 'crown', cd: 7, ai: 'always',
      strike: { mult: 2 }, buff: { turns: 3, mods: () => ({ dmgTaken: 0.35, armor: 4, regen: 5 }) },
      text: () => 'El rey bajo la montaña pega al doble y se vuelve piedra viva: por 3 rondas, el daño que recibís baja un 35%, +4 de armadura y recuperás 5 de vida por turno.',
      say: 'Sos el rey bajo la montaña: golpeás, y la piedra misma te cubre.' },
  );
  DISC.orco.push(
    { id: 'golpe_brutal', rank: 13, name: 'Golpe de sangre', icon: 'swords', cd: 4, ai: 'always',
      strike: { mult: 1.5, lowHp: 1.5 }, bleed: { value: (b) => BRUTAL[b], turns: 3 },
      text: (b) => `Cuanto más herido estás, más pegás: un golpe del ${pct(1.5)} con la vida llena hasta el ${pct(3)} casi muerto, y si pega, tu blanco sangra (${BRUTAL[b]} por turno, 3 turnos).`,
      say: 'Ves tu propia sangre y algo se suelta adentro tuyo.' },
    { id: 'sed_batalla', rank: 17, name: 'Sed de batalla', icon: 'warning', cd: 6, ai: 'always',
      strike: { mult: 1.2 }, buff: { turns: 3, mods: () => ({ damage: 5, precision: 2 }) },
      text: () => `Un golpe al ${pct(1.2)} y la sangre te hierve: por 3 rondas, +5 de daño y +2 de precisión.`,
      say: 'La pelea te llama y tu sangre contesta: querés más.' },
    { id: 'masacre', rank: 21, name: 'Masacre', icon: 'swords', cd: 5, ai: 'always',
      random: { hits: 4, mult: 0.85 },
      text: () => `Cuatro golpes a enemigos al azar, cada uno con su tirada y el ${pct(0.85)} del daño.`,
      say: 'Te metés en el medio y repartís golpes para todos lados.' },
    { id: 'caudillo_guerra', rank: 25, name: 'Caudillo de guerra', icon: 'crown', cd: 7, ai: 'always',
      double: { n: 3, mult: 1 }, foes: { status: 'stagger', value: () => 4, turns: 2 },
      text: () => 'Tres golpes seguidos con todo tu daño (si uno tumba a tu blanco, el siguiente va a otro), y tu grito deja a todos los enemigos desequilibrados (−4 de precisión en su próximo ataque).',
      say: 'Gritás como un caudillo y cargás: tres golpes antes de que nadie reaccione.' },
  );
  DISC.robot.push(
    { id: 'descarga_nucleo', rank: 13, name: 'Reparación', icon: 'shield', cd: 5, ai: 'always',
      repair: { pct: 0.15 }, strike: { mult: 1 },
      text: () => 'Tus sistemas se reparan en pleno combate: recuperás el 15% de tu vida, te sacás los estados malos (veneno, fuego, sangrado, ceguera...) y pegás un golpe normal.',
      say: 'Reiniciás los sistemas dañados sin dejar de pelear.' },
    { id: 'blindaje_reactivo', rank: 17, name: 'Blindaje reactivo', icon: 'shield', cd: 6, ai: 'always',
      strike: { mult: 1 }, buff: { turns: 3, mods: () => ({ armor: 5, reflect: 0.3 }), touch: { status: 'shock', chance: 0.3, turns: 2, zap: () => 6 } },
      text: () => 'Un golpe normal y tu blindaje se activa 3 rondas: +5 de armadura, el que te pega recibe el 30% del golpe y una descarga de 6 (y puede quedar electrizado).',
      say: 'Las placas se reacomodan con un chasquido: blindaje reactivo en línea.' },
    { id: 'protocolo_exterminio', rank: 21, name: 'Sobrecarga', icon: 'target', cd: 7, ai: 'always',
      resetOthers: true, strike: { mult: 1.3, prec: 5, vsStatus: { types: ['shock', 'blind', 'stun', 'prone'], mult: 2 } },
      text: () => 'Pasás el núcleo a sobrecarga: un golpe al 130% con +5 de precisión (contra un blanco electrizado, ciego, aturdido o en el suelo, el doble) y todas tus otras técnicas quedan listas para usar, con la energía llena.',
      say: 'SOBRECARGA. Todos los sistemas al máximo.' },
    { id: 'modo_guerra', rank: 25, name: 'Modo de guerra total', icon: 'swords', cd: 7, ai: 'always',
      double: { n: 2, mult: 1.2 }, buff: { turns: 3, mods: () => ({ damage: 5, precision: 3, armor: 3 }) },
      text: () => `Modo de guerra total: dos golpes al ${pct(1.2)} y, por 3 rondas, +5 de daño, +3 de precisión y +3 de armadura.`,
      say: 'MODO DE GUERRA TOTAL. Todos los sistemas al máximo.' },
  );
  DISC.goliat.push(
    { id: 'pisoton_titanico', rank: 13, name: 'Agarrar y lanzar', icon: 'hammer', cd: 4, ai: 'always',
      strike: { mult: 1.3, status: prone(1) }, cleave: { mult: 0.8 },
      text: () => `Agarrás a tu blanco y lo tirás contra otro: el tuyo recibe un golpe al ${pct(1.3)} y queda en el suelo; el otro, uno al ${pct(0.8)}.`,
      say: 'Lo agarrás con una mano, lo levantás y lo revoleás.' },
    { id: 'fuerza_montana', rank: 17, name: 'Fuerza de la montaña', icon: 'hammer', cd: 6, ai: 'always',
      strike: { mult: 1.3 }, buff: { turns: 3, mods: () => ({ damage: 5, armor: 3 }) },
      text: () => `Un golpe al ${pct(1.3)} y la montaña te presta su fuerza: +5 de daño y +3 de armadura por 3 rondas.`,
      say: 'Sentís el peso de la montaña en los brazos.' },
    { id: 'lanzamiento_roca', rank: 21, name: 'Lanzamiento de roca', icon: 'hammer', cd: 5, ai: 'always',
      strike: { mult: 2.2, prec: 2, status: prone(0.6) }, splash: { mult: 0.5 },
      text: () => `Arrancás una roca y la tirás: tu blanco recibe un golpe al ${pct(2.2)} (+2 de precisión) y cae (60%); los demás, uno al ${pct(0.5)} por las piedras que saltan.`,
      say: 'Arrancás una roca del suelo y la tirás con todo.' },
    { id: 'terremoto', rank: 25, name: 'Terremoto', icon: 'hammer', cd: 7, ai: 'always',
      sweep: { mult: 1.4, status: prone(0.6) },
      text: () => `Hacés temblar el mundo: cada enemigo recibe un golpe al ${pct(1.4)} (cada uno con su tirada) y casi todos caen (60%).`,
      say: 'Golpeás el suelo y el mundo entero tiembla.' },
  );
  DISC.minotauro.push(
    { id: 'embestida_furiosa', rank: 13, name: 'Embestida furiosa', icon: 'swords', cd: 4, ai: 'always',
      strike: { mult: 1.7, status: prone(0.5) }, cleave: { mult: 0.5 },
      text: () => `Una embestida con todo: tu blanco recibe un golpe al ${pct(1.7)} y cae (50%); otro enemigo, uno al ${pct(0.5)}.`,
      say: 'Bajás los cuernos y embestís con toda tu furia.' },
    { id: 'furia_laberinto', rank: 17, name: 'Encierro', icon: 'warning', cd: 6, ai: 'always',
      strike: { mult: 1.2, status: { type: 'grab', chance: 1, turns: 3 } }, mark: { prec: 3, turns: 3 }, buff: { turns: 3, mods: () => ({ damage: 4 }) },
      text: () => `Lo encerrás contra vos como en el laberinto: un golpe al ${pct(1.2)}, queda atrapado 3 turnos (no huye y apunta peor), y por 3 rondas le pegás con +3 de precisión y +4 de daño.`,
      say: 'Le cerrás el paso: de este laberinto no sale.' },
    { id: 'estampida', rank: 21, name: 'Estampida', icon: 'swords', cd: 5, ai: 'always',
      random: { hits: 4, mult: 0.9, status: prone(0.3) },
      text: () => `Cuatro cornadas a enemigos al azar, cada una con su tirada y el ${pct(0.9)} del daño; cada una puede derribar (30%).`,
      say: 'Sos una estampida vos solo.' },
    { id: 'rey_laberinto', rank: 25, name: 'Rey del laberinto', icon: 'crown', cd: 7, ai: 'always',
      strike: { mult: 2.5, status: prone(0.6) }, cleave: { mult: 1 },
      text: () => `La embestida del rey del laberinto: tu blanco recibe un golpe al ${pct(2.5)} y cae (60%), y otro enemigo recibe tu daño entero.`,
      say: 'Cargás como el rey del laberinto: nada queda en pie a tu paso.' },
  );
  DISC.licantropo.push(
    { id: 'desgarro', rank: 13, name: 'Desgarro', icon: 'paw', cd: 4, ai: 'always',
      strike: { mult: 1.5 }, bleed: { value: (b) => TEAR[b], turns: 3 },
      text: (b) => `Un zarpazo al ${pct(1.5)} que abre la carne: si pega, tu blanco sangra ${TEAR[b]} por turno (3 turnos).`,
      say: 'Tus garras se hunden y desgarran.' },
    { id: 'llamado_manada', rank: 17, name: 'Forma de lobo', icon: 'paw', cd: 6, ai: 'always',
      double: { n: 2, mult: 0.9 }, buff: { turns: 3, mods: () => ({ damage: 3, lifesteal: 0.25 }), allies: { damage: 2 } },
      text: () => `Te transformás en lobo: dos zarpazos al ${pct(0.9)} ahora y, por 3 rondas, +3 de daño y el 25% de lo que pegás vuelve como vida (en grupo, tus compañeros +2 de daño).`,
      say: 'Se te alarga el hocico, te crece el pelo y aullás: sos el lobo.' },
    { id: 'frenesi_lunar', rank: 21, name: 'Frenesí lunar', icon: 'moon', cd: 5, ai: 'always',
      strike: { mult: 1 }, bleed: { value: () => 5, turns: 3 }, double: { n: 2, mult: 0.8 },
      text: () => `Tres zarpazos seguidos: el primero hace sangrar (5 por turno) y los otros dos pegan al ${pct(0.8)}.`,
      say: 'La luna te enloquece: zarpazo, zarpazo, zarpazo.' },
    { id: 'alfa_manada', rank: 25, name: 'Alfa de la manada', icon: 'crown', cd: 7, ai: 'always',
      strike: { mult: 2 }, bleed: { value: () => 8, turns: 3 }, chase: { mult: 1 }, buff: { turns: 3, mods: () => ({ damage: 4 }) },
      text: () => `El salto del alfa: un golpe al ${pct(2)} que hace sangrar (8 por turno); si tu presa cae, saltás sobre otra con tu daño entero; y por 3 rondas, +4 de daño.`,
      say: 'Sos el alfa: saltás primero y la manada te sigue.' },
  );

  // v3.188.0: las de los niveles 29, 33 y 37 (js/data/seed-poderes-40.js)
  const ALTO = (A.Seed && A.Seed.techAlto) || {};
  for (const race of Object.keys(ALTO)) if (DISC[race]) for (const t of ALTO[race]) if (!DISC[race].some((x) => x.id === t.id)) DISC[race].push(t);
  const DISC_BY_ID = {};
  for (const race of Object.keys(DISC)) for (const t of DISC[race]) DISC_BY_ID[t.id] = Object.assign(t, { race });

  function of(p) {
    if (!p || !A.Balance || A.Balance.classOf(p) !== 'warrior') return null;
    return TECH[p.raceId] || null;
  }
  function info(p) {
    const t = of(p);
    return t ? { id: t.id, name: t.name, icon: t.icon, text: t.text(band(p)), free: !!t.free } : null;
  }
  // ---------- v3.64.0: energía de los guerreros (como el maná de los demás) ----------
  // Cada pelea arranca llena; vuelve un poco al empezar cada turno tuyo. Las disciplinas la gastan
  // (lo mismo que su espera), así en las peleas largas el guerrero también se cansa.
  const ENERGY = { base: 8, perLevels: 8, regen: 1, regenEvery: 99, start: 0.5 }; // v3.236.0: perLevels 4 -> 8 (con 20 de energía en el 40 tiraban 4 técnicas grandes de entrada y ganaban 95% contra los jefes)
  function energyMax(p) { const l = A.Balance.Tope.effLevel(p); return ENERGY.base + Math.floor(l / ENERGY.perLevels); }
  function energyRegen(p) { const l = A.Balance.Tope.effLevel(p); return ENERGY.regen + Math.floor((l - 1) / ENERGY.regenEvery); }
  function hasEnergy(p) { return !!(p && A.Balance && A.Balance.classOf(p) === 'warrior'); }
  function energyOf(c, p) { if (!c || !hasEnergy(p)) return 0; return c.energy == null ? Math.ceil(energyMax(p) * (ENERGY.start || 1)) : c.energy; } // v3.236.0: arrancás con la mitad
  function costOf(t) { return t ? (t.cost != null ? t.cost : t.cd || 0) : 0; }
  function spendEnergy(c, p, n) { c.energy = Math.max(0, energyOf(c, p) - n); }
  /** Al empezar tu turno (lo llama combat-turnos). Devuelve lo que recuperaste. */
  function regenEnergy(c, p) {
    if (!c || !hasEnergy(p)) return 0;
    const before = energyOf(c, p), max = energyMax(p);
    c.energy = Math.min(max, before + energyRegen(p));
    return c.energy - before;
  }
  function key(c, p) { return c && c.party && A.State.hidOf ? A.State.hidOf(p) : 'solo'; }
  function used(c, p) { return !!(c && c.techUsed && c.techUsed[key(c, p)]); }
  function markUsed(c, p) { c.techUsed = Object.assign({}, c.techUsed || {}, { [key(c, p)]: true }); }

  // ---------- v3.13: disciplinas ----------
  function get(id) { return DISC_BY_ID[id] || null; }
  /** Las técnicas de disciplina de tu raza (las dos, aprendidas o no). */
  function discOf(p) { return p && A.Balance && A.Balance.classOf(p) === 'warrior' ? (DISC[p.raceId] || []) : []; }
  /** Las que ya aprendiste (las de tu raza que figuran en p.techniques). */
  function known(p) { const k = (p && p.techniques) || []; return discOf(p).filter((t) => k.includes(t.id)); }
  /** Turnos que faltan para poder usarla (la espera es de cada héroe: va en c.techCd). */
  function waitOf(c, id) { return c && c.techCd ? (c.techCd[id] || 0) : 0; }
  function setWait(c, t) { if (!c.techCd) c.techCd = {}; c.techCd[t.id] = t.cd; }
  /** Para la pantalla: { id, name, icon, text, rank, cd, wait, ready } */
  // v3.236.0: los golpes repetidos al mismo enemigo en una técnica (el primero entero, después 70%, 50% y 35%)
  const REPEAT = [1, 0.7, 0.5, 0.35];
  const REPEAT_TXT = ' Al mismo enemigo, cada golpe repetido pega menos (70%, 50% y después 35%).';
  function techText(t, b) { return t.text(b) + (t.double || t.random ? REPEAT_TXT : ''); }
  function discInfo(c, p, t) {
    const cost = costOf(t), en = energyOf(c, p);
    return { id: t.id, name: t.name, icon: t.icon, text: techText(t, band(p)), rank: t.rank, cd: t.cd, wait: waitOf(c, t.id), cost, energy: en, short: Math.max(0, cost - en), ready: !waitOf(c, t.id) && en >= cost };
  }

  A.Techniques = { REPEAT, techText, TECH, WOLF, DISC, of, info, used, markUsed, band, get, discOf, known, waitOf, setWait, discInfo, ENERGY, energyMax, energyRegen, energyOf, hasEnergy, costOf, spendEnergy, regenEnergy };
})(window.Aventurs);
