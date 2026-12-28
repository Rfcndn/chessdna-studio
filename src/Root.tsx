import { Composition } from "remotion";
import "./components/fonts.ts";
import { resolve, type BestMoveProps, type FeatureProps, type GmDnaProps, type GuessGmProps, type StyleMatchProps, type VersusProps } from "./lib/resolve.ts";
import { samples } from "./lib/samples.ts";
import { bestMoveTiming, featureTiming, gmDnaTiming, guessGmTiming, styleMatchTiming, versusTiming } from "./lib/timing.ts";
import { BestMove } from "./templates/BestMove.tsx";
import { Feature } from "./templates/Feature.tsx";
import { GmDna } from "./templates/GmDna.tsx";
import { GuessGm } from "./templates/GuessGm.tsx";
import { StyleMatch } from "./templates/StyleMatch.tsx";
import { Versus } from "./templates/Versus.tsx";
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
    <Composition
      id="versus"
      component={Versus}
      {...size}
      durationInFrames={versusTiming.total}
      defaultProps={resolve(samples.versus, "en").props as VersusProps}
    />
    <Composition
      id="guess-gm"
      component={GuessGm}
      {...size}
      durationInFrames={guessGmTiming.total}
      defaultProps={resolve(samples.guessGm, "en").props as GuessGmProps}
    />
    <Composition
      id="feature"
      component={Feature}
      {...size}
      durationInFrames={featureTiming.total}
      defaultProps={resolve(samples.feature, "en").props as FeatureProps}
    />
  </>
);
