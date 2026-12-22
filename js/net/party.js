/* ============================================================
   Aventurs — Jugar en grupo (v3.0)

   De 2 a 4 jugadores (v3.2), cada uno en su compu (o en varias ventanas):
     - El ANFITRIÓN abre el grupo y les pasa el código a los demás.
     - Cada INVITADO se une con ese código y trae su personaje, su mochila
       y su mascota (todo sigue guardado en SU compu).

   Juntos o separados:
     - Juntos: viajan, exploran y pelean a la par. El anfitrión elige a dónde
       viajar; cualquiera de los dos puede explorar o descansar; en las
       peleas cada uno juega su turno.
     - Separados: cada uno juega por su lado (y ve dónde anda el otro).
       Para volver a juntarse, "Ir con ..." (te lleva hasta donde está).

   Cómo funciona por dentro:
     - El juego "de verdad" de lo compartido (combate, escenas, viaje) corre
       en la compu del anfitrión. Las acciones del invitado viajan por la red
       (rpc) y el anfitrión las juega con el héroe del invitado en contexto
       (A.State.withHero).
     - El anfitrión le manda al invitado una "foto" del estado (snap): el
       mundo, el viaje, la escena, el combate (solo lo nuevo del registro) y
       los dos héroes. El invitado la dibuja con las mismas pantallas.
     - Mientras hay algo compartido en curso, el héroe del invitado lo maneja
       el anfitrión (owned). Al terminar, se lo devuelve y el invitado lo
       guarda en su compu. El resto del tiempo (tiendas, mochila, misiones),
       el invitado juega local y le avisa al anfitrión cada cambio.
   ============================================================ */

