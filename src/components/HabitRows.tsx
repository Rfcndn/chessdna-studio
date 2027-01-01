import { interpolate, useCurrentFrame } from "remotion";
import { color, SQUARE, WIDTH } from "../theme.ts";
import { fit, Standing } from "../three/Standing.tsx";
import { FLAT, Studio3D, StudioLights } from "../three/Studio3D.tsx";
import type { PieceType } from "../three/pieces.ts";
import { Block } from "./Block.tsx";
import { DISPLAY } from "./fonts.ts";
import { clamp, glide } from "./motion.ts";
import { Squares } from "./Squares.tsx";

/** Habits that are about one piece show it; the others move a pawn, as in the app. */
const PIECES: Record<string, PieceType> = {
  bishop_bias: "B",
  bishop_style: "B",
  queen_usage: "Q",
  knight_outposts: "N",
  rook_style: "R",
  endgame_transition: "K",
};
export const pieceOf = (trait: string): PieceType => PIECES[trait] ?? "P";

const COLS = 4;
/** Frames a piece needs to its square. */
export const PUSH = 24;

type Row = {
  key: string;
  label: string;
  /** One number, or those of White and Black. */
  values: number[];
};

type Props = {
  rows: Row[];
  top: number;
  /** Height of a row and side of a square. */
  size: number;
  /** Start of the first row, and frames between two rows. */
  firstAt: number;
  step: number;
};

/** Left edges of two pieces must not hide each other. */
const apart = (places: number[], gap: number): number[] => {
  const [a, b] = places as [number, number?];
  if (b === undefined || Math.abs(a - b) >= gap) return places;
  const middle = Math.min(Math.max((a + b) / 2, gap / 2), 1e6);
  return a <= b ? [middle - gap / 2, middle + gap / 2] : [middle + gap / 2, middle - gap / 2];
};

/** Measured habits as rows of a board: the further right a piece is pushed, the stronger the habit. */
export const HabitRows: React.FC<Props> = ({ rows, top, size, firstAt, step }) => {
  const frame = useCurrentFrame();
  const duel = rows[0]!.values.length > 1;
  const number = duel ? SQUARE : Math.max(SQUARE, size * 0.98);
  /** With two numbers the second one stands right of the board. */
  const board = { left: WIDTH - COLS * size - (duel ? SQUARE : 0), width: COLS * size };
  const pushed = rows.map((_, i) => interpolate(frame, [firstAt + i * step, firstAt + i * step + PUSH], [0, 1], { ...clamp, easing: glide }));
  const newest = Math.min(rows.length - 1, Math.floor((frame - firstAt) / step));

  const numberCell = (row: Row, i: number, side: number) => {
    const value = row.values[side]!;
    const p = pushed[i]!;
    const wins = !duel || value > row.values[1 - side]!;
    const fresh = duel && wins && i === newest && p > 0.6;
    const black = side === 1;
    return (
      <div
        key={side}
        style={{
          position: "absolute",
          top: 0,
          left: black ? WIDTH - SQUARE : 0,
          width: number,
          height: size,
          lineHeight: `${size}px`,
          textAlign: "center",
          fontFamily: DISPLAY,
          fontSize: size * (duel ? 0.64 : 0.74),
          fontWeight: 900,
          background: fresh ? color.yellow : black ? color.green : undefined,
          color: black && !fresh ? color.white : color.ink,
        }}
      >
        <span style={{ opacity: wins ? 1 : 1 - 0.55 * p }}>{frame < firstAt + i * step ? "?" : Math.round(value * p)}</span>
      </div>
    );
  };

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {rows.map((row, i) => (
        <div key={row.key} style={{ position: "absolute", top: top + i * size, left: 0, width: WIDTH, height: size, background: i % 2 ? color.cream : color.white, color: color.ink }}>
          {row.values.map((_, side) => numberCell(row, i, side))}
          <Block
            name={row.label}
            top={0}
            height={size}
            left={number + 10}
            width={board.left - number - 20}
            style={{ alignContent: "center", fontFamily: DISPLAY, fontSize: Math.min(row.label.length > 18 ? 48 : 56, size * (duel ? 0.37 : 0.4)), lineHeight: 0.98, fontWeight: 750, opacity: pushed[i]! > 0 || i === newest + 1 ? 1 : 0.55 }}
          >
            {row.label}
          </Block>
        </div>
      ))}
      <Squares top={top} left={board.left} cols={COLS} rows={rows.length} size={size} darkFirst />
      {rows.map((row, i) => {
        // The square a piece has just reached, like the last move on a board.
        const shown = i === newest ? interpolate(pushed[i]!, [0.6, 0.9], [0, 1], clamp) : 0;
        if (duel || shown <= 0) return null;
        const col = Math.min(COLS - 1, Math.floor((row.values[0]! / 100) * COLS));
        return <div key={row.key} style={{ position: "absolute", left: board.left + col * size, top: top + i * size, width: size, height: size, background: color.yellow, opacity: shown }} />;
      })}
      <Studio3D view={FLAT}>
        <StudioLights />
        {rows.map((row, i) => {
          const edge = size * 0.36;
          const places = apart(
            row.values.map((value) => Math.min(board.width - edge, Math.max(edge, (value / 100) * board.width))),
            size * 0.5,
          );
          return places.map((place, side) => (
            <Standing
              key={`${row.key}${side}`}
              type={pieceOf(row.key)}
              // The app shows the player as White and grandmasters as Black.
              white={duel && side === 0}
              x={board.left + edge + (place - edge) * pushed[i]! + (duel ? (side ? 0.22 : -0.22) * size * (1 - pushed[i]!) : 0)}
              y={top + (i + 0.87) * size}
              scale={fit(pieceOf(row.key), size)}
              turn={0}
            />
          ));
        })}
      </Studio3D>
    </div>
  );
};
