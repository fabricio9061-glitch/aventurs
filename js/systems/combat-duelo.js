/* ============================================================
   Aventurs — Duelos entre jugadores (v3.51)

   En grupo, los que van juntos pueden pelear entre ellos: 1 contra 1,
   2 contra 2 o disparejos (1 contra 2, 1 contra 3...). Se propone desde el
   panel del grupo y empieza cuando todos tocan "¡Listo!".

   Cómo funciona por dentro (corre en la compu del anfitrión, como cualquier
   pelea del grupo):
     - Cada héroe tiene un "doble" (proxy) que lo representa del lado de los
       enemigos para el equipo de enfrente. La vida y los efectos del doble
       SON los del héroe (se leen y se escriben en el héroe), así que todo el
       motor de la pelea (atacar, hechizos, técnicas, efectos) funciona igual
       que contra una criatura.
     - Cada equipo ve la pelea desde su lado: al cambiar de contexto
       (A.State.withHero) c.enemies pasa a ser "los dobles del otro equipo"
       y c.heroIds "los de mi equipo" (ver swapHero en combat.js).
     - La defensa, la armadura, la precisión y el daño del doble se ponen al
       día al empezar cada turno (refresh).
     - Las mascotas miran desde afuera.
     - Es amistoso: nadie muere ni pierde nada. Al terminar, todos vuelven a la
       vida y el maná que tenían antes (lo que usaron, como pociones, se gasta).
       Rendirse (el botón de huir) es perder.

   API (A.Duelo):
     start({ teams: { hid: 1 | 2 } })  -> { ok, error }
     checkEnd(c), refresh(c), surrender(c), forViewer(entry), myTeam(c), ...
   ============================================================ */

