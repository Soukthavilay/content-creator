#!/usr/bin/env node
/**
 * Synthesises every sound the videos use: no downloads, no licences to track.
 * Output: remotion/public/audio/*.wav (44.1 kHz, 16-bit mono). Re-run any time; output is deterministic.
 *
 *   node scripts/gen-audio.mjs
 *
 * - sfx/*.wav: short one-shots placed by frame in Remotion (see remotion/src/components/Sfx.tsx)
 * - ep02-music.wav: 25 s chiptune bed cut to episode 2's beats (stops dead on the "stare", speeds up on the file storm)
 */
import {mkdirSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const SR = 44100;
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'remotion', 'public', 'audio');

// ---------- tiny DSP kit ----------
const buf = (sec) => new Float32Array(Math.ceil(sec * SR));
const TAU = Math.PI * 2;

// Deterministic noise so every render sounds identical.
let seed = 1234567;
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 32;
};
const noise = () => rnd() * 2 - 1;

const osc = {
  sine: (p) => Math.sin(TAU * p),
  square: (p) => (p % 1 < 0.5 ? 1 : -1),
  pulse25: (p) => (p % 1 < 0.25 ? 1 : -1),
  tri: (p) => 1 - 4 * Math.abs((p % 1) - 0.5),
  saw: (p) => 2 * (p % 1) - 1,
};

/** Add a tone into `out` at `start` sec. freq can be a number or fn(t). */
const tone = (out, {start = 0, dur, freq, wave = 'sine', gain = 0.5, attack = 0.005, release = 0.05, decay = 0}) => {
  const s0 = Math.floor(start * SR);
  const n = Math.floor(dur * SR);
  let phase = 0;
  for (let i = 0; i < n && s0 + i < out.length; i++) {
    const t = i / SR;
    const f = typeof freq === 'function' ? freq(t) : freq;
    phase += f / SR;
    let env = Math.min(1, t / attack) * Math.min(1, (dur - t) / release);
    if (decay) env *= Math.exp(-t / decay);
    out[s0 + i] += osc[wave](phase) * gain * env;
  }
};

/** Noise burst through a one-pole low-pass (cutoff can sweep) and optional high-pass. */
const noiseBurst = (out, {start = 0, dur, gain = 0.5, cutoff = 4000, hp = 0, attack = 0.002, decay = 0.05, env}) => {
  const s0 = Math.floor(start * SR);
  const n = Math.floor(dur * SR);
  let lp = 0;
  let hpPrev = 0;
  let hpOut = 0;
  for (let i = 0; i < n && s0 + i < out.length; i++) {
    const t = i / SR;
    const fc = typeof cutoff === 'function' ? cutoff(t) : cutoff;
    const a = 1 - Math.exp((-TAU * fc) / SR);
    lp += a * (noise() - lp);
    let x = lp;
    if (hp) {
      const rc = 1 / (TAU * hp);
      const k = rc / (rc + 1 / SR);
      hpOut = k * (hpOut + x - hpPrev);
      hpPrev = x;
      x = hpOut;
    }
    const e = env ? env(t, dur) : Math.min(1, t / attack) * Math.exp(-t / decay);
    out[s0 + i] += x * gain * e;
  }
};

const normalize = (b, peak = 0.89) => {
  let m = 0;
  for (const v of b) m = Math.max(m, Math.abs(v));
  if (m > 0) for (let i = 0; i < b.length; i++) b[i] = (b[i] / m) * peak;
  return b;
};

const writeWav = (name, data) => {
  const path = join(OUT, name);
  mkdirSync(dirname(path), {recursive: true});
  const pcm = Buffer.alloc(44 + data.length * 2);
  pcm.write('RIFF', 0);
  pcm.writeUInt32LE(36 + data.length * 2, 4);
  pcm.write('WAVEfmt ', 8);
  pcm.writeUInt32LE(16, 16);
  pcm.writeUInt16LE(1, 20);
  pcm.writeUInt16LE(1, 22);
  pcm.writeUInt32LE(SR, 24);
  pcm.writeUInt32LE(SR * 2, 28);
  pcm.writeUInt16LE(2, 32);
  pcm.writeUInt16LE(16, 34);
  pcm.write('data', 36);
  pcm.writeUInt32LE(data.length * 2, 40);
  for (let i = 0; i < data.length; i++) {
    pcm.writeInt16LE(Math.round(Math.max(-1, Math.min(1, data[i])) * 32767), 44 + i * 2);
  }
  writeFileSync(path, pcm);
  console.log('wrote', path);
};

