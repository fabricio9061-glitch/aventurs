/* ============================================================
   Aventurs — Jefes repartidos parejo (v3.233.0)

   Pedido de Anibal: con el tope 40 los jefes quedaban amontonados arriba
   (23 entre el 36 y el 40). Ahora hay unos 14 por cada tramo de 5 niveles
   del 21 al 40. Se mueve cada mundo entero (zonas, criaturas, equipo,
   materiales y misiones), así su historia sigue en orden.

   Los puntos de cada mundo son [nivel de ahora, nivel nuevo] con el tope 40
   (lo que se ve). Entre dos puntos se reparte parejo; fuera de los puntos no
   se toca nada (el Ojo del Universo sigue en el 40). Las cuentas se hacen en
   la escala vieja (1-50), igual que el resto de los seeds: seed-tope40.js
   después lo pasa a lo que se ve.

   Corre después de seed-amenaza.js y antes de seed-forja.js (el botín único
   se acomoda solo al nivel nuevo de cada jefe) y de seed-trofeos.js.
   ============================================================ */
(function (A) {
  'use strict';
  const S = A.Seed = A.Seed || {};
  const B = A.Balance;
  if (!B || S.reparto) return;

  // escala vieja <-> la que se ve (continua: 20 + 2/3 por nivel arriba del 20)
  const ver = (t) => (t <= 20 ? t : 20 + (t - 20) * 2 / 3);
  const vieja = (L) => (L <= 20 ? L : Math.round(20 + (L - 20) * 1.5));

  const MUNDOS = {
    camelot: [[20, 20], [27, 25]],
    nacar: [[24, 22], [27, 25]],
    espacio: [[24, 22], [27, 25]],
    'otro-lado': [[27, 26], [30, 29]],
    infierno: [[27, 26], [33, 30], [37, 36]],
    titanes: [[31, 30], [33, 32]],
    nordico: [[34, 32], [37, 34], [38, 35], [39, 37], [40, 40]],
    vacio: [[37, 33], [38, 34], [39, 35], [40, 40]],
  };
  // jefes sueltos con su guarida: [ahora, nuevo]
  const SOLOS = {
    // v3.235.0 (pedido de Anibal): el Balrog y la Kitsune bajan al 10-20, al lado del Volcán y del Bosque de los Susurros
    balrog: ['grieta_balrog', 31, 14], kyubi: ['santuario_nueve_colas', 27, 12], demonio_mayor: ['circulo_infernal', 32, 30], tarrasca: ['cubil_tarrasca', 33, 31],
    leviatan: ['fosa_leviatan', 36, 32], aurelion_sol: ['cima_dragon', 37, 33],
  };

  // lo que es de cada mundo (sacado de su seed; el Espacio y el Infierno tienen zonas del juego base)
  const DE = {
    "camelot": {
      zonas: ['camino_camelot', 'camelot', 'campos_torneo', 'bosque_brocelianda', 'capilla_verde', 'lago_dama', 'colinas_gales', 'pozo_vortigern', 'tierra_baldia', 'abadia_glaston', 'castillo_grial', 'brumas_avalon', 'torre_morgana', 'llanura_camlann', 'campo_camlann'],
      equipo: ['espada_camelot', 'hacha_sajona', 'maza_mesa', 'lanza_justa', 'arco_largo_gales', 'daga_escudero', 'vara_merlin', 'espada_grial', 'hacha_guardian', 'martillo_abadia', 'lanza_longinos', 'arco_avalon', 'daga_peregrino', 'baculo_espino', 'hacha_verde', 'colmillo_vortigern', 'baculo_morgana', 'clarent', 'caliburno', 'placa_camelot', 'cota_escudero', 'tunica_merlin', 'placa_grial', 'cota_peregrino', 'habito_abadia', 'faja_verde', 'escamas_vortigern', 'manto_morgana', 'armadura_mordred'],
      cosas: ['mat_espuela_rota', 'mat_collar_clavos', 'mat_placa_negra', 'mat_escudo_tilo', 'mat_herradura_guerra', 'mat_lanza_justa', 'mat_farol_korrigan', 'mat_ala_polilla_hada', 'mat_cerda_plata', 'mat_pluma_cisne_negro', 'mat_gota_doncella', 'mat_escama_afanc', 'mat_escama_cria_roja', 'mat_piel_bestia_buscada', 'mat_diente_gigante_monte', 'mat_pluma_cuervo_baldio', 'mat_yelmo_oxidado', 'mat_escudo_altar', 'mat_grimorio_avalon', 'mat_bigote_palug', 'mat_escudo_rojo', 'mat_insignia_traidor', 'mat_acero_camelot', 'mat_luz_grial', 'mat_acebo_verde', 'mat_corazon_dragon_rojo', 'mat_cuervo_morgana', 'mat_corona_robada', 'pastel_camelot', 'pan_abadia'],
    },
    "nacar": {
      zonas: ['campana_nacar', 'ciudad_nacar', 'bosque_kelp', 'jardines_coral', 'ruinas_hundidas', 'fosa_tinta', 'chimeneas_hirvientes', 'torre_hundida', 'palacio_ahogado', 'ojo_marea'],
      equipo: ['espada_nacar', 'hacha_nacar', 'martillo_nacar', 'lanza_nacar', 'arco_nacar', 'daga_nacar', 'baston_nacar', 'espada_abisal', 'hacha_abisal', 'martillo_abisal', 'lanza_abisal', 'arco_abisal', 'daga_abisal', 'baston_abisal', 'martillo_bastiron', 'tridente_sirelda', 'espada_marea', 'placa_nacar', 'malla_nacar', 'manto_nacar', 'placa_abisal', 'malla_abisal', 'manto_abisal', 'coraza_bastiron', 'manto_sirelda', 'escamas_marea'],
      cosas: ['mat_piel_anguila', 'mat_placa_caballito', 'mat_espina_globo', 'mat_coral_rojo', 'mat_pinza_ermitano', 'mat_nacar_tallado', 'mat_luz_linterna', 'mat_tinta_negra', 'mat_escama_tinta', 'mat_penacho_rojo', 'mat_caparazon_brasa', 'mat_nacar', 'mat_perla_negra', 'mat_pinza_bastiron', 'mat_corona_sirelda', 'mat_corazon_marea', 'pan_alga'],
    },
    "espacio": {
      zonas: ['estacion_abandonada', 'hangar_ruinas', 'conductos_ventilacion', 'laboratorio_contaminado', 'camara_huevos', 'puerto_orbital', 'campo_drones', 'torre_enlace', 'criaderos', 'planeta_caceria', 'selva_cristal', 'barranco_huesos', 'cementerio_trofeos', 'altar_sangre', 'observatorio_abandonado', 'estacion_cuarentena', 'senal_perdida', 'eclipse_perpetuo', 'fragmento_realidad', 'orbita_marte', 'colonia_ares', 'canales_marte', 'minas_fobos', 'ciudad_marciana', 'nido_parasitario', 'templo_cazador', 'ojo_del_universo', 'trono_marte', 'camino_estrellas', 'luna_rota', 'nave_nodriza', 'nucleo_colmena'],
      equipo: ['aguijon_reina', 'lanza_cazador', 'armadura_marciana', 'manto_estrellas'],
      cosas: ['mat_corona_enjambre', 'mat_mascara_primordial', 'mat_cetro_marte', 'mat_pupila_universo', 'mat_quitina_parasito', 'mat_casco_roto', 'mat_sangre_acida', 'mat_cristal_felino', 'mat_cuerno_alfa', 'mat_eco_vacio', 'mat_astilla_realidad', 'mat_pila_rayos', 'mat_escama_gusano_rojo', 'mat_cristal_fobos', 'mat_insignia_imperial'],
    },
    "otro-lado": {
      zonas: ['portal_espejo', 'villa_azogue', 'bosque_reves', 'ciudad_reves', 'laberinto_espejos', 'mar_vidrio', 'jardines_reina', 'galeria_caras', 'grieta_vidrio', 'trono_reves'],
      equipo: ['espada_vidrio', 'hacha_azogue', 'martillo_reves', 'lanza_espejo', 'arco_cristal', 'daga_reflejo', 'baston_azogue', 'baston_narvex', 'lanza_vitrea', 'espada_reves', 'placa_espejo', 'malla_vidrio', 'manto_azogue', 'levita_narvex', 'escamas_vitrea', 'vestido_espejos'],
      cosas: ['mat_ala_azogue', 'mat_colmillo_cristal_lobo', 'mat_pluma_espejo', 'mat_raiz_reves', 'mat_espejito_ovalado', 'mat_ojo_gato_espejo', 'mat_jiron_sombra', 'mat_marco_plata', 'mat_porcelana_rajada', 'mat_humo_doble', 'mat_placa_espejo', 'mat_velo_vidrio', 'mat_diente_vidrio', 'mat_pinza_ermitano_espejo', 'mat_pluma_azogue', 'mat_gota_coloso', 'mat_esquirla_capitan', 'mat_azogue', 'mat_lagrima_espejo', 'mat_mascara_narvex', 'mat_escama_vitrea', 'mat_corona_reves', 'torta_reves'],
    },
    "infierno": {
      zonas: ['circ_lujuria', 'circ_gula', 'circ_avaricia', 'circ_ira', 'circ_pereza', 'circ_envidia', 'circ_soberbia', 'rio_estigia', 'circulo_pecados', 'ciudad_dite', 'trono_satanas'],
      equipo: ['cuchilla_gula', 'hacha_ira', 'daga_envidia', 'espada_soberbia', 'velo_lujuria', 'coraza_avaricia', 'manto_pereza'],
      cosas: ['mat_beso_lujuria', 'mat_diente_gula', 'mat_brasa_ira', 'mat_bostezo_pereza', 'mat_cadena_condenado', 'mat_vibora_furia', 'mat_hierro_dite'],
    },
    "titanes": {
      zonas: ['puerta_jardin', 'aldea_dedal', 'pastizal_alto', 'huerta_titanes', 'estanque_rocio', 'lecho_titanes', 'hormiguero_rojo', 'nenufar_sapo', 'almohada_titan'],
      equipo: ['espada_aguja', 'hacha_pinza_roja', 'martillo_dedal', 'lanza_aguijon', 'arco_saltamontes', 'daga_espina', 'baston_brote', 'hacha_krisza', 'lanza_morgru', 'martillo_bramor', 'placa_escarabajo', 'cuero_rana', 'manto_libelula', 'coraza_krisza', 'piel_morgru', 'manto_bramor'],
      cosas: ['mat_pinza_hormiga', 'mat_pata_saltamontes', 'mat_elitro_escarabajo', 'mat_seda_oruga', 'mat_aguijon_abeja', 'mat_concha_caracol', 'mat_ala_libelula', 'mat_piel_rana', 'mat_pico_chinche', 'mat_bruma_sueno', 'mat_musgo_titan', 'mat_polen_titan', 'mat_gota_ambar', 'mat_corona_krisza', 'mat_lengua_morgru', 'mat_semilla_bramor', 'pan_polen'],
    },
    "nordico": {
      zonas: ['ginnungagap', 'hrafnvik', 'niflheim', 'muspelheim', 'raices_yggdrasil', 'glaciar_jotnar', 'forja_muspel', 'pozo_hvergelmir', 'bifrost', 'valhalla', 'asgard', 'jarnvidr', 'mar_midgard', 'isla_lyngvi', 'abrazo_serpiente', 'campo_vigrid', 'puertas_valhalla', 'pozo_wyrd', 'vanaheim', 'yggdrasil', 'alfheim', 'nidavellir', 'copa_eterna', 'santuario_vanir', 'palacio_luz', 'gran_forja_enana', 'camara_destino', 'torre_vigilante', 'salon_caidos', 'trono_dioses'],
      equipo: ['hacha_barbuda', 'martillo_trueno', 'lanza_fresno', 'arco_tejo', 'seax_draugr', 'baculo_runas', 'espada_valhalla', 'hacha_einherjar', 'martillo_dorado', 'lanza_valquiria', 'arco_ullr', 'daga_gato', 'baculo_yggdrasil', 'hacha_hrimgar', 'martillo_sinmara', 'lanza_nidhogg', 'garras_fenrir', 'tridente_jormungandr', 'espada_surtr', 'daga_ratatoskr', 'espada_heimdall', 'espada_freyr', 'baculo_alfheim', 'martillo_sindri', 'lanza_odin', 'cota_escarcha', 'cuero_ocaso', 'manto_volva', 'coraza_valhalla', 'cuero_carroza', 'manto_runas', 'coraza_hrimgar', 'peto_sinmara', 'escamas_nidhogg', 'piel_fenrir', 'escamas_jormungandr', 'manto_surtr', 'coraza_reina_valquirias', 'manto_nornas'],
      cosas: ['mat_vapor_primordial', 'mat_piel_ocaso', 'mat_hueso_ymir', 'mat_anillo_draugr', 'mat_velo_hel', 'mat_barba_jotun', 'mat_escama_brasa', 'mat_ascua_muspel', 'mat_corazon_lava', 'mat_cola_ardilla', 'mat_hierro_negro', 'mat_diente_gusano', 'mat_pluma_runica', 'mat_escudo_einherjar', 'mat_bigote_gato', 'mat_pluma_valquiria', 'mat_pelo_hierro', 'mat_hoja_hierro', 'mat_piedra_troll', 'mat_escama_serpiente', 'mat_concha_marea', 'mat_escarcha_eterna', 'mat_runa_antigua', 'mat_hilo_dorado', 'mat_manzana_idun', 'mat_corona_hrimgar', 'mat_martillo_sinmara', 'mat_colmillo_nidhogg', 'mat_cinta_gleipnir', 'mat_veneno_serpiente', 'mat_llama_surtr', 'mat_diente_ratatoskr', 'mat_cuerno_gjallar', 'mat_espiga_freyr', 'mat_luz_alfheim', 'mat_ala_reina', 'mat_chispa_sindri', 'mat_hilo_destino', 'mat_ojo_odin', 'asado_saehrimnir'],
    },
    "vacio": {
      zonas: ['umbral_vacio', 'faro_vacio', 'islas_deriva', 'jardin_ecos', 'mar_nada', 'corazon_vacio', 'nido_tejedora', 'fondo_nada', 'cuna_silencio'],
      equipo: ['espada_umbral', 'hacha_hueca', 'martillo_coloso', 'lanza_raya', 'arco_faro', 'daga_olvido', 'baston_faro', 'arco_nhalia', 'arpon_ommoth', 'hoja_silencio', 'placa_hueca', 'cuero_raya', 'manto_faro', 'manto_nhalia', 'piel_ommoth', 'manto_silencio'],
      cosas: ['mat_baba_vacio', 'mat_garra_umbral', 'mat_campana_vacio', 'mat_piedra_hueca', 'mat_petalo_olvido', 'mat_yelmo_vaciado', 'mat_ala_raya', 'mat_ojo_errante', 'mat_nucleo_coloso', 'mat_estrella_apagada', 'mat_hilo_nhalia', 'mat_diente_ommoth', 'mat_corazon_silencio', 'pan_faro'],
    },
  };

  // función de cada mundo: nivel viejo -> nivel viejo nuevo (o el mismo si queda fuera de sus puntos)
  const fnOf = (pts) => (t) => {
    if (typeof t !== 'number' || t <= 20) return t;
    const v = Math.round(ver(t)); // el nivel que se ve (igual que seed-tope40.js)
    if (v < pts[0][0] - 0.01 || v > pts[pts.length - 1][0] + 0.01) return t;
    if (pts.length === 1) return vieja(v + pts[0][1] - pts[0][0]);
    for (let i = 1; i < pts.length; i++) {
      const [a, na] = pts[i - 1], [b, nb] = pts[i];
      if (v <= b + 0.01) return vieja(b === a ? nb : na + (nb - na) * (Math.min(v, b) - a) / (b - a));
    }
    return t;
  };

  const E = B.Enemy;
  const byId = (list) => { const m = new Map(); for (const x of list || []) m.set(x.id, x); return m; };
  const regs = byId(S.regions), ens = S.enemies || [];
  const gear = byId([].concat(S.weapons || [], S.armors || [])), cosas = byId(S.items || []);
  const zonaMundo = {};   // región -> fn
  const moved = {};       // criatura -> [de, a] (escala vieja)
  const movedGear = {};

  function moveEnemy(e, f) {
    if (!e || e._reparto) return;
    const from = e.tier, to = f(from);
    if (to === from) return;
    if (e.health) e.health = Math.max(1, Math.round(e.health * E.hp(to) / E.hp(from)));
    const avg = B.avgOf(e.damage);
    if (avg > 0) e.damage = B.damageToNotation(avg * E.dmg(to) / E.dmg(from));
    if (e.armor != null) e.armor = Math.max(0, e.armor + E.armor(to) - E.armor(from));
    if (e.attack != null) e.attack = Math.max(0, e.attack + E.attack(to) - E.attack(from));
    if (e.difficulty != null) e.difficulty += E.defense(to) - E.defense(from);
    e.tier = to;
    e._reparto = from;
    moved[e.id] = [from, to];
  }
  const nivel = (txt, n) => txt && txt.replace(/nivel \d+/g, 'nivel ' + n);
  function moveRegion(r, f) {
    if (!r || r._reparto || !Array.isArray(r.tier)) return;
    const t = r.tier.map(f);
    if (t[0] === r.tier[0] && t[1] === r.tier[1]) return;
    r._reparto = r.tier;
    r.tier = t;
    const u = r.unlockConditions;
    if (u && typeof u.minLevel === 'number' && u.minLevel > 1) {
      r.unlockConditions = Object.assign({}, u, { minLevel: f(u.minLevel) });
      if (u.warningText) r.unlockConditions.warningText = nivel(u.warningText, r.unlockConditions.minLevel);
    }
  }
  // equipo: daño y defensa con la vara de seed-amenaza.js
  const lerp = (pts, t) => { for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, va] = pts[i - 1], [b, vb] = pts[i]; return va + (vb - va) * (t - a) / (b - a); } return pts[pts.length - 1][1]; };
  const DMG = [[1, 3], [10, 14.5], [20, 30], [25, 38], [50, 71]];
  const DEF = [[1, 1], [10, 7], [20, 12], [25, 14], [50, 24]];
  const reDice = (notation, add) => {
    const m = String(notation).match(/^(\d+)d(\d+)([+-]\d+)?$/);
    if (!m) return notation;
    const fc = +m[2], flat = +(m[3] || 0), target = B.avgOf(notation) + add;
    const n = Math.max(1, Math.round((target - flat) / ((fc + 1) / 2)));
    const rest = Math.round(target - n * (fc + 1) / 2);
    return n + 'd' + fc + (rest ? (rest > 0 ? '+' : '') + rest : '');
  };
  function moveGear(it, f) {
    if (!it || it._reparto || typeof it.tier !== 'number') return;
    const from = it.tier, to = f(from);
    if (to === from) return;
    if (it.type === 'weapon' && it.damage) it.damage = reDice(it.damage, lerp(DMG, to) - lerp(DMG, from));
    if (it.type === 'armor' && it.defense != null) it.defense = Math.max(0, Math.round(it.defense + lerp(DEF, to) - lerp(DEF, from)));
    if (it.value && B.Economy) it.value = Math.max(1, Math.round(it.value * B.Economy.gearPrice(to, it.rarity) / B.Economy.gearPrice(from, it.rarity)));
    it.tier = to;
    it._reparto = from;
    movedGear[it.id] = [from, to];
  }
  function moveThing(it, f) {
    if (!it || it._reparto || typeof it.tier !== 'number') return;
    const to = f(it.tier);
    if (to === it.tier) return;
    it._reparto = it.tier;
    it.tier = to;
  }
  // lo único que suelta un jefe (arma o armadura de su nivel) baja con él
  function moveBossLoot(e, f) {
    if (!e || e.category !== 'boss' || !moved[e.id]) return;
    for (const d of e.drops || []) {
      if (d.kind !== 'unique') continue;
      const it = gear.get(d.itemId);
      if (it && it.tier >= moved[e.id][0] - 3) moveGear(it, f);
    }
  }

  // ---------- Mundos ----------
  for (const [w, pts] of Object.entries(MUNDOS)) {
    const f = fnOf(pts), de = DE[w];
    if (!de) continue;
    for (const id of de.zonas) { zonaMundo[id] = f; moveRegion(regs.get(id), f); }
    for (const e of ens) if ((e.regions || []).some((r) => zonaMundo[r] === f)) { moveEnemy(e, f); moveBossLoot(e, f); }
    for (const id of de.equipo) moveGear(gear.get(id), f);
    for (const id of de.cosas) moveThing(cosas.get(id), f);
  }
  for (const [id, [lair, a, b]] of Object.entries(SOLOS)) {
    const f = fnOf([[a, b]]);
    zonaMundo[lair] = f;
    moveRegion(regs.get(lair), f);
    const e = ens.find((x) => x.id === id);
    moveEnemy(e, f);
    moveBossLoot(e, f);
  }
  // recetas que hacen algo que se movió
  for (const r of S.recipes || []) {
    const m = movedGear[r.result];
    if (m && typeof r.tier === 'number' && !r._reparto) { r._reparto = r.tier; r.tier = m[1]; }
  }

  // ---------- Misiones ----------
  const XPN = (l) => B.Progression.xpToNext(l);
  const GP = (l) => B.Economy.gearPrice(l, 'epic');
  const round = (n) => Math.max(100, Math.round(n / 100) * 100);
  const setLevel = (q, lvl) => {
    const from = q.minLevel || 1;
    if (lvl === from) return;
    if (q.reward) {
      if (q.reward.xp) q.reward.xp = round(Math.min(q.reward.xp * XPN(lvl) / XPN(from), XPN(lvl) * 0.2));
      if (q.reward.coins) q.reward.coins = round(Math.min(q.reward.coins * GP(lvl) / GP(from), GP(lvl)));
    }
    q.minLevel = lvl;
    q.text = nivel(q.text, lvl);
    q.offer = nivel(q.offer, lvl);
    q._reparto = from;
  };
  for (const q of S.quests || []) {
    if (q.school || !(q.minLevel > 20)) continue;
    let f = null;
    for (const o of q.objectives || []) {
      for (const id of [].concat(o.enemy || [])) if (moved[id] && !f) { const e = ens.find((x) => x.id === id); f = e && (e.regions || []).map((r) => zonaMundo[r]).find(Boolean); }
      if (!f && o.region && zonaMundo[o.region]) f = zonaMundo[o.region];
    }
    if (f) setLevel(q, f(q.minLevel));
  }
  // una misión nunca pide menos nivel que la que viene antes
  const qs = byId(S.quests);
  for (let pass = 0; pass < 6; pass++) for (const q of S.quests || []) {
    const prev = q.requires && qs.get(q.requires);
    if (prev && !q.school && (q.minLevel || 1) < (prev.minLevel || 1)) setLevel(q, prev.minLevel);
  }

  // ---------- Fuerza ----------
  // Medido con tools/jefes.js (18 razas, héroe con 2 niveles más). Con el tope 40 cada nivel vale más,
  // y muchos quedaban arriba del 75%: pegan un poco más (a ninguno se le baja la vida).
  const FUERZA = {balrog: 0.7, emperador_marciano: 1.07, pecado_gula: 1.11, tarrasca: 1.16, heimdall: 1.16, ommoth: 1.06, freyr: 1.32, gorrak: 1.08, bastiron: 1.28, reina_reves: 1.47, leviatan: 1.14, morgru: 1.08, rey_alfheim: 1.32, reina_valquirias: 1.12, caballero_verde: 1.22, tsunagor: 1.14, reina_ahogada: 1.13, kyubi: 1.12, bramor: 1.31, hrimgar: 1.12, sindri: 1.31, titan: 1.39, pecado_lujuria: 1.06, narvex: 1.12, pecado_pereza: 1.37, sinmara: 1.06, ratatoskr: 1.21, tres_nornas: 1.32};
  for (const e of ens) {
    const k = FUERZA[e.id];
    if (k && e.damage && !e._fuerza) { e.damage = B.damageToNotation(B.avgOf(e.damage) * k); e._fuerza = k; }
  }

  S.reparto = { mundos: MUNDOS, solos: SOLOS, criaturas: moved, equipo: movedGear, fuerza: FUERZA };
})(window.Aventurs);
