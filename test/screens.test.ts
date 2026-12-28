import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { describe, it } from "node:test";
import { langs } from "../scripts/content.ts";
import { gms } from "../src/lib/resolve.ts";
import { arrange, screenFile, screenPart, screens, styleScreen, type Box } from "../src/lib/screens.ts";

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
      const files = [...Object.values(screens.screens), ...Object.values(screens.styles)].map((s) => s.file);
      assert.deepEqual(files.filter((file) => !existsSync(`public/${screenFile(file, lang)}`)), []);
    }
  });

  it("knows where the cards of every screen are", () => {
    for (const [name, { parts }] of Object.entries(screens.screens)) {
      assert.ok(Object.keys(parts).length > 0, name);
      assert.ok(Object.values(parts).every(inside), name);
    }
  });
});

describe("arrange", () => {
  const area = { y: 900, width: 936, height: 880, gap: 16 };
  const cards = (screen: string, ...parts: string[]) => parts.map((part) => screenPart(screen, part));

  it("puts narrow cards side by side and others below each other, inside the area", () => {
    for (const [boxes, along] of [
      [cards("home", "lichess", "chesscom"), "x"],
      [cards("games", "game1", "game2", "game3"), "y"],
      [cards("friends", "radar"), "y"],
    ] as const) {
      const placed = arrange(boxes, area).map(({ x, y, scale }, i) => ({ x, y, w: boxes[i]![2] * scale, h: boxes[i]![3] * scale }));
      for (const { x, y, w, h } of placed) {
        assert.ok(Math.abs(x - 540) + w / 2 <= area.width / 2 + 0.01);
        assert.ok(Math.abs(y - area.y) + h / 2 <= area.height / 2 + 0.01);
      }
      placed.slice(1).forEach((card, i) => {
        const size = along === "x" ? "w" : "h";
        const free = card[along] - card[size] / 2 - (placed[i]![along] + placed[i]![size] / 2);
        assert.ok(Math.abs(free - area.gap) < 0.01);
      });
    }
  });
});
