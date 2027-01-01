# ChessDNA Studio

Makes and publishes the short videos of [ChessDNA](https://github.com/Rfcndn/ChessDNA).
Everything runs on GitHub: a post is a small JSON file, a pull request renders
it for review, merging approves it, and a schedule uploads approved posts one
by one.

| Template | What it shows |
|---|---|
| `best-move` | A puzzle, time to think, the solution, the app's review screen |
| `gm-dna` | Five measured traits of a grandmaster, then the app's page with that match |
| `style-match` | Three signs of a playstyle, then that style and its grandmaster in the app |
| `versus` | Two grandmasters trait by trait, then the app's comparison with a friend |
| `guess-gm` | Four numbers, three names, a countdown, the answer |

## Commands

```
npm ci
npm run studio                       # look at the templates while editing
npm run check                        # types, content rules
npm test
npm run verify                       # puzzle solutions against Stockfish
node scripts/stills.ts <post id> 0 120 # single frames, to judge the design
npm run render -- --sheet <post id>  # out/<id>.<lang>.mp4
```

Setup of the accounts and the switch that starts publishing: [KURULUM.md](KURULUM.md) (Turkish).

## Look

The videos share the app's look, a tournament hall: everything sits on a board of
eight by eight squares between a green header and a green foot (`src/theme.ts`).
Yellow marks only what matters at that moment, red only a mated king, and scenes
change in a wave of squares. White is the viewer and Black the grandmaster, as in the app.

## Screens of the app

The phone in the videos shows real screens, saved in `public/app/` and listed in
`data/screens.json`. After a change to the app's design, make them again:

```
# in the ChessDNA repository
SCREENS_ONLY='^(style/.*|home|games|stats|openings|daytime|pieces|friends|compare|review)$' flutter test tool/app_screens.dart
# here
python scripts/import-screens.py ../ChessDNA/build/app_screens
```

`SCREENS_LANG=tr` makes the Turkish ones, needed before `tr` goes into `config.json`.
The player on them is an example; the matching is the app's own.

## Sources and licences

- Code: GPL v3.
- Puzzles: [Lichess open database](https://database.lichess.org/) (CC0).
- Grandmaster numbers: the profiles bundled with ChessDNA.
- App screens: ChessDNA (GPL v3) with public Lichess games of the bots maia1 and maia9, names replaced.
- 3D pieces, board and phone: built in code (`src/three/`), no models.
- Fonts: Sofia Sans and Sofia Sans Condensed (SIL OFL 1.1, `public/fonts/OFL.txt`). Sounds and music: made in code by
  `scripts/make-sfx.ts` and `scripts/make-music.ts`.
- [Remotion](https://www.remotion.dev/docs/license) has its own licence, free for individuals and teams of up to three.
