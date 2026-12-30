// Two commands for the publish workflow:
//   node scripts/publish.ts pick      -> writes id, key and platforms to $GITHUB_OUTPUT
//   node scripts/publish.ts send <key> <video file> <public video url>
// Without PUBLISH_PLATFORMS nothing is ever sent.
import { execFileSync } from "node:child_process";
import { appendFileSync, writeFileSync } from "node:fs";
import { caption } from "../src/lib/caption.ts";
import type { Lang } from "../src/lib/types.ts";
import { langs, loadQueue } from "./content.ts";
import { Refused } from "./platforms/http.ts";
import * as instagram from "./platforms/instagram.ts";
import * as youtube from "./platforms/youtube.ts";
import { loadState, pickNext, PLATFORMS, postedWithin, saveState, type Entry, type Platform } from "./state.ts";

const enabled = (process.env.PUBLISH_PLATFORMS ?? "")
  .split(",")
  .map((p) => p.trim())
  .filter(Boolean)
  .map((p) => {
    if (!PLATFORMS.includes(p as Platform)) throw new Error(`Unknown platform "${p}" in PUBLISH_PLATFORMS`);
    return p as Platform;
  });

const need = (name: string): string => {
  const value = process.env[name];
  if (!value) throw new Error(`The secret ${name} is missing`);
  return value;
};

const git = (...args: string[]) => execFileSync("git", args, { stdio: "inherit" });

/** Saves one entry and pushes it right away, so a crash cannot lose it. */
const record = (key: string, platform: Platform, entry: Entry) => {
  const state = loadState();
  state[key] = { ...state[key], [platform]: entry };
  saveState(state);
  git("add", "content/published.json");
  git("commit", "-q", "-m", `${key}: ${platform} ${entry.status}`);
  git("pull", "-q", "--rebase");
  git("push", "-q");
};

const now = () => new Date().toISOString();

const pick = () => {
  // With no platform enabled a dry run still shows what would come next.
  const state = loadState();
  const open = pickNext(loadQueue(), langs, state, enabled.length ? enabled : PLATFORMS);
  const alreadyPosted = process.env.GITHUB_EVENT_NAME === "schedule" && postedWithin(state, 12);
  if (alreadyPosted) console.log("Today's post is already out.");
  const next = alreadyPosted ? null : open;
  const out = (name: string, value: string) => {
    console.log(`${name}=${value}`);
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${value}\n`);
  };
  out("id", next?.id ?? "");
  out("key", next?.key ?? "");
  out("platforms", enabled.length ? (next?.platforms.join(",") ?? "") : "");
  if (!next) return;
  const { title, text } = caption(loadQueue().find((p) => p.id === next.id)!, next.lang as Lang);
  writeFileSync("caption.txt", `${title}\n\n${text}\n`);
};

const send = async (key: string, file: string, videoUrl: string) => {
  const next = pickNext(loadQueue(), langs, loadState(), enabled);
  if (next?.key !== key) throw new Error(`Expected ${key} but the next post is ${next?.key ?? "none"}`);
  const post = loadQueue().find((p) => p.id === next.id)!;
  const text = caption(post, next.lang as Lang);
  let failed = false;

  const attempt = async <T>(
    platform: Platform,
    prepare: () => Promise<T>,
    publish: (prepared: T) => Promise<{ url: string; note?: string }>,
  ) => {
    if (!next.platforms.includes(platform)) return;
    let started = false;
    try {
      const prepared = await prepare();
      record(key, platform, { status: "started", at: now() });
      started = true;
      const result = await publish(prepared);
      record(key, platform, { status: "done", at: now(), ...result });
      console.log(`${platform}: ${result.url}${result.note ? ` (${result.note})` : ""}`);
    } catch (error) {
      failed = true;
      const message = (error as Error).message;
      console.error(`${platform}: ${message}`);
      // Unsure whether it went out: leave "started", a person has to look.
      if (!started || error instanceof Refused) record(key, platform, { status: "failed", at: now(), error: message });
    }
  };

  await attempt(
    "instagram",
    () => instagram.prepare({ token: need("IG_ACCESS_TOKEN"), videoUrl, caption: `${text.title}\n\n${text.text}` }),
    async (prepared) => ({ url: await instagram.publish(need("IG_ACCESS_TOKEN"), prepared) }),
  );

  const upload = (): youtube.Upload => ({
    clientId: need("YT_CLIENT_ID"),
    clientSecret: need("YT_CLIENT_SECRET"),
    refreshToken: need("YT_REFRESH_TOKEN"),
    privacy: process.env.YT_PRIVACY || "private",
    file,
    title: text.title,
    description: text.text,
    tags: text.tags,
    lang: next.lang,
  });
  await attempt("youtube", () => youtube.prepare(upload()), (prepared) => youtube.publish(upload(), prepared));

  if (failed) process.exit(1);
};

const [command, ...args] = process.argv.slice(2);
if (command === "pick") pick();
else if (command === "send" && args.length === 3) await send(args[0]!, args[1]!, args[2]!);
else throw new Error("Use: pick | send <key> <file> <url>");
