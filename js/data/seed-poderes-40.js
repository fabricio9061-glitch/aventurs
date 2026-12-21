/* ============================================================
   Aventurs — Poderes de los niveles 29, 33 y 37 (v3.188.0)

   Pedido de Anibal: el nivel máximo pasó a 40 (v3.187.0) y cada raza
   aprende tres poderes más, siguiendo su propio estilo. Los enseña su
   maestro pagando (como los de 5, 13 y 21).
     - Magia: se suman a A.Seed.spells (mismas mecánicas que ya existen).
     - Técnicas: A.Seed.techAlto[raza], que techniques.js suma a su disciplina.
     - Escuelas: r29, r33 y r37 en A.Seed.schools.
   ============================================================ */
(function (A) {
  'use strict';
  A.Seed = A.Seed || {};
  const S = (race, rank, o) => Object.assign({ icon: '', _source: 'v3188', racial: race, schoolRank: rank, tier: rank }, o);

  const SPELLS = [
    // ---- Humano: marcas y duelo ----
    S('humano', 29, { id: 'sello_maestro', name: 'Sello del maestro', iconName: 'target', damage: '8d8', manaCost: 18, school: 'arcane', sure: true, cooldown: 3, vsMarked: 2,
      description: 'Una estocada de magia que no falla (8d8). Contra un blanco marcado pega el doble.' }),
    S('humano', 33, { id: 'duelo_eterno', quick: true, name: 'Duelo eterno', iconName: 'target', manaCost: 14, school: 'arcane', cooldown: 7,
      buff: { turns: 4, stat: 'damage', mods: { precision: 4, damage: 6 } },
      description: 'Entrás en el duelo de tu vida: por 4 turnos, +4 de precisión y +6 de daño. Es rápido: no gasta tu turno.' }),
    S('humano', 37, { id: 'sello_absoluto', name: 'Sello absoluto', iconName: 'spark', damage: '5d8', manaCost: 28, school: 'arcane', area: true, sure: true, cooldown: 5,
      seal: { turns: 3, prec: 3, dmg: 7 },
      description: 'Marcás a todos los enemigos a la vez (5d8 a cada uno, no falla). Por 3 turnos, contra ellos tenés +3 de precisión y +7 de daño.' }),
    // ---- Elfo: luz de luna, puntería ----
    S('elfo', 29, { id: 'flecha_estelar', name: 'Flecha estelar', iconName: 'stars', damage: '8d8', manaCost: 18, school: 'light', sure: true, cooldown: 3,
      expose: { value: 4, turns: 2 },
      description: 'Una flecha de luz que no falla (8d8) y deja a tu blanco al descubierto: -4 de defensa por 2 turnos.' }),
    S('elfo', 33, { id: 'velo_plateado', quick: true, name: 'Velo plateado', iconName: 'moon', manaCost: 14, school: 'light', cooldown: 6,
      partyBuff: { turns: 3, stat: 'defense', mods: { defense: 4, precision: 3 } },
      description: 'La luna cubre a todo tu grupo: +4 de defensa y +3 de precisión por 3 turnos. Es rápido.' }),
    S('elfo', 37, { id: 'luna_llena', name: 'Luna llena', iconName: 'stars', damage: '6d8', manaCost: 34, school: 'light', area: true, cooldown: 5,
      expose: { value: 4, turns: 3 }, statusEffect: { type: 'blind', chance: 0.5, turns: 2, value: 1 },
      description: 'La luna llena cae sobre todos los enemigos: 6d8 a cada uno, -4 de defensa por 3 turnos y pueden quedar ciegos (50%).' }),
    // ---- Mediano: suerte ----
    S('mediano', 29, { id: 'dado_cargado', name: 'Dado cargado', iconName: 'dice', damage: '7d6', manaCost: 14, school: 'nature', cooldown: 2,
      lucky: { chance: 0.6, mult: 2 },
      description: 'Tirás un dado que siempre cae bien: 7d6 de daño, y 60% de que pegue el doble.' }),
    S('mediano', 33, { id: 'trebol_dorado', quick: true, name: 'Trébol dorado', iconName: 'clover', manaCost: 12, school: 'nature', cooldown: 8,
      buff: { turns: 3, stat: 'precision', mods: { advantage: 1, defense: 4, dodgeNext: 1 } },
      description: 'Por 3 turnos tirás dos dados y te quedás con el mejor, +4 de defensa, y el próximo golpe que te iba a dar pasa de largo. Es rápido.' }),
    S('mediano', 37, { id: 'jugada_maestra', quick: true, name: 'Jugada maestra', iconName: 'clover', manaCost: 18, school: 'nature', cooldown: 9,
      partyBuff: { turns: 3, stat: 'defense', mods: { dodgeNext: 2, defense: 4 } },
      description: 'La suerte de todo el grupo: por 3 turnos, +4 de defensa y los dos próximos golpes que reciba cada uno pasan de largo. Es rápido.' }),
    // ---- Dracónido: fuego y escamas ----
    S('draconido', 29, { id: 'llama_ancestral', name: 'Llama ancestral', iconName: 'breath', damage: '5d8', manaCost: 22, school: 'fire', area: true, cooldown: 4,
      statusEffect: { type: 'fire', chance: 0.6, turns: 2, value: 4 },
      description: 'El fuego de los primeros dragones: 5d8 a cada enemigo y pueden quemarse (60%).' }),
    S('draconido', 33, { id: 'escamas_eternas', quick: true, name: 'Escamas espejo', iconName: 'shield', manaCost: 14, school: 'fire', cooldown: 7,
      buff: { turns: 3, stat: 'armor', mods: { armor: 6, damage: 4, reflect: 0.4 }, touch: { status: 'fire', chance: 0.5, turns: 2, value: 5 } },
      description: 'Tus escamas brillan como espejos: por 3 turnos, +6 de armadura, +4 de daño, el que te pega recibe el 40% de su propio golpe y se puede quemar (50%). Es rápido.' }),
    S('draconido', 37, { id: 'dragon_primordial', name: 'Picada del dragón', iconName: 'breath', damage: '12d8', manaCost: 26, school: 'fire', cooldown: 3,
      statusEffect: { type: 'prone', chance: 0.9, turns: 1, value: 1 },
      description: 'Subís volando hasta las nubes y caés en picada sobre uno: 12d8 y casi seguro queda tirado en el suelo (90%).' }),
    // ---- Vampiro: sangre ----
    S('vampiro', 29, { id: 'tormenta_sangre', name: 'Tormenta de sangre', iconName: 'bleed', damage: '9d8', manaCost: 18, school: 'shadow', cooldown: 3, drainPct: 0.5,
      description: 'Le arrancás la sangre a tu blanco: 9d8 de daño y te curás la mitad de lo que hiciste.' }),
    S('vampiro', 33, { id: 'sed_eterna', quick: true, name: 'Sed eterna', iconName: 'bleed', manaCost: 14, school: 'shadow', cooldown: 7,
      partyBuff: { turns: 3, stat: 'damage', mods: { lifesteal: 0.35, damage: 4 } },
      description: 'Compartís tu sed con los tuyos: por 3 turnos, todo tu grupo tiene +4 de daño y el 35% de lo que pega con el arma vuelve como vida. Es rápido.' }),
    S('vampiro', 37, { id: 'rey_sangre', name: 'Siervos de sangre', iconName: 'bleed', manaCost: 20, school: 'shadow', cooldown: 6,
      summon: { kind: 'siervos', species: 'siervo_sangre', name: 'Siervos de sangre', hp: [120, 120, 120, 120, 120], dice: ['6d8', '6d8', '6d8', '6d8', '6d8'], armor: [4, 4, 4, 4, 4], attacks: 3, powerPct: 0.5, drainPct: 0.5, verb: 'muerde a',
        bye: 'Los siervos de sangre se deshacen en un charco rojo.', say: 'Tu sangre cae al suelo y se levantan tus siervos.' },
      description: 'Levantás a tus siervos de sangre (120 de vida, 6d8 por ataque) que pelean 3 turnos a tu lado y te pasan la mitad de la vida que sacan.' }),
    // ---- Elfo oscuro: maldiciones y sombra ----
    S('elfo_oscuro', 29, { id: 'filo_umbrio', name: 'Filo umbrío', iconName: 'skull', damage: '9d8', manaCost: 18, school: 'shadow', sure: true, cooldown: 3,
      vsStatus: { types: ['curse', 'blind'], mult: 1.6 },
      description: 'Una hoja de sombra que no falla: 9d8, y si tu blanco está maldito o ciego, un 60% más.' }),
    S('elfo_oscuro', 33, { id: 'manto_noche', name: 'Sombras vivas', iconName: 'blind', manaCost: 20, school: 'shadow', cooldown: 6,
      summon: { kind: 'sombra', species: 'sombra_viviente', name: 'Tu sombra', hp: [90, 90, 90, 90, 90], dice: ['5d8', '5d8', '5d8', '5d8', '5d8'], armor: [3, 3, 3, 3, 3], attacks: 3, powerPct: 0.5, verb: 'apuñala a',
        status: { type: 'curse', chance: 0.6, turns: 3, value: 3 }, bye: 'Tu sombra vuelve a pegarse a tus pies.', say: 'Tu sombra se despega del suelo y saca su propia daga.' },
      description: 'Tu sombra se despega y pelea 3 turnos a tu lado (90 de vida, 5d8 por ataque; lo que toca puede quedar maldito: 60%).' }),
    S('elfo_oscuro', 37, { id: 'noche_eterna', name: 'Ejecución en la sombra', iconName: 'skull', damage: '10d8', manaCost: 26, school: 'shadow', sure: true, cooldown: 4,
      execute: { types: ['curse', 'blind'], below: 0.4, mult: 2 },
      description: 'Aparecés detrás de uno y no falla: 10d8. Si está maldito o ciego y le queda menos del 40% de la vida, pega el doble.' }),
    // ---- Gnomo: electricidad ----
    S('gnomo', 29, { id: 'rayo_ionico', name: 'Rayo iónico', iconName: 'spark', damage: '9d8', manaCost: 26, school: 'arcane', cooldown: 2,
      statusEffect: { type: 'shock', chance: 0.5, turns: 2, value: 1 }, refund: { status: 'shock', mana: 10 },
      description: 'Un rayo fino como un hilo: 9d8 y puede electrizar (50%). Si tu blanco ya estaba electrizado, te devuelve 10 de maná.' }),
    S('gnomo', 33, { id: 'torreta_doble', name: 'Torreta pesada', iconName: 'spark', manaCost: 18, school: 'arcane', cooldown: 6,
      summon: { kind: 'torreta', species: 'robot_centinela', name: 'Torreta pesada', hp: [90, 90, 90, 90, 90], dice: ['4d8', '4d8', '4d8', '4d8', '4d8'], armor: [6, 6, 6, 6, 6], attacks: 3, powerPct: 0.5, verb: 'dispara a',
        status: { type: 'shock', chance: 0.5, turns: 2, value: 1 }, bye: 'La torreta pesada se queda sin carga y se apaga.', say: 'Armás tu torreta pesada: tres cañones que zumban y apuntan solos.' },
      description: 'Armás una torreta grande (90 de vida, 4d8 por disparo, puede electrizar) que pelea 3 turnos a tu lado.' }),
    S('gnomo', 37, { id: 'tormenta_perfecta', name: 'Tormenta perfecta', iconName: 'storm', damage: '8d6', manaCost: 38, school: 'arcane', area: true, cooldown: 5,
      statusEffect: { type: 'shock', chance: 0.7, turns: 2, value: 1 }, stunChance: 0.3, noBoss: true,
      description: 'La tormenta que siempre quisiste armar: 8d6 a cada enemigo, electrizados (70%) y pueden quedar aturdidos (30%; los jefes no).' }),
    // ---- Alienígena: mente y nave ----
    S('alienigena', 29, { id: 'rayo_psionico', name: 'Rayo psiónico', iconName: 'signal', damage: '9d8', manaCost: 26, school: 'arcane', cooldown: 3,
      stagger: { value: 5 }, mind: true,
      description: 'Le aplastás la mente: 9d8 y queda desequilibrado (-5 de precisión en su próximo ataque).' }),
    S('alienigena', 33, { id: 'gravedad_cero', name: 'Gravedad cero', iconName: 'arcane', damage: '5d8', manaCost: 26, school: 'arcane', area: true, cooldown: 4,
      statusEffect: { type: 'prone', chance: 0.7, turns: 1, value: 1 },
      description: 'Apagás la gravedad y la volvés a prender de golpe: 5d8 a cada enemigo y casi todos caen al suelo (70%).' }),
    S('alienigena', 37, { id: 'nave_madre', name: 'Abducción masiva', iconName: 'signal', damage: '6d8', manaCost: 40, school: 'arcane', area: true, cooldown: 6,
      abduct: { turns: 1, bossStagger: 5 },
      description: 'La nave madre enciende todos sus rayos: 6d8 a cada enemigo y se lleva por el aire a las criaturas comunes un turno (no pelean). A los jefes no los puede levantar: quedan mareados (−5 de precisión).' }),
    // ---- Infernal: fuego del abismo ----
    S('infernal', 29, { id: 'lanza_infierno', name: 'Diablillo del abismo', iconName: 'fire', manaCost: 20, school: 'fire', cooldown: 6,
      summon: { kind: 'diablillo', species: 'diablillo', name: 'Diablillo del abismo', hp: [90, 90, 90, 90, 90], dice: ['5d8', '5d8', '5d8', '5d8', '5d8'], armor: [4, 4, 4, 4, 4], attacks: 3, powerPct: 0.5, verb: 'le escupe fuego a',
        status: { type: 'fire', chance: 0.6, turns: 2, value: 5 }, bye: 'El diablillo se ríe, hace una reverencia y se hunde en el suelo.', say: 'Abrís una grieta en el piso y sale un diablillo del abismo, riéndose.' },
      description: 'Llamás a un diablillo del abismo (90 de vida, 5d8 por ataque, prende fuego lo que toca: 60%) que pelea 3 turnos a tu lado.' }),
    S('infernal', 33, { id: 'pacto_abismo', name: 'Pacto del abismo', iconName: 'fire', damage: '6d8', manaCost: 16, school: 'fire', sure: true, cooldown: 5,
      firePact: { hpPct: 0, mult: 1.7, turns: 3, foe: true },
      description: 'Esta vez el pacto lo paga otro: le arrancás el alma a tu blanco (6d8, no falla) y con eso, por 3 turnos, tus hechizos de daño pegan un 70% más. No te cuesta vida.' }),
    S('infernal', 37, { id: 'juicio_llamas', name: 'Cadenas del infierno', iconName: 'fire', damage: '10d8', manaCost: 30, school: 'fire', cooldown: 4,
      chains: { stun: 1, grab: 2, bossExpose: 5 }, statusEffect: { type: 'fire', chance: 0.8, turns: 2, value: 6 },
      description: 'Salen cadenas al rojo del suelo y atan a tu blanco: 10d8, queda encadenado (pierde su próximo turno y 2 turnos sin poder escaparse) y se quema (80%). A los jefes no los frenan: quedan al descubierto (−5 de defensa por 2 turnos).' }),
    // ---- Ángel: proteger al grupo ----
    S('angel', 29, { id: 'escudo_celestial', name: 'Escudo celestial', iconName: 'shield', manaCost: 12, school: 'holy', cooldown: 3,
      ward: { amount: [36, 36, 36, 36, 36], turns: 3 },
      description: 'Un escudo de luz que frena 36 de daño por 3 turnos.' }),
    S('angel', 33, { id: 'luz_redentora', name: 'Luz redentora', iconName: 'heal', manaCost: 24, school: 'holy', cooldown: 5,
      partyHeal: { dice: '6d8', regen: 4, turns: 3, cleanse: true },
      description: 'Cura a todo el grupo (6d8), les saca los estados malos y recuperan 4 de vida por turno durante 3 turnos.' }),
    S('angel', 37, { id: 'ascension', name: 'Ascensión', iconName: 'sun', manaCost: 36, school: 'holy', cooldown: 7,
      partyHeal: { dice: '8d8', regen: 6, turns: 3, cleanse: true }, partyBuff: { turns: 3, stat: 'armor', mods: { armor: 6 } },
      description: 'El cielo baja a buscar a los tuyos: cura a todo el grupo (8d8), les saca los estados malos, 6 de vida por turno y +6 de armadura por 3 turnos.' }),
    // ---- Hada: engaños y sueños ----
    S('hada', 29, { id: 'encoger_mayor', name: 'Achicar del todo', iconName: 'stars', damage: '8d6', manaCost: 18, school: 'light', cooldown: 4,
      shrink: { turns: 3 },
      description: 'Lo dejás del tamaño de un grillo: 8d6 y queda chiquito 3 turnos (pega mucho menos).' }),
    S('hada', 33, { id: 'danza_estelar', name: 'Danza estelar', iconName: 'blind', damage: '6d6', manaCost: 26, school: 'light', area: true, cooldown: 4,
      stagger: { value: 4 }, statusEffect: { type: 'blind', chance: 0.5, turns: 2, value: 1 },
      description: 'Una ronda de estrellas: 6d6 a cada enemigo, desequilibrados (-4 de precisión) y pueden quedar ciegos (50%).' }),
    S('hada', 37, { id: 'sueno_eterno', name: 'Sueño eterno', iconName: 'moon', damage: '6d8', manaCost: 38, school: 'light', area: true, cooldown: 6,
      sleep: { chance: 0.85, bossStagger: 5 },
      description: 'Un sueño del que cuesta volver: 6d8 a cada enemigo y casi todos se duermen (85%). Los jefes no se duermen, pero quedan desequilibrados.' }),
    // ---- Dríade: raíces y bosque ----
    S('driade', 29, { id: 'raiz_ancestral', name: 'Raíz ancestral', iconName: 'herb', damage: '5d6', manaCost: 16, school: 'nature', cooldown: 4,
      stun: 1, statusEffect: { type: 'poison', chance: 0.7, turns: 3, value: 4 },
      description: 'Raíces viejas como el mundo: 5d6, tu blanco queda atrapado un turno y puede envenenarse (70%).' }),
    S('driade', 33, { id: 'bosque_eterno', name: 'Bosque eterno', iconName: 'heal', manaCost: 22, school: 'nature', cooldown: 5,
      partyHeal: { dice: '3d8', regen: 5, turns: 5 }, partyBuff: { turns: 5, stat: 'armor', mods: { reflect: 0.25 } },
      description: 'El bosque crece alrededor de los tuyos: cura a todo el grupo (3d8), recuperan 5 de vida por turno durante 5 turnos y les salen espinas: el que les pega recibe el 25% del golpe.' }),
    S('driade', 37, { id: 'arbol_madre', name: 'Árbol madre', iconName: 'herb', manaCost: 30, school: 'nature', cooldown: 6,
      summon: { kind: 'arbol', species: 'ent', name: 'Árbol madre', hp: [120, 120, 120, 120, 120], dice: ['5d8', '5d8', '5d8', '5d8', '5d8'], armor: [7, 7, 7, 7, 7], attacks: 3, powerPct: 0.5, verb: 'golpea a',
        bye: 'El árbol madre vuelve a dormirse bajo la tierra.', say: 'La tierra se abre y se levanta el árbol madre, el más viejo de todos.' },
      partyBuff: { turns: 3, stat: 'regen', mods: { regen: 4 } },
      description: 'Despertás al árbol madre (120 de vida, 5d8 por golpe) que pelea 3 turnos a tu lado, y tu grupo recupera 4 de vida por turno.' }),
  ];
  A.Seed.spells = (A.Seed.spells || []).concat(SPELLS);

  // ---- Técnicas (las razas que pelean con energía) ----
  const pct = (m) => `${Math.round(A.Balance.techMult(m) * 100)}%`; // v3.236.0: con el ajuste de las técnicas
  const prone = (chance) => ({ type: 'prone', chance, turns: 1 });
  const T = (o) => Object.assign({ ai: 'always' }, o);
  A.Seed.techAlto = {
    enano: [
      T({ id: 'yunque_viviente', rank: 29, name: 'Yunque viviente', icon: 'shield', cd: 5,
        strike: { mult: 1.8, status: prone(0.5) }, buff: { turns: 2, mods: () => ({ armor: 6, reflect: 0.3, taunt: 1 }) },
        text: () => `Sos el yunque: un golpe al ${pct(1.8)} que puede voltear (50%) y, por 2 rondas, todos los enemigos te pegan a vos, con +6 de armadura, y el que te pega recibe el 30% del golpe.`,
        say: 'Plantás los pies: que el mundo entero te pegue, vos sos el yunque.' }),
      T({ id: 'ancestros_piedra', rank: 33, name: 'Ancestros de piedra', icon: 'shield', cd: 6,
        strike: { mult: 1 }, buff: { turns: 3, mods: () => ({ armor: 7, dmgTaken: 0.25 }), allies: { armor: 3 } },
        text: () => 'Tus ancestros pelean con vos: un golpe normal y, por 3 rondas, +7 de armadura y todo el daño que recibís baja un 25% (en grupo, tus compañeros +3 de armadura).',
        say: 'Las voces de tus ancestros retumban en la piedra.' }),
      T({ id: 'corazon_montana', rank: 37, name: 'Corazón de la montaña', icon: 'crown', cd: 7,
        strike: { mult: 2.4 }, buff: { turns: 3, mods: () => ({ dmgTaken: 0.4, armor: 5, regen: 7 }) },
        text: () => `El corazón de la montaña late en tu pecho: un golpe al ${pct(2.4)} y, por 3 rondas, el daño que recibís baja un 40%, +5 de armadura y recuperás 7 de vida por turno.`,
        say: 'La montaña entera te presta su corazón.' }),
    ],
    orco: [
      T({ id: 'carniceria', rank: 29, name: 'Carnicería', icon: 'swords', cd: 5,
        random: { hits: 5, mult: 0.9 },
        text: () => `Cinco golpes a enemigos al azar, cada uno con su tirada y el ${pct(0.9)} del daño.`,
        say: 'No parás de pegar hasta que no queda nadie parado.' }),
      T({ id: 'grito_sangriento', rank: 33, name: 'Grito sangriento', icon: 'warning', cd: 6,
        strike: { mult: 1.4 }, buff: { turns: 3, mods: () => ({ damage: 7, precision: 3 }) },
        text: () => `Un golpe al ${pct(1.4)} y un grito que te prende fuego la sangre: por 3 rondas, +7 de daño y +3 de precisión.`,
        say: 'Gritás tan fuerte que se te llena la boca de sangre.' }),
      T({ id: 'senor_guerra', rank: 37, name: 'Señor de la guerra', icon: 'crown', cd: 8,
        double: { n: 4, mult: 1 }, foes: { status: 'stagger', value: () => 5, turns: 2 },
        text: () => 'Cuatro golpes seguidos con todo tu daño (si uno tumba a tu blanco, el siguiente va a otro), y todos los enemigos quedan desequilibrados (−5 de precisión en su próximo ataque).',
        say: 'Sos el señor de la guerra: cuatro golpes antes de que nadie respire.' }),
    ],
    robot: [
      T({ id: 'reparacion_total', rank: 29, name: 'Reparación total', icon: 'shield', cd: 5,
        repair: { pct: 0.22 }, strike: { mult: 1.2 },
        text: () => `Reconstruís tus sistemas en plena pelea: recuperás el 22% de tu vida, te sacás los estados malos y pegás un golpe al ${pct(1.2)}.`,
        say: 'Todos los sistemas, reparados. Seguimos.' }),
      T({ id: 'bateria_completa', rank: 33, name: 'Núcleo al rojo', icon: 'target', cd: 8,
        resetOthers: true, strike: { mult: 1.5, prec: 6, vsStatus: { types: ['shock', 'blind', 'stun', 'prone'], mult: 2.2 } },
        text: () => `Tu núcleo se pone al rojo: un golpe al ${pct(1.5)} con +6 de precisión (contra un blanco electrizado, ciego, aturdido o en el suelo, ${pct(2.2)} de eso) y tus otras técnicas quedan listas, con la energía llena.`,
        say: 'NÚCLEO AL ROJO. Potencia máxima.' }),
      T({ id: 'aniquilacion', rank: 37, name: 'Protocolo aniquilación', icon: 'swords', cd: 8,
        double: { n: 3, mult: 1.2 }, buff: { turns: 3, mods: () => ({ damage: 6, precision: 4, armor: 4 }) },
        text: () => `Protocolo aniquilación: tres golpes al ${pct(1.2)} y, por 3 rondas, +6 de daño, +4 de precisión y +4 de armadura.`,
        say: 'PROTOCOLO ANIQUILACIÓN. Sin margen de error.' }),
    ],
    goliat: [
      T({ id: 'lanzar_monte', rank: 29, name: 'Lanzar un monte', icon: 'hammer', cd: 5,
        strike: { mult: 2.6, prec: 3, status: prone(0.7) }, splash: { mult: 0.6 },
        text: () => `Arrancás un pedazo de monte y lo tirás: tu blanco recibe un golpe al ${pct(2.6)} (+3 de precisión) y cae (70%); los demás, uno al ${pct(0.6)}.`,
        say: 'Arrancás un pedazo de monte con las dos manos.' }),
      T({ id: 'fuerza_titan', rank: 33, name: 'Fuerza de titán', icon: 'hammer', cd: 6,
        strike: { mult: 1.5 }, buff: { turns: 3, mods: () => ({ damage: 7, armor: 4 }) },
        text: () => `Un golpe al ${pct(1.5)} y la fuerza de los titanes: +7 de daño y +4 de armadura por 3 rondas.`,
        say: 'Sentís la fuerza de los titanes que vinieron antes que vos.' }),
      T({ id: 'cataclismo', rank: 37, name: 'Cataclismo', icon: 'hammer', cd: 7,
        sweep: { mult: 1.7, status: prone(0.7) },
        text: () => `Partís el mundo en dos: cada enemigo recibe un golpe al ${pct(1.7)} (cada uno con su tirada) y casi todos caen (70%).`,
        say: 'Golpeás el suelo y el mundo se parte.' }),
    ],
    minotauro: [
      T({ id: 'estampida_real', rank: 29, name: 'Estampida real', icon: 'swords', cd: 5,
        random: { hits: 5, mult: 0.95, status: prone(0.35) },
        text: () => `Cinco cornadas a enemigos al azar, cada una con su tirada y el ${pct(0.95)} del daño; cada una puede derribar (35%).`,
        say: 'Sos una estampida entera y nadie te frena.' }),
      T({ id: 'laberinto_eterno', rank: 33, name: 'Laberinto eterno', icon: 'warning', cd: 6,
        strike: { mult: 1.4, status: { type: 'grab', chance: 1, turns: 3 } }, mark: { prec: 4, turns: 3 }, buff: { turns: 3, mods: () => ({ damage: 6 }) },
        text: () => `Lo encerrás en un laberinto sin salida: un golpe al ${pct(1.4)}, queda atrapado 3 turnos, y por 3 rondas le pegás con +4 de precisión y +6 de daño.`,
        say: 'Las paredes del laberinto se cierran: acá no sale nadie.' }),
      T({ id: 'senor_cuernos', rank: 37, name: 'Señor de los cuernos', icon: 'crown', cd: 7,
        strike: { mult: 3, status: prone(0.7) }, cleave: { mult: 1.2 },
        text: () => `La carga más brutal: tu blanco recibe un golpe al ${pct(3)} y cae (70%), y otro enemigo recibe uno al ${pct(1.2)}.`,
        say: 'Bajás los cuernos y cargás como nunca cargó nadie.' }),
    ],
    licantropo: [
      T({ id: 'garras_luna', rank: 29, name: 'Garras de luna', icon: 'paw', cd: 4,
        strike: { mult: 1.8 }, bleed: { value: () => 8, turns: 3 },
        text: () => `Un zarpazo al ${pct(1.8)} con garras de luna: si pega, tu blanco sangra 8 por turno (3 turnos).`,
        say: 'Tus garras brillan como la luna y cortan igual.' }),
      T({ id: 'manada_eterna', rank: 33, name: 'Manada eterna', icon: 'paw', cd: 6,
        double: { n: 3, mult: 0.9 }, buff: { turns: 3, mods: () => ({ damage: 4, lifesteal: 0.3 }), allies: { damage: 3 } },
        text: () => `Tres zarpazos al ${pct(0.9)} y, por 3 rondas, +4 de daño y el 30% de lo que pegás vuelve como vida (en grupo, tus compañeros +3 de daño).`,
        say: 'Aullás y te contesta la manada de todas las lunas.' }),
      T({ id: 'rey_lobo', rank: 37, name: 'Rey de los lobos', icon: 'crown', cd: 7,
        strike: { mult: 2.5 }, bleed: { value: () => 10, turns: 3 }, chase: { mult: 1.2 }, buff: { turns: 3, mods: () => ({ damage: 6 }) },
        text: () => `El salto del rey de los lobos: un golpe al ${pct(2.5)} que hace sangrar (10 por turno); si tu presa cae, saltás sobre otra con un golpe al ${pct(1.2)}; y por 3 rondas, +6 de daño.`,
        say: 'Sos el rey de los lobos: hasta la luna te respeta.' }),
    ],
  };

  // ---- Escuelas: lo que enseña el maestro en el 29, 33 y 37 ----
  const RANK_IDS = {
    humano: ['sello_maestro', 'duelo_eterno', 'sello_absoluto'],
    elfo: ['flecha_estelar', 'velo_plateado', 'luna_llena'],
    mediano: ['dado_cargado', 'trebol_dorado', 'jugada_maestra'],
    draconido: ['llama_ancestral', 'escamas_eternas', 'dragon_primordial'],
    vampiro: ['tormenta_sangre', 'sed_eterna', 'rey_sangre'],
    elfo_oscuro: ['filo_umbrio', 'manto_noche', 'noche_eterna'],
    gnomo: ['rayo_ionico', 'torreta_doble', 'tormenta_perfecta'],
    alienigena: ['rayo_psionico', 'gravedad_cero', 'nave_madre'],
    infernal: ['lanza_infierno', 'pacto_abismo', 'juicio_llamas'],
    angel: ['escudo_celestial', 'luz_redentora', 'ascension'],
    hada: ['encoger_mayor', 'danza_estelar', 'sueno_eterno'],
    driade: ['raiz_ancestral', 'bosque_eterno', 'arbol_madre'],
  };
  for (const race of Object.keys(A.Seed.techAlto)) RANK_IDS[race] = A.Seed.techAlto[race].map((t) => t.id);
  for (const sc of A.Seed.schools || []) {
    const ids = RANK_IDS[sc.race];
    if (!ids) continue;
    sc.r29 = ids[0]; sc.r33 = ids[1]; sc.r37 = ids[2];
  }
})(window.Aventurs);
