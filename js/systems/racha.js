/* ============================================================
   Aventurs — Expedición: seguir explorando o volver (v3.244.0)

   Pedido de Anibal: que explorar no sea solo tocar un botón.
   Explorar seguido en la misma zona arma una expedición:
     - cada escena que sale bien guarda algo en la bolsa de la
       expedición (monedas y experiencia), y cuanto más larga la racha,
       más vale todo (+10% por paso, sin tope);
     - cada paso sube el peligro: más adentro aparecen más élites;
     - "Volver con el botín" te lo da todo y la racha vuelve a cero;
     - si perdés una pelea durante la expedición, se pierde la mitad.
   Si te vas de la zona o descansás, se cobra solo (no se pierde nada).

   Se guarda en cada héroe (p.racha). En grupo, el anfitrión la lleva
   para todos los que exploran juntos (cada uno cobra la suya).
   ============================================================ */

(function (A) {
  'use strict';

  const STEP_BONUS = 0.1; // cuánto más vale la bolsa por cada paso
  const SAFE_STEPS = 3;   // hasta acá el peligro no cambia nada

  function heroes() { return A.Explore && A.Explore.groupHeroes ? A.Explore.groupHeroes() : [A.State.player]; }
  function me() { return A.State.player; }

  function of(p) {
    p = p || me();
    const r = p && p.racha;
    return r && r.regionId && r.steps > 0 ? r : null;
  }

  /** Cuánto vale la bolsa ahora (con la racha). */
  function mult(r) { return r ? 1 + STEP_BONUS * Math.max(0, r.steps - 1) : 1; }
  function value(r) {
    if (!r) return { coins: 0, xp: 0 };
    const m = mult(r);
    return { coins: Math.round((r.coins || 0) * m), xp: Math.round((r.xp || 0) * m) };
  }
  /** 0..1 para la barra de peligro (llega al rojo en el paso 10, y sigue subiendo después). */
  function danger(r) { return r ? Math.min(1, Math.max(0, r.steps - 1) / 9) : 0; }
  /** Chance de que una criatura del paso sea élite por el peligro. */
  function eliteChance(r) { return r && r.steps > SAFE_STEPS ? Math.min(0.9, (r.steps - SAFE_STEPS) * 0.12) : 0; }

  /** Antes de explorar: si la expedición era de otra zona, se cobra. */
  function beforeExplore(region) {
    for (const h of heroes()) {
      const r = h && h.racha;
      if (r && r.regionId && r.regionId !== region.id) A.State.withHero(h, () => cashIn({ quiet: false, one: true }));
    }
  }

  /** Cada escena es un paso más (y más adentro, más peligro). */
  function onScene(sc, region) {
    let step = 0;
    for (const h of heroes()) {
      if (!h) continue;
      if (!h.racha || h.racha.regionId !== region.id) h.racha = { regionId: region.id, steps: 0, coins: 0, xp: 0, trail: [] };
      h.racha.steps += 1;
      step = Math.max(step, h.racha.steps);
    }
    const r = of(me()) || { steps: step };
    sc.racha = { step: r.steps, danger: danger(r) };
    // más adentro: más élites
    const ch = eliteChance(r);
    if (ch > 0 && Array.isArray(sc.enemies) && sc.enemies.length && !sc.enemies.some((e) => e.elite) && Math.random() < ch && A.Encounter && A.Encounter.makeElite) {
      const lead = sc.enemies.slice().sort((a, b) => (b.tier || 1) - (a.tier || 1))[0];
      if (lead && lead.category !== 'boss') {
        A.Encounter.makeElite(lead);
        sc.racha.elite = true;
        sc.text = `${sc.text} Tan adentro de la zona, las criaturas son más duras.`;
      }
    }
  }

  /** Lo que guarda una escena en la bolsa: sale bien (o no había tirada) y no termina en pelea. */
  function afterResult(sc, res, region) {
    if (!sc || !res || !sc.racha) return;
    const ok = res.success !== false && !res.fight;
    const tier = sc.tier || 1;
    const coins = ok ? Math.max(1, Math.round(A.Explore.coinUnit(tier) * (res.roll ? 0.7 : 0.4))) : 0;
    const xp = ok ? Math.max(1, Math.round(A.Explore.xpUnit(tier) * (res.roll ? 0.2 : 0.1))) : 0;
    for (const h of heroes()) {
      const r = h && h.racha;
      if (!r || r.regionId !== region.id) continue;
      r.coins = (r.coins || 0) + coins;
      r.xp = (r.xp || 0) + xp;
      r.trail = (r.trail || []).concat([{ t: (sc.stepTitle || sc.title || '').slice(0, 24), ok: res.success !== false && !res.mimic }]).slice(-6);
    }
    const r = of(me());
    res.racha = r ? { step: r.steps, coins: value(r).coins, xp: value(r).xp, added: r ? Math.round(coins * mult(r)) : coins, addedXp: r ? Math.round(xp * mult(r)) : xp, danger: danger(r), mult: mult(r) } : null;
  }

  /** Volver con el botín: cada héroe cobra su bolsa. opts.one: solo el héroe en contexto. */
  function cashIn(opts = {}) {
    const list = opts.one ? [me()] : heroes();
    let mine = null;
    for (const h of list) {
      const r = h && h.racha;
      if (!r) continue;
      const v = value(r);
      h.racha = null;
      if (!v.coins && !v.xp) continue;
      A.State.withHero(h, () => {
        const chips = [];
        if (v.coins > 0) { A.Currency.add(v.coins); chips.push({ kind: 'coins', value: v.coins }); }
        if (v.xp > 0) { A.Rewards.gainXp(v.xp); chips.push({ kind: 'xp', value: v.xp }); }
        const line = chips.map(A.Explore.chipText).filter(Boolean).join(', ');
        A.State.addChronicle({ type: 'loot', text: `Volviste de la expedición (${r.steps} ${r.steps === 1 ? 'paso' : 'pasos'}) con ${line}.` });
        if (h === me()) mine = { steps: r.steps, chips };
      });
    }
    if (mine && !opts.quiet) A.Bus.emit('racha:cashed', mine);
    A.Bus.emit('inventory:changed');
    A.State.persist();
    return mine;
  }

  /** Perder una pelea en medio de la expedición: se pierde la mitad. */
  function onDefeat() {
    for (const h of heroes()) {
      const r = h && h.racha;
      if (!r) continue;
      r.coins = Math.floor((r.coins || 0) / 2);
      r.xp = Math.floor((r.xp || 0) / 2);
      r.lost = true;
      A.State.withHero(h, () => A.State.addChronicle({ type: 'note', text: 'Perdiste la pelea: se te cayó la mitad de lo que llevabas en la expedición.' }));
    }
  }

  if (A.Bus) {
    A.Bus.on('combat:ended', (e) => { if (e && e.result === 'defeat') onDefeat(); });
    // irse de la zona o descansar: se cobra solo
    A.Bus.on('travel:started', () => { if (of(me())) cashIn(); });
    A.Bus.on('rest:done', () => { if (of(me())) cashIn(); });
  }

  A.Racha = { of, value, mult, danger, eliteChance, beforeExplore, onScene, afterResult, cashIn, onDefeat, STEP_BONUS };
})(window.Aventurs);
