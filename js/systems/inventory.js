/* ============================================================
   Aventurs — Inventory
   Equipar arma/armadura/accesorio, usar consumibles, tirar items.
   La capacidad y el storage están en State; este system aplica reglas.
   Lo que hace cada poción, comida o pergamino vive en ItemFx.
   ============================================================ */

(function (A) {
  'use strict';

  /**
   * Devuelve el "slot type" de un item: 'weapon', 'armor', 'accessory', 'consumable', 'scroll', 'material', 'misc'.
   */
  function classifyItem(itemId) {
    if (!itemId) return null;
    if (A.Data.getById('weapons', itemId)) return 'weapon';
    if (A.Data.getById('armors', itemId)) return 'armor';
    const item = A.Data.getById('items', itemId);
    if (!item) return null;
    if (item.subtype === 'accessory') return 'accessory';
    if (item.subtype === 'potion' || item.subtype === 'food') return 'consumable';
    if (item.subtype === 'scroll' || item.subtype === 'scroll_spell') return 'scroll';
    if (item.subtype === 'tame') return 'tame';
    if (item.subtype === 'material') return 'material';
    if (item.subtype === 'bag') return 'bag';
    return item.subtype || 'misc';
  }

  /**
   * Resuelve el "objeto Data" de un id, sea arma, armadura o item.
   */
  function resolveData(itemId) {
    return (
      A.Data.getById('weapons', itemId) ||
      A.Data.getById('armors', itemId) ||
      A.Data.getById('items', itemId) ||
      null
    );
  }

  /**
   * Equipa un item del inventario.
   * Si ya hay algo equipado en ese slot, lo devuelve al inventario.
   */
  /** v3.3: por qué no lo podés equipar ('' si podés). */
  let lastError = '';
  function cantEquipWhy(itemId) {
    const p = A.State.player;
    if (!p) return '';
    const kind = classifyItem(itemId);
    const current = p.equipment?.[kind];
    if (current && !A.State.roomForItems([[current, 1]], [[itemId, 1]]).ok) {
      return 'Falta espacio en la mochila para guardar la pieza que llevás puesta.';
    }
    if (kind !== 'weapon' || !A.Balance || !A.Balance.canWield) return '';
    const r = A.Balance.canWield(p, resolveData(itemId));
    return r.ok ? '' : r.why;
  }

  function equip(itemId) {
    lastError = '';
    const p = A.State.player;
    if (!p) return false;

    const kind = classifyItem(itemId);
    if (kind !== 'weapon' && kind !== 'armor' && kind !== 'accessory') return false;

    // Verificar que está en el inventario
    const slot = p.inventory.find((s) => s.itemId === itemId);
    if (!slot) return false;
    // v3.3: los magos solo usan armas mágicas · v3.4: y las armas de mago son solo de magos
    const why = cantEquipWhy(itemId);
    if (why) {
      lastError = why;
      return false;
    }

    const slotName = kind;
    if (!p.equipment) p.equipment = { weapon: null, armor: null, accessory: null };
    const currentlyEquippedId = p.equipment[slotName];

    // Quitar del inventario el item a equipar
    A.State.removeItem(itemId, 1);

    // Si había algo equipado, devolverlo al inventario
    if (currentlyEquippedId) {
      A.State.addItem(currentlyEquippedId, 1);
    }

    p.equipment[slotName] = itemId;
    // v2.4: libros, túnicas y gemas que dan maná máximo
    if (A.Accessories) A.Accessories.applyGearMana(p, slotName, resolveData(itemId));

    A.Bus.emit('inventory:equipped', { slot: slotName, itemId });
    A.Bus.emit('inventory:changed');
    A.State.persist();
    return true;
  }

  /**
   * Desequipa el slot indicado ('weapon', 'armor' o 'accessory').
   * Requiere espacio en el inventario.
   */
  function unequip(slotName) {
    const p = A.State.player;
    if (!p) return false;
    const equippedId = p.equipment[slotName];
    if (!equippedId) return false;

    if (!A.State.inventoryHasSpaceFor(equippedId)) {
      A.Bus.emit('inventory:full');
      return false;
    }

    p.equipment[slotName] = null;
    if (A.Accessories) A.Accessories.applyGearMana(p, slotName, null);
    A.State.addItem(equippedId, 1);
    A.Bus.emit('inventory:unequipped', { slot: slotName, itemId: equippedId });
    A.Bus.emit('inventory:changed');
    A.State.persist();
    return true;
  }

  /**
   * Usa un consumible del inventario. Aplica su efecto.
   * Solo válido fuera de combate (en combate hay otro flujo desde Combat).
   */
  function use(itemId) {
    const p = A.State.player;
    if (!p) return false;
    const item = A.Data.getById('items', itemId);
    if (!item) return false;
    if (!p.inventory.find((s) => s.itemId === itemId)) return false;

    // Pergamino que enseña hechizo
    if (item.subtype === 'scroll_spell') return learn(itemId);

    // Bolsa: la equipa y consume el item
    return useRest(p, item, itemId);
  }

  /**
   * v3.3: aprender el hechizo de un pergamino (los de hechizo y muchos de combate).
   * El pergamino se gasta. Devuelve true si lo aprendió.
   */
  function learn(itemId) {
    const p = A.State.player;
    if (!p) return false;
    const item = A.Data.getById('items', itemId);
    if (!item || !p.inventory.find((s) => s.itemId === itemId)) return false;
    {
      const spellId = item.teachesSpell;
      if (!spellId) return false;
      if (!p.hasMagic) {
        A.State.addChronicle({
          type: 'note',
          text: `Intentaste leer ${item.name} pero las palabras no significan nada. Tu sangre no canaliza maná.`,
        });
        return false;
      }
      const spell = A.Data.getById('spells', spellId);
      if (!spell) return false;
      if ((p.spells || []).includes(spellId)) {
        A.State.addChronicle({
          type: 'note',
          text: `Ya conocías ${spell.name}. El pergamino se quedó intacto.`,
        });
        return false;
      }
      // v2.5: los grandes hechizos de área son solo para magos
      const can = A.Spellbook && A.Spellbook.canLearn ? A.Spellbook.canLearn(p, spell) : { ok: true };
      if (!can.ok) {
        A.State.addChronicle({ type: 'note', text: `Leés ${item.name}, pero es magia demasiado grande para vos: ${can.why.charAt(0).toLowerCase()}${can.why.slice(1)} El pergamino se quedó intacto.` });
        return false;
      }
      p.spells = p.spells || [];
      p.spells.push(spellId);
      A.State.removeItem(itemId, 1);
      A.State.addChronicle({
        type: 'spell',
        text: `Aprendiste ${spell.name} del pergamino.`,
      });
      A.Bus.emit('spell:learned', { spellId, source: 'scroll' });
      A.State.persist();
      return true;
    }
  }

  function useRest(p, item, itemId) {
    // Bolsa: la equipa y consume el item
    if (item.subtype === 'bag') {
      const newBagId = item.equipsBag;
      if (!newBagId) return false;
      const newBag = A.Data.getById('bags', newBagId);
      if (!newBag) return false;
      // Si ya tiene esa misma bolsa, no hace nada
      if (p.bagId === newBagId) {
        A.State.addChronicle({
          type: 'note',
          text: `Ya tenías equipada una ${newBag.name}.`,
        });
        return false;
      }
      // Verificar que los items actuales caben en la nueva
      const used = A.State.inventoryUsedSlots();
      if (used > newBag.slots) {
        A.State.addChronicle({
          type: 'note',
          text: `La ${newBag.name} (${newBag.slots} slots) no alcanza para tus ${used} cosas. Vacía algo primero.`,
        });
        return false;
      }
      // Equipar la nueva
      const oldBag = A.Data.getById('bags', p.bagId);
      const oldBagId = p.bagId;
      // Consumir el item ANTES de cambiar la bolsa
      A.State.removeItem(itemId, 1);
      // Setear directamente (evitar setBag que valida)
      p.bagId = newBagId;
      // Si la bolsa vieja era diferente y "merece" devolverse como item, lo agregamos
      // (solo si la vieja es upgrade-able, o sea no la basic).
      // Para la basic NO devolvemos item (regalo del comienzo).
      // Para las otras, sí: devolvemos un item con equipsBag = oldBagId.
      if (oldBagId && oldBagId !== 'bag_basic' && oldBag) {
        // Buscar qué item-proxy tiene equipsBag === oldBagId
        const oldItemProxy = A.Data.items.find((it) => it.subtype === 'bag' && it.equipsBag === oldBagId);
        if (oldItemProxy) {
          // Tratar de meterlo. Si no entra, se pierde con aviso.
          const ok = A.State.addItem(oldItemProxy.id, 1);
          if (!ok) {
            A.State.addChronicle({
              type: 'note',
              text: `Tu ${oldBag.name} anterior se perdió (mochila nueva sin espacio).`,
            });
          }
        }
      }
      A.State.addChronicle({
        type: 'item',
        text: `Cambiaste a ${newBag.name} (${newBag.slots} espacios).`,
      });
      A.Bus.emit('bag:equipped', { bagId: newBagId });
      A.State.persist();
      return true;
    }

    // v2.4: en combate se usa gastando el turno (desde el botón Objeto o desde la mochila)
    const c = A.State.combat;
    if (c && !c.result && A.Combat && A.Combat.playerUseItem) return A.Combat.playerUseItem(itemId);

    if (!item.effect && !item.healAmount && !item.foodValue && !item.hungerRestore) return false;
    if (!A.ItemFx) return false;
    const res = A.ItemFx.useOutside(item);
    if (!res.ok) {
      if (res.text) A.State.addChronicle({ type: 'note', text: res.text });
      return false;
    }
    A.State.removeItem(itemId, 1);
    A.State.addChronicle({ type: 'item', text: res.text });
    A.State.persist();
    return true;
  }

  function drop(itemId) {
    A.State.dropItem(itemId);
    const data = resolveData(itemId);
    if (data) A.State.addChronicle({ type: 'item', text: `Tiraste ${data.name}.` });
  }

  A.Inventory = {
    classifyItem,
    resolveData,
    cantEquipWhy, // v3.3
    lastError: () => lastError,
    learn,        // v3.3
    equip,
    unequip,
    use,
    drop,
  };
})(window.Aventurs);
