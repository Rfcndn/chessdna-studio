// Asks Stockfish whether every queued puzzle's solution is really the best play.
// Needs `stockfish` on the PATH (or STOCKFISH=<path>).
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { puzzlePlies } from "../src/lib/chess.ts";
import { findPuzzle } from "../src/lib/resolve.ts";
import { loadQueue } from "./content.ts";

const DEPTH = 18;
const engine = spawn(process.env.STOCKFISH ?? "stockfish", { stdio: ["pipe", "pipe", "inherit"] });
engine.on("error", (e) => {
  console.error(`Stockfish did not start: ${e.message}`);
  process.exit(1);
});
const lines = createInterface({ input: engine.stdout })[Symbol.asyncIterator]();
const send = (command: string) => engine.stdin.write(`${command}\n`);

/** Best two moves as [move, score]; a mate counts as a huge score. */
const analyse = async (fen: string): Promise<[string, number][]> => {
  send("ucinewgame");
  send(`position fen ${fen}`);
  send(`go depth ${DEPTH}`);
  const best = new Map<string, [string, number]>();
  for (;;) {
    const { value, done } = await lines.next();
    if (done) throw new Error("Stockfish stopped");
    const info = /multipv (\d) score (cp|mate) (-?\d+).* pv (\S+)/.exec(value);
    if (info) {
      const n = Number(info[3]);
      best.set(info[1]!, [info[4]!, info[2] === "cp" ? n : Math.sign(n) * (100_000 - Math.abs(n))]);
    }
    if (value.startsWith("bestmove")) return [...best.values()];
  }
};

send("uci");
send("setoption name MultiPV value 2");
let failed = false;
for (const post of loadQueue()) {
  if (post.template !== "best-move") continue;
  const plies = puzzlePlies(findPuzzle(post.puzzleId)).slice(1);
  for (let i = 0; i < plies.length; i += 2) {
    const ply = plies[i]!;
    const uci = findPuzzle(post.puzzleId).solution[i]!;
    const [first, second] = await analyse(ply.before);
    const asGood = first?.[0] === uci || (second?.[0] === uci && second[1] === first![1]);
    if (!asGood) failed = true;
    console.log(`${asGood ? "ok  " : "FAIL"} ${post.id} ${ply.san} (engine: ${first?.[0]} ${first?.[1]})`);
  }
}
send("quit");
process.exit(failed ? 1 : 0);
