/* ============================================================
   Aventurs — Bestiario en ventana propia (v3.103.0, boceto B "vitrina")
   ------------------------------------------------------------
   Todas las criaturas de una mirada, ordenadas por nivel, con
   filtros por familia y la ficha de la elegida al costado.
   - Cambiar de criatura o de filtro no vuelve a dibujar la ventana.
   - Los dibujos de la vitrina se ponen de a poco (quietos), así no se traba.
   ============================================================ */
(function (A) {
  'use strict';

  const esc = (s) => A.Utils.escapeHtml(String(s == null ? '' : s));
  const ic = (n, s) => (A.ItemSprites ? A.ItemSprites.icon(n, { size: s || 16 }) : '');
  const CAT = { weak: 0, normal: 1, strong: 2, boss: 3 };
  const CAT_NAME = { weak: 'Débil', normal: 'Común', strong: 'Fuerte', boss: 'Jefe' };
  const FAM = {
    beast: 'Bestias', humanoid: 'Humanoides', flying: 'Voladoras', giant: 'Gigantes', arcane: 'Arcanas',
    undead: 'No muertos', reptile: 'Reptiles', legendary: 'Legendarias', construct: 'Constructos',
    aquatic: 'Acuáticas', marine: 'Marinas', spirit: 'Espíritus', demon: 'Demonios', celestial: 'Celestiales',
    insect: 'Insectos', elemental: 'Elementales', dragon: 'Dragones', alien: 'Aliens',
  };

  const view = { sel: null, fam: 'all' };

  function all() {
    return (A.Data.enemies || []).slice().sort((a, b) => ((a.tier || 1) - (b.tier || 1))
      || ((CAT[a.category] || 0) - (CAT[b.category] || 0)) || String(a.name).localeCompare(String(b.name), 'es'));
  }
  const known = (e) => A.Bestiary.isKnown(e.id);
  const fams = (e) => (e.family || []).filter((f) => FAM[f]);
  const matches = (e, fam) => fam === 'all' || (e.family || []).includes(fam);

  function regionsText(e) {
    const w = A.State.world || {};
    const visited = new Set(w.visited || []);
    if (w.regionId) visited.add(w.regionId);
    const names = (e.regions || []).map((rid) => {
      const r = A.Data.getById('regions', rid);
      return r && visited.has(rid) ? r.name : '???';
    });
    return names.filter((n, i) => names.indexOf(n) === i).join(', ') || '???';
  }

  // ---------- la ficha del costado ----------
  function side(e) {
    if (!e) return `<div class="bstv-empty">${ic('skulls', 40)}<p>Elegí una criatura de la vitrina.</p></div>`;
    const k = known(e);
    if (!k) {
      return `
        <div class="bstv-hero is-unknown">${A.Sprites.html(e, { size: 128, silhouette: true })}</div>
        <h3 class="bstv-name">???</h3>
        <small class="bstv-meta">Nivel ${e.tier || 1} · ${CAT_NAME[e.category] || ''}</small>
        <p class="bstv-hint">Todavía no la viste. Cuando te la cruces, aparece acá.</p>`;
    }
    const studied = A.Bestiary.isStudied(e.id);
    const bk = A.Bestiary.entry(e.id) || {};
    const tl = A.Encounter && A.Encounter.timeLabel ? A.Encounter.timeLabel(e) : '';
    const famTx = fams(e).map((f) => FAM[f]).join(', ');
    let deep = '';
    if (studied) {
      const how = A.Tactics && A.Tactics.describe ? A.Tactics.describe(e) : null;
      const skills = A.Skills ? A.Skills.listFor(e).slice(0, 3) : [];
      const drops = A.Bestiary.dropsOf(e).slice(0, 4);
      deep = `
        ${how ? `<p class="bstv-how"><b>${esc(how.styleName)}</b> · ${esc(how.text)}</p>` : ''}
        ${skills.length ? `<ul class="bstv-sk">${skills.map((s) => `<li>${ic(s.icon || 'star', 18)}<span><b>${esc(s.name)}</b> <small>${esc(s.text || '')}</small></span></li>`).join('')}</ul>` : ''}
        ${drops.length ? `<div class="bstv-drops">${drops.map((d) => `<span class="bstv-drop" title="${esc(d.name)}">${A.ItemSprites && A.ItemSprites.html ? A.ItemSprites.html(d.id, { size: 30 }) : ''}<small>${esc(d.name)}</small><i>${Math.round(d.chance * 100)}%</i></span>`).join('')}</div>` : ''}`;
    } else {
      deep = `<p class="bstv-hint">${ic('star', 14)} Vencela ${A.Bestiary.KNOW_KILLS} veces para saber cómo pelea, sus habilidades y qué suelta.</p>`;
    }
    return `
      <div class="bstv-hero ${e.category === 'boss' ? 'is-boss' : ''}">${A.Sprites.html(e, { size: 128 })}</div>
      <h3 class="bstv-name">${esc(e.name)}${studied ? ` <span class="bstv-star" title="La conocés a fondo">${ic('star', 16)}</span>` : ''}</h3>
      <small class="bstv-meta">Nivel ${e.tier || 1} · ${CAT_NAME[e.category] || ''}${famTx ? ` · ${esc(famTx)}` : ''}</small>
      <div class="bstv-stats">
        <span>${ic('heart')}<b>${e.health}</b><small>Vida</small></span>
        <span>${ic('swords')}<b>${esc(e.damage)}</b><small>Daño</small></span>
        <span>${ic('target')}<b>+${e.attack || 0}</b><small>Precisión</small></span>
        <span>${ic('shield')}<b>${e.armor}</b><small>Armadura</small></span>
        <span>${ic('boot')}<b>${e.speed}</b><small>Velocidad</small></span>
      </div>
      <p class="bstv-where">${ic('pin', 14)}<span>${esc(regionsText(e))}${tl ? ` · ${esc(tl)}` : ''}</span></p>
      <p class="bstv-kills">${bk.killed ? `${bk.killed} ${bk.killed === 1 ? 'vencida' : 'vencidas'}` : 'Vista, todavía sin vencer'}</p>
      ${deep}
      <button class="btn-ghost bstv-more" data-bstv-open="${esc(e.id)}">${ic('book', 16)}<span>Ver ficha completa</span></button>`;
  }

  // ---------- la ventana ----------
  function render(payload) {
    const list = all();
    if (payload && payload.enemyId) view.sel = payload.enemyId;
    if (!view.sel || !list.some((e) => e.id === view.sel)) view.sel = (list.find(known) || list[0] || {}).id;
    const c = A.Bestiary.counts();
    const pct = c.total ? Math.round((c.known / c.total) * 100) : 0;
    const famIds = Object.keys(FAM).filter((f) => list.some((e) => (e.family || []).includes(f)));
    if (view.fam !== 'all' && !famIds.includes(view.fam)) view.fam = 'all';
    let lastTier = 0;
    const wall = list.map((e) => {
      let lv = '';
      const t = e.tier || 1;
      if (t !== lastTier) {
        lastTier = t;
        const tl = list.filter((x) => (x.tier || 1) === t);
        lv = `<span class="bstv-lv ${tl.some(known) ? '' : 'is-dim'}" title="Nivel ${t}: ${tl.filter(known).length} de ${tl.length}">${t}</span>`;
      }
      const k = known(e);
      const cls = ['bstv-t', k ? '' : 'is-unknown', k && A.Bestiary.isStudied(e.id) ? 'is-studied' : '',
        e.category === 'boss' ? 'is-boss' : '', e.id === view.sel ? 'is-sel' : '', matches(e, view.fam) ? '' : 'is-off'].filter(Boolean).join(' ');
      return `${lv}<button class="${cls}" data-bstv="${esc(e.id)}" title="${esc(k ? e.name : '???')}"></button>`;
    }).join('');
    const sel = A.Data.getById('enemies', view.sel);
    return `
      <div class="modal bstv" role="dialog" aria-modal="true" aria-label="Bestiario">
        <header class="bstv-head">
          <span class="bstv-ring" style="--p:${pct}"><b>${pct}%</b></span>
          <div class="bstv-title"><h2>Bestiario</h2><small>${c.known} de ${c.total} descubiertas · ${c.studied} a fondo</small></div>
          <nav class="bstv-fil">
            <button class="${view.fam === 'all' ? 'is-on' : ''}" data-bstv-fam="all">Todas</button>
            ${famIds.map((f) => `<button class="${view.fam === f ? 'is-on' : ''}" data-bstv-fam="${f}">${FAM[f]}</button>`).join('')}
          </nav>
          <button class="bstv-x" data-modal-close aria-label="Cerrar">×</button>
        </header>
        <div class="bstv-body">
          <div class="bstv-wall">${wall}</div>
          <aside class="bstv-side">${side(sel)}</aside>
        </div>
      </div>`;
  }

  // los dibujos de la vitrina, de a poco (antes se trababa al abrir)
  let fillJob = 0;
  function fillSprites(overlay) {
    const job = ++fillJob;
    const todo = Array.from(overlay.querySelectorAll('.bstv-t[data-bstv]'));
    let i = 0;
    const step = () => {
      if (job !== fillJob || !overlay.isConnected) return;
      const t0 = performance.now();
      while (i < todo.length && performance.now() - t0 < 10) {
        const el = todo[i++];
        const e = A.Data.getById('enemies', el.dataset.bstv);
        if (e) el.innerHTML = A.Sprites.html(e, { size: 34, still: true, silhouette: !known(e) });
      }
      if (i < todo.length) requestAnimationFrame(step);
    };
    step();
  }

  // el tamaño de cada casilla, para que entren todas sin scroll en cualquier pantalla
  function fitTiles(overlay) {
    const wall = overlay.querySelector('.bstv-wall');
    if (!wall) return;
    const cs = getComputedStyle(wall);
    const w = wall.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const h = wall.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const n = wall.children.length;
    let s = 52;
    while (s > 22) {
      const per = Math.max(1, Math.floor((w + 4) / (s + 4)));
      if (Math.ceil(n / per) * (s + 4) - 4 <= h) break;
      s -= 1;
    }
    wall.style.setProperty('--bstv-s', `${s}px`);
  }

  function fitSide(overlay) {
    const el = overlay.querySelector('.bstv-side');
    if (!el) return;
    const steps = ['is-tight', 'is-tighter', 'is-tightest'];
    el.classList.remove(...steps);
    for (const c of steps) {
      if (el.scrollHeight <= el.clientHeight + 1) break;
      el.classList.add(c);
    }
  }

  function bindSide(overlay) {
    fitSide(overlay);
    const b = overlay.querySelector('[data-bstv-open]');
    if (b) b.addEventListener('click', () => A.State.openModal('creature', { enemyId: b.dataset.bstvOpen, back: 'bestiary' }));
  }

  function bind(overlay) {
    const sideEl = overlay.querySelector('.bstv-side');
    overlay.querySelectorAll('[data-bstv]').forEach((t) => {
      t.addEventListener('click', () => {
        view.sel = t.dataset.bstv;
        overlay.querySelectorAll('.bstv-t.is-sel').forEach((x) => x.classList.remove('is-sel'));
        t.classList.add('is-sel');
        sideEl.innerHTML = side(A.Data.getById('enemies', view.sel));
        bindSide(overlay);
      });
      t.addEventListener('dblclick', () => A.State.openModal('creature', { enemyId: t.dataset.bstv, back: 'bestiary' }));
    });
    overlay.querySelectorAll('[data-bstv-fam]').forEach((f) => {
      f.addEventListener('click', () => {
        view.fam = f.dataset.bstvFam;
        overlay.querySelectorAll('[data-bstv-fam]').forEach((x) => x.classList.toggle('is-on', x === f));
        overlay.querySelectorAll('.bstv-t[data-bstv]').forEach((t) => {
          const e = A.Data.getById('enemies', t.dataset.bstv);
          t.classList.toggle('is-off', !(e && matches(e, view.fam)));
        });
      });
    });
    bindSide(overlay);
    fitTiles(overlay);
    fillSprites(overlay);
  }

  A.ModalViews = A.ModalViews || {};
  A.ModalViews.bestiary = { render, bind };
})(window.Aventurs);
