import { useCurrentFrame } from "remotion";
import { Block } from "../components/Block.tsx";
import { Helix } from "../components/Helix.tsx";
import { Sound } from "../components/Sound.tsx";
import { Hook, Stage, useRise } from "../components/Stage.tsx";
import type { StyleMatchProps } from "../lib/resolve.ts";
import { styleMatchTiming as time } from "../lib/timing.ts";
import { strings } from "../strings.ts";
import { color, styleColor } from "../theme.ts";

const Clue: React.FC<{ index: number; children: string }> = ({ index, children }) => {
  const p = useRise(time.firstClue + index * time.step);
  const box = { top: 485 + index * 190, height: 150, left: 330, width: 678 };
  const type = { fontSize: 56, lineHeight: 1.25, fontWeight: 700, alignContent: "center", textWrap: "balance" } as const;
  return (
    <>
      <div style={{ position: "absolute", ...box, ...type, color: color.dim, opacity: 0.5 * (1 - p) }}>?</div>
      <Block name={`clue ${index + 1}`} {...box} style={{ ...type, opacity: p, translate: `${(1 - p) * 60}px 0` }}>
        {children}
      </Block>
    </>
  );
};

const Name: React.FC<{ index: number; children: string }> = ({ index, children }) => {
  const p = useRise(time.namesAt + index * 12);
  return (
    <div style={{ fontSize: 60, fontWeight: 700, lineHeight: 1.4, opacity: p, whiteSpace: "nowrap" }}>{children}</div>
  );
};

export const StyleMatch: React.FC<StyleMatchProps> = ({ lang, hook, clues, style, names, endCard }) => {
  const frame = useCurrentFrame();
  const t = strings[lang];
  const reveal = useRise(time.revealAt);

  return (
    <Stage endAt={time.endAt} endCard={endCard}>
      <Hook>{hook}</Hook>
      <Helix
        x={180}
        top={470}
        height={1060}
        radius={88}
        turn={520}
        rungs={[
          ...clues.map((_, i) => ({ y: 560 + i * 190, lit: frame >= time.firstClue + i * time.step ? 1 : 0 })),
          { y: 1130, lit: reveal },
          ...names.map((_, i) => ({ y: 1300 + i * 84, lit: frame >= time.namesAt + i * 12 ? 1 : 0 })),
        ]}
      />
      {clues.map((clue, i) => (
        <Clue key={clue} index={i}>
          {clue}
        </Clue>
      ))}

      <Block
        name="style"
        top={1070}
        height={166}
        left={330}
        width={678}
        style={{ fontSize: 72, lineHeight: 1.12, fontWeight: 900, letterSpacing: "-0.02em", color: styleColor[style], opacity: reveal }}
      >
        {t.styles[style]}
      </Block>
      <Block name="names" top={1236} height={304} left={330} width={678}>
        <div style={{ fontSize: 34, fontWeight: 500, color: color.dim, opacity: reveal, lineHeight: 1.3 }}>{t.playLikeThis}</div>
        {names.map((name, i) => (
          <Name key={name} index={i}>
            {name}
          </Name>
        ))}
      </Block>

      {clues.map((clue, i) => (
        <Sound key={clue} name="tick" at={time.firstClue + i * time.step} />
      ))}
      <Sound name="reveal" at={time.revealAt} volume={0.7} />
    </Stage>
  );
};
