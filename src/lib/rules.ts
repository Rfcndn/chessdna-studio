import { mateIn, puzzlePlies } from "./chess.ts";
import { findGm, findPuzzle } from "./resolve.ts";
import { screenPart, styleScreen } from "./screens.ts";
import type { Content } from "./schema.ts";
import type { Lang } from "./types.ts";

/** A trait is shown only when both halves of the career agree this closely. */
export const MAX_SPREAD = 25;

/** A wrong answer differs at least this much in one of the shown traits. */
export const MIN_DIFFERENCE = 25;

const lastName = (name: string) => name.split(" ").at(-1)!;
const matches = (gm: string, displayName: string) =>
  gm.split(" ").some((part) => displayName.includes(part)) || displayName.includes(lastName(gm));

/** Problems a schema cannot see: facts that contradict the data, repeats. */
export const problems = (queue: Content[], langs: Lang[]): string[] => {
  const found: string[] = [];
  const puzzlesSeen = new Map<string, string>();
  const gmsSeen = new Map<string, string>();
  const matchesSeen = new Map<string, string>();
  const pairsSeen = new Map<string, string>();
  const answersSeen = new Map<string, string>();
  const toursSeen = new Map<string, string>();

  for (const post of queue) {
    const report = (message: string) => found.push(`${post.id}: ${message}`);
    const checkName = (gm: string, displayName: string) => {
      findGm(gm);
      if (!matches(gm, displayName)) report(`"${displayName}" does not match "${gm}"`);
    };
    const checkTraits = (gm: string, traits: string[]) => {
      const { spread } = findGm(gm);
      if (new Set(traits).size !== traits.length) report("a trait is listed twice");
      for (const trait of traits) {
        const value = spread[trait];
        if (value === undefined) report(`unknown trait "${trait}"`);
        else if (value > MAX_SPREAD) report(`${trait} is not consistent for ${gm} (spread ${value})`);
      }
    };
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
          styleScreen(post.gm);
          checkName(post.gm, post.displayName);
          checkTraits(post.gm, post.traits);
          break;
        }
        case "style-match": {
          const earlier = matchesSeen.get(post.gm);
          if (earlier) report(`the app screen of ${post.gm} was already shown in ${earlier}`);
          matchesSeen.set(post.gm, post.id);
          const { style } = findGm(post.gm);
          const shown = styleScreen(post.gm).style;
          if (shown !== style) report(`the app screen of ${post.gm} shows ${shown}, not ${style}`);
          break;
        }
        case "versus": {
          const names = post.gms.map((g) => g.gm);
          if (new Set(names).size !== names.length) report("both sides are the same grandmaster");
          const pair = [...names].sort().join(" and ");
          const earlier = pairsSeen.get(pair);
          if (earlier) report(`${pair} were already compared in ${earlier}`);
          pairsSeen.set(pair, post.id);
          for (const { gm, displayName } of post.gms) {
            checkName(gm, displayName);
            checkTraits(gm, post.traits);
          }
          break;
        }
        case "guess-gm": {
          const earlier = answersSeen.get(post.gm);
          if (earlier) report(`${post.gm} was already the answer in ${earlier}`);
          answersSeen.set(post.gm, post.id);
          styleScreen(post.gm);
          checkTraits(post.gm, post.traits);
          const names = post.options.map((o) => o.gm);
          if (new Set(names).size !== names.length) report("an option is listed twice");
          if (!names.includes(post.gm)) report(`the answer ${post.gm} is not among the options`);
          const answer = findGm(post.gm).traits;
          for (const { gm, displayName } of post.options) {
            checkName(gm, displayName);
            const { traits } = findGm(gm);
            const apart = Math.max(...post.traits.map((key) => Math.abs((traits[key] ?? 0) - (answer[key] ?? 0))));
            if (gm !== post.gm && apart < MIN_DIFFERENCE) report(`${gm} plays too much like ${post.gm} in these traits`);
          }
          break;
        }
        case "feature": {
          const tour = post.scenes.map(({ screen, parts }) => `${screen}(${parts.join(", ")})`).join(", ");
          const earlier = toursSeen.get(tour);
          if (earlier) report(`the same screens were already shown in ${earlier}`);
          toursSeen.set(tour, post.id);
          for (const { screen, parts } of post.scenes) for (const part of parts) screenPart(screen, part);
        }
      }
    } catch (error) {
      report((error as Error).message);
    }
  }
  return found;
};
