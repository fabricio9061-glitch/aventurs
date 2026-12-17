// v3.170.0 — Íconos de la interfaz general en estilo B (pixel art apagado, como las figuras y los íconos de pelea).
// Barra de arriba, barras de vida/maná/comida/XP, botones de NPC, mapa, menú, etc. usan assets/iconos-ui-b/<nombre>.png.
// Si falta una imagen, queda el dibujo de antes (iconos-reliquia.js / item-sprites.js).
(function (A) {
  'use strict';
  const V = '3.170.0';
  const IDS = new Set(('anvil arcane arrow-down arrow-up bag bleed blind book boot breath check chest clover coin coins cold compass copy crown d20 dice elite eye feather fire fireball fist food gear hammer heal heart herb hourglass ice key lock logout map menu moon music mute party paw pin plus poison potion quest question run scroll search shield shock shop signal silence skull skulls spark spell star stars storm sun swords talk target tent trade trap trash trophy undo up user voice warning xp').split(' '));
  const prev = A.RelicIconUrl;
  // botones grandes del pueblo (Explorar, Descansar, Dormir, Viajar, Jefe)
  const ACT = new Set(('boss explore rest sleep travel').split(' '));
  A.IconosUIB = {
    has: (n) => IDS.has(n),
    src: (n) => (IDS.has(n) ? `assets/iconos-ui-b/${n}.png?v=${V}` : ''),
    act: (k) => (ACT.has(k) ? `<img class="act-b" src="assets/iconos-ui-b/act-${k}.png?v=${V}" width="48" height="48" alt="" aria-hidden="true" draggable="false">` : ''),
  };
  A.RelicIconUrl = function (name) {
    if (IDS.has(name)) return A.IconosUIB.src(name);
    return prev ? prev(name) : '';
  };
})(window.Aventurs);
