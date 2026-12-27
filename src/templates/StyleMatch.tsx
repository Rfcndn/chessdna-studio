import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Block } from "../components/Block.tsx";
import { Sound } from "../components/Sound.tsx";
import { Hook, Stage, useRise } from "../components/Stage.tsx";
import type { StyleMatchProps } from "../lib/resolve.ts";
import { styleMatchTiming as time } from "../lib/timing.ts";
import { strings } from "../strings.ts";
import { color, styleColor } from "../theme.ts";
import { haloMaterial } from "../three/glow.ts";
import { FLAT, Helix3D, HelixLights, toX, toY } from "../three/Helix3D.tsx";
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
        rotation={[0, (type === "N" ? -1.1 + 0.35 * Math.sin(frame * 0.03) : frame * 0.02) + (1 - p) * 1.2, 0]}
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

const Name: React.FC<{ index: number; children: string }> = ({ index, children }) => {
  const p = useRise(time.namesAt + index * 12);
  return (
    <div
      style={{
        fontSize: 62,
        fontWeight: 700,
        lineHeight: 1.22,
        letterSpacing: "-0.01em",
        opacity: p,
        translate: `${(1 - p) * 40}px 0`,
        width: "fit-content",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </div>
  );
};

export const StyleMatch: React.FC<StyleMatchProps> = ({ lang, hook, clues, pieces, style, names, endCard }) => {
  const t = strings[lang];
  const accent = styleColor[style];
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
      <Studio3D view={FLAT} reflections={0.8}>
        <HelixLights />
        {pieces.map((piece, i) => (
          <Figure key={i} index={i} type={piece} accent={accent} claimed={reveal} />
        ))}
      </Studio3D>
      <Hook>{hook}</Hook>
      {clues.map((clue, i) => (
        <Clue key={clue} index={i}>
          {clue}
        </Clue>
      ))}

      <Block
        name="style"
        top={1130}
        height={104}
        style={{
          fontSize: 84,
          lineHeight: 1.2,
          fontWeight: 850,
          letterSpacing: "-0.025em",
          whiteSpace: "nowrap",
          color: accent,
          textShadow: `0 0 60px ${accent}80`,
          opacity: reveal,
          scale: String(0.9 + 0.1 * reveal),
          transformOrigin: "0 50%",
        }}
      >
        {t.styles[style]}
      </Block>
      <Block name="names" top={1248} height={292}>
        <div style={{ fontSize: 40, fontWeight: 500, color: color.dim, opacity: reveal, lineHeight: 1.4 }}>{t.playLikeThis}</div>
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
