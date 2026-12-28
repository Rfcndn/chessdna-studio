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

export const versusTiming = (() => {
  const firstRow = 48;
  const step = 38;
  const takeawayAt = firstRow + 5 * step + 8;
  /** The app's comparison of two players. */
  const appAt = takeawayAt + 84;
  const cardAt = appAt + 28;
  const endAt = cardAt + 104;
  return { firstRow, step, takeawayAt, appAt, cardAt, endAt, total: endAt + END_CARD_FRAMES };
})();

export const guessGmTiming = (() => {
  const firstRow = 40;
  const step = 32;
  const optionsAt = firstRow + 4 * step + 4;
  const answerAt = optionsAt + 132;
  const appAt = answerAt + 46;
  const rowAt = appAt + 26;
  const endAt = rowAt + 96;
  return { firstRow, step, optionsAt, answerAt, appAt, rowAt, endAt, total: endAt + END_CARD_FRAMES };
})();

export const featureTiming = (() => {
  const phoneAt = 44;
  /** The cards of the cover land in the phone. */
  const landAt = phoneAt + 24;
  const turnFor = 20;
  /** The phone turns to the second and the third screen. */
  const turnAt = [0, landAt + 58, landAt + 58 + 112];
  const cardsAt = [0, turnAt[1]! + turnFor + 2, turnAt[2]! + turnFor + 2];
  const lineAt = [phoneAt - 6, cardsAt[1]!, cardsAt[2]!];
  const endAt = cardsAt[2]! + 104;
  return { phoneAt, landAt, turnFor, turnAt, cardsAt, lineAt, endAt, total: endAt + END_CARD_FRAMES };
})();
