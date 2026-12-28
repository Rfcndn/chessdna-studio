import { interpolate, useCurrentFrame } from "remotion";
import { AppLayer } from "../components/AppLayer.tsx";
import { Block } from "../components/Block.tsx";
import { SoftHelix } from "../components/SoftHelix.tsx";
import { Sound } from "../components/Sound.tsx";
import { Hook, Stage, useRise } from "../components/Stage.tsx";
import type { FeatureProps } from "../lib/resolve.ts";
import { arrange, screenFile, type Box } from "../lib/screens.ts";
import { featureTiming as time } from "../lib/timing.ts";
import { strings } from "../strings.ts";
import { color } from "../theme.ts";
import { AppPhone } from "../three/AppPhone.tsx";
import { useScreen } from "../three/Phone3D.tsx";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const AREA = { y: 892, width: 936, height: 880, gap: 16 };

/**
 * The cards of the first screen float on the cover and land in the phone.
 * Then the phone turns to the next screen, whose cards come out of it.
 */
const Tour: React.FC<{ scenes: { file: string; boxes: Box[] }[] }> = ({ scenes }) => {
  const frame = useCurrentFrame();
  const textures = [useScreen(scenes[0]!.file), useScreen(scenes[1]!.file), useScreen(scenes[2]!.file)];
  const rise = useRise(time.phoneAt, 34);
  const landed = useRise(time.landAt, 28);
  const second = useRise(time.cardsAt[1]!, 24);
  const secondBack = useRise(time.turnAt[2]! - 12, 14);
  const third = useRise(time.cardsAt[2]!, 24);
  const outs = [1 - landed, second * (1 - secondBack), third];

  // Which screen is up, and how far the phone has turned to the next one.
  const spins = [0, ...time.turnAt.slice(1).map((at) => interpolate(frame, [at, at + time.turnFor], [0, 1], clamp))];
  const index = spins[2]! >= 0.5 ? 2 : spins[1]! >= 0.5 ? 1 : 0;
  const spin = spins.find((p) => p > 0 && p < 1) ?? 0;
  const texture = textures[index];
  if (!texture || textures.some((one) => !one)) return null;

  const { boxes } = scenes[index]!;
  const places = arrange(boxes, AREA);
  const float = (i: number) => (index === 0 ? 10 * Math.sin(frame * 0.07 + i * 1.7) * outs[0]! : 0);
  return (
    <AppPhone
      texture={texture}
      phone={{ y: 1290, scale: 1.9 }}
      rise={rise}
      sway={Math.sin(frame * 0.035)}
      spin={spin}
      cards={boxes.map((box, i) => ({
        box,
        out: outs[index]!,
        to: { ...places[i]!, y: places[i]!.y + float(i) },
        glow: i % 2 ? color.pink : color.cyan,
        lift: boxes.length > 2 ? 0.6 : 1,
        dim: 0.6 / boxes.length,
      }))}
    />
  );
};

const Line: React.FC<{ index: number; children: string }> = ({ index, children }) => {
  const frame = useCurrentFrame();
  const shown = useRise(time.lineAt[index]!);
  const next = time.lineAt[index + 1];
  const left = next === undefined ? 1 : interpolate(frame, [next - 10, next - 2], [1, 0], clamp);
  return (
    <Block
      name={`line ${index + 1}`}
      top={1400}
      height={140}
      style={{ textAlign: "center", fontSize: 60, lineHeight: 1.15, fontWeight: 750, letterSpacing: "-0.015em", textWrap: "balance", opacity: shown * left, translate: `0 ${(1 - shown) * 40}px` }}
    >
      {children}
    </Block>
  );
};

export const Feature: React.FC<FeatureProps> = ({ lang, hook, lines, scenes, endCard }) => {
  const reading = useRise(time.phoneAt, 30);
  return (
    <Stage endAt={time.endAt} music="flow" endCard={{ ...endCard, line: strings[lang].featureLine }}>
      <SoftHelix back={reading} />
      <AppLayer top={408} line>
        <Tour scenes={scenes.map(({ file, boxes }) => ({ file: screenFile(file, lang), boxes }))} />
      </AppLayer>
      <Hook>{hook}</Hook>
      {lines.map((line, i) => (
        <Line key={line} index={i}>
          {line}
        </Line>
      ))}

      <Sound name="move" at={time.landAt + 10} />
      <Sound name="reveal" at={time.cardsAt[1]!} volume={0.6} />
      <Sound name="reveal" at={time.cardsAt[2]!} volume={0.6} />
    </Stage>
  );
};
