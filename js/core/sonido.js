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

  function isHero(k) { return k === 'player' || String(k || '').startsWith('hero:'); }

  function fight(entry, w) {
    if (!ready() || !entry || !entry.fx) return;
    try {
      const fx = entry.fx;
      const base = ctx.currentTime + 0.02;
      const T = (ms) => base + Math.max(0, ms || 0) / 1000;
      const at = T(w && w.at);
      if (w && w.dice != null && (fx.kind === 'attack' || fx.kind === 'spell' || fx.kind === 'flee' || fx.kind === 'save' || fx.kind === 'tame')) dice(T(w.dice));
      switch (fx.kind) {
        case 'attack': {
          const style = (w && w.style) || { kind: 'slash' };
          if (style.kind === 'arrow') tone(T(w.at - 260), 0.24, { f: 1500, f2: 700, g: 0.05 });
          else if (entry.result !== 'fumble') swish(T(w.at - 170), 600, 2200, 0.08, 0.15);
          if (entry.result === 'hit' || entry.result === 'crit') {
            hit(style.kind, at, entry.result === 'crit', isHero(fx.target));
            if (style.element) elementTouch(style.element, at);
          } else if (entry.result === 'evaded') whoosh(at);
          else if (entry.result === 'fumble') fumble(at);
          break;
        }
        case 'spell':
          if (!fx.chain && !fx.orbital) cast(base, fx.element);
          if (fx.miss) whoosh(at);
          else spell(fx.element || 'arcane', at, !!fx.crit, !!fx.chain);
          break;
        case 'heal': heal(at, !(fx.amount > 0) && fx.mana > 0); break;
        case 'cast': cast(base, 'arcane'); break;
        case 'buff': if (entry.passive) passive(at); else buff(at); break;
        case 'tick': tick(fx.effect || 'poison', at); break;
        case 'status': status(fx.effect, at); break;
        case 'stun': stun(at); break;
        case 'death': if (!entry.fled) death(at, isHero(fx.target)); else run(at); break;
        case 'summon': summon(at); break;
        case 'flee': if (entry.result === 'hit') run(at); else grumble(at); break;
        case 'save': if (entry.result === 'hit') shield(at); break;
        case 'tame': if (entry.result === 'hit') love(at); else grumble(at); break;
        case 'tamed': love(at); break;
        case 'passive': passive(at); break;
        default: break;
      }
    } catch (e) { /* el sonido nunca rompe la pelea */ }
  }

  // ---------------------------------------------------------------
  // Dónde estás: qué música y qué ambiente
  // ---------------------------------------------------------------

  const THEME_OF = {
    village: 'town',
    forest: 'calm', grove: 'calm', plains: 'calm', meadow: 'calm', hills: 'calm', mountain: 'calm', ruins: 'calm',
    darkwood: 'dark', bloodwood: 'dark', cave: 'dark', crypt: 'dark', lair: 'dark', graveyard: 'dark', gothic: 'dark', swamp: 'dark', abyss: 'dark', hell: 'dark', volcano: 'dark',
    arcane: 'mystic', dream: 'mystic', sky: 'mystic', space: 'mystic', portal: 'mystic', machine: 'dark', factory: 'dark', jungle: 'calm', // v3.38
    coast: 'sea', pirate: 'sea', sea: 'sea',
    desert: 'desert',
  };

  let mood = null;
  let lastCombatResult = null;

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
    if (!S.player) return { theme: 'calm', root: 0, biome: null, night: false, fight: false, key: 'title' };
    const p = currentPlace();
    const c = S.combat;
    const fighting = !!(c && !c.result && Array.isArray(c.enemies));
    if (fighting) {
      const boss = c.enemies.some((e) => e && e.category === 'boss');
      const theme = boss ? 'boss' : 'fight';
      return { theme, root: hash(p.id) % 5 - 2, biome: p.biome, night, fight: true, key: `${theme}|${p.id}` };
    }
    let theme = THEME_OF[p.biome] || 'calm';
    if (night && (theme === 'calm' || theme === 'town')) theme = 'night';
    const root = hash(p.id) % 5 - 2;
    return { theme, root, biome: p.biome, night, fight: false, key: `${theme}|${root}` };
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
  // Música: se arma sola con acordes, bajo, arpegios y una melodía
  // ---------------------------------------------------------------

  const SCALES = {
    major: [0, 2, 4, 5, 7, 9, 11],
    minor: [0, 2, 3, 5, 7, 8, 10],
    dorian: [0, 2, 3, 5, 7, 9, 10],
    lydian: [0, 2, 4, 6, 7, 9, 11],
    harm: [0, 2, 3, 5, 7, 8, 11],
    phryg: [0, 1, 4, 5, 7, 8, 10],
    mixo: [0, 2, 4, 5, 7, 9, 10],
  };

  // prog = grados del acorde de cada compás; arp/bass/mel = patrones de 16 pasos
  const THEMES = {
    calm: { bpm: 78, root: 62, scale: 'major', prog: [0, 5, 3, 4, 0, 3, 5, 4], pad: 'triangle', padG: 0.035,
      bass: 'x.......x.......', arp: 'x..x..x...x..x..', arpG: 0.035, mel: 0.22, melG: 0.05, melType: 'triangle' },
    town: { bpm: 96, root: 65, scale: 'major', prog: [0, 3, 4, 0, 5, 3, 4, 4], pad: 'sine', padG: 0.03,
      bass: 'x...x...x...x...', bassG: 0.09, arp: 'x.xx.xx.x.xx.xx.', arpG: 0.03, arpType: 'triangle', mel: 0.32, melG: 0.05, melType: 'square',
      drums: { k: 'x.......x.......', h: '....x.......x...' } },
    night: { bpm: 66, root: 57, scale: 'dorian', prog: [0, 3, 0, 6, 5, 3, 4, 0], pad: 'sine', padG: 0.04,
      bass: 'x...............', arp: 'x.....x.....x...', arpG: 0.03, arpType: 'sine', mel: 0.14, melG: 0.04, melType: 'sine' },
    dark: { bpm: 62, root: 50, scale: 'minor', prog: [0, 0, 5, 5, 3, 3, 4, 4], pad: 'sawtooth', padLp: 700, padG: 0.025,
      bass: 'x.......x.......', drone: true, arp: 'x.......x.....x.', arpG: 0.03, arpType: 'sine', mel: 0.1, melG: 0.04, melType: 'triangle' },
    mystic: { bpm: 70, root: 60, scale: 'lydian', prog: [0, 1, 0, 4, 5, 1, 3, 4], pad: 'sine', padG: 0.04,
      bass: 'x...............', arp: 'x.x.x.x.x.x.x.x.', arpG: 0.025, arpType: 'sine', arpUp: 12, mel: 0.16, melG: 0.04, melType: 'sine' },
    sea: { bpm: 84, root: 60, scale: 'mixo', prog: [0, 6, 3, 0, 0, 6, 4, 4], pad: 'triangle', padG: 0.035,
      bass: 'x.....x.....x...', arp: 'x..x..x..x..x...', arpG: 0.035, mel: 0.24, melG: 0.05, melType: 'triangle' },
    desert: { bpm: 80, root: 62, scale: 'phryg', prog: [0, 1, 0, 6, 0, 1, 5, 6], pad: 'sawtooth', padLp: 900, padG: 0.022,
      bass: 'x..x....x..x....', drone: true, arp: 'x...x.x.x...x.x.', arpG: 0.03, mel: 0.3, melG: 0.045, melType: 'triangle',
      drums: { k: 'x.....x...x.....', h: '..x.......x...x.' } },
    fight: { bpm: 138, root: 57, scale: 'minor', prog: [0, 5, 2, 6, 0, 5, 3, 4], pad: 'sawtooth', padLp: 1200, padG: 0.02,
      bass: 'x.xxx.xxx.xxx.xx', bassType: 'square', bassLp: 700, bassG: 0.09, arp: 'x.x.x.x.x.x.x.x.', arpG: 0.025, arpType: 'square', mel: 0.35, melG: 0.04, melType: 'square',
      drums: { k: 'x...x...x...x.x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' } },
    boss: { bpm: 150, root: 52, scale: 'harm', prog: [0, 0, 3, 4, 0, 5, 3, 4], pad: 'sawtooth', padLp: 1500, padG: 0.025,
      bass: 'xxxxxxxxxxxxxxxx', bassType: 'sawtooth', bassLp: 600, bassG: 0.08, drone: true, arp: 'x.xxx.xxx.xxx.xx', arpG: 0.022, arpType: 'square', mel: 0.4, melG: 0.04, melType: 'sawtooth',
      drums: { k: 'x..xx...x..xx.x.', s: '....x.......x..x', h: 'xxxxxxxxxxxxxxxx' } },
  };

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
    const th = THEMES[m.theme] || THEMES.calm;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.setTargetAtTime(1, t + (m.fight ? 0.05 : 0.6), m.fight ? 0.1 : 1.2);
    g.connect(bus.music.dry);
    const wet = ctx.createGain();
    wet.gain.value = 0.5;
    g.connect(wet); wet.connect(bus.music.wet);
    song = { th, g, root: th.root + (m.root || 0), step: 0, bar: 0, next: t + (m.fight ? 0.1 : 0.8), melNote: 4 + Math.floor(Math.random() * 3), seed: Math.random() };
  }

  function chordNotes(sc, root, deg) {
    const s = SCALES[sc];
    const n = (d) => root + s[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
    return [n(deg), n(deg + 2), n(deg + 4)];
  }

  function scaleNote(sc, root, d) {
    const s = SCALES[sc];
    return root + s[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
  }

  function voice(t, dur, o) { o.dest = song.g; tone(t, dur, o); }
  function drum(t, kind) {
    const dest = song.g;
    if (kind === 'k') { tone(t, 0.18, { f: 120, f2: 42, g: 0.32, a: 0.002, dest }); }
    else if (kind === 's') { noise(t, 0.14, { ft: 'bandpass', f: 1800, q: 0.7, g: 0.14, dest }); tone(t, 0.08, { type: 'triangle', f: 220, f2: 160, g: 0.08, dest }); }
    else if (kind === 'h') { noise(t, 0.035, { ft: 'highpass', f: 7000, g: 0.05, dest }); }
  }

  function playStep(sg, t) {
    const th = sg.th;
    const st = sg.step % 16;
    const spb = 60 / th.bpm / 4; // segundos por paso (semicorchea)
    const deg = th.prog[sg.bar % th.prog.length];
    const ch = chordNotes(th.scale, sg.root, deg);
    if (st === 0) {
      // acorde largo
      const dur = spb * 16 + 0.3;
      ch.forEach((m, i) => voice(t, dur, { type: th.pad, f: mtof(m), g: th.padG || 0.03, a: Math.min(0.6, dur * 0.3), hold: dur * 0.4, lp: th.padLp, detune: (i - 1) * 4 }));
      if (th.drone && sg.bar % 2 === 0) voice(t, spb * 32 + 0.4, { type: 'sine', f: mtof(sg.root - 12), g: 0.05, a: 1, hold: spb * 16 });
    }
    if (th.bass[st] === 'x') {
      const oct = (th.bassType === 'square' || th.bassType === 'sawtooth') && st % 4 === 2 ? 12 : 0;
      voice(t, spb * (th.bass === 'x.......x.......' ? 7 : 1.8), { type: th.bassType || 'triangle', f: mtof(ch[0] - 24 + oct), g: th.bassG || 0.1, lp: th.bassLp || 900, a: 0.01 });
    }
    if (th.arp[st] === 'x') {
      const order = [0, 1, 2, 1, 0, 2, 1, 2];
      const k = order[(st + sg.bar) % order.length];
      const m = ch[k] + (th.arpUp || 0) + (st >= 8 && th.arpUp == null ? 12 : 0);
      voice(t, spb * 3, { type: th.arpType || 'triangle', f: mtof(m), g: th.arpG || 0.03, a: 0.004, lp: th.arpType === 'square' ? 2500 : null });
    }
    if (th.drums) for (const k in th.drums) if (th.drums[k][st] === 'x') drum(t, k);
    // melodía: camina por la escala y vuelve a las notas del acorde
    if (st % 2 === 0 && Math.random() < th.mel * (st % 4 === 0 ? 1.4 : 0.7)) {
      const step = [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)];
      sg.melNote = Math.max(2, Math.min(11, sg.melNote + step));
      if (st === 0) sg.melNote = deg + 7 + [0, 2, 4][Math.floor(Math.random() * 3)];
      const m = scaleNote(th.scale, sg.root, sg.melNote);
      const len = spb * (Math.random() < 0.4 ? 4 : 2);
      voice(t, len + 0.15, { type: th.melType || 'triangle', f: mtof(m), g: th.melG || 0.045, a: 0.01, lp: th.melType === 'square' || th.melType === 'sawtooth' ? 2200 : null, vib: len > 0.3 ? [5, 3] : null });
    }
    sg.step++;
    if (sg.step % 16 === 0) sg.bar++;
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

  A.Sound = { supported, isOn, setOn, toggle, volume, setVolume, button, refreshButtons, fight, jingle, unlock,
    _tap: () => { const d = ctx.createMediaStreamDestination(); master.connect(d); return d.stream; },
    _debug: () => ({ ctx: ctx && ctx.state, unlocked, mood, theme: song && song.th && Object.keys(THEMES).find((k) => THEMES[k] === song.th) }) };
})(window.Aventurs);
