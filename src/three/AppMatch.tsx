import { useCurrentFrame } from "remotion";
import { useRise } from "../components/motion.ts";
import type { StyleScreen } from "../lib/screens.ts";
import { AppPhone } from "./AppPhone.tsx";
import { useScreen } from "./Phone3D.tsx";

/**
 * The app's page that compares a player with their closest grandmaster; its
 * head comes out. The habits below it are hidden by the closing line: the app
 * measures them on one half of a career, the videos on all of it.
 */
export const AppMatch: React.FC<{ screen: StyleScreen; file: string; at: number; headAt: number }> = ({ screen, file, at, headAt }) => {
  const frame = useCurrentFrame();
  const texture = useScreen(file);
  const rise = useRise(at, 34);
  const out = useRise(headAt, 26);
  if (!texture) return null;
  return (
    <AppPhone
      texture={texture}
      phone={{ y: 1735, scale: 2.1 }}
      rise={rise}
      sway={Math.sin((frame - at) * 0.035)}
      from={-1}
      cards={[{ box: screen.compare.head, out, to: { y: 712, scale: 2.74 }, dim: 0.45 }]}
    />
  );
};
