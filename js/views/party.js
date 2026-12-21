/* ============================================================
   Aventurs — Pantallas del grupo (v3.0)

   - Panel "Grupo" (A.ModalViews.party): crear un grupo y pasar el
     código, unirse con un código, ver a los compañeros, separarse,
     volver a juntarse y salir. v3.2: de 2 a 4 jugadores. v3.299.0: de 2 a 10.
   - En la barra lateral, una fila finita por compañero (sidebar).
   - Avisos cortos abajo de la pantalla (toast).
   ============================================================ */

(function (A) {
  'use strict';

  const U = () => A.UI;
  let typedCode = '';
  let busy = false;
  let view = 'camp'; // v3.87: 'camp' | 'duel'

  function esc(s) { return A.Utils.escapeHtml(String(s == null ? '' : s)); }
  function icon(name, size, cls) { return A.UI ? A.UI.icon(name, size, cls) : ''; }
  function pct(cur, max) { return !max ? 0 : Math.max(0, Math.min(100, Math.round((cur / max) * 100))); }
  function regionName(id) { const r = id ? A.Data.getById('regions', id) : null; return r ? r.name : ''; }

  // ============================================================
  // Avisos
  // ============================================================

  let toastTimer = null;
  function toast(text, kind, iconName) {
    if (!text || typeof document === 'undefined') return;
    let el = document.querySelector('.pt-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'pt-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-atomic','true');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.className = `pt-toast is-${kind || 'info'}`;
    el.innerHTML = `${icon(iconName || (kind === 'bad' ? 'warning' : 'party'), 22)}<span>${esc(text)}</span>`;
    // forzar la animación
    void el.offsetWidth;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-on'), A.DisplayPrefs?.duration() || 4200);
  }

  // ============================================================
  // Ficha de un miembro
  // ============================================================

  function lk(m) { return A.Oficios && A.Oficios.frameCls ? A.Oficios.frameCls(m) : ''; }
  function heroSprite(m, size) {
    if (!A.Sprites) return '';
    const w = m.weapon && A.Data ? A.Data.getById('weapons', m.weapon) : null;
    return A.Sprites.heroHtml(m.raceId, { size, weapon: A.Sprites.weaponKindOf ? A.Sprites.weaponKindOf(w) : undefined });
  }

  function whereLine(m, me) {
    if (!m) return '';
    if (m.together) return `Juntos${m.regionId ? ` en ${regionName(m.regionId)}` : ''}`;
    return m.regionId ? `Por su cuenta en ${regionName(m.regionId)}` : 'Por su cuenta';
  }

  /** v3.48: el intercambio tiene su propia pantalla; acá solo el atajo. */
  function tradeBtnHtml(m) {
    if (!A.Trade || A.Party.status !== 'connected') return '';
    const can = A.Trade.canTrade();
    return `<button class="btn-ghost btn-sm pt-trade-btn" data-party-trade="${esc(m.hid)}" ${can.ok ? '' : `disabled title="${esc(can.why)}"`}>${icon('trade', 16)}<span>Intercambiar</span></button>`;
  }

  // ============================================================
  // Panel
  // ============================================================

  /** v3.96: los que están jugando ahora (la plaza). */
  function plazaBlock() { return A.Views.Plaza ? A.Views.Plaza.block() : ''; }

  function howItWorks() {
    return `
      <ul class="pt-how">
        <li>${icon('party', 18)}<span><b>Juntos</b> (de 2 a 10): viajan, exploran y pelean a la par. Cualquiera propone a dónde viajar y salen cuando todos tocan "¡Listo!" (así nadie se queda comprando o comiendo); todos pueden explorar y descansar, y en las peleas cada uno juega su turno con su mascota.</span></li>
        <li>${icon('map', 18)}<span><b>Separados</b>: cada uno juega por su lado. Para volver a juntarse, "Ir con..." en este panel te lleva hasta donde está el grupo.</span></li>
        <li>${icon('coins', 18)}<span><b>Lo que ganan se reparte</b>: experiencia, monedas y hallazgos. Lo malo (una trampa, un ladrón) les toca a todos.</span></li>
        <li>${icon('bag', 18)}<span>Cada uno se queda con su personaje y su mochila. Para cambiar o regalar cosas, tocá "Intercambiar" arriba. Todo se guarda en la compu de cada uno.</span></li>
      </ul>`;
  }

  function render() {
    const P = A.Party;
    const st = P.status;
    const role = P.role;
    let body = '';
    let camp = false;
    let headExtra = '';

    if (!role || st === 'idle' || st === 'error') {
      const last = P.lastCode('guest');
      body = `
        <p class="pt-lead">Exploren en equipo. Cada integrante conserva su héroe, su mochila y su mascota.</p>
        ${st === 'error' && P.error ? `<div class="pt-error">${icon('warning', 20)}<span>${esc(P.error)}</span></div>` : ''}
        ${plazaBlock()}
        <div class="pt-choices">
          <section class="pt-choice">
            <h3>${icon('crown', 20)}<span>Crear un grupo</span></h3>
            <p>Te damos un código de 6 letras para pasarle a tu compañero.</p>
            <button class="btn-primary pt-btn" data-party="create" ${busy ? 'disabled' : ''}>${icon('party', 20)}<span>Crear grupo</span></button>
          </section>
          <section class="pt-choice">
            <h3>${icon('key', 20)}<span>Unirme a un grupo</span></h3>
            <p>Escribí el código que te pasaron.</p>
            <div class="pt-join">
              <input class="pt-code-input" data-party-code maxlength="9" autocomplete="off" spellcheck="false" placeholder="K7Q-2XP" value="${esc(typedCode || (last ? A.Link.prettyCode(last) : ''))}">
              <button class="btn-primary pt-btn" data-party="join" ${busy ? 'disabled' : ''}>${icon('swords', 18)}<span>Unirme</span></button>
            </div>
          </section>
        </div>
        ${howItWorks()}`;
    } else if (st === 'opening' || st === 'connecting' || st === 'joining') {
      body = `
        <div class="pt-wait">
          <span class="pt-spinner" aria-hidden="true"></span>
          <p>${st === 'opening' ? 'Abriendo el grupo…' : st === 'connecting' ? 'Buscando el grupo…' : 'Entrando al grupo…'}</p>
        </div>
        <div class="pt-actions"><button class="btn-ghost" data-party="leave">Cancelar</button></div>`;
    } else if (st === 'busy') {
      body = `
        <div class="pt-wait">
          <span class="pt-spinner" aria-hidden="true"></span>
          <p>${esc(P.hostName())} está peleando o viajando. Entrás apenas termine…</p>
        </div>
        <div class="pt-actions"><button class="btn-ghost" data-party="leave">Cancelar</button></div>`;
    } else if (role === 'host' && st === 'waiting') {
      body = `
        <div class="pt-codebox">
          <span class="pt-code-label">Código del grupo</span>
          <span class="pt-code" data-party-codeval>${esc(A.Link.prettyCode(P.code))}</span>
          <button class="btn-ghost pt-copy" data-party="copy">${icon('copy', 16)}<span>Copiar</span></button>
        </div>
        <p class="pt-lead">Pasale este código a tus compañeros (pueden ser hasta ${(P.MAX_MEMBERS || 4) - 1}). Cada uno abre el juego en su compu, toca <b>Grupo</b> y lo escribe en <b>Unirme a un grupo</b>.</p>
        <div class="pt-wait is-small"><span class="pt-spinner" aria-hidden="true"></span><p>Esperando que se una alguien…</p></div>
        ${plazaBlock()}
        <div class="pt-actions"><button class="btn-ghost is-danger" data-party="leave">${icon('logout', 18)}<span>Cerrar el grupo</span></button></div>`;
    } else {
      // conectados
      const me = P.localHid;
      const list = P.members();
      const ordered = list.filter((m) => m.hid === me).concat(list.filter((m) => m.hid !== me));
      const allies = P.allies ? P.allies() : [P.ally()].filter(Boolean);
      const guest = role === 'guest';
      const apart = allies.filter((m) => !m.together && m.hid !== P.hostHid);
      const together = guest ? P.guestTogether() : allies.some((m) => m.together);
      const owned = P.guestOwned();
      const room = (P.MAX_MEMBERS || 4) - list.length;
      const actions = [];
      if (guest && together) actions.push(`<button class="btn-ghost" data-party="separate" ${owned ? 'disabled title="Esperá a que termine la pelea, el viaje o la escena"' : ''}>${icon('map', 18)}<span>Separarme</span></button>`);
      // v3.9: juntarse solo si están en el mismo lugar (ya no te lleva hasta donde está)
      const hostM = list.find((m) => m.hid === P.hostHid);
      const myRegion = A.State.world ? A.State.world.regionId : null;
      const sameSpot = !hostM || !hostM.regionId || hostM.regionId === myRegion;
      const hostPlace = hostM && hostM.regionId ? (A.Data.getById('regions', hostM.regionId) || {}).name : '';
      if (guest && !together) actions.push(sameSpot
        ? `<button class="btn-primary" data-party="regroup">${icon('party', 18)}<span>Juntarme con ${esc(P.hostName())}</span></button>`
        : `<button class="btn-ghost" disabled title="Tienen que estar en el mismo lugar">${icon('map', 18)}<span>Viajá a ${esc(hostPlace || 'donde está')} para juntarte</span></button>`);
      // v3.82: juntarte con otro compañero que está acá (vos pasás a guiar el grupo)
      const matesHere = guest && !together && !sameSpot && P.matesHere ? P.matesHere() : [];
      if (matesHere.length) actions.unshift(`<button class="btn-primary" data-party="lead" title="Vos pasás a guiar el grupo">${icon('party', 18)}<span>Juntarme con ${esc(matesHere.map((h) => (P.member(h) || {}).name).filter(Boolean).join(' y '))}</span></button>`);
      // v3.35: el anfitrión también puede juntarse o separarse
      if (!guest && P.hereApart && P.hereApart().length) actions.push(`<button class="btn-primary" data-party="invite">${icon('party', 18)}<span>Juntarnos</span></button>`);
      if (!guest && allies.some((m) => m.together)) actions.push(`<button class="btn-ghost" data-party="split" ${P.hostBusy() ? 'disabled title="Esperá a que termine la pelea, el viaje o la escena"' : ''}>${icon('map', 18)}<span>Separarnos</span></button>`);
      actions.push(`<button class="btn-ghost is-danger" data-party="leave">${icon('logout', 18)}<span>${guest ? 'Salir del grupo' : 'Cerrar el grupo'}</span></button>`);
      // v3.87: el grupo como campamento (boceto D): cada lugar es una escenita con los que están ahí
      camp = true;
      headExtra = `<span class="pt-online">${icon('signal', 16)}<span>Conectados · ${list.length} de ${P.MAX_MEMBERS || 4}</span></span>`;
      const note = guest
        ? (together ? `Van juntos. ${esc(P.hostName())} elige a dónde viajar; todos pueden avanzar en el camino, explorar y descansar.` : `Estás por tu cuenta. Cuando estés en el mismo lugar que ${esc(P.hostName())}, tocá "Juntarme".`)
        : (!apart.length ? 'Van juntos. Vos elegís a dónde viajar; todos pueden explorar y descansar.'
          : `${esc(apart.map((m) => m.name).join(', '))} ${apart.length > 1 ? 'andan' : 'anda'} por su cuenta. ${apart.length > 1 ? 'Pueden' : 'Puede'} volver con vos cuando quiera${apart.length > 1 ? 'n' : ''}.`);
      const duelBtn = A.Views.Duelo ? `<button class="btn-ghost" data-party-view="${view === 'duel' ? 'camp' : 'duel'}">${icon(view === 'duel' ? 'party' : 'swords', 18)}<span>${view === 'duel' ? 'Volver al grupo' : 'Duelo'}</span></button>` : '';
      // v3.96: la plaza (todos los que están jugando) como otra vista del panel
      const nWorld = A.Views.Plaza ? A.Views.Plaza.count() : 0;
      const worldBtn = A.Views.Plaza ? `<button class="btn-ghost" data-party-view="${view === 'world' ? 'camp' : 'world'}">${icon(view === 'world' ? 'party' : 'map', 18)}<span>${view === 'world' ? 'Volver al grupo' : `Mundo${nWorld ? ` (${nWorld})` : ''}`}</span></button>` : '';
      const main = view === 'world' && A.Views.Plaza
        ? `<div class="pt-world-view">${A.Views.Plaza.block()}</div>`
        : view === 'duel' && A.Views.Duelo
        ? `<div class="pt-duel-view">${A.Views.Duelo.panel()}</div>`
        : `<div class="pt-roster"><b>${guest?'Invitado':'Anfitrión'}</b><span class="pt-seats" aria-hidden="true">${Array.from({length:P.MAX_MEMBERS||4},(_,i)=>`<i class="${i<list.length?'filled':''}"></i>`).join('')}</span><span>${room>0?room+(room===1?' lugar libre':' lugares libres'):'Grupo completo'}</span></div><div class="pt-scene">${campsHtml(ordered, me, room)}</div><p class="pt-note pt-camp-note">${icon(together ? 'party' : 'map', 16)}<span>${note}</span></p>`;
      body = `
        ${main}
        <footer class="pt-foot">
          <span class="pt-code-chip">${icon('key', 15)}<span>Código</span><b data-party-codeval>${esc(A.Link.prettyCode(P.code))}</b><button class="pt-copy-ic" data-party="copy" title="Copiar el código">${icon('copy', 15)}</button></span>
          <span class="pt-foot-sp"></span>
          ${worldBtn}${duelBtn}${actions.join('')}
        </footer>`;
    }

    return `
      <div class="modal pt-modal ${camp ? 'is-camp' : ''}" role="dialog" aria-modal="true" aria-label="Jugar en grupo">
        <header class="modal-header">
          <h2 class="modal-title">${icon('party', 26)}<span>Jugar en grupo</span></h2>
          ${headExtra}
          <button class="modal-close x-close" data-modal-close aria-label="Cerrar" title="Cerrar (Esc)">×</button>
        </header>
        <div class="modal-body">${body}</div>
      </div>`;
  }

  // ============================================================
  // v3.87: el campamento (boceto D que eligió Anibal)
  //   Un recuadro por lugar: los que van juntos, cada uno que anda por su
  //   cuenta (o de viaje) y un lugar libre con el código. El fondo cambia
  //   según el bioma del lugar.
  // ============================================================

  const CAMP_SKY = {
    sea: 'sea', coast: 'sea', pirate: 'sea', abyss: 'deep',
    forest: 'green', darkwood: 'green', grove: 'green', jungle: 'green', meadow: 'green', plains: 'green', hills: 'green', bloodwood: 'green', swamp: 'swamp',
    desert: 'sand', village: 'sand', ruins: 'sand',
    mountain: 'stone', cave: 'stone', machine: 'stone', factory: 'stone', lair: 'stone',
    volcano: 'fire', hell: 'fire',
    crypt: 'night', graveyard: 'night', gothic: 'night', dream: 'night', space: 'night', arcane: 'night', portal: 'night',
    sky: 'sky',
  };
  function campTone(regionId) {
    const r = regionId ? A.Data.getById('regions', regionId) : null;
    return CAMP_SKY[r && r.biome] || 'sand';
  }

  function campsHtml(ordered, me, room) {
    const P = A.Party;
    const camps = [];
    const byKey = {};
    const hostM = ordered.find((m) => m.hid === P.hostHid);
    for (const m of ordered) {
      const withHost = m.hid === P.hostHid || m.together;
      const key = withHost ? 'party' : m.online === false ? `off:${m.hid}` : m.traveling ? `road:${m.traveling.toId}` : `r:${m.regionId || ''}`;
      if (!byKey[key]) {
        const region = withHost ? (hostM && hostM.regionId) : (m.traveling ? m.traveling.toId : m.regionId);
        byKey[key] = { key, region, people: [], withHost };
        camps.push(byKey[key]);
      }
      byKey[key].people.push(m);
    }
    // el recuadro donde estás vos va primero
    camps.sort((a, b) => (b.people.some((m) => m.hid === me) ? 1 : 0) - (a.people.some((m) => m.hid === me) ? 1 : 0));
    // v3.299.0: con más de 4 (hasta 10) cada uno más chico, para que el panel entre sin scroll
    const big = ordered.length > 4;
    const cols = camps.map((c) => `${c.people.length}fr`).concat(room > 0 ? ['minmax(170px, .8fr)'] : []).join(' ');
    const out = camps.map((c) => {
      const n = regionName(c.region);
      const one = c.people[0];
      const busyHost = c.withHost && hostM && hostM.busy;
      let title;
      let sub = '';
      if (c.withHost) {
        title = c.people.length > 1 ? `Juntos${n ? ` en ${n}` : ''}` : (n || 'Por su cuenta');
        if (c.people.length === 1) sub = one.hid === me ? 'Vos guiás' : 'Por su cuenta';
        if (busyHost) sub = c.people.length > 1 ? 'Peleando o de viaje' : 'Peleando, ya viene';
      } else if (c.key.startsWith('off:')) {
        title = 'Sin conexión'; sub = 'Se cortó la conexión';
      } else if (c.key.startsWith('road:')) {
        title = n ? `Camino a ${n}` : 'De viaje'; sub = 'Por su cuenta';
      } else {
        title = n || 'Por su cuenta'; sub = 'Por su cuenta';
      }
      const tone = c.key.startsWith('off:') ? 'off' : campTone(c.region);
      const ic = c.withHost && c.people.length > 1 ? 'party' : 'map';
      return `
        <section class="pt-camp tone-${tone} ${c.people.some((m) => m.hid === me) ? 'is-mine' : ''}">
          <h3 class="pt-camp-title">${icon(ic, 16)}<span>${esc(title)}</span></h3>
          <div class="pt-figs">${c.people.map((m) => campFig(m, m.hid === me, big)).join('')}</div>
          ${sub ? `<p class="pt-camp-sub">${esc(sub)}</p>` : ''}
        </section>`;
    });
    if (room > 0) {
      out.push(`
        <section class="pt-camp is-free">
          <h3 class="pt-camp-title">${icon('key', 16)}<span>${room === 1 ? 'Lugar libre' : `${room} lugares libres`}</span></h3>
          <div class="pt-figs"><span class="pt-shadow">?</span></div>
          <p class="pt-camp-sub">Pasale el código <b>${esc(A.Link.prettyCode(P.code))}</b> a un amigo</p>
        </section>`);
    }
    return `<div class="pt-camps ${big ? 'is-big' : ''}" style="grid-template-columns:${cols}">${out.join('')}</div>`;
  }

  function campFig(m0, isMe, big) {
    const m = liveOf(m0);
    const pet = m.pet;
    const race = A.Data.getById('races', m.raceId);
    const down = (m.hp || 0) <= 0;
    const bar = (cls, cur, max, label) => `<span class="pt-cbar ${cls}" title="${esc(`${label} ${cur}/${max}`)}"><span class="pt-cfill" style="width:${pct(cur, max)}%"></span><span class="pt-cnum">${cur}/${max}</span></span>`;
    return `
      <div class="pt-fig ${isMe ? 'is-me' : ''} ${down ? 'is-down' : ''}">
        <span class="pt-plate"><b>${esc(m.name)}</b>${m0.host ? `<span class="pt-badge is-host">${icon('crown', 12)}Guía</span>` : ''}${isMe ? '<span class="pt-badge">Vos</span>' : ''}</span>
        <span class="pt-stand">
          <span class="pt-fig-hero ${lk(m)}">${heroSprite(m, big ? 70 : 104)}</span>
          ${pet ? `<span class="pt-fig-pet ${pet.health <= 0 ? 'is-down' : ''}" title="${esc(`${pet.name} (nivel ${pet.level || 1}) ${pet.health}/${pet.maxHealth}`)}">${A.Sprites ? A.Sprites.petHtml({ species: pet.species, name: pet.name }, { size: big ? 34 : 46 }) : ''}<span class="pt-pet-bar"><span style="width:${pct(pet.health, pet.maxHealth)}%"></span></span></span>` : ''}
        </span>
        <span class="pt-fig-bars">
          ${bar('is-hp', m.hp, m.maxHp, 'Vida')}
          ${m.hasMagic ? bar('is-mp', m.mana, m.maxMana, 'Maná') : ''}
        </span>
        <small class="pt-fig-sub">${esc(race ? race.name : '')} · Nv ${m.level || 1}</small>
        <span class="pt-fig-act">${isMe ? '' : tradeBtnHtml(m0)}</span>
      </div>`;
  }

  async function act(what, overlay) {
    const P = A.Party;
    if (what === 'create') {
      busy = true;
      rerender();
      const r = await P.create();
      busy = false;
      if (r && !r.ok && r.error) toast(r.error, 'bad');
      rerender();
    } else if (what === 'join') {
      const input = overlay.querySelector('[data-party-code]');
      typedCode = input ? input.value : typedCode;
      busy = true;
      rerender();
      const r = await P.join(typedCode);
      busy = false;
      if (r && !r.ok && r.error) toast(r.error, 'bad');
      rerender();
    } else if (what === 'leave') {
      P.leave();
      rerender();
    } else if (what === 'separate') {
      const r = P.separate();
      if (r && r.error) toast(r.error, 'bad');
    } else if (what === 'regroup') {
      const r = P.regroup();
      if (r && r.error) toast(r.error, 'bad');
    } else if (what === 'lead') {
      const r = P.lead();
      if (r && r.error) toast(r.error, 'bad');
      else if (r && r.ok) toast('Listo: armando el grupo con vos al frente…', 'good', 'party');
    } else if (what === 'split' || what === 'invite') {
      const r = what === 'split' ? P.split() : P.invite();
      if (r && r.error) toast(r.error, 'bad');
      else if (r && r.ok && what === 'invite') toast('Listo: les avisé para que se junten con vos.', 'good', 'party');
      rerender();
    } else if (what === 'copy') {
      const code = A.Link.prettyCode(P.code);
      try {
        await navigator.clipboard.writeText(code);
        toast('Código copiado.', 'good');
      } catch (e) {
        const el = overlay.querySelector('[data-party-codeval]');
        if (el && window.getSelection) { const r = document.createRange(); r.selectNodeContents(el); const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r); }
        toast('Seleccioná el código y copialo con Ctrl+C.');
      }
    }
  }

  function bind(overlay) {
    overlay.querySelectorAll('[data-party]').forEach((b) => {
      b.addEventListener('click', () => { if (!b.disabled) act(b.dataset.party, overlay); });
    });
    // v3.48: intercambiar con un compañero (abre la mesa)
    overlay.querySelectorAll('[data-party-trade]').forEach((b) => {
      b.addEventListener('click', () => {
        if (b.disabled) return;
        const r = A.Trade.ask(b.dataset.partyTrade);
        if (r && r.ok === false && r.why) { toast(r.why, 'bad'); return; }
        A.State.openModal('trade', {});
      });
    });
    overlay.querySelectorAll('[data-party-view]').forEach((b) => b.addEventListener('click', () => { view = b.dataset.partyView; rerender(); }));
    if (A.Views.Duelo) A.Views.Duelo.bind(overlay); // v3.51
    if (A.Views.Plaza) A.Views.Plaza.bind(overlay); // v3.96
    const input = overlay.querySelector('[data-party-code]');
    if (input) {
      input.addEventListener('input', () => {
        const pretty = A.Link.prettyCode(input.value);
        typedCode = pretty;
        if (input.value !== pretty && pretty.length <= 7) input.value = pretty;
      });
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') act('join', overlay); });
    }
  }

  function rerender() {
    if (A.State.ui && A.State.ui.openModal === 'party') A.State.openModal('party', A.State.ui.modalPayload || {});
  }

  // ============================================================
  // v3.2: compañeros en la barra lateral (una fila finita por cada uno)
  // ============================================================

  /** ¿Va con vos ahora? (si sos invitado y te separaste, nadie va con vos) */
  function withMe(m) { return A.Party.withMe ? A.Party.withMe(m) : !!(m && m.together); }
  /** Los datos al día: si su héroe está acá (van juntos), de ahí; si no, la ficha que mandó. */
  function liveOf(m) {
    const h = A.State.party && A.State.party.heroes ? A.State.party.heroes[m.hid] : null;
    if (!h) return m;
    return Object.assign({}, m, {
      name: h.name, level: h.level, raceId: h.raceId,
      hp: h.hp, maxHp: h.maxHp, mana: h.mana, maxMana: h.maxMana, hasMagic: !!h.hasMagic,
      weapon: h.equipment ? h.equipment.weapon : m.weapon,
      look: h.look ? { frame: h.look.frame || null, title: h.look.title || null } : m.look, // v3.21.8: el marco al día
      pet: h.pet ? { name: h.pet.name, species: h.pet.species, health: h.pet.health, maxHealth: h.pet.maxHealth, level: h.pet.level || 1 } : null,
    });
  }
  function hasMates() {
    return !!(A.Party && A.Party.role && A.Party.status === 'connected' && (A.Party.allies ? A.Party.allies().length : A.Party.ally()));
  }
  // v3.22.3: cada compañero en una tarjetita oscura, como la cabecera de tu personaje:
  // medallón con nivel, nombre, raza y dónde está, su mascota, y vida/maná con números
  function mateRow(m0) {
    const m = liveOf(m0);
    const near = withMe(m0);
    const down = (m.hp || 0) <= 0;
    const pet = m.pet;
    const petDown = pet && pet.health <= 0;
    const spot = placeOf(m0, near);
    const where = spot.long;
    const hpP = pct(m.hp, m.maxHp);
    const race = A.Data && A.Data.getById ? A.Data.getById('races', m.raceId) : null;
    const type = (race && race.combatType) || 'hybrid';
    const vital = (cls, ic, cur, max, label) => `
          <span class="mt2-vital ${cls}" title="${esc(`${label} ${cur}/${max}`)}">
            <span class="mt2-ic">${icon(ic, 11)}</span>
            <span class="mt2-track"><span style="width:${pct(cur, max)}%"></span></span>
            <span class="mt2-num num">${cur}<i>/${max}</i></span>
          </span>`;
    return `
      <button class="mt2 mt2-${type} ${near ? 'is-near' : 'is-apart'} ${down ? 'is-down' : ''} ${hpP < 30 && !down ? 'is-low' : ''}" data-action="party" title="${esc(`${m.name}, nivel ${m.level || 1}. Vida ${m.hp}/${m.maxHp}${m.hasMagic ? `, maná ${m.mana}/${m.maxMana}` : ''}${pet ? `. ${pet.name}: ${pet.health}/${pet.maxHealth}` : ''}. ${where}.`)}">
        <span class="mt2-face ${lk(m)}">${heroSprite(m, 34)}<i class="mt2-lvl"><small>Nv</small>${m.level || 1}</i></span>
        <span class="mt2-id">
          <b class="mt2-name">${esc(m.name)}</b>
          <span class="mt2-sub">${esc(race ? race.name : '')}</span>
        </span>
        <span class="mt2-place is-${spot.cls}">${icon(spot.icon, 12)}<span>${esc(spot.short)}</span></span>
        ${pet ? `<span class="mt2-pet ${petDown ? 'is-down' : ''}" title="${esc(`${pet.name}: ${pet.health}/${pet.maxHealth}`)}">${A.Sprites && A.Sprites.petHtml ? A.Sprites.petHtml(pet, { size: 24 }) : icon('paw', 14)}<i><span style="width:${pct(pet.health, pet.maxHealth)}%"></span></i></span>` : ''}
        <span class="mt2-vitals">
          ${down ? '<span class="mt2-down">Caído</span>' : vital('is-hp', 'heart', m.hp, m.maxHp, 'Vida')}
          ${m.hasMagic && !down ? vital('is-mana', 'spell', m.mana, m.maxMana, 'Maná') : ''}
        </span>
      </button>`;
  }
  /**
   * v3.35: dónde está un compañero, dicho claro: { cls, icon, short, long }.
   *   near: va con vos · here: en tu mismo lugar pero por su cuenta ·
   *   road: viajando · far: en otro lugar.
   */
  function placeOf(m, near) {
    const here = A.State.world ? A.State.world.regionId : null;
    const t = m.traveling;
    if (near) {
      const n = regionName(t ? t.toId : (here || m.regionId));
      return { cls: 'near', icon: 'party', short: n ? `Con vos en ${n}` : 'Con vos', long: n ? `Va con vos (${t ? `camino a ${n}` : n})` : 'Va con vos' };
    }
    if (m.online === false) return { cls: 'far', icon: 'warning', short: 'Sin conexión', long: 'Se cortó la conexión' };
    if (m.host && m.busy && !t && (!m.regionId || m.regionId === here)) return { cls: 'here', icon: 'swords', short: 'Peleando, ya viene', long: 'Está en medio de algo. Se juntan solos apenas termine' };
    if (t) { const n = regionName(t.toId); return { cls: 'road', icon: 'map', short: n ? `Yendo a ${n}` : 'De viaje', long: `Por su cuenta, viajando${n ? ` a ${n}` : ''}` }; }
    if (m.regionId && m.regionId === here) return { cls: 'here', icon: 'map', short: 'Acá, por su cuenta', long: 'Está en tu mismo lugar, pero por su cuenta' };
    const n = regionName(m.regionId);
    return { cls: 'far', icon: 'map', short: n ? `En ${n}` : 'Lejos', long: `Por su cuenta${n ? ` en ${n}` : ''}` };
  }

  /**
   * v3.35: los botones rápidos del grupo (juntarse / separarse) sin abrir el panel.
   * Devuelve { html, hint } o null si no hay nada para hacer.
   */
  function quickActions() {
    const P = A.Party;
    if (!P || P.status !== 'connected') return null;
    const btn = (what, ic, label, cls, extra) => `<button type="button" class="pt-quick ${cls || ''}" data-party-quick="${what}" ${extra || ''}>${icon(ic, 16)}<span>${esc(label)}</span></button>`;
    const busyNow = !!(A.State.combat || (A.State.traveling && !A.State.traveling.completed));
    if (P.isGuest()) {
      const host = P.hostName();
      if (P.guestTogether()) {
        const owned = P.guestOwned() || busyNow;
        return { html: btn('separate', 'map', 'Separarme', 'is-ghost', owned ? 'disabled title="Esperá a que termine la pelea, el viaje o la escena"' : ''), hint: `Vas con ${host}.` };
      }
      const hm = P.member(P.hostHid);
      const here = A.State.world ? A.State.world.regionId : null;
      if (hm && hm.traveling) return { html: btn('map', 'map', 'Ver en el mapa', 'is-ghost', `data-region="${esc(hm.traveling.toId)}"`), hint: `${host} va camino a ${regionName(hm.traveling.toId) || 'otro lugar'}.` };
      if (hm && hm.busy && (!hm.regionId || hm.regionId === here)) {
        const waiting = hm.hid && P.member(P.localHid) && P.member(P.localHid).joinAfter;
        return { html: btn('regroup', 'party', waiting ? 'Esperando…' : `Juntarme con ${host}`, 'is-go', waiting || busyNow ? 'disabled' : ''), hint: `${host} está peleando. ${waiting ? 'Se juntan' : 'Tocá y se juntan'} solos apenas termine.` };
      }
      if (!hm || !hm.regionId || hm.regionId === here) return { html: btn('regroup', 'party', `Juntarme con ${host}`, 'is-go', busyNow ? 'disabled' : ''), hint: `${host} está acá.` };
      // v3.82: otro compañero está acá, por su cuenta: se pueden juntar (el que toca guía el grupo)
      const mates = P.matesHere ? P.matesHere() : [];
      if (mates.length) {
        const names = mates.map((h) => (P.member(h) || {}).name).filter(Boolean).join(' y ');
        return {
          html: btn('lead', 'party', `Juntarme con ${names}`, 'is-go', busyNow ? 'disabled' : ''),
          hint: `${names} ${mates.length > 1 ? 'están' : 'está'} acá. Si se juntan, vos guiás el grupo (${host} sigue en el grupo, por su cuenta).`,
        };
      }
      return { html: btn('map', 'map', `Ir a ${regionName(hm.regionId) || 'donde está'}`, 'is-ghost', `data-region="${esc(hm.regionId)}"`), hint: `Para juntarte, viajá hasta donde está ${host}.` };
    }
    // anfitrión
    const allies = P.allies();
    const together = allies.filter((m) => m.together);
    const near = P.hereApart ? P.hereApart() : [];
    const out = [];
    let hint = '';
    if (near.length) {
      const names = near.map((h) => (P.member(h) || {}).name).filter(Boolean).join(' y ');
      out.push(btn('invite', 'party', near.length > 1 ? 'Juntarnos' : `Juntarme con ${names}`, 'is-go', busyNow ? 'disabled' : ''));
      hint = `${names} ${near.length > 1 ? 'están' : 'está'} acá.`;
    }
    if (together.length) {
      out.push(btn('split', 'map', 'Separarnos', 'is-ghost', busyNow ? 'disabled title="Esperá a que termine la pelea o el viaje"' : ''));
      if (!hint) hint = together.length === allies.length ? 'Van todos juntos.' : '';
    }
    if (!out.length) hint = 'Andan por su cuenta en otro lugar.';
    return { html: out.join(''), hint };
  }

  /** La sección del grupo arriba de todo en la barra lateral. */
  function sidebar() {
    if (!A.Party || !A.Party.role) return '';
    const P = A.Party;
    if (P.status === 'waiting' && P.isHost()) {
      return `<button class="sb-party-wait" data-action="party">${icon('party', 20)}<span><b>Grupo abierto</b><small>Código ${esc(A.Link.prettyCode(P.code))}: pasáselo a tus compañeros</small></span></button>`;
    }
    const mates = P.allies ? P.allies() : [P.ally()].filter(Boolean);
    if (!mates.length) {
      if (['connecting', 'joining', 'busy', 'opening'].includes(P.status)) return `<button class="sb-party-wait" data-action="party"><span class="pt-spinner is-tiny"></span><span><b>Conectando…</b></span></button>`;
      return '';
    }
    const total = mates.length + 1;
    return `
      <section class="sb-party ${mates.length > 3 ? 'is-many' : ''}">
        <h3 class="sb-title"><span>Tu grupo</span><button class="sb-title-link mt2-count" data-action="party" title="Ver el grupo">${icon('party', 12)}<span>${total} de ${P.MAX_MEMBERS || 4}</span></button></h3>
        <div class="sb-mates">${mates.map(mateRow).join('')}</div>
        ${quickHtml()}
      </section>`;
  }

  function quickHtml() {
    const q = quickActions();
    if (!q || (!q.html && !q.hint)) return '';
    // v3.51: un atajo para armar un duelo (abre el panel del grupo)
    const duel = A.Party.duelPeople && A.Party.duelPeople().length >= 2 && !A.State.combat
      ? `<button type="button" class="pt-quick is-ghost" data-action="party" title="Pelear entre ustedes (1 contra 1, 2 contra 2...)">${icon('swords', 16)}<span>Duelo</span></button>` : '';
    return `<div class="pt-quickbar">${q.hint ? `<span class="pt-quick-hint">${esc(q.hint)}</span>` : ''}${q.html || duel ? `<span class="pt-quick-btns">${q.html || ''}${duel}</span>` : ''}</div>`;
  }

  /** v3.35: un toque en los botones rápidos (están en la barra del costado, se redibuja seguido). */
  function onQuick(b) {
    const P = A.Party;
    const what = b.dataset.partyQuick;
    let r = null;
    if (what === 'separate') r = P.separate();
    else if (what === 'regroup') r = P.regroup();
    else if (what === 'lead') { r = P.lead(); if (r && r.ok) toast('Listo: armando el grupo con vos al frente…', 'good', 'party'); }
    else if (what === 'split') r = P.split();
    else if (what === 'invite') { r = P.invite(); if (r && r.ok) toast('Listo: les avisé para que se junten con vos.', 'good', 'party'); }
    else if (what === 'map') {
      if (A.State.combat || A.State.traveling) return;
      if (A.State.ui.openModal && A.State.closeModal) A.State.closeModal();
      A.State.ui.mapFocus = b.dataset.region || null;
      A.State.ui.showMap = true;
      A.Bus.emit('view:changed');
      return;
    }
    if (r && r.error) toast(r.error, 'bad');
    else if (r && r.ok) { b.disabled = true; b.classList.add('is-sent'); }
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('click', (e) => {
      const b = e.target && e.target.closest ? e.target.closest('[data-party-quick]') : null;
      if (!b || b.disabled) return;
      e.preventDefault();
      e.stopPropagation();
      onQuick(b);
    });
  }

  // ============================================================
  // Ficha del compañero en la barra lateral (v3.0, se deja por compatibilidad)
  // ============================================================

  function allyCard() {
    if (!A.Party || !A.Party.role) return '';
    const P = A.Party;
    if (P.status === 'waiting' && P.isHost()) {
      return `<button class="ally-card is-waiting" data-action="party">${icon('party', 28)}<span class="ally-main"><span class="ally-name">Grupo abierto</span><span class="ally-where">Código ${esc(A.Link.prettyCode(P.code))}: pasáselo a tu compañero</span></span></button>`;
    }
    const m = P.ally();
    if (!m) {
      if (['connecting', 'joining', 'busy', 'opening'].includes(P.status)) return `<button class="ally-card is-waiting" data-action="party"><span class="pt-spinner is-tiny"></span><span class="ally-main"><span class="ally-name">Conectando…</span></span></button>`;
      return '';
    }
    const together = P.isGuest() ? P.guestTogether() : m.together;
    return `
      <button class="ally-card ${together ? 'is-together' : 'is-apart'}" data-action="party" title="Tu grupo: tocá para ver más">
        <span class="ally-hero ${lk(liveOf(m))}">${heroSprite(m, 40)}<span class="ally-lvl">${m.level || 1}</span></span>
        <span class="ally-main">
          <span class="ally-name">${esc(m.name)}${m.pet ? ` <span class="ally-pet">y ${esc(m.pet.name)}</span>` : ''}</span>
          <span class="ally-bars">
            <span class="pt-bar is-hp" title="Vida ${m.hp}/${m.maxHp}"><span style="width:${pct(m.hp, m.maxHp)}%"></span></span>
            ${m.hasMagic ? `<span class="pt-bar is-mana" title="Maná ${m.mana}/${m.maxMana}"><span style="width:${pct(m.mana, m.maxMana)}%"></span></span>` : ''}
          </span>
          <span class="ally-where">${icon(together ? 'party' : 'map', 12)}<span>${esc(together ? 'Juntos' : whereLine(m))}</span></span>
        </span>
      </button>`;
  }

  /** Botón del encabezado (con un puntito de estado). */
  function headerButton() {
    const P = A.Party;
    const st = P && P.role ? (P.status === 'connected' ? 'is-on' : 'is-wait') : '';
    return `<button class="btn-ghost head-btn pt-head-btn ${st}" data-action="party" title="Jugar en grupo">${icon('party', 18)}<span>Grupo</span>${st ? '<i class="pt-dot"></i>' : ''}${A.Views.Plaza && A.Views.Plaza.count() ? `<b class="pz-head-n">${A.Views.Plaza.count()}</b>` : ''}</button>${A.Views.Trade ? A.Views.Trade.headerButton() : ''}`;
  }

  // ============================================================
  // v3.45: "¿Están listos?" (cualquiera propone viajar; se va cuando todos dicen listo)
  // ============================================================

  let readySig = '';
  function readyCard() {
    if (typeof document === 'undefined') return;
    const prop = A.Party && A.Party.proposal ? A.Party.proposal() : null;
    let el = document.querySelector('.pt-ready');
    if (!prop) {
      readySig = '';
      if (el) el.remove();
      return;
    }
    const sig = JSON.stringify(prop);
    if (el && sig === readySig) return;
    readySig = sig;
    if (!el) {
      el = document.createElement('div');
      el.className = 'pt-ready';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
      el.addEventListener('click', (e) => {
        const b = e.target.closest('[data-ready]');
        if (!b || b.disabled) return;
        A.Party.answer(b.dataset.ready);
      });
    }
    const who = prop.mine ? 'Vos' : esc(prop.byName);
    const what = prop.kind === 'duel' ? `un duelo: <b>${esc(prop.sides)}</b>` : prop.kind === 'explore' ? 'explorar' : `ir a <b>${esc(prop.toName || 'otro lugar')}</b>`;
    const title = prop.mine ? `Propusiste ${what}` : `${who} quiere ${what}`;
    const waiting = prop.people.filter((x) => !x.ready);
    const sub = waiting.length
      ? `${prop.kind === 'duel' ? 'Empieza' : 'Salen'} cuando estén todos listos. Faltan: ${waiting.map((x) => esc(x.me ? 'vos' : x.name)).join(', ')}.`
      : (prop.kind === 'duel' ? 'Están todos listos. ¡A pelear!' : 'Están todos listos. ¡Allá van!');
    const row = (x) => {
      const st = x.ready ? 'is-ready' : x.wait ? 'is-wait' : 'is-pending';
      const txt = x.ready ? 'Listo' : x.wait ? 'Esperá' : (x.act ? esc(x.act) : 'Pensando...');
      const ic = x.ready ? 'check' : x.wait ? 'hourglass' : (x.act ? 'shop' : 'hourglass');
      return `<li class="pr-who ${st}">${icon(ic, 16)}<span class="pr-name">${esc(x.me ? 'Vos' : x.name)}</span><span class="pr-st">${txt}${x.act && (x.ready || x.wait) ? ` <i>(${esc(x.act)})</i>` : ''}</span></li>`;
    };
    const myBtns = prop.imReady
      ? `<button type="button" class="btn-ghost btn-sm" data-ready="wait">${icon('hourglass', 16)}<span>Esperá, no estoy listo</span></button>`
      : `<button type="button" class="btn-primary btn-sm" data-ready="ready">${icon('check', 16)}<span>¡Listo!</span></button>
         <button type="button" class="btn-ghost btn-sm" data-ready="wait">${icon('hourglass', 16)}<span>Esperá un momento</span></button>`;
    el.innerHTML = `
      <div class="pr-head">${icon(prop.kind === 'duel' ? 'swords' : prop.kind === 'explore' ? 'search' : 'map', 30)}<div><p class="pr-title">${title}</p><p class="pr-sub">¿Están listos? ${sub}</p></div></div>
      <ul class="pr-list">${prop.people.map(row).join('')}</ul>
      <div class="pr-btns">${myBtns}<button type="button" class="btn-ghost btn-sm pr-no" data-ready="cancel">${icon('close', 14)}<span>${prop.mine ? 'Cancelar' : 'Mejor no'}</span></button></div>`;
  }

  A.ModalViews = A.ModalViews || {};
  A.ModalViews.party = { render: () => render(), bind };

  A.Views = A.Views || {};
  A.Views.Party = { toast, allyCard, sidebar, hasMates, headerButton, rerender };

  if (A.Bus) {
    A.Bus.on('party:changed', rerender);
    A.Bus.on('party:changed', readyCard);                       // v3.45
    A.Bus.on('modal:open', () => setTimeout(readyCard, 0));    // v3.45: lo que estás haciendo vos
    A.Bus.on('modal:close', () => setTimeout(readyCard, 0));
    A.Bus.on('party:status', (e) => { if (e && e.text) toast(e.text); });
  }
  // v3.13: lo que no entra por el tope se vende solo: un aviso
  if (A.Bus) A.Bus.on('inventory:capped', (ev) => { if (ev && typeof toast === 'function') toast(`Llevás el máximo de ${ev.name} (${ev.cap}): lo que sobraba se vendió.`, 'good', 'coins'); });
})(window.Aventurs);