const midi = (n) => 440 * 2 ** ((n - 69) / 12);

// ---------- SFX ----------
const sfx = {
  // Old-school phone ring: 440+480 Hz with a 20 Hz warble, two bursts.
  ring() {
    const b = buf(1.0);
    for (const [s, d] of [[0, 0.42], [0.5, 0.42]]) {
      for (const f of [440, 480]) {
        tone(b, {start: s, dur: d, freq: f, wave: 'sine', gain: 0.4, release: 0.02});
      }
    }
    for (let i = 0; i < b.length; i++) b[i] *= 0.65 + 0.35 * Math.sin((TAU * 20 * i) / SR);
    return normalize(b, 0.8);
  },
  // Chat bubble pop: fast downward sine chirp.
  pop() {
    const b = buf(0.14);
    tone(b, {dur: 0.12, freq: (t) => 950 * Math.exp(-t * 22) + 260, gain: 0.9, attack: 0.001, decay: 0.04});
    noiseBurst(b, {dur: 0.01, gain: 0.25, cutoff: 6000, decay: 0.004});
    return normalize(b, 0.85);
  },
  // Word slam / transition.
  whoosh() {
    const b = buf(0.45);
    noiseBurst(b, {
      dur: 0.45,
      gain: 0.8,
      cutoff: (t) => 300 + 5000 * Math.sin((Math.PI * t) / 0.45),
      env: (t, d) => Math.sin((Math.PI * t) / d) ** 2,
    });
    return normalize(b, 0.7);
  },
  // One key press.
  key() {
    const b = buf(0.05);
    noiseBurst(b, {dur: 0.04, gain: 0.7, cutoff: 7000, hp: 1500, decay: 0.008});
    tone(b, {dur: 0.03, freq: 2100, gain: 0.25, attack: 0.0005, decay: 0.006});
    return normalize(b, 0.6);
  },
  // Relaxed typing, ~1.3 s.
  typing() {
    const b = buf(1.4);
    let t = 0;
    while (t < 1.3) {
      noiseBurst(b, {start: t, dur: 0.04, gain: 0.6 + rnd() * 0.3, cutoff: 6500, hp: 1500, decay: 0.008});
      t += 0.035 + rnd() * 0.04;
    }
    return normalize(b, 0.55);
  },
  // Frantic typing for the file storm, 4 s.
  typingFast() {
    const b = buf(4.0);
    let t = 0;
    while (t < 3.95) {
      noiseBurst(b, {start: t, dur: 0.035, gain: 0.5 + rnd() * 0.5, cutoff: 7000, hp: 1800, decay: 0.006});
      t += 0.018 + rnd() * 0.02;
    }
    return normalize(b, 0.5);
  },
  // Clock tick.
  tick() {
    const b = buf(0.08);
    tone(b, {dur: 0.06, freq: 1800, gain: 0.8, attack: 0.0005, decay: 0.01});
    noiseBurst(b, {dur: 0.02, gain: 0.3, cutoff: 8000, hp: 3000, decay: 0.004});
    return normalize(b, 0.6);
  },
  // Record scratch: music stops when the client asks for SMS.
  scratch() {
    const b = buf(0.5);
    tone(b, {
      dur: 0.45,
      wave: 'saw',
      freq: (t) => 220 + 900 * Math.abs(Math.sin(t * 14)),
      gain: 0.35,
      decay: 0.25,
    });
    noiseBurst(b, {dur: 0.45, gain: 0.6, cutoff: (t) => 800 + 3000 * Math.abs(Math.sin(t * 14)), decay: 0.2});
    return normalize(b, 0.8);
  },
  // Sweat drop.
  bloop() {
    const b = buf(0.18);
    tone(b, {dur: 0.15, freq: (t) => 380 + 2600 * t * t * 40, gain: 0.8, attack: 0.002, decay: 0.05});
    return normalize(b, 0.6);
  },
  // Button press.
  click() {
    const b = buf(0.06);
    tone(b, {dur: 0.04, freq: 1200, wave: 'square', gain: 0.3, attack: 0.0005, decay: 0.008});
    noiseBurst(b, {dur: 0.02, gain: 0.5, cutoff: 5000, decay: 0.005});
    return normalize(b, 0.7);
  },
  // Success chime: quick C-E-G-C arpeggio with bell partials.
  ding() {
    const b = buf(1.6);
    [72, 76, 79, 84].forEach((n, i) => {
      const f = midi(n + 12);
      tone(b, {start: i * 0.07, dur: 1.4 - i * 0.07, freq: f, gain: 0.5, attack: 0.002, decay: 0.45});
      tone(b, {start: i * 0.07, dur: 0.6, freq: f * 2.76, gain: 0.12, attack: 0.002, decay: 0.12});
    });
    return normalize(b, 0.8);
  },
  // Rubber stamp.
  thud() {
    const b = buf(0.35);
    tone(b, {dur: 0.3, freq: (t) => 50 + 90 * Math.exp(-t * 25), gain: 1, attack: 0.001, decay: 0.09});
    noiseBurst(b, {dur: 0.08, gain: 0.5, cutoff: 2500, decay: 0.02});
    return normalize(b, 0.9);
  },
};

