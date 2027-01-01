import * as THREE from "three";
import { softPatch } from "./Phone3D.tsx";
import { pieceGeometry, type PieceType } from "./pieces.ts";
import { toX, toY } from "./Studio3D.tsx";

export const PIECE = { white: "#fbf5e4", black: "#1d2320" } as const;

/** Heights of the pieces in src/three/pieces.ts. */
const TALL: Record<PieceType, number> = { P: 0.83, R: 0.92, N: 1.19, B: 1.34, Q: 1.51, K: 1.77 };

/** Scale of a piece that stays inside a square of `size` pixels; a king is still taller than a pawn. */
export const fit = (type: PieceType, size: number): number => ((0.5 + 0.17 * TALL[type]) * size) / 100 / TALL[type];

type Props = {
  type: PieceType;
  white: boolean;
  /** Foot of the piece in pixels. */
  x: number;
  y: number;
  /** 1: a square is 100 pixels wide. */
  scale: number;
  /** Rotation around its own axis; 0 shows a knight's profile. */
  turn?: number;
  z?: number;
};

/** A piece that stands on a flat square, seen slightly from above. */
export const Standing: React.FC<Props> = ({ type, white, x, y, scale, turn = 0, z = 0 }) => (
  <group position={[toX(x), toY(y), z]} rotation={[0.3, 0, 0]} scale={scale}>
    <mesh position={[0.1, 0.005, 0.02]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.3, 1.5, 1]}>
      <planeGeometry />
      <meshBasicMaterial map={softPatch()} color="#08140e" transparent opacity={0.5} depthWrite={false} />
    </mesh>
    <mesh geometry={pieceGeometry(type)} rotation={[0, -1.25 + turn, 0]}>
      <meshStandardMaterial color={new THREE.Color(white ? PIECE.white : PIECE.black)} roughness={white ? 0.42 : 0.3} metalness={white ? 0 : 0.1} envMapIntensity={white ? 0.55 : 1.15} />
    </mesh>
  </group>
);
