// Sound. Everything is synthesized with Web Audio at the moment it is needed: no files, no timers, no dependencies.
// The palette is a cold stone hall with one fire: wood, iron, a frame drum, a far horn, wind. All pitched sounds sit
// on D and A, so two of them heard together never quarrel (the few that should sound wrong lean on the notes beside).
//
//   audio.unlock()        call from a user gesture (every tap is fine): creates or wakes the context. An iPhone counts
//                         click and touchend as gestures, not pointerdown. Listen on the window with capture, so that it
//                         runs before the button's own handler and the very first tap is heard.
//   audio.cue(id, opts)   a one-shot. opts: { gain = 1, pan = 0 (-1..1), rate = 1 }. Unknown ids are ignored.
//   audio.bed(id)         cross-fade the ambience to 'hall' | 'table' | 'wind' | 'battle' | 'north' | 'none'
//   audio.set({ sfx, ambience, volume })   any subset; remembered.   audio.get() returns the three values
//   audio.suspend() / audio.resume()       when the page is hidden and shown again
//   CUES, BEDS            the ids
// Nothing here throws: where Web Audio is missing or blocked, every method does nothing.
//
// createMixer(ctx) builds the whole graph on any audio context. The game uses a live one; tests/audio.mjs renders the
// same graph offline and measures it, because nobody can listen to a pull request.

const MAX_VOICES = 16;
const SAME_CUE_GAP = 0.04;     // seconds: the same cue twice within this is one cue
const LOOKAHEAD = 0.008;       // seconds: start a little ahead of the clock so no attack is cut short
const D = 73.42, A = 110;      // the two notes everything is tuned to (D2, A2)

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const num = (x, d) => (typeof x === 'number' && isFinite(x) ? x : d);

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------------------------------------
// Raw material: buffers computed once per context, on first use, and shared by every sound.
// Loops are filtered twice round so the end runs into the start without a seam.

function toPeak(out, peak) {
  let m = 1e-9;
  for (let i = 0; i < out.length; i++) m = Math.max(m, Math.abs(out[i]));
  for (let i = 0; i < out.length; i++) out[i] *= peak / m;
  return out;
}

// A struck object: decaying sines [frequency, level, seconds to -60 dB] plus a noise thump { g, d, lp }.
function struck(sr, rnd, secs, list, thump) {
  const n = Math.ceil(sr * secs), out = new Float32Array(n);
  for (const [f, g, d] of list) {
    if (f > sr * 0.45) continue;
    const r = Math.pow(0.001, 1 / (d * sr)), w = 2 * Math.PI * f / sr, c = 2 * r * Math.cos(w), rr = r * r;
    let y2 = 0, y1 = g * r * Math.sin(w);
    for (let i = 1; i < n; i++) { out[i] += y1; const y = c * y1 - rr * y2; y2 = y1; y1 = y; }
  }
  const k = Math.exp(-6.9 / (thump.d * sr)), a = 1 - Math.exp(-2 * Math.PI * thump.lp / sr);
  let e = thump.g, y = 0;
  for (let i = 0; i < n; i++) { y += a * ((rnd() * 2 - 1) - y); out[i] += y * e; e *= k; }
  toPeak(out, 1);
  const up = sr * 0.0005, down = sr * 0.01;
  for (let i = 0; i < n; i++) out[i] *= Math.min(1, i / up, (n - 1 - i) / down);
  return out;
}

const MATERIAL = {
  white(sr, rnd) {
    const out = new Float32Array(Math.ceil(sr * 2.7));
    for (let i = 0; i < out.length; i++) out[i] = rnd() * 2 - 1;
    return out;
  },
  pink(sr, rnd) {
    const n = Math.ceil(sr * 7.3), out = new Float32Array(n);
    for (let i = 0; i < n; i++) out[i] = rnd() * 2 - 1;
    let a = 0, b = 0, c = 0;
    const step = w => { a = 0.99765 * a + w * 0.099046; b = 0.963 * b + w * 0.2965164; c = 0.57 * c + w * 1.0526913; return (a + b + c + w * 0.1848) * 0.2; };
    for (let i = n - Math.ceil(sr * 0.2); i < n; i++) step(out[i]);
    for (let i = 0; i < n; i++) out[i] = step(out[i]);
    return out;
  },
  // a slow random curve, -1..1: 700 points joined by smooth steps of 32 samples. Played very slowly it is a gust.
  drift(sr, rnd) {
    const points = 700, out = new Float32Array(points * 32), p = [];
    for (let i = 0; i < points; i++) p.push(rnd() * 2 - 1);
    for (let i = 0; i < out.length; i++) {
      const k = i >> 5, x = (i & 31) / 32;
      out[i] = p[k] + (p[(k + 1) % points] - p[k]) * x * x * (3 - 2 * x);
    }
    return out;
  },
  // dry scratchy grains: parchment, gravel, wax
  grit(sr, rnd) {
    const out = new Float32Array(Math.ceil(sr * 3.1));
    let y = 0;
    for (let i = 0; i < out.length; i++) { y *= 0.7; if (rnd() < 900 / sr) y += (rnd() < 0.5 ? -1 : 1) * Math.pow(rnd(), 2); out[i] = y; }
    return toPeak(out, 1);
  },
  // embers settling: a few snaps a second. Each is brought to its own level, none much above its neighbours: one loud
  // snap in a loop is a clock.
  crackle(sr, rnd) {
    const n = Math.ceil(sr * 9.7), out = new Float32Array(n);
    for (let k = 0; k < 64; k++) {
      const f = 500 + 2600 * rnd() * rnd(), d = 0.004 + 0.022 * rnd(), at = Math.floor(rnd() * n), pop = new Float32Array(Math.floor(d * sr * 1.2));
      const r = Math.pow(0.001, 1 / (d * sr)), c = 2 * r * Math.cos(2 * Math.PI * f / sr);
      let y1 = 0, y2 = 0;
      for (let i = 0; i < pop.length; i++) { const y = (i < sr * 0.001 ? rnd() * 2 - 1 : 0) + c * y1 - r * r * y2; y2 = y1; y1 = y; pop[i] = y; }
      toPeak(pop, 0.04 + 0.5 * Math.pow(rnd(), 1.8));
      for (let i = 0; i < pop.length; i++) out[(at + i) % n] += pop[i];
    }
    return out;
  },
  // a fight on the far side of the hill: single blows, scattered, none of them close
  fray(sr, rnd) {
    const n = Math.ceil(sr * 8.9), out = new Float32Array(n), kinds = [MATERIAL.steel(sr, rnd), MATERIAL.steel(sr, rnd), MATERIAL.shield(sr, rnd)];
    for (let k = 0; k < 42; k++) {
      const src = kinds[k % 3], g = 0.2 + 0.6 * rnd(), step = 0.6 + rnd() * 0.5, at = Math.floor(rnd() * n), m = Math.min(sr * 0.32, Math.floor((src.length - 2) / step));
      for (let i = 0; i < m; i++) { const x = i * step, j = x | 0; out[(at + i) % n] += g * (src[j] + (src[j + 1] - src[j]) * (x - j)); }
    }
    return toPeak(out, 1);
  },
  tick: (sr, rnd) => struck(sr, rnd, 0.09, [[270, 0.6, 0.06], [590, 0.5, 0.04], [1330, 0.22, 0.022]], { g: 2.4, d: 0.024, lp: 1500 }),
  peg: (sr, rnd) => struck(sr, rnd, 0.22, [[310, 1, 0.15], [846, 0.65, 0.08], [1660, 0.3, 0.045]], { g: 1.6, d: 0.02, lp: 2600 }),
  shield: (sr, rnd) => struck(sr, rnd, 0.36, [[148, 0.8, 0.22], [263, 0.85, 0.17], [437, 0.7, 0.13], [905, 0.35, 0.08]], { g: 2.4, d: 0.05, lp: 1700 }),
  stone: (sr, rnd) => struck(sr, rnd, 0.18, [[190, 0.5, 0.09], [410, 0.6, 0.06], [980, 0.45, 0.035], [1730, 0.25, 0.02]], { g: 3, d: 0.05, lp: 1900 }),
  step: (sr, rnd) => struck(sr, rnd, 0.2, [[96, 0.6, 0.12], [178, 0.5, 0.08]], { g: 6, d: 0.1, lp: 700 }),
  hoof: (sr, rnd) => struck(sr, rnd, 0.2, [[118, 0.7, 0.12], [236, 0.8, 0.09], [520, 0.5, 0.05]], { g: 4, d: 0.05, lp: 1100 }),
  bow: (sr, rnd) => struck(sr, rnd, 0.26, [[164, 0.8, 0.2], [329, 0.7, 0.14], [497, 0.5, 0.1], [668, 0.3, 0.07]], { g: 2, d: 0.016, lp: 3000 }),
  coin: (sr, rnd) => struck(sr, rnd, 0.24, [[1980, 1, 0.2], [3070, 0.8, 0.16], [4460, 0.5, 0.11], [5890, 0.25, 0.07], [7350, 0.1, 0.04]], { g: 0.35, d: 0.012, lp: 5000 }),
  steel: (sr, rnd) => struck(sr, rnd, 0.5, [[1130, 0.5, 0.34], [1790, 0.8, 0.42], [2410, 1, 0.33], [3270, 0.8, 0.24], [4350, 0.5, 0.17], [5710, 0.25, 0.1]], { g: 1.6, d: 0.03, lp: 4200 }),
};

