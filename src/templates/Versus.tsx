import { Easing, useCurrentFrame } from "remotion";
import { AppLayer } from "../components/AppLayer.tsx";
import { Band } from "../components/Band.tsx";
import { Block } from "../components/Block.tsx";
import { DISPLAY } from "../components/fonts.ts";
import { HabitRows } from "../components/HabitRows.tsx";
import { useRise } from "../components/motion.ts";
import { Sound } from "../components/Sound.tsx";
import { waveLength } from "../components/Squares.tsx";
import { Stage } from "../components/Stage.tsx";
import type { VersusProps } from "../lib/resolve.ts";
import { arrange, appScreen, screenFile, screenPart, screens, type Box } from "../lib/screens.ts";
import { versusTiming as time } from "../lib/timing.ts";
import { strings } from "../strings.ts";
import { BAND_TOP, BOARD_BOTTOM, BOARD_TOP, color, SQUARE, WIDTH } from "../theme.ts";
import { AppPhone } from "../three/AppPhone.tsx";
import { useScreen } from "../three/Phone3D.tsx";
import { Standing } from "../three/Standing.tsx";
import { FLAT, Studio3D, StudioLights } from "../three/Studio3D.tsx";

const HALF = WIDTH / 2;
/** The kings' two squares above the five rows. */
const TILE = 2 * SQUARE;

/** The board with the names of its rows and the words below it. */
const [, boardTop, , boardHeight] = screenPart("friends", "board");
const CARD: Box = [0, boardTop, screens.width, boardHeight + 26];
const PLACE = arrange([CARD], { y: 850, width: 984, height: 640, gap: 0 })[0]!;

const FriendsPhone: React.FC<{ file: string }> = ({ file }) => {
  const frame = useCurrentFrame();
  const texture = useScreen(file);
  const rise = useRise(time.appAt + 8, 32);
  const out = useRise(time.cardAt + 8, 26);
  if (!texture) return null;
  return (
    <AppPhone texture={texture} phone={{ y: 1400, scale: 2.1 }} rise={rise} sway={Math.sin((frame - time.appAt) * 0.035)} cards={[{ box: CARD, out, to: PLACE, dim: 0.3 }]} />
  );
};

export const Versus: React.FC<VersusProps> = ({ lang, hook, names, traits, takeaway, endCard }) => {
  const frame = useCurrentFrame();
  const t = strings[lang];
  // The kings fill the cover, then make room for the numbers.
  const small = useRise(time.firstRow - 28, 30, Easing.inOut(Easing.cubic));
  const between = (large: number, end: number) => large + (end - large) * small;
  const covered = useRise(time.appAt + waveLength(7), 1);
  const tile = between(BOARD_BOTTOM - BOARD_TOP, TILE);

  return (
    <Stage hook={hook} endAt={time.endAt} music="duel" endCard={endCard}>
      {covered < 1 && (
        <>
          {small > 0 && (
            <HabitRows
              rows={traits.map(({ key, values }) => ({ key, label: t.features[key] ?? key, values }))}
              top={BOARD_TOP + TILE}
              size={SQUARE}
              firstAt={time.firstRow}
              step={time.step}
            />
          )}
          {/* Covers the rows and draws back from them. */}
          <div style={{ position: "absolute", top: BOARD_TOP, left: 0, width: WIDTH, height: tile, overflow: "hidden" }}>
            <div style={{ position: "absolute", inset: 0, width: HALF, background: color.greenLight }} />
            <div style={{ position: "absolute", inset: 0, left: HALF, background: color.cream }} />
          </div>
          {names.map((name, side) => (
            <Block
              key={name}
              name={`name ${side + 1}`}
              top={BOARD_TOP}
              height={TILE}
              left={side ? HALF + 24 : 230}
              width={286}
              style={{
                alignContent: "center",
                textAlign: side ? "right" : "left",
                color: side ? color.ink : color.white,
                fontFamily: DISPLAY,
                fontSize: Math.max(...name.split(" ").map((word) => word.length)) > 9 ? 66 : 78,
                lineHeight: 0.98,
                fontWeight: 800,
                opacity: Math.max(0, small * 3 - 2),
              }}
            >
              {name}
            </Block>
          ))}
          <Studio3D view={FLAT}>
            <StudioLights />
            {[0, 1].map((side) => (
              <Standing
                key={side}
                type="K"
                white={side === 0}
                x={side ? between(HALF * 1.5, WIDTH - 125) : between(HALF / 2, 125)}
                y={between(BOARD_BOTTOM - 120, BOARD_TOP + TILE - 34)}
                scale={between(4.9, 1.24)}
                turn={(side ? -1 : 1) * 0.15 * Math.sin(frame * 0.05)}
              />
            ))}
          </Studio3D>
          <div
            style={{
              position: "absolute",
              top: BOARD_TOP + 3 * SQUARE,
              left: 3.5 * SQUARE,
              width: SQUARE,
              height: SQUARE,
              lineHeight: `${SQUARE - 8}px`,
              textAlign: "center",
              background: color.yellow,
              color: color.ink,
              fontFamily: DISPLAY,
              fontSize: 100,
              fontWeight: 900,
              scale: String(Math.max(0, 1 - small * 2)),
            }}
          >
            vs
          </div>
        </>
      )}
      {frame >= time.takeawayAt && <div style={{ position: "absolute", top: BAND_TOP, left: 0, width: WIDTH, height: SQUARE, background: color.green }} />}
      <AppLayer at={time.appAt} line>
        <FriendsPhone file={screenFile(appScreen("friends").file, lang)} />
      </AppLayer>
      <Band name="takeaway" at={time.takeawayAt}>
        {takeaway}
      </Band>
      <Band name="invitation" at={time.cardAt + 8}>
        {t.compareLine}
      </Band>

      {traits.map((trait, i) => (
        <Sound key={trait.key} name="tick" at={time.firstRow + i * time.step} />
      ))}
      <Sound name="reveal" at={time.cardAt} volume={0.7} />
    </Stage>
  );
};
