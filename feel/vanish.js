// He goes out like a lamp, walks round you where only the grass and the water show it, and comes back with the sword already up.
// First the Cursed Samurai's (curse.js); since 2026-12-22 the seven have it too, each in his own color (Jonathan: "the bosses maybe more like that").
import * as THREE from 'three'
import {blows} from './enemy.js'
import {Fighter} from './fighter.js'
const V=THREE.Vector3,PI=Math.PI,rnd=(a,b)=>a+(b-a)*Math.random(),{cutB}=blows
// away: how long he is gone. first, gap: seconds before the first time, and between two. e.due() is true when it is time; e.vanish(feint) does it.
export function vanishing(e,fight,{ash='#8d8c86',pale='#ece8da',ring='#e4dfce',away=[2,4],first=10,gap=[20,25]}={}){
  const P=fight.player,fx=fight.effects,world=Fighter.world,map=world.map,yard=e.arena,trace=world.u.unseen.value
  const blow=e=>{const at=fight.chest(e);fx.burst(at,{count:110,color:ash,speed:4,fall:-.4,life:1.1,size:.13,spread:.7});fx.burst(at,{count:40,color:pale,speed:6,fall:0,life:.7,spread:.5})}
  let g=null,clock=0,next=first;const step=e.update.bind(e)
  const show=()=>{e.unseen_=false;e.hide(false);e.lift=0;trace.y=0;e.sure=null;for(const c of e.cloths)c.first=true;blow(e)}
  const face=()=>{e.yaw=e.headYaw=e.goal=Math.atan2(P.pos.x-e.pos.x,P.pos.z-e.pos.z)}
  e.vanish=(feint,quick)=>{if(g)return;e.pattern=null;e.stop(.1);e.mode='';g={t:0,T:quick||rnd(...away),feint,a:Math.atan2(e.pos.x-P.pos.x,e.pos.z-P.pos.z),s:Math.random()<.5?-1:1,r:Math.max(3.4,e.pos.distanceTo(P.pos)),foot:0};blow(e);clock=0}
  Object.defineProperty(e,'away_',{get:()=>!!g})
  e.update=(dt,p,time,wind,...a)=>{
   // Killed or beaten while he was going: he is there again at once, wherever he had got to.
   if(g&&(e.dying_||e.kneels||e.dead!==undefined)){g=null;trace.y=0;e.unseen_=false;if(e.hid)e.hide(false);e.fx.gone.value=0;for(const c of e.cloths)c.first=true}
   clock+=dt;if(!g){step(dt,p,time,wind,...a);if(e.feint_>0&&(e.feint_-=dt)<=0){e.feint_=0;if(e.attacking){const s=e.pos.clone().sub(P.pos);e.vanish(false,.55);g.a=Math.atan2(s.x,s.z)+PI;g.across=true}}return}
   g.t+=dt;e.wait=2;e.haunt?.(dt,fx,time);e.fx.flash.value=0
   if(!e.unseen_){e.fx.gone.value=Math.min(1,g.t/.22);e.animate(dt,wind,time);if(g.t>.22){e.unseen_=true;e.hide(true);g.t=0}return}
   P.calmFor=0;if(P.dead){show();g=null;e.fx.gone.value=0;return}
   if(!g.across){g.a+=g.s*dt*(1.1+.5*Math.sin(g.t*2));g.r+=(4.2-g.r)*dt}
   let x=P.pos.x+Math.sin(g.a)*g.r,z=P.pos.z+Math.cos(g.a)*g.r;{const A=e.arena||yard,d=A?Math.hypot(x-A.x,z-A.z):0;if(A&&d>A.r){x=A.x+(x-A.x)/d*A.r;z=A.z+(z-A.z)/d*A.r;g.s=Math.random()<.02?-g.s:g.s}}
   if(world.open(x,z)){e.pos.set(x,world.height(x,z),z)}else g.s=-g.s
   trace.set(e.pos.x,1,e.pos.z);g.foot-=dt;if(g.foot<=0){g.foot=.24;const k=map.type(e.pos.x,e.pos.z);if(e.pos.y<.15)world.ripple(e.pos.x,e.pos.z);fx.burst(e.pos.clone().setY(e.pos.y+.08),{count:7,color:k==='snow'?'#e8eef2':k==='ash'?'#a08a82':'#8f8672',speed:.9,up:.9,fall:2,life:.6,size:.11})}
   // One second of warning, with the sword already up.
   if(g.t>g.T){const was=g;g=null;const A0=was.across?was.a:was.a+rnd(-.4,.4)
    // With your back to the edge he comes from the nearest side that has ground.
    for(const o of [0,.6,-.6,1.2,-1.2,1.8,-1.8,2.6]){const A=A0+o,px=P.pos.x+Math.sin(A)*2.5,pz=P.pos.z+Math.cos(A)*2.5;if(world.open(px,pz)&&!(e.arena&&Math.hypot(px-e.arena.x,pz-e.arena.z)>e.arena.r)){e.pos.set(px,world.height(px,pz),pz);break}}
    show();e.fadeIn=.16;face();fx.ring(e.pos.clone().setY(e.pos.y+.1),ring,2.4,.3);e.begin([was.feint?cutB(1.05,{big:true}):cutB(was.across?.85:1,{big:true})]);e.feint_=was.feint?.42:0}
  }
  const n0=e.remove.bind(e);e.remove=()=>{trace.y=0;n0()}
  e.due=()=>clock>next&&(next=rnd(...gap),true)
 }
