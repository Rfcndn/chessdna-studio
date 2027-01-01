import { AppLayer } from "../components/AppLayer.tsx";
import { Band } from "../components/Band.tsx";
import { Block } from "../components/Block.tsx";
import { DISPLAY } from "../components/fonts.ts";
import { HabitRows } from "../components/HabitRows.tsx";
import { useRise } from "../components/motion.ts";
import { Sound } from "../components/Sound.tsx";
import { waveLength } from "../components/Squares.tsx";
import { Stage } from "../components/Stage.tsx";
import type { GmDnaProps } from "../lib/resolve.ts";
import { screenFile } from "../lib/screens.ts";
import { gmDnaTiming as time } from "../lib/timing.ts";
import { strings } from "../strings.ts";
import { BAND_TOP, BOARD_TOP, color, SQUARE, WIDTH } from "../theme.ts";
import { AppMatch } from "../three/AppMatch.tsx";

const ROWS_TOP = BOARD_TOP + SQUARE;
/** Five rows fill the space between the name and the closing line. */
const ROW = (BAND_TOP - ROWS_TOP) / 5;

export const GmDna: React.FC<GmDnaProps> = ({ lang, hook, name, screen, traits, takeaway, endCard }) => {
  const t = strings[lang];
  const covered = useRise(time.styleAt + waveLength(7), 1);

  return (
    <Stage hook={hook} endAt={time.endAt} music="flow" endCard={endCard}>
      <div style={{ position: "absolute", top: BOARD_TOP, left: 0, width: WIDTH, height: SQUARE, background: color.greenLight }} />
      <Block name="name" top={BOARD_TOP} height={SQUARE} left={60} width={960} style={{ fontFamily: DISPLAY, fontSize: 84, lineHeight: `${SQUARE}px`, fontWeight: 800, whiteSpace: "nowrap" }}>
        {name}
      </Block>
      {covered < 1 && (
        <HabitRows
          rows={traits.map(({ key, value }) => ({ key, label: t.features[key] ?? key, values: [value] }))}
          top={ROWS_TOP}
          size={ROW}
          firstAt={time.firstRow}
          step={time.step}
        />
      )}
      <div style={{ position: "absolute", top: BAND_TOP, left: 0, width: WIDTH, height: SQUARE, background: color.cream }} />
      <Block name="scale" top={BAND_TOP} height={SQUARE} left={60} width={960} style={{ color: color.inkSoft, fontSize: 44, fontWeight: 500, lineHeight: `${SQUARE}px`, whiteSpace: "nowrap" }}>
        {t.scale}
      </Block>
      <AppLayer at={time.styleAt} line>
        <AppMatch screen={screen} file={screenFile(screen.compare.file, lang)} at={time.styleAt + 8} headAt={time.rowAt + 6} />
      </AppLayer>
      <Band name="takeaway" at={time.rowAt + 14}>
        {takeaway}
      </Band>

      {traits.map((trait, i) => (
        <Sound key={trait.key} name="tick" at={time.firstRow + i * time.step} />
      ))}
      <Sound name="reveal" at={time.rowAt} volume={0.7} />
    </Stage>
  );
};
