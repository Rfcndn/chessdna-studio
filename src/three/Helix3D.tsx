import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { color, HEIGHT, WIDTH } from "../theme.ts";
import { haloMaterial } from "./glow.ts";
import type { View } from "./Studio3D.tsx";

/** With this view one unit is 100 pixels on the plane z = 0. */
export const FLAT: View = { target: [0, 0, 0], elevation: 0, azimuth: 0, distance: HEIGHT / 200 / Math.tan((15 * Math.PI) / 180), fov: 30 };
export const toX = (px: number) => (px - WIDTH / 2) / 100;
export const toY = (px: number) => (HEIGHT / 2 - px) / 100;

type Props = {
  /** Pixels on the canvas. */
  x: number;
  radius: number;
  turn: number;
  thickness: number;
  /** Distance between the plain rungs. */
  gap: number;
  /** Rungs that light up: y on the canvas and how lit they are (0-1). */
  rungs?: { y: number; lit: number }[];
  /** 0-1 */
  brightness?: number;
  speed?: number;
  tilt?: number;
  z?: number;
};

/** Beyond the frame on both sides, also when tilted and further away. */
const TOP = -700;
const BOTTOM = 2620;

/** The DNA strand of the logo, running through the whole frame. */
export const Helix3D: React.FC<Props> = ({
  x,
  radius,
  turn,
  thickness,
  gap,
  rungs = [],
  brightness = 1,
  speed = 0.03,
  tilt = 0,
  z = 0,
}) => {
  const frame = useCurrentFrame();
  const r = radius / 100;
  const angle = (px: number) => (px / turn) * Math.PI * 2;

  const { strands, halos, balls, ballHalos } = useMemo(() => {
    const path = (phase: number) =>
      new THREE.CatmullRomCurve3(
        Array.from({ length: 201 }, (_, i) => {
          const px = TOP + ((BOTTOM - TOP) * i) / 200;
          return new THREE.Vector3(Math.sin(angle(px) + phase) * r, toY(px), Math.cos(angle(px) + phase) * r);
        }),
      );
    const tube = (phase: number, width: number) => new THREE.TubeGeometry(path(phase), 700, width / 200, 14);
    return {
      strands: [tube(0, thickness), tube(Math.PI, thickness)],
      halos: [tube(0, thickness * 4.2), tube(Math.PI, thickness * 4.2)],
      balls: new THREE.SphereGeometry((thickness * 0.92) / 100, 24, 16),
      ballHalos: new THREE.SphereGeometry((thickness * 2.6) / 100, 24, 16),
    };
  }, [r, turn, thickness]);

  const tints = [color.cyan, color.pink];
  const glow = useMemo(() => tints.map((t) => haloMaterial(t, 0.34 * brightness, 3)), [brightness]);
  const special = rungs.map((rung) => rung.y);
  const plain: number[] = [];
  for (let y = TOP + gap; y < BOTTOM; y += gap) if (!special.some((s) => Math.abs(s - y) < gap * 0.62)) plain.push(y);

  const rung = (y: number, lit: number, key: string) => (
    <group key={key} position={[0, toY(y), 0]} rotation={[0, angle(y), 0]}>
      {tints.map((tint, i) => {
        const side = i ? -1 : 1;
        const hot = new THREE.Color(tint).lerp(new THREE.Color("#ffffff"), lit * 0.55);
        return (
          <group key={tint}>
            <mesh position={[0, 0, (side * r) / 2]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[(thickness * (0.26 + 0.2 * lit)) / 100, (thickness * (0.26 + 0.2 * lit)) / 100, r, 14]} />
              <meshStandardMaterial
                color={hot}
                emissive={hot}
                emissiveIntensity={(0.16 + 1.7 * lit) * brightness}
                roughness={0.35}
                envMapIntensity={brightness}
              />
            </mesh>
            <mesh geometry={balls} position={[0, 0, side * r]}>
              <meshStandardMaterial
                color={hot}
                emissive={tint}
                emissiveIntensity={(0.35 + 0.9 * lit) * brightness}
                roughness={0.2}
                envMapIntensity={brightness}
              />
            </mesh>
            {lit > 0 && <mesh geometry={ballHalos} position={[0, 0, side * r]} material={glow[i]!} scale={0.6 + 0.6 * lit} />}
          </group>
        );
      })}
    </group>
  );

  return (
    <group position={[toX(x), 0, z]} rotation={[0, 0, tilt]}>
      <group rotation={[0, frame * speed, 0]}>
        {strands.map((geometry, i) => (
          <group key={i}>
            <mesh geometry={geometry}>
              <meshStandardMaterial
                color={new THREE.Color(tints[i]!).multiplyScalar(0.35 + 0.65 * brightness)}
                emissive={tints[i]!}
                emissiveIntensity={0.42 * brightness}
                roughness={0.22}
                metalness={0.1}
                envMapIntensity={brightness}
              />
            </mesh>
            <mesh geometry={halos[i]!} material={glow[i]!} />
          </group>
        ))}
        {plain.map((y) => rung(y, 0, `p${y}`))}
        {rungs.map(({ y, lit }) => rung(y, lit, `s${y}`))}
      </group>
    </group>
  );
};

export const HelixLights: React.FC = () => (
  <>
    <directionalLight position={[-4, 6, 9]} intensity={1.6} />
    <pointLight position={[7, -5, 5]} intensity={60} color={color.pink} />
    <pointLight position={[-7, 5, 4]} intensity={60} color={color.cyan} />
  </>
);
