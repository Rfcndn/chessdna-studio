import { interpolate, useCurrentFrame } from "remotion";
import { AppLayer } from "../components/AppLayer.tsx";
import { Band } from "../components/Band.tsx";
import { Block } from "../components/Block.tsx";
import { DISPLAY } from "../components/fonts.ts";
import { HabitRows } from "../components/HabitRows.tsx";
import { clamp, glide, useRise } from "../components/motion.ts";
import { Sound } from "../components/Sound.tsx";
import { Squares, waveLength } from "../components/Squares.tsx";
import { Stage } from "../components/Stage.tsx";
import type { GuessGmProps } from "../lib/resolve.ts";
import { screenFile } from "../lib/screens.ts";
import { guessGmTiming as time } from "../lib/timing.ts";
import { strings } from "../strings.ts";
import { BAND_TOP, BOARD_BOTTOM, BOARD_TOP, color, SQUARE, WIDTH } from "../theme.ts";
import { AppMatch } from "../three/AppMatch.tsx";
import { Standing } from "../three/Standing.tsx";
import { FLAT, Studio3D, StudioLights } from "../three/Studio3D.tsx";

const OPTIONS_TOP = BOARD_TOP + 4 * SQUARE;

const Option: React.FC<{ index: number; name: string; right: boolean }> = ({ index, name, right }) => {
  const shown = useRise(time.optionsAt + index * 5, 18);
  const told = useRise(time.answerAt, 12);
  const answer = right && told > 0;
  return (
    <div
      style={{
        position: "absolute",
        top: OPTIONS_TOP + index * SQUARE,
        left: 0,
        width: WIDTH,
        height: SQUARE,
        color: color.ink,
        fontFamily: DISPLAY,
        background: answer ? color.yellow : index % 2 ? color.white : color.cream,
        translate: `${(shown - 1) * WIDTH}px 0`,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          width: SQUARE,
          height: SQUARE,
          lineHeight: `${SQUARE}px`,
          textAlign: "center",
          fontSize: 92,
          fontWeight: 900,
          color: color.white,
          background: index % 2 ? color.green : color.greenLight,
        }}
      >
        {"ABC"[index]}
      </div>
      <Block
        name={`option ${index + 1}`}
        top={0}
        height={SQUARE}
        left={SQUARE + 34}
        width={WIDTH - SQUARE - 68}
        style={{ fontSize: 80, lineHeight: `${SQUARE}px`, fontWeight: 800, whiteSpace: "nowrap", opacity: right ? 1 : 1 - 0.65 * told }}
      >
        {name}
      </Block>
    </div>
  );
};

/** Eight squares that go out one by one while the viewer thinks. */
const Countdown: React.FC = () => {
  const frame = useCurrentFrame();
  const left = interpolate(frame, [time.optionsAt + 12, time.answerAt], [8, 0], clamp);
  return (
    <>
      <Squares top={BAND_TOP} rows={1} light={color.green} dark={color.greenLight} />
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} style={{ position: "absolute", top: BAND_TOP, left: i * SQUARE, width: SQUARE, height: SQUARE, background: color.yellow, scale: String(Math.min(1, Math.max(0, (left - i) * 2))) }} />
      ))}
    </>
  );
};

export const GuessGm: React.FC<GuessGmProps> = ({ lang, hook, traits, options, answer, screen, endCard }) => {
  const frame = useCurrentFrame();
  const t = strings[lang];
  // The unknown king leaves the board to the numbers.
  const left = useRise(time.firstRow - 22, 24, glide);
  const covered = useRise(time.appAt + waveLength(7), 1);

  return (
    <Stage hook={hook} endAt={time.endAt} music="riddle" endCard={endCard}>
      {covered < 1 && (
        <>
          <Squares top={BOARD_TOP} rows={8} />
          <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${(1 - left) * 100}% 0 0)` }}>
            {left > 0 && (
              <HabitRows
                rows={traits.map(({ key, value }) => ({ key, label: t.features[key] ?? key, values: [value] }))}
                top={BOARD_TOP}
                size={SQUARE}
                firstAt={time.firstRow}
                step={time.step}
              />
            )}
          </div>
          {left < 1 && (
            <>
              <Studio3D view={FLAT}>
                <StudioLights />
                <Standing type="K" white={false} x={540 + 1100 * left} y={BOARD_BOTTOM - 100} scale={5.1} turn={0.15 * Math.sin(frame * 0.05)} />
              </Studio3D>
              <div
                style={{
                  position: "absolute",
                  top: BOARD_TOP + 5 * SQUARE - 50,
                  left: 440,
                  width: 200,
                  textAlign: "center",
                  color: color.yellow,
                  fontFamily: DISPLAY,
                  fontSize: 270,
                  lineHeight: "270px",
                  fontWeight: 900,
                  translate: `${1100 * left}px 0`,
                }}
              >
                ?
              </div>
            </>
          )}
          {frame >= time.optionsAt && <Countdown />}
          {options.map((name, i) => (
            <Option key={name} index={i} name={name} right={i === answer} />
          ))}
        </>
      )}
      <AppLayer at={time.appAt} line>
        <AppMatch screen={screen} file={screenFile(screen.compare.file, lang)} at={time.appAt + 8} headAt={time.rowAt + 6} />
      </AppLayer>
      <Band name="answer" at={time.rowAt + 12}>
        {t.guessLine}
      </Band>

      {traits.map((trait, i) => (
        <Sound key={trait.key} name="tick" at={time.firstRow + i * time.step} />
      ))}
      {[90, 60, 30].map((before) => (
        <Sound key={before} name="tick" at={time.answerAt - before} volume={0.6} />
      ))}
      <Sound name="reveal" at={time.answerAt} volume={0.7} />
    </Stage>
  );
};
