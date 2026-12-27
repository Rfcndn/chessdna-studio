import { Chess, type Move } from "chess.js";
import type { Puzzle } from "./types.ts";

export type Ply = Pick<Move, "from" | "to" | "san" | "before" | "after" | "color" | "flags" | "captured">;

const parse = (uci: string) => ({
  from: uci.slice(0, 2),
  to: uci.slice(2, 4),
  promotion: uci.slice(4, 5) || undefined,
});

/** The opponent's move followed by the solution. Throws on an illegal move. */
export const puzzlePlies = (puzzle: Puzzle): Ply[] => {
  const chess = new Chess(puzzle.fen);
  return [puzzle.opponentMove, ...puzzle.solution].map((uci) => chess.move(parse(uci)));
};

export const mateIn = (puzzle: Puzzle): number | null => {
  const plies = puzzlePlies(puzzle);
  return new Chess(plies.at(-1)!.after).isCheckmate() ? puzzle.solution.length / 2 + 0.5 : null;
};

export type Placed = { square: string; code: string };

/** Pieces of a position as `wK`, `bP`... with their squares. */
export const placed = (fen: string): Placed[] =>
  new Chess(fen)
    .board()
    .flat()
    .filter((p) => p !== null)
    .map((p) => ({ square: p.square, code: `${p.color}${p.type.toUpperCase()}` }));

/** The rook's part of a castling move. */
export const castlingRook = (ply: Ply): { from: string; to: string } | null => {
  const rank = ply.from[1]!;
  if (ply.flags.includes("k")) return { from: `h${rank}`, to: `f${rank}` };
  if (ply.flags.includes("q")) return { from: `a${rank}`, to: `d${rank}` };
  return null;
};

/** Where the captured piece stood; differs from the target only en passant. */
export const capturedSquare = (ply: Ply): string | null => {
  if (!ply.captured) return null;
  return ply.flags.includes("e") ? `${ply.to[0]}${ply.from[1]}` : ply.to;
};
