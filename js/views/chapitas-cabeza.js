// v3.169.0 — Pedido de Anibal: las chapitas de mejoras y estados van siempre arriba de la cabeza de cada figura.
// Mira el dibujo de cada figura (una vez por imagen) para saber dónde empieza la cabeza y dónde está
// el centro, y pone ahí la fila de chapitas y la flechita de objetivo. Si no puede medir, quedan como antes.
((A) => {
  'use strict';
  const cache = new Map(); // src -> { top, cx } en fracción del dibujo, o null si no se pudo medir
  const waiting = new WeakSet();

  function measure(img) {
    const src = img.currentSrc || img.src;
    if (cache.has(src)) return cache.get(src);
    let res = null;
    try {
      const w = img.naturalWidth, h = img.naturalHeight;
      if (w && h) {
        const s = Math.min(1, 160 / Math.max(w, h));
        const cw = Math.max(1, Math.round(w * s)), ch = Math.max(1, Math.round(h * s));
        const cv = document.createElement('canvas');
        cv.width = cw; cv.height = ch;
        const g = cv.getContext('2d', { willReadFrequently: true });
        g.drawImage(img, 0, 0, cw, ch);
        const d = g.getImageData(0, 0, cw, ch).data;
        const solid = (x, y) => d[(y * cw + x) * 4 + 3] > 90;
        let top = -1;
        for (let y = 0; y < ch && top < 0; y++) for (let x = 0; x < cw; x++) if (solid(x, y)) { top = y; break; }
        if (top >= 0) {
          // el centro de la cabeza: lo sólido de la franja de arriba (12% del alto del dibujo)
          let sx = 0, n = 0;
          const band = Math.min(ch, top + Math.max(3, Math.round(ch * 0.12)));
          for (let y = top; y < band; y++) for (let x = 0; x < cw; x++) if (solid(x, y)) { sx += x; n++; }
          res = { top: top / ch, cx: n ? (sx / n + 0.5) / cw : 0.5 };
        }
      }
    } catch (e) { res = null; } // imagen de otro origen o sin canvas: se queda como antes
    cache.set(src, res);
    return res;
  }

  function flipped(el, stop) {
    for (let n = el; n && n !== stop; n = n.parentElement) {
      const t = getComputedStyle(n).transform;
      if (t && t.startsWith('matrix(') && parseFloat(t.slice(7)) < 0) return true;
    }
    return false;
  }

  function place(box) {
    const row = box.querySelector(':scope > .cb-fx-row');
    const mark = box.querySelector(':scope > .cb-target-mark');
    if (!row && !mark) return;
    const img = box.querySelector(':scope > .px-sprite img');
    if (!img) return;
    if (!img.complete || !img.naturalWidth) {
      if (!waiting.has(img)) { waiting.add(img); img.addEventListener('load', schedule, { once: true }); }
      return;
    }
    const m = measure(img);
    if (!m) return;
    const b = box.getBoundingClientRect();
    const r = img.getBoundingClientRect();
    if (!b.width || !r.height) return;
    const cx = flipped(img, box) ? 1 - m.cx : m.cx;
    const hx = r.left - b.left + r.width * cx;
    let hy = r.top - b.top + r.height * m.top;
    // que no se salga por arriba de la arena
    const arena = box.closest('.cb-arena') || box.closest('.cb-stage');
    const rowH = row ? row.offsetHeight : 0;
    if (arena) {
      const minTop = arena.getBoundingClientRect().top - b.top + 4;
      hy = Math.max(hy, minTop + rowH + 20);
    }
    box.classList.add('has-head');
    box.style.setProperty('--hx', `${Math.round(hx)}px`);
    box.style.setProperty('--hy', `${Math.round(hy)}px`);
  }

  let raf = 0;
  function run() {
    raf = 0;
    document.querySelectorAll('.combat-view .cb-unit:not(.is-dead) .cb-sprite').forEach(place);
  }
  function schedule() { if (!raf) raf = requestAnimationFrame(run); }

  function start() {
    new MutationObserver((list) => {
      for (const m of list) {
        for (const n of m.addedNodes) {
          if (n.nodeType === 1 && (n.matches('.cb-fx-row, .cb-target-mark, .cb-unit, .cb-sprite, .combat-view, .cb-arena') || n.querySelector?.('.cb-fx-row, .cb-target-mark'))) { schedule(); return; }
        }
      }
    }).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', schedule);
    schedule();
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  A.ChapitasCabeza = { refresh: schedule, _measure: measure };
})(window.Aventurs);
