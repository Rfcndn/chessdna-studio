import { Easing, interpolate, useCurrentFrame } from "remotion";
import { Band } from "../components/Band.tsx";
import { Block } from "../components/Block.tsx";
import { DISPLAY } from "../components/fonts.ts";
import { clamp, useRise } from "../components/motion.ts";
import { Sound } from "../components/Sound.tsx";
import { Stage } from "../components/Stage.tsx";
import { mateIn, placed, puzzlePlies } from "../lib/chess.ts";
import { appScreen, screenFile } from "../lib/screens.ts";
import type { BestMoveProps } from "../lib/resolve.ts";
import { bestMoveTiming } from "../lib/timing.ts";
import { strings } from "../strings.ts";
import { BAND_TOP, BOARD_TOP, color, HEIGHT, SQUARE, WIDTH } from "../theme.ts";
import { Board3D, BoardLights, MOVE_FRAMES, squareAt, type Side } from "../three/Board3D.tsx";
import { mixViews, Studio3D, type View } from "../three/Studio3D.tsx";

const sweep = Easing.bezier(0.6, 0, 0.12, 1);

const SCENE_TOP = BOARD_TOP - 40;

/** High enough to read the position, low enough to see the pieces stand. */
const THINK: View = { target: [0, 0, 0.78], elevation: 63, azimuth: 0, distance: 26.4, fov: 37 };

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
    distance: 6.6,
    fov: 37,
  };
  const finale: View = { target: [ex * 0.64, 0, ez * 0.64 + 0.9], elevation: 40, azimuth: ex > 0 ? -18 : 18, distance: 14.5, fov: 37 };
  const settled = time.plies.at(-1)! + MOVE_FRAMES;
  const down = interpolate(frame, [30, 80], [0, 1], { ...clamp, easing: sweep });
  const close = interpolate(frame, [settled - 10, settled + 34], [0, 1], { ...clamp, easing: sweep });
  const view = mixViews(mixViews(hero, THINK, down), finale, close);

  const asked = useRise(time.thinkFrom - 10, 18);
  const left = interpolate(frame, [time.thinkFrom, time.solutionAt], [1, 0], clamp);
  const solving = frame >= time.solutionAt;
  const moves = plies.slice(1);
  const cell = WIDTH / Math.max(3, moves.length);

  return (
    <Stage hook={hook} endAt={time.endAt} music="riddle" endCard={{ ...endCard, line: t.reviewLine, review: screenFile(appScreen("review").file, lang) }}>
      {/* The cover shows the board down to the edge; later it ends above the strip with the texts. Kings on the last rank reach into the header. */}
      <div style={{ position: "absolute", top: SCENE_TOP, left: 0, right: 0, height: (down < 1 ? HEIGHT : BAND_TOP) - SCENE_TOP, overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -SCENE_TOP, left: 0 }}>
          <Studio3D view={view} fog={[16 + 20 * down, 30 + 60 * down]}>
            <BoardLights />
            <Board3D
              plies={plies}
              starts={time.plies}
              bottom={solver}
              left={solving ? 1 : left}
              running={frame >= time.thinkFrom && !solving}
              spotlightAt={settled - 2}
              focus={[last.to, ...(king ? [king] : [])]}
              mated={king}
            />
          </Studio3D>
        </div>
      </div>

      {!solving && asked > 0 && (
        <div style={{ position: "absolute", top: BAND_TOP, left: 0, width: WIDTH, height: SQUARE, background: color.cream, color: color.ink, translate: `${(asked - 1) * WIDTH}px 0` }}>
          {/* The square shows whose move it is. */}
          <div style={{ position: "absolute", left: 0, width: SQUARE, height: SQUARE, background: color.greenLight }}>
            <div style={{ position: "absolute", inset: 34, borderRadius: "50%", background: solver === "w" ? color.white : "#151a17" }} />
          </div>
          <Block name="question" top={0} height={SQUARE} left={SQUARE + 30} width={WIDTH - SQUARE - 60} style={{ alignContent: "center" }}>
            <div style={{ fontFamily: DISPLAY, fontSize: 72, fontWeight: 900, lineHeight: 1 }}>{mate ? t.mateIn(mate) : t.findBest}</div>
            <div style={{ fontSize: 38, fontWeight: 500, lineHeight: 1.2, color: color.inkSoft }}>
              {solver === "w" ? t.whiteToMove : t.blackToMove} · {t.rated(puzzle.rating)}
            </div>
          </Block>
        </div>
      )}

      {/* The moves in a strip, the last one in yellow, as on the app's review screen. */}
      {solving && (
        <>
          <div style={{ position: "absolute", top: BAND_TOP, left: 0, width: WIDTH, height: SQUARE, background: color.cream }} />
          {moves.map((ply, i) => {
            const at = time.plies[i + 1]!;
            if (frame < at) return null;
            const current = i === moves.length - 1 || frame < time.plies[i + 2]!;
            return (
              <Block
                key={i}
                name={`move ${ply.san}`}
                top={BAND_TOP}
                height={SQUARE}
                left={i * cell}
                width={cell}
                style={{
                  textAlign: "center",
                  lineHeight: `${SQUARE}px`,
                  fontFamily: DISPLAY,
                  fontSize: Math.min(84, (cell * 1.95) / Math.max(5, ply.san.length)),
                  fontWeight: i % 2 ? 600 : 900,
                  whiteSpace: "nowrap",
                  color: i % 2 ? color.inkSoft : color.ink,
                  background: current ? color.yellow : i % 2 ? color.white : color.cream,
                }}
              >
                {ply.san}
              </Block>
            );
          })}
        </>
      )}
      <Band name="takeaway" at={settled + 14}>
        {takeaway}
      </Band>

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
