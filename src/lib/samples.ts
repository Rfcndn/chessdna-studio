import type { Content } from "./schema.ts";

type Of<T extends Content["template"]> = Extract<Content, { template: T }>;
const post = { en: { title: "Sample", description: "Sample", tags: ["chess", "chessdna"] } };

/** Default props for Remotion Studio; never published. */
export const samples = {
  bestMove: {
    id: "0000-sample-best-move",
    template: "best-move",
    puzzleId: "UvXUz",
    text: { en: { hook: "Can you see the queen sacrifice?", takeaway: "Smothered mate." } },
    post,
  } satisfies Of<"best-move">,
  gmDna: {
    id: "0000-sample-gm-dna",
    template: "gm-dna",
    gm: "Kasparov",
    displayName: "Garry Kasparov",
    traits: ["opening_flexibility", "queen_usage", "sharpness", "endgame_transition", "prophylaxis"],
    text: { en: { hook: "What makes him so dangerous?", takeaway: "He attacks first." } },
    post,
  } satisfies Of<"gm-dna">,
  styleMatch: {
    id: "0000-sample-style-match",
    template: "style-match",
    pieces: ["N", "Q", "B"],
    gm: "Alexei Shirov",
    text: { en: { hook: "Which grandmaster do you play like?", clues: ["You attack first", "You keep queens on", "You love a mess"] } },
    post,
  } satisfies Of<"style-match">,
  versus: {
    id: "0000-sample-versus",
    template: "versus",
    gms: [
      { gm: "Kasparov", displayName: "Garry Kasparov" },
      { gm: "Karpov", displayName: "Anatoly Karpov" },
    ],
    traits: ["queen_usage", "prophylaxis", "sharpness", "rook_style", "knight_outposts"],
    text: { en: { hook: "Who plays like you?", takeaway: "Two world champions, two ways to win." } },
    post,
  } satisfies Of<"versus">,
  guessGm: {
    id: "0000-sample-guess-gm",
    template: "guess-gm",
    gm: "Capablanca",
    options: [
      { gm: "Alekhine", displayName: "Alexander Alekhine" },
      { gm: "Capablanca", displayName: "José Raúl Capablanca" },
      { gm: "Kasparov", displayName: "Garry Kasparov" },
    ],
    traits: ["rook_style", "endgame_transition", "prophylaxis", "sharpness"],
    text: { en: { hook: "Which world champion is this?" } },
    post,
  } satisfies Of<"guess-gm">,
  feature: {
    id: "0000-sample-feature",
    template: "feature",
    scenes: [
      { screen: "home", parts: ["lichess", "chesscom"] },
      { screen: "games", parts: ["game1", "game2", "game3"] },
      { screen: "stats", parts: ["results"] },
    ],
    text: { en: { hook: "Two accounts, one app", lines: ["Connect both", "One list of games", "One set of statistics"] } },
    post,
  } satisfies Of<"feature">,
};
