/* ============================================================
   Aventurs — Lo propio de cada criatura de los mundos nuevos (v3.236.0)

   Pedido de Anibal: "que cada criatura y jefe sea única". En v3.102.0
   las criaturas de entonces recibieron su habilidad propia
   (firmas-criaturas.js), pero las de los mundos que vinieron después
   (el Vacío, Nácar, el Jardín, El Otro Lado, el Norte, Camelot, los
   círculos del Infierno y Marte) solo tenían habilidades prestadas.

   Acá:
     OWN    habilidades nuevas (mismo formato que la biblioteca de skills.js).
            Además del formato de siempre entienden (identidad.js):
              self    { type: guard|rally|exposed, value, turns }  lo que le queda a ella después
              onHit2  { type, save, turns, chance }                 un segundo estado al pegar
              stat    { attack, defense, armor }                    pasiva de números
              when    hurt | healthy | allies | alone               cuándo vale ese stat
              vs      { type, attack, dmg }                         contra el que tiene ese estado
              hitStatus { type, chance, turns }                     sus golpes a veces dejan algo
    SIGN   criatura -> su habilidad propia (se suma a A.Firmas.SIGN).
    REMAP  a quién se le saca una habilidad que no le va (poderes de ángel
           en los dioses del norte) o que era la propia de otra criatura,
           y qué se le suma. Se aplica en memoria: el seed no cambia.
   ============================================================ */

