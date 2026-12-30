import { readFileSync, writeFileSync } from "node:fs";

export type Platform = "instagram" | "youtube";
export const PLATFORMS: Platform[] = ["instagram", "youtube"];

export type Entry =
  /** Written before the upload. Still there afterwards = nobody knows if it went out. */
  | { status: "started"; at: string }
  | { status: "done"; at: string; url: string; note?: string }
  /** The platform refused it, so nothing is online and it may be tried again. */
  | { status: "failed"; at: string; error: string };

/** Key: `<post id>.<lang>` */
export type State = Record<string, Partial<Record<Platform, Entry>>>;

const FILE = "content/published.json";
export const loadState = (file = FILE): State => JSON.parse(readFileSync(file, "utf8"));
export const saveState = (state: State, file = FILE) => writeFileSync(file, `${JSON.stringify(state, null, 2)}\n`);

/** Whether a post went out in the last hours: the backup runs of the schedule then do nothing. */
export const postedWithin = (state: State, hours: number, now = Date.now()): boolean =>
  Object.values(state)
    .flatMap((entries) => Object.values(entries))
    .some((entry) => entry.status === "done" && now - Date.parse(entry.at) < hours * 3_600_000);

export type Pick = { key: string; id: string; lang: string; platforms: Platform[] };

/**
 * The first post that is missing on one of the platforms. An upload with an
 * unknown outcome blocks everything: posting twice is worse than waiting.
 */
export const pickNext = (
  queue: { id: string }[],
  langs: string[],
  state: State,
  platforms: Platform[],
): Pick | null => {
  for (const [key, entries] of Object.entries(state)) {
    for (const [platform, entry] of Object.entries(entries)) {
      if (entry.status === "started") {
        throw new Error(
          `${key} on ${platform}: an upload started at ${entry.at} and never reported back. ` +
            `Look at the account, then set the entry in ${FILE} to "done" (with url) or delete it.`,
        );
      }
    }
  }
  for (const { id } of queue) {
    for (const lang of langs) {
      const key = `${id}.${lang}`;
      const open = platforms.filter((p) => state[key]?.[p]?.status !== "done");
      if (open.length) return { key, id, lang, platforms: open };
    }
  }
  return null;
};
