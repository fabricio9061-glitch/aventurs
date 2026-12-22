/* ============================================================
   Aventurs — Habilidades de las criaturas (v2.5)

   Cada criatura tiene "skills": ids de esta biblioteca (ver js/data/seed-enemies.js).
     - Pasivas: actúan solas (Manada, Caparazón, Regeneración, Etéreo...).
     - Activas: en su turno la criatura a veces las usa en vez de atacar normal
       (Mordida feroz, Telaraña, Aliento de fuego...). Cada una tiene un tiempo
       de espera (cd, en turnos de la criatura) o se usa una sola vez por pelea.

   Tirada para resistir (las que lo piden):
       D20 + tu modificador (fuerza, agilidad o ingenio, como al explorar)
       contra 10 + la mitad del tier (+2 si es jefe, +1 si es élite).
       El 20 siempre resiste y el 1 nunca.

   Las mascotas usan las activas de su especie a tu favor (sin tirada: 50%).

   Lo que pasa adentro del combate (tiradas, daño, registro) lo hace
   A.Combat.kit; acá se decide qué hacer y cómo se cuenta.
   ============================================================ */

(function (A) {
  'use strict';

  const kit = () => (A.Combat && A.Combat.kit) || null;
  const pick = (arr) => (Array.isArray(arr) ? arr[Math.floor(Math.random() * arr.length)] : arr);
  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

  // Probabilidad de usar una activa en su turno (si tiene alguna lista)
  const USE_CHANCE = { normal: 0.38, boss: 0.45, elite: 0.5, opener: 0.5, pet: 0.3, urgent: 0.8 }; // v3.15: urgent, lo que una criatura lista no deja pasar

  const STAT_NAME = { fuerza: 'fuerza', agilidad: 'agilidad', ingenio: 'ingenio', suerte: 'suerte' };

  // ============================================================
  // Biblioteca
  // ============================================================
  // Campos de las activas:
  //   act: strike (un golpe con extras) · multi (varios golpes) · sweep (vos y tu mascota)
  //        breath (aliento: a todos, se resiste con agilidad) · quake (temblor: te tira al suelo)
  //        bolt (hechizo) · debuff (sin daño: te deja un estado) · heal · guard · rally · summon
  //   cd: turnos de espera · once: una vez por pelea · max: usos por pelea · first: la usa de entrada
  //   atk: + a su precisión · mult: × daño · pierce: ignora tu armadura
  //   onHit: { type, chance, turns, save } estado que deja si pega (save = se resiste)
  //   hit/miss/use/fail/resist: frases ({E}/{e} la criatura, {d} daño, {n} cantidad)
  const LIB = {
    // ---------------- Pasivas ----------------
    manada: { kind: 'passive', name: 'Manada', icon: 'paw', text: '+1 de precisión por cada compañero de su especie que siga en pie (hasta +2).' },
    caparazon: { kind: 'passive', name: 'Caparazón', icon: 'shield', text: 'Los golpes y los hechizos le hacen un cuarto menos de daño (los críticos no).', soft: true },
    gelatinoso: { kind: 'passive', name: 'Gelatinoso', icon: 'poison', text: 'Los golpes y los hechizos se hunden en su cuerpo blando y le hacen un cuarto menos de daño (los críticos no).', soft: true },
    escurridizo: { kind: 'passive', name: 'Escurridizo', icon: 'feather', text: 'Esquiva 1 de cada 5 golpes o hechizos que le iban a acertar (un crítico no).' },
    vuelo: { kind: 'passive', name: 'Vuela', icon: 'feather', text: '+1 de defensa: cuesta más pegarle.' },
    furia: { kind: 'passive', name: 'Furia', icon: 'fist', text: 'Con la mitad de la vida o menos, pega un 25% más fuerte.' },
    regeneracion: { kind: 'passive', name: 'Regeneración', icon: 'heart', text: 'Recupera vida al empezar cada turno (hasta un cuarto de su vida por pelea), salvo que esté en llamas.' },
    no_muerto: { kind: 'passive', name: 'No muerto', icon: 'skull', text: 'No sangra, no se envenena y no siente miedo.', immune: ['bleed', 'poison', 'fear'] },
    // v3.12: criaturas nuevas (Abismo Marino, Infierno, Cielo, Espacio)
    sumergirse: { kind: 'passive', name: 'Sumergirse', icon: 'biome-abyss', text: 'Después de atacar se hunde: hasta su próximo turno no se le puede pegar (si queda sola, no puede).' },
    estallido: { kind: 'passive', name: 'Estallido', icon: 'fire', text: 'Al caer, estalla en llamas: daño a todos (con agilidad, la mitad) y a veces fuego. No llega a matar a nadie.' },
    dividirse: { kind: 'passive', name: 'Dividirse', icon: 'skulls', text: 'La primera vez que cae, se parte en dos más chicas (cada una con un tercio de su vida).' },
    escudo_fe: { kind: 'passive', name: 'Escudo de fe', icon: 'shield', text: 'Un escudo de luz frena el daño de golpes y hechizos hasta romperse, y se vuelve a formar de a poco: recupera un quinto al empezar cada turno (aguanta más cuanto más fuerte es la criatura).' },
    campo_fuerza: { kind: 'passive', name: 'Campo de fuerza', icon: 'shield', text: 'Un campo que zumba frena el daño de golpes y hechizos hasta romperse, y se vuelve a formar de a poco: recupera un quinto al empezar cada turno (aguanta más cuanto más fuerte es la criatura).' },
    regeneracion_divina: { kind: 'passive', name: 'Regeneración divina', icon: 'heart', text: 'Recupera vida al empezar cada turno, y el fuego no la frena (hasta la mitad de su vida por pelea; los jefes, un tercio).' },
    pacto_sangre: { kind: 'passive', name: 'Pacto de sangre', icon: 'bleed', text: 'Se queda con un tercio del daño que hace con sus golpes.' },
    escudo_tormenta: { kind: 'passive', name: 'Escudo de rayos', icon: 'spark', text: 'Un escudo de rayos que zumba frena el daño de golpes y hechizos hasta romperse, y se vuelve a formar de a poco: recupera un quinto al empezar cada turno (aguanta más cuanto más fuerte es la criatura).' },
    escudo_oro: { kind: 'passive', name: 'Escudo de monedas', icon: 'coins', text: 'Una pared de monedas frena el daño de golpes y hechizos hasta romperse, y se vuelve a formar de a poco: recupera un quinto al empezar cada turno (aguanta más cuanto más fuerte es la criatura).' },
    // v3.11.3: Brasanegra
    placas_adamantita: { kind: 'passive', name: 'Coraza de basalto', icon: 'shield', text: 'Mientras le quede más de la mitad de la vida, su coraza de roca le saca 4 a cada golpe o hechizo. Con la mitad de la vida se le parte y se le cae.' },
    constructo: { kind: 'passive', name: 'Constructo', icon: 'gear', text: 'No sangra, no se envenena, no se asusta y no se encandila.', immune: ['bleed', 'poison', 'fear', 'blind'] },
    esencia: { kind: 'passive', name: 'Ser elemental', icon: 'spark', text: 'No sangra ni se envenena.', immune: ['bleed', 'poison'] },
    etereo: { kind: 'passive', name: 'Etéreo', icon: 'eye', text: '1 de cada 4 golpes o hechizos lo atraviesa sin hacerle nada. No sangra, no cae al suelo y no se lo puede agarrar.', immune: ['bleed', 'prone', 'grab'] },
    sed_sangre: { kind: 'passive', name: 'Sed de sangre', icon: 'bleed', text: 'Recupera un cuarto del daño que hace con sus golpes.' },
    cuerpo_fuego: { kind: 'passive', name: 'Cuerpo de fuego', icon: 'fire', text: 'El fuego no le hace nada, y si lo golpeás o le tirás un hechizo te podés quemar.', immune: ['fire'] },
    ignifugo: { kind: 'passive', name: 'Escamas ignífugas', icon: 'fire', text: 'El fuego no le hace nada.', immune: ['fire'] },
    cuerpo_hielo: { kind: 'passive', name: 'Cuerpo de hielo', icon: 'cold', text: 'El frío no le hace nada, y si lo golpeás o le tirás un hechizo te podés congelar.', immune: ['cold'] },
    espinas: { kind: 'passive', name: 'Espinas', icon: 'swords', text: 'Si lo golpeás o le tirás un hechizo, te lastimás con sus espinas y quedás sangrando (2 turnos).' },
    venenoso: { kind: 'passive', name: 'Venenoso', icon: 'poison', text: 'Sus golpes envenenan más seguido.' },
    renacer: { kind: 'passive', name: 'Renacer', icon: 'fire', text: 'Al caer, renace de sus cenizas, salvo que esté helado. La primera vez vuelve con un cuarto de la vida y la segunda con un octavo; después ya no le quedan brasas.' },
    lider: { kind: 'passive', name: 'Líder', icon: 'crown', text: 'Mientras siga en pie, sus compañeros tienen +1 de precisión.' },
    // v3.8: más pasivas, para que cada criatura tenga su personalidad
    colas_zorro: { kind: 'passive', name: 'Colas de zorro', icon: 'stars', text: 'Le crece una cola en cada turno, hasta nueve. Cada cola la hace pegar más fuerte; con nueve colas despierta todo su poder: el fuego de las colas se vuelve azul, se cura y cuesta más pegarle.' },
    ilusion: { kind: 'passive', name: 'Ilusiones', icon: 'eye', text: '1 de cada 5 golpes o hechizos que le iban a acertar le dan a una ilusión (un crítico no).' },
    piel_gruesa: { kind: 'passive', name: 'Piel gruesa', icon: 'shield', text: 'Cada golpe o hechizo le hace 1 menos de daño (2 menos si es de nivel 8 o más).' },
    emboscada: { kind: 'passive', name: 'Emboscada', icon: 'target', text: 'Mientras nadie la haya lastimado, ataca por sorpresa: +2 de precisión y un cuarto más de daño.' },
    gigante: { kind: 'passive', name: 'Gigante', icon: 'arrow-up', text: 'Es demasiado grande: no se lo puede tirar al suelo ni agarrar.', immune: ['prone', 'grab'] },
    valiente: { kind: 'passive', name: 'Valiente', icon: 'crown', text: 'No conoce el miedo.', immune: ['fear'] },
    pureza: { kind: 'passive', name: 'Alma pura', icon: 'heal', text: 'Las maldiciones, el veneno y el miedo no le hacen nada.', immune: ['curse', 'poison', 'fear'] },
    mente_arcana: { kind: 'passive', name: 'Mente arcana', icon: 'spell', text: 'Su mente está protegida por la magia: no se aturde y las maldiciones no le hacen nada.', immune: ['stun', 'curse'] },
    lobo_mar: { kind: 'passive', name: 'Pies de marinero', icon: 'compass', text: 'Acostumbrado a pelear en cubierta: no se lo puede tirar al suelo.', immune: ['prone'] },
    aguante: { kind: 'passive', name: 'Aguante', icon: 'heart', text: 'Testarudo: 1 de cada 3 golpes que lo iban a voltear lo dejan en pie con 1 de vida.' },
    abismal: { kind: 'passive', name: 'Horror del abismo', icon: 'warning', text: 'Mirarlo de cerca enloquece: si lo golpeás o le tirás un hechizo, a veces te llenás de miedo.' },

    // ---------------- Golpes con algo extra ----------------
    mordida: {
      kind: 'active', name: 'Mordida feroz', icon: 'bleed', act: 'strike', cd: 2, atk: 1,
      onHit: { type: 'bleed', chance: 0.35, turns: 2 },
      text: 'Muerde con +1 de precisión y puede hacerte sangrar.',
      hit: ['{E} te clava los colmillos con furia: {d} de daño.', '{E} se te tira al cuello y muerde: {d} de daño.'],
      miss: ['{E} tira un tarascón al aire: te corriste a tiempo.'],
      own: ['{P} muerde con furia a {e}: {d} de daño.'],
    },
    zarpazo: {
      kind: 'active', name: 'Zarpazo', icon: 'bleed', act: 'strike', cd: 2, mult: 1.2,
      onHit: { type: 'bleed', chance: 0.4, turns: 2 },
      text: 'Un golpe con las garras que pega más fuerte y puede hacerte sangrar.',
      hit: ['{E} te desgarra con las garras: {d} de daño.', '{E} te lanza un zarpazo brutal: {d} de daño.'],
      miss: ['El zarpazo de {e} te pasa rozando.'],
      own: ['{P} le da un zarpazo a {e}: {d} de daño.'],
    },
    infectar: {
      kind: 'active', name: 'Mordida infecciosa', icon: 'poison', act: 'strike', cd: 3,
      onHit: { type: 'poison', save: 'fuerza', turns: 3 },
      text: 'Si te muerde, si no lo resistís, te infecta (veneno).',
      hit: ['{E} te muerde y la herida se pone negra: {d} de daño.'],
      miss: ['{E} intenta morderte, pero {lo} esquivás.'],
      fail: 'La infección te entra en la sangre.', resist: 'Tu cuerpo aguanta la infección.',
      own: ['{P} muerde a {e} y la herida se infecta: {d} de daño.'],
    },
    colmillos_veneno: {
      kind: 'active', name: 'Colmillos venenosos', icon: 'poison', act: 'strike', cd: 3,
      onHit: { type: 'poison', save: 'fuerza', turns: 3, plus: 1 },
      text: 'Si te muerde, si no lo resistís, te envenena fuerte.',
      hit: ['{E} te clava los colmillos venenosos: {d} de daño.'],
      miss: ['{E} lanza la cabeza hacia vos, pero muerde el aire.'],
      fail: 'El veneno te quema por dentro.', resist: 'Apretás la herida y el veneno no prende.',
      own: ['{P} le clava los colmillos venenosos a {e}: {d} de daño.'],
    },
    picadura: {
      kind: 'active', name: 'Aguijón', icon: 'poison', act: 'strike', cd: 3,
      onHit: { type: 'poison', save: 'fuerza', turns: 3, plus: 1 },
      text: 'Si te pica, si no lo resistís, te envenena fuerte.',
      hit: ['{E} te clava el aguijón: {d} de daño.', 'El aguijón de {e} se te hunde en la carne: {d} de daño.'],
      miss: ['El aguijón de {e} se clava en el suelo, al lado tuyo.'],
      fail: 'El veneno te quema por dentro.', resist: 'Apretás la herida y el veneno no prende.',
      own: ['{P} le clava el aguijón a {e}: {d} de daño.'],
    },
    hoja_envenenada: {
      kind: 'active', name: 'Hoja envenenada', icon: 'poison', act: 'strike', cd: 3,
      onHit: { type: 'poison', chance: 0.6, turns: 3 },
      text: 'Un corte con una hoja untada en veneno.',
      hit: ['{E} te hace un corte con su hoja envenenada: {d} de daño.'],
      miss: ['La hoja envenenada de {e} corta el aire.'],
    },
    picotazo: {
      kind: 'active', name: 'Picotazo a los ojos', icon: 'blind', act: 'strike', cd: 3,
      onHit: { type: 'blind', save: 'agilidad', turns: 2 },
      text: 'Va directo a tus ojos: si no lo resistís, quedás medio ciego.',
      hit: ['{E} se lanza a tu cara a picotazos: {d} de daño.'],
      miss: ['{E} va directo a tus ojos, pero te cubrís a tiempo.'],
      fail: 'Te lastima los ojos: no ves bien.', resist: 'Cerrás los ojos justo a tiempo.',
      own: ['{P} se lanza a la cara de {e} a picotazos: {d} de daño.'],
    },
    picada: {
      kind: 'active', name: 'Ataque en picada', icon: 'arrow-down', act: 'strike', cd: 3, atk: 1, mult: 1.5,
      text: 'Se lanza desde lo alto: +1 de precisión y 50% más de daño.',
      hit: ['{E} se lanza en picada y te golpea de lleno: {d} de daño.'],
      miss: ['{E} baja en picada, pero te tirás al costado.'],
      own: ['{P} se lanza en picada sobre {e}: {d} de daño.'],
    },
    embestida: {
      kind: 'active', name: 'Embestida', icon: 'arrow-down', act: 'strike', cd: 3, atk: -1, mult: 1.5,
      onHit: { type: 'prone', save: 'fuerza', turns: 2 },
      text: 'Carga con todo: 50% más de daño y, si no lo resistís, te tira al suelo.',
      hit: ['{E} toma carrera y te embiste con todo: {d} de daño.'],
      miss: ['{E} carga contra vos, pero te hacés a un lado y pasa de largo.'],
      fail: 'El golpe te tira al suelo: te cuesta defenderte.', resist: 'Aguantás el impacto sin caer.',
      own: ['{P} embiste a {e} con todo: {d} de daño.'],
    },
    derribo: {
      kind: 'active', name: 'Derribo', icon: 'arrow-down', act: 'strike', cd: 3,
      onHit: { type: 'prone', save: 'fuerza', turns: 2 },
      text: 'Se te tira encima: si no lo resistís, caés al suelo (−3 de defensa).',
      hit: ['{E} se te tira encima para voltearte: {d} de daño.'],
      miss: ['{E} intenta voltearte, pero {lo} esquivás.'],
      fail: 'Caés al suelo: te cuesta defenderte.', resist: 'Afirmás los pies y no caés.',
      own: ['{P} se le tira encima a {e} y lo voltea: {d} de daño.'],
    },
    aturdir: {
      kind: 'active', name: 'Golpe aturdidor', icon: 'hourglass', act: 'strike', cd: 5, mult: 1.1,
      onHit: { type: 'stun', save: 'fuerza', turns: 1 },
      text: 'Un golpe tremendo: si no lo resistís, perdés tu próximo turno.',
      hit: ['{E} te da un golpe tremendo en la cabeza: {d} de daño.'],
      miss: ['{E} descarga un golpe enorme, pero te agachás a tiempo.'],
      fail: 'Ves todo negro un momento: perdés el próximo turno.', resist: 'Sacudís la cabeza y seguís en pie.',
      own: ['{P} le da un golpe tremendo a {e}: {d} de daño.'],
    },
    agarre: {
      kind: 'active', name: 'Agarre', icon: 'lock', act: 'strike', cd: 3,
      onHit: { type: 'grab', save: 'fuerza', turns: 3 },
      text: 'Te atrapa: si no lo resistís, no podés huir y te cuesta pegar.',
      hit: ['{E} te atrapa y te aprieta: {d} de daño.'],
      miss: ['{E} intenta agarrarte, pero te escurrís.'],
      fail: 'Quedás atrapado: no podés escapar y te cuesta pegar.', resist: 'Te zafás de un tirón.',
      own: ['{P} atrapa a {e} y no lo suelta: {d} de daño.'],
    },
    lengua: {
      kind: 'active', name: 'Lengua pegajosa', icon: 'lock', act: 'strike', cd: 3,
      onHit: { type: 'grab', save: 'agilidad', turns: 3 },
      text: 'Te pega un lengüetazo: si no lo resistís, quedás pegado.',
      hit: ['La lengua de {e} te pega un latigazo y se te queda pegada: {d} de daño.'],
      miss: ['{E} lanza la lengua, pero te agachás.'],
      fail: 'Quedás pegado a su lengua: no podés escapar.', resist: 'Te despegás de un tirón.',
      own: ['{P} atrapa a {e} con la lengua: {d} de daño.'],
    },
    acido: {
      kind: 'active', name: 'Escupitajo ácido', icon: 'poison', act: 'strike', cd: 3,
      onHit: { type: 'corrode', save: 'agilidad', turns: 3 },
      text: 'Te escupe ácido: si no lo resistís, te carcome la armadura (−2).',
      hit: ['{E} te escupe ácido: {d} de daño.'],
      miss: ['El ácido de {e} chisporrotea en el suelo, al lado tuyo.'],
      fail: 'El ácido te carcome la armadura.', resist: 'Te sacudís el ácido antes de que haga efecto.',
      own: ['{P} le escupe ácido a {e}: {d} de daño.'],
    },
    drenar: {
      kind: 'active', name: 'Drenar vida', icon: 'heart', act: 'strike', cd: 3, drain: 1,
      text: 'Si te toca, se cura todo el daño que te hace.',
      hit: ['{E} te toca y sentís que la vida se te escapa: {d} de daño.'],
      miss: ['La mano helada de {e} no llega a tocarte.'],
      own: ['{P} le roba la vida a {e}: {d} de daño.'],
    },
    beber_sangre: {
      kind: 'active', name: 'Beber sangre', icon: 'bleed', act: 'strike', cd: 3, drain: 1,
      text: 'Si te muerde, se cura todo el daño que te hace.',
      hit: ['{E} te clava los colmillos y bebe tu sangre: {d} de daño.'],
      miss: ['{E} busca tu cuello, pero lo apartás.'],
      own: ['{P} muerde a {e} y bebe su sangre: {d} de daño.'],
    },
    disparo: {
      kind: 'active', name: 'Disparo certero', icon: 'target', act: 'strike', cd: 3, atk: 2, pierce: true,
      text: 'Apunta con calma: +2 de precisión y tu armadura no cuenta.',
      hit: ['{E} apunta con calma y te acierta donde no cubre la armadura: {d} de daño.'],
      miss: ['El disparo de {e} pasa silbando al lado tuyo.'],
    },
    robar: {
      kind: 'active', name: 'Robar', icon: 'coins', act: 'strike', cd: 5, steal: true,
      text: 'Si te pega, te roba monedas. Las recuperás si lo vencés.',
      hit: ['{E} te golpea y te manotea la bolsa: {d} de daño.'],
      miss: ['{E} intenta manotearte la bolsa, pero te das cuenta a tiempo.'],
    },
    // v3.11: jefes con mecánica propia
    tres_cabezas: {
      kind: 'passive', name: 'Tres cabezas', icon: 'swords', hits: 3, // v3.270.0: cada mordida pega lo que sale en sus dados (antes 0,6)
      text: 'Sus tres cabezas muerden una tras otra en cada turno: cada una tira sus propios dados de daño (en grupo, cada una elige a quién).',
      use: ['Las tres cabezas de {e} atacan una tras otra.', '{E} lanza sus tres cabezas al ataque.', 'Tres bocas, tres mordidas: {e} no da respiro.'],
    },
    // v3.254.0: pedido de Anibal: "la hidra jefe tiene 7 cabezas no 3, la hidra joven tiene 3"
    siete_cabezas: {
      kind: 'passive', name: 'Siete cabezas', icon: 'swords', hits: 7, // v3.270.0: cada mordida pega lo que sale en sus dados (el daño de la Hidra es el de UNA cabeza: seed-precision.js HEAD_DICE). v3.269.0: sin atravesar armadura
      text: 'Sus siete cabezas muerden una tras otra en cada turno: cada una tira sus propios dados de daño y tu armadura frena cada mordida entera (en grupo, cada una elige a quién).',
      use: ['Las siete cabezas de {e} atacan una tras otra.', '{E} lanza sus siete cabezas al ataque.', 'Siete bocas, siete mordidas: {e} no da respiro.'],
    },
    ocho_tentaculos: {
      kind: 'passive', name: 'Ocho tentáculos', icon: 'grab',
      text: 'Arranca bajo el agua con ocho tentáculos (dos más por cada héroe extra). No se le puede pegar hasta cortarlos a todos; mientras tanto, atacan ellos.',
    },
    doble: {
      kind: 'active', name: 'Doble ataque', icon: 'swords', act: 'multi', cd: 3, hits: 2, atk: -2,
      text: 'Ataca dos veces seguidas (con −2 de precisión cada vez).',
      use: ['{E} ataca dos veces seguidas.', '{E} lanza un ataque tras otro.'],
      ownUse: ['{P} ataca dos veces seguidas.'],
    },
    barrido: {
      kind: 'active', name: 'Coletazo', icon: 'swords', act: 'sweep', cd: 3,
      text: 'Barre todo a su alrededor: les pega a vos y a tu mascota.',
      use: ['{E} barre todo a su alrededor con la cola.'],
    },

    // ---------------- Alientos, temblores y hechizos ----------------
    aliento_fuego: {
      kind: 'active', name: 'Aliento de fuego', icon: 'breath', act: 'breath', cd: 5, first: true, mult: 1,
      element: 'fire', status: 'fire', turns: 2, save: 'agilidad',
      text: 'Escupe fuego a todos: si lo resistís, recibís la mitad; si no, te prendés fuego.',
      use: ['{E} toma aire y escupe un torrente de fuego.'],
      fail: 'Las llamas te envuelven: {d} de daño.', resist: 'Te cubrís a tiempo y el fuego solo te roza: {d} de daño.',
      pet: 'Las llamas alcanzan a {p}: {d} de daño.',
      ownUse: ['{P} escupe un torrente de fuego.'],
    },
    aliento_hielo: {
      kind: 'active', name: 'Aliento helado', icon: 'ice', act: 'breath', cd: 5, first: true, mult: 1,
      element: 'ice', status: 'cold', turns: 2, save: 'agilidad',
      text: 'Sopla hielo a todos: si lo resistís, recibís la mitad; si no, quedás congelado.',
      use: ['{E} sopla una ráfaga helada.'],
      fail: 'El hielo te cubre entero: {d} de daño.', resist: 'Te cubrís a tiempo y la escarcha solo te roza: {d} de daño.',
      pet: 'La escarcha alcanza a {p}: {d} de daño.',
      ownUse: ['{P} sopla una ráfaga helada.'],
    },
    pisoton: {
      kind: 'active', name: 'Pisotón', icon: 'arrow-down', act: 'quake', cd: 5, mult: 1, save: 'agilidad', status: 'prone', turns: 2,
      text: 'Hace temblar el suelo: si no lo resistís, te caés y te lastimás.',
      use: ['{E} da un pisotón que hace temblar el suelo.'],
      fail: 'El temblor te tira al suelo: {d} de daño.', resist: 'Saltás a tiempo y el temblor no te alcanza.',
      pet: 'El temblor voltea a {p}: {d} de daño.',
      ownUse: ['{P} da un pisotón que hace temblar el suelo.'],
    },
    hechizo: {
      kind: 'active', name: 'Hechizo', icon: 'spell', act: 'bolt', cd: 3, mult: 1, save: 'ingenio',
      text: 'Te lanza magia: si lo resistís, recibís la mitad.',
    },

    // v3.10: más golpes que aturden (antes casi no había antes del nivel 4)
    cabezazo: {
      kind: 'active', name: 'Cabezazo', icon: 'hourglass', act: 'strike', cd: 5, mult: 1,
      onHit: { type: 'stun', save: 'fuerza', turns: 1 },
      text: 'Un cabezazo seco: si no lo resistís, perdés tu próximo turno.',
      hit: ['{E} te da un cabezazo que te hace ver estrellas: {d} de daño.'],
      miss: ['{E} baja la cabeza y embiste, pero lo esquivás.'],
      fail: 'Te zumban los oídos: perdés el próximo turno.', resist: 'Te tambaleás, pero seguís firme.',
      own: ['{P} le da un cabezazo a {e}: {d} de daño.'],
    },
    paralizar: {
      kind: 'active', name: 'Picadura paralizante', icon: 'poison', act: 'strike', cd: 5, mult: 0.9,
      onHit: { type: 'stun', save: 'fuerza', turns: 1 },
      text: 'Un veneno que paraliza: si no lo resistís, perdés tu próximo turno.',
      hit: ['{E} te clava su aguijón: {d} de daño, y un frío te sube por el brazo.'],
      miss: ['{E} intenta picarte, pero te corrés a tiempo.'],
      fail: 'Se te duermen las piernas: perdés el próximo turno.', resist: 'El veneno te hormiguea, pero te movés igual.',
      own: ['{P} pica a {e}: {d} de daño.'],
    },

    // ---------------- Sin daño: te dejan un estado ----------------
    // v3.15: cortan la curación (las pociones, los hechizos y la sangre curan la mitad)
    herida_maldita: {
      kind: 'active', name: 'Herida maldita', icon: 'bleed', act: 'strike', cd: 4,
      onHit: { type: 'noheal', save: 'fuerza', turns: 3 },
      text: 'Un golpe que deja la herida abierta: si no lo resistís, durante 3 turnos te curás la mitad.',
      hit: ['{E} te abre una herida que no quiere cerrar: {d} de daño.'],
      miss: ['{E} tira un zarpazo sucio, pero no te toca.'],
      fail: 'La herida queda abierta y negra: te curás la mitad.', resist: 'Apretás la herida y se cierra a tiempo.',
      own: ['{P} le abre una herida a {e}: {d} de daño.'],
    },
    maldicion_sangre: {
      kind: 'active', name: 'Maldición de sangre', icon: 'skull', act: 'debuff', cd: 5, save: 'ingenio', status: 'noheal', turns: 3,
      text: 'Te maldice la sangre: si no lo resistís, durante 3 turnos te curás la mitad.',
      use: ['{E} te señala y murmura algo en una lengua muerta.'],
      fail: 'Sentís la sangre espesa y fría: te curás la mitad.', resist: 'Cerrás la mente y la maldición se te resbala.',
    },
    calambre: {
      kind: 'active', name: 'Calambre', icon: 'spark', act: 'debuff', cd: 5, save: 'agilidad', status: 'stun', turns: 1,
      text: 'Una descarga que te acalambra: si no lo resistís, perdés tu próximo turno.',
      use: ['{E} chisporrotea y te tira una descarga.'],
      fail: 'Se te acalambra todo el cuerpo: perdés el próximo turno.', resist: 'Saltás a un costado y la descarga pega en el piso.',
    },
    chillido: {
      kind: 'active', name: 'Chillido', icon: 'warning', act: 'debuff', cd: 5, save: 'ingenio', status: 'stun', turns: 1,
      text: 'Un chillido que aturde: si no lo resistís, perdés tu próximo turno.',
      use: ['{E} lanza un chillido que te perfora los oídos.'],
      fail: 'Te tapás los oídos y perdés el próximo turno.', resist: 'Apretás los dientes y aguantás el chillido.',
    },
    telarana: {
      kind: 'active', name: 'Telaraña', icon: 'lock', act: 'debuff', cd: 4, save: 'agilidad', status: 'grab', turns: 3,
      text: 'Te tira una red: si no lo resistís, quedás atrapado (no podés huir y pegás peor).',
      use: ['{E} te lanza una red pegajosa.'],
      fail: 'La telaraña te envuelve: quedás atrapado.', resist: 'Esquivás la red de un salto.',
    },
    encantar: {
      // v3.234.0: encantado (antes te aturdía): no la podés atacar, pero sí curarte, tomar pociones o pegarle a otra
      kind: 'active', name: 'Encantar', icon: 'heart', act: 'debuff', cd: 5, save: 'ingenio', status: 'charm', turns: 2,
      text: 'Te encanta con la voz: si no lo resistís, en tu próximo turno no la podés atacar (sí curarte o pegarle a otra).',
      use: ['{E} te mira a los ojos y te habla con una voz dulce.'],
      fail: 'Te quedás embobado: no te animás a hacerle daño.', resist: 'Sacudís la cabeza y rompés el encanto.',
    },
    polvo_sueno: {
      kind: 'active', name: 'Polvo de sueño', icon: 'stars', act: 'debuff', cd: 5, save: 'ingenio', status: 'stun', turns: 1,
      text: 'Un polvo que da sueño: si no lo resistís, perdés tu próximo turno.',
      use: ['{E} sacude las alas y te tira un polvo brillante.'],
      fail: 'Te pesan los párpados: perdés el próximo turno.', resist: 'Contenés la respiración y el polvo no te hace nada.',
    },
    mirada: {
      // v3.234.0: petrificándote en dos pasos (antes te aturdía de una): primero te endurece y, si no te lo sacás, quedás de piedra
      kind: 'active', name: 'Mirada de piedra', icon: 'eye', act: 'debuff', cd: 5, save: 'ingenio', dcMod: 1, status: 'petrify', turns: 2,
      text: 'Su mirada te empieza a volver piedra (−2 de defensa): si no te lo sacás antes de tu turno, quedás de piedra un turno (no jugás, pero te pegan la mitad).',
      use: ['{E} te clava la mirada.'],
      fail: 'Se te endurece la piel: te estás volviendo piedra.', resist: 'Desviás la vista a tiempo.',
    },
    miedo: {
      kind: 'active', name: 'Aterrar', icon: 'warning', act: 'debuff', cd: 4, save: 'ingenio', status: 'fear', turns: 3,
      text: 'Te llena de miedo: si no lo resistís, pegás peor (−2 de precisión y −1 de daño).',
      use: ['{E} se alza sobre vos con un grito helado.'],
      fail: 'El miedo te paraliza las manos: pegás peor.', resist: 'Te sobreponés al miedo.',
    },
    rugido: {
      kind: 'active', name: 'Rugido', icon: 'warning', act: 'debuff', cd: 4, save: 'ingenio', status: 'fear', turns: 3,
      text: 'Un rugido aterrador: si no lo resistís, pegás peor (−2 de precisión y −1 de daño).',
      use: ['{E} suelta un rugido que hace temblar el aire.'],
      fail: 'Te tiemblan las piernas: pegás peor.', resist: 'Te plantás firme y no te achicás.',
    },
    maldicion: {
      kind: 'active', name: 'Maldición', icon: 'skull', act: 'debuff', cd: 4, save: 'ingenio', status: 'curse', turns: 3,
      text: 'Te maldice: si no lo resistís, pegás y te defendés peor.',
      use: ['{E} murmura una maldición y te señala.'],
      fail: 'La maldición cae sobre vos: pegás peor y te defendés peor.', resist: 'Sentís un escalofrío, pero la maldición no prende.',
    },
    oscuridad: {
      kind: 'active', name: 'Oscuridad', icon: 'blind', act: 'debuff', cd: 4, save: 'agilidad', status: 'blind', turns: 2,
      text: 'Una nube de oscuridad: si no lo resistís, casi no acertás.',
      use: ['{E} conjura una nube de oscuridad a tu alrededor.'],
      fail: 'No ves nada: te cuesta acertar.', resist: 'Salís de la nube a tiempo.',
    },
    nube_tinta: {
      kind: 'active', name: 'Nube de tinta', icon: 'blind', act: 'debuff', cd: 4, save: 'agilidad', status: 'blind', turns: 2,
      text: 'Una nube de tinta: si no lo resistís, casi no acertás.',
      use: ['{E} suelta una nube de tinta negra.'],
      fail: 'La tinta te ciega.', resist: 'Te cubrís la cara a tiempo.',
    },
    tierra_ojos: {
      kind: 'active', name: 'Tierra a los ojos', icon: 'blind', act: 'debuff', cd: 4, save: 'agilidad', status: 'blind', turns: 2,
      text: 'Juega sucio: si no lo resistís, casi no acertás.',
      use: ['{E} junta un puñado de tierra y te lo tira a la cara.'],
      fail: 'Te entra tierra en los ojos.', resist: 'Te cubrís justo a tiempo.',
    },
    antimagia: {
      kind: 'active', name: 'Ojo antimagia', icon: 'eye', act: 'debuff', cd: 4, save: 'ingenio', status: 'silence', turns: 2, magicOnly: true,
      text: 'Anula la magia: si usás magia y no lo resistís, no podés lanzar hechizos.',
      use: ['{E} abre su ojo central y te mira fijo.'],
      fail: 'Sentís que la magia se te escapa: no podés lanzar hechizos.', resist: 'Resistís su mirada: tu magia sigue ahí.',
    },

    // ---------------- Para sí misma o su grupo ----------------
    curarse: {
      kind: 'active', name: 'Curarse', icon: 'heal', act: 'heal', cd: 4, amount: 0.25, when: 'hurt',
      text: 'Con poca vida, se cura un cuarto de la vida (cada 4 turnos).',
    },
    guardia: {
      kind: 'active', name: 'Guardia', icon: 'shield', act: 'guard', cd: 4, value: 3, turns: 2,
      text: 'Se cubre (+3 de defensa por dos turnos) y ataca igual.',
    },
    aullido: {
      kind: 'active', name: 'Aullido', icon: 'arrow-up', act: 'rally', cd: 5, first: true, value: 1, turns: 3,
      text: 'Cada 5 turnos: él y sus compañeros pegan con +1 de precisión y +1 de daño por 3 turnos.',
      use: ['{E} aúlla y la manada responde: pegan con más ganas.'], alone: ['{E} aúlla y se envalentona.'],
    },
    grito: {
      kind: 'active', name: 'Grito de guerra', icon: 'arrow-up', act: 'rally', cd: 5, first: true, value: 1, turns: 3,
      text: 'Una vez por pelea: él y sus compañeros pegan con +1 de precisión y +1 de daño por 3 turnos.',
      use: ['{E} lanza un grito de guerra: sus compañeros se envalentonan.'], alone: ['{E} lanza un grito de guerra y se envalentona.'],
    },
    // v3.21.7: vida máxima de más (y esa vida) por unos turnos; al terminar, la vida de más se va
    vigor: {
      kind: 'active', name: 'Vigor', icon: 'heart', act: 'vigor', cd: 6, pct: 0.2, turns: 4,
      text: 'Cada 6 turnos, cuando ya lo lastimaron: gana un quinto más de vida máxima (y esa vida) por 4 turnos.',
      use: ['{E} ruge y se le hinchan los músculos: aguanta más.', '{E} aprieta los dientes y se planta: aguanta más.'],
    },
    bendicion_vida: {
      kind: 'active', name: 'Bendición de vida', icon: 'heart', act: 'vigor', group: true, cd: 6, pct: 0.15, turns: 4,
      text: 'Cada 6 turnos: ella y sus compañeros ganan un poco más de vida máxima (y esa vida) por 4 turnos.',
      use: ['{E} alza las manos y una luz verde envuelve a los suyos: aguantan más.'], alone: ['{E} se envuelve en una luz verde: aguanta más.'],
    },
    // v3.46.1: la que usan las que piensan cuando tu defensa es muy alta y no tienen otra cosa para bajarla
    romper_guardia: {
      kind: 'active', name: 'Romper la guardia', icon: 'arrow-down', act: 'strike', cd: 3, atk: 1,
      onHit: { type: 'exposed', save: 'agilidad', turns: 2 },
      text: 'Busca tu punto débil: si no lo resistís, quedás expuesto (−2 de defensa) por 2 turnos.',
      hit: ['{E} te golpea de costado para abrirte la guardia: {d} de daño.', '{E} amaga para un lado y te pega del otro: {d} de daño.'],
      miss: ['{E} intenta abrirte la guardia, pero no le das el hueco.'],
      fail: 'Te abre la guardia: quedás expuesto (−2 de defensa).', resist: 'Mantenés la guardia cerrada.',
      own: ['{P} le abre la guardia a {e}: {d} de daño.'],
    },
    invocar: {
      kind: 'active', name: 'Invocar', icon: 'skulls', act: 'summon', cd: 5, weakLater: true, // v3.46.3: con enfriamiento (antes una vez por pelea)
      text: 'Llama a los suyos. Cada 5 turnos, si se quedó sola, vuelve a llamar: entonces llega uno solo y más joven (en grupo vienen más).',
    },
    // v3.46.2: la Reina Araña vuelve a llamar a sus crías cuando se las matan
    llamar_crias: {
      kind: 'active', name: 'Llamar a las crías', icon: 'skulls', act: 'summon', cd: 4, count: 2, weakLater: true,
      text: 'Cada 4 turnos, cuando le queda una cría o ninguna al lado, llama a dos más (de dos niveles menos que ella); las que llegan después de la primera vez son jóvenes (en grupo vienen más).',
    },
    // v3.10: más invocaciones
    invocar_dos: {
      kind: 'active', name: 'Invocar a dos', icon: 'skulls', act: 'summon', cd: 5, count: 2, weakLater: true,
      text: 'Llama a dos. Cada 5 turnos, si se quedó sola, vuelve a llamar: entonces llega uno solo y más joven (en grupo vienen más).',
    },
    invocar_tres: {
      kind: 'active', name: 'Invocar a tres', icon: 'skulls', act: 'summon', cd: 5, count: 3, weakLater: true,
      text: 'Llama a tres. Cada 5 turnos, si se quedó sola, vuelve a llamar: entonces llega uno solo y más joven (en grupo vienen más).',
    },
    // v3.12: llega uno solo (más chico y más flojo) y una sola vez por pelea para toda la manada;
    //        el que llega no puede llamar a otros (antes llegaban dos por lobo, más uno por cada héroe de más)
    llamar_manada: {
      kind: 'active', name: 'Llamar a la manada', icon: 'paw', act: 'summon', cd: 5, count: 1, pack: true,
      text: 'Cada 5 turnos, si quedan pocos de la manada, aúlla y llega uno de los suyos, más chico y más flojo. El que llega no puede llamar a otros.',
    },
    // v3.10: únicas de jefe
    enfurecer: {
      kind: 'passive', name: 'Furia de jefe', icon: 'fire',
      text: 'Cuando le queda la mitad de la vida, se enfurece: pega un 20% más fuerte el resto de la pelea.',
    },
    // v3.12: activas nuevas
    rompecielos: { // Volibear
      kind: 'active', name: 'Rompecielos', icon: 'spark', act: 'bolt', cd: 3, mult: 1.3, save: 'agilidad',
      bolt: { element: 'shock', status: 'shock', turns: 2, use: '{E} levanta una garra y un rayo parte el cielo en dos.', fail: 'El rayo te cae encima: {d} de daño.', own: '' },
      text: 'Hace caer un rayo: si lo resistís, recibís la mitad; si no, a veces te electriza.',
    },
    caida_cielo: { // Aurelion Sol
      kind: 'active', name: 'Caída del cielo', icon: 'stars', act: 'breath', cd: 4, mult: 0.95,
      element: 'fire', status: 'prone', turns: 1, save: 'agilidad',
      text: 'Hace llover estrellas sobre todos: daño (con agilidad, la mitad) y a veces te tira al suelo.',
      use: ['{E} ruge y el cielo se abre: caen estrellas encendidas.'],
      fail: 'Una estrella te aplasta contra el suelo: {d} de daño.', resist: 'Te tirás a un costado y la estrella solo te quema: {d} de daño.',
      pet: 'Una estrella cae sobre {p}: {d} de daño.',
    },
    aliento_sueno: { // Nemora
      kind: 'active', name: 'Aliento del sueño', icon: 'breath', act: 'breath', cd: 5, mult: 0.9,
      element: 'poison', status: 'stun', turns: 1, save: 'ingenio',
      text: 'Una niebla verde y dulce: daño a todos (con ingenio, la mitad) y a veces el que no la resiste se duerme un turno.',
      use: ['{E} abre la boca y sale una niebla verde, dulce y tibia, que lo tapa todo.'],
      fail: 'Respirás la niebla y se te cierran los ojos: {d} de daño.', resist: 'Te tapás la boca y aguantás despierto: {d} de daño.',
      pet: 'La niebla envuelve a {p}: {d} de daño.',
    },
    telepatia: {
      kind: 'active', name: 'Telepatía', icon: 'eye', act: 'debuff', cd: 4, save: 'ingenio', status: 'fear', turns: 2,
      text: 'Te habla dentro de la cabeza: si no lo resistís, te da miedo.',
      use: ['{E} te mira fijo y escuchás su voz dentro de tu cabeza.'],
      fail: 'La voz te dice que no vas a salir de acá, y le creés.', resist: 'Pensás en otra cosa bien fuerte y la voz se va.',
    },
    bostezo: {
      kind: 'active', name: 'Bostezo', icon: 'moon', act: 'debuff', cd: 4, save: 'ingenio', status: 'stun', turns: 1,
      text: 'Un bostezo que contagia: si no lo resistís, te dormís un turno.',
      use: ['{E} bosteza tan largo y tan hondo que el aire se pone pesado.'],
      fail: 'Se te cierran los ojos solos: perdés el próximo turno.', resist: 'Te pellizcás el brazo y seguís despierto.',
    },
    curar_aliados: {
      kind: 'active', name: 'Sanar', icon: 'heal', act: 'healAlly', cd: 3, amount: 0.25,
      text: 'Cura al más herido de los suyos (un cuarto de su vida).',
    },
    gracia_sol: {
      kind: 'active', name: 'Gracia del sol', icon: 'sun', act: 'solar', cd: 4, mult: 0.9, heal: 0.08,
      element: 'holy', status: 'blind', turns: 2, save: 'agilidad',
      text: 'Brilla como el sol: daño a todos (con agilidad, la mitad; si no, quedás ciego) y se cura un poco.',
      use: ['{E} se ríe y brilla como el sol del mediodía.'],
      fail: 'La luz te quema los ojos: {d} de daño.', resist: 'Te tapás los ojos a tiempo: {d} de daño.',
      pet: 'La luz alcanza a {p}: {d} de daño.',
    },
    juicio: {
      kind: 'active', name: 'Juicio', icon: 'sun', act: 'bolt', cd: 3, mult: 1.3, save: 'ingenio',
      bolt: { element: 'holy', status: 'blind', turns: 1, use: '{E} levanta la mano y cae una columna de luz.', fail: 'La luz te aplasta: {d} de daño.', own: '' },
      text: 'Una columna de luz: si lo resistís, recibís la mitad; si no, a veces te ciega.',
    },
    fuego_infernal: {
      kind: 'active', name: 'Fuego del infierno', icon: 'breath', act: 'breath', cd: 4, mult: 1.1,
      element: 'fire', status: 'fire', turns: 3, save: 'agilidad',
      text: 'Llueve fuego del infierno: daño a todos (con agilidad, la mitad) y fuego por tres turnos.',
      use: ['{E} abre los brazos y del techo llueve fuego.'],
      fail: 'El fuego te cae encima: {d} de daño.', resist: 'Te cubrís y el fuego solo te roza: {d} de daño.',
      pet: 'El fuego alcanza a {p}: {d} de daño.',
    },
    abduccion: {
      kind: 'active', name: 'Abducción', icon: 'spark', act: 'debuff', cd: 4, save: 'fuerza', status: 'stun', turns: 1,
      text: 'Un rayo de luz te levanta del suelo: si no lo resistís, perdés tu próximo turno.',
      use: ['{E} apunta con un aparato y una luz verde te levanta del suelo.'],
      fail: 'Flotás sin poder hacer nada: perdés tu próximo turno.', resist: 'Te agarrás al suelo y no te lleva.',
    },
    rayo_desintegrador: {
      kind: 'active', name: 'Rayo desintegrador', icon: 'spark', act: 'bolt', cd: 3, mult: 1.25, save: 'agilidad',
      bolt: { element: 'shock', status: 'shock', turns: 1, use: '{E} dispara un rayo que deshace lo que toca.', fail: 'El rayo te atraviesa: {d} de daño.', own: '' },
      text: 'Un rayo que deshace lo que toca: si lo resistís, recibís la mitad.',
    },
    // v3.81: Tsunagor, el Rey del Abismo (Isla Calavera)
    aliento_atomico: {
      kind: 'active', name: 'Aliento atómico', icon: 'breath', act: 'breath', cd: 5, mult: 1,
      element: 'shock', status: 'shock', turns: 1, save: 'agilidad',
      text: 'Las espinas del lomo se prenden de azul y escupe un rayo de luz a todos: si lo resistís, recibís la mitad; si no, quedás electrizado.',
      use: ['Las espinas de {E} se prenden de azul, una por una... y escupe un rayo de luz que hierve el aire.'],
      fail: 'El rayo azul te da de lleno: {d} de daño.', resist: 'Te tirás al suelo y el rayo te pasa por arriba: {d} de daño.',
      pet: 'El rayo azul alcanza a {p}: {d} de daño.',
      ownUse: ['{P} escupe un rayo de luz azul.'],
    },
    // v3.11.3: Brasanegra, el más fuerte de los dragones
    cataclismo: {
      kind: 'active', name: 'Cataclismo', icon: 'breath', act: 'breath', cd: 6, mult: 1.25,
      element: 'fire', status: 'fire', turns: 3, save: 'agilidad',
      text: 'Parte la tierra en dos y todo arde: daño a todos (si lo resistís, recibís la mitad) y fuego por tres turnos.',
      use: ['{E} abre las alas y la tierra se parte en dos: sale fuego de todas las grietas.'],
      fail: 'El fuego de las grietas te traga: {d} de daño.', resist: 'Saltás entre las grietas y el fuego solo te roza: {d} de daño.',
      pet: 'El fuego de las grietas alcanza a {p}: {d} de daño.',
      ownUse: ['{P} parte la tierra en dos.'],
    },
    terremoto: {
      kind: 'active', name: 'Terremoto', icon: 'hourglass', act: 'quake', cd: 5, mult: 0.8, save: 'agilidad', status: 'stun', turns: 1,
      text: 'Golpea el suelo: a todos, daño y, si no resisten con agilidad, pierden su próximo turno.',
      use: ['{E} golpea el suelo con todas sus fuerzas y la tierra se abre bajo tus pies.'],
      fail: 'Caés al suelo y perdés el próximo turno: {d} de daño.', resist: 'Saltás a tiempo y caés de pie.',
      pet: 'La tierra se abre bajo {p}: {d} de daño.',
      ownUse: ['{P} golpea el suelo con todas sus fuerzas.'],
    },

    // ---------------- v3.8: activas nuevas ----------------
    fuego_zorro: {
      kind: 'active', name: 'Fuego de zorro', icon: 'fire', act: 'bolt', cd: 3, mult: 1, save: 'ingenio',
      bolt: { element: 'fire', status: 'fire', turns: 2, use: '{E} sacude las colas y te lanza una llamarada azul.', fail: 'El fuego azul te envuelve: {d} de daño.', own: '{P} le lanza fuego azul a {e}: {d} de daño.' },
      text: 'Llamas azules que salen de sus colas: si lo resistís, recibís la mitad; si no, te podés prender fuego.',
    },
    tragar: {
      kind: 'active', name: 'Tragar', icon: 'lock', act: 'strike', cd: 5, mult: 1.3,
      onHit: { type: 'grab', save: 'fuerza', turns: 2 },
      text: 'Abre la boca enorme y te traga: pega más fuerte, y si no lo resistís quedás atrapado.',
      hit: ['{E} abre una boca enorme y te traga a medias: {d} de daño.'],
      miss: ['{E} cierra la boca de golpe, pero saltás a un costado.'],
      fail: 'Quedás atrapado adentro: no podés escapar y te cuesta pegar.', resist: 'Te abrís paso a patadas y salís.',
      own: ['{P} se traga a medias a {e}: {d} de daño.'],
    },
    ventisca: {
      kind: 'active', name: 'Ventisca', icon: 'ice', act: 'breath', cd: 5, first: true, mult: 0.9,
      element: 'ice', status: 'cold', turns: 2, save: 'agilidad',
      text: 'Levanta una tormenta de nieve: si lo resistís, recibís la mitad; si no, quedás congelado.',
      use: ['{E} golpea el suelo y levanta una ventisca helada.'],
      fail: 'La nieve te azota y te congela: {d} de daño.', resist: 'Te cubrís de la ventisca: {d} de daño.',
      pet: 'La ventisca alcanza a {p}: {d} de daño.',
      ownUse: ['{P} levanta una ventisca helada.'],
    },
    ola: {
      kind: 'active', name: 'Ola gigante', icon: 'storm', act: 'quake', cd: 5, first: true, mult: 1.1, save: 'fuerza', status: 'prone', turns: 2,
      text: 'Levanta una ola enorme: si no lo resistís, te arrastra y te tira al suelo.',
      use: ['{E} se hunde y levanta una ola enorme que se te viene encima.'],
      fail: 'La ola te revuelca: {d} de daño.', resist: 'Te agarrás fuerte y la ola pasa de largo.',
      pet: 'La ola arrastra a {p}: {d} de daño.',
      ownUse: ['{P} levanta una ola enorme.'],
    },
    rafaga: {
      kind: 'active', name: 'Ráfaga de alas', icon: 'feather', act: 'quake', cd: 4, mult: 0.8, save: 'fuerza', status: 'prone', turns: 2,
      text: 'Bate las alas con fuerza: si no lo resistís, el viento te tira al suelo.',
      use: ['{E} bate las alas y levanta un vendaval.'],
      fail: 'El viento te voltea: {d} de daño.', resist: 'Te plantás contra el viento y no caés.',
      pet: 'El vendaval voltea a {p}: {d} de daño.',
      ownUse: ['{P} bate las alas y levanta un vendaval.'],
    },
    destello: {
      kind: 'active', name: 'Destello', icon: 'sun', act: 'debuff', cd: 4, save: 'agilidad', status: 'blind', turns: 2,
      text: 'Un destello de luz: si no lo resistís, te encandila y casi no acertás.',
      use: ['{E} brilla de golpe con una luz blanca.'],
      fail: 'La luz te encandila: te cuesta acertar.', resist: 'Cerrás los ojos a tiempo.',
    },
    vision_abismo: {
      kind: 'active', name: 'Visión del abismo', icon: 'eye', act: 'debuff', cd: 5, save: 'ingenio', dcMod: 1, status: 'curse', turns: 3,
      text: 'Te muestra lo que hay en el fondo del mar: si no lo resistís (más difícil), pegás y te defendés peor por 3 turnos.',
      use: ['{E} abre la mente y te muestra el fondo del abismo.'],
      fail: 'Lo que viste no se te va de la cabeza: pegás y te defendés peor.', resist: 'Te aferrás a la cordura y apartás la vista.',
    },
    merienda: {
      kind: 'active', name: 'Merienda de bambú', icon: 'food', act: 'heal', cd: 4, amount: 0.25, when: 'hurt',
      say: '{E} se sienta, mordisquea un brote de bambú y recupera {n} de vida.',
      text: 'Con poca vida se sienta a comer bambú y se cura un cuarto de la vida (cada 4 turnos).',
    },
    // ---------- v3.102.0: lo propio de cada criatura domable (salvaje y de mascota) ----------
    chupasangre: {
      kind: 'active', name: 'Chupasangre', icon: 'bleed', act: 'strike', cd: 3, drain: 0.5,
      text: 'Se te prende del cuello y chupa: se cura la mitad del daño que te hace.',
      hit: ['{E} se te prende del cuello y chupa: {d} de daño.'], miss: ['{E} aletea hacia tu cuello, pero lo apartás.'],
      own: ['{P} se le prende a {e} y le chupa la sangre: {d} de daño.'],
    },
    roer: {
      kind: 'active', name: 'Roer', icon: 'arrow-down', act: 'strike', cd: 3,
      onHit: { type: 'corrode', save: 'agilidad', turns: 3 },
      text: 'Se mete en tu armadura y la roe: si no lo resistís, −2 de armadura por 3 turnos.',
      hit: ['{E} se te mete entre las correas y roe: {d} de daño.'], miss: ['{E} busca un hueco en tu armadura, pero no lo encuentra.'],
      fail: 'Te dejó la armadura roída (−2).', resist: 'Te la sacás de encima antes de que roa.',
      own: ['{P} le roe la armadura a {e}: {d} de daño.'],
    },
    capullo: {
      kind: 'active', name: 'Capullo de seda', icon: 'lock', act: 'strike', cd: 5, mult: 0.6,
      onHit: { type: 'stun', save: 'fuerza', turns: 1 },
      text: 'Te envuelve en seda: si no lo resistís, perdés tu próximo turno.',
      hit: ['{E} te da vueltas y vueltas con su seda: {d} de daño.'], miss: ['{E} tira seda, pero te corrés.'],
      fail: 'Quedás envuelto en seda: perdés tu próximo turno.', resist: 'Rompés la seda a tirones.',
      own: ['{P} envuelve a {e} en seda: {d} de daño.'],
    },
    siete_vidas: {
      kind: 'active', name: 'Siete vidas', icon: 'heart', act: 'heal', cd: 99, amount: 0.35, when: 'hurt',
      say: '{E} da una vuelta en el aire, cae parado y recupera {n} de vida.',
      ownSay: 'da una vuelta en el aire, cae parado y recupera {n} de vida.',
      text: 'Una vez por pelea, con poca vida, cae parado: recupera un tercio de la vida.',
    },
    finta: {
      kind: 'active', name: 'Finta', icon: 'target', act: 'strike', cd: 3, atk: 3, mult: 1.2,
      text: 'Amaga para un lado y muerde por el otro: +3 de precisión y un poco más de daño.',
      hit: ['{E} amaga para un lado y te muerde del otro: {d} de daño.'], miss: ['{E} amaga, pero no le creés.'],
      own: ['{P} engaña a {e} con una finta y lo muerde: {d} de daño.'],
    },
    constriccion: {
      kind: 'active', name: 'Enroscarse', icon: 'lock', act: 'strike', cd: 4, mult: 0.8,
      onHit: { type: 'grab', save: 'fuerza', turns: 2 },
      text: 'Se te enrosca y aprieta: si no lo resistís, quedás atrapado (−2 de precisión).',
      hit: ['{E} se te enrosca y aprieta: {d} de daño.'], miss: ['{E} intenta enroscarse, pero te soltás.'],
      fail: 'Quedás apretado entre sus anillos.', resist: 'Te zafás de sus anillos.',
      own: ['{P} se enrosca en {e} y aprieta: {d} de daño.'],
    },
    vista_aguda: {
      kind: 'active', name: 'Vista aguda', icon: 'eye', act: 'strike', cd: 3, pierce: true,
      text: 'Ve el hueco de tu armadura: el golpe no la cuenta.',
      hit: ['{E} encuentra el hueco de tu armadura: {d} de daño.'], miss: ['{E} busca un hueco, pero no lo hay.'],
      own: ['{P} ve el hueco en la armadura de {e}: {d} de daño.'],
    },
    peste: {
      kind: 'active', name: 'Mordida sucia', icon: 'poison', act: 'strike', cd: 4,
      onHit: { type: 'noheal', save: 'fuerza', turns: 3 },
      text: 'Una mordida con mugre de cloaca: si no lo resistís, no te curás por 3 turnos.',
      hit: ['{E} te muerde con los dientes sucios: {d} de daño.'], miss: ['{E} tira un tarascón al aire.'],
      fail: 'La herida se infecta: no te curás por 3 turnos.', resist: 'Te limpiás la herida a tiempo.',
      own: ['{P} le da una mordida sucia a {e}: {d} de daño.'],
    },
    acorralar: {
      kind: 'active', name: 'Acorralar', icon: 'arrow-down', act: 'strike', cd: 3,
      onHit: { type: 'exposed', save: 'agilidad', turns: 2 },
      text: 'Te da vueltas hasta encerrarte: si no lo resistís, quedás expuesto (−2 de defensa).',
      hit: ['{E} te encierra contra un rincón y muerde: {d} de daño.'], miss: ['{E} te da vueltas, pero no te deja sin salida.'],
      fail: 'Quedás acorralado: −2 de defensa.', resist: 'Te abrís paso y no te dejás encerrar.',
      own: ['{P} acorrala a {e}: {d} de daño.'],
    },
    revolcon: {
      kind: 'active', name: 'Revolcón en el barro', icon: 'shield', act: 'guard', cd: 4, value: 3, turns: 2,
      text: 'Se revuelca en el barro y queda resbaloso: +3 de defensa por dos turnos.',
    },
    absorber: {
      kind: 'active', name: 'Absorber', icon: 'heart', act: 'strike', cd: 4, mult: 0.7, drain: 1,
      text: 'Se te pega y te chupa: se cura todo el daño que te hace.',
      hit: ['{E} se te pega encima y te chupa: {d} de daño.'], miss: ['{E} se estira, pero no te alcanza.'],
      own: ['{P} se le pega a {e} y lo absorbe: {d} de daño.'],
    },
    esconderse: {
      kind: 'active', name: 'Esconderse', icon: 'shield', act: 'guard', cd: 4, value: 5, turns: 1,
      text: 'Mete la cabeza en el caparazón: +5 de defensa hasta su próximo turno.',
    },
    alzar_vuelo: {
      kind: 'active', name: 'Alzar y soltar', icon: 'feather', act: 'strike', cd: 4, mult: 1.1,
      onHit: { type: 'prone', save: 'fuerza', turns: 1 },
      text: 'Te agarra con las garras, te levanta y te suelta: si no lo resistís, caés al suelo.',
      hit: ['{E} te levanta con las garras y te suelta: {d} de daño.'], miss: ['{E} baja en picada, pero no te agarra.'],
      fail: 'Caés de lleno al suelo.', resist: 'Caés de pie.',
      own: ['{P} levanta a {e} y lo suelta de golpe: {d} de daño.'],
    },
    aguijon_hondo: {
      kind: 'active', name: 'Aguijón hondo', icon: 'poison', act: 'strike', cd: 4, pierce: true,
      onHit: { type: 'poison', save: 'fuerza', turns: 3 },
      text: 'Clava el aguijón por debajo de la armadura (no la cuenta): si no lo resistís, te envenena.',
      hit: ['{E} te clava el aguijón por debajo de la armadura: {d} de daño.'], miss: ['El aguijón de {e} pega en tu armadura.'],
      fail: 'El veneno te entra hondo.', resist: 'Te arrancás el aguijón a tiempo.',
      own: ['{P} le clava el aguijón a {e}: {d} de daño.'],
    },
    tenaza: {
      kind: 'active', name: 'Tenaza', icon: 'bleed', act: 'strike', cd: 3, mult: 1.2,
      onHit: { type: 'bleed', save: 'fuerza', turns: 2 },
      text: 'Te corta con la pinza: si no lo resistís, quedás sangrando.',
      hit: ['{E} te apreta con la pinza y corta: {d} de daño.'], miss: ['La pinza de {e} se cierra en el aire.'],
      fail: 'El corte sangra.', resist: 'Te soltás antes de que corte hondo.',
      own: ['{P} le corta a {e} con la pinza: {d} de daño.'],
    },
    abrazo_oso: {
      kind: 'active', name: 'Abrazo de oso', icon: 'lock', act: 'strike', cd: 4, mult: 1.3,
      onHit: { type: 'grab', save: 'fuerza', turns: 2 },
      text: 'Te abraza y te aprieta las costillas: si no lo resistís, quedás atrapado.',
      hit: ['{E} te abraza y te aprieta las costillas: {d} de daño.'], miss: ['{E} abre los brazos, pero te agachás.'],
      fail: 'Quedás atrapado entre sus brazos.', resist: 'Te escurrís de su abrazo.',
      own: ['{P} le da un abrazo de oso a {e}: {d} de daño.'],
    },
    cola_suelta: {
      kind: 'active', name: 'Soltar la cola', icon: 'shield', act: 'guard', cd: 5, value: 4, turns: 1,
      text: 'Suelta la cola, que se queda moviendo y te distrae: +4 de defensa hasta su próximo turno (después le vuelve a crecer).',
    },
    frenesi: {
      kind: 'active', name: 'Frenesí', icon: 'bleed', act: 'strike', cd: 4, mult: 1.4,
      onHit: { type: 'bleed', save: 'fuerza', turns: 2 },
      text: 'Huele sangre y muerde a lo loco: mucho daño y, si no lo resistís, sangrás.',
      hit: ['{E} entra en frenesí y te muerde a lo loco: {d} de daño.'], miss: ['{E} muerde el agua a tu lado.'],
      fail: 'Te deja sangrando.', resist: 'Te apartás de los dientes.',
      own: ['{P} entra en frenesí contra {e}: {d} de daño.'],
    },
    puas: {
      kind: 'active', name: 'Lluvia de púas', icon: 'bleed', act: 'strike', cd: 4, mult: 1.1,
      onHit: { type: 'bleed', chance: 1, turns: 2 },
      text: 'Sacude la cola y te dispara púas: te dejan sangrando.',
      hit: ['{E} sacude la cola y te llena de púas: {d} de daño.'], miss: ['Las púas de {e} se clavan en el suelo.'],
      own: ['{P} le dispara púas a {e}: {d} de daño.'],
    },
    ceniza_ardiente: {
      kind: 'active', name: 'Ceniza ardiente', icon: 'fire', act: 'debuff', cd: 4, save: 'agilidad', status: 'blind', turns: 2,
      text: 'Sacude las alas y te tira ceniza caliente a los ojos: si no lo resistís, casi no acertás.',
      use: ['{E} sacude las alas y llueve ceniza caliente.'],
      fail: 'La ceniza te arde en los ojos.', resist: 'Te tapás los ojos a tiempo.',
    },
    bramido_triple: {
      kind: 'active', name: 'Bramido triple', icon: 'warning', act: 'debuff', cd: 5, save: 'ingenio', status: 'fear', turns: 2, area: true,
      text: 'León, cabra y serpiente gritan a la vez: a todos, el que no lo resiste se asusta (−2 de precisión y −1 de daño).',
      use: ['Las tres cabezas de {e} gritan a la vez.'],
      fail: 'Te tiemblan las piernas.', resist: 'Te tapás los oídos y seguís.',
    },
    remedo: {
      kind: 'active', name: 'Remedo', icon: 'warning', act: 'debuff', cd: 4, save: 'ingenio', status: 'silence', turns: 2,
      text: 'Te imita la voz y se burla: si no lo resistís, perdés la concentración y no podés usar magia por 2 turnos.',
      use: ['{E} repite todo lo que decís, con tu misma voz.'],
      fail: 'Te saca de quicio: no te sale ni un hechizo.', resist: 'No le das el gusto.',
    },
    escamas_brillo: {
      kind: 'active', name: 'Escamas brillantes', icon: 'sun', act: 'debuff', cd: 4, save: 'agilidad', status: 'blind', turns: 2,
      text: 'Bate las alas y suelta escamas que brillan: si no lo resistís, te encandila.',
      use: ['{E} bate las alas y el aire se llena de escamas que brillan.'],
      fail: 'Las escamas te encandilan.', resist: 'Mirás para otro lado.',
    },
    astas_estelares: {
      kind: 'active', name: 'Astas estelares', icon: 'stars', act: 'strike', cd: 4, mult: 1.2, pierce: true,
      text: 'Sus astas brillan como estrellas y atraviesan la armadura (no la cuenta).',
      hit: ['Las astas de {e} brillan y te atraviesan: {d} de daño.'], miss: ['Las astas de {e} pasan rozando.'],
      own: ['Las astas de {P} brillan y atraviesan a {e}: {d} de daño.'],
    },
    rey_selva: {
      kind: 'active', name: 'Rey de la selva', icon: 'arrow-up', act: 'rally', cd: 5, first: true, value: 1, turns: 3,
      text: 'Se para en lo alto y los suyos se agrandan: él y sus compañeros pegan con +1 de precisión y +1 de daño por 3 turnos.',
      use: ['{E} se para en lo alto y los suyos se agrandan.'], alone: ['{E} sacude la melena y se agranda.'],
    },
    garra_real: {
      kind: 'active', name: 'Garra real', icon: 'bleed', act: 'strike', cd: 4, mult: 1.3,
      onHit: { type: 'bleed', save: 'fuerza', turns: 2 },
      text: 'Mitad águila, mitad león: te abre con la garra delantera y, si no lo resistís, sangrás.',
      hit: ['{E} te abre de un zarpazo con la garra de águila: {d} de daño.'], miss: ['La garra de {e} se lleva solo aire.'],
      fail: 'El zarpazo sangra.', resist: 'Te cubrís y no corta hondo.',
      own: ['{P} le pega con la garra real a {e}: {d} de daño.'],
    },
    zorro_humo: {
      kind: 'active', name: 'Cuerpo de humo', icon: 'stars', act: 'guard', cd: 4, value: 3, turns: 2,
      text: 'Se vuelve humo de colores: +3 de defensa por dos turnos.',
    },
    cuerno_luz: {
      kind: 'active', name: 'Cuerno de luz', icon: 'sun', act: 'strike', cd: 4, mult: 1.2,
      onHit: { type: 'blind', save: 'agilidad', turns: 2 },
      text: 'Embiste con el cuerno encendido: si no lo resistís, la luz te encandila.',
      hit: ['El cuerno de {e} se enciende y te pega: {d} de daño.'], miss: ['El cuerno de {e} brilla a tu lado.'],
      fail: 'La luz te encandila.', resist: 'Cerrás los ojos a tiempo.',
      own: ['{P} embiste a {e} con el cuerno encendido: {d} de daño.'],
    },
    acecho_bruma: {
      kind: 'active', name: 'Acecho en la bruma', icon: 'eye', act: 'strike', cd: 4, atk: 2, mult: 1.3,
      text: 'Se pierde en la niebla y sale de donde no lo esperás: +2 de precisión y más daño.',
      hit: ['{E} sale de la bruma a tu espalda: {d} de daño.'], miss: ['{E} sale de la bruma, pero lo oíste venir.'],
      own: ['{P} sale de la bruma detrás de {e}: {d} de daño.'],
    },
    mordisquitos: {
      kind: 'active', name: 'Mordisquitos', icon: 'swords', act: 'multi', cd: 3, hits: 3, atk: -3,
      text: 'Tres mordiditas rápidas, una tras otra (con −3 de precisión cada una).',
      use: ['{E} te tira tres mordiditas rápidas.'], ownUse: ['{P} tira tres mordiditas rápidas.'],
    },
    garra_hoz: {
      kind: 'active', name: 'Garra de hoz', icon: 'bleed', act: 'strike', cd: 4, mult: 1.2, pierce: true,
      text: 'La garra curva del pie se clava hondo: no cuenta la armadura.',
      hit: ['{E} salta y te clava la garra de hoz: {d} de daño.'], miss: ['{E} salta, pero la garra no llega.'],
      own: ['{P} salta y le clava la garra de hoz a {e}: {d} de daño.'],
    },
    vuelo_rasante: {
      kind: 'active', name: 'Vuelo rasante', icon: 'feather', act: 'multi', cd: 4, hits: 2, atk: 0,
      text: 'Pasa rozando el suelo y vuelve: dos picotazos (sin perder precisión).',
      use: ['{E} pasa rozando el suelo, da la vuelta y vuelve.'], ownUse: ['{P} pasa rozando y vuelve.'],
    },
    tres_cuernos: {
      kind: 'active', name: 'Tres cuernos', icon: 'arrow-down', act: 'strike', cd: 5, mult: 1.5,
      onHit: { type: 'stun', save: 'fuerza', turns: 1 },
      text: 'Baja la cabeza y carga con los tres cuernos: mucho daño y, si no lo resistís, perdés tu próximo turno.',
      hit: ['{E} te carga con los tres cuernos: {d} de daño.'], miss: ['{E} carga y pasa de largo.'],
      fail: 'Quedás aturdido: perdés tu próximo turno.', resist: 'Aguantás el golpe de pie.',
      own: ['{P} carga a {e} con los tres cuernos: {d} de daño.'],
    },
  };

  // Lo que invoca cada criatura (si no está, no invoca)
  // v3.10: cada uno con su invocación: { id, count, tails } (un texto suelto = 1 de esa criatura)
  const SUMMONS = {
    // (medido con tools/jefes.js: la cantidad es para uno solo; en grupo viene uno más por cada héroe de más)
    // v3.76.0: lift = llegan a 2 niveles del que llama (antes eran mucho más flojos)
    nigromante: { id: 'esqueleto', count: 1, lift: 2 }, lich: { id: 'momia', count: 2, lift: 2 }, capitan_pirata: { id: 'grumete_pirata', count: 2, lift: 2 }, kraken: { id: 'tentaculo', count: 1, lift: 2 },
    senor_vampiro: { id: 'murcielago_vampiro', count: 2 }, cthulhu: { id: 'profundo', count: 2, lift: 2 },
    // v3.10: la de nueve colas llama a kitsunes de cinco colas (dos si estás solo, tres con un compañero...)
    kyubi: { id: 'kitsune', count: 2, tails: 5, hp: 0.7 },
  };
  function summonSpec(x, sk) {
    // v3.11: también desde los datos de la criatura (los jefes nuevos traen su "summons")
    const data = A.Data && A.Data.getById ? A.Data.getById('enemies', x.id) : null;
    const raw = SUMMONS[x.id] || (data && data.summons) || null;
    const base = typeof raw === 'string' ? { id: raw, count: 1 } : raw ? { ...raw } : { id: x.id, count: 1, weak: true };
    if (sk && sk.count) base.count = sk.count;
    // v3.46.2: las que llegan después son jóvenes; v3.46.3: y de a una (más los que sume el grupo)
    const again = sk && sk.weakLater && x._uses && (x._uses[sk.id] || 0) >= 2;
    if (again) { base.weak = true; if (sk.id !== 'llamar_crias') base.count = 1; }
    if (sk && sk.pack) { base.id = x.id; base.weak = true; base.count = 1; return base; } // v3.12: la manada, uno solo (también en grupo)
    const who = A.Data && A.Data.getById ? A.Data.getById('enemies', base.id) : null;
    if (who && who.miniBoss) { base.count = 1; base.weak = false; return base; } // v3.12: Alafeliz hay una sola (Nemora la llama también en grupo)
    // en grupo vienen más (uno más por cada héroe de más, hasta 4)
    const heroes = A.Party && A.Party.combatHeroes ? (A.Party.combatHeroes() || []).length : 1;
    if (heroes > 1) base.count = Math.min(4, (base.count || 1) + heroes - 1);
    return base;
  }
  const SUMMON_LINES = {
    reina_arana: '{E} chilla y del techo bajan {s} colgadas de sus hilos.', // v3.46.2
    ysera: '{E} canta una canción muy vieja y {s} llega volando desde el Sueño Esmeralda.', // v3.12
    cthulhu: '{E} murmura desde el fondo del mar y {s} sube a la superficie.',
    kyubi: '{E} sopla sobre unas hojas y las hojas se vuelven {s}.',
    nigromante: '{E} alza los brazos y {s} sale de la tierra.',
    lich: '{E} pronuncia una palabra prohibida y {s} se levanta para servirlo.',
    capitan_pirata: '{E} silba fuerte: ¡{s} salta a la pelea!',
    kraken: '{E} agita el agua y {s} emerge a tu lado.',
    senor_vampiro: '{E} abre la capa y {s} sale volando de entre sus pliegues.',
  };

  // Hechizos: cómo se ven según la criatura
  const BOLT = {
    fire: { element: 'fire', status: 'fire', turns: 2, use: '{E} conjura una bola de fuego y te la lanza.', fail: 'La bola de fuego te da de lleno: {d} de daño.', own: '{P} le lanza una bola de fuego a {e}: {d} de daño.' },
    ice: { element: 'ice', status: 'cold', turns: 2, use: '{E} conjura una lanza de hielo.', fail: 'La lanza de hielo se te clava: {d} de daño.', own: '{P} le clava una lanza de hielo a {e}: {d} de daño.' },
    dark: { element: 'arcane', status: null, use: '{E} lanza un rayo de sombra.', fail: 'La sombra te atraviesa: {d} de daño.', own: '{P} lanza un rayo de sombra a {e}: {d} de daño.' },
    arcane: { element: 'shock', status: 'shock', turns: 1, use: '{E} lanza una descarga de energía.', fail: 'La descarga te sacude entero: {d} de daño.', own: '{P} sacude a {e} con una descarga: {d} de daño.' },
  };
  function boltKind(inst) {
    const tags = (inst && inst.tags) || [];
    const fam = (inst && inst.family) || [];
    if (tags.includes('fire')) return BOLT.fire;
    if (tags.includes('ice')) return BOLT.ice;
    if (fam.includes('undead') || tags.includes('undead') || tags.includes('curse')) return BOLT.dark;
    return BOLT.arcane;
  }

  // ============================================================
  // Datos
  // ============================================================

  function get(id) { return LIB[id] ? { id, ...LIB[id] } : null; }

  function speciesOf(x) {
    if (!x) return null;
    return A.Data.getById('enemies', x.species || x.id);
  }

  /** Ids de habilidades de una instancia, de un dato de criatura o de una mascota. */
  function idsOf(x) {
    if (!x) return [];
    const d = speciesOf(x);
    // v3.102.0: el dato de la especie (bestiario) muestra todas: las suyas y las que antes solo aprendía de mascota
    if (d && d === x) return identIds(x, speciesSkills(d).filter((id) => LIB[id]));
    if (Array.isArray(x.skills)) return identIds(x, x.skills.filter((id) => LIB[id]));
    if (!d || !Array.isArray(d.skills)) return [];
    return identIds(x, speciesSkills(d).filter((id) => LIB[id]));
  }

  /** v3.102.0: las habilidades de una especie, salvaje o mascota: las suyas y las que antes solo aprendía de mascota (petSkills). */
  function speciesSkills(d) {
    if (!d) return [];
    const base = Array.isArray(d.skills) ? d.skills : [];
    const own = Array.isArray(d.petSkills) ? d.petSkills.filter((id) => !base.includes(id)) : [];
    // lo propio de cada criatura (js/systems/firmas-criaturas.js): salvaje y de mascota
    const sign = A.Firmas ? A.Firmas.of(d.id) : null;
    return base.concat(own, sign && !base.includes(sign) && !own.includes(sign) ? [sign] : []);
  }
  // v3.95.0: truco propio de cada jefe y rasgo de familia (js/systems/identidad.js)
  function identIds(x, list) { return A.Ident ? A.Ident.ids(x, list).filter((id) => LIB[id]) : list; }

  function has(x, id) { return idsOf(x).includes(id); }

  /** Para mostrar: [{ id, name, icon, text, kind }] (pasivas primero). */
  function listFor(x) {
    const out = idsOf(x).map(get).filter(Boolean);
    out.sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'passive' ? -1 : 1));
    return out;
  }

  function info(id) { return get(id); }

  function all() { return Object.keys(LIB).map(get); }

  // ============================================================
  // Pasivas (las consulta combat.js)
  // ============================================================

  function isPet(x) { return !!(x && x.species && !x.instanceId); }

  function hurt(x) {
    const hp = isPet(x) ? x.health : x.hp;
    const max = isPet(x) ? x.maxHealth : x.maxHp;
    return max > 0 && hp <= max / 2;
  }

  // ---------- v3.8: Colas de zorro (kitsune) ----------
  const TAILS_MAX = 9;
  function tailsStart(x) {
    const d = speciesOf(x);
    return Math.max(1, Math.min(TAILS_MAX, (d && d.tailsStart) || 1));
  }
  /** Cuántas colas tiene ahora (0 si no es un zorro de colas). */
  function tailsOf(x) {
    if (!x || !has(x, 'colas_zorro')) return 0;
    return Math.min(TAILS_MAX, x.tails || tailsStart(x));
  }
  /**
   * Al empezar su turno le crece una cola. Devuelve null o
   * { tails, awake, heal } (awake: acaba de llegar a nueve; heal: lo que se cura).
   */
  function growTails(x) {
    if (!x || !has(x, 'colas_zorro')) return null;
    const cur = tailsOf(x);
    if (cur >= TAILS_MAX) { x.tails = cur; return null; }
    x.tails = cur + 1;
    const out = { tails: x.tails, awake: false, heal: 0 };
    if (x.tails >= TAILS_MAX) {
      out.awake = true;
      const pet = isPet(x);
      const max = (pet ? x.maxHealth : x.maxHp) || 0;
      const hp = pet ? x.health : x.hp;
      const n = Math.min(Math.max(0, max - hp), Math.max(1, Math.round(max * 0.2)));
      if (n > 0 && hp > 0) { if (pet) x.health += n; else x.hp += n; out.heal = n; }
    }
    return out;
  }

  /** Bonos de las pasivas a precisión/defensa/armadura (Manada, Líder, Vuela). */
  function statMods(inst, c) {
    const out = { attack: 0, defense: 0, armor: 0 };
    if (!inst) return out;
    const ids = idsOf(inst);
    if (ids.includes('vuelo')) out.defense += 1;
    // v3.8: cada tres colas, +1 de precisión (+2 con siete); con nueve, +2 de defensa
    const tails = tailsOf(inst);
    if (tails) {
      out.attack += Math.floor((tails - 1) / 3);
      if (tails >= TAILS_MAX) out.defense += 2;
    }
    // v3.8: Emboscada: +2 de precisión hasta que acierta su primer golpe
    if (ids.includes('emboscada') && inst.instanceId && inst.hp >= inst.maxHp) out.attack += 2; // v3.46.5: mientras no la lastimen
    if (c && Array.isArray(c.enemies) && inst.instanceId) {
      const others = c.enemies.filter((e) => e !== inst && e.hp > 0);
      if (ids.includes('manada')) out.attack += Math.min(2, others.filter((e) => e.id === inst.id).length);
      if (others.some((e) => idsOf(e).includes('lider'))) out.attack += 1;
    }
    if (A.Ident) A.Ident.statMods(inst, c, out); // v3.95.0
    return out;
  }

  /** Multiplicador de daño (Furia con media vida). */
  function damageMult(x) {
    return has(x, 'furia') && hurt(x) ? 1.25 : 1;
  }

  /**
   * v3.8: otros multiplicadores de daño (las colas del kitsune y la Emboscada).
   * La Emboscada se gasta acá: devuelve { mult, ambush }.
   */
  function bonusDamage(x) {
    let mult = 1;
    const t = tailsOf(x);
    if (t > 1) mult *= 1 + 0.03 * (t - 1);
    let ambush = false;
    if (x && x.instanceId && has(x, 'emboscada') && x.hp >= x.maxHp) {
      ambush = !x._ambushSaid; // la crónica lo cuenta la primera vez
      x._ambushSaid = true;
      mult *= 1.25;
    }
    return { mult, ambush };
  }

  /** ¿Es inmune a este estado por una pasiva? */
  function immune(x, type) {
    for (const id of idsOf(x)) {
      const s = LIB[id];
      if (s && s.immune && s.immune.includes(type)) return { skill: id, name: s.name };
    }
    return null;
  }

  /**
   * Vida que recupera al empezar su turno (Regeneración; el fuego la frena).
   * 3% de la vida por turno (los jefes, 1,5%), y como mucho un cuarto de su vida por pelea.
   * Devuelve -1 si el fuego la frena, 0 si no se regenera.
   */
  function regenOf(x) {
    // v3.12: Regeneración divina: 6% por turno (3% si es jefe), el fuego no la frena,
    //        hasta la mitad de su vida por pelea (un tercio si es jefe)
    if (has(x, 'regeneracion_divina')) {
      const boss = x.category === 'boss';
      const max = (isPet(x) ? x.maxHealth : x.maxHp) || 0;
      const left = Math.round(max * (boss ? 0.3 : 0.5)) - (x._regenUsed || 0);
      if (left <= 0) return 0;
      return Math.min(left, Math.max(1, Math.round(max * (boss ? 0.03 : 0.06))));
    }
    if (A.Ident) { const ir = A.Ident.regen(x); if (ir) return 0; } // v3.95.0: las raíces del Ent las cuenta identidad.js
    if (!has(x, 'regeneracion')) return 0;
    if ((x.effects || []).some((e) => e.type === 'fire')) return -1; // frenada
    const max = (isPet(x) ? x.maxHealth : x.maxHp) || 0;
    const left = Math.round(max * 0.25) - (x._regenUsed || 0);
    if (left <= 0) return 0;
    return Math.min(left, Math.max(1, Math.round(max * (x.category === 'boss' ? 0.015 : 0.03))));
  }

  function lifesteal(x) {
    const base = has(x, 'pacto_sangre') ? 0.33 : has(x, 'sed_sangre') ? 0.25 : 0;
    return A.Ident ? A.Ident.lifesteal(x, base) : base; // v3.95.0: Festín, Contrato, Sed de sangre contra el que sangra
  }

  function poisonBoost(x) { return has(x, 'venenoso'); }

  /**
   * Antes de recibir un golpe de arma que acierta: Escurridizo (el primero) o Etéreo (25%).
   * Devuelve { skill, say } si lo esquiva, o null.
   */
  // v3.60.0: spell = también con hechizos (las defensas frenan igual golpes y hechizos)
  function dodgeHit(target, r, byPet, spell) {
    if (!target || !r || !r.hit) return null;
    const n = noun(target);
    // v3.2: si el golpe es de tu mascota, no es "tu golpe"
    const blow = spell ? `tu ${String(spell.name || 'hechizo').toLowerCase()}` : byPet ? `el golpe de ${noun(byPet)}` : 'tu golpe';
    // v3.95.0: el truco de algunos jefes (Torre de espejos, Eclipse)
    { const pd = A.Ident ? A.Ident.dodge(target, r, blow) : null; if (pd) return pd; }
    // v3.8: Ilusiones: los dos primeros golpes que pegaban le dan a una ilusión
    if (has(target, 'ilusion') && !r.crit && Math.random() < PASSIVE_CHANCE.ilusion) { // v3.46.5: siempre puede pasar
      if (A.Ident) A.Ident.onIllusion(target); // v3.95.0: su próximo golpe, +2
      return { skill: 'ilusion', say: pick([`${cap(blow)} atraviesa a ${n}… y ${n} se deshace en humo: era una ilusión.`, `${cap(blow)} le da a una copia de ${n} que se desvanece en el aire.`]) };
    }
    if (has(target, 'escurridizo') && !r.crit && Math.random() < PASSIVE_CHANCE.escurridizo) {
      return { skill: 'escurridizo', say: pick([`${cap(n)} se escurre en el último instante: el golpe no llega.`, `${cap(n)} se retuerce y ${blow} pasa de largo.`]) };
    }
    if (has(target, 'etereo') && Math.random() < 0.25) {
      return { skill: 'etereo', say: pick([`${cap(blow)} atraviesa a ${n} como si fuera humo.`, byPet ? `${cap(noun(byPet))} pasa a través de ${n} sin tocarlo.` : spell ? `${cap(blow)} pasa a través de ${n} sin tocarlo.` : `El arma pasa a través de ${n} sin tocarlo.`]) };
    }
    return null;
  }

  /** v3.9: la mascota también esquiva con sus pasivas cuando la atacan (Ilusiones, Escurridizo, Etéreo). */
  function petDodge(pet, r, enemy) {
    if (!pet || !r || !r.hit) return null;
    const P = cap(noun(pet));
    const e = noun(enemy);
    if (has(pet, 'ilusion') && !r.crit && Math.random() < PASSIVE_CHANCE.ilusion) {
      return { skill: 'ilusion', say: `${cap(e)} le pega a ${noun(pet)}… y se deshace en humo: era una ilusión.` };
    }
    if (has(pet, 'escurridizo') && !r.crit && Math.random() < PASSIVE_CHANCE.escurridizo) {
      return { skill: 'escurridizo', say: `${P} se escurre en el último instante: el golpe de ${e} no llega.` };
    }
    if (has(pet, 'etereo') && Math.random() < 0.25) return { skill: 'etereo', say: `El golpe de ${e} atraviesa a ${noun(pet)} como si fuera humo.` };
    return null;
  }

  /** v3.9: si la mascota tiene espinas o el cuerpo en llamas/helado, el que le pega de cerca lo sufre. */
  function petReactions(c, pet, enemy, k) {
    if (!pet || !enemy || !k) return;
    const re = reactions(pet);
    const n = noun(enemy);
    const tier = (speciesOf(pet) || {}).tier || 1;
    if (re.thorns > 0 && enemy.hp > 0) {
      k.hurtEnemy(enemy, re.thorns, { actor: 'pet', say: `${cap(n)} se clava las espinas de ${noun(pet)}: ${re.thorns} de daño.` });
    }
    if (re.burn && enemy.hp > 0 && Math.random() < re.burn * 1.5) petStatusOn(enemy, 'fire', 1, tier, k, 'cuerpo_fuego');
    if (re.chill && enemy.hp > 0 && Math.random() < re.chill * 1.5) petStatusOn(enemy, 'cold', 1, tier, k, 'cuerpo_hielo');
  }

  /** El primer golpe de arma le hace la mitad (Caparazón / Gelatinoso). Devuelve { dmg, skill }. */
  const PLATES = 4; // v3.11.3: lo que frenan las placas de Brasanegra
  /** v3.12: cuánto aguanta el escudo de fe / campo de fuerza / escudo de monedas (por nivel y categoría). */
  function shieldOf(x) {
    const k = ({ weak: 0.5, normal: 0.75, strong: 1, boss: 1.5 })[x.category] || 0.75;
    return Math.round(A.Balance.Tope.lvOld(x.tier || 1) * k * (A.Ident ? A.Ident.shieldMult(x) : 1)); // v3.95.0: Gloria (Dios) lo duplica
  }

  /**
   * v3.12: el escudo de algunas criaturas (de fe, de fuerza, de monedas) frena el daño de golpes y
   * hechizos hasta romperse. Devuelve { dmg, skill } (skill: el escudo, o "<escudo>_roto" si se rompió).
   */
  const SHIELDS = ['escudo_fe', 'campo_fuerza', 'escudo_oro', 'escudo_tormenta'];
  function shieldAbsorb(target, dmg) {
    const id = target ? SHIELDS.find((s) => has(target, s)) : null;
    if (!id) return { dmg, skill: null };
    if (target._shield == null) target._shield = shieldOf(target);
    if (!(target._shield > 0)) return { dmg, skill: null };
    const absorbed = Math.min(target._shield, Math.max(0, dmg - 1));
    if (absorbed <= 0) return { dmg, skill: null };
    target._shield -= absorbed;
    if (target._shield <= 0) target._shieldBroke = id; // v3.95.0: cada escudo se rompe distinto (identidad.js onHurt)
    return { dmg: dmg - absorbed, skill: target._shield > 0 ? id : `${id}_roto` };
  }

  function softenHit(target, dmg, opts = {}) {
    if (!target) return { dmg, skill: null };
    let skill = null;
    {
      // v3.46.5: Caparazón y Gelatinoso frenan cada golpe de arma (antes, solo el primero)
      const id = ['caparazon', 'gelatinoso'].find((s) => has(target, s));
      if (id && !opts.crit) {
        const nd = Math.max(1, Math.round(dmg * 0.75));
        if (nd < dmg) skill = id;
        dmg = nd;
      }
    }
    // v3.307.0: Hecha de ratas (la Rata Reina): lo que no es de área le saca un tercio menos
    if (has(target, 'cuerpo_ratas') && !opts.area) {
      const nd = Math.max(1, Math.round(dmg * 2 / 3));
      if (nd < dmg && !skill) skill = 'cuerpo_ratas';
      dmg = nd;
    }
    // v3.8: Piel gruesa: cada golpe de arma hace 1 menos (2 desde el nivel 8)
    if (has(target, 'piel_gruesa')) {
      const cut = (target.tier || 1) >= 8 ? 2 : 1;
      const nd = Math.max(1, dmg - cut);
      if (nd < dmg && !skill && !target._hideSaid) { target._hideSaid = true; skill = 'piel_gruesa'; }
      dmg = nd;
    }
    // v3.12: Escudo de fe / Campo de fuerza / Escudo de monedas: frena el daño hasta romperse
    const sh = shieldAbsorb(target, dmg);
    if (sh.skill) { dmg = sh.dmg; if (!skill) skill = sh.skill; }
    // v3.11.3: Placas de adamantita (Brasanegra): -4 a cada golpe de arma mientras tenga más de la mitad de la vida
    if (has(target, 'placas_adamantita') && (target.hp || 0) > (target.maxHp || 0) / 2) {
      const nd = Math.max(1, dmg - PLATES);
      if (nd < dmg && !skill && !target._platesSaid) { target._platesSaid = true; skill = 'placas_adamantita'; }
      dmg = nd;
    }
    if (A.Ident) dmg = A.Ident.soften(target, dmg); // v3.95.0: ¡Escudos vivos! (Rey Goblin)
    return { dmg, skill };
  }

  /** Lo que le pasa al que lo golpea con un arma: { burn, chill, thorns }. */
  function reactions(target) {
    const out = { burn: 0, chill: 0, thorns: 0, dread: 0 };
    if (!target) return out;
    if (has(target, 'abismal')) out.dread = 0.15; // v3.8
    const t = target.tier || 1;
    if (has(target, 'cuerpo_fuego')) out.burn = 0.2;
    // v3.95.0: Despierta (Cthulhu) y Núcleo al rojo (Gólem Primordial)
    if (target._phased && A.Ident && A.Ident.PHASE[target.id] && A.Ident.PHASE[target.id].mods) {
      const pm = A.Ident.PHASE[target.id].mods;
      if (pm.dread) out.dread = Math.max(out.dread, pm.dread);
      if (pm.burnTouch) out.burn = Math.max(out.burn, pm.burnTouch);
    }
    if (has(target, 'cuerpo_hielo')) out.chill = 0.2;
    if (has(target, 'espinas')) out.thorns = Math.max(1, Math.floor(A.Balance.Tope.lvOld(t) / 4)); // v3.232.0
    return out;
  }

  /**
   * Renacer: una vez por pelea vuelve con un cuarto de la vida.
   * v3.8: Aguante: una vez por pelea queda en pie con 1 de vida.
   * Devuelve el id de la pasiva que lo salvó, o false.
   */
  function tryRevive(inst) {
    if (!inst || inst.hp > 0) return false;
    { const ir = A.Ident ? A.Ident.revive(inst) : false; if (ir) return ir; } // v3.95.0: Filacteria, No descansa, Golpes en el pecho
    if (has(inst, 'aguante') && Math.random() < PASSIVE_CHANCE.aguante) {
      inst.hp = 1;
      return 'aguante';
    }
    if (!has(inst, 'renacer')) return false;
    // v3.46.5: renace cada vez que cae, salvo helada; cada vez con la mitad que la anterior
    if ((inst.effects || []).some((e) => e.type === 'cold')) return false;
    const frac = 0.25 / Math.pow(2, inst._rebirths || 0);
    if (frac < 0.1) return false; // renace hasta dos veces (un cuarto y un octavo)
    inst._rebirths = (inst._rebirths || 0) + 1;
    inst.hp = Math.max(1, Math.round(inst.maxHp * frac));
    inst.effects = [];
    return 'renacer';
  }

  // ============================================================
  // Tiradas para resistir
  // ============================================================

  function saveDC(enemy, dcMod) {
    const t = A.Balance.Tope.lvOld((enemy && enemy.tier) || 1); // v3.232.0: escala vieja
    let dc = 10 + Math.floor(t / 2);
    if (enemy && enemy.category === 'boss') dc += 2;
    if (enemy && enemy.elite) dc += 1;
    return dc + (dcMod || 0);
  }

  /** Valor de un estado según el tier (veneno 1..4 por turno, maldición 1..3). */
  function valueFor(type, tier, plus) {
    const t = A.Balance && A.Balance.Tope ? A.Balance.Tope.lvOld(tier || 1) : (tier || 1); // v3.232.0: tope 40, cuenta en la escala vieja
    if (type === 'bleed' || type === 'poison' || type === 'fire') return 1 + Math.floor((t - 1) / 4) + (plus || 0);
    if (type === 'curse') return 1 + Math.floor(t / 5);
    if (type === 'exposed') return 2 + Math.floor(t / 10); // v3.46.1: −2 de defensa (−3 desde el nivel 10)
    return 1;
  }

  // ============================================================
  // Frases
  // ============================================================

  function noun(x) {
    if (!x) return 'la criatura';
    if (isPet(x)) return A.Narrator && A.Narrator.petNoun ? A.Narrator.petNoun(x) : x.name;
    return A.Narrator && A.Narrator.enemyNoun ? A.Narrator.enemyNoun(x) : (x.displayName || x.name);
  }

  /** Completa {E}/{e} (criatura), {P}/{p} (tu mascota), {d}, {n}, {s}. */
  function fill(tpl, who, v = {}) {
    if (!tpl) return '';
    const p = A.State && A.State.player;
    const e = v.e || noun(who);
    const pn = p && p.pet ? noun(p.pet) : 'tu mascota';
    const fem = who && !isPet(who) && A.Narrator && A.Narrator.isFem ? A.Narrator.isFem(who.id) : false;
    const vals = { e, E: cap(e), p: v.p || pn, P: cap(v.p || pn), d: v.d, n: v.n, s: v.s, c: v.c, lo: fem ? 'la' : 'lo' };
    const out = String(pick(tpl)).replace(/\{(\w+)\}/g, (_, k) => (vals[k] != null ? vals[k] : ''));
    return A.Narrator && A.Narrator.contract ? A.Narrator.contract(out) : out;
  }

  function healLine(inst) {
    const fam = inst.family || [];
    const tags = inst.tags || [];
    if (fam.includes('plant')) return 'La savia cierra las heridas de {e}: recupera {n} de vida.';
    if (fam.includes('fey') || tags.includes('arcane') && fam.includes('beast')) return 'Una luz suave envuelve a {e}: recupera {n} de vida.';
    if (tags.includes('magic') || fam.includes('arcane')) return '{E} murmura un conjuro y sus heridas se cierran: recupera {n} de vida.';
    if (fam.includes('humanoid')) return '{E} toma un trago de una poción: recupera {n} de vida.';
    return '{E} se lame las heridas y recupera {n} de vida.';
  }

  function guardLine(inst) {
    const fam = inst.family || [];
    const tags = inst.tags || [];
    if (tags.includes('magic') || fam.includes('arcane') || fam.includes('elemental')) return '{E} se rodea de un escudo de energía.';
    if (tags.includes('armor')) return '{E} se esconde en su caparazón.';
    return '{E} levanta el escudo y se cubre.';
  }

  // ============================================================
  // IA de las criaturas
  // ============================================================

  function activesOf(x) { return idsOf(x).map(get).filter((s) => s && s.kind === 'active'); }

  function ready(x, sk) {
    if (sk.once && x._used && x._used[sk.id]) return false;
    if (sk.max && x._uses && (x._uses[sk.id] || 0) >= sk.max) return false;
    return !(x._cds && x._cds[sk.id] > 0);
  }

  function markUsed(x, sk) {
    x._used = x._used || {};
    x._uses = x._uses || {};
    x._cds = x._cds || {};
    x._used[sk.id] = true;
    x._uses[sk.id] = (x._uses[sk.id] || 0) + 1;
    if (sk.cd) x._cds[sk.id] = sk.cd;
  }

  // v3.46.5: las pasivas se activan siempre que se cumple su condición (sin recargas por turnos)
  const PASSIVE_CHANCE = { escurridizo: 0.2, ilusion: 0.2, aguante: 0.33 };
  /** Los escudos (de fe, de fuerza, de monedas, de rayos) se vuelven a formar de a poco: un quinto por turno. */
  function rechargePassives(x, k) {
    if (!x || x._shield == null) return;
    const id = SHIELDS.find((s) => has(x, s));
    if (!id) return;
    const max = shieldOf(x);
    if (x._shield >= max) return;
    const was = x._shield;
    x._shield = Math.min(max, x._shield + Math.max(1, Math.ceil(max / 5)));
    if (was <= 0 && k && x.hp > 0) {
      k.log('enemy', {
        text: `${x.displayName}: ${(get(id) || {}).name || id} se vuelve a formar.`,
        fx: { kind: 'note', actor: k.fxKey(x), skill: id },
        say: { text: fill('El escudo de {e} se vuelve a formar de a poco.', x), tone: 'neutral' },
      });
    }
  }

  function tickCds(x) {
    if (!x._cds) return;
    for (const id of Object.keys(x._cds)) if (x._cds[id] > 0) x._cds[id] -= 1;
  }

  const LASTING = ['stun', 'grab', 'fear', 'blind', 'prone', 'curse', 'corrode', 'weak', 'shred', 'silence', 'noheal'];
  function playerHas(type) {
    const p = A.State.player;
    // v3.44.5: los efectos se acumulan (sin tope desde v3.45.2)
    return !!(p && A.Balance.stackFull(p, type));
  }

  /** ¿Tiene sentido usarla ahora? Devuelve un peso (0 = no). */
  function weightOf(sk, x, k) {
    const p = A.State.player;
    const statusOf = sk.act === 'debuff' ? sk.status : sk.onHit && sk.onHit.save ? sk.onHit.type : null;
    if (sk.act === 'debuff') {
      if (sk.magicOnly && !(p && p.hasMagic)) return 0;
      if (sk.status === 'manaburn') return p && p.hasMagic && (p.mana || 0) > 0 ? 1.3 : 0.7;
      if (sk.status === 'dispel') return p && (p.effects || []).some((e) => DISPELLABLE.includes(e.type)) ? 1.8 : 0.7;
      if (playerHas(sk.status) || k.immune(p, sk.status)) return 0;
      // v3.46.4: si ya lo tenés, mejor pegarte que gastar el turno en sumarte otra carga
      if (p && (p.effects || []).some((e) => e.type === sk.status)) return 0.5;
    }
    // v3.46.4: después de un hechizo sin daño, le toca pegar (si no, se pasaría la pelea maldiciendo)
    if (sk.act === 'debuff' && x._prevAct === 'debuff') return 0.5;
    // v3.108.0: si tenés mejoras, la que te las saca va primero; la que te chupa maná, si te queda
    if (sk.dispel && p && (p.effects || []).some((e) => DISPELLABLE.includes(e.type))) return 1.8;
    if (sk.manaBurn && p && p.hasMagic && (p.mana || 0) > 0) return 1.3;
    if (sk.when === 'hurt' && !hurt(x)) return 0;
    switch (sk.act) {
      case 'heal': return 2;
      case 'guard': return A.Balance.stackFull(x, 'guard') ? 0 : (x.effects || []).some((e) => e.type === 'guard') ? 0.6 : 1; // v3.44.5: se acumula
      case 'rally': {
        // con un aullido por grupo alcanza
        const group = k.alive();
        if (group.length < 2) return 0; // solo, no tiene a quién darle ánimo
        if (A.Balance.stackFull(x, 'rally')) return 0; // v3.44.5: se acumula
        if (group.some((e) => e !== x && (e._used || {})[sk.id])) return 0;
        return 1.5;
      }
      case 'vigor': {
        // v3.21.7: no la gasta con la vida llena (la de grupo, si alguno de los suyos ya está herido)
        const who = sk.group ? k.alive() : [x];
        if (who.some((e) => A.Balance.stackFull(e, 'vigor'))) return 0; // v3.44.5: se acumula
        if (!who.some((e) => e.hp < e.maxHp * 0.85)) return 0;
        return sk.group && who.length > 1 ? 1.8 : 1.4;
      }
      case 'summon': {
        // v3.10: invocaciones de varios (y las de manada, de su propia especie)
        const spec = summonSpec(x, sk);
        if (!spec.id || !A.Data.getById('enemies', spec.id)) return 0;
        if (!SUMMONS[x.id] && !(A.Data.getById('enemies', x.id) || {}).summons && !sk.pack && !sk.count) return 0; // "Invocar" a secas, solo los que tienen a quién llamar
        if (x.summoned) return 0; // una invocada no invoca
        // v3.46.3: Alafeliz (y las únicas) llegan una sola vez aunque invocar tenga enfriamiento
        { const who = A.Data.getById('enemies', spec.id); if (who && who.miniBoss && x._used && x._used[sk.id]) return 0; }
        // v3.12: la manada aúlla una sola vez por pelea (si ya aulló otro lobo, este no)
        // v3.46.4: la manada puede volver a aullar (con enfriamiento), pero de a uno por ronda
        if (sk.pack) { const c = A.State.combat; if (c && (c._packCalled || {})[x.id] === c.round) return 0; }
        // v3.46.3: para volver a llamar, tiene que haberse quedado sola (la Reina Araña, con una cría o menos)
        if (x._used && x._used[sk.id]) return k.alive().length <= (sk.id === 'llamar_crias' ? 2 : 1) ? 1.2 : 0;
        return k.alive().length < 3 ? 1.5 : 0;
      }
      case 'sweep': return p && p.pet && p.pet.health > 0 ? 1.5 : 1;
      // v3.12: curar a los suyos solo si alguno está bastante herido
      case 'healAlly': return k.alive().some((e) => e.hp > 0 && e.hp <= e.maxHp * 0.6) ? 2.5 : 0;
      default: break;
    }
    if (sk.steal) {
      if (x.stolen) return 0;
      return A.Currency && A.Currency.toCopper && A.Currency.toCopper() > 0 ? 1.2 : 0;
    }
    // Un estado que ya tenés vale menos
    if (statusOf && LASTING.includes(statusOf) && playerHas(statusOf)) return 0.3;
    return 1;
  }

  function weighted(list) {
    const total = list.reduce((s, it) => s + it.w, 0);
    let r = Math.random() * total;
    for (const it of list) { r -= it.w; if (r <= 0) return it.sk; }
    return list[list.length - 1].sk;
  }

  /**
   * Turno de una criatura: a veces usa una activa. Devuelve true si actuó
   * (si no, combat.js hace el ataque normal).
   */
  /** v3.254.0: la habilidad de cabezas que tiene (siete la Hidra, tres la Hidra joven), o null. */
  function headSkill(x) {
    if (has(x, 'siete_cabezas')) return get('siete_cabezas');
    if (has(x, 'tres_cabezas')) return get('tres_cabezas');
    return null;
  }
  /** Cuántas cabezas tiene (0 si no es de cabezas). No cambia en la pelea: lo que crece es la fuerza de cada mordida. */
  function headsOf(x) { const sk = x && headSkill(x); return sk ? sk.hits : 0; }
  /** v3.270.0: los dados de cada mordida (el daño de la criatura). Con "Cabezas que rebrotan" (x._headUp) cada paso suma +2 al dado. */
  function headDice(x) {
    const base = String((x && x.damage) || '1d3').replace(/\s+/g, '');
    const up = 2 * (x && x._headUp || 0);
    if (!up) return base;
    const m = /^(\d+d\d+)([+-]\d+)?$/.exec(base);
    if (!m) return base;
    const n = (parseInt(m[2] || '0', 10) || 0) + up;
    return n ? `${m[1]}${n > 0 ? '+' : ''}${n}` : m[1];
  }
  /** Compatibilidad (editor): cuánto pega cada mordida comparado con el daño de la ficha. Desde v3.270.0, entero. */
  function headMult(x) { return headSkill(x) ? 1 : 0; }

  /** v3.11: las cabezas de la Hidra (su ataque de cada turno). En grupo, cada cabeza elige a un héroe. */
  function headsAttack(x, k) {
    const sk = headSkill(x);
    const nh = sk.hits;
    k.log('enemy', { text: `${x.displayName} ataca con sus ${nh} cabezas.`, fx: { kind: 'note', actor: k.fxKey(x), skill: sk.id }, say: { text: fill(sk.use, x), tone: 'bad' } });
    const dice = headDice(x);
    for (let i = 0; i < nh; i++) {
      if (x.hp <= 0) break;
      const up = (k.heroes() || []).filter((h) => h.hp > 0);
      if (!up.length) break;
      const h = up[Math.floor(Math.random() * up.length)];
      A.State.withHero(h, () => k.strike(x, { bite: dice, skill: sk.id, multi: true, halfArmor: !!sk.halfArmor }));
    }
    return true;
  }

  function enemyTurn(c, x) {
    const k = kit();
    if (!k || !x || x.hp <= 0) return false;
    x._turns = (x._turns || 0) + 1;
    tickCds(x);
    rechargePassives(x, k); // v3.46.4
    x._prevAct = x._lastAct; x._lastAct = 'attack'; // v3.46.4: para no encadenar hechizos sin daño
    // v3.243.0: lo que anunció (se ve arriba de su tarjeta) es lo que hace, si todavía puede
    const it = x._intent || null;
    x._intent = null;
    // v3.95.0: lo que tenía cargado (Toma aire, Roca del cielo) o lo que le toca por su truco de jefe
    if (A.Ident && A.Ident.turnStart(c, x, k)) return true;
    const heads = !!headSkill(x);
    let ch = null;
    if (it && it.kind === 'attack') ch = { attack: true };
    else if (it && it.id) {
      const o = optionsOf(c, x, k, false).find((q) => q.sk.id === it.id);
      if (o) { ch = { sk: o.sk, planned: !!it.planned }; if (it.healWho !== undefined) x._healWho = it.healWho; }
    }
    if (!ch) ch = choose(c, x, k, false);
    if (ch.attack) return heads ? headsAttack(x, k) : false;
    const sk = ch.sk;
    markUsed(x, sk);
    if (!ch.planned) x._lastAct = sk.act;
    const fn = ACTS[sk.act];
    if (!fn) return false;
    if (A.Ident && A.Ident.beforeSkill(sk, x, k) === 'windup') return heads ? headsAttack(x, k) : false; // v3.95.0: toma aire
    withSign(sk.id, () => fn(sk, x, k));
    if (A.Ident) A.Ident.afterSkill(sk, x, k);
    return true;
  }

  /** v3.243.0: lo que tiene listo y le sirve ahora (dry: para anunciar su próximo turno, con las esperas que bajan uno). */
  function optionsOf(c, x, k, dry) {
    let actives = activesOf(x);
    // v3.46.1: si tu defensa es muy alta y no tiene con qué bajarla, intenta romperte la guardia
    if (A.Tactics && A.Tactics.wantsBreaker && A.Tactics.wantsBreaker(c, x, actives)) actives = actives.concat([get('romper_guardia')]);
    const ok = dry ? (sk) => readySoon(x, sk) : (sk) => ready(x, sk);
    let opts = actives.filter((sk) => sk && ok(sk)).map((sk) => ({ sk, w: weightOf(sk, x, k) })).filter((o) => o.w > 0);
    // v3.15: las que piensan usan cada cosa en su momento (js/systems/tactics.js)
    if (A.Tactics) opts = A.Tactics.adjust(x, opts, k);
    return opts;
  }
  function readySoon(x, sk) {
    if (sk.once && x._used && x._used[sk.id]) return false;
    if (sk.max && x._uses && (x._uses[sk.id] || 0) >= sk.max) return false;
    return !(x._cds && x._cds[sk.id] > 1);
  }

  /** Elige qué hace: { attack } o { sk, planned }. */
  function choose(c, x, k, dry) {
    const opts = optionsOf(c, x, k, dry);
    if (!opts.length) return { attack: true };
    // v3.46.1: lo que no tiene que dejar pasar (curarse a tiempo, llamar a sus crías, bajarte la defensa) va primero, sin dado
    const planned = A.Tactics && A.Tactics.plan ? A.Tactics.plan(c, x, opts, k) : null;
    if (planned && ACTS[planned.act]) return { sk: planned, planned: true };
    // v3.46.4: sin dado: si tiene algo listo que sirva ahora, usa lo que más conviene (el peso más alto).
    // El ataque normal queda para cuando todo está enfriándose.
    const urgent = opts.filter((o) => o.urgent);
    const big = x.elite || x.category === 'strong' || x.category === 'boss';
    const turnN = (x._turns || 0) + (dry ? 1 : 0);
    const openers = turnN === 1 ? opts.filter((o) => o.sk.first && (big || o.sk.act === 'rally')) : [];
    const pool = openers.length ? openers : urgent.length ? urgent : opts;
    const top = Math.max(...pool.map((o) => o.w));
    if (top < 0.8) return { attack: true }; // nada que valga más que un golpe normal
    const best = pool.filter((o) => o.w >= top * 0.9);
    return { sk: best[Math.floor(Math.random() * best.length)].sk };
  }

  // v3.243.0: qué va a hacer en su próximo turno (para mostrarlo y para que lo cumpla)
  const INTENT_KIND = {
    strike: 'golpe', multi: 'varios golpes', sweep: 'golpe', breath: 'a todos', quake: 'a todos', bolt: 'hechizo', solar: 'a todos',
    debuff: 'te debilita', heal: 'se cura', healAlly: 'cura a otro', guard: 'se cubre', rally: 'se potencia', vigor: 'se potencia', summon: 'llama ayuda',
  };
  const INTENT_HURTS = { strike: 1, multi: 1, sweep: 1, breath: 2, quake: 2, bolt: 1, solar: 2 }; // 1: a uno · 2: a todos
  function forecast(c, x) {
    const k = kit();
    if (!k || !x || x.hp <= 0) return null;
    const heads = !!headSkill(x);
    const id = A.Ident && A.Ident.forecast ? A.Ident.forecast(c, x) : null;
    if (id) return describeIntent(x, get(id.id) || { id: id.id, name: id.name, act: id.act }, { big: true, fixed: true });
    const keep = x._healWho;
    const prev = x._prevAct;
    x._prevAct = x._lastAct; // en su próximo turno, lo último que hizo es esto
    let ch; let healWho;
    try { ch = choose(c, x, k, true); } finally { healWho = x._healWho; x._healWho = keep; x._prevAct = prev; }
    if (ch.attack) return describeIntent(x, null, { heads });
    const out = describeIntent(x, ch.sk, {});
    out.planned = !!ch.planned;
    if (ch.sk.act === 'healAlly') out.healWho = healWho;
    return out;
  }
  function describeIntent(x, sk, o) {
    if (!sk) {
      const nh = o.heads ? headsOf(x) : 0;
      return { kind: 'attack', name: nh ? `Ataca con ${nh} cabezas` : 'Ataque', what: nh ? `${nh} × ${headDice(x)}` : String(x.damage || '1d3').replace(/\s+/g, ''), hurts: 1, melee: true };
    }
    const breath = sk.act === 'breath' && has(x, 'toma_aire') && !x._windup;
    return {
      kind: 'skill', id: sk.id, name: sk.name || 'Habilidad', act: sk.act,
      what: breath ? 'toma aire' : (INTENT_KIND[sk.act] || 'habilidad'),
      hurts: breath ? 0 : (INTENT_HURTS[sk.act] || 0), melee: ['strike', 'multi', 'sweep'].includes(sk.act) && !sk.ranged,
      resist: sk.act === 'debuff' && !sk.dispel && sk.status !== 'dispel' && sk.status !== 'manaburn', // v3.245.0: el anillo también sirve para resistirla
      big: !!o.big,
    };
  }

  // ============================================================
  // Acciones de las criaturas
  // ============================================================

  /** Arma las frases de un golpe para enemyStrike. */
  function strikeSay(sk, x) {
    return (kind, info) => {
      if (info.toPet) {
        if (kind === 'hit') return { text: fill(`{E} usa ${sk.name.toLowerCase()} contra {p}: {d} de daño.`, x, { d: info.dmg }), tone: 'bad' };
        return null; // la frase normal ("{P} esquiva...")
      }
      if (kind === 'hit') {
        const t = fill(sk.hit, x, { d: info.dmg });
        return { text: info.crit ? `¡Crítico! ${t}` : t, tone: info.crit ? 'crit' : 'bad' };
      }
      if (kind === 'miss' && sk.miss) return { text: fill(sk.miss, x), tone: 'good' };
      return null;
    };
  }

  /** Lo que deja un golpe que pegó (estado con o sin tirada, robo, drenar). */
  function afterHit(sk, x, k, victim, info) {
    const p = A.State.player;
    if (A.Ident && A.Ident.afterHit(sk, x, k, victim, info)) { if (sk.drain && x.hp > 0 && info.dmg > 0) k.healEnemy(x, Math.round(info.dmg * sk.drain), { say: '{E} recupera {n} de vida.', skill: sk.id }); A.Ident.afterHitLate(sk, x, k, victim); return; }
    afterHitBase(sk, x, k, victim, info);
    if (A.Ident) A.Ident.afterHitLate(sk, x, k, victim);
  }
  function afterHitBase(sk, x, k, victim, info) {
    const p = A.State.player;
    if (sk.drain && x.hp > 0 && info.dmg > 0) k.healEnemy(x, Math.round(info.dmg * sk.drain), { say: '{E} recupera {n} de vida.', skill: sk.id });
    if (sk.steal && !info.toPet) stealCoins(x, k);
    // v3.108.0: otros golpes que no son bajar defensa: te chupa el maná o te saca las mejoras
    if (sk.manaBurn && victim === p && !info.toPet) burnMana(sk, x, k, p);
    if (sk.dispel) dispelOn(victim, k, sk, x);
    const oh = sk.onHit;
    if (!oh) return;
    const alive = victim === p ? p.hp > 0 : victim.health > 0;
    if (!alive) return;
    const value = valueFor(oh.type, x.tier, oh.plus);
    if (victim !== p) {
      // Tu mascota no tira: 50% si se resistía, o la chance del golpe
      if (Math.random() < (oh.save ? 0.5 : oh.chance || 1)) k.status(victim, oh.type, { turns: oh.turns, value, source: x.id, look: sk.id });
      return;
    }
    if (!oh.save) {
      if (Math.random() < (oh.chance || 1)) k.status(p, oh.type, { turns: oh.turns, value, source: x.id, look: sk.id });
      return;
    }
    if (k.immune(p, oh.type)) { k.status(p, oh.type, { turns: oh.turns, value, source: x.id, look: sk.id }); return; } // avisa que no le afecta
    const ok = k.save(x, oh.save, { label: sk.name, dcMod: sk.dcMod, resist: sk.resist, fail: sk.fail });
    if (!ok) k.status(p, oh.type, { turns: oh.turns, value, source: x.id, quiet: !!sk.fail, look: sk.id });
  }

  /** v3.108.0: te saca maná (un pedazo del máximo, nunca menos que el nivel de la criatura). */
  function burnMana(sk, x, k, p) {
    if (!p || !(p.maxMana > 0) || !(p.mana > 0) || p.hp <= 0) return;
    const n = Math.min(p.mana, Math.max(x.tier || 1, Math.round(p.maxMana * sk.manaBurn)));
    p.mana -= n;
    k.log('enemy', {
      text: `${x.displayName} te saca ${n} de maná.`,
      fx: { kind: 'status', target: 'player', effect: 'manaburn', src: sk.id },
      say: { text: fill(sk.burnSay || '{E} te chupa la magia: perdés {n} de maná.', x, { n }), tone: 'bad' },
    });
  }
  // Lo bueno que se puede sacar de encima (pociones, ánimo, guardia, furia)
  const DISPELLABLE = ['buff', 'rally', 'guard', 'fury'];
  /** v3.108.0: le borra las mejoras al que recibe el golpe. */
  function dispelOn(victim, k, sk, by) {
    if (!victim || !victim.effects) return false;
    const gone = victim.effects.filter((e) => DISPELLABLE.includes(e.type));
    if (!gone.length) return false;
    victim.effects = victim.effects.filter((e) => !DISPELLABLE.includes(e.type));
    const p = A.State.player;
    const who = victim === p ? 'player' : k.fxKey(victim);
    const txt = victim === p ? 'Se te van todas las mejoras.' : `${cap(noun(victim))} pierde sus mejoras.`;
    k.log(isPet(by) ? 'pet' : 'enemy', {
      text: txt,
      fx: { kind: 'status', target: who, effect: 'dispel', src: sk.id },
      say: { text: sk.dispelSay ? fill(sk.dispelSay, by) + ' ' + txt : txt, tone: victim === p ? 'bad' : 'good' },
    });
    return true;
  }

  function stealCoins(x, k) {
    if (!A.Currency || x.stolen) return;
    const have = A.Currency.toCopper();
    if (have <= 0) return;
    const base = A.Balance && A.Balance.Economy && A.Balance.Economy.coinBase ? A.Balance.Economy.coinBase(x.tier || 1) : 3;
    const amount = Math.min(have, Math.max(1, Math.round(base * 3)));
    A.Currency.pay(amount);
    x.stolen = amount;
    x.stolenFrom = A.State.hidOf ? A.State.hidOf(A.State.player) : null; // v3.0: en grupo, se lo devuelve al que robó
    const words = A.Narrator ? A.Narrator.coinsInWords(amount) : `${amount} de cobre`;
    k.log('enemy', {
      text: `${x.displayName} te robó ${words}.`,
      fx: { kind: 'status', target: 'player', effect: 'steal' },
      say: { text: fill(`{E} se guarda ${words} tuyas. Si lo vencés, las recuperás.`, x), tone: 'bad' },
    });
  }

  // v3.73.0: lo que se anota mientras actúa una habilidad lleva su id (así se dibuja un solo efecto: el propio)
  function withSign(id, fn) {
    const C = (A._pelea = A._pelea || {});
    const prev = C.signCtx;
    C.signCtx = { skill: id };
    try { return fn(); } finally { C.signCtx = prev; }
  }

  const ACTS = {
    strike(sk, x, k) {
      k.strike(x, {
        atkMod: sk.atk || 0, mult: sk.mult || 1, pierce: !!sk.pierce, noTags: !!sk.onHit, skill: sk.id, label: sk.name,
        say: strikeSay(sk, x),
        onHit: (victim, info) => afterHit(sk, x, k, victim, info),
      });
    },

    multi(sk, x, k) {
      k.log('enemy', { text: `${x.displayName} usa ${sk.name}.`, fx: { kind: 'note', actor: k.fxKey(x), skill: sk.id }, say: { text: fill(sk.use, x), tone: 'bad' } });
      for (let i = 0; i < (sk.hits || 2); i++) {
        if (x.hp <= 0 || A.State.player.hp <= 0) break;
        k.strike(x, { atkMod: sk.atk || 0, skill: sk.id, multi: true });
      }
    },

    sweep(sk, x, k) {
      const p = A.State.player;
      const petUp = p.pet && p.pet.health > 0;
      k.log('enemy', { text: `${x.displayName} usa ${sk.name}.`, fx: { kind: 'note', actor: k.fxKey(x), skill: sk.id }, say: { text: fill(sk.use, x), tone: 'bad' } });
      k.strike(x, { forcePlayer: true, mult: petUp ? 1 : 1.25, skill: sk.id });
      if (petUp && x.hp > 0 && p.hp > 0 && p.pet.health > 0) k.strike(x, { forcePet: true, skill: sk.id });
    },

    breath(sk, x, k) { areaHit(sk, x, k, { element: sk.element, status: sk.status, turns: sk.turns, half: true }); if (A.Ident) A.Ident.afterArea(sk, x, k); },

    quake(sk, x, k) { areaHit(sk, x, k, { element: null, status: sk.status, turns: sk.turns, half: false }); if (A.Ident) A.Ident.afterArea(sk, x, k); },

    bolt(sk, x, k) {
      const b = sk.bolt || boltKind(x);
      const p = A.State.player;
      k.log('enemy', { text: `${x.displayName} lanza un hechizo.`, fx: { kind: 'cast', actor: k.fxKey(x), element: b.element, skill: sk.id }, say: { text: fill(b.use, x), tone: 'bad' } });
      const ok = k.save(x, sk.save, { label: sk.name, resist: '', fail: '' });
      const base = k.rollDamage(x, { mult: sk.mult || 1 });
      const armor = k.playerStats().armor || 0; // v3.77.0: armadura entera
      let dmg = Math.max(1, (ok ? Math.floor(base / 2) : base) - armor);
      // v3.32.0: la armadura mágica (Tabardo arcano, túnicas, mantos) dispersa parte del hechizo
      const cut = A.Balance && A.Balance.spellWard ? A.Balance.spellWard(p) : 0;
      const warded = cut > 0 ? Math.min(dmg - 1, Math.round(dmg * cut)) : 0;
      if (warded > 0) dmg -= warded;
      const say = ok ? 'Desviás parte del hechizo: {d} de daño.' : b.fail;
      const got = k.hurtPlayer(x, dmg, { element: b.element, say: warded > 0 && say ? `${say} Tu armadura dispersa ${warded}.` : say });
      if (!ok && got > 0 && p.hp > 0 && b.status && Math.random() < 0.35) k.status(p, b.status, { turns: b.turns, value: valueFor(b.status, x.tier), source: x.id });
    },

    debuff(sk, x, k) {
      const p = A.State.player;
      // v3.95.0: a todos (Chillido, Rugido, Oscuridad, Bostezo, Lamento) y la Mirada de piedra que termina el trabajo
      if (sk.area && A.Ident) { A.Ident.areaDebuff(sk, x, k); return; }
      if (sk.extra === 'stone' && A.Ident && A.Ident.stoneGaze(sk, x, k)) return;
      // v3.52: target = a quién va (la habilidad viaja hasta ahí y se ve)
      k.log('enemy', { text: `${x.displayName} usa ${sk.name}.`, fx: { kind: 'cast', actor: k.fxKey(x), target: 'player', skill: sk.id, look: sk.id }, say: { text: fill(sk.use, x), tone: 'bad' } });
      // v3.108.0: chupar maná o sacarte las mejoras, si no lo resistís
      if (SPECIAL_DEBUFF[sk.status]) {
        const ok2 = k.save(x, sk.save, { label: sk.name, dcMod: (sk.dcMod || 0) + (A.Ident ? A.Ident.dcBonus(x) : 0), resist: sk.resist, fail: sk.fail, look: sk.id });
        if (!ok2) {
          // si no tenés maná (o mejoras) que sacarte, te saca fuerza: quedás débil
          const had = sk.status === 'manaburn' ? p.hasMagic && (p.mana || 0) > 0 : (p.effects || []).some((e) => DISPELLABLE.includes(e.type));
          if (sk.status === 'manaburn' && had) burnMana({ manaBurn: sk.value || 0.3, burnSay: sk.burnSay, id: sk.id }, x, k, p);
          if (sk.status === 'dispel' && had) dispelOn(p, k, sk, x);
          if (!had || sk.status === 'dispel') k.status(p, 'weak', { turns: 2, value: 1, source: x.id, look: sk.id });
        }
        return;
      }
      const value = valueFor(sk.status, x.tier);
      if (k.immune(p, sk.status)) { k.status(p, sk.status, { turns: sk.turns, value, source: x.id, look: sk.id }); return; }
      const ok = k.save(x, sk.save, { label: sk.name, dcMod: (sk.dcMod || 0) + (A.Ident ? A.Ident.dcBonus(x) : 0), resist: sk.resist, fail: sk.fail, look: sk.id });
      if (!ok) k.status(p, sk.status, { turns: sk.turns, value, source: x.id, quiet: !!sk.fail, look: sk.id });
      if (A.Ident) A.Ident.afterDebuff(sk, x, k, ok); // v3.95.0
    },

    heal(sk, x, k) {
      const n = Math.max(1, Math.round(x.maxHp * (sk.amount || 0.25)));
      k.healEnemy(x, n, { say: sk.say || healLine(x), cast: true, skill: sk.id });
    },

    guard(sk, x, k) {
      A.Balance.stackEffect(x, 'guard', sk.turns || 2, sk.value || 3, sk.id); // v3.22.4: se acumula
      k.log('enemy', { text: `${x.displayName} se pone en guardia (+${sk.value || 3} de defensa).`, fx: { kind: 'status', target: k.fxKey(x), effect: 'guard', skill: sk.id }, say: { text: fill(guardLine(x), x), tone: 'bad' } });
      // y ataca igual
      if (A.State.player.hp > 0) k.strike(x, { skill: sk.id });
    },

    rally(sk, x, k) {
      const group = k.alive();
      const alone = group.length <= 1;
      group.forEach((e, i) => {
        A.Balance.stackEffect(e, 'rally', sk.turns || 3, sk.value || 1, sk.id); // v3.22.4: se acumula
        k.log('enemy', {
          text: `${e.displayName} se envalentona (+1 de precisión y daño).`,
          fx: { kind: 'status', target: k.fxKey(e), effect: 'rally', skill: i === 0 ? sk.id : undefined, skillOn: i === 0 ? k.fxKey(x) : undefined },
          say: i === 0 ? { text: fill(alone ? sk.alone : sk.use, x), tone: 'bad' } : { text: '', tone: 'bad' },
        });
      });
    },

    // v3.21.7: vida máxima de más por unos turnos (ver A.Combat.startOfTurn: al terminar se va)
    vigor(sk, x, k) {
      const group = sk.group ? k.alive() : [x];
      const alone = group.length <= 1;
      group.forEach((e, i) => {
        if (e.hp <= 0 || A.Balance.stackFull(e, 'vigor')) return;
        // v3.44.5: el vigor se acumula: cada carga suma la misma vida de más (sobre la vida sin vigor)
        const had = (e.effects || []).find((f) => f.type === 'vigor');
        const baseHp = e.maxHp - (had ? had.value || 0 : 0);
        const before = had ? had.value || 0 : 0;
        const ef = A.Balance.stackEffect(e, 'vigor', sk.turns || 4, Math.max(2, Math.round(baseHp * (sk.pct || 0.2))), sk.id);
        const n = Math.max(0, (ef.value || 0) - before);
        e.maxHp += n;
        e.hp += n;
        k.log('enemy', {
          text: `${e.displayName} gana ${n} de vida máxima (${e.hp}/${e.maxHp}).`,
          fx: { kind: 'status', target: k.fxKey(e), effect: 'vigor', skill: i === 0 ? sk.id : undefined, skillOn: i === 0 ? k.fxKey(x) : undefined },
          say: i === 0 ? { text: fill(alone && sk.alone ? sk.alone : sk.use, x), tone: 'bad' } : { text: '', tone: 'bad' },
        });
      });
    },

    // v3.12: cura al más herido de los suyos (puede ser ella misma)
    healAlly(sk, x, k) {
      // v3.98.1: el jefe herido primero (si está a menos de 60%), después la más herida
      const bossHurt = (e) => (e.category === 'boss' || e.miniBoss) && e.hp <= e.maxHp * 0.6 ? 1 : 0;
      const hurtOnes = k.alive().filter((e) => e.hp > 0 && e.hp < e.maxHp).sort((a, b) => (bossHurt(b) - bossHurt(a)) || ((a.hp / a.maxHp) - (b.hp / b.maxHp)));
      // v3.96.0: si eligió a quién salvar (Tactics.rescue), cura a esa
      const pref = x._healWho && x._healWho.hp > 0 && x._healWho.hp < x._healWho.maxHp ? x._healWho : null;
      x._healWho = null;
      const who = pref || hurtOnes[0] || x;
      const n = Math.max(1, Math.round(who.maxHp * (sk.amount || 0.25)));
      const say = who === x ? healLine(x) : fill(`{E} pone las manos sobre ${noun(who)} y le cierra las heridas.`, x);
      k.healEnemy(who, n, { say, cast: true, skill: sk.id });
    },

    // v3.12: Gracia del sol: luz a todos y se cura un poco
    solar(sk, x, k) {
      areaHit(sk, x, k, { element: sk.element, status: sk.status, turns: sk.turns, half: true });
      if (x.hp > 0 && x.hp < x.maxHp && sk.heal) k.healEnemy(x, Math.max(1, Math.round(x.maxHp * sk.heal)), { say: fill('La luz vuelve a {e} y le cierra las heridas.', x), skill: sk.id });
    },

    summon(sk, x, k) {
      // v3.10: puede llamar a varios (y la de nueve colas, kitsunes de cinco colas)
      const spec = summonSpec(x, sk);
      if (sk.pack) { const c = A.State.combat; if (c) (c._packCalled = c._packCalled || {})[x.id] = c.round; } // v3.46.4: uno por ronda en toda la manada
      const made = [];
      for (let n = 0; n < (spec.count || 1); n++) {
        const inst = spec.id ? k.summon(x, spec.id, { tails: spec.tails, weak: spec.weak, hp: spec.hp, lift: spec.lift }) : null;
        if (!inst) break;
        made.push(inst);
      }
      if (!made.length) return;
      const data = A.Data.getById('enemies', spec.id);
      const fem = A.Narrator && A.Narrator.isFem ? A.Narrator.isFem(spec.id) : false;
      const one = (data ? data.name : made[0].name).replace(/^./, (ch) => ch.toLowerCase());
      const NUM = ['', '', 'dos', 'tres', 'cuatro'];
      const proper = A.Narrator && A.Narrator.isProper ? A.Narrator.isProper(spec.id) : false; // v3.12: "Alafeliz", no "una alafeliz"
      const s = proper && made.length === 1 ? (data ? data.name : made[0].name) : made.length > 1 ? `${NUM[made.length] || made.length} ${one}${/[aeiou]$/i.test(one) ? 's' : 'es'}${spec.tails ? ` de ${['', '', '', '', '', 'cinco'][spec.tails] || spec.tails} colas` : ''}` : `${fem ? 'una' : 'un'} ${one}${spec.tails ? ` de ${spec.tails} colas` : ''}`;
      for (const inst of made) {
        k.log('enemy', { text: `${x.displayName} invoca a ${inst.displayName}.`, fx: { kind: 'summon', actor: k.fxKey(x), target: k.fxKey(inst) } });
      }
      k.log('enemy', {
        text: `${x.displayName} llamó a ${made.length} aliado${made.length === 1 ? '' : 's'}.`,
        fx: { kind: 'note' },
        say: { text: fill(sk.pack ? '{E} aúlla y llegan {s} a ayudarlo.' : (SUMMON_LINES[x.id] || '{E} llama a {s} para que lo ayude.'), x, { s }), tone: 'bad' },
      });
    },
  };

  /** Aliento o temblor: a vos (con tirada) y a tu mascota. v3.0: en grupo, a cada héroe con su mascota. */
  /** v3.12: Estallido: al caer, la criatura explota y les pega a todos (con agilidad, la mitad). */
  const BURST = {
    id: 'estallido', name: 'Estallido', mult: 0.7, save: 'agilidad', element: 'fire', status: 'fire', turns: 2,
    use: ['{E} estalla en llamas al caer.'],
    fail: 'La explosión te alcanza: {d} de daño.', resist: 'Te tirás al suelo a tiempo: {d} de daño.', pet: 'La explosión alcanza a {p}: {d} de daño.',
  };
  function deathBurst(x) {
    const k = kit();
    if (!k || !x || !has(x, 'estallido')) return false;
    withSign('estallido', () => areaHit(BURST, x, k, { element: BURST.element, status: BURST.status, turns: BURST.turns, half: true, fromDead: true, noKill: true }));
    return true;
  }

  function areaHit(sk, x, k, o) {
    k.log('enemy', { text: `${x.displayName} usa ${sk.name}.`, fx: { kind: 'cast', actor: k.fxKey(x), element: o.element || undefined, skill: sk.id }, say: { text: fill(sk.use, x), tone: 'bad' } });
    const base = k.rollDamage(x, { mult: sk.mult || 1 });
    const value = valueFor(o.status, x.tier);
    const hitOne = () => {
      const p = A.State.player;
      const pet = p.pet && p.pet.health > 0 ? p.pet : null;
      if ((x.hp <= 0 && !o.fromDead) || p.hp <= 0) return;
      // Vos
      const ok = k.save(x, sk.save, { label: sk.name, resist: o.half ? '' : sk.resist, fail: '' });
      if (ok && !o.half) {
        // el temblor no te alcanza
      } else {
        const armor = k.playerStats().armor || 0;
        const raw = ok ? Math.floor(base / 2) : base;
        let dmg = Math.max(1, raw - (o.half ? Math.floor(armor / 2) : armor));
        if (o.noKill) dmg = Math.min(dmg, Math.max(0, p.hp - 1)); // v3.12: el estallido no te mata (te deja con 1)
        if (dmg <= 0) return;
        const got = k.hurtPlayer(x, dmg, { element: o.element, say: ok ? sk.resist : sk.fail });
        if (!ok && got > 0 && p.hp > 0 && o.status && (!o.half || Math.random() < 0.5)) k.status(p, o.status, { turns: o.turns, value, source: x.id, look: sk.id });
      }
      // Tu mascota (sin tirada: la mitad de las veces recibe la mitad)
      if (pet && pet.health > 0 && p.hp > 0) {
        const lucky = Math.random() < 0.5;
        const raw = lucky && o.half ? Math.floor(base / 2) : base;
        if (lucky && !o.half) return;
        let dmg = Math.max(1, raw - (o.half ? Math.floor((pet.armor || 0) / 2) : pet.armor || 0));
        if (o.noKill) dmg = Math.min(dmg, Math.max(0, pet.health - 1));
        if (dmg <= 0) return;
        k.hurtPet(x, dmg, { element: o.element, say: sk.pet });
        if (!lucky && pet.health > 0 && o.status) k.status(pet, o.status, { turns: o.turns, value, source: x.id, look: sk.id });
      }
    };
    if (k.forEachHero) k.forEachHero(hitOne);
    else hitOne();
  }

  // ============================================================
  // Mascotas: usan las activas de su especie a tu favor
  // ============================================================

  const PET_ACTS = ['strike', 'multi', 'breath', 'quake', 'bolt', 'debuff', 'heal', 'guard', 'rally'];

  /**
   * v3.257.0: la mascota ya no juega sola: su dueño le da la orden (estilo compañero del explorador).
   * petTick corre una vez al empezar el turno de la mascota (recargas y escudos).
   */
  function petTick(pet) {
    const k = kit();
    if (!pet) return;
    pet._turns = (pet._turns || 0) + 1;
    tickCds(pet);
    rechargePassives(pet, k); // v3.46.4: también las de tu mascota
  }
  /** Por qué una habilidad de la mascota no se puede usar ahora ('' = se puede). */
  function petWhyNot(pet, sk, target) {
    if (pet.food != null && pet.food <= 0) return 'Tiene hambre'; // v3.9: con hambre no usa sus habilidades
    if (!ready(pet, sk)) {
      if (sk.once && pet._used && pet._used[sk.id]) return 'Ya la usó';
      if (sk.max && pet._uses && (pet._uses[sk.id] || 0) >= sk.max) return 'Ya no le quedan';
      const cd = (pet._cds && pet._cds[sk.id]) || 0;
      return `En espera (${cd})`;
    }
    if (sk.when === 'hurt' || sk.act === 'heal') { if (!hurt(pet)) return 'Con poca vida'; }
    if (sk.act === 'debuff' && target && immune(target, sk.status)) return 'No le hace efecto';
    return '';
  }
  /** Las habilidades que la mascota puede recibir como orden (listas o no). */
  function petOrders(pet, target) {
    if (!pet) return [];
    return activesOf(pet).filter((sk) => PET_ACTS.includes(sk.act) && !sk.steal).map((sk) => {
      const why = petWhyNot(pet, sk, target);
      return { id: sk.id, name: sk.name, icon: sk.icon, text: sk.petText || sk.text || '', act: sk.act, cd: sk.cd || 0, ready: !why, why };
    });
  }
  /** Usa una habilidad que le ordenaste. Devuelve true si la usó. */
  function petUse(c, pet, target, id) {
    const k = kit();
    if (!k || !pet || pet.health <= 0) return false;
    const sk = get(id);
    if (!sk || sk.kind !== 'active' || !PET_ACTS.includes(sk.act) || sk.steal || !idsOf(pet).includes(id)) return false;
    if (petWhyNot(pet, sk, target)) return false;
    if (!target && !['heal', 'guard', 'rally'].includes(sk.act)) return false;
    markUsed(pet, sk);
    withSign(sk.id, () => PET[sk.act](sk, pet, target, k));
    petSelf(sk, pet, target, k);
    return true;
  }
  /** Lo que haría la mascota sola (como antes): la usan los simuladores. */
  function petTurn(c, pet, target) {
    const k = kit();
    if (!k || !pet || pet.health <= 0 || !target) return false;
    if (pet.food != null && pet.food <= 0) return false;
    const opts = activesOf(pet).filter((sk) => PET_ACTS.includes(sk.act) && !sk.steal && ready(pet, sk)).filter((sk) => {
      if (sk.when === 'hurt' || sk.act === 'heal') return hurt(pet);
      // v3.44.5: los efectos se acumulan (sin tope desde v3.45.2)
      if (sk.act === 'guard') return !A.Balance.stackFull(pet, 'guard');
      if (sk.act === 'debuff') return !A.Balance.stackFull(target, sk.status) && !immune(target, sk.status);
      return true;
    });
    if (!opts.length || Math.random() >= USE_CHANCE.pet) return false;
    const sk = opts[Math.floor(Math.random() * opts.length)];
    markUsed(pet, sk);
    withSign(sk.id, () => PET[sk.act](sk, pet, target, k));
    petSelf(sk, pet, target, k);
    return true;
  }

  /**
   * v3.273.0: lo que la habilidad deja después (sk.self, de firmas-mundos.js) también cuando la usa
   * tu mascota. Antes solo lo hacían las salvajes: Cuerpo de humo de mascota daba la defensa
   * pero el humo nunca encantaba a nadie. 'foe' va al enemigo (o a todos, si anima a los suyos)
   * y, como los otros estados de mascota, la mitad de las veces lo resiste.
   */
  function petSelf(sk, pet, t, k) {
    const f = sk && sk.self;
    if (!f || !pet || pet.health <= 0) return;
    const tier = (speciesOf(pet) || {}).tier || 1;
    if (f.type === 'foe') {
      const list = sk.act === 'rally' || !t || t.hp <= 0 ? k.alive().filter((e) => e.hp > 0) : [t];
      for (const e of list) {
        if (immune(e, f.status)) continue;
        if (!foeSave(e, sk, k)) petStatusOn(e, f.status, f.turns || 2, tier, k, sk.id);
      }
      return;
    }
    if (f.type === 'heal') { if (pet.health < pet.maxHealth) k.healPet(Math.max(1, Math.round(pet.maxHealth * f.value)), { say: `${sk.name}: ${noun(pet)} recupera {n} de vida.` }); return; }
    if (f.type === 'cleanse') { pet.effects = (pet.effects || []).filter((e) => !['fire', 'poison', 'bleed', 'cold', 'corrode', 'curse', 'weak', 'shred', 'blind', 'fear', 'prone', 'grab', 'slow', 'wet', 'petrify', 'exposed', 'silence', 'noheal', 'shock'].includes(e.type)); return; }
    if (f.type === 'exposed') { k.status(pet, 'exposed', { turns: f.turns || 1, value: f.value || 2, source: sk.id }); return; }
    if (f.type === 'guard' || f.type === 'rally') A.Balance.stackEffect(pet, f.type, f.turns || 2, f.value || 1, sk.id);
  }

  /**
   * v3.284.0: Anibal eligió "d20 para acertar y daño": lo que la mascota le hace a la criatura se resiste
   * como en D&D, con la criatura tirando su d20 (antes era una moneda al aire, sin dado).
   * Necesita 11 o más (la misma mitad de antes). Devuelve true si lo resistió.
   */
  const PET_SAVE_DC = 11;
  function foeSave(e, sk, k, what) {
    const roll = A.Utils.dice(20);
    const ok = roll >= PET_SAVE_DC;
    const name = (sk && sk.name) || 'la habilidad';
    k.log('pet', {
      text: `${e.displayName} tira para resistir ${name}: ${ok ? 'lo resiste' : 'no lo resiste'}.`,
      roll, bonus: 0, total: roll, vs: PET_SAVE_DC, vsLabel: 'DC resistir', result: ok ? 'hit' : 'miss',
      fx: { kind: 'save', actor: k.fxKey(e), target: k.fxKey(e), foe: true, stat: 'para resistir', src: sk && sk.id },
      say: { text: ok ? `${cap(noun(e))} ${what || 'lo resiste'}.` : `${cap(noun(e))} no lo resiste.`, tone: ok ? 'neutral' : 'good' },
    });
    return ok;
  }

  const SPECIAL_DEBUFF = { manaburn: true, dispel: true };
  function petStatusOn(t, type, turns, tier, k, source) {
    if (!type || !t || t.hp <= 0) return;
    // v3.108.0: de mascota, "chupar maná" le corta la magia un turno y "sacar mejoras" se las borra
    if (type === 'dispel') { dispelOn(t, k, { id: source }, A.State.player && A.State.player.pet); return; }
    if (type === 'manaburn') { type = 'silence'; turns = 1; }
    k.status(t, type, { turns: type === 'stun' && t.category === 'boss' ? 1 : turns, value: valueFor(type, tier), source });
  }

  const PET = {
    strike(sk, pet, t, k) {
      const tier = (speciesOf(pet) || {}).tier || 1;
      k.petStrike(pet, t, {
        atkMod: sk.atk || 0, mult: sk.mult || 1, pierce: !!sk.pierce, skill: sk.id,
        say: (kind, info) => {
          if (kind === 'hit') {
            if (sk.own) return { text: fill(sk.own, t, { d: info.dmg, e: noun(t) }), tone: info.crit ? 'crit' : 'good' };
            return { text: `${cap(noun(pet))} usa ${sk.name.toLowerCase()} contra ${noun(t)}: ${info.dmg} de daño${info.crit ? ', ¡de lleno!' : '.'}`, tone: info.crit ? 'crit' : 'good' };
          }
          if (kind === 'miss') return { text: `${cap(noun(pet))} intenta ${sk.name.toLowerCase()}, pero ${noun(t)} lo esquiva.`, tone: 'neutral' };
          return null;
        },
        onHit: (info) => {
          if (sk.drain && info.dmg > 0) k.healPet(Math.round(info.dmg * sk.drain));
          if (sk.dispel && t.hp > 0) dispelOn(t, k, sk, pet);
          // v3.108.0: las criaturas no gastan maná: a ellas les corta la magia un turno
          if (sk.manaBurn && t.hp > 0 && Math.random() < 0.5) petStatusOn(t, 'silence', 1, tier, k, sk.id);
          const oh = sk.onHit;
          if (oh && t.hp > 0 && (oh.save ? !foeSave(t, sk, k) : Math.random() < (oh.chance || 1))) petStatusOn(t, oh.type, oh.turns, tier, k, sk.id);
        },
      });
    },
    multi(sk, pet, t, k) {
      k.log('pet', { text: `${pet.name} usa ${sk.name}.`, fx: { kind: 'note', actor: 'pet', skill: sk.id }, say: { text: fill(sk.ownUse || '{P} ataca dos veces seguidas.', null), tone: 'good' } });
      for (let i = 0; i < (sk.hits || 2); i++) {
        const tt = t.hp > 0 ? t : k.alive()[0];
        if (!tt) break;
        k.petStrike(pet, tt, { atkMod: sk.atk || 0, skill: sk.id });
      }
    },
    breath(sk, pet, t, k) { petArea(sk, pet, k, true); },
    quake(sk, pet, t, k) { petArea(sk, pet, k, false); },
    bolt(sk, pet, t, k) {
      const b = sk.bolt || boltKind(speciesOf(pet) || {});
      const tier = (speciesOf(pet) || {}).tier || 1;
      // v3.284.0: como un ataque de D&D: d20 para acertar y los dados de daño (antes pegaba siempre, sin dado)
      k.petStrike(pet, t, {
        mult: 1.1, skill: sk.id, element: b.element,
        say: (kind, info) => (kind === 'hit'
          ? { text: fill(b.own, t, { d: info.dmg, e: noun(t) }), tone: info.crit ? 'crit' : 'good' }
          : kind === 'miss' ? { text: `${cap(noun(pet))} usa ${sk.name.toLowerCase()}, pero ${noun(t)} lo esquiva.`, tone: 'neutral' } : null),
        onHit: () => { if (t.hp > 0 && b.status && !foeSave(t, sk, k)) petStatusOn(t, b.status, b.turns, tier, k, sk.id); },
      });
    },
    debuff(sk, pet, t, k) {
      const tier = (speciesOf(pet) || {}).tier || 1;
      k.log('pet', { text: `${pet.name} usa ${sk.name} contra ${t.displayName}.`, fx: { kind: 'cast', actor: 'pet', target: k.fxKey(t), skill: sk.id, look: sk.id }, say: { text: `${cap(noun(pet))} usa ${sk.name.toLowerCase()} contra ${noun(t)}.`, tone: 'good' } });
      // v3.95.0: las de a todos (Chillido, Rugido, Oscuridad...) le llegan a cada criatura (cada una tira por su lado)
      const list = sk.area ? k.alive().filter((e) => e.hp > 0) : [t];
      for (const e of list) {
        if (!foeSave(e, sk, k)) petStatusOn(e, sk.status, sk.turns, tier, k, sk.id); // v3.284.0: la criatura tira su d20
      }
    },
    heal(sk, pet, t, k) {
      const line = sk.ownSay || (sk.id === 'merienda' ? 'se sienta a comer un brote de bambú y recupera {n} de vida.' : 'se lame las heridas y recupera {n} de vida.');
      k.healPet(Math.max(1, Math.round(pet.maxHealth * (sk.amount || 0.25))), { say: `${cap(noun(pet))} ${line}` });
    },
    guard(sk, pet, t, k) {
      A.Balance.stackEffect(pet, 'guard', sk.turns || 2, sk.value || 3, sk.id); // v3.22.4: se acumula
      k.log('pet', { text: `${pet.name} se pone en guardia.`, fx: { kind: 'status', target: 'pet', effect: 'guard' }, say: { text: `${cap(noun(pet))} se cubre y espera el próximo golpe.`, tone: 'good' } });
    },
    rally(sk, pet, t, k) {
      // v3.2: en grupo anima a todos los héroes en pie (no solo a su dueño)
      const p = A.State.player;
      const all = (k.heroes ? k.heroes() : [p]).filter((h) => h && h.hp > 0);
      if (!all.includes(p)) all.unshift(p);
      for (const h of all) {
        h.effects = h.effects || [];
        const old = h.effects.find((e) => e.type === 'buff' && e.source === `pet_${sk.id}`);
        if (old) A.Balance.stackBuff(old, { precision: 1, damage: 1 }, sk.turns || 3); // v3.22.4: se acumula
        else h.effects.push({ type: 'buff', source: `pet_${sk.id}`, name: sk.name, stat: 'damage', mods: { precision: 1, damage: 1 }, turns: sk.turns || 3, value: 1 });
      }
      const group = all.length > 1;
      const also = group ? all.filter((h) => h !== p).map((h) => `hero:${A.State.hidOf(h)}`) : undefined;
      k.log('pet', {
        text: `${sk.name} de ${pet.name}: +1 de precisión y daño${group ? ' para todo el grupo' : ''}.`,
        fx: { kind: 'buff', target: 'player', also, label: sk.name, icon: 'arrow-up' },
        say: group
          ? { text: sk.id === 'aullido' ? `${cap(noun(pet))} aúlla y todo el grupo pega con más ganas.` : `${cap(noun(pet))} anima a todo el grupo: pegan con más ganas.`, tone: 'good' }
          : { text: sk.id === 'aullido' ? `${cap(noun(pet))} aúlla a tu lado: pegás con más ganas.` : `${cap(noun(pet))} te da ánimo: pegás con más ganas.`, tone: 'good' },
      });
    },
  };

  function petArea(sk, pet, k, half) {
    const tier = (speciesOf(pet) || {}).tier || 1;
    // v3.284.0: los dados de daño se tiran una vez (se ven en la crónica) y cada criatura tira su d20
    // para esquivar, como un aliento de D&D: si lo saca, recibe la mitad (aliento) o nada (temblor)
    const base = k.rollPetDamage(pet, sk.mult || 1);
    k.log('pet', { text: `${pet.name} usa ${sk.name}: ${base} de daño en los dados.`, damageDice: pet.damage, rawDmg: base, result: 'hit', fx: { kind: 'cast', actor: 'pet', element: sk.element, skill: sk.id }, say: { text: fill(sk.ownUse || `{P} usa ${sk.name.toLowerCase()}.`, null), tone: 'good' } });
    for (const t of k.alive()) {
      const lucky = foeSave(t, sk, k, half ? 'se cubre a medias' : 'lo esquiva');
      if (lucky && !half) continue;
      const raw = lucky ? Math.floor(base / 2) : base;
      const dmg = Math.max(1, raw - (half ? Math.floor((t.armor || 0) / 2) : t.armor || 0));
      k.hurtEnemy(t, dmg, { actor: 'pet', element: sk.element || null, say: `${cap(noun(t))} recibe ${dmg} de daño.` });
      if (!lucky && t.hp > 0 && sk.status) petStatusOn(t, sk.status, sk.turns, tier, k, sk.id);
    }
  }

  A.Skills = {
    LIB, SUMMONS, STAT_NAME,
    get, info, all, idsOf, speciesSkills, has, listFor,
    petDodge, petReactions, // v3.9
    statMods, damageMult, bonusDamage, immune, regenOf, lifesteal, poisonBoost,
    deathBurst, shieldAbsorb, // v3.12
    tailsOf, growTails, TAILS_MAX,
    dodgeHit, softenHit, reactions, tryRevive,
    saveDC, valueFor, fill, noun,
    enemyTurn, petTurn, petTick, petOrders, petUse, forecast, // v3.243.0: forecast · v3.257.0: petTick/petOrders/petUse
    headsOf, headMult, headDice, // v3.254.0: cuántas cabezas tiene (Hidra 7, Hidra joven 3) y cuánto pega cada una
    // v3.95.0: para identidad.js (usar una habilidad ya, sin dado, y cuánto aguanta un escudo)
    act: (sk, x) => { const k = kit(); if (sk && k && ACTS[sk.act] && x && x.hp > 0) withSign(sk.id, () => ACTS[sk.act](sk, x, k)); },
    shieldOf,
    // v3.52: para las pruebas (forzar una habilidad y ver su efecto)
    _actForTest: (id, x) => { const sk = get(id); const k = kit(); if (sk && k && ACTS[sk.act]) ACTS[sk.act](sk, x, k); },
    _petActForTest: (id, pet, t) => { const sk = get(id); const k = kit(); if (sk && k && PET[sk.act]) PET[sk.act](sk, pet, t, k); },
  };
})(window.Aventurs);
