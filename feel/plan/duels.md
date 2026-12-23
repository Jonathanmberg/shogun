# How a duel feels (studied 2026-12-23 from the video Jonathan sent: the Six Blades of Kojiro in Ghost of Tsushima)

What we took, in our own words and with our own moves:
1. Nothing is drawn on the ground. He holds a guard, the steel lights up about half a second before the blow, then he comes.
2. Nobody sits. Off balance means about a second on his feet, blade low.
3. After every exchange there are four to five metres between you. He holds his guard for a second, never the same length, then crosses in one leap.
4. Most blows are blocked. A red light means dash. Our player has no roll and no run in a fight, so nothing may ask for one.
5. Your cuts always count. Against his guard they count for half, and after two or three he turns one aside and answers.
6. Q is rare in a duel.

Where it lives: tempo.js (rhythm, guards, bite), stances.js (POSE: high, side, tail, point, iai), heaven.js (great blows), duel.js (guard bar, phases), bounty.js (the samurai on the road and `level`).

## The great attacks (2026-12-23)
Every commander and the First Shogun has one nobody else has (signature.js, with what flies and glows in bigfx.js). It comes a few seconds into the fight and again in every part, a little faster each time.
- He makes room first, so you can always see all of it.
- White or blue: block. Red: dash. The mark over him says the same thing.
- Each one ends in a red blow. Answer all of it and he stands open for a moment.

## From the clash into the fight
Control is back within a second of the clash, and his first blow comes right behind it. Nobody ever stands still (duelfeel.js, tempo.js). arms.js keeps shoulders, elbows and wrists where a body can hold them.

## The last cut (lastcut.js, lens.js, kneel.js)
- The seven commanders: black shapes on red, one cut, then ink on a pale picture. He says his last words, sinks to his knees while he talks, and falls.
- Captains, samurai and clan leaders who already kneel get a short version of about a second.
- The First Shogun and the Cursed Samurai keep their own endings.

## Testing a duel
Two fights per boss are enough (Jonathan, 2026-12-23). Look for errors and for fights nobody can win, not for perfect numbers.
