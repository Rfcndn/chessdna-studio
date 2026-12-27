import { Composition } from "remotion";
import "./components/fonts.ts";
import { resolve, type BestMoveProps, type GmDnaProps, type StyleMatchProps } from "./lib/resolve.ts";
import { samples } from "./lib/samples.ts";
import { bestMoveTiming, gmDnaTiming, styleMatchTiming } from "./lib/timing.ts";
import { BestMove } from "./templates/BestMove.tsx";
import { GmDna } from "./templates/GmDna.tsx";
import { StyleMatch } from "./templates/StyleMatch.tsx";
import { FPS, HEIGHT, WIDTH } from "./theme.ts";

const size = { fps: FPS, width: WIDTH, height: HEIGHT };

export const Root: React.FC = () => (
  <>
    <Composition
      id="best-move"
      component={BestMove}
      {...size}
      durationInFrames={300}
      defaultProps={resolve(samples.bestMove, "en").props as BestMoveProps}
      calculateMetadata={({ props }) => ({ durationInFrames: bestMoveTiming(props.puzzle.solution.length).total })}
    />
    <Composition
      id="gm-dna"
      component={GmDna}
      {...size}
      durationInFrames={gmDnaTiming.total}
      defaultProps={resolve(samples.gmDna, "en").props as GmDnaProps}
    />
    <Composition
      id="style-match"
      component={StyleMatch}
      {...size}
      durationInFrames={styleMatchTiming.total}
      defaultProps={resolve(samples.styleMatch, "en").props as StyleMatchProps}
    />
  </>
);
