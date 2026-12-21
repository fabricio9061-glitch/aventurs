// Aventurs · barra de turnos de la pelea (v3.250.0, pedido de Anibal: "mejora el sistema de turnos").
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

  /** v3.253.0 (pedido de Anibal: "cada ataque debería salir en la ronda"): cuántos ataques hace en su turno.
   *  Las cabezas de la Hidra (y las que se le suman) y las habilidades de varios golpes salen una por una. */
  function hitsOf(c, a) {
    const Sk = A.Skills;
    if (!Sk || a.kind !== 'enemy') return 1;
    const e = (c.enemies || []).find((x) => x.instanceId === a.id);
    if (!e) return 1;
    // v3.263.0: las cabezas primero (antes, si su próximo plan era una habilidad, la barra mostraba una sola)
    const nh = Sk.headsOf ? Sk.headsOf(e) : 0;
    if (nh > 1) return nh;
    const it = e._intent;
    if (it && it.kind === 'skill') {
      const sk = it.act === 'multi' && Sk.get ? Sk.get(it.id) : null;
      return sk && sk.hits > 1 ? sk.hits : 1;
    }
    // v3.254.0: A.Skills.headsOf (Hidra 7, Hidra joven 3); antes, tres_cabezas + _extraHeads
    if (Sk.headsOf) return Math.max(1, Sk.headsOf(e) || 1);
    const heads = Sk.has(e, 'tres_cabezas') && Sk.LIB && Sk.LIB.tres_cabezas;
    return heads ? Math.max(1, (heads.hits || 1) + (e._extraHeads || 0)) : 1;
  }

  /** v3.255.0 (Anibal: "debería ir cambiando acorde a quien le toque atacar"): la pelea se resuelve de golpe y
   *  la crónica se va mostrando de a poco (dados, golpes). Mientras se muestra, la barra sigue a lo que se ve:
   *  la ronda del último "── Turno N ──" mostrado, quién actúa en lo último mostrado y por qué golpe va. */
  const ACTS = { attack: 1, note: 1, spell: 1, skill: 1, heal: 1, summon: 1, breath: 1, technique: 1, tech: 1, flee: 1, item: 1, potion: 1 };
  function keyMatches(c, a, key, h) {
    if (!key) return false;
    if (a.kind === 'enemy') return key === `enemy:${a.id}`;
    if (a.kind === 'ally') return key === `ally:${a.aid}`;
    const own = !c.party || a.hid === h.localHid();
    if (a.kind === 'player') return key === `hero:${a.hid}` || (key === 'player' && own);
    if (a.kind === 'pet') return key === `pet:${a.hid}` || (key === 'pet' && own);
    return false;
  }
  function seen(c, shown, h) {
    if (!shown || !shown.length) return null;
    const log = c.log || [];
    const who = (e) => (e && e.fx && e.fx.actor && ACTS[e.fx.kind] ? c.initiative.findIndex((a) => keyMatches(c, a, e.fx.actor, h)) : -1);
    let round = null;
    for (let i = shown.length - 1; i >= 0; i--) if (shown[i] && shown[i].type === 'turn-header') { round = shown[i].turnNumber; break; }
    // el que está por pegar: el de la próxima acción que todavía no se mostró (su dado está rodando)
    let idx = -1;
    for (let j = shown.length; j < log.length && idx < 0; j++) { if (log[j] && log[j].type === 'turn-header') break; idx = who(log[j]); }
    // si no, el último que se vio actuar en esta ronda
    let hit = 0, left = 0;
    for (let i = shown.length - 1; i >= 0; i--) {
      const e = shown[i];
      if (!e || e.type === 'turn-header') break;
      const w = who(e);
      if (w < 0) continue;
      if (idx < 0) idx = w;
      if (w !== idx) break; // ya es el turno de otro
      if (e.fx.kind === 'attack') hit += 1;
    }
    // los golpes que le faltan en este turno (están en la crónica, todavía sin mostrar)
    if (idx >= 0) for (let j = shown.length; j < log.length; j++) {
      const e = log[j];
      if (!e || e.type === 'turn-header') break;
      const w = who(e);
      if (w < 0) continue;
      if (w !== idx) break;
      if (e.fx.kind === 'attack') left += 1;
    }
    return idx < 0 && round == null ? null : { idx, round, hit, total: hit + left };
  }

  /** Uno por cada ataque: el primero lleva lo de la opción (le toca), los demás van al lado numerados. */
  function items(c, a, idx, h, opts) {
    const n = opts.active && opts.total != null ? Math.max(1, opts.total) : hitsOf(c, a); // lo que de verdad hace en este turno, si ya se sabe
    if (n <= 1) return item(c, a, idx, h, opts);
    let out = '';
    // el que está pegando: los golpes que ya dio se van (el grande es el que pega ahora)
    const from = opts.active && opts.hitNow ? Math.min(n - 1, opts.hitNow) : 0; // hitNow = golpes ya mostrados; el que sigue está tirando el dado
    for (let k = from; k < n; k++) out += item(c, a, idx, h, Object.assign({}, opts, { active: opts.active && k === from, hit: k + 1, hits: n }));
    return out;
  }

  function item(c, a, idx, h, opts) {
    const mine = a.kind === 'player' && (!c.party || a.hid === h.localHid());
    const side = a.kind === 'enemy' ? 'is-enemy' : a.kind === 'player' ? 'is-hero' : 'is-pet';
    const ally = c.party && a.kind !== 'enemy' && a.hid !== h.localHid();
    const it = info(c, a, h);
    const cls = ['tb-it', side, mine ? 'is-mine' : '', ally ? 'is-ally' : '', opts.active ? 'is-active' : '', opts.later ? 'is-later' : ''].filter(Boolean).join(' ');
    const title = `${a.name}${opts.hits ? ` (ataque ${opts.hit} de ${opts.hits})` : ''}${opts.active ? ': le toca' : ''} · ${it.hp}/${it.max} de vida`;
    return `<span class="${cls}" title="${esc(title)}">
      <span class="tb-frame">${face(it.html, 1.35)}</span>
      ${opts.hits ? `<span class="tb-hit">${opts.hit}</span>` : ''}
      ${opts.active ? `<span class="tb-point"></span>` : ''}
    </span>`;
  }

  /** La barra entera (boceto A, elegido por Anibal: enemigos en ficha, los nuestros en círculo). */
  function html(c, frozen, snap, h) {
    if (!c || !c.initiative || !c.initiative.length) return '';
    const v = frozen ? null : seen(c, h.shown, h);
    // empezó la ronda y todavía no se vio a nadie: le toca al primero que sigue vivo
    const first = () => { const i = c.initiative.findIndex((a) => !h.isActorDead(c, a, snap)); return i < 0 ? 0 : i; };
    const cur = frozen ? -1 : (v ? (v.idx >= 0 ? v.idx : first()) : c.currentActorIdx);
    const round = v && v.round != null ? v.round : c.round;
    const alive = (idx) => idx === cur || !h.isActorDead(c, c.initiative[idx], snap);
    const idxs = c.initiative.map((_, i) => i).filter(alive);
    const now = idxs.filter((i) => i >= cur);
    const later = idxs.filter((i) => i < cur);
    let row = now.map((i) => items(c, c.initiative[i], i, h, { active: i === cur, hitNow: i === cur && v ? v.hit : 0, total: i === cur && v ? v.total : null })).join('');
    if (later.length || now.length) {
      row += `<span class="tb-sep" title="Ronda ${round + 1}"><b>${round + 1}</b></span>`;
      row += [...later, ...now].map((i) => items(c, c.initiative[i], i, h, { later: true })).join('');
    }
    return `<div class="turn-bar">
      <span class="tb-round" title="Ronda ${round}"><small>RONDA</small><b>${round}</b></span>
      <div class="tb-row">${row}</div>
    </div>`;
  }

  const TurnBar = { html, face }; // v3.298.0: face también lo usa la barra de Objetos (a quién se lo das)
  A.TurnBar = TurnBar;
})();
