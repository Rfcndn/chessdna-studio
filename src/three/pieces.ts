// Staunton-like pieces built in code, so no 3D model needs a licence.
// Unit: one board square. Every piece stands on y = 0 and faces -z.
import * as THREE from "three";
import { mergeGeometries, toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";

export type PieceType = "P" | "R" | "N" | "B" | "Q" | "K";

type Point = [radius: number, y: number];

const SEGMENTS = 40;

const ready = (geometry: THREE.BufferGeometry): THREE.BufferGeometry => {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry;
  flat.deleteAttribute("uv");
  return flat;
};

/** Turns a profile around the y axis; corners sharper than ~35° stay sharp. */
const lathe = (points: Point[]) =>
  ready(
    toCreasedNormals(
      new THREE.LatheGeometry(
        points.map(([r, y]) => new THREE.Vector2(r, y)),
        SEGMENTS,
      ),
      0.6,
    ),
  );

/** Points of a smooth curve through the given ones. */
const curve = (points: Point[], count = 18): Point[] =>
  new THREE.SplineCurve(points.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(count).map((p) => [p.x, p.y]);

/** A rounded ring, the "collar" between body and head. */
const collar = (radius: number, y: number, thickness: number): Point[] =>
  Array.from({ length: 9 }, (_, i) => {
    const a = -Math.PI / 2 + (i / 8) * Math.PI;
    return [radius + Math.cos(a) * thickness, y + thickness + Math.sin(a) * thickness];
  });

const base = (r: number): Point[] => [[0, 0], [r, 0], ...collar(r - 0.02, 0.0, 0.055), [r - 0.05, 0.12], ...collar(r - 0.085, 0.13, 0.03)];

const ball = (r: number, x: number, y: number, z: number) =>
  ready(new THREE.SphereGeometry(r, r > 0.1 ? 28 : 14, r > 0.1 ? 18 : 10).translate(x, y, z));

const pawn = () => [
  lathe([
    ...base(0.31),
    ...curve([
      [0.22, 0.2],
      [0.13, 0.34],
      [0.095, 0.5],
    ]),
    ...collar(0.13, 0.5, 0.025),
    [0.08, 0.56],
    [0, 0.56],
  ]),
  ball(0.155, 0, 0.68, 0),
];

const rook = () => {
  const parts = [
    lathe([
      ...base(0.35),
      ...curve([
        [0.25, 0.2],
        [0.185, 0.38],
        [0.175, 0.62],
      ]),
      ...collar(0.21, 0.62, 0.025),
      [0.255, 0.7],
      [0.255, 0.8],
      [0.165, 0.8],
      [0.165, 0.76],
      [0, 0.76],
    ]),
  ];
  for (let i = 0; i < 6; i++) {
    const shape = new THREE.Shape();
    const from = (i / 6) * Math.PI * 2;
    const to = from + 0.72;
    shape.absarc(0, 0, 0.255, from, to, false);
    shape.absarc(0, 0, 0.165, to, from, true);
    const tooth = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false, curveSegments: 10 });
    parts.push(ready(toCreasedNormals(tooth.rotateX(-Math.PI / 2).translate(0, 0.8, 0), 0.6)));
  }
  return parts;
};

const bishop = () => {
  const head: Point[] = curve(
    [
      [0.075, 0.86],
      [0.165, 0.97],
      [0.135, 1.12],
      [0.045, 1.24],
    ],
    22,
  );
  return [
    lathe([
      ...base(0.34),
      ...curve([
        [0.24, 0.2],
        [0.135, 0.42],
        [0.095, 0.74],
      ]),
      ...collar(0.15, 0.74, 0.022),
      ...collar(0.115, 0.79, 0.022),
      ...head,
      [0, 1.245],
    ]),
    ball(0.055, 0, 1.28, 0),
  ];
};

