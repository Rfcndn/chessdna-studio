import { interpolate, useCurrentFrame } from "remotion";
import { AppLayer } from "../components/AppLayer.tsx";
import { Block } from "../components/Block.tsx";
import { Sound } from "../components/Sound.tsx";
import { Hook, Stage, useRise } from "../components/Stage.tsx";
import { TraitRow } from "../components/TraitRow.tsx";
import type { GmDnaProps } from "../lib/resolve.ts";
import { screenFile } from "../lib/screens.ts";
import { gmDnaTiming as time } from "../lib/timing.ts";
import { strings } from "../strings.ts";
import { color, styleColor } from "../theme.ts";
import { AppMatch } from "../three/AppMatch.tsx";
import { FLAT, Helix3D, HelixLights } from "../three/Helix3D.tsx";
import { Studio3D } from "../three/Studio3D.tsx";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** Height of the first bar; its rung of the helix sits at the same height. */
const FIRST_Y = 672;
const ROW = 146;

export const GmDna: React.FC<GmDnaProps> = ({ lang, hook, name, style, screen, traits, takeaway, endCard }) => {
  const frame = useCurrentFrame();
  const t = strings[lang];
  const styled = useRise(time.styleAt);
  const summed = useRise(time.rowAt + 12);
  const accent = styleColor[style];
  // The numbers make room for the app.
  const gone = useRise(time.styleAt, 18);
  const drift = interpolate(frame, [0, time.endAt], [0, 1], clamp);

  return (
    <Stage endAt={time.endAt} music="flow" endCard={endCard} accent={accent} flood={styled}>
      {/* The helix fades out where the text stands. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 1 - 0.85 * gone,
          maskImage:
            "linear-gradient(180deg, transparent 530px, #000 610px, #000 1270px, rgb(0 0 0 / 0.08) 1345px, rgb(0 0 0 / 0.08) 1530px, rgb(0 0 0 / 0.3) 1650px, transparent 1880px)",
        }}
      >
        <Studio3D view={{ ...FLAT, distance: FLAT.distance * (1.02 - 0.02 * drift) }}>
          <HelixLights />
          <Helix3D
            x={184}
            radius={104}
            turn={600}
            thickness={19}
            gap={73}
            rungs={traits.map((_, i) => {
              const at = time.firstRow + i * time.step;
              return { y: FIRST_Y + i * ROW, lit: interpolate(frame, [at, at + 8, at + 40], [0, 1, 0.7], clamp) };
            })}
          />
        </Studio3D>
      </div>
      <Hook>{hook}</Hook>
      <Block name="name" top={426} height={110}>
        <div style={{ fontSize: 52, fontWeight: 750, lineHeight: 1.15, color: color.cyan }}>{name}</div>
        <div style={{ fontSize: 34, fontWeight: 500, lineHeight: 1.4, color: color.dim, opacity: 1 - gone }}>{t.scale}</div>
      </Block>

      <div style={{ position: "absolute", inset: 0, opacity: 1 - gone, translate: `0 ${-90 * gone}px` }}>
        {traits.map((trait, i) => (
          <TraitRow key={trait.key} y={FIRST_Y + i * ROW} at={time.firstRow + i * time.step} step={time.step} label={t.features[trait.key] ?? trait.key} value={trait.value} />
        ))}
      </div>
      {gone > 0 && (
        <AppLayer top={500} line>
          <AppMatch screen={screen} file={screenFile(screen.file, lang)} at={time.styleAt} rowAt={time.rowAt} />
        </AppLayer>
      )}

      <Block name="takeaway" top={1408} height={132} style={{ opacity: summed, translate: `0 ${(1 - summed) * 40}px` }}>
        <div style={{ fontSize: 50, fontWeight: 650, lineHeight: 1.28, textAlign: "center", textWrap: "balance" }}>{takeaway}</div>
      </Block>

      {traits.map((trait, i) => (
        <Sound key={trait.key} name="tick" at={time.firstRow + i * time.step} />
      ))}
      <Sound name="reveal" at={time.rowAt} volume={0.7} />
    </Stage>
  );
};
