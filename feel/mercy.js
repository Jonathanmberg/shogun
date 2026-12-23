// A beaten captain goes to his knees. Q kills him. T cuts off his topknot and lets him live with it.
// Shamed, he comes back stronger (70%), or he does not live with it for long (30%), and you find where he stopped.
// Rivals and bounty hunters kneel the same way.
import * as THREE from 'three'
import {state,save,changed,now} from './state.js'
import {moves} from './player.js'
import {name as keyName,is} from './keys.js'
import {rivals,naming,BACK} from './rival.js'
const V=THREE.Vector3,flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const MERCY={seconds:25,reach:4.6,leave:30,returns:.7,rest:[.35,.9]}
export function mercies(land){
 const {fight,hud,player:P,effects:fx}=land
 const able=e=>e.rank.captain&&!e.rank.boss&&!e.rank.ghost&&!e.rank.spirit&&!e.rank.shade&&!e.rank.jerks&&!e.rank.wet&&!e.rank.echoes&&!e.fake&&!e.ally&&!e.rival&&!e.cursed_
 const spawn=fight.spawn;fight.spawn=function(...a){const e=spawn.apply(this,a);if(able(e))arm(e);return e}
 const arm=e=>{
  const die=e.die;e.die=function(...a){
   // An execution, a silent kill or a clean cut in a duel leaves nobody to spare.
   if(e.rival||e.ally||this.final||this.kneels||!this.aware||land.quiet||land.staged||P.dead||P.move?.silent||land.multi?.on||land.bounty?.duel?.e===this)return die.apply(this,a)
   this.hp=.5;this.kneels=true;this.mercy=MERCY.seconds;this.grace=.7;this.pattern=null;this.rate=1;this.mode='';this.fx.flash.value=.6;land.knees.fall(this)}
  // Q on him (a full meter, or a skill) brings him to his knees; it does not decide for you (fight.js execute).
  e.spares_=()=>e.dead===undefined&&!e.kneels&&!e.final&&!e.ally&&e.aware&&!land.quiet&&!land.staged&&!P.dead&&land.bounty?.duel?.e!==e
  const struck=e.struck;e.struck=function(d,from,o={}){if(this.kneels)return 'passed';return struck.call(this,d,from,o)}
  const up=e.update;e.update=function(dt,...a){if(this.kneels&&this.dead===undefined){this.wait=9;if(!fight.hostile.some(o=>flat(o.pos,P.pos)<14))this.mercy-=dt;if(this.move!==land.knees.still&&fight.doomed!==this)this.play(land.knees.still);if(!land.knees.busy&&(this.mercy<=0||flat(P.pos,this.pos)>MERCY.leave))go(this,false)}up.call(this,dt,...a)}
 }
 // The nearest man on his knees in front of you.
 // (Once you stand before him it takes a step more to leave him, so the choice does not come and go at the edge.)
 let near_=null;const nearest=()=>near_=P.dead||P.move===moves.execute||land.busy||land.knees.busy?null:fight.alive.filter(e=>e.kneels&&flat(e.pos,P.pos)<MERCY.reach+(e===near_?.9:0)).sort((a,b)=>flat(a.pos,P.pos)-flat(b.pos,P.pos))[0]||null
 // The choice is yours to make now. While it is, nobody else moves (truce.js).
 const asks=()=>{const e=nearest();return e&&!e.shamed_&&!e.talking&&!hud.next?e:null}
 const kill=()=>{const e=nearest();if(!e||e.talking)return !!e
  if(P.grabbed)return false
  e.mercy=e.kneelFor=1e9;land.knees.kill(e,{onCut:()=>{if(e.rival)e.rival.dead=true}});return true}
 const shame=()=>{const e=nearest();if(e&&land.truce?.mend())return true
  if(!e||e.tells||P.move)return false
  if(e.sworn_){e.shamed_=true;return e.sworn_()}
  e.mercy=9;e.shamed_=true;land.knees.shame(e,{onCut:()=>{if(e.hat)e.hat.visible=false},done:()=>{if(e.dead===undefined)go(e,true,true)}});return true}
 // He gets up and goes. For the camp, and for the village he held, he is gone.
 const go=(e,shamed,up)=>{
  if(!e.kneels||e.dead!==undefined)return;if(e.sworn_){e.sworn_();return}e.kneels=false;const off=()=>{e.draw(false);e.aware=true;e.fleeing=1;e.routed=.01};if(up)off();else{e.rising=true;land.knees.flee(e,()=>{e.rising=false;off()})}
  if(e.rival){const r=e.rival;r.scars=(r.scars||0)+1;r.shame=(r.shame||0)+(shamed?1:0);fate(r,shamed);save();return}
  for(const o of fight.alive)if(o!==e&&o.group!=null&&o.group===e.group&&!o.rank.boss&&!o.rank.captain&&shamed&&!fight.stays(o)&&Math.random()<.6){o.pattern=null;o.stop?.(.1);o.fleeing=1;o.routed=.01}
  if(e.owner_)land.beaten(Object.assign(e,{ally:true}));e.ally=false;const fall=e.onFall;e.onFall=null;fall?.()
  state.coins+=12;hud.float('+12 coins');land.dread?.add(shamed?12:4,'shame')
  if(e.bounty){land.bounty?.spared(e,shamed);save();return}
  if(e.rank.clan){changed();save();return}
  const r=naming({kind:'Duelist',color:e.rank.look?.robe||'#8a6f52',place:land.map.where(e.pos.x,e.pos.z)?.name});r.scars=1;r.shame=shamed?1:0;r.captain=true;rivals().push(r);fate(r,shamed);changed();save()}
 const fate=(r,shamed)=>{
  if(shamed&&Math.random()>=(land.mercyRoll_??MERCY.returns)){r.broken=true;r.rests=1e9;(state.brokenMen||=[]).push({name:r.name+' '+r.title,color:r.color,at:now()+.25});state.rivals=rivals().filter(o=>o!==r);return}
  // Shame is a better teacher than losing.
  if(shamed){r.wins=Math.min(7,(r.wins||0)+1);r.back=true;r.due=(state.played||0)+BACK.after[0]+Math.random()*(BACK.after[1]-BACK.after[0])}r.rests=now()+MERCY.rest[0]+Math.random()*(MERCY.rest[1]-MERCY.rest[0])}
 // Where the other kind stopped: his banner, his sword laid straight, his hat, and him under a cloth.
 land.encounters.build.broken=(c,ev)=>{const m=(state.brokenMen||[]).shift();save();const b=c.b;c.at(1.1,-.9,ev.a).banner?.(m?.color||'#5a2a27',2.9);c.at(0,0,ev.a)
  b.add(new THREE.CapsuleGeometry(.3,1.15,4,12).rotateZ(Math.PI/2).scale(1,.62,1),'#b9b3a2',0,.16,0,[0,0,0],.35);b.box(0,.02,.75,1.05,.03,.05,'#cfd8dc');b.add(new THREE.ConeGeometry(.36,.2,14),'#6d6046',-.95,.12,.5);b.lamp(.95,.16,.55,'#ffb070')
  c.use({dx:0,dz:0,r:2.2,label:()=>'Look',when:()=>!ev.done,act:async()=>{ev.done=true;hud.toast((m?.name||'A captain')+'. You let him live. He did not.')}})}
 const types=land.encounters.types,row=['broken',0];types.push(row)
 let look=0;land.systems.push(dt=>{if((look-=dt)>0)return;look=4;row[1]=(state.brokenMen||[]).some(m=>m.at<now())?.3:0})
 let shown=0;const early=()=>!shown||performance.now()-shown<450
 // Q pressed again too soon does not answer for you: the two answers must have been on screen first.
 const press=()=>nearest()&&(land.truce?.mend()||early())?true:kill()
 land.mercy={press,kill,shame,nearest,asks,go,ask:e=>e.kneels&&flat(e.pos,P.pos)<14?{key:keyName('finish'),kill:true}:null}
 // The two answers, at the left like every other question. Their own keys work at once; or pick one (arrows, the wheel, the d-pad) and take it with E.
 // The world goes dim behind them, so the two words are all you read (Jonathan, 2026-12-23).
 const dim=document.createElement('div');dim.id='dim';document.body.append(dim)
 const el=document.createElement('div');el.id='mercy';el.hidden=true;document.body.append(el)
 let at=0,who=null;const paint=()=>[...el.children].forEach((c,i)=>c.classList.toggle('on',i===at))
 const open=()=>!el.hidden&&!hud.next&&!window.feel?.pause?.open&&!window.feel?.menu?.open&&!!nearest()
 const eat=e=>{e.preventDefault?.();e.stopImmediatePropagation()}
 addEventListener('keydown',e=>{if(!open())return
  if(e.code==='ArrowUp'||e.code==='ArrowDown'){at=1-at;paint();eat(e)}
  else if(e.code==='Enter'||is(e.code,'interact')){eat(e);if(!e.repeat&&!early())at?shame()||land.informants.ask():kill()}},true)
 let wheelAt=0;addEventListener('wheel',e=>{if(!open())return;e.stopImmediatePropagation();const n=performance.now();if(n-wheelAt<140)return;wheelAt=n;at=1-at;paint()},{passive:true,capture:true})
 land.mercyDraw=()=>{const e=asks(),on=!!e&&!land.truce?.loud;el.hidden=!on;dim.classList.toggle('on',on||!!hud.next&&!!hud.choices);if(!on){shown=0;return}shown||=performance.now();if(e!==who){who=e;at=0;el.dataset.t=''}
  const t='<div class="option"><i>'+keyName('finish')+'</i>Kill</div><div class="option"><i>'+keyName('rift')+'</i>'+(e.tells?'Interrogate':e.sworn_?'Let '+(/Fox|Widow/.test(e.name)?'her':'him')+' stand':'Humiliate')+'</div>';if(el.dataset.t!==t){el.dataset.t=t;el.innerHTML=t;paint()}}
}
