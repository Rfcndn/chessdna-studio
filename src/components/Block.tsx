import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { cancelRender, continueRender, delayRender } from "remotion";
import { fontsLoaded } from "./fonts.ts";

type Props = {
  /** Shown in the error when the content does not fit. */
  name: string;
  top: number;
  height: number;
  left?: number;
  width?: number;
  style?: CSSProperties;
  children: ReactNode;
};

/**
 * A fixed box on the canvas. Text that outgrows it stops the render instead
 * of reaching the published video cut off.
 */
export const Block: React.FC<Props> = ({ name, top, height, left = 72, width = 936, style, children }) => {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const handle = delayRender(`Measuring ${name}`);
    let stale = false;
    void fontsLoaded.then(() => {
      const el = ref.current;
      if (!stale && el && (el.scrollHeight > height + 2 || el.scrollWidth > width + 2)) {
        cancelRender(new Error(`"${name}" does not fit: needs ${el.scrollWidth}x${el.scrollHeight}, has ${width}x${height}`));
      }
      continueRender(handle);
    });
    return () => {
      stale = true;
    };
  });

  return (
    <div ref={ref} style={{ position: "absolute", top, left, width, height, ...style }}>
      {children}
    </div>
  );
};
