/* ============================================================
   Aventurs — Poderes de los niveles 41, 45 y 49 (v3.203.0)

   Pedido de Anibal: el nivel máximo pasó a 50 (v3.193.0) y "hay que
   equilibrar todo". Como al subir a 40, cada raza aprende tres poderes
   más, con su propio estilo. Los enseña su maestro pagando.
     - Magia: se suman a A.Seed.spells (mismas mecánicas que ya existen).
     - Técnicas: se agregan a A.Seed.techAlto[raza] (techniques.js las suma).
     - Escuelas: r41, r45 y r49 en A.Seed.schools.
   El ángel, que casi no tenía con qué pegar, aprende en el 41 una espada
   de luz (v3.193.0: perdía casi todas las peleas contra jefes altos).
   ============================================================ */
(function (A) {
  'use strict';
  A.Seed = A.Seed || {};
  const S = (race, rank, o) => Object.assign({ icon: '', _source: 'v3203', racial: race, schoolRank: rank, tier: rank }, o);

  // v3.240.0: el Coro celestial del ángel, el Reino de los sueños del hada y la Masacre del orco
  // repetían el id de su poder del 21/25. Los hechizos pisaban al viejo (el del 21/25 pasaba a ser
  // el del 49) y la técnica del orco quedaba afuera. Ahora tienen id propio (*_alto); a quien ya
  // sabía el viejo se le da también el nuevo (migración en schools.js, onLoaded).
  const SPELLS = [
    // ---- Humano: marcas y duelo ----
    S('humano', 41, { id: 'estocada_leyenda', name: 'Estocada de leyenda', iconName: 'target', damage: '11d8', manaCost: 22, school: 'arcane', sure: true, cooldown: 3, vsMarked: 2,
      description: 'La estocada que cuentan las canciones: no falla (11d8) y contra un blanco marcado pega el doble.' }),
    S('humano', 45, { id: 'estandarte_heroe', quick: true, name: 'Estandarte del héroe', iconName: 'target', manaCost: 18, school: 'arcane', cooldown: 7,
      partyBuff: { turns: 4, stat: 'damage', mods: { precision: 4, damage: 7 } },
      description: 'Levantás tu estandarte y todo el grupo pelea mejor: +4 de precisión y +7 de daño por 4 turnos. Es rápido.' }),
    S('humano', 49, { id: 'ultimo_duelo', name: 'El último duelo', iconName: 'spark', damage: '8d8', manaCost: 36, school: 'arcane', area: true, sure: true, cooldown: 5,
      seal: { turns: 3, prec: 4, dmg: 9 },
      description: 'Desafiás a todos a la vez: 8d8 a cada enemigo (no falla) y por 3 turnos, contra ellos, +4 de precisión y +9 de daño.' }),
    // ---- Elfo: luz de luna, puntería ----
    S('elfo', 41, { id: 'flecha_aurora', name: 'Flecha de la aurora', iconName: 'stars', damage: '11d8', manaCost: 22, school: 'light', sure: true, cooldown: 3,
      expose: { value: 5, turns: 2 },
      description: 'Una flecha con la primera luz del día: no falla (11d8) y deja a tu blanco al descubierto (-5 de defensa por 2 turnos).' }),
    S('elfo', 45, { id: 'bosque_plateado', quick: true, name: 'Bosque plateado', iconName: 'moon', manaCost: 18, school: 'light', cooldown: 6,
      partyBuff: { turns: 3, stat: 'defense', mods: { defense: 6, precision: 4 } },
      description: 'El bosque de los elfos antiguos protege a tu grupo: +6 de defensa y +4 de precisión por 3 turnos. Es rápido.' }),
    S('elfo', 49, { id: 'lluvia_estrellas', name: 'Lluvia de estrellas', iconName: 'stars', damage: '9d8', manaCost: 42, school: 'light', area: true, cooldown: 5,
      expose: { value: 5, turns: 3 }, statusEffect: { type: 'blind', chance: 0.6, turns: 2, value: 1 },
      description: 'Caen las estrellas sobre todos los enemigos: 9d8 a cada uno, -5 de defensa por 3 turnos y pueden quedar ciegos (60%).' }),
    // ---- Mediano: suerte ----
    S('mediano', 41, { id: 'moneda_trucada', name: 'Moneda trucada', iconName: 'dice', damage: '10d6', manaCost: 18, school: 'nature', cooldown: 2,
      lucky: { chance: 0.65, mult: 2.2 },
      description: 'Siempre sale cara: 10d6 de daño y 65% de que pegue más del doble.' }),
    S('mediano', 45, { id: 'herradura_plata', quick: true, name: 'Herradura de plata', iconName: 'clover', manaCost: 14, school: 'nature', cooldown: 8,
      buff: { turns: 4, stat: 'precision', mods: { advantage: 1, defense: 6, dodgeNext: 2 } },
      description: 'Por 4 turnos tirás dos dados y te quedás con el mejor, +6 de defensa, y los dos próximos golpes que te iban a dar pasan de largo. Es rápido.' }),
    S('mediano', 49, { id: 'golpe_suerte', name: 'Golpe de suerte', iconName: 'clover', damage: '8d6', manaCost: 34, school: 'nature', area: true, cooldown: 5,
      lucky: { chance: 0.5, mult: 2 },
      description: 'Una piedrita tirada con mucha suerte rebota en todos: 8d6 a cada enemigo y 50% de que a cada uno le pegue el doble.' }),
    // ---- Dracónido: fuego y escamas ----
    S('draconido', 41, { id: 'aliento_volcan', name: 'Aliento de volcán', iconName: 'breath', damage: '8d8', manaCost: 30, school: 'fire', area: true, cooldown: 4,
      statusEffect: { type: 'fire', chance: 0.7, turns: 2, value: 6 },
      description: 'Echás el fuego de un volcán: 8d8 a cada enemigo y casi todos se queman (70%).' }),
    S('draconido', 45, { id: 'escamas_diamante', quick: true, name: 'Escamas de diamante', iconName: 'shield', manaCost: 18, school: 'fire', cooldown: 7,
      buff: { turns: 3, stat: 'armor', mods: { armor: 8, damage: 4, swapNext: 2 } },
      description: 'Tus escamas se vuelven diamante: por 3 turnos, +8 de armadura, +4 de daño y los dos próximos golpes que te tiren rebotan enteros contra el que los tiró. Es rápido.' }),
    S('draconido', 49, { id: 'rey_dragones', quick: true, name: 'Rey de los dragones', iconName: 'breath', manaCost: 24, school: 'fire', cooldown: 9,
      buff: { turns: 4, stat: 'armor', mods: { armor: 8, damage: 9 }, resist: ['fire'], touch: { status: 'fire', chance: 0.7, turns: 2, value: 7 } },
      description: 'Todos los dragones te reconocen como rey: por 4 turnos, +8 de armadura, +9 de daño, el fuego no te hace nada y el que te toca se quema (70%). Es rápido.' }),
    // ---- Vampiro: sangre ----
    S('vampiro', 41, { id: 'rio_sangre', name: 'Río de sangre', iconName: 'bleed', damage: '12d8', manaCost: 22, school: 'shadow', cooldown: 3, drainPct: 0.55,
      description: 'La sangre de tu blanco corre hacia vos como un río: 12d8 de daño y te curás más de la mitad de lo que hiciste.' }),
    S('vampiro', 45, { id: 'noche_sin_fin', name: 'Beso eterno', iconName: 'bleed', damage: '12d8', manaCost: 22, school: 'shadow', cooldown: 4, drainPct: 0.5,
      stunChance: 1, noBoss: true,
      description: 'Le das el beso del vampiro: 12d8, te curás la mitad y queda hipnotizado: pierde su próximo turno (los jefes no).' }),
    S('vampiro', 49, { id: 'banquete_sangre', name: 'Banquete de sangre', iconName: 'bleed', damage: '7d8', manaCost: 40, school: 'shadow', area: true, cooldown: 5, drainPct: 0.4,
      description: 'Bebés de todos a la vez: 7d8 a cada enemigo y te curás el 40% de todo lo que hiciste.' }),
    // ---- Elfo oscuro: maldiciones y sombra ----
    S('elfo_oscuro', 41, { id: 'daga_abismo', name: 'Daga del abismo', iconName: 'skull', damage: '12d8', manaCost: 22, school: 'shadow', sure: true, cooldown: 3,
      vsStatus: { types: ['curse', 'blind'], mult: 1.7 },
      description: 'Una daga hecha de la sombra más honda: no falla (12d8) y si tu blanco está maldito o ciego, un 70% más.' }),
    S('elfo_oscuro', 45, { id: 'telarana_sombra', name: 'Telaraña de sombra', iconName: 'blind', damage: '6d8', manaCost: 32, school: 'shadow', area: true, cooldown: 5,
      curse: { amount: 4, turns: 3 }, statusEffect: { type: 'blind', chance: 0.65, turns: 2, value: 1 },
      description: 'Una telaraña de sombra los envuelve a todos: 6d8 a cada enemigo, malditos por 3 turnos y pueden quedar ciegos (65%).' }),
    S('elfo_oscuro', 49, { id: 'reina_sombras', name: 'Reina de las sombras', iconName: 'blind', damage: '9d8', manaCost: 42, school: 'shadow', area: true, cooldown: 5,
      curse: { amount: 4, turns: 3 }, statusEffect: { type: 'blind', chance: 0.7, turns: 2, value: 1 },
      description: 'Todas las sombras te obedecen: 9d8 a cada enemigo, malditos por 3 turnos y casi todos quedan ciegos (70%).' }),
    // ---- Gnomo: electricidad ----
    S('gnomo', 41, { id: 'canon_tesla', name: 'Cañón Tesla', iconName: 'spark', damage: '12d8', manaCost: 30, school: 'arcane', cooldown: 2,
      statusEffect: { type: 'shock', chance: 0.55, turns: 2, value: 1 }, refund: { status: 'shock', mana: 14 },
      description: 'Tu invento más loco: 12d8 y puede electrizar (55%). Si tu blanco ya estaba electrizado, te devuelve 14 de maná.' }),
    S('gnomo', 45, { id: 'gran_automata', name: 'Gran autómata', iconName: 'spark', manaCost: 24, school: 'arcane', cooldown: 6,
      summon: { kind: 'torreta', species: 'robot_centinela', name: 'Gran autómata', hp: [130, 130, 130, 130, 130], dice: ['6d8', '6d8', '6d8', '6d8', '6d8'], armor: [8, 8, 8, 8, 8], attacks: 3, powerPct: 0.5, verb: 'aplasta a',
        status: { type: 'shock', chance: 0.5, turns: 2, value: 1 }, bye: 'El gran autómata se queda sin cuerda y se sienta.', say: 'Le das cuerda a tu gran autómata: un gigante de latón que camina echando chispas.' },
      description: 'Despertás un autómata gigante (130 de vida, 6d8 por golpe, puede electrizar) que pelea 3 turnos a tu lado.' }),
    S('gnomo', 49, { id: 'tormenta_electrica', name: 'Tormenta de mil rayos', iconName: 'storm', damage: '10d6', manaCost: 44, school: 'arcane', area: true, cooldown: 5,
      statusEffect: { type: 'shock', chance: 0.75, turns: 2, value: 1 }, stunChance: 0.35, noBoss: true,
      description: 'Mil rayos a la vez: 10d6 a cada enemigo, electrizados (75%) y pueden quedar aturdidos (35%; los jefes no).' }),
    // ---- Alienígena: mente y nave ----
    S('alienigena', 41, { id: 'onda_mental', name: 'Onda mental', iconName: 'signal', damage: '12d8', manaCost: 30, school: 'arcane', cooldown: 3,
      stagger: { value: 6 }, mind: true,
      description: 'Una onda que le revuelve los pensamientos: 12d8 y queda desequilibrado (-6 de precisión en su próximo ataque).' }),
    S('alienigena', 45, { id: 'agujero_negro', name: 'Agujero negro', iconName: 'arcane', damage: '7d8', manaCost: 32, school: 'arcane', area: true, cooldown: 4,
      statusEffect: { type: 'prone', chance: 0.75, turns: 1, value: 1 },
      description: 'Abrís un agujero negro chiquito: 7d8 a cada enemigo y casi todos caen al suelo (75%).' }),
    S('alienigena', 49, { id: 'flota_estelar', name: 'Flota estelar', iconName: 'signal', damage: '10d8', manaCost: 46, school: 'arcane', area: true, cooldown: 5,
      expose: { value: 5, turns: 3 },
      description: 'Llega toda la flota de tu planeta: 10d8 a cada enemigo y quedan al descubierto (-5 de defensa por 3 turnos).' }),
    // ---- Infernal: fuego del abismo ----
    S('infernal', 41, { id: 'tridente_infernal', name: 'Tridente infernal', iconName: 'fire', damage: '12d8', manaCost: 30, school: 'fire', cooldown: 2,
      detonate: { status: 'fire', dice: '7d8' }, statusEffect: { type: 'fire', chance: 0.55, turns: 2, value: 7 },
      description: 'Un tridente de fuego negro: 12d8. Si tu blanco ya se quemaba, explota (7d8 más). Puede quemar (55%).' }),
    S('infernal', 45, { id: 'contrato_eterno', name: 'Contrato eterno', iconName: 'fire', manaCost: 10, school: 'fire', quick: true, cooldown: 5,
      firePact: { hpPct: 0.08, mult: 1.9, turns: 3, contract: 0.25 },
      description: 'Firmás con sangre (8% de tu vida) un contrato que no se rompe: por 3 turnos tus hechizos de daño pegan casi el doble, y si en ese tiempo te iban a matar, el abismo no te deja ir: quedás en pie con un cuarto de tu vida (una vez por pelea). Es rápido.' }),
    S('infernal', 49, { id: 'trono_fuego', name: 'Trono de fuego', iconName: 'fireball', damage: '10d8', manaCost: 46, school: 'fire', area: true, cooldown: 5,
      statusEffect: { type: 'fire', chance: 0.85, turns: 2, value: 8 }, buff: { turns: 3, stat: 'regen', mods: { burnFeed: 1 } },
      description: 'Te sentás en el trono del infierno: 10d8 a cada enemigo, casi todos se queman (85%) y por 3 turnos sos el señor de ese fuego: cada vez que una quemadura les saca vida a tus enemigos, esa vida pasa a vos.' }),
    // ---- Ángel: proteger al grupo (y en el 41, por fin, una espada) ----
    S('angel', 41, { id: 'espada_luz', name: 'Espada de luz', iconName: 'sun', damage: '13d8', manaCost: 22, school: 'holy', sure: true, cooldown: 2, drainPct: 0.35,
      description: 'Una espada hecha de luz que no falla: 13d8, y te curás un tercio de lo que hiciste.' }),
    S('angel', 45, { id: 'muralla_cielo', name: 'Muralla del cielo', iconName: 'shield', manaCost: 20, school: 'holy', cooldown: 5,
      ward: { amount: [60, 60, 60, 60, 60], turns: 3 }, partyBuff: { turns: 3, stat: 'armor', mods: { armor: 5 } },
      description: 'Una muralla de luz frena 60 de daño por 3 turnos, y todo tu grupo tiene +5 de armadura.' }),
    S('angel', 49, { id: 'coro_celestial_alto', name: 'Coro celestial', iconName: 'sun', damage: '8d8', manaCost: 44, school: 'holy', area: true, cooldown: 6,
      partyHeal: { dice: '8d8', regen: 6, turns: 3, cleanse: true },
      description: 'Canta todo el cielo: 8d8 a cada enemigo, y tu grupo se cura (8d8), se saca los estados malos y recupera 6 de vida por turno durante 3 turnos.' }),
    // ---- Hada: engaños y sueños ----
    S('hada', 41, { id: 'polvo_olvido', name: 'Polvo del olvido', iconName: 'stars', damage: '11d6', manaCost: 22, school: 'light', cooldown: 4,
      shrink: { turns: 3 }, stagger: { value: 5 },
      description: 'Se olvida hasta de su tamaño: 11d6, queda chiquito 3 turnos (pega mucho menos) y desequilibrado (-5 de precisión).' }),
    S('hada', 45, { id: 'ronda_hadas', name: 'Ronda de hadas', iconName: 'blind', damage: '8d6', manaCost: 32, school: 'light', area: true, cooldown: 4,
      stagger: { value: 5 }, statusEffect: { type: 'blind', chance: 0.6, turns: 2, value: 1 },
      description: 'Todas las hadas bailan alrededor: 8d6 a cada enemigo, desequilibrados (-5 de precisión) y pueden quedar ciegos (60%).' }),
    S('hada', 49, { id: 'reino_suenos_alto', name: 'Reino de los sueños', iconName: 'moon', damage: '8d8', manaCost: 44, school: 'light', area: true, cooldown: 6,
      sleep: { chance: 0.9, bossStagger: 6 },
      description: 'Los llevás a todos al reino de los sueños: 8d8 a cada enemigo y casi todos se duermen (90%). Los jefes no, pero quedan desequilibrados.' }),
    // ---- Dríade: raíces y bosque ----
    S('driade', 41, { id: 'espinas_mundo', name: 'Espinas del mundo', iconName: 'herb', damage: '8d6', manaCost: 20, school: 'nature', cooldown: 4,
      stun: 1, statusEffect: { type: 'poison', chance: 0.75, turns: 3, value: 6 },
      description: 'Las espinas de las raíces del mundo: 8d6, tu blanco queda atrapado un turno y se puede envenenar (75%).' }),
    S('driade', 45, { id: 'primavera_eterna', name: 'Primavera eterna', iconName: 'heal', damage: '5d6', manaCost: 28, school: 'nature', area: true, cooldown: 5,
      statusEffect: { type: 'poison', chance: 0.8, turns: 3, value: 6 }, partyHeal: { dice: '6d8', regen: 5, turns: 3, cleanse: true },
      description: 'Florece todo y el polen vuela: a los enemigos les hace 5d6 y los envenena (80%); a tu grupo lo cura (6d8), le saca los estados malos y recupera 5 de vida por turno durante 3 turnos.' }),
    S('driade', 49, { id: 'bosque_antiguo', name: 'Bosque antiguo', iconName: 'herb', manaCost: 36, school: 'nature', cooldown: 6,
      summon: { kind: 'arbol', species: 'ent', name: 'Bosque antiguo', hp: [170, 170, 170, 170, 170], dice: ['7d8', '7d8', '7d8', '7d8', '7d8'], armor: [9, 9, 9, 9, 9], attacks: 3, powerPct: 0.5, verb: 'aplasta a',
        bye: 'El bosque antiguo vuelve a echar raíces y se queda quieto.', say: 'Se levanta un bosque entero: árboles más viejos que los reinos caminan a tu lado.' },
      partyBuff: { turns: 3, stat: 'regen', mods: { regen: 6 } },
      description: 'Despertás un bosque antiguo (170 de vida, 7d8 por golpe) que pelea 3 turnos a tu lado, y tu grupo recupera 6 de vida por turno.' }),
  ];
  A.Seed.spells = (A.Seed.spells || []).concat(SPELLS);

  // ---- Técnicas (las razas que pelean con energía) ----
  const pct = (m) => `${Math.round(A.Balance.techMult(m) * 100)}%`; // v3.236.0: con el ajuste de las técnicas
  const prone = (chance) => ({ type: 'prone', chance, turns: 1 });
  const T = (o) => Object.assign({ ai: 'always' }, o);
  const TECH = {
    enano: [
      T({ id: 'martillo_runico', rank: 41, name: 'Martillo rúnico', icon: 'hammer', cd: 5,
        strike: { mult: 2.4, status: prone(0.6) }, buff: { turns: 2, mods: () => ({ armor: 7, reflect: 0.35, taunt: 1 }) },
        text: () => `Un martillazo con runas al ${pct(2.4)} que puede voltear (60%) y, por 2 rondas, todos te pegan a vos con +7 de armadura, y el que te pega recibe el 35% del golpe.`,
        say: 'Las runas del martillo se prenden y la piedra tiembla.' }),
      T({ id: 'forja_dioses', rank: 45, name: 'La forja de los dioses', icon: 'shield', cd: 6,
        strike: { mult: 1.4 }, buff: { turns: 3, mods: () => ({ armor: 9, dmgTaken: 0.3, damage: 4 }), allies: { armor: 4 } },
        text: () => `Un golpe al ${pct(1.4)} y, por 3 rondas, +9 de armadura, +4 de daño y todo el daño que recibís baja un 30% (en grupo, tus compañeros +4 de armadura).`,
        say: 'Te sentís hecho en la misma forja que los martillos de los dioses.' }),
      T({ id: 'raiz_montana', rank: 49, name: 'Raíz de la montaña', icon: 'crown', cd: 7,
        strike: { mult: 3 }, buff: { turns: 3, mods: () => ({ dmgTaken: 0.45, armor: 6, regen: 10 }) },
        text: () => `Sos la raíz de todas las montañas: un golpe al ${pct(3)} y, por 3 rondas, el daño que recibís baja un 45%, +6 de armadura y recuperás 10 de vida por turno.`,
        say: 'Echás raíces en la piedra: nada te mueve.' }),
    ],
    orco: [
      T({ id: 'masacre_alto', rank: 41, name: 'Masacre', icon: 'swords', cd: 5,
        random: { hits: 6, mult: 0.95 },
        text: () => `Seis golpes a enemigos al azar, cada uno con su tirada y el ${pct(0.95)} del daño.`,
        say: 'Ya no pensás: solo pegás.' }),
      T({ id: 'furia_ancestral', rank: 45, name: 'Furia ancestral', icon: 'warning', cd: 6,
        strike: { mult: 1.8 }, buff: { turns: 3, mods: () => ({ damage: 9, precision: 4, lifesteal: 0.2 }) },
        text: () => `Un golpe al ${pct(1.8)} y la furia de todos los orcos que vinieron antes: por 3 rondas, +9 de daño, +4 de precisión y el 20% de lo que pegás vuelve como vida.`,
        say: 'La furia de tus abuelos te llena el pecho.' }),
      T({ id: 'fin_guerra', rank: 49, name: 'El fin de la guerra', icon: 'crown', cd: 8,
        double: { n: 5, mult: 1 }, foes: { status: 'stagger', value: () => 6, turns: 2 },
        text: () => 'Cinco golpes seguidos con todo tu daño (si uno tumba a tu blanco, el siguiente va a otro), y todos los enemigos quedan desequilibrados (−6 de precisión en su próximo ataque).',
        say: 'Esta guerra la terminás vos.' }),
    ],
    robot: [
      T({ id: 'nanobots', rank: 41, name: 'Nanobots', icon: 'shield', cd: 5,
        repair: { pct: 0.28 }, strike: { mult: 1.5 },
        text: () => `Millones de nanobots te arreglan en un segundo: recuperás el 28% de tu vida, te sacás los estados malos y pegás un golpe al ${pct(1.5)}.`,
        say: 'Nanobots desplegados. Daños: cero.' }),
      T({ id: 'sobrecarga_total', rank: 45, name: 'Sobrecarga total', icon: 'target', cd: 8,
        resetOthers: true, strike: { mult: 1.9, prec: 7, vsStatus: { types: ['shock', 'blind', 'stun', 'prone'], mult: 2.4 } },
        text: () => `Toda la energía a un solo golpe: ${pct(1.9)} con +7 de precisión (contra un blanco electrizado, ciego, aturdido o en el suelo, ${pct(2.4)} de eso) y tus otras técnicas quedan listas.`,
        say: 'SOBRECARGA TOTAL. Todos los fusibles, quemados.' }),
      T({ id: 'singularidad', rank: 49, name: 'Singularidad', icon: 'swords', cd: 8,
        double: { n: 4, mult: 1.2 }, buff: { turns: 3, mods: () => ({ damage: 8, precision: 5, armor: 5 }) },
        text: () => `Llegaste a la singularidad: cuatro golpes al ${pct(1.2)} y, por 3 rondas, +8 de daño, +5 de precisión y +5 de armadura.`,
        say: 'SINGULARIDAD ALCANZADA. Ya no sos una máquina: sos lo que viene.' }),
    ],
    goliat: [
      T({ id: 'tirar_montana', rank: 41, name: 'Tirar una montaña', icon: 'hammer', cd: 5,
        strike: { mult: 3.2, prec: 4, status: prone(0.75) }, splash: { mult: 0.8 },
        text: () => `Ya no es un monte, es la montaña entera: tu blanco recibe un golpe al ${pct(3.2)} (+4 de precisión) y cae (75%); los demás, uno al ${pct(0.8)}.`,
        say: 'Levantás la montaña entera sobre la cabeza.' }),
      T({ id: 'sangre_gigantes', rank: 45, name: 'Sangre de gigantes', icon: 'hammer', cd: 6,
        strike: { mult: 1.8 }, buff: { turns: 3, mods: () => ({ damage: 9, armor: 6 }) },
        text: () => `Un golpe al ${pct(1.8)} y la sangre de los primeros gigantes: +9 de daño y +6 de armadura por 3 rondas.`,
        say: 'Tu sangre se acuerda de los gigantes del principio del mundo.' }),
      T({ id: 'fin_mundo_golpe', rank: 49, name: 'El fin del mundo', icon: 'hammer', cd: 7,
        sweep: { mult: 2.1, status: prone(0.75) },
        text: () => `Golpeás tan fuerte que se termina el mundo: cada enemigo recibe un golpe al ${pct(2.1)} (cada uno con su tirada) y casi todos caen (75%).`,
        say: 'Levantás los dos puños y el cielo se agacha.' }),
    ],
    minotauro: [
      T({ id: 'estampida_mil', rank: 41, name: 'Estampida de mil toros', icon: 'swords', cd: 5,
        random: { hits: 6, mult: 1, status: prone(0.4) },
        text: () => `Seis cornadas a enemigos al azar, cada una con su tirada y todo tu daño; cada una puede derribar (40%).`,
        say: 'Detrás tuyo vienen mil toros.' }),
      T({ id: 'laberinto_mundo', rank: 45, name: 'El laberinto del mundo', icon: 'warning', cd: 6,
        strike: { mult: 1.8, status: { type: 'grab', chance: 1, turns: 3 } }, mark: { prec: 5, turns: 3 }, buff: { turns: 3, mods: () => ({ damage: 8 }) },
        text: () => `El mundo entero es tu laberinto: un golpe al ${pct(1.8)}, queda atrapado 3 turnos, y por 3 rondas le pegás con +5 de precisión y +8 de daño.`,
        say: 'Todos los caminos llevan a vos.' }),
      T({ id: 'toro_cielo', rank: 49, name: 'El toro del cielo', icon: 'crown', cd: 7,
        strike: { mult: 3.6, status: prone(0.75) }, cleave: { mult: 1.5 },
        text: () => `La carga del toro del cielo: tu blanco recibe un golpe al ${pct(3.6)} y cae (75%), y otro enemigo recibe uno al ${pct(1.5)}.`,
        say: 'Bajás los cuernos y el suelo se parte a tu paso.' }),
    ],
    licantropo: [
      T({ id: 'colmillos_eclipse', rank: 41, name: 'Colmillos del eclipse', icon: 'paw', cd: 4,
        strike: { mult: 2.2 }, bleed: { value: () => 11, turns: 3 },
        text: () => `Una mordida al ${pct(2.2)} con colmillos de eclipse: si pega, tu blanco sangra 11 por turno (3 turnos).`,
        say: 'La luna se tapa y vos mordés.' }),
      T({ id: 'caceria_salvaje', rank: 45, name: 'Cacería salvaje', icon: 'paw', cd: 6,
        double: { n: 3, mult: 1.1 }, buff: { turns: 3, mods: () => ({ damage: 6, lifesteal: 0.35 }), allies: { damage: 4 } },
        text: () => `Tres zarpazos al ${pct(1.1)} y, por 3 rondas, +6 de daño y el 35% de lo que pegás vuelve como vida (en grupo, tus compañeros +4 de daño).`,
        say: 'Empieza la cacería salvaje: corrés por el cielo con la manada.' }),
      T({ id: 'devorador_lunas', rank: 49, name: 'Devorador de lunas', icon: 'crown', cd: 7,
        strike: { mult: 3 }, bleed: { value: () => 13, turns: 3 }, chase: { mult: 1.5 }, buff: { turns: 3, mods: () => ({ damage: 8 }) },
        text: () => `El salto del que se come la luna: un golpe al ${pct(3)} que hace sangrar (13 por turno); si tu presa cae, saltás sobre otra con un golpe al ${pct(1.5)}; y por 3 rondas, +8 de daño.`,
        say: 'Abrís la boca y la luna desaparece.' }),
    ],
  };
  A.Seed.techAlto = A.Seed.techAlto || {};
  for (const race of Object.keys(TECH)) A.Seed.techAlto[race] = (A.Seed.techAlto[race] || []).concat(TECH[race]);

  // ---- Escuelas: lo que enseña el maestro en el 41, 45 y 49 ----
  const RANK_IDS = {};
  for (const sp of SPELLS) (RANK_IDS[sp.racial] || (RANK_IDS[sp.racial] = [])).push(sp.id);
  for (const race of Object.keys(TECH)) RANK_IDS[race] = TECH[race].map((t) => t.id);
  for (const sc of A.Seed.schools || []) {
    const ids = RANK_IDS[sc.race];
    if (!ids) continue;
    sc.r41 = ids[0]; sc.r45 = ids[1]; sc.r49 = ids[2];
  }
})(window.Aventurs);
