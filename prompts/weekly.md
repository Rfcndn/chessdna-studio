<!-- The instruction for the weekly cloud session. Not scheduled yet: see KURULUM.md, step 6. -->
Prepare next week's three posts for ChessDNA Studio. Read CLAUDE.md first.

1. If a pull request whose branch starts with `week/` is still open, stop: the
   owner has not reviewed the last one.
2. Read `content/queue/` to see what was already said. Continue the numbering.
3. Add three posts with three different templates. Take the ones used longest ago
   first; `feature` at most every second week, so the channel does not become an ad:
   - `best-move`: a puzzle from `data/puzzles.json` that is not used yet and has a
     surprising first move. Play it through before you describe it. The hook must
     not give the solution away.
   - `gm-dna`: a well-known grandmaster without a video. Pick five traits with a
     spread of 25 or less, the most telling ones, highest first.
   - `style-match`: a well-known `gm` whose playstyle was not used in the last two
     such posts. The video shows the app's style page with this grandmaster on top. Clues are
     habits a club player recognises in themselves. `pieces` names the 3D piece
     next to each clue; pick the one the clue is about.
   - `versus`: two well-known grandmasters who differ clearly. Five traits with a
     spread of 25 or less for both, the biggest difference first. The takeaway sums
     up what the numbers show, not who was better.
   - `guess-gm`: an answer viewers know, two wrong options from the same league that
     the four traits rule out, the answer not always in the same place. Strongest
     clue first. The hook must not hint at the name.
   - `feature`: three screens that tell one story, one short line for each. The line
     says what the shown part does.
   Hooks: up to 52 characters, concrete, no clickbait the video does not answer.
   Vary the wording; three posts that sound alike get buried.
4. Run `npm ci && npm run check && npm test`.
5. Open one pull request from a branch `week/<date>` with a line per post
   saying why it should work. Do not merge it.
