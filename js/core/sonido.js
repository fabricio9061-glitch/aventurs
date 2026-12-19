/* ============================================================
   Aventurs — Sonido y música (v3.33.0)

   Todo se fabrica en el navegador con WebAudio: no hay archivos de
   audio (nada que bajar, nada con licencia rara).

     · Efectos de pelea: dado, golpes según el arma o la boca, críticos,
       esquivas, hechizos por elemento, curas, estados, muertes, pasivas…
       Los llama js/views/combat-fx.js con A.Sound.fight(entry, tiempos).
     · Ambiente por lugar: viento, agua, pájaros, grillos, gotas…
     · Música: un tema que se va armando solo según dónde estés
       (pueblo, campo, lugares oscuros, mágicos, mar, desierto),
       otro para pelear y otro para los jefes.

   Es de esta compu, no de la partida: localStorage 'aventurs:sound'
     { on, music, sfx, amb }   volúmenes de 0 a 1

   En el celular el navegador no deja sonar nada hasta que tocás la
   pantalla: arranca con el primer toque o tecla.
   ============================================================ */

(function (A) {
  'use strict';

  const KEY = 'aventurs:sound';
  const DEF = { on: true, music: 0.5, sfx: 0.75, amb: 0.5 };

  let prefs = load();
  let ctx = null;
  let master = null;
  let noiseBuf = null;
  const bus = {};
  let unlocked = false;
  let loopTimer = null;
  let moodTimer = null;
  const lastAt = {};

  function load() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
      const n = (x, d) => (typeof x === 'number' && x >= 0 && x <= 1 ? x : d);
      return { on: v.on !== false, music: n(v.music, DEF.music), sfx: n(v.sfx, DEF.sfx), amb: n(v.amb, DEF.amb) };
    } catch (e) { return Object.assign({}, DEF); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) { /* nada */ } }

  function supported() { return typeof window !== 'undefined' && !!(window.AudioContext || window.webkitAudioContext); }

  // ---------------------------------------------------------------
  // El "mezclador": efectos, música y ambiente por separado
  // ---------------------------------------------------------------

  function impulse(sec, decay) {
    const len = Math.floor(ctx.sampleRate * sec);
    const b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return b;
  }

  function makeBus(name, wetSec) {
    const out = ctx.createGain();
    const dry = ctx.createGain();
    dry.connect(out);
    let wet = null;
    if (wetSec) {
      const conv = ctx.createConvolver();
      conv.buffer = impulse(wetSec, 2.6);
      wet = ctx.createGain();
      wet.connect(conv);
      conv.connect(out);
    }
    out.connect(master);
    bus[name] = { out, dry, wet };
  }

  function curve(v) { return v * v; }
  function applyVolumes(soft) {
    if (!ctx) return;
    const t = ctx.currentTime;
    const on = prefs.on ? 1 : 0;
    const set = (g, v) => { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(v, t, soft ? 0.25 : 0.03); };
    set(bus.sfx.out, curve(prefs.sfx) * on * 1.8);
    set(bus.music.out, curve(prefs.music) * on * 4);
    set(bus.amb.out, curve(prefs.amb) * on * 3 * (mood && mood.fight ? 0.35 : 1));
  }

  function ensure() {
    if (ctx) return ctx;
    if (!supported()) return null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch (e) { return null; }
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 4;
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(comp);
    comp.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    makeBus('sfx', 1.4);
    makeBus('music', 2.4);
    makeBus('amb', 0);
    applyVolumes(false);
    return ctx;
  }

  function ready() { return !!(ctx && unlocked && prefs.on && ctx.state === 'running'); }

  /** El primer toque o tecla "despierta" el audio (el celular lo exige). */
  function unlock() {
    if (!ensure()) return;
    if (ctx.state !== 'running') { try { ctx.resume(); } catch (e) { /* nada */ } }
    if (unlocked) return;
    unlocked = true;
    // un sonido mudo dentro del toque (iOS)
    try {
      const s = ctx.createBufferSource();
      s.buffer = ctx.createBuffer(1, 1, 22050);
      s.connect(ctx.destination);
      s.start(0);
    } catch (e) { /* nada */ }
    if (!loopTimer) loopTimer = setInterval(schedule, 90);
    if (!moodTimer) moodTimer = setInterval(checkMood, 900);
    checkMood();
  }

  // ---------------------------------------------------------------
  // Piezas básicas
  // ---------------------------------------------------------------

  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const rnd = (a, b) => a + Math.random() * (b - a);

  function route(node, o) {
    const b = bus[o.bus || 'sfx'];
    if (o.pan && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, o.pan));
      node.connect(p);
      node = p;
    }
    node.connect(o.dest || b.dry);
    if (o.send && b.wet) {
      const s = ctx.createGain();
      s.gain.value = o.send;
      node.connect(s);
      s.connect(b.wet);
    }
  }

  function env(g, t, dur, peak, a, hold) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    if (hold) g.gain.setValueAtTime(peak, t + a + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }

  /** Un tono: o = { type, f, f2, glide, g, a, hold, lp, q, vib, bus, send, pan, detune } */
  function tone(t, dur, o) {
    const os = ctx.createOscillator();
    os.type = o.type || 'sine';
    os.frequency.setValueAtTime(Math.max(20, o.f), t);
    if (o.f2) os.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t + (o.glide || dur));
    if (o.detune) os.detune.value = o.detune;
    const g = ctx.createGain();
    env(g, t, dur, o.g != null ? o.g : 0.2, o.a != null ? o.a : 0.005, o.hold);
    let node = os;
    if (o.lp) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(o.lp, t);
      if (o.lp2) f.frequency.exponentialRampToValueAtTime(o.lp2, t + dur);
      f.Q.value = o.q || 0.7;
      node.connect(f);
      node = f;
    }
    if (o.vib) {
      const l = ctx.createOscillator();
      const lg = ctx.createGain();
      l.frequency.value = o.vib[0];
      lg.gain.value = o.vib[1];
      l.connect(lg); lg.connect(os.frequency);
      l.start(t); l.stop(t + dur + 0.05);
    }
    node.connect(g);
    route(g, o);
    os.start(t);
    os.stop(t + dur + 0.05);
  }

  /** Un soplido de ruido filtrado: o = { ft, f, f2, q, g, a, hold, bus, send, pan } */
  function noise(t, dur, o) {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = o.ft || 'bandpass';
    f.frequency.setValueAtTime(o.f || 1000, t);
    if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + (o.glide || dur));
    f.Q.value = o.q != null ? o.q : 1;
    const g = ctx.createGain();
    env(g, t, dur, o.g != null ? o.g : 0.2, o.a != null ? o.a : 0.004, o.hold);
    src.connect(f); f.connect(g);
    route(g, o);
    src.start(t, Math.random() * 1.5);
    src.stop(t + dur + 0.05);
  }

  /** Para no amontonar el mismo sonido 10 veces en el mismo instante. */
  function allow(name, t, gap) {
    const k = `${name}`;
    if (lastAt[k] != null && Math.abs(t - lastAt[k]) < (gap || 0.035)) return false;
    lastAt[k] = t;
    return true;
  }

  // ---------------------------------------------------------------
  // Efectos
  // ---------------------------------------------------------------

  const thud = (t, f, g, d) => tone(t, d || 0.18, { f, f2: f * 0.45, g: g || 0.5, a: 0.002 });
  const swish = (t, f1, f2, g, d) => noise(t, d || 0.16, { ft: 'bandpass', f: f1, f2, q: 1.4, g: g || 0.3, a: 0.02 });

  const HIT = {
    slash(t, k) { swish(t - 0.06, 3200, 900, 0.32 * k, 0.15); noise(t, 0.09, { ft: 'highpass', f: 2500, g: 0.25 * k }); thud(t, 170, 0.35 * k); tone(t, 0.25, { type: 'triangle', f: 1900, f2: 1700, g: 0.05 * k, send: 0.2 }); },
    chop(t, k) { swish(t - 0.08, 1800, 500, 0.3 * k, 0.16); thud(t, 120, 0.6 * k, 0.22); noise(t, 0.12, { ft: 'bandpass', f: 900, q: 2, g: 0.35 * k }); for (let i = 0; i < 3; i++) noise(t + 0.08 + i * 0.05, 0.04, { ft: 'bandpass', f: rnd(1500, 3000), q: 3, g: 0.08 * k }); },
    smash(t, k) { tone(t, 0.42, { f: 95, f2: 36, g: 0.75 * k, a: 0.002 }); noise(t, 0.3, { ft: 'lowpass', f: 700, f2: 120, g: 0.45 * k }); noise(t + 0.02, 0.12, { ft: 'bandpass', f: 1600, q: 1, g: 0.12 * k }); },
    thrust(t, k) { swish(t - 0.05, 2400, 4200, 0.22 * k, 0.1); noise(t, 0.05, { ft: 'highpass', f: 3500, g: 0.28 * k }); thud(t, 220, 0.28 * k, 0.12); },
    stab(t, k) { for (let i = 0; i < 2; i++) { noise(t + i * 0.11, 0.05, { ft: 'highpass', f: 3000, g: 0.25 * k }); thud(t + i * 0.11, 240, 0.25 * k, 0.1); } },
    arrow(t, k) { noise(t, 0.05, { ft: 'bandpass', f: 1800, q: 3, g: 0.3 * k }); thud(t, 260, 0.35 * k, 0.12); tone(t + 0.01, 0.22, { type: 'triangle', f: 300, f2: 280, g: 0.06 * k, vib: [28, 25] }); },
    bite(t, k) { for (let i = 0; i < 2; i++) { noise(t + i * 0.06, 0.05, { ft: 'bandpass', f: 1300, q: 2, g: 0.3 * k }); thud(t + i * 0.06, 140, 0.3 * k, 0.1); } tone(t, 0.28, { type: 'sawtooth', f: 85, f2: 70, g: 0.12 * k, lp: 500, vib: [30, 12] }); },
    claw(t, k) { for (let i = 0; i < 3; i++) swish(t - 0.05 + i * 0.045, 3800, 1400, 0.22 * k, 0.09); thud(t + 0.05, 180, 0.25 * k, 0.12); },
    peck(t, k) { for (let i = 0; i < 3; i++) noise(t + i * 0.07, 0.03, { ft: 'bandpass', f: 2600, q: 4, g: 0.35 * k }); },
    punch(t, k) { thud(t, 150, 0.65 * k, 0.16); noise(t, 0.08, { ft: 'lowpass', f: 1400, g: 0.35 * k }); },
    staff(t, k) { thud(t, 200, 0.4 * k, 0.14); [84, 88, 91].forEach((m, i) => tone(t + 0.03 + i * 0.04, 0.3, { f: mtof(m), g: 0.06 * k, send: 0.4 })); },
  };

  function hit(kind, t, crit, hero) {
    if (!allow(`hit:${kind}`, t)) return;
    const k = crit ? 1.25 : 1;
    (HIT[kind] || HIT.slash)(t, k);
    if (hero) tone(t + 0.02, 0.22, { type: 'triangle', f: 160, f2: 90, g: 0.18, lp: 800 });
    if (crit) critSting(t);
  }

  function critSting(t) {
    tone(t, 0.55, { f: 70, f2: 30, g: 0.7, a: 0.002 });
    noise(t, 0.35, { ft: 'lowpass', f: 1800, f2: 200, g: 0.35 });
    tone(t + 0.01, 0.6, { type: 'square', f: mtof(88), g: 0.06, lp: 4000, send: 0.5 });
    tone(t + 0.01, 0.6, { type: 'square', f: mtof(95), g: 0.04, lp: 4000, send: 0.5 });
  }

  /** El elemento del arma suena un poquito al pegar. */
  function elementTouch(el, t) {
    const S = SPELL[el];
    if (S && S.touch) S.touch(t);
  }

  const SPELL = {
    fire: {
      hit(t, k) { noise(t, 0.6, { ft: 'lowpass', f: 400, f2: 2400, glide: 0.15, g: 0.5 * k, a: 0.01, send: 0.2 }); for (let i = 0; i < 9; i++) noise(t + rnd(0.05, 0.6), 0.02, { ft: 'highpass', f: 2500, g: rnd(0.05, 0.15) }); tone(t, 0.4, { f: 120, f2: 50, g: 0.4 }); },
      touch(t) { for (let i = 0; i < 5; i++) noise(t + rnd(0.02, 0.3), 0.02, { ft: 'highpass', f: 2500, g: 0.08 }); noise(t, 0.3, { ft: 'lowpass', f: 900, g: 0.12 }); },
    },
    ice: {
      hit(t, k) { [96, 100, 103, 108, 99].forEach((m, i) => tone(t + i * 0.035, 0.5, { type: 'triangle', f: mtof(m + rnd(-0.2, 0.2)), g: 0.08 * k, send: 0.6 })); noise(t, 0.25, { ft: 'highpass', f: 5000, g: 0.2 * k }); tone(t, 0.2, { f: 300, f2: 140, g: 0.25 }); },
      touch(t) { [100, 105].forEach((m, i) => tone(t + i * 0.04, 0.3, { type: 'triangle', f: mtof(m), g: 0.05, send: 0.5 })); },
    },
    shock: {
      hit(t, k) { for (let i = 0; i < 6; i++) tone(t + i * 0.035, 0.07, { type: 'sawtooth', f: rnd(80, 400), f2: rnd(800, 2000), g: 0.12 * k, lp: 5000 }); noise(t, 0.35, { ft: 'bandpass', f: 3000, q: 0.5, g: 0.3 * k }); tone(t + 0.05, 0.4, { f: 90, f2: 40, g: 0.35 }); },
      touch(t) { for (let i = 0; i < 3; i++) tone(t + i * 0.04, 0.05, { type: 'sawtooth', f: rnd(200, 600), f2: 1600, g: 0.06, lp: 4000 }); },
    },
    poison: {
      hit(t, k) { for (let i = 0; i < 7; i++) { const f = rnd(300, 700); tone(t + i * 0.06, 0.1, { f, f2: f * 2.2, g: 0.12 * k }); } noise(t, 0.4, { ft: 'lowpass', f: 600, g: 0.2 * k }); },
      touch(t) { for (let i = 0; i < 3; i++) { const f = rnd(300, 600); tone(t + i * 0.07, 0.08, { f, f2: f * 2, g: 0.06 }); } },
    },
    holy: {
      hit(t, k) { [79, 83, 86, 91].forEach((m) => tone(t, 1.1, { f: mtof(m), g: 0.07 * k, a: 0.04, send: 0.8, vib: [5, 3] })); noise(t, 0.6, { ft: 'highpass', f: 6000, g: 0.08 * k, a: 0.05 }); tone(t, 0.3, { f: 200, f2: 100, g: 0.25 }); },
      touch(t) { [86, 91].forEach((m) => tone(t, 0.5, { f: mtof(m), g: 0.05, send: 0.6 })); },
    },
    dark: {
      hit(t, k) { [45, 46, 52].forEach((m) => tone(t, 0.9, { type: 'sawtooth', f: mtof(m), f2: mtof(m - 5), g: 0.08 * k, lp: 900, a: 0.03, send: 0.4 })); noise(t, 0.6, { ft: 'bandpass', f: 400, f2: 150, q: 2, g: 0.25 * k }); },
      touch(t) { tone(t, 0.4, { type: 'sawtooth', f: mtof(45), f2: mtof(40), g: 0.06, lp: 700 }); },
    },
    arcane: {
      hit(t, k) { [84, 88, 91, 96, 100].forEach((m, i) => tone(t + i * 0.03, 0.45, { f: mtof(m), g: 0.07 * k, send: 0.6, vib: [7, 6] })); tone(t, 0.3, { f: 180, f2: 80, g: 0.3 }); noise(t, 0.2, { ft: 'bandpass', f: 2000, q: 1, g: 0.12 }); },
      touch(t) { [91, 96].forEach((m, i) => tone(t + i * 0.04, 0.3, { f: mtof(m), g: 0.05, send: 0.5 })); },
    },
    bleed: {
      hit(t, k) { noise(t, 0.2, { ft: 'lowpass', f: 900, f2: 300, q: 4, g: 0.35 * k }); thud(t, 120, 0.3 * k); },
      touch(t) { noise(t + 0.04, 0.12, { ft: 'lowpass', f: 700, f2: 250, q: 5, g: 0.15 }); },
    },
  };
  SPELL.cold = SPELL.ice;

  function cast(t, el) {
    if (!allow('cast', t, 0.1)) return;
    const base = el === 'dark' ? 48 : el === 'fire' ? 55 : 60;
    tone(t, 0.45, { type: 'triangle', f: mtof(base), f2: mtof(base + 19), g: 0.1, a: 0.05, send: 0.5, vib: [9, 8] });
    noise(t, 0.4, { ft: 'bandpass', f: 600, f2: 3000, q: 2, g: 0.12, a: 0.1 });
  }

  function spell(el, t, crit, small) {
    if (!allow(`spell:${el}`, t, small ? 0.08 : 0.04)) return;
    const S = SPELL[el] || SPELL.arcane;
    S.hit(t, (crit ? 1.2 : 1) * (small ? 0.6 : 1));
    if (crit) critSting(t);
  }

  function whoosh(t) {
    if (!allow('whoosh', t)) return;
    noise(t - 0.05, 0.28, { ft: 'bandpass', f: 400, f2: 1800, q: 1.2, g: 0.3, a: 0.06 });
  }

  function fumble(t) {
    tone(t, 0.45, { type: 'triangle', f: 330, f2: 110, g: 0.18 });
    tone(t + 0.12, 0.35, { type: 'triangle', f: 260, f2: 90, g: 0.14 });
    thud(t + 0.3, 90, 0.4);
  }

  function dice(t) {
    if (!allow('dice', t, 0.3)) return;
    for (let i = 0; i < 7; i++) {
      const tt = t + i * 0.07 + rnd(-0.01, 0.01);
      noise(tt, 0.025, { ft: 'bandpass', f: rnd(2200, 4200), q: 5, g: 0.16 * (1 - i / 10) });
    }
    noise(t + 0.52, 0.04, { ft: 'bandpass', f: 1800, q: 3, g: 0.22 });
    thud(t + 0.52, 300, 0.12, 0.06);
  }

  function arp(t, notes, o) {
    notes.forEach((m, i) => tone(t + i * (o.step || 0.07), o.dur || 0.5, { type: o.type || 'triangle', f: mtof(m), g: o.g || 0.1, send: o.send != null ? o.send : 0.5, a: 0.006 }));
  }

  function heal(t, mana) {
    if (!allow(mana ? 'mana' : 'heal', t, 0.12)) return;
    if (mana) arp(t, [76, 81, 84, 88, 93], { type: 'sine', g: 0.08, step: 0.06, dur: 0.7, send: 0.7 });
    else arp(t, [72, 76, 79, 84, 88], { g: 0.08, step: 0.07, dur: 0.7 });
    noise(t, 0.6, { ft: 'highpass', f: 6000, g: 0.05, a: 0.1 });
  }

  function buff(t) {
    if (!allow('buff', t, 0.12)) return;
    tone(t, 0.5, { type: 'square', f: mtof(67), g: 0.05, lp: 2500, send: 0.4 });
    tone(t + 0.09, 0.6, { type: 'square', f: mtof(74), g: 0.05, lp: 2500, send: 0.4 });
    tone(t + 0.18, 0.8, { type: 'square', f: mtof(79), g: 0.05, lp: 2500, send: 0.5 });
  }

  function passive(t) {
    if (!allow('passive', t, 0.15)) return;
    tone(t, 0.7, { f: mtof(88), g: 0.07, send: 0.7 });
    tone(t + 0.1, 0.9, { f: mtof(95), g: 0.06, send: 0.7 });
  }

  const STATUS_EL = { poison: 'poison', corrode: 'poison', fire: 'fire', bleed: 'bleed', cold: 'ice', shock: 'shock', curse: 'dark', fear: 'dark', noheal: 'dark', blind: 'holy', silence: 'dark' };

  function tick(effect, t) {
    if (!allow(`tick:${effect}`, t, 0.08)) return;
    const el = STATUS_EL[effect] || 'poison';
    SPELL[el].touch(t);
    thud(t, 160, 0.15, 0.1);
  }

  function status(effect, t) {
    if (!allow(`status:${effect}`, t, 0.1)) return;
    if (effect === 'stun' || effect === 'prone') return stun(t);
    if (effect === 'rally' || effect === 'fury' || effect === 'guard' || effect === 'vigor' || effect === 'immune') return buff(t);
    if (effect === 'grab') { noise(t, 0.3, { ft: 'lowpass', f: 500, g: 0.25 }); tone(t, 0.3, { type: 'sawtooth', f: 70, g: 0.08, lp: 400 }); return; }
    const el = STATUS_EL[effect];
    if (el) { SPELL[el].touch(t); tone(t, 0.5, { type: 'triangle', f: mtof(57), f2: mtof(54), g: 0.08, send: 0.3 }); return; }
    tone(t, 0.4, { type: 'triangle', f: mtof(62), f2: mtof(58), g: 0.08 });
  }

  function stun(t) {
    for (let i = 0; i < 6; i++) tone(t + i * 0.09, 0.12, { f: mtof(i % 2 ? 93 : 98), g: 0.06, send: 0.3 });
    thud(t, 200, 0.3, 0.15);
  }

  function death(t, hero) {
    if (hero) {
      [64, 60, 57, 52].forEach((m, i) => tone(t + i * 0.22, 0.6, { type: 'triangle', f: mtof(m), g: 0.12, send: 0.5 }));
      return;
    }
    tone(t, 0.6, { type: 'sawtooth', f: 220, f2: 50, g: 0.12, lp: 1200, lp2: 200 });
    noise(t + 0.15, 0.5, { ft: 'lowpass', f: 1500, f2: 200, g: 0.3 });
    thud(t + 0.4, 80, 0.5, 0.3);
  }

  function summon(t) {
    noise(t, 0.7, { ft: 'bandpass', f: 200, f2: 1600, q: 2, g: 0.25, a: 0.5 });
    tone(t, 0.8, { type: 'sawtooth', f: mtof(40), f2: mtof(52), g: 0.08, lp: 800, a: 0.5 });
    thud(t + 0.65, 90, 0.4, 0.3);
  }

  function run(t) { for (let i = 0; i < 5; i++) thud(t + i * 0.09, 140 + (i % 2) * 30, 0.2, 0.07); }

  function shield(t) { tone(t, 0.5, { type: 'square', f: mtof(76), g: 0.05, lp: 3000, send: 0.5 }); tone(t, 0.12, { f: 400, f2: 200, g: 0.25 }); }

  function love(t) { arp(t, [79, 83, 86, 91], { type: 'sine', g: 0.09, step: 0.09, dur: 0.5 }); }
  function grumble(t) { tone(t, 0.25, { type: 'sawtooth', f: 110, f2: 90, g: 0.1, lp: 600 }); tone(t + 0.28, 0.3, { type: 'sawtooth', f: 100, f2: 80, g: 0.1, lp: 600 }); }

  function jingle(kind) {
    if (!ready()) return;
    const t = ctx.currentTime + 0.05;
    if (kind === 'victory') {
      const n = [67, 72, 76, 79, 84];
      n.forEach((m, i) => tone(t + i * 0.11, i === n.length - 1 ? 1.2 : 0.3, { type: 'square', f: mtof(m), g: 0.06, lp: 3000, send: 0.4 }));
      [48, 55, 60].forEach((m) => tone(t + 0.44, 1.3, { type: 'triangle', f: mtof(m), g: 0.1, send: 0.3 }));
    } else if (kind === 'defeat') {
      [69, 65, 62, 57].forEach((m, i) => tone(t + i * 0.3, 0.8, { type: 'triangle', f: mtof(m), g: 0.1, send: 0.6 }));
      tone(t, 2, { type: 'sine', f: mtof(38), g: 0.15, a: 0.3 });
    } else if (kind === 'level') {
      [72, 76, 79, 84, 79, 84, 88].forEach((m, i) => tone(t + i * 0.09, 0.4, { type: 'square', f: mtof(m), g: 0.05, lp: 3500, send: 0.5 }));
    } else if (kind === 'fled') {
      run(t);
    }
  }

  // ---------------------------------------------------------------
  // Lo que pasa en la pelea → sonido (lo llama combat-fx.js)
  // w = { at, dice, style } en milisegundos desde ahora
  // ---------------------------------------------------------------

  // ---------------------------------------------------------------
  // v3.41: cada criatura con su voz, cada hechizo con su firma,
  // y el golpe suena según contra qué pegás
  // ---------------------------------------------------------------

  // Vocales (formantes) para las voces: a, e, i, o, u
  const VOWEL = { a: [800, 1150, 2900], e: [400, 1600, 2700], i: [300, 2200, 3000], o: [450, 800, 2830], u: [325, 700, 2530] };
  let distCurve = null;
  function distortion() {
    if (distCurve) return distCurve;
    const n = 1024;
    distCurve = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = (i / n) * 2 - 1; distCurve[i] = Math.tanh(x * 4); }
    return distCurve;
  }

  /**
   * Una voz: una sierra que pasa por la boca (formantes).
   * o = { f, f2, glide, g, a, hold, vowel, size, rough, vib, dist, pan, send, type, breath }
   */
  function vox(t, dur, o) {
    const os = ctx.createOscillator();
    os.type = o.type || 'sawtooth';
    os.frequency.setValueAtTime(Math.max(20, o.f), t);
    if (o.f2) os.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t + (o.glide || dur));
    const stops = [os];
    if (o.vib) {
      const l = ctx.createOscillator(); const lg = ctx.createGain();
      l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1];
      l.connect(lg); lg.connect(os.frequency); stops.push(l);
    }
    let src = os;
    if (o.rough) {
      // aspereza: el volumen tiembla rápido (gruñido)
      const am = ctx.createGain(); am.gain.value = 0.55;
      const l = ctx.createOscillator(); const lg = ctx.createGain();
      l.frequency.value = o.rough; lg.gain.value = 0.45;
      l.connect(lg); lg.connect(am.gain); stops.push(l);
      src.connect(am); src = am;
    }
    if (o.dist) {
      const ws = ctx.createWaveShaper(); ws.curve = distortion();
      src.connect(ws); src = ws;
    }
    const mix = ctx.createGain();
    mix.gain.value = 2.2; // la boca se come mucho volumen
    const size = o.size || 1;
    const fm = VOWEL[o.vowel || 'a'];
    fm.forEach((f, i) => {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = f * size; bp.Q.value = 6 + i * 2;
      const gg = ctx.createGain(); gg.gain.value = [1, 0.6, 0.25][i] * 2.2;
      src.connect(bp); bp.connect(gg); gg.connect(mix);
    });
    const g = ctx.createGain();
    env(g, t, dur, o.g != null ? o.g : 0.25, o.a != null ? o.a : 0.03, o.hold);
    mix.connect(g);
    route(g, o);
    stops.forEach((s) => { s.start(t); s.stop(t + dur + 0.05); });
    if (o.breath) noise(t, dur * 0.9, { ft: 'bandpass', f: fm[1] * size, q: 1.5, g: o.breath, a: o.a || 0.03, pan: o.pan });
  }

  // ---- Qué voz tiene cada criatura ----

  const VOICE_RX = [
    [/esquelet|huesos|osario/, 'bones'],
    [/murci[eé]lago/, 'squeak'],
    [/\bloro\b|gaviota/, 'bird'],
    [/cultista|sacerdote|\bmago\b|bruja|bandido|contrabandista|contramaestre|grumete|\bpirata|cazador de la tribu|aprendiz/, 'man'],
    [/vampir|nigromante|\blich\b|caballero de la muerte|caballero del abismo|rey de la escarcha|barquero|momia real|heraldo/, 'lord'],
    [/drag[oó]n|draco|wyrm|wyvern|guiverno|dracolich|sierpe|drac[oó]nido/, 'dragon'],
    [/esquelet|huesos|osario/, 'bones'],
    [/zombi|necr[oó]fago|momia|ghoul|cad[aá]ver|ahogado|resucitad|siervo de sangre/, 'zombie'],
    [/fantasma|espectro|\balma|aparici|banshee|esp[ií]ritu|sombra|wisp|fuego fatuo|lamento|pesadilla/, 'ghost'],
    [/g[oó]lem|aut[oó]mata|armadura viva|constructo|g[aá]rgola|engranaje|m[aá]quina|robot|\bdron|androide|mec[aá]nic/, 'metal'],
    [/slime|limo|baba|gelatin|cieno|lodo|sanguijuela/, 'ooze'],
    [/demonio|diablo|diablillo|\bimp\b|[ií]ncubo|s[uú]cubo|infernal|balrog|torturador|pecado/, 'demon'],
    [/kraken|leviat|tibur[oó]n|calamar|pulpo|medusa|cangrejo|\bpez\b|anguila|ballena|sirena|trit[oó]n|cthulhu|profundo/, 'water'],
    [/murci[eé]lago|\brata\b|rat[oó]n|ardilla|conejo|liebre/, 'squeak'],
    [/ara[ñn]a|escorpi|escarab|hormiga|avispa|abeja|mosc|ciempi|langost|mantis|insect|gusano|larva|polilla|colmena|enjambre/, 'bug'],
    [/pterod|loro|cuervo|[aá]guila|halc[oó]n|b[uú]ho|grifo|harp[ií]a|arp[ií]a|\bave\b|p[aá]jaro|f[eé]nix|buitre|gaviota|lechuza|\broc\b|cocatriz/, 'bird'],
    [/saurio|raptor|triceratops|dilofo|compsognato|\brex\b/, 'roar'],
    [/serpiente|v[ií]bora|cobra|lagart|cocodr|basilisco|naga|salamandra|tortuga|sapo/, 'hiss'],
    [/lobo|perro|chacal|hiena|zorro|\bcan\b|sabueso|warg|huargo|cerbero|cancerbero|lic[aá]ntropo|kitsune/, 'dog'],
    [/\boso\b|tigre|le[oó]n|pantera|jaguar|leopardo|mant[ií]cora|quimera|bestia|behemot|mamut|esfinge|tarrasca|panda|gato/, 'roar'],
    [/jabal[ií]|\bcerdo|\btoro\b|minotauro|b[uú]falo|carnero|cabra|ciervo|alce|unicornio|caballo|pegaso/, 'grunt'],
    [/gigante|ogro|troll|ettin|c[ií]clope|tit[aá]n|coloso|yeti|devorador de mundos/, 'giant'],
    [/hada|duende|pixie|n[ií]nfa|dr[ií]ade/, 'fey'],
    [/[aá]ngel|serafin|seraf[ií]n|querub|celestial|valquiria|principado|potestad|virtud|dominaci|trono|\bdios\b/, 'angel'],
    [/[aá]rbol|\bent\b|treant|planta|hongo|seta|enredadera|mandr[aá]gora/, 'plant'],
    [/goblin|kobold|gnomo|trasgo/, 'goblin'],
    [/alien|marciano|\bgris\b|xeno|estelar|mente colmena/, 'alien'],
    [/contemplador|horror|aberraci/, 'weird'],
    [/djinn|genio|elemental del aire|elemental del rayo/, 'wind'],
  ];
  const FAMILY_VOICE = [
    ['dragon', 'dragon'], ['undead', 'zombie'], ['spirit', 'ghost'], ['demon', 'demon'], ['construct', 'metal'], ['ooze', 'ooze'],
    ['giant', 'giant'], ['insect', 'bug'], ['reptile', 'hiss'], ['aquatic', 'water'], ['marine', 'water'], ['plant', 'plant'],
    ['fey', 'fey'], ['celestial', 'angel'], ['alien', 'alien'], ['aberration', 'weird'], ['elemental', 'elemental'],
    ['flying', 'bird'], ['beast', 'roar'], ['goblinoid', 'goblin'], ['humanoid', 'man'], ['arcane', 'weird'],
  ];

  const voiceCache = {};
  function profileOf(d) {
    if (!d) return { kind: 'man', size: 1, pitch: 1 };
    const id = d.id || d.species || d.name || '';
    const ck = `${id}|${d.category || ''}`;
    if (voiceCache[ck]) return voiceCache[ck];
    const txt = `${d.id || ''} ${d.species || ''} ${d.name || ''}`.toLowerCase().replace(/_/g, ' ');
    const fam = (d.family || []).concat(d.tags || []);
    let kind = null;
    for (const [rx, k] of VOICE_RX) if (rx.test(txt)) { kind = k; break; }
    if (!kind) for (const [f, k] of FAMILY_VOICE) if (fam.includes(f)) { kind = k; break; }
    if (kind === 'elemental') {
      kind = fam.includes('fire') || /fuego|lava|magma|brasa|ascua/.test(txt) ? 'fire'
        : fam.includes('cold') || /hielo|escarcha|nieve/.test(txt) ? 'ice'
          : /agua|marea|ola/.test(txt) ? 'water'
            : /aire|viento|tormenta|rayo/.test(txt) ? 'wind'
              : fam.includes('arcane') || fam.includes('magic') || /arcan/.test(txt) ? 'weird' : 'rock';
    }
    if (kind === 'man' && fam.includes('undead')) kind = 'zombie';
    let size = 1;
    if (fam.includes('small') || (d.tier === 1 && d.category === 'weak')) size = 1.35;
    if (fam.includes('big') || fam.includes('heavy') || fam.includes('giant')) size = 0.75;
    if (fam.includes('legendary') || fam.includes('ancient')) size *= 0.85;
    if (d.category === 'boss') size *= 0.7;
    // cada criatura un poquito distinta, siempre igual
    const pitch = size * (0.88 + (hash(id) % 25) / 100);
    voiceCache[ck] = { kind: kind || 'roar', size, pitch };
    return voiceCache[ck];
  }

  /** Lo que hay detrás de una tarjeta de la pelea (criatura, mascota o héroe). */
  function dataOf(key) {
    const k = String(key || '');
    const S = A.State || {};
    const c = S.combat;
    if (k.startsWith('enemy:') && c && c.enemies) return c.enemies.find((e) => `enemy:${e.instanceId}` === k) || null;
    if (k === 'pet') return S.player && S.player.pet ? S.player.pet : null;
    if (k.startsWith('pet:') && S.heroById) { const h = S.heroById(k.slice(4)); return h && h.pet ? h.pet : null; }
    return null;
  }

  /**
   * La criatura habla. mood: 'attack' (amenaza), 'hurt' (le duele), 'die' (cae), 'intro' (aparece).
   * k = fuerza (1 normal).
   */
  function cry(prof, mood, t, k) {
    const p = prof.pitch;
    const sz = prof.size;
    const pan = rnd(-0.3, 0.3);
    const L = mood === 'die' ? 1.5 : mood === 'intro' ? 1.3 : mood === 'hurt' ? 0.45 : 0.8; // largo
    const drop = mood === 'die' ? 0.55 : mood === 'hurt' ? 0.8 : 0.92; // cuánto baja el tono
    const up = mood === 'hurt' ? 1.25 : 1;
    const g = (k || 1) * (mood === 'hurt' ? 0.7 : 1);
    switch (prof.kind) {
      case 'dragon':
        vox(t, 1.4 * L, { f: 95 * p * up, f2: 60 * p * drop, g: 0.32 * g, a: 0.08, vowel: 'a', size: 0.55, rough: 38, dist: true, breath: 0.12 * g, send: 0.3, pan });
        vox(t + 0.05, 1.3 * L, { f: 190 * p * up, f2: 120 * p * drop, g: 0.12 * g, a: 0.1, vowel: 'o', size: 0.6, rough: 27, send: 0.3, pan });
        noise(t, 1.2 * L, { ft: 'lowpass', f: 300, f2: 120, g: 0.25 * g, a: 0.1 });
        break;
      case 'roar':
        vox(t, 0.9 * L, { f: 120 * p * up, f2: 80 * p * drop, g: 0.3 * g, a: 0.05, vowel: mood === 'hurt' ? 'e' : 'a', size: 0.7 * sz, rough: 42, breath: 0.08 * g, pan });
        break;
      case 'dog':
        if (mood === 'die') { vox(t, 1.1, { f: 520 * p, f2: 300 * p, g: 0.16 * g, a: 0.05, vowel: 'u', size: 0.9, type: 'triangle', vib: [5, 10], pan }); break; }
        if (mood === 'hurt') { vox(t, 0.25, { f: 700 * p, f2: 500 * p, g: 0.16 * g, a: 0.005, vowel: 'i', size: 0.9, pan }); break; }
        if (mood === 'intro') { vox(t, 1.6, { f: 380 * p, f2: 620 * p, glide: 0.6, g: 0.14 * g, a: 0.15, vowel: 'u', size: 0.9, type: 'triangle', vib: [5, 9], send: 0.5, pan }); break; }
        for (let i = 0; i < 2; i++) vox(t + i * 0.17, 0.14, { f: 280 * p, f2: 200 * p, g: 0.25 * g, a: 0.004, vowel: 'a', size: 0.85, rough: 30, pan });
        vox(t + 0.36, 0.5, { f: 90 * p, f2: 80 * p, g: 0.16 * g, a: 0.04, vowel: 'o', size: 0.75, rough: 40, pan });
        break;
      case 'grunt':
        for (let i = 0; i < (mood === 'hurt' ? 1 : 2); i++) vox(t + i * 0.2, 0.22 * (mood === 'die' ? 3 : 1), { f: 140 * p * up, f2: 100 * p * drop, g: 0.26 * g, a: 0.01, vowel: 'o', size: 0.8 * sz, rough: 55, breath: 0.06, pan });
        break;
      case 'squeak':
        for (let i = 0; i < (mood === 'die' ? 1 : 3); i++) tone(t + i * 0.08, mood === 'die' ? 0.5 : 0.07, { type: 'triangle', f: 2600 * p * up, f2: (mood === 'die' ? 1500 : 3400) * p, g: 0.08 * g, pan });
        break;
      case 'bug': {
        const n = mood === 'die' ? 14 : 9;
        for (let i = 0; i < n; i++) noise(t + i * 0.03, 0.018, { ft: 'bandpass', f: rnd(2500, 4500) * p, q: 6, g: 0.18 * g * (mood === 'die' ? 1 - i / n : 1), pan });
        tone(t, 0.4 * L, { type: 'sawtooth', f: 180 * p, g: 0.04 * g, lp: 2500, vib: [40, 30], pan });
        break;
      }
      case 'hiss':
        noise(t, 0.7 * L, { ft: 'highpass', f: 3200, g: 0.2 * g, a: 0.08, pan });
        if (mood !== 'hurt') tone(t, 0.5 * L, { type: 'sawtooth', f: 70 * p, g: 0.06 * g, lp: 600, vib: [20, 5] });
        break;
      case 'bird':
        if (mood === 'die') { vox(t, 0.6, { f: 1400 * p, f2: 600 * p, g: 0.13 * g, a: 0.01, vowel: 'a', size: 1.6, pan }); break; }
        for (let i = 0; i < (mood === 'hurt' ? 1 : 2); i++) vox(t + i * 0.22, 0.2, { f: 1100 * p * up, f2: 800 * p, g: 0.14 * g, a: 0.008, vowel: 'a', size: 1.5, rough: 70, pan });
        break;
      case 'zombie':
        vox(t, 1.1 * L, { f: 105 * p * up, f2: 85 * p * drop, g: 0.24 * g, a: 0.2, vowel: mood === 'hurt' ? 'a' : 'o', size: 0.85, rough: 18, breath: 0.08, vib: [3, 4], pan });
        break;
      case 'bones':
        for (let i = 0; i < (mood === 'die' ? 16 : 8); i++) noise(t + i * rnd(0.025, 0.05) + (mood === 'die' ? i * 0.02 : 0), 0.025, { ft: 'bandpass', f: rnd(1200, 2600), q: 5, g: 0.2 * g, pan: rnd(-0.4, 0.4) });
        if (mood === 'intro') vox(t, 0.9, { f: 90 * p, f2: 70 * p, g: 0.1, a: 0.2, vowel: 'u', size: 0.8, rough: 12, send: 0.5 });
        break;
      case 'ghost':
        tone(t, 1.3 * L, { f: 620 * p * up, f2: 420 * p * drop, glide: 1.2 * L, g: 0.08 * g, a: 0.25, vib: [5, 18], send: 0.8, pan });
        tone(t + 0.08, 1.3 * L, { f: 930 * p * up, f2: 610 * p * drop, glide: 1.2 * L, g: 0.04 * g, a: 0.3, vib: [6, 22], send: 0.8, pan: -pan });
        noise(t, 1.1 * L, { ft: 'bandpass', f: 900, f2: 500, q: 3, g: 0.08 * g, a: 0.3, send: 0.6 });
        break;
      case 'demon':
        vox(t, 1.1 * L, { f: 62 * p * up, f2: 45 * p * drop, g: 0.3 * g, a: 0.06, vowel: 'a', size: 0.5, rough: 24, dist: true, breath: 0.1, send: 0.3, pan });
        vox(t, 1.1 * L, { f: 88 * p * up, f2: 64 * p * drop, g: 0.14 * g, a: 0.08, vowel: 'o', size: 0.55, rough: 31, send: 0.3, pan }); // tritono: suena feo a propósito
        break;
      case 'giant':
        vox(t, 0.8 * L, { f: 78 * p * up, f2: 58 * p * drop, g: 0.3 * g, a: 0.04, vowel: mood === 'hurt' ? 'a' : 'u', size: 0.6, rough: 28, breath: 0.08, pan });
        if (mood !== 'hurt') tone(t + 0.1, 0.45, { f: 70, f2: 30, g: 0.45 * g });
        break;
      case 'metal':
        [310, 527, 812, 1190].forEach((f, i) => tone(t, (mood === 'die' ? 1.4 : 0.6) / (i * 0.4 + 1), { type: 'sine', f: f * p, g: 0.07 * g / (i * 0.5 + 1), send: 0.4, pan }));
        noise(t + 0.02, 0.5 * L, { ft: 'bandpass', f: 300, f2: 900, q: 3, g: 0.16 * g, pan });
        tone(t + 0.05, 0.4 * L, { type: 'square', f: 140 * p, f2: (mood === 'die' ? 50 : 260) * p, g: 0.05 * g, lp: 1200, pan });
        break;
      case 'ooze':
        noise(t, 0.4 * L, { ft: 'lowpass', f: 250, f2: 1300, q: 9, g: 0.25 * g, pan });
        for (let i = 0; i < 4; i++) { const f = rnd(150, 400) * p; tone(t + 0.1 + i * 0.09, 0.1, { f, f2: f * 2.4, g: 0.1 * g, pan }); }
        break;
      case 'water':
        noise(t, 0.5 * L, { ft: 'lowpass', f: 600, f2: 200, q: 3, g: 0.22 * g, pan });
        for (let i = 0; i < 6; i++) { const f = rnd(200, 600) * p; tone(t + i * 0.06, 0.09, { f, f2: f * 2.2, g: 0.08 * g, pan }); }
        if (sz < 0.9) vox(t, 1.2 * L, { f: 55 * p, f2: 42 * p, g: 0.2 * g, a: 0.15, vowel: 'u', size: 0.5, rough: 9, send: 0.5 });
        break;
      case 'plant':
        tone(t, 0.7 * L, { type: 'sawtooth', f: 85 * p, f2: 120 * p, g: 0.05 * g, lp: 900, q: 10, vib: [14, 6], pan });
        for (let i = 0; i < 6; i++) noise(t + i * rnd(0.04, 0.09), 0.05, { ft: 'bandpass', f: rnd(2500, 4500), q: 2, g: 0.08 * g, pan });
        if (mood === 'die') noise(t + 0.3, 0.08, { ft: 'bandpass', f: 1200, q: 2, g: 0.3 });
        break;
      case 'fey':
        for (let i = 0; i < 5; i++) vox(t + i * 0.09, 0.08, { f: (900 - i * 60) * p * up, g: 0.08 * g, a: 0.005, vowel: 'i', size: 1.5, pan });
        [96, 100, 103].forEach((m, i) => tone(t + 0.1 + i * 0.05, 0.4, { f: mtof(m), g: 0.03 * g, send: 0.6 }));
        break;
      case 'angel':
        [0, 4, 7, 12].forEach((d) => vox(t, 1.2 * L, { f: mtof(64 + d) * up * (mood === 'die' ? 1 : 1), f2: mood === 'die' ? mtof(52 + d) : null, g: 0.06 * g, a: 0.2, vowel: 'a', size: 1.1, vib: [5, 3], send: 0.8, pan }));
        break;
      case 'alien':
        tone(t, 0.8 * L, { f: 700 * p, f2: 1400 * p * drop, g: 0.08 * g, a: 0.05, vib: [9, 60], send: 0.5, pan });
        for (let i = 0; i < 4; i++) tone(t + i * 0.08, 0.06, { type: 'square', f: rnd(1200, 2400), g: 0.03 * g, lp: 4000, pan });
        break;
      case 'weird':
        vox(t, 0.9 * L, { f: 160 * p * up, f2: 90 * p * drop, g: 0.2 * g, a: 0.05, vowel: 'o', size: 0.9, vib: [11, 40], send: 0.5, pan });
        tone(t, 0.9 * L, { f: 240 * p, f2: 70 * p, g: 0.06 * g, vib: [7, 50] });
        break;
      case 'fire':
        noise(t, 0.9 * L, { ft: 'lowpass', f: 500, f2: 2500, glide: 0.3, g: 0.3 * g, a: 0.08, pan });
        for (let i = 0; i < 8; i++) noise(t + rnd(0, 0.8 * L), 0.02, { ft: 'highpass', f: 3000, g: 0.1 * g });
        break;
      case 'ice':
        for (let i = 0; i < 6; i++) noise(t + i * rnd(0.03, 0.08), 0.03, { ft: 'highpass', f: rnd(3000, 6000), g: 0.15 * g, pan });
        tone(t, 0.8 * L, { type: 'triangle', f: mtof(98) * p, f2: mtof(86) * p, g: 0.04 * g, send: 0.6 });
        break;
      case 'wind':
        noise(t, 1.0 * L, { ft: 'bandpass', f: 400, f2: 1800, glide: 0.5, q: 2, g: 0.3 * g, a: 0.2, pan });
        break;
      case 'rock':
        tone(t, 0.6 * L, { f: 70 * p, f2: 35, g: 0.4 * g, a: 0.02 });
        for (let i = 0; i < 6; i++) noise(t + i * rnd(0.04, 0.1), 0.06, { ft: 'bandpass', f: rnd(500, 1300), q: 2, g: 0.14 * g, pan });
        break;
      case 'goblin':
        if (mood === 'attack' || mood === 'intro') { vox(t, 0.12, { f: 330 * p, g: 0.2 * g, a: 0.005, vowel: 'e', size: 1.25, pan }); vox(t + 0.14, 0.25, { f: 400 * p, f2: 300 * p, g: 0.2 * g, a: 0.005, vowel: 'a', size: 1.25, rough: 20, pan }); break; }
        vox(t, 0.35 * L * 1.5, { f: 360 * p * up, f2: 220 * p * drop, g: 0.2 * g, a: 0.01, vowel: 'i', size: 1.25, pan });
        break;
      case 'lord':
        // una voz grave que resuena (y se ríe cuando ataca)
        if (mood === 'attack' || mood === 'intro') { for (let i = 0; i < 3; i++) vox(t + i * 0.16, 0.14, { f: (110 - i * 6) * p, g: 0.2 * g, a: 0.01, vowel: 'a', size: 0.85, breath: 0.06, send: 0.7, pan }); break; }
        vox(t, mood === 'die' ? 1.4 : 0.35, { f: 105 * p * up, f2: 70 * p * drop, g: 0.24 * g, a: 0.02, vowel: mood === 'die' ? 'o' : 'a', size: 0.85, rough: mood === 'die' ? 12 : 0, breath: 0.08, send: 0.7, pan });
        break;
      default: // 'man': alguien que pelea con armas
        if (mood === 'attack' || mood === 'intro') { vox(t, 0.22, { f: 150 * p, f2: 120 * p, g: 0.22 * g, a: 0.01, vowel: 'a', size: 0.95 * sz, breath: 0.07, pan }); break; }
        vox(t, mood === 'die' ? 0.8 : 0.22, { f: 170 * p * up, f2: 105 * p * drop, g: 0.22 * g, a: 0.01, vowel: mood === 'die' ? 'a' : 'u', size: 0.95 * sz, breath: 0.08, pan });
    }
  }

  function cryOf(key, mood, t, k) {
    const d = dataOf(key);
    if (!d) return;
    if (!allow(`cry:${key}:${mood}`, t, mood === 'hurt' ? 0.5 : 0.25)) return;
    cry(profileOf(d), mood, t, k);
  }

  /** Tu héroe se queja cuando le pegan: la raza cambia la voz. */
  function heroGrunt(key, t, big) {
    if (!allow(`grunt:${key}`, t, 0.4)) return;
    const S = A.State || {};
    const h = key === 'player' ? S.player : (S.heroById ? S.heroById(String(key).slice(5)) : null);
    const race = (h && h.raceId) || '';
    let f = 150; let size = 1; let rough = 0;
    if (/enano|orco|gigante|minotauro|golem|g[oó]lem|drac|dragon/.test(race)) { f = 110; size = 0.82; rough = 30; }
    if (/elfo|hada|mediano|gnomo|duende/.test(race)) { f = 230; size = 1.15; }
    f *= 0.92 + (hash(h && h.name) % 17) / 100;
    vox(t, big ? 0.4 : 0.22, { f, f2: f * 0.8, g: big ? 0.2 : 0.14, a: 0.008, vowel: big ? 'a' : 'u', size, rough, breath: 0.06 });
  }

  // ---- Contra qué pegás: metal, hueso, babosa, fantasma, madera, piedra ----

  function materialOf(d) {
    if (!d) return null;
    const txt = `${d.id || ''} ${d.name || ''}`.toLowerCase();
    const fam = (d.family || []).concat(d.tags || []);
    if (/esquelet|huesos/.test(txt)) return 'bone';
    if (fam.includes('construct') || fam.includes('armored') || /g[oó]lem|armadura|aut[oó]mata|caballero|g[aá]rgola/.test(txt)) return /piedra|g[aá]rgola|roca/.test(txt) ? 'stone' : 'metal';
    if (fam.includes('ooze') || /slime|limo|baba|gelatin|cieno/.test(txt)) return 'goo';
    if (fam.includes('ethereal') || fam.includes('spirit')) return 'ghost';
    if (fam.includes('plant') || /[aá]rbol|treant|ent\b/.test(txt)) return 'wood';
    if (/piedra|roca|golem de tierra|elemental de tierra/.test(txt)) return 'stone';
    return null;
  }

  function material(mat, t, crit) {
    const k = crit ? 1.3 : 1;
    switch (mat) {
      case 'metal':
        [523, 1107, 1690, 2380].forEach((f, i) => tone(t, 0.5 / (i * 0.3 + 1), { f: f * rnd(0.97, 1.03), g: 0.09 * k / (i + 1), send: 0.3 }));
        noise(t, 0.04, { ft: 'highpass', f: 3000, g: 0.25 * k });
        break;
      case 'bone':
        for (let i = 0; i < 4; i++) noise(t + i * 0.025, 0.03, { ft: 'bandpass', f: rnd(1200, 2200), q: 6, g: 0.25 * k });
        break;
      case 'goo':
        noise(t, 0.25, { ft: 'lowpass', f: 300, f2: 1400, q: 10, g: 0.3 * k });
        break;
      case 'ghost':
        noise(t - 0.02, 0.4, { ft: 'bandpass', f: 1800, f2: 500, q: 2, g: 0.12 * k, send: 0.7 });
        tone(t, 0.5, { f: 800, f2: 500, g: 0.04, vib: [7, 15], send: 0.7 });
        break;
      case 'wood':
        tone(t, 0.12, { type: 'triangle', f: 420, f2: 380, g: 0.25 * k });
        noise(t, 0.06, { ft: 'bandpass', f: 1100, q: 4, g: 0.2 * k });
        break;
      case 'stone':
        noise(t, 0.15, { ft: 'bandpass', f: 700, q: 1.5, g: 0.3 * k });
        for (let i = 0; i < 3; i++) noise(t + 0.05 + i * 0.06, 0.04, { ft: 'bandpass', f: rnd(900, 1800), q: 3, g: 0.08 * k });
        break;
      default: break;
    }
  }

  // ---- El arma: cuerda del arco, ballesta, pólvora, filo que canta ----

  function weaponOpen(name, kind, t) {
    const n = String(name || '').toLowerCase();
    if (kind === 'arrow') {
      if (/rifle|pistola|arcabuz|mosquete|trabuco/.test(n)) {
        noise(t, 0.25, { ft: 'lowpass', f: 3000, f2: 300, g: 0.5 }); tone(t, 0.3, { f: 120, f2: 40, g: 0.5 });
        return 0.05;
      }
      if (/ballesta/.test(n)) { noise(t, 0.04, { ft: 'bandpass', f: 1500, q: 4, g: 0.35 }); tone(t, 0.12, { type: 'triangle', f: 160, f2: 120, g: 0.2 }); return 0.2; }
      if (/honda/.test(n)) { swish(t, 500, 1500, 0.15, 0.25); return 0.2; }
      // arco: la cuerda que vibra
      tone(t, 0.25, { type: 'sawtooth', f: 150, f2: 140, g: 0.12, lp: 1400, lp2: 300 });
      noise(t, 0.03, { ft: 'bandpass', f: 2000, q: 3, g: 0.2 });
      return 0.26;
    }
    return 0;
  }

  function bladeRing(name, t) {
    const n = String(name || '').toLowerCase();
    if (/espada|sable|katana|cimitarra|mandoble|hoja|filo|estoque|florete/.test(n)) {
      tone(t, 0.45, { f: 2600 + (hash(n) % 400), f2: 2500, g: 0.035, send: 0.4 });
      tone(t, 0.35, { f: 3900 + (hash(n) % 300), g: 0.02, send: 0.4 });
    }
  }

  // ---- Cada hechizo con su firma ----

  const SPELL_SHAPE = [
    [/curaci[oó]n|curar|sanar|b[aá]lsamo|manos de luz|regenerar|segundo aliento|santuario/, 'healing'],
    [/escudo|piel de piedra|voto|protector|ra[ií]ces protectoras|armadura|barrera/, 'shield'],
    [/prisa|ojo de halc[oó]n|paso afortunado|velocidad/, 'haste'],
    [/furia|fuerza arcana|avatar|forma de drag[oó]n|coraz[oó]n de drag[oó]n|escamas/, 'power'],
    [/invisib|velo|bruma|sue[ñn]o/, 'fade'],
    [/moneda|suerte|fortuna|destino/, 'luck'],
    [/singularidad|vac[ií]o|gravit/, 'void'],
    [/plasma|circuito|orbital|se[ñn]al|conductora/, 'laser'],
    [/aliento|llamas del infierno|ola de fuego/, 'breath'],
    [/bola|meteoro|ascua|cometa|bomba/, 'ball'],
    [/trueno|rel[aá]mpago|tormenta|descarga|est[aá]tica/, 'thunder'],
    [/ventisca|lluvia|nube|niebla|marea|ola\b/, 'storm'],
    [/drenar|vamp[ií]r|sed |sed$|pacto|sangre|carmes/, 'drain'],
    [/maldici|terror|manto|eclipse|penumbra|sello|duelo/, 'curse'],
    [/enredadera|enredar|espinas|ra[ií]ces|bosque|savia/, 'vines'],
    [/luna|lunar|estrella|estelar/, 'star'],
    [/congelar|helad/, 'freeze'],
    [/juicio|lanza de luz|luz sagrada|purificar|divino|bendici/, 'choir'],
    [/chispa|dardo|misil|flecha|lanza|rayo|garra|estocada|quemar|llama|toque/, 'bolt'],
  ];

  function shapeOf(entry) {
    const txt = `${entry.spell || ''} ${entry.spellId || ''} ${entry.skill || ''} ${entry.spell ? '' : entry.text || ''}`.toLowerCase().replace(/_/g, ' ');
    for (const [rx, k] of SPELL_SHAPE) if (rx.test(txt)) return k;
    return null;
  }

  /** Lo que se oye mientras el hechizo viaja (antes de pegar). */
  function spellTravel(shape, el, t0, at) {
    const lead = Math.max(0.12, at - t0);
    switch (shape) {
      case 'ball':
        noise(at - Math.min(0.5, lead), Math.min(0.5, lead) + 0.05, { ft: 'bandpass', f: 250, f2: 1600, q: 1.5, g: 0.3, a: Math.min(0.4, lead * 0.8) });
        break;
      case 'bolt':
        tone(at - 0.2, 0.22, { type: el === 'shock' ? 'sawtooth' : 'triangle', f: 1900, f2: 500, g: 0.08, lp: 5000 });
        break;
      case 'laser':
        for (let i = 0; i < 3; i++) tone(at - 0.25 + i * 0.07, 0.16, { type: 'square', f: 2400, f2: 300, g: 0.05, lp: 4000 });
        break;
      case 'breath':
        noise(at - Math.min(0.7, lead), Math.min(0.7, lead) + 0.4, { ft: el === 'ice' ? 'highpass' : 'lowpass', f: el === 'ice' ? 3000 : 600, f2: el === 'ice' ? 5000 : 2200, g: 0.35, a: 0.15 });
        break;
      case 'void':
        tone(at - Math.min(0.6, lead), Math.min(0.6, lead) + 0.2, { f: 900, f2: 60, g: 0.12, a: 0.1, vib: [6, 30] });
        break;
      case 'drain':
        noise(at - 0.1, 0.7, { ft: 'bandpass', f: 2500, f2: 250, q: 3, g: 0.22, a: 0.5 });
        break;
      case 'star':
        [100, 96, 93, 88, 84].forEach((m, i) => tone(at - 0.3 + i * 0.05, 0.4, { f: mtof(m), g: 0.05, send: 0.7 }));
        break;
      default: break;
    }
  }

  /** El golpe del hechizo según su forma (lo del elemento suena aparte). */
  function spellLand(shape, el, t, crit) {
    const k = crit ? 1.3 : 1;
    switch (shape) {
      case 'ball':
        tone(t, 0.8, { f: 80, f2: 28, g: 0.7 * k, a: 0.003 });
        noise(t, 0.9, { ft: 'lowpass', f: 2500, f2: 150, g: 0.5 * k, send: 0.4 });
        break;
      case 'thunder':
        noise(t, 0.08, { ft: 'highpass', f: 2000, g: 0.5 * k });
        noise(t + 0.05, 1.6, { ft: 'lowpass', f: 400, f2: 60, g: 0.5 * k, a: 0.02, send: 0.5 });
        tone(t + 0.05, 1.2, { f: 55, f2: 30, g: 0.4 * k });
        break;
      case 'storm':
        noise(t - 0.2, 1.2, { ft: 'bandpass', f: 500, f2: 1600, q: 1, g: 0.25 * k, a: 0.3 });
        for (let i = 0; i < 7; i++) noise(t + i * 0.09, 0.05, { ft: 'bandpass', f: rnd(1500, 3500), q: 2, g: 0.12 * k, pan: rnd(-0.6, 0.6) });
        break;
      case 'drain':
        for (let i = 0; i < 2; i++) { tone(t + 0.25 + i * 0.5, 0.15, { f: 60, f2: 40, g: 0.35 }); tone(t + 0.42 + i * 0.5, 0.15, { f: 55, f2: 38, g: 0.28 }); }
        tone(t, 0.9, { type: 'sawtooth', f: mtof(50), f2: mtof(62), g: 0.05, lp: 900, send: 0.4 });
        break;
      case 'curse':
        // susurros y un acorde que no cierra
        for (let i = 0; i < 3; i++) vox(t + i * 0.12, 0.6, { f: rnd(90, 140), g: 0.015, a: 0.05, vowel: ['e', 'i', 'o'][i], breath: 0.1, pan: rnd(-0.7, 0.7), send: 0.6 });
        [48, 49, 55].forEach((m) => tone(t, 1.1, { type: 'triangle', f: mtof(m + 12), g: 0.05, a: 0.1, send: 0.6, vib: [4, 3] }));
        break;
      case 'vines':
        tone(t, 0.8, { type: 'sawtooth', f: 70, f2: 110, g: 0.06, lp: 800, q: 12, vib: [16, 6] });
        for (let i = 0; i < 9; i++) noise(t + i * rnd(0.04, 0.08), 0.05, { ft: 'bandpass', f: rnd(2000, 4000), q: 2, g: 0.1, pan: rnd(-0.5, 0.5) });
        noise(t + 0.4, 0.06, { ft: 'bandpass', f: 1000, q: 2, g: 0.25 });
        break;
      case 'void':
        tone(t, 1.2, { f: 45, f2: 25, g: 0.6 * k, a: 0.01 });
        noise(t, 0.8, { ft: 'lowpass', f: 1500, f2: 60, g: 0.3 * k, send: 0.5 });
        break;
      case 'star':
        [88, 91, 95, 100, 103].forEach((m, i) => tone(t + i * 0.04, 0.9, { f: mtof(m), g: 0.05 * k, send: 0.8, vib: [5, 4] }));
        break;
      case 'freeze':
        for (let i = 0; i < 10; i++) noise(t + i * rnd(0.03, 0.06), 0.03, { ft: 'highpass', f: rnd(2500, 6000), g: 0.15 * k });
        tone(t + 0.3, 0.3, { type: 'triangle', f: 2200, f2: 1800, g: 0.05 });
        break;
      case 'choir':
        [0, 4, 7, 12].forEach((d) => vox(t, 1.3, { f: mtof(60 + d), g: 0.07 * k, a: 0.12, vowel: 'a', size: 1.1, vib: [5, 3], send: 0.9 }));
        break;
      case 'laser':
        tone(t, 0.3, { type: 'square', f: 900, f2: 120, g: 0.08 * k, lp: 3000 });
        noise(t, 0.2, { ft: 'bandpass', f: 3000, q: 1, g: 0.2 * k });
        break;
      case 'breath':
        noise(t, 0.6, { ft: 'lowpass', f: 1800, f2: 300, g: 0.35 * k });
        break;
      default: break;
    }
  }

  /** Curas, escudos y mejoras con su propio sonido. */
  function supportSound(shape, t, entry) {
    const txt = `${entry.spell || ''} ${entry.text || ''}`.toLowerCase();
    switch (shape) {
      case 'healing':
        if (/mayor|suprema|divina|gran|santuario/.test(txt)) {
          [0, 4, 7, 12].forEach((d) => vox(t, 1.3, { f: mtof(67 + d), g: 0.05, a: 0.15, vowel: 'a', size: 1.15, vib: [5, 3], send: 0.9 }));
        }
        return false; // suena la cura de siempre además
      case 'shield':
        tone(t, 0.9, { type: 'square', f: mtof(64), g: 0.04, lp: 2500, send: 0.6, a: 0.05 });
        tone(t, 0.9, { type: 'square', f: mtof(71), g: 0.03, lp: 2500, send: 0.6, a: 0.05 });
        noise(t, 0.5, { ft: 'bandpass', f: 600, f2: 2400, q: 4, g: 0.12, a: 0.2 });
        thud(t + 0.35, 180, 0.25, 0.15);
        return true;
      case 'haste':
        for (let i = 0; i < 3; i++) swish(t + i * 0.08, 600 + i * 400, 3000, 0.15, 0.15);
        arp(t + 0.1, [79, 84, 91], { type: 'sine', g: 0.06, step: 0.05, dur: 0.3 });
        return true;
      case 'power':
        vox(t, 0.8, { f: 130, f2: 100, g: 0.22, a: 0.05, vowel: 'a', size: 0.75, rough: 40, breath: 0.08 });
        tone(t, 0.7, { f: 60, f2: 120, g: 0.3, a: 0.2 });
        buff(t + 0.25);
        return true;
      case 'fade':
        [96, 91, 88, 84].forEach((m, i) => tone(t + i * 0.08, 0.6, { f: mtof(m), g: 0.04, send: 0.9 }));
        noise(t, 0.8, { ft: 'highpass', f: 5000, g: 0.06, a: 0.3 });
        return true;
      case 'luck':
        for (let i = 0; i < 4; i++) tone(t + i * 0.11, 0.25, { type: 'triangle', f: 2600 + (i % 2) * 500, g: 0.06, send: 0.3 });
        tone(t + 0.5, 0.6, { type: 'square', f: mtof(88), g: 0.04, lp: 4000, send: 0.4 });
        return true;
      default: return false;
    }
  }

  // ---- Situaciones: entrada a la pelea, jefe, poca vida ----

  function fightIntro(c) {
    if (!ready() || !c || !Array.isArray(c.enemies)) return;
    const t = ctx.currentTime + 0.15;
    const boss = c.enemies.find((e) => e && e.category === 'boss');
    if (boss) {
      // gong + tambores y el jefe que ruge
      [1, 2.76, 5.4, 8.9].forEach((r, i) => tone(t, 3.5 / (i + 1), { f: 65 * r, g: 0.18 / (i + 1), a: 0.004, send: 0.7 }));
      for (let i = 0; i < 4; i++) tone(t + 0.6 + i * 0.18, 0.3, { f: 110, f2: 45, g: 0.5 });
      setTimeout(() => cryOf(`enemy:${boss.instanceId}`, 'intro', ctx.currentTime + 0.02, 1.4), 1300);
      return;
    }
    tone(t, 0.4, { f: 100, f2: 40, g: 0.45 });
    noise(t, 0.3, { ft: 'lowpass', f: 1200, f2: 200, g: 0.2 });
    const first = c.enemies.find((e) => e && e.hp > 0);
    if (first) cryOf(`enemy:${first.instanceId}`, 'intro', t + 0.35, 1);
  }

  let lastBeat = 0;
  function lowHpBeat() {
    const S = A.State || {};
    const p = S.player;
    if (!p || !S.combat || S.combat.result || !(p.maxHp > 0) || !(p.hp > 0) || p.hp / p.maxHp > 0.25) return;
    const now = ctx.currentTime;
    if (now - lastBeat < 0.85) return;
    lastBeat = now;
    tone(now + 0.02, 0.16, { f: 62, f2: 42, g: 0.32 });
    tone(now + 0.2, 0.16, { f: 56, f2: 40, g: 0.24 });
  }

  function isHero(k) { return k === 'player' || String(k || '').startsWith('hero:'); }

  function fight(entry, w) {
    if (!ready() || !entry || !entry.fx) return;
    try {
      const fx = entry.fx;
      const base = ctx.currentTime + 0.02;
      const T = (ms) => base + Math.max(0, ms || 0) / 1000;
      const at = T(w && w.at);
      const actor = String(fx.actor || '');
      const fromBeast = actor.startsWith('enemy:') || actor === 'pet' || actor.startsWith('pet:');
      if (w && w.dice != null && (fx.kind === 'attack' || fx.kind === 'spell' || fx.kind === 'flee' || fx.kind === 'save' || fx.kind === 'tame')) dice(T(w.dice));
      switch (fx.kind) {
        case 'attack': {
          const style = (w && w.style) || { kind: 'slash' };
          const landed = entry.result === 'hit' || entry.result === 'crit';
          const crit = entry.result === 'crit';
          // la criatura (o la mascota) amenaza antes de atacar
          if (fromBeast && (crit || Math.random() < 0.55)) cryOf(actor, 'attack', Math.max(base, at - 0.45), 0.9);
          if (style.kind === 'arrow') {
            const lead = isHero(actor) ? weaponOpen(entry.weapon, 'arrow', Math.max(base, at - 0.3)) : 0.24;
            if (lead > 0.1) tone(at - 0.22, 0.24, { f: 1500, f2: 700, g: 0.05 });
          } else if (entry.result !== 'fumble') swish(T(w.at - 170), 600, 2200, 0.08, 0.15);
          if (landed) {
            hit(style.kind, at, crit, false);
            if (style.element) elementTouch(style.element, at);
            if (isHero(actor)) bladeRing(entry.weapon, at);
            const tgt = String(fx.target || '');
            if (isHero(tgt)) heroGrunt(tgt, at + 0.05, crit);
            else {
              const d = dataOf(tgt);
              const mat = materialOf(d);
              if (mat) material(mat, at, crit);
              if (d && (crit || Math.random() < 0.45)) cryOf(tgt, 'hurt', at + 0.08, 0.8);
            }
          } else if (entry.result === 'evaded') whoosh(at);
          else if (entry.result === 'fumble') fumble(at);
          break;
        }
        case 'spell': {
          const shape = shapeOf(entry);
          const el = fx.element === 'earth' ? (shape ? 'arcane' : 'earth') : (fx.element || 'arcane');
          if (!fx.chain && !fx.orbital) {
            cast(base, el);
            if (actor.startsWith('enemy:') && Math.random() < 0.7) cryOf(actor, 'attack', base + 0.02, 0.8);
            if (shape) spellTravel(shape, el, base, at);
          }
          if (fx.miss) { whoosh(at); break; }
          if (el === 'earth') { tone(at, 0.5, { f: 70, f2: 32, g: 0.55 }); for (let i = 0; i < 6; i++) noise(at + i * rnd(0.03, 0.08), 0.06, { ft: 'bandpass', f: rnd(500, 1400), q: 2, g: 0.16 }); }
          else spell(el, at, !!fx.crit, !!fx.chain);
          if (shape && !fx.chain) spellLand(shape, el, at, !!fx.crit);
          const tgt = String(fx.target || '');
          if (isHero(tgt) && entry.dmg) heroGrunt(tgt, at + 0.05, !!fx.crit);
          else if (entry.dmg && dataOf(tgt) && Math.random() < 0.4) cryOf(tgt, 'hurt', at + 0.1, 0.8);
          break;
        }
        case 'heal': {
          const shape = shapeOf(entry);
          if (shape) supportSound(shape, at, entry);
          heal(at, !(fx.amount > 0) && fx.mana > 0);
          break;
        }
        case 'cast': cast(base, fx.element || 'arcane'); break;
        case 'buff': {
          if (entry.passive) { passive(at); break; }
          const shape = shapeOf(entry);
          if (!(shape && supportSound(shape, at, entry))) buff(at);
          if (fromBeast && /aull|rugid|grit/i.test(`${fx.label || ''} ${entry.text || ''}`)) cryOf(actor || fx.target, 'intro', at, 1);
          break;
        }
        case 'tick': tick(fx.effect || 'poison', at); break;
        case 'status': status(fx.effect, at); break;
        case 'stun': stun(at); break;
        case 'death': {
          const tgt = String(fx.target || '');
          if (entry.fled) { run(at); break; }
          if (isHero(tgt)) { heroGrunt(tgt, at, true); death(at + 0.2, true); break; }
          if (dataOf(tgt)) { cryOf(tgt, 'die', at, 1); thud(at + 0.55, 80, 0.4, 0.3); }
          else death(at, false);
          break;
        }
        case 'summon': summon(at); if (dataOf(fx.target)) cryOf(fx.target, 'intro', at + 0.6, 0.9); break;
        case 'flee': if (entry.result === 'hit') run(at); else grumble(at); break;
        case 'save': if (entry.result === 'hit') shield(at); break;
        case 'tame': if (entry.result === 'hit') love(at); else { grumble(at); cryOf(fx.target, 'hurt', at + 0.1, 0.8); } break;
        case 'tamed': love(at); break;
        case 'passive': passive(at); break;
        default: break;
      }
    } catch (e) { /* el sonido nunca rompe la pelea */ }
  }

  // ---------------------------------------------------------------
  // Dónde estás: qué música y qué ambiente
  // ---------------------------------------------------------------


  let mood = null;
  let lastCombatResult = null;
  let lastCombatId = null;

  function hash(s) { let h = 0; for (const ch of String(s || '')) h = (h * 31 + ch.charCodeAt(0)) | 0; return Math.abs(h); }

  function currentPlace() {
    const S = A.State || {};
    const w = S.world || {};
    const t = S.traveling;
    const id = (t && (t.toId || t.to || t.destination)) || w.regionId;
    const r = id && A.Data && A.Data.getById ? A.Data.getById('regions', id) : null;
    return { id, biome: r ? r.biome : null };
  }

  function wantedMood() {
    const S = A.State || {};
    const night = !!(A.Time && A.Time.isNight && S.player && A.Time.isNight());
    if (!S.player) return { theme: 'plains', root: 0, biome: 'plains', night: false, fight: false, key: 'title' };
    const p = currentPlace();
    const c = S.combat;
    const fighting = !!(c && !c.result && Array.isArray(c.enemies));
    if (fighting) {
      const boss = c.enemies.some((e) => e && e.category === 'boss');
      const theme = boss ? 'boss' : 'fight';
      return { theme, root: 0, biome: p.biome, night, fight: true, key: `${theme}|${p.biome}` };
    }
    // v3.43: cada zona con su canción (y de noche, su versión lenta)
    const theme = SONGS[p.biome] ? p.biome : 'plains';
    const root = (hash(p.id) % 3) - 1;
    return { theme, root, biome: p.biome, night, fight: false, key: `${theme}|${root}|${night ? 'n' : 'd'}` };
  }

  function checkMood() {
    if (!ctx || !unlocked) return;
    // fin de pelea: musiquita
    const c = A.State && A.State.combat;
    const res = c && c.result ? `${c.id || ''}|${c.result}` : null;
    if (res && res !== lastCombatResult) {
      lastCombatResult = res;
      if (c.result === 'victory' || c.result === 'tamed') jingle('victory');
      else if (c.result === 'defeat') jingle('defeat');
      else if (c.result === 'fled') jingle('fled');
    }
    if (!c) lastCombatResult = null;
    // v3.41: al empezar una pelea, la criatura se hace oír (y el jefe, con gong)
    const cid = c && !c.result ? (c.id || c.startedAt || 'x') : null;
    if (cid && cid !== lastCombatId) { lastCombatId = cid; fightIntro(c); }
    if (!c) lastCombatId = null;
    lowHpBeat();
    const m = wantedMood();
    const ambKey = `${m.biome}|${m.night}`;
    const prevAmb = mood ? `${mood.biome}|${mood.night}` : null;
    const prevFight = mood && mood.fight;
    const prevKey = mood && mood.key;
    mood = m;
    if (prevKey !== m.key) startTheme(m);
    if (prevAmb !== ambKey) startAmbience(m);
    if (prevFight !== m.fight) applyVolumes(true);
  }

  // ---------------------------------------------------------------
  // Ambiente
  // ---------------------------------------------------------------

  // wind: [volumen, brillo], water: olas, rumble: ruido grave; ev: [sonido, veces por minuto]
  const AMB = {
    village: { wind: [0.05, 600], ev: [['bird', 10], ['bell', 0.8], ['hammer', 2], ['dog', 1]], night: [['cricket', 22], ['owl', 2]] },
    forest: { wind: [0.08, 700], ev: [['bird', 16], ['woodpecker', 1.5]], night: [['cricket', 25], ['owl', 3]] },
    grove: { wind: [0.06, 800], ev: [['bird', 18], ['chime', 2]], night: [['cricket', 20], ['owl', 2]] },
    plains: { wind: [0.12, 500], ev: [['bird', 8]], night: [['cricket', 30]] },
    meadow: { wind: [0.1, 550], ev: [['bird', 12], ['buzz', 3]], night: [['cricket', 30]] },
    hills: { wind: [0.14, 450], ev: [['bird', 6], ['hawk', 1]], night: [['cricket', 18]] },
    mountain: { wind: [0.22, 380], ev: [['hawk', 1.5], ['rock', 1]], night: [['howl', 1]] },
    ruins: { wind: [0.14, 420], ev: [['rock', 1.5], ['crow', 2]], night: [['owl', 2]] },
    darkwood: { wind: [0.1, 380], ev: [['crow', 3], ['creak', 2]], night: [['owl', 3], ['howl', 1.2]] },
    bloodwood: { wind: [0.1, 350], ev: [['crow', 3], ['heart', 1.5]], night: [['howl', 1.5]] },
    cave: { wind: [0.05, 250], rumble: 0.06, ev: [['drip', 14], ['rock', 0.8]] },
    lair: { wind: [0.05, 250], rumble: 0.08, ev: [['drip', 8], ['growl', 1.5]] },
    crypt: { wind: [0.06, 300], ev: [['drip', 8], ['chain', 1.5], ['moan', 1]] },
    graveyard: { wind: [0.12, 400], ev: [['crow', 4], ['bell', 0.5]], night: [['owl', 3], ['moan', 1]] },
    gothic: { wind: [0.12, 380], ev: [['bell', 1], ['crow', 2], ['creak', 1.5]] },
    swamp: { wind: [0.05, 400], water: 0.03, ev: [['frog', 14], ['bubble', 8], ['buzz', 4]] },
    coast: { wind: [0.1, 600], water: 0.12, ev: [['gull', 5]] },
    pirate: { wind: [0.1, 600], water: 0.12, ev: [['gull', 4], ['creak', 3], ['bell', 0.5]] },
    sea: { wind: [0.16, 650], water: 0.16, ev: [['gull', 3], ['creak', 2]] },
    abyss: { wind: [0.05, 200], rumble: 0.07, water: 0.04, ev: [['bubble', 6], ['whale', 1]] },
    desert: { wind: [0.2, 900], ev: [['hawk', 1], ['sand', 3]], night: [['cricket', 10], ['howl', 1]] },
    arcane: { wind: [0.04, 900], ev: [['chime', 6], ['hum', 2]] },
    dream: { wind: [0.05, 800], ev: [['chime', 8]] },
    sky: { wind: [0.22, 900], ev: [['chime', 3], ['hawk', 1.5]] },
    space: { wind: [0.03, 300], ev: [['hum', 3], ['chime', 3]] },
    // v3.38: las tierras de las grietas
    jungle: { wind: [0.06, 700], ev: [['buzz', 5], ['hawk', 1.5], ['growl', 1], ['frog', 4]] },
    machine: { wind: [0.08, 300], ev: [['hum', 6], ['chain', 1], ['creak', 1]] },
    factory: { wind: [0.05, 250], rumble: 0.08, ev: [['hum', 5], ['chain', 3], ['rock', 1]] },
    portal: { wind: [0.05, 900], ev: [['hum', 4], ['chime', 5]] },
    volcano: { wind: [0.08, 300], rumble: 0.12, ev: [['crackle', 18], ['rock', 1.5]] },
    hell: { wind: [0.08, 300], rumble: 0.12, ev: [['crackle', 18], ['moan', 1.5], ['growl', 1]] },
  };

  const AMB_FX = {
    bird(t) { const n = 2 + Math.floor(Math.random() * 4); const b = rnd(2500, 4200); const pan = rnd(-0.8, 0.8); for (let i = 0; i < n; i++) tone(t + i * rnd(0.08, 0.14), 0.09, { f: b * rnd(0.9, 1.1), f2: b * rnd(1.2, 1.6), g: 0.05, bus: 'amb', pan }); },
    woodpecker(t) { const pan = rnd(-0.8, 0.8); for (let i = 0; i < 8; i++) noise(t + i * 0.055, 0.02, { ft: 'bandpass', f: 1200, q: 4, g: 0.12, bus: 'amb', pan }); },
    cricket(t) { const f = rnd(4200, 5200); const pan = rnd(-0.9, 0.9); for (let i = 0; i < 3; i++) tone(t + i * 0.12, 0.07, { f, g: 0.025, bus: 'amb', pan, vib: [60, 300] }); },
    owl(t) { const pan = rnd(-0.6, 0.6); tone(t, 0.35, { f: 380, f2: 340, g: 0.08, a: 0.06, bus: 'amb', pan }); tone(t + 0.5, 0.6, { f: 370, f2: 320, g: 0.07, a: 0.08, bus: 'amb', pan }); },
    bell(t) { [0, 12, 19, 24].forEach((d, i) => tone(t, 3, { f: mtof(60 + d) * (1 + i * 0.002), g: 0.03 / (i + 1), a: 0.003, bus: 'amb' })); },
    hammer(t) { const pan = rnd(-0.7, 0.7); for (let i = 0; i < 3; i++) { tone(t + i * 0.5, 0.25, { type: 'square', f: 1400, g: 0.015, lp: 3000, bus: 'amb', pan }); noise(t + i * 0.5, 0.05, { ft: 'bandpass', f: 2500, q: 3, g: 0.04, bus: 'amb', pan }); } },
    dog(t) { const pan = rnd(-0.8, 0.8); for (let i = 0; i < 2; i++) { tone(t + i * 0.3, 0.12, { type: 'sawtooth', f: 450, f2: 300, g: 0.03, lp: 1200, bus: 'amb', pan }); noise(t + i * 0.3, 0.1, { ft: 'bandpass', f: 800, q: 2, g: 0.03, bus: 'amb', pan }); } },
    buzz(t) { tone(t, 1.6, { type: 'sawtooth', f: 220, g: 0.008, a: 0.5, lp: 1500, bus: 'amb', pan: rnd(-1, 1), vib: [4, 12] }); },
    hawk(t) { tone(t, 1.0, { f: 2400, f2: 1300, g: 0.035, a: 0.1, bus: 'amb', pan: rnd(-0.6, 0.6), vib: [12, 40] }); },
    rock(t) { const pan = rnd(-0.8, 0.8); for (let i = 0; i < 4; i++) noise(t + i * rnd(0.06, 0.15), 0.06, { ft: 'bandpass', f: rnd(600, 1400), q: 2, g: 0.05, bus: 'amb', pan }); },
    crow(t) { const pan = rnd(-0.8, 0.8); const n = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) { tone(t + i * 0.35, 0.22, { type: 'sawtooth', f: 650, f2: 480, g: 0.03, lp: 1800, q: 4, bus: 'amb', pan }); noise(t + i * 0.35, 0.2, { ft: 'bandpass', f: 1100, q: 3, g: 0.035, bus: 'amb', pan }); } },
    creak(t) { tone(t, 0.9, { type: 'sawtooth', f: 90, f2: 140, g: 0.02, a: 0.2, lp: 900, q: 8, bus: 'amb', pan: rnd(-0.7, 0.7), vib: [18, 8] }); },
    howl(t) { tone(t, 2.4, { type: 'triangle', f: 380, f2: 620, glide: 0.8, g: 0.03, a: 0.5, bus: 'amb', pan: rnd(-0.7, 0.7), vib: [5, 8] }); },
    heart(t) { tone(t, 0.18, { f: 60, f2: 40, g: 0.06, bus: 'amb' }); tone(t + 0.25, 0.18, { f: 55, f2: 38, g: 0.05, bus: 'amb' }); },
    drip(t) { const f = rnd(1300, 2400); tone(t, 0.12, { f, f2: f * 1.6, glide: 0.05, g: 0.04, bus: 'amb', pan: rnd(-0.9, 0.9) }); },
    growl(t) { tone(t, 1.3, { type: 'sawtooth', f: 65, f2: 55, g: 0.04, a: 0.3, lp: 380, bus: 'amb', vib: [22, 6] }); },
    chain(t) { const pan = rnd(-0.7, 0.7); for (let i = 0; i < 5; i++) tone(t + i * rnd(0.05, 0.1), 0.12, { type: 'square', f: rnd(2000, 3500), g: 0.008, lp: 5000, bus: 'amb', pan }); },
    moan(t) { tone(t, 2.6, { type: 'triangle', f: 210, f2: 160, g: 0.022, a: 0.8, bus: 'amb', pan: rnd(-0.6, 0.6), vib: [3, 6] }); },
    frog(t) { const pan = rnd(-0.9, 0.9); const f = rnd(110, 200); for (let i = 0; i < 2; i++) tone(t + i * 0.18, 0.12, { type: 'square', f, f2: f * 0.8, g: 0.025, lp: 700, bus: 'amb', pan }); },
    bubble(t) { const f = rnd(200, 500); tone(t, 0.08, { f, f2: f * 2.5, g: 0.03, bus: 'amb', pan: rnd(-0.8, 0.8) }); },
    gull(t) { const pan = rnd(-0.8, 0.8); for (let i = 0; i < 3; i++) tone(t + i * 0.22, 0.2, { type: 'triangle', f: 1500, f2: 1100, g: 0.025, bus: 'amb', pan, vib: [14, 30] }); },
    whale(t) { tone(t, 3.5, { f: 300, f2: 180, glide: 2, g: 0.03, a: 1, bus: 'amb', vib: [2, 10] }); },
    sand(t) { noise(t, 1.8, { ft: 'highpass', f: 4000, g: 0.025, a: 0.7, bus: 'amb', pan: rnd(-0.7, 0.7) }); },
    chime(t) { const m = [84, 86, 88, 91, 93, 96][Math.floor(Math.random() * 6)]; tone(t, 2, { f: mtof(m), g: 0.02, bus: 'amb', pan: rnd(-0.8, 0.8) }); },
    hum(t) { tone(t, 3, { f: mtof(43), g: 0.03, a: 1.2, bus: 'amb', vib: [0.5, 2] }); },
    crackle(t) { noise(t, 0.02, { ft: 'highpass', f: rnd(2000, 5000), g: rnd(0.02, 0.05), bus: 'amb', pan: rnd(-0.9, 0.9) }); },
  };

  let ambLayers = [];
  let ambEvents = [];

  function stopLayers(list) {
    const t = ctx.currentTime;
    for (const l of list) {
      try {
        l.g.gain.cancelScheduledValues(t);
        l.g.gain.setTargetAtTime(0.0001, t, 0.6);
        for (const s of l.src) s.stop(t + 3);
      } catch (e) { /* nada */ }
    }
  }

  function loopNoise(ft, f, q, vol) {
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf; src.loop = true;
    const fl = ctx.createBiquadFilter();
    fl.type = ft; fl.frequency.value = f; fl.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.setTargetAtTime(vol, t, 1.2);
    src.connect(fl); fl.connect(g); g.connect(bus.amb.dry);
    src.start(t, Math.random());
    return { src: [src], g, fl, vol, f };
  }

  function startAmbience(m) {
    if (!ctx) return;
    stopLayers(ambLayers);
    ambLayers = [];
    ambEvents = [];
    const def = AMB[m.biome];
    if (!def) return;
    if (def.wind) { const l = loopNoise('lowpass', def.wind[1], 0.6, def.wind[0]); l.kind = 'wind'; ambLayers.push(l); }
    if (def.rumble) { const l = loopNoise('lowpass', 90, 0.8, def.rumble); l.kind = 'rumble'; ambLayers.push(l); }
    if (def.water) {
      const l = loopNoise('lowpass', 500, 0.5, def.water);
      // olas: el volumen sube y baja despacio
      const lfo = ctx.createOscillator();
      const lg = ctx.createGain();
      lfo.frequency.value = 0.12; lg.gain.value = def.water * 0.8;
      lfo.connect(lg); lg.connect(l.g.gain);
      lfo.start();
      l.src.push(lfo);
      l.kind = 'water';
      ambLayers.push(l);
    }
    ambEvents = (m.night && def.night ? def.night : def.ev || []).slice();
  }

  function ambTick(t, dt) {
    for (const l of ambLayers) {
      if (l.kind !== 'wind') continue;
      // ráfagas: el viento cambia de a poco
      if (Math.random() < dt * 0.6) {
        l.fl.frequency.setTargetAtTime(l.f * rnd(0.6, 1.6), t, 1.5);
        l.g.gain.setTargetAtTime(l.vol * rnd(0.5, 1.4), t, 1.8);
      }
    }
    for (const [name, perMin] of ambEvents) {
      if (Math.random() < perMin * dt / 60 && AMB_FX[name]) AMB_FX[name](t + rnd(0.05, 0.3));
    }
  }

  // ---------------------------------------------------------------
  // Música (v3.43): cada zona con su propia melodía compuesta,
  // sus instrumentos y su ritmo. De noche, la misma canción más lenta
  // y suave. La pelea y los jefes usan el instrumento de la zona.
  // ---------------------------------------------------------------

  const SCALES = {
    major: [0, 2, 4, 5, 7, 9, 11],
    minor: [0, 2, 3, 5, 7, 8, 10],
    dorian: [0, 2, 3, 5, 7, 9, 10],
    lydian: [0, 2, 4, 6, 7, 9, 11],
    mixo: [0, 2, 4, 5, 7, 9, 10],
    harm: [0, 2, 3, 5, 7, 8, 11],
    phryg: [0, 1, 4, 5, 7, 8, 10],   // frigio dominante (desierto)
    phrygN: [0, 1, 3, 5, 7, 8, 10],  // frigio
    whole: [0, 2, 4, 6, 8, 10],      // tonos enteros (portales)
  };

  // ---- Instrumentos ----
  // Cada uno: (t, nota midi, duración, volumen)
  function mdest(o) { o.dest = song.g; return o; }
  const INST = {
    flute(t, m, d, g) {
      const f = mtof(m);
      tone(t, d + 0.12, mdest({ f, g: g, a: 0.06, hold: d * 0.6, vib: d > 0.35 ? [5, f * 0.008] : null }));
      tone(t, d + 0.1, mdest({ f: f * 2, g: g * 0.12, a: 0.06, hold: d * 0.6 }));
      noise(t, Math.min(0.25, d), mdest({ ft: 'bandpass', f: f * 2, q: 3, g: g * 0.25, a: 0.03 }));
    },
    whistle(t, m, d, g) { const f = mtof(m); tone(t, d + 0.08, mdest({ f, g, a: 0.02, hold: d * 0.7, vib: [6, f * 0.012] })); },
    lute(t, m, d, g) {
      const f = mtof(m);
      tone(t, Math.min(1.4, d + 0.5), mdest({ type: 'sawtooth', f, g: g * 0.7, a: 0.003, lp: 3200, lp2: 500 }));
      tone(t, Math.min(1.2, d + 0.4), mdest({ type: 'triangle', f: f * 2, g: g * 0.25, a: 0.003 }));
    },
    oud(t, m, d, g) {
      const f = mtof(m);
      tone(t, Math.min(1.2, d + 0.35), mdest({ type: 'sawtooth', f, g: g * 0.8, a: 0.002, lp: 2200, lp2: 300, q: 3 }));
      noise(t, 0.03, mdest({ ft: 'bandpass', f: 2500, q: 2, g: g * 0.4 }));
    },
    harp(t, m, d, g) {
      const f = mtof(m);
      tone(t, Math.max(1.2, d + 0.8), mdest({ type: 'triangle', f, g: g * 0.8, a: 0.004 }));
      tone(t, Math.max(1.0, d + 0.6), mdest({ f: f * 2, g: g * 0.2, a: 0.004 }));
    },
    bell(t, m, d, g) {
      const f = mtof(m);
      tone(t, 2.2, mdest({ f, g: g * 0.8, a: 0.003 }));
      tone(t, 1.2, mdest({ f: f * 2.76, g: g * 0.25, a: 0.003 }));
      tone(t, 0.6, mdest({ f: f * 5.4, g: g * 0.1, a: 0.003 }));
    },
    musicbox(t, m, d, g) {
      const f = mtof(m + 12);
      tone(t, 1.1, mdest({ f, g: g * 0.8, a: 0.002 }));
      tone(t, 0.5, mdest({ f: f * 3, g: g * 0.12, a: 0.002 }));
    },
    kalimba(t, m, d, g) {
      const f = mtof(m);
      tone(t, 0.9, mdest({ f, g: g * 0.9, a: 0.002 }));
      tone(t, 0.25, mdest({ f: f * 5.4, g: g * 0.25, a: 0.002 }));
    },
    marimba(t, m, d, g) {
      const f = mtof(m);
      tone(t, 0.45, mdest({ f, g, a: 0.002 }));
      tone(t, 0.15, mdest({ f: f * 4, g: g * 0.3, a: 0.002 }));
    },
    organ(t, m, d, g) {
      const f = mtof(m);
      [1, 2, 3, 4].forEach((h, i) => tone(t, d + 0.15, mdest({ f: f * h, g: g * [0.6, 0.35, 0.18, 0.12][i], a: 0.04, hold: d * 0.8 })));
    },
    harpsi(t, m, d, g) {
      const f = mtof(m);
      tone(t, Math.min(0.9, d + 0.3), mdest({ type: 'square', f, g: g * 0.5, a: 0.002, lp: 4500, lp2: 900 }));
      tone(t, Math.min(0.7, d + 0.2), mdest({ type: 'sawtooth', f: f * 2, g: g * 0.15, a: 0.002, lp: 5000, lp2: 1200 }));
    },
    strings(t, m, d, g) {
      const f = mtof(m);
      [-6, 6].forEach((dt) => tone(t, d + 0.35, mdest({ type: 'sawtooth', f, g: g * 0.45, a: Math.min(0.25, d * 0.4), hold: d * 0.7, lp: 1600, detune: dt, vib: d > 0.4 ? [5, f * 0.005] : null })));
    },
    cello(t, m, d, g) {
      const f = mtof(m);
      tone(t, d + 0.3, mdest({ type: 'sawtooth', f, g: g * 0.8, a: Math.min(0.15, d * 0.3), hold: d * 0.7, lp: 900, vib: d > 0.4 ? [5, f * 0.006] : null }));
    },
    horn(t, m, d, g) {
      const f = mtof(m);
      tone(t, d + 0.2, mdest({ type: 'sawtooth', f, g: g * 0.7, a: 0.05, hold: d * 0.7, lp: 600, lp2: 1400, q: 1.5, vib: d > 0.5 ? [4.5, f * 0.004] : null }));
      tone(t, d + 0.2, mdest({ f: f / 2, g: g * 0.25, a: 0.05, hold: d * 0.7 }));
    },
    brass(t, m, d, g) {
      const f = mtof(m);
      [-5, 5].forEach((dt) => tone(t, d + 0.15, mdest({ type: 'sawtooth', f, g: g * 0.5, a: 0.03, hold: d * 0.7, lp: 2000, detune: dt })));
    },
    reed(t, m, d, g) {
      const f = mtof(m);
      tone(t, d + 0.1, mdest({ type: 'square', f, g: g * 0.55, a: 0.03, hold: d * 0.8, lp: 1700, q: 2, vib: d > 0.3 ? [6, f * 0.01] : null }));
    },
    clarinet(t, m, d, g) {
      const f = mtof(m);
      tone(t, d + 0.12, mdest({ type: 'square', f, g: g * 0.5, a: 0.04, hold: d * 0.8, lp: 1000 }));
    },
    pipes(t, m, d, g) {
      // gaita: caña con mucho brillo
      const f = mtof(m);
      tone(t, d + 0.05, mdest({ type: 'sawtooth', f, g: g * 0.45, a: 0.01, hold: d * 0.9, lp: 2600, q: 3 }));
    },
    choir(t, m, d, g) { vox(t, d + 0.4, { f: mtof(m), g: g * 0.9, a: Math.min(0.3, d * 0.4), hold: d * 0.6, vowel: 'a', size: 1.05, vib: [5, 2.5], dest: song.g }); },
    choirO(t, m, d, g) { vox(t, d + 0.4, { f: mtof(m), g: g * 0.9, a: Math.min(0.4, d * 0.4), hold: d * 0.6, vowel: 'o', size: 1, vib: [4.5, 2], dest: song.g }); },
    synth(t, m, d, g) {
      const f = mtof(m);
      tone(t, d + 0.2, mdest({ type: 'square', f, g: g * 0.4, a: 0.01, hold: d * 0.5, lp: 3000, lp2: 700 }));
      tone(t + 0.18, d + 0.2, mdest({ type: 'square', f, g: g * 0.15, a: 0.01, lp: 1500 })); // eco
    },
    lead(t, m, d, g) { const f = mtof(m); tone(t, d + 0.15, mdest({ f, g, a: 0.02, hold: d * 0.7, vib: [6, f * 0.01] })); tone(t, d + 0.1, mdest({ type: 'square', f, g: g * 0.15, lp: 2500 })); },
    whale(t, m, d, g) { const f = mtof(m); tone(t, d + 0.6, mdest({ f: f * 0.94, f2: f, glide: 0.4, g, a: 0.3, hold: d * 0.5, vib: [3, f * 0.01] })); },
    sine(t, m, d, g) { tone(t, d + 0.3, mdest({ f: mtof(m), g, a: Math.min(0.5, d * 0.4), hold: d * 0.5 })); },
    softpad(t, m, d, g) { const f = mtof(m); [-4, 4].forEach((dt) => tone(t, d + 0.4, mdest({ type: 'triangle', f, g: g * 0.5, a: Math.min(0.8, d * 0.35), hold: d * 0.5, detune: dt }))); },
    darkpad(t, m, d, g) { const f = mtof(m); [-7, 7].forEach((dt) => tone(t, d + 0.5, mdest({ type: 'sawtooth', f, g: g * 0.4, a: Math.min(0.9, d * 0.4), hold: d * 0.5, lp: 650, detune: dt }))); },
    bass(t, m, d, g) { tone(t, d + 0.05, mdest({ type: 'triangle', f: mtof(m), g, a: 0.01, hold: d * 0.6 })); },
    bassPluck(t, m, d, g) { tone(t, Math.min(0.6, d + 0.2), mdest({ type: 'sawtooth', f: mtof(m), g: g * 0.8, a: 0.004, lp: 700, lp2: 150 })); },
    bassSynth(t, m, d, g) { tone(t, d, mdest({ type: 'square', f: mtof(m), g: g * 0.7, a: 0.005, lp: 600, q: 2 })); },
    bassDist(t, m, d, g) { tone(t, d, mdest({ type: 'sawtooth', f: mtof(m), g: g * 0.8, a: 0.005, lp: 500, q: 4 })); },
  };

  // ---- Baterías ----
  const KIT = {
    folk: { k: (t) => tone(t, 0.15, mdest({ f: 110, f2: 50, g: 0.22 })), s: (t) => noise(t, 0.08, mdest({ ft: 'highpass', f: 6000, g: 0.06 })), h: (t) => noise(t, 0.03, mdest({ ft: 'highpass', f: 8000, g: 0.025 })) },
    march: { k: (t) => tone(t, 0.2, mdest({ f: 100, f2: 45, g: 0.26 })), s: (t) => { noise(t, 0.12, mdest({ ft: 'bandpass', f: 1800, q: 0.8, g: 0.12 })); noise(t + 0.04, 0.08, mdest({ ft: 'bandpass', f: 1800, q: 0.8, g: 0.05 })); }, h: (t) => noise(t, 0.03, mdest({ ft: 'highpass', f: 7000, g: 0.03 })) },
    tribal: { k: (t) => tone(t, 0.25, mdest({ f: 90, f2: 55, g: 0.3 })), s: (t) => tone(t, 0.18, mdest({ f: 180, f2: 120, g: 0.18 })), h: (t) => tone(t, 0.12, mdest({ f: 260, f2: 200, g: 0.1 })) },
    darbuka: { k: (t) => tone(t, 0.2, mdest({ f: 95, f2: 60, g: 0.28 })), s: (t) => { noise(t, 0.05, mdest({ ft: 'bandpass', f: 3000, q: 1.5, g: 0.12 })); tone(t, 0.06, mdest({ f: 500, g: 0.06 })); }, h: (t) => noise(t, 0.03, mdest({ ft: 'bandpass', f: 4000, q: 2, g: 0.04 })) },
    war: { k: (t) => { tone(t, 0.35, mdest({ f: 75, f2: 35, g: 0.4 })); noise(t, 0.1, mdest({ ft: 'lowpass', f: 800, g: 0.1 })); }, s: (t) => { noise(t, 0.2, mdest({ ft: 'bandpass', f: 1500, q: 0.6, g: 0.16 })); tone(t, 0.1, mdest({ type: 'triangle', f: 200, f2: 140, g: 0.08 })); }, h: (t) => noise(t, 0.04, mdest({ ft: 'highpass', f: 7000, g: 0.045 })) },
    machine: { k: (t) => tone(t, 0.12, mdest({ f: 130, f2: 45, g: 0.3 })), s: (t) => { tone(t, 0.12, mdest({ type: 'square', f: 1400, g: 0.025, lp: 4000 })); noise(t, 0.06, mdest({ ft: 'bandpass', f: 2500, q: 4, g: 0.1 })); }, h: (t) => noise(t, 0.02, mdest({ ft: 'highpass', f: 9000, g: 0.04 })) },
    heart: { k: (t) => tone(t, 0.18, mdest({ f: 60, f2: 40, g: 0.3 })), s: (t) => tone(t, 0.15, mdest({ f: 55, f2: 38, g: 0.2 })), h: () => {} },
  };

  /*
   * Las canciones. Cada una tiene 8 compases (prog = el acorde de cada compás, en grados de la escala)
   * y una melodía compuesta: dos frases de 4 compases (A y B).
   * Notación: "grado:duración" (en pasos; 16 por compás, o 12 si bar = 12) y "r:n" = silencio.
   * acc = cómo acompaña: 'arp' (arpegio con patrón), 'strum' (rasgueo), 'pad' (acorde largo).
   */
  const SONGS = {
    village: { bpm: 100, root: 62, scale: 'major', prog: [0, 3, 4, 0, 5, 3, 4, 0], lead: 'flute', lead2: 'lute', leadG: 0.07,
      acc: 'strum', accInst: 'lute', accG: 0.035, strum: 'x...x.x.x...x.x.', bass: 'x.......x.......', bassInst: 'bass', kit: 'folk', drums: { k: 'x.......x.......', s: '....x.......x...' },
      mel: ['4:4 2:2 4:2 7:4 4:4 | 5:4 7:2 5:2 3:4 r:4 | 4:2 6:2 8:4 6:2 4:2 6:4 | 7:8 r:8', '9:4 7:2 5:2 7:8 | 5:2 7:2 10:4 9:2 7:2 5:4 | 4:4 6:4 8:2 6:2 4:4 | 4:2 2:2 0:12'] },
    forest: { bpm: 84, root: 62, scale: 'dorian', prog: [0, 6, 3, 0, 0, 6, 4, 4], lead: 'flute', lead2: 'harp', leadG: 0.07,
      acc: 'arp', accInst: 'harp', accG: 0.03, arp: 'x..x..x...x..x..', bass: 'x...............', bassInst: 'bass', pad: 'softpad', padG: 0.025,
      mel: ['4:6 2:2 0:4 2:4 | 8:6 6:2 4:4 6:4 | 7:4 5:4 3:4 5:4 | 4:12 r:4', '7:4 9:4 7:2 6:2 4:4 | 6:4 8:4 10:8 | 8:4 6:4 4:4 6:4 | 6:4 4:4 2:4 1:4'] },
    grove: { bpm: 72, root: 64, scale: 'lydian', prog: [0, 1, 0, 1, 5, 4, 0, 0], lead: 'bell', lead2: 'flute', leadG: 0.06,
      acc: 'arp', accInst: 'musicbox', accG: 0.025, arp: 'x.x.x.x.x.x.x.x.', bass: 'x...............', bassInst: 'sine', pad: 'softpad', padG: 0.03,
      mel: ['4:4 6:4 7:8 | 8:4 5:4 3:8 | 4:4 2:4 4:4 7:4 | 8:12 r:4', '9:4 7:4 5:8 | 6:4 8:4 11:8 | 9:4 7:4 4:4 2:4 | 0:16'] },
    plains: { bpm: 92, root: 60, scale: 'major', prog: [0, 4, 5, 3, 0, 4, 3, 4], lead: 'whistle', lead2: 'horn', leadG: 0.06,
      acc: 'strum', accInst: 'harp', accG: 0.03, strum: 'x.....x.....x...', bass: 'x.......x.......', bassInst: 'bass', pad: 'strings', padG: 0.02, kit: 'folk', drums: { k: 'x...........x...', h: '....x.......x...' },
      mel: ['0:4 4:4 7:6 9:2 | 8:6 6:2 4:8 | 5:4 7:4 9:4 7:4 | 5:12 r:4', '7:4 9:4 11:4 9:4 | 8:8 6:4 4:4 | 5:4 3:4 5:4 7:4 | 6:12 r:4'] },
    meadow: { bpm: 88, root: 65, scale: 'major', prog: [0, 3, 0, 4, 5, 3, 4, 0], lead: 'flute', lead2: 'kalimba', leadG: 0.065,
      acc: 'arp', accInst: 'kalimba', accG: 0.03, arp: 'x..x..x.x..x..x.', bass: 'x.......x.......', bassInst: 'bass', kit: 'folk', drums: { h: '..x...x...x...x.' },
      mel: ['2:4 4:4 7:4 4:4 | 5:4 7:4 5:8 | 4:2 2:2 0:4 2:4 4:4 | 4:4 8:4 6:8', '9:6 7:2 5:8 | 7:4 5:4 3:8 | 4:4 6:4 8:8 | 7:16'] },
    hills: { bpm: 96, root: 62, scale: 'mixo', prog: [0, 6, 0, 6, 3, 0, 6, 0], lead: 'pipes', lead2: 'whistle', leadG: 0.055, drone: true,
      acc: 'pad', bass: 'x.......x.......', bassInst: 'bass', kit: 'march', drums: { k: 'x.......x.......', s: '....x.x.....x.xx' },
      mel: ['0:2 2:2 4:4 4:2 6:2 7:4 | 8:4 10:4 8:4 6:4 | 7:4 4:4 2:4 4:4 | 6:12 r:4', '7:4 5:2 7:2 10:8 | 9:4 7:4 4:8 | 6:4 8:4 10:4 8:4 | 7:16'] },
    mountain: { bpm: 76, root: 57, scale: 'minor', prog: [0, 5, 2, 6, 0, 5, 3, 4], lead: 'horn', lead2: 'strings', leadG: 0.07,
      acc: 'pad', pad: 'strings', padG: 0.025, bass: 'x.......x.......', bassInst: 'cello', kit: 'tribal', drums: { k: 'x...........x...', s: '........x.......' },
      mel: ['0:6 4:2 7:8 | 7:4 9:4 7:4 5:4 | 4:6 6:2 9:8 | 8:12 r:4', '7:4 9:4 11:8 | 12:4 11:4 9:8 | 10:4 9:4 7:4 5:4 | 6:8 4:8'] },
    ruins: { bpm: 66, root: 57, scale: 'dorian', prog: [0, 3, 0, 3, 6, 4, 0, 0], lead: 'cello', lead2: 'harp', leadG: 0.08,
      acc: 'arp', accInst: 'harp', accG: 0.03, arp: 'x...x...x...x...', bass: 'x...............', bassInst: 'bass', pad: 'softpad', padG: 0.02,
      mel: ['4:8 2:4 0:4 | 3:4 5:4 7:8 | 6:4 4:4 2:8 | 5:16', '8:8 10:4 8:4 | 6:8 4:8 | 2:4 4:4 7:8 | 0:16'] },
    darkwood: { bpm: 60, root: 52, scale: 'harm', prog: [0, 0, 5, 5, 3, 3, 4, 4], lead: 'musicbox', lead2: 'cello', leadG: 0.06,
      acc: 'pad', pad: 'darkpad', padG: 0.03, bass: 'x...............', bassInst: 'cello', drone: true,
      mel: ['7:6 6:2 4:8 | 3:4 4:4 2:8 | 5:6 7:2 9:8 | 7:16', '10:6 9:2 7:8 | 5:4 7:4 3:8 | 6:6 8:2 11:8 | 10:4 8:4 6:8'] },
    bloodwood: { bpm: 64, root: 52, scale: 'phrygN', prog: [0, 1, 0, 1, 6, 1, 0, 0], lead: 'strings', lead2: 'choirO', leadG: 0.06,
      acc: 'pad', pad: 'darkpad', padG: 0.03, bass: 'x.......x.......', bassInst: 'cello', kit: 'heart', drums: { k: 'x.......x.......', s: '..x.......x.....' },
      mel: ['0:4 1:4 0:8 | 1:4 3:4 5:8 | 4:4 3:4 1:4 0:4 | 1:16', '6:4 8:4 10:8 | 8:6 7:2 5:8 | 4:4 3:4 1:8 | 0:16'] },
    cave: { bpm: 58, root: 50, scale: 'minor', prog: [0, 0, 6, 6, 5, 5, 4, 4], lead: 'kalimba', lead2: 'bell', leadG: 0.06,
      acc: 'pad', pad: 'sine', padG: 0.03, bass: 'x...............', bassInst: 'sine', drone: true,
      mel: ['r:8 4:8 | 2:4 0:12 | r:8 6:8 | 8:4 6:12', 'r:4 9:4 7:8 | 5:16 | r:4 6:4 8:4 11:4 | 8:16'] },
    lair: { bpm: 70, root: 47, scale: 'phrygN', prog: [0, 1, 0, 1, 5, 4, 0, 0], lead: 'horn', lead2: 'brass', leadG: 0.07,
      acc: 'pad', pad: 'darkpad', padG: 0.025, bass: 'x.x.x..xx.x.x..x', bassInst: 'bassSynth', bassG: 0.08, kit: 'tribal', drums: { k: 'x.....x.x.......', s: '........x.......' },
      mel: ['0:2 0:2 1:4 0:8 | 1:4 3:4 1:8 | 0:4 -2:4 0:8 | 1:16', '5:4 7:4 9:8 | 8:4 6:4 4:8 | 3:4 1:4 0:8 | 0:16'] },
    crypt: { bpm: 56, root: 50, scale: 'harm', prog: [0, 3, 4, 0, 5, 3, 4, 4], lead: 'organ', lead2: 'choir', leadG: 0.05,
      acc: 'pad', pad: 'choirO', padG: 0.025, bass: 'x...............', bassInst: 'organ', bassG: 0.05,
      mel: ['7:8 6:4 7:4 | 5:8 3:8 | 4:4 6:4 8:8 | 7:16', '9:8 7:4 5:4 | 10:8 7:8 | 6:4 4:4 6:4 8:4 | 11:16'] },
    graveyard: { bpm: 68, root: 57, scale: 'harm', prog: [0, 5, 3, 4, 0, 5, 3, 4], lead: 'musicbox', lead2: 'whistle', leadG: 0.06,
      acc: 'arp', accInst: 'harp', accG: 0.022, arp: 'x...x...x...x...', pad: 'darkpad', padG: 0.02, bass: 'x...............', bassInst: 'cello',
      mel: ['4:4 7:4 6:4 4:4 | 5:8 7:8 | 3:4 5:4 7:4 5:4 | 4:8 6:8', '11:4 9:4 7:4 4:4 | 9:8 12:8 | 10:4 9:4 7:4 5:4 | 6:16'] },
    gothic: { bpm: 80, root: 50, scale: 'harm', prog: [0, 3, 4, 0, 5, 1, 4, 4], lead: 'harpsi', lead2: 'organ', leadG: 0.06,
      acc: 'arp', accInst: 'harpsi', accG: 0.025, arp: 'x.x.x.x.x.x.x.x.', pad: 'strings', padG: 0.018, bass: 'x.......x.......', bassInst: 'cello',
      mel: ['7:2 6:2 7:2 4:2 2:2 4:2 0:4 | 5:2 7:2 10:4 9:2 7:2 5:4 | 6:2 8:2 11:4 8:4 6:4 | 7:16', '9:4 7:2 5:2 2:4 5:4 | 8:4 5:2 3:2 1:8 | 4:2 6:2 8:2 11:2 10:4 8:4 | 6:16'] },
    swamp: { bpm: 74, root: 50, scale: 'dorian', prog: [0, 3, 0, 3, 4, 3, 0, 0], lead: 'clarinet', lead2: 'kalimba', leadG: 0.07,
      acc: 'strum', accInst: 'oud', accG: 0.025, strum: 'x.....x.....x...', bass: 'x..x..x...x..x..', bassInst: 'bassPluck', bassG: 0.09, kit: 'tribal', drums: { h: '...x.......x....' },
      mel: ['0:3 2:3 3:2 4:8 | 5:4 3:4 1:8 | 0:3 2:3 4:2 7:8 | 5:16', '8:4 6:4 4:8 | 5:4 3:4 1:4 3:4 | 2:4 1:4 0:8 | 0:16'] },
    coast: { bpm: 72, bar: 12, root: 60, scale: 'major', prog: [0, 4, 5, 3, 0, 4, 3, 0], lead: 'flute', lead2: 'harp', leadG: 0.065,
      acc: 'arp', accInst: 'harp', accG: 0.03, arp: 'x.xx.xx.xx.x', bass: 'x.....x.....', bassInst: 'bass', pad: 'softpad', padG: 0.02,
      mel: ['4:6 2:3 4:3 | 8:6 6:6 | 5:3 7:3 9:6 | 7:12', '7:6 9:3 7:3 | 6:3 4:3 6:6 | 5:6 3:6 | 4:3 2:3 0:6'] },
    pirate: { bpm: 118, root: 62, scale: 'dorian', prog: [0, 0, 6, 6, 0, 0, 6, 0], lead: 'reed', lead2: 'whistle', leadG: 0.06,
      acc: 'strum', accInst: 'lute', accG: 0.03, strum: 'x...x.x.x...x.x.', bass: 'x...x...x...x...', bassInst: 'bassPluck', bassG: 0.1, kit: 'folk', drums: { k: 'x...x...x...x...', s: '..x...x...x...x.' },
      mel: ['7:4 4:2 4:2 2:2 4:2 7:4 | 9:4 7:2 4:2 2:4 0:4 | 6:4 8:2 8:2 10:4 8:4 | 6:2 4:2 6:2 8:2 6:8', '4:2 7:2 7:2 9:2 7:4 4:4 | 2:2 4:2 7:2 4:2 2:4 0:4 | 1:4 3:4 6:4 8:4 | 7:4 4:4 0:8'] },
    sea: { bpm: 60, bar: 12, root: 55, scale: 'mixo', prog: [0, 6, 3, 0, 0, 6, 4, 0], lead: 'horn', lead2: 'choirO', leadG: 0.065,
      acc: 'arp', accInst: 'harp', accG: 0.028, arp: 'x.xx.xx.xx.x', pad: 'strings', padG: 0.022, bass: 'x.....x.....', bassInst: 'cello',
      mel: ['0:6 4:6 | 6:6 8:6 | 5:6 7:6 | 4:12', '7:4 9:4 11:4 | 10:6 8:6 | 6:4 8:4 6:4 | 7:12'] },
    abyss: { bpm: 50, root: 45, scale: 'phrygN', prog: [0, 0, 1, 1, 0, 0, 6, 6], lead: 'whale', lead2: 'bell', leadG: 0.06,
      acc: 'pad', pad: 'darkpad', padG: 0.035, bass: 'x...............', bassInst: 'sine', bassG: 0.1, drone: true,
      mel: ['r:8 0:8 | 1:16 | r:4 4:4 3:8 | 0:16', 'r:8 7:8 | 8:8 7:8 | 6:16 | 8:16'] },
    desert: { bpm: 90, root: 62, scale: 'phryg', prog: [0, 0, 1, 0, 6, 1, 0, 0], lead: 'reed', lead2: 'oud', leadG: 0.06, drone: true,
      acc: 'strum', accInst: 'oud', accG: 0.03, strum: 'x..x..x.x...x...', bass: 'x..x....x..x....', bassInst: 'bassPluck', kit: 'darbuka', drums: { k: 'x.....x...x.....', s: '...x....x.....x.', h: '..x.......x...x.' },
      mel: ['0:2 1:2 2:4 1:2 0:2 1:4 | 2:2 3:2 4:4 3:2 2:2 1:4 | 0:2 1:2 2:2 3:2 4:4 2:4 | 1:4 0:12', '6:4 8:2 6:2 5:4 4:4 | 5:2 4:2 3:2 2:2 1:8 | 2:2 1:2 0:4 -1:4 0:4 | 0:16'] },
    arcane: { bpm: 76, root: 60, scale: 'lydian', prog: [0, 1, 0, 1, 4, 1, 0, 0], lead: 'bell', lead2: 'choir', leadG: 0.055,
      acc: 'arp', accInst: 'musicbox', accG: 0.022, arp: 'xxxxxxxxxxxxxxxx', pad: 'softpad', padG: 0.025, bass: 'x...............', bassInst: 'sine',
      mel: ['4:4 3:4 4:4 7:4 | 8:4 5:4 3:8 | 2:4 3:4 4:4 6:4 | 5:16', '6:4 8:4 11:8 | 10:4 8:4 5:8 | 7:4 9:4 11:4 9:4 | 7:16'] },
    dream: { bpm: 54, bar: 12, root: 60, scale: 'major', prog: [0, 5, 3, 4, 0, 5, 3, 0], lead: 'musicbox', lead2: 'flute', leadG: 0.06,
      acc: 'arp', accInst: 'harp', accG: 0.022, arp: 'x..x..x..x..', pad: 'softpad', padG: 0.03, bass: 'x...........', bassInst: 'sine',
      mel: ['7:3 9:3 11:6 | 9:6 7:6 | 7:3 5:3 3:6 | 4:12', '11:6 9:3 7:3 | 12:6 9:6 | 10:3 9:3 7:6 | 7:12'] },
    sky: { bpm: 104, root: 60, scale: 'lydian', prog: [0, 1, 0, 1, 5, 4, 1, 0], lead: 'flute', lead2: 'bell', leadG: 0.06,
      acc: 'arp', accInst: 'harp', accG: 0.026, arp: 'x.x.xx.x.x.xx.x.', pad: 'strings', padG: 0.016, bass: 'x.......x.......', bassInst: 'bass', kit: 'folk', drums: { h: '..x...x...x...x.' },
      mel: ['7:3 8:3 9:2 11:8 | 12:3 10:3 8:2 5:8 | 7:3 9:3 11:2 14:8 | 12:16', '12:4 9:4 7:8 | 11:4 8:4 6:8 | 8:4 10:4 12:8 | 11:4 9:4 7:8'] },
    space: { bpm: 84, root: 57, scale: 'dorian', prog: [0, 3, 0, 3, 6, 6, 0, 0], lead: 'lead', lead2: 'synth', leadG: 0.05,
      acc: 'arp', accInst: 'synth', accG: 0.02, arp: 'x.xxx.xxx.xxx.xx', pad: 'softpad', padG: 0.025, bass: 'x.......x.......', bassInst: 'bassSynth', kit: 'machine', drums: { h: '..x...x...x...x.' },
      mel: ['7:8 9:4 7:4 | 10:8 12:8 | 11:4 9:4 7:8 | 5:16', '13:8 10:8 | 8:4 10:4 13:8 | 11:8 9:8 | 7:16'] },
    volcano: { bpm: 92, root: 50, scale: 'harm', prog: [0, 0, 5, 4, 0, 0, 3, 4], lead: 'brass', lead2: 'choir', leadG: 0.055,
      acc: 'pad', pad: 'darkpad', padG: 0.03, bass: 'x.x.x.x.x.x.x.x.', bassInst: 'bassDist', bassG: 0.07, kit: 'war', drums: { k: 'x..x..x.x..x..x.', s: '....x.......x...' },
      mel: ['0:2 0:2 2:2 4:2 7:8 | 6:2 4:2 6:4 4:8 | 5:4 7:4 9:8 | 8:4 6:4 4:8', '7:4 9:4 11:8 | 9:4 7:4 4:8 | 10:4 8:4 7:4 5:4 | 6:16'] },
    hell: { bpm: 100, root: 47, scale: 'phrygN', prog: [0, 1, 0, 1, 0, 1, 6, 1], lead: 'choir', lead2: 'brass', leadG: 0.055,
      acc: 'pad', pad: 'darkpad', padG: 0.03, bass: 'xx.xx.x.xx.xx.x.', bassInst: 'bassDist', bassG: 0.07, kit: 'war', drums: { k: 'x..x..x...x..x..', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      mel: ['0:4 1:4 0:2 3:2 1:4 | 1:4 3:4 5:8 | 7:4 8:4 7:2 5:2 3:4 | 1:16', '7:2 8:2 10:4 8:4 7:4 | 8:8 5:8 | 6:4 4:4 3:4 1:4 | 1:8 0:8'] },
    jungle: { bpm: 108, root: 60, scale: 'mixo', prog: [0, 6, 0, 6, 3, 6, 0, 0], lead: 'marimba', lead2: 'flute', leadG: 0.07,
      acc: 'arp', accInst: 'kalimba', accG: 0.025, arp: 'x..x..x...x..x..', bass: 'x..x..x.x..x..x.', bassInst: 'bassPluck', kit: 'tribal', drums: { k: 'x.....x.....x...', s: '...x.....x....x.', h: 'x.x.x.x.x.x.x.x.' },
      mel: ['4:2 r:2 4:2 7:2 6:4 4:4 | 6:2 r:2 8:2 6:2 3:4 1:4 | 0:2 2:2 4:2 7:2 9:4 7:4 | 6:16', '5:2 7:2 10:4 7:4 5:4 | 6:4 8:4 10:8 | 7:2 9:2 7:2 4:2 2:4 0:4 | 0:16'] },
    machine: { bpm: 112, root: 52, scale: 'minor', prog: [0, 0, 5, 5, 3, 3, 4, 4], lead: 'synth', lead2: 'lead', leadG: 0.05,
      acc: 'arp', accInst: 'synth', accG: 0.018, arp: 'xxxxxxxxxxxxxxxx', bass: 'x.x.x.x.x.x.x.x.', bassInst: 'bassSynth', kit: 'machine', drums: { k: 'x...x...x...x...', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx' },
      mel: ['0:2 4:2 7:2 4:2 0:2 4:2 7:4 | 0:2 4:2 7:2 4:2 9:4 7:4 | 5:2 7:2 9:2 7:2 5:2 9:2 12:4 | 11:8 9:8', '3:2 5:2 7:2 10:2 9:4 7:4 | 5:4 7:4 10:8 | 4:2 6:2 8:2 11:2 10:4 8:4 | 6:8 8:8'] },
    factory: { bpm: 96, root: 48, scale: 'harm', prog: [0, 0, 3, 3, 5, 5, 4, 4], lead: 'brass', lead2: 'synth', leadG: 0.05,
      acc: 'arp', accInst: 'harpsi', accG: 0.02, arp: 'x.x.x.x.x.x.x.x.', bass: 'x..x..x.x..x..x.', bassInst: 'bassDist', bassG: 0.07, kit: 'machine', drums: { k: 'x..x..x.x..x..x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      mel: ['0:4 2:4 4:4 3:4 | 2:4 0:4 -1:8 | 3:4 5:4 7:4 5:4 | 3:8 2:8', '5:4 7:4 9:8 | 7:4 5:4 4:8 | 6:4 4:4 6:4 8:4 | 6:16'] },
    portal: { bpm: 66, root: 60, scale: 'whole', prog: [0, 0, 1, 1, 0, 0, 2, 2], lead: 'bell', lead2: 'whale', leadG: 0.055,
      acc: 'arp', accInst: 'musicbox', accG: 0.02, arp: 'x.x.x.x.x.x.x.x.', pad: 'softpad', padG: 0.03, bass: 'x...............', bassInst: 'sine',
      mel: ['0:4 2:4 4:4 6:4 | 5:8 3:8 | 4:4 2:4 1:4 2:4 | 0:16', '6:4 8:4 10:8 | 9:4 7:4 5:8 | 3:4 5:4 7:4 6:4 | 4:16'] },
    // pelea y jefe: el instrumento lo pone la zona
    fight: { bpm: 138, root: 57, scale: 'minor', prog: [0, 5, 2, 6, 0, 5, 3, 4], leadG: 0.05,
      acc: 'arp', accInst: 'synth', accG: 0.018, arp: 'x.x.x.x.x.x.x.x.', pad: 'strings', padG: 0.015, bass: 'x.xxx.xxx.xxx.xx', bassInst: 'bassSynth', bassG: 0.09, kit: 'war', drums: { k: 'x...x...x...x.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      mel: ['7:2 7:2 7:2 9:2 7:4 4:4 | 5:2 5:2 7:2 9:2 12:4 9:4 | 9:2 9:2 9:2 11:2 9:4 6:4 | 8:4 10:4 8:4 6:4', '7:4 11:4 14:4 11:4 | 12:4 9:4 7:4 5:4 | 10:4 7:4 5:4 3:4 | 4:4 6:4 8:4 11:4'] },
    boss: { bpm: 150, root: 52, scale: 'harm', prog: [0, 0, 3, 4, 0, 5, 3, 4], leadG: 0.05,
      acc: 'arp', accInst: 'synth', accG: 0.016, arp: 'x.xxx.xxx.xxx.xx', pad: 'darkpad', padG: 0.03, bass: 'xxxxxxxxxxxxxxxx', bassInst: 'bassDist', bassG: 0.07, kit: 'war', drone: true, drums: { k: 'x..xx...x..xx.x.', s: '....x.......x..x', h: 'xxxxxxxxxxxxxxxx' },
      mel: ['0:4 0:2 1:2 2:4 4:4 | 7:4 6:2 7:2 4:8 | 3:4 5:4 7:4 5:4 | 4:4 6:4 8:8', '7:2 7:2 7:2 9:2 11:8 | 12:4 9:4 7:4 5:4 | 10:4 7:4 5:4 3:4 | 4:4 6:4 8:4 11:4'] },
  };
  // lo que suena en la zona → qué instrumento lleva en la pelea
  const FIGHT_LEAD = { village: 'lute', forest: 'flute', grove: 'bell', plains: 'horn', meadow: 'flute', hills: 'pipes', mountain: 'horn', ruins: 'strings', darkwood: 'strings', bloodwood: 'strings', cave: 'brass', lair: 'brass', crypt: 'organ', graveyard: 'organ', gothic: 'harpsi', swamp: 'clarinet', coast: 'horn', pirate: 'reed', sea: 'horn', abyss: 'brass', desert: 'reed', arcane: 'lead', dream: 'lead', sky: 'horn', space: 'lead', volcano: 'brass', hell: 'choir', jungle: 'marimba', machine: 'synth', factory: 'synth', portal: 'lead' };

  /** Convierte "4:4 2:2 | ..." en un mapa paso → [grado, duración]. */
  function parseMelody(phrases, barLen) {
    const score = {};
    let pos = 0;
    for (const ph of phrases) {
      for (const tok of ph.replace(/\|/g, ' ').split(/\s+/).filter(Boolean)) {
        const [d, l] = tok.split(':');
        const len = Number(l) || 4;
        if (d !== 'r') score[pos] = [Number(d), len];
        pos += len;
      }
    }
    return { score, total: pos, want: barLen * 8 };
  }
  const parsedCache = {};
  function parsedOf(id, th) {
    if (!parsedCache[id]) parsedCache[id] = parseMelody(th.mel, th.bar || 16);
    return parsedCache[id];
  }

  let song = null;      // el tema que suena
  const fading = [];    // los que se están apagando

  function startTheme(m) {
    if (!ctx) return;
    const t = ctx.currentTime;
    if (song) {
      song.g.gain.cancelScheduledValues(t);
      song.g.gain.setTargetAtTime(0.0001, t, m.fight || (mood && mood.fight) ? 0.15 : 0.8);
      const old = song;
      fading.push(old);
      setTimeout(() => { try { old.g.disconnect(); } catch (e) { /* nada */ } const i = fading.indexOf(old); if (i >= 0) fading.splice(i, 1); }, 6000);
    }
    const id = SONGS[m.theme] ? m.theme : 'plains';
    const base = SONGS[id];
    const zone = m.biome && SONGS[m.biome] ? m.biome : 'plains';
    // de noche: la misma canción, más lenta, más grave y sin batería
    const night = !!m.night && !m.fight;
    const th = Object.assign({}, base, night ? { bpm: Math.round(base.bpm * 0.8), kit: null, drums: null, leadG: base.leadG * 0.8 } : {});
    if (m.fight) { th.lead = FIGHT_LEAD[zone] || 'brass'; th.lead2 = th.lead; }
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.setTargetAtTime(1, t + (m.fight ? 0.05 : 0.6), m.fight ? 0.1 : 1.2);
    g.connect(bus.music.dry);
    const wet = ctx.createGain();
    wet.gain.value = night ? 0.7 : 0.5;
    g.connect(wet); wet.connect(bus.music.wet);
    song = { id, th, g, night, root: th.root + (m.root || 0) - (night ? 12 * 0 : 0), step: 0, next: t + (m.fight ? 0.1 : 0.8), mel: parsedOf(id, base) };
  }

  function scaleNote(sc, root, d) {
    const s = SCALES[sc];
    const n = s.length;
    return root + s[((d % n) + n) % n] + 12 * Math.floor(d / n);
  }
  function chordNotes(sc, root, deg) { return [scaleNote(sc, root, deg), scaleNote(sc, root, deg + 2), scaleNote(sc, root, deg + 4)]; }

  function play(inst, t, m, d, g) { (INST[inst] || INST.sine)(t, m, d, g); }

  function playStep(sg, t) {
    const th = sg.th;
    const barLen = th.bar || 16;
    const spb = 60 / th.bpm / (barLen === 12 ? 6 : 4); // segundos por paso
    const loopLen = barLen * 8;
    const pos = sg.step % loopLen;
    const loop = Math.floor(sg.step / loopLen);
    const st = pos % barLen;
    const bar = Math.floor(pos / barLen);
    const deg = th.prog[bar % th.prog.length];
    const ch = chordNotes(th.scale, sg.root, deg);
    // acorde largo de fondo
    if (st === 0 && th.pad) {
      const dur = spb * barLen;
      ch.forEach((m) => play(th.pad, t, m, dur, th.padG || 0.025));
    }
    if (st === 0 && th.drone && bar % 2 === 0) play('sine', t, sg.root - 12, spb * barLen * 2, 0.045);
    // acompañamiento
    if (th.acc === 'arp' && th.arp && th.arp[st] === 'x') {
      const order = [0, 1, 2, 1, 0, 2, 1, 2];
      const k = order[(st + bar) % order.length];
      play(th.accInst, t, ch[k] + (st >= barLen / 2 ? 12 : 0), spb * 2, th.accG || 0.03);
    } else if (th.acc === 'strum' && th.strum && th.strum[st] === 'x') {
      ch.forEach((m, i) => play(th.accInst, t + i * 0.018, m, spb * 2, (th.accG || 0.03) * (st === 0 ? 1.1 : 0.8)));
    }
    if (th.bass && th.bass[st] === 'x') {
      const fifth = th.bass.split('x').length > 5 && st % 8 === 4 ? scaleNote(th.scale, sg.root, deg + 4) - 24 : ch[0] - 24;
      play(th.bassInst || 'bass', t, fifth, spb * (th.bass.indexOf('x', st + 1) > 0 ? Math.min(8, th.bass.indexOf('x', st + 1) - st) : barLen - st) * 0.9, (th.bassG || 0.1) * 0.7);
    }
    if (th.kit && th.drums && !sg.night) {
      const kit = KIT[th.kit];
      for (const k in th.drums) if (th.drums[k][st] === 'x' && kit[k]) kit[k](t);
    }
    // la melodía: dos vueltas con el instrumento de la zona, una con el segundo, y una de descanso
    const phase = loop % 4;
    const ev = sg.mel.score[pos];
    if (ev && phase !== 3) {
      const inst = phase === 2 ? (th.lead2 || th.lead) : th.lead;
      const up = phase === 1 && !sg.night && /flute|whistle|bell|musicbox|kalimba|marimba|harp/.test(inst) ? 12 : 0;
      let m = scaleNote(th.scale, sg.root, ev[0]) + 12 + up - (sg.night ? 12 : 0);
      while (m > 93) m -= 12;
      while (m < 50) m += 12;
      play(inst || 'sine', t, m, spb * ev[1] * 0.95, th.leadG || 0.06);
    }
    sg.step++;
    sg.next += spb;
  }

  let lastTick = 0;
  function schedule() {
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const dt = lastTick ? Math.min(1, now - lastTick) : 0.09;
    lastTick = now;
    if (!prefs.on) return;
    if (prefs.amb > 0) ambTick(now, dt);
    if (song && prefs.music > 0) {
      if (song.next < now - 0.5) song.next = now + 0.05; // la pestaña estuvo dormida
      while (song.next < now + 0.3) playStep(song, song.next);
    } else if (song) {
      song.next = now + 0.1;
    }
  }

  // ---------------------------------------------------------------
  // Ajustes y botones
  // ---------------------------------------------------------------

  function isOn() { return !!prefs.on; }
  function setOn(on) {
    prefs.on = !!on;
    save();
    if (prefs.on) unlock();
    applyVolumes(true);
    refreshButtons();
    if (A.Bus) A.Bus.emit('sound:changed', { on: prefs.on });
  }
  function toggle() { setOn(!prefs.on); return prefs.on; }
  function volume(kind) { return prefs[kind] != null ? prefs[kind] : 0; }
  function setVolume(kind, v) {
    if (!(kind in DEF) || kind === 'on') return;
    prefs[kind] = Math.max(0, Math.min(1, Number(v) || 0));
    save();
    applyVolumes(true);
  }

  function title(on) { return on ? 'Apagar sonido y música' : 'Prender sonido y música'; }
  function iconHtml(on, size) { return A.ItemSprites ? A.ItemSprites.icon(on ? 'music' : 'music_off', { size: size || 20 }) : (on ? '♪' : '×'); }

  /** El botón de la nota musical (para poner al lado del parlante del narrador). */
  function button(size, cls) {
    if (!supported()) return '';
    const on = prefs.on;
    return `<button type="button" class="sound-toggle ${cls || 'voice-toggle'} ${on ? 'is-on' : ''}" data-sound-toggle data-size="${size || 20}" title="${title(on)}" aria-label="${title(on)}" aria-pressed="${on ? 'true' : 'false'}">${iconHtml(on, size)}</button>`;
  }

  function refreshButtons() {
    if (typeof document === 'undefined') return;
    const on = prefs.on;
    document.querySelectorAll('[data-sound-toggle]').forEach((b) => {
      b.classList.toggle('is-on', on);
      b.title = title(on);
      b.setAttribute('aria-label', title(on));
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (!b.dataset.keepHtml) b.innerHTML = iconHtml(on, Number(b.dataset.size) || 20);
    });
    document.querySelectorAll('.menu-sound').forEach((el) => el.classList.toggle('is-on', on));
    document.querySelectorAll('[data-sound-state]').forEach((el) => { el.textContent = on ? 'Encendido: tocá para apagar' : 'Apagado: tocá para prender'; });
  }

  /** Un sonidito de muestra al mover la barra de efectos. */
  function preview(kind) {
    if (!ready()) return;
    const t = ctx.currentTime + 0.03;
    if (kind === 'sfx') hit('slash', t, false, false);
    else if (kind === 'amb') { const d = AMB[mood && mood.biome] || AMB.forest; const ev = (d.ev || [])[0]; if (ev && AMB_FX[ev[0]]) AMB_FX[ev[0]](t); }
  }

  if (typeof document !== 'undefined' && document.addEventListener) {
    const wake = () => { if (prefs.on) unlock(); else ensure(); };
    ['pointerdown', 'touchend', 'keydown', 'mousedown'].forEach((ev) => document.addEventListener(ev, wake, true));
    document.addEventListener('click', (ev) => {
      const b = ev.target && ev.target.closest ? ev.target.closest('[data-sound-toggle]') : null;
      if (!b) return;
      ev.preventDefault();
      ev.stopPropagation();
      toggle();
    }, true);
    document.addEventListener('input', (ev) => {
      const el = ev.target;
      if (!el || !el.dataset || !el.dataset.soundVol) return;
      setVolume(el.dataset.soundVol, Number(el.value) / 100);
      const out = el.parentElement && el.parentElement.querySelector('[data-sound-pct]');
      if (out) out.textContent = `${el.value}%`;
    }, true);
    document.addEventListener('change', (ev) => {
      const el = ev.target;
      if (el && el.dataset && el.dataset.soundVol) preview(el.dataset.soundVol);
    }, true);
    document.addEventListener('visibilitychange', () => {
      if (!ctx || !unlocked) return;
      try { if (document.hidden) ctx.suspend(); else ctx.resume(); } catch (e) { /* nada */ }
    });
  }
  if (A.Bus) A.Bus.on('player:leveled', () => jingle('level'));

  // v3.244.0: sonidos de las escenas al explorar (dado, premio, pista, prueba)
  function scene(kind) {
    if (!ready()) return;
    const t = ctx.currentTime + 0.03;
    if (kind === 'dice') dice(t);
    else if (kind === 'ok') arp(t, [72, 76, 79], { type: 'triangle', g: 0.07, step: 0.07, dur: 0.35 });
    else if (kind === 'fail') fumble(t);
    else if (kind === 'coin') { tone(t, 0.12, { type: 'square', f: mtof(88), g: 0.04, lp: 5000 }); tone(t + 0.07, 0.3, { type: 'square', f: mtof(93), g: 0.04, lp: 5000, send: 0.3 }); }
    else if (kind === 'clue') arp(t, [69, 74, 78, 81], { type: 'sine', g: 0.08, step: 0.11, dur: 0.6 });
    else if (kind === 'tick') tone(t, 0.05, { type: 'square', f: mtof(84), g: 0.03, lp: 4000 });
    else if (kind === 'good') tone(t, 0.18, { type: 'triangle', f: mtof(81), g: 0.07, send: 0.2 });
    else if (kind === 'bad') tone(t, 0.2, { type: 'sawtooth', f: mtof(45), g: 0.05, lp: 900 });
    else if (kind === 'mimic') { grumble(t); thud(t + 0.05, 120, 0.3); }
  }

  A.Sound = { supported, isOn, setOn, toggle, volume, setVolume, button, refreshButtons, fight, jingle, unlock, scene,
    _tap: () => { const d = ctx.createMediaStreamDestination(); master.connect(d); return d.stream; },
    _test: {
      profileOf,
      cry: (kind, mood) => cry({ kind, size: 1, pitch: 1 }, mood, ctx.currentTime + 0.05, 1),
      spell: (name, el) => { const e = { spell: name, fx: { kind: 'spell', element: el, target: 'x' } }; fight(e, { at: 500 }); },
      material: (m) => material(m, ctx.currentTime + 0.05, false),
      intro: () => fightIntro(A.State.combat),
    },
    _debug: () => ({ ctx: ctx && ctx.state, unlocked, mood, theme: song && song.id, night: song && song.night, lead: song && song.th.lead }),
    _songs: () => Object.keys(SONGS) };
})(window.Aventurs);
