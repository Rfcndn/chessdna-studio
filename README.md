# ChessDNA Studio

Makes and publishes the short videos of [ChessDNA](https://github.com/Rfcndn/ChessDNA).
Everything runs on GitHub: a post is a small JSON file, a pull request renders
it for review, merging approves it, and a schedule uploads approved posts one
by one.

| Template | What it shows |
|---|---|
| `best-move` | A puzzle, time to think, the solution |
| `gm-dna` | Five measured traits of a grandmaster |
| `style-match` | Three signs of a playstyle and who plays that way |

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

## Sources and licences

- Code: GPL v3.
- Puzzles: [Lichess open database](https://database.lichess.org/) (CC0).
- Grandmaster numbers: the profiles bundled with ChessDNA.
- 3D pieces, board and helix: built in code (`src/three/`), no models.
- Font: Archivo (SIL OFL 1.1). Sounds: `scripts/make-sfx.ts`.
- [Remotion](https://www.remotion.dev/docs/license) has its own licence, free for individuals and teams of up to three.
