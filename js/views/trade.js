/* ============================================================
   Aventurs — Pantalla de intercambio (v3.48)

   - A.ModalViews.trade: la mesa. Arriba lo que das y lo que te dan
     (con el "Acepto" de cada uno); abajo tu mochila para poner cosas.
     Sin intercambio abierto: elegís con quién.
   - Cartel flotante cuando alguien te propone intercambiar (.tr-ask).
   - Botón "Intercambiar" en la barra de arriba (al lado de Grupo).
   ============================================================ */

(function (A) {
  'use strict';

  let coinDraft = '';

  function esc(s) { return A.Utils.escapeHtml(String(s == null ? '' : s)); }
  function icon(name, size) { return A.UI ? A.UI.icon(name, size) : ''; }
  function toast(t, k) { if (A.Views.Party) A.Views.Party.toast(t, k); }
  function price(c) { return A.Currency.formatPrice(c); }

  function tile(itemId, qty, attrs, extra) {
    const d = A.Trade.look(itemId);
    if (!d) return '';
    const rar = esc(d.rarity || 'common');
    return `
      <button type="button" class="tr-item rar-${rar}" ${attrs} title="${esc(d.name)}${qty > 1 ? ` ×${qty}` : ''}">
        <span class="tr-item-pic rarity-frame rarity-${rar}">${A.ItemSprites ? A.ItemSprites.html(d, { size: 40 }) : ''}</span>
        ${qty > 1 ? `<b class="tr-item-n num">${qty}</b>` : ''}
        <span class="tr-item-name">${esc(d.name)}</span>
        ${extra || ''}
      </button>`;
  }

  function side(title, offer, ok, editable, who) {
    const items = offer.items.map(([id, n]) => tile(id, n, editable ? `data-tr-take="${esc(id)}"` : 'disabled', editable ? '<i class="tr-item-x" aria-hidden="true">−</i>' : '')).join('');
    const coins = offer.coins ? `<div class="tr-coins">${icon('coins', 18)}<span>${esc(price(offer.coins))}</span></div>` : '';
    const nothing = !offer.items.length && !offer.coins
      ? `<p class="tr-empty dim">${editable ? 'Tocá cosas de tu mochila para ponerlas acá.' : `${esc(who)} todavía no puso nada.`}</p>` : '';
    return `
      <section class="tr-side ${ok ? 'is-ok' : ''} ${editable ? 'is-mine' : 'is-theirs'}">
        <header class="tr-side-head">
          <h3>${esc(title)}</h3>
          <span class="tr-st">${ok ? `${icon('check', 16)}<span>Acepta</span>` : `${icon('hourglass', 16)}<span>Pensando</span>`}</span>
        </header>
        <div class="tr-total">${offer.items.reduce((total,row)=>total+Number(row[1]),0)} unidades · ${offer.coins?esc(price(offer.coins)):'Sin monedas'}</div>
        <div class="tr-table">${items}${coins}${nothing}</div>
      </section>`;
  }

  function pickPartner() {
    const can = A.Trade.canTrade();
    const mates = A.Party && A.Party.role && A.Party.status === 'connected' ? A.Party.allies() : [];
    const inc = A.Trade.incoming;
    const T = A.Trade.state;
    if (!A.Party || !A.Party.role) {
      return `<p class="tr-lead">Para intercambiar con alguien, primero armen un grupo.</p>
        <div class="tr-actions"><button class="btn-primary" data-tr="party">${icon('party', 18)}<span>Jugar en grupo</span></button></div>`;
    }
    let html = '';
    if (inc) {
      html += `<div class="tr-incoming">${icon('trade', 28)}<div><b>${esc(inc.fromName)}</b> te propone intercambiar.</div>
        <button class="btn-primary btn-sm" data-tr="yes">${icon('check', 16)}<span>Dale</span></button>
        <button class="btn-ghost btn-sm" data-tr="no">${icon('close', 14)}<span>Ahora no</span></button></div>`;
    }
    if (T && T.phase === 'asking') {
      html += `<div class="tr-waiting">${icon('hourglass', 24)}<span>Esperando que <b>${esc(T.withName)}</b> acepte...</span>
        <button class="btn-ghost btn-sm" data-tr="close">${icon('close', 14)}<span>Cancelar</span></button></div>`;
    }
    html += `<p class="tr-lead">Elegí con quién. Cada uno pone lo que quiere dar y, cuando los dos aceptan, se cambia todo junto. Si el otro no pone nada, es un regalo.</p>`;
    if (!can.ok) html += `<div class="tr-why">${icon('warning', 18)}<span>${esc(can.why)}</span></div>`;
    html += `<div class="tr-mates">${mates.map((m) => {
      const hero = A.Sprites ? A.Sprites.heroHtml(m.raceId, { size: 48 }) : '';
      const asking = T && T.with === m.hid;
      return `<button class="tr-mate" data-tr-ask="${esc(m.hid)}" ${can.ok && !asking ? '' : 'disabled'}>
          <span class="tr-mate-hero">${hero}</span>
          <span class="tr-mate-main"><b>${esc(m.name)}</b><span class="dim">Nivel ${m.level || 1}</span></span>
          <span class="tr-mate-go">${icon('trade', 20)}<span>${asking ? 'Esperando' : 'Intercambiar'}</span></span>
        </button>`;
    }).join('') || '<p class="dim">No hay nadie más en el grupo.</p>'}</div>`;
    return html;
  }

  function table(T) {
    const busy = T.phase === 'commit';
    const r = A.Trade.readyCheck();
    const bag = A.Trade.bag();
    const onTable = (id) => { const row = T.mine.items.find((x) => x[0] === id); return row ? row[1] : 0; };
    const coins = A.Trade.myCoins();
    const gift = !T.theirs.items.length && !T.theirs.coins && (T.mine.items.length || T.mine.coins);
    return `
      ${gift?`<p class="tr-gift" role="status">${icon('warning',18)} Vas a entregar una oferta sin recibir nada a cambio.</p>`:''}
      <div class="tr-sides">
        ${side('Lo que das', T.mine, T.myOk, !busy, 'Vos')}
        <div class="tr-swap" aria-hidden="true">${icon('trade', 34)}</div>
        ${side(`Lo que te da ${T.withName}`, T.theirs, T.theirOk, false, T.withName)}
      </div>
      <div class="tr-bar">
        ${busy ? `<span class="tr-note">${icon('hourglass', 18)}<span>Cambiando...</span></span>`
          : T.myOk ? `<button class="btn-ghost" data-tr="unok">${icon('close', 14)}<span>Esperá, quiero cambiar algo</span></button>`
            : `<button class="btn-primary" data-tr="ok" ${r.ok ? '' : 'disabled'}>${icon('check', 18)}<span>${gift ? 'Acepto regalarlo' : 'Acepto el cambio'}</span></button>`}
        <button class="btn-ghost" data-tr="close" ${busy ? 'disabled' : ''}>${icon('close', 14)}<span>Cerrar</span></button>
        <span class="tr-note dim">${!busy && !r.ok && r.why ? esc(r.why) : T.myOk && !T.theirOk ? `Esperando a ${esc(T.withName)}...` : 'Si alguno cambia algo, los dos vuelven a aceptar.'}</span>
      </div>
      <section class="tr-bag ${busy ? 'is-off' : ''}">
        <header class="tr-bag-head">
          <h3>${icon('bag', 18)}<span>Tu mochila</span></h3>
          <div class="tr-coin-put">
            ${icon('coins', 16)}
            <input type="number" min="0" max="${coins}" step="1" inputmode="numeric" placeholder="cobre" value="${esc(coinDraft || (T.mine.coins || ''))}" data-tr-coins aria-label="Cuánto cobre ponés" ${busy ? 'disabled' : ''}>
            <button class="btn-ghost btn-sm" data-tr="coins" ${busy ? 'disabled' : ''}>Poner</button>
            <span class="dim">Tenés ${esc(price(coins))}</span>
          </div>
        </header>
        <div class="tr-grid">
          ${bag.map((s) => {
            const used = onTable(s.itemId);
            const left = s.qty - used;
            return tile(s.itemId, left, left > 0 && !busy ? `data-tr-put="${esc(s.itemId)}"` : 'disabled', used ? `<i class="tr-item-used">${used} en la mesa</i>` : '');
          }).join('') || '<p class="dim">No tenés nada para cambiar.</p>'}
        </div>
        <p class="tr-tip dim">Tocá para poner uno; tocá en la mesa para sacarlo. Lo de misión no se cambia.</p>
      </section>`;
  }

  function render() {
    const T = A.Trade.state;
    const open = T && (T.phase === 'open' || T.phase === 'commit');
    return `
      <div class="modal tr-modal" role="dialog" aria-modal="true" aria-label="Intercambiar">
        <header class="modal-header">
          <h2 class="modal-title">${icon('trade', 26)}<span>${open ? `Intercambio con ${esc(T.withName)}` : 'Intercambiar'}</span></h2>
          <button class="modal-close x-close" data-modal-close aria-label="Cerrar" title="Cerrar (Esc)">×</button>
        </header>
        <div class="modal-body">${open ? table(T) : pickPartner()}</div>
      </div>`;
  }

  function bind(overlay) {
    const say = (r) => { if (r && r.ok === false && r.why) toast(r.why, 'bad'); };
    overlay.querySelectorAll('[data-tr]').forEach((b) => b.addEventListener('click', () => {
      if (b.disabled) return;
      const w = b.dataset.tr;
      if (w === 'party') { A.State.openModal('party', {}); return; }
      if (w === 'yes') say(A.Trade.answer(true));
      else if (w === 'no') A.Trade.answer(false);
      else if (w === 'close') { A.Trade.close(); coinDraft = ''; }
      else if (w === 'ok') say(A.Trade.accept(true));
      else if (w === 'unok') A.Trade.accept(false);
      else if (w === 'coins') {
        const inp = overlay.querySelector('[data-tr-coins]');
        const n = Math.floor(Number(inp && inp.value) || 0);
        if (n > A.Trade.myCoins()) { toast('No tenés tanto.', 'bad'); return; }
        coinDraft = '';
        say(A.Trade.setCoins(n));
      }
    }));
    overlay.querySelectorAll('[data-tr-ask]').forEach((b) => b.addEventListener('click', () => { if (!b.disabled) say(A.Trade.ask(b.dataset.trAsk)); }));
    overlay.querySelectorAll('[data-tr-put]').forEach((b) => b.addEventListener('click', () => A.Trade.put(b.dataset.trPut, 1)));
    overlay.querySelectorAll('[data-tr-take]').forEach((b) => b.addEventListener('click', () => A.Trade.put(b.dataset.trTake, -1)));
    const inp = overlay.querySelector('[data-tr-coins]');
    if (inp) {
      inp.addEventListener('input', () => { coinDraft = inp.value; });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const n = Math.floor(Number(inp.value) || 0); coinDraft = ''; const r = A.Trade.setCoins(n); if (r && r.ok === false && r.why) toast(r.why, 'bad'); } });
    }
  }

  function rerender() {
    if (!A.State.ui || A.State.ui.openModal !== 'trade') return;
    const focus = document.activeElement && document.activeElement.matches && document.activeElement.matches('[data-tr-coins]');
    A.State.openModal('trade', A.State.ui.modalPayload || {});
    if (focus) { const i = document.querySelector('[data-tr-coins]'); if (i) { i.focus(); const v = i.value; i.value = ''; i.value = v; } }
  }

  // ------------------------------------------------------------
  // Cartel: "X te propone intercambiar"
  // ------------------------------------------------------------

  function askCard() {
    if (typeof document === 'undefined') return;
    const inc = A.Trade && A.Trade.incoming;
    let el = document.querySelector('.tr-ask');
    const showing = A.State.ui && A.State.ui.openModal === 'trade';
    if (!inc || showing) { if (el) el.remove(); return; }
    if (el && el.dataset.id === inc.id) return;
    if (!el) {
      el = document.createElement('div');
      el.className = 'tr-ask';
      el.setAttribute('role', 'dialog');
      document.body.appendChild(el);
      el.addEventListener('click', (e) => {
        const b = e.target.closest('[data-tra]');
        if (!b) return;
        if (b.dataset.tra === 'yes') { const r = A.Trade.answer(true); if (r && r.ok === false && r.why) toast(r.why, 'bad'); } else A.Trade.answer(false);
      });
    }
    el.dataset.id = inc.id;
    el.innerHTML = `
      <div class="tra-head">${icon('trade', 30)}<p><b>${esc(inc.fromName)}</b> te propone intercambiar cosas.</p></div>
      <div class="tra-btns">
        <button type="button" class="btn-primary btn-sm" data-tra="yes">${icon('check', 16)}<span>Ver la mesa</span></button>
        <button type="button" class="btn-ghost btn-sm" data-tra="no">${icon('close', 14)}<span>Ahora no</span></button>
      </div>`;
  }

  /** Botón de la barra de arriba (solo con alguien en el grupo). */
  function headerButton() {
    const P = A.Party;
    if (!P || !P.role || P.status !== 'connected' || !P.allyHids().length) return '';
    const T = A.Trade && A.Trade.state;
    const hot = (A.Trade && A.Trade.incoming) || (T && T.phase !== 'asking');
    return `<button class="btn-ghost head-btn tr-head-btn ${hot ? 'is-hot' : ''}" data-action="trade" title="Intercambiar cosas con tu grupo">${icon('trade', 18)}<span>Intercambiar</span>${hot ? '<i class="pt-dot"></i>' : ''}</button>`;
  }

  A.ModalViews = A.ModalViews || {};
  A.ModalViews.trade = { render: () => render(), bind };
  A.Views = A.Views || {};
  A.Views.Trade = { headerButton, rerender };

  if (A.Bus) {
    A.Bus.on('trade:changed', () => { rerender(); askCard(); A.Bus.emitView('party:changed', {}); });
    A.Bus.on('inventory:changed', () => { if (A.Trade && A.Trade.state) setTimeout(rerender, 0); });
    A.Bus.on('modal:open', () => setTimeout(askCard, 0));
    A.Bus.on('modal:close', () => { coinDraft = ''; setTimeout(askCard, 0); });
  }
})(window.Aventurs);
