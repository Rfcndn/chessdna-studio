import { useMemo } from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { capturedSquare, castlingRook, placed, type Ply } from "../lib/chess.ts";
import { color } from "../theme.ts";
import { pieceGeometry, type PieceType } from "./pieces.ts";

export const MOVE_FRAMES = 16;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const glide = Easing.bezier(0.45, 0, 0.15, 1);

export type Side = "w" | "b";

/** Centre of a square; the shown side sits at +z. */
export const squareAt = (square: string, bottom: Side): [x: number, z: number] => {
  const file = square.charCodeAt(0) - 97;
  const rank = Number(square[1]) - 1;
  return bottom === "w" ? [file - 3.5, 3.5 - rank] : [3.5 - file, rank - 3.5];
};

const tiles = (dark: boolean) => {
  const parts: THREE.BufferGeometry[] = [];
  for (let x = 0; x < 8; x++) {
    for (let z = 0; z < 8; z++) {
      if ((x + z) % 2 === (dark ? 1 : 0)) {
        parts.push(new RoundedBoxGeometry(0.985, 0.2, 0.985, 2, 0.03).translate(x - 3.5, -0.1, z - 3.5));
      }
    }
  }
  return mergeGeometries(parts);
};

const RIM = 4.3;

/** The light around the board. `left` 1 → 0 makes it a countdown. */
const Rim: React.FC<{ left: number; tint: string; power: number }> = ({ left, tint, power }) => {
  const hot = new THREE.Color(tint).multiplyScalar(power);
  return (
    <>
      {[0, 1, 2, 3].map((side) => {
        // Runs clockwise from the far left corner.
        const share = Math.min(1, Math.max(0, left * 4 - side));
        if (share <= 0) return null;
        const length = RIM * 2 * share;
        return (
          <group key={side} rotation={[0, (-side * Math.PI) / 2, 0]}>
            <mesh position={[-RIM + length / 2, -0.12, -RIM]}>
              <boxGeometry args={[length, 0.05, 0.05]} />
              <meshBasicMaterial color={hot} toneMapped={false} />
            </mesh>
            <mesh position={[-RIM + length / 2, -0.115, -RIM]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[length, 0.7]} />
              <shaderMaterial
                transparent
                depthWrite={false}
                blending={THREE.AdditiveBlending}
                uniforms={{ tint: { value: new THREE.Color(tint) }, power: { value: power } }}
                vertexShader="varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }"
                fragmentShader="uniform vec3 tint; uniform float power; varying vec2 vUv; void main(){ float d = abs(vUv.y - 0.5) * 2.0; gl_FragColor = vec4(tint, pow(1.0 - d, 3.0) * 0.45 * power); }"
              />
            </mesh>
          </group>
        );
      })}
    </>
  );
};

const Mark: React.FC<{ at: [number, number]; tint: string; power: number }> = ({ at, tint, power }) => (
  <mesh position={[at[0], 0.006, at[1]]} rotation={[-Math.PI / 2, 0, 0]}>
    <planeGeometry args={[0.96, 0.96]} />
    <shaderMaterial
      transparent
      depthWrite={false}
      uniforms={{ tint: { value: new THREE.Color(tint) }, power: { value: power } }}
      vertexShader="varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }"
      fragmentShader="uniform vec3 tint; uniform float power; varying vec2 vUv; void main(){ vec2 d = abs(vUv - 0.5) * 2.0; float edge = pow(max(d.x, d.y), 6.0); gl_FragColor = vec4(tint * (0.85 + edge * 0.6), (0.5 + 0.5 * edge) * power); }"
    />
  </mesh>
);

/** A ring that runs outwards when a piece lands. */
const Shock: React.FC<{ at: [number, number]; since: number; tint: string; reach: number; length: number }> = ({
  at,
  since,
  tint,
  reach,
  length,
}) => {
  if (since < 0 || since > length) return null;
  const p = Easing.out(Easing.cubic)(since / length);
  return (
    <mesh position={[at[0], 0.02, at[1]]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.3 + p * reach * 0.95, 0.34 + p * reach, 64]} />
      <meshBasicMaterial
        color={tint}
        transparent
        opacity={(1 - p) * 0.85}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  );
};

type Props = {
  plies: Ply[];
  /** Start frame of each ply. */
  starts: number[];
  /** Plies from this index on are the solution. */
  solutionFrom: number;
  bottom: Side;
  /** Countdown shown by the rim, 1 → 0. */
  left: number;
  rimPower: number;
  /** From this frame on only the pieces on `focus` stay lit. */
  spotlightAt: number;
  focus: string[];
  /** Square of the mated king. */
  mated: string | null;
};

