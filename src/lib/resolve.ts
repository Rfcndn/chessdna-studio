import config from "../../config.json" with { type: "json" };
import gmData from "../../data/gms.json" with { type: "json" };
import puzzleData from "../../data/puzzles.json" with { type: "json" };
import type { Content } from "./schema.ts";
import { styleScreen, type StyleScreen } from "./screens.ts";
import type { Gm, Lang, Puzzle, StyleKey } from "./types.ts";

export const gms = gmData.gms as Gm[];
export const puzzles = puzzleData as Puzzle[];

type EndCard = { line: string; action: string };
type Common = { lang: Lang; hook: string; endCard: EndCard };
export type BestMoveProps = Common & { puzzle: Puzzle; takeaway: string };
export type GmDnaProps = Common & {
  name: string;
  style: StyleKey;
  traits: { key: string; value: number }[];
  takeaway: string;
  screen: StyleScreen;
};
export type StyleMatchProps = Common & { clues: string[]; pieces: ("K" | "Q" | "R" | "B" | "N" | "P")[]; screen: StyleScreen };

export type Resolved =
  | { composition: "best-move"; props: BestMoveProps }
  | { composition: "gm-dna"; props: GmDnaProps }
  | { composition: "style-match"; props: StyleMatchProps };

export const findGm = (name: string): Gm => {
  const gm = gms.find((g) => g.name === name);
  if (!gm) throw new Error(`"${name}" is not in data/gms.json`);
  return gm;
};

export const findPuzzle = (id: string): Puzzle => {
  const puzzle = puzzles.find((p) => p.id === id);
  if (!puzzle) throw new Error(`Puzzle ${id} is not in data/puzzles.json`);
  return puzzle;
};

const wording = <T>(text: { en: T; tr?: T | undefined }, lang: Lang): T => {
  const value = text[lang];
  if (!value) throw new Error(`No "${lang}" text`);
  return value;
};

/** Joins a content file with the data it refers to: everything a video needs. */
export const resolve = (content: Content, lang: Lang): Resolved => {
  const stage = config.stage as keyof typeof config.endCard;
  const endCard = config.endCard[stage][lang];

  switch (content.template) {
    case "best-move": {
      const text = wording(content.text, lang);
      return {
        composition: "best-move",
        props: { lang, endCard, ...text, puzzle: findPuzzle(content.puzzleId) },
      };
    }
    case "gm-dna": {
      const gm = findGm(content.gm);
      return {
        composition: "gm-dna",
        props: {
          lang,
          endCard,
          ...wording(content.text, lang),
          name: content.displayName,
          style: gm.style,
          screen: styleScreen(content.gm),
          traits: content.traits.map((key) => {
            const value = gm.traits[key];
            if (value === undefined) throw new Error(`Unknown trait "${key}"`);
            return { key, value };
          }),
        },
      };
    }
    case "style-match":
      return {
        composition: "style-match",
        props: {
          lang,
          endCard,
          ...wording(content.text, lang),
          pieces: content.pieces,
          screen: styleScreen(content.gm),
        },
      };
  }
};
