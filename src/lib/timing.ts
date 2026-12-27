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
  const endAt = styleAt + 105;
  return { firstRow, step, styleAt, endAt, total: endAt + END_CARD_FRAMES };
})();

export const styleMatchTiming = (() => {
  const firstClue = 54;
  const step = 60;
  const revealAt = firstClue + 3 * step + 6;
  const namesAt = revealAt + 40;
  const endAt = namesAt + 100;
  return { firstClue, step, revealAt, namesAt, endAt, total: endAt + END_CARD_FRAMES };
})();
