import { readdirSync, readFileSync } from "node:fs";
import { contentSchema, type Content } from "../src/lib/schema.ts";
import type { Lang } from "../src/lib/types.ts";
import config from "../config.json" with { type: "json" };

export const QUEUE = "content/queue";
export const langs = config.langs as Lang[];

/** Every post in publishing order (by file name). Throws with the file name on bad content. */
export const loadQueue = (dir = QUEUE): Content[] =>
  readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((file) => {
      const parsed = contentSchema.safeParse(JSON.parse(readFileSync(`${dir}/${file}`, "utf8")));
      if (!parsed.success) {
        throw new Error(
          `${file}:\n${parsed.error.issues.map((i) => `  ${i.path.join(".")}: ${i.message}`).join("\n")}`,
        );
      }
      if (`${parsed.data.id}.json` !== file) throw new Error(`${file}: id must be the file name`);
      return parsed.data;
    });
