import { useEffect, useMemo, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { screens, type Box } from "../lib/screens.ts";

const W = screens.width;
const H = screens.height;
/** Around the screen, in the units of the screen. */
const BEZEL = 9;
const CORNER = 40;

/** A picture from public/; the frame waits for it. */
export const useScreen = (file: string): THREE.Texture | null => {
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const [handle] = useState(() => delayRender(`Loading ${file}`));
  useEffect(() => {
    new THREE.TextureLoader().load(
      staticFile(file),
      (loaded) => {
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.anisotropy = 8;
        setTexture(loaded);
      },
      undefined,
      () => cancelRender(new Error(`Cannot load public/${file}`)),
    );
  }, [file]);
  useEffect(() => {
    if (texture) continueRender(handle);
  }, [texture, handle]);
  return texture;
};

const roundedShape = (width: number, height: number, radius: number) => {
  const [x, y] = [-width / 2, -height / 2];
  const shape = new THREE.Shape();
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.absarc(x + width - radius, y + radius, radius, -Math.PI / 2, 0);
  shape.lineTo(x + width, y + height - radius);
  shape.absarc(x + width - radius, y + height - radius, radius, 0, Math.PI / 2);
  shape.lineTo(x + radius, y + height);
  shape.absarc(x + radius, y + height - radius, radius, Math.PI / 2, Math.PI);
  shape.lineTo(x, y + radius);
  shape.absarc(x + radius, y + radius, radius, Math.PI, Math.PI * 1.5);
  return shape;
};

/** A piece of the screen, one unit per unit of the screen. */
const cutout = ([x, y, width, height]: Box, radius: number) => {
  const geometry = radius ? new THREE.ShapeGeometry(roundedShape(width, height, radius), 24) : new THREE.PlaneGeometry(width, height);
  const at = geometry.attributes.position!;
  const uv = geometry.attributes.uv!;
  for (let i = 0; i < at.count; i++) uv.setXY(i, (x + width / 2 + at.getX(i)) / W, 1 - (y + height / 2 - at.getY(i)) / H);
  return geometry;
};

/** Soft shadow under something that floats or stands. */
export const softPatch = (() => {
  let texture: THREE.Texture | undefined;
  return () => {
    if (texture) return texture;
    const size = 128;
    const data = new Uint8Array(size * size * 4);
    for (let i = 0; i < size * size; i++) {
      const u = Math.abs(((i % size) + 0.5) / size - 0.5) * 2;
      const v = Math.abs((Math.floor(i / size) + 0.5) / size - 0.5) * 2;
      const edge = (t: number) => 1 - THREE.MathUtils.smoothstep(t, 0.55, 1);
      data.set([255, 255, 255, 255 * edge(u) * edge(v)], i * 4);
    }
    texture = new THREE.DataTexture(data, size, size);
    texture.magFilter = THREE.LinearFilter;
    texture.needsUpdate = true;
    return texture;
  };
})();

type Placed = { position: [number, number, number]; rotation?: [number, number, number]; /** Size of one screen unit. */ scale: number };

/** A phone that shows a screen of the app. Its centre is the origin. */
export const Phone3D: React.FC<Placed & { screen: THREE.Texture; /** A page that opens over it, and how far (0-1). */ next?: { screen: THREE.Texture; shown: number }; /** 0-1 */ light?: number }> = ({
  screen,
  next,
  light = 1,
  position,
  rotation,
  scale,
}) => {
  const parts = useMemo(() => {
    const [w, h] = [W + BEZEL * 2, H + BEZEL * 2];
    const body = new THREE.ExtrudeGeometry(roundedShape(w, h, CORNER + BEZEL), { depth: 20, bevelThickness: 5, bevelSize: 4, bevelSegments: 6, curveSegments: 24 });
    body.translate(0, 0, -25.5);
    return { body, glass: new THREE.ShapeGeometry(roundedShape(w, h, CORNER + BEZEL), 24), screen: cutout([0, 0, W, H], CORNER) };
  }, []);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={parts.body}>
        <meshStandardMaterial color="#39423d" metalness={0.8} roughness={0.35} envMapIntensity={1.1} />
      </mesh>
      <mesh geometry={parts.glass} position={[0, 0, 0]}>
        <meshBasicMaterial color="#020304" />
      </mesh>
      <mesh geometry={parts.screen} position={[0, 0, 0.6]}>
        <meshBasicMaterial map={screen} color={new THREE.Color().setScalar(light)} toneMapped={false} />
      </mesh>
      {next && next.shown > 0 && (
        <mesh geometry={parts.screen} position={[0, 0, 0.9]}>
          <meshBasicMaterial map={next.screen} color={new THREE.Color().setScalar(light)} transparent opacity={next.shown} toneMapped={false} />
        </mesh>
      )}
      <mesh position={[0, H / 2 - 17, 1.4]}>
        <circleGeometry args={[6.5, 32]} />
        <meshBasicMaterial color="#000" />
      </mesh>
    </group>
  );
};

/** A card that has come out of the screen, still the app's own pixels. */
export const ScreenCard: React.FC<Placed & { screen: THREE.Texture; box: Box; /** 0-1 */ lift: number }> = ({
  screen,
  box,
  lift,
  position,
  rotation,
  scale,
}) => {
  const geometry = useMemo(() => cutout(box, 0), [box]);
  const [, , width, height] = box;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, -14, -8]} scale={[width + 90, height + 90, 1]}>
        <planeGeometry />
        <meshBasicMaterial map={softPatch()} color="#08140e" transparent opacity={0.6 * lift} depthWrite={false} />
      </mesh>
      <mesh geometry={geometry}>
        <meshBasicMaterial map={screen} toneMapped={false} />
      </mesh>
    </group>
  );
};
