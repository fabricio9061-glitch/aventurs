/* ============================================================
   v3.93.0 — Usar objeto y Lanzar hechizo como "cinturón" (boceto C que eligió Anibal)
   En vez de una ventana grande con scroll, una barra baja arriba de los
   botones de la pelea: los objetos (o hechizos) en casilleros por tipo,
   con teclas 1-9. Arriba, la ficha del elegido: qué hace con números y a
   quién (vos, tu mascota, un compañero o qué enemigo). La pelea se sigue viendo.
   - Tocar un casillero lo elige; tocarlo de nuevo (o Enter) lo usa con el
     blanco marcado. Tocar a alguien en la ficha lo usa en esa persona.
   - Esc o "Cerrar" lo cierra.
   ============================================================ */
(function (A) {
  'use strict';

  const esc = (s) => A.Utils.escapeHtml(String(s == null ? '' : s));
  const ico = (n, s) => (A.ItemSprites && A.ItemSprites.icon ? A.ItemSprites.icon(n, { size: s }) : '');
  const M = () => A.Views.Modals;
  const p = () => A.State.player;
  let lastSel = { item: null, spell: null };

  // ---------- los objetos ----------
  const ITEM_GROUPS = ['Curar', 'Maná', 'Mejoras', 'Comida', 'Pergaminos'];
  function itemGroup(d) {
    const t = (d.effect && d.effect.type) || '';
    if (d.subtype === 'scroll') return 'Pergaminos';
    if (d.subtype === 'food' || t === 'food') return 'Comida';
    if (t === 'mana') return 'Maná';
    if (['heal', 'restore', 'revive', 'cleanse'].includes(t) || d.healAmount) return 'Curar';
    return 'Mejoras';
  }
  /** Lo que hace, en pocas palabras y con números: "+12–40 vida", "toda la vida", "+8 comida". */
  function itemShort(d, sum) {
    const t = (d.effect && d.effect.type) || '';
    const rng = sum.match(/\(de (\d+) a (\d+)\)/);
    if (rng) return `+${rng[1]}–${rng[2]} ${t === 'mana' ? 'de maná' : 'de vida'}`;
    if (t === 'revive') return 'Levanta a un caído';
    if (t === 'heal' && d.effect.pct >= 1) return 'Toda la vida';
    const food = sum.match(/\+(\d+) de comida/);
    if (food) return `+${food[1]} de comida`;
    const first = sum.split(/[.;]/)[0].trim();
    return first.length > 44 ? `${first.slice(0, 42).replace(/[ ,]+\S*$/, '')}…` : first;
  }
  function items() {
    const left = A.Combat.itemsLeft ? A.Combat.itemsLeft() : 3;
    return A.Combat.availableItems().map((s) => {
      const d = A.Data.getById('items', s.itemId);
      if (!d) return null;
      const sum = A.ItemFx ? A.ItemFx.summary(d) : d.description || '';
      const free = A.Combat.freeItem ? A.Combat.freeItem(d) : true;
      return {
        kind: 'item', id: s.itemId, d, name: d.name, count: `×${s.qty}`, rar: d.rarity || 'common', g: itemGroup(d),
        short: itemShort(d, sum), sum, off: free && !left, offWhy: 'Ya usaste 3 objetos en este turno',
        note: free ? 'No gasta tu turno' : 'Gasta tu turno',
        icon: (n) => (A.ItemSprites ? A.ItemSprites.html(d, { size: n }) : ''),
        heal: (d.effect && ['heal', 'restore'].includes(d.effect.type)) || d.healAmount,
        mana: d.effect && d.effect.type === 'mana',
        rng: (sum.match(/\(de (\d+) a (\d+)\)/) || []).slice(1).map(Number),
      };
    }).filter(Boolean).sort((a, b) => ITEM_GROUPS.indexOf(a.g) - ITEM_GROUPS.indexOf(b.g));
  }

  // ---------- los hechizos ----------
  const SPELL_GROUPS = ['Daño', 'Contra ellos', 'Protegerte', 'Curar'];
  function spellGroup(s) {
    const t = (s.effect && s.effect.type) || '';
    if (s.damage) return 'Daño';
    if (s.heal || s.partyHeal || s.cleanse || t === 'cleanse') return 'Curar';
    if (t === 'buff' || s.partyBuff || t === 'shield' || s.summon || s.ward || s.firePact) return 'Protegerte'; // v3.177.0: torreta, árbol, escudo de fe y pacto
    return 'Contra ellos';
  }
  // v3.180.0: el mismo dibujo que en el libro de magia (js/core/poder-arte.js)
  const spellIcon = (s, size) => A.PowerArt ? A.PowerArt.html(s, size) : (A.ItemSprites?.spellIcon?.(s, {size}) || '');
  function spells() {
    const P = p();
    return A.Combat.availableSpells().map((s) => {
      const cost = A.Passives ? A.Passives.spellCost(P, s) : s.manaCost;
      const info = A.Combat.spellInfo ? A.Combat.spellInfo(s.id) : { wait: 0, ready: true, hit: 1, sure: true };
      const dice = s.damage ? (A.Schools ? A.Schools.diceOf(s, P) : s.damage) : '';
      const g = spellGroup(s);
      const extra = M().schoolMetaTxt ? M().schoolMetaTxt(s) : '';
      const short = s.damage
        ? `${dice} de daño${s.area ? (s.maxTargets ? ` a ${s.maxTargets}` : ' a todos') : ''}${s.stun ? ' y pierde el turno' : ''}`
        : s.heal ? `Cura ${s.heal}${s.selfOnly ? ' (a vos)' : ''}`
          : s.effect && A.ItemFx ? A.ItemFx.summary({ effect: s.effect, subtype: 'scroll' }).replace(/\.$/, '') : extra || '';
      const notes = [`${cost} de maná`];
      if (s.damage) notes.push(info.sure ? 'no falla' : `acierta ${Math.round(info.hit * 100)}%`);
      if (s.cooldown) notes.push(`cada ${s.cooldown} turnos`);
      notes.push(s.quick ? 'rápido: no gasta el turno' : 'gasta tu turno');
      const off = P.mana < cost || !info.ready;
      const offWhy = !info.ready ? (info.quickUsed ? 'Ya usaste uno rápido en este turno' : `Listo en ${info.wait} ${info.wait === 1 ? 'turno' : 'turnos'}`) : P.mana < cost ? `Te falta maná (cuesta ${cost})` : '';
      return {
        kind: 'spell', id: s.id, d: s, name: s.name, count: `${cost}`, isMana: true, g, short, sum: s.description || '', descHtml: M().spellDescLine ? M().spellDescLine(s) : esc(s.description || ''),
        note: notes.join(' · '), off, offWhy, wait: !info.ready ? info.wait : 0,
        enemyPick: (g === 'Daño' && !s.area) || g === 'Contra ellos',
        icon: (n) => spellIcon(s,n),
      };
    }).sort((a, b) => SPELL_GROUPS.indexOf(a.g) - SPELL_GROUPS.indexOf(b.g));
  }

  // ---------- a quién ----------
  function bar(cur, max, cls) {
    const pct = Math.max(0, Math.min(100, Math.round((Math.max(0, cur) / Math.max(1, max)) * 100)));
    return `<span class="cbt-hp ${cls || ''}"><i style="width:${pct}%"></i><b>${Math.max(0, cur)}/${max}</b></span>`;
  }
  // v3.118.1: con 3 o más blancos se encimaban: van sin dibujito y en columnas parejas (de a 4 por fila)
  function tgsCls(x) {
    if (x.kind === 'spell' && x.enemyPick) return '';
    const n = M().needsAllyPick(x.kind, x.d) ? M().pickTargets(x.kind, x.d).length : 0;
    return n >= 3 ? `is-many n-${Math.min(4, n)}` : '';
  }
  function targetsHtml(x) {
    const c = A.State.combat;
    if (x.kind === 'spell' && x.enemyPick) {
      // v3.101.2: el blanco se elige apuntando en la pelea (Anibal): acá solo dice a quién va
      const cur = A.Combat.getTarget ? A.Combat.getTarget() : null;
      return `<button type="button" class="cbt-go" data-belt-go ${x.off ? 'disabled' : ''}>Lanzar <kbd>Enter</kbd></button>${cur ? `<span class="cbt-aim">a <b>${esc(cur.displayName)}</b> · tocá otro enemigo para cambiar</span>` : ''}`;
    }
    const list = M().needsAllyPick(x.kind, x.d) ? M().pickTargets(x.kind, x.d) : [];
    if (!list.length) {
      return `<button type="button" class="cbt-go" data-belt-go ${x.off ? 'disabled' : ''}>${x.kind === 'item' ? 'Usar' : 'Lanzar'} <kbd>Enter</kbd></button>`;
    }
    const revive = x.kind === 'item' && A.ItemFx && A.ItemFx.isRevive && A.ItemFx.isRevive(x.d);
    return list.map((t, i) => {
      const isPet = t.kind === 'pet';
      const cur = Math.max(0, (isPet ? t.ref.health : t.ref.hp) || 0);
      const max = (isPet ? t.ref.maxHealth : t.ref.maxHp) || 1;
      const down = cur <= 0;
      const dis = x.off || (revive ? !down : down);
      const after = x.heal && x.rng && x.rng.length === 2 && !down ? `<em><i>queda </i>${Math.min(max, cur + x.rng[0])}–${Math.min(max, cur + x.rng[1])}</em>` : '';
      const mana = x.mana && !isPet ? `<em class="is-mana"><i>maná </i>${t.ref.mana || 0}/${t.ref.maxMana || 0}</em>` : '';
      const ava = isPet ? (A.Sprites ? A.Sprites.petHtml(t.ref, { size: 40 }) : '') : (A.Sprites && A.Sprites.heroFor ? A.Sprites.heroFor(t.ref, { size: 40 }) : '');
      return `
        <button type="button" class="cbt-tg ${i === 0 && !dis ? 'is-on' : ''} ${down ? 'is-down' : ''}" data-belt-ally="${esc(t.on)}" ${dis ? 'disabled' : ''} title="${down ? (isPet ? 'Inconsciente' : 'Caído') : ''}">
          <span class="cbt-tg-ava">${ava}</span>
          <span class="cbt-tg-b"><b>${esc(t.self ? 'Vos' : t.name)}</b>${bar(cur, max)}${after}${mana}</span>
        </button>`;
    }).join('');
  }

  function render(kind, payload) {
    const list = kind === 'item' ? items() : spells();
    if (!list.length) {
      return `<div class="modal cbelt is-empty"><div class="cbt-bar"><div class="cbt-h"><b>${kind === 'item' ? 'Objetos' : 'Hechizos'}</b><span class="dim">${kind === 'item' ? 'No tenés pociones, comida ni pergaminos a mano.' : 'No conocés hechizos todavía.'}</span><button type="button" class="cbt-x x-close" data-modal-close aria-label="Cerrar" title="Cerrar (Esc)">×</button></div></div></div>`;
    }
    const want = payload.sel || lastSel[kind];
    const sel = list.find((x) => x.id === want) || list.find((x) => !x.off) || list[0];
    lastSel[kind] = sel.id;
    const groups = (kind === 'item' ? ITEM_GROUPS : SPELL_GROUPS).filter((g) => list.some((x) => x.g === g));
    let k = 0;
    const secs = groups.map((g) => `
      <div class="cbt-sec">
        <div class="cbt-gt">${esc(g)}</div>
        <div class="cbt-slots">${list.filter((x) => x.g === g).map((x) => {
          k += 1;
          return `<button type="button" class="cbt-slot r-${esc(x.rar || '')} ${x === sel ? 'is-sel' : ''} ${x.off ? 'is-off' : ''}" aria-pressed="${x === sel}" aria-label="${esc([x.name, x.count + (x.isMana ? ' de maná' : ''), x.off && x.offWhy].filter(Boolean).join(', '))}" data-belt-slot="${esc(x.id)}" ${k <= 9 ? `data-belt-key="${k}"` : ''} title="${esc(x.name)}${x.off && x.offWhy ? ` · ${x.offWhy}` : ''}">
            ${k <= 9 ? `<kbd>${k}</kbd>` : ''}${x.icon(40)}<em class="cbt-n ${x.isMana ? 'is-mana' : ''}">${esc(x.count)}</em>${x.wait ? `<span class="cbt-wait" aria-hidden="true">${x.wait} T</span>` : ''}
          </button>`;
        }).join('')}</div>
      </div>`).join('');
    const left = A.Combat.itemsLeft ? A.Combat.itemsLeft() : 3;
    const head = kind === 'item'
      ? `<span class="cbt-free" title="Pociones, comida, hierbas y pergaminos no gastan tu turno: hasta 3 por turno.">Sin gastar el turno ${[0, 1, 2].map((i) => `<i class="${i < left ? 'on' : ''}"></i>`).join('')} <b>${left} de 3</b></span>`
      : `<span class="cbt-mana">${ico('spell', 16)} Maná ${bar(p().mana, p().maxMana, 'is-mana')}</span>`;
    const desc = sel.kind === 'spell' ? sel.descHtml : `<span>${esc(sel.sum)}</span>`;
    // v3.101.2: todo en una sola barra, en el lugar de los botones: casilleros a la izquierda y la ficha del elegido a la derecha
    return `
      <div class="modal cbelt" role="dialog" aria-label="${kind === 'item' ? 'Usar objeto' : 'Lanzar hechizo'}">
        <div class="cbt-bar">
          <div class="cbt-left">
            <div class="cbt-h"><b>${kind === 'item' ? 'Objetos' : 'Hechizos'}</b>${head}<button type="button" class="cbt-x x-close" data-modal-close aria-label="Cerrar" title="Cerrar (Esc)">×</button></div>
            <div class="cbt-secs">${secs}</div>
          </div>
          <div class="cbt-tip ${sel.off ? 'is-off' : ''}">
            <span class="cbt-tip-ic">${sel.icon(48)}</span>
            <div class="cbt-tip-b" aria-live="polite" title="${esc(sel.note)}">
              <div class="cbt-tip-h"><b>${esc(sel.name)}</b>${sel.short ? `<span class="cbt-big">${esc(sel.short)}</span>` : ''}</div>

              <div class="cbt-desc">${desc}</div>
              <div class="cbt-tgs ${tgsCls(sel)}">${sel.off && sel.offWhy ? `<span class="cbt-offwhy">${esc(sel.offWhy)}</span>${sel.isMana ? `<span class="cbt-cost">${esc(sel.count)} de maná</span>` : ''}` : targetsHtml(sel)}</div>
            </div>
          </div>
        </div>
      </div>`;
  }

  // ---------- usar ----------
  function use(kind, id, on) {
    A.State.closeModal();
    if (kind === 'spell') { if (A.DexUI) A.DexUI.castSpell(id, on); else A.Combat.playerSpell(id, on); } // v3.245.0: con la aguja
    else A.Combat.playerUseItem(id, on);
  }
  /** Con el blanco marcado en la ficha (o el primero que se pueda). */
  function useSelected(overlay, kind, id) {
    const slot = overlay.querySelector(`[data-belt-slot="${CSS.escape(id)}"]`);
    if (!slot || slot.classList.contains('is-off')) return;
    const tg = overlay.querySelector('.cbt-tg.is-on:not([disabled])') || overlay.querySelector('.cbt-tg:not([disabled])');
    if (tg && tg.dataset.beltAlly) { use(kind, id, tg.dataset.beltAlly); return; }
    if (overlay.querySelector('[data-belt-go]:not([disabled])')) use(kind, id);
  }

  let keyHandler = null;
  function bind(kind) {
    return (overlay, payload) => {
      overlay.classList.add('is-belt');
      document.body.classList.add('belt-open');
      const bar = overlay.querySelector('.cbt-bar');
      function fitBelt() {
        if (!overlay.isConnected || !bar) return;
        const actions = document.querySelector('.combat-view.cb > .cb-actions');
        if (!actions) return;
        document.body.style.setProperty('--belt-height', Math.ceil(bar.getBoundingClientRect().height) + 'px');
        const gap = window.innerHeight - actions.getBoundingClientRect().bottom;
        overlay.style.paddingBottom = Math.max(0, Math.floor(gap)) + 'px';
      }
      fitBelt();
      // En inventarios largos, mantener visible la fila elegida sin mover la página.
      const selected = bar?.querySelector('.cbt-slot.is-sel');
      if (selected && bar.scrollHeight > bar.clientHeight) {
        const bottom = selected.getBoundingClientRect().bottom - bar.getBoundingClientRect().bottom;
        if (bottom > -6) bar.scrollTop += bottom + 6;
      }
      const observer = window.ResizeObserver && bar ? new ResizeObserver(fitBelt) : null;
      if (observer) observer.observe(bar);
      window.addEventListener('resize', fitBelt);
      // al apuntar a otro enemigo en la pelea, la ficha dice el nuevo blanco
      const offTarget = A.Bus && A.Bus.on ? A.Bus.on('combat:target-changed', () => {
        const aim = overlay.querySelector('.cbt-aim b');
        const cur = A.Combat.getTarget ? A.Combat.getTarget() : null;
        if (aim && cur) aim.textContent = cur.displayName;
      }) : null;
      const watch = () => {
        if (overlay.isConnected) { requestAnimationFrame(watch); return; }
        observer?.disconnect();
        window.removeEventListener('resize', fitBelt);
        if (offTarget) offTarget();
        if (!document.querySelector('.modal-overlay.is-belt')) {
          document.body.classList.remove('belt-open');
          document.body.style.removeProperty('--belt-height');
        }
      };
      requestAnimationFrame(watch);
      const modalId = kind === 'item' ? 'combat-item' : 'combat-spell';
      const selId = () => lastSel[kind];
      overlay.querySelectorAll('[data-belt-slot]').forEach((b) => b.addEventListener('click', () => {
        if (b.dataset.beltSlot === selId()) useSelected(overlay, kind, selId());
        else A.State.openModal(modalId, { sel: b.dataset.beltSlot });
      }));
      overlay.querySelectorAll('[data-belt-ally]').forEach((b) => b.addEventListener('click', () => use(kind, selId(), b.dataset.beltAlly)));
      const go = overlay.querySelector('[data-belt-go]');
      if (go) go.addEventListener('click', () => use(kind, selId()));
      // teclas: 1-9 elige, Enter usa, Esc cierra
      if (keyHandler) document.removeEventListener('keydown', keyHandler);
      keyHandler = (ev) => {
        if (!overlay.isConnected) { document.removeEventListener('keydown', keyHandler); keyHandler = null; return; }
        if (ev.ctrlKey || ev.altKey || ev.metaKey) return;
        if (ev.key === 'Escape') { ev.preventDefault(); A.State.closeModal(); return; }
        if (ev.key === 'Enter') { ev.preventDefault(); useSelected(overlay, kind, selId()); return; }
        if (/^[1-9]$/.test(ev.key)) {
          const b = overlay.querySelector(`[data-belt-key="${ev.key}"]`);
          if (b) { ev.preventDefault(); b.click(); }
        }
      };
      document.addEventListener('keydown', keyHandler);
    };
  }

  // ============================================================
  // v3.261.0, pedido de Anibal: "que los botones de hechizos y objetos se vean
  // como los de la mascota". Ya no es un cartel aparte: la barra de abajo de la
  // pelea cambia a los hechizos (u objetos) como botones grandes con nombre,
  // dibujo y lo que hacen, y a la derecha el botón con forma de flecha para
  // lanzar (o usar). Se elige igual que antes: un toque elige, el segundo (o
  // Enter, o la flecha) lo usa. Esc o "Volver" vuelve a los botones de siempre.
  // ============================================================
  // v3.300.0 (Anibal: "no me gusta que cambie de tamaño"): una sola fila, del mismo tamaño que Atacar, Hechizo...
  // (antes hasta 2 filas de 6 y la franja crecía). Si no entran, el último botón pasa de página.
  const perPage = () => (window.innerWidth < 1500 ? 4 : 6);
  const ui = { kind: null, page: 0, sel: { item: null, spell: null } };

  function openKind(kind) { ui.kind = kind; ui.page = 0; }
  function close() { ui.kind = null; }
  function cut(t, n) { t = String(t || ''); return t.length > n ? `${t.slice(0, n - 1).replace(/[ ,]+\S*$/, '')}…` : t; }

  /** A quién va lo elegido (texto para la flecha). */
  function goHint(x) {
    if (x.off) return x.offWhy || 'No se puede ahora';
    const d = x.d || {};
    if (x.kind === 'spell') {
      if (d.area) return d.maxTargets ? `A ${d.maxTargets} enemigos` : 'A todos los enemigos';
      if (x.enemyPick) { const t = A.Combat.getTarget ? A.Combat.getTarget() : null; return t ? `A ${t.displayName}` : 'Al enemigo marcado'; }
      if (d.partyHeal || d.partyBuff) return 'A todo tu grupo';
    }
    const list = M().needsAllyPick(x.kind, x.d) ? M().pickTargets(x.kind, x.d) : [];
    if (list.length) return 'Elegí a quién';
    return 'A vos';
  }

  function allyChips(x) {
    const list = M().needsAllyPick(x.kind, x.d) ? M().pickTargets(x.kind, x.d) : [];
    if (!list.length) return '';
    const revive = x.kind === 'item' && A.ItemFx && A.ItemFx.isRevive && A.ItemFx.isRevive(x.d);
    // v3.299.0: con el grupo de 10 (20 con las mascotas) las caritas van más chicas, en dos filas
    return `<span class="cbb-tgs ${list.length > 8 ? 'is-many' : ''}">${list.map((t) => {
      const isPet = t.kind === 'pet';
      const cur = Math.max(0, (isPet ? t.ref.health : t.ref.hp) || 0);
      const max = (isPet ? t.ref.maxHealth : t.ref.maxHp) || 1;
      const down = cur <= 0;
      const dis = x.off || (revive ? !down : down);
      // v3.298.0: la carita de cada uno (como en la barra de turnos) con su vida abajo
      let pic = '';
      try {
        const S = A.Sprites;
        const sh = S ? (isPet ? S.petHtml(t.ref, { size: 64 }) : S.heroFor(t.ref, { size: 64 })) : '';
        pic = A.TurnBar && A.TurnBar.face ? A.TurnBar.face(sh, 1.35) : '';
      } catch (e) { pic = ''; }
      const pct = Math.max(0, Math.min(100, Math.round((cur / max) * 100)));
      return `<button type="button" class="cbb-tg ${isPet ? 'is-pet' : 'is-hero'} ${down ? 'is-down' : ''}${ui.ally === t.on ? ' is-picked' : ''}" data-belt-ally="${esc(t.on)}" ${dis ? 'disabled' : ''} title="${esc(down ? `${t.self ? 'Vos' : t.name}: ${isPet ? 'inconsciente' : 'caído'}` : `${t.self ? 'Vos' : t.name}: ${cur}/${max} de vida`)}">
        <span class="cbb-tg-face">${pic}</span><b>${esc(t.self ? 'Vos' : t.name)}</b><i class="cbb-tg-hp"><s style="width:${pct}%"></s></i></button>`;
    }).join('')}</span>`;
  }

  /** La barra entera (va en lugar de los botones del héroe). */
  function html() {
    const kind = ui.kind;
    const list = kind === 'item' ? items() : spells();
    const title = kind === 'item' ? 'Objetos' : 'Hechizos';
    const left = A.Combat.itemsLeft ? A.Combat.itemsLeft() : 3;
    const meter = kind === 'item'
      ? `<span class="cbt-free" title="Pociones, comida, hierbas y pergaminos no gastan tu turno: hasta 3 por turno.">Sin gastar el turno ${[0, 1, 2].map((i) => `<i class="${i < left ? 'on' : ''}"></i>`).join('')} <b>${left} de 3</b></span>`
      : `<span class="cbt-mana">${ico('spell', 14)} Maná ${bar(p().mana, p().maxMana, 'is-mana')}</span>`;
    const back = `<button type="button" class="cbb-back" data-belt-close title="Volver a los botones de siempre (Esc)">‹ Volver</button>`;
    if (!list.length) {
      return `
      <section class="cb-actions cb-pet-orders cb-belt is-${kind} is-your-turn" data-sec="actions">
        <div class="cb-turn-line"><strong>${title} ${back}</strong><small>${kind === 'item' ? 'No tenés pociones, comida ni pergaminos a mano.' : 'No conocés hechizos todavía.'}</small></div>
      </section>`;
    }
    const sel = list.find((x) => x.id === ui.sel[kind]) || list.find((x) => !x.off) || list[0];
    ui.sel[kind] = sel.id;
    // páginas: si no entran, el último botón muestra los que siguen
    const PER = perPage();
    const pages = list.length <= PER ? [list] : [];
    if (!pages.length) for (let i = 0; i < list.length; i += PER - 1) pages.push(list.slice(i, i + PER - 1));
    if (ui.page >= pages.length) ui.page = 0;
    const shown = pages[ui.page];
    let k = 0;
    const btns = shown.map((x) => {
      k += 1;
      const key = k <= 9 ? k : '';
      const hint = x.off ? x.offWhy : cut(x.short || x.note, 24);
      return `
        <button type="button" class="combat-action-btn cb-btn cb-belt-slot r-${esc(x.rar || '')} ${x === sel ? 'is-primary' : ''} ${x.off ? 'is-off' : ''}" data-belt-slot="${esc(x.id)}" ${key ? `data-key="${key}"` : ''} aria-pressed="${x === sel}" title="${esc(`${x.name}${x.short ? `: ${x.short}` : ''}${x.note ? ` (${x.note})` : ''}${x.off && x.offWhy ? ` · ${x.offWhy}` : ''}`)}${key ? ` (tecla ${key})` : ''}">
          ${key ? `<span class="cb-key" aria-hidden="true">${key}</span>` : ''}
          <span class="cbb-n ${x.isMana ? 'is-mana' : ''}">${esc(x.count)}</span>
          <span class="cb-btn-icon">${x.icon(32)}</span>
          <span class="cb-btn-text">
            <span class="combat-action-label">${esc(x.name)}</span>
            <span class="cb-btn-hint">${esc(hint || ' ')}</span>
          </span>
        </button>`;
    });
    if (pages.length > 1) {
      btns.push(`
        <button type="button" class="combat-action-btn cb-btn cb-belt-more" data-belt-more title="Ver ${ui.page + 1 < pages.length ? 'los que siguen' : 'los primeros'}">
          <span class="cb-btn-icon"><b class="cbb-more">›</b></span>
          <span class="cb-btn-text"><span class="combat-action-label">Más</span><span class="cb-btn-hint">${ui.page + 1} de ${pages.length}</span></span>
        </button>`);
    }
    const rows = 1;
    const cols = Math.ceil(btns.length / rows);
    const chips = allyChips(sel);
    const what = sel.kind === 'spell' ? (sel.d.description || '') : (sel.sum || '');
    const line = `<span class="cbb-head"><strong>${title} ${back}</strong>${meter}</span>
      <span class="cbb-sel"><span class="cb-aim-name">${esc(sel.name)}</span>
      ${sel.short ? `<span class="cbb-big">${esc(sel.short)}</span>` : ''}</span>
      ${chips || `<small class="cbb-desc" title="${esc(what)}">${esc(sel.note)}</small>`}`;
    const verb = kind === 'item' ? 'Usar' : 'Lanzar';
    const go = `
      <button type="button" class="cb-pet-end cb-belt-go" data-belt-go ${sel.off || chips ? 'disabled' : ''} title="${esc(sel.off ? sel.offWhy : chips ? 'Tocá a quién en la lista de la izquierda' : `${verb} ${sel.name} (Enter)`)}">
        <span class="cb-pet-end-text">${verb}</span>
        <span class="cb-pet-end-hint">${sel.icon(16)} ${esc(cut(goHint(sel), 26))}</span>
      </button>`;
    return `
      <section class="cb-actions cb-pet-orders cb-belt has-slots is-${kind} is-your-turn" data-sec="actions">
        <div class="cb-turn-line">${line}</div>
        <div class="combat-action-row cb-action-row ${rows === 2 ? 'is-2rows' : ''}" style="--cbb-cols:${cols}">${btns.join('')}</div>
        ${go}
        ${A.DiceTray && A.DiceTray.slotsHtml ? A.DiceTray.slotsHtml() : ''}
      </section>`;
  }

  function useNow(kind, id, on) {
    // v3.283.0: con la cajita de dados, la barra sigue abierta mientras esperan (así podés cambiar de hechizo)
    if (kind === 'spell' && A.DexUI) { A.DexUI.castSpell(id, on, () => close()); return; }
    close();
    if (kind === 'spell') A.Combat.playerSpell(id, on);
    else A.Combat.playerUseItem(id, on);
  }
  function selected() {
    const list = ui.kind === 'item' ? items() : spells();
    return list.find((x) => x.id === ui.sel[ui.kind]) || null;
  }
  /** Usar lo elegido (si no hay que elegir a quién). */
  function useSelected() {
    const x = selected();
    if (!x || x.off) return false;
    if (M().needsAllyPick(x.kind, x.d)) return false;
    useNow(ui.kind, x.id);
    return true;
  }

  /** Clic dentro de la barra. Devuelve true si lo atendió. `rerender` redibuja la pelea. */
  function onClick(ev, mainEl, rerender) {
    if (!ui.kind) return false;
    const el = ev.target.closest ? ev.target.closest('[data-belt-slot],[data-belt-go],[data-belt-ally],[data-belt-close],[data-belt-more]') : null;
    if (!el || !mainEl.contains(el)) return false;
    if (el.disabled) return true;
    // v3.283.0: si los dados esperaban en la cajita y cambiás de hechizo (o volvés), se guardan
    const trayOff = () => { if (A.DiceTray && A.DiceTray.waiting()) A.DiceTray.close(true); };
    if (el.hasAttribute('data-belt-close')) { trayOff(); close(); rerender(); return true; }
    if (el.hasAttribute('data-belt-more')) { ui.page += 1; rerender(); return true; }
    if (el.hasAttribute('data-belt-go')) { useSelected(); return true; }
    if (el.dataset.beltAlly) { const x = selected(); if (x && !x.off) useNow(ui.kind, x.id, el.dataset.beltAlly); return true; }
    const id = el.dataset.beltSlot;
    if (id === ui.sel[ui.kind]) { if (!useSelected()) rerender(); }
    else { trayOff(); ui.sel[ui.kind] = id; rerender(); }
    return true;
  }
  /** Enter usa, Esc vuelve. */
  function onKey(ev, rerender) {
    if (!ui.kind) return false;
    if (ev.key === 'Escape') { ev.preventDefault(); close(); rerender(); return true; }
    if (ev.key === 'Enter') { ev.preventDefault(); useSelected(); return true; }
    return false;
  }

  A.BeltUI = { open: openKind, close, kind: () => ui.kind, html, onClick, onKey };

  A.ModalViews = A.ModalViews || {};
  A.ModalViews['combat-item'] = { render: (payload) => render('item', payload || {}), bind: bind('item') };
  A.ModalViews['combat-spell'] = { render: (payload) => render('spell', payload || {}), bind: bind('spell') };
})(window.Aventurs);
