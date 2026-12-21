// Someone who should have died three hundred years ago. You cannot beat him until you can cut the air.
import {tempo} from './tempo.js'
import * as THREE from 'three'
import {blows} from './enemy.js'
import {Fighter,move} from './fighter.js'
import {special,heaven} from './heaven.js'
import {wear} from './regalia.js'
import {state,save,note,changed} from './state.js'
import {WOODS} from './rift.js'
const V=THREE.Vector3,PI=Math.PI,rnd=(a,b)=>a+(b-a)*Math.random(),{cutA,cutB,over,thrust}=blows,f=()=>state.flags
const IRON='#2b3034',BONE='#fff8e2',ASH='#8d8c86'
const rise=move([[2.2,'LayToIdle',0,1.53]],{grip:0,fade:.01}),lying=move([[900,'Death01',2.35,2.35]],{stay:true,grip:0,fade:0}),caught=move([[900,'Hit_Chest',.2,.24]],{stay:true,grip:0,fade:.15})
// Old armor down to the ribs. Nobody in the helmet. Below that, only letters.
wear.Cursed=(K,f)=>{
 const L=K.glow(BONE,.5);K.shell(IRON,BONE,'vRest.y>1.02&&vRest.y<1.37&&abs(vRest.x)<.185',{out:.055});K.shell(IRON,BONE,'abs(vRest.x)>.46&&abs(vRest.x)<.7&&vRest.y>1.2',{out:.018,step:.07});K.sode(IRON,BONE,{w:.3,rows:6})
 K.kabuto(IRON,BONE,'#77736a');K.put('head',new THREE.SphereGeometry(.135,18,14),new THREE.MeshBasicMaterial({color:'#000000'}),[0,.07,.02])
 // Two horns. One is broken off.
 for(const s of [1,-1])for(let i=0;i<(s>0?9:3);i++){const a=i*.17;K.put(0,new THREE.CylinderGeometry(.018-.0016*i,.02-.0016*i,.06,6),L,[s*(.09+.05*i-.012*i*a),.07+.034*i+.006*i*i,.12-.004*i],[0,0,-s*(1-.11*i)],f.hat)}
 for(const [x,l] of [[-.12,.5],[0,.7],[.11,.42]])K.strip('spine003',[x,-.12,-.16],.09,l,'#3b3d3e',{flare:.5,rows:9,gap:.35})
 let d=0;f.haunt=(dt,fx)=>{if(f.unseen_)return;d+=dt*70;while(d>1){d--;const a=rnd(0,6.283),r=rnd(.08,.34),y=rnd(.1,1.05);fx.burst(new V(f.pos.x+Math.sin(a)*r,f.pos.y+y+(f.lift||0),f.pos.z+Math.cos(a)*r),{count:1,color:Math.random()<.2?'#e9e5d8':ASH,speed:.25,dir:f.vel.clone().multiplyScalar(-.5),up:.1,fall:-.15,life:rnd(.5,1.1),size:rnd(.08,.13)})}}
}
export const cursedLook={robe:'#34393c',body:'#1b1e20',accent:'#85827a',hat:IRON,rim:BONE,steel:'#dcd9cd',trail:'#e4dfce',lite:false,sin:'Cursed',ghost:1.05}
const rank=()=>({name:'The Cursed Samurai',hp:40,rest:[.6,1.05],pace:2.3,boss:true,skilled:true,armored:true,spirit:true,sin:'Cursed',openRate:.8,patterns:[[cutA(.46)]],look:cursedLook,far:3,near:9.5})
const own={pair:()=>[cutA(.46,{next:.28}),cutB(.46,{big:true})],wait:()=>[cutB(.5,{next:.9}),cutA(.42,{next:.28}),cutB(.44,{big:true})],fall:()=>[over(.8,{next:.4}),thrust(.75,{reach:4.6,big:true,stick:1})]}
export function curse(land){
 const {fight,hud,player:P,effects:fx,world,map}=land,wait=t=>new Promise(r=>land.timers.push({t,r})),until=g=>new Promise(r=>land.timers.push({f:g,r}))
 const pull=e=>{const i=fight.enemies.indexOf(e);if(i>=0){e.remove();fight.enemies.splice(i,1)}}
 const blow=e=>{const at=fight.chest(e);fx.burst(at,{count:110,color:ASH,speed:4,fall:-.4,life:1.1,size:.13,spread:.7});fx.burst(at,{count:40,color:'#ece8da',speed:6,fall:0,life:.7,spread:.5})}
 let drain=0;const trace=world.u.unseen.value
 // He goes out like a lamp. What he walks through still moves.
 const gone=(e,second)=>{
  let g=null,clock=0,next=10;const step=e.update.bind(e)
  const show=()=>{e.unseen_=false;e.hide(false);e.lift=0;trace.y=0;e.sure=null;for(const c of e.cloths)c.first=true;blow(e)}
  const face=()=>{e.yaw=e.headYaw=e.goal=Math.atan2(P.pos.x-e.pos.x,P.pos.z-e.pos.z)}
  e.vanish=(feint,quick)=>{if(g)return;e.pattern=null;e.stop(.1);e.mode='';g={t:0,T:quick||rnd(2,4),feint,a:Math.atan2(e.pos.x-P.pos.x,e.pos.z-P.pos.z),s:Math.random()<.5?-1:1,r:Math.max(3.4,e.pos.distanceTo(P.pos)),foot:0};blow(e);clock=0}
  Object.defineProperty(e,'away_',{get:()=>!!g})
  e.update=(dt,p,time,wind,...a)=>{
   clock+=dt;if(!g){step(dt,p,time,wind,...a);if(e.feint_>0&&(e.feint_-=dt)<=0){e.feint_=0;if(e.attacking){const s=e.pos.clone().sub(P.pos);e.vanish(false,.55);g.a=Math.atan2(s.x,s.z)+PI;g.across=true}}return}
   g.t+=dt;e.wait=2;e.haunt?.(dt,fx,time);e.fx.flash.value=0
   if(!e.unseen_){e.fx.gone.value=Math.min(1,g.t/.22);e.animate(dt,wind,time);if(g.t>.22){e.unseen_=true;e.hide(true);g.t=0}return}
   P.calmFor=0;if(P.dead){show();g=null;e.fx.gone.value=0;return}
   if(!g.across){g.a+=g.s*dt*(1.1+.5*Math.sin(g.t*2));g.r+=(4.2-g.r)*dt}
   const x=P.pos.x+Math.sin(g.a)*g.r,z=P.pos.z+Math.cos(g.a)*g.r;if(world.open(x,z)){e.pos.set(x,world.height(x,z),z)}else g.s=-g.s
   trace.set(e.pos.x,1,e.pos.z);g.foot-=dt;if(g.foot<=0){g.foot=.24;const k=map.type(e.pos.x,e.pos.z);if(e.pos.y<.15)world.ripple(e.pos.x,e.pos.z);fx.burst(e.pos.clone().setY(e.pos.y+.08),{count:7,color:k==='snow'?'#e8eef2':k==='ash'?'#a08a82':'#8f8672',speed:.9,up:.9,fall:2,life:.6,size:.11})}
   // One second of warning, with the sword already up.
   if(g.t>g.T){const was=g;g=null;const A=was.across?was.a:was.a+rnd(-.4,.4),px=P.pos.x+Math.sin(A)*2.5,pz=P.pos.z+Math.cos(A)*2.5;if(world.open(px,pz))e.pos.set(px,world.height(px,pz),pz);show();e.fadeIn=.16;face();fx.ring(e.pos.clone().setY(e.pos.y+.1),'#e4dfce',2.4,.3);e.begin([was.feint?cutB(1.05,{big:true}):cutB(was.across?.85:1,{big:true})]);e.feint_=was.feint?.42:0}
  }
  const n0=e.remove.bind(e);e.remove=()=>{trace.y=0;n0()}
  e.due=()=>clock>next&&(next=rnd(20,25),true)
 }
 const make=(x,z,second)=>{
  const e=fight.spawn(rank(),x,z,{aware:false,danger:0});e.noCounter=true;e.cursed_=true;heaven(e,fight);gone(e,second);let n=0
  e.patrol=function(dt){this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},Math.atan2(P.pos.x-this.pos.x,P.pos.z-this.pos.z),.4)}
  e.damage=b=>second?(b.big?1.8:1.3):(b.big?1.7:1.2)
  e.choose=p=>{const far=e.pos.distanceTo(p.pos);if(e.due())return e.vanish(second&&Math.random()<.5);const k=far>5?['charge','wave','leap'][n%3]:['pair','charge','wait','wave','fall','ring','pair','leap','wait','charges'][n%10];n++;e.begin(special[k]?special[k]():own[k]())}
  tempo(e,fight,{haste:1.15,strings:[2,3],tired:1.8});return e
 }
 land.cursed={make}
 // ================= seen from far away =================
 let next=90,figure=null
 const appear=()=>{
  for(let i=0;i<20;i++){const a=rnd(-1,1)+PI,r=rnd(13,16),x=P.pos.x+Math.sin(a)*r,z=P.pos.z+Math.cos(a)*r;if(!world.open(x,z)||world.height(x,z)<.4||Math.abs(world.height(x,z)-P.pos.y)>2.5)continue
   const e=figure=fight.spawn(rank(),x,z,{aware:false,danger:0});e.fake=true;e.age=0;e.fx.gone.value=1
   e.update=(dt,p,time,wind)=>{e.age+=dt;if(e.over){return}e.fx.gone.value=Math.max(0,1-e.age/2.5);e.goal=Math.atan2(P.pos.x-e.pos.x,P.pos.z-e.pos.z);e.look(dt,.3);e.haunt?.(dt,fx,time);e.animate(dt,wind,time);if(e.age>3&&(e.pos.distanceTo(P.pos)<9.5||e.age>16)){blow(e);e.over=true;land.timers.push({t:.01,r:()=>{pull(e);figure=null}})}}
   land.glance(e.pos,2.6);f().sights=(f().sights||0)+1;save();return true}
  return false
 }
 land.sighting=appear
 // ================= he comes =================
 let foe=null,fighting=0
 const shore=p=>{let best=null;for(let r=6;r<720&&!best;r+=8)for(let k=0;k<28;k++){const a=k/28*6.283,x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r,h=map.height(x,z);if(h<.12||h>.55||!map.open(x,z))continue;for(let q=0;q<8;q++)if(map.height(x+Math.sin(q*.785)*4,z+Math.cos(q*.785)*4)<-.5){best=[x,z];break}if(best)break}return best}
 const first=()=>{
  let at=null;for(let i=0;i<30&&!at;i++){const a=rnd(0,6.283),x=P.pos.x+Math.sin(a)*12,z=P.pos.z+Math.cos(a)*12;if(world.open(x,z)&&world.height(x,z)>.5&&Math.abs(world.height(x,z)-P.pos.y)<2)at=[x,z]}if(!at)return false
  const e=foe=make(at[0],at[1],false);e.fx.gone.value=1;e.fadeIn=1.6;e.home=P.pos.clone();fighting=0;land.glance(e.pos,3.4);blow(e)
  // No wound is deep enough. Not yet.
  const s=e.struck;e.struck=function(...a){const r=s.apply(this,a);return r};const hp=()=>{if(e.hp<e.max*.62)e.hp=e.max*.62};const u=e.update;e.update=(...a)=>{u(...a);hp()};e.die=()=>{e.hp=e.max*.62}
  fight.onFatal=()=>{if(foe!==e||e.ending)return false;lose(e);return true}
  land.timers.push({t:3,r:()=>{if(foe===e){e.aware=true;e.wait=.6;hud.boss(e)}}});return true
 }
 land.curseComes=first
 const lose=async e=>{
  if(e.ending)return;e.ending=true;fight.onFatal=null;P.hp=Math.max(P.hp,.4);land.staged=land.busy=P.locked=true;document.body.classList.add('scene');P.safe=99;P.release();P.poise(false);P.grabbed=null;fight.clash=null;hud.boss(null);state.flags.cursed1=true;state.flags.cursedAt=[P.pos.x,P.pos.z];state.track='woods';save()
  if(!e.away_)e.vanish(false,99);land.shot={pitch:38,yaw:0,distance:12,fog:[14,34],ease:.8};await wait(2.3)
  // Nothing. Then he is already past you.
  const d=new V(Math.sin(P.yaw),0,Math.cos(P.yaw)),at=fight.chest(P);fx.slash(at,.1,{length:13,width:.12,color:'#ece8da',life:.5});fight.freeze=.5;fight.shake=.2;fight.pain=1;await wait(.55);P.hp=.2;P.play(land.moves.death);P.reach(.6,d.negate(),0,.3);await wait(1.1);hud.dark(true);fight.reset();foe=null;land.shot=null;drain=0;trace.y=0
  const q=shore(P.pos)||[P.pos.x,P.pos.z];await wait(1.6);P.reset();land.go(q[0],q[1],PI);world.rain=true;P.draw(false);P.play(lying);P.safe=99;land.shot={pitch:42,yaw:0,distance:9,fog:[12,32],cut:true};await wait(.8);hud.slow(0,2.4);for(let i=0;i<5;i++){world.ripple(P.pos.x+rnd(-1,1),P.pos.z+rnd(-1,1));await wait(.6)}
  P.play(rise);await wait(2.4);land.shot=null;P.hp=2;P.safe=0;land.staged=land.busy=P.locked=false;document.body.classList.remove('scene');state.pos=[P.pos.x,P.pos.z];note('Him','I cut him eleven times. There was nothing there to cut. They say the dead in the wild woods know how.');second();changed();save();land.timers.push({t:70,r:()=>{world.rain=false}})
 }
 // ================= the second time =================
 let placed=false
 const second=()=>{
  if(placed||!f().cursedAt||f().cursed2)return;placed=true;const [X,Z]=f().cursedAt
  land.add('Where he won',X,Z,12,c=>{
   let e=null,begun=false,torn=0,tears=0
   const drop=()=>{if(e){pull(e);hud.boss(null)}e=null;begun=false;torn=tears=0;trace.y=0}
   c.onLeave=drop
   const end=async t=>{
    land.staged=land.busy=P.locked=true;document.body.classList.add('scene');P.safe=99;t.hold=true;e.unseen_=false;e.wait=99;e.pattern=null;e.play(caught);fight.hold=true;const from=e.pos.clone(),mouth=t.mouth(e.pos),to=mouth.clone().setY(from.y);let k=0;e.patrol=()=>{};e.aware=false;hud.boss(null);state.flags.cursed2=true
    e.update=(dt,p,time,wind)=>{e.tick(dt);e.haunt?.(dt,fx,time);e.look(dt,.15);e.pose(dt);const q=e.frame('head',new THREE.Quaternion());if(e.fist)e.arm('R',e.fist,new V(0,-1,.3));e.drape(dt,wind,time);e.trail.update(dt)}
    land.shot={pitch:26,yaw:0,distance:7.5,fog:[14,38],ease:.6}
    await until(()=>{k=Math.min(1,k+1/60/1.1);const q=k*k;e.pos.lerpVectors(from,to,q);e.lift=-.75*q;e.fx.gone.value=.12*q;return k>=1})
    // One hand on the edge. He looks at you.
    e.fist=mouth.clone().add(new V(.15,.12,.25));e.goal=Math.atan2(P.pos.x-e.pos.x,P.pos.z-e.pos.z);for(let i=0;i<9;i++){fx.burst(e.fist,{count:4,color:'#ffffff',speed:1.6,life:.4});await wait(.22)}
    e.fist=null;k=0;await until(()=>{k=Math.min(1,k+1/60/.5);e.lift=-.75-1.6*k*k;e.fx.gone.value=.12+.88*k;return k>=1});land.shut(t);await wait(.5);pull(e);e=null;land.shot=null;await wait(1.4)
    P.safe=0;land.staged=land.busy=P.locked=false;document.body.classList.remove('scene');world.hush=false;state.points+=4;state.kills++;hud.toast('4 skill points.');changed();save()
   }
   const start=()=>{
    e=make(X,Z-6,true);e.home=new V(X,P.pos.y,Z);e.fadeIn=1;e.fx.gone.value=1;e.word=()=>{}
    Object.defineProperty(e,'solid',{get(){return !this.unseen_&&!(this.lift>.8)&&(!this.low||torn>0)}});e.stun_=e.stun
    const step=e.update;e.update=(dt,...a)=>{step(dt,...a);torn-=dt;if(!e)return;if(e.hp<=e.max*.5&&!e.low){e.low=true;e.hp=e.max*.5;blow(e);fight.shake=.15;fx.ring(e.pos.clone().setY(e.pos.y+.1),'#e4dfce',8,.9)}if(e.low&&!e.unseen_&&!e.away_&&e.dead===undefined){e.fx.gone.value=Math.max(e.fx.gone.value*.9,torn>0?0:.5);e.hp=Math.max(e.hp,e.max*.08)}}
    e.die=()=>{e.hp=e.max*.08}
    e.onTorn=t=>{if(!e.low){t.held.push(e);e.stun(2);return}tears++;if(tears>=3){end(t);return}torn=9;e.fx.gone.value=0;e.fx.flash.value=1;e.stun(2.6);t.held.push(e);hud.hint(null)}
   }
   c.tick(()=>{
    if(f().cursed2)return;const d=Math.hypot(P.pos.x-X,P.pos.z-Z);if(!f().rift)return
    if(!e&&d<17&&!P.dead&&!land.busy&&!fight.hostile.length)start()
    if(!e)return;if(!begun&&d<10){begun=true;e.aware=true;e.wait=1;hud.boss(e)}
    if((P.dead&&!land.staged)||d>30)drop()
   })
  })
 }
 land.curseAgain=second
 land.systems.push(dt=>{
  second()
  // Color leaves wherever he stands.
  const near=fight.enemies.find(e=>e.cursed_||e===figure),d=near?near.pos.distanceTo(P.pos):99,u=land.lens.last.uniforms.drain,want=near&&!near.over?Math.max(.35,Math.min(.95,1.5-d/16)):0;drain+=(want-drain)*Math.min(1,dt*.9);u.value=drain
  if(near){world.hush=true;curse.hush=true}else if(curse.hush){curse.hush=false;world.hush=false}
  if(foe&&foe.aware&&!foe.ending){fighting+=dt;if(P.pos.distanceTo(foe.pos)>28&&!foe.away_)foe.pos.copy(P.pos).add(new V(0,0,-9));if(fighting>84)lose(foe)}
  if(land.quiet||land.busy||P.dead||hud.foe||f().cursed1)return
  next-=dt;if(next>0)return;next=12
  if(fight.alive.length||map.where(P.pos.x,P.pos.z)||P.pos.y<.5||[...land.live.values()].some(c=>Math.hypot(c.X-P.pos.x,c.Z-P.pos.z)<c.def.r+6))return
  if(state.sins>=5){if(first())next=1e9}else if(state.sins>=2&&(f().sights||0)<3&&(f().sights||0)<state.sins-1&&appear())next=420
 })
}
