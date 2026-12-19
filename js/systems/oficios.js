/* ============================================================
   Aventurs — Oficios: en qué gastar la plata (v3.20)

   Herrero   - mejora el arma y la armadura que tenés puestas, de +1 a +5 (v3.187.0: hasta +8).
               Cada nivel pide monedas (según lo que vale la pieza) y
               Gemas de temple (1, 2, 3, 4 y 5: quince para llegar a +5; v3.187.0: 6, 7 y 8 más hasta +8).
               Cada + da un punto: el arma, precisión en +1, +3 y +4 y
               daño en +2 y +5; la armadura, defensa y armadura igual.
               Con tu nivel: +1 desde el 5, +2 desde el 9 ... +5 desde el 21.
               v3.187.0 (tope 40): +6 desde el 29, +7 desde el 33 y +8 desde el 37.
               v3.193.0 (tope 50): +9 desde el 41, +10 desde el 45 y +11 desde el 49.
               La mejora queda en esa pieza (p.forge[id]) aunque la guardes.
   Lucirse   - marcos para tu retrato y títulos (p.look, p.owned).
   ============================================================ */

(function (A) {
  'use strict';

  const MAX = 11; // v3.187.0: antes 5 · v3.193.0: hasta +11 (tope 50)
  const GEM = 'gema_temple';
  /** Parte del valor de la pieza que cuesta cada nivel (+1 a +5): llegar a +5 sale 15 veces lo que vale. */
  const COST_MULT = [2, 4, 7, 11, 16, 22, 29, 37, 46, 56, 67]; // v3.21.3: más caro (antes 0.8, 1.6, 2.8, 4, 6)
  const GEMS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const MIN_COST = [100, 250, 500, 900, 1500, 2400, 3600, 5200, 7200, 9600, 12500]; // v3.21.3: antes 30, 60, 120, 200, 320

  function St() { return A.State; }
  function gearOf(p, slot) {
    const id = p && p.equipment ? p.equipment[slot] : null;
    if (!id) return null;
    return A.Data.getById(slot === 'weapon' ? 'weapons' : 'armors', id);
  }

  // ---------------- Herrero ----------------

  function levelOf(p, id) { return (p && p.forge && id && p.forge[id]) || 0; }

  /** Lo que suma una pieza con esa mejora. */
  // v3.20 (medido): cada nivel suma 1 punto, más precisión que daño (el daño pesa mucho más en la pelea).
  // +1 precisión · +2 daño · +3 precisión · +4 precisión · +5 daño (la armadura igual: defensa y armadura)
  // v3.187.0: +6 precisión · +7 daño · +8 precisión
  // v3.193.0: +9 precisión · +10 daño · +11 precisión
  const SOFT = [0, 1, 1, 2, 3, 3, 4, 4, 5, 6, 6, 7];
  const HARD = [0, 0, 1, 1, 1, 2, 2, 3, 3, 3, 4, 4];
  function bonusAt(slot, lvl) {
    const l = Math.max(0, Math.min(MAX, lvl || 0));
    return slot === 'weapon' ? { damage: HARD[l], precision: SOFT[l], armor: 0, defense: 0 } : { damage: 0, precision: 0, armor: HARD[l], defense: SOFT[l] };
  }

  /** Hasta qué + te deja llegar el herrero con tu nivel: +1 desde el 5, +2 desde el 9... +5 desde el 21. */
  function capFor(level) {
    const T = A.Balance && A.Balance.Tope; const L = T ? Math.ceil(T.lvOld(level || 1)) : (level || 1); // v3.232.0: tope 40, cuenta en la escala vieja
    if (L >= 29) return Math.min(MAX, 5 + Math.floor((L - 25) / 4)); // v3.187.0: +6 en el 29, +7 en el 33, +8 en el 37 · v3.193.0: +9 en el 41, +10 en el 45, +11 en el 49
    return Math.max(0, Math.min(5, Math.floor((L - 1) / 4)));
  }
  /** v3.187.0: desde qué nivel se puede llegar a cada + (para la guía del herrero). */
  function levelFor(plus) { const top = (A.Balance && A.Balance.MAX_LEVEL) || 50; for (let L = 1; L <= top; L++) if (capFor(L) >= plus) return L; return top; }

  /** Lo que suman el arma y la armadura mejoradas que tenés puestas. */
  function gearBonus(p) {
    const out = { damage: 0, precision: 0, armor: 0, defense: 0 };
    if (!p || !p.forge || !p.equipment) return out;
    for (const slot of ['weapon', 'armor']) {
      const lvl = levelOf(p, p.equipment[slot]);
      if (!lvl) continue;
      const b = bonusAt(slot, lvl);
      for (const k of Object.keys(out)) out[k] += b[k];
    }
    return out;
  }

  function bonusText(slot, lvl) {
    const b = bonusAt(slot, lvl);
    const bits = [];
    if (b.damage) bits.push(`+${b.damage} de daño`);
    if (b.precision) bits.push(`+${b.precision} de precisión`);
    if (b.armor) bits.push(`+${b.armor} de armadura`);
    if (b.defense) bits.push(`+${b.defense} de defensa`);
    return bits.join(' y ') || 'nada';
  }

  function gemsHave(p) {
    return ((p && p.inventory) || []).filter((s) => s.itemId === GEM).reduce((n, s) => n + (s.qty || 0), 0);
  }

  /** Lo que pide el próximo nivel de la pieza puesta en ese lugar. */
  function nextUpgrade(p, slot) {
    const item = gearOf(p, slot);
    if (!item) return { item: null, slot, ok: false, why: slot === 'weapon' ? 'No tenés un arma puesta.' : 'No tenés una armadura puesta.' };
    const lvl = levelOf(p, item.id);
    if (lvl >= MAX) return { item, slot, lvl, max: true, ok: false, why: `Ya está en +${MAX}: más no se puede.` };
    const cap = capFor(p.level);
    if (lvl >= cap) return { item, slot, lvl, ok: false, capped: true, why: cap === 0 ? 'Recién desde el nivel 5 te mejoro algo: antes no aguantás el acero templado.' : `Con tu nivel llego hasta +${cap}. +${cap + 1} recién desde el nivel ${(cap + 1) * 4 + 1}.` };
    const coins = Math.max(MIN_COST[lvl], Math.round((item.value || 0) * COST_MULT[lvl]));
    const gems = GEMS[lvl];
    const have = gemsHave(p);
    let why = '';
    if (have < gems) why = `Te faltan ${gems - have} ${gems - have === 1 ? 'Gema de temple' : 'Gemas de temple'}.`;
    else if (!A.Currency.canPay(coins)) why = 'No te alcanza la plata.';
    return { item, slot, lvl, next: lvl + 1, coins, gems, have, ok: !why, why };
  }

  function upgrade(slot) {
    const p = St().player;
    const u = nextUpgrade(p, slot);
    if (!u.ok) return { ok: false, error: u.why };
    if (!A.Currency.pay(u.coins)) return { ok: false, error: 'No te alcanza la plata.' };
    let left = u.gems;
    while (left > 0) {
      const s = p.inventory.find((x) => x.itemId === GEM);
      if (!s) break;
      const take = Math.min(left, s.qty);
      St().removeItem(GEM, take);
      left -= take;
    }
    p.forge = p.forge || {};
    p.forge[u.item.id] = u.next;
    St().addChronicle({ type: 'craft', text: `El herrero dejó ${u.item.name} en +${u.next}.` });
    St().persist();
    A.Bus.emit('inventory:changed');
    return { ok: true, item: u.item, level: u.next };
  }

  /** "Espada larga +3" (o el nombre solo, sin mejora). */
  function nameWith(p, item) {
    if (!item) return '';
    const lvl = levelOf(p, item.id);
    return lvl ? `${item.name} +${lvl}` : item.name;
  }

  // ---------------- Lucirse ----------------

  const FRAMES = [
    { id: 'bronce', name: 'Marco de bronce', price: 300, color: '#b87333' },
    { id: 'plata', name: 'Marco de plata', price: 1500, color: '#cfd6dc' },
    { id: 'esmeralda', name: 'Marco de esmeralda', price: 4000, color: '#3fae6a' },
    { id: 'zafiro', name: 'Marco de zafiro', price: 4000, color: '#3f7fd6' },
    { id: 'rubi', name: 'Marco de rubí', price: 8000, color: '#d23a4a' },
    { id: 'amatista', name: 'Marco de amatista', price: 8000, color: '#9a5ad0' },
    { id: 'obsidiana', name: 'Marco de obsidiana', price: 25000, color: '#2a2230' },
    { id: 'estelar', name: 'Marco estelar', price: 100000, color: '#8fd8ff', minLevel: 15 },
  ];
  const TITLES = [
    { id: 'caminos', text: 'de los Caminos', price: 200 },
    { id: 'sinmiedo', text: 'Sin Miedo', price: 800 },
    { id: 'corazon', text: 'Corazón de Hierro', price: 2500, minLevel: 5 },
    { id: 'tormenta', text: 'Ojo de la Tormenta', price: 6000, minLevel: 8 },
    { id: 'rompe', text: 'Rompemontañas', price: 12000, minLevel: 10 },
    { id: 'sombra', text: 'Sombra del Reino', price: 30000, minLevel: 12 },
    { id: 'leyenda', text: 'Leyenda Viva', price: 150000, minLevel: 18 },
  ];

  function owned(p, kind, id) { return !!(p && p.owned && (p.owned[kind] || []).includes(id)); }

  function lookOf(p) {
    const l = (p && p.look) || {};
    const frame = FRAMES.find((f) => f.id === l.frame) || null;
    const title = TITLES.find((t) => t.id === l.title) || null;
    return { frame, title };
  }

  /** v3.21.8: la clase del marco (lk-xxx) de un héroe o de la ficha de un compañero ('' si no tiene). */
  function frameCls(x) {
    const l = x && x.look;
    const id = l ? (typeof l.frame === 'string' ? l.frame : l.frame && l.frame.id) : null;
    return id && FRAMES.some((f) => f.id === id) ? `lk-${id}` : '';
  }

  /** Compra (si no la tenía) y se la pone; si ya la tenía puesta, se la saca. */
  function wear(kind, id) {
    const p = St().player;
    const list = kind === 'frames' ? FRAMES : TITLES;
    const def = list.find((x) => x.id === id);
    if (!p || !def) return { ok: false, error: 'No existe.' };
    p.owned = p.owned || { frames: [], titles: [] };
    p.owned[kind] = p.owned[kind] || [];
    p.look = p.look || {};
    const key = kind === 'frames' ? 'frame' : 'title';
    if (!owned(p, kind, id)) {
      if (def.minLevel && (p.level || 1) < def.minLevel) return { ok: false, error: `Se vende desde el nivel ${def.minLevel}.` };
      if (!A.Currency.pay(def.price)) return { ok: false, error: 'No te alcanza la plata.' };
      p.owned[kind].push(id);
      St().addChronicle({ type: 'note', text: kind === 'frames' ? `Te compraste un ${def.name.toLowerCase()} para tu retrato.` : `Ahora te dicen "${def.text}".` });
      p.look[key] = id;
    } else {
      p.look[key] = p.look[key] === id ? null : id;
    }
    St().persist();
    A.Bus.emit('inventory:changed');
    return { ok: true };
  }

  A.Oficios = {
    MAX, GEM, levelFor, levelOf, bonusAt, capFor, bonusText, gearBonus, nextUpgrade, upgrade, nameWith, gemsHave,
    FRAMES, TITLES, owned, lookOf, frameCls, wear,
  };
})(window.Aventurs);
