/* ============================================================
   Aventurs — Equilibrio de armas, armaduras y objetos (v3.303.0)

   Pedido de Anibal: "necesito que equilibres las armas y armaduras todas y los objetos".
   Eligió "todo como está" en la propuesta (equilibrio-equipo/propuesta.md):
   A. Cada tipo de arma con lo suyo, como en D&D: dagas critican con 18-20; arcos, espadas
      y lanzas con 19-20; hachas y martillos siguen pegando más y pesando más. Nadie baja.
   B. Armaduras del nivel 5 al 8 que quedaron atrás: +1 de armadura.
   C. Mantos legendarios que tenían tanta armadura como la mejor placa: un poco menos.
   D. Accesorios de número fijo (daño, armadura, regeneración, maná) suben con tu nivel
      (A.Accessories.scaleOf).
   E. Pociones grandes: curan sus dados o un porcentaje de tu vida (o maná) máxima, lo que sea más (minPct).
   F. Pergaminos de daño: pegan más si tu nivel pasa el del pergamino, hasta el triple (A.ItemFx.scrollScale).
   Va después de todos los seeds (los niveles ya están en la escala del 1 al 40). No cambia ningún nombre.
   ============================================================ */
(function (A) {
  'use strict';
  const S = A.Seed || {};

  // ---- A. Crítico por tipo de arma (solo armas comunes, no las mágicas) ----
  // El tipo sale del id (así entra también el equipo de los mundos nuevos).
  const TYPES = [
    ['daga', 2, /daga|punal|cuchillo|seax|aguijon_reina|garras|hoz|latigo|estoque/],
    ['arco', 1, /arco|ballesta/],
    ['lanza', 1, /lanza|pica|tridente|alabarda|arpon|gungnir/],
    ['martillo', 0, /martillo|maza|mangual|lucero|garrote|porra|nunchaku|puno|mjolnir/],
    ['hacha', 0, /hacha|guadana|segadora|cuchilla/],
    ['espada', 1, /espada|sable|katana|mandoble|claymore|espadon|cimitarra|alfanje|excalibur|masamune|matadragones|matamuertos|clarent|caliburno|hoja|colmillo|vengador|lamento|agonia|mordida|fin_del|crematoria/],
  ];
  function kindOf(w) {
    if (!w || w.magic) return null;
    const t = TYPES.find(([, , re]) => re.test(w.id));
    return t || null;
  }
  for (const w of S.weapons || []) {
    const t = kindOf(w);
    if (!t) continue;
    w.kind = t[0];
    if (t[1] > 0 && !w.crit) w.crit = t[1];
  }

  // ---- B y C. Armaduras ----
  const ARMOR = {
    // B: nivel 5 al 8, +1
    coraza_acero: 4, armadura_sombras: 3, armadura_escamas: 5, media_placa: 5, armadura_placas: 5, manto_brujo: 4,
    tablillas: 6, armadura_coral: 5, ropajes_oscuros: 3, armadura_runica: 5, armadura_bandas: 6, armadura_cristal: 5,
    vestido_elemental: 4, armadura_obsidiana: 6, armadura_volcanica: 5, armadura_escarcha: 5, armadura_tormenta: 5,
    tunica_archimago: 4, plumas_fenix: 5, manto_celestial: 5,
    // C: mantos legendarios, un poco menos que la placa de su nivel
    faja_verde: 11, velo_lujuria: 14, vestido_espejos: 15, manto_pereza: 15, manto_nornas: 19, manto_silencio: 21, manto_estrellas: 21,
  };
  for (const a of S.armors || []) if (a && ARMOR[a.id] != null) a.defense = ARMOR[a.id];

  // ---- E. Pociones grandes: dados o % de la vida/maná máxima, lo que sea más ----
  const MIN_PCT = { pocion_curacion_suprema: 0.3, pocion_curacion_divina: 0.4, elixir_eterno: 0.6, pocion_mana_suprema: 0.3, pocion_mana_divina: 0.4 };
  for (const it of S.items || []) if (it && MIN_PCT[it.id] && it.effect) it.effect.minPct = MIN_PCT[it.id];

  A.Equilibrio = { kindOf, ARMOR, MIN_PCT };
})(window.Aventurs = window.Aventurs || {});
