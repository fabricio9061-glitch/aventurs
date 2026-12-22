/* ============================================================
   Aventurs — Efectos de guarida (v3.234.0)

   Pedido de Anibal (idea sacada de las "acciones de guarida" de D&D):
   en la pelea con algunos jefes, la guarida misma hace algo cada 3 rondas.
   Avisa una ronda antes (ronda 2, 5, 8...) y pega en la 3, 6, 9...
   Cada héroe tira para resistir: si resiste, le llega la mitad del daño
   o se libra del estado. No pasa en duelos.
   ============================================================ */
(function (A) {
  'use strict';
  const C = (A._pelea = A._pelea || {});
  const EVERY = 3;

  // dmg: parte de un golpe del jefe a cada héroe · status/turns: lo que deja · one: a un solo héroe (al azar)
  const LAIRS = {
    rey_goblin: {
      name: 'Lluvia de chatarra', save: 'agilidad', dmg: 0.5, element: 'earth',
      warn: 'El techo de chatarra cruje sobre tu cabeza.',
      hit: 'Se viene abajo un pedazo del techo de chatarra.',
      fail: 'Te cae una olla oxidada en la cabeza: {d} de daño.', resist: 'Te tirás a un costado y solo te raspa: {d} de daño.',
    },
    reina_arana: {
      name: 'Telaraña del techo', save: 'agilidad', status: 'slow', turns: 2, one: true,
      warn: 'Arriba, en la oscuridad, algo empieza a tejer.',
      hit: 'Una telaraña enorme baja del techo.',
      fail: 'La telaraña te envuelve las piernas: ahora sos lento.', resist: 'La esquivás justo antes de que te atrape.',
    },
    ent_anciano: {
      name: 'Raíces del bosque', save: 'agilidad', status: 'grab', turns: 2, one: true,
      warn: 'El suelo tiembla: las raíces se mueven bajo tus pies.',
      hit: 'Las raíces salen de la tierra.',
      fail: 'Una raíz te agarra el tobillo y no te suelta.', resist: 'Saltás y las raíces se cierran en el aire.',
    },
    lich: {
      name: 'Frío de tumba', save: 'ingenio', status: 'noheal', turns: 2,
      warn: 'Las velas de la cripta se apagan una por una.',
      hit: 'Un frío de tumba llena la cripta.',
      fail: 'El frío se te mete en los huesos: las curas te sirven la mitad.', resist: 'Pensás en algo cálido y el frío no te entra.',
    },
    senor_vampiro: {
      name: 'Nube de murciélagos', save: 'agilidad', status: 'bleed', turns: 3,
      warn: 'Se escuchan alas en el techo del castillo.',
      hit: 'Una nube de murciélagos baja chillando.',
      fail: 'Los murciélagos te muerden: sangrás.', resist: 'Te tapás la cara y pasan de largo.',
    },
    kraken: {
      name: 'Sube el agua', save: 'fuerza', status: 'wet', turns: 3,
      warn: 'El remolino gira más rápido y el agua empieza a subir.',
      hit: 'Una ola enorme cubre todo.',
      fail: 'Quedás empapado: el rayo te va a pegar más y el fuego menos.', resist: 'Te agarrás fuerte y la ola apenas te moja.',
    },
    fenix_ancestral: {
      name: 'Suelo en llamas', save: 'agilidad', status: 'fire', turns: 1,
      warn: 'Las cenizas del nido empiezan a brillar.',
      hit: 'El suelo del nido se prende fuego.',
      fail: 'Las llamas te alcanzan los pies: te quemás.', resist: 'Saltás a una piedra y no te quemás.',
    },
    rey_escarcha: {
      name: 'Ventisca', save: 'fuerza', status: 'slow', turns: 2,
      warn: 'El viento helado empieza a soplar entre los pilares.',
      hit: 'Una ventisca barre el salón del trono.',
      fail: 'El hielo te endurece las piernas: ahora sos lento.', resist: 'Clavás los pies y aguantás el viento.',
    },
    reina_sombras: {
      name: 'Se apaga la luz', save: 'ingenio', status: 'blind', turns: 1,
      warn: 'Las antorchas del palacio tiemblan.',
      hit: 'Todas las luces se apagan de golpe.',
      fail: 'No ves nada: quedás ciego.', resist: 'Cerrás los ojos antes y te acostumbrás a la oscuridad.',
    },
    balrog: {
      name: 'Salpica la lava', save: 'agilidad', dmg: 0.5, element: 'fire',
      warn: 'La lava de la grieta empieza a burbujear.',
      hit: 'La grieta escupe lava para todos lados.',
      fail: 'La lava te salpica: {d} de daño.', resist: 'Te cubrís y solo te llega un poco: {d} de daño.',
    },
    // v3.307.0: los siete jefes de nivel bajo
    colmillo_viejo: {
      name: 'Tronco podrido', save: 'agilidad', dmg: 0.4, element: 'earth',
      warn: 'Un tronco comido a colmillazos se inclina sobre el claro.', hit: 'El tronco se viene abajo.',
      fail: 'El tronco te pega de refilón: {d} de daño.', resist: 'Saltás y solo te llegan las ramas: {d} de daño.',
    },
    rata_reina: {
      name: 'Baja el agua sucia', save: 'fuerza', status: 'poison', turns: 2,
      warn: 'Atrás, en los túneles, se oye venir agua.', hit: 'Una ola de agua podrida llena la cloaca.',
      fail: 'Tragás agua podrida: quedás envenenado.', resist: 'Cerrás la boca y aguantás.',
    },
    malvo_tuerto: {
      name: 'Red de carga', save: 'agilidad', status: 'grab', turns: 1, one: true,
      warn: 'Arriba, un bandido empieza a aflojar una soga.', hit: 'Cae una red llena de cosas robadas.',
      fail: 'Quedás enredado en la red.', resist: 'Rodás y la red cae vacía.',
    },
    manticora_madre: {
      name: 'Cornisa floja', save: 'fuerza', status: 'prone', turns: 1,
      warn: 'La cornisa cruje bajo tus pies.', hit: 'Un pedazo de la cornisa se desprende.',
      fail: 'Perdés pie y caés al suelo.', resist: 'Te agarrás de la roca y seguís parado.',
    },
    capitan_sal_negra: {
      name: 'Golpe de mar', save: 'fuerza', status: 'wet', turns: 2,
      warn: 'El galeón se inclina: viene una ola grande.', hit: 'La ola barre la cubierta.',
      fail: 'Quedás empapado de agua salada.', resist: 'Te agarrás del mástil y la ola pasa.',
    },
    bruja_cienaga: {
      name: 'Rebalsa el caldero', save: 'ingenio', status: 'silence', turns: 1,
      warn: 'El caldero empieza a hacer burbujas más grandes que tu cabeza.', hit: 'El caldero rebalsa y la choza se llena de humo verde.',
      fail: 'El humo te traba la lengua: no te sale la magia.', resist: 'Contenés la respiración hasta que se va el humo.',
    },
    basilisco_rey: {
      name: 'Se quiebra una estatua', save: 'agilidad', dmg: 0.4, element: 'earth',
      warn: 'Una de las estatuas empieza a rajarse.', hit: 'La estatua estalla en pedazos.',
      fail: 'Los pedazos de piedra te golpean: {d} de daño.', resist: 'Te cubrís detrás de otra estatua: {d} de daño.',
    },
  };

  function tickValue(boss) {
    const t = A.Balance && A.Balance.Tope ? A.Balance.Tope.lvOld(boss.tier || 1) : (boss.tier || 1);
    return 1 + Math.floor((t - 1) / 4);
  }

  /** Al empezar cada ronda (combat-turnos.js). */
  function round(c) {
    if (!c || c.result || c.duel || !c.enemies) return;
    const boss = c.enemies.find((e) => e.hp > 0 && LAIRS[e.id]);
    if (!boss) return;
    const L = LAIRS[boss.id];
    const k = C.kit;
    if (!k) return;
    if (c.round % EVERY === EVERY - 1) {
      k.log('system', { text: `${L.name}: pasa en la próxima ronda.`, fx: { kind: 'note', actor: k.fxKey(boss) }, say: { text: `${L.warn} En la próxima ronda pasa algo.`, tone: 'bad' } });
      return;
    }
    if (c.round % EVERY !== 0) return;
    k.log('system', { text: `${L.name}.`, fx: { kind: 'note', actor: k.fxKey(boss) }, say: { text: L.hit, tone: 'bad' } });
    const up = k.heroes().filter((h) => h.hp > 0);
    const pick = L.one && up.length ? up[Math.floor(Math.random() * up.length)] : null;
    k.forEachHero((h) => {
      if (c.result || h.hp <= 0 || (pick && h !== pick)) return;
      const ok = k.save(boss, L.save, { label: L.name.toLowerCase(), resist: L.dmg ? '' : L.resist, fail: L.dmg ? '' : L.fail, look: `guarida_${boss.id}` });
      if (L.dmg) {
        let d = Math.max(1, Math.round(k.rollDamage(boss) * L.dmg));
        if (ok) d = Math.max(1, Math.round(d / 2));
        k.hurtPlayer(boss, d, { element: L.element, say: ok ? L.resist : L.fail });
      } else if (!ok && L.status) {
        k.status(h, L.status, { turns: L.turns, value: tickValue(boss), source: boss.id, look: `guarida_${boss.id}`, quiet: true });
      }
    });
    if (C.checkEnd) C.checkEnd();
  }

  A.GuaridaFx = { LAIRS, round, EVERY };
})(window.Aventurs);
