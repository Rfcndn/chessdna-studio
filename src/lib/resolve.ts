import config from "../../config.json" with { type: "json" };
import gmData from "../../data/gms.json" with { type: "json" };
import puzzleData from "../../data/puzzles.json" with { type: "json" };
import type { Content } from "./schema.ts";
import { appScreen, screenPart, styleScreen, type Box, type StyleScreen } from "./screens.ts";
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

export type VersusProps = Common & { names: string[]; traits: { key: string; values: [number, number] }[]; takeaway: string };
export type GuessGmProps = Common & {
  traits: { key: string; value: number }[];
  options: string[];
  /** Index of the right option. */
  answer: number;
  style: StyleKey;
  screen: StyleScreen;
};
export type FeatureProps = Common & { lines: string[]; scenes: { file: string; boxes: Box[] }[] };

export type Resolved =
  | { composition: "best-move"; props: BestMoveProps }
  | { composition: "gm-dna"; props: GmDnaProps }
  | { composition: "style-match"; props: StyleMatchProps }
  | { composition: "versus"; props: VersusProps }
  | { composition: "guess-gm"; props: GuessGmProps }
  | { composition: "feature"; props: FeatureProps };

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

const traitOf = (gm: Gm, key: string): number => {
  const value = gm.traits[key];
  if (value === undefined) throw new Error(`Unknown trait "${key}"`);
  return value;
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
          traits: content.traits.map((key) => ({ key, value: traitOf(gm, key) })),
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
    case "versus": {
      const [left, right] = content.gms.map(({ gm }) => findGm(gm)) as [Gm, Gm];
      return {
        composition: "versus",
        props: {
          lang,
          endCard,
          ...wording(content.text, lang),
          names: content.gms.map((g) => g.displayName),
          traits: content.traits.map((key) => ({ key, values: [traitOf(left, key), traitOf(right, key)] })),
        },
      };
    }
    case "guess-gm": {
      const gm = findGm(content.gm);
      return {
        composition: "guess-gm",
        props: {
          lang,
          endCard,
          ...wording(content.text, lang),
          style: gm.style,
          screen: styleScreen(content.gm),
          traits: content.traits.map((key) => ({ key, value: traitOf(gm, key) })),
          options: content.options.map((o) => o.displayName),
          answer: content.options.findIndex((o) => o.gm === content.gm),
        },
      };
    }
    case "feature":
      return {
        composition: "feature",
        props: {
          lang,
          endCard,
          ...wording(content.text, lang),
          scenes: content.scenes.map(({ screen, parts }) => ({ file: appScreen(screen).file, boxes: parts.map((part) => screenPart(screen, part)) })),
        },
      };
  }
};
