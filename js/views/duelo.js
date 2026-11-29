/* ============================================================
   Aventurs — Duelos: armar los equipos (v3.51)
   Una sección en el panel del grupo: de qué lado va cada uno y "Proponer
   duelo". Empieza cuando todos tocan "¡Listo!" (el cartel de siempre).
   El motor está en js/systems/combat-duelo.js.
   ============================================================ */

(function (A) {
  'use strict';

  function esc(s) { return A.Utils.escapeHtml(String(s == null ? '' : s)); }
  function icon(name, size, cls) { return A.UI ? A.UI.icon(name, size, cls) : ''; }

  let teams = {}; // hid -> 1 | 2 (lo que vas eligiendo)

  function people() { return A.Party && A.Party.duelPeople ? A.Party.duelPeople() : []; }

  /** Los equipos al día con los que están ahora (los nuevos van al equipo de enfrente). */
  function current(list) {
    const out = {};
    for (const x of list) out[x.hid] = teams[x.hid] === 1 || teams[x.hid] === 2 ? teams[x.hid] : (x.me ? 1 : 2);
    teams = out;
    return out;
  }

  function sprite(x) {
    const h = A.State.heroById ? A.State.heroById(x.hid) : null;
    if (h && A.Sprites && A.Sprites.heroFor) return A.Sprites.heroFor(h, { size: 44 });
    return x.raceId && A.Sprites && A.Sprites.heroHtml ? A.Sprites.heroHtml(x.raceId, { size: 44 }) : '';
  }

  function panel() {
    const list = people();
    if (!A.Party || !A.Party.role || A.Party.status !== 'connected') return '';
    const head = `<h3 class="dl-title">${icon('swords', 20)}<span>Duelo entre ustedes</span></h3>`;
    if (list.length < 2) {
      return `<section class="dl-box is-off">${head}<p class="dl-lead">Para pelear entre ustedes tienen que ir juntos. Juntense y acá eligen los equipos: 1 contra 1, 2 contra 2 o disparejo (1 contra 2...).</p></section>`;
    }
    const t = current(list);
    const busy = !!(A.State.combat || (A.State.traveling && !A.State.traveling.completed));
    const n1 = list.filter((x) => t[x.hid] === 1).length;
    const n2 = list.length - n1;
    const ok = n1 > 0 && n2 > 0;
    const row = (x) => {
      const rec = x.duels && (x.duels.won || x.duels.lost) ? `<small class="dl-rec" title="Duelos ganados y perdidos">${icon('trophy', 12)}${x.duels.won} · ${x.duels.lost}</small>` : '';
      const b = (v) => `<button type="button" class="dl-side is-t${v} ${t[x.hid] === v ? 'is-on' : ''}" data-duel-team="${esc(x.hid)}" data-team="${v}" aria-pressed="${t[x.hid] === v}">${v === 1 ? 'Rojos' : 'Azules'}</button>`;
      return `<li class="dl-row is-t${t[x.hid]}">
          <span class="dl-hero">${sprite(x)}</span>
          <span class="dl-name"><b>${esc(x.me ? `${x.name} (vos)` : x.name)}</b><small>Nivel ${x.level}</small>${rec}</span>
          <span class="dl-sides">${b(1)}${b(2)}</span>
        </li>`;
    };
    return `
      <section class="dl-box">
        ${head}
        <p class="dl-lead">Elegí de qué lado va cada uno. Es amistoso: nadie muere y, al terminar, todos vuelven a la vida y el maná que tenían (lo que usen, como pociones, se gasta). Las mascotas miran desde afuera.</p>
        <ul class="dl-list">${list.map(row).join('')}</ul>
        <div class="dl-foot">
          <span class="dl-vs ${ok ? '' : 'is-bad'}">${ok ? `<b class="is-t1">${n1}</b> contra <b class="is-t2">${n2}</b>` : 'Tiene que haber alguien en cada lado'}</span>
          <button type="button" class="btn-primary" data-duel-go ${!ok || busy ? 'disabled' : ''} ${busy ? 'title="Esperá a que termine la pelea o el viaje"' : ''}>${icon('swords', 18)}<span>Proponer duelo</span></button>
        </div>
      </section>`;
  }

  function bind(overlay) {
    overlay.querySelectorAll('[data-duel-team]').forEach((b) => {
      b.addEventListener('click', () => {
        teams[b.dataset.duelTeam] = Number(b.dataset.team);
        if (A.Views.Party && A.Views.Party.rerender) A.Views.Party.rerender();
      });
    });
    const go = overlay.querySelector('[data-duel-go]');
    if (go) {
      go.addEventListener('click', () => {
        if (go.disabled) return;
        const r = A.Party.proposeDuel(current(people()));
        const toast = A.Views.Party && A.Views.Party.toast;
        if (r && r.ok === false) { if (toast) toast(r.error || 'No se pudo armar el duelo.', 'bad'); return; }
        if (toast) toast('Listo: el duelo empieza cuando estén todos listos.', 'good', 'swords');
        if (A.State.closeModal) A.State.closeModal();
      });
    }
  }

  A.Views = A.Views || {};
  A.Views.Duelo = { panel, bind };
})(window.Aventurs);
