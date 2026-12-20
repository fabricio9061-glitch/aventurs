/* ============================================================
   Aventurs — Pelea: lo que se ve de la destreza (v3.243.0)
   La aguja del golpe a tiempo, el anillo de cubrirse a tiempo y los botones de dónde pegar.
   Las reglas están en js/systems/combat-destreza.js.

   Para que nada quede encima de otra cosa: la aguja y el aviso de cubrirse ocupan el lugar de
   la barra de botones (que en ese momento no se puede usar); el anillo rodea al héroe; los
   puntos débiles son una columnita dentro de la barra, al lado de Atacar.
   ============================================================ */

(function (A) {
  'use strict';

  // v3.248.0, pedido de Anibal: más tiempo, más difícil según el golpe, si no frenás es un roce
  // y el dorado cambia de lugar cada vez. sweep: ms de ida y vuelta; gold/green: mitad del ancho (0 a 1).
  const TIERS = [
    { name: 'Fácil', sweep: 1600, gold: 0.08, green: 0.24 },
    { name: 'Medio', sweep: 1300, gold: 0.06, green: 0.19 },
    { name: 'Difícil', sweep: 1050, gold: 0.045, green: 0.15 },
  ];
  const PASSES = 3;
  // v3.252.0, pedido de Anibal: "quitá la aguja porque no es fiel a D&D". Apagada: el golpe sale normal, sin barra.
  const BAR_ON = false;       // idas y vueltas antes de que se frene sola (y quede un roce)
  const PERFECT_MS = 140; // anillo: tan cerca del final para la parada perfecta
  const GOOD_MS = 330;

  let aimSel = 'lado';
  let aimCombat = null;
  let bar = null;       // { el, t0, raf, done }
  let ring = null;      // { id, el, prompt, t0, ms, pressed }
  let seen = null;      // última llegada que ya se mostró
  let watch = null;

  function icon(name, size) { return A.ItemSprites && A.ItemSprites.icon ? A.ItemSprites.icon(name, { size }) : ''; }
  function esc(s) { return A.Utils.escapeHtml(String(s == null ? '' : s)); }
  function now() { return performance.now(); }
  function me() { return A.State.me ? A.State.me() : A.State.player; }
  function localHid() { return A.State.hidOf ? A.State.hidOf(me()) : 'me'; }
  function rowEl() { return document.querySelector('.combat-view .cb-actions > .cb-action-row'); }
  function heroSpriteEl(c) {
    const key = c && c.party ? `hero:${localHid()}` : 'player';
    return document.querySelector(`.combat-view .cb-unit[data-fx-key="${key}"] .cb-sprite`);
  }
  function placeOver(el, target, pad) {
    const r = target.getBoundingClientRect();
    const p = pad || 0;
    el.style.left = `${Math.round(r.left - p)}px`;
    el.style.top = `${Math.round(r.top - p)}px`;
    el.style.width = `${Math.round(r.width + p * 2)}px`;
    el.style.height = `${Math.round(r.height + p * 2)}px`;
  }
  function flash(text, cls, near) {
    const el = document.createElement('div');
    el.className = `dx-flash ${cls || ''}`;
    el.textContent = text;
    document.body.appendChild(el);
    const t = near || rowEl();
    if (t) {
      const r = t.getBoundingClientRect();
      el.style.left = `${Math.round(r.left + r.width / 2)}px`;
      el.style.top = `${Math.round(r.top + (near ? r.height * 0.25 : 0))}px`;
    }
    setTimeout(() => el.remove(), 900);
  }

  // ---------- D. Dónde pegar ----------
  // v3.252.0, pedido de Anibal: "quitar el sistema de apuntado y dejar solo la barra".
  // Apagado: siempre se pega al costado (el golpe de siempre) y no se muestran los botones.
  const AIM_ON = false;
  function currentAim() {
    if (!AIM_ON) return 'lado';
    const c = A.State.combat;
    if (!c || c.id !== aimCombat) { aimCombat = c ? c.id : null; aimSel = 'lado'; }
    return aimSel;
  }
  function setAim(id) { currentAim(); if (A.Destreza && A.Destreza.AIM[id]) aimSel = id; }
  /** La columnita de dónde pegar (va adentro de la barra, al lado de Atacar). */
  function aimHtml(target, off) {
    if (!AIM_ON || !target || !A.Combat.aimsFor) return '';
    const sel = currentAim();
    const keys = ['Q', 'W', 'E'];
    const ics = { lado: 'shield', vital: 'target', freno: 'boot' };
    const chips = A.Combat.aimsFor(target).map((a, i) => `
      <button type="button" class="dx-aim ${a.id === sel ? 'is-on' : ''} is-${a.id}" data-dx-aim="${a.id}" title="${esc(a.title)} (tecla ${keys[i]})" ${off ? 'disabled' : ''}>
        <span class="dx-aim-ic">${icon(ics[a.id], 16)}</span><b>${esc(a.name)}</b><small>${esc(a.hint)}</small><kbd>${keys[i]}</kbd>
      </button>`).join('');
    return `<div class="dx-aimsel" role="group" aria-label="Dónde pegar"><span class="dx-aim-title">Apuntar</span>${chips}</div>`;
  }

  // ---------- A. Golpe a tiempo ----------
  function posAt(t, sweep) { const ph = (t % sweep) / sweep; return ph < 0.5 ? ph * 2 : 2 - ph * 2; }
  function zoneOf(pos, z) { const d = Math.abs(pos - z.mid); return d <= z.gold ? 'gold' : d <= z.green ? 'green' : 'red'; }

  /** Muestra la aguja; cuando la frenás (o se cansa), llama done(timing).
   *  lvl 0 fácil, 1 medio, 2 difícil (según lo complicado del golpe). */
  function strike(done, lvl, dice) {
    const row = rowEl();
    // v3.282.0: sin aguja, los dados esperan en la cajita de abajo (agarrar y soltar)
    if (!BAR_ON && dice && A.DiceTray && !bar) { A.DiceTray.gate(dice, () => done('green')); return; }
    if (!BAR_ON || !row || bar) { done('green'); return; }
    const T = TIERS[Math.max(0, Math.min(TIERS.length - 1, lvl | 0))];
    // el tamaño también cambia cada vez: dorado y verde entre 70% y 130% de lo normal (el rojo es lo que sobra)
    const vary = () => 0.7 + Math.random() * 0.6;
    const gold = T.gold * vary();
    const green = Math.max(gold + 0.04, T.green * vary());
    const edge = green + 0.03;
    const z = { gold, green, mid: edge + Math.random() * (1 - edge * 2) };
    const AUTO = T.sweep * PASSES;
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    const el = document.createElement('div');
    el.className = 'dx-bar-wrap';
    const g = z.gold * 100, gr = z.green * 100, mid = z.mid * 100;
    const leftRed = mid - gr, rightRed = 100 - mid - gr;
    el.innerHTML = `
      <div class="dx-panel-head">${icon('swords', 18)}<b>Golpe a tiempo</b><em class="dx-tier is-t${TIERS.indexOf(T)}">${T.name}</em><span>Apretá <kbd>ESPACIO</kbd> o hacé clic cuando la aguja pase por el dorado. Si no frenás, es un roce.</span></div>
      <div class="dx-rail">
        <span class="dx-cap is-l"></span>
        <div class="dx-bar" style="--gold:${g * 2}%;--green:${gr * 2}%;--mid:${mid}%">
          <i class="dx-z is-green"></i><i class="dx-z is-gold"></i>
          <i class="dx-ticks"></i>
          <span class="dx-needle"><i></i></span>
        </div>
        <span class="dx-cap is-r"></span>
      </div>
      <div class="dx-bar-legend">
        ${leftRed >= 14 ? `<span style="left:${leftRed / 2}%">Roce −40%</span>` : ''}
        <span class="is-gold" style="left:${mid}%">¡Certero! +25%</span>
        ${rightRed >= 14 ? `<span style="left:${100 - rightRed / 2}%">Roce −40%</span>` : ''}
      </div>`;
    document.body.appendChild(el);
    placeOver(el, row, 0);
    const needle = el.querySelector('.dx-needle');
    bar = { el, t0: now(), done: false };
    const finish = (zone) => {
      if (!bar || bar.done) return;
      bar.done = true;
      cancelAnimationFrame(bar.raf);
      el.classList.add(`is-${zone}`, 'is-stopped');
      const b = bar;
      setTimeout(() => { b.el.remove(); if (bar === b) bar = null; }, 380);
      if (zone === 'gold') flash('¡Certero!', 'is-gold');
      else if (zone === 'red') flash('Roce', 'is-red');
      done(zone);
    };
    bar.stop = () => finish(zoneOf(posAt(now() - bar.t0, T.sweep), z));
    el.addEventListener('pointerdown', (ev) => { ev.preventDefault(); bar && bar.stop(); });
    const tick = () => {
      if (!bar || bar.done) return;
      const t = now() - bar.t0;
      if (t >= AUTO) { finish('red'); return; }
      needle.style.left = `${(posAt(t, T.sweep) * 100).toFixed(2)}%`;
      bar.raf = requestAnimationFrame(tick);
    };
    bar.raf = requestAnimationFrame(tick);
  }
  /** Qué tan difícil es la aguja para un ataque: fuerte y apuntar a un punto débil suman. */
  function attackLevel(power) { return (power ? 1 : 0) + (currentAim() !== 'lado' ? 1 : 0); }
  function busy() { return !!(bar && !bar.done); }

  // ---------- B. Cubrirse a tiempo ----------
  // v3.245.0: primero espera a que termine de verse lo anterior (dados y golpes), después avisa
  // "se prepara" (WINDUP) y recién ahí se cierra el anillo. Siempre responde: apretó o se le pasó.
  const WINDUP = 650;
  function revealing(c) {
    const t = now();
    return (c.log || []).some((e) => e && e._at != null && e._at > t - 250);
  }
  function foeCard(c, inc) { return document.querySelector(`.combat-view .cb-unit[data-fx-key="enemy:${inc.enemy}"]`); }

  function showRing(c, inc) {
    hideRing();
    const sp = heroSpriteEl(c);
    const row = rowEl();
    const foe = (c.enemies || []).find((e) => e.instanceId === inc.enemy);
    const el = document.createElement('div');
    el.className = 'dx-ring-wrap is-windup';
    el.innerHTML = '<i class="dx-ring-glow"></i><i class="dx-ring-goal"></i><i class="dx-ring"></i>';
    document.body.appendChild(el);
    if (sp) placeOver(el, sp, 6);
    el.style.setProperty('--ms', `${inc.ms}ms`);
    let prompt = null;
    const who = esc(foe ? foe.displayName : 'La criatura');
    const what = inc.name && inc.name !== 'Ataque' ? esc(inc.name) : '';
    const head = inc.resist ? `¡${who} te va a tirar ${what || 'algo'}!`
      : inc.area ? `¡${who} va a atacar a todos${what ? `: ${what}` : ''}!`
      : `¡${who} se prepara para atacarte${what ? `: ${what}` : ''}!`;
    const tips = inc.resist ? '<em>Justo:</em> la resistís seguro · <em>Cerca:</em> el mejor de dos dados · <em>Antes o tarde:</em> como siempre'
      : `<em>Justo:</em> parada${inc.melee ? ' y contragolpe' : ''} −50%${inc.area ? ' (y cubrís a tu mascota)' : ''} · <em>Cerca:</em> −25% · <em>Antes o tarde:</em> daño entero`;
    if (row) {
      prompt = document.createElement('div');
      prompt.className = `dx-guard is-windup${inc.resist ? ' is-resist' : ''}${inc.area ? ' is-area' : ''}`;
      prompt.innerHTML = `
        <span class="dx-guard-ic">${icon(inc.resist ? 'spark' : 'shield', 34)}</span>
        <div class="dx-guard-txt">
          <b>${head}</b>
          <span class="dx-guard-now">Preparate… apretá <kbd>ESPACIO</kbd> cuando el anillo rojo toque el dorado</span>
          <div class="dx-guard-meter" style="--ms:${inc.ms}ms"><i></i><u></u></div>
          <small>${tips}</small>
        </div>`;
      document.body.appendChild(prompt);
      placeOver(prompt, row, 0);
      prompt.addEventListener('pointerdown', (ev) => { ev.preventDefault(); pressRing(); });
    }
    const card = foeCard(c, inc);
    if (card) card.classList.add('dx-winding');
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    ring = { id: inc.id, el, prompt, card, t0: 0, ms: inc.ms, pressed: false, live: false };
    const r = ring;
    r.go = setTimeout(() => {
      if (ring !== r) return;
      r.live = true;
      r.t0 = now();
      el.classList.remove('is-windup'); el.classList.add('is-closing');
      if (prompt) { prompt.classList.remove('is-windup'); prompt.classList.add('is-closing'); const n = prompt.querySelector('.dx-guard-now'); if (n) n.innerHTML = '¡Ahora! Apretá <kbd>ESPACIO</kbd> cuando el anillo rojo toque el dorado'; }
      r.timer = setTimeout(() => { if (ring === r && !r.pressed) { r.pressed = true; flash('Muy tarde', 'is-red', sp); answer(r.id, 'miss'); hideRing(); } }, inc.ms + GOOD_MS);
    }, WINDUP);
  }
  function hideRing() {
    if (!ring) return;
    clearTimeout(ring.timer);
    clearTimeout(ring.go);
    ring.el.remove();
    if (ring.prompt) ring.prompt.remove();
    if (ring.card) ring.card.classList.remove('dx-winding');
    ring = null;
  }
  function answer(id, q) { if (A.Combat.playerGuard) A.Combat.playerGuard(q, id); }
  function pressRing() {
    if (!ring || ring.pressed || !ring.live) return; // mientras "se prepara", apretar no cuenta
    ring.pressed = true;
    const off = now() - ring.t0 - ring.ms;
    const q = Math.abs(off) <= PERFECT_MS ? 'perfect' : Math.abs(off) <= GOOD_MS ? 'good' : 'miss';
    const c = A.State.combat;
    const sp = c ? heroSpriteEl(c) : null;
    const res = c && c.incoming && c.incoming.resist;
    flash(q === 'perfect' ? (res ? '¡Resistís!' : '¡Parada perfecta!') : q === 'good' ? (res ? '¡A tiempo!' : '¡Cubierto!') : off < 0 ? 'Muy pronto' : 'Muy tarde', q === 'miss' ? 'is-red' : 'is-gold', sp);
    ring.el.classList.add(`is-${q}`);
    const id = ring.id;
    answer(id, q);
    setTimeout(() => { if (ring && ring.id === id) hideRing(); }, 260);
  }

  /** Mira si una criatura está por pegarle a tu héroe (anda igual solo y en grupo, con la foto del anfitrión). */
  function poll() {
    const c = A.State.combat;
    const inc = c && !c.result ? c.incoming : null;
    if (!inc || !document.querySelector('.combat-view')) { if (ring && (!inc || ring.id !== (inc && inc.id))) hideRing(); return; }
    if (ring && ring.id !== inc.id) hideRing();
    if (inc.id === seen) return;
    if (!(inc.hids || []).includes(localHid())) { seen = inc.id; return; }
    if (inc.q && inc.q[localHid()]) { seen = inc.id; return; }
    if (c.party && (c.fledHids || []).includes(localHid())) { seen = inc.id; answer(inc.id, 'miss'); return; }
    if (revealing(c)) return; // primero que se vea lo que pasó antes
    seen = inc.id;
    showRing(c, inc);
  }

  function onKey(ev) {
    const active = busy() || (ring && !ring.pressed);
    if (ev.code === 'Space' || ev.key === ' ') {
      if (!active) return;
      ev.preventDefault();
      ev.stopPropagation();
      if (ev.type !== 'keydown' || ev.repeat) return;
      if (busy()) bar.stop(); else pressRing();
      return;
    }
    if (ev.type !== 'keydown' || active || ev.ctrlKey || ev.altKey || ev.metaKey || ev.repeat) return;
    const k = (ev.key || '').toLowerCase();
    const map = { q: 'lado', w: 'vital', e: 'freno' };
    if (!map[k]) return;
    const t = ev.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || ''))) return;
    if (document.querySelector('.modal-overlay')) return;
    const b = document.querySelector(`.combat-view [data-dx-aim="${map[k]}"]`);
    if (!b || b.disabled) return;
    ev.preventDefault();
    b.click();
  }

  function attach() {
    if (watch) return;
    watch = setInterval(poll, 40);
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('keyup', onKey, true);
  }
  function detach() {
    clearInterval(watch);
    watch = null;
    document.removeEventListener('keydown', onKey, true);
    document.removeEventListener('keyup', onKey, true);
    hideRing();
    if (bar) { cancelAnimationFrame(bar.raf); bar.el.remove(); bar = null; }
  }

  // v3.245.0: las técnicas y los hechizos de daño también pasan por la aguja
  function techHurts(techId) {
    const p = A.State.player;
    const T = techId ? (A.Techniques && A.Techniques.get ? A.Techniques.get(techId) : null) : (A.Techniques && A.Techniques.of && p ? A.Techniques.of(p) : null);
    return !!(T && (T.strike || T.area || T.sweep || T.splash || T.random || T.hits || T.multi || T.mult));
  }
  /** v3.282.0: los dados de daño de tu arma (para la cajita) */
  function weaponDice() {
    const p = A.State.player;
    const comp = p && A.Combat.composePlayerDamage ? A.Combat.composePlayerDamage(p) : null;
    return comp ? comp.expression : '1d4';
  }
  function spellHurts(id) { const sp = A.Data.getById('spells', id); return !!(sp && sp.damage && !sp.heal); }
  /** v3.296.0: habilidad sin tirada (cura, mejora): pasa igual por la cajita y al caer dice "¡Listo!". */
  function quiet(key, go) {
    if (!A.DiceTray) { go(); return; }
    const [kind, id] = key.split(':');
    const d = id && A.Data && A.Data.getById ? A.Data.getById(kind === 'spell' ? 'spells' : 'techniques', id) : null;
    const T = !d && kind === 'tech' && A.Techniques ? (id && A.Techniques.get ? A.Techniques.get(id) : A.Techniques.of && A.Techniques.of(A.State.player)) : null;
    A.DiceTray.gate({ key, who: 'hero', dice: '', noRoll: true, label: (d && d.name) || (T && T.name) || 'Habilidad' }, go);
  }
  function useTech(techId) {
    if (busy()) return;
    // v3.296.0 (Anibal: todas las habilidades piden dos clicks): las que no pegan también esperan que tires el dado
    if (!techHurts(techId)) { quiet(`tech:${techId || ''}`, () => A.Combat.playerTechnique(techId)); return; }
    strike((t) => A.Combat.playerTechnique(techId, { aim: currentAim(), timing: t }), 1 + (currentAim() !== 'lado' ? 1 : 0), { key: `tech:${techId || ''}`, dice: weaponDice() });
  }
  function castSpell(id, on, onGo) {
    if (busy()) return;
    // v3.283.0: onGo corre justo antes de lanzarlo (la barra de hechizos se cierra recién cuando tirás los dados)
    if (!spellHurts(id)) { quiet(`spell:${id}`, () => { if (onGo) onGo(); A.Combat.playerSpell(id, on); }); return; }
    const sp = A.Data.getById('spells', id);
    strike((t) => { if (onGo) onGo(); A.Combat.playerSpell(id, on, { timing: t }); }, sp && sp.area ? 2 : 1, { key: `spell:${id}`, dice: (sp && (A.Schools && A.Schools.diceOf ? A.Schools.diceOf(sp, A.State.player) : sp.damage)) || '' }); // v3.283.0: el dado de su tramo (2d6, no 1d6)
  }

  A.DexUI = { weaponDice, useTech, castSpell, strike, attackLevel, busy, aimHtml, currentAim, setAim, attach, detach };
})(window.Aventurs);
