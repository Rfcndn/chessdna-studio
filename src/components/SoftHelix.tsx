import { FLAT, Helix3D, HelixLights } from "../three/Helix3D.tsx";
import { Studio3D } from "../three/Studio3D.tsx";

/** The DNA strand out of focus behind the scene. `back` 0 → 1: it steps back so that text can be read. */
export const SoftHelix: React.FC<{ back: number; x?: number }> = ({ back, x = 830 }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      opacity: 0.62 - 0.44 * back,
      filter: `blur(${2 + 5 * back}px)`,
      maskImage: "linear-gradient(180deg, rgb(0 0 0 / 0.15) 330px, #000 480px, #000 1500px, transparent 1880px)",
    }}
  >
    <Studio3D view={FLAT}>
      <HelixLights />
      <Helix3D x={x} radius={360} turn={1300} thickness={24} gap={108} brightness={0.5} speed={0.014} tilt={0.18} z={-8} />
    </Studio3D>
  </div>
);
