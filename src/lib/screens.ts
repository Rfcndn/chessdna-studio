import screenData from "../../data/screens.json" with { type: "json" };
import type { Lang, StyleKey } from "./types.ts";

/** x, y, width and height on the phone's screen, in its own units. */
export type Box = [x: number, y: number, width: number, height: number];

/** The style page of an example player who is closest to one grandmaster. */
export type StyleScreen = {
  file: string;
  style: StyleKey;
  matches: { name: string; style: StyleKey; percent: number }[];
  card: Box;
  rows: Box[];
};

type Screens = { width: number; height: number; review: { file: string; verdict: Box }; styles: Record<string, StyleScreen> };
export const screens = screenData as unknown as Screens;

export const styleScreen = (gm: string): StyleScreen => {
  const screen = screens.styles[gm];
  if (!screen) throw new Error(`No app screen for "${gm}" in data/screens.json`);
  return screen;
};

/** Path below public/ */
export const screenFile = (file: string, lang: Lang): string => `app/${file}.${lang}.webp`;
