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
   Las reglas no cambian: la tirada la hace el juego como siempre
   (también en grupo); la cajita solo espera tu mano y muestra lo que
   salió. El dado grande del medio ya no vuelve a rodar: aparece caído.

     A.DiceTray.gate({ key, dice: '2d6+5', who: 'hero'|'pet' }, go)
     A.DiceTray.mount(view, ready)   -> después de cada dibujo de la pelea
     A.DiceTray.claim(entry)         -> la usa combat-fx: ¿esta tirada salió de la cajita?
   ============================================================ */

(function (A) {
  'use strict';

  const LAND_MS = 900;      // lo que tardan en caer los dados de la cajita
  const HOLD_MS = 1700;     // lo que quedan a la vista después de caer
  const WAIT_MS = 4500;     // si no llega la tirada (en grupo, por la red), se guardan
  const MAX_DMG = 6;        // dados de daño que entran en la cajita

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
    box.addEventListener('pointerdown', (ev) => { if (ev.button === 0) { ev.preventDefault(); grab(); } });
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
    st.dice.push(addDie(20, sizeFor(dmg.length + 1, true), true));
    dmg.forEach((s) => st.dice.push(addDie(s, sizeFor(dmg.length + 1, false), false)));
    st.dice.forEach((x) => x.d.idle());
    const more = parseDice(st.spec.dice).length;
    st.el.classList.toggle('is-many', more > 3);
  }

  /** Empieza la espera: los dados aparecen en la cajita. */
  function gate(spec, go) {
    if (!A.Dado3D || !go) { if (go) go(); return; }
    if (st && (st.phase === 'thrown' || st.phase === 'held')) return; // todavía están en el aire
    // el mismo botón otra vez: se tiran enseguida
    if (st && st.phase === 'ready' && st.key === spec.key) { st.go = go; grab(); release(); return; }
    close(true);
    st = { key: spec.key, who: spec.who || 'hero', spec, go, phase: 'ready', el: build(), dice: [], entry: null };
    fillDice();
    attachKeys();
    place();
  }

  function grab() {
    if (!st || st.phase !== 'ready') return;
    st.phase = 'held';
    st.el.classList.remove('is-ready');
    st.el.classList.add('is-held');
    st.dice.forEach((x) => x.d.shake());
    window.addEventListener('pointerup', release, { once: true });
    window.addEventListener('pointercancel', release, { once: true });
  }

  function release() {
    if (!st || st.phase !== 'held') return;
    st.phase = 'thrown';
    st.thrownAt = Date.now();
    st.el.classList.remove('is-held');
    st.el.classList.add('is-thrown');
    st.dice.forEach((x) => x.d.air());
    if (A.Sound && A.Sound.scene) A.Sound.scene('dice');
    const go = st.go;
    st.go = null;
    const mine = st;
    // si la tirada no llega (no era tu turno, se cortó la red), se guardan solos
    mine.timer = setTimeout(() => { if (st === mine && !mine.entry) settle(null); }, WAIT_MS);
    try { go(); } catch (e) { console.error('[dados]', e); settle(null); }
  }

  /** combat-fx pregunta, antes de mostrar un dado de 20: ¿es el que acabás de tirar? */
  function claim(entry) {
    if (!st || st.phase !== 'thrown' || st.entry || !entry || entry.roll == null) return false;
    const actor = entry.fx && String(entry.fx.actor || '');
    if (actor && actor.startsWith('enemy')) return false;
    st.entry = entry;
    // un instante en el aire, y caen (la tirada ya está hecha)
    const wait = Math.max(0, 260 - (Date.now() - st.thrownAt));
    setTimeout(() => settle(entry), wait);
    return true;
  }
  /** Cuánto falta para que caigan (el dado grande del medio espera esto). */
  function landWait() { return LAND_MS + 300; }

  function hitOf(entry) { return entry && (entry.result === 'hit' || entry.result === 'crit'); }

  function settle(entry) {
    if (!st) return;
    clearTimeout(st.timer);
    const me = st;
    st.phase = 'landed';
    st.el.classList.remove('is-thrown');
    st.el.classList.add('is-landed');
    const roll = entry && entry.roll != null ? entry.roll : 1 + Math.floor(Math.random() * 20);
    const d20 = st.dice.find((x) => x.isD20);
    const tone = roll === 20 ? 'crit' : roll === 1 ? 'fumble' : 'base';
    if (d20) d20.d.land(roll, { tone, ms: LAND_MS, drop: 0.35 });
    // los de daño: lo que salió en cada uno (si pegó); si no pegó, caen apagados
    const faces = [];
    if (entry && Array.isArray(entry.rolled) && hitOf(entry)) {
      for (const g of entry.rolled) if (Array.isArray(g.f)) g.f.forEach((f) => faces.push({ s: g.s, f }));
    }
    let dmg = st.dice.filter((x) => !x.isD20);
    if (faces.length) {
      // si salieron otros dados que los que mostraba la cajita, se cambian (están en el aire, no se nota)
      const shown = faces.slice(0, MAX_DMG);
      const same = shown.length === dmg.length && shown.every((x, i) => (A.Dado3D.shapeFor(x.s) === A.Dado3D.shapeFor(dmg[i].sides)) && x.s === dmg[i].sides);
      if (!same) {
        dmg.forEach((x) => x.wrap.remove());
        st.dice = st.dice.filter((x) => x.isD20);
        const sz = sizeFor(shown.length + 1, false);
        dmg = shown.map((x) => { const nd = addDie(x.s, sz, false); nd.d.air(); st.dice.push(nd); return nd; });
      }
      dmg.forEach((x, i) => setTimeout(() => x.d.land(shown[i].f, { ms: LAND_MS - 120, drop: 0.3 }), 60 + i * 50));
      st.el.classList.toggle('is-many', dmg.length > 3);
    } else {
      dmg.forEach((x, i) => setTimeout(() => x.d.land(1 + Math.floor(Math.random() * x.sides), { tone: 'dim', ms: LAND_MS - 120, drop: 0.3 }), 60 + i * 50));
    }
    const hint = st.el.querySelector('.cdt-hint');
    if (hint) {
      const ok = hitOf(entry);
      const sum = faces.reduce((t, x) => t + x.f, 0);
      hint.innerHTML = entry
        ? `<b>${roll === 20 ? '¡Veinte!' : roll === 1 ? 'Uno…' : `Salió ${roll}`}</b><span>${ok && faces.length ? `Daño en los dados: ${sum}` : ok ? '¡Acertaste!' : 'No pegó: el daño no cuenta'}</span>`
        : '<b>Los dados se guardan</b><span>No se pudo tirar ahora</span>';
    }
    st.el.classList.toggle('is-hit', !!(entry && hitOf(entry)));
    st.el.classList.toggle('is-miss', !!(entry && !hitOf(entry)));
    setTimeout(() => { if (st === me) close(); }, LAND_MS + HOLD_MS);
  }

  /** Se va la cajita (y vuelve el botón Terminar turno). */
  function close(now) {
    if (!st) return;
    const old = st;
    st = null;
    clearTimeout(old.timer);
    detachKeys();
    if (watcher) { watcher.disconnect(); watcher = null; }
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
    A.Bus.on('combat:started', () => close(true));
    A.Bus.on('combat:ended', () => close(true));
  }

  A.DiceTray = { gate, mount, claim, landWait, close, active, waiting, parseDice };
})(window.Aventurs);
