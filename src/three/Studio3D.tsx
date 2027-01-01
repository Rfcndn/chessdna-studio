import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { useMemo, type ReactNode } from "react";
import * as THREE from "three";
import { color, HEIGHT, WIDTH } from "../theme.ts";

export type View = {
  /** Where the camera looks. */
  target: [number, number, number];
  /** Degrees above the ground and around the target. */
  elevation: number;
  azimuth: number;
  distance: number;
  fov: number;
};

/** With this view one unit is 100 pixels on the plane z = 0. */
export const FLAT: View = { target: [0, 0, 0], elevation: 0, azimuth: 0, distance: HEIGHT / 200 / Math.tan((15 * Math.PI) / 180), fov: 30 };
export const toX = (px: number) => (px - WIDTH / 2) / 100;
export const toY = (px: number) => (HEIGHT / 2 - px) / 100;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const mixViews = (a: View, b: View, t: number): View => ({
  target: [0, 1, 2].map((i) => lerp(a.target[i]!, b.target[i]!, t)) as View["target"],
  elevation: lerp(a.elevation, b.elevation, t),
  azimuth: lerp(a.azimuth, b.azimuth, t),
  distance: lerp(a.distance, b.distance, t),
  fov: lerp(a.fov, b.fov, t),
});

/** The camera is a pure function of the frame: no state between frames. */
const Camera: React.FC<{ view: View }> = ({ view }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const up = THREE.MathUtils.degToRad(view.elevation);
  const around = THREE.MathUtils.degToRad(view.azimuth);
  const [x, y, z] = view.target;
  camera.position.set(
    x + Math.sin(around) * Math.cos(up) * view.distance,
    y + Math.sin(up) * view.distance,
    z + Math.cos(around) * Math.cos(up) * view.distance,
  );
  camera.fov = view.fov;
  camera.aspect = WIDTH / HEIGHT;
  camera.near = 0.5;
  camera.far = 120;
  camera.lookAt(x, y, z);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  return null;
};

/** Light panels around the scene; their reflections make the pieces look polished. */
const Reflections: React.FC<{ strength: number }> = ({ strength }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const texture = useMemo(() => {
    const room = new THREE.Scene();
    room.background = new THREE.Color("#3a4740");
    const panel = (hex: string, power: number, size: [number, number], at: [number, number, number]) => {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(...size),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(power), side: THREE.DoubleSide }),
      );
      mesh.position.set(...at);
      mesh.lookAt(0, 0, 0);
      room.add(mesh);
    };
    panel("#ffffff", 7, [5, 3], [2, 8, 3]);
    panel("#fff6e6", 3, [2, 7], [7, 3, 4]);
    panel("#ffffff", 4, [1.6, 8], [-8, 2, 1]);
    panel("#eef1e1", 3, [1.6, 8], [7, 2, -6]);
    panel("#eef1e1", 2, [8, 1.4], [-2, 3, -9]);
    const generator = new THREE.PMREMGenerator(gl);
    const result = generator.fromScene(room, 0.03).texture;
    generator.dispose();
    return result;
  }, [gl]);
  scene.environment = texture;
  scene.environmentIntensity = strength;
  return null;
};

/** Daylight from the upper left, for pieces and phones in the flat view. */
export const StudioLights: React.FC = () => (
  <>
    <directionalLight position={[-5, 7, 8]} intensity={2} color="#fffaf0" />
    <directionalLight position={[6, 1, 5]} intensity={0.5} color="#eef1e1" />
  </>
);

type Props = { view: View; reflections?: number; fog?: [near: number, far: number]; children: ReactNode };

export const Studio3D: React.FC<Props> = ({ view, reflections = 0.75, fog, children }) => (
  <ThreeCanvas
    width={WIDTH}
    height={HEIGHT}
    shadows="soft"
    dpr={1}
    gl={{ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 1 }}
    style={{ position: "absolute", inset: 0 }}
  >
    {fog && <fog attach="fog" args={[color.green, ...fog]} />}
    <Camera view={view} />
    <Reflections strength={reflections} />
    {children}
  </ThreeCanvas>
);