// The hall: a few early slaps off the walls, then a tail that darkens as it dies.
function hallImpulse(ctx, rnd) {
  const sr = ctx.sampleRate, n = Math.ceil(sr * 1.2), buf = ctx.createBuffer(2, n, sr);
  for (let ch = 0; ch < 2; ch++) {
    const out = buf.getChannelData(ch);
    let y = 0, a = 0, e = 0;
    for (let i = 0; i < n; i++) {
      if (i % 64 === 0) { const s = i / sr; a = 1 - Math.exp(-2 * Math.PI * (3400 * Math.exp(-s * 3.2) + 380) / sr); e = Math.exp(-s * 6.6) * Math.min(1, s / 0.012, (n - i) / (sr * 0.06)); }
      y += a * ((rnd() * 2 - 1) - y);
      out[i] = y * e;
    }
    for (const [ms, g] of [[11, 0.25], [19, 0.19], [31, 0.15], [47, 0.1]]) out[Math.floor((ms + ch * 1.7) * 0.001 * sr)] += rnd() < 0.5 ? -g : g;
  }
  return buf;
}

// ---------------------------------------------------------------------------------------------
// One sounding thing: a cue or a bed. It owns its nodes and gives them all back when it ends.
// Times given to its methods are seconds from its start. `rate` works like tape speed: pitch up, time down.

// What is struck: [ratio, level, decay] of each partial
const SKIN = [[1, 0.8, 1], [1.59, 0.9, 0.8], [2.14, 0.9, 0.62], [2.65, 0.75, 0.5], [3.5, 0.6, 0.38], [4.6, 0.45, 0.28], [6, 0.3, 0.2]];
const IRON = [[1, 0.7, 1], [1.48, 0.8, 0.82], [2.11, 1, 0.62], [2.93, 0.55, 0.45], [3.87, 0.35, 0.3]];
const BELL = [[1, 0.7, 1], [1.006, 0.3, 1], [2, 0.9, 0.75], [2.011, 0.4, 0.7], [2.4, 0.4, 0.55], [3, 0.45, 0.5], [4.1, 0.22, 0.32], [5.4, 0.1, 0.2]];

