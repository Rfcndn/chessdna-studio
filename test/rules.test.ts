import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { problems } from "../src/lib/rules.ts";
import type { Content } from "../src/lib/schema.ts";

type Of<T extends Content["template"]> = Extract<Content, { template: T }>;

const enPost = {
  title: "Chess breakdown",
  description: "Short chess study.",
  tags: ["chess", "tactics"],
};

const validBestMove = (id = "0001-best-move"): Of<"best-move"> => ({
  id,
  template: "best-move",
  puzzleId: "EdFIt",
  text: { en: { hook: "Mate in 2 from the endgame", takeaway: "Queen sacrifice forces checkmate." } },
  post: { en: enPost },
});

const validGmDna = (id = "0002-gm-dna"): Of<"gm-dna"> => ({
  id,
  template: "gm-dna",
  gm: "Adams",
  displayName: "Michael Adams",
  traits: ["sharpness", "complexity", "prophylaxis", "center_character", "endgame_transition"],
  text: { en: { hook: "How Michael Adams plays", takeaway: "Calm defensive precision." } },
  post: { en: enPost },
});

const validStyleMatch = (id = "0003-style-match"): Of<"style-match"> => ({
  id,
  template: "style-match",
  style: "aggressive",
  pieces: ["N", "R", "Q"],
  gms: [
    { gm: "Kasparov", displayName: "Garry Kasparov" },
    { gm: "Bronstein", displayName: "David Bronstein" },
    { gm: "Hikaru Nakamura", displayName: "Hikaru Nakamura" },
  ],
  text: {
    en: {
      hook: "Guess the attacking style",
      clues: ["Sacrifices for initiative", "Targets the king", "Loves open files"],
    },
  },
  post: { en: enPost },
});

describe("problems", () => {
  it("returns an empty array for valid content", () => {
    assert.deepEqual(problems([validBestMove(), validGmDna(), validStyleMatch()], ["en"]), []);
  });

  it("flags repeated puzzle", () => {
    const found = problems([validBestMove("0001-a"), validBestMove("0002-b")], ["en"]);
    assert.equal(found.length, 1);
    assert.match(found[0] ?? "", /0002-b: puzzle EdFIt was already used in 0001-a/);
  });

  it("flags repeated grandmaster", () => {
    const found = problems([validGmDna("0001-a"), validGmDna("0002-b")], ["en"]);
    assert.equal(found.length, 1);
    assert.match(found[0] ?? "", /0002-b: Adams already has a video: 0001-a/);
  });

  it("flags inconsistent trait when spread > 25", () => {
    const post: Content = {
      ...validGmDna("0001-carlsen"),
      gm: "Magnus Carlsen",
      displayName: "Magnus Carlsen",
      traits: ["prophylaxis", "center_character", "flank_bias", "bishop_bias", "queen_usage"],
    };
    const found = problems([post], ["en"]);
    assert.equal(found.length, 1);
    assert.match(found[0] ?? "", /0001-carlsen: queen_usage is not consistent for Magnus Carlsen \(spread 49\)/);
  });

  it("flags wrong style in style-match", () => {
    const base = validStyleMatch("0001-style");
    const post: Content = {
      ...base,
      gms: [
        { gm: "Kasparov", displayName: "Garry Kasparov" },
        { gm: "Bronstein", displayName: "David Bronstein" },
        { gm: "Karpov", displayName: "Anatoly Karpov" },
      ],
    };
    const found = problems([post], ["en"]);
    assert.equal(found.length, 1);
    assert.match(found[0] ?? "", /0001-style: Karpov is defensive, not aggressive/);
  });

  it("flags mismatched displayName", () => {
    const dnaPost: Content = { ...validGmDna("0001-dna"), displayName: "Garry Kasparov" };
    const dnaFound = problems([dnaPost], ["en"]);
    assert.equal(dnaFound.length, 1);
    assert.match(dnaFound[0] ?? "", /0001-dna: "Garry Kasparov" does not match "Adams"/);

    const styleBase = validStyleMatch("0002-style");
    const stylePost: Content = {
      ...styleBase,
      gms: [
        { gm: "Kasparov", displayName: "Anatoly Karpov" },
        { gm: "Bronstein", displayName: "David Bronstein" },
        { gm: "Hikaru Nakamura", displayName: "Hikaru Nakamura" },
      ],
    };
    const styleFound = problems([stylePost], ["en"]);
    assert.equal(styleFound.length, 1);
    assert.match(styleFound[0] ?? "", /0002-style: "Anatoly Karpov" does not match "Kasparov"/);
  });

  it("flags missing language text", () => {
    const found = problems([validBestMove("0001-no-tr")], ["en", "tr"]);
    assert.deepEqual(found, ['0001-no-tr: no "tr" text']);

    const base = validBestMove("0002-partial-tr");
    const onlyTextTr: Content = {
      ...base,
      text: { ...base.text, tr: { hook: "Türkçe kanca", takeaway: "Türkçe özet." } },
    };
    assert.deepEqual(problems([onlyTextTr], ["en", "tr"]), ['0002-partial-tr: no "tr" text']);
  });

  it("flags wrong mate in N", () => {
    const base = validBestMove("0001-wrong-mate");
    const wrongNumber: Content = {
      ...base,
      text: { en: { hook: "Find the mate in 3", takeaway: "Look closely." } },
    };
    assert.deepEqual(problems([wrongNumber], ["en"]), [
      "0001-wrong-mate: says mate in 3, the puzzle is not",
    ]);

    const nonMatePuzzle: Content = {
      ...validBestMove("0002-not-mate"),
      puzzleId: "8PYg9",
      text: { en: { hook: "Can you find mate in 2?", takeaway: "Promote to win." } },
    };
    assert.deepEqual(problems([nonMatePuzzle], ["en"]), [
      "0002-not-mate: says mate in 2, the puzzle is not",
    ]);
  });
});
