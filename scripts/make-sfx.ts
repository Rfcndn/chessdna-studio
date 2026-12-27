// Writes the three short sounds into public/sfx. Made from sine waves and
// noise here, so they are ours. Run again only to change them.
import { writeFileSync } from "node:fs";

const RATE = 48_000;
const write = (name: string, seconds: number, wave: (t: number) => number) => {
  const n = Math.floor(seconds * RATE);
  const out = Buffer.alloc(44 + n * 2);
  out.write("RIFF", 0);
  out.writeUInt32LE(36 + n * 2, 4);
  out.write("WAVEfmt ", 8);
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20);
  out.writeUInt16LE(1, 22);
  out.writeUInt32LE(RATE, 24);
  out.writeUInt32LE(RATE * 2, 28);
  out.writeUInt16LE(2, 32);
  out.writeUInt16LE(16, 34);
  out.write("data", 36);
  out.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    const fade = Math.min(1, (seconds - t) / 0.02);
    out.writeInt16LE(Math.round(Math.max(-1, Math.min(1, wave(t) * fade)) * 32_000), 44 + i * 2);
  }
  writeFileSync(`public/sfx/${name}.wav`, out);
};
const sine = (f: number, t: number) => Math.sin(2 * Math.PI * f * t);
let seed = 7;
const noise = () => {
  seed = (seed * 16_807) % 2_147_483_647;
  return (seed / 2_147_483_647) * 2 - 1;
};

// A wooden piece landing on the board.
write("move", 0.16, (t) => 0.55 * sine(210, t) * Math.exp(-t * 38) + 0.3 * sine(520, t) * Math.exp(-t * 70) + 0.35 * noise() * Math.exp(-t * 180));
write("tick", 0.09, (t) => 0.4 * sine(1320, t) * Math.exp(-t * 60));
write("reveal", 0.9, (t) =>
  [523.25, 659.25, 783.99].reduce((sum, f, i) => {
    const s = t - i * 0.07;
    return s < 0 ? sum : sum + 0.22 * sine(f, s) * Math.min(1, s * 200) * Math.exp(-s * 5);
  }, 0),
);
