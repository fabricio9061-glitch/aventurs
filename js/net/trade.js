/* ============================================================
   Aventurs — Intercambio entre jugadores (v3.48)

   Antes las cosas se "daban" de a una (desde la mochila o el panel
   del grupo). Ahora hay una mesa de intercambio propia:

     1. Uno le propone a un compañero ("¿Intercambiamos?").
     2. Si acepta, los dos ven la mesa: cada uno pone cosas de su
        mochila y monedas. Lo que pone uno lo ve el otro al instante.
     3. Los dos tocan "Acepto". Si alguno cambia algo, se borran los
        dos "Acepto" (nadie te cambia la oferta por detrás).
     4. Con los dos de acuerdo, se cambia todo a la vez. Si a alguno no
        le entra en la mochila o se cortó, cada uno se queda con lo suyo.

   Si el otro no pone nada, es un regalo.

   Los mensajes van por el anfitrión (hace de cartero), como los regalos.
   Mensaje: { t:'trade', op, id, from, to, ... }
     op: ask | yes | no | offer | ok | commit | done | fail | close
   ============================================================ */

(function (A) {
  'use strict';

  const COMMIT_MS = 15000;
  const ASK_MS = 45000;

  // La mesa (una sola a la vez)
  //  T = { id, with, withName, lead, phase: 'asking'|'open'|'commit',
  //        mine: { items: [[id, n]], coins }, theirs: {...},
  //        rev, theirRev, myOk, theirOk, escrow, timer }
  let T = null;
  let incoming = null;   // { id, from, fromName, at }
  let seq = 0;

  function P() { return A.Party; }
  function PP() { return A.Party && A.Party._P; }
  function toast(text, kind, ic) { if (A.Views && A.Views.Party && A.Views.Party.toast) A.Views.Party.toast(text, kind, ic); }
  function changed() { if (A.Bus) A.Bus.emitView('trade:changed', {}); }
  function me() { return A.State.me(); }
  function look(id) { return A.Inventory && A.Inventory.resolveData ? A.Inventory.resolveData(id) : (A.Data.getById('items', id) || A.Data.getById('weapons', id) || A.Data.getById('armors', id)); }
  function nameOf(hid) {
    const m = P() && P().member ? P().member(hid) : null;
    return (m && m.name) || 'Tu compañero';
  }
  function empty() { return { items: [], coins: 0 }; }
  function copperOf(hero) { return hero ? A.State.withHero(hero, () => A.Currency.toCopper()) : 0; }

  // ------------------------------------------------------------
  // Correo
  // ------------------------------------------------------------

  function send(to, op, extra) {
    if (!P() || !P().role || !A.Link) return;
    const msg = Object.assign({ t: 'trade', op, id: T && T.id, from: P().localHid, to }, extra || {});
    if (P().isHost()) {
      const peer = PP().peerOf[to];
      if (peer) A.Link.send(msg, peer);
    } else A.Link.send(msg);
  }

  /** Llega un mensaje (el anfitrión reparte los que no son para él). */
  function onMessage(msg, peerId) {
    if (!msg || msg.t !== 'trade' || !P() || !P().role) return;
    if (P().isHost()) {
      const from = PP().hidOfPeer[peerId];
      if (!from) return;
      msg = Object.assign({}, msg, { from }); // el que manda es el de esa conexión
      if (msg.to !== P().localHid) {
        const peer = PP().peerOf[msg.to];
        if (peer) A.Link.send(msg, peer);
        else if (msg.op === 'ask' || msg.op === 'commit') A.Link.send({ t: 'trade', op: msg.op === 'ask' ? 'no' : 'fail', why: 'gone', id: msg.id, from: msg.to, to: from }, peerId);
        return;
      }
    }
    handle(msg);
  }

  // ------------------------------------------------------------
  // Qué se puede poner en la mesa
  // ------------------------------------------------------------

  /** ¿Se puede cambiar este objeto? (ni monedas sueltas ni cosas de misión) */
  function tradeable(itemId) {
    const d = look(itemId);
    return !!(d && d.subtype !== 'coin' && !d.quest);
  }

  /** Lo que tenés en la mochila para cambiar: [{ itemId, qty, data }] */
  function bag() {
    const h = me();
    if (!h) return [];
    return (h.inventory || []).filter((s) => s && tradeable(s.itemId)).map((s) => ({ itemId: s.itemId, qty: s.qty, data: look(s.itemId) }));
  }

  function haveQty(hero, itemId) {
    return (hero && hero.inventory ? hero.inventory : []).filter((s) => s.itemId === itemId).reduce((a, s) => a + (s.qty || 0), 0);
  }

  /** ¿Sigue teniendo todo lo que ofrece? */
  function stillHas(hero, offer) {
    for (const [id, n] of offer.items) if (!tradeable(id) || haveQty(hero, id) < n) return false;
    return copperOf(hero) >= (offer.coins || 0);
  }

  /** ¿Le entra lo del otro (contando lo que saca)? */
  function roomFor(hero, gets, gives) {
    return A.State.withHero(hero, () => A.State.roomForItems(gets.items, gives.items));
  }

  function cleanOffer(o) {
    const out = empty();
    if (!o) return out;
    out.coins = Math.max(0, Math.floor(Number(o.coins) || 0));
    for (const row of (Array.isArray(o.items) ? o.items : []).slice(0, 24)) {
      const id = row && String(row[0] || '');
      const n = Math.max(1, Math.floor(Number(row[1]) || 1));
      if (id && look(id)) out.items.push([id, n]);
    }
    return out;
  }

  // ------------------------------------------------------------
  // Proponer y contestar
  // ------------------------------------------------------------

  function canTrade() {
    if (!P() || !P().canGive) return { ok: false, why: 'Para intercambiar tienen que estar en un grupo.' };
    const c = P().canGive();
    if (!c.ok) return { ok: false, why: String(c.why || '').replace('pasar cosas', 'intercambiar') };
    return { ok: true };
  }

  function ask(hid) {
    const can = canTrade();
    if (!can.ok) return can;
    if (!hid || hid === P().localHid || !P().member(hid)) return { ok: false, why: 'Ese compañero ya no está en el grupo.' };
    if (T && T.with === hid) return { ok: true };
    if (T && T.phase === 'commit') return { ok: false, why: 'Esperá a que termine el intercambio.' };
    if (T) close('switch');
    // si justo él te estaba proponiendo, es un sí
    if (incoming && incoming.from === hid) return answer(true);
    if (incoming) answer(false);
    T = { id: `x${Date.now().toString(36)}${(++seq).toString(36)}`, with: hid, withName: nameOf(hid), lead: true, phase: 'asking', mine: empty(), theirs: empty(), rev: 0, theirRev: 0, myOk: false, theirOk: false, escrow: null, timer: null };
    T.timer = setTimeout(() => { if (T && T.phase === 'asking') { toast(`${T.withName} no contestó.`, 'bad'); close('timeout'); } }, ASK_MS);
    send(hid, 'ask', { fromName: me().name });
    changed();
    return { ok: true };
  }

  function answer(yes) {
    const inc = incoming;
    if (!inc) return { ok: false };
    incoming = null;
    if (!yes) {
      const keep = T;
      T = { id: inc.id };
      send(inc.from, 'no', { why: 'no' });
      T = keep;
      changed();
      return { ok: true };
    }
    const can = canTrade();
    if (!can.ok) {
      const keep = T; T = { id: inc.id }; send(inc.from, 'no', { why: 'busy' }); T = keep;
      changed();
      return can;
    }
    if (T) close('switch');
    T = { id: inc.id, with: inc.from, withName: inc.fromName || nameOf(inc.from), lead: false, phase: 'open', mine: empty(), theirs: empty(), rev: 0, theirRev: 0, myOk: false, theirOk: false, escrow: null, timer: null };
    send(inc.from, 'yes');
    open();
    changed();
    return { ok: true };
  }

  function open() {
    if (A.State.ui && A.State.ui.openModal !== 'trade') A.State.openModal('trade', {});
  }

  // ------------------------------------------------------------
  // La mesa
  // ------------------------------------------------------------

  function canEdit() { return T && T.phase === 'open'; }

  function pushOffer() {
    T.rev += 1;
    T.myOk = false;
    T.theirOk = false;
    send(T.with, 'offer', { items: T.mine.items, coins: T.mine.coins, rev: T.rev });
    changed();
  }

  /** Poner (n>0) o sacar (n<0) un objeto de la mesa. */
  function put(itemId, n) {
    if (!canEdit() || !tradeable(itemId)) return { ok: false };
    const have = haveQty(me(), itemId);
    const row = T.mine.items.find((r) => r[0] === itemId);
    const cur = row ? row[1] : 0;
    const next = Math.max(0, Math.min(have, cur + n));
    if (next === cur) return { ok: false };
    if (!next) T.mine.items = T.mine.items.filter((r) => r[0] !== itemId);
    else if (row) row[1] = next;
    else T.mine.items.push([itemId, next]);
    pushOffer();
    return { ok: true };
  }

  function setCoins(c) {
    if (!canEdit()) return { ok: false };
    const n = Math.max(0, Math.min(copperOf(me()), Math.floor(Number(c) || 0)));
    if (n === T.mine.coins) return { ok: true };
    T.mine.coins = n;
    pushOffer();
    return { ok: true };
  }

  /** ¿Podés aceptar? { ok, why } */
  function readyCheck() {
    if (!T || T.phase !== 'open') return { ok: false, why: '' };
    if (!T.mine.items.length && !T.mine.coins && !T.theirs.items.length && !T.theirs.coins) return { ok: false, why: 'La mesa está vacía.' };
    if (!stillHas(me(), T.mine)) return { ok: false, why: 'Ya no tenés todo lo que pusiste.' };
    const r = roomFor(me(), T.theirs, T.mine);
    if (!r.ok) return { ok: false, why: `No te entra en la mochila: te ${r.need === 1 ? 'falta 1 lugar' : `faltan ${r.need} lugares`}.` };
    return { ok: true };
  }

  function accept(yes) {
    if (!T || T.phase !== 'open') return { ok: false };
    if (yes) {
      const c = readyCheck();
      if (!c.ok) return c;
    }
    T.myOk = !!yes;
    send(T.with, 'ok', { ok: T.myOk, rev: T.rev, theirRev: T.theirRev });
    changed();
    maybeCommit();
    return { ok: true };
  }

  /** El que propuso arma el cambio cuando están los dos de acuerdo. */
  function maybeCommit() {
    if (!T || !T.lead || T.phase !== 'open' || !T.myOk || !T.theirOk) return;
    const c = readyCheck();
    if (!c.ok || !canTrade().ok) { T.myOk = false; send(T.with, 'ok', { ok: false, rev: T.rev, theirRev: T.theirRev }); toast(c.why || 'Ahora no se puede.', 'bad'); changed(); return; }
    // lo mío sale de la mochila y espera (si algo falla, vuelve)
    const h = me();
    T.escrow = { items: T.mine.items.map((r) => r.slice()), coins: T.mine.coins };
    A.State.withHero(h, () => {
      for (const [id, n] of T.escrow.items) A.State.removeItem(id, n);
      if (T.escrow.coins) A.Currency.pay(T.escrow.coins);
    });
    A.State.persist();
    T.phase = 'commit';
    T.timer = setTimeout(() => giveBack('timeout'), COMMIT_MS);
    send(T.with, 'commit', { give: T.escrow, get: T.theirs, rev: T.rev, theirRev: T.theirRev });
    changed();
  }

  function addAll(hero, offer) {
    A.State.withHero(hero, () => {
      for (const [id, n] of offer.items) {
        if (!A.State.addItem(id, n)) { hero.inventory.push({ itemId: id, qty: n }); A.Bus.emit('inventory:changed'); }
      }
      if (offer.coins) A.Currency.add(offer.coins);
    });
    A.State.persist();
  }

  function giveBack(why) {
    if (!T) return;
    clearTimeout(T.timer);
    if (T.escrow) addAll(me(), T.escrow);
    T.escrow = null;
    const name = T.withName;
    const reason = why === 'full' ? `a ${name} no le entra en la mochila`
      : why === 'busy' ? `${name} está en medio de algo`
        : why === 'changed' ? 'la mesa cambió justo'
          : why === 'gone' ? `${name} ya no está en el grupo` : `no le llegó a ${name}`;
    toast(`No se hizo el cambio: ${reason}. Tus cosas siguen con vos.`, 'bad');
    if (why === 'gone') { drop(); return; }
    T.phase = 'open';
    T.myOk = false;
    T.theirOk = false;
    changed();
  }

  function summary(o) {
    const parts = o.items.map(([id, n]) => { const d = look(id); return `${d ? d.name : 'algo'}${n > 1 ? ` ×${n}` : ''}`; });
    if (o.coins) parts.push(A.Currency.formatPrice(o.coins));
    return parts.length ? parts.join(', ') : 'nada';
  }

  function finished(gave, got) {
    const name = T.withName;
    const text = !got.items.length && !got.coins ? `Le regalaste a ${name}: ${summary(gave)}.`
      : !gave.items.length && !gave.coins ? `${name} te regaló: ${summary(got)}.`
        : `Intercambio con ${name}: diste ${summary(gave)} y recibiste ${summary(got)}.`;
    A.State.withHero(me(), () => A.State.addChronicle({ type: 'loot', text }));
    toast(text, 'good', 'bag');
    drop();
    if (A.State.ui && A.State.ui.openModal === 'trade') A.State.closeModal();
  }

  function close(why) {
    if (!T) return;
    if (T.phase === 'commit') return; // esperando la respuesta: no se corta
    if (T.with) send(T.with, 'close', { why: why || 'close' });
    drop();
  }

  function drop() {
    if (T) clearTimeout(T.timer);
    T = null;
    changed();
  }

  // ------------------------------------------------------------
  // Mensajes
  // ------------------------------------------------------------

  function handle(msg) {
    const mine = T && T.id === msg.id && T.with === msg.from;
    switch (msg.op) {
      case 'ask': {
        const crossed = T && T.with === msg.from && T.phase === 'asking';
        if (!canTrade().ok || (T && !crossed) || incoming) {
          send(msg.from, 'no', { id: msg.id, why: 'busy' });
          return;
        }
        // Dos jugadores pueden generar el mismo id en el mismo milisegundo.
        // Conservamos una sola invitación y abrimos la mesa sin aceptar ofertas.
        if (crossed) {
          if (T.id < msg.id || (T.id === msg.id && String(P().localHid) < String(msg.from))) return;
          clearTimeout(T.timer);
          T = null;
        }
        incoming = { id: msg.id, from: msg.from, fromName: msg.fromName || nameOf(msg.from), at: Date.now() };
        if (crossed) return answer(true);
        changed();
        return;
      }
      case 'yes':
        if (!mine || T.phase !== 'asking') return;
        clearTimeout(T.timer);
        T.phase = 'open';
        open();
        changed();
        return;
      case 'no':
        if (!mine) return;
        toast(msg.why === 'busy' ? `${T.withName} está en medio de algo. Probá en un rato.` : msg.why === 'gone' ? `${T.withName} ya no está en el grupo.` : `${T.withName} no quiere intercambiar ahora.`, 'bad');
        drop();
        return;
      case 'offer':
        if (!mine || T.phase === 'commit') return;
        T.theirs = cleanOffer(msg);
        T.theirRev = Number(msg.rev) || 0;
        T.myOk = false;
        T.theirOk = false;
        changed();
        return;
      case 'ok':
        if (!mine || T.phase !== 'open') return;
        // solo vale si vio la mesa como está ahora
        T.theirOk = !!msg.ok && Number(msg.rev) === T.theirRev && Number(msg.theirRev) === T.rev;
        changed();
        maybeCommit();
        return;
      case 'commit': {
        if (!mine || T.phase !== 'open') { const keep = T; T = { id: msg.id }; send(msg.from, 'fail', { why: 'changed' }); T = keep; return; }
        const gives = cleanOffer(msg.get);  // lo mío, según el otro
        const gets = cleanOffer(msg.give);
        const same = JSON.stringify(gives) === JSON.stringify(cleanOffer(T.mine)) && JSON.stringify(gets) === JSON.stringify(cleanOffer(T.theirs));
        let why = '';
        if (!same || !T.myOk) why = 'changed';
        else if (!canTrade().ok) why = 'busy';
        else if (!stillHas(me(), gives)) why = 'changed';
        else if (!roomFor(me(), gets, gives).ok) why = 'full';
        if (why) { send(msg.from, 'fail', { why }); T.myOk = false; T.theirOk = false; changed(); return; }
        const h = me();
        A.State.withHero(h, () => {
          for (const [id, n] of gives.items) A.State.removeItem(id, n);
          if (gives.coins) A.Currency.pay(gives.coins);
        });
        addAll(h, gets);
        send(msg.from, 'done');
        finished(gives, gets);
        return;
      }
      case 'done': {
        if (!mine || T.phase !== 'commit') return;
        clearTimeout(T.timer);
        const gave = T.escrow;
        const got = T.theirs;
        T.escrow = null;
        addAll(me(), got);
        finished(gave, got);
        return;
      }
      case 'fail':
        if (!mine || T.phase !== 'commit') return;
        giveBack(msg.why || 'fail');
        return;
      case 'close':
        if (incoming && incoming.from === msg.from && incoming.id === msg.id) { incoming = null; changed(); return; }
        if (!mine || T.phase === 'commit') return;
        toast(`${T.withName} cerró el intercambio.`, 'bad');
        drop();
        if (A.State.ui && A.State.ui.openModal === 'trade') A.State.openModal('trade', {});
        return;
      default:
    }
  }

  // Si se corta el grupo o el compañero se va
  function onParty() {
    if (incoming && (!P().role || !P().member(incoming.from))) { incoming = null; changed(); }
    if (!T) return;
    if (!P().role || !P().member(T.with)) {
      if (T.phase === 'commit') giveBack('gone');
      else { toast(`${T.withName} ya no está en el grupo: se cerró el intercambio.`, 'bad'); drop(); }
    }
  }

  function init() {
    if (!A.Link || !A.Bus) return;
    A.Link.on('message', onMessage);
    A.Bus.on('party:changed', onParty, { sys: true });
    // si empieza una pelea, la mesa se cierra (nada se pierde)
    A.Bus.on('combat:started', () => { if (T && T.phase !== 'commit') { close('busy'); toast('Empezó una pelea: se cerró el intercambio.', 'bad'); } if (incoming) answer(false); }, { sys: true });
    if (typeof window !== 'undefined' && window.addEventListener) {
      window.addEventListener('beforeunload', () => { if (T && T.phase !== 'commit') close('close'); });
    }
  }

  A.Trade = {
    get state() { return T; },
    get incoming() { return incoming; },
    canTrade,
    tradeable,
    bag,
    ask,
    answer,
    put,
    setCoins,
    accept,
    readyCheck,
    close: () => close('close'),
    open,
    myCoins: () => copperOf(me()),
    look,
  };

  init();
})(window.Aventurs);
