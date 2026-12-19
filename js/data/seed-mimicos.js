/* ============================================================
   Aventurs — Seed: mímicos (v3.244.0)

   Pedido de Anibal: "estaría bueno agregar mímicos".
   Cofres que en realidad son criaturas. No aparecen solos en la zona:
   salen al abrir un cofre explorando (js/systems/mimicos.js elige el
   del nivel de la zona). Cada uno con su habilidad propia
   (firmas-criaturas.js).

   Este archivo corre DESPUÉS de seed-tope40.js: el nivel (tier) ya va
   en la escala nueva (1-40) y la vida/daño en la vieja, igual que el
   resto de las criaturas ya pasadas (se copiaron de las de su nivel).
   ============================================================ */

(function (A) {
  'use strict';
  const S = A.Seed;
  if (!S || !Array.isArray(S.enemies)) return;

  const base = { family: ['arcane'], category: 'strong', coins: true, regions: [], biome: ['any'], tags: ['ambusher', 'mimic'], spawn: { min: 1, max: 1, weight: 0, groupable: false }, tameable: false, mimic: true };
  const MIMICS = [
    { id: 'mimico', name: 'Mímico', icon: '🧰', tier: 4, health: 36, damage: '2d6+2', attack: 3, difficulty: 11, armor: 2, speed: 6, skills: ['mordida'],
      description: 'Parece un cofre viejo de madera. Espera quieto durante años a que alguien lo abra, y entonces muerde.',
      drops: [{ itemId: 'moneda_antigua', chance: 0.7, qtyMin: 1, qtyMax: 3, kind: 'own' }, { itemId: 'pocion_curacion_menor', chance: 0.3, kind: 'related' }] },
    { id: 'mimico_hierro', name: 'Mímico de hierro', icon: '🧰', tier: 11, health: 82, damage: '3d10+3', attack: 7, difficulty: 18, armor: 6, speed: 7, skills: ['mordida'],
      description: 'Un cofre con herrajes y cerrojo. Las bisagras crujen como dientes cuando respira.',
      drops: [{ itemId: 'moneda_antigua', chance: 0.8, qtyMin: 2, qtyMax: 4, kind: 'own' }, { itemId: 'reliquia_olvidada', chance: 0.25, kind: 'related' }, { itemId: 'gema_temple', chance: 0.12, kind: 'related' }] },
    { id: 'mimico_dorado', name: 'Mímico dorado', icon: '🧰', tier: 21, health: 140, damage: '6d10', attack: 12, difficulty: 28, armor: 11, speed: 8, skills: ['mordida'],
      description: 'Brilla tanto que nadie se resiste a abrirlo. Se alimenta de la codicia de los que se acercan.',
      drops: [{ itemId: 'moneda_antigua', chance: 0.9, qtyMin: 3, qtyMax: 6, kind: 'own' }, { itemId: 'gema_ignea', chance: 0.25, kind: 'related' }, { itemId: 'gema_temple', chance: 0.2, kind: 'related' }] },
    { id: 'mimico_abismal', name: 'Mímico abismal', icon: '🧰', tier: 31, health: 205, damage: '8d10+3', attack: 19, difficulty: 44, armor: 18, speed: 9, skills: ['mordida'],
      description: 'Un cofre negro que no refleja la luz. Adentro no hay fondo: hay una boca que no termina.',
      drops: [{ itemId: 'moneda_antigua', chance: 1, qtyMin: 4, qtyMax: 8, kind: 'own' }, { itemId: 'gema_ignea', chance: 0.4, kind: 'related' }, { itemId: 'gema_temple', chance: 0.3, kind: 'related' }] },
  ];
  for (const m of MIMICS) if (!S.enemies.some((e) => e.id === m.id)) S.enemies.push(Object.assign({}, base, m));

  // Un cofre solo en el camino: la escena donde más seguido sale un mímico
  S.events = S.events || [];
  if (!S.events.some((e) => e.id === 'cofre_solitario')) {
    S.events.push({
      id: 'cofre_solitario', biomes: ['any'], weight: 3, icon: 'chest', title: 'Un cofre solo',
      text: 'En medio del paso hay un cofre cerrado, limpio, como si alguien lo hubiera dejado ahí recién. No hay huellas alrededor.',
      options: [
        { label: 'Abrirlo de una', ok: { text: 'La tapa se levanta sin esfuerzo. Adentro hay monedas y algo que brilla.', coins: 5, loot: 1 } },
        { label: 'Forzar la cerradura con cuidado', check: { stat: 'ingenio', dc: 12 }, ok: { text: 'La cerradura cede con un clic. Adentro, bien acomodado, hay un buen botín.', coins: 6, loot: 2, xp: 0.25 }, fail: { text: 'La cerradura te pellizca los dedos y se traba para siempre. El cofre no se abre.', hurt: 0.08 } },
        { label: 'Dejarlo donde está', ok: { text: 'Un cofre limpio en medio de la nada no te convence. Seguís de largo.' } },
      ],
    });
  }
})(window.Aventurs);
