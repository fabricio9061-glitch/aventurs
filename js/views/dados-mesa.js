/* ============================================================
   Aventurs — La cajita de dados de la pelea (v3.282.0)

   Pedido de Anibal: "al pelear deberían salir abajo, donde está el
   botón de terminar. Si es un ataque de más dados deben salir todos,
   en una cajita: con el click recogés todos y al soltar los lanzás".

   Cuando elegís Atacar (o Golpe fuerte, una técnica o un hechizo que
   pega, o Atacar de tu mascota), los dados aparecen en una cajita a la
   derecha de los botones: el de 20 para acertar y los del daño.
     - Mantené apretado el clic (o ESPACIO): los agarrás y tiemblan.
     - Soltá: salen volando y caen en lo que salió de verdad.
     - Tocar de nuevo el mismo botón los tira enseguida.
   v3.283.0 (Anibal: "que se puedan agarrar y tirar como en el Monopoly"):
   al soltar, los dados salen de la cajita y vuelan al medio del campo
   de pelea, grandes, ruedan, rebotan y caen ahí.
   Las reglas no cambian: la tirada la hace el juego como siempre
   (también en grupo); la cajita solo espera tu mano y muestra lo que
   salió. El dado grande del medio ya no vuelve a rodar: aparece caído.

     A.DiceTray.gate({ key, dice: '2d6+5', who: 'hero'|'pet' }, go)
     v3.296.0 (Anibal: todas las habilidades piden dos clicks, también Encantar):
       spec.save   -> la habilidad no pega: la criatura tira para resistir y ese es el dado que tirás
       spec.noRoll -> no hay tirada (curas, mejoras): tirás igual y al caer dice "¡Listo!"
       spec.label  -> el nombre que sale arriba
     A.DiceTray.mount(view, ready)   -> después de cada dibujo de la pelea
     A.DiceTray.claim(entry)         -> la usa combat-fx: ¿esta tirada salió de la cajita?
   ============================================================ */

