// The first hours (Jonathan, 2026-12-23: "its a little hard in the start. they attack a little too fast so i always die. i mean the normal captains and npc enemies, not the samurai").
// Soldiers, captains, bandits, clansmen and the man who killed you last raise the sword slower, wait longer between two blows and come one at a time.
// Every dead Sin takes a step of that away. After the third nothing is left of it, and on a second journey it was never there.
// Samurai of the road, masters, clan leaders, champions who wait alone and the Sins fight as they always did.
import {state} from './state.js'
export const EARLY={
 steps:[1,.65,.3,0], // how much of it is left with 0, 1, 2 and 3 dead Sins
 slow:.24,           // a blow takes this much longer to come down
 rest:.7,            // ...he waits this much longer before the next one
 gap:.55,            // s, ...and so long nobody else begins
 alone:.5,           // from this much on only one of them strikes at a time
 start:.5,           // s, a moment more before the first blow of a fight
 hold:.4             // a champion keeps his guard, and is out of breath, this much longer
}
export const green=()=>state.again?0:EARLY.steps[Math.min(state.sins||0,EARLY.steps.length-1)]
// noCounter: everyone who is fought like a duel carries it. The man who killed you does too, but he is still one of them.
export const plain=e=>!e.rank?.boss&&!e.duel&&!e.bounty&&(!e.noCounter||!!e.rival)
export const ease=e=>plain(e)?green():0
