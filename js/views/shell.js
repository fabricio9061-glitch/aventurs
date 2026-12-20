/* ============================================================
   Aventurs — View: Shell (v1.2.0)

   Cambios v1.2.0:
     - Tab "Inventario" eliminada del nav. La mochila vive completamente
       en el sidebar derecho (todos los slots según capacidad).
     - Si State.combat está activo, el main muestra Combat view en vez de
       lo que diga la tab activa.
     - Sidebar ya no tiene mini-grid de 10; ahora muestra el grid completo
       de la mochila (5..32 slots).
   ============================================================ */

(function (A) {
  'use strict';

  let rootEl = null;
  let mainEl = null;
  let sidebarEl = null;
  let leftEl = null;
  let leftShown = false;
  let lastWide = null;
  let wideHandler = null;
  let chroniclesEl = null;
  let mobStatusEl = null;
  let lastSidebar = '';   // v3.96: lo último que se dibujó en la ficha (para no rehacerla igual)
  let lastChron = '';     // v3.96: lo mismo en la barra de crónicas
  let lastPartyHead = ''; // v3.96: y en el botón del grupo
  let unsubscribers = [];

  function tabConfig() {
    return [
      { id: 'world', label: 'Mundo', view: 'World' },
    ];
  }

  function render() {
    if (!rootEl) return;
    const tabs = tabConfig();
    const activeTab = A.State.ui.activeTab || 'world';
    let validTab = activeTab;
    if (!tabs.find((t) => t.id === activeTab)) {
      validTab = 'world';
      A.State.ui.activeTab = 'world';
    }

    lastSidebar = ''; lastChron = ''; lastPartyHead = ''; // v3.96: todo se arma de nuevo
    rootEl.innerHTML = `
      <div class="game-shell">
        <header class="shell-header">
          <div class="shell-brand">
            <span class="brand-icon">${A.UI ? A.UI.icon('swords', 26) : ''}</span>
            <span class="brand-name">Aventurs</span>
            <span class="version-pill" title="Versión del juego">v3.293.0</span>
          </div>
          ${tabs.length > 1 ? `
            <nav class="shell-nav">
              ${tabs.map((t) => `
                <button class="nav-tab ${t.id === validTab ? 'is-active' : ''}" data-tab="${t.id}">
                  ${A.Utils.escapeHtml(t.label)}
                </button>
              `).join('')}
            </nav>
          ` : `<div class="shell-nav-spacer"></div>`}
          <div class="shell-actions">
            ${A.Sound && A.Sound.button ? `<span class="head-sound-slot">${A.Sound.button(20, 'head-btn head-sound')}${voiceHeadBtn()}</span>` : voiceHeadBtn()}
            <span class="pt-head-slot" id="pt-head-slot">${A.Views.Party ? A.Views.Party.headerButton() : ''}</span>
            <button class="btn-ghost head-btn" data-action="bestiary" title="Las criaturas que descubriste">${A.UI ? A.UI.icon('skulls', 18) : ''}<span>Bestiario</span></button>
            ${canEdit() ? `<button class="btn-ghost head-btn head-editor" data-action="editor" title="Editor del mundo">${A.UI ? A.UI.icon('pencil', 18) : ''}<span>Editor</span></button>` : ''}
            <button class="btn-ghost head-btn head-menu" data-action="menu" title="Menú">${A.UI ? A.UI.icon('menu', 18) : ''}<span>Menú</span></button>
          </div>
        </header>

        <div class="shell-body">
          <aside class="shell-leftbar" id="shell-leftbar"></aside>
          <main class="shell-main" id="shell-main">
            <div class="mob-status" id="mob-status"></div>
            <aside class="shell-chronicles" id="shell-chronicles"></aside>
            <div class="shell-main-content" id="shell-main-content"></div>
          </main>
          <aside class="shell-sidebar" id="shell-sidebar"></aside>
        </div>

      </div>
    `;

    mainEl = rootEl.querySelector('#shell-main-content');
    mobStatusEl = rootEl.querySelector('#mob-status');
    sidebarEl = rootEl.querySelector('#shell-sidebar');
    leftEl = rootEl.querySelector('#shell-leftbar');
    chroniclesEl = rootEl.querySelector('#shell-chronicles');

    bindEvents();
    bindMasterClicks();
    // v3.19.4: al cruzar el ancho de la columna izquierda, se vuelve a armar la barra
    lastWide = wideKey();
    if (!wideHandler) { wideHandler = () => { const w = wideKey(); if (w !== lastWide) { lastWide = w; renderSidebar(); } }; window.addEventListener('resize', wideHandler); }
    renderSidebar();
    renderChroniclesPanel();
    renderActiveView();
    watchFit();
  }

  /*
   * v3.48: nada de scroll en la PC. Las columnas miden lo que tienen adentro y, si
   * igual no entra (ventana chica, muchas cosas), lo achican con zoom lo justo
   * para que entre. Mira cuando cambia algo adentro o el tamaño de la ventana.
   */
  let fitObs = null;
  let fitRaf = 0;
  const FIT_MIN = 0.62;
  function fitOne(box, content) {
    if (!box || !content) return;
    if (content.style.zoom) content.style.zoom = '';
    content.removeAttribute('data-fit-zoom');
    const have = box.clientHeight - (parseFloat(getComputedStyle(box).paddingBottom) || 0) - (parseFloat(getComputedStyle(box).paddingTop) || 0);
    if (have <= 40) return;
    let need = content.scrollHeight;
    if (need <= have + 1) return;
    let z = Math.max(FIT_MIN, have / need);
    content.style.zoom = String(z);
    content.setAttribute('data-fit-zoom', '');
    // al achicar, el ancho crece y lo de adentro se acomoda: una segunda pasada afina
    const real = content.getBoundingClientRect().height;
    if (real > have + 1 && z > FIT_MIN) {
      z = Math.max(FIT_MIN, z * (have / real));
      content.style.zoom = String(z.toFixed(3));
    }
  }
  function fitScreen() {
    fitRaf = 0;
    if (!rootEl || !rootEl.isConnected) return;
    const shell = rootEl.querySelector('.game-shell');
    if (!shell || window.innerWidth <= 900) {
      rootEl.querySelectorAll('[data-fit-zoom]').forEach((el) => { el.style.zoom = ''; el.removeAttribute('data-fit-zoom'); });
      return;
    }
    if (fitObs) fitObs.disconnect();
    if (sidebarEl) fitOne(sidebarEl, sidebarEl.firstElementChild);
    if (leftEl) fitOne(leftEl, leftEl.firstElementChild);
    if (mainEl) {
      const first = mainEl.firstElementChild;
      if (first && first.classList.contains('world2')) {
        // v3.86.1: primero la ficha del jefe (al achicarse deja lugar) y después el panel de abajo
        const lair = mainEl.querySelector('.lair-card');
        if (lair) fitOne(lair, lair.querySelector('.lair-info'));
        mainEl.querySelectorAll('.ztabs-body').forEach((b) => fitOne(b, b.firstElementChild));
      } else if (first && !rootEl.querySelector('.shell-body.is-map')) {
        fitOne(mainEl, first);
      }
    }
    if (fitObs) fitObs.observe(rootEl, { childList: true, subtree: true });
  }
  function queueFit() { if (!fitRaf) fitRaf = requestAnimationFrame(fitScreen); }
  function watchFit() {
    if (!fitObs && typeof MutationObserver !== 'undefined') {
      fitObs = new MutationObserver(queueFit);
      window.addEventListener('resize', queueFit);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(queueFit);
    }
    queueFit();
  }

  /** v3.36.1: el parlante del narrador también arriba, al lado de la nota. */
  function voiceHeadBtn() {
    if (!A.Voice || !A.Voice.supported || !A.Voice.supported()) return '';
    const on = A.Voice.isOn();
    const t = on ? 'Apagar la voz del narrador' : 'Que el narrador lea en voz alta';
    return `<button type="button" class="btn-ghost head-btn head-sound head-voice ${on ? 'is-on' : ''}" data-voice-toggle data-size="20" title="${t}" aria-label="${t}" aria-pressed="${on ? 'true' : 'false'}">${A.UI ? A.UI.icon(on ? 'voice' : 'mute', 20) : ''}</button>`;
  }

  /** v3.0: el editor es solo de la cuenta del dueño (ver js/core/accounts.js). */
  function canEdit() { return !!(A.Views.Editor && (!A.Accounts || !A.Accounts.canEdit || A.Accounts.canEdit())); }

  /** v3.21.6: abre el mapa con la zona de tu maestro elegida. */
  function findMaster() {
    const p = A.State.player;
    const mw = p && A.Schools && A.Schools.whereMaster ? A.Schools.whereMaster(p.raceId) : null;
    if (!mw || !mw.region) return;
    if (A.State.combat || A.State.traveling) { if (A.Views.Party && A.Views.Party.toast) A.Views.Party.toast(`${mw.fem ? 'Tu maestra' : 'Tu maestro'}, ${mw.npc.name}, vive en ${mw.region.name}.`); return; }
    if (A.State.ui.openModal && A.State.closeModal) A.State.closeModal();
    A.State.ui.mapFocus = mw.region.id;
    A.State.ui.showMap = true;
    A.Bus.emit('view:changed');
  }

  // v3.21.6: cualquier botón "Ver en el mapa" de tu maestro (hechizos, diario)
  let masterClickBound = false;
  function bindMasterClicks() {
    if (masterClickBound) return;
    masterClickBound = true;
    document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-find-master]')) findMaster(); });
  }


  /** v3.0: el botón del grupo (con su puntito) se redibuja solo. */
  function renderPartyHead() {
    const slot = rootEl && rootEl.querySelector('#pt-head-slot');
    if (!slot || !A.Views.Party) return;
    const html = A.Views.Party.headerButton();
    if (html === lastPartyHead && slot.firstElementChild) return; // v3.96: igual que antes
    lastPartyHead = html;
    slot.innerHTML = html;
    slot.querySelectorAll('[data-action]').forEach((btn) => btn.addEventListener('click', () => handleAction(btn.dataset.action)));
  }

  /** v3.21.6: dónde vive tu maestro (te lleva al mapa). */
  function masterChip(p) {
    const mw = A.Schools && A.Schools.whereMaster ? A.Schools.whereMaster(p.raceId) : null;
    if (!mw || !mw.region) return '';
    const who = mw.fem ? 'Tu maestra' : 'Tu maestro';
    return `<button class="char-master" data-action="find-master" title="${A.Utils.escapeHtml(`${who}: ${mw.npc.name}, en ${mw.region.name}. Tocá para verlo en el mapa.`)}">${A.UI ? A.UI.icon('pin', 14) : ''}<span>${who}: ${A.Utils.escapeHtml(mw.region.name)}</span></button>`;
  }

  /** v1.9.2: la pasiva de la raza, con su ícono y la explicación al pasar el mouse. */
  function passiveLine(p) {
    const info = A.Passives ? A.Passives.info(p) : null;
    if (!info) return '';
    const ico = A.ItemSprites ? A.ItemSprites.icon(info.icon, { size: 16, cls: 'px-soft' }) : '';
    return `<div class="char-passive" title="${A.Utils.escapeHtml(info.text)}">${ico}<span>${A.Utils.escapeHtml(info.name)}</span></div>`;
  }

  /** v3.21.4: la experiencia, finita, abajo de todo en la franja del celular. */
  function xpBar(p) {
    const lo = xpForLevel(p.level), hi = xpForLevel(p.level + 1);
    const span = Math.max(1, hi - lo), cur = Math.max(0, p.xp - lo);
    return `<span class="mob-xp" title="Experiencia: ${cur} de ${span}"><span style="width:${pct(cur, span)}%"></span></span>`;
  }

  /** v2.0: en el celular, una franja con lo esencial arriba de todo (la ficha completa queda abajo). */
  function renderMobStatus(p) {
    return; // v3.21.4: arriba va la cabecera de la ficha (ver renderSidebar)
    // eslint-disable-next-line no-unreachable
    if (!mobStatusEl || !p) return;
    const bar = (cls, cur, max) => `<span class="mob-bar ${cls}"><span style="width:${pct(cur, max)}%"></span></span>`;
    mobStatusEl.innerHTML = `
      <span class="mob-hero">${A.Sprites ? A.Sprites.heroFor(p, { size: 36 }) : ''}</span>
      <span class="mob-main">
        <span class="mob-name">${A.Utils.escapeHtml(p.name)} <span class="dim">· Nv ${p.level}</span></span>
        <span class="mob-bars">
          <span class="mob-stat">${A.UI ? A.UI.icon('heart', 14) : ''}<b class="num">${p.hp}/${p.maxHp}</b>${bar('is-hp', p.hp, p.maxHp)}</span>
          ${p.hasMagic ? `<span class="mob-stat">${A.UI ? A.UI.icon('spell', 14) : ''}<b class="num">${p.mana}/${p.maxMana}</b>${bar('is-mana', p.mana, p.maxMana)}</span>` : ''}
          <span class="mob-stat">${A.UI ? A.UI.icon('food', 14) : ''}<b class="num">${p.food || 0}</b></span>
        </span>
        ${xpBar(p)}
      </span>
      <span class="mob-coins">${A.Currency.walletHtml ? A.Currency.walletHtml(14) : ''}</span>
    `;
  }

  // ============================================================
  // v2.1: ficha del personaje (barra lateral rediseñada)
  //   cabecera oscura con retrato, nivel y experiencia
  //   barras de vida, maná y comida
  //   mascota (si hay), atributos con ícono, equipo en 3 casillas,
  //   mochila con el dinero y, al final, las misiones
  // ============================================================

  const RARITY_CLS = { common: '', uncommon: 'is-uncommon', rare: 'is-rare', epic: 'is-epic', legendary: 'is-legendary' };

  function ic(name, size, cls) { return A.UI ? A.UI.icon(name, size, cls) : ''; }
  function escH(v) { return A.Utils.escapeHtml(String(v == null ? '' : v)); }

  function hudBar(cls, iconName, label, cur, max, extra) {
    return `
      <div class="sb-bar ${cls}" title="${escH(label)} ${cur}/${max}">
        <span class="sb-bar-icon">${ic(iconName, 18)}</span>
        <span class="sb-bar-track"><span class="sb-bar-fill" style="width:${pct(cur, max)}%"></span></span>
        <span class="sb-bar-val num">${cur}<span class="sb-bar-max">/${max}</span></span>
        ${extra || ''}
      </div>`;
  }

  /** v3.2: en grupo, vida, maná y comida van finitas arriba de todo (como la experiencia). */
  function thinBar(cls, iconName, label, cur, max, tag) {
    return `
          <div class="sb-vital ${cls}" title="${escH(label)} ${cur}/${max}">
            <span class="sb-vital-ic">${ic(iconName, 12)}</span>
            <span class="sb-vital-track"><span style="width:${pct(cur, max)}%"></span></span>
            <span class="sb-vital-text num">${cur}<i>/${max}</i>${tag || ''}</span>
          </div>`;
  }

  /** v3.20: mod > 0, el número está subido (verde); mod < 0, bajado (rojo). */
  function statChip(iconName, label, value, title, mod, why) {
    const n = Number(mod) || 0;
    const tip = `${title || label}${n ? `. Ahora ${n > 0 ? 'sube' : 'baja'} ${n > 0 ? '+' : ''}${n}${why ? ` (${why})` : ''}.` : why ? `. Suma ${why}.` : ''}`; // v3.31.1
    return `<div class="sb-stat ${n < 0 ? 'is-down' : n > 0 ? 'is-up' : ''}" title="${escH(tip)}">${ic(iconName, 18)}<span class="sb-stat-val num">${escH(value)}</span><span class="sb-stat-label">${escH(label)}</span></div>`;
  }

  /** v3.1: lo que suma cada estadística al explorar (Fuerza, Agilidad...). */
  function exploreSheet(p) {
    if (!A.Explore || !A.Explore.sheet) return '';
    const list = A.Explore.sheet(p);
    const sign = (v) => (v > 0 ? `+${v}` : `${v}`);
    return `
          <section class="sb-sec sb-sec-explore">
            <h3 class="sb-title"><span>Al explorar</span><span class="sb-title-note">se suma al dado</span></h3>
            <div class="sb-xstats">
              ${list.map((x) => `<div class="sb-xstat ${x.down ? 'is-down' : ''}" title="${escH(`${x.label}: ${x.hint} Se suma al dado de 20 cuando una escena pide ${x.label}.${x.down ? ' Con hambre fuerte, baja.' : ''}`)}">${ic(x.icon, 14)}<span class="sb-xstat-val num">${sign(x.value)}</span><span class="sb-xstat-label">${escH(x.label)}</span></div>`).join('')}
            </div>
          </section>`;
  }

  /** v2.4: la velocidad cuenta el peso de arma y armadura. */
  function speedTitle(p, st) {
    const base = 'Velocidad: el más rápido actúa primero, y te ayuda a huir.';
    if (!st) return base;
    if (st.weightPenalty > 0) return `${base} Tu equipo pesa ${st.weight}: por pasar de ${A.Balance.FREE_WEIGHT || 4} perdés ${st.weightPenalty} de velocidad.`;
    return `${base} Tu equipo pesa ${st.weight} (hasta ${A.Balance.FREE_WEIGHT || 4} no frena).`;
  }

  /** v2.4: número corto de un accesorio para la etiqueta de la esquina. */
  function accBadge(item) {
    const a = (item && item.acc) || {};
    const pc = (x) => `${Math.round(x * 100)}%`;
    if (a.precision) return `+${a.precision}`;
    if (a.damage) return `+${a.damage}`;
    if (a.armor) return `+${a.armor}`;
    if (a.defense) return `+${a.defense}`;
    if (a.speed) return `+${a.speed}`;
    if (a.mana) return `+${a.mana}`;
    if (a.regen) return `+${a.regen}`;
    if (a.crit) return `${20 - a.crit}+`;
    for (const k of ['xp', 'gold', 'drops', 'thorns', 'lifesteal', 'double', 'counter', 'heal']) if (a[k]) return pc(a[k]);
    return '';
  }

  function renderSidebar() {
    if (!sidebarEl) return;
    const p = A.State.player;
    if (!p) { sidebarEl.innerHTML = ''; lastSidebar = ''; return; }
    renderMobStatus(p);

    const race = A.Data.getById('races', p.raceId);
    const weapon = p.equipment.weapon ? A.Data.getById('weapons', p.equipment.weapon) : null;
    const armor = p.equipment.armor ? A.Data.getById('armors', p.equipment.armor) : null;
    const accessory = p.equipment.accessory ? A.Data.getById('items', p.equipment.accessory) : null;
    const xpPrev = xpForLevel(p.level);
    const xpNext = xpForLevel(p.level + 1);
    const xpIn = Math.max(0, p.xp - xpPrev);
    const xpSpan = Math.max(1, xpNext - xpPrev);
    const maxLevel = A.Progression && p.level >= A.Progression.MAX_LEVEL;
    const bag = A.Data.getById('bags', p.bagId) || A.Data.getById('bags', 'bag_starter');
    const st = A.Balance && A.Balance.playerCombatStats ? A.Balance.playerCombatStats(p) : null;
    const type = A.Balance && A.Balance.classOf ? A.Balance.classOf(p) : 'hybrid';
    const hunger = A.Survival ? A.Survival.getStatus() : null;
    const regen = A.Balance && A.Balance.manaRegenOf ? A.Balance.manaRegenOf(p) : { turn: 0, win: 0 };
    const onHit = A.Balance && A.Balance.manaOnHit ? A.Balance.manaOnHit(p) : 0;
    const manaHint = !p.hasMagic ? '' : regen.turn > 0
      ? `Recuperás ${A.Balance.regenLabel(regen.turn)} de maná por turno${regen.turn % 1 ? ' (en promedio)' : ''} y ${Math.round(regen.win * 100)}% al ganar una pelea.`
      : onHit > 0
        ? `Cada golpe con arma que acierta te da ${onHit} de maná. Si no, pociones de maná o dormir.`
        : 'Tu maná no vuelve solo: pociones de maná o dormir.';

    // v3.2: en grupo las barras propias van finitas en la cabecera y los compañeros, en filas
    const compact = !!(A.Views.Party && A.Views.Party.hasMates && A.Views.Party.hasMates());
    const hpLabel = 'Vida';
    const manaLabel = `Maná. ${manaHint}`;
    const foodLabel = `Comida${hunger ? ` (${hunger.label})` : ''}.${A.Survival && A.Survival.describeDiet ? ` ${A.Survival.describeDiet(p)}` : ''}`;
    const hungryTag = hunger && ['hungry', 'weak', 'starving'].includes(hunger.id);

    // v3.19.4: en pantallas anchas la mascota y el grupo van en una columna a la izquierda
    const partyHtml = A.Views.Party && A.Views.Party.sidebar ? A.Views.Party.sidebar() : (A.Views.Party ? A.Views.Party.allyCard() : '');
    const look = A.Oficios ? A.Oficios.lookOf(p) : { frame: null, title: null }; // v3.20: marco y título
    const leftHtml = `${partyHtml || ''}${p.pet ? renderPetSidebar(p.pet) : ''}`;
    const useLeft = !!leftHtml.trim() && leftWide();
    leftShown = useLeft;
    const leftMarkup = useLeft ? `<div class="sb sb-left ${compact ? 'is-party' : ''}"><div class="sb-body">${leftHtml}</div></div>` : '';
    if (leftEl) {
      const body = leftEl.parentElement;
      if (body) body.classList.toggle('has-left', useLeft);
    }

    // v3.99.0: ficha "medallón" (boceto A que eligió Anibal): toda oscura y de una pieza. Arriba tu nombre;
    // tu personaje en un pedestal con el equipo engarzado alrededor y el nivel debajo; tu habilidad y las barras;
    // los números; la mochila. "Tu maestro" ya no va acá: lo marca el mapa.
    const sideMarkup = `
      <div class="sb fc fm ${compact ? 'is-party' : ''}">
        <div class="sb-body">
          ${useLeft ? '' : leftHtml}

          <header class="sb-head fm-head sb-type-${type}">
            <div class="fm-name">
              <div class="sb-name">${escH(p.name)}</div>
              <div class="sb-sub">${escH(race ? race.name : '')}${look.title ? ` · <i class="sb-cos-title">${escH(look.title.text)}</i>` : ''}</div>
            </div>
            <div class="sb-head-btns">
              ${p.hasMagic ? `<button class="sb-magic" data-action="open-magic" title="Tus hechizos">${ic('spell', 18)}</button>` : (A.Techniques && A.Techniques.of(p) ? `<button class="sb-magic" data-action="open-magic" title="Tus técnicas">${ic('swords', 18)}</button>` : '')}
              <button class="sb-xbtn" data-action="open-explore" title="Tus números al explorar (Fuerza, Agilidad, Ingenio...)">${ic('d20', 16)}</button>
            </div>
          </header>

          <section class="fm-doll" data-race="${escH(p.raceId)}" aria-label="Equipo">
            <div class="fc-col">
              ${equipTile('Arma', weapon, 'weapon')}
              ${equipTile('Accesorio', accessory, 'accessory')}
            </div>
            <div class="fm-pedestal ${look.frame ? `lk-${look.frame.id}` : ''}" ${look.frame ? `title="${escH(look.frame.name)}"` : ''}>
              <span class="fm-glow"></span>
              ${A.Sprites ? A.Sprites.heroFor(p, { size: 154 }) : ''}
              <span class="fc-level" title="Nivel ${p.level}"><small>Nivel</small>${p.level}</span>
            </div>
            <div class="fc-col is-right">
              ${equipTile('Armadura', armor, 'armor')}
              ${equipTile('Mochila', bag, 'bag')}
            </div>
          </section>

          <div class="fm-vitals">
            <div class="sb-chips">${passiveLine(p)}</div>
            <div class="sb-vitals">
              ${thinBar('is-hp', 'heart', hpLabel, p.hp, p.maxHp)}
              ${p.hasMagic ? thinBar('is-mana', 'spell', manaLabel, p.mana, p.maxMana, regen.turn > 0 ? `<em class="sb-vital-regen" title="${escH(manaHint)}">+${A.Balance.regenLabel(regen.turn)}</em>` : '') : ''}
              ${thinBar(`is-food ${hunger ? 'hunger-' + hunger.id : ''}`, 'food', foodLabel, p.food || 0, p.maxFood || 20, hungryTag ? `<em class="sb-vital-warn">${escH(hunger.label)}</em>` : '')}
              <div class="sb-vital is-xp" title="Experiencia: ${p.xp} de ${xpNext}">
                <span class="sb-vital-ic">${ic('xp', 12)}</span>
                <span class="sb-vital-track"><span style="width:${maxLevel ? 100 : pct(xpIn, xpSpan)}%"></span></span>
                <span class="sb-vital-text num">${maxLevel ? 'Nivel máximo' : `${xpIn}<i>/${xpSpan} XP</i>`}</span>
              </div>
            </div>
            ${lingerRow(p, false)}
          </div>

          <section class="sb-sec">
            <h3 class="sb-title"><span>Tus números</span><button class="sb-title-link" data-action="rules" title="Qué es cada número">${ic('question', 12)}<span>¿Qué es cada uno?</span></button></h3>
            <div class="sb-stats fc-stats">
              ${st ? statChip('target', 'Precisión', `${st.attack >= 0 ? '+' : ''}${st.attack}`, 'Precisión: se suma al dado de 20 cuando atacás', st.mods && st.mods.precision, modWhy(st, 'precision')) : ''}
              ${statChip('swords', 'Daño', formatDamageDisplay(weapon, p.stats.damage), 'Daño: la vida que le sacás al enemigo cuando acertás (tu arma más tus bonus)', st && st.mods && st.mods.damage, st && modWhy(st, 'damage'))}
              ${st ? statChip('d20', 'Defensa', st.defense, 'Defensa: lo que un enemigo tiene que sacar (dado de 20 más su precisión) para pegarte', st.mods && st.mods.defense, modWhy(st, 'defense')) : ''}
              ${statChip('shield', 'Armadura', st ? st.armor : (p.stats.armor || 0), 'Armadura: se resta a cada golpe que recibís', st && st.mods && st.mods.armor, st && modWhy(st, 'armor'))}
              ${statChip('boot', 'Velocidad', st ? st.speed : p.stats.speed, speedTitle(p, st), st && st.mods ? st.mods.speed : 0, st && modWhy(st, 'speed'))}
              ${p.hasMagic && st ? statChip('arcane', 'Magia', `+${st.spellPower || 0}`, 'Magia: se suma al daño de tus hechizos', st.mods && st.mods.spell, modWhy(st, 'spell')) : ''}
            </div>
          </section>
          ${classNote(p, weapon)}

          ${renderBag(bag)}
        </div>
      </div>
    `;

    // v3.96: si la ficha quedó igual, no se toca (antes se rehacía entera con cada
    // aviso, y en grupo eso pasaba cada vez que el otro hacía cualquier cosa)
    const key = `${wideKey()}\n${leftMarkup}\n${sideMarkup}`;
    if (key === lastSidebar && sidebarEl.firstElementChild && (!leftEl || !!leftEl.firstElementChild === !!leftMarkup)) return;
    lastSidebar = key;
    if (leftEl) leftEl.innerHTML = leftMarkup;
    sidebarEl.innerHTML = sideMarkup;

    bindSidebarEvents();
    // v3.21.4: en el celular, la cabecera grande de la ficha (retrato, barras, XP) va arriba
    if (mobStatusEl) {
      mobStatusEl.innerHTML = '';
      const head = phone() && sidebarEl.querySelector('.sb-head');
      if (head) { const w = document.createElement('div'); w.className = 'sb sb-mobtop'; w.appendChild(head); mobStatusEl.appendChild(w); }
      // v3.35: y tu grupo justo abajo (con quién vas y los botones de juntarse/separarse)
      const party = phone() && sidebarEl.querySelector('.sb-party');
      if (party) { const w = document.createElement('div'); w.className = 'sb sb-mobparty'; w.appendChild(party); mobStatusEl.appendChild(w); }
    }
  }

  // ============================================================
  // v3.52.0: lo malo que te quedó de la última pelea (veneno, sangrado, aturdido...).
  // Sigue con los turnos que le quedaban hasta la próxima pelea, salvo que lo cures.
  // Con un clic usás lo que lo cura (si lo tenés en la mochila).
  // ============================================================
  function lingerList(u) {
    const L = (A.Balance && A.Balance.LINGER) || [];
    return ((u && u.effects) || []).filter((e) => L.includes(e.type) && (e.turns || 0) > 0);
  }
  /** El objeto de tu mochila que saca ese efecto: primero el que cura solo eso, después los que limpian todo. */
  function cureFor(type) {
    const p = A.State.player;
    if (!p || !p.inventory) return null;
    let best = null;
    let rank = 9;
    for (const s of p.inventory) {
      const it = A.Data.getById('items', s.itemId);
      const ef = it && it.effect;
      if (!ef || (A.ItemFx && A.ItemFx.combatOnly && A.ItemFx.combatOnly(it))) continue;
      const r = ef.type === 'cure' && ef.status === type ? 0 : ef.type === 'cleanse' ? 1 : ef.type === 'restore' ? 2 : 9;
      if (r < rank || (r === rank && best && (it.value || 0) < (best.value || 0))) { best = it; rank = r; }
    }
    return rank < 9 ? best : null;
  }
  const CURE_HINT = { poison: 'un antídoto o una poción purificadora', bleed: 'una venda limpia o una poción purificadora' };
  function lingerRow(u, isPet) {
    const list = lingerList(u);
    if (!list.length) return '';
    const chips = list.map((ef) => {
      const ch = A.ItemFx ? A.ItemFx.chip(ef) : { icon: ef.type, label: ef.type, cls: ef.type };
      const n = ef.turns;
      const st = ef.stacks > 1 ? ` x${ef.stacks}` : '';
      const cure = cureFor(ef.type);
      const hint = CURE_HINT[ef.type] || 'una poción purificadora';
      const left = `Te queda${n === 1 ? '' : 'n'} ${n} turno${n === 1 ? '' : 's'}: ${isPet ? 'le' : 'te'} sigue en la próxima pelea.`;
      const title = `${ch.label}${st}. ${left} ${cure ? `Clic para usar ${cure.name}.` : `Se cura con ${hint} (en las tiendas).`}`;
      return `<button class="sb-fx effect-${escH(ch.cls || ef.type)} ${cure ? 'can-cure' : ''}" ${cure ? `data-cure-item="${escH(cure.id)}"` : 'disabled'} title="${escH(title)}">${(A.IconosB && A.IconosB.effect(ef, 14)) || ic(ch.icon, 14, 'px-soft')}<span>${escH(String(ch.label).replace(/ \(.*$/, ''))}${st}</span><b class="num">${n}</b></button>`;
    }).join('');
    return `<div class="sb-fxrow ${isPet ? 'is-pet' : ''}" title="Lo malo que te quedó de la última pelea"><span class="sb-fx-head">${ic('warning', 12)}${isPet ? 'Le quedó' : 'Te quedó'}</span>${chips}</div>`;
  }

  // v3.17: lo que te da tu mascota, en palabras cortas (el texto largo va al pasar el mouse)
  const BOND_SHORT = { precision: 'precisión', defense: 'defensa', armor: 'armadura', damage: 'daño', speed: 'velocidad', spell: 'magia', regen: 'vida por ronda' };
  function petBondChip(p, pet) {
    const b = A.Tame && A.Tame.ownerBond ? A.Tame.ownerBond(p) : null;
    if (!b) return '';
    if (b.off) return `<span class="sb-pet-chip is-off" title="${escH(b.off)}">${ic('warning', 12)}<span>${pet.health <= 0 ? 'Inconsciente' : 'Tiene hambre'}</span></span>`;
    const bits = Object.keys(BOND_SHORT).filter((k) => b[k]).map((k) => `+${b[k]} ${BOND_SHORT[k]}`);
    if (b.coins) bits.push(`+${Math.round(b.coins * 100)}% monedas`);
    if (bits.length) return `<span class="sb-pet-chip" title="${escH(b.text)}">${ic('paw', 12)}<span>${escH(bits.join(' · '))}</span></span>`;
    if (pet.species === 'lobo') return `<span class="sb-pet-chip" title="En la pelea aúlla: vos y tu grupo pegan con +1 de precisión y daño.">${ic('paw', 12)}<span>Aúlla: +1 precisión y daño</span></span>`;
    return '';
  }

  function petBar(cls, iconName, label, cur, max) {
    return `<div class="sb-pv ${cls}" title="${escH(label)} ${cur}/${max}"><span class="sb-pv-ic">${ic(iconName, 12)}</span><span class="sb-pv-track"><span style="width:${pct(cur, max)}%"></span></span><span class="sb-pv-text num">${cur}<i>/${max}</i></span></div>`;
  }

  /** Mascota (v3.19.5): el nivel en el medallón, la experiencia abajo de vida y comida, barras y botones. */
  function renderPetSidebar(pet) {
    const lvl = pet.level || 1;
    const xp = pet.xp || 0;
    const xpNeeded = pet.xpNeeded || (lvl * 30);
    const isKO = pet.health <= 0;
    const food = pet.food != null ? pet.food : 10;
    const maxFood = pet.maxFood || 10;
    const diet = A.Tame && A.Tame.dietInfo ? A.Tame.dietInfo(pet) : null;
    const hungry = food <= 0;
    const species = A.Data.getById('enemies', pet.species);
    const speciesName = species && species.name !== pet.name ? species.name : '';
    return `
      <section class="pet-card ${isKO ? 'is-ko' : ''} ${hungry && !isKO ? 'is-hungry' : ''}">
        <div class="pc-main">
          <span class="pc-medal"><span class="pc-sprite" title="${escH(pet.name)}, nivel ${lvl}">${A.Sprites ? A.Sprites.petHtml(pet, { size: 44 }) : ''}</span><i class="pc-lv" title="Nivel ${lvl}"><small>Nv</small>${lvl}</i></span>
          <div class="pc-info">
            <div class="pc-name"><span>${escH(pet.name)}</span>${speciesName ? `<small>${escH(speciesName)}</small>` : ''}${A.Tame && A.Tame.rarityOf ? `<em class="rarity-tag pc-rar rarity-${escH(A.Tame.rarityOf(pet))}" title="Rareza: cuanto más rara, más vida y daño">${escH(A.Tame.rarityLabel(pet))}</em>` : ''}</div>
            ${petBondChip(A.State.player, pet)}
          </div>
          <button class="sb-pet-btn pc-release" data-pet-action="release" title="Liberarla (para poder domar otra)">${ic('close', 10)}</button>
        </div>
        <div class="pc-foot">
          <div class="pc-vitals">
            ${petBar('is-hp', 'heart', isKO ? 'Inconsciente. Vida' : 'Vida', pet.health, pet.maxHealth)}
            ${petBar('is-food', 'food', `Comida${diet ? ` (come ${diet.eats})` : ''}${A.Tame && A.Tame.sizeLabel ? ` · criatura ${A.Tame.sizeLabel(pet)}: aguanta ${maxFood}` : ''}`, food, maxFood)}
            <div class="sb-pv is-xp" title="Experiencia de ${escH(pet.name)}: ${xp} de ${xpNeeded} para subir al nivel ${lvl + 1}"><span class="sb-pv-ic">${ic('xp', 12)}</span><span class="sb-pv-track pc-xp-track"><span style="width:${pct(xp, xpNeeded)}%"></span></span><span class="sb-pv-text num">${xp}<i>/${xpNeeded}</i></span></div>
          </div>
          <div class="pc-actions">
            <button class="sb-pet-btn" data-pet-action="heal" title="${isKO ? 'Despertarla con una hierba de la vida (las pociones no la despiertan)' : 'Curarla con una poción'}">${ic(isKO ? 'herb' : 'potion', 16)}</button>
            <button class="sb-pet-btn ${hungry && !isKO ? 'is-alert' : ''}" data-pet-action="feed" title="Darle de comer${diet ? ` (come ${escH(diet.eats)})` : ''}" ${isKO ? 'disabled' : ''}>${ic('food', 16)}</button>
          </div>
        </div>
        ${lingerRow(pet, true)}
      </section>
    `;
  }

  function equipTile(label, equipped, slotName) {
    if (!equipped) {
      return `<div class="fc-eq is-empty" title="${label}: nada puesto"><span class="fc-eq-sprite"></span><span class="fc-eq-slot">${label}</span><span class="fc-eq-name">Nada</span></div>`;
    }
    let stat = '';
    if (slotName === 'weapon') stat = `${equipped.damage}`;
    else if (slotName === 'armor') stat = `+${equipped.defense}`;
    else if (slotName === 'accessory') stat = accBadge(equipped);
    else if (slotName === 'bag') stat = `${equipped.slots}`;
    const dataAttr = slotName === 'bag'
      ? `data-equipped-bag="${escH(equipped.id)}"`
      : `data-equipped-slot="${slotName}"`;
    let tip = slotName === 'accessory' && A.Accessories ? A.Accessories.describe(equipped).join('. ') : stat;
    // v2.5: el arma avisa si deja un estado al pegar
    if (slotName === 'weapon' && A.ItemFx && A.ItemFx.weaponEffectLine) {
      const proc = A.ItemFx.weaponEffectLine(equipped);
      if (proc) tip = `${stat}. ${proc}`;
      // v3.12: lo único de las legendarias (Crematoria, Agonía de Escarcha, Martillo Maldito)
      const extra = A.ItemFx.weaponSpecialLines ? A.ItemFx.weaponSpecialLines(equipped) : [];
      if (extra.length) tip = `${tip || stat}. ${extra.join('. ')}`;
    }
    // v3.20: lo que mejoró el herrero
    const forged = A.Oficios && (slotName === 'weapon' || slotName === 'armor') ? A.Oficios.levelOf(A.State.player, equipped.id) : 0;
    if (forged) tip = `${tip ? tip + '. ' : ''}Mejorada a +${forged}: ${A.Oficios.bonusText(slotName, forged)}`;
    return `
      <button class="fc-eq ${RARITY_CLS[equipped.rarity] || ''} ${forged ? 'is-forged' : ''}" ${dataAttr} title="${escH(label)}: ${escH(equipped.name)}${forged ? ` +${forged}` : ''}${tip ? ` (${escH(tip)})` : ''}">
        <span class="fc-eq-sprite">${A.ItemSprites ? A.ItemSprites.html(equipped, { size: 32 }) : ''}${forged ? `<b class="sb-eq-plus">+${forged}</b>` : ''}</span>
        <span class="fc-eq-slot">${escH(label)}</span>
        <span class="fc-eq-name">${escH(equipped.name)}</span>
        ${stat ? `<span class="fc-eq-stat num">${escH(stat)}</span>` : ''}
      </button>
    `;
  }

  function renderBag(bag) {
    const p = A.State.player;
    const cap = bag ? bag.slots : 5;
    const used = A.State.inventoryUsedSlots();
    const items = (p.inventory || []);

    const cells = [];
    let occupied = 0;
    for (const slot of items) {
      const data = A.Inventory.resolveData(slot.itemId);
      if (data && data.subtype === 'coin') continue; // v3.27.0: el dinero va arriba, no ocupa lugar
      const sprite = data && A.ItemSprites ? A.ItemSprites.html(data, { size: 28 }) : '';
      const qty = slot.qty > 1 ? `<span class="sb-slot-qty num">${slot.qty}</span>` : '';
      const itemSlots = A.State.itemSlots(slot.itemId);
      cells.push(`
        <button class="sb-slot is-filled ${itemSlots > 1 ? 'is-large' : ''} ${data ? (RARITY_CLS[data.rarity] || '') : ''}" data-mini-item="${escH(slot.itemId)}" title="${escH(data ? data.name : slot.itemId)}${itemSlots > 1 ? ' (ocupa 2 espacios)' : ''}">
          ${sprite}${qty}
        </button>
      `);
      occupied += itemSlots;
    }
    for (let i = occupied; i < cap; i++) cells.push('<div class="sb-slot is-empty"></div>');

    return `
      <section class="sb-sec">
        <h3 class="sb-title">
          <span>${bag ? escH(bag.name) : 'Mochila'}</span>
          <button type="button" class="bag-organize" data-action="organize" aria-haspopup="dialog">Organizar</button>
          <span class="fc-bagcount num ${used >= cap ? 'is-full' : ''}" title="Lugares ocupados"><i style="width:${pct(used, cap)}%"></i><b>${used}/${cap}</b></span>
        </h3>
        <div class="sb-bag">${cells.join('')}</div>
        <div class="fc-wallet" title="Tu dinero">${A.Currency.walletHtml ? A.Currency.walletHtml(16) : A.Currency.formatWallet()}</div>
      </section>
    `;
  }

  function renderActiveView() {
    if (!mainEl) return;
    const shellBody = rootEl.querySelector('.shell-body');
    const gameShell = rootEl.querySelector('.game-shell');
    // v3.10: si huiste de una pelea en grupo y elegiste volver, la pelea de tus compañeros sigue sin mostrarse
    const hidden = !!(A.State.combat && A.State.ui.combatHidden && A.State.ui.combatHidden === A.State.combat.id && !A.State.combat.result);
    if (gameShell) gameShell.classList.toggle('is-combat-mode', !!A.State.combat && !hidden);
    // Si hay combate activo, renderizar Combat y ocultar paneles laterales
    if (A.State.combat && !hidden) {
      if (shellBody) {
        shellBody.classList.add('is-combat');
        shellBody.classList.remove('is-map');
      }
      A.Views.Combat.mount(mainEl);
      return;
    }
    // v1.9.0: al salir del combate se desmonta (corta sus timers y animaciones)
    if (A.Views.Combat && A.Views.Combat.isMounted && A.Views.Combat.isMounted()) A.Views.Combat.unmount();
    // Mapa pantalla completa
    if (A.State.ui.showMap) {
      if (shellBody) {
        shellBody.classList.add('is-map');
        shellBody.classList.remove('is-combat');
      }
      if (A.Views.Map && A.Views.Map.mount) {
        A.Views.Map.mount(mainEl);
        return;
      }
    }
    if (shellBody) {
      shellBody.classList.remove('is-combat');
      shellBody.classList.remove('is-map');
    }
    const tab = A.State.ui.activeTab || 'world';
    const map = { world: 'World' };
    const viewName = map[tab];
    const view = A.Views[viewName];
    if (view && view.mount) {
      view.mount(mainEl);
    } else {
      mainEl.innerHTML = `<div class="empty-tab">Vista "${tab}" pendiente.</div>`;
    }
  }

  function bindEvents() {
    rootEl.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => A.State.setTab(btn.dataset.tab));
    });
    rootEl.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => handleAction(btn.dataset.action));
    });
  }

  function renderChroniclesPanel() {
    if (!chroniclesEl) return;
    const all = A.State.chronicles || [];
    const sorted = all.slice().sort((a, b) => (b.ts || 0) - (a.ts || 0));
    const recent = sorted.slice(0, 4);

    // v1.6.1: bloque de tiempo integrado al inicio de la barra de crónicas
    let clockBlock = '';
    if (A.Time && A.State.world) {
      const theme = A.Time.colorTheme();
      const phaseId = theme.phase;
      clockBlock = `
        <div class="chronicles-clock is-${phaseId}" title="Tiempo del mundo: ${A.Utils.escapeHtml(A.Time.format())}">
          <span class="clock-icon">${A.Time.icon(24)}</span>
          <span class="clock-text">
            <span class="clock-day">Día ${A.State.world.day}</span>
            <span class="clock-phase">${A.Time.phaseLabel()}</span>
          </span>
        </div>
      `;
    }

    const chronMarkup = `
      <div class="chronicles-bar">
        ${clockBlock}
        <span class="chronicles-bar-label">${A.UI ? A.UI.icon('feather', 16) : ''}<span>Crónicas</span></span>
        <div class="chronicles-bar-list">
          ${recent.length === 0
            ? `<span class="chronicles-bar-empty muted">Sin entradas aún.</span>`
            : recent.map(chronicleBarRow).join('')}
        </div>
        <button class="chronicles-bar-more" data-action="open-chronicles" title="Abrir el diario de viaje">
          <span>Diario</span>
        </button>
      </div>
    `;
    if (chronMarkup === lastChron && chroniclesEl.firstElementChild) return; // v3.96: igual que antes
    lastChron = chronMarkup;
    chroniclesEl.innerHTML = chronMarkup;
    chroniclesEl.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => handleAction(btn.dataset.action));
    });
  }

  function chronicleBarRow(e) {
    const ic = A.Journal ? A.Journal.chronicleIcon(e.type, 16) : '';
    return `
      <span class="chronicle-bar-entry is-${e.type}" title="${A.Utils.escapeHtml(e.text)}">
        <span class="chronicle-bar-icon">${ic}</span>
        <span class="chronicle-bar-text">${A.Utils.escapeHtml(e.text)}${e.count > 1 ? ` <b class="num">×${e.count}</b>` : ''}</span>
      </span>
    `;
  }

  // ---------- v2.0: piezas nuevas de la barra lateral ----------

  /** Poder mágico: suma al daño y la cura de cada hechizo. */
  function spellPowerStat(p) {
    if (!p.hasMagic || !A.Balance || !A.Balance.playerCombatStats) return '';
    const sp = A.Balance.playerCombatStats(p).spellPower || 0;
    return `<div class="stat" title="Se suma al daño y a la curación de tus hechizos"><div class="stat-label dim">Magia</div><div class="stat-val num">+${sp}</div></div>`;
  }

  /** Cómo le queda el arma a tu clase (maestría del guerrero, penalidad del mago). */
  /** v3.20: de dónde sale lo que sube o baja un número (va en la ayuda al pasar el mouse). */
  function modWhy(st, k) {
    const bits = [];
    const fit = st.fit || {};
    if ((k === 'precision' && fit.atk) || (k === 'damage' && fit.dmg) || (k === 'spell' && fit.spell)) bits.push(fit.note.replace(/\.$/, ''));
    if (st.forge && st.forge[k === 'spell' ? 'x' : k]) bits.push('mejorado por el herrero');
    // v3.31.1: lo que suma tu armadura también se dice
    const ar = st.armorItem;
    if (ar && k === 'defense' && ar.dodge) bits.push(`${ar.name}: ${ar.dodge > 0 ? '+' : ''}${ar.dodge}`);
    if (ar && k === 'armor' && ar.defense) bits.push(`${ar.name}: +${ar.defense}`);
    if (k === 'speed' && st.weightPenalty > 0) bits.push(`el peso de tu equipo: -${st.weightPenalty}`);
    return bits.join('; ');
  }

  /** v3.20: solo avisa cuando el arma no te sirve (lo bueno ya se ve en verde en los números). */
  function classNote(p, weapon) {
    if (!A.Balance || !A.Balance.weaponFit) return '';
    const fit = A.Balance.weaponFit(p, weapon);
    const bad = fit.atk < 0 || fit.blocked;
    if (!fit.note || !bad) return '';
    return `<div class="class-note ${bad ? 'is-bad' : 'is-good'}">${A.UI ? A.UI.icon(bad ? 'arrow-down' : 'arrow-up', 14) : ''}<span>${A.Utils.escapeHtml(fit.note)}</span></div>`;
  }

  /** Misiones en curso (hasta 3) con su próximo objetivo. v3.4: ya no va en la barra (está en el centro, ver world.js). */
  function questTracker() {
    if (!A.Quests) return '';
    const active = A.Quests.activeList();
    if (!active.length) {
      const first = A.Quests.status('mq1_humo');
      if (first === 'available') {
        return `<button class="quests2 is-empty" data-action="journal">${A.UI.icon('crown', 18)}<span>La historia empieza con <b>Tomas el guardia</b>, en el Pueblo Inicial.</span></button>`;
      }
      return '';
    }
    return `
      <div class="quests2">
        <button class="quests2-head" data-action="journal">${A.UI.icon('quest', 16)}<span>Misiones</span><span class="quests2-more">${active.length > 3 ? `+${active.length - 3} en el Diario` : 'Diario'}</span></button>
        ${active.slice(0, 3).map((q) => {
          const idx = q.objectives.findIndex((o, i) => !A.Quests.objectiveProgress(q, i).done);
          const ready = idx < 0;
          const o = ready ? null : q.objectives[idx];
          const pr = ready ? null : A.Quests.objectiveProgress(q, idx);
          const giver = A.Data.getById('npcs', q.giver);
          return `
            <button class="quest2-row ${q.main ? 'is-main' : ''} ${ready ? 'is-ready' : ''}" data-action="journal">
              ${A.UI.icon(q.main ? 'crown' : 'scroll', 16)}
              <span class="quest2-text">
                <span class="quest2-title">${A.Utils.escapeHtml(q.title)}</span>
                <span class="quest2-obj">${ready ? `Volvé con ${A.Utils.escapeHtml(giver ? giver.name : 'quien te la dio')}` : A.Utils.escapeHtml(A.Quests.objectiveText(o))}</span>
              </span>
              ${pr && pr.need > 1 ? `<span class="quest2-count num">${pr.have}/${pr.need}</span>` : ready ? A.UI.icon('question', 16) : ''}
            </button>`;
        }).join('')}
      </div>
    `;
  }

  /** v3.19.4: la columna de la izquierda solo cuando hay lugar (si no, la mascota y el grupo van a la derecha, como antes). */
  function leftWide() { return window.innerWidth >= 1280; }
  /** v3.21.4: en el celular la cabecera de la ficha va arriba de todo. */
  function phone() { return window.innerWidth <= 900; }
  function wideKey() { return (leftWide() ? 'L' : '') + (phone() ? 'P' : ''); }
  function bindSidebarEvents() {
    bindSideIn(sidebarEl);
    if (leftEl && leftEl.firstElementChild) bindSideIn(leftEl);
  }
  function bindSideIn(sidebarEl) {
    sidebarEl.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => handleAction(btn.dataset.action));
    });
    sidebarEl.querySelectorAll('[data-mini-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        A.State.openModal('item-detail', { itemId: btn.dataset.miniItem });
      });
    });
    // Click en una pieza equipada (arma/armadura) → modal con opción Quitar
    sidebarEl.querySelectorAll('[data-equipped-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slot = btn.dataset.equippedSlot;
        const itemId = A.State.player.equipment[slot];
        if (itemId) A.State.openModal('item-detail', { itemId, equipped: true });
      });
    });
    // Click en mochila equipada → modal especial de mochila
    sidebarEl.querySelectorAll('[data-equipped-bag]').forEach((btn) => {
      btn.addEventListener('click', () => {
        A.State.openModal('equipped-bag', { bagId: btn.dataset.equippedBag });
      });
    });
    // v3.52.0: curar lo que te quedó de la pelea con un clic
    sidebarEl.querySelectorAll('[data-cure-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (A.State.combat) return;
        A.Inventory.use(btn.dataset.cureItem);
        render();
      });
    });
    // v1.5.9: Acciones sobre la mascota (curar / alimentar)
    sidebarEl.querySelectorAll('[data-pet-action]').forEach((btn) => {
      btn.addEventListener('click', () => handlePetAction(btn.dataset.petAction));
    });
  }

  /**
   * v1.5.9: Cura o alimenta a la mascota usando un item del inventario.
   * - heal: busca primero pociones de curación; si no, items con healAmount.
   * - feed: busca items con foodValue (subtype:'food').
   */
  function handlePetAction(action) {
    // v1.8.0: la lógica vive en A.Tame (curar despierta; alimentar usa su dieta)
    const p = A.State.player;
    if (!p || !p.pet || !A.Tame) return;
    // v3.2: liberarla (con confirmación) para poder domar otra
    if (action === 'release') {
      if (A.State.combat || (A.Party && A.Party.guestOwned && A.Party.guestOwned())) {
        A.State.addChronicle({ type: 'note', text: 'Ahora no: terminá lo que estás haciendo antes de liberar a tu mascota.' });
        return;
      }
      const name = p.pet.name;
      A.Views.Modals.confirm({
        title: `Liberar a ${name}`,
        body: `${name} vuelve a su tierra y no la vas a ver más. Después podés domar otra criatura. ¿Seguro?`,
        danger: true,
        onConfirm: () => { A.Tame.release(); A.Bus.emit('inventory:changed'); renderSidebar(); },
      });
      return;
    }
    const res = action === 'heal' ? A.Tame.healWithPotion() : A.Tame.feed();
    if (res && !res.ok) A.State.addChronicle({ type: 'note', text: res.text });
    A.Bus.emit('inventory:changed');
    renderSidebar();
  }


  function handleAction(action) {
    if (action === 'organize') { A.State.openModal('inventory'); return; }
    if (action === 'party') { A.State.openModal('party', {}); return; }
    if (action === 'trade') { A.State.openModal('trade', {}); return; } // v3.48
    if (action === 'editor') { if (canEdit()) A.Views.Editor.mount(rootEl); return; }
    if (action === 'bestiary') { A.State.openModal('bestiary'); return; }
    else if (action === 'rules') A.State.openModal('rules');
    else if (action === 'menu') A.State.openModal('menu');
    else if (action === 'open-magic') A.State.openModal('magic');
    else if (action === 'find-master') findMaster();
    else if (action === 'open-explore') A.State.openModal('explore-stats');
    else if (action === 'open-chronicles') A.State.openModal('journal', { tab: 'chronicles' });
    else if (action === 'journal') A.State.openModal('journal', { tab: 'quests' });
    else if (action === 'to-sidebar' && sidebarEl) sidebarEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function pct(cur, max) {
    if (!max) return 0;
    return Math.max(0, Math.min(100, Math.round((cur / max) * 100)));
  }

  /**
   * Devuelve el daño compuesto a mostrar en la UI.
   * v1.6.7: ahora usa Combat.composePlayerDamage para el desglose racial+arma+bonus.
   */
  function formatDamageDisplay(weapon, statsDamage) {
    const p = A.State.player;
    if (p && A.Combat && A.Combat.composePlayerDamage) {
      const composed = A.Combat.composePlayerDamage(p);
      return A.Utils.compactDice ? A.Utils.compactDice(composed.expression) : composed.expression;
    }
    // Fallback legacy
    const dice = weapon ? weapon.damage : '1d3';
    const bonus = statsDamage || 0;
    if (bonus > 0) return `${dice}+${bonus}`;
    return dice;
  }

  function xpForLevel(lvl) {
    // v1.8.0: misma curva que el juego (js/core/balance.js)
    if (A.Progression) return A.Progression.xpForLevel(lvl);
    return 50 * lvl * lvl;
  }

  function subscribe() {
    unsubscribers.push(A.Bus.on('view:changed', renderActiveView));
    unsubscribers.push(A.Bus.on('player:hp-changed', renderSidebar));
    unsubscribers.push(A.Bus.on('player:mana-changed', renderSidebar));
    unsubscribers.push(A.Bus.on('player:food-changed', renderSidebar));
    unsubscribers.push(A.Bus.on('player:xp-changed', renderSidebar));
    unsubscribers.push(A.Bus.on('player:leveled', renderSidebar));
    unsubscribers.push(A.Bus.on('inventory:changed', renderSidebar));
    unsubscribers.push(A.Bus.on('inventory:equipped', renderSidebar));
    unsubscribers.push(A.Bus.on('inventory:unequipped', renderSidebar));
    unsubscribers.push(A.Bus.on('bag:equipped', renderSidebar));
    unsubscribers.push(A.Bus.on('currency:changed', renderSidebar));
    unsubscribers.push(A.Bus.on('region:changed', () => { renderSidebar(); renderActiveView(); }));
    unsubscribers.push(A.Bus.on('travel:started', () => {
      A.State.ui.showMap = false;
      renderActiveView();
    }));
    unsubscribers.push(A.Bus.on('travel:step', renderActiveView));
    unsubscribers.push(A.Bus.on('travel:completed', () => { renderSidebar(); renderActiveView(); }));
    // v1.5.9: re-render al cambiar el tiempo
    unsubscribers.push(A.Bus.on('time:advanced', renderChroniclesPanel));
    unsubscribers.push(A.Bus.on('time:phase-changed', () => { renderChroniclesPanel(); renderActiveView(); }));
    unsubscribers.push(A.Bus.on('travel:cancelled', renderActiveView));
    unsubscribers.push(A.Bus.on('combat:started', renderActiveView));
    unsubscribers.push(A.Bus.on('combat:ended', () => { renderSidebar(); renderActiveView(); }));
    unsubscribers.push(A.Bus.on('tame:success', renderSidebar));
    // Crónicas: refresh panel izquierdo cada vez que se agrega entrada
    unsubscribers.push(A.Bus.on('chronicle:added', renderChroniclesPanel));
    unsubscribers.push(A.Bus.on('tame:lost', renderSidebar));
    // v2.0: misiones
    unsubscribers.push(A.Bus.on('quest:started', renderSidebar));
    unsubscribers.push(A.Bus.on('quest:progress', renderSidebar));
    unsubscribers.push(A.Bus.on('quest:completed', () => { renderSidebar(); if (!A.State.combat && !A.State.ui.showMap && !A.State.traveling) renderActiveView(); }));
    unsubscribers.push(A.Bus.on('chronicle:added', () => {
      if (A.State.ui.activeTab === 'chronicles') renderActiveView();
    }));
    unsubscribers.push(A.Bus.on('modal:open', renderModals));
    unsubscribers.push(A.Bus.on('modal:close', renderModals));
    // v3.0: grupo
    unsubscribers.push(A.Bus.on('party:changed', () => { renderPartyHead(); renderSidebar(); }));
  }

  function renderModals() {
    if (A.Views && A.Views.Modals && A.Views.Modals.render) {
      A.Views.Modals.render(rootEl);
    }
  }

  const ShellView = {
    mount(container) {
      rootEl = container;
      render();
      subscribe();
      renderModals();
    },
    unmount() {
      unsubscribers.forEach((u) => u && u());
      unsubscribers = [];
      if (rootEl) rootEl.innerHTML = '';
    },
    rerender: render,
  };

  A.Views = A.Views || {};
  A.Views.Shell = ShellView;
})(window.Aventurs);
