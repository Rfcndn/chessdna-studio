import { interpolate, useCurrentFrame } from "remotion";
import { Block } from "../components/Block.tsx";
import { Helix } from "../components/Helix.tsx";
import { Sound } from "../components/Sound.tsx";
import { easeOut, Hook, Stage, useRise } from "../components/Stage.tsx";
import type { GmDnaProps } from "../lib/resolve.ts";
import { gmDnaTiming as time } from "../lib/timing.ts";
import { strings } from "../strings.ts";
import { color, styleColor } from "../theme.ts";

const FIRST_Y = 590;
const ROW = 150;

const Row: React.FC<{ index: number; label: string; value: number }> = ({ index, label, value }) => {
  const frame = useCurrentFrame();
  const at = time.firstRow + index * time.step;
  const p = interpolate(frame, [at, at + 28], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  return (
    <Block name={label} top={FIRST_Y + index * ROW - 62} height={112} left={330} width={678} style={{ opacity: 0.35 + 0.65 * Math.min(1, p * 3) }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", height: 80 }}>
        <span style={{ fontSize: 46, fontWeight: 700, whiteSpace: "nowrap" }}>{label}</span>
        <span style={{ fontSize: 68, fontWeight: 900, fontVariantNumeric: "tabular-nums" }}>{frame < at ? "?" : Math.round(value * p)}</span>
      </div>
      <div style={{ height: 14, borderRadius: 7, background: color.raised }}>
        <div style={{ height: 14, borderRadius: 7, width: `${value * p}%`, background: color.cyan }} />
      </div>
    </Block>
  );
};

export const GmDna: React.FC<GmDnaProps> = ({ lang, hook, name, style, traits, takeaway, endCard }) => {
  const frame = useCurrentFrame();
  const t = strings[lang];
  const intro = useRise(4, 20);
  const styled = useRise(time.styleAt);

  return (
    <Stage endAt={time.endAt} endCard={endCard}>
      <Hook>{hook}</Hook>
      <Block name="name" top={404} height={104} style={{ opacity: intro }}>
        <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.2, color: color.cyan }}>{name}</div>
        <div style={{ fontSize: 32, fontWeight: 500, lineHeight: 1.4, color: color.dim }}>{t.scale}</div>
      </Block>

      <Helix
        x={180}
        top={530}
        height={770}
        radius={88}
        turn={520}
        opacity={0.3 + 0.7 * intro}
        rungs={traits.map((_, i) => {
          const at = time.firstRow + i * time.step;
          return {
            y: FIRST_Y + i * ROW + 25,
            lit: interpolate(frame, [at, at + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          };
        })}
      />
      {traits.map((trait, i) => (
        <Row key={trait.key} index={i} label={t.features[trait.key] ?? trait.key} value={trait.value} />
      ))}

      <Block name="style and takeaway" top={1330} height={206} style={{ opacity: styled }}>
        <div style={{ fontSize: 62, fontWeight: 900, lineHeight: 1.25, color: styleColor[style], letterSpacing: "-0.01em" }}>
          {t.styles[style]}
        </div>
        <div style={{ fontSize: 44, fontWeight: 500, lineHeight: 1.35, textWrap: "balance" }}>{takeaway}</div>
      </Block>

      {traits.map((trait, i) => (
        <Sound key={trait.key} name="tick" at={time.firstRow + i * time.step} />
      ))}
      <Sound name="reveal" at={time.styleAt} volume={0.7} />
    </Stage>
  );
};