(function (A) {
  'use strict';

  const FLY_MS = 620;       // lo que tardan en llegar volando de la cajita al campo
  const LAND_MS = 900;      // lo que tardan en caer (rodando) una vez en el campo
  const HOLD_MS = 1700;     // lo que quedan a la vista después de caer
  const WAIT_MS = 4500;     // si no llega la tirada (en grupo, por la red), se guardan
  const MAX_DMG = 16;       // dados de daño que entran en la cajita (v3.290.0: hasta 16d6 de las armas grandes)

  let st = null;            // { key, who, spec, go, phase: 'ready'|'held'|'thrown'|'landed', el, dice: [], entry }

  function esc(s) { return A.Utils ? A.Utils.escapeHtml(String(s == null ? '' : s)) : String(s); }

  /** "2d6+5" / "1d8 + 1d6 + 3" -> [6, 6, 8, 6] (los dados, sin lo fijo) */
  function parseDice(expr) {
    const out = [];
    String(expr || '').replace(/(\d*)\s*d\s*(\d+)/gi, (m, n, s) => {
      const k = Math.min(MAX_DMG, Number(n || 1));
      for (let i = 0; i < k; i++) out.push(Number(s));
      return m;
    });
    return out.slice(0, MAX_DMG);
  }

  function sizeFor(n, isD20) {
    // todos tienen que entrar en la cajita
    if (n > 9) return isD20 ? 56 : 28; // muchísimos: tres filas
    if (n > 5) return isD20 ? 64 : 40; // muchos: los de daño en dos filas
    if (isD20) return n > 4 ? 60 : 68;
    return n > 4 ? 44 : n > 2 ? 50 : 56;
  }

  function build() {
    const el = document.createElement('div');
    el.className = 'cb-dice-tray is-ready is-new';
    setTimeout(() => el.classList.remove('is-new'), 300); // aparece una sola vez (la barra se rehace y la cajita vuelve sin parpadear)
    el.setAttribute('data-dice-tray', '');
    el.innerHTML = `
      <div class="cdt-box" role="button" tabindex="0" title="Mantené apretado para agarrar los dados y soltá para tirarlos (o ESPACIO)">
        <div class="cdt-felt"></div>
        <div class="cdt-dice"></div>
      </div>
      <div class="cdt-hint"><b>Agarrá los dados</b><span>Mantené apretado y soltá para tirar</span></div>`;
    const box = el.querySelector('.cdt-box');
    box.addEventListener('pointerdown', (ev) => { if (ev.button === 0) { ev.preventDefault(); grab(ev); } });
    box.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); grab(); release(); } });
    return el;
  }

  function addDie(sides, size, isD20) {
    const wrap = document.createElement('span');
    wrap.className = `cdt-die ${isD20 ? 'is-d20' : 'is-dmg'}`;
    wrap.title = isD20 ? 'Dado de 20: para acertar' : `Dado de ${sides}: el daño`;
    const cv = document.createElement('canvas');
    wrap.appendChild(cv);
    st.el.querySelector('.cdt-dice').appendChild(wrap);
    const d = A.Dado3D.make(cv, { sides, size, restTone: isD20 ? 'base' : 'dmg' });
    return { d, wrap, sides, isD20 };
  }

  function fillDice() {
    const host = st.el.querySelector('.cdt-dice');
    host.innerHTML = '';
    st.dice = [];
    const dmg = parseDice(st.spec.dice);
    const n = dmg.length + (st.spec.d20 === false ? 0 : 1);
    if (st.spec.d20 !== false) st.dice.push(addDie(20, sizeFor(n, true), true)); // v3.284.0: las de área tiran solo el daño
    dmg.forEach((s) => st.dice.push(addDie(s, sizeFor(n, false), false)));
    st.dice.forEach((x) => x.d.idle());
    const more = parseDice(st.spec.dice).length;
    st.el.classList.toggle('is-many', more > 3);
    host.classList.toggle('is-grid', n > 5);
    host.classList.toggle('is-grid3', n > 9);
  }

  /** Empieza la espera: los dados aparecen en la cajita. */
  function gate(spec, go) {
    if (!A.Dado3D || !go) { if (go) go(); return; }
    // v3.283.0: si los anteriores siguen en el aire hace rato (la tirada no llegó), no se traga el clic:
    // se guardan y salen los nuevos. Si recién se tiraron, la acción sale igual, sin cajita.
    if (st && (st.phase === 'thrown' || st.phase === 'held')) {
      if (st.phase === 'held' || Date.now() - (st.thrownAt || 0) < 1500) { go(); return; }
      settleFromLog();
      close(true);
    }
    // el mismo botón otra vez: se tiran enseguida
    if (st && st.phase === 'ready' && st.key === spec.key) { st.go = go; grab(); release(); return; }
    close(true);
    st = { key: spec.key, who: spec.who || 'hero', spec, go, phase: 'ready', el: build(), dice: [], entry: null };
    fillDice();
    attachKeys();
    place();
  }

  /** v3.286.0: lo de arriba del campo: qué se tira y contra qué defensa. */
  function headerFor(spec) {
    try {
      const t = A.Combat.getTarget ? A.Combat.getTarget() : null;
      const dc = t && A.Combat.enemyStats ? A.Combat.enemyStats(t).defense : null;
      if (spec.save) return { label: spec.label || 'Tirada', bonus: null, dc: 11, dcLabel: 'DC resistir' };
      if (spec.noRoll) return { label: spec.label || 'Tirada', note: 'Siempre funciona' };
      if (spec.who === 'pet') {
        const pet = A.State.player && A.State.player.pet;
        const b = pet && A.Combat.petStats ? A.Combat.petStats(pet).attack : null;
        return { label: pet ? pet.name : 'Tu mascota', bonus: spec.d20 === false ? null : b, dc: spec.d20 === false ? null : dc, dcLabel: 'Defensa' };
      }
      const plain = spec.key === 'attack' || spec.key === 'power';
      // v3.294.0: el hechizo o la técnica con su nombre (antes decía "Tirada")
      const [kind, id] = String(spec.key || '').split(':');
      const named = id && A.Data && A.Data.getById ? A.Data.getById(kind === 'spell' ? 'spells' : kind === 'tech' ? 'techniques' : '', id) : null;
      return { label: spec.key === 'power' ? 'Golpe fuerte' : plain ? 'Ataque' : (named && named.name) || 'Tirada', bonus: plain && A.Combat.attackBonus ? A.Combat.attackBonus() : null, dc, dcLabel: 'Defensa' };
    } catch (e) { return { label: 'Tirada', dcLabel: 'Defensa' }; }
  }

  function grab(ev) {
    if (!st || st.phase !== 'ready') return;
    st.phase = 'held';
    st.el.classList.remove('is-ready');
    st.el.classList.add('is-held');
    st.dice.forEach((x) => x.d.shake());
    // v3.286.0: como el video de Anibal: los agarrás de la cajita, los arrastrás y los tirás al campo
    if (A.DiceThrow && document.querySelector('.combat-view .cb-arena')) {
      const box = st.el.querySelector('.cdt-box').getBoundingClientRect();
      const me = st;
      const list = [];
      if (st.spec.d20 !== false) list.push({ sides: 20, main: true });
      parseDice(st.spec.dice).forEach((n) => list.push({ sides: n }));
      if (!list.length) list.push({ sides: 20, main: true });
      st.dt = A.DiceThrow.start({
        // v3.288.0 (Anibal: "¿y si mejor quedan en su cajita?"): ruedan dentro de la cajita
        area: () => (st && st.el && st.el.isConnected && st.el.querySelector('.cdt-box')) || document.querySelector('.combat-view .cdt-box'),
        compact: true, card: rollSlot,
        dice: list,
        at: { x: box.left + box.width / 2, y: box.top + box.height / 2 },
        held: true,
        pointer: ev || null,
        header: headerFor(st.spec),
        hint: '',
        onThrow: () => { if (st === me) release(); },
        onDone: () => { if (st === me) close(); },
      });
      if (st.dt) st.el.classList.add('is-out');
    }
    window.addEventListener('pointerup', release, { once: true });
    window.addEventListener('pointercancel', release, { once: true });
  }

  function release() {
    if (!st || st.phase !== 'held') return;
    st.phase = 'thrown';
    st.thrownAt = Date.now();
    st.el.classList.remove('is-held');
    st.el.classList.add('is-thrown');
    const hint = st.el.querySelector('.cdt-hint');
    if (hint) hint.innerHTML = '<b>¡Rodando!</b><span>Mirá lo que sale</span>';
    if (st.dt) st.dt.release(); else throwToTable();
    if (A.Sound && A.Sound.scene) A.Sound.scene('dice');
    const go = st.go;
    st.go = null;
    const mine = st;
    // si la tirada no llega (no era tu turno, se cortó la red), se guardan solos
    mine.timer = setTimeout(() => { if (st === mine && !mine.entry) settle(null); }, WAIT_MS);
    const c0 = A.State.combat;
    mine.logFrom = c0 && c0.log ? c0.log.length : 0;
    try { go(); } catch (e) { console.error('[dados]', e); settle(null); }
    // si el dado grande no la pidió (algunas habilidades), se busca en la crónica
    setTimeout(() => { if (st === mine && !mine.entry) { if (mine.spec.noRoll) settleDone(); else { settleFromLog(); if (st === mine && !mine.entry && mine.spec.save) settleDone(); } } }, 700);
  }

  // ---------- Al campo, como en el Monopoly ----------
  let table = null;
  function tableEl() {
    if (table && table.isConnected) return table;
    table = document.createElement('div');
    table.className = 'cdt-table';
    document.body.appendChild(table);
    return table;
  }
  /** Dónde caen: el medio de la arena (donde sale el dado grande). */
  function landingSpot() {
    const vs = document.querySelector('.combat-view .cb-vs');
    const ar = document.querySelector('.combat-view .cb-arena');
    const r = (vs && vs.offsetParent ? vs : ar) ? (vs && vs.offsetParent ? vs : ar).getBoundingClientRect() : null;
    if (!r) return { x: window.innerWidth / 2, y: window.innerHeight * 0.45 };
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 - 34 };
  }
  function bigSize(isD20, n) { return isD20 ? 112 : n > 4 ? 72 : 84; }
  /** Un dado grande volando por la pantalla (de "from" a "to"). */
  function flyer(sides, isD20, size, from, to, delay) {
    const wrap = document.createElement('span');
    wrap.className = `cdt-flyer ${isD20 ? 'is-d20' : 'is-dmg'}`;
    const cv = document.createElement('canvas');
    wrap.appendChild(cv);
    tableEl().appendChild(wrap);
    const d = A.Dado3D.make(cv, { sides, size, restTone: isD20 ? 'base' : 'dmg' }).air();
    const f = { d, wrap, sides, isD20, size, to, arrived: false, value: null };
    const put = (x, y, sc) => { wrap.style.transform = `translate(${(x - size / 2).toFixed(1)}px, ${(y - size / 2).toFixed(1)}px) scale(${sc.toFixed(3)})`; };
    put(from.x, from.y, 0.55);
    const t0 = performance.now() + (delay || 0);
    const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const step = (now) => {
      if (!wrap.isConnected) return;
      const t = reduce ? 1 : Math.max(0, Math.min(1, (now - t0) / FLY_MS));
      const e = 1 - Math.pow(1 - t, 2);
      const x = from.x + (to.x - from.x) * e;
      const arc = Math.sin(Math.PI * t) * Math.min(220, Math.abs(from.y - to.y) * 0.45 + 90);
      const y = from.y + (to.y - from.y) * e - arc;
      put(x, y, 0.55 + 0.45 * e);
      if (t < 1) { requestAnimationFrame(step); return; }
      f.arrived = true;
      if (f.value != null) f.drop();
    };
    requestAnimationFrame(step);
    return f;
  }
  function throwToTable() {
    const spot = landingSpot();
    const dmgN = st.dice.filter((x) => !x.isD20).length;
    let side = 0;
    st.fly = st.dice.map((x, i) => {
      const r = x.wrap.getBoundingClientRect();
      const from = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      let to;
      if (x.isD20) to = { x: spot.x, y: spot.y };
      else {
        // los del daño, al costado del de 20, de a uno de cada lado
        side += 1;
        const k = slot(side, !st.dice.some((d) => d.isD20));
        to = { x: spot.x + k * (bigSize(false, dmgN) * 0.95 + 14) + (k > 0 ? 18 : k < 0 ? -18 : 0), y: spot.y + 16 + (Math.random() * 16 - 8) };
      }
      x.wrap.style.visibility = 'hidden';
      return flyer(x.sides, x.isD20, bigSize(x.isD20, dmgN), from, to, i * 40);
    });
  }
  /** Cae en n (si todavía está volando, cae apenas llega). */
  function dropOn(f, n, o) {
    f.value = n;
    f.drop = () => f.d.land(n, Object.assign({ drop: 0.35 }, o));
    if (f.arrived) f.drop();
  }

  /** Lugar de cada dado de daño al costado del de 20 (sin dado de 20, el primero va al medio). */
  function slot(n, noD20) {
    const i = noD20 ? n - 1 : n;
    return i === 0 ? 0 : Math.ceil(i / 2) * (i % 2 ? 1 : -1);
  }

  /** combat-fx pregunta, antes de mostrar un dado de 20: ¿es el que acabás de tirar? */
  /** ¿Esta tirada de la crónica es la que espera la cajita? */
  function mineEntry(x) {
    if (!st || !x || st.spec.noRoll) return false;
    if (st.spec.save) return !!(x.fx && x.fx.kind === 'save' && x.fx.foe && x.roll != null);
    return (x.roll != null || Array.isArray(x.rolled)) && !String((x.fx && x.fx.actor) || '').startsWith('enemy');
  }
  /** v3.296.0: habilidad sin tirada (cura, mejora): los dados caen y dice que salió. */
  function settleDone() {
    if (!st || st.entry) return;
    st.entry = { done: true };
    if (st.dt) { st.phase = 'landed'; clearTimeout(st.timer); st.dt.land({ roll: null, ok: true, faces: [], verdict: '¡Listo!', rows: [] }); return; }
    settle(null);
  }
  /** v3.304.0: la criatura tira para resistir el efecto de lo que acabás de tirar: va como renglón de tu tarjeta. */
  function followUp(entry) {
    if (!st || !st.dt || !st.dt.addRow || !st.entry || st.entry === entry || st.entry.done) return false;
    if (!foeSaveOf(entry) || foeSaveOf(st.entry) || !hitOf(st.entry)) return false;
    const resisted = entry.result === 'hit';
    const m = /resistir (.+?):/.exec(entry.text || '');
    st.dt.addRow({ label: resisted ? 'Resiste el efecto' : '¡No lo resiste!', small: `${m ? m[1] + ': ' : ''}sacó ${entry.roll}, necesita ${entry.vs}`, val: resisted ? '✗' : '✓', neg: resisted, effect: true });
    return true;
  }
  function claim(entry) {
    if (!st || st.phase !== 'thrown' || st.entry || !entry || entry.roll == null) return false;
    if (!mineEntry(entry)) return false;
    st.entry = entry;
    if (st.dt) { entry._thrown = true; settle(entry); return true; } // v3.286.0: la cuenta la hace el dado del campo
    // un instante en el aire, y caen (la tirada ya está hecha)
    const wait = Math.max(0, 200 - (Date.now() - st.thrownAt));
    setTimeout(() => settle(entry), wait);
    return true;
  }
  /** La tirada nueva de tu lado en la crónica (si combat-fx no la reclamó). */
  function settleFromLog() {
    if (!st || st.entry) return;
    const c = A.State.combat;
    const log = (c && c.log) || [];
    const e = log.slice(st.logFrom || 0).find(mineEntry);
    if (!e) return;
    st.entry = e;
    settle(e);
  }

  /** Cuánto falta para que caigan (el dado grande del medio espera esto). */
  function landWait() { return st && st.dt && A.DiceThrow ? A.DiceThrow.landWait() : FLY_MS + LAND_MS + 150; }

  function foeSaveOf(entry) { return !!(entry && entry.fx && entry.fx.kind === 'save' && entry.fx.foe); }
  // v3.296.0: si la criatura tira para resistir, te sale bien cuando no lo resiste
  function hitOf(entry) { return entry && (foeSaveOf(entry) ? entry.result === 'miss' : entry.result === 'hit' || entry.result === 'crit'); }

  function verdictFor(e) {
    if (!e) return '';
    if (foeSaveOf(e)) return e.result === 'hit' ? 'Lo resiste' : '¡No lo resiste!';
    if (e.fx && e.fx.kind === 'save') return e.result === 'hit' ? '¡Resistís!' : 'No resistís';
    if (e.roll == null) return e.dmg != null || Array.isArray(e.rolled) ? 'Daño' : '';
    if (e.result === 'crit') return '¡Crítico!';
    if (e.result === 'hit') return e.power ? '¡Golpe fuerte!' : '¡Impacto!';
    if (e.result === 'fumble') return 'Pifia';
    return 'Esquiva';
  }

  function settle(entry) {
    if (!st) return;
    clearTimeout(st.timer);
    // v3.286.0: los dados que tiraste al campo caen y hacen la cuenta (número, el bono que se suma y el cartel)
    if (st.dt) {
      st.phase = 'landed';
      if (!entry) { st.dt.close(); return; }
      const ok = hitOf(entry);
      const faces = [];
      if (Array.isArray(entry.rolled) && ok) for (const g of entry.rolled) if (Array.isArray(g.f)) g.f.forEach((f) => faces.push({ s: g.s, f }));
      const sum = faces.reduce((t, x) => t + x.f, 0);
      st.dt.land({
        roll: entry.roll != null ? entry.roll : null, bonus: entry.bonus || 0, total: entry.total, dc: entry.vs,
        ok, faces, dmgDim: !ok, verdict: verdictFor(entry),
        dmg: ok && faces.length ? `Daño en los dados: ${sum}` : '',
        rows: A.DiceThrow && A.DiceThrow.rowsOf ? A.DiceThrow.rowsOf(entry) : [],
      });
      return;
    }
    const me = st;
    st.phase = 'landed';
    st.el.classList.remove('is-thrown');
    st.el.classList.add('is-landed');
    const roll = entry && entry.roll != null ? entry.roll : 1 + Math.floor(Math.random() * 20);
    const fly = st.fly || [];
    const d20 = fly.find((x) => x.isD20);
    const tone = !(entry && entry.roll != null) ? 'dim' : roll === 20 ? 'crit' : roll === 1 ? 'fumble' : 'base';
    if (d20) dropOn(d20, roll, { tone, ms: LAND_MS });
    // los de daño: lo que salió en cada uno (si pegó); si no pegó, caen apagados
    const faces = [];
    if (entry && Array.isArray(entry.rolled) && hitOf(entry)) {
      for (const g of entry.rolled) if (Array.isArray(g.f)) g.f.forEach((f) => faces.push({ s: g.s, f }));
    }
    let dmg = fly.filter((x) => !x.isD20);
    if (faces.length) {
      // si salieron otros dados que los que se tiraron, se cambian (están en el aire, no se nota)
      const shown = faces.slice(0, MAX_DMG);
      const same = shown.length === dmg.length && shown.every((x, i) => x.s === dmg[i].sides);
      if (!same) {
        const spot = d20 ? d20.to : landingSpot();
        dmg.forEach((x) => x.wrap.remove());
        const sz = bigSize(false, shown.length);
        dmg = shown.map((x, i) => {
          const k = slot(i + 1, !d20);
          const to = { x: spot.x + k * (sz * 0.95 + 14) + (k > 0 ? 18 : k < 0 ? -18 : 0), y: spot.y + 16 };
          return flyer(x.s, false, sz, { x: to.x, y: to.y - 60 }, to, 0);
        });
        st.fly = (d20 ? [d20] : []).concat(dmg);
      }
      dmg.forEach((x, i) => dropOn(x, shown[i].f, { ms: LAND_MS - 100 + i * 40 }));
    } else {
      dmg.forEach((x, i) => dropOn(x, 1 + Math.floor(Math.random() * x.sides), { tone: 'dim', ms: LAND_MS - 100 + i * 40 }));
    }
    const hint = st.el.querySelector('.cdt-hint');
    if (hint) {
      const ok = hitOf(entry);
      const sum = faces.reduce((t, x) => t + x.f, 0);
      hint.innerHTML = entry && !d20 && st.spec.d20 === false
        ? `<b>Daño en los dados: ${sum}</b><span>Cada criatura tira para esquivar</span>`
        : entry
        ? `<b>${roll === 20 ? '¡Veinte!' : roll === 1 ? 'Uno…' : `Salió ${roll}`}</b><span>${ok && faces.length ? `Daño en los dados: ${sum}` : ok ? '¡Acertaste!' : 'No pegó: el daño no cuenta'}</span>`
        : '<b>Los dados se guardan</b><span>No se pudo tirar ahora</span>';
    }
    st.el.classList.toggle('is-hit', !!(entry && hitOf(entry)));
    st.el.classList.toggle('is-miss', !!(entry && !hitOf(entry)));
    setTimeout(() => { if (st === me) close(); }, FLY_MS + LAND_MS + HOLD_MS);
  }

  /** Se va la cajita (y vuelve el botón Terminar turno). */
  function close(now) {
    if (!st) return;
    const old = st;
    st = null;
    clearTimeout(old.timer);
    detachKeys();
    if (watcher) { watcher.disconnect(); watcher = null; }
    // los dados del campo se desvanecen
    (old.fly || []).forEach((f) => { f.wrap.classList.add('is-leaving'); setTimeout(() => f.wrap.remove(), 320); });
    if (old.dt) old.dt.close(now);
    const sec = old.el.parentElement;
    if (sec) sec.classList.remove('has-tray');
    if (now) { old.el.remove(); return; }
    old.el.classList.add('is-leaving');
    setTimeout(() => { old.el.remove(); if (sec && !st) sec.classList.remove('has-tray'); }, 260);
  }

  /** La cajita va en la barra de abajo, a la derecha (donde está Terminar turno). */
  let watcher = null;
  function place() {
    if (!st) { if (watcher) { watcher.disconnect(); watcher = null; } return; }
    const view = document.querySelector('.combat-view');
    const sec = view && view.querySelector('.cb-actions');
    if (!sec) return;
    if (st.el.parentElement !== sec) sec.appendChild(st.el);
    if (!sec.classList.contains('has-tray')) sec.classList.add('has-tray');
    // la barra se rehace seguido: apenas cambia, la cajita vuelve (antes de que se vea el hueco)
    if (!watcher && typeof MutationObserver === 'function') {
      watcher = new MutationObserver(() => { if (!st) { watcher.disconnect(); watcher = null; return; } const s2 = document.querySelector('.combat-view .cb-actions'); if (s2 && (st.el.parentElement !== s2 || !s2.classList.contains('has-tray'))) place(); });
      watcher.observe(view, { childList: true, subtree: true });
    }
  }

  /** Después de cada dibujo de la pelea: la barra se rehace, la cajita se vuelve a poner. */
  function mount(view, ready) {
    if (!st) return;
    if (st.phase === 'ready' && !ready) { close(true); return; } // ya no es tu turno
    place();
  }

  // ---------- ESPACIO: apretar agarra, soltar tira ----------
  function typing(t) { return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || '')); }
  function onKey(ev) {
    if (!st || ev.code !== 'Space' || typing(ev.target) || document.querySelector('.modal-overlay')) return;
    if (ev.type === 'keydown') {
      ev.preventDefault();
      if (!ev.repeat && st.phase === 'ready') grab();
    } else if (ev.type === 'keyup' && st.phase === 'held') {
      ev.preventDefault();
      release();
    }
  }
  let keysOn = false;
  function attachKeys() { if (keysOn) return; keysOn = true; document.addEventListener('keydown', onKey, true); document.addEventListener('keyup', onKey, true); }
  function detachKeys() { if (!keysOn) return; keysOn = false; document.removeEventListener('keydown', onKey, true); document.removeEventListener('keyup', onKey, true); }

  function active() { return !!st; }
  function waiting() { return !!(st && (st.phase === 'ready' || st.phase === 'held')); }

  if (A.Bus) {
    A.Bus.on('combat:started', () => { close(true); lastCard = ''; });
    A.Bus.on('combat:ended', () => { close(true); lastCard = ''; });
  }

  /**
   * v3.292.0 (Anibal: "que nada quede sobrepuesto" y "la información del dado junto a su mesita, del lado derecho"):
   * la barra de abajo guarda dos lugares fijos: el de la cajita (cuando no está la tuya, ahí caen los dados de los demás)
   * y a su derecha el de la tarjeta con la cuenta.
   */
  function rollSlot() {
    const el = document.querySelector('.combat-view .cb-actions > .cb-roll-slot');
    return el && el.getBoundingClientRect().width > 60 ? el : null;
  }

  // v3.293.0 (Anibal: "lancé el ataque y ni vi el resultado"): la última cuenta se queda en la tarjeta hasta la próxima tirada
  let lastCard = '';
  function keepCard(html) {
    lastCard = String(html || '').replace(/\s?is-pop/g, '');
    const el = document.querySelector('.combat-view .cb-actions > .cb-roll-slot');
    if (el) { el.innerHTML = lastCard ? `<div class="cb-roll-last dt-count is-card">${lastCard}</div>` : '<span>La cuenta de los dados</span>'; el.classList.toggle('has-last', !!lastCard); }
  }

  function slotsHtml() {
    return `<div class="cb-dice-slot" aria-hidden="true"></div><div class="cb-roll-slot${lastCard ? ' has-last' : ''}">${lastCard ? `<div class="cb-roll-last dt-count is-card">${lastCard}</div>` : '<span>La cuenta de los dados</span>'}</div>`;
  }

  A.DiceTray = { gate, mount, claim, followUp, landWait, close, active, waiting, parseDice, slotsHtml, rollSlot, keepCard };
})(window.Aventurs);
