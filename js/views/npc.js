/* ============================================================
   Aventurs — Pantalla del habitante (v2.0)
   Registrada como A.ModalViews.npc (reemplaza la vieja).

   Arriba: retrato, nombre, oficio y tu bolsa.
   Pestañas (solo las que tiene ese habitante):
     Hablar    - lo que dice + sus misiones (aceptar / entregar)
     Comprar   - objetos dibujados; al tocar uno, el detalle y si es
                 mejor o peor que lo que tenés puesto
     Vender    - lo que tenés en la mochila, a la mitad de su valor
     Aprender  - hechizos (sabios)
     Forjar    - recetas (herrero)
     Posada    - dormir y comer (tabernera)
   ============================================================ */

(function (A) {
  'use strict';

  const U = () => A.UI;
  const ROLE = {
    merchant: 'Mercader', shopkeeper: 'Comerciante', vendor: 'Vendedor', blacksmith: 'Herrero',
    innkeeper: 'Posadero', tavernkeeper: 'Tabernera', healer: 'Curandero', priest: 'Sacerdote',
    sage: 'Sabio', wizard: 'Mago', mage: 'Mago', quest: 'Tiene un encargo', guard: 'Guardia', captain: 'Capitana del puerto',
    master: 'Maestro de escuela', // v3.13
  };
  const RARITY = { common: 'Común', uncommon: 'Poco común', rare: 'Raro', epic: 'Épico', legendary: 'Legendario' };

  // v3.9: lo que da el plato caliente de la posada
  const INN_FOOD = 10;
  const INN_HEAL = 0.15;
  function npcOf(id) { return A.Data.getById('npcs', id); }
  function player() { return A.State.player; }
  function kindOf(id) {
    if (A.Data.getById('weapons', id)) return 'weapon';
    if (A.Data.getById('armors', id)) return 'armor';
    const it = A.Data.getById('items', id);
    if (it && it.subtype === 'bag') return 'bag';
    if (it && it.subtype === 'accessory') return 'accessory';
    if (A.Data.getById('bags', id)) return 'bag';
    return 'item';
  }
  function priceOf(npc, id) { return A.NPC.getNpcSellPrice(npc, id) || 0; }
  function sellPrice(data) { return Math.max(1, Math.floor((data.value || 0) / 2)); }

  /** v3.3: los talleres de un habitante (los herreros, si no dicen nada: forja y encantamiento). */
  function workshopsOf(npc) {
    if (Array.isArray(npc.crafts)) return npc.crafts;
    return npc.role === 'blacksmith' ? ['forge', 'enchant'] : [];
  }

  function tabsFor(npc) {
    const p = player();
    const tabs = [{ id: 'talk', label: 'Hablar', icon: 'talk' }];
    if ((npc.sells || []).length) {
      tabs.push({ id: 'buy', label: 'Comprar', icon: 'shop' });
      tabs.push({ id: 'sell', label: 'Vender', icon: 'coins' });
    }
    if ((npc.teaches || []).length && p && p.hasMagic) tabs.push({ id: 'learn', label: 'Aprender', icon: 'book' });
    // v3.13: los maestros de escuela (cada uno, de su raza)
    if (A.Schools && A.Schools.isMaster(npc) && p && npc.school === p.raceId) {
      const sc = A.Schools.of(npc.school);
      tabs.push({ id: 'school', label: sc.kind === 'discipline' ? 'Entrenar' : 'Escuela', icon: sc.kind === 'discipline' ? 'swords' : 'book' });
    }
    // v3.3: cada uno con su taller (los herreros, forja y encantamiento; algunos, alquimia)
    const ws = workshopsOf(npc);
    // v3.194.0: todo herrero tiene su forja, aunque no sepa hacer nada: te dice adónde ir
    if (ws.includes('forge') || ws.includes('enchant') || npc.role === 'blacksmith') tabs.push({ id: 'craft', label: ws.includes('forge') || !ws.includes('enchant') ? 'Forjar' : 'Encantar', icon: ws.includes('forge') || !ws.includes('enchant') ? 'anvil' : 'arcane' });
    if (ws.includes('alchemy')) tabs.push({ id: 'alchemy', label: 'Alquimia', icon: 'potion' });
    if (npc.services && npc.services.restCost != null) tabs.push({ id: 'inn', label: 'Posada', icon: 'tent' });
    // v3.20: en qué gastar la plata
    if (A.Oficios) {
      if (npc.role === 'blacksmith') tabs.push({ id: 'upgrade', label: 'Mejorar', icon: 'up' });
      if (npc.role === 'merchant' || npc.role === 'noble') tabs.push({ id: 'style', label: 'Lucirse', icon: 'star' });
    }
    return tabs;
  }

  // ============================================================
  // Comparar con lo equipado
  // ============================================================

  function bagData(id) {
    const it = A.Data.getById('items', id);
    const bagId = it && (it.equipsBag || it.bagId) ? (it.equipsBag || it.bagId) : id;
    return A.Data.getById('bags', bagId) || A.Data.getById('bags', String(id).replace(/^item_/, '')) || null;
  }

  /** v2.4: velocidad que te queda con esa arma y esa armadura (el peso que pase de 4 frena). */
  function speedWith(p, weapon, armor) {
    const free = (A.Balance && A.Balance.FREE_WEIGHT) || 4;
    const w = (weapon ? weapon.weight || 0 : 0) + (armor ? armor.weight || 0 : 0);
    return Math.max(1, ((p.stats && p.stats.speed) || 10) - Math.max(0, w - free));
  }

  /**
   * Devuelve { verdict: 'better'|'worse'|'same'|null, lines: [texto], note }
   */
  function compare(id) {
    const p = player();
    const kind = kindOf(id);
    const B = A.Balance;
    if (kind === 'weapon') {
      const cand = A.Data.getById('weapons', id);
      const curId = p.equipment.weapon;
      const cur = curId ? A.Data.getById('weapons', curId) : null;
      const fitC = B.weaponFit(p, cand);
      const fitE = cur ? B.weaponFit(p, cur) : { atk: 0, dmg: 0 };
      // v3.3: un mago no la puede usar (no es mágica) · v3.4: y un guerrero o un híbrido, una de mago
      if (fitC.blocked) return { verdict: 'blocked', lines: [], note: fitC.note, current: cur };
      const avgC = B.avgOf(cand.damage) + fitC.dmg;
      const avgE = cur ? B.avgOf(cur.damage) + fitE.dmg : 1;
      const spC = B.spellPowerOf ? B.spellPowerOf(p, cand) : 0;
      const spE = B.spellPowerOf ? B.spellPowerOf(p, cur) : 0;
      const dDmg = avgC - avgE;
      const dAtk = fitC.atk - fitE.atk;
      const dSp = p.hasMagic ? spC - spE : 0;
      const lines = [];
      lines.push({ label: 'Daño medio', value: avgC.toFixed(1), diff: dDmg });
      const precC = fitC.atk + (cand.precision || 0);
      const precE = fitE.atk + (cur && cur.precision ? cur.precision : 0);
      if (precC || precE) lines.push({ label: 'Precisión', value: `${precC >= 0 ? '+' : ''}${precC}`, diff: precC - precE });
      // v2.4: el peso frena
      const armorNow = p.equipment.armor ? A.Data.getById('armors', p.equipment.armor) : null;
      const spdC = speedWith(p, cand, armorNow);
      const spdE = speedWith(p, cur, armorNow);
      if (spdC !== spdE || (cand.weight || 0) > 4) lines.push({ label: 'Velocidad', value: `${spdC}`, diff: spdC - spdE });
      if (p.hasMagic) lines.push({ label: 'Poder mágico', value: `+${spC}`, diff: dSp });
      // el maná que da el arma se suma a tu maná máximo al ponértela (Accessories.applyGearMana)
      const mC = A.Accessories ? A.Accessories.gearManaOf(cand) : 0;
      const mE = A.Accessories ? A.Accessories.gearManaOf(cur) : 0;
      if (p.hasMagic && (mC || mE)) lines.push({ label: 'Maná máximo', value: `+${mC}`, diff: mC - mE });
      // v3.9: lo que deja al pegar (sangrado, veneno...)
      const procOf = (w) => (w && w.statusEffect && w.statusEffect.type ? `${Math.round((w.statusEffect.chance || 0) * 100)}% de ${(A.Combat && A.Combat.effectLabel ? A.Combat.effectLabel(w.statusEffect.type) : w.statusEffect.type).toLowerCase()}` : '');
      if (procOf(cand) || procOf(cur)) lines.push({ label: 'Al pegar', value: procOf(cand) || 'nada', diff: null, text: true });
      // v3.196.0: lo especial del arma y la mejora del herrero también se comparan
      const spec = (w) => (w && A.ItemFx && A.ItemFx.weaponSpecialLines ? A.ItemFx.weaponSpecialLines(w) : []).join(' · ');
      if (spec(cand) || spec(cur)) lines.push({ label: 'Especial', value: spec(cand) || 'nada', diff: null, text: true });
      const Of = A.Oficios;
      const upC = Of && Of.levelOf ? Of.levelOf(p, cand.id) : 0, upE = Of && Of.levelOf && cur ? Of.levelOf(p, cur.id) : 0;
      if (upC || upE) lines.push({ label: 'Mejora herrero', value: upC ? `+${upC}` : 'sin mejorar', diff: upC - upE });
      const type = B.classOf(p);
      // v3.47.0: el maná que da el arma también cuenta (si usás magia)
      const score = dDmg + (precC - precE) * 0.7 + dSp * (type === 'mage' ? 2 : 1) + (spdC - spdE) * 0.1 + (p.hasMagic ? (mC - mE) * 0.2 : 0);
      return { verdict: id === curId ? 'equipped' : score > 0.25 ? 'better' : score < -0.25 ? 'worse' : 'same', lines, note: fitC.note, current: cur };
    }
    if (kind === 'armor') {
      const cand = A.Data.getById('armors', id);
      const curId = p.equipment.armor;
      const cur = curId ? A.Data.getById('armors', curId) : null;
      const d = (cand.defense || 0) - (cur ? cur.defense || 0 : 0);
      const dd = (cand.dodge || 0) - (cur ? cur.dodge || 0 : 0);
      const weaponNow = p.equipment.weapon ? A.Data.getById('weapons', p.equipment.weapon) : null;
      const spdC = speedWith(p, weaponNow, cand);
      const spdE = speedWith(p, weaponNow, cur);
      const lines = [{ label: 'Armadura', value: `+${cand.defense || 0}`, diff: d }];
      let score2 = 0;
      if (cand.dodge || dd) lines.push({ label: 'Defensa', value: `${(cand.dodge || 0) >= 0 ? '+' : ''}${cand.dodge || 0}`, diff: dd });
      if (spdC !== spdE || (cand.weight || 0) > 4) lines.push({ label: 'Velocidad', value: `${spdC}`, diff: spdC - spdE });
      // v3.47.0: si usás magia, el maná de la armadura y que sea mágica (te protege de hechizos) también cuentan
      let mag = 0;
      if (p.hasMagic) {
        const mC = A.Accessories ? A.Accessories.gearManaOf(cand) : 0;
        const mE = A.Accessories ? A.Accessories.gearManaOf(cur) : 0;
        if (mC || mE) lines.push({ label: 'Maná máximo', value: `+${mC}`, diff: mC - mE });
        mag = (mC - mE) * 0.2 + ((cand.magic ? 1 : 0) - (cur && cur.magic ? 1 : 0)) * 0.5;
      }
      // v3.196.0: Pedido de Anibal: que la comparación muestre todo lo que cambia (poder mágico,
      // armadura mágica, resistencias, mejora del herrero), no solo armadura, defensa y maná
      const asp = (a) => (A.Balance.armorSpellPower ? A.Balance.armorSpellPower(a) : 0);
      const aspC = asp(cand), aspE = asp(cur);
      if (aspC || aspE) {
        if (p.hasMagic) { lines.push({ label: 'Poder mágico', value: `+${aspC}`, diff: aspC - aspE }); mag += (aspC - aspE) * (B.classOf(p) === 'mage' ? 2 : 1); }
        else lines.push({ label: 'Poder mágico', value: `+${aspC} (no usás magia)`, diff: null, text: true });
      }
      const ward = Math.round((A.Balance.SPELL_WARD || 0) * 100);
      if (ward && (cand.magic || (cur && cur.magic))) {
        const wC = cand.magic ? ward : 0, wE = cur && cur.magic ? ward : 0;
        lines.push({ label: 'Contra hechizos', value: wC ? `-${wC}%` : 'nada', diff: wC - wE, unit: '%' });
      }
      const RES = { fire: 'fuego', cold: 'frío', shock: 'rayos', poison: 'veneno', bleed: 'sangrado' };
      const resOf = (a) => (a && Array.isArray(a.resist) ? a.resist.map((t) => RES[t] || t) : []);
      const rC = resOf(cand), rE = resOf(cur);
      if (rC.length || rE.length) {
        const lost = rE.filter((t) => !rC.includes(t));
        lines.push({ label: 'No te afecta', value: `${rC.length ? rC.join(', ') : 'nada'}${lost.length ? ` (perdés ${lost.join(', ')})` : ''}`, diff: null, text: true });
        score2 += (rC.length - rE.length) * 0.5;
      }
      const O = A.Oficios;
      const upC = O && O.levelOf ? O.levelOf(p, cand.id) : 0, upE = O && O.levelOf && cur ? O.levelOf(p, cur.id) : 0;
      if (upC || upE) lines.push({ label: 'Mejora herrero', value: upC ? `+${upC}` : 'sin mejorar', diff: upC - upE });
      const score = d + dd * 0.8 + (spdC - spdE) * 0.1 + mag + score2;
      return { verdict: id === curId ? 'equipped' : score > 0.2 ? 'better' : score < -0.2 ? 'worse' : 'same', lines, current: cur };
    }
    if (kind === 'accessory') {
      const cur = p.equipment.accessory ? A.Data.getById('items', p.equipment.accessory) : null;
      const cand = A.Data.getById('items', id);
      // v3.9: lo que hace cada uno, uno al lado del otro (se lleva uno por vez)
      const what = (it) => (it && A.Accessories ? A.Accessories.describe(it) : []).join(' · ');
      const rank = { common: 1, uncommon: 2, rare: 3, epic: 4, legendary: 5 };
      const lines = cand ? [{ label: 'Hace', value: what(cand) || '—', diff: null, text: true }] : [];
      if (cur && cur.id !== id) lines.push({ label: 'El tuyo', value: what(cur) || '—', diff: null, text: true });
      const dv = cur ? (rank[cand && cand.rarity] || 1) - (rank[cur.rarity] || 1) : 1;
      return { verdict: id === p.equipment.accessory ? 'equipped' : !cur ? 'better' : dv > 0 ? 'better' : dv < 0 ? 'worse' : 'same', lines, current: cur, note: cur ? 'Se lleva uno por vez: elegí el que más te sirva.' : '' };
    }
    if (kind === 'bag') {
      const cand = bagData(id);
      const cur = A.Data.getById('bags', p.bagId);
      if (!cand) return { verdict: null, lines: [] };
      const d = (cand.slots || 0) - (cur ? cur.slots || 0 : 0);
      return { verdict: d > 0 ? 'better' : d < 0 ? 'worse' : 'same', lines: [{ label: 'Espacios', value: `${cand.slots}`, diff: d }], current: cur };
    }
    return { verdict: null, lines: [] };
  }

  /** v3.9: en la forja, qué hace lo que sale y si es mejor que lo que tenés puesto. */
  function craftWhat(id) {
    const kind = kindOf(id);
    const d = U().itemData(id);
    if (!d) return '';
    if (['weapon', 'armor', 'accessory'].includes(kind)) {
      const cmp = compare(id);
      const line = kind === 'accessory' ? (A.Accessories ? A.Accessories.describe(d).join(' · ') : '') : itemStatsLine(id);
      return ` <span class="craft2-what">${U().esc(line)}</span> ${verdictBadge(cmp.verdict)}`;
    }
    const fx = A.ItemFx && (d.effect || d.healAmount || d.foodValue) ? A.ItemFx.describe(d) : [];
    return fx.length ? ` <span class="craft2-what">${U().esc(fx[0])}</span>` : '';
  }

  /** v3.9: si la misión da un arma, armadura o accesorio, se ve qué es y si te conviene. */
  function rewardGear(r) {
    const gear = (r.items || []).map(([id]) => id).filter((id) => ['weapon', 'armor', 'accessory', 'bag'].includes(kindOf(id)));
    if (!gear.length) return '';
    return gear.map((id) => {
      const d = U().itemData(id);
      if (!d) return '';
      const line = itemStatsLine(id);
      return `
        <div class="qc-gear">
          <div class="qc-gear-head">${U().itemSprite(d, 32)}<b>${U().esc(d.name)}</b>${line ? `<span class="dim">${U().esc(line)}</span>` : ''}</div>
          ${cmpBox(id, { compact: true })}
        </div>`;
    }).join('');
  }

  /** v3.9: la caja "Comparado con lo que tenés puesto" (tienda, ficha, misiones, forja). */
  function cmpBox(id, opts = {}) {
    const cmp = compare(id);
    const esc = U().esc;
    if (cmp.verdict === 'blocked') return `<p class="shop-hint is-bad">${esc(cmp.note || 'Tu raza no lo puede usar.')}</p>`;
    if (!cmp.lines.length) return cmp.note ? `<p class="shop-hint">${esc(cmp.note)}</p>` : '';
    // v3.106.0: los números en tablita (Esto / Cambio) y, en los accesorios, lo nuevo y lo tuyo uno al lado del otro
    const num = cmp.lines.filter((l) => !l.text);
    const txt = cmp.lines.filter((l) => l.text);
    const mine = cmp.current ? esc(cmp.current.name) : '';
    const pair = txt.length === 2 && txt[1].label === 'El tuyo';
    return `
      <div class="shop-cmp ${opts.compact ? 'is-compact' : ''}">
        <div class="shop-cmp-head"><span>${opts.title ? esc(opts.title) + ' · ' : ''}Comparado con ${mine ? `<b>${mine}</b>` : 'nada puesto'}</span>${num.length ? '<span>Esto</span><span>Cambio</span>' : verdictBadge(cmp.verdict)}</div>
        ${num.map((l) => `<div class="shop-cmp-row"><span>${esc(l.label)}</span><span class="num">${esc(l.value)}</span><span>${l.diff == null ? '' : diffText(l.diff, l.unit)}</span></div>`).join('')}
        ${pair ? `<div class="shop-cmp-pair"><div class="is-new"><small>Esto</small>${esc(txt[0].value)}</div><div><small>Lo tuyo</small>${esc(txt[1].value)}</div></div>`
    : txt.map((l) => `<div class="shop-cmp-row is-text"><span>${esc(l.label)}</span><span>${esc(l.value)}</span></div>`).join('')}
        ${cmp.note && cmp.verdict !== 'blocked' ? `<div class="shop-cmp-note">${esc(cmp.note)}</div>` : ''}
      </div>`;
  }

  /** v3.9: "Para qué sirve" (recetas, misiones, domar, llaves...). */
  function usesHtml(id, opts = {}) {
    const list = A.ItemUses ? A.ItemUses.of(id, opts) : [];
    if (!list.length) return '';
    return `<ul class="effect-list item-uses">${list.map((u) => `<li>${U().icon(u.icon, 14)}<span>${U().esc(u.text)}</span></li>`).join('')}</ul>`;
  }

  function verdictBadge(v) {
    if (v === 'better') return `<span class="cmp-badge is-better" title="Mejor que lo que tenés">${U().icon('arrow-up', 14)}<span class="cmp-label">Mejor</span></span>`;
    if (v === 'worse') return `<span class="cmp-badge is-worse" title="Peor que lo que tenés">${U().icon('arrow-down', 14)}<span class="cmp-label">Peor</span></span>`;
    if (v === 'same') return '<span class="cmp-badge is-same">Parecido</span>';
    if (v === 'equipped') return `<span class="cmp-badge is-eq" title="Lo tenés puesto">${U().icon('check', 12)}<span class="cmp-label">Puesto</span></span>`;
    if (v === 'blocked') {
      // v3.4: las armas de mago son solo de magos, y los magos usan solo esas
      const mage = A.Balance && A.Balance.classOf ? A.Balance.classOf(player()) === 'mage' : false;
      return mage
        ? `<span class="cmp-badge is-worse" title="Tu raza solo usa armas mágicas (bastones, varitas, cetros, orbes y tomos)">${U().icon('lock', 12)}<span class="cmp-label">No para tu raza</span></span>`
        : `<span class="cmp-badge is-worse" title="Es un arma mágica: tu raza no la usa">${U().icon('lock', 12)}<span class="cmp-label">No para tu raza</span></span>`;
    }
    return '';
  }

  function diffText(d, unit) {
    if (!d) return '';
    const n = Math.abs(d) % 1 ? Math.abs(d).toFixed(1) : Math.abs(d);
    return `<span class="cmp-diff ${d > 0 ? 'is-up' : 'is-down'}">${d > 0 ? '+' : '-'}${n}${unit || ''}</span>`;
  }

  // ============================================================
  // Pestañas
  // ============================================================

  function questCard(q, mode, npc) {
    const objectives = q.objectives.map((o, i) => {
      const pr = mode === 'offer' ? { have: 0, need: o.count || 1, done: false } : A.Quests.objectiveProgress(q, i);
      return `
        <li class="qc-obj ${pr.done ? 'is-done' : ''}">
          <span class="qc-box">${pr.done ? U().icon('check', 14) : ''}</span>
          <span>${U().esc(A.Quests.objectiveText(o))}</span>
          ${(o.count || 1) > 1 && mode !== 'offer' ? `<span class="qc-count num">${pr.have}/${pr.need}</span>` : ''}
        </li>`;
    }).join('');
    const r = q.reward || {};
    const rewardChips = [];
    if (r.coins) rewardChips.push({ kind: 'coins', value: r.coins });
    if (r.xp) rewardChips.push({ kind: 'xp', value: r.xp });
    for (const [id, n] of r.items || []) rewardChips.push({ kind: 'item', itemId: id, value: n });
    const btn = mode === 'offer'
      ? `<button class="btn-primary qc-btn" data-quest-accept="${U().esc(q.id)}">${U().icon('quest', 18)}<span>Aceptar</span></button>`
      : mode === 'ready'
        ? `<button class="btn-primary qc-btn is-gold" data-quest-turnin="${U().esc(q.id)}">${U().icon('check', 18)}<span>Entregar</span></button>`
        : '';
    // v3.46: si el premio no te entra, avisa antes de entregar
    const room = mode === 'ready' && A.Quests.roomFor ? A.Quests.roomFor(q) : { ok: true };
    const roomNote = room.ok ? '' : `<p class="qc-full">${U().icon('bag', 16)}<span>No tenés lugar en la mochila. Hacé espacio (${room.need === 1 ? '1 lugar' : `${room.need} lugares`}) para no perder el premio.</span></p>`;
    return `
      <article class="quest-card is-${mode} ${q.main ? 'is-main' : ''}">
        <header class="qc-head">
          ${U().icon(q.main ? 'crown' : 'scroll', 22)}
          <span class="qc-title">${U().esc(q.title)}</span>
          ${q.main ? `<span class="qc-tag">Historia · ${q.chapter}${A.Quests.mainCount ? `/${A.Quests.mainCount()}` : ''}</span>` : `<span class="qc-tag">${q.hunt ? 'Contrato de jefe' : 'Encargo'}</span>`}
        </header>
        ${mode === 'offer' ? `<p class="qc-offer">"${U().esc(q.offer || q.text)}"</p>` : mode === 'ready' ? `<p class="qc-offer">"¿Lo conseguiste? Dejame ver..."</p>` : `<p class="qc-text">${U().esc(q.text)}</p>`}
        <ul class="qc-objs">${objectives}</ul>
        ${rewardChips.length ? `<div class="qc-reward"><span class="qc-reward-label">Recompensa</span>${U().chips(rewardChips)}</div>` : ''}
        ${rewardGear(r)}
        ${roomNote}
        ${btn ? `<div class="qc-actions">${btn}</div>` : ''}
      </article>
    `;
  }

  function renderTalk(npc, payload) {
    const f = A.Quests ? A.Quests.forNpc(npc.id) : { offer: [], ready: [], active: [], locked: [] };
    const parts = [];
    for (const q of f.ready) parts.push(questCard(q, 'ready', npc));
    for (const q of f.offer) parts.push(questCard(q, 'offer', npc));
    for (const q of f.active) parts.push(questCard(q, 'active', npc));
    const locked = f.locked.length
      ? `<p class="npc2-note">${U().icon('lock', 16)}<span>Tiene más trabajo, pero para alguien con más experiencia. Volvé cuando seas nivel ${Math.min(...f.locked.map((q) => q.minLevel || 1))}.</span></p>`
      : '';
    return `
      ${parts.length ? `<div class="npc2-quests">${parts.join('')}</div>` : `<p class="npc2-note">${U().icon('talk', 16)}<span>No tiene encargos para vos ahora.</span></p>`}
      ${locked}
    `;
  }

  function itemStatsLine(id) {
    const kind = kindOf(id);
    const d = U().itemData(id);
    if (!d) return '';
    if (kind === 'weapon') return `${d.damage}${d.magic ? ' · mágica' : ''} · peso ${d.weight || 0}`;
    if (kind === 'armor') return `Armadura +${d.defense || 0}${d.dodge ? ` · defensa +${d.dodge}` : ''} · peso ${d.weight || 0}`; // v3.31.1: la esquiva sube la Defensa
    if (kind === 'bag') { const b = bagData(id); return b ? `${b.slots} espacios` : ''; }
    return '';
  }

  /** v3.31.1: lo que se suele olvidar: la mejora del herrero y los espacios que ocupa en la mochila. */
  function extraGains(out, p, d, slot) {
    const O = A.Oficios;
    const lvl = O && O.levelOf ? O.levelOf(p, d.id) : 0;
    if (lvl) out.push({ icon: 'hammer', text: `Mejorada +${lvl} por el herrero: ${O.bonusText(slot, lvl)}.` });
    if ((d.slots || 1) > 1) out.push({ icon: 'bag', text: `En la mochila ocupa ${d.slots} espacios (puesta no ocupa).`, bad: true });
  }

  /** v3.10: "Qué te da": las ventajas del objeto en palabras simples, para tu clase. [{ icon, text, bad }] */
  function gainsOf(id) {
    const p = player();
    const d = U().itemData(id);
    if (!d || !p) return [];
    const kind = kindOf(id);
    const B = A.Balance;
    const out = [];
    const range = (e, plus) => { const r = A.Utils.diceRange ? A.Utils.diceRange(String(e)) : null; return r ? `de ${r.min + (plus || 0)} a ${r.max + (plus || 0)}` : ''; };
    const num = (x) => String(Math.round(x * 10) / 10).replace('.', ',');
    if (kind === 'weapon') {
      const fit = B.weaponFit(p, d);
      if (fit.blocked) return [{ icon: 'lock', text: fit.note, bad: true }];
      const avg = B.avgOf(d.damage) + (fit.dmg || 0);
      out.push({ icon: 'swords', text: `Pega ${d.damage}${fit.dmg ? ` y +${fit.dmg} por tu maestría` : ''}: ${range(d.damage, fit.dmg)}, ${num(avg)} en promedio.` });
      const prec = (fit.atk || 0) + (d.precision || 0);
      if (prec) out.push({ icon: 'target', text: `${prec > 0 ? '+' : ''}${prec} de precisión: ${prec > 0 ? 'le pegás más seguido' : 'le errás más seguido'}.`, bad: prec < 0 });
      const sp = fit.spell || 0; // lo que suma el arma (no tu poder total)
      if (sp) out.push({ icon: 'spell', text: `+${sp} de poder mágico: tus hechizos pegan ${sp} más.` });
      const mana = A.Accessories ? A.Accessories.gearManaOf(d) : 0;
      if (mana && p.hasMagic) out.push({ icon: 'spark', text: `+${mana} de maná máximo mientras la tengas puesta.` });
      else if (mana) out.push({ icon: 'spark', text: `+${mana} de maná máximo, pero solo si usás magia (a vos no te sirve).`, bad: true });
      const proc = A.ItemFx && A.ItemFx.weaponEffectLine ? A.ItemFx.weaponEffectLine(d) : null;
      if (proc) out.push({ icon: d.statusEffect.type, text: `${proc}.` });
      for (const line of (A.ItemFx && A.ItemFx.weaponSpecialLines ? A.ItemFx.weaponSpecialLines(d) : [])) out.push({ icon: 'star', text: `${line.charAt(0).toUpperCase()}${line.slice(1)}.` }); // v3.12
      extraGains(out, p, d, 'weapon'); // v3.31.1
      const armorNow = p.equipment.armor ? A.Data.getById('armors', p.equipment.armor) : null;
      const spd = speedWith(p, d, armorNow);
      const base = (p.stats && p.stats.speed) || 10;
      if (spd < base) out.push({ icon: 'boot', text: `Pesa ${d.weight || 0}: con tu armadura, tu velocidad queda en ${spd} (sin peso, ${base}).`, bad: true });
      return out;
    }
    if (kind === 'armor') {
      if (d.defense) out.push({ icon: 'shield', text: `+${d.defense} de armadura: cada golpe te hace ${d.defense} menos (si el golpe no la supera, no te hace nada).` });
      // v3.31.1: la esquiva de la armadura sube tu Defensa (el número de la ficha); antes no se decía
      if (d.dodge) out.push({ icon: 'd20', text: `${d.dodge > 0 ? '+' : ''}${d.dodge} de defensa (esquiva): ${d.dodge > 0 ? `a los enemigos les cuesta más pegarte (necesitan ${d.dodge} más en el dado)` : 'te pegan más fácil'}.`, bad: d.dodge < 0 });
      const mana = A.Accessories ? A.Accessories.gearManaOf(d) : 0;
      if (mana && p.hasMagic) out.push({ icon: 'spark', text: `+${mana} de maná máximo mientras la tengas puesta.` });
      else if (mana) out.push({ icon: 'spark', text: `+${mana} de maná máximo, pero solo si usás magia (a vos no te sirve).`, bad: true });
      const RES = { fire: 'el fuego', cold: 'el frío', shock: 'los rayos', poison: 'el veneno', bleed: 'el sangrado' };
      if (Array.isArray(d.resist) && d.resist.length) out.push({ icon: 'shield', text: `${d.resist.map((t) => RES[t] || t).join(' y ').replace(/^./, (c) => c.toUpperCase())} no te afecta.` });
      const asp = A.Balance.armorSpellPower ? A.Balance.armorSpellPower(d) : 0; // v3.183.0
      if (asp && p.hasMagic) out.push({ icon: 'spell', text: `+${asp} de poder mágico: tus hechizos (y lo que suma tu magia) pegan más.` });
      else if (asp) out.push({ icon: 'spell', text: `+${asp} de poder mágico, pero solo si usás magia (a vos no te sirve).`, bad: true });
      if (d.magic && A.Balance.SPELL_WARD) out.push({ icon: 'arcane', text: `Armadura mágica: los hechizos de las criaturas te hacen un ${Math.round(A.Balance.SPELL_WARD * 100)}% menos.` }); // v3.32.0
      extraGains(out, p, d, 'armor'); // v3.31.1
      const weaponNow = p.equipment.weapon ? A.Data.getById('weapons', p.equipment.weapon) : null;
      const spd = speedWith(p, weaponNow, d);
      const base = (p.stats && p.stats.speed) || 10;
      if (spd < base) out.push({ icon: 'boot', text: `Pesa ${d.weight || 0}: con tu arma, tu velocidad queda en ${spd} (sin peso, ${base}). Con menos velocidad actuás después.`, bad: true });
      else if (d.weight) out.push({ icon: 'boot', text: `Pesa ${d.weight}: con tu arma no te frena.` });
      return out;
    }
    if (kind === 'accessory') {
      for (const l of A.Accessories ? A.Accessories.describe(d) : []) out.push({ icon: 'star', text: `${l}.` });
      out.push({ icon: 'lock', text: 'Se lleva un accesorio por vez.' });
      return out;
    }
    if (kind === 'bag') {
      const b = bagData(id);
      if (b) out.push({ icon: 'bag', text: `${b.slots} espacios en la mochila.` });
      return out;
    }
    // consumibles: lo que hace al usarlo
    const fx = A.ItemFx && (d.effect || d.healAmount || d.foodValue) ? A.ItemFx.describe(d) : [];
    const fight = A.ItemFx && A.ItemFx.combatOnly(d);
    for (const l of fx) out.push({ icon: fight ? 'swords' : 'heal', text: l });
    if (fx.length && fight) out.push({ icon: 'swords', text: `Se usa en combate${d.subtype === 'scroll' ? ' (gasta tu turno)' : ''}.` });
    if (A.Survival && A.Survival.isFood && A.Survival.isFood(d)) {
      const f = A.Survival.foodFor(p, d);
      if (f.kind === 'no') out.push({ icon: 'food', text: 'Tu raza no lo come.', bad: true });
      else if (f.kind === 'fav') out.push({ icon: 'food', text: 'A tu raza le encanta: rinde más.' });
      else if (f.kind === 'half') out.push({ icon: 'food', text: 'A tu raza le rinde la mitad.', bad: true });
    }
    return out;
  }
  function gainsHtml(id) {
    const g = gainsOf(id);
    if (!g.length) return '';
    return `<div class="gains"><div class="gains-title">Qué te da</div><ul class="effect-list gains-list">${g.map((x) => `<li class="${x.bad ? 'is-bad' : ''}">${U().icon(x.icon, 14)}<span>${U().esc(x.text)}</span></li>`).join('')}</ul></div>`;
  }

  /** v3.10: la ficha del objeto para las ventanas de la tienda y del taller (cabeza, descripción, qué te da, comparación). */
  function itemPanel(id) {
    const d = U().itemData(id);
    if (!d) return '';
    const cmp = compare(id);
    const gear = ['weapon', 'armor', 'accessory', 'bag'].includes(kindOf(id));
    return `
        <div class="shop-detail-head">
          <span class="shop-detail-sprite">${U().itemSprite(d, 64)}</span>
          <div>
            <div class="shop-detail-name">${U().esc(d.name)}</div>
            <div class="shop-detail-meta"><span class="rarity-tag rarity-${U().esc(d.rarity || 'common')}">${U().esc(RARITY[d.rarity] || 'Común')}</span>${itemStatsLine(id) ? ` ${U().esc(itemStatsLine(id))}` : ''}</div>
            ${verdictBadge(cmp.verdict)}
          </div>
        </div>
        ${d.description ? `<p class="shop-detail-desc">${U().esc(d.description)}</p>` : ''}
        ${gainsHtml(id)}
        ${cmp.verdict === 'blocked' ? '' : cmpBox(id)}
        ${gear ? '' : usesHtml(id, { withSell: false })}`;
  }

  function buyDetail(npc, id) {
    const p = player();
    const d = U().itemData(id);
    if (!d) return `<div class="shop-detail is-empty">${U().icon('shop', 40)}<p>Tocá un objeto para ver qué hace y si te conviene.</p></div>`;
    const price = priceOf(npc, id);
    const canPay = A.Currency.canPay(price);
    const hasRoom = A.State.canAddItem(id); // v3.17: si ya lo tenés, se apila aunque la mochila esté llena
    const atCap = A.State.itemAtCap ? A.State.itemAtCap(id) : false; // v3.13: tope por objeto
    const why = atCap ? 'Llevás el máximo' : !canPay ? 'No te alcanza' : !hasRoom ? 'Mochila llena' : '';
    return `
      <div class="shop-detail">
        <span class="mn-pricetag" title="Precio">${U().price(price, 16)}</span>
        ${itemPanel(id)}
        <div class="shop-buy-row">
          <span class="shop-buy-price">${U().price(price, 18)}</span>
          <button class="btn-primary" data-buy="${U().esc(id)}" ${why ? 'disabled' : ''}>${why || 'Comprar'}</button>
        </div>
        ${p && (p.food || 0) <= 3 && d.subtype === 'food' ? '<p class="shop-hint">Tenés hambre: la comida te viene bien.</p>' : ''}
        ${(() => { const cap = A.State.itemCap ? A.State.itemCap(id) : 1; if (!(cap > 1)) return ''; const sl = p && p.inventory.find((s) => s.itemId === id); return `<p class="shop-hint">Podés llevar hasta ${cap}${sl ? ` (tenés ${sl.qty})` : ''}.</p>`; })()}
      </div>
    `;
  }

  /** v3.1: si es comida, cómo le cae a tu raza (no la come / le encanta / le rinde poco). */
  function dietBadge(d) {
    const p = player();
    if (!p || !A.Survival || !A.Survival.isFood || !A.Survival.isFood(d)) return '';
    const f = A.Survival.foodFor(p, d);
    if (f.kind === 'no') return '<span class="shop-card-diet is-no">No lo comés</span>';
    if (f.kind === 'fav') return '<span class="shop-card-diet is-fav">Te encanta</span>';
    if (f.kind === 'half') return '<span class="shop-card-diet is-half">Rinde poco</span>';
    return '';
  }

  // v3.9: la tienda ordenada por secciones (antes todo mezclado)
  const SHOP_GROUPS = [
    ['weapon', 'Armas'], ['armor', 'Armaduras'], ['accessory', 'Accesorios'], ['bag', 'Mochilas'],
    ['potion', 'Pociones y remedios'], ['scroll', 'Pergaminos'], ['food', 'Comida'], ['tool', 'Herramientas y llaves'], ['other', 'Materiales'],
  ];
  function shopGroupOf(id) {
    const k = kindOf(id);
    if (['weapon', 'armor', 'accessory', 'bag'].includes(k)) return k;
    const d = U().itemData(id) || {};
    if (d.subtype === 'potion' || (d.effect && (d.effect.type === 'heal' || d.effect.type === 'mana' || d.effect.type === 'cure'))) return 'potion';
    if (d.subtype === 'scroll' || d.teachesSpell) return 'scroll';
    if (d.subtype === 'food' || d.subtype === 'tame' || (d.effect && d.effect.type === 'food')) return 'food';
    if (/llave|linterna|cuerda/.test(id) || d.subtype === 'tool' || d.subtype === 'key') return 'tool';
    return 'other';
  }

  // ============================================================
  // v3.92.0: la carta (boceto D que eligió Anibal) para todos los habitantes
  // ============================================================
  const DOT = {
    better: ['is-better', 'Mejor que lo tuyo'], equipped: ['is-eq', 'Lo tenés puesto'], worse: ['is-worse', 'Peor que lo tuyo'], blocked: ['is-no', 'No lo podés usar'],
    fav: ['is-fav', 'Te encanta'], half: ['is-half', 'Rinde poco'], no: ['is-no', 'No lo comés'],
  };
  function dotHtml(k) { const x = DOT[k]; return x ? `<span class="mn-dot ${x[0]}" title="${x[1]}"></span>` : ''; }
  function dietDot(d) {
    const p = player();
    if (!p || !A.Survival || !A.Survival.isFood || !A.Survival.isFood(d)) return '';
    return dotHtml(A.Survival.foodFor(p, d).kind);
  }
  /** Las hojas: si no entra todo, se pasa de hoja con las flechitas (nunca scroll). */
  function pagerHtml() {
    return `<div class="book-pager" hidden><button class="book-turn" data-book-turn="-1" aria-label="Hoja anterior">‹</button><span class="book-pager-n num"></span><button class="book-turn" data-book-turn="1" aria-label="Hoja siguiente">›</button></div>`;
  }

  // ============================================================
  // v3.106.0: el índice (boceto A que eligió Anibal) para Comprar, Vender y los talleres.
  // A la izquierda las secciones, en el medio la lista en una sola columna (nombres enteros) y
  // a la derecha la ficha. En los talleres, primero "Listos" (lo que ya podés hacer con tu
  // mochila, como un libro de recetas) y "Casi" (ya tenés algún material).
  // ============================================================
  const VERDICT_IC = { better: ['arrow-up', 'Mejor que lo tuyo'], worse: ['arrow-down', 'Peor que lo tuyo'], blocked: ['lock', 'No lo podés usar'], equipped: ['check', 'Lo tenés puesto'] };
  function verdictIc(v) {
    const x = VERDICT_IC[v];
    return x ? `<i class="ix-v is-${v}" title="${x[1]}">${U().icon(x[0], 12)}</i>` : '';
  }
  function gearVerdict(id) {
    if (!['weapon', 'armor', 'accessory', 'bag'].includes(kindOf(id))) return null;
    const v = compare(id).verdict;
    return v && v !== 'same' ? v : null;
  }
  function subLine(id) {
    const st = itemStatsLine(id);
    if (st) return st;
    const g = gainsOf(id)[0];
    return g ? g.text : '';
  }
  /** Un renglón de Comprar o Vender: dibujo, nombre entero, qué es, y a la derecha si conviene y el precio. */
  function ixRow({ d, attr, sel, price, off, qty, mark, cats }) {
    return `
      <button class="ix-row ${sel ? 'is-selected' : ''} ${off ? 'is-pricey' : ''} rarity-${U().esc(d.rarity || 'common')}" ${attr} data-cats="${cats}" title="${U().esc(d.name)}">
        <span class="ix-sprite">${U().itemSprite(d, 32)}</span>
        <span class="ix-tx"><b>${U().esc(d.name)}${qty > 1 ? ` <span class="ix-qty num">×${qty}</span>` : ''}</b><small>${U().esc(subLine(d.id))}</small></span>
        <span class="ix-mark">${mark || ''}</span>
        <span class="ix-price">${U().price(price, 13)}</span>
      </button>`;
  }
  /** La explicación de las marcas (solo las que aparecen). */
  function ixKey(ids, extra) {
    const p = player();
    const seen = new Set();
    for (const id of ids) {
      const v = gearVerdict(id);
      if (v) seen.add(v);
      else {
        const d = U().itemData(id);
        if (p && A.Survival && A.Survival.isFood && A.Survival.isFood(d)) seen.add(A.Survival.foodFor(p, d).kind);
      }
    }
    const out = ['better', 'worse', 'equipped', 'blocked'].filter((k) => seen.has(k)).map((k) => `<span>${verdictIc(k)}${VERDICT_IC[k][1].replace(' que lo tuyo', '').toLowerCase()}</span>`);
    ['fav', 'half', 'no'].filter((k) => seen.has(k)).forEach((k) => out.push(`<span><i class="mn-dot ${DOT[k][0]}"></i>${DOT[k][1].toLowerCase()}</span>`));
    return out.join('') + (extra || '');
  }
  /** El libro con índice: secciones | lista | ficha. `cats`: [{ id, label, icon, n, cls }] o { sec: 'Título' }. */
  function indexBook({ cats, rows, detail, key, tools, def, cls }) {
    return `
      <div class="book-spread is-index ${cls || ''}" data-ix-default="${U().esc(def)}">
        <nav class="ix-nav">
          ${cats.map((c) => c.sec ? `<div class="ix-sec">${U().esc(c.sec)}</div>` : `
            <button class="ix-cat ${c.cls || ''}" data-ix-cat="${U().esc(c.id)}">${c.icon ? `<span class="ix-cat-ic">${U().icon(c.icon, 18)}</span>` : ''}<span class="ix-cat-name">${U().esc(c.label)}</span><small class="num">${c.n}</small></button>`).join('')}
          <div class="ix-bottom">${tools || ''}${key ? `<div class="ix-key">${key}</div>` : ''}</div>
        </nav>
        <section class="ix-list">
          <div class="mk-find">
            <input type="search" data-mk-search aria-label="Buscar en esta sección" maxlength="70" placeholder="${cls.includes('is-craft') ? 'Buscar receta o ingrediente…' : 'Buscar objeto…'}">
            ${cls.includes('is-buy') ? '<label><input type="checkbox" data-mk-pay> Me alcanza</label>' : ''}
            <output aria-live="polite"></output>
          </div>
          <div class="ix-rows" data-ix-rows>${rows}</div>
          <p class="ix-empty" hidden></p>
          <div class="book-foot">${pagerHtml()}</div>
        </section>
        <aside class="book-page is-right shop-side">${detail}</aside>
      </div>`;
  }
  function sepRow(label, cats) { return `<div class="ix-sep" data-cats="${cats}">${U().esc(label)}</div>`; }

  function renderBuy(npc, payload) {
    const all = (npc.sells || []).filter((id) => U().itemData(id));
    const sel = payload.sel && all.includes(payload.sel) ? payload.sel : all[0];
    const groups = SHOP_GROUPS.map(([g, label]) => [g, label, all.filter((id) => shopGroupOf(id) === g).sort((a, b) => priceOf(npc, a) - priceOf(npc, b))]).filter(([, , l]) => l.length);
    const row = (id, g) => {
      const d = U().itemData(id);
      const price = priceOf(npc, id);
      const v = gearVerdict(id);
      return ixRow({ d, attr: `data-shop-sel="${U().esc(id)}"`, sel: sel === id, price, off: !A.Currency.canPay(price), cats: `all ${g}`,
        mark: v ? verdictIc(v) : dietDot(d) });
    };
    const rows = groups.map(([g, label, list]) => sepRow(label, 'all') + list.map((id) => row(id, g)).join('')).join('');
    const cats = [{ id: 'all', label: 'Todo', icon: 'shop', n: all.length }, ...groups.map(([g, label, l]) => ({ id: g, label, n: l.length }))];
    return indexBook({ cats, rows, detail: buyDetail(npc, sel), key: ixKey(all), def: 'all', cls: 'is-buy is-fit' });
  }

  function questNeeds() {
    const need = new Set();
    if (!A.Quests) return need;
    for (const q of A.Quests.activeList()) for (const o of q.objectives) if (o.type === 'collect' || o.type === 'have') need.add(o.item);
    return need;
  }

  // v3.111.0: vender con mostrador. Toda la mochila entra en una sola vista (sin hojas): cada clic pone
  // uno en el mostrador (Mayús + clic, todos), ahí se ajusta con − / + y se vende todo junto de una.
  const CART = { npc: '', items: {} };
  function cartOf(npcId, qtyOf) {
    if (CART.npc !== npcId) { CART.npc = npcId; CART.items = {}; }
    for (const id of Object.keys(CART.items)) {
      const n = Math.min(CART.items[id], qtyOf(id));
      if (n > 0) CART.items[id] = n; else delete CART.items[id];
    }
    return CART.items;
  }
  function sellRows() {
    const p = player();
    return (p.inventory || []).filter((s) => U().itemData(s.itemId) && !(A.Currency.isCoinId && A.Currency.isCoinId(s.itemId)) && !String(s.itemId).startsWith('coin_'));
  }
  function cartHtml(cart, qtyOf, need) {
    const ids = Object.keys(cart);
    if (!ids.length) {
      return `
        <div class="sl-cart is-empty">
          <div class="sl-cart-head">${U().icon('coins', 20)}<b>El mostrador</b></div>
          <div class="sl-cart-hint">
            ${U().icon('coins', 40)}
            <p>Tocá lo que querés vender y va al mostrador.</p>
            <p><kbd>Mayús</kbd> + clic pone todos los que tenés de eso.</p>
            <p>Después vendés todo junto con un solo botón.</p>
          </div>
        </div>`;
    }
    let total = 0;
    let count = 0;
    const lines = ids.map((id) => {
      const d = U().itemData(id);
      const n = cart[id];
      const have = qtyOf(id);
      const each = sellPrice(d);
      total += each * n;
      count += n;
      return `
        <div class="sl-line rarity-${U().esc(d.rarity || 'common')}">
          <span class="sl-line-sprite">${U().itemSprite(d, 28)}</span>
          <span class="sl-line-tx" title="${U().esc(`${d.name}: te paga ${A.Currency.formatPrice(each)} cada uno`)}"><b>${U().esc(d.name)}</b><small class="sl-line-n num">×${n}</small></span>
          <span class="sl-step">
            <button data-sl-minus="${U().esc(id)}" aria-label="Uno menos">−</button>
            <b class="num">${n}</b>
            <button data-sl-plus="${U().esc(id)}" aria-label="Uno más" ${n >= have ? 'disabled' : ''}>+</button>
          </span>
          <button class="sl-of ${n >= have ? 'is-all' : ''}" data-sl-all="${U().esc(id)}" title="Poner todos" ${n >= have ? 'disabled' : ''}>de ${have}</button>
          <span class="sl-line-sub">${U().price(each * n, 12)}</span>
          <button class="sl-x" data-sl-del="${U().esc(id)}" aria-label="Sacar del mostrador">×</button>
        </div>`;
    }).join('');
    const warn = ids.filter((id) => need.has(id)).map((id) => U().itemData(id).name);
    return `
      <div class="sl-cart">
        <div class="sl-cart-head">${U().icon('coins', 20)}<b>El mostrador</b><small class="num">${count} ${count === 1 ? 'cosa' : 'cosas'}</small></div>
        <div class="sl-lines" data-sl-lines>${lines}<p class="sl-more" hidden></p></div>
        ${warn.length ? `<p class="sl-warn">${U().icon('quest', 12)} Ojo: ${U().esc(warn.join(', '))} ${warn.length > 1 ? 'los pide' : 'lo pide'} una misión.</p>` : ''}
        <div class="sl-total"><span>Te paga</span>${U().price(total, 20)}</div>
        <div class="sl-actions">
          <button class="btn-secondary" data-sl-clear>Vaciar</button>
          <button class="btn-primary" data-sl-sell>${count === 1 ? "Vender" : `Vender todo (${count})`}</button>
        </div>
      </div>`;
  }

  function renderSell(npc, payload) {
    const need = questNeeds();
    const rows = sellRows();
    if (!rows.length) return `<p class="npc2-note">${U().icon('bag', 16)}<span>No tenés nada para vender.</span></p>`;
    const qtyOf = (id) => rows.filter((s) => s.itemId === id).reduce((n, s) => n + (s.qty || 1), 0);
    const ids = [...new Set(rows.map((s) => s.itemId))];
    const cart = cartOf(npc.id, qtyOf);
    const groups = SHOP_GROUPS.map(([g, label]) => [g, label, ids.filter((id) => shopGroupOf(id) === g)
      .sort((a, b) => sellPrice(U().itemData(b)) - sellPrice(U().itemData(a)))]).filter(([, , l]) => l.length);
    const row = (id, g) => {
      const d = U().itemData(id);
      const have = qtyOf(id);
      const inCart = cart[id] || 0;
      const v = gearVerdict(id);
      const mark = need.has(id) ? `<span class="mn-dot is-quest" title="Lo pide una misión"></span>` : v ? verdictIc(v) : '';
      const tip = [d.name, subLine(id), `Te paga ${A.Currency.formatPrice(sellPrice(d))} cada uno.`].filter(Boolean).join('\n');
      return `
        <button class="sl-row rarity-${U().esc(d.rarity || 'common')} ${inCart ? 'is-in' : ''} ${inCart >= have ? 'is-all' : ''}" data-sl-add="${U().esc(id)}" data-cats="all ${g}" title="${U().esc(tip)}">
          <span class="sl-sprite">${U().itemSprite(d, 32)}${inCart ? `<b class="sl-badge num">${inCart}</b>` : ''}</span>
          <span class="sl-tx"><b>${U().esc(d.name)}</b><small>${U().esc(subLine(id))}</small></span>
          <span class="sl-have num">${have - inCart > 1 ? `×${have - inCart}` : ''}</span>
          <span class="ix-mark">${mark}</span>
          <span class="ix-price">${U().price(sellPrice(d), 12)}</span>
        </button>`;
    };
    const html = groups.map(([g, , list]) => list.map((id) => row(id, g)).join('')).join('');
    const cats = [{ id: 'all', label: 'Todo', icon: 'bag', n: ids.length }, ...groups.map(([g, label, l]) => ({ id: g, label, n: l.length }))];
    const extra = need.size ? '<span><i class="mn-dot is-quest"></i>lo pide una misión</span>' : '';
    const tools = `<button class="sl-putall" data-sl-putall title="Pone en el mostrador todo lo que se ve en la lista">${U().icon('coins', 14)} Poner todo esto</button>`;
    return indexBook({ cats, rows: html, detail: cartHtml(cart, qtyOf, need), key: ixKey(ids, extra), tools, def: 'all', cls: 'is-sell sell3 is-fit' });
  }

  // v3.114.0: Aprender y Escuela como lista + ficha: a la izquierda todos los poderes (entran
  // siempre, sin hojas) y a la derecha el elegido con todo su texto y un botón grande.
  const PICK_ST = {
    known: ['check', 'is-known'], learn: ['coins', 'is-learn'], ready: ['quest', 'is-learn'], trial: ['quest', 'is-trial'],
    doing: ['hourglass', 'is-trial'], level: ['lock', 'is-locked'], race: ['lock', 'is-locked'], money: ['coins', 'is-poor'],
  };
  function pickBook({ head, items, sel, tab }) {
    const cur = items.find((x) => x.id === sel) || items.find((x) => ['learn', 'ready', 'trial', 'doing'].includes(x.state)) || items.find((x) => x.state !== 'known') || items[0];
    const list = items.map((x) => {
      const st = PICK_ST[x.state] || ['dot', ''];
      return `
        <button class="pk-row ${st[1]} ${cur && cur.id === x.id ? 'is-selected' : ''}" data-pick="${U().esc(x.id)}" data-pick-tab="${tab}">
          <span class="pk-ic">${x.icon}</span>
          <span class="pk-tx"><b>${U().esc(x.name)}</b><small>${U().esc(x.chip || '')}</small></span>
          <span class="pk-st">${x.price != null ? U().price(x.price, 12) : `${U().icon(st[0], 14)}<span>${U().esc(x.stateText || '')}</span>`}</span>
        </button>`;
    }).join('');
    return `
      <div class="book-spread is-pick">
        <section class="pk-list">
          ${head || ''}
          <div class="pk-rows" data-pk-rows>${list}</div>
        </section>
        <aside class="book-page is-right pk-detail">${cur ? cur.detail : ''}</aside>
      </div>`;
  }
  function pickDetail({ icon, name, chip, meta, desc, note, action }) {
    return `
      <div class="pk-card">
        <div class="pk-card-head">
          <span class="pk-card-ic">${icon}</span>
          <div><b class="pk-card-name">${U().esc(name)}</b>${chip ? `<span class="school2-rank">${U().esc(chip)}</span>` : ''}
          ${meta ? `<p class="pk-card-meta">${U().esc(meta)}</p>` : ''}</div>
        </div>
        <p class="pk-card-desc">${U().esc(desc || '')}</p>
        ${note ? `<p class="pk-card-note">${U().esc(note)}</p>` : ''}
        <div class="pk-card-act">${action}</div>
      </div>`;
  }

  function renderLearn(npc, payload = {}) {
    const p = player();
    const spells = (npc.teaches || []).map((id) => A.Data.getById('spells', id)).filter(Boolean);
    const items = spells.map((s) => {
      const known = (p.spells || []).includes(s.id);
      const price = A.NPC.spellPrice(s.id);
      const canPay = A.Currency.canPay(price);
      const why = !known && A.Spellbook && A.Spellbook.canLearn ? A.Spellbook.canLearn(p, s) : {};
      const noRace = !!(why.mageOnly || why.hybridOnly);
      const cost = A.Passives && A.Passives.spellCost ? A.Passives.spellCost(p, s) : s.manaCost;
      const what = s.damage ? `${s.damage} de daño${s.area ? (s.maxTargets ? ` a ${s.maxTargets}` : ' a todos') : ''}` : s.heal ? `cura ${s.heal}${s.selfOnly ? ' (solo a vos)' : ''}` : '';
      const meta = `${what ? `${what} · ` : ''}${cost} de maná${s.cooldown ? ` · cada ${s.cooldown} turnos` : ''}${s.damage ? (s.sure ? ' · no falla' : ' · puede fallar') : ''}`;
      const state = known ? 'known' : noRace ? 'race' : canPay ? 'learn' : 'money';
      const icon = (n) => (A.PowerArt ? A.PowerArt.html(s, n) : A.ItemSprites ? A.ItemSprites.spellIcon(s, { size: n }) : '');
      const action = known ? `<span class="pk-done">${U().icon('check', 16)} Ya lo sabés</span>`
        : noRace ? `<span class="pk-done is-off">${U().icon('lock', 16)} Tu raza no lo puede aprender</span>`
          : `<span class="pk-price">${U().price(price, 18)}</span><button class="btn-primary" data-learn="${U().esc(s.id)}" ${canPay ? '' : 'disabled'}>${canPay ? 'Aprender' : 'No te alcanza'}</button>`;
      return {
        id: s.id, name: s.name, icon: icon(30), chip: meta, state,
        stateText: known ? 'Lo sabés' : noRace ? 'No para tu raza' : '', price: known || noRace ? null : price,
        detail: pickDetail({ icon: icon(56), name: s.name, meta, desc: s.description, action }),
      };
    });
    return pickBook({ items, sel: payload.sel, tab: 'learn' });
  }

  // v3.13: la escuela de tu raza con su maestro: sus poderes y qué te falta para cada uno
  // v3.14: siete poderes (nacimiento, 5, 9, 13, 17, 21 y 25), con una prueba en el 9, el 17 y el 25
  function renderSchool(npc, payload = {}) {
    const p = player();
    const sc = A.Schools ? A.Schools.of(npc.school) : null;
    if (!sc || sc.race !== p.raceId) return `<p class="muted">Enseña a otra raza.</p>`;
    const rows = A.Schools.powers(p);
    const ic = (r, n) => (A.PowerArt && (r.kind === 'spell' || A.PowerArt.has(r.data.id)) ? A.PowerArt.html(r.data, n) : r.kind === 'spell' && A.ItemSprites ? A.ItemSprites.spellIcon(r.data, { size: n }) : U().icon(r.data.icon || 'swords', n));
    const objOf = (r) => { const q = r.trial && A.Quests ? A.Quests.get(r.trial) : null; return q && q.objectives && q.objectives[0] ? (q.objectives[0].text || '') : ''; };
    const items = rows.map((r) => {
      const rankTxt = r.rank === 1 ? 'De nacimiento' : `Nivel ${A.Schools.levelOf(r.rank)}`;
      let meta = '';
      if (r.kind === 'spell') {
        const cost = A.Passives && A.Passives.spellCost ? A.Passives.spellCost(p, r.data) : r.data.manaCost;
        const dice = r.data.damage ? `${A.Schools.diceOf(r.data, p)} de daño${r.data.area ? (r.data.maxTargets ? ` a ${r.data.maxTargets}` : ' a todos') : ''} · ` : '';
        meta = `${dice}${cost} de maná${r.data.cooldown ? ` · cada ${r.data.cooldown} turnos` : ''}`;
      } else if (r.kind === 'tech') meta = `Sin maná · ocupa tu ataque · espera ${r.data.cd} turnos`;
      else meta = 'Sin maná · una vez por pelea';
      let action = '';
      let stateText = '';
      let state = r.state;
      if (r.state === 'known') { action = `<span class="pk-done">${U().icon('check', 16)} ${r.rank === 1 ? 'Lo tenés de nacimiento' : 'Ya lo aprendiste'}</span>`; stateText = r.rank === 1 ? 'Lo tenés' : 'Aprendido'; }
      else if (r.state === 'learn') {
        const canPay = A.Currency.canPay(r.price);
        if (!canPay) state = 'money';
        action = `<span class="pk-price">${U().price(r.price, 18)}</span><button class="btn-primary" data-school-learn="${U().esc(r.id)}" ${canPay ? '' : 'disabled'}>${canPay ? 'Aprender' : 'No te alcanza'}</button>`;
        stateText = '';
      } else if (r.state === 'level') { action = `<span class="pk-done is-off">${U().icon('lock', 16)} Se abre en el nivel ${A.Schools.levelOf(r.rank)} (tenés ${p.level || 1})</span>`; stateText = `Nivel ${A.Schools.levelOf(r.rank)}`; }
      else if (r.state === 'trial') { action = `<button class="btn-primary" data-npc2-tab="talk">Pedir la prueba</button>`; stateText = 'Prueba'; }
      else if (r.state === 'doing') { action = `<span class="pk-done">${U().icon('hourglass', 16)} Prueba en curso</span>`; stateText = 'En curso'; }
      else if (r.state === 'ready') { action = `<button class="btn-primary" data-npc2-tab="talk">Entregar la prueba</button>`; stateText = '¡Lista!'; }
      const objTxt = objOf(r);
      const note = r.state === 'trial' ? `Para aprenderlo, ${npc.name} te pone una prueba: ${objTxt.toLowerCase()}.`
        : r.state === 'doing' ? `Prueba: ${objTxt}. Después volvé acá.` : r.state === 'ready' ? '¡Cumpliste la prueba! Entregala y te lo enseña.'
          : r.state === 'level' && !r.paid ? `Se aprende con una prueba de ${npc.name}.` : '';
      return {
        id: r.id, name: r.name, icon: ic(r, 30), chip: rankTxt, state, stateText, price: r.state === 'learn' ? r.price : null,
        detail: pickDetail({ icon: ic(r, 56), name: r.name, chip: rankTxt, meta, desc: r.text, note, action }),
      };
    });
    const head = `
      <div class="school2-head pk-head">
        <span class="school2-kind">${U().icon(sc.kind === 'discipline' ? 'swords' : 'book', 18)}<span>${sc.kind === 'discipline' ? 'Disciplina' : 'Escuela'}</span></span>
        <b class="school2-name">${U().esc(sc.name)}</b>
        <p class="school2-about">${U().esc(sc.about)}</p>
      </div>`;
    return pickBook({ head, items, sel: payload.sel, tab: 'school' });
  }

  // v3.10: el taller (forja, encantamiento, alquimia) como la tienda: la lista a la izquierda y la
  // ventana del objeto a la derecha (qué es, qué te da, comparado con lo tuyo, materiales y el botón)
  // v3.44: las recetas con trofeos de jefe van aparte, y solo las de jefes que ya conocés
  function bossRecipeKnown(r) {
    if (haveOf(r.trophy) > 0) return true;
    const e = A.Bestiary && A.Bestiary.entry ? A.Bestiary.entry(r.boss) : null;
    return !!(e && (e.killed || 0) > 0);
  }
  function craftGroups(npc, only, inspect) {
    const ws = workshopsOf(npc);
    const here = (r) => ws.includes(r.workshop);
    // primero lo que hace este; dentro, lo que ya podés hacer; después, por nivel
    const sorted = (list) => list.slice().sort((a, b) => (here(b) - here(a)) || (inspect(b.id).ok - inspect(a.id).ok) || ((a.tier || 1) - (b.tier || 1)));
    // v3.194.0: la forja muestra todo lo que se forja o encanta en el mundo, también lo que este no hace
    const groups = [
      ['forge', 'Forja', 'anvil', 'Forjar'], ['alchemy', 'Alquimia', 'potion', 'Preparar'], ['enchant', 'Encantamiento', 'arcane', 'Encantar'],
    ].filter(([w]) => (only === 'alchemy' ? w === 'alchemy' && ws.includes(w) : w !== 'alchemy'))
      .map(([w, label, ic, verb]) => ({
        w, label, ic, verb,
        recipes: sorted(A.Crafting.recipesForWorkshop(w).filter((r) => !r.boss)),
      }));
    if (only !== 'alchemy') {
      const boss = A.Data.recipes.filter((r) => r.boss && r.workshop !== 'alchemy' && bossRecipeKnown(r));
      if (boss.length) groups.unshift({ w: 'boss', label: 'Botín de jefes', ic: 'trophy', verb: 'Forjar', recipes: sorted(boss) });
    }
    return groups.filter((g) => g.recipes.length);
  }
  function haveOf(itemId) {
    const slot = (player().inventory || []).find((s) => s.itemId === itemId);
    return slot ? slot.qty : 0;
  }
  /** v3.194.0: "Druss no puede hacer este objeto. Andá a lo de Grimbold, en Piedrahonda." */
  function elsewhereNote(npc, r) {
    const who = npc.name.split(' ')[0];
    const m = A.Crafting.nearestMaker(r.workshop, npc.region, npc.id);
    const what = r.workshop === 'enchant' ? 'Lo encanta' : 'Lo forja';
    const where = m ? `${what} ${U().esc(m.npc.name)}${m.region ? `, en <b>${U().esc(m.region.name)}</b>` : ''}. Llevá los materiales allá.` : 'Nadie lo hace todavía.';
    return `<div class="craft-elsewhere">${U().icon('map', 18)}<p><b>${U().esc(who)} no puede hacer este objeto.</b> ${where}</p></div>`;
  }
  function craftDetail(r, verb, tab, inspect, npc) {
    if (!r) return `<div class="shop-detail is-empty">${U().icon('anvil', 40)}<p>Tocá una receta para ver qué sale, qué te da y qué materiales faltan.</p></div>`;
    const away = npc && !workshopsOf(npc).includes(r.workshop);
    const check = away ? { ok: false, error: '' } : inspect(r.id);
    const ings = (r.ingredients || []).map((ing) => {
      const d = U().itemData(ing.itemId);
      const have = haveOf(ing.itemId);
      return `<li class="${have >= ing.qty ? 'is-ok' : 'is-missing'}">${U().itemSprite(d, 22)}<span>${ing.qty > 1 ? `${ing.qty} × ` : ''}${U().esc(d ? d.name : ing.itemId)}</span><b class="num">${have}/${ing.qty} · ${have>=ing.qty?'Listo':'Falta '+(ing.qty-have)}</b></li>`;
    }).join('');
    return `
      <div class="shop-detail craft-detail">
        ${itemPanel(r.result)}
        ${r.qty > 1 ? `<p class="shop-hint">Salen ${r.qty}.</p>` : ''}
        <div class="gains-title">Materiales · ${(r.ingredients||[]).filter(i=>haveOf(i.itemId)>=i.qty).length} de ${(r.ingredients||[]).length} reunidos</div>
        <ul class="craft-ings">${ings}</ul>
        ${away ? elsewhereNote(npc, r) : `<div class="shop-buy-row">
          <span class="shop-hint ${check.ok ? 'is-good' : ''}">${check.ok ? 'Tenés todo' : U().esc(check.error || 'Te faltan materiales')}</span>
          <button class="btn-primary" data-craft2="${U().esc(r.id)}" data-craft-tab="${tab}" ${check.ok ? '' : 'disabled'}>${verb}</button>
        </div>`}
      </div>`;
  }

  /** "Casi": ya tenés algo de la receta pero todavía no alcanza. v3.276.0, Anibal: "en Casi deberían
   *  salir los objetos que se pueden craftear con lo que tienes en el inventario" (antes solo salían las
   *  que te faltaban por un material, y casi siempre quedaba vacío). Se ordenan por lo que falta. */
  function isNear(r) {
    return (r.ingredients || []).some((ing) => haveOf(ing.itemId) > 0);
  }
  /** Cuánto te falta (para ordenar "Casi"): primero materiales que faltan, después unidades. */
  function missScore(r) {
    let mats = 0, units = 0;
    (r.ingredients || []).forEach((ing) => {
      const left = Math.max(0, ing.qty - haveOf(ing.itemId));
      if (left) { mats++; units += left; }
    });
    return mats * 1000 + units;
  }
  /** Un renglón del taller, como en un libro de recetas: materiales → lo que sale. */
  function recipeRow(r, g, picked, tab, inspect, npc) {
    const away = !workshopsOf(npc).includes(r.workshop);
    const ok = !away && inspect(r.id).ok;
    const res = U().itemData(r.result) || { name: r.result };
    const ings = r.ingredients || [];
    const missing = ings.filter((ing) => haveOf(ing.itemId) < ing.qty).length;
    const v = gearVerdict(r.result);
    const boss = r.boss ? (A.Data.getById('enemies', r.boss) || {}).name : '';
    const cats = [g.w, away ? 'away' : 'here', ok ? 'ready' : '', !ok && !away && isNear(r) ? 'near' : ''].filter(Boolean).join(' ');
    const slots = ings.map((ing) => {
      const d = U().itemData(ing.itemId) || { name: ing.itemId };
      const have = haveOf(ing.itemId);
      return `<span class="ix-slot ${have >= ing.qty ? 'is-ok' : 'is-miss'}" title="${U().esc(d.name)}: tenés ${have} de ${ing.qty}">${U().itemSprite(d, 24)}${ing.qty > 1 ? `<b class="num">${ing.qty}</b>` : ''}</span>`;
    }).join('<i class="ix-plus">+</i>');
    return `
      <button class="ix-row ix-recipe ${ok ? 'is-ready' : ''} ${away ? 'is-away' : ''} ${picked && picked.r.id === r.id ? 'is-selected' : ''}" data-mk-ingredients="${U().esc(ings.map(i => U().itemData(i.itemId)?.name || '').join(' '))}" data-craft-sel="${U().esc(r.id)}" data-craft-tab="${tab}" data-cats="${cats}" data-miss="${missScore(r)}" title="${U().esc(res.name)}${away ? ` (${U().esc(npc.name.split(' ')[0])} no lo hace)` : ok ? ' (lo podés hacer ya)' : missing ? ` (te ${missing === 1 ? 'falta 1 material' : `faltan ${missing} materiales`})` : ''}">
        <span class="ix-ings">${slots}</span>
        <span class="ix-arrow">→</span>
        <span class="ix-out">${U().itemSprite(res, 32)}${r.qty > 1 ? `<b class="num">${r.qty}</b>` : ''}</span>
        <span class="ix-tx"><b>${U().esc(res.name)}</b><small>${boss ? `<em>${U().esc(boss)}</em> · ` : ''}${U().esc(subLine(r.result))}</small></span>
        <span class="ix-mark">${away ? `<i class="ix-v is-away" title="Se hace en otro lado">${U().icon('map', 12)}</i>` : verdictIc(v)}</span>
      </button>`;
  }

  function renderCraft(npc, only, payload = {}) {
    // Cada consulta se reutiliza solo durante este render. Fabricar vuelve a validar.
    const checks = new Map();
    function inspect(id) {
      if (!checks.has(id)) checks.set(id,A.Crafting.canCraft(id));
      return checks.get(id);
    }
    const groups = craftGroups(npc, only, inspect);
    const tab = only === 'alchemy' ? 'alchemy' : 'craft';
    const all = groups.flatMap((g) => g.recipes.map((r) => ({ r, g })));
    const ws = workshopsOf(npc);
    const isHere = (x) => ws.includes(x.r.workshop);
    const picked = all.find((x) => x.r.id === payload.sel) || all.find((x) => isHere(x) && inspect(x.r.id).ok) || all.find(isHere) || all[0] || null;
    const lead = only === 'alchemy'
      ? `<p class="npc2-note">${U().esc(npc.name.split(' ')[0])} te prepara pociones con lo que juntes al explorar y viajar (hierbas, flores, hongos).</p>`
      : '';
    if (!all.length) return `<div class="craft2">${lead}<p class="npc2-note">No hay recetas.</p></div>`;
    const ready = all.filter((x) => isHere(x) && inspect(x.r.id).ok);
    const near = all.filter((x) => isHere(x) && !inspect(x.r.id).ok && isNear(x.r));
    const rows = all.map((x) => recipeRow(x.r, x.g, picked, tab, inspect, npc)).join('');
    const nHere = all.filter(isHere).length;
    const who = npc.name.split(' ')[0];
    const cats = [
      { id: 'ready', label: 'Listos', icon: 'check', n: ready.length, cls: ready.length ? 'is-ready' : '' },
      { id: 'near', label: 'Casi', icon: 'hourglass', n: near.length },
      ...(only === 'alchemy' || nHere === all.length ? [] : [
        { sec: 'Quién lo hace' },
        { id: 'here', label: `Lo hace ${who}`, icon: 'check', n: nHere },
        { id: 'away', label: 'En otro lado', icon: 'map', n: all.length - nHere },
      ]),
      { sec: 'Todo el taller' },
      ...groups.map((g) => ({ id: g.w, label: g.label, icon: g.ic, n: g.recipes.length })),
    ];
    const key = `<span><i class="ix-slot is-ok"></i>lo tenés</span><span><i class="ix-slot is-miss"></i>te falta</span>${ixKey(all.map((x) => x.r.result))}`;
    return indexBook({
      cats, rows, key,
      detail: (lead ? `<div class="ix-lead">${lead}</div>` : '') + craftDetail(picked && picked.r, picked ? picked.g.verb : '', tab, inspect, npc),
      def: ready.length ? 'ready' : nHere && nHere < all.length ? 'here' : (groups[0] || {}).w,
      cls: 'is-craft craft3 is-fit',
    });
  }

  // v3.114.0: la posada en una sola vista: a la izquierda cómo estás (vida, maná, comida) y a la
  // derecha las dos opciones grandes, cada una con lo que te cambia en números (antes → después).
  function renderInn(npc) {
    const p = player();
    const cost = npc.services.restCost;
    // v3.9: el plato rinde: llena 10 y cura un poco, por un tercio de la cama (antes 5 de comida por la mitad)
    const eatCost = Math.max(2, Math.ceil(cost * 0.3));
    const hp = p.hp || 0, maxHp = p.maxHp || 1;
    const mana = p.mana || 0, maxMana = p.maxMana || 0;
    const food = Math.round(p.food || 0), maxFood = p.maxFood || 20;
    const tired = hp < maxHp || (p.hasMagic && mana < maxMana);
    const hungry = food < maxFood;
    const eatHeal = Math.max(1, Math.round(maxHp * INN_HEAL));
    const bar = (cls, label, now, max, after) => `
      <div class="inn3-bar is-${cls}">
        <div class="inn3-bar-top"><b>${label}</b><span class="num">${now} / ${max}</span></div>
        <div class="inn3-track"><i class="inn3-after" style="width:${Math.min(100, (after / max) * 100)}%"></i><i class="inn3-now" style="width:${Math.min(100, (now / max) * 100)}%"></i></div>
      </div>`;
    const chg = (label, from, to) => (to > from ? `<li><span>${label}</span><b class="num">${from} → ${to}</b><em class="num">+${to - from}</em></li>` : `<li class="is-same"><span>${label}</span><b class="num">${from}</b><em>ya está lleno</em></li>`);
    const sleepFood = Math.min(maxFood, food + 10);
    const opt = (ic, name, desc, list, price, attr, ok, label, why) => `
      <div class="inn3-opt ${ok ? '' : 'is-off'}">
        <div class="inn3-opt-head"><span class="inn3-opt-ic">${U().icon(ic, 34)}</span><div><b>${name}</b><p>${desc}</p></div></div>
        <ul class="inn3-chg">${list}</ul>
        <div class="inn3-opt-act">${why ? `<small>${why}</small>` : ''}<span class="pk-price">${U().price(price, 16)}</span><button class="btn-primary" ${attr} ${ok ? '' : 'disabled'}>${label}</button></div>
      </div>`;
    const canSleep = A.Currency.canPay(cost);
    const canEat = A.Currency.canPay(eatCost) && (hungry || hp < maxHp);
    return `
      <div class="book-spread is-inn3">
        <section class="inn3-me">
          <div class="inn3-me-head">${U().icon('heart', 20)}<b>Cómo estás</b></div>
          ${bar('hp', 'Vida', hp, maxHp, maxHp)}
          ${maxMana ? bar('mana', 'Maná', mana, maxMana, maxMana) : ''}
          ${bar('food', 'Comida', food, maxFood, sleepFood)}
          <p class="inn3-tip">${tired ? 'Con una noche acá quedás como nuevo.' : hungry ? 'Estás entero; si tenés hambre, alcanza con un plato.' : 'Estás entero y comido. No te hace falta nada.'}</p>
        </section>
        <aside class="book-page is-right inn3-opts">
          ${opt('tent', 'Una cama hasta mañana', 'Dormís hasta la mañana y comés algo antes.',
            chg('Vida', hp, maxHp) + (maxMana ? chg('Maná', mana, maxMana) : '') + chg('Comida', food, sleepFood) + '<li class="is-time"><span>Hora</span><b>pasa a la mañana</b></li>',
            cost, 'data-inn="sleep"', canSleep, tired ? 'Dormir' : 'Dormir igual', canSleep ? '' : 'No te alcanza')}
          ${opt('food', 'Un plato caliente', 'Comés algo rico. No pasa el tiempo.',
            chg('Vida', hp, Math.min(maxHp, hp + eatHeal)) + chg('Comida', food, Math.min(maxFood, food + INN_FOOD)),
            eatCost, `data-inn="eat" data-cost="${eatCost}"`, canEat, 'Comer', !A.Currency.canPay(eatCost) ? 'No te alcanza' : !(hungry || hp < maxHp) ? 'Estás lleno' : '')}
        </aside>
      </div>`;
  }

  // ============================================================
  // v3.20: Mejorar (herrero) y Lucirse (mercader)
  // ============================================================

  function renderUpgrade() {
    const p = player();
    const O = A.Oficios;
    const card = (slot) => {
      const u = O.nextUpgrade(p, slot);
      if (!u.item) return `<div class="of-forge is-empty"><span class="of-forge-name">${slot === 'weapon' ? 'Arma' : 'Armadura'}</span><p>${U().esc(u.why)}</p></div>`;
      const lvl = u.lvl || 0;
      const pips = Array.from({ length: O.MAX }, (_, i) => `<i class="${i < lvl ? 'is-on' : ''}"></i>`).join('');
      return `
        <div class="of-forge ${u.max ? 'is-max' : ''}">
          <small class="mk-slot">${slot === 'weapon' ? 'Arma' : 'Armadura'}</small>
          <span class="of-forge-art">${A.ItemSprites ? A.ItemSprites.html(u.item.id, { size: 76 }) : ''}${lvl ? `<b class="of-plus">+${lvl}</b>` : ''}</span>
          <div class="of-forge-info">
            <span class="of-forge-name">${U().esc(u.item.name)}${lvl ? ` <b>+${lvl}</b>` : ''}</span>
            <span class="of-pips" title="${lvl} de ${O.MAX}">${pips}</span>
            <span class="of-forge-now">${lvl ? `Hoy suma ${O.bonusText(slot, lvl)}.` : 'Sin mejorar.'}</span>
            ${u.max ? '<span class="of-forge-next">Está al máximo.</span>' : u.capped ? `<span class="of-forge-wait">${U().esc(u.why)}</span>` : `
              <span class="of-forge-next">En +${u.next}: ${O.bonusText(slot, u.next)}.</span>
              <span class="of-cost">${U().price(u.coins, 14)}<span class="of-gems ${u.have < u.gems ? 'is-short' : ''}">${A.ItemSprites ? A.ItemSprites.html(O.GEM, { size: 18 }) : ''}${u.have}/${u.gems}</span></span>`}
          </div>
          ${!u.ok && !u.max && !u.capped ? `<span class="of-forge-wait">${U().esc(u.why)}</span>` : ''}
          ${u.max || u.capped ? '' : `<button class="btn-mini of-forge-btn" data-upgrade="${slot}" ${u.ok ? '' : 'disabled'} title="${U().esc(u.why || 'Mejorar')}">Mejorar a +${u.next}</button>`}
        </div>`;
    };
    return `
      <div class="book-spread mk-forge">
        <div class="mk-guide">
          <strong>${U().icon('anvil',22)} Herrería</strong>
          <span>Nivel ${p.level} · ${O.capFor(p.level) ? 'Podés mejorar hasta +' + O.capFor(p.level) : 'Primera mejora en nivel 5'}</span>
          <span>${U().itemSprite(O.GEM,22)} ${O.gemsHave(p)} ${O.gemsHave(p) === 1 ? 'gema de temple' : 'gemas de temple'}</span>
        </div>
        ${card('weapon')}
        ${card('armor')}
        <div class="mk-guide mk-levels" title="La mejora queda en la pieza aunque la guardes.">${Array.from({ length: O.MAX }, (_, i) => `<span class="${i < O.capFor(p.level) ? 'unlocked' : ''}">+${i+1} · Nv. ${O.levelFor ? O.levelFor(i+1) : 5+i*4}</span>`).join('')}</div>
      </div>`;
  }

  // v3.114.0: Lucirse como probador: tocás un marco o un título y lo ves puesto en tu retrato
  // antes de comprarlo; abajo del retrato, el botón para comprarlo o ponértelo.
  const TRY = { npc: '', frame: null, title: null };
  function renderStyle(npc) {
    const p = player();
    const O = A.Oficios;
    const look = O.lookOf(p);
    if (TRY.npc !== npc.id) { TRY.npc = npc.id; TRY.frame = null; TRY.title = null; }
    const fr = O.FRAMES.find((f) => f.id === TRY.frame) || look.frame || null;
    const ti = O.TITLES.find((t) => t.id === TRY.title) || look.title || null;
    const state = (kind, def) => {
      const has = O.owned(p, kind, def.id);
      const on = has && ((kind === 'frames' && look.frame && look.frame.id === def.id) || (kind === 'titles' && look.title && look.title.id === def.id));
      const locked = !has && def.minLevel && (p.level || 1) < def.minLevel;
      return { has, on, locked, can: has || (!locked && A.Currency.canPay(def.price)) };
    };
    const tag = (kind, def) => {
      const st = state(kind, def);
      return st.on ? `<span class="st3-tag is-on">${U().icon('check', 11)} Puesto</span>` : st.has ? '<span class="st3-tag is-have">Tuyo</span>'
        : st.locked ? `<span class="st3-tag is-lock">${U().icon('lock', 11)} Nivel ${def.minLevel}</span>` : U().price(def.price, 12);
    };
    const actRow = (kind, def, what) => {
      if (!def) return `<div class="st3-act is-none"><span>${what}</span><em>Ninguno</em></div>`;
      const st = state(kind, def);
      const label = st.on ? 'Sacármelo' : st.has ? 'Ponérmelo' : st.locked ? `Desde nivel ${def.minLevel}` : st.can ? 'Comprar y poner' : 'No te alcanza';
      return `
        <div class="st3-act">
          <span>${what}</span>
          <b>${U().esc(def.name || def.text)}</b>
          ${st.has || st.locked ? '' : `<span class="pk-price">${U().price(def.price, 14)}</span>`}
          <button class="${st.on ? 'btn-secondary' : 'btn-primary'}" data-wear="${kind}:${def.id}" ${st.can ? '' : 'disabled'}>${label}</button>
        </div>`;
    };
    const trying = (TRY.frame && (!look.frame || look.frame.id !== TRY.frame)) || (TRY.title && (!look.title || look.title.id !== TRY.title));
    return `
      <div class="book-spread is-style3">
        <section class="st3-mirror">
          <div class="st3-mirror-head">${U().icon('star', 18)}<b>Así te ven</b>${trying ? '<small>probándote</small>' : ''}</div>
          <div class="st3-portrait">
            <span class="of-frame-art st3-big ${fr ? `lk-${fr.id}` : ''}">${A.Sprites ? A.Sprites.heroFor(p, { size: 92 }) : ''}</span>
            <b class="st3-name">${U().esc(p.name)}</b>
            <i class="st3-title">${ti ? U().esc(ti.text) : '&nbsp;'}</i>
          </div>
          ${actRow('frames', fr, 'Marco')}
          ${actRow('titles', ti, 'Título')}
          <p class="st3-tip">No te hacen más fuerte: son para que se note quién sos. Tu compañero de grupo también los ve.</p>
        </section>
        <aside class="book-page is-right st3-shelf">
          <h4 class="of-sub">Marcos <small>Tocá uno para probártelo.</small></h4>
          <div class="st3-frames">
            ${O.FRAMES.map((f) => `
              <button class="st3-frame ${fr && fr.id === f.id ? 'is-selected' : ''}" data-try="frame:${f.id}" title="${U().esc(f.name)}">
                <span class="of-frame-art lk-${f.id}">${A.Sprites ? A.Sprites.heroFor(p, { size: 34 }) : ''}</span>
                <span class="st3-fname">${U().esc(f.name.replace(/^Marco (de )?/, ''))}</span>
                ${tag('frames', f)}
              </button>`).join('')}
          </div>
          <h4 class="of-sub">Títulos <small>Van debajo de tu nombre.</small></h4>
          <div class="st3-titles">
            ${O.TITLES.map((t) => `
              <button class="st3-titlebtn ${ti && ti.id === t.id ? 'is-selected' : ''}" data-try="title:${t.id}">
                <i>${U().esc(t.text)}</i>${tag('titles', t)}
              </button>`).join('')}
          </div>
        </aside>
      </div>`;
  }

  // ============================================================
  // Render principal
  // ============================================================

  function render(payload) {
    const npc = npcOf(payload.npcId);
    if (!npc) return '<div class="modal"><div class="modal-body">No hay nadie acá.</div></div>';
    // Hablar con alguien cumple los objetivos "hablá con..."
    const news = (payload.news || []).slice();
    if (A.Quests && !payload._talked) {
      const off = A.Bus.on('quest:auto-completed', (e) => news.push(e));
      A.Quests.talkTo(npc.id);
      off();
      payload._talked = true;
    }
    const tabs = tabsFor(npc);
    const legacy = { shop: 'buy', dialog: 'talk', rest: 'inn' };
    let tab = legacy[payload.tab] || payload.tab || 'talk';
    if (!tabs.find((t) => t.id === tab)) tab = tabs[0].id;
    // Si tiene una misión lista o para ofrecer, se abre en Hablar
    const marker = A.Quests ? A.Quests.markerFor(npc.id) : null;
    if (!payload.tab && (marker === 'offer' || marker === 'ready')) tab = 'talk';
    // v3.13: con tu maestro se abre en su escuela (ahí está todo, también la prueba), salvo para entregarla
    if (!payload.tab && tabs.find((t) => t.id === 'school') && marker !== 'ready') tab = 'school';

    if (payload.lineIdx == null) payload.lineIdx = Math.floor(Math.random() * Math.max(1, (npc.dialog || []).length));
    const line = (npc.dialog && npc.dialog.length) ? npc.dialog[payload.lineIdx % npc.dialog.length] : '...';

    let body = '';
    if (tab === 'talk') body = renderTalk(npc, payload);
    else if (tab === 'buy') body = renderBuy(npc, payload);
    else if (tab === 'sell') body = renderSell(npc, payload);
    else if (tab === 'learn') body = renderLearn(npc, payload);
    else if (tab === 'school') body = renderSchool(npc, payload);
    else if (tab === 'craft') body = renderCraft(npc, 'craft', payload);
    else if (tab === 'alchemy') body = renderCraft(npc, 'alchemy', payload);
    else if (tab === 'inn') body = renderInn(npc);
    else if (tab === 'upgrade') body = renderUpgrade(npc);
    else if (tab === 'style') body = renderStyle(npc);

    const newsHtml = news.map((n) => {
      const q = A.Quests.get(n.id);
      return q ? `
        <div class="npc2-news">
          ${U().icon('check', 20)}
          <div><b>Misión cumplida: ${U().esc(q.title)}</b><p>${U().esc(q.done || '')}</p>${U().chips(n.chips)}</div>
        </div>` : '';
    }).join('');

    return `
      <div class="modal npc2 is-book market" role="dialog" aria-modal="true" aria-label="${U().esc(npc.name)}">
        <header class="npc2-head">

          <span class="npc2-portrait">${A.Sprites && A.Sprites.npcHtml ? A.Sprites.npcHtml(npc, { size: 80 }) : ''}</span>
          <div class="npc2-id">
            <h2 class="npc2-name">${U().esc(npc.name)}</h2>
            <div class="npc2-role">${U().esc(npc.roleName || ROLE[npc.role] || npc.role || '')}</div>

            <div class="npc2-say"><span>${U().esc(line)}</span></div>
          </div>
          <div class="mk-funds">
            <small>Tu dinero</small>${A.Currency.walletHtml(17)}
            <span>${U().icon('bag',16)} Mochila <b>${A.State.inventoryUsedSlots()}/${A.State.inventoryCapacity()}</b></span>
          </div>
          <button class="modal-close x-close" data-modal-close aria-label="Cerrar" title="Cerrar (Esc)">×</button>
        </header>
        ${tabs.length > 1 ? `
          <nav class="npc2-tabs" role="tablist">
            ${tabs.map((t) => `
              <button class="npc2-tab ${t.id === tab ? 'is-active' : ''}" data-npc2-tab="${t.id}" role="tab" aria-selected="${t.id === tab}" aria-label="${t.label}" title="${t.label}">
                ${U().icon(t.icon, 18)}<span class="tab-label">${t.label}</span>
                ${t.id === 'talk' && marker ? U().questMark(marker) : ''}
              </button>`).join('')}
          </nav>` : ''}
        <div class="npc2-body">
          <div class="npc2-book is-${tab}">
            ${newsHtml}
            ${/class="book-spread/.test(body) ? body : `<div class="book-spread is-flow"><div class="book-flow" data-book-flow><div class="book-flow-in">${body}</div></div><div class="book-foot">${pagerHtml()}</div></div>`}
          </div>
        </div>
      </div>
    `;
  }

  // v3.51.1: al comprar, vender o elegir algo en la misma pestaña, la ventana se vuelve a dibujar
  // pero queda donde estabas (antes subía hasta arriba del todo)
  function scrollKey(el) { return String(el.className || '').split(/\s+/).filter((c) => c && !/^is-/.test(c)).sort().join('.'); }
  function reopen(payload, extra) {
    const act = document.querySelector('.npc2-tab.is-active');
    const nowTab = (act && act.dataset.npc2Tab) || payload.tab;
    const sameTab = !extra || !extra.tab || extra.tab === nowTab;
    const saved = [];
    if (sameTab) {
      const root = document.querySelector('.modal-overlay');
      if (root) {
        if (root.scrollTop) saved.push(['@overlay', root.scrollTop]);
        root.querySelectorAll('*').forEach((el) => { if (el.scrollTop > 0) saved.push([scrollKey(el), el.scrollTop]); });
      }
    }
    if (extra && extra.tab) payload.tab = extra.tab;
    A.State.openModal('npc', { npcId: payload.npcId, tab: payload.tab, sel: payload.sel, filters: payload.filters, lineIdx: payload.lineIdx, _talked: true, ...extra });
    if (!saved.length) return;
    const restore = () => {
      const root = document.querySelector('.modal-overlay');
      if (!root) return;
      for (const [key, top] of saved) {
        if (key === '@overlay') { root.scrollTop = top; continue; }
        const el = [...root.querySelectorAll('*')].find((x) => scrollKey(x) === key);
        if (el) el.scrollTop = top;
      }
    };
    restore();
    requestAnimationFrame(restore);
  }

  // v3.92.0: las hojas del libro. Lo que no entra pasa a la hoja siguiente (columnas que siguen a la
  // derecha) y se ve con las flechitas. Se acuerda en qué hoja estabas y salta a la de lo elegido.
  const PAGES = {};
  function setupPages(overlay, payload) {
    overlay.querySelectorAll('[data-book-flow]').forEach((box, i) => {
      const inner = box.firstElementChild;
      const pager = box.parentElement.querySelector('.book-pager');
      if (!inner || !pager) return;
      const key = `${payload.npcId}:${(overlay.querySelector('.npc2-tab.is-active') || {}).dataset ? overlay.querySelector('.npc2-tab.is-active').dataset.npc2Tab : ''}:${i}`;
      const gap = parseFloat(getComputedStyle(inner).columnGap) || 0;
      const step = box.clientWidth + gap;
      if (step <= 0) return;
      // v3.114.0: antes de pasar a otra hoja, se aprieta (letra y márgenes más chicos)
      const count = () => Math.max(1, Math.round((inner.scrollWidth + gap) / step));
      if (count() > 1) box.classList.add('is-tight');
      if (count() > 1) box.classList.add('is-tighter');
      const pages = count();
      let page = PAGES[key] || 0;
      const sel = inner.querySelector('.is-selected');
      if (sel) page = Math.floor(sel.offsetLeft / step);
      const show = () => {
        page = Math.max(0, Math.min(pages - 1, page));
        PAGES[key] = page;
        inner.style.transform = page ? `translateX(${-page * step}px)` : '';
        pager.querySelector('.book-pager-n').textContent = `Hoja ${page + 1} de ${pages}`;
        pager.querySelector('[data-book-turn="-1"]').disabled = page === 0;
        pager.querySelector('[data-book-turn="1"]').disabled = page === pages - 1;
      };
      pager.hidden = pages < 2;
      if (pages < 2) inner.style.columnFill = 'balance'; // si entra en una hoja, se reparte parejo en las dos columnas
      pager.querySelectorAll('[data-book-turn]').forEach((b) => b.addEventListener('click', () => { page += Number(b.dataset.bookTurn); show(); }));
      show();
    });
    // la ficha del objeto: si no entra, letra un poco más chica (nunca scroll)
    overlay.querySelectorAll('.book-page.is-right').forEach((pg) => {
      const over = () => pg.scrollHeight > pg.clientHeight + 1 || [...pg.querySelectorAll('.shop-detail')].some((d) => d.scrollHeight > d.clientHeight + 1);
      if (over()) pg.classList.add('is-tight');
      if (over()) pg.classList.add('is-tighter');
    });
  }

  // v3.106.0: el índice. Cada renglón dice en qué secciones va (data-cats); se muestra la sección
  // elegida y, si no entra, se pasa de hoja con las flechitas. Se acuerda la sección por habitante y pestaña.
  const IX = {};
  const IX_EMPTY = { ready: 'Todavía no te alcanza para nada. Fijate en "Casi": ahí está lo que ya empezaste a juntar.', near: 'No tenés ningún material de estas recetas todavía.' };
  function setupIndex(overlay, payload) {
    const sp = overlay.querySelector('.book-spread.is-index');
    if (!sp) return;
    const act = overlay.querySelector('.npc2-tab.is-active');
    const key = `${payload.npcId}:${act ? act.dataset.npc2Tab : ''}`;
    const st = IX[key] || (IX[key] = { cat: sp.dataset.ixDefault, page: null });
    if (!sp.querySelector(`[data-ix-cat="${st.cat}"]`)) st.cat = sp.dataset.ixDefault;
    const box = sp.querySelector('[data-ix-rows]');
    const rows = [...box.children];
    const pager = sp.querySelector('.book-pager');
    const empty = sp.querySelector('.ix-empty');
    const input = sp.querySelector('[data-mk-search]');
    const pay = sp.querySelector('[data-mk-pay]');
    const output = sp.querySelector('.mk-find output');
    const filter = payload.filters[key] ||= { text: '', pay: false };
    input.value = filter.text;
    if (pay) pay.checked = filter.pay;
    const norm = v => v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const names = new Map(rows.map(r => [r, norm((r.querySelector('.ix-tx b,.sl-tx b')?.textContent || '') + ' ' + (r.dataset.mkIngredients || ''))]));
    let pages = [[]];
    const paginate = () => {
      const vis = rows.filter((r) => (r.dataset.cats || '').split(' ').includes(st.cat));
      rows.forEach((r) => { r.hidden = !vis.includes(r); });
      split(vis);
      empty.hidden = vis.length > 0;
      empty.textContent = vis.length ? '' : (IX_EMPTY[st.cat] || 'No hay nada acá.');
    };
    const show = () => {
      st.page = Math.max(0, Math.min(pages.length - 1, st.page || 0));
      rows.forEach((r) => { if (!r.hidden) r.style.display = pages[st.page].includes(r) ? '' : 'none'; });
      pager.hidden = pages.length < 2;
      pager.querySelector('.book-pager-n').textContent = `Hoja ${st.page + 1} de ${pages.length}`;
      pager.querySelector('[data-book-turn="-1"]').disabled = st.page === 0;
      pager.querySelector('[data-book-turn="1"]').disabled = st.page === pages.length - 1;
    };
    // v3.111.0: Vender no usa hojas: todo entra junto y, si no, se aprieta (sin renglón de abajo,
    // más columnas, más chico) hasta que entra. v3.114.0: también Comprar y los talleres (al final,
    // cuadrícula de dibujos como un libro de recetas).
    const fit = () => {
      const term = norm(filter.text.trim());
      const vis = rows.filter(r => (r.dataset.cats || '').split(' ').includes(st.cat)
        && (!term || names.get(r).includes(term))
        && (!filter.pay || !r.classList.contains('is-pricey'))
        && (!(term || filter.pay) || !r.classList.contains('ix-sep')));
      const count = vis.filter(r => !r.classList.contains('ix-sep')).length;
      output.textContent = String(count);
      empty.textContent = term || filter.pay ? 'Sin resultados en esta sección.' : (IX_EMPTY[st.cat] || 'No hay objetos.');
      const side = sp.querySelector('.shop-side');
      if (!sp.classList.contains('is-sell')) {
        const visible = vis.some(r => r.classList.contains('is-selected'));
        side.classList.toggle('mk-unselected', !visible);
        side.dataset.hint = count ? 'Elegí un objeto para ver su ficha.' : 'Probá con otra categoría o búsqueda.';
        side.querySelectorAll('button').forEach(b => { b.inert = !visible; });
      }
      rows.forEach((r) => { r.hidden = !vis.includes(r); r.style.display = ''; });
      pager.hidden = true;
      empty.hidden = vis.length > 0;
      const allSteps = ['', 'fit-1', 'fit-2', 'fit-3', 'fit-4', 'fit-5']; // v3.173.0: fit-5 = cuadrícula con el nombre en un renglón
      allSteps.forEach((c) => c && box.classList.remove(c));
      // v3.279.0, Anibal: "porque son diferentes los casis, debe ser un arreglo general, me gusta más el
      // diseño de la herrera". Los talleres ya no se aprietan a cuadrícula cuando hay muchas recetas:
      // siempre el renglón entero (materiales → lo que sale) y, si no entran, en hojas con las flechitas.
      const listOnly = sp.classList.contains('craft3');
      const steps = listOnly ? [''] : allSteps;
      const fits = () => {
        // v3.171.2: deja 2px de aire; si queda justo, cualquier pixel de más hace aparecer la barra
        // de scroll, la lista se angosta, cambia de columnas y el objeto se va de abajo del mouse
        if (box.scrollHeight > box.clientHeight + 1) return false;
        const top = box.getBoundingClientRect().top;
        const low = vis.reduce((m, r) => Math.max(m, r.getBoundingClientRect().bottom - top), 0);
        return low <= box.clientHeight - 2;
      };
      let ok = false;
      for (const c of steps) {
        if (c) box.classList.add(c);
        if ((ok = fits())) break;
      }
      if (!listOnly || ok) return false;
      pager.hidden = false; // se mide con las flechitas puestas, así la última fila no queda tapada
      split(vis);
      return true;
    };
    // reparte los renglones en hojas del alto de la lista
    const split = (vis) => {
      const H = box.clientHeight;
      const gap = parseFloat(getComputedStyle(box).rowGap) || 0; // el aire entre renglones también ocupa
      pages = [[]];
      let used = 0;
      vis.forEach((r) => {
        const h = r.getBoundingClientRect().height + (used ? gap : 0);
        if (used + h > H + 0.5 && pages[pages.length - 1].length) {
          const cur = pages[pages.length - 1];
          const carry = cur.length && cur[cur.length - 1].classList.contains('ix-sep') ? [cur.pop()] : [];
          pages.push(carry);
          used = carry.reduce((n, x) => n + x.getBoundingClientRect().height, 0);
        }
        pages[pages.length - 1].push(r);
        used += h;
      });
    };
    // v3.276.0: en "Casi" primero lo que está más cerca de salir; en las demás, el orden de siempre.
    const order = () => {
      if (!rows.some((r) => r.dataset.miss)) return;
      const list = st.cat === 'near' ? rows.slice().sort((a, b) => (+a.dataset.miss || 0) - (+b.dataset.miss || 0)) : rows;
      if (list.every((r, i) => box.children[i] === r)) return;
      list.forEach((r) => box.appendChild(r));
    };
    const draw = (jump) => {
      sp.querySelectorAll('[data-ix-cat]').forEach((b) => b.classList.toggle('is-on', b.dataset.ixCat === st.cat));
      order();
      if (sp.classList.contains('is-fit')) {
        if (!fit()) return;
        if (jump) {
          const selRow = rows.find((r) => r.classList.contains('is-selected') && !r.hidden);
          if (selRow) st.page = Math.max(0, pages.findIndex((pg) => pg.includes(selRow)));
        }
        show();
        return;
      }
      rows.forEach((r) => { r.style.display = ''; });
      pager.hidden = false; // se mide con las flechitas puestas, así la última fila no queda tapada
      paginate();
      if (jump) {
        const selRow = rows.find((r) => r.classList.contains('is-selected') && !r.hidden);
        if (selRow) st.page = pages.findIndex((pg) => pg.includes(selRow));
      }
      show();
    };
    sp.querySelectorAll('[data-ix-cat]').forEach((b) => b.addEventListener('click', () => { st.cat = b.dataset.ixCat; st.page = 0; box.scrollTop = 0; draw(false); }));
    pager.querySelectorAll('[data-book-turn]').forEach((b) => b.addEventListener('click', () => { st.page += Number(b.dataset.bookTurn); show(); }));
    const search = () => {
      filter.text = input.value;
      filter.pay = !!pay?.checked;
      box.scrollTop = 0;
      st.page = 0;
      draw(false);
    };
    input.addEventListener('input', search);
    pay?.addEventListener('change', search);
    if (typeof ResizeObserver !== 'undefined') {
      const watch = new ResizeObserver(() => {
        if (!sp.isConnected) { watch.disconnect(); return; }
        draw(false);
      });
      watch.observe(box);
    }
    // si hay muchas secciones y la pantalla es baja, se achican y, si hace falta, se saca la explicación
    const nav = sp.querySelector('.ix-nav');
    if (nav.scrollHeight > nav.clientHeight + 1) nav.classList.add('is-tight');
    if (nav.scrollHeight > nav.clientHeight + 1) nav.classList.add('is-tighter');
    draw(st.page == null);
  }

  function bind(overlay, payload) {
    const npc = npcOf(payload.npcId);
    if (!npc) return;
    const cur = { ...payload, filters: payload.filters || {} }; // misma frase mientras el modal sigue abierto
    setupIndex(overlay, cur);
    setupPages(overlay, payload);

    overlay.querySelectorAll('[data-npc2-tab]').forEach((b) => b.addEventListener('click', () => reopen(cur, { tab: b.dataset.npc2Tab, sel: null })));
    const revealDetail = () => {
      if (window.innerWidth <= 860 || window.innerHeight <= 570) requestAnimationFrame(() => {
        document.querySelector('.market .shop-side')?.scrollIntoView({ block: 'nearest' });
      });
    };
    overlay.querySelectorAll('[data-shop-sel]').forEach((b) => b.addEventListener('click', () => {
      reopen(cur, { tab: 'buy', sel: b.dataset.shopSel });
      revealDetail();
    }));
    overlay.querySelectorAll('[data-buy]').forEach((b) => b.addEventListener('click', () => {
      const r = A.NPC.buy(npc.id, b.dataset.buy);
      if (r.ok) reopen(cur, { tab: 'buy', sel: b.dataset.buy });
      else if (r.error) toast(r.error, 'bad');
    }));
    // v3.111.0: el mostrador de Vender
    const haveOf = (id) => sellRows().filter((s) => s.itemId === id).reduce((n, s) => n + (s.qty || 1), 0);
    const cart = (fn) => (e) => { const items = cartOf(npc.id, haveOf); fn(items, e); reopen(cur, { tab: 'sell' }); };
    const put = (items, id, n) => { items[id] = Math.max(0, Math.min(haveOf(id), n)); if (!items[id]) delete items[id]; };
    overlay.querySelectorAll('[data-sl-add]').forEach((b) => b.addEventListener('click', cart((items, e) => {
      const id = b.dataset.slAdd;
      put(items, id, e.shiftKey ? haveOf(id) : (items[id] || 0) + 1);
    })));
    overlay.querySelectorAll('[data-sl-add]').forEach((b) => b.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      cart((items) => put(items, b.dataset.slAdd, haveOf(b.dataset.slAdd)))(e);
    }));
    overlay.querySelectorAll('[data-sl-plus]').forEach((b) => b.addEventListener('click', cart((items) => put(items, b.dataset.slPlus, (items[b.dataset.slPlus] || 0) + 1))));
    overlay.querySelectorAll('[data-sl-minus]').forEach((b) => b.addEventListener('click', cart((items) => put(items, b.dataset.slMinus, (items[b.dataset.slMinus] || 0) - 1))));
    overlay.querySelectorAll('[data-sl-all]').forEach((b) => b.addEventListener('click', cart((items) => put(items, b.dataset.slAll, haveOf(b.dataset.slAll)))));
    overlay.querySelectorAll('[data-sl-del]').forEach((b) => b.addEventListener('click', cart((items) => put(items, b.dataset.slDel, 0))));
    overlay.querySelectorAll('[data-sl-clear]').forEach((b) => b.addEventListener('click', cart((items) => Object.keys(items).forEach((id) => delete items[id]))));
    overlay.querySelectorAll('[data-sl-putall]').forEach((b) => b.addEventListener('click', cart((items) => {
      overlay.querySelectorAll('[data-sl-add]').forEach((r) => { if (!r.hidden) put(items, r.dataset.slAdd, haveOf(r.dataset.slAdd)); });
    })));
    overlay.querySelectorAll('[data-sl-sell]').forEach((b) => b.addEventListener('click', () => {
      const items = cartOf(npc.id, haveOf);
      let got = 0;
      let n = 0;
      for (const id of Object.keys(items)) {
        const r = A.NPC.sell(id, items[id]);
        if (r.ok) { got += r.copperReceived; n += r.qty; }
        delete items[id];
      }
      if (n && A.Views.Party && A.Views.Party.toast) A.Views.Party.toast(`Le vendiste ${n === 1 ? '1 cosa' : `${n} cosas`} a ${npc.name} por ${A.Currency.formatPrice(got)}.`, 'good', 'coins');
      reopen(cur, { tab: 'sell' });
    }));
    overlay.querySelectorAll('[data-pk-rows]').forEach((box) => {
      if (box.scrollHeight > box.clientHeight + 1) box.classList.add('is-tight');
      if (box.scrollHeight > box.clientHeight + 1) box.classList.add('is-tighter');
      if (box.scrollHeight > box.clientHeight + 1) box.classList.add('is-tightest'); // v3.206.0: escuelas con 13 poderes (hasta el 49)
    });
    // Todas las líneas siguen disponibles para cambiar las cantidades antes de vender.
    overlay.querySelectorAll('[data-sl-lines]').forEach((box) => {
      if (box.scrollHeight > box.clientHeight + 1) box.classList.add('is-tight');
    });
    overlay.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => reopen(cur, { tab: b.dataset.pickTab, sel: b.dataset.pick })));
    overlay.querySelectorAll('[data-learn]').forEach((b) => b.addEventListener('click', () => {
      const r = A.NPC.learnSpell(npc.id, b.dataset.learn);
      if (r.ok) reopen(cur, { tab: 'learn', sel: b.dataset.learn });
    }));
    overlay.querySelectorAll('[data-school-learn]').forEach((b) => b.addEventListener('click', () => {
      const r = A.Schools.learnAt(npc.id, b.dataset.schoolLearn);
      if (r.ok) reopen(cur, { tab: 'school', sel: b.dataset.schoolLearn });
      else if (r.error && A.Views.Party && A.Views.Party.toast) A.Views.Party.toast(r.error, 'bad');
    }));
    overlay.querySelectorAll('[data-craft-sel]').forEach((b) => b.addEventListener('click', () => { reopen(cur, { tab: b.dataset.craftTab || 'craft', sel: b.dataset.craftSel }); revealDetail(); }));
    overlay.querySelectorAll('[data-craft2]').forEach((b) => b.addEventListener('click', () => {
      const rec = A.Data.getById('recipes', b.dataset.craft2);
      if (rec && !workshopsOf(npc).includes(rec.workshop)) return;
      const r = A.Crafting.craft(b.dataset.craft2);
      if (r.ok) { A.Bus.emit('inventory:changed'); reopen(cur, { tab: b.dataset.craftTab || 'craft', sel: b.dataset.craft2 }); }
      else if (r.error) toast(r.error, 'bad');
    }));
    overlay.querySelectorAll('[data-inn]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.inn === 'sleep') {
        const r = A.NPC.restAt(npc.id);
        if (r.ok) {
          if (A.Time) A.Time.passTo('morning');
          A.State.closeModal();
        }
      } else {
        const cost = parseInt(b.dataset.cost, 10) || 5;
        if (!A.Currency.canPay(cost)) return;
        A.Currency.pay(cost);
        A.State.modifyFood(INN_FOOD);
        const pl = A.State.player;
        if (pl && pl.hp < pl.maxHp) A.State.healHp(Math.max(1, Math.round(pl.maxHp * INN_HEAL)));
        A.State.addChronicle({ type: 'rest', text: `Comiste un plato caliente en lo de ${npc.name}.` });
        reopen(cur, { tab: 'inn' });
      }
    }));
    // v3.20
    const toast = (msg, tone) => { if (A.Views.Party && A.Views.Party.toast) A.Views.Party.toast(msg, tone); };
    overlay.querySelectorAll('[data-upgrade]').forEach((b) => b.addEventListener('click', () => {
      const r = A.Oficios.upgrade(b.dataset.upgrade);
      if (r.ok) { toast(`${r.item.name} quedó en +${r.level}.`, 'good'); reopen(cur, { tab: 'upgrade', justForged: b.dataset.upgrade }); } else toast(r.error, 'bad');
    }));
    overlay.querySelectorAll('[data-try]').forEach((b) => b.addEventListener('click', () => {
      const [kind, id] = b.dataset.try.split(':');
      TRY[kind] = id;
      reopen(cur, { tab: 'style' });
    }));
    overlay.querySelectorAll('[data-wear]').forEach((b) => b.addEventListener('click', () => {
      const [kind, id] = b.dataset.wear.split(':');
      const r = A.Oficios.wear(kind, id);
      if (r.ok) { TRY.frame = null; TRY.title = null; reopen(cur, { tab: 'style' }); } else toast(r.error, 'bad');
    }));
    overlay.querySelectorAll('[data-quest-accept]').forEach((b) => b.addEventListener('click', () => {
      if (A.Quests.accept(b.dataset.questAccept)) reopen(cur, { tab: 'talk' });
    }));
    overlay.querySelectorAll('[data-quest-turnin]').forEach((b) => b.addEventListener('click', () => {
      const res = A.Quests.turnIn(b.dataset.questTurnin);
      if (res && res.full) { if (A.Views.Party && A.Views.Party.toast) A.Views.Party.toast(res.error, 'bad'); return; }
      if (res) reopen(cur, { tab: 'talk', news: [{ id: res.quest.id, chips: res.chips }] });
    }));
  }

  A.ModalViews = A.ModalViews || {};
  A.ModalViews.npc = { render, bind };
  // v3.9: la misma comparación sirve para la ficha del objeto, las misiones y la forja
  A.ItemCompare = { compare, cmpBox, usesHtml, verdictBadge, itemStatsLine, kindOf, gainsOf, gainsHtml };
})(window.Aventurs);
