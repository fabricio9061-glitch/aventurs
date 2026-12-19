// Aventurs · barra de turnos de la pelea (v3.249.0, pedido de Anibal: "mejora el sistema de turnos").
// Arriba de la pelea: la ronda en su chapa y las caritas en el orden en que juegan.
// El que le toca va primero y más grande; después los que faltan en esta ronda, una marca de la
// ronda que viene y los que ya jugaron (vuelven a jugar en la próxima).
// combat.js le pasa sus funciones (isActorDead, heroOf, localHid) para no repetirlas.
(function () {
  const A = window.Aventurs;
  const esc = (s) => (A.Utils && A.Utils.esc ? A.Utils.esc(s) : String(s == null ? '' : s));

  /** La figura en estilo B (si tiene), recortada como en el mapa para llenar la ficha. */
  function figOf(html) {
    const m = /assets\/figuras-b\/([^."?]+)\.png(\?v=[^"'\s)]*)?/.exec(html || '');
    if (!m) return null;
    const crop = (A.FigurasB && A.FigurasB.crop && A.FigurasB.crop[m[1]]) || [6, 6, 180];
    return { url: `assets/figuras-b/${m[1]}.png${m[2] || ''}`, crop };
  }

  /** Carita: imagen recortada con fondo (fondo-size/posición según el recorte de 192 px). */
  function face(html, zoom) {
    const f = figOf(html);
    if (!f) return `<span class="tb-pic is-px">${html || ''}</span>`;
    let [x, y, s] = f.crop;
    // las criaturas entran enteras en el recorte del mapa: acá se acerca a la cabeza y el cuerpo
    if (zoom && !/\/(hero-|look-|npc_)/.test(f.url)) { const s2 = s / zoom; x += (s - s2) / 2; y += (s - s2) * 0.3; s = s2; }
    const k = 100 / s; // en % del cuadro
    const style = `background-image:url('${f.url}');background-size:${(192 * k).toFixed(1)}% ${(192 * k).toFixed(1)}%;background-position:${s === 192 ? 0 : (x / (192 - s) * 100).toFixed(1)}% ${s === 192 ? 0 : (y / (192 - s) * 100).toFixed(1)}%`;
    return `<span class="tb-pic" style="${style}"></span>`;
  }

  /** Lo que hace falta de cada uno: nombre, carita, bando y vida. */
  function info(c, a, h) {
    const S = A.Sprites;
    let hp = 0, max = 1, html = '';
    try {
      if (a.kind === 'enemy') {
        const e = (c.enemies || []).find((x) => x.instanceId === a.id);
        if (e) { hp = e.hp; max = e.maxHp; html = S ? S.html(e, { size: 64 }) : ''; }
      } else if (a.kind === 'ally') {
        const al = (c.allies || []).find((x) => x.aid === a.aid);
        if (al) { hp = al.hp; max = al.maxHp || al.hp; html = S ? S.html(al.species || 'lobo', { size: 64, flip: true }) : ''; }
      } else {
        const hero = c.party && a.hid ? h.heroOf(a.hid) : A.State.player;
        if (hero && a.kind === 'pet' && hero.pet) { hp = hero.pet.health; max = hero.pet.maxHealth || hero.pet.health; html = S ? S.petHtml(hero.pet, { size: 64 }) : ''; }
        else if (hero && a.kind === 'player') { hp = hero.hp; max = hero.maxHp; html = S ? S.heroFor(hero, { size: 64 }) : ''; }
      }
    } catch (e) { /* sin carita */ }
    return { hp: Math.max(0, hp || 0), max: Math.max(1, max || 1), html };
  }

  function item(c, a, idx, h, opts) {
    const mine = a.kind === 'player' && (!c.party || a.hid === h.localHid());
    const side = a.kind === 'enemy' ? 'is-enemy' : a.kind === 'player' ? 'is-hero' : 'is-pet';
    const ally = c.party && a.kind !== 'enemy' && a.hid !== h.localHid();
    const it = info(c, a, h);
    const pct = Math.round(100 * Math.min(1, it.hp / it.max));
    const cls = ['tb-it', side, mine ? 'is-mine' : '', ally ? 'is-ally' : '', opts.active ? 'is-active' : '', opts.next ? 'is-next' : ''].filter(Boolean).join(' ');
    const title = `${a.name}${opts.active ? ': le toca' : ''} · ${it.hp}/${it.max} de vida`;
    return `<span class="${cls}" title="${esc(title)}">
      <span class="tb-frame">${face(it.html, 1.35)}</span>
      <span class="tb-hp"><i style="width:${pct}%"></i></span>
      ${opts.active ? `<span class="tb-name">${esc(a.name)}</span><span class="tb-point"></span>` : ''}
    </span>`;
  }

  /** La barra entera. variant: A, B, C o D (los bocetos; queda la que elija Anibal). */
  function html(c, frozen, snap, h) {
    if (!c || !c.initiative || !c.initiative.length) return '';
    const cur = frozen ? -1 : c.currentActorIdx;
    const alive = (idx) => idx === cur || !h.isActorDead(c, c.initiative[idx], snap);
    const idxs = c.initiative.map((_, i) => i).filter(alive);
    const now = idxs.filter((i) => i >= cur);
    const later = idxs.filter((i) => i < cur);
    const v = TurnBar.variant || 'A';
    let row = '';
    if (v === 'D') {
      // D: el orden fijo de la ronda; los que ya jugaron quedan apagados
      row = idxs.map((i) => (i < cur ? item(c, c.initiative[i], i, h, {}).replace('tb-it', 'tb-it is-done') : item(c, c.initiative[i], i, h, { active: i === cur, next: i === now[1] }))).join('');
    } else {
      row = now.map((i, k) => item(c, c.initiative[i], i, h, { active: i === cur, next: k === 1 })).join('');
      if (later.length || now.length) {
        row += `<span class="tb-sep" title="Ronda ${c.round + 1}"><b>${c.round + 1}</b></span>`;
        row += [...later, ...now].map((i) => item(c, c.initiative[i], i, h, {}).replace('tb-it', 'tb-it is-later')).join('');
      }
    }
    return `<div class="turn-bar tb-${v}">
      <span class="tb-round" title="Ronda ${c.round}"><small>RONDA</small><b>${c.round}</b></span>
      <div class="tb-row">${row}</div>
    </div>`;
  }

  const TurnBar = { html, variant: 'A' };
  A.TurnBar = TurnBar;
})();
