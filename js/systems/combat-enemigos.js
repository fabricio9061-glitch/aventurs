/* ============================================================
   Aventurs — Pelea (7/8): el turno de las criaturas y el kit de habilidades
   La pelea está repartida en js/systems/combat*.js. Cada parte deja sus
   funciones en A._pelea y usa las de las otras por su nombre.
   ============================================================ */

(function (A) {
  'use strict';
  const C = (A._pelea = A._pelea || {});
  const { PET_TARGET_CHANCE, TAG_EFFECTS, TAG_EFFECT_CHANCE, ALLY_TARGET_CHANCE } = C;
  // v3.68.0: probabilidad de que una habilidad de criatura funcione (fija, igual para todas las razas)
  const SAVE_TUNE = { base: 0.4, boss: 0.1, elite: 0.05, perDc: 0.05 };
  // De las otras partes
  function State(...a) { return C.State(...a); }
  function B(...a) { return C.B(...a); }
  function P(...a) { return C.P(...a); }
  function heroesOf(...a) { return C.heroesOf(...a); }
  function forEachHero(...a) { return C.forEachHero(...a); }
  function fxKey(...a) { return C.fxKey(...a); }
  function normalizeInstance(...a) { return C.normalizeInstance(...a); }
  function playerStats(...a) { return C.playerStats(...a); }
  function petStats(...a) { return C.petStats(...a); }
  function enemyStats(...a) { return C.enemyStats(...a); }
  function rollEnemyDamage(...a) { return C.rollEnemyDamage(...a); }
  function attackRoll(...a) { return C.attackRoll(...a); }
  function shieldPlayer(...a) { return C.shieldPlayer(...a); }
  function announceGuard(...a) { return C.announceGuard(...a); }
  function immunityOf(...a) { return C.immunityOf(...a); }
  function maybeAnnounceFury(...a) { return C.maybeAnnounceFury(...a); }
  function rollDamage(...a) { return C.rollDamage(...a); }
  function pickOne(...a) { return C.pickOne(...a); }
  function mitigate(...a) { return C.mitigate(...a); }
  function removeStatus(...a) { return C.removeStatus(...a); }
  function inflict(...a) { return C.inflict(...a); }
  function targetName(...a) { return C.targetName(...a); }
  function checkEnd(...a) { return C.checkEnd(...a); }
  function maybeDive(...a) { return C.maybeDive(...a); }
  function enemyDown(...a) { return C.enemyDown(...a); }
  function nextActor(...a) { return C.nextActor(...a); }
  function assignLabels(...a) { return C.assignLabels(...a); }
  function aliveEnemies(...a) { return C.aliveEnemies(...a); }
  function playerStrike(...a) { return C.playerStrike(...a); }
  function sturdyCut(...a) { return C.sturdyCut(...a); }
  function touchReactions(...a) { return C.touchReactions(...a); }
  function petKnockedOut(...a) { return C.petKnockedOut(...a); }
  function rollPetDamage(...a) { return C.rollPetDamage(...a); }
  function petStrike(...a) { return C.petStrike(...a); }
  function alliesOf(...a) { return C.alliesOf(...a); }
  function strikeAlly(...a) { return C.strikeAlly(...a); }
  function addLog(...a) { return C.addLog(...a); }

  // ============================================================
  // Enemigos
  // ============================================================

  /**
   * Un golpe de un enemigo. forcePlayer: no puede elegir a la mascota.
   * v2.5 (habilidades): forcePet, atkMod, mult, pierce (sin armadura), noTags,
   *   say(kind, info) frases propias, onHit(victim, info) lo que deja si pega.
   * Devuelve { hit, crit, dmg, toPet }.
   */
  /** v3.272.0: la criatura encantada no le hace nada al que la encantó (se avisa una vez por turno suyo). */
  function charmHold(c, enemy, who) {
    const k = `${c.round}:${C._actTick || 0}:${who}`;
    if (enemy._charmSaid !== k) {
      enemy._charmSaid = k;
      const E = A.Skills ? A.Skills.noun(enemy) : enemy.displayName;
      addLog(c, 'enemy', {
        text: `${enemy.displayName} está encantado: no le hace daño a ${who}.`,
        actor: enemy.displayName, target: who, dmg: 0, result: 'miss',
        fx: { kind: 'note', actor: fxKey(enemy) },
        say: { text: `${E.charAt(0).toUpperCase() + E.slice(1)} está encantado: no se anima a hacerle daño a ${who}.`, tone: 'good' },
      });
    }
    return { hit: false, crit: false, dmg: 0, toPet: false, charmed: true };
  }
  function enemyStrike(c, enemy, opts = {}) {
    const p = State().player;
    // v3.272.0: encantada: no le pega al que la encantó; va contra la mascota (o el aliado) si puede
    if (C.spares && (C.spares(enemy, 'hero', p) || C.spares(enemy, 'pet', p))) {
      const sMe = C.spares(enemy, 'hero', p);
      const sPet = C.spares(enemy, 'pet', p);
      const petOk = !!(p.pet && p.pet.health > 0 && !sPet);
      if (opts.forcePlayer && sMe) return charmHold(c, enemy, p.name);
      if (opts.forcePet && sPet) return charmHold(c, enemy, p.pet.name);
      if (sMe) {
        if (petOk) opts = { ...opts, forcePet: true, forcePlayer: false };
        else {
          const al = C.spares(enemy, 'ally', p) ? null : alliesOf(c, p)[0];
          if (al) return strikeAlly(c, enemy, al, opts);
          return charmHold(c, enemy, p.name);
        }
      } else opts = { ...opts, forcePlayer: true };
    }
    // v3.179.0: Provocación (enano): con la provocación puesta, van contra vos (no contra la mascota ni el aliado)
    if (!opts.forcePet && (p.effects || []).some((e) => e.type === 'buff' && e.mods && e.mods.taunt > 0)) opts = { ...opts, forcePlayer: true };
    // v3.11: si el héroe tiene un aliado invocado (el lobo), a veces la criatura lo ataca a él
    const ally = !opts.forcePlayer && !opts.forcePet && !(C.spares && C.spares(enemy, 'ally', p)) ? alliesOf(c, p)[0] : null;
    if (ally && Math.random() < ALLY_TARGET_CHANCE) return strikeAlly(c, enemy, ally, opts);
    const pet = p.pet;
    const petUp = !!(pet && pet.health > 0);
    if (opts.forcePet && !petUp) return { hit: false, toPet: false };
    // v3.15: según cuán lista es (rematar, ir contra la que cura, seguir a la manada)
    const petChance = petUp && A.Tactics ? A.Tactics.petChance(c, enemy, p, pet) : PET_TARGET_CHANCE;
    // v3.23: si a vos no te puede pegar y a tu mascota sí, va más contra ella
    const petEase = petUp && A.Tactics && A.Tactics.petEase ? A.Tactics.petEase(enemy, p, pet) : 1;
    const targetPet = opts.forcePet ? true : (!opts.forcePlayer && petUp && Math.random() < Math.min(0.8, petChance * petEase));
    if (petUp && !opts.forcePet && !opts.forcePlayer && A.Tactics) A.Tactics.notePetTarget(c, enemy, targetPet);
    const es = enemyStats(enemy);
    // v3.23: te estudia (precisión; js/systems/tactics.js). v3.269.0: ya no busca el hueco de la armadura
    const learn = A.Tactics && A.Tactics.strikeMods ? A.Tactics.strikeMods(c, enemy, targetPet, !!opts.multi) : { atk: 0, gap: 0 };
    const atk = es.attack + (opts.atkMod || 0) + learn.atk;
    if (learn.flank && !c._flankSaid) {
      c._flankSaid = true;
      addLog(c, 'enemy', { text: `Las criaturas te rodean (+${learn.flank} de precisión).`, fx: { kind: 'note', actor: fxKey(enemy) }, say: { text: 'Como les cuesta pegarte de frente, se abren y te rodean: ahora te atacan por los costados.', tone: 'bad' } });
    }
    let defense, armor, targetName;
    if (targetPet) {
      const ps = petStats(pet);
      defense = ps.defense; armor = ps.armor; targetName = pet.name;
    } else {
      const st = playerStats();
      defense = st.defense; armor = st.armor; targetName = p.name;
    }
    const armorBase = armor; // v3.277.0: para mostrar "2 de 5" cuando una pasiva o activa atraviesa parte de la armadura
    if (opts.pierce) armor = 0;
    else if (A.Ident) armor = A.Ident.armorCut(enemy, armor); // v3.95.0: Ruptura
    if (opts.halfArmor && armor > 0) armor = Math.floor(armor / 2); // solo si una habilidad lo pide (ninguna lo pide desde v3.269.0)
    const fullArmor = armor; // v3.269.0: aprender de tu armadura ya no la atraviesa (tactics.js da precisión)
    const r = attackRoll(atk, defense);
    // v3.11: lo que la desequilibró (Embestida arrolladora, Polvo de hada) le dura hasta este ataque
    if ((enemy.effects || []).some((e) => e.type === 'stagger')) removeStatus(enemy, 'stagger');
    // v2.2.1: Suerte: parte de los golpes que te iban a pegar, fallan
    let lucky = false;
    if (r.hit && !targetPet && P() && P().luckyDodge && Math.random() < P().luckyDodge(p)) {
      r.hit = false;
      r.crit = false;
      lucky = true;
    }
    // v3.9: las pasivas de la mascota también la defienden (Escurridizo, Ilusiones)
    let petDodge = null;
    if (r.hit && targetPet && A.Skills && A.Skills.petDodge) petDodge = A.Skills.petDodge(pet, r, enemy);
    if (petDodge) { r.hit = false; r.crit = false; }
    // v2.4: invisible (poción o pergamino): no te encuentra
    let unseen = false;
    const mods = A.ItemFx ? A.ItemFx.buffMods(p) : {};
    if (r.hit && !targetPet && mods.invisible) {
      r.hit = false;
      r.crit = false;
      unseen = true;
    }
    // v3.13: Paso afortunado (mediano): el primer golpe que te iba a dar pasa de largo
    let fortune = false;
    if (r.hit && !targetPet && !unseen && mods.dodgeNext > 0) {
      const fb = (p.effects || []).find((e) => e.type === 'buff' && e.mods && e.mods.dodgeNext > 0);
      if (fb) { fb.mods = { ...fb.mods, dodgeNext: fb.mods.dodgeNext - 1 }; r.hit = false; r.crit = false; fortune = fb.name || true; } // v3.177.0: Espejismo (hada) tiene varias copias
    }
    const enemyIcon = '';
    const damageNotation = opts.bite || enemy.damage;
    const E = A.Narrator && A.Narrator.enemyNoun ? A.Narrator.enemyNoun(enemy) : enemy.displayName;
    const capE = E.charAt(0).toUpperCase() + E.slice(1);
    const sayFn = typeof opts.say === 'function' ? opts.say : null;

    if (!r.hit) {
      const missEntry = {
        passive: lucky ? 'suerte' : null,
        skill: opts.skill || null,
        text: r.fumble ? `${enemy.displayName} ataca a ${targetName} pero falla por completo` : fortune ? `${fortune === true ? 'Paso afortunado' : fortune}: el golpe de ${enemy.displayName} pasa de largo` : lucky ? `¡Suerte! El golpe de ${enemy.displayName} pasa de largo` : unseen ? `${enemy.displayName} no te encuentra` : `${enemy.displayName} ataca pero ${targetName} esquiva`,
        actor: enemy.displayName, target: targetName, actorIcon: enemyIcon,
        roll: r.roll, bonus: atk, total: r.total, vs: defense, vsLabel: 'defensa',
        result: r.fumble ? 'fumble' : 'evaded',
        fx: { kind: 'attack', actor: fxKey(enemy), target: targetPet ? 'pet' : 'player' },
      };
      if (opts.label) missEntry.text += ` (${opts.label})`;
      if (petDodge) { missEntry.say = { text: petDodge.say, tone: 'good' }; missEntry.dodgeSkill = petDodge.skill; missEntry.result = 'evaded'; }
      else if (unseen && !r.fumble) missEntry.say = { text: `${capE} te busca, pero no te ve: el golpe pasa de largo.`, tone: 'good' };
      else if (fortune && !r.fumble) missEntry.say = { text: fortune !== true && /Espejismo/.test(fortune) ? `${capE} le pega a una de tus copias, que se deshace en chispas.` : `Das un paso al costado justo a tiempo: el golpe de ${E} pasa de largo.`, tone: 'good' };
      else if (sayFn && !r.fumble && !lucky) { const s = sayFn('miss', { toPet: targetPet }); if (s) missEntry.say = s; }
      addLog(c, 'enemy', missEntry);
      if (A.Tactics && A.Tactics.afterStrike && !lucky && !unseen && !fortune) A.Tactics.afterStrike(c, enemy, { hit: false, toPet: targetPet }, kit);
      // v2.4: Brazalete de contraataque: cuando te fallan, a veces devolvés el golpe
      const counter = !targetPet && A.Accessories ? A.Accessories.bonus(p, 'counter') : 0;
      if (counter > 0 && p.hp > 0 && enemy.hp > 0 && !c.result && Math.random() < counter) {
        addLog(c, 'system', { text: 'Contraataque.', fx: { kind: 'buff', target: 'player', label: 'Contraataque', icon: 'swords' }, say: { text: 'Lo esquivás y aprovechás el hueco para devolver el golpe.', tone: 'good' } });
        playerStrike(c, p, enemy, { counter: true });
      }
      if (!targetPet && C.maybeRiposte) C.maybeRiposte(c, enemy, p); // v3.243.0: parada perfecta
      return { hit: false, toPet: targetPet };
    }
    C._victim = targetPet ? pet : p; // v3.95.0: para lo que pega distinto según a quién (identidad.js)
    const skName = opts.skill && A.Skills && A.Skills.get(opts.skill) ? A.Skills.get(opts.skill).name : null;
    let rawDmg = rollEnemyDamage(enemy, { mult: opts.mult || 1, bite: opts.bite, multLabel: opts.multLabel || (skName ? skName.toLowerCase() : 'habilidad') });
    const dmgWhy = (C.lastEnemyWhy || []).slice(); // v3.277.0: de dónde sale el daño (se ve en la crónica)
    if (r.crit) { dmgWhy.push({ label: 'crítico', n: rawDmg, crit: true }); rawDmg *= 2; }
    // v3.178.0: Cambiazo (mediano): el golpe que te iba a dar se lo come el que lo tiró
    if (!targetPet && mods.swapNext > 0 && enemy.hp > 0) {
      const sb = (p.effects || []).find((e) => e.type === 'buff' && e.mods && e.mods.swapNext > 0);
      if (sb) {
        sb.mods = { ...sb.mods, swapNext: sb.mods.swapNext - 1 };
        const back = Math.max(1, rawDmg - (enemyStats(enemy).armor || 0));
        enemy.hp = Math.max(0, enemy.hp - back);
        addLog(c, 'system', { text: `${sb.name}: el golpe de ${enemy.displayName} le pega a sí mismo (${back} de daño).`, target: enemy.displayName, dmg: back, hpAfter: enemy.hp, hpMax: enemy.maxHp, fx: { kind: 'attack', actor: 'player', target: fxKey(enemy) }, say: { text: `Un truco de manos y ${E} termina pegándose a sí mismo: ${back} de daño.`, tone: 'good' } });
        if (enemy.hp <= 0) enemyDown(c, enemy, 'thorns');
        return { hit: false, toPet: false };
      }
    }
    let finalDmg = mitigate(rawDmg, armor, r.crit);
    const learnInfo = { hit: true, toPet: targetPet, raw: rawDmg, dmg: finalDmg, armor: fullArmor, gap: false, multi: !!opts.multi };
    let passive = null;
    let guard = null;
    let absorbed = 0;
    let judged = 0;
    let guardNotes = {};
    const victim = targetPet ? pet : p;
    let petSoft = null;
    if (targetPet) {
      if (A.Skills && finalDmg > 0) { const sf = A.Skills.softenHit(pet, finalDmg, { crit: r.crit }); if (sf.skill) petSoft = sf.skill; finalDmg = sf.dmg; }
      pet.health = Math.max(0, pet.health - finalDmg);
    } else {
      finalDmg = sturdyCut(p, finalDmg, r.crit); // v3.13: Fortaleza ancestral
      if (C.guardCut) finalDmg = C.guardCut(c, enemy, p, finalDmg); // v3.243.0: Cubrirse y el anillo
      const ab = shieldPlayer(c, p, finalDmg);
      finalDmg = ab.dmg;
      passive = ab.passive;
      guard = ab.guard;
      absorbed = ab.absorbed;
      judged = ab.judged || 0;
      guardNotes = { roca: ab.roca || undefined, blessed: ab.blessed || undefined, blessBy: ab.blessBy || undefined };
      A.State.damagePlayer(finalDmg);
      if (finalDmg > 0 && C.addFury) C.addFury(c, p, 'hurt'); // v3.61.0: el guerrero junta furia al recibir golpes
    }
    const hitEntry = {
      text: opts.free ? `${enemy.displayName} te golpea por la huida fallida`
        : r.crit ? `${enemy.displayName} golpea CRÍTICO a ${targetName}`
        : targetPet ? `${enemy.displayName} hiere a ${pet.name}` : `${enemy.displayName} te hiere`,
      skill: opts.skill || null,
      actor: enemy.displayName, target: targetName, actorIcon: enemyIcon, damageDice: damageNotation,
      roll: r.roll, bonus: atk, total: r.total, vs: defense, vsLabel: 'defensa',
      rawDmg, targetArmor: armor, dmg: finalDmg, passive, absorbed, ...guardNotes, extras: dmgWhy.length ? dmgWhy : undefined, armorOf: armorBase !== armor ? armorBase : undefined,
      hpAfter: targetPet ? pet.health : p.hp, hpMax: targetPet ? pet.maxHealth : p.maxHp,
      result: r.crit ? 'crit' : 'hit',
      fx: { kind: 'attack', actor: fxKey(enemy), target: targetPet ? 'pet' : 'player' },
    };
    if (opts.label) hitEntry.text += ` (${opts.label})`;
    if (learnInfo.gap) hitEntry.gap = fullArmor - armor;
    if (guard === 'invincible') hitEntry.say = { text: `${capE} te pega con todo, pero el golpe rebota: no te hace nada.`, tone: 'good' };
    else if (finalDmg === 0 && !absorbed) hitEntry.say = { text: targetPet ? `${capE} alcanza a ${A.Skills ? A.Skills.noun(pet) : pet.name}, pero no le hace nada.` : pickOne([`${capE} te alcanza, pero tu armadura para el golpe.`, `El golpe de ${A.Skills ? A.Skills.noun(enemy) : enemy.displayName} rebota en tu armadura: no te hace nada.`]), tone: 'good' }; // v3.9
    else if (sayFn) {
      const s = sayFn('hit', { toPet: targetPet, crit: r.crit, dmg: finalDmg });
      if (s) {
        if (!targetPet && A.Narrator && A.Narrator.guardSuffix) s.text += A.Narrator.guardSuffix(hitEntry);
        else if (passive && A.Narrator && A.Narrator.passiveSuffix) s.text += A.Narrator.passiveSuffix(passive, hitEntry);
        hitEntry.say = s;
      }
    }
    if (petSoft) {
      hitEntry.softened = petSoft; // v3.9: el cartel de la pasiva sale sobre la mascota
      if (hitEntry.say && hitEntry.say.text && A.Narrator && A.Narrator.SOFT && A.Narrator.SOFT[petSoft]) hitEntry.say.text += A.Narrator.SOFT[petSoft];
    }
    if (learnInfo.gap && finalDmg > 0 && guard !== 'invincible') {
      if (hitEntry.say && hitEntry.say.text) hitEntry.say.text += ' Encontró un hueco en la armadura.';
      else hitEntry.say = { text: `${capE} encuentra un hueco en ${targetPet ? 'la defensa de ' + pet.name : 'tu armadura'}: ${finalDmg} de daño.`, tone: r.crit ? 'crit' : 'bad' };
    }
    addLog(c, 'enemy', hitEntry);
    if (A.Tactics && A.Tactics.afterStrike) A.Tactics.afterStrike(c, enemy, learnInfo, kit);
    announceGuard(c, guard);
    if (!targetPet) maybeAnnounceFury(c, p);
    // v3.9: si la mascota tiene espinas o el cuerpo en llamas, el que le pega lo sufre
    if (targetPet && finalDmg >= 0 && !opts.ranged && enemy.hp > 0 && !c.result && A.Skills && A.Skills.petReactions) A.Skills.petReactions(c, pet, enemy, kit);
    // v3.223.0: Luz que juzga (ángel): lo que frenó la luz le pega al que golpeó
    if (!targetPet) holyJudge(c, enemy, judged, capE);
    // v3.3: Corteza espinosa (dríade): el que te pega de cerca se clava tus espinas
    const bark = !targetPet && !opts.ranged && P() && P().thornsOf ? P().thornsOf(p) : 0;
    if (bark > 0 && enemy.hp > 0 && !c.result) {
      enemy.hp = Math.max(0, enemy.hp - bark);
      addLog(c, 'system', {
        text: `Corteza espinosa: ${enemy.displayName} recibe ${bark} de daño.`,
        passive: 'corteza_espinosa',
        fx: { kind: 'tick', target: fxKey(enemy), amount: bark, effect: 'bleed', passive: 'corteza_espinosa' },
        say: { text: `${capE} se clava tus espinas: ${bark} de daño.`, tone: 'good' },
      });
      if (enemy.hp <= 0) enemyDown(c, enemy, 'thorns');
    }
    // v3.13: Escamas ardientes y Campo electromagnético: el que te pega de cerca se quema o se electriza
    if (!targetPet && !opts.ranged && enemy.hp > 0 && !c.result) touchReactions(c, p, enemy, capE);
    // v2.4: Anillo de espinas y Pergamino de espinas/reflejar: el que te pega se lastima
    if (!targetPet && finalDmg > 0 && enemy.hp > 0) {
      const frac = (A.Accessories ? A.Accessories.bonus(p, 'thorns') : 0) + (mods.reflect || 0);
      if (frac > 0) {
        const back = Math.max(1, Math.round(finalDmg * frac));
        enemy.hp = Math.max(0, enemy.hp - back);
        addLog(c, 'system', {
          text: `Espinas: ${enemy.displayName} recibe ${back} de daño.`,
          fx: { kind: 'tick', target: fxKey(enemy), amount: back, effect: 'bleed' },
          say: { text: `${capE} se lastima con tus espinas: ${back} de daño.`, tone: 'good' },
        });
        if (enemy.hp <= 0) enemyDown(c, enemy, 'thorns');
      }
    }
    // v2.5: Sed de sangre: se cura con lo que te saca
    if (enemy.hp > 0 && finalDmg > 0 && A.Skills) {
      const ls = A.Skills.lifesteal(enemy);
      if (ls > 0) healEnemy(c, enemy, Math.max(1, Math.round(finalDmg * ls)), { say: '{E} se relame con tu sangre: recupera {n} de vida.', skill: 'sed_sangre' });
    }
    const victimUp = targetPet ? pet.health > 0 : p.hp > 0;
    // v3.95.0: te despierta, frío de tumba, látigo de llamas, rayos que saltan
    if (A.Ident && finalDmg > 0) A.Ident.onStrikeHit(c, enemy, victim, { dmg: finalDmg, crit: r.crit }, kit);
    C._victim = null;
    // v2.5: lo que deja la habilidad (estado, robo, drenar)
    if (opts.onHit && victimUp && finalDmg > 0) opts.onHit(victim, { dmg: finalDmg, toPet: targetPet, crit: r.crit });
    // Efectos por tags del enemigo (veneno, fuego, hielo, ácido). v2.5: Venenoso, el doble de seguido
    if (!opts.noTags && finalDmg > 0 && (targetPet ? pet.health > 0 : p.hp > 0)) {
      const venom = A.Skills ? A.Skills.poisonBoost(enemy) : false;
      const tags = (enemy.tags || []).slice();
      if (venom && !tags.includes('poison')) tags.push('poison');
      for (const tag of tags) {
        const te = TAG_EFFECTS[tag];
        const chance = TAG_EFFECT_CHANCE * (venom && te && te.type === 'poison' ? 1.4 : 1);
        if (te && Math.random() < chance) {
          inflict(c, victim, te.type, { turns: te.turns, value: 1 + Math.floor((A.Balance.Tope.lvOld(enemy.tier || 1) - 1) / 3), source: enemy.id });
          break;
        }
      }
    }
    if (targetPet && pet.health <= 0) petKnockedOut(c, pet);
    if (!targetPet && C.maybeRiposte) C.maybeRiposte(c, enemy, p); // v3.243.0: parada perfecta
    return { hit: true, crit: r.crit, dmg: finalDmg, toPet: targetPet };
  }

  /** v2.5: una criatura recupera vida (Curarse, Drenar, Sed de sangre). */
  function healEnemy(c, enemy, n, opts = {}) {
    if (!enemy || enemy.hp <= 0 || n <= 0) return 0;
    const before = enemy.hp;
    enemy.hp = Math.min(enemy.maxHp, enemy.hp + n);
    const got = enemy.hp - before;
    if (got <= 0) return 0;
    if (opts.cast) addLog(c, 'enemy', { text: `${enemy.displayName} se cura.`, fx: { kind: 'cast', actor: fxKey(enemy), element: 'holy', skill: opts.skill || undefined }, say: { text: '', tone: 'bad' } });
    addLog(c, 'enemy', {
      text: `${enemy.displayName} recupera ${got} de vida.`,
      fx: { kind: 'heal', actor: fxKey(enemy), target: fxKey(enemy), amount: got, skill: !opts.cast && opts.skill ? opts.skill : undefined },
      say: { text: A.Skills.fill(opts.say || '{E} recupera {n} de vida.', enemy, { n: got }), tone: 'bad' },
    });
    return got;
  }

  function executeEnemyAction(enemy) {
    const c = State().combat;
    if (!c || c.result) return;
    if (!enemy || enemy.hp <= 0) { nextActor(); return; }
    // v3.11: bajo el agua no ataca (lo hacen sus tentáculos)
    if (enemy.submerged) {
      if ((c.round % 3) === 1) addLog(c, 'enemy', { text: `${enemy.displayName} se mueve bajo el agua.`, fx: { kind: 'note', actor: fxKey(enemy) }, say: { text: `Una sombra enorme se mueve bajo el agua: ${A.Skills ? A.Skills.noun(enemy) : enemy.displayName} mueve sus tentáculos.`, tone: 'neutral' } });
      State().persist();
      nextActor();
      return;
    }
    // v3.15: antes de actuar, una débil sola puede huir; un escolta cubre a su jefe
    C._actTick = (C._actTick || 0) + 1; // v3.272.0: para avisar una sola vez que está encantada
    C._acting = enemy;
    try { actEnemy(c, enemy); } finally { C._acting = null; }
  }
  function actEnemy(c, enemy) {
    const before = A.Tactics ? A.Tactics.beforeTurn(c, enemy, kit) : null;
    if (before === 'fled' || before === 'back') { // v3.42: 'back' = retrocedió a cubrirse
      State().persist();
      A.Bus.emit('combat:action', { actor: 'enemy' });
      if (checkEnd()) return;
      nextActor();
      return;
    }
    // v2.5: a veces usa una habilidad (si no, el ataque de siempre)
    const usedSkill = A.Skills ? A.Skills.enemyTurn(c, enemy) : false;
    if (!usedSkill && !(A.Ident && A.Ident.plainAttack(c, enemy, kit))) enemyStrike(c, enemy); // v3.95.0: Precio de sangre (demonios)
    maybeDive(c, enemy); // v3.12
    State().persist();
    A.Bus.emit('combat:action', { actor: 'enemy' });
    if (checkEnd()) return;
    nextActor();
  }

  // ============================================================
  // v2.5: herramientas para las habilidades (js/systems/skills.js)
  // ============================================================

  /**
   * Tirada para resistir una habilidad. v3.68.0: porcentaje fijo, igual para todas las razas
   * (antes: D20 + Fuerza/Agilidad/Ingenio contra una dificultad, y +2 a los guerreros).
   * La habilidad funciona el 40% de las veces; 50% si es de un jefe, 5% más si es élite,
   * y 5% más o menos por cada punto de dcMod de la habilidad. Se tira el D20 igual, para verlo.
   */
  function saveChance(enemy, dcMod) {
    let ch = SAVE_TUNE.base;
    if (enemy && enemy.category === 'boss') ch += SAVE_TUNE.boss;
    if (enemy && enemy.elite) ch += SAVE_TUNE.elite;
    ch += (dcMod || 0) * SAVE_TUNE.perDc;
    return Math.max(0.05, Math.min(0.95, ch));
  }
  // v3.182.0: invisible = nadie te alcanza hasta que se te pasa
  function unseenNow(p) { return !!(p && A.ItemFx && A.ItemFx.buffMods(p).invisible); }
  function playerSave(c, enemy, stat, opts = {}) {
    const p = State().player;
    if (unseenNow(p)) return true; // v3.182.0: no te ve, no te puede encantar ni asustar
    let roll = A.Utils.dice(20);
    if (roll === 1 && P() && P().rerollOnes(p)) {
      addLog(c, 'system', { text: 'Suerte: sacaste un 1 y el dado se vuelve a tirar.', fx: { kind: 'passive', passive: 'suerte' } });
      roll = A.Utils.dice(20);
    }
    // v3.245.0: el anillo también sirve para resistir: justo = resistís seguro; cerca = el mejor de dos dados
    const gq = C.guardSave ? C.guardSave(c, enemy, p) : null;
    if (gq === 'good') roll = Math.max(roll, A.Utils.dice(20));
    else if (gq === 'perfect') roll = Math.max(roll, 1 + Math.round(20 * saveChance(enemy, opts.dcMod)));
    // necesitás sacar "need" o más: con 40% de que funcione, 9 o más (12 de 20 caras = 60% de resistir)
    const need = 1 + Math.round(20 * saveChance(enemy, opts.dcMod));
    const mod = 0;
    const total = roll;
    const dc = need;
    const ok = total >= need;
    const statName = (A.Skills && A.Skills.STAT_NAME[stat]) || stat;
    const text = ok ? opts.resist : opts.fail;
    addLog(c, 'system', {
      text: `Tirada para resistir ${opts.label || 'la habilidad'} (${Math.round((21 - need) * 5)}% de resistir): ${ok ? 'resistís' : 'no resistís'}.`,
      roll, bonus: mod, total, vs: dc, vsLabel: 'DC resistir', result: ok ? 'hit' : 'miss',
      fx: { kind: 'save', actor: 'player', target: 'player', stat: statName, from: fxKey(enemy), src: opts.look || undefined },
      say: { text: text ? A.Skills.fill(text, enemy) : '', tone: ok ? 'good' : 'bad' },
    });
    return ok;
  }

  /** Daño sin tirada de ataque (alientos, hechizos, temblores). Devuelve lo que te sacó. */
  function hurtPlayer(c, enemy, dmg, opts = {}) {
    const p = State().player;
    if (dmg > 0 && C.spares && C.spares(enemy, 'hero', p)) { charmHold(c, enemy, p.name); return 0; } // v3.272.0
    // v3.182.0: invisible (Vuelo de dragón, pociones): los alientos, hechizos y temblores tampoco te encuentran
    if (dmg > 0 && unseenNow(p)) {
      addLog(c, 'enemy', { text: `${enemy.displayName} no te encuentra.`, actor: enemy.displayName, target: p.name, dmg: 0, result: 'miss',
        fx: { kind: 'note', actor: fxKey(enemy), target: 'player' }, say: { text: 'No te ve: el golpe pasa de largo y no te hace nada.', tone: 'good' } });
      return 0;
    }
    // v3.234.0: empapado: el rayo pega la mitad más y el fuego la mitad
    if (dmg > 0 && (p.effects || []).some((e) => e.type === 'wet')) {
      if (opts.element === 'shock') dmg = Math.round(dmg * 1.5);
      else if (opts.element === 'fire') dmg = Math.max(1, Math.round(dmg / 2));
    }
    const cut = sturdyCut(p, Math.max(0, dmg), false); // v3.13: Fortaleza ancestral
    const ab = shieldPlayer(c, p, C.guardCut ? C.guardCut(c, enemy, p, cut) : cut); // v3.243.0: Cubrirse y el anillo
    A.State.damagePlayer(ab.dmg);
    if (ab.dmg > 0 && A.Ident) A.Ident.wake(c, p); // v3.95.0: el golpe te despierta
    let say = opts.say ? A.Skills.fill(opts.say, enemy, { d: ab.dmg }) : '';
    if (say && A.Narrator && A.Narrator.guardSuffix) say += A.Narrator.guardSuffix(ab);
    else if (say && ab.passive && A.Narrator && A.Narrator.passiveSuffix) say += A.Narrator.passiveSuffix(ab.passive, ab);
    addLog(c, 'enemy', {
      text: `${enemy.displayName} te hace ${ab.dmg} de daño.`,
      actor: enemy.displayName, target: p.name, dmg: ab.dmg, hpAfter: p.hp, hpMax: p.maxHp, passive: ab.passive, absorbed: ab.absorbed, roca: ab.roca || undefined, blessed: ab.blessed || undefined, blessBy: ab.blessBy || undefined, result: 'hit',
      fx: { kind: 'spell', actor: fxKey(enemy), target: 'player', element: opts.element || 'earth' },
      say: ab.guard === 'invincible' ? { text: 'Te alcanza de lleno, pero rebota: no te hace nada.', tone: 'good' } : { text: say, tone: 'bad' },
    });
    announceGuard(c, ab.guard);
    if (p.hp > 0) maybeAnnounceFury(c, p);
    holyJudge(c, enemy, ab.judged, null);
    return ab.dmg;
  }

  /** v3.223.0: Luz que juzga (ángel): la luz que frenó el golpe quema al que lo dio. */
  function holyJudge(c, enemy, amount, capE) {
    if (!(amount > 0) || !enemy || enemy.hp <= 0 || c.result) return;
    enemy.hp = Math.max(0, enemy.hp - amount);
    const E = capE || enemy.displayName;
    addLog(c, 'system', {
      text: `Luz que juzga: ${enemy.displayName} recibe ${amount} de daño.`,
      passive: 'bendicion', target: enemy.displayName, dmg: amount, hpAfter: enemy.hp, hpMax: enemy.maxHp,
      fx: { kind: 'tick', target: fxKey(enemy), amount, effect: 'sun', passive: 'bendicion' },
      say: { text: `La luz que te cuida le devuelve el golpe a ${E}: ${amount} de daño.`, tone: 'good' },
    });
    if (enemy.hp <= 0) enemyDown(c, enemy, 'thorns');
  }

  function hurtPet(c, enemy, dmg, opts = {}) {
    const pet = State().player.pet;
    if (!pet || pet.health <= 0) return 0;
    if (dmg > 0 && C.spares && C.spares(enemy, 'pet', State().player)) { charmHold(c, enemy, pet.name); return 0; } // v3.272.0
    if (C.guardCut && dmg > 0) dmg = C.guardCut(c, enemy, State().player, dmg, { pet: true }); // v3.245.0: en un ataque a todos, al cubrirte cubrís también a tu mascota
    const got = Math.max(0, Math.min(pet.health, dmg));
    pet.health -= got;
    addLog(c, 'enemy', {
      text: `${enemy.displayName} le hace ${got} de daño a ${pet.name}.`,
      actor: enemy.displayName, target: pet.name, dmg: got, hpAfter: pet.health, hpMax: pet.maxHealth, result: 'hit',
      fx: { kind: 'spell', actor: fxKey(enemy), target: 'pet', element: opts.element || 'earth' },
      say: { text: A.Skills.fill(opts.say || '{P} recibe {d} de daño.', enemy, { d: got }), tone: 'bad' },
    });
    if (pet.health <= 0) petKnockedOut(c, pet);
    return got;
  }

  /** Daño directo de tu mascota (alientos o hechizos de su especie). */
  function hurtEnemy(c, t, dmg, opts = {}) {
    if (!t || t.hp <= 0) return 0;
    const got = Math.max(1, dmg);
    t.hp = Math.max(0, t.hp - got);
    addLog(c, opts.actor === 'pet' ? 'pet' : 'player', {
      text: `${t.displayName} recibe ${got} de daño.`,
      target: t.displayName, dmg: got, hpAfter: t.hp, hpMax: t.maxHp, result: 'hit',
      fx: { kind: 'spell', actor: opts.actor || 'pet', target: fxKey(t), element: opts.element || 'earth' },
      say: { text: opts.say || `${A.Skills.noun(t)} recibe ${got} de daño.`, tone: 'good' },
    });
    if (t.hp <= 0) enemyDown(c, t, 'pet');
    return got;
  }

  function healPet(c, n, opts = {}) {
    const pet = State().player.pet;
    if (!pet || pet.health <= 0 || n <= 0) return 0;
    const before = pet.health;
    pet.health = Math.min(pet.maxHealth, pet.health + n);
    const got = pet.health - before;
    if (got > 0) addLog(c, 'pet', { text: `${pet.name} recupera ${got} de vida.`, fx: { kind: 'heal', actor: 'pet', target: 'pet', amount: got }, say: { text: A.Skills.fill(opts.say || '{P} recupera {n} de vida.', null, { n: got }), tone: 'good' } });
    return got;
  }

  /** Invoca una criatura que se suma a la pelea (actúa al final de la ronda). */
  function summonEnemy(c, by, id, opts = {}) {
    const data = A.Data.getById('enemies', id);
    if (!data || !A.Encounter || !A.Encounter.spawnInstance) return null;
    const inst = A.Encounter.spawnInstance(data);
    if (inst.shiny) { inst.shiny = false; inst.name = data.name; } // las invocadas nunca son brillantes
    // v3.75.0: llega a la altura de quien la llama (antes la Reina Araña traía arañas de nv 1)
    if (by && opts.lift != null && A.Encounter.liftSummon) A.Encounter.liftSummon(inst, by.tier, opts.lift);
    // v3.10: invocaciones especiales (kitsunes de cinco colas, crías de la manada)
    const WORD = ['', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
    if (opts.tails) { inst.tails = opts.tails; inst.name = `${inst.name} de ${WORD[opts.tails] || opts.tails} colas`; }
    if (opts.weak) { inst.maxHp = Math.max(1, Math.round(inst.maxHp * 0.6)); inst.hp = inst.maxHp; inst.name = `${inst.name} joven`; inst.dmgMult = Math.min(inst.dmgMult || 1, 0.8); } // v3.12: también pega menos
    if (opts.hp && opts.hp !== 1) { inst.maxHp = Math.max(1, Math.round(inst.maxHp * opts.hp)); inst.hp = inst.maxHp; }
    inst.displayName = inst.name;
    normalizeInstance(inst);
    inst.summoned = true;
    c.enemies.push(inst);
    assignLabels(c.enemies);
    c.initiative.push({ kind: 'enemy', id: inst.instanceId, name: inst.displayName, speed: inst.speed || 10, tieRoll: 0 });
    return inst;
  }

  /** v3.272.0: lo que pone la que está actuando no le llega al que la encantó. */
  function sparedByActing(victim) {
    const x = C._acting;
    const p = State().player;
    if (!x || !C.spares || !victim || victim.instanceId) return false;
    if (victim === p) return C.spares(x, 'hero', p);
    if (p && victim === p.pet) return C.spares(x, 'pet', p);
    return false;
  }

  const kit = {
    strike: (enemy, opts) => enemyStrike(State().combat, enemy, opts),
    petStrike: (pet, target, opts) => petStrike(State().combat, pet, target, opts),
    // v3.272.0: la encantada no le tira nada al que la encantó (se lo "resiste" solo, sin dado)
    save: (enemy, stat, opts) => (C.spares && C.spares(enemy, 'hero', State().player) ? (charmHold(State().combat, enemy, State().player.name), true) : playerSave(State().combat, enemy, stat, opts)),
    saveChance, // v3.68.0
    status: (victim, type, opts) => (sparedByActing(victim) ? false : inflict(State().combat, victim, type, opts)),
    immune: (victim, type) => (victim === State().player ? immunityOf(victim, type) : (A.Skills ? A.Skills.immune(victim, type) : null)),
    log: (type, payload) => addLog(State().combat, type, payload),
    hurtPlayer: (enemy, dmg, opts) => hurtPlayer(State().combat, enemy, dmg, opts),
    hurtPet: (enemy, dmg, opts) => hurtPet(State().combat, enemy, dmg, opts),
    hurtEnemy: (t, dmg, opts) => hurtEnemy(State().combat, t, dmg, opts),
    healEnemy: (enemy, n, opts) => healEnemy(State().combat, enemy, n, opts),
    healPet: (n, opts) => healPet(State().combat, n, opts),
    summon: (by, id, opts) => summonEnemy(State().combat, by, id, opts),
    rollDamage: (enemy, opts) => rollEnemyDamage(enemy, opts),
    rollPetDamage: (pet, mult) => rollPetDamage(pet, mult),
    playerStats: () => playerStats(),
    alive: () => aliveEnemies(),
    fxKey,
    // v3.0: alientos y temblores le llegan a todos los héroes del grupo
    forEachHero: (fn) => forEachHero(fn),
    // v3.2: el aullido de tu mascota anima a todo el grupo
    heroes: () => heroesOf(State().combat),
  };


  Object.assign(C, { enemyStrike, healEnemy, executeEnemyAction, playerSave, hurtPlayer, hurtPet, hurtEnemy, healPet, summonEnemy, kit });
})(window.Aventurs);
