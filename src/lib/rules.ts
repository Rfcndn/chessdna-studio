import { mateIn, puzzlePlies } from "./chess.ts";
import { findGm, findPuzzle } from "./resolve.ts";
import type { Content } from "./schema.ts";
import type { Lang } from "./types.ts";

/** A trait is shown only when both halves of the career agree this closely. */
export const MAX_SPREAD = 25;

const lastName = (name: string) => name.split(" ").at(-1)!;
const matches = (gm: string, displayName: string) =>
  gm.split(" ").some((part) => displayName.includes(part)) || displayName.includes(lastName(gm));

/** Problems a schema cannot see: facts that contradict the data, repeats. */
export const problems = (queue: Content[], langs: Lang[]): string[] => {
  const found: string[] = [];
  const puzzlesSeen = new Map<string, string>();
  const gmsSeen = new Map<string, string>();

  for (const post of queue) {
    const report = (message: string) => found.push(`${post.id}: ${message}`);
    try {
      for (const lang of langs) {
        if (!post.text[lang] || !post.post[lang]) report(`no "${lang}" text`);
      }
      switch (post.template) {
        case "best-move": {
          const earlier = puzzlesSeen.get(post.puzzleId);
          if (earlier) report(`puzzle ${post.puzzleId} was already used in ${earlier}`);
          puzzlesSeen.set(post.puzzleId, post.id);
          const puzzle = findPuzzle(post.puzzleId);
          puzzlePlies(puzzle);
          const claimed = Object.values(post.text)
            .flatMap((t) => [t.hook, t.takeaway])
            .join(" ")
            .match(/mate in (\d)/i)?.[1];
          if (claimed && Number(claimed) !== mateIn(puzzle)) report(`says mate in ${claimed}, the puzzle is not`);
          break;
        }
        case "gm-dna": {
          const earlier = gmsSeen.get(post.gm);
          if (earlier) report(`${post.gm} already has a video: ${earlier}`);
          gmsSeen.set(post.gm, post.id);
          const gm = findGm(post.gm);
          if (!matches(post.gm, post.displayName)) report(`"${post.displayName}" does not match "${post.gm}"`);
          if (new Set(post.traits).size !== post.traits.length) report("a trait is listed twice");
          for (const trait of post.traits) {
            const spread = gm.spread[trait];
            if (spread === undefined) report(`unknown trait "${trait}"`);
            else if (spread > MAX_SPREAD) report(`${trait} is not consistent for ${post.gm} (spread ${spread})`);
          }
          break;
        }
        case "style-match":
          for (const { gm, displayName } of post.gms) {
            const style = findGm(gm).style;
            if (style !== post.style) report(`${gm} is ${style}, not ${post.style}`);
            if (!matches(gm, displayName)) report(`"${displayName}" does not match "${gm}"`);
          }
      }
    } catch (error) {
      report((error as Error).message);
    }
  }
  return found;
};