(function (A) {
  'use strict';

  const VERSION = 154;       // si cambian los mensajes o las reglas, sube y avisa "actualicen los dos" (v3.2: 4 · v3.3: 5 · v3.4: 6 · v3.8: 7 · v3.9: 8 · v3.10: 9 · v3.11: 10 · v3.11.1: 11 · v3.12: 12 · v3.13: 13 · v3.14: 14 · v3.15: 15 · v3.20: 16 · v3.21: 17 · v3.21.7: 18 · v3.22.2: 19 · v3.23: 20 · v3.23.1: 21 · v3.23.2: 22 · v3.23.4: 23 · v3.25.1: 24 · v3.27.0: 25 · v3.30.0: 26 · v3.32.0: 27 · v3.35.0: 28 · v3.37.0: 29 · v3.38.0: 30 · v3.39.3: 31 · v3.40.0: 32 · v3.42: 33 · v3.44: 34 · v3.44.2: 35 · v3.45: 36 · v3.45.1: 37 · v3.45.2: 38 · v3.46.1: 39 · v3.46.2: 40 · v3.46.3: 41 · v3.46.4: 42 · v3.46.5: 43 · v3.48.0: 44 · v3.49.0: 45 · v3.51: 46 · v3.51.2: 47 · v3.52.0: 48 · v3.53.1: 49 · v3.59.0: 50 · v3.60.0: 51 · v3.61.0: 52 · v3.62.0: 53 · v3.63.0: 54 · v3.64.0: 55 · v3.68.0: 56 · v3.74.0: 57 · v3.77.0: 58 · v3.78.0: 59 · v3.78.1: 60 · v3.79.0: 61 · v3.80.0: 62 · v3.81.0: 63 · v3.82.0: 64 · v3.82.1: 65 · v3.84.0: 66 · v3.85.0: 67 · v3.86.0: 68 · v3.88.3: 70 · v3.89.0: 71 · v3.94.0: 72 · v3.96.0: 73 · v3.99.1: 74 · v3.102.0: 75 · v3.104.0: 76 · v3.105.0: 77 · v3.116.0: 78 · v3.152.0: 79 · v3.168.0: 80 · v3.171.3: 81 · v3.174.0: 82 · v3.175.0: 83 · v3.176.0: 84 · v3.177.0: 85 · v3.178.0: 86 · v3.179.0: 87 · v3.182.0: 88 · v3.183.0: 89 · v3.185.0: 91 · v3.186.0: 92 · v3.187.0: 93 · v3.188.0: 94 · v3.189.0: 95 · v3.190.0: 96 · v3.191.0: 97 · v3.191.1: 98 · v3.192.0: 99 · v3.193.0: 100 · v3.195.0: 101 · v3.198.0: 102 · v3.202.0: 103 · v3.204.0: 104, rutas del Cielo · v3.206.0: 105 · v3.207.0: 106 · v3.208.0: 107 · v3.220.0: 110, misiones de los mundos · v3.223.0: 111, Luz que juzga del ángel · v3.224.0: 112, niveles por amenaza · v3.230.0: 113, jefes repartidos · v3.231.0: 114, botín y forja · v3.232.0: 115, tope 40 · v3.233.0: 116, jefes repartidos · v3.234.0: 117, estados nuevos y efectos de guarida · v3.235.0: 118, Balrog y Kitsune bajan · v3.236.0: 119, razas equilibradas · v3.237.0: 120, habilidades propias de cada criatura y jefe · v3.240.0: 121, poderes del 49 con id propio · v3.242.0: 122, Coro celestial del ángel más fuerte · v3.243.0: 123, destreza en las peleas · v3.244.0: 124, exploración con pruebas, expediciones, secretos y mímicos · v3.245.0: 125, sin anillo de cubrirse y aguja en técnicas y hechizos · v3.248.0: 126, roce −40% · v3.251.0: 127, jefes y criaturas con más precisión · v3.254.0: 128, siete cabezas de la Hidra · v3.255.0: 129, precisión y defensa acotadas · v3.257.0: 130, órdenes a la mascota · v3.258.0: 131, mordidas de la Hidra · v3.260.0: 132, Archimago nuevo · v3.266.0: 133, estadísticas de arranque de las razas · v3.267.0: 134, la Hidra por encima de la joven · v3.269.0: 135, ninguna criatura atraviesa armadura sin habilidad · v3.270.0: 136, cada cabeza tira sus dados · v3.272.0: 137, el encantado no le pega al que lo encantó · v3.273.0: 138, lo que deja una habilidad también de mascota · v3.278.0: 139, los pergaminos no gastan el turno y el Elixir de fuerza sube la magia · v3.281.0: 140, jefes con la mitad de vida y más daño (peleas más cortas) · v3.284.0: 141, habilidades de mascota con dados · v3.285.0: 142, botón Terminar turno · v3.286.0: 143, la pelea espera a que se vea cada dado · v3.287.0: 144, la Hidra con el ×1,5 de los jefes · v3.289.0: 146, no se puede terminar turno sin actuar · v3.288.0: mordidas de la Hidra 4d8+6 · v3.291.0: 147, todas las criaturas con su vida de antes · v3.299.0: 148, grupos de hasta 10 · v3.300.0: 149, poderes del infernal distintos · v3.303.0: 150, equilibrio de armas, armaduras y objetos · v3.304.0: 151, poderes de las razas distintos · v3.306.0: 152, botín con sentido · v3.307.0: 153, siete jefes de nivel bajo · v3.308.0: 154, botín de criaturas revisado)
  const MAX_MEMBERS = 10;    // v3.2: hasta cuatro jugadores · v3.299.0: hasta diez (pedido de Anibal)
  const SNAP_MS = 50;       // juntar cambios antes de mandar la foto
  const HERO_MS = 150;      // juntar cambios del invitado antes de mandarlos
  const STATUS_MS = 1200;   // estado mientras están separados
  const RETRY_MS = 2500;    // el anfitrión está ocupado: volver a pedir entrar
  const MOVE_MS = 2000;     // v3.82: pasarse al grupo nuevo (reintento)
  const MOVE_TRIES = 10;

  const PASS = Symbol('pass');

  const P = {
    role: null,             // 'host' | 'guest' | null
    status: 'idle',         // idle | opening | waiting | connecting | joining | busy | connected | error
    error: '',
    code: '',
    hostHid: null,
    localHid: null,
    together: true,         // (invitado) si está junto al anfitrión
    members: {},            // hid -> ficha corta (nombre, nivel, vida, dónde está...)
    peerOf: {},             // (anfitrión) hid -> conexión
    hidOfPeer: {},          // (anfitrión) conexión -> hid
    outChron: {},           // (anfitrión) crónicas pendientes para cada invitado
    outNotes: {},           // (anfitrión) avisos y pantallas pendientes
    dirty: {},              // (anfitrión) héroes del invitado que cambiaron acá
    sent: {},               // (anfitrión) lo último mandado a cada uno
    sceneSeq: 0,            // (anfitrión) cambia cada vez que se abre/cambia la escena
    mirror: { owned: false, combatId: null, dismissed: null, sceneKey: null, sceneOpen: false },
    rpcSeq: 0,
    pending: new Map(),
    adopting: false,
    serializing: false,
    retryTimer: null,
    gifts: new Map(),       // v3.2: lo que diste y todavía no llegó (si no llega, vuelve)
    prop: null,             // v3.45: "¿están listos?" (viajar o explorar lo propone cualquiera)
    acts: {},               // v3.45: (anfitrión) qué está haciendo cada uno (comprando, con la mochila...)
    lastAct: '',            // v3.45: (invitado) lo último que se mandó
    running: false,         // v3.45: el anfitrión está haciendo lo que votaron
    move: null,             // v3.82: { code, leader, tries }: pasándose al grupo de otro
    moveTimer: null,
    handing: false,         // v3.82: (anfitrión) pasando el mando: los que se van no avisan
  };

  const ORIG = {};

  // ============================================================
  // Utilidades
  // ============================================================

  function changed() { A.Bus.emitView('party:changed', {}); }
  /** v3.96: huella de un dato, para saber si cambió de verdad (y no redibujar de balde). */
  function sig(v) { try { return v == null ? '' : JSON.stringify(v); } catch (e) { return String(Math.random()); } }
  function toast(text, kind) { if (A.Views && A.Views.Party && A.Views.Party.toast) A.Views.Party.toast(text, kind); }
  function say(text) { A.Bus.emitView('party:status', { text }); }

  function myHid() {
    const user = A.Accounts && A.Accounts.current ? A.Accounts.current() : null;
    if (user) return user;
    try {
      let id = localStorage.getItem('aventurs:hid');
      if (!id) { id = `jugador-${Math.floor(Math.random() * 1e6).toString(36)}`; localStorage.setItem('aventurs:hid', id); }
      return id;
    } catch (e) { return 'jugador'; }
  }

  function isActive() { return !!P.role && (P.status === 'connected' || P.status === 'waiting'); }
  function isHost() { return P.role === 'host'; }
  function isGuest() { return P.role === 'guest'; }
  function guestHids() { return Object.keys(P.members).filter((h) => h !== P.hostHid); }
  function guestsTogether() { return guestHids().filter((h) => P.members[h] && P.members[h].together && P.members[h].online !== false); }
  /** (invitado) ¿está jugando junto al anfitrión? */
  function guestTogether() { return isGuest() && P.status === 'connected' && P.together; }
  /** (invitado) ¿el anfitrión maneja su héroe ahora (pelea, escena, viaje)? */
  function guestOwned() { return guestTogether() && P.mirror.owned; }

  function hostName() {
    const m = P.members[P.hostHid];
    return m ? m.name : 'tu compañero';
  }
  function allyHid() {
    if (isHost()) return guestHids()[0] || null;
    if (isGuest()) return P.hostHid;
    return null;
  }
  /** v3.2: ¿este compañero anda con vos ahora? (si sos invitado y te separaste, nadie) */
  function withMe(m) {
    if (!m) return false;
    if (isHost()) return !!m.together;
    if (!guestTogether()) return false;
    return m.hid === P.hostHid || !!m.together;
  }
  /** v3.2: los compañeros (todos menos vos): el anfitrión primero, después en el orden en que entraron. */
  function allyHids() {
    if (!P.role) return [];
    const ids = Object.keys(P.members).filter((h) => h !== P.localHid);
    return ids.sort((a, b) => (a === P.hostHid ? -1 : b === P.hostHid ? 1 : 0));
  }

  /** Ficha corta de un héroe (para el panel y la barra lateral). */
  /** v3.9: nombre de un lugar (para los avisos de juntarse) */
  function regionName(id) {
    const r = id && A.Data && A.Data.getById ? A.Data.getById('regions', id) : null;
    return r ? r.name : 'donde está';
  }

  function memberOf(h, extra = {}) {
    if (!h) return null;
    const pet = h.pet ? { name: h.pet.name, species: h.pet.species, health: h.pet.health, maxHealth: h.pet.maxHealth, level: h.pet.level || 1 } : null;
    return Object.assign({
      hid: A.State.hidOf(h),
      name: h.name,
      raceId: h.raceId,
      level: h.level,
      hp: h.hp, maxHp: h.maxHp,
      mana: h.mana, maxMana: h.maxMana, hasMagic: !!h.hasMagic,
      food: h.food, maxFood: h.maxFood,
      weapon: h.equipment ? h.equipment.weapon : null,
      look: h.look ? { frame: h.look.frame || null, title: h.look.title || null } : null, // v3.20: marco y título
      pet,
      regionId: A.State.world ? A.State.world.regionId : null,
      // v3.1: para verlo en el mapa en medio de un viaje
      traveling: A.State.traveling ? { fromId: A.State.traveling.fromId, toId: A.State.traveling.toId, step: A.State.traveling.currentStep || 0, total: A.State.traveling.totalSteps || 1 } : null,
      online: true,
    }, extra);
  }

  /**
   * v3.35: (anfitrión) los que van con vos están donde estás vos. Antes su ficha
   * guardaba el lugar de la última vez que mandaron su héroe, y en el mapa
   * aparecían en otra parte (sobre todo después de viajar juntos).
   */
  function syncTogether() {
    if (!isHost()) return;
    const w = A.State.world;
    const t = A.State.traveling;
    const trav = t && !t.completed ? { fromId: t.fromId, toId: t.toId, step: t.currentStep || 0, total: t.totalSteps || 1 } : null;
    for (const hid of guestHids()) {
      const m = P.members[hid];
      if (!m || !m.together) continue;
      m.regionId = w ? w.regionId : m.regionId;
      m.traveling = trav;
    }
  }

  function membersList() {
    syncTogether();
    if (isHost()) P.acts[P.hostHid] = myAct();
    return Object.values(P.members).map((m) => ({ ...m, act: isHost() ? (P.acts[m.hid] || '') : (m.act || '') }));
  }

  // ============================================================
  // v3.45: decidir entre todos ("¿están listos?")
  // ============================================================

  /** Qué está haciendo este jugador en su compu (para que los demás no lo dejen atrás). */
  function myAct() {
    const ui = A.State.ui || {};
    const id = ui.openModal;
    const pl = ui.modalPayload || {};
    if (!id) return '';
    if (id === 'npc') {
      const npc = pl.npcId && A.Data && A.Data.getById ? A.Data.getById('npcs', pl.npcId) : null;
      if (pl.tab === 'shop') return 'está comprando';
      if (pl.tab === 'craft') return 'está en el taller';
      if (pl.tab === 'learn') return 'está aprendiendo';
      return npc && npc.name ? `está hablando con ${npc.name}` : 'está hablando con alguien';
    }
    if (id === 'item-detail' || id === 'equipped-bag') return 'está con la mochila';
    if (id === 'tame') return 'está con la mascota';
    if (id === 'magic') return 'está mirando los hechizos';
    if (id === 'menu') return 'está en el menú';
    if (id === 'trade') return 'está intercambiando'; // v3.51
    return '';
  }

  /** Los que deciden: el anfitrión y los que van con él. */
  function groupHids() { return [P.hostHid].concat(guestsTogether()); }
  function nameOf(hid) {
    if (hid === P.localHid && A.State.me()) return A.State.me().name;
    const h = A.State.heroById ? A.State.heroById(hid) : null;
    return (h && h.name) || (P.members[hid] && P.members[hid].name) || 'Tu compañero';
  }
  function actOf(hid) { return hid === P.hostHid ? myAct() : (P.acts[hid] || ''); }
  /** ¿Alguno de los otros está ocupado (comprando, comiendo...)? */
  function othersBusy(hid) { return groupHids().some((h) => h !== hid && actOf(h)); }

  /** Aviso para un jugador (el anfitrión se lo manda al que corresponde). */
  function tell(hid, text, kind) {
    if (!text) return;
    if (hid === P.localHid) { toast(text, kind); return; }
    if (P.peerOf[hid]) A.Link.send({ t: 'ptoast', text, kind: kind || 'info' }, P.peerOf[hid]);
  }
  function tellAll(text, kind, except) { for (const h of groupHids()) if (h !== except) tell(h, text, kind); }

  function propLabel(p) {
    if (p.kind === 'duel') return `un duelo (${duelSides(p.teams)})`; // v3.51
    if (p.kind === 'explore') return 'explorar';
    const last = p.route && p.route.length ? p.route[p.route.length - 1] : p.toId; // v3.167: camino largo
    return `ir a ${regionName(last) || 'otro lugar'}${p.route && p.route.length ? ` (${p.route.length + 1} tramos, sin pararse)` : ''}`;
  }
  /** v3.51: "Ana contra Beto y Caro" */
  function duelSides(teams) {
    const side = (t) => Object.keys(teams || {}).filter((h) => teams[h] === t).map(nameOf);
    const j = (l) => (l.length <= 1 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}`);
    return `${j(side(1))} contra ${j(side(2))}`;
  }
  /** v3.51: los equipos que mandó alguien, limpios (solo 1 o 2, solo los del grupo). */
  function cleanTeams(t) {
    const out = {};
    for (const h of groupHids()) { const v = Number(t && t[h]); if (v === 1 || v === 2) out[h] = v; }
    return out;
  }

  /** (anfitrión) Alguien propone algo para todos. */
  function propose(hid, o) {
    if (!isHost()) return { ok: false };
    if (A.State.combat) return { ok: false, error: 'Primero terminen la pelea.' };
    if (A.State.traveling && !A.State.traveling.completed) return { ok: false, error: 'Ya están en camino.' };
    if (A.State.ui && A.State.ui.openModal === 'event') return { ok: false, error: 'Primero terminen lo que está pasando.' };
    const kind = o && (o.kind === 'explore' || o.kind === 'duel') ? o.kind : 'travel';
    let teams = null;
    if (kind === 'duel') {
      // v3.51: un duelo lo tienen que aceptar todos (siempre se pregunta)
      teams = cleanTeams(o.teams);
      const ok = A.Duelo ? A.Duelo.check(teams) : { ok: false, error: 'No se pudo armar el duelo.' };
      if (!ok.ok) return ok;
      if (P.prop && P.prop.kind === 'duel' && JSON.stringify(P.prop.teams) === JSON.stringify(teams)) { P.prop.ready[hid] = true; checkProp(); changed(); scheduleSnap(); return { ok: true, pending: true, proposed: true }; }
      P.prop = { id: `p${Date.now().toString(36)}${(++P.rpcSeq).toString(36)}`, kind, toId: null, teams, by: hid, byName: nameOf(hid), ready: { [hid]: true }, at: Date.now() };
      tellAll(`${nameOf(hid)} propone ${propLabel(P.prop)}. ¿Están listos?`, 'info', hid);
      checkProp();
      changed();
      scheduleSnap();
      return { ok: true, pending: true, proposed: true };
    }
    if (kind === 'travel') {
      const check = A.Travel.canTravelToDetailed ? A.Travel.canTravelToDetailed(o.toId) : { ok: true };
      if (!check.ok) return { ok: false, error: check.error || 'No se puede ir para allá desde acá.', locked: !!check.locked };
    }
    const route = kind === 'travel' && Array.isArray(o.route) ? o.route.filter((id) => typeof id === 'string').slice(0, 40) : []; // v3.167
    const same = P.prop && P.prop.kind === kind && P.prop.toId === (o.toId || null) && (P.prop.route || []).join() === route.join();
    if (same) { P.prop.ready[hid] = true; checkProp(); changed(); scheduleSnap(); return { ok: true, pending: true, proposed: true }; }
    P.prop = { id: `p${Date.now().toString(36)}${(++P.rpcSeq).toString(36)}`, kind, toId: kind === 'travel' ? o.toId : null, route: route.length ? route : null, by: hid, byName: nameOf(hid), ready: { [hid]: true }, at: Date.now() };
    tellAll(`${nameOf(hid)} quiere ${propLabel(P.prop)}. ¿Estás listo?`, 'info', hid);
    checkProp();
    changed();
    scheduleSnap();
    return { ok: true, pending: true, proposed: true };
  }

  /** (anfitrión) "Listo" o "Esperá". */
  function vote(hid, id, ready) {
    const p = P.prop;
    if (!isHost() || !p || p.id !== id || !groupHids().includes(hid)) return;
    p.ready[hid] = ready ? true : 'wait';
    if (!ready) tellAll(`${nameOf(hid)} dice: esperá un momento.`, 'info', hid);
    checkProp();
    changed();
    scheduleSnap();
  }

  /** (anfitrión) Cancelar lo propuesto (cualquiera puede decir "mejor no"). */
  function dropProp(hid, id) {
    const p = P.prop;
    if (!isHost() || !p || (id && p.id !== id)) return;
    P.prop = null;
    if (hid) tellAll(`${nameOf(hid)} dijo que mejor no (${propLabel(p)}).`, 'info', hid);
    changed();
    scheduleSnap();
  }

  /** (anfitrión) Si ya están todos listos, se hace. */
  function checkProp() {
    const p = P.prop;
    if (!isHost() || !p) return;
    const list = groupHids();
    if (!list.includes(p.by)) { P.prop = null; return; }
    if (!list.every((h) => p.ready[h] === true)) return;
    P.prop = null;
    setTimeout(() => runProp(p), 0);
  }

  function runProp(p) {
    if (!isHost()) return;
    let res = null;
    P.running = true;
    try {
      if (p.kind === 'duel') {
        res = A.Duelo ? A.Duelo.start({ teams: p.teams }) : null; // v3.51
      } else if (p.kind === 'travel') {
        res = ORIG['Travel.start'](p.toId, p.route || null);
        if (res && res.ok && A.State.ui) { A.State.ui.showMap = false; A.Bus.emit('view:changed'); }
      } else {
        const hero = p.by === P.hostHid ? null : A.State.heroById(p.by);
        if (hero) A.State.withHero(hero, () => { res = ORIG['Explore.explore'](); });
        else res = ORIG['Explore.explore']();
        A.Bus.emit('view:changed');
      }
    } catch (e) {
      console.error('[Party] propuesta', e);
    } finally {
      P.running = false;
    }
    if (res && res.ok === false && res.error) tellAll(res.error, 'bad');
    changed();
    scheduleSnap();
  }

  /** Para la vista: lo propuesto ahora, con quién está listo y quién no. */
  function proposal() {
    const p = P.prop;
    if (!p) return null;
    const list = isHost() ? groupHids() : Object.values(P.members).filter((m) => m.together && m.online !== false).map((m) => m.hid);
    const people = list.map((hid) => {
      const m = P.members[hid] || {};
      const act = isHost() ? actOf(hid) : (hid === P.localHid ? myAct() : (m.act || ''));
      return { hid, name: nameOf(hid), me: hid === P.localHid, by: hid === p.by, ready: p.ready[hid] === true, wait: p.ready[hid] === 'wait', act };
    });
    return { id: p.id, kind: p.kind, toId: p.toId, toName: p.toId ? regionName(p.toId) : '', teams: p.teams || null, sides: p.kind === 'duel' ? duelSides(p.teams) : '', by: p.by, byName: p.byName, mine: p.by === P.localHid, label: propLabel(p), people, imReady: p.ready[P.localHid] === true };
  }

  /** Para la vista: "Listo" / "Esperá" / "Mejor no". */
  function answer(what) {
    const p = P.prop;
    if (!p) return { ok: false };
    if (isHost()) {
      if (what === 'cancel') dropProp(P.localHid, p.id);
      else vote(P.localHid, p.id, what === 'ready');
      return { ok: true };
    }
    if (!guestTogether()) return { ok: false };
    if (what === 'cancel') A.Link.send({ t: 'pcancel', id: p.id });
    else {
      // se ve enseguida (el anfitrión lo confirma con la foto que manda)
      p.ready[P.localHid] = what === 'ready' ? true : 'wait';
      A.Link.send({ t: 'pvote', id: p.id, ready: what === 'ready' });
      changed();
    }
    return { ok: true };
  }

  /** v3.51: los que pelearían un duelo ahora (los que van juntos). */
  function duelPeople() {
    if (!isActive() || P.status !== 'connected') return [];
    const list = isHost() ? groupHids() : (guestTogether() ? Object.values(P.members).filter((m) => m.together && m.online !== false).map((m) => m.hid) : []);
    return list.map((hid) => {
      const h = A.State.heroById ? A.State.heroById(hid) : null;
      const m = P.members[hid] || {};
      return { hid, name: nameOf(hid), level: (h && h.level) || m.level || 1, raceId: (h && h.raceId) || m.raceId || null, me: hid === P.localHid, duels: (h && h.duels) || null };
    });
  }

  /** v3.51: proponer un duelo con estos equipos ({ hid: 1 | 2 }). */
  function proposeDuel(teams) {
    if (A.State.combat) return { ok: false, error: 'Primero terminen la pelea.' };
    if (A.State.traveling && !A.State.traveling.completed) return { ok: false, error: 'Ya están en camino.' };
    if (isHost()) return propose(P.localHid, { kind: 'duel', teams });
    if (!guestTogether()) return { ok: false, error: 'Para un duelo tienen que estar juntos.' };
    A.Link.send({ t: 'prop', kind: 'duel', teams });
    return { ok: true, pending: true, proposed: true };
  }

  /** (invitado) Avisarle al anfitrión qué estás haciendo. */
  function sendAct() {
    if (!guestTogether()) return;
    const a = myAct();
    if (a === P.lastAct) return;
    P.lastAct = a;
    A.Link.send({ t: 'act', act: a });
  }

  function setRegistry(localHid, hero) {
    hero._hid = localHid;
    A.State.party = { localHid, heroes: { [localHid]: hero }, order: [localHid] };
  }
  function addToRegistry(hid, hero) {
    if (!A.State.party) return;
    hero._hid = hid;
    A.State.party.heroes[hid] = hero;
    if (!A.State.party.order.includes(hid)) A.State.party.order.push(hid);
  }
  function removeFromRegistry(hid) {
    if (!A.State.party) return;
    delete A.State.party.heroes[hid];
    A.State.party.order = A.State.party.order.filter((h) => h !== hid);
  }

  /** Los héroes que pelean juntos (en la compu del anfitrión). null si no hay grupo. */
  function combatHeroes() {
    if (!isHost() || !A.State.party) return null;
    const me = A.State.me();
    if (!me) return null;
    const list = [me];
    for (const hid of guestsTogether()) {
      const h = A.State.heroById(hid);
      if (h && h !== me && !h.dead) list.push(h); // v3.3: el que murió ya no va con el grupo
    }
    return list.length > 1 ? list : null;
  }

  /** v3.51: todos los héroes de la pelea (en un duelo, los de los dos equipos). */
  function fightIds(c) { return c ? (c.duel ? c.duel.all : c.heroIds) || [] : []; }

  /** (anfitrión) ¿hay algo compartido en curso? (pelea, viaje, escena) */
  function hostBusy() {
    return !!(A.State.combat || (A.State.traveling && !A.State.traveling.completed) || (A.State.ui && A.State.ui.openModal === 'event'));
  }

  // ============================================================
  // Anfitrión
  // ============================================================

  async function create(wantedCode) {
    if (!A.State.player) return { ok: false, error: 'Primero creá tu personaje.' };
    if (P.role) leave(true);
    if (!A.Link || !A.Link.available()) return { ok: false, error: A.Link ? A.Link.errorText({ type: 'browser-incompatible' }) : 'No se pudo cargar la conexión.' };
    P.role = 'host';
    P.status = 'opening';
    P.error = '';
    P.localHid = myHid();
    P.hostHid = P.localHid;
    changed();
    let code;
    try {
      linkGen += 1;
      code = await A.Link.host(wantedCode || lastCode('host'));
    } catch (err) {
      if (err && err.type === 'unavailable-id') {
        try { code = await A.Link.host(A.Link.newCode()); } catch (e2) { return fail(e2); }
      } else {
        return fail(err);
      }
    }
    if (P.role !== 'host') return { ok: false };
    P.code = code;
    saveCode('host', code);
    P.status = 'waiting';
    const me = A.State.me();
    setRegistry(P.localHid, me);
    P.members = { [P.localHid]: memberOf(me, { together: true, host: true }) };
    changed();
    return { ok: true, code };
  }

  function fail(err) {
    P.status = 'error';
    P.error = A.Link ? A.Link.errorText(err) : 'No se pudo conectar.';
    const role = P.role;
    if (A.Link) A.Link.close();
    P.role = null;
    A.State.party = null;
    changed();
    return { ok: false, error: P.error, role };
  }

  function hostOnMessage(msg, peerId) {
    const hid = P.hidOfPeer[peerId] || null;
    switch (msg.t) {
      case 'hello': return hostHello(msg, peerId);
      case 'hero': {
        if (!hid || !msg.hero) return;
        // mientras hay algo compartido en curso, manda la copia de acá
        if (hostBusy() && P.members[hid] && P.members[hid].together) return;
        // v3.96: si llegó igual que lo que ya teníamos, no se redibuja nada
        const oldHero = A.State.party && A.State.party.heroes ? A.State.party.heroes[hid] : null;
        const sameHero = !!oldHero && sig(oldHero) === sig(msg.hero);
        const oldCard = sig(P.members[hid]);
        addToRegistry(hid, msg.hero);
        P.members[hid] = memberOf(msg.hero, { together: P.members[hid] ? P.members[hid].together : true, regionId: P.members[hid] && !P.members[hid].together ? P.members[hid].regionId : (A.State.world && A.State.world.regionId), joinAfter: !!(P.members[hid] && P.members[hid].joinAfter) });
        if (sameHero && oldCard === sig(P.members[hid])) return;
        changed();
        scheduleSnap();
        return;
      }
      case 'status': {
        if (!hid || !msg.member) return;
        const before = sig(P.members[hid]);
        P.members[hid] = Object.assign({}, P.members[hid] || {}, msg.member, { hid, together: P.members[hid] ? P.members[hid].together : false });
        if (before === sig(P.members[hid])) return; // v3.96: nada nuevo
        changed();
        scheduleSnap(); // v3.2: los otros invitados también lo ven en el mapa
        return;
      }
      case 'together': return hostTogether(hid, msg, peerId);
      case 'lead': return hostLead(hid, msg, peerId); // v3.82
      // v3.45: decidir entre todos
      case 'act': {
        if (!hid) return;
        const act = String(msg.act || '').slice(0, 60);
        if ((P.acts[hid] || '') === act) return; // v3.96: ya lo sabíamos
        P.acts[hid] = act;
        changed();
        scheduleSnap();
        return;
      }
      case 'prop': {
        if (!hid || !P.members[hid] || !P.members[hid].together) return;
        const r = propose(hid, { kind: msg.kind, toId: msg.toId, route: msg.route, teams: msg.teams });
        if (r && r.ok === false && r.error) tell(hid, r.error, 'bad');
        return;
      }
      case 'pvote': if (hid) vote(hid, msg.id, !!msg.ready); return;
      case 'pcancel': if (hid) dropProp(hid, msg.id); return;
      case 'rpc': {
        if (!hid) return;
        // v3.45: si alguien está comprando o con la mochila, explorar se pregunta primero
        if (msg.fn === 'Explore.explore' && P.members[hid] && P.members[hid].together && othersBusy(hid)) {
          const r = propose(hid, { kind: 'explore' });
          if (r && r.ok === false && r.error) tell(hid, r.error, 'bad');
          A.Link.send({ t: 'rpcres', id: msg.id, ok: true, result: { proposed: true } }, peerId);
          return;
        }
        const res = runRpc(hid, msg.fn, msg.args || []);
        A.Link.send({ t: 'rpcres', id: msg.id, ...res }, peerId);
        scheduleSnap();
        return;
      }
      case 'resync': {
        if (hid && P.sent[hid]) { P.sent[hid].combatId = null; P.sent[hid].logLen = 0; P.sent[hid].last = null; }
        scheduleSnap();
        return;
      }
      case 'bye': if (hid) removeMember(hid, 'left'); return;
      // v3.2: pasarse cosas (el anfitrión hace de cartero)
      case 'gift': {
        if (!hid || !msg.to) return;
        const fwd = Object.assign({}, msg, { from: hid, fromName: (A.State.heroById(hid) || P.members[hid] || {}).name || 'Tu compañero' });
        if (msg.to === P.localHid) { receiveGift(fwd); return; }
        if (!P.peerOf[msg.to]) { A.Link.send({ t: 'giftres', id: msg.id, to: hid, ok: false, why: 'gone' }, peerId); return; }
        A.Link.send(fwd, P.peerOf[msg.to]);
        return;
      }
      case 'giftres': {
        if (!msg.to) return;
        if (msg.to === P.localHid) { onGiftRes(msg); return; }
        if (P.peerOf[msg.to]) A.Link.send(msg, P.peerOf[msg.to]);
        return;
      }
      default:
    }
  }

  function hostHello(msg, peerId) {
    if (msg.v !== VERSION) {
      A.Link.send({ t: 'reject', why: 'version' }, peerId);
      setTimeout(() => A.Link.drop(peerId), 500);
      return;
    }
    const known = P.hidOfPeer[peerId];
    if (!known && Object.keys(P.members).length >= MAX_MEMBERS) {
      A.Link.send({ t: 'reject', why: 'full' }, peerId);
      setTimeout(() => A.Link.drop(peerId), 500);
      return;
    }
    if (!msg.hero || !msg.hero.name) return;
    // v3.83: si la pelea, el viaje o la escena ya empezaron, entra igual al grupo,
    // pero afuera (por su cuenta). Apenas termine, se juntan solos si siguen en el mismo lugar.
    const busy = hostBusy();
    let hid = known || String(msg.hid || 'invitado');
    if (!known) { const base = hid; let n = 2; while (P.members[hid]) hid = `${base}#${n++}`; }
    const hero = msg.hero;
    addToRegistry(hid, hero);
    P.peerOf[hid] = peerId;
    P.hidOfPeer[peerId] = hid;
    // v3.9: si el que entra está en otro lugar, entra al grupo pero separado (no aparece en el lugar del anfitrión)
    const hostRegion = A.State.world ? A.State.world.regionId : null;
    const guestRegion = msg.world && msg.world.regionId ? msg.world.regionId : null;
    const sameSpot = !guestRegion || !hostRegion || guestRegion === hostRegion;
    const together = sameSpot && !busy;
    P.members[hid] = memberOf(hero, { together, regionId: sameSpot ? hostRegion : guestRegion, joinAfter: sameSpot && busy });
    P.sent[hid] = {};
    P.outChron[hid] = [];
    P.outNotes[hid] = [];
    P.status = 'connected';
    A.Link.send({ t: 'welcome', hid, hostHid: P.hostHid, code: P.code, members: membersList(), together, wait: sameSpot && busy }, peerId);
    A.State.addChronicle({ type: 'system', text: `${hero.name} se unió a tu grupo.` });
    toast(together ? `${hero.name} se unió a tu grupo.`
      : sameSpot ? `${hero.name} se unió a tu grupo. Espera afuera: se juntan apenas termines.`
        : `${hero.name} se unió a tu grupo desde ${regionName(guestRegion)}: cuando llegue acá, pueden juntarse.`, 'good');
    changed();
    sendSnap(hid);
    scheduleSnap(); // v3.2: los que ya estaban también se enteran
  }

  function hostTogether(hid, msg, peerId) {
    if (!hid || !P.members[hid]) return;
    const m = P.members[hid];
    if (msg.on) {
      // v3.83: si estás en medio de algo, queda anotado y se juntan solos apenas termines
      if (hostBusy()) { m.joinAfter = true; A.Link.send({ t: 'busy', name: A.State.me().name, regroup: true, later: true }, peerId); changed(); scheduleSnap(); return; }
      // v3.9: para juntarse tienen que estar en el mismo lugar
      const here = A.State.world ? A.State.world.regionId : null;
      const there = msg.regionId || m.regionId;
      if (here && there && here !== there) {
        A.Link.send({ t: 'rpcres', id: 'regroup', ok: false, error: `Para juntarte con ${A.State.me().name}, viajá hasta ${regionName(here)}.` }, peerId);
        return;
      }
      if (msg.hero) addToRegistry(hid, msg.hero);
      m.together = true;
      m.regionId = A.State.world ? A.State.world.regionId : null;
      toast(`${m.name} se juntó con vos.`, 'good');
    } else {
      if (hostBusy()) { A.Link.send({ t: 'busy', name: A.State.me().name, separate: true }, peerId); return; }
      m.together = false;
      delete P.acts[hid];
      if (P.prop) { delete P.prop.ready[hid]; checkProp(); } // v3.45
      toast(`${m.name} sigue por su cuenta.`);
    }
    changed();
    sendSnap(hid);
    scheduleSnap(); // v3.2: los demás también lo ven
  }

  // ============================================================
  // v3.3: soltar a un compañero en medio de algo
  //   - huyó de la pelea (los demás siguen peleando);
  //   - la pelea terminó y el anfitrión había huido o cayó para siempre;
  //   - murió para siempre (una trampa, el hambre, el dado de rescate).
  //   Se le manda su héroe como quedó y dónde queda, y sigue por su cuenta.
  //   keep: que la pantalla del final de la pelea le quede hasta que toque Continuar.
  // ============================================================

  function release(hid, opts) {
    const m = P.members[hid];
    if (!m || hid === P.hostHid || !m.together) return;
    const o = opts || {};
    const t = A.State.traveling;
    const regionId = o.regionId || (t && !t.completed ? t.fromId : (A.State.world ? A.State.world.regionId : null));
    // lo último que pasó (la tirada para huir, el resultado), antes de soltarlo
    if (P.peerOf[hid]) sendSnap(hid);
    m.together = false;
    m.regionId = regionId;
    delete P.acts[hid];
    if (P.prop) { delete P.prop.ready[hid]; checkProp(); } // v3.45
    P.dirty[hid] = false;
    P.sent[hid] = {};
    const hero = A.State.heroById(hid);
    if (P.peerOf[hid]) A.Link.send({ t: 'release', hero: plain(hero), regionId, why: o.why || 'fled', keep: !!o.keep }, P.peerOf[hid]);
    const name = (hero && hero.name) || m.name || 'Tu compañero';
    if (o.why === 'fled') toast(`${name} huyó de la pelea y sigue por su cuenta.`);
    else if (o.why === 'dead') toast(`${name} murió. Su aventura terminó.`, 'bad');
    changed();
    scheduleSnap();
  }

  /** (anfitrión) Combat: alguien huyó solo de la pelea del grupo. */
  function heroFled(hid) {
    if (!isHost() || !hid) return;
    // el anfitrión sigue mirando la pelea en su compu; a los demás se los suelta al terminar
    if (hid === P.hostHid) { changed(); return; }
    // después de que termine la acción (así la foto lleva la tirada y el héroe al día)
    setTimeout(() => release(hid, { why: 'fled', keep: true }), 0);
  }

  /** (anfitrión) Death: un compañero jugado en esta compu murió fuera de una pelea. */
  function heroDied(hid) {
    if (!isHost() || !hid || hid === P.hostHid) return;
    setTimeout(() => release(hid, { why: 'dead' }), 0);
  }

  /** (anfitrión) Tu héroe murió fuera de una pelea: los compañeros siguen por su cuenta. */
  function hostDied() {
    if (!isHost()) return;
    setTimeout(() => { for (const hid of guestsTogether()) release(hid, { why: 'host-dead' }); }, 0);
  }

  /** (anfitrión) Al terminar una pelea del grupo: a quién hay que soltar. */
  function onCombatEnded() {
    if (!isHost()) return;
    const c = A.State.combat;
    if (!c || !c.party || !c.result) return;
    if (c.duel) return; // v3.51: en un duelo nadie se va ni muere
    const me = A.State.me();
    const fled = c.fledHids || [];
    const hostOut = fled.includes(P.hostHid) || !!(me && me.dead);
    for (const hid of c.heroIds || []) {
      if (hid === P.hostHid || fled.includes(hid)) continue;
      const h = A.State.heroById(hid);
      const m = P.members[hid];
      if (!h || !m || !m.together) continue;
      if (h.dead) release(hid, { why: 'dead', keep: true, regionId: c.result === 'defeat' ? 'pueblo_inicial' : undefined });
      else if (hostOut) release(hid, { why: me && me.dead ? 'host-dead' : 'host-fled', keep: true, regionId: c.result === 'defeat' ? 'pueblo_inicial' : undefined });
    }
  }

  /** (invitado) El anfitrión te soltó: seguís por tu cuenta con tu héroe como quedó. */
  function onRelease(msg) {
    const c = msg.keep && A.State.combat && P.mirror.combatId ? A.State.combat : null;
    P.together = false;
    // si queda la pelea en pantalla (su resultado), no se redibuja todo: así se ve el dado
    exitMirror({ keepCombat: !!c });
    if (msg.hero) adoptHero(msg.hero);
    const w = A.State.world;
    if (msg.regionId && w && A.Data.getById('regions', msg.regionId)) {
      const from = w.regionId;
      w.regionId = msg.regionId;
      if (!Array.isArray(w.visited)) w.visited = [];
      if (!w.visited.includes(msg.regionId)) w.visited.push(msg.regionId);
      if (from !== msg.regionId) A.Bus.emitView('region:changed', { fromId: from, toId: msg.regionId });
    }
    // la pantalla del final de la pelea queda hasta que toque Continuar
    if (c) {
      if (msg.why === 'fled') { c.result = c.result || 'flee'; c.fledAlone = true; }
      if (msg.why === 'host-fled') c.hostFled = true;
      A.State.combat = c;
      A.Bus.emitView('combat:ended', { result: c.result });
    }
    const host = hostName();
    if (msg.why === 'host-fled') {
      A.State.addChronicle({ type: 'system', text: `${host} huyó de la pelea. Ahora seguís por tu cuenta.` });
      toast(`${host} huyó de la pelea. Ahora seguís por tu cuenta.`);
    } else if (msg.why === 'host-dead') {
      A.State.addChronicle({ type: 'system', text: `${host} murió. Ahora seguís por tu cuenta.` });
      toast(`${host} murió. Ahora seguís por tu cuenta.`, 'bad');
    } else if (msg.why === 'split') {
      A.State.addChronicle({ type: 'system', text: `${host} se separó. Ahora seguís por tu cuenta.` });
      toast(`${host} se separó. Ahora cada uno va por su lado.`);
    } else if (msg.why === 'fled') {
      A.State.addChronicle({ type: 'system', text: `Huiste de la pelea del grupo. Seguís por tu cuenta (para volver, tocá "Ir con ${host}" en el grupo cuando terminen).` });
    }
    A.State.persist();
    if (!c && A.Views && A.Views.Shell && A.Views.Shell.rerender) A.Views.Shell.rerender();
    A.Bus.emitView('player:hp-changed', {});
    changed();
    if (A.Death) A.Death.check();
  }

  function removeMember(hid, why) {
    const m = P.members[hid];
    if (!m || hid === P.hostHid) return;
    if (P.handing) return; // v3.82: se están pasando al grupo nuevo
    if (A.State.combat && A.State.combat.party && A.Combat && A.Combat.dropHero) A.Combat.dropHero(hid);
    const peerId = P.peerOf[hid];
    delete P.members[hid];
    delete P.peerOf[hid];
    if (peerId) delete P.hidOfPeer[peerId];
    // Si estaba en la pelea, su héroe queda hasta que termine (para las tarjetas); si no, se va
    if (!(A.State.combat && A.State.combat.party && fightIds(A.State.combat).includes(hid))) removeFromRegistry(hid);
    if (!guestHids().length) P.status = 'waiting';
    delete P.acts[hid];
    if (P.prop) { delete P.prop.ready[hid]; checkProp(); } // v3.45
    A.State.addChronicle({ type: 'system', text: why === 'left' ? `${m.name} dejó el grupo.` : `Se cortó la conexión con ${m.name}.` });
    toast(why === 'left' ? `${m.name} dejó el grupo.` : `Se cortó la conexión con ${m.name}.`, 'bad');
    if (peerId && why === 'left') setTimeout(() => A.Link.drop(peerId), 300);
    changed();
    scheduleSnap(); // v3.2: los demás se enteran de que se fue
  }

  // ---------- Fotos del estado ----------

  let snapTimer = null;
  function scheduleSnap() {
    if (!isHost() || !guestHids().length) return;
    if (snapTimer) return;
    snapTimer = setTimeout(() => {
      snapTimer = null;
      joinWaiting();
      for (const hid of guestHids()) sendSnap(hid);
    }, SNAP_MS);
  }

  /** v3.83: los que entraron mientras peleabas o viajabas se juntan solos apenas terminás. */
  function joinWaiting() {
    if (hostBusy()) return;
    const here = A.State.world ? A.State.world.regionId : null;
    for (const hid of guestHids()) {
      const m = P.members[hid];
      if (!m || !m.joinAfter) continue;
      m.joinAfter = false;
      if (m.together || m.online === false || m.traveling || !P.peerOf[hid]) continue;
      if (here && m.regionId && m.regionId !== here) continue;
      A.Link.send({ t: 'invite', name: A.State.me().name }, P.peerOf[hid]);
    }
  }

  function pickWorld(w) {
    if (!w) return null;
    return { regionId: w.regionId, day: w.day, phase: w.phase, timeOfDay: w.timeOfDay, timeProgress: w.timeProgress, restLock: !!w.restLock };
  }

  function stripEntry(e) {
    const out = {};
    for (const k of Object.keys(e)) if (k !== '_at') out[k] = e[k];
    return out;
  }

  function combatFor(hid, sent) {
    const c = A.State.combat;
    const guest = A.State.heroById(hid);
    if (!c || !c.party || !fightIds(c).includes(hid) || !guest) {
      sent.combatId = null;
      sent.logLen = 0;
      return null;
    }
    // En el contexto del invitado: su objetivo, su Golpe fuerte, sus pasivas
    P.serializing = true;
    try {
      return A.State.withHero(guest, () => {
      const copy = {};
      for (const k of Object.keys(c)) if (k !== 'log' && k !== 'heroCtx' && !k.startsWith('_duel')) copy[k] = c[k];
      const from = sent.combatId === c.id ? Math.min(sent.logLen || 0, c.log.length) : 0;
      copy.logFrom = from;
      copy.logAdd = c.log.slice(from).map(stripEntry);
      sent.combatId = c.id;
      sent.logLen = c.log.length;
      return JSON.parse(JSON.stringify(copy));
      });
    } finally {
      P.serializing = false;
    }
  }

  function sendSnap(hid) {
    const m = P.members[hid];
    const peerId = P.peerOf[hid];
    if (!m || !peerId) return;
    const snap = { t: 'snap', v: VERSION, hostHid: P.hostHid, together: !!m.together };
    // la ficha del anfitrión al día
    P.members[P.hostHid] = memberOf(A.State.me(), { together: true, host: true, busy: hostBusy() });
    snap.members = membersList();
    if (m.together) {
      const busy = hostBusy();
      const sent = P.sent[hid] || (P.sent[hid] = {});
      snap.owned = busy;
      snap.world = pickWorld(A.State.world);
      snap.traveling = A.State.traveling || null;
      snap.heroes = { [P.hostHid]: A.State.me() };
      // v3.2: los otros compañeros que van juntos (para sus tarjetas y la barra del costado)
      const c = A.State.combat;
      const others = new Set(guestsTogether().concat(c && c.party ? fightIds(c) : []));
      for (const oh of others) {
        if (oh === hid || oh === P.hostHid) continue;
        const h = A.State.heroById(oh);
        if (h) snap.heroes[oh] = h;
      }
      const guest = A.State.heroById(hid);
      // el héroe del invitado va cuando lo maneja el anfitrión, cuando cambió acá o al devolvérselo
      if (guest && (busy || P.dirty[hid] || sent.owned)) {
        snap.heroes[hid] = guest;
        P.dirty[hid] = false;
      }
      sent.owned = busy;
      const open = A.State.ui && A.State.ui.openModal === 'event';
      snap.scene = open ? A.State.ui.modalPayload : null;
      snap.sceneSeq = open ? P.sceneSeq : 0;
      snap.combat = combatFor(hid, sent);
      snap.prop = P.prop; // v3.45
    }
    if (P.outChron[hid] && P.outChron[hid].length) { snap.chron = P.outChron[hid]; P.outChron[hid] = []; }
    if (P.outNotes[hid] && P.outNotes[hid].length) { snap.notes = P.outNotes[hid]; P.outNotes[hid] = []; }
    // v3.96: si la foto es igual a la última que le llegó (y no se le mandó nada más en el medio), no se manda
    const box = P.sent[hid] || (P.sent[hid] = {});
    const body = sig(snap);
    const count = A.Link.sentCount ? A.Link.sentCount(peerId) : -1;
    if (box.last === body && box.lastCount === count && count >= 0) return;
    A.Link.send(snap, peerId);
    box.last = body;
    box.lastCount = A.Link.sentCount ? A.Link.sentCount(peerId) : -1;
  }

  // ---------- Acciones del invitado ----------

  /** Las acciones que el invitado puede pedir (se juegan con su héroe en contexto). */
  const RPC = {
    'Combat.playerAttack': (o, x) => { if (o && o.target) ORIG['Combat.setTarget'](o.target); return ORIG['Combat.playerAttack'](x); }, // v3.243.0: x = { aim, timing }
    'Combat.playerPowerAttack': (o, x) => { if (o && o.target) ORIG['Combat.setTarget'](o.target); return ORIG['Combat.playerPowerAttack'](x); },
    'Combat.playerCover': () => ORIG['Combat.playerCover'](), // v3.243.0: Cubrirse
    'Combat.playerGuard': (o, q, id) => ORIG['Combat.playerGuard'](q, id), // v3.243.0: el anillo
    'Combat.playerTechnique': (o, techId, x) => { if (o && o.target) ORIG['Combat.setTarget'](o.target); return ORIG['Combat.playerTechnique'](techId, x); }, // v3.13: techId (disciplinas) · v3.245.0: x = la aguja
    'Combat.playerSpell': (o, spellId, on, x) => { if (o && o.target) ORIG['Combat.setTarget'](o.target); return ORIG['Combat.playerSpell'](spellId, on, x); },
    'Combat.playerUseItem': (o, itemId, on) => { if (o && o.target) ORIG['Combat.setTarget'](o.target); return ORIG['Combat.playerUseItem'](itemId, on); },
    'Combat.playerTame': (o, instanceId) => ORIG['Combat.playerTame'](instanceId),
    'Combat.playerFlee': () => ORIG['Combat.playerFlee'](),
    'Combat.playerEndTurn': () => ORIG['Combat.playerEndTurn'](), // v3.285.0: el botón Terminar turno
    'Combat.petCommand': (o, order, targetId) => ORIG['Combat.petCommand'](order, targetId || (o && o.target)), // v3.257.0: la orden a la mascota
    'Combat.setTarget': (o, id) => ORIG['Combat.setTarget'](id),
    'Explore.explore': () => ORIG['Explore.explore'](),
    'Explore.choose': (o, idx, opts) => ORIG['Explore.choose'](idx, opts || {}),
    'Explore.proceed': (o, opts) => ORIG['Explore.proceed'](opts || {}), // v3.244.0: volver con el botín o seguir explorando
    'Explore.rest': () => ORIG['Explore.rest'](),
    'Inventory.equip': (o, ...a) => ORIG['Inventory.equip'](...a),
    'Inventory.unequip': (o, ...a) => ORIG['Inventory.unequip'](...a),
    'Inventory.use': (o, ...a) => ORIG['Inventory.use'](...a),
    'Inventory.drop': (o, ...a) => ORIG['Inventory.drop'](...a),
    'Tame.feed': (o, ...a) => ORIG['Tame.feed'](...a),
    'Tame.healWithPotion': (o, ...a) => ORIG['Tame.healWithPotion'](...a),
    // v3.11.1: votar qué hacer con lo que apareció en el camino (con el héroe del invitado)
    'Travel.decide': (o, choice, opts) => ORIG['Travel.decide'](choice, opts || {}),
    // v3.21: gente en el camino (lo hace el héroe del que eligió: paga o da él)
    'Travel.meet': (o, choice) => ORIG['Travel.meet'](choice),
    // v3.9: cualquiera del grupo puede avanzar en el camino
    'Travel.step': () => {
      const t = A.State.traveling;
      if (!t || t.completed) return { ok: false, error: 'No hay viaje activo.' };
      const last = t.events[t.events.length - 1];
      if (last && (last.kind === 'creature' || last.kind === 'people') && !last.resolved) return { ok: false, error: 'Primero hay que resolver lo que apareció en el camino.' };
      if (A.State.combat || hostBusySceneOpen()) return { ok: false, error: 'Esperá a que termine lo que está pasando.' };
      return ORIG['Travel.step']();
    },
    // v3.12: cualquiera del grupo puede dar la vuelta (o seguir) a mitad de camino
    'Travel.turnBack': () => {
      const t = A.State.traveling;
      if (!t || t.completed) return { ok: false, error: 'No hay viaje activo.' };
      const last = t.events[t.events.length - 1];
      if (last && (last.kind === 'creature' || last.kind === 'people') && !last.resolved) return { ok: false, error: 'Primero hay que resolver lo que apareció en el camino.' };
      if (A.State.combat || hostBusySceneOpen()) return { ok: false, error: 'Esperá a que termine lo que está pasando.' };
      return ORIG['Travel.turnBack']();
    },
  };
  // v3.9: lo que corre como el anfitrión (no con el héroe del invitado)
  const RPC_AS_HOST = { 'Travel.step': true, 'Travel.turnBack': true };
  function hostBusySceneOpen() { return !!(A.State.ui && A.State.ui.openModal); }

  function plain(v) {
    if (v === undefined) return null;
    try { return JSON.parse(JSON.stringify(v)); } catch (e) { return null; }
  }

  function runRpc(hid, fn, args) {
    const hero = A.State.heroById(hid);
    const m = P.members[hid];
    if (!hero || !m || !m.together) return { ok: false, error: 'Ahora no están juntos.' };
    const f = RPC[fn];
    if (!f) return { ok: false, error: 'Eso no se puede hacer en grupo.' };
    let result = null;
    try {
      if (RPC_AS_HOST[fn]) result = f(...args);
      else A.State.withHero(hero, () => { result = f(...args); });
    } catch (e) {
      console.error('[Party] rpc', fn, e);
      return { ok: false, error: 'Algo salió mal.' };
    }
    return { ok: true, result: plain(result) };
  }

  // ---------- Lo que se le avisa al compañero ----------

  function pushChronicle(hid, entry) {
    if (!isHost()) return;
    (P.outChron[hid] || (P.outChron[hid] = [])).push(entry);
    scheduleSnap();
  }

  /** Un aviso para un héroe (descansó, encontró algo...): si es el propio se muestra acá. */
  function notify(hid, note) {
    if (!note) return;
    if (!isHost() || hid === P.localHid) { showNote(note); return; }
    (P.outNotes[hid] || (P.outNotes[hid] = [])).push({ note });
    scheduleSnap();
  }

  /** Abre una pantalla en la compu del compañero (ej.: domar la criatura que eligió). */
  function openRemoteModal(hid, id, payload) {
    if (!isHost()) return;
    (P.outNotes[hid] || (P.outNotes[hid] = [])).push({ modal: id, payload });
    scheduleSnap();
  }

  function showNote(note) {
    if (A.Views && A.Views.World && A.Views.World.showNote) A.Views.World.showNote(note);
    else if (note.text) toast(note.text);
  }

  // ============================================================
  // Invitado
  // ============================================================

  async function join(code) {
    if (!A.State.player) return { ok: false, error: 'Primero creá tu personaje.' };
    const clean = A.Link ? A.Link.cleanCode(code) : '';
    if (!clean || clean.length < 6) return { ok: false, error: 'El código tiene 6 letras y números (por ejemplo K7Q-2XP).' };
    if (A.State.combat || A.State.traveling) return { ok: false, error: 'Terminá la pelea o el viaje antes de unirte.' };
    if (P.role) leave(true);
    if (!A.Link || !A.Link.available()) return { ok: false, error: A.Link ? A.Link.errorText({ type: 'browser-incompatible' }) : 'No se pudo cargar la conexión.' };
    P.role = 'guest';
    P.status = 'connecting';
    P.error = '';
    P.code = clean;
    P.localHid = myHid();
    P.together = true;
    changed();
    try {
      linkGen += 1;
      await A.Link.join(clean);
    } catch (err) {
      return fail(err);
    }
    if (P.role !== 'guest') return { ok: false };
    saveCode('guest', clean);
    P.status = 'joining';
    changed();
    sendHello();
    return { ok: true };
  }

  function sendHello() {
    clearTimeout(P.retryTimer);
    if (!isGuest()) return;
    A.Link.send({ t: 'hello', v: VERSION, hid: P.localHid, hero: A.State.me(), world: pickWorld(A.State.world) });
  }

  function guestOnMessage(msg) {
    switch (msg.t) {
      case 'welcome': {
        P.localHid = msg.hid;
        P.hostHid = msg.hostHid;
        P.code = msg.code || P.code;
        P.status = 'connected';
        P.together = msg.together !== false; // v3.9: si estás en otro lugar, entrás separado
        P.members = {};
        for (const m of msg.members || []) P.members[m.hid] = m;
        setRegistry(P.localHid, A.State.me());
        A.State.addChronicle({ type: 'system', text: `Te uniste al grupo de ${hostName()}.` });
        if (P.together) toast(`Te uniste al grupo de ${hostName()}.`, 'good');
        else if (msg.wait) toast(`Te uniste al grupo de ${hostName()}. Está peleando o viajando: esperás afuera y se juntan apenas termine.`, 'good');
        else {
          const hm = P.members[P.hostHid];
          toast(`Te uniste al grupo de ${hostName()}. Está en ${regionName(hm && hm.regionId)}: viajá hasta ahí y tocá "Juntarse".`, 'good');
        }
        changed();
        return;
      }
      case 'busy': {
        P.status = msg.regroup || msg.separate ? 'connected' : 'busy';
        const who = msg.name || hostName();
        if (msg.separate) toast(`${who} está en medio de algo. Separate cuando termine.`);
        else if (msg.regroup && msg.later) toast(`${who} está peleando o viajando. Se juntan solos apenas termine.`);
        else if (msg.regroup) toast(`${who} está en medio de algo. Probá en un rato.`);
        else say(`${who} está peleando o viajando. Entrás apenas termine…`);
        changed();
        if (!msg.regroup && !msg.separate) P.retryTimer = setTimeout(sendHello, RETRY_MS);
        return;
      }
      case 'reject': {
        const why = msg.why === 'full' ? `El grupo ya está completo (son ${MAX_MEMBERS} jugadores como mucho).`
          : msg.why === 'version' ? 'El que creó el grupo tiene otra versión del juego. Actualicen todos con Ctrl+F5.'
            : 'No te dejaron entrar.';
        P.error = why;
        leave(true);
        P.status = 'error';
        P.error = why;
        changed();
        return;
      }
      case 'snap': return applySnap(msg);
      case 'release': return onRelease(msg); // v3.3
      case 'invite': return onInvite(msg);   // v3.35: el anfitrión tocó "Juntarnos"
      case 'leadok': return becomeLeader(msg); // v3.82: te toca guiar el grupo
      case 'move': return moveTo(msg.code, msg.leader); // v3.82: el grupo se pasa a otro
      case 'ptoast': return toast(msg.text, msg.kind); // v3.45
      case 'gift': return receiveGift(msg);
      case 'giftres': return onGiftRes(msg);
      case 'rpcres': {
        const cb = P.pending.get(msg.id);
        if (cb) { P.pending.delete(msg.id); cb(msg); }
        if (!msg.ok && msg.error) toast(msg.error, 'bad');
        return;
      }
      case 'bye': {
        const name = hostName();
        leave(true);
        A.State.addChronicle({ type: 'system', text: `${name} cerró el grupo. Seguís por tu cuenta.` });
        toast(`${name} cerró el grupo. Seguís por tu cuenta.`);
        changed();
        return;
      }
      default:
    }
  }

  function rpc(fn, args, onResult) {
    const id = `${Date.now().toString(36)}${(++P.rpcSeq).toString(36)}`;
    if (onResult) P.pending.set(id, onResult);
    const ok = A.Link.send({ t: 'rpc', id, fn, args: plain(args) || [] });
    if (!ok) toast('No hay conexión con tu compañero.', 'bad');
  }

  // ---------- Aplicar la foto del anfitrión ----------

  /**
   * v3.96: cada foto que llega se compara con lo que ya hay: solo se avisa (y se
   * redibuja) lo que cambió de verdad. Antes cada foto redibujaba la ficha, las
   * crónicas, el botón del grupo y la pelea, aunque nada hubiera cambiado.
   */
  function applySnap(snap) {
    const beforeGroup = P.groupSig || '';
    P.members = {};
    for (const m of snap.members || []) P.members[m.hid] = m;
    P.hostHid = snap.hostHid || P.hostHid;
    if (P.status !== 'connected') P.status = 'connected';
    const wasTogether = P.together;
    P.together = !!snap.together;
    let dirty = false; // hay algo para guardar en esta compu

    if (snap.chron && snap.chron.length) { for (const e of snap.chron) addMyChronicle(e); dirty = true; }

    P.prop = snap.together ? (snap.prop || null) : null; // v3.45
    if (!snap.together) {
      P.lastAct = '';
      if (wasTogether) exitMirror();
      P.groupSig = sig([snap.members, snap.hostHid, false]);
      if (wasTogether || P.groupSig !== beforeGroup) changed();
      if (snap.notes) for (const n of snap.notes) handleNote(n);
      return;
    }
    if (!A.State.party) setRegistry(P.localHid, A.State.me());

    // Los compañeros (para sus tarjetas). v3.2: pueden ser hasta tres
    let matesChanged = false;
    const heroes = snap.heroes || {};
    for (const hid of Object.keys(heroes)) {
      if (hid === P.localHid) continue;
      const h = heroes[hid];
      h._hid = hid;
      const old = A.State.party.heroes[hid];
      if (!old || sig(old) !== sig(h)) matesChanged = true;
      A.State.party.heroes[hid] = h;
      if (!A.State.party.order.includes(hid)) {
        if (hid === P.hostHid) A.State.party.order.unshift(hid); else A.State.party.order.push(hid);
        matesChanged = true;
      }
    }
    // los que ya no van juntos se borran (salvo que sigan en la pelea, por sus tarjetas)
    const fighting = snap.combat && Array.isArray(snap.combat.heroIds) ? fightIds(snap.combat) : (A.State.combat && A.State.combat.party ? fightIds(A.State.combat) : []);
    for (const hid of Object.keys(A.State.party.heroes)) {
      if (hid === P.localHid || heroes[hid] || fighting.includes(hid)) continue;
      delete A.State.party.heroes[hid];
      A.State.party.order = A.State.party.order.filter((x) => x !== hid);
      matesChanged = true;
    }

    const wasOwned = P.mirror.owned;
    P.mirror.owned = !!snap.owned;
    const mine = snap.heroes && snap.heroes[P.localHid];
    let mineChanged = false;
    if (mine) {
      mine._hid = P.localHid;
      mineChanged = sig(mine) !== sig(A.State.player);
      if (mineChanged) { adoptHero(mine); dirty = true; }
    }
    if (!wasOwned && P.mirror.owned) closeLocalModals();

    if (applyWorld(snap.world, !wasTogether)) dirty = true;
    if (applyTravel(snap.traveling)) dirty = true;
    applyCombat(snap.combat);
    applyScene(snap.scene, snap.sceneSeq);
    if (snap.notes) for (const n of snap.notes) handleNote(n);
    if (!wasTogether) { P.lastAct = null; sendAct(); } // v3.45: que el anfitrión sepa qué estás haciendo
    // guardar en esta compu cómo quedó todo (sin mandárselo de vuelta)
    if (dirty || !wasTogether) {
      P.adopting = true;
      try { A.State.persist(); } finally { P.adopting = false; }
    }
    if (mineChanged) A.Bus.emitView('player:hp-changed', {});
    P.groupSig = sig([snap.members, snap.hostHid, true, snap.owned, snap.prop || null]);
    if (!wasTogether || matesChanged || P.groupSig !== beforeGroup) changed();
  }

  /** Toma la copia de su héroe que manda el anfitrión (y la guarda en esta compu). */
  function adoptHero(hero) {
    hero._hid = P.localHid;
    P.adopting = true;
    try {
      A.State.player = hero;
      if (A.State.party) A.State.party.heroes[P.localHid] = hero;
      A.State.persist();
    } finally {
      P.adopting = false;
    }
  }

  function addMyChronicle(e) {
    if (!e || !e.text) return;
    const list = A.State.chronicles || (A.State.chronicles = []);
    const last = list[0];
    if (last && last.text === e.text && last.day === e.day) { last.count = (last.count || 1) + 1; last.ts = e.ts || Date.now(); }
    else list.unshift({ ts: e.ts || Date.now(), type: e.type || 'note', text: e.text, regionId: e.regionId || null, day: e.day || null });
    if (list.length > 500) list.length = 500;
    A.Bus.emitView('chronicle:added', { entry: list[0] });
  }

  /** Devuelve true si algo del mundo cambió. */
  function applyWorld(w, teleport) {
    if (!w || !A.State.world) return false;
    const world = A.State.world;
    const from = world.regionId;
    const phase = world.phase;
    const day = world.day;
    const before = sig([world.regionId, world.day, world.phase, world.timeOfDay, world.timeProgress, !!world.restLock]);
    Object.assign(world, w);
    if (before === sig([world.regionId, world.day, world.phase, world.timeOfDay, world.timeProgress, !!world.restLock])) return false; // v3.96: igual que antes
    if (!Array.isArray(world.visited)) world.visited = [];
    if (w.regionId && !world.visited.includes(w.regionId)) world.visited.push(w.regionId);
    if (from !== w.regionId) {
      const region = A.Data.getById('regions', w.regionId);
      if (teleport) {
        P.adopting = true;
        try { A.State.addChronicle({ type: 'travel', text: `Te juntaste con ${hostName()} en ${region ? region.name : w.regionId}.` }); } finally { P.adopting = false; }
      }
      A.Bus.emitView('region:changed', { fromId: from, toId: w.regionId });
    }
    if (phase !== world.phase || day !== world.day) A.Bus.emitView('time:phase-changed', {});
    else A.Bus.emitView('time:advanced', {});
    return true;
  }

  /** Devuelve true si el viaje cambió. v3.96: si llega igual, no se redibuja la pantalla del viaje. */
  function applyTravel(t) {
    const had = !!A.State.traveling;
    if (had && t && sig(A.State.traveling) === sig(t)) return false;
    if (!had && !t) return false;
    A.State.traveling = t || null;
    if (!had && t) A.Bus.emitView('travel:started', {});
    else if (had && !t) A.Bus.emitView('travel:completed', {});
    else if (t) A.Bus.emitView('travel:step', {});
    return true;
  }

  const MIRROR_FIELDS_OPTIONAL = ['passives', 'itemUsed', 'itemSurvivor', 'powerCd', 'fury', 'energy', 'targetInstanceId', 'result', 'goneHids', 'fleeAttempts', 'fledHids', 'rescue', 'spellCd', 'techCd', 'yieldHids', 'duel']; // v3.13: spellCd y techCd · v3.51: duelos

  function applyCombat(cs) {
    const cur = A.State.combat;
    if (!cs) {
      if (cur && P.mirror.combatId) {
        if (cur.result) return; // el resultado queda hasta que toque Continuar
        A.State.combat = null;
        P.mirror.combatId = null;
        A.Bus.emitView('combat:ended', {});
      }
      return;
    }
    if (P.mirror.dismissed === cs.id) return; // ya lo cerró
    if (!cur || cur.id !== cs.id) {
      if (cs.logFrom !== 0) { A.Link.send({ t: 'resync' }); return; }
      const c = {};
      for (const k of Object.keys(cs)) if (k !== 'logFrom' && k !== 'logAdd') c[k] = cs[k];
      c.log = [];
      A.State.combat = c;
      P.mirror.combatId = cs.id;
      P.mirror.combatSig = sig(Object.keys(cs).filter((k) => k !== 'logFrom' && k !== 'logAdd' && k !== 'log').map((k) => [k, cs[k]]));
      A.Bus.emitView('combat:started', {});
      appendLog(c, cs.logAdd || []);
      if (c.result) A.Bus.emitView('combat:ended', { result: c.result });
      return;
    }
    if (cs.logFrom > cur.log.length) { A.Link.send({ t: 'resync' }); return; }
    // v3.96: si no hay nada nuevo en la pelea, no se redibuja
    const fresh0 = (cs.logAdd || []).length - (cur.log.length - cs.logFrom);
    const csSig = sig(Object.keys(cs).filter((k) => k !== 'logFrom' && k !== 'logAdd' && k !== 'log').map((k) => [k, cs[k]]));
    if (fresh0 <= 0 && csSig === P.mirror.combatSig) return;
    P.mirror.combatSig = csSig;
    const hadResult = cur.result;
    for (const k of MIRROR_FIELDS_OPTIONAL) if (!(k in cs)) delete cur[k];
    for (const k of Object.keys(cs)) if (k !== 'logFrom' && k !== 'logAdd' && k !== 'log') cur[k] = cs[k];
    const fresh = (cs.logAdd || []).slice(cur.log.length - cs.logFrom);
    appendLog(cur, fresh);
    if (!hadResult && cur.result) A.Bus.emitView('combat:ended', { result: cur.result });
    else if (!fresh.length) A.Bus.emitView('combat:turn', {});
  }

  function appendLog(c, entries) {
    for (const e of entries) {
      c.log.push(e);
      A.Bus.emitView('combat:action', e);
    }
  }

  function applyScene(sc, seq) {
    const ui = A.State.ui;
    const open = ui.openModal === 'event' && P.mirror.sceneOpen;
    if (sc) {
      const key = `${seq}`;
      if (!open || key !== P.mirror.sceneKey) {
        P.mirror.sceneKey = key;
        P.mirror.sceneOpen = true;
        A.State.openModal('event', sc);
      } else {
        ui.modalPayload = sc;
      }
    } else if (open) {
      P.mirror.sceneOpen = false;
      P.mirror.sceneKey = null;
      A.State.closeModal();
    } else {
      P.mirror.sceneOpen = false;
    }
  }

  /** Si el anfitrión empezó algo compartido, las pantallas propias (tienda, mochila) se cierran. */
  function closeLocalModals() {
    const id = A.State.ui && A.State.ui.openModal;
    if (!id || id === 'event' || id === 'party' || id === 'journal' || id === 'rules' || String(id).startsWith('combat-')) return;
    A.State.closeModal();
    toast(`${hostName()} empezó algo: van juntos.`);
  }

  function handleNote(n) {
    if (!n) return;
    if (n.note) showNote(n.note);
    if (n.modal) A.State.openModal(n.modal, n.payload || {});
  }

  /**
   * Sale del modo "espejo": lo compartido se borra y queda el héroe propio como estaba.
   * v3.3: opts.keepCombat deja la pelea en pantalla (su resultado) sin redibujar todo.
   */
  function exitMirror(opts) {
    const keep = !!(opts && opts.keepCombat);
    if (A.State.combat && P.mirror.combatId && !keep) A.State.combat = null;
    if (A.State.ui && A.State.ui.openModal === 'event' && P.mirror.sceneOpen) A.State.closeModal();
    if (A.State.traveling) {
      // si el anfitrión iba viajando, el invitado queda en el lugar de salida
      A.State.world.regionId = A.State.traveling.fromId || A.State.world.regionId;
      A.State.traveling = null;
    }
    P.mirror = { owned: false, combatId: null, dismissed: null, sceneKey: null, sceneOpen: false };
    if (A.State.party && A.State.party.heroes) {
      for (const hid of Object.keys(A.State.party.heroes)) if (hid !== P.localHid) delete A.State.party.heroes[hid];
    }
    A.State.persist();
    if (!keep && A.Views && A.Views.Shell && A.Views.Shell.rerender) A.Views.Shell.rerender();
  }

  // ---------- Juntos / separados ----------

  function separate() {
    if (!guestTogether()) return { ok: false };
    if (P.mirror.owned || A.State.combat) return { ok: false, error: `Esperá a que termine lo que están haciendo con ${hostName()}.` };
    A.Link.send({ t: 'together', on: false });
    return { ok: true };
  }

  function regroup() {
    if (!isGuest() || P.status !== 'connected' || P.together) return { ok: false };
    if (A.State.combat || A.State.traveling) return { ok: false, error: 'Terminá la pelea o el viaje primero.' };
    // v3.9: solo si están en el mismo lugar
    const hm = P.members[P.hostHid];
    const here = A.State.world ? A.State.world.regionId : null;
    if (hm && hm.regionId && here && hm.regionId !== here && !hm.traveling) return { ok: false, error: `Para juntarte con ${hostName()}, viajá hasta ${regionName(hm.regionId)}.` };
    A.Link.send({ t: 'together', on: true, hero: A.State.me(), regionId: here });
    return { ok: true };
  }

  /** v3.35: (anfitrión) "Separarnos": los que van con vos siguen por su cuenta, acá mismo. */
  function split() {
    if (!isHost() || P.status !== 'connected') return { ok: false };
    const list = guestsTogether();
    if (!list.length) return { ok: false };
    if (hostBusy()) return { ok: false, error: 'Esperá a que termine la pelea, el viaje o la escena.' };
    for (const hid of list) release(hid, { why: 'split' });
    toast(list.length > 1 ? 'Se separaron: cada uno va por su lado.' : `Te separaste de ${(P.members[list[0]] || {}).name || 'tu compañero'}.`);
    return { ok: true };
  }

  /** v3.35: (anfitrión) los que están en tu mismo lugar pero por su cuenta. */
  function hereApart() {
    if (!isHost()) return [];
    const here = A.State.world ? A.State.world.regionId : null;
    return guestHids().filter((h) => {
      const m = P.members[h];
      return m && !m.together && m.online !== false && !m.traveling && (!m.regionId || m.regionId === here);
    });
  }

  /** v3.35: (anfitrión) "Juntarnos": les pide a los que están acá que se junten con vos. */
  function invite() {
    if (!isHost() || P.status !== 'connected') return { ok: false };
    if (hostBusy()) return { ok: false, error: 'Esperá a que termine la pelea, el viaje o la escena.' };
    const list = hereApart();
    if (!list.length) return { ok: false, error: 'Para juntarse tienen que estar en el mismo lugar.' };
    for (const hid of list) if (P.peerOf[hid]) A.Link.send({ t: 'invite', name: A.State.me().name }, P.peerOf[hid]);
    return { ok: true, count: list.length };
  }

  /** v3.35: (invitado) el anfitrión te llama: te juntás solo si se puede. */
  function onInvite(msg) {
    if (!isGuest() || P.together) return;
    const r = regroup();
    if (r && r.error) toast(`${msg.name || hostName()} quiere juntarse, pero: ${r.error}`, 'bad');
  }

  // ============================================================
  // v3.82: pasar el mando
  //   Dos (o más) invitados en el mismo lugar, lejos del anfitrión, no
  //   podían juntarse: lo compartido corre siempre en la compu del
  //   anfitrión. Ahora el que toca "Juntarme" abre el grupo de nuevo
  //   (con un código que eligió él) y todos se pasan solos: los que
  //   están en su mismo lugar entran juntos, los demás (el anfitrión de
  //   antes también) quedan en el grupo, por su cuenta donde estaban.
  // ============================================================

  /** (invitado) los compañeros que están en tu mismo lugar, por su cuenta (sin contar al anfitrión). */
  function matesHere() {
    if (!isGuest() || P.status !== 'connected' || P.together) return [];
    const here = A.State.world ? A.State.world.regionId : null;
    if (!here) return [];
    return guestHids().filter((h) => {
      const m = P.members[h];
      return h !== P.localHid && m && !m.together && m.online !== false && !m.traveling && m.regionId === here;
    });
  }

  /** (invitado) "Juntarme con…" un compañero que no es el anfitrión: pedirle el mando. */
  function lead() {
    if (!isGuest() || P.status !== 'connected' || P.together) return { ok: false };
    if (A.State.combat || A.State.traveling) return { ok: false, error: 'Terminá la pelea o el viaje primero.' };
    if (!matesHere().length) return { ok: false, error: 'Para juntarse tienen que estar en el mismo lugar.' };
    const code = A.Link.newCode();
    const ok = A.Link.send({ t: 'lead', code, regionId: A.State.world ? A.State.world.regionId : null });
    if (!ok) return { ok: false, error: `No hay conexión con ${hostName()}.` };
    return { ok: true };
  }

  /** (anfitrión) un invitado pide el mando para juntarse con otro. */
  function hostLead(hid, msg, peerId) {
    if (!hid || !P.members[hid]) return;
    const code = A.Link.cleanCode(msg.code);
    const no = (error) => A.Link.send({ t: 'rpcres', id: 'lead', ok: false, error }, peerId);
    if (code.length < 6) return no('No se pudo armar el grupo nuevo. Probá de nuevo.');
    if (P.handing) return no('Ya se están pasando a otro grupo.');
    const me = A.State.me();
    const withMe = guestsTogether();
    if (withMe.length) {
      const names = withMe.map((h) => (P.members[h] || {}).name).filter(Boolean).join(' y ');
      return no(`${me.name} anda con ${names}. Para juntarte, viajá hasta ${regionName(A.State.world && A.State.world.regionId)}.`);
    }
    const leader = P.members[hid].name || 'tu compañero';
    P.handing = true;
    for (const h of guestHids()) if (h !== hid && P.peerOf[h]) A.Link.send({ t: 'move', code, leader }, P.peerOf[h]);
    A.Link.send({ t: 'leadok', code }, peerId);
    // el que era anfitrión también se pasa: queda en el grupo, por su cuenta donde está
    setTimeout(() => moveTo(code, leader), 400);
  }

  /** (invitado) te toca guiar el grupo: abrirlo de nuevo con el código que elegiste. */
  async function becomeLeader(msg) {
    const code = A.Link.cleanCode(msg.code);
    const r = await create(code);
    if (!r || !r.ok) { toast(r && r.error ? r.error : 'No se pudo abrir el grupo nuevo.', 'bad'); return; }
    if (r.code !== code) toast(`No se pudo usar el código de siempre: pasales el nuevo, ${A.Link.prettyCode(r.code)}.`, 'bad');
    A.State.addChronicle({ type: 'system', text: 'Ahora guiás el grupo.' });
    toast('Ahora guiás el grupo. Tus compañeros se pasan solos en un momento.', 'good');
    changed();
  }

  /** Pasarse al grupo de otro (el que tocó "Juntarme"). Si estás peleando o de viaje, entrás al terminar. */
  function moveTo(code, leader) {
    const clean = A.Link.cleanCode(code);
    if (!clean) return;
    const apart = !isGuest() || !P.together;
    const trip = A.State.traveling; // un viaje propio sigue (no es el del anfitrión)
    leave(true);
    if (apart && trip && !A.State.traveling) A.State.traveling = trip;
    P.move = { code: clean, leader: leader || 'tu compañero', tries: 0 };
    A.State.addChronicle({ type: 'system', text: `${P.move.leader} ahora guía el grupo.` });
    toast(`${P.move.leader} ahora guía el grupo. Te pasás a su grupo…`);
    changed();
    clearTimeout(P.moveTimer);
    P.moveTimer = setTimeout(tryMove, 800);
  }

  async function tryMove() {
    clearTimeout(P.moveTimer);
    const mv = P.move;
    if (!mv) return;
    if (P.role) { P.move = null; return; } // ya entraste (o abriste) otro grupo
    if (A.State.combat || A.State.traveling) { P.moveTimer = setTimeout(tryMove, MOVE_MS); return; }
    mv.tries += 1;
    const r = await join(mv.code);
    if (P.move !== mv) return;
    if (r && r.ok) { P.move = null; return; }
    if (mv.tries < MOVE_TRIES) { P.status = 'idle'; P.error = ''; P.moveTimer = setTimeout(tryMove, MOVE_MS); return; }
    P.move = null;
    toast(`No se pudo entrar al grupo de ${mv.leader}. Pedile el código: ${A.Link.prettyCode(mv.code)}.`, 'bad');
    changed();
  }

  // ============================================================
  // v3.2: pasarse cosas entre jugadores
  //   El que da la saca de su mochila y la manda (por el anfitrión).
  //   El que recibe la guarda y avisa. Si no le entra, está ocupado o no
  //   contesta, vuelve a la mochila del que la dio (nada se pierde).
  // ============================================================

  const GIFT_MS = 15000;

  /** ¿Se puede dar algo ahora? { ok, why } */
  function canGive() {
    if (!P.role || P.status !== 'connected') return { ok: false, why: 'Para pasar cosas tienen que estar en un grupo.' };
    if (A.State.combat && !A.State.combat.result) return { ok: false, why: 'En plena pelea no se pueden pasar cosas.' };
    if (isHost() && hostBusy()) return { ok: false, why: 'Esperá a que termine el viaje o la escena.' };
    if (isGuest() && (P.mirror.owned || (A.State.traveling && !A.State.traveling.completed))) return { ok: false, why: 'Esperá a que termine el viaje o la escena.' };
    if (!allyHids().length) return { ok: false, why: 'No hay nadie más en el grupo.' };
    return { ok: true };
  }

  function itemLabel(itemId, qty) {
    const d = A.Inventory && A.Inventory.resolveData ? A.Inventory.resolveData(itemId) : A.Data.getById('items', itemId);
    if (itemId === '$coins') return A.Currency.formatPrice(qty);
    return `${d ? d.name : 'algo'}${qty > 1 ? ` ×${qty}` : ''}`;
  }

  /** Dar a un compañero. itemId '$coins' = monedas (qty en cobre). */
  function give(toHid, itemId, qty) {
    const can = canGive();
    if (!can.ok) return can;
    const m = P.members[toHid];
    if (!m || toHid === P.localHid || (isHost() && !P.peerOf[toHid])) return { ok: false, why: 'Ese compañero ya no está en el grupo.' };
    const me = A.State.me();
    let n = Math.max(1, Math.floor(Number(qty) || 1));
    if (itemId === '$coins') {
      if (!A.Currency.canPay(n)) return { ok: false, why: 'No tenés tanto.' };
      A.State.withHero(me, () => A.Currency.pay(n));
    } else {
      const d = A.Inventory && A.Inventory.resolveData ? A.Inventory.resolveData(itemId) : null;
      const slot = (me.inventory || []).find((s) => s.itemId === itemId);
      if (!d || !slot) return { ok: false, why: 'No lo tenés en la mochila.' };
      if (d.subtype === 'coin') return { ok: false, why: 'Las monedas se pasan desde el panel del grupo.' };
      n = Math.min(n, slot.qty);
      A.State.withHero(me, () => A.State.removeItem(itemId, n));
    }
    const id = `g${Date.now().toString(36)}${(++P.rpcSeq).toString(36)}`;
    const g = { to: toHid, name: m.name, itemId, qty: n };
    g.timer = setTimeout(() => giftBack(id, 'timeout'), GIFT_MS);
    P.gifts.set(id, g);
    const msg = { t: 'gift', id, from: P.localHid, fromName: me.name, to: toHid, itemId, qty: n };
    if (isHost()) A.Link.send(msg, P.peerOf[toHid]);
    else A.Link.send(msg);
    A.State.persist();
    toast(`Le estás pasando ${itemLabel(itemId, n)} a ${m.name}…`);
    return { ok: true, pending: true };
  }

  /** Llega algo de un compañero. */
  function receiveGift(msg) {
    const me = A.State.me();
    let ok = false;
    let why = '';
    const coins = msg.itemId === '$coins';
    const d = coins ? null : (A.Inventory && A.Inventory.resolveData ? A.Inventory.resolveData(msg.itemId) : null);
    if (!me || (!coins && !d)) why = 'unknown';
    else if (isGuest() && P.mirror.owned) why = 'busy';
    else if (coins) { A.State.withHero(me, () => A.Currency.add(msg.qty)); ok = true; }
    else {
      const slot = (me.inventory || []).find((s) => s.itemId === msg.itemId);
      const stack = d.stack || 1;
      if (slot && stack > 1 && slot.qty + msg.qty > stack) why = 'full';
      else ok = !!A.State.withHero(me, () => A.State.addItem(msg.itemId, msg.qty));
      if (!ok && !why) why = 'full';
    }
    const from = msg.fromName || 'Tu compañero';
    if (ok) {
      const text = `${from} te dio ${itemLabel(msg.itemId, msg.qty)}.`;
      A.State.withHero(me, () => A.State.addChronicle({ type: 'loot', text }));
      toast(text, 'good', coins ? 'coins' : 'bag');
      A.Bus.emit('inventory:changed');
      A.State.persist();
    }
    const res = { t: 'giftres', id: msg.id, to: msg.from, ok, why };
    if (isHost()) { if (P.peerOf[msg.from]) A.Link.send(res, P.peerOf[msg.from]); }
    else A.Link.send(res);
  }

  /** La respuesta del que recibía. */
  function onGiftRes(msg) {
    const g = P.gifts.get(msg.id);
    if (!g) return;
    if (!msg.ok) { giftBack(msg.id, msg.why || 'fail'); return; }
    clearTimeout(g.timer);
    P.gifts.delete(msg.id);
    const text = `Le diste ${itemLabel(g.itemId, g.qty)} a ${g.name}.`;
    A.State.withHero(A.State.me(), () => A.State.addChronicle({ type: 'loot', text }));
    toast(text, 'good', g.itemId === '$coins' ? 'coins' : 'bag');
  }

  /** No llegó: vuelve a tu mochila (aunque esté llena: no se pierde). */
  function giftBack(id, why) {
    const g = P.gifts.get(id);
    if (!g) return;
    clearTimeout(g.timer);
    P.gifts.delete(id);
    const me = A.State.me();
    if (!me) return;
    A.State.withHero(me, () => {
      if (g.itemId === '$coins') { A.Currency.add(g.qty); return; }
      if (!A.State.addItem(g.itemId, g.qty)) {
        me.inventory.push({ itemId: g.itemId, qty: g.qty });
        A.Bus.emit('inventory:changed');
        A.State.persist();
      }
    });
    const reason = why === 'full' ? `a ${g.name} no le entra en la mochila`
      : why === 'busy' ? `${g.name} está en medio de algo`
        : why === 'gone' ? `${g.name} ya no está en el grupo` : `no le llegó a ${g.name}`;
    toast(`No se pudo: ${reason}. Te devolvimos ${itemLabel(g.itemId, g.qty)}.`, 'bad');
  }

  // ============================================================
  // Salir
  // ============================================================

  let linkGen = 0; // v3.82: cada conexión nueva invalida el cierre tardío de la anterior
  function leave(silent) {
    clearTimeout(P.retryTimer);
    // v3.2: lo que estaba en camino vuelve
    for (const id of [...P.gifts.keys()]) giftBack(id, 'gone');
    clearTimeout(snapTimer);
    snapTimer = null;
    const role = P.role;
    if (role && A.Link) {
      try { A.Link.send({ t: 'bye' }); } catch (e) { /* nada */ }
      // v3.82: si enseguida se abre otro grupo (o se entra a otro), este cierre tardío no lo corta
      const gen = ++linkGen;
      setTimeout(() => { if (gen === linkGen) A.Link.close(); }, 150);
    }
    if (role === 'guest') exitMirror();
    if (role === 'host' && A.State.combat && A.State.combat.party && A.Combat && A.Combat.dropHero) {
      for (const hid of guestHids()) A.Combat.dropHero(hid);
    }
    P.role = null;
    P.status = 'idle';
    P.members = {};
    P.peerOf = {};
    P.hidOfPeer = {};
    P.outChron = {};
    P.outNotes = {};
    P.dirty = {};
    P.sent = {};
    P.pending.clear();
    P.together = true;
    P.handing = false;
    P.mirror = { owned: false, combatId: null, dismissed: null, sceneKey: null, sceneOpen: false };
    if (!(A.State.combat && A.State.combat.party)) A.State.party = null;
    if (!silent) changed();
  }

  function onLinkClose(peerId) {
    if (isHost()) {
      const hid = P.hidOfPeer[peerId];
      if (hid) removeMember(hid, 'lost');
      return;
    }
    if (isGuest()) {
      const name = hostName();
      const was = P.status;
      leave(true);
      if (was === 'connected' || was === 'joining' || was === 'busy') {
        A.State.addChronicle({ type: 'system', text: `Se cortó la conexión con ${name}. Seguís por tu cuenta.` });
        toast(`Se cortó la conexión con ${name}. Seguís por tu cuenta.`, 'bad');
      }
      changed();
    }
  }

  // ---------- Último código (para volver a conectarse rápido) ----------

  function saveCode(role, code) { try { sessionStorage.setItem(`aventurs:party:${role}`, code); } catch (e) { /* nada */ } }
  function lastCode(role) { try { return sessionStorage.getItem(`aventurs:party:${role}`) || ''; } catch (e) { return ''; } }

  // ============================================================
  // El invitado: lo compartido se pide al anfitrión
  // ============================================================

  function stub(name) {
    if (name === 'Explore.choose' || name === 'Explore.rest') return null;
    if (name.startsWith('Combat.player')) return { pending: true };
    return { ok: true, pending: true };
  }

  /** v3.45: el anfitrión con compañeros al lado: viajar (y explorar si alguno está ocupado) se pregunta. */
  function hostRoute(name, args) {
    if (!isHost() || P.running || !guestsTogether().length) return PASS;
    if (name === 'Travel.start') return propose(P.hostHid, { kind: 'travel', toId: args[0], route: args[1] });
    if (name === 'Explore.explore' && othersBusy(P.hostHid)) {
      const r = propose(P.hostHid, { kind: 'explore' });
      if (r && r.ok === false && r.error) toast(r.error, 'bad');
      return r;
    }
    return PASS;
  }

  function guestRoute(name, args) {
    if (isHost()) return hostRoute(name, args);
    if (!isGuest() || P.status !== 'connected') return PASS;
    // Viajar: en grupo decide el anfitrión
    if (name.startsWith('Travel.')) {
      if (!P.together) return PASS;
      // v3.9: avanzar en el camino lo puede tocar cualquiera (lo hace el anfitrión)
      // v3.12: dar la vuelta, también
      if ((name === 'Travel.step' || name === 'Travel.turnBack') && A.State.traveling && !A.State.traveling.completed) {
        rpc(name, [{}], (res) => {
          const r = res && res.result;
          if (res && res.ok !== false && r && r.ok === false && r.error) toast(r.error, 'bad');
        });
        return { ok: true, pending: true };
      }
      // v3.11.1: lo que aparece en el camino lo votan todos (el voto lo cuenta el anfitrión)
      if ((name === 'Travel.decide' || name === 'Travel.meet') && A.State.traveling && !A.State.traveling.completed) {
        rpc(name, [{}].concat(args), (res) => {
          const r = res && res.result;
          if (res && res.ok !== false && r && r.ok === false && r.error) toast(r.error, 'bad'); // (si falló el pedido, ya avisa rpcres)
        });
        return { ok: true, pending: true };
      }
      // v3.45: cualquiera propone a dónde ir; se va cuando todos dicen "listo"
      if (name === 'Travel.start') {
        if (A.State.combat) return { ok: false, error: 'Primero terminen la pelea.' };
        if (A.State.traveling && !A.State.traveling.completed) return { ok: false, error: 'Ya están en camino.' };
        const check = A.Travel.canTravelToDetailed ? A.Travel.canTravelToDetailed(args[0]) : { ok: true };
        if (!check.ok) return { ok: false, error: check.error || 'No se puede ir para allá desde acá.', locked: !!check.locked };
        A.Link.send({ t: 'prop', kind: 'travel', toId: args[0], route: Array.isArray(args[1]) ? args[1] : null });
        return { ok: true, pending: true, proposed: true };
      }
      return { ok: false, error: `En grupo, eso lo hace ${hostName()}. Para ir por tu cuenta, tocá "Separarse" (en el mapa o en el grupo).`, separable: true };
    }
    if (!P.together) return PASS;

    if (name === 'Combat.start') return false; // las peleas en grupo las arranca el anfitrión
    if (name.startsWith('Combat.')) {
      if (!A.State.combat || !P.mirror.combatId) return PASS;
      if (name === 'Combat.finish') {
        P.mirror.dismissed = A.State.combat.id;
        A.State.combat = null;
        P.mirror.combatId = null;
        return undefined;
      }
      if (name === 'Combat.setTarget') {
        const c = A.State.combat;
        const t = c.enemies.find((e) => e.instanceId === args[0] && e.hp > 0);
        if (t) { c.targetInstanceId = args[0]; A.Bus.emitView('combat:target-changed', { instanceId: args[0] }); }
        rpc(name, [{}, args[0]]);
        return undefined;
      }
      rpc(name, [{ target: A.State.combat.targetInstanceId }].concat(args));
      return stub(name);
    }
    if (name === 'Explore.explore') {
      rpc(name, [{}]);
      return { ok: true, pending: true };
    }
    if (name === 'Explore.rest') {
      rpc(name, [{}], (res) => { if (res && res.ok && res.result && res.result.text) showNote({ icon: res.result.kind === 'sleep' ? 'moon' : 'tent', text: res.result.text, chips: res.result.chips || [] }); });
      return null;
    }
    if (name === 'Explore.choose' || name === 'Explore.proceed') {
      if (!(A.State.ui.openModal === 'event' && P.mirror.sceneOpen)) return PASS;
      rpc(name, [{}].concat(args));
      return stub(name);
    }
    // Mochila y mascota: si el anfitrión maneja el héroe, se pide allá
    if (P.mirror.owned) {
      rpc(name, [{}].concat(args));
      return { ok: true, pending: true };
    }
    return PASS;
  }

  function wrap(obj, objName, fnName) {
    if (!obj || typeof obj[fnName] !== 'function') return;
    const key = `${objName}.${fnName}`;
    const orig = obj[fnName];
    ORIG[key] = orig;
    obj[fnName] = function (...args) {
      const r = guestRoute(key, args);
      if (r !== PASS) return r;
      return orig.apply(this, args);
    };
  }

  function installWrappers() {
    ['playerAttack', 'playerPowerAttack', 'playerCover', 'playerGuard', 'playerTechnique', 'playerSpell', 'playerUseItem', 'playerTame', 'playerFlee', 'playerEndTurn', 'petCommand', 'setTarget', 'finish', 'start'].forEach((f) => wrap(A.Combat, 'Combat', f));
    ['explore', 'choose', 'proceed', 'rest'].forEach((f) => wrap(A.Explore, 'Explore', f));
    ['start', 'step', 'cancel', 'decide', 'turnBack', 'meet'].forEach((f) => wrap(A.Travel, 'Travel', f)); // v3.11.1: decide (votar en el camino) · v3.12: turnBack
    ['equip', 'unequip', 'use', 'drop'].forEach((f) => wrap(A.Inventory, 'Inventory', f));
    ['feed', 'healWithPotion'].forEach((f) => wrap(A.Tame, 'Tame', f));
    // El anfitrión: lo que corre con el héroe del invitado lo marca para mandárselo
    const origWith = A.State.withHero;
    A.State.withHero = function (hero, fn) {
      const out = origWith.call(A.State, hero, fn);
      if (isHost() && !P.serializing && hero && hero !== A.State.me() && hero._hid) {
        P.dirty[hero._hid] = true;
        scheduleSnap();
      }
      return out;
    };
  }

  // ============================================================
  // Oyentes
  // ============================================================

  let heroTimer = null;
  let statusAt = 0;
  let statusSig = '';
  function onSaved() {
    if (isHost()) { scheduleSnap(); return; }
    if (!isGuest() || P.status !== 'connected' || P.adopting) return;
    if (P.together && !P.mirror.owned) {
      clearTimeout(heroTimer);
      heroTimer = setTimeout(() => {
        if (guestTogether() && !P.mirror.owned) A.Link.send({ t: 'hero', hero: A.State.me() });
      }, HERO_MS);
    } else if (!P.together) {
      // v3.1: si cambió de lugar o avanzó el viaje, se avisa enseguida (para el mapa del compañero)
      const t = A.State.traveling;
      const lk = A.State.me() && A.State.me().look;
      const sig = `${A.State.world ? A.State.world.regionId : ''}|${t ? `${t.toId}:${t.currentStep}` : ''}|${lk ? `${lk.frame}:${lk.title}` : ''}`; // v3.21.8: el marco también
      if (sig === statusSig && Date.now() - statusAt <= STATUS_MS) return;
      statusSig = sig;
      statusAt = Date.now();
      A.Link.send({ t: 'status', member: memberOf(A.State.me(), { together: false }) });
    }
  }

  function init() {
    if (!A.Link) return;
    installWrappers();
    A.Link.on('message', (msg, peerId) => {
      if (!msg || !msg.t) return;
      if (isHost()) hostOnMessage(msg, peerId);
      else if (isGuest()) guestOnMessage(msg);
    });
    A.Link.on('close', onLinkClose);
    A.Link.on('error', (err) => { if (P.role) toast(A.Link.errorText(err), 'bad'); });
    const SYS = { sys: true };
    A.Bus.on('state:saved', onSaved, SYS);
    for (const ev of ['combat:started', 'combat:action', 'combat:turn', 'combat:ended', 'travel:started', 'travel:step', 'travel:completed', 'travel:cancelled', 'region:changed', 'time:phase-changed']) {
      A.Bus.on(ev, () => scheduleSnap(), SYS);
    }
    // v3.3: al terminar la pelea, se suelta a los que tienen que seguir solos
    A.Bus.on('combat:ended', onCombatEnded, SYS);
    A.Bus.on('modal:open', (e) => { if (e && e.id === 'event' && isHost()) P.sceneSeq += 1; scheduleSnap(); sendAct(); }, SYS);
    A.Bus.on('modal:close', () => { scheduleSnap(); sendAct(); }, SYS);
    // v3.45: si empieza una pelea o un viaje, lo propuesto ya no va
    for (const ev of ['combat:started', 'travel:started']) A.Bus.on(ev, () => { if (isHost() && P.prop) { P.prop = null; changed(); } }, SYS);
    // Las misiones de "llegar a" también cuentan para el compañero que viaja con vos
    A.Bus.on('region:changed', (e) => {
      if (!isHost() || A.State.isForeign()) return;
      for (const hid of guestsTogether()) {
        const h = A.State.heroById(hid);
        if (h) A.State.withHero(h, () => { if (A.Quests && A.Quests.onRegion) A.Quests.onRegion(e); });
      }
    }, SYS);
    // Cerrar la pestaña: avisar
    if (typeof window.addEventListener === 'function') {
      window.addEventListener('beforeunload', () => { if (P.role) { try { A.Link.send({ t: 'bye' }); } catch (e) { /* nada */ } } });
    }
  }

  A.Party = {
    VERSION,
    proposal,   // v3.45: "¿están listos?"
    answer,     // v3.45: 'ready' | 'wait' | 'cancel'
    duelPeople, // v3.51: duelos entre jugadores
    proposeDuel,
    // estado
    get role() { return P.role; },
    get status() { return P.status; },
    get error() { return P.error; },
    get code() { return P.code; },
    get localHid() { return P.localHid; },
    get hostHid() { return P.hostHid; },
    members: () => membersList(),
    member: (hid) => P.members[hid] || null,
    allyHid,
    ally: () => { const h = allyHid(); return h ? P.members[h] || null : null; },
    allyHero: () => { const h = allyHid(); return h && A.State.party ? A.State.party.heroes[h] || null : null; },
    // v3.2: grupos de hasta 4 · v3.299.0: hasta 10
    MAX_MEMBERS,
    allyHids,
    allies: () => { syncTogether(); return allyHids().map((h) => P.members[h]).filter(Boolean); },
    withMe,
    canGive,
    give,
    isActive,
    isHost,
    isGuest,
    isTogether: () => (isHost() ? guestsTogether().length > 0 : guestTogether()),
    guestTogether,
    guestOwned,
    hostBusy,
    hostName,
    lastCode,
    // acciones
    create,
    join,
    leave: () => { P.move = null; clearTimeout(P.moveTimer); leave(false); },
    separate,
    regroup,
    split,      // v3.35
    invite,     // v3.35
    lead,       // v3.82: juntarse con otro invitado (pasar el mando)
    matesHere,  // v3.82
    get moving() { return P.move; },
    hereApart,  // v3.35
    // motor
    combatHeroes,
    heroFled,  // v3.3
    heroDied,  // v3.3
    hostDied,  // v3.3
    pushChronicle,
    notify,
    openRemoteModal,
    toast,
    _P: P,
    _ORIG: ORIG,
    _sendSnap: () => { for (const hid of guestHids()) sendSnap(hid); },
  };

  init();
})(window.Aventurs);
