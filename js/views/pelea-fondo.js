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

  // PNG indexado 400 × 160. Cada cabecera incluye su paleta y CRC.
  // Los píxeles comprimidos se comparten entre las cuatro fases.
  const forestHeaders = {
    "morning": "iVBORw0KGgoAAAANSUhEUgAAAZAAAACgCAMAAAAVbMrnAAADAFBMVEUBFSQDSV4SHCxEYE4BDyEZIC4fJTIAAxwAAxYBGyhIaVdHZFMgTjZRa1Y/ZFZMYk0LGCcBIS48X1ACKDInKTVOZlImVjoEMzhZbFUDVGgDQVYCO01od11ecFkXSDkCMkU+alwBKDsBDxk/WkkGOz9ue14uVks6VkYYUENkc1ozZVcyUkEYhpQEX3MCGxovMTlUZ1FVcVs1aD4WeIlJcF5HdkUEXmszXlEOgY0KT2EDJyQ9aU4HS0ooX0EDV1xMgEYlTUJCczkiV0gKcIMFQ0MpvLszXkkRPiowYDYjYU8bSC0WY3BKa0kakZs7ckgESlYFMypJdFExaUtVek9hk0wOVk0CCAhZh0oJZXsHZmFJfTledl4ktLc2088TGCUHQDUSWWgXNCc2XT0kRThAajw9Y0YZPjQ4y8dHXUYWbn5UhjsMcWp0f2Q7PT0eMjcEe4UZS1MtPDpI0M5gkD0kPigSKCVtmkUySjsshncem6MFb3cfZV0jo6k4kn8rw8QjKis9clc/sbsuqbEgVlwcrLEMYVUtVjJLm4BA29QffW8VQEg5bC4ogpNuoVQEKRYnb2QymY5b28cSfXcTYUUHTT0jUykveFh9pkofb1MreIQ1o5w3nKozeWpJhFYfh4VGwMQolKEuimY2v75dhVkGjZVP5dsibHY1SSxphkhDSUUkbkJDVjFY7eYDGglnfmQ8q65fqIIWWzhQ29kzjZ0xNyxFnGxtjVePs1E6hE5aej4qYCgWfV58k1OftltUzrcIOhkKoKVi+/JIiHQaHxtztIJRemM+sZlYo1g8l14OTCGBql1Mk01CdnRWsGtws1RXjIRRqpEtYmmBw1c8qH690mWnxFt0iW9FwK01fTyPn09eYDRTUk0kmHlNxJ1ox3Kq1Yn0/KFj1pSOwZFu69GMwH+G1nlNvYHb23D273yWzl53vZjS85NYSzC6vlyjeDu28YZvnJEsKRJKOh+Y0pmAYDOl52zlsFXFkEFjX06HlnaC9+hz5riK65XN+Gz6zmut66hwfZvy",
    "afternoon": "iVBORw0KGgoAAAANSUhEUgAAAZAAAACgCAMAAAAVbMrnAAADAFBMVEUZFyg8Mj0jHCxkQz0XFCYnHi4sITERDyIQDiAcGipwSz1qRz1FNTZ2TTxnRj5qRjweGSogHS1gQj0jIC8xJDNwSTxNOTcpJTN7TztFOD82LjswKjiOWTuCUzs+MTYpJTZtSj4kIDEWFCRdPzswKTaVXTpUPDtYPTpFNjiIVjtiRT5ROTl+W0VOPkIbGSc6KTVzSzx/UjxgRDpuUUV4UD13UDlMPUFcQD1zVUVDNj4iHyxoSDw8MjlVPjpFOD2CVzhJNjhvTDdPOzpgSUU1LTe0iVBaQDszKzJXPzhWQDw+MTRYQkNwSzqKY0VuTDo8MjsoJDB5UTthRTyEVjmfZzZGODsREB6QXjdVQkVQQD97VDaIVzysgU7KoFwhGioxKzROPEAuJjFZPzlBMTZnRzlhQzs4LDTGmVdiQTtjSkSJWzVcR0GdYTtHMDczJzRnT0VFNTtALjbOol6YZDQ6LTInIS2pbTRLNTeCW0CWa0VaRkRaQj+fckeUZT+7kFQvIzFyTjy3hVCpektQOz6jeEpOPj1POjakb0DPq2RxU0A7LjhiRTeDW0WwdTkhHylnSkCaakHWsGZsUUJOPTo7MjdHNjRwUDy4ejlfRz14VEOldEajckh3Uz+IWzp/W0LFk1WVaEWCXD28jlKUYDl7XEXWunBmSkNJNDSXYDZTODpdRTtYPDZ448wZFyKVXjuwfky1fURJOjfUsWmUZUU8KzOfbDuiZzjJiT5+WDmCVTZSPTVpTz6tbTfTkELPoFgqJi6RakaB8tiRYT4lHSrGi0eGWDyxgEiocjmTZTo5MDG/gT6UZDd/VUCzfj+8gjygaD+zfkZgREHOkkGmdUDEzGPenUaoaDvAkFBxUDe8ejpsRTdhPjyNZT/Ekk3KlEbmtmD96JnTpFTanVHgxnfXmUrbqVO7iUbf12737H3coknRlU7324FaOTbBuFimYDPx0nK3ekYvIitHLjHisWB+Szbov2DmrVPFjD90SDu5d0Gb8NLevm3kw2nU8236zGrv0HhMKsap",
    "night": "iVBORw0KGgoAAAANSUhEUgAAAZAAAACgCAMAAAAVbMrnAAADAFBMVEUHDCINHD8KDygYKE0GCx8LECoNEi0FCBsFCBoHDiQbLlUaK1ERHjwdL1cYKlAaKlAJDSQIDycXJ0wJESoOEzAbLVMSIkEKFC8eMVkOIUUMGjoLFzYjOGMgM10PHDkKFDEZLVQJESwGCh4XJkkLFzQlO2YUI0YWJEYQHz8hNl8WKU8UIkMZOWgPJUsHDSIQFjUcLlQeM1wWKUoWMl4cMVocMlYPJEkVJksWNWIOH0MIECcYK1ANHDwTJUYOIUMeN1wRHz8aL1ESIkQSLFcMGTcnXpIVJkkNFzIVJUUTJkkPGzcSJ08bLVIbP28ZL1MNHD4KEywcMlgWKk0fNl0lQmoPIUEFCBgiO2MRJ1AQJksdNFchNmEkV4swc6cKDiULGDMQI0kNFC4VJUYQHDoYK00XKEsOGTUtbKAYJ0sULVcgOV4SK1ImPmoTGzwOFTITMVwQHkARGjg0dqokP2UPGTQLESooRm8THz4bOWUeRHcRKlMTKE0gS34gQW8pZJgOEy4aMFcpXJAkUoYSI0chUIMQJEcTIkAlSHc4f7IXM1wOGjkXKkkbOWkqTXcIECUWLVQgRHU/hbYVMlwQJEQNHDoRHzwZMVctUnoUK08aNGEjTH4jSn8aM10fOWEaOWYtaJ0eQnUcOmMqY5cjPGYXOmhDj8EWLVYTHjskPWUWIEMUKUsXI0NV2+AHDR4kO2gnVYkrVYMQIkA+hrkfQHMRGDQjRXEnQm0zX4ccN1wgNVoTJEEVMVYqR3I3ZY8zc6UKFSsbRHZg6u4hPWoLDyYxYI4fN2EnV4cnSnQgQGoNGzQwWIIhP2cdNWEpVYAuWYEkQnMpVYUWKVE0Z44kTXurxnE9cZkoQ3IsZJYZMlQwUnscKUwZJUodQGwtZpYxaJJNjLaU1uY4eKQ6cqBPncw3bZk/fqYrXovH0X3j54s9dZw0appyutgZIUKnsmYsPWZfqs4sUoQOEikVGjZIh7MiLlJRlbnMpmCuhkoeLFMvUH976OZKlcFQmcG97XzhxnheqdIuVk8R",
    "dawn": "iVBORw0KGgoAAAANSUhEUgAAAZAAAACgCAMAAAAVbMrnAAADAFBMVEUUES4nKlEbFjRBOmASDyseGDchGjsPCiUOCiQWFDFKQWhGPWUuLUxOQ2tDPWRGPWMYEzEYFjQ+OV8aGTglHT5KQGczMVEdHj1SRW0rMFgkJkshIkZgTnhXSHEqKUkdHkBHQGkaGjoSDik9N1shIkNlUXs3M1g6NFgtLU9cS3Q/O2I2MVRQUIAwNWAVEy0qIURNQWhUR3A9O1xGR3ZPRW5ORmkvNF07OF1IS3orLlUZGDREPmMnKk03NlcrMFZWTG8wLVBIQmMzMlU7QG0jJkeBd6g6N1sjI0A5NlY3N1wqKUY2OWRJQWVZV4hHQmYnKk8dHTpQRmw+PGBYS3FrWn8tMFMPCyJgU3c0OWYxOF5RSWlcTHZ5cKOairkaFDEiJEIxM10iHzw6NlgtKUpDPV8/Ol4nJESUhLVAOF0+QG1bUHE4PmZrVYAyKEwlIEE/RXItLFItJkigi7lnV3kpJUIdGjdzYIIzLU9UUHtiXpE2PWg4OWFqZJdiWYaIfK8jHDtKRGuDdKh1a540M1pvaZwwNVo0MVBvYY6lkrtISHIoJko/PFpVUIF7ZooZGDFCQGlmXY2vlrlER3IxNVYnKkovLktIRWuEa4w8PmJOSXhwZpZvY5hNSHJaUHZSUH6Sf7JhW49VUXiJe61jU3tNUYG0nb1BQGwyLEtmVHk4L1Q6PF07M1Rx3N0UEihlUn18bqCBbZgvMVCtlrxhWIwrI0NqXohuWoKWd5dSTXBXSm02NVFCRWt4YIahfJ6gibUeHzhdXpB96udhVYEdFzKTeKFZTXZ9cJ1zZIhhWX8mKEKLcJRjV3tTSnd/bpOIcZJsW4t/bps9O2Wbf51xZpG+yHCuh6RzW4mOfKtJRmaIao5IPF1BNV1cWYORfqmXgKPEmq71z76mja+qh67Fp7ylg6qxkaqHd57b0nr15oWui6Wegazou7U+MVK5tWh0VHndr7CDapokGzUzJkS8lrFWQWTJoaneqWK9iU5OPmaFaJSX6N+/obfHpLHR7Xf1xnbbrrZ8+/Id"
};
  const forestPixels = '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';
  function dayPhase() {
    const id = A.Time?.currentPhase?.().id;
    return Object.prototype.hasOwnProperty.call(forestHeaders, id) ? id : 'morning';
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
    "camino_estrellas",
    "luna_rota",
    "nave_nodriza",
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
    "bahia_abismo"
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
    "jefe-satanas": "trono_satanas",
    "jefe-ysera": "sueno_esmeralda",
    "jefe-volibear": "cumbre_tormenta",
    "jefe-tirano_rey": "nido_tirano",
    "jefe-omega": "nucleo_omega",
    "jefe-gorrak": "cumbre_simio",
    "jefe-tsunagor": "bahia_abismo"
};
  function landscape(kind, seed) {
    if (Object.prototype.hasOwnProperty.call(lairs, kind)) return lairs[kind];
    return landscapes.has(seed) ? seed : null;
  }
  function climate(id) {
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
  /** La dirección de la imagen de un fondo ('' si no hay o no se pudo pintar). */
  function url(kind, seed) {
    const id = landscape(kind, seed);
    if (id === 'camino_real') return 'assets/escenarios/camino_real.webp?v=2';
    if (id) return `assets/escenarios/${id}.webp`;
    const draw = ART[kind];
    if (!draw) return '';
    const phase = isShadowForest(kind, seed) ? dayPhase() : '';
    const key = `${kind}|${seed || ''}` + (phase ? ':' + phase : '');
    if (cache[key] != null) return cache[key];
    if (isShadowForest(kind, seed)) {
      const background = toUrl('data:image/png;base64,' + forestHeaders[phase] + forestPixels);
      if (background) return (cache[key] = background);
    }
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
