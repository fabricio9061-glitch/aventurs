/* ============================================================
   Aventurs — Mímicos: cofres que muerden (v3.244.0)

   Pedido de Anibal. Al explorar, algunos cofres son mímicos:
     - "Un cofre solo" (seed-mimicos.js): 35% de que sea uno;
     - los otros cofres (a medio enterrar, la X en la arena): 15%.
   Toda escena de cofre suma la opción "Golpear la tapa antes": si era
   un mímico, le pegás primero; si no, sabés que es seguro y abrís
   con +2. Si lo abrís sin mirar y era un mímico, te muerde primero
   (salvo que lo descubras buscando trampas con Ingenio).

   El mímico es del nivel de la zona (el más alto que no la pase).
   ============================================================ */

(function (A) {
  'use strict';

  const CHESTS = { cofre_solitario: 0.35, cofre_enterrado: 0.15, cofre_pirata: 0.15 };
  const IDS = ['mimico', 'mimico_hierro', 'mimico_dorado', 'mimico_abismal'];

  function isChest(sc) { return !!(sc && sc.kind === 'event' && sc.eventId && CHESTS[sc.eventId] != null); }

  /** Al armar la escena: ¿es un mímico? (y la opción de golpear la tapa). */
  function prepare(sc, region) {
    if (!isChest(sc) || !Array.isArray(sc.options)) return;
    sc.mimic = Math.random() < CHESTS[sc.eventId];
    if (sc.options.some((o) => o.mimicTest)) return;
    const test = {
      label: 'Golpear la tapa antes de abrir', mimicTest: true, observe: true,
      check: { stat: 'punteria', dc: 9, noTrain: true },
      hint: 'Si es un mímico, le pegás primero. Si no, abrís tranquilo con +2.',
      ok: { text: '' }, fail: { text: '' },
    };
    // va antes de "dejarlo" (la última opción sin tirada que no da nada)
    const last = sc.options[sc.options.length - 1];
    const leave = last && !last.check && !last.needs && !(last.ok && (last.ok.coins || last.ok.loot || last.ok.items));
    sc.options.splice(leave ? sc.options.length - 1 : sc.options.length, 0, test);
  }

  function opens(opt) {
    const ok = opt && opt.ok;
    return !!(ok && (ok.coins > 0 || ok.loot || (ok.items && ok.items.length)));
  }

  /** El resultado de la opción, si el cofre (o la prueba) cambia algo. */
  function outcome(sc, opt, out, roll) {
    if (!isChest(sc) || !opt) return null;
    if (opt.mimicTest) {
      if (sc.mimic) {
        return roll && roll.success
          ? { text: '¡La tapa se abre sola y muestra una fila de dientes! Era un mímico, y le pegaste primero.', fight: { mimic: true, surprise: true, wound: 0.15 } }
          : { text: 'Le pegás flojo a la tapa... y la tapa te devuelve un mordiscón. ¡Era un mímico!', fight: { mimic: true } };
      }
      return roll && roll.success
        ? { text: 'Suena a madera y nada más. Es un cofre común: ya podés abrirlo tranquilo.', study: true }
        : { text: 'Le pegás mal a la tapa y no te das cuenta de nada. No sabés si es un cofre común o no.', study: true, studyBonus: 0 };
    }
    if (!sc.mimic || !opens(opt)) return null;
    if (roll && roll.success && opt.check && opt.check.stat === 'ingenio') {
      return { text: 'Justo antes de tocarla, ves que la cerradura respira. ¡Es un mímico! Le ganás de mano.', fight: { mimic: true, surprise: true } };
    }
    return { text: '¡La tapa tiene dientes! El cofre era un mímico y te muerde antes de que te des cuenta.', fight: { mimic: true, ambush: true } };
  }

  /** El mímico del nivel de la zona, listo para pelear. */
  function group(sc, region) {
    const tier = (sc && sc.tier) || 1;
    const list = IDS.map((id) => A.Data.getById('enemies', id)).filter(Boolean).sort((a, b) => a.tier - b.tier);
    if (!list.length) return A.Encounter.generate(region.id);
    let pick = list[0];
    for (const e of list) if (e.tier <= tier + 1) pick = e;
    const inst = A.Encounter.spawnInstance(pick);
    const out = [inst];
    if (A.Bestiary && A.Bestiary.see) for (const h of (A.Explore.groupHeroes ? A.Explore.groupHeroes() : [A.State.player])) A.State.withHero(h, () => A.Bestiary.see(out));
    return A.Combat && A.Combat.prepareGroup ? A.Combat.prepareGroup(out) : out;
  }

  A.Mimicos = { prepare, outcome, group, isChest, IDS, CHESTS };
})(window.Aventurs);
