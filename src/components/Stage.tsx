import type { ReactNode } from "react";
import { AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame, Easing } from "remotion";
import { color } from "../theme.ts";
import { Backdrop, Finish } from "./Backdrop.tsx";
import { Block } from "./Block.tsx";
import { FONT } from "./fonts.ts";
import { screens } from "../lib/screens.ts";
import { FLAT, Helix3D, HelixLights, toX, toY } from "../three/Helix3D.tsx";
import { Phone3D, ScreenCard, useScreen } from "../three/Phone3D.tsx";
import { Studio3D } from "../three/Studio3D.tsx";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

/** 0 → 1 over `length` frames from `at`. */
export const useRise = (at: number, length = 16): number =>
  interpolate(useCurrentFrame(), [at, at + length], [0, 1], { ...clamp, easing: easeOut });

const Wordmark: React.FC<{ size: number }> = ({ size }) => (
  <span style={{ fontSize: size, fontWeight: 900, letterSpacing: "-0.02em" }}>
    Chess<span style={{ color: color.cyan }}>DNA</span>
  </span>
);

/** The app's review screen; the verdict on a move comes out of it. */
const ReviewPhone: React.FC<{ file: string }> = ({ file }) => {
  const frame = useCurrentFrame();
  const texture = useScreen(file);
  const rise = useRise(0, 24);
  const out = useRise(16, 22);
  if (!texture) return null;
  const { verdict } = screens.review;
  const scale = 1.6;
  const y = 860 + (1 - rise) * 700;
  const homeY = y + (verdict[1] + verdict[3] / 2 - screens.height / 2) * scale;
  const z = 0.3 + 1.2 * out;
  return (
    <>
      <Phone3D
        screen={texture}
        position={[toX(540), toY(y), -1]}
        rotation={[-0.4 * (1 - rise), 0.8 * (1 - rise) + 0.1 * Math.sin(frame * 0.04), 0]}
        scale={(scale / 100) * (1 + 1 / FLAT.distance)}
      />
      {out > 0 && (
        <ScreenCard
          screen={texture}
          box={verdict}
          glow="#8a3440"
          lift={out}
          position={[0, toY(homeY - 24 * out), z]}
          rotation={[0.3 * Math.sin(Math.PI * out), 0.05 * Math.sin(frame * 0.04), 0]}
          scale={((scale + (2.7 - scale) * out) / 100) * (1 - z / FLAT.distance)}
        />
      )}
    </>
  );
};

type EndCardProps = {
  line: string;
  action: string;
  /** Picture of the app's review screen, instead of the logo. */
  review?: string;
};

const EndCard: React.FC<EndCardProps> = ({ line, action, review }) => {
  const frame = useCurrentFrame();
  const inn = useRise(0, 16);
  const said = useRise(8, 16);
  const late = useRise(18, 16);
  // The phone needs more room than the logo.
  const down = review ? 100 : 0;
  const breath = 1 + 0.012 * Math.sin(frame * 0.16);
  return (
    <AbsoluteFill>
      <Backdrop flood={inn} />
      <AbsoluteFill style={{ opacity: inn }}>
        <AbsoluteFill style={{ opacity: 0.55 }}>
          <Studio3D view={{ ...FLAT, distance: FLAT.distance * (0.9 + 0.1 * inn) }}>
            <HelixLights />
            <Helix3D x={540} radius={410} turn={1250} thickness={26} gap={104} brightness={0.34} speed={0.02} tilt={0.22} z={-6} />
          </Studio3D>
        </AbsoluteFill>
        <AbsoluteFill style={{ background: "radial-gradient(620px 760px at 50% 44%, #080c0ff2 35%, transparent 100%)" }} />
        {review ? (
          <AbsoluteFill style={{ maskImage: "linear-gradient(180deg, #000 780px, transparent 905px)" }}>
            <Studio3D view={FLAT} reflections={0.9}>
              <HelixLights />
              <ReviewPhone file={review} />
            </Studio3D>
          </AbsoluteFill>
        ) : (
          <Img
            src={staticFile("mark.png")}
            style={{
              position: "absolute",
              left: 240,
              top: 250,
              width: 600,
              height: 600,
              scale: String((0.82 + 0.18 * inn) * breath),
              // Crushes the image's own dark background to black, which "screen" drops.
              filter: "contrast(1.35) brightness(1.1)",
              mixBlendMode: "screen",
              maskImage: "radial-gradient(circle, #000 52%, transparent 68%)",
            }}
          />
        )}
        <Block name="end card name" top={800 + down} height={150} style={{ textAlign: "center" }}>
          <Wordmark size={122} />
        </Block>
        <Block
          name="end card line"
          top={980 + down}
          height={190}
          style={{
            textAlign: "center",
            fontSize: 74,
            lineHeight: 1.15,
            fontWeight: 700,
            letterSpacing: "-0.015em",
            textWrap: "balance",
            opacity: said,
            translate: `0 ${(1 - said) * 30}px`,
          }}
        >
          {line}
        </Block>
        <Block
          name="end card action"
          top={1236 + down}
          height={116}
          left={110}
          width={860}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 58,
            background: color.cyan,
            color: "#041014",
            fontSize: action.length > 34 ? 39 : 45,
            fontWeight: 750,
            whiteSpace: "nowrap",
            boxShadow: `0 0 ${60 + 20 * Math.sin(frame * 0.16)}px ${color.cyan}66`,
            opacity: late,
            scale: String(0.92 + 0.08 * late),
          }}
        >
          {action}
        </Block>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Longer hooks get smaller, slightly narrower letters, always on two lines. */
const hookType = (length: number) =>
  length <= 26
    ? { fontSize: 108, fontStretch: "104%" }
    : length <= 38
      ? { fontSize: 94, fontStretch: "92%" }
      : { fontSize: 80, fontStretch: "78%" };

/** Words between asterisks are set in the accent colour. */
export const Hook: React.FC<{ children: string; accent?: string }> = ({ children, accent = color.cyan }) => {
  const parts = children.split("*");
  return (
    <Block
      name="hook"
      top={200}
      height={216}
      style={{
        ...hookType(children.replaceAll("*", "").length),
        lineHeight: 1.02,
        fontWeight: 850,
        letterSpacing: "-0.025em",
        textWrap: "balance",
        textShadow: "0 4px 30px #000000b3",
      }}
    >
      {parts.map((part, i) => (
        <span key={i} style={i % 2 ? { color: accent, textShadow: `0 0 44px ${accent}80` } : undefined}>
          {part}
        </span>
      ))}
    </Block>
  );
};

type Props = {
  endAt: number;
  endCard: EndCardProps;
  /** Colour that fills the background as `flood` goes 0 → 1. */
  accent?: string;
  flood?: number;
  children: ReactNode;
};

/** Background, brand row and end card shared by every video. */
export const Stage: React.FC<Props> = ({ endAt, endCard, accent, flood, children }) => {
  // The video leaves before the end card arrives, so their texts never overlap.
  const leaving = interpolate(useCurrentFrame(), [endAt - 8, endAt], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: color.bg, color: color.text, fontFamily: FONT }}>
      <Sequence durationInFrames={endAt} layout="none">
        <Backdrop accent={accent} flood={flood} />
        <AbsoluteFill style={{ opacity: leaving }}>
          {children}
          <div style={{ position: "absolute", top: 126, left: 72 }}>
            <Wordmark size={44} />
          </div>
        </AbsoluteFill>
      </Sequence>
      <Sequence from={endAt} layout="none">
        <EndCard {...endCard} />
      </Sequence>
      <Finish />
    </AbsoluteFill>
  );
};
