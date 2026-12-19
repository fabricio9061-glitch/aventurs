/* ============================================================
   Aventurs — La tirada se juega (v3.243.0)

   Antes del dado de una escena hacés una prueba corta según lo que
   elegiste. Lo que sacás se suma a la tirada (de −2 a +4):
     Fuerza    mantené apretado y soltá en el dorado (si te pasás, −2)
     Agilidad  apretá las flechas antes de que se apaguen
     Ingenio   girá los discos hasta formar el símbolo
     Puntería  tres tiros a un blanco que se mueve
     Suerte    elegí un vaso: debajo de uno está el trébol
     Velocidad (huir) apretá Espacio lo más rápido que puedas
   Se puede apagar con el botón del dado en la escena (queda guardado).
   ============================================================ */

(function (A) {
  'use strict';

  const KEY = 'aventurs:pruebas';
  const GAMES = { fuerza: fuerza, agilidad: agilidad, ingenio: ingenio, punteria: punteria, suerte: suerte, carrera: carrera };
  const NAMES = { fuerza: 'Fuerza', agilidad: 'Agilidad', ingenio: 'Ingenio', punteria: 'Puntería', suerte: 'Suerte', carrera: 'Velocidad' };

  function enabled() { try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; } }
  function setEnabled(on) { try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) { /* nada */ } }
  function wants(opt) { return !!(enabled() && opt && opt.check && GAMES[opt.check.stat]); }

  const esc = (t) => (A.UI ? A.UI.esc(t) : String(t));
  const snd = (k) => { if (A.Sound && A.Sound.scene) A.Sound.scene(k); };

  /** Abre la prueba sobre `host` y devuelve una promesa con lo que suma. */
  function run(host, opt) {
    return new Promise((resolve) => {
      const stat = opt.check.stat;
      const box = document.createElement('div');
      box.className = `prueba is-${stat}`;
      box.innerHTML = `
        <div class="prueba-head"><span class="prueba-stat">${esc(NAMES[stat])}</span><span class="prueba-what">${esc(opt.label)}</span></div>
        <p class="prueba-help"></p>
        <div class="prueba-play"></div>
        <div class="prueba-score" aria-live="polite"></div>`;
      host.appendChild(box);
      const keys = [];
      const timers = [];
      const ctx = {
        box, play: box.querySelector('.prueba-play'),
        help: (t) => { box.querySelector('.prueba-help').innerHTML = t; },
        onKey: (fn) => { const h = (e) => { if (fn(e) !== false) { e.preventDefault(); e.stopPropagation(); } }; window.addEventListener('keydown', h, true); keys.push(['keydown', h]); },
        onKeyUp: (fn) => { const h = (e) => { if (fn(e) !== false) { e.preventDefault(); e.stopPropagation(); } }; window.addEventListener('keyup', h, true); keys.push(['keyup', h]); },
        later: (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; },
        every: (fn, ms) => { const t = setInterval(fn, ms); timers.push(t); return t; },
        raf: (fn) => { let on = true; const loop = (ts) => { if (!on) return; fn(ts); requestAnimationFrame(loop); }; requestAnimationFrame(loop); timers.push({ stop: () => { on = false; } }); },
      };
      let finished = false;
      ctx.end = (score, text) => {
        if (finished) return;
        finished = true;
        for (const [ev, h] of keys) window.removeEventListener(ev, h, true);
        for (const t of timers) { if (t && t.stop) t.stop(); else { clearTimeout(t); clearInterval(t); } }
        const n = Math.max(-2, Math.min(4, score));
        const out = box.querySelector('.prueba-score');
        out.className = `prueba-score is-${n > 0 ? 'good' : n < 0 ? 'bad' : 'zero'}`;
        out.innerHTML = `<b>${n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '+0'}</b><span>${esc(text || (n >= 4 ? '¡Perfecto!' : n > 0 ? 'Bien' : n < 0 ? 'Te pasaste' : 'No sumó'))}</span>`;
        box.classList.add('is-done');
        snd(n > 0 ? 'good' : n < 0 ? 'bad' : 'tick');
        setTimeout(() => { box.remove(); resolve(n); }, 750);
      };
      try { GAMES[stat](ctx); } catch (e) { ctx.end(0); }
    });
  }

  // ---------- Fuerza: mantené y soltá ----------
  function fuerza(c) {
    c.help('Mantené apretado <b>Espacio</b> (o el botón) y soltá cuando la barra esté en el <b>dorado</b>. Si te pasás, resta.');
    c.play.innerHTML = `<div class="pf-wrap"><div class="pf-bar"><span class="pf-z is-g"></span><span class="pf-z is-y"></span><span class="pf-z is-r"></span><span class="pf-fill"></span></div><button type="button" class="pf-btn">Mantener</button></div>`;
    const fill = c.play.querySelector('.pf-fill');
    const btn = c.play.querySelector('.pf-btn');
    let v = 0; let holding = false; let started = false; let last = 0; let speed = 0;
    const GOLD = [0.8, 0.9];
    const release = () => {
      if (!holding) return;
      holding = false;
      if (v >= GOLD[0] && v < GOLD[1]) c.end(4, '¡Justo en el dorado!');
      else if (v >= GOLD[1]) c.end(-2, 'Te pasaste de fuerza');
      else if (v >= 0.6) c.end(2, 'Buena fuerza');
      else if (v >= 0.4) c.end(1, 'Le faltó un poco');
      else c.end(0, 'Muy flojo');
    };
    const press = () => { if (!holding && !started) { holding = true; started = true; last = 0; } };
    c.onKey((e) => { if (e.code === 'Space' || e.key === 'Enter') { if (!e.repeat) press(); return; } return false; });
    c.onKeyUp((e) => { if (e.code === 'Space' || e.key === 'Enter') { release(); return; } return false; });
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); press(); });
    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointerleave', release);
    c.raf((ts) => {
      if (!holding) return;
      const dt = last ? Math.min(50, ts - last) : 16; last = ts;
      speed = Math.min(1.25, 0.35 + v * 1.1); // acelera
      v = Math.min(1, v + speed * dt / 1000);
      fill.style.height = `${(v * 100).toFixed(1)}%`;
      if (v >= 1) release();
    });
    c.later(() => { if (!started) c.end(0, 'No apretaste'); }, 6000);
  }

  // ---------- Agilidad: flechas ----------
  function agilidad(c) {
    c.help('Apretá la flecha que se ilumina antes de que se apague. Son cuatro.');
    const ARR = [['ArrowLeft', '←'], ['ArrowUp', '↑'], ['ArrowRight', '→'], ['ArrowDown', '↓']];
    const seqs = [0, 1, 2, 3].map(() => Math.floor(Math.random() * 4));
    c.play.innerHTML = `<div class="pa-row">${seqs.map((k, i) => `<button type="button" class="pa-k" data-i="${i}" data-k="${k}">${ARR[k][1]}</button>`).join('')}</div>`;
    const els = [...c.play.querySelectorAll('.pa-k')];
    let i = -1; let hits = 0; let open = false; let timer = null;
    const next = () => {
      i += 1;
      if (i >= els.length) { c.end(hits >= 4 ? 4 : hits === 3 ? 2 : hits === 2 ? 1 : 0, `${hits} de 4`); return; }
      els[i].classList.add('is-now');
      open = true;
      timer = c.later(() => miss(), 1000 - i * 120);
    };
    const miss = () => { if (!open) return; open = false; els[i].classList.remove('is-now'); els[i].classList.add('is-miss'); snd('bad'); c.later(next, 180); };
    const hit = (k) => {
      if (!open) return;
      if (k !== seqs[i]) { clearTimeout(timer); miss(); return; }
      open = false; clearTimeout(timer); hits += 1;
      els[i].classList.remove('is-now'); els[i].classList.add('is-hit'); snd('tick');
      c.later(next, 160);
    };
    c.onKey((e) => { const k = ARR.findIndex((a) => a[0] === e.key); if (k < 0) return false; hit(k); });
    els.forEach((b) => b.addEventListener('click', () => { if (Number(b.dataset.i) === i) hit(Number(b.dataset.k)); }));
    c.later(next, 500);
  }

  // ---------- Ingenio: discos ----------
  function ingenio(c) {
    const RUNES = ['ᚠ', 'ᚱ', 'ᛗ', 'ᛟ', 'ᚦ'];
    const goal = [0, 1, 2].map(() => Math.floor(Math.random() * 5));
    const cur = goal.map((g) => (g + 1 + Math.floor(Math.random() * 4)) % 5);
    c.help(`Girá los discos (clic, o las teclas <b>1</b> <b>2</b> <b>3</b>) hasta formar <b class="pi-goal">${goal.map((g) => RUNES[g]).join(' ')}</b>. Rápido suma más.`);
    c.play.innerHTML = `<div class="pi-row">${cur.map((v, i) => `<button type="button" class="pi-d" data-i="${i}">${RUNES[v]}</button>`).join('')}</div><div class="pi-time"><span></span></div>`;
    const els = [...c.play.querySelectorAll('.pi-d')];
    const bar = c.play.querySelector('.pi-time span');
    const T = 7000; const t0 = Date.now();
    const paint = () => els.forEach((b, i) => { b.textContent = RUNES[cur[i]]; b.classList.toggle('is-ok', cur[i] === goal[i]); });
    const turn = (i) => {
      cur[i] = (cur[i] + 1) % 5; paint(); snd('tick');
      if (cur.every((v, k) => v === goal[k])) {
        const s = (Date.now() - t0) / 1000;
        c.end(s <= 3.5 ? 4 : s <= 5.5 ? 3 : 2, `Resuelto en ${s.toFixed(1)} s`);
      }
    };
    paint();
    els.forEach((b) => b.addEventListener('click', () => turn(Number(b.dataset.i))));
    c.onKey((e) => { const k = ['1', '2', '3'].indexOf(e.key); if (k < 0) return false; turn(k); });
    c.raf(() => {
      const left = Math.max(0, 1 - (Date.now() - t0) / T);
      bar.style.width = `${(left * 100).toFixed(1)}%`;
      if (left <= 0) { const ok = cur.filter((v, k) => v === goal[k]).length; c.end(ok >= 2 ? 1 : 0, `${ok} de 3 discos`); }
    });
  }

  // ---------- Puntería: blanco que se mueve ----------
  function punteria(c) {
    c.help('Hacé clic en el blanco que se mueve. Tenés <b>3 tiros</b>: el centro vale más.');
    c.play.innerHTML = `<div class="pp-field"><span class="pp-target"><i></i></span></div><div class="pp-shots"></div>`;
    const field = c.play.querySelector('.pp-field');
    const tg = c.play.querySelector('.pp-target');
    const shotsEl = c.play.querySelector('.pp-shots');
    let shots = 0; let pts = 0;
    const t0 = performance.now();
    const ph = Math.random() * 6.28;
    c.raf((ts) => {
      const t = (ts - t0) / 1000;
      const w = field.clientWidth - 56; const h = field.clientHeight - 56;
      const x = (Math.sin(t * 1.9 + ph) * 0.5 + 0.5) * w;
      const y = (Math.sin(t * 2.7 + ph * 2) * 0.5 + 0.5) * h;
      tg.style.transform = `translate(${x}px, ${y}px)`;
    });
    field.addEventListener('pointerdown', (e) => {
      if (shots >= 3) return;
      shots += 1;
      const r = tg.getBoundingClientRect();
      const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      const got = d <= 9 ? 2 : d <= 28 ? 1 : 0;
      pts += got;
      const mark = document.createElement('span');
      mark.className = `pp-hole is-${got}`;
      const fr = field.getBoundingClientRect();
      mark.style.left = `${e.clientX - fr.left}px`; mark.style.top = `${e.clientY - fr.top}px`;
      field.appendChild(mark);
      shotsEl.innerHTML += `<span class="pp-s is-${got}">${got === 2 ? '¡Centro!' : got ? 'Bien' : 'Afuera'}</span>`;
      snd(got ? 'tick' : 'bad');
      if (shots >= 3) c.later(() => c.end(pts >= 5 ? 4 : pts >= 3 ? 2 : pts >= 1 ? 1 : 0, `${pts} puntos`), 250);
    });
    c.later(() => c.end(pts >= 5 ? 4 : pts >= 3 ? 2 : pts >= 1 ? 1 : 0, shots < 3 ? 'Se acabó el tiempo' : `${pts} puntos`), 8000);
  }

  // ---------- Suerte: tres vasos ----------
  function suerte(c) {
    c.help('Debajo de un vaso está el trébol. Elegí uno (clic o <b>1</b> <b>2</b> <b>3</b>).');
    const win = Math.floor(Math.random() * 3);
    c.play.innerHTML = `<div class="ps-row">${[0, 1, 2].map((i) => `<button type="button" class="ps-cup" data-i="${i}"><span class="ps-in">${i === win ? (A.UI ? A.UI.icon('clover', 34) : '🍀') : ''}</span></button>`).join('')}</div>`;
    const cups = [...c.play.querySelectorAll('.ps-cup')];
    let picked = false;
    const pick = (i) => {
      if (picked) return; picked = true;
      cups.forEach((b, k) => { b.classList.add('is-up'); if (k === i) b.classList.add('is-mine'); });
      c.later(() => c.end(i === win ? 3 : 0, i === win ? '¡Ahí estaba el trébol!' : 'Estaba en otro'), 650);
    };
    cups.forEach((b) => b.addEventListener('click', () => pick(Number(b.dataset.i))));
    c.onKey((e) => { const k = ['1', '2', '3'].indexOf(e.key); if (k < 0) return false; pick(k); });
    c.later(() => pick(Math.floor(Math.random() * 3)), 8000);
  }

  // ---------- Velocidad (huir): apretá rápido ----------
  function carrera(c) {
    c.help('¡Corré! Apretá <b>Espacio</b> (o el botón) lo más rápido que puedas durante 3 segundos.');
    c.play.innerHTML = `<div class="pc-wrap"><div class="pc-track"><span class="pc-run"></span></div><button type="button" class="pf-btn">¡Correr!</button><div class="pc-n">0</div></div>`;
    const run = c.play.querySelector('.pc-run'); const nEl = c.play.querySelector('.pc-n');
    let n = 0; let t0 = 0;
    const tap = () => {
      if (!t0) { t0 = Date.now(); c.later(() => c.end(n >= 22 ? 4 : n >= 16 ? 2 : n >= 10 ? 1 : 0, `${n} pasos`), 3000); }
      n += 1; nEl.textContent = n; run.style.width = `${Math.min(100, n / 24 * 100)}%`;
    };
    c.onKey((e) => { if (e.code !== 'Space' && e.key !== 'Enter') return false; if (!e.repeat) tap(); });
    c.play.querySelector('.pf-btn').addEventListener('pointerdown', (e) => { e.preventDefault(); tap(); });
    c.later(() => { if (!t0) c.end(0, 'No corriste'); }, 6000);
  }

  A.Pruebas = { enabled, setEnabled, wants, run, NAMES };
})(window.Aventurs);
