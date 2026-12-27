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
    style: "aggressive",
    pieces: ["N", "Q", "B"],
    gms: [
      { gm: "Kasparov", displayName: "Garry Kasparov" },
      { gm: "Alexei Shirov", displayName: "Alexei Shirov" },
      { gm: "Anderssen", displayName: "Adolf Anderssen" },
    ],
    text: { en: { hook: "Which grandmaster do you play like?", clues: ["You attack first", "You keep queens on", "You love a mess"] } },
    post,
  } satisfies Of<"style-match">,
};
