/* ============================================================
   Aventurs — Dibujo para las pasivas de criaturas que no tenían (v3.227.0)
   Pedido de Anibal: "no vi ninguna animación de esa pasiva, hay que
   revisar todas las pasivas". Se revisaron todas las pasivas de las
   criaturas en peleas simuladas contra las 400 criaturas. Estas salían
   en la crónica pero en la escena no se veía nada:
     - las de familia: Enjambre, Marea, Toma aire, Martirio, Muda de piel,
       No descansa, Precio de sangre, Travesura, Glotón
     - el poder de cada jefe a media vida (fase_<jefe>)
   Y estas suman en silencio (no salen en la crónica), ahora se ven
   cuando ayudan: Olfato de bestia, Carroñero, Rastreo, Mole, Un solo
   ojo, Ojos de la noche, Formación, Entre la bruma, Raíces.

   Solo dibuja (no cambia reglas). Usa las recetas de A.SignFx (firmas-fx.js).
   ============================================================ */

(function (A) {
  'use strict';

  const SF = () => A.SignFx;
  const R = () => A.SignFx.R;
  const K = () => (A.CombatFx && A.CombatFx.kit) || null;
  const SVG = (n) => (A.SignFx && A.SignFx._svg && A.SignFx._svg[n]) || (A.PassiveFx && A.PassiveFx._svg && A.PassiveFx._svg[n]) || '';
  const isHero = (k) => k === 'player' || String(k || '').startsWith('hero:');
  const isEnemy = (k) => String(k || '').startsWith('enemy');

  const COL = {
    fire: '#ff7a2a', ice: '#9fdcff', holy: '#ffe58a', shadow: '#7a3aff', blood: '#d0242c', poison: '#6fcf3a',
    nature: '#5fbf4a', arcane: '#c080ff', zap: '#fff36a', stone: '#b8a890', metal: '#9fc4dc', gold: '#ffd04a',
    water: '#3aa0d8', wind: '#e8f4ff', rage: '#ff3a2a', bone: '#d8d0b8', heal: '#7dff8a', cyan: '#6af4ff',
  };

  // ---------- Pasivas de familia que salen en la crónica ----------
  const FAMILY = {
    // los insectos que quedan se alteran: zumbido y bichos que giran
    enjambre: (e) => { R().roar(e.me, '#d8c040'); R().orbit(e.me, SVG('star'), '#e8d050', 6); },
    // sube la marea: el agua salta alrededor
    marea: (e) => { R().splash(e.me); R().rise(e.me, SVG('drop'), COL.water, 6); },
    // toma aire antes del aliento: el aire va hacia la criatura y se le enciende el pecho
    toma_aire: (e) => { R().gust(e.target, [e.me], COL.wind); R().rise(e.me, SVG('flame'), '#ff9a3a', 5); },
    // al caer, su luz enciende a los suyos
    martirio: (e) => { R().pillar(e.me, COL.holy); R().rise(e.me, SVG('star'), COL.holy, 6); },
    // cambia la piel: la vieja se rompe y se cura
    muda: (e) => { R().shards(e.me, '#9ab060'); R().rise(e.me, SVG('cross'), COL.heal, 5); },
    // los huesos se vuelven a juntar
    no_descansa: (e) => { R().puff(e.me, '#8a8070'); R().rise(e.me, SVG('rock'), COL.bone, 7); },
    // se abre una herida para pegar más fuerte
    pacto_demonio: (e) => { R().drip(e.me, COL.blood, 8); R().roar(e.me, COL.blood); },
    // salta a un costado riéndose
    travesura: (e) => { R().ghost(e.me, 2, 30, '#ffb0e0'); R().rise(e.me, SVG('star'), '#ffc8f0', 6); },
    // se come al que cayó
    gloton: (e) => { R().fangs(e.me, COL.blood); R().rise(e.me, SVG('cross'), COL.heal, 5); },
  };

  // ---------- El poder de cada jefe a media vida ----------
  const PHASE_LOOK = {
    fire: (e) => { R().pillar(e.me, COL.fire); R().roar(e.me, COL.fire, true); R().rise(e.me, SVG('flame'), COL.fire, 8); },
    ice: (e) => { R().roar(e.me, COL.ice, true); R().rise(e.me, SVG('flake'), COL.ice, 9); },
    water: (e) => { R().splash(e.me); R().roar(e.me, COL.water, true); R().rise(e.me, SVG('drop'), COL.water, 7); },
    holy: (e) => { R().pillar(e.me, COL.holy); R().roar(e.me, COL.holy); R().rise(e.me, SVG('star'), COL.holy, 9); },
    shadow: (e) => { R().puff(e.me, '#2a1a3a'); R().roar(e.me, COL.shadow, true); R().rune(e.me, COL.shadow); },
    abyss: (e) => { R().sprout(e.me, SVG('tentacle'), '#4a2a6a', 5); R().roar(e.me, COL.shadow, true); },
    arcane: (e) => { R().rune(e.me, COL.arcane); R().roar(e.me, COL.arcane); R().orbit(e.me, SVG('star'), COL.arcane, 5); },
    mirror: (e) => { R().ghost(e.me, 3, 36, '#d8c8ff'); R().rune(e.me, COL.arcane); },
    nature: (e) => { R().sprout(e.me, SVG('vine'), '#4a8a2a', 5); R().roar(e.me, COL.nature); R().rise(e.me, SVG('leaf'), '#9fe07a', 7); },
    earth: (e) => { R().quake([e.me]); R().roar(e.me, COL.stone, true); R().rise(e.me, SVG('rock'), COL.stone, 7); },
    fortress: (e) => { R().shield(e.me, COL.stone, 'stone'); R().roar(e.me, COL.stone); },
    cocoon: (e) => { R().shield(e.me, '#e8e0d0', 'light'); R().puff(e.me, '#d8d0c0'); },
    storm: (e) => { R().zapRing(e.me, COL.zap); R().roar(e.me, COL.zap, true); },
    blood: (e) => { R().drip(e.me, COL.blood, 9); R().roar(e.me, COL.blood, true); },
    beast: (e) => { R().roar(e.me, COL.rage, true); R().rise(e.me, SVG('claw'), COL.rage, 5); },
    poison: (e) => { R().drip(e.me, COL.poison, 8); R().roar(e.me, COL.poison, true); R().puff(e.me, '#6a8a2a'); },
    star: (e) => { R().roar(e.me, '#bfe0ff', true); R().orbit(e.me, SVG('star'), '#fff6b0', 7); },
    tech: (e) => { R().zapRing(e.me, COL.cyan); R().rune(e.me, COL.cyan); R().roar(e.me, COL.cyan, true); },
    atomic: (e) => { R().splash(e.me); R().zapRing(e.me, COL.cyan); R().roar(e.me, COL.cyan, true); },
    king: (e) => { R().crown(e.me); R().roar(e.me, COL.rage, true); },
    fox: (e) => { R().orbit(e.me, SVG('flame'), '#7ad0ff', 9); R().roar(e.me, '#7ad0ff', true); },
    dream: (e) => { R().roar(e.me, '#b8ffd0'); R().rise(e.me, SVG('star'), '#d8ffe8', 9); },
  };
  const PHASE = {
    alamuerte: 'fire', archimago: 'mirror', aurelion_sol: 'star', balrog: 'fire', bastiron: 'fortress',
    bramor: 'earth', caballero_verde: 'nature', cthulhu: 'abyss', demonio_mayor: 'fire', devorador: 'shadow',
    dios: 'holy', dragon_vortigern: 'fire', ent_anciano: 'nature', fenix_ancestral: 'fire', fenrir: 'beast',
    golem_primordial: 'fire', gorrak: 'beast', hidra: 'beast', hrimgar: 'ice', jormungandr: 'poison',
    kraken: 'abyss', kyubi: 'fox', leviatan: 'water', lich: 'shadow', mente_colmena: 'arcane',
    mordred: 'king', morgana: 'arcane', morgru: 'poison', narvex: 'mirror', nidhogg: 'poison',
    omega: 'tech', ommoth: 'abyss', primer_silencio: 'shadow', reina_ahogada: 'water', reina_arana: 'cocoon',
    reina_reves: 'mirror', reina_roja: 'king', reina_sombras: 'shadow', rey_escarcha: 'ice', rey_goblin: 'fortress',
    satanas: 'fire', senor_vampiro: 'blood', sinmara: 'fire', surtr: 'fire', tarrasca: 'fortress',
    tejedora_vacio: 'shadow', thalvorn: 'water', tirano_rey: 'beast', titan: 'earth', tsunagor: 'atomic',
    colmillo_viejo: 'beast', rata_reina: 'poison', malvo_tuerto: 'earth', manticora_madre: 'beast', capitan_sal_negra: 'water', bruja_cienaga: 'mirror', basilisco_rey: 'poison',
    vitrea: 'ice', volibear: 'storm', ysera: 'dream',
  };
  /** Un jefe nuevo sin entrada en PHASE: el dibujo sale de sus etiquetas. */
  function phaseLookOf(id) {
    if (PHASE[id]) return PHASE[id];
    const e = A.Data && A.Data.getById ? A.Data.getById('enemies', id) : null;
    const tags = new Set([...(e && e.tags) || [], ...(e && e.family) || []]);
    for (const [t, look] of [['fire', 'fire'], ['ice', 'ice'], ['cold', 'ice'], ['water', 'water'], ['marine', 'water'], ['holy', 'holy'], ['celestial', 'holy'],
      ['shadow', 'shadow'], ['undead', 'shadow'], ['demon', 'fire'], ['arcane', 'arcane'], ['plant', 'nature'], ['giant', 'earth'], ['construct', 'tech'], ['beast', 'beast']]) {
      if (tags.has(t)) return look;
    }
    return 'beast';
  }

  // Lo que se repite cada turno de la fase (Pacto infernal quema, Raíces profundas cura): un dibujo chico.
  function phaseSmall(kind) {
    if (kind === 'heal') return (e) => R().rise(e.me, SVG('cross'), COL.heal, 6);
    if (kind === 'tick') return (e) => R().rise(e.me, SVG('flame'), COL.fire, 5);
    return (e) => R().rise(e.me, SVG('star'), '#ffe08a', 4);
  }

  // ---------- Las que suman en silencio (se ven cuando ayudan) ----------
  function combat() { return A.State && A.State.combat; }
  function unitAt(key) {
    const c = combat();
    if (!c || !key) return null;
    if (key === 'player') return A.State.player;
    if (key === 'pet') return A.State.player && A.State.player.pet;
    if (isEnemy(key)) return (c.enemies || []).find((x) => `enemy:${x.instanceId}` === key) || null;
    return null;
  }
  const has = (u, id) => !!(u && A.Skills && A.Skills.has && A.Skills.has(u, id));
  const eff = (u, t) => !!(u && (u.effects || []).some((x) => x && x.type === t));
  const hpOf = (u) => (u ? (u.hp != null ? u.hp : u.health) : 0);
  const maxOf = (u) => (u ? u.maxHp || u.maxHealth || 0 : 0);

  const QUIET_HIT = [ // la criatura pega
    ['olfato', (me, t) => eff(t, 'bleed'), (e) => { R().puff(e.me, '#a08060'); R().drip(e.target, COL.blood, 4); }],
    ['rastreo', (me, t) => eff(t, 'bleed') || eff(t, 'poison'), (e) => R().reticle(e.target, '#c86a3a')],
    ['carronero', (me, t) => maxOf(t) > 0 && hpOf(t) <= maxOf(t) / 2, (e) => { R().reticle(e.target, '#8a7a5a'); R().rise(e.me, SVG('fang'), '#c8b89a', 3); }],
    ['mole', (me, t) => eff(t, 'prone'), (e) => R().quake([e.target])],
    ['ojo_unico', (me) => !eff(me, 'blind'), (e) => R().reticle(e.target, '#ffd04a'), true],
    ['ojos_noche', () => true, (e) => R().reticle(e.target, '#b8f0a0'), true],
  ];
  const QUIET_GUARD = [ // le pegan a la criatura
    ['formacion', (me) => (combat()?.enemies || []).filter((x) => x !== me && hpOf(x) > 0).length >= 2, (e) => R().shield(e.me, COL.metal, 'light'), 'miss'],
    ['entre_bruma', (me) => (combat()?.enemies || []).some((x) => x !== me && x.id === me.id && hpOf(x) > 0), (e) => R().puff(e.me, '#c8d0d8'), 'miss'],
    ['raices', () => true, (e) => R().sprout(e.me, SVG('vine'), '#4a8a2a', 3), 'hit'],
  ];
  const quietAt = new Map(); // "<id>|<tarjeta>" -> cuándo se dibujó
  const QUIET_GAP = 4000;
  function quiet(id, key, t, onlyOnce) {
    const k = `${id}|${key}`;
    const was = quietAt.get(k);
    if (was != null && (onlyOnce || was > t - QUIET_GAP)) return false;
    quietAt.set(k, t);
    return true;
  }
  function draw(fn, e, delay) {
    const k = K();
    if (!k) return;
    k.later(Math.max(0, delay), () => { try { fn(e); } catch (err) { console.error(err); } });
  }
  function playQuiet(entry, delay) {
    const fx = entry.fx || {};
    if (fx.kind !== 'attack' || !fx.actor || !fx.target) return;
    const res = entry.result;
    const landed = !res || res === 'hit' || res === 'crit';
    const t = performance.now() + Math.max(0, delay);
    if (isEnemy(fx.actor) && !isEnemy(fx.target) && landed) {
      const me = unitAt(fx.actor); const tg = unitAt(fx.target);
      for (const [id, when, fn, onlyOnce] of QUIET_HIT) {
        if (has(me, id) && when(me, tg) && quiet(id, fx.actor, t, onlyOnce)) { draw(fn, { me: fx.actor, target: fx.target }, delay); break; }
      }
    } else if (isEnemy(fx.target) && !entry.dodgeSkill && !entry.softened) {
      const me = unitAt(fx.target);
      for (const [id, when, fn, on] of QUIET_GUARD) {
        const ok = on === 'miss' ? res === 'miss' || res === 'evaded' : landed;
        if (ok && has(me, id) && when(me) && quiet(id, fx.target, t)) { draw(fn, { me: fx.target, target: fx.actor }, delay); break; }
      }
    }
  }

  // ---------- Se suman a A.SignFx ----------
  function phaseFn(sid) {
    const S = SF();
    if (!S.SKILL[sid]) S.SKILL[sid] = PHASE_LOOK[phaseLookOf(sid.slice(5))] || PHASE_LOOK.beast;
    return S.SKILL[sid];
  }
  function install() {
    const S = SF();
    if (!S || S._criaturas) return;
    S._criaturas = true;
    for (const [id, fn] of Object.entries(FAMILY)) if (!S.SKILL[id]) S.SKILL[id] = fn;
    for (const id of Object.keys(PHASE)) if (!S.SKILL[`fase_${id}`]) S.SKILL[`fase_${id}`] = PHASE_LOOK[PHASE[id]];
    const play0 = S.play;
    S.play = function (entry, delay) {
      const fx = (entry && entry.fx) || {};
      const sid = entry && (entry.dodgeSkill || entry.softened || fx.skill);
      // la fase se anuncia grande una vez; lo que se repite cada turno, chico
      if (sid && String(sid).startsWith('fase_')) {
        phaseFn(String(sid));
        const on = entry.dodgeSkill ? fx.target : fx.skillOn || fx.actor || fx.target;
        if (entry.dodgeSkill) { draw((e) => R().ghost(e.me, 2, 30, '#d8c8ff'), { me: on }, delay); return; }
        if (fx.kind !== 'status') { if (on && !isHero(on)) draw(phaseSmall(fx.kind), { me: on }, delay); return; }
      }
      try { playQuiet(entry, delay); } catch (err) { console.error(err); }
      return play0.apply(this, arguments);
    };
    const reset0 = S.reset;
    S.reset = function () { quietAt.clear(); return reset0.apply(this, arguments); };
  }
  install();
  A.CriaturasFx = { install, FAMILY, PHASE, PHASE_LOOK, QUIET_HIT, QUIET_GUARD };
})(window.Aventurs = window.Aventurs || {});
