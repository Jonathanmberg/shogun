// Bounty hunters. One man, alone, on the road ahead of you. He stops, and you both take a stance.
// His blade lights up once. Press attack within half a second and he is cut open clean. Too early or too late and steel
// meets steel, and it is an ordinary fight against somebody better than a captain.
// What he carried points to one of the islands (isles.js, letters.js).
import * as THREE from 'three'
import {state,save,give,changed} from './state.js'
import {blows,feint} from './enemy.js'
import {special,heaven} from './heaven.js'
import {tempo} from './tempo.js'
import {move} from './fighter.js'
import {moves} from './player.js'
import {say as voice,voiced} from './voice.js'
import {danger} from './territories.js'
import {ISLE_LETTERS} from './isles.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,{cutA,cutB,over,thrust}=blows,flat=v=>v.clone().setY(0),rnd=(a,b)=>a+(b-a)*Math.random(),pick=a=>a[Math.floor(Math.random()*a.length)]
export const BOUNTY={
 window:.5,          // seconds after the light in which attack kills him
 wait:[1.9,5.2],     // seconds of standing still before it
 first:420,every:[540,840], // seconds of play before the first one, and between them
 meet:7.2            // meters: where he stops
}
// You: down low, hand on a sheathed sword. Him: the blade held up beside his head.
const low=move([[900,'Crouch_Idle_Loop',0,900]],{loop:true,stay:true,grip:.2,fade:.28}),high=move([[.2,'Sword_Regular_C',.12,.5],[900,'Sword_Regular_C',.5,.52]],{stay:true,grip:1,fade:.2})
const LOOKS=[
 {robe:'#35323c',body:'#17161a',accent:'#c7a45a',hat:'#4d4433',rim:'#ffd68a',steel:'#fff3d8',trail:'#ffd68a'},
 {robe:'#23383a',body:'#12191a',accent:'#7fc4b4',hat:'#26393a',rim:'#8fe6d2',steel:'#e2fff8',trail:'#8fe6d2'},
 {robe:'#43282c',body:'#1a1213',accent:'#d78a7a',hat:'#3c2628',rim:'#ff9d86',steel:'#ffe9e2',trail:'#ff9d86'},
 {robe:'#3a3a40',body:'#151518',accent:'#dfe3ea',hat:'#54565e',rim:'#ffffff',steel:'#ffffff',trail:'#ffffff'}
]
// What a man learns between one meeting and the next.
const LEARNED=['charge','ring','leap','wave']
const LINES=['There is a price on you, Sanada.','They pay for the head. Not the rest.','Draw. I want to see it once.']
export function bounties(land){
 const {fight,player:P,effects:fx,hud,world,map}=land,E=land.encounters
 let on=null,duel=null
 const rank=(n,b)=>({name:b?'Scarred Samurai':'Samurai',hp:9+Math.min(6,n)+(b?3*b.scars:0),rest:[.55,1.1],pace:2.9,skilled:true,armored:true,captain:true,elite:true,
  patterns:[[cutA(.48,{next:.22}),cutB(.42,{next:.22}),cutA(.44)],[cutB(.5,{next:.3}),thrust(.66,{red:false,parry:true,reach:3.6})],[cutA(.46,{next:.2}),over(.7,{red:true,big:true})],[thrust(.8,{next:.25}),cutB(.46)]],
  look:{...LOOKS[(b?b.look:n)%LOOKS.length],scars:b?.scars||0,weapon:'katana',size:1.08,cape:n%2?'#1f1d22':undefined,lite:true}})
 // ---- he comes ----
 const come=(x,z)=>{
  if(on)return null
  if(x==null){
   const v=P.vel&&Math.hypot(P.vel.x,P.vel.z)>.5?Math.atan2(P.vel.x,P.vel.z):P.yaw
   for(const d of [24,20,28])for(const o of [0,.3,-.3,.6,-.6,1,-1]){const a=v+o,X=P.pos.x+Math.sin(a)*d,Z=P.pos.z+Math.cos(a)*d;if(x==null&&world.open(X,Z)&&E.ground(X,Z,5,2)&&Math.abs(world.height(X,Z)-P.pos.y)<2.5){x=X;z=Z}}
   if(x==null)return null}
  const F=state.flags,n=F.bounties||0,old=(state.scarred||=[]).findIndex(b=>b.at<=(state.played||0)),b=old>=0&&(land.scarred_||Math.random()<.65)?state.scarred.splice(old,1)[0]:null,e=fight.spawn(rank(n,b),x,z,{aware:false,danger:0});e.bounty=true;e.back_=b;e.look_=b?b.look:n;e.noCounter=true;e.draw(false);e.guard=0
  e.damage=()=>1.1+.05*n+.4*danger(x,z)
  // What he carries: the next island you do not know about.
  const id=ISLE_LETTERS.find(i=>!F['paper:'+i]&&!F['drop:'+i]);e.owner_={id:id?'(order) '+id:'bounty',key:'clear:bounty',members:[e],reward(){}}
  on={e,n,t:0,said:false,id};walk(e)
  hud.sin(b?'He is back':'Samurai','');land.glance(e.pos,1.6);return e
 }
 // He walks up to you, sword in its sheath, and never hurries.
 const walk=e=>{e.patrol=function(dt){const d=flat(P.pos.clone().sub(this.pos)),l=d.length();this.locomote(dt,{dir:d.normalize(),speed:l>BOUNTY.meet?1.75:0,run:0,sneak:0},Math.atan2(d.x,d.z),.25)}}
 // A man who waits at one spot and is fought exactly like a hunter. No price, no scars, no next one: own() is called when he falls.
 const wait=(x,z,o)=>{
  if(on){if(on.e.aware||on.own||duel)return null;const i=fight.enemies.indexOf(on.e);if(i>=0){on.e.remove();fight.enemies.splice(i,1)}state.flags.bountyAt=(state.played||0)+120;on=null}
  const e=fight.spawn({...rank(0),captain:false,...o.rank},x,z,{aware:false,danger:0});e.bounty=e.waits_=true;e.noCounter=true;e.draw(false);e.guard=0;e.damage=()=>o.damage||.6;e.owner_={id:'waits',key:'clear:waits',members:[e],reward(){}}
  e.patrol=function(dt){const d=flat(P.pos.clone().sub(this.pos)),near=d.length()<26;this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},near?Math.atan2(d.x,d.z):this.yaw,.12)}
  on={e,n:0,t:0,said:true,id:null,own:o.own};return e}
 const speak=text=>voiced(text,'Bounty Hunter')?voice({who:'Bounty Hunter',label:'Samurai',text}):Promise.resolve()
 // ---- the two of you ----
 const start=o=>{
  const {e}=o,d=flat(e.pos.clone().sub(P.pos)).normalize(),yaw=Math.atan2(d.x,d.z)
  duel={...o,t:0,at:rnd(...BOUNTY.wait),lit:null,over:false,feint:o.n>0&&Math.random()<Math.min(.7,.25+.12*o.n)?rnd(.9,1.5):0,shake:0}
  P.release();P.poise(false);P.pressed=P.queued=null;P.draw(false);P.noDraw=true;P.locked=false;P.rooted=true;P.refuse=true;P.onRefuse=press;P.stop(.1);P.speed=0;P.goal=yaw;P.play(low)
  e.draw(true);e.goal=yaw+PI_;e.play(high);e.patrol=function(dt){this.speed=0;this.goal=yaw+PI_;this.look(dt,.1);this.tick(dt)}
  // From the side, low, both of them in the picture and nothing else.
  const mid=P.pos.clone().lerp(e.pos,.5),f=()=>land.shot;land.shot={pitch:7,yaw:yaw*180/Math.PI+90,distance:10.6,ahead:[mid.x-P.pos.x,.45,mid.z-P.pos.z],at:new V(mid.x,P.pos.y+.45,mid.z),ease:.35,fog:[16,44]};duel.shot=f()
  document.body.classList.add('standoff');sfx.play('sword_draw',{at:e,volume:.6})
 }
 const PI_=Math.PI
 // The light: along his blade, and a point of it over him.
 const star=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'#ffffff');r.addColorStop(.12,'#ffffffcc');r.addColorStop(.4,'#ffffff22');r.addColorStop(1,'#ffffff00');g.fillStyle=r;g.fillRect(0,0,128,128);g.globalCompositeOperation='lighter';for(const [w,h] of [[128,3],[3,128]]){g.fillStyle='#ffffffdd';g.fillRect(64-w/2,64-h/2,w,h)}
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending}));s.visible=false;s.renderOrder=20;land.scene.add(s);return s})()
 const press=()=>{if(!duel||duel.over)return;const now=performance.now()/1000
  if(duel.lit!==null&&now-duel.lit<=BOUNTY.window)win();else lose(duel.lit===null)}
 const release_=()=>{star.visible=false;P.refuse=P.rooted=P.noDraw=false;P.onRefuse=null;P.stop(.06);document.body.classList.remove('standoff')}
 // Both cross. For a moment nobody has fallen.
 const cross=(e,then)=>{const d=flat(e.pos.clone().sub(P.pos)),l=d.length();d.normalize();P.ready();P.play(moves.draw);P.goal=Math.atan2(d.x,d.z);P.safe=3;P.reach(l+2.2,d,0,.16);P.lean=1;P.freeze(d.clone().multiplyScalar(l*.8),4);e.goal=Math.atan2(-d.x,-d.z);e.play(moves.draw);e.reach(1.6,d.clone().negate(),0,.16);then(d,l)}
 const win=()=>{
  const {e}=duel,D=duel;D.over=true;release_();D.won=true;
  // You go through him and past him. The picture goes to where the two of you meet and stays there, so the cut and the fall are both in it.
  {const d=flat(e.pos.clone().sub(P.pos)).normalize(),s=D.shot;s.at=e.pos.clone().addScaledVector(d,.35).setY(e.pos.y+.4);s.pull=.09;s.distance=8.8}
  const keep=e.struck;e.struck=()=>'hit'
  cross(e,()=>{fight.slow=.5;fight.shake=.1;fight.freeze=.1;const at=fight.chest(e);fx.slash(at,.15,{length:7,width:.16,color:'#ffffff',life:.35});sfx.play('cut_deep',{at:e})})
  e.struck=keep;e.patrol=function(dt){this.speed=0;this.tick(dt)};e.wait=99
  // Then he comes apart.
  fight.later(1.15,()=>{if(e.dead!==undefined)return;const at=fight.chest(e);fx.burst(at,{count:60,color:'#ff3b2e',speed:5.5,up:.6});fx.slash(at,.9,{length:3,width:.14,color:'#ff6a50',life:.3});e.hp=0;e.aware=true;e.die(new V(Math.sin(e.yaw),0,Math.cos(e.yaw)));sfx.play('body_fall',{at:e,delay:.6})})
  fight.later(2.3,()=>end())
 }
 // Too early, or too late: the blades meet in the middle and nobody is cut.
 const lose=early=>{
  const {e}=duel;duel.over=true;release_();const mid=P.pos.clone().lerp(e.pos,.5).setY(P.pos.y+1.25),d=flat(e.pos.clone().sub(P.pos)).normalize()
  P.ready();P.play(moves.draw);P.goal=Math.atan2(d.x,d.z);P.safe=1.1;P.reach(1.9,d,0,.12);e.play(moves.draw);e.reach(1.9,d.clone().negate(),0,.12)
  fight.later(.13,()=>{fx.burst(mid,{count:70,color:'#ffe9c4',speed:8});for(const a of [.7,-.8])fx.slash(mid,a,{length:3.4,width:.1,color:'#ffffff',life:.25});fight.shake=.24;fight.freeze=.14;sfx.play('clash',{at:P})})
  fight.later(.75,()=>{end();if(e.dead!==undefined)return;stand(e)})
 }
 const stand=e=>{delete e.patrol;if(e.move)e.stop(.15);e.draw(true);e.aware=true;e.wait=.7;e.alarm=1
  if(!e.armed_){e.armed_=true;heaven(e,fight);tempo(e,fight,{haste:1.14,strings:[2,3],tired:1.5,rest:[.1,.4]});let k=0;const base=e.begin.bind(e),more=e.back_?LEARNED.slice(0,1+e.back_.scars):[];e.choose=()=>{k++;if(more.length&&k%3===0){const s=special[more[(k/3|0)%more.length]];if(s)return base(s())}base(k%5===0?special.charge(1):k%7===0?special.ring(1):undefined)}}}
 const end=()=>{if(land.shot===duel?.shot)land.shot=null;duel=null;star.visible=false}
 // ---- his death ----
 const kill=fight.onKill;fight.onKill=e=>{kill?.(e);if(!e.bounty)return;if(e.waits_){const o=on;if(o?.e===e){on=null;o.own?.(e)}return}const F=state.flags;F.bounties=(F.bounties||0)+1;F.bountyAt=(state.played||0)+rnd(...BOUNTY.every);const c=30+10*F.bounties;state.coins+=c;hud.float('+'+c+' coins');if(!on?.id&&give('Star Iron'))hud.float('Star Iron');on=null
  // Cut down is not always dead. Only an execution is sure.
  if(!(fight.doomed===e&&P.move===moves.execute)&&Math.random()<.35)scar(e);changed();save()}
 const scar=(e,more=0)=>{(state.scarred||=[]).push({look:e.look_||0,scars:Math.min(3,(e.back_?.scars||0)+1+more),at:(state.played||0)+rnd(600,1300)});while(state.scarred.length>4)state.scarred.shift()}
 const spared=(e,shamed)=>{const F=state.flags;F.bounties=(F.bounties||0)+1;F.bountyAt=(state.played||0)+rnd(...BOUNTY.every);on=null;if(!shamed||Math.random()<.7)scar(e,shamed?1:0);else (state.brokenMen||=[]).push({name:'The samurai',color:'#5a4a2a',at:0})
  if(e.owner_?.id?.startsWith('(order)'))land.paper?.(e.owner_.id.slice(8),'He drops what he carried and goes.')}
 land.bounty={come,wait,spared,scar,get on(){return on},get duel(){return duel},press,BOUNTY}
 let look=3
 land.systems.push(dt=>{
  if(duel&&(P.dead||duel.e.dead!==undefined&&!duel.over)){release_();end()}
  if(duel&&!duel.over){
   const D=duel,e=D.e,now=performance.now()/1000;D.t+=dt;P.calmFor=0;P.vel?.set(0,0,0);if(P.move!==low)P.play(low);P.hp=Math.max(P.hp,.1)
   // Somebody else walks into it: no more standing still.
   if(fight.hostile.some(q=>q!==e&&q.pos.distanceTo(P.pos)<9)){lose(true);return}
   if(D.feint&&D.t>D.feint&&!D.faked&&D.at-D.t>.9){D.faked=true;e.play(feint);fight.later(.55,()=>{if(duel===D&&!D.over)e.play(high)})}
   if(D.lit===null&&D.t>=D.at){D.lit=now;sfx.play('deflect',{at:e,volume:.8,rate:1.25});const s=e.steelAt();fx.slash(s.at,1.3,{length:2.6,width:.09,color:'#ffffff',life:.3})}
   if(D.lit!==null){const k=(now-D.lit)/BOUNTY.window;star.visible=true;const s=e.steelAt();star.position.copy(s.at);star.scale.setScalar(3.4*(1-.55*k));star.material.opacity=1-.35*k;if(k>1)lose(false)}
   return}
  if(on){
   const {e}=on;if(e.dead!==undefined||!fight.enemies.includes(e)){on=null;return}
   const d=e.pos.distanceTo(P.pos);if(d>75&&!e.aware){const i=fight.enemies.indexOf(e);e.remove();fight.enemies.splice(i,1);if(!on.own)state.flags.bountyAt=(state.played||0)+120;on=null;return}
   if(e.aware){if(!e.armed_)stand(e);return}
   if(e.hp<e.max-.01){e.aware=true;return}
   if(!on.said&&d<13){on.said=true;speak(LINES[on.n%LINES.length])}
   // He has stopped, and so have you, or you have walked up to him.
   if(d<BOUNTY.meet+.5&&!land.busy&&!land.chat&&!P.boat&&!P.dead&&!P.move&&!land.shot&&!(fight.hostile.length)&&e.dead===undefined){if((on.t+=dt)>.35)start(on)}else on.t=0
   return}
  if((look-=dt)>0)return;look=3
  const F=state.flags;if(!F.prologue||land.quiet||land.busy||land.staged||land.ambushing||P.dead||P.boat||hud.foe||land.shot)return
  if(F.bountyAt===undefined){F.bountyAt=(state.played||0)+BOUNTY.first;return}
  if((state.played||0)<F.bountyAt||fight.near(P.pos,40)||fight.alive.some(q=>q.pos.distanceTo(P.pos)<30)||map.where(P.pos.x,P.pos.z)||map.villageAt?.(P.pos.x,P.pos.z))return
  if(!come())F.bountyAt=(state.played||0)+25
 })
}
