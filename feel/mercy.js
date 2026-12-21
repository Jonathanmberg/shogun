// A beaten captain goes to his knees. Q kills him. T cuts off his topknot and lets him live with it.
// Shamed, he comes back stronger (70%), or he does not live with it for long (30%), and you find where he stopped.
// Rivals and bounty hunters kneel the same way.
import * as THREE from 'three'
import {state,save,changed,now} from './state.js'
import {move} from './fighter.js'
import {moves} from './player.js'
import {name as keyName} from './keys.js'
import {rivals,naming} from './rival.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const MERCY={seconds:10,returns:.7,rest:[.35,.9]}
const knee=move([[900,'Fixing_Kneeling',0,900]],{loop:true,stay:true,grip:0,fade:.3,open:true})
const shameCut=move([[.16,'Sword_Regular_A',.05,.3],[.2,'Sword_Regular_A',.3,.62],[.5,'Sword_Regular_A',.62,1.1]],{grip:1,fade:.08})
export function mercies(land){
 const {fight,hud,player:P,effects:fx}=land
 const able=e=>e.rank.captain&&!e.rank.boss&&!e.rank.ghost&&!e.rank.spirit&&!e.rank.shade&&!e.rank.jerks&&!e.rank.wet&&!e.rank.echoes&&!e.fake&&!e.ally&&!e.rival&&!e.cursed_
 const spawn=fight.spawn;fight.spawn=function(...a){const e=spawn.apply(this,a);if(able(e))arm(e);return e}
 const arm=e=>{
  const die=e.die;e.die=function(...a){
   // An execution, a silent kill or a clean cut in a duel leaves nobody to spare.
   if(e.rival||e.ally||this.final||this.kneels||!this.aware||land.quiet||land.staged||P.dead||fight.doomed===this&&P.move===moves.execute||P.move?.silent||land.multi?.on||land.bounty?.duel?.e===this)return die.apply(this,a)
   this.hp=.5;this.kneels=true;this.mercy=MERCY.seconds;this.pattern=null;this.rate=1;this.mode='';this.fx.flash.value=.6;this.play(knee);fx.burst(fight.chest(this),{count:34,color:'#e0382c',speed:3.5});sfx.play('sword_drop',{at:this})}
  const struck=e.struck;e.struck=function(d,from,o={}){if(this.kneels){this.final=true;this.kneels=false;this.hp=.1;return struck.call(this,9,from,{...o,lethal:true})}return struck.call(this,d,from,o)}
  const up=e.update;e.update=function(dt,...a){if(this.kneels&&this.dead===undefined){this.wait=9;this.mercy-=dt;if(this.move!==knee&&fight.doomed!==this)this.play(knee);if(this.mercy<=0||flat(P.pos,this.pos)>18)go(this,false)}up.call(this,dt,...a)}
 }
 // The nearest man on his knees in front of you.
 const nearest=()=>P.dead||P.move===moves.execute||land.busy?null:fight.alive.filter(e=>e.kneels&&flat(e.pos,P.pos)<3.6).sort((a,b)=>flat(a.pos,P.pos)-flat(b.pos,P.pos))[0]||null
 const kill=()=>{const e=nearest();if(!e)return false
  if(!fight.finish(e))return false
  // The execution calls die() itself; from here nothing gets in its way.
  e.final=true;e.kneels=false;if(e.rival){e.rival.dead=true;e.mercy=1e9}return true}
 const shame=()=>{const e=nearest();if(!e||P.move)return false
  const d=new V(e.pos.x-P.pos.x,0,e.pos.z-P.pos.z),l=d.length();d.normalize();P.goal=Math.atan2(d.x,d.z);P.draw(true);P.reach(Math.max(0,l-1.25),d,0,.16);P.safe=1.2;P.play(shameCut);e.mercy=9;e.shamed_=true
  land.timers.push({t:.24,r:()=>{const at=e.pos.clone().setY(e.pos.y+1.15*e.size);fx.slash(at,.15,{length:2.6,width:.06,color:'#ffffff',life:.28});fx.burst(at,{count:22,color:'#23201d',speed:1.7,up:.7,fall:3,size:.08,life:1.1});sfx.play('swing_light',{at:e});fight.slow=.35
   if(e.hat){e.hat.visible=false}}})
  land.timers.push({t:1.15,r:()=>{if(e.dead===undefined)go(e,true)}});return true}
 // He gets up and goes. For the camp, and for the village he held, he is gone.
 const go=(e,shamed)=>{
  if(!e.kneels||e.dead!==undefined)return;e.kneels=false;e.stop(.3);e.draw(false);e.aware=true;e.fleeing=1;e.routed=.01
  if(e.rival){const r=e.rival;r.scars=(r.scars||0)+1;r.shame=(r.shame||0)+(shamed?1:0);fate(r,shamed);save();return}
  for(const o of fight.alive)if(o!==e&&o.group!=null&&o.group===e.group&&!o.rank.boss&&!o.rank.captain&&shamed&&Math.random()<.6){o.pattern=null;o.stop?.(.1);o.fleeing=1;o.routed=.01}
  if(e.owner_)land.beaten(Object.assign(e,{ally:true}));e.ally=false;const fall=e.onFall;e.onFall=null;fall?.()
  state.coins+=12;hud.float('+12 coins');land.dread?.add(shamed?12:4,'shame')
  if(e.bounty){land.bounty?.spared(e,shamed);save();return}
  const r=naming({kind:'Duelist',color:e.rank.look?.robe||'#8a6f52',place:land.map.where(e.pos.x,e.pos.z)?.name});r.scars=1;r.shame=shamed?1:0;r.captain=true;rivals().push(r);fate(r,shamed);changed();save()}
 const fate=(r,shamed)=>{
  if(shamed&&Math.random()>=(land.mercyRoll_??MERCY.returns)){r.broken=true;r.rests=1e9;(state.brokenMen||=[]).push({name:r.name+' '+r.title,color:r.color,at:now()+.25});state.rivals=rivals().filter(o=>o!==r);return}
  // Shame is a better teacher than losing.
  if(shamed)r.wins=Math.min(7,(r.wins||0)+2);r.rests=now()+MERCY.rest[0]+Math.random()*(MERCY.rest[1]-MERCY.rest[0])}
 // Where the other kind stopped: his banner, his sword laid straight, his hat, and him under a cloth.
 land.encounters.build.broken=(c,ev)=>{const m=(state.brokenMen||[]).shift();save();const b=c.b;c.at(1.1,-.9,ev.a).banner?.(m?.color||'#5a2a27',2.9);c.at(0,0,ev.a)
  b.add(new THREE.CapsuleGeometry(.3,1.15,4,12).rotateZ(Math.PI/2).scale(1,.62,1),'#b9b3a2',0,.16,0,[0,0,0],.35);b.box(0,.02,.75,1.05,.03,.05,'#cfd8dc');b.add(new THREE.ConeGeometry(.36,.2,14),'#6d6046',-.95,.12,.5);b.lamp(.95,.16,.55,'#ffb070')
  c.use({dx:0,dz:0,r:2.2,label:()=>'Look',when:()=>!ev.done,act:async()=>{ev.done=true;hud.toast((m?.name||'A captain')+'. You let him live. He did not.')}})}
 const types=land.encounters.types,row=['broken',0];types.push(row)
 let look=0;land.systems.push(dt=>{if((look-=dt)>0)return;look=4;row[1]=(state.brokenMen||[]).some(m=>m.at<now())?.3:0})
 land.mercy={kill,shame,nearest,go,ask:e=>e.kneels&&flat(e.pos,P.pos)<3.6?{key:keyName('finish'),kill:true}:null}
 // The second key, next to the first.
 const el=document.createElement('div');el.id='mercy';el.hidden=true;document.body.append(el)
 el.style.cssText='position:fixed;left:50%;top:73%;transform:translateX(-50%);display:flex;gap:34px;font:500 14px/1 "Game Mono",Menlo,monospace;letter-spacing:1px;color:#e9e3d2;text-shadow:0 1px 4px #000,0 0 12px #000;pointer-events:none;z-index:5'
 land.mercyDraw=()=>{const e=nearest(),on=!!e&&!e.shamed_;el.hidden=!on;if(!on)return;const t='<span><b style="color:#ff5f4d">'+keyName('finish')+'</b>  Kill</span><span><b>'+keyName('rift')+'</b>  Humiliate</span>';if(el.dataset.t!==t){el.dataset.t=t;el.innerHTML=t}}
}
