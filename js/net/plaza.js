/* ============================================================
   Aventurs — La Plaza: todos en un mismo mundo (v3.96.0)

   Anibal eligió hacerlo con PeerJS, sin servidor propio:
   - La plaza es un "lugar" con un nombre fijo en PeerJS (PLAZA_ID).
     El primero que abre el juego la sostiene; los demás se conectan
     a él. Si el que la sostiene se va, otro la toma solo (el que
     llegue primero) y todos se vuelven a anotar.
   - Ahí cada uno dice quién es y dónde está; la plaza les pasa a
     todos la lista de los que están jugando ahora.
   - Para juntarse se usan los grupos de siempre (A.Party, con código):
     invitás a todos o solo a algunos y a ellos les aparece un cartel
     "Fulano te invita"; o le pedís a alguien jugar con él.

     A.Plaza.list()        los que están jugando ahora (vos primero)
     A.Plaza.invite(hids)  invita (si no tenés grupo, lo abre)
     A.Plaza.ask(hid)      pide jugar con alguien
     A.Plaza.setVisible(b) aparecer o no en el mundo

   La plaza y el grupo usan conexiones distintas: si se corta la plaza,
   el grupo sigue igual.
   ============================================================ */

(function (A) {
  'use strict';

  const PV = 1;                                   // si cambian los mensajes de la plaza, sube (y cambia de plaza)
  const PLAZA_ID = `aventurs-v3-plaza-${PV}`;
  const LOCAL = '@local';                         // el que sostiene la plaza se habla a sí mismo sin red
  const TICK_MS = 2000;                           // mirar si cambió lo tuyo / si hay que conectarse
  const BEAT_MS = 5000;                           // latido (el que sostiene contesta cada latido)
  const DEAD_MS = 45000;                          // sin noticias de la plaza: se cortó
  const DROP_MS = 90000;                          // (plaza) alguien que no manda nada en este tiempo: se fue
  const DIAL_MS = 9000;                           // esperar que conteste la plaza antes de intentar sostenerla
  const ASK_TTL = 120000;                         // un pedido o invitación vale 2 minutos

  const S = {
    status: 'off',          // off | connecting | on
    gen: 0,
    peer: null,             // nuestra conexión con PeerJS (para entrar a la plaza)
    dc: null,               // canal con la plaza
    lastSeen: 0,
    srv: null,              // si la sostenemos: la Peer con el nombre fijo
    clients: new Map(),     // (plaza) id de canal -> { dc, me, last }
    rosterTimer: null,
    roster: [],             // lo que manda la plaza
    rosterSig: '',
    sentSig: '',
    retryTimer: null,
    asks: [],               // carteles: { kind: 'inv'|'ask', from: {hid,name}, code, at }
    asked: {},              // hid -> cuándo le pedí jugar (si me invita, entro solo)
  };

  // ============================================================
  // Utilidades
  // ============================================================

  function available() { return typeof window !== 'undefined' && typeof window.Peer === 'function'; }
  function visible() { try { return localStorage.getItem('aventurs:plaza:off') !== '1'; } catch (e) { return true; } }
  function peerOptions() {
    let o = {};
    try { o = JSON.parse(localStorage.getItem('aventurs:peer') || '{}') || {}; } catch (e) { o = {}; }
    return Object.assign({ debug: 0 }, o);
  }
  function myHid() {
    const P = A.Party;
    if (P && P.localHid) return P.localHid;
    const user = A.Accounts && A.Accounts.current ? A.Accounts.current() : null;
    if (user) return user;
    try { return localStorage.getItem('aventurs:hid') || 'jugador'; } catch (e) { return 'jugador'; }
  }
  function toast(t, k, ic) { if (A.Views && A.Views.Party && A.Views.Party.toast) A.Views.Party.toast(t, k, ic); }
  function changed() { A.Bus.emitView('plaza:changed', {}); }
  function str(v, n) { return String(v == null ? '' : v).slice(0, n || 40); }

  /** Lo que los demás ven de vos. */
  function mine() {
    const p = A.State.player;
    if (!p) return null;
    const P = A.Party;
    let group = null;
    if (P && P.role && (P.status === 'connected' || P.status === 'waiting') && P.code) {
      const list = P.members ? P.members() : [];
      const host = list.find((m) => m.hid === P.hostHid);
      group = { code: P.code, n: Math.max(1, list.length), max: P.MAX_MEMBERS || 4, host: host ? host.name : p.name };
    }
    const c = A.State.combat;
    const busy = c ? (c.duel ? 'En un duelo' : 'Peleando') : A.State.traveling ? 'Viajando' : '';
    const w = p.equipment ? p.equipment.weapon : null;
    return {
      hid: myHid(),
      name: p.name,
      raceId: p.raceId,
      level: p.level || 1,
      regionId: A.State.world ? A.State.world.regionId : null,
      weapon: w || null,
      group,
      busy,
    };
  }

  function cleanMe(m) {
    if (!m || typeof m !== 'object' || !m.hid) return null;
    const g = m.group && typeof m.group === 'object' ? { code: str(m.group.code, 12), n: Number(m.group.n) || 1, max: Number(m.group.max) || 4, host: str(m.group.host) } : null;
    return { hid: str(m.hid, 60), name: str(m.name), raceId: str(m.raceId, 30), level: Number(m.level) || 1, regionId: m.regionId ? str(m.regionId, 60) : null, weapon: m.weapon ? str(m.weapon, 60) : null, group: g, busy: str(m.busy, 20) };
  }

  // ============================================================
  // Nosotros (cada jugador): entrar a la plaza
  // ============================================================

  function start() {
    if (S.status !== 'off' || !visible() || !available() || !A.State.player) return;
    S.status = 'connecting';
    S.gen += 1;
    openPeer(S.gen);
    changed();
  }

  function openPeer(g) {
    let p;
    try { p = new window.Peer(peerOptions()); } catch (e) { retry(g, 5000); return; }
    S.peer = p;
    p.on('open', () => { if (g === S.gen) dial(g); });
    p.on('error', (err) => {
      if (g !== S.gen) return;
      const t = err && err.type;
      if (t === 'peer-unavailable') { if (!S.dc) claim(g); return; }
      if (t === 'browser-incompatible') { stop(); return; }
      if (!S.dc && !S.srv) retry(g, 6000);
    });
    p.on('disconnected', () => {
      // perdió el servidor de PeerJS (el canal con la plaza sigue): reintentar para poder volver a entrar
      setTimeout(() => { try { if (S.peer === p && !p.destroyed && p.disconnected) p.reconnect(); } catch (e) { /* nada */ } }, 3000);
    });
  }

  function dial(g) {
    if (g !== S.gen || !S.peer) return;
    let dc;
    try { dc = S.peer.connect(PLAZA_ID, { reliable: true, serialization: 'json' }); } catch (e) { retry(g, 4000); return; }
    const t = setTimeout(() => {
      if (g !== S.gen || S.dc === dc) return;
      try { dc.close(); } catch (e) { /* nada */ }
      claim(g);
    }, DIAL_MS);
    dc.on('open', () => {
      clearTimeout(t);
      if (g !== S.gen || S.srv) { try { dc.close(); } catch (e) { /* nada */ } return; }
      S.dc = dc;
      S.lastSeen = Date.now();
      S.status = 'on';
      S.sentSig = '';
      hello();
      changed();
    });
    dc.on('data', (d) => { if (S.dc === dc) { S.lastSeen = Date.now(); onPlaza(d); } });
    dc.on('close', () => { if (S.dc === dc) lost(); });
    dc.on('error', () => { /* se cierra solo */ });
  }

  /** Mandar algo a la plaza. */
  function up(msg) {
    if (S.srv) { setTimeout(() => plazaRecv(LOCAL, msg), 0); return true; }
    if (!S.dc || !S.dc.open) return false;
    try { S.dc.send(msg); return true; } catch (e) { return false; }
  }

  function hello() {
    const me = mine();
    if (!me) return;
    S.sentSig = JSON.stringify(me);
    up({ t: 'hi', v: PV, me });
  }

  function lost() {
    S.dc = null;
    if (S.status === 'off') return;
    S.status = 'connecting';
    S.roster = [];
    S.rosterSig = '';
    changed();
    // cada uno espera un rato distinto: el primero que llega sostiene la plaza
    retry(S.gen, 400 + Math.floor(Math.random() * 2200));
  }

  function retry(g, ms) {
    if (g !== S.gen) return;
    clearTimeout(S.retryTimer);
    S.retryTimer = setTimeout(() => {
      if (g !== S.gen || S.status === 'off') return;
      if (S.srv) return;
      if (S.peer && S.peer.open && !S.peer.destroyed) dial(g);
      else { try { if (S.peer) S.peer.destroy(); } catch (e) { /* nada */ } S.peer = null; openPeer(g); }
    }, ms);
  }

  function onPlaza(msg) {
    if (!msg || typeof msg !== 'object') return;
    if (msg.t === 'b') return;
    if (msg.t === 'roster') {
      const list = Array.isArray(msg.list) ? msg.list.map(cleanMe).filter(Boolean) : [];
      const sig = JSON.stringify(list);
      if (sig === S.rosterSig) return;
      S.rosterSig = sig;
      S.roster = list;
      changed();
      return;
    }
    if (msg.t === 'msg' && msg.from && msg.m) onNote(cleanMe(msg.from) || { hid: str(msg.from.hid, 60), name: str(msg.from.name) }, msg.m);
  }

  // ============================================================
  // Sostener la plaza (el primero que llega)
  // ============================================================

  function claim(g) {
    if (g !== S.gen || S.srv || S.dc || S.status === 'off') return;
    let p;
    try { p = new window.Peer(PLAZA_ID, peerOptions()); } catch (e) { retry(g, 3000); return; }
    let opened = false;
    p.on('open', () => {
      if (g !== S.gen) { try { p.destroy(); } catch (e) { /* nada */ } return; }
      opened = true;
      S.srv = p;
      S.clients = new Map();
      S.clients.set(LOCAL, { dc: null, me: null, last: Date.now() });
      S.status = 'on';
      S.sentSig = '';
      hello();
      changed();
    });
    p.on('connection', (dc) => {
      dc.on('data', (d) => {
        let c = S.clients.get(dc.peer);
        if (!c || c.dc !== dc) { c = { dc, me: null, last: 0 }; S.clients.set(dc.peer, c); }
        c.last = Date.now();
        plazaRecv(dc.peer, d);
      });
      dc.on('close', () => { const c = S.clients.get(dc.peer); if (c && c.dc === dc) dropClient(dc.peer); });
      dc.on('error', () => { /* se cierra solo */ });
    });
    p.on('disconnected', () => {
      // perdimos el servidor de PeerJS: los que ya están siguen; reintentar para que entren otros
      setTimeout(() => { try { if (S.srv === p && !p.destroyed && p.disconnected) p.reconnect(); } catch (e) { /* nada */ } }, 2500);
    });
    p.on('error', (err) => {
      const t = err && err.type;
      if (!opened) {
        try { p.destroy(); } catch (e) { /* nada */ }
        // otro la tomó justo antes: entrar a la suya
        if (g === S.gen) retry(g, t === 'unavailable-id' ? 700 + Math.floor(Math.random() * 800) : 5000);
        return;
      }
      if (t === 'unavailable-id' && S.srv === p) unserve();
    });
  }

  /** Dejar de sostener la plaza (otro la tiene): todos se vuelven a anotar. */
  function unserve() {
    const p = S.srv;
    S.srv = null;
    for (const [id, c] of S.clients) if (id !== LOCAL && c.dc) { try { c.dc.close(); } catch (e) { /* nada */ } }
    S.clients = new Map();
    try { if (p) p.destroy(); } catch (e) { /* nada */ }
    lost();
  }

  function down(id, msg) {
    if (id === LOCAL) { setTimeout(() => onPlaza(msg), 0); return; }
    const c = S.clients.get(id);
    if (!c || !c.dc || !c.dc.open) return;
    try { c.dc.send(msg); } catch (e) { /* nada */ }
  }

  function plazaRecv(id, msg) {
    if (!S.srv || !msg || typeof msg !== 'object') return;
    const c = S.clients.get(id);
    if (!c) return;
    c.last = Date.now();
    if (msg.t === 'b') { down(id, { t: 'b' }); return; }
    if (msg.t === 'hi' || msg.t === 'upd') {
      if (msg.v !== PV) return;
      const me = cleanMe(msg.me);
      if (!me) return;
      // si el mismo jugador volvió a entrar, se borra el canal viejo
      for (const [oid, oc] of S.clients) if (oid !== id && oc.me && oc.me.hid === me.hid) dropClient(oid, true);
      c.me = me;
      sendRoster();
      return;
    }
    if (msg.t === 'bye') { dropClient(id); return; }
    if (msg.t === 'to' && c.me && Array.isArray(msg.to) && msg.m && typeof msg.m === 'object') {
      const m = { kind: str(msg.m.kind, 8), code: msg.m.code ? str(msg.m.code, 12) : '', auto: !!msg.m.auto };
      for (const hid of msg.to.slice(0, 20)) {
        for (const [oid, oc] of S.clients) if (oc.me && oc.me.hid === hid && oid !== id) down(oid, { t: 'msg', from: { hid: c.me.hid, name: c.me.name }, m });
      }
    }
  }

  function dropClient(id, quiet) {
    if (id === LOCAL) return;
    const c = S.clients.get(id);
    if (!c) return;
    S.clients.delete(id);
    try { if (c.dc) c.dc.close(); } catch (e) { /* nada */ }
    if (!quiet) sendRoster();
  }

  function sendRoster() {
    clearTimeout(S.rosterTimer);
    S.rosterTimer = setTimeout(() => {
      if (!S.srv) return;
      const list = [...S.clients.values()].map((c) => c.me).filter(Boolean);
      for (const id of S.clients.keys()) down(id, { t: 'roster', list });
    }, 120);
  }

  // ============================================================
  // Latido y cambios
  // ============================================================

  let lastBeat = 0;
  function tick() {
    if (!A.State.player || !visible()) { if (S.status !== 'off') stop(); return; }
    if (S.status === 'off') { start(); return; }
    const now = Date.now();
    if (S.srv) {
      for (const [id, c] of [...S.clients]) if (id !== LOCAL && now - c.last > DROP_MS) dropClient(id);
    } else if (S.dc) {
      if (now - S.lastSeen > DEAD_MS) { const dc = S.dc; S.dc = null; try { dc.close(); } catch (e) { /* nada */ } lost(); return; }
      if (now - lastBeat >= BEAT_MS) { lastBeat = now; up({ t: 'b' }); }
    }
    if (S.status === 'on') {
      const me = mine();
      if (me && JSON.stringify(me) !== S.sentSig) { S.sentSig = JSON.stringify(me); up({ t: 'upd', v: PV, me }); }
    }
    // los carteles viejos se van solos
    const before = S.asks.length;
    S.asks = S.asks.filter((x) => now - x.at < ASK_TTL);
    if (S.asks.length !== before) changed();
  }

  function stop() {
    S.gen += 1;
    clearTimeout(S.retryTimer);
    if (S.dc) { try { S.dc.send({ t: 'bye' }); } catch (e) { /* nada */ } }
    const dc = S.dc; S.dc = null;
    setTimeout(() => { try { if (dc) dc.close(); } catch (e) { /* nada */ } }, 100);
    if (S.srv) {
      const srv = S.srv; S.srv = null;
      for (const [id, c] of S.clients) if (id !== LOCAL && c.dc) { try { c.dc.close(); } catch (e) { /* nada */ } }
      S.clients = new Map();
      try { srv.destroy(); } catch (e) { /* nada */ }
    }
    const p = S.peer; S.peer = null;
    setTimeout(() => { try { if (p) p.destroy(); } catch (e) { /* nada */ } }, 150);
    S.status = 'off';
    S.roster = [];
    S.rosterSig = '';
    S.asks = [];
    changed();
  }

  // ============================================================
  // Invitar, pedir, contestar
  // ============================================================

  function send(hids, m) { return up({ t: 'to', to: hids, m }); }

  function onNote(from, m) {
    if (!from || !from.hid) return;
    const kind = m.kind;
    if (kind === 'inv') {
      if (!m.code) return;
      const P = A.Party;
      if (P && P.code === m.code && P.role) return; // ya estás en ese grupo
      // le habías pedido jugar: entrás solo
      if (m.auto || (S.asked[from.hid] && Date.now() - S.asked[from.hid] < ASK_TTL)) {
        delete S.asked[from.hid];
        joinCode(m.code, from.name);
        return;
      }
      pushAsk({ kind: 'inv', from, code: m.code });
      toast(`${from.name} te invita a su grupo.`, 'info', 'party');
    } else if (kind === 'ask') {
      pushAsk({ kind: 'ask', from });
      toast(`${from.name} quiere jugar con vos.`, 'info', 'party');
    } else if (kind === 'no') {
      delete S.asked[from.hid];
      toast(`${from.name} dijo que ahora no.`);
    }
  }

  function pushAsk(x) {
    S.asks = S.asks.filter((a) => !(a.from.hid === x.from.hid && a.kind === x.kind));
    S.asks.push(Object.assign({ at: Date.now() }, x));
    changed();
  }

  async function joinCode(code, name) {
    const P = A.Party;
    if (!P) return { ok: false };
    if (A.State.combat || A.State.traveling) {
      toast('Terminá la pelea o el viaje y después tocá "Unirme".', 'bad');
      return { ok: false };
    }
    const r = await P.join(code);
    if (r && !r.ok && r.error) toast(r.error, 'bad');
    else if (r && r.ok) toast(`Entrando al grupo de ${name}…`, 'good', 'party');
    return r || { ok: false };
  }

  /** Invita a esos jugadores (si no tenés grupo, lo abre). */
  async function invite(hids, opts = {}) {
    hids = (hids || []).filter((h) => h && h !== myHid());
    if (!hids.length) return { ok: false, error: 'Elegí a quién invitar.' };
    if (S.status !== 'on') return { ok: false, error: 'Todavía no estás conectado al mundo. Esperá un momento.' };
    const P = A.Party;
    if (!P) return { ok: false };
    if (!P.role || !(P.status === 'connected' || P.status === 'waiting')) {
      const r = await P.create();
      if (!r || !r.ok) return { ok: false, error: (r && r.error) || 'No se pudo abrir el grupo.' };
    }
    // ya están en tu grupo: no hace falta
    const inGroup = new Set((P.members ? P.members() : []).map((m) => m.hid));
    const to = hids.filter((h) => !inGroup.has(h));
    if (!to.length) return { ok: false, error: 'Ya están en tu grupo.' };
    send(to, { kind: 'inv', code: P.code, auto: !!opts.auto });
    const room = (P.MAX_MEMBERS || 4) - inGroup.size;
    return { ok: true, sent: to.length, full: to.length > room, room };
  }

  /** Pide jugar con alguien (le aparece un cartel; si acepta, entrás solo). */
  function ask(hid) {
    if (!hid || hid === myHid()) return { ok: false };
    if (S.status !== 'on') return { ok: false, error: 'Todavía no estás conectado al mundo. Esperá un momento.' };
    S.asked[hid] = Date.now();
    send([hid], { kind: 'ask' });
    return { ok: true };
  }

  /** Contestar un cartel: 'yes' | 'no'. */
  async function answer(hid, kind, what) {
    const x = S.asks.find((a) => a.from.hid === hid && a.kind === kind);
    S.asks = S.asks.filter((a) => a !== x);
    changed();
    if (!x) return { ok: false };
    if (what !== 'yes') { send([hid], { kind: 'no' }); return { ok: true }; }
    if (kind === 'inv') return joinCode(x.code, x.from.name);
    const r = await invite([hid], { auto: true });
    if (r && !r.ok && r.error) toast(r.error, 'bad');
    return r;
  }

  function setVisible(on) {
    try { if (on) localStorage.removeItem('aventurs:plaza:off'); else localStorage.setItem('aventurs:plaza:off', '1'); } catch (e) { /* nada */ }
    if (on) start(); else stop();
    changed();
  }

  /** Los que están jugando ahora: vos primero, después por nombre. */
  function list() {
    const me = myHid();
    const all = S.roster.slice();
    if (S.status === 'on' && !all.some((m) => m.hid === me)) { const m = mine(); if (m) all.push(m); }
    return all.sort((a, b) => (a.hid === me ? -1 : b.hid === me ? 1 : a.name.localeCompare(b.name)));
  }

  function init() {
    setInterval(tick, TICK_MS);
    setTimeout(tick, 500);
    if (A.Bus) {
      const SYS = { sys: true };
      // lo tuyo cambió (grupo, lugar, pelea): avisar enseguida
      for (const ev of ['party:changed', 'region:changed', 'combat:started', 'combat:ended', 'travel:started', 'travel:completed', 'travel:cancelled', 'player:leveled']) {
        A.Bus.on(ev, () => setTimeout(() => { if (S.status === 'on') { const m = mine(); if (m && JSON.stringify(m) !== S.sentSig) { S.sentSig = JSON.stringify(m); up({ t: 'upd', v: PV, me: m }); } } }, 0), SYS);
      }
      A.Bus.on('state:reset', () => stop(), SYS);
    }
    if (typeof window.addEventListener === 'function') window.addEventListener('beforeunload', () => { if (S.dc) { try { S.dc.send({ t: 'bye' }); } catch (e) { /* nada */ } } });
  }

  A.Plaza = {
    PV,
    PLAZA_ID,
    get status() { return S.status; },
    get serving() { return !!S.srv; },
    get visible() { return visible(); },
    list,
    asks: () => S.asks.slice(),
    invite,
    ask,
    answer,
    setVisible,
    myHid,
    _S: S,
    _tick: tick,
  };

  init();
})(window.Aventurs);