(function (A) {
  'use strict';

  const FAIL = {
    bleed: 'La herida sangra.', poison: 'El veneno te entra en la sangre.', fire: 'Te prendés fuego.', cold: 'El frío te entumece.',
    blind: 'Quedás encandilado.', silence: 'No te sale la magia.', prone: 'Caés al suelo.', fear: 'Te tiemblan las piernas.',
    grab: 'Quedás atrapado.', corrode: 'Se te carcome el equipo.', weak: 'Te tiemblan los brazos: pegás más flojo.',
    shred: 'Te rompe la armadura (−2).', curse: 'Quedás maldito.', stun: 'Perdés tu próximo turno.', charm: 'No le podés levantar la mano.',
    slow: 'Te pesa el cuerpo: jugás último.', petrify: 'Se te ponen duras las piernas, como de piedra.', wet: 'Quedás empapado.',
    exposed: 'Te deja abierto: te cuesta esquivar.', noheal: 'La herida no cierra: no te podés curar.',
  };
  const RESIST = {
    bleed: 'Te cubrís y no corta hondo.', poison: 'Aguantás el veneno.', fire: 'Te apagás a tiempo.', cold: 'Te sacudís el frío.',
    blind: 'Cerrás los ojos a tiempo.', silence: 'Mantenés la concentración.', prone: 'Mantenés el equilibrio.', fear: 'No le tenés miedo.',
    grab: 'Te zafás a tiempo.', corrode: 'Tu equipo aguanta.', weak: 'Aguantás firme.', shred: 'La armadura aguanta.',
    curse: 'La maldición no te agarra.', stun: 'Aguantás de pie.', charm: 'No te dejás llevar.', slow: 'Seguís a tu ritmo.',
    petrify: 'Te movés rápido y no te agarra.', wet: 'Te corrés a tiempo.', exposed: 'No te descuidás.', noheal: 'La herida cierra igual.',
  };
  const on = (a) => (a ? { type: a[0], save: a[1], turns: a[2], chance: a[3] } : undefined);

  // ---------- fábricas (para no repetir lo mismo 150 veces) ----------
  function ST(name, icon, text, o) {
    const oh = on(o.on);
    return {
      kind: 'active', name, icon, cd: o.cd || 4, act: 'strike', mult: o.mult, atk: o.atk, pierce: o.pierce, drain: o.drain,
      onHit: oh, onHit2: on(o.on2), self: o.self, steal: o.steal, dispel: o.dispel, vsMult: o.vs,
      fail: o.fail || (oh ? FAIL[oh.type] : undefined), resist: o.resist || (oh ? RESIST[oh.type] : undefined),
      text, hit: [o.hit], miss: [o.miss || '{E} lo intenta, pero no te alcanza.'], own: [o.own || `{P} usa ${name.toLowerCase()} contra {e}: {d} de daño.`],
    };
  }
  function DB(name, icon, text, o) {
    return {
      kind: 'active', name, icon, cd: o.cd || 4, act: 'debuff', area: o.area, save: o.save, status: o.status, turns: o.turns || 2, dcMod: o.dc,
      extra: o.extra, self: o.self, text, use: [o.use], fail: o.fail || FAIL[o.status], resist: o.resist || RESIST[o.status],
    };
  }
  function AR(name, icon, text, o) { // daño a todos (temblor o aliento)
    return {
      kind: 'active', name, icon, cd: o.cd || 5, act: o.element ? 'breath' : 'quake', element: o.element, mult: o.mult || 0.8, save: o.save,
      status: o.status, turns: o.turns || 2, self: o.self, text, use: [o.use], fail: o.fail, resist: o.resist, pet: o.pet || 'También alcanza a {p}: {d} de daño.',
    };
  }
  function MU(name, icon, text, o) { return { kind: 'active', name, icon, cd: o.cd || 4, act: 'multi', hits: o.hits || 2, atk: o.atk, self: o.self, text, use: [o.use] }; }
  function GU(name, icon, text, o) { return { kind: 'active', name, icon, cd: o.cd || 4, act: 'guard', value: o.value || 3, turns: o.turns || 2, self: o.self, text }; }
  function HE(name, icon, text, o) { return { kind: 'active', name, icon, cd: o.cd || 4, act: o.ally ? 'healAlly' : 'heal', amount: o.amount || 0.2, when: 'hurt', self: o.self, say: o.say, ownSay: o.ownSay, text }; }
  function RA(name, icon, text, o) { return { kind: 'active', name, icon, cd: o.cd || 5, act: 'rally', first: true, value: o.value || 1, turns: o.turns || 3, self: o.self, text, use: [o.use], alone: [o.alone || o.use] }; }
  function BO(name, icon, text, o) {
    return { kind: 'active', name, icon, cd: o.cd || 4, act: 'bolt', mult: o.mult || 1, save: o.save || 'ingenio', self: o.self, text,
      bolt: { element: o.element || 'arcane', status: o.status || null, turns: o.turns || 2, use: o.use, fail: o.fail } };
  }
  function PA(name, icon, text, o) { return Object.assign({ kind: 'passive', name, icon, text }, o); }

  const OWN = {
    // ================= El Vacío =================
    hambre_vacia: ST('Boca vacía', 'skull', 'Se te prende y chupa lo que tengas adentro: se cura la mitad del daño, y si no lo resistís quedás débil (−2 de daño).',
      { drain: 0.5, on: ['weak', 'fuerza', 2], hit: '{E} se te prende y chupa: {d} de daño.' }),
    salto_umbral: ST('Salto desde el umbral', 'moon', 'Sale de la sombra de una puerta que no existe: +2 de precisión y, si no lo resistís, quedás asustado.',
      { atk: 2, on: ['fear', 'ingenio', 2], hit: '{E} sale de una puerta que no estaba ahí: {d} de daño.' }),
    filamento_nada: ST('Filamento de nada', 'spark', 'Te roza con un filamento que no está hecho de nada: poco daño, si no lo resistís te deja lento (jugás último).',
      { mult: 0.7, on: ['slow', 'fuerza', 2], hit: 'Un filamento de {e} te roza y se te duerme el cuerpo: {d} de daño.' }),
    eco_hueco: PA('Hueca', 'shield', 'Está vacía por dentro: los golpes resuenan y se pierden (+2 de armadura), pero el veneno y el sangrado no le hacen nada.', { stat: { armor: 2 }, immune: ['poison', 'bleed'] }),
    olvido: DB('Perfume del olvido', 'stars', 'Te olvidás de cómo se hacía la magia: si no lo resistís, no podés usar magia y quedás débil por 2 turnos.',
      { status: 'silence', save: 'ingenio', turns: 2, extra: 'thenWeak', use: '{E} abre los pétalos y el aire huele a algo que ya no recordás.' }),
    juramento_vacio: GU('Juramento vacío', 'shield', 'Repite un juramento que ya nadie recuerda: +4 de defensa por 2 turnos, ataca igual y pega con +1 de precisión y daño.',
      { value: 4, turns: 2, self: { type: 'rally', value: 1, turns: 2 } }),
    ala_cortante: ST('Ala que corta', 'feather', 'Pasa rozando con el borde del ala: te hace sangrar y vuelve a subir (+2 de defensa hasta su próximo turno).',
      { on: ['bleed', 'agilidad', 2], self: { type: 'guard', value: 2, turns: 1 }, hit: '{E} pasa rozando con el ala: {d} de daño.' }),
    hambre_cria: PA('Cría con hambre', 'heart', 'Cada vez que muerde a alguien que ya sangra o está envenenado se cura un tercio del daño.', { vs: { type: ['bleed', 'poison'], lifesteal: 0.33 } }),
    mirada_errante: DB('Mirada que deshace', 'eye', 'Te mira y te deshace las mejoras: si no lo resistís, perdés las mejoras que tenías encima.',
      { status: 'dispel', save: 'ingenio', use: 'El ojo gira hacia vos y deja de parpadear.' }),
    paso_coloso: AR('Paso del coloso', 'arrow-down', 'Da un paso y el suelo se hunde en la nada: daño a todos y el que no lo resiste queda lento.',
      { mult: 0.8, save: 'agilidad', status: 'slow', turns: 2, use: '{E} da un paso y el suelo se hunde hacia ningún lado.', fail: 'El suelo se te va de los pies: {d} de daño.', resist: 'Saltás antes de que se hunda.' }),
    grito_mudo: DB('Grito mudo', 'silence', 'Abre la boca y no sale nada, pero todos lo sienten: el que no lo resiste no puede usar magia por 2 turnos.',
      { area: true, status: 'silence', save: 'ingenio', turns: 2, use: '{E} grita sin sonido. Se te tapan los oídos igual.' }),

    // ================= Reino de Nácar =================
    latigazo_kelp: ST('Latigazo eléctrico', 'spark', 'Te enrolla como un alga y suelta una descarga: si no lo resistís, perdés el próximo turno y quedás empapado.',
      { mult: 0.8, on: ['stun', 'fuerza', 1], on2: ['wet', null, 2, 'ifstun'], hit: '{E} te enrolla y suelta la descarga: {d} de daño.' }),
    carga_caballito: ST('Carga de caballito', 'arrow-up', 'Carga con la cola enroscada: te tira al suelo si no lo resistís y se queda firme (+2 de defensa hasta su próximo turno).',
      { mult: 1.1, on: ['prone', 'fuerza', 1], self: { type: 'guard', value: 2, turns: 1 }, hit: '{E} carga con la cola enroscada: {d} de daño.' }),
    inflarse: GU('Inflarse', 'shield', 'Se infla como una pelota de espinas: +4 de defensa por 3 turnos, y ataca igual.', { value: 4, turns: 3 }),
    polipos: PA('Pólipos', 'heart', 'Está pegado a la roca: no se lo puede tirar ni mover, y recupera un poco cada vez que atrapa a alguien.', { immune: ['prone', 'slow'], vs: { type: 'grab', lifesteal: 0.5 } }),
    cambiar_concha: HE('Cambiar de concha', 'shield', 'Se mete en una concha más grande: con poca vida recupera un quinto de la vida y queda con +2 de defensa.',
      { amount: 0.2, self: { type: 'guard', value: 2, turns: 2 }, say: '{E} se muda a una concha más grande y recupera {n} de vida.', ownSay: 'se muda de concha y recupera {n} de vida.' }),
    perla_viva: PA('Perla viva', 'stars', 'Lleva una perla en el pecho que lo protege: +1 de armadura y no se lo puede aturdir.', { stat: { armor: 1 }, immune: ['stun'] }),
    luz_engano_mar: DB('Luz de carnada', 'sun', 'Prende la lucecita de la frente y te acerca sin que te des cuenta: si no lo resistís, quedás encantado (no le podés pegar) por 2 turnos.',
      { status: 'charm', save: 'ingenio', turns: 2, use: '{E} prende la lucecita de la frente. Es lo más lindo que viste en el fondo del mar.' }),
    tinta_corrosiva: ST('Tinta que quema', 'poison', 'Te escupe tinta negra que carcome el metal: si no lo resistís, te carcome el equipo y quedás encandilado un turno.',
      { mult: 0.8, on: ['corrode', 'agilidad', 2], on2: ['blind', null, 1, 0.5], hit: '{E} te escupe tinta negra: {d} de daño.' }),
    voz_ahogada: DB('Voz de ahogada', 'heart', 'Canta con la voz de alguien que se ahogó: el que no lo resiste se empapa (el rayo y el frío le pegan más) y queda asustado.',
      { status: 'wet', save: 'ingenio', turns: 3, extra: 'thenFear', use: '{E} canta con una voz que suena desde muy abajo del agua.' }),
    agua_hirviendo: AR('Chorro hirviendo', 'fire', 'Abre la chimenea y sale agua hirviendo: daño de fuego a todos, y el que no lo resiste se quema.',
      { element: 'fire', mult: 0.8, save: 'agilidad', status: 'fire', turns: 2, use: '{E} se mete en la chimenea y sale un chorro de agua hirviendo.', fail: 'El agua hirviendo te quema: {d} de daño.', resist: 'Te tirás a un costado del chorro.' }),
    caparazon_brasa: PA('Caparazón de brasa', 'fire', 'Su caparazón es una brasa: tocarla quema (1 de cada 4 veces) y el agua no le apaga el fuego.', { touch: { type: 'fire', chance: 0.25, turns: 1 }, immune: ['fire', 'wet'] }),
    resaca: ST('Resaca', 'arrow-down', 'Se vuelve ola y te arrastra hacia el fondo: si no lo resistís, quedás empapado, y si ya lo estabas, atrapado.',
      { on: ['wet', 'fuerza', 3], on2: ['grab', 'fuerza', 2, 'ifwet'], hit: '{E} se vuelve ola y te arrastra: {d} de daño.' }),

    // ================= Jardín de los Titanes =================
    pinzas_hormiga: PA('Obrera', 'skulls', 'Pelea mejor con su colonia: +1 de precisión y +1 de armadura mientras quede otra a su lado.', { stat: { attack: 1, armor: 1 }, when: 'allies' }),
    salto_grande: ST('Salto de saltamontes', 'arrow-up', 'Salta muy alto y cae encima tuyo: más daño, y queda lejos (+2 de defensa hasta su próximo turno).',
      { mult: 1.2, self: { type: 'guard', value: 2, turns: 1 }, hit: '{E} salta hasta el cielo y te cae encima: {d} de daño.' }),
    cuerno_palanca: ST('Cuerno palanca', 'arrow-up', 'Mete el cuerno abajo tuyo y te da vuelta: si no lo resistís, caés al suelo y se te abre la guardia.',
      { on: ['prone', 'fuerza', 1], on2: ['exposed', null, 2], hit: '{E} te mete el cuerno abajo y te levanta: {d} de daño.' }),
    pelos_urticantes: PA('Pelos que pican', 'poison', 'Está llena de pelitos que pican: el que la golpea de cerca a veces (1 de cada 3) se envenena.', { touch: { type: 'poison', chance: 0.33, turns: 2 } }),
    aguijon_ultimo: ST('Último aguijón', 'poison', 'Clava el aguijón con todo lo que tiene: mucho veneno, pero queda abierta (−2 de defensa) hasta su próximo turno.',
      { mult: 1.2, on: ['poison', 'fuerza', 3], self: { type: 'exposed', value: 2, turns: 1 }, hit: '{E} te clava el aguijón hasta el fondo: {d} de daño.' }),
    baba_caracol: DB('Rastro de baba', 'poison', 'Deja un rastro de baba donde pisás: si no lo resistís, quedás lento (jugás último) por 3 turnos.',
      { status: 'slow', save: 'agilidad', turns: 3, use: '{E} deja un rastro de baba brillante alrededor tuyo.' }),
    alas_vidrio: PA('Alas de vidrio', 'feather', 'Sus alas son tan finas que casi no se ven: +2 de defensa mientras tenga más de la mitad de la vida.', { stat: { defense: 2 }, when: 'healthy' }),
    piel_dardo: PA('Piel venenosa', 'poison', 'Su piel es puro veneno: el que la toca se envenena (1 de cada 2 veces), pero ella es chiquita y frágil.', { touch: { type: 'poison', chance: 0.5, turns: 2 } }),
    pico_chupador: ST('Pico chupador', 'bleed', 'Te clava el pico y chupa: se cura un tercio del daño y, si no lo resistís, quedás débil.',
      { drain: 0.33, on: ['weak', 'fuerza', 2], hit: '{E} te clava el pico y chupa: {d} de daño.' }),
    sueno_gigante: DB('Sueño de gigante', 'moon', 'Te hace soñar el sueño de un titán: si no lo resistís, te dormís un turno y quedás lento.',
      { status: 'stun', save: 'ingenio', turns: 1, extra: 'sleepSlow', use: '{E} te sopla en la cara un sueño enorme y lento.' }),
    musgo_vivo: PA('Musgo vivo', 'heart', 'Está cubierto de musgo que crece solo: recupera un poco cada turno mientras no esté en llamas.', { regen: 0.03 }),

    // ================= El Otro Lado =================
    polvo_azogue: DB('Polvo de azogue', 'stars', 'Sacude las alas y suelta polvo plateado: si no lo resistís, ves todo al revés (−2 de precisión y casi no acertás).',
      { status: 'blind', save: 'fuerza', turns: 1, extra: 'thenWeak', use: '{E} sacude las alas y el aire se llena de polvo de espejo.' }),
    mordida_cristal: ST('Colmillos de cristal', 'bleed', 'Muerde con colmillos que se parten adentro de la herida: sangrás y la herida no se cura bien.',
      { on: ['bleed', 'fuerza', 2], on2: ['noheal', null, 2, 0.5], hit: '{E} te muerde y se le parten los colmillos adentro: {d} de daño.' }),
    pico_reflejo: ST('Robar el reflejo', 'eye', 'Te picotea el reflejo en vez de a vos: poco daño, pero te saca las mejoras si no lo resistís.',
      { mult: 0.7, on: ['weak', 'ingenio', 2], dispel: true, hit: '{E} le pica a tu reflejo y te duele a vos: {d} de daño.' }),
    raices_cielo: ST('Raíces al cielo', 'grab', 'Sus raíces bajan desde arriba y te levantan: si no lo resistís, quedás atrapado y colgando (−2 de defensa).',
      { on: ['grab', 'fuerza', 2], on2: ['exposed', null, 2], hit: 'Las raíces de {e} bajan del cielo y te levantan: {d} de daño.' }),
    sin_cara: DB('Cara vacía', 'eye', 'Te muestra que no tiene cara: si no lo resistís, te asustás y te olvidás de la magia por un turno.',
      { status: 'fear', save: 'ingenio', turns: 2, extra: 'thenSilence', use: '{E} se da vuelta. Donde debería estar la cara no hay nada.' }),
    zarpa_reves: ST('Zarpazo del revés', 'bleed', 'Te araña desde donde no está: no lo ves venir (+3 de precisión) y te hace sangrar.',
      { atk: 3, on: ['bleed', 'agilidad', 2], hit: '{E} te araña desde el otro lado: {d} de daño.' }),
    pisar_sombra: ST('Pisarte la sombra', 'moon', 'Te pisa la sombra y te deja clavado: si no lo resistís, quedás lento y atrapado.',
      { mult: 0.8, on: ['slow', 'agilidad', 2], on2: ['grab', null, 1, 0.5], hit: '{E} te pisa la sombra: {d} de daño.' }),
    tragar_reflejo: ST('Tragar el reflejo', 'skull', 'Te muerde el reflejo y se lo traga: se cura la mitad del daño.',
      { drain: 0.5, hit: '{E} se traga tu reflejo de un bocado: {d} de daño.' }),
    hilos_rotos: DB('Hilos cortados', 'warning', 'Te tira sus hilos rotos encima: si no lo resistís, te enredás y te movés como una marioneta (lento y débil).',
      { status: 'slow', save: 'agilidad', turns: 2, extra: 'thenWeak', use: '{E} te tira encima los hilos que le cuelgan.' }),
    tu_sombra: PA('Tu otro yo', 'eye', 'Es tu reflejo oscuro: sabe lo que vas a hacer (+2 de precisión) y te pega más fuerte si estás asustado.', { stat: { attack: 2 }, vs: { type: 'fear', dmg: 1.3 } }),
    escudo_espejo: DB('Escudo espejo', 'shield', 'Levanta el escudo y te devuelve la luz en la cara: si no lo resistís, quedás encandilado; él queda con +2 de defensa.',
      { status: 'blind', save: 'agilidad', turns: 1, self: { type: 'guard', value: 2, turns: 2 }, use: '{E} levanta el escudo espejado y te devuelve tu propia luz.' }),
    abrazo_vidrio: DB('Abrazo de vidrio', 'heart', 'Te abraza con brazos de vidrio frío: si no lo resistís, quedás petrificándote (si no te lo sacás, quedás de piedra un turno).',
      { status: 'petrify', save: 'ingenio', turns: 2, use: '{E} abre los brazos de vidrio y te abraza.' }),
    aleta_vidrio: ST('Aleta de vidrio', 'bleed', 'Pasa nadando y la aleta transparente te corta: no la ves venir (+2 de precisión) y sangrás.',
      { atk: 2, on: ['bleed', 'agilidad', 2], hit: 'La aleta de vidrio de {e} te corta al pasar: {d} de daño.' }),
    concha_espejo: PA('Concha de espejo', 'shield', 'Su concha es un espejo: +1 de armadura, no se lo puede encandilar, y cuando tiene poca vida se esconde (+2 de defensa).', { stat: { armor: 1 }, immune: ['blind'], hurtStat: { defense: 2 } }),
    picada_azogue: ST('Picada líquida', 'feather', 'Baja en picada y se derrite al tocarte: te salpica metal frío (lento) y vuelve a armarse arriba.',
      { mult: 1.1, on: ['slow', 'agilidad', 2], self: { type: 'guard', value: 2, turns: 1 }, hit: '{E} baja en picada y se te derrite encima: {d} de daño.' }),
    cuerpo_liquido: PA('Cuerpo líquido', 'heart', 'Es metal líquido: los cortes se le cierran solos (recupera un poco cada turno) y no se lo puede tirar al suelo.', { regen: 0.02, immune: ['prone', 'bleed'] }),
    mil_reflejos: MU('Mil reflejos', 'swords', 'Ataca desde todos sus espejos a la vez: tres golpes con −1 de precisión.', { hits: 3, atk: -1, use: '{E} se refleja en todos sus espejos y te ataca desde todos lados.' }),

    // ================= El norte antiguo =================
    niebla_primera: DB('Niebla primera', 'cold', 'La niebla del principio del mundo te cubre: si no lo resistís, te congelás y quedás lento.',
      { status: 'cold', save: 'fuerza', turns: 2, extra: 'thenSlow', use: '{E} se abre y sale la niebla de antes de que hubiera mundo.' }),
    aullido_ocaso: DB('Aullido del ocaso', 'moon', 'Le aúlla al sol que se apaga: el que no lo resiste se asusta, y la manada se anima (+1 de precisión y daño por 2 turnos).',
      { area: true, status: 'fear', save: 'ingenio', turns: 2, self: { type: 'rally', value: 1, turns: 2, all: true }, use: '{E} le aúlla al sol que se apaga y la manada contesta.' }),
    sangre_ymir: PA('Sangre de Ymir', 'heart', 'Por sus venas corre la sangre del primer gigante: con poca vida pega con +2 de precisión y +2 de armadura.', { stat: { attack: 2, armor: 2 }, when: 'hurt' }),
    toque_draugr: ST('Toque del túmulo', 'skull', 'Te agarra con la mano helada del túmulo: si no lo resistís, quedás maldito y no te podés curar.',
      { on: ['curse', 'ingenio', 3], on2: ['noheal', null, 2, 0.5], hit: '{E} te agarra con la mano del túmulo: {d} de daño.' }),
    llamado_hel: DB('Llamado de Hel', 'skull', 'Te llama por tu nombre desde el reino de Hel: si no lo resistís, quedás lento y maldito.',
      { status: 'curse', save: 'ingenio', turns: 3, extra: 'thenSlow', use: '{E} pronuncia tu nombre como lo pronunciaría Hel.' }),
    escarcha_jotun: ST('Puño de escarcha', 'cold', 'Te pega con un puño de hielo eterno: 30% más contra el que ya está congelado, y te congela si no lo resistís.',
      { mult: 1.1, vs: { type: 'cold', mult: 1.3 }, on: ['cold', 'fuerza', 2], hit: '{E} te pega con su puño de hielo: {d} de daño.' }),
    lengua_brasa: ST('Lengua de brasa', 'fire', 'Saca una lengua al rojo vivo: te quema si no lo resistís, pero queda echando humo (−2 de defensa hasta su próximo turno).',
      { mult: 1.1, on: ['fire', 'agilidad', 2], self: { type: 'exposed', value: 2, turns: 1 }, hit: '{E} te lame con una lengua al rojo: {d} de daño.' }),
    chispas_muspel: AR('Chispas de Muspel', 'fire', 'Se sacude y le saltan chispas del mundo del fuego: daño a todos y el que no lo resiste se quema.',
      { element: 'fire', mult: 0.7, save: 'agilidad', status: 'fire', turns: 2, use: '{E} se sacude y le saltan chispas por todos lados.', fail: 'Las chispas te queman: {d} de daño.', resist: 'Te tapás la cara y las chispas pasan.' }),
    espada_ardiente: ST('Espadón de llamas', 'fire', 'Baja un espadón que arde: mucho daño, −1 de precisión, y si no lo resistís te rompe la armadura y te quema.',
      { mult: 1.3, atk: -1, on: ['shred', 'agilidad', 2], on2: ['fire', null, 2, 0.5], hit: '{E} baja el espadón ardiente: {d} de daño.' }),
    mensajera: DB('Mensajera de insultos', 'warning', 'Te grita lo que dicen de vos en la copa del árbol: si no lo resistís, pegás más flojo y te asustás.',
      { status: 'weak', save: 'ingenio', turns: 2, extra: 'thenStrike', use: '{E} baja corriendo por el tronco gritando lo que dicen de vos.' }),
    forja_oscura: ST('Hoja forjada en la oscuridad', 'swords', 'Una hoja hecha en la oscuridad de Svartálfheim: atraviesa la armadura y te deja encandilado si no lo resistís.',
      { pierce: true, on: ['blind', 'agilidad', 1], hit: '{E} te clava una hoja negra que no refleja la luz: {d} de daño.' }),
    savia_negra: ST('Savia negra', 'poison', 'Te muerde con la boca llena de savia podrida de la raíz: te envenena si no lo resistís, y a veces la savia te pega los pies (lento).',
      { on: ['poison', 'fuerza', 3], on2: ['noheal', null, 2, 0.5], hit: '{E} te muerde con la boca llena de savia negra: {d} de daño.' }),
    runa_cuervo: DB('Runa del cuervo', 'eye', 'Te dibuja una runa con el pico: si no lo resistís, quedás marcado (te cuesta esquivar) y el próximo golpe de los suyos te encuentra.',
      { status: 'exposed', save: 'ingenio', turns: 3, use: '{E} dibuja una runa en el aire con el pico.' }),
    sin_descanso: PA('Guerrero eterno', 'swords', 'Pelea cada día en el Valhalla: no siente miedo y con poca vida pega con +2 de precisión.', { immune: ['fear'], stat: { attack: 2 }, when: 'hurt' }),
    carroza_freyja: ST('Tirar de la carroza', 'arrow-up', 'Te atropella como cuando tira de la carroza de Freyja: si no lo resistís, caés al suelo, y a veces te deja lento.',
      { mult: 1.1, on: ['prone', 'agilidad', 1], self: { type: 'guard', value: 2, turns: 1 }, hit: '{E} te atropella a toda carrera: {d} de daño.' }),
    lanza_caida: ST('Lanza de la caída', 'skull', 'Clava la lanza que antes elegía a los valientes: si no lo resistís, quedás maldito y asustado.',
      { on: ['curse', 'ingenio', 3], on2: ['fear', null, 2, 0.5], hit: '{E} te clava la lanza negra: {d} de daño.' }),
    pelaje_hierro: PA('Pelaje de hierro', 'shield', 'Nació en el bosque de hierro: su pelo es de metal (+2 de armadura) y tu arma se melle contra él.', { stat: { armor: 2 }, immune: ['bleed'] }),
    madre_lobos: DB('Madre de lobos', 'moon', 'La que cría a los lobos del ocaso te echa el mal de ojo: si no lo resistís, quedás maldito y los lobos te huelen (te cuesta esquivar).',
      { status: 'curse', save: 'ingenio', turns: 3, extra: 'thenExposed', use: '{E} te mira con los ojos amarillos de una loba.' }),
    piel_montana: PA('Piel de montaña', 'shield', 'Es de la piedra de la montaña: +3 de armadura, pero los golpes que lo tiran al suelo le pegan más (le cuesta levantarse).', { stat: { armor: 3 } }),
    anillo_cria: ST('Primer anillo', 'grab', 'Se te enrosca como algún día se enroscará al mundo: si no lo resistís, quedás atrapado y empapado.',
      { on: ['grab', 'fuerza', 2], on2: ['wet', null, 2], hit: '{E} se te enrosca y aprieta: {d} de daño.' }),
    ola_jotun: AR('Marea del jötun', 'biome-abyss', 'Golpea el mar con las dos manos: una ola a todos que empapa y tira al que no lo resiste.',
      { mult: 0.8, save: 'fuerza', status: 'wet', turns: 3, use: '{E} golpea el mar con las dos manos y se levanta una pared de agua.', fail: 'La ola te revuelca: {d} de daño.', resist: 'Te agarrás fuerte y la ola pasa.' }),
    // Jefes del norte (lo que reemplaza a los poderes de ángel)
    insulto_arbol: DB('Chismes del árbol', 'warning', 'Te grita lo que el águila dijo de vos: si no lo resistís, quedás débil y te ataca en el mismo turno.',
      { status: 'weak', save: 'ingenio', turns: 2, extra: 'thenStrike', use: '{E} te grita al oído lo que dicen de vos en la copa del árbol.' }),
    cuerno_ciervo: ST('Cuerno de ciervo', 'arrow-up', 'Pelea con un cuerno de ciervo desde que regaló su espada: te tira al suelo si no lo resistís.',
      { mult: 1.1, on: ['prone', 'fuerza', 1], hit: '{E} te embiste con el cuerno de ciervo: {d} de daño.' }),
    luz_elfica: PA('Luz de Álfheim', 'sun', 'Brilla con la luz de los elfos: no se lo puede encandilar y tiene +2 de defensa.', { immune: ['blind'], stat: { defense: 2 } }),
    canto_elfico: DB('Canto élfico', 'heart', 'Canta en la lengua de los elfos de la luz: si no lo resistís, quedás encantado (no le podés pegar) por 2 turnos.',
      { status: 'charm', save: 'ingenio', turns: 2, use: '{E} canta en una lengua tan vieja como la luz.' }),
    martillo_sindri: ST('Martillo de forja', 'swords', 'Te pega con el martillo de forjar: te abolla la armadura y él queda firme (+2 de defensa).',
      { mult: 1.1, on: ['shred', 'fuerza', 2], self: { type: 'guard', value: 2, turns: 1 }, hit: '{E} te baja el martillo de forjar: {d} de daño.' }),
    piel_fragua: PA('Piel de fragua', 'fire', 'Vive al lado de la fragua: el fuego no le hace nada y tiene +1 de armadura.', { immune: ['fire'], stat: { armor: 1 } }),
    hilo_destino: DB('Hilo del destino', 'skull', 'Tiran de tu hilo: si no lo resistís, quedás maldito y expuesto (te cuesta esquivar).',
      { status: 'curse', save: 'ingenio', turns: 3, extra: 'thenSlow', use: 'Las tres Nornas tiran a la vez de un hilo. Es el tuyo.' }),
    hofund: ST('Höfuð', 'swords', 'La espada del vigía: ve tu hueco (+2 de precisión) y te deja abierto.',
      { atk: 2, on: ['exposed', 'agilidad', 2], hit: '{E} encuentra tu hueco con Höfuð: {d} de daño.' }),
    vigia: PA('El que nunca duerme', 'eye', 'Ve cien leguas y oye crecer el pasto: no se lo puede dormir, aturdir ni encandilar.', { immune: ['stun', 'blind'] }),
    lanza_valquiria: ST('Lanza de la elegida', 'swords', 'Elige y atraviesa: no le importa tu armadura y contra el que tiene la mitad de la vida o menos pega 30% más.',
      { pierce: true, vs: { type: 'hurt', mult: 1.3 }, mult: 1.1, hit: '{E} te elige y te atraviesa con la lanza: {d} de daño.' }),
    runa_odin: BO('Runa de Odín', 'spell', 'Graba una runa en el aire: un hechizo que, si no lo resistís, te deja débil.',
      { mult: 1.1, element: 'arcane', status: 'weak', use: '{E} graba una runa en el aire y la runa se enciende.', fail: 'La runa te quema por dentro: {d} de daño.' }),
    ojo_mimir: PA('Ojo de Mímir', 'eye', 'Dio un ojo por toda la sabiduría: sabe lo que vas a hacer (+2 de defensa) y no se lo puede encandilar.', { immune: ['blind'], stat: { defense: 2 } }),
    roer_raiz: ST('Roer la raíz', 'poison', 'Te muerde como muerde la raíz del mundo: veneno, y te rompe la armadura si no lo resistís.',
      { on: ['poison', 'fuerza', 3], on2: ['shred', null, 2, 0.5], hit: '{E} te muerde como a la raíz del mundo: {d} de daño.' }),
    anillo_mundo: ST('Anillo del mundo', 'grab', 'Te encierra en un anillo como al mundo entero: atrapado, empapado y con el veneno de sus colmillos.',
      { mult: 1.1, on: ['grab', 'fuerza', 2], on2: ['poison', null, 3], hit: '{E} te encierra entre sus anillos: {d} de daño.' }),
    abrazo_cristal: ST('Abrazo de cristal', 'grab', 'Se te enrosca con escamas de cristal: si no lo resistís, quedás atrapado y empezás a petrificarte.',
      { on: ['grab', 'fuerza', 2], on2: ['petrify', null, 2, 0.5], hit: '{E} se te enrosca con escamas de cristal: {d} de daño.' }),

    // ================= Camelot =================
    tirar_arena: ST('Golpe bajo', 'warning', 'No aprendió nada de caballería: pega cuando no mirás (+2 de precisión) y te roba si puede.',
      { atk: 2, steal: true, hit: '{E} te pega por la espalda y te tantea la bolsa: {d} de daño.' }),
    cobrar_presa: ST('Cobrar la presa', 'paw', 'Te muerde la pierna y no suelta: si no lo resistís, quedás atrapado, y a veces la herida sangra.',
      { on: ['grab', 'fuerza', 2], on2: ['bleed', null, 2, 0.5], hit: '{E} te agarra de la pierna y no suelta: {d} de daño.' }),
    sin_nombre: PA('Sin escudo ni nombre', 'shield', 'Pelea con la visera baja y sin escudo de armas: nadie sabe quién es. No siente miedo y tiene +1 de armadura.', { immune: ['fear'], stat: { armor: 1 } }),
    hacha_saqueo: ST('Hacha de saqueo', 'swords', 'Viene a llevarse todo: rompe la armadura si no lo resistís y se lleva unas monedas.',
      { on: ['shred', 'agilidad', 2], steal: true, hit: '{E} te baja el hacha y manotea lo que puede: {d} de daño.' }),
    encabritarse: ST('Encabritarse', 'arrow-up', 'Se para en dos patas y te cae con los cascos: si no lo resistís, quedás aturdido y en el suelo.',
      { mult: 1.1, on: ['prone', 'fuerza', 1], on2: ['stun', null, 1, 0.25], hit: '{E} se encabrita y te cae con los cascos: {d} de daño.' }),
    justa: ST('Lanza de justa', 'arrow-up', 'Toma carrera y te pega con la lanza de torneo: mucho daño y te desmonta si no lo resistís, pero queda abierto.',
      { mult: 1.4, on: ['prone', 'fuerza', 1], self: { type: 'exposed', value: 2, turns: 1 }, hit: '{E} toma carrera y te da con la lanza de justa: {d} de daño.' }),
    baile_korrigan: DB('Baile de korrigan', 'stars', 'Baila en ronda alrededor tuyo: si no lo resistís, te ponés a bailar y perdés el próximo turno.',
      { status: 'stun', save: 'ingenio', turns: 1, use: '{E} empieza a bailar en ronda a tu alrededor y los pies se te van solos.' }),
    espinas_bosque: ST('Zarza encantada', 'bleed', 'Hace crecer zarzas alrededor de tus piernas: sangrás y quedás lento si no lo resistís.',
      { mult: 0.8, on: ['bleed', 'agilidad', 2], on2: ['slow', null, 2, 0.5], hit: 'Las zarzas de {e} te agarran las piernas: {d} de daño.' }),
    colmillos_rey: ST('Colmillos de rey', 'bleed', 'El jabalí más viejo del bosque te abre con los colmillos: sangrás, y cuando a él le queda poca vida pega 30% más.',
      { mult: 1.2, vs: { type: 'selfhurt', mult: 1.3 }, on: ['bleed', 'fuerza', 2], hit: '{E} te abre con los colmillos: {d} de daño.' }),
    canto_cisne: DB('Canto del cisne', 'skull', 'Canta la canción que se canta una sola vez: si no lo resistís, quedás maldito y asustado.',
      { status: 'curse', save: 'ingenio', turns: 3, extra: 'thenFear', use: '{E} canta la canción que los cisnes cantan una sola vez.' }),
    bendicion_lago: HE('Agua del lago', 'heal', 'Se moja con el agua del lago sagrado: con poca vida, ella o uno de los suyos recupera un cuarto de la vida.',
      { ally: true, amount: 0.25 }),
    dique: GU('Dique de troncos', 'shield', 'Se esconde detrás de su dique de troncos: +4 de defensa por 2 turnos y ataca igual.', { value: 4, turns: 2 }),
    fuego_cria: ST('Escupida de brasas', 'fire', 'Todavía no le sale el aliento entero: escupe brasas que te prenden si no lo resistís.',
      { mult: 0.9, on: ['fire', 'agilidad', 2], hit: '{E} tose y te escupe brasas: {d} de daño.' }),
    jauria_vientre: DB('Ladrido de jauría', 'paw', 'De su panza sale el ruido de treinta perros ladrando: el que no lo resiste se asusta.',
      { area: true, status: 'fear', save: 'ingenio', turns: 2, use: 'De adentro de {e} sale el ladrido de treinta perros.' }),
    roca_monte: AR('Piedra del monte', 'arrow-down', 'Arranca una piedra de la ladera y la tira: daño a todos, el que no lo resiste cae al suelo.',
      { mult: 0.8, save: 'agilidad', status: 'prone', turns: 1, use: '{E} arranca una piedra de la ladera y la revolea.', fail: 'La piedra te alcanza y te tira: {d} de daño.', resist: 'Te agachás y la piedra pasa por arriba.' }),
    picar_ojos: ST('Picar los ojos', 'eye', 'Va directo a los ojos del que ya está cansado: si no lo resistís, quedás encandilado, y contra el que tiene la mitad de la vida o menos pega 30% más.',
      { vs: { type: 'hurt', mult: 1.3 }, on: ['blind', 'agilidad', 1], hit: '{E} te va a los ojos: {d} de daño.' }),
    voto_grial: PA('Voto del Grial', 'heal', 'Juró cuidar el Grial hasta el fin: cuando cae uno de los suyos, se cura un poco y no siente miedo.', { immune: ['fear'], allyDownHeal: 0.1 }),
    altar: GU('Escudo del altar', 'shield', 'Se pone delante del altar: +3 de defensa por 2 turnos, ataca igual, y los suyos se animan (+1 de precisión y daño).', { value: 3, turns: 2, self: { type: 'rally', value: 1, turns: 2, all: true } }),
    hechizo_aprendiz: BO('Hechizo a medio aprender', 'spell', 'Le sale la mitad del hechizo de su maestra: a veces poco daño y te maldice, a veces te deja sin poder curarte.',
      { mult: 0.9, element: 'dark', status: 'noheal', use: '{E} recita el hechizo de Morgana, con algún error.', fail: 'El hechizo te alcanza igual: {d} de daño.' }),
    gato_monstruo: PA('Gato monstruoso', 'paw', 'Comió a ciento ochenta guerreros: contra el que sangra pega 30% más.', { vs: { type: 'bleed', dmg: 1.3 } }),
    muro_escudos: PA('Muro de escudos', 'shield', 'Pelea hombro con hombro: +1 de defensa por cada uno de los suyos en pie.', { perAlly: { defense: 1 } }),
    orden_traidor: RA('¡Por Mordred!', 'arrow-up', 'Grita el nombre de su señor: los suyos pegan con +1 de precisión y daño por 3 turnos, y él queda con +2 de defensa.',
      { self: { type: 'guard', value: 2, turns: 2 }, use: '{E} levanta la espada: "¡Por Mordred y la corona!".' }),

    // ================= Los círculos del Infierno =================
    cadenas_condenado: ST('Cadenas del condenado', 'grab', 'Te tira encima las cadenas que arrastra: si no lo resistís, quedás atrapado, y a veces también lento.',
      { on: ['grab', 'fuerza', 2], on2: ['slow', null, 2, 0.5], hit: '{E} te revolea las cadenas encima: {d} de daño.' }),
    tridente_circulo: ST('Tridente del círculo', 'fire', 'Te pincha con un tridente al rojo y te empuja hacia el fuego: si no lo resistís, te quemás y caés.',
      { on: ['fire', 'agilidad', 2], on2: ['prone', null, 1, 0.4], hit: '{E} te pincha con el tridente y te empuja: {d} de daño.' }),
    latigo_furia: ST('Látigo de serpientes', 'poison', 'Su pelo de serpientes te azota: veneno, y si no lo resistís quedás asustado.',
      { on: ['poison', 'fuerza', 2], on2: ['fear', null, 2, 0.5], hit: 'El pelo de serpientes de {e} te azota: {d} de daño.' }),
    puerta_dite: DB('Puertas de Dite', 'lock', 'Cierra de golpe las puertas de hierro de la ciudad: el que no lo resiste queda encerrado (atrapado) por 2 turnos.',
      { area: true, status: 'grab', save: 'agilidad', turns: 2, use: '{E} empuja las puertas de hierro y se cierran con un ruido que hace temblar el círculo.' }),

    // ================= El Espacio y Marte =================
    huevo_parasito: ST('Poner huevos', 'poison', 'Te clava el ovopositor: si no lo resistís, te envenena, y a veces no te podés curar (algo crece adentro).',
      { mult: 0.8, on: ['poison', 'fuerza', 3], on2: ['noheal', null, 2, 0.5], hit: '{E} te clava algo en la piel: {d} de daño.' }),
    traje_roto: PA('Traje roto', 'warning', 'El traje le sigue dando aire: el veneno no le hace nada, y cada vez que te pega puede contagiarte (1 de cada 4).', { immune: ['poison'], hitStatus: { type: 'poison', chance: 0.25, turns: 2 } }),
    desde_ducto: ST('Desde el ducto', 'warning', 'Cae desde un ducto del techo: +3 de precisión y te deja en el suelo si no lo resistís.',
      { atk: 3, on: ['prone', 'agilidad', 1], hit: '{E} cae desde un ducto del techo: {d} de daño.' }),
    garra_prisma: ST('Garra de prisma', 'sun', 'Sus garras parten la luz en colores: sangrás y quedás encandilado si no lo resistís.',
      { on: ['bleed', 'agilidad', 2], on2: ['blind', null, 1, 0.5], hit: 'Las garras de cristal de {e} te cortan: {d} de daño.' }),
    alfa_marte: PA('El alfa', 'paw', 'Es el más grande de la manada: cuando le queda poca vida pega con +2 de precisión y 20% más.', { stat: { attack: 2 }, when: 'hurt', hurtDmg: 1.2 }),
    eco_voz: DB('Eco de tu voz', 'warning', 'Te devuelve tu propia voz torcida: si no lo resistís, no podés usar magia y te asustás.',
      { status: 'silence', save: 'ingenio', turns: 2, extra: 'thenFear', use: '{E} habla con tu voz, pero las palabras salen al revés.' }),
    partirse: PA('Se parte', 'spark', 'Es un pedazo de algo más grande: cada vez que lo golpean fuerte se parte y esquiva (1 de cada 4 golpes le pasa entre los pedazos).', { dodge: 0.25 }),
    rifle_marte: ST('Tiro certero', 'swords', 'Apunta con calma desde lejos: +3 de precisión y atraviesa la armadura.',
      { atk: 3, pierce: true, mult: 0.9, hit: '{E} apunta con calma y dispara: {d} de daño.' }),
    fuego_cubierto: MU('Fuego de cobertura', 'swords', 'Dispara en ráfaga mientras los suyos avanzan: dos tiros y los suyos se animan.',
      { hits: 2, self: { type: 'rally', value: 1, turns: 2, all: true }, use: '{E} dispara en ráfaga para cubrir a los suyos.' }),
    tunel_rojo: ST('Salir del túnel', 'arrow-up', 'Sale de abajo de la arena roja: te traga a medias (atrapado) y te tira arena a los ojos.',
      { on: ['grab', 'fuerza', 2], on2: ['blind', null, 1, 0.5], hit: '{E} sale de la arena roja abajo tuyo: {d} de daño.' }),
    pico_minero: ST('Pico de minero', 'swords', 'Te pega con el pico como a la roca: rompe la armadura y te deja lento si no lo resistís.',
      { mult: 1.1, on: ['shred', 'fuerza', 2], on2: ['slow', null, 1, 0.4], hit: '{E} te pega con el pico como si fueras roca: {d} de daño.' }),
    escudo_imperial: GU('Escudo del imperio', 'shield', 'Clava el escudo en la arena: +3 de defensa por 2 turnos para él y para todos los suyos, y ataca igual.', { value: 3, turns: 2, self: { type: 'guard', value: 3, turns: 2, all: true, others: true } }),
  };

  // v3.236.0: el "Coletazo" era de todos, aunque no tuvieran cola (Odín, Mordred, los jötun...)
  const SW = (name, text, use) => ({ kind: 'active', name, icon: 'swords', act: 'sweep', cd: 3, text, use: [use] });
  Object.assign(OWN, {
    tajo_circular: SW('Tajo en círculo', 'Gira con el arma y barre todo a su alrededor: les pega a vos y a tu mascota.', '{E} gira con el arma y barre todo a su alrededor.'),
    latigo_llamas: SW('Látigo de llamas', 'Hace restallar el látigo a su alrededor: les pega a vos y a tu mascota.', '{E} hace restallar el látigo de fuego a su alrededor.'),
    barrido_pinzas: SW('Barrido de pinzas', 'Abre las pinzas y barre todo a su alrededor: les pega a vos y a tu mascota.', '{E} abre las pinzas y barre todo lo que tiene cerca.'),
    giro_torreta: SW('Giro de torreta', 'Gira la torreta disparando: les pega a vos y a tu mascota.', '{E} gira la torreta y dispara en círculo.'),
  });
  const NO_TAIL = {
    tajo_circular: ['arcangel', 'querubin', 'bramor', 'caballero_espejos', 'reina_reves', 'hijo_muspel', 'einherjar', 'jotun_marea', 'sinmara', 'surtr',
      'freyr', 'sindri', 'reina_valquirias', 'odin', 'caballero_negro', 'soldado_mordred', 'capitan_mordred', 'caballero_verde', 'mordred',
      'guardian_dite', 'guardia_imperial', 'emperador_marciano'],
    latigo_llamas: ['balrog'], barrido_pinzas: ['cangrejo_titan'], giro_torreta: ['tanque_oruga'],
  };

  // ============================================================
  // v3.236.0: las habilidades propias viejas que hacían lo mismo con otro nombre
  // (8 que solo encandilaban, 19 escudos iguales...): cada una suma algo suyo.
  // La primera de cada grupo queda como estaba. t: lo que se suma al texto.
  // ============================================================
  // v3.273.0: qué le hace al enemigo cuando la usa tu mascota (texto de la orden)
  const PET_FOE = {
    charm: 'lo encanta: no le puede pegar a tu mascota', blind: 'lo encandila', shred: 'le rompe la armadura (−2)', shock: 'lo sacude una descarga',
    weak: 'lo deja débil (−2 de daño)', grab: 'lo deja atrapado', poison: 'lo envenena', wet: 'lo deja empapado', slow: 'lo deja lento',
    exposed: 'lo deja expuesto (menos defensa)', silence: 'le corta la magia', prone: 'lo tira al suelo', fear: 'lo asusta',
    bleed: 'lo hace sangrar', cold: 'lo congela', curse: 'lo maldice', fire: 'lo prende fuego', stun: 'le hace perder su turno',
  };
  const F = (status, save, turns) => ({ type: 'foe', status, save, turns: turns || 2 });
  const TWIST = {
    // golpes con más precisión o que no cuentan la armadura
    vista_aguda: { on2: ['exposed', null, 2, 0.5], t: 'A veces te deja expuesto (−2 de defensa).' },
    tiro_lanza: { on2: ['bleed', null, 2, 0.5], t: 'A veces la lanza queda clavada y sangrás.' },
    cuchillo_bota: { on2: ['poison', null, 2, 0.5], t: 'A veces el cuchillo está untado con veneno.' },
    astas_estelares: { self: { type: 'heal', value: 0.06 }, t: 'La luz de las estrellas le cierra un poco las heridas.' },
    acecho_bruma: { self: { type: 'guard', value: 2, turns: 1 }, t: 'Después vuelve a perderse en la niebla (+2 de defensa hasta su próximo turno).' },
    mordida_bruma: { vs: { type: 'blind', mult: 1.4 }, t: 'Contra el que no ve (encandilado) pega 40% más.' },
    puno_niebla: { on2: ['slow', null, 1, 0.5], t: 'A veces te deja perdido en la niebla (lento).' },
    toque_virtud: { self: { type: 'heal', value: 0.05 }, t: 'Y la virtud le devuelve un poco de vida.' },
    cuerno_ardiente: { on2: ['fire', null, 2, 0.5], t: 'A veces te prende fuego.' },
    cuatro_caras: { on2: ['fear', null, 2, 0.4], t: 'Ver las cuatro caras a la vez a veces te asusta.' },
    manotazo_dormido: { on2: ['stun', null, 1, 0.2], t: 'A veces te deja grogui (perdés el próximo turno).' },
    lanza_draconica: { vs: { type: 'fire', mult: 1.3 }, t: 'Contra el que está en llamas pega 30% más.' },
    garra_hoz: { vs: { type: 'bleed', mult: 1.3 }, t: 'Contra el que ya sangra pega 30% más.' },
    vela_agua: { on2: ['wet', null, 2], t: 'Y te deja empapado.' },
    misil: { on2: ['prone', null, 1, 0.4], t: 'A veces la explosión te tira al suelo.' },
    puno_cohete: { self: { type: 'exposed', value: 2, turns: 1 }, t: 'El brazo tarda en volver: queda abierto hasta su próximo turno.' },
    fijar_blanco: { vs: { type: 'exposed', mult: 1.3 }, t: 'Contra el que está expuesto pega 30% más.' },
    rifle_marte: { vs: { type: 'prone', mult: 1.3 }, t: 'Contra el que está en el suelo pega 30% más.' },
    // escudos
    revolcon: { self: F('slow', 'agilidad', 1), t: 'Te salpica barro: si no lo resistís, quedás lento.' },
    esconderse: { self: { type: 'cleanse' }, t: 'Adentro del caparazón se le pasa todo lo malo (fuego, veneno...).' },
    cola_suelta: { self: F('exposed', 'ingenio', 1), t: 'La cola que se mueve te distrae: si no lo resistís, quedás expuesto.' },
    piel_piedra: { self: { type: 'rally', value: 1, turns: 2 }, t: 'Y se queda mirándote fijo: pega con +1 de precisión y daño.' },
    runas_giro: { self: F('silence', 'ingenio', 1), t: 'Las runas te tapan la magia: si no lo resistís, no podés usar magia un turno.' },
    reacomodar: { self: { type: 'heal', value: 0.06 }, t: 'Se pega piedras sueltas y recupera un poco de vida.' },
    enterrarse: { self: F('prone', 'agilidad', 1), t: 'El suelo se hunde bajo tus pies: si no lo resistís, caés.' },
    zorro_humo: { self: F('blind', 'agilidad', 1), t: 'El humo de colores te nubla la vista: si no lo resistís, quedás encandilado (−4 de precisión).', pt: 'El humo de colores le nubla la vista al enemigo: si no lo resiste, queda encandilado (−4 de precisión).' }, // v3.273.0: antes encantaba, igual que Encantar (Anibal: dos poderes no deberían hacer lo mismo)
    tabla_barco: { self: F('bleed', 'agilidad', 2), t: 'Le saltan astillas: si no lo resistís, sangrás.' },
    escudo_abismo: { self: F('fear', 'ingenio', 2), t: 'Mirar ese escudo da miedo: si no lo resistís, te asustás.' },
    tinta_espesa: { self: F('blind', 'agilidad', 1), t: 'La tinta te llega a los ojos: si no lo resistís, quedás encandilado.' },
    concha_abisal: { self: F('shred', 'agilidad', 2), t: 'Cierra la concha sobre tu arma: si no lo resistís, te rompe la armadura.' },
    muralla_luz: { self: { type: 'guard', value: 2, turns: 1, all: true, others: true }, t: 'La muralla también cubre a los suyos (+2 de defensa).' },
    blindaje: { self: F('shock', 'agilidad', 1), t: 'Las placas están electrificadas: si no lo resistís, te sacude una descarga.' },
    protocolo: { self: F('weak', 'agilidad', 2), t: 'Y te apunta a las manos: si no lo resistís, quedás débil.' },
    isla: { self: F('grab', 'fuerza', 1), t: 'Te enredás en las algas de su lomo: si no lo resistís, quedás atrapado.' },
    inflarse: { self: F('poison', 'fuerza', 2), t: 'Las espinas te pinchan: si no lo resistís, te envenenás.' },
    dique: { self: F('wet', 'agilidad', 2), t: 'El agua del dique te empapa si no lo resistís.' },
    // te tiran al suelo
    alzar_vuelo: { self: { type: 'guard', value: 2, turns: 1 }, t: 'Y vuelve a subir (+2 de defensa hasta su próximo turno).' },
    arrancar_rama: { on2: ['exposed', null, 2], t: 'Y te deja abierto (−2 de defensa).' },
    cola_latigo: { on2: ['poison', null, 2, 0.5], t: 'A veces la punta de la cola te envenena.' },
    remolino: { on2: ['wet', null, 2], t: 'Y te deja empapado.' },
    remolino_arena: { on2: ['blind', null, 1, 0.5], t: 'A veces la arena te llega a los ojos.' },
    nudo_cordones: { on2: ['slow', null, 2], t: 'Y con los cordones atados quedás lento.' },
    cabo_mojado: { on2: ['weak', null, 2, 0.5], t: 'A veces te deja el brazo dolorido (débil).' },
    coz: { vs: { type: 'exposed', mult: 1.3 }, t: 'Contra el que está expuesto pega 30% más.' },
    nido: { on2: ['bleed', null, 2, 0.5], t: 'A veces las garras te dejan sangrando.' },
    boleadoras: { on2: ['grab', null, 1], t: 'Y quedás con las piernas atadas (atrapado).' },
    cuello_latigo: { on2: ['stun', null, 1, 0.25], t: 'A veces te deja grogui.' },
    pecho: { self: { type: 'rally', value: 1, turns: 2 }, t: 'Y se agranda: +1 de precisión y daño por 2 turnos.' },
    // te rompen la armadura
    cola_brasas: { on2: ['fire', null, 2, 0.5], t: 'A veces te prende fuego.' },
    puno_roca: { on2: ['prone', null, 1, 0.3], t: 'A veces te tira al suelo.' },
    colmillos_mamut: { on2: ['bleed', null, 2, 0.5], t: 'A veces sangrás.' },
    muda_cristal: { on2: ['blind', null, 1, 0.4], t: 'A veces el brillo de los cristales te encandila.' },
    garra_ardiente: { vs: { type: 'fire', mult: 1.3 }, t: 'Contra el que ya está en llamas pega 30% más.' },
    rafaga_laser: { on2: ['shock', null, 1, 0.4], t: 'A veces el láser te sacude.' },
    trofeo: { vs: { type: 'hurt', mult: 1.3 }, t: 'Contra el que tiene la mitad de la vida o menos pega 30% más.' },
    golpe_ira: { self: { type: 'exposed', value: 2, turns: 1 }, t: 'Pero queda abierto hasta su próximo turno.' },
    mazo_cola: { on2: ['stun', null, 1, 0.2], t: 'A veces te deja grogui.' },
    mordida_hidraulica: { on2: ['grab', null, 1, 0.5], t: 'A veces no te suelta (atrapado).' },
    patas_taladro: { on2: ['slow', null, 1, 0.4], t: 'A veces te deja lento.' },
    aplastar: { on2: ['weak', null, 2], t: 'Y te deja molido (débil).' },
    pinza_titan: { vs: { type: 'grab', mult: 1.3 }, t: 'Contra el que está atrapado pega 30% más.' },
    // te atrapan
    abrazo_oso: { on2: ['weak', null, 2], t: 'Y con las costillas apretadas pegás más flojo.' },
    laberinto: { on2: ['fear', null, 2, 0.5], t: 'A veces el encierro te asusta.' },
    raiz_trampa: { on2: ['slow', null, 2], t: 'Y quedás lento.' },
    lengua: { vs: { type: 'wet', mult: 1.3 }, t: 'Contra el que está empapado pega 30% más (se le pega mejor).' },
    sable_garfio: { on2: ['bleed', null, 2, 0.5], t: 'A veces el garfio te deja sangrando.' },
    vendas: { on2: ['curse', null, 2, 0.4], t: 'A veces las vendas te maldicen.' },
    arrastre: { on2: ['wet', null, 2], t: 'Y te deja empapado.' },
    tragar_entero: { on2: ['corrode', null, 2], t: 'Y el lodo te carcome el equipo.' },
    escupitajo_colmena: { on2: ['poison', null, 2, 0.5], t: 'A veces la baba es venenosa.' },
    tentaculo_niebla: { vs: { type: 'blind', mult: 1.3 }, t: 'Contra el que no ve pega 30% más.' },
    anillo_niebla: { on2: ['exposed', null, 2], t: 'Y te deja abierto.' },
    giro_muerte: { on2: ['stun', null, 1, 0.3], t: 'A veces te marea tanto que perdés el próximo turno.' },
    // te hacen sangrar
    garrote_espinas: { on2: ['weak', null, 2, 0.4], t: 'A veces te deja débil.' },
    frenesi: { vs: { type: 'bleed', mult: 1.3 }, t: 'Contra el que ya sangra pega 30% más.' },
    luna_llena: { self: { type: 'rally', value: 1, turns: 2 }, t: 'Y se agranda con la luna (+1 de precisión y daño).' },
    puas: { on2: ['poison', null, 2, 0.4], t: 'A veces las púas están envenenadas.' },
    arpon_coral: { on2: ['wet', null, 2], t: 'Y te arrastra al agua (empapado).' },
    garra_real: { on2: ['prone', null, 1, 0.3], t: 'A veces te tira al suelo como un león.' },
    mordida_cruzada: { on2: ['stun', null, 1, 0.2], t: 'A veces las dos mordidas a la vez te dejan grogui.' },
    aguijon_cristal: { on2: ['noheal', null, 2, 0.5], t: 'A veces la herida no se puede curar.' },
    garras_sombra: { on2: ['fear', null, 2, 0.4], t: 'A veces te asusta.' },
    cola_puas: { on2: ['slow', null, 1, 0.4], t: 'A veces te deja lento.' },
    zarpa_reves: { on2: ['curse', null, 2, 0.3], t: 'A veces te deja la suerte del revés (maldito).' },
    aleta_vidrio: { self: null, vs: { type: 'wet', mult: 1.3 }, text: 'Pasa nadando y la aleta transparente te corta: no la ves venir (+2 de precisión), sangrás, y contra el que está empapado pega 30% más.' },
    // animan a los suyos
    carga_muerte: { self: F('fear', 'ingenio', 2), t: 'El cuerno da miedo: si no lo resistís, te asustás.' },
    rey_selva: { self: { type: 'guard', value: 2, turns: 2 }, t: 'Él queda con +2 de defensa.' },
    al_abordaje: { self: F('exposed', 'agilidad', 2), t: 'Te rodean: si no lo resistís, quedás expuesto.' },
    grito_montana: { self: F('cold', 'fuerza', 2), t: 'Baja un viento helado: si no lo resistís, te congelás.' },
    cantico: { self: { type: 'heal', value: 0.05, all: true }, t: 'Y la fe les cierra un poco las heridas a todos.' },
    decreto: { self: F('curse', 'ingenio', 2), t: 'Y te maldice: si no lo resistís, quedás maldito.' },
    trompeta: { self: F('silence', 'ingenio', 1), t: 'No oís nada más: si no lo resistís, no podés usar magia un turno.' },
    orden_celeste: { self: { type: 'guard', value: 2, turns: 2, all: true }, t: 'Y todos se cubren (+2 de defensa).' },
    feromona: { value: 2, turns: 2, self: F('weak', 'fuerza', 2), t: 'Pega más fuerte que otros gritos de guerra (+2) pero dura 2 turnos, y el olor te marea (débil) si no lo resistís.' },
    chasquido: { self: F('slow', 'agilidad', 1), t: 'Te rodean y no sabés para dónde ir: si no lo resistís, quedás lento.' },
    // te prenden fuego
    brasa_viva: { self: { type: 'exposed', value: 2, turns: 1 }, t: 'Pero le queda un hueco donde estaba la brasa (−2 de defensa).' },
    puno_magma: { on2: ['shred', null, 2, 0.4], t: 'A veces la lava te funde la armadura.' },
    mordida_brasa: { on2: ['bleed', null, 2, 0.4], t: 'A veces sangrás.' },
    rastro_fuego: { on2: ['slow', null, 1, 0.5], t: 'A veces te muerde los talones y quedás lento.' },
    espada_llama: { on2: ['blind', null, 1, 0.3], t: 'A veces la luz de la espada te encandila.' },
    pico_ardiente: { self: { type: 'guard', value: 2, turns: 1 }, t: 'Y vuelve a subir.' },
    ala_sol: { drain: 0.25, t: 'Y el sol le devuelve un cuarto del daño.' },
    fuego_cria: { on2: ['fear', null, 2, 0.3], t: 'A veces chilla tan fuerte que te asusta.' },
    // te encandilan
    balde_agua: { on2: ['wet', null, 2], t: 'Y quedás empapado.' },
    cuerno_luz: { self: { type: 'heal', value: 0.05 }, t: 'Y la luz del cuerno lo cura un poco.' },
    mancha_tinta: { on2: ['silence', null, 1, 0.5], t: 'A veces la tinta te tapa el libro de hechizos.' },
    prisma: { on2: ['fire', null, 2, 0.3], t: 'A veces la luz concentrada te quema.' },
    farol: { vs: { type: 'blind', mult: 1.3 }, t: 'Contra el que ya está encandilado pega 30% más.' },
    cagada: { on2: ['weak', null, 1, 0.5], t: 'A veces te da tanto asco que pegás más flojo.' },
    // te debilitan
    ventosas: { on2: ['grab', null, 1, 0.5], t: 'A veces no te suelta.' },
    agua_pulmones: { on2: ['wet', null, 2], t: 'Y quedás empapado.' },
    mano_fria: { on2: ['cold', null, 2, 0.5], t: 'A veces te congela.' },
    colmillo_piedra: { on2: ['petrify', null, 2, 0.3], t: 'A veces empezás a volverte piedra.' },
    tenazas: { on2: ['fire', null, 2, 0.5], t: 'A veces las tenazas te queman.' },
    polvo_lunar: { on2: ['slow', null, 2], t: 'Y quedás lento.' },
    // te dejan casi ciego (sin daño)
    polen: { extra: 'thenWeak', t: 'Y estornudando pegás más flojo.' },
    cabellera: { extra: 'thenPoison', t: 'Y las víboras te envenenan.' },
    ceniza_ardiente: { extra: 'thenFire', t: 'Y la ceniza te prende fuego.' },
    escamas_brillo: { extra: 'thenSlow', t: 'Y te da sueño (lento).' },
    luz_estelar: { self: { type: 'heal', value: 0.05 }, t: 'Y la luz la cura un poco.' },
    gorguera: { extra: 'thenFear', t: 'Y el susto te deja temblando.' },
    // te hacen perder el turno
    alto: { self: { type: 'guard', value: 2, turns: 2 }, t: 'Y se planta (+2 de defensa).' },
    acertijo: { extra: 'thenSilence', t: 'Y te queda la cabeza tan ocupada que no podés usar magia un turno.' },
    hojas_sueno: { extra: 'sleep', t: 'Es sueño de verdad: el primer golpe que recibís te despierta, y pega 50% más.' },
    niebla_sueno: { extra: 'sleepSlow', t: 'Te dormís (el primer golpe te despierta y pega 50% más) y despertás lento.' },
    brillo_cueva: { extra: 'flashPet', t: 'Tu mascota también se puede encandilar.' },
    baile_korrigan: { extra: 'charm', t: 'Y tu mascota se pone a bailar también (pierde su turno).' },
    // varios golpes
    chisporroteo: { self: F('shock', 'agilidad', 1), t: 'Si no lo resistís, te queda una descarga encima.' },
    tres_mordidas: { self: F('fear', 'ingenio', 2), t: 'Tres cabezas a la vez dan miedo: si no lo resistís, te asustás.' },
    mordisquitos: { self: F('bleed', 'agilidad', 2), t: 'Si no lo resistís, sangrás.' },
    vuelo_rasante: { self: { type: 'guard', value: 2, turns: 1 }, t: 'Y vuelve a subir.' },
    cien_patas: { self: F('poison', 'fuerza', 2), t: 'Si no lo resistís, te envenena.' },
    mil_reflejos: { self: F('blind', 'agilidad', 1), t: 'Si no lo resistís, los reflejos te encandilan.' },
    // chupan vida
    absorber: { on2: ['corrode', null, 2, 0.5], t: 'A veces te carcome el equipo.' },
    devorar_carne: { on2: ['bleed', null, 2, 0.5], t: 'A veces sangrás.' },
    olfatear_herida: { vs: { type: 'bleed', mult: 1.3 }, t: 'Contra el que ya sangra pega 30% más.' },
    mordida_cria: { vs: { type: 'hurt', mult: 1.2 }, t: 'Contra el que tiene la mitad de la vida o menos pega 20% más.' },
    tragar_reflejo: { on2: ['weak', null, 2, 0.5], t: 'A veces te deja débil.' },
    // no te dejan curarte
    mordisco_podrido: { on2: ['poison', null, 2, 0.5], t: 'A veces te envenena.' },
    ofrenda: { drain: 0.3, t: 'Y se toma un poco (se cura un tercio del daño).' },
    mordida_vacio: { on2: ['curse', null, 2, 0.3], t: 'A veces te maldice.' },
    mordida_gula: { self: { type: 'heal', value: 0.08 }, t: 'Y se traga el bocado (recupera un poco de vida).' },
    saliva: { on2: ['bleed', null, 2, 0.5], t: 'A veces sangrás.' },
    // te cortan la magia
    alegria: { self: { type: 'heal', value: 0.05 }, t: 'Y reírse la cura un poco.' },
    ojo_central: { extra: 'mindDrain', t: 'Y te vacía un poco de maná.' },
    remedo: { self: { type: 'rally', value: 1, turns: 2 }, t: 'Y se ríe y se agranda (+1 de precisión y daño).' },
    idioma_antiguo: { extra: 'thenCurse', t: 'Y las palabras te maldicen.' },
    sonda: { extra: 'thenExposed', t: 'Y te escanea los puntos débiles (expuesto).' },
    // dan miedo a todos
    bramido_triple: { extra: 'thenWeak', t: 'Y el que no lo resiste queda débil.' },
    mirada_anciana: { extra: 'thenSlow', t: 'Y el que no lo resiste queda lento.' },
    anuncio: { extra: 'thenCurse', t: 'Y el que no lo resiste queda maldito.' },
    rueda_ojos: { extra: 'thenBlind', t: 'Y el que no lo resiste queda encandilado.' },
    jauria_vientre: { extra: 'thenExposed', t: 'Y el que no lo resiste queda expuesto.' },
    // te debilitan (sin daño)
    ala_rota: { extra: 'thenCurse', t: 'Y la culpa te maldice.' },
    llamada_abismo: { extra: 'thenWet', t: 'Y quedás empapado.' },
    perfume: { extra: 'thenCharm', t: 'Y te encanta (no le podés pegar).' },
    sueno_verde: { extra: 'thenSlow', t: 'Y quedás lento.' },
    eco: { extra: 'thenSilence', t: 'Y el eco no te deja usar magia un turno.' },
    // veneno
    aguijon_cola: { on2: ['prone', null, 1, 0.3], t: 'A veces te tira al suelo.' },
    tenaza_aguijon: { on2: ['grab', null, 1, 0.5], t: 'A veces no te suelta la pinza.' },
    eructo: { on2: ['blind', null, 1, 0.4], t: 'A veces te lloran los ojos (encandilado).' },
    veneno_viejo: { on2: ['weak', null, 2, 0.5], t: 'A veces te deja débil.' },
    // te sacan maná
    nombre_vacio: { extra: 'thenFear', t: 'Y te asusta no recordarlo.' },
    luz_engano: { extra: 'thenSlow', t: 'Y quedás lento, perdido.' },
    repetir: { extra: 'thenSilence', t: 'Y no podés usar magia un turno.' },
    moneda: { extra: 'thenCurse', t: 'Y si no pagás, quedás maldito.' },
    // te sacan las mejoras
    deseo_torcido: { extra: 'thenCurse', t: 'Y el deseo te maldice.' },
    quiero_eso: { self: { type: 'rally', value: 1, turns: 3 }, t: 'Y se pone encima lo tuyo (+1 de precisión y daño).' },
    error: { extra: 'thenSlow', t: 'Y quedás trabado (lento).' },
    mirada_errante: { extra: 'thenExposed', t: 'Y te deja expuesto.' },
    // golpes que aturden
    pico_piedra: { on2: ['petrify', null, 2, 0.5], t: 'A veces empezás a volverte piedra.' },
    tres_cuernos: { on2: ['bleed', null, 2, 0.5], t: 'A veces sangrás.' },
    telarana_gigante: { on2: ['slow', null, 2], t: 'Y quedás lento.' },
    // curarse
    robar_hueso: { self: { type: 'guard', value: 2, turns: 2 }, t: 'Y los huesos nuevos lo cubren (+2 de defensa).' },
    merienda: { self: { type: 'cleanse' }, t: 'Y se le pasa todo lo malo.' },
    lluvia_piedra: { self: F('prone', 'agilidad', 1), t: 'Le caen piedras alrededor: si no lo resistís, te tiran al suelo.' },
    // descargas
    rayo_cola: { on2: ['prone', null, 1, 0.3], t: 'A veces te tira al suelo.' },
    filamentos: { on2: ['poison', null, 2, 0.4], t: 'A veces te envenena.' },
    arco_electrico: { vs: { type: 'wet', mult: 1.4 }, t: 'Contra el que está empapado pega 40% más.' },
    // otras
    lamento_cadenas: { extra: 'thenSlow', t: 'Y las cadenas te dejan lento.' },
    arrodillate: { extra: 'thenWeak', t: 'Y humillado pegás más flojo.' },
    discusion: { extra: 'thenStrike', t: 'Y mientras discuten, una de las cabezas te pega.' },
    relincho_negro: { extra: 'thenCurse', t: 'Y la pesadilla te maldice.' },
    bola_nieve: { on2: ['prone', null, 1, 0.4], t: 'A veces te tira al suelo.' },
    aliento_escarcha: { on2: ['slow', null, 1, 0.5], t: 'A veces te deja lento.' },
    agua_hirviendo: { self: F('wet', 'agilidad', 2), t: 'Y el agua te empapa si no lo resistís.' },
    hambre_vacia: { on2: ['silence', null, 1, 0.3], t: 'A veces te chupa también la magia.' },
    pico_chupador: { on2: ['poison', null, 2, 0.4], t: 'A veces te envenena.' },
    hofund: { on2: ['bleed', null, 2, 0.3], t: 'A veces sangrás.' },
    susurro_tumba: { extra: 'thenSilence', t: 'Y te deja sin voz para la magia un turno.' },
    grito_mudo: { extra: 'thenFear', t: 'Y el que no lo resiste se asusta.' },
    canto_elfico: { extra: 'thenSilence', t: 'Y te olvidás de tu magia un turno.' },
    hilo_destino: { extra: 'thenBlind', text: 'Tiran de tu hilo: si no lo resistís, quedás maldito y no ves lo que viene (encandilado).' },
    mensajera: { extra: 'thenFear', t: '' },
    savia_negra: { on2: ['slow', null, 1, 0.5] },
    carroza_freyja: { self: null, on2: null, vs: { type: 'hurt', mult: 1.2 }, text: 'Te atropella como cuando tira de la carroza de Freyja: si no lo resistís, caés al suelo, y contra el que tiene la mitad de la vida o menos pega 20% más.' },
    cuerno_ciervo: { self: { type: 'heal', value: 0.05 }, t: 'Y el verano le devuelve un poco de vida.' },
    desde_ducto: { on2: ['silence', null, 1, 0.5], text: 'Cae desde un ducto del techo: +3 de precisión, te deja en el suelo si no lo resistís, y a veces el golpe te deja sin aire para la magia.' },
    carga_caballito: { self: null, on2: null, vs: { type: 'wet', mult: 1.3 }, text: 'Carga con la cola enroscada: te tira al suelo si no lo resistís, y contra el que está empapado pega 30% más.' },
    polvo_azogue: { extra: 'thenExposed', text: 'Sacude las alas y suelta polvo plateado: si no lo resistís, quedás encandilado y expuesto (ves todo al revés).' },
    juramento_vacio: { self: F('curse', 'ingenio', 2), text: 'Repite un juramento que ya nadie recuerda: +4 de defensa por 2 turnos, ataca igual, y el juramento roto te maldice si no lo resistís.' },
    cambiar_concha: { self: { type: 'rally', value: 1, turns: 2 }, text: 'Se muda a una concha más grande: con poca vida recupera un quinto de la vida y sale con ganas (+1 de precisión y daño).' },
    cuerno_palanca: { on2: null, vs: { type: 'prone', mult: 1.3 }, text: 'Mete el cuerno abajo tuyo y te da vuelta: si no lo resistís, caés al suelo, y contra el que ya está en el suelo pega 30% más.' },
    cadenas_condenado: { on2: ['shred', null, 2, 0.4], text: 'Te tira encima las cadenas que arrastra: si no lo resistís, quedás atrapado, y a veces las cadenas te rompen la armadura.' },
    lengua_brasa: { self: null, on2: ['weak', null, 2, 0.4], text: 'Saca una lengua al rojo vivo: te quema si no lo resistís, y a veces la quemadura te deja débil.' },
    cobrar_presa: { on2: null, self: { type: 'rally', value: 1, turns: 2 }, text: 'Te muerde la pierna y no suelta: si no lo resistís, quedás atrapado, y el lebrel se envalentona (+1 de precisión y daño).' },
    orden_traidor: { self: F('blind', 'agilidad', 1), text: 'Levanta la espada al sol y grita el nombre de su señor: los suyos pegan con +1 de precisión y daño por 3 turnos, y el reflejo te encandila si no lo resistís.' },
    salto_grande: { self: null, on2: ['exposed', null, 2, 0.5], text: 'Salta muy alto y cae encima tuyo: más daño, y a veces te deja expuesto.' },
    espada_ardiente: { on2: null, vs: { type: 'cold', mult: 1.3 }, text: 'Baja un espadón que arde: mucho daño, −1 de precisión, si no lo resistís te rompe la armadura, y contra el que está congelado pega 30% más.' },
    anillo_cria: { on2: null, self: { type: 'guard', value: 2, turns: 1 }, text: 'Se te enrosca como algún día se enroscará al mundo: si no lo resistís, quedás atrapado, y ella queda cubierta por sus anillos (+2 de defensa).' },
    mordida_cristal: { on2: ['petrify', null, 2, 0.3], text: 'Muerde con colmillos que se parten adentro de la herida: sangrás, y a veces la herida se te vuelve cristal (petrificándote).' },
    escudo_imperial: { self: { type: 'rally', value: 1, turns: 2, all: true }, text: 'Clava el escudo en la arena: +4 de defensa por 2 turnos, ataca igual, y los suyos se animan (+1 de precisión y daño).' },
    altar: { self: { type: 'heal', value: 0.05, all: true }, text: 'Se pone delante del altar: +3 de defensa por 2 turnos, ataca igual, y el altar les cierra un poco las heridas a todos.' },
    anillo_mundo: { on2: ['noheal', null, 2, 0.5], text: 'Te encierra en un anillo como al mundo entero: si no lo resistís, quedás atrapado, y a veces la herida no se cura.' },
    salto_umbral: { self: { type: 'guard', value: 2, turns: 1 }, t: 'Después vuelve a la sombra (+2 de defensa).' },
    sueno_gigante: { extra: 'thenWeak', text: 'Te hace soñar el sueño de un titán: si no lo resistís, perdés el próximo turno y quedás débil.' },
    espinas_bosque: { on2: ['grab', null, 1, 0.5], text: 'Hace crecer zarzas alrededor de tus piernas: sangrás si no lo resistís, y a veces te agarran (atrapado).' },
    encabritarse: { on2: ['fear', null, 2, 0.3], text: 'Se para en dos patas y te cae con los cascos: si no lo resistís, caés al suelo, y a veces te asusta.' },
    tunel_rojo: { on2: ['prone', null, 1, 0.4], text: 'Sale de abajo de la arena roja: te traga a medias (atrapado) si no lo resistís, y a veces te tira al suelo.' },
    raices_cielo: { on2: null, self: { type: 'heal', value: 0.05 }, text: 'Sus raíces bajan desde arriba y te levantan: si no lo resistís, quedás atrapado, y el árbol se alimenta (recupera un poco de vida).' },
    chispas_muspel: { self: F('blind', 'agilidad', 1), t: 'Las chispas a veces te llegan a los ojos (encandilado).' },
    barrido_pinzas: { self: F('shred', 'agilidad', 2), t: 'Si no lo resistís, te rompe la armadura.' },
    giro_torreta: { self: F('exposed', 'agilidad', 2), t: 'Si no lo resistís, quedás expuesto.' },
  };

  // ---------- Quién tiene cuál ----------
  const SIGN = {
    larva_vacio: 'hambre_vacia', acechador_umbral: 'salto_umbral', medusa_vacio: 'filamento_nada', gargola_hueca: 'eco_hueco',
    flor_olvido: 'olvido', caballero_vaciado: 'juramento_vacio', raya_vacio: 'ala_cortante', cria_ommoth: 'hambre_cria',
    ojo_errante: 'mirada_errante', coloso_vacio: 'paso_coloso', hijo_silencio: 'grito_mudo',
    anguila_kelp: 'latigazo_kelp', caballito_guerra: 'carga_caballito', pez_globo_espina: 'inflarse', coral_carnivoro: 'polipos',
    cangrejo_ermitano: 'cambiar_concha', guardian_nacar: 'perla_viva', pez_linterna: 'luz_engano_mar', calamar_tinta: 'tinta_corrosiva',
    sirena_tinta: 'voz_ahogada', gusano_chimenea: 'agua_hirviendo', tortuga_brasa: 'caparazon_brasa', hijo_marea: 'resaca',
    hormiga_roja: 'pinzas_hormiga', saltamontes_gigante: 'salto_grande', escarabajo_cornudo: 'cuerno_palanca', oruga_espinas: 'pelos_urticantes',
    abeja_guardiana: 'aguijon_ultimo', caracol_huerta: 'baba_caracol', libelula_vidrio: 'alas_vidrio', rana_dardo: 'piel_dardo',
    chinche_agua: 'pico_chupador', sueno_titan: 'sueno_gigante', guardian_musgo: 'musgo_vivo',
    polilla_azogue: 'polvo_azogue', lobo_cristal: 'mordida_cristal', cuervo_espejo: 'pico_reflejo', arbol_reves: 'raices_cielo',
    vecino_reves: 'sin_cara', gato_reves: 'zarpa_reves', sombra_suelta: 'pisar_sombra', espejo_vivo: 'tragar_reflejo',
    marioneta_rota: 'hilos_rotos', doble_oscuro: 'tu_sombra', guardia_espejo: 'escudo_espejo', dama_vidrio: 'abrazo_vidrio',
    tiburon_vidrio: 'aleta_vidrio', ermitano_vidrio: 'concha_espejo', grifo_azogue: 'picada_azogue', coloso_azogue: 'cuerpo_liquido',
    caballero_espejos: 'mil_reflejos',
    bruma_ginnunga: 'niebla_primera', lobo_ocaso: 'aullido_ocaso', hijo_ymir: 'sangre_ymir', draugr: 'toque_draugr',
    espectro_hel: 'llamado_hel', jotun_escarcha: 'escarcha_jotun', lagarto_brasa: 'lengua_brasa', hijo_muspel: 'chispas_muspel',
    jotun_fuego: 'espada_ardiente', ardilla_yggdrasil: 'mensajera', svartalf: 'forja_oscura', gusano_raiz: 'savia_negra',
    cuervo_runico: 'runa_cuervo', einherjar: 'sin_descanso', gato_carroza: 'carroza_freyja', valquiria_caida: 'lanza_caida',
    lobo_hierro: 'pelaje_hierro', bruja_hierro: 'madre_lobos', troll_piedra: 'piel_montana', cria_serpiente: 'anillo_cria',
    jotun_marea: 'ola_jotun',
    ratatoskr: 'insulto_arbol', freyr: 'cuerno_ciervo', rey_alfheim: 'canto_elfico', sindri: 'martillo_sindri', tres_nornas: 'hilo_destino',
    heimdall: 'hofund', reina_valquirias: 'lanza_valquiria', odin: 'runa_odin', nidhogg: 'roer_raiz', jormungandr: 'anillo_mundo', vitrea: 'abrazo_cristal',
    escudero_renegado: 'tirar_arena', lebrel_caza: 'cobrar_presa', caballero_negro: 'sin_nombre', saqueador_sajon: 'hacha_saqueo',
    corcel_negro: 'encabritarse', campeon_torneo: 'justa', korrigan: 'baile_korrigan', hada_oscura: 'espinas_bosque',
    jabali_rey: 'colmillos_rey', cisne_negro: 'canto_cisne', ninfa_lago: 'bendicion_lago', afanc: 'dique',
    cria_dragon_rojo: 'fuego_cria', bestia_buscada: 'jauria_vientre', gigante_monte: 'roca_monte', cuervo_baldio: 'picar_ojos',
    caballero_espectral: 'voto_grial', guardian_grial: 'altar', aprendiz_morgana: 'hechizo_aprendiz', gato_palug: 'gato_monstruo',
    soldado_mordred: 'muro_escudos', capitan_mordred: 'orden_traidor',
    condenado_circulo: 'cadenas_condenado', demonio_circulo: 'tridente_circulo', furia_infernal: 'latigo_furia', guardian_dite: 'puerta_dite',
    parasito_estelar: 'huevo_parasito', astronauta_infectado: 'traje_roto', acechador_conductos: 'desde_ducto', felino_cristal: 'garra_prisma',
    bestia_alfa: 'alfa_marte', eco_distorsionado: 'eco_voz', fragmento_errante: 'partirse', explorador_marciano: 'rifle_marte',
    soldado_marciano: 'fuego_cubierto', gusano_rojo: 'tunel_rojo', minero_mutante: 'pico_minero', guardia_imperial: 'escudo_imperial',
  };

  // ---------- Lo que no les va, o era lo propio de otra ----------
  // drop: se saca · add: se suma (además de su propia, que llega por SIGN)
  const REMAP = {
    // poderes de ángel en los dioses del norte
    // v3.256.0: el Archimago cambia el hechizo común por su Lluvia arcana (pega a todos)
    archimago: { drop: ['hechizo'], add: ['lluvia_arcana'] },
    odin: { drop: ['escudo_fe', 'juicio', 'vista_aguda'], add: ['ojo_mimir'] },
    heimdall: { drop: ['escudo_fe', 'juicio', 'vista_aguda'], add: ['vigia'] },
    freyr: { drop: ['escudo_fe'] },
    rey_alfheim: { drop: ['escudo_fe', 'juicio', 'vista_aguda'], add: ['luz_elfica'] },
    reina_valquirias: { drop: ['juicio'] },
    valquiria_caida: { drop: ['escudo_fe', 'juicio'] },
    // un enano herrero no pisotea como un gigante ni tiene el cuerpo en llamas
    sindri: { drop: ['pisoton', 'cuerpo_fuego'], add: ['piel_fragua'] },
    tres_nornas: { drop: ['regeneracion'] },
    // lo propio de otra criatura (la Rata, la Serpiente, el Halcón, el Loro, el Cuervo, el Perro, el Ogro, el Sapo, el Espectro)
    ratatoskr: { drop: ['roer'] }, nidhogg: { drop: ['roer'] }, gusano_raiz: { drop: ['roer'] },
    vitrea: { drop: ['constriccion'] }, cria_serpiente: { drop: ['constriccion'] }, jormungandr: { drop: ['constriccion'] },
    cuervo_runico: { drop: ['vista_aguda'] }, explorador_marciano: { drop: ['vista_aguda'] },
    vecino_reves: { drop: ['remedo'] }, doble_oscuro: { drop: ['remedo'] }, eco_distorsionado: { drop: ['remedo'] },
    cuervo_baldio: { drop: ['carronero'] }, lebrel_caza: { drop: ['rastreo'] }, oruga_espinas: { drop: ['gloton'] },
    rana_dardo: { drop: ['lengua'] },
    sirena_tinta: { drop: ['lamento'] }, dama_vidrio: { drop: ['lamento'] }, ninfa_lago: { drop: ['lamento'] },
    hijo_silencio: { drop: ['lamento'] }, caballero_espectral: { drop: ['lamento'] },
    reina_ahogada: { drop: ['lamento'] }, morgru: { drop: ['lengua'] }, narvex: { drop: ['remedo'] },
  };

  function install() {
    const LIB = A.Skills && A.Skills.LIB;
    if (!LIB || !A.Firmas) return;
    for (const [id, sk] of Object.entries(OWN)) if (!LIB[id]) LIB[id] = sk;
    for (const [id, tw] of Object.entries(TWIST)) {
      const sk = LIB[id];
      if (!sk) continue;
      if ('self' in tw) sk.self = tw.self || undefined;
      if (tw.on2) sk.onHit2 = on(tw.on2);
      if (tw.vs) sk.vsMult = tw.vs;
      if (tw.drain) sk.drain = tw.drain;
      if (tw.extra) sk.extra = tw.extra;
      if (tw.value) sk.value = tw.value;
      if (tw.turns) sk.turns = tw.turns;
      if (tw.text) sk.text = tw.text;
      if ('on2' in tw && !tw.on2) sk.onHit2 = undefined;
      const base = String(sk.text || '').replace(/\.?\s*$/, '.');
      if (tw.t) sk.text = `${base} ${tw.t}`;
      // v3.273.0: de mascota, lo de 'foe' le cae al enemigo: el texto lo dice desde tu lado
      if (tw.self && tw.self.type === 'foe' && PET_FOE[tw.self.status]) sk.petText = `${base} ${tw.pt || `Al enemigo, si no lo resiste, ${PET_FOE[tw.self.status]}.`}`;
    }
    Object.assign(A.Firmas.SIGN, SIGN);
    const list = (A.Seed && A.Seed.enemies) || [];
    const swap = {};
    for (const [sk, ids] of Object.entries(NO_TAIL)) for (const id of ids) swap[id] = sk;
    for (const d of list) {
      if (swap[d.id] && Array.isArray(d.skills)) d.skills = d.skills.map((s) => (s === 'barrido' ? swap[d.id] : s));
      const r = REMAP[d.id];
      if (!r || !Array.isArray(d.skills)) continue;
      d.skills = d.skills.filter((s) => !(r.drop || []).includes(s)).concat((r.add || []).filter((s) => !d.skills.includes(s)));
    }
  }

  install();
  A.FirmasMundos = { OWN, SIGN, REMAP, TWIST };
})(window.Aventurs);
