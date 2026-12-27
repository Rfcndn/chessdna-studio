import { END_CARD_FRAMES } from "../theme.ts";

/** Best move: hook, opponent's move, time to think, solution, end card. */
export const bestMoveTiming = (solutionLength: number) => {
  const opponentAt = 60;
  const thinkFrom = 84;
  const thinkFor = 150;
  const solutionAt = thinkFrom + thinkFor;
  const step = 38;
  const solved = solutionAt + solutionLength * step;
  const endAt = solved + 72;
  return {
    thinkFrom,
    thinkFor,
    solutionAt,
    solved,
    endAt,
    /** Start frame of every ply, the opponent's first. */
    plies: [opponentAt, ...Array.from({ length: solutionLength }, (_, i) => solutionAt + i * step)],
    total: endAt + END_CARD_FRAMES,
  };
};

export const gmDnaTiming = (() => {
  const firstRow = 48;
  const step = 42;
  const styleAt = firstRow + 5 * step + 12;
  /** The row of this grandmaster comes out of the app. */
  const rowAt = styleAt + 26;
  const endAt = styleAt + 125;
  return { firstRow, step, styleAt, rowAt, endAt, total: endAt + END_CARD_FRAMES };
})();

export const styleMatchTiming = (() => {
  const firstClue = 54;
  const step = 60;
  const revealAt = firstClue + 3 * step + 6;
  /** The card comes out of the app, then the three grandmasters. */
  const cardAt = revealAt + 30;
  const namesAt = revealAt + 68;
  const endAt = namesAt + 106;
  return { firstClue, step, revealAt, cardAt, namesAt, endAt, total: endAt + END_CARD_FRAMES };
})();
