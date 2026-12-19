// v3.165.0 — Íconos de pelea en estilo B (pixel art apagado, como las figuras y los efectos).
// Botones de acción, hechizos, habilidades y chapitas de estado usan assets/iconos-b/<id>.png.
// Si falta una imagen, queda el dibujo viejo.
((A) => {
  'use strict';
  const IDS = new Set(('attack barrier beam-ice bleed blind bolt-ice bolt-violet coin-gold coin-jade cold comet-ember corrode curse d20 '
    + 'exposed fear fire-ice fire flee grab guard heal-gold heal-jade heart-ember heart-jade heart-rose herb ice-ice immune invincible '
    + 'invisible item leaf-jade lock mana moon-ice moon-shadow noheal poison power precision prone rally reflect regen scroll shield-ember '
    + 'shield-gold shield-ice shield-violet shock shot shred silence skull-jade slash-ember slash-gold slash-ice slash-rose slash-shadow '
    + 'sleep speed spell staff stagger star-gold star-rose star-violet stun sun tails-rose tame technique techs torch vigor vortex-shadow '
    + 'vortex-violet weak yield charm slow petrify wet').split(' '));
  const V = '3.165.0';
  // dibujo viejo ("forma color") -> ícono B
  const SPEC = {
    'fire ember': 'fire', 'bolt gold': 'shock', 'paw gold': 'tame', 'skull shadow': 'curse', 'book violet': 'spell',
    'book ember': 'techs', 'comet violet': 'shot', 'vial rose': 'item', 'boot jade': 'flee', 'slash ice': 'slash-ice',
    'cold ice': 'ice-ice', 'ice ice': 'ice-ice',
  };
  // acciones de los botones
  const ACT = { attack: 'attack', shot: 'shot', spell: 'spell', item: 'item', flee: 'flee', yield: 'yield', power: 'power', techs: 'techs', technique: 'technique', tame: 'tame' };
  // chapitas de estado (por tipo) y mejoras (por lo que suben)
  const FX = {
    fire: 'fire', burn: 'fire', poison: 'poison', bleed: 'bleed', cold: 'cold', freeze: 'cold', shock: 'shock', blind: 'blind',
    stun: 'stun', silence: 'silence', curse: 'curse', sleep: 'sleep', noheal: 'noheal', prone: 'prone', fear: 'fear', grab: 'grab',
    corrode: 'corrode', weak: 'weak', shred: 'shred', rally: 'rally', guard: 'guard', vigor: 'vigor', stagger: 'stagger', exposed: 'exposed', charm: 'charm', slow: 'slow', petrify: 'petrify', wet: 'wet', // v3.234.0
    fury: 'power',
  };
  const BUFF = {
    dodge: 'speed', defense: 'speed', speed: 'speed', damage: 'technique', armor: 'barrier', precision: 'precision', regen: 'regen',
    reflect: 'reflect', invisible: 'invisible', immune: 'immune', resist: 'immune', invincible: 'invincible', thornproof: 'shield-ice',
  };
  const src = (id) => (IDS.has(id) ? `assets/iconos-b/${id}.png?v=${V}` : '');
  function img(id, size, cls = '') {
    const s = src(id);
    if (!s) return '';
    return `<img class="battle-icon battle-b ${cls}" alt="" aria-hidden="true" draggable="false" width="${size}" height="${size}" src="${s}">`;
  }
  function spec(sp, size, extra) {
    const id = SPEC[sp] || String(sp || '').replace(' ', '-');
    const h = img(id, size);
    if (!h || !extra) return h;
    // hechizos mayores: la misma figura con una estrellita dorada en la esquina
    return `<span class="battle-b-wrap is-mayor" style="width:${size}px;height:${size}px">${h}</span>`;
  }
  function effect(ef, size, cls) {
    if (!ef) return '';
    let id = FX[ef.type];
    if (ef.type === 'buff') {
      const k = ef.stat || Object.keys(ef.mods || {})[0] || 'damage';
      id = BUFF[k] || 'immune';
    }
    // mismo envoltorio que los íconos viejos (.px-sprite), así la chapita conserva su cuadrito
    const u = id ? src(id) : '';
    return u ? `<span class="px-sprite px-soft battle-b ${cls || ''}" style="--px-size:${size}px"><img src="${u}" alt="" draggable="false"></span>` : '';
  }
  A.IconosB = { has: (id) => IDS.has(id), src, img, spec, effect, action: (key, size) => img(ACT[key], size) };
})(window.Aventurs);
