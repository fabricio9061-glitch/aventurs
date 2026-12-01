/* ============================================================
   Aventurs — Tipos de daño, debilidades y resistencias (v3.59.0)
   Cada golpe y cada hechizo tiene un tipo: físico, fuego, hielo, rayo,
   naturaleza, sombra, luz o arcano. Cada criatura puede ser débil a
   algunos (le pegan la mitad más) y resistir otros (le pegan un cuarto
   menos). "Resiste la magia" vale para todos los tipos menos el físico.
   Antes, muchas pasivas frenaban solo los golpes de arma (Caparazón,
   Piel gruesa, Etéreo...) y la magia pasaba de largo: ahora son
   resistencias al daño físico, y hay criaturas que resisten la magia.
   Una criatura puede traer su propia tabla en los datos:
     affinity: { weak: ['fuego'], resist: ['fisico'] }
   Si no la trae, sale sola de su familia, sus marcas y sus pasivas.
   ============================================================ */

(function (A) {
  'use strict';

  const WEAK = 1.5;    // débil: la mitad más de daño
  const RESIST = 0.75; // resiste: un cuarto menos

  const TYPES = {
    fisico: { name: 'físico', icon: 'swords' },
    fuego: { name: 'fuego', icon: 'fire' },
    hielo: { name: 'hielo', icon: 'cold' },
    rayo: { name: 'rayo', icon: 'spark' },
    naturaleza: { name: 'naturaleza', icon: 'poison' },
    sombra: { name: 'sombra', icon: 'skull' },
    luz: { name: 'luz', icon: 'heal' },
    arcano: { name: 'arcano', icon: 'spell' },
    magia: { name: 'magia', icon: 'spell' }, // solo para "resiste la magia" (todos menos el físico)
  };
  const ORDER = ['fisico', 'fuego', 'hielo', 'rayo', 'naturaleza', 'sombra', 'luz', 'arcano', 'magia'];

  function has(e, id) { return !!(e && Array.isArray(e.skills) && e.skills.includes(id)); }
  function fam(e, id) { return !!(e && Array.isArray(e.family) && e.family.includes(id)); }
  function tag(e, id) { return !!(e && Array.isArray(e.tags) && e.tags.includes(id)); }

  /** La especie de una criatura en pelea (o de una mascota), para leer sus datos. */
  function speciesOf(x) {
    if (!x) return null;
    if (x.family || x.affinity) return x;
    const id = x.speciesId || x.species || x.enemyId || x.id;
    return id && A.Data && A.Data.getById ? A.Data.getById('enemies', id) || x : x;
  }

  /** Las reglas: de dónde sale la tabla de cada criatura. */
  function derive(e) {
    const weak = new Set();
    const resist = new Set();
    // Cuerpo, coraza o piel: el daño físico entra menos
    if (has(e, 'caparazon') || has(e, 'gelatinoso') || has(e, 'etereo') || tag(e, 'armored')) resist.add('fisico');
    // Fuego y hielo
    if (has(e, 'cuerpo_fuego') || has(e, 'ignifugo') || tag(e, 'fire')) { resist.add('fuego'); weak.add('hielo'); }
    if (has(e, 'cuerpo_hielo') || tag(e, 'ice') || tag(e, 'cold')) { resist.add('hielo'); weak.add('fuego'); }
    if (has(e, 'fuego_zorro') || has(e, 'colas_zorro')) resist.add('fuego'); // zorros de fuego
    // Familias
    if (fam(e, 'plant')) { weak.add('fuego'); resist.add('naturaleza'); }
    if (fam(e, 'undead') || has(e, 'no_muerto')) { weak.add('luz'); resist.add('sombra'); resist.add('naturaleza'); }
    if (fam(e, 'spirit') || has(e, 'etereo')) weak.add('luz');
    if (fam(e, 'demon')) { weak.add('luz'); resist.add('sombra'); }
    if (fam(e, 'celestial') || tag(e, 'holy')) { weak.add('sombra'); resist.add('luz'); }
    if (fam(e, 'construct') || has(e, 'constructo')) { weak.add('rayo'); resist.add('naturaleza'); resist.add('magia'); }
    if (fam(e, 'aquatic') || fam(e, 'marine')) { weak.add('rayo'); resist.add('fuego'); }
    if (fam(e, 'insect')) weak.add('fuego');
    if (fam(e, 'ooze') || has(e, 'gelatinoso')) weak.add('hielo');
    if (fam(e, 'fey')) { weak.add('sombra'); resist.add('arcano'); }
    if (fam(e, 'aberration') || tag(e, 'void')) { weak.add('luz'); resist.add('arcano'); }
    if (fam(e, 'alien')) { weak.add('naturaleza'); resist.add('rayo'); }
    if (fam(e, 'dragon')) resist.add('magia');
    if (fam(e, 'giant')) weak.add('rayo');
    if (has(e, 'caparazon')) weak.add('rayo');
    if (tag(e, 'storm') || tag(e, 'shock')) { resist.add('rayo'); weak.add('naturaleza'); }
    if (tag(e, 'shadow') || tag(e, 'dark')) { resist.add('sombra'); weak.add('luz'); }
    if (tag(e, 'light')) { resist.add('luz'); weak.add('sombra'); }
    // Mentes protegidas por la magia
    if (has(e, 'mente_arcana') || has(e, 'antimagia')) resist.add('magia');
    // Lo que es débil no puede resistir lo mismo (gana la debilidad)
    for (const t of weak) resist.delete(t);
    return { weak: [...weak], resist: [...resist] };
  }

  const cache = new Map();
  /** { weak: [...tipos], resist: [...tipos] } de una criatura (o mascota). */
  function of(x) {
    const e = speciesOf(x);
    if (!e) return { weak: [], resist: [] };
    if (e.affinity) return { weak: [...(e.affinity.weak || [])], resist: [...(e.affinity.resist || [])] };
    const key = e.id || null;
    if (key && cache.has(key)) return cache.get(key);
    const out = derive(e);
    if (key) cache.set(key, out);
    return out;
  }

  /** Cuánto se multiplica el daño de este tipo contra esa criatura. */
  // opts.pierce: tipos cuya resistencia no cuenta (el fuego infernal atraviesa la resistencia al fuego)
  function mult(x, type, opts) {
    if (!x || !type) return 1;
    const af = of(x);
    const pierce = (opts && opts.pierce) || [];
    let m = 1;
    if (af.weak.includes(type)) m *= WEAK;
    if (af.resist.includes(type) && !pierce.includes(type)) m *= RESIST;
    if (type !== 'fisico' && af.resist.includes('magia') && !pierce.includes(type)) m *= RESIST;
    return m;
  }

  /** Piel gruesa: cada golpe o hechizo le hace 1 menos (2 desde el nivel 8). */
  function hide(x) {
    const e = speciesOf(x);
    if (!e || !Array.isArray(e.skills) || !e.skills.includes('piel_gruesa')) return 0;
    return ((x && x.tier) || e.tier || 1) >= 8 ? 2 : 1;
  }

  /**
   * Aplica la debilidad o resistencia a un daño ya calculado (mínimo 1).
   * Devuelve { dmg, kind: 'weak'|'resist'|null, type, say }.
   */
  function apply(x, type, dmg, opts) {
    const cut = dmg > 1 ? hide(x) : 0;
    if (cut) dmg = Math.max(1, dmg - cut);
    const m = mult(x, type, opts);
    if (m === 1 || !(dmg > 0)) return { dmg, kind: null, type, say: '' };
    const nd = Math.max(1, Math.round(dmg * m));
    const kind = m > 1 ? 'weak' : 'resist';
    const name = (TYPES[type] || {}).name || type;
    const say = kind === 'weak' ? ` ¡Le duele: es débil ${type === 'fisico' ? 'a los golpes' : `al ${name}`}!` : ` Resiste ${type === 'fisico' ? 'los golpes' : (af(x).resist.includes(type) ? `el ${name}` : 'la magia')}: le entra menos.`;
    return { dmg: nd, kind, type, say };
  }
  function af(x) { return of(x); }

  /** Tipo de un hechizo (por su escuela y lo que deja). */
  function spellType(spell) {
    if (!spell) return 'arcano';
    if (spell.dmgType) return spell.dmgType;
    const st = spell.statusEffect && spell.statusEffect.type;
    if (st === 'shock') return 'rayo';
    if (st === 'cold') return 'hielo';
    if (st === 'fire') return 'fuego';
    const txt = `${spell.id || ''} ${spell.name || ''}`.toLowerCase();
    if (/rayo|chispa|trueno|rel[aá]mpago|descarga|el[eé]ctr|tormenta|est[aá]tica|tesla|plasma/.test(txt)) return 'rayo';
    const bySchool = { fire: 'fuego', ice: 'hielo', holy: 'luz', light: 'luz', nature: 'naturaleza', shadow: 'sombra', arcane: 'arcano' };
    return bySchool[spell.school] || 'arcano';
  }

  /** Tipo del golpe de un arma (físico, salvo que el arma diga otro). */
  function weaponType(w) { return (w && w.dmgType) || 'fisico'; }

  /** Texto corto para la tarjeta y el bestiario: "Débil: fuego, luz · Resiste: físico". */
  function describe(x) {
    const a = of(x);
    const names = (list) => ORDER.filter((t) => list.includes(t)).map((t) => (t === 'magia' ? 'la magia' : TYPES[t].name));
    const w = names(a.weak), r = names(a.resist);
    return { weak: w, resist: r, text: [w.length ? `Débil: ${w.join(', ')}` : '', r.length ? `Resiste: ${r.join(', ')}` : ''].filter(Boolean).join(' · ') };
  }

  A.Affinity = { TYPES, ORDER, WEAK, RESIST, of, mult, apply, spellType, weaponType, describe, derive };
})(window.Aventurs);