class Voice {
  constructor(mix, t, rate) {
    this.mix = mix; this.ctx = mix.ctx; this.t = t; this.r = rate; this.end = t;
    this.nodes = []; this.sources = []; this.last = null; this.dying = false;
    this.out = this.gain(1);
  }
  rnd(a, b) { return a + (b - a) * this.mix.rnd(); }
  at(s) { return this.t + s / this.r; }
  keep(node, to) { this.nodes.push(node); if (to) node.connect(to); return node; }
  gain(g, to) { const n = this.ctx.createGain(); n.gain.value = g; return this.keep(n, to); }
  filter(type, f, q, to, boost) {
    const n = this.ctx.createBiquadFilter();
    n.type = type; n.frequency.value = Math.min(f * this.r, this.ctx.sampleRate * 0.45); n.Q.value = q;
    if (boost) n.gain.value = boost;
    return this.keep(n, to || this.out);
  }
  sweep(param, from, to, at, secs) {
    param.setValueAtTime(from * this.r, this.at(at));
    param.exponentialRampToValueAtTime(to * this.r, this.at(at + secs));
  }
  // silence, up to g over a seconds, held for h, down 60 dB over d, then exactly zero
  env(at, g, a, h, d, to) {
    const n = this.gain(0, to || this.out), p = n.gain, end = this.at(at + a + h + d);
    p.setValueAtTime(0, this.at(at));
    p.linearRampToValueAtTime(g, this.at(at + a));
    if (h) p.setValueAtTime(g, this.at(at + a + h));
    p.exponentialRampToValueAtTime(g * 0.001, end);
    p.linearRampToValueAtTime(0, end + 0.012);
    n.from = this.at(at); n.until = end + 0.02;
    return n;
  }
  // every source goes through here: started, given its end, remembered. until = 0 means until the voice is stopped.
  run(src, t, until, offset) {
    src.start(t, offset || 0);
    if (until) { src.stop(until); if (until > this.end) { this.end = until; this.last = src; } } else this.last = src;
    this.sources.push(src);
    return this.keep(src);
  }
  osc(type, f, from, until, to) {
    const n = this.ctx.createOscillator();
    n.type = type; n.frequency.value = f * this.r; n.connect(to);
    n.start(from); n.stop(until);
    if (until > this.end) { this.end = until; this.last = n; }
    this.sources.push(n);
    return this.keep(n);
  }
  play(name, t, until, rate, loop) {
    const n = this.ctx.createBufferSource(), b = this.mix.buffer(name);
    n.buffer = b; n.loop = !!loop; n.playbackRate.value = rate;
    return this.run(n, t, until, loop ? this.mix.rnd() * b.duration : 0);
  }
  // slow random movement added to a parameter: about `speed` changes of mind a second
  drift(param, depth, speed, from, until) {
    this.play('drift', from || this.t, until || 0, speed * 32 / this.ctx.sampleRate, true).connect(this.gain(depth, param));
  }
  tone(o) {
    const at = o.at || 0, e = this.env(at, o.g, o.a || 0.002, o.h || 0, o.d, o.dest), n = this.osc(o.type || 'sine', o.f, e.from, e.until, e);
    if (o.to) this.sweep(n.frequency, o.f, o.to, at, o.glide || 0.05);
    return n;
  }
  // a burst of noise through one filter. `wild` (0..1) makes it gutter `speed` times a second, like flame or wind.
  noise(o) {
    const at = o.at || 0, a = o.a || 0.002, h = o.h || 0, e = this.env(at, o.g, a, h, o.d, o.dest);
    let into = e;
    if (o.wild) { into = this.gain(1, e); this.drift(into.gain, o.wild, o.speed || 10, e.from, e.until); }
    const f = this.filter(o.type || 'bandpass', o.f, o.q || 0.7, into);
    if (o.to) this.sweep(f.frequency, o.f, o.to, at, o.glide || a + h + o.d * 0.6);
    this.play(o.buf || 'white', e.from, e.until, (o.rate || 1) * this.r, true).connect(f);
  }
  // a ready-made knock, at its own moment, level and pitch
  hit(name, at, g, rate) {
    const t = this.at(at), k = (rate || 1) * this.r;
    this.play(name, t, t + this.mix.buffer(name).duration / k + 0.005, k).connect(this.gain(g, this.out));
  }
  struck(partials, at, f, g, d, a) { for (const [r, l, k] of partials) this.tone({ at, f: f * r, g: g * l, d: d * k, a: a || 0.0015 }); }
  // frame drum: skin modes that sag in pitch, the slap of the hand, and enough middle to be heard on a phone
  drum(at, g, f, d) {
    for (const [r, l, k] of SKIN) this.tone({ at, f: f * r * 1.25, to: f * r, glide: 0.05, g: g * l * 0.45, a: 0.002, d: d * k });
    this.noise({ at, g: g * 0.9, d: 0.07, f: 620, q: 0.7 });
    this.noise({ at, g: g * 0.3, d: 0.025, f: 1900, q: 0.7 });
  }
  // far horn: two players, never quite together, whose tone opens as the breath arrives and closes as it fails
  horn(at, f, len, g, o) {
    const p = Object.assign({ a: 0.09, d: 0.5, bright: 1100, scoop: 0.94, rough: 0 }, o);
    const e = this.env(at, g, p.a, len, p.d, this.filter('highpass', 170, 0)), from = e.from, until = e.until;   // a horn's bell throws little below this
    const lip = this.filter('lowpass', 320, 0.8, this.filter('peaking', 600, 0.7, e, 11));
    lip.frequency.setValueAtTime(320 * this.r, from);
    lip.frequency.linearRampToValueAtTime(p.bright * this.r, this.at(at + p.a * 1.6));
    lip.frequency.setTargetAtTime(300 * this.r, this.at(at + p.a + len), p.d * 0.3 / this.r);
    let mouth = lip;
    if (p.rough) { mouth = this.gain(1, lip); this.osc('sine', 27, from, until, this.gain(p.rough, mouth.gain)); }
    const waver = this.play('drift', from, until, 5 * 32 / this.ctx.sampleRate, true);
    for (const [level, cents] of [[1, 7], [0.5, -9]]) {
      const n = this.osc('sawtooth', f, from, until, this.gain(level, mouth));
      n.frequency.setValueAtTime(f * p.scoop * this.r, from);
      n.frequency.exponentialRampToValueAtTime(f * this.r, this.at(at + p.a + 0.03));
      waver.connect(this.gain(cents, n.detune));
    }
    this.noise({ at, g: g * 0.06, a: p.a * 0.6, h: len, d: p.d, f: 900 });
  }
  // a held low chord whose mouth slowly opens from one cutoff to another and closes again
  drone(at, notes, o) {
    const e = this.env(at, o.g, o.a, o.h || 0, o.d), f = this.filter('lowpass', o.from, 0.7, e);
    this.sweep(f.frequency, o.from, o.to, at, o.a);
    f.frequency.setTargetAtTime(o.from * this.r, this.at(at + o.a + (o.h || 0)), o.d * 0.3 / this.r);
    const waver = this.play('drift', e.from, e.until, 3 * 32 / this.ctx.sampleRate, true);
    notes.forEach((x, i) => { waver.connect(this.gain(i % 2 ? 7 : -5, this.osc(o.type || 'sawtooth', x, e.from, e.until, f).detune)); });
  }
  // for beds: a loop through a filter into its own fader. sway moves the level (0..1 of it), roam the pitch (in Hz).
  layer(o) {
    const fader = this.gain(o.g, this.out), f = this.filter(o.type || 'bandpass', o.f, o.q || 0.7, fader);
    this.play(o.buf || 'pink', this.t, 0, o.rate || 1, true).connect(f);
    if (o.sway) this.drift(fader.gain, o.g * o.sway, o.speed);
    if (o.roam) this.drift(f.frequency, o.roam, o.speed * 0.83);
  }
  // fade and stop at t; the nodes are given back when the last source reports its end
  stop(t, tau) {
    this.dying = true; this.end = t + tau * 8;
    this.out.gain.setTargetAtTime(0, t, tau);
    for (const s of this.sources) s.stop(this.end);
  }
  release() {
    for (const n of this.nodes) n.disconnect();
    this.nodes = []; this.sources = [];
  }
}

// ---------------------------------------------------------------------------------------------
// The cues. db: how loud it should come out (A-weighted, its loudest tenth of a second); trim: the factor that makes it
// so, found by measuring; wet: how much of the hall is heard; vary: random detuning from one play to the next.

