/* Rango de daño de los dados (v3.256.0, pedido de Anibal: "al hacer click sobre estos números
 * que te diga el daño, por ejemplo de 2 a 12" y "que te dé el promedio").
 * Al pasar el mouse o tocar cualquier texto corto con dados (2d6+5 en la ficha, las criaturas,
 * los objetos, la pelea...) aparece un cartelito: "7 a 17 de daño · promedio 12".
 * También las chapitas de mejoras y males (buff/debuff) en la pelea y en la barra: al tocarlas
 * explican qué hacen ("y también al hacer click en un buff o debuff te diga qué hace").
 * Es solo de pantalla: no cambia reglas ni mensajes del grupo. */
(function (A) {
  'use strict';
  const DICE = /\d+\s*d\s*\d+(?:\s*[+\-−]\s*\d+(?:\s*d\s*\d+)?)*/i;
  const MAX_TXT = 48;     // texto más largo que esto es un párrafo: no se marca
  let tip = null, shownFor = null;

  function parse(txt) {
    const m = String(txt || '').match(DICE);
    if (!m) return null;
    const expr = m[0].replace(/−/g, '-').replace(/\s+/g, '');
    const B = A.Balance;
    if (!B || !B.rangeOf) return null;
    const r = B.rangeOf(expr);
    if (!(r.max > 0)) return null;
    const min = Math.max(0, r.min), max = r.max;
    const avg = (r.min + r.max) / 2;      // suma de dados parejos: el promedio es el medio exacto
    return { expr, min, max, avg };
  }

  function fmt(n) { return Number.isInteger(n) ? String(n) : n.toFixed(1).replace('.', ','); }

  /** v3.262.0: los dados se buscan dentro de UN texto, no en el texto de todo el cuadro junto.
   * Antes, en la crónica, "5d8+12" seguido de los dados que salieron (7 2 8 2 2) y "+12" se leía
   * pegado como "5d8+1272822+1228" y el cartel decía "1274055 a 1274090 de daño". */
  function diceText(el) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (DICE.test(n.nodeValue || '')) return n.nodeValue;
    }
    return '';
  }

  const FX_SEL = '.cb-fx, .sb-fx';

  function fxTarget(el) {
    const fx = el && el.closest ? el.closest(FX_SEL) : null;
    return fx && (fx.getAttribute('data-explica') || fx.getAttribute('title')) ? fx : null;
  }

  function findTarget(el) {
    const fx = fxTarget(el);
    if (fx) return fx;
    for (let i = 0; el && i < 4; i++, el = el.parentElement) {
      if (el.nodeType !== 1 || el === document.body) return null;
      if (el.closest && el.closest('input, textarea, select, .dado-rango-tip')) return null;
      const t = (el.textContent || '').trim();
      if (t.length > MAX_TXT) return null;
      if (diceText(el)) return el;
    }
    return null;
  }

  function ensureTip() {
    if (tip) return tip;
    tip = document.createElement('div');
    tip.className = 'dado-rango-tip';
    tip.setAttribute('role', 'tooltip');
    document.body.appendChild(tip);
    return tip;
  }

  /** "Fuerza (+2 de daño): 2 turnos más" -> ["Fuerza", "+2 de daño", "2 turnos más"]. */
  function fxLines(txt) {
    const m = String(txt).match(/^([^(:.]+)(.*)$/);
    const head = m ? m[1].trim() : String(txt);
    let rest = m ? m[2] : '';
    const lines = [];
    rest.replace(/\(([^()]*)\)/g, (_, x) => { lines.push(x.trim()); return ''; });
    rest = rest.replace(/\([^()]*\)/g, '').replace(/^[\s:.]+/, '').trim();
    if (rest) lines.push(rest);
    const uniq = lines.filter((l, i) => l && !lines.some((o, j) => j !== i && o.includes(l) && (o.length > l.length || j < i)));
    return [head, uniq.map((l) => l.charAt(0).toUpperCase() + l.slice(1)).join('. ')];
  }

  function show(el) {
    let main, subTxt, wide = false;
    if (el.matches && el.matches(FX_SEL)) {
      // el title nativo tardaría y saldría doble: lo pasamos a data-explica
      if (el.hasAttribute('title')) { el.setAttribute('data-explica', el.getAttribute('title')); el.removeAttribute('title'); }
      [main, subTxt] = fxLines(el.getAttribute('data-explica'));
      wide = true;
    } else {
      const d = parse(diceText(el));
      if (!d) return;
      main = d.min === d.max ? `${d.min} de daño` : `${d.min} a ${d.max} de daño`;
      subTxt = `${d.expr} · promedio ${fmt(d.avg)}`;
    }
    const t = ensureTip();
    t.innerHTML = '';
    t.classList.toggle('is-wide', wide);
    const top = document.createElement('div');
    top.className = 'dado-rango-main';
    top.textContent = main;
    t.appendChild(top);
    if (subTxt) {
      const sub = document.createElement('div');
      sub.className = 'dado-rango-sub';
      sub.textContent = subTxt;
      t.appendChild(sub);
    }
    t.classList.add('on');
    const r = el.getBoundingClientRect();
    const w = t.offsetWidth, h = t.offsetHeight;
    let x = r.left + r.width / 2 - w / 2;
    x = Math.max(6, Math.min(window.innerWidth - w - 6, x));
    let y = r.top - h - 8;
    if (y < 6) y = r.bottom + 8;
    t.style.left = Math.round(x) + 'px';
    t.style.top = Math.round(y) + 'px';
    shownFor = el;
  }

  function hide() {
    if (tip) tip.classList.remove('on');
    shownFor = null;
  }

  document.addEventListener('mouseover', (e) => {
    const el = findTarget(e.target);
    if (el) { if (el !== shownFor) show(el); }
    else if (shownFor && !shownFor.contains(e.target)) hide();
  }, true);
  document.addEventListener('click', (e) => {
    const el = findTarget(e.target);
    if (el) show(el); else hide();
    // tocar una chapita de la pelea solo explica: no elige a la criatura ni ataca
    if (el && el.matches && el.matches('.cb-fx')) { e.stopPropagation(); e.preventDefault(); }
  }, true);
  window.addEventListener('scroll', hide, true);
  window.addEventListener('blur', hide);

  A.DadoRango = { parse, show, hide };
})(window.Aventurs = window.Aventurs || {});
