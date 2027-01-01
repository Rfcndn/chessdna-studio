import { Easing, interpolate, useCurrentFrame } from "remotion";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
/** How a piece is pushed over the board. */
export const glide = Easing.bezier(0.45, 0, 0.15, 1);

/** 0 → 1 over `length` frames from `at`. */
export const useRise = (at: number, length = 16, easing: (t: number) => number = easeOut): number =>
  interpolate(useCurrentFrame(), [at, at + length], [0, 1], { ...clamp, easing });
