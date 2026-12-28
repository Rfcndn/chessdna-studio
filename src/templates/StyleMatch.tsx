import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { AppLayer } from "../components/AppLayer.tsx";
import { Block } from "../components/Block.tsx";
import { SoftHelix } from "../components/SoftHelix.tsx";
import { Sound } from "../components/Sound.tsx";
import { Hook, Stage, useRise } from "../components/Stage.tsx";
import type { StyleMatchProps } from "../lib/resolve.ts";
import { screenFile, type StyleScreen } from "../lib/screens.ts";
import { styleMatchTiming as time } from "../lib/timing.ts";
import { color, styleColor } from "../theme.ts";
import { AppPhone } from "../three/AppPhone.tsx";
import { haloMaterial } from "../three/glow.ts";
import { FLAT, HelixLights, toX, toY } from "../three/Helix3D.tsx";
import { useScreen } from "../three/Phone3D.tsx";
import { pieceGeometry, type PieceType } from "../three/pieces.ts";
import { Studio3D } from "../three/Studio3D.tsx";

/** Foot of the first piece, and the distance to the next one. */
const FIRST_Y = 652;
const ROW = 206;
/** The tall pieces would touch the row above. */
const scaleOf = (type: PieceType) => (type === "Q" || type === "K" ? 1.1 : 1.24);

/** A dark figure until its clue is out, then it stands in the light. */
const Figure: React.FC<{ index: number; type: PieceType; accent: string; claimed: number }> = ({ index, type, accent, claimed }) => {
  const frame = useCurrentFrame();
  const at = time.firstClue + index * time.step;
  const p = useRise(at, 22);
  const tint = new THREE.Color("#46535c").lerp(new THREE.Color("#fff1d8"), p).lerp(new THREE.Color(accent), claimed * 0.22);
  const glow = new THREE.Color(color.cyan).lerp(new THREE.Color(accent), claimed);
  return (
    <group position={[toX(196), toY(FIRST_Y + index * ROW), 0]} rotation={[0.24, 0, 0]}>
      <mesh
        geometry={pieceGeometry(type)}
        scale={scaleOf(type) * (1 + 0.1 * Math.sin(Math.PI * p))}
        rotation={[0, type === "N" ? -1.1 + 0.35 * Math.sin(frame * 0.03) : frame * 0.02 + (1 - p) * 1.2, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={tint}
          roughness={0.28}
          metalness={0.05}
          envMapIntensity={0.55 + 0.5 * p}
          emissive={accent}
          emissiveIntensity={0.14 * claimed}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <torusGeometry args={[0.6, 0.02, 12, 72]} />
        <meshBasicMaterial color={glow} transparent opacity={0.15 + 0.85 * p} toneMapped={false} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} material={haloMaterial(`#${glow.getHexString()}`, 0.5 * p, 2)}>
        <torusGeometry args={[0.6, 0.12, 16, 72]} />
      </mesh>
    </group>
  );
};

const Clue: React.FC<{ index: number; children: string }> = ({ index, children }) => {
  const p = useRise(time.firstClue + index * time.step);
  const box = { top: FIRST_Y + index * ROW - 176, height: 170, left: 330, width: 678 };
  const type = {
    fontSize: 64,
    lineHeight: 1.14,
    fontWeight: 750,
    letterSpacing: "-0.015em",
    alignContent: "center",
    textWrap: "balance",
  } as const;
  return (
    <>
      <div style={{ position: "absolute", ...box, ...type, fontSize: 84, color: color.dim, opacity: 0.55 * (1 - p) }}>?</div>
      <Block
        name={`clue ${index + 1}`}
        {...box}
        style={{ ...type, ...(children.length > 36 && { fontSize: 56, fontStretch: "88%" }), opacity: p, translate: `${(1 - p) * 60}px 0` }}
      >
        {children}
      </Block>
    </>
  );
};

/** Size of one screen unit while the card or a row floats in front. */
const CARD_SCALE = 2.52;
const ROW_SCALE = 2.12;
const CARD_TOP = 440;

const AppReveal: React.FC<{ screen: StyleScreen; file: string; accent: string }> = ({ screen, file, accent }) => {
  const frame = useCurrentFrame();
  const texture = useScreen(file);
  const rise = useRise(time.revealAt, 34);
  const card = useRise(time.cardAt, 26);
  const rows = [useRise(time.namesAt, 22), useRise(time.namesAt + 13, 22), useRise(time.namesAt + 26, 22)];
  if (!texture) return null;
  const cardHeight = screen.card[3] * CARD_SCALE;
  const rowHeight = screen.rows[0]![3] * ROW_SCALE;
  const firstRow = CARD_TOP + cardHeight + 22 + rowHeight / 2;
  return (
    <AppPhone
      texture={texture}
      phone={{ y: 1330, scale: 2.02 }}
      rise={rise}
      sway={Math.sin((frame - time.revealAt) * 0.035)}
      cards={[
        { box: screen.card, out: card, to: { y: CARD_TOP + cardHeight / 2, scale: CARD_SCALE }, glow: accent, dim: 0.6 },
        ...screen.rows.map((box, i) => ({
          box,
          out: rows[i]!,
          to: { y: firstRow + i * (rowHeight + 12), scale: ROW_SCALE },
          lift: i ? 0.45 : 1,
          dim: i === 2 ? 0.28 : 0,
        })),
      ]}
    />
  );
};

export const StyleMatch: React.FC<StyleMatchProps> = ({ lang, hook, clues, pieces, screen, endCard }) => {
  const accent = styleColor[screen.style];
  // The clues make room for the app.
  const gone = useRise(time.revealAt + 4, 18);
  const reveal = useRise(time.revealAt);
  const reading = useRise(time.firstClue - 16, 30);

  return (
    <Stage endAt={time.endAt} music="flow" endCard={endCard} accent={accent} flood={reveal}>
      <SoftHelix back={reading} />
      <div style={{ position: "absolute", inset: 0, opacity: 1 - gone, translate: `0 ${-90 * gone}px` }}>
        {gone < 1 && (
          <Studio3D view={FLAT} reflections={0.8}>
            <HelixLights />
            {pieces.map((piece, i) => (
              <Figure key={i} index={i} type={piece} accent={accent} claimed={reveal} />
            ))}
          </Studio3D>
        )}
        {clues.map((clue, i) => (
          <Clue key={clue} index={i}>
            {clue}
          </Clue>
        ))}
      </div>
      {reveal > 0 && (
        <AppLayer top={408}>
          <AppReveal screen={screen} file={screenFile(screen.file, lang)} accent={accent} />
        </AppLayer>
      )}
      <Hook>{hook}</Hook>

      {clues.map((clue, i) => (
        <Sound key={clue} name="tick" at={time.firstClue + i * time.step} />
      ))}
      <Sound name="reveal" at={time.cardAt} volume={0.7} />
      {screen.rows.map((_, i) => (
        <Sound key={i} name="tick" at={time.namesAt + i * 13 + 4} volume={0.6} />
      ))}
    </Stage>
  );
};
