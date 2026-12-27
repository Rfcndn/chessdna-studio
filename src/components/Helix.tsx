import { useCurrentFrame } from "remotion";
import { color } from "../theme.ts";

type Props = {
  x: number;
  top: number;
  height: number;
  /** Half the distance between the strands at their widest. */
  radius: number;
  turn: number;
  /** Rungs: y on the canvas and how lit they are (0-1). */
  rungs: { y: number; lit: number }[];
  opacity?: number;
};

const STEP = 10;

/** The DNA strand of the logo, turning slowly. Each rung can stand for a trait. */
export const Helix: React.FC<Props> = ({ x, top, height, radius, turn, rungs, opacity = 1 }) => {
  const frame = useCurrentFrame();
  const angle = (y: number) => ((y - top) / turn) * Math.PI * 2 + frame * 0.035;
  const strand = (sign: 1 | -1, front: boolean) => {
    const parts: string[] = [];
    for (let y = top; y < top + height; y += STEP) {
      const inFront = Math.cos(angle(y)) * sign > 0;
      if (inFront !== front) continue;
      const at = (v: number) => `${(x + sign * radius * Math.sin(angle(v))).toFixed(1)} ${v}`;
      parts.push(`M${at(y)}L${at(y + STEP + 1)}`);
    }
    return parts.join("");
  };
  const layer = (front: boolean) => (
    <g opacity={front ? 1 : 0.4}>
      <path d={strand(1, front)} stroke={color.cyan} />
      <path d={strand(-1, front)} stroke={color.pink} />
    </g>
  );

  return (
    <svg
      width={1080}
      height={1920}
      style={{ position: "absolute", inset: 0, opacity }}
      fill="none"
      strokeWidth={12}
      strokeLinecap="round"
    >
      {layer(false)}
      {rungs.map(({ y, lit }) => {
        const dx = radius * Math.sin(angle(y));
        return (
          <line
            key={y}
            x1={x - dx}
            x2={x + dx}
            y1={y}
            y2={y}
            stroke={lit > 0 ? color.text : color.line}
            strokeWidth={8}
            opacity={0.35 + 0.65 * lit}
          />
        );
      })}
      {layer(true)}
    </svg>
  );
};
