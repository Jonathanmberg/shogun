// Someone who should have died three hundred years ago. You cannot beat him until you can cut the air.
import {tempo} from './tempo.js'
import {vanishing} from './vanish.js'
import * as THREE from 'three'
import {blows} from './enemy.js'
import {Fighter,move} from './fighter.js'
import {special,heaven} from './heaven.js'
import {wear} from './regalia.js'
import {state,save,changed,grantPoint} from './state.js'
import {RIFT} from './arts.js'
import {name as keyName} from './keys.js'
import {WOODS} from './rift.js'
const V=THREE.Vector3,PI=Math.PI,rnd=(a,b)=>a+(b-a)*Math.random(),{cutA,cutB,over,thrust}=blows,f=()=>state.flags
const IRON='#2b3034',BONE='#fff8e2',ASH='#8d8c86'
const caught=move([[900,'Hit_Chest',.2,.24]],{stay:true,grip:0,fade:.15})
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
 const make=(x,z,second)=>{
  const e=fight.spawn(rank(),x,z,{aware:false,danger:0});e.noCounter=true;e.cursed_=true;heaven(e,fight);vanishing(e,fight,{ash:ASH,pale:'#ece8da',ring:'#e4dfce'});let n=0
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
 // ================= he stands among the dead =================
 // Only in the wild woods, and only once you can cut the air (Jonathan, 2026-12-22). No ambush anywhere else.
 const FLOOR=[.5,.34,.17],NAME='Where he stands'
 {const [X,Z]=WOODS
  land.add(NAME,X,Z,14,c=>{
   let e=null,begun=false,torn=0,tears=0
   const drop=()=>{if(e){pull(e);hud.boss(null);land.trial(null)}e=null;begun=false;torn=tears=0;trace.y=0}
   c.onLeave=drop
   const end=async t=>{
    land.staged=land.busy=P.locked=true;document.body.classList.add('scene');P.safe=99;t.hold=true;e.unseen_=false;e.wait=99;e.pattern=null;e.play(caught);fight.hold=true;const from=e.pos.clone(),mouth=t.mouth(e.pos),to=mouth.clone().setY(from.y);let k=0;e.patrol=()=>{};e.aware=false;hud.boss(null);land.trial(null);state.flags.cursed2=true
    e.update=(dt,p,time,wind)=>{e.tick(dt);e.haunt?.(dt,fx,time);e.look(dt,.15);e.pose(dt);const q=e.frame('head',new THREE.Quaternion());if(e.fist)e.arm('R',e.fist,new V(0,-1,.3));e.drape(dt,wind,time);e.trail.update(dt)}
    land.shot={pitch:26,yaw:0,distance:7.5,fog:[14,38],ease:.6}
    await until(()=>{k=Math.min(1,k+1/60/1.1);const q=k*k;e.pos.lerpVectors(from,to,q);e.lift=-.75*q;e.fx.gone.value=.12*q;return k>=1})
    // One hand on the edge. He looks at you.
    e.fist=mouth.clone().add(new V(.15,.12,.25));e.goal=Math.atan2(P.pos.x-e.pos.x,P.pos.z-e.pos.z);for(let i=0;i<9;i++){fx.burst(e.fist,{count:4,color:'#ffffff',speed:1.6,life:.4});await wait(.22)}
    e.fist=null;k=0;await until(()=>{k=Math.min(1,k+1/60/.5);e.lift=-.75-1.6*k*k;e.fx.gone.value=.12+.88*k;return k>=1});land.shut(t);await wait(.5);pull(e);e=null;land.shot=null;await wait(1.4)
    P.safe=0;land.staged=land.busy=P.locked=false;document.body.classList.remove('scene');world.hush=false;state.kills++;grantPoint(2);changed();save()
   }
   const tell=()=>{const k=land.tech?.riftKey;land.trial('Cut the air open beside him',k?'Steel goes through him now. Press '+keyName(k)+'. Three times.':'Steel goes through him now. Put the Rift on a key first.')}
   const start=()=>{
    e=make(X,Z-6,true);e.home=new V(X,P.pos.y,Z);e.fadeIn=1;e.fx.gone.value=1;e.word=()=>{}
    Object.defineProperty(e,'solid',{get(){return !this.unseen_&&!(this.lift>.8)&&(!this.low||torn>0)}});e.stun_=e.stun
    const step=e.update;e.update=(dt,...a)=>{step(dt,...a);torn-=dt;if(!e)return;if(e.hp<=e.max*.5&&!e.low){e.low=true;e.hp=e.max*.5;blow(e);tell();fight.shake=.15;fx.ring(e.pos.clone().setY(e.pos.y+.1),'#e4dfce',8,.9)}if(e.low&&!e.unseen_&&!e.away_&&e.dead===undefined){e.fx.gone.value=Math.max(e.fx.gone.value*.9,torn>0?0:.5);const low=FLOOR[Math.min(2,tears)];if(e.hp<e.max*low){e.hp=e.max*low;if(tears&&torn>.4){torn=.4;blow(e)}}}
     // The air closes slower here: he is not from this side either.
     const T=land.tech;if(T?.cool?.[RIFT]>9)T.cool[RIFT]=9}
    e.die=()=>{e.hp=e.max*(e.low?FLOOR[Math.min(2,tears)]:.5)}
    e.onTorn=t=>{if(!e.low){t.held.push(e);e.stun(2);return}tears++;if(tears>=3){end(t);return}torn=9;e.hp=Math.max(e.max*FLOOR[tears],e.hp-e.max*.03);e.fx.gone.value=0;e.fx.flash.value=1;e.stun(2.6);t.held.push(e);hud.hint(null)}
   }
   c.tick(()=>{
    if(f().cursed2)return;const d=Math.hypot(P.pos.x-X,P.pos.z-Z);if(!f().rift)return
    if(!e&&d<22&&!P.dead&&!land.busy)start()
    if(!e)return;if(!begun&&Math.hypot(P.pos.x-e.pos.x,P.pos.z-e.pos.z)<11){begun=true;e.aware=true;e.wait=1;hud.boss(e)}
    if((P.dead&&!land.staged)||d>30)drop()
   })
  })}
 land.systems.push(dt=>{
  // Color leaves wherever he stands.
  const near=fight.enemies.find(e=>e.cursed_||e===figure),d=near?near.pos.distanceTo(P.pos):99,u=land.lens.last.uniforms.drain,want=near&&!near.over?Math.max(.35,Math.min(.95,1.5-d/16)):0,dread=fight.dread_||0;drain+=(Math.max(want,dread)-drain)*Math.min(1,dt*(dread>.1?3:dread?14:.9));u.value=drain
  if(near){world.hush=true;curse.hush=true}else if(curse.hush){curse.hush=false;world.hush=false}
  if(land.quiet||land.busy||P.dead||hud.foe||f().rift||f().cursed2)return
  next-=dt;if(next>0)return;next=12
  if(fight.alive.length||map.where(P.pos.x,P.pos.z)||P.pos.y<.5||[...land.live.values()].some(c=>Math.hypot(c.X-P.pos.x,c.Z-P.pos.z)<c.def.r+6))return
  if(state.sins>=2&&(f().sights||0)<3&&(f().sights||0)<state.sins&&appear())next=420
 })
}
