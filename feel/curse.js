// Someone who should have died three hundred years ago.
import {tempo} from './tempo.js'
import {teach} from './schools.js'
import {vanishing} from './vanish.js'
import * as THREE from 'three'
import {blows} from './enemy.js'
import {Fighter,move} from './fighter.js'
import {special,heaven} from './heaven.js'
import {wear} from './regalia.js'
import {state,save,changed,grantPoint} from './state.js'
import {RIFT} from './arts.js'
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
  const e=fight.spawn(rank(),x,z,{aware:false,danger:0});teach(e,'Cursed');e.noCounter=true;e.cursed_=true;heaven(e,fight);vanishing(e,fight,{ash:ASH,pale:'#ece8da',ring:'#e4dfce'});let n=0
  e.patrol=function(dt){this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},Math.atan2(P.pos.x-this.pos.x,P.pos.z-this.pos.z),.4)}
  e.damage=b=>second?(b.big?1.8:1.3):(b.big?1.7:1.2)
  e.choose=p=>{const far=e.pos.distanceTo(p.pos);if(e.due())return e.vanish(second&&Math.random()<.5);const k=far>5?['pass','wave','charge'][n%3]:['pair','pass','wait','wave','fall','flurry','pair','leap','ring','wait','pass','charges'][n%12];n++;e.begin(special[k]?special[k]():own[k]())}
  tempo(e,fight,{haste:1.15,strings:[2,4],tired:.75,hold:[.4,1.1]});return e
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
 const NAME='Where he stands'
 {const [X,Z]=WOODS
  land.add(NAME,X,Z,14,c=>{
   let e=null,begun=false,ending=false
   // Once the air has him, that scene cleans up after itself.
   const drop=()=>{if(ending&&e)return;if(e){pull(e);hud.boss(null);land.trial(null)}e=null;begun=ending=false;trace.y=0}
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
   // Your sword does it, all of it (Jonathan, 2026-12-23). The Rift is still the best thing you have against him: it takes more and holds him.
   const start=()=>{
    e=make(X,Z-6,true);e.home=new V(X,P.pos.y,Z);e.fadeIn=1;e.fx.gone.value=1;e.word=()=>{}
    const step=e.update;e.update=(dt,...a)=>{step(dt,...a);if(e&&!e.low&&e.hp<=e.max*.5){e.low=true;e.haste+=.07;blow(e);land.glare?.show(e);fight.shake=.15}
     // The air closes slower here: he is not from this side either.
     const T=land.tech;if(T?.cool?.[RIFT]>9)T.cool[RIFT]=9}
    // Nothing kills him. When there is nothing left of him the air opens by itself and takes him back.
    // First the red picture, like everybody else (lastcut.js). Out of the white after it comes the air.
    const open=()=>{if(P.dead||!e){ending=false;return}const d=e.pos.clone().sub(P.pos).setY(0).normalize();const t=land.tear(e.pos.clone().addScaledVector(d,1.6).setY(e.pos.y+1.9),d,{wide:4.6});t.slant=.12;end(t)}
    e.die=()=>{e.hp=.01;if(ending||P.dead)return;ending=true;const L=land.lastcut;L?.can(e)?L.begin(e,{way:'rise',then:open},[],()=>{}):open()}
    e.onTorn=t=>{t.held.push(e);if(ending)return;e.fx.flash.value=1;e.hp-=e.max*.2;if(e.hp<=0)e.die();else e.stun(2.6)}
   }
   c.tick(()=>{
    if(f().cursed2)return;const d=Math.hypot(P.pos.x-X,P.pos.z-Z);if(!f().rift)return
    if(!e&&d<22&&!P.dead&&!land.busy)start()
    if(!e)return;if(!begun&&Math.hypot(P.pos.x-e.pos.x,P.pos.z-e.pos.z)<9&&!land.busy&&!P.dead){begun=true;const me=e,was=e.patrol,go=()=>{if(e!==me||me.dead!==undefined)return;me.patrol=was;me.stop?.(.15);me.aware=true;me.wait=.7;hud.boss(me)};land.stare.show(me,{at:{x:X,z:Z},gap:5.8,sign:land.stare.SIGN.Cursed,seconds:2}).then(filmed=>{if(e===me&&me.dead===undefined&&!P.dead)land.bounty.clash(me,{guard:'cursedclash',one:true,at:filmed?null:{x:X,z:Z},cut:filmed,n:8,done:go});else begun=false})}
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
