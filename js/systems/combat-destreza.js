/* ============================================================
   Aventurs — Pelea: destreza (v3.243.0, pedido de Anibal: "que no sea solo tocar un botón")

   Cuatro cosas que dependen del jugador y no solo del dado:
     A. Golpe a tiempo: al atacar, una aguja va y viene; frenarla en el dorado pega más.
     B. Cubrirse a tiempo: cuando una criatura te ataca, un anillo se cierra sobre tu héroe;
        apretar justo frena parte del golpe (la parada perfecta, además, devuelve un golpe).
     C. Leer al enemigo: cada criatura anuncia lo que va a hacer en su turno (y lo cumple,
        si todavía puede). Acción nueva: Cubrirse (hasta tu próximo turno, la mitad de daño).
     D. Puntos débiles: elegís dónde pegar. Lo vital cuesta más acertar y pega más; lo que la
        frena pega menos pero la deja derribada, lenta o débil. Cada familia tiene los suyos.

   Sin tocar nada (sin apretar, sin elegir) todo queda como antes: así los simuladores miden lo
   mismo y el que no quiera jugar con reflejos no pierde nada.
   En grupo, cada uno resuelve la aguja y el anillo en su compu y manda el resultado.
   ============================================================ */

(function (A) {
  'use strict';
  const C = (A._pelea = A._pelea || {});
  function State() { return A.State; }
  function hidOf(h) { return A.State.hidOf(h); }
  function addLog(...a) { return C.addLog(...a); }
  function fxKey(...a) { return C.fxKey(...a); }

  // ------------------------------------------------------------
  // D. Dónde pegar
  // ------------------------------------------------------------
  const AIM = {
    lado: { prec: 0, mult: 1 },
    vital: { prec: -3, mult: 1.35 },
    freno: { prec: 0, mult: 0.8 },
  };
  // por familia (la primera que encaja): nombre de cada punto y qué le hace pegarle en lo que la frena
  const BODY = [
    [['dragon'], { vital: 'Cabeza', freno: 'Alas', fx: 'prone', lado: 'Vientre' }],
    [['construct'], { vital: 'Núcleo', freno: 'Engranajes', fx: 'slow', lado: 'Coraza' }],
    [['ooze'], { vital: 'Núcleo', freno: 'Masa', fx: 'slow', lado: 'Borde' }],
    [['elemental'], { vital: 'Núcleo', freno: 'Forma', fx: 'weak', lado: 'Cuerpo' }],
    [['spirit'], { vital: 'Corazón', freno: 'Forma', fx: 'weak', lado: 'Cuerpo' }],
    [['plant'], { vital: 'Corazón', freno: 'Raíces', fx: 'slow', lado: 'Tronco' }],
    [['aberration', 'alien'], { vital: 'Ojo', freno: 'Tentáculos', fx: 'weak', lado: 'Cuerpo' }],
    [['marine', 'aquatic'], { vital: 'Cabeza', freno: 'Aletas', fx: 'slow', lado: 'Costado' }],
    [['flying'], { vital: 'Cabeza', freno: 'Alas', fx: 'prone', lado: 'Cuerpo' }],
    [['insect'], { vital: 'Cabeza', freno: 'Patas', fx: 'prone', lado: 'Caparazón' }],
    [['giant'], { vital: 'Cabeza', freno: 'Rodillas', fx: 'prone', lado: 'Torso' }],
    [['humanoid', 'undead', 'demon', 'celestial', 'fey', 'goblinoid'], { vital: 'Cabeza', freno: 'Piernas', fx: 'prone', lado: 'Torso' }],
  ];
  const BEAST = { vital: 'Cabeza', freno: 'Patas', fx: 'prone', lado: 'Costado' };
  const FX_WORD = { prone: 'la derriba', slow: 'la vuelve lenta', weak: 'la debilita' };
  const FX_SHORT = { prone: 'derriba', slow: 'frena', weak: 'debilita' };
  const FX_SAY = { prone: 'cae al suelo', slow: 'queda lenta', weak: 'queda débil' };

  function bodyOf(e) {
    const fam = (e && e.family) || [];
    for (const [keys, b] of BODY) if (keys.some((k) => fam.includes(k))) return b;
    return BEAST;
  }
  /** Los tres puntos de una criatura, para los botones. */
  function aimsFor(e) {
    const b = bodyOf(e);
    return [
      { id: 'lado', name: b.lado, hint: 'Normal', title: `${b.lado}: el golpe de siempre.` },
      { id: 'vital', name: b.vital, hint: '−3 · +35%', title: `${b.vital}: el dado para acertar tiene −3, pero si pega hace 35% más. La aguja es más difícil.` },
      { id: 'freno', name: b.freno, hint: `−20% · ${FX_SHORT[b.fx]}`, title: `${b.freno}: pega 20% menos, pero ${FX_WORD[b.fx]} un turno. La aguja es más difícil.` },
    ];
  }

  // ------------------------------------------------------------
  // A. Golpe a tiempo
  // ------------------------------------------------------------
  const TIMING = {
    gold: { mult: 1.25, label: '¡certero!' },
    green: { mult: 1, label: '' },
    red: { mult: 0.6, label: 'roce' },
  };

  /** Lo que suman dónde pegás y cuándo frenaste la aguja: { prec, mult, parts }. */
  function strikeMods(c, p, target, o) {
    const aim = AIM[o && o.aim] ? o.aim : 'lado';
    const t = TIMING[o && o.timing] ? o.timing : 'green';
    const a = AIM[aim];
    return { aim, timing: t, prec: a.prec, aimMult: a.mult, timeMult: TIMING[t].mult };
  }

  /** Después de un golpe que entra: pegarle en lo que la frena le deja su efecto. */
  function afterAimHit(c, p, target, aim, dmg) {
    if (aim !== 'freno' || !target || target.hp <= 0 || !(dmg > 0)) return;
    const b = bodyOf(target);
    if (C.applyStatus(target, b.fx, { turns: 1, value: 1, source: 'punto_debil' })) {
      const n = A.Skills ? A.Skills.noun(target) : target.displayName;
      addLog(c, 'system', {
        text: `Le pegaste en ${b.freno.toLowerCase()}: ${target.displayName} ${FX_SAY[b.fx]}.`,
        fx: { kind: 'status', target: fxKey(target), effect: b.fx },
        say: { text: `Apuntaste a ${b.freno.toLowerCase()} y ${n} ${FX_SAY[b.fx]}.`, tone: 'good' },
      });
    }
  }

  // ------------------------------------------------------------
  // C. Lo que anuncia cada criatura
  // ------------------------------------------------------------
  function refreshIntents(c) {
    if (!c || c.result || c.duel || !A.Skills || !A.Skills.forecast) return; // en los duelos el rival es otro héroe
    for (const e of c.enemies || []) {
      if (e.hp <= 0 || e._intent) continue;
      try { e._intent = A.Skills.forecast(c, e) || null; } catch (err) { e._intent = null; }
    }
  }
  /** Aturdida, dormida o sin turno: se le corta lo que tenía pensado. */
  function dropIntent(e) { if (e) e._intent = null; }

  // ------------------------------------------------------------
  // B. Cubrirse a tiempo (y la acción Cubrirse)
  // ------------------------------------------------------------
  // v3.245.0: el anillo lo maneja la pantalla de cada héroe: espera a que termine lo anterior, avisa
  // "se prepara", cierra el anillo y responde (apretó o se le pasó). La criatura actúa apenas
  // responden todos; si alguien no responde (otra pestaña, se cortó), a los segundos de FAILSAFE.
  // v3.245.0, pedido de Anibal: "es muy fácil parar los golpes, casi nunca me pegan": el anillo queda apagado
  const RING_ON = false;
  const GUARD_MS = 1400;       // lo que tarda el anillo en cerrarse
  const FAILSAFE_SOLO = 6000;
  const FAILSAFE_PARTY = 7500;
  const GUARD = { perfect: 0.5, good: 0.75 };
  let pending = null;          // { id, run }

  /** Antes del turno de una criatura que va a pegar: arma el anillo. Devuelve cuánto esperar (0 = lo de siempre). */
  function incomingStart(c, enemy, target, run) {
    c.incoming = null;
    pending = null;
    if (!RING_ON) return 0;
    const it = enemy && enemy._intent;
    if (!it || !(it.hurts || it.resist) || enemy.submerged || !target) return 0;
    const out = C.outHids ? C.outHids(c) : [];
    const heroes = (C.heroesOf ? C.heroesOf(c) : [target]).filter((h) => h.hp > 0 && !out.includes(hidOf(h)));
    const hids = (it.hurts === 2 ? heroes : [target]).map(hidOf);
    if (!hids.length) return 0;
    const id = `${c.round}:${c.currentActorIdx}:${enemy.instanceId}`;
    c.incoming = { id, enemy: enemy.instanceId, hids, ms: GUARD_MS, melee: !!it.melee, area: it.hurts === 2, resist: !it.hurts && !!it.resist, name: it.name, q: {}, said: {}, back: {} };
    pending = { id, run };
    return c.party ? FAILSAFE_PARTY : FAILSAFE_SOLO;
  }
  /** Corre el turno de la criatura una sola vez (por el reloj o porque ya respondieron todos). */
  function incomingRun(c, id) {
    if (!pending || pending.id !== id) return;
    const run = pending.run;
    pending = null;
    const inc = c.incoming;
    try { run(); } finally { if (c.incoming === inc) c.incoming = null; }
  }

  /** El jugador apretó mientras se cerraba el anillo. q: perfect | good | miss. */
  function playerGuard(q, id) {
    const c = State().combat;
    const inc = c && c.incoming;
    if (!inc || inc.id !== id) return false;
    const hid = hidOf(State().player);
    if (!inc.hids.includes(hid) || inc.q[hid]) return false;
    inc.q[hid] = GUARD[q] ? q : 'miss';
    State().persist();
    if (inc.hids.every((h) => inc.q[h])) C.later(c, () => incomingRun(c, id), 60);
    return true;
  }

  /** Cuánto del golpe le llega al héroe de turno (Cubrirse y el anillo). Dice una vez qué pasó. */
  function guardCut(c, enemy, p, dmg, o) {
    if (!c || !p || !(dmg > 0)) return dmg;
    if (o && o.pet && !(c.incoming && c.incoming.area)) return dmg; // a la mascota solo la cubrís en los ataques a todos
    const hid = hidOf(p);
    let m = 1;
    const covered = !!(c.cover && c.cover[hid] != null);
    if (covered) m *= 0.5;
    const inc = c.incoming && enemy && c.incoming.enemy === enemy.instanceId ? c.incoming : null;
    const q = inc ? inc.q[hid] : null;
    if (q && GUARD[q]) m *= GUARD[q];
    if (m >= 1) return dmg;
    const out = Math.max(1, Math.round(dmg * m));
    const key = `${hid}`;
    if (!inc || !inc.said[key]) {
      if (inc) inc.said[key] = true;
      const parts = [];
      if (o && o.pet) parts.push(`Cubrís a ${p.pet ? p.pet.name : 'tu mascota'}.`);
      else if (q === 'perfect') parts.push('¡Parada perfecta!');
      else if (q === 'good') parts.push('Te cubrís a tiempo.');
      if (covered) parts.push('Estabas cubierto.');
      addLog(c, 'system', {
        text: `${c.party ? `${p.name}: ` : ''}${parts.join(' ')} El golpe pega ${Math.round((1 - m) * 100)}% menos.`, // en grupo, de quién es
        fx: { kind: 'buff', target: fxKey(p) || 'player', label: q === 'perfect' ? '¡Parada!' : 'Cubierto', icon: 'shield' },
      });
    }
    return out;
  }

  /** v3.245.0: ¿apretó a tiempo contra una habilidad que se resiste? Devuelve perfect | good | null y lo dice. */
  function guardSave(c, enemy, p) {
    const inc = c && c.incoming;
    if (!inc || !enemy || !p || inc.enemy !== enemy.instanceId) return null;
    const hid = hidOf(p);
    const q = inc.q[hid];
    if (!GUARD[q]) return null;
    if (!inc.said[`save:${hid}`]) {
      inc.said[`save:${hid}`] = true;
      addLog(c, 'system', {
        text: `${c.party ? `${p.name}: ` : ''}${q === 'perfect' ? '¡Justo a tiempo! La resistís seguro.' : 'A tiempo: tirás dos dados y te quedás con el mejor.'}`,
        fx: { kind: 'buff', target: 'player', label: q === 'perfect' ? '¡Resistís!' : 'A tiempo', icon: 'shield' },
      });
    }
    return q;
  }

  /** Parada perfecta contra un golpe cuerpo a cuerpo: devolvés un golpe (una vez por turno de la criatura). */
  function maybeRiposte(c, enemy, p) {
    const inc = c && c.incoming;
    if (!inc || !enemy || inc.enemy !== enemy.instanceId || !inc.melee) return;
    const hid = hidOf(p);
    if (inc.q[hid] !== 'perfect' || inc.back[hid] || enemy.hp <= 0 || p.hp <= 0 || c.result) return;
    inc.back[hid] = true;
    addLog(c, 'system', { text: c.party ? `Contragolpe de ${p.name}.` : 'Contragolpe.', fx: { kind: 'buff', target: 'player', label: 'Contragolpe', icon: 'swords' }, say: { text: 'Le parás el golpe y aprovechás el hueco para devolvérselo.', tone: 'good' } });
    C.playerStrike(c, p, enemy, { counter: true, mult: 0.5 });
  }

  /** Acción Cubrirse: gastás el turno y, hasta tu próximo turno, los golpes te pegan la mitad. */
  function playerCover() {
    const c = State().combat;
    if (!c || c.result || !C.isPlayerTurn(c)) return;
    const p = State().player;
    c.cover = c.cover || {};
    c.cover[hidOf(p)] = c.round;
    addLog(c, 'player', {
      text: `${p.name} se cubre.`,
      fx: { kind: 'buff', target: 'player', label: 'Cubierto', icon: 'shield' },
      say: { text: 'Levantás la guardia y esperás: hasta tu próximo turno, los golpes te pegan la mitad.', tone: 'good' },
    });
    C.afterPlayerAction();
  }
  function uncover(c, p) { if (c && c.cover && p) delete c.cover[hidOf(p)]; }
  function isCovered(c, p) { return !!(c && c.cover && p && c.cover[hidOf(p)] != null); }

  function aimName(e, aim) { const b = bodyOf(e); return (b[aim] || aim).toLowerCase(); }

  Object.assign(C, { guardSave, aimName, strikeMods, afterAimHit, refreshIntents, dropIntent, incomingStart, incomingRun, guardCut, maybeRiposte, uncover });
  A.Destreza = { AIM, TIMING, GUARD, GUARD_MS, aimsFor, bodyOf, playerGuard, playerCover, isCovered };
})(window.Aventurs);
