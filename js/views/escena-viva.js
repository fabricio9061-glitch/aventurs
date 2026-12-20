/* ============================================================
   Aventurs — Escena viva (v3.244.0)

   La escena de explorar pasa sobre el fondo de la zona: tu héroe está
   ahí, lo que encontraste también, el dado rueda y cae, y lo que ganás
   vuela a la mochila (con sonido). También muestra la expedición
   (js/systems/racha.js) y las pistas de los secretos (secretos.js).
   Lo usa js/views/event.js.
   ============================================================ */

(function (A) {
  'use strict';

  const U = () => A.UI;
  // el mismo dibujo de fondo que usa la pelea para cada bioma (js/views/combat.js)
  const BG_OF = {
    forest: 'bosque', grove: 'bosque', darkwood: 'bosque-oscuro', bloodwood: 'bosque-sangre',
    plains: 'campo', meadow: 'campo', hills: 'campo', village: 'pueblo',
    cave: 'cueva', crypt: 'cripta', lair: 'cueva', graveyard: 'noche', gothic: 'noche',
    swamp: 'pantano', coast: 'costa', pirate: 'costa', sea: 'costa', abyss: 'abismo',
    mountain: 'montana', desert: 'desierto', ruins: 'ruinas', arcane: 'arcano',
    volcano: 'volcan', hell: 'infierno', dream: 'sueno', sky: 'cielo', space: 'espacio',
  };

  function bgUrl(sc, biome) {
    if (!A.ArenaBg) return '';
    const kind = BG_OF[biome];
    return (kind && A.ArenaBg.url(kind, sc.regionId)) || A.ArenaBg.url(biome, sc.regionId) || '';
  }

  function me() { return (A.State.me && A.State.me()) || A.State.player; }

  /** Tu héroe (y los compañeros, más chicos) parados en la escena. */
  function heroesHtml(sc) {
    if (!A.Sprites || !A.Sprites.heroFor) return '';
    const mine = me();
    // en grupo: los que votan la escena (en la compu del invitado groupHeroes() es solo él)
    const all = sc.party && Array.isArray(sc.voters) && A.State.heroById
      ? sc.voters.map((hid) => A.State.heroById(hid)).filter(Boolean)
      : sc.party && A.Explore.groupHeroes ? A.Explore.groupHeroes() : [mine];
    const others = all.filter((h) => h && h !== mine).slice(0, 3);
    return `<span class="ev-heroes">
      ${others.map((h) => `<span class="ev-hero is-ally" title="${U().esc(h.name || '')}">${A.Sprites.heroFor(h, { size: 84 })}</span>`).join('')}
      <span class="ev-hero is-me" title="${U().esc(mine ? mine.name : '')}">${mine ? A.Sprites.heroFor(mine, { size: 128 }) : ''}</span>
    </span>`;
  }

  /** El dado grande sobre la escena (solo en el resultado con tirada). */
  function stageDie(sc) {
    const r = sc.stage === 'result' && sc.result && sc.result.roll;
    if (!r) return '';
    // v3.280.0: el dado 3D, abajo de la escena (rueda y cae en lo que salió)
    if (A.Dado3D) return `<span class="ev-stage-die3d">${A.Dado3D.html(r.d, { size: 104, ok: r.success })}</span>`;
    if (!A.Dado) return '';
    return `<span class="ev-stage-die">${A.Dado.html(r.d, { size: 92, ok: r.success, roll: true })}</span>`;
  }

  // ---------- Expedición ----------
  function money(n) { return A.Currency && A.Currency.formatPrice ? A.Currency.formatPrice(n) : `${n}`; }

  function rachaBar(sc) {
    const r = A.Racha && A.Racha.of(me());
    if (!r || r.regionId !== sc.regionId || r.steps < 2 || sc.secret) return '';
    const v = A.Racha.value(r);
    const d = A.Racha.danger(r);
    const trail = (r.trail || []).slice(-5);
    return `
      <div class="ev-racha">
        <span class="evr-title">${U().icon('compass', 16)}<span>Expedición · <b>paso ${r.steps}</b></span></span>
        <span class="evr-trail">${trail.map((t) => `<span class="evr-step ${t.ok ? 'is-ok' : 'is-fail'}" title="${U().esc(t.t)}">${U().icon(t.ok ? 'check' : 'skull', 11)}</span>`).join('')}<span class="evr-step is-now">?</span></span>
        <span class="evr-loot" title="Lo que te llevás si volvés ahora">${U().icon('bag', 15)}<span>${U().esc(money(v.coins))}${v.xp ? ` · ${v.xp} XP` : ''}</span>${r.steps > 1 ? `<em>×${A.Racha.mult(r).toFixed(1).replace('.', ',')}</em>` : ''}</span>
        <span class="evr-danger" title="Más adentro: más criaturas élite"><span>Peligro</span><i><b style="width:${Math.round(d * 100)}%"></b></i></span>
      </div>`;
  }

  /** Lo nuevo del resultado: pista, secreto encontrado, lo que se guardó en la bolsa. */
  function resultExtras(sc, res) {
    const bits = [];
    if (res.secretFound) {
      bits.push(`<div class="ev-secret is-found">${U().icon('star', 18)}<span><b>¡Secreto encontrado!</b> ${U().esc(res.secretFound.name)} · ${res.secretFound.found} de ${res.secretFound.total} en esta zona.</span></div>`);
    }
    if (res.clue) {
      const c = res.clue;
      bits.push(`<div class="ev-secret is-clue">${U().icon(c.icon || 'eye', 18)}<span><b>Pista ${c.n} de ${c.need}</b> · ${U().esc(c.name)}: ${U().esc(c.text)}${c.n >= c.need ? ' <b>La próxima vez que explores acá, lo encontrás.</b>' : ''}</span></div>`);
    }
    // v3.246.0: si abajo están los botones de la expedición, la bolsa se ve en "Volver con el botín"
    if (res.racha && res.racha.added > 0 && res.racha.step >= 1 && !endButtons(sc, res)) {
      bits.push(`<div class="ev-racha-add">${U().icon('bag', 15)}<span>A la bolsa de la expedición: +${U().esc(money(res.racha.added))}${res.racha.addedXp ? ` y +${res.racha.addedXp} XP` : ''}. Te lo llevás cuando vuelvas.</span></div>`);
    }
    return bits.join('');
  }

  function endButtons(sc, res) {
    if (!A.Racha || !res || res.fight || res.tame || res.again || res.next) return false;
    const r = A.Racha.of(me());
    return !!(r && r.regionId === sc.regionId);
  }

  /** v3.246.0: título arriba de lo que ya te dieron (para que no se mezcle con la bolsa). */
  function chipsLabel(sc, res, chips) {
    return endButtons(sc, res) && chips ? `<div class="ev-got-row"><span class="ev-got">Ya es tuyo</span>${chips}</div>` : chips;
  }

  /** Los botones del final cuando hay expedición: tres iguales, cada uno con lo que hace abajo.
   *  v3.246.0 (Anibal: "hay que optimizar los botones"). */
  function rachaActions(sc, res) {
    if (!endButtons(sc, res)) return '';
    const r = A.Racha.of(me());
    const v = A.Racha.value(r);
    const can = A.Explore.canExplore ? A.Explore.canExplore() : true;
    const nextMult = String(Math.round((1 + A.Racha.STEP_BONUS * r.steps) * 10) / 10).replace('.', ',');
    const add = res.racha && (res.racha.added || res.racha.addedXp)
      ? `<em>+${res.racha.added ? U().esc(money(res.racha.added)) : ''}${res.racha.added && res.racha.addedXp ? ' · ' : ''}${res.racha.addedXp ? `${res.racha.addedXp} XP` : ''} esta vez</em>` : '';
    const loot = v.coins || v.xp
      ? `<span class="ev-btn-xp">${[v.coins ? U().esc(money(v.coins)) : '', v.xp ? `${v.xp} XP` : ''].filter(Boolean).join(' · ')}</span>`
      : 'La bolsa está vacía';
    const btn = (cls, data, icon, title, sub, dis) => `
      <button type="button" class="ev-btn ${cls === 'is-more' ? 'btn-primary' : 'btn-secondary'} ${cls}" ${data} ${dis ? 'disabled' : ''}>
        ${U().icon(icon, 26)}
        <span class="ev-btn-text"><b>${title}</b><small>${sub}</small></span>
      </button>`;
    return `<div class="ev-end">
      ${btn('is-more', 'data-scene-more', 'compass', 'Seguir explorando', can ? `Paso ${r.steps + 1} · la bolsa pasa a ×${nextMult}` : 'Ahora no podés explorar', !can)}
      ${btn('is-cash', 'data-scene-cash', 'bag', 'Volver con el botín', `${loot}${add}`, !(v.coins || v.xp))}
      ${btn('is-stay', 'data-scene-next', 'map', 'Quedarte acá', 'La bolsa se guarda', false)}
    </div>`;
  }

  // ---------- Lo que ganaste vuela a la mochila ----------
  const flown = new Set();
  function fly(overlay, sc) {
    const res = sc && sc.result;
    if (!res || !overlay) return;
    const key = `${sc.regionId}|${sc.title}|${sc.stepNo || 1}|${res.label}|${res.text}`;
    if (flown.has(key)) return;
    flown.add(key);
    if (flown.size > 40) flown.delete(flown.values().next().value);
    const chips = (res.group ? ((res.group.find((g) => g.hid === (A.State.hidOf ? A.State.hidOf(me()) : '')) || {}).chips || []) : res.chips) || [];
    const good = chips.filter((c) => (c.kind === 'coins' && c.value > 0) || c.kind === 'item' || c.kind === 'xp' || c.kind === 'heal');
    const stage = overlay.querySelector('.enc-stage');
    const panel = overlay.querySelector('.scene-modal');
    if (!stage || !panel) return;
    const delay = res.roll ? 900 : 150;
    if (res.mimic && A.Sound && A.Sound.scene) setTimeout(() => A.Sound.scene('mimic'), delay);
    else if (res.roll && A.Sound && A.Sound.scene) setTimeout(() => A.Sound.scene(res.success ? 'ok' : 'fail'), delay);
    if (res.clue && A.Sound && A.Sound.scene) setTimeout(() => A.Sound.scene('clue'), delay + 500);
    good.slice(0, 6).forEach((c, i) => {
      setTimeout(() => {
        if (!stage.isConnected) return;
        const el = document.createElement('span');
        el.className = `ev-fly is-${c.kind}`;
        el.innerHTML = c.kind === 'item' && A.ItemSprites ? A.ItemSprites.html(c.itemId, { size: 40 })
          : U().icon(c.kind === 'coins' ? 'coin' : c.kind === 'xp' ? 'xp' : 'heart', 34);
        const sr = stage.getBoundingClientRect();
        const pr = panel.getBoundingClientRect();
        const zoom = parseFloat(panel.style.zoom || '1') || 1;
        el.style.left = `${(sr.width / zoom) * (0.55 + Math.random() * 0.2)}px`;
        el.style.top = `${(sr.height / zoom) * 0.55}px`;
        el.style.setProperty('--fx', `${(pr.right - sr.left) / zoom - 60}px`);
        el.style.setProperty('--fy', `${(pr.top - sr.top) / zoom + 10}px`);
        stage.appendChild(el);
        if (A.Sound && A.Sound.scene && (c.kind === 'coins' || c.kind === 'item')) A.Sound.scene('coin');
        setTimeout(() => el.remove(), 1300);
      }, delay + 250 + i * 170);
    });
  }

  // ---------- Secretos en la zona ----------
  function secretsHtml(region) {
    if (!A.Secretos || !region || region.type !== 'combat') return '';
    const s = A.Secretos.summary(region);
    if (!s.total) return '';
    return `
      <div class="zone-secrets" title="Explorando encontrás pistas. Con 3 pistas, aparece el secreto.">
        <span class="zs-title">${U().icon('eye', 16)}<span>Secretos: <b>${s.found} de ${s.total}</b></span></span>
        ${s.list.map((x) => `<span class="zs-item ${x.found ? 'is-found' : x.known ? 'is-known' : 'is-hidden'}">${x.known ? `${U().icon(x.found ? 'check' : x.icon, 14)}<span>${U().esc(x.name)}${x.found ? '' : ` · ${x.clues}/${x.need}`}</span>` : `${U().icon('lock', 14)}<span>???</span>`}</span>`).join('')}
      </div>`;
  }

  /** La expedición en la zona (arriba de las acciones): cuánto llevás y el botón de volver. */
  function zoneRachaHtml(region) {
    const r = A.Racha && A.Racha.of(me());
    if (!r || !region || r.regionId !== region.id) return '';
    const v = A.Racha.value(r);
    return `
      <div class="zone-racha">
        ${U().icon('compass', 18)}<span>Expedición en curso: <b>${r.steps} ${r.steps === 1 ? 'paso' : 'pasos'}</b> · en la bolsa ${U().esc(money(v.coins))}${v.xp ? ` y ${v.xp} XP` : ''}${r.lost ? ' (perdiste la mitad en una pelea)' : ''}</span>
        ${A.Party && A.Party.guestTogether && A.Party.guestTogether() ? '' : `<button class="btn-mini" data-action="racha-cash" ${v.coins || v.xp ? '' : 'disabled'}>Volver con el botín</button>`}
      </div>`;
  }

  /** v3.280.0: el dado 3D que espera el click, abajo de la escena. */
  function waitDie() {
    return A.Dado3D ? `<span class="ev-stage-die3d">${A.Dado3D.html(0, { size: 104, wait: true })}</span>` : '';
  }

  A.EscenaViva = { waitDie, chipsLabel, endButtons, bgUrl, heroesHtml, stageDie, rachaBar, resultExtras, rachaActions, fly, secretsHtml, zoneRachaHtml, BG_OF };
})(window.Aventurs);
