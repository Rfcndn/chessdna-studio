import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Chess } from "chess.js";
import { capturedSquare, castlingRook, mateIn, placed, puzzlePlies } from "../src/lib/chess.ts";
import { puzzles } from "../src/lib/resolve.ts";

describe("chess helpers", () => {
  it("plays every puzzle in data/puzzles.json legally", () => {
    assert.equal(puzzles.length > 0, true);
    for (const puzzle of puzzles) {
      const plies = puzzlePlies(puzzle);
      assert.equal(plies.length, 1 + puzzle.solution.length, puzzle.id);
    }
  });

  it("returns N for mateInN puzzles and null otherwise", () => {
    for (const puzzle of puzzles) {
      const theme = puzzle.themes.find((t) => /^mateIn\d+$/.test(t));
      const expected = theme ? Number(theme.slice("mateIn".length)) : null;
      assert.equal(mateIn(puzzle), expected, puzzle.id);
    }
  });

  it("handles castling with castlingRook and placed", () => {
    const whiteBoard = new Chess("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1");
    const wk = whiteBoard.move({ from: "e1", to: "g1" });
    assert.deepEqual(castlingRook(wk), { from: "h1", to: "f1" });
    const afterWk = placed(wk.after);
    assert.equal(afterWk.some((p) => p.square === "g1" && p.code === "wK"), true);
    assert.equal(afterWk.some((p) => p.square === "f1" && p.code === "wR"), true);
    assert.equal(afterWk.some((p) => p.square === "e1" || p.square === "h1"), false);

    const whiteQueenSide = new Chess("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1").move({ from: "e1", to: "c1" });
    assert.deepEqual(castlingRook(whiteQueenSide), { from: "a1", to: "d1" });

    const blackQueenSide = new Chess("r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1").move({ from: "e8", to: "c8" });
    assert.deepEqual(castlingRook(blackQueenSide), { from: "a8", to: "d8" });

    const quiet = new Chess("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1").move({ from: "e1", to: "e2" });
    assert.equal(castlingRook(quiet), null);
  });

  it("handles en passant and normal captures with capturedSquare and placed", () => {
    const epPly = new Chess("rnbqkbnr/ppp1p1pp/8/3pPp2/8/8/PPPP1PPP/RNBQKBNR w KQkq f6 0 3").move({
      from: "e5",
      to: "f6",
    });
    assert.equal(capturedSquare(epPly), "f5");
    const afterEp = placed(epPly.after);
    assert.equal(afterEp.some((p) => p.square === "f6" && p.code === "wP"), true);
    assert.equal(afterEp.some((p) => p.square === "f5" || p.square === "e5"), false);

    const normalCap = new Chess("8/8/8/3p4/4P3/8/8/4K2k w - - 0 1").move({ from: "e4", to: "d5" });
    assert.equal(capturedSquare(normalCap), "d5");

    const nonCap = new Chess("8/8/8/8/4P3/8/8/4K2k w - - 0 1").move({ from: "e4", to: "e5" });
    assert.equal(capturedSquare(nonCap), null);
  });

  it("reflects pawn promotion in placed", () => {
    const promoPuzzle = puzzles.find((p) => p.id === "8PYg9");
    if (!promoPuzzle) throw new Error("Expected puzzle 8PYg9 in data/puzzles.json");
    const lastPly = puzzlePlies(promoPuzzle).at(-1);
    if (!lastPly) throw new Error("Expected plies for 8PYg9");
    const afterPromo = placed(lastPly.after);
    assert.equal(afterPromo.some((p) => p.square === "f8" && p.code === "wQ"), true);
    assert.equal(afterPromo.some((p) => p.square === "f7"), false);

    const knightPromo = new Chess("8/4P3/8/8/8/8/8/4K2k w - - 0 1").move({
      from: "e7",
      to: "e8",
      promotion: "n",
    });
    assert.equal(placed(knightPromo.after).some((p) => p.square === "e8" && p.code === "wN"), true);
  });
});
