/* ============================================================
   Aventurs — Niveles por amenaza (v3.224.0)

   Pedido de Anibal: "equilibrar todos los jefes y sus niveles": cada mundo
   nuevo subía niveles y quedaron cosas sin sentido, como Dios en el 25 al
   lado de un dinosaurio. Ahora el nivel sale de qué tan peligroso es cada
   uno en su mito:
     1-20  bestias y monstruos (mundo base)
     20-30 tierras perdidas (Isla Calavera, Camelot, Nácar) y la Kitsune (el Kraken, un animal enorme, queda en 11 para no dejar sin jefes del 7 al 12)
     v3.232.0 (había 31 jefes en el 41-50): el Espacio y Marte bajan al 26-30 y el Infierno al 31-39
     (31, 32, 33, 35, 36, 38 y 39: un pecado por nivel con el tope 40), con Satanás en el 45.
     Todos estos números son de la escala vieja (1-50): seed-tope40.js los pasa al tope 40
     (26-30 -> 24-27, pecados -> 27 a 33, Satanás -> 37, 50 -> 40).
     31-40 mitos: El Otro Lado, el Infierno, los Titanes,
           el Balrog (un espíritu de fuego, de la misma raza que los magos),
           el Demonio mayor (38: Anibal lo quiere arriba del Balrog) y la Tarrasca
     41-50 dioses y lo que los mata: los nórdicos (igual que antes), Satanás,
           el Cielo, el Vacío, el Leviatán (solo Dios lo vence), Aurelion Sol
           (forja estrellas), y en el 50 Dios, Cthulhu, el Devorador de Mundos,
           el Primer Silencio y el que mira desde afuera.

   Este archivo NO toca los seeds: se carga después de los mundos y antes de
   seed-jefes-ajuste.js y seed-trofeos.js, y cambia en memoria:
   - El nivel de cada criatura de la lista. Vida, daño, armadura, puntería y
     defensa suben con la misma curva de criaturas (A.Balance.Enemy), así cada
     una queda igual de fuerte para su nivel nuevo que lo que era para el viejo.
     Si alguien cambió el nivel en su seed (ya no es el "de"), se respeta y no se toca.
   - El nivel de las zonas de esos mundos y el nivel mínimo para entrar
     (con su cartel). Las guaridas sueltas del mundo base piden el nivel del jefe.
   - El equipo propio de esos jefes y la tienda del Faro del Vacío.
   - Misiones: nivel, premio y el orden de la historia (ver abajo).
   ============================================================ */

