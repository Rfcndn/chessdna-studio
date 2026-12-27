import { interpolate, useCurrentFrame } from "remotion";
import { Block } from "../components/Block.tsx";
import { Board } from "../components/Board.tsx";
import { Sound } from "../components/Sound.tsx";
import { Hook, Stage, useRise } from "../components/Stage.tsx";
import { mateIn, puzzlePlies } from "../lib/chess.ts";
import type { BestMoveProps } from "../lib/resolve.ts";
import { bestMoveTiming } from "../lib/timing.ts";
import { strings } from "../strings.ts";
import { color } from "../theme.ts";

export const BestMove: React.FC<BestMoveProps> = ({ lang, hook, puzzle, takeaway, endCard }) => {
  const frame = useCurrentFrame();
  const t = strings[lang];
  const time = bestMoveTiming(puzzle.solution.length);
  const plies = puzzlePlies(puzzle);
  const solver = plies[1]!.color;
  const mate = mateIn(puzzle);

  const asked = useRise(time.thinkFrom - 12);
  const explained = useRise(time.solved);
  const left = interpolate(frame, [time.thinkFrom, time.solutionAt], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const solving = frame >= time.solutionAt;

  return (
    <Stage endAt={time.endAt} endCard={endCard}>
      <Hook>{hook}</Hook>
      <Board plies={plies} starts={time.plies} solutionFrom={1} bottom={solver} top={420} left={72} size={936} />

      {!solving && (
        <>
          <div style={{ position: "absolute", top: 1380, left: 72, width: 936, height: 12, borderRadius: 6, background: color.raised, opacity: asked }}>
            <div style={{ width: `${left * 100}%`, height: 12, borderRadius: 6, background: color.cyan }} />
          </div>
          <Block name="question" top={1412} height={124} style={{ opacity: asked }}>
            <div style={{ fontSize: 54, fontWeight: 700, lineHeight: 1.2 }}>
              {solver === "w" ? t.whiteToMove : t.blackToMove}. {mate ? t.mateIn(mate) : t.findBest}.
            </div>
            <div style={{ fontSize: 38, fontWeight: 500, lineHeight: 1.4, color: color.dim }}>{t.rated(puzzle.rating)}</div>
          </Block>
        </>
      )}

      {solving && frame < time.solved && (
        <Block name="moves" top={1390} height={90} style={{ display: "flex", gap: 28, whiteSpace: "nowrap" }}>
          {plies.slice(1).map((ply, i) => (
            <span
              key={i}
              style={{
                fontSize: 58,
                lineHeight: "90px",
                fontWeight: i % 2 ? 500 : 900,
                color: i % 2 ? color.dim : color.cyan,
                opacity: frame >= time.plies[i + 1]! ? 1 : 0,
              }}
            >
              {ply.san}
            </span>
          ))}
        </Block>
      )}

      <Block
        name="takeaway"
        top={1388}
        height={136}
        style={{ fontSize: 50, lineHeight: 1.3, fontWeight: 700, opacity: explained, textWrap: "balance" }}
      >
        {takeaway}
      </Block>

      {time.plies.map((at) => (
        <Sound key={at} name="move" at={at + 6} />
      ))}
      {[90, 60, 30].map((before) => (
        <Sound key={before} name="tick" at={time.solutionAt - before} volume={0.6} />
      ))}
      <Sound name="reveal" at={time.solved - 8} volume={0.7} />
    </Stage>
  );
};
