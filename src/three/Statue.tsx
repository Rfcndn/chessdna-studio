import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { haloMaterial } from "./glow.ts";
import { toX, toY } from "./Helix3D.tsx";
import { pieceGeometry, type PieceType } from "./pieces.ts";

type Props = {
  type: PieceType;
  /** Foot of the piece in pixels. */
  x: number;
  y: number;
  scale: number;
  tint: string;
  /** Colour of the ring at its foot. */
  glow: string;
  /** 0: a dark figure, 1: in the light. */
  lit: number;
  /** Part of the ring that is left, 1 → 0 makes it a countdown. */
  ring?: number;
};

/** One large piece on a ring of light. */
export const Statue: React.FC<Props> = ({ type, x, y, scale, tint, glow, lit, ring = 1 }) => {
  const frame = useCurrentFrame();
  const body = new THREE.Color("#1b242a").lerp(new THREE.Color(tint), lit);
  const arc = Math.max(0.001, ring) * Math.PI * 2;
  return (
    <group position={[toX(x), toY(y), 0]} rotation={[0.2, 0, 0]}>
      <mesh geometry={pieceGeometry(type)} scale={scale} rotation={[0, frame * 0.012, 0]}>
        <meshStandardMaterial color={body} roughness={0.26} metalness={0.12} envMapIntensity={0.8 + 0.35 * lit} emissive={glow} emissiveIntensity={0.06 * lit} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, -Math.PI / 2]} position={[0, -0.02, 0]}>
        <torusGeometry args={[0.5 * scale, 0.03, 12, 96, arc]} />
        <meshBasicMaterial color={glow} toneMapped={false} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, -Math.PI / 2]} position={[0, -0.02, 0]} material={haloMaterial(glow, 0.45, 2)}>
        <torusGeometry args={[0.5 * scale, 0.16, 16, 96, arc]} />
      </mesh>
    </group>
  );
};