const CUE = {
  // touch: wood and parchment, close to the ear and small enough to hear a thousand times
  tap: { db: -34, trim: 0.402, wet: 0.1, play(k) { k.hit('tick', 0, 1, 1.1); } },
  back: { db: -34, trim: 0.407, wet: 0.1, play(k) { k.hit('tick', 0, 1, 0.78); } },
  open: { db: -32, trim: 0.368, wet: 0.15, play(k) {
    k.noise({ buf: 'grit', g: 1.6, a: 0.04, h: 0.03, d: 0.2, f: 1400, to: 2300, q: 0.6 });
    k.noise({ g: 0.4, a: 0.06, d: 0.2, f: 600, to: 1200, q: 0.8 });
    k.hit('tick', 0.15, 0.7, 0.75);
  } },
  close: { db: -32, trim: 0.523, wet: 0.15, play(k) {
    k.noise({ buf: 'grit', g: 1, a: 0.03, d: 0.13, f: 1700, to: 800, q: 0.6 });
    k.noise({ g: 0.4, a: 0.03, d: 0.14, f: 1100, to: 480, q: 0.8 });
    k.hit('shield', 0.09, 0.6, 1.1);
  } },
  deny: { db: -30, trim: 0.585, wet: 0.12, play(k) { k.hit('shield', 0, 0.9, 1); k.hit('shield', 0.13, 0.7, 0.86); } },

  // hands and goods
  // the signature: weight on the table, wax giving way under it, the matrix lifting off
  seal: { db: -24, trim: 1.34, wet: 0.3, play(k) {
    const lift = k.rnd(0.29, 0.34);
    k.tone({ f: 172, to: 84, glide: 0.07, g: 0.6, d: 0.3 });
    k.hit('shield', 0.004, 0.95, 0.88);
    k.noise({ g: 0.4, d: 0.05, f: 1500, q: 0.7 });
    k.noise({ at: 0.03, buf: 'grit', g: 2, a: 0.06, d: 0.22, f: 760, to: 380, q: 0.9 });
    k.noise({ at: 0.02, buf: 'pink', g: 0.7, a: 0.05, d: 0.24, type: 'lowpass', f: 1100, to: 300 });
    k.hit('tick', lift, 0.3, 1.5);
    k.struck(IRON, lift + 0.002, 610, 0.05, 0.42);
  } },
  coin: { db: -28, trim: 0.254, wet: 0.12, play(k) {
    k.hit('peg', 0, 0.35, 1.1);
    [[0, 0.8, 1], [0.075, 0.42, 1.03], [0.125, 0.24, 0.98], [0.16, 0.13, 1.04]].forEach(([t, g, r]) => k.hit('coin', t, g, r));
  } },
  coins: { db: -25.5, trim: 0.251, wet: 0.14, play(k) {
    k.noise({ g: 0.6, a: 0.01, d: 0.25, type: 'lowpass', f: 420 });
    for (let i = 0; i < 22; i++) { const t = i && Math.pow(k.rnd(0, 1), 1.7); k.hit('coin', 0.02 + t * 1.15, k.rnd(0.2, 0.75) * (1 - 0.6 * t), k.rnd(0.78, 1.18)); }
    k.noise({ at: 0.03, buf: 'grit', g: 0.5, a: 0.05, h: 0.4, d: 0.6, f: 2400, q: 0.8 });
  } },
  build: { db: -27, trim: 0.61, wet: 0.2, play(k) {
    [[0, 0.75, 0.9], [0.29, 0.7, 0.94], [0.57, 1, 0.84]].forEach(([t, g, r]) => { k.hit('peg', t, g, r); k.hit('stone', t + 0.002, g * 0.5, 0.8); });
    k.struck(IRON, 0.57, 700, 0.03, 0.25);
  } },
  done: { db: -26, trim: 0.581, wet: 0.35, play(k) {
    k.hit('shield', 0, 1, 0.75); k.hit('stone', 0.012, 0.6, 0.7);
    k.struck(BELL, 0.03, 2 * A, 0.16, 1.3);
  } },

  // the hall: time passing, news, promises
  season: { db: -25, trim: 0.441, wet: 0.35, vary: 0.01, play(k) {
    k.drum(0, 0.8, D, 0.9);
    k.noise({ at: 0.05, buf: 'pink', g: 1, a: 0.75, h: 0.1, d: 1, f: 300, to: 680, glide: 0.8, wild: 0.35, speed: 5 });
  } },
  dawn: { db: -29, trim: 0.21, wet: 0.5, vary: 0.004, play(k) {
    k.struck(BELL, 0, 2 * A, 0.3, 1.7, 0.02);
    k.noise({ buf: 'pink', g: 0.35, a: 0.6, d: 1, f: 420, to: 900, glide: 1.2 });
  } },
  good: { db: -29, trim: 0.203, wet: 0.35, vary: 0.004, play(k) {
    k.hit('peg', 0, 0.3, 0.7);
    k.struck(BELL, 0, 2 * D, 0.4, 0.9, 0.004); k.struck(BELL, 0.03, 2 * A, 0.28, 0.8, 0.004);
  } },
  bad: { db: -28, trim: 0.532, wet: 0.3, vary: 0.01, play(k) {
    k.drum(0, 0.6, 66, 0.6);
    k.struck(BELL, 0.01, 2 * D, 0.2, 0.8, 0.004); k.struck(BELL, 0.01, 2.12 * D, 0.2, 0.8, 0.004);
  } },
  warn: { db: -26, trim: 0.269, wet: 0.25, play(k) { for (const [t, g] of [[0, 1], [0.19, 0.85]]) { k.hit('peg', t, 0.35 * g, 1); k.struck(IRON, t, 440, 0.4 * g, 0.4 + t); } } },
  oath: { db: -25, trim: 0.741, wet: 0.4, vary: 0.004, play(k) {
    k.drum(0, 0.6, D, 0.7);
    k.struck(IRON, 0.05, 2 * D, 0.2, 1.6, 0.012); k.struck(IRON, 0.05, 2.012 * D, 0.13, 1.6, 0.012);
  } },
  oathbreak: { db: -23, trim: 0.64, wet: 0.35, vary: 0.01, play(k) {
    k.hit('peg', 0, 1, 1.6); k.hit('stone', 0.012, 0.9, 1.1); k.hit('peg', 0.045, 0.6, 1.3); k.hit('peg', 0.075, 0.4, 1.8);
    for (const [r, l, d] of IRON) {
      k.tone({ at: 0.02, f: 2.12 * D * r, to: 1.88 * D * r, glide: 0.9, g: 0.16 * l, d: 1.1 * d });
      k.tone({ at: 0.02, f: 2.26 * D * r, to: 2 * D * r, glide: 0.9, g: 0.12 * l, d });
    }
  } },
  clue: { db: -30, trim: 0.572, wet: 0.35, play(k) {
    k.hit('peg', 0, 0.4, 2.3); k.hit('peg', 0.09, 0.55, 1.9);
    k.noise({ at: 0.1, g: 0.35, a: 0.16, d: 0.5, f: 1500, to: 2300, q: 1.2 });
  } },
  act: { db: -21, trim: 0.885, wet: 0.4, vary: 0.002, play(k) {
    k.drone(0, [D, 2 * D, 2 * A, 4 * D], { g: 0.24, a: 2.55, d: 0.9, from: 140, to: 1000 });
    k.noise({ buf: 'pink', g: 0.8, a: 2.55, d: 0.8, f: 260, to: 1000, glide: 2.6, wild: 0.35, speed: 4 });
    k.drum(2.8, 1.1, D * 0.9, 1.5);
    k.drone(2.8, [D, 2 * D, 3 * D], { g: 0.16, a: 0.1, d: 2.2, from: 180, to: 520 });
  } },
  ember: { db: -22, trim: 0.337, wet: 0.2, play(k) {
    k.noise({ buf: 'pink', g: 1.6, a: 0.55, h: 0.1, d: 0.26, f: 320, to: 1500, glide: 0.62, wild: 0.6, speed: 16 });
    k.noise({ buf: 'pink', g: 1, a: 0.5, h: 0.1, d: 0.28, type: 'lowpass', f: 200, to: 600, glide: 0.6, wild: 0.4, speed: 12 });
    k.noise({ at: 0.05, buf: 'grit', g: 1.2, a: 0.4, h: 0.1, d: 0.3, f: 1900, q: 0.6 });
    k.noise({ at: 0.95, g: 0.03, a: 0.25, d: 0.9, f: 2400, q: 0.8 });
  } },
  ash: { db: -29, trim: 0.429, wet: 0.35, play(k) {
    k.noise({ buf: 'grit', g: 1.4, a: 0.3, d: 1.2, f: 1900, to: 700, glide: 1.4, q: 0.7 });
    k.noise({ buf: 'pink', g: 0.6, a: 0.3, d: 1.2, f: 900, to: 380, glide: 1.4, q: 0.9 });
    k.tone({ at: 0.1, f: 2 * D * 1.03, to: 2 * D * 0.97, glide: 1.1, g: 0.12, a: 0.3, d: 1.1, type: 'triangle' });
  } },

  // the field: calls
  horn: { db: -20, trim: 0.308, wet: 0.45, vary: 0.004, play(k) { k.horn(0, 2 * D, 0.2, 0.5, { d: 0.18 }); k.horn(0.3, 2 * A, 0.75, 0.5, { d: 0.55 }); } },
  'horn-enemy': { db: -20, trim: 0.523, wet: 0.45, vary: 0.004, play(k) {
    const o = { a: 0.16, d: 0.6, bright: 950, rough: 0.4, scoop: 0.88 };
    k.horn(0, 1.06 * D, 0.95, 0.5, o); k.horn(0.03, 1.5 * D, 0.9, 0.35, o);
  } },
  rally: { db: -20, trim: 0.322, wet: 0.35, vary: 0.004, play(k) {
    k.drum(0, 0.6, D, 0.4); k.drum(0.24, 0.8, D, 0.6);
    k.horn(0.2, 2 * A, 0.8, 0.45, { bright: 1500 }); k.horn(0.22, 3 * A, 0.75, 0.2, { bright: 1500 });
  } },
  drum: { db: -23, trim: 7.75, wet: 0.25, vary: 0.015, play(k) { k.drum(0, 0.9, D, 0.7); } },
  march: { db: -25, trim: 0.754, wet: 0.15, play(k) {
    for (let i = 0; i < 4; i++) {
      const at = i * 0.45;
      k.noise({ at, g: 0.8, a: 0.02, d: 0.14, type: 'lowpass', f: 620 });
      k.noise({ at: at + 0.01, buf: 'grit', g: 1.5, a: 0.03, d: 0.14, f: 1300, q: 0.6 });
      for (let j = 0; j < 3; j++) k.hit('step', at + k.rnd(0, 0.06), k.rnd(0.3, 0.6), k.rnd(0.85, 1.25));
      k.hit('coin', at + 0.03 + k.rnd(0, 0.05), 0.03, k.rnd(0.9, 1.3));
    }
  } },

  // the field: blows
  volley: { db: -22, trim: 1.53, wet: 0.15, play(k) {
    for (let i = 0; i < 9; i++) k.hit('bow', k.rnd(0, 0.14), k.rnd(0.25, 0.5), k.rnd(0.85, 1.2));
    k.noise({ at: 0.06, g: 0.35, a: 0.12, d: 0.75, f: 3200, to: 1300, glide: 0.8, q: 1 });
    for (let i = 0; i < 12; i++) k.hit(i % 3 ? 'stone' : 'peg', 0.78 + Math.pow(k.rnd(0, 1), 1.4) * 0.55, k.rnd(0.2, 0.55), k.rnd(0.8, 1.3));
  } },
  clash: { db: -22, trim: 0.44, wet: 0.12, play(k) {
    k.hit('shield', 0, 0.5, 1.1);
    [[0, 1], [0.07, 0.5], [0.17, 0.75], [0.29, 0.4]].forEach(([t, g]) => k.hit('steel', t + k.rnd(0, 0.03), g, k.rnd(0.8, 1.25)));
    k.noise({ at: 0.06, buf: 'grit', g: 1, a: 0.02, d: 0.25, f: 3400, to: 2200, q: 1 });
  } },
  charge: { db: -20, trim: 1.23, wet: 0.15, play(k) {
    for (let i = 0; i < 6; i++) for (const [b, g] of [[0, 0.65], [0.085, 0.5], [0.175, 1]]) k.hit('hoof', i * 0.28 + b + k.rnd(0, 0.02), g * (0.45 + i * 0.11) * k.rnd(0.8, 1), k.rnd(0.9, 1.3));
    k.noise({ buf: 'pink', g: 0.4, a: 1.2, h: 0.3, d: 0.5, f: 190, q: 0.6, wild: 0.7, speed: 11 });
    k.noise({ at: 0.35, buf: 'pink', g: 0.9, a: 0.65, h: 0.2, d: 0.7, f: 560, to: 860, glide: 0.8, q: 2.2, wild: 0.6, speed: 9 });
    k.noise({ at: 0.35, buf: 'pink', g: 0.6, a: 0.7, h: 0.15, d: 0.6, f: 1250, to: 1500, glide: 0.8, q: 2.6, wild: 0.6, speed: 9 });
  } },
  hold: { db: -23, trim: 2.55, wet: 0.2, play(k) {
    for (let i = 0; i < 6; i++) k.hit('shield', i * 0.055 + k.rnd(0, 0.02), k.rnd(0.35, 0.6), k.rnd(0.9, 1.25));
    k.hit('shield', 0.44, 1, 0.8); k.hit('step', 0.44, 0.8, 0.8); k.hit('steel', 0.445, 0.07, 0.7);
  } },
  rout: { db: -23, trim: 0.699, wet: 0.2, play(k) {
    k.hit('shield', 0, 0.8, 0.95); k.hit('steel', 0.05, 0.25, 0.7); k.hit('shield', 0.17, 0.5, 1.15); k.hit('steel', 0.24, 0.16, 0.85);
    for (const pace of [0.21, 0.24, 0.29]) for (let i = 0, t = k.rnd(0.1, 0.3); i < 6; i++, t += pace * k.rnd(0.9, 1.1)) k.hit('step', t, k.rnd(0.5, 0.95) * (1 - i / 7), k.rnd(1, 1.7));
    k.noise({ buf: 'pink', g: 1.2, a: 0.15, d: 1.4, f: 900, to: 320, glide: 1.3, q: 1.4, wild: 0.5, speed: 8 });
  } },
  wall: { db: -21, trim: 2.4, wet: 0.3, play(k) {
    k.tone({ f: 120, to: 46, glide: 0.18, g: 0.8, d: 0.6 });
    k.noise({ g: 0.8, d: 0.7, type: 'lowpass', f: 1500, to: 220, glide: 0.5 });
    k.noise({ g: 0.7, d: 0.12, f: 800, q: 0.7 });
    k.hit('stone', 0, 1, 0.55);
    k.noise({ at: 0.1, buf: 'grit', g: 1.6, a: 0.05, h: 0.2, d: 1, f: 900, to: 420, glide: 1.1, q: 0.6 });
    for (let i = 0; i < 12; i++) k.hit('stone', 0.12 + Math.pow(k.rnd(0, 1), 1.5) * 1.05, k.rnd(0.1, 0.5) * (1 - i / 18), k.rnd(0.6, 1.5));
  } },
  'spell-fire': { db: -19, trim: 0.666, wet: 0.3, play(k) {
    k.noise({ buf: 'pink', g: 1.4, a: 0.42, d: 0.3, f: 380, to: 1700, glide: 0.42, wild: 0.5, speed: 14 });
    k.tone({ at: 0.42, f: 130, to: 42, glide: 0.35, g: 0.7, a: 0.004, d: 0.8 });
    k.noise({ at: 0.42, g: 0.9, a: 0.004, d: 1.3, type: 'lowpass', f: 2400, to: 240, glide: 0.9, wild: 0.4, speed: 18 });
    k.noise({ at: 0.55, buf: 'crackle', rate: 1.6, g: 1.3, a: 0.1, h: 0.4, d: 0.7, type: 'lowpass', f: 5000 });
  } },
  'spell-ward': { db: -22, trim: 0.766, wet: 0.45, vary: 0.004, play(k) {
    k.drone(0, [2 * D, 2 * A, 4 * D, 4 * A], { g: 0.34, a: 0.8, d: 0.5, from: 260, to: 1700, type: 'triangle' });
    k.noise({ buf: 'pink', g: 0.5, a: 0.8, d: 0.3, f: 700, to: 2200, glide: 0.8, q: 2 });
    k.drum(0.84, 0.5, A, 0.5);
    k.struck(IRON, 0.845, 2 * A, 0.16, 1.3, 0.004);
  } },
  'spell-courage': { db: -21, trim: 1.04, wet: 0.35, vary: 0.004, play(k) {
    for (const [t, g] of [[0, 0.6], [0.2, 0.45], [0.74, 0.8], [0.94, 0.55]]) k.drum(t, g, D * 0.92, 0.35);
    k.drone(0.1, [2 * D, 2 * A, 4 * D], { g: 0.26, a: 0.8, h: 0.2, d: 0.9, from: 240, to: 1200 });
  } },

  // the great moments
  victory: { db: -18, trim: 0.515, wet: 0.45, vary: 0.002, play(k) {
    for (const [t, g] of [[0, 0.6], [0.5, 0.65], [1, 0.8], [2.6, 0.7]]) k.drum(t, g, D, 0.8);
    k.horn(0.5, 2 * D, 0.4, 0.3, { d: 0.3 }); k.horn(1, 2 * A, 2.1, 0.36, { d: 1.4, bright: 1500 });
    k.horn(1.02, 2 * D, 2.1, 0.32, { d: 1.4 }); k.horn(1.5, 4 * D, 1.6, 0.22, { a: 0.3, d: 1.4, bright: 1700 });
    k.struck(BELL, 1, 2 * D, 0.12, 2.6);
  } },
  defeat: { db: -21, trim: 0.563, wet: 0.45, vary: 0.002, play(k) {
    k.drum(0, 0.9, D * 0.86, 1.3); k.drum(1.5, 0.55, D * 0.82, 1.3);
    k.horn(0.3, 2 * D, 0.7, 0.3, { d: 0.5, bright: 800 }); k.horn(1.15, 1.888 * D, 1.5, 0.3, { d: 1.4, bright: 650 });
    k.noise({ at: 0.2, buf: 'pink', g: 1, a: 2, h: 0.3, d: 2.2, f: 520, to: 300, glide: 3, wild: 0.4, speed: 3 });
  } },
  crown: { db: -22, trim: 0.728, wet: 0.45, vary: 0.002, play(k) {
    k.hit('shield', 0, 0.35, 0.8);
    k.struck(IRON, 0.02, 4 * D, 0.2, 1.5); k.struck(BELL, 0.02, 2 * D, 0.2, 1.7);
    k.drone(0.05, [2 * D, 2 * A], { g: 0.16, a: 0.7, h: 0.2, d: 1, from: 200, to: 800 });
  } },
};
export const CUES = Object.keys(CUE);

