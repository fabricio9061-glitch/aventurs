/* ============================================================
   Aventurs — Crafting system (v1.4.0)
   Crea items a partir de recetas. Solo se accede desde NPC herrero
   en regiones safe.

   API:
     canCraft(recipeId)        -> { ok, missing? [{itemId, qty, have}] }
     craft(recipeId)           -> { ok, error? }
     recipesForWorkshop(ws)    -> array de recetas
   ============================================================ */

(function (A) {
  'use strict';

  function recipesForWorkshop(workshop) {
    return A.Data.recipes.filter((r) => r.workshop === workshop);
  }

  function canCraft(recipeId) {
    const recipe = A.Data.getById('recipes', recipeId);
    if (!recipe) return { ok: false, error: 'Receta no encontrada.' };
    const p = A.State.player;
    const missing = [];
    for (const ing of recipe.ingredients || []) {
      const slot = p.inventory.find((s) => s.itemId === ing.itemId);
      const have = slot ? slot.qty : 0;
      if (have < ing.qty) {
        missing.push({ itemId: ing.itemId, qty: ing.qty, have });
      }
    }
    if (missing.length > 0) return { ok: false, missing };

    // Verificar espacio: contar slots usados después de consumir ingredientes y agregar resultado.
    // Un ingrediente que se consume EXACTAMENTE (have === qty) y no es coin libera sus espacios.
    let projectedUsed = A.State.inventoryUsedSlots();
    for (const ing of recipe.ingredients || []) {
      const slot = p.inventory.find((s) => s.itemId === ing.itemId);
      const item = A.Data.getById('items', ing.itemId);
      const isCoin = item && item.subtype === 'coin';
      if (slot && slot.qty === ing.qty && !isCoin) projectedUsed -= A.State.itemSlots(ing.itemId);
    }
    // Resultado: si ya hay slot stackeable con espacio, no agrega nuevo. Si no, reserva el tamaño real.
    const result = A.Data.getById('items', recipe.result) ||
                   A.Data.getById('weapons', recipe.result) ||
                   A.Data.getById('armors', recipe.result);
    const exists = p.inventory.find((s) => s.itemId === recipe.result);
    const stackable = result && result.stack && result.stack > 1 && exists;
    // v3.13: no se fabrica más de lo que podés llevar
    if (A.State.itemAtCap && A.State.itemAtCap(recipe.result)) return { ok: false, error: `Ya llevás el máximo de ${result.name} (${result.stack}).` };
    if (!stackable) projectedUsed += A.State.itemSlots(recipe.result);

    if (projectedUsed > A.State.inventoryCapacity()) {
      return { ok: false, error: 'Mochila llena.' };
    }

    return { ok: true };
  }

  function craft(recipeId) {
    const recipe = A.Data.getById('recipes', recipeId);
    if (!recipe) return { ok: false, error: 'Receta no encontrada.' };
    const check = canCraft(recipeId);
    if (!check.ok) {
      if (check.missing) return { ok: false, error: 'Faltan materiales.' };
      return { ok: false, error: check.error };
    }
    // Consumir ingredientes
    for (const ing of recipe.ingredients || []) {
      A.State.removeItem(ing.itemId, ing.qty);
    }
    // Agregar resultado
    A.State.addItem(recipe.result, 1);
    const result = A.Data.getById('items', recipe.result) ||
                   A.Data.getById('weapons', recipe.result) ||
                   A.Data.getById('armors', recipe.result);
    const resultName = result ? result.name : recipe.result;
    A.State.addChronicle({
      type: 'craft',
      text: `Creaste ${resultName} en el taller.`,
    });
    A.Bus.emit('craft:success', { recipeId, result: recipe.result });
    return { ok: true };
  }

  // v3.194.0: quién hace cada taller y cuál te queda más cerca (pedido de Anibal: que cada forja
  // te diga "este no lo hace, andá a tal lugar").
  function workshopsOf(npc) {
    if (!npc) return [];
    if (Array.isArray(npc.crafts)) return npc.crafts;
    return npc.role === 'blacksmith' ? ['forge', 'enchant'] : [];
  }
  function makersOf(workshop) {
    return (A.Data.npcs || []).filter((n) => workshopsOf(n).includes(workshop));
  }
  /** Saltos de camino desde una región a todas las demás (los caminos van para los dos lados). */
  function hopsFrom(regionId) {
    const regions = A.Data.regions || [];
    const adj = new Map(regions.map((r) => [r.id, new Set()]));
    for (const r of regions) for (const c of r.connections || []) {
      if (!adj.has(c)) adj.set(c, new Set());
      adj.get(r.id).add(c); adj.get(c).add(r.id);
    }
    const dist = new Map([[regionId, 0]]);
    const queue = [regionId];
    while (queue.length) {
      const cur = queue.shift();
      for (const nx of adj.get(cur) || []) if (!dist.has(nx)) { dist.set(nx, dist.get(cur) + 1); queue.push(nx); }
    }
    return dist;
  }
  function tierOf(regionId) {
    const r = A.Data.getById('regions', regionId);
    return r && Array.isArray(r.tier) ? r.tier[0] : (r && r.tier) || 0;
  }
  /** El que hace ese taller más cerca de una región: { npc, region } o null. */
  function nearestMaker(workshop, fromRegion, exceptId) {
    const list = makersOf(workshop).filter((n) => n.id !== exceptId);
    if (!list.length) return null;
    const dist = fromRegion ? hopsFrom(fromRegion) : new Map();
    const t0 = tierOf(fromRegion);
    const score = (n) => (dist.has(n.region) ? dist.get(n.region) : 1000 + Math.abs(tierOf(n.region) - t0));
    const best = list.slice().sort((a, b) => score(a) - score(b))[0];
    return { npc: best, region: A.Data.getById('regions', best.region) || null };
  }

  A.Crafting = {
    canCraft,
    craft,
    recipesForWorkshop,
    workshopsOf,
    makersOf,
    nearestMaker,
  };
})(window.Aventurs);
