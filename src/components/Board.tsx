import { Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { capturedSquare, castlingRook, placed, type Ply } from "../lib/chess.ts";
import { color } from "../theme.ts";
import { easeOut } from "./Stage.tsx";

type Props = {
  plies: Ply[];
  /** Start frame of each ply. */
  starts: number[];
  /** Plies from this index on are the solution and are marked in cyan. */
  solutionFrom: number;
  /** Side shown at the bottom. */
  bottom: "w" | "b";
  top: number;
  left: number;
  size: number;
};

const MOVE_FRAMES = 12;

export const Board: React.FC<Props> = ({ plies, starts, solutionFrom, bottom, top, left, size }) => {
  const frame = useCurrentFrame();
  const cell = size / 8;
  const position = (square: string) => {
    const file = square.charCodeAt(0) - 97;
    const rank = Number(square[1]) - 1;
    return bottom === "w" ? { x: file, y: 7 - rank } : { x: 7 - file, y: rank };
  };

  let index = -1;
  while (index + 1 < plies.length && frame >= starts[index + 1]!) index++;
  const ply = index >= 0 ? plies[index]! : null;
  const progress = ply
    ? interpolate(frame - starts[index]!, [0, MOVE_FRAMES], [0, 1], { extrapolateRight: "clamp", easing: easeOut })
    : 0;
  const moving = ply !== null && progress < 1;

  const travel = new Map<string, string>();
  if (ply && moving) {
    travel.set(ply.from, ply.to);
    const rook = castlingRook(ply);
    if (rook) travel.set(rook.from, rook.to);
  }
  const taken = ply && moving ? capturedSquare(ply) : null;
  const fen = ply ? (moving ? ply.before : ply.after) : plies[0]!.before;
  // The travelling piece is drawn last, above the others.
  const pieces = placed(fen).sort((a, b) => Number(travel.has(a.square)) - Number(travel.has(b.square)));

  return (
    <div
      style={{ position: "absolute", top, left, width: size, height: size, borderRadius: 14, overflow: "hidden" }}
    >
      {Array.from({ length: 64 }, (_, i) => {
        const x = i % 8;
        const y = Math.floor(i / 8);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x * cell,
              top: y * cell,
              width: cell,
              height: cell,
              background: (x + y) % 2 ? color.boardDark : color.boardLight,
            }}
          />
        );
      })}
      {ply &&
        [ply.from, ply.to].map((square) => {
          const { x, y } = position(square);
          return (
            <div
              key={square}
              style={{
                position: "absolute",
                left: x * cell,
                top: y * cell,
                width: cell,
                height: cell,
                background: index >= solutionFrom ? color.cyan : color.lastMove,
                opacity: 0.62,
              }}
            />
          );
        })}
      {pieces.map(({ square, code }) => {
        const from = position(square);
        const target = travel.get(square);
        const to = target ? position(target) : from;
        return (
          <Img
            key={square}
            src={staticFile(`pieces/${code}.svg`)}
            style={{
              position: "absolute",
              width: cell,
              height: cell,
              left: (from.x + (to.x - from.x) * progress) * cell,
              top: (from.y + (to.y - from.y) * progress) * cell,
              opacity: square === taken ? 1 - progress : 1,
            }}
          />
        );
      })}
    </div>
  );
};
