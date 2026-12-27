import type { ReactNode } from "react";
import { AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame, Easing } from "remotion";
import { color } from "../theme.ts";
import { Block } from "./Block.tsx";
import { FONT } from "./fonts.ts";
import { Helix } from "./Helix.tsx";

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

const EndCard: React.FC<{ line: string; action: string }> = ({ line, action }) => {
  const inn = useRise(0, 14);
  const late = useRise(14, 14);
  return (
    <AbsoluteFill style={{ background: color.bg, opacity: inn }}>
      <Helix x={540} top={-40} height={2000} radius={430} turn={1100} rungs={[]} opacity={0.12} />
      <Img
        src={staticFile("mark.png")}
        style={{ position: "absolute", left: 290, top: 330, width: 500, height: 500, scale: String(0.9 + 0.1 * inn) }}
      />
      <Block name="end card name" top={820} height={130} style={{ textAlign: "center" }}>
        <Wordmark size={104} />
      </Block>
      <Block
        name="end card line"
        top={990}
        height={190}
        style={{ textAlign: "center", fontSize: 68, lineHeight: 1.2, fontWeight: 700, textWrap: "balance" }}
      >
        {line}
      </Block>
      <Block
        name="end card action"
        top={1240}
        height={130}
        style={{
          textAlign: "center",
          fontSize: 46,
          lineHeight: 1.35,
          fontWeight: 500,
          color: color.cyan,
          opacity: late,
          textWrap: "balance",
        }}
      >
        {action}
      </Block>
    </AbsoluteFill>
  );
};

export const Hook: React.FC<{ children: string }> = ({ children }) => (
  <Block
    name="hook"
    top={210}
    height={184}
    style={{ fontSize: 78, lineHeight: 1.12, fontWeight: 900, letterSpacing: "-0.02em", textWrap: "balance" }}
  >
    {children}
  </Block>
);

type Props = { endAt: number; endCard: { line: string; action: string }; children: ReactNode };

/** Background, brand row and end card shared by every video. */
export const Stage: React.FC<Props> = ({ endAt, endCard, children }) => {
  // The video leaves before the end card arrives, so their texts never overlap.
  const leaving = interpolate(useCurrentFrame(), [endAt - 8, endAt], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: color.bg, color: color.text, fontFamily: FONT }}>
      <Sequence durationInFrames={endAt} layout="none">
        <AbsoluteFill style={{ opacity: leaving }}>
          <div style={{ position: "absolute", top: 130, left: 72 }}>
            <Wordmark size={40} />
          </div>
          {children}
        </AbsoluteFill>
      </Sequence>
      <Sequence from={endAt} layout="none">
        <EndCard {...endCard} />
      </Sequence>
    </AbsoluteFill>
  );
};
