import { useCurrentFrame } from "remotion";
import { useRise } from "../components/Stage.tsx";
import type { StyleScreen } from "../lib/screens.ts";
import { AppPhone } from "./AppPhone.tsx";
import { useScreen } from "./Phone3D.tsx";

/** The app's style page; the row of the closest grandmaster comes out of it. */
export const AppMatch: React.FC<{ screen: StyleScreen; file: string; at: number; rowAt: number }> = ({ screen, file, at, rowAt }) => {
  const frame = useCurrentFrame();
  const texture = useScreen(file);
  const rise = useRise(at, 34);
  const out = useRise(rowAt, 26);
  if (!texture) return null;
  return (
    <AppPhone
      texture={texture}
      phone={{ y: 1300, scale: 1.86 }}
      rise={rise}
      sway={Math.sin((frame - at) * 0.035)}
      from={-1}
      cards={[{ box: screen.rows[0]!, out, to: { y: 1262, scale: 2.72 }, dim: 0.25 }]}
    />
  );
};
