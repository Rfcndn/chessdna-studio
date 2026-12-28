import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { LAST_CHORD, musicStart } from "../src/lib/music.ts";
import { bestMoveTiming, featureTiming, gmDnaTiming, guessGmTiming, styleMatchTiming, versusTiming } from "../src/lib/timing.ts";
import { puzzles } from "../src/lib/resolve.ts";

describe("music", () => {
  it("starts with the video and meets the end card with its last chord", () => {
    const longest = Math.max(...puzzles.map((p) => p.solution.length));
    for (const { endAt } of [bestMoveTiming(1), bestMoveTiming(longest), gmDnaTiming, styleMatchTiming, versusTiming, guessGmTiming, featureTiming]) {
      assert.deepEqual(musicStart(endAt), { from: 0, trimBefore: LAST_CHORD - endAt });
      assert.ok(endAt <= LAST_CHORD);
    }
  });

  it("starts later in a video that is longer than the build-up", () => {
    assert.deepEqual(musicStart(LAST_CHORD + 40), { from: 40, trimBefore: 0 });
  });
});
