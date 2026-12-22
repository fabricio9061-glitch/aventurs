/* ============================================================
   Aventurs — Cada criatura suelta lo que tendría (v3.308.0)

   Pedido de Anibal: "fijate en los drops de las criaturas, que tengan
   sentido". Se revisaron las 405 una por una. Acá están solo las que
   soltaban algo de otra criatura o algo que no podían tener.

   SWAP: [criatura, lo que soltaba, lo que suelta ahora, cambios]
     - sin cambios, lo nuevo conserva la probabilidad y el tipo de lo viejo
       (así las recetas de trofeos de los jefes siguen saliendo solas).
   MORE: [criatura, objeto, probabilidad nueva]: lo propio cae más seguido
     para que cazarla siga dejando más o menos las mismas monedas.

   Se carga después de seed-forja.js y antes de seed-trofeos.js.
   ============================================================ */

(function (A) {
  'use strict';
  const S = A.Seed = A.Seed || {};
  const SRC = 'v3308';

  const SWAP = [
    // --- partes de otra criatura ---
    ['hobgoblin', 'mat_nariz_goblin', 'mat_colmillo', { chance: 0.15 }],
    ['naga_ancestral', 'mat_escama_sirena', 'mat_escama_naga'],
    ['sacerdote_profundo', 'mat_escama_sirena', 'mat_escama_profundo'],
    ['cocatriz', 'mat_ojo_basilisco', 'mat_garra'],
    ['anquilosaurio', 'mat_placa_estego', 'mat_caparazon'],
    ['androide_soldado', 'mat_circuito', 'mat_chip'],
    ['mech_guerra', 'mat_circuito', 'mat_bateria'],
    ['leviatan', 'mat_tinta_kraken', 'mat_escama_serpiente_marina'],
    ['serpiente_niebla', 'mat_tinta_niebla', 'mat_escama_ancestral'],
    ['murcielago_colosal', 'mat_seda_colosal', 'mat_ala_murcielago', { chance: 0.45 }],
    // --- cosas que ese cuerpo no tiene ---
    ['hombre_lagarto', 'carne_reptil', 'mat_garra'], // es una persona: no deja carne
    ['gusano_arena', 'carne_reptil', 'mat_gelatina'],
    ['kraken', 'mat_caparazon', 'mat_perla'],
    ['leviatan', 'mat_caparazon', 'mat_perla'],
    ['arana_colosal', 'mat_hueso_kaiju', 'mat_veneno'], // bichos, calamares y cangrejos no tienen huesos
    ['calamar_niebla', 'mat_hueso_kaiju', 'carne_pez'],
    ['cangrejo_titan', 'mat_hueso_kaiju', 'mat_caparazon'],
    ['cienpies_titan', 'mat_hueso_kaiju', 'mat_caparazon', { chance: 0.6, qtyMin: 2, qtyMax: 4 }],
    ['cienpies_titan', 'fruta_colosal', 'mat_veneno', { chance: 0.4 }],
    ['anguila_kelp', 'mat_nacar', 'carne_pez'],
    ['pez_globo_espina', 'mat_nacar', 'mat_veneno'],
    // --- metal y hielo donde no van ---
    ['fenix_ancestral', 'mat_oricalco', 'mat_brasa_elemental'],
    ['jabali_rey', 'mat_acero_camelot', 'carne_bestia'],
    ['afanc', 'mat_acero_camelot', 'carne_pez'],
    ['cria_dragon_rojo', 'mat_acero_camelot', 'mat_escama_dragon'],
    ['gato_palug', 'mat_acero_camelot', 'mat_garra'],
    ['cuervo_baldio', 'mat_acero_camelot', 'carne_ave', { chance: 0.25 }],
    ['lagarto_brasa', 'mat_escarcha_eterna', 'mat_brasa_elemental', { chance: 0.25 }],
    ['lobo_hierro', 'mat_hilo_dorado', 'mat_hierro_negro', { chance: 0.13 }],
    // --- equipo que no pega con quien lo lleva ---
    ['senor_vampiro', 'vengador_sagrado', 'segadora_almas'], // la espada sagrada no la guarda un vampiro...
    ['archimago', 'vengador_sagrado', 'baston_sagrado'],
    ['cab_muerte', 'espadon', 'vengador_sagrado', { chance: 0.03 }], // ...la llevaba el que fue paladín
    ['draconido_salvaje', 'matadragones', 'espadon'],
    ['demonio_mayor', 'perg_resurreccion', 'perg_infierno'],
    // --- equipo de nivel 6 a 9 en criaturas del 14 al 17 ---
    ['naga_ancestral', 'tridente', 'lanza_oricalco'],
    ['draconido_elite', 'espadon', 'espada_oricalco'],
    ['caballero_abismo', 'espadon', 'espada_oricalco'],
    ['caballero_abismo', 'armadura_gotica', 'placa_oricalco'],
  ];

  const MORE = [
    ['cocatriz', 'mat_pluma_cocatriz', 0.7],
    ['anquilosaurio', 'mat_hueso_dino', 0.8, 1, 3],
    ['androide_soldado', 'mat_aleacion', 0.37],
    ['serpiente_niebla', 'mat_hueso_kaiju', 0.8],
    ['murcielago_colosal', 'mat_hueso_kaiju', 0.6],
    ['arana_colosal', 'mat_seda_colosal', 0.54],
    ['calamar_niebla', 'mat_tinta_niebla', 0.54],
    ['cangrejo_titan', 'mat_pinza_titan', 0.58],
    ['jabali_rey', 'mat_cerda_plata', 0.64],
    ['afanc', 'mat_escama_afanc', 0.63],
    ['cria_dragon_rojo', 'mat_escama_cria_roja', 0.61],
    ['gato_palug', 'mat_bigote_palug', 0.59],
    ['cuervo_baldio', 'mat_pluma_cuervo_baldio', 0.54],
    ['anguila_kelp', 'mat_piel_anguila', 0.7],
    ['pez_globo_espina', 'mat_espina_globo', 0.65],
    ['lagarto_brasa', 'mat_escama_brasa', 0.55],
  ];

  // Lo que quedaba sin nadie que lo suelte
  const ADD = [
    ['angel_caido', 'perg_resurreccion', 0.04, 'gear'],
  ];

  const byId = new Map((S.enemies || []).map((e) => [e.id, e]));
  const dropOf = (eid, item) => ((byId.get(eid) || {}).drops || []).find((d) => d.itemId === item);

  for (const [eid, from, to, extra] of SWAP) {
    const d = dropOf(eid, from);
    if (d && !dropOf(eid, to)) Object.assign(d, { itemId: to, source: SRC }, extra);
  }
  for (const [eid, item, chance, qtyMin, qtyMax] of MORE) {
    const d = dropOf(eid, item);
    if (d) Object.assign(d, { chance }, qtyMax ? { qtyMin, qtyMax } : null);
  }
  for (const [eid, itemId, chance, kind] of ADD) {
    const e = byId.get(eid);
    if (e && !dropOf(eid, itemId)) (e.drops = e.drops || []).push({ itemId, chance, kind, source: SRC });
  }
})(window.Aventurs);