(function (A) {
  'use strict';
  const S = A.Seed = A.Seed || {};
  const B = A.Balance;
  const SRC = 'v3232';

  // id: [nivel de antes, nivel nuevo]
  const CRIATURAS = {
    // v3.230.0 "repartí bien": un jefe cada uno o dos niveles, sin huecos (movidas de 1 o 2 niveles dentro de su banda)
    archimago: [9,7], lich: [9,8], senor_vampiro: [9,10], hidra: [14,13], rey_escarcha: [14,15], volibear: [18,17], titan: [19,21],
    caballero_verde: [22,23],
    demonio_mayor: [11,38], balrog: [10,36], kraken: [10,11], tarrasca: [10,40], leviatan: [7,44], kyubi: [7,31], cthulhu: [10,50],
    devorador: [20,50], angel_coro: [21,43], arcangel: [22,44], principado: [22,44], potestad: [23,45],
    virtud: [23,46], dominacion: [24,46], trono: [24,47], querubin: [25,48], serafin: [25,49],
    gris: [21,26], dron: [21,26], medusa_estelar: [22,27], larva_colmena: [22,27], cazador_estelar: [22,27],
    soldado_colmena: [23,28], gusano_lunar: [23,28], robot_centinela: [24,29], comandante_gris: [24,29],
    cancerbero: [21,31], barquero: [21,31], pecado_pereza: [24,36], pecado_gula: [22,32],
    pecado_avaricia: [23,33], pecado_envidia: [24,38], pecado_lujuria: [22,31], pecado_ira: [23,35],
    pecado_soberbia: [25,39], dios: [25,50], satanas: [25,45], mente_colmena: [25,30],
    aurelion_sol: [19,45], larva_vacio: [21,46], acechador_umbral: [21,46], medusa_vacio: [22,47],
    gargola_hueca: [22,47], flor_olvido: [22,47], caballero_vaciado: [23,48], raya_vacio: [23,48],
    cria_ommoth: [23,48], ojo_errante: [24,49], coloso_vacio: [25,50], hijo_silencio: [24,49],
    tejedora_vacio: [22,47], ommoth: [24,49], primer_silencio: [25,50], condenado_circulo: [22,32],
    demonio_circulo: [24,34], furia_infernal: [23,33], guardian_dite: [25,35], parasito_estelar: [22,27],
    astronauta_infectado: [22,27], acechador_conductos: [23,28], felino_cristal: [23,28],
    bestia_alfa: [24,29], eco_distorsionado: [24,29], fragmento_errante: [25,30],
    explorador_marciano: [22,27], soldado_marciano: [23,28], gusano_rojo: [23,28], minero_mutante: [23,28],
    guardia_imperial: [24,29], reina_enjambre: [23,26], cazador_primordial: [24,28],
    emperador_marciano: [24,29], ojo_universo: [25,50],
  };

  // zonas: [nivel nuevo desde, hasta]
  const ZONAS = {
    torre_archimago: [7,7], cripta_lich: [8,8], castillo_velmora: [10,10], lago_hidra: [13,13], trono_escarcha: [15,15],
    cumbre_tormenta: [17,17], monte_titan: [21,21], capilla_verde: [23,23],
    circulo_infernal: [38,38], santuario_nueve_colas: [31,31], fosa_leviatan: [44,44], grieta_balrog: [36,36], cima_dragon: [45,45],
    remolino_kraken: [11,11], altar_cthulhu: [50,50], cubil_tarrasca: [40,40], trono_vacio: [50,50],
    puertas_cielo: [43,44], salones_luz: [44,46], empireo: [46,49], camino_estrellas: [26,27],
    luna_rota: [26,29], nave_nodriza: [28,30], rio_estigia: [31,32], circulo_pecados: [32,34],
    ciudad_dite: [34,35], cuna_sol: [50,50], nucleo_colmena: [30,30], trono_satanas: [45,45],
    umbral_vacio: [46,47], faro_vacio: [46,46], islas_deriva: [47,48], jardin_ecos: [47,48],
    mar_nada: [48,49], corazon_vacio: [49,50], nido_tejedora: [47,47], fondo_nada: [49,49],
    cuna_silencio: [50,50], arcangeles: [43,44], principados: [44,44], potestades: [44,45],
    virtudes: [45,46], tronos: [46,47], querubines: [47,48], circ_lujuria: [31,31], circ_gula: [32,32],
    circ_avaricia: [33,33], circ_ira: [35,35], circ_pereza: [36,36], circ_envidia: [38,38],
    circ_soberbia: [39,39], estacion_abandonada: [27,27], hangar_ruinas: [27,28],
    conductos_ventilacion: [27,28], laboratorio_contaminado: [27,28], camara_huevos: [28,28],
    puerto_orbital: [28,29], campo_drones: [28,29], torre_enlace: [29,29], criaderos: [28,29],
    planeta_caceria: [28,28], selva_cristal: [28,29], barranco_huesos: [28,29], cementerio_trofeos: [29,29],
    altar_sangre: [29,29], observatorio_abandonado: [29,29], estacion_cuarentena: [29,30],
    senal_perdida: [29,30], eclipse_perpetuo: [29,30], fragmento_realidad: [29,30], orbita_marte: [27,28],
    colonia_ares: [27,28], canales_marte: [28,28], minas_fobos: [28,29], ciudad_marciana: [29,29],
    nido_parasitario: [26,26], templo_cazador: [28,28], ojo_del_universo: [50,50], trono_marte: [29,29],
  };

  // equipo propio de los jefes que se movieron (y la tienda del Faro): [de, a]
  const EQUIPO = {
    lamento_helado: [10, 11], hoja_estrellas: [19, 45],
    cetro_vacio: [20, 50], coraza_ancestral: [20, 50], fin_del_mundo: [20, 50], manto_vacio: [20, 50],
    arco_nhalia: [22, 47], manto_nhalia: [22, 47], arpon_ommoth: [24, 49], piel_ommoth: [24, 49],
    hoja_silencio: [25, 50], manto_silencio: [25, 50],
    cuchilla_gula: [22, 32], velo_lujuria: [22, 31], coraza_avaricia: [23, 33], hacha_ira: [23, 35],
    manto_pereza: [24, 36], daga_envidia: [24, 38], espada_soberbia: [25, 39],
    coraza_infernal: [25, 45], tridente_infernal: [25, 45], crematoria: [25, 50], manto_sol: [25, 50],
    aguijon_reina: [23, 26], armadura_marciana: [24, 29], lanza_cazador: [24, 28],
    baston_colmena: [25, 30], traje_estelar: [25, 30], manto_estrellas: [25, 50],
    arco_faro: [23, 48], baston_faro: [23, 48], cuero_raya: [23, 48], daga_olvido: [23, 48],
    espada_umbral: [23, 48], hacha_hueca: [23, 48], lanza_raya: [23, 48], manto_faro: [23, 48],
    martillo_coloso: [23, 48], placa_hueca: [23, 48],
  };

  // ---------- Criaturas ----------
  const E = B.Enemy;
  const moved = {};
  for (const e of S.enemies || []) {
    const m = CRIATURAS[e.id];
    if (!m || e._amenaza || e.tier !== m[0]) continue;
    const from = m[0], to = m[1];
    if (e.health) e.health = Math.max(1, Math.round(e.health * E.hp(to) / E.hp(from)));
    const avg = B.avgOf(e.damage);
    if (avg > 0) e.damage = B.damageToNotation(avg * E.dmg(to) / E.dmg(from));
    if (e.armor != null) e.armor = Math.max(0, e.armor + E.armor(to) - E.armor(from));
    if (e.attack != null) e.attack = Math.max(0, e.attack + E.attack(to) - E.attack(from));
    if (e.difficulty != null) e.difficulty += E.defense(to) - E.defense(from);
    e.tier = to;
    e._amenaza = from;
    moved[e.id] = m;
    // lo que llama tiene que llegar a su altura (si no, un horror de nivel 19 al lado de uno de 50 no hace nada)
    for (const s of [].concat(e.summons || [])) if (s && s.id && s.lift == null) s.lift = 2;
  }

  // Medido con tools/jefes.js (18 razas): en el nivel nuevo algunos quedaban muy lejos de la meta
  // (50-75% con dos niveles más; en el 50 se compara con Odín y Surtr, ~55%). Igual que seed-jefes-ajuste.js:
  // hp/dmg multiplican, armor suma, summonHp es la vida de lo que invoca, y a ningún jefe se le baja la vida.
  const AJUSTE = {
    cthulhu: { dmg: 0.45, armor: -10 }, devorador: { dmg: 0.75, summonHp: 0.35 }, dios: { dmg: 0.75, armor: -4, summonHp: 0.2 },
    primer_silencio: { dmg: 0.9 }, ojo_universo: { dmg: 0.92 }, satanas: { dmg: 1.0 }, ommoth: { dmg: 0.92 },
    mente_colmena: { dmg: 0.9 }, pecado_avaricia: { dmg: 0.9 },
    archimago: { hp: 1.1 }, lich: { hp: 1.1 }, kyubi: { hp: 1.15 }, titan: { hp: 1.05 }, reina_enjambre: { dmg: 0.9 },
    balrog: { hp: 1.1, dmg: 1.22 }, demonio_mayor: { hp: 1.15, dmg: 1.1 }, tarrasca: { hp: 1.1 }, leviatan: { hp: 1.1 },
  };
  for (const e of S.enemies || []) {
    const a = AJUSTE[e.id];
    if (!a || !moved[e.id]) continue;
    if (a.hp) e.health = Math.round(e.health * a.hp);
    if (a.dmg) e.damage = B.damageToNotation(B.avgOf(e.damage) * a.dmg);
    if (a.armor && e.armor != null) e.armor = Math.max(0, e.armor + a.armor);
    // la invocación es la que se pasaba: se le baja la vida a ella, no al jefe
    if (a.summonHp) for (const s of [].concat(e.summons || [])) if (s) s.hp = a.summonHp;
  }

  // ---------- Zonas ----------
  const nivel = (txt, n) => txt && txt.replace(/nivel \d+/g, 'nivel ' + n);
  for (const r of S.regions || []) {
    const z = ZONAS[r.id];
    if (!z || r._amenaza) continue;
    r._amenaza = r.tier;
    r.tier = z.slice();
    const u = r.unlockConditions = Object.assign({}, r.unlockConditions);
    u.minLevel = z[0];
    if (u.warningText) u.warningText = nivel(u.warningText, z[0]);
    else if (r.type === 'lair' && !u.requiredDefeats) u.warningText = 'Lo que vive acá es de otro nivel. Antes del nivel ' + z[0] + ', ni te acerques.';
  }

  // ---------- Equipo ----------
  // vara de los legendarios: daño promedio y defensa según el nivel (medido en los seeds)
  const lerp = (pts, t) => { for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, va] = pts[i - 1], [b, vb] = pts[i]; return va + (vb - va) * (t - a) / (b - a); } return pts[pts.length - 1][1]; };
  const DMG = [[1, 3], [10, 14.5], [20, 30], [25, 38], [50, 71]];
  const DEF = [[1, 1], [10, 7], [20, 12], [25, 14], [50, 24]];
  const reDice = (notation, add) => {
    const m = String(notation).match(/^(\d+)d(\d+)([+-]\d+)?$/);
    if (!m) return notation;
    const f = +m[2], flat = +(m[3] || 0), target = B.avgOf(notation) + add;
    const n = Math.max(1, Math.round((target - flat) / ((f + 1) / 2)));
    const rest = Math.round(target - n * (f + 1) / 2);
    return n + 'd' + f + (rest ? (rest > 0 ? '+' : '') + rest : '');
  };
  for (const list of [S.weapons, S.armors]) for (const it of list || []) {
    const m = EQUIPO[it.id];
    if (!m || it._amenaza || it.tier !== m[0]) continue;
    const [from, to] = m;
    if (it.type === 'weapon' && it.damage) it.damage = reDice(it.damage, lerp(DMG, to) - lerp(DMG, from));
    if (it.type === 'armor' && it.defense != null) it.defense = Math.round(it.defense + lerp(DEF, to) - lerp(DEF, from));
    if (it.value && B.Economy) it.value = Math.round(it.value * B.Economy.gearPrice(to, it.rarity) / B.Economy.gearPrice(from, it.rarity));
    it.tier = to;
    it._amenaza = from;
  }

  // ============================================================
  // Misiones
  // ============================================================
  const find = (id) => (S.quests || []).find((q) => q.id === id);
  const round = (n) => Math.max(100, Math.round(n / 100) * 100);

  // ---------- La historia sigue el orden de los niveles ----------
  // Antes: Brasanegra (20) -> Devorador, Satanás, Colmena, Dios (todos 25) -> Nácar (30) ... Asgard (50).
  // v3.232.0: la Colmena (30) va entre Nácar y El Otro Lado; Satanás (45) después de Ginnungagap.
  // Ahora el Devorador y Dios quedan al final: con el Devorador cae el último que tapaba la puerta de arriba.
  const CHAIN = ['mq8_sombra', 'mq11a_nacar', 'mq10c_colmena', 'mq11b_reves', 'mq11c_titanes', 'mq11d_ginnungagap',
    'mq10b_satanas', 'mq11e_asgard', 'mq10a_devorador', 'mq10d_dios'];
  CHAIN.forEach((id, i) => {
    const q = find(id);
    if (!q) return;
    q.chapter = 24 + i;
    if (i > 0) q.requires = CHAIN[i - 1];
    if (CHAIN[i + 1]) q.next = CHAIN[i + 1]; else delete q.next;
  });
  const TXT = {
    mq8_sombra: { done: 'Las grietas de lava de Brasanegra se apagan una por una. La sombra que cubría el reino se disipa y tu nombre se va a cantar en todas las tabernas. Pero Seren no festeja: "Brasanegra no era el peor. Era el que tapaba la puerta. Del otro lado se oye algo que se come mundos enteros, y hoy te tragaría de un bocado. Primero hacete fuerte."' },
    mq11a_nacar: { offer: 'Mientras la puerta de Brasanegra sigue cerrada, del fondo del Mar del Sur sube una marea negra que no es de agua.' },
    mq10c_colmena: {
      offer: 'Antes de seguir a tu reflejo, Seren mira para arriba: desde las estrellas baja una voz que piensa por miles. El camino de las estrellas lleva a la Mente Colmena.',
      done: 'Las luces de la nave se apagan una por una. Ya no se escuchan las voces. Pero tu reflejo sigue atrasado: andá a ver a Brenna, la tabernera de Piedrahonda.',
    },
    mq10b_satanas: {
      offer: 'Al soltar la raíz, Nidhogg dejó ver lo que roía: debajo del árbol del mundo arde el Infierno. El camino de abajo baja por los nueve círculos hasta el trono de Satanás.',
      done: 'El trono de Satanás queda vacío y frío. Arriba, entre las ramas del árbol del mundo, el puente de colores te sigue esperando.',
    },
    mq10a_devorador: {
      offer: 'Con los dioses de Asgard callados, ya nada sostiene la puerta que tapaba Brasanegra. Del otro lado se asoma el Devorador de Mundos. Tiene su trono en el Fin del Mundo y solo aparece si en su altar dejás lo que les quitaste a los cuatro guardianes: el corazón del Fénix, la corona de escarcha, el núcleo primordial y el velo de las sombras.',
      done: 'El Devorador se cierra sobre sí mismo como una boca que se traga y desaparece. Seren está pálida: "Era lo último que tapaba el camino de arriba. Alguien te está esperando en la Cuna del Sol."',
    },
  };
  for (const [id, t] of Object.entries(TXT)) { const q = find(id); if (q) Object.assign(q, t); }
  const fix = (id, from, to) => { const q = find(id); if (q && q.text) q.text = q.text.replace(from, to); };
  fix('mq10c_colmena', 'El segundo camino sale', 'Un camino sale');
  fix('mq10b_satanas', 'El primer camino baja', 'El camino de abajo baja');
  fix('mq10a_devorador', 'detrás de Brasanegra venía', 'detrás de la puerta de Brasanegra espera');

  // Lo que se abría al vencer al Devorador ahora se abre con Brasanegra (cada mundo pide su nivel para entrar)
  for (const q of S.quests || []) if (q.requires === 'mq10a_devorador' && !CHAIN.includes(q.id)) q.requires = 'mq8_sombra';
  for (const r of S.regions || []) {
    const u = r.unlockConditions;
    if (u && Array.isArray(u.requiredQuests)) u.requiredQuests = u.requiredQuests.map((x) => (x === 'mq10a_devorador' ? 'mq8_sombra' : x));
  }

  // ---------- Pruebas de escuela del 25 ----------
  // Pedían pecados, ángeles o bichos del espacio, que ahora son del 35 al 49. Pasan a criaturas del 22 al 25.
  const ESCUELA = {
    humano: ['caballero_verde', 1, 'al Caballero Verde', 'la Capilla Verde, en Camelot', 'Te queda un rival: el más orgulloso de todos. El Caballero Verde aguanta cualquier golpe y se vuelve a parar. Derrotalo y no te voy a poder enseñar nada más.'],
    elfo: ['afanc', 2, 'a 2 afancs', 'el Lago de la Dama, en Camelot', 'En el Lago de la Dama nadan afancs, bestias que ni la luna alcanza a ver. Bajá a dos... a flechazos, y la luna va a quedarse con vos para siempre.'],
    mediano: ['bestia_buscada', 1, 'a la Bestia Buscada', 'las Colinas de Gales o el Bosque de Brocelianda, en Camelot', 'Hay una bestia que los caballeros de Camelot buscan hace cien años y nunca encuentran. Si la encontrás vos, que medís la mitad, la suerte va a ser tuya para siempre.'],
    draconido: ['dragon_vortigern', 1, 'al Dragón Rojo de Vortigern', 'el Pozo de Vortigern, en Camelot', 'Debajo de la torre de Vortigern duerme un dragón rojo, de los más viejos de nuestra sangre. Despertalo y vencelo: solo así vas a ser uno de los grandes.'],
    vampiro: ['ninfa_lago', 2, 'a 2 doncellas del lago', 'el Lago de la Dama, en Camelot', 'Solo una criatura en el mundo encanta mejor que nosotras: las doncellas del Lago de la Dama. Derrotá a dos y la noche va a ser tuya.'],
    elfo_oscuro: ['hada_oscura', 3, 'a 3 hadas del bosque oscuro', 'el Bosque de Brocelianda o las Brumas de Ávalon, en Camelot', 'Las hadas del bosque oscuro envidian nuestras sombras. Mostrales a tres de quién son.'],
    gnomo: ['polilla_sol', 2, 'a 2 polillas del Sol', 'el Cráter Luminoso, en Isla Calavera', 'En el Cráter Luminoso vuelan polillas que brillan como un sol chiquito. Quiero saber cómo funcionan por dentro: bajá a dos.'],
    alienigena: ['pteranodonte_fuego', 3, 'a 3 pteranodontes de fuego', 'el Cráter Luminoso o la Costa de los Titanes, en Isla Calavera', 'En Isla Calavera vuelan lagartos de fuego más viejos que tu planeta. Derrotá a tres y vas a ser el mejor de los tuyos.'],
    infernal: ['cria_dragon_rojo', 3, 'a 3 crías de dragón rojo', 'las Colinas de Gales o el Pozo de Vortigern, en Camelot', 'El fuego de las crías del dragón de Vortigern quema casi como el nuestro. Apagá a tres y el fuego te va a obedecer.'],
    angel: ['tsunagor', 1, 'a Tsunagor, el Rey del Abismo', 'la Bahía del Abismo, en Isla Calavera', 'Del abismo de Isla Calavera sube un rey que nunca vio la luz. Llevale la tuya: vencé a Tsunagor.'],
    hada: ['cisne_negro', 3, 'a 3 cisnes negros', 'el Lago de la Dama, en Camelot', 'Los cisnes negros del Lago de la Dama les roban los sueños a los que duermen cerca. Derrotá a tres.'],
    driade: ['cocodrilo_titan', 2, 'a 2 cocodrilos titanes', 'la Ciénaga de los Huesos, en Isla Calavera', 'En la Ciénaga de los Huesos hay cocodrilos tan grandes que se comen los árboles. Derrotá a dos y el bosque va a ser tuyo.'],
    enano: ['cangrejo_titan', 2, 'a 2 cangrejos titanes', 'la Costa de los Titanes, en Isla Calavera', 'En la Costa de los Titanes hay cangrejos con un caparazón más duro que el mejor acero enano. Rompé dos.'],
    orco: ['gorrak', 1, 'a Gorrak, el Simio Colosal', 'la Cumbre del Simio, en Isla Calavera', 'En Isla Calavera hay un simio más grande que una montaña. ¡Por fin una pelea de verdad! Vencé a Gorrak y la horda te va a seguir a donde vayas.'],
    robot: ['tortuga_isla', 2, 'a 2 tortugas isla', 'la Costa de los Titanes, en Isla Calavera', 'En la Costa de los Titanes hay tortugas del tamaño de una isla. Calculé que podés con dos. Comprobalo.'],
    goliat: ['gigante_monte', 2, 'a 2 gigantes del monte', 'las Colinas de Gales, en Camelot', 'En las Colinas de Gales viven gigantes más grandes que nosotros. Para hacer temblar el mundo tenés que bajar a dos.'],
    minotauro: ['campeon_torneo', 2, 'a 2 campeones del torneo', 'los Campos del Torneo, en Camelot', 'En los Campos del Torneo de Camelot pelean los mejores caballeros. Embestí a dos campeones y nadie te va a poder parar.'],
    licantropo: ['jabali_rey', 2, 'a 2 jabalíes reyes', 'el Bosque de Brocelianda, en Camelot', 'En el Bosque de Brocelianda hay jabalíes reyes que ninguna manada se anima a cazar. Cazá a dos y vas a ser el alfa.'],
  };
  for (const [race, [enemy, count, who, place, offer]] of Object.entries(ESCUELA)) {
    const q = find('escuela_' + race + '_25');
    const o = q && (q.objectives || [])[0];
    if (!o || o.type !== 'kill' || !moved[[].concat(o.enemy)[0]]) continue; // ya lo cambió alguien
    const npc = String(q.text || '').split(' quiere que ')[0];
    Object.assign(o, { enemy, count, text: 'Derrotá ' + who });
    q.offer = offer;
    q.text = `${npc} quiere que derrotes ${who} (${place}).`;
  }

  // ---------- Nivel y premio de cada misión ----------
  // Si una misión pide matar o visitar algo que subió de nivel, sube su nivel mínimo,
  // su premio (con la misma vara que el resto: XP del nivel y precio del equipo) y el "Es para nivel N".
  const XPN = (l) => B.Progression.xpToNext(l);
  const GP = (l) => B.Economy.gearPrice(l, 'epic');
  const tierOf = {}; for (const e of S.enemies || []) tierOf[e.id] = e.tier;
  const zoneOf = {}; for (const r of S.regions || []) zoneOf[r.id] = r.tier;
  const raise = (q, lvl) => {
    const from = q.minLevel || 1;
    if (lvl <= from) return false;
    if (q.reward) {
      // nunca más que la vara de un jefe: una pieza de equipo y 20% de la XP del nivel
      if (q.reward.xp) q.reward.xp = round(Math.min(q.reward.xp * XPN(lvl) / XPN(from), XPN(lvl) * 0.2));
      if (q.reward.coins) q.reward.coins = round(Math.min(q.reward.coins * GP(lvl) / GP(from), GP(lvl)));
    }
    q.minLevel = lvl;
    q.text = nivel(q.text, lvl);
    q.offer = nivel(q.offer, lvl);
    q._amenaza = from;
    return true;
  };
  // los pocos que bajaron (1 o 2 niveles, para repartir): la misión baja lo mismo
  const lower = (q, by) => {
    const from = q.minLevel || 1, lvl = Math.max(1, from - by);
    if (q.reward) {
      if (q.reward.xp) q.reward.xp = round(q.reward.xp * XPN(lvl) / XPN(from));
      if (q.reward.coins) q.reward.coins = round(q.reward.coins * GP(lvl) / GP(from));
    }
    q.minLevel = lvl;
    q.text = nivel(q.text, lvl);
    q.offer = nivel(q.offer, lvl);
    q._amenaza = from;
  };
  for (const q of S.quests || []) {
    let lvl = 0, down = 0;
    for (const o of q.objectives || []) {
      for (const id of [].concat(o.enemy || [])) {
        if (!moved[id]) continue;
        if (moved[id][1] < moved[id][0]) down = Math.max(down, moved[id][0] - moved[id][1]);
        else lvl = Math.max(lvl, tierOf[id]);
      }
      if (o.region && ZONAS[o.region] && !(moved[ZONAS[o.region]] )) lvl = Math.max(lvl, zoneOf[o.region][0]);
    }
    if (lvl) raise(q, lvl);
    else if (down && !q.school) lower(q, down);
  }
  // las que vienen después de una que subió, no pueden pedir menos nivel (ej.: las estrellas del Vacío)
  for (let pass = 0; pass < 4; pass++) {
    for (const q of S.quests || []) {
      const prev = q.requires && find(q.requires);
      if (prev && prev._amenaza && !q.school) raise(q, prev.minLevel || 1);
    }
  }
  S.amenaza = { criaturas: CRIATURAS, zonas: ZONAS, equipo: EQUIPO, ajuste: AJUSTE };
})(window.Aventurs);
