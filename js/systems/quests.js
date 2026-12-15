/* ============================================================
   Aventurs — Misiones (v3.0)

   Guarda el avance en player.quests:
     { active: { [id]: { progress: [n, n, ...], day } }, done: [id, ...] }

   Escucha lo que pasa en el juego (Bus) y avanza los objetivos:
     combat:victory  -> kill
     explore:done    -> explore
     region:changed  -> visit
     talkTo(npcId)   -> talk (lo llama la pantalla del habitante)
   collect y have se miran en la mochila en el momento.

   Las que tienen turnIn hay que entregarlas al que las dio; las otras
   se cobran solas apenas se cumplen. Si la siguiente de la cadena es
   "auto", empieza sola.

   v3.0:
   - Objetos de misión: un objetivo collect puede decir "from" (qué
     criaturas lo sueltan). Lo sueltan la mitad de las veces, solo
     mientras la misión lo pide (ver questDropsFor y combat.js).
   - Un capítulo de la historia que quedó atrás (porque ya vas por uno
     posterior, por ejemplo en una partida de antes de la v3.0) no se
     ofrece más.
   ============================================================ */

(function (A) {
  'use strict';

  // v2.2: las misiones también se pueden editar (Data.quests = juego + cambios del editor)
  function list() { return (A.Data && A.Data.quests && A.Data.quests.length ? A.Data.quests : (A.Seed && A.Seed.quests)) || []; }
  function get(id) { return list().find((q) => q.id === id) || null; }
  function player() { return A.State.player; }

  function state() {
    const p = player();
    if (!p) return { active: {}, done: [] };
    if (!p.quests || typeof p.quests !== 'object') p.quests = { active: {}, done: [] };
    if (!p.quests.active) p.quests.active = {};
    if (!Array.isArray(p.quests.done)) p.quests.done = [];
    return p.quests;
  }

  function isDone(id) { return state().done.includes(id); }
  function isActive(id) { return !!state().active[id]; }

  function countItem(itemId) {
    const p = player();
    if (!p) return 0;
    let n = 0;
    for (const s of p.inventory || []) if (s.itemId === itemId) n += s.qty || 0;
    if (p.equipment && (p.equipment.weapon === itemId || p.equipment.armor === itemId || p.equipment.accessory === itemId)) n += 1;
    return n;
  }

  /** v2.4: objetos que pide una misión en curso y que todavía te faltan (caen más seguido). */
  function wantedItems() {
    const out = new Set();
    for (const id of Object.keys(state().active)) {
      const q = get(id);
      if (!q) continue;
      q.objectives.forEach((o, i) => {
        if ((o.type === 'collect' || o.type === 'have') && o.item && !objectiveProgress(q, i).done) out.add(o.item);
      });
    }
    return out;
  }

  /** v3.0: objetos de misión que suelta esta criatura mientras una misión en curso los pide. */
  function questDropsFor(enemyId) {
    const out = [];
    if (!enemyId) return out;
    const e = A.Data.getById('enemies', enemyId);
    // si ya está en su botín, de eso se encarga wantedItems (no se duplica la chance)
    const own = new Set(((e && e.drops) || []).map((d) => d.itemId));
    for (const id of Object.keys(state().active)) {
      const q = get(id);
      if (!q) continue;
      q.objectives.forEach((o, i) => {
        if ((o.type !== 'collect' && o.type !== 'have') || !o.item) return;
        const from = Array.isArray(o.from) ? o.from : (o.from ? [o.from] : []);
        if (!from.includes(enemyId) || own.has(o.item) || out.includes(o.item)) return;
        if (!objectiveProgress(q, i).done) out.push(o.item);
      });
    }
    return out;
  }

  function npcName(id) {
    const n = A.Data.getById('npcs', id);
    return n ? n.name : id;
  }
  function regionName(id) {
    const r = A.Data.getById('regions', id);
    return r ? r.name : id;
  }
  function enemyName(id, plural) {
    const e = A.Data.getById('enemies', id);
    const base = e ? e.name.toLowerCase() : id;
    if (!plural) return base;
    if (/[aeiouáéó]$/i.test(base)) return base + 's';
    if (/z$/i.test(base)) return base.slice(0, -1) + 'ces';
    return base + 'es';
  }
  function itemName(id) {
    const it = A.Inventory && A.Inventory.resolveData ? A.Inventory.resolveData(id) : A.Data.getById('items', id);
    return it ? it.name : id;
  }

  // ============================================================
  // Objetivos
  // ============================================================

  /** Texto de un objetivo, ej: "Derrotá 3 esqueletos". */
  function objectiveText(o) {
    if (o.text) return o.text;
    const n = o.count || 1;
    switch (o.type) {
      case 'kill': {
        const ids = Array.isArray(o.enemy) ? o.enemy : [o.enemy];
        const names = ids.map((id) => enemyName(id, n > 1));
        return `Derrotá ${n > 1 ? n + ' ' : 'a '}${names.join(' o ')}`;
      }
      case 'collect': return `Conseguí ${n > 1 ? n + ' × ' : ''}${itemName(o.item)}`;
      case 'have': return `Conseguí ${itemName(o.item)}`;
      case 'explore': return `Explorá ${regionName(o.region)}${n > 1 ? ` (${n} veces)` : ''}`;
      case 'visit': return `Llegá a ${regionName(o.region)}`;
      case 'talk': return `Hablá con ${npcName(o.npc)}`;
      default: return 'Objetivo';
    }
  }

  /** Avance { have, need, done } de un objetivo de una misión activa. */
  function objectiveProgress(q, i) {
    const o = q.objectives[i];
    const need = o.count || 1;
    if (o.type === 'collect' || o.type === 'have') {
      const have = Math.min(need, countItem(o.item));
      return { have, need, done: have >= need };
    }
    const st = state().active[q.id];
    const have = Math.min(need, st && st.progress ? (st.progress[i] || 0) : 0);
    return { have, need, done: have >= need };
  }

  function allObjectivesDone(q) {
    return q.objectives.every((_, i) => objectiveProgress(q, i).done);
  }

  /** v3.0: aviso corto si el lugar de un objetivo todavía está cerrado ("se abre en el nivel 5"). */
  function objectiveHint(o) {
    if (!o || (o.type !== 'visit' && o.type !== 'explore')) return '';
    const r = A.Data.getById('regions', o.region);
    const u = r && r.unlockConditions;
    if (!u) return '';
    const p = player();
    const lvl = (p && p.level) || 1;
    if (u.minLevel && lvl < u.minLevel) return `se abre en el nivel ${u.minLevel}`;
    const missing = (u.requiredItems || []).filter((id) => countItem(id) < 1);
    if (missing.length) return `necesitás ${missing.map(itemName).join(' y ')}`;
    return '';
  }

  // ============================================================
  // Estado de cada misión
  // ============================================================

  /** v3.0: el capítulo quedó atrás si ya terminaste o empezaste uno posterior de la historia. */
  function passedChapter(q) {
    if (!q.main || !q.chapter) return false;
    const st = state();
    for (const o of list()) {
      if (!o.main || !((o.chapter || 0) > q.chapter)) continue;
      if (st.done.includes(o.id) || st.active[o.id]) return true;
    }
    return false;
  }

  /** v3.0: cuántos capítulos tiene la historia. */
  function mainCount() {
    let n = 0;
    for (const q of list()) if (q.main) n = Math.max(n, q.chapter || 0);
    return n || list().filter((q) => q.main).length;
  }

  /** 'done' | 'ready' (lista para entregar) | 'active' | 'available' | 'locked' | 'hidden' */
  function status(id) {
    const q = get(id);
    if (!q) return 'hidden';
    if (isDone(id)) return 'done';
    if (isActive(id)) return allObjectivesDone(q) && q.turnIn ? 'ready' : 'active';
    // v3.37: los capítulos agregados después (late) se siguen ofreciendo aunque ya vayas más adelante
    if (passedChapter(q) && !q.late) return 'hidden';
    // v3.13: las pruebas de escuela son solo para su raza
    if (q.race && (!player() || player().raceId !== q.race)) return 'hidden';
    if (q.requires && !(q.main ? isDone(q.requires) : reached(q.requires))) return 'hidden'; // v3.38: las de aparte, también si ya vas más adelante
    if (q.auto) return 'hidden';
    const lvl = (player() && player().level) || 1;
    if (q.minLevel && lvl < q.minLevel) return 'locked';
    return 'available';
  }

  /** Misiones que ofrece, espera o recibe un habitante. */
  function forNpc(npcId) {
    const out = { offer: [], locked: [], ready: [], active: [], talk: [] };
    for (const q of list()) {
      const st = status(q.id);
      if (q.giver === npcId) {
        if (st === 'available') out.offer.push(q);
        else if (st === 'locked') out.locked.push(q);
        else if (st === 'ready') out.ready.push(q);
        else if (st === 'active') out.active.push(q);
      }
      // Misiones activas que piden hablar con este habitante
      if (st === 'active' || st === 'ready') {
        q.objectives.forEach((o, i) => {
          if (o.type === 'talk' && o.npc === npcId && !objectiveProgress(q, i).done) out.talk.push(q);
        });
      }
    }
    return out;
  }

  /** Marca para el retrato: 'ready' (?), 'offer' (!), 'talk' (?) o null. */
  function markerFor(npcId) {
    const f = forNpc(npcId);
    if (f.ready.length) return 'ready';
    if (f.talk.length) return 'talk';
    if (f.offer.length) return 'offer';
    return null;
  }

  /** v3.91: marca de un lugar del mapa: lo que tiene su gente para vos.
   *  Devuelve { kind: 'ready'|'talk'|'offer', ready, talk, offer } o null. */
  function regionMarker(regionId) {
    const npcs = A.Data && A.Data.npcsInRegion ? A.Data.npcsInRegion(regionId) : [];
    const out = { kind: null, ready: 0, talk: 0, offer: 0 };
    for (const n of npcs) {
      const f = forNpc(n.id);
      out.ready += f.ready.length;
      out.talk += f.talk.length;
      out.offer += f.offer.length;
    }
    out.kind = out.ready ? 'ready' : out.talk ? 'talk' : out.offer ? 'offer' : null;
    return out.kind ? out : null;
  }

  function activeList() {
    const ids = Object.keys(state().active);
    return ids.map(get).filter(Boolean).sort((a, b) => (b.main ? 1 : 0) - (a.main ? 1 : 0));
  }
  function doneList() { return state().done.map(get).filter(Boolean); }

  /** v3.0: si no hay ningún capítulo en curso, el próximo que se puede pedir (o que espera nivel). */
  function nextMain() {
    if (activeList().some((q) => q.main)) return null;
    const mains = list().filter((q) => q.main).sort((a, b) => (a.chapter || 0) - (b.chapter || 0));
    for (const q of mains) {
      if (passedChapter(q)) continue; // v3.37: un capítulo nuevo que quedó atrás es opcional
      const st = status(q.id);
      if (st === 'available' || st === 'locked') return { quest: q, status: st };
    }
    return null;
  }

  /** v3.37: terminaste todos los capítulos que hay (la historia sigue en otra actualización). */
  function storyCaughtUp() {
    const mains = list().filter((q) => q.main);
    if (!mains.length) return false;
    const last = mains.reduce((a, b) => ((b.chapter || 0) > (a.chapter || 0) ? b : a));
    return isDone(last.id);
  }

  // ============================================================
  // Acciones
  // ============================================================

  function startQuest(id, silent) {
    const q = get(id);
    if (!q || isDone(id) || isActive(id)) return false;
    state().active[id] = { progress: q.objectives.map(() => 0), day: (A.State.world && A.State.world.day) || 1 };
    // Objetivos que ya están cumplidos al aceptar (ej: ya estás en la región)
    q.objectives.forEach((o, i) => {
      if (o.type === 'visit' && A.State.world && A.State.world.regionId === o.region) state().active[id].progress[i] = 1;
    });
    if (!silent) A.State.addChronicle({ type: 'quest', text: `Nueva misión: ${q.title}.` });
    A.Bus.emit('quest:started', { id });
    A.State.persist();
    checkAuto();
    return true;
  }

  /** Aceptar una misión que ofrece un habitante. */
  function accept(id) {
    if (status(id) !== 'available') return false;
    return startQuest(id);
  }

  function grantReward(q) {
    const r = q.reward || {};
    const out = { text: '' };
    if (r.coins) { out.coins = r.coins; out.coinsFlat = true; }
    if (r.xp) { out.xp = r.xp; out.xpFlat = true; }
    if (r.items) out.items = r.items.map(([id, n]) => [id, n, n]);
    return A.Rewards ? A.Rewards.apply(out, {}) : [];
  }

  function complete(id) {
    const q = get(id);
    if (!q || !isActive(id)) return null;
    // Las misiones de "juntar" se llevan los objetos
    for (const o of q.objectives) {
      if (o.type === 'collect') A.State.removeItem(o.item, o.count || 1);
    }
    delete state().active[id];
    state().done.push(id);
    const chips = grantReward(q);
    // v3.13: las pruebas de escuela te enseñan su poder al entregarlas
    const learn = q.reward && q.reward.learn;
    if (learn && A.Schools && A.Schools.teach(player(), learn, 'quest')) {
      const pw = A.Schools.powerOf(learn, player().raceId);
      chips.push({ kind: 'learn', id: learn, name: pw ? pw.data.name : learn });
    }
    const line = chips.map((c) => (A.Rewards ? A.Rewards.chipText(c) : '')).filter(Boolean).join(', ');
    A.State.addChronicle({ type: 'quest', text: `Misión cumplida: ${q.title}. ${q.done || ''}${line ? ` (${line})` : ''}`.trim() });
    A.Bus.emit('quest:completed', { id, chips });
    A.Bus.emit('inventory:changed');
    // La que sigue en la cadena
    const next = q.next ? get(q.next) : null;
    if (next && next.auto) startQuest(next.id);
    A.State.persist();
    return { quest: q, chips };
  }

  /**
   * v3.46: ¿te entra la recompensa? Cuenta lo que entregás (misiones de juntar).
   * Devuelve { ok, need } (need = lugares que tenés que hacer).
   */
  function roomFor(q) {
    q = typeof q === 'string' ? get(q) : q;
    const items = (q && q.reward && q.reward.items) || [];
    if (!items.length || !A.State.roomForItems) return { ok: true, need: 0 };
    const freed = q.objectives.filter((o) => o.type === 'collect').map((o) => [o.item, o.count || 1]);
    return A.State.roomForItems(items.map(([id, n]) => [id, n]), freed);
  }

  function fullText(need) {
    return `No tenés lugar en la mochila. Hacé espacio (${need === 1 ? '1 lugar' : `${need} lugares`}) y volvé a entregarla.`;
  }

  /** Entregar una misión lista (la llama la pantalla del habitante). */
  function turnIn(id) {
    if (status(id) !== 'ready') return null;
    const room = roomFor(id);
    // v3.46: con la mochila llena no se entrega (si no, el premio se perdía); queda pendiente
    if (!room.ok) return { full: true, need: room.need, error: fullText(room.need) };
    return complete(id);
  }

  /** Las que se cobran solas (sin volver con nadie). */
  function checkAuto() {
    let changed = false;
    for (const q of activeList()) {
      if (!q.turnIn && allObjectivesDone(q)) {
        // v3.46: si el premio no entra, espera a que hagas lugar (avisa una vez)
        const room = roomFor(q);
        if (!room.ok) {
          const st = state().active[q.id];
          if (st && !st.fullWarned) {
            st.fullWarned = 1;
            A.State.addChronicle({ type: 'quest', text: `${q.title}: ${fullText(room.need)}` });
            A.Bus.emit('quest:full', { id: q.id, need: room.need });
          }
          continue;
        }
        const res = complete(q.id);
        if (res) {
          changed = true;
          A.Bus.emit('quest:auto-completed', { id: q.id, chips: res.chips });
        }
      }
    }
    return changed;
  }

  function bump(pred) {
    let any = false;
    for (const q of activeList()) {
      const st = state().active[q.id];
      q.objectives.forEach((o, i) => {
        if (!pred(o)) return;
        const need = o.count || 1;
        if ((st.progress[i] || 0) >= need) return;
        st.progress[i] = (st.progress[i] || 0) + 1;
        any = true;
        if (st.progress[i] >= need) {
          A.State.addChronicle({ type: 'quest', text: `${q.title}: cumpliste "${objectiveText(o)}".` });
        }
      });
    }
    if (any) {
      A.Bus.emit('quest:progress', {});
      checkAuto();
      A.State.persist();
    }
    return any;
  }

  /** Hablar con un habitante (cumple los objetivos "talk"). */
  function talkTo(npcId) {
    return bump((o) => o.type === 'talk' && o.npc === npcId);
  }

  // ============================================================
  // Escuchar el juego
  // ============================================================

  function onVictory({ enemyIds }) {
    for (const eid of enemyIds || []) {
      bump((o) => o.type === 'kill' && (Array.isArray(o.enemy) ? o.enemy.includes(eid) : o.enemy === eid));
    }
  }

  function onExplore({ regionId }) { bump((o) => o.type === 'explore' && o.region === regionId); }
  function onRegion({ toId }) { bump((o) => o.type === 'visit' && o.region === toId); }

  function onInventory() {
    // "have": puede cumplirse al conseguir el objeto (y cobrarse sola)
    // v3.46: también las que esperan lugar en la mochila
    if (activeList().some((q) => !q.turnIn && (q.objectives.some((o) => o.type === 'have' || o.type === 'collect') || (state().active[q.id] || {}).fullWarned))) checkAuto();
  }

  /** Al empezar una partida nueva: la primera misión del hilo principal ya está esperando en el guardia. */
  function onCreated() { state(); }

  if (A.Bus) {
    // v3.0: de sistema: también avanzan las misiones del compañero cuando se juega su parte
    const SYS = { sys: true };
    A.Bus.on('combat:victory', onVictory, SYS);
    A.Bus.on('explore:done', onExplore, SYS);
    A.Bus.on('region:changed', onRegion, SYS);
    A.Bus.on('inventory:changed', onInventory, SYS);
    A.Bus.on('player:created', onCreated, SYS);
  }

  /** v3.38: ya llegaste a esa parte de la historia (la terminaste, o vas más adelante). */
  function reached(id) { const q = get(id); return isDone(id) || (!!q && passedChapter(q)); }

  A.Quests = {
    list,
    get,
    isDone,
    reached,
    status,
    forNpc,
    markerFor,
    regionMarker,
    activeList,
    doneList,
    objectiveText,
    objectiveProgress,
    allObjectivesDone,
    wantedItems,
    questDropsFor,
    objectiveHint,
    mainCount,
    nextMain,
    storyCaughtUp,
    accept,
    turnIn,
    roomFor,
    talkTo,
    checkAuto,
    npcName,
    // v3.0: el grupo avisa las llegadas del compañero
    onRegion,
  };
})(window.Aventurs);
