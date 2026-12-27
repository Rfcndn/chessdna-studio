import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { color, HEIGHT, WIDTH } from "../theme.ts";

const DUST = Array.from({ length: 26 }, (_, i) => {
  const depth = random(`depth${i}`);
  return {
    x: random(`x${i}`) * WIDTH,
    y: random(`y${i}`) * HEIGHT,
    size: 5 + depth * depth * 46,
    speed: 0.25 + depth * 0.9,
    alpha: 0.32 - depth * 0.24,
    tint: random(`tint${i}`) > 0.5 ? color.cyan : color.pink,
  };
});

/** Coloured light and drifting dust. `accent` floods in with `flood` (0-1). */
export const Backdrop: React.FC<{ accent?: string; flood?: number }> = ({ accent = color.cyan, flood = 0 }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame * 0.02) * 60;
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #0b1216 0%, #0a0f12 45%, #07090b 100%)" }}>
      <AbsoluteFill style={{ background: `radial-gradient(900px 760px at ${-40 + sway}px 640px, ${color.cyan}2e, transparent 70%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(900px 800px at ${1130 - sway}px 1240px, ${color.pink}2b, transparent 70%)` }} />
      <AbsoluteFill style={{ opacity: flood, background: `radial-gradient(1000px 900px at 50% 58%, ${accent}40, transparent 72%)` }} />
      {DUST.map((d, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: d.x + Math.sin(frame * 0.012 + i) * 24,
            top: ((((d.y - frame * d.speed) % (HEIGHT + 80)) + HEIGHT + 80) % (HEIGHT + 80)) - 40,
            width: d.size,
            height: d.size,
            borderRadius: "50%",
            opacity: d.alpha,
            background: `radial-gradient(circle, ${d.tint}, ${d.tint}66 45%, transparent 72%)`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

/** Darkens the corners; the grain keeps dark gradients from breaking into bands. */
export const Finish: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(120% 78% at 50% 44%, transparent 58%, #000000a6 100%)" }} />
      <svg width={WIDTH} height={HEIGHT} style={{ position: "absolute", opacity: 0.07, mixBlendMode: "overlay" }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={1} seed={frame % 6} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};
