/* ============================================================
   Aventurs — Fondos de pelea en pixel art (v3.26.0)
   Antes los fondos eran solo degradados y manchas redondas.
   Ahora cada lugar se pinta píxel a píxel en un lienzo chico
   (320x128) y se agranda sin suavizar, igual que los personajes:
   cielo con tramado, lejanía, horizonte, piso con textura y cosas
   a los costados (para que el medio quede libre para la pelea).
   Se pinta una sola vez por lugar y queda guardado.
   ============================================================ */

(function (A) {
  'use strict';

  const W = 320;
  const H = 128;
  const HZ = 74; // dónde empieza el piso

  function seeded(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () {
      h |= 0; h = (h + 0x6D2B79F5) | 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function noise(r, n) {
    const p = Array.from({ length: n + 2 }, () => r());
    return (x) => {
      const t = Math.max(0, Math.min(0.9999, x)) * n; const i = Math.floor(t); const fr = t - i;
      const s = (1 - Math.cos(fr * Math.PI)) / 2;
      return p[i] * (1 - s) + p[i + 1] * s;
    };
  }

  // ---------- El pincel ----------
  function brush(ctx, r) {
    const b = {
      r, ctx,
      px(x, y, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); },
      rect(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); },
      /** Cielo en franjas con tramado entre una y otra (como en los juegos viejos). */
      sky(y0, y1, cols) {
        const n = cols.length; const bh = (y1 - y0) / n;
        for (let y = y0; y < y1; y++) {
          const t = (y - y0) / bh; const i = Math.min(n - 1, Math.floor(t)); const fr = t - i;
          b.rect(0, y, W, 1, cols[i]);
          if (i + 1 < n && fr > 0.6) {
            const step = fr > 0.85 ? 2 : 4;
            for (let x = (y % 2) * (step / 2); x < W; x += step) b.px(x, y, cols[i + 1]);
          }
        }
      },
      /** Tramado: pinta uno de cada 2 (o 4) píxeles en un rectángulo. */
      dither(x0, y0, w, h, c, sparse) {
        for (let y = y0; y < y0 + h; y++) for (let x = x0 + ((y + (sparse ? y >> 1 : 0)) % 2); x < x0 + w; x += sparse ? 4 : 2) b.px(x, y, c);
      },
      disc(cx, cy, rad, c) {
        for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) if (x * x + y * y <= rad * rad + rad * 0.6) b.px(cx + x, cy + y, c);
      },
      glow(cx, cy, rad, c, a) {
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = a == null ? 1 : a; ctx.fillStyle = g; ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2); ctx.globalAlpha = 1;
      },
      /** Una línea de cerros/bosque lejano: borde con ruido, relleno hasta abajo. */
      ridge(base, amp, segs, c, rim, to) {
        const a = noise(r, segs); const d = noise(r, segs * 4);
        for (let x = 0; x < W; x++) {
          const y = Math.round(base - amp * (a(x / W) * 0.8 + d(x / W) * 0.2));
          b.rect(x, y, 1, (to || H) - y, c);
          if (rim) b.px(x, y, rim);
        }
      },
      /** Picos de montaña (con nieve si se pasa color). */
      peaks(base, list, c, shade, snow) {
        for (let x = 0; x < W; x++) {
          let top = base; let who = null;
          for (const p of list) { const y = p.y + Math.abs(x - p.x) * p.s + (r() < 0.25 ? 1 : 0); if (y < top) { top = y; who = p; } }
          top = Math.round(top);
          b.rect(x, top, 1, H - top, c);
          if (shade && who && x > who.x) b.rect(x, top, 1, Math.max(0, base - top), shade);
          if (snow && who && top < who.y + (base - who.y) * 0.32) {
            const deep = Math.round((who.y + (base - who.y) * 0.32 - top) * 0.7 + 2 + r() * 2);
            b.rect(x, top, 1, deep, x > who.x ? snow[1] : snow[0]);
          }
        }
      },
      /** Piso con franjas de profundidad y puntitos de textura. */
      ground(y0, cols, opts) {
        const o = opts || {};
        const rows = [[0, cols.far || cols.base], [3, cols.base]];
        for (let y = y0; y < H; y++) {
          let c = cols.base; for (const [d, cc] of rows) if (y - y0 >= d) c = cc;
          b.rect(0, y, W, 1, c);
        }
        if (cols.near) b.dither(0, H - 16, W, 16, cols.near, true);
        const n = o.specks == null ? 260 : o.specks;
        for (let i = 0; i < n; i++) {
          const t = Math.pow(r(), 0.7); const y = Math.round(y0 + 2 + t * (H - y0 - 2));
          const x = Math.round(r() * W); const len = 1 + Math.round(t * (o.long || 3) * r());
          b.rect(x, y, len, 1, r() < 0.55 ? cols.dark : cols.light);
        }
      },
      tufts(y0, y1, n, c, c2) {
        for (let i = 0; i < n; i++) {
          const x = Math.round(r() * W); const y = Math.round(y0 + Math.pow(r(), 0.8) * (y1 - y0));
          const big = y > (y0 + y1) / 2;
          b.px(x, y - 1, c); b.px(x - 1, y - 2, c); b.px(x + 1, y - 2, c);
          if (big) { b.px(x - 2, y - 3, c2 || c); b.px(x + 1, y - 3, c2 || c); b.px(x, y - 2, c2 || c); }
        }
      },
      pine(x, by, h, dark, light, trunk) {
        const tiers = h > 26 ? 4 : 3; const th = Math.round(h / tiers);
        for (let t = 0; t < tiers; t++) {
          const top = by - h + t * th * 0.82;
          for (let i = 0; i < th + 2; i++) {
            const w = Math.round(1 + (i / (th + 2)) * (2 + t * 1.5 + h * 0.11));
            b.rect(x - w, top + i, w * 2 + 1, 1, dark);
            if (light && i > 1) b.rect(x - w, top + i, Math.max(1, Math.round(w * 0.5)), 1, light);
          }
        }
        b.rect(x - 1, by - 3, 3, 4, trunk || dark);
      },
      tree(x, by, rad, trunk, dark, mid, light) {
        b.rect(x - 1, by - rad * 1.6, 3, rad * 1.6 + 1, trunk);
        const cy = by - rad * 1.9;
        b.disc(x - rad * 0.7, cy + rad * 0.35, Math.round(rad * 0.75), dark);
        b.disc(x + rad * 0.7, cy + rad * 0.35, Math.round(rad * 0.75), dark);
        b.disc(x, cy, rad, mid);
        b.disc(x - rad * 0.3, cy - rad * 0.3, Math.round(rad * 0.55), light);
        for (let i = 0; i < rad * 3; i++) b.px(x - rad + r() * rad * 2, cy - rad * 0.4 + r() * rad * 1.2, r() < 0.5 ? dark : light);
      },
      deadTree(x, by, h, c, dir) {
        b.rect(x - 1, by - h, 3, h, c); b.rect(x - 2, by - 2, 5, 2, c);
        const arms = [[0.35, -1], [0.55, 1], [0.75, -1], [0.85, 1]];
        for (const [f, s0] of arms) {
          const s = s0 * (dir || 1); let ax = x; let ay = by - h * f; const len = 4 + Math.round(r() * h * 0.25);
          for (let i = 0; i < len; i++) { ax += s; if (i % 2) ay -= 1; b.px(ax, ay, c); if (i < 2) b.px(ax, ay + 1, c); }
        }
      },
      bush(x, y, w, dark, light) {
        for (let i = 0; i < w; i += 3) b.disc(x + i, y - 2 - (r() * 2 | 0), 3, dark);
        for (let i = 0; i < w * 0.8; i++) b.px(x + r() * w, y - 4 - r() * 2, light);
      },
      rock(x, y, w, h, c, light, dark) {
        x = Math.round(x); y = Math.round(y); w = Math.max(3, Math.round(w)); h = Math.max(2, Math.round(h));
        for (let i = 0; i < h; i++) {
          const t = (h - i) / h; const half = Math.round((w / 2) * Math.sqrt(Math.max(0, 1 - t * t * 0.85)));
          const cx = x + w / 2; b.rect(cx - half, y - h + i, half * 2, 1, c);
          if (light && i < h * 0.6) b.rect(cx - half, y - h + i, Math.max(1, Math.round(half * 0.7)), 1, light);
          if (dark && i > h * 0.5) b.rect(cx + half * 0.3, y - h + i, Math.round(half * 0.7), 1, dark);
        }
        if (dark) b.rect(x + 1, y, w - 2, 1, dark);
      },
      cloud(x, y, w, c, shade) {
        for (let i = 0; i < w; i += 4) b.disc(x + i, y - (Math.sin(i / w * Math.PI) * 4 | 0), 3 + (r() * 2 | 0), c);
        if (shade) b.rect(x - 2, y + 2, w + 4, 2, shade);
      },
      stars(n, y1, cols) { for (let i = 0; i < n; i++) b.px(r() * W, r() * y1, cols[(r() * cols.length) | 0]); },
      bigStar(x, y, c) { b.px(x, y, c); b.px(x - 1, y, c); b.px(x + 1, y, c); b.px(x, y - 1, c); b.px(x, y + 1, c); },
      moon(x, y, rad, c, shade, halo) {
        if (halo) b.glow(x, y, rad * 3, halo, 0.5);
        b.disc(x, y, rad, c);
        if (shade) { b.disc(x + 2, y + 1, Math.max(1, rad >> 2), shade); b.disc(x - 2, y - 2, 1, shade); b.px(x + 1, y - 3, shade); }
      },
      flame(x, y, h, cols) {
        for (let i = 0; i < h; i++) { const w = Math.round((i / h) * 2.2); b.rect(x - w, y - h + i, w * 2 + 1, 1, cols[i < h * 0.35 ? 0 : i < h * 0.7 ? 1 : 2]); }
      },
    };
    return b;
  }

  // Cosas que se repiten en varios lugares
  function sides(b, fn) { fn(4 + b.r() * 14, -1); fn(W - 4 - b.r() * 14, 1); }

  // ---------- Un dibujo por lugar ----------
  const ART = {
    bosque(b) {
      const r = b.r;
      b.sky(0, HZ, ['#6aa6c8', '#86bcd0', '#a6d0d2', '#c6e0cc']);
      b.glow(250, 10, 60, 'rgba(255,250,210,1)', 0.35);
      b.ridge(HZ - 8, 18, 4, '#7ea89a');
      for (let x = -4; x < W + 6; x += 6 + r() * 5) b.pine(x, HZ + 2, 16 + r() * 12, '#3f6e58', '#4f806a');
      for (let x = -6; x < W + 8; x += 9 + r() * 7) b.pine(x, HZ + 6, 22 + r() * 16, '#244a32', '#2f5e40', '#3a2a1c');
      b.ground(HZ + 4, { far: '#3b6a34', base: '#4d8038', dark: '#3a6a2c', light: '#6a9c46', near: '#3e7030' });
      // sendero de tierra al medio
      for (let y = HZ + 6; y < H; y++) { const w = 10 + (y - HZ) * 1.3; b.rect(W / 2 - w / 2 + Math.sin(y / 7) * 4, y, w, 1, '#8a6e44'); }
      for (let i = 0; i < 90; i++) { const y = HZ + 8 + r() * (H - HZ - 8); const w = 10 + (y - HZ) * 1.3; b.px(W / 2 - w / 2 + r() * w + Math.sin(y / 7) * 4, y, r() < 0.5 ? '#6e5634' : '#a2885a'); }
      b.tufts(HZ + 6, H, 120, '#6aa04a', '#86b85a');
      for (let i = 0; i < 18; i++) b.px(r() * W, HZ + 10 + r() * 50, ['#f2e6a0', '#e8a0c0', '#ffffff'][i % 3]);
      // rayos de sol entre los árboles
      b.ctx.globalAlpha = 0.12;
      for (let k = 0; k < 4; k++) { const x0 = 70 + k * 60 + r() * 20; for (let y = 0; y < H; y++) b.rect(x0 + y * 0.45, y, 8, 1, '#fff6c8'); }
      b.ctx.globalAlpha = 1;
      sides(b, (x) => { b.pine(x, H + 4, 70 + r() * 14, '#183824', '#24482e', '#2a1c12'); });
      b.bush(30, H - 2, 26, '#244a2c', '#3e7040'); b.bush(W - 56, H - 2, 26, '#244a2c', '#3e7040');
    },
    'bosque-oscuro'(b) {
      const r = b.r;
      b.sky(0, HZ, ['#0e1424', '#141e34', '#1c2a40', '#24384a']);
      b.stars(60, 50, ['#cfd8ff', '#8a9ac8']);
      b.moon(230, 22, 8, '#e4e8f0', '#b8c0d0', 'rgba(180,200,255,1)');
      b.ridge(HZ - 6, 14, 5, '#1a2a30');
      for (let x = -4; x < W + 6; x += 6 + r() * 4) b.pine(x, HZ + 3, 18 + r() * 14, '#142226', '#1a2c30');
      b.ctx.globalAlpha = 0.5; b.dither(0, HZ - 6, W, 10, '#5a7a8a', true); b.ctx.globalAlpha = 1;
      for (let x = -6; x < W + 8; x += 10 + r() * 8) b.pine(x, HZ + 7, 26 + r() * 16, '#0c1614', '#122220');
      b.ground(HZ + 5, { far: '#16261c', base: '#1c3020', dark: '#122016', light: '#2a4428', near: '#14241a' });
      b.tufts(HZ + 6, H, 90, '#2a4a2c', '#34583a');
      // hongos que brillan y luciérnagas
      for (let i = 0; i < 7; i++) { const x = 20 + r() * (W - 40); const y = HZ + 14 + r() * 40; b.glow(x, y - 2, 6, 'rgba(120,255,210,1)', 0.35); b.rect(x - 1, y - 3, 3, 1, '#6ae8c8'); b.px(x, y - 2, '#d8f0e8'); }
      for (let i = 0; i < 16; i++) { const x = r() * W; const y = 20 + r() * 80; b.glow(x, y, 4, 'rgba(230,255,140,1)', 0.5); b.px(x, y, '#f4ffb0'); }
      sides(b, (x) => { b.pine(x, H + 4, 74 + r() * 12, '#060c0a', '#0c1612'); });
    },
    'bosque-sangre'(b) {
      const r = b.r;
      b.sky(0, HZ, ['#2a0a10', '#4a1218', '#6e1c1c', '#8a3020']);
      b.moon(80, 24, 11, '#e85a40', '#b03424', 'rgba(255,80,50,1)');
      b.stars(25, 40, ['#ffb0a0']);
      b.ridge(HZ - 4, 12, 4, '#3a0e12');
      for (let x = 6; x < W; x += 16 + r() * 14) b.deadTree(x, HZ + 3, 18 + r() * 14, '#26080a', r() < 0.5 ? 1 : -1);
      b.ground(HZ + 3, { far: '#3a1412', base: '#4a1a16', dark: '#341010', light: '#6a2620', near: '#3a1210' });
      for (let i = 0; i < 60; i++) b.px(r() * W, HZ + 6 + r() * 50, r() < 0.5 ? '#a02a20' : '#c84a2a');
      b.tufts(HZ + 6, H, 60, '#5a1a18');
      b.ctx.globalAlpha = 0.25; b.dither(0, HZ - 2, W, 8, '#c05040', true); b.ctx.globalAlpha = 1;
      sides(b, (x, s) => { b.deadTree(x, H, 80 + r() * 10, '#14040a', -s); b.rect(x - 3, H - 80, 7, 80, '#14040a'); });
    },
    campo(b) {
      const r = b.r;
      b.sky(0, HZ, ['#5aa0d8', '#78b6e0', '#9cccea', '#c4e2ee']);
      b.disc(262, 18, 9, '#fff2b0'); b.glow(262, 18, 34, 'rgba(255,240,170,1)', 0.45);
      b.cloud(40, 22, 34, '#ffffff', '#d8e8f2'); b.cloud(150, 12, 26, '#ffffff', '#d8e8f2'); b.cloud(200, 34, 20, '#f4f8fc');
      b.ridge(HZ - 4, 16, 3, '#8ab48a');
      b.ridge(HZ + 2, 10, 4, '#74a050', '#8cba5c');
      // molino lejos
      const mx = 220; b.rect(mx, HZ - 18, 5, 18, '#d8c8a8'); b.rect(mx - 1, HZ - 20, 7, 3, '#9a5a3a');
      for (let i = 0; i < 9; i++) { b.px(mx + 2 + i, HZ - 19 - i, '#6a5040'); b.px(mx + 2 - i, HZ - 19 + i * 0.4, '#6a5040'); }
      b.ground(HZ + 4, { far: '#6ea044', base: '#7cb04a', dark: '#64963a', light: '#9ccc5c', near: '#70a442' });
      // cerca de madera
      for (let x = 0; x < W; x += 12) b.rect(x, HZ + 3, 2, 7, '#8a6038');
      b.rect(0, HZ + 5, W, 1, '#a07448'); b.rect(0, HZ + 8, W, 1, '#7a5432');
      b.tufts(HZ + 10, H, 140, '#5e9436', '#8cc050');
      for (let i = 0; i < 40; i++) { const x = r() * W; const y = HZ + 12 + r() * 50; b.px(x, y, ['#ffffff', '#f6e060', '#f090b0', '#b0a0f0'][i % 4]); b.px(x, y + 1, '#4e7e2c'); }
      sides(b, (x) => { b.tree(x, H + 2, 16, '#5a3c22', '#2e6a2c', '#3e8a34', '#5aa844'); });
    },
    pueblo(b) {
      ART.campo(b);
      const r = b.r;
      // casitas en el horizonte
      for (let x = 70; x < 260; x += 26 + r() * 16) {
        const w = 14 + (r() * 8 | 0); const h = 8 + (r() * 5 | 0); const y = HZ + 3;
        b.rect(x, y - h, w, h, '#d8c098'); b.rect(x + w - 3, y - h, 3, h, '#b89c70');
        for (let i = 0; i < 6; i++) b.rect(x - 2 + i, y - h - i, w + 4 - i * 2, 1, i < 2 ? '#7a3a28' : '#9a4a30');
        b.rect(x + 3, y - h + 3, 2, 2, '#ffd880'); if (w > 17) b.rect(x + w - 7, y - h + 3, 2, 2, '#ffd880');
        b.rect(x + Math.round(w / 2) - 1, y - 4, 3, 4, '#5a3a22');
      }
    },
    cueva(b) {
      const r = b.r;
      b.sky(0, HZ + 4, ['#141010', '#1e1814', '#28201a', '#30271f']);
      // la boca del túnel al fondo, más oscura
      for (let y = 18; y < HZ + 4; y++) { const t = (y - 18) / (HZ - 14); const half = Math.round(70 * Math.sqrt(Math.min(1, t * 1.6))); b.rect(W / 2 - half, y, half * 2, 1, '#0c0908'); }
      b.glow(W / 2, HZ - 4, 60, 'rgba(90,60,40,1)', 0.35);
      // rocas de la pared
      for (let i = 0; i < 40; i++) {
        const x = r() * W; const y = 8 + r() * (HZ - 4); if (Math.abs(x - W / 2) < 60 && y > 24) continue;
        b.rock(x, y, 10 + r() * 22, 6 + r() * 12, ['#342a22', '#3a3026', '#2e251e'][i % 3], '#4a3e32', '#221a14');
      }
      // estalactitas
      for (let x = 0; x < W; x += 5 + r() * 9) { const h = 6 + r() * 24; for (let i = 0; i < h; i++) { const w = Math.round((1 - i / h) * 3); b.rect(x - w, i, w * 2 + 1, 1, '#241c16'); if (w > 0) b.px(x - w, i, '#3e3228'); } b.px(x, h, '#5a4c3e'); }
      b.rect(0, 0, W, 3, '#100c0a');
      // cristales que brillan
      for (let i = 0; i < 7; i++) {
        const x = 16 + r() * (W - 32); const y = HZ + 3 + r() * 5; const c = i % 2 ? ['#5ad0e0', '#a8f0f8'] : ['#9a6ae0', '#d0b0ff'];
        b.glow(x, y - 4, 16, c[0], 0.4);
        for (let k = 0; k < 9; k++) b.rect(x - (k > 2 ? 1 : 0), y - 9 + k, k > 2 ? 3 : 1, 1, k < 3 ? c[1] : c[0]);
        b.rect(x + 2, y - 5, 2, 5, c[0]); b.px(x + 2, y - 6, c[1]);
      }
      b.ground(HZ + 4, { far: '#2a231c', base: '#3a3026', dark: '#2a221a', light: '#4e4234', near: '#30281f' }, { specks: 320 });
      for (let i = 0; i < 12; i++) b.rock(r() * W, HZ + 10 + r() * 44, 5 + r() * 9, 3 + r() * 4, '#4a3e30', '#5e5040', '#241c14');
      // estalagmitas grandes y antorchas a los costados
      sides(b, (x, s) => {
        const tx = W / 2 + s * 104; b.glow(tx, HZ - 8, 50, 'rgba(255,150,60,1)', 0.4);
        b.rect(tx - 1, HZ - 6, 3, 10, '#5a3a20'); b.flame(tx, HZ - 6, 7, ['#fff0a0', '#ffb040', '#e05a20']);
        for (let k = 0; k < 3; k++) { const sx = x - 12 + k * 12; const h = 46 + r() * 50; for (let i = 0; i < h; i++) { const w = Math.round((i / h) * 7) + 1; b.rect(sx - w, H - h + i, w * 2 + 1, 1, '#1a140f'); b.rect(sx - w, H - h + i, 1, 1, '#3a2e24'); } }
      });
    },
    cripta(b) {
      const r = b.r;
      b.rect(0, 0, W, H, '#1a1b20');
      // pared de ladrillos
      for (let y = 0; y < HZ + 4; y += 5) for (let x = (y / 5 % 2) * 6 - 6; x < W; x += 12) {
        const c = ['#33363e', '#2e3138', '#383b44'][(r() * 3) | 0];
        b.rect(x + 1, y + 1, 11, 4, c); b.rect(x + 1, y + 1, 11, 1, '#454852');
      }
      // arcos (nichos) con calaveras
      for (let k = 0; k < 4; k++) {
        const ax = 40 + k * 80; const aw = 22; const ah = 30; const ay = HZ - 2;
        for (let y = 0; y < ah; y++) { const half = y < 10 ? Math.round(Math.sqrt(1 - Math.pow((10 - y) / 10, 2)) * aw / 2) : aw / 2; b.rect(ax - half, ay - ah + y, half * 2, 1, '#0e0f12'); }
        b.rect(ax - aw / 2 - 2, ay - ah + 10, 2, ah - 10, '#4a4d56'); b.rect(ax + aw / 2, ay - ah + 10, 2, ah - 10, '#4a4d56');
        for (let i = 0; i < 3; i++) { const sx = ax - 6 + i * 6; b.rect(sx - 1, ay - 5, 4, 3, '#cfc8b0'); b.px(sx, ay - 4, '#14140f'); b.px(sx + 2, ay - 4, '#14140f'); }
      }
      // telarañas en las esquinas
      for (let i = 0; i < 16; i++) { b.px(i, i * 0.8, '#8a8c96'); b.px(i * 1.4, 2, '#6a6c76'); b.px(W - 1 - i, i * 0.8, '#8a8c96'); }
      // piso de baldosas
      b.ground(HZ + 4, { far: '#2a2c32', base: '#32353c', dark: '#24262c', light: '#40444c' }, { specks: 120 });
      for (let y = HZ + 8, k = 0; y < H; y += 5 + k++ * 1.6) b.rect(0, y, W, 1, '#1e2026');
      for (let x = -200; x < W + 200; x += 24) for (let y = HZ + 4; y < H; y += 2) b.px(W / 2 + (x - W / 2) * (0.4 + (y - HZ) / 54), y, '#1e2026');
      b.glow(W / 2, HZ + 24, 70, 'rgba(110,220,150,1)', 0.12);
      sides(b, (x, s) => {
        const tx = W / 2 + s * 120; b.glow(tx, HZ - 22, 40, 'rgba(255,170,70,1)', 0.4);
        b.rect(tx - 2, HZ - 20, 5, 2, '#5a5048'); b.flame(tx, HZ - 20, 7, ['#fff0a0', '#ffb040', '#e05a20']);
        b.rect(x - 9, 0, 18, H, '#24262c'); b.rect(x - 9, 0, 2, H, '#3a3d46'); b.rect(x - 11, HZ - 4, 22, 4, '#3a3d46');
      });
    },
    noche(b) {
      const r = b.r;
      b.sky(0, HZ, ['#0c0e1e', '#151a30', '#1e2640', '#2c3450']);
      b.stars(70, 55, ['#e8ecff', '#9aa4d0', '#ffffff']);
      b.moon(250, 22, 10, '#eeecdc', '#c8c4b0', 'rgba(220,220,255,1)');
      // iglesia/castillo lejos
      const cx = 80; b.rect(cx, HZ - 26, 10, 26, '#141624'); for (let i = 0; i < 8; i++) b.rect(cx + 5 - i * 0.7, HZ - 34 + i, i * 1.4 + 1, 1, '#141624');
      b.rect(cx + 10, HZ - 14, 26, 14, '#141624'); b.rect(cx + 36, HZ - 22, 8, 22, '#141624'); b.px(cx + 4, HZ - 18, '#ffd070'); b.px(cx + 5, HZ - 18, '#ffd070'); b.px(cx + 20, HZ - 9, '#ffd070');
      b.ridge(HZ - 2, 6, 4, '#181c22');
      b.ctx.globalAlpha = 0.4; b.dither(0, HZ - 4, W, 8, '#6a7090', true); b.ctx.globalAlpha = 1;
      b.ground(HZ + 3, { far: '#1a2018', base: '#222a1e', dark: '#161c14', light: '#303a28', near: '#1a2016' });
      // reja y tumbas
      for (let x = 0; x < W; x += 4) { b.rect(x, HZ - 3, 1, 8, '#0a0b10'); b.px(x, HZ - 4, '#0a0b10'); }
      b.rect(0, HZ, W, 1, '#0a0b10');
      for (let i = 0; i < 12; i++) {
        const x = 10 + r() * (W - 20); const y = HZ + 8 + r() * 30; const big = y > HZ + 24;
        if (Math.abs(x - W / 2) < 40) continue;
        const h = big ? 9 : 6; const w = big ? 7 : 5;
        if (r() < 0.4) { b.rect(x, y - h, 2, h, '#5a5e66'); b.rect(x - 2, y - h + 2, 6, 2, '#5a5e66'); }
        else { b.rect(x, y - h + 1, w, h - 1, '#5a5e66'); b.rect(x + 1, y - h, w - 2, 1, '#5a5e66'); b.rect(x, y - h + 1, 1, h - 1, '#70747c'); b.rect(x + 1, y - h + 3, w - 2, 1, '#44484e'); }
      }
      b.tufts(HZ + 6, H, 70, '#2e3a26');
      b.ctx.globalAlpha = 0.25; b.dither(0, H - 26, W, 26, '#8a90b0', true); b.ctx.globalAlpha = 1;
      sides(b, (x, s) => { b.deadTree(x, H, 86, '#06070c', -s); b.rect(x - 3, H - 86, 7, 86, '#06070c'); });
    },
    pantano(b) {
      const r = b.r;
      b.sky(0, HZ, ['#3a4430', '#4e5a3a', '#6a7048', '#88885a']);
      b.glow(200, 30, 50, 'rgba(230,230,170,1)', 0.25);
      b.ridge(HZ - 4, 10, 4, '#3a4430');
      for (let x = 10; x < W; x += 22 + r() * 20) b.deadTree(x, HZ + 2, 16 + r() * 10, '#2a3022', r() < 0.5 ? 1 : -1);
      b.ctx.globalAlpha = 0.45; b.dither(0, HZ - 8, W, 12, '#a8b088', true); b.ctx.globalAlpha = 1;
      b.ground(HZ + 3, { far: '#3a4228', base: '#46502e', dark: '#343c22', light: '#5a6638', near: '#3c4628' });
      // charcos con reflejo
      for (let i = 0; i < 6; i++) {
        const x = r() * W; const y = HZ + 8 + i * 8 + r() * 4; const w = 20 + (y - HZ) * 0.9;
        for (let k = 0; k < 3 + (y - HZ) / 12; k++) b.rect(x - w / 2 + k * 2, y + k, w - k * 4, 1, '#2a3a32');
        b.rect(x - w / 4, y + 1, w / 3, 1, '#7a8a78');
        if (r() < 0.6) { b.rect(x + 2, y + 1, 3, 1, '#5a8a3a'); b.px(x + 3, y, '#6aa04a'); }
      }
      for (let x = 0; x < W; x += 3 + r() * 6) { if (Math.abs(x - W / 2) < 50) continue; const h = 4 + r() * 12; const by = HZ + 10 + r() * 40; b.rect(x, by - h, 1, h, '#5a6a32'); if (r() < 0.5) b.rect(x, by - h, 1, 3, '#6a4a28'); }
      for (let i = 0; i < 12; i++) { const x = r() * W; const y = 30 + r() * 70; b.glow(x, y, 4, 'rgba(200,255,120,1)', 0.5); b.px(x, y, '#e8ffb0'); }
      sides(b, (x, s) => {
        b.deadTree(x, H, 80, '#1a1e14', -s); b.rect(x - 3, H - 80, 7, 80, '#1a1e14');
        for (let i = 0; i < 14; i++) b.rect(x - 14 + r() * 28, H - 80 + r() * 40, 1, 6 + r() * 14, '#4a5a2a');
      });
    },
    costa(b) {
      const r = b.r;
      b.sky(0, HZ - 16, ['#4a9ad8', '#6ab0e2', '#8ec6ea', '#b8dcf0']);
      b.disc(70, 18, 8, '#fff6c0'); b.glow(70, 18, 30, 'rgba(255,240,180,1)', 0.45);
      b.cloud(150, 14, 30, '#ffffff', '#dceaf4'); b.cloud(250, 26, 22, '#ffffff');
      // mar
      b.sky(HZ - 16, HZ + 6, ['#2a78a8', '#3086b4', '#3a92bc']);
      for (let i = 0; i < 70; i++) { const y = HZ - 15 + r() * 20; b.rect(r() * W, y, 2 + r() * 4, 1, r() < 0.6 ? '#7ec4e0' : '#1e6696'); }
      // barco
      const sx = 200; b.rect(sx, HZ - 19, 18, 3, '#4a2e1c'); b.rect(sx + 2, HZ - 16, 14, 1, '#3a2214'); b.rect(sx + 8, HZ - 34, 1, 15, '#3a2214');
      for (let i = 0; i < 12; i++) b.rect(sx + 9, HZ - 33 + i, Math.round(7 * Math.sin((i / 12) * Math.PI)), 1, '#f0ece0');
      // espuma y arena
      for (let x = 0; x < W; x++) { const y = HZ + 5 + Math.round(Math.sin(x / 9) * 1.5); b.rect(x, y, 1, 2, '#e8f4f8'); b.rect(x, y + 2, 1, H, '#e4cc94'); }
      b.ground(HZ + 9, { far: '#dcc28a', base: '#e4cc94', dark: '#c8ac72', light: '#f2e0b0', near: '#d8be86' }, { specks: 200 });
      for (let i = 0; i < 7; i++) { const x = r() * W; const y = HZ + 14 + r() * 40; b.rect(x, y, 3, 1, '#f4ece0'); b.px(x + 1, y - 1, '#e8a090'); }
      sides(b, (x, s) => {
        // palmera
        let px = x; for (let y = H; y > H - 72; y -= 1) { px -= s * 0.12; b.rect(px - 2, y, 5, 1, (y % 5) ? '#8a6038' : '#6a4628'); }
        const top = H - 72; for (const [dx, dy] of [[-1, 0.5], [1, 0.5], [-1, -0.2], [1, -0.2], [0.4, 1]]) { for (let i = 0; i < 18; i++) { const xx = px + dx * i; const yy = top + dy * i + (i * i) / 30; b.rect(xx - 1, yy, 3, 2, i % 3 ? '#2e8a3a' : '#3aa448'); } }
        b.disc(px, top + 2, 2, '#6a4a28');
      });
    },
    abismo(b) {
      const r = b.r;
      b.sky(0, H, ['#1e6a96', '#18587e', '#124668', '#0e3854', '#0a2a40', '#08202e']);
      b.ctx.globalAlpha = 0.14;
      for (let k = 0; k < 5; k++) { const x0 = 40 + k * 60 + r() * 20; for (let y = 0; y < H; y++) b.rect(x0 + y * 0.25 - y * k * 0.04, y, 7 + y * 0.06, 1, '#bfe8ff'); }
      b.ctx.globalAlpha = 1;
      b.ridge(HZ - 6, 14, 4, '#0c2c40');
      b.ground(HZ + 2, { far: '#3a5a5e', base: '#6a7a64', dark: '#56664e', light: '#8e9a7a', near: '#4e5e52' }, { specks: 220 });
      for (let i = 0; i < 8; i++) b.rock(r() * W, HZ + 8 + r() * 40, 6 + r() * 8, 3 + r() * 3, '#3a4644', '#4e5c58', '#26302e');
      // corales
      for (let i = 0; i < 9; i++) {
        const x = r() * W; if (Math.abs(x - W / 2) < 40) continue; const y = HZ + 6 + r() * 30; const c = ['#e86a6a', '#f0a050', '#c86ae0'][i % 3];
        b.rect(x, y - 8, 1, 8, c); b.rect(x - 2, y - 6, 1, 4, c); b.rect(x + 2, y - 7, 1, 5, c); b.rect(x - 2, y - 3, 5, 1, c);
      }
      // burbujas
      for (let i = 0; i < 26; i++) { const x = r() * W; const y = r() * HZ; if (r() < 0.6) b.px(x, y, '#a8dcf0'); else { b.px(x - 1, y, '#a8dcf0'); b.px(x + 1, y, '#a8dcf0'); b.px(x, y - 1, '#a8dcf0'); b.px(x, y + 1, '#a8dcf0'); } }
      sides(b, (x) => {
        for (let k = 0; k < 4; k++) { const kx = x - 10 + k * 7; const h = 60 + r() * 40; for (let y = 0; y < h; y++) b.rect(kx + Math.sin((y + k * 5) / 6) * 2, H - y, 2, 1, y % 7 ? '#2a7a4a' : '#3a9a5a'); }
      });
    },
    montana(b) {
      const r = b.r;
      b.sky(0, HZ, ['#5a8ac0', '#7aa2cc', '#9cbad6', '#c2d4e0']);
      b.cloud(40, 18, 24, '#f4f8fc'); b.cloud(230, 12, 30, '#f4f8fc', '#d4e0ea');
      b.peaks(HZ, [{ x: 50, y: 14, s: 0.9 }, { x: 140, y: 6, s: 0.8 }, { x: 250, y: 12, s: 0.85 }], '#7a8aa0', '#62708a', ['#f4f8fc', '#c8d4e2']);
      b.peaks(HZ + 2, [{ x: 0, y: 40, s: 0.9 }, { x: 100, y: 34, s: 0.75 }, { x: 200, y: 38, s: 0.8 }, { x: 300, y: 32, s: 0.9 }], '#56606e', '#464e5a', ['#e4eaf2', '#b4c0ce']);
      for (let x = -4; x < W + 6; x += 6 + r() * 6) b.pine(x, HZ + 4, 10 + r() * 8, '#2e4a3a', '#3a5c48');
      b.ground(HZ + 4, { far: '#6a6a62', base: '#7a786c', dark: '#5e5c52', light: '#9a978a', near: '#6c6a5e' }, { specks: 300 });
      for (let i = 0; i < 18; i++) { const x = r() * W; const y = HZ + 8 + r() * 46; b.rect(x, y, 4 + r() * 10, 1, '#eef2f6'); b.rect(x + 1, y + 1, 2 + r() * 6, 1, '#cfd8e2'); }
      for (let i = 0; i < 10; i++) b.rock(r() * W, HZ + 8 + r() * 44, 4 + r() * 10, 2 + r() * 4, '#5a5a54', '#7e7c72', '#3e3e3a');
      sides(b, (x, s) => { b.rock(x - 20, H + 2, 40, 34, '#4e4e4a', '#6e6c66', '#363632'); b.rect(x - 16, H - 33, 30, 3, '#eef2f6'); b.pine(x + s * 14, H - 26, 30, '#1e3428', '#2a4434'); });
    },
    desierto(b) {
      const r = b.r;
      b.sky(0, HZ, ['#d88a4a', '#e8a860', '#f0c47e', '#f6dca0']);
      b.disc(250, 16, 10, '#fff8d8'); b.glow(250, 16, 44, 'rgba(255,240,190,1)', 0.5);
      // pirámide lejos
      const px = 90; for (let i = 0; i < 26; i++) { b.rect(px - i, HZ - 26 + i, i * 2 + 1, 1, '#c89a5a'); b.rect(px, HZ - 26 + i, i + 1, 1, '#a87a44'); }
      b.ridge(HZ - 2, 10, 3, '#e0b070', '#f0cc90');
      b.ridge(HZ + 4, 8, 4, '#d8a462', '#ecc286');
      b.ground(HZ + 8, { far: '#deae6c', base: '#e6bc7a', dark: '#cc9e5e', light: '#f2d29a', near: '#dcb070' }, { specks: 160 });
      for (let y = HZ + 12; y < H; y += 6) for (let x = 0; x < W; x++) if (Math.sin(x / 8 + y) > 0.6) b.px(x, y + Math.round(Math.sin(x / 8) * 1.4), '#c89858');
      // calavera y huesos
      b.rect(120, H - 22, 5, 3, '#f0e8d8'); b.px(121, H - 21, '#5a4a3a'); b.px(123, H - 21, '#5a4a3a'); b.rect(126, H - 20, 6, 1, '#f0e8d8');
      b.ctx.globalAlpha = 0.18; for (let y = HZ - 6; y < HZ + 10; y += 2) b.rect(0, y, W, 1, '#fff4d0'); b.ctx.globalAlpha = 1;
      sides(b, (x) => {
        const cx = x; b.rect(cx - 3, H - 54, 7, 54, '#3e8a48'); b.rect(cx - 1, H - 54, 2, 52, '#58a85e');
        b.rect(cx - 11, H - 36, 8, 4, '#3e8a48'); b.rect(cx - 11, H - 48, 4, 14, '#3e8a48');
        b.rect(cx + 4, H - 30, 8, 4, '#3e8a48'); b.rect(cx + 8, H - 42, 4, 14, '#3e8a48');
        for (let y = H - 52; y < H; y += 4) b.px(cx + 3, y, '#e8f0c0');
      });
    },
    ruinas(b) {
      const r = b.r;
      b.sky(0, HZ, ['#4a4a7a', '#7a6a8a', '#b08a8a', '#d8b098']);
      b.disc(200, 40, 12, '#ffd8a0'); b.glow(200, 40, 46, 'rgba(255,200,140,1)', 0.4);
      b.ridge(HZ - 4, 12, 4, '#6a5a6a');
      // arco y columnas lejos
      const ax = 150; b.rect(ax - 22, HZ - 30, 6, 30, '#8a7e74'); b.rect(ax + 16, HZ - 30, 6, 30, '#8a7e74');
      for (let i = 0; i < 6; i++) b.rect(ax - 22 + i, HZ - 30 - i, 44 - i * 2, 1, '#8a7e74'); b.rect(ax - 16, HZ - 30, 32, 4, '#8a7e74');
      for (const [cx, h, br] of [[60, 34, 1], [86, 22, 1], [230, 38, 0], [262, 18, 1]]) {
        b.rect(cx - 3, HZ - h, 7, h, '#9a8e82'); b.rect(cx - 3, HZ - h, 2, h, '#b0a496'); b.rect(cx + 2, HZ - h, 2, h, '#7a7066');
        if (br) { b.rect(cx - 3, HZ - h - 2, 4, 2, '#9a8e82'); } else b.rect(cx - 5, HZ - h - 3, 11, 3, '#b0a496');
      }
      b.ground(HZ + 2, { far: '#6a6a50', base: '#7a7858', dark: '#62603e', light: '#949270' }, { specks: 160 });
      for (let y = HZ + 6, k = 0; y < H; y += 5 + k++) for (let x = (k % 2) * 8; x < W; x += 16 + k * 2) { b.rect(x, y, 14 + k * 2, 1, '#5e5c40'); b.rect(x, y, 1, 4 + k, '#5e5c40'); }
      b.tufts(HZ + 6, H, 90, '#5a7a3a', '#6e9444');
      for (let i = 0; i < 6; i++) b.rock(r() * W, HZ + 10 + r() * 40, 6 + r() * 8, 3 + r() * 3, '#8a8070', '#a69a88', '#5a5248');
      sides(b, (x, s) => {
        b.rect(x - 9, H - 90, 18, 90, '#8a7e72'); b.rect(x - 9, H - 90, 4, 90, '#a89c8e'); b.rect(x + 5, H - 90, 4, 90, '#6a6056');
        b.rect(x - 12, H - 96, 24, 6, '#a89c8e');
        for (let y = H - 90; y < H; y += 3) if (r() < 0.6) b.rect(x - 9 + r() * 18, y, 2, 2, r() < 0.5 ? '#3e7a34' : '#58a044');
      });
    },
    arcano(b) {
      const r = b.r;
      b.sky(0, HZ, ['#140c2a', '#24164a', '#36226a', '#4a3080']);
      b.stars(80, 60, ['#ffffff', '#c8b0ff', '#80e0ff']);
      b.ctx.globalAlpha = 0.35; b.glow(100, 30, 60, 'rgba(200,100,255,1)'); b.glow(240, 20, 50, 'rgba(80,200,255,1)'); b.ctx.globalAlpha = 1;
      // torre con ventanas
      const tx = 160; b.rect(tx - 7, HZ - 50, 14, 50, '#1e1636'); for (let i = 0; i < 14; i++) b.rect(tx - 9 + i * 0.6, HZ - 50 - i, 18 - i * 1.2, 1, '#2a1e4a');
      for (let y = HZ - 44; y < HZ - 6; y += 10) { b.rect(tx - 1, y, 2, 4, '#ffd8ff'); b.glow(tx, y + 2, 6, 'rgba(255,180,255,1)', 0.5); }
      b.ridge(HZ - 2, 8, 4, '#1a1430');
      // cristales flotando
      for (let i = 0; i < 6; i++) { const x = 30 + i * 52 + r() * 14; const y = 30 + r() * 28; const c = i % 2 ? ['#80e0ff', '#d0f8ff'] : ['#c080ff', '#f0d0ff']; b.glow(x, y, 10, c[0], 0.4); for (let k = 0; k < 8; k++) { const w = k < 4 ? k : 7 - k; b.rect(x - w / 2, y - 4 + k, w + 1, 1, k < 3 ? c[1] : c[0]); } }
      b.ground(HZ + 3, { far: '#241c3a', base: '#2c2448', dark: '#201a36', light: '#3c3260', near: '#261e3e' }, { specks: 200 });
      // círculo de runas en el piso
      for (let a = 0; a < Math.PI * 2; a += 0.02) { const x = W / 2 + Math.cos(a) * 80; const y = HZ + 26 + Math.sin(a) * 14; b.px(x, y, '#a070ff'); }
      for (let a = 0; a < Math.PI * 2; a += 0.03) { const x = W / 2 + Math.cos(a) * 66; const y = HZ + 26 + Math.sin(a) * 11; b.px(x, y, '#6a48c0'); }
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) { const x = W / 2 + Math.cos(a) * 73; const y = HZ + 26 + Math.sin(a) * 12.5; b.rect(x - 1, y, 3, 1, '#d0b0ff'); b.px(x, y - 1, '#d0b0ff'); }
      b.ctx.globalAlpha = 0.2; b.glow(W / 2, HZ + 26, 90, 'rgba(160,110,255,1)'); b.ctx.globalAlpha = 1;
      for (let i = 0; i < 24; i++) b.px(r() * W, HZ - 20 + r() * 60, r() < 0.5 ? '#e0c8ff' : '#a0f0ff');
      sides(b, (x) => { b.rect(x - 8, H - 84, 16, 84, '#1a1430'); b.rect(x - 8, H - 84, 3, 84, '#2a2048'); b.rect(x - 2, H - 98, 4, 12, '#c080ff'); b.glow(x, H - 92, 18, 'rgba(200,130,255,1)', 0.6); });
    },
    volcan(b) {
      const r = b.r;
      b.sky(0, HZ, ['#1e0c0a', '#3a1410', '#5e2014', '#8a3418']);
      // volcán echando lava
      const vx = 200; for (let i = 0; i < 44; i++) { b.rect(vx - 8 - i * 1.6, HZ - 44 + i, 16 + i * 3.2, 1, '#2a1410'); b.rect(vx + 3 + i * 0.6, HZ - 44 + i, 5 + i, 1, '#1e0e0a'); }
      b.glow(vx, HZ - 46, 30, 'rgba(255,140,40,1)', 0.7);
      for (let i = 0; i < 30; i++) { const y = HZ - 44 + i; b.px(vx - 3 + Math.sin(i / 3) * 2 - i * 0.4, y, i % 2 ? '#ff7a20' : '#ffc040'); }
      for (let i = 0; i < 14; i++) b.px(vx - 10 + r() * 20, HZ - 60 + r() * 14, r() < 0.5 ? '#ffb040' : '#ff6020');
      b.ctx.globalAlpha = 0.5; for (let i = 0; i < 6; i++) b.disc(vx - 20 + i * 10 + r() * 6, HZ - 62 - i * 2, 6, '#2a1a18'); b.ctx.globalAlpha = 1;
      b.ridge(HZ, 10, 5, '#1a0c08');
      b.ground(HZ + 3, { far: '#241410', base: '#2c1a14', dark: '#1c0e0a', light: '#3e2620', near: '#24120e' }, { specks: 220 });
      // grietas con lava
      for (let k = 0; k < 7; k++) {
        let x = r() * W; let y = HZ + 8 + r() * 44; if (Math.abs(x - W / 2) < 30) x += 60;
        b.glow(x + 8, y, 12, 'rgba(255,100,20,1)', 0.35);
        for (let i = 0; i < 16 + r() * 10; i++) { x += 1; y += r() < 0.5 ? (r() < 0.5 ? -1 : 1) : 0; b.px(x, y, i % 4 ? '#ff6a1a' : '#ffc040'); }
      }
      for (let i = 0; i < 30; i++) b.px(r() * W, r() * H, r() < 0.5 ? '#ffa040' : '#ff5a20');
      sides(b, (x) => { b.rock(x - 18, H + 2, 36, 40, '#1a0e0a', '#3a2016', '#0e0806'); b.rect(x - 14, H - 20, 26, 1, '#ff6a1a'); b.rect(x - 10, H - 12, 10, 1, '#ffb040'); });
    },
    infierno(b) {
      const r = b.r;
      b.sky(0, HZ, ['#1a0404', '#3a0808', '#5e100a', '#86200e']);
      b.peaks(HZ, [{ x: 30, y: 34, s: 2.2 }, { x: 80, y: 20, s: 2.4 }, { x: 140, y: 40, s: 2 }, { x: 200, y: 16, s: 2.4 }, { x: 260, y: 30, s: 2.2 }, { x: 310, y: 24, s: 2.4 }], '#1e0606', '#140404');
      // lago de lava
      b.sky(HZ, HZ + 12, ['#ff9a20', '#f07018', '#d04a12']);
      for (let i = 0; i < 60; i++) b.rect(r() * W, HZ + r() * 12, 2 + r() * 5, 1, r() < 0.5 ? '#ffd060' : '#a82a0c');
      b.glow(W / 2, HZ + 4, 160, 'rgba(255,120,30,1)', 0.35);
      b.ground(HZ + 12, { far: '#2a0c0a', base: '#1e0a08', dark: '#140606', light: '#3a1410', near: '#180606' }, { specks: 200 });
      for (let k = 0; k < 6; k++) { let x = r() * W; let y = HZ + 18 + r() * 34; for (let i = 0; i < 14; i++) { x += 1; y += r() < 0.4 ? (r() < 0.5 ? -1 : 1) : 0; b.px(x, y, '#ff5a14'); } }
      for (let i = 0; i < 8; i++) { const x = r() * W; if (Math.abs(x - W / 2) < 50) continue; const y = HZ + 16 + r() * 30; b.glow(x, y - 4, 10, 'rgba(255,120,30,1)', 0.5); b.flame(x, y, 7 + r() * 5, ['#fff0a0', '#ffa030', '#e0401a']); }
      for (let i = 0; i < 40; i++) b.px(r() * W, r() * H, r() < 0.5 ? '#ffb040' : '#ff4a14');
      sides(b, (x) => { for (let k = 0; k < 3; k++) { const sx = x - 14 + k * 12; const h = 40 + r() * 50; for (let i = 0; i < h; i++) b.rect(sx - (i / h) * 5, H - h + i, (i / h) * 10 + 1, 1, '#120404'); } });
    },
    sueno(b) {
      const r = b.r;
      b.sky(0, HZ, ['#2a2058', '#46347a', '#6a4a96', '#9a6aaa', '#c890b4']);
      b.stars(60, 60, ['#ffffff', '#ffd0f0', '#c0e0ff']);
      b.moon(70, 24, 14, '#fff0f8', '#e8c8e8', 'rgba(255,200,255,1)');
      // islas flotando
      for (const [ix, iy, w] of [[180, 30, 26], [262, 46, 16], [130, 52, 12]]) {
        b.rect(ix - w / 2, iy, w, 2, '#7ad0a0'); for (let i = 0; i < w / 2; i++) b.rect(ix - w / 2 + i, iy + 2 + i * 0.6, w - i * 2, 1, '#6a5a8a');
        b.rect(ix - 1, iy - 6, 2, 6, '#c8a0ff'); b.disc(ix, iy - 7, 3, '#f0a0d8');
        b.ctx.globalAlpha = 0.6; for (let i = 0; i < 6; i++) b.px(ix - w / 3 + r() * w * 0.6, iy + w / 2 + r() * 10, '#c0e0ff'); b.ctx.globalAlpha = 1;
      }
      b.ridge(HZ - 2, 10, 3, '#5a4a8a', '#8a70c0');
      b.ground(HZ + 2, { far: '#3a5a78', base: '#3e6a7a', dark: '#2e5266', light: '#5a9aa0', near: '#34586c' }, { specks: 220 });
      b.tufts(HZ + 6, H, 100, '#5ab8a8', '#90e0c8');
      for (let i = 0; i < 30; i++) { const x = r() * W; const y = HZ + 8 + r() * 50; b.px(x, y, ['#ffd0f0', '#c0e0ff', '#fff0a0'][i % 3]); }
      for (let i = 0; i < 20; i++) { const x = r() * W; const y = 10 + r() * 100; b.glow(x, y, 5, 'rgba(255,220,255,1)', 0.35); b.px(x, y, '#fff'); }
      sides(b, (x) => { for (let k = 0; k < 3; k++) { const cx = x - 10 + k * 10; const h = 30 + r() * 46; for (let i = 0; i < h; i++) { const w = i < 6 ? i * 0.6 : 3.5; b.rect(cx - w, H - h + i, w * 2 + 1, 1, i < 3 ? '#fff0ff' : k % 2 ? '#c890ff' : '#90d0ff'); } b.glow(cx, H - h, 10, 'rgba(230,190,255,1)', 0.45); } });
    },
    cielo(b) {
      const r = b.r;
      b.sky(0, HZ + 10, ['#3a86d8', '#5a9ee0', '#7ab4e8', '#9ccaee', '#c4def2']);
      b.disc(240, 20, 9, '#fffbe0'); b.glow(240, 20, 50, 'rgba(255,250,210,1)', 0.5);
      b.cloud(30, 30, 30, '#ffffff', '#dceaf6'); b.cloud(120, 18, 20, '#ffffff'); b.cloud(280, 44, 24, '#ffffff', '#dceaf6');
      // isla flotando con templo
      const ix = 170; b.rect(ix - 22, 46, 44, 3, '#6ab04a');
      for (let i = 0; i < 16; i++) b.rect(ix - 22 + i * 1.3, 49 + i, 44 - i * 2.6, 1, i % 3 ? '#8a6a4a' : '#7a5a3a');
      for (let k = -1; k <= 1; k++) b.rect(ix + k * 8 - 1, 36, 2, 10, '#f0ece0'); b.rect(ix - 12, 34, 24, 2, '#f0ece0'); for (let i = 0; i < 4; i++) b.rect(ix - 10 + i * 2, 33 - i, 20 - i * 4, 1, '#e0d8c8');
      // mar de nubes (el piso)
      for (let x = -6; x < W + 6; x += 7) b.disc(x, HZ + 6 + (r() * 3 | 0), 6 + (r() * 3 | 0), '#e8f0fa');
      b.ground(HZ + 8, { far: '#e4eef8', base: '#dce8f4', dark: '#c0d2e8', light: '#f4f8fe', near: '#c8d8ec' }, { specks: 220, long: 8 });
      for (let x = -6; x < W + 6; x += 14) b.rect(x, HZ + 20 + (r() * 30 | 0), 12, 1, '#c8d8ec');
      sides(b, (x) => { for (let k = 0; k < 5; k++) b.disc(x - 12 + k * 6, H - 6 - (k % 2) * 6, 10, k % 2 ? '#ffffff' : '#eef4fc'); });
    },
    espacio(b) {
      const r = b.r;
      b.rect(0, 0, W, H, '#06061a');
      b.ctx.globalAlpha = 0.45; b.glow(80, 30, 70, 'rgba(160,60,200,1)'); b.glow(220, 20, 60, 'rgba(40,120,220,1)'); b.ctx.globalAlpha = 1;
      b.stars(160, HZ, ['#ffffff', '#c8d0ff', '#ffe0c0', '#8090c0']);
      for (let i = 0; i < 6; i++) b.bigStar(r() * W, r() * (HZ - 10), '#ffffff');
      // planeta con anillo
      const px = 240; const py = 32; b.disc(px, py, 16, '#c8885a'); for (let y = -16; y <= 16; y += 4) b.rect(px - Math.sqrt(256 - y * y), py + y, Math.sqrt(256 - y * y) * 2, 1, '#a86a40');
      b.disc(px + 4, py + 4, 13, 'rgba(0,0,0,0)');
      for (let a = 0; a < Math.PI * 2; a += 0.015) { const x = px + Math.cos(a) * 28; const y = py + Math.sin(a) * 5; if (Math.sin(a) > 0 || Math.abs(Math.cos(a) * 28) > 16) b.px(x, y, '#e8d0a0'); }
      b.disc(60, 50, 4, '#8aa0c8'); b.px(59, 49, '#c0d0f0');
      // suelo de asteroide con cráteres
      b.ridge(HZ + 2, 6, 6, '#4a4a58', '#6a6a7a');
      b.ground(HZ + 6, { far: '#4e4e5c', base: '#5a5a68', dark: '#44444f', light: '#74748a', near: '#50505e' }, { specks: 220 });
      for (let i = 0; i < 9; i++) { const x = r() * W; const y = HZ + 10 + r() * 44; const w = 6 + (y - HZ) * 0.3; b.rect(x - w / 2, y, w, 2, '#3a3a46'); b.rect(x - w / 2, y + 2, w, 1, '#7a7a90'); }
      sides(b, (x) => { b.rock(x - 16, H + 2, 32, 26, '#3e3e4a', '#5e5e70', '#2a2a32'); });
    },
  };


  // ---------- v3.29.0: el lugar de cada jefe ----------
  // Piezas que usan varios jefes
  function bricks(b, y0, y1, cols, bw, bh) {
    bw = bw || 12; bh = bh || 5;
    for (let y = y0; y < y1; y += bh) for (let x = ((y - y0) / bh % 2) * (bw / 2) - bw; x < W; x += bw) {
      b.rect(x + 1, y + 1, bw - 1, bh - 1, cols[(b.r() * (cols.length - 1)) | 0]); b.rect(x + 1, y + 1, bw - 1, 1, cols[cols.length - 1]);
    }
  }
  function tiles(b, y0, base, line) {
    b.rect(0, y0, W, H - y0, base);
    for (let y = y0 + 3, k = 0; y < H; y += 4 + k++ * 1.6) b.rect(0, y, W, 1, line);
    for (let x = -240; x < W + 240; x += 22) for (let y = y0; y < H; y += 1) b.px(W / 2 + (x - W / 2) * (0.35 + (y - y0) / 60), y, line);
  }
  function planks(b, y0, cols) {
    for (let y = y0, k = 0; y < H; y += 3 + (k++ >> 1)) {
      b.rect(0, y, W, 4 + (k >> 1), cols[k % 2]); b.rect(0, y, W, 1, cols[2]);
      for (let x = (k * 37) % 50; x < W; x += 50 + k * 6) b.rect(x, y, 1, 3 + (k >> 1), cols[3]);
    }
  }
  function pillar(b, x, w, top, c, light, dark) {
    b.rect(x - w / 2, top, w, H - top, c); b.rect(x - w / 2, top, 2, H - top, light); b.rect(x + w / 2 - 3, top, 3, H - top, dark);
    b.rect(x - w / 2 - 3, top, w + 6, 4, light); b.rect(x - w / 2 - 3, top + 4, w + 6, 1, dark);
  }
  function gothWindow(b, x, y, w, h, glass, frame, moon) {
    for (let i = 0; i < h; i++) { const t = i < w / 2 ? Math.sqrt(1 - Math.pow((w / 2 - i) / (w / 2), 2)) : 1; const half = Math.round((w / 2) * t); b.rect(x - half - 2, y + i, half * 2 + 4, 1, frame); b.rect(x - half, y + i, half * 2, 1, glass); }
    if (moon) { b.glow(x, y + h * 0.4, w * 0.8, moon[1], 0.7); b.disc(x, y + h * 0.4, Math.round(w * 0.22), moon[0]); }
    b.rect(x - 1, y + 2, 2, h - 2, frame); b.rect(x - w / 2, y + Math.round(h * 0.55), w, 2, frame);
  }
  function bones(b, n, y0) {
    const r = b.r;
    for (let i = 0; i < n; i++) {
      const x = r() * W; const y = y0 + r() * (H - y0 - 6); if (Math.abs(x - W / 2) < 30) continue;
      if (r() < 0.3) { b.rect(x - 1, y - 3, 5, 3, '#e8e0c8'); b.px(x, y - 2, '#2a2418'); b.px(x + 2, y - 2, '#2a2418'); }
      else { b.rect(x, y, 6, 1, '#d8d0b8'); b.px(x - 1, y - 1, '#d8d0b8'); b.px(x + 6, y + 1, '#d8d0b8'); }
    }
  }
  function stormSky(b, cols, cloud) {
    const r = b.r;
    b.sky(0, HZ - 14, cols);
    for (let k = 0; k < 9; k++) { const x = r() * W; const y = 4 + r() * 26; for (let i = 0; i < 6; i++) b.disc(x + i * 7, y + (i % 2) * 2, 6 + (r() * 3 | 0), cloud[k % 2]); }
  }
  function sea(b, y0, y1, cols, foam) {
    const r = b.r;
    b.sky(y0, y1, cols);
    for (let i = 0; i < 140; i++) { const y = y0 + Math.pow(r(), 0.8) * (y1 - y0); const w = 2 + (y - y0) * 0.25 + r() * 3; const x = r() * W; b.rect(x, y, w, 1, foam[0]); if (r() < 0.4) b.rect(x + 1, y - 1, w - 2, 1, foam[1]); }
  }

  // ---------- v3.38: las tierras de las grietas ----------
  function fern(b, x, by, h, dark, light) {
    for (let k = -2; k <= 2; k++) {
      let px = x; let py = by;
      for (let i = 0; i < h; i++) { px += k * 0.32 * (1 - i / h) * 2; py -= 1; b.px(px, py, dark); if (i > 3 && i % 3 === 0) { b.px(px - 1, py + 1, light); b.px(px + 1, py + 1, light); } }
    }
  }
  function volcano(b, cx, top, hw, c, lava) {
    for (let x = -hw; x <= hw; x++) { const y = Math.round(top + Math.abs(x) * (HZ - top) / hw); b.rect(cx + x, y, 1, HZ + 4 - y, c); }
    b.rect(cx - 4, top, 9, 2, lava); b.glow(cx, top - 2, 16, 'rgba(255,120,40,1)', 0.45);
    for (let i = 0; i < 12; i++) b.px(cx - 3 + b.r() * 6 + i * 0.4, top + 2 + i * 2, lava);
  }
  function building(b, x, w, h, c, lit, dark) {
    b.rect(x, HZ + 4 - h, w, h, c);
    for (let y = HZ - h + 8; y < HZ - 2; y += 6) for (let xx = x + 3; xx < x + w - 3; xx += 5) if (b.r() < 0.18) b.rect(xx, y, 2, 2, lit); else if (b.r() < 0.4) b.rect(xx, y, 2, 2, dark);
    if (b.r() < 0.6) { b.rect(x + w - 6, HZ + 4 - h - 4, 3, 4, c); }
  }
  ART.selva = (b) => {
    const r = b.r;
    b.sky(0, HZ, ['#d8a860', '#e8c078', '#f0d498', '#e8dca8']);
    b.disc(70, 22, 6, '#fff0c0'); b.disc(96, 14, 3, '#f8e8d0');
    volcano(b, 230, 22, 70, '#7a6a5a', '#ff7a20');
    b.ctx.globalAlpha = 0.4; for (let i = 0; i < 30; i++) b.disc(226 + i * 0.6 + r() * 6, 18 - i * 0.9, 3 + (i / 8 | 0), '#8a8078'); b.ctx.globalAlpha = 1;
    b.ridge(HZ - 6, 14, 5, '#5a7a3a', '#6a8a48');
    for (let x = -4; x < W + 6; x += 9 + r() * 7) fern(b, x, HZ + 4, 14 + r() * 10, '#2e5a24', '#4a7a32');
    // un braquiosaurio lejos
    const bx = 120; b.rect(bx, HZ - 12, 26, 8, '#4a5a48'); b.rect(bx + 2, HZ - 4, 3, 6, '#4a5a48'); b.rect(bx + 20, HZ - 4, 3, 6, '#4a5a48');
    for (let i = 0; i < 18; i++) b.rect(bx + 2 - i * 0.4, HZ - 12 - i, 3, 2, '#4a5a48'); b.rect(bx - 7, HZ - 31, 6, 3, '#4a5a48'); b.rect(bx + 26, HZ - 10, 10, 2, '#4a5a48');
    b.ground(HZ + 4, { far: '#5a6a2a', base: '#6a7a34', dark: '#4e5e24', light: '#8a9a48', near: '#4a5a22' });
    for (let i = 0; i < 4; i++) { const x = 40 + r() * (W - 80); if (Math.abs(x - W / 2) < 40) continue; b.ctx.globalAlpha = 0.85; for (let y = 0; y < 5; y++) b.rect(x - 8 + y, HZ + 20 + r() * 30 + y, 16 - y * 2, 1, '#2a2418'); b.ctx.globalAlpha = 1; }
    b.tufts(HZ + 6, H, 110, '#4a7a2a', '#6a9a3a');
    sides(b, (x) => { for (let k = 0; k < 3; k++) fern(b, x + k * 8 - 8, H + 2, 60 + r() * 20, '#1a3a14', '#2e5a22'); });
  };
  ART['ciudad-maquinas'] = (b) => {
    const r = b.r;
    b.sky(0, HZ, ['#2a2e36', '#3a3e46', '#4a4c50', '#5a5654']);
    for (let x = -4; x < W; x += 20 + r() * 18) building(b, x, 16 + r() * 12, 20 + r() * 30, '#3a3e46', '#ff6050', '#2a2e36');
    for (let x = -10; x < W; x += 30 + r() * 26) building(b, x, 22 + r() * 16, 34 + r() * 36, '#22262e', '#ffd060', '#181a20');
    // drones con luz roja en el cielo
    for (let i = 0; i < 4; i++) { const x = 30 + r() * (W - 60); const y = 8 + r() * 26; b.rect(x - 2, y, 5, 2, '#14161a'); b.px(x, y + 2, '#ff3030'); b.glow(x, y + 2, 5, 'rgba(255,40,40,1)', 0.6); }
    b.ground(HZ + 4, { far: '#3a3a3c', base: '#4a4a4c', dark: '#323234', light: '#5e5e60', near: '#38383a' });
    for (let y = HZ + 10; y < H; y += 9) b.rect(W / 2 - 1, y, 2, 4, '#c8b040');
    for (let i = 0; i < 40; i++) b.px(r() * W, HZ + 6 + r() * 50, r() < 0.5 ? '#2a2a2c' : '#6a6a6c');
    sides(b, (x, sd) => { b.rect(x - 10, H - 70, 20, 70, '#14161a'); b.rect(x - 14, H - 74, 28, 6, '#1e2026'); b.rect(x - sd * 6, H - 60, 3, 3, '#ff4030'); b.glow(x - sd * 6, H - 59, 6, 'rgba(255,60,40,1)', 0.5); });
  };
  ART.fabrica = (b) => {
    const r = b.r;
    b.rect(0, 0, W, HZ + 6, '#2a2a30');
    for (let y = 0; y < HZ; y += 12) b.rect(0, y, W, 1, '#22222a');
    for (let x = 0; x < W; x += 40) { b.rect(x, 0, 4, HZ + 6, '#3a3a44'); b.rect(x + 1, 0, 1, HZ + 6, '#4a4a56'); }
    // cinta con piezas
    b.rect(0, HZ - 14, W, 6, '#1a1a1e'); b.rect(0, HZ - 14, W, 1, '#4a4a52');
    for (let x = 6; x < W; x += 22) { b.rect(x, HZ - 22, 10, 8, '#6a7280'); b.px(x + 3, HZ - 19, '#ff4030'); }
    // brazos robot colgando
    for (const x of [70, 160, 250]) { b.rect(x, 0, 3, 20, '#5a5a62'); b.rect(x - 6, 20, 14, 3, '#6a6a72'); b.rect(x - 6, 23, 3, 6, '#5a5a62'); b.rect(x + 5, 23, 3, 6, '#5a5a62'); }
    for (let i = 0; i < 14; i++) { const x = r() * W; const y = HZ - 16 - r() * 10; b.px(x, y, '#ffd060'); b.px(x + 1, y + 1, '#ff9030'); }
    b.rect(0, HZ + 6, W, H, '#34343a');
    for (let y = HZ + 8, k = 0; y < H; y += 3 + (k++ >> 1)) b.rect(0, y, W, 1, '#2a2a30');
    for (let i = 0; i < 10; i++) { const x = r() * W; if (Math.abs(x - W / 2) < 40) continue; b.rect(x, HZ + 12 + r() * 40, 2, 2, '#c8a030'); }
    b.ctx.globalAlpha = 0.12; b.glow(W / 2, HZ - 10, 120, 'rgba(255,150,60,1)'); b.ctx.globalAlpha = 1;
    sides(b, (x) => { b.rect(x - 12, H - 90, 24, 90, '#1e1e24'); b.rect(x - 8, H - 84, 16, 10, '#ff8030'); b.glow(x, H - 79, 14, 'rgba(255,140,40,1)', 0.6); b.rect(x - 14, H - 92, 28, 4, '#4a4a54'); });
  };
  ART.grieta = (b) => {
    const r = b.r;
    b.sky(0, H, ['#140c24', '#1e1236', '#2a1848', '#36205a', '#2a1848']);
    b.stars(70, H, ['#ffffff', '#c0a0ff', '#a0ffb0']);
    for (let i = 0; i < 90; i++) { const t = i / 90; const y = 4 + t * (HZ + 20); const w = 3 + Math.sin(t * Math.PI) * 22; b.rect(W / 2 - w / 2 + Math.sin(t * 9) * 3, y, w, 1, i % 2 ? '#c090ff' : '#e0c8ff'); }
    b.glow(W / 2, HZ / 2 + 10, 70, 'rgba(200,140,255,1)', 0.6);
    b.ground(HZ + 6, { far: '#2a2040', base: '#342a50', dark: '#241a3a', light: '#4a3a6a', near: '#2a2040' });
  };

  const BOSS = {
    rey_goblin(b) {
      const r = b.r;
      ART.cueva(b);
      // montañas de chatarra
      for (let k = 0; k < 2; k++) {
        const cx = k ? W - 60 : 60; const hw = 56; const top = HZ - 18;
        for (let x = -hw; x <= hw; x++) { const y = Math.round(top + Math.pow(Math.abs(x) / hw, 1.6) * 24); b.rect(cx + x, y, 1, HZ + 6 - y, '#3e3022'); }
        for (let i = 0; i < 30; i++) {
          const x = cx - hw * 0.8 + r() * hw * 1.6; const y = top + 4 + Math.pow(Math.abs(x - cx) / hw, 1.6) * 22 + r() * 6; const t = (r() * 4) | 0;
          if (t === 0) { b.disc(x, y, 3, '#8a7a5a'); b.disc(x, y, 1, '#5a4a30'); }
          else if (t === 1) { b.rect(x - 3, y, 7, 2, '#9a8058'); b.rect(x - 2, y + 2, 5, 1, '#6a5638'); }
          else if (t === 2) { b.rect(x, y - 4, 1, 6, '#a8a090'); b.px(x, y - 5, '#d0c8b0'); }
          else { b.disc(x, y, 2, '#c89a3a'); b.px(x - 1, y - 1, '#f0d070'); }
        }
      }
      // estandartes del rey
      for (const x of [118, 202]) { b.rect(x, 8, 1, 30, '#4a3a26'); b.rect(x + 1, 10, 12, 18, '#5a7a2a'); for (let i = 0; i < 4; i++) b.rect(x + 1 + i * 3, 28, 2, 2 + (i % 2), '#5a7a2a'); b.rect(x + 5, 15, 4, 4, '#c8a040'); }
      bones(b, 12, HZ + 10);
    },
    reina_arana(b) {
      const r = b.r;
      b.sky(0, HZ + 4, ['#0a080c', '#100e14', '#16121a', '#1c1820']);
      for (let i = 0; i < 36; i++) { const x = r() * W; const y = 6 + r() * (HZ - 6); b.rock(x, y, 12 + r() * 20, 6 + r() * 10, ['#1e1a22', '#221e26'][i % 2], '#2e2834', '#141016'); }
      for (let x = 0; x < W; x += 5 + r() * 8) { const h = 6 + r() * 26; for (let i = 0; i < h; i++) { const w = Math.round((1 - i / h) * 3); b.rect(x - w, i, w * 2 + 1, 1, '#18141c'); } }
      // capullos colgando
      for (let i = 0; i < 6; i++) { const x = 20 + i * 56 + r() * 14; const y = 18 + r() * 24; b.rect(x, 0, 1, y, '#8a8a96'); for (let k = 0; k < 9; k++) b.rect(x - (k < 2 || k > 6 ? 1 : 2), y + k, k < 2 || k > 6 ? 3 : 5, 1, k % 3 ? '#cfccd8' : '#a8a4b4'); }
      b.glow(W / 2, HZ + 10, 120, 'rgba(110,200,110,1)', 0.15);
      b.ground(HZ + 4, { far: '#1a181c', base: '#221e22', dark: '#161216', light: '#2e2a30', near: '#1a161a' }, { specks: 260 });
      // telas en el piso
      for (let k = 0; k < 5; k++) { const x = 20 + k * 70 + r() * 20; const y = HZ + 14 + r() * 36; for (let a = 0; a < Math.PI; a += 0.25) { for (let d = 0; d < 14; d += 2) b.px(x + Math.cos(a) * d * 1.6, y - Math.sin(a) * d * 0.5, '#5a5864'); } }
      bones(b, 16, HZ + 8);
      sides(b, (x) => { for (let i = 0; i < 30; i++) b.px(x - 14 + r() * 28, H - r() * 90, '#cfccd8'); b.rock(x - 18, H + 2, 36, 50, '#18141c', '#262030', '#0c0a0e'); });
    },
    ent_anciano(b) {
      const r = b.r;
      ART.bosque(b);
      // troncos enormes con raíces a los costados
      sides(b, (x, s) => {
        const tx = x + s * 4; b.rect(tx - 16, 0, 32, H, '#3a2a1a'); b.rect(tx - 16, 0, 6, H, '#56402a'); b.rect(tx + 10, 0, 6, H, '#261a10');
        for (let y = 4; y < H; y += 7) b.rect(tx - 12 + (y * 7) % 20, y, 6, 1, '#2a1c10');
        for (let k = 0; k < 3; k++) { let rx = tx - s * 14; let ry = H - 8 - k * 6; for (let i = 0; i < 30; i++) { rx -= s; if (i % 3 === 0) ry += 1; b.rect(rx, ry, 1, 3 - (i / 15 | 0), '#3a2a1a'); } }
        for (let i = 0; i < 40; i++) b.px(tx - 16 + r() * 32, r() * H, r() < 0.5 ? '#4a7a2e' : '#62963a');
      });
      b.rect(0, 0, W, 6, '#16301a'); for (let x = 0; x < W; x += 4) b.disc(x, 6 + (r() * 4 | 0), 4, r() < 0.5 ? '#1a3a20' : '#22482a');
      for (let i = 0; i < 10; i++) { const x = r() * W; const y = HZ + 10 + r() * 46; if (Math.abs(x - W / 2) < 30) continue; b.rect(x, y - 2, 1, 2, '#e8e0c8'); b.rect(x - 2, y - 4, 5, 2, i % 2 ? '#c84a3a' : '#e0a040'); b.px(x - 1, y - 4, '#fff'); }
    },
    leviatan(b) {
      const r = b.r;
      stormSky(b, ['#1a2230', '#232e3e', '#2e3c4e', '#3a4c5e'], ['#141a24', '#1c2430']);
      sea(b, HZ - 14, HZ + 18, ['#1a3a54', '#16324a', '#122a40', '#0e2236'], ['#5a8aa8', '#a8d0e8']);
      // olas grandes con espuma
      for (let k = 0; k < 3; k++) { const y0 = HZ - 8 + k * 8; for (let x = 0; x < W; x++) { const h = Math.max(0, Math.sin((x + k * 40) / (14 + k * 4)) * (3 + k)); b.rect(x, y0 - h, 1, h + 1, '#1e4662'); if (h > 2 + k * 0.8) b.px(x, y0 - h, '#d8eef8'); } }
      planks(b, HZ + 18, ['#5a3e26', '#4e3420', '#6e5034', '#2e1e10']);
      b.rect(0, HZ + 16, W, 3, '#3a2616'); for (let x = 4; x < W; x += 24) b.rect(x, HZ + 8, 3, 10, '#4a321e');
      b.rect(0, HZ + 8, W, 2, '#6a4a2e');
      sides(b, (x) => { b.rect(x - 2, 0, 5, H, '#3a2616'); b.rect(x - 1, 0, 1, H, '#5a3e26'); for (let i = 0; i < 8; i++) b.rect(x - 20 + i * 6, 6 + i * 10, 1, 12, '#8a7a5a'); });
    },
    kraken(b) { BOSS.leviatan(b); b.ctx.globalAlpha = 0.35; b.rect(0, 0, W, H, '#1a1030'); b.ctx.globalAlpha = 1; },
    kyubi(b) {
      const r = b.r;
      b.sky(0, HZ, ['#120e2a', '#1e1640', '#2e2056', '#44306a']);
      b.stars(60, 50, ['#ffffff', '#c8c0ff']);
      b.moon(220, 24, 14, '#fff4e0', '#e8d8c0', 'rgba(255,200,160,1)');
      b.ridge(HZ - 6, 14, 4, '#241a3a');
      // torii
      const tx = W / 2; b.rect(tx - 44, HZ - 46, 88, 4, '#c8302a'); b.rect(tx - 48, HZ - 48, 96, 2, '#1a0a0a'); b.rect(tx - 36, HZ - 38, 72, 3, '#a82822');
      b.rect(tx - 32, HZ - 44, 5, 50, '#b82a24'); b.rect(tx + 27, HZ - 44, 5, 50, '#b82a24'); b.rect(tx - 32, HZ - 44, 1, 50, '#e05040'); b.rect(tx + 27, HZ - 44, 1, 50, '#e05040'); b.rect(tx - 3, HZ - 42, 6, 4, '#e8c060');
      b.ground(HZ + 4, { far: '#2a2236', base: '#30283c', dark: '#241c2e', light: '#3e344c', near: '#2a2234' }, { specks: 160 });
      // camino de piedras
      for (let y = HZ + 6, k = 0; y < H; y += 4 + k++) { const w = 14 + (y - HZ) * 1.2; b.rect(W / 2 - w / 2, y, w, 3 + (k >> 1), '#5a5266'); b.rect(W / 2 - w / 2, y, w, 1, '#7a7288'); }
      // faroles de piedra
      for (const s of [-1, 1]) { const lx = W / 2 + s * 74; b.rect(lx - 2, HZ - 4, 4, 14, '#6a6478'); b.rect(lx - 5, HZ - 10, 10, 6, '#7a748a'); b.rect(lx - 3, HZ - 9, 6, 4, '#ffc870'); b.glow(lx, HZ - 7, 16, 'rgba(255,190,110,1)', 0.6); b.rect(lx - 7, HZ - 12, 14, 2, '#5a546a'); }
      // cerezos
      sides(b, (x, s) => {
        b.rect(x - 2, H - 60, 5, 60, '#3a2028'); for (let i = 0; i < 20; i++) b.px(x - s * i * 0.8, H - 50 - i * 0.6, '#3a2028');
        for (let i = 0; i < 9; i++) b.disc(x - 20 + r() * 40, H - 70 + r() * 26, 7 + (r() * 4 | 0), i % 2 ? '#e890b0' : '#f4b0c8');
        for (let i = 0; i < 40; i++) b.px(x - 24 + r() * 48, H - 76 + r() * 34, '#ffd8e4');
      });
    },
    archimago(b) {
      const r = b.r;
      b.sky(0, HZ, ['#0e0a24', '#1a1238', '#281c52', '#3a2a6a']);
      b.stars(90, HZ - 10, ['#ffffff', '#c8b0ff', '#a0e0ff']);
      b.ctx.globalAlpha = 0.4; b.glow(70, 28, 60, 'rgba(160,90,255,1)'); b.ctx.globalAlpha = 1;
      // mar de nubes abajo (estamos muy alto)
      for (let x = -6; x < W + 6; x += 8) b.disc(x, HZ - 6 + (r() * 3 | 0), 6, '#3a3270');
      // almenas de la torre
      b.rect(0, HZ - 4, W, 10, '#4a4258'); b.rect(0, HZ - 4, W, 1, '#6a6280');
      for (let x = 0; x < W; x += 16) { b.rect(x, HZ - 10, 9, 6, '#4a4258'); b.rect(x, HZ - 10, 9, 1, '#6a6280'); }
      tiles(b, HZ + 6, '#3a3448', '#2a2436');
      for (let a = 0; a < Math.PI * 2; a += 0.02) b.px(W / 2 + Math.cos(a) * 70, HZ + 30 + Math.sin(a) * 12, '#8a60e0');
      b.ctx.globalAlpha = 0.2; b.glow(W / 2, HZ + 30, 90, 'rgba(160,110,255,1)'); b.ctx.globalAlpha = 1;
      // estantes con libros a los costados
      sides(b, (x) => {
        b.rect(x - 16, H - 90, 32, 90, '#3a2414'); b.rect(x - 16, H - 90, 32, 2, '#5a3a22');
        for (let y = H - 86; y < H - 6; y += 14) { b.rect(x - 14, y + 11, 28, 2, '#5a3a22'); for (let k = x - 14; k < x + 13; k += 3) b.rect(k, y + 1 + (r() * 3 | 0), 2, 10 - (r() * 3 | 0), ['#8a2a2a', '#2a4a8a', '#2a7a4a', '#8a6a2a', '#5a2a7a'][(r() * 5) | 0]); }
      });
    },
    lich(b) {
      const r = b.r;
      ART.noche(b);
      b.ctx.globalAlpha = 0.25; b.rect(0, 0, W, H, '#1a4a2a'); b.ctx.globalAlpha = 1;
      // mausoleo al fondo
      const mx = W / 2; b.rect(mx - 30, HZ - 30, 60, 30, '#3a3e40'); for (let i = 0; i < 12; i++) b.rect(mx - 34 + i * 2.6, HZ - 30 - i, 68 - i * 5.2, 1, '#4a4e50');
      for (const k of [-22, -8, 8, 22]) b.rect(mx + k - 2, HZ - 28, 4, 28, '#56595c');
      b.rect(mx - 6, HZ - 18, 12, 18, '#0a0c0a'); b.glow(mx, HZ - 8, 24, 'rgba(110,255,150,1)', 0.5);
      for (let i = 0; i < 16; i++) { const x = r() * W; const y = HZ + 6 + r() * 50; b.glow(x, y, 4, 'rgba(120,255,160,1)', 0.4); }
    },
    senor_vampiro(b) {
      const r = b.r;
      bricks(b, 0, HZ + 4, ['#2a1a20', '#301e24', '#26161c', '#3a2830']);
      gothWindow(b, W / 2, 6, 54, 58, '#3a1018', '#140a0e', ['#ff6a5a', 'rgba(255,60,60,1)']);
      for (const s of [-1, 1]) gothWindow(b, W / 2 + s * 92, 14, 22, 36, '#2a0e16', '#140a0e');
      // cortinas rojas
      for (const s of [-1, 1]) for (let i = 0; i < 12; i++) b.rect(W / 2 + s * (32 + i) - (s < 0 ? 1 : 0), 4, 1, 60 - Math.abs(6 - i) * 2, i % 3 ? '#8a1a22' : '#b02a30');
      tiles(b, HZ + 4, '#2a2024', '#1a1216');
      // alfombra roja al medio
      for (let y = HZ + 4; y < H; y++) { const w = 20 + (y - HZ) * 1.4; b.rect(W / 2 - w / 2, y, w, 1, '#7a1420'); b.px(W / 2 - w / 2, y, '#c8a040'); b.px(W / 2 + w / 2 - 1, y, '#c8a040'); }
      sides(b, (x) => pillar(b, x, 20, 0, '#3a2e34', '#56484e', '#221a1e'));
    },
    balrog(b) {
      const r = b.r;
      b.sky(0, HZ, ['#0c0606', '#160a08', '#22100a', '#2e160c']);
      for (let i = 0; i < 30; i++) b.rock(r() * W, 6 + r() * (HZ - 10), 14 + r() * 20, 8 + r() * 10, ['#1e1210', '#241612'][i % 2], '#3a2018', '#100806');
      // el abismo con fuego abajo
      b.sky(HZ - 4, H, ['#1a0806', '#3a1008', '#6a1e0a', '#a8360e', '#e06a1a']);
      b.glow(W / 2, H, 200, 'rgba(255,120,30,1)', 0.5);
      for (let i = 0; i < 50; i++) b.px(r() * W, HZ + r() * 50, r() < 0.5 ? '#ffb040' : '#ff6020');
      // el puente de piedra
      const y0 = HZ + 22; b.rect(0, y0, W, 14, '#3a302a'); b.rect(0, y0, W, 2, '#5a4c42'); for (let x = 0; x < W; x += 10) b.rect(x, y0 + 2, 1, 12, '#2a2220');
      b.rect(0, y0 + 14, W, 3, '#1a1210'); for (let x = 0; x < W; x += 6) b.rect(x, y0 + 17, 4, 3 + ((x * 7) % 5), '#2a1e18');
      b.rect(0, y0 + 26, W, H, 'rgba(0,0,0,0)');
      for (let y = y0 + 22; y < H; y++) b.rect(0, y, W, 1, ['#c04a12', '#d85a16', '#a83c10'][y % 3]);
    },
    tarrasca(b) {
      const r = b.r;
      ART.cueva(b);
      b.ctx.globalAlpha = 0.3; b.rect(0, 0, W, H, '#5a2a10'); b.ctx.globalAlpha = 1;
      // dientes de roca enormes arriba
      for (let x = -10; x < W + 10; x += 22 + r() * 10) { const h = 18 + r() * 20; for (let i = 0; i < h; i++) { const w = Math.round((1 - i / h) * 9); b.rect(x - w, i, w * 2 + 1, 1, '#1e140e'); b.px(x - w, i, '#3a2a1c'); } }
      for (let k = 0; k < 4; k++) { let x = 30 + k * 80; let y = HZ + 6; for (let i = 0; i < 20; i++) { y += 1; x += r() < 0.5 ? -1 : 1; b.px(x, y, '#120c08'); b.px(x + 1, y, '#120c08'); } }
    },
    cthulhu(b) {
      const r = b.r;
      b.sky(0, HZ - 10, ['#0e1a14', '#14261c', '#1c3226', '#264030']);
      b.ctx.globalAlpha = 0.4; b.glow(240, 20, 60, 'rgba(120,255,160,1)'); b.ctx.globalAlpha = 1;
      b.moon(240, 20, 9, '#c8f0b8', '#90c080');
      // ruinas hundidas, torcidas
      for (const [x, w, h, sk] of [[40, 14, 50, 0.3], [78, 10, 34, -0.2], [228, 16, 56, -0.25], [272, 10, 38, 0.35]]) { for (let i = 0; i < h; i++) b.rect(x + i * sk, HZ - h + i, w, 1, i % 9 ? '#1a3028' : '#0e1c16'); for (let i = 0; i < 6; i++) b.px(x + 3 + (r() * (w - 6)), HZ - h + 6 + r() * (h - 12), '#4ac080'); }
      sea(b, HZ - 10, HZ + 10, ['#12302a', '#0e2822', '#0a201a'], ['#2a5a48', '#4a8a6a']);
      b.ground(HZ + 10, { far: '#1e2a22', base: '#243028', dark: '#18221c', light: '#34443a', near: '#1c261e' }, { specks: 200 });
      for (let i = 0; i < 14; i++) { const x = r() * W; if (Math.abs(x - W / 2) < 40) continue; const y = HZ + 14 + r() * 40; for (let k = 0; k < 8; k++) b.px(x + Math.sin(k) * 2, y - k, '#2a6a4a'); }
      sides(b, (x, s) => { for (let k = 0; k < 2; k++) { let tx = x + k * 10 * s; for (let y = H; y > H - 70; y--) { tx += Math.sin(y / 6 + k) * 0.8; b.rect(tx - 3 + (H - y) / 30, y, 6 - (H - y) / 14, 1, '#1a3a2a'); } } });
    },
    demonio_mayor(b) {
      const r = b.r;
      ART.infierno(b);
      sides(b, (x) => { pillar(b, x, 22, 6, '#2a0c0a', '#4a1a14', '#160606'); for (let y = 20; y < H; y += 16) b.rect(x - 4, y, 8, 3, '#ff5a14'); });
      // sello en el piso
      for (let a = 0; a < Math.PI * 2; a += 0.015) b.px(W / 2 + Math.cos(a) * 60, HZ + 34 + Math.sin(a) * 10, '#ff4a14');
      for (let k = 0; k < 5; k++) { const a1 = (k * 4 * Math.PI) / 5 - Math.PI / 2; const a2 = ((k + 1) * 4 * Math.PI) / 5 - Math.PI / 2; for (let t = 0; t < 1; t += 0.01) b.px(W / 2 + (Math.cos(a1) * (1 - t) + Math.cos(a2) * t) * 60, HZ + 34 + (Math.sin(a1) * (1 - t) + Math.sin(a2) * t) * 10, '#c83010'); }
    },
    fenix_ancestral(b) {
      const r = b.r;
      b.sky(0, HZ, ['#3a1a10', '#6a2a14', '#a84a1a', '#e08a30', '#f4c060']);
      b.disc(W / 2, HZ - 6, 22, '#ffe0a0'); b.glow(W / 2, HZ - 6, 90, 'rgba(255,200,100,1)', 0.6);
      b.ridge(HZ, 8, 4, '#4a2a1a');
      // árboles de piedra
      for (let x = 10; x < W; x += 26 + r() * 20) { if (Math.abs(x - W / 2) < 30) continue; b.deadTree(x, HZ + 2, 22 + r() * 16, '#5a5250', r() < 0.5 ? 1 : -1); }
      b.ground(HZ + 3, { far: '#4a3a30', base: '#5a463a', dark: '#40322a', light: '#7a6252', near: '#4a3a30' }, { specks: 260 });
      for (let i = 0; i < 50; i++) b.px(r() * W, r() * H, r() < 0.5 ? '#a8a098' : '#ffb040');
      sides(b, (x, s) => { b.deadTree(x, H, 84, '#6a625e', -s); b.rect(x - 4, H - 84, 9, 84, '#6a625e'); b.rect(x - 4, H - 84, 2, 84, '#8a8280'); });
    },
    hidra(b) {
      const r = b.r;
      ART.pantano(b);
      b.ctx.globalAlpha = 0.3; b.rect(0, 0, W, H, '#0a2a10'); b.ctx.globalAlpha = 1;
      sea(b, HZ + 2, HZ + 16, ['#1e3a22', '#1a3420', '#162e1c'], ['#3a6a3a', '#6aa04a']);
      for (let i = 0; i < 16; i++) { const x = r() * W; const y = HZ + 3 + r() * 12; b.rect(x, y, 4, 1, '#3a8a3a'); b.px(x + 1, y - 1, '#5aa84a'); }
    },
    rey_escarcha(b) {
      const r = b.r;
      b.sky(0, HZ, ['#0e1a30', '#16284a', '#20406a', '#3a6088']);
      // aurora
      for (let k = 0; k < 3; k++) { const c = ['#40e0a0', '#40c0e0', '#a060e0'][k]; b.ctx.globalAlpha = 0.35; for (let x = 0; x < W; x++) { const y = 10 + k * 6 + Math.sin(x / 26 + k) * 8; b.rect(x, y, 1, 10 + Math.sin(x / 9) * 4, c); } b.ctx.globalAlpha = 1; }
      b.stars(50, 40, ['#ffffff', '#c0e0ff']);
      b.peaks(HZ, [{ x: 40, y: 30, s: 1.4 }, { x: 120, y: 22, s: 1.2 }, { x: 210, y: 26, s: 1.3 }, { x: 290, y: 20, s: 1.2 }], '#7aa0c8', '#5a80a8', ['#e8f4ff', '#c0d8f0']);
      b.ground(HZ + 2, { far: '#c8dcf0', base: '#dceaf8', dark: '#b0c8e0', light: '#f4faff', near: '#c4d8ec' }, { specks: 240 });
      for (let i = 0; i < 12; i++) { const x = r() * W; const y = HZ + 8 + r() * 44; b.rect(x, y, 8 + r() * 14, 1, '#a8d0ec'); }
      sides(b, (x) => { for (let k = 0; k < 4; k++) { const cx = x - 16 + k * 10; const h = 40 + r() * 60; for (let i = 0; i < h; i++) { const w = Math.round((i / h) * 6); b.rect(cx - w, H - h + i, w * 2 + 1, 1, k % 2 ? '#a8d8f8' : '#7ab8e8'); b.px(cx - w, H - h + i, '#e8f8ff'); } } });
    },
    golem_primordial(b) {
      const r = b.r;
      ART.desierto(b);
      b.ctx.globalAlpha = 0.25; b.rect(0, 0, W, H, '#8a5a2a'); b.ctx.globalAlpha = 1;
      // monolitos con glifos
      for (const [x, h] of [[70, 40], [100, 26], [222, 44], [252, 30]]) { b.rect(x - 6, HZ + 4 - h, 12, h, '#8a6a44'); b.rect(x - 6, HZ + 4 - h, 3, h, '#a8865a'); b.rect(x + 3, HZ + 4 - h, 3, h, '#6a4e30'); for (let y = HZ + 8 - h; y < HZ; y += 7) { b.rect(x - 2, y, 4, 1, '#f0a030'); b.px(x, y + 1, '#f0a030'); } }
    },
    reina_sombras(b) {
      const r = b.r;
      b.sky(0, H, ['#050408', '#08060e', '#0c0a14', '#100c1a', '#0c0a12']);
      for (let i = 0; i < 4; i++) { const x = 40 + i * 80; pillar(b, x, 12, 4, '#14101c', '#1e1828', '#0a080e'); }
      b.ground(HZ + 4, { far: '#0e0c14', base: '#120e18', dark: '#0a080e', light: '#1c1826', near: '#0e0c14' }, { specks: 200 });
      for (let i = 0; i < 30; i++) b.px(r() * W, r() * H, '#2a2040');
      for (let k = 0; k < 6; k++) { const x = r() * W; const y = 10 + r() * 50; b.rect(x, y, 2, 1, '#c060ff'); b.rect(x + 4, y, 2, 1, '#c060ff'); }
    },
    volibear(b) {
      const r = b.r;
      stormSky(b, ['#141a26', '#1e2636', '#2a3446', '#3a465a'], ['#0e121a', '#181e2a']);
      b.peaks(HZ, [{ x: 50, y: 30, s: 1 }, { x: 160, y: 22, s: 0.9 }, { x: 270, y: 28, s: 1 }], '#4a566a', '#3a4458', ['#d8e4f0', '#a8b8cc']);
      for (let x = -4; x < W + 6; x += 6 + r() * 6) { b.pine(x, HZ + 4, 12 + r() * 8, '#1e3028', '#2a3e34'); b.px(x, HZ + 4 - 12, '#e8f0f8'); }
      b.ground(HZ + 4, { far: '#b8c4d4', base: '#c8d4e2', dark: '#a0aec2', light: '#e4ecf6', near: '#b0bece' }, { specks: 260 });
      sides(b, (x) => { b.pine(x, H + 4, 76, '#14241e', '#1e3228'); for (let i = 0; i < 4; i++) b.rect(x - 4 - i * 4, H - 70 + i * 18, 8 + i * 8, 2, '#e8f0f8'); });
    },
    titan(b) {
      const r = b.r;
      ART.montana(b);
      b.peaks(HZ - 20, [{ x: W / 2, y: -10, s: 0.7 }], '#5a6476', '#4a5262', ['#ffffff', '#d0dcea']);
      for (let k = 0; k < 6; k++) b.cloud(r() * W, HZ - 22 + r() * 10, 30, '#f4f8fc', '#d8e2ec');
      b.ground(HZ + 4, { far: '#6a6a62', base: '#7a786c', dark: '#5e5c52', light: '#9a978a', near: '#6c6a5e' }, { specks: 300 });
      for (let i = 0; i < 18; i++) { const x = r() * W; const y = HZ + 8 + r() * 46; b.rect(x, y, 4 + r() * 10, 1, '#eef2f6'); }
      for (let i = 0; i < 10; i++) b.rock(r() * W, HZ + 8 + r() * 44, 4 + r() * 10, 2 + r() * 4, '#5a5a54', '#7e7c72', '#3e3e3a');
      sides(b, (x) => { b.rock(x - 20, H + 2, 40, 34, '#4e4e4a', '#6e6c66', '#363632'); b.rect(x - 16, H - 33, 30, 3, '#eef2f6'); });
    },
    ysera(b) {
      ART.sueno(b);
      b.ctx.globalAlpha = 0.25; b.rect(0, 0, W, H, '#20a060'); b.ctx.globalAlpha = 1;
    },
    aurelion_sol(b) {
      const r = b.r;
      ART.espacio(b);
      b.ctx.globalAlpha = 0.5; b.glow(W / 2, 30, 90, 'rgba(255,200,90,1)'); b.ctx.globalAlpha = 1;
      for (let i = 0; i < 8; i++) b.bigStar(r() * W, r() * 60, '#ffe8a0');
    },
    alamuerte(b) {
      const r = b.r;
      ART.volcan(b);
      for (let k = 0; k < 5; k++) { let x = 20 + k * 64; let y = HZ + 6; for (let i = 0; i < 40; i++) { y += 1; x += r() < 0.5 ? -1 : 1; b.rect(x, y, 2, 1, i % 3 ? '#ff7a20' : '#ffd060'); } }
    },
    devorador(b) {
      const r = b.r;
      b.rect(0, 0, W, H, '#08040e');
      b.ctx.globalAlpha = 0.5; b.glow(W / 2, 40, 120, 'rgba(120,40,180,1)'); b.ctx.globalAlpha = 1;
      b.stars(120, H, ['#ffffff', '#a080c0']);
      // un planeta partido
      const px = 70; const py = 34; b.disc(px, py, 18, '#3a6a9a'); b.disc(px - 4, py - 4, 8, '#4a8a5a'); b.disc(px + 6, py + 6, 5, '#4a8a5a');
      for (let y = -18; y <= 18; y++) b.rect(px + 4 + Math.sin(y / 3) * 3, py + y, 30, 1, '#08040e');
      for (let i = 0; i < 18; i++) b.rect(px + 12 + r() * 30, py - 14 + r() * 28, 2 + (r() * 3 | 0), 2, '#3a6a9a');
      // rocas flotando como piso
      b.ground(HZ + 8, { far: '#241a30', base: '#2c2238', dark: '#1e162a', light: '#3e3250', near: '#241a30' }, { specks: 200 });
      for (let x = 0; x < W; x += 3) b.rect(x, HZ + 6 + (r() * 3 | 0), 3, 3, '#2c2238');
      for (let i = 0; i < 8; i++) b.rock(r() * W, 50 + r() * 20, 6 + r() * 8, 3 + r() * 3, '#2c2238', '#4a3e60', '#160e20');
    },
    dios(b) {
      const r = b.r;
      ART.cielo(b);
      b.ctx.globalAlpha = 0.3; b.rect(0, 0, W, H, '#ffd870'); b.ctx.globalAlpha = 1;
      sides(b, (x) => pillar(b, x, 18, 4, '#f0e8d0', '#ffffff', '#c8bc98'));
    },
    satanas(b) {
      const r = b.r;
      ART.infierno(b);
      // portón de huesos detrás
      const cx = W / 2; for (let a = Math.PI; a <= Math.PI * 2; a += 0.01) { for (let t = 0; t < 6; t++) b.px(cx + Math.cos(a) * (112 + t), HZ + 4 + Math.sin(a) * (70 + t), t % 3 ? '#d8ccb0' : '#a89878'); }
      for (let a = Math.PI; a <= Math.PI * 2; a += 0.26) { const x = cx + Math.cos(a) * 115; const y = HZ + 4 + Math.sin(a) * 73; b.rect(x - 2, y - 2, 5, 4, '#f0e8d0'); b.px(x - 1, y - 1, '#1a0606'); b.px(x + 1, y - 1, '#1a0606'); }
      b.ctx.globalAlpha = 0.4; b.glow(cx, HZ, 70, 'rgba(255,60,20,1)'); b.ctx.globalAlpha = 1;
      sides(b, (x) => { pillar(b, x, 20, 10, '#2a0a08', '#4a1810', '#140404'); bones(b, 4, H - 20); });
    },
    // v3.38: los jefes de las grietas
    tirano_rey(b) {
      const r = b.r;
      ART.selva(b);
      b.ctx.globalAlpha = 0.35; b.rect(0, 0, W, H, '#3a1a08'); b.ctx.globalAlpha = 1;
      bones(b, 22, HZ + 8);
      // costillas gigantes a los costados
      for (const cx of [60, W - 60]) for (let k = 0; k < 5; k++) { const x0 = cx - 28 + k * 13; for (let i = 0; i < 30; i++) b.rect(x0 + Math.sin(i / 10) * 6, HZ - i, 3, 1, '#e8dcc0'); }
      for (let i = 0; i < 6; i++) { const x = 30 + r() * (W - 60); b.flame(x, HZ + 2, 6 + r() * 4, ['#fff0a0', '#ffa030', '#c04010']); }
    },
    // v3.81: los reyes de la Isla Calavera
    gorrak(b) {
      const r = b.r;
      ART.montana(b);
      b.ctx.globalAlpha = 0.35; b.rect(0, 0, W, H, '#5a2a10'); b.ctx.globalAlpha = 1; // atardecer en la cumbre
      // la luna enorme detrás de la cumbre
      b.glow(W / 2, 30, 50, 'rgba(255,200,120,1)', 0.35); b.disc(W / 2, 30, 18, '#f8e0a8');
      bones(b, 16, HZ + 10);
      for (let x = -4; x < W + 6; x += 14 + r() * 10) fern(b, x, HZ + 6, 10 + r() * 8, '#2a4a20', '#3a6a2a');
    },
    tsunagor(b) {
      const r = b.r;
      // v3.83: vive en el mar, no en la isla: se pelea desde la cubierta de un barco, mar adentro
      BOSS.leviatan(b);
      b.ctx.globalAlpha = 0.55; b.rect(0, 0, W, H, '#0a1426'); b.ctx.globalAlpha = 1; // de noche
      // la luz azul que sube del fondo del mar
      b.glow(W / 2, HZ - 4, 90, 'rgba(106,244,255,1)', 0.35);
      for (let i = 0; i < 40; i++) { const x = W / 2 - 80 + r() * 160; const y = HZ - 14 + r() * 14; b.rect(x, y, 2 + r() * 4, 1, r() < 0.5 ? '#6af4ff' : '#c8fcff'); }
    },
    omega(b) {
      const r = b.r;
      b.rect(0, 0, W, H, '#0c0e14');
      for (let y = 0; y < HZ + 6; y += 10) for (let x = 0; x < W; x += 10) if (r() < 0.12) b.rect(x, y, 2, 2, r() < 0.5 ? '#1a3a2a' : '#2a1a1a');
      // columnas de datos verdes
      for (let x = 4; x < W; x += 9) { const len = 6 + r() * 30; const y0 = r() * HZ; for (let i = 0; i < len; i++) b.px(x, y0 + i * 2, i === len - 1 ? '#c0ffd0' : i % 3 ? '#1a6a3a' : '#2aa050'); }
      // anillo rojo enorme detrás
      for (let a = 0; a < 360; a += 1) { const t = a * Math.PI / 180; b.px(W / 2 + Math.cos(t) * 80, HZ / 2 + 4 + Math.sin(t) * 30, '#ff3030'); b.px(W / 2 + Math.cos(t) * 78, HZ / 2 + 4 + Math.sin(t) * 29, '#801818'); }
      b.glow(W / 2, HZ / 2 + 4, 90, 'rgba(255,40,40,1)', 0.25);
      b.rect(0, HZ + 6, W, H, '#16181e');
      for (let x = -240; x < W + 240; x += 16) for (let y = HZ + 6; y < H; y++) b.px(W / 2 + (x - W / 2) * (0.35 + (y - HZ) / 60), y, '#2a0e10');
      for (let y = HZ + 8, k = 0; y < H; y += 3 + (k++ >> 1)) b.rect(0, y, W, 1, '#22121a');
      sides(b, (x) => { b.rect(x - 10, H - 100, 20, 100, '#1a1c24'); for (let y = H - 96; y < H - 6; y += 6) b.rect(x - 6, y, 12, 2, r() < 0.5 ? '#ff3030' : '#3a1414'); });
    },
    mente_colmena(b) {
      const r = b.r;
      b.rect(0, 0, W, HZ + 6, '#1a2226');
      for (let y = 0; y < HZ + 6; y += 16) for (let x = 0; x < W; x += 24) { b.rect(x + 1, y + 1, 22, 14, '#222c32'); b.rect(x + 1, y + 1, 22, 1, '#2e3a42'); b.px(x + 3, y + 3, '#3e4a52'); b.px(x + 21, y + 3, '#3e4a52'); }
      // caños y luces
      b.rect(0, 10, W, 4, '#3a4448'); b.rect(0, 10, W, 1, '#56626a'); b.rect(0, 24, W, 2, '#2a3236');
      for (let x = 10; x < W; x += 30) { b.rect(x, 30, 4, 3, r() < 0.5 ? '#40ff80' : '#ff4040'); b.glow(x + 2, 31, 6, 'rgba(100,255,140,1)', 0.4); }
      // pantallas con ondas
      for (const sx of [60, 230]) { b.rect(sx, 36, 34, 22, '#0a1414'); b.rect(sx + 1, 37, 32, 20, '#0e2a20'); for (let x = 0; x < 32; x++) b.px(sx + 1 + x, 47 + Math.sin(x / 2.5) * 5, '#40ff90'); }
      // tanques verdes
      sides(b, (x) => { b.rect(x - 12, H - 88, 24, 88, '#1a3a2a'); b.rect(x - 10, H - 84, 20, 80, '#2a8a5a'); b.ctx.globalAlpha = 0.4; b.rect(x - 8, H - 84, 4, 80, '#c0ffe0'); b.ctx.globalAlpha = 1; for (let i = 0; i < 8; i++) b.px(x - 6 + r() * 12, H - 80 + r() * 70, '#c0ffe0'); b.rect(x - 14, H - 90, 28, 4, '#56626a'); });
      // piso de rejilla
      b.rect(0, HZ + 6, W, H, '#2a3236');
      for (let y = HZ + 8, k = 0; y < H; y += 3 + (k++ >> 1)) b.rect(0, y, W, 1, '#1a2024');
      for (let x = -240; x < W + 240; x += 14) for (let y = HZ + 6; y < H; y++) b.px(W / 2 + (x - W / 2) * (0.35 + (y - HZ) / 60), y, '#1a2024');
      b.ctx.globalAlpha = 0.07; b.glow(W / 2, HZ + 20, 120, 'rgba(100,255,160,1)'); b.ctx.globalAlpha = 1;
    },
  };
  for (const k of Object.keys(BOSS)) ART[`jefe-${k}`] = BOSS[k];

  function dayPhase() {
    const id = A.Time?.currentPhase?.().id;
    return ['morning', 'afternoon', 'night', 'dawn'].includes(id) ? id : 'morning';
  }
  function dailyWeather() {
    // Ciclo ambiental local, estable entre turnos y al recargar la partida.
    const day = Math.max(1, Math.floor(A.State?.world?.day || 1));
    return ['clear','mist','rain','clear','clear','rain','mist'][(day - 1) % 7];
  }
  const isShadowForest = (kind, seed) => kind === 'bosque' && seed === 'bosque_sombrio';
  // Cada zona carga únicamente su ilustración. Las guaridas conservan las
  // capas del jefe y comparten su paisaje con el combate de la región.
  const landscapes = new Set([
    "pueblo_inicial",
    "cementerio",
    "llanos_alba",
    "camino_real",
    "aldea_piedrahonda",
    "minas_olvidadas",
    "pantano",
    "colinas_rotas",
    "costa_naufragios",
    "puerto",
    "montanas",
    "torre_del_mago",
    "puerto_calavera",
    "mar_calaveras",
    "bosque_suenos",
    "santuario_roble",
    "desierto",
    "ruinas_antorcha",
    "cuevas_ancestrales",
    "alta_mar",
    "bosque_susurros",
    "ruinas_perdidas",
    "catacumbas",
    "pradera_ciclopes",
    "velmora",
    "jardin_carmesi",
    "volcan",
    "infierno",
    "nido_de_dragones",
    "abismo_marino",
    "aldea_faroles",
    "lago_espejo",
    "picos_helados",
    "fortaleza_caida",
    "trono_goblin",
    "nido_reina_arana",
    "corazon_bosque",
    "santuario_nueve_colas",
    "fosa_leviatan",
    "torre_archimago",
    "cripta_lich",
    "castillo_velmora",
    "circulo_infernal",
    "lago_hidra",
    "grieta_balrog",
    "cima_dragon",
    "trono_alamuerte",
    "remolino_kraken",
    "altar_cthulhu",
    "monte_titan",
    "cubil_tarrasca",
    "paso_bruma",
    "bastion_alba",
    "bosque_petreo",
    "tundra_eterna",
    "cienaga_primordial",
    "ruinas_celestes",
    "desierto_cristal",
    "abismo_sombras",
    "cumbre_mundo",
    "fin_mundo",
    "nido_fenix",
    "trono_escarcha",
    "forja_primordial",
    "palacio_sombras",
    "trono_vacio",
    "puertas_cielo",
    "salones_luz",
    "empireo",
    "arcangeles",
    "principados",
    "potestades",
    "virtudes",
    "tronos",
    "querubines",
    "camino_estrellas",
    "luna_rota",
    "nave_nodriza",
    "estacion_abandonada",
    "hangar_ruinas",
    "conductos_ventilacion",
    "laboratorio_contaminado",
    "camara_huevos",
    "nido_parasitario",
    "puerto_orbital",
    "campo_drones",
    "torre_enlace",
    "criaderos",
    "planeta_caceria",
    "selva_cristal",
    "barranco_huesos",
    "cementerio_trofeos",
    "altar_sangre",
    "templo_cazador",
    "observatorio_abandonado",
    "estacion_cuarentena",
    "senal_perdida",
    "eclipse_perpetuo",
    "fragmento_realidad",
    "ojo_del_universo",
    "orbita_marte",
    "colonia_ares",
    "canales_marte",
    "minas_fobos",
    "ciudad_marciana",
    "trono_marte",
    "rio_estigia",
    "circulo_pecados",
    "ciudad_dite",
    "cuna_sol",
    "nucleo_colmena",
    "trono_satanas",
    "sueno_esmeralda",
    "cumbre_tormenta",
    "linde_sueno",
    "picos_dragon",
    "grieta_pasado",
    "grieta_futuro",
    "campamento_ambar",
    "selva_helechos",
    "pantano_brea",
    "valle_volcanes",
    "nido_tirano",
    "refugio_resistencia",
    "ciudad_ruinas",
    "fabrica_infinita",
    "torre_datos",
    "nucleo_omega",
    "mar_niebla",
    "aldea_muralla",
    "selva_colosal",
    "cienaga_huesos",
    "crater_luminoso",
    "costa_titanes",
    "cumbre_simio",
    "bahia_abismo",
    "umbral_vacio",
    "faro_vacio",
    "islas_deriva",
    "jardin_ecos",
    "mar_nada",
    "corazon_vacio",
    "nido_tejedora",
    "fondo_nada",
    "cuna_silencio",
    "campana_nacar",
    "ciudad_nacar",
    "bosque_kelp",
    "jardines_coral",
    "ruinas_hundidas",
    "fosa_tinta",
    "chimeneas_hirvientes",
    "torre_hundida",
    "palacio_ahogado",
    "ojo_marea",
    "puerta_jardin",
    "aldea_dedal",
    "pastizal_alto",
    "huerta_titanes",
    "estanque_rocio",
    "lecho_titanes",
    "hormiguero_rojo",
    "nenufar_sapo",
    "almohada_titan",
    "ginnungagap",
    "hrafnvik",
    "niflheim",
    "muspelheim",
    "raices_yggdrasil",
    "glaciar_jotnar",
    "forja_muspel",
    "pozo_hvergelmir",
    "bifrost",
    "valhalla",
    "asgard",
    "jarnvidr",
    "mar_midgard",
    "isla_lyngvi",
    "abrazo_serpiente",
    "campo_vigrid",
    "puertas_valhalla",
    "pozo_wyrd",
    "vanaheim",
    "yggdrasil",
    "alfheim",
    "nidavellir",
    "portal_espejo",
    "villa_azogue",
    "bosque_reves",
    "ciudad_reves",
    "laberinto_espejos",
    "mar_vidrio",
    "jardines_reina",
    "galeria_caras",
    "grieta_vidrio",
    "trono_reves",
    "camino_camelot",
    "camelot",
    "campos_torneo",
    "bosque_brocelianda",
    "capilla_verde",
    "lago_dama",
    "colinas_gales",
    "pozo_vortigern",
    "tierra_baldia",
    "abadia_glaston",
    "castillo_grial",
    "brumas_avalon",
    "torre_morgana",
    "llanura_camlann",
    "campo_camlann"
]);
  const lairs = {
    "jefe-rey_goblin": "trono_goblin",
    "jefe-reina_arana": "nido_reina_arana",
    "jefe-ent_anciano": "corazon_bosque",
    "jefe-kyubi": "santuario_nueve_colas",
    "jefe-leviatan": "fosa_leviatan",
    "jefe-archimago": "torre_archimago",
    "jefe-lich": "cripta_lich",
    "jefe-senor_vampiro": "castillo_velmora",
    "jefe-demonio_mayor": "circulo_infernal",
    "jefe-hidra": "lago_hidra",
    "jefe-balrog": "grieta_balrog",
    "jefe-aurelion_sol": "cima_dragon",
    "jefe-alamuerte": "trono_alamuerte",
    "jefe-kraken": "remolino_kraken",
    "jefe-cthulhu": "altar_cthulhu",
    "jefe-titan": "monte_titan",
    "jefe-tarrasca": "cubil_tarrasca",
    "jefe-fenix_ancestral": "nido_fenix",
    "jefe-rey_escarcha": "trono_escarcha",
    "jefe-golem_primordial": "forja_primordial",
    "jefe-reina_sombras": "palacio_sombras",
    "jefe-devorador": "trono_vacio",
    "jefe-dios": "cuna_sol",
    "jefe-mente_colmena": "nucleo_colmena",
    "jefe-reina_enjambre": "nido_parasitario",
    "jefe-cazador_primordial": "templo_cazador",
    "jefe-emperador_marciano": "trono_marte",
    "jefe-ojo_universo": "ojo_del_universo",
    "jefe-satanas": "trono_satanas",
    // v3.225.0: cada pecado y cada guarida de Asgard con su propio fondo (antes usaban el de su zona)
    "jefe-pecado_lujuria": "circ_lujuria",
    "jefe-pecado_gula": "circ_gula",
    "jefe-pecado_avaricia": "circ_avaricia",
    "jefe-pecado_ira": "circ_ira",
    "jefe-pecado_pereza": "circ_pereza",
    "jefe-pecado_envidia": "circ_envidia",
    "jefe-pecado_soberbia": "circ_soberbia",
    "jefe-ysera": "sueno_esmeralda",
    "jefe-volibear": "cumbre_tormenta",
    "jefe-tirano_rey": "nido_tirano",
    "jefe-omega": "nucleo_omega",
    "jefe-gorrak": "cumbre_simio",
    "jefe-tsunagor": "bahia_abismo",
    "jefe-tejedora_vacio": "nido_tejedora",
    "jefe-ommoth": "fondo_nada",
    "jefe-primer_silencio": "cuna_silencio",
    "jefe-bastiron": "torre_hundida",
    "jefe-reina_ahogada": "palacio_ahogado",
    "jefe-thalvorn": "ojo_marea",
    "jefe-reina_roja": "hormiguero_rojo",
    "jefe-morgru": "nenufar_sapo",
    "jefe-bramor": "almohada_titan",
    "jefe-hrimgar": "glaciar_jotnar",
    "jefe-sinmara": "forja_muspel",
    "jefe-nidhogg": "pozo_hvergelmir",
    "jefe-fenrir": "isla_lyngvi",
    "jefe-jormungandr": "abrazo_serpiente",
    "jefe-surtr": "campo_vigrid",
    "jefe-ratatoskr": "copa_eterna",
    "jefe-heimdall": "torre_vigilante",
    "jefe-freyr": "santuario_vanir",
    "jefe-rey_alfheim": "palacio_luz",
    "jefe-reina_valquirias": "salon_caidos",
    "jefe-sindri": "gran_forja_enana",
    "jefe-tres_nornas": "camara_destino",
    "jefe-odin": "trono_dioses",
    "jefe-narvex": "galeria_caras",
    "jefe-vitrea": "grieta_vidrio",
    "jefe-reina_reves": "trono_reves",
    "jefe-caballero_verde": "capilla_verde",
    "jefe-dragon_vortigern": "pozo_vortigern",
    "jefe-morgana": "torre_morgana",
    "jefe-mordred": "campo_camlann",
    // v3.307.0: los jefes de nivel bajo
    "jefe-colmillo_viejo": "claro_colmillo",
    "jefe-rata_reina": "cloacas_pueblo",
    "jefe-malvo_tuerto": "guarida_malvo",
    "jefe-manticora_madre": "cubil_manticora",
    "jefe-capitan_sal_negra": "galeon_sal_negra",
    "jefe-bruja_cienaga": "choza_bruja",
    "jefe-basilisco_rey": "gruta_basilisco"
};
  // Los coros comparten los paisajes de su tramo del Cielo.
  // v3.225.0: los seis coros ya tienen su propio fondo (antes usaban el de Puertas, Salones o Empíreo)
  const skyScenes = new Map();
  ['arcangeles', 'principados', 'potestades', 'virtudes', 'tronos', 'querubines'].forEach((id) => landscapes.add(id));
  function landscape(kind, seed) {
    if (skyScenes.has(seed)) return skyScenes.get(seed);
    if (Object.prototype.hasOwnProperty.call(lairs, kind)) return lairs[kind];
    return landscapes.has(seed) ? seed : null;
  }
  // v3.154.4: lugares donde el dibujo no coincide con el bioma: bajo el agua suben
  // burbujas (no llueve), adentro de edificios no llueve, y el cráter es de hielo y luz.
  const CLIMATE_OF = {
    abismo_marino: 'bubbles', fosa_leviatan: 'bubbles', altar_cthulhu: 'bubbles',
    refugio_resistencia: 'dust', torre_datos: 'dust', nucleo_omega: 'dust',
    crater_luminoso: 'stars',
    // v3.184.0: el Vacío (no hay viento ni polvo: estrellitas)
    umbral_vacio: 'stars', faro_vacio: 'stars', islas_deriva: 'stars', jardin_ecos: 'stars', mar_nada: 'stars',
    corazon_vacio: 'stars', nido_tejedora: 'stars', fondo_nada: 'bubbles', cuna_silencio: 'stars',
    // v3.190.0: el Reino de Nácar está todo bajo el agua (la campana, arriba, en la costa)
    ciudad_nacar: 'bubbles', bosque_kelp: 'bubbles', jardines_coral: 'bubbles', ruinas_hundidas: 'bubbles', fosa_tinta: 'bubbles',
    chimeneas_hirvientes: 'bubbles', torre_hundida: 'bubbles', palacio_ahogado: 'bubbles', ojo_marea: 'bubbles',
    // v3.190.0: el Jardín de los Titanes (semillas y polen flotando; burbujas en el estanque no: es de día y al aire)
    puerta_jardin: 'leaves', aldea_dedal: 'leaves', pastizal_alto: 'leaves', huerta_titanes: 'leaves', lecho_titanes: 'leaves', almohada_titan: 'leaves',
    // v3.193.0: el norte antiguo (nieve del lado del hielo, ceniza del lado del fuego, estrellas en el cielo de Asgard)
    ginnungagap: 'snow', hrafnvik: 'snow', niflheim: 'snow', glaciar_jotnar: 'snow', raices_yggdrasil: 'leaves', pozo_hvergelmir: 'dust',
    bifrost: 'stars', valhalla: 'stars', asgard: 'stars', isla_lyngvi: 'snow', jarnvidr: 'leaves', mar_midgard: 'wind', abrazo_serpiente: 'wind', campo_vigrid: 'ash',
    // v3.207.0: los parajes nuevos de Asgard
    puertas_valhalla: 'stars', pozo_wyrd: 'leaves', vanaheim: 'leaves', yggdrasil: 'leaves', alfheim: 'stars', nidavellir: 'dust',
    copa_eterna: 'leaves', santuario_vanir: 'leaves', palacio_luz: 'stars', gran_forja_enana: 'ash', camara_destino: 'leaves', torre_vigilante: 'stars', salon_caidos: 'stars', trono_dioses: 'stars',
    // v3.192.0: El Otro Lado (polvo de plata que brilla)
    portal_espejo: 'stars', villa_azogue: 'stars', bosque_reves: 'stars', ciudad_reves: 'dust', laberinto_espejos: 'stars',
    mar_vidrio: 'stars', jardines_reina: 'stars', galeria_caras: 'dust', grieta_vidrio: 'stars', trono_reves: 'stars',
    // v3.198.0: el Reino de Camelot (hojas en el bosque, niebla quieta en el lago y Ávalon, ceniza en la Tierra Baldía y en Camlann)
    camino_camelot: 'leaves', camelot: 'wind', campos_torneo: 'wind', bosque_brocelianda: 'leaves', capilla_verde: 'snow',
    lago_dama: 'stars', colinas_gales: 'wind', pozo_vortigern: 'ash', tierra_baldia: 'dust', abadia_glaston: 'leaves',
    castillo_grial: 'dust', brumas_avalon: 'stars', torre_morgana: 'stars', llanura_camlann: 'ash', campo_camlann: 'ash',
    // v3.213.0: los cinco sectores del Espacio (polvo rojo en Marte y en la Cacería, burbujas en los nidos)
    estacion_abandonada: 'stars', hangar_ruinas: 'stars', conductos_ventilacion: 'stars', laboratorio_contaminado: 'bubbles', camara_huevos: 'bubbles', nido_parasitario: 'bubbles', puerto_orbital: 'stars', campo_drones: 'stars', torre_enlace: 'stars', criaderos: 'bubbles', planeta_caceria: 'leaves', selva_cristal: 'stars', barranco_huesos: 'dust', cementerio_trofeos: 'dust', altar_sangre: 'stars', templo_cazador: 'leaves', observatorio_abandonado: 'stars', estacion_cuarentena: 'stars', senal_perdida: 'stars', eclipse_perpetuo: 'stars', fragmento_realidad: 'stars', ojo_del_universo: 'stars', orbita_marte: 'stars', colonia_ares: 'dust', canales_marte: 'dust', minas_fobos: 'dust', ciudad_marciana: 'dust', trono_marte: 'dust',
  };
  function climate(id) {
    if (CLIMATE_OF[id]) return CLIMATE_OF[id];
    const biome = A.Data?.getById?.('regions',id)?.biome;
    if (['picos_helados','tundra_eterna','trono_escarcha','cumbre_mundo'].includes(id)) return 'snow';
    if (['volcano','hell'].includes(biome)) return 'ash';
    if (['space','portal','sky','dream','arcane'].includes(biome)) return 'stars';
    if (['cave','crypt','factory','machine','lair','abyss','desert'].includes(biome)) return 'dust';
    if (['forest','darkwood','grove','bloodwood','jungle','swamp'].includes(biome)) return 'leaves';
    return 'wind';
  }
  const cache = {};
  function toUrl(canvas) {
    try {
      const d = typeof canvas === 'string' ? canvas : canvas.toDataURL('image/png');
      if (!window.URL || !URL.createObjectURL || !window.atob) return d;
      const bin = atob(d.split(',')[1]); const u8 = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      return URL.createObjectURL(new Blob([u8], { type: 'image/png' }));
    } catch (e) { return ''; }
  }
  // v3.152.1: fondos cambiados después: otro ?v= para que nadie vea el viejo guardado
  // v3.155.0: todos los escenarios nuevos (estilo B, Higgsfield) → ?v=6 para todos (el de Cthulhu ya usaba 5)
  const NEW_ART = { nido_parasitario: 7, templo_cazador: 7, trono_marte: 7, ojo_del_universo: 7, estacion_abandonada: 7, orbita_marte: 7, planeta_caceria: 7 }; // v3.309.0: fondos propios (antes copiaban otro lugar)
  /** La dirección de la imagen de un fondo ('' si no hay o no se pudo pintar). */
  function url(kind, seed) {
    const id = landscape(kind, seed);
    if (id) return `assets/escenarios/${id}.webp?v=${NEW_ART[id] || 6}`;
    if (isShadowForest(kind, seed)) return `assets/escenarios/bosque_sombrio-${dayPhase()}.webp?v=4`;
    const draw = ART[kind];
    if (!draw) return '';
    const key = `${kind}|${seed || ''}`;
    if (cache[key] != null) return cache[key];
    let out = '';
    try {
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const ctx = cv.getContext('2d');
      if (ctx) { draw(brush(ctx, seeded(key))); out = toUrl(cv); }
    } catch (e) { out = ''; }
    cache[key] = out;
    return out;
  }
  /** La capa de fondo para meter dentro de .cb-arena. */
  function html(kind, seed) {
    const u = url(kind, seed);
    const id = landscape(kind, seed);
    if (id) {
      const cls = `cb-bgart cb-land phase-${dayPhase()} weather-${dailyWeather()} climate-${climate(id)}`;
      return `<div class="${cls}" aria-hidden="true" style="background-image:url('${u}')"><i></i><i></i><i></i><i></i><span></span></div>`;
    }
    if (u && isShadowForest(kind, seed)) {
      return `<div class="cb-bgart cb-land climate-leaves forest-${dayPhase()} weather-${dailyWeather()}" aria-hidden="true" style="background-image:url('${u}')"><i></i><i></i><i></i><i></i><span></span></div>`;
    }
    return u ? `<div class="cb-bgart" aria-hidden="true" style="background-image:url('${u}')"></div>` : '';
  }

  A.ArenaBg = { url, html, kinds: Object.keys(ART) };
})(window.Aventurs);
