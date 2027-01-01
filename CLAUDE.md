# ChessDNA Studio

Short vertical videos for the ChessDNA app. Posts live in `content/queue/`,
one JSON per post, published in file name order. Schema: `src/lib/schema.ts`.

- A post states only what `data/gms.json` and `data/puzzles.json` support.
  Trait numbers are percentiles among 125 grandmasters, not skill ratings.
- Never edit `content/published.json`, `data/`, or a post already listed in it.
- Never push to `main`, merge, enable workflows or run Publish. Open a pull request.
- No photos, no Lichess or Chess.com logos, no wording that suggests they endorse us.
- The app is not released yet: do not write that it can be downloaded, and do not ask
  for testers. `config.json` holds the call to action; the owner changes `stage` from
  `soon` to `live` on release day.
- Videos show real screens of the app from `public/app/`, listed in `data/screens.json`.
  Never draw or edit one. The post picks them: `gm` selects the style page where that
  grandmaster is the closest match (a `style-match` needs one whose style the page shows,
  so not a universal player). The clues must fit the text on that page.
- Every post is about chess; the app appears as part of the answer. No posts that only
  present the app or its functions: they look like ads (owner's decision).
- A post that names Lichess or Chess.com says in its description that ChessDNA is
  independent and not affiliated with them.
- English is required, `tr` is optional. The language list is in `config.json`.
- Put asterisks around the one or two words of a hook that carry it: `looks like a *blunder*`.
- The text under a `best-move` or `guess-gm` post (title, description, hashtags) never gives
  the answer away and asks viewers to write theirs. Instagram shows the title as the first line.
- Look: `src/theme.ts` and the "Look" part of README.md. No neon, glow or gradients, no rounded
  corners; yellow only for what matters at that moment.
- Text that does not fit stops the render. Shorten the text, not the font.

Before a pull request: `npm run check && npm test`.
