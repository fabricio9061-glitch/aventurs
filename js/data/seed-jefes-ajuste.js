/* ============================================================
   Aventurs — Ajuste parejo de los jefes (v3.189.0)

   Pedido de Anibal: "optimizá todos los jefes". Medidos con tools/jefes.js
   contra las 18 razas: con dos niveles más que el jefe, la meta es ganar
   entre la mitad y tres cuartos de las veces (solo, sin mascota).
   Los que se pasaban de fáciles suben vida y daño; los que casi no se
   podían ganar pegan un poco menos (a ningún jefe se le baja la vida).
   Cada número multiplica lo que dice su ficha: hp = vida, dmg = daño;
   armor se suma (los hechizos restan la armadura entera: a los magos les costaban mucho).
   Se carga después de todos los seeds de criaturas y antes de data.js.
   ============================================================ */
(function (A) {
  'use strict';
  const AJUSTE = {
    // muy fáciles (con dos niveles más se ganaban 80% o más)
    rey_goblin: { dmg: 1.1 },
    tarrasca: { hp: 1.1 },
    demonio_mayor: { hp: 1.3, dmg: 1.1 },
    hidra: { hp: 1.15, dmg: 1.05 },
    golem_primordial: { hp: 1.2, dmg: 1.1 },
    reina_sombras: { hp: 1.1, dmg: 1.05 },
    aurelion_sol: { hp: 1.1, dmg: 1.05 },
    tejedora_vacio: { hp: 1.3, dmg: 1.1 },
    // muy difíciles (con dos niveles más se ganaban 45% o menos)
    // v3.234.0: con los efectos de guarida quedaban abajo de 50%
    reina_arana: { dmg: 0.9 },
    fenix_ancestral: { dmg: 0.9 },
    ent_anciano: { dmg: 0.55, armor: -2 }, // v3.234.0: 0.6 -> 0.55 (con las raíces de la guarida quedaba en 43%)
    lich: { dmg: 0.85 },
    gorrak: { dmg: 0.9 },
    tsunagor: { dmg: 0.88, armor: -1 },
    dios: { dmg: 0.8, armor: -4 },
    mente_colmena: { dmg: 0.8, armor: -2 },
    // v3.190.0: el Jardín de los Titanes (los magos sufrían con la armadura del nivel 37-40)
    reina_roja: { dmg: 0.85, armor: -4 },
    morgru: { dmg: 0.95, armor: -3 },
    bramor: { dmg: 0.88, armor: -4 },
  };
  const S = A.Seed || {};
  const B = () => A.Balance;
  for (const e of S.enemies || []) {
    const a = AJUSTE[e.id];
    if (!a || e._ajuste) continue;
    if (a.hp && e.health) e.health = Math.round(e.health * a.hp);
    if (a.dmg && e.damage && B()) e.damage = B().damageToNotation(B().avgOf(e.damage) * a.dmg);
    if (a.armor && e.armor != null) e.armor = Math.max(0, e.armor + a.armor);
    e._ajuste = a;
  }
  A.Seed.jefesAjuste = AJUSTE;
})(window.Aventurs);
