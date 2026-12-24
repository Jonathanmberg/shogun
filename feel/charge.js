// Q is paid for with lives (Jonathan, 2026-12-23: "it needs to be charged by killing people, then you can press q. its too often now").
// Every man you kill lights a stroke under your health. When they are all lit, Q works once, and the strokes go out again.
// Against a Sin, a samurai or anybody else worth a duel there is nobody to kill, so there every cut that lands lights one: eight of them fill it
// (Jonathan, 2026-12-24, after playing it through: "it needs to be some stuff where you get it after 8 successful hits or so"; fight.js wound, fair.js hits).
// Nothing else fills it: no blocks, no dodges. Nothing empties it either: not time, not death, not leaving the game.
import {state,has} from './state.js'
import {stanceMul} from './stances.js'
import {name as keyName} from './keys.js'
export const CHARGE={
 kills:8,     // lives one Q costs
 captain:2,   // a captain counts for this many
 strong:3,    // and a Sin, a samurai, a clan leader or a master for this many
 left:2       // No Witnesses: what stays lit after a Q
}
// Three skills of the Execution tree and the Ox stance make it one life cheaper each.
export const need=()=>CHARGE.kills-['Ground Execution','Combat Execution','Decapitation'].filter(has).length-(stanceMul('meter')<1?1:0)
export const charge=()=>Math.min(state.charge||0,need())
export const full=()=>charge()>=need()-1e-6
export const spend=()=>{state.charge=has('No Witnesses')?CHARGE.left:0}
export const worth=e=>e.rank.boss||e.worn_!==undefined||e.rival||e.sworn_?CHARGE.strong:e.rank.captain?CHARGE.captain:1
export const paid=n=>{state.charge=Math.min(need(),(state.charge||0)+n)}
// ---- under your health: one stroke for every life, or for every cut that landed in a duel ----
let was=''
export function drawCharge(el,streak,near){
 const n=need(),on=Math.floor(charge()+1e-6),all=on>=n,q=keyName('finish'),k=q+'|'+n+'|'+on+'|'+(streak>2?streak:'')+'|'+(!on&&!near)
 if(k===was)return;was=k
 if(el.childElementCount!==n+2){el.innerHTML='<b>Q</b>'+'<i>/</i>'.repeat(n)+'<span></span>'}
 el.hidden=false;if(el.firstChild.textContent!==q)el.firstChild.textContent=q;el.classList.toggle('off',!on&&!near&&!(streak>2));el.classList.toggle('full',all);[...el.querySelectorAll('i')].forEach((x,i)=>x.classList.toggle('on',i<on));el.lastChild.textContent=streak>2?'×'+streak:''
}
