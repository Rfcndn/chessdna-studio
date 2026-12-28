import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { findGm, gms } from "../src/lib/resolve.ts";
import { MIN_DIFFERENCE, problems } from "../src/lib/rules.ts";
import { samples } from "../src/lib/samples.ts";
import type { Content } from "../src/lib/schema.ts";
import type { Gm } from "../src/lib/types.ts";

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
  pieces: ["N", "R", "Q"],
  gm: "Kasparov",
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

  it("flags an app screen that was already shown", () => {
    const found = problems([validStyleMatch("0001-a"), validStyleMatch("0002-b")], ["en"]);
    assert.deepEqual(found, ["0002-b: the app screen of Kasparov was already shown in 0001-a"]);
  });

  it("flags a grandmaster without an app screen or with another style on it", () => {
    const unknown = problems([{ ...validStyleMatch("0001-a"), gm: "Nobody" }], ["en"]);
    assert.equal(unknown.length, 1);
    assert.match(unknown[0] ?? "", /0001-a: "Nobody" is not in data\/gms.json/);
    const universal = problems([{ ...validStyleMatch("0001-a"), gm: "Magnus Carlsen" }], ["en"]);
    assert.deepEqual(universal, ["0001-a: the app screen of Magnus Carlsen shows defensive, not universal"]);
  });

  it("flags mismatched displayName", () => {
    const dnaPost: Content = { ...validGmDna("0001-dna"), displayName: "Garry Kasparov" };
    const dnaFound = problems([dnaPost], ["en"]);
    assert.equal(dnaFound.length, 1);
    assert.match(dnaFound[0] ?? "", /0001-dna: "Garry Kasparov" does not match "Adams"/);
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

describe("problems of versus posts", () => {
  const { versus } = samples;

  it("accepts a fair comparison", () => assert.deepEqual(problems([versus], ["en"]), []));

  it("flags the same pair in the other order", () => {
    const again: Content = { ...versus, id: "0002-b", gms: [...versus.gms].reverse() };
    assert.deepEqual(problems([versus, again], ["en"]), [`0002-b: Karpov and Kasparov were already compared in ${versus.id}`]);
  });

  it("flags one grandmaster on both sides", () => {
    const found = problems([{ ...versus, gms: [versus.gms[0]!, versus.gms[0]!] }], ["en"]);
    assert.deepEqual(found, [`${versus.id}: both sides are the same grandmaster`]);
  });

  it("flags a trait that is inconsistent for only one of them", () => {
    const found = problems([{ ...versus, traits: [...versus.traits.slice(0, 4), "complexity"] }], ["en"]);
    assert.equal(found.length, 1);
    assert.match(found[0]!, /complexity is not consistent for Kasparov/);
  });

  it("flags a wrong name", () => {
    const found = problems([{ ...versus, gms: [versus.gms[0]!, { gm: "Karpov", displayName: "Bobby Fischer" }] }], ["en"]);
    assert.deepEqual(found, [`${versus.id}: "Bobby Fischer" does not match "Karpov"`]);
  });
});

describe("problems of guess-gm posts", () => {
  const { guessGm } = samples;

  it("accepts a question with one right answer", () => assert.deepEqual(problems([guessGm], ["en"]), []));

  it("flags an answer that is not among the options", () => {
    const options = guessGm.options.map((o) => (o.gm === guessGm.gm ? { gm: "Karpov", displayName: "Anatoly Karpov" } : o));
    assert.ok(problems([{ ...guessGm, options }], ["en"]).includes(`${guessGm.id}: the answer Capablanca is not among the options`));
  });

  it("flags an option that is listed twice", () => {
    const options = [guessGm.options[0]!, guessGm.options[1]!, guessGm.options[0]!];
    assert.deepEqual(problems([{ ...guessGm, options }], ["en"]), [`${guessGm.id}: an option is listed twice`]);
  });

  it("flags an answer that was already asked", () => {
    assert.deepEqual(problems([guessGm, { ...guessGm, id: "0002-b" }], ["en"]), [`0002-b: Capablanca was already the answer in ${guessGm.id}`]);
  });

  it("flags a wrong option the traits do not rule out", () => {
    const answer = findGm(guessGm.gm).traits;
    const apart = (gm: Gm) => Math.max(...guessGm.traits.map((key) => Math.abs(gm.traits[key]! - answer[key]!)));
    const twin = gms.filter((gm) => gm.name !== guessGm.gm).sort((a, b) => apart(a) - apart(b))[0]!;
    assert.ok(apart(twin) < MIN_DIFFERENCE);
    const options = [{ gm: twin.name, displayName: twin.name }, guessGm.options[1]!, guessGm.options[2]!];
    assert.deepEqual(problems([{ ...guessGm, options }], ["en"]), [`${guessGm.id}: ${twin.name} plays too much like Capablanca in these traits`]);
  });
});

describe("problems of feature posts", () => {
  const { feature } = samples;
  const starting = (screen: string, part: string): Content => ({ ...feature, scenes: [{ screen, parts: [part] }, ...feature.scenes.slice(1)] });

  it("accepts screens and parts of the app", () => assert.deepEqual(problems([feature], ["en"]), []));

  it("flags an unknown screen or part", () => {
    assert.match(problems([starting("shop", "price")], ["en"]).join(), /No app screen "shop"/);
    assert.match(problems([starting("home", "price")], ["en"]).join(), /"home" has no part "price"/);
  });

  it("flags a tour that was already shown", () => {
    const found = problems([feature, { ...feature, id: "0002-b" }], ["en"]);
    assert.deepEqual(found, [`0002-b: the same screens were already shown in ${feature.id}`]);
  });
});
