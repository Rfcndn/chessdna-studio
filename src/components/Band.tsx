import { BAND_TOP, color, SQUARE } from "../theme.ts";
import { Block } from "./Block.tsx";
import { DISPLAY } from "./fonts.ts";
import { useRise } from "./motion.ts";

/** The closing line of a video: a yellow row of the board, pushed in from the left. */
export const Band: React.FC<{ name: string; at: number; children: string }> = ({ name, at, children }) => {
  const p = useRise(at, 18);
  if (p <= 0) return null;
  return (
    <div style={{ position: "absolute", top: BAND_TOP, left: 0, width: 1080, height: SQUARE, background: color.yellow, translate: `${(p - 1) * 1080}px 0` }}>
      <Block
        name={name}
        top={0}
        height={SQUARE}
        left={60}
        width={960}
        style={{
          alignContent: "center",
          color: color.ink,
          fontFamily: DISPLAY,
          fontSize: children.length > 76 ? 52 : children.length > 33 ? 57 : 74,
          lineHeight: 1.06,
          fontWeight: 800,
          textWrap: "balance",
        }}
      >
        {children}
      </Block>
    </div>
  );
};
