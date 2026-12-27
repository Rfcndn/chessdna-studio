import { Config } from "@remotion/cli/config";

Config.setEntryPoint("src/index.ts");
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
// The scenes are 3D. GitHub's machines have no graphics card and draw them on the processor.
Config.setChromiumOpenGlRenderer(process.platform === "linux" ? "swangle" : "angle");
