/* ============================================================
   Aventurs — Travel system (v1.8.0)

   Cómo funciona un viaje:
     - start(targetId): solo a regiones conectadas y si cumplís sus
       requisitos (nivel mínimo, items, regiones visitadas).
       Calcula los pasos con calculateTravelSteps (3 a 12, ida = vuelta).
     - step(): avanza un paso. Cada 2 pasos se come 1 de comida y la
       mascota pierde 1 de saciedad. En cada paso puede pasar algo:
         - criatura (28% hacia zonas peligrosas): combate o domar
         - hallazgos del bioma, monedas (según el tier) o narrativa
       El último paso es la llegada (sin evento).
     - cancel(): volvés a la región de origen.

   Progresión del mapa: cada región pide un nivel mínimo igual al tier
   más bajo de sus enemigos (ver js/data/seed-regions.js).
   ============================================================ */

(function (A) {
  'use strict';

  /**
   * ¿Puede el jugador viajar a targetId desde la actual?
   * Verifica conexión, viaje en curso, y reqEncounters de la región destino.
   * v1.6.4: Soporta unlockConditions con minLevel, requiredItems, requiredRegions.
   * Devuelve { ok, error?, locked?, requirements? }
   */
  function canTravelToDetailed(targetId) {
    if (State().traveling && !State().traveling.completed) {
      return { ok: false, error: 'Ya estás viajando.' };
    }
    const w = State().world;
    if (!w) return { ok: false, error: 'Sin región actual.' };
    const region = A.Data.getById('regions', w.regionId);
    if (!region) return { ok: false, error: 'Región actual inválida.' };
    if (!(region.connections || []).includes(targetId)) {
      return { ok: false, error: 'No hay camino directo a esa región.' };
    }
    const target = A.Data.getById('regions', targetId);
    if (!target) return { ok: false, error: 'Región destino inválida.' };

    const requirements = evaluateRegionRequirements(target);
    const allMet = requirements.every((r) => r.met);
    if (!allMet) {
      const customMsg = (target.unlockConditions && target.unlockConditions.warningText) || null;
      const failed = requirements.filter((r) => !r.met);
      const errMsg = customMsg || `Faltan ${failed.length} requisito${failed.length > 1 ? 's' : ''}: ${failed.map((r) => r.label).join(', ')}.`;
      return {
        ok: false,
        locked: true,
        error: errMsg,
        requirements,
      };
    }

    return { ok: true, requirements };
  }

  /**
   * v1.6.4: Evalúa requisitos completos de una región (data-driven).
   * Devuelve array de { id, label, met, current, target, hint }
   */
  function evaluateRegionRequirements(region) {
    const result = [];
    const player = State().player;
    const conds = region.unlockConditions || {};

    // 1. Encuentros completados (legacy reqEncounters O unlockConditions.reqEncounters)
    const reqEnc = conds.reqEncounters || region.reqEncounters || 0;
    if (reqEnc > 0) {
      const have = State().totalEncounters();
      result.push({
        id: 'encounters',
        label: `${reqEnc} encuentros`,
        met: have >= reqEnc,
        current: have,
        target: reqEnc,
        hint: `Completá ${reqEnc - have} encuentros más.`,
      });
    }

    // 2. Nivel recomendado. v3.10: avisa pero no te impide ir (podés ir, y podés morir)
    if (conds.minLevel && player) {
      const lvl = player.level || 1;
      result.push({
        id: 'level',
        label: `Nivel ${conds.minLevel} recomendado`,
        met: true,
        warn: lvl < conds.minLevel,
        current: lvl,
        target: conds.minLevel,
        hint: `Es para nivel ${conds.minLevel} (vos sos ${lvl}): podés ir, pero las criaturas te pueden matar.`,
      });
    }

    // 3. Items requeridos
    if (Array.isArray(conds.requiredItems) && conds.requiredItems.length > 0) {
      for (const itemId of conds.requiredItems) {
        const itemData = A.Data.getById('items', itemId)
                      || A.Data.getById('weapons', itemId)
                      || A.Data.getById('armors', itemId);
        const itemName = itemData ? itemData.name : itemId;
        const has = (player && player.inventory || []).some((s) => s.itemId === itemId && s.qty > 0);
        result.push({
          id: 'item:' + itemId,
          label: itemName,
          met: has,
          current: has ? 1 : 0,
          target: 1,
          hint: `Conseguí ${itemName}.`,
        });
      }
    }

    // 4. Regiones requeridas (visitadas previamente)
    if (Array.isArray(conds.requiredRegions) && conds.requiredRegions.length > 0) {
      const visited = new Set((State().world && State().world.visited) || []);
      for (const regId of conds.requiredRegions) {
        const regData = A.Data.getById('regions', regId);
        const regName = regData ? regData.name : regId;
        result.push({
          id: 'region:' + regId,
          label: regName,
          met: visited.has(regId),
          current: visited.has(regId) ? 1 : 0,
          target: 1,
          hint: `Visitá ${regName} antes.`,
        });
      }
    }

    // 5. v3.38: misiones que tenés que haber terminado (las grietas del tiempo)
    if (Array.isArray(conds.requiredQuests) && conds.requiredQuests.length > 0) {
      for (const qId of conds.requiredQuests) {
        const q = A.Data.getById('quests', qId);
        const done = !!(A.Quests && A.Quests.reached && A.Quests.reached(qId));
        result.push({
          id: 'quest:' + qId,
          label: q ? `Misión «${q.title}»` : 'Una misión',
          met: done,
          current: done ? 1 : 0,
          target: 1,
          hint: q ? `Terminá la misión «${q.title}».` : 'Avanzá en la historia.',
        });
      }
    }

    // 6. v3.208.0: guardianes. Para pasar hay que haberle ganado a alguno (el Cielo, el Infierno).
    //    Si ya estuviste en el lugar, queda abierto (las partidas avanzadas no pierden el camino).
    if (Array.isArray(conds.requiredDefeats) && conds.requiredDefeats.length > 0) {
      const seen = new Set((State().world && State().world.visited) || []);
      const killed = (id) => !!(A.Bestiary && ((A.Bestiary.entry(id) || {}).killed || 0) > 0);
      // v3.209.0: también pasás si ya estuviste más adentro o si ya venciste al de más adentro (el Infierno)
      const been = seen.has(region.id) || (conds.passIfVisited || []).some((id) => seen.has(id)) || (conds.passIfDefeated || []).some(killed);
      for (const eId of conds.requiredDefeats) {
        const e = A.Data.getById('enemies', eId);
        const name = e ? e.name : eId;
        const won = been || killed(eId);
        result.push({
          id: 'defeat:' + eId,
          label: `Vencer a ${name}`,
          met: won,
          guard: true,
          current: won ? 1 : 0,
          target: 1,
          hint: `Vencé a ${name} para que te deje pasar.`,
        });
      }
    }

    return result;
  }

  function canTravelTo(targetId) {
    return canTravelToDetailed(targetId).ok;
  }

  function neighbors() {
    const w = State().world;
    if (!w) return [];
    const region = A.Data.getById('regions', w.regionId);
    if (!region) return [];
    return (region.connections || [])
      .map((id) => A.Data.getById('regions', id))
      .filter(Boolean);
  }

  /**
   * v1.8.0: Pasos de una ruta. Es SIMÉTRICO: ir de A a B tarda lo mismo que de B a A.
   *   base      = 4 + 3 × distancia de la ruta (la mayor de las dos regiones: 1..3)
   *   terreno   = el más difícil de los dos: montaña/volcán +3, desierto/pantano +2,
   *               llanura/camino -1
   *   carga     = mochila al 70% +1, al 90% +2
   *   velocidad = la real (con el peso del equipo): 14+ -1, 7 o menos +1
   * Resultado entre 5 y 18 pasos (v3.1: viajes más largos).
   * Se come 1 de comida cada 4 pasos, y en cada paso hay menos chance de
   * cruzarse con criaturas: la comida y las peleas de un viaje quedan parecidas.
   */
  function terrainCost(region) {
    const biome = region ? region.biome : '';
    const biomeStr = (Array.isArray(biome) ? biome.join(',') : String(biome || '')).toLowerCase();
    if (/montaña|mountain|volcán|volcano|nieve|snow/.test(biomeStr)) return 3;
    if (/desierto|desert|pantano|swamp/.test(biomeStr)) return 2;
    if (/camino|road|llanura|plains/.test(biomeStr)) return -1;
    return 0;
  }

  function calculateTravelSteps(target, from) {
    const origin = from || A.Data.getById('regions', State().world && State().world.regionId);
    const routeDistance = clamp(Math.max(target.distance || 1, (origin && origin.distance) || 1), 1, 3);
    let steps = 4 + 3 * routeDistance;
    steps += Math.max(terrainCost(target), terrainCost(origin));

    const player = A.State && A.State.player;
    if (player && Array.isArray(player.inventory)) {
      const usedSlots = A.State.inventoryUsedSlots ? A.State.inventoryUsedSlots() : player.inventory.length;
      const bag = A.Data.getById('bags', player.bagId || 'bag_basic');
      const totalSlots = bag ? bag.slots : 10;
      const fillPct = (usedSlots / totalSlots) * 100;
      if (fillPct >= 90) steps += 2;
      else if (fillPct >= 70) steps += 1;
    }
    if (player && player.stats && A.Balance) {
      const speed = A.Balance.playerCombatStats(player).speed;
      if (speed >= 14) steps -= 1;
      else if (speed <= 7) steps += 1;
    }
    const T = (A.Balance && A.Balance.Travel) || { STEPS_MIN: 5, STEPS_MAX: 18 };
    return Math.max(T.STEPS_MIN, Math.min(T.STEPS_MAX, steps));
  }

  /** v3.3: el héroe de esta compu murió (la pantalla de muerte está por salir). */
  function heroDead() {
    const me = A.State.me ? A.State.me() : State().player;
    return !!(me && me.dead);
  }

  /** v3.167: limpia la lista de paradas que sigue (solo ids de regiones que existen). */
  function cleanRoute(route) {
    if (!Array.isArray(route)) return [];
    return route.filter((id) => typeof id === 'string' && A.Data.getById('regions', id)).slice(0, 40);
  }

  /**
   * v3.167: start(targetId, route?, leg?) · route = las paradas que siguen después de targetId.
   * Al llegar a cada parada, el viaje sigue solo hasta la última.
   */
  function start(targetId, route, leg) {
    if (heroDead()) return { ok: false, error: 'Tu aventura terminó.' };
    // v1.8.0: devolver el motivo real (nivel, items, ya viajando, sin camino)
    const check = canTravelToDetailed(targetId);
    if (!check.ok) {
      return { ok: false, error: check.error || 'No se puede viajar a esa región desde aquí.', locked: !!check.locked };
    }
    if (A.State.combat) return { ok: false, error: A.State.ui && A.State.ui.combatHidden === A.State.combat.id ? 'Tus compañeros todavía pelean: esperá a que terminen para irte.' : 'Estás en combate.' };
    const target = A.Data.getById('regions', targetId);
    if (!target) return { ok: false, error: 'Región inválida.' };

    // v1.6.2: pasos dinámicos según factores
    const totalSteps = calculateTravelSteps(target);
    const fromId = State().world.regionId;

    const rest = cleanRoute(route);
    const legNo = Math.max(1, Number(leg) || 1);
    State().traveling = {
      fromId,
      toId: targetId,
      totalSteps,
      currentStep: 0,
      events: [],
      completed: false,
    };
    if (rest.length) Object.assign(State().traveling, { route: rest, leg: legNo, legs: legNo + rest.length });
    State().persist();

    A.Bus.emit('travel:started', { fromId, toId: targetId, totalSteps });
    A.State.addChronicle({
      type: 'travel',
      text: `Partiste hacia ${target.name}. (${totalSteps} pasos estimados)`,
    });
    return { ok: true, traveling: State().traveling };
  }

  /**
   * Avanza un paso del viaje. Resuelve un evento.
   * Devuelve { ok: bool, traveling, event?, completed? }
   */
  function step() {
    const t = State().traveling;
    if (!t || t.completed) return { ok: false, error: 'No hay viaje activo.' };
    // v3.3: si moriste en el camino, el viaje no sigue
    if (heroDead()) return { ok: false, error: 'Tu aventura terminó.' };
    // v3.21: si hay alguien en el camino esperando que decidas, no se sigue
    if (pendingPeople()) return { ok: false, error: 'Primero decidí qué hacer con quien está en el camino.' };

    // v3.10: si diste la vuelta, cada paso te acerca al origen
    t.currentStep += t.back ? -1 : 1;
    const arrived = t.back ? t.currentStep <= 0 : t.currentStep >= t.totalSteps;

    // Consumir food por paso (v3.0: en grupo, cada uno come lo suyo)
    const group = A.Party && A.Party.combatHeroes ? A.Party.combatHeroes() : null;
    if (group && group.length > 1) {
      for (const h of group) A.State.withHero(h, () => A.State.consumeFoodForStep());
    } else {
      A.State.consumeFoodForStep();
    }

    // v1.6.2: Si murió de hambre o HP=0 mientras viajaba, MUERTE REAL.
    // No más teleport al pueblo. La crónica ya se generó por Survival.
    if (State().player.hp <= 0) {
      State().traveling = null;
      // El evento player:died-starvation o player:died ya se emitió por Survival.
      // Si el HP llegó a 0 sin estar en starvation, igual disparar muerte normal.
      if (A.Survival && A.Survival.getStatus().id === 'starving') {
        // Survival.deathByStarvation() ya disparó player:died-starvation
      } else {
        A.Bus.emit('player:died', { cause: 'travel-injury' });
      }
      return { ok: false, error: 'Caíste en el camino.', died: true };
    }

    // Si es el último paso, no resolvemos evento (paso final = llegar)
    let event = null;
    if (!arrived) {
      event = resolveEvent();
      if (event) {
        if (event.step == null) event.step = t.currentStep; // v3.21.1: el diario muestra en qué paso pasó
        t.events.push(event);
        A.Bus.emit('travel:event', { kind: event.kind, payload: event });
      }
    }

    A.Bus.emit('travel:step', { currentStep: t.currentStep, totalSteps: t.totalSteps });

    if (arrived && t.back) {
      backHome();
      return { ok: true, traveling: t, event, completed: true, returned: true };
    }
    if (arrived) {
      complete();
      return { ok: true, traveling: t, event, completed: true };
    }

    State().persist();
    return { ok: true, traveling: t, event };
  }

  function complete() {
    const t = State().traveling;
    if (!t) return;
    const fromId = t.fromId;
    const toId = t.toId;
    const route = cleanRoute(t.route);
    const leg = (Number(t.leg) || 1) + 1;
    t.completed = true;
    State().traveling = null;
    State().setRegion(toId);
    // v1.5.9: viajar avanza 2 unidades de tiempo
    if (A.Time) A.Time.advance(2, 'travel');
    A.Bus.emit('travel:completed', { fromId, toId, route });
    // v3.167: camino largo: al llegar a una parada se sigue solo hacia la próxima
    if (route.length) setTimeout(() => nextLeg(toId, route, leg), 0);
  }

  /** v3.167: arranca el tramo que sigue de un camino largo (sin volver a preguntar al grupo). */
  function nextLeg(atId, route, leg) {
    if (State().traveling || heroDead() || A.State.combat) return;
    if (!State().world || State().world.regionId !== atId) return;
    const here = A.Data.getById('regions', atId);
    const res = start(route[0], route.slice(1), leg);
    if (!res || !res.ok) {
      A.State.addChronicle({ type: 'travel', text: `Te quedaste en ${here ? here.name : 'esta parada'}: ${(res && res.error) || 'no se pudo seguir el camino.'}` });
      A.Bus.emit('view:changed');
    }
  }

  /** v3.167: en un camino largo, quedarse en la parada a la que vas ahora. */
  function stopAtNext() {
    const t = State().traveling;
    if (!t || t.completed || !t.route || !t.route.length) return { ok: false };
    delete t.route; delete t.leg; delete t.legs;
    State().persist();
    const dest = A.Data.getById('regions', t.toId);
    A.State.addChronicle({ type: 'travel', text: `Decidiste quedarte en ${dest ? dest.name : 'la próxima parada'}.` });
    A.Bus.emit('travel:step', { currentStep: t.currentStep, totalSteps: t.totalSteps, turned: true });
    return { ok: true };
  }

  /** v3.10: llegaste de vuelta al origen caminando. */
  function backHome() {
    const t = State().traveling;
    if (!t) return;
    const fromId = t.fromId;
    t.completed = true;
    State().traveling = null;
    if (A.Time) A.Time.advance(1, 'travel');
    State().persist();
    A.Bus.emit('travel:cancelled', { fromId, walked: true });
    const from = A.Data.getById('regions', fromId);
    A.State.addChronicle({ type: 'travel', text: `Volviste a ${from ? from.name : 'donde estabas'}.` });
  }

  /**
   * v3.10: dar la vuelta a mitad de camino (y volver a darla para seguir). En el paso 0, volver es inmediato.
   */
  function turnBack() {
    const t = State().traveling;
    if (!t || t.completed) return { ok: false, error: 'No hay viaje activo.' };
    if (pendingPeople()) return { ok: false, error: 'Primero decidí qué hacer con quien está en el camino.' };
    if (t.currentStep <= 0 && !t.back) { cancel(); return { ok: true, cancelled: true }; }
    t.back = !t.back;
    State().persist();
    const dest = A.Data.getById('regions', t.back ? t.fromId : t.toId);
    A.State.addChronicle({ type: 'travel', text: t.back ? `Diste la vuelta hacia ${dest ? dest.name : 'el origen'}.` : `Seguís hacia ${dest ? dest.name : 'el destino'}.` });
    A.Bus.emit('travel:step', { currentStep: t.currentStep, totalSteps: t.totalSteps, turned: true });
    return { ok: true, back: t.back };
  }

  /**
   * Cancela el viaje y vuelve al jugador a la región de origen.
   */
  function cancel() {
    const t = State().traveling;
    if (!t) return;
    const fromId = t.fromId;
    State().traveling = null;
    State().persist();
    A.Bus.emit('travel:cancelled', { fromId });
    A.State.addChronicle({ type: 'travel', text: 'Decidiste volver atrás.' });
  }

  // ---------- Resolución de eventos ----------

  function resolveEvent() {
    const target = A.Data.getById('regions', State().traveling.toId);
    const fromRegion = A.Data.getById('regions', State().traveling.fromId);
    const region = target || fromRegion;
    const isCombat = target && target.type === 'combat';
    // v3.9: pueblo sin peleas adentro, pero con criaturas en el camino (la Torre del Mago)
    const isRoad = target && target.type === 'road';

    // Primero probar eventos custom de la región (treasure/find/damage/heal)
    if (target && Array.isArray(target.events) && target.events.length > 0) {
      const customEvent = resolveRegionEvent(target);
      if (customEvent) return customEvent;
    }

    // v1.7.1: agregamos biome_loot al mix (hallazgos específicos del bioma)
    // v1.8.0: la chance de encuentro sale de Balance.Travel. Si el destino es seguro
    // pero venís de una zona peligrosa, los encuentros salen de la zona de origen.
    const fromCombat = fromRegion && (fromRegion.type === 'combat' || fromRegion.type === 'road');
    const TB = (A.Balance && A.Balance.Travel && A.Balance.Travel.CREATURE_CHANCE) || { combat: 0.28, safe: 0.06 };
    const creature = isCombat ? TB.combat : isRoad ? TB.combat * 0.8 : (fromCombat ? TB.combat * 0.6 : TB.safe);
    const rest = 1 - creature;
    const weights = (isCombat || isRoad)
      ? { nothing: rest * 0.44, minor_loot: rest * 0.12, biome_loot: rest * 0.20, creature, narrative: rest * 0.16, people: rest * 0.08 }
      : { nothing: rest * 0.42, minor_loot: rest * 0.11, biome_loot: rest * 0.16, creature, narrative: rest * 0.23, people: rest * 0.08 };
    // v3.21: gente en el camino (no dos seguidas en el mismo viaje)
    const tr = State().traveling;
    if (!A.Gente || (tr && (tr.events || []).some((e) => e.kind === 'people' && (tr.currentStep - (e.step || 0)) < 4))) weights.people = 0;

    const kind = A.Utils.weightedPick(weights);

    switch (kind) {
      case 'minor_loot': return resolveLoot(region);
      case 'biome_loot': return resolveBiomeLoot(region) || resolveLoot(region); // fallback si bioma no tiene pool
      case 'creature': return resolveCreature(region);
      case 'narrative': return resolveNarrative(region);
      case 'people': {
        const ev = A.Gente.make(region, { dangerous: isCombat || isRoad || fromCombat });
        if (ev) ev.step = tr ? tr.currentStep : 0;
        return ev;
      }
      case 'nothing':
      default: return null;
    }
  }

  /**
   * v1.7.1: Recursos específicos por bioma. Cada bioma tiene un pool de items
   * con peso de rareza propio.
   */
  const BIOME_LOOT_POOLS = {
    // v2.1: biomas nuevos
    hills: [
      { itemId: 'mineral_hierro',   weight: 30, qty: [1, 1], msg: 'Una piedra con vetas de hierro entre el pasto.' },
      { itemId: 'hierba_silvestre', weight: 40, qty: [1, 3], msg: 'Hierbas duras que crecen entre las grietas.' },
      { itemId: 'fragmento_cuarzo', weight: 20, qty: [1, 1], msg: 'Un cristal de cuarzo asoma de la tierra.' },
      { itemId: 'mat_pluma',        weight: 10, qty: [1, 2], msg: 'Plumas de arpía enganchadas en una roca.' },
    ],
    meadow: [
      { itemId: 'flor_silvestre',   weight: 40, qty: [1, 3], msg: 'Flores que crecen más altas que vos.' },
      { itemId: 'fragmento_hueso_antiguo', weight: 30, qty: [1, 1], msg: 'Un hueso gigante, del tamaño de un brazo.' },
      { itemId: 'espiga_dorada',    weight: 30, qty: [1, 4], msg: 'Espigas doradas que nadie cosechó.' },
      { itemId: 'hierba_vida',      weight: 4,  qty: [1, 1], msg: 'Entre las flores altas, una hoja dorada que late: una hierba de la vida.' },
    ],
    darkwood: [
      { itemId: 'mat_hongo_rojo',   weight: 35, qty: [1, 2], msg: 'Hongos rojos al pie de un árbol muerto.' },
      { itemId: 'mat_belladona',    weight: 25, qty: [1, 1], msg: 'Bayas negras que más vale no comer.' },
      { itemId: 'hierba_silvestre', weight: 25, qty: [1, 2], msg: 'Hierbas que crecen en la sombra.' },
      { itemId: 'mat_piel_lobo',    weight: 15, qty: [1, 1], msg: 'Un mechón de pelo de lobo enganchado en una rama.' },
      { itemId: 'mat_mandragora',   weight: 5,  qty: [1, 1], minTier: 6, msg: 'Una raíz con forma de hombrecito. Grita cuando la arrancás.' }, // v3.229: no salía en ningún lado
    ],
    dream: [
      { itemId: 'polvo_hada',       weight: 40, qty: [1, 2], msg: 'Polvo brillante que cae de las hojas.' },
      { itemId: 'flor_sueno',       weight: 30, qty: [1, 1], msg: 'Una flor pálida que se abre al verte.' },
      { itemId: 'cristal_mana',     weight: 15, qty: [1, 1], msg: 'Un cristal que zumba como una abeja.' },
      { itemId: 'hierba_silvestre', weight: 15, qty: [1, 2], msg: 'Hierbas con rocío que no se seca.' },
      { itemId: 'mat_flor_mana',    weight: 15, qty: [1, 1], msg: 'Pétalos azules que brillan donde la magia respira.' }, // v3.229
    ],
    grove: [
      { itemId: 'mat_hierba_curativa', weight: 50, qty: [1, 2], msg: 'Hierba curativa que los druidas dejan crecer.' },
      { itemId: 'flor_silvestre',      weight: 50, qty: [1, 2], msg: 'Flores alrededor de las piedras.' },
      { itemId: 'hierba_vida',         weight: 8,  qty: [1, 1], msg: 'Entre las raíces del roble, una hoja dorada que late. ¡Una hierba de la vida!' },
    ],
    pirate: [
      { itemId: 'ron_anejo',        weight: 30, qty: [1, 1], msg: 'Una botella de ron olvidada en un barril.' },
      { itemId: 'doblon',           weight: 20, qty: [1, 1], msg: 'Un doblón de oro entre las tablas del muelle.' },
      { itemId: 'cuerda',       weight: 50, qty: [1, 2], msg: 'Cuerda de barco en buen estado.' },
    ],
    gothic: [
      { itemId: 'rosa_carmesi',     weight: 40, qty: [1, 1], msg: 'Una flor carmesí sobre una reja.' },
      { itemId: 'moneda_antigua',   weight: 40, qty: [1, 2], msg: 'Monedas viejas con la cara de un conde.' },
      { itemId: 'vial_sangre',      weight: 20, qty: [1, 1], msg: 'Un vial sellado con lacre rojo.' },
    ],
    bloodwood: [
      { itemId: 'rosa_carmesi',     weight: 45, qty: [1, 2], msg: 'Flores carmesí que trepan sobre una tumba.' },
      { itemId: 'mat_hueso',        weight: 25, qty: [1, 2], msg: 'Huesos limpios entre las raíces.' },
      { itemId: 'mat_ala_murcielago', weight: 30, qty: [1, 1], msg: 'Un ala de murciélago enorme.' },
    ],
    forest: [
      { itemId: 'hierba_silvestre', weight: 40, qty: [1, 3], msg: 'Recogiste hierbas silvestres del suelo.' },
      { itemId: 'baya_negra',       weight: 35, qty: [1, 4], msg: 'Encontraste un arbusto con bayas negras maduras.' },
      { itemId: 'pluma_extraña',    weight: 8,  qty: [1, 1], msg: 'Una pluma de colores raros tirada en el camino.' },
      { itemId: 'hierba_vida',      weight: 3,  qty: [1, 1], msg: 'Una hoja dorada que late entre los helechos: una hierba de la vida.' },
      { itemId: 'mat_pluma',        weight: 17, qty: [1, 2], msg: 'Plumas comunes en el suelo.' },
    ],
    plains: [
      { itemId: 'espiga_dorada',  weight: 45, qty: [1, 5], msg: 'Tomaste espigas doradas de la pradera.' },
      { itemId: 'flor_silvestre', weight: 35, qty: [1, 2], msg: 'Recogiste flores silvestres del campo.' },
      { itemId: 'hierba_silvestre', weight: 20, qty: [1, 3], msg: 'Hierbas comunes al borde del camino.' },
    ],
    mountain: [
      { itemId: 'fragmento_cuarzo', weight: 40, qty: [1, 2], msg: 'Un fragmento de cuarzo entre las rocas.' },
      { itemId: 'mineral_hierro',   weight: 30, qty: [1, 2], msg: 'Vetas de hierro asomando entre la piedra.' },
      { itemId: 'mat_cuerno',       weight: 20, qty: [1, 1], msg: 'Un cuerno viejo tirado en un sendero.' },
      { itemId: 'gema_ignea',       weight: 10, qty: [1, 1], msg: '¡Una gema brillante incrustada en la roca!' },
    ],
    desert: [
      { itemId: 'cactus_carnoso',   weight: 40, qty: [1, 2], msg: 'Cortaste pulpa de un cactus seco.' },
      { itemId: 'sal_de_dunas',     weight: 30, qty: [1, 4], msg: 'Cristales de sal entre la arena.' },
      { itemId: 'aguja_escorpion',  weight: 20, qty: [1, 1], msg: 'Un escorpión muerto con la aguja intacta.' },
      { itemId: 'fragmento_hueso_antiguo', weight: 10, qty: [1, 1], msg: 'Huesos blanqueados de un viajero olvidado.' },
    ],
    swamp: [
      { itemId: 'hongo_pantanoso', weight: 45, qty: [1, 3], msg: 'Hongos creciendo sobre tronco podrido.' },
      { itemId: 'piel_anfibio',    weight: 25, qty: [1, 1], msg: 'Una rana enorme dejó su piel.' },
      { itemId: 'hierba_silvestre', weight: 20, qty: [1, 2], msg: 'Hierbas medicinales del pantano.' },
      { itemId: 'pocion_curacion_menor', weight: 10, qty: [1, 1], msg: 'Una poción olvidada en el barro.' },
      { itemId: 'mat_loto_negro',   weight: 6,  qty: [1, 1], minTier: 9, msg: 'Un loto negro flotando en agua que nadie tomaría.' }, // v3.229
    ],
    coast: [
      { itemId: 'concha_iridiscente', weight: 50, qty: [1, 3], msg: 'Conchas que cambian de color al sol.' },
      { itemId: 'perla_pequeña',      weight: 15, qty: [1, 1], msg: '¡Una perla pequeña entre las conchas!' },
      { itemId: 'sal_de_dunas',       weight: 25, qty: [1, 3], msg: 'Sal del mar cristalizada en las rocas.' },
      { itemId: 'moneda_antigua',     weight: 10, qty: [1, 1], msg: 'Una moneda oxidada que trajo la marea.' },
    ],
    sea: [
      { itemId: 'concha_iridiscente', weight: 40, qty: [1, 2], msg: 'El barco pasa sobre un banco de conchas.' },
      { itemId: 'perla_pequeña',      weight: 20, qty: [1, 1], msg: 'Tu red sube algo brillante: una perla.' },
      { itemId: 'mat_escama',         weight: 30, qty: [1, 4], msg: 'Escamas de pez quedan en cubierta.' }, // v3.80.2: antes mat_escama_pez, que no existía (nunca salía nada)
      { itemId: 'fragmento_runa',     weight: 10, qty: [1, 1], msg: 'Un fragmento tallado emerge entre las olas.' },
    ],
    cave: [
      { itemId: 'hongo_luminoso',   weight: 40, qty: [1, 2], msg: 'Hongos que iluminan tu camino.' },
      { itemId: 'fragmento_cuarzo', weight: 25, qty: [1, 2], msg: 'Cristales en el techo de la cueva.' },
      { itemId: 'mineral_hierro',   weight: 20, qty: [1, 2], msg: 'Una veta de hierro en la pared.' },
      { itemId: 'obsidiana',        weight: 15, qty: [1, 1], msg: 'Vidrio negro y liso brilla en la pared de la cueva.' },
      { itemId: 'moneda_antigua',   weight: 15, qty: [1, 1], msg: 'Una moneda en una grieta. ¿Quién la dejó?' },
      { itemId: 'mat_hongo_azul',   weight: 15, qty: [1, 2], minTier: 5, msg: 'Hongos azules que brillan en la oscuridad.' }, // v3.229
    ],
    crypt: [
      { itemId: 'moneda_antigua',          weight: 35, qty: [1, 2], msg: 'Monedas oxidadas entre los nichos.' },
      { itemId: 'fragmento_hueso_antiguo', weight: 30, qty: [1, 2], msg: 'Huesos tallados con símbolos antiguos.' },
      { itemId: 'reliquia_olvidada',       weight: 15, qty: [1, 1], msg: 'Una reliquia que nadie reclamó.' },
      { itemId: 'hongo_luminoso',          weight: 20, qty: [1, 1], msg: 'Un hongo creciendo entre piedras frías.' },
    ],
    graveyard: [
      { itemId: 'moneda_antigua',          weight: 40, qty: [1, 2], msg: 'Monedas dejadas como ofrenda.' },
      { itemId: 'fragmento_hueso_antiguo', weight: 30, qty: [1, 1], msg: 'Un hueso tallado a los pies de una tumba.' },
      { itemId: 'flor_silvestre',          weight: 20, qty: [1, 2], msg: 'Flores marchitas pero aún útiles.' },
      { itemId: 'reliquia_olvidada',       weight: 10, qty: [1, 1], msg: 'Algo metálico apartado entre las lápidas.' },
    ],
    volcano: [
      { itemId: 'obsidiana',        weight: 40, qty: [1, 2], msg: 'Fragmentos negros de vidrio volcánico.' },
      { itemId: 'fragmento_lava',   weight: 30, qty: [1, 1], msg: 'Lava endurecida, todavía tibia.' },
      { itemId: 'gema_ignea',       weight: 15, qty: [1, 1], msg: '¡Una gema ígnea brillando entre la piedra!' },
      { itemId: 'mineral_hierro',   weight: 15, qty: [1, 1], msg: 'Hierro fundido en formas raras.' },
      { itemId: 'mat_hierro_infernal', weight: 12, qty: [1, 1], minTier: 20, msg: 'Un trozo de hierro al rojo que subió por una grieta. Viene de muy abajo.' }, // v3.229: el crepúsculo y el eterno (23-25) lo piden
    ],
    hell: [
      { itemId: 'fragmento_lava',  weight: 35, qty: [1, 2], msg: 'El suelo escupe trozos de roca caliente.' },
      { itemId: 'gema_ignea',      weight: 25, qty: [1, 1], msg: 'Una gema ardiente entre cenizas.' },
      { itemId: 'obsidiana',       weight: 20, qty: [1, 2], msg: 'Obsidiana negra como tinta.' },
      { itemId: 'mat_cola_diablillo', weight: 20, qty: [1, 1], maxTier: 20, msg: 'Una cola arrancada en una pelea ajena.' },
      // v3.12: en el Infierno profundo (nivel 21 o más)
      { itemId: 'mat_hierro_infernal', weight: 20, qty: [1, 1], minTier: 21, msg: 'Un trozo de hierro al rojo, tirado entre las brasas. Todavía quema.' },
      { itemId: 'mat_esencia_pecado', weight: 20, qty: [1, 1], minTier: 21, msg: 'Un frasquito oscuro rodó hasta tus pies. Adentro algo se mueve.' },
    ],
    // v3.12: el Cielo y el Espacio
    sky: [
      { itemId: 'mat_pluma_angel', weight: 25, qty: [1, 1], msg: 'Una pluma blanca baja girando y se te posa en la mano.' },
      { itemId: 'mat_luz_sagrada', weight: 15, qty: [1, 1], msg: 'Un poco de luz quedó pegada a una nube. La guardás en un frasco.' },
      { itemId: 'cristal_mana',    weight: 30, qty: [1, 2], msg: 'Cristales de maná que crecen en las nubes como hongos.' },
      { itemId: 'polvo_arcano',    weight: 30, qty: [1, 3], msg: 'Polvo dorado que cae del cielo más alto.' },
    ],
    // v3.38: las tierras de las grietas
    jungle: [
      { itemId: 'mat_hueso_dino', weight: 35, qty: [1, 2], msg: 'Un hueso enorme medio tapado por los helechos.' },
      { itemId: 'huevo_dino', weight: 20, qty: [1, 1], msg: 'Un nido abandonado... casi. Te llevás un huevo y te vas rápido.' },
      { itemId: 'mat_ambar', weight: 8, qty: [1, 1], msg: 'Una gota de resina dorada en un tronco. Adentro hay un mosquito.' },
      { itemId: 'hierba_vida', weight: 37, qty: [1, 2], msg: 'Hierbas que acá crecen del tamaño de un árbol.' },
    ],
    // v3.81: la Isla Calavera (regiones con paisaje: 'isla')
    isla: [
      { itemId: 'mat_hueso_kaiju', weight: 35, qty: [1, 2], msg: 'Un hueso del tamaño de un remo, medio tapado por las raíces.' },
      { itemId: 'fruta_colosal', weight: 30, qty: [1, 1], msg: 'Una fruta del tamaño de una sandía se cae de un árbol y casi te aplasta.' },
      { itemId: 'mat_cristal_atomico', weight: 5, qty: [1, 1], msg: 'Una piedra azul que zumba, en el fondo de una huella gigante.' },
      { itemId: 'hierba_vida', weight: 30, qty: [1, 2], msg: 'Hierbas que acá crecen del tamaño de un árbol.' },
    ],
    // v3.192.0: El Otro Lado (regiones con paisaje: 'espejo')
    espejo: [
      { itemId: 'mat_azogue', weight: 35, qty: [1, 2], msg: 'Un charquito de plata en el camino. No se moja: rueda.' },
      { itemId: 'mat_lagrima_espejo', weight: 5, qty: [1, 1], msg: 'Una gota de vidrio perfecta, sola, arriba de una piedra.' },
      { itemId: 'torta_reves', weight: 20, qty: [1, 1], msg: 'Una torta del revés enfriándose en una ventana sin nadie atrás.' },
      { itemId: 'hierba_vida', weight: 40, qty: [1, 2], msg: 'Hierbas que crecen hacia abajo, colgando de una roca.' },
    ],
    machine: [
      { itemId: 'mat_chip', weight: 35, qty: [1, 2], msg: 'Un dron roto tirado en la calle. Le sacás lo que sirve.' },
      { itemId: 'mat_bateria', weight: 25, qty: [1, 1], msg: 'Una batería que todavía zumba, debajo de un auto quemado.' },
      { itemId: 'racion_futuro', weight: 30, qty: [1, 2], msg: 'Una caja de raciones en un negocio saqueado. Alguien se olvidó una.' },
      { itemId: 'mat_aleacion', weight: 10, qty: [1, 1], msg: 'Un pedazo de metal liviano que brilla raro.' },
    ],
    factory: [
      { itemId: 'mat_aleacion', weight: 30, qty: [1, 1], msg: 'Una plancha recién cortada que se cayó de la cinta.' },
      { itemId: 'mat_bateria', weight: 30, qty: [1, 1], msg: 'Baterías en fila, esperando un cuerpo. Te llevás una.' },
      { itemId: 'mat_circuito', weight: 40, qty: [1, 1], msg: 'Un circuito sin estrenar, todavía en su caja.' },
    ],
    space: [
      { itemId: 'mat_metal_estelar', weight: 25, qty: [1, 1], msg: 'Un pedazo de metal que no se parece a nada de tu mundo.' },
      { itemId: 'mat_cristal_astral', weight: 15, qty: [1, 1], msg: 'Un cristal con estrellas adentro, flotando a la altura de tu cara.' },
      { itemId: 'fragmento_cuarzo', weight: 30, qty: [1, 2], msg: 'Piedras de la luna rota, brillantes como vidrio.' },
      { itemId: 'cristal_mana',     weight: 30, qty: [1, 2], msg: 'Cristales de maná que zumban en la oscuridad.' },
    ],
    ruins: [
      { itemId: 'fragmento_runa',     weight: 35, qty: [1, 1], msg: 'Una runa rota entre los escombros.' },
      { itemId: 'reliquia_olvidada',  weight: 25, qty: [1, 1], msg: 'Una reliquia entre piedras caídas.' },
      { itemId: 'moneda_antigua',     weight: 30, qty: [1, 3], msg: 'Monedas viejas pegadas al barro seco.' },
      { itemId: 'fragmento_hueso_antiguo', weight: 10, qty: [1, 1], msg: 'Restos humanos entre las ruinas.' },
    ],
    arcane: [
      { itemId: 'cristal_mana',    weight: 40, qty: [1, 1], msg: 'Un cristal vibrante en el aire denso.' },
      { itemId: 'polvo_arcano',    weight: 35, qty: [1, 3], msg: 'Polvo plateado flotando sin caer.' },
      { itemId: 'fragmento_runa',  weight: 15, qty: [1, 1], msg: 'Una runa fresca grabada en piedra reciente.' },
      { itemId: 'gema_ignea',      weight: 10, qty: [1, 1], msg: 'Una gema con magia residual.' },
      { itemId: 'mat_flor_mana',    weight: 10, qty: [1, 1], minTier: 5, msg: 'Una flor de maná creció entre las piedras gastadas.' }, // v3.229
    ],
    lair: [
      { itemId: 'mat_escama_kobold', weight: 30, qty: [1, 3], msg: 'Escamas dispersas en el suelo.' },
      { itemId: 'fragmento_hueso_antiguo', weight: 25, qty: [1, 2], msg: 'Huesos de presas anteriores.' },
      { itemId: 'obsidiana',         weight: 20, qty: [1, 1], msg: 'Un trozo de obsidiana en una pila.' },
      { itemId: 'gema_ignea',        weight: 15, qty: [1, 1], msg: 'Una gema escondida en el nido.' },
      { itemId: 'reliquia_olvidada', weight: 10, qty: [1, 1], msg: 'Algo de un aventurero anterior.' },
    ],
    abyss: [
      { itemId: 'cristal_mana',   weight: 30, qty: [1, 1], msg: 'Un cristal flotando en la oscuridad.' },
      { itemId: 'polvo_arcano',   weight: 30, qty: [1, 2], msg: 'Polvo plateado que se asienta a tus pies.' },
      { itemId: 'fragmento_hueso_antiguo', weight: 20, qty: [1, 2], msg: 'Huesos antiguos que no pertenecen acá.' },
      { itemId: 'reliquia_olvidada', weight: 20, qty: [1, 1], msg: 'Algo metálico de un pasado lejano.' },
    ],
    village: [
      { itemId: 'pan',             weight: 40, qty: [1, 2], msg: 'Te regalan pan recién horneado.' },
      { itemId: 'queso',           weight: 30, qty: [1, 1], msg: 'Un quesero te ofrece una rebanada.' },
      { itemId: 'flor_silvestre',  weight: 15, qty: [1, 2], msg: 'Un niño te ofrece flores del jardín.' },
      { itemId: 'coin_copper',     weight: 15, qty: [3, 8], msg: 'Encontraste monedas tiradas en el mercado.' },
    ],
  };

  /**
   * v1.7.1: Resuelve un hallazgo específico del bioma.
   * Devuelve null si el bioma no tiene pool definido (cae a minor_loot regular).
   */
  /** v3.80.2: lo que se puede encontrar en el camino de una zona (lo usa el mapa para mostrarlo). */
  function biomeLootFor(region) {
    const biome = region ? region.paisaje || region.biome : 'plains'; // v3.81: paisaje propio (la Isla Calavera se ve como selva, pero no es la del Pasado)
    // v3.12: algunas cosas salen solo en las zonas de cierto nivel (el hierro infernal, en el Infierno profundo)
    const lvl = region && Array.isArray(region.tier) ? region.tier[0] : 1;
    return (BIOME_LOOT_POOLS[biome] || []).filter((e) => (!e.minTier || lvl >= e.minTier) && (!e.maxTier || lvl <= e.maxTier));
  }

  function resolveBiomeLoot(region, opts = {}) {
    const biome = region ? region.biome : 'plains';
    const pool = biomeLootFor(region);
    if (!pool || pool.length === 0) return null;

    // Pick weighted del pool
    const totalWeight = pool.reduce((sum, e) => sum + (e.weight || 1), 0);
    let r = Math.random() * totalWeight;
    let entry = pool[0];
    for (const e of pool) {
      r -= (e.weight || 1);
      if (r <= 0) { entry = e; break; }
    }

    // Validar que el item existe
    const itemData = A.Data.getById('items', entry.itemId);
    if (!itemData) return null;

    // Calcular cantidad
    const [qMin, qMax] = entry.qty || [1, 1];
    const qty = qMin + Math.floor(Math.random() * (qMax - qMin + 1));

    // v3.2: en grupo se reparte de a uno, por turnos (al explorar ya viene repartido: opts.solo)
    if (!opts.solo && inGroup()) {
      const got = giveItemsToGroup(entry.itemId, qty);
      if (!got.length) return { kind: 'narrative', icon: '', text: `Vieron ${itemData.name.toLowerCase()} en el camino, pero no le entra a nadie en la mochila.`, biome };
      // v3.3: cada uno encuentra lo suyo
      const all = got.length === travelers().length;
      return {
        kind: 'biome_loot', itemId: entry.itemId, itemName: itemData.name, icon: '', qty, biome,
        split: got.map((g) => ({ hid: A.State.hidOf(g.hero), name: g.hero.name, qty: g.qty })),
        text: `${entry.msg} (${itemData.name} ×${qty} ${all ? 'para cada uno' : `para ${got.map((g) => g.hero.name).join(' y ')}`})`,
      };
    }

    // Agregar al inventario
    const added = A.State.addItem(entry.itemId, qty);
    if (!added) {
      // Mochila llena: devolver mensaje informativo en vez de loot
      return {
        kind: 'narrative',
        icon: '🎒',
        text: `Viste ${itemData.name.toLowerCase()} en el camino pero tu mochila está llena.`,
        biome,
      };
    }

    return {
      kind: 'biome_loot',
      itemId: entry.itemId,
      itemName: itemData.name,
      icon: '',
      qty,
      biome,
      text: `${entry.msg} (${itemData.name} ×${qty})`,
    };
  }

  function resolveLoot(region) {
    // v1.8.0: monedas encontradas acordes al tier de la zona
    const tier = region && Array.isArray(region.tier) ? region.tier[0] : 1;
    const maxCoins = A.Balance ? Math.max(3, Math.round(A.Balance.Economy.coinBase(tier) * 2)) : 10;
    const amount = 1 + Math.floor(Math.random() * maxCoins);
    // v3.2: en grupo, cada uno su parte
    if (inGroup()) {
      const each = giveCoinsToGroup(amount);
      return { kind: 'minor_loot', amount: each, each: true, text: `Cada uno encuentra ${A.Currency.formatPrice(each)} en el camino.` };
    }
    A.Currency.add(amount);
    return {
      kind: 'minor_loot',
      amount,
      text: `Encontraste ${amount} de cobre en el camino.`,
    };
  }

  function resolveCreature(region) {
    const t = State().traveling;
    const target = A.Data.getById('regions', t.toId);
    // v1.8.0: si el destino es seguro, la criatura sale de la región de origen
    // v3.9: un pueblo "con criaturas en el camino" pone las suyas
    let sourceId = target && (target.type === 'combat' || target.type === 'road') ? t.toId : t.fromId;
    if (target && target.type === 'road' && !A.Data.enemiesInRegion(t.toId).length) sourceId = t.fromId;
    let group = A.Encounter.generate(sourceId);
    if (!group || group.length === 0) return null;
    // v3.3: en grupo ya vienen las que se suman por ser más: el cartel dice exactamente cuáles son
    if (A.Combat && A.Combat.prepareGroup) group = A.Combat.prepareGroup(group);

    // El primer enemigo del grupo determina el ícono y nombre principales
    const main = group[0];
    const groupDesc = A.Encounter.describeGroup(group);

    return {
      kind: 'creature',
      enemies: group,            // array de instancias listas para combate
      enemyId: main.id,          // legacy: id del primer enemigo (para domar etc.)
      enemyName: groupDesc,
      icon: main.icon,
      tameable: !!A.Data.getById('enemies', main.id)?.tameable,
      category: main.category,
      tier: main.tier,
      text: `Aparecieron en el camino: ${groupDesc}.`,
    };
  }

  function resolveNarrative(region) {
    const biome = region ? region.paisaje || region.biome : 'plains'; // v3.81
    // v1.6.9: narrativas por bioma expandidas (5+ por bioma) con icons y kinds variados
    const NARRATIVES = {
      // v2.1: biomas nuevos
      hills: [
        { text: 'El viento silba entre las lomas peladas.', icon: '' },
        { text: 'Humo de una fogata a lo lejos. Mejor no averiguar de quién.', icon: '' },
        { text: 'Una piedra rodó sola cuesta abajo. O casi sola.', icon: '' },
        { text: 'Desde lo alto se ve el camino que dejaste atrás.', icon: '' },
      ],
      meadow: [
        { text: 'El pasto te llega a la cintura y se mueve como el mar.', icon: '' },
        { text: 'Una costilla gigante sale de la tierra como un arco.', icon: '' },
        { text: 'Huellas enormes, más grandes que tu cuerpo entero.', icon: '' },
        { text: 'Un rebaño pasta tranquilo. Demasiado tranquilo.', icon: '' },
      ],
      darkwood: [
        { text: 'Los árboles se inclinan cuando pasás.', icon: '' },
        { text: 'Alguien susurra tu nombre. No hay nadie.', icon: '' },
        { text: 'Un aullido lejano, y después silencio.', icon: '' },
        { text: 'La luna no llega al suelo de este bosque.', icon: '' },
      ],
      dream: [
        { text: 'Las hojas brillan como si tuvieran luz propia.', icon: '' },
        { text: 'Una risa de hada se escucha y se apaga.', icon: '' },
        { text: 'Por un momento no sabés si estás despierto.', icon: '' },
        { text: 'Un ciervo de luz cruza el camino y se desvanece.', icon: '' },
      ],
      grove: [
        { text: 'Piedras antiguas marcan el camino al santuario.', icon: '' },
        { text: 'El aire huele a tierra mojada y a madera vieja.', icon: '' },
        { text: 'Un druida te saluda con la cabeza y sigue en silencio.', icon: '' },
      ],
      gothic: [
        { text: 'Torres negras recortadas contra la luna.', icon: '' },
        { text: 'Un carruaje pasa sin hacer ruido.', icon: '' },
        { text: 'Las ventanas tienen luz, pero nadie se asoma.', icon: '' },
        { text: 'Una campana da las doce. Otra vez.', icon: '' },
      ],
      pirate: [
        { text: 'Gritos, risas y vidrios rotos desde una taberna.', icon: '' },
        { text: 'Una bandera negra flamea en el mástil más alto.', icon: '' },
        { text: 'Huele a ron, a pescado y a pólvora.', icon: '' },
      ],
      bloodwood: [
        { text: 'Rosales rojos trepan sobre lápidas de mármol.', icon: '' },
        { text: 'Un murciélago enorme te pasa rozando.', icon: '' },
        { text: 'El rocío de las hojas es rojo.', icon: '' },
        { text: 'Una risa elegante se escucha entre los árboles.', icon: '' },
      ],
      forest: [
        { text: 'El viento mueve las copas y nada se mueve abajo.', icon: '🍃' },
        { text: 'Encontrás huellas frescas, no humanas.', icon: '🐾' },
        { text: 'Una rama cruje a tu derecha. Cuando mirás, no hay nada.', icon: '🌳' },
        { text: 'Bayas raras crecen entre las raíces. Ninguna tiene nombre conocido.', icon: '🍒' },
        { text: 'Pájaros que callan al pasar. Vuelven a cantar cuando ya estás lejos.', icon: '🐦' },
      ],
      plains: [
        { text: 'El camino se extiende vacío hasta el horizonte.', icon: '🌾' },
        { text: 'Ves el polvo de un jinete a lo lejos. Ya no está cuando mirás de nuevo.', icon: '💨' },
        { text: 'Una piedra marcada con runas. Las runas no significan nada que entiendas.', icon: '🪨' },
        { text: 'El sol pega fuerte. El silencio también.', icon: '☀️' },
        { text: 'Encontrás un pañuelo abandonado. Nadie lo reclama.', icon: '🧣' },
      ],
      graveyard: [
        { text: 'El aire huele a tierra removida.', icon: '⚰️' },
        { text: 'Una vela apagada sobre una lápida sin nombre.', icon: '🕯️' },
        { text: 'Las flores marchitas tienen los pétalos hacia adentro. No es natural.', icon: '🥀' },
        { text: 'Pasos detrás tuyo. Te detenés. Los pasos también.', icon: '👻' },
        { text: 'Un nombre tachado en una piedra. Casi parece el tuyo.', icon: '✒️' },
      ],
      swamp: [
        { text: 'Burbujas suben sin razón a la superficie del agua.', icon: '💧' },
        { text: 'El barro guarda tus pisadas más profundo de lo que debería.', icon: '🦶' },
        { text: 'Algo se mueve bajo la superficie. Cuando mirás, no hay nada.', icon: '🐊' },
        { text: 'El olor a podrido viene en oleadas, después se va, después vuelve.', icon: '🍂' },
        { text: 'Mosquitos te ignoran. Algo más los está atrayendo.', icon: '🦟' },
      ],
      coast: [
        { text: 'Una gaviota grita y vuelve a callar.', icon: '🌊' },
        { text: 'Olor a sal y madera mojada.', icon: '🌬️' },
        { text: 'Las olas dejan algo brillante. Cuando te acercás, ya no está.', icon: '✨' },
        { text: 'Una botella sin mensaje, llena de arena.', icon: '🍾' },
        { text: 'Restos de un naufragio que el mar trajo de vuelta.', icon: '⚓' },
      ],
      mountain: [
        { text: 'El eco de algo cayendo, lejos.', icon: '⛰️' },
        { text: 'Encontrás una bota gastada. Solo una.', icon: '🥾' },
        { text: 'El aire se vuelve fino. Pensás dos veces lo que pensás.', icon: '🌬️' },
        { text: 'Un pico nevado refleja el sol como un cristal.', icon: '🏔️' },
        { text: 'Una avalancha distante. No te llega.', icon: '🌨️' },
      ],
      desert: [
        { text: 'La arena se mueve aunque no haya viento.', icon: '🏜️' },
        { text: 'Una sombra cruza el sol.', icon: '☀️' },
        { text: 'Huesos blanqueados de una criatura que no reconocés.', icon: '🦴' },
        { text: 'El espejismo de una ciudad. Parpadeás y desaparece.', icon: '🌫️' },
        { text: 'Una caravana abandonada. Las huellas terminan en seco.', icon: '🐪' },
      ],
      cave: [
        { text: 'El silencio adentro pesa más que afuera.', icon: '🕳️' },
        { text: 'Sentís una corriente de aire que no debería estar ahí.', icon: '💨' },
        { text: 'Goteo lento desde algún lugar arriba. No ves de dónde.', icon: '💧' },
        { text: 'Tu antorcha tiembla, pero no hay viento.', icon: '🔥' },
        { text: 'Pinturas en las paredes. Los dibujos te miran.', icon: '🎨' },
      ],
      ruins: [
        { text: 'Una pared se sostiene como si la sostuvieran adentro.', icon: '🏛️' },
        { text: 'Hay tallados que ya no se entienden.', icon: '📜' },
        { text: 'Un altar caído pero limpio. Alguien lo cuida.', icon: '⚱️' },
        { text: 'Pasos antiguos en el polvo. Recientes.', icon: '👣' },
        { text: 'Un eco de palabras en una lengua muerta.', icon: '🗣️' },
      ],
      crypt: [
        { text: 'Tus pasos suenan más fuerte de lo que deberían.', icon: '🪦' },
        { text: 'Algo se cierra a tus espaldas. Cuando girás, está abierto.', icon: '🚪' },
        { text: 'Polvo flotando en haces de luz que no tienen origen.', icon: '✨' },
        { text: 'Una placa metálica con tu nombre grabado. La fecha está en blanco.', icon: '🪙' },
        { text: 'El frío sube por las piedras hasta tus piernas.', icon: '❄️' },
      ],
      sea: [
        { text: 'El barco cruje contra una ola que no estaba.', icon: '⛵' },
        { text: 'Un canto lejano. Te tapás los oídos.', icon: '🎶' },
        { text: 'Una sombra enorme bajo el casco. Después nada.', icon: '🐋' },
        { text: 'El horizonte se inclina, pero nadie más lo nota.', icon: '🌊' },
        { text: 'Estrellas que no existen en ninguna carta.', icon: '⭐' },
      ],
      volcano: [
        { text: 'La piedra está caliente al tacto.', icon: '🌋' },
        { text: 'El humo sube en columnas que parecen mirar.', icon: '💨' },
        { text: 'El suelo vibra cada tanto. Acompasado.', icon: '🪨' },
        { text: 'Una flor crece sobre lava enfriada. No debería.', icon: '🌺' },
        { text: 'El aire huele a azufre y a algo vivo.', icon: '🔥' },
      ],
      // v3.12: el Cielo y el Espacio
      sky: [
        { text: 'Las nubes son firmes como el suelo. Igual mirás dónde pisás.', icon: '' },
        { text: 'Una música suena lejos. No hay nadie tocando.', icon: '' },
        { text: 'La luz no hace sombra. Te sentís observado.', icon: '' },
        { text: 'Una pluma blanca baja girando y se apaga antes de tocar el suelo.', icon: '' },
      ],
      // v3.38: las tierras de las grietas
      jungle: [
        { text: 'Un rugido lejos. Todos los pájaros se callan a la vez.', icon: '' },
        { text: 'Una pisada en el barro, más grande que tu cama.', icon: '' },
        { text: 'Un mosquito del tamaño de tu mano. Mejor que no pique.', icon: '' },
        { text: 'Hay dos lunas en el cielo. Una se va a caer dentro de un millón de años.', icon: '' },
      ],
      // v3.81: la Isla Calavera
      isla: [
        { text: 'Algo se golpea el pecho allá en la montaña. Suena como un tambor de guerra.', icon: '' },
        { text: 'Una huella en el barro donde entra una casa entera. Está fresca.', icon: '' },
        { text: 'Los árboles se mueven a lo lejos, como si algo enorme caminara entre ellos.', icon: '' },
        { text: 'Una luz azul se prende un momento en el mar, y se apaga.', icon: '' },
      ],
      // v3.192.0: El Otro Lado
      espejo: [
        { text: 'Tu sombra se queda quieta un segundo después de que frenás.', icon: '' },
        { text: 'Un cartel dice "ODANIREP" y tardás un rato en darte cuenta de que dice al revés.', icon: '' },
        { text: 'En un charco te ves saludando. Vos no saludaste.', icon: '' },
        { text: 'Las hojas caen para arriba y se pegan al cielo.', icon: '' },
      ],
      machine: [
        { text: 'Un cartel de luz parpadea con una palabra que no entendés.', icon: '' },
        { text: 'Una luz roja te sigue desde lo alto de un edificio.', icon: '' },
        { text: 'Un auto sin ruedas, con una planta saliendo del volante.', icon: '' },
        { text: 'Un zumbido pasa por arriba. Te quedás quieto hasta que se va.', icon: '' },
      ],
      factory: [
        { text: 'Las cintas no paran nunca. Llevan brazos, piernas, cabezas.', icon: '' },
        { text: 'Una chispa te pasa al lado de la cara.', icon: '' },
        { text: 'Un robot a medio hacer te sigue con la mirada.', icon: '' },
      ],
      portal: [
        { text: 'El aire se dobla como el agua. Por un segundo te ves a vos mismo, más viejo.', icon: '' },
        { text: 'Del otro lado de la grieta, alguien grita tu nombre. Nadie te conoce ahí.', icon: '' },
      ],
      space: [
        { text: 'No hay aire, pero respirás. Mejor no preguntar cómo.', icon: '' },
        { text: 'El mundo se ve allá abajo, chiquito y azul.', icon: '' },
        { text: 'Una luz cruza el cielo negro y frena de golpe.', icon: '' },
        { text: 'Un zumbido viene de todos lados a la vez.', icon: '' },
      ],
      hell: [
        { text: 'Algo recuerda tu nombre antes de que lo digas.', icon: '👁️' },
        { text: 'El cielo rojo no cambia. Te empieza a doler.', icon: '🩸' },
        { text: 'Una voz pregunta cosas que vos no querés responder.', icon: '🗣️' },
        { text: 'Los recuerdos buenos se sienten lejos. Los malos, cerca.', icon: '💀' },
        { text: 'Algo te toca el hombro. No hay nadie.', icon: '🤚' },
      ],
      lair: [
        { text: 'Cáscaras del tamaño de un escudo.', icon: '🥚' },
        { text: 'Marcas de garras en piedra dura.', icon: '🐾' },
        { text: 'Calor en el aire. Algo respira cerca.', icon: '🐲' },
        { text: 'Un montículo de huesos limpios. Demasiado limpios.', icon: '🦴' },
        { text: 'El olor a metal viejo y a algo dulce.', icon: '⚒️' },
      ],
      abyss: [
        { text: 'La oscuridad responde cuando la mirás.', icon: '🕳️' },
        { text: 'Una luz lejana abajo. Te alejás.', icon: '💡' },
        { text: 'El piso parece sólido. La sensación de caer no se va.', icon: '⬇️' },
        { text: 'Tu sombra se queda atrás un instante.', icon: '🌑' },
      ],
      arcane: [
        { text: 'El aire vibra. Tu piel también.', icon: '✨' },
        { text: 'Sentís el zumbido del maná, aunque no lo invoques.', icon: '🔮' },
        { text: 'Glifos flotantes que se apagan al pasar.', icon: '📜' },
        { text: 'El tiempo se siente lento. Después rápido. Después raro.', icon: '⏳' },
      ],
      village: [
        { text: 'Niños riendo en alguna calle.', icon: '👦' },
        { text: 'Pan recién horneado en el aire.', icon: '🍞' },
        { text: 'Un mercader te saluda con una inclinación cortés.', icon: '🧑‍🌾' },
        { text: 'Música suave desde una taberna cercana.', icon: '🎵' },
        { text: 'Un perro te sigue unos pasos y vuelve a su casa.', icon: '🐕' },
      ],
    };
    const list = NARRATIVES[biome] || NARRATIVES.plains;
    const choice = A.Utils.randomOf(list);
    const text = typeof choice === 'string' ? choice : choice.text;
    const icon = '';
    return { kind: 'narrative', text, icon, biome };
  }

  /**
   * Resuelve un evento específico de la región (definido en region.events).
   * Devuelve { kind, text, ... } o null si no aplica.
   */
  function resolveRegionEvent(region) {
    if (!region || !Array.isArray(region.events) || region.events.length === 0) return null;
    // Cada evento tiene su chance. Probar cada uno; si pega, ejecutar.
    for (const ev of region.events) {
      if (Math.random() * 100 < (ev.chance || 0)) {
        return executeRegionEvent(ev);
      }
    }
    return null;
  }

  function executeRegionEvent(ev) {
    const type = ev.type;
    const group = inGroup();
    if (type === 'treasure') {
      const amount = A.Utils.rollDice(ev.amount || '1d10');
      // v3.2: en grupo, cada uno su parte
      if (group) {
        const each = giveCoinsToGroup(amount);
        return { kind: 'minor_loot', amount: each, each: true, text: `Cada uno encuentra ${A.Currency.formatPrice(each)} escondidos.` };
      }
      A.Currency.add(amount);
      return {
        kind: 'minor_loot',
        amount,
        text: `Encontraste ${A.Currency.formatPrice(amount)} escondidos.`,
      };
    }
    if (type === 'find' && ev.reward) {
      const item = A.Data.getById('items', ev.reward) ||
                   A.Data.getById('weapons', ev.reward) ||
                   A.Data.getById('armors', ev.reward);
      if (!item) return null;
      if (group) {
        const got = giveItemsToGroup(ev.reward, 1);
        if (got.length) return { kind: 'find', text: `Encontraron: ${item.name}, uno para ${got.length === travelers().length ? 'cada uno' : got.map((g) => g.hero.name).join(' y ')}.`, reward: ev.reward };
        return { kind: 'narrative', text: `Encontraron algo (${item.name}) pero no le entra a nadie en la mochila.` };
      }
      const ok = A.State.addItem(ev.reward, 1);
      if (ok) return { kind: 'find', text: `Encontraste: ${item.name}.`, reward: ev.reward };
      return { kind: 'narrative', text: `Encontraste algo (${item.name}) pero no entró en la mochila.` };
    }
    if (type === 'damage') {
      // v3.3: las trampas del camino pueden matar (ver A.Death)
      const hurt = (h, dmg, flavor) => {
        const hit = () => A.State.withHero(h, () => A.State.damagePlayer(dmg));
        // v3.25.2: con cuánta vida venías (sale en la pantalla de muerte)
        if (A.Death) A.Death.during('trap', { text: `${flavor}. No volviste a levantarte.`, hpBefore: h.hp, maxHpBefore: h.maxHp }, hit); else hit();
      };
      if (group) {
        // v3.3: no a todos: a algunos al azar
        const flavor = ev.effect || 'Algo los lastimó';
        const hits = unluckyTravelers().map((h) => {
          const dmg = trapDmg(h, A.Utils.rollDice(ev.amount || '1d4'));
          if (dmg > 0) hurt(h, dmg, ev.effect || 'Algo te lastimó');
          return { hero: h, dmg, dead: !!h.dead };
        });
        const dead = hits.filter((x) => x.dead).map((x) => x.hero.name);
        return {
          kind: 'event_damage',
          text: `${flavor}. ${hits.length > 1 ? 'Les toca a' : 'Le toca a'} ${hits.map((x) => `${x.hero.name} (-${x.dmg})`).join(', ')}.${dead.length ? ` ${dead.length > 1 ? `${dead.slice(0, -1).join(', ')} y ${dead[dead.length - 1]}` : dead[0]} no se ${dead.length > 1 ? 'levantan' : 'levanta'} más.` : ''}`,
          dmg: Math.max(0, ...hits.map((x) => x.dmg)),
          group: true,
        };
      }
      const p = State().player;
      const dmg = trapDmg(p, A.Utils.rollDice(ev.amount || '1d4'));
      const flavor = ev.effect || 'Algo te lastimó';
      if (dmg > 0) hurt(p, dmg, flavor);
      const low = p.hp > 0 && p.hp <= Math.max(3, Math.round(p.maxHp * 0.3)) ? ' Te queda poca vida: otra trampa te puede matar. Descansá o tomá una poción.' : '';
      return { kind: 'event_damage', text: `${flavor}. -${dmg} de salud.${p.hp <= 0 ? ' No volviste a levantarte.' : low}`, dmg };
    }
    if (type === 'heal') {
      if (group) {
        const got = travelers().map((h) => {
          const before = h.hp;
          A.State.withHero(h, () => A.State.healHp(A.Utils.rollDice(ev.amount || '1d6')));
          return { hero: h, amount: h.hp - before };
        });
        return { kind: 'event_heal', text: `Algo los reconfortó: ${got.map((x) => `${x.hero.name} +${x.amount}`).join(', ')} de salud.`, amount: Math.max(0, ...got.map((x) => x.amount)), group: true };
      }
      const amount = A.Utils.rollDice(ev.amount || '1d6');
      A.State.healHp(amount);
      return { kind: 'event_heal', text: `Algo te reconfortó. +${amount} de salud.`, amount };
    }
    return null;
  }

  // ---------- Helpers ----------

  function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }
  // v3.25.2: lo que saca una trampa del camino (con vida de sobra no te mata: te deja en 1)
  function trapDmg(h, roll) {
    if (A.Death && A.Death.trapDamage) return A.Death.trapDamage(h, roll);
    return Math.max(0, Math.min(roll, h.hp || 0));
  }
  function State() { return A.State; }

  // ---------- v3.2: en grupo lo que se encuentra se reparte ----------

  /** Los que viajan juntos (en solitario, vos). */
  function travelers() {
    const g = A.Party && A.Party.combatHeroes ? A.Party.combatHeroes() : null;
    return g && g.length > 1 ? g : [State().player];
  }
  function inGroup() { return travelers().length > 1; }

  /** v3.3: un hallazgo en grupo: cada uno encuentra lo suyo (al que no le entra, se queda sin). Devuelve [{ hero, qty }]. */
  function giveItemsToGroup(itemId, qty) {
    const out = [];
    for (const h of travelers()) {
      if (A.State.withHero(h, () => A.State.addItem(itemId, qty))) out.push({ hero: h, qty });
    }
    return out;
  }

  /** v3.3: monedas en grupo: cada uno se lleva lo mismo que si viajara solo. */
  function giveCoinsToGroup(total) {
    for (const h of travelers()) A.State.withHero(h, () => A.Currency.add(total));
    return total;
  }

  /** v3.3: lo malo del camino le toca a uno al azar seguro y a cada uno de los demás con la mitad de chance. */
  function unluckyTravelers() {
    if (A.Explore && A.Explore.unlucky) return A.Explore.unlucky(travelers());
    return travelers();
  }

  // ============================================================
  // v3.11.1: lo que aparece en el camino, en grupo lo deciden todos (como las escenas).
  //   Cada uno vota Pelear, Evitar o Domar (si puede). Si votan lo mismo, se hace; si no,
  //   gana lo más votado, y si empatan cada uno de los empatados tira un D20 (gana el más alto).
  //   Evitar lo intenta el que tiene más chance de los que lo votaron; domar, igual.
  //   Solo (o el que viaja sin el grupo): como siempre, se hace enseguida.
  // ============================================================

  const ROAD_LABEL = { fight: 'pelear', avoid: 'evitar', tame: 'domar' };

  /** Lo que apareció en el camino y todavía no se resolvió (o null). */
  function pendingCreature() {
    const t = State().traveling;
    if (!t || t.completed || !Array.isArray(t.events)) return null;
    const last = t.events[t.events.length - 1];
    return last && last.kind === 'creature' && !last.resolved ? last : null;
  }

  /**
   * v1.6.4 (antes en la vista): dificultad de evitar un encuentro para el héroe del turno.
   * { dc, speedBonus, chancePct }: D20 + velocidad/4 contra 8-18 según el peligro.
   */
  function avoidOdds(event) {
    const p = State().player;
    if (!p) return { dc: 10, speedBonus: 0, chancePct: 50 };
    const enemies = (event && Array.isArray(event.enemies) && event.enemies.length > 0)
      ? event.enemies
      : (event && event.enemyId ? [{ tier: (A.Data.getById('enemies', event.enemyId) || {}).tier || 1 }] : []);
    const maxTier = enemies.reduce((acc, e) => Math.max(acc, e.tier || 1), 1);
    let dc = 8 + Math.min(10, maxTier - 1);
    if (enemies.length > 1) dc += (enemies.length - 1) * 2; // más enemigos, más difícil
    if (A.Survival) {
      const status = A.Survival.getStatus();
      if (status.id === 'weak') dc += 1;
      if (status.id === 'starving') dc += 2;
    }
    if (A.Time && A.Time.isNight()) dc += 1;
    // v2.4: la velocidad real (el peso del equipo frena)
    const speed = (A.Balance && A.Balance.playerCombatStats ? A.Balance.playerCombatStats(p).speed : (p.stats && p.stats.speed)) || 10;
    const speedBonus = Math.floor(speed / 4);
    const need = Math.max(1, dc - speedBonus);
    const chancePct = Math.round((Math.max(0, Math.min(20, 21 - need)) / 20) * 100);
    return { dc, speedBonus, chancePct };
  }
  function rollAvoid(event) {
    const odds = avoidOdds(event);
    const roll = 1 + Math.floor(Math.random() * 20);
    const total = roll + odds.speedBonus;
    return { roll, speedBonus: odds.speedBonus, total, dc: odds.dc, success: total >= odds.dc };
  }

  /**
   * Lo que puede elegir el héroe del turno: pelear y evitar siempre; domar si es una sola
   * criatura domable y no tiene mascota (en grupo, además, tiene que tener lo que se pide).
   */
  function roadOptions(ev, group = inGroup()) {
    const out = ['fight', 'avoid'];
    if (!ev || (ev.enemies || []).length > 1 || !A.Tame) return out;
    const enemy = A.Data.getById('enemies', ev.enemyId);
    if (!enemy || !enemy.tameable || State().player.pet) return out;
    const c = A.Tame.canTame(enemy.id);
    if (c.ok || (!group && c.reason === 'missing-item')) out.push('tame');
    return out;
  }

  function heroName(hid) { const h = State().heroById ? State().heroById(hid) : null; return (h && h.name) || 'Tu compañero'; }
  function namesY(list) { return list.length <= 1 ? list.join('') : `${list.slice(0, -1).join(', ')} y ${list[list.length - 1]}`; }

  /** Elegir qué hacer con lo que apareció (en grupo: votar). opts.force: decidir con los votos que hay. */
  function decide(choice, opts = {}) {
    const ev = pendingCreature();
    if (!ev) return { ok: false, error: 'No hay nada que decidir.' };
    if (A.State.combat && !A.State.combat.result) return { ok: false, error: 'Primero terminen la pelea.' };
    const heroes = travelers();
    const group = heroes.length > 1;
    if (!ROAD_LABEL[choice] || !roadOptions(ev, group).includes(choice)) return { ok: false, error: 'Eso no se puede ahora.' };
    if (!group) return doRoad(ev, choice, State().player, '');
    const hid = State().hidOf(State().player);
    ev.voters = heroes.map((h) => State().hidOf(h));
    ev.votes = Object.assign({}, ev.votes || {}, { [hid]: choice });
    ev.votedAt = Object.assign({}, ev.votedAt || {}, { [hid]: Date.now() });
    const all = ev.voters.every((h) => ev.votes[h]);
    if (!all && !opts.force) {
      State().persist();
      A.Bus.emit('travel:step', { voted: true });
      return { ok: true, voted: true };
    }
    return resolveRoad(ev, heroes);
  }

  /** Cuenta los votos y hace lo que ganó. */
  function resolveRoad(ev, heroes) {
    const S = State();
    const ids = heroes.map((h) => S.hidOf(h)).filter((h) => ev.votes && ev.votes[h]);
    if (!ids.length) return { ok: false };
    const picks = ids.map((h) => ev.votes[h]);
    const agreed = picks.every((x) => x === picks[0]);
    const count = {};
    for (const x of picks) count[x] = (count[x] || 0) + 1;
    const top = Math.max(...Object.values(count));
    const best = Object.keys(count).filter((k) => count[k] === top);
    let choice = best[0];
    let rolls = null;
    if (best.length > 1) {
      // empate: un D20 cada uno de los que votaron las empatadas (si empatan arriba, se vuelve a tirar)
      const rollers = ids.filter((h) => best.includes(ev.votes[h]));
      const d = {};
      for (let k = 0; k < 6; k++) {
        for (const h of rollers) d[h] = 1 + Math.floor(Math.random() * 20);
        const hi = Math.max(...rollers.map((h) => d[h]));
        if (rollers.filter((h) => d[h] === hi).length === 1) break;
      }
      const winner = rollers.slice().sort((a, b) => d[b] - d[a])[0];
      choice = ev.votes[winner];
      rolls = rollers.map((h) => ({ hid: h, name: heroName(h), d: d[h], choice: ev.votes[h] }));
    }
    // lo hace el que tiene más chance de los que lo votaron
    const backers = ids.filter((h) => ev.votes[h] === choice).map((h) => S.heroById(h)).filter(Boolean);
    const chanceOf = (h) => S.withHero(h, () => {
      if (choice === 'avoid') return avoidOdds(ev).chancePct;
      if (choice === 'tame') { const c = A.Tame.canTame(ev.enemyId); return c.ok ? c.chance : -1; }
      return 0;
    });
    let actor = backers[0] || S.me();
    for (const h of backers) if (chanceOf(h) > chanceOf(actor)) actor = h;
    ev.vote = {
      agreed, majority: !agreed && best.length === 1, choice, label: ROAD_LABEL[choice],
      by: S.hidOf(actor), byName: actor.name,
      votes: ids.map((h) => ({ hid: h, name: heroName(h), choice: ev.votes[h], label: ROAD_LABEL[ev.votes[h]] })),
      rolls,
    };
    let summary;
    if (agreed) summary = `${heroes.length === 2 ? 'Los dos' : 'Todos'} votaron ${ROAD_LABEL[choice]}.`;
    else if (!rolls) summary = `Ganó ${ROAD_LABEL[choice]} (${count[choice]} votos contra ${ids.length - count[choice]}).`;
    else summary = `Votaron distinto: ${namesY(rolls.map((r) => `${r.name} sacó ${r.d}`))}. Ganó ${ROAD_LABEL[choice]}.`;
    ev.voteText = summary;
    return doRoad(ev, choice, actor, summary);
  }

  /** Lo que se decidió: pelear, evitar o domar (actor: el que lo intenta). */
  function doRoad(ev, choice, actor, summary) {
    const S = State();
    const group = inGroup();
    const pre = summary ? `${summary} ` : '';
    const name = ev.enemyName || 'la criatura';
    const toAll = (text) => { for (const h of travelers()) S.withHero(h, () => S.addChronicle({ type: 'travel', text })); };
    const fight = (ambush) => S.withHero(S.me(), () => {
      const o = { fromTravel: true };
      if (ambush) o.ambush = true;
      if (Array.isArray(ev.enemies) && ev.enemies.length > 0) o.enemies = ev.enemies; else o.enemyId = ev.enemyId;
      A.Combat.start(o);
      return { ok: true, fight: true };
    });
    if (choice === 'fight') {
      ev.resolved = true;
      ev.text = group ? `${pre}Pelearon contra ${name}.` : `Peleaste contra ${name}.`;
      S.persist();
      return fight(false);
    }
    if (choice === 'avoid') {
      const r = S.withHero(actor, () => rollAvoid(ev));
      const dice = `dado ${r.roll}+${r.speedBonus} contra ${r.dc}`;
      ev.resolved = true;
      if (r.success) {
        ev.text = group ? `${pre}${actor.name} los guio y pasaron sin que los vieran.` : `Esquivaste a ${name}.`;
        if (group) toAll(`${pre}${actor.name} los guio y esquivaron a ${name} sin que los vieran (${dice}).`);
        else S.addChronicle({ type: 'travel', text: `Esquivaste a ${name} sin que te vieran (${dice}).` });
        S.persist();
        S.withHero(S.me(), () => step());
        return { ok: true, avoided: true, roll: r };
      }
      ev.text = group ? `${pre}Los vieron al intentar esquivar a ${name}.` : `Te detectaron al intentar evitar a ${name}.`;
      if (group) toAll(`${pre}Quisieron esquivar a ${name} detrás de ${actor.name}, pero los vieron (${dice}). Atacan primero.`);
      else S.addChronicle({ type: 'travel', text: `Quisiste esquivar a ${name}, pero te vieron (${dice}). Te atacan primero.` });
      S.persist();
      return Object.assign(fight(true), { avoided: false, roll: r });
    }
    if (choice === 'tame') {
      // solo: la pantalla de domar (con su tirada); en grupo lo intenta el que tiene más chance
      if (!group) { S.openModal('tame', { enemyId: ev.enemyId, fromTravel: true }); return { ok: true, modal: true }; }
      const res = S.withHero(actor, () => A.Tame.attempt(ev.enemyId));
      ev.resolved = true;
      ev.text = res && res.success
        ? `${pre}${actor.name} domó a ${name}: ahora es su mascota.`
        : `${pre}${name} no se dejó domar por ${actor.name} y se fue.`;
      S.persist();
      S.withHero(S.me(), () => step());
      return { ok: true, tame: res };
    }
    return { ok: false };
  }

  // ---------- v3.21: gente en el camino ----------

  /** Quien está en el camino esperando que decidas (o null). */
  function pendingPeople() {
    const t = State().traveling;
    if (!t || t.completed || !Array.isArray(t.events)) return null;
    const last = t.events[t.events.length - 1];
    return last && last.kind === 'people' && !last.resolved ? last : null;
  }

  /** Elegir qué hacer con quien está en el camino (en grupo, elige el que toca: paga o da él). */
  function meet(choice) {
    const ev = pendingPeople();
    if (!ev || !A.Gente) return { ok: false, error: 'No hay nadie en el camino.' };
    if (A.State.combat && !A.State.combat.result) return { ok: false, error: 'Primero terminen la pelea.' };
    const S = State();
    const r = A.Gente.act(ev, choice);
    if (!r.ok) return r;
    // en grupo, cada uno se entera en su crónica
    if (r.done && inGroup() && !r.fight) {
      for (const h of travelers()) if (h !== S.player) S.withHero(h, () => S.addChronicle({ type: 'travel', text: ev.text }));
    }
    S.persist();
    if (r.fight) {
      return S.withHero(S.me(), () => {
        const o = { fromTravel: true, enemies: ev.enemies };
        if (r.ambush) o.ambush = true;
        A.Combat.start(o);
        return { ok: true, fight: true };
      });
    }
    A.Bus.emit('travel:step', { met: true });
    return r;
  }

  /**
   * Compatibilidad con código que llamaba a Travel.travel(targetId)
   * ahora viaja con un solo step instantáneo (legacy).
   * En general, las views deben usar start() + UI de viaje.
   */
  function travel(targetId) {
    return start(targetId);
  }

  A.Travel = {
    canTravelTo,
    canTravelToDetailed,
    evaluateRegionRequirements,
    // v1.7.1: helper público para explorar (genera biome_loot fuera del flow de travel)
    resolveBiomeLootStandalone: (region) => resolveBiomeLoot(region, { solo: true }),
    biomeLootFor, // v3.80.2: para el mapa
    neighbors,
    start,
    step,
    cancel,
    turnBack, // v3.10
    stopAtNext, // v3.167: camino largo, quedarse en la próxima parada
    complete,
    resolveEvent,
    calculateTravelSteps,
    travel, // legacy alias
    // v3.11.1: lo que aparece en el camino (en grupo se vota)
    pendingCreature, roadOptions, decide, avoidOdds, rollAvoid,
    pendingPeople, meet, // v3.21: gente en el camino
    _test: { executeRegionEvent, resolveLoot, resolveBiomeLoot }, // v3.2: para las pruebas
  };
})(window.Aventurs);
