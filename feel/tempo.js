// How a boss breathes. He comes in, strikes in quick strings with hardly a pause, then he is spent and you cut him.
// The breather always comes, whether his blows were blocked, dodged or landed.
import {parried} from './enemy.js'
const rnd=(a,b)=>a+(b-a)*Math.random()
export function tempo(e,fight,{haste=1.2,strings=[2,3],tired=1.9,rest=[.05,.22],near=3.7}={}){
 const pick=()=>Math.round(rnd(...strings))
 let left=pick(),was=false,air=0,puff=0,fell=0
 e.haste=haste;e.eager=true;e.ring=2.2;e.rank={...e.rank,rest,near:e.rank.near>6?e.rank.near:near};const close=e.rank.near
 const deflected=e.deflected.bind(e),update=e.update.bind(e),stun=e.stun.bind(e)
 // A great blow that misses costs him as much as a string.
 // Dashing away must not cost you the opening: the further off you are, the longer he needs.
 e.stun=t=>{const far=e.pos.distanceTo(fight.player.pos);stun(Math.max(t??1.15,tired*.88)+Math.max(0,Math.min(1.5,(far-2.2)/3.6)));fell=.45}
 e.deflected=from=>{
  const more=e.pattern&&e.beat<e.pattern.length-1
  if(more)return deflected(from)
  // In the middle of it all a block only knocks his blade aside.
  if(left>1&&!e.pattern?.[e.beat]?.stick){e.pattern=null;e.rate=1;e.play(parried);e.reach(.3,e.pos.clone().sub(from).setY(0).normalize(),0,.12);e.wait=.05;return false}
  const r=deflected(from);e.rate=1.15/tired;return r
 }
 e.update=(dt,...a)=>{
  update(dt,...a);if(e.dead!==undefined)return
  // Scenes take him out of the fight. Nothing here touches him then.
  if(!e.aware){was=false;return}
  const now=!!e.pattern||e.attacking
  if(was&&!now){
   if(e.opened||--left<=0){if(!e.opened&&!e.move)e.stun(tired);left=pick();e.wait=rnd(.1,.3)}
  }
  was=now
  // His own weight carries him a few steps your way.
  if(e.opened&&fell>0){fell-=dt;const d=fight.player.pos.clone().sub(e.pos).setY(0),far=d.length();if(far>3)e.pos.addScaledVector(d.divideScalar(far),Math.min(far-3,dt*6.5*Math.min(1,fell/.2)));e.sure=null}
  // You can see him breathe.
  if(e.opened){if((puff-=dt)<=0){puff=.42;const h=e.bone.head.getWorldPosition(e.pos.clone());h.x+=Math.sin(e.yaw)*.2;h.z+=Math.cos(e.yaw)*.2;fight.effects.burst(h,{count:7,color:'#b9c2c4',speed:.7,up:.25,fall:-.25,life:.75,size:.09})}}else puff=.25
  // Running away only brings something that reaches you.
  air=e.aware&&!e.move&&e.pos.distanceTo(fight.player.pos)>4.6?air+dt:0;e.rank.near=air>.7?11:close
 }
 return e
}
