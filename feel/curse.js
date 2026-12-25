// Someone who should have died three hundred years ago.
// He stood in the wild woods and waited (2026-12-22). Now he does not wait: once all seven are dead he comes from behind, in the Imperial Lands, and he comes
// until he is beaten (Jonathan, 2026-12-24: "the cursed warrior should just spawn behind you. like a samurai, not go into his territory").
import {tempo} from './tempo.js'
import {teach,CUT} from './schools.js'
import {POSE} from './stances.js'
import {signature} from './signature.js'
import {body,others} from './lone.js'
import {landAt} from './territories.js'
import {vanishing} from './vanish.js'
import * as THREE from 'three'
import {blows} from './enemy.js'
import {Fighter,move} from './fighter.js'
import {special,heaven} from './heaven.js'
import {wear} from './regalia.js'
import {state,save,changed,grantPoint} from './state.js'
import {RIFT} from './arts.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,PI=Math.PI,rnd=(a,b)=>a+(b-a)*Math.random(),{cutA,cutB,over,thrust}=blows,f=()=>state.flags
const IRON='#2b3034',BONE='#fff8e2',ASH='#8d8c86',PALE='#ece8da',RED='#ff2a1c'
export const HUNT={
 hp:124,           // his life
 first:[24,38],    // how far you walk in the Imperial Lands before he is behind you
 again:[55,80],    // and after he has beaten you, or you got away
 near:95,          // this close to the temple he does not wait any longer
 behind:6.4,steps:2.7, // where he comes out of the air, and how long you only hear him
 far:13,           // this far from him he is behind you again
 lost:70,          // and this far he lets you go
 years:4}          // how many of him stand round you in his great attack
const caught=move([[900,'Hit_Chest',.2,.24]],{stay:true,grip:0,fade:.15})
// Nobody in the helmet. Two horns, and one of them is broken off.
const crown=(K,f,L)=>{
 K.kabuto(IRON,BONE,'#77736a');K.put('head',new THREE.SphereGeometry(.135,18,14),new THREE.MeshBasicMaterial({color:'#000000'}),[0,.07,.02])
 for(const s of [1,-1])for(let i=0;i<(s>0?9:3);i++){const a=i*.17;K.put(0,new THREE.CylinderGeometry(.018-.0016*i,.02-.0016*i,.06,6),L,[s*(.09+.05*i-.012*i*a),.07+.034*i+.006*i*i,.12-.004*i],[0,0,-s*(1-.11*i)],f.hat)}}
