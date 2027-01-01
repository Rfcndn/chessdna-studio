import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from "remotion";
import type { Track } from "../lib/music.ts";
import { screenPart } from "../lib/screens.ts";
import { color, SQUARE, WIDTH } from "../theme.ts";
import { AppPhone } from "../three/AppPhone.tsx";
import { useScreen } from "../three/Phone3D.tsx";
import { FLAT, Studio3D, StudioLights } from "../three/Studio3D.tsx";
import { Block } from "./Block.tsx";
import { BODY, DISPLAY } from "./fonts.ts";
import { clamp, glide, useRise } from "./motion.ts";
import { Pawn } from "./Pawn.tsx";
import { Music } from "./Sound.tsx";
import { Wave } from "./Squares.tsx";

/** The end card: seven rows of squares on top, the texts below. */
const PICTURE_ROWS = 7;
const PICTURE = PICTURE_ROWS * SQUARE;
/** One wave runs over the picture and the texts below it. */
const PACE = 0.75;

/** The app's review screen; the verdict on a move comes out of it. */
const ReviewPhone: React.FC<{ file: string }> = ({ file }) => {
  const frame = useCurrentFrame();
  const texture = useScreen(file);
  const rise = useRise(6, 24);
  const out = useRise(22, 22);
  if (!texture) return null;
  return (
    <AppPhone
      texture={texture}
      phone={{ y: 950, scale: 1.9 }}
      rise={rise}
      sway={Math.sin(frame * 0.04)}
      from={-1}
      cards={[{ box: screenPart("review", "verdict"), out, to: { y: 800, scale: 2.72 } }]}
    />
  );
};

type EndCardProps = {
  line: string;
  action: string;
  /** Picture of the app's review screen, instead of the logo. */
  review?: string;
};

const EndCard: React.FC<EndCardProps> = ({ line, action, review }) => {
  // The logo waits until the squares have reached its place.
  const placed = useRise(8, 14);
  const named = useRise(15, 14);
  const said = useRise(18, 16);
  const pushed = useRise(26, 18);
  // One turn of the helix; it comes to rest as the icon.
  const turn = useRise(4, 54, glide);
  const top = PICTURE + 34;
  return (
    <AbsoluteFill>
      <Wave at={PICTURE_ROWS * PACE - 1} pace={PACE} top={PICTURE} rows={8} light={color.green} dark={color.green} />
      {review ? (
        <>
          <Wave at={-1} pace={PACE} top={0} rows={PICTURE_ROWS} dark={color.creamDark} />
          <div style={{ position: "absolute", top: 0, left: 0, width: WIDTH, height: PICTURE, overflow: "hidden" }}>
            <Studio3D view={FLAT}>
              <StudioLights />
              <ReviewPhone file={review} />
            </Studio3D>
          </div>
        </>
      ) : (
        <>
          <Wave at={-1} pace={PACE} top={0} rows={PICTURE_ROWS} />
          <div
            style={{
              position: "absolute",
              top: SQUARE,
              left: 2 * SQUARE,
              width: 4 * SQUARE,
              height: 5 * SQUARE,
              background: color.green,
              scale: String(placed),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Pawn size={690} turn={turn} />
          </div>
        </>
      )}
      <Block name="end card name" top={top} height={110} left={60} width={960} style={{ opacity: named, fontFamily: DISPLAY, fontSize: 92, lineHeight: "110px", fontWeight: 800, color: color.yellow }}>
        ChessDNA
      </Block>
      <Block
        name="end card line"
        top={top + 112}
        height={270}
        left={60}
        width={960}
        style={{
          fontFamily: DISPLAY,
          fontSize: 128,
          lineHeight: 1,
          fontWeight: 900,
          textWrap: "balance",
          opacity: said,
          translate: `${(said - 1) * 60}px 0`,
        }}
      >
        {line}
      </Block>
      <div style={{ position: "absolute", top: top + 424, left: 0, width: WIDTH, height: SQUARE, background: color.yellow, translate: `${(pushed - 1) * WIDTH}px 0` }}>
        <Block
          name="end card action"
          top={0}
          height={SQUARE}
          left={60}
          width={960}
          style={{ alignContent: "center", color: color.ink, fontFamily: DISPLAY, fontSize: action.length > 36 ? 62 : action.length > 28 ? 74 : 88, fontWeight: 800, whiteSpace: "nowrap" }}
        >
          {action}
        </Block>
      </div>
    </AbsoluteFill>
  );
};

/** Longer hooks get smaller letters, always on two lines. */
const hookSize = (length: number) => (length <= 26 ? 146 : length <= 32 ? 136 : length <= 38 ? 120 : length <= 44 ? 106 : 92);

/** Words between asterisks are set in yellow. */
const Hook: React.FC<{ children: string }> = ({ children }) => (
  <Block
    name="hook"
    top={166}
    height={296}
    left={60}
    width={960}
    style={{
      alignContent: "center",
      fontFamily: DISPLAY,
      fontSize: hookSize(children.replaceAll("*", "").length),
      lineHeight: 0.98,
      fontWeight: 900,
      textWrap: "balance",
    }}
  >
    {children.split("*").map((part, i) => (
      <span key={i} style={i % 2 ? { color: color.yellow } : undefined}>
        {part}
      </span>
    ))}
  </Block>
);

type Props = {
  hook: string;
  endAt: number;
  music: Track;
  endCard: EndCardProps;
  children: ReactNode;
};

/** Header, foot, music and end card shared by every video. The children fill the board between header and foot. */
export const Stage: React.FC<Props> = ({ hook, endAt, music, endCard, children }) => {
  const frame = useCurrentFrame();
  const turn = interpolate(frame, [0, 75], [0, 1], { ...clamp, easing: glide });
  return (
    <AbsoluteFill style={{ background: color.green, color: color.white, fontFamily: BODY, fontFeatureSettings: '"tnum"' }}>
      {/* A little longer than the scene: the end card's squares cover it. */}
      <Sequence durationInFrames={endAt + 30} layout="none">
        {children}
        <div style={{ position: "absolute", top: 88, left: 40, display: "flex", alignItems: "center", gap: 6, fontFamily: DISPLAY, fontSize: 50, fontWeight: 800 }}>
          <Pawn size={80} turn={turn} />
          ChessDNA
        </div>
        <Hook>{hook}</Hook>
      </Sequence>
      <Sequence from={endAt} layout="none">
        <EndCard {...endCard} />
      </Sequence>
      <Music track={music} endAt={endAt} />
    </AbsoluteFill>
  );
};
