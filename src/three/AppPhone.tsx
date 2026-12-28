import type * as THREE from "three";
import { screens, type Box } from "../lib/screens.ts";
import { FLAT, toX, toY } from "./Helix3D.tsx";
import { Phone3D, ScreenCard } from "./Phone3D.tsx";

export type FlyingCard = {
  box: Box;
  /** 0: part of the screen, 1: floating at `to`. */
  out: number;
  /** Centre on the canvas in pixels, and pixels per unit of the screen. */
  to: { x?: number; y: number; scale: number };
  glow?: string;
  /** Strength of glow and shadow. */
  lift?: number;
  /** How much it darkens the phone behind it. */
  dim?: number;
};

type Props = {
  texture: THREE.Texture;
  /** Centre and size when it stands still, in pixels. */
  phone: { x?: number; y: number; scale: number };
  /** 0: below the frame, 1: in place. */
  rise: number;
  /** Slow swing, -1 to 1. */
  sway: number;
  /** Side it comes in from: 1 or -1. */
  from?: number;
  /** 0 → 1 turns it once around; change the texture at 0.5. */
  spin?: number;
  cards: FlyingCard[];
};

/** The phone with a screen of the app, and the cards that come out of it. */
export const AppPhone: React.FC<Props> = ({ texture, phone, rise, sway, from = 1, spin = 0, cards }) => {
  const { x: phoneX = 540, scale } = phone;
  const phoneY = phone.y + (1 - rise) * 1500;
  const light = cards.reduce((sum, { dim = 0, out }) => sum - dim * out, 1);
  const turned = spin < 0.5 ? spin * Math.PI : (spin - 1) * Math.PI;
  return (
    <>
      <Phone3D
        screen={texture}
        light={light}
        position={[toX(phoneX), toY(phoneY), -1]}
        rotation={[-0.5 * (1 - rise), from * (-0.9 * (1 - rise) - 0.08 * sway * rise) + turned, from * 0.12 * (1 - rise)]}
        scale={(scale / 100) * (1 + 1 / FLAT.distance)}
      />
      {cards.map(({ box, out, to, glow, lift = 1 }, i) => {
        if (out <= 0) return null;
        const [x, y, w, h] = box;
        const homeX = phoneX + (x + w / 2 - screens.width / 2) * scale;
        const homeY = phoneY + (y + h / 2 - screens.height / 2) * scale;
        const z = 0.3 + 1.2 * out;
        return (
          <ScreenCard
            key={i}
            screen={texture}
            box={box}
            glow={glow}
            lift={lift * out}
            position={[toX(homeX + ((to.x ?? 540) - homeX) * out), toY(homeY + (to.y - homeY) * out), z]}
            rotation={[0.28 * Math.sin(Math.PI * out), 0.05 * sway, 0]}
            // Closer to the camera things look larger; the scale takes that back.
            scale={((scale + (to.scale - scale) * out) / 100) * (1 - z / FLAT.distance)}
          />
        );
      })}
    </>
  );
};
