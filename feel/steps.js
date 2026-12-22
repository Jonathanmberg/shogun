// The slow walk. He lifts the sword and the colour leaves the world. One step. One more. One more. Then it comes.
// How long he waits after the third step is never the same, and neither is what follows: watch the blade.
// Pale blue on the steel: block. Red: dash. Cut at him while he walks and he answers at once. Run, and he crosses the court.
import * as THREE from 'three'
import {blows} from './enemy.js'
import {Fighter} from './fighter.js'
import {special,RED,BLUE} from './heaven.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,rnd=(a,b)=>a+(b-a)*Math.random(),{cutA,cutB,over,thrust}=blows,STEP=.46
// What can follow the third step.
const ends={
 cut:{c:BLUE,go:()=>[cutB(.5,{big:true,reach:2.8,rush:9})]},
 lunge:{c:RED,go:()=>[thrust(.62,{reach:5,big:true,stick:1,rush:8})]},
 three:{c:BLUE,go:()=>[cutA(.48,{next:.16,rush:9}),cutB(.36,{next:.16}),over(.62,{red:true,big:true,stick:1})]},
 behind:{c:BLUE,lie:true,go:()=>[cutB(1.05,{big:true})]},
 cross:{c:RED,go:()=>special.charge(.8,{run:10})},
 answer:{c:BLUE,go:()=>[cutA(.46,{big:true,rush:8})]}
}
// first, gap: seconds before the first walk, and between two. e.walks() is true when it is time; e.stalk(part) starts it (part 1, 2 or 3: later is quicker, with more endings).
export function steps(e,fight,{first=7,gap=[17,23]}={}){
 const P=fight.player,fx=fight.effects,world=Fighter.world,update=e.update.bind(e),struck=e.struck,low=()=>e.pos.clone().setY(e.pos.y+.1)
 let w=null,clock=0,next=first,last=''
 const face=()=>Math.atan2(P.pos.x-e.pos.x,P.pos.z-e.pos.z),far=()=>Math.hypot(P.pos.x-e.pos.x,P.pos.z-e.pos.z)
 const quit=()=>{w=null;clock=0;e.raised=0;e.fx.gone.value=0;fight.dread_=.01}
 e.walks=()=>clock>next
 e.stalk=(part=1,end)=>{
  const all=part===1?['cut','lunge','cut']:part===2?['cut','lunge','three']:['cut','lunge','three','behind'],pool=all.filter(k=>k!==last)
  last=end||pool[Math.floor(Math.random()*pool.length)];next=rnd(...gap)-part*1.5
  e.pattern=null;e.stop(.25);e.mode='';w={at:'away',t:0,n:0,part,end:last,ph:e.phase_,hold:0};if(far()>5.6)w.at='lift'
  else{fx.burst(fight.chest(e),{count:80,color:'#ffffff',speed:3.5,fall:-.4,life:.9});sfx.play('vanish',{at:e})}
 }
 Object.defineProperty(e,'stalking',{get:()=>!!w})
 const strike=k=>{const s=ends[k];quit();e.trail.mesh.material.color.set(s.c);e.begin(s.go());if(s.lie)e.feint_=.34}
 // The far side of the court, seven metres from you.
 const place=()=>{const A=e.arena||{x:e.pos.x,z:e.pos.z,r:9},d=new V(A.x-P.pos.x,0,A.z-P.pos.z);if(d.length()<.5)d.set(Math.sin(e.yaw),0,-Math.cos(e.yaw));d.normalize()
  for(const r of [7,6.2,5.4])for(const a of [0,.5,-.5,1,-1]){const q=d.clone().applyAxisAngle(new V(0,1,0),a),x=P.pos.x+q.x*r,z=P.pos.z+q.z*r;if(Math.hypot(x-A.x,z-A.z)<Math.min(A.r,7.4)&&world.open(x,z)){e.pos.set(x,world.height(x,z),z);return}}}
 // A cut at him while he walks only wakes the sword.
 e.struck=function(...a){if(!w)return struck.apply(this,a);if(w.at==='away')return 'passed';fx.burst(fight.chest(e),{count:24,color:'#ffffff',speed:5,life:.3});strike('answer');return 'blocked'}
 e.update=(dt,p,time,wind,...a)=>{
  clock+=dt
  if(!w)return update(dt,p,time,wind,...a)
  if(P.dead||e.dead!==undefined||!e.aware||e.opened||e.move||e.away_||e.phase_!==w.ph){quit();return update(dt,p,time,wind,...a)}
  w.t+=dt;e.wait=Math.max(e.wait,.5);e.fx.flash.value*=.8;e.haunt?.(dt,fx,time);let speed=0;const quick=[1,1,.86,.74][w.part]
  if(w.at==='away'){
   e.fx.gone.value=w.t<.25?w.t/.25:Math.max(0,1-(w.t-.45)/.4)
   if(w.t>.4&&!w.moved){w.moved=true;place();e.sure=null;for(const c of e.cloths)c.first=true;e.yaw=e.headYaw=e.goal=face();fx.ring(low(),'#ffffff',2.4,.4);sfx.play('appear',{at:e,volume:.7})}
   if(w.t>.9){w.at='lift';w.t=0;e.fx.gone.value=0}
  }else if(w.at==='lift'){
   // The sword goes up. Nothing else moves.
   fight.dread_=.95;e.raised=Math.min(1,w.t/.7);if(w.t>1.15*quick){w.at='step';w.t=0}
  }else if(w.at==='step'){
   // Each step is as long as it has to be to bring him to you on the third.
   if(!w.len){const left=3-w.n;w.len=Math.max(.75,Math.min(2.3,(far()-3.1)/left));w.n++;e.phase=w.n%2?.12:.62;w.down=false}
   if(w.t<STEP)speed=w.len/STEP
   if(!w.down&&w.t>STEP*.86){w.down=true;const k=w.n/3
    sfx.play('step_stone',{at:e,volume:3,rate:.72});sfx.play('boss_land',{at:e,volume:.22+.16*k,rate:.7});fight.shake=Math.max(fight.shake,.03+.04*k)
    fx.ring(low(),'#ffffff',1.6+1.2*k,.5);fx.burst(low(),{count:16+14*w.n,color:'#cfd9de',speed:1.8+k,up:.5,fall:.6,life:.8,size:.1})}
   if(w.t>STEP+.12&&far()<2.5&&w.n<3){strike('answer');return e.animate(dt,wind,time)}
   if(w.t>STEP+(w.n<3?w.n===1?.7:.5:.05)*quick){w.len=0;w.t=0;if(w.n>=3){w.at='hold';w.hold=rnd(.35,w.part===3?1.15:.85);if(far()>5.2)w.end='cross'}}
  }else{
   // The third step is down and the colour comes back at once. The steel tells you which it is.
   const c=ends[w.end].c,g=e.sword.parent;if(!w.told){w.told=true;fight.dread_=.01;fx.ring(low(),c,3.2,.45)}
   for(let i=0;i<4;i++)fx.burst(new V(0,0,rnd(.2,1)).applyQuaternion(g.quaternion).add(g.position),{count:1,color:c,speed:.3,up:.2,fall:0,life:.35,size:.1})
   if(w.t>w.hold){strike(w.end);return e.animate(dt,wind,time)}
  }
  e.locomote(dt,{dir:new V(P.pos.x-e.pos.x,0,P.pos.z-e.pos.z).normalize(),speed,run:0,sneak:0},face(),.12)
  e.animate(dt,wind,time)
 }
 const gone=e.remove.bind(e);e.remove=()=>{quit();fight.dread_=0;gone()}
 return e
}
