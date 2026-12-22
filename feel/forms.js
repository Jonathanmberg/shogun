// The first three combat arts (Jonathan, 2026-12-22). The black rock gives them for heads (heads.js, rock.js); they go on 1, 2 and 3 (techniques.js).
//  Battle Focus: 50% more damage for seven seconds.
//  Double Strike: for ten seconds every swing cuts twice; the second cut is a red slash a moment later.
//  Death Step: aim at anybody you can see, click, and you are there, killing him. It only rests once you have used it.
import * as THREE from 'three'
import {onScreen,clear} from './awareness.js'
import {Fighter} from './fighter.js'
const V=THREE.Vector3,flat=v=>v.clone().setY(0)
export const FOCUS='Battle Focus',DOUBLE='Double Strike',STEP='Death Step',RED='#ff2a1c'
// cooldown and lasts: seconds.
export const FORMS={
 [FOCUS]:{cooldown:25,lasts:7,damage:1.5,short:'Focus',text:'For seven seconds your sword does 50% more damage. Rests twenty-five seconds.'},
 [DOUBLE]:{cooldown:45,lasts:10,late:.17,short:'Double',text:'For ten seconds every swing cuts twice. A red slash follows the blade and does the same damage again. Rests forty-five seconds.'},
 [STEP]:{cooldown:30,short:'Step',text:'Press it, then look at anybody you can see. He turns red. Click, and you are beside him, and he dies. It does not matter how far away he is. Press it again to let it go. Rests thirty seconds, and only once you have used it.'}
}
export const ORDER=[STEP,FOCUS,DOUBLE]
// ---- Battle Focus and Double Strike: two clocks on the fight (fight.js reads them) ----
export function begin(F,name){
 const p=F.player,at=p.pos.clone().setY(p.pos.y+.1)
 if(name===FOCUS){F.focus=FORMS[name].lasts;F.effects.ring(at,'#f3dfae',3,.5);F.effects.burst(F.chest(p),{count:26,color:'#f3dfae',speed:1.6,up:1.4,fall:-.6,life:.9,size:.08})}
 else{F.double=FORMS[name].lasts;F.effects.ring(at,RED,3.4,.5);F.effects.burst(F.chest(p),{count:34,color:RED,speed:2.2,up:1.2,fall:-.4,life:.9,size:.09})}
 return true
}
// While one lasts, a few sparks leave the blade, so you can see that it is still on.
export function glow(F,dt){
 const p=F.player,c=F.double>0?RED:F.focus>0?'#f3dfae':null;if(!c||!p.drawn||p.dead||Math.random()>dt*16)return
 try{const s=p.steelAt();F.effects.burst(s.at.clone().addScaledVector(s.dir,Math.random()*.6),{count:1,color:c,speed:.25,up:.5,fall:-.3,life:.55,size:.07})}catch{}
}
// The second cut of a swing. hits: [{e,d}] what the first one did.
export function echo(F,m,hits){
 const p=F.player,dir=new V(Math.sin(p.goal),0,Math.cos(p.goal)),angle=-(m.angle||.35)
 F.later(FORMS[DOUBLE].late,()=>{
  if(p.dead)return
  F.effects.slash(hits.length?F.chest(hits[0].e):F.chest(p).addScaledVector(dir,1.3),angle,{length:4.4,width:.17,color:RED,life:.34})
  for(const {e,d} of hits){
   F.effects.burst(F.chest(e),{count:16,color:RED,speed:5,dir,life:.35})
   if(e.dead===undefined&&F.enemies.includes(e))F.wound(e,{...m,angle,lethal:false,silent:false,breaks:false,pierce:true,counter:true,quick:true},{amount:d})
  }
  if(hits.length)F.shake=Math.max(F.shake,.06)
 })
}
// ---- Death Step ----
export const canStep=e=>e.dead===undefined&&e.solid&&!e.ally&&!e.fake&&!e.unseen_&&!e.kneels&&!e.held_by&&!(e.lift>.8)&&(!e.rank.boss||e.aware)
const Q=new V()
// The man you look at: on the screen, in plain sight, nearest to its middle. Distance does not matter.
export function lookedAt(F,camera,time,keep){
 let best=null,score=.62
 for(const e of F.enemies){
  if(!canStep(e)||!onScreen(e,time))continue
  Q.set(e.pos.x,e.pos.y+1.1*(e.size||1),e.pos.z).project(camera);if(Q.z>1)continue
  const s=Math.hypot(Q.x,Q.y*.7)-(e===keep?.05:0);if(s<score&&clear(e,F.player,.05)){score=s;best=e}
 }
 return best
}
// There at once, and the execution begins. Red letters hang along the way you came.
export function deathStep(F,e){
 const p=F.player,W=Fighter.world,from=p.pos.clone(),d=flat(e.pos.clone().sub(from)),far=d.length();if(far>.01)d.divideScalar(far);else d.set(Math.sin(p.yaw),0,Math.cos(p.yaw))
 if(far>2.6){
  const gap=1.7*(e.size||1),spot=a=>{const x=e.pos.x-Math.sin(a)*gap,z=e.pos.z-Math.cos(a)*gap;return !W||W.open(x,z)&&Math.abs(W.height(x,z)-e.pos.y)<1.3?[x,z]:null},base=Math.atan2(d.x,d.z)
  let to=null;for(const o of [0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,PI])if(to=spot(base+o))break
  if(!to)return false
  p.freeze(d.clone().multiplyScalar(Math.min(far-gap,6)),5);p.move=null
  p.at(to[0],to[1],Math.atan2(e.pos.x-to[0],e.pos.z-to[1]));p.lean=1;p.trail.cut()
  const a=from.setY(from.y+1.1),b=p.pos.clone().setY(p.pos.y+1.1),n=Math.min(150,Math.ceil(far*6)),side=new V(d.z,0,-d.x)
  // Torn, not a line: most of it hangs near the ground, thicker where you landed.
  for(let i=0;i<n;i++){const u=(i+Math.random())/n,q=a.clone().lerp(b,u).addScaledVector(side,(Math.random()-.5)*.55);q.y+=(Math.random()-.65)*1.3;F.effects.burst(q,{count:1,color:Math.random()<.12?'#ffd9cf':RED,speed:2.4,dir:d,up:.15,fall:.5,life:.25+.6*u*Math.random(),size:.05+.07*Math.random()})}
 }
 if(!F.finish(e))return false
 // Whoever stands near him has seen where you came from.
 for(const o of F.alive)if(o!==e&&!o.aware&&!o.rank.boss&&o.pos.distanceTo(e.pos)<12)o.alarm=Math.max(o.alarm||0,.8)
 F.shake=Math.max(F.shake,.14);return true
}
const PI=Math.PI
