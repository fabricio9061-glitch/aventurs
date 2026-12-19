/* ============================================================
   Aventurs — Efectos de las habilidades de criaturas y mascotas (v3.52.0)
   Antes muchas habilidades (Polvo de sueño, Telaraña, Encantar,
   Chillido, Mirada de piedra...) solo hacían brillar a quien la usaba
   y, si pegaba, salían las estrellitas de siempre. Ahora cada una
   viaja hasta su blanco y deja su propia marca:
     polvo        Polvo de sueño          polvo brillante que vuela y "Zzz"
     bostezo      Bostezo / sueños        ondas lilas y "Zzz"
     onda         Chillido, Rugido, Aterrar, Telepatía   ondas de sonido / mente
     red          Telaraña                una red que gira y se pega
     corazones    Encantar                corazones que van y dan vueltas
     mirada       Mirada de piedra, Ojo antimagia, Visión del abismo   un rayo de los ojos
     rayito       Calambre                un rayo en zigzag
     orbe         Maldiciones             una bola oscura (o de sangre)
     humo/tinta/tierra   Oscuridad, Nube de tinta, Tierra a los ojos   manchas que tapan la vista
     abducción    Abducción               un rayo verde que lo levanta
     destello     Destello                un fogonazo de luz
   Si el estado entra, se ve distinto según quién lo puso: dormido,
   encantado, de piedra, abducido... Si lo resiste, el efecto se deshace
   en el aire.

   Solo dibuja (no cambia reglas). Usa la capa de A.CombatFx (kit).
   Estilos en css/habilidades.css.
   ============================================================ */

