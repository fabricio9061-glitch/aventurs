// v3.204.0 — Un solo camino desde las Puertas hasta la Cuna del Sol.
(function (A) {
  'use strict';
  const S = A.Seed;
  const path = ['puertas_cielo', 'arcangeles', 'principados', 'potestades', 'virtudes',
    'salones_luz', 'tronos', 'querubines', 'empireo', 'cuna_sol'];
  const gate = S.regions.find(r => r.id === 'puertas_cielo');
  function zone(id, name, tier, enemies, description) {
    S.regions.push({
      id, name, tier, type: 'combat', biome: 'sky', distance: 2, icon: '',
      description, connections: [], unlockConditions: { minLevel: tier[0] },
      encounter: { ...gate.encounter, spawnWeights: { ...gate.encounter.spawnWeights } },
    });
    for (const enemy of S.enemies) {
      if (enemies.includes(enemy.id)) enemy.regions = [...enemy.regions, id];
    }
  }
  zone('arcangeles', 'Arcángeles', [21, 22], ['angel_coro', 'arcangel'],
    'Las trompetas de las torres se responden de una punta a otra del valle. Cuando cruzás el puente, todas callan.');
  zone('principados', 'Principados', [22, 22], ['arcangel', 'principado'],
    'Cada estandarte lleva el nombre de un reino de abajo. Uno de ellos muestra tu pueblo, con la plaza y todo.');
  zone('potestades', 'Potestades', [22, 23], ['principado', 'potestad'],
    'Los centinelas vigilan una grieta en las nubes. Del fondo sube olor a azufre.');
  zone('virtudes', 'Virtudes', [23, 23], ['potestad', 'virtud'],
    'El agua de las fuentes sube al cielo en hilos de plata. Entre los arcos ves brillar los Salones de la Luz.');
  zone('tronos', 'Tronos', [24, 24], ['dominacion', 'trono'],
    'Ruedas de fuego giran sobre la llanura. Cada vez que se detienen, cientos de ojos se abren a la vez.');
  zone('querubines', 'Querubines', [24, 25], ['trono', 'querubin'],
    'Las huellas de leones terminan al borde de una escalinata de mármol. En lo alto, dos alas se abren sobre el Empíreo.');

  // Conservar la entrada desde la Cumbre y cualquier enlace ajeno a esta ruta.
  path.forEach((id, i) => {
    const r = S.regions.find(zone => zone.id === id);
    r.connections = [...r.connections.filter(c => !path.includes(c)),
      ...[path[i - 1], path[i + 1]].filter(Boolean)];
  });

  // v3.208.0: cada coro tiene su guardián. Para pasar al coro siguiente hay que haberle
  // ganado al del coro donde estás (una vez alcanza). Si ya estuviste del otro lado, queda abierto.
  const guards = ['angel_coro', 'arcangel', 'principado', 'potestad', 'virtud', 'dominacion', 'trono', 'querubin', 'serafin'];
  path.forEach((id, i) => {
    if (!i) return;
    const r = S.regions.find(zone => zone.id === id);
    const prev = S.regions.find(zone => zone.id === path[i - 1]);
    const g = S.enemies.find(e => e.id === guards[i - 1]);
    if (!r || !g) return;
    r.unlockConditions = Object.assign({}, r.unlockConditions, { requiredDefeats: [g.id] });
    delete r.unlockConditions.warningText;
    r.guardOf = prev ? prev.id : null;
  });
})(window.Aventurs);
