import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

/** The app's fonts (SIL OFL 1.1), variable in weight. Bundled, so a render never depends on a font server. */
export const BODY = "Sofia Sans Studio";
/** Titles, numbers and names: narrow and heavy, as on a tournament board. */
export const DISPLAY = "Sofia Sans Condensed Studio";

/** Done once both are in use. Before that, text has the widths of another font. */
export const fontsLoaded = Promise.all([
  loadFont({ family: BODY, url: staticFile("fonts/SofiaSans.ttf"), weight: "1 1000" }),
  loadFont({ family: DISPLAY, url: staticFile("fonts/SofiaSansCondensed.ttf"), weight: "1 1000" }),
]);
