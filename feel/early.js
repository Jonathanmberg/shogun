// The first hours (Jonathan, 2026-12-23: "its a little hard in the start. they attack a little too fast so i always die. i mean the normal captains and npc enemies, not the samurai").
// Soldiers, captains, bandits, clansmen and the man who killed you last raise the sword slower, wait longer between two blows and come one at a time.
// Every dead Sin takes a step of that away. After the second nothing is left of it, and on a second journey it was never there.
// Samurai of the road, masters, clan leaders, champions who wait alone and the Sins fight as they always did.
import {state} from './state.js'
export const EARLY={
 steps:[.8,.35,0], // how much of it is left with 0, 1 and 2 dead Sins
 slow:.24,           // a blow takes this much longer to come down
 rest:.5,            // ...he waits this much longer before the next one
 gap:.35,            // s, ...and so long nobody else begins
 alone:.5,           // from this much on only one of them strikes at a time, unless there are four or more
 start:.5,           // s, a moment more before the first blow of a fight
 hold:.4             // a champion keeps his guard, and is out of breath, this much longer
}
export const green=()=>state.again?0:EARLY.steps[Math.min(state.sins||0,EARLY.steps.length-1)]
// noCounter: everyone who is fought like a duel carries it. The man who killed you does too, but he is still one of them.
export const plain=e=>!e.rank?.boss&&!e.duel&&!e.bounty&&(!e.noCounter||!!e.rival)
export const ease=e=>plain(e)?green():0
// And then the other way (Jonathan, 2026-12-24, after 18 minutes of 0.21.2: "the npcs are a little too easy now tbh, and the captains too … idk if they get harder and
// harder, but they should"). With every dead Sin an ordinary man has more in him, hits harder, comes a little faster, and gets his blade in the way more often.
// base: what every one of them has more than his rank says, from the first hour on. three: from so many dead Sins on, three of a big group come at once.
// big: whoever has more than eight to begin with (the champions of the clans) gets less on top, and grows slower.
export const GROW={base:1.75,hp:.28,hits:.07,haste:.02,most:6,three:3,big:[8,1.3,.2]}
export const grown=()=>Math.min(GROW.most,Math.max(state.sins||0,state.again?4:0))
// How often a cut meets his blade: with no Sin dead, and what each one adds. (A trained man without armor always holds it up: enemy.js.) The captain is no matter of luck:
// so many cuts of yours land, then he blocks, and he goes on blocking until he has struck himself.
export const WARY={man:[.22,.07],heavy:[.3,.06],elite:[.4,.05],most:.68,captain:[2,1],soft:1.15}
const never=r=>r.boss||r.ghost||r.spirit||r.jerks||r.wet||r.echoes||r.wails||r.creeps||r.shy||r.shade
export function wary(e){
 const r=e.rank,n=grown();if(never(r)||e.duel||e.fake||e.ally||e.unwary_)return false
 if(r.captain)return (e.took_||0)>=WARY.captain[n>1?1:0]
 const [a,b]=r.elite?WARY.elite:r.armored?WARY.heavy:WARY.man;return Math.random()<Math.min(WARY.most,a+b*n)}
