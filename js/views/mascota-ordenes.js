/* ============================================================
   Aventurs — Órdenes a la mascota (v3.257.0, pedido de Anibal)
   La mascota ya no ataca sola ni tiene turno propio: juega justo
   después de su dueño. Cuando termina el héroe aparecen sus botones:
   Atacar, sus habilidades y "Terminar turno" (solo se defiende).
   Las reglas están en js/systems/combat-aliados.js (petCommand).
   ============================================================ */

(function (A) {
  'use strict';

  function esc(s) { return A.Utils.escapeHtml(String(s == null ? '' : s)); }
  function icon(name, size) { return A.ItemSprites && A.ItemSprites.icon ? A.ItemSprites.icon(name, { size }) : ''; }
  function localHid() { const me = A.State.me ? A.State.me() : A.State.player; return A.State.hidOf ? A.State.hidOf(me) : 'me'; }

  /** ¿Le toca a tu mascota (la de este jugador)? */
  function isMine(c) {
    if (!c || !c.initiative || c.result) return false;
    const cur = c.initiative[c.currentActorIdx];
    if (!cur || cur.kind !== 'pet') return false;
    return !c.party || cur.hid === localHid();
  }

  /** La barra de botones de la mascota (va en lugar de la del héroe). */
  function html(c, ready) {
    const info = A.Combat.petOrderInfo ? A.Combat.petOrderInfo() : null;
    if (!info) return '';
    const pet = info.pet;
    const t = info.target;
    const acted = !!c.petActed; // v3.285.0
    const off = !ready || acted;
    let keyN = 0;
    const btn = (order, iconHtml, label, opts = {}) => { keyN += 1; return `
      <button type="button" class="combat-action-btn cb-btn cb-pet-btn ${opts.cls || ''}" data-pet-order="${esc(order)}" data-key="${keyN}" ${opts.disabled ? 'disabled' : ''} title="${esc(opts.title || label)} (tecla ${keyN})">
        <span class="cb-key" aria-hidden="true">${keyN}</span>
        <span class="cb-btn-icon">${iconHtml}</span>
        <span class="cb-btn-text">
          <span class="combat-action-label">${esc(label)}</span>
          <span class="cb-btn-hint">${opts.hint || '&nbsp;'}</span>
        </span>
      </button>`; };

    let hit = null;
    if (t && A.Combat.petStats && A.Combat.enemyStats && A.Balance.hitChance) {
      hit = A.Balance.hitChance(A.Combat.petStats(pet).attack, A.Combat.enemyStats(t).defense);
    }
    const buttons = [];
    buttons.push(btn('attack', icon('paw', 32), 'Atacar', {
      cls: 'is-primary', disabled: off || !t,
      title: t ? `${pet.name} ataca a ${t.displayName}${info.hungry ? ' (con hambre pega la mitad)' : ''}` : 'No hay a quién atacar',
      hint: hit != null ? `Acierto ${Math.round(hit * 100)}%` : `Daño ${esc(pet.damage || '')}`,
    }));
    for (const o of info.orders) {
      buttons.push(btn(o.id, icon(o.icon || 'paw', 32), o.name, {
        cls: o.ready ? 'is-power' : '', disabled: off || !o.ready,
        title: o.text ? `${o.name}: ${o.text}` : o.name,
        hint: o.ready ? (o.cd ? `Recarga: ${o.cd} turnos` : 'Lista') : esc(o.why),
      }));
    }
    // v3.285.0: después de actuar espera el botón Terminar turno (ya no se defiende)
    const end = acted ? `
      <button type="button" class="cb-pet-end" data-pet-order="defend" ${!ready ? 'disabled' : ''} title="Termina el turno de ${esc(pet.name)}">
        <span class="cb-pet-end-text">Terminar turno</span>
        <span class="cb-pet-end-hint">Ya actuó</span>
      </button>` : `
      <button type="button" class="cb-pet-end" data-pet-order="defend" ${off ? 'disabled' : ''} title="Tu mascota no hace nada más que defenderse: +${info.defend} de defensa hasta su próximo turno">
        <span class="cb-pet-end-text">Terminar turno</span>
        <span class="cb-pet-end-hint">${icon('shield', 16)} Se defiende (+${info.defend} DEF)</span>
      </button>`;
    const line = ready && acted
      ? `<strong>${esc(pet.name)} ya actuó</strong><span class="cb-aim-name">Tocá Terminar turno</span><small>El turno sigue hasta que lo termines vos.</small>`
      : ready
      ? `<strong>Turno de ${esc(pet.name)}</strong><span class="cb-aim-name">Elegí qué hace${t ? ` contra ${esc(t.displayName)}` : ''}</span><small>${info.hungry ? 'Tiene hambre: pega la mitad y no usa sus habilidades. ' : ''}Si terminás el turno sin darle una orden, se defiende.</small>`
      : `Turno de ${esc(pet.name)}…`;
    return `
      <section class="cb-actions cb-pet-orders has-slots ${ready ? 'is-your-turn' : 'is-waiting'}${acted ? ' is-done' : ''}" data-sec="actions">
        <div class="cb-turn-line">${line}</div>
        <div class="combat-action-row cb-action-row">${buttons.join('')}</div>
        ${end}
        ${A.DiceTray && A.DiceTray.slotsHtml ? A.DiceTray.slotsHtml() : ''}
      </section>`;
  }

  let sentFor = null;
  /** Clic en un botón de la mascota. Devuelve true si lo atendió. */
  function onClick(ev, mainEl) {
    const el = ev.target.closest ? ev.target.closest('[data-pet-order]') : null;
    if (!el || !mainEl.contains(el)) return false;
    if (el.disabled) return true;
    const c = A.State.combat;
    if (!isMine(c)) return true;
    const key = `${c.round}:${c.currentActorIdx}:${c.petActed ? 1 : 0}`; // v3.285.0: después de actuar, Terminar turno es otra orden
    if (sentFor === key && c.party) return true; // en grupo: no mandar dos órdenes mientras llega la respuesta
    const order = el.dataset.petOrder;
    const send = () => {
      const now = A.State.combat;
      if (!isMine(now) || `${now.round}:${now.currentActorIdx}:${now.petActed ? 1 : 0}` !== key) return;
      sentFor = key;
      const r = A.Combat.petCommand(order);
      if (r && r.ok === false) { sentFor = null; if (r.error && A.Views && A.Views.Party && A.Views.Party.toast) A.Views.Party.toast(r.error, 'bad'); }
    };
    // v3.282.0: el ataque de la mascota también se tira con la cajita de dados
    const info0 = A.Combat.petOrderInfo ? A.Combat.petOrderInfo() : null;
    const act = info0 && (info0.orders || []).find((o) => o.id === order);
    // v3.284.0: las habilidades que pegan también tiran (d20 para acertar y daño); las de área tiran solo el daño
    // (cada criatura tira su d20 para esquivar). Las que solo hacen efecto (Encantar) las resiste la criatura con su dado.
    const kind = act && act.act;
    const hits = order === 'attack' || ['strike', 'multi', 'bolt', 'breath', 'quake'].includes(kind);
    if (hits && A.DiceTray) {
      const info = info0;
      const pet = info && info.pet;
      const dmg = pet ? ((A.Combat.petStats && A.Combat.petStats(pet).damage) || pet.damage || '') : '';
      A.DiceTray.gate({ key: `pet:${key}:${order}`, who: 'pet', dice: dmg, d20: !['breath', 'quake'].includes(kind) }, send);
      return true;
    }
    // v3.296.0 (Anibal): las demás (Encantar, curas, mejoras) también piden tirar el dado, así todas son dos clicks.
    // Si la criatura tira para resistir, ese es el dado que tirás vos.
    if (act && A.DiceTray) {
      A.DiceTray.gate({ key: `pet:${key}:${order}`, who: 'pet', dice: '', label: act.name, save: kind === 'debuff', noRoll: kind !== 'debuff' }, send);
      return true;
    }
    if (A.DiceTray && A.DiceTray.waiting()) A.DiceTray.close(true);
    send();
    return true;
  }

  A.PetOrdersUI = { isMine, html, onClick };
})(window.Aventurs);
