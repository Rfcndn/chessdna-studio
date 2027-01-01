import type { ReactNode } from "react";
import { useCurrentFrame } from "remotion";
import { BAND_TOP, BOARD_TOP, color, HEIGHT, SQUARE } from "../theme.ts";
import { FLAT, Studio3D, StudioLights } from "../three/Studio3D.tsx";
import { Wave } from "./Squares.tsx";

/** The phone's scene: pale squares take over the board, then the phone stands on them. Ends above the closing line, or at the bottom of the frame. */
export const AppLayer: React.FC<{ at: number; line?: boolean; children: ReactNode }> = ({ at, line, children }) => {
  if (useCurrentFrame() <= at) return null;
  const bottom = line ? BAND_TOP : HEIGHT;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: BOARD_TOP, height: bottom - BOARD_TOP, overflow: "hidden" }}>
      <div style={{ position: "absolute", top: -BOARD_TOP, left: 0, right: 0, height: HEIGHT }}>
        <Wave at={at} top={BOARD_TOP} rows={Math.ceil((bottom - BOARD_TOP) / SQUARE)} light={color.cream} dark={color.creamDark} />
        <Studio3D view={FLAT}>
          <StudioLights />
          {children}
        </Studio3D>
      </div>
    </div>
  );
};
