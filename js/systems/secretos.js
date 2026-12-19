/* ============================================================
   Aventurs — Secretos de cada zona (v3.243.0)

   Pedido de Anibal: que explorar tenga para qué.
   Cada zona de peligro esconde tres cosas: un tesoro, una guarida
   escondida y alguien perdido (la guarida solo donde hay criaturas).
   Al salir bien de una tirada, a veces encontrás una pista (30%).
   Con 3 pistas del mismo secreto, la próxima vez que explorás ahí
   aparece su escena: una sola vez, con premio grande.

   Lo que todavía no tiene pistas no se muestra (como en el mapa).
   Se guarda en cada héroe: p.secretos[zona] = { c: { tipo: n }, f: [tipos] }.
   ============================================================ */

(function (A) {
  'use strict';

  const NEED = 3;
  const CLUE_CHANCE = 0.3;

  const TYPES = {
    tesoro: {
      name: 'El tesoro escondido', icon: 'chest',
      clues: [
        'Una piedra tiene tallada una flecha, gastada por los años. Apunta siempre al mismo lado.',
        'Entre unas raíces asoma un pedazo de mapa rasgado, con una X dibujada.',
        'Alguien dejó escrito en un papel: «veinte pasos desde la roca grande, y cavar».',
      ],
    },
    guarida: {
      name: 'La guarida escondida', icon: 'skull', needsFoes: true,
      clues: [
        'Huesos roídos apilados con cuidado, como si alguien los guardara.',
        'Un olor fuerte sale de una grieta que casi no se ve.',
        'Marcas de garras enormes que llevan siempre al mismo lugar.',
      ],
    },
    perdido: {
      name: 'Alguien perdido', icon: 'heart',
      clues: [
        'Un pañuelo atado a una rama, como una señal de alguien que se perdió.',
        'Se escucha, muy lejos, alguien que pide ayuda.',
        'Restos de una fogata chiquita, de alguien que no sabía hacerla.',
      ],
    },
  };
  const ORDER = ['tesoro', 'guarida', 'perdido'];

  function me() { return A.State.player; }
  function heroes() { return A.Explore && A.Explore.groupHeroes ? A.Explore.groupHeroes() : [me()]; }
  function hasFoes(region) { return !!(region && A.Data.enemiesInRegion && A.Data.enemiesInRegion(region.id).length); }

  /** Los secretos que tiene una zona (tipos). */
  function typesOf(region) {
    if (!region || region.type !== 'combat') return [];
    return ORDER.filter((t) => !TYPES[t].needsFoes || hasFoes(region));
  }
  function stateOf(p, regionId, make) {
    if (!p) return null;
    if (!p.secretos && make) p.secretos = {};
    const all = p.secretos || {};
    if (!all[regionId] && make) all[regionId] = { c: {}, f: [] };
    return all[regionId] || null;
  }

  /** Para mostrar: [{ type, name, icon, clues, found, known }] y cuántos hay. */
  function summary(region, p) {
    p = p || me();
    const st = stateOf(p, region && region.id, false) || { c: {}, f: [] };
    const list = typesOf(region).map((t) => {
      const n = Math.min(NEED, st.c[t] || 0);
      const found = (st.f || []).includes(t);
      return { type: t, name: TYPES[t].name, icon: TYPES[t].icon, clues: n, need: NEED, found, known: found || n > 0, ready: !found && n >= NEED };
    });
    return { list, total: list.length, found: list.filter((x) => x.found).length };
  }

  /** ¿Algún secreto listo para aparecer? Devuelve la escena (y queda marcada como de secreto). */
  function sceneFor(region) {
    const p = me();
    const ready = summary(region, p).list.find((x) => x.ready);
    if (!ready) return null;
    return build(region, ready.type);
  }

  function tierOf(region) { return A.Explore && A.Explore.regionTier ? A.Explore.regionTier(region) : 1; }

  function build(region, type) {
    const base = {
      kind: 'event', eventId: `secreto_${type}`, regionId: region.id, tier: tierOf(region),
      stage: 'choose', stepNo: 1, stepsMax: 1, trail: [], secret: type,
    };
    if (type === 'tesoro') {
      return Object.assign(base, {
        icon: 'chest', title: 'El tesoro escondido',
        text: `Las tres pistas llevan al mismo lugar de ${region.name}. Bajo una piedra plana, la tierra suena hueca.`,
        options: [
          { label: 'Cavar con todo', check: { stat: 'fuerza', dc: 13 }, ok: { text: 'A medio metro aparece un cofre lleno. Alguien lo escondió para siempre y vos lo encontraste.', coins: 14, loot: 3, xp: 1.5 }, fail: { text: 'El pozo se derrumba un par de veces, pero al final sacás parte del tesoro.', coins: 7, loot: 1, hurt: 0.1, xp: 0.6 } },
          { label: 'Buscar el mecanismo de la piedra', check: { stat: 'ingenio', dc: 13 }, ok: { text: 'Apretás la marca justa y la piedra se corre sola. Adentro: monedas, joyas y algo envuelto en tela.', coins: 14, loot: 3, xp: 1.5 }, fail: { text: 'Un dardo sale de la piedra. Te raspa, pero la tapa se abre igual.', coins: 8, loot: 2, hurt: 0.15, xp: 0.6 } },
        ],
      });
    }
    if (type === 'guarida') {
      return Object.assign(base, {
        icon: 'skull', title: 'La guarida escondida',
        text: `Siguiendo las marcas encontrás una cueva tapada con ramas en ${region.name}. Adentro hay botín apilado... y algo grande que respira.`,
        options: [
          { label: 'Entrar sin hacer ruido', check: { stat: 'agilidad', dc: 13 }, ok: { text: 'Llegás hasta el botín antes de que se despierte. Ya tenés una parte, y la pelea arranca a tu favor.', coins: 8, loot: 2, xp: 1, fight: { surprise: true, wound: 0.25, elite: true } }, fail: { text: 'Una piedra rueda bajo tu pie. Lo que vivía ahí se despierta furioso.', fight: { ambush: true, elite: true } } },
          { label: 'Llamarlo afuera y esperarlo firme', check: { stat: 'fuerza', dc: 12 }, ok: { text: 'Sale a la luz y te encuentra con la guardia alta. Junto a la entrada brilla lo que juntó.', coins: 8, loot: 2, xp: 1, fight: { guard: true, elite: true } }, fail: { text: 'Sale más rápido de lo que esperabas.', fight: { elite: true } } },
        ],
      });
    }
    return Object.assign(base, {
      icon: 'heart', title: 'Alguien perdido',
      text: `Las señales terminan en un rincón de ${region.name}: un viajero acurrucado, con hambre y frío, lleva días sin encontrar la salida.`,
      options: [
        { label: 'Guiarlo de vuelta al camino', check: { stat: 'ingenio', dc: 12 }, ok: { text: 'Lo sacás por donde viniste. Antes de irse te da lo que tenía guardado: era un mercader, y no se olvida de quien lo salvó.', coins: 10, items: [['pocion_curacion_menor', 1, 2]], loot: 1, xp: 2 }, fail: { text: 'Dan vueltas un buen rato, pero al final lo dejás en el camino. Te agradece con lo poco que tiene.', coins: 4, xp: 1, time: 2 } },
        { label: 'Compartir tu comida y escucharlo', needs: { food: 3 }, ok: { text: 'Come despacio y te cuenta todo lo que vio en la zona. Te deja un recuerdo de su viaje.', food: -3, coins: 8, loot: 2, xp: 2 } },
      ],
    });
  }

  /** Después de elegir: si era la escena de un secreto, queda encontrado; si salió bien una tirada, quizás una pista. */
  function afterResult(sc, res, region) {
    if (!sc || !res || !region) return;
    if (sc.secret) {
      for (const h of heroes()) {
        const st = stateOf(h, region.id, true);
        if (!st.f.includes(sc.secret)) st.f.push(sc.secret);
        st.c[sc.secret] = NEED;
      }
      res.secretFound = { type: sc.secret, name: TYPES[sc.secret].name, ...countFor(region) };
      A.State.addChronicle({ type: 'loot', text: `Encontraste un secreto de ${region.name}: ${TYPES[sc.secret].name.toLowerCase()}.` });
      return;
    }
    if (!res.roll || !res.roll.success || region.type !== 'combat') return;
    if (Math.random() >= CLUE_CHANCE) return;
    // la pista es del secreto que más avanzado tiene el que eligió (sin terminar)
    const sum = summary(region, me()).list.filter((x) => !x.found && x.clues < NEED);
    if (!sum.length) return;
    const top = Math.max(...sum.map((x) => x.clues));
    const pickList = sum.filter((x) => x.clues === top);
    const t = pickList[Math.floor(Math.random() * pickList.length)].type;
    let n = 0;
    for (const h of heroes()) {
      const st = stateOf(h, region.id, true);
      if ((st.f || []).includes(t)) continue;
      st.c[t] = Math.min(NEED, (st.c[t] || 0) + 1);
      if (h === me()) n = st.c[t];
    }
    if (!n) return;
    res.clue = { type: t, name: TYPES[t].name, icon: TYPES[t].icon, n, need: NEED, text: TYPES[t].clues[Math.min(NEED, n) - 1] };
    A.State.addChronicle({ type: 'note', text: `Pista ${n} de ${NEED} en ${region.name} (${TYPES[t].name.toLowerCase()}): ${res.clue.text}` });
  }

  function countFor(region) { const s = summary(region, me()); return { found: s.found, total: s.total }; }

  A.Secretos = { TYPES, NEED, summary, sceneFor, afterResult, typesOf };
})(window.Aventurs);
