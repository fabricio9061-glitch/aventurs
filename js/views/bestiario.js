/* ============================================================
   Aventurs — Bestiario en ventana propia
   v3.103.0 vitrina oscura; v3.112.0 libro abierto (boceto A, Anibal):
   a la izquierda las criaturas del nivel, a la derecha la ficha de la
   elegida, y los niveles como separadores al costado del libro.
   - Cambiar de criatura no vuelve a dibujar la ventana.
   - Los dibujos se ponen de a poco (quietos), así no se traba.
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

  const view = { sel: null, tier: 0 };
  // v3.197.0 (pedido de Anibal): los niveles van de a dos por página (1-2, 3-4...).
  // view.tier guarda el primer nivel del par.
  const pairOf = (t) => t - ((t - 1) % 2);
  const inPair = (e, p) => pairOf(e.tier || 1) === p;
  const pairName = (p, tiers) => (tiers.includes(p + 1) ? `${p}-${p + 1}` : `${p}`);

  function all() {
    return (A.Data.enemies || []).slice().sort((a, b) => ((a.tier || 1) - (b.tier || 1))
      || ((CAT[a.category] || 0) - (CAT[b.category] || 0)) || String(a.name).localeCompare(String(b.name), 'es'));
  }
  const known = (e) => A.Bestiary.isKnown(e.id);
  const fams = (e) => (e.family || []).filter((f) => FAM[f]);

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

  // v3.256.0: la vida que tiene en la pelea (antes mostraba la del dato, y el jefe en pelea tenía más)
  function fightHp(e, o) { return A.Balance && A.Balance.fightHp ? A.Balance.fightHp(e, o) : e.health; }
  function hpNote(e) {
    if (e.category !== 'boss') return `Con un compañero: ${fightHp(e, { heroes: 2 })}.`;
    return `Vida en pelea: solo ${fightHp(e)} · con tu mascota ${fightHp(e, { pets: 1 })} · de a dos con mascotas ${fightHp(e, { heroes: 2, pets: 2 })}`;
  }

  // ---------- la ficha del costado ----------
  function side(e) {
    if (!e) return `<div class="bstv-empty">${ic('skulls', 40)}<p>Elegí una criatura de la vitrina.</p></div>`;
    const k = known(e);
    if (!k) {
      return `
        <div class="bstv-hero is-unknown">${A.Sprites.html(e, { size: 150, silhouette: true })}</div>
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
      <div class="bstv-hero ${e.category === 'boss' ? 'is-boss' : ''}">${A.Sprites.html(e, { size: 150 })}</div>
      <h3 class="bstv-name">${esc(e.name)}${studied ? ` <span class="bstv-star" title="La conocés a fondo">${ic('star', 16)}</span>` : ''}</h3>
      <small class="bstv-meta">Nivel ${e.tier || 1} · ${CAT_NAME[e.category] || ''}${famTx ? ` · ${esc(famTx)}` : ''}</small>
      <div class="bstv-stats">
        <span title="${esc(hpNote(e))}">${ic('heart')}<b>${fightHp(e)}</b><small>Vida</small></span>
        <span>${ic('swords')}<b>${esc(e.damage)}</b><small>Daño</small></span>
        <span>${ic('target')}<b>+${e.attack || 0}</b><small>Precisión</small></span>
        <span>${ic('shield')}<b>${e.armor}</b><small>Armadura</small></span>
        <span>${ic('boot')}<b>${e.speed}</b><small>Velocidad</small></span>
      </div>
      ${e.category === 'boss' ? `<p class="bstv-hpnote">${esc(hpNote(e))}</p>` : ''}
      <p class="bstv-where">${ic('pin', 14)}<span>${esc(regionsText(e))}${tl ? ` · ${esc(tl)}` : ''}</span></p>
      <p class="bstv-kills">${bk.killed ? `${bk.killed} ${bk.killed === 1 ? 'vencida' : 'vencidas'}` : 'Vista, todavía sin vencer'}</p>
      ${deep}
      <button class="btn-ghost bstv-more" data-bstv-open="${esc(e.id)}">${ic('book', 16)}<span>Ver ficha completa</span></button>`;
  }

  // ---------- la ventana: libro abierto con separadores por nivel ----------
  function render(payload) {
    const list = all();
    if (payload && payload.enemyId) view.sel = payload.enemyId;
    if (!view.sel || !list.some((e) => e.id === view.sel)) view.sel = (list.find(known) || list[0] || {}).id;
    const sel = A.Data.getById('enemies', view.sel);
    if (payload && payload.enemyId && sel) view.tier = pairOf(sel.tier || 1);
    const tiers = [...new Set(list.map((e) => e.tier || 1))];
    const pairs = [...new Set(tiers.map(pairOf))];
    if (view.tier) view.tier = pairOf(view.tier);
    if (!view.tier || !pairs.includes(view.tier)) view.tier = pairOf((sel && sel.tier) || tiers[0]);
    const c = A.Bestiary.counts();
    const pct = c.total ? Math.round((c.known / c.total) * 100) : 0;
    const page = list.filter((e) => inPair(e, view.tier));
    const tabs = pairs.map((t) => {
      const tl = list.filter((x) => inPair(x, t));
      const k = tl.filter(known).length;
      const cls = [t === view.tier ? 'is-on' : '', k === tl.length ? 'is-full' : '', k ? '' : 'is-dim'].filter(Boolean).join(' ');
      return `<button class="bkb-tab ${cls}" data-bstv-tier="${t}" title="Nivel ${pairName(t, tiers)}: ${k} de ${tl.length}">${pairName(t, tiers)}</button>`;
    }).join('');
    let lastTier = 0;
    const cards = page.map((e) => {
      // un renglón con el nivel cuando empieza cada uno de los dos
      const t = e.tier || 1;
      const sub = t !== lastTier ? `<h4 class="bkb-sub">Nivel ${t} <small>${page.filter((x) => (x.tier || 1) === t && known(x)).length} de ${page.filter((x) => (x.tier || 1) === t).length}</small></h4>` : '';
      lastTier = t;
      const k = known(e);
      const cls = ['bkb-c', k ? '' : 'is-unknown', e.category === 'boss' ? 'is-boss' : '', e.id === view.sel ? 'is-sel' : ''].filter(Boolean).join(' ');
      return `${sub}<button class="${cls}" data-bstv="${esc(e.id)}" title="${esc(k ? e.name : 'Todavía no la viste')}">
          <span class="bkb-sp" data-bstv-sp="${esc(e.id)}"></span>
          <b>${k ? esc(e.name) : '???'}</b>
          ${k && A.Bestiary.isStudied(e.id) ? `<em title="La conocés a fondo">${ic('star', 14)}</em>` : ''}
        </button>`;
    }).join('');
    return `
      <div class="modal bstv bkb" role="dialog" aria-modal="true" aria-label="Bestiario">
        <section class="bkb-page bkb-left">
          <header class="bkb-head">
            <h2>${ic('skulls', 26)}<span>Bestiario</span></h2>
            <span class="bkb-prog" title="${c.studied} conocidas a fondo"><b>${c.known}</b>/${c.total}<i style="--p:${pct}%"></i></span>
          </header>
          <h3 class="bkb-lvl">Niveles ${pairName(view.tier, tiers)} <small>${page.filter(known).length} de ${page.length} descubiertas</small></h3>
          <div class="bkb-grid">${cards}</div>
        </section>
        <section class="bkb-page bkb-right">
          <button class="bstv-x x-close" data-modal-close aria-label="Cerrar" title="Cerrar (Esc)">×</button>
          <div class="bstv-side">${side(sel)}</div>
        </section>
        <nav class="bkb-tabs">${tabs}</nav>
      </div>`;
  }

  // los dibujos de la vitrina, de a poco (antes se trababa al abrir)
  let fillJob = 0;
  function fillSprites(overlay) {
    const job = ++fillJob;
    const todo = Array.from(overlay.querySelectorAll('[data-bstv-sp]'));
    let i = 0;
    const step = () => {
      if (job !== fillJob || !overlay.isConnected) return;
      const t0 = performance.now();
      while (i < todo.length && performance.now() - t0 < 10) {
        const el = todo[i++];
        const e = A.Data.getById('enemies', el.dataset.bstvSp);
        if (e) el.innerHTML = A.Sprites.html(e, { size: 56, still: true, silhouette: !known(e) });
      }
      if (i < todo.length) requestAnimationFrame(step);
    };
    step();
  }

  // las tarjetas se achican si el nivel tiene muchas, para que no haya scroll
  function fitGrid(overlay) {
    const g = overlay.querySelector('.bkb-grid');
    if (!g) return;
    let s = 132;
    g.style.setProperty('--bk-s', `${s}px`);
    while (s > 72 && g.scrollHeight > g.clientHeight + 1) {
      s -= 6;
      g.style.setProperty('--bk-s', `${s}px`);
    }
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
        overlay.querySelectorAll('.bkb-c.is-sel').forEach((x) => x.classList.remove('is-sel'));
        t.classList.add('is-sel');
        sideEl.innerHTML = side(A.Data.getById('enemies', view.sel));
        bindSide(overlay);
      });
      t.addEventListener('dblclick', () => A.State.openModal('creature', { enemyId: t.dataset.bstv, back: 'bestiary' }));
    });
    overlay.querySelectorAll('[data-bstv-tier]').forEach((b) => {
      b.addEventListener('click', () => {
        view.tier = Number(b.dataset.bstvTier);
        const first = all().filter((e) => inPair(e, view.tier));
        view.sel = ((first.find(known) || first[0]) || {}).id;
        A.State.openModal('bestiary');
      });
    });
    bindSide(overlay);
    fitGrid(overlay);
    fillSprites(overlay);
  }

  A.ModalViews = A.ModalViews || {};
  A.ModalViews.bestiary = { render, bind };
})(window.Aventurs);
