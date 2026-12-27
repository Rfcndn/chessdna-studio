import config from "../../config.json" with { type: "json" };
import type { Content } from "./schema.ts";
import type { Lang } from "./types.ts";

/** The text under a post: description, call to action, source, hashtags. */
export const caption = (content: Content, lang: Lang): { title: string; text: string; tags: string[] } => {
  const post = content.post[lang];
  if (!post) throw new Error(`${content.id}: no "${lang}" post text`);
  const stage = config.stage as keyof typeof config.endCard;
  const source = content.template === "best-move" ? "Puzzle: Lichess open database" : null;
  return {
    title: post.title,
    text: [post.description, config.endCard[stage][lang].action, source, post.tags.map((t) => `#${t}`).join(" ")]
      .filter(Boolean)
      .join("\n\n"),
    tags: post.tags,
  };
};
