/* Aventurs · el dibujo de cada poder (hechizo o técnica), el mismo en todos lados.
 * v3.180.0: Pedido de Anibal: "los dibujos son diferentes". Antes el libro de magia usaba
 * las láminas de css/glifos.png y la pelea otros íconos; ahora todos salen de acá. */
(function (A) {
  'use strict';
  // Número de lámina en css/glifos.png (grilla de 6 por 6) para cada poder.
  const TILE = {
    dardo_arcano:0, sello_duelo:26, resonancia_arcana:22, estocada_sellada:30, maestria_duelo:5,
    sello_multiple:29, avatar_arcano:21, flecha_lunar:30, velo_luna:24, lluvia_lunar:22, flecha_plata:2,
    bendicion_lunar:13, rayo_luna:29, luna_eterna:1, dardo_venenoso:2, paso_afortunado:14, destino_favorable:24,
    moneda_aire:33, racha_suerte:22, veneno_cienaga:5, gran_fortuna:25, aliento_de_brasas:12,
    escamas_ardientes:5, furia_dragon:23, garra_ignea:13, corazon_dragon:4, aliento_abrasador:18,
    forma_dragon:3, toque_vampirico:4, pacto_carmesi:25, niebla_sangre:19, lanza_sangre:0, sed_insaciable:27,
    marea_carmesi:34, senor_noche:16, guardia_piedra:5, muralla_piedra:32, fortaleza_ancestral:24,
    martillo_montana:8, juramento_piedra:26, golpe_sismico:23, rey_montana:33, rugido_guerra:6,
    clamor_salvaje:27, horda_imparable:26, golpe_brutal:8, sed_batalla:4, masacre:12, caudillo_guerra:5,
    pulso_interferencia:10, campo_electromagnetico:24, protocolo_asalto:21, descarga_nucleo:7,
    blindaje_reactivo:5, protocolo_exterminio:33, modo_guerra:23, barrido_colosal:26, onda_impacto:22,
    ruptura_terreno:32, pisoton_titanico:8, fuerza_montana:5, lanzamiento_roca:23, terremoto:12,
    cornada_brutal:9, rompelineas:26, tormenta_cuernos:22, embestida_furiosa:27, furia_laberinto:8,
    estampida:32, rey_laberinto:33, descarga:10, circuito_arcano:18, tormenta_conductora:22, bobina_tesla:7,
    red_electrica:24, rayo_concentrado:0, gran_tormenta:23, rayo_de_plasma:18, campo_gravitatorio:19,
    senal_orbital:20, lanza_plasma:11, colapso_gravitatorio:22, dominio_mental:21, bombardeo_orbital:23,
    ascua_infernal:12, sello_cenizas:16, lluvia_azufre:23, llamarada_abismo:4, infierno_desatado:19,
    lanza_azufre:0, apocalipsis:33, luz_sagrada:33, manos_luz:28, voto_protector:26, santuario_luminoso:24,
    rayo_justicia:5, gracia_divina:29, coro_celestial:13, intervencion_divina:22, chispas_de_hada:29,
    bruma_encantada:22, sueno_compartido:1, polvo_estrellas:0, danza_hadas:14, rayo_feerico:24, reino_suenos:19,
    aullido_manada:15, rastro_presa:2, caceria_lunar:1, desgarro:26, llamado_manada:27, frenesi_lunar:4,
    alfa_manada:16, manto_oscuridad:34, maldicion_penumbra:31, eclipse_arcano:16, daga_sombra:26,
    noche_cerrada:19, toque_penumbra:0, eclipse_total:22, enredadera:17, balsamo_savia:28, raices_protectoras:5,
    bosque_despierto:24, espinas_bosque:2, savia_vital:4, furia_bosque:35, corazon_bosque:29,
    // v3.188.0: los poderes de los niveles 29, 33 y 37
    sello_maestro:18, duelo_eterno:27, sello_absoluto:24, flecha_estelar:18, velo_plateado:20, luna_llena:33, dado_cargado:10, trebol_dorado:17, jugada_maestra:28, llama_ancestral:0, escamas_eternas:32, dragon_primordial:33, tormenta_sangre:22, sed_eterna:28, rey_sangre:1, filo_umbrio:27, manto_noche:1, noche_eterna:24, rayo_ionico:20, torreta_doble:26, tormenta_perfecta:19, rayo_psionico:0, gravedad_cero:16, nave_madre:10, lanza_infierno:18, pacto_abismo:31, juicio_llamas:3, escudo_celestial:7, luz_redentora:18, ascension:14, encoger_mayor:20, danza_estelar:33, sueno_eterno:16, raiz_ancestral:32, bosque_eterno:33, arbol_madre:14, yunque_viviente:7, ancestros_piedra:25, corazon_montana:28, carniceria:31, grito_sangriento:16, senor_guerra:23, reparacion_total:28, bateria_completa:18, aniquilacion:26, lanzar_monte:20, fuerza_titan:9, cataclismo:19, estampida_real:23, laberinto_eterno:19, senor_cuernos:12, garras_luna:8, manada_eterna:28, rey_lobo:23,
    // v3.222.0: los poderes de los niveles 41, 45 y 49, con dibujo propio en css/glifos2.png (desde el 100).
    // v3.240.0: los del 49 que repetían id ahora son *_alto; usan la lámina de su poder viejo.
    coro_celestial_alto:13, reino_suenos_alto:19, masacre_alto:12,
    estocada_leyenda:100, estandarte_heroe:101, ultimo_duelo:102, flecha_aurora:103, bosque_plateado:104, lluvia_estrellas:105, moneda_trucada:106, herradura_plata:107, golpe_suerte:108, aliento_volcan:109, escamas_diamante:110, rey_dragones:111, rio_sangre:112, noche_sin_fin:113, banquete_sangre:114, daga_abismo:115, telarana_sombra:116, reina_sombras:117, canon_tesla:118, gran_automata:119, tormenta_electrica:120, onda_mental:121, agujero_negro:122, flota_estelar:123, tridente_infernal:124, contrato_eterno:125, trono_fuego:126, espada_luz:127, muralla_cielo:128, polvo_olvido:129, ronda_hadas:130, espinas_mundo:131, primavera_eterna:132, bosque_antiguo:133, martillo_runico:134, forja_dioses:135, raiz_montana:136, furia_ancestral:137, fin_guerra:138, nanobots:139, sobrecarga_total:140, singularidad:141, tirar_montana:142, sangre_gigantes:143, fin_mundo_golpe:144, estampida_mil:145, laberinto_mundo:146, toro_cielo:147, colmillos_eclipse:148, caceria_salvaje:149, devorador_lunas:150
  };
  // La pasiva de cada raza
  const PASSIVE = {
    humano:25, elfo:30, mediano:29, draconido:3, vampiro:34, enano:32, orco:6, robot:7, goliat:8, minotauro:9,
    gnomo:21, alienigena:11, infernal:12, angel:13, hada:14, licantropo:1, elfo_oscuro:16, driade:17
  };
  // Hechizos que no son de una escuela: por elemento
  const BY_SCHOOL = { fire: 12, light: 33, shadow: 16, holy: 13, nature: 17 };

  function tile(s) {
    const id = typeof s === 'string' ? s : s && s.id;
    if (id && TILE[id] != null) return TILE[id];
    const d = typeof s === 'string' ? (A.Data && (A.Data.getById('spells', s) || null)) : s;
    return (d && BY_SCHOOL[d.school]) ?? 25;
  }
  const passiveTile = (raceId) => PASSIVE[raceId] ?? 29;
  // Lámina 2 (css/glifos2.png, grilla de 8 por 8): los números desde el 100.
  const SHEET2 = 'css/glifos2.png?v=3.222.0';
  function glyph(n, size, cls) {
    const w = size ? `width:${size}px;` : '';
    if (n >= 100) {
      const k = n - 100;
      const pos = `${(k % 8) * 100 / 7}% ${Math.floor(k / 8) * 100 / 7}%`;
      return `<i class="gr-glyph ${cls || ''}" aria-hidden="true" style="${w}background-image:url(${SHEET2});background-size:800% 800%;image-rendering:auto;background-position:${pos}"></i>`;
    }
    return `<i class="gr-glyph ${cls || ''}" aria-hidden="true" style="${w}background-position:${n % 6 * 20}% ${Math.floor(n / 6) * 20}%"></i>`;
  }
  const html = (s, size) => glyph(tile(s), size, 'pw-glyph');

  A.PowerArt = { tile, passiveTile, glyph, html, has: (id) => TILE[id] != null };
})(window.Aventurs);
