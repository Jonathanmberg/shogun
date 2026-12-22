// How far you have gone with Execution (Jonathan, 2026-12-22): every step of that branch makes Q uglier to watch,
// is told in more places (dread.js) and sends more of the men who see it running (fight.js finishExecution).
import {has} from './state.js'
export const STEPS=['Ground Execution','Combat Execution','Brutal Execution','Chain Execution','Decapitation']
export const execLevel=()=>{for(let i=STEPS.length;i--;)if(has(STEPS[i]))return i+1;return 0}
// What is done to him at each level, picked at random from the row. stab: run through, he drops whole. split: opened from the chest up.
// waist: cut in two across the middle. head: from a crouch, up under the jaw.
export const KINDS=[['stab'],['split'],['split','waist'],['waist','split','waist'],['waist','split','waist'],['head','waist','head','split']]
export const BLOOD=[0,1,1.3,2,2.5,3]               // how much of it, and how long it goes on
export const FLEE=[0,.2,.35,.5,.65,.8]             // chance that a plain soldier who saw it runs
export const SEEN=n=>8+n                           // meters
export const TOLD=n=>1+.3*n                        // how much more an execution adds to the fear of a land
// Cold Stare breaks the trained men too.
const NERVE={Recruit:1.2,Spearman:1,'Knife Thrower':1.1},TRAINED={Duelist:.8,Heavy:.5,Hatamoto:.35,'Hatamoto Spear':.35}
export const breaks=(e,n)=>FLEE[n]*(NERVE[e.rank.name]??(has('Cold Stare')?TRAINED[e.rank.name]??0:0))+(has('Cold Stare')&&NERVE[e.rank.name]?.2:0)
