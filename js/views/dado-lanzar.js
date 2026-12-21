/* ============================================================
   Aventurs — Tirar los dados arrastrando (v3.286.0)

   Anibal mandó un video: "Este es el resultado que busco". El dado
   espera quieto ("Arrastrá para tirar"), lo agarrás con el mouse y
   lo lanzás con el gesto; rueda y rebota con física, al parar se
   acerca y queda grande en el medio, y abajo sale el número, después
   tu bono vuela y se suma, y al final el cartel. La DC queda arriba.

   Lo usan la exploración (event.js) y la pelea (dados-mesa.js).
   Solo es lo que se ve: la tirada la hace el motor igual.

     const t = A.DiceThrow.start({
       area,              // el elemento donde ruedan (rebotan contra sus bordes)
       dice,              // [{ sides: 20, main: true }, { sides: 6 }, ...]
       at,                // { x, y } de dónde salen (pantalla); si no, abajo al medio del área
       held,              // true: ya los tenés agarrados (vienen de la cajita)
       header,            // { label, bonus, dc, dcLabel } arriba del área
       hint,              // 'Arrastrá para tirar'
       onThrow,           // al soltar (ahí se tira de verdad)
       onDone,            // cuando se van
     });
     t.land({ roll, faces: [{ s, f }], bonus, total, dc, ok, verdict, tone, dmg })
     t.close(now)
   ============================================================ */

