import { Easing, interpolate, useCurrentFrame } from "remotion";
import { AppLayer } from "../components/AppLayer.tsx";
import { Block } from "../components/Block.tsx";
import { SoftHelix } from "../components/SoftHelix.tsx";
import { Sound } from "../components/Sound.tsx";
import { easeOut, Hook, Stage, useRise } from "../components/Stage.tsx";
import type { VersusProps } from "../lib/resolve.ts";
import { arrange, appScreen, screenFile, screenPart } from "../lib/screens.ts";
import { versusTiming as time } from "../lib/timing.ts";
import { strings } from "../strings.ts";
import { color } from "../theme.ts";
import { AppPhone } from "../three/AppPhone.tsx";
import { FLAT, HelixLights } from "../three/Helix3D.tsx";
import { useScreen } from "../three/Phone3D.tsx";
import { Statue } from "../three/Statue.tsx";
import { Studio3D } from "../three/Studio3D.tsx";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const FIRST_Y = 904;
const ROW = 106;
const sides = [color.cyan, color.pink] as const;

/** One trait: both values, and two bars that grow outwards from the middle. */
const Duel: React.FC<{ index: number; label: string; values: [number, number] }> = ({ index, label, values }) => {
  const frame = useCurrentFrame();
  const at = time.firstRow + index * time.step;
  const p = interpolate(frame, [at, at + 26], [0, 1], { ...clamp, easing: easeOut });
  const settled = interpolate(frame, [at + 18, at + 30], [0, 1], clamp);
  return (
    <Block name={label} top={FIRST_Y + index * ROW - 66} height={92} style={{ opacity: Math.min(1, p * 3) }}>
      <div style={{ textAlign: "center", fontSize: 40, lineHeight: "62px", fontWeight: 650, whiteSpace: "nowrap" }}>{label}</div>
      {values.map((value, side) => {
        const wins = value > values[1 - side]!;
        const tint = sides[side]!;
        return (
          <div key={side}>
            <div
              style={{
                position: "absolute",
                top: 0,
                [side ? "right" : "left"]: 0,
                fontSize: 72,
                lineHeight: "62px",
                fontWeight: 850,
                fontVariantNumeric: "tabular-nums",
                letterSpacing: "-0.03em",
                color: wins ? tint : color.text,
                opacity: wins ? 1 : 1 - 0.5 * settled,
                textShadow: wins ? `0 0 ${34 * settled}px ${tint}99` : undefined,
              }}
            >
              {Math.round(value * p)}
            </div>
            <div style={{ position: "absolute", top: 74, [side ? "left" : "right"]: 472, width: 464, height: 14, borderRadius: 7, background: "#ffffff17" }}>
              <div
                style={{
                  position: "absolute",
                  [side ? "left" : "right"]: 0,
                  width: `${value * p}%`,
                  height: 14,
                  borderRadius: 7,
                  background: tint,
                  opacity: wins ? 1 : 1 - 0.55 * settled,
                  boxShadow: wins ? `0 0 ${20 * settled}px ${tint}88` : undefined,
                }}
              />
            </div>
          </div>
        );
      })}
    </Block>
  );
};

const CARD = screenPart("friends", "radar");
const PLACE = arrange([CARD], { y: 880, width: 900, height: 880, gap: 0 })[0]!;

const FriendsPhone: React.FC<{ file: string }> = ({ file }) => {
  const frame = useCurrentFrame();
  const texture = useScreen(file);
  const rise = useRise(time.appAt, 34);
  const out = useRise(time.cardAt, 26);
  if (!texture) return null;
  return (
    <AppPhone
      texture={texture}
      phone={{ y: 1290, scale: 1.9 }}
      rise={rise}
      sway={Math.sin((frame - time.appAt) * 0.035)}
      cards={[{ box: CARD, out, to: PLACE, dim: 0.65 }]}
    />
  );
};

export const Versus: React.FC<VersusProps> = ({ lang, hook, names, traits, takeaway, endCard }) => {
  const frame = useCurrentFrame();
  const t = strings[lang];
  const reading = useRise(time.firstRow - 16, 30);
  const summed = useRise(time.takeawayAt);
  const gone = useRise(time.appAt, 18);
  const invited = useRise(time.cardAt + 8);
  // The kings fill the cover, then make room for the numbers.
  const small = interpolate(frame, [time.firstRow - 26, time.firstRow + 6], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const between = (large: number, end: number) => large + (end - large) * small;
  const kings = { apart: between(255, 330), y: between(1230, 736), scale: between(3.5, 1.5) };
  const line = { textAlign: "center", fontSize: 52, lineHeight: 1.25, fontWeight: 700, textWrap: "balance" } as const;

  return (
    <Stage endAt={time.endAt} music="duel" endCard={endCard}>
      <SoftHelix back={0.35 + 0.65 * reading} x={540} />
      <div style={{ position: "absolute", inset: 0, opacity: 1 - gone, translate: `0 ${-90 * gone}px` }}>
        {gone < 1 && (
          <Studio3D view={FLAT} reflections={0.9}>
            <HelixLights />
            <Statue type="K" x={540 - kings.apart} y={kings.y} scale={kings.scale} tint="#fff1d8" glow={color.cyan} lit={1} />
            <Statue type="K" x={540 + kings.apart} y={kings.y} scale={kings.scale} tint="#2a3238" glow={color.pink} lit={1} />
          </Studio3D>
        )}
        <div
          style={{ position: "absolute", top: between(930, 556), left: 390, width: 300, textAlign: "center", fontSize: 120, lineHeight: "120px", fontWeight: 900, fontStretch: "110%", letterSpacing: "-0.04em", color: color.text, textShadow: "0 0 60px #000" }}
        >
          VS
        </div>
        {names.map((name, side) => (
          <Block
            key={name}
            name={`name ${side + 1}`}
            top={between(1296, 758)}
            height={56}
            left={side ? 552 : 72}
            width={456}
            style={{ textAlign: side ? "right" : "left", fontSize: 46, lineHeight: "56px", fontWeight: 800, whiteSpace: "nowrap", letterSpacing: "-0.015em", color: sides[side] }}
          >
            {name}
          </Block>
        ))}
        {traits.map((trait, i) => (
          <Duel key={trait.key} index={i} label={t.features[trait.key] ?? trait.key} values={trait.values} />
        ))}
        <Block name="takeaway" top={1408} height={132} style={{ ...line, opacity: summed, translate: `0 ${(1 - summed) * 40}px` }}>
          {takeaway}
        </Block>
      </div>
      {gone > 0 && (
        <AppLayer top={408} line>
          <FriendsPhone file={screenFile(appScreen("friends").file, lang)} />
        </AppLayer>
      )}
      <Block name="invitation" top={1408} height={132} style={{ ...line, opacity: invited, translate: `0 ${(1 - invited) * 40}px` }}>
        {t.compareLine}
      </Block>
      <Hook>{hook}</Hook>

      {traits.map((trait, i) => (
        <Sound key={trait.key} name="tick" at={time.firstRow + i * time.step} />
      ))}
      <Sound name="reveal" at={time.cardAt} volume={0.7} />
    </Stage>
  );
};
