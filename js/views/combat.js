/* ============================================================
   Aventurs — View: Combat (v1.9.1)
   - Tarjetas de tamaño fijo: todas tienen las mismas filas
     (nombre, vida, barra fina, 4 stats). Los efectos van como
     íconos sobre el sprite, así nunca agrandan la tarjeta.
   - Narrador: cuenta cada acción con palabras, cuando cae el dado
   - Crónica en prosa; las tiradas técnicas se ven con "Ver tiradas"
   - Sin emojis: íconos pixelados (A.ItemSprites.icon) y sprites
   - Lo que el dado todavía no decidió no se muestra (vida, relato)
   - Solo se redibuja la parte que cambió: los botones no se
     reemplazan mientras tocás, y los clics van por delegación
   - Si tocás Atacar en el turno de otro, el ataque queda en cola
   ============================================================ */

(function (A) {
  'use strict';

  // v3.14: el fondo de la pelea según dónde estás (bosque, cueva, mar, volcán, cielo...)
  const BG_OF = {
    forest: 'bosque', grove: 'bosque', darkwood: 'bosque-oscuro', bloodwood: 'bosque-sangre',
    plains: 'campo', meadow: 'campo', hills: 'campo', village: 'pueblo',
    cave: 'cueva', crypt: 'cripta', lair: 'cueva', graveyard: 'noche', gothic: 'noche',
    swamp: 'pantano', coast: 'costa', pirate: 'costa', sea: 'costa', abyss: 'abismo',
    mountain: 'montana', desert: 'desierto', ruins: 'ruinas', arcane: 'arcano',
    volcano: 'volcan', hell: 'infierno', dream: 'sueno', sky: 'cielo', space: 'espacio',
    jungle: 'selva', machine: 'ciudad-maquinas', factory: 'fabrica', portal: 'grieta', // v3.38
  };
  function arenaPlace() {
    const w = A.State.world || {};
    const t = A.State.traveling;
    const id = (t && (t.toId || t.to || t.destination)) || w.regionId;
    const r = id && A.Data.getById ? A.Data.getById('regions', id) : null;
    return { id, bg: r ? BG_OF[r.biome] : null };
  }
  function arenaBg() { const p = arenaPlace(); return p.bg ? `bg-${p.bg}` : ''; }
  // v3.26.0: el dibujo del lugar en pixel art (ver js/views/pelea-fondo.js)
  function arenaArt() { const p = arenaPlace(); return p.bg && A.ArenaBg ? A.ArenaBg.html(p.bg, p.id) : ''; }
  // v3.29.0: los jefes también tienen su lugar en pixel art (el Kraken, su mar)
  function bossArt(c, stageCls) {
    if (!A.ArenaBg || !c || !c.enemies) return '';
    const boss = c.enemies.find((e) => e.category === 'boss');
    const id = boss && (boss.enemyId || boss.id);
    return id && (stageCls || id === 'kraken') ? A.ArenaBg.html(`jefe-${id}`) : '';
  }

  let mainEl = null;
  let unsubs = [];
  let resultTimer = null;
  let revealTimer = null;
  let queueTimer = null;
  let queuedAction = null;

  let layout = null;          // 'arena' | 'result' | 'empty'
  let lastHtml = {};          // sección -> HTML dibujado
  let lastSayKey = null;
  // v3.1: voz del narrador (hasta qué frase ya se leyó, y de qué pelea)
  let spokenUpTo = -1;
  let spokenCombat = null;
  let resultFor = null;

  const SECTIONS = ['header', 'arena', 'narrator', 'actions', 'loghead', 'loglist'];

  const ROLLS_KEY = 'aventurs:combat-rolls';
  // v3.19.2: la crónica se esconde a la derecha y se abre con la flecha del costado
  const LOGOPEN_KEY = 'aventurs:combat-log-open';
  let logOpen = (() => { try { return localStorage.getItem(LOGOPEN_KEY) === '1'; } catch (e) { return false; } })();
  let logSeen = 0; // cuántas frases ya viste con la crónica abierta
  function drawerMode() { return window.innerWidth >= 1100; }
  let showRolls = readRollsPref();
  function readRollsPref() { try { return localStorage.getItem(ROLLS_KEY) === '1'; } catch (e) { return false; } }
  function saveRollsPref(v) { try { localStorage.setItem(ROLLS_KEY, v ? '1' : '0'); } catch (e) { /* sin almacenamiento */ } }

  function Fx() { return A.CombatFx; }
  function esc(s) { return A.Utils.escapeHtml(String(s == null ? '' : s)); }

  // ---------- v3.0: en grupo ----------
  function me() { return A.State.me ? A.State.me() : A.State.player; }
  function localHid() { return A.State.hidOf ? A.State.hidOf(me()) : 'me'; }
  function heroOf(hid) { return A.State.heroById ? A.State.heroById(hid) : null; }
  /** Los héroes de la pelea, el propio primero. */
  function partyHeroes(c) {
    if (!c || !c.party) return [];
    const mine = localHid();
    const ids = (c.heroIds || []).slice().sort((a, b) => (a === mine ? -1 : b === mine ? 1 : 0));
    return ids.map((hid) => ({ hid, hero: heroOf(hid), gone: (c.goneHids || []).includes(hid), fled: (c.fledHids || []).includes(hid), yielded: (c.yieldHids || []).includes(hid) })).filter((x) => x.hero);
  }
  /** v3.3: ¿tu héroe huyó de esta pelea del grupo? (el anfitrión se queda mirando) */
  function placeName() { const w = A.State.world; const r = w ? A.Data.getById('regions', w.regionId) : null; return r ? r.name : 'tu lugar'; }
  function iFled(c) { return !!(c && c.party && (c.fledHids || []).includes(localHid())); }
  /** La frase de una acción, contada para esta compu (la del compañero, en tercera persona). */
  function sayFor(e) {
    if (!e || !e.say || !e.say.text) return null;
    if (!e.hid || e.hid === localHid() || !A.Persp) return { text: e.say.text, who: null };
    const h = heroOf(e.hid);
    const name = h ? h.name : 'Tu compañero';
    const text = A.Persp.third(e.say.text, name);
    return { text, who: A.Persp.named(text, name) ? null : name };
  }
  function techFor(e) {
    if (!e || !e.text) return '';
    if (!e.hid || e.hid === localHid() || !A.Persp) return e.text;
    const h = heroOf(e.hid);
    return A.Persp.third(e.text, h ? h.name : 'Tu compañero');
  }
  function whoTag(who) { return who ? `<b class="cb-who">${esc(who)}</b> ` : ''; }

  /** v3.1: la voz lee las frases que recién aparecieron (al entrar a una pelea, solo las últimas). */
  function speakNew(c, shown) {
    const id = c.id || c.startedAt || 'c';
    if (spokenCombat !== id) { spokenCombat = id; spokenUpTo = Math.max(-1, shown.length - 3); }
    if (!A.Voice || !A.Voice.isOn()) { spokenUpTo = shown.length - 1; return; }
    for (let i = spokenUpTo + 1; i < shown.length; i++) {
      const e = shown[i];
      if (!e || !e.say || !e.say.text || (e.fx && e.fx.kind === 'reward')) continue;
      const s = sayFor(e);
      if (s && s.text) A.Voice.say(s.who ? `${s.who}: ${s.text}` : s.text);
    }
    spokenUpTo = Math.max(spokenUpTo, shown.length - 1);
  }
  function icon(name, size, cls) { return A.ItemSprites && A.ItemSprites.icon ? A.ItemSprites.icon(name, { size, cls }) : ''; }
  const now = () => performance.now();

  // ============================================================
  // Render
  // ============================================================

  function render() {
    if (!mainEl) return;
    if (A.Combat && A.Combat.manualEnd) A.Combat.manualEnd(true); // v3.285.0: el turno lo terminás vos con el botón
    const c = A.State.combat;
    if (!c) {
      layout = 'empty';
      lastHtml = {};
      mainEl.innerHTML = `<div class="empty-tab">Sin combate activo.</div>`;
      return;
    }
    if (c.result) {
      const wait = Fx() ? Fx().resultWait() : 0;
      if (wait > 0) {
        renderArena(c, true);
        clearTimeout(resultTimer);
        resultTimer = setTimeout(render, wait + 30);
        return;
      }
      renderResult(c);
      return;
    }
    renderArena(c, false);
  }

  /** Lo que ya pasó: corta en la primera acción cuyo dado todavía no cayó. */
  function revealedLog(c) {
    const log = c.log || [];
    const t = now();
    clearTimeout(revealTimer);
    for (let i = 0; i < log.length; i++) {
      if (log[i]._at != null && log[i]._at > t + 5) {
        revealTimer = setTimeout(render, log[i]._at - t + 20);
        return log.slice(0, i);
      }
    }
    return log;
  }

  function renderArena(c, frozen) {
    const log = c.log || [];
    const shown = revealedLog(c);
    const busy = shown.length < log.length;
    const snap = busy && shown.length ? shown[shown.length - 1]._hp || null : null;
    const ready = !frozen && !busy && isPlayerTurnLocal(c);
    const say = narratorParts(shown);
    if (!frozen) speakNew(c, shown);

    // v3.50.1: mientras el golpe no llegó, las chapitas (veneno, aturdido, −DEF...) son las de antes
    const efSnap = busy && shown.length ? shown[shown.length - 1]._ef || null : null;
    // v3.275.0: con la crónica escondida (cajón cerrado) no se vuelve a armar: crecía con cada ronda
    // y se rehacía entera en cada golpe aunque nadie la viera. Se arma al abrirla.
    const logHidden = layout === 'arena' && lastHtml.loglist != null && drawerMode() && !logOpen;
    const secs = withShownEffects(c, efSnap, () => ({
      header: headerHtml(c, frozen, snap, busy ? shown : null),
      arena: arenaHtml(c, frozen, snap),
      narrator: say.html,
      actions: actionsHtml(c, frozen, ready, busy),
      loghead: logHeadHtml(),
      loglist: logHidden ? lastHtml.loglist : `<div class="combat-log-list" id="combat-log-list" data-sec="loglist">${chronicleHtml(shown, { rolls: showRolls, combat: c, cache: true })}</div>`,
    }));

    const root = layout === 'arena' ? mainEl.querySelector('.combat-view.cb') : null;
    let changedAny = !root;
    if (!root) {
      layout = 'arena';
      resultFor = null;
      mainEl.innerHTML = `
        <section class="combat-view cb is-arena">
          ${secs.header}
          <div class="cb-stage">${secs.arena}${secs.narrator}</div>
          ${secs.actions}
          <section class="cb-log">${secs.loghead}${secs.loglist}</section>
          <button type="button" class="cb-log-tab" data-combat-action="toggle-log" aria-label="Crónica del combate"><span class="cb-log-tab-arrow"></span><span class="cb-log-tab-text">Crónica</span><b class="cb-log-tab-new" hidden></b></button>
        </section>`;
      lastHtml = { ...secs };
      const arenaSec = mainEl.querySelector('[data-sec="arena"]');
      if (arenaSec) markHtml(arenaSec);
      fitToScreen();
      const list = mainEl.querySelector('[data-sec="loglist"]');
      if (list) list.scrollTop = list.scrollHeight;
    } else {
      for (const k of SECTIONS) {
        if (lastHtml[k] === secs[k]) continue;
        changedAny = true;
        const old = root.querySelector(`[data-sec="${k}"]`);
        const tpl = document.createElement('template');
        tpl.innerHTML = secs[k].trim();
        const fresh = tpl.content.firstElementChild;
        if (!old || !fresh) continue;
        if (k === 'arena' && patchArena(old, fresh)) {
          // v3.125.0: solo se rehacen las tarjetas que cambiaron (las demás siguen con su dibujo y su animación)
        } else if (k === 'loglist') {
          const stick = old.scrollTop + old.clientHeight >= old.scrollHeight - 40;
          const prevTop = old.scrollTop;
          // v3.275.0: solo se cambian las rondas nuevas o que cambiaron (antes se rehacía toda la crónica)
          patchList(old, fresh);
          old.scrollTop = stick ? old.scrollHeight : prevTop;
        } else {
          if (k === 'arena') markHtml(fresh);
          old.replaceWith(fresh);
        }
        lastHtml[k] = secs[k];
      }
    }

    // v3.1: con muchos en la pelea, la crónica vuelve abajo (si no, la arena no entra).
    // Si igual los botones quedan fuera de la pantalla, abajo hasta que termine esta pelea.
    // v3.122.0: si no cambió nada de lo dibujado (ni la ventana), no se vuelve a medir la arena:
    // cada medida obliga al navegador a recalcular todo y eso hacía ir la pelea a tirones
    const fitKey = `${c.id}|${window.innerWidth}x${window.innerHeight}|${logOpen}|${unitCount(c)}|${crowdedFor}`;
    const shapeChanged = fitKey !== lastFitKey || !root;
    lastFitKey = fitKey;
    // v3.275.0: si cambió solo lo de adentro (vida, textos), se mide una sola vez antes del próximo cuadro
    // (en un turno de criaturas se dibuja muchas veces seguidas y cada medida obligaba a recalcular todo)
    if (shapeChanged) { cancelFit(); refitView(c, shown); }
    else if (changedAny) queueFit(c, shown);

    if (say.key !== lastSayKey) {
      lastSayKey = say.key;
      const n = mainEl.querySelector('[data-sec="narrator"]');
      if (n && say.key !== 'none') n.classList.add('is-new');
    }
    if (A.DiceTray) A.DiceTray.mount(mainEl, ready); // v3.282.0: la cajita de dados vuelve a su lugar
    lockStrip(shapeChanged);
    if (Fx()) Fx().afterRender();
    if (ready) maybeRunQueued();
  }

  /**
   * v3.300.0 (Anibal: "no me gusta que cambie de tamaño"): la franja de abajo mide siempre lo mismo.
   * Se mide con los botones de siempre y Hechizos/Objetos usan ese alto (--strip-h, ver css/pelea-hud.css),
   * así la escena y las figuras no se achican ni se mueven al abrirlos.
   */
  let stripH = 0;
  function lockStrip(remeasure) {
    const view = mainEl && mainEl.querySelector('.combat-view.cb.is-arena');
    const s = view && view.querySelector(':scope > .cb-actions');
    if (!s) return;
    if ((remeasure || !stripH) && !s.classList.contains('cb-belt')) {
      const h = Math.round(s.getBoundingClientRect().height);
      if (h > 60) stripH = h;
    }
    if (stripH && view.style.getPropertyValue('--strip-h') !== `${stripH}px`) view.style.setProperty('--strip-h', `${stripH}px`);
  }

  /** v3.275.0: mide la arena (tarjetas, dibujos, crónica al costado o abajo). */
  function refitView(c, shown) {
    const view = mainEl && mainEl.querySelector('.combat-view.cb.is-arena');
    if (!view) return;
    // v3.19.2: crónica escondida a la derecha (se abre con la flecha)
    const drawer = drawerMode();
    view.classList.toggle('log-drawer', drawer);
    view.classList.toggle('is-log-open', drawer && logOpen);
    const said = shown.filter((e) => e.say && e.say.text).length;
    if (!drawer || logOpen) logSeen = said;
    const tab = view.querySelector('.cb-log-tab');
    if (tab) {
      tab.title = logOpen ? 'Esconder la crónica' : 'Ver la crónica del combate';
      const nb = tab.querySelector('.cb-log-tab-new');
      const unseen = Math.max(0, said - logSeen);
      if (nb) { nb.hidden = logOpen || !unseen; nb.textContent = unseen > 9 ? '9+' : String(unseen); }
    }
    // v3.18.1: la crónica va al costado hasta 6 en la pelea (antes, hasta 3); si igual no entra, abajo
    const crowded = unitCount(c) > 6 || crowdedFor === c.id;
    view.classList.toggle('is-crowded', crowded);
    // v3.2: grupos de 3 o 4 (hasta 15 en la arena): tarjetas más bajas
    view.classList.toggle('is-packed', unitCount(c) >= 10);
    // v3.18.1: con la crónica al costado, las tarjetas se achican para entrar en una sola fila;
    // si quedarían muy angostas, la crónica va abajo
    if (!crowded && window.innerWidth >= 1200) {
      const arenaEl = view.querySelector('.cb-arena');
      const n = unitCount(c);
      if (arenaEl) {
        const fit = Math.floor((arenaEl.clientWidth - 44 - 70 - (n - 1) * 10) / n);
        if (fit < 136) { crowdedFor = c.id; view.classList.add('is-crowded'); view.style.removeProperty('--card-fit'); }
        else {
          let cardW = Math.min(drawer ? 236 : 200, fit);
          view.style.setProperty('--card-fit', `${cardW}px`);
          // v3.44.3: en grupo cada equipo tiene su marco (borde y espacio) que la cuenta no ve; si un lado
          // se parte en dos filas, la de arriba quedaba afuera de la arena (héroes cortados): se achica hasta que entre
          while (sideWraps(arenaEl) && cardW > 136) {
            cardW -= 8;
            view.style.setProperty('--card-fit', `${cardW}px`);
          }
          if (sideWraps(arenaEl)) { crowdedFor = c.id; view.classList.add('is-crowded'); view.style.removeProperty('--card-fit'); }
          // el dibujo, lo más grande que entre (a lo ancho de la tarjeta y a lo alto de la arena), en múltiplos del lienzo de 64 px cuando hay espacio
          const plate = arenaEl.querySelector('.cb-plate');
          const room = arenaEl.clientHeight - (plate ? plate.offsetHeight : 110) - 64;
          const sp = Math.max(96, Math.floor(Math.min(cardW + 10, room, drawer ? 256 : 224) / 64) * 64);
          view.style.setProperty('--sprite-fit', `${sp}px`);
        }
      }
    }
    // v3.24.2: 4 equipos que no entran en una fila: de a dos (2 y 2, no 3 y 1)
    const teamSide = view.querySelector('.cb-allies.teams-4');
    if (teamSide) {
      const tops = [...teamSide.querySelectorAll('.cb-team')].map((t) => t.offsetTop);
      if (new Set(tops).size > 1) teamSide.classList.add('is-2x2');
    }
    fitArenaRows(view);
    // v3.24.0: el jefe con escena, más grande (usa el alto que sobra arriba); presentación al empezar
    if (A.BossStage) {
      const arenaEl = view.querySelector('.cb-arena.has-scene');
      if (arenaEl && hasMinions(c) && view.classList.contains('is-crowded') && !arenaEl.classList.contains('is-stacked')) { arenaEl.classList.add('is-stacked'); fitArenaRows(view); }
      if (arenaEl) {
        A.BossStage.keepTime(c, arenaEl);
        const plate = arenaEl.querySelector('.cb-plate');
        const room = arenaEl.clientHeight - (plate ? plate.offsetHeight : 110) - 70;
        const big = Math.max(128, Math.floor(Math.min(room, window.innerWidth < 761 ? 192 : 352) / 64) * 64);
        arenaEl.style.setProperty('--boss-fit', `${big}px`);
        if (A.BossStage.ground) A.BossStage.ground(c, arenaEl); // v3.54.2: el jefe parado en el piso
        A.BossStage.intro(c, view.querySelector('.cb-stage') || view);
      }
    }
    if (!view.classList.contains('is-crowded') && window.innerWidth >= 1200) {
      requestAnimationFrame(() => {
        const act = view.querySelector('.cb-actions');
        if (act && act.getBoundingClientRect().bottom > window.innerHeight + 2) {
          crowdedFor = c.id;
          view.classList.add('is-crowded');
          fitArenaRows(view);
        }
      });
    }
  }
  let fitRaf = 0; let fitArgs = null;
  function cancelFit() { if (fitRaf) cancelAnimationFrame(fitRaf); fitRaf = 0; fitArgs = null; }
  function queueFit(c, shown) {
    fitArgs = [c, shown];
    if (fitRaf) return;
    fitRaf = requestAnimationFrame(() => {
      fitRaf = 0;
      const a = fitArgs; fitArgs = null;
      if (a && A.State.combat === a[0] && layout === 'arena') refitView(a[0], a[1]);
    });
  }

  /**
   * v3.50.1: dibuja con los efectos que cada uno tenía en la última acción que ya se vio
   * (la pelea ya los tiene puestos, pero el ataque todavía viene en camino). Se ponen
   * solo mientras se arma el html y se devuelven enseguida.
   */
  function withShownEffects(c, ef, fn) {
    if (!ef) return fn();
    const units = [];
    const add = (k, u) => { if (u) units.push([u, ef[k] || []]); };
    if (c.party) {
      for (const hid of c.heroIds || []) {
        const h = heroOf(hid);
        if (!h) continue;
        add(`hero:${hid}`, h);
        add(`pet:${hid}`, h.pet);
      }
    } else {
      add('player', A.State.player);
      add('pet', A.State.player && A.State.player.pet);
    }
    for (const e of c.enemies || []) add(`enemy:${e.instanceId}`, e);
    for (const a of c.allies || []) add(`ally:${a.aid}`, a);
    const saved = units.map(([u]) => [u, Object.prototype.hasOwnProperty.call(u, 'effects'), u.effects]);
    try {
      for (const [u, list] of units) u.effects = list;
      return fn();
    } finally {
      for (const [u, had, list] of saved) { if (had) u.effects = list; else delete u.effects; }
    }
  }

  /**
   * v3.22.1: si las filas no entran en la arena (se cortaban los dibujos de arriba y las tarjetas
   * tapaban a la fila de abajo), primero se achican los dibujos y, si igual no entra, la arena se desplaza.
   */
  function fitArenaRows(view) {
    const arenaEl = view.querySelector('.cb-arena');
    if (!arenaEl) return;
    // v3.302.0 (bug de Anibal: todos chiquitos y arriba con 3 en el grupo y 6 criaturas): se mira si las figuras
    // se salen de verdad (más de 16 px). Antes 8 px de sobra (la fila de atrás achicada) ya achicaba todo y lo subía.
    const over = () => {
      const box = arenaEl.getBoundingClientRect();
      let top = Infinity;
      let bottom = -Infinity;
      for (const s of arenaEl.querySelectorAll('.cb-side')) { const r = s.getBoundingClientRect(); top = Math.min(top, r.top); bottom = Math.max(bottom, r.bottom); }
      return top < box.top + 2 || bottom > box.bottom + 16;
    };
    arenaEl.classList.remove('is-tight', 'is-scroll', 'is-roomy');
    if (arenaEl.classList.contains('is-horde')) return; // v3.299.0: el grupo grande tiene su cuadrícula (css/grupo-grande.css)
    if (!arenaEl.classList.contains('is-packed') && !arenaEl.classList.contains('is-stacked')) return;
    if (!over()) {
      // sobra mucho lugar (ej.: cayeron casi todos): los dibujos vuelven a crecer
      let top = Infinity;
      for (const s of arenaEl.querySelectorAll('.cb-side')) top = Math.min(top, s.getBoundingClientRect().top);
      if (top - arenaEl.getBoundingClientRect().top > 140) {
        arenaEl.classList.add('is-roomy');
        if (over()) arenaEl.classList.remove('is-roomy');
      }
      return;
    }
    arenaEl.classList.add('is-tight');
    if (over()) arenaEl.classList.add('is-scroll');
  }

  /**
   * v3.125.0: la arena se actualiza por partes. Si quedó la misma forma (mismos lados y mismas
   * tarjetas en el mismo orden), solo se cambia cada tarjeta cuyo html cambió; las otras no se
   * tocan (antes se rehacían todas: dibujos nuevos, animaciones que arrancaban de cero, tirones).
   * Devuelve false si hay que cambiar la arena entera.
   */
  function shapeOf(el) { return [...el.children].map((ch) => `${ch.tagName}:${ch.dataset.fxKey || ''}`).join('|'); }
  function attrsOf(el) { return [...el.attributes].map((a) => `${a.name}=${a.value}`).join(' '); }
  function markHtml(el) {
    el.__html = el.outerHTML;
    el.__attrs = attrsOf(el);
    if (!el.dataset.fxKey) for (const ch of el.children) markHtml(ch);
  }
  function patchNode(old, fresh, depth) {
    if (old.tagName !== fresh.tagName || shapeOf(old) !== shapeOf(fresh) || depth > 3) return false;
    const fa = attrsOf(fresh);
    if (old.__attrs !== fa) {
      for (const a of [...old.attributes]) if (!fresh.hasAttribute(a.name)) old.removeAttribute(a.name);
      for (const a of [...fresh.attributes]) if (old.getAttribute(a.name) !== a.value) old.setAttribute(a.name, a.value);
      old.__attrs = fa;
    }
    const olds = [...old.children];
    const frs = [...fresh.children];
    if (!olds.length && old.innerHTML !== fresh.innerHTML) old.innerHTML = fresh.innerHTML;
    frs.forEach((f, i) => {
      const o = olds[i];
      const fh = f.outerHTML;
      if (o.__html === fh) return;
      if (f.dataset.fxKey || !patchNode(o, f, depth + 1)) { markHtml(f); o.replaceWith(f); return; }
      o.__html = fh;
    });
    old.__html = fresh.outerHTML;
    return true;
  }
  /** v3.275.0: la crónica: deja las rondas que no cambiaron, cambia las otras y agrega las nuevas. */
  function patchList(old, fresh) {
    const olds = [...old.children];
    const frs = [...fresh.children];
    frs.forEach((f, i) => {
      const o = olds[i];
      const fh = f.outerHTML;
      if (o && (o.__html || o.outerHTML) === fh) { o.__html = fh; return; }
      f.__html = fh;
      if (o) o.replaceWith(f); else old.appendChild(f);
    });
    for (let i = frs.length; i < olds.length; i++) olds[i].remove();
  }
  function patchArena(old, fresh) {
    if (!old.__html) return false; // primera vez: se pone entera (y se anota para la próxima)
    try { return patchNode(old, fresh, 0); } catch (e) { return false; }
  }

  /** v3.44.3: ¿algún lado de la arena (sin contar 4 equipos, que van de a dos a propósito) quedó en más de una fila? */
  function sideWraps(arenaEl) {
    for (const side of arenaEl.querySelectorAll('.cb-side')) {
      if (side.classList.contains('teams-4')) continue;
      const tops = new Set([...side.children].filter((e) => e.offsetParent).map((e) => e.offsetTop));
      if (tops.size > 1) return true;
    }
    return false;
  }

  let lastFitKey = ''; // v3.122.0
  let crowdedFor = null; // v3.1: id de la pelea que ya no entraba con la crónica al costado

  /** v3.1: cuántos hay en la arena (héroes, mascotas y criaturas). */
  function unitCount(c) {
    const enemies = (c.enemies || []).filter((e) => !isGone(c, e)).length; // v3.54.2: sin los que ya se desvanecieron
    const heroes = c.party && Array.isArray(c.heroIds) ? c.heroIds.map((id) => heroOf(id)).filter(Boolean) : [A.State.player];
    if (c.duel) return heroes.length + enemies; // v3.51: sin mascotas
    const pets = heroes.filter((h) => h && h.pet).length;
    return heroes.length + pets + enemies;
  }

  // v3.54.2: los enemigos caídos se quedan un ratito con el cartel "Caído" y después se desvanecen
  // (dejan de ocupar lugar en la arena). Si vuelven a la vida (Fénix, Lich…), aparecen de nuevo.
  const VANISH_WAIT = 1000;
  const VANISH_FADE = 1200;
  const VANISH_ALL = VANISH_WAIT + VANISH_FADE;
  const fellAt = new Map(); // `${pelea}:${criatura}` -> cuándo se vio caer
  let vanishTimer = null;
  let vanishAt = 0;
  /** v3.58.3: ¿le queda al jefe alguna criatura en la arena? Si no, va abajo con todos (no arriba solo, encima de los héroes). */
  function hasMinions(c) {
    return (c.enemies || []).some((e) => e.category !== 'boss' && !isGone(c, e));
  }
  function isGone(c, e) {
    const t = fellAt.get(`${c.id}:${e.instanceId}`);
    return t != null && e.hp <= 0 && now() - t >= VANISH_ALL;
  }
  /** null = en pie · número = ms desde que cayó (se está yendo) · 'gone' = ya no se dibuja. */
  function vanishOf(c, e, snap) {
    const k = `${c.id}:${e.instanceId}`;
    if (!isFallen(e, snap)) { fellAt.delete(k); return null; }
    if (!fellAt.has(k)) fellAt.set(k, now());
    const t = now() - fellAt.get(k);
    if (t >= VANISH_ALL) return 'gone';
    // se vuelve a dibujar justo cuando termina de irse
    const at = now() + (VANISH_ALL - t) + 40;
    if (!vanishTimer || at < vanishAt) {
      clearTimeout(vanishTimer);
      vanishAt = at;
      vanishTimer = setTimeout(() => { vanishTimer = null; if (A.State.combat) render(); }, at - now());
    }
    return Math.round(t);
  }

  /**
   * v2.3: el combate entra entero en la pantalla (la crónica se desplaza por dentro).
   * Se mide dónde empieza la vista para darle el alto justo, y la página vuelve arriba.
   */
  function fitToScreen() {
    const view = mainEl && mainEl.querySelector('.combat-view.is-arena');
    if (!view) return;
    if (window.scrollY > 0) window.scrollTo(0, 0);
    const top = Math.round(view.getBoundingClientRect().top + window.scrollY);
    view.style.setProperty('--cb-top', `${top}px`);
  }
  function onResize() { fitToScreen(); }

  function isPlayerTurnLocal(c) {
    if (!c || !c.initiative) return false;
    const cur = c.initiative[c.currentActorIdx];
    if (!cur || cur.kind !== 'player') return false;
    // v3.0: en grupo, solo el turno de tu héroe
    return !c.party || cur.hid === localHid();
  }

  /** Si tocaste Atacar en el turno de otro, sale apenas te toca (y el dado anterior cayó). */
  function maybeRunQueued() {
    if (!queuedAction) return;
    clearTimeout(queueTimer);
    queueTimer = setTimeout(() => {
      const c = A.State.combat;
      if (!queuedAction || !c || c.result || !isPlayerTurnLocal(c)) return;
      if (revealedLog(c).length < (c.log || []).length) return; // todavía rueda un dado
      const q = queuedAction;
      queuedAction = null;
      if (q === 'attack') strikeNow(false);
    }, 150);
  }

  /** v3.243.0: atacar pasa por la aguja (golpe a tiempo) y lleva dónde pegás. */
  function strikeNow(power) {
    if (A.DexUI && A.DexUI.busy()) return;
    const go = (timing) => {
      const o = { aim: A.DexUI ? A.DexUI.currentAim() : 'lado', timing };
      if (power) { if (A.Combat.playerPowerAttack) A.Combat.playerPowerAttack(o); } else A.Combat.playerAttack(o);
    };
    if (A.DexUI) A.DexUI.strike(go, A.DexUI.attackLevel(power), { key: power ? 'power' : 'attack', dice: A.DexUI.weaponDice ? A.DexUI.weaponDice() : '' }); // v3.282.0: la cajita de dados
    else go('green');
  }

  // ============================================================
  // Cabecera
  // ============================================================

  /** v3.22.1: con mucha gente, los caídos no ocupan lugar en la arena (quedan contados arriba). */
  function pileDead(c) { return unitCount(c) >= 8; }
  /** v3.23.3: jefes con brazos propios (el Kraken): mientras le quede uno en pie, van todos juntos. */
  function lairsOf(c, snap) {
    const out = [];
    for (const boss of c.enemies || []) {
      const arms = c.enemies.filter((e) => e.guardOf === boss.instanceId);
      if (arms.length < 2 || !arms.some((t) => !isFallen(t, snap))) continue;
      out.push({ boss, arms });
    }
    return out;
  }
  function isFallen(e, snap) {
    const k = `enemy:${e.instanceId}`;
    const hp = snap && snap[k] != null ? snap[k] : e.hp;
    return hp <= 0 && !(Fx() && Fx().isDying(k));
  }
  function fallenChip(c, snap) {
    if (!pileDead(c)) return '';
    const fallen = (c.enemies || []).filter((e) => isFallen(e, snap));
    if (!fallen.length) return '';
    const names = {};
    for (const e of fallen) { const nm = e.baseName || String(e.displayName || '').replace(/\s+[A-Z]$/, ''); names[nm] = (names[nm] || 0) + 1; }
    const title = `Caídos: ${Object.entries(names).map(([nm, q]) => (q > 1 ? `${nm} ×${q}` : nm)).join(', ')}`;
    return `<span class="cb-fallen" title="${esc(title)}">${icon('skull', 14, 'px-soft')}<b>${fallen.length}</b> ${fallen.length === 1 ? 'caído' : 'caídos'}</span>`;
  }

  function headerHtml(c, frozen, snap, shown) {
    return `
      <header class="cb-header has-turnbar" data-sec="header">
        ${A.TurnBar ? A.TurnBar.html(c, frozen, snap, { isActorDead, heroOf, localHid, shown }) : turnQueueHtml(c, frozen, snap)}
        ${fallenChip(c, snap)}
      </header>`;
  }

  function turnQueueHtml(c, frozen, snap) {
    if (!c.initiative || c.initiative.length === 0) return '';
    // v3.82.1: los muertos ya no aparecen en la fila de turnos (pedido de Anibal)
    const list = c.initiative.map((a, idx) => ({ a, idx })).filter(({ a, idx }) => (!frozen && idx === c.currentActorIdx) || !isActorDead(c, a, snap));
    const items = list.map(({ a, idx }) => {
      const isActive = !frozen && idx === c.currentActorIdx;
      const ally = c.party && a.kind !== 'enemy' && a.hid !== localHid();
      const kindCls = (a.kind === 'enemy' ? 'is-enemy' : a.kind === 'pet' ? 'is-pet' : a.kind === 'ally' ? 'is-pet is-summon' : 'is-player') + (ally ? ' is-ally' : '');
      // v3.18: cada uno con su carita (con muchos en la pelea, solo la carita; el nombre al pasar el mouse)
      const mine = a.kind === 'player' && (!c.party || a.hid === localHid());
      return `<span class="turn-queue-item ${kindCls} ${mine ? 'is-mine' : ''} ${isActive ? 'is-active' : ''} ${isActorDead(c, a, snap) ? 'is-dead' : ''}" title="${esc(a.name)}${isActive ? ': le toca' : ''}">${queueFace(c, a)}<span class="tq-name">${esc(a.name)}</span></span>`;
    }).join('<span class="turn-queue-arrow">›</span>');
    const many = list.length > 6;
    return `<div class="combat-turn-queue ${many ? 'is-many' : ''}">${items}</div>`;
  }

  /** v3.18: la carita de cada uno en la cola de turnos. */
  function queueFace(c, a) {
    if (!A.Sprites) return '';
    const S = A.Sprites;
    try {
      if (a.kind === 'enemy') { const inst = c.enemies.find((e) => e.instanceId === a.id); return inst ? `<span class="tq-face">${S.html(inst, { size: 22 })}</span>` : ''; }
      if (a.kind === 'ally') { const al = (c.allies || []).find((x) => x.aid === a.aid); return `<span class="tq-face">${S.html((al && al.species) || 'lobo', { size: 22, flip: true })}</span>`; }
      const h = c.party && a.hid ? heroOf(a.hid) : A.State.player;
      if (!h) return '';
      if (a.kind === 'pet') return h.pet ? `<span class="tq-face">${S.petHtml(h.pet, { size: 22 })}</span>` : '';
      return `<span class="tq-face ${A.Oficios && A.Oficios.frameCls ? A.Oficios.frameCls(h) : ''}">${S.heroFor(h, { size: 22 })}</span>`;
    } catch (e) { return ''; }
  }

  /** Con la foto de vida (snap) no se adelanta una muerte que el dado todavía no mostró. */
  function isActorDead(c, actor, snap) {
    const hpOf = (key, cur) => (snap && snap[key] != null ? snap[key] : cur);
    if (actor.kind === 'enemy') {
      const inst = c.enemies.find((e) => e.instanceId === actor.id);
      return !inst || hpOf(`enemy:${inst.instanceId}`, inst.hp) <= 0;
    }
    if (actor.kind === 'ally') { // v3.11: el lobo del Aullido
      const a = (c.allies || []).find((x) => x.aid === actor.aid);
      return !a || a.attacksLeft <= 0 || hpOf(`ally:${a.aid}`, a.hp) <= 0;
    }
    if (c.party && (actor.kind === 'player' || actor.kind === 'pet')) {
      const h = heroOf(actor.hid);
      if (!h || (c.goneHids || []).includes(actor.hid) || (c.fledHids || []).includes(actor.hid)) return true;
      if (actor.kind === 'player') return hpOf(`hero:${actor.hid}`, h.hp) <= 0;
      return !h.pet || hpOf(`pet:${actor.hid}`, h.pet.health) <= 0;
    }
    if (actor.kind === 'player') return hpOf('player', A.State.player.hp) <= 0;
    if (actor.kind === 'pet') return !A.State.player.pet || hpOf('pet', A.State.player.pet.health) <= 0;
    return false;
  }

  // ============================================================
  // Arena y tarjetas (todas con la misma estructura)
  // ============================================================

  function arenaHtml(c, frozen, snap) {
    const p = A.State.player;
    const target = frozen ? null : A.Combat.getTarget();
    const targetId = target ? target.instanceId : null;
    const cur = frozen ? null : (c.initiative ? c.initiative[c.currentActorIdx] : null);
    const n = c.enemies.length;
    const shown = (key, value) => (snap && snap[key] != null ? snap[key] : value);
    let allies = '';
    let units = n;
    let teams = 0; // v3.24.2: equipos (héroe + mascota) en grupo
    if (c.party) {
      // v3.0: los dos héroes (el tuyo primero) con sus mascotas
      let i = 0;
      for (const { hid, hero, gone, fled, yielded } of partyHeroes(c)) {
        const hk = `hero:${hid}`;
        const pk = `pet:${hid}`;
        const ally = hid !== localHid();
        // v3.24.2: cada héroe con su mascota y sus invocados, juntos (un equipo no se parte entre filas)
        let team = '';
        team += playerCard(hero, cur && cur.kind === 'player' && cur.hid === hid, c, shown, { key: hk, i: i++, ally, gone, fled, yielded });
        units += 1;
        const pet = hero.pet;
        // v3.3: la mascota del que huyó se fue con él · v3.51: en un duelo, las mascotas miran desde afuera
        const showPet = pet && !fled && !c.duel && (pet.health > 0 || (Fx() && Fx().isDying(pk)) || (snap && snap[pk] > 0));
        if (showPet) { team += petCard(pet, cur && cur.kind === 'pet' && cur.hid === hid, shown, { key: pk, i: i++, owner: ally ? hero.name : null }); units += 1; }
        for (const a of summonsOf(c, hid, snap)) { team += summonCard(a, cur, shown, { i: i++, owner: ally ? hero.name : null }); units += 1; }
        const turn = cur && cur.hid === hid && (cur.kind === 'player' || cur.kind === 'pet');
        allies += `<div class="cb-team ${ally ? '' : 'is-mine'} ${turn ? 'is-turn' : ''} ${gone || fled ? 'is-out' : ''}" title="${esc(hero.name)}${showPet ? ` y ${esc(pet.name)}` : ''}">${team}</div>`;
        teams += 1;
      }
    } else {
      const showPet = p.pet && (p.pet.health > 0 || (Fx() && Fx().isDying('pet')) || (snap && snap.pet > 0));
      allies = playerCard(p, cur && cur.kind === 'player', c, shown) + (showPet ? petCard(p.pet, cur && cur.kind === 'pet', shown) : '');
      units += 1 + (showPet ? 1 : 0);
      for (const a of summonsOf(c, 'solo', snap)) { allies += summonCard(a, cur, shown, { i: 2 }); units += 1; }
    }

    // v3.22.1: con mucha gente en la pelea, los caídos se van de la arena y quedan en una pila
    // (antes 13 tentáculos caídos ocupaban dos filas y la arena se partía en tres); se cuentan arriba, al lado de la ronda
    const pile = pileDead(c);
    const card = (e, i, o) => enemyCard(e, i, e.instanceId === targetId && !frozen, cur && cur.kind === 'enemy' && cur.id === e.instanceId, shown, o);
    // v3.23.3: el Kraken y sus tentáculos van juntos, como una sola criatura (él al medio, los brazos alrededor)
    const lairs = lairsOf(c, snap);
    const inLair = new Set();
    for (const l of lairs) { inLair.add(l.boss.instanceId); for (const t of l.arms) inLair.add(t.instanceId); }
    const lairHtml = lairs.map((l) => {
      const idx = (e) => c.enemies.indexOf(e);
      const half = Math.ceil(l.arms.length / 2);
      const left = l.arms.slice(0, half);
      const right = l.arms.slice(half);
      const per = Math.max(left.length, right.length);
      const cols = per > 4 ? Math.ceil(per / 2) : per;
      const arm = (t, j, side) => {
        // d: lejos del Kraken (0 = el más cerca); los de cerca se levantan más
        const col = j % cols;
        const d = side === 'l' ? cols - 1 - col : col;
        if (isFallen(t, snap)) return `<span class="cb-arm-gone" style="--d:${d}" title="${esc(t.displayName)} (cortado)" aria-hidden="true"><i></i></span>`;
        return card(t, idx(t), { arm: true, d });
      };
      return `
        <div class="cb-lair" style="--cols:${cols}" data-lair="${esc(l.boss.instanceId)}">
          <div class="cb-lair-arms is-left">${left.map((t, j) => arm(t, j, 'l')).join('')}</div>
          <div class="cb-lair-boss">${card(l.boss, idx(l.boss), { lair: true })}</div>
          <div class="cb-lair-arms is-right">${right.map((t, j) => arm(t, j, 'r')).join('')}</div>
        </div>`;
    }).join('');
    const cards = lairHtml + c.enemies.map((e, i) => {
      if (inLair.has(e.instanceId) || (pile && isFallen(e, snap))) return '';
      const v = vanishOf(c, e, snap);
      return v === 'gone' ? '' : card(e, i, { vanish: v });
    }).join('');
    const bossCls = `${c.enemies.some((e) => e.category === 'boss') ? 'has-boss' : ''} ${lairs.length ? 'has-lair' : ''}`;
    // v3.24.0: cada jefe con su lugar (fondo, trono, criaturas alrededor…); ver js/views/jefes-escena.js
    const stageCls = A.BossStage ? A.BossStage.arenaCls(c) : '';
    // v3.24.1: en grupo (más de una fila), el jefe va solo arriba, al medio, y sus criaturas abajo
    const stackCls = stageCls && hasMinions(c) && (unitCount(c) > 6 || crowdedFor === c.id) ? 'is-stacked' : '';
    // v3.299.0 (Anibal: "que el grupo sea 10 personas"): con 5 equipos o más, la arena pasa a cuadrícula
    // (los héroes con sus mascotas a la izquierda, en filas de 4 equipos; las criaturas a la derecha). Ver css/grupo-grande.css.
    const horde = c.party && teams >= 5;
    const foesUp = c.enemies.filter((e) => !(pile && isFallen(e, snap)) && vanishOf(c, e, snap) !== 'gone').length;
    const ecols = foesUp <= 1 ? 1 : foesUp <= 4 ? 2 : foesUp <= 9 ? 3 : 4;

    return `
      <div class="cb-arena ${arenaBg()} ${c.ambush ? 'is-ambush' : ''} ${c.party ? 'is-party' : ''} ${c.duel ? 'is-duel' : ''} ${units >= 10 ? 'is-packed' : ''} ${bossCls} ${stageCls} ${stackCls} units-${Math.min(units, 9)} enemies-${Math.min(n, 5)}${horde ? ` is-horde ecols-${ecols} trows-${Math.ceil(teams / 4)}` : ''}" data-sec="arena">
        ${bossArt(c, stageCls) || (stageCls ? '' : arenaArt())}${stageCls && A.BossStage ? A.BossStage.sceneHtml(c) : ''}
        <div class="cb-side cb-allies ${c.party ? `has-teams teams-${Math.min(teams, 4)}` : ''}">
          ${allies}
        </div>
        <div class="cb-vs" aria-hidden="true"></div>
        <div class="cb-side cb-enemies">
          ${cards}
        </div>
      </div>`;
  }

  function pct(cur, max) {
    if (!max) return 0;
    return Math.max(0, Math.min(100, Math.round((cur / max) * 100)));
  }

  function mods(entity) {
    return A.Balance && A.Balance.statusMods ? A.Balance.statusMods(entity) : { attackPenalty: 0, defensePenalty: 0 };
  }

  // v3.16: qué clase de efecto es (para el color de la burbuja) y qué hace
  const FX_KIND = {
    bleed: 'is-dot', poison: 'is-dot', fire: 'is-dot', corrode: 'is-bad', weak: 'is-bad', shred: 'is-bad', noheal: 'is-bad', curse: 'is-bad', cold: 'is-bad', blind: 'is-bad',
    stun: 'is-ctrl', sleep: 'is-ctrl', fear: 'is-ctrl', grab: 'is-ctrl', prone: 'is-ctrl', silence: 'is-ctrl', shock: 'is-ctrl', stagger: 'is-ctrl', exposed: 'is-bad', charm: 'is-ctrl', slow: 'is-ctrl', petrify: 'is-ctrl', wet: 'is-bad',
    buff: 'is-good', rally: 'is-good', guard: 'is-good', fury: 'is-good', vigor: 'is-good',
  };
  const FX_WHAT = {
    bleed: 'pierde vida en cada turno', poison: 'pierde vida en cada turno', fire: 'pierde vida en cada turno',
    cold: '−2 de defensa y −1 de precisión por carga', blind: '−4 de precisión', shock: 'puede quedar aturdido',
    stun: 'pierde el turno', silence: 'no puede usar magia', noheal: 'se cura la mitad',
    vigor: 'tiene más vida máxima; al terminar, esa vida de más se va',
    prone: '−3 de defensa: es más fácil pegarle', fear: '−2 de precisión y −1 de daño', grab: '−2 de precisión',
    corrode: '−2 de armadura', weak: '−2 de daño', shred: '−2 de armadura', guard: 'más defensa: cuesta más pegarle', exposed: 'menos defensa',
    charm: 'no puede atacar al que lo encantó (sí curarse o pegarle a otro)', slow: 'juega último en la ronda', petrify: '−2 de defensa; al empezar su turno queda de piedra (pierde el turno, le pegan la mitad)', wet: 'el rayo le pega la mitad más y el fuego la mitad',
  };
  // v3.44.4: lo que cambia, escrito en la chapita (así se ve sin pasar el mouse)
  const FX_TAG = { prone: '−3 DEF', blind: '−4 PREC', fear: '−2 PREC', grab: '−2 PREC', corrode: '−2 ARM', shred: '−2 ARM', weak: '−2 DAÑO', cold: '−2 DEF' };

  /** v3.19: quemado, veneno, sangrado, frío o electrizado se ven sobre la criatura mientras duran. */
  const AURA_TYPES = { fire: 'fire', burn: 'fire', poison: 'poison', bleed: 'bleed', cold: 'cold', freeze: 'cold', shock: 'shock', curse: 'curse' };
  function auraHtml(effects, dead) {
    if (dead || !effects || !effects.length) return '';
    const seen = new Set();
    for (const ef of effects) { const t = AURA_TYPES[ef.type]; if (t) seen.add(t); }
    return [...seen].slice(0, 2).map((t) => `<span class="cb-aura${A.FxB?.has('aura-' + t) ? ' has-b' : ''} is-${t}" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>`).join('');
  }

  function tagOf(ef) {
    let t = FX_TAG[ef.type];
    if (ef.type === 'guard') t = `+${Number(ef.value) || 1} DEF`;
    if (ef.type === 'exposed') t = `−${Number(ef.value) || 1} DEF`;
    // v3.56.1: la maldición dice cuánto baja (antes solo se veía la calavera y los turnos)
    if (ef.type === 'curse') { const v = Number(ef.value) || 1; t = `−${v} PREC −${v} DEF`; }
    if (ef.type === 'noheal') t = 'MEDIA CURA';
    if (ef.type === 'silence') t = 'SIN MAGIA';
    if (ef.type === 'stun') t = 'PIERDE TURNO';
    // v3.234.0
    if (ef.type === 'charm') t = 'NO ATACA';
    if (ef.type === 'slow') t = 'ÚLTIMO';
    if (ef.type === 'petrify') t = ef.stone ? 'DE PIEDRA' : '−2 DEF';
    if (ef.type === 'wet') t = 'MOJADO';
    // v3.119.0: el número va pegado a su palabra (si no entra, corta entre "−2 PREC" y "−2 DEF")
    return t ? `<i class="cb-fx-tag">${t.replace(/([−+]\d+) /g, '$1\u00a0')}</i>` : '';
  }
  // v3.119.0: cada chapita es un cuadrito con dibujo; los efectos sin ícono propio usan este
  const FX_ICON_SPARE = { noheal: 'heart', silence: 'skull', blind: 'eye', bleed: 'blood' };
  function effectsHtml(effects) {
    const list = effects || [];
    if (!list.length) return '';
    // v3.21.7: bajan en dos filas al lado del dado (antes una sola fila se metía abajo del dado)
    const max = list.length > 6 ? 5 : 6;
    const chips = list.slice(0, max).map((ef) => {
      // v2.4: mejoras de pociones y pergaminos, aturdido y maldición también se ven
      const ch = A.ItemFx ? A.ItemFx.chip(ef) : { icon: ef.type, label: A.Combat.effectLabel ? A.Combat.effectLabel(ef.type) : ef.type, cls: ef.type };
      // v3.16: color según lo que hace (daño, control o mejora), qué hace en el título y aviso cuando le queda 1 turno
      const kind = FX_KIND[ef.type] || (ef.type === 'buff' ? 'is-good' : 'is-bad');
      // v3.256.0: las mejoras dicen qué suben (antes solo el nombre, "Fuerza")
      const bx = ef.type === 'buff' && A.ItemFx && A.ItemFx.buffExplain ? A.ItemFx.buffExplain(ef) : '';
      const what = FX_WHAT[ef.type] ? ` (${FX_WHAT[ef.type]})` : bx ? ` (${bx})` : '';
      const ending = ef.turns === 1 ? ' is-ending' : '';
      const left = ef.turns === 1 ? 'último turno' : `${ef.turns} turnos más`;
      // v3.22.4: cargas acumuladas (x2, x3)
      const st = ef.stacks > 1 ? ef.stacks : 0;
      const stTxt = st ? ` (x${st}, acumulado)` : '';
      const stB = st ? `<u class="cb-fx-n">x${st}</u>` : '';
      return `<span class="cb-fx effect-${esc(ch.cls || ef.type)} ${kind}${ending}${st ? ' is-stacked' : ''}" title="${esc(ch.label)}${esc(what)}${stTxt}: ${left}">${(A.IconosB && A.IconosB.effect(ef, 16)) || icon(ch.icon, 16, 'px-soft') || icon(FX_ICON_SPARE[ef.type] || 'star', 16, 'px-soft')}${tagOf(ef)}${stB}<b>${ef.turns}</b></span>`;
    }).join('');
    const more = list.length > max ? `<span class="cb-fx cb-fx-more" title="${list.length - max} efectos más">+${list.length - max}</span>` : '';
    return `<div class="cb-fx-row">${chips}${more}</div>`;
  }

  /** state: true o 'down' (bajó por un estado) · 'up' (subió: envalentonado, en guardia...). */
  // v3.2: en las tarjetas angostas (mucha gente en la pelea) el nombre del número se vuelve un dibujito,
  // así el valor (el daño, sobre todo) entra entero
  const STAT_ICON = { PREC: 'target', 'DAÑO': 'swords', ARM: 'shield', VEL: 'boot' };
  function stat(label, value, title, state) {
    const long = String(value).length > 5 ? 'is-long' : '';
    const cls = state === 'up' ? 'is-up' : state ? 'is-down' : '';
    const ic = STAT_ICON[label] ? `<em class="cb-stat-ic" aria-hidden="true">${icon(STAT_ICON[label], 12, 'px-soft')}</em>` : '';
    return `<span class="cb-stat ${cls} ${long}" title="${esc(title)}"><i>${label}</i>${ic}<b>${esc(value)}</b></span>`;
  }

  /** v2.5: los números reales de la criatura en esta pelea (estados y pasivas incluidos). */
  function enemyNow(e) {
    if (A.Combat.enemyStats) return A.Combat.enemyStats(e);
    const m = mods(e);
    return { attack: (e.attack || 0) - m.attackPenalty, defense: (e.difficulty || 10) - m.defensePenalty, armor: e.armor || 0 };
  }
  const updown = (now, base) => (now > base ? 'up' : now < base ? 'down' : null);

  /** v3.51.3: promedio de una tirada ("2d6+5" -> 12) para comparar el daño con y sin efectos. */
  function diceAvg(txt) {
    let sum = 0;
    String(txt || '').replace(/\s+/g, '').replace(/([+-]?)(\d+)(?:d(\d+))?/g, (_, sg, a, b) => {
      const v = b ? Number(a) * (Number(b) + 1) / 2 : Number(a);
      sum += sg === '-' ? -v : v;
      return '';
    });
    return sum;
  }

  /** v3.51.3: los números del héroe sin sus efectos (fuerza, miedo, frío...), para pintar lo que cambió. */
  function playerBase(p) {
    const keep = p.effects;
    try {
      p.effects = [];
      const st = A.Balance.playerCombatStats(p);
      const comp = A.Combat.composePlayerDamage ? A.Combat.composePlayerDamage(p) : null;
      return { st, dmg: comp ? comp.expression : null };
    } catch (e) { return null; } finally { p.effects = keep; }
  }
  /** Sube o baja según el promedio del daño. */
  function dmgUpdown(now, base) {
    if (base == null) return null;
    return updown(diceAvg(now), diceAvg(base));
  }

  /** "2d4+1" con +1 -> "2d4+2"; si no se puede leer, "2d4+1+1". */
  function withFlat(dice, n) {
    if (!n) return dice;
    const m = /^(\d+d\d+)([+-]\d+)?$/.exec(dice);
    if (!m) return `${dice}${n > 0 ? '+' : ''}${n}`;
    const total = (m[2] ? Number(m[2]) : 0) + n;
    return total ? `${m[1]}${total > 0 ? '+' : ''}${total}` : m[1];
  }

  function unitCard(u) {
    const hpP = pct(u.hp, u.hpMax);
    const hpState = hpP < 25 ? 'is-critical' : hpP < 50 ? 'is-warning' : '';
    const sub = u.sub
      ? `<div class="cb-subbar ${u.sub.cls}" title="${esc(u.sub.title)}"><span style="width:${pct(u.sub.cur, u.sub.max)}%"></span></div>`
      : '<div class="cb-subbar is-empty" aria-hidden="true"></div>';
    // v3.71.0: tarjeta compacta: el dado de defensa a la izquierda, con su lugar propio
    const hasDc = u.dc != null && !!(A.ItemSprites && A.ItemSprites.dcBadge);
    const tag = u.clickable ? 'button' : 'div';
    const cls = ['cb-unit', `is-${u.kind}`, u.cat ? `cat-${u.cat}` : '', u.elite ? 'is-elite' : '',
      u.lk || '', u.isActive ? 'is-active' : '', u.isTarget ? 'is-target' : '', u.dead ? 'is-dead' : '', u.ko ? 'is-ko' : '',
      u.dead && u.vanish != null ? 'is-vanishing' : '',
      !u.dead && (u.effects || []).some((e) => e.type === 'curse') ? 'is-cursed' : ''].filter(Boolean).join(' ');
    const attrs = [
      tag === 'button' ? 'type="button"' : '',
      `class="${cls}"`,
      `data-fx-key="${esc(u.key)}"`,
      u.targetId ? `data-target="${esc(u.targetId)}"` : '',
      `style="--i:${u.i || 0}${u.d != null ? `;--d:${u.d}` : ''}${u.dead && u.vanish != null ? `;--vt:-${u.vanish}ms` : ''}"`,
      u.dead && tag === 'button' ? 'disabled' : '',
      `title="${esc(u.title || u.name)}"`,
    ].filter(Boolean).join(' ');
    // v3.103.2: en la línea del nombre va solo el nivel; las chapitas (Aliado, raza, élite...) cuelgan del borde de arriba,
    // así todas las tarjetas son iguales y el nombre y el nivel siempre entran
    const allBadges = u.badges || '';
    const lvlM = hasDc ? allBadges.match(/<span class="cb-badge is-(?:gold|green|lvl)\b[^>]*>[^<]*<\/span>/) : null;
    const lvlBadge = hasDc ? (lvlM ? lvlM[0] : '') : allBadges;
    const tagBadges = hasDc ? (lvlM ? allBadges.replace(lvlM[0], '') : allBadges) : '';
    return `
      <${tag} ${attrs}>
        <div class="cb-sprite">
          ${effectsHtml(u.effects)}
          ${u.sprite}
          ${auraHtml(u.effects, u.dead)}
          <span class="cb-shadow"></span>
          ${u.isTarget && !u.dead ? '<span class="cb-target-mark" aria-label="objetivo">▼</span>' : ''}
        </div>
        <div class="cb-plate${hasDc ? ' has-def' : ''}">
          ${u.ribbon && !hasDc ? `<span class="cb-ribbon ${u.ribbon.cls}" title="${esc(u.ribbon.title)}">${esc(u.ribbon.text)}</span>` : ''}
          ${hasDc ? `<div class="cb-def" title="${esc(u.dcTitle || '')}">${A.ItemSprites.dcBadge(u.dc, { size: 40, cls: `cb-dc${u.dcMod ? ` is-${u.dcMod}` : ''}`, title: u.dcTitle })}<i>Defensa</i></div>` : ''}
          <div class="cb-plate-main">
            <div class="cb-plate-head">
              <span class="cb-name">${esc(u.name)}</span>
              <span class="cb-badges">${lvlBadge}</span>
              ${tagBadges ? `<span class="cb-tags">${tagBadges}</span>` : ''}
              ${u.ribbon && hasDc ? `<span class="cb-ribbon is-inline ${u.ribbon.cls}" title="${esc(u.ribbon.title)}">${esc(u.ribbon.text)}</span>` : ''}
            </div>
            <div class="cb-hp">
              <div class="bar ${u.barCls} ${hpState}"><i class="bar-lag" style="width:${hpP}%"></i><span data-bar-key="hp:${esc(u.key)}" data-bar-owner="${esc(u.key)}" style="width:${hpP}%"></span></div>
              <span class="cb-hp-num num">${Math.max(0, u.hp)}<small>/${u.hpMax}</small></span>
            </div>
            ${sub}
            <div class="cb-stats">${u.stats.join('')}</div>
            ${u.intent || ''}
          </div>
        </div>
        ${u.dead ? `<div class="cb-dead-tag ${u.deadTag ? 'is-left' : ''}">${esc(u.deadTag || 'Caído')}</div>` : ''}
      </${tag}>`;
  }

  function playerCard(p, isActive, c, shown, o = {}) {
    const key = o.key || 'player';
    const race = A.Data.getById('races', p.raceId);
    const st = A.Balance && A.Balance.playerCombatStats ? A.Balance.playerCombatStats(p) : { attack: 0, defense: 10, armor: 0 };
    const m = mods(p);
    const composed = A.Combat.composePlayerDamage ? A.Combat.composePlayerDamage(p) : null;
    const dmg = composed ? (A.Utils.compactDice ? A.Utils.compactDice(composed.expression) : String(composed.expression).replace(/\s+/g, '')) : '1d3';
    const dmgTip = composed && composed.components ? composed.components.map((x) => `${x.label}: ${x.expr}`).join(' · ') : 'Daño de tu arma';
    const base = (p.effects || []).length && A.Balance && A.Balance.playerCombatStats ? playerBase(p) : null;
    // v3.268.0: si caíste, la vida baja al ritmo de los golpes que se ven (antes quedaba en 0 desde el primer golpe
    // y parecía que te seguían pegando estando caído); cuando ya se vio todo, 0 (aunque el rescate te deje con 1)
    const hp = c && c.result === 'defeat' ? shown(key, 0) : shown(key, p.hp);
    const mana = shown(o.key ? key.replace(/^hero:/, 'mana:') : 'mana', p.mana);
    // v3.1: blindaje del Robot que queda en esta pelea
    const shield = c && !c.result && A.Passives && A.Passives.shieldLeft ? A.Passives.shieldLeft(c, p) : 0;
    const shieldBadge = shield > 0 ? `<span class="cb-badge is-shield" title="Blindaje: frena ${shield} de daño antes de que te toque la vida">${icon('shield', 12)}${shield}</span>` : '';
    // v3.9: Sed de sangre (gotas y Frenesí) y Sangre lunar (forma bestial), a la vista
    let raceBadge = '';
    const live = c && !c.result && A.Passives;
    const bi = live && A.Passives.bloodInfo ? A.Passives.bloodInfo(c, p) : null;
    if (bi) raceBadge = bi.frenzy > 0 ? `<span class="cb-badge is-frenzy" title="Frenesí vampírico: pegás más fuerte y robás más vida (${bi.frenzy} turno${bi.frenzy === 1 ? '' : 's'})">Frenesí ${bi.frenzy}</span>`
      : `<span class="cb-badge is-blood" title="Gotas de sangre: con ${bi.max}, Frenesí vampírico">${icon('heart', 12)}${bi.pending ? bi.max : bi.charges}/${bi.max}</span>`;
    const li = live && A.Passives.lunarInfo ? A.Passives.lunarInfo(c, p) : null;
    if (li && li.beast) raceBadge = `<span class="cb-badge is-beast" title="Forma bestial: más daño y algo de vida al empezar el turno (${li.healed}/${li.cap} en esta pelea)">${icon('moon', 12)}Bestia</span>`;
    // v3.11: Núcleo de sobrecarga (cargas), Instinto salvaje (si te hirieron), la nave nodriza y la Bendición que te protege
    const ci = live && A.Passives.coreInfo ? A.Passives.coreInfo(c, p) : null;
    if (ci) raceBadge = `<span class="cb-badge is-core ${ci.charges >= ci.max - 1 ? 'is-hot' : ''}" title="Núcleo de sobrecarga: con ${ci.max} golpes que aciertan, descarga">${icon('spark', 12)}${ci.charges}/${ci.max}</span>`;
    const ii = live && A.Passives.instinctInfo ? A.Passives.instinctInfo(c, p) : null;
    if (ii && ii.angry) raceBadge = `<span class="cb-badge is-fury" title="Instinto salvaje: te hirieron, tu próximo golpe que acierta pega +${ii.n}">${icon('fist', 12)}+${ii.n}</span>`;
    const oi = live && A.Passives.orbitalInfo ? A.Passives.orbitalInfo(c, p) : null;
    if (oi) raceBadge = oi.ready ? `<span class="cb-badge is-orbital" title="Apoyo orbital: la nave dispara con tu próximo hechizo de daño">${icon('signal', 12)}Nave</span>`
      : `<span class="cb-badge is-orbital is-wait" title="La nave nodriza se recarga: lista en ${oi.wait} turno${oi.wait === 1 ? '' : 's'} tuyo${oi.wait === 1 ? '' : 's'}">${icon('signal', 12)}${oi.wait}</span>`;
    const bo = live && A.Passives.blessOn ? A.Passives.blessOn(c, p) : null;
    const blessBadge = bo ? `<span class="cb-badge is-bless" title="Bendición divina${bo.byName ? ` de ${bo.byName}` : ''}: el próximo golpe que recibas pega ${bo.amount} menos">${icon('sun', 12)}${bo.amount}</span>` : '';
    return unitCard({
      kind: o.ally ? 'player is-ally' : 'player', key, i: o.i || 0, isActive,
      // v3.3: el que huyó (o se desconectó) ya no está en la pelea
      dead: !!(o.gone || o.fled || o.yielded), deadTag: o.yielded ? 'Se rindió' : o.fled ? 'Huyó' : o.gone ? 'Se fue' : '',
      ko: !o.gone && !o.fled && !o.yielded && hp <= 0 && !!c.party,
      name: p.name, title: `${p.name} · ${race ? race.name : ''} de nivel ${p.level}${o.ally ? ' (tu compañero)' : ''}`,
      badges: `${o.ally ? `<span class="cb-badge is-ally" title="Tu compañero">${c && c.duel ? 'Equipo' : 'Aliado'}</span>` : ''}${c && !c.result && A.Destreza && A.Destreza.isCovered(c, p) ? `<span class="cb-badge is-cover" title="Cubierto: hasta su próximo turno, los golpes le pegan la mitad">${icon('shield', 12)}Cubierto</span>` : ''}${shieldBadge}${raceBadge}${blessBadge}<span class="cb-badge is-gold">Nv ${p.level}</span>`,
      sprite: A.Sprites ? A.Sprites.heroFor(p, { size: 128 }) : '',
      lk: A.Oficios && A.Oficios.frameCls ? A.Oficios.frameCls(p) : '', // v3.21.8: su marco
      hp, hpMax: p.maxHp, barCls: 'bar-hp',
      sub: p.hasMagic ? { cls: 'is-mana', cur: mana, max: p.maxMana, title: `Maná ${mana}/${p.maxMana}` } : null,
      effects: p.effects,
      dc: st.defense,
      dcMod: base ? updown(st.defense, base.st.defense) : null,
      dcTitle: o.ally ? `Defensa de ${p.name}: ${st.defense}.` : `Tu defensa: un enemigo tiene que llegar a ${st.defense} (dado de 20 + su precisión) para pegarte.${m.defensePenalty > 0 ? ' Bajó por el frío.' : ''}`,
      stats: [
        // v3.51.3: verde si un efecto lo sube, rojo si lo baja (como el dado de defensa)
        stat('PREC', `+${st.attack || 0}`, 'Precisión: lo que sumás al dado de 20 para acertar', base ? updown(st.attack || 0, base.st.attack || 0) : (m.attackPenalty > 0)),
        stat('DAÑO', dmg, dmgTip, base && composed ? dmgUpdown(composed.expression, base.dmg) : null),
        stat('ARM', st.armor || 0, 'Armadura: se resta a cada golpe que recibís', base ? updown(st.armor || 0, base.st.armor || 0) : null),
        stat('VEL', st.speed || 10, 'Velocidad: el más rápido actúa primero', base ? updown(st.speed || 10, base.st.speed || 10) : null),
      ],
    });
  }

  /** v3.11: los aliados invocados de un héroe (el lobo del Aullido) que siguen o se están yendo. */
  function summonsOf(c, owner, snap) {
    return (c.allies || []).filter((a) => a.owner === owner && ((a.hp > 0 && a.attacksLeft > 0) || (Fx() && Fx().isDying(`ally:${a.aid}`)) || (snap && snap[`ally:${a.aid}`] > 0 && a.attacksLeft > 0)));
  }
  function summonCard(a, cur, shown, o = {}) {
    const key = `ally:${a.aid}`;
    const hp = shown(key, a.hp);
    const isActive = !!(cur && cur.kind === 'ally' && cur.aid === a.aid);
    const left = Math.max(0, a.attacksLeft);
    return unitCard({
      kind: o.owner ? 'pet is-summon is-ally' : 'pet is-summon', key, i: o.i != null ? o.i : 2, isActive, ko: hp <= 0,
      name: a.name, title: `${a.name}: llegó con el Aullido de manada${o.owner ? ` de ${o.owner}` : ''}. Ataca ${left} ${left === 1 ? 'vez' : 'veces'} más y se va.`,
      badges: `<span class="cb-badge is-summon" title="Ataques que le quedan">${icon('paw', 12)}${left}</span>`,
      sprite: A.Sprites ? A.Sprites.html(a.species || 'lobo', { size: 96, flip: true }) : '',
      hp, hpMax: a.maxHp, barCls: 'bar-pet-hp',
      sub: { cls: 'is-summon', cur: left, max: a.maxAttacks || left, title: `Le quedan ${left} ataques` },
      effects: a.effects,
      dc: a.defense,
      dcTitle: `Una criatura tiene que llegar a ${a.defense} para pegarle.`,
      stats: [
        stat('PREC', `+${a.attack}`, 'Lo que suma al dado para acertar'),
        stat('DAÑO', String(a.damage).replace(/\s+/g, ''), 'Daño de cada mordida'),
        stat('ARM', a.armor || 0, 'Armadura'),
        stat('VEL', 12, 'Ataca al final de cada ronda'),
      ],
    });
  }

  function petCard(pet, isActive, shown, o = {}) {
    const key = o.key || 'pet';
    const lvl = pet.level || 1;
    const m = mods(pet);
    const atk = (pet.attack != null ? pet.attack : (A.Balance && A.Balance.Pet ? A.Balance.Pet.attack(lvl) : 1)) - m.attackPenalty;
    const hp = shown(key, pet.health);
    return unitCard({
      kind: o.owner ? 'pet is-ally' : 'pet', key, i: o.i != null ? o.i : 1, isActive, ko: hp <= 0,
      name: pet.name, title: o.owner ? `${pet.name}, la mascota de ${o.owner} (nivel ${lvl})` : `${pet.name}, tu mascota (nivel ${lvl})`,
      badges: `<span class="cb-badge is-green">Nv ${lvl}</span>`,
      sprite: A.Sprites ? A.Sprites.petHtml(pet, { size: 96 }) : '',
      hp, hpMax: pet.maxHealth, barCls: 'bar-pet-hp',
      sub: pet.food != null ? { cls: 'is-food', cur: pet.food, max: pet.maxFood || 10, title: `Saciedad ${pet.food}/${pet.maxFood || 10}` } : null,
      effects: pet.effects,
      dc: 8 + (pet.dodge || 0) - m.defensePenalty,
      dcMod: m.defensePenalty < 0 ? 'up' : m.defensePenalty > 0 ? 'down' : null,
      dcTitle: `Dificultad de tu mascota: un enemigo tiene que llegar a ${8 + (pet.dodge || 0) - m.defensePenalty} para pegarle.`,
      stats: [
        stat('PREC', `+${atk}`, 'Precisión de tu mascota: lo que suma al dado para acertar', m.attackPenalty > 0 ? 'down' : m.attackPenalty < 0 ? 'up' : null),
        // v3.51.3: el miedo o el grito de guerra también cambian su daño (y se pinta)
        stat('DAÑO', withFlat(String(pet.damage || '1d3').replace(/\s+/g, ''), -(m.damagePenalty || 0)), 'Daño de tu mascota', m.damagePenalty < 0 ? 'up' : m.damagePenalty > 0 ? 'down' : null),
        stat('ARM', pet.armor || 0, 'Armadura de tu mascota'),
        stat('VEL', pet.speed || 10, 'Velocidad de tu mascota'),
      ],
    });
  }

  function enemyCard(e, idx, isTarget, isActive, shown, o = {}) {
    const key = `enemy:${e.instanceId}`;
    const hp = shown(key, e.hp);
    const dying = Fx() && Fx().isDying(key);
    const dead = hp <= 0 && !dying;
    const cat = e.category || 'normal';
    const now = enemyNow(e);
    // v2.5: la élite lleva su marca (y le gana a "Fuerte")
    // (para que entre el nombre, la élite muestra su título en vez del nivel: "Lobo [ALFA]")
    const catBadge = (e.submerged ? '<span class="cb-badge is-submerged" title="Está bajo el agua: no le podés pegar hasta cortar sus tentáculos">Bajo el agua</span>' : '')
      + (e.elite ? `<span class="cb-badge is-elite" title="Criatura de élite (nivel ${e.tier}): más vida, más daño y mejor botín">${icon('elite', 16, 'cb-elite-ic')}${esc(e.eliteTitle || 'Élite')}</span>`
      : '');
    // v3.18: jefe, mini jefe y fuerte van como una cinta arriba de la tarjeta (así entra el nombre)
    const ribbon = e.elite ? '' : cat === 'boss' ? { cls: 'is-boss', text: 'Jefe', title: 'Jefe' }
      : cat === 'strong' ? { cls: 'is-strong', text: 'Fuerte', title: 'Criatura fuerte: más vida y pega más' } : null;
    const skillList = A.Skills ? A.Skills.listFor(e) : [];
    const shownName = e.elite && e.baseName ? `${e.baseName}${e.label ? ` ${e.label}` : ''}` : e.displayName;
    const skills = skillList.map((sk) => { const w = sk.desc || sk.text || sk.description || ''; return `${sk.name}${sk.family ? ' (rasgo de su familia)' : sk.phase ? ' (truco de jefe)' : sk.kind === 'passive' ? ' (pasiva)' : ''}${w ? `: ${w}` : ''}`; }).join('\n');
    const tails = A.Skills && A.Skills.tailsOf ? A.Skills.tailsOf(e) : 0;
    const fx = mods(e);
    // v2.5: envalentonado (+daño) o con miedo (-daño): se suma al dado ("2d4+1" -> "2d4+2")
    const dmgTxt = withFlat(String(e.damage || '1d3').replace(/\s+/g, ''), -(fx.damagePenalty || 0));
    const intent = ''; // v3.248.0, pedido de Anibal: no mostrar lo que va a hacer la criatura en su próximo turno
    return unitCard({
      intent,
      kind: `${e.submerged ? 'enemy is-submerged' : 'enemy'}${o.arm ? ' is-arm' : ''}${o.lair ? ' is-lair-boss' : ''}${A.BossStage ? A.BossStage.unitCls(A.State.combat, e) : ''}`,
      key, targetId: e.instanceId, clickable: !e.submerged, i: idx + 2, d: o.d,
      cat, elite: !!e.elite, isTarget: isTarget && !dead, isActive, dead, vanish: o.vanish,
      // v3.23.3: los brazos del Kraken, con su letra nomás (el resto, al pasar por encima)
      name: o.arm ? (e.label || shownName) : shownName,
      title: dead ? `${e.displayName} (caído)` : `${e.displayName}: tocá para apuntarle${o.arm ? `\nPrecisión +${now.attack} · Daño ${dmgTxt} · Armadura ${now.armor} · Velocidad ${e.speed || 10}` : ''}${A.Tactics && A.Tactics.describe ? (() => { const d = A.Tactics.describe(e); return `\n\nCómo pelea: ${d.styleName} (${d.iqName}). ${d.text}`; })() : ''}${skills ? `\n\nHabilidades:\n${skills}` : ''}`,
      badges: `<span class="cb-badge is-lvl" title="Nivel ${e.tier}">Nv ${e.tier}</span>${catBadge}`,
      ribbon,
      sprite: (A.Sprites ? A.Sprites.html(e, { size: 128 }) : '') + (A.BossStage ? A.BossStage.propsOf(A.State.combat, e) : ''),
      hp, hpMax: e.maxHp, barCls: 'bar-enemy-hp',
      // v3.8: las colas del kitsune (le crece una por turno)
      sub: tails ? { cls: 'is-tails', cur: tails, max: A.Skills.TAILS_MAX, title: `Colas: ${tails} de ${A.Skills.TAILS_MAX}` } : null,
      effects: e.effects,
      dc: now.defense,
      dcMod: updown(now.defense, e.difficulty || 10), // v3.44.1: con guardia se pone verde (más difícil de pegarle)
      dcDelta: now.defense - (e.difficulty || 10), // v3.44.4: "−3" abajo del dado (derribada) o "+3" (guardia)
      dcTitle: dcText(e, now.defense),
      stats: [
        stat('PREC', `+${now.attack}`, 'Precisión: lo que suma al dado de 20 para pegarte', updown(now.attack, e.attack || 0)),
        stat('DAÑO', dmgTxt, 'Daño de sus golpes', fx.damagePenalty < 0 ? 'up' : fx.damagePenalty > 0 ? 'down' : null),
        stat('ARM', now.armor, 'Armadura: se resta a tus golpes', updown(now.armor, e.armor || 0)),
        stat('VEL', e.speed || 10, 'Velocidad: el más rápido actúa primero'),
      ],
    });
  }

  /** v3.243.0: lo que va a hacer en su turno (Leer al enemigo). Va adentro de la tarjeta: no tapa nada. */
  function intentHtml(e, dmgTxt) {
    const it = e._intent;
    const c = A.State.combat;
    if (!it || !c || c.result || e.submerged) return '<div class="cb-intent is-empty" aria-hidden="true"></div>';
    const hurt = it.hurts > 0 || it.kind === 'attack';
    const cls = hurt ? (it.hurts === 2 ? 'is-area' : 'is-hurt') : /cura/.test(it.what) ? 'is-heal' : 'is-other';
    const ic = hurt ? (it.hurts === 2 ? 'fire' : 'swords') : /cura/.test(it.what) ? 'heart' : /llama/.test(it.what) ? 'skulls' : /cubre/.test(it.what) ? 'shield' : 'spark';
    const what = it.kind === 'attack' ? dmgTxt : it.what;
    const tip = `En su turno: ${it.name}${what ? ` (${what})` : ''}.${hurt ? ' Podés usar Cubrirse para que te pegue la mitad.' : ''} Si la aturdís, se le corta el plan.`;
    return `<div class="cb-intent ${cls}${it.big ? ' is-big' : ''}" title="${esc(tip)}">${icon(ic, 12)}<b>${esc(it.name)}</b>${what ? `<i>${esc(what)}</i>` : ''}</div>`;
  }

  /** Lo que tenés que sacar en el D20 para pegarle (con tu ataque). */
  function neededRoll(defense) {
    const p = A.State.player;
    const st = A.Balance && A.Balance.playerCombatStats ? A.Balance.playerCombatStats(p) : { attack: 0 };
    return Math.max(2, Math.min(20, defense - (st.attack || 0)));
  }

  function dcText(e, dcNow) {
    const dc = dcNow != null ? dcNow : (e.difficulty || 10);
    const need = neededRoll(dc);
    const base = e.difficulty || 10;
    const why = dc > base ? ` (${base} + ${dc - base}${(e.effects || []).some((f) => f.type === 'guard') ? ' de guardia' : ''})` : dc < base ? ` (${base} - ${base - dc})` : '';
    return `Dificultad del dado: ${dc}${why}. Con tu precisión necesitás sacar ${need} o más en el dado de 20${need >= 20 ? ' (solo con un 20)' : ''}.`;
  }

  // ============================================================
  // Narrador (las dos últimas frases)
  // ============================================================

  function voiceIcon() { return A.ItemSprites ? A.ItemSprites.icon(A.Voice && A.Voice.isOn() ? 'voice' : 'mute', { size: 22 }) : ''; }
  function voiceBtn() {
    if (!A.Voice || !A.Voice.supported()) return '';
    const snd = A.Sound ? A.Sound.button(18, 'cb-voice-btn cb-sound-btn') : '';
    return snd + `<button type="button" class="cb-voice-btn" data-combat-voice title="${A.Voice.isOn() ? 'Apagar la voz del narrador' : 'Que el narrador lea en voz alta'}">${voiceIcon()}</button>`;
  }

  function narratorParts(shown) {
    const picked = [];
    for (let i = shown.length - 1; i >= 0 && picked.length < 2; i--) {
      const e = shown[i];
      if (!e.say || !e.say.text) continue;
      if (e.fx && e.fx.kind === 'reward') continue; // el botín se ve en el resultado
      picked.unshift({ e, i });
    }
    if (!picked.length) {
      return { key: 'none', html: `<div class="cb-narrator" data-sec="narrator">${voiceBtn()}<p class="cb-say is-now tone-neutral">El aire se pone tenso…</p></div>` };
    }
    const last = picked[picked.length - 1];
    const prev = picked.length > 1 ? picked[0] : null;
    const key = `${last.i}:${last.e.ts}`;
    // v3.0: lo del compañero, contado sobre él
    const sl = sayFor(last.e);
    const sp = prev ? sayFor(prev.e) : null;
    return {
      key,
      html: `
        <div class="cb-narrator" data-sec="narrator" data-say="${esc(key)}" role="status" aria-live="polite">
          ${voiceBtn()}
          ${prev ? `<p class="cb-say is-prev tone-${prev.e.say.tone}">${whoTag(sp.who)}${esc(sp.text)}</p>` : ''}
          <p class="cb-say is-now tone-${last.e.say.tone}">${whoTag(sl.who)}${esc(sl.text)}</p>
        </div>`,
    };
  }

  // ============================================================
  // Acciones
  // ============================================================

  function waitingText(c, busy) {
    const cur = c && c.initiative ? c.initiative[c.currentActorIdx] : null;
    let txt = 'Nueva ronda…';
    const allyTurn = c && c.party && cur && cur.kind !== 'enemy' && cur.hid !== localHid();
    const owner = allyTurn ? heroOf(cur.hid) : null;
    if (iFled(c)) txt = 'Huiste de la pelea: tus compañeros siguen sin vos. Cuando terminen, cada uno sigue por su cuenta.';
    else if (c && c.duel && me() && (me().hp <= 0 || (c.yieldHids || []).includes(localHid()))) txt = 'Quedaste afuera del duelo: tu equipo sigue peleando. Si te curan, volvés.'; // v3.51
    else if (c && c.party && me() && me().hp <= 0) txt = 'Caíste: tus compañeros siguen peleando. Si ganan, te levantan (y con una hierba de la vida, ya mismo). Si pierden todos, se tira el dado de rescate.';
    else if (allyTurn && cur.kind === 'player' && c.duel && A.Duelo && A.Duelo.isRival(c, cur.hid)) txt = `Turno de ${esc(cur.name)} (rival): está eligiendo qué hacer…`; // v3.51
    else if (allyTurn && cur.kind === 'player') txt = `Turno de ${esc(cur.name)}: le toca elegir qué hacer…`;
    else if (allyTurn && cur.kind === 'pet') txt = `${esc(owner ? owner.name : 'Tu compañero')} le está dando una orden a ${esc(cur.name)}, su mascota…`; // v3.257.0
    else if (cur && cur.kind === 'player') txt = busy ? 'Ya casi es tu turno…' : 'Tu turno.';
    else if (cur && cur.kind === 'pet') txt = busy ? `Ya casi le toca a ${esc(cur.name)}, tu mascota…` : `Turno de ${esc(cur.name)}, tu mascota.`;
    else if (cur && cur.kind === 'ally') txt = `Turno de ${esc(cur.name)}…`;
    else if (cur && cur.kind === 'enemy') {
      const inst = c.enemies.find((e) => e.instanceId === cur.id);
      txt = `Turno de ${esc(inst ? inst.displayName : cur.name)}…`;
    } else if (cur) txt = 'Esperando…';
    if (queuedAction === 'attack') txt += ' <strong>Tu ataque sale apenas te toque.</strong>';
    return txt;
  }

  function tameInfoFor(c, p) {
    const alive = (c.enemies || []).filter((e) => e.hp > 0);
    if (p.pet || alive.length !== 1 || !A.Tame) return null;
    const one = alive[0];
    const data = A.Data.getById('enemies', one.id);
    if (!data || !data.tameable) return null;
    const check = A.Tame.canTame(data.id, one.instanceId);
    if (check.ok) return { instanceId: one.instanceId, chance: Math.round(A.Tame.chanceFor(data, one) * 100) };
    if (check.reason === 'missing-item') {
      const item = A.Data.getById('items', check.requiredItemId);
      return { instanceId: one.instanceId, disabled: true, tooltip: `Necesitás ${item ? item.name : check.requiredItemId} para intentar domarlo` };
    }
    if (check.reason === 'instance-failed') return { disabled: true, tooltip: 'Esta criatura ya desconfía de vos' };
    if (check.reason === 'level-too-low') return { disabled: true, tooltip: `Necesitás nivel ${check.requiredLevel} para domarla` };
    return null;
  }

  /**
   * v2.1: en tu turno se explica el golpe con los números de ESTA pelea:
   * con cuánto acertás (precisión) y cuánta vida sacás (daño).
   */
  function damageRangeVs(p, target, mult = 1) {
    try {
      const r = A.Combat.composePlayerDamage(p).range;
      const arm = target ? enemyNow(target).armor : 0;
      return { min: Math.max(1, r.min * mult - arm), max: Math.max(1, r.max * mult - arm) };
    } catch (err) { return null; }
  }
  const rangeTxt = (r) => (r.min === r.max ? `${r.min}` : `${r.min}&nbsp;a&nbsp;${r.max}`);

  function yourTurnText(c, p, target, need, hit) {
    if (!target || need == null) return '<strong>Tu turno.</strong> Elegí qué hacer.';
    const range = damageRangeVs(p, target);
    const many = A.Combat.aliveEnemies().length > 1;
    const name = esc(target.displayName || target.name);
    return `<strong>Tu turno</strong><span class="cb-aim-name">${name}</span>
      <span class="cb-aim-stats">Dado <b>${need}+</b>${hit == null ? '' : ` · Acierto <b>${Math.round(hit * 100)}%</b>`}${range ? ` · Daño <b>${rangeTxt(range)}</b>` : ''}</span>
      ${many ? `<small>Tocá otro ${c && c.duel ? 'rival' : 'enemigo'} para cambiar el objetivo.</small>` : ''}`;
  }

  function actionsHtml(c, frozen, ready, busy) {
    if (frozen) {
      // v3.268.0: pedido de Anibal: al terminar la pelea no se ve la barra vacía de abajo (queda su lugar para que nada salte)
      return `<section class="cb-actions is-waiting is-over" data-sec="actions" aria-hidden="true"><div class="cb-turn-line">&nbsp;</div><div class="cb-action-row is-empty"></div></section>`;
    }
    // v3.3: si huiste (y sos el que lleva el grupo), mirás cómo termina
    if (iFled(c)) {
      // v3.10: después de huir en grupo, elegís: seguir mirando o volver a tus cosas (la pelea sigue sin vos)
      return `<section class="cb-actions is-waiting is-fled" data-sec="actions"><div class="cb-turn-line">${icon('boot', 18)} ${waitingText(c, busy)}</div><div class="cb-action-row cb-fled-row"><button class="btn-ghost" data-fled-watch>${icon('eye', 16)}<span>Seguir mirando</span></button><button class="btn-primary" data-fled-leave>${icon('boot', 16)}<span>Volver a ${esc(placeName())}</span></button></div></section>`;
    }
    // v3.257.0: cuando termina tu héroe, los botones de tu mascota (ella no juega sola)
    if (A.PetOrdersUI && A.PetOrdersUI.isMine(c)) return A.PetOrdersUI.html(c, !busy);
    // v3.261.0: hechizos y objetos en la misma barra, con botones como los de la mascota
    if (A.BeltUI && A.BeltUI.kind()) {
      if (ready) return A.BeltUI.html();
      A.BeltUI.close();
    }
    const p = A.State.player;
    const spells = A.Combat.availableSpells();
    const items = A.Combat.availableItems();
    const tame = tameInfoFor(c, p);
    const target = A.Combat.getTarget();
    const hit = target && A.Combat.hitChanceVs ? A.Combat.hitChanceVs(target) : null;
    const need = target ? neededRoll(enemyNow(target).defense) : null;
    const flee = A.Combat.canFlee ? A.Combat.canFlee() : { ok: true };
    // v3.3: ¿queda alguien más en pie? (entonces huís vos solo)
    const alone = !!(c.party && partyHeroes(c).some((x) => !x.gone && !x.fled && x.hid !== localHid() && x.hero.hp > 0));
    const dmgRange = target ? damageRangeVs(p, target) : null;
    const power = A.Combat.powerInfo ? A.Combat.powerInfo() : null;
    const attackIcon = p.equipment && p.equipment.weapon && A.ItemSprites
      ? A.ItemSprites.html(p.equipment.weapon, { size: 32 }) : icon('fist', 32);
    // v3.285.0: después de actuar el turno sigue siendo tuyo: objetos y el botón Terminar turno
    const done = !!(ready && c.acted);
    const off = !ready || done;
    const endBtn = ready ? `
      <button type="button" class="cb-pet-end cb-end-turn" data-combat-action="end-turn" ${done ? '' : 'disabled'} title="${done ? 'Termina tu turno' : 'Primero tenés que atacar, usar una técnica o un hechizo'}">
        <span class="cb-pet-end-text">Terminar turno</span>
        <span class="cb-pet-end-hint">${done ? 'Ya actuaste' : 'Primero atacá'}</span>
      </button>` : '';

    // v3.72.0: barra de ranuras; cada botón con su tecla (1, 2, 3...)
    let keyN = 0;
    const btn = (action, iconHtml, label, opts = {}) => { keyN += 1; return `
      <button type="button" class="combat-action-btn cb-btn ${opts.cls || ''}" data-combat-action="${action}" data-key="${keyN}" ${opts.disabled ? 'disabled' : ''} title="${esc(opts.title || label)} (tecla ${keyN})" ${opts.attrs || ''}>
        <span class="cb-key" aria-hidden="true">${keyN}</span>
        <span class="cb-btn-icon">${A.CombatIcons?.action(action, A.Balance.classOf(p), !!c.duel) || iconHtml}</span>
        <span class="cb-btn-text">
          <span class="combat-action-label">${label}</span>
          <span class="cb-btn-hint">${opts.hint || '&nbsp;'}</span>
          ${opts.hint2 ? `<span class="cb-btn-hint is-2">${opts.hint2}</span>` : ''}
        </span>
      </button>`; };

    return `
      <section class="cb-actions has-slots ${ready ? 'is-your-turn has-end' : 'is-waiting'}${done ? ' is-done' : ''}" data-sec="actions">
        <div class="cb-turn-line">${done ? '<strong>Ya actuaste</strong><span class="cb-aim-name">Podés usar un objeto</span><small>Cuando quieras, tocá Terminar turno.</small>' : ready ? yourTurnText(c, p, target, need, hit) : waitingText(c, busy)}</div>
        <div class="combat-action-row cb-action-row">
          ${queuedAction === 'attack' && !ready ? btn('attack', attackIcon, 'Atacar', {
            cls: 'is-primary is-queued',
            title: 'Tu ataque está en cola: sale apenas te toque. Tocalo de nuevo para cancelarlo.',
            hint: 'Sale apenas te toque',
            hint2: 'Tocá de nuevo para cancelar',
          }) : btn('attack', attackIcon, A.Balance.classOf(p) === 'mage' ? 'Disparo mágico' : 'Atacar', {
            cls: 'is-primary', disabled: done, // v3.285.0: ya actuaste
            title: ready ? (A.Balance.classOf(p) === 'mage' ? 'Un disparo con tu bastón (no gasta maná): si acierta, te devuelve maná' : 'Atacar al objetivo marcado') : 'Tocalo ahora y atacás apenas te toque',
            hint: need != null ? `Acierto ${hit != null ? `${Math.round(hit * 100)}% ` : ''}(${need}+)` : '',
            hint2: dmgRange ? `Daño ${rangeTxt(dmgRange)}` : '',
          })}
          ${target && A.DexUI ? A.DexUI.aimHtml(target, false) : ''}
          ${power ? btn('power', icon('swords', 32), 'Golpe fuerte', {
            cls: power.ready ? 'is-power' : '',
            disabled: off || !power.ready,
            // v3.61.0: gasta furia (se junta al pegar${' '}y, los guerreros, también al recibir golpes)
            title: `${power.mult === 2 ? 'Un ataque con el doble de daño' : 'Un ataque con la mitad más de daño'}. Gasta ${power.cost} de furia. La furia se junta ${A.Balance.classOf(p) === 'warrior' ? 'cada vez que acertás un golpe y cada vez que te pegan' : 'cada vez que acertás un golpe con el arma'}.`,
            hint: power.ready ? (target ? `Daño ${rangeTxt(damageRangeVs(p, target, power.mult))}` : (power.mult === 2 ? 'Doble daño' : '+50% de daño')) : `Falta${power.need === 1 ? '' : 'n'} ${power.need} de furia`,
            hint2: `Furia ${power.fury} · gasta ${power.cost}`,
          }) : ''}
          ${(() => {
            // v3.10: la técnica de nacimiento del guerrero (una vez por pelea)
            const tq = A.Combat.techniqueInfo ? A.Combat.techniqueInfo() : null;
            // v3.13: con técnicas de disciplina, un botón "Técnicas" que abre la lista
            const disc = A.Combat.disciplineInfo ? A.Combat.disciplineInfo() : [];
            if (disc.length) {
              const nReady = disc.filter((t) => t.ready).length + (tq && !tq.used ? 1 : 0);
              return btn('techs', icon('swords', 32), 'Técnicas', {
                cls: nReady ? 'is-power' : '',
                disabled: off || !nReady,
                title: nReady ? 'Tus técnicas: gastan energía, que vuelve un poco cada turno' : 'Todas en espera o sin energía',
                hint: nReady ? `${nReady} ${nReady === 1 ? 'lista' : 'listas'}` : 'En espera',
                hint2: A.Techniques && A.Techniques.energyMax ? `Energía ${A.Techniques.energyOf(c, p)}/${A.Techniques.energyMax(p)}` : '',
              });
            }
            if (!tq) return '';
            return btn('technique', A.PowerArt && A.PowerArt.has(tq.id) ? A.PowerArt.html(tq.id, 32) : icon(tq.icon, 32), tq.name, {
              cls: tq.used ? '' : 'is-power',
              disabled: off || tq.used,
              title: tq.used ? 'Ya la usaste en esta pelea' : tq.text,
              hint: tq.used ? 'Ya la usaste' : 'Una vez por pelea',
              hint2: tq.used ? '' : (tq.free ? 'Y pegás igual' : ''),
            });
          })()}
          ${p.hasMagic ? (() => {
            // v3.4: el mago necesita su arma de mago puesta
            const cast = A.Balance && A.Balance.canCast ? A.Balance.canCast(p) : { ok: true };
            return btn('spell', icon('spell', 32), 'Hechizo', {
              disabled: off || spells.length === 0 || !cast.ok,
              title: !cast.ok ? cast.why : spells.length === 0 ? 'No conocés hechizos' : 'Lanzar un hechizo',
              hint: !cast.ok ? 'Sin arma mágica' : `${p.mana}/${p.maxMana} maná`,
            });
          })() : ''}
          ${btn('item', icon('potion', 32), 'Objeto', {
            disabled: !ready || items.length === 0 || (done && A.Combat.itemsLeft && !A.Combat.itemsLeft()),
            // v3.3: pociones, comida y hierbas no gastan el turno (hasta 3)
            title: items.length === 0 ? 'No tenés pociones, comida ni pergaminos' : 'Pociones, comida, hierbas y pergaminos no gastan tu turno (hasta 3).',
            hint: items.length ? `${items.length} a mano` : 'nada a mano',
            hint2: items.length && A.Combat.itemsLeft ? (A.Combat.itemsLeft() < 3 ? `Quedan ${A.Combat.itemsLeft()} este turno` : 'No gasta el turno') : '',
          })}
          ${tame ? btn('tame', icon('paw', 32), 'Domar', {
            cls: 'combat-action-tame',
            disabled: off || tame.disabled,
            title: tame.tooltip || 'Intentar domesticarla',
            hint: tame.chance != null ? `${tame.chance}% de lograrlo` : 'no se puede',
            attrs: `data-tame-instance-id="${esc(tame.instanceId || '')}"`,
          }) : ''}
          ${'' /* v3.252.0, pedido de Anibal: se saca el botón Cubrirse */}
          ${c.duel ? btn('flee', icon('flag', 32) || icon('boot', 32), 'Rendirse', {
            disabled: off,
            cls: 'is-yield',
            title: alone ? 'Te rendís y te corrés a un costado: tu equipo sigue peleando' : 'Te rendís: perdés el duelo',
            hint: alone ? 'Tu equipo sigue' : 'Perdés el duelo',
          }) : btn('flee', icon(flee.ok ? 'boot' : 'lock', 32), 'Huir', {
            disabled: off || !flee.ok,
            // v3.3: en grupo te vas vos solo (el resto sigue peleando)
            title: flee.ok ? (alone ? 'Intentar escapar vos solo (hasta 2 intentos): tus compañeros siguen peleando y vos seguís por tu cuenta' : 'Intentar escapar (hasta 2 intentos)') : flee.why,
            hint: flee.ok ? `${Math.max(0, 2 - (c.fleeAttempts || 0))} intentos` : ((A.State.player.effects || []).some((e) => e.type === 'grab') ? 'Atrapado' : 'Sin intentos'),
            hint2: flee.ok && alone ? 'Te vas vos solo' : '',
          })}
        </div>
        ${endBtn}
        ${A.DiceTray && A.DiceTray.slotsHtml ? A.DiceTray.slotsHtml() : ''}
      </section>`;
  }

  // ============================================================
  // Crónica en prosa (la usan también el resultado y el historial)
  // ============================================================

  function logHeadHtml() {
    return `
      <div class="combat-log-header" data-sec="loghead">
        <span class="combat-log-title">Crónica del combate</span>
        <span class="cb-log-tools">
          <label class="cb-rolls-toggle" title="Muestra los dados y las cuentas de cada acción">
            <input type="checkbox" data-combat-toggle="rolls" ${showRolls ? 'checked' : ''}>
            <span>Ver tiradas</span>
          </label>
          ${voiceBtn()}
          <button type="button" class="cb-log-full" data-combat-action="show-full-log" title="Toda la crónica en grande, con las tiradas">${icon('book', 14)}<span>Ver entera</span></button>
        </span>
      </div>`;
  }

  function whoKey(fx) {
    if (!fx) return null;
    if (['attack', 'spell', 'heal', 'cast', 'flee', 'save'].includes(fx.kind)) return fx.actor || 'player';
    if (['tick', 'status', 'stun', 'death', 'tamed', 'tame-fail'].includes(fx.kind)) return fx.target;
    if (fx.kind === 'summon' || fx.kind === 'note') return fx.actor || null; // v2.5
    if (fx.kind === 'passive') return 'player';
    return null;
  }

  function lineAvatar(entry, c) {
    const fx = entry.fx || {};
    const p = A.State.player;
    let key = whoKey(fx);
    // v3.0: en grupo, "player"/"pet" sin dueño son del héroe de la frase
    if (entry.hid && key === 'player') key = `hero:${entry.hid}`;
    if (entry.hid && key === 'pet') key = `pet:${entry.hid}`;
    if (key && String(key).startsWith('hero:')) { const h = heroOf(String(key).slice(5)); return h && A.Sprites ? A.Sprites.heroFor(h, { size: 32 }) : ''; }
    if (key && String(key).startsWith('pet:')) { const h = heroOf(String(key).slice(4)); return h && h.pet && A.Sprites ? A.Sprites.petHtml(h.pet, { size: 32 }) : ''; }
    if (key && String(key).startsWith('ally:') && c) { const a = (c.allies || []).find((x) => `ally:${x.aid}` === key); return a && A.Sprites ? A.Sprites.html(a.species || 'lobo', { size: 32, flip: true }) : ''; }
    if (key === 'player') return A.Sprites ? A.Sprites.heroFor(p, { size: 32 }) : '';
    if (key === 'pet' && p.pet) return A.Sprites ? A.Sprites.petHtml(p.pet, { size: 32 }) : '';
    if (key && String(key).startsWith('enemy:') && c) {
      const inst = (c.enemies || []).find((e) => `enemy:${e.instanceId}` === key);
      if (inst && A.Sprites) return A.Sprites.html(inst, { size: 32 });
    }
    if (fx.kind === 'reward') {
      if (fx.levelUp) return icon('up', 32);
      if (fx.coins) return icon('coin', 32);
      if (fx.mana) return icon('spell', 32);
      if (fx.hp) return icon('heart', 32);
      if (fx.items && fx.items[0] && A.ItemSprites) return A.ItemSprites.html(fx.items[0].itemId, { size: 32 });
      return icon('xp', 32);
    }
    if (fx.kind === 'start') return icon('swords', 32);
    if (fx.kind === 'defeat') return icon('skull', 32);
    return '';
  }

  /** v3.18: de qué lado es la línea (el color del borde): mine, ally, pet, enemy o system. */
  function lineSide(entry) {
    const fx = entry.fx || {};
    const key = String(whoKey(fx) || '');
    const mineHid = !entry.hid || entry.hid === localHid();
    if (fx.kind === 'reward' || fx.kind === 'start' || !key) return 'system';
    if (key.startsWith('enemy')) return ['death', 'tick', 'status', 'stun'].includes(fx.kind) ? 'enemy-fx' : 'enemy';
    if (key === 'pet' || key.startsWith('pet:') || key.startsWith('ally:')) return 'pet';
    if (key.startsWith('hero:')) return key.slice(5) === localHid() ? 'mine' : 'ally';
    return mineHid ? 'mine' : 'ally';
  }

  /** v3.18: lo que pasó, en una etiqueta al final de la frase (−6, +5, esquiva, crítico, cae). */
  function resultTag(entry) {
    const fx = entry.fx || {};
    const tag = (cls, txt) => ` <span class="cb-res ${cls}">${esc(txt)}</span>`;
    if (fx.kind === 'attack' || fx.kind === 'spell') {
      if (fx.miss || entry.result === 'evaded') return tag('is-miss', 'esquiva');
      if (entry.result === 'fumble') return tag('is-miss', 'pifia');
      if (entry.result === 'crit' || fx.crit) return entry.dmg != null ? tag('is-crit', `−${entry.dmg} crítico`) : '';
      if (entry.dmg === 0 && entry.result === 'hit') return tag('is-miss', 'sin daño');
      if (entry.dmg != null && (entry.result === 'hit' || fx.kind === 'spell')) return tag('is-dmg', `−${entry.dmg}`);
      return '';
    }
    if (fx.kind === 'heal' && fx.amount > 0) return tag('is-heal', `+${fx.amount}`);
    if (fx.kind === 'tick' && fx.amount > 0) return tag('is-dmg', `−${fx.amount}`);
    if (fx.kind === 'death') return tag('is-death', entry.fled ? 'huye' : 'cae');
    return '';
  }

  /** v3.83.0: cuánto salió en cada dado: [4d6+5] 3 5 1 6 +5 */
  function facesHtml(entry) {
    const g = entry.rolled;
    if (!Array.isArray(g) || !g.length) return '';
    const out = [];
    for (const grp of g) {
      if (Array.isArray(grp.f)) {
        const neg = String(grp.e || '').startsWith('-');
        if (out.length || neg) out.push(`<span class="cb-face-op">${neg ? '−' : '+'}</span>`);
        out.push(grp.f.map((f) => `<span class="cb-face${f === grp.s && grp.s > 1 ? ' is-max' : f === 1 && grp.s > 1 ? ' is-min' : ''}" title="Dado de ${grp.s}: salió ${f}">${f}</span>`).join(''));
      } else if (grp.v) out.push(`<span class="cb-face-op">${grp.v > 0 ? '+' : '−'}${Math.abs(grp.v)}</span>`);
    }
    const rest = entry.rolledRest ? String(entry.rolledRest).replace(/^\+/, '+').replace(/^-/, '−') : '';
    if (rest) out.push(`<span class="cb-face-op">${esc(rest)}</span>`);
    // el crítico multiplica lo que salió
    if (entry.result === 'crit' && entry.rawDmg != null && !(entry.extras || []).some((x) => x.crit)) { // v3.277.0: si ya va la ficha del crítico, no se repite
      const sum = g.reduce((t, x) => t + (Array.isArray(x.f) ? x.f.reduce((a, b) => a + b, 0) * (String(x.e || '').startsWith('-') ? -1 : 1) : (x.v || 0)), 0) + (parseInt(entry.rolledRest, 10) || 0);
      if (sum > 0 && entry.rawDmg >= sum * 2) out.push(`<span class="cb-face-op is-crit">×${Math.floor(entry.rawDmg / sum)}</span>`);
    }
    return `<span class="cb-faces" title="Lo que salió en cada dado">${out.join('')}</span>`;
  }

  /** v3.19: las tiradas en una fila de fichas: [12] +8 = 20 contra 12 ✓ · [2d4+1] 3 de daño · queda 18/21 */
  function rollsHtml(entry) {
    const parts = [];
    if (entry.roll != null) {
      const nat = entry.roll === 20 ? 'is-nat20' : entry.roll === 1 ? 'is-nat1' : '';
      const bonus = entry.bonus ? `<span class="cb-r">${entry.bonus > 0 ? '+' : '−'}${Math.abs(entry.bonus)}</span><span class="cb-r is-eq">= <b>${entry.total}</b></span>` : '';
      let vs = '';
      if (entry.vs != null) {
        const ok = (entry.total != null ? entry.total : entry.roll) >= entry.vs;
        vs = `<span class="cb-r is-vs ${ok ? 'is-ok' : 'is-no'}">contra ${entry.vs} ${ok ? '✓' : '✗'}</span>`;
      }
      parts.push(`<span class="cb-rg"><span class="die-pill ${nat}" title="Lo que salió en el dado de 20">${entry.roll}</span>${bonus}${vs}</span>`);
    }
    if (entry.dmg != null && (entry.dmg > 0 || entry.rawDmg > 0) && (entry.result === 'hit' || entry.result === 'crit' || (entry.fx && entry.fx.kind === 'spell'))) {
      const dice = entry.damageDice ? `<span class="dice-pill" title="Dado de daño">${esc(String(entry.damageDice).replace(/\s+/g, ''))}</span>` : '';
      // v3.11: lo que suman las pasivas después del dado (instinto, descarga, embestida, llama, Frenesí...)
      const extras = (entry.extras || []).map((x) => `<span class="dice-pill is-extra${x.n < 0 ? ' is-minus' : ''}">${x.n < 0 ? '−' + (-x.n) : '+' + x.n} ${esc(x.label)}</span>`).join('');
      const blocked = entry.targetArmor && entry.rawDmg != null && entry.targetArmor >= entry.rawDmg;
      const arm = entry.targetArmor && entry.rawDmg != null
        ? `<span class="cb-r is-dim" title="${esc(`${entry.rawDmg} menos ${entry.targetArmor} de armadura${blocked ? (entry.dmg > 0 ? (entry.fx && entry.fx.kind === 'spell' ? ': la magia hace al menos 1' : ': mínimo 1 por crítico') : ': la armadura lo para') : ''}`)}${entry.armorOf != null ? ` (tu armadura es ${entry.armorOf}; este golpe atraviesa parte por una habilidad)` : ''}">${entry.rawDmg} − ${entry.targetArmor} arm.${entry.armorOf != null ? ` de ${entry.armorOf}` : ''}</span>` : '';
      const life = entry.hpAfter != null ? `<span class="cb-r is-dim">queda ${entry.hpAfter}/${entry.hpMax}</span>` : '';
      parts.push(`<span class="cb-rg">${dice}${facesHtml(entry)}${extras}<span class="cb-r"><b>${entry.dmg}</b> de daño</span>${arm}${life}</span>`);
    }
    // v3.83.0: curación con dados (pociones, hechizos): qué salió en cada uno
    if (entry.fx && entry.fx.kind === 'heal' && entry.healDice && Array.isArray(entry.rolled)) {
      parts.push(`<span class="cb-rg"><span class="dice-pill is-heal" title="Dados de curación">${esc(String(entry.healDice).replace(/\s+/g, ''))}</span>${facesHtml(entry)}<span class="cb-r"><b>+${entry.fx.amount || 0}</b> de vida</span></span>`);
    }
    if (!parts.length && entry.text && entry.fx && ['tick', 'heal'].includes(entry.fx.kind)) parts.push(`<span class="cb-rg is-text">${esc(techFor(entry))}</span>`);
    return parts.length ? `<div class="cb-rolls">${parts.join('')}</div>` : '';
  }

  // ---------- v3.19: la crónica por turnos ----------
  // Cada acción (atacar, un hechizo, la habilidad de una criatura) abre una tarjeta con quién y a quién;
  // lo que pasa solo (quemaduras, regeneración, caídas, estados) va como renglones chicos dentro de la tarjeta.
  const MINOR_KINDS = ['tick', 'status', 'stun', 'passive', 'death', 'buff', 'note', 'tamed'];

  function normKey(k, e) {
    if (!k) return null;
    if (e && e.hid && k === 'player') return `hero:${e.hid}`;
    if (e && e.hid && k === 'pet') return `pet:${e.hid}`;
    if (k === 'player') return `hero:${localHid()}`;
    if (k === 'pet') return `pet:${localHid()}`;
    return String(k);
  }

  function isMainEntry(e) {
    const fx = e.fx || {};
    if (!fx.kind || fx.kind === 'start' || fx.kind === 'reward' || fx.kind === 'defeat') return false;
    if (e.type === 'system') return false;
    return !MINOR_KINDS.includes(fx.kind);
  }

  function keyName(key, c) {
    if (!key) return '';
    if (key.startsWith('hero:')) {
      const hid = key.slice(5);
      if (hid === localHid()) return 'Vos';
      const h = heroOf(hid); return h ? h.name : 'Tu compañero';
    }
    if (key.startsWith('pet:')) {
      const h = heroOf(key.slice(4)) || (key.slice(4) === localHid() ? me() : null);
      const pet = h && h.pet;
      if (!pet) return 'Mascota';
      return key.slice(4) === localHid() ? `Tu ${String(pet.name).toLowerCase()}` : `${pet.name} (de ${h.name})`;
    }
    if (key.startsWith('ally:') && c) { const a = (c.allies || []).find((x) => `ally:${x.aid}` === key); return a ? a.name : 'Aliado'; }
    if (key.startsWith('enemy:') && c) { const inst = (c.enemies || []).find((x) => `enemy:${x.instanceId}` === key); return inst ? inst.displayName : 'Criatura'; }
    return '';
  }

  function textHtml(e) {
    const told = sayFor(e) || { text: (e.say && e.say.text) || techFor(e), who: null };
    return `${whoTag(told.who)}${esc(told.text)}${resultTag(e)}`;
  }

  function minorHtml(e, c, rolls) {
    const fx = e.fx || {};
    const side = lineSide(e);
    const ic = fx.kind === 'death' ? icon('skull', 14) : fx.kind === 'tick' ? icon(fx.effect || 'poison', 14)
      : fx.kind === 'heal' ? icon('heart', 14) : fx.kind === 'stun' ? icon('hourglass', 14) : fx.kind === 'buff' ? icon(fx.icon || 'star', 14) : icon('feather', 14);
    return `<div class="cb-minor side-${side} kind-${esc(fx.kind || 'note')} tone-${(e.say && e.say.tone) || 'neutral'}"><span class="cb-minor-ic">${ic}</span><span class="cb-minor-text">${textHtml(e)}${rolls && e.roll != null ? rollsHtml(e) : ''}</span></div>`;
  }

  /** La crónica contada (frases), como era antes de v3.93.0: ahora va dentro de "Ver lo que pasó contado". */
  function storyHtml(entries, opts = {}) {
    const c = opts.combat || A.State.combat;
    const out = [];
    let group = null; // { actor, target, side, avatar, mains: [], before: [], after: [], ally }
    let pending = []; // renglones chicos que todavía no se sabe de qué turno son
    let tech = [];
    const flushTech = () => {
      if (!tech.length) return;
      out.push(`<details class="cb-tech-group" ${techOpen ? 'open' : ''}><summary>${icon('dice', 14)}<span>Reglas y orden de turnos</span><em>${tech.length}</em></summary>${tech.map((t) => `<div class="cb-tech-line">${esc(t)}</div>`).join('')}</details>`);
      tech = [];
    };
    const flushGroup = () => {
      if (!group) return;
      const g = group;
      const head = `<div class="cb-turn-head"><b>${esc(g.actorName)}</b>${g.targetName ? `<span class="cb-turn-arrow">→</span><span class="cb-turn-target">${esc(g.targetName)}</span>` : ''}</div>`;
      out.push(`
        <div class="cb-line cb-turn side-${g.side} ${g.ally ? 'is-ally' : ''}">
          <span class="cb-line-who">${g.avatar}</span>
          <span class="cb-line-body">
            ${head}
            ${g.before.map((e) => minorHtml(e, c, opts.rolls)).join('')}
            ${g.mains.map((e) => `<span class="cb-line-text tone-${(e.say && e.say.tone) || 'neutral'}">${textHtml(e)}</span>${opts.rolls ? rollsHtml(e) : ''}`).join('')}
            ${g.after.map((e) => minorHtml(e, c, opts.rolls)).join('')}
          </span>
        </div>`);
      group = null;
    };
    const placePending = (nextActor) => {
      if (!pending.length) return [];
      const mineNext = pending.filter((e) => nextActor && normKey(whoKey(e.fx), e) === nextActor);
      const rest = pending.filter((e) => !mineNext.includes(e));
      if (rest.length) {
        if (group) group.after.push(...rest);
        else rest.forEach((e) => out.push(`<div class="cb-line cb-loose">${minorHtml(e, c, opts.rolls)}</div>`));
      }
      pending = [];
      return mineNext;
    };
    for (const e of entries || []) {
      if (e.type === 'turn-header') {
        placePending(null); flushGroup(); flushTech();
        out.push(`<div class="combat-log-divider"><span>Ronda ${e.turnNumber || ''}</span></div>`);
        continue;
      }
      const say = e.say && e.say.text ? e.say : null;
      if (!say) {
        if (opts.rolls && e.text) { placePending(null); flushGroup(); tech.push(techFor(e)); }
        continue;
      }
      flushTech();
      const fx = e.fx || {};
      if (fx.kind === 'start' || fx.kind === 'reward' || fx.kind === 'defeat' || !fx.kind) {
        placePending(null); flushGroup();
        out.push(`
          <div class="cb-line tone-${say.tone} side-system">
            <span class="cb-line-who">${lineAvatar(e, c)}</span>
            <span class="cb-line-body"><span class="cb-line-text">${textHtml(e)}</span></span>
          </div>`);
        continue;
      }
      if (!isMainEntry(e)) { pending.push(e); continue; }
      const actor = normKey(fx.actor || (e.type === 'player' ? 'player' : e.type === 'pet' ? 'pet' : null), e) || `x:${out.length}`;
      const target = normKey(fx.target, e);
      if (group && group.actor === actor) {
        group.after.push(...placePending(null).filter(Boolean));
        group.mains.push(e);
        if (!group.targetName && target && target !== actor) group.targetName = keyName(target, c);
        continue;
      }
      const before = placePending(actor);
      flushGroup();
      group = {
        actor,
        actorName: keyName(actor, c) || (e.type === 'enemy' ? 'Criatura' : ''),
        targetName: target && target !== actor ? keyName(target, c) : '',
        side: lineSide(e),
        avatar: lineAvatar(e, c),
        ally: !!(e.hid && e.hid !== localHid()),
        mains: [e], before, after: [],
      };
    }
    placePending(null);
    flushGroup();
    flushTech();
    return out.length ? out.join('') : '<div class="cb-line is-empty">Todavía no pasó nada.</div>';
  }

  // ============================================================
  // v3.93.0: la crónica como "resumen de ronda" (Anibal eligió el boceto D)
  // Cada ronda: arriba, cómo quedó cada uno y de dónde vino cada daño (las
  // pasivas también, como Apoyo orbital); abajo, el orden de los turnos
  // numerado (1, 2, 3...) en una línea por turno; y "Ver lo que pasó
  // contado" abre las frases de siempre, con las tiradas si las pedís.
  // ============================================================
  const storyOpen = {}; // `${combatId}:${ronda}` → true/false (si abriste o cerraste "contado")

  /** Cómo se llama la clave en la foto de vida (_hp): solo usa player/pet, en grupo hero:/pet:. */
  function snapKey(key, snap) {
    if (!snap) return key;
    if (snap[key] != null) return key;
    if (key === `hero:${localHid()}` && snap.player != null) return 'player';
    if (key === `pet:${localHid()}` && snap.pet != null) return 'pet';
    return key;
  }
  /** La clave de la foto (_hp) en la clave de la crónica (hero:/pet:/enemy:/ally:). */
  function unitKeyOf(k) {
    if (k === 'player') return `hero:${localHid()}`;
    if (k === 'pet') return `pet:${localHid()}`;
    return k;
  }
  function unitOf(key, c) {
    const k = String(key || '');
    if (k.startsWith('hero:')) {
      const hid = k.slice(5);
      const h = hid === localHid() ? me() : heroOf(hid);
      return h ? { side: 'us', max: h.maxHp, ava: (n) => (A.Sprites ? A.Sprites.heroFor(h, { size: n }) : '') } : null;
    }
    if (k.startsWith('pet:')) {
      const hid = k.slice(4);
      const h = hid === localHid() ? me() : heroOf(hid);
      const pet = h && h.pet;
      return pet ? { side: 'us', max: pet.maxHealth || pet.health, ava: (n) => (A.Sprites ? A.Sprites.petHtml(pet, { size: n }) : '') } : null;
    }
    if (k.startsWith('ally:') && c) {
      const a = (c.allies || []).find((x) => `ally:${x.aid}` === k);
      return a ? { side: 'us', max: a.maxHp || a.hp, ava: (n) => (A.Sprites ? A.Sprites.html(a.species || 'lobo', { size: n, flip: true }) : '') } : null;
    }
    if (k.startsWith('enemy:') && c) {
      const e = (c.enemies || []).find((x) => `enemy:${x.instanceId}` === k);
      return e ? { side: 'them', max: e.maxHp, ava: (n) => (A.Sprites ? A.Sprites.html(e, { size: n }) : '') } : null;
    }
    return null;
  }
  const short = (t) => String(t || '').replace(/\s+/g, ' ').replace(/[.。]\s*$/, '').trim();
  /** El nombre de lo que hizo: el hechizo, la habilidad o "Ataque". */
  function actLabel(e) {
    const fx = e.fx || {};
    if (e.spell) return e.spell;
    const sid = fx.skill || e.skill;
    const sk = sid && A.Skills && A.Skills.get ? A.Skills.get(sid) : null;
    if (sk && sk.name) return sk.name;
    const par = String(e.text || '').match(/\(([^()]+)\)\s*$/);
    if (par) return par[1];
    if (fx.kind === 'cast') { const m = String(e.text || '').match(/ usa (.+?)(?: contra | sobre | en |\.|$)/); if (m) return m[1]; }
    if (fx.kind === 'heal') return 'Cura';
    if (fx.kind === 'flee') return 'Huir';
    if (fx.kind === 'summon') return 'Llama ayuda';
    if (fx.kind === 'attack') return 'Ataque';
    return short(e.text) || 'Acción';
  }
  function passiveName(e) {
    const fx = e.fx || {};
    if (fx.orbital) return 'Apoyo orbital';
    const id = e.passive || fx.passive;
    const d = id && A.Passives && A.Passives.LIST ? A.Passives.LIST[id] : null;
    if (d && d.name) return d.name;
    if (id === 'mente_expansiva') return 'Apoyo orbital';
    return '';
  }
  const EFFECT_WORD = { bleed: 'Sangrado', poison: 'Veneno', fire: 'Fuego', burn: 'Fuego', shock: 'Descarga', cold: 'Frío', frost: 'Frío', regen: 'Regeneración', curse: 'Maldición', thorns: 'Espinas' };

  let roundCache = { c: null, k: '', map: null };
  function roundCacheFor(c, opts) {
    const k = `${c.id || c.startedAt}|${opts.rolls ? 1 : 0}|${localHid() || ''}`;
    if (roundCache.c !== c || roundCache.k !== k) roundCache = { c, k, map: new Map() };
    return roundCache.map;
  }
  function chronicleHtml(entries, opts = {}) {
    const c = opts.combat || A.State.combat;
    const list = entries || [];
    if (!list.length) return '<div class="cb-line is-empty">Todavía no pasó nada.</div>';
    // en rondas
    const intro = []; const rounds = []; let R = null;
    for (const e of list) {
      if (e.type === 'turn-header') { R = { n: e.turnNumber, head: e, items: [], tail: [] }; rounds.push(R); continue; }
      const k = e.fx && e.fx.kind;
      if (!R) { intro.push(e); continue; }
      if (k === 'reward' || k === 'defeat' || (e.type === 'loot')) R.tail.push(e); else R.items.push(e);
    }
    const out = [];
    if (intro.length) out.push(storyHtml(intro, { ...opts, combat: c }));
    // v3.275.0: una ronda que ya terminó no cambia: se arma una vez y se guarda (antes se armaban todas en cada golpe)
    const cache = opts.cache && c ? roundCacheFor(c, opts) : null;
    rounds.forEach((r, i) => {
      const end = (rounds[i + 1] && rounds[i + 1].head._hp) || (r.items.length ? r.items[r.items.length - 1]._hp : null) || r.head._hp;
      const key = cache && rounds[i + 1] ? `${i}|${r.n}|${r.items.length}|${r.tail.length}` : null;
      if (key && cache.has(key)) { out.push(cache.get(key)); return; }
      const h = roundHtml(r, r.head._hp || {}, end || {}, c, opts);
      if (key) cache.set(key, h);
      out.push(h);
      if (r.tail.length) out.push(storyHtml(r.tail, { ...opts, combat: c }));
    });
    return out.join('');
  }

  function roundHtml(r, start, end, c, opts) {
    // ---- quién le hizo cuánto a quién ----
    const got = {}; // unitKey → [{n, why, pas, heal}]
    const add = (to, x) => { if (!to) return; (got[to] = got[to] || []).push(x); };
    for (const e of r.items) {
      const fx = e.fx || {};
      if ((fx.kind === 'attack' || fx.kind === 'spell') && e.dmg > 0 && fx.target) {
        const actor = normKey(fx.actor || (e.type === 'player' ? 'player' : e.type === 'pet' ? 'pet' : null), e);
        // una pasiva que pega (la nave): no la que solo "se activó" en ese golpe (Determinación, etc.)
        const pn = fx.orbital || fx.passive ? passiveName(e) : '';
        add(normKey(fx.target, e), { n: e.dmg, why: pn || (e.spell ? e.spell : keyName(actor, c)), pas: !!pn });
      } else if (fx.kind === 'tick' && fx.amount > 0) {
        add(normKey(fx.target, e), { n: fx.amount, why: passiveName(e) || EFFECT_WORD[fx.effect] || 'Efecto', pas: !!passiveName(e) });
      } else if (fx.kind === 'heal' && fx.amount > 0) {
        add(normKey(fx.target || fx.actor, e), { n: fx.amount, why: actLabel(e) === 'Cura' ? keyName(normKey(fx.actor, e), c) : actLabel(e), heal: true });
      }
    }
    const units = Object.keys(start).filter((k) => !/^mana/.test(k)).map((k) => ({ snap: k, key: unitKeyOf(k) }));
    const cards = []; const calm = [];
    for (const u of units) {
      const info = unitOf(u.key, c); if (!info) continue;
      const before = start[u.snap]; const after = end[u.snap] != null ? end[u.snap] : before;
      if (before != null && before <= 0 && after <= 0) continue; // ya estaba caído
      const lst = got[u.key] || [];
      const dmg = lst.filter((x) => !x.heal).reduce((t, x) => t + x.n, 0);
      const heal = lst.filter((x) => x.heal).reduce((t, x) => t + x.n, 0);
      if (!lst.length && before === after) { calm.push(`<span class="cr-calm-u" title="${esc(keyName(u.key, c))}: sin cambios">${info.ava(24)}</span>`); continue; }
      const max = Math.max(1, info.max || before || 1);
      const pAfter = Math.max(0, Math.min(100, Math.round((Math.max(0, after) / max) * 100)));
      const pLost = Math.max(0, Math.min(100 - pAfter, Math.round((Math.max(0, before - after) / max) * 100)));
      const chips = [dmg ? `<span class="cr-n is-dmg is-${info.side}">−${dmg}</span>` : '', heal ? `<span class="cr-n is-heal">+${heal}</span>` : ''].join('');
      const why = lst.map((x) => `<span class="cr-why ${x.pas ? 'is-pas' : ''} ${x.heal ? 'is-heal' : ''}">${esc(x.why)} ${x.heal ? '+' : ''}${x.n}</span>`).join('');
      cards.push(`
        <div class="cr-unit side-${info.side} ${after <= 0 ? 'is-down' : ''}">
          <span class="cr-ava">${info.ava(32)}</span>
          <span class="cr-ub">
            <span class="cr-un"><b>${esc(keyName(u.key, c))}</b>${chips}</span>
            <span class="cr-hp is-${info.side}"><i style="width:${pAfter}%"></i><s style="left:${pAfter}%;width:${pLost}%"></s><em>${Math.max(0, after)}/${max}</em></span>
            ${why ? `<span class="cr-whys">${why}</span>` : ''}
          </span>
        </div>`);
    }
    // ---- el orden: un renglón por turno ----
    const turns = []; let T = null; let pending = [];
    const turnFor = (actor) => { T = { actor, parts: [], pre: [] }; turns.push(T); return T; };
    const minorPart = (e) => {
      const fx = e.fx || {};
      const pn = passiveName(e);
      if (fx.kind === 'buff' && pn) return { pas: pn, text: '' };
      if (fx.quiet) return null; // el maná de cada turno: ya se ve en la barra
      const said = short(e.say && e.say.text);
      const txt = said && said.length <= 70 ? said : (short(e.text) || said);
      if (!txt) return null;
      return { minor: true, rolls: e.roll != null || e.healDice ? rollsHtml(e) : '', html: `${icon(fx.kind === 'tick' ? (fx.effect || 'poison') : fx.kind === 'stun' || fx.kind === 'status' ? 'hourglass' : fx.kind === 'death' ? 'skull' : fx.kind === 'heal' ? 'heart' : (fx.icon || 'feather'), 12)}${esc(txt)}${resultTag(e)}`, pas: pn };
    };
    for (const e of r.items) {
      const fx = e.fx || {};
      if (!fx.kind) continue; // reglas y cuentas sueltas: en "contado" con las tiradas
      if (fx.orbital) {
        // la nave: una sola chapita con el daño a cada uno
        const t = T || turnFor(normKey('player', e));
        let chip = t.parts.find((x) => x.orbital);
        if (!chip) { chip = { orbital: true, pas: 'Apoyo orbital', hits: [] }; t.parts.push(chip); }
        // v3.96.1: con lo que salió en el dado de la nave
        const dice = e.damageDice ? `<span class="cr-dice"><span class="dice-pill">${esc(String(e.damageDice).replace(/\s+/g, ''))}</span>${facesHtml(e)}${e.targetArmor && e.rawDmg != null ? `<span class="cr-arm">${e.rawDmg} − ${e.targetArmor} arm.</span>` : ''}</span>` : '';
        chip.hits.push(`${esc(keyName(normKey(fx.target, e), c))} ${e.dmg > 0 ? `<b>−${e.dmg}</b>` : '<b>0</b>'}${dice}`);
        continue;
      }
      if (fx.kind === 'buff' && (e.passive === 'mente_expansiva')) {
        const t = T && T.actor === normKey('player', e) ? T : turnFor(normKey('player', e));
        if (!t.parts.find((x) => x.orbital)) t.parts.push({ orbital: true, pas: 'Apoyo orbital', hits: [] });
        continue;
      }
      if (!isMainEntry(e)) { const m = minorPart(e); if (m) pending.push({ e, m }); continue; }
      const actor = normKey(fx.actor || (e.type === 'player' ? 'player' : e.type === 'pet' ? 'pet' : null), e) || `x:${turns.length}`;
      // lo suelto: lo del que viene va antes de su turno; lo demás, al turno anterior
      const mine = pending.filter((x) => normKey(whoKey(x.e.fx), x.e) === actor);
      const rest = pending.filter((x) => !mine.includes(x));
      if (rest.length) { if (T) T.parts.push(...rest.map((x) => x.m)); else (turnFor(null)).parts.push(...rest.map((x) => x.m)); }
      pending = [];
      if (!T || T.actor !== actor) turnFor(actor);
      if (mine.length) T.pre.push(...mine.map((x) => x.m));
      const target = normKey(fx.target, e);
      // v3.96.1: las tiradas (el d20, cada dado de daño, la armadura) van en el resumen, no escondidas
      T.parts.push({ html: `${esc(actLabel(e))}${target && target !== actor ? ` <span class="cr-to">→ ${esc(keyName(target, c))}</span>` : ''}${resultTag(e)}`, rolls: rollsHtml(e) });
    }
    if (pending.length) { if (T) T.parts.push(...pending.map((x) => x.m)); else turnFor(null).parts.push(...pending.map((x) => x.m)); }
    const part = (x, i) => {
      if (x.orbital) return `<span class="cr-pas">${icon('signal', 12)}<b>Apoyo orbital</b>${x.hits.map((h) => `<span class="cr-hit">${h}</span>`).join('')}</span>`;
      if (x.minor) return `<span class="cr-minor ${x.pas ? 'is-pas' : ''}">${x.html}</span>${x.rolls ? `<span class="cr-rollrow">${x.rolls}</span>` : ''}`;
      if (x.pas && !x.html) return `<span class="cr-pas">${icon('star', 12)}<b>${esc(x.pas)}</b></span>`;
      return `<span class="cr-act">${x.html}</span>${x.rolls ? `<span class="cr-rollrow">${x.rolls}</span>` : ''}`;
    };
    let n = 0;
    const seq = turns.map((t) => {
      const who = t.actor ? unitOf(t.actor, c) : null;
      if (!t.actor || !who) return `<li class="cr-turn is-loose"><span class="cr-parts">${[...t.pre, ...t.parts].map(part).join('')}</span></li>`;
      n += 1;
      return `<li class="cr-turn side-${who.side}"><span class="cr-num">${n}</span><span class="cr-who">${who.ava(24)}<b>${esc(keyName(t.actor, c))}</b></span><span class="cr-parts">${[...t.pre, ...t.parts].map(part).join('')}</span></li>`;
    }).join('');
    const sk = `${c ? c.id : ''}:${r.n}`;
    const open = storyOpen[sk] != null ? storyOpen[sk] : false;
    const told = r.items.filter((e) => (e.say && e.say.text) || (opts.rolls && e.text)).length;
    return `
      <section class="cr-round">
        <header class="cr-rhead"><span>Ronda ${r.n}</span></header>
        ${cards.length ? `<div class="cr-units">${cards.join('')}</div>` : ''}
        ${calm.length ? `<div class="cr-calm"><span>Sin cambios</span>${calm.join('')}</div>` : ''}
        ${seq ? `<ol class="cr-seq">${seq}</ol>` : ''}
        ${told ? `<details class="cr-story" data-story="${esc(sk)}" ${open ? 'open' : ''}><summary>Ver lo que pasó contado</summary><div class="cr-story-body">${storyHtml(r.items, { ...opts, combat: c })}</div></details>` : ''}
      </section>`;
  }

  let techOpen = false; // v3.19: si dejaste abierto "Reglas y orden de turnos"

  // ============================================================
  // Resultado
  // ============================================================

  function coinChip(copper) {
    const g = Math.floor(copper / 10000);
    const s = Math.floor((copper % 10000) / 100);
    const cu = copper % 100;
    const coin = (id, n, word) => (n ? `<span class="cb-coin">${A.ItemSprites ? A.ItemSprites.html(id, { size: 32 }) : ''}<span><b>${n}</b> ${word}</span></span>` : '');
    const words = A.Narrator ? A.Narrator.coinsInWords(copper) : `${copper} cobre`;
    return `<span class="cb-chip is-coins" title="${esc(words)}">${coin('coin_gold', g, 'oro')}${coin('coin_silver', s, 'plata')}${coin('coin_copper', cu, 'cobre')}</span>`;
  }

  function rewardChips(c) {
    const chips = [];
    let coins = 0;
    for (const e of c.log || []) {
      const fx = e.fx || {};
      if (fx.kind !== 'reward') continue;
      if (c.party && e.hid && e.hid !== localHid()) continue; // v3.0: lo que ganó el compañero, en su compu
      if (fx.xp) chips.push(`<span class="cb-chip">${icon('xp', 32)}<span><b>+${fx.xp}</b> experiencia</span></span>`);
      if (fx.coins) coins += fx.coins;
      if (fx.levelUp) chips.push(`<span class="cb-chip is-gold cb-promotion">${icon('up', 32)}<span>¡Subiste al nivel <b>${fx.levelUp}</b>!</span></span>`);
      if (fx.mana) chips.push(`<span class="cb-chip">${icon('spell', 32)}<span><b>+${fx.mana}</b> de maná</span></span>`);
      if (fx.hp) chips.push(`<span class="cb-chip">${icon('heart', 32)}<span><b>+${fx.hp}</b> de vida</span></span>`);
      if (fx.petXp && me() && me().pet) chips.push(`<span class="cb-chip">${A.Sprites ? A.Sprites.petHtml(me().pet, { size: 32 }) : ''}<span><b>+${fx.petXp}</b> para ${esc(me().pet.name)}</span></span>`);
      for (const it of fx.items || []) {
        const d = A.Inventory && A.Inventory.resolveData ? A.Inventory.resolveData(it.itemId) : null;
        // v3.16: el borde y el brillo dicen la rareza
        const rar = (d && d.rarity) || 'common';
        const rl = A.Balance && A.Balance.RARITY && A.Balance.RARITY[rar] ? A.Balance.RARITY[rar].label : '';
        chips.push(`<span class="cb-chip is-loot is-r-${esc(rar)}" title="${esc(rl)}">${A.ItemSprites ? A.ItemSprites.html(it.itemId, { size: 32 }) : ''}<span>${esc(d ? d.name : it.itemId)}${it.qty > 1 ? ` <b>×${it.qty}</b>` : ''}</span></span>`);
      }
    }
    if (coins > 0) chips.splice(Math.min(1, chips.length), 0, coinChip(coins));
    return chips;
  }

  /** v3.3: el dado de rescate de tu héroe (y cómo les fue a los demás del grupo). */
  function rescueBlock(c, r) {
    const why = (r.why || []).length ? ` (${r.why.join(', ')})` : '';
    const verdict = r.ok ? (r.crit ? '¡Veinte natural!' : '¡Te encontraron!') : (r.roll === 1 ? 'Uno natural…' : 'No alcanzó.');
    const others = c.party ? Object.keys(c.rescue || {}).filter((hid) => hid !== localHid()).map((hid) => {
      const h = heroOf(hid);
      const o = c.rescue[hid];
      return `<li class="${o.ok ? 'is-ok' : 'is-fail'}"><b>${esc(o.name || (h ? h.name : 'Tu compañero'))}</b>: ${o.ok ? 'a salvo en el pueblo' : 'nadie llegó a tiempo'} <span class="dim">(${esc(A.Death ? A.Death.rollText(o) : '')})</span></li>`;
    }) : [];
    return `
      <div class="cb-rescue ${r.ok ? 'is-ok' : 'is-fail'}">
        <span class="cb-rescue-die">${A.ItemSprites && A.ItemSprites.dcBadge ? A.ItemSprites.dcBadge(r.roll, { size: 48, title: 'Lo que salió en el dado' }) : r.roll}</span>
        <span class="cb-rescue-text">
          <span class="cb-rescue-math">Dado de rescate: ${r.roll}${r.bonus ? ` + ${r.bonus} = <b>${r.total}</b>` : ''} contra ${r.dc}${esc(why)}</span>
          <span class="cb-rescue-verdict">${verdict}</span>
        </span>
      </div>
      ${others.length ? `<ul class="cb-rescue-others">${others.join('')}</ul>` : ''}`;
  }

  function renderResult(c) {
    if (layout === 'result' && resultFor === c && mainEl.querySelector('.cb-result')) return;
    layout = 'result';
    resultFor = c;
    lastHtml = {};
    const r = c.result;
    const meta = {
      victory: { title: '¡Victoria!', icon: 'trophy', sub: 'El silencio vuelve al camino.' },
      tamed: { title: '¡Domesticada!', icon: 'heart', sub: 'Tenés una nueva compañera de viaje. Dale de comer lo que le gusta y descansá para curarla.' },
      defeat: { title: 'Caíste…', icon: 'skull', sub: 'Despertás en el pueblo, magullado. Vas a necesitar curarte.' },
      flee: { title: 'Escapaste', icon: 'boot', sub: 'Corriste hasta perderlos de vista.' },
    }[r] || { title: 'Fin del combate', icon: 'swords', sub: '' };
    // v3.51: duelo entre jugadores
    const dr = r === 'duel' && A.Duelo ? A.Duelo.resultFor(c) : null;
    if (dr) {
      const j = A.Duelo.joinY;
      const riv = j(dr.rivals);
      const with_ = dr.mates.length ? ` con ${j(dr.mates)}` : '';
      if (dr.draw) Object.assign(meta, { title: 'Empate', icon: 'swords', sub: `Nadie quedó en pie. Fue amistoso: quedan con 1 de vida y el maná que les quedó.` });
      else if (dr.won) Object.assign(meta, { title: '¡Ganaste el duelo!', icon: 'trophy', sub: `${dr.mates.length ? `Junto${with_}, le ganaron` : 'Le ganaste'} a ${riv}. Fue amistoso: la vida y el maná vuelven a como estaban antes.` });
      else Object.assign(meta, { title: 'Perdiste el duelo', icon: 'swords', sub: `${riv} ${dr.rivals.length > 1 ? 'ganaron' : 'ganó'} esta vez. Fue amistoso: la vida y el maná vuelven a como estaban antes.` });
      const rec = me() && me().duels;
      if (rec) meta.sub += ` Tus duelos: ${rec.won} ${rec.won === 1 ? 'ganado' : 'ganados'} y ${rec.lost} ${rec.lost === 1 ? 'perdido' : 'perdidos'}.`;
    }
    // v3.0: en grupo, en plural
    if (c.party && !dr) {
      if (r === 'defeat') { meta.title = 'Cayeron…'; meta.sub = 'Despiertan en el pueblo, magullados. Van a necesitar curarse.'; }
      if (r === 'flee') { meta.title = 'Escaparon'; meta.sub = 'Corrieron hasta perderlos de vista.'; }
    }
    // v3.3: el dado de rescate (al perder)
    const mine = c.rescue ? c.rescue[localHid()] : null;
    const meHero = me();
    let rescueHtml = '';
    if (r === 'defeat' && mine) {
      if (!mine.ok || (meHero && meHero.dead)) {
        meta.title = 'Tu aventura terminó';
        meta.sub = 'Nadie te encontró a tiempo.';
      } else {
        meta.sub = mine.crit
          ? `${mine.by} te encontró y te curó las heridas: despertás en el pueblo con la mitad de la vida.`
          : `${mine.by} te encontró y te llevó al pueblo. Despertás con 1 de vida: vas a necesitar curarte.`;
      }
      rescueHtml = rescueBlock(c, mine);
    }
    // v3.3: huir en grupo (te fuiste vos solo)
    const host = A.Party && A.Party.hostName ? A.Party.hostName() : 'Tu compañero';
    if (c.fledAlone) {
      meta.title = 'Escapaste'; meta.icon = 'boot';
      meta.sub = 'Saliste corriendo y los perdiste de vista. Tus compañeros siguen peleando y vos seguís por tu cuenta.';
    } else if (iFled(c)) {
      meta.title = 'Escapaste'; meta.icon = 'boot';
      meta.sub = {
        victory: 'Tus compañeros ganaron la pelea sin vos.',
        defeat: 'Tus compañeros cayeron. Despiertan en el pueblo… si alguien los encuentra.',
        flee: 'Tus compañeros también escaparon.',
        tamed: 'Tus compañeros terminaron la pelea.',
      }[r] || 'La pelea terminó.';
      meta.sub += ' Ahora cada uno sigue por su cuenta.';
    } else if (c.hostFled) {
      meta.sub += ` ${host} había huido: ahora seguís por tu cuenta.`;
    }
    const chips = rewardChips(c);
    // v3.21.2: el campo de batalla: tu lado (héroes y mascotas) y las criaturas (las caídas, tiradas)
    const foes = c.enemies.map((e) => `<span class="cb-result-foe ${(dr ? dr.won : e.hp <= 0) ? 'is-fallen' : ''}" title="${esc(e.displayName)}">${A.Sprites ? A.Sprites.html(e, { size: c.enemies.length > 3 ? 84 : 112 }) : ''}</span>`).join('');
    const heroes = c.party && Array.isArray(c.heroIds) ? c.heroIds.map((id) => heroOf(id)).filter(Boolean) : [meHero || A.State.player].filter(Boolean);
    const lost = r === 'defeat' || !!(dr && !dr.won && !dr.draw);
    const us = heroes.map((h) => {
      const down = lost || h.dead || (h.hp != null && h.hp <= 0);
      const pet = h.pet && !h.pet.dead && !dr && A.Sprites && A.Sprites.petHtml ? `<span class="cb-res-unit is-pet ${down ? 'is-fallen' : ''}">${A.Sprites.petHtml(h.pet, { size: 72 })}</span>` : '';
      return `<span class="cb-res-unit ${down ? 'is-fallen' : ''} ${h === meHero ? 'is-me' : ''}" title="${esc(h.name || '')}">${A.Sprites && A.Sprites.heroFor ? A.Sprites.heroFor(h, { size: heroes.length > 2 ? 100 : 132 }) : ''}</span>${pet}`;
    }).join('');
    const region = A.Data.getById('regions', A.State.world && A.State.world.regionId);
    const night = A.Time && A.Time.isNight();
    // la experiencia: cuánto falta para el próximo nivel
    let xpHtml = '';
    if (!dr && meHero && A.Progression && A.Progression.xpForLevel && !(meHero.level >= A.Progression.MAX_LEVEL)) {
      const prev = A.Progression.xpForLevel(meHero.level);
      const next = A.Progression.xpForLevel(meHero.level + 1);
      const inLv = Math.max(0, (meHero.xp || 0) - prev);
      const span = Math.max(1, next - prev);
      xpHtml = `<div class="cb-res-xp" title="Experiencia: ${inLv} de ${span} para el nivel ${meHero.level + 1}">
          <span class="cb-res-xp-lv">Nv ${meHero.level}</span>
          <span class="cb-res-xp-track"><span style="width:${Math.min(100, Math.round((inLv / span) * 100))}%"></span></span>
          <span class="cb-res-xp-text num">${inLv}<i>/${span} XP</i></span>
        </div>`;
    }
    // v3.1: el narrador cierra la pelea
    if (A.Voice && A.Voice.isOn()) A.Voice.say(`${meta.title.replace(/…$/, '.')} ${meta.sub}`);

    mainEl.innerHTML = `
      <section class="combat-result cb-result cb-res2 ${lost?'cb-lost':''} is-${r} ${dr && dr.won ? 'is-victory' : ''} ${meHero && meHero.dead ? 'is-dead' : ''}">
        <div class="cb-result-card">
          <header class="cb-res-head ${night ? 'is-night' : 'is-day'} ${region ? `biome-${esc(region.biome)}` : ''}">
            ${A.Scenes && region ? `<div class="cb-res-scene">${A.Scenes.html(region)}</div>` : ''}
            <div class="cb-result-icon">${icon(meta.icon, 56)}</div>
            <h2 class="cb-result-title">${meta.title}</h2>
            <p class="cb-result-sub">${esc(meta.sub)}</p>
            <div class="cb-res-field">
              <div class="cb-res-side is-us">${us}</div>
              <div class="cb-res-side is-them cb-result-foes">${foes}</div>
            </div>
          </header>
          <div class="cb-res-body">
            <div class="cb-recap"><span>${icon('pin',16)}${esc(region?.name||'Combate')}</span>${c.round?`<span>${c.round} ${c.round===1?'ronda':'rondas'}</span>`:''}<span>${icon('paw',16)}${c.enemies.length} ${c.enemies.length===1?'rival':'rivales'}</span></div>
            ${rescueHtml}
            ${chips.length ? `<div class="cb-res-label">${lost ? 'Lo que pasó' : 'Lo que ganaste'}</div><div class="cb-rewards">${chips.join('')}</div>` : ''}
            ${xpHtml}
            <button type="button" class="btn-primary cb-continue" data-combat-action="finish">Continuar</button>
            <button type="button" class="cb-result-logbtn" data-combat-action="show-full-log" title="Toda la crónica en grande, con las tiradas">${icon('book', 14)}<span>Leer la crónica completa</span></button>
          </div>
        </div>
      </section>`;
  }

  // ============================================================
  // Eventos (delegados: sobreviven a los redibujos parciales)
  // ============================================================

  function onClick(ev) {
    if (!mainEl) return;
    // v3.1: parlante del narrador
    const vEl = ev.target.closest ? ev.target.closest('[data-combat-voice]') : null;
    if (vEl && mainEl.contains(vEl)) {
      if (A.Voice) A.Voice.toggle();
      vEl.innerHTML = voiceIcon();
      vEl.title = A.Voice && A.Voice.isOn() ? 'Apagar la voz del narrador' : 'Que el narrador lea en voz alta';
      return;
    }
    // v3.10: huiste en grupo: volver a tus cosas (la pelea de tus compañeros sigue)
    const leaveEl = ev.target.closest ? ev.target.closest('[data-fled-leave]') : null;
    if (leaveEl && mainEl.contains(leaveEl)) {
      const c = A.State.combat;
      if (c) { A.State.ui.combatHidden = c.id; A.Bus.emit('view:changed'); }
      return;
    }
    const watchEl = ev.target.closest ? ev.target.closest('[data-fled-watch]') : null;
    if (watchEl && mainEl.contains(watchEl)) { watchEl.closest('.cb-fled-row').classList.add('is-watching'); return; }
    // v3.243.0: dónde pegar
    const aimEl = ev.target.closest ? ev.target.closest('[data-dx-aim]') : null;
    if (aimEl && mainEl.contains(aimEl)) { if (!aimEl.disabled && A.DexUI) { A.DexUI.setAim(aimEl.dataset.dxAim); render(); } return; }
    if (A.DexUI && A.DexUI.busy()) return; // la aguja está corriendo
    if (A.PetOrdersUI && A.PetOrdersUI.onClick(ev, mainEl)) return; // v3.257.0: órdenes a la mascota
    if (A.BeltUI && A.BeltUI.onClick(ev, mainEl, render)) return; // v3.261.0: hechizos y objetos
    const actEl = ev.target.closest ? ev.target.closest('[data-combat-action]') : null;
    if (actEl && mainEl.contains(actEl)) {
      // v3.283.0: otra acción con los dados esperando en la cajita: se guardan (Atacar y Golpe fuerte cambian los suyos)
      const act = actEl.dataset.combatAction;
      if (!actEl.disabled && A.DiceTray && A.DiceTray.waiting() && !['attack', 'power', 'toggle-log', 'show-full-log'].includes(act)) A.DiceTray.close(true);
      if (!actEl.disabled) doAction(act, actEl);
      return;
    }
    const tEl = ev.target.closest ? ev.target.closest('[data-target]') : null;
    if (tEl && mainEl.contains(tEl) && !tEl.disabled) A.Combat.setTarget(tEl.dataset.target);
  }

  /** v3.72.0: las teclas 1, 2, 3... tocan los botones de la barra (si no hay un cartel abierto ni estás escribiendo). */
  function onKey(ev) {
    if (!mainEl || !mainEl.isConnected || ev.ctrlKey || ev.altKey || ev.metaKey || ev.repeat) return;
    if ((ev.key === 'Enter' || ev.key === 'Escape') && A.BeltUI && A.BeltUI.kind() && !document.querySelector('.modal-overlay')) {
      const t0 = ev.target;
      if (!(t0 && (t0.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t0.tagName || '')))) { A.BeltUI.onKey(ev, render); return; }
    }
    if (!/^[1-9]$/.test(ev.key)) return;
    if (A.DexUI && A.DexUI.busy()) return;
    const t = ev.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || ''))) return;
    if (document.querySelector('.modal-overlay')) return;
    const b = mainEl.querySelector(`.cb-actions .cb-btn[data-key="${ev.key}"]`);
    if (!b || b.disabled) return;
    ev.preventDefault();
    b.classList.add('is-pressed');
    setTimeout(() => b.classList.remove('is-pressed'), 140);
    b.click();
  }

  function onChange(ev) {
    const t = ev.target;
    if (t && t.matches && t.matches('[data-combat-toggle="rolls"]')) {
      showRolls = !!t.checked;
      saveRollsPref(showRolls);
      render();
    }
  }

  function doAction(action, el) {
    const c = A.State.combat;
    if (action === 'attack') {
      const ready = c && !c.result && isPlayerTurnLocal(c) && revealedLog(c).length === (c.log || []).length;
      if (ready) strikeNow(false);
      else { queuedAction = queuedAction === 'attack' ? null : 'attack'; render(); }
    } else if (action === 'power') {
      const ready = c && !c.result && isPlayerTurnLocal(c) && revealedLog(c).length === (c.log || []).length;
      if (ready && A.Combat.playerPowerAttack) strikeNow(true);
    } else if (action === 'technique') {
      const ready = c && !c.result && isPlayerTurnLocal(c) && revealedLog(c).length === (c.log || []).length;
      if (ready && A.Combat.playerTechnique) { if (A.DexUI) A.DexUI.useTech(); else A.Combat.playerTechnique(); } // v3.245.0: con la aguja
    } else if (action === 'techs') {
      const ready = c && !c.result && isPlayerTurnLocal(c) && revealedLog(c).length === (c.log || []).length;
      if (ready) A.State.openModal('combat-tech'); // v3.13
    } else if (action === 'cover') {
      const ready = c && !c.result && isPlayerTurnLocal(c) && revealedLog(c).length === (c.log || []).length;
      if (ready && A.Combat.playerCover) A.Combat.playerCover(); // v3.243.0
    } else if (action === 'flee') A.Combat.playerFlee();
    else if (action === 'spell' || action === 'item') {
      if (A.BeltUI) { A.BeltUI.open(action); render(); } // v3.261.0: en la barra de abajo
      else A.State.openModal(action === 'spell' ? 'combat-spell' : 'combat-item');
    }
    else if (action === 'end-turn') { if (A.BeltUI) A.BeltUI.close(); A.Combat.playerEndTurn(); render(); } // v3.285.0
    else if (action === 'show-full-log') A.State.openModal('combat-full-log');
    else if (action === 'toggle-log') {
      logOpen = !logOpen;
      try { localStorage.setItem(LOGOPEN_KEY, logOpen ? '1' : '0'); } catch (e) { /* sin almacenamiento */ }
      if (logOpen) { const list = mainEl.querySelector('[data-sec="loglist"]'); if (list) requestAnimationFrame(() => { list.scrollTop = list.scrollHeight; }); }
      render();
    }
    else if (action === 'tame') {
      const instanceId = el.dataset.tameInstanceId;
      if (instanceId && A.Combat.playerTame) { A.Combat.playerTame(instanceId); render(); }
    } else if (action === 'finish') {
      const res = c && c.result;
      // v3.3: si huiste antes (y te quedaste mirando), el viaje no sigue solo
      const wasVictory = (res === 'victory' || res === 'tamed') && !iFled(c);
      const fromTravel = c && c.fromTravel;
      A.Combat.finish();
      // v3.0: en grupo, el viaje lo sigue el anfitrión
      const guest = A.Party && A.Party.guestTogether && A.Party.guestTogether();
      if (wasVictory && fromTravel && A.State.traveling && !guest) A.Travel.step();
      if (A.Views.Shell && A.Views.Shell.rerender) A.Views.Shell.rerender();
      // v3.3: si nadie te encontró, sale la pantalla de muerte
      if (A.Death) A.Death.check();
    }
  }

  function subscribe() {
    unsubs.push(A.Bus.on('combat:started', () => { queuedAction = null; if (A.BeltUI) A.BeltUI.close(); render(); introIfNew(); }));
    unsubs.push(A.Bus.on('combat:turn', render));
    unsubs.push(A.Bus.on('combat:action', (entry0) => {
      const entry = A.Duelo ? A.Duelo.forViewer(entry0) : entry0; // v3.51: el rival, del lado de los enemigos
      if (Fx()) Fx().prepare(entry);
      render();
      if (Fx()) Fx().play(entry);
    }));
    unsubs.push(A.Bus.on('combat:ended', () => { queuedAction = null; render(); }));
    unsubs.push(A.Bus.on('combat:target-changed', render));
  }

  function unsubscribe() {
    unsubs.forEach((u) => u && u());
    unsubs = [];
  }

  // Combates que ya tuvieron su animación de entrada
  const introduced = new WeakSet();
  function introIfNew() {
    const c = A.State.combat;
    if (!c || c.result || introduced.has(c)) return;
    introduced.add(c);
    if (Fx()) Fx().start({ ambush: c.ambush, log: (c.log || []).slice() });
  }

  function detach() {
    if (!mainEl) return;
    mainEl.removeEventListener('click', onClick);
    mainEl.removeEventListener('change', onChange);
    mainEl.removeEventListener('toggle', onTechToggle, true);
    document.removeEventListener('keydown', onKey);
    if (A.DexUI) A.DexUI.detach();
  }

  function onTechToggle(ev) {
    const d = ev.target;
    if (d && d.classList && d.classList.contains('cb-tech-group')) techOpen = d.open;
    if (d && d.dataset && d.dataset.story) storyOpen[d.dataset.story] = d.open; // v3.93.0
  }

  const CombatView = {
    mount(container) {
      if (mainEl !== container) {
        detach();
        mainEl = container;
        layout = null;
        lastHtml = {};
        mainEl.addEventListener('click', onClick);
        mainEl.addEventListener('change', onChange);
        mainEl.addEventListener('toggle', onTechToggle, true);
        document.addEventListener('keydown', onKey);
        if (A.DexUI) A.DexUI.attach(); // v3.243.0: aguja, anillo y puntos débiles
      }
      if (Fx()) Fx().mount(container, { rerender: render });
      window.removeEventListener('resize', onResize);
      window.addEventListener('resize', onResize);
      render();
      introIfNew();
      unsubscribe();
      subscribe();
    },
    unmount() {
      unsubscribe();
      window.removeEventListener('resize', onResize);
      clearTimeout(resultTimer);
      clearTimeout(revealTimer);
      clearTimeout(queueTimer);
      if (Fx()) Fx().unmount();
      detach();
      if (mainEl) mainEl.innerHTML = '';
      mainEl = null;
      queuedAction = null;
      layout = null;
      lastHtml = {};
      lastSayKey = null;
      resultFor = null;
      spokenUpTo = -1;
      spokenCombat = null;
    },
    isMounted() { return !!mainEl; },
    rerender: render,
    chronicleHtml,
  };

  A.Views = A.Views || {};
  A.Views.Combat = CombatView;
})(window.Aventurs);