// ---------------------------------------------------------------------------------------------
// The beds: looping noise pushed about by slow random curves. No two loops share a length, so nothing seems to repeat.

const BED = {
  // one fire in a stone room
  hall: { db: -40, trim: 0.0663, play(k) {
    k.layer({ g: 1, f: 170, q: 0.5, rate: 0.8, sway: 0.4, speed: 2.6 });
    k.layer({ g: 0.8, f: 560, q: 0.7, rate: 1.21, sway: 0.75, speed: 4.3 });
    k.layer({ g: 0.25, f: 2500, q: 0.5, rate: 0.93, sway: 0.6, speed: 3.3 });
    k.layer({ g: 0.6, f: 460, q: 3, sway: 0.6, speed: 0.24, roam: 140 });
    k.layer({ buf: 'crackle', g: 3.6, type: 'lowpass', f: 4200, sway: 0.7, speed: 0.31 });
    k.layer({ buf: 'crackle', g: 3, rate: 0.79, type: 'lowpass', f: 3000, sway: 0.8, speed: 0.23 });
  } },
  // the war table: embers low, a draught a long way off
  table: { db: -42, trim: 0.0755, play(k) {
    k.layer({ g: 0.8, f: 150, q: 0.6, rate: 0.7, sway: 0.3, speed: 0.5 });
    k.layer({ g: 1, f: 330, q: 1.6, rate: 1.13, sway: 0.6, speed: 0.19, roam: 90 });
    k.layer({ g: 0.6, f: 760, q: 2.4, rate: 0.93, sway: 0.8, speed: 0.23, roam: 160 });
    k.layer({ buf: 'crackle', g: 2.4, rate: 0.72, type: 'lowpass', f: 2200, sway: 0.8, speed: 0.17 });
  } },
  wind: { db: -40, trim: 0.0661, play(k) {
    k.layer({ g: 0.6, f: 190, q: 0.6, rate: 0.77, sway: 0.5, speed: 0.33 });
    k.layer({ g: 1.4, f: 450, q: 1.3, sway: 0.65, speed: 0.37, roam: 200 });
    k.layer({ g: 1.1, f: 880, q: 6, rate: 1.19, sway: 0.85, speed: 0.43, roam: 280 });
    k.layer({ g: 0.35, f: 1900, q: 0.7, rate: 0.89, sway: 0.9, speed: 0.51 });
  } },
  // the fight itself is in the cues; this is what is left of it when you look away
  battle: { db: -38, trim: 0.0602, play(k) {
    k.layer({ g: 0.9, f: 150, q: 0.6, rate: 0.7, sway: 0.6, speed: 3.1 });
    k.layer({ g: 1, f: 520, q: 1.2, sway: 0.65, speed: 4.7, roam: 120 });
    k.layer({ g: 0.8, f: 1100, q: 1.6, rate: 1.17, sway: 0.75, speed: 5.9, roam: 200 });
    k.layer({ buf: 'fray', g: 1.4, type: 'lowpass', f: 1500, sway: 0.9, speed: 0.33 });
    k.layer({ buf: 'fray', g: 1.4, rate: 0.83, type: 'lowpass', f: 1300, sway: 0.9, speed: 0.27 });
  } },
  // where no fire is: three hollow tones that never agree, and something dry moving over the ground
  north: { db: -42, trim: 0.0707, play(k) {
    k.layer({ g: 0.4, f: 130, q: 0.7, rate: 0.6, sway: 0.4, speed: 0.15 });
    k.layer({ g: 2.2, f: 2 * D, q: 18, sway: 0.8, speed: 0.13 });
    k.layer({ g: 3.6, f: 2.83 * D, q: 24, rate: 1.13, sway: 0.85, speed: 0.11 });
    k.layer({ g: 5, f: 4.24 * D, q: 28, rate: 0.91, sway: 0.9, speed: 0.17 });
    k.layer({ g: 3.4, f: 5.66 * D, q: 32, rate: 0.83, sway: 0.95, speed: 0.14 });
    k.layer({ g: 0.35, f: 2300, q: 0.9, rate: 1.07, sway: 0.8, speed: 0.21, roam: 500 });
  } },
};
export const BEDS = Object.keys(BED).concat('none');

