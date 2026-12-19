/* ============================================================
   Aventurs — Precisión de jefes y criaturas (v3.248.0)

   Pedido de Anibal: "la hidra casi no me golpeó, yo tengo defensa 25".
   La defensa del héroe sube ~1 por nivel y la precisión de los jefes
   ~0,6, así que cuanto más alto, más fallaban (con buen equipo, 1 de cada
   5 golpes). Medido con el motor (18 razas, equipo del simulador):
   PREC[nivel] = defensa típica de un héroe de ese nivel − 9, o sea que un
   jefe le pega ~60% a un héroe de su nivel con equipo común (menos si
   tiene buen equipo). Anibal eligió subir la precisión sin tocar el daño.
   Solo sube: si un jefe ya tenía más precisión, se queda con la suya.
   Va después de todos los seeds (el nivel ya está en la escala del 1 al 40).
   ============================================================ */
(function (A) {
  'use strict';
  const PREC = [5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 14, 15, 15, 16, 17, 19, 19, 20, 21, 22, 22, 23, 24, 25, 25, 26, 27, 28, 28, 29, 30, 31, 31];
  // Anibal: "no solo los jefes, debe pasar lo mismo con las demás criaturas". Mismo arreglo, un poco menos
  // según la categoría: fuerte ~55%, normal ~50%, débil ~45% (antes pegaban 26-47%).
  const OFF = { boss: 0, strong: -1, normal: -2, weak: -3 };
  const list = (A.Seed && A.Seed.enemies) || [];
  for (const e of list) {
    if (!e || !(e.category in OFF)) continue;
    const lv = Math.max(1, Math.min(PREC.length, Math.round(e.tier || 1)));
    const want = Math.max(0, PREC[lv - 1] + OFF[e.category]);
    if ((e.attack || 0) < want) e.attack = want;
  }
  A.Balance = A.Balance || {};
  A.Balance.BOSS_PREC = PREC;
})(window.Aventurs);
