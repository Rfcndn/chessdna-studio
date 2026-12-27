// Turns the app's grandmaster profiles into the small table the videos use.
// Same maths as lib/dna/style_matcher.dart, so a video never disagrees with
// the app. Run: node scripts/build-gms.ts <path to gm_classical.json>
import { readFileSync, writeFileSync } from "node:fs";

type Source = {
  featureNames: string[];
  quantiles: number[][];
  gms: { name: string; style: string; vectors: number[][] }[];
};

const interp = (x: number, xp: number[], fp: number[]): number => {
  if (x <= xp[0]!) return fp[0]!;
  if (x >= xp.at(-1)!) return fp.at(-1)!;
  let lo = 0;
  let hi = xp.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (xp[mid]! <= x) lo = mid;
    else hi = mid;
  }
  const span = xp[hi]! - xp[lo]!;
  return span === 0
    ? fp[lo]!
    : fp[lo]! + ((x - xp[lo]!) * (fp[hi]! - fp[lo]!)) / span;
};

const percentile = (x: number, q: number[]): number => {
  if (x <= q[0]!) return 0;
  if (x >= q.at(-1)!) return 1;
  const refs = q.map((_, i) => i / (q.length - 1));
  const negate = (list: number[]) => [...list].reverse().map((v) => -v);
  return 0.5 * (interp(x, q, refs) - interp(-x, negate(q), negate(refs)));
};

const path = process.argv[2];
if (!path) throw new Error("Pass the path to gm_classical.json");
const source = JSON.parse(readFileSync(path, "utf8")) as Source;

const gms = source.gms.map((gm) => {
  const rows = gm.vectors.map((v) =>
    v.map((x, j) => percentile(x, source.quantiles[j]!)),
  );
  const mean = source.featureNames.map(
    (_, j) => rows.reduce((sum, r) => sum + r[j]!, 0) / rows.length,
  );
  // How far the two halves of the career disagree; the videos only show
  // traits that hold in both.
  const spread = source.featureNames.map(
    (_, j) => Math.max(...rows.map((r) => r[j]!)) - Math.min(...rows.map((r) => r[j]!)),
  );
  const table = (values: number[]) =>
    Object.fromEntries(
      source.featureNames.map((f, j) => [f, Math.round(values[j]! * 100)]),
    );
  return { name: gm.name, style: gm.style, traits: table(mean), spread: table(spread) };
});

writeFileSync(
  "data/gms.json",
  `{\n  "features": ${JSON.stringify(source.featureNames)},\n  "gms": [\n${gms
    .map((g) => `    ${JSON.stringify(g)}`)
    .join(",\n")}\n  ]\n}\n`,
);
console.log(`${gms.length} grandmasters`);
