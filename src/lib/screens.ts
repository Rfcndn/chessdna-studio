import screenData from "../../data/screens.json" with { type: "json" };
import type { Lang, StyleKey } from "./types.ts";

/** x, y, width and height on the phone's screen, in its own units. */
export type Box = [x: number, y: number, width: number, height: number];

/** The style page of an example player who is closest to one grandmaster. */
export type StyleScreen = {
  file: string;
  style: StyleKey;
  matches: { name: string; style: StyleKey; percent: number }[];
  /** The band with the name of the style, and the board below it. */
  title: Box;
  board: Box;
  /** The page next to that grandmaster; its head shows both names and the similarity. */
  compare: { file: string; head: Box };
};

/** Any other screen, with the places of its cards. */
export type AppScreen = { file: string; parts: Record<string, Box> };

type Screens = { width: number; height: number; screens: Record<string, AppScreen>; styles: Record<string, StyleScreen> };
export const screens = screenData as unknown as Screens;

export const styleScreen = (gm: string): StyleScreen => {
  const screen = screens.styles[gm];
  if (!screen) throw new Error(`No app screen for "${gm}" in data/screens.json`);
  return screen;
};

export const appScreen = (name: string): AppScreen => {
  const screen = screens.screens[name];
  if (!screen) throw new Error(`No app screen "${name}" in data/screens.json`);
  return screen;
};

export const screenPart = (name: string, part: string): Box => {
  const box = appScreen(name).parts[part];
  if (!box) throw new Error(`The app screen "${name}" has no part "${part}"`);
  return box;
};

/** Path below public/ */
export const screenFile = (file: string, lang: Lang): string => `app/${file}.${lang}.webp`;

/** Largest neat arrangement of cards around a centre: narrow ones side by side, others in a column. */
export const arrange = (boxes: Box[], area: { y: number; width: number; height: number; gap: number }): { x: number; y: number; scale: number }[] => {
  const { gap } = area;
  const sideBySide = boxes.length > 1 && boxes.every(([, , w]) => w < screens.width / 2);
  const along = sideBySide ? 2 : 3;
  const total = boxes.reduce((sum, box) => sum + box[along]!, 0);
  const room = (sideBySide ? area.width : area.height) - gap * (boxes.length - 1);
  const across = Math.max(...boxes.map((box) => box[sideBySide ? 3 : 2]!));
  const scale = Math.min(room / total, (sideBySide ? area.height : area.width) / across);
  let at = -(total * scale + gap * (boxes.length - 1)) / 2;
  return boxes.map((box) => {
    const size = box[along]! * scale;
    const centre = at + size / 2;
    at += size + gap;
    return sideBySide ? { x: 540 + centre, y: area.y, scale } : { x: 540, y: area.y + centre, scale };
  });
};
