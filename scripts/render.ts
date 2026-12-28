// Renders posts to out/<id>.<lang>.mp4 and, with --sheet, a contact sheet to look at.
// node scripts/render.ts [--sheet] [id...]   (no id: the whole queue)
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "../src/lib/resolve.ts";
import { langs, loadQueue } from "./content.ts";

const args = process.argv.slice(2);
const sheet = args.includes("--sheet");
const ids = args.filter((a) => !a.startsWith("--"));
const queue = loadQueue().filter((p) => ids.length === 0 || ids.includes(p.id));
const missing = ids.filter((id) => !queue.some((p) => p.id === id));
if (missing.length) throw new Error(`Not in the queue: ${missing.join(", ")}`);

mkdirSync("out", { recursive: true });
const run = (command: string, params: string[]) =>
  execFileSync(command, params, { stdio: "inherit", shell: process.platform === "win32" });

for (const post of queue) {
  for (const lang of langs) {
    const { composition, props } = resolve(post, lang);
    const name = `out/${post.id}.${lang}`;
    writeFileSync(`${name}.props.json`, JSON.stringify(props));
    run("npx", ["remotion", "render", composition, `${name}.mp4`, `--props=${name}.props.json`, "--codec=h264", "--crf=18", "--pixel-format=yuv420p", "--audio-codec=aac", "--audio-bitrate=128k", "--enforce-audio-track", "--log=warn"]);
    if (sheet) {
      run("ffmpeg", ["-loglevel", "error", "-y", "-i", `${name}.mp4`, "-vf", "fps=2/3,scale=324:-1,tile=6x2:padding=8", "-frames:v", "1", `${name}.sheet.jpg`]);
    }
    console.log(`${name}.mp4`);
  }
}
