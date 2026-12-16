// v3.151.0: los íconos de la interfaz que tienen un dibujo parecido entre los objetos nuevos
// (láminas de A.RelicTiles) usan ese dibujo. El resto sigue con el ícono de siempre.
(function (A) {
  if (!A.ItemSprites || !A.ItemSprites.icon) return;
  const MAP = {
    fist: 59, boot: 58, book: 63, target: 18, clover: 143, heart: 36, coins: 67, coin: 66,
    skull: 95, key: 64, crown: 52, bag: 54, potion: 37, scroll: 60, food: 104, feather: 88,
    shield: 136, eye: 90, compass: 69, map: 62, fire: 76, swords: 7, elite: 57, gem: 72,
    ring: 50, lantern: 65,
  };
  const urls = {};
  function url(t) {
    if (urls[t]) return urls[t];
    const data = atob(A.RelicTiles[t]);
    const pal = [null];
    for (let i = 1; i < 64; i++) pal.push([0, 1, 2].map((k) => data.charCodeAt(i * 3 + k)));
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const im = g.createImageData(64, 64);
    for (let i = 0; i < 4096; i++) {
      const p = pal[data.charCodeAt(192 + i)];
      if (p) im.data.set([p[0], p[1], p[2], 255], i * 4);
    }
    g.putImageData(im, 0, 0);
    return (urls[t] = c.toDataURL());
  }
  const original = A.ItemSprites.icon;
  A.ItemSprites.icon = function (name, opts = {}) {
    const t = MAP[name];
    if (t == null || !A.RelicTiles || !A.RelicTiles[t]) return original.call(this, name, opts);
    const s = opts.size || 20;
    const cls = ['px-icon', 'px-soft', 'px-reliquia', opts.cls || ''].filter(Boolean).join(' ');
    return A.Sprites._kit.imgTag(url(t), s, cls);
  };
})(window.Aventurs);
