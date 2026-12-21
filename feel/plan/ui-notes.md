# UI notes (round 3, UI & bugs)

## Skill points
- **Call `grantPoint(n=1, why='')` from `state.js`** to award skill points. It adds `n`, toasts "why One skill point." (or "n skill points."), and returns the new total. This replaces the Fights team's first `grantPoint(n)` in state.js (same call, now with the toast).
- Captains no longer give a point on death in `land.js` (`fallen`): their point is the Fights team's drop, through `grantPoint`.
- `land.point(why, n)` (villages freed, side stories, camps…) now gives `floor(n/2)` points: a deed that gave 2 gives 1, small ones give 0 and only show their line.
- `curse.js` (the curse duel) gives 2 instead of 4. A new game starts with 3 points (enough for one basic skill).
- Costs live in `data.js`: `COST=[0,3,4,5,7,10]` by tier (core and side skills); sealed skills come from their ritual. `blocked()`/`learn()` in state.js use `skill.cost`.

## Talking
- `voice.js` exports `voiced(text, who)`, `speaks(talkFn, who)` and `talkable(person)`. A line with no file in voices/have.js is not shown or said. `land.near()` skips people who are not `talkable` (no voiced line and nothing their talk does).
- A talk function that picks from pools should carry them as `fn.lines=[...]` so the E prompt knows it can speak (places.js `chat` does).
- The talk box is gone: spoken lines are subtitles; `hud.ask` keeps a small list of choices at the bottom (question only if voiced). `hud.letter` shows the ASCII paper (letters.js `sheetNote`).

## Goals (top left)
- `land.goalStep()` shows only a goal whose place is in the land you stand in, unless the player picked it on the map (`state.picked`) or follows a letter lead. Re-checked on every land crossing.

## Fights
- `body.infight` (hud.js, polled) is set while an aware enemy is within 18 m or a boss is up; `#hint` is hidden then.

## Minimap
- `minimap.js`, inside `#bars` above the health bars. Hidden with `body.bossfight`, `.dark`, `.opening`, and with #hud in menus/scenes/pause.

## Saves
- `state.opening` stamps saves made after the gold-screen opening (`OPENING=2`). Older saves (the 0.1.0 one on Jonathan's Mac) get no Continue; New game plays the opening.