export const Board3D: React.FC<Props> = ({ plies, starts, solutionFrom, bottom, left, rimPower, spotlightAt, focus, mated }) => {
  const frame = useCurrentFrame();
  const light = useMemo(() => tiles(false), []);
  const dark = useMemo(() => tiles(true), []);
  const slab = useMemo(() => new RoundedBoxGeometry(RIM * 2 + 0.24, 0.42, RIM * 2 + 0.24, 4, 0.12), []);

  let index = -1;
  while (index + 1 < plies.length && frame >= starts[index + 1]!) index++;
  const ply = index >= 0 ? plies[index]! : null;
  const since = ply ? frame - starts[index]! : 0;
  const progress = interpolate(since, [0, MOVE_FRAMES], [0, 1], { ...clamp, easing: glide });
  const moving = ply !== null && since < MOVE_FRAMES;

  const travel = new Map<string, string>();
  if (ply && moving) {
    travel.set(ply.from, ply.to);
    const rook = castlingRook(ply);
    if (rook) travel.set(rook.from, rook.to);
  }
  const taken = ply && moving ? capturedSquare(ply) : null;
  const pieces = placed(ply ? (moving ? ply.before : ply.after) : plies[0]!.before);
  const tint = index >= solutionFrom ? (plies[index]!.color === plies[1]!.color ? color.cyan : color.dim) : color.lastMove;
  const spot = interpolate(frame, [spotlightAt, spotlightAt + 14], [0, 1], clamp);
  const pulse = 0.75 + 0.25 * Math.sin((frame - spotlightAt) * 0.22);

  return (
    <group>
      <mesh geometry={slab} position={[0, -0.34, 0]} receiveShadow>
        <meshStandardMaterial color="#12181c" roughness={0.35} metalness={0.5} />
      </mesh>
      <mesh geometry={light} receiveShadow>
        <meshStandardMaterial color="#9fb0bb" roughness={0.42} metalness={0.05} />
      </mesh>
      <mesh geometry={dark} receiveShadow>
        <meshStandardMaterial color="#33495a" roughness={0.38} metalness={0.15} />
      </mesh>
      <Rim left={left} tint={color.cyan} power={rimPower} />

      {ply &&
        [ply.from, ply.to].map((square, i) => (
          <Mark
            key={square}
            at={squareAt(square, bottom)}
            tint={tint}
            power={(i ? progress : 1) * (i ? 0.85 : 0.5) * (square === ply.to ? 1 : 1 - 0.6 * spot)}
          />
        ))}
      {mated && spot > 0 && <Mark at={squareAt(mated, bottom)} tint={color.pink} power={spot * pulse} />}

      {pieces.map(({ square, code }) => {
        const [fx, fz] = squareAt(square, bottom);
        const target = travel.get(square);
        const [tx, tz] = target ? squareAt(target, bottom) : [fx, fz];
        const lift = target ? Math.sin(Math.PI * progress) * (code[1] === "N" ? 1.3 : 0.55) : 0;
        const gone = square === taken ? interpolate(since, [MOVE_FRAMES * 0.45, MOVE_FRAMES * 0.9], [1, 0], clamp) : 1;
        const white = code[0] === "w";
        const lit = focus.includes(square) ? 1 : 1 - 0.72 * spot;
        const base = new THREE.Color(white ? "#fff1d8" : "#39434b")
          .multiplyScalar(lit)
          .lerp(new THREE.Color(color.pink), square === mated ? 0.5 * spot : 0);
        const isMated = square === mated && spot > 0;
        return (
          <mesh
            key={square}
            geometry={pieceGeometry(code[1] as PieceType)}
            position={[fx + (tx - fx) * progress, lift, fz + (tz - fz) * progress]}
            // Only knights have a front; they show their profile, or nobody recognises them from above.
            rotation={[0, white === (bottom === "w") ? -1.25 : 1.25 + Math.PI, 0]}
            scale={gone}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color={base}
              roughness={white ? 0.32 : 0.24}
              metalness={white ? 0.02 : 0.25}
              envMapIntensity={lit * (white ? 0.75 : 1.9)}
              emissive={isMated ? color.pink : color.bg}
              emissiveIntensity={isMated ? 0.35 * spot * pulse : 0}
            />
          </mesh>
        );
      })}

      {plies.map((p, i) =>
        i >= solutionFrom && p.color === plies[1]!.color ? (
          <Shock
            key={i}
            at={squareAt(p.to, bottom)}
            since={frame - starts[i]! - MOVE_FRAMES + 2}
            tint={color.cyan}
            reach={i === plies.length - 1 ? 3.2 : 1.4}
            length={i === plies.length - 1 ? 34 : 18}
          />
        ) : null,
      )}
    </group>
  );
};

export const BoardLights: React.FC = () => (
  <>
    <directionalLight
      position={[-4.5, 11, 4]}
      intensity={2.1}
      color="#fff6ea"
      castShadow
      shadow-mapSize={[1024, 1024]}
      shadow-camera-left={-7}
      shadow-camera-right={7}
      shadow-camera-top={7}
      shadow-camera-bottom={-7}
      shadow-camera-near={2}
      shadow-camera-far={26}
      shadow-bias={-0.0004}
      shadow-normalBias={0.02}
      shadow-radius={3}
    />
    <directionalLight position={[3, 4, 10]} intensity={0.55} color="#dcecff" />
    <pointLight position={[-8, 3, -5]} intensity={55} color={color.cyan} />
    <pointLight position={[8, 3, -6]} intensity={38} color={color.pink} />
  </>
);
