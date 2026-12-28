/** The tracks made by scripts/make-music.ts. */
export type Track = "flow" | "riddle" | "duel";

/** 100 beats a minute at 30 frames a second. */
export const BEAT_FRAMES = 18;
/** Frame of a track where the last chord falls: after eight bars. */
export const LAST_CHORD = 8 * 4 * BEAT_FRAMES;

/** Where the track starts so that its last chord meets the end card. */
export const musicStart = (endAt: number): { trimBefore: number; from: number } =>
  endAt <= LAST_CHORD ? { trimBefore: LAST_CHORD - endAt, from: 0 } : { trimBefore: 0, from: endAt - LAST_CHORD };
