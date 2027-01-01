/** The app's palette (lib/theme/app_colors.dart): a tournament hall. */
export const color = {
  green: "#17402F",
  /** Dark and light squares. */
  greenLight: "#3F7A56",
  cream: "#EEF1E1",
  /** A light square that stays in the background. */
  creamDark: "#DDE5CD",
  white: "#FFFFFF",
  ink: "#10261C",
  inkSoft: "#465A4E",
  /** Only for what matters right now: the last move, the newest number, the answer. */
  yellow: "#FFD23F",
  /** Only for a loss, a mistake or a mated king. */
  red: "#B93420",
} as const;

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

/** Side of a board square: eight of them fill the width. */
export const SQUARE = WIDTH / 8;

/**
 * Every video has the same three parts: a green header with the hook, a board
 * of eight by eight squares, and a green foot where the platforms draw their
 * own texts. The last row of the board is the place of the closing line.
 */
export const BOARD_TOP = 475;
export const BAND_TOP = BOARD_TOP + 7 * SQUARE;
export const BOARD_BOTTOM = BOARD_TOP + 8 * SQUARE;

export const END_CARD_FRAMES = 84;