// ---------- Music: episode 2 bed ----------
// Sections in seconds, matching BEATS in remotion/src/episodes/ep02/Ep02SmallChange.tsx.
const EP02 = {total: 25, groove1: [0, 10], stare: [10, 14], groove2: [14, 18], storm: [18, 22], outro: [22, 25]};

const ep02Music = () => {
  const b = buf(EP02.total);
  // I - vi - IV - V in C, root notes (MIDI) and chord tones for the arpeggio.
  const prog = [
    {root: 48, chord: [60, 64, 67, 72]},
    {root: 45, chord: [57, 60, 64, 69]},
    {root: 41, chord: [53, 57, 60, 65]},
    {root: 43, chord: [55, 59, 62, 67]},
  ];

  const groove = ([from, to], bpm, {lead = 0.12, bass = 0.22, drums = 1, octave = 0} = {}) => {
    const beat = 60 / bpm;
    const step = beat / 4; // 16th notes
    let k = 0;
    for (let t = from; t < to - 1e-6; t += step, k++) {
      const bar = Math.floor(k / 16);
      const {root, chord} = prog[bar % prog.length];
      const s16 = k % 16;
      // drums: kick on 1 and 3, snare-ish noise on 2 and 4, hats on 8ths
      if (s16 % 8 === 0) tone(b, {start: t, dur: 0.18, freq: (x) => 45 + 110 * Math.exp(-x * 30), gain: 0.55 * drums, attack: 0.001, decay: 0.08});
      if (s16 % 8 === 4) noiseBurst(b, {start: t, dur: 0.15, gain: 0.22 * drums, cutoff: 3500, hp: 400, decay: 0.05});
      if (s16 % 2 === 0) noiseBurst(b, {start: t, dur: 0.04, gain: 0.07 * drums, cutoff: 9000, hp: 5000, decay: 0.012});
      // bass: root on 8ths, octave bounce
      if (s16 % 2 === 0) {
        const n = root + (s16 % 4 === 2 ? 12 : 0) + octave;
        tone(b, {start: t, dur: step * 1.8, freq: midi(n), wave: 'tri', gain: bass, release: 0.02});
      }
      // lead: square arpeggio on 16ths
      const n = chord[s16 % 4] + 12 + octave;
      tone(b, {start: t, dur: step * 0.9, freq: midi(n), wave: 'pulse25', gain: lead, release: 0.015, decay: 0.08});
    }
  };

  groove(EP02.groove1, 112);
  // stare: silence on purpose (the joke needs it)
  groove(EP02.groove2, 112, {lead: 0.08, drums: 0.7});
  groove(EP02.storm, 168, {lead: 0.11, bass: 0.2, drums: 1.1, octave: 5}); // faster + higher = panic
  // outro: big C major chord that rings out
  for (const n of [48, 60, 64, 67, 72]) {
    tone(b, {start: EP02.outro[0] + 0.85, dur: 2.1, freq: midi(n), wave: n < 55 ? 'tri' : 'pulse25', gain: n < 55 ? 0.25 : 0.07, attack: 0.01, decay: 1.1});
  }
  // 0.25 s fade out at the very end
  const fade = Math.floor(0.25 * SR);
  for (let i = 0; i < fade; i++) b[b.length - 1 - i] *= i / fade;
  return normalize(b, 0.8);
};

for (const [name, make] of Object.entries(sfx)) writeWav(`sfx/${name}.wav`, make());
writeWav('ep02-music.wav', ep02Music());
