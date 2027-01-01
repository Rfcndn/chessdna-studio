import { interpolate, useCurrentFrame } from "remotion";
import { BOARD_TOP, color, SQUARE } from "../theme.ts";
import { clamp, easeOut } from "./motion.ts";

type Props = {
  top: number;
  rows: number;
  left?: number;
  cols?: number;
  size?: number;
  light?: string;
  dark?: string;
  /** The top left square is a dark one. */
  darkFirst?: boolean;
};

/** Board squares, flat and without gaps. */
export const Squares: React.FC<Props> = ({ top, rows, left = 0, cols = 8, size = SQUARE, light = color.cream, dark = color.greenLight, darkFirst = false }) => {
  let path = "";
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if ((r + c) % 2 === (darkFirst ? 0 : 1)) path += `M${c * size} ${r * size}h${size}v${size}h${-size}z`;
    }
  }
  return (
    <svg width={cols * size} height={rows * size} style={{ position: "absolute", top, left, background: light }} shapeRendering="crispEdges">
      <path d={path} fill={dark} />
    </svg>
  );
};

/** Frames between a square and the next one, and those a square needs. */
const PACE = 1.1;
const GROW = 9;

/** Frames until the wave has covered `rows` rows. */
export const waveLength = (rows: number, pace = PACE) => Math.ceil((rows + 6) * pace + GROW);

/** The scene change of every video: squares that fill the canvas one after the other, along the diagonal. */
export const Wave: React.FC<Props & { at: number; pace?: number }> = ({ at, pace = PACE, ...board }) => {
  const frame = useCurrentFrame();
  const { top = BOARD_TOP, rows, left = 0, cols = 8, size = SQUARE, light = color.cream, dark = color.greenLight, darkFirst = false } = board;
  if (frame <= at) return null;
  if (frame >= at + waveLength(rows, pace)) return <Squares {...board} />;
  return (
    <>
      {Array.from({ length: rows * cols }, (_, i) => {
        const [r, c] = [Math.floor(i / cols), i % cols];
        const from = at + (r + c) * pace;
        // Full size a little early: the last hundredths would show as thin lines.
        const p = Math.min(1, 1.06 * interpolate(frame, [from, from + GROW], [0, 1], { ...clamp, easing: easeOut }));
        if (p <= 0) return null;
        const side = size * p;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: left + c * size + (size - side) / 2,
              top: top + r * size + (size - side) / 2,
              // One pixel more hides the seams while the sides are fractions.
              width: side + 1,
              height: side + 1,
              background: (r + c) % 2 === (darkFirst ? 0 : 1) ? dark : light,
            }}
          />
        );
      })}
    </>
  );
};
