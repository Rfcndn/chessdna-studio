import { color } from "../theme.ts";

const WHITE = "#FBFCF5";
const TOP = 43;
const TALL = 36;
const STEPS = 96;

/**
 * The app's icon: a pawn whose body is a double helix, on a field of 100 by 100
 * (tool/make_brand_images.dart in ChessDNA). `turn` rotates the helix; at whole
 * numbers it is the icon itself.
 */
export const Pawn: React.FC<{ size: number; turn?: number; ground?: string }> = ({ size, turn = 0, ground = color.green }) => {
  const angle = (t: number) => (t + turn) * 2 * Math.PI;
  const x = (t: number, side: number) => 50 + side * (10 + 8 * t) * Math.cos(angle(t));
  const at = (i: number, side: number) => `${x(i / STEPS, side).toFixed(2)} ${(TOP + (TALL * i) / STEPS).toFixed(2)}`;
  /** The stretches of a strand for which `wanted` holds, one step longer on both ends. */
  const stretch = (side: number, wanted: (t: number) => boolean) => {
    let path = "";
    for (let i = 0; i < STEPS; i++) if (wanted((i + 0.5) / STEPS)) path += `M${at(i, side)}L${at(i + 1, side)}`;
    return path;
  };
  const near = (t: number, side: number, width: number) => side * Math.sin(angle(t)) > 0 && Math.abs(Math.cos(angle(t))) < width;
  const strands = [
    [1, WHITE],
    [-1, color.yellow],
  ] as const;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" strokeLinejoin="round">
      {[0.42, 0.58, 0.93].map((t) => (
        <path key={t} d={`M${x(t, 1)} ${TOP + TALL * t}L${x(t, -1)} ${TOP + TALL * t}`} stroke={color.greenLight} strokeWidth={3.6} />
      ))}
      {strands.map(([side, tint]) => (
        <path key={tint} d={stretch(side, () => true)} stroke={tint} strokeWidth={6.6} strokeLinecap="round" />
      ))}
      {/* At each crossing one strand passes in front, with a gap around it. */}
      {strands.map(([side, tint]) => (
        <g key={tint}>
          <path d={stretch(side, (t) => near(t, side, 0.48))} stroke={ground} strokeWidth={11.6} />
          <path d={stretch(side, (t) => near(t, side, 0.68))} stroke={tint} strokeWidth={6.6} strokeLinecap="round" />
        </g>
      ))}
      <circle cx={50} cy={24} r={13} fill={WHITE} />
      <path d="M34 37h32v7H34zM25 79h50v9H25z" fill={WHITE} />
    </svg>
  );
};
