/* ============================================================
   Aventurs — La Plaza en pantalla (v3.96.0)

   - A.Views.Plaza.block(): "En el mundo ahora" dentro del panel de
     Grupo: todos los que están jugando, con casillas para elegir a
     algunos, "Invitar a todos" e "Invitar a los elegidos", y "Pedir
     jugar" en cada uno.
   - Carteles flotantes (.pz-asks): "Fulano te invita a su grupo" /
     "Fulano quiere jugar con vos", con Unirme / Ahora no.
   - Numerito en el botón Grupo con cuántos más hay jugando.
   ============================================================ */

(function (A) {
  'use strict';

  const picked = new Set();   // los elegidos (sobrevive a los redibujos)

  function esc(s) { return A.Utils.escapeHtml(String(s == null ? '' : s)); }
  function icon(name, size) { return A.UI ? A.UI.icon(name, size) : ''; }
  function toast(t, k, ic) { if (A.Views.Party) A.Views.Party.toast(t, k, ic); }
  function regionName(id) { const r = id ? A.Data.getById('regions', id) : null; return r ? r.name : ''; }

  function others() {
    const Z = A.Plaza;
    if (!Z) return [];
    const me = Z.myHid();
    return Z.list().filter((m) => m.hid !== me);
  }

  function count() { return A.Plaza && A.Plaza.status === 'on' ? others().length : 0; }

  function heroPic(m) {
    if (!A.Sprites) return '';
    const w = m.weapon && A.Data ? A.Data.getById('weapons', m.weapon) : null;
    return A.Sprites.heroHtml(m.raceId, { size: 52, weapon: A.Sprites.weaponKindOf ? A.Sprites.weaponKindOf(w) : undefined });
  }

  function row(m, myCode) {
    const race = A.Data.getById('races', m.raceId);
    const where = regionName(m.regionId);
    const withMe = myCode && m.group && m.group.code === myCode;
    let state;
    if (withMe) state = `<span class="pz-tag is-mine">${icon('party', 13)}En tu grupo</span>`;
    else if (m.group) state = `<span class="pz-tag">${icon('party', 13)}Grupo de ${esc(m.group.host)} · ${m.group.n}/${m.group.max}</span>`;
    else state = '<span class="pz-tag is-solo">Solo</span>';
    const busy = m.busy ? `<span class="pz-tag is-busy">${esc(m.busy)}</span>` : '';
    const on = picked.has(m.hid);
    return `
      <li class="pz-row ${on ? 'is-picked' : ''} ${withMe ? 'is-with' : ''}">
        <label class="pz-pick" title="Elegir">
          <input type="checkbox" data-pz-pick="${esc(m.hid)}" ${on ? 'checked' : ''} ${withMe ? 'disabled' : ''}>
          <span class="pz-pic">${heroPic(m)}</span>
          <span class="pz-who">
            <b>${esc(m.name)}</b>
            <small>${esc(race ? race.name : '')} · Nv ${m.level}${where ? ` · ${esc(where)}` : ''}</small>
            <span class="pz-tags">${state}${busy}</span>
          </span>
        </label>
        ${withMe ? '' : `<button type="button" class="btn-ghost btn-sm pz-ask-btn" data-pz-ask="${esc(m.hid)}" title="Le aparece un cartel; si dice que sí, entran juntos">${icon('party', 15)}<span>Pedir jugar</span></button>`}
      </li>`;
  }

  /** "En el mundo ahora" (va dentro del panel de Grupo). */
  function block() {
    const Z = A.Plaza;
    if (!Z) return '';
    if (!Z.visible) {
      return `
        <section class="pz-block is-off">
          <h3 class="pz-title">${icon('map', 18)}<span>En el mundo</span></h3>
          <p class="pz-empty">No aparecés en el mundo: nadie te ve ni te puede invitar.</p>
          <div class="pz-btns"><button type="button" class="btn-primary btn-sm" data-pz="show">${icon('signal', 15)}<span>Aparecer en el mundo</span></button></div>
        </section>`;
    }
    const list = others();
    for (const h of [...picked]) if (!list.some((m) => m.hid === h)) picked.delete(h);
    const P = A.Party;
    const myCode = P && P.role && P.code ? P.code : '';
    const canPick = list.filter((m) => !(myCode && m.group && m.group.code === myCode));
    let inner;
    if (Z.status !== 'on') inner = `<p class="pz-empty"><span class="pt-spinner is-tiny" aria-hidden="true"></span>Entrando al mundo…</p>`;
    else if (!list.length) inner = '<p class="pz-empty">Por ahora no hay nadie más jugando. Cuando alguien abra el juego, aparece acá.</p>';
    else inner = `<ul class="pz-list">${list.map((m) => row(m, myCode)).join('')}</ul>`;
    const n = picked.size;
    const btns = Z.status === 'on' && canPick.length ? `
      <div class="pz-btns">
        <button type="button" class="btn-primary btn-sm" data-pz="all">${icon('party', 15)}<span>Invitar a todos</span></button>
        <button type="button" class="btn-ghost btn-sm" data-pz="some" ${n ? '' : 'disabled title="Marcá a quiénes"'}>${icon('check', 15)}<span>Invitar ${n ? `a ${n === 1 ? '1 elegido' : `${n} elegidos`}` : 'a los elegidos'}</span></button>
        <span class="pz-sp"></span>
        <button type="button" class="pz-link" data-pz="hide" title="Nadie te ve ni te puede invitar">No aparecer</button>
      </div>` : `<div class="pz-btns"><span class="pz-sp"></span><button type="button" class="pz-link" data-pz="hide" title="Nadie te ve ni te puede invitar">No aparecer</button></div>`;
    return `
      <section class="pz-block">
        <h3 class="pz-title">${icon('map', 18)}<span>En el mundo ahora</span>${Z.status === 'on' ? `<span class="pz-count-chip">${list.length + 1} jugando</span>` : ''}</h3>
        ${inner}
        ${btns}
      </section>`;
  }

  async function act(what) {
    const Z = A.Plaza;
    if (!Z) return;
    if (what === 'show') { Z.setVisible(true); return; }
    if (what === 'hide') { Z.setVisible(false); toast('Ya no aparecés en el mundo.'); return; }
    const hids = what === 'all' ? others().map((m) => m.hid) : [...picked];
    const r = await Z.invite(hids);
    if (!r || !r.ok) { if (r && r.error) toast(r.error, 'bad'); return; }
    picked.clear();
    toast(r.full
      ? `Listo: les llegó la invitación. Ojo: en el grupo entran ${r.room} más (son ${A.Party.MAX_MEMBERS || 4} como mucho).`
      : `Listo: ${r.sent === 1 ? 'le llegó' : 'les llegó'} la invitación. Cuando ${r.sent === 1 ? 'acepte, entra' : 'acepten, entran'} a tu grupo.`, 'good', 'party');
    if (A.Views.Party) A.Views.Party.rerender();
  }

  function bind(root) {
    root.querySelectorAll('[data-pz]').forEach((b) => b.addEventListener('click', () => { if (!b.disabled) act(b.dataset.pz); }));
    root.querySelectorAll('[data-pz-pick]').forEach((c) => c.addEventListener('change', () => {
      if (c.checked) picked.add(c.dataset.pzPick); else picked.delete(c.dataset.pzPick);
      const li = c.closest('.pz-row');
      if (li) li.classList.toggle('is-picked', c.checked);
      const some = root.querySelector('[data-pz="some"]');
      if (some) {
        const n = picked.size;
        some.disabled = !n;
        some.title = n ? '' : 'Marcá a quiénes';
        const sp = some.querySelector('span');
        if (sp) sp.textContent = `Invitar ${n ? `a ${n === 1 ? '1 elegido' : `${n} elegidos`}` : 'a los elegidos'}`;
      }
    }));
    root.querySelectorAll('[data-pz-ask]').forEach((b) => b.addEventListener('click', () => {
      const m = others().find((x) => x.hid === b.dataset.pzAsk);
      const r = A.Plaza.ask(b.dataset.pzAsk);
      if (r && r.ok) { toast(`Le pediste jugar a ${m ? m.name : 'tu amigo'}. Si dice que sí, entrás solo.`, 'good', 'party'); b.disabled = true; }
      else if (r && r.error) toast(r.error, 'bad');
    }));
  }

  // ============================================================
  // Carteles: invitaciones y pedidos
  // ============================================================

  let asksSig = '';
  function asksCard() {
    if (typeof document === 'undefined' || !A.Plaza) return;
    const list = A.Plaza.asks();
    let el = document.querySelector('.pz-asks');
    const sig = JSON.stringify(list.map((x) => [x.kind, x.from.hid, x.code]));
    if (!list.length) { asksSig = ''; if (el) el.remove(); return; }
    if (el && sig === asksSig) return;
    asksSig = sig;
    if (!el) {
      el = document.createElement('div');
      el.className = 'pz-asks';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
      el.addEventListener('click', (e) => {
        const b = e.target.closest('[data-pz-ans]');
        if (!b || b.disabled) return;
        b.disabled = true;
        A.Plaza.answer(b.dataset.hid, b.dataset.kind, b.dataset.pzAns);
      });
    }
    el.innerHTML = list.map((x) => {
      const title = x.kind === 'inv' ? `<b>${esc(x.from.name)}</b> te invita a su grupo` : `<b>${esc(x.from.name)}</b> quiere jugar con vos`;
      const sub = x.kind === 'inv'
        ? (A.Party && A.Party.role ? 'Si entrás, salís de tu grupo de ahora.' : 'Viajan, exploran y pelean juntos.')
        : 'Si aceptás, entra a tu grupo.';
      const yes = x.kind === 'inv' ? 'Unirme' : 'Aceptar';
      const a = `data-hid="${esc(x.from.hid)}" data-kind="${x.kind}"`;
      return `
        <div class="pz-ask">
          <div class="pz-ask-head">${icon('party', 26)}<div><p class="pz-ask-title">${title}</p><p class="pz-ask-sub">${esc(sub)}</p></div></div>
          <div class="pz-ask-btns">
            <button type="button" class="btn-primary btn-sm" data-pz-ans="yes" ${a}>${icon('check', 15)}<span>${yes}</span></button>
            <button type="button" class="btn-ghost btn-sm" data-pz-ans="no" ${a}>${icon('close', 14)}<span>Ahora no</span></button>
          </div>
        </div>`;
    }).join('');
  }

  /** El numerito del botón Grupo. */
  function headBadge() {
    if (typeof document === 'undefined') return;
    const n = count();
    document.querySelectorAll('.pt-head-btn').forEach((b) => {
      let el = b.querySelector('.pz-head-n');
      if (!n) { if (el) el.remove(); return; }
      if (!el) { el = document.createElement('b'); el.className = 'pz-head-n'; b.appendChild(el); }
      el.textContent = String(n);
      b.title = `Jugar en grupo · ${n === 1 ? 'hay 1 jugador más' : `hay ${n} jugadores más`} en el mundo`;
    });
  }

  let blockSig = '';
  function onChanged() {
    asksCard();
    headBadge();
    // el panel abierto: redibujar solo si cambió lo que se ve
    const open = A.State.ui && A.State.ui.openModal === 'party';
    const sig = open ? block() : '';
    if (open && sig !== blockSig && document.querySelector('.pz-block') && A.Views.Party) A.Views.Party.rerender();
    blockSig = sig;
  }

  A.Views = A.Views || {};
  A.Views.Plaza = { block, bind, count, headBadge, asksCard };

  if (A.Bus) {
    A.Bus.on('plaza:changed', onChanged);
    A.Bus.on('party:changed', () => setTimeout(headBadge, 0));
    A.Bus.on('modal:open', (e) => { if (e && e.id === 'party') blockSig = block(); });
  }
})(window.Aventurs);
