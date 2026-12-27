import { mateIn, puzzlePlies } from "./chess.ts";
import { findGm, findPuzzle } from "./resolve.ts";
import { styleScreen } from "./screens.ts";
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
  const matchesSeen = new Map<string, string>();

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
          styleScreen(post.gm);
          if (!matches(post.gm, post.displayName)) report(`"${post.displayName}" does not match "${post.gm}"`);
          if (new Set(post.traits).size !== post.traits.length) report("a trait is listed twice");
          for (const trait of post.traits) {
            const spread = gm.spread[trait];
            if (spread === undefined) report(`unknown trait "${trait}"`);
            else if (spread > MAX_SPREAD) report(`${trait} is not consistent for ${post.gm} (spread ${spread})`);
          }
          break;
        }
        case "style-match": {
          const earlier = matchesSeen.get(post.gm);
          if (earlier) report(`the app screen of ${post.gm} was already shown in ${earlier}`);
          matchesSeen.set(post.gm, post.id);
          const { style } = findGm(post.gm);
          const shown = styleScreen(post.gm).style;
          if (shown !== style) report(`the app screen of ${post.gm} shows ${shown}, not ${style}`);
        }
      }
    } catch (error) {
      report((error as Error).message);
    }
  }
  return found;
};
