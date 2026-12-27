import { Audio, Sequence, staticFile } from "remotion";

/** Short effects made by scripts/make-sfx.ts, so nothing needs a licence. */
export const Sound: React.FC<{ name: "move" | "tick" | "reveal"; at: number; volume?: number }> = ({
  name,
  at,
  volume = 1,
}) => (
  <Sequence from={at} durationInFrames={45} layout="none">
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
  </Sequence>
);
