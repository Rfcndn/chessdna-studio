import { interpolate, useCurrentFrame } from "remotion";
import { AppLayer } from "../components/AppLayer.tsx";
import { Block } from "../components/Block.tsx";
import { SoftHelix } from "../components/SoftHelix.tsx";
import { Sound } from "../components/Sound.tsx";
import { Hook, Stage, useRise } from "../components/Stage.tsx";
import { TraitRow } from "../components/TraitRow.tsx";
import type { GuessGmProps } from "../lib/resolve.ts";
import { screenFile } from "../lib/screens.ts";
import { guessGmTiming as time } from "../lib/timing.ts";
import { strings } from "../strings.ts";
import { color, styleColor } from "../theme.ts";
import { AppMatch } from "../three/AppMatch.tsx";
import { FLAT, HelixLights } from "../three/Helix3D.tsx";
import { Statue } from "../three/Statue.tsx";
import { Studio3D } from "../three/Studio3D.tsx";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const FIRST_Y = 552;
const ROW = 142;
const FIRST_OPTION = 1106;
const OPTION = 144;

const Option: React.FC<{ index: number; name: string; right: boolean }> = ({ index, name, right }) => {
  const shown = useRise(time.optionsAt + index * 5);
  const told = useRise(time.answerAt, 12);
  return (
    <Block
      name={`option ${index + 1}`}
      top={FIRST_OPTION + index * OPTION}
      height={122}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 34,
        boxSizing: "border-box",
        padding: "0 40px",
        borderRadius: 34,
        border: `3px solid ${right && told > 0 ? color.cyan : "#ffffff2e"}`,
        background: right ? `color-mix(in srgb, ${color.cyan} ${told * 100}%, #161b1fe6)` : "#161b1fe6",
        color: right && told > 0.5 ? "#041014" : color.text,
        boxShadow: right ? `0 0 ${70 * told}px ${color.cyan}88` : undefined,
        fontSize: 56,
        fontWeight: 750,
        letterSpacing: "-0.015em",
        whiteSpace: "nowrap",
        opacity: shown * (right ? 1 : 1 - 0.7 * told),
        translate: `0 ${(1 - shown) * 40}px`,
        scale: String(right ? 1 + 0.03 * told : 1 - 0.03 * told),
      }}
    >
      <span style={{ fontWeight: 850, color: right && told > 0.5 ? "#041014" : color.cyan }}>{"ABC"[index]}</span>
      <span>{name}</span>
    </Block>
  );
};

export const GuessGm: React.FC<GuessGmProps> = ({ lang, hook, traits, options, answer, style, screen, endCard }) => {
  const frame = useCurrentFrame();
  const t = strings[lang];
  const reading = useRise(time.firstRow - 16, 30);
  const told = useRise(time.answerAt, 20);
  const gone = useRise(time.appAt, 18);
  const named = useRise(time.rowAt + 10);
  const left = interpolate(frame, [time.optionsAt + 12, time.answerAt], [1, 0], clamp);
  const accent = styleColor[style];

  return (
    <Stage endAt={time.endAt} music="riddle" endCard={endCard} accent={accent} flood={told}>
      <SoftHelix back={0.5 + 0.5 * reading} />
      <div style={{ position: "absolute", inset: 0, opacity: 1 - gone, translate: `0 ${-90 * gone}px` }}>
        {gone < 1 && (
          <Studio3D view={FLAT} reflections={0.9}>
            <HelixLights />
            <Statue type="K" x={196} y={984} scale={2.55} tint="#fff1d8" glow={told > 0 ? accent : color.cyan} lit={told} ring={told > 0 ? 1 : left} />
          </Studio3D>
        )}
        <div
          style={{ position: "absolute", top: 640, left: 72, width: 248, textAlign: "center", fontSize: 230, lineHeight: "230px", fontWeight: 900, color: color.cyan, textShadow: `0 0 70px ${color.cyan}`, opacity: 1 - told }}
        >
          ?
        </div>
        {traits.map((trait, i) => (
          <TraitRow key={trait.key} y={FIRST_Y + i * ROW} at={time.firstRow + i * time.step} step={time.step} label={t.features[trait.key] ?? trait.key} value={trait.value} />
        ))}
        {options.map((name, i) => (
          <Option key={name} index={i} name={name} right={i === answer} />
        ))}
      </div>
      {gone > 0 && (
        <AppLayer top={430} line>
          <AppMatch screen={screen} file={screenFile(screen.file, lang)} at={time.appAt} rowAt={time.rowAt} />
        </AppLayer>
      )}
      <Block
        name="answer"
        top={1408}
        height={132}
        style={{ textAlign: "center", fontSize: 54, lineHeight: 1.2, fontWeight: 750, textWrap: "balance", opacity: named, translate: `0 ${(1 - named) * 40}px` }}
      >
        {t.guessLine}
      </Block>
      <Hook>{hook}</Hook>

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
