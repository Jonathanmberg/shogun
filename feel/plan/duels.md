# How a duel feels (studied 2026-12-23 from the video Jonathan sent: the Six Blades of Kojiro in Ghost of Tsushima)

What we took, in our own words and with our own moves:
1. Nothing is drawn on the ground, no rings either. He holds a guard, the steel lights up about half a second before the blow, then he comes.
2. Nobody sits. Off balance means about a second on his feet, blade low.
3. After every exchange there are four to five metres between you. He holds his guard for a second, never the same length, then crosses in one leap.
4. Most blows are blocked. A red light means dash. Our player has no roll and no run in a fight, so nothing may ask for one.
5. Your cuts always count. Against his guard they count for half, and after two or three he turns one aside and answers.
6. Q is rare: it is paid for with lives (below).

Where it lives: tempo.js (rhythm, guards, bite), stances.js (POSE: high, side, tail, point, iai), heaven.js (great blows), duel.js (guard bar, phases), bounty.js (the samurai on the road and `level`).

## The great attacks (2026-12-23)
Every commander and the First Shogun has one nobody else has (signature.js, with what flies and glows in bigfx.js). It comes a few seconds into the fight and again in every part, a little faster each time.
- He makes room first, so you can always see all of it.
- White or blue: block. Red: dash. The mark over him says the same thing.
- Each one ends in a red blow. Answer all of it and he stands open for a moment.

## From the clash into the fight
Control is back within a second of the clash, and his first blow comes right behind it. Nobody ever stands still (duelfeel.js, tempo.js). arms.js keeps shoulders, elbows and wrists where a body can hold them.

## Before the clash (stare.js)
Every Sin and the First Shogun talk before they fight, and it is filmed: over your shoulder, his face with one big red sign beside it, your answer, your hand on the sword. A cut or E ends it at once. Clan leaders, masters and the Cursed Samurai have nothing to say: you only see them once, up close. Someone who has already beaten you goes straight to the clash.

## His eyes (glare.js, lens.js band)
Before a great attack a slanted band opens over the fight with only his eyes in it. The fight goes on underneath, and he is still gathering himself while it is open. It says: something big is coming. The Cursed Samurai does it at half his health. Whoever has no eyes in his mask gets some the first time.

## When his guard breaks (lastcut.js blink)
One blink of black, with only the two of you in white. Then he is open.

## The red ending (lastcut.js, lens.js, kneel.js)
Everybody who fights you alone ends in the red picture (Jonathan, 2026-12-23: "every boss fight or samurai fight ... even executing captains").
- The Sins: the long one. Black shapes on red, one cut, then ink on a pale picture. He says his last words, sinks to his knees while he talks, and falls.
- Clan leaders, masters and samurai of the road: the same with fewer words and less time.
- Captains and everybody else on his knees: the sword goes up from your side, and the cut itself is the red picture.
- The First Shogun and the Cursed Samurai go through the same red picture into their own endings.

## When you die (lastcut.js fall)
The same thing turned inside out: a black world, the two of you bone white, only the blood is red, his sign behind him.

## What Q costs (charge.js)
Eight lives. A captain counts for two, a Sin, samurai, clan leader or master for three. Nothing else fills it: no hits, no blocks, no dodges, no time.

## Testing a duel
Two fights per boss are enough (Jonathan, 2026-12-23). Look for errors and for fights nobody can win, not for perfect numbers.
