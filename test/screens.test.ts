import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { describe, it } from "node:test";
import { langs } from "../scripts/content.ts";
import { gms } from "../src/lib/resolve.ts";
import { screenFile, screens, styleScreen, type Box } from "../src/lib/screens.ts";

const inside = ([x, y, w, h]: Box) => x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= screens.width && y + h <= screens.height;

describe("app screens", () => {
  it("has one for every grandmaster, with that grandmaster on top", () => {
    for (const gm of gms) {
      const screen = styleScreen(gm.name);
      assert.equal(screen.matches[0]?.name, gm.name);
      assert.equal(screen.matches[0]?.style, gm.style, gm.name);
      assert.equal(screen.rows.length, 3, gm.name);
      assert.ok([screen.card, ...screen.rows].every(inside), gm.name);
    }
  });

  it("shows the grandmaster's own style, except for the rare universal one", () => {
    const other = gms.filter((gm) => styleScreen(gm.name).style !== gm.style);
    assert.deepEqual([...new Set(other.map((gm) => gm.style))], ["universal"]);
  });

  it("has the picture in every language that is published", () => {
    for (const lang of langs) {
      const files = [screens.review.file, ...Object.values(screens.styles).map((s) => s.file)];
      assert.deepEqual(files.filter((file) => !existsSync(`public/${screenFile(file, lang)}`)), []);
    }
    assert.ok(inside(screens.review.verdict));
  });
});
