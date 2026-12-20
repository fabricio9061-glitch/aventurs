/* ============================================================
   Aventurs — El dado 3D de las escenas (v3.280.0)

   Anibal: "que esté en la parte de abajo y se tire con el click".
   Un D20 de verdad (icosaedro de 20 caras, con el 1 al 20 y las caras
   opuestas sumando 21), dibujado en un <canvas> con luz y sombra.
   Espera abajo de la escena girando despacio; al tocarlo rueda en 3D,
   rebota y cae con la cara de lo que salió mirando de frente.

     A.Dado3D.html(n, { size, tone, wait })
        wait: true  -> el dado que espera el click (sin número fijo)
     A.Dado3D.play(root, key)  -> anima los .dado3d que haya en root
        (key: lo que ya rodó no vuelve a rodar cuando se redibuja la pantalla)
     A.Dado3D.roll(el)         -> el dado que espera empieza a girar rápido
   ============================================================ */

(function (A) {
  'use strict';

  // ---------- El icosaedro ----------
  const PHI = (1 + Math.sqrt(5)) / 2;
  const V = [
    [0, 1, PHI], [0, -1, PHI], [0, 1, -PHI], [0, -1, -PHI],
    [1, PHI, 0], [-1, PHI, 0], [1, -PHI, 0], [-1, -PHI, 0],
    [PHI, 0, 1], [-PHI, 0, 1], [PHI, 0, -1], [-PHI, 0, -1],
  ];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const near = (a, b) => Math.abs(Math.hypot(...sub(a, b)) - 2) < 1e-6;

  // Las 20 caras: tres puntos a distancia 2 entre sí, en sentido antihorario visto de afuera
  const FACES = [];
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) {
    if (!near(V[i], V[j]) || !near(V[j], V[k]) || !near(V[i], V[k])) continue;
    let f = [i, j, k];
    const c = [(V[i][0] + V[j][0] + V[k][0]) / 3, (V[i][1] + V[j][1] + V[k][1]) / 3, (V[i][2] + V[j][2] + V[k][2]) / 3];
    if (dot(cross(sub(V[j], V[i]), sub(V[k], V[i])), c) < 0) f = [i, k, j];
    FACES.push({ v: f, c, n: norm(c), num: 0 });
  }
  // Números: cada cara y su opuesta suman 21, como un D20 de mesa
  (function numerar() {
    let next = 1;
    for (const f of FACES) {
      if (f.num) continue;
      const op = FACES.find((g) => !g.num && g !== f && dot(g.n, f.n) < -0.999);
      f.num = next; if (op) op.num = 21 - next;
      next += 1;
    }
  })();
  // Para cada cara: hacia dónde es "arriba" del número (hacia su primer punto)
  FACES.forEach((f) => { f.up = norm(sub(V[f.v[0]], f.c)); f.right = cross(f.up, f.n); });

  // ---------- Rotaciones (matrices 3x3 por filas) ----------
  const mul = (a, b) => a.map((r) => [0, 1, 2].map((j) => r[0] * b[0][j] + r[1] * b[1][j] + r[2] * b[2][j]));
  const ap = (m, v) => [dot(m[0], v), dot(m[1], v), dot(m[2], v)];
  const rx = (t) => { const c = Math.cos(t), s = Math.sin(t); return [[1, 0, 0], [0, c, -s], [0, s, c]]; };
  const ry = (t) => { const c = Math.cos(t), s = Math.sin(t); return [[c, 0, s], [0, 1, 0], [-s, 0, c]]; };
  const transpose = (m) => [0, 1, 2].map((i) => [m[0][i], m[1][i], m[2][i]]);
  const rz = (t) => { const c = Math.cos(t), s = Math.sin(t); return [[c, -s, 0], [s, c, 0], [0, 0, 1]]; };
  // Un poco inclinado, para que se vean las caras de alrededor y se note que es 3D
  const TILT = mul(rx(-0.32), ry(0.22));

  /** La rotación que deja la cara de ese número mirando de frente, derecha. */
  function faceTo(n) {
    const f = FACES.find((x) => x.num === n) || FACES[0];
    return mul(TILT, [f.right, f.up, f.n]);
  }

  // ---------- Colores ----------
  const TONES = {
    base: { hi: [255, 246, 222], lo: [176, 136, 76], edge: '#5a3c18', num: '#2b170b', rim: '#2b170b' },
    crit: { hi: [255, 244, 186], lo: [206, 146, 24], edge: '#6e4a06', num: '#3a2200', rim: '#4a2e00' },
    fumble: { hi: [226, 150, 130], lo: [96, 28, 18], edge: '#2a0a05', num: '#fff2e6', rim: '#1e0603' },
  };
  const LIGHT = norm([-0.45, 0.6, 0.85]);
  const mix = (a, b, k) => `rgb(${a.map((x, i) => Math.round(b[i] + (x - b[i]) * k)).join(',')})`;

  function draw(ctx, S, dpr, R, toneName, yOff, scale, numAlpha) {
    const T = TONES[toneName] || TONES.base;
    const s = (S * 0.4 / 1.902) * scale;
    const cx = S / 2, cy = S / 2 + yOff;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, S, S);
    // sombra en el piso
    const shY = S * 0.9;
    const lift = Math.max(0, -yOff) / S;
    ctx.fillStyle = `rgba(10,5,2,${0.42 - lift * 0.5})`;
    ctx.beginPath(); ctx.ellipse(S / 2, shY, S * 0.3 * (1 - lift * 0.6), S * 0.06 * (1 - lift * 0.5), 0, 0, Math.PI * 2); ctx.fill();

    const P = V.map((v) => ap(R, v));
    const scr = (p) => [cx + p[0] * s, cy - p[1] * s];
    const vis = [];
    for (const f of FACES) {
      const n = ap(R, f.n);
      if (n[2] <= 0.001) continue;
      vis.push({ f, n, z: ap(R, f.c)[2] });
    }
    vis.sort((a, b) => a.z - b.z);
    ctx.lineJoin = 'round';
    for (const { f, n } of vis) {
      const pts = f.v.map((i) => scr(P[i]));
      const k = 0.28 + 0.72 * Math.max(0, dot(n, LIGHT));
      ctx.beginPath(); ctx.moveTo(...pts[0]); ctx.lineTo(...pts[1]); ctx.lineTo(...pts[2]); ctx.closePath();
      ctx.fillStyle = mix(T.hi, T.lo, k); ctx.fill();
      ctx.strokeStyle = T.edge; ctx.lineWidth = Math.max(1, S / 90); ctx.stroke();
    }
    // los números, pegados a cada cara
    const K = 100;
    for (const { f, n } of vis) {
      if (n[2] < 0.3) continue;
      const c3 = ap(R, f.c), r3 = ap(R, f.right), u3 = ap(R, f.up);
      const C = scr(c3);
      const X = [r3[0] * s / K, -r3[1] * s / K];
      const Y = [-u3[0] * s / K, u3[1] * s / K]; // "abajo" del número
      ctx.setTransform(dpr * X[0], dpr * X[1], dpr * Y[0], dpr * Y[1], dpr * C[0], dpr * C[1]);
      ctx.globalAlpha = Math.min(1, (n[2] - 0.3) / 0.35) * numAlpha;
      const txt = String(f.num);
      ctx.font = `700 ${txt.length > 1 ? 50 : 58}px Georgia, 'Times New Roman', serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = T.num;
      ctx.fillText(txt, 0, 6);
      if (txt === '6' || txt === '9') ctx.fillRect(-14, 34, 28, 5); // la rayita del 6 y el 9
      ctx.globalAlpha = 1;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // ---------- Animaciones ----------
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  /** Cae desde arriba y rebota dos veces. */
  function bounce(t) {
    if (t < 0.42) { const k = t / 0.42; return -1 + k * k; }
    if (t < 0.7) { const k = (t - 0.56) / 0.14; return -0.22 * (1 - k * k); }
    if (t < 0.86) { const k = (t - 0.78) / 0.08; return -0.06 * (1 - k * k); }
    return 0;
  }

  const ROLL_MS = 1150;
  const reduce = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setup(el) {
    const cv = el.querySelector('canvas');
    if (!cv || !cv.getContext) return null;
    const S = Number(el.dataset.size) || 110;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(S * dpr); cv.height = Math.round(S * dpr);
    cv.style.width = `${S}px`; cv.style.height = `${S}px`;
    return { ctx: cv.getContext('2d'), S, dpr, cv };
  }

  /** El dado que espera: gira despacio y flota; tocándolo, gira rápido (roll). */
  function idle(el) {
    const g = setup(el);
    if (!g) return;
    const t0 = performance.now();
    let fast = 0; // 0 = despacio, después va subiendo cuando lo tocás
    el.__dado3dFast = () => { fast = performance.now(); };
    const base = mul(rx(0.5), ry(0.3));
    let a = 0, b = 0, c = 0, last = t0;
    const frame = (now) => {
      if (!g.cv.isConnected) return;
      const dt = Math.min(50, now - last); last = now;
      const sp = fast ? 9 : 1;
      a += dt * 0.0006 * sp; b += dt * 0.0009 * sp; c += dt * 0.0003 * sp;
      const bob = fast ? -g.S * 0.12 * Math.min(1, (now - fast) / 120) : Math.sin((now - t0) / 420) * g.S * 0.03 - g.S * 0.03;
      draw(g.ctx, g.S, g.dpr, mul(mul(mul(rx(a), ry(b)), rz(c)), base), 'base', bob, 1, fast ? 0.5 : 1);
      requestAnimationFrame(frame);
    };
    if (reduce()) { draw(g.ctx, g.S, g.dpr, mul(TILT, base), 'base', 0, 1, 1); return; }
    requestAnimationFrame(frame);
  }

  /** Rueda y cae en n. */
  function land(el, n, instant) {
    const g = setup(el);
    if (!g) return;
    const tone = n === 20 ? 'crit' : n === 1 ? 'fumble' : 'base';
    const R = faceTo(n);
    const done = () => { el.classList.remove('is-rolling'); el.classList.add('is-landed'); };
    if (instant || reduce()) { draw(g.ctx, g.S, g.dpr, R, tone, 0, 1, 1); done(); return; }
    el.classList.add('is-rolling');
    if (A.Sound && A.Sound.scene) A.Sound.scene('dice');
    // vueltas que se van frenando hasta quedar justo en la cara que salió
    const sx = (Math.random() < 0.5 ? -1 : 1) * (4 + Math.random() * 2) * Math.PI;
    const sy = (Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 2) * Math.PI;
    const sz = (Math.random() - 0.5) * 2 * Math.PI;
    const t0 = performance.now();
    let landedTone = false;
    const frame = (now) => {
      if (!g.cv.isConnected) return;
      const t = Math.min(1, (now - t0) / ROLL_MS);
      const k = 1 - ease(t);
      const rot = mul(mul(mul(TILT, rx(sx * k)), ry(sy * k)), rz(sz * k));
      // la rotación final es TILT·cara: acá es TILT·giro·cara, y el giro se frena hasta cero
      const Rnow = mul(mul(rot, transpose(TILT)), R);
      const y = bounce(t) * g.S * 0.55;
      const sc = t > 0.4 && t < 0.5 ? 1.06 : 1;
      draw(g.ctx, g.S, g.dpr, Rnow, t > 0.6 ? tone : 'base', y, sc, t > 0.55 ? 1 : 0.55);
      if (t > 0.6 && !landedTone) { landedTone = true; done(); }
      if (t < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  // ---------- HTML ----------
  function toneOf(n, ok) {
    if (n === 20) return 'crit';
    if (n === 1) return 'fumble';
    return ok == null ? '' : ok ? 'ok' : 'fail';
  }

  function html(n, opts = {}) {
    const size = opts.size || 110;
    const tone = opts.tone != null ? opts.tone : toneOf(n, opts.ok);
    if (opts.wait) {
      return `<span class="dado3d is-waiting" data-dado3d-wait data-size="${size}" role="button" tabindex="0" title="Tocá el dado para tirarlo">
        <canvas aria-hidden="true"></canvas><span class="d3-hint">Tocá el dado</span></span>`;
    }
    return `<span class="dado3d ${tone ? `is-${tone}` : ''}" data-dado3d="${n}" data-size="${size}" title="${opts.title || 'Lo que salió en el dado'}">
      <canvas aria-hidden="true"></canvas><span class="d3-num">${n}</span></span>`;
  }

  // Lo que ya rodó (para no volver a hacerlo cada vez que se redibuja la pantalla)
  const rolled = new Set();
  function play(root, key) {
    if (!root) return;
    root.querySelectorAll('[data-dado3d-wait]').forEach((el) => { if (!el.__dado3d) { el.__dado3d = true; idle(el); } });
    const dice = root.querySelectorAll('[data-dado3d]');
    if (!dice.length) return;
    const already = key && rolled.has(key);
    if (key) { rolled.add(key); if (rolled.size > 40) rolled.delete(rolled.values().next().value); }
    dice.forEach((el) => {
      if (el.__dado3d) return;
      el.__dado3d = true;
      land(el, Number(el.dataset.dado3d) || 1, already);
    });
  }

  /** El dado que espera empieza a girar rápido (justo al tocarlo). */
  function roll(el) {
    if (!el) return;
    el.classList.add('is-thrown');
    if (el.__dado3dFast) el.__dado3dFast();
  }

  A.Dado3D = { html, play, roll, toneOf, FACES };
})(window.Aventurs);
