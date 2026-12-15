/* ============================================================
   Aventurs — Estilos de dibujo para criaturas, NPC y personajes (bocetos)
   Los planes de sprites.js arman una grilla de "claves" (cuerpo, panza,
   pelo, ropa…). Acá se decide cómo se pinta esa grilla: volumen con luz
   de arriba a la izquierda, rampas de color con cambio de tono (sombras
   frías, luces cálidas), textura según el material (pelo, escamas,
   plumas, piedra, tela, metal…), mechones en el borde y contorno.
   A.Sprites.setStyle('A'|'B'|'C'|'D') elige uno; sin estilo queda el de siempre.
   ============================================================ */

(function (A) {
  'use strict';
  if (!A || !A.Sprites || !A.Sprites.addStyle) return;

  // ---------- color ----------
  function toHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    let h = 0, s = 0; const l = (mx + mn) / 2;
    if (mx !== mn) {
      const d = mx - mn;
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h *= 60;
    }
    return [h, s, l];
  }
  function fromHsl(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360;
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    const f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
    const to = (x) => Math.round(Math.max(0, Math.min(1, x)) * 255).toString(16).padStart(2, '0');
    return `#${to(f(h + 1 / 3))}${to(f(h))}${to(f(h - 1 / 3))}`;
  }
  const towards = (h, target, deg) => {
    let d = ((target - h + 540) % 360) - 180;
    if (Math.abs(d) < deg) return target;
    return h + Math.sign(d) * deg;
  };
  function chroma(hx) {
    const n = parseInt(hx.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    return (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
  }
  function limitChroma(hx, cmax) {
    const n = parseInt(hx.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const c = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
    if (c <= cmax) return hx;
    const y = 0.299 * r + 0.587 * g + 0.114 * b, t = cmax / c;
    const to = (v) => Math.round(Math.max(0, Math.min(255, y + (v - y) * t))).toString(16).padStart(2, '0');
    return `#${to(r)}${to(g)}${to(b)}`;
  }
  const rampMemo = new Map();
  /** el color base subido (lvl > 0) o bajado (lvl < 0) con cambio de tono */
  function ramp(base, lvl, cf) {
    const key = `${cf.id}${base}${lvl}`;
    let v = rampMemo.get(key);
    if (v) return v;
    const n = parseInt(base.slice(1), 16);
    let [h, s, l] = toHsl(n >> 16, (n >> 8) & 255, n & 255);
    s = Math.min(1, s * (1 + (cf.sat || 0)));
    const a = Math.abs(lvl);
    if (lvl < 0) {
      if (s < 0.1) { h = 250; s = Math.max(s, 0.1 + 0.03 * a); }
      // amarillos y verdes van hacia el verde/azul; rojos y naranjas hacia el violeta
      const tgt = cf.shadowHue || 255;
      h = h > 42 && h < 200 ? h + Math.min(14, cf.hue * a * (h < 75 ? 0.3 : 0.6)) : towards(h, tgt, Math.min(24, cf.hue * a));
      s = s > 0.45 ? s * (1 - 0.05 * a) : Math.min(1, s * (1 + 0.12 * a));
      l = l * Math.pow(cf.dark || 0.78, a);
    } else if (lvl > 0) {
      if (s < 0.1) { h = 48; s = Math.max(s, 0.08 * a); }
      h = towards(h, 50, cf.hue * 0.8 * a);
      s = s * (1 - 0.06 * a);
      l = l + Math.min((1 - l) * (cf.light || 0.28) * a, (0.07 + l * 0.12) * a);
    }
    v = fromHsl(h, s, l);
    // colores casi grises (blanco, gris, negro): el tono de la sombra/luz apenas se nota
    const c0 = chroma(base);
    if (c0 < 0.12 && lvl) v = limitChroma(v, c0 + 0.035 * a);
    rampMemo.set(key, v);
    return v;
  }

  // ---------- materiales ----------
  const PLAN_MAT = {};
  const set = (mat, list) => list.split(' ').forEach((p) => { PLAN_MAT[p] = mat; });
  set('fur', 'beast bat moth spider nightmare');
  set('scale', 'dragon dreamDragon faerieDragon starDragon magmaDragon elderDragon wyvern youngDragon redDragon stormDragon emeraldDragon hydra serpent fish dino leviathan ptero');
  set('feather', 'bird owl cherub seraph');
  set('chitin', 'beetle ant scorpion crab larva worm squid tentacle tentacleArm turtle');
  set('stone', 'golem skyTitan throne');
  set('gel', 'slime jelly ghost apparition shadow echo soulEater voidHorror virus eye brain elemental damned');
  set('metal', 'tank drone core');
  set('wood', 'tree');
  const FEATHERY = new Set(['bird', 'owl', 'cherub', 'seraph', 'humanoid']);

  function matOf(plan, k) {
    switch (k) {
      case 'sk': return 'skin';
      case 'cl': case 'cl2': return 'cloth';
      case 'm': return 'metal';
      case 'wd': return 'wood';
      case 'wg': return FEATHERY.has(plan) ? 'feather' : (PLAN_MAT[plan] === 'scale' || plan === 'bat' ? 'membrane' : PLAN_MAT[plan] || 'skin');
      case 'h': return plan === 'humanoid' || PLAN_MAT[plan] === 'fur' || PLAN_MAT[plan] === 'scale' ? 'hair' : PLAN_MAT[plan] || 'skin';
      case 'a': return plan === 'humanoid' ? 'metal' : 'horn';
      default:
        if (plan === 'humanoid') return k === 'b' ? 'skin' : 'cloth';
        return PLAN_MAT[plan] || 'skin';
    }
  }

  const hash = (x, y) => {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = (h ^ (h >>> 13)) * 1274126177;
    return (h ^ (h >>> 16)) >>> 0;
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);

  // ---------- el pintor ----------
  function paint(cf) {
    return function fin(g, pal, ctx) {
      const { W: w, R, PID, plan, FLAT, NO_OUTLINE, baseKey } = ctx;
      const cfSkin = cf._skin || (cf._skin = { ...cf, id: `${cf.id}s`, hue: cf.hue * 0.35, shadowHue: 20, dark: Math.max(cf.dark || 0.78, 0.84) });
      const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= w ? null : g[y * w + x]);
      const isFlat = (k) => FLAT.has(baseKey(k));

      // 1) mechones en el borde (pelo, melena, plumas): el contorno deja de ser liso
      if (cf.tufts) {
        const add = [];
        for (let y = 1; y < w - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            if (g[y * w + x]) continue;
            const below = at(x, y + 1), side = at(x + 1, y) || at(x - 1, y);
            const k = below || side;
            if (!k || isFlat(k)) continue;
            const m = matOf(plan, baseKey(k));
            if (m !== 'fur' && m !== 'hair' && m !== 'feather') continue;
            const hs = hash(x, y);
            if (below && hs % cf.tufts === 0) {
              add.push([x, y, below]);
              if (hs % (cf.tufts * 2) === 0 && !at(x, y - 1)) add.push([x + (hs & 4 ? 1 : -1), y - 1, below]);
            } else if (!below && side && m !== 'feather' && hs % (cf.tufts + 2) === 0) add.push([x, y, side]);
          }
        }
        for (const [x, y, k] of add) if (x >= 0 && x < w && y >= 0 && !g[y * w + x]) { g[y * w + x] = k; if (PID) PID[y * w + x] = PID[(y + 1) * w + x] || PID[y * w + x + 1] || 0; }
      }

      // 2) distancia al borde de cada parte (chaflán 8 vecinos)
      const INF = 1e9, D = new Float32Array(w * w);
      for (let y = 0; y < w; y++) {
        for (let x = 0; x < w; x++) {
          const i = y * w + x, k = g[i];
          if (!k) { D[i] = 0; continue; }
          D[i] = at(x - 1, y) !== k || at(x + 1, y) !== k || at(x, y - 1) !== k || at(x, y + 1) !== k ? 1 : INF;
        }
      }
      const relax = (i, j, c) => { if (D[j] + c < D[i]) D[i] = D[j] + c; };
      for (let y = 1; y < w - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = y * w + x, k = g[i];
          if (!k || D[i] <= 1) continue;
          if (g[i - 1] === k) relax(i, i - 1, 1);
          if (g[i - w] === k) relax(i, i - w, 1);
          if (g[i - w - 1] === k) relax(i, i - w - 1, 1.41);
          if (g[i - w + 1] === k) relax(i, i - w + 1, 1.41);
        }
      }
      for (let y = w - 2; y > 0; y--) {
        for (let x = w - 2; x > 0; x--) {
          const i = y * w + x, k = g[i];
          if (!k || D[i] <= 1) continue;
          if (g[i + 1] === k) relax(i, i + 1, 1);
          if (g[i + w] === k) relax(i, i + w, 1);
          if (g[i + w + 1] === k) relax(i, i + w + 1, 1.41);
          if (g[i + w - 1] === k) relax(i, i + w - 1, 1.41);
        }
      }
      // altura en domo → normal → luz
      const cap = cf.cap * R;
      const H = new Float32Array(w * w);
      for (let i = 0; i < w * w; i++) {
        if (!g[i]) continue;
        const t = Math.min(D[i], cap) / cap;
        H[i] = Math.sqrt(1 - (1 - t) * (1 - t)) * cap;
      }
      // caja de cada trazo (para oscurecer de arriba hacia abajo)
      const box = new Map();
      if (PID) for (let i = 0; i < w * w; i++) {
        if (!g[i]) continue;
        const id = PID[i], y = (i / w) | 0;
        const b = box.get(id);
        if (!b) box.set(id, [y, y]); else { if (y < b[0]) b[0] = y; if (y > b[1]) b[1] = y; }
      }
      const LX = -0.55, LY = -0.62, LZ = 0.56;
      const V = new Float32Array(w * w);
      const hAt = (x, y, k) => (at(x, y) === k ? H[y * w + x] : 0);
      for (let y = 0; y < w; y++) {
        for (let x = 0; x < w; x++) {
          const i = y * w + x, k = g[i];
          if (!k || isFlat(k)) continue;
          const dx = (hAt(x + 1, y, k) - hAt(x - 1, y, k)) / 2, dy = (hAt(x, y + 1, k) - hAt(x, y - 1, k)) / 2;
          const nl = Math.hypot(dx, dy, 1);
          const lam = (-dx * LX - dy * LY + LZ) / nl - LZ;
          let v = lam > 0 ? lam * cf.lightK : lam * cf.darkK;
          if (PID) {
            const b = box.get(PID[i]);
            if (b && b[1] - b[0] > 4 * R) v -= ((y - b[0]) / (b[1] - b[0]) - 0.4) * cf.vgrad;
          }
          V[i] = v;
        }
      }

      // 3) textura por material
      const T = new Float32Array(w * w);
      const tx = cf.tex;
      const addT = (x, y, k, d) => { if (at(x, y) === k && D[y * w + x] > 1) T[y * w + x] += d * tx; };
      if (tx) {
        for (let y = 0; y < w; y++) {
          for (let x = 0; x < w; x++) {
            const i = y * w + x, k = g[i];
            if (!k || isFlat(k)) continue;
            const m = matOf(plan, baseKey(k)), hs = hash(x, y);
            switch (m) {
              case 'fur': {
                if (hs % cf.furP === 0 && D[i] > 1) {
                  const len = R + 1 + (hs % 3);
                  for (let j = 0; j < len; j++) addT(x + Math.floor(j * 0.6), y + j, k, -0.7);
                  addT(x - 1, y - 1, k, 0.55);
                }
                break;
              }
              case 'hair': {
                if (x % (R + 1) === 0 && (hs % 7) > 2) T[i] -= 0.35 * tx;
                else if (x % (R + 1) === 1 && hs % 5 === 0) T[i] += 0.4 * tx;
                break;
              }
              case 'scale': {
                const cw = 3 * R, ch = 2 * R + 1;
                const row = Math.floor(y / ch), cx = (x + (row & 1 ? (cw >> 1) : 0)) % cw, cy = y % ch;
                if (cy === ch - 1 || (cy === ch - 2 && (cx === 0 || cx === cw - 1))) T[i] -= 0.7 * tx;
                else if (cy === 0 && cx > 0 && cx < cw - 1) T[i] += 0.35 * tx;
                break;
              }
              case 'feather': {
                const cw = 4 * R, ch = 3 * R;
                const row = Math.floor(y / ch), cx = (x + (row & 1 ? (cw >> 1) : 0)) % cw, cy = y % ch;
                if (cy === ch - 1 || cx === 0) T[i] -= 0.6 * tx;
                else if (cx === 1 && cy < ch - 2) T[i] += 0.3 * tx;
                break;
              }
              case 'membrane': {
                if ((x + (y >> 2)) % (5 * R) === 0) T[i] -= 0.6 * tx;
                break;
              }
              case 'stone': {
                if (hs % 13 === 0) T[i] -= 0.8 * tx;
                else if (hs % 19 === 0) T[i] += 0.6 * tx;
                if (hs % 151 === 0) { let cx = x; for (let j = 0; j < 4 * R; j++) { addT(cx, y + j, k, -1.1); if (hash(cx, j) & 1) cx += (hs & 2) ? 1 : -1; } }
                break;
              }
              case 'wood': {
                if ((x + ((Math.sin(y * 0.35) * 1.5) | 0)) % (2 * R + 1) === 0) T[i] -= 0.55 * tx;
                break;
              }
              case 'cloth': {
                const c = x % (5 * R);
                if (c === 0 && (hs % 6) > 0) T[i] -= 0.5 * tx;
                else if (c === 1) T[i] += 0.2 * tx;
                if (hs % 37 === 0) T[i] -= 0.4 * tx;
                break;
              }
              case 'chitin': {
                if (y % (3 * R) === 0) T[i] -= 0.5 * tx;
                break;
              }
              case 'horn': {
                if ((y + (x >> 1)) % (3 * R) === 0) T[i] -= 0.35 * tx;
                break;
              }
              case 'gel': {
                if (hs % 61 === 0 && D[i] > 2) { T[i] += 1.6 * tx; addT(x + 1, y + 1, k, -0.5); }
                break;
              }
              case 'skin': {
                if (hs % 41 === 0) T[i] -= 0.3 * tx;
                break;
              }
              default:
            }
          }
        }
      }

      // 4) a nivel de color
      const out = new Array(w * w).fill(null);
      for (let y = 0; y < w; y++) {
        for (let x = 0; x < w; x++) {
          const i = y * w + x, k = g[i];
          if (!k) continue;
          const base = pal[k] || '#ff00ff';
          if (isFlat(k)) {
            let c = base;
            const bk = baseKey(k);
            if (bk === 'k' && at(x, y - 1) !== k && at(x + 1, y) !== k && at(x - 1, y) === k) c = '#ffffff';
            if (bk === 'e' && at(x, y - 1) !== k && at(x - 1, y) !== k) c = ramp(base, 3, cf);
            out[i] = c;
            continue;
          }
          const m = matOf(plan, baseKey(k));
          let v = V[i] * (m === 'metal' ? 1.6 : m === 'gel' ? 0.8 : m === 'skin' && V[i] < 0 ? 0.7 : 1) + T[i];
          // dónde una parte de adelante tapa a otra
          if (PID && cf.inner) {
            const me = PID[i];
            for (const [ox, oy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
              const j = (y + oy) * w + x + ox, nk = at(x + ox, y + oy);
              if (!nk || isFlat(nk)) continue;
              if (PID[j] <= me) continue;
              const b = box.get(PID[j]);
              if (!b || b[1] - b[0] < 2 * R) continue; // detalles chicos (nariz, botones) sin línea
              if (cf.inner === 'black') { v = -99; break; }
              if (baseKey(nk) === baseKey(k)) { v = Math.min(v, -2.2); break; }
              v -= cf.step * 0.9; break;
            }
          }
          if (v === -99) { out[i] = cf.ink; continue; }
          const dth = cf.dither ? BAYER[(y & 3) * 4 + (x & 3)] * cf.dither * 2 : 0;
          let lvl = Math.round(v / cf.step + dth);
          lvl = Math.max(cf.min, Math.min(m === 'metal' || m === 'gel' || m === 'horn' ? cf.max + 1 : cf.max, lvl));
          out[i] = ramp(base, lvl, m === 'skin' ? cfSkin : cf);
        }
      }

      // 5) contorno
      const ol = cf.ol || 1;
      const outlineAt = (x, y) => {
        for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) {
          const k = at(x + dx, y + dy);
          if (k && !NO_OUTLINE.has(baseKey(k))) return [k, dy === 1, dy === -1 || dx === -1];
        }
        return null;
      };
      const ring = new Array(w * w).fill(null);
      for (let y = 0; y < w; y++) {
        for (let x = 0; x < w; x++) {
          if (g[y * w + x]) continue;
          const f = outlineAt(x, y);
          if (!f) continue;
          const [k, top, bottomish] = f;
          let c;
          if (cf.outline === 'black') c = cf.ink;
          else c = top ? ramp(pal[k] || '#444444', -3, cf) : (bottomish ? cf.ink : ramp(pal[k] || '#444444', -4, cf));
          ring[y * w + x] = c;
        }
      }
      for (let i = 0; i < w * w; i++) if (ring[i]) out[i] = ring[i];
      if (ol > 1) {
        const r2 = out.slice();
        for (let y = 0; y < w; y++) {
          for (let x = 0; x < w; x++) {
            const i = y * w + x;
            if (out[i]) continue;
            for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) {
              const j = (y + dy) * w + x + dx;
              if (x + dx >= 0 && x + dx < w && y + dy >= 0 && y + dy < w && ring[j]) { r2[i] = cf.ink; break; }
            }
          }
        }
        return r2;
      }
      return out;
    };
  }

  const STY = {
    // A: 16 bits pintado (64×64)
    A: { id: 'A', hi: 2, cap: 4, lightK: 2.2, darkK: 1.5, vgrad: 0.7, step: 0.42, min: -3, max: 2, dither: 0.18, hue: 13, outline: 'sel', inner: 'soft', ink: '#140c1c', tex: 1, furP: 12, tufts: 5 },
    // B: alta definición (96×96)
    B: { id: 'B', hi: 3, cap: 4, lightK: 2.3, darkK: 1.5, vgrad: 0.75, step: 0.34, min: -4, max: 3, dither: 0.12, hue: 10, dark: 0.82, light: 0.22, outline: 'sel', inner: 'soft', ink: '#140c1c', tex: 1, furP: 10, tufts: 4 },
    // C: grabado oscuro con tramado
    C: { id: 'C', hi: 2, cap: 3.5, lightK: 2.0, darkK: 1.7, vgrad: 0.9, step: 0.5, min: -3, max: 1, dither: 0.75, hue: 7, sat: -0.35, dark: 0.72, outline: 'black', inner: 'black', ink: '#0c0810', tex: 1.4, furP: 7, tufts: 4 },
    // D: caricatura con contorno grueso
    D: { id: 'D', hi: 2, cap: 4, lightK: 2.4, darkK: 1.3, vgrad: 0.5, step: 0.6, min: -1, max: 1, dither: 0, hue: 16, sat: 0.18, dark: 0.74, light: 0.34, outline: 'black', inner: 'black', ink: '#120a16', tex: 0.6, furP: 13, tufts: 0, ol: 2 },
  };
  for (const [name, cf] of Object.entries(STY)) A.Sprites.addStyle(name, { hi: cf.hi, fin: paint(cf) });
})(window.Aventurs);
