import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Block } from "../components/Block.tsx";
import { Sound } from "../components/Sound.tsx";
import { Hook, Stage, useRise } from "../components/Stage.tsx";
import type { StyleMatchProps } from "../lib/resolve.ts";
import { screenFile, screens, type Box, type StyleScreen } from "../lib/screens.ts";
import { styleMatchTiming as time } from "../lib/timing.ts";
import { color, styleColor } from "../theme.ts";
import { haloMaterial } from "../three/glow.ts";
import { FLAT, Helix3D, HelixLights, toX, toY } from "../three/Helix3D.tsx";
import { Phone3D, ScreenCard, useScreen } from "../three/Phone3D.tsx";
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
const CARD_TOP = 440;
const ROW_SCALE = 2.12;
/** The phone behind them. */
const PHONE = { x: 540, y: 1330, scale: 2.02 };

const AppReveal: React.FC<{ screen: StyleScreen; file: string; accent: string }> = ({ screen, file, accent }) => {
  const frame = useCurrentFrame();
  const texture = useScreen(file);
  const rise = useRise(time.revealAt, 34);
  const card = useRise(time.cardAt, 26);
  const rows = [useRise(time.namesAt, 22), useRise(time.namesAt + 13, 22), useRise(time.namesAt + 26, 22)];
  if (!texture) return null;

  const sway = Math.sin((frame - time.revealAt) * 0.035);
  const phoneY = PHONE.y + (1 - rise) * 1500;
  /** Where a part of the screen sits while it is still in the phone, in pixels. */
  const home = ([x, y, w, h]: Box) => ({
    x: PHONE.x + (x + w / 2 - screens.width / 2) * PHONE.scale,
    y: phoneY + (y + h / 2 - screens.height / 2) * PHONE.scale,
  });
  const fly = (box: Box, to: { y: number; scale: number }, p: number) => {
    const from = home(box);
    return {
      position: [toX(from.x + (540 - from.x) * p), toY(from.y + (to.y - from.y) * p), 0.3 + 1.2 * p] as [number, number, number],
      // Closer to the camera things look larger; the scale takes that back.
      scale: ((PHONE.scale + (to.scale - PHONE.scale) * p) / 100) * (1 - (0.3 + 1.2 * p) / FLAT.distance),
    };
  };
  const cardHeight = screen.card[3] * CARD_SCALE;
  const rowHeight = screen.rows[0]![3] * ROW_SCALE;
  const firstRow = CARD_TOP + cardHeight + 22 + rowHeight / 2;
  return (
    <>
      <Phone3D
        screen={texture}
        light={1 - 0.6 * card - 0.28 * rows[2]!}
        position={[toX(PHONE.x), toY(phoneY), -1]}
        rotation={[-0.5 * (1 - rise), -0.9 * (1 - rise) - 0.07 * sway * rise, 0.12 * (1 - rise)]}
        scale={(PHONE.scale / 100) * (1 + 1 / FLAT.distance)}
      />
      {card > 0 && (
        <ScreenCard
          screen={texture}
          box={screen.card}
          glow={accent}
          lift={card}
          rotation={[0.25 * Math.sin(Math.PI * card), 0.05 * sway, 0]}
          {...fly(screen.card, { y: CARD_TOP + cardHeight / 2, scale: CARD_SCALE }, card)}
        />
      )}
      {screen.rows.map(
        (row, i) =>
          rows[i]! > 0 && (
            <ScreenCard
              key={i}
              screen={texture}
              box={row}
              lift={rows[i]! * (i ? 0.45 : 1)}
              rotation={[0.3 * Math.sin(Math.PI * rows[i]!), 0.04 * sway, 0]}
              {...fly(row, { y: firstRow + i * (rowHeight + 12), scale: ROW_SCALE }, rows[i]!)}
            />
          ),
      )}
    </>
  );
};

export const StyleMatch: React.FC<StyleMatchProps> = ({ lang, hook, clues, pieces, screen, endCard }) => {
  const accent = styleColor[screen.style];
  // The clues make room for the app.
  const gone = useRise(time.revealAt + 4, 18);
  const reveal = useRise(time.revealAt);
  const reading = useRise(time.firstClue - 16, 30);

  return (
    <Stage endAt={time.endAt} endCard={endCard} accent={accent} flood={reveal}>
      {/* Out of focus behind the text; it steps back as soon as there is something to read. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.62 - 0.44 * reading,
          filter: `blur(${2 + 5 * reading}px)`,
          maskImage: "linear-gradient(180deg, rgb(0 0 0 / 0.15) 330px, #000 480px, #000 1500px, transparent 1880px)",
        }}
      >
        <Studio3D view={FLAT}>
          <HelixLights />
          <Helix3D x={830} radius={360} turn={1300} thickness={24} gap={108} brightness={0.5} speed={0.014} tilt={0.18} z={-8} />
        </Studio3D>
      </div>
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
      <div
        style={{
          position: "absolute",
          inset: 0,
          maskImage: "linear-gradient(180deg, transparent 408px, #000 432px, #000 1560px, rgb(0 0 0 / 0.25) 1760px, transparent 1900px)",
        }}
      >
        {reveal > 0 && (
          <Studio3D view={FLAT} reflections={0.9}>
            <HelixLights />
            <AppReveal screen={screen} file={screenFile(screen.file, lang)} accent={accent} />
          </Studio3D>
        )}
      </div>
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
