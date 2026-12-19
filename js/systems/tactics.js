/* ============================================================
   Aventurs — v3.15: criaturas más inteligentes

   Cada criatura tiene un nivel de inteligencia según su familia:
     0 simple  — animales, bichos, plantas, babosas, gólems, zombis y esqueletos
     1 normal  — humanoides, gigantes, espíritus, hadas y dragones jóvenes
     2 lista   — magos (arcanos), demonios, aberraciones, celestiales, dragones
                 grandes y todos los jefes (la élite sube un nivel)
   (`iq: 0|1|2` en la criatura manda sobre esto.)

   Lo que hacen según cuán listas son:
   - A quién atacar: las simples, a cualquiera. Las demás rematan al más
     herido y prefieren al de menos armadura; las listas van primero contra
     el que se cura (ángel, dríade, vampiro) y su mascota si cura.
   - Habilidades en el momento justo (js/systems/skills.js usa adjust()):
     curarse cuando están mal (no con la vida llena), invocar o enfurecerse
     con poca vida, aturdir o dormir al más peligroso, cortar la curación
     del que se cura.
   - En equipo: la manada se tira sobre el mismo blanco; el chamán cura a
     los suyos; los escoltas se ponen delante del jefe herido.
   - Huir: las débiles (y las cobardes) que quedan solas y heridas a veces
     escapan. La que huye no deja botín (y da la mitad de experiencia).

   v3.23: contra los que tienen mucha defensa o mucha armadura
   - Te estudian: cada ronda que les esquivás les da +1 de precisión contra
     vos (simples hasta +1, normales hasta +2, listas hasta +3). Cuando
     aciertan pierden 1.
   - Buscan el hueco: si tu armadura les para la mitad del golpe o más, el
     próximo va a una juntura y no cuenta parte de tu armadura (simples un
     cuarto, normales la mitad, listas tres cuartos).
   - Te rodean: si sos duro de pegar y son varias, las que piensan (y las
     manadas) se reparten los lados: +1 de precisión si queda otra en pie.
   - Cambian de plan: si no te pueden pegar, usan más alientos, hechizos,
     temblores, golpes que atraviesan y estados (lo que no depende de tu
     defensa), y van contra tu mascota o el compañero más fácil.
   - Las que piensan usan sus habilidades más seguido y se cubren cuando
     están mal.

   v3.42: en equipo y según su especie
   - Se coordinan: la más lista del grupo señala a uno (el más herido, el
     que cura, el que quedó tirado) y las otras que piensan van contra ese.
     Al que quedó aturdido, dormido, agarrado o en el suelo lo aprovechan.
   - Cuidan a sus heridas: una compañera se pone delante de la que está
     muy mal (+2 de defensa); la herida que tiene un curandero al lado
     retrocede y se cubre; el curandero cura a la peor.
   - Cada especie pelea a su manera (STYLES): las bestias cazan al herido,
     los insectos te rodean siempre, los no muertos no sueltan, los
     humanoides van primero contra el mago y el curandero, los magos y
     seres de luz prefieren sus hechizos, los gigantes y los gólems rompen
     armaduras, los dragones van contra el más fuerte, los demonios y las
     aberraciones contra el más débil, los espíritus asustan y ciegan.
   ============================================================ */

