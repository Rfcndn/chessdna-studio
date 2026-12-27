import type { StyleKey } from "./lib/types.ts";

/** The app's palette (lib/theme/app_colors.dart). */
export const color = {
  bg: "#0E1214",
  surface: "#161B1F",
  raised: "#1F272C",
  line: "#2A3339",
  text: "#F2F5F7",
  dim: "#9AA6AE",
  cyan: "#00E5FF",
  pink: "#FF4D8D",
  boardLight: "#E9EDF0",
  boardDark: "#7D8C99",
  lastMove: "#F2C14E",
} as const;

export const styleColor: Record<StyleKey, string> = {
  aggressive: "#FF6E40",
  positional: "#40C4FF",
  defensive: "#64FFDA",
  universal: "#E040FB",
  endgame: "#FFD740",
};

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

/** Reels, Shorts and TikTok draw their own buttons outside this area. */
export const safe = { top: 210, bottom: 1540, side: 72 } as const;

export const END_CARD_FRAMES = 84;
