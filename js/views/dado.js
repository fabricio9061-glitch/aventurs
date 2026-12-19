/* ============================================================
   Aventurs — El dado de las escenas (v3.244.0)

   Anibal: "el dado está feo". Un D20 limpio: una cara, un solo número
   grande, sin números chiquitos pintados debajo. Rueda, rebota y cae
   en lo que salió (verde si alcanzó, rojo si no, dorado el 20).

     A.Dado.html(n, { size, tone: 'ok'|'fail'|'crit'|'fumble'|'', roll: true })
     A.Dado.play(root)  -> hace rodar los .dado[data-dado-roll] que haya en root
   ============================================================ */

(function (A) {
  'use strict';

  // Un icosaedro visto de frente: hexágono, triángulo del medio y las caras de alrededor
  const HEX = '50,3 91,26.5 91,73.5 50,97 9,73.5 9,26.5';
  const TRI = '50,24 75.5,66 24.5,66';
  const LINES = [
    [50, 3, 50, 24], [91, 26.5, 75.5, 66], [9, 26.5, 24.5, 66],
    [91, 26.5, 50, 24], [9, 26.5, 50, 24], [91, 73.5, 75.5, 66], [9, 73.5, 24.5, 66],
    [50, 97, 75.5, 66], [50, 97, 24.5, 66],
  ];

  let seq = 0;
  function svg(n) {
    const id = `dd${++seq}`;
    const fs = n >= 10 ? 27 : 31;
    return `<svg viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--dado-hi)"/><stop offset="1" stop-color="var(--dado-lo)"/></linearGradient>
        <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--dado-face-hi)"/><stop offset="1" stop-color="var(--dado-face-lo)"/></linearGradient>
      </defs>
      <polygon points="${HEX}" fill="url(#${id}a)" stroke="var(--dado-ink)" stroke-width="4" stroke-linejoin="round"/>
      ${LINES.map(([a, b, c, d]) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="var(--dado-edge)" stroke-width="1.6"/>`).join('')}
      <polygon points="${TRI}" fill="url(#${id}b)" stroke="var(--dado-edge)" stroke-width="1.6" stroke-linejoin="round"/>
      <text class="dado-n" x="50" y="${fs > 28 ? 59 : 58}" text-anchor="middle" font-size="${fs}">${n}</text>
    </svg>`;
  }

  function toneOf(n, ok) {
    if (n === 20) return 'crit';
    if (n === 1) return 'fumble';
    return ok == null ? '' : ok ? 'ok' : 'fail';
  }

  function html(n, opts = {}) {
    const size = opts.size || 64;
    const tone = opts.tone != null ? opts.tone : toneOf(n, opts.ok);
    return `<span class="dado ${tone ? `is-${tone}` : ''} ${opts.cls || ''}" style="--dado-size:${size}px" ${opts.roll ? `data-dado-roll="${n}"` : ''} title="${opts.title || 'Lo que salió en el dado'}">${svg(opts.roll ? 1 + Math.floor(Math.random() * 20) : n)}</span>`;
  }

  // Lo que ya rodó (para no volver a hacerlo cada vez que se redibuja la pantalla)
  const done = new Set();
  function play(root, key) {
    if (!root) return;
    const dice = root.querySelectorAll('[data-dado-roll]');
    if (!dice.length) return;
    const already = key && done.has(key);
    if (key) { done.add(key); if (done.size > 40) done.delete(done.values().next().value); }
    dice.forEach((el) => {
      const final = Number(el.dataset.dadoRoll) || 1;
      const setN = (v) => { const t = el.querySelector('.dado-n'); if (t) { t.textContent = v; t.setAttribute('font-size', v >= 10 ? 27 : 31); } };
      if (already || matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(final); el.classList.add('is-landed'); return; }
      el.classList.add('is-rolling');
      if (A.Sound && A.Sound.scene) A.Sound.scene('dice');
      let i = 0;
      const tick = setInterval(() => {
        i += 1;
        let v = 1 + Math.floor(Math.random() * 20);
        if (v === final) v = (v % 20) + 1;
        setN(v);
        if (i >= 11) {
          clearInterval(tick);
          setN(final);
          el.classList.remove('is-rolling');
          el.classList.add('is-landed');
        }
      }, 70);
    });
  }

  A.Dado = { html, play, toneOf };
})(window.Aventurs);
