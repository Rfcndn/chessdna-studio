// Single frames of one post, to judge the design without rendering the video.
// node scripts/stills.ts <post id> <frame> [frame...]
// SERVE_URL=<folder or address of a finished bundle> skips the bundling.
import { mkdirSync } from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { resolve } from "../src/lib/resolve.ts";
import { langs, loadQueue } from "./content.ts";

const [id, ...frames] = process.argv.slice(2);
const post = loadQueue().find((p) => p.id === id);
if (!post || !frames.length) throw new Error("Use: stills.ts <post id> <frame> [frame...]");
mkdirSync("out", { recursive: true });
const { composition: name, props } = resolve(post, langs[0]!);
const serveUrl = process.env.SERVE_URL ?? (await bundle({ entryPoint: "src/index.ts" }));
const chromiumOptions = { gl: "angle" as const };
const inputProps = props as Record<string, unknown>;
const composition = await selectComposition({ serveUrl, id: name, inputProps, chromiumOptions });
for (const frame of frames.map(Number)) {
  const started = Date.now();
  await renderStill({ serveUrl, composition, inputProps, frame, chromiumOptions, imageFormat: "jpeg", jpegQuality: 88, output: `out/${id}-${frame}.jpg` });
  console.log(`frame ${frame} of ${composition.durationInFrames}: ${Date.now() - started} ms`);
}
// The bundle server would keep the process alive.
process.exit(0);
