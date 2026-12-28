import { Audio, interpolate, Sequence, staticFile, useVideoConfig } from "remotion";
import { musicStart, type Track } from "../lib/music.ts";

/** Short effects made by scripts/make-sfx.ts, so nothing needs a licence. */
export const Sound: React.FC<{ name: "move" | "tick" | "reveal"; at: number; volume?: number }> = ({ name, at, volume = 1 }) => (
  <Sequence from={at} durationInFrames={45} layout="none">
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} />
  </Sequence>
);

/** Background music, made by scripts/make-music.ts. Its last chord falls on `endAt`. */
export const Music: React.FC<{ track: Track; endAt: number }> = ({ track, endAt }) => {
  const { from, trimBefore } = musicStart(endAt);
  const length = useVideoConfig().durationInFrames - from;
  return (
    <Sequence from={from} layout="none">
      <Audio
        src={staticFile(`music/${track}.mp3`)}
        trimBefore={trimBefore}
        volume={(f) => 0.5 * interpolate(f, [0, 6, length - 30, length - 1], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
    </Sequence>
  );
};
