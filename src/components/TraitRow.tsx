import { interpolate, useCurrentFrame } from "remotion";
import { color } from "../theme.ts";
import { Block } from "./Block.tsx";
import { easeOut } from "./Stage.tsx";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** A measured trait that counts up to its value. `y` is the height of the bar on the canvas. */
export const TraitRow: React.FC<{ y: number; at: number; step: number; label: string; value: number }> = ({ y, at, step, label, value }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + 28], [0, 1], { ...clamp, easing: easeOut });
  const open = Math.min(1, p * 3);
  // The newest number is the brightest one.
  const hot = interpolate(frame, [at, at + 6, at + step, at + step + 12], [0, 1, 1, 0], clamp);
  return (
    <Block name={label} top={y - 98} height={124} left={352} width={656} style={{ opacity: 0.4 + 0.6 * open }}>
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