// ---------------------------------------------------------------------------------------------
// The desk: cues and beds -> low cut -> gentle compressor -> limiter -> rounded ceiling -> volume.
// The browser's compressor quietly adds make-up gain; GLUE_TRIM and LIMIT_TRIM take exactly that away again, so a
// sound that is quiet enough to be left alone comes out at the level it went in.

const GLUE_TRIM = 1 / 1.6354, LIMIT_TRIM = 1 / 1.3001, CEILING = 0.87;

export function createMixer(ctx, opts) {
  const rnd = seeded(num(opts && opts.seed, Math.floor(Math.random() * 4294967296)));
  const buffers = {}, last = {}, voices = [], beds = [];
  let bedId = 'none', onquiet = null;

  const gain = (g, to) => { const n = ctx.createGain(); n.gain.value = g; n.connect(to); return n; };
  const comp = (threshold, knee, ratio, attack, release, to) => {
    const n = ctx.createDynamicsCompressor();
    n.threshold.value = threshold; n.knee.value = knee; n.ratio.value = ratio; n.attack.value = attack; n.release.value = release;
    n.connect(to);
    return n;
  };
  const lowCut = (f, to) => { const n = ctx.createBiquadFilter(); n.type = 'highpass'; n.frequency.value = f; n.connect(to); return n; };

  const volume = gain(1, ctx.destination);
  const ceiling = ctx.createWaveShaper();                       // straight up to 0.7, then bends to meet CEILING
  const curve = new Float32Array(4097), knee = 0.7, room = CEILING - knee;
  for (let i = 0; i < 4097; i++) { const x = (i - 2048) / 2048, m = Math.abs(x); curve[i] = m <= knee ? x : Math.sign(x) * (knee + room * Math.tanh((m - knee) / room)); }
  ceiling.curve = curve; ceiling.connect(volume);
  const limiter = comp(-4, 0, 20, 0.002, 0.12, gain(LIMIT_TRIM, ceiling));
  const glue = comp(-18, 12, 2.5, 0.01, 0.25, gain(GLUE_TRIM, limiter));
  const input = lowCut(34, glue), sfx = gain(1, input), ambience = gain(1, input);
  const hall = ctx.createConvolver(); hall.buffer = hallImpulse(ctx, rnd); hall.connect(input);
  const echo = lowCut(150, hall);

  const drop = (list, v) => { v.release(); const i = list.indexOf(v); if (i >= 0) list.splice(i, 1); if (onquiet && !voices.length && !beds.length) onquiet(); };
  const own = (list, v) => { list.push(v); v.last.onended = () => drop(list, v); };
  const sweep = list => { for (const v of list.slice()) if (v.end > v.t && v.end + 1 < ctx.currentTime) drop(list, v); };   // an end that was never reported
  // how much a voice still matters at time t: its level, fading as it ages
  const weight = (v, t) => v.loud * Math.pow(clamp((v.end - t) / (v.end - v.t), 0, 1), 2);

  const mix = {
    ctx, rnd,
    buffer(name) {
      if (!buffers[name]) {
        const data = MATERIAL[name](ctx.sampleRate, rnd), b = ctx.createBuffer(1, data.length, ctx.sampleRate);
        b.getChannelData(0).set(data);
        buffers[name] = b;
      }
      return buffers[name];
    },
    cue(id, o) {
      const def = Object.prototype.hasOwnProperty.call(CUE, id) ? CUE[id] : null, t = ctx.currentTime + LOOKAHEAD, p = o || {};
      if (!def || t - last[id] < SAME_CUE_GAP) return false;
      last[id] = t;
      sweep(voices);
      const alive = voices.filter(v => !v.dying && v.end > t), crowd = alive.filter(v => v.id === id).length;
      if (alive.length >= MAX_VOICES) alive.reduce((a, b) => (weight(b, t) < weight(a, t) ? b : a)).stop(t, 0.012);
      const vary = num(def.vary, 0.03), g = clamp(num(p.gain, 1), 0, 2) * (1 + (rnd() - 0.5) * 3 * vary) / (1 + 0.3 * crowd);
      const v = new Voice(mix, t, clamp(num(p.rate, 1), 0.5, 2) * (1 + (rnd() * 2 - 1) * vary));
      v.id = id; v.loud = Math.pow(10, def.db / 20) * g;
      v.out.gain.value = def.trim * g;
      const pan = clamp(num(p.pan, 0), -1, 1);
      if (pan && ctx.createStereoPanner) { const s = v.keep(ctx.createStereoPanner(), sfx); s.pan.value = pan; v.out.gain.value *= Math.SQRT2; v.out.connect(s); } else v.out.connect(sfx);
      v.out.connect(v.gain(def.wet, echo));
      def.play(v);
      own(voices, v);
      return true;
    },
    bed(id) {
      if (id === bedId || !BEDS.includes(id)) return;
      sweep(beds);
      const t = ctx.currentTime + LOOKAHEAD, now = beds.filter(b => !b.dying)[0], fading = beds.filter(b => b.dying);
      bedId = id;
      if (fading.length > 1) fading[0].out.gain.setTargetAtTime(0, t, 0.05);                   // someone is flicking through tabs
      if (now) now.stop(t, 0.6);
      if (id === 'none') return;
      const v = new Voice(mix, t, 1);
      v.out.gain.value = 0; v.out.gain.setTargetAtTime(BED[id].trim, t, 0.8); v.out.connect(ambience);
      BED[id].play(v);
      own(beds, v);
    },
    // cut everything that is sounding, gently
    hush() { const t = ctx.currentTime; for (const v of voices) if (!v.dying) v.stop(t, 0.012); },
    // squared, so that half way along the slider sounds about half as loud
    volume(x) { const g = clamp(num(x, 1), 0, 1); volume.gain.setTargetAtTime(g * g, ctx.currentTime, 0.03); },
    onquiet(fn) { onquiet = fn; },
    stats() { const all = voices.concat(beds); return { voices: voices.filter(v => !v.dying).length, beds: beds.length, nodes: all.reduce((n, v) => n + v.nodes.length, 0) }; },
  };
  return mix;
}