const queen = () => {
  const parts = [
    lathe([
      ...base(0.37),
      ...curve([
        [0.27, 0.2],
        [0.15, 0.48],
        [0.105, 0.92],
      ]),
      ...collar(0.17, 0.92, 0.024),
      ...collar(0.13, 0.975, 0.022),
      ...curve([
        [0.1, 1.03],
        [0.135, 1.18],
        [0.225, 1.34],
      ]),
      [0.185, 1.34],
      ...curve(
        [
          [0.175, 1.3],
          [0.1, 1.35],
          [0, 1.4],
        ],
        8,
      ),
    ]),
    ball(0.07, 0, 1.44, 0),
  ];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    parts.push(ball(0.042, Math.cos(a) * 0.208, 1.36, Math.sin(a) * 0.208));
  }
  return parts;
};

const king = () => {
  const bar = (w: number, h: number, y: number) => ready(new THREE.BoxGeometry(w, h, 0.07).translate(0, y, 0));
  return [
    lathe([
      ...base(0.38),
      ...curve([
        [0.28, 0.2],
        [0.165, 0.5],
        [0.12, 1.0],
      ]),
      ...collar(0.185, 1.0, 0.025),
      ...collar(0.145, 1.055, 0.023),
      ...curve([
        [0.115, 1.11],
        [0.15, 1.26],
        [0.215, 1.42],
      ]),
      ...curve(
        [
          [0.2, 1.45],
          [0.12, 1.5],
          [0.06, 1.53],
        ],
        8,
      ),
      [0, 1.53],
    ]),
    bar(0.075, 0.26, 1.64),
    bar(0.21, 0.075, 1.67),
  ];
};

const knight = () => {
  // Side view of the head, nose to -x; turned to face -z below.
  const s = new THREE.Shape();
  s.moveTo(0.23, 0);
  s.bezierCurveTo(0.29, 0.22, 0.31, 0.5, 0.19, 0.72);
  s.bezierCurveTo(0.14, 0.82, 0.06, 0.88, -0.01, 0.9);
  s.lineTo(-0.045, 1.0);
  s.lineTo(-0.1, 0.885);
  s.bezierCurveTo(-0.17, 0.85, -0.2, 0.8, -0.23, 0.73);
  s.bezierCurveTo(-0.27, 0.65, -0.33, 0.58, -0.37, 0.51);
  s.bezierCurveTo(-0.4, 0.45, -0.37, 0.38, -0.31, 0.375);
  s.bezierCurveTo(-0.27, 0.37, -0.25, 0.4, -0.21, 0.415);
  s.bezierCurveTo(-0.13, 0.43, -0.07, 0.46, -0.03, 0.5);
  s.bezierCurveTo(-0.03, 0.36, -0.13, 0.26, -0.19, 0.16);
  s.bezierCurveTo(-0.22, 0.1, -0.23, 0.05, -0.23, 0);
  s.closePath();
  const depth = 0.17;
  const head = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.075,
    bevelSize: 0.045,
    bevelOffset: -0.03,
    bevelSegments: 7,
    curveSegments: 22,
  }).translate(0, 0, -depth / 2);
  const eye = (z: number) => ball(0.026, -0.14, 0.7, z);
  const parts = [head, eye(0.155), eye(-0.155)].map((g) => g.rotateY(-Math.PI / 2).translate(0, 0.17, 0));
  return [lathe([...base(0.35), [0.25, 0.2], [0, 0.2]]), ready(toCreasedNormals(parts[0]!, 0.75)), ...parts.slice(1).map(ready)];
};

const makers: Record<PieceType, () => THREE.BufferGeometry[]> = { P: pawn, R: rook, N: knight, B: bishop, Q: queen, K: king };
const cache = new Map<PieceType, THREE.BufferGeometry>();

export const pieceGeometry = (type: PieceType): THREE.BufferGeometry => {
  let geometry = cache.get(type);
  if (!geometry) {
    geometry = mergeGeometries(makers[type]());
    cache.set(type, geometry);
  }
  return geometry;
};
