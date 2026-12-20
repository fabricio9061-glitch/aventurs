/* ============================================================
   Aventurs — Dados 3D (v3.280.0 el D20 al explorar; v3.282.0 todos)

   Anibal: "que esté en la parte de abajo y se tire con el click".
   Dados de verdad dibujados en un <canvas> con luz y sombra, sin
   librerías: de 4, 6, 8, 10, 12 y 20 caras (las caras opuestas suman
   lo mismo, como los de mesa). Giran en el aire, rebotan y caen con la
   cara de lo que salió mirando de frente.

   Un dado suelto:
     const d = A.Dado3D.make(canvas, { sides: 20, size: 64 })
     d.idle()            -> gira despacio (esperando que lo agarres)
     d.shake()           -> tiembla en la mano
     d.air()             -> vuela girando rápido (todavía no se sabe qué salió)
     d.land(n, { tone }) -> cae en n ('crit' dorado, 'fumble' rojo, 'dim' apagado)
     d.show(n)           -> quieto en n, sin animar

   El dado de las escenas (explorar):
     A.Dado3D.html(n, { size, tone, wait })   A.Dado3D.play(root, key)   A.Dado3D.roll(el)
   ============================================================ */

(function (A) {
  'use strict';

  // ---------- Cuentas ----------
  const PHI = (1 + Math.sqrt(5)) / 2;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const mulS = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = (a) => Math.hypot(a[0], a[1], a[2]);
  const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const mul = (a, b) => a.map((r) => [0, 1, 2].map((j) => r[0] * b[0][j] + r[1] * b[1][j] + r[2] * b[2][j]));
  const ap = (m, v) => [dot(m[0], v), dot(m[1], v), dot(m[2], v)];
  const transpose = (m) => [0, 1, 2].map((i) => [m[0][i], m[1][i], m[2][i]]);
  const rx = (t) => { const c = Math.cos(t), s = Math.sin(t); return [[1, 0, 0], [0, c, -s], [0, s, c]]; };
  const ry = (t) => { const c = Math.cos(t), s = Math.sin(t); return [[c, 0, s], [0, 1, 0], [-s, 0, c]]; };
  const rz = (t) => { const c = Math.cos(t), s = Math.sin(t); return [[c, -s, 0], [s, c, 0], [0, 0, 1]]; };
  const spin = (a, b, c) => mul(mul(rx(a), ry(b)), rz(c));
  /** Giro de ángulo t alrededor del eje u (unitario). */
  const rotAxis = (u, t) => {
    const c = Math.cos(t), s = Math.sin(t), C = 1 - c, [x, y, z] = u;
    return [[c + x * x * C, x * y * C - z * s, x * z * C + y * s], [y * x * C + z * s, c + y * y * C, y * z * C - x * s], [z * x * C - y * s, z * y * C + x * s, c + z * z * C]];
  };
  /** Eje y ángulo de una rotación. */
  const axisAngle = (m) => {
    const tr = m[0][0] + m[1][1] + m[2][2];
    const th = Math.acos(Math.max(-1, Math.min(1, (tr - 1) / 2)));
    if (th < 1e-4) return { u: [0, 0, 1], th: 0 };
    if (Math.PI - th < 1e-3) {
      const d = [Math.sqrt(Math.max(0, (m[0][0] + 1) / 2)), Math.sqrt(Math.max(0, (m[1][1] + 1) / 2)), Math.sqrt(Math.max(0, (m[2][2] + 1) / 2))];
      if (m[0][1] < 0) d[1] = -d[1];
      if (m[0][2] < 0) d[2] = -d[2];
      return { u: norm(d), th };
    }
    return { u: norm([m[2][1] - m[1][2], m[0][2] - m[2][0], m[1][0] - m[0][1]]), th };
  };
  // Un poco inclinado, para que se vean las caras de alrededor y se note que es 3D
  const TILT = mul(rx(-0.32), ry(0.22));

  // ---------- Las formas ----------
  /** Arma las caras: ordena los puntos de cada una alrededor de su centro y calcula hacia dónde mira.
   *  El primer punto de cada lista es hacia donde queda "arriba" el número. */
  function solid(V, faceLists, opts = {}) {
    const R = Math.max(...V.map(len));
    const P = V.map((v) => mulS(v, 1 / R));
    const faces = faceLists.map((list) => {
      let c = [0, 0, 0];
      list.forEach((i) => { c = add(c, P[i]); });
      c = mulS(c, 1 / list.length);
      const out = norm(c);
      const e1 = norm(sub(P[list[0]], c));
      const e2 = cross(out, e1);
      const ang = (i) => { const a = sub(P[i], c); return Math.atan2(dot(a, e2), dot(a, e1)); };
      const ord = list.slice().sort((i, j) => ang(i) - ang(j));
      // normal de verdad (Newell), hacia afuera
      let n = [0, 0, 0];
      for (let k = 0; k < ord.length; k++) {
        const p = P[ord[k]], q = P[ord[(k + 1) % ord.length]];
        n = add(n, [(p[1] - q[1]) * (p[2] + q[2]), (p[2] - q[2]) * (p[0] + q[0]), (p[0] - q[0]) * (p[1] + q[1])]);
      }
      n = norm(n);
      if (dot(n, c) < 0) n = mulS(n, -1);
      // "arriba": hacia el primer punto, o hacia el medio de un borde (el cubo, así el número queda derecho)
      const k0 = ord.indexOf(list[0]);
      const toward = opts.upEdge ? mulS(add(P[ord[k0]], P[ord[(k0 + 1) % ord.length]]), 0.5) : P[list[0]];
      let up = sub(toward, c);
      up = norm(sub(up, mulS(n, dot(up, n))));
      const right = cross(up, n);
      // lo que entra el número: la distancia del centro al borde más cercano
      let inr = Infinity;
      for (let k = 0; k < ord.length; k++) {
        const p = P[ord[k]], q = P[ord[(k + 1) % ord.length]];
        inr = Math.min(inr, len(cross(sub(q, p), sub(c, p))) / len(sub(q, p)));
      }
      return { v: ord, c, n, up, right, inr, num: 0 };
    });
    // números: cada cara y la de enfrente suman lo mismo, como los dados de mesa
    const N = faces.length;
    let next = 1;
    for (const f of faces) {
      if (f.num) continue;
      const op = faces.find((g) => !g.num && g !== f && dot(g.n, f.n) < -0.98);
      f.num = next;
      if (op) op.num = N + 1 - next;
      next += 1;
    }
    // el D4 no tiene cara de enfrente: van en orden
    if (new Set(faces.map((f) => f.num)).size !== N || faces.some((f) => f.num < 1 || f.num > N)) faces.forEach((f, i) => { f.num = i + 1; });
    return { P, faces, scale: opts.scale || 1, font: opts.font || 1, tilt: opts.tilt || TILT };
  }

  const ICO = [[0, 1, PHI], [0, -1, PHI], [0, 1, -PHI], [0, -1, -PHI], [1, PHI, 0], [-1, PHI, 0], [1, -PHI, 0], [-1, -PHI, 0], [PHI, 0, 1], [-PHI, 0, 1], [PHI, 0, -1], [-PHI, 0, -1]];
  const SHAPES = {};
  // D4: tetraedro
  SHAPES[4] = solid([[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], [[0, 1, 2], [3, 0, 1], [2, 0, 3], [1, 2, 3]], { scale: 1.1, font: 0.85, tilt: mul(rx(0.62), ry(0.45)) });
  // D6: cubo
  (function () {
    const V = [];
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) V.push([x, y, z]);
    const F = [];
    for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) F.push(V.map((v, i) => [v, i]).filter(([v]) => v[ax] === s).map(([, i]) => i));
    SHAPES[6] = solid(V, F, { scale: 0.95, font: 0.8, upEdge: true, tilt: mul(rx(0.5), ry(-0.5)) });
  })();
  // D8: octaedro
  (function () {
    const V = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    const F = [];
    for (const x of [0, 1]) for (const y of [2, 3]) for (const z of [4, 5]) F.push([y, x, z]);
    SHAPES[8] = solid(V, F, { scale: 0.98, font: 0.95 });
  })();
  // D10: trapezoedro de 10 cometas. Para que cada cara sea plana: alto = z·(1+cos36)/(1−cos36)
  (function () {
    const c36 = Math.cos(Math.PI / 5);
    const h = 1, z = h * (1 - c36) / (1 + c36);
    const V = [[0, h, 0], [0, -h, 0]];
    for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; V.push([Math.cos(a), k % 2 ? -z : z, Math.sin(a)]); }
    const r = (k) => 2 + (((k % 10) + 10) % 10);
    const F = [];
    for (let i = 0; i < 5; i++) F.push([0, r(2 * i), r(2 * i + 1), r(2 * i + 2)]);
    for (let i = 0; i < 5; i++) F.push([1, r(2 * i + 1), r(2 * i + 2), r(2 * i + 3)]);
    SHAPES[10] = solid(V, F, { scale: 1.02, font: 0.8 });
  })();
  // D12: dodecaedro (cada cara mira hacia una punta del icosaedro)
  (function () {
    const ip = 1 / PHI;
    const V = [];
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) V.push([x, y, z]);
    for (const a of [-1, 1]) for (const b of [-1, 1]) { V.push([0, a * ip, b * PHI]); V.push([a * ip, b * PHI, 0]); V.push([a * PHI, 0, b * ip]); }
    // las caras miran hacia las puntas de un icosaedro girado (0, ±φ, ±1) y sus vueltas
    const D = [];
    for (const a of [-1, 1]) for (const b of [-1, 1]) { D.push([0, a * PHI, b]); D.push([a * PHI, b, 0]); D.push([a, 0, b * PHI]); }
    const F = D.map((d) => V.map((v, i) => [dot(v, d), i]).sort((a, b) => b[0] - a[0]).slice(0, 5).map(([, i]) => i));
    SHAPES[12] = solid(V, F, { scale: 0.98, font: 0.9 });
  })();
  // D20: icosaedro (caras: tres puntas a distancia 2 entre sí)
  (function () {
    const F = [];
    const e = (a, b) => Math.abs(len(sub(ICO[a], ICO[b])) - 2) < 1e-6;
    for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) if (e(i, j) && e(j, k) && e(i, k)) F.push([i, j, k]);
    SHAPES[20] = solid(ICO, F, { scale: 1, font: 1 });
  })();

  /** La forma para un dado de n caras (un d3 usa el cubo, con 1-2-3 dos veces; un d2, el cubo con 1-2). */
  function shapeFor(sides) {
    if (SHAPES[sides]) return sides;
    if (sides <= 3) return 6;
    if (sides <= 6) return 6;
    if (sides <= 8) return 8;
    if (sides <= 10) return 10;
    if (sides <= 12) return 12;
    return 20;
  }

  // ---------- Colores ----------
  // v3.286.0: el tuyo es azul oscuro con números blancos y brillo, como el del video de Anibal
  const TONES = {
    base: { hi: [104, 122, 214], lo: [10, 14, 44], edge: '#05071a', num: '#f6f7ff', spec: 1 },
    bone: { hi: [255, 246, 222], lo: [176, 136, 76], edge: '#5a3c18', num: '#2b170b' },
    crit: { hi: [255, 244, 186], lo: [206, 146, 24], edge: '#6e4a06', num: '#3a2200' },
    fumble: { hi: [226, 150, 130], lo: [96, 28, 18], edge: '#2a0a05', num: '#fff2e6' },
    dim: { hi: [150, 140, 126], lo: [70, 62, 54], edge: '#24201a', num: '#2e2a24' },
    // el de las criaturas: rojo oscuro con números claros
    enemy: { hi: [214, 104, 84], lo: [92, 22, 12], edge: '#2a0604', num: '#ffeede' },
    // los de daño: rojizos, para que se distingan del de 20
    dmg: { hi: [150, 112, 214], lo: [26, 10, 52], edge: '#0b0418', num: '#fbf6ff', spec: 1 },
  };
  for (const k of ['crit', 'fumble', 'enemy']) TONES[k].spec = 0.8;
  const LIGHT = norm([-0.45, 0.6, 0.85]);
  const HALF = norm(add(LIGHT, [0, 0, 1]));
  const mix = (a, b, k) => `rgb(${a.map((x, i) => Math.round(b[i] + (x - b[i]) * k)).join(',')})`;

  function draw(ctx, S, dpr, shape, labels, R, toneName, yOff, numAlpha) {
    const T = TONES[toneName] || TONES.base;
    const s = S * 0.4 * shape.scale;
    const cx = S / 2, cy = S / 2 + yOff;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, S, S);
    // sombra en el piso
    const lift = Math.max(0, -yOff) / S;
    ctx.fillStyle = `rgba(10,5,2,${Math.max(0.08, 0.42 - lift * 0.5)})`;
    ctx.beginPath(); ctx.ellipse(S / 2, S * 0.9, S * 0.3 * Math.max(0.3, 1 - lift * 0.6), S * 0.06 * Math.max(0.3, 1 - lift * 0.5), 0, 0, Math.PI * 2); ctx.fill();

    const P = shape.P.map((v) => ap(R, v));
    const scr = (p) => [cx + p[0] * s, cy - p[1] * s];
    const vis = [];
    shape.faces.forEach((f, i) => {
      const n = ap(R, f.n);
      if (n[2] > 0.001) vis.push({ f, i, n, z: ap(R, f.c)[2] });
    });
    vis.sort((a, b) => a.z - b.z);
    ctx.lineJoin = 'round';
    for (const { f, n } of vis) {
      const pts = f.v.map((i) => scr(P[i]));
      const k = 0.22 + 0.78 * Math.max(0, dot(n, LIGHT));
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let j = 1; j < pts.length; j++) ctx.lineTo(pts[j][0], pts[j][1]);
      ctx.closePath();
      // v3.286.0: cada cara con un degradé (más clara del lado de la luz) y un brillo
      const C2 = scr(ap(R, f.c));
      const L2 = [LIGHT[0] * s * f.inr, -LIGHT[1] * s * f.inr];
      const g = ctx.createLinearGradient(C2[0] + L2[0], C2[1] + L2[1], C2[0] - L2[0], C2[1] - L2[1]);
      g.addColorStop(0, mix(T.hi, T.lo, Math.min(1, k + 0.12)));
      g.addColorStop(1, mix(T.hi, T.lo, Math.max(0, k - 0.12)));
      ctx.fillStyle = g; ctx.fill();
      if (T.spec) {
        const sp = Math.pow(Math.max(0, dot(n, HALF)), 18) * 0.55 * T.spec;
        if (sp > 0.02) { ctx.fillStyle = `rgba(255,255,255,${sp.toFixed(3)})`; ctx.fill(); }
      }
      ctx.strokeStyle = T.edge; ctx.lineWidth = Math.max(1, S / 90); ctx.stroke();
      if (T.spec) { ctx.strokeStyle = `rgba(190,205,255,${(0.08 + 0.18 * k).toFixed(3)})`; ctx.lineWidth = Math.max(0.6, S / 200); ctx.stroke(); }
    }
    // los números, pegados a cada cara
    const K = 100;
    for (const { f, i, n } of vis) {
      if (n[2] < 0.3) continue;
      const c3 = ap(R, f.c), r3 = ap(R, f.right), u3 = ap(R, f.up);
      const C = scr(c3);
      const X = [r3[0] * s / K, -r3[1] * s / K];
      const Y = [-u3[0] * s / K, u3[1] * s / K];
      ctx.setTransform(dpr * X[0], dpr * X[1], dpr * Y[0], dpr * Y[1], dpr * C[0], dpr * C[1]);
      ctx.globalAlpha = Math.min(1, (n[2] - 0.3) / 0.35) * numAlpha;
      const txt = String(labels[i]);
      const big = Math.min(f.inr * 1.9, 0.62) * K * shape.font;
      ctx.font = `700 ${Math.round(txt.length > 1 ? big * 0.8 : big)}px Georgia, 'Times New Roman', serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = T.num;
      ctx.fillText(txt, 0, big * 0.08);
      if ((txt === '6' || txt === '9') && shape.faces.length > 6) ctx.fillRect(-big * 0.22, big * 0.48, big * 0.44, big * 0.08); // la rayita del 6 y el 9
      ctx.globalAlpha = 1;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // ---------- Un dado ----------
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  /** Cae desde arriba y rebota dos veces. */
  function bounce(t) {
    if (t < 0.42) { const k = t / 0.42; return -1 + k * k; }
    if (t < 0.7) { const k = (t - 0.56) / 0.14; return -0.22 * (1 - k * k); }
    if (t < 0.86) { const k = (t - 0.78) / 0.08; return -0.06 * (1 - k * k); }
    return 0;
  }
  const reduce = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LAND_MS = 1150;

  function make(cv, opts = {}) {
    const sides = Math.max(2, (opts.sides | 0) || 20);
    const shape = SHAPES[shapeFor(sides)];
    const S = opts.size || 64;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(S * dpr); cv.height = Math.round(S * dpr);
    cv.style.width = `${S}px`; cv.style.height = `${S}px`;
    const ctx = cv.getContext('2d');
    // un d3 sobre el cubo: 1,2,3,1,2,3 (en orden de cara)
    let labels = shape.faces.map((f) => (sides < shape.faces.length ? ((f.num - 1) % sides) + 1 : f.num));
    const restTone = opts.restTone || (sides === 20 ? 'base' : 'dmg');
    const st = {
      mode: 'idle', a: Math.random() * 6, b: Math.random() * 6, c: Math.random() * 6,
      base: spin(0.5, 0.3, 0), t0: performance.now(), last: performance.now(), raf: 0,
      target: null, tone: restTone, seed: Math.random() * 6, started: false,
    };
    const curR = () => mul(spin(st.a, st.b, st.c), st.base);
    function faceIndexFor(n) {
      const all = labels.map((x, i) => (x === n ? i : -1)).filter((i) => i >= 0);
      if (all.length) return all[Math.floor(Math.random() * all.length)];
      labels = labels.slice(); labels[0] = n; // un número que el dado no tiene (no debería pasar)
      return 0;
    }
    const TL = shape.tilt;
    const faceTo = (i, flat) => { const f = shape.faces[i]; return flat ? [f.right, f.up, f.n] : mul(TL, [f.right, f.up, f.n]); };

    function frame(now) {
      st.raf = 0;
      if (st.started && !cv.isConnected) return;
      st.started = true;
      const dt = Math.min(50, now - st.last); st.last = now;
      const T = now - st.t0;
      if (st.mode === 'idle') {
        st.a += dt * 0.0006; st.b += dt * 0.0009; st.c += dt * 0.0003;
        draw(ctx, S, dpr, shape, labels, curR(), st.tone, Math.sin(T / 420 + st.seed) * S * 0.03 - S * 0.03, 1);
      } else if (st.mode === 'shake') {
        st.a += dt * 0.004; st.b += dt * 0.006; st.c += dt * 0.003;
        const j = S * 0.07;
        cv.style.transform = `translate(${((Math.random() - 0.5) * j).toFixed(1)}px, ${((Math.random() - 0.5) * j).toFixed(1)}px)`;
        draw(ctx, S, dpr, shape, labels, curR(), st.tone, -S * 0.05, 0.7);
      } else if (st.mode === 'air') {
        st.a += dt * 0.011; st.b += dt * 0.014; st.c += dt * 0.006;
        const hop = Math.abs(Math.sin(T / 190 + st.seed)) * S * 0.22;
        draw(ctx, S, dpr, shape, labels, curR(), restTone, -hop, 0.45);
      } else if (st.mode === 'free') {
        // v3.286.0: rueda por la mesa (quien lo tira le pone la velocidad con spinRate)
        st.a += dt * st.wa; st.b += dt * st.wb; st.c += dt * st.wc;
        draw(ctx, S, dpr, shape, labels, curR(), restTone, 0, 1);
      } else if (st.mode === 'land') {
        const t = Math.min(1, T / st.ms);
        const k = 1 - ease(t);
        const rot = mul(mul(mul(st.from || TL, rx(st.sx * k)), ry(st.sy * k)), rz(st.sz * k));
        const R = st.qa ? mul(rotAxis(st.qa.u, st.qa.th * k), st.target) : mul(mul(rot, transpose(TL)), st.target);
        draw(ctx, S, dpr, shape, labels, R, t > 0.6 ? st.tone : restTone, bounce(t) * S * st.drop, t > 0.55 ? 1 : 0.55);
        if (t > 0.6 && !st.landed) { st.landed = true; if (st.onLand) st.onLand(); }
        if (t >= 1) { st.mode = 'still'; return; }
      } else {
        draw(ctx, S, dpr, shape, labels, st.target || mul(TL, st.base), st.tone, 0, 1);
        return;
      }
      st.raf = requestAnimationFrame(frame);
    }
    function go(mode) {
      cv.style.transform = '';
      st.mode = reduce() && mode !== 'land' ? 'still' : mode;
      st.t0 = performance.now(); st.last = st.t0;
      if (!st.raf) st.raf = requestAnimationFrame(frame);
    }

    const api = {
      sides,
      el: cv,
      idle() { go('idle'); return api; },
      shake() { go('shake'); return api; },
      air() { go('air'); return api; },
      /** Cae en n. o: tone ('crit'|'fumble'|'dim'), ms, drop (qué tan alto cae), onLand */
      land(n, o = {}) {
        cv.style.transform = '';
        st.target = faceTo(faceIndexFor(n), o.flat); // v3.286.0: flat = la cara de frente y derecha (como el video de Anibal)
        st.tone = o.tone || restTone;
        st.ms = o.ms || LAND_MS;
        st.drop = o.drop != null ? o.drop : 0.55;
        st.onLand = o.onLand || null;
        st.landed = false;
        const sp = o.spins != null ? o.spins : 1;
        st.from = null;
        // v3.286.0: si venía rodando por la mesa, sigue desde donde estaba (sin saltos) y da unas vueltas más
        st.qa = null;
        if (st.mode === 'free' || o.fromHere) {
          const q = axisAngle(mul(curR(), transpose(st.target)));
          q.th += 2 * Math.PI * (o.turns != null ? o.turns : 1);
          st.qa = q;
        }
        st.sx = (Math.random() < 0.5 ? -1 : 1) * (4 + Math.random() * 2) * Math.PI * sp;
        st.sy = (Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 2) * Math.PI * sp;
        st.sz = (Math.random() - 0.5) * 2 * Math.PI * sp;
        if (reduce()) { st.mode = 'still'; if (st.onLand) st.onLand(); } else { st.mode = 'land'; st.t0 = performance.now(); st.last = st.t0; }
        if (!st.raf) st.raf = requestAnimationFrame(frame);
        return api;
      },
      show(n, o = {}) {
        cv.style.transform = '';
        st.target = faceTo(faceIndexFor(n));
        st.tone = o.tone || restTone;
        st.mode = 'still';
        if (!st.raf) st.raf = requestAnimationFrame(frame);
        return api;
      },
      /** v3.286.0: rueda libre (rad/ms en cada eje); llamalo de nuevo para frenarlo de a poco. */
      tumble(wa, wb, wc) {
        cv.style.transform = '';
        st.wa = wa || 0; st.wb = wb || 0; st.wc = wc || 0;
        if (st.mode !== 'free') { st.mode = 'free'; st.last = performance.now(); }
        if (!st.raf) st.raf = requestAnimationFrame(frame);
        return api;
      },
      stop() { if (st.raf) cancelAnimationFrame(st.raf); st.raf = 0; },
    };
    return api;
  }

  // ---------- El dado de las escenas (explorar) ----------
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
    root.querySelectorAll('[data-dado3d-wait]').forEach((el) => {
      const cv = el.querySelector('canvas');
      if (el.__dado3d || !cv) return;
      el.__dado3d = make(cv, { sides: 20, size: Number(el.dataset.size) || 110 }).idle();
    });
    const dice = root.querySelectorAll('[data-dado3d]');
    if (!dice.length) return;
    // v3.286.0: si lo acabás de tirar arrastrando, el de la escena ya aparece caído
    const already = (key && rolled.has(key)) || document.body.classList.contains('dt-hold');
    if (key) { rolled.add(key); if (rolled.size > 40) rolled.delete(rolled.values().next().value); }
    dice.forEach((el) => {
      const cv = el.querySelector('canvas');
      if (el.__dado3d || !cv) return;
      const n = Number(el.dataset.dado3d) || 1;
      const tone = n === 20 ? 'crit' : n === 1 ? 'fumble' : 'base';
      const d = make(cv, { sides: 20, size: Number(el.dataset.size) || 110 });
      el.__dado3d = d;
      const done = () => { el.classList.remove('is-rolling'); el.classList.add('is-landed'); };
      if (already) { d.show(n, { tone }); done(); return; }
      el.classList.add('is-rolling');
      if (A.Sound && A.Sound.scene) A.Sound.scene('dice');
      d.land(n, { tone, onLand: done });
    });
  }

  /** El dado que espera empieza a girar rápido (justo al tocarlo). */
  function roll(el) {
    if (!el) return;
    el.classList.add('is-thrown');
    if (el.__dado3d) el.__dado3d.air();
  }

  A.Dado3D = { make, html, play, roll, toneOf, SHAPES, shapeFor };
})(window.Aventurs);