// Old armor down to the ribs. Below that, only letters.
wear.Cursed=(K,f)=>{
 const L=K.glow(BONE,.5);K.shell(IRON,BONE,'vRest.y>1.02&&vRest.y<1.37&&abs(vRest.x)<.185',{out:.055});K.shell(IRON,BONE,'abs(vRest.x)>.46&&abs(vRest.x)<.7&&vRest.y>1.2',{out:.018,step:.07});K.sode(IRON,BONE,{w:.3,rows:6})
 crown(K,f,L)
 for(const [x,l] of [[-.12,.5],[0,.7],[.11,.42]])K.strip('spine003',[x,-.12,-.16],.09,l,'#3b3d3e',{flare:.5,rows:9,gap:.35})
 let d=0;f.haunt=(dt,fx)=>{if(f.unseen_||f.hid)return;d+=dt*70;while(d>1){d--;const a=rnd(0,6.283),r=rnd(.08,.34),y=rnd(.1,1.05);fx.burst(new V(f.pos.x+Math.sin(a)*r,f.pos.y+y+(f.lift||0),f.pos.z+Math.cos(a)*r),{count:1,color:Math.random()<.2?'#e9e5d8':ASH,speed:.25,dir:f.vel.clone().multiplyScalar(-.5),up:.1,fall:-.15,life:rnd(.5,1.1),size:rnd(.08,.13)})}}
}
export const cursedLook={robe:'#34393c',body:'#1b1e20',accent:'#85827a',hat:IRON,rim:BONE,steel:'#dcd9cd',trail:'#e4dfce',lite:false,sin:'Cursed',ghost:1.05}
const rank=()=>({name:'The Cursed Samurai',hp:HUNT.hp,rest:[.6,1.05],pace:2.3,boss:true,skilled:true,armored:true,spirit:true,sin:'Cursed',openRate:.8,patterns:[[cutA(.46)]],look:cursedLook,far:3,near:9.5})
const own={pair:()=>[cutA(.46,{next:.28}),cutB(.46,{big:true})],wait:()=>[cutB(.5,{next:.9}),cutA(.42,{next:.28}),cutB(.44,{big:true})],fall:()=>[over(.8,{next:.4}),thrust(.75,{reach:4.6,big:true,stick:1})]}
// ---------------- his great attack ----------------
// Everyone he has been since he should have died. They stand round you and flicker, and the light goes from one to the next: whoever has it cuts. The last one
// is he, and you are not looking at him.
const PASSED={robe:'#d9d5c7',body:'#8d8a80',accent:BONE,hat:'#5b6166',rim:BONE,steel:'#fffbee',trail:PALE,weapon:'katana',lite:true,ghost:.8,size:1.02,also:(K,f)=>crown(K,f,K.glow(BONE,.5))}
const years=k=>{
 const {e,P,fx,fight}=k,all=[],O=others(k,PALE),STANDS=['cursedhigh','cursedtail','cursedpoint','cursedside'],CUTS=[CUT.kesa({lean:.4}),CUT.flat({lean:.3}),CUT.back({lean:.36}),CUT.rise({lean:.4})];let blink=0
 const more=()=>{if(all.length>=HUNT.years)return false;const g=body(fight,PASSED,'Cursed');g.ink_=all.length%2?PALE:'#cfcabb';all.push(g);return true}
 const out=()=>{const at=k.chest(e);fx.burst(at,{count:120,color:ASH,speed:4,fall:-.4,life:1.1,size:.13,spread:.7});fx.burst(at,{count:40,color:PALE,speed:6,fall:0,life:.7,spread:.5});sfx.play('vanish',{at:e,volume:.8,rate:.7});k.w.gone=true;e.hide(true);e.trail.list.length=0}
 const back=(p,pose)=>{e.pos.set(p.x,k.H(p.x,p.z),p.z);e.sure=null;e.lift=0;for(const c of e.cloths)c.first=true;e.yaw=e.headYaw=e.goal=Math.atan2(P.pos.x-p.x,P.pos.z-p.z);k.act([[0,pose],[8,pose]],{grip:0});e.fade=e.turnBack=0;e.from_=null;e.key_=pose;e.trail.list.length=0;e.hide(false);k.w.gone=false;e.fx.gone.value=0;fx.burst(k.chest(e),{count:90,color:ASH,speed:3,fall:-.3,life:.9,size:.13,spread:.7});sfx.play('appear',{at:e,volume:.8,rate:.65})}
 return {more,
  *run(n){
   while(more());const UP=POSE.cursedhigh,T=[1,.9,.8][n-1],N=[3,4,6][n-1]
   yield*k.come(6.4);yield*k.room(4.2);k.light(.34,.4);sfx.play('soot_hum',{at:e,volume:.9,rate:.55})
   k.act([[0,POSE.cursedside],[.5,UP,'io'],[.8,{...UP,drop:UP.drop+.1}],[2,UP]],{grip:0});yield*k.wait(.62,dt=>k.gather(dt,PALE,1.2));out()
   k.round(all.length,4.5,3.3).forEach((q,i)=>O.enter(all[i],q.p,{want:.1,stand_:STANDS[i%4]}));yield*k.wait(.62)
   let last=null
   for(let i=0;i<N&&O.on.length;i++){
    const free=O.on.filter(g=>g!==last&&!g.run_),g=free[Math.floor(Math.random()*free.length)]||O.on[0];last=g;O.dust(g,26);O.cross(g,T,false,CUTS[i%4],POSE.cursedtail,{stay:true})
    yield*k.wait(T+[.34,.26,.2][n-1]);g.stand_=STANDS[(i+1)%4]}
   // All of them go out at the same moment.
   for(const g of [...O.on])O.leave(g);sfx.play('vanish',{at:P,volume:.6,rate:.8});k.light(.2,.6);yield*k.wait(.34)
   const f=P.yaw,p=k.near(f+PI,5.4,3.8);back(p,POSE.cursedtail);k.tint(RED);k.soon(true,1.28);yield*k.wait(.4,dt=>{k.gather(dt,PALE,.8);k.gather(dt,RED,.6,1.4)})
   yield*k.blows(special.charge(.88,{run:9,stick:0,big:true}),{each:dt=>{if(Math.random()<dt*60)fx.burst(k.chest(e,.3+Math.random()*1.2),{count:1,color:Math.random()<.5?PALE:ASH,speed:.5,up:.3,fall:-.2,life:.8,size:.13})}})
   k.tint(k.ink);yield*k.wait(.12)},
  // The ones who stand there flicker like bad light, and more so while one of them cuts.
  draw(dt){if((blink-=dt)<=0){blink=.07;const busy=O.on.some(g=>g.run_);for(const g of O.on)if(!g.run_)g.want=Math.random()<.2?.8:busy?.42+.2*Math.random():.06+.2*Math.random()}O.update(dt)},
  clear(){O.clear();if(e.hid&&!e.away_)e.hide(false)},
  gone(){for(const g of all)g.remove();all.length=0}}}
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
  tempo(e,fight,{haste:1.15,strings:[2,4],tired:.75,hold:[.35,.95],rows:1,turns:9,bite:.4,firm:true})
  if(second){let kit=null;signature(e,'Cursed',fight,{make:k=>kit=years(k),first:[6,8],gap:[9,12],quiet:true});e.more_=()=>kit.more();const up=e.update;e.phase_=1;e.update=(dt,...a)=>{const q=e.hp/e.max;if(e.aware)e.phase_=q>2/3?1:q>1/3?2:3;up(dt,...a)}}
  return e
 }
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
 // ================= he comes from behind =================
 const TEMPLE=map.site('Shogun’s Temple'),flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);let me=null,walked=0,due=rnd(...HUNT.first),look=0
 const here=()=>landAt(P.pos.x,P.pos.z).id==='shogun',wanted=()=>state.sins>=7&&!!f().prologue&&!f().cursed2&&!f().shogun&&here(),close=()=>Math.hypot(P.pos.x-TEMPLE.x,P.pos.z-TEMPLE.y)<HUNT.near
 const free=()=>!land.quiet&&!land.apart&&!land.busy&&!land.staged&&!land.ambushing&&!land.waking&&!land.reading&&!P.dead&&!P.boat&&!P.grabbed&&!P.locked&&!hud.foe&&!hud.talking&&!land.shot&&!land.bounty.on&&!land.bounty.duel&&!fight.hostile.length
 // Not in the middle of a village or a camp, unless you are almost at the temple.
 const named=()=>map.where(P.pos.x,P.pos.z)||[...land.live.values()].some(c=>c.def.r>5&&Math.hypot(c.X-P.pos.x,c.Z-P.pos.z)<c.def.r+3)
 const behind=()=>{
  const v=P.vel&&Math.hypot(P.vel.x,P.vel.z)>.5?Math.atan2(P.vel.x,P.vel.z):P.yaw,E=land.encounters
  for(const wide of [4.4,2.6])for(const o of [0,.3,-.3,.65,-.65,1.05,-1.05,1.5,-1.5])for(const l of [HUNT.behind,5.2,7.4]){const a=v+PI+o,x=P.pos.x+Math.sin(a)*l,z=P.pos.z+Math.cos(a)*l
   if(world.open(x,z)&&Math.abs(world.height(x,z)-P.pos.y)<1.5&&E.ground((x+P.pos.x)/2,(z+P.pos.z)/2,wide,9))return [x,z]}
  return null}
 const drop=()=>{if(!me)return;const {e}=me;me=null;land.ambushing=false;walked=0;due=rnd(...HUNT.again);if(hud.foe===e)hud.boss(null);land.trial(null);pull(e);trace.y=0}
 // Nobody sees him come. The color goes, the soldiers run, and there are steps behind you that are not yours.
 const come=()=>{
  const s=behind();if(!s)return false
  const e=make(s[0],s[1],true);e.home=new V((s[0]+P.pos.x)/2,P.pos.y,(s[1]+P.pos.z)/2);e.word=()=>{};e.yaw=e.headYaw=e.goal=Math.atan2(P.pos.x-s[0],P.pos.z-s[1]);e.fx.gone.value=1;e.fadeIn=1.02
  const stands=e.patrol;e.patrol=function(dt){this.fadeIn=1.02;const d=P.pos.clone().sub(this.pos).setY(0),l=d.length()||1;this.locomote(dt,{dir:d.divideScalar(l),speed:l>HUNT.behind-.6?Math.min(6.5,(P.speed||0)+.8*(l-HUNT.behind+.6)+.4):0,run:0,sneak:0},Math.atan2(d.x,d.z),.2)}
  me={e,stands,t:0,foot:.25,made:.3,begun:false,on:false,ending:false,dead:0};land.ambushing=true
  for(const o of fight.alive)if(o!==e&&!o.rank.boss&&!o.holds&&!o.foe&&!o.bounty&&!(o.fleeing>0)&&o.pos.distanceTo(P.pos)<42){o.pattern=null;o.stop?.(.1);o.aware=true;o.fleeing=99;o.ran=true}
  // Your sword does it, all of it (Jonathan, 2026-12-23). The Rift is still the best thing you have against him: it takes more and holds him.
  const step=e.update;e.update=(dt,...a)=>{step(dt,...a);if(me?.e!==e)return;if(!e.low&&e.hp<=e.max*.5){e.low=true;e.haste+=.07;blow(e);land.glare?.show(e);fight.shake=.15}
   // The air closes slower here: he is not from this side either.
   const T=land.tech;if(T?.cool?.[RIFT]>9)T.cool[RIFT]=9}
  // Nothing kills him. When there is nothing left of him the air opens by itself and takes him back.
  // First the red picture, like everybody else (lastcut.js). Out of the white after it comes the air.
  const open=()=>{if(P.dead||me?.e!==e){if(me)me.ending=false;return}const d=e.pos.clone().sub(P.pos).setY(0).normalize(),t=land.tear(e.pos.clone().addScaledVector(d,1.6).setY(e.pos.y+2.95),d,{wide:4.6});t.slant=.12;end(t,d)}
  e.die=()=>{e.hp=.01;if(me?.e!==e||me.ending||P.dead)return;me.ending=true;const L=land.lastcut;L?.can(e)?L.begin(e,{way:'rise',then:open},[],()=>{}):open()}
  e.onTorn=t=>{t.held.push(e);if(me?.e!==e||me.ending)return;e.fx.flash.value=1;e.hp-=e.max*.2;if(e.hp<=0)e.die();else e.stun(2.6)}
  return true}
 const begin=()=>{
  const q=me,{e}=q;q.begun=true;P.goal=Math.atan2(e.pos.x-P.pos.x,e.pos.z-P.pos.z);e.fadeIn=1.25;const at={x:(e.pos.x+P.pos.x)/2,z:(e.pos.z+P.pos.z)/2}
  const go=()=>{if(me!==q||e.dead!==undefined)return;e.patrol=q.stands;e.stop?.(.15);e.aware=true;e.wait=.7;q.on=true;land.ambushing=false;hud.boss(e)}
  land.stare.show(e,{at,gap:5.8,sign:land.stare.SIGN.Cursed,name:'The Cursed Samurai',seconds:2.2,behind:1.9}).then(filmed=>{if(me!==q||e.dead!==undefined||P.dead)return;e.fadeIn=0;e.fx.gone.value=0;land.bounty.clash(e,{guard:'cursedclash',one:true,at:filmed?null:at,cut:filmed,n:8,done:go})})}
 // The air takes him back: off his feet, away from you, up to the edge. He holds on with one hand and looks at you. Then he does not hold on any more.
 // d: from you to him. The lens is behind your shoulder, whichever way you two stood.
 const end=async(t,d)=>{
  const {e}=me,H=.66;land.staged=land.busy=P.locked=true;document.body.classList.add('scene');P.safe=99;t.hold=true;e.unseen_=false;e.wait=99;e.pattern=null;e.play(caught);fight.hold=true;const from=e.pos.clone(),edge=t.mouth(e.pos),to=edge.clone().addScaledVector(d,-.3).setY(from.y);let k=0,late=0;e.patrol=()=>{};e.aware=false;hud.boss(null);land.trial(null);state.flags.cursed2=true
  const side=new V(-d.z,0,d.x),shoulder=s=>e.bone['upper_arm'+s].getWorldPosition(new V())
  // What he is made of goes first.
  const stream=(dt,n)=>{late+=dt*n;while(late>1){late--;const p=fight.chest(e);p.y+=rnd(-.9,.5);p.x+=rnd(-.3,.3);p.z+=rnd(-.3,.3);fx.burst(p,{count:1,color:Math.random()<.35?PALE:ASH,speed:.1,dir:edge.clone().sub(p).multiplyScalar(2.4),up:0,fall:0,life:.4,size:.12})}}
  e.update=(dt,p,time,wind)=>{e.goal=Math.atan2(P.pos.x-e.pos.x,P.pos.z-e.pos.z);e.tick(dt);e.haunt?.(dt,fx,time);e.look(dt,.12);e.pose(dt);if(e.fist){e.arm('L',e.fist,new V(d.x*.3,-1,d.z*.3));e.arm('R',shoulder('R').add(new V(0,-.58,0)).addScaledVector(d,-.12),new V(d.x,0,d.z))}e.drape(dt,wind,time);e.trail.update(dt);stream(dt,e.fist?46:90)}
  land.shot={pitch:9,yaw:Math.atan2(-d.x,-d.z)*180/PI+47,distance:7.2,at:from.clone().addScaledVector(d,.35).setY(from.y+.95),ahead:0,fog:[14,38],ease:.6}
  await until(()=>{k=Math.min(1,k+1/60/.95);const q=k*k*(3-2*k);e.pos.lerpVectors(from,to,q);e.sure=null;e.lift=H*q;e.fx.gone.value=.08*q;return k>=1})
  // One hand on the edge. He looks at you.
  e.fist=edge.clone().addScaledVector(d,-.05).addScaledVector(side,-.24);e.fist.y=edge.y-.2;sfx.play('sword_drop',{at:e,volume:.25,rate:.6})
  for(let i=0;i<9;i++){fx.burst(e.fist,{count:5,color:i%2?'#ffffff':RED,speed:1.6,fall:-.2,life:.4});let u=0;await until(()=>{u+=1/60;e.lift=H+.035*Math.sin((i*.21+u)*5);return u>=.21})}
  const y0=e.lift;e.fist=null;k=0;sfx.play('rift_drag',{at:e,volume:.9});await until(()=>{k=Math.min(1,k+1/60/.42);e.pos.lerpVectors(to,edge.clone().setY(from.y),k*k);e.lift=y0+1.6*k*k;e.fx.gone.value=.08+.92*k*k*k;return k>=1})
  fx.burst(edge,{count:90,color:'#ffffff',speed:4,fall:-.2,life:.7,size:.1});fight.shake=Math.max(fight.shake,.12);e.hide(true);land.shut(t);await wait(.7);me=null;pull(e);land.shot=null;await wait(1.2)
  P.safe=0;land.staged=land.busy=P.locked=false;document.body.classList.remove('scene');world.hush=false;state.kills++;grantPoint(2);changed();save()}
 const hunt=dt=>{
  if(!me){
   if(!wanted()){walked=0;return}
   if(!free())return
   walked+=(P.speed||0)*dt;if((look-=dt)>0||walked<due&&!(close()&&walked>4))return;look=.3
   if(!close()&&named())return
   come();return}
  const q=me,{e}=q;q.t+=dt
  // Somebody cleared the field: you woke somewhere else, or an older game was loaded.
  if(!fight.enemies.includes(e))return drop()
  if(q.ending)return
  if(P.dead){if((q.dead+=dt)>2.6)drop();return}
  if(!q.begun){
   if(P.boat||land.busy||!wanted())return drop()
   // One of him after the other, while nobody is looking.
   if((q.made-=dt)<=0){q.made=.28;e.more_()}
   if((q.foot-=dt)<=0){q.foot=.58;sfx.play('step_stone',{at:e,volume:1.15,rate:.6,force:true});sfx.play('rift_drag',{at:e,volume:.12,rate:1.5})}
   const d=e.pos.clone().sub(P.pos).setY(0),l=d.length()||1,seen=q.t>1&&(d.x*Math.sin(P.yaw)+d.z*Math.cos(P.yaw))/l>.55
   if(q.t>HUNT.steps||seen)begin();return}
  if(!q.on)return
  const l=flat(e.pos,P.pos);if(P.boat||l>HUNT.lost||!here()&&l>18)return drop()
  // You can run. He is behind you again.
  if(l>HUNT.far&&e.aware&&!e.away_&&!e.attacking&&!e.sig_&&!e.stunned&&!land.busy)e.vanish(false,.9)}
 land.cursed={make,HUNT,come:()=>!me&&come(),get on(){return me}}
 land.systems.push(dt=>{
  hunt(dt)
  // Color leaves wherever he stands.
  const near=fight.enemies.find(e=>e.cursed_||e===figure),d=near?near.pos.distanceTo(P.pos):99,u=land.lens.last.uniforms.drain,E=land.lens.last.uniforms.ember,want=near&&!near.over?Math.max(.35,Math.min(.95,1.5-d/16)):0,dread=fight.dread_||0;drain+=(Math.max(want,dread)-drain)*Math.min(1,dt*(dread>.1?3:dread?14:.9));u.value=drain;E.value=near?1:Math.max(0,E.value-dt)
  if(near){world.hush=true;curse.hush=true}else if(curse.hush){curse.hush=false;world.hush=false}
  if(land.quiet||land.apart||land.busy||P.dead||hud.foe||f().cursed2||state.sins>6)return
  next-=dt;if(next>0)return;next=12
  if(fight.alive.length||map.where(P.pos.x,P.pos.z)||P.pos.y<.5||[...land.live.values()].some(c=>Math.hypot(c.X-P.pos.x,c.Z-P.pos.z)<c.def.r+6))return
  if(state.sins>=2&&(f().sights||0)<3&&(f().sights||0)<state.sins&&appear())next=420
 })
}
