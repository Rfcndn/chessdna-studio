import { z } from "zod";

const line = (max: number) => z.string().trim().min(1).max(max);
const style = z.enum(["aggressive", "positional", "defensive", "endgame", "universal"]);

/** One wording per language; English is required, Turkish can be added later. */
const perLang = <T extends z.ZodType>(shape: T) =>
  z.strictObject({ en: shape, tr: shape.optional() });

const post = perLang(
  z.strictObject({
    /** YouTube title; the API refuses more than 100 characters. */
    title: line(80),
    description: line(600),
    tags: z.array(z.string().regex(/^[\p{L}\p{N}]+$/u, "letters and digits only")).min(2).max(6),
  }),
);

const base = { id: z.string().regex(/^\d{4}-[a-z0-9-]+$/, "like 0001-short-name"), post };

export const bestMove = z.strictObject({
  ...base,
  template: z.literal("best-move"),
  puzzleId: z.string(),
  text: perLang(z.strictObject({ hook: line(52), takeaway: line(90) })),
});

export const gmDna = z.strictObject({
  ...base,
  template: z.literal("gm-dna"),
  /** Name in data/gms.json, and the full name to show. */
  gm: z.string(),
  displayName: line(28),
  traits: z.array(z.string()).length(5),
  text: perLang(z.strictObject({ hook: line(52), takeaway: line(90) })),
});

export const styleMatch = z.strictObject({
  ...base,
  template: z.literal("style-match"),
  style,
  gms: z.array(z.strictObject({ gm: z.string(), displayName: line(28) })).length(3),
  text: perLang(z.strictObject({ hook: line(52), clues: z.array(line(46)).length(3) })),
});

export const contentSchema = z.discriminatedUnion("template", [bestMove, gmDna, styleMatch]);
export type Content = z.infer<typeof contentSchema>;
