// Fills data/puzzles.json from the Lichess puzzle database (CC0).
// Player names are left out on purpose. Existing entries are kept.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { Chess } from "chess.js";
import type { Puzzle } from "../src/lib/types.ts";

const ANGLES = ["mateIn2", "mateIn3", "sacrifice", "deflection", "attraction", "quietMove", "smotheredMate", "discoveredAttack"];
const PER_ANGLE = 6;
const FILE = "data/puzzles.json";

type Batch = {
  puzzles: {
    game: { pgn: string };
    puzzle: { id: string; rating: number; plays: number; solution: string[]; themes: string[] };
  }[];
};

const pool: Puzzle[] = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : [];
const known = new Set(pool.map((p) => p.id));

for (const angle of ANGLES) {
  const res = await fetch(`https://lichess.org/api/puzzle/batch/${angle}?nb=50`, {
    headers: { accept: "application/json" },
  });
  if (!res.ok) throw new Error(`${angle}: HTTP ${res.status}`);
  const { puzzles } = (await res.json()) as Batch;
  let added = 0;
  for (const { game, puzzle } of puzzles) {
    const moves = puzzle.solution.length;
    if (added === PER_ANGLE) break;
    if (known.has(puzzle.id)) continue;
    // Short enough to follow in one video, popular enough to be sound.
    if (moves > 5 || moves < 3 || puzzle.plays < 1000) continue;
    if (puzzle.rating < 1100 || puzzle.rating > 2100) continue;

    const chess = new Chess();
    chess.loadPgn(game.pgn);
    const last = chess.history({ verbose: true }).at(-1)!;
    known.add(puzzle.id);
    pool.push({
      id: puzzle.id,
      rating: puzzle.rating,
      themes: puzzle.themes,
      // One ply earlier, so the video can show the move that allows it.
      fen: last.before,
      opponentMove: last.lan,
      solution: puzzle.solution,
    });
    added++;
  }
  console.log(`${angle}: +${added}`);
  await sleep(1500);
}

writeFileSync(FILE, `[\n${pool.map((p) => `  ${JSON.stringify(p)}`).join(",\n")}\n]\n`);
console.log(`${pool.length} puzzles`);
