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

  const cache = {};
  function toUrl(canvas) {
    try {
      const d = canvas.toDataURL('image/png');
      if (!window.URL || !URL.createObjectURL || !window.atob) return d;
      const bin = atob(d.split(',')[1]); const u8 = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      return URL.createObjectURL(new Blob([u8], { type: 'image/png' }));
    } catch (e) { return ''; }
  }
  /** La dirección de la imagen de un fondo ('' si no hay o no se pudo pintar). */
  function url(kind, seed) {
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
    return u ? `<div class="cb-bgart" aria-hidden="true" style="background-image:url('${u}')"></div>` : '';
  }

  A.ArenaBg = { url, html, kinds: Object.keys(ART) };
})(window.Aventurs);
