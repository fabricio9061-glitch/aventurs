/* ============================================================
   Aventurs — v3.24.0: cada jefe con su propia pelea (puesta en escena)

   Cuando en la pelea hay un jefe, la arena cambia entera: su lugar (fondo y cosas
   que se mueven), dónde y cómo se para el jefe (en su trono, volando, metido en el agua…),
   cómo se acomodan sus criaturas (a los costados, colgando del techo, a sus pies…),
   qué cambia cuando se enfurece, y una presentación con su nombre al empezar.

   Es solo para mirar: no cambia ninguna regla de la pelea.
   (El Kraken ya tenía la suya desde v3.23.3, en css/kraken.css.)
   ============================================================ */
(function () {
  'use strict';
  const A = (window.Aventurs = window.Aventurs || {});

  // número "al azar" pero siempre el mismo para el mismo índice (para que no salten al redibujar)
  function rnd(k, salt) {
    let x = Math.sin((k + 1) * 12.9898 + (salt || 0) * 78.233) * 43758.5453;
    return x - Math.floor(x);
  }
  /** n piezas <i class="cls"> con su lugar (--x, --y en %), tamaño (--s), demora (--k) y giro (--r). */
  function many(cls, n, o = {}) {
    let h = '';
    for (let k = 0; k < n; k++) {
      const x = o.x ? o.x(k, n) : Math.round(rnd(k, 1) * 100);
      const y = o.y ? o.y(k, n) : Math.round(rnd(k, 2) * 100);
      const s = (o.s || 1) * (0.6 + rnd(k, 3) * 0.8);
      h += `<i class="${cls}" style="--x:${x}%;--y:${y}%;--s:${s.toFixed(2)};--k:${k};--r:${rnd(k, 4).toFixed(2)}"></i>`;
    }
    return h;
  }
  const el = (cls, inner = '') => `<i class="${cls}">${inner}</i>`;

  /**
   * Cada jefe:
   *  t: nombre en la presentación · l: la frase de abajo
   *  mode: cómo se acomodan sus criaturas (flank = a los costados, hang = colgando del techo,
   *        feet = a sus pies, float = flotando, ghost = sombras medio transparentes)
   *  pose: cómo se para el jefe (clase pose-xxx)
   *  scene(ctx): lo que va en el fondo · back/front(ctx): lo que va detrás / delante del dibujo del jefe
   */
  const STAGES = {
    rey_goblin: {
      l: 'Desde su trono de chatarra', mode: 'flank', pose: 'throne',
      scene: () => el('sc-junk') + el('sc-torch is-l') + el('sc-torch is-r') + many('sc-rise sc-spark', 10, { y: () => 90 }),
      back: () => el('bs-throne'),
    },
    reina_arana: {
      l: 'Sus crías bajan del techo', mode: 'hang', pose: 'hang',
      scene: () => el('sc-web') + el('sc-web is-2') + many('sc-egg', 7, { y: (k) => 74 + Math.round(rnd(k, 9) * 14), x: (k) => (k < 4 ? 4 + k * 7 : 70 + k * 4) }),
      back: () => el('bs-thread'),
    },
    // v3.307.0: los siete jefes de nivel bajo
    colmillo_viejo: { l: 'Ninguna lanza pudo con él', mode: 'flank', pose: 'giant', scene: () => many('sc-fall sc-leaf', 12) + many('sc-fall sc-dust', 6) },
    rata_reina: { l: 'Debajo del Pueblo manda ella', mode: 'feet', pose: 'giant', scene: () => el('sc-mist is-green') + many('sc-rise sc-bubble is-green', 7, { y: () => 100 }) },
    malvo_tuerto: { l: 'Por este camino se paga', mode: 'flank', pose: 'giant', scene: () => el('sc-torch is-l') + el('sc-torch is-r') + many('sc-rise sc-spark', 8, { y: () => 90 }) },
    manticora_madre: { l: 'Nadie toca a sus cachorros', mode: 'flank', pose: 'giant', scene: () => many('sc-fall sc-dust', 14) },
    capitan_sal_negra: { l: 'El mar lo devolvió tres veces', mode: 'flank', pose: 'giant', scene: () => many('sc-fall sc-rain', 24, { s: 1 }) + el('sc-flash') },
    bruja_cienaga: { l: 'El caldero siempre está hirviendo', mode: 'flank', pose: 'giant', scene: () => el('sc-mist is-green') + many('sc-rise sc-bubble is-green', 12, { y: () => 100 }) + many('sc-twinkle sc-firefly', 8, { y: (k) => 30 + Math.round(rnd(k, 7) * 40) }) },
    basilisco_rey: { l: 'No le sostengas la mirada', mode: 'flank', pose: 'giant', scene: () => many('sc-fall sc-dust', 16) },
    ent_anciano: {
      l: 'El bosque se despierta', mode: 'feet', pose: 'rooted',
      scene: () => el('sc-trees') + many('sc-fall sc-leaf', 16) + many('sc-twinkle sc-firefly', 12, { y: (k) => 40 + Math.round(rnd(k, 7) * 50) }),
      back: () => el('bs-roots'),
    },
    leviatan: {
      l: 'Sube desde el fondo del mar', mode: 'flank', pose: 'sea',
      scene: () => el('sc-sea') + many('sc-fall sc-rain', 34, { s: 1 }) + el('sc-flash'),
      front: () => el('bs-waves'),
    },
    kyubi: {
      l: 'Nueve colas, nueve fuegos', mode: 'flank', pose: 'fox',
      scene: () => el('sc-torii') + many('sc-fall sc-petal', 14) + el('sc-moon is-fox'),
      back: (x) => {
        const on = Math.max(1, x.tails || 1);
        let h = '';
        for (let k = 0; k < 9; k++) h += `<i class="bs-wisp ${k < on ? 'is-on' : ''}" style="--k:${k}"></i>`;
        return `<i class="bs-wisps">${h}</i>`;
      },
    },
    archimago: {
      l: 'En lo alto de su torre', mode: 'float', pose: 'float',
      scene: () => many('sc-book', 6, { y: (k) => 12 + Math.round(rnd(k, 5) * 34) }) + many('sc-rise sc-rune', 14),
      back: () => el('bs-circle'),
    },
    lich: {
      l: 'Las almas no lo dejan morir', mode: 'flank', pose: 'float',
      scene: () => el('sc-tombs') + el('sc-mist') + many('sc-rise sc-soul', 10, { y: () => 96 }),
      back: () => el('bs-phylactery'),
    },
    senor_vampiro: {
      l: 'La luna se tiñe de rojo', mode: 'float', pose: 'cape',
      scene: () => el('sc-window') + el('sc-candles is-l') + el('sc-candles is-r') + many('sc-bat', 7, { y: (k) => 8 + Math.round(rnd(k, 6) * 36) }) + el('sc-mist is-red'),
    },
    balrog: {
      l: 'Sobre el puente del abismo', mode: 'flank', pose: 'giant',
      scene: () => el('sc-chasm') + el('sc-bridge') + many('sc-rise sc-ember', 22, { y: () => 100 }),
      back: () => el('bs-wings'),
    },
    tarrasca: {
      l: 'La caverna tiembla', mode: 'flank', pose: 'giant',
      scene: () => el('sc-cave-teeth') + many('sc-crack', 4, { x: (k) => 30 + k * 17, y: (k) => 20 + k * 25 }) + many('sc-fall sc-dust', 16),
      back: () => el('bs-quake'),
    },
    cthulhu: {
      l: 'Mirarlo te vuelve loco', mode: 'flank', pose: 'giant',
      scene: () => el('sc-ruins-sunk') + many('sc-twinkle sc-eye', 9, { x: (k) => (k % 2 ? 66 : 4) + Math.round(rnd(k, 1) * 28), y: (k) => 8 + Math.round(rnd(k, 8) * 44), s: 1.2 }) + many('sc-rise sc-bubble', 14, { y: () => 100 }) + el('sc-madness'),
      // v3.117: sin agua adelante; con el dibujo nuevo y el fondo del altar quedaba un rectángulo oscuro tapándolo.
    },
    demonio_mayor: {
      l: 'Las cadenas del infierno', mode: 'flank', pose: 'giant',
      scene: () => many('sc-chain', 5, { x: (k) => 8 + k * 21, y: () => 0 }) + el('sc-pillar is-l') + el('sc-pillar is-r') + many('sc-rise sc-ember', 14, { y: () => 100 }),
      back: () => el('bs-seal'),
    },
    fenix_ancestral: {
      l: 'Cuando cae, renace', mode: 'flank', pose: 'float',
      scene: () => el('sc-stone-trees') + many('sc-fall sc-ash', 18) + many('sc-rise sc-ember', 12, { y: () => 100 }),
      back: () => el('bs-sun'),
    },
    hidra: {
      l: 'Cortás una y salen dos', mode: 'flank', pose: 'giant',
      scene: () => el('sc-swamp') + el('sc-reeds') + many('sc-rise sc-bubble is-green', 12, { y: () => 100 }) + el('sc-mist is-green'),
      // v3.117: la hidra está parada en el piso; el charco de adelante la tapaba como un rectángulo.
    },
    rey_escarcha: {
      l: 'Congelado en su trono', mode: 'feet', pose: 'throne',
      scene: () => el('sc-ice is-l') + el('sc-ice is-r') + many('sc-fall sc-snow', 30) + el('sc-frost'),
      back: () => el('bs-throne is-ice'),
    },
    golem_primordial: {
      l: 'Despertó con hambre de piedra', mode: 'flank', pose: 'giant',
      scene: () => el('sc-sandwind') + many('sc-sand', 16, { s: 1 }),
      back: () => many('bs-rock', 6, { x: (k) => [-34, 112, -22, 124, -40, 104][k], y: (k) => 6 + k * 12 }) + el('bs-glyphs'),
    },
    reina_sombras: {
      l: 'Donde no llega la luz', mode: 'ghost', pose: 'shadow',
      scene: () => el('sc-dark') + el('sc-candle'),
    },
    volibear: {
      l: 'La tormenta del Norte', mode: 'flank', pose: 'giant',
      scene: () => el('sc-clouds') + many('sc-fall sc-snow is-storm', 26) + el('sc-bolt is-1') + el('sc-bolt is-2') + el('sc-flash is-blue'),
      back: () => el('bs-storm'),
    },
    titan: {
      l: 'Más alto que la montaña', mode: 'feet', pose: 'titan',
      scene: () => el('sc-peaks') + many('sc-fall sc-pebble', 10),
      front: () => el('bs-clouds'),
    },
    ysera: {
      l: 'Todo es un sueño', mode: 'float', pose: 'float',
      scene: () => el('sc-dream') + many('sc-rise sc-sparkle', 18, { y: () => 100 }) + many('sc-fall sc-petal is-dream', 10),
      back: () => el('bs-aura is-dream'),
    },
    aurelion_sol: {
      l: 'El que forja las estrellas', mode: 'flank', pose: 'float',
      scene: () => many('sc-twinkle sc-star', 30) + el('sc-constellation') + many('sc-comet', 3, { y: (k) => 6 + k * 14, x: (k) => 20 + k * 30 }),
      back: () => el('bs-forge'),
    },
    alamuerte: {
      l: 'La tierra se parte', mode: 'float', pose: 'giant',
      scene: () => many('sc-crack is-lava', 6, { x: (k) => 2 + k * 16, y: (k) => 10 + (k % 3) * 40 }) + el('sc-smoke') + many('sc-rise sc-ember', 20, { y: () => 100 }),
      back: () => el('bs-molten'),
    },
    devorador: {
      l: 'Ya se comió otros mundos', mode: 'float', pose: 'giant',
      scene: () => el('sc-planet') + el('sc-vortex') + many('sc-drain', 14),
    },
    dios: {
      l: 'Brilla como el sol del mediodía', mode: 'float', pose: 'float',
      scene: () => el('sc-heaven') + many('sc-fall sc-feather', 10) + el('sc-cloudfloor'),
      back: () => el('bs-rays') + el('bs-halo'),
    },
    // v3.209.0: los siete pecados, cada uno en su círculo (fondos del Infierno)
    pecado_lujuria: {
      l: 'Segundo círculo · el viento que no para', mode: 'float', pose: 'cape',
      scene: () => el('sc-mist is-red') + many('sc-rise sc-ember', 12, { y: () => 100 }),
    },
    pecado_gula: {
      l: 'Tercer círculo · nunca se llena', mode: 'feet', pose: 'giant',
      scene: () => many('sc-fall sc-dust', 16) + el('sc-mist is-green'),
    },
    pecado_avaricia: {
      l: 'Cuarto círculo · todo el oro es poco', mode: 'feet', pose: 'throne',
      scene: () => many('sc-twinkle sc-sparkle', 12, { y: (k) => 40 + Math.round(rnd(k, 3) * 50) }) + many('sc-rise sc-ember', 8, { y: () => 100 }),
      back: () => el('bs-throne'),
    },
    pecado_ira: {
      l: 'Quinto círculo · la laguna que hierve', mode: 'feet', pose: 'giant',
      scene: () => many('sc-rise sc-ember', 24, { y: () => 100 }) + many('sc-fall sc-ash', 10),
      back: () => el('bs-quake'),
    },
    pecado_pereza: {
      l: 'Sexto círculo · la niebla que da sueño', mode: 'feet', pose: 'giant',
      scene: () => el('sc-mist') + many('sc-fall sc-dust', 10),
    },
    pecado_envidia: {
      l: 'Séptimo círculo · el muro de los ojos cosidos', mode: 'ghost', pose: 'cape',
      scene: () => el('sc-mist is-green') + many('sc-twinkle sc-sparkle', 8, { y: (k) => 8 + Math.round(rnd(k, 3) * 40) }),
    },
    pecado_soberbia: {
      l: 'Octavo círculo · más alto que el cielo', mode: 'feet', pose: 'throne',
      scene: () => el('sc-pillar is-l') + el('sc-pillar is-r') + many('sc-rise sc-ember', 16, { y: () => 100 }),
      back: () => el('bs-throne'),
    },
    satanas: {
      l: 'Desde su trono de huesos', mode: 'feet', pose: 'throne',
      scene: () => el('sc-hellgate') + el('sc-pillar is-l') + el('sc-pillar is-r') + many('sc-rise sc-ember', 20, { y: () => 100 }),
      back: () => el('bs-throne is-bone') + el('bs-seal is-under'),
    },
    // v3.38: los jefes de las grietas
    tirano_rey: {
      l: 'El rey de todos los lagartos', mode: 'feet', pose: 'giant',
      scene: () => many('sc-fall sc-leaf', 12) + many('sc-rise sc-spark', 8, { y: () => 90 }),
    },
    // v3.81: los reyes de la Isla Calavera
    gorrak: {
      l: 'El rey de la isla', mode: 'feet', pose: 'giant',
      scene: () => many('sc-fall sc-leaf', 14) + many('sc-rise sc-dust', 8, { y: () => 95 }),
    },
    tsunagor: {
      l: 'Despierta el Rey del Abismo', mode: 'feet', pose: 'giant',
      scene: () => many('sc-fall sc-drop', 16) + many('sc-rise sc-spark', 12, { y: () => 90 }),
    },
    // v3.184.0: los tres señores del Vacío (el fondo ya es el dibujo de su guarida)
    tejedora_vacio: {
      l: 'Lo que teje, el mundo lo olvida', mode: 'hang', pose: 'hang',
      scene: () => many('sc-twinkle sc-star', 12, { y: (k) => 6 + Math.round(rnd(k, 5) * 40) }) + many('sc-fall sc-dust', 8),
      back: () => el('bs-thread'),
    },
    ommoth: {
      l: 'Tiene hambre desde antes de los mares', mode: 'feet', pose: 'giant',
      scene: () => many('sc-twinkle sc-eye', 7, { x: (k) => (k % 2 ? 70 : 6) + Math.round(rnd(k, 1) * 24), y: (k) => 10 + Math.round(rnd(k, 8) * 40) }) + many('sc-rise sc-bubble', 12, { y: () => 100 }),
    },
    primer_silencio: {
      l: 'Antes de todo, había silencio', mode: 'float', pose: 'float',
      scene: () => el('sc-vortex') + many('sc-drain', 12) + many('sc-twinkle sc-star', 10, { y: (k) => 4 + Math.round(rnd(k, 6) * 30) }),
    },
    // v3.190.0: los tres del Reino de Nácar (el fondo ya es el dibujo de su guarida)
    bastiron: {
      l: 'Lleva mil años con la torre a cuestas', mode: 'feet', pose: 'giant',
      scene: () => many('sc-rise sc-bubble', 14, { y: () => 100 }) + many('sc-fall sc-dust', 8),
    },
    reina_ahogada: {
      l: 'Canta para que bajes con ella', mode: 'float', pose: 'float',
      scene: () => many('sc-rise sc-bubble', 16, { y: () => 100 }) + many('sc-twinkle sc-star', 8, { y: (k) => 6 + Math.round(rnd(k, 3) * 40) }),
    },
    thalvorn: {
      l: 'La tinta despierta', mode: 'feet', pose: 'giant',
      scene: () => el('sc-vortex') + many('sc-drain', 10) + many('sc-rise sc-bubble', 12, { y: () => 100 }),
    },
    // v3.190.0: los tres del Jardín de los Titanes (el fondo ya es el dibujo de su guarida)
    reina_roja: {
      l: 'Mil hijas le obedecen', mode: 'feet', pose: 'giant',
      scene: () => many('sc-egg', 7, { y: (k) => 74 + Math.round(rnd(k, 9) * 14), x: (k) => (k < 4 ? 4 + k * 7 : 70 + k * 4) }) + many('sc-fall sc-dust', 14),
    },
    morgru: {
      l: 'El agua es suya', mode: 'feet', pose: 'giant',
      scene: () => many('sc-rise sc-bubble is-green', 14, { y: () => 100 }) + many('sc-twinkle sc-firefly', 10, { y: (k) => 20 + Math.round(rnd(k, 3) * 40) }) + el('sc-mist is-green'),
    },
    bramor: {
      l: 'El jardinero más viejo del mundo', mode: 'feet', pose: 'giant',
      scene: () => many('sc-fall sc-petal', 18) + many('sc-fall sc-leaf', 10) + many('sc-fall sc-pebble', 6),
      back: () => el('bs-quake'),
    },
    // v3.193.0: los seis del norte antiguo (el fondo ya es el dibujo de su guarida)
    hrimgar: {
      l: 'El rey de los jötnar', mode: 'feet', pose: 'giant',
      scene: () => many('sc-fall sc-snow', 22) + el('sc-mist'),
    },
    sinmara: {
      l: 'Guarda la espada de fuego', mode: 'feet', pose: 'giant',
      scene: () => many('sc-rise sc-ember', 18, { y: () => 100 }) + many('sc-fall sc-dust', 8),
    },
    nidhogg: {
      l: 'Roe la raíz del mundo', mode: 'feet', pose: 'giant',
      scene: () => many('sc-rise sc-bubble is-green', 12, { y: () => 100 }) + el('sc-mist is-green') + many('sc-fall sc-dust', 8),
    },
    fenrir: {
      l: 'Rompió sus cadenas', mode: 'feet', pose: 'giant',
      scene: () => many('sc-fall sc-snow', 14) + many('sc-twinkle sc-firefly', 6, { y: (k) => 10 + Math.round(rnd(k, 5) * 30) }),
      back: () => el('bs-quake'),
    },
    jormungandr: {
      l: 'Rodea todos los mundos', mode: 'feet', pose: 'giant',
      scene: () => many('sc-rise sc-bubble', 14, { y: () => 100 }) + el('sc-mist'),
    },
    surtr: {
      l: 'La espada que brilla más que el sol', mode: 'feet', pose: 'giant',
      scene: () => many('sc-rise sc-ember', 24, { y: () => 100 }) + many('sc-fall sc-ash', 10),
      back: () => el('bs-quake'),
    },
    // v3.207.0: los ocho que se sumaron en Asgard (el fondo es el dibujo de un lugar del norte)
    ratatoskr: {
      l: 'Corre del fondo a la copa del fresno', mode: 'feet', pose: 'giant',
      scene: () => many('sc-fall sc-leaf', 16) + many('sc-twinkle sc-firefly', 6, { y: (k) => 10 + Math.round(rnd(k, 5) * 30) }),
    },
    heimdall: {
      l: 'Oye crecer la hierba', mode: 'feet', pose: 'giant',
      scene: () => many('sc-twinkle sc-sparkle', 12, { y: (k) => 6 + Math.round(rnd(k, 3) * 40) }) + el('sc-mist'),
    },
    freyr: {
      l: 'El señor de la cosecha', mode: 'feet', pose: 'giant',
      scene: () => many('sc-fall sc-leaf', 14) + many('sc-twinkle sc-firefly', 8, { y: (k) => 10 + Math.round(rnd(k, 5) * 30) }),
    },
    rey_alfheim: {
      l: 'Toda la luz de las torres en su cetro', mode: 'float', pose: 'cape',
      scene: () => many('sc-twinkle sc-sparkle', 16, { y: (k) => 6 + Math.round(rnd(k, 3) * 44) }),
    },
    reina_valquirias: {
      l: 'Elige a los caídos', mode: 'float', pose: 'cape',
      scene: () => many('sc-fall sc-snow', 10) + many('sc-twinkle sc-sparkle', 8, { y: (k) => 8 + Math.round(rnd(k, 3) * 40) }),
    },
    sindri: {
      l: 'El mejor herrero de los enanos', mode: 'feet', pose: 'giant',
      scene: () => many('sc-rise sc-ember', 20, { y: () => 100 }) + many('sc-fall sc-dust', 8),
      back: () => el('bs-quake'),
    },
    tres_nornas: {
      l: 'Tejen lo que fue, lo que es y lo que será', mode: 'ghost', pose: 'cape',
      scene: () => el('sc-mist') + many('sc-twinkle sc-sparkle', 10, { y: (k) => 8 + Math.round(rnd(k, 3) * 40) }),
    },
    odin: {
      l: 'El Padre de Todos', mode: 'feet', pose: 'throne',
      scene: () => many('sc-twinkle sc-sparkle', 10, { y: (k) => 6 + Math.round(rnd(k, 3) * 40) }) + many('sc-fall sc-dust', 8),
      back: () => el('bs-throne'),
    },
    // v3.198.0: los cuatro de Camelot (el fondo ya es el dibujo de su guarida)
    caballero_verde: {
      l: 'Un golpe por otro golpe', mode: 'feet', pose: 'giant',
      scene: () => many('sc-fall sc-snow', 12) + many('sc-fall sc-leaf', 10) + el('sc-mist'),
    },
    dragon_vortigern: {
      l: 'Lo despertaron de cien años de sueño', mode: 'feet', pose: 'giant',
      scene: () => many('sc-rise sc-ember', 20, { y: () => 100 }) + many('sc-fall sc-dust', 8),
      back: () => el('bs-quake'),
    },
    morgana: {
      l: 'La mejor alumna de Merlín', mode: 'float', pose: 'cape',
      scene: () => el('sc-mist is-green') + many('sc-twinkle sc-sparkle', 10, { y: (k) => 8 + Math.round(rnd(k, 3) * 40) }),
    },
    mordred: {
      l: 'Con la corona del rey sobre el yelmo', mode: 'feet', pose: 'giant',
      scene: () => many('sc-rise sc-ember', 12, { y: () => 100 }) + many('sc-fall sc-ash', 12),
    },
    // v3.192.0: los tres del Otro Lado (el fondo ya es el dibujo de su guarida)
    narvex: {
      l: 'Se lleva tu cara de recuerdo', mode: 'float', pose: 'cape',
      scene: () => el('sc-candles is-l') + el('sc-candles is-r') + many('sc-fall sc-dust', 10) + many('sc-twinkle sc-sparkle', 8, { y: (k) => 8 + Math.round(rnd(k, 3) * 40) }),
    },
    vitrea: {
      l: 'Lo que nada atrás de ella se congela', mode: 'feet', pose: 'giant',
      scene: () => el('sc-frost') + many('sc-fall sc-snow', 18) + many('sc-twinkle sc-sparkle', 10, { y: (k) => 10 + Math.round(rnd(k, 5) * 50) }),
    },
    reina_reves: {
      l: 'Del otro lado, todo es suyo', mode: 'float', pose: 'float',
      scene: () => el('sc-moon') + many('sc-twinkle sc-sparkle', 14, { y: (k) => 4 + Math.round(rnd(k, 9) * 40) }) + many('sc-fall sc-petal', 10),
    },
    omega: {
      l: 'Piensa por todas las máquinas', mode: 'float', pose: 'float',
      scene: () => el('sc-alarm') + many('sc-twinkle sc-firefly', 10, { y: (k) => 10 + Math.round(rnd(k, 7) * 60) }),
    },
    // v3.213.0: los jefes de los sectores del Espacio
    reina_enjambre: {
      l: 'La madre de la Infestación', mode: 'feet', pose: 'giant',
      scene: () => el('sc-mist is-green') + many('sc-egg', 7, { y: (k) => 8 + Math.round(rnd(k, 3) * 30) }) + many('sc-rise sc-ember', 10, { y: () => 100 }),
    },
    cazador_primordial: {
      l: 'Vos sos la presa', mode: 'feet', pose: 'cape',
      scene: () => el('sc-mist is-red') + many('sc-fall sc-dust', 12),
    },
    emperador_marciano: {
      l: 'El señor de Marte', mode: 'feet', pose: 'throne',
      scene: () => el('sc-planet') + many('sc-fall sc-dust', 12),
      back: () => el('bs-throne'),
    },
    ojo_universo: {
      l: 'Al borde de todo', mode: 'float', pose: 'giant',
      scene: () => el('sc-vortex') + many('sc-twinkle sc-sparkle', 12, { y: (k) => 6 + Math.round(rnd(k, 3) * 60) }),
    },
    mente_colmena: {
      l: 'Ahora piensa por vos', mode: 'flank', pose: 'tank',
      scene: () => el('sc-lab') + many('sc-wave-psi', 3) + el('sc-alarm'),
      back: () => el('bs-tank'),
      front: () => el('bs-glass') + many('bs-bubble', 8, { y: () => 100 }),
    },
  };

  /** El jefe de la pelea que tiene escena (uno solo; el Kraken tiene la suya). */
  function bossOf(c) {
    if (!c || !c.enemies) return null;
    const bosses = c.enemies.filter((e) => e.category === 'boss');
    if (bosses.length !== 1) return null;
    const b = bosses[0];
    const id = b.enemyId || b.id;
    return STAGES[id] ? { boss: b, id, st: STAGES[id] } : null;
  }

  /** Clases de la arena: stage-<id>, si está furioso, si le queda poca vida. */
  function arenaCls(c, hp) {
    const s = bossOf(c);
    if (!s) return '';
    const b = s.boss;
    const h = hp != null ? hp : b.hp;
    const low = h > 0 && h <= b.maxHp * 0.25;
    return `has-scene stage-${s.id} mode-${s.st.mode} ${b.enraged ? 'is-raged' : ''} ${low ? 'is-low' : ''} ${h <= 0 ? 'is-down' : ''}`;
  }
  function sceneHtml(c) {
    const s = bossOf(c);
    if (!s) return '';
    return `<div class="cb-scene" aria-hidden="true">${s.st.scene ? s.st.scene(s.boss) : ''}</div>`;
  }
  /** Lo que va pegado al dibujo del jefe (atrás y adelante). */
  function propsOf(c, e) {
    const s = bossOf(c);
    if (!s || s.boss !== e) return '';
    const back = s.st.back ? `<span class="bs-back" aria-hidden="true">${s.st.back(e)}</span>` : '';
    const front = s.st.front ? `<span class="bs-front" aria-hidden="true">${s.st.front(e)}</span>` : '';
    return back + front;
  }
  const leftN = {}; // v3.70.0: cuántas criaturas van a la izquierda de la tarjeta del jefe, por pelea
  /** Clases de las tarjetas: el jefe y sus criaturas (izquierda/derecha, según el lugar). */
  function unitCls(c, e) {
    const s = bossOf(c);
    if (!s) return '';
    if (e === s.boss) return ` is-stage-boss pose-${s.st.pose}`;
    const others = c.enemies.filter((x) => x !== s.boss);
    const j = others.indexOf(e);
    // v3.70.0: con el jefe parado en el piso, su tarjeta va debajo de él: tantas criaturas a su izquierda
    // como hagan falta para que la tarjeta quede lo más al medio posible de la fila (los héroes van a la izquierda)
    // (ground() lo mide de verdad y lo guarda en leftN)
    let nLeft = leftN[c.id];
    if (nLeft == null) {
      const heroes = (c.initiative || []).filter((x) => x.kind === 'player' || x.kind === 'pet').length || 1;
      nLeft = Math.round((others.length + heroes) / 2 - heroes);
    }
    nLeft = Math.max(0, Math.min(others.length, nLeft));
    return ` is-minion ${j % 2 === 0 ? 'm-left' : 'm-right'} m-${j} ${j < nLeft ? 'g-left' : 'g-right'}`;
  }

  // ---------- la presentación al empezar ----------
  const introDone = new Set();
  function intro(c, host) {
    const s = bossOf(c);
    if (!s || !host || introDone.has(c.id)) return;
    introDone.add(c.id);
    if (c.round > 1) return;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const box = document.createElement('div');
    box.className = `cb-boss-intro stage-${s.id}`;
    box.setAttribute('role', 'presentation');
    box.innerHTML = `
      <div class="bi-band">
        <span class="bi-kicker">Jefe · Nivel ${s.boss.tier || ''}</span>
        <strong class="bi-name">${esc(s.boss.name || s.boss.displayName)}</strong>
        <span class="bi-line">${esc(s.st.l || '')}</span>
      </div>`;
    host.appendChild(box);
    const close = () => { box.classList.add('is-out'); setTimeout(() => box.remove(), 420); };
    box.addEventListener('click', close);
    setTimeout(close, reduce ? 1400 : 2600);
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  /** Para que lo que se mueve en el fondo no vuelva a empezar cada vez que se redibuja la arena. */
  const t0 = {};
  function keepTime(c, arenaEl) {
    if (!c || !arenaEl) return;
    if (!t0[c.id]) t0[c.id] = performance.now();
    arenaEl.style.setProperty('--t', `${-Math.round(performance.now() - t0[c.id])}ms`);
  }

  /**
   * v3.54.2: con la arena llena (el jefe solo arriba), el jefe quedaba flotando en el cielo del fondo.
   * Ahora se para en el piso del dibujo (donde empieza el suelo, al medio, delante del torii, del trono…),
   * v3.58.3: la tarjeta (vida) del jefe va abajo, en la fila de todos (v3.70.0: debajo de él, al medio de la fila). El fondo es de 320x128 con el piso en el 78 y se agranda "cover" desde abajo.
   */
  const NO_GROUND = { hang: 1 }; // la Reina araña sigue colgando del techo
  function ground(c, arenaEl) {
    if (!arenaEl) return;
    const s = bossOf(c);
    const boss = arenaEl.querySelector('.cb-unit.is-stage-boss');
    const on = !!(s && boss && arenaEl.classList.contains('is-stacked') && !NO_GROUND[s.st.pose]);
    arenaEl.classList.toggle('is-grounded', on);
    if (!on) return;
    const aw = arenaEl.clientWidth;
    const ah = arenaEl.clientHeight;
    const box = arenaEl.getBoundingClientRect();
    const bg = arenaEl.querySelector('.cb-bgart');
    const k = Math.max(aw / 320, ah / 128);
    const floor = bg ? ah - (128 - 80) * k : ah * 0.6;
    // lo más alto de los de abajo (dados y chapitas incluidos): el jefe no los pisa
    let rowTop = ah;
    for (const u of arenaEl.querySelectorAll('.cb-side .cb-unit:not(.is-stage-boss)')) {
      if (!u.offsetParent) continue;
      const sp = u.querySelector('.cb-sprite > .px-sprite') || u;
      rowTop = Math.min(rowTop, sp.getBoundingClientRect().top - box.top);
    }
    const feet = Math.round(Math.min(floor, rowTop + 26));
    const size = Math.max(96, Math.min(256, Math.floor((feet - 18) / 32) * 32));
    // v3.70.0: el dibujo justo arriba de su tarjeta; la tarjeta, lo más al medio posible de la fila
    // (se prueba cuántas criaturas poner a su izquierda y se queda la que deja la tarjeta más al centro)
    const plate = boss.querySelector('.cb-plate') || boss;
    const minions = [...arenaEl.querySelectorAll('.cb-unit.is-minion')];
    const place = (n) => minions.forEach((m, i) => { m.classList.toggle('g-left', i < n); m.classList.toggle('g-right', i >= n); });
    const off = () => { const r = plate.getBoundingClientRect(); return Math.abs(r.left - box.left + r.width / 2 - aw / 2); };
    let best = leftN[c.id] != null ? leftN[c.id] : minions.filter((m) => m.classList.contains('g-left')).length;
    place(best);
    let bestOff = off();
    for (let n = 0; n <= minions.length; n++) {
      if (n === best) continue;
      place(n);
      const o = off();
      if (o < bestOff - 4) { best = n; bestOff = o; }
    }
    place(best);
    leftN[c.id] = best;
    const pb = plate.getBoundingClientRect();
    let left = Math.round(pb.left - box.left + pb.width / 2 - size / 2);
    left = Math.max(8, Math.min(left, aw - size - 8));
    // se ubica contra lo que lo contiene (la tarjeta del jefe), no contra la arena
    const sprite = boss.querySelector('.cb-sprite');
    const op = (sprite && sprite.offsetParent) || boss;
    const ob = op.getBoundingClientRect();
    const dx = Math.round(ob.left - box.left + op.clientLeft);
    const dy = Math.round(ob.top - box.top + op.clientTop);
    arenaEl.style.setProperty('--gb-size', `${size}px`);
    arenaEl.style.setProperty('--gb-left', `${left - dx}px`);
    arenaEl.style.setProperty('--gb-top', `${feet - size - dy}px`);
  }

  A.BossStage = { STAGES, bossOf, arenaCls, sceneHtml, propsOf, unitCls, intro, keepTime, ground };
})();
