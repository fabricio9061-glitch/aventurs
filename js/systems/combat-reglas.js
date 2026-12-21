/* ============================================================
   Aventurs — Pelea (2/8): reglas: estadísticas, dados, daño y estados
   La pelea está repartida en js/systems/combat*.js. Cada parte deja sus
   funciones en A._pelea y usa las de las otras por su nombre.
   ============================================================ */

(function (A) {
  'use strict';
  const C = (A._pelea = A._pelea || {});
  const { STUN_CHANCE, MAX_STACKS } = C;
  // De las otras partes
  function State(...a) { return C.State(...a); }
  function B(...a) { return C.B(...a); }
  function P(...a) { return C.P(...a); }
  function fxKey(...a) { return C.fxKey(...a); }
  function enemyDown(...a) { return C.enemyDown(...a); }
  // v3.272.0: encantado: ni con ataques a todos le pegás al que te encantó
  function hittableEnemies() { const p = C.State().player; return C.hittableEnemies().filter((e) => !(C.charmedBy && C.charmedBy(p, e))); }
  function petKnockedOut(...a) { return C.petKnockedOut(...a); }
  function addLog(...a) { return C.addLog(...a); }

  // ============================================================
  // Stats derivados
  // ============================================================

  function playerStats() { return B().playerCombatStats(State().player); }

  /** Velocidad efectiva del jugador (resta el peso del equipo que pase de 4). */
  function effectivePlayerSpeed(player) {
    if (!player) return 10;
    return B().playerCombatStats(player).speed;
  }

  function petStats(pet) {
    const fx = B().statusMods(pet);
    const sk = A.Skills ? A.Skills.statMods(pet, null) : { attack: 0, defense: 0, armor: 0 };
    return {
      // v3.255.0: acotadas, como una criatura normal de su nivel (la rareza suma un poco)
      attack: B().Acotada.petAttack(pet.level || 1, ((B().Pet.RARITY[pet.rarity] || {}).attack) || 0) - fx.attackPenalty + sk.attack,
      defense: B().Acotada.petDefense(pet.level || 1, pet.speed) - fx.defensePenalty + sk.defense + (pet._defending ? (C.PET_DEFEND || 4) : 0), // v3.257.0: se defiende si no le diste orden
      armor: Math.max(0, (pet.armor || 0) - (fx.armorPenalty || 0) + sk.armor),
    };
  }

  /** v2.5: suma las pasivas (Manada, Líder, Vuela) y los estados (guardia, ácido, derribado...). */
  function enemyStats(inst) {
    const fx = B().statusMods(inst);
    const sk = A.Skills ? A.Skills.statMods(inst, State().combat) : { attack: 0, defense: 0, armor: 0 };
    return {
      attack: (inst.attack || 0) - fx.attackPenalty + sk.attack,
      defense: (inst.difficulty || 10) - fx.defensePenalty + sk.defense,
      armor: Math.max(0, (inst.armor || 0) - (fx.armorPenalty || 0) + sk.armor),
    };
  }

  /** v2.5: daño de un golpe de criatura (miedo, envalentonado, Furia, élite y lo que pida la habilidad).
   *  v3.277.0: deja en C.lastEnemyWhy cada cosa que cambió la tirada (para que la crónica muestre de dónde sale el daño). */
  function rollEnemyDamage(enemy, opts = {}) {
    // v3.270.0: Anibal: "quiero que cada cabeza pegue lo que saca en sus dados": la mordida es lo que sale, sin multiplicar
    if (opts.bite) { C.lastEnemyWhy = []; return Math.max(1, rollDamage(opts.bite)); }
    const fx = B().statusMods(enemy);
    const why = [];
    let raw = rollDamage(enemy.damage);
    const step = (label, next) => { const d = next - raw; raw = next; if (d) why.push({ label, d }); };
    if (opts.flat) step(opts.flatLabel || 'habilidad', raw + opts.flat);
    if (fx.damagePenalty) step('debilitada', raw - fx.damagePenalty);
    if (A.Ident) { // v3.95.0: trucos de jefes, enjambre, mole, rastreo, dormido
      step('truco propio', raw * A.Ident.dmgMult(enemy));
      step('truco propio', raw + A.Ident.flatDmg(enemy));
    }
    if (enemy.dmgMult) step(enemy.enraged ? 'enfurecida' : 'más fuerte', raw * enemy.dmgMult);
    const fury = A.Skills ? A.Skills.damageMult(enemy) : 1;
    if (fury > 1) {
      step('furia', raw * fury);
      const c = State().combat;
      if (c && !enemy._furySaid) {
        enemy._furySaid = true;
        const n = A.Skills.noun(enemy);
        addLog(c, 'system', { text: `${enemy.displayName} se enfurece: pega más fuerte.`, fx: { kind: 'status', target: fxKey(enemy), effect: 'fury' }, say: { text: `Con las heridas, ${n} se enfurece: pega más fuerte.`, tone: 'bad' } });
      }
    }
    // v3.8: las colas del kitsune y la Emboscada
    const bonus = A.Skills && A.Skills.bonusDamage ? A.Skills.bonusDamage(enemy) : { mult: 1 };
    step(bonus.ambush ? 'emboscada' : 'colas', raw * bonus.mult);
    if (bonus.ambush) {
      const c = State().combat;
      const n = A.Skills.noun(enemy);
      if (c) addLog(c, 'system', { text: `${enemy.displayName} ataca por sorpresa.`, fx: { kind: 'note', actor: fxKey(enemy), skill: 'emboscada' }, say: { text: `${n.charAt(0).toUpperCase()}${n.slice(1)} ataca por sorpresa: el golpe viene con todo.`, tone: 'bad' } });
    }
    if (opts.mult && opts.mult !== 1) step(opts.multLabel || 'habilidad', raw * opts.mult);
    // v3.177.0: Encoger (hada): pega la mitad mientras dura
    if ((enemy.effects || []).some((e) => e.type === 'shrunk')) step('encogida', raw * (enemy.category === 'boss' ? 0.75 : 0.5)); // a los jefes, un cuarto menos
    const total = Math.max(1, Math.round(raw));
    C.lastEnemyWhy = whyPills(why, total);
    return total;
  }

  /** v3.277.0: pasa los cambios de la tirada (con decimales) a fichas enteras que suman justo lo que dio el golpe.
   *  base: lo que salió en los dados; total: el daño final antes de la armadura. */
  function whyPills(why, total) {
    const base = Math.round(why.length ? total - why.reduce((t, w) => t + w.d, 0) : total);
    const merged = [];
    for (const w of why) { const m = merged.find((x) => x.label === w.label); if (m) m.d += w.d; else merged.push({ label: w.label, d: w.d }); }
    const out = merged.map((w) => ({ label: w.label, n: Math.round(w.d) })).filter((x) => x.n);
    const rest = total - base - out.reduce((t, x) => t + x.n, 0);
    if (rest && out.length) { const big = out.reduce((a, b) => (Math.abs(b.n) > Math.abs(a.n) ? b : a)); big.n += rest; }
    return out.filter((x) => x.n);
  }

  /**
   * Daño del jugador: arma (o puños 1d3) + bonus de daño.
   * Devuelve { expression, components, range }.
   */
  function composePlayerDamage(player) {
    if (!player) return { expression: '1d3', components: [], range: { min: 1, max: 3 } };
    const st = B().playerCombatStats(player);
    const components = [];
    if (st.weapon && st.weapon.damage) {
      components.push({ source: 'weapon', label: st.weapon.name, expr: st.weapon.damage, icon: '' });
    } else {
      components.push({ source: 'race', label: 'Puños', expr: '1d3', icon: '' });
    }
    if (st.damageBonus > 0) components.push({ source: 'modifier', label: 'Bonus de daño', expr: `+${st.damageBonus}`, icon: '' });
    let expression = components.map((c) => c.expr).join(' + ');
    if (st.damageBonus < 0) expression += ` - ${Math.abs(st.damageBonus)}`;
    expression = expression.replace(/\+\s*\+/g, '+').replace(/\s+/g, ' ').trim();
    const range = A.Utils.diceRange(expression.replace(/ - \d+$/, ''));
    if (st.damageBonus < 0) { range.min = Math.max(1, range.min + st.damageBonus); range.max = Math.max(1, range.max + st.damageBonus); }
    return { expression, components, range, bonus: st.damageBonus };
  }

  function rollPlayerDamage(player) {
    const composed = composePlayerDamage(player);
    const positive = composed.expression.replace(/ - \d+$/, '');
    const res = A.Utils.rollDiceCompound(positive);
    let total = res.total;
    if (composed.bonus < 0) total = Math.max(1, total + composed.bonus);
    return { total, composed, res };
  }

  /**
   * Tirada única de ataque.
   * opts.critMin: desde qué número es crítico (Ojo certero: 19).
   * opts.reroll1: un 1 natural se vuelve a tirar (Suerte).
   */
  function attackRoll(attack, defense, opts = {}) {
    let roll = A.Utils.dice(20);
    // v3.13: Destino favorable (mediano): tirás dos dados y te quedás con el mejor
    if (opts.adv) roll = Math.max(roll, A.Utils.dice(20));
    let lucky = false;
    if (roll === 1 && opts.reroll1) { lucky = true; roll = A.Utils.dice(20); }
    const total = roll + attack;
    const fumble = roll === 1;
    // v3.11 (dossier): el 20 pega siempre; un 18 o 19 (Goliat, Elfo, Anillo del golpe certero) es crítico
    // solo si el golpe llega a la defensa (antes acertaba siempre)
    const hit = roll === 20 || (!fumble && total >= defense);
    const crit = hit && roll >= (opts.critMin || 20);
    return { roll, total, fumble, crit, hit, lucky };
  }

  /** Opciones de tirada del jugador según su pasiva. */
  function playerRollOpts(p) {
    const base = P() ? { critMin: P().critMin(p), reroll1: P().rerollOnes(p) } : { critMin: 20 };
    // v2.4: Anillo del golpe certero: críticos desde más abajo
    // v3.303.0: y las dagas (18-20), arcos, espadas y lanzas (19-20) también (A.Equilibrio)
    const wpn = p && p.equipment && p.equipment.weapon ? A.Data.getById('weapons', p.equipment.weapon) : null;
    const extra = (A.Accessories ? A.Accessories.bonus(p, 'crit') : 0) + ((wpn && wpn.crit) || 0);
    if (extra > 0) base.critMin = Math.max(2, (base.critMin || 20) - extra);
    if (A.ItemFx && A.ItemFx.buffMods(p).advantage > 0) base.adv = true; // v3.13
    return base;
  }

  /**
   * v2.4: todo lo que protege al jugador antes de perder vida:
   * pasivas de raza (Piel de roca, Determinación) y luego objetos
   * (Invencible, Amuleto del superviviente, Pergamino de resurrección).
   */
  function shieldPlayer(c, p, dmg, opts = {}) {
    // v3.234.0: de piedra, los golpes le llegan a la mitad
    if (dmg > 0 && ((p && p.effects) || []).some((e) => e.type === 'petrify' && e.stone)) dmg = Math.max(1, Math.ceil(dmg / 2));
    const ab = P() ? P().absorbHit(c, p, dmg, opts) : { dmg, passive: null };
    const gd = A.ItemFx ? A.ItemFx.guard(c, p, ab.dmg) : { dmg: ab.dmg, tag: null };
    // v3.11: cuánto sacó la Piel de roca y cuánto frenó la Bendición divina (para contarlo)
    return { dmg: gd.dmg, passive: ab.passive, guard: gd.tag, absorbed: ab.absorbed || 0, roca: ab.roca || 0, blessed: ab.blessed || 0, blessBy: ab.blessBy || null, judged: ab.judged || 0 };
  }

  /** Cuenta lo que hizo un objeto que te salvó (después del golpe). */
  function announceGuard(c, tag) {
    if (!tag || tag === 'invincible') return;
    const p = State().player;
    if (tag === 'survivor') {
      const it = A.Data.getById('items', p.equipment && p.equipment.accessory);
      addLog(c, 'system', { text: `${it ? it.name : 'Tu amuleto'}: quedás con 1 de vida.`, fx: { kind: 'buff', target: 'player', label: '¡En pie!', icon: 'heart' }, say: { text: `¡Tu ${(it ? it.name : 'amuleto').toLowerCase()} brilla! El golpe que te iba a matar te deja con 1 de vida.`, tone: 'crit' } });
    } else if (tag === 'contract') {
      addLog(c, 'system', { text: `Contrato eterno: quedás en pie con ${p.hp} de vida.`, fx: { kind: 'buff', target: 'player', label: '¡En pie!', icon: 'fire' }, say: { text: `El golpe te iba a matar, pero el contrato no se rompe: el abismo te sostiene con ${p.hp} de vida.`, tone: 'crit' } });
    } else if (tag === 'resurrect') {
      addLog(c, 'system', { text: `Pergamino de resurrección: quedás con ${p.hp} de vida.`, fx: { kind: 'buff', target: 'player', label: '¡En pie!', icon: 'heart' }, say: { text: `¡La luz del pergamino te sostiene! Quedás en pie con ${p.hp} de vida.`, tone: 'crit' } });
    }
  }

  /** v2.4: ¿te protege algo de este efecto? { passive } (raza) o { name } (equipo o mejora). */
  function immunityOf(p, type) {
    if (P() && P().immune(p, type)) return { passive: P().idOf(p) };
    return A.ItemFx ? A.ItemFx.immunityOf(p, type) : null;
  }

  /**
   * Después de que te pegan: Furia (se avisa la primera vez) y
   * Bendición (te cura una vez por combate al quedar con media vida).
   */
  function maybeAnnounceFury(c, p) {
    if (!P() || !p || p.hp <= 0) return;
    if (P().furyJustStarted(c, p)) {
      addLog(c, 'system', {
        text: `Furia: tus golpes hacen +${P().damageBonus(p)} de daño.`,
        fx: { kind: 'passive', passive: 'furia', amount: P().damageBonus(p) },
      });
    }
    const bless = P().blessingHeal(c, p);
    if (bless > 0) {
      const before = p.hp;
      A.State.healHp(bless);
      addLog(c, 'system', { text: `Bendición: +${p.hp - before} de vida.`, fx: { kind: 'heal', actor: 'player', target: 'player', amount: p.hp - before, passive: 'bendicion' } });
    }
  }

  function rollDamage(notationOrNumber) {
    if (typeof notationOrNumber === 'number') return notationOrNumber;
    if (typeof notationOrNumber !== 'string') return 1;
    return A.Utils.rollDice(notationOrNumber);
  }

  /** Si pega, el daño final es como mínimo 1. */
  /**
   * v3.9: la armadura se resta del daño. Si la armadura es igual o mayor que
   * el golpe, lo para del todo (0). Un crítico siempre hace al menos 1.
   */
  function pickOne(list) { return list[Math.floor(Math.random() * list.length)]; }
  function mitigate(raw, armor, crit) {
    const d = raw - (armor || 0);
    return crit ? Math.max(1, d) : Math.max(0, d);
  }

  // ============================================================
  // Efectos de estado
  // ============================================================

  function applyStatus(target, type, opts = {}) {
    if (!target) return false;
    if (target === State().player && immunityOf(target, type)) return false;
    // v2.5: inmunidades de las criaturas (no muertos, constructos, cuerpo de fuego...)
    if (target.instanceId && A.Skills && A.Skills.immune(target, type)) return false;
    if (!target.effects) target.effects = [];
    const turns = opts.turns || 3;
    const value = opts.value || 1;
    const source = opts.source || 'unknown';
    // v3.22.4: todos los efectos se acumulan en cargas (hasta 3): más daño, más bonus o más turnos.
    // Antes sangrado y veneno iban en entradas sueltas: se juntan en una sola.
    const loose = target.effects.filter((e) => e.type === type);
    if (loose.length > 1) {
      const keep = loose[0];
      keep.stacks = Math.min(B().STACK_MAX, loose.length);
      keep.per = Math.max(...loose.map((e) => Number(e.per || e.value) || 1));
      keep.value = keep.per * keep.stacks;
      keep.turns = Math.max(...loose.map((e) => e.turns || 1));
      target.effects = target.effects.filter((e) => e.type !== type || e === keep);
    }
    const ef = B().stackEffect(target, type, turns, value, source);
    // v3.44.2: a una criatura, lo que le cambia los números (derribada, ciega, con miedo...) le dura
    // por lo menos hasta después de su próximo turno. Antes se descontaba al empezar su turno y uno
    // de 1 turno se iba antes de servir (la derribabas y al volver tu turno ya estaba de pie).
    if (ef && target.instanceId && HOLD_ON_ENEMY.includes(type)) ef.fresh = true;
    // v3.52: qué habilidad lo puso (para que se vea distinto: dormido, encantado, de piedra...)
    if (ef) ef.look = opts.look || (opts.source && opts.source !== 'unknown' ? opts.source : ef.look);
    // v3.272.0: a una criatura encantada se le anota quién la encantó (no le va a poder hacer daño)
    if (ef && type === 'charm' && target.instanceId && C.charmerNow) {
      const key = opts.by || C.charmerNow(State().combat);
      ef.by = (ef.by || []).includes(key) ? ef.by : (ef.by || []).concat(key);
    }
    return true;
  }
  const HOLD_ON_ENEMY = ['prone', 'blind', 'fear', 'grab', 'curse', 'corrode', 'weak', 'shred', 'cold', 'exposed', 'silence', 'noheal'];

  function removeStatus(target, type) {
    if (!target || !target.effects) return;
    target.effects = target.effects.filter((e) => e.type !== type);
  }

  function effectLabel(type) {
    return ({
      bleed: 'sangrado', poison: 'veneno', fire: 'fuego', cold: 'frío',
      shock: 'choque', blind: 'ceguera', silence: 'silencio',
      stun: 'aturdido', curse: 'maldición', buff: 'mejora',
      // v2.5
      prone: 'derribado', fear: 'miedo', grab: 'atrapado', corrode: 'ácido', weak: 'debilidad', shred: 'armadura rota',
      rally: 'envalentonado', guard: 'en guardia',
      vigor: 'vigor', // v3.21.7
      // v3.11
      stagger: 'desequilibrado', exposed: 'expuesto',
      noheal: 'herida maldita', // v3.15
      charm: 'encantado', slow: 'lento', petrify: 'petrificándote', wet: 'empapado', // v3.234.0
    })[type] || type;
  }

  // v2.5: cómo se nombra cada estado en "X no te hace nada"
  const STATUS_NOUN = {
    poison: 'el veneno', fire: 'el fuego', cold: 'el frío', shock: 'la descarga', bleed: 'el sangrado',
    blind: 'la ceguera', silence: 'el silencio', stun: 'el aturdimiento', curse: 'la maldición',
    prone: 'el golpe', fear: 'el miedo', grab: 'el agarre', corrode: 'el ácido', noheal: 'la maldición', weak: 'la debilidad', shred: 'el desgarro',
  };
  // y cómo lo dice una criatura inmune
  const IMMUNE_LINE = {
    bleed: '{E} no sangra.', poison: 'El veneno no le hace nada a {e}.', fire: 'El fuego no le hace nada a {e}.',
    cold: 'El frío no le hace nada a {e}.', fear: '{E} no conoce el miedo.', prone: 'No hay forma de tirar al suelo a {e}.',
    grab: 'No hay forma de agarrar a {e}.', blind: '{E} no se encandila.',
  };

  /**
   * v2.5: aplica un estado y lo cuenta. Si es inmune, cuenta por qué.
   * opts.quiet: sin frase (ya la dijo la tirada) · opts.say: frase propia.
   */
  const EFFECT_MEANS = { prone: '−3 de defensa', blind: '−4 de precisión', fear: '−2 de precisión y −1 de daño', grab: '−2 de precisión', stun: 'pierde su próximo turno', corrode: '−2 de armadura', weak: '−2 de daño', shred: '−2 de armadura', cold: '−2 de defensa y −1 de precisión', exposed: 'menos defensa', charm: 'no puede atacar al que lo encantó', slow: 'juega último en la ronda', petrify: '−2 de defensa; si no se le va, queda de piedra un turno', wet: 'el rayo le pega más y el fuego menos' };
  function inflict(c, victim, type, opts = {}) {
    if (!victim || !c) return false;
    if (applyStatus(victim, type, opts)) {
      const ef = (victim.effects || []).find((e) => e.type === type);
      const n = ef && ef.stacks > 1 ? ` (x${ef.stacks})` : '';
      const what = EFFECT_MEANS[type] ? ` (${EFFECT_MEANS[type]})` : ''; // v3.44.2: qué le hace
      const entry = { text: `${targetName(victim)} sufre ${effectLabel(type)}${n}${what}.`, fx: { kind: 'status', target: fxKey(victim), effect: type, src: (ef && ef.look) || opts.look || opts.source || undefined } };
      if (opts.quiet) entry.say = { text: '', tone: 'bad' };
      else if (opts.say && opts.say.text) entry.say = opts.say;
      addLog(c, 'system', entry);
      return true;
    }
    immuneNote(c, victim, type);
    return false;
  }

  function immuneNote(c, victim, type) {
    const p = State().player;
    const label = effectLabel(type);
    if (victim === p) {
      const im = immunityOf(p, type) || {};
      if (im.passive) {
        addLog(c, 'system', { text: `${p.name} no sufre ${label} (pasiva).`, fx: { kind: 'passive', passive: im.passive, effect: type } });
      } else {
        addLog(c, 'system', {
          text: `${p.name} no sufre ${label} (${im.name || 'protección'}).`,
          fx: { kind: 'buff', target: 'player', label: 'Inmune', icon: 'star' },
          say: { text: `${im.name ? `Gracias a ${im.name.toLowerCase()}, ` : ''}${STATUS_NOUN[type] || 'eso'} no te hace nada.`.replace(/^./, (ch) => ch.toUpperCase()), tone: 'good' },
        });
      }
      return;
    }
    if (victim.instanceId && A.Skills) {
      const im = A.Skills.immune(victim, type);
      if (!im) return;
      addLog(c, 'system', {
        text: `${victim.displayName} no sufre ${label} (${im.name}).`,
        fx: { kind: 'status', target: fxKey(victim), effect: 'immune' },
        say: { text: A.Skills.fill(IMMUNE_LINE[type] || `{E} no sufre ${label}.`, victim), tone: 'neutral' },
      });
    }
  }

  // ============================================================
  // v3.12: lo único de algunas armas legendarias
  //   bane:  { families: [...], bonus: N, label } -> +N contra esas criaturas (Crematoria)
  //   drain: 0..1 -> esa parte del daño vuelve como vida (Agonía de Escarcha)
  //   chain: N -> un rayo salta a otra criatura y le hace N (Martillo Maldito)
  // ============================================================
  function weaponBane(w, target) {
    const b = w && w.bane;
    if (!b || !target || !b.bonus) return 0;
    const fam = target.family || [];
    return (b.families || []).some((f) => fam.includes(f)) ? b.bonus : 0;
  }
  function weaponSpecials(c, p, w, target, dmg) {
    if (!w || !c) return;
    if (w.drain && p.hp > 0 && p.hp < p.maxHp) {
      const before = p.hp;
      A.State.healHp(Math.max(1, Math.round(dmg * w.drain)));
      const got = p.hp - before;
      if (got > 0) addLog(c, 'system', { text: `${w.name}: +${got} de vida.`, fx: { kind: 'heal', actor: 'player', target: 'player', amount: got }, say: { text: `${w.name} bebe del golpe: recuperás ${got} de vida.`, tone: 'good' } });
    }
    if (w.chain) {
      const others = hittableEnemies().filter((e) => e !== target && e.hp > 0);
      const to = others[Math.floor(Math.random() * others.length)];
      if (to) {
        // v3.89.0: el rayo que salta también resta la armadura del otro (al menos 1)
        const chainArmor = enemyStats(to).armor;
        const n = mitigate(Math.max(1, w.chain), chainArmor, true);
        to.hp = Math.max(0, to.hp - n);
        addLog(c, 'player', { text: `Un rayo salta de ${w.name} a ${to.displayName}: ${n} de daño.`, target: to.displayName, dmg: n, rawDmg: Math.max(1, w.chain), targetArmor: chainArmor, hpAfter: to.hp, hpMax: to.maxHp, result: 'hit', fx: { kind: 'spell', actor: 'player', target: fxKey(to), element: 'shock', chain: true }, say: { text: `Un rayo salta de ${w.name} y alcanza a ${A.Skills ? A.Skills.noun(to) : to.displayName}: ${n} de daño.`, tone: 'good' } });
        if (to.hp <= 0) enemyDown(c, to, 'player');
      }
    }
  }

  /** Arma o hechizo con statusEffect: chance de aplicarlo al pegar. */
  function maybeInflictStatusOnHit(source, target, c) {
    if (!source || !target || !source.statusEffect) return;
    const eff = source.statusEffect;
    if (Math.random() > (eff.chance || 0)) return;
    if (!c) { applyStatus(target, eff.type, { turns: eff.turns || 3, value: eff.value || 1, source: source.id }); return; }
    // v2.5: el arma cuenta lo que hizo ("Tu daga abre una herida que sangra")
    const line = A.ItemFx && A.ItemFx.weaponProcLine ? A.ItemFx.weaponProcLine(source, target) : null;
    inflict(c, target, eff.type, { turns: eff.turns || 3, value: eff.value || 1, source: source.id, say: line ? { text: line, tone: 'good' } : null });
  }

  function targetName(t) {
    if (!t) return '';
    if (t === State().player) return t.name;
    return t.displayName || t.name;
  }

  /** v3.299.0: Trono de fuego (infernal): lo que la quemadura le saca a una criatura vuelve como vida al que tiene el trono. */
  function burnFeed(c, enemy, lost, fireTick) {
    if (!fireTick || lost <= 0) return;
    const share = Math.min(lost, fireTick);
    if (share <= 0) return;
    const p = State().player;
    const heroes = C.heroesOf ? C.heroesOf(c) : [p];
    for (const h of heroes) {
      if (!h || h.hp <= 0 || h.hp >= h.maxHp || !(h.effects || []).some((e) => e.type === 'buff' && e.mods && e.mods.burnFeed)) continue;
      const before = h.hp;
      if (h === p) A.State.healHp(share);
      else if (C.healAlly) C.healAlly({ kind: 'hero', ref: h }, share);
      const got = h.hp - before;
      if (got > 0) addLog(c, 'system', { text: `Trono de fuego: ${h === p ? 'recuperás' : `${h.name} recupera`} ${got} de vida.`, fx: { kind: 'heal', actor: 'player', target: 'player', amount: got }, say: { text: `El fuego que quema a ${A.Skills ? A.Skills.noun(enemy) : enemy.displayName} sube hasta tu trono: +${got} de vida.`, tone: 'good' } });
    }
  }

  /**
   * Procesa los efectos al empezar el turno de un combatiente.
   * Devuelve { skip: true } si queda aturdido o muere.
   */
  function startOfTurn(c, kind, entity) {
    if (!entity || !entity.effects || entity.effects.length === 0) return { skip: false };
    let dmg = 0;
    let tickType = null;
    let fireTick = 0;
    const parts = [];
    let stunned = false;
    let stunLook = null; // v3.52
    // v3.234.0: petrificándote: si al empezar tu turno todavía lo tenés, quedás de piedra (perdés este turno;
    // hasta tu próximo turno los golpes te llegan a la mitad)
    let stoned = false;
    const pet0 = entity.effects.find((e) => e.type === 'petrify');
    if (pet0 && !pet0.stone) { pet0.stone = true; pet0.turns = 2; stoned = true; }
    for (const ef of entity.effects) {
      // v2.4: las mejoras (pociones, pergaminos) se descuentan después de cada acción tuya
      if (ef.type === 'buff') continue;
      if (ef.type === 'bleed' || ef.type === 'poison' || ef.type === 'fire') {
        dmg += ef.value;
        if (ef.type === 'fire') fireTick += ef.value; // v3.299.0: para el Trono de fuego
        if (!tickType) tickType = ef.type;
        parts.push(`${effectLabel(ef.type)}${ef.stacks > 1 ? ` x${ef.stacks}` : ''} ${ef.value}`);
      }
      if (ef.type === 'shock' && Math.random() < STUN_CHANCE + 0.15 * ((ef.stacks || 1) - 1)) stunned = true; // v3.22.4: cada carga, más chance
      if (ef.type === 'stun') { stunned = true; stunLook = ef.look || null; } // v2.4: pergaminos que paralizan
      if (ef.fresh && kind === 'enemy') { ef.fresh = false; continue; } // v3.44.2: recién puesto, este turno no cuenta
      ef.turns -= 1;
    }
    // v3.21.7: se acabó el vigor: la vida máxima de más se va (y la vida no puede quedar arriba)
    for (const ef of entity.effects) {
      if (ef.type !== 'vigor' || ef.turns > 0 || !ef.value || entity.maxHp == null) continue;
      entity.maxHp = Math.max(1, entity.maxHp - ef.value);
      if (entity.hp > entity.maxHp) entity.hp = entity.maxHp;
    }
    entity.effects = entity.effects.filter((e) => e.type === 'buff' || e.turns > 0);

    const name = targetName(entity);
    if (dmg > 0) {
      if (kind === 'player') {
        const ab = shieldPlayer(c, entity, dmg, { tick: true });
        A.State.damagePlayer(ab.dmg);
        addLog(c, 'system', { text: `Efectos: ${parts.join(', ')}. -${ab.dmg} salud (HP ${entity.hp}/${entity.maxHp})`, passive: ab.passive, fx: { kind: 'tick', target: 'player', amount: ab.dmg, effect: tickType } });
        announceGuard(c, ab.guard);
        if (entity.hp <= 0) return { skip: true, died: true };
        maybeAnnounceFury(c, entity);
      } else if (kind === 'pet') {
        entity.health = Math.max(0, entity.health - dmg);
        addLog(c, 'system', { text: `${name} sufre ${parts.join(', ')} (-${dmg}, HP ${entity.health}/${entity.maxHealth})`, fx: { kind: 'tick', target: 'pet', amount: dmg, effect: tickType } });
        if (entity.health <= 0) { petKnockedOut(c, entity); return { skip: true }; }
      } else {
        const hpBefore = entity.hp;
        entity.hp = Math.max(0, entity.hp - dmg);
        addLog(c, 'system', { text: `${name} sufre ${parts.join(', ')} (-${dmg}, HP ${entity.hp}/${entity.maxHp})`, fx: { kind: 'tick', target: fxKey(entity), amount: dmg, effect: tickType } });
        if (kind === 'enemy') burnFeed(c, entity, hpBefore - entity.hp, fireTick);
        // v2.5: el fénix puede renacer acá también
        if (entity.hp <= 0 && enemyDown(c, entity, 'tick')) return { skip: true };
      }
    }
    if (stoned) {
      addLog(c, 'system', { text: kind === 'player' ? 'Quedaste de piedra y perdés el turno.' : `${name} queda de piedra y pierde el turno.`, fx: { kind: 'stun', target: kind === 'player' ? 'player' : kind === 'pet' ? 'pet' : fxKey(entity), src: 'mirada' }, say: { text: kind === 'player' ? 'Tu cuerpo termina de volverse piedra: perdés este turno, pero hasta el próximo los golpes te llegan a la mitad.' : '', tone: kind === 'player' ? 'bad' : 'good' } });
      return { skip: true };
    }
    if (stunned) {
      addLog(c, 'system', { text: kind === 'player' ? 'Estás aturdido y perdés el turno.' : `${name} está aturdido y pierde el turno.`, fx: { kind: 'stun', target: kind === 'player' ? 'player' : kind === 'pet' ? 'pet' : fxKey(entity), src: stunLook || undefined } });
      return { skip: true };
    }
    return { skip: false };
  }


  Object.assign(C, { playerStats, effectivePlayerSpeed, petStats, enemyStats, rollEnemyDamage, whyPills, composePlayerDamage, rollPlayerDamage, attackRoll, playerRollOpts, shieldPlayer, announceGuard, immunityOf, maybeAnnounceFury, rollDamage, pickOne, mitigate, applyStatus, removeStatus, effectLabel, inflict, immuneNote, weaponBane, weaponSpecials, maybeInflictStatusOnHit, targetName, startOfTurn, STATUS_NOUN, IMMUNE_LINE });
})(window.Aventurs);
