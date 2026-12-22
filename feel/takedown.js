// The kill from behind (Jonathan, 2026-12-22: "if youre sneaking up behind someone. or in grass. q ... you go behind then and kill them").
// Always there, no skill. Only a man who has not seen you, and only one. How it looks is staged in kneel.js (shadow).
import {name as keyName} from './keys.js'
export const TAKE={reach:3.6,        // meters
 behind:.15,                         // how far round to his side still counts as behind him (cos; 0 is exactly beside)
 calm:9}                             // nobody who is already fighting you may stand this close
const flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function takedown(land,free=()=>true){
 const {fight,player:P,world}=land;let seen=null,at=-1
 const fits=e=>{const r=e.rank;if(e.aware||e.spot_||e.dead!==undefined||r.boss||r.sin||r.ghost||r.spirit||r.shade||e.fake||e.ally||e.unseen_||e.kneels||e.held_by||e.waits_||e.rival||e.duel||!e.solid||e.lift>.3||e.fleeing>0)return false
  const d=flat(e.pos,P.pos);if(d>TAKE.reach||Math.abs(e.pos.y-P.pos.y)>1)return false
  // Out of the grass you may come from anywhere. In the open only from behind.
  const front=((P.pos.x-e.pos.x)*Math.sin(e.yaw)+(P.pos.z-e.pos.z)*Math.cos(e.yaw))/(d||1);if(!P.concealed&&front>TAKE.behind)return false
  // There has to be room at his back, and no wall between you.
  const x=e.pos.x-Math.sin(e.yaw)*.6,z=e.pos.z-Math.cos(e.yaw)*.6;return world.open(x,z)&&world.open((x+P.pos.x)/2,(z+P.pos.z)/2)}
 const find=()=>{if(!P.crouch||P.dead||P.grabbed||P.boat||P.move||P.locked||P.rooted||P.load||land.busy||land.staged||land.quiet||land.knees?.busy||land.multi?.on||!free()||fight.hostile.some(e=>flat(e.pos,P.pos)<TAKE.calm))return null
  return fight.alive.filter(fits).sort((a,b)=>flat(a.pos,P.pos)-flat(b.pos,P.pos))[0]||null}
 // Asked for every head on screen: worked out once a frame.
 const target=()=>{const n=performance.now();if(n-at>12){at=n;seen=find()}return seen}
 land.takedown={target,find,start:()=>{const e=find();if(!e)return false;seen=null;land.knees.shadow(e);return true},ask:e=>e===target()?{key:keyName('finish'),kill:true}:null}
}