(function (A) {
  'use strict';
  const C = (A._pelea = A._pelea || {});

  function S() { return A.State; }
  function hidOf(h) { return A.State.hidOf(h); }
  function heroOf(hid) { return A.State.heroById ? A.State.heroById(hid) : null; }
  function joinY(list) {
    if (list.length <= 1) return list.join('');
    return `${list.slice(0, -1).join(', ')} y ${list[list.length - 1]}`;
  }
  const PID = (hid) => `pvp:${hid}`;

  /** Los que ya no están en el duelo (se rindieron o se desconectaron). */
  function outOf(c) { return (c.goneHids || []).concat(c.fledHids || [], c.yieldHids || []); }

  // ============================================================
  // El doble de cada héroe
  // ============================================================

  function makeProxy(c, hero) {
    const hid = hidOf(hero);
    const w = hero.equipment && hero.equipment.weapon ? hero.equipment.weapon : null;
    const px = {
      id: 'pvp_rival',
      instanceId: PID(hid),
      pvpHid: hid,
      raceId: hero.raceId,
      weaponId: w,
      name: hero.name,
      displayName: hero.name,
      label: '',
      tier: hero.level || 1,
      category: 'normal',
      skills: [],
      tags: [],
      attack: 0,
      difficulty: 10,
      armor: 0,
      damage: '1d3',
      speed: 10,
    };
    // la vida y los efectos son los del héroe (los golpes le llegan de verdad)
    Object.defineProperty(px, 'hp', {
      enumerable: true,
      get() { return outOf(c).includes(hid) ? 0 : Math.max(0, hero.hp || 0); },
      set(v) { hero.hp = Math.max(0, Math.min(hero.maxHp || 1, Math.round(Number(v) || 0))); },
    });
    Object.defineProperty(px, 'maxHp', { enumerable: true, get() { return hero.maxHp || 1; }, set() { /* no cambia */ } });
    Object.defineProperty(px, 'effects', {
      enumerable: true,
      get() { if (!Array.isArray(hero.effects)) hero.effects = []; return hero.effects; },
      set(v) { hero.effects = Array.isArray(v) ? v : []; },
    });
    return px;
  }

  /** Pone al día los números del doble (en el contexto de su héroe). */
  function refreshOne(px) {
    const hero = heroOf(px.pvpHid);
    if (!hero) return;
    A.State.withHero(hero, () => {
      const st = A.Balance.playerCombatStats(hero);
      const fx = A.Balance.statusMods(hero);
      // la pelea le resta los estados al doble (enemyStats): acá van sin ellos
      px.attack = (st.attack || 0) + (fx.attackPenalty || 0);
      px.difficulty = (st.defense || 10) + (fx.defensePenalty || 0);
      px.armor = (st.armor || 0) + (fx.armorPenalty || 0);
      px.speed = st.speed || 10;
      px.tier = hero.level || 1;
      px.weaponId = hero.equipment && hero.equipment.weapon ? hero.equipment.weapon : null;
      try {
        const comp = A.Combat.composePlayerDamage(hero);
        px.damage = A.Utils.compactDice ? A.Utils.compactDice(comp.expression) : String(comp.expression).replace(/\s+/g, '');
      } catch (e) { /* queda el de antes */ }
    });
  }

  function refresh(c) {
    if (!c || !c.duel || !c._duelFoes) return;
    for (const t of [1, 2]) for (const px of c._duelFoes[t] || []) refreshOne(px);
  }

  // ============================================================
  // Empezar
  // ============================================================

  /** ¿Se puede armar este duelo? { ok, error, heroes, teams } */
  function check(teams) {
    if (!A.Party || !A.Party.isHost || !A.Party.isHost()) return { ok: false, error: 'El duelo lo arranca el que abrió el grupo.' };
    if (S().combat) return { ok: false, error: 'Primero terminen la pelea.' };
    if (S().traveling && !S().traveling.completed) return { ok: false, error: 'Ya están en camino.' };
    const heroes = A.Party.combatHeroes ? A.Party.combatHeroes() : null;
    if (!heroes || heroes.length < 2) return { ok: false, error: 'Para un duelo tienen que estar juntos (al menos dos).' };
    const t = {};
    for (const h of heroes) {
      const v = Number(teams && teams[hidOf(h)]);
      if (v !== 1 && v !== 2) return { ok: false, error: `Falta elegir el equipo de ${h.name}.` };
      if (h.dead || h.hp <= 0) return { ok: false, error: `${h.name} no está en condiciones de pelear.` };
      t[hidOf(h)] = v;
    }
    const n1 = heroes.filter((h) => t[hidOf(h)] === 1).length;
    if (!n1 || n1 === heroes.length) return { ok: false, error: 'Tiene que haber alguien en cada equipo.' };
    return { ok: true, heroes, teams: t };
  }

  function start(opts) {
    const ok = check(opts && opts.teams);
    if (!ok.ok) return ok;
    const { heroes, teams } = ok;
    const c = {
      id: `cb${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`,
      enemies: [],
      targetInstanceId: null,
      round: 1,
      initiative: [],
      currentActorIdx: 0,
      turnStartedFor: null,
      log: [],
      result: null,
      fromTravel: false,
      ambush: false,
      surprise: false,
      party: true,
      heroIds: [],
      heroCtx: {},
      baseCount: 1,
      yieldHids: [],
    };
    const all = heroes.map(hidOf);
    const before = {};
    const names = {};
    const beforeFx = {};
    for (const h of heroes) {
      const hid = hidOf(h);
      before[hid] = { hp: h.hp, mana: h.mana };
      names[hid] = h.name;
      // v3.52.0: lo malo que traías vuelve al terminar el duelo (no se cura peleando de amigos)
      beforeFx[hid] = { hero: (h.effects || []).map((e) => Object.assign({}, e)), pet: h.pet ? (h.pet.effects || []).map((e) => Object.assign({}, e)) : null };
      h.effects = [];
      if (h.pet) h.pet.effects = [];
    }
    c.duel = { teams, all, before, names, winner: null, beforeFx };
    const proxies = {};
    for (const h of heroes) proxies[hidOf(h)] = makeProxy(c, h);
    c._duelTeams = { 1: all.filter((x) => teams[x] === 1), 2: all.filter((x) => teams[x] === 2) };
    // los enemigos de cada equipo son los dobles del otro
    c._duelFoes = { 1: c._duelTeams[2].map((x) => proxies[x]), 2: c._duelTeams[1].map((x) => proxies[x]) };
    for (const t of [1, 2]) for (const px of c._duelFoes[t]) { px.displayName = px.name; px.label = ''; }
    // el anfitrión mira desde su lado; los demás cambian al entrar en su contexto
    const me = A.State.me();
    const myT = teams[hidOf(me)];
    c.enemies = c._duelFoes[myT];
    c.heroIds = c._duelTeams[myT];
    c.targetInstanceId = c.enemies[0].instanceId;
    for (const h of heroes) {
      const hid = hidOf(h);
      if (h === me) continue;
      c.heroCtx[hid] = { targetInstanceId: c._duelFoes[teams[hid]][0].instanceId };
    }

    // orden por velocidad (solo los héroes: las mascotas miran)
    const ini = heroes.map((h) => ({ kind: 'player', id: `player:${hidOf(h)}`, hid: hidOf(h), name: h.name, speed: C.effectivePlayerSpeed(h), tieRoll: 0 }));
    const bySpeed = {};
    for (const a of ini) (bySpeed[a.speed] = bySpeed[a.speed] || []).push(a);
    const ties = [];
    for (const k of Object.keys(bySpeed)) {
      if (bySpeed[k].length < 2) continue;
      for (const a of bySpeed[k]) a.tieRoll = A.Utils.dice(20);
      ties.push({ speed: Number(k), members: bySpeed[k] });
    }
    ini.sort((a, b) => (b.speed - a.speed) || (b.tieRoll - a.tieRoll));
    c.initiative = ini;
    c.turn = 'player';
    S().combat = c;
    refresh(c);

    const side = (t) => joinY(c._duelTeams[t].map((x) => names[x]));
    const vs = `${c._duelTeams[1].length} contra ${c._duelTeams[2].length}`;
    C.addLog(c, 'system', {
      text: `¡Duelo! ${side(1)} contra ${side(2)} (${vs}).`,
      fx: { kind: 'start', group: `${side(1)} contra ${side(2)}` },
      say: { text: `¡Duelo! ${side(1)} contra ${side(2)}. Es amistoso: nadie muere y, al terminar, todos vuelven a como estaban. Las mascotas miran desde afuera.`, tone: 'neutral' },
    });
    C.addLog(c, 'system', { text: `Orden por velocidad: ${c.initiative.map((i) => `${i.name} (vel ${i.speed})`).join(' → ')}` });
    for (const tg of ties) C.addLog(c, 'system', { text: `Empate de velocidad ${tg.speed}, desempate con D20: ${tg.members.map((m) => `${m.name}: ${m.tieRoll}`).join(', ')}` });
    C.addTurnHeader(c, 1);
    A.Bus.emit('combat:started', { count: c.enemies.length, duel: true });
    S().persist();
    C.later(c, () => C.advanceIfNotPlayer(), 500);
    return { ok: true };
  }

  // ============================================================
  // Terminar
  // ============================================================

  function standing(c, t) {
    const out = outOf(c);
    return (c._duelTeams[t] || []).filter((hid) => { const h = heroOf(hid); return h && !out.includes(hid) && h.hp > 0; });
  }

  /** Lo llama checkEnd de la pelea. true si terminó. */
  function checkEnd(c) {
    if (!c || !c.duel) return false;
    if (c.result) return true;
    if (!c._duelTeams) return false;
    const a = standing(c, 1).length;
    const b = standing(c, 2).length;
    if (a && b) return false;
    finish(c, a ? 1 : b ? 2 : 0);
    return true;
  }

  function finish(c, winner) {
    const d = c.duel;
    d.winner = winner;
    c.result = 'duel';
    const names = (t) => joinY((c._duelTeams[t] || []).map((x) => d.names[x]));
    const won = winner ? names(winner) : '';
    const many = winner && c._duelTeams[winner].length > 1;
    C.addLog(c, 'system', {
      text: winner ? `${won} ${many ? 'ganan' : 'gana'} el duelo.` : 'El duelo termina empatado.',
      fx: { kind: 'note' },
      say: { text: winner ? `¡${won} ${many ? 'ganan' : 'gana'} el duelo! Todos vuelven a la vida y el maná que tenían antes.` : 'Nadie queda en pie: el duelo termina empatado.', tone: 'crit' },
    });
    // amistoso: nadie muere; los efectos del duelo se borran
    for (const hid of d.all) {
      const h = heroOf(hid);
      if (!h) continue;
      // v3.175.0 (pedido de Anibal): el duelo no quita vida real. La vida y el maná
      // vuelven a como estaban antes de empezar (lo que se usó, como pociones, se gasta).
      const bv = d.before && d.before[hid];
      const hp0 = bv && Number.isFinite(bv.hp) ? bv.hp : h.hp;
      const mana0 = bv && Number.isFinite(bv.mana) ? bv.mana : h.mana;
      h.hp = Math.max(1, Math.min(h.maxHp || 1, hp0 || 0));
      h.mana = Math.max(0, Math.min(h.maxMana || 0, mana0 || 0));
      // v3.52.0: vuelve lo malo que traías de antes del duelo (si no, pelear de amigos curaba)
      const bf = d.beforeFx && d.beforeFx[hid];
      h.effects = bf ? bf.hero.map((e) => Object.assign({}, e)) : [];
      if (h.pet && bf && bf.pet) h.pet.effects = bf.pet.map((e) => Object.assign({}, e));
      if (!(c.goneHids || []).includes(hid)) {
        const rec = h.duels || (h.duels = { won: 0, lost: 0 });
        if (winner && d.teams[hid] === winner) rec.won += 1;
        else if (winner) rec.lost += 1;
      }
    }
    A.Bus.emit('combat:ended', { result: 'duel' });
    S().persist();
  }

  /** "Rendirse": el botón de huir en un duelo. */
  function surrender(c) {
    const p = S().player;
    const hid = hidOf(p);
    if (!c || c.result || !c.duel || (c.yieldHids || []).includes(hid)) return;
    c.yieldHids = (c.yieldHids || []).concat([hid]);
    C.addLog(c, 'system', {
      text: `${p.name} se rinde.`,
      fx: { kind: 'note' },
      say: { text: 'Levantás la mano: te rendís y te corrés a un costado.', tone: 'neutral' },
    });
    if (checkEnd(c)) return;
    C.nextActor();
  }

  // ============================================================
  // Para las pantallas
  // ============================================================

  function teamOf(c, hid) { return c && c.duel ? c.duel.teams[hid] : null; }
  function myTeam(c) { return teamOf(c, hidOf(A.State.me ? A.State.me() : A.State.player)); }
  function isRival(c, hid) { const m = myTeam(c); return !!(m && teamOf(c, hid) && teamOf(c, hid) !== m); }

  /**
   * Las claves de las tarjetas en el registro son "hero:<id>" para todos. Para
   * las animaciones, el rival es una tarjeta de enemigo ("enemy:pvp:<id>").
   */
  function forViewer(entry) {
    const c = S().combat;
    if (!entry || !c || !c.duel || !entry.fx) return entry;
    const map = (k) => {
      if (typeof k !== 'string' || !k.startsWith('hero:')) return k;
      const hid = k.slice(5);
      return isRival(c, hid) ? `enemy:${PID(hid)}` : k;
    };
    const fx = Object.assign({}, entry.fx);
    let changed = false;
    for (const k of ['actor', 'target', 'from']) { if (fx[k] && map(fx[k]) !== fx[k]) { fx[k] = map(fx[k]); changed = true; } }
    if (Array.isArray(fx.also)) { const al = fx.also.map(map); if (al.join() !== fx.also.join()) { fx.also = al; changed = true; } }
    return changed ? Object.assign({}, entry, { fx }) : entry;
  }

  /** En el registro, la tarjeta de un doble se anota como la del héroe. */
  function canonKey(k) {
    return typeof k === 'string' && k.startsWith('enemy:pvp:') ? `hero:${k.slice(10)}` : k;
  }

  /** Foto de la vida de todos (los dos lados). */
  function hpSnapshot(c) {
    const snap = {};
    const out = outOf(c);
    for (const hid of c.duel.all) {
      const h = heroOf(hid);
      if (!h) continue;
      snap[`hero:${hid}`] = h.hp;
      snap[`mana:${hid}`] = h.mana;
      snap[`enemy:${PID(hid)}`] = out.includes(hid) ? 0 : h.hp;
    }
    return snap;
  }

  /** Para la vista: el resultado del duelo para esta compu. */
  function resultFor(c) {
    if (!c || !c.duel) return null;
    const d = c.duel;
    const mine = myTeam(c);
    const won = !!(d.winner && d.winner === mine);
    const draw = !d.winner;
    const rivals = d.all.filter((x) => d.teams[x] !== mine).map((x) => d.names[x]);
    const mates = d.all.filter((x) => d.teams[x] === mine && x !== hidOf(A.State.me())).map((x) => d.names[x]);
    return { won, draw, rivals, mates };
  }

  A.Duelo = { start, check, checkEnd, refresh, surrender, forViewer, canonKey, hpSnapshot, resultFor, myTeam, teamOf, isRival, outOf, joinY };
  if (A.Combat) A.Combat.startDuel = start;
})(window.Aventurs);