(function (A) {
  'use strict';

  const K = () => (A.CombatFx && A.CombatFx.kit) || null;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const FLY_MS = 520;

  const SVG = {
    web: '<svg viewBox="0 0 100 100"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M50 2 V98 M2 50 H98 M16 16 L84 84 M84 16 L16 84"/><polygon points="50,14 75,25 86,50 75,75 50,86 25,75 14,50 25,25"/><polygon points="50,28 66,34 72,50 66,66 50,72 34,66 28,50 34,34"/><polygon points="50,40 57,43 60,50 57,57 50,60 43,57 40,50 43,43"/></g></svg>',
    zap: '<svg viewBox="0 0 100 20" preserveAspectRatio="none"><polyline points="0,10 12,3 22,16 34,4 46,15 58,3 70,17 82,5 92,14 100,10" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"/></svg>',
    eye: '<svg viewBox="0 0 40 24"><path d="M2 12 C10 2 30 2 38 12 C30 22 10 22 2 12 Z" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="2.5"/><circle cx="20" cy="12" r="5" fill="currentColor"/></svg>',
    mute: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" stroke-width="4"/><path d="M9 31 L31 9" stroke="currentColor" stroke-width="4"/></svg>',
  };

  // Cómo se ve cada habilidad. fly = lo que viaja · land = lo que queda al entrar ·
  // stun = cómo se llama el "pierde el turno" de esa habilidad.
  const LOOK = {
    ceniza_ardiente: {fly:'blobs',c:'#ff7628',land:'smoke'},
    bramido_triple: {fly:'wave',c:'#ff974f',land:'ring'},
    remedo: {fly:'orb',c:'#ae8eff',land:'mute'},
    escamas_brillo: {fly:'dust',c:'#ffd878',land:'flash'},
    polvo_sueno: { fly: 'dust', c: '#f4d8ff', land: 'dustsleep', stun: 'Dormido' },
    bostezo: { fly: 'wave', c: '#b9a8ff', land: 'sleep', stun: 'Dormido' },
    aliento_sueno: { land: 'sleep', stun: 'Dormido' },
    sueno_compartido: { land: 'dustsleep', c: '#f4d8ff', stun: 'Dormido' },
    reino_suenos: { land: 'dustsleep', c: '#f4d8ff', stun: 'Dormido' },
    reino_suenos_alto: { land: 'dustsleep', c: '#f4d8ff', stun: 'Dormido' },
    calambre: { fly: 'zap', c: '#fff36a', land: 'zap', stun: 'Acalambrado' },
    chillido: { fly: 'wave', c: '#ffe08a', land: 'ring', stun: 'Aturdido' },
    telarana: { fly: 'web', c: '#f2f2ea', land: 'web' },
    lengua: { land: 'ring', c: '#ff8fb0' },
    encantar: { fly: 'hearts', c: '#ff7ab8', land: 'hearts', stun: 'Encantado' },
    mirada: { fly: 'beam', c: '#d8cfa8', land: 'stone', stun: 'De piedra' },
    miedo: { fly: 'wave', c: '#ff6a5a', land: 'ring' },
    rugido: { fly: 'wave', c: '#ffb050', big: true, land: 'ring' },
    telepatia: { fly: 'wave', c: '#d080ff', land: 'mind' },
    maldicion: { fly: 'orb', c: '#a050ff', land: 'ring' },
    maldicion_sangre: { fly: 'orb', c: '#e0303a', land: 'ring' },
    vision_abismo: { fly: 'beam', c: '#8a3aff', land: 'mind' },
    antimagia: { fly: 'beam', c: '#7af0ff', land: 'mute' },
    oscuridad: { fly: 'blobs', c: '#1c1028', land: 'smoke' },
    nube_tinta: { fly: 'blobs', c: '#101018', land: 'smoke' },
    tierra_ojos: { fly: 'blobs', c: '#8a6a3a', small: true, land: 'smoke' },
    destello: { land: 'flash', c: '#fff6c8' },
    abduccion: { land: 'tractor', c: '#7dff8a', stun: 'Abducido' },
    terremoto: { stun: 'Aturdido' },
  };
  // si una habilidad no está en la tabla, según el estado que pone
  const BY_STATUS = {
    stun: { fly: 'wave', c: '#ffe08a', land: 'ring' },
    blind: { fly: 'blobs', c: '#1c1028', land: 'smoke' },
    fear: { fly: 'wave', c: '#ff6a5a', land: 'ring' },
    curse: { fly: 'orb', c: '#a050ff', land: 'ring' },
    noheal: { fly: 'orb', c: '#e0303a', land: 'ring' },
    grab: { fly: 'web', c: '#f2f2ea', land: 'web' },
    silence: { fly: 'beam', c: '#7af0ff', land: 'mute' },
  };

  function lookOf(id, status) {
    if (id && LOOK[id]) return LOOK[id];
    if (!status && id && A.Skills && A.Skills.get) {
      const sk = A.Skills.get(id);
      if (sk && sk.act === 'debuff') status = sk.status;
    }
    return status ? BY_STATUS[status] || null : null;
  }

  function pt(r, fy) { return { x: r.left + r.width / 2, y: r.top + r.height * (fy == null ? 0.45 : fy) }; }

  // ---------------- Lo que viaja ----------------
  function fly(look, fromKey, toKey) {
    const k = K();
    if (!k || !look || !look.fly) return;
    const a = k.spriteRect(fromKey);
    const b = k.spriteRect(toKey);
    if (!a || !b) return;
    const p0 = pt(a, 0.4);
    const p1 = pt(b, 0.42);
    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    const len = Math.hypot(dx, dy);
    const ang = Math.atan2(dy, dx);
    const c = look.c || '#fff';
    const art=A.BattleArt;
    const from={...p0,r:a}, to={...p1,r:b};
    if (look.fly==='beam'||look.fly==='zap') {
      if (art?.animate('beam',from,to,look.fly==='zap'?'shock':c,FLY_MS)) return;
    } else if (look.fly==='orb') {
      if (art?.animate('bolt',from,to,c,FLY_MS)) return;
    } else {
      const shape={dust:'star',wave:'wave',web:'web',hearts:'heart',blobs:'drop'}[look.fly];
      if (shape && art?.trail(shape,from,to,c,FLY_MS)) return;
    }
    const go = (el, delay, dur, ox, oy) => {
      if (!el) return;
      el.style.setProperty('--dx', `${dx + (ox || 0)}px`);
      el.style.setProperty('--dy', `${dy + (oy || 0)}px`);
      el.style.setProperty('--c', c);
      el.style.animationDelay = `${Math.round(delay)}ms`;
      el.style.animationDuration = `${Math.round(dur)}ms`;
    };
    switch (look.fly) {
      case 'dust': {
        for (let i = 0; i < 30; i++) {
          const m = k.spawn('sk-dust', p0.x + rnd(-10, 10), p0.y + rnd(-10, 10), null, FLY_MS + 360);
          if (m) m.style.setProperty('--arc', `${rnd(-50, -15)}px`);
          go(m, rnd(0, 220), FLY_MS - 80, rnd(-26, 26), rnd(-30, 24));
        }
        break;
      }
      case 'wave': {
        const n = look.big ? 4 : 3;
        for (let i = 0; i < n; i++) {
          const w = k.spawn(`sk-wave${look.big ? ' is-big' : ''}`, p0.x, p0.y, null, FLY_MS + 400);
          if (w) w.style.setProperty('--rot', `${ang}rad`);
          go(w, i * 120, FLY_MS, 0, 0);
        }
        break;
      }
      case 'web': {
        const w = k.spawn('sk-web-fly', p0.x, p0.y, SVG.web, FLY_MS + 80);
        go(w, 0, FLY_MS, 0, 0);
        break;
      }
      case 'hearts': {
        for (let i = 0; i < 6; i++) {
          const h = k.spawn('sk-heart', p0.x, p0.y, A.ItemSprites && A.ItemSprites.icon ? A.ItemSprites.icon('heart', { size: 22 }) : '', FLY_MS + 400);
          if (h) h.style.setProperty('--arc', `${rnd(-60, -20)}px`);
          go(h, i * 70, FLY_MS, rnd(-20, 20), rnd(-24, 16));
        }
        break;
      }
      case 'beam': case 'zap': {
        const el = k.spawn(`sk-beam is-${look.fly}`, p0.x, p0.y, look.fly === 'zap' ? SVG.zap : null, FLY_MS + 260);
        if (el) {
          el.style.width = `${Math.round(len)}px`;
          el.style.transform = `rotate(${ang}rad)`;
          el.style.setProperty('--c', c);
          el.style.animationDuration = `${FLY_MS + 220}ms`;
        }
        if (look.fly === 'beam') {
          const eye = k.spawn('sk-eye', p0.x, a.top + a.height * 0.3, SVG.eye, FLY_MS + 200);
          if (eye) eye.style.setProperty('--c', c);
        }
        break;
      }
      case 'orb': {
        const o = k.spawn('sk-orb', p0.x, p0.y, null, FLY_MS + 80);
        go(o, 0, FLY_MS, 0, 0);
        for (let i = 1; i <= 5; i++) {
          const t = i / 6;
          const tr = k.spawn('sk-orb-trail', p0.x + dx * t, p0.y + dy * t + rnd(-6, 6), null, 700);
          if (tr) { tr.style.setProperty('--c', c); tr.style.animationDelay = `${Math.round(FLY_MS * t)}ms`; }
        }
        break;
      }
      case 'blobs': {
        for (let i = 0; i < (look.small ? 12 : 8); i++) {
          const m = k.spawn(`sk-blob${look.small ? ' is-small' : ''}`, p0.x + rnd(-8, 8), p0.y + rnd(-8, 8), null, FLY_MS + 360);
          if (m) m.style.setProperty('--arc', `${rnd(-55, -20)}px`);
          go(m, rnd(0, 180), FLY_MS - 60, rnd(-20, 20), rnd(-26, 14));
        }
        break;
      }
      default: break;
    }
  }

  // ---------------- Lo que queda ----------------
  function zzz(k, r, c) {
    for (let i = 0; i < 3; i++) {
      const z = k.spawn('sk-z', r.left + r.width * (0.6 + i * 0.08), r.top + r.height * (0.22 - i * 0.05), 'Z', 1900);
      if (!z) continue;
      z.style.fontSize = `${14 + i * 6}px`;
      z.style.animationDelay = `${i * 260}ms`;
      if (c) z.style.setProperty('--c', '#d9c8ff');
    }
    const mist = k.spawn('sk-mist', r.left + r.width / 2, r.top + r.height * 0.55, null, 1500);
    if (mist) mist.style.setProperty('--w', `${Math.max(60, r.width)}px`);
  }

  function dustFall(k, r, c) {
    for (let i = 0; i < 16; i++) {
      const m = k.spawn('sk-dust is-fall', r.left + r.width * rnd(0.1, 0.9), r.top - rnd(0, 16), null, 1300);
      if (!m) continue;
      m.style.setProperty('--c', c || '#f4d8ff');
      m.style.setProperty('--dx', `${rnd(-12, 12)}px`);
      m.style.setProperty('--dy', `${r.height * rnd(0.5, 0.9)}px`);
      m.style.animationDelay = `${Math.round(rnd(0, 350))}ms`;
      m.style.animationDuration = `${Math.round(rnd(700, 950))}ms`;
    }
  }

  /** Dibuja la marca de la habilidad sobre el blanco. Devuelve true si reemplaza al dibujo genérico del estado. */
  function land(key, look, effect) {
    const k = K();
    if (!k || !look || !look.land) return false;
    const r = k.spriteRect(key);
    if (!r) return false;
    const c = look.c || '#fff';
    const { x, y } = pt(r, 0.5);
    if (look.land === 'sleep' || look.land === 'dustsleep') {
      if (A.PixelFx?.hit('sleep', r)) {
        if (look.land === 'dustsleep' && !A.BattleArt?.effect('rise',{x,y,r},c,760,'star',6)) dustFall(k, r, c);
        k.playCardFx(key, 'sk-card-sleep', 1400);
        return true;
      }
    }
    if ((look.land === 'web' || look.land === 'hearts') && A.PixelFx?.hit(look.land, r)) return true;
    if (look.land === 'mind' && A.PixelFx?.hit('dark', r)) return true;
    if (look.land === 'mute' && A.SealFx?.status(r, 'silence')) return true;
    if (look.land === 'smoke' && A.SealFx?.status(r, 'blind')) return true;
    if (look.land === 'ring' && effect === 'curse' && A.BattleArt?.effect('rune',{x,y,r},c,880)) return true;
    if (look.land === 'ring' && A.SealFx?.status(r, effect)) return true;
    switch (look.land) {
      case 'sleep': zzz(k, r, c); k.playCardFx(key, 'sk-card-sleep', 1400); return effect === 'stun';
      case 'dustsleep': dustFall(k, r, c); k.later(300, () => zzz(k, r, c)); k.playCardFx(key, 'sk-card-sleep', 1400); return effect === 'stun';
      case 'hearts': {
        for (let i = 0; i < 6; i++) {
          const h = k.spawn('sk-heart-orbit', x, r.top + r.height * 0.18, A.ItemSprites && A.ItemSprites.icon ? A.ItemSprites.icon('heart', { size: 18 }) : '', 1500);
          if (h) { h.style.setProperty('--w', `${Math.max(40, r.width * 0.55)}px`); h.style.animationDelay = `${-i * 200}ms`; }
        }
        return effect === 'stun';
      }
      case 'stone': {
        k.playCardFx(key, 'sk-card-stone', 1500);
        if (A.BattleArt?.effect('shards',{x,y,r},'stone',760)) return true;
        const cr = k.spawn('sk-stone-crack', x, y, null, 1400);
        if (cr) { cr.style.width = `${r.width * 0.8}px`; cr.style.height = `${r.height * 0.8}px`; }
        return effect === 'stun';
      }
      case 'web': {
        const w = k.spawn('sk-web-land', x, y, SVG.web, 1400);
        if (w) { const s = Math.max(60, Math.min(r.width, r.height) * 0.95); w.style.width = w.style.height = `${s}px`; }
        return false;
      }
      case 'zap': {
        if (A.PixelFx?.hit('shock',r)) { k.playCardFx(key, 'fx-stun', 600); return true; }
        for (let i = 0; i < 4; i++) {
          const z = k.spawn('sk-zap-land', r.left + r.width * rnd(0.2, 0.8), r.top + r.height * rnd(0.2, 0.8), SVG.zap, 600);
          if (z) { z.style.transform = `rotate(${rnd(0, 360)}deg)`; z.style.animationDelay = `${i * 90}ms`; }
        }
        k.playCardFx(key, 'fx-stun', 600);
        return false;
      }
      case 'ring': case 'mind': {
        for (let i = 0; i < (look.land === 'mind' ? 3 : 2); i++) {
          const g = k.spawn(`sk-ring${look.land === 'mind' ? ' is-mind' : ''}`, x, r.top + r.height * 0.35, null, 1000);
          if (g) { g.style.setProperty('--c', c); g.style.setProperty('--w', `${Math.max(50, r.width * 0.8)}px`); g.style.animationDelay = `${i * 180}ms`; }
        }
        return false;
      }
      case 'mute': {
        const m = k.spawn('sk-mute', x, r.top + r.height * 0.2, SVG.mute, 1300);
        if (m) m.style.setProperty('--c', c);
        return false;
      }
      case 'smoke': {
        for (let i = 0; i < 6; i++) {
          const s = k.spawn('sk-smoke', r.left + r.width * rnd(0.25, 0.75), r.top + r.height * rnd(0.2, 0.45), null, 1400);
          if (!s) continue;
          s.style.setProperty('--c', c);
          s.style.animationDelay = `${Math.round(rnd(0, 250))}ms`;
        }
        return false;
      }
      case 'flash': {
        if (A.PixelFx?.hit('holy', r)) return true;
        const rays = k.spawn('sk-rays', x, r.top + r.height * 0.35, null, 900);
        if (rays) rays.style.setProperty('--w', `${Math.max(80, r.width * 1.2)}px`);
        return false;
      }
      case 'tractor': {
        const ar = k.arenaRect && k.arenaRect();
        const top = ar ? ar.top : r.top - 120;
        if (A.BattleArt?.animate('orbital',{x,y:top},{x,y,r},'plasma',920)) {
          k.playCardFx(key,'sk-card-lift',1400);
          return true;
        }
        const b = k.spawn('sk-tractor', x, top, null, 1500);
        if (b) { b.style.width = `${Math.max(50, r.width * 0.8)}px`; b.style.height = `${r.bottom - top}px`; }
        k.playCardFx(key, 'sk-card-lift', 1400);
        return effect === 'stun';
      }
      default: return false;
    }
  }

  /** Lo resistió: la habilidad se deshace en el aire antes de tocarlo. */
  function resist(key, look) {
    const k = K();
    if (!k || !look) return;
    const r = k.spriteRect(key);
    if (!r) return;
    if (A.BattleArt?.effect('shards',k.centerOf(key),look.c||'steel',530)) return;
    for (let i = 0; i < 10; i++) {
      const m = k.spawn('sk-puff', r.left + r.width / 2 + rnd(-12, 12), r.top + r.height * 0.4 + rnd(-12, 12), null, 900);
      if (!m) continue;
      const a = rnd(0, Math.PI * 2);
      m.style.setProperty('--c', look.c || '#fff');
      m.style.setProperty('--dx', `${Math.cos(a) * rnd(30, 60)}px`);
      m.style.setProperty('--dy', `${Math.sin(a) * rnd(20, 45)}px`);
    }
  }

  // ---------------- Lo que llama combat-fx.js ----------------

  /** La habilidad sale de quien la usa hacia su blanco (fx.kind 'cast' con look y target). */
  function cast(entry, delay) {
    const fx = entry && entry.fx;
    if (!fx || !fx.look || !fx.target || fx.target === fx.actor) return;
    const look = lookOf(fx.look);
    const k = K();
    if (!look || !k) return;
    k.later(Math.max(0, delay), () => fly(look, fx.actor, fx.target));
  }

  /** Cuánto tarda en llegar (para que el estado aparezca recién al tocar). */
  function flyMs(entry) {
    const fx = entry && entry.fx;
    if (!fx || !fx.look || !fx.target) return 0;
    const look = lookOf(fx.look);
    return look && look.fly ? FLY_MS + 80 : 0;
  }

  /** Nombre del estado según quién lo puso (Dormido en vez de Paralizado...). */
  function label(src, effect) {
    const look = src ? LOOK[src] : null;
    return look && effect === 'stun' && look.stun ? look.stun : null;
  }

  A.SkillFx = {
    cast, flyMs, label,
    land: (key, src, effect) => land(key, lookOf(src), effect),
    resist: (key, src) => resist(key, lookOf(src)),
    lookOf, LOOK, FLY_MS,
  };
})(window.Aventurs);
