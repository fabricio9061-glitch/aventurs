/* ============================================================
   Aventurs — Seed: tope de nivel 40 (v3.232.0)

   Pedido de Anibal: "Baja el tope a 40 y optimiza todo bien".

   Todo el contenido se armó con la escala vieja (1 a 50). En vez de
   reescribir cada seed, este archivo corre al final (antes de core/data.js)
   y le cambia el número a todo lo que muestra un nivel:

     - del 1 al 20 no cambia nada;
     - del 21 al 50 se aprieta en el 21 al 40 (cada 3 niveles viejos, 2 nuevos):
       21 -> 21, 26 -> 24, 30 -> 27, 35 -> 30, 41 -> 34, 45 -> 37, 50 -> 40.

   Las cuentas (vida, daño, armadura, precios, XP) siguen en la escala vieja
   (A.Balance.Tope.lvOld): una criatura del nivel 40 nuevo pega igual que la
   del 50 de antes, y un héroe del 40 tiene lo mismo que tenía uno del 50.

   Qué cambia acá: zonas (mapa y aviso), criaturas (bestiario), armas,
   armaduras, objetos, bolsas, hechizos, recetas y misiones, y el "nivel N"
   de los textos. Los poderes de escuela guardan su nombre de rango
   (r41...) y se abren en el nivel nuevo (A.Schools.levelOf).
   ============================================================ */
(function (A) {
  'use strict';
  const S = A.Seed;
  const T = A.Balance && A.Balance.Tope;
  if (!S || !T || S.tope40) return;
  const nv = (L) => (typeof L === 'number' ? T.lvNew(L) : L);

  // "nivel 45", "Nivel 31", "niveles 41", "Nv. 33" (y "41-50" / "41 al 50" detrás)
  const RX = /\b(niveles?|Niveles?|nivel|Nivel|Nv\.?)(\s+)(\d{2})(?:(\s*-\s*|\s+al\s+|\s+y\s+)(\d{2}))?\b/g;
  function fixText(s) {
    if (typeof s !== 'string' || !/\d{2}/.test(s)) return s;
    return s.replace(RX, (m, w, sp, a, mid, b) => {
      const A1 = +a, B1 = b != null ? +b : null;
      if (A1 > 50 || (B1 != null && B1 > 50)) return m;
      return w + sp + nv(A1) + (B1 != null ? mid + nv(B1) : '');
    });
  }
  function fixTexts(o, depth) {
    if (!o || typeof o !== 'object' || depth > 4) return;
    for (const k of Object.keys(o)) {
      const v = o[k];
      if (typeof v === 'string') o[k] = fixText(v);
      else if (v && typeof v === 'object') fixTexts(v, depth + 1);
    }
  }

  // ---------- Zonas (mapa) ----------
  for (const r of S.regions || []) {
    if (Array.isArray(r.tier)) r.tier = r.tier.map(nv);
    else if (typeof r.tier === 'number') r.tier = nv(r.tier);
    const u = r.unlockConditions;
    if (u && typeof u.minLevel === 'number') u.minLevel = nv(u.minLevel);
    fixTexts(r, 0);
  }
  // ---------- Criaturas (bestiario) ----------
  for (const e of S.enemies || []) { if (typeof e.tier === 'number') e.tier = nv(e.tier); fixTexts(e, 0); }
  // ---------- Equipo, objetos, hechizos, recetas ----------
  for (const c of ['weapons', 'armors', 'items', 'bags', 'spells', 'recipes']) {
    for (const x of S[c] || []) {
      if (typeof x.tier === 'number') x.tier = nv(x.tier);
      else if (Array.isArray(x.tier)) x.tier = x.tier.map(nv);
      fixTexts(x, 0);
    }
  }
  // ---------- Misiones ----------
  for (const q of S.quests || []) { if (typeof q.minLevel === 'number') q.minLevel = nv(q.minLevel); fixTexts(q, 0); }
  // ---------- Textos de NPC, razas y eventos ----------
  for (const c of ['npcs', 'races', 'events']) for (const x of S[c] || []) fixTexts(x, 0);

  S.tope40 = true;
  T.on = true; // desde acá todo el juego cuenta con el tope 40
})(window.Aventurs);
