import { Easing, useCurrentFrame } from "remotion";
import { AppLayer } from "../components/AppLayer.tsx";
import { Block } from "../components/Block.tsx";
import { DISPLAY } from "../components/fonts.ts";
import { useRise } from "../components/motion.ts";
import { Sound } from "../components/Sound.tsx";
import { Squares, waveLength } from "../components/Squares.tsx";
import { Stage } from "../components/Stage.tsx";
import type { StyleMatchProps } from "../lib/resolve.ts";
import { screenFile, type StyleScreen } from "../lib/screens.ts";
import { styleMatchTiming as time } from "../lib/timing.ts";
import { BOARD_TOP, color, WIDTH } from "../theme.ts";
import { AppPhone } from "../three/AppPhone.tsx";
import { useScreen } from "../three/Phone3D.tsx";
import type { PieceType } from "../three/pieces.ts";
import { fit, Standing } from "../three/Standing.tsx";
import { FLAT, Studio3D, StudioLights } from "../three/Studio3D.tsx";

/** Three clues share the board: nine large squares. */
const SIDE = WIDTH / 3;
const inOut = Easing.inOut(Easing.cubic);

/** Stands in the middle row on the cover, then takes its place next to its clue. */
const Figure: React.FC<{ index: number; type: PieceType }> = ({ index, type }) => {
  const frame = useCurrentFrame();
  const placed = useRise(time.firstClue - 30 + index * 4, 24, inOut);
  const said = useRise(time.firstClue + index * time.step, 20);
  const x = SIDE / 2 + index * SIDE * (1 - placed);
  const y = BOARD_TOP + SIDE * (1.89 + (index - 1) * placed);
  return (
    <Standing
      type={type}
      white
      x={x}
      y={y - 46 * Math.sin(Math.PI * said)}
      scale={fit(type, SIDE) * (1 + 0.14 * (1 - placed))}
      turn={0.12 * Math.sin(frame * 0.05 + index)}
      z={placed > 0 && placed < 1 ? index * 1.5 : 0}
    />
  );
};

const Clue: React.FC<{ index: number; children: string }> = ({ index, children }) => {
  const p = useRise(time.firstClue + index * time.step, 20);
  if (p <= 0) return null;
  const top = BOARD_TOP + index * SIDE;
  return (
    <div style={{ position: "absolute", top, left: SIDE, width: 2 * SIDE, height: SIDE, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: index % 2 ? color.cream : color.white, translate: `${(p - 1) * 2 * SIDE}px 0` }}>
        <Block
          name={`clue ${index + 1}`}
          top={20}
          height={SIDE - 40}
          left={48}
          width={2 * SIDE - 84}
          style={{ alignContent: "center", color: color.ink, fontFamily: DISPLAY, fontSize: children.length > 36 ? 88 : 100, lineHeight: 1, fontWeight: 800, textWrap: "balance" }}
        >
          {children}
        </Block>
      </div>
    </div>
  );
};

const CARD_SCALE = 2.74;

/** The playstyle comes out of the app first, then the closest grandmaster. */
const AppReveal: React.FC<{ screen: StyleScreen; file: string; compareFile: string }> = ({ screen, file, compareFile }) => {
  const frame = useCurrentFrame();
  const texture = useScreen(file);
  const compare = useScreen(compareFile);
  const rise = useRise(time.revealAt + 8, 32);
  const title = useRise(time.cardAt + 6, 24);
  const opened = useRise(time.namesAt + 6, 8);
  const head = useRise(time.namesAt + 16, 26);
  if (!texture || !compare) return null;
  const top = BOARD_TOP + 46;
  const titleHeight = screen.title[3] * CARD_SCALE;
  const headHeight = screen.compare.head[3] * CARD_SCALE;
  return (
    <AppPhone
      texture={texture}
      next={{ screen: compare, shown: opened }}
      phone={{ y: 1400, scale: 2.1 }}
      rise={rise}
      sway={Math.sin((frame - time.revealAt) * 0.035)}
      cards={[
        { box: screen.title, out: title, to: { y: top + titleHeight / 2, scale: CARD_SCALE }, dim: 0.2 },
        { box: screen.compare.head, texture: compare, out: head, to: { y: top + titleHeight + 36 + headHeight / 2, scale: CARD_SCALE }, dim: 0.3 },
      ]}
    />
  );
};

export const StyleMatch: React.FC<StyleMatchProps> = ({ lang, hook, clues, pieces, screen, endCard }) => {
  const covered = useRise(time.revealAt + waveLength(11), 1);
  return (
    <Stage hook={hook} endAt={time.endAt} music="flow" endCard={endCard}>
      {covered < 1 && (
        <>
          <Squares top={BOARD_TOP} cols={3} rows={3} size={SIDE} light={color.greenLight} dark={color.green} />
          {clues.map((clue, i) => (
            <Clue key={clue} index={i}>
              {clue}
            </Clue>
          ))}
          <Studio3D view={FLAT}>
            <StudioLights />
            {pieces.map((piece, i) => (
              <Figure key={i} index={i} type={piece} />
            ))}
          </Studio3D>
        </>
      )}
      <AppLayer at={time.revealAt}>
        <AppReveal screen={screen} file={screenFile(screen.file, lang)} compareFile={screenFile(screen.compare.file, lang)} />
      </AppLayer>

      {clues.map((clue, i) => (
        <Sound key={clue} name="tick" at={time.firstClue + i * time.step} />
      ))}
      <Sound name="tick" at={time.cardAt + 6} />
      <Sound name="reveal" at={time.namesAt + 10} volume={0.7} />
    </Stage>
  );
};
