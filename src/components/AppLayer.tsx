import type { ReactNode } from "react";
import { FLAT, HelixLights } from "../three/Helix3D.tsx";
import { Studio3D } from "../three/Studio3D.tsx";

/** The phone's own 3D layer. It fades out below the hook and, with `line`, where a line of text stands. */
export const AppLayer: React.FC<{ top: number; line?: boolean; children: ReactNode }> = ({ top, line, children }) => {
  const below = line
    ? "#000 1345px, rgb(0 0 0 / 0.05) 1415px, rgb(0 0 0 / 0.05) 1560px"
    : "#000 1560px, rgb(0 0 0 / 0.25) 1760px";
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        maskImage: `linear-gradient(180deg, transparent ${top}px, #000 ${top + 26}px, ${below}, transparent 1900px)`,
      }}
    >
      <Studio3D view={FLAT} reflections={0.9}>
        <HelixLights />
        {children}
      </Studio3D>
    </div>
  );
};
