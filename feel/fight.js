import * as THREE from 'three'
import {glyphs} from './ascii.js'
import {parried,Enemy,ranks,kind,pinned,blind,blows,feint} from './enemy.js'
import {moves,tune,executions} from './player.js'
import {LESS} from './data.js'
import {execLevel,KINDS,BLOOD,SEEN,breaks} from './execution.js'
import {Gore} from './gore.js'
import {PERFECT,asks as duelAsks} from './duel.js'
import {FORMS,FOCUS,echo} from './forms.js'
import {has,tier,state,armorHas,blade,bladeHas,final,pair,armorTier,changed,FIRST,practice} from './state.js'
import {swords,magics} from './data.js'
import {stanceMul,current,STANCE_COLOR,resting} from './stances.js'
import {full,spend,paid,worth,need} from './charge.js'
import {EARLY,GROW,WARY,ease,plain,green,grown} from './early.js'
import * as sfx from './sfx.js'
import {FAIR} from './fair.js'
import {bladeLight} from './bladelight.js'
import {kept} from './kept.js'
// What Q takes from a boss. Less than it used to (.18), because eight cuts that land fill it in his fight (Jonathan, 2026-12-24). A samurai loses more of what little he has.
export const BOSS_CUT=.08
const cutOf=e=>e.max*(e.rank.boss?e.rank.cut||BOSS_CUT:e.rank.stout||.1)
// Three cuts in a row that land while nobody touches you, and the blade takes light: the next one counts double, for one man. One hit on you and it is gone
// (Jonathan, 2026-12-24). For everybody it reaches only with Flowing Cut, late in the tree: "hits more opponents than 1. this must be a skill later".
export const CRIT={row:3,times:1.8,idle:7,color:'#ffd27a'}
// What makes one cut better than another does not multiply any more (Jonathan, 2026-12-24: "now im cruising through the game so easily … darkness too powerful"):
// the best of it counts whole, each of the others a third. And one cut is one cut: nobody worth a duel loses more than a slice of his life to it.
export const STACK={rest:.34,slice:.1,captain:.4}
export const stack=l=>{const u=l.filter(x=>x>1).map(x=>x-1).sort((a,b)=>b-a);return 1+(u[0]||0)+STACK.rest*u.slice(1).reduce((a,b)=>a+b,0)}
// The magic of the rock, in the blade: how often or how much, and once its sealed skill is yours. boss: on anybody worth a duel.
export const BITE={Darkness:{first:1.5,final:1.8,boss:1.25},Death:{luck:[.12,.2],times:2,boss:1.6},Curse:{luck:[.2,.32]},Fear:{luck:[.15,.25],stun:[.8,1.1]},Torment:{seconds:[3,5],each:.28,boss:.07,back:.5},Possession:[1.1,1.16]}
// Blood gives this much health back, with every cut and with every kill (heads.js, the last magic of the rock).
const FEEDS={cut:.03,kill:.2}
// Tells. A glyph flash on the steel GLINT s before contact, one sound per colour (Ghost of Yotei's glints):
//  none: block with F. blue: parry only, F within PARRY s of contact (an early F is wasted and locks the guard for a breath).
//  red: dodge only (a block fails). yellow: dodge, or the blow knocks the sword out of your hand for a moment.
// TIGHT: an F this close to contact is a perfect parry: slow time and the next cut does double. PDODGE: the same for a dash through red.
export const GLINT=.5,PARRY=FAIR.blue,COUNTER=.3,TIGHT=.12,PDODGE=.15
const TELL={blue:'#62c4ff',red:'#ff3326',yellow:'#ffd23a'}
const BLUE='#58b8ff'
// The cut back after a perfect counter, on somebody it does not kill.
const answer={...moves.counter,lethal:false,snd:'swing_light',act(F){const k=F.back_;F.back_=null;if(!k||k.e.dead!==undefined)return;const r=F.wound(k.e,{...moves.counter,lethal:false,pierce:true,counter:true},{amount:k.d});if(r==='passed')return;F.freeze=Math.max(F.freeze,.1);F.shake=Math.max(F.shake,.09)}}
export const tellOf=b=>!b||b.ranged||b.summon?null:b.disarm||b.grabs?'yellow':b.red&&!b.parry?'red':b.parry?'blue':null
const V=THREE.Vector3,flat=v=>v.clone().setY(0)
// A captain with this much of his life left, or less, can be put on his knees with Q.
// A samurai of the road is a boss: he has to be nearly dead first (e.worn_, bounty.js).
export const WORN=.5
const worn=e=>e.hp<=e.max*(e.worn_??WORN)+1e-6,tough=e=>e.rank.boss||e.worn_!==undefined&&!worn(e)
// Everybody you fight like a duel: Sins, samurai, clan leaders, masters. Magic and the breaking blows bite them as they bite a Sin, or a samurai would never get to lift his sword.
export const grand=e=>!!(e.rank.boss||e.duel||e.worn_!==undefined)
export class Fight{
 constructor(scene,kit,player,effects){
  this.gore=new Gore(this)
  Object.assign(this,{scene,kit,player,effects,enemies:[],allies:[],shots:[],freeze:0,shake:0,pain:0,clash:null,cooldown:0,slow:0,zoom:0,tags:0,edge:0,silents:0,silentTime:0,clear:0,lure:null})
  // Who you are fighting, for the lunge and for the short dash (player.js): the nearest, and somebody worth a duel before the others.
  player.foe_=()=>{let b=null,n=1e9;for(const e of this.hostile){if(!e.solid||e.fake||e.foe)continue;const d=Math.hypot(e.pos.x-player.pos.x,e.pos.z-player.pos.z)*(grand(e)?.6:1);if(d<n){n=d;b=e}}return b}
  player.worthy_=grand;player.onContact=m=>this.land(m);player.onBeat=m=>this.beat(m);player.onDash=()=>this.dodge()
 }
 spawn(rank,x,z,{...o}={}){
  // A roaming group of three or more has a captain at its head ("i didnt see any captains").
  if(o.group&&/^patrol/.test(o.group)&&['Recruit','Duelist','Spearman'].includes(rank)){const mates=this.enemies.filter(e=>e.group===o.group&&e.dead===undefined);if(mates.length===2&&!mates.some(e=>e.rank.captain)&&Math.random()<.65)rank='Captain'}
  const at=kind[rank]??rank,base=typeof at==='number'?ranks[at]:at,g=base.boss?null:this.ground?.(x,z);let hard=o.danger??g?.danger??0,e
  if(hard>.1&&typeof at==='number'){
   // Nothing on screen says so: the same soldier hits harder, sooner and lasts longer far from the middle.
   const hp=Math.max(1,Math.round(base.hp*(1+hard))),man=!base.ghost&&!base.wet&&!base.jerks&&!base.echoes&&!base.wails,tint=man&&!base.elite&&!base.look.set&&g?{accent:'#'+new THREE.Color(base.look.accent).lerp(new THREE.Color(g.land.color),.55).getHexString()}:{}
   const two=base.name==='Recruit'&&hard>.45?[[blows.chopSlow(.76)],[blows.cutA(.64,{next:.4}),blows.cutB(.56)]]:base.name==='Duelist'&&hard>.45?[[blows.cutA(.5,{next:.3}),blows.cutB(.5)],[blows.cutA(.5)]]:base.patterns
   e=new Enemy(this.scene,this.kit,{kind:at,over:{hp,rest:base.rest.map(t=>t*(1-.3*hard)),patterns:two,skilled:base.skilled||(man&&hard>.6),look:{...base.look,...tint}}});e.level=at;e.haste=1+.16*hard;e.damage=()=>1+.8*hard
  }else e=new Enemy(this.scene,this.kit,at)
  if(typeof at==='number'&&!base.boss){const n=grown();const big=base.hp>GROW.big[0];e.hp=e.max=Math.round(e.max*(big?GROW.big[1]:GROW.base)*(1+(big?GROW.big[2]:GROW.hp)*n)*2)/2;e.haste=(e.haste||1)*(1+GROW.haste*n)}
  delete o.danger
  e.at(x,z,o.yaw??Math.atan2(this.player.pos.x-x,this.player.pos.z-z));e.home=e.pos.clone();Object.assign(e,o)
  e.onContact=m=>this.strike(e,m);e.onDeath=()=>this.died(e);this.enemies.push(e);return e
 }
 reset(){this.gore?.clear();for(const e of [...this.enemies,...this.allies])e.remove();for(const s of this.shots)this.scene.remove(s.mesh);this.enemies=[];this.allies=[];this.shots=[];this.clash=null;this.cooldown=1;this.clear=0;this.slow=this.zoom=0;this.lure=null}
 // Do something a little later, in game time.
 later(t,f){(this.soon||=[]).push({t,f})}
 get alive(){return this.enemies.filter(e=>e.dead===undefined&&!e.fake)}
 get hostile(){return this.alive.filter(e=>e.aware&&!(e.fleeing>0)&&!e.unseen_&&!e.kneels&&!e.held_by)}
 near(p,r){return this.hostile.some(e=>e.pos.distanceTo(p)<r)}
 nearest(p){return this.hostile.sort((a,b)=>a.pos.distanceTo(p)-b.pos.distanceTo(p))[0]}
 // One person sees you and the rest of the group follows.
 alert(e){for(const o of this.alive)if(!o.aware&&o.pos.distanceTo(e.pos)<(o===e?1:14)&&(o.group===e.group||o===e)){o.aware=true;o.wait=.5+Math.random()*1.2+EARLY.start*ease(o);o.alarm=1}this.cooldown=Math.max(this.cooldown,.5);this.onAlert?.(e)}
 aim(player,toward,range){
  const dir=flat(toward);if(dir.lengthSq()<.01)dir.set(Math.sin(player.yaw),0,Math.cos(player.yaw));dir.normalize()
  let target,best=1e9
  for(const e of this.enemies){
   if(e.dead!==undefined||e.unseen_||e.kneels)continue
   const d=flat(e.pos.clone().sub(player.pos)),far=d.length(),off=d.normalize().angleTo(dir)
   if(far<range&&off<(far<2.2?2.2:1)){const score=far+off*1.6+(e.solid?0:1.5);if(score<best){best=score;target=e}}
  }
  if(target)dir.copy(flat(target.pos.clone().sub(player.pos))).normalize()
  return {dir,target}
 }
 chest(e){return e.pos.clone().add(new V(0,1.15*e.size,0))}
 // The blade by itself, and what is on it for a moment: a whetstone, a clean block, Battle Focus.
 get blade(){return swords[state.sword].damage*(1+.12*(state.temper?.[state.sword]||0))*stanceMul('damage')}
 get edges(){return [this.edge>0?1.5:1,this.keen>0?1.8:1,this.focus>0?FORMS[FOCUS].damage:1]}
 get damage(){return this.blade*stack(this.edges)}
 // ---- the player's blows ----
 land(m){
  const p=this.player,dir=new V(Math.sin(p.goal),0,Math.cos(p.goal));let hit=0
  if(m===moves.execute)return this.finishExecution()
  if(m.tear)return this.onTear?.()
  if(m.act)return m.act(this)
  // The cut that counts double. It never adds up with the one after a clean block (keen).
  this.crit_=!!p.crit&&!m.silent&&!m.lethal&&!m.quick&&!p.fists&&!(this.keen>0)
  const twice=this.double>0&&!m.lethal,hits=[],third=m.nth===2,wide=!!m.wide
  // A blade that goes round, and one that is lit, are for one man until you have learned it. What a stance does, and what the crows teach, is something else.
  const single=!m.lethal&&!m.own&&!m.fall&&!m.pass&&!m.heavy&&!this.round_&&(m.one||m.wide||this.crit_)&&!has('Flowing Cut')&&!p.fists,met=[]
  for(const e of this.enemies.filter(e=>e.dead===undefined)){
   const d=flat(e.pos.clone().sub(p.pos)),far=d.length();let reached
   if((m.heavy||m.pass)&&!m.fall){const s=p.slide,q=flat(e.pos.clone().sub(p.pos)),along=q.dot(s.dir)+p.travel;reached=along>-.4&&along<s.distance+.7&&q.addScaledVector(s.dir,p.travel-along).length()<1.15}
   else if(m.fall)reached=far<(p.full&&has('Falling Sky')?3.4:2.5)*Math.max(1,e.size*.95)&&(d.normalize().angleTo(dir)<(p.full&&has('Falling Sky')?1.5:.8)||far<1)
   else reached=far<(m.wide||(wide?2.6:m.smash?2.35:2.05))*Math.max(1,e.size*.95)&&(wide||d.normalize().angleTo(dir)<1.15)
   if(m.lethal)reached=e===this.doomed||(m===moves.counter&&this.spread?.includes(e))
   if(reached)met.push([e,far])}
  // The one you mean, or the nearest of them.
  if(single&&met.length>1){const k=met.find(q=>q[0]===p.target)||met.reduce((a,b)=>a[1]<=b[1]?a:b);met.splice(0,9e9,k)}
  for(const [e] of met){{const w=this.wound(e,m,{third});if(w!=='passed')hit++;if(w==='hit'||w==='killed'){hits.push({e,d:this.lastCut_});if(!m.blunt&&!e.rank.ghost&&!e.rank.spirit&&!e.rank.jerks&&!practice.on)p.bloody_=true}}
  }
  if(twice)echo(this,m,hits)
  if(this.crit_&&hit)this.critical(m,hits,dir);this.crit_=false
  if(m.own&&p.fresh_)this.stanceCut(m,hits,dir)
  if(hit){this.keen=0;this.freeze=Math.max(this.freeze,m.quick?.02:m.heavy||m.lethal||m.breaks?.14:.1);this.shake=m.quick?.05:m.heavy||m.breaks?.16:.07;if(this.edge>0)this.edge--;if(this.tags>0)this.tags--}
  if(m.fall&&p.full){const at=p.pos.clone().addScaledVector(dir,1.4).setY(p.pos.y+.1);this.effects.ring(at,this.player.trail.mesh.material.color.getStyle(),has('Falling Sky')?4:2.4,.4);this.shake=Math.max(this.shake,.18);if(has('Falling Sky'))for(const e of this.hostile)if(!e.rank.boss&&e.pos.distanceTo(p.pos)<4.2&&e.solid)e.stun()}
  // A blade that comes back out: the second half of a string's last cut (player.js finishers).
  if(m.second&&hits.length){const again={...m,...m.second,second:null};for(const {e} of hits)if(e.dead===undefined&&!e.kneels){if(!grand(e))e.stun?.(m.second.at+.5);this.later(m.second.at,()=>{if(e.dead===undefined&&!e.kneels&&!p.dead&&flat(e.pos.clone().sub(p.pos)).length()<3.4){const w=this.wound(e,again);if(w==='hit'||w==='killed'){this.freeze=.12;this.shake=.18;sfx.play('stab_out',{at:e,volume:.7})}}})}}
  // A kick moves him, and nothing more.
  if(m.push)for(const {e} of hits)if(e.dead===undefined&&!e.kneels&&!e.rank.boss&&!e.duel&&e.move)e.reach(m.push*(e.rank.armored?.7:1),dir,0,.2)
  if(m.hop){const at=p.pos.clone().addScaledVector(dir,.5);at.y=p.pos.y+.08;this.effects.burst(at,{count:24,color:'#8a8474',speed:2.2,up:.4,life:.6,size:.11});sfx.play('step_dirt',{at:p,volume:.8})}
  // Thrown back with the flat of the hand: whoever stands behind him takes him in the chest.
  if(m.shove)for(const {e} of hits)if(e.dead===undefined&&!e.kneels&&!e.rank.boss){e.stun(1.35);e.reach(m.shove*(e.rank.armored?.7:1),dir,0,.26);sfx.play('punch',{at:e,volume:.8});for(const o of this.hostile)if(o!==e&&!o.rank.boss&&o.solid){const q=flat(o.pos.clone().sub(e.pos)),a=q.dot(dir);if(a>0&&a<m.shove+1&&q.addScaledVector(dir,-a).length()<1){o.stun(1.1);o.reach(.8,dir,.1,.3)}}}
  if(m.silent)this.after(m)
  this.spread=null
 }
 wound(e,m,{third,amount}={}){
  const p=this.player,steel_=k=>!p.fists&&bladeHas(k),at=this.chest(e),dir=flat(e.pos.clone().sub(p.pos)).normalize(),fx=this.effects
  let d=amount??(m.fall?p.force:m.quick&&e.rank.boss?.3:m.force?m.force:m.pass?has('Reed Cutter')?1.35:1:m.heavy?2:1)*this.blade;const ups=amount?[]:[...this.edges,...(this.mul_?.(e,m)||[])]
  e.asleep_=!e.aware
  if(!amount){
   if(p.afterBlock>0){if(has('Return Cut'))ups.push(1.5);if(blade('Shinku'))ups.push(1.35);p.afterBlock=0}
   if(blade('Shisha')&&p.stillFor_>1){ups.push(1.8);p.stillFor_=0}
   if(!e.aware)ups.push(2)
   if(this.crit_)ups.push(CRIT.times)
   if(kept('sword'))ups.push(1+Math.min(.4,.04*(this.fed_||0)))
  }
  // The sword's magic, all of it by itself.
  const boss=grand(e),first=!e.cutOnce_,luck=m=>Math.random()<BITE[m].luck[final(m)?1:0]*(boss?.5:1);let deep=null,through=false,chill=false
  if(!m.holy){
   if(steel_('Darkness')&&first){ups.push(boss?BITE.Darkness.boss:final('Darkness')?BITE.Darkness.final:BITE.Darkness.first);deep='Darkness'}
   if(steel_('Death')&&luck('Death')){ups.push(boss?BITE.Death.boss:BITE.Death.times);deep='Death'}
   through=steel_('Curse')&&luck('Curse');chill=steel_('Fear')&&!boss&&!e.rank.captain&&luck('Fear')
  }
  d*=stack(ups);if(!m.lethal&&e.aware&&!amount)d=Math.min(d,boss?e.max*STACK.slice:e.rank.captain?e.max*STACK.captain:d)
  // The cut of a stand-off takes what the scene says and nothing more (bounty.js win).
  if(e.measured_)d=.001
  this.lastCut_=d;e.grazed_=false;const r=e.struck(d,p.pos,{...m,heavy:m.heavy,lethal:m.lethal,third:third&&blade('Kurogane'),holy:this.tags>0||m.holy,pierce:m.pierce||p.pierced||through||(m.breaks&&!e.rank.boss)})
  sfx.wound(e,m,r)
  if(r==='passed'){fx.burst(at,{count:14,color:'#9fc4d0',speed:1.6,fall:-1,life:.7,spread:.5});return r}
  if(r==='blocked'){fx.burst(at,{count:18,color:'#bfe9ff',speed:5});this.shake=.05;p.streak=0;if(grand(e)){if(m.breaks)e.strain?.(.05)}else p.walled=(p.walled||0)+1;return r}
  p.walled=0;if(r==='killed')p.flow=1
  this.fed_=(this.fed_||0)+1
  e.cutOnce_=true
  if(deep){fx.slash(at,(m.angle||0)+.5,{length:6,width:.18,color:magics[deep].color,life:.4});fx.burst(at,{count:30,color:magics[deep].color,speed:5,dir,life:.7});this.freeze=Math.max(this.freeze,.07)}
  if(deep==='Darkness'&&r==='killed'&&pair('Fear'))for(const o of this.hostile)if(o!==e&&!o.rank.boss&&o.pos.distanceTo(e.pos)<7&&!this.stays?.(o))o.fleeing=6
  if(chill&&r==='hit'&&e.solid){e.stun(BITE.Fear.stun[final('Fear')?1:0]);fx.burst(at,{count:18,color:magics.Fear.color,speed:2.4,up:1,life:.8})}
  if(steel_('Torment')&&r==='hit')e.torment=Math.max(e.torment||0,BITE.Torment.seconds[final('Torment')?1:0])
  // The last cut of a string takes something off him.
  if(r==='killed'&&m.gore&&e.dead!==undefined&&!e.kneels&&this.gore?.can(e)&&Math.random()<(m.often??1)){this.gore.apart(e,m.gore==='any'?['head','waist','split'][Math.floor(Math.random()*3)]:m.gore,p.pos,1.25);this.slow=Math.max(this.slow,.16)}
  // The breaking blows: his guard flies wide and he stands open, long enough for a cut or Q.
  if(m.breaks&&r==='hit'&&grand(e)&&!e.rank.boss)e.strain?.(.1)
  if(m.breaks&&r==='hit'&&!grand(e)&&e.solid){e.stun(m===moves.pommel?.95:1.15);fx.burst(at,{count:26,color:'#ffe2a8',speed:6,dir,size:.1,life:.3});sfx.play('deflect',{at:e,volume:.8})}
  if(!this.marked_){p.gain();if(!amount&&!m.quick&&!m.silent&&!e.fake)this.count()}this.marked_=true
  // Against anybody worth a duel it is the cuts that fill Q, eight of them; against everybody else it stays the lives (charge.js).
  if(!e.fake&&!this.others_&&grand(e)&&r==='hit'&&!practice.on)paid(need()/FAIR.hits*(m.quick?.35:e.grazed_?.5:1))
  p.streak++
  // Blood: a little with every cut, more with every life.
  if(steel_('Blood')&&!e.fake)p.hp=Math.min(p.maxHp,p.hp+(r==='killed'?FEEDS.kill:FEEDS.cut)*(pair('Curse')?1.5:1))
  e.mark=has('Marked Target')
  const ghost=e.rank.ghost||e.rank.spirit,c=ghost?'#bfe6f2':e.rank.wet?'#4d7a66':e.rank.ice?'#dff3fb':e.rank.jerks?'#c59a62':'#ff6a50',big=r==='killed'
  // The elbow, the handle, the foot: no blade in it.
  if(m.blunt){fx.burst(at.clone().addScaledVector(dir,-.2),{count:16,color:'#e9e2d0',speed:4.4,dir,size:.08,life:.24});fx.burst(at,{count:big?30:7,color:c,speed:big?5:3,up:.3,dir,size:.08});return r}
  fx.slash(at,(m.angle||0)+(Math.random()-.5)*.3,m.thread?{length:2.6,width:.1,life:.22,color:'#ffd2c4'}:{length:big?5:3,width:big?.2:.12,life:big?.3:.18})
  fx.burst(at,{count:big?46:20,color:c,speed:big?6:4.5,dir});fx.burst(at,{count:10,color:'#fff1d8',speed:7,dir,size:.08,life:.25})
  return r
 }
 // Q would end him: the mark over him says so (game.js).
 lastOne(e){return tough(e)&&e.hp<=cutOf(e)+1e-6}
 // ---- cuts in a row ----
 count(){const p=this.player;if(this.crit_)return;p.row=(p.row||0)+1;p.rowAge=0;if(p.row<CRIT.row||p.crit)return;p.crit=true;sfx.play('sword_draw',{at:p,rate:1.55,volume:.32});try{const s=p.steelAt();this.effects.slash(s.at,(Math.random()-.5)*.6,{length:1.5,width:.05,color:CRIT.color,life:.22})}catch{}}
 critical(m,hits,dir){
  const p=this.player;p.crit=false;p.row=0;this.freeze=Math.max(this.freeze,.13);this.shake=Math.max(this.shake,.17);this.slow=Math.max(this.slow,.12)
  for(const {e} of hits.slice(0,3)){const at=this.chest(e);sfx.play('cut_deep',{at:e,volume:.85});this.effects.slash(at,(m.angle||0)+.1,{length:6,width:.2,color:CRIT.color,life:.3});this.effects.slash(at,(m.angle||0)+1.5,{length:2.6,width:.09,color:'#fff6e0',life:.2});this.effects.burst(at,{count:44,color:'#ff4a38',speed:7,dir,life:.6});this.effects.burst(at,{count:16,color:CRIT.color,speed:5,dir,life:.35,size:.1})}
 }
 // The stance's own cut (player.js own): it went through whatever he held up, and it leaves him open.
 stanceCut(m,hits,dir){
  const c=STANCE_COLOR[current()];for(const {e} of hits){const at=this.chest(e);this.effects.slash(at,(m.angle||0)+.05,{length:5.4,width:.16,color:c,life:.3});if(e.dead!==undefined||e.kneels)continue
   if(e.rank.boss||e.duel)e.strain?.(.24);else if(e.solid)e.stun(1.3)}
  if(hits.length){this.freeze=Math.max(this.freeze,.12);this.shake=Math.max(this.shake,.18);this.effects.burst(this.player.pos.clone().addScaledVector(dir,1.3).setY(this.player.pos.y+.15),{count:20,color:'#a39a86',speed:2.6,up:.6,life:.7,size:.12})}
 }
 // What your blade looks like: gold when the next cut counts double, the stance's color while it is raised and ready.
 steel(dt){const p=this.player;resting(p.stanceRest>0);p.rowAge=(p.rowAge||0)+dt;if(p.dead||!p.drawn&&p.calmFor>1)p.crit=false;if(!p.crit&&p.rowAge>CRIT.idle||!p.drawn&&p.calmFor>1)p.row=0
  const up=p.poised&&p.drawn&&!p.tearKey&&!(p.stanceRest>0)&&!p.move;bladeLight(p,p.crit?{color:CRIT.color}:up?{color:STANCE_COLOR[current()],power:.8}:null,dt,this.effects)}
 puff(e,n=70){this.effects.burst(this.chest(e),{count:n,color:'#cfe9f0',speed:1.8,fall:-2.2,life:1.1,spread:.8,size:.13,up:1})}
 died(e){
  const r=e.rank;if(this.clash?.e===e)this.clash=null
  if(r.ghost||r.spirit)this.puff(e,90);else if(!r.jerks&&!r.wet){const k=e.onward_?-1:1,d=new V(-Math.sin(e.goal)*k,0,-Math.cos(e.goal)*k);setTimeout(()=>{if(e.dead!==undefined&&!e.swallowed)this.effects.pool(e.pos.x+d.x*.4,e.pos.y,e.pos.z+d.z*.4,.8*e.size)},450)}
  else this.effects.burst(this.chest(e),{count:60,color:r.wet?'#4d7a66':'#b98a55',speed:4,life:.8,spread:.6})
  if(r.splits)for(const o of this.enemies)if(o.fake)o.die()
  // Only your own dead count, and not the one Q itself has just killed.
  if(!e.fake&&!e.byQ_&&!this.others_)paid(worth(e)*(this.fills_?.()||1)*(this.player.hp<=1&&has('Last Stand')?2:1))
  state.kills++;this.onKill?.(e)
 }
 // ---- silent kills ----
 silent(p,aim){
  const reach=this.silents?6.5:3.2,{target:e}=this.aim(p,aim,reach)
  if(!e||e.aware||e.rank.boss||e.rank.ghost)return false
  const most=tier('Stealth');if(!most||this.silents>=most)return false
  if(p.move&&p.t<(p.move.chain||9))return false
  this.silents++;this.silentTime=3;this.doomed=e;e.hushed_=true;p.ready();p.play(moves.silent);p.safe=.5;p.pressed=p.queued=null
  const d=flat(e.pos.clone().sub(p.pos)),far=d.length();d.normalize();p.goal=Math.atan2(d.x,d.z);if(far>3)p.freeze(d.clone().multiplyScalar(far-1),5)
  p.reach(Math.max(0,far-.9),d,0,.11);return true
 }
 after(){if(has('No Shadow'))this.player.hidden=4;if(has('Drag')&&this.doomed)this.doomed.keep=.4;for(const o of this.alive)if(!o.aware&&o.pos.distanceTo(this.player.pos)<6&&!has('No Shadow'))o.alarm=Math.max(o.alarm||0,.45)}
 // ---- executions ----
 // Who has to stay when the others run: there is always a man or two left to talk to (Jonathan, 2026-12-22).
 // The man who holds a village never runs: with him gone nobody could free it (Karasawa, 2026-12-25).
 stays(o){if(o.holds)return true;if(o.rank.captain||o.rank.boss)return false;const left=this.alive.filter(e=>e!==o&&!e.ally&&!e.fake&&!e.kneels&&!(e.fleeing>0)&&!e.rank.captain&&!e.rank.boss&&flat(e.pos.clone().sub(o.pos)).length()<34).length;return left<(this.keep_||=1+(Math.random()<.5))}
 canExecute(){
  // Not in a stand-off or while a film talks to you (refuse), and not while your hands are still busy with the last one (staging, kneel.js).
  const p=this.player;if(p.dead||p.refuse||p.move===moves.execute||p.grabbed||this.staging?.())return null
  // Q has to be charged first, by killing (charge.js).
  if(!full()||practice.on)return null
  // A captain comes before his men, and one who is open before one who is not.
  const
   first=e=>(e.opened?4:0)+(e.spares_?.()&&e.rank.captain?3:0)-flat(e.pos.clone().sub(p.pos)).length(),near=this.alive.filter(e=>(e.aware||e.rank.captain&&!e.waits_&&!e.duel&&!p.crouch)&&!e.ally&&!e.kneels&&!e.circle_&&!e.threaded_&&!(e.fleeing>0)&&e.solid&&!e.fake&&flat(e.pos.clone().sub(p.pos)).length()<(e.rank.captain?5.8:5.2)).sort((a,b)=>first(b)-first(a))
  // It kills any soldier outright, puts a captain on his knees, and takes a segment of a boss's guard.
  return near[0]?{e:near[0]}:null
 }
 // finish: the man on his knees (mercy.js). Costs nothing.
 finish(e){const p=this.player;if(p.dead||p.move===moves.execute||p.grabbed)return false;this.kneeler=e;const ok=this.execute();this.kneeler=null;return ok}
 execute(){
  const p=this.player,c=this.kneeler?{e:this.kneeler}:this.canExecute();if(!c)return false
  const {e}=c;this.wantQ=0;if(!e.aware){this.alert(e);e.aware=true;e.alarm=1;e.spot_=null}this.byMeter=!this.kneeler;if(this.byMeter)spend()
  // A captain is not killed by it: the hilt puts him on his knees, and then you choose (mercy.js).
  if(!this.kneeler&&!tough(e)&&e.spares_?.()){if(this.topple){this.clash=null;for(const o of this.hostile)if(o!==e&&(o.attacking||o.wait<1.5)){if(o.attacking)o.stop(.3);o.pattern=null;o.wait=1.4+Math.random()}this.cooldown=1.6;return this.topple(e)}const v=flat(e.pos.clone().sub(p.pos)),l=v.length();v.normalize();this.clash=null;p.ready();p.play(moves.pommel);p.safe=.6;p.pressed=p.queued=null;p.goal=Math.atan2(v.x,v.z);p.reach(Math.max(0,l-1.25*e.size),v,0,.13);this.later(.16,()=>{if(!e.spares_())return;this.freeze=.09;this.shake=.12;sfx.play('stab_in',{at:e,volume:.5});this.effects.burst(this.chest(e),{count:30,color:'#ff6a50',speed:5,dir:v});e.byQ_=true;e.die(v,true)});return true}
  e.axed_=true;const lvl=execLevel(),kind=tough(e)||!this.gore.can(e)?'stab':KINDS[lvl][Math.floor(Math.random()*KINDS[lvl].length)]
  if(this.pierce&&!tough(e)){moves.execute.kind='stab';this.clash=null;this.doomed=e;for(const o of this.hostile)if(o!==e&&(o.attacking||o.wait<1.5)){if(o.attacking)o.stop(.3);o.pattern=null;o.wait=1.4+Math.random()}this.cooldown=1.6;return this.pierce(e)}
  Object.assign(moves.execute,executions[kind==='head'?1:kind==='waist'?2:0],{kind});p.spun=Math.atan2(e.pos.x-p.pos.x,e.pos.z-p.pos.z)
  this.clash=null;this.doomed=e;p.ready();p.play(moves.execute);p.safe=1.5;p.pressed=p.queued=null
  const d=flat(e.pos.clone().sub(p.pos)),far=d.length();d.normalize();p.goal=Math.atan2(d.x,d.z);p.freeze(d.clone().multiplyScalar(Math.max(.5,far-.8)),5)
  p.reach(far-.95*e.size,d,0,.19);e.pattern=null;e.mode='';e.play(pinned);e.goal=Math.atan2(-d.x,-d.z)
  for(const o of this.hostile)if(o!==e&&(o.attacking||o.wait<1.5)){if(o.attacking)o.stop(.3);o.pattern=null;o.wait=1.4+Math.random()}
  this.cooldown=1.6;this.zoom=1;return true
 }
 beat(){sfx.play('stab_in',{at:this.doomed});this.freeze=.12;this.shake=.1;this.slow=.5;const e=this.doomed;this.effects.burst(this.chest(e),{count:26,color:e.rank.ghost||e.rank.spirit?'#bfe6f2':'#e0382c',speed:3.5,dir:new V(Math.sin(this.player.goal),0,Math.cos(this.player.goal))})}
 finishExecution(){
  const p=this.player,e=this.doomed,at=this.chest(e);if(this.byMeter&&(!tough(e)||e.hp<=cutOf(e)+1e-6))e.byQ_=true;this.zoom=0;this.freeze=.16;this.shake=.18
  // A boss loses a tenth of his life to it, and only dies to it once he has no more than that left.
  if(tough(e)){const cut=cutOf(e);e.fx.flash.value=1;if(e.hp<=cut+1e-6){e.hp=0;e.die()}else{e.hp-=cut;e.stun(1.3)}}else{e.die(flat(e.pos.clone().sub(p.pos)).normalize(),false);this.gore.apart(e,moves.execute.kind,p.pos,BLOOD[execLevel()])}
  sfx.execute(e,e.rank.boss?'boss':moves.execute.kind)
  if(!this.pierce||e.rank.boss)this.effects.slash(at,.25,{length:5,width:.062,life:.4});this.effects.burst(at,{count:this.pierce&&!e.rank.boss?40:80,color:e.rank.ghost||e.rank.spirit?'#bfe6f2':'#ff4a38',speed:7})
  const around=this.alive.filter(o=>o!==e&&o.pos.distanceTo(p.pos)<6).sort((a,b)=>a.pos.distanceTo(p.pos)-b.pos.distanceTo(p.pos))
  if(has('Clean Hands'))p.hp=Math.min(p.maxHp,p.hp+1)
  if(has('Brutal Execution'))for(const o of around)if(o.pos.distanceTo(p.pos)<4&&!o.rank.boss)o.stun()
  // Whoever sees it may break and run. How many depends on how far you have gone (execution.js).
  const lvl=execLevel();if(!e.rank.boss)for(const o of this.alive)if(o!==e&&!o.rank.boss&&!o.rival&&!o.kneels&&!o.held_by&&o.aware&&!(o.fleeing>0)&&o.pos.distanceTo(p.pos)<SEEN(lvl)&&Math.random()<breaks(o,lvl))this.later(.15+Math.random()*.6,()=>{if(o.dead!==undefined||o.kneels||this.stays(o))return;o.stop(.1);o.pattern=null;o.fleeing=1;o.routed=.01;o.draw?.(false)})
  const more=has('Five Graves')?2:has('Chain Execution')?1:0
  for(const o of around.filter(o=>!o.rank.boss&&!o.rank.captain).slice(0,more)){this.effects.slash(this.chest(o),Math.random()*3,{length:4.5,width:.062,life:.35});o.byQ_=true;o.die();if(lvl>3)this.gore.apart(o,lvl>4?'head':'waist',p.pos,BLOOD[lvl])}
  if(has('Borrowed Blade')){const o=around[more];if(o)this.shoot(at,o,{from:'player'})}
 }
 // ---- thrown things ----
 shoot(at,target,{from='foe',by}={}){
  const mesh=new THREE.Mesh(new THREE.ConeGeometry(.05,.42,5).rotateX(Math.PI/2),glyphs(new THREE.MeshBasicMaterial({color:from==='foe'?'#ffd2bd':'#d8f4ff'}),{cell:[.04,.06],space:'rest',gap:.6}));this.scene.add(mesh);mesh.position.copy(at)
  sfx.play('knife',{at})
  const d=this.chest(target).sub(at),s={mesh,v:d.normalize().multiplyScalar(17),life:1.6,from,by};mesh.lookAt(at.clone().add(s.v));this.shots.push(s)
 }
 moveShots(dt){
  for(const s of this.shots){
   s.life-=dt;s.mesh.position.addScaledVector(s.v,dt);const p=this.player,at=s.mesh.position
   if(s.from==='foe'&&flat(at.clone().sub(p.pos)).length()<.75&&Math.abs(at.y-p.pos.y-1.1)<1.4){
    if(p.move===moves.block&&p.t<.42){
     sfx.play('deflect',{at});this.effects.burst(at,{count:22,color:'#9fe6ff',speed:6});p.gain();this.freeze=.05
     if(has('Return the Knife')&&s.by?.dead===undefined&&s.by){s.from='player';s.v.copy(this.chest(s.by).sub(at)).normalize().multiplyScalar(22);s.life=1.5;s.mesh.lookAt(at.clone().add(s.v));continue}
     s.life=0
    }else if(p.safe>0)continue
    else{this.hurt(s.by||{pos:at.clone(),rank:{}},.75);s.life=0}
   }else if(s.from==='player'){const e=this.alive.find(e=>flat(at.clone().sub(e.pos)).length()<.8);if(e){this.wound(e,{angle:0,holy:true},{amount:2});s.life=0}}
  }
  this.shots=this.shots.filter(s=>{if(s.life>0)return true;this.scene.remove(s.mesh);s.mesh.geometry.dispose();return false})
 }
 // Only you finish a captain, or the man who holds a village (Jonathan, 2026-12-25: "the villagers can never kill a captain").
 spare(t,d){return t.rank?.captain||t.holds?Math.max(0,Math.min(d,t.hp-1)):d}
 parried(t){this.effects.burst(this.chest(t),{count:9,color:'#ffe2a8',speed:4,life:.3})}
 // ---- being attacked ----
 strike(e,b){
  const p=this.player
  if(e.fake){this.puff(e,20);e.die();return}
  if(e.foe){if(e.foe.dead===undefined&&e.pos.distanceTo(e.foe.pos)<b.reach*e.span+.4){const d=this.spare(e.foe,1.5);if(d<=0){this.parried(e.foe);return}this.others_=true;let r;try{r=e.foe.struck(d,e.pos,{heavy:false,pierce:true})}finally{this.others_=false}this.effects.burst(this.chest(e.foe),{count:14,color:'#ff6a50',speed:4});e.foe.foe||=r!=='killed'&&Math.random()<.6?e:undefined}return}
  if(this.clash?.e===e)return
  if(b.special){e.special(b);return}
  if(b.ranged){this.shoot(this.chest(e).add(new V(0,.2,0)),p,{by:e});return}
  if(b.summon){this.onSummon?.(e,b);return}
  const d=flat(p.pos.clone().sub(e.pos)),gap=d.length();let hit=gap<=b.reach*e.span
  if(b.lane){const f=new V(Math.sin(e.goal),0,Math.cos(e.goal)),along=d.dot(f);hit=along>-.3&&along<b.reach*e.span&&d.addScaledVector(f,-along).length()<b.lane;this.effects.burst(e.pos.clone().addScaledVector(f,2.4).setY(e.pos.y+1.1),{count:10,color:'#ffd2bd',speed:4,dir:f})}
  if(b.slam)sfx.play('slam',{at:e})
  if(b.slam){const at=e.pos.clone().addScaledVector(new V(Math.sin(e.goal),0,Math.cos(e.goal)),1.4).setY(e.pos.y+.1);e.duel?this.effects.puff(at,'#c9ae8a',b.reach,72):this.effects.ring(at,'#d9b48a',b.reach);this.shake=.22}
  if(b.stick)e.stun(b.stick)
  // Low enough and the turning blade goes over you.
  if(b.spin&&hit&&p.crouch&&!p.move&&!p.dead){this.effects.slash(p.pos.clone().setY(p.pos.y+1.5),0,{length:5,width:.07,color:'#e9f4f8',life:.22});p.gain();this.freeze=.06;e.stun(1.7);return}
  // The guard was already up when it came. A blue blow only meets a guard raised at the last moment.
  const win=this.win(e),g=p.guarded
  if(hit&&!p.dead&&!this.clash&&!b.red&&!b.cross&&!b.grabs&&this.guarding(b.parry?this.blueWin(e):Math.max(.3*stanceMul('perfect'),e.duel?win+.08:0))){this.answered(e,'F');this.meet({e,perfect:!e.duel||g<=win+.08,sharp:!e.duel||g<=win*FAIR.sharp+.05,tight:g<=TIGHT,counter:has('Perfect Counter')&&g<=this.counterWin(e)});return}
  // A guard against red does nothing: the blow goes through it.
  if(hit&&!p.dead&&!(p.safe>0)&&(b.red||b.disarm)&&p.move===moves.block&&p.t<.4)this.effects.burst(this.chest(p),{count:16,color:TELL.red,speed:5,size:.12})
  if(p.dead||p.safe>0||!hit||this.immune)return
  // Yellow: the sword is knocked out of your hand for a moment.
  if(b.disarm){sfx.play('sword_drop',{at:p});p.disarmed=1.8;this.effects.burst(this.chest(p),{count:24,color:TELL.yellow,speed:4.5})}
  if(b.grabs){sfx.play('punch',{at:p});p.grabbed={e,t:1.5};p.safe=.2;this.effects.burst(this.chest(p),{count:20,color:'#4d7a66',speed:3});return}
  // Inside the point a spear is half as dangerous.
  this.hurt(e,Math.min((e.damage?.(b)??1)*(e.rank.spear&&gap<2?.5:1)*(plain(e)&&!e.rank.ghost?1+GROW.hits*grown():1),b.fair?p.maxHp*.6:Infinity))
 }
 hurt(e,amount){
  // Nothing reaches you while you decide about a man, or put an end to one (truce.js).
  if(this.truce)return
  const p=this.player,sure=amount===Infinity;amount*=1-LESS*(e.rank?.boss?0:armorTier()-1);if(!sure&&armorHas('Curse'))amount*=.88
  const fatal=p.hp-amount<.06
  if(armorHas('Torment')&&e.struck&&!grand(e)){e.hp-=BITE.Torment.back;if(e.hp<=0&&e.dead===undefined)e.die()}
  if(this.charm){if(this.charm()){p.safe=1.5;return}}
  if(fatal&&this.onFatal?.(e))return
  // The blank paper: it burns for you, and is blank again after a while (kept.js).
  if(fatal&&!sure&&kept('paper')&&!this.noDebt&&(this.clock_||0)>=(this.burnt_||0)){this.burnt_=(this.clock_||0)+300;p.safe=1.8;this.freeze=.12;this.shake=.2;const at=this.chest(p);sfx.play('soot_hum',{at:p,volume:.8,rate:1.3});sfx.play('block_perfect',{at:p,volume:.5,rate:.7})
   this.effects.burst(at,{count:46,color:'#efe6cc',speed:3.4,up:1.6,fall:-.4,life:1.5,size:.15});this.effects.burst(at,{count:40,color:'#ff8a3c',speed:2.2,up:1.8,fall:-.8,life:1.1,size:.1});this.say?.('The paper burns instead of you.');return}
  if(fatal&&!sure&&has('The Debt')&&!state.flags.debtSpent&&!this.noDebt){state.flags.debtSpent=true;p.hp=2;p.safe=2;p.play(moves.hurt);this.effects.ring(p.pos.clone().setY(p.pos.y+.1),'#ffffff',6);this.say?.('You still owe something.');return}
  // The black water (isles.js) gives you back once.
  if(fatal&&!sure&&state.flags.water&&!this.noDebt){delete state.flags.water;p.hp=2;p.safe=2;p.play(moves.hurt);this.effects.ring(p.pos.clone().setY(p.pos.y+.1),'#5fd0c8',7);this.effects.burst(this.chest(p),{count:60,color:'#5fd0c8',speed:3,up:1.2,life:1.2,size:.12});this.say?.('The black water gives you back.');return}
  sfx.hurt(e,amount,p);this.fed_=0
  p.hurt(e.pos,amount);this.freeze=.1;this.shake=.2;this.pain=1
  this.effects.burst(this.chest(p),{count:26,color:'#ff3b2e',speed:5});this.effects.slash(this.chest(p),.7,{length:2.6,color:'#ff7a66'});this.onHurt?.(e);e.landed?.()
  if(!p.dead&&p.hp<=1.01){
   if(armorHas('Blood')&&!state.flags.bloodSpent){state.flags.bloodSpent=true;for(const o of this.alive.filter(o=>!grand(o)&&!o.rank.captain&&!o.kneels&&o.pos.distanceTo(p.pos)<7).slice(0,2)){this.effects.burst(this.chest(o),{count:40,color:'#c23b3b',speed:5});o.die();p.hp=Math.max(p.hp,p.maxHp*.5)}}
  }
 }
 // ---- how long before the blow which answer is right (fair.js) ----
 win(e){return (e.perfectWin||PERFECT)*stanceMul('perfect')*(kept('bell')?1.14:1)}
 blueWin(e){return Math.max(PARRY,e.duel?this.win(e)*.85:0)}
 redWin(e){return Math.max(FAIR.dash,e.redLead||0)}
 // The guard you raised this long ago still stands, even if your feet have moved on since. Anything else you do takes it down.
 guarding(t){const p=this.player;return p.guarded<t&&(p.move===moves.block||!p.move)}
 // Could this blow reach you from where he stands now? Some of them cross a lot of ground on the way.
 reaches(e){const b=e.blow;return b.leap?20:b.ranged||b.run?12:b.reach*e.span+(e.cross_||b.rush?6.5:1.2)}
 get threats(){return this.alive.filter(e=>e.attacking&&!e.past_&&!e.foe&&!e.blow.red&&!e.blow.cross&&!e.blow.ranged&&!e.blow.summon&&e!==this.clash?.e).sort((a,b)=>a.left-b.left)}
 get threat(){return this.threats[0]}
 dodge(){
  // As long as the red mark is bright a dash is in time (Jonathan, 2026-12-24: the mark has to be there for longer).
  const lead=e=>e.blow.red||e.blow.disarm?this.redWin(e)+.03:.38,p=this.player,e=this.alive.find(e=>e.attacking&&!e.foe&&e.left<lead(e)&&e.pos.distanceTo(p.pos)<this.reaches(e))||this.shots.find(s=>s.from==='foe'&&s.mesh.position.distanceTo(p.pos)<4)
  if(!e)return
  p.gain();this.slow=Math.max(this.slow,.22);if(e.duel&&e.blow?.red&&e.left<.3){this.slow=Math.max(this.slow,.4);e.strain?.(.2)}
  // A perfect dodge: through a red or yellow blow at the last moment. Time slows, and a soldier is left open.
  const b=e.blow;if(b&&(b.red||b.disarm)&&!b.ranged&&e.left<=PDODGE+.03&&!e.fake){this.slow=Math.max(this.slow,.6);this.effects.burst(this.chest(p),{count:30,color:TELL.red,speed:3,life:.5,size:.12});if(!e.rank.boss&&!e.duel)e.pdodge_=b}
  // Slow motion slows them, not your step: keep the dodge's cover until the blow it slowed has landed.
  for(const o of this.alive)if(o.attacking&&o.blow&&!o.foe&&o.left<lead(o)&&o.pos.distanceTo(p.pos)<this.reaches(o)){const k=.35,s=this.slow,l=Math.max(0,o.left),real=l<=s*k?l/k:s+(l-s*k);p.safe=Math.max(p.safe,real+(o.blow.run?.2:.08))}if(has('Second Wind'))p.stamina=Math.min(p.maxStamina,p.stamina+1);this.dodged=3
 }
 // The perfect counter (a skill): how long before the blow F turns blue. In a duel it is the moment of the perfect parry.
 counterWin(e){const b=e.blow;return (e.duel?Math.min(.24,e.perfectWin||PERFECT):b.parry?PARRY:Math.min(COUNTER,e.window*.6))*stanceMul('perfect')}
 blue(e){const b=e.blow;return has('Perfect Counter')&&e.attacking&&!!b&&!e.circle_&&!e.chained_&&!b.red&&!b.ranged&&!b.summon&&!b.grabs&&!b.run&&!b.special&&!e.foe&&e.left<=this.counterWin(e)}
 // Which button answers this one right now. due: pressing it this moment works. blue: pressing it this moment counters.
 ask(e){if(e.threaded_)return null;const a=this.ask_(e);if(a?.key==='F'&&!a.hit&&this.blue(e))a.blue=true;if(a?.red&&!a.hit&&this.canUnder?.(e)){a.key='Q';a.also=true}return a}
 ask_(e){
  if(e.answer&&performance.now()-e.answer.at<240&&!(e.attacking&&e.blow!==e.answer.blow))return {...e.answer,hit:true}
  if(e.dead!==undefined||e.foe||e.fake||this.clash?.e===e)return null
  // A great attack (signature.js) knows itself what comes next.
  const own=e.sigAsk_?.();if(own!==undefined)return own
  const p=this.player,b=e.blow,far=e.pos.distanceTo(p.pos)
  // A blow at a place where you are not (e.aimAt) asks nothing of you.
  if(e.aimAt&&Math.hypot(e.aimAt.pos.x-p.pos.x,e.aimAt.pos.z-p.pos.z)>1.2)return null
  if(e.attacking){
   if(e.past_)return null // his rush has gone by
   if(e.duel&&!(this.wail&&e.left>e.window*.55)&&!(e.untold&&e.left>e.window*e.untold)){const a=duelAsks(e,this);if(a!==undefined)return a}
   if(b.summon||(this.wail&&e.left>e.window*.55)||(e.untold&&e.left>e.window*e.untold))return null
   if(b.red&&!b.parry||b.disarm)return {key:'Space',red:true,due:e.left<this.redWin(e)}
   if(b.spin)return far<b.reach*e.span+.5?{key:'F',due:e.left<Math.max(.42,e.duel?this.win(e):0)}:null
   if(b.parry)return {key:'F',due:e.left<(b.run?e.duel?this.win(e)+.04:.4:this.blueWin(e)+.03)}
   if(b.ranged)return {key:'F',due:e.left+far/(b.special?13:17)<.36}
   return {key:'F'}
  }
  // Thrown things ask for a block while they fly.
  const s=this.shots.find(s=>s.from==='foe'&&s.by===e);if(s)return {key:'F',due:s.mesh.position.distanceTo(p.pos)/17<.36}
  const w=e.flying?.().find(w=>!w.done);if(w)return {key:'F',due:w.m.position.distanceTo(p.pos)/13<.42}
  return null
 }
 glint(e,c){
  const col=TELL[c];let at;try{const s=e.steelAt();at=s.at.addScaledVector(s.dir,.42*e.size)}catch{at=this.chest(e).setY(e.pos.y+1.9*e.size)}
  this.effects.burst(at,{count:c==='blue'?16:24,color:col,speed:1.4,up:.2,fall:0,life:.42,size:.16});for(const a of [.79,-.79])this.effects.slash(at,a,{length:1.3,width:.06,color:col,life:.26})
  sfx.play(c==='blue'?'sword_draw':c==='red'?'bell':'punch',{at:e,rate:c==='blue'?1.7:c==='red'?1.9:.7,volume:c==='red'?.6:.9})
 }
 answered(e,key){e.answer={at:performance.now(),key,blow:e.blow}}
 block(){
  const p=this.player;if(p.dead||(p.move===moves.hurt&&p.t<.16)||p.move===moves.execute||p.move===moves.silent||(p.move?.tear&&p.t<p.move.contact)||this.clash||p.grabbed||p.bite_>0)return false
  // A block cuts short whatever you were doing.
  const e=this.threat
  if(!e||e.pos.distanceTo(p.pos)>6){if(p.move===moves.block&&p.t<.45||p.move&&!this.near(p.pos,9))return false;for(const o of this.alive){const a=this.ask(o);if(a?.key==='F'&&a.due!==false)this.answered(o,'F')}const n=this.nearest(p.pos);p.parry(n?Math.atan2(n.pos.x-p.pos.x,n.pos.z-p.pos.z):p.yaw);return false}
  // The attacker's swing meets the blade at once, however early the block came.
  // In a duel only the last moment is a perfect parry. Earlier only turns the blade, and costs breath; with none left the guard breaks.
  if(this.parryLock>0)return false
  // Blue: only the last moment answers it. An early guard is wasted and locks for a breath, so holding F does nothing.
  if(e.blow.parry&&!e.blow.run&&e.left>this.blueWin(e)+.03){this.parryLock=.32;const q=flat(e.pos.clone().sub(p.pos));p.parry(Math.atan2(q.x,q.z));this.effects.burst(p.pos.clone().setY(p.pos.y+1.3).addScaledVector(q.normalize(),.6),{count:6,color:TELL.blue,speed:1.5,life:.3});return false}
  // Right: the mark is bright, and it costs nothing. Sharp: the last part of that, and it opens him too.
  const win=this.win(e),perfect=!e.duel||e.left<=win+.04,sharp=!e.duel||e.left<=win*FAIR.sharp,tight=e.left<=TIGHT,counter=this.blue(e)
  if(!perfect){if(p.stamina<1){this.broke?.();p.parry(Math.atan2(e.pos.x-p.pos.x,e.pos.z-p.pos.z));return false}p.stamina=Math.max(0,p.stamina-1)}
  this.answered(e,'F');const T=e.move.keys?Math.max(.06,Math.min(.1,e.left)):.075;e.hurry=Math.max(1,e.left/T);e.due_=e.move.keys?T:0
  const d=flat(e.pos.clone().sub(p.pos));p.parry(Math.atan2(d.x,d.z));p.safe=e.rank.boss||e.rank.captain||e.rank.echoes?.2:.75
  // A spear is not met blade to blade: you turn the shaft aside with a short step off its line, and he stays at his reach.
  const spear=!!e.rank.spear||!!e.blow.long;if(spear){const s=new V(d.z,0,-d.x).normalize().multiplyScalar(Math.random()<.5?1:-1);p.reach(.6,s,0,.14)}
  e.turned_=true;this.clash={e,t:T,perfect,sharp,tight,counter,spear,from:e.pos.clone(),to:spear?e.pos.clone():p.pos.clone().addScaledVector(d.normalize(),1.3*e.span).setY(e.pos.y)}
  return true
 }
 // No blade to meet his with: you step inside it, take hold of his arm, and he goes past you.
 bare(c){
  const p=this.player,e=c.e,d=flat(p.pos.clone().sub(e.pos)).normalize(),s=new V(d.z,0,-d.x).multiplyScalar(Math.random()<.5?1:-1),at=p.pos.clone().lerp(e.pos,.5);at.y=p.pos.y+1.25
  sfx.play('bandage',{at:e,volume:.7});sfx.play('swish',{at:e,volume:.5});this.effects.burst(at,{count:12,color:'#d9d2c0',speed:3,life:.26});this.freeze=.07;this.shake=.07;p.gain();p.safe=Math.max(p.safe,.4);this.blocks=(this.blocks||0)+1;this.onBlock?.(e)
  if(e.duel||e.rank.boss)return e.deflected?.(p.pos);p.reach(.6,s,0,.16);e.stun(1.3);e.reach(1.5,d.clone().addScaledVector(s,-.5).normalize(),0,.26);this.later(.24,()=>{sfx.play('step_dirt',{at:e,volume:.8})})
 }
 meet(c){
  if(this.player.fists)return this.bare(c)
  const p=this.player,e=c.e,at=p.pos.clone().lerp(e.pos,.5);at.y=p.pos.y+(c.low?.62:1.3)
  this.perfect_=c.perfect!==false&&c.sharp!==false;const worth=this.damage;e.onMeet?.(c)
  if(e.duel){const k=e.firm_?.55:1;if(this.perfect_){this.slow=Math.max(this.slow,e.firm_?.25:.45);e.strain?.(.3*k)}else if(c.perfect!==false){this.slow=Math.max(this.slow,.2);e.strain?.(.15*k)}else e.strain?.(.06*k)}
  sfx.parry(at);if(c.spear)sfx.play('deflect',{at})
  // Perfect: time slows for a moment and the next cut does double.
  if(c.tight&&(e.duel||c.counter)){this.slow=Math.max(this.slow,.6);this.keen=1.6;if(!e.duel)this.effects.ring(at.clone().setY(p.pos.y+.1),'#bdefff',3,.35)}
  if(c.spear){const a=p.pos.clone().lerp(e.pos,.35);a.y=p.pos.y+1.2;this.effects.burst(a,{count:30,color:'#9fe6ff',speed:6,size:.09});this.effects.slash(a,0,{length:2.6,width:.07,color:'#bdefff',life:.2})}
  else{this.effects.burst(at,{count:40,color:'#9fe6ff',speed:7,size:.1});this.effects.slash(at,.2,{length:1.8,color:'#bdefff',life:.14});this.effects.slash(at,1.75,{length:1.3,color:'#bdefff',life:.14})}
  this.freeze=.09;this.shake=.1;p.afterBlock=1.6;p.gain();this.blocks=(this.blocks||0)+1;this.onBlock?.(e)
  if(blade('Onikiri'))p.perfect=true
  if(has('Unbroken Circle'))for(const o of this.threats)if(o!==e&&o.pos.distanceTo(p.pos)<4.5)o.deflected(p.pos)
  // Everyone else who was about to strike pulls back. Answer each one in time and nobody ever gets through.
  for(const o of this.hostile)if(o!==e&&!o.rank.boss&&o.pos.distanceTo(p.pos)<6.5&&(o.attacking||o.pattern&&!o.move)&&!o.foe){if(o.attacking){const d=flat(o.pos.clone().sub(p.pos)).normalize();this.effects.burst(this.chest(o),{count:8,color:'#9fe6ff',speed:2.5,dir:d});o.stop(.22);o.hurry=0}o.pattern=null;if(o.mode==='blink'){o.mode='';o.fx.gone.value=0}o.wait=.35+Math.random()*.6}
  this.shots=this.shots.filter(s=>{if(s.from!=='foe'||s.mesh.position.distanceTo(p.pos)>3.5)return true;this.effects.burst(s.mesh.position,{count:10,color:'#9fe6ff',speed:4});this.scene.remove(s.mesh);s.mesh.geometry.dispose();return false})
  const r=e.rank,third=blade('Raimei')&&this.blocks%3===0,gap=flat(e.pos.clone().sub(p.pos)).length(),fwd=new V(Math.sin(p.goal),0,Math.cos(p.goal)),step=c.spear?Math.max(.1,gap-1.3):.1
  if(third)for(const o of this.hostile)if(o!==e&&o.pos.distanceTo(p.pos)<4)o.stun()
  // F alone only blocks: his blade goes back and he gathers himself. Only a duelist still loses his posture to it (duel.js).
  if(!c.counter){
   if(e.duel){e.deflected(p.pos);return}
   if(e.pattern&&e.beat<e.pattern.length-1){e.deflected(p.pos);return}
   e.hurry=0;e.pattern=null;e.rate=1;e.play(parried);e.reach(.5,flat(e.pos.clone().sub(p.pos)).normalize(),0,.16);e.wait=Math.max(e.wait,.7);e.soft_=WARY.soft;return
  }
  // The perfect counter. A soldier dies of it. Captains and everyone above them are cut and stand open.
  sfx.play('deflect',{at,force:true});if(!e.duel)this.effects.ring(at.clone().setY(p.pos.y+.1),BLUE,3.4,.4);this.effects.burst(at,{count:34,color:BLUE,speed:6,size:.11})
  if(r.boss||r.captain||r.elite||r.armored||r.ghost||r.spirit||r.echoes||r.wet||e.duel||e.rival||e.bounty||e.noCounter){
   e.deflected(p.pos);if(!e.duel)e.hurry=0;this.back_={e,d:worth*(r.boss||e.duel?.5:1.5)};p.combo=0;p.play(answer);p.reach(step,fwd);return
  }
  this.doomed=e;e.hurry=0;e.deflected(p.pos);e.slide=null;p.combo=0
  if(has('Still Point')){const o=this.hostile.filter(o=>o!==e&&!o.rank.boss&&o.pos.distanceTo(p.pos)<3).sort((a,b)=>a.pos.distanceTo(p.pos)-b.pos.distanceTo(p.pos))[0];this.spread=o?[o]:null}
  p.play(moves.counter);p.reach(step,fwd)
 }
 turn(e,seconds){if(e.turned||e.dead!==undefined)return;e.turned=seconds;e.pattern=null;e.stop(.1);e.fx.flash.value=1;this.enemies=this.enemies.filter(o=>o!==e);this.allies.push(e);e.ally=true;for(const o of this.enemies)if(o.foe===e)o.foe=null}
 ash(){const p=this.player;this.effects.burst(p.pos.clone().setY(p.pos.y+.8),{count:120,color:'#9a958a',speed:6,fall:1,life:1.4,size:.16});for(const e of this.alive)if(e.pos.distanceTo(p.pos)<5&&!e.rank.boss){e.pattern=null;e.mode='';e.rate=1;e.play(blind)}}
 update(dt){this.clock_=(this.clock_||0)+dt;this.thread?.update(dt);
  // Q pressed a moment too early, or half a step too far away: it still counts.
  if(this.wantQ>0){this.wantQ-=dt;if(!this.player.locked&&this.canExecute())this.execute()}
  const c=this.clash,p=this.player;this.marked_=false;this.steel(dt)
  if(this.soon?.length){const now=this.soon.filter(s=>(s.t-=dt)<=0);this.soon=this.soon.filter(s=>s.t>0);for(const s of now)s.f()}
  p.afterBlock-=dt;p.stillFor_=Math.max(p.stillFor||0,(p.stillFor_||0)-dt*.5)
  this.dodged=(this.dodged||0)-dt;this.silentTime-=dt;if(this.silentTime<=0)this.silents=0;this.parryLock=(this.parryLock||0)-dt;if(this.keen>0)this.keen-=dt;if(this.focus>0)this.focus-=dt;if(this.double>0)this.double-=dt
  // Dodged at the last moment: once his blow has gone past, he stands open (dodge).
  for(const e of this.enemies)if(e.pdodge_&&!e.attacking){e.pdodge_=null;if(e.dead===undefined)e.stun(1.2)}
  // The glint: GLINT s before a coloured blow lands, a flash on his steel and its own sound.
  for(const e of this.enemies){if(e.dead!==undefined||e.fake||e.foe||!e.attacking||e.unseen_)continue;const b=e.blow,c=tellOf(b);if(!c||(e.glint_===b&&e.t>=e.glintT_))continue;if(e.left>(c==='red'?Math.max(GLINT,e.redLead||0):GLINT)+(b.kills?.25:0))continue;e.glint_=b;e.glintT_=e.t;this.glint(e,c)}
  // Possession: the blade moves faster than your hand.
  this.quick_=bladeHas('Possession')?BITE.Possession[final('Possession')?1:0]*(pair('Death')?1.05:1):0
  if(p.grabbed){const g=p.grabbed;g.t-=dt;p.speed=0;if(g.e.dead!==undefined)p.grabbed=null;else if(g.t<=0){p.grabbed=null;this.hurt(g.e,1.25)}}
  if(c){
   const left=c.t;c.t-=dt;c.e.pos.lerp(c.to,Math.min(1,dt/Math.max(dt,left)))
   if(c.t<=0){this.clash=null;this.meet(c)}
  }
  for(const e of this.enemies){
   // A man on his knees, or in his last moments, has had enough: it stops there, and what happens to him is yours to say.
   if(e.kneels||e.dying_)e.torment=0
   if(e.torment>0&&e.dead===undefined&&!e.staged_){e.torment-=dt;e.hp-=dt*(grand(e)?BITE.Torment.boss:BITE.Torment.each);if(pair('Blood'))p.hp=Math.min(p.maxHp,p.hp+dt*.1);if(Math.random()<dt*6)this.effects.burst(this.chest(e),{count:3,color:magics.Torment.color,speed:1.5});if(e.hp<=0)e.die()}
   if(e.foe&&(e.foe.dead!==undefined||!this.allies.includes(e.foe)&&!e.war_))e.foe=null
  }
  // One attacker at a time, two in larger groups. Their hits never land together.
  for(const e of this.enemies)if(e.pattern&&!e.move&&e.mode!=='blink')e.pattern=null
  const alive=this.hostile,onMe=alive.filter(e=>!e.foe),busy=onMe.filter(e=>e.attacking||e.mode==='blink'||(e.pattern&&e.beat<e.pattern.length-1));this.cooldown-=dt
  const wail=onMe.some(e=>e.rank.wails&&e.pos.distanceTo(p.pos)<14);this.wail=wail
  // In the first hours soldiers come one at a time, with a breath between them (early.js). Not with a Sin or a samurai among them: he keeps his own time.
  const early=onMe.every(plain)?green():0,most=onMe.length>4&&grown()>=GROW.three?3:onMe.length>(early<EARLY.alone?2:3)?2:1
  if(!p.dead&&!c&&!(p.hidden>0)&&!this.hold&&!this.truce&&!p.grabbed&&this.cooldown<=0&&busy.length<most&&!busy.some(e=>e.mode==='blink'||(e.attacking&&e.left>.35)||e.pattern?.length>1)){
   const ok=e=>!e.move&&!(e.trail_?.blind>.25)&&e.mode!=='blink'&&e.wait<=0&&e.rank.patterns.length&&e.pos.distanceTo(p.pos)<(e.rank.near||4.4)*(e.rank.ghost?1.6:1)
   const e=onMe.filter(ok).sort((a,b)=>a.wait-b.wait)[0]
   if(e){
    e.choose?e.choose(p,this):e.begin();const [a,b]=e.rank.rest;e.wait=(a+Math.random()*(b-a))*(1+EARLY.rest*ease(e));this.cooldown=(onMe.length>3?.35:.15)+EARLY.gap*early
    // Masks repeat each other half a beat later.
    if(e.rank.echoes)onMe.filter(o=>o!==e&&o.rank.echoes&&!o.move&&o.pos.distanceTo(p.pos)<6).slice(0,2).forEach((o,i)=>{o.delay=.5*(i+1);o.wait=2.5+Math.random()})
    if(e.rank.splits)for(const s of [-2,2]){const f=this.spawn(e.level_??kind['Hollow Captain'],e.pos.x,e.pos.z);f.fake=true;f.hp=.1;f.spot=s;f.mode='blink';f.blinkT=0;f.mid=false;f.pattern=e.pattern;f.beat=0;f.rank={...f.rank,splits:false}}
   }
  }
  // The rest circle and feint: a jerk of the blade and a half step, then nothing.
  if(!p.dead&&!c&&!this.truce)for(const e of onMe)if(!e.move&&!e.rank.boss&&!e.rank.shy&&!e.rank.ghost&&e.rank.patterns.length&&e.wait>.6&&e.mode!=='blink'&&e.pos.distanceTo(p.pos)<5.5&&Math.random()<dt*.2){const d=flat(p.pos.clone().sub(e.pos)).normalize();e.play(feint);e.reach(.6,d,0,.12);sfx.grunt(e,{chance:.3});e.wait=Math.max(e.wait,.7)}
  for(const e of onMe){
   if(e.delay>0){e.delay-=dt;if(e.delay<=0&&!e.move&&!p.dead)e.begin()}
   if(e.rank.calls&&!e.called&&!this.truce&&e.hp<=e.max/2&&!e.move){e.called=true;this.say?.(e.name+' calls for men.');for(let i=0;i<2;i++){const a=Math.random()*6.28,o=this.spawn('Recruit',p.pos.x+Math.cos(a)*11,p.pos.z+Math.sin(a)*11);o.fadeIn=1;o.group=e.group}}
   if(e.rank.wails){e.wailT=(e.wailT||0)-dt;if(e.wailT<=0){e.wailT=1.6;this.effects.ring(e.pos.clone().setY(e.pos.y+.1),'#e9e7e0',7,1.4)}}
  }
  for(const a of this.allies){
   if(a.turned){a.turned-=dt;if(a.turned<=0&&a.dead===undefined){if(a.rank.ghost)this.puff(a);a.die();a.dead=3}}
   if(a.dead!==undefined)continue
   if(!a.foe||a.foe.dead!==undefined)a.foe=this.hostile.sort((x,y)=>x.pos.distanceTo(a.pos)-y.pos.distanceTo(a.pos))[0]
   if(a.foe&&!a.move&&a.wait<=0&&!this.truce&&a.foe.pos.distanceTo(a.pos)<3.6){a.pattern=[a.rank.patterns[0]?.[0]||blows.cutA(.6)];a.beat=0;a.swing();a.wait=.7+Math.random()}
  }
  this.moveShots(dt);this.gore.step(dt,this.time||0)
  // Keep bodies apart.
  const all=[p,...this.alive.filter(e=>!(e.lift>.8)&&!e.unseen_),...this.allies.filter(a=>a.dead===undefined)]
  for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
   // In open play bodies keep a little more room and the player gives way (a man stands his ground), so nobody is shoved for metres or drawn inside another. Scenes (hold) keep the old spacing.
   const a=all[i],b=all[j];if(a.paired_&&b.paired_)continue;const d=flat(b.pos.clone().sub(a.pos));if(d.lengthSq()<1e-4)d.set(-Math.sin(b.yaw||0)*.01,0,-Math.cos(b.yaw||0)*.01);const far=d.length(),min=Math.min(this.hold?.95:1.12,i===0&&p.move?.near||9)*(a.size+b.size)/2
   if(far<min&&!(i===0&&(p.move?.pass||p.move===moves.execute))){a.against_=b;b.against_=a;d.multiplyScalar((min-far)/far*(this.hold?.35:.5));if(b.fixed)a.pos.sub(d);else if(i===0){if(this.hold)b.pos.add(d);else a.pos.sub(d.multiplyScalar(1.8))}else{if(!a.fixed)a.pos.sub(d);b.pos.add(d)}}
  }
  const keep=e=>{if(e.gone<1)return true;e.remove();return false}
  this.enemies=this.enemies.filter(keep);this.allies=this.allies.filter(keep)
  this.clear=alive.length?0:this.clear+dt
 }
}