(function (A) {
  'use strict';

  const B = () => A.Balance || {};
  const State = () => A.State;

  const SMART = ['arcane', 'demon', 'aberration', 'celestial'];
  const NORMAL = ['humanoid', 'giant', 'spirit', 'fey', 'alien', 'dragon'];
  const HEALER_RACES = ['angel', 'driade', 'vampiro'];
  const CONTROL = ['stun', 'sleep', 'fear', 'grab', 'silence', 'blind'];

  // Huir: chance por turno, cuando queda sola y con menos de esta vida
  const FLEE = { chance: 0.35, below: 0.5 };
  // Pegarle a la mascota (en solitario): la base de siempre y lo que cambia
  const PET = { base: 0.30, finishPet: 0.55, finishHero: 0.12, healerPet: 0.5 };

  // v3.23: estudiar (precisión máxima que ganan por iq) y buscar el hueco (parte de la armadura que no cuenta)
  const STUDY = [1, 2, 3];
  const GAP = [0.25, 0.5, 0.75];
  const TOUGH_HIT = 0.5; // con menos chance que esto de pegarte, sos "duro"
  const FLANK_HIT = 0.35; // te rodean si, de frente, te pegan menos que esto

  function dataOf(x) { return x ? A.Data.getById('enemies', x.id) || x : null; }

  /** 0 simple · 1 normal · 2 lista. */
  function iq(x) {
    if (!x) return 0;
    const d = dataOf(x) || {};
    let n;
    if (d.iq === 0 || d.iq === 1 || d.iq === 2) n = d.iq;
    else if (x.category === 'boss' || d.category === 'boss') n = 2;
    else {
      const fam = d.family || x.family || [];
      if (fam.some((f) => SMART.includes(f))) n = 2;
      else if (fam.includes('dragon')) n = (d.tier || 1) >= 9 ? 2 : 1;
      else if (fam.includes('undead')) n = fam.includes('humanoid') || fam.includes('spirit') ? 1 : 0;
      else if (fam.some((f) => NORMAL.includes(f))) n = 1;
      else n = 0;
    }
    if (x.elite) n = Math.min(2, n + 1);
    return n;
  }

  const ratio = (cur, max) => (max > 0 ? cur / max : 1);
  function isHealer(h) {
    if (!h) return false;
    if (HEALER_RACES.includes(h.raceId)) return true;
    return false;
  }
  function petHeals(pet) {
    if (!pet || !A.Skills) return false;
    return A.Skills.listFor(pet).some((s) => s.act === 'heal' || s.act === 'healAlly');
  }
  function armorOf(h) {
    try { return (B().playerCombatStats ? B().playerCombatStats(h).armor : 0) || 0; } catch (e) { return 0; }
  }
  function packOf(c, x) {
    if (!c) return [];
    return c.enemies.filter((e) => e !== x && e.hp > 0 && e.id === x.id);
  }
  /** La manada: los que tienen Manada o son animales del mismo tipo. */
  function hunts(c, x) {
    if (!packOf(c, x).length) return false;
    if (A.Skills && A.Skills.has(x, 'manada')) return true;
    const fam = (dataOf(x) || {}).family || [];
    return fam.includes('beast') || fam.includes('insect');
  }

  /**
   * En grupo: a qué héroe le pega esta criatura.
   * heroes: los que están en pie.
   */
  function pickHero(c, x, heroes) {
    const up = (heroes || []).filter((h) => h && h.hp > 0);
    if (!up.length) return null;
    if (up.length === 1) return up[0];
    // v3.179.0: Provocación (enano): todos le pegan al que provoca
    const taunt = up.find((h) => (h.effects || []).some((e) => e.type === 'buff' && e.mods && e.mods.taunt > 0));
    if (taunt) return taunt;
    const hid = (h) => (A.State.hidOf ? A.State.hidOf(h) : h.name);
    // v3.42: aprovechan al que quedó tirado y siguen la marca de la líder
    const co = coordPick(c, x, up, hid);
    if (co) return co;
    // La manada se tira sobre el mismo blanco
    const focus = c && c._focus && c._focus[x.id];
    if (focus && hunts(c, x)) {
      const same = up.find((h) => hid(h) === focus);
      if (same && Math.random() < 0.75) return same;
    }
    const n = iq(x);
    let pick;
    if (n === 0) pick = up[Math.floor(Math.random() * up.length)];
    else {
      const armors = up.map(armorOf);
      const avgArmor = armors.reduce((s, a) => s + a, 0) / armors.length;
      const w = up.map((h, i) => {
        const r = ratio(h.hp, h.maxHp);
        let v = 1 + 1.5 * (1 - r);          // el más herido
        if (r < 0.25) v *= 2;               // rematar
        v *= (avgArmor + 3) / (armors[i] + 3); // el de menos armadura
        if (n >= 2 && isHealer(h)) v *= 1.8;    // primero el que cura
        // v3.23: el que puede pegarle (contra el de mucha defensa casi no gasta golpes)
        const m = memo(x);
        const hc = hitChance(enemyAtk(x) + Math.min(STUDY[n], m.miss[keyOfHero(h)] || 0), defOf(h));
        v *= 0.25 + hc * (n >= 2 ? 1.5 : 1);
        v *= styleWeight(x, h, up); // v3.42: cada especie a su manera
        return v;
      });
      const total = w.reduce((s, v) => s + v, 0);
      let r = Math.random() * total;
      pick = up[up.length - 1];
      for (let i = 0; i < up.length; i++) { r -= w[i]; if (r <= 0) { pick = up[i]; break; } }
    }
    if (c && hunts(c, x)) (c._focus = c._focus || {})[x.id] = hid(pick);
    // v3.42: si es la líder, señala a ese para las demás
    if (c && leaderOf(c) === x) setMark(c, x, hid(pick), pick.name, A._pelea && A._pelea.kit);
    return pick;
  }

  /** Chance de que el golpe vaya a tu mascota y no a vos. */
  function petChance(c, x, hero, pet) {
    const n = iq(x);
    // La manada sigue al primero que mordió
    const focus = c && c._petFocus && c._petFocus[x.id];
    if (focus && hunts(c, x)) return focus === 'pet' ? 0.7 : 0.1;
    if (n === 0) return PET.base;
    const rp = ratio(pet.health, pet.maxHealth || pet.maxHp || pet.health);
    const rh = ratio(hero.hp, hero.maxHp);
    // v3.42: al que quedó tirado lo aprovechan; y siguen la marca de la líder
    if (isDown(hero) && !isDown(pet)) return 0.12;
    if (isDown(pet) && !isDown(hero)) return 0.6;
    const mk = markOf(c);
    const hk = keyOfHero(hero);
    if (mk && mk.by !== x.instanceId && Math.random() < followChance(x)) return mk.key === 'pet:' + hk ? 0.75 : 0.1;
    const st = styleOf(x);
    if (st === 'implacable') return PET.base * 0.5;
    if (st === 'caza' && rp < 0.4 && rh > 0.4) return PET.finishPet;
    if (rh < 0.3) return PET.finishHero;             // a vos te falta poco
    if (rp < 0.25 && rh > 0.5) return PET.finishPet; // a tu mascota le falta poco
    if (n >= 2 && petHeals(pet) && !isHealer(hero)) return PET.healerPet; // la que cura, primero
    return PET.base;
  }
  /** Para la manada: a quién le pegó (así los demás van al mismo). */
  function notePetTarget(c, x, toPet) {
    // v3.42: la líder señala (vos o tu mascota)
    const h0 = A.State.player;
    if (c && !c.party && iq(x) >= 1 && h0 && h0.pet && h0.pet.health > 0 && leaderOf(c) === x) {
      const h = h0;
      const pet = h.pet;
      const key = (toPet ? 'pet:' : '') + keyOfHero(h);
      setMark(c, x, key, toPet && pet ? pet.name : (h ? h.name : 'vos'), A._pelea && A._pelea.kit);
    }
    if (!c || !hunts(c, x)) return;
    (c._petFocus = c._petFocus || {})[x.id] = toPet ? 'pet' : 'hero';
  }

  /**
   * Habilidades en el momento justo: cambia el peso de cada una y marca las urgentes
   * (las que una criatura lista no deja pasar). opts: [{ sk, w }].
   */
  function adjust(x, opts, k) {
    const n = iq(x); // v3.98.1 (pedido de Anibal): todas eligen con cabeza; las que piensan más, además, con estilo
    const p = A.State.player;
    const mine = ratio(x.hp, x.maxHp);
    const theirs = p ? ratio(p.hp, p.maxHp) : 1;
    const hard = tough(A.State.combat, x); // v3.23: no te puede pegar bien
    const out = [];
    for (const o of opts) {
      const sk = o.sk;
      let w = o.w;
      let urgent = false;
      switch (sk.act) {
        case 'heal':
          if (mine > 0.6) w = 0;                 // con la vida llena no se cura
          else if (mine < 0.35) { w *= 3; urgent = true; }
          break;
        case 'healAlly': {
          const low = k.alive().some((e) => e.hp > 0 && ratio(e.hp, e.maxHp) < 0.4);
          if (low) { w *= 2; urgent = true; }
          break;
        }
        case 'summon': case 'rally':
          if (mine < 0.5) { w *= 2; if (n >= 2) urgent = true; }
          break;
        case 'guard':
          if (mine < 0.5) w *= 2; // v3.23: herida, se cubre
          break;
        case 'debuff':
          // v3.98.1: si estás por caer, te remata en vez de gastar el turno en un hechizo sin daño
          if (theirs < 0.25 && !(sk.status === 'noheal' && p && isHealer(p))) { w *= 0.3; break; }
          if (sk.status === 'noheal' && p && isHealer(p)) { w *= 3; if (n >= 2) urgent = true; }
          else if (n >= 2 && CONTROL.includes(sk.status) && theirs > 0.5) w *= 2; // al más peligroso, cuando está entero
          else if (n >= 2 && sk.status === 'silence' && p && p.hasMagic) w *= 2;
          break;
        default:
          if (sk.onHit && sk.onHit.type === 'noheal' && p && isHealer(p)) w *= 2.5;
          if (n >= 2 && sk.onHit && CONTROL.includes(sk.onHit.type) && theirs > 0.5) w *= 1.5;
          // la furia y los golpes de "cuando está mal", con poca vida
          if (sk.when === 'hurt') w *= 1.5;
          break;
      }
      // v3.23: si no te puede pegar, lo que no depende de tu defensa
      if (hard && bypasses(sk)) { w *= n >= 2 ? 3 : 2; if (n >= 2) urgent = true; }
      // v3.42: estilos
      const st = styleOf(x);
      if (st === 'arcana' && bypasses(sk)) w *= 1.5;
      if (st === 'acecho' && ['fear', 'blind', 'sleep'].includes(sk.status || (sk.onHit && sk.onHit.type))) w *= 1.8;
      if (w > 0) out.push({ sk, w, urgent });
    }
    return out;
  }

  /**
   * Antes del turno de una criatura: huir o cubrir al jefe.
   * Devuelve 'fled' si se fue (el turno termina) o null.
   */
  function beforeTurn(c, x, k) {
    if (!c || !x || x.hp <= 0) return null;
    const n = iq(x);
    const d = dataOf(x) || {};
    const alive = c.enemies.filter((e) => e.hp > 0);
    // Huir: débil o cobarde, sola, herida, y la pelea empezó con más de una
    const started = c.enemies.filter((e) => !e.summoned).length;
    const coward = d.coward === true || x.category === 'weak';
    const stuck = (x.effects || []).some((e) => ['stun', 'grab', 'sleep', 'prone'].includes(e.type));
    if (coward && !x.summoned && x.category !== 'boss' && !x.miniBoss && alive.length === 1 && started >= 2 && !stuck
      && ratio(x.hp, x.maxHp) < FLEE.below && Math.random() < FLEE.chance) {
      x.fled = true;
      x.hp = 0;
      k.log('system', {
        text: `${x.displayName} huye.`,
        fled: x.displayName,
        fx: { kind: 'death', target: k.fxKey(x) },
        say: { text: A.Skills.fill('{E} se ve sola, da media vuelta y sale corriendo. Se lleva lo que tenía encima.', x), tone: 'neutral' },
      });
      return 'fled';
    }
    // Los escoltas se ponen delante del jefe herido (una vez por ronda)
    if (x.category !== 'boss') {
      const boss = alive.find((e) => e !== x && (e.category === 'boss' || e.miniBoss) && (n >= 1 ? ratio(e.hp, e.maxHp) < 0.6 : danger(e)));
      if (boss && (c._covered || 0) !== c.round && !A.Balance.stackFull(boss, 'guard')) {
        c._covered = c.round;
        A.Balance.stackEffect(boss, 'guard', 2, 2, 'escolta');
        k.log('enemy', {
          text: `${x.displayName} cubre a ${boss.displayName} (+2 de defensa).`,
          fx: { kind: 'status', target: k.fxKey(boss), effect: 'guard' },
          say: { text: A.Skills.fill(`{E} se pone delante de ${A.Skills ? A.Skills.noun(boss) : boss.displayName} para cubrirlo.`, x), tone: 'bad' },
        });
      }
    }
    // v3.42: cuidar a las heridas (cubrirlas o retroceder detrás del curandero)
    if (careTurn(c, x, k) === 'back') return 'back';
    return null;
  }

  // ============================================================
  // v3.23: leer al rival (defensa y armadura altas)
  // ============================================================

  function keyOf(victim, toPet) {
    const h = A.State.player;
    const hid = h && A.State.hidOf ? A.State.hidOf(h) : 'yo';
    return (toPet ? 'pet:' : '') + (hid || 'yo');
  }
  /** Hasta cuánto te estudia (los jefes, uno menos: ya pegan fuerte). */
  function capOf(x) { return Math.max(1, STUDY[iq(x)] - (x.category === 'boss' ? 1 : 0)); }
  function keyOfHero(h) { return (h && A.State.hidOf ? A.State.hidOf(h) : 'yo') || 'yo'; }
  function memo(x) { return (x._ai = x._ai || { miss: {}, gap: {}, said: {} }); }
  const Pe = () => A._pelea || {};
  function enemyAtk(x) { try { return (Pe().enemyStats ? Pe().enemyStats(x).attack : x.attack) || 0; } catch (e) { return x.attack || 0; } }
  function defOf(h) { try { return (B().playerCombatStats ? B().playerCombatStats(h).defense : 10) || 10; } catch (e) { return 10; } }
  function petDef(pet) { try { return (Pe().petStats ? Pe().petStats(pet).defense : 10) || 10; } catch (e) { return 10; } }
  /** Chance de pegar con un D20 (el 20 pega siempre, el 1 nunca). */
  function hitChance(atk, def) { return Math.max(0.05, Math.min(0.95, (21 - (def - atk)) / 20)); }

  /** ¿Le cuesta pegarle al héroe que tiene enfrente? (por la tirada o porque ya le paró golpes) */
  function tough(c, x) {
    const p = A.State.player;
    if (!p || !x) return false;
    const m = memo(x);
    const k = keyOf(p, false);
    if ((m.gap[k] || 0) > 0 || (m.miss[k] || 0) >= 2) return true;
    return hitChance(enemyAtk(x) + (m.miss[k] || 0), defOf(p)) < TOUGH_HIT;
  }

  /** Lo que suma a un golpe: precisión por estudiarte y armadura que no cuenta. */
  function strikeMods(c, x, toPet, multi) {
    const out = { atk: 0, gap: 0 };
    if (!x) return out;
    const n = iq(x);
    const m = memo(x);
    const k = keyOf(null, toPet);
    out.atk = Math.min(capOf(x), m.miss[k] || 0);
    if (m.gap[k] && !multi) out.gap = Math.min(1, GAP[n] + (styleOf(x) === 'aplastar' ? 0.25 : 0)); // los golpes seguidos (tres cabezas, ráfagas) no apuntan
    // te rodean: si sos duro de pegar, los que piensan (y las manadas) se reparten los lados
    const swarm = styleOf(x) === 'enjambre'; // v3.42: los insectos te rodean siempre
    if (c && !toPet && (swarm || ((n >= 1 || hunts(c, x)) && hitChance(enemyAtk(x), defOf(A.State.player)) < FLANK_HIT))) {
      const others = c.enemies.filter((e) => e !== x && e.hp > 0 && !e.submerged).length;
      if (others > 0) { out.flank = 1; out.atk += 1; }
    }
    return out;
  }

  /** Después de un golpe: aprende de lo que pasó. info: { hit, dmg, raw, armor, toPet, gap } */
  function afterStrike(c, x, info, k) {
    if (!x || !info) return;
    const n = iq(x);
    const m = memo(x);
    const key = keyOf(null, info.toPet);
    const name = info.toPet ? 'pet' : 'hero';
    if (!info.hit) {
      const before = Math.min(STUDY[n], m.miss[key] || 0);
      // una vez por ronda (la hidra con siete cabezas no aprende tres veces más rápido)
      const rd = c ? c.round : 0;
      m.seen = m.seen || {};
      if (m.seen[key] === rd) return;
      m.seen[key] = rd;
      m.miss[key] = (m.miss[key] || 0) + 1;
      const now = Math.min(STUDY[n], m.miss[key]);
      if (now >= 2 && before < 2 && !m.said['study' + key] && k && x.hp > 0) {
        m.said['study' + key] = true;
        k.log('enemy', {
          text: `${x.displayName} estudia cómo te movés (+${now} de precisión).`,
          fx: { kind: 'note', actor: k.fxKey(x) },
          say: { text: A.Skills.fill(name === 'pet' ? '{E} no le saca el ojo de encima a {p}: ya sabe para dónde salta.' : '{E} te estudia: ya adivina para dónde vas a esquivar.', x), tone: 'bad' },
        });
      }
      return;
    }
    if (styleOf(x) !== 'implacable') m.miss[key] = Math.max(0, Math.min(STUDY[n], m.miss[key] || 0) - 1); // no se olvida de golpe (los no muertos, nunca)
    if (info.gap) m.gap[key] = 0; // ya usó el hueco: lo tiene que volver a buscar
    // la armadura le paró casi todo: busca el hueco para el próximo
    if (info.armor > 0 && info.raw > 0 && info.dmg <= Math.max(1, info.raw * (styleOf(x) === 'aplastar' ? 0.7 : 0.5))) {
      m.gap[key] = 1;
      if (!m.said['gap' + key] && k && x.hp > 0) {
        m.said['gap' + key] = true;
        k.log('enemy', {
          text: `${x.displayName} busca un hueco en la armadura.`,
          fx: { kind: 'note', actor: k.fxKey(x) },
          say: { text: A.Skills.fill(name === 'pet' ? '{E} ve que no le hace nada a {p} y busca dónde no la protege nada.' : '{E} ve que tu armadura aguanta y busca las junturas.', x), tone: 'bad' },
        });
      }
    }
  }

  /** En solitario: ¿conviene más pegarle a la mascota? (devuelve un factor para la chance) */
  function petEase(x, hero, pet) {
    if (iq(x) < 1 || !pet) return 1;
    const atk = enemyAtk(x);
    const m = memo(x);
    const hHero = hitChance(atk + (m.miss[keyOf(null, false)] || 0), defOf(hero));
    const hPet = hitChance(atk, petDef(pet));
    if (hHero < TOUGH_HIT && hPet > hHero + 0.15) return iq(x) >= 2 ? 1.8 : 1.4;
    return 1;
  }

  /** Más ganas de usar habilidades: las que piensan, y contra los duros. */
  function useBonus(c, x) {
    const n = iq(x);
    const boss = x.category === 'boss'; // los jefes ya usan las suyas seguido
    return (boss ? 0 : n * 0.05) + (n >= 1 && tough(c, x) ? (boss ? 0.08 : 0.15) : 0);
  }

  /** Lo que no depende de tu defensa ni de tu armadura. */
  function bypasses(sk) {
    if (!sk) return false;
    if (['breath', 'quake', 'bolt', 'debuff'].includes(sk.act)) return true;
    if (sk.pierce) return true;
    if (sk.onHit && sk.onHit.save) return true;
    return false;
  }

  // ============================================================
  // v3.42: cómo pelea cada especie
  // ============================================================

  const STYLES = {
    caza:      { name: 'Cazadora', text: 'Va contra el más herido y lo remata; si tu mascota está mal, va por ella.' },
    enjambre:  { name: 'Enjambre', text: 'Siempre que son varias te rodean (+1 de precisión).' },
    implacable:{ name: 'Implacable', text: 'No suelta a su presa: no se olvida de lo que aprendió y casi no mira a tu mascota.' },
    tactica:   { name: 'Táctica', text: 'Va primero contra el mago y el que cura, y cubre a los suyos heridos.' },
    arcana:    { name: 'Hechicera', text: 'Prefiere sus hechizos y lo que no depende de tu defensa.' },
    aplastar:  { name: 'Rompe armaduras', text: 'Encuentra el hueco de la armadura más rápido y lo aprovecha más.' },
    altiva:    { name: 'Orgullosa', text: 'Va contra el más fuerte del grupo.' },
    cruel:     { name: 'Cruel', text: 'Va contra el más débil y contra el que tiene miedo.' },
    acecho:    { name: 'Acechadora', text: 'Usa más el miedo, la ceguera y el sueño.' },
    bruta:     { name: 'Bruta', text: 'Pega a lo que tiene más cerca, sin pensar mucho.' },
  };
  const FAM_STYLE = [
    ['insect', 'enjambre'], ['undead', 'implacable'], ['dragon', 'altiva'], ['demon', 'cruel'], ['aberration', 'cruel'],
    ['arcane', 'arcana'], ['celestial', 'arcana'], ['fey', 'arcana'], ['giant', 'aplastar'], ['construct', 'aplastar'],
    ['spirit', 'acecho'], ['humanoid', 'tactica'], ['goblinoid', 'tactica'], ['alien', 'tactica'], ['beast', 'caza'], ['reptile', 'caza'],
  ];
  /** El estilo de pelea de una criatura (`style` en sus datos manda). */
  function styleOf(x) {
    if (!x) return 'bruta';
    const d = dataOf(x) || {};
    if (d.style && STYLES[d.style]) return d.style;
    const fam = d.family || x.family || [];
    for (const [f, st] of FAM_STYLE) if (fam.includes(f)) return st;
    return 'bruta';
  }
  function styleInfo(x) { const id = styleOf(x); return { id, ...STYLES[id] }; }
  const IQ_NAME = ['simple', 'normal', 'lista'];
  /** Para la tarjeta y el bestiario: "Lista · Táctica: va primero contra...". */
  function describe(x) {
    const st = styleInfo(x);
    const n = iq(x);
    const smart = n >= 1 || x.category === 'boss';
    return { iq: n, iqName: IQ_NAME[n], style: st.id, styleName: st.name, text: st.text + (smart ? ' Si tu defensa es muy alta, intenta bajártela.' : '') };
  }

  const DOWN = ['stun', 'sleep', 'grab', 'prone'];
  function isDown(h) { return !!(h && (h.effects || []).some((e) => DOWN.includes(e.type))); }
  function hasFear(h) { return !!(h && (h.effects || []).some((e) => e.type === 'fear')); }

  /** Peso extra de un héroe según el estilo de la criatura (en grupo). */
  function styleWeight(x, h, up) {
    const st = styleOf(x);
    const r = ratio(h.hp, h.maxHp);
    switch (st) {
      case 'caza': return r < 0.5 ? 1.6 : 1;
      case 'tactica': return (h.hasMagic || isHealer(h)) ? 1.6 : 1;
      case 'altiva': { const top = Math.max(...up.map((u) => u.maxHp || 0)); return h.maxHp >= top ? 1.6 : 1; }
      case 'cruel': { const low = Math.min(...up.map((u) => u.maxHp || 0)); return (h.maxHp <= low ? 1.6 : 1) * (hasFear(h) ? 1.5 : 1); }
      default: return 1;
    }
  }

  /** La marca del grupo: a quién señaló la más lista. */
  function markOf(c) { return c && c._mark && c._mark.round >= (c.round || 0) - 1 ? c._mark : null; }
  function leaderOf(c) {
    const smart = (c ? c.enemies : []).filter((e) => e.hp > 0 && !e.submerged && iq(e) >= 1);
    if (smart.length < 2) return null; // sola no tiene a quién avisarle
    return smart.sort((a, b) => iq(b) - iq(a) || (b.tier || 1) - (a.tier || 1))[0];
  }
  /** La líder señala: guarda la marca y lo cuenta una vez por pelea. */
  function setMark(c, x, key, name, k) {
    if (!c) return;
    const prev = c._mark && c._mark.key;
    c._mark = { key, round: c.round || 0, by: x.instanceId };
    if (prev !== key && k && !(c._markSaid || {})[key]) {
      (c._markSaid = c._markSaid || {})[key] = true;
      k.log('enemy', {
        text: `${x.displayName} marca a ${name}: le pegan todas juntas.`,
        fx: { kind: 'note', actor: k.fxKey(x) },
        say: { text: A.Skills.fill(`{E} le marca a los suyos a ${name}: ahora le pegan todas juntas.`, x), tone: 'bad' },
      });
    }
  }
  function followChance(x) { const n = iq(x); return n >= 2 ? 0.7 : n === 1 ? 0.55 : 0; }

  /**
   * Antes de que elijan a quién pegar (en grupo): aprovechan al que quedó tirado
   * y siguen la marca de la líder. Devuelve el héroe o null (elige como siempre).
   */
  function coordPick(c, x, up, hid) {
    if (iq(x) < 1 || up.length < 2) return null;
    const downs = up.filter(isDown);
    if (downs.length && Math.random() < 0.6) return downs[0];
    const mk = markOf(c);
    if (mk && mk.by !== x.instanceId && Math.random() < followChance(x)) {
      const h = up.find((u) => hid(u) === mk.key);
      if (h) return h;
    }
    return null;
  }

  // ============================================================
  // v3.42: cuidar a las heridas
  // ============================================================

  function healerOf(c, x) {
    return (c ? c.enemies : []).find((e) => e !== x && e.hp > 0 && A.Skills && A.Skills.listFor(e).some((s) => s.act === 'healAlly'));
  }
  function guarded(e) { return A.Balance.stackFull(e, 'guard'); } // v3.44.5: la guardia se acumula hasta 3

  /**
   * Antes del turno: cubrir a la que está muy mal o retroceder detrás del curandero.
   * Devuelve 'back' si usó el turno para retroceder.
   */
  function careTurn(c, x, k) {
    const n = iq(x);
    if (n < 1 || x.category === 'boss') return null;
    const alive = c.enemies.filter((e) => e.hp > 0 && !e.submerged);
    // retroceder: muy herida, con un curandero al lado y alguna compañera entera adelante
    const hurtX = ratio(x.hp, x.maxHp);
    const healer = healerOf(c, x);
    const front = alive.some((e) => e !== x && e !== healer && ratio(e.hp, e.maxHp) > 0.5);
    if (hurtX < 0.3 && healer && front && !guarded(x) && !x._backed && Math.random() < 0.5) {
      x._backed = true;
      A.Balance.stackEffect(x, 'guard', 2, 3, 'retroceder'); // v3.44.5: se acumula
      k.log('enemy', {
        text: `${x.displayName} retrocede detrás de ${healer.displayName} (+3 de defensa).`,
        fx: { kind: 'status', target: k.fxKey(x), effect: 'guard' },
        say: { text: A.Skills.fill(`{E} está muy mal herida: retrocede y se esconde detrás de ${A.Skills.noun(healer)} para que la cure.`, x), tone: 'bad' },
      });
      return 'back';
    }
    // cubrir a la que está muy mal (una vez por ronda en todo el grupo)
    if ((c._covered || 0) === c.round) return null;
    const st = styleOf(x);
    const need = alive.filter((e) => e !== x && !guarded(e) && ratio(e.hp, e.maxHp) < 0.35 && e.category !== 'boss')
      .sort((a, b) => ratio(a.hp, a.maxHp) - ratio(b.hp, b.maxHp))[0];
    const chance = st === 'tactica' ? 0.7 : n >= 2 ? 0.5 : 0.3;
    if (need && ratio(x.hp, x.maxHp) > 0.4 && Math.random() < chance) {
      c._covered = c.round;
      A.Balance.stackEffect(need, 'guard', 2, 2, 'cubrir'); // v3.44.5: se acumula
      k.log('enemy', {
        text: `${x.displayName} cubre a ${need.displayName} (+2 de defensa).`,
        fx: { kind: 'status', target: k.fxKey(need), effect: 'guard' },
        say: { text: A.Skills.fill(`{E} se pone delante de ${A.Skills.noun(need)}, que está muy herida.`, x), tone: 'bad' },
      });
    }
    return null;
  }

  // ============================================================
  // v3.46.1: usar bien lo que tienen (menos azar)
  // ============================================================

  // Lo que te baja la defensa o la armadura
  const BREAKS = ['prone', 'exposed', 'corrode', 'shred', 'cold', 'curse'];
  function breakStatus(sk) {
    if (!sk) return null;
    const t = sk.act === 'debuff' || sk.act === 'breath' || sk.act === 'quake' ? sk.status : sk.onHit ? sk.onHit.type : null;
    return BREAKS.includes(t) ? t : null;
  }
  function playerHasType(t) { const p = A.State.player; return !!(p && (p.effects || []).some((e) => e.type === t)); }
  /** Tu defensa es tan alta que casi no te puede pegar. */
  function wallOf(c, x) { return hitChance(enemyAtk(x), defOf(A.State.player)) < 0.45; }
  /** ¿Le sumamos "Romper la guardia"? Las que piensan (y los jefes), contra un muro, si no tienen otra cosa que baje la defensa. */
  function wantsBreaker(c, x, actives) {
    if (!c || !x || x.summoned) return false;
    if (iq(x) < 1 && x.category !== 'boss') return false;
    if ((actives || []).some((sk) => breakStatus(sk))) return false;
    return wallOf(c, x);
  }

  /**
   * Lo que una criatura que piensa (o un jefe) no deja pasar: lo usa sin tirar el dado.
   * Devuelve la habilidad o null (y ahí sigue el sorteo de siempre).
   */
  /**
   * v3.96.0 (pedido de Anibal): toda criatura que puede curar, cura cuando eso salva a alguien,
   * piense mucho o poco. "En peligro" = con poca vida o con menos vida que un golpe fuerte tuyo.
   * Devuelve { sk, who } o null. who = a quién cura Sanar (el que más se está por caer; primero el jefe).
   */
  function danger(e) {
    if (!e || e.hp <= 0) return false;
    const r = ratio(e.hp, e.maxHp);
    const p = A.State.player;
    let hit = 0;
    try { const C = A._pelea; const d = p && C && C.composePlayerDamage ? C.composePlayerDamage(p) : null; hit = d && d.range ? d.range.max : 0; } catch (_) { hit = 0; }
    return r < 0.4 || (hit > 0 && e.hp <= hit && r < 0.75);
  }
  function rescue(c, x, opts, k) {
    if (!c || !x || !opts || !opts.length || !k) return null;
    const ha = opts.find((o) => o.sk.act === 'healAlly');
    if (ha) {
      const mates = k.alive().filter((e) => e.hp > 0 && e.hp < e.maxHp && danger(e));
      if (mates.length) {
        mates.sort((a, b) => ((b.category === 'boss') - (a.category === 'boss')) || (ratio(a.hp, a.maxHp) - ratio(b.hp, b.maxHp)));
        return { sk: ha.sk, who: mates[0] };
      }
    }
    const heal = opts.find((o) => o.sk.act === 'heal');
    if (heal && x.hp < x.maxHp && (ratio(x.hp, x.maxHp) < 0.35 || danger(x))) return { sk: heal.sk, who: x };
    // v3.98.1: sin cura a mano, Bendición de vida (a todos) si alguno de los suyos se cae
    const gv = opts.find((o) => o.sk.act === 'vigor' && o.sk.group);
    if (gv && k.alive().some((e) => danger(e) && !A.Balance.stackFull(e, 'vigor'))) return { sk: gv.sk, who: x };
    // v3.98.1: y si la que se cae es ella: Vigor o Guardia para aguantar
    if (danger(x)) {
      const v = opts.find((o) => o.sk.act === 'vigor' && !A.Balance.stackFull(x, 'vigor'));
      if (v) return { sk: v.sk, who: x };
      const g = opts.find((o) => o.sk.act === 'guard' && !A.Balance.stackFull(x, 'guard') && !(x.effects || []).some((e) => e.type === 'guard'));
      if (g) return { sk: g.sk, who: x };
    }
    return null;
  }

  function plan(c, x, opts, k) {
    if (!c || !x || !opts || !opts.length) return null;
    // 1. curarse a tiempo o salvar a la compañera que se cae (todas, piensen mucho o poco)
    const r = rescue(c, x, opts, k);
    if (r) { x._healWho = r.sk.act === 'healAlly' ? r.who : null; return r.sk; }
    const n = iq(x);
    const boss = x.category === 'boss' || !!x.miniBoss;
    if (n < 1 && !boss) return null;
    const mine = ratio(x.hp, x.maxHp);
    const pick = (fn) => { const l = opts.filter((o) => fn(o.sk)); return l.length ? l[Math.floor(Math.random() * l.length)].sk : null; };
    // 2. los jefes llaman a los suyos temprano (desde la 2.ª ronda o apenas los lastimás), no cuando ya es tarde
    if (boss && !x.summoned) {
      const sum = pick((s) => s.act === 'summon');
      if (sum && ((c.round || 1) >= 2 || mine <= 0.85)) return sum;
    }
    // 3. tu defensa es muy alta: te la baja (si todavía no la tenés baja)
    if (wallOf(c, x)) {
      const br = pick((s) => { const t = breakStatus(s); return t && !playerHasType(t); });
      if (br && Math.random() < (n >= 2 || boss ? 0.8 : 0.6)) return br;
    }
    return null;
  }

  A.Tactics = { rescue, danger, iq, pickHero, petChance, notePetTarget, adjust, beforeTurn, isHealer, FLEE, PET, HEALER_RACES, strikeMods, afterStrike, tough, petEase, useBonus, bypasses, hitChance, STUDY, GAP, styleOf, styleInfo, describe, STYLES, coordPick, setMark, leaderOf, careTurn, isDown, plan, wantsBreaker, breakStatus };
})(window.Aventurs);
