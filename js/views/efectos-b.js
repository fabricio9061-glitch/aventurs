/* ============================================================
   Aventurs — Efectos de pelea en estilo B (v3.158.0)
   Pedido de Anibal: los efectos de combate (golpes, magias de cada
   raza, pasivas, habilidades de criaturas, estados) con el mismo
   pixel art apagado de los fondos y figuras nuevas.

   Las imágenes están en assets/efectos-b/<id>.png (hechas con IA y
   pasadas a fondo transparente). Pueden ser:
     - una tira de N cuadros de 192 px (se anima cuadro a cuadro), o
     - una sola imagen (se anima con zoom, giro y fundido).
   Este archivo se mete delante de los dibujos hechos con código
   (PixelFx, BattleArt, SealFx, PassiveFx, SkillFx y los golpes de
   arma de CombatFx). Si una imagen no existe, queda el efecto viejo.

   Solo dibuja (no cambia reglas). Estilos en css/efectos-b.css.
   ============================================================ */

(function (A) {
  'use strict';

  const BASE = 'assets/efectos-b/';
  const V = 2; // subir cuando cambien las imágenes
  // id -> cuadros de la tira (1 = imagen sola)
  const SHEETS = {};
  const LIST = `
    alma:4 arma-corte:4 arma-golpe:4 arma-mordida:4 arma-pinchazo:4 arma-zarpazo:4
    aura-bleed:4 aura-cold:4 aura-curse:4 aura-fire:4 aura-poison:4 aura-shock:4
    campo-crown:8 campo-gear:8 campo-ghost:8 campo-gust:8 campo-horns:8 campo-moon:8
    campo-sprout:8 campo-thorns:8 campo-wave:8 campo-wings:8 carrera:4 chispas:4
    columna-holy:8 columna-plasma:8 debilita:4 escudo-holy:8 escudo-steel:8 escudo-stone:8
    estado-abduccion:8 estado-aturdido:8 estado-ceguera:8 estado-destello:8 estado-maldicion:8 estado-mente:8
    estado-miedo:8 estado-piedra:8 estado-silencio:8 golpe-arcane:4 golpe-bleed:4 golpe-dark:4
    golpe-earth:4 golpe-fairy:4 golpe-fire:4 golpe-guard:4 golpe-heal:8 golpe-hearts:4
    golpe-holy:4 golpe-ice:8 golpe-lunar:4 golpe-mana:4 golpe-plasma:4 golpe-poison:8
    golpe-shock:8 golpe-sleep:4 golpe-vines:4 golpe-web:4 mejora:4 nave
    onda:4 pasiva-bendicion:8 pasiva-cazador_sombras:8 pasiva-colmillos:8 pasiva-corteza_espinosa:8 pasiva-cuerpo_metal:8
    pasiva-determinacion:8 pasiva-embestida:8 pasiva-furia:8 pasiva-golpe_gigante:8 pasiva-ingenio:8 pasiva-llama_interior:8
    pasiva-ojo_certero:8 pasiva-piel_roca:8 pasiva-polvo_hada:8 pasiva-sangre_dragon:8 pasiva-sangre_lobo:8 pasiva-suerte:8
    rayo-arcane:4 rayo-plasma:4 rayo-shock:4 rayo-stone:4 sello-arcane:8 sello-blood:8
    sello-dark:8 sello-fairy:8 sello-fire:8 sello-heal:8 sello-holy:8 sello-ice:8
    sello-leaf:8 sello-lunar:8 sello-plasma:8 sello-poison:8 sello-shock:8 sello-steel:8
    sello-stone:8 viaja-arcane:4 viaja-blood:4 viaja-dark:4 viaja-fairy:4 viaja-fire:4
    viaja-holy:4 viaja-ice:4 viaja-leaf:4 viaja-lunar:4 viaja-plasma:4 viaja-poison:4
    viaja-steel:4 viaja-stone:4
  `.split(/\s+/).filter(Boolean);
  for (const s of LIST) { const [id, n] = s.split(':'); SHEETS[id] = +n || 1; }

  const kit = () => A.CombatFx && A.CombatFx.kit;
  const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const has = (id) => !!SHEETS[id];
  const src = (id) => `${BASE}${id}.png?v=${V}`;
  const round = Math.round;

  // Precarga para que el primer golpe no salga vacío.
  let warmed = false;
  function warm() {
    if (warmed) return;
    warmed = true;
    for (const id of Object.keys(SHEETS)) { const im = new Image(); im.decoding = 'async'; im.src = src(id); }
  }

  /** Pone un efecto en (x, y). o: {size, ms, rot, flip, anchor:'bottom', grow, w, h, cls} */
  function play(id, x, y, o = {}) {
    const k = kit();
    if (!k || !has(id)) return null;
    warm();
    const n = SHEETS[id];
    const ms = o.ms || (n > 1 ? 560 : 640);
    const el = k.spawn(`fx-b ${n > 1 ? 'is-strip' : 'is-still'}${o.anchor === 'bottom' ? ' at-bottom' : ''}${o.cls ? ' ' + o.cls : ''}`, x, y, null, ms + 60);
    if (!el) return null;
    const w = round(o.w || o.size || 160), h = round(o.h || o.size || 160);
    el.style.width = `${w}px`;
    el.style.height = `${h}px`;
    el.style.backgroundImage = `url("${src(id)}")`;
    el.style.setProperty('--n', n);
    el.style.setProperty('--ms', `${ms}ms`);
    el.style.setProperty('--rot', `${o.rot || 0}rad`);
    el.style.setProperty('--sx', o.flip ? -1 : 1);
    if (o.grow) el.style.setProperty('--grow', o.grow);
    if (n > 1) el.style.backgroundSize = `${n * 100}% 100%`;
    return el;
  }

  /** Sobre una tarjeta (r = rect del dibujo). fy = altura (0 arriba, 1 pies). */
  function onRect(id, r, scale = 1, fy = 0.5, o = {}) {
    if (!r) return null;
    const size = Math.max(70, Math.min(260, Math.min(r.width, r.height) * 1.1 * scale));
    const bottom = o.anchor === 'bottom';
    return play(id, r.left + r.width / 2, bottom ? r.bottom : r.top + r.height * fy, { size, ...o });
  }

  /** Algo que viaja de a hacia b (proyectil), y al llegar llama a then(). */
  function fly(id, a, b, ms, then, o = {}) {
    const k = kit();
    if (!k || !has(id)) return false;
    const dx = b.x - a.x, dy = b.y - a.y;
    const size = o.size || Math.max(64, Math.min(130, (b.r?.width || 120) * 0.75));
    const el = play(id, a.x, a.y, { size, ms: ms + 40, rot: Math.atan2(dy, dx), cls: 'is-fly' });
    if (!el) return false;
    el.style.setProperty('--dx', `${round(dx)}px`);
    el.style.setProperty('--dy', `${round(dy)}px`);
    if (then) k.later(Math.max(0, ms - 40), then);
    return true;
  }

  /** Un rayo/haz estirado entre a y b. */
  function beam(id, a, b, ms) {
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
    const el = play(id, (a.x + b.x) / 2, (a.y + b.y) / 2, { w: len, h: Math.max(40, Math.min(90, len * 0.16)), ms, rot: Math.atan2(dy, dx), cls: 'is-beam' });
    return !!el;
  }

  // ---------- Colores: los mismos nombres que usa BattleArt ----------
  const INKS = {'#7dff8a':'plasma','#d0242c':'blood','#fff36a':'shock','#7af0ff':'shock',
    '#ff9ae8':'fairy','#e8f0ff':'lunar','#e8e4c0':'lunar','#ffe58a':'holy','#fff2a8':'holy',
    '#ffb000':'fire','#ff7a2a':'fire','#ff3a1a':'fire','#ff3a2a':'fire','#ff4a1a':'fire','#9fdcff':'ice',
    '#a050ff':'dark','#7a3aff':'dark','#5a2aa0':'dark','#1c1028':'dark','#120a1c':'dark',
    '#b8a890':'stone','#8a8070':'stone','#9fc4dc':'steel','#c080ff':'arcane','#ae8eff':'arcane',
    '#e0303a':'blood','#3a8a2a':'leaf','#2a7a1a':'leaf','#6a9a2a':'poison','#7dff8a ':'plasma',
    '#fff4c0':'holy','#fff6c8':'holy','#ff7ab8':'fairy','#f4d8ff':'fairy','#ffd878':'holy'};
  function hexToName(c) {
    if (!/^#[a-f0-9]{6}$/i.test(c)) return null;
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (mx < 60) return 'dark';
    if (mx - mn < 30) return mx > 200 ? 'lunar' : 'stone';
    if (r >= g && r >= b) return g > 170 ? 'holy' : b > 120 ? 'fairy' : g < 70 ? 'blood' : 'fire';
    if (g >= r && g >= b) return r > 150 ? 'poison' : b > 150 ? 'plasma' : 'leaf';
    return r > 140 ? 'arcane' : g > 170 ? 'ice' : 'lunar';
  }
  const colorOf = (tint) => INKS[String(tint || '').toLowerCase()] || (/^[a-z]+$/.test(tint || '') ? tint : hexToName(String(tint || '').toLowerCase())) || 'arcane';
  // color -> nombre de impacto
  const HIT = { blood:'bleed', leaf:'vines', stone:'earth', steel:'guard' };
  const hitId = (c) => `golpe-${HIT[c] || c}`;
  const firstOf = (...ids) => ids.find(has) || null;

  // ---------- 1) Impactos (PixelFx.hit) ----------
  function hitKind(kind, r, crit, small) {
    if (!r || reduced()) return false;
    const id = firstOf(`golpe-${kind}`, hitId(kind));
    if (!id) return false;
    const support = kind === 'heal' || kind === 'mana' || kind === 'guard';
    return !!onRect(id, r, small ? 0.7 : crit ? 1.3 : 1.05, kind === 'earth' ? 0.62 : support ? 0.55 : 0.48,
      support ? { anchor: 'bottom', ms: 820 } : { ms: SHEETS[id] > 1 ? 560 : 600, rot: (Math.random() - 0.5) * 0.5 });
  }

  // ---------- 2) Magias que viajan y campos (BattleArt) ----------
  const FIELD = { reticle:'pasiva-ojo_certero', zapRing:'golpe-shock', horns:'campo-horns' };
  const SPRAY = new Set(['rise', 'orbit', 'drip', 'puff', 'boom', 'embers']);
  const TRAVEL = { heart:'viaja-fairy', star:null, drop:null }; // web, ola y lengua quedan con el dibujo viejo
  function art(type, a, b, tint, ms = 580, power = 1, detail = {}) {
    if (!a || !b || reduced()) return false;
    const c = colorOf(tint);
    const impact = firstOf(hitId(c));
    switch (type) {
      case 'bolt': case 'meteor': case 'travel': {
        if (type === 'travel' && !(detail.shape in TRAVEL)) return false;
        const p = firstOf(type === 'travel' && TRAVEL[detail.shape], `viaja-${c}`);
        if (!p) return false;
        const from = type === 'meteor' ? { x: b.x - 40, y: a.y } : a;
        return fly(p, from, b, ms, () => impact && onRect(impact, b.r, 0.95, 0.48));
      }
      case 'drain': {
        const p = firstOf(`viaja-${c}`, 'viaja-blood');
        if (!p) return false;
        return fly(p, a, b, ms, () => impact && onRect(impact, b.r, 0.7, 0.5), { size: 70 });
      }
      case 'beam': {
        const id = firstOf(`rayo-${c}`, c === 'shock' ? 'rayo-shock' : null);
        if (!id) return false;
        beam(id, a, b, ms);
        if (impact) kit().later(ms * 0.35, () => onRect(impact, b.r, 0.8, 0.48));
        return true;
      }
      case 'orbital': {
        const id = firstOf(`columna-${c}`, 'columna-holy');
        if (!id || !b.r) return false;
        const w = Math.max(90, b.r.width * 1.1);
        const top = Math.min(a.y, b.r.top - 40);
        return !!play(id, b.x, b.r.bottom, { w, h: b.r.bottom - top, ms: ms + 200, anchor: 'bottom', cls: 'is-pillar' });
      }
      case 'ward': {
        const id = firstOf(`escudo-${c}`, 'escudo-holy');
        return !!(id && onRect(id, b.r || a.r, 1.25, 0.52, { ms: ms + 120, cls: 'is-soft' }));
      }
      case 'roar': {
        const id = firstOf('onda');
        return !!(id && onRect(id, b.r || a.r, 1.5, 0.45, { ms }));
      }
      case 'slash': case 'cut': case 'sweep': {
        const id = firstOf('arma-corte');
        return !!(id && onRect(id, b.r || a.r, 1.1, 0.45, { ms: Math.max(380, ms), flip: Math.random() < 0.5 }));
      }
      case 'fangs': {
        const id = firstOf('arma-mordida');
        return !!(id && onRect(id, b.r || a.r, 1, 0.42, { ms: Math.max(400, ms) }));
      }
      case 'shards': {
        const id = firstOf(c === 'steel' ? 'arma-golpe' : hitId(c), 'arma-golpe');
        return !!(id && onRect(id, b.r || a.r, 0.9, 0.48, { ms: Math.max(400, ms) }));
      }
      default: {
        // campos: luna, engranajes, corona, alas, fantasma, viento, ola, espinas, brotes, cuernos...
        const r = b.r || a.r;
        const id = firstOf(FIELD[type], `campo-${type}`, `campo-${detail.shape}`, type === 'rune' ? `sello-${c}` : null, SPRAY.has(type) ? impact : null);
        if (!id || !r) return false;
        const bottom = /^(campo-(sprout|thorns|wave)|sello-)/.test(id);
        return !!onRect(id, r, id.startsWith('sello-') ? 1.15 : 1.1, 0.5, { ms: Math.max(560, ms), anchor: bottom ? 'bottom' : null });
      }
    }
  }

  // ---------- 3) Sellos de lanzamiento (SealFx) ----------
  // color de cada raza/escuela para su círculo mágico
  const SEAL = {
    humano:'arcane', elfo:'lunar', angel:'holy', gnomo:'shock', driade:'leaf', infernal:'fire',
    draconido:'fire', hada:'fairy', alienigena:'plasma', elfo_oscuro:'dark', vampiro:'blood',
    mediano:'poison', enano:'stone', goliat:'stone', minotauro:'stone', orco:'blood', robot:'steel',
    licantropo:'lunar', ice:'ice', heal:'heal', poison:'poison', water:'ice', wind:'lunar',
    lock:'arcane', sight:'holy', star:'holy', coin:'holy', up:'heal', down:'blood', paw:'stone',
  };
  function seal(r, palId, side) {
    const id = firstOf(`sello-${SEAL[palId] || palId}`);
    if (!r || !id || reduced()) return false;
    const k = kit();
    if (!k) return false;
    const size = Math.max(56, Math.min(side ? 110 : 150, Math.min(r.width, r.height) * (side ? 0.6 : 0.85)));
    return !!play(id, r.left + r.width * (side || 0.5), r.top + r.height * (side ? 0.36 : 0.46), { size, ms: 720, cls: 'is-seal' });
  }

  // ---------- 4) Pasivas de raza (PassiveFx.FX) ----------
  // dónde se ve cada una: en el héroe o en la criatura
  const ON_FOE = new Set(['ojo_certero', 'sangre_dragon', 'golpe_gigante', 'embestida', 'llama_interior', 'cazador_sombras', 'colmillos', 'furia', 'ingenio', 'polvo_hada', 'corteza_espinosa']);
  function passive(id, ev, orig) {
    const pid = `pasiva-${id}`;
    const k = kit();
    if (!has(pid) || !k || reduced()) return orig(ev);
    const foe = ev.target || ev.lastTarget;
    const key = ON_FOE.has(id) && foe ? foe : ev.heroKey;
    const r = k.spriteRect(key);
    if (!r) return orig(ev);
    onRect(pid, r, 1.15, 0.45, { ms: 820, cls: key === ev.heroKey ? 'is-soft' : '' });
    // los que vuelven al héroe (robo de vida) también se ven en él
    if (id === 'colmillos' && ev.heroKey && key !== ev.heroKey) k.later(300, () => onRect(firstOf('golpe-bleed', pid), k.spriteRect(ev.heroKey), 0.6, 0.5));
  }

  // ---------- 5) Golpes de arma (CombatFx) ----------
  const WEAPON = { chop:'arma-corte', sword:'arma-corte', stab:'arma-pinchazo', thrust:'arma-pinchazo', arrow:'arma-pinchazo', peck:'arma-pinchazo',
    smash:'arma-golpe', punch:'arma-golpe', bite:'arma-mordida', claw:'arma-zarpazo', staff:'golpe-arcane' };
  function weapon(kind, c, dir, crit) {
    const id = firstOf(WEAPON[kind] || 'arma-corte');
    if (!id || !c || reduced()) return false;
    return !!onRect(id, c.r, crit ? 1.3 : 1.05, 0.45, { ms: 460, flip: dir < 0 });
  }

  // ---------- 6) Estados de habilidades de criaturas (SkillFx.land) ----------
  const LAND = { stone:'estado-piedra', flash:'estado-destello', tractor:'estado-abduccion', smoke:'estado-ceguera', mute:'estado-silencio', mind:'estado-mente', ring:'estado-aturdido', zap:'golpe-shock', sleep:'golpe-sleep', dustsleep:'golpe-sleep', web:'golpe-web', hearts:'golpe-hearts' };
  function land(key, look, effect) {
    const k = kit();
    const id = look && firstOf(look.land === 'ring' && effect === 'curse' ? 'estado-maldicion' : null, look.land === 'ring' && effect === 'fear' ? 'estado-miedo' : null, LAND[look.land]);
    if (!k || !id || reduced()) return null;
    const r = k.spriteRect(key);
    if (!r) return null;
    onRect(id, r, 1.1, look.land === 'ring' ? 0.2 : 0.48, { ms: 900, cls: look.land === 'stone' || look.land === 'smoke' ? 'is-soft' : '' });
    if (look.land === 'sleep' || look.land === 'dustsleep') k.playCardFx(key, 'sk-card-sleep', 1400);
    if (look.land === 'stone') k.playCardFx(key, 'sk-card-stone', 1500);
    if (look.land === 'tractor') k.playCardFx(key, 'sk-card-lift', 1400);
    if (look.land === 'zap' || look.land === 'ring') k.playCardFx(key, 'fx-stun', 600);
    return true;
  }

  // ---------- Enganches ----------
  function hook() {
    if (A.PixelFx && !A.PixelFx._b) {
      const old = A.PixelFx.hit;
      A.PixelFx.hit = (kind, r, crit, small) => hitKind(kind, r, crit, small) || old(kind, r, crit, small);
      A.PixelFx._b = true;
    }
    if (A.BattleArt && !A.BattleArt._b) {
      const B = A.BattleArt, oldAnim = B.animate;
      B.animate = (type, a, b, tint, ms, power, detail) => art(type, a, b, tint, ms, power, detail) || oldAnim(type, a, b, tint, ms, power, detail);
      B.effect = (type, p, tint, ms = 780, shape, count) => B.animate(type, p, p, tint, ms, 1, { shape, count });
      B.trail = (shape, a, b, tint, ms) => B.animate('travel', a, b, tint, ms, 1, { shape });
      const schools = { humano:'arcane', elfo:'lunar', angel:'holy', gnomo:'shock', driade:'leaf', infernal:'fire', draconido:'fire', hada:'fairy', alienigena:'plasma', elfo_oscuro:'dark', vampiro:'blood', mediano:'poison' };
      const races = new Map((A.Seed?.spells || []).map((s) => [s.id, s.racial]));
      const oldBolt = B.bolt;
      B.bolt = (a, b, element, id, ms) => {
        const c = schools[races.get(id)] || element;
        if (c !== 'shock' && art('bolt', a, b, c, ms)) return true;
        if (c === 'shock' && art('beam', a, b, 'shock', ms)) return true;
        return oldBolt(a, b, element, id, ms);
      };
      B._b = true;
    }
    if (A.SealFx && !A.SealFx._b) {
      const S = A.SealFx;
      const spells = new Map((A.Seed?.spells || []).map((s) => [s.id, s]));
      const passives = new Map((A.Seed?.races || []).map((r) => [r.passive, r.id]));
      const wrap = (name, pick) => { const old = S[name]; S[name] = (r, x) => { const p = pick(x); return (p && seal(r, p, name === 'status' ? 0 : name === 'passive' ? 0.18 : 0.82)) || old(r, x); }; };
      const SCHOOL = { arcane:'arcane', light:'lunar', nature:'leaf', shadow:'dark', fire:'fire', holy:'holy', ice:'ice' };
      const EXC = { chispa:'shock', estatica:'shock', relampago:'shock', trueno:'shock', tormenta_arcana:'shock', tormenta_vacio:'dark', singularidad:'plasma', piel_de_piedra:'stone', nube_venenosa:'poison', drenar_vida:'blood', prisa:'lunar', ojo_de_halcon:'holy', llamas_infierno:'fire' };
      wrap('spell', (id) => { const s = spells.get(id); return s && (EXC[id] || s.racial || SCHOOL[s.school] || s.element); });
      wrap('technique', (id) => { for (const [race, list] of Object.entries(A.Techniques?.DISC || {})) if ((list || []).some((d) => d.id === id)) return race; return null; });
      wrap('passive', (id) => passives.get(id));
      // habilidades de criaturas: el círculo según su ícono
      const ICON = { paw:'stone', shield:'stone', poison:'poison', feather:'lunar', fist:'blood', heart:'heal', skull:'poison',
        'biome-abyss':'ice', fire:'fire', skulls:'poison', bleed:'blood', spark:'shock', coins:'holy', gear:'steel', eye:'dark',
        cold:'ice', swords:'blood', crown:'holy', stars:'fairy', target:'holy', 'arrow-up':'heal', heal:'heal', spell:'arcane',
        compass:'holy', warning:'fire', blind:'dark', 'arrow-down':'blood', hourglass:'arcane', lock:'arcane', grab:'arcane',
        breath:'lunar', ice:'ice', moon:'lunar', sun:'holy', storm:'shock', food:'heal' };
      const oldCreature = S.creature;
      S.creature = (r, skill) => (ICON[skill?.icon] && seal(r, ICON[skill.icon], 0.8)) || oldCreature(r, skill);
      // estados: su dibujo propio (debilitado, miedo, ceguera, silencio, mejora...)
      const STATE = { weak:'debilita', shred:'debilita', exposed:'debilita', stagger:'debilita', prone:'debilita', fear:'estado-miedo',
        blind:'estado-ceguera', silence:'estado-silencio', noheal:'estado-maldicion', grab:'golpe-web', stun:'estado-aturdido',
        manaburn:'golpe-mana', dispel:'onda', rally:'mejora', fury:'pasiva-furia', vigor:'mejora', immune:'escudo-holy', buff:'mejora', curse:'estado-maldicion' };
      const oldStatus = S.status;
      S.status = (r, id) => {
        const img = firstOf(STATE[id]);
        if (!img || !r || reduced()) return oldStatus(r, id);
        const up = img === 'mejora' || img === 'debilita';
        return !!onRect(img, r, up ? 1.05 : 1, up ? 0 : id === 'stun' ? 0.15 : 0.45, { ms: 820, anchor: up ? 'bottom' : null, cls: img.startsWith('escudo') ? 'is-soft' : '' });
      };
      S._b = true;
    }
    if (A.PassiveFx && !A.PassiveFx._b) {
      for (const [id, fn] of Object.entries(A.PassiveFx.FX)) {
        if (id === 'mente_expansiva') continue; // la nave nodriza ya es pixel art propio
        A.PassiveFx.FX[id] = (ev) => passive(id, ev, fn);
      }
      A.PassiveFx._b = true;
    }
    if (A.SkillFx && !A.SkillFx._b) {
      const old = A.SkillFx.land;
      A.SkillFx.land = (key, src, effect) => { const r = land(key, A.SkillFx.lookOf(src), effect); return r == null ? old(key, src, effect) : r; };
      A.SkillFx._b = true;
    }
  }
  hook();

  A.FxB = { has, play, onRect, fly, beam, weapon, hook, SHEETS, colorOf };
})(window.Aventurs);
