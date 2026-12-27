import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

/** Archivo (SIL OFL 1.1), variable in weight and width. Bundled, so a render never depends on a font server. */
export const FONT = "Archivo Studio";

const LATIN_EXT = "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1E00-1E9F, U+1EF2-1EFF";
const axes = { family: FONT, weight: "100 900", stretch: "62% 125%" };

void loadFont({ ...axes, url: staticFile("fonts/archivo-latin-standard-normal.woff2") });
void loadFont({ ...axes, url: staticFile("fonts/archivo-latin-ext-standard-normal.woff2"), unicodeRange: LATIN_EXT });
