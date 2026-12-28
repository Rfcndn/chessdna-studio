import { Easing, interpolate, useCurrentFrame } from "remotion";
import { Block } from "../components/Block.tsx";
import { Sound } from "../components/Sound.tsx";
import { Hook, Stage, useRise } from "../components/Stage.tsx";
import { mateIn, placed, puzzlePlies } from "../lib/chess.ts";
import { appScreen, screenFile } from "../lib/screens.ts";
import type { BestMoveProps } from "../lib/resolve.ts";
import { bestMoveTiming } from "../lib/timing.ts";
import { strings } from "../strings.ts";
import { color } from "../theme.ts";
import { Board3D, BoardLights, MOVE_FRAMES, squareAt, type Side } from "../three/Board3D.tsx";
import { mixViews, Studio3D, type View } from "../three/Studio3D.tsx";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const sweep = Easing.bezier(0.6, 0, 0.12, 1);

/** High enough to read the position, low enough to see the pieces stand. */
const THINK: View = { target: [0, 0, 0.78], elevation: 63, azimuth: 0, distance: 25.8, fov: 37 };

/** The direction from which the fewest pieces stand in front of `square`. */
const clearestAngle = (fen: string, square: string, bottom: Side): number => {
  const [hx, hz] = squareAt(square, bottom);
  const others = placed(fen)
    .filter((p) => p.square !== square)
    .map((p) => squareAt(p.square, bottom));
  let best = { angle: 0, cost: Infinity };
  for (let angle = -64; angle <= 64; angle += 4) {
    const a = (angle * Math.PI) / 180;
    let cost = Math.abs(angle) * 0.002 + (Math.abs(angle) < 14 ? 0.15 : 0);
    for (const [x, z] of others) {
      const ahead = (x - hx) * Math.sin(a) + (z - hz) * Math.cos(a);
      const aside = Math.abs((x - hx) * Math.cos(a) - (z - hz) * Math.sin(a));
      if (ahead > 0 && ahead < 7.5) cost += Math.max(0, 1.15 - aside) * (1 + ahead * 0.2);
    }
    if (cost < best.cost) best = { angle, cost };
  }
  return best.angle;
};

export const BestMove: React.FC<BestMoveProps> = ({ lang, hook, puzzle, takeaway, endCard }) => {
  const frame = useCurrentFrame();
  const t = strings[lang];
  const time = bestMoveTiming(puzzle.solution.length);
  const plies = puzzlePlies(puzzle);
  const solver = plies[1]!.color;
  const last = plies.at(-1)!;
  const mate = mateIn(puzzle);
  const king = mate ? placed(last.after).find((p) => p.code === `${solver === "w" ? "b" : "w"}K`)!.square : null;

  // Opens on the piece that is about to move, ends on the final blow.
  const [hx, hz] = squareAt(plies[1]!.from, solver);
  const [ex, ez] = squareAt(king ?? last.to, solver);
  const free = clearestAngle(plies[0]!.before, plies[1]!.from, solver);
  const hero: View = {
    target: [hx, 0.75, hz],
    elevation: 13 + frame * 0.04,
    azimuth: free + (free > 0 ? -1 : 1) * frame * 0.14,
    distance: 7.2,
    fov: 37,
  };
  const finale: View = { target: [ex * 0.64, 0, ez * 0.64 + 0.9], elevation: 40, azimuth: ex > 0 ? -18 : 18, distance: 14.5, fov: 37 };
  const settled = time.plies.at(-1)! + MOVE_FRAMES;
  const down = interpolate(frame, [30, 80], [0, 1], { ...clamp, easing: sweep });
  const close = interpolate(frame, [settled - 10, settled + 34], [0, 1], { ...clamp, easing: sweep });
  const view = mixViews(mixViews(hero, THINK, down), finale, close);

  const asked = useRise(time.thinkFrom - 10);
  const explained = useRise(settled + 12);
  const left = interpolate(frame, [time.thinkFrom, time.solutionAt], [1, 0], clamp);
  const solving = frame >= time.solutionAt;
  // Three moves are large; the five of a mate in 3 still have to fit.
  const movesSize = Math.min(76, 1250 / plies.slice(1).reduce((sum, ply) => sum + ply.san.length, 0));
  const tense = left < 0.4 ? 0.75 + 0.35 * Math.abs(Math.sin(frame * 0.2)) : 1;

  return (
    <Stage endAt={time.endAt} music="riddle" endCard={{ ...endCard, line: t.reviewLine, review: screenFile(appScreen("review").file, lang) }} accent={color.pink} flood={mate ? close : 0}>
      {/* The board fades out where the text stands. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          maskImage: `linear-gradient(180deg, transparent 250px, #000 420px, #000 ${1300 - 170 * close}px, rgb(0 0 0 / ${0.12 * (1 - close)}) ${1450 - 90 * close}px, transparent 1880px)`,
        }}
      >
        <Studio3D view={view} fog={[14 + 10 * down, 24 + 40 * down]}>
          <BoardLights />
          <Board3D
            plies={plies}
            starts={time.plies}
            solutionFrom={1}
            bottom={solver}
            left={solving ? 1 : left}
            rimPower={(solving ? 1.1 : tense) * Math.max(0.25, down)}
            spotlightAt={settled - 2}
            focus={[last.to, ...(king ? [king] : [])]}
            mated={king}
          />
        </Studio3D>
      </div>
      <Hook>{hook}</Hook>

      {!solving && (
        <Block name="question" top={1392} height={148} style={{ opacity: asked, textAlign: "center" }}>
          <div style={{ fontSize: 66, fontWeight: 800, lineHeight: 1.2, letterSpacing: "-0.015em" }}>
            {mate ? t.mateIn(mate) : t.findBest}
          </div>
          <div style={{ fontSize: 42, fontWeight: 500, lineHeight: 1.4, color: color.dim }}>
            {solver === "w" ? t.whiteToMove : t.blackToMove} · {t.rated(puzzle.rating)}
          </div>
        </Block>
      )}

      {solving && (
        <Block
          name="moves"
          top={1392}
          height={100}
          style={{ display: "flex", justifyContent: "center", gap: 30, whiteSpace: "nowrap", opacity: 1 - explained }}
        >
          {plies.slice(1).map((ply, i) => {
            const shown = interpolate(frame, [time.plies[i + 1]!, time.plies[i + 1]! + 8], [0, 1], clamp);
            return (
              <span
                key={i}
                style={{
                  fontSize: movesSize,
                  lineHeight: "100px",
                  fontWeight: i % 2 ? 500 : 850,
                  color: i % 2 ? color.dim : color.cyan,
                  textShadow: i % 2 ? undefined : `0 0 36px ${color.cyan}73`,
                  opacity: shown,
                  scale: String(0.7 + 0.3 * shown),
                }}
              >
                {ply.san}
              </span>
            );
          })}
        </Block>
      )}

      <Block
        name="takeaway"
        top={1380}
        height={150}
        style={{ textAlign: "center", fontSize: 56, lineHeight: 1.25, fontWeight: 700, opacity: explained, textWrap: "balance" }}
      >
        {takeaway}
      </Block>

      {time.plies.map((at) => (
        <Sound key={at} name="move" at={at + MOVE_FRAMES - 3} />
      ))}
      {[90, 60, 30].map((before) => (
        <Sound key={before} name="tick" at={time.solutionAt - before} volume={0.6} />
      ))}
      <Sound name="reveal" at={settled} volume={0.7} />
    </Stage>
  );
};
