import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { contentSchema } from "../src/lib/schema.ts";

const makePost = () => ({
  title: "Valid title",
  description: "Valid description",
  tags: ["chess", "tactics"],
});

const makeBestMove = () => ({
  id: "0001-best-move",
  template: "best-move",
  puzzleId: "EdFIt",
  text: { en: { hook: "Short hook", takeaway: "Short takeaway" } },
  post: { en: makePost() },
});

const makeGmDna = () => ({
  id: "0002-gm-dna",
  template: "gm-dna",
  gm: "Adams",
  displayName: "Michael Adams",
  traits: ["sharpness", "complexity", "prophylaxis", "center_character", "endgame_transition"],
  text: { en: { hook: "Short hook", takeaway: "Short takeaway" } },
  post: { en: makePost() },
});

const makeStyleMatch = () => ({
  id: "0003-style-match",
  template: "style-match",
  style: "aggressive",
  pieces: ["N", "R", "Q"],
  gms: [
    { gm: "Kasparov", displayName: "Garry Kasparov" },
    { gm: "Bronstein", displayName: "David Bronstein" },
    { gm: "Hikaru Nakamura", displayName: "Hikaru Nakamura" },
  ],
  text: { en: { hook: "Short hook", clues: ["Clue one", "Clue two", "Clue three"] } },
  post: { en: makePost() },
});

describe("contentSchema", () => {
  it("accepts valid records for all templates", () => {
    assert.equal(contentSchema.safeParse(makeBestMove()).success, true);
    assert.equal(contentSchema.safeParse(makeGmDna()).success, true);
    assert.equal(contentSchema.safeParse(makeStyleMatch()).success, true);
  });

  it("enforces length limits", () => {
    const bm = makeBestMove();
    bm.post.en.title = "a".repeat(80);
    bm.post.en.description = "b".repeat(600);
    bm.text.en.hook = "c".repeat(52);
    bm.text.en.takeaway = "d".repeat(90);
    assert.equal(contentSchema.safeParse(bm).success, true);

    const badTitle = makeBestMove();
    badTitle.post.en.title = "a".repeat(81);
    assert.equal(contentSchema.safeParse(badTitle).success, false);

    const blankTitle = makeBestMove();
    blankTitle.post.en.title = "   ";
    assert.equal(contentSchema.safeParse(blankTitle).success, false);

    const badDesc = makeBestMove();
    badDesc.post.en.description = "b".repeat(601);
    assert.equal(contentSchema.safeParse(badDesc).success, false);

    const badHook = makeBestMove();
    badHook.text.en.hook = "c".repeat(53);
    assert.equal(contentSchema.safeParse(badHook).success, false);

    const badTakeaway = makeBestMove();
    badTakeaway.text.en.takeaway = "d".repeat(91);
    assert.equal(contentSchema.safeParse(badTakeaway).success, false);

    const dnaOk = makeGmDna();
    dnaOk.displayName = "x".repeat(28);
    assert.equal(contentSchema.safeParse(dnaOk).success, true);

    const dnaBadName = makeGmDna();
    dnaBadName.displayName = "x".repeat(29);
    assert.equal(contentSchema.safeParse(dnaBadName).success, false);

    const dnaBadTraits = makeGmDna();
    dnaBadTraits.traits = ["a", "b", "c", "d"];
    assert.equal(contentSchema.safeParse(dnaBadTraits).success, false);

    const smOk = makeStyleMatch();
    smOk.text.en.clues = ["e".repeat(46), "f".repeat(46), "g".repeat(46)];
    assert.equal(contentSchema.safeParse(smOk).success, true);

    const smBadClue = makeStyleMatch();
    smBadClue.text.en.clues = ["e".repeat(47), "f", "g"];
    assert.equal(contentSchema.safeParse(smBadClue).success, false);

    const smBadGmsCount = makeStyleMatch();
    smBadGmsCount.gms = smBadGmsCount.gms.slice(0, 2);
    assert.equal(contentSchema.safeParse(smBadGmsCount).success, false);
  });

  it("lets asterisks colour words of the hook without counting them", () => {
    const marked = makeBestMove();
    marked.text.en.hook = `*${"c".repeat(52)}*`;
    assert.equal(contentSchema.safeParse(marked).success, true);
    marked.text.en.hook = "looks like a *blunder";
    assert.equal(contentSchema.safeParse(marked).success, false);
  });

  it("rejects extra fields at every strict object level", () => {
    assert.equal(contentSchema.safeParse({ ...makeBestMove(), extra: 1 }).success, false);

    const badLang = makeBestMove();
    (badLang.post as Record<string, unknown>).de = makePost();
    assert.equal(contentSchema.safeParse(badLang).success, false);

    const badPostField = makeBestMove();
    (badPostField.post.en as Record<string, unknown>).extra = "nope";
    assert.equal(contentSchema.safeParse(badPostField).success, false);

    const badTextField = makeBestMove();
    (badTextField.text.en as Record<string, unknown>).extra = "nope";
    assert.equal(contentSchema.safeParse(badTextField).success, false);

    const badGmEntry = makeStyleMatch();
    const firstGm = badGmEntry.gms[0];
    if (!firstGm) throw new Error("expected first gm");
    (firstGm as Record<string, unknown>).extra = "nope";
    assert.equal(contentSchema.safeParse(badGmEntry).success, false);
  });

  it("validates id format", () => {
    for (const id of ["0001-a", "9999-mate-in-2"]) {
      assert.equal(contentSchema.safeParse({ ...makeBestMove(), id }).success, true, id);
    }
    for (const id of ["001-short", "00001-long", "0001", "0001-", "0001-Upper", "0001-under_score"]) {
      assert.equal(contentSchema.safeParse({ ...makeBestMove(), id }).success, false, id);
    }
  });

  it("validates tag count and character format", () => {
    const twoTags = makeBestMove();
    twoTags.post.en.tags = ["chess", "satranç2"];
    assert.equal(contentSchema.safeParse(twoTags).success, true);

    const sixTags = makeBestMove();
    sixTags.post.en.tags = ["a1", "b2", "c3", "d4", "e5", "f6"];
    assert.equal(contentSchema.safeParse(sixTags).success, true);

    for (const tags of [["onlyone"], ["a", "b", "c", "d", "e", "f", "g"]]) {
      const badCount = makeBestMove();
      badCount.post.en.tags = tags;
      assert.equal(contentSchema.safeParse(badCount).success, false);
    }

    for (const badTag of ["#chess", "chess dna", "chess-dna", ""]) {
      const invalid = makeBestMove();
      invalid.post.en.tags = ["chess", badTag];
      assert.equal(contentSchema.safeParse(invalid).success, false, badTag);
    }
  });
});
