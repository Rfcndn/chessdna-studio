import { interpolate, useCurrentFrame } from "remotion";
import { Block } from "../components/Block.tsx";
import { Sound } from "../components/Sound.tsx";
import { easeOut, Hook, Stage, useRise } from "../components/Stage.tsx";
import type { GmDnaProps } from "../lib/resolve.ts";
import { screenFile, screens, type StyleScreen } from "../lib/screens.ts";
import { gmDnaTiming as time } from "../lib/timing.ts";
import { strings } from "../strings.ts";
import { color, styleColor } from "../theme.ts";
import { FLAT, Helix3D, HelixLights, toX, toY } from "../three/Helix3D.tsx";
import { Phone3D, ScreenCard, useScreen } from "../three/Phone3D.tsx";
import { Studio3D } from "../three/Studio3D.tsx";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** Height of the first bar; its rung of the helix sits at the same height. */
const FIRST_Y = 672;
const ROW = 146;

const Row: React.FC<{ index: number; label: string; value: number }> = ({ index, label, value }) => {
  const frame = useCurrentFrame();
  const at = time.firstRow + index * time.step;
  const p = interpolate(frame, [at, at + 28], [0, 1], { ...clamp, easing: easeOut });
  const open = Math.min(1, p * 3);
  // The newest number is the brightest one.
  const hot = interpolate(frame, [at, at + 6, at + time.step, at + time.step + 12], [0, 1, 1, 0], clamp);
  return (
    <Block name={label} top={FIRST_Y + index * ROW - 98} height={124} left={352} width={656} style={{ opacity: 0.4 + 0.6 * open }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", height: 96 }}>
        <span style={{ fontSize: 50, fontWeight: 650, whiteSpace: "nowrap", letterSpacing: "-0.01em" }}>{label}</span>
        <span
          style={{
            fontSize: 92,
            lineHeight: "96px",
            fontWeight: 850,
            fontVariantNumeric: "tabular-nums",
            letterSpacing: "-0.03em",
            color: hot > 0 ? `color-mix(in srgb, ${color.cyan} ${hot * 100}%, ${color.text})` : color.text,
            textShadow: `0 0 ${40 * hot}px ${color.cyan}99`,
            scale: String(1 + 0.12 * hot * (1 - p)),
          }}
        >
          {frame < at ? "?" : Math.round(value * p)}
        </span>
      </div>
      <div style={{ height: 16, borderRadius: 8, background: "#ffffff1a" }}>
        <div
          style={{
            height: 16,
            borderRadius: 8,
            width: `${value * p}%`,
            background: `linear-gradient(90deg, ${color.pink}, ${color.cyan} 85%)`,
            boxShadow: `0 0 ${12 + 26 * hot}px ${color.cyan}${hot > 0.5 ? "aa" : "55"}`,
          }}
        />
      </div>
    </Block>
  );
};

/** The phone, and the row with this grandmaster once it floats in front. */
const PHONE = { x: 540, y: 1300, scale: 1.86 };
const ROW_CARD = { y: 1262, scale: 2.72 };

const AppMatch: React.FC<{ screen: StyleScreen; file: string }> = ({ screen, file }) => {
  const frame = useCurrentFrame();
  const texture = useScreen(file);
  const rise = useRise(time.styleAt, 34);
  const out = useRise(time.rowAt, 26);
  if (!texture) return null;
  const row = screen.rows[0]!;
  const sway = Math.sin((frame - time.styleAt) * 0.035);
  const phoneY = PHONE.y + (1 - rise) * 1500;
  const homeY = phoneY + (row[1] + row[3] / 2 - screens.height / 2) * PHONE.scale;
  const z = 0.3 + 1.2 * out;
  return (
    <>
      <Phone3D
        screen={texture}
        light={1 - 0.25 * out}
        position={[toX(PHONE.x), toY(phoneY), -1]}
        rotation={[-0.5 * (1 - rise), 0.9 * (1 - rise) + 0.09 * sway * rise, -0.12 * (1 - rise)]}
        scale={(PHONE.scale / 100) * (1 + 1 / FLAT.distance)}
      />
      {out > 0 && (
        <ScreenCard
          screen={texture}
          box={row}
          lift={out}
          position={[0, toY(homeY + (ROW_CARD.y - homeY) * out), z]}
          rotation={[0.3 * Math.sin(Math.PI * out), 0.05 * sway, 0]}
          scale={((PHONE.scale + (ROW_CARD.scale - PHONE.scale) * out) / 100) * (1 - z / FLAT.distance)}
        />
      )}
    </>
  );
};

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
    <Stage endAt={time.endAt} endCard={endCard} accent={accent} flood={styled}>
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
          <Row key={trait.key} index={i} label={t.features[trait.key] ?? trait.key} value={trait.value} />
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          maskImage: "linear-gradient(180deg, transparent 490px, #000 530px, #000 1345px, rgb(0 0 0 / 0.05) 1415px, rgb(0 0 0 / 0.05) 1560px, transparent 1900px)",
        }}
      >
        {gone > 0 && (
          <Studio3D view={FLAT} reflections={0.9}>
            <HelixLights />
            <AppMatch screen={screen} file={screenFile(screen.file, lang)} />
          </Studio3D>
        )}
      </div>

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