// ---------------------------------------------------------------------------------------------
// The live one.

const G = typeof window !== 'undefined' ? window : {};
// A key of our own: the rest of the settings are saved whole by the app, and whichever of us wrote last would win.
const KEY = 'embercrown.settings.audio';
const now = () => (G.performance ? G.performance.now() : 0);

const prefs = { sfx: true, ambience: true, volume: 1 };
let ctx = null, mix = null, bed = 'none', asked = false, hidden = false;
let waiting = 0;                                                // when we first asked a sleeping context to wake
let clock = { audio: -1, wall: 0 };                             // the last time its clock was seen to move
let builds = 0, built = 0;                                      // contexts made since sound last worked; when the latest was

function remember() { try { G.localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) { /* storage refused: kept for this visit only */ } }
function take(p) {
  if (!p || typeof p !== 'object') return;
  if (typeof p.sfx === 'boolean') prefs.sfx = p.sfx;
  if (typeof p.ambience === 'boolean') prefs.ambience = p.ambience;
  prefs.volume = clamp(num(p.volume, prefs.volume), 0, 1);
}
try { take(JSON.parse(G.localStorage.getItem(KEY))); } catch (e) { /* no storage, or nonsense in it */ }

// Every failure doubles the wait before the next attempt, up to a minute: a phone busy with a call is not pestered, and
// the sound still comes back when the call is over.
const due = () => !builds || now() - built > Math.min(60000, 1000 * Math.pow(2, builds));

