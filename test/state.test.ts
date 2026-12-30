import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { pickNext, PLATFORMS, postedWithin, type State } from "../scripts/state.ts";

const done = { status: "done", at: "2026-01-01T00:00:00Z", url: "https://example.com/1" } as const;

describe("pickNext", () => {
  const queue = [{ id: "0001-first" }, { id: "0002-second" }];
  const langs = ["en", "tr"];

  it("picks posts in queue order and language order", () => {
    const state: State = {};
    assert.deepEqual(pickNext(queue, langs, state, PLATFORMS), {
      key: "0001-first.en",
      id: "0001-first",
      lang: "en",
      platforms: ["instagram", "youtube"],
    });

    state["0001-first.en"] = { instagram: done, youtube: done };
    assert.deepEqual(pickNext(queue, langs, state, PLATFORMS), {
      key: "0001-first.tr",
      id: "0001-first",
      lang: "tr",
      platforms: ["instagram", "youtube"],
    });

    state["0001-first.tr"] = { instagram: done, youtube: done };
    assert.deepEqual(pickNext(queue, langs, state, PLATFORMS), {
      key: "0002-second.en",
      id: "0002-second",
      lang: "en",
      platforms: ["instagram", "youtube"],
    });
  });

  it("returns only missing platforms for partially published posts", () => {
    const state: State = {
      "0001-first.en": { instagram: done },
    };
    assert.deepEqual(pickNext(queue, langs, state, PLATFORMS), {
      key: "0001-first.en",
      id: "0001-first",
      lang: "en",
      platforms: ["youtube"],
    });

    state["0001-first.en"] = { youtube: done };
    assert.deepEqual(pickNext(queue, langs, state, PLATFORMS), {
      key: "0001-first.en",
      id: "0001-first",
      lang: "en",
      platforms: ["instagram"],
    });
  });

  it("retries failed entries", () => {
    const state: State = {
      "0001-first.en": {
        instagram: { status: "failed", at: "2026-01-01T00:00:00Z", error: "HTTP 400" },
        youtube: done,
      },
    };
    assert.deepEqual(pickNext(queue, langs, state, PLATFORMS), {
      key: "0001-first.en",
      id: "0001-first",
      lang: "en",
      platforms: ["instagram"],
    });
  });

  it("throws when any entry has status started", () => {
    const state: State = {
      "0001-first.en": { instagram: done, youtube: done },
      "0002-second.tr": { youtube: { status: "started", at: "2026-01-01T01:00:00Z" } },
    };
    assert.throws(
      () => pickNext(queue, langs, state, PLATFORMS),
      /0002-second\.tr on youtube: an upload started at 2026-01-01T01:00:00Z/,
    );
  });

  it("returns null when all posts and languages are done", () => {
    const state: State = {
      "0001-first.en": { instagram: done, youtube: done },
      "0001-first.tr": { instagram: done, youtube: done },
      "0002-second.en": { instagram: done, youtube: done },
      "0002-second.tr": { instagram: done, youtube: done },
    };
    assert.equal(pickNext(queue, langs, state, PLATFORMS), null);
    assert.equal(pickNext([], langs, {}, PLATFORMS), null);
  });
});

describe("postedWithin", () => {
  const now = Date.parse("2026-01-01T02:00:00Z");

  it("sees a post of the same day, not an older one", () => {
    const state: State = { "0001-first.en": { instagram: done } };
    assert.equal(postedWithin(state, 12, now), true);
    assert.equal(postedWithin(state, 12, now + 46 * 3_600_000), false);
    assert.equal(postedWithin({}, 12, now), false);
  });

  it("does not count a refused upload, so a backup run tries again", () => {
    const state: State = {
      "0001-first.en": { instagram: { status: "failed", at: "2026-01-01T01:00:00Z", error: "HTTP 400" } },
    };
    assert.equal(postedWithin(state, 12, now), false);
  });
});