(function (A) {
  'use strict';

  const SIZE = 150;          // el tamaño del dado grande (al final); rodando se ve más chico
  const ROLL_SCALE = 0.56;
  const SETTLE_MS = 650;     // girar hasta la cara que salió y acercarse
  const COUNT_MS = 900;      // número, bono y cartel
  const HOLD_MS = 1300;      // cuánto queda a la vista al final
  const MIN_ROLL_MS = 850;   // rueda por lo menos esto
  const MAX_ROLL_MS = 1500;  // y como mucho esto
  const reduce = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  let cur = null;            // la tuya (la que agarrás con la mano)
  const live = [];           // todas las que están en pantalla

  // v3.286.0 (Anibal: "optimizá esto para el multijugador, hasta 4 personas"): las tiradas que no son tuyas
  // (ni contra vos) van rápido, para que con 4 jugadores la pelea no se atrase
  const QUICK = { min: 380, max: 750, settle: 420, count: 520, hold: 650, step: 220 };
  const FULL = { min: MIN_ROLL_MS, max: MAX_ROLL_MS, settle: SETTLE_MS, count: COUNT_MS, hold: HOLD_MS, step: 380 };

  /** Cuánto tarda desde que soltás hasta que se ve lo que salió (combat-fx espera esto). */
  function landWait(quick) { const T = quick ? QUICK : FULL; return T.max - 250 + T.settle + T.count - 200; }

  function start(o) {
    if (!A.Dado3D || !o || (!o.area && !o.felt)) return null;
    if (o.area && typeof o.area !== 'function' && !o.area.isConnected) return null;
    const T = o.quick ? QUICK : FULL;
    // una tirada que sale sola no te saca los dados de la mano: solo reemplaza a otra que salió sola
    for (const old of live.slice()) if (old.auto || !o.auto) old.close(true);
    if (live.length >= 3) live[0].close(true);
    const root = document.createElement('div');
    root.className = 'dthrow';
    root.innerHTML = `
      ${o.header ? `<div class="dt-head"><b>${esc(o.header.label || 'Tirada')}</b><span>${o.header.note ? esc(o.header.note) : `${o.header.bonus != null ? `<em class="${o.header.bonus < 0 ? 'is-neg' : ''}">${o.header.bonus < 0 ? '−' : '+'}${Math.abs(o.header.bonus)}</em> · ` : ''}${esc(o.header.dcLabel || 'DC')} ${o.header.dc != null ? o.header.dc : '?'}`}</span></div>` : ''}
      <div class="dt-hint">${esc(o.hint || 'Arrastrá para tirar')}</div>
      <div class="dt-count" hidden><div class="dt-cl"><div class="dt-chead"></div><b class="dt-num"></b><span class="dt-math"></span><span class="dt-verdict"></span><span class="dt-dmg"></span></div><div class="dt-rows"></div></div>`;
    document.body.appendChild(root);
    // v3.288.0 (Anibal: "¿y si mejor quedan en su cajita?"): en la pelea ruedan dentro de la cajita de abajo.
    // o.felt(): el lugar de la cajita (si no hay una de verdad, se dibuja un paño ahí mismo)
    const C = !!o.compact;
    if (C) root.classList.add('is-compact');
    let feltEl = null;
    if (o.felt) {
      feltEl = document.createElement('div');
      feltEl.className = 'dt-felt';
      root.insertBefore(feltEl, root.firstChild);
      const fr = o.felt();
      if (fr) Object.assign(feltEl.style, { left: `${fr.left}px`, top: `${fr.top}px`, width: `${fr.width}px`, height: `${fr.height}px` });
      if (!o.area) o.area = feltEl;
    }
    // el área puede cambiar (la escena se vuelve a dibujar al elegir): se busca cada vez y se guarda la última buena
    let lastRect = null;
    const ar = () => {
      const el = typeof o.area === 'function' ? o.area() : o.area;
      const r = el && el.isConnected ? el.getBoundingClientRect() : null;
      if (r && r.width > 40 && r.height > 40) lastRect = r;
      return lastRect || { left: 0, top: 0, right: innerWidth, bottom: innerHeight, width: innerWidth, height: innerHeight };
    };
    const r0 = ar();
    const head = root.querySelector('.dt-head');
    const hint = root.querySelector('.dt-hint');
    const count = root.querySelector('.dt-count');
    const placeUi = () => {
      const r = ar();
      if (head) { head.style.left = `${r.left + r.width / 2}px`; head.style.top = `${C ? r.top - 6 : r.top + 10}px`; if (C) keepIn(head); }
      hint.style.left = `${r.left + r.width / 2}px`; hint.style.top = `${r.top + r.height - 34}px`;
    };
    placeUi();
    // v3.292.0 (Anibal: boceto C, "que forme parte de los botones, todo abajo", "junto a su mesita del lado derecho"):
    // la cuenta va en una tarjeta dentro de la barra, a la derecha de la cajita (o.card() da ese lugar)
    // v3.294.0 (Anibal: "el problema es cuando ataco yo"): con la barra de hechizos abierta todavía no está ese lugar;
    // aparece cuando la barra vuelve a los botones de siempre, así que se busca otra vez mientras ruedan
    let asCard = false;
    let cardTimer = 0;
    const placeCard = () => {
      if (!asCard) return;
      const el = o.card();
      const cr = el && el.isConnected ? el.getBoundingClientRect() : null;
      if (!cr || cr.width < 60) return;
      Object.assign(count.style, { left: `${cr.left}px`, top: `${cr.top}px`, width: `${cr.width}px`, height: `${cr.height}px` });
    };
    const tryCard = () => {
      if (asCard || !C || !o.card) return asCard;
      const el = o.card();
      if (!el || !el.isConnected) return false;
      asCard = true;
      root.classList.add('has-card');
      count.classList.remove('is-above');
      count.classList.add('is-card');
      count.style.marginLeft = '0px';
      const ch = count.querySelector('.dt-chead');
      if (ch && head) ch.innerHTML = head.innerHTML;
      count.hidden = false;
      placeCard();
      cardsOn(1);
      clearInterval(cardTimer);
      cardTimer = setInterval(placeCard, 150); // la barra se rehace (sale la cajita, vuelve Terminar turno): la tarjeta la sigue
      return true;
    };
    tryCard();
    if (C && o.card && !asCard) cardTimer = setInterval(tryCard, 150);

    const list = (o.dice || [{ sides: 20, main: true }]).slice(0, 17);
    if (!list.some((d) => d.main)) list[0].main = true;
    const startAt = o.at || { x: r0.left + r0.width / 2, y: r0.top + r0.height * 0.62 };
    // en la cajita los dados son chicos (entran todos); en la escena, grandes
    const rollScale = C ? Math.min(ROLL_SCALE, (r0.height * 0.7) / SIZE) : ROLL_SCALE;
    const dice = list.map((d, i) => {
      const wrap = document.createElement('span');
      wrap.className = `dt-die ${d.main ? 'is-main' : 'is-dmg'}`;
      const cv = document.createElement('canvas');
      wrap.appendChild(cv);
      root.appendChild(wrap);
      const die = A.Dado3D.make(cv, { sides: d.sides, size: SIZE, restTone: o.enemy ? 'enemy' : d.main ? 'base' : 'dmg' });
      const k = Math.ceil(i / 2) * (i % 2 ? 1 : -1);
      const off = { x: k * SIZE * rollScale * 0.78, y: i && !C ? SIZE * 0.1 : 0 };
      const x = { d, wrap, die, off, x: startAt.x + off.x, y: startAt.y + off.y, vx: 0, vy: 0, scale: d.main ? rollScale : rollScale * (list.length > 9 ? 0.6 : 0.8) };
      die.idle();
      return x;
    });
    const R = (x) => SIZE * x.scale * 0.42; // radio para chocar
    const put = (x) => { x.wrap.style.transform = `translate(${(x.x - SIZE / 2).toFixed(1)}px, ${(x.y - SIZE / 2).toFixed(1)}px) scale(${x.scale.toFixed(3)})`; };
    dice.forEach(put);

    const t = { phase: 'ready', root, res: null, thrownAt: 0, raf: 0, hist: [], done: false, auto: !!o.auto };
    if (!o.auto) cur = t;
    live.push(t);
    if (o.quick) root.classList.add('is-quick');

    // ---------- Agarrar ----------
    function grab(ev) {
      if (t.phase !== 'ready') return;
      t.phase = 'held';
      root.classList.add('is-held');
      dice.forEach((x) => x.die.shake());
      if (ev) follow(ev);
      window.addEventListener('pointermove', follow);
      window.addEventListener('pointerup', release, { once: true });
      window.addEventListener('pointercancel', release, { once: true });
      loop();
    }
    function follow(ev) {
      const now = performance.now();
      t.hist.push({ x: ev.clientX, y: ev.clientY, t: now });
      while (t.hist.length > 2 && now - t.hist[0].t > 90) t.hist.shift();
      t.px = ev.clientX; t.py = ev.clientY;
    }
    function release() {
      if (t.phase !== 'held') return;
      window.removeEventListener('pointermove', follow);
      t.phase = 'rolling';
      t.thrownAt = performance.now();
      root.classList.remove('is-held');
      root.classList.add('is-rolling');
      // la velocidad del gesto (px/s)
      let vx = 0, vy = 0;
      const h = t.hist;
      if (h.length >= 2) {
        const a = h[0], b = h[h.length - 1];
        const dt = Math.max(16, b.t - a.t);
        vx = (b.x - a.x) / dt * 1000; vy = (b.y - a.y) / dt * 1000;
      }
      if (o.velocity) { vx = o.velocity.x; vy = o.velocity.y; } // v3.286.0: la tira la criatura (sin mano)
      let sp = Math.hypot(vx, vy);
      const r = ar();
      if (sp < 380) {
        // un toque sin gesto: sale para el medio del área
        const tx = r.left + r.width * (0.3 + Math.random() * 0.4) - (t.px || startAt.x);
        const ty = r.top + r.height * 0.4 - (t.py || startAt.y);
        const l = Math.hypot(tx, ty) || 1;
        sp = 1100 + Math.random() * 400;
        vx = tx / l * sp; vy = ty / l * sp;
      } else if (sp > 2600) { vx *= 2600 / sp; vy *= 2600 / sp; sp = 2600; }
      dice.forEach((x, i) => {
        x.entered = !o.held; // los que esperaban adentro rebotan desde ya; los de la cajita, cuando entran
        const j = 0.12;
        x.vx = vx * (1 + (Math.random() - 0.5) * j) + (Math.random() - 0.5) * 160 * (i ? 1 : 0.3);
        x.vy = vy * (1 + (Math.random() - 0.5) * j) + (Math.random() - 0.5) * 160 * (i ? 1 : 0.3);
        x.sa = (Math.random() < 0.5 ? -1 : 1); x.sb = (Math.random() < 0.5 ? -1 : 1);
      });
      if (A.Sound && A.Sound.scene) A.Sound.scene('dice');
      const go = o.onThrow; o.onThrow = null;
      if (go) go();
      t.failAt = setTimeout(() => { if (!t.res) close(); }, 5500);
    }

    // ---------- Rodar ----------
    let last = performance.now();
    function loop() {
      if (t.raf) return;
      last = performance.now();
      const step = (now) => {
        t.raf = 0;
        if (t.done) return;
        const dt = Math.min(0.04, (now - last) / 1000); last = now;
        const r = ar();
        if (t.phase === 'held') {
          dice.forEach((x) => {
            const tx = (t.px != null ? t.px : x.x) + x.off.x * 0.7, ty = (t.py != null ? t.py : x.y) + x.off.y * 0.7;
            x.x += (tx - x.x) * Math.min(1, dt * 18); x.y += (ty - x.y) * Math.min(1, dt * 18);
            put(x);
          });
        } else if (t.phase === 'rolling') {
          const el = now - t.thrownAt;
          for (const x of dice) {
            const rad = R(x);
            const inside = x.x > r.left + rad && x.x < r.right - rad && x.y > r.top + rad && x.y < r.bottom - rad;
            if (!inside && !x.entered) {
              // viene de afuera (la cajita): lo lleva para adentro
              const cx = r.left + r.width / 2 - x.x, cy = r.top + r.height * 0.5 - x.y;
              const l = Math.hypot(cx, cy) || 1;
              x.vx += cx / l * 5200 * dt; x.vy += cy / l * 5200 * dt;
            } else x.entered = true;
            x.x += x.vx * dt; x.y += x.vy * dt;
            const fr = Math.exp(-dt * 2.4);
            x.vx *= fr; x.vy *= fr;
            if (x.entered) {
              if (x.x < r.left + rad) { x.x = r.left + rad; x.vx = Math.abs(x.vx) * 0.62; }
              if (x.x > r.right - rad) { x.x = r.right - rad; x.vx = -Math.abs(x.vx) * 0.62; }
              if (x.y < r.top + rad + (C ? 0 : 30)) { x.y = r.top + rad + (C ? 0 : 30); x.vy = Math.abs(x.vy) * 0.62; }
              if (x.y > r.bottom - rad) { x.y = r.bottom - rad; x.vy = -Math.abs(x.vy) * 0.62; }
            }
          }
          // chocan entre ellos
          for (let i = 0; i < dice.length; i++) for (let j = i + 1; j < dice.length; j++) {
            const a = dice[i], b = dice[j];
            const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, m = R(a) + R(b);
            if (d < m) {
              const nx = dx / d, ny = dy / d, push = (m - d) / 2;
              a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
              const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
              if (rel < 0) { a.vx += rel * nx * 0.8; a.vy += rel * ny * 0.8; b.vx -= rel * nx * 0.8; b.vy -= rel * ny * 0.8; }
            }
          }
          for (const x of dice) {
            const v = Math.hypot(x.vx, x.vy);
            const w = v / (SIZE * x.scale * 0.5) / 1000; // rad/ms: rueda según lo rápido que va
            x.die.tumble(x.sa * (x.vy / (v || 1)) * w + 0.0006, x.sb * (x.vx / (v || 1)) * w + 0.0004, w * 0.25);
            put(x);
          }
          const slow = dice.every((x) => Math.hypot(x.vx, x.vy) < 140);
          if (t.res && ((el > T.min && slow) || el > T.max)) settle();
        }
        if (t.phase === 'held' || t.phase === 'rolling') t.raf = requestAnimationFrame(step);
      };
      t.raf = requestAnimationFrame(step);
    }

    // ---------- Caer y contar ----------
    function settle() {
      if (t.phase !== 'rolling') return;
      t.phase = 'landed';
      clearTimeout(t.failAt);
      const res = t.res;
      root.classList.remove('is-rolling');
      root.classList.add('is-landed');
      const r = ar();
      const main = dice.find((x) => x.d.main);
      const rest = dice.filter((x) => x !== main);
      const faces = (res.faces || []).slice();
      // los de daño: lo que salió en cada uno (si no pegó, caen apagados)
      rest.forEach((x, i) => {
        const f = faces.find((y) => y && y.s === x.d.sides) || faces[i];
        if (f) faces.splice(faces.indexOf(f), 1);
        const n = f ? f.f : 1 + Math.floor(Math.random() * x.d.sides);
        x.die.land(n, { tone: res.dmgDim ? 'dim' : undefined, ms: T.settle, drop: 0, turns: 1 }); // los de daño, un poco de costado (de frente el de 6 parecía un cuadrado)
      });
      const n = res.roll != null ? res.roll : 1 + Math.floor(Math.random() * 20);
      const tone = res.roll == null ? 'dim' : n === 20 ? 'crit' : n === 1 ? 'fumble' : undefined;
      if (main) main.die.land(n, { tone, ms: T.settle, drop: 0, turns: 1, flat: true });
      // se acercan: el de 20 grande en el medio, los de daño a los costados
      const cx = r.left + r.width / 2, cy = r.top + r.height * (C ? 0.5 : 0.48);
      // en la cajita no se acercan: quedan en fila adentro, el de 20 un poco más grande
      const big = C ? Math.min(1, (r.height * 0.84) / SIZE) : Math.min(1, (r.height * 0.62) / SIZE);
      const order = main ? [main].concat(rest) : rest;
      order.forEach((x, i) => {
        x.wrap.classList.add('is-zoom');
        const k = Math.ceil(i / 2) * (i % 2 ? 1 : -1);
        let sc = x === main ? big : big * 0.62;
        if (C && order.length > 5 && main) {
          // muchos (hasta 16d6): el de 20 a la izquierda y los de daño en dos o tres filas a su lado
          const m = order.length - 1, rows = m > 8 ? 3 : 2, cols = Math.ceil(m / rows);
          const mainW = Math.min(SIZE * big * 0.8, r.height * (rows > 2 ? 0.72 : 0.9));
          const cell = Math.min((r.height - 8) / rows, (r.width - 20 - mainW) / cols);
          const total = mainW + 4 + cols * cell;
          if (x === main) {
            x.scale = mainW / (SIZE * 0.8);
            x.x = cx - total / 2 + mainW / 2;
            x.y = cy;
          } else {
            const j = order.indexOf(x) - 1, col = Math.floor(j / rows), row = j % rows;
            const inCol = Math.min(rows, m - col * rows); // la última columna puede venir incompleta
            x.scale = cell / (SIZE * 0.8);
            x.x = cx - total / 2 + mainW + 4 + col * cell + cell / 2;
            x.y = cy + (row - (inCol - 1) / 2) * cell;
          }
        } else if (C) {
          // todos en fila dentro de la cajita
          const n = order.length;
          const room = r.width - 16;
          const want = SIZE * big * 0.8 + (n - 1) * SIZE * big * 0.62 * 0.8;
          const fit = Math.min(1, room / want);
          const mainW = SIZE * big * 0.8 * fit, smallW = SIZE * big * 0.62 * 0.8 * fit;
          const total = mainW + (n - 1) * smallW;
          sc = (x === main ? big : big * 0.62) * fit;
          const left = cx - total / 2;
          x.x = x === main ? left + mainW / 2 : left + mainW + (order.indexOf(x) - 1) * smallW + smallW / 2;
          x.y = cy;
          x.scale = sc;
        } else {
          x.scale = sc;
          x.x = cx + (x === main ? 0 : k * (SIZE * big * 0.5 + SIZE * sc * 0.55 + (Math.abs(k) - 1) * SIZE * sc * 0.95));
          x.y = cy + (x === main ? 0 : SIZE * big * 0.12);
        }
        put(x);
      });
      // la cuenta, abajo del dado
      const num = count.querySelector('.dt-num');
      const ver = count.querySelector('.dt-verdict');
      const dmg = count.querySelector('.dt-dmg');
      tryCard();
      if (asCard) placeCard();
      else if (C) {
        // la cuenta, arriba de la cajita (abajo del cartel de quién tira)
        count.style.left = `${cx}px`; count.style.top = `${r.top - (head ? head.offsetHeight + 10 : 6)}px`;
        count.classList.add('is-above');
      } else { count.style.left = `${cx}px`; count.style.top = `${cy + SIZE * big * 0.5 + 6}px`; }
      setTimeout(() => {
        if (t.done) return;
        count.hidden = false;
        if (!asCard) keepIn(count);
        num.textContent = res.roll != null ? String(n) : '';
        num.className = `dt-num ${tone ? `is-${tone}` : ''} is-pop`;
        if (res.roll == null) ver.textContent = res.verdict || '';
        const bonus = res.bonus || 0;
        const total = res.total != null ? res.total : n + bonus;
        const after = () => {
          if (t.done) return;
          ver.textContent = res.verdict || '';
          // la cuenta entera, para que se vea que el bono se sumó
          const math = count.querySelector('.dt-math');
          if (math && res.roll != null) {
            const dcl = esc((o.header && o.header.dcLabel) || 'DC');
            math.innerHTML = `${n}${bonus ? ` ${bonus < 0 ? '−' : '+'} ${Math.abs(bonus)}` : ''} = <b>${total}</b>${res.dc != null && !asCard ? ` · ${dcl} ${res.dc}` : ''}`; // en la tarjeta la defensa ya está arriba
            math.classList.add('is-pop');
          }
          ver.className = `dt-verdict ${res.ok ? 'is-ok' : 'is-bad'} ${tone === 'crit' && res.ok ? 'is-crit' : ''} is-pop`;
          t.rowsShown = true;
          if (!(asCard && paintRows()) && res.dmg) { dmg.textContent = res.dmg; dmg.classList.add('is-pop'); }
          if (!asCard) keepIn(count);
          setTimeout(() => close(), T.hold);
        };
        if (res.roll != null && bonus) {
          setTimeout(() => {
            if (t.done) return;
            // el bono vuela desde arriba (o desde el costado) hasta el número
            const chip = document.createElement('span');
            chip.className = `dt-bonus ${bonus < 0 ? 'is-neg' : ''}`;
            chip.textContent = `${bonus < 0 ? '−' : '+'}${Math.abs(bonus)}`;
            root.appendChild(chip);
            const from = head ? head.querySelector('em') || head : null;
            const fr = from ? from.getBoundingClientRect() : { left: cx - 160, top: cy, width: 0, height: 0 };
            const to = num.getBoundingClientRect();
            const sx = fr.left + fr.width / 2, sy = fr.top + fr.height / 2, tx = to.left + to.width / 2, ty = to.top + to.height / 2;
            chip.style.left = `${sx}px`; chip.style.top = `${sy}px`;
            const anim = chip.animate ? chip.animate([
              { transform: 'translate(-50%,-50%) scale(.7)', opacity: 0 },
              { transform: 'translate(-50%,-50%) scale(1.25)', opacity: 1, offset: 0.25 },
              { transform: `translate(calc(-50% + ${tx - sx}px), calc(-50% + ${ty - sy}px)) scale(.8)`, opacity: 1 },
            ], { duration: 520, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'forwards' }) : null;
            const sum = () => { chip.remove(); num.textContent = String(total); num.classList.remove('is-pop'); void num.offsetWidth; num.classList.add('is-pop'); setTimeout(after, 260); };
            if (anim) anim.onfinish = sum; else sum();
          }, T.step);
        } else setTimeout(after, T.step);
      }, T.settle - 80);
    }

    /** Los renglones de la tarjeta (daño, bono, armadura y, v3.304.0, si la criatura resiste el efecto). */
    function paintRows() {
      const rows = t.res && Array.isArray(t.res.rows) ? t.res.rows : [];
      const rowsEl = count.querySelector('.dt-rows');
      if (!rowsEl || !rows.length) return false;
      rowsEl.innerHTML = rows.map((x) => `<div class="dt-row${x.big ? ' is-total' : ''}${x.neg ? ' is-neg' : ''}${x.effect ? ' is-effect' : ''}"><span>${esc(x.label)}${x.small ? `<small>${esc(x.small)}</small>` : ''}</span><b>${esc(String(x.val))}</b></div>`).join('');
      rowsEl.classList.add('is-pop'); rowsEl.classList.toggle('is-many', rows.length > 5);
      return true;
    }
    /** v3.304.0: un renglón más en la tarjeta (llega después de que cayeron los dados). */
    function addRow(row) {
      if (t.done || !t.res || !row) return;
      (t.res.rows = Array.isArray(t.res.rows) ? t.res.rows : []).push(row);
      if (t.rowsShown && asCard) paintRows();
    }

    function land(res) {
      if (t.done || !res) return;
      t.res = res;
      // lo de arriba con lo que de verdad se tiró (bono y defensa)
      if (head && (res.dc != null || res.bonus)) {
        const sp = head.querySelector('span');
        const b = res.bonus || 0;
        if (sp) sp.innerHTML = `${b ? `<em class="${b < 0 ? 'is-neg' : ''}">${b < 0 ? '−' : '+'}${Math.abs(b)}</em> · ` : ''}${esc((o.header && o.header.dcLabel) || 'DC')} ${res.dc != null ? res.dc : '?'}`;
      }
      if (t.phase === 'ready' || t.phase === 'held') return; // todavía no lo soltaste
      if (reduce() && t.phase === 'rolling') settle();
    }

    function close(now) {
      if (t.done) return;
      t.done = true;
      clearTimeout(t.failAt);
      if (t.raf) cancelAnimationFrame(t.raf);
      window.removeEventListener('pointermove', follow);
      if (t.keys) document.removeEventListener('keydown', t.keys, true);
      dice.forEach((x) => x.die.stop());
      if (cur === t) cur = null;
      const li = live.indexOf(t); if (li >= 0) live.splice(li, 1);
      // la tarjeta no se borra: la cuenta queda en la barra hasta la próxima tirada
      clearInterval(cardTimer);
      if (asCard && t.res && !count.hidden && A.DiceTray && A.DiceTray.keepCard) { A.DiceTray.keepCard(count.innerHTML); count.style.visibility = 'hidden'; }
      const fin = () => { root.remove(); if (asCard) cardsOn(-1); if (o.onDone) o.onDone(); };
      if (now) fin();
      else { root.classList.add('is-leaving'); setTimeout(fin, 380); }
    }

    // agarrar: apretando sobre cualquiera de los dados (o ya agarrados, si vienen de la cajita)
    dice.forEach((x) => x.wrap.addEventListener('pointerdown', (ev) => { if (ev.button === 0) { ev.preventDefault(); grab(ev); } }));
    t.keys = (ev) => {
      if (t.phase !== 'ready' || (ev.key !== ' ' && ev.key !== 'Enter')) return;
      ev.preventDefault(); grab(null); release();
    };
    document.addEventListener('keydown', t.keys, true);
    t.close = close;
    t.land = land;
    t.addRow = addRow;
    t.grab = grab;
    t.release = release;
    if (o.held) grab(o.pointer || null);
    // v3.286.0: las tiradas de las criaturas (y las que no tirás vos) salen solas
    if (o.auto) {
      dice.forEach((x) => { x.wrap.style.pointerEvents = 'none'; });
      grab(null); release();
      if (o.result) land(o.result);
    }
    return t;
  }

  /** Que no se salga de la pantalla por los costados (la cajita está pegada a la derecha). */
  // mientras hay una tarjeta a la vista, el rótulo vacío de su lugar no se ve
  let cards = 0;
  function cardsOn(d) { cards = Math.max(0, cards + d); document.body.classList.toggle('dt-card-on', cards > 0); }

  function keepIn(el) {
    if (!el || !el.isConnected) return;
    el.style.marginLeft = '0px';
    const r = el.getBoundingClientRect();
    let dx = 0;
    if (r.right > innerWidth - 8) dx = innerWidth - 8 - r.right;
    if (r.left + dx < 8) dx = 8 - r.left;
    el.style.marginLeft = `${Math.round(dx)}px`;
  }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  /** Cuántas hay rodando ahora (combat-fx las acorta si se juntan muchas). */
  function busy() { return live.length; }

  /**
   * v3.292.0: la tarjeta de al lado de la cajita: cuánto salió en los dados de daño, lo que se sumó y lo que paró la armadura.
   * Sale de la misma tirada de la crónica (entry.rolled, entry.extras, entry.rawDmg, entry.targetArmor, entry.dmg).
   */
  function rowsOf(entry) {
    if (!entry || !(entry.result === 'hit' || entry.result === 'crit') || !Array.isArray(entry.rolled)) return [];
    const rows = [];
    let sum = 0;
    for (const g of entry.rolled) {
      if (Array.isArray(g.f) && g.f.length) {
        const neg = String(g.e || '').startsWith('-');
        const v = g.f.reduce((a, b) => a + b, 0);
        sum += neg ? -v : v;
        rows.push({ label: `${neg ? '−' : ''}${g.f.length}d${g.s}`, val: neg ? -v : v, small: g.f.length > 1 ? g.f.join(' + ') : '' });
      } else if (g.v) { sum += g.v; rows.push({ label: 'Bono', val: `${g.v > 0 ? '+' : '−'}${Math.abs(g.v)}`, neg: g.v < 0 }); }
    }
    if (!rows.length) return [];
    const rest = parseInt(entry.rolledRest, 10) || 0;
    if (rest) { sum += rest; rows.push({ label: 'Bono', val: `${rest > 0 ? '+' : '−'}${Math.abs(rest)}`, neg: rest < 0 }); }
    const extras = entry.extras || [];
    if (entry.result === 'crit' && entry.rawDmg != null && !extras.some((x) => x.crit) && sum > 0 && entry.rawDmg >= sum * 2) {
      rows.push({ label: 'Crítico', val: `×${Math.floor(entry.rawDmg / sum)}` });
    }
    for (const x of extras) if (x && x.n) rows.push({ label: x.label ? x.label.charAt(0).toUpperCase() + x.label.slice(1) : 'Extra', val: `${x.n > 0 ? '+' : '−'}${Math.abs(x.n)}`, neg: x.n < 0 });
    if (entry.targetArmor && entry.rawDmg != null) rows.push({ label: 'Armadura', val: `−${entry.targetArmor}`, neg: true });
    rows.push({ label: 'Daño', val: entry.dmg != null ? entry.dmg : (entry.rawDmg != null ? entry.rawDmg : sum), big: true });
    return rows;
  }

  A.DiceThrow = { start, landWait, busy, active: () => cur, rowsOf };
})(window.Aventurs);
