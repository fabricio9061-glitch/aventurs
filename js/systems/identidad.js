/* ============================================================
   Aventurs — Identidad de las criaturas (v3.95.0)

   Antes muchas habilidades se llamaban distinto pero hacían lo mismo
   (diez "perdés tu próximo turno", cuatro escudos iguales...) y los 31 jefes
   tenían la misma Furia de jefe. Acá vive lo que hace que cada una se sienta suya:

     1. Jefes: con la mitad de la vida, cada jefe saca su truco propio (PHASE),
        en vez de la Furia de jefe de todos.
     2. Habilidades parecidas: cada nombre con su efecto propio (TWEAKS + los
        "extra" que se resuelven en afterHit / afterDebuff / afterArea / onHurt).
     3. Rasgo de familia: algo chico que tienen todas las de una familia
        (FAMILY), y que se ve en su tarjeta como una pasiva más.
     4. Especies: las que eran copia de otra tienen algo suyo (SPECIES_LIB y los
        datos en js/data).

   Reglas de Anibal que se respetan: nada con tope de acumulación, nada que
   pegue más por ronda que pasa, no se cambian nombres.

   skills.js, combat-*.js llaman a estas funciones si A.Ident existe.
   ============================================================ */

(function (A) {
  'use strict';

  const S = () => A.Skills;
  const kit = () => (A.Combat && A.Combat.kit) || null;
  const C = () => (A._pelea = A._pelea || {});
  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  const pick = (arr) => (Array.isArray(arr) ? arr[Math.floor(Math.random() * arr.length)] : arr);
  const isPet = (x) => !!(x && x.species && !x.instanceId);
  const effOf = (u, type) => ((u && u.effects) || []).find((e) => e.type === type) || null;
  const famOf = (x) => {
    if (!x) return null;
    const d = A.Data && A.Data.getById ? A.Data.getById('enemies', x.species || x.id) : null;
    const f = (Array.isArray(x.family) && x.family.length ? x.family : d && d.family) || [];
    return f[0] || null;
  };
  const say = (x, text, tone) => ({ text: S().fill(text, x), tone: tone || 'bad' });
  const note = (x, text, sayText, skill, tone) => {
    const k = kit();
    if (!k) return;
    k.log('enemy', { text, fx: { kind: 'note', actor: k.fxKey(x), skill: skill || undefined }, say: say(x, sayText, tone) });
  };

  // ============================================================
  // 3. Rasgo de cada familia (la primera de su lista)
  // ============================================================
  const FAMILY = {
    beast: 'olfato', undead: 'no_descansa', construct: 'sobrecalentado', dragon: 'toma_aire', demon: 'pacto_demonio',
    insect: 'enjambre', marine: 'marea', celestial: 'martirio', spirit: 'frio_tumba', plant: 'raices',
    elemental: 'inestable', aberration: 'mente_rota', humanoid: 'formacion', reptile: 'muda', fey: 'travesura', giant: 'mole',
  };

  const FAMILY_LIB = {
    olfato: { kind: 'passive', family: true, name: 'Olfato de bestia', icon: 'paw', text: 'Huele la sangre: +1 de precisión contra el que está sangrando.' },
    no_descansa: { kind: 'passive', family: true, name: 'No descansa', icon: 'skull', text: 'Cuando cae, a veces (1 de cada 4) se vuelve a armar con un cuarto de la vida; la vez siguiente, con un octavo. El fuego y los críticos no lo dejan levantarse.', reviveSay: '¡Los huesos de {e} se vuelven a juntar! Se levanta con {n} de vida.' },
    sobrecalentado: { kind: 'passive', family: true, name: 'Se recalienta', icon: 'gear', text: 'Después de usar una habilidad queda echando humo: −2 de defensa hasta después de su próximo turno.' },
    toma_aire: { kind: 'passive', family: true, name: 'Toma aire', icon: 'breath', text: 'Antes de un aliento toma aire (se ve venir): ese turno ataca normal y el siguiente suelta el aliento un 30% más fuerte. Cubrite.' },
    pacto_demonio: { kind: 'passive', family: true, name: 'Precio de sangre', icon: 'bleed', text: 'A veces (1 de cada 3 ataques normales) se abre una herida propia para pegar con todo: pierde un poco de vida y el golpe hace 40% más.' },
    enjambre: { kind: 'passive', family: true, name: 'Enjambre', icon: 'skulls', text: 'Cada vez que cae un insecto de su lado, las que quedan se alteran: 10% más de daño por cada uno que cayó.' },
    marea: { kind: 'passive', family: true, name: 'Marea', icon: 'biome-abyss', text: 'Cada tres rondas sube la marea: esa ronda tiene +2 de precisión y +2 de defensa.' },
    martirio: { kind: 'passive', family: true, name: 'Martirio', icon: 'heal', text: 'Si cae, su luz enciende a los suyos: pegan con +1 de precisión y +1 de daño por 2 turnos.' },
    frio_tumba: { kind: 'passive', family: true, name: 'Frío de tumba', icon: 'cold', text: 'Sus golpes traen el frío del más allá: 1 de cada 5 te congela (−2 de defensa y −1 de precisión).' },
    raices: { kind: 'passive', family: true, name: 'Raíces', icon: 'shield', text: 'Está plantada: no se la puede tirar al suelo ni agarrar, y tiene +1 de armadura.', immune: ['prone', 'grab'] },
    inestable: { kind: 'passive', family: true, name: 'Inestable', icon: 'spark', text: 'Un crítico lo hace estallar un poco: el que se lo dio recibe su elemento (fuego, frío o una descarga).' },
    mente_rota: { kind: 'passive', family: true, name: 'Mente rota', icon: 'warning', text: 'No siente miedo, y lo que te tira a la cabeza cuesta más resistirlo.', immune: ['fear'] },
    formacion: { kind: 'passive', family: true, name: 'Formación', icon: 'shield', text: 'Pelea en fila: +1 de defensa mientras queden por lo menos otros dos de su lado en pie.' },
    muda: { kind: 'passive', family: true, name: 'Muda de piel', icon: 'heart', text: 'La primera vez que queda con la mitad de la vida cambia la piel: se le van todos los efectos y recupera un poco.' },
    travesura: { kind: 'passive', family: true, name: 'Travesura', icon: 'stars', text: 'Cuando la golpeás, a veces (1 de cada 4) salta a un costado riéndose: +2 de defensa hasta su próximo turno.' },
    mole: { kind: 'passive', family: true, name: 'Mole', icon: 'arrow-down', text: 'Al que está en el suelo lo aplasta: 30% más de daño contra el derribado.' },
  };

  // ============================================================
  // 4. Habilidades propias de especies que eran copia de otra
  // ============================================================
  const SPECIES_LIB = {
    // v3.152.0: Cthulhu (Anibal: "fue extremadamente fácil", en grupo): un golpe a todos
    tentaculos_rlyeh: {
      kind: 'active', name: "Tentáculos de R'lyeh", icon: 'grab', act: 'quake', cd: 4, mult: 0.8, save: 'fuerza', status: 'grab', turns: 2,
      text: 'Azota a todos con sus tentáculos: el que no lo resiste recibe el golpe entero y queda atrapado (no puede huir y le cuesta pegar); el que lo resiste se zafa sin daño.',
      use: ['{E} hunde los tentáculos en el agua y salen de golpe alrededor de todos.'],
      fail: 'Un tentáculo te enrolla y te aprieta: {d} de daño.', resist: 'Cortás el agua de un tajo y el tentáculo pasa de largo.',
      pet: 'Un tentáculo enrolla a {p}: {d} de daño.',
    },
    carronero: { kind: 'passive', name: 'Carroñero', icon: 'skull', text: '+2 de precisión contra el que tiene la mitad de la vida o menos.' },
    ojos_noche: { kind: 'passive', name: 'Ojos de la noche', icon: 'eye', text: 'Ve en la oscuridad: no se encandila y tiene +1 de precisión.', immune: ['blind'] },
    rastreo: { kind: 'passive', name: 'Rastreo', icon: 'paw', text: 'No suelta a la presa: +1 de daño contra el que está sangrando o envenenado.' },
    entre_bruma: { kind: 'passive', name: 'Entre la bruma', icon: 'moon', text: 'Se esconde en la niebla: +2 de defensa mientras haya otro de su especie en pie.' },
    gloton: { kind: 'passive', name: 'Glotón', icon: 'heart', text: 'Cuando cae alguien de su lado, se lo come: recupera un quinto de su vida.' },
    ojo_unico: { kind: 'passive', name: 'Un solo ojo', icon: 'eye', text: 'Su único ojo apunta bien (+2 de precisión), pero si lo encandilás queda casi ciego (−4 más).' },
    lamento: {
      kind: 'active', name: 'Lamento', icon: 'skull', act: 'debuff', area: true, cd: 5, save: 'ingenio', status: 'fear', turns: 2,
      text: 'Un lamento de ultratumba a todos: el que no lo resiste se llena de miedo (−2 de precisión y −1 de daño).',
      use: ['{E} abre la boca y sale un lamento que hiela la sangre.'],
      fail: 'El lamento se te mete en los huesos.', resist: 'Te tapás los oídos y el lamento pasa.',
    },
  };

  // ============================================================
  // 2. Habilidades parecidas: cada una con lo suyo (se pisa la biblioteca)
  // ============================================================
  const TWEAKS = {
    // ---- Las que te hacían perder el turno ----
    cabezazo: { extra: 'dazed', text: 'Un cabezazo seco: si no lo resistís, perdés tu próximo turno. Pero queda mareada: −2 de defensa hasta su próximo turno.' },
    paralizar: { onHit: null, extra: 'paralyze', text: 'Te envenena; si ya estabas envenenado y no lo resistís, el veneno te paraliza y perdés tu próximo turno.' },
    calambre: { extra: 'chain', text: 'Una descarga: si no la resistís, perdés tu próximo turno, y salta a tu mascota (también puede perderlo).' },
    chillido: { area: true, dcMod: -1, text: 'Un chillido a todos (más fácil de resistir): el que no lo resiste pierde su próximo turno.' },
    encantar: { extra: 'charm', text: 'Te encanta con la voz: si no lo resistís, perdés tu próximo turno, y tu mascota se queda mirándola (pierde el suyo).' },
    polvo_sueno: { extra: 'sleep', turns: 2, text: 'Un polvo que da sueño: si no lo resistís, te dormís hasta dos turnos. El primer golpe que recibís te despierta, y pega 50% más.' },
    bostezo: { area: true, extra: 'sleep', turns: 1, text: 'Un bostezo que contagia a todos: el que no lo resiste se duerme un turno (el primer golpe lo despierta y pega 50% más).' },
    aliento_sueno: { extra: 'sleep', text: 'Una niebla verde y dulce: daño a todos (con ingenio, la mitad), y el que no la resiste a veces se duerme (el primer golpe lo despierta y pega 50% más).' },
    mirada: { status: 'exposed', turns: 2, extra: 'stone', text: 'Te va volviendo piedra: si no lo resistís (más difícil), te endurecés (menos defensa); si te vuelve a mirar mientras estás duro, perdés tu próximo turno.', fail: 'Se te ponen duras las piernas, como de piedra: te cuesta esquivar.' },
    abduccion: { extra: 'drop', text: 'Un rayo de luz te levanta del suelo: si no lo resistís, perdés tu próximo turno y te suelta de golpe (caés al suelo).' },
    // ---- Las que te dejaban casi ciego ----
    oscuridad: { area: true, text: 'Una nube de oscuridad sobre todos: el que no la resiste casi no acierta.' },
    nube_tinta: { extra: 'inkHide', text: 'Una nube de tinta: si no la resistís, casi no acertás; y ella se esconde en la tinta (+2 de defensa hasta su próximo turno).' },
    tierra_ojos: { extra: 'thenStrike', turns: 1, text: 'Juega sucio: te tira tierra a los ojos (si no lo resistís, casi no acertás un turno) y en el mismo turno te ataca.' },
    destello: { extra: 'flashPet', text: 'Un destello de luz: si no lo resistís, te encandila y casi no acertás; tu mascota también se puede encandilar.' },
    // ---- Las que daban miedo ----
    rugido: { area: true, text: 'Un rugido a todos (vos, tu mascota y tu grupo): el que no lo resiste pega peor (−2 de precisión y −1 de daño).' },
    telepatia: { extra: 'mindDrain', text: 'Te habla dentro de la cabeza: si no lo resistís, te da miedo y te vacía parte del maná.' },
    // ---- Veneno al pegar ----
    infectar: { extra: 'infect', text: 'Si te muerde y no lo resistís, te infecta: veneno, y la herida no cierra bien (te curás la mitad por 2 turnos).' },
    picadura: { extra: 'pump', text: 'Si te pica y no lo resistís, te envenena fuerte; si ya tenías veneno, te mete el doble.' },
    hoja_envenenada: { extra: 'bladeBleed', text: 'Un corte con una hoja untada en veneno: envenena y además te hace sangrar.' },
    // ---- Se curan con lo que pegan ----
    beber_sangre: { onHit: { type: 'bleed', chance: 0.35, turns: 2 }, extra: 'drink', text: 'Si te muerde, se cura todo el daño que te hace (el doble si estás sangrando) y puede hacerte sangrar.' },
    sed_sangre: { text: 'Recupera un cuarto del daño que hace con sus golpes; la mitad si estás sangrando.' },
    // ---- Escudos que se rehacen: cada uno se rompe distinto ----
    escudo_fe: { text: 'Un escudo de luz frena el daño de golpes y hechizos hasta romperse; al romperse, se arrodilla a rezar (+2 de defensa hasta su próximo turno). Se vuelve a formar de a poco (un quinto por turno).' },
    campo_fuerza: { text: 'Un campo que zumba frena el daño de golpes y hechizos hasta romperse; al romperse suelta una descarga contra el que lo rompió. Se vuelve a formar de a poco (un quinto por turno).' },
    escudo_oro: { text: 'Una pared de monedas frena el daño de golpes y hechizos hasta romperse; al romperse, las monedas saltan a la cara del que la rompió (lo pueden encandilar). Se vuelve a formar de a poco.' },
    escudo_tormenta: { text: 'Un escudo de rayos frena el daño de golpes y hechizos hasta romperse; al romperse, los rayos les pegan a todos los héroes. Se vuelve a formar de a poco.' },
    // ---- Las que frenaban daño ----
    caparazon: { text: 'Los golpes y los hechizos le hacen un cuarto menos de daño. Pero un crítico lo da vuelta: queda patas arriba (derribado).' },
    gelatinoso: { text: 'Los golpes y los hechizos se hunden en su cuerpo blando y le hacen un cuarto menos de daño (los críticos no). A veces el arma que lo golpea sale carcomida (−2 de armadura).' },
    // ---- Las que esquivaban ----
    ilusion: { text: '1 de cada 5 golpes o hechizos que le iban a acertar le dan a una ilusión (un crítico no). Cuando pasa, su próximo golpe viene de donde no la esperabas: +2 de precisión.' },
    vuelo: { immune: ['prone'], text: '+1 de defensa: cuesta más pegarle. Y como vuela, no se la puede tirar al suelo.' },
    // ---- Las que te tiraban al suelo ----
    ola: { extra: 'douse', text: 'Levanta una ola enorme: si no lo resistís, te arrastra y te tira al suelo. El agua apaga el fuego de los suyos.' },
    rafaga: { extra: 'blowPet', text: 'Bate las alas con fuerza: si no lo resistís, el viento te tira al suelo; a tu mascota la puede revolcar lejos (pierde su turno).' },
    derribo: { extra: 'pounce', text: 'Se te tira encima: si no lo resistís, caés al suelo (−3 de defensa), y su próximo golpe tiene +2 de precisión.' },
    embestida: { extra: 'overrun', text: 'Carga con todo: 50% más de daño y, si no lo resistís, te tira al suelo. Después de la carga queda abierta (−2 de defensa hasta su próximo turno).' },
    // ---- Las que te dejaban curándote la mitad ----
    herida_maldita: { extra: 'cursedBleed', text: 'Un golpe que deja la herida abierta: si no lo resistís, durante 3 turnos te curás la mitad, y la herida sangra.' },
    maldicion_sangre: { extra: 'bloodFeed', text: 'Te maldice la sangre: si no lo resistís, durante 3 turnos te curás la mitad, y ella se alimenta de la maldición (recupera un poco de vida).' },
    // ---- Alientos de hielo ----
    ventisca: { extra: 'whiteout', text: 'Levanta una tormenta de nieve: si lo resistís, recibís la mitad; si no, quedás congelado y a veces la nieve no te deja ver.' },
  };

  // ============================================================
  // 1. Jefes: lo que hace cada uno con la mitad de la vida
  //   mods: lo que queda puesto el resto de la pelea
  //     dmg (× daño) · dodge (esquiva) · lifesteal · def · regen (por turno) · fireHit (chance de prender)
  //     every {n, skill} (cada n turnos usa esa habilidad) · revive (vuelve una vez) · pierce (armadura que ignora)
  //     halfWhileAllies · execute (× contra el que tiene media vida) · vsCold · dread · chain · hive · lastStand
  // ============================================================
  const PHASE = {
    archimago: { name: 'Torre de espejos', text: 'Con la mitad de la vida se llena de reflejos: desde ahí, 2 de cada 10 golpes o hechizos le pegan a un espejo.', mods: { dodge: 0.2 },
      say: '{E} levanta las manos y la sala se llena de espejos: ya no sabés cuál es el de verdad.' },
    lich: { name: 'Filacteria', text: 'Con la mitad de la vida esconde el alma en su filacteria: la primera vez que cae vuelve con un octavo de la vida.', mods: { revive: 0.12 },
      say: '{E} se arranca un pedazo del alma y lo esconde en su filacteria. Se ríe: "No me vas a matar dos veces".' },
    senor_vampiro: { name: 'Festín', text: 'Con la mitad de la vida se deshace en murciélagos y vuelve: desde ahí recupera la mitad del daño que hace.', mods: { lifesteal: 0.5 },
      say: '{E} se deshace en una nube de murciélagos y vuelve a armarse con los colmillos afuera: tiene hambre.' },
    demonio_mayor: { name: 'Pacto infernal', text: 'Con la mitad de la vida quema su propia sangre: pierde un poco de vida cada turno, pero pega 45% más.', mods: { dmg: 1.45, burnSelf: 0.03 },
      say: '{E} se clava las garras en el pecho y su sangre se prende fuego: va a pegar con todo lo que le queda.' },
    hidra: { name: 'Más cabezas', text: 'Con la mitad de la vida le crece una cuarta cabeza, y con un cuarto, una quinta (si no está en llamas). Cada cabeza muerde en cada turno.', mods: { heads: 1 },
      say: 'Del cuello cortado de {e} brota una cabeza nueva. ¡Ahora son cuatro!' },
    balrog: { name: 'Látigo de llamas', text: 'Con la mitad de la vida azota con fuego a todos (si no lo resisten, se prenden) y desde ahí pega 15% más y 6 de cada 10 golpes te prenden fuego.', mods: { fireHit: 0.6, dmg: 1.15 }, start: 'fireAll',
      say: '{E} desenrolla un látigo de llamas y lo hace restallar sobre todos.' },
    kraken: { name: 'Abrazo del abismo', text: 'Con la mitad de la vida intenta atrapar a todos con sus tentáculos y desde ahí pega 15% más.', mods: { dmg: 1.15 }, start: 'grabAll',
      say: 'Los tentáculos de {e} salen del agua por todos lados y buscan a quién apretar.' },
    alamuerte: { name: 'Ruptura', text: 'Con la mitad de la vida se le parte la coraza y por las grietas sale lava: desde ahí sus golpes atraviesan la mitad de tu armadura.', mods: { pierce: 0.5 },
      say: 'Por las grietas de {e} sale lava: sus golpes ahora queman a través del metal.' },
    titan: { name: 'Roca del cielo', text: 'Con la mitad de la vida arranca una roca enorme: la tira al turno siguiente contra todos (se ve venir), y vuelve a hacerlo cada 4 turnos. Desde ahí pega 10% más.', mods: { dmg: 1.1, every: { n: 4, skill: 'roca_titan' } }, windup: 'roca_titan',
      say: '{E} arranca un pedazo de montaña y lo levanta sobre la cabeza. ¡Cubrite!' },
    tarrasca: { name: 'Se encierra', text: 'Con la mitad de la vida se mete en el caparazón: +5 de defensa por 3 turnos y recupera un sexto de la vida. Después sale con 10% más de daño.', mods: { dmg: 1.1 }, start: 'shellUp',
      say: '{E} se encierra en su caparazón como una montaña y empieza a sanar adentro.' },
    leviatan: { name: 'Remolino', text: 'Con la mitad de la vida arma un remolino: pega 20% más y cada 3 turnos levanta una ola gigante.', mods: { dmg: 1.2, every: { n: 3, skill: 'ola' } },
      say: '{E} empieza a nadar en círculos y el agua se vuelve un remolino.' },
    kyubi: { name: 'Despertar', text: 'Con la mitad de la vida despierta de golpe: le brotan las nueve colas.', start: 'nineTails',
      say: '{E} cierra los ojos, y cuando los abre le arden todas las colas.' },
    cthulhu: { name: 'Despierta', text: 'Con la mitad de la vida abre todos los ojos: a todos les muestra el abismo, desde ahí pega 20% más, tocarlo da miedo el doble de seguido y cada 3 turnos azota a todos con sus tentáculos.', mods: { dread: 0.3, dmg: 1.2, every: { n: 3, skill: 'tentaculos_rlyeh' } }, start: 'abyssAll',
      say: '{E} abre todos los ojos al mismo tiempo. El mar se queda quieto.' },
    rey_goblin: { name: '¡Escudos vivos!', text: 'Con la mitad de la vida llama a un goblin más y se esconde detrás: mientras quede alguno de los suyos en pie, recibe la mitad del daño.', mods: { halfWhileAllies: true }, start: 'goblins',
      say: '{E} chifla: "¡Al frente, inútiles!", y se esconde detrás de los suyos.' },
    reina_arana: { name: 'Capullo', text: 'Con la mitad de la vida tira telaraña a todos (el que no lo resiste queda atrapado) y llama a sus crías aunque tenga alguna al lado.', start: 'webAll',
      say: '{E} sube al techo y teje una red sobre toda la cueva.' },
    ent_anciano: { name: 'Raíces profundas', text: 'Con la mitad de la vida hunde las raíces: recupera un poco de vida cada turno mientras no esté en llamas.', mods: { regen: 0.02 },
      say: '{E} hunde las raíces en la tierra y la savia empieza a subirle.' },
    fenix_ancestral: { name: 'Sol naciente', text: 'Con la mitad de la vida estalla en un sol de fuego contra todos, y desde ahí 4 de cada 10 golpes te prenden fuego.', mods: { fireHit: 0.4 }, start: 'sunBurst',
      say: '{E} sube muy alto y se prende como un sol.' },
    rey_escarcha: { name: 'Invierno eterno', text: 'Con la mitad de la vida congela a todos (si no lo resisten) y desde ahí pega 20% más al que está congelado.', mods: { vsCold: 1.2 }, start: 'freezeAll',
      say: '{E} clava la espada en el suelo y todo se cubre de hielo.' },
    golem_primordial: { name: 'Núcleo al rojo', text: 'Con la mitad de la vida se le pone el núcleo al rojo: pega 20% más y tocarlo quema (3 de cada 10 veces).', mods: { dmg: 1.2, burnTouch: 0.3 },
      say: 'El núcleo de {e} se pone al rojo vivo y le sale vapor por las juntas.' },
    reina_sombras: { name: 'Eclipse', text: 'Con la mitad de la vida apaga la luz: todos los que no lo resisten quedan casi ciegos.', start: 'blindAll',
      say: '{E} se traga la luz. Todo se vuelve noche.' },
    devorador: { name: 'Hambre sin fin', text: 'Con la mitad de la vida se come a los suyos y se cura con ellos; desde ahí pega 25% más.', mods: { dmg: 1.25 }, start: 'devour',
      say: '{E} abre una boca que no termina nunca y se traga todo lo que tiene cerca.' },
    dios: { name: 'Gloria', text: 'Con la mitad de la vida brilla como el sol: cada 4 turnos suelta su Gracia del sol sin esperar.', mods: { every: { n: 4, skill: 'gracia_sol' } },
      say: 'Un coro canta desde ninguna parte y la luz alrededor de {e} se vuelve el doble de espesa.' },
    satanas: { name: 'Contrato', text: 'Con la mitad de la vida te hace firmar: al que no lo resiste lo maldice (se cura la mitad), y desde ahí recupera la mitad del daño que hace.', mods: { lifesteal: 0.5 }, start: 'contract',
      say: '{E} saca un pergamino que arde y te lo pone delante. Tu nombre ya está escrito.' },
    mente_colmena: { name: 'Una sola mente', text: 'Con la mitad de la vida piensa con todas las suyas: +1 de precisión por cada una que siga en pie.', mods: { hive: true },
      say: 'Todas las cabezas de la colmena se dan vuelta al mismo tiempo para mirarte.' },
    ysera: { name: 'Sueño profundo', text: 'Con la mitad de la vida sopla su niebla del sueño sobre todos, y vuelve a hacerlo cada 5 turnos.', mods: { every: { n: 5, skill: 'aliento_sueno' } }, start: 'sleepAll',
      say: '{E} canta bajito y todo se vuelve lento y verde.' },
    aurelion_sol: { name: 'Lluvia de estrellas', text: 'Con la mitad de la vida abre el cielo: cada 2 turnos hace caer estrellas.', mods: { every: { n: 2, skill: 'caida_cielo' } },
      say: '{E} abre el cielo como una cortina y detrás hay estrellas cayendo.' },
    volibear: { name: 'Tormenta', text: 'Con la mitad de la vida se carga de rayos: cada golpe que pega salta a otro (un compañero o tu mascota) con un tercio del daño.', mods: { chain: 0.33 },
      say: 'A {e} se le eriza el pelo y los rayos le bajan por los brazos.' },
    tirano_rey: { name: 'Hambre de presa', text: 'Con la mitad de la vida huele la debilidad: contra el que tiene la mitad de la vida o menos, pega 40% más.', mods: { execute: 1.4 },
      say: '{E} baja la cabeza y olfatea: busca al más herido.' },
    omega: { name: 'Protocolo final', text: 'Con la mitad de la vida carga el rayo final: dos turnos después lo dispara mucho más fuerte (se ve venir).', windup: 'rayo_omega', windupTurns: 2,
      say: '{E} dice con voz de metal: "Protocolo final". Algo empieza a cargarse con un zumbido.' },
    // v3.184.0: el Vacío
    tejedora_vacio: { name: 'Tela de nada', text: 'Con la mitad de la vida tira su tela sobre todos (el que no lo resiste queda atrapado) y desde ahí pega 15% más y cada 4 turnos vuelve a tejer.', mods: { dmg: 1.15, every: { n: 4, skill: 'telarana' } }, start: 'webAll',
      say: '{E} sube por sus hilos y empieza a tejer sobre todos.' },
    ommoth: { name: 'Hambre del fondo', text: 'Con la mitad de la vida abre todos sus ojos: desde ahí recupera un tercio del daño que hace y pega 10% más.', mods: { lifesteal: 0.33, dmg: 1.1 },
      say: 'Se abren todos los ojos blancos de {e}, uno detrás del otro.' },
    primer_silencio: { name: 'Silencio absoluto', text: 'Con la mitad de la vida apaga el sonido: a todos les muestra la nada (el que no lo resiste queda maldito), pega 20% más y cada 3 turnos corta la magia.', mods: { dmg: 1.2, every: { n: 3, skill: 'antimagia' } }, start: 'abyssAll',
      say: 'Todo se queda callado. Ni tu respiración se oye. {E} levanta los brazos.' },
    // v3.190.0: el Reino de Nácar
    bastiron: { name: 'Fortaleza cerrada', text: 'Con la mitad de la vida se mete entero en su torre: +5 de defensa por 3 turnos y recupera un sexto de la vida. Después sale con 10% más de daño.', mods: { dmg: 1.1 }, start: 'shellUp',
      say: '{E} mete las patas adentro de la torre y cierra la puerta. Se oye cómo se acomoda.' },
    reina_ahogada: { name: 'Canto de la ahogada', text: 'Con la mitad de la vida canta: a todos los que no lo resisten los duerme, pega 15% más y cada 3 turnos vuelve a encantar a alguien.', mods: { dmg: 1.15, every: { n: 3, skill: 'encantar' } }, start: 'sleepAll',
      say: '{E} abre la boca y sale la canción más linda que escuchaste en tu vida. Se te cierran los ojos.' },
    thalvorn: { name: 'La marea sube', text: 'Con la mitad de la vida se vuelve tinta: a todos los que no lo resisten los deja casi ciegos, recupera un cuarto del daño que hace, pega 15% más y cada 3 turnos levanta una ola.', mods: { dmg: 1.15, lifesteal: 0.25, every: { n: 3, skill: 'ola' } }, start: 'blindAll',
      say: 'El agua alrededor de {e} se pone negra de golpe. Ya no ves ni tus manos.' },
    // v3.190.0: el Jardín de los Titanes
    reina_roja: { name: '¡A la reina!', text: 'Con la mitad de la vida llama a dos hijas aunque ya tenga alguna al lado, y desde ahí pega 10% más y cada 4 turnos escupe ácido.', mods: { dmg: 1.1, every: { n: 4, skill: 'acido' } }, start: 'hiveCall',
      say: '{E} levanta las antenas y chilla: de todos los túneles se oyen patitas.' },
    morgru: { name: 'Croar del pantano', text: 'Con la mitad de la vida infla el buche y croa: una nube de veneno a todos (si no la resisten, se envenenan) y desde ahí recupera un cuarto del daño que hace.', mods: { lifesteal: 0.25 }, start: 'croak',
      say: '{E} infla el buche hasta ponerse redondo como la luna.' },
    bramor: { name: 'Se despierta', text: 'Con la mitad de la vida abre los ojos del todo: ruge (asusta a todos), pega 20% más y cada 4 turnos hace temblar el jardín.', mods: { dmg: 1.2, every: { n: 4, skill: 'terremoto' } }, start: 'roarAll',
      say: 'Los párpados de piedra de {e} se abren del todo. El jardín entero se queda callado.' },
    // v3.193.0: el norte antiguo (Ginnungagap y Asgard)
    hrimgar: { name: 'Invierno eterno', text: 'Con la mitad de la vida congela a todos (si no lo resisten), desde ahí pega 20% más al que está congelado y cada 4 turnos levanta una ventisca.', mods: { vsCold: 1.2, every: { n: 4, skill: 'ventisca' } }, start: 'freezeAll',
      say: '{E} golpea el suelo con el hacha y el glaciar entero cruje.' },
    sinmara: { name: 'La forja al rojo', text: 'Con la mitad de la vida aviva la forja: un látigo de llamas a todos (si no lo esquivan, se queman), pega 15% más y tocarla quema (3 de cada 10 veces).', mods: { dmg: 1.15, burnTouch: 0.3 }, start: 'fireAll',
      say: '{E} sopla la fragua y el aire se pone blanco de calor.' },
    nidhogg: { name: 'La raíz envenenada', text: 'Con la mitad de la vida escupe el veneno de la raíz: a todos los que no lo resisten los envenena, y desde ahí recupera un cuarto del daño que hace.', mods: { lifesteal: 0.25 }, start: 'rootVenom',
      say: '{E} muerde la raíz hasta el fondo y le chorrea savia negra de la boca.' },
    fenrir: { name: 'Sin cadenas', text: 'Con la mitad de la vida aúlla (asusta a todos), pega 20% más y cada 3 turnos barre con las garras.', mods: { dmg: 1.2, every: { n: 3, skill: 'barrido' } }, start: 'roarAll',
      say: '{E} se sacude el último pedazo de cinta y aúlla. Se oye en los nueve mundos.' },
    jormungandr: { name: 'Suelta la cola', text: 'Con la mitad de la vida suelta la cola y aprieta a todos (si no se zafan, quedan atrapados), y desde ahí cada 3 turnos levanta una ola.', mods: { dmg: 1.1, every: { n: 3, skill: 'ola' } }, start: 'coilAll',
      say: '{E} suelta la cola. El mar del mundo se levanta como una pared.' },
    surtr: { name: 'La espada del fin', text: 'Con la mitad de la vida levanta la espada de fuego: todos los que no la esquivan se queman, pega 20% más y 4 de cada 10 golpes te prenden fuego.', mods: { dmg: 1.2, fireHit: 0.4 }, start: 'swordFire',
      say: '{E} levanta la espada y el cielo entero se pone rojo.' },
    // v3.198.0: el Reino de Camelot
    caballero_verde: { name: 'Se vuelve a poner la cabeza', text: 'Con la mitad de la vida levanta su cabeza del piso y se la vuelve a poner: ruge (asusta a todos) y desde ahí recupera un cuarto del daño que hace.', mods: { lifesteal: 0.25 }, start: 'roarAll',
      say: '{E} levanta su propia cabeza del pasto, se la acomoda y se ríe.' },
    dragon_vortigern: { name: 'Despierta del todo', text: 'Con la mitad de la vida escupe fuego a todos (si no lo esquivan, se queman), pega 15% más y 3 de cada 10 golpes te prenden fuego.', mods: { dmg: 1.15, fireHit: 0.3 }, start: 'vortigernFire',
      say: '{E} abre las alas y la caverna entera se pone roja.' },
    morgana: { name: 'Hechizo de Ávalon', text: 'Con la mitad de la vida maldice a todos (el que no lo resiste no se puede curar por 3 turnos), pega 10% más y cada 3 turnos tira una maldición.', mods: { dmg: 1.1, every: { n: 3, skill: 'maldicion' } }, start: 'avalonCurse',
      say: '{E} levanta el báculo y la niebla de Ávalon entra por las ventanas.' },
    mordred: { name: 'La corona robada', text: 'Con la mitad de la vida se acomoda la corona: ruge (asusta a todos), pega 20% más y cada 3 turnos barre con la espada.', mods: { dmg: 1.2, every: { n: 3, skill: 'barrido' } }, start: 'roarAll',
      say: '{E} se acomoda la corona sobre el yelmo. "El rey soy yo."' },
    // v3.192.0: El Otro Lado
    narvex: { name: 'Mil caras', text: 'Con la mitad de la vida se pone todas las máscaras: a todos los encanta (el que no lo resiste pierde su próximo turno), pega 10% más y cada 3 turnos te imita la voz y corta la magia.', mods: { dmg: 1.1, every: { n: 3, skill: 'remedo' } }, start: 'charmAllMirror',
      say: '{E} se saca la cara lisa y se pone una máscara... la tuya.' },
    vitrea: { name: 'Mar congelado', text: 'Con la mitad de la vida congela todo alrededor: a todos les entra el frío (el que no lo resiste queda helado), y desde ahí pega 10% más y recupera un cuarto del daño que hace.', mods: { dmg: 1.1, lifesteal: 0.25 }, start: 'freezeAll',
      say: '{E} se enrosca y el aire se llena de escarcha. Se te pegan las pestañas.' },
    reina_reves: { name: 'Mil espejos', text: 'Con la mitad de la vida se rompe su vestido en mil espejos: a todos los encandila (el que no lo resiste casi no acierta), pega 15% más y cada 3 turnos tira un destello.', mods: { dmg: 1.15, every: { n: 3, skill: 'destello' } }, start: 'blindAll',
      say: 'El vestido de {E} estalla en mil espejitos que giran a tu alrededor. En todos estás vos.' },
    gorrak: { name: 'Golpes en el pecho', text: 'Con la mitad de la vida se golpea el pecho: la primera vez que lo voltean se queda en pie con 1 de vida.', mods: { lastStand: true },
      say: '{E} se golpea el pecho como un tambor de guerra.' },
    tsunagor: { name: 'Marea atómica', text: 'Con la mitad de la vida se le prenden las espinas: pega 10% más y cada 3 turnos suelta su aliento atómico.', mods: { dmg: 1.1, every: { n: 3, skill: 'aliento_atomico' } },
      say: 'Las espinas del lomo de {e} se prenden de azul, una tras otra.' },
  };

  // Habilidades que solo usan las fases (no están en ninguna criatura)
  const PHASE_SKILLS = {
    roca_titan: {
      kind: 'active', name: 'Roca del cielo', icon: 'arrow-down', act: 'quake', cd: 0, mult: 1.6, save: 'agilidad', status: 'prone', turns: 2, hidden: true,
      text: 'Tira una roca enorme contra todos.',
      use: ['{E} suelta la roca. ¡Se viene encima!'],
      fail: 'La roca te aplasta: {d} de daño.', resist: 'Saltás a un costado justo a tiempo.',
      pet: 'La roca alcanza a {p}: {d} de daño.',
    },
    rayo_omega: {
      kind: 'active', name: 'Rayo final', icon: 'spark', act: 'bolt', cd: 0, mult: 1.6, save: 'agilidad', hidden: true,
      text: 'El rayo desintegrador cargado al máximo.',
      bolt: { element: 'shock', status: null, use: '{E} dispara el rayo cargado.', fail: 'El rayo te atraviesa entero: {d} de daño.' },
    },
  };

  // ----- Armar la biblioteca -----
  function install() {
    const LIB = S().LIB;
    for (const [id, t] of Object.entries(TWEAKS)) if (LIB[id]) Object.assign(LIB[id], t);
    Object.assign(LIB, FAMILY_LIB, SPECIES_LIB, PHASE_SKILLS);
    for (const [id, ph] of Object.entries(PHASE)) {
      LIB[`fase_${id}`] = { kind: 'passive', name: ph.name, icon: 'crown', phase: true, text: ph.text };
    }
  }

  // ============================================================
  // Qué habilidades tiene (lo llama Skills.idsOf)
  // ============================================================
  // v3.102.0: rasgos de familia que también funcionan en tu mascota (los demás son solo de salvaje)
  const PET_FAMILY = new Set(['olfato']);
  function ids(x, list) {
    if (!x) return list;
    if (isPet(x)) {
      const tr = FAMILY[famOf(x)];
      return tr && PET_FAMILY.has(tr) && !list.includes(tr) ? list.concat([tr]) : list;
    }
    let out = list;
    const id = x.species || x.id;
    if (PHASE[id] && out.includes('enfurecer')) out = out.map((s) => (s === 'enfurecer' ? `fase_${id}` : s));
    const tr = FAMILY[famOf(x)];
    if (tr && !out.includes(tr)) out = out.concat([tr]);
    return out;
  }

  const phaseOf = (x) => (x && x._phased ? PHASE[x.id] || null : null);
  const mods = (x) => { const ph = phaseOf(x); return (ph && ph.mods) || {}; };
  const has = (x, id) => S().has(x, id);
  const heroUp = (h) => h && h.hp > 0;

  // ============================================================
  // Números (precisión, defensa, armadura, daño)
  // ============================================================
  function statMods(inst, c, out) {
    if (!inst || isPet(inst) || !inst.instanceId) return out;
    const p = A.State.player;
    const others = c && Array.isArray(c.enemies) ? c.enemies.filter((e) => e !== inst && e.hp > 0) : [];
    if (has(inst, 'olfato') && p && effOf(p, 'bleed')) out.attack += 1;
    if (has(inst, 'marea') && c && c.round % 3 === 0) { out.attack += 2; out.defense += 2; }
    if (has(inst, 'formacion') && others.length >= 2) out.defense += 1;
    if (has(inst, 'raices')) out.armor += 1;
    if (has(inst, 'carronero') && p && p.hp <= p.maxHp / 2) out.attack += 2;
    if (has(inst, 'ojos_noche')) out.attack += 1;
    if (has(inst, 'entre_bruma') && others.some((e) => e.id === inst.id)) out.defense += 2;
    if (has(inst, 'ojo_unico')) out.attack += effOf(inst, 'blind') ? -4 : 2;
    if (inst._illusionNext && inst._illusionNext === inst._turns) out.attack += 2;
    if (inst._pounce && inst._pounce === inst._turns) out.attack += 2;
    const m = mods(inst);
    if (m.def) out.defense += m.def;
    if (m.hive) out.attack += others.length;
    return out;
  }

  /** × daño de sus golpes (C._victim = a quién le pega ahora, si se sabe). */
  function dmgMult(x) {
    if (!x || isPet(x)) return 1;
    let m = 1;
    const mm = mods(x);
    if (mm.dmg) m *= mm.dmg;
    if (x._swarm) m *= 1 + 0.1 * x._swarm;
    const v = C()._victim;
    if (v) {
      const hp = v.instanceId ? v.hp : v.species ? v.health : v.hp;
      const max = v.species && !v.instanceId ? v.maxHealth : v.maxHp;
      if (has(x, 'mole') && effOf(v, 'prone')) m *= 1.3;
      if (mm.execute && max > 0 && hp <= max / 2) m *= mm.execute;
      if (mm.vsCold && effOf(v, 'cold')) m *= mm.vsCold;
      if (sleeping(v)) m *= 1.5;
    }
    return m;
  }
  function flatDmg(x) {
    const v = C()._victim;
    if (v && has(x, 'rastreo') && (effOf(v, 'bleed') || effOf(v, 'poison'))) return 1;
    return 0;
  }
  /** v3.102.0: lo que tu mascota conserva de salvaje al pegar (olfato, carroñero, ojos de la noche, rastreo). */
  function petAtk(pet, target) {
    if (!pet || !target) return 0;
    let a = 0;
    if (has(pet, 'olfato') && effOf(target, 'bleed')) a += 1;
    if (has(pet, 'carronero') && target.maxHp > 0 && target.hp <= target.maxHp / 2) a += 2;
    if (has(pet, 'ojos_noche')) a += 1;
    return a;
  }
  function petDmg(pet, target) {
    return pet && target && has(pet, 'rastreo') && (effOf(target, 'bleed') || effOf(target, 'poison')) ? 1 : 0;
  }
  function armorCut(x, armor) {
    const p = mods(x).pierce;
    return p ? Math.max(0, Math.floor(armor * (1 - p))) : armor;
  }
  function lifesteal(x, base) {
    const m = mods(x).lifesteal || 0;
    let ls = Math.max(base, m);
    const v = C()._victim;
    if (has(x, 'sed_sangre') && v && effOf(v, 'bleed')) ls = Math.max(ls, 0.5);
    return ls;
  }
  function regen(x) {
    const r = mods(x).regen;
    if (!r || x.hp <= 0) return 0;
    if (effOf(x, 'fire')) return -1;
    return Math.max(1, Math.round(x.maxHp * r));
  }
  function shieldMult(x) { return mods(x).shieldMult || 1; }

  // ============================================================
  // Esquivar y frenar (cuando lo golpeás)
  // ============================================================
  function dodge(target, r, blow) {
    const d = mods(target).dodge;
    if (!d || r.crit || Math.random() >= d) return null;
    const n = S().noun(target);
    const ph = PHASE[target.id];
    return { skill: `fase_${target.id}`, say: `${cap(blow)} le da a un espejo: ${n} se ríe desde otro lado.`, name: ph ? ph.name : '' };
  }
  function soften(target, dmg) {
    if (!target || !mods(target).halfWhileAllies) return dmg;
    const c = A.State.combat;
    const guards = c ? c.enemies.filter((e) => e !== target && e.hp > 0) : [];
    return guards.length ? Math.max(1, Math.round(dmg / 2)) : dmg;
  }
  function onIllusion(target) { if (target) target._illusionNext = (target._turns || 0) + 1; }

  // ============================================================
  // Sueño (dormido = aturdido que se despierta con un golpe)
  // ============================================================
  function sleeping(u) { const ef = effOf(u, 'stun'); return !!(ef && ef.sleep); }
  function putToSleep(u) { const ef = effOf(u, 'stun'); if (ef) ef.sleep = true; }
  function wake(c, u) {
    if (!u || !sleeping(u)) return;
    u.effects = u.effects.filter((e) => e.type !== 'stun');
    const pl = u === A.State.player;
    const k = kit();
    if (k) k.log('system', { text: pl ? 'Te despertás de golpe.' : `${u.name || 'Tu mascota'} se despierta.`, fx: { kind: 'note' }, say: { text: pl ? 'El golpe te despierta de un sacudón.' : `El golpe despierta a ${S().noun(u)}.`, tone: 'neutral' } });
  }

  // ============================================================
  // Turno de la criatura
  // ============================================================
  /** Antes de elegir: suelta lo que tenía cargado o lo que le toca. Devuelve true si ya actuó. */
  function turnStart(c, x, k) {
    // aliento o golpe cargado (Toma aire, Roca del cielo, Rayo final)
    if (x._windup) {
      const w = x._windup;
      if (w.wait > 1) { w.wait -= 1; note(x, `${x.displayName} sigue cargando.`, '{E} sigue cargando. Falta poco.', w.id); return false; }
      x._windup = null;
      const base = S().get(w.id);
      if (base) {
        const sk = Object.assign({}, base, { mult: (base.mult || 1) * (w.mult || 1) });
        S().act(sk, x);
        afterSkill(sk, x, k);
        return true;
      }
    }
    // fase: cada n turnos (pero si puede salvar a alguien curando, primero cura: el truco espera)
    const ev = mods(x).every;
    if (ev && A.Tactics && A.Tactics.rescue) {
      const ready = (S().idsOf(x) || []).map((id) => S().get(id)).filter((sk) => sk && (sk.act === 'heal' || sk.act === 'healAlly') && !(x._cds && x._cds[sk.id] > 0)).map((sk) => ({ sk, w: 1 }));
      if (ready.length && A.Tactics.rescue(c, x, ready, k)) return false;
    }
    if (ev && x._phaseTurn != null && (x._turns - x._phaseTurn) > 0 && (x._turns - x._phaseTurn) % ev.n === 0) {
      const sk = S().get(ev.skill);
      if (sk) { S().act(sk, x); afterSkill(sk, x, k); return true; }
    }
    return false;
  }

  /** Eligió una habilidad: ¿la hace ya o la carga? Devuelve 'windup' si este turno ataca normal. */
  function beforeSkill(sk, x, k) {
    if (sk.act === 'breath' && has(x, 'toma_aire') && !x._windup) {
      x._windup = { id: sk.id, mult: 1.3, wait: 1 };
      k.log('enemy', {
        text: `${x.displayName} toma aire.`,
        fx: { kind: 'note', actor: k.fxKey(x), skill: 'toma_aire' },
        say: say(x, `{E} se infla y toma aire: el próximo turno suelta ${sk.name.toLowerCase()}. ¡Cubrite!`),
      });
      return 'windup';
    }
    return null;
  }

  /** Ataque normal de un demonio: a veces paga con su sangre. Devuelve true si ya pegó. */
  function plainAttack(c, x, k) {
    if (!has(x, 'pacto_demonio') || x.hp <= 2 || Math.random() >= 0.33) return false;
    const cost = Math.max(1, Math.round(x.maxHp * 0.05));
    x.hp = Math.max(1, x.hp - cost);
    k.log('enemy', {
      text: `${x.displayName} paga ${cost} de vida para pegar más fuerte.`,
      fx: { kind: 'tick', target: k.fxKey(x), amount: cost, effect: 'bleed', skill: 'pacto_demonio' },
      say: say(x, `{E} se abre una herida en el brazo y la sangre le enciende el golpe (pierde ${cost} de vida).`),
    });
    k.strike(x, { mult: 1.4, skill: 'pacto_demonio' });
    return true;
  }

  /** Después de usar una habilidad (Se recalienta). */
  function afterSkill(sk, x, k) {
    if (x.hp > 0 && has(x, 'sobrecalentado') && sk.act !== 'guard') {
      k.status(x, 'exposed', { turns: 1, value: 2, source: 'sobrecalentado', say: say(x, '{E} echa humo: queda más fácil de golpear.', 'good') });
    }
  }

  // ============================================================
  // Lo que deja cada habilidad (los "extra")
  // ============================================================
  function heroPet() { const p = A.State.player; return p && p.pet && p.pet.health > 0 ? p.pet : null; }
  function stunPet(k, x, chance, look) {
    const pet = heroPet();
    if (pet && Math.random() < chance) k.status(pet, 'stun', { turns: 1, value: 1, source: x.id, look });
  }

  /**
   * Golpe que pegó (antes de lo que deja de siempre). Devuelve true si ya resolvió el estado.
   * victim: vos o tu mascota.
   */
  function afterHit(sk, x, k, victim, info) {
    const p = A.State.player;
    const toYou = victim === p;
    const valueFor = S().valueFor;
    switch (sk.extra) {
      case 'paralyze': {
        const was = !!effOf(victim, 'poison');
        if (!toYou) { if (Math.random() < 0.5) k.status(victim, was ? 'stun' : 'poison', { turns: was ? 1 : 3, value: valueFor('poison', x.tier), source: x.id, look: sk.id }); return true; }
        if (k.immune(p, 'poison')) { k.status(p, 'poison', { turns: 3, value: 1, source: x.id }); return true; }
        const ok = k.save(x, 'fuerza', { label: sk.name, resist: sk.resist, fail: was ? sk.fail : 'El veneno te entra en la sangre.' });
        if (!ok) k.status(p, was ? 'stun' : 'poison', { turns: was ? 1 : 3, value: valueFor('poison', x.tier), source: x.id, quiet: true, look: sk.id });
        return true;
      }
      case 'pump': {
        if (effOf(victim, 'poison') && (toYou ? !k.immune(p, 'poison') : true)) {
          const v = valueFor('poison', x.tier, 1);
          if (!toYou || !k.save(x, 'fuerza', { label: sk.name, resist: sk.resist, fail: 'El aguijón bombea más veneno en la herida.' })) {
            k.status(victim, 'poison', { turns: 3, value: v, source: x.id, quiet: toYou, look: sk.id });
            k.status(victim, 'poison', { turns: 3, value: v, source: x.id, quiet: true, look: sk.id });
          }
          return true;
        }
        return false;
      }
      case 'bladeBleed':
        if (Math.random() < 0.5) k.status(victim, 'bleed', { turns: 2, value: valueFor('bleed', x.tier), source: x.id, look: sk.id });
        return false;
      case 'drink': {
        const bleeding = !!effOf(victim, 'bleed');
        if (bleeding && x.hp > 0 && info.dmg > 0) k.healEnemy(x, info.dmg, { say: '{E} bebe tu sangre abierta: recupera {n} de vida más.', skill: sk.id });
        return false;
      }
      default: return false;
    }
  }

  /** Lo que se suma después de que el golpe y su estado se resolvieron. */
  function afterHitLate(sk, x, k, victim) {
    const p = A.State.player;
    switch (sk.extra) {
      case 'dazed': if (x.hp > 0) k.status(x, 'exposed', { turns: 1, value: 2, source: sk.id, say: say(x, '{E} se queda mareada por el cabezazo.', 'good') }); break;
      case 'infect': if (victim === p && effOf(p, 'poison') && !effOf(p, 'noheal')) k.status(p, 'noheal', { turns: 2, value: 1, source: x.id, look: sk.id }); break;
      case 'cursedBleed': if (effOf(victim, 'noheal')) k.status(victim, 'bleed', { turns: 3, value: S().valueFor('bleed', x.tier), source: x.id, look: sk.id }); break;
      case 'pounce': if (effOf(victim, 'prone')) x._pounce = (x._turns || 0) + 1; break;
      case 'overrun': if (x.hp > 0) k.status(x, 'exposed', { turns: 1, value: 2, source: sk.id, say: say(x, 'Después de la carga, {e} queda abierta.', 'good') }); break;
      default: break;
    }
  }

  /** Hechizo sin daño (debuff) a uno: lo que se suma. ok = lo resististe. */
  function afterDebuff(sk, x, k, ok) {
    const p = A.State.player;
    switch (sk.extra) {
      case 'chain':
        if (!ok) stunPet(k, x, 0.5, sk.id);
        break;
      case 'charm':
        if (!ok) stunPet(k, x, 1, sk.id);
        break;
      case 'sleep':
        if (!ok) putToSleep(p);
        break;
      case 'stone':
        // la primera mirada te endurece; si ya estabas duro, quedás de piedra
        break;
      case 'drop':
        if (!ok) k.status(p, 'prone', { turns: 2, value: 3, source: x.id, look: sk.id });
        break;
      case 'inkHide':
        A.Balance.stackEffect(x, 'guard', 1, 2, sk.id);
        k.log('enemy', { text: `${x.displayName} se esconde en la tinta (+2 de defensa).`, fx: { kind: 'status', target: k.fxKey(x), effect: 'guard', skill: sk.id }, say: say(x, '{E} se pierde en su propia tinta.') });
        break;
      case 'thenStrike':
        if (p.hp > 0 && x.hp > 0) k.strike(x, { skill: sk.id });
        break;
      case 'flashPet': {
        const pet = heroPet();
        if (pet && Math.random() < 0.5) k.status(pet, 'blind', { turns: 2, value: 1, source: x.id, look: sk.id });
        break;
      }
      case 'mindDrain':
        if (!ok && p.hasMagic && p.mana > 0) {
          const n = Math.min(p.mana, Math.max(1, Math.round(p.maxMana * 0.08)));
          A.State.setMana(p.mana - n);
          k.log('enemy', { text: `${x.displayName} te vacía ${n} de maná.`, fx: { kind: 'note', actor: k.fxKey(x), skill: sk.id }, say: say(x, `La voz te deja la cabeza vacía: perdés ${n} de maná.`) });
        }
        break;
      case 'bloodFeed':
        if (!ok && x.hp > 0) k.healEnemy(x, Math.max(1, Math.round(x.maxHp * 0.04)), { say: '{E} se alimenta de tu sangre maldita: recupera {n} de vida.', skill: sk.id });
        break;
      default: break;
    }
  }

  /** Mirada de piedra: si ya estás duro, te deja de piedra (perdés el turno). Devuelve true si la resolvió. */
  function stoneGaze(sk, x, k) {
    const p = A.State.player;
    const hard = (p.effects || []).find((e) => e.type === 'exposed' && e.look === 'mirada');
    if (!hard) return false;
    const ok = k.save(x, sk.save, { label: sk.name, dcMod: sk.dcMod, resist: sk.resist, fail: 'Terminás de volverte piedra: perdés tu próximo turno.' });
    if (!ok) k.status(p, 'stun', { turns: 1, value: 1, source: x.id, quiet: true, look: sk.id });
    return true;
  }

  /** Debuff a todos (Chillido, Rugido, Oscuridad, Bostezo, Lamento): cada héroe tira; las mascotas, la mitad de las veces. */
  function areaDebuff(sk, x, k) {
    k.log('enemy', { text: `${x.displayName} usa ${sk.name}.`, fx: { kind: 'cast', actor: k.fxKey(x), target: 'player', skill: sk.id, look: sk.id }, say: say(x, pick(sk.use) || '{E} usa ' + sk.name + '.') });
    const value = S().valueFor(sk.status, x.tier);
    const one = () => {
      const p = A.State.player;
      if (!heroUp(p)) return;
      if (k.immune(p, sk.status)) k.status(p, sk.status, { turns: sk.turns, value, source: x.id, look: sk.id });
      else {
        const ok = k.save(x, sk.save, { label: sk.name, dcMod: (sk.dcMod || 0) + dcBonus(x), resist: sk.resist, fail: sk.fail, look: sk.id });
        if (!ok) { k.status(p, sk.status, { turns: sk.turns, value, source: x.id, quiet: !!sk.fail, look: sk.id }); if (sk.extra === 'sleep') putToSleep(p); }
      }
      const pet = heroPet();
      if (pet && Math.random() < 0.5) { k.status(pet, sk.status, { turns: sk.turns, value, source: x.id, look: sk.id }); if (sk.extra === 'sleep') putToSleep(pet); }
    };
    if (k.forEachHero) k.forEachHero(one); else one();
  }

  /** Después de un aliento o temblor. */
  function afterArea(sk, x, k) {
    switch (sk.extra) {
      case 'douse': {
        const wet = k.alive().filter((e) => effOf(e, 'fire'));
        wet.forEach((e) => { e.effects = e.effects.filter((f) => f.type !== 'fire'); });
        if (wet.length) k.log('enemy', { text: 'La ola apaga el fuego.', fx: { kind: 'note', actor: k.fxKey(x) }, say: say(x, 'El agua apaga las llamas de los suyos.') });
        break;
      }
      case 'blowPet': {
        const each = () => stunPet(k, x, 0.4, sk.id);
        if (k.forEachHero) k.forEachHero(each); else each();
        break;
      }
      case 'sleep': {
        const each = () => { const p = A.State.player; if (effOf(p, 'stun')) putToSleep(p); const pet = heroPet(); if (pet && effOf(pet, 'stun')) putToSleep(pet); };
        if (k.forEachHero) k.forEachHero(each); else each();
        break;
      }
      case 'whiteout': {
        const each = () => { const p = A.State.player; if (heroUp(p) && effOf(p, 'cold') && Math.random() < 0.35) k.status(p, 'blind', { turns: 1, value: 1, source: x.id, look: sk.id }); };
        if (k.forEachHero) k.forEachHero(each); else each();
        break;
      }
      default: break;
    }
  }

  function dcBonus(x) { return has(x, 'mente_rota') ? 1 : 0; }

  // ============================================================
  // Cuando le pega a alguien con un golpe común (o de habilidad)
  // ============================================================
  function onStrikeHit(c, enemy, victim, info, k) {
    if (!victim || info.dmg <= 0) return;
    const p = A.State.player;
    const up = victim === p ? p.hp > 0 : victim.health > 0;
    wake(c, victim);
    if (!up) return;
    if (has(enemy, 'frio_tumba') && Math.random() < 0.2) k.status(victim, 'cold', { turns: 1, value: 1, source: 'frio_tumba', say: say(enemy, 'El golpe de {e} trae un frío de tumba.') });
    const m = mods(enemy);
    if (m.fireHit && Math.random() < m.fireHit) k.status(victim, 'fire', { turns: 2, value: S().valueFor('fire', enemy.tier), source: enemy.id });
    if (m.chain && !info.chained) {
      const heroes = (k.heroes ? k.heroes() : [p]).filter((h) => h !== p && h.hp > 0);
      const pet = heroPet();
      const n = Math.max(1, Math.round(info.dmg * m.chain));
      if (heroes.length) {
        const h = heroes[Math.floor(Math.random() * heroes.length)];
        A.State.withHero(h, () => k.hurtPlayer(enemy, n, { element: 'shock', say: 'El rayo salta y te alcanza: {d} de daño.' }));
      } else if (pet && victim !== pet) k.hurtPet(enemy, n, { element: 'shock', say: 'El rayo salta a {p}: {d} de daño.' });
    }
  }

  // ============================================================
  // Cuando lo golpean (vos, tu mascota o un hechizo)
  // ============================================================
  function onHurt(c, t, o) {
    const k = kit();
    if (!k || !t || isPet(t)) return;
    const opts = o || {};
    t._lastCrit = !!opts.crit;
    const p = A.State.player;
    const byPet = opts.who === 'pet';
    const victim = byPet ? heroPet() : p;
    // escudos que se rompen
    if (t._shieldBroke) {
      const id = t._shieldBroke; t._shieldBroke = null;
      shieldBreak(id, t, k, victim, byPet);
    }
    if (t.hp <= 0) return;
    if (opts.crit && has(t, 'caparazon') && !effOf(t, 'prone')) {
      k.status(t, 'prone', { turns: 1, value: 3, source: 'caparazon', say: say(t, 'El crítico da vuelta a {e}: queda patas arriba.', 'good') });
    }
    if (!opts.spell && has(t, 'gelatinoso') && victim && victim === p && Math.random() < 0.2) {
      k.status(p, 'corrode', { turns: 2, value: 2, source: t.id, say: say(t, 'Tu arma sale de {e} carcomida y humeante.') });
    }
    if (has(t, 'travesura') && Math.random() < 0.25) {
      A.Balance.stackEffect(t, 'guard', 1, 2, 'travesura');
      k.log('enemy', { text: `${t.displayName} salta a un costado (+2 de defensa).`, fx: { kind: 'status', target: k.fxKey(t), effect: 'guard', skill: 'travesura' }, say: say(t, '{E} salta a un costado riéndose.') });
    }
    if (opts.crit && has(t, 'inestable') && victim && (victim === p ? p.hp > 0 : victim.health > 0)) {
      const type = has(t, 'cuerpo_fuego') ? 'fire' : has(t, 'cuerpo_hielo') ? 'cold' : 'shock';
      k.status(victim, type, { turns: 1, value: S().valueFor(type === 'shock' ? 'curse' : type, t.tier), source: 'inestable', say: say(t, 'El crítico hace estallar a {e}: te salpica su elemento.') });
    }
    // Hidra: la quinta cabeza con un cuarto de la vida (si no está en llamas)
    if (t.id === 'hidra' && t._phased && !t._head5 && t.hp <= t.maxHp / 4 && !effOf(t, 'fire')) {
      t._head5 = true; t._extraHeads = (t._extraHeads || 0) + 1;
      note(t, `A ${t.displayName} le crece otra cabeza.`, 'Le brota otra cabeza a {e}. ¡El fuego la hubiera cerrado!', `fase_${t.id}`);
    }
  }

  function shieldBreak(id, t, k, victim, byPet) {
    const tier = t.tier || 1;
    const p = A.State.player;
    if (id === 'escudo_fe') {
      if (t.hp > 0) {
        A.Balance.stackEffect(t, 'guard', 1, 2, id);
        k.log('enemy', { text: `${t.displayName} se arrodilla a rezar (+2 de defensa).`, fx: { kind: 'status', target: k.fxKey(t), effect: 'guard', skill: id }, say: say(t, 'Se le rompe el escudo y {e} se arrodilla a rezar: hasta su próximo turno cuesta más pegarle.') });
      }
    } else if (id === 'campo_fuerza') {
      const n = 1 + Math.floor(tier / 4);
      if (byPet && victim) k.hurtPet(t, n, { element: 'shock', say: 'El campo estalla y le pega una descarga a {p}: {d} de daño.' });
      else if (p.hp > 0) k.hurtPlayer(t, n, { element: 'shock', say: 'El campo de fuerza estalla y te devuelve una descarga: {d} de daño.' });
    } else if (id === 'escudo_oro') {
      if (victim && Math.random() < 0.5) k.status(victim, 'blind', { turns: 1, value: 1, source: id, say: say(t, 'Las monedas del escudo te saltan a la cara.') });
    } else if (id === 'escudo_tormenta') {
      const n = 1 + Math.floor(tier / 5);
      const one = () => { if (A.State.player.hp > 0) k.hurtPlayer(t, n, { element: 'shock', say: 'Los rayos del escudo roto te alcanzan: {d} de daño.' }); };
      if (k.forEachHero) k.forEachHero(one); else one();
    }
  }

  // ============================================================
  // Cuando cae (antes de contarla caída)
  // ============================================================
  /** ¿Se levanta? Devuelve el id de lo que la levantó, o false. how: cómo cayó. */
  function revive(inst, how) {
    if (!inst || inst.hp > 0) return false;
    const m = mods(inst);
    if (m.lastStand && !inst._stood) { inst._stood = true; inst.hp = 1; return 'aguante'; }
    if (m.revive && !inst._phylactery) {
      inst._phylactery = true;
      inst.hp = Math.max(1, Math.round(inst.maxHp * m.revive));
      inst.effects = [];
      return `fase_${inst.id}`;
    }
    if (has(inst, 'no_descansa') && !inst.summoned && !inst._lastCrit && inst.category !== 'boss') {
      if (effOf(inst, 'fire')) return false;
      const frac = 0.25 / Math.pow(2, inst._rose || 0);
      if (frac < 0.1 || Math.random() >= 0.25) return false;
      inst._rose = (inst._rose || 0) + 1;
      inst.hp = Math.max(1, Math.round(inst.maxHp * frac));
      inst.effects = [];
      return 'no_descansa';
    }
    return false;
  }
  function reviveSay(id, inst) {
    if (id === 'no_descansa') return S().fill(FAMILY_LIB.no_descansa.reviveSay, inst, { n: inst.hp });
    if (id === 'fase_lich') return S().fill('La filacteria brilla y {e} se vuelve a levantar con {n} de vida. "Te lo dije".', inst, { n: inst.hp });
    return '';
  }

  /** Cayó de verdad: lo que pasa con los de su lado. */
  function onDown(c, t) {
    const k = kit();
    if (!k || !t) return;
    const left = (c.enemies || []).filter((e) => e !== t && e.hp > 0);
    if (has(t, 'martirio') && left.length) {
      left.forEach((e) => A.Balance.stackEffect(e, 'rally', 2, 1, 'martirio'));
      k.log('enemy', { text: `La luz de ${t.displayName} enciende a los suyos (+1 de precisión y daño).`, fx: { kind: 'status', target: k.fxKey(left[0]), effect: 'rally', skill: 'martirio' }, say: { text: `Al caer, ${S().noun(t)} se deshace en luz y los suyos pelean con más fuerza.`, tone: 'bad' } });
    }
    if (famOf(t) === 'insect') {
      const mad = left.filter((e) => has(e, 'enjambre'));
      mad.forEach((e) => { e._swarm = (e._swarm || 0) + 1; });
      if (mad.length) k.log('enemy', { text: 'El enjambre se altera.', fx: { kind: 'note', actor: k.fxKey(mad[0]), skill: 'enjambre' }, say: { text: 'Las que quedan zumban más fuerte: el enjambre se altera.', tone: 'bad' } });
    }
    left.filter((e) => has(e, 'gloton') && e.hp < e.maxHp).forEach((e) => k.healEnemy(e, Math.max(1, Math.round(e.maxHp / 5)), { say: `{E} agarra a ${S().noun(t)} y se lo come: recupera {n} de vida.`, skill: 'gloton' }));
  }

  // ============================================================
  // Al empezar su turno (antes de los efectos)
  // ============================================================
  function creatureTurn(c, x) {
    const k = kit();
    if (!k || !x || isPet(x) || x.hp <= 0) return;
    if (has(x, 'marea') && c.round % 3 === 0 && c._tideSaid !== c.round) {
      c._tideSaid = c.round;
      k.log('enemy', { text: 'Sube la marea.', fx: { kind: 'note', actor: k.fxKey(x), skill: 'marea' }, say: { text: 'Sube la marea: las criaturas del mar pelean con el agua a favor (+2 de precisión y defensa esta ronda).', tone: 'bad' } });
    }
    if (has(x, 'muda') && !x._molted && x.hp <= x.maxHp / 2) {
      x._molted = true;
      x.effects = (x.effects || []).filter((e) => ['guard', 'rally', 'vigor'].includes(e.type));
      const n = Math.max(1, Math.round(x.maxHp * 0.08));
      k.healEnemy(x, n, { say: '{E} se arranca la piel vieja: se le va todo lo que tenía encima y recupera {n} de vida.', skill: 'muda' });
    }
    const m = mods(x);
    if (m.burnSelf) {
      const n = Math.max(1, Math.round(x.maxHp * m.burnSelf));
      x.hp = Math.max(1, x.hp - n);
      k.log('enemy', { text: `${x.displayName} pierde ${n} de vida (Pacto infernal).`, fx: { kind: 'tick', target: k.fxKey(x), amount: n, effect: 'fire', skill: `fase_${x.id}` }, say: say(x, `La sangre de {e} sigue ardiendo: pierde ${n} de vida.`, 'good') });
    }
    const r = regen(x);
    if (r > 0 && x.hp < x.maxHp) k.healEnemy(x, r, { say: 'Las raíces de {e} le suben savia: recupera {n} de vida.', skill: `fase_${x.id}` });
  }

  // ============================================================
  // Jefes: la mitad de la vida
  // ============================================================
  /** Devuelve true si este jefe tiene truco propio (y lo hizo). */
  function halfLife(c, x) {
    const ph = PHASE[x.id];
    if (!ph) return false;
    if (!(x.category === 'boss' || S().has(x, `fase_${x.id}`))) return false;
    x.enraged = true;
    x._phased = true;
    x._phaseTurn = x._turns || 0;
    const k = kit();
    if (!k) return true;
    k.log('enemy', {
      text: `¡${x.displayName}: ${ph.name}!`,
      fx: { kind: 'status', target: k.fxKey(x), effect: 'rally', skill: `fase_${x.id}` },
      say: say(x, ph.say),
    });
    if (ph.mods && ph.mods.heads) x._extraHeads = (x._extraHeads || 0) + ph.mods.heads;
    if (ph.windup) x._windup = { id: ph.windup, mult: 1, wait: ph.windupTurns || 1 };
    if (ph.start && START[ph.start]) START[ph.start](x, k, c);
    // Brasanegra: con la mitad de la vida se le caen las placas (lo contaba la furia)
    if (S().has(x, 'placas_adamantita')) k.log('system', { text: `A ${x.displayName} se le parte la coraza de basalto.`, say: { text: `A ${S().noun(x)} se le parte la coraza de basalto: ahora los golpes le entran enteros.`, tone: 'good' } });
    return true;
  }

  function allSave(x, k, status, turns, sk) {
    const value = S().valueFor(status, x.tier);
    const one = () => {
      const p = A.State.player;
      if (!heroUp(p)) return;
      if (k.immune(p, status)) { k.status(p, status, { turns, value, source: x.id }); return; }
      if (!k.save(x, sk.save || 'agilidad', { label: sk.name, resist: sk.resist || '', fail: sk.fail || '' })) k.status(p, status, { turns, value, source: x.id, look: sk.look });
    };
    if (k.forEachHero) k.forEachHero(one); else one();
  }

  const START = {
    fireAll: (x, k) => allSave(x, k, 'fire', 3, { name: 'Látigo de llamas', save: 'agilidad', resist: 'Te agachás y el látigo pasa por arriba.' }),
    grabAll: (x, k) => allSave(x, k, 'grab', 2, { name: 'Abrazo del abismo', save: 'fuerza', resist: 'Cortás el tentáculo antes de que te apriete.' }),
    charmAllMirror: (x, k) => allSave(x, k, 'stun', 1, { name: 'Mil caras', save: 'ingenio', resist: 'Te das cuenta de que esa cara no es la tuya.', look: 'encantar' }), // v3.192.0
    abyssAll: (x, k) => allSave(x, k, 'curse', 3, { name: 'Despierta', save: 'ingenio', resist: 'Cerrás los ojos a tiempo.', look: 'vision_abismo' }),
    webAll: (x, k) => {
      allSave(x, k, 'grab', 2, { name: 'Capullo', save: 'agilidad', resist: 'Te tirás a un costado y la red cae al lado.', look: 'telarana' });
      if (x._cds) x._cds.llamar_crias = 0;
      if (x._used) x._used.llamar_crias = false;
    },
    freezeAll: (x, k) => allSave(x, k, 'cold', 2, { name: 'Invierno eterno', save: 'fuerza', resist: 'Te frotás los brazos y el hielo no te agarra.' }),
    blindAll: (x, k) => allSave(x, k, 'blind', 1, { name: 'Eclipse', save: 'agilidad', resist: 'Te acostumbrás rápido a la oscuridad.' }),
    // v3.190.0: el Jardín de los Titanes
    croak: (x, k) => allSave(x, k, 'poison', 3, { name: 'Croar del pantano', save: 'fuerza', resist: 'Aguantás la respiración hasta que pasa la nube.' }),
    // v3.193.0: el norte antiguo
    rootVenom: (x, k) => allSave(x, k, 'poison', 3, { name: 'La raíz envenenada', save: 'fuerza', resist: 'Te tapás la boca y el veneno no te entra.' }),
    coilAll: (x, k) => allSave(x, k, 'grab', 2, { name: 'Suelta la cola', save: 'fuerza', resist: 'Te zafás de la cola antes de que apriete.' }),
    swordFire: (x, k) => allSave(x, k, 'fire', 3, { name: 'La espada del fin', save: 'agilidad', resist: 'Te tirás al suelo y la llamarada pasa por arriba.' }),
    // v3.198.0: el Reino de Camelot
    vortigernFire: (x, k) => allSave(x, k, 'fire', 3, { name: 'Fuego de Vortigern', save: 'agilidad', resist: 'Te tirás detrás de una piedra y el fuego pasa de largo.' }),
    avalonCurse: (x, k) => allSave(x, k, 'noheal', 3, { name: 'Hechizo de Ávalon', save: 'ingenio', resist: 'Reconocés las palabras del hechizo y no te agarra.' }),
    contract: (x, k) => allSave(x, k, 'noheal', 3, { name: 'Contrato', save: 'ingenio', resist: 'Rompés el pergamino antes de que lo firmes.' }),
    roarAll: (x, k) => { const sk = S().get('rugido'); if (sk) S().act(sk, x); },
    sunBurst: (x) => { const sk = S().get('aliento_fuego'); if (sk) S().act(Object.assign({}, sk, { name: 'Sol naciente' }), x); },
    sleepAll: (x) => { const sk = S().get('aliento_sueno'); if (sk) S().act(sk, x); },
    nineTails: (x, k, c) => {
      if (!S().growTails) return;
      x.tails = Math.max(1, S().TAILS_MAX - 1);
      const g = S().growTails(x);
      if (g && g.heal) k.log('enemy', { text: `${x.displayName} recupera ${g.heal} de vida.`, fx: { kind: 'heal', actor: k.fxKey(x), target: k.fxKey(x), amount: g.heal, skill: 'colas_zorro' }, say: say(x, `Las nueve colas de {e} arden en azul: recupera ${g.heal} de vida.`) });
    },
    shellUp: (x, k) => {
      A.Balance.stackEffect(x, 'guard', 3, 5, `fase_${x.id}`);
      k.log('enemy', { text: `${x.displayName} se encierra (+5 de defensa).`, fx: { kind: 'status', target: k.fxKey(x), effect: 'guard' }, say: say(x, '{E} esconde la cabeza y las patas.') });
      k.healEnemy(x, Math.round(x.maxHp / 6), { say: 'Adentro del caparazón, {e} recupera {n} de vida.' });
    },
    goblins: (x, k) => {
      const made = [];
      { const g = k.summon(x, 'goblin', { lift: 2 }); if (g) made.push(g); }
      made.forEach((g) => k.log('enemy', { text: `${x.displayName} invoca a ${g.displayName}.`, fx: { kind: 'summon', actor: k.fxKey(x), target: k.fxKey(g) } }));
    },
    hiveCall: (x) => { const sk = S().get('invocar_dos'); if (sk) S().act(sk, x); },
    shieldFull: (x) => { x._shield = S().shieldOf ? S().shieldOf(x) : x._shield; },
    devour: (x, k, c) => {
      const mine = (c.enemies || []).filter((e) => e !== x && e.hp > 0);
      let got = 0;
      for (const e of mine) { got += e.hp; e.hp = 0; k.log('system', { text: `${x.displayName} se come a ${e.displayName}.`, killed: e.displayName, fx: { kind: 'death', target: k.fxKey(e) } }); }
      if (got > 0) k.healEnemy(x, Math.round(got / 2), { say: '{E} se traga a los suyos: recupera {n} de vida.' });
    },
  };

  A.Ident = {
    FAMILY, PHASE, TWEAKS, install, ids,
    statMods, dmgMult, flatDmg, petAtk, petDmg, armorCut, lifesteal, regen, shieldMult,
    dodge, soften, onIllusion,
    sleeping, wake, turnStart, beforeSkill, plainAttack, afterSkill,
    afterHit, afterHitLate, afterDebuff, stoneGaze, areaDebuff, afterArea, dcBonus,
    onStrikeHit, onHurt, revive, reviveSay, onDown, creatureTurn, halfLife,
  };
  install();
})(window.Aventurs);