function open() {
  const AC = G.AudioContext || G.webkitAudioContext;
  if (ctx || !AC || !due()) return;
  builds++; built = now();
  try { if (G.navigator.audioSession) G.navigator.audioSession.type = 'ambient'; } catch (e) { /* not offered here */ }   // mix with the player's own music
  try {
    ctx = new AC({ latencyHint: 'interactive' });
    mix = createMixer(ctx);
  } catch (e) { shut(); return; }
  ctx.onstatechange = () => {
    if (!ctx || ctx.state !== 'running') return;
    if (waiting && now() - waiting > 1500) mix.hush();          // whatever was queued is no longer news
    waiting = 0; clock = { audio: -1, wall: now() };
  };
  mix.volume(prefs.volume);
  mix.onquiet(() => { if (!prefs.sfx && !prefs.ambience) rest(); });
  mix.bed(prefs.ambience ? bed : 'none');
}
function shut() {
  const old = ctx;
  ctx = mix = null;
  if (old) { old.onstatechange = null; settle(() => old.close()); }
}
// run something that may throw, or return a promise that may reject, and care about neither
function settle(fn) { try { const p = fn(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* ignored */ } }
function rest() { const c = ctx; waiting = 0; if (c && c.state !== 'closed') settle(() => c.suspend()); }
function wake() {
  if (!ctx || hidden || ctx.state === 'running' || !(prefs.sfx || prefs.ambience)) return;
  waiting = waiting || now();
  settle(() => ctx.resume());
}
// Phones interrupt audio for calls and alarms, and sometimes hand back a context that will not wake, or that says it is
// running while its clock stands still. Neither can be repaired, only replaced.
function broken() {
  if (!ctx) return false;
  if (ctx.state === 'closed') return true;
  if (ctx.state !== 'running') return !!waiting && now() - waiting > 4000;
  const t = ctx.currentTime;
  if (t !== clock.audio) { if (clock.audio >= 0) builds = 0; clock = { audio: t, wall: now() }; return false; }
  return now() - clock.wall > 1500;
}
function ready() {
  if (broken() && due()) { waiting = 0; shut(); }
  open(); wake();
  return !!mix;
}
// the promise above: no method throws, whatever the browser does
const safe = fn => (...args) => { try { return fn(...args); } catch (e) { return undefined; } };

export const audio = {
  unlock: safe(() => { asked = true; hidden = false; if (prefs.sfx || prefs.ambience) ready(); }),
  cue: safe((id, opts) => {
    if (!asked || hidden || !prefs.sfx || !ready()) return;
    if (ctx.state === 'running' || now() - waiting < 700) mix.cue(id, opts);
  }),
  bed: safe(id => {
    if (!BEDS.includes(id)) return;
    bed = id;
    if (mix) mix.bed(prefs.ambience ? bed : 'none');
  }),
  set: safe(p => {
    take(p); remember();
    if (!asked) return;
    if ((prefs.sfx || prefs.ambience) && !hidden) ready();
    if (!mix) return;
    mix.volume(prefs.volume);
    if (!prefs.sfx) mix.hush();
    mix.bed(prefs.ambience ? bed : 'none');
    if (!prefs.sfx && !prefs.ambience && !mix.stats().nodes) rest();
  }),
  get: () => Object.assign({}, prefs),
  suspend: safe(() => { hidden = true; rest(); }),
  resume: safe(() => { hidden = false; if (asked) wake(); }),
};
export default audio;
