import { z } from "zod";

const line = (max: number) => z.string().trim().min(1).max(max);
/** Asterisks around words colour them: "looks like a *blunder*". They do not count. */
const hook = z
  .string()
  .trim()
  .min(1)
  .refine((s) => s.replaceAll("*", "").length <= 52, "at most 52 characters")
  .refine((s) => s.split("*").length % 2 === 1, "an asterisk is not closed");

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
  text: perLang(z.strictObject({ hook, takeaway: line(90) })),
});

export const gmDna = z.strictObject({
  ...base,
  template: z.literal("gm-dna"),
  /** Name in data/gms.json, and the full name to show. */
  gm: z.string(),
  displayName: line(28),
  traits: z.array(z.string()).length(5),
  text: perLang(z.strictObject({ hook, takeaway: line(90) })),
});

export const styleMatch = z.strictObject({
  ...base,
  template: z.literal("style-match"),
  /** Name in data/screens.json: the viewer's closest match on the app screen shown. */
  gm: z.string(),
  /** The piece that stands next to each clue. */
  pieces: z.array(z.enum(["K", "Q", "R", "B", "N", "P"])).length(3),
  text: perLang(z.strictObject({ hook, clues: z.array(line(46)).length(3) })),
});

const named = (max: number) => z.strictObject({ gm: z.string(), displayName: line(max) });

export const versus = z.strictObject({
  ...base,
  template: z.literal("versus"),
  /** Left and right. */
  gms: z.array(named(18)).length(2),
  traits: z.array(z.string()).length(5),
  text: perLang(z.strictObject({ hook, takeaway: line(80) })),
});

export const guessGm = z.strictObject({
  ...base,
  template: z.literal("guess-gm"),
  /** The answer; one of the options. */
  gm: z.string(),
  options: z.array(named(24)).length(3),
  traits: z.array(z.string()).length(4),
  text: perLang(z.strictObject({ hook })),
});

export const feature = z.strictObject({
  ...base,
  template: z.literal("feature"),
  /** Screens and their parts from data/screens.json. */
  scenes: z.array(z.strictObject({ screen: z.string(), parts: z.array(z.string()).min(1).max(3) })).length(3),
  text: perLang(z.strictObject({ hook, lines: z.array(line(46)).length(3) })),
});

export const contentSchema = z.discriminatedUnion("template", [bestMove, gmDna, styleMatch, versus, guessGm, feature]);
export type Content = z.infer<typeof contentSchema>;
