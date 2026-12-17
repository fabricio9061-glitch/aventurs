// Aventurs · figuras en "estilo B" (v3.155.0): dibujos en pixel art hechos con IA (Higgsfield, FLUX 3),
// PNG sin fondo de 192 × 192 en assets/figuras-b/. Las que figuran acá reemplazan al dibujo de
// píxeles en todos los tamaños; las demás siguen como estaban.
// El tamaño ya viene en el PNG: un lobo ocupa menos lugar que un dragón (talla 0.62 contra 1.0
// del cuadro), y todos se apoyan abajo salvo los que flotan.
// Nombre del archivo: id de la criatura, "hero-<raza>" o id del NPC.
window.Aventurs.FigurasB = {
  v: '3.155.0c',
  ids: new Set([
    'lobo', 'basilisco', 'dragon_tormenta',
    'hero-humano',
    'npc_mercader_pueblo',
  ]),
};
