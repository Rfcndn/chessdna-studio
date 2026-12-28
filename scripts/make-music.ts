// Writes the background music into public/music. Every note is made here from
// waves and noise, so nobody else holds rights in it. Run again only to change it.
//
// A track is eight bars that build up, then the last chord. The video plays it
// so that this chord falls on the end card, whatever the length of the video.
import { execSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { BEAT_FRAMES, LAST_CHORD, type Track } from "../src/lib/music.ts";
import { FPS } from "../src/theme.ts";

const RATE = 48_000;
const BEAT = BEAT_FRAMES / FPS;
const BAR = 4 * BEAT;
const END = LAST_CHORD / FPS;
const LENGTH = Math.ceil((END + 5) * RATE);

type Bus = [left: Float32Array, right: Float32Array];
const bus = (): Bus => [new Float32Array(LENGTH), new Float32Array(LENGTH)];
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

let seed = 11;
const noise = () => {
  seed = (seed * 16_807) % 2_147_483_647;
  return (seed / 2_147_483_647) * 2 - 1;
};

/** Adds a sound. `wave` gets the time since its start. pan: -1 left, 1 right. */
const add = ([left, right]: Bus, at: number, seconds: number, pan: number, wave: (t: number) => number) => {
  const from = Math.round(at * RATE);
  const l = Math.cos(((pan + 1) * Math.PI) / 4);
  const r = Math.sin(((pan + 1) * Math.PI) / 4);
  for (let i = 0; i < seconds * RATE && from + i < LENGTH; i++) {
    const v = wave(i / RATE) * Math.min(1, (seconds - i / RATE) / 0.01);
    left[from + i]! += v * l;
    right[from + i]! += v * r;
  }
};

/** A sawtooth without the harsh digital edge. */
const saw = (f: number, phase = 0) => {
  const step = f / RATE;
  let p = phase;
  return () => {
    p = (p + step) % 1;
    let v = 2 * p - 1;
    if (p < step) v -= -((p / step - 1) ** 2);
    else if (p > 1 - step) v -= ((p - 1) / step + 1) ** 2;
    return v;
  };
};

/** Low-pass filter whose cutoff may move. */
const lowpass = (q = 0.8) => {
  let low = 0;
  let band = 0;
  return (x: number, cutoff: number) => {
    const g = Math.tan((Math.PI * Math.min(cutoff, 18_000)) / RATE);
    const a = 1 / (1 + g * (g + 1 / q));
    const v1 = a * (band + g * (x - low));
    const v2 = low + g * v1;
    band = 2 * v1 - band;
    low = 2 * v2 - low;
    return v2;
  };
};

const pad = (out: Bus, at: number, seconds: number, midi: number, cutoff: (t: number) => number, level: number) => {
  for (const [cents, pan] of [
    [-9, -0.7],
    [0, 0],
    [8, 0.7],
  ] as const) {
    const voice = saw(hz(midi + cents / 100), Math.abs(noise()));
    const filter = lowpass(0.7);
    add(out, at, seconds, pan, (t) => {
      const envelope = Math.min(1, t / 0.18) * Math.min(1, Math.max(0, (seconds - t) / 0.35));
      return level * envelope * filter(voice(), cutoff(at + t));
    });
  }
};

const pluck = (out: Bus, at: number, midi: number, bright: number, level: number, pan: number) => {
  const f = hz(midi);
  add(out, at, 0.7, pan, (t) => {
    const ring = Math.sin(2 * Math.PI * f * 2 * t) * Math.exp(-t * 16) * bright;
    return level * Math.min(1, t / 0.003) * Math.exp(-t * 7.5) * Math.sin(2 * Math.PI * f * t + 1.6 * ring);
  });
};

const bass = (out: Bus, at: number, seconds: number, midi: number, level: number) => {
  const f = hz(midi);
  const voice = saw(f);
  const filter = lowpass(1);
  add(out, at, seconds, 0, (t) => {
    const envelope = Math.min(1, t / 0.006) * Math.exp(-t * 2.2) * Math.min(1, Math.max(0, (seconds - t) / 0.04));
    return level * envelope * (Math.sin(2 * Math.PI * f * t) + 0.55 * filter(voice(), 160 + 620 * Math.exp(-t * 11)));
  });
};

const kick = (out: Bus, at: number, level: number) =>
  add(out, at, 0.32, 0, (t) => level * Math.exp(-t * 11) * Math.sin(2 * Math.PI * (47 * t + 4.6 * (1 - Math.exp(-t * 28)))) * Math.min(1, t / 0.001));

const hat = (out: Bus, at: number, level: number, decay: number, pan: number) => {
  let before = 0;
  add(out, at, 0.12, pan, (t) => {
    const x = noise();
    const v = x - before;
    before = x;
    return level * v * Math.exp(-t * decay);
  });
};

const clap = (out: Bus, at: number, level: number) => {
  const high = lowpass(0.9);
  const low = lowpass(0.7);
  add(out, at, 0.28, 0.1, (t) => {
    const x = noise();
    const body = low(x, 3800) - high(x, 900);
    return level * body * (Math.exp(-t * 20) + 0.7 * Math.exp(-(((t - 0.012) * 160) ** 2)));
  });
};

/** A clock-like click for the riddles. */
const wood = (out: Bus, at: number, f: number, level: number, pan: number) =>
  add(out, at, 0.08, pan, (t) => level * Math.min(1, t / 0.0008) * Math.exp(-t * 85) * (Math.sin(2 * Math.PI * f * t) + 0.4 * Math.sin(2 * Math.PI * f * 2.7 * t)));

/** Wind that rises into the last chord. */
const riser = (out: Bus, at: number, seconds: number, level: number) => {
  for (const pan of [-0.8, 0.8]) {
    const filter = lowpass(2.2);
    add(out, at, seconds, pan, (t) => level * (t / seconds) ** 2.4 * filter(noise(), 300 * 22 ** (t / seconds)));
  }
};

const echo = (dry: Bus, seconds: number, feedback: number): Bus => {
  const out = bus();
  const d = Math.round(seconds * RATE);
  for (let i = d; i < LENGTH; i++) {
    // Crosses over with every repeat.
    out[0][i] = dry[1][i - d]! + feedback * out[1][i - d]!;
    out[1][i] = dry[0][i - d]! * 0.6 + feedback * out[0][i - d]!;
  }
  return out;
};

/** Eight delay lines that feed each other: a large, soft room. */
const room = (dry: Bus, decay: number): Bus => {
  const out = bus();
  const sizes = [1557, 1867, 2203, 2531, 2857, 3181, 3547, 3911];
  const lines = sizes.map((n) => new Float32Array(n));
  const damp = new Float32Array(8);
  const gains = sizes.map((n) => 10 ** ((-3 * n) / RATE / decay));
  const values = new Float32Array(8);
  for (let i = 0; i < LENGTH; i++) {
    let sum = 0;
    for (let k = 0; k < 8; k++) {
      damp[k] = damp[k]! + 0.42 * (lines[k]![i % sizes[k]!]! - damp[k]!);
      values[k] = damp[k]!;
      sum += damp[k]!;
    }
    for (let k = 0; k < 8; k++) {
      lines[k]![i % sizes[k]!] = (k % 2 ? dry[1][i]! : dry[0][i]!) * 0.35 + gains[k]! * (values[k]! - sum / 4);
      out[k % 2]![i]! += values[k]! * (k % 4 < 2 ? 1 : -1);
    }
  }
  return out;
};

type Piece = {
  /** One chord per bar: bass note, then the notes above it. */
  chords: number[][];
  last: number[];
  /** Order of the plucked notes, one per sixteenth; null rests. */
  pattern: (number | null)[];
  bassSteps: number[];
  kicks: (bar: number) => number[];
  claps: boolean;
  clock: boolean;
  /** Short low strokes on the eighths. */
  strokes: boolean;
  brightness: number;
};

const pieces: Record<Track, Piece> = {
  // Open and forward-moving: A minor that ends in C major.
  flow: {
    chords: [[45, 57, 60, 64, 71], [41, 57, 60, 64, 67], [48, 55, 60, 64, 67], [43, 55, 59, 62, 69]],
    last: [36, 48, 55, 60, 64, 71, 74],
    pattern: [0, 2, 1, 3, 2, 1, 3, 2, 0, 2, 1, 3, 2, 3, 1, 2],
    bassSteps: [0, 3, 6, 8, 11, 14],
    kicks: (bar) => (bar < 2 ? [0, 8] : [0, 4, 8, 12]),
    claps: true,
    clock: false,
    strokes: false,
    brightness: 1,
  },
  // Sparse and curious: D minor with a ticking clock.
  riddle: {
    chords: [[38, 57, 60, 65, 69], [46, 58, 62, 65, 69], [43, 58, 62, 65, 70], [45, 57, 61, 64, 67]],
    last: [38, 50, 57, 62, 65, 69, 76],
    pattern: [0, null, 2, null, 3, null, 1, null, 2, null, 3, 1, null, 2, null, null],
    bassSteps: [0, 6, 8, 14],
    kicks: (bar) => (bar < 4 ? [0] : [0, 8]),
    claps: false,
    clock: true,
    strokes: false,
    brightness: 0.7,
  },
  // Heavier, with low strokes: E minor.
  duel: {
    chords: [[40, 55, 59, 64, 67], [36, 55, 60, 64, 67], [45, 57, 60, 64, 69], [47, 54, 59, 63, 66]],
    last: [40, 52, 59, 64, 67, 71, 76],
    pattern: [0, null, null, 2, null, null, 3, null, 0, null, null, 2, null, 3, null, 1],
    bassSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    kicks: (bar) => (bar < 2 ? [0, 6, 8] : [0, 3, 6, 8, 11, 14]),
    claps: true,
    clock: false,
    strokes: true,
    brightness: 0.85,
  },
};

const STEP = BEAT / 4;

const compose = (piece: Piece): Bus => {
  const pads = bus();
  const lows = bus();
  const plucks = bus();
  const drums = bus();
  const beats: number[] = [];
  // The filter opens over the whole build-up.
  const opening = (t: number) => (700 + 2600 * Math.min(1, t / END) ** 1.6) * piece.brightness + (t >= END ? 500 * Math.exp(-(t - END) * 1.2) : 0);

  for (let bar = 0; bar < 8; bar++) {
    const at = bar * BAR;
    const [root, ...notes] = piece.chords[bar % 4]! as [number, ...number[]];
    const closing = bar === 7;
    for (const note of notes) pad(pads, at, BAR + 0.3, note, opening, 0.075);
    for (const step of piece.bassSteps) {
      if (closing && step >= 12) continue;
      bass(lows, at + step * STEP, STEP * (piece.strokes ? 1.7 : 2.4), root, step % 8 === 0 ? 0.26 : 0.2);
      if (piece.strokes) for (const note of [notes[0]!, notes[1]!]) pluck(pads, at + step * STEP, note - 12, 1.6, step % 4 ? 0.09 : 0.14, step % 4 ? 0.35 : -0.35);
    }
    piece.pattern.forEach((index, step) => {
      if (index === null) return;
      // Every second bar sings an octave higher at the end.
      const up = bar % 2 === 1 && step >= 12 ? 24 : 12;
      pluck(plucks, at + step * STEP, notes[index]! + up, piece.brightness, (0.17 + 0.07 * (bar / 7)) * (step % 4 ? 0.8 : 1), step % 2 ? 0.45 : -0.45);
    });
    for (const step of piece.kicks(bar)) {
      if (closing && step >= 8) continue;
      kick(drums, at + step * STEP, 0.5);
      beats.push(at + step * STEP);
    }
    for (let step = 0; step < 16; step++) {
      if (closing && step >= 12) break;
      if (piece.clock) {
        if (step % 2 === 0) wood(drums, at + step * STEP, step % 4 ? 1650 : 2100, step % 4 ? 0.08 : 0.12, step % 4 ? 0.3 : -0.3);
      } else if (step % 4 === 2 || bar >= 4) hat(drums, at + step * STEP, step % 4 === 2 ? 0.15 : 0.07, step % 4 === 2 ? 42 : 80, 0.25);
    }
    if (piece.claps && bar >= 2) for (const step of closing ? [4] : [4, 12]) clap(drums, at + step * STEP, 0.34);
  }

  // The last chord, struck together with a low boom, left to ring.
  riser(drums, END - 1.5 * BAR, 1.5 * BAR, 0.16);
  const [root, ...notes] = piece.last as [number, ...number[]];
  kick(drums, END, 0.8);
  add(drums, END, 2.6, 0, (t) => 0.5 * Math.exp(-t * 2) * Math.sin(2 * Math.PI * hz(root) * t) * Math.min(1, t / 0.004));
  for (const note of notes) pad(pads, END, 5, note, opening, 0.07);
  notes.forEach((note, i) => pluck(plucks, END + i * STEP * 0.5, note + 12, piece.brightness, 0.24, i % 2 ? 0.5 : -0.5));

  // Pads and bass make room for every kick.
  let next = 0;
  let since = Infinity;
  for (let i = 0; i < LENGTH; i++) {
    if (next < beats.length && i >= beats[next]! * RATE) {
      since = 0;
      next++;
    }
    const duck = 1 - 0.55 * Math.exp(-since * 9);
    since += 1 / RATE;
    for (const side of [0, 1] as const) {
      pads[side][i]! *= duck;
      lows[side][i]! *= duck;
    }
  }

  const repeats = echo(plucks, STEP * 3, 0.38);
  const send = bus();
  for (const side of [0, 1] as const) for (let i = 0; i < LENGTH; i++) send[side][i] = 0.5 * pads[side][i]! + 0.8 * plucks[side][i]! + 0.5 * repeats[side][i]! + 0.05 * drums[side][i]!;
  const space = room(send, 2.4);
  const mix = bus();
  for (const side of [0, 1] as const) {
    for (let i = 0; i < LENGTH; i++) {
      mix[side][i] = pads[side][i]! + lows[side][i]! + plucks[side][i]! + 0.4 * repeats[side][i]! + drums[side][i]! + 0.45 * space[side][i]!;
    }
  }
  return mix;
};

/** Same loudness for every track, peaks rounded off, quiet at the very end. */
const finish = (mix: Bus): Buffer => {
  let sum = 0;
  const until = Math.round(END * RATE);
  for (const side of mix) for (let i = 0; i < until; i++) sum += side[i]! ** 2;
  const gain = 0.16 / Math.sqrt(sum / (2 * until));
  const out = Buffer.alloc(44 + LENGTH * 4);
  out.write("RIFF", 0);
  out.writeUInt32LE(36 + LENGTH * 4, 4);
  out.write("WAVEfmt ", 8);
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20);
  out.writeUInt16LE(2, 22);
  out.writeUInt32LE(RATE, 24);
  out.writeUInt32LE(RATE * 4, 28);
  out.writeUInt16LE(4, 32);
  out.writeUInt16LE(16, 34);
  out.write("data", 36);
  out.writeUInt32LE(LENGTH * 4, 40);
  for (let i = 0; i < LENGTH; i++) {
    const fade = Math.min(1, (LENGTH - i) / RATE);
    for (const side of [0, 1] as const) out.writeInt16LE(Math.round(Math.tanh(mix[side][i]! * gain) * fade * 30_000), 44 + (i * 2 + side) * 2);
  }
  return out;
};

mkdirSync("public/music", { recursive: true });
for (const [name, piece] of Object.entries(pieces)) {
  const wav = `public/music/${name}.wav`;
  writeFileSync(wav, finish(compose(piece)));
  execSync(`npx remotion ffmpeg -v error -y -i ${wav} -c:a libmp3lame -b:a 192k public/music/${name}.mp3`, { stdio: "inherit" });
  if (!process.argv.includes("--keep-wav")) rmSync(wav);
  console.log(name);
}
