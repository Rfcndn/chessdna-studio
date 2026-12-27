import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const FONT = "Roboto Studio";

const LATIN_EXT = "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1E00-1E9F, U+1EF2-1EFF";

/** Bundled, so a render never depends on a font server. */
for (const weight of ["500", "700", "900"]) {
  void loadFont({ family: FONT, weight, url: staticFile(`fonts/roboto-latin-${weight}-normal.woff2`) });
  void loadFont({
    family: FONT,
    weight,
    url: staticFile(`fonts/roboto-latin-ext-${weight}-normal.woff2`),
    unicodeRange: LATIN_EXT,
  });
}
