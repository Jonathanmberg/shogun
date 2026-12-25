import * as THREE from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {glyphs} from './ascii.js'
import {Fighter,move,follow,wrap,smooth} from './fighter.js'
import {has,state,blade,armorHas} from './state.js'
import {pose as stancePose,current as stance} from './stances.js'
import {onPad} from './keys.js'
import {kept} from './kept.js'
// What a dash costs you.
const breathOf=()=>(has('Light Step')?.75:1)*(kept('snow')?.5:1)
const V=THREE.Vector3,Q=THREE.Quaternion
// The stance's own cut: seconds until it is ready again. A bite of rice: seconds until it is down.
export const OWN={rest:4,quick:.65},BITE=.5
// The dash attack: seconds until the next one (Jonathan, 2026-12-24: "the easiest thing is just to hold l2 then square and you kill so many instant").
export const REED={rest:3.5}
// A plain cut takes you to him by itself ("when youre in a certain vicinity of a person, especially boss, let only square with no dash lock in kinda so you can lunge from
// further away so you dont have to dash all the time"). duel, man: how far away he may be. go: how far it carries you.
export const LUNGE={duel:7.5,man:5,go:6.2}
// And a dash next to somebody is a step ("sometimes, you dash too far"). near: this close to somebody worth a duel, or to an ordinary man, it is short.
export const STEP={near:[8,5.5],side:[3.9,4.4],back:4.5,past:1.9,before:1.7,more:.8}

// Measured from the reference clips. Distances in meters, times in seconds.
export const tune={
 // runAfter: walk this long before the run (was 1.5 s: "a little slow to start the sprint"). crouch: crouch-walk speed times the clip's own (was 1: "wayy to slow in grass").
 runAfter:.45,runRise:.13,
 // stride: with nobody near, after a second and a half of running he opens up to this times his running speed (2026-12-22: "a little too big", "a little slow").
 stride:1.5,strideAfter:1.4,strideRise:1.1,crouch:2.9,combatPace:.25,
 dash:6.5,dashTime:.05,dashCooldown:.4,stamina:4,recover:2.2,breath:.7,ghostLife:.8,ghosts:8,
 health:4,holdForLunge:.17,lungeAim:.4,lungeAimMax:1.3
}
export const moves={
 cuts:[
  move([[.1,'Sword_Regular_A',0,.13],[.27,'Sword_Regular_A',.13,.34],[.08,'Sword_Regular_A',.34,.433],[.5,'Sword_Regular_A_Rec',.1,.9]],{contact:.23,chain:.4,free:.6,sweep:[.1,.37],angle:-.5,fade:.09}),
  move([[.12,'Sword_Regular_B',0,.14],[.27,'Sword_Regular_B',.14,.35],[.08,'Sword_Regular_B',.35,.5],[.5,'Sword_Regular_B_Rec',.2,.98]],{contact:.26,chain:.43,free:.62,sweep:[.12,.39],angle:.25,fade:.09}),
  move([[.3,'Sword_Regular_C',.1,.545],[.2,'Sword_Regular_C',.545,.75],[.16,'Sword_Regular_C',.75,1.0],[.5,'Sword_Regular_C',1.1,1.9]],{contact:.43,chain:.64,free:.8,sweep:[.28,.5],angle:1.4})
 ],
 aim:move([[.15,'Sword_Dash_RM',0,.142],[9,'Sword_Dash_RM',.142,.15]],{stay:true,grip:.8,fade:.1}),
 lunge:move([[.1,'Sword_Dash_RM',.15,.427],[.6,'Sword_Dash_RM',.427,.85],[.5,'Sword_Dash_RM',.9,1.53]],{contact:.05,free:.75,chain:.5,sweep:[0,.1],grip:0,fade:.02,heavy:true,angle:0}),
 block:move([[.06,'Sword_Block',0,.112],[.2,'Sword_Block',.112,.45],[.22,'Sword_Block',.65,1.0]],{free:.3,fade:.03}),
 counter:move([[.05,'Sword_Regular_B',.06,.14],[.2,'Sword_Regular_B',.14,.35],[.08,'Sword_Regular_B',.35,.5],[.5,'Sword_Regular_B_Rec',.2,.98]],{contact:.15,chain:.3,free:.5,sweep:[.05,.25],fade:.04,lethal:true,angle:.25}),
 // From the high stance: one long cut straight down.
 fall:move([[.1,'Sword_Regular_C',.545,.57],[.15,'Sword_Regular_C',.57,.75],[.16,'Sword_Regular_C',.75,1],[.55,'Sword_Regular_C',1.1,1.95]],{contact:.18,chain:.5,free:.6,sweep:[.06,.3],fade:.05,heavy:true,fall:true,own:true,angle:1.45}),
 // From a crouch: dash past someone with the blade out.
 reed:move([[.06,'Sword_Regular_B',.14,.24],[.14,'Sword_Regular_B',.24,.44],[.14,'Sword_Regular_B',.44,.5],[.5,'Sword_Regular_B_Rec',.2,.98]],{contact:.13,chain:.36,free:.46,sweep:[.03,.24],fade:.03,pass:true,angle:.1}),
 // Thrust, hold, then draw the blade out through the side.
 execute:move([[.14,'Sword_Dash_RM',.142,.3],[.1,'Sword_Dash_RM',.3,.427],[.5,'Sword_Dash_RM',.427,.6],[.16,'Sword_Regular_B',.1,.35],[.1,'Sword_Regular_B',.35,.5],[.6,'Sword_Regular_B_Rec',.2,.98]],{contact:.86,beats:[.2],sweep:[.74,.98],grip:.3,fade:.1,lethal:true,angle:.25,kind:'split'}),

// The two executions take turns at random. One stays the stab above; the other goes low and cuts up under the jaw.
 silent:move([[.16,'Sword_Dash_RM',.2,.427],[.3,'Sword_Dash_RM',.427,.7],[.35,'Sword_Dash_RM',.9,1.53]],{contact:.13,free:.5,chain:.36,sweep:null,grip:.4,fade:.04,lethal:true,silent:true,angle:.4}),
 // ---- the strings (cut() below picks them). breaks: goes through a raised guard and leaves the man open. wide: everyone around you.
 // Fourth cut of a string: you turn on your heel with the blade out.
 spin:move([[.13,'Sword_Regular_B',0,.14],[.3,'Sword_Regular_B',.14,.35],[.1,'Sword_Regular_B',.35,.5],[.55,'Sword_Regular_B_Rec',.2,.98]],{contact:.3,chain:.58,free:.7,sweep:[.1,.46],angle:.05,spin:[.08,.46],wide:2.7,force:1.1,style:'over',snd:'swing_heavy',gore:'waist',often:.4}),
 // Second or third cut held: the sword goes up and waits, then comes down through his guard.
 load:move([[.16,'Sword_Regular_C',.12,.5],[9,'Sword_Regular_C',.5,.545]],{stay:true,fade:.08}),
 breaker:move([[.05,'Sword_Regular_C',.545,.57],[.13,'Sword_Regular_C',.57,.75],[.17,'Sword_Regular_C',.75,1],[.5,'Sword_Regular_C',1.1,1.9]],{contact:.14,chain:.46,free:.58,sweep:[.03,.27],fade:.04,smash:true,breaks:true,force:1.8,angle:1.4,style:'stance',snd:'swing_heavy',gore:'split',often:.4}),
 // A cut straight out of a dash: through him and out the other side.
 draw:move([[.05,'Sword_Regular_B',.14,.22],[.14,'Sword_Regular_B',.22,.44],[.12,'Sword_Regular_B',.44,.5],[.45,'Sword_Regular_B_Rec',.2,.98]],{contact:.11,chain:.32,free:.42,sweep:[.02,.22],fade:.03,pass:true,force:1.1,angle:.1,style:'low',snd:'swing_light'}),
 // After a perfect block: the point, at once, before he has his blade back.
 riposte:move([[.03,'Sword_Dash_RM',.2,.27],[.08,'Sword_Dash_RM',.27,.4],[.02,'Sword_Dash_RM',.4,.427],[.22,'Sword_Dash_RM',.427,.62],[.4,'Sword_Dash_RM',.9,1.5]],{contact:.11,chain:.3,free:.4,sweep:null,grip:.4,fade:.03,breaks:true,force:1.2,angle:0,style:'lunge',snd:'thrust'}),
 // After the stance cut: the same blade comes back up.
 rising:move([[.07,'Sword_Regular_A',.04,.13],[.2,'Sword_Regular_A',.13,.34],[.08,'Sword_Regular_A',.34,.433],[.5,'Sword_Regular_A_Rec',.1,.9]],{contact:.16,chain:.34,free:.5,sweep:[.05,.29],fade:.05,force:1.2,angle:-1.2,style:'rise',snd:'swing_light'}),
 // ---- finishers (Jonathan, 2026-12-22: "more brutal combos"). One more click after the right cut. They end the string, and they take a man apart.
 // Guard broken with a held cut, then click: the point goes in, and comes out through his side.
 skewer:move([[.07,'Sword_Dash_RM',.142,.3],[.09,'Sword_Dash_RM',.3,.427],[.24,'Sword_Dash_RM',.427,.6],[.14,'Sword_Regular_B',.1,.35],[.1,'Sword_Regular_B',.35,.5],[.42,'Sword_Regular_B_Rec',.2,.98]],{contact:.14,chain:.74,free:.8,sweep:[.38,.64],grip:.3,fade:.04,breaks:true,force:.9,angle:0,style:'lunge',snd:'thrust',second:{at:.36,force:1.7,gore:'split',angle:.25},gore:'split'}),
 // After the turning cut, click: the blade comes back at neck height.
 sever:move([[.1,'Sword_Regular_A',.02,.13],[.2,'Sword_Regular_A',.13,.34],[.1,'Sword_Regular_A',.34,.433],[.55,'Sword_Regular_A_Rec',.1,.9]],{contact:.18,chain:.56,free:.66,sweep:[.06,.32],fade:.05,wide:2.45,breaks:true,force:1.8,angle:-.08,style:'rise',snd:'swing_heavy',gore:'head'}),
 // Through him with a dash cut, click: you turn on your heel behind him and cut him across the back.
 about:move([[.05,'Sword_Regular_B',.04,.14],[.2,'Sword_Regular_B',.14,.35],[.08,'Sword_Regular_B',.35,.5],[.5,'Sword_Regular_B_Rec',.2,.98]],{contact:.17,chain:.44,free:.54,sweep:[.04,.28],fade:.03,wide:2.6,breaks:true,force:1.5,angle:.05,style:'over',snd:'swing_heavy',gore:'waist'}),
 // The handle in his face, click: straight down from the top.
 cleave:move([[.1,'Sword_Regular_C',.36,.545],[.14,'Sword_Regular_C',.545,.75],[.17,'Sword_Regular_C',.75,1],[.55,'Sword_Regular_C',1.1,1.9]],{contact:.2,chain:.56,free:.66,sweep:[.1,.34],fade:.05,smash:true,breaks:true,force:2,angle:1.45,style:'stance',snd:'swing_heavy',gore:'split'}),
 // The point after a perfect block, click: a fist sends him back into the man behind him.
 shove:move([[.05,'Melee_Hook',.08,.2],[.1,'Melee_Hook',.2,.3],[.05,'Melee_Hook',.3,.4],[.3,'Melee_Hook_Rec',.05,.5]],{contact:.15,chain:.27,free:.36,sweep:null,grip:0,fade:.04,breaks:true,force:.35,shove:2.6,angle:0,style:'down',snd:'swing_light'}),
 // And click again: you are through him before he has his feet under him.
 reave:move([[.05,'Sword_Regular_B',.14,.22],[.14,'Sword_Regular_B',.22,.44],[.12,'Sword_Regular_B',.44,.5],[.5,'Sword_Regular_B_Rec',.2,.98]],{contact:.11,chain:.5,free:.6,sweep:[.02,.22],fade:.03,pass:true,breaks:true,force:1.8,angle:.1,style:'low',snd:'swing_heavy',gore:'any'}),
 // ---- with nothing in your hands (bare(true): once in the story your sword is taken) ----
 fists:[
  move([[.06,'Punch_Cross',.06,.2],[.07,'Punch_Cross',.2,.36],[.05,'Punch_Cross',.36,.44],[.26,'Punch_Cross',.44,.8]],{contact:.13,chain:.22,free:.3,sweep:null,grip:0,fade:.06,blunt:true,near:.95,force:.8,angle:0,style:'down',snd:'swing_light'}),
  move([[.07,'Melee_Hook',.04,.2],[.09,'Melee_Hook',.2,.32],[.05,'Melee_Hook',.32,.42],[.28,'Melee_Hook_Rec',.05,.5]],{contact:.15,chain:.26,free:.34,sweep:null,grip:0,fade:.05,blunt:true,near:.95,force:.9,angle:0,style:'rise',snd:'swing_light'}),
  move([[.05,'Punch_Cross',.08,.2],[.06,'Punch_Cross',.2,.36],[.05,'Punch_Cross',.36,.44],[.24,'Punch_Cross',.44,.78]],{contact:.12,chain:.2,free:.28,sweep:null,grip:0,fade:.05,blunt:true,near:.95,force:.8,angle:0,style:'down',snd:'swing_light'}),
  // The last one starts at the hip. It sends him back into whoever stands behind him.
  move([[.17,'Melee_Hook',0,.2],[.1,'Melee_Hook',.2,.32],[.09,'Melee_Hook',.32,.46],[.36,'Melee_Hook_Rec',.05,.55]],{contact:.26,chain:.52,free:.6,sweep:null,grip:0,fade:.07,blunt:true,near:.95,breaks:true,force:1.5,shove:1.7,angle:0,style:'over',snd:'swing_heavy'})],
 // Backing off with the blade still working.
 back:move([[.08,'Sword_Regular_B',.04,.14],[.2,'Sword_Regular_B',.14,.35],[.08,'Sword_Regular_B',.35,.5],[.4,'Sword_Regular_B_Rec',.2,.98]],{contact:.17,chain:.34,free:.46,sweep:[.06,.3],fade:.08,back:true,force:.9,angle:.2,style:'down',snd:'swing_light'}),
 // Two cuts on a raised guard, and the third is the handle in his face.
 pommel:move([[.1,'Punch_Cross',.08,.24],[.1,'Punch_Cross',.24,.42],[.3,'Punch_Cross',.42,.8]],{contact:.17,chain:.3,free:.38,sweep:null,grip:0,fade:.05,breaks:true,force:.3,angle:0,style:'down',snd:'swing_light'}),
 // While the eye is open: cut after cut into the same man, as fast as you can click.
 flurry:[['A',.13,.34,.433,-.9],['B',.14,.35,.5,.3],['A',.13,.34,.433,.9],['B',.14,.35,.5,-.4]].map(([k,a,b,c,angle])=>move([[.02,'Sword_Regular_'+k,a-.05,a],[.075,'Sword_Regular_'+k,a,b],[.05,'Sword_Regular_'+k,b,c],[.4,'Sword_Regular_'+k+'_Rec',.2,.95]],{contact:.06,chain:.115,free:.22,sweep:[.01,.1],fade:.025,force:.8,angle,quick:true,snd:'swing_light'})),
 // ---- what the stances do of their own (L1 held, then □). Normal and Sun come straight down (fall). Moon goes all the way round, Ox comes in with the point.
 moon:move([[.13,'Sword_Regular_B',0,.14],[.3,'Sword_Regular_B',.14,.35],[.1,'Sword_Regular_B',.35,.5],[.5,'Sword_Regular_B_Rec',.2,.98]],{contact:.29,chain:.56,free:.66,sweep:[.09,.46],fade:.05,angle:.05,spin:[.07,.44],wide:3.4,breaks:true,force:1.9,style:'stance',snd:'swing_heavy',gore:'waist',often:.5,own:true}),
 ox:move([[.1,'Sword_Dash_RM',.142,.2],[.1,'Sword_Dash_RM',.2,.427],[.26,'Sword_Dash_RM',.427,.62],[.44,'Sword_Dash_RM',.9,1.5]],{contact:.19,chain:.48,free:.58,sweep:null,grip:.4,fade:.05,breaks:true,force:2.1,shove:3,far:6,angle:0,style:'stance',snd:'thrust',own:true}),
 use:move([[1.33,'Consume',0,1.33]],{grip:0,fade:.1}),
 act:move([[.45,'PickUp_Table',.1,.55]],{grip:0,fade:.12,free:.1}),
 hurt:move([[.36,'Hit_Chest',0,.33]],{grip:0,fade:.03}),
 death:move([[1.5,'Death01',.1,2.39]],{stay:true,grip:0,fade:.1})
}
// Which cut opens the way to which finisher.
// Four cuts are one string. nth: which of the four. The other strings are in strings.js (sets); each time you begin one, another comes up.
;[...moves.cuts,moves.spin].forEach((m,i)=>{m.nth=i})
export const sets=[[...moves.cuts,moves.spin]]
// The fourth cut goes round you, through everybody, only once you have learned it (Flowing Cut). Until then it is one heavy blow into one man: strings.js fills
// this, one for each string (Jonathan, 2026-12-24: "hits more opponents than 1. this must be a skill later. too powerful now").
export const lone=[]
const NEXT=new Map([[moves.breaker,{go:'skewer'}],[moves.draw,{go:'about'}],[moves.pommel,{go:'cleave'}],[moves.riposte,{go:'shove'}],[moves.shove,{go:'reave',pass:true}]])
const SEVER={go:'sever'}
export const executions=[{...moves.execute,spin:undefined},{...move([[.12,'Crouch_Idle_Loop',.2,.3],[.14,'Crouch_Idle_Loop',.3,.4],[.07,'Sword_Regular_C',.2,.4],[.07,'Sword_Regular_C',.4,.545],[.35,'Sword_Regular_C',.545,.56],[.5,'Sword_Regular_A_Rec',.2,.98]],{contact:.38,beats:[],sweep:[.26,.42],grip:.3,fade:.05,lethal:true,angle:1.3,kind:'head'}),spin:undefined},
 // Turned on the heel with the blade out: he comes apart across the middle.
 {...move([[.16,'Sword_Regular_B',0,.14],[.24,'Sword_Regular_B',.14,.35],[.1,'Sword_Regular_B',.35,.5],[.3,'Sword_Regular_B',.5,.52],[.5,'Sword_Regular_B_Rec',.2,.98]],{contact:.34,beats:[],sweep:[.14,.46],grip:.3,fade:.05,lethal:true,angle:.05,spin:[.1,.46],kind:'waist'})}]
export const look={robe:'#e8e6dc',body:'#4b5254',accent:'#a93a2c',hat:'#aeb3ae',rim:'#e6e4d6',steel:'#f4fbff',trail:'#f2fbff'}

export class Player extends Fighter{
 constructor(scene,kit){
  super(scene,kit,look)
  this.walking=0;this.style=['down','rise'];this.makeGhosts();this.reset()
  this.at(0,0,Math.PI)
 }
 reset(){
  this.move=null;this.hp=this.maxHp;this.stamina=this.maxStamina;this.disarmed=0;this.streak=0;this.grabbed=null;this.hidden=0;this.healing=0;
  this.cooldown=0;this.dashing=0;this.safe=0;this.guarded=9;this.stanceRest=0;this.reedRest=0;this.dashGo=0;this.fresh_=false;this.row=0;this.crit=false;this.bite_=0;this.onBitten=null
  this.poised=false;this.raised=this.gather=this.tear=0;this.tearKey=false;this.reeds=0;this.reedT=0
  this.combo=0;this.comboTime=0;this.walled=0;this.dashedAt=9;this.flow=0;this.queued=null;this.pressed=null;this.calmFor=9;this.dead=false
 }
 get maxHp(){return tune.health+(has('Hard Living')?1:0)+(state.plated?.[state.armor]?1:0)+(armorHas('Death')?1:0)+(state.flags.soaked?1:0)+(kept('head')?1:0)}
 get maxStamina(){return tune.stamina+(has('Deep Breath')?1:0)}
 get dashLength(){return tune.dash+(has('Long Step')?2:0)}
 // The lives Q is paid for with (charge.js). They are remembered with everything else.
 get exec(){return state.charge||0}
 set exec(n){state.charge=n}
 // Something went your way: the count of cuts in a row goes on.
 gain(){this.gainAge=0}
 // The guard of the stance he wears, while the sword is drawn and nothing else moves him.
 form(dt,up,mv){stancePose(this,dt,up,mv)}
 get poiseTime(){return has('High Stance')?.75:1.1}
 get inStance(){return this.poised&&!this.move&&!this.dashing&&!this.dead&&!this.locked&&!this.grabbed}
 get busy(){return !!this.move&&this.move!==moves.block}
 // Which string: a shuffled deck, so that none comes twice before the others have been.
 nextSet(){let d=this.deck_;if(!d?.length){d=this.deck_=sets.map((_,i)=>[Math.random(),i]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);if(d.length>1&&d[0]===this.set_)d.push(d.shift())}return d.shift()}
 reachOut(){if(!this.move&&!this.drawn)this.play(moves.act)}
 // habits.js shows how the sword comes out and goes home. (loose_: it is in his hand, but this is no guard.)
 unsheathe(){this.draw(true)}
 putAway(){this.draw(false)}
 // Strikes
 cut(fight,aim){
  if(this.dead||this.move===moves.hurt||this.move===moves.execute||this.grabbed||this.disarmed>0||this.bite_>0)return
  if(this.keen_>1&&!this.poised&&this.flurry(fight,aim))return
  if(fight.silent(this,aim))return
  if(this.fists)return this.punch(fight,aim)
  // The next man on the Red Thread (thread.js).
  if(!this.poised&&!this.low&&fight.thread?.go())return
  const m=this.move
  if(m&&(m===moves.aim||m===moves.load||this.t<(m.chain??m.free??0))){this.queued={aim:aim.clone(),life:.5,low:this.low};return}
  if(this.poised){const fresh=this.fresh_=!(this.stanceRest>0);if(fresh)this.stanceRest=OWN.rest*(has('High Stance')?OWN.quick:1);return this.strike(fresh&&moves[stance()]||moves.fall,fight,aim)}
  // Asked for by its own buttons (a pad's L2 and □): the dash attack, whatever came before it and without crouching first.
  if(this.low&&this.reed(fight,aim))return
  // What came just before decides the cut: a perfect block, a dash, the stance cut, a guard that held twice, or your feet going back.
  const near=fight.aim(this,aim,3.4).target,keen=fight.keen>0&&near
  if(keen&&m!==moves.riposte){this.combo=1;return this.strike(moves.riposte,fight,aim)}
  // One more click after the right cut: the string ends in blood.
  const then=this.comboTime>0&&!this.crouch&&(this.last_?.nth===3?SEVER:NEXT.get(this.last_));if(then&&fight.aim(this,aim,then.pass?6:4).target){this.combo=0;this.dashedAt=9;return this.strike(moves[then.go],fight,aim)}
  if(this.dashedAt<.42&&!this.crouch){const {target}=fight.aim(this,aim,5);if(target&&target.aware){this.dashedAt=9;this.combo=1;return this.strike(moves.draw,fight,aim)}}
  if(m===moves.fall){this.combo=1;return this.strike(moves.rising,fight,aim)}
  if(this.walled>=2&&near&&!near.rank?.boss&&near.solid&&near.pos.distanceTo(this.pos)<2.3*near.size){this.walled=0;return this.strike(moves.pommel,fight,aim)}
  if(this.comboTime>0&&this.combo>0&&near&&this.wish?.lengthSq()>0){const d=near.pos.clone().sub(this.pos).setY(0).normalize();if(d.dot(this.wish)<-.55){this.combo=0;return this.strike(moves.back,fight,aim)}}
  if(this.crouch&&this.reed(fight,aim))return
  if(this.comboTime<=0)this.combo=0
  const n=this.combo%4;if(n===0)this.set_=this.nextSet();const c=n===3&&!has('Flowing Cut')&&lone[this.set_]||(sets[this.set_]||sets[0])[n];this.combo++
  this.strike(c,fight,aim)
 }
 // No sword: the hands, the sheath, everything that shows one.
 bare(on){this.fists=on;this.sheath.visible=!on;this.poised=false;this.raised=0;this.draw(on?false:this.drawn)}
 draw(on){super.draw(on);if(this.fists){this.sword.visible=false;for(const m of this.hilt)m.visible=false}}
 punch(fight,aim){const m=this.move;if(m&&this.t<(m.chain??m.free??0)){this.queued={aim:aim.clone(),life:.5};return}if(this.comboTime<=0)this.combo=0;const c=moves.fists[this.combo%4];this.combo++;this.strike(c,fight,aim)}
 // Past him, and the blade goes with you. False without the breath for it.
 reed(fight,aim){
  // The second cut back is free once you have learned it.
  const free=has('Second Reed')&&this.reeds===1&&this.reedT>0,cost=breathOf();if(!free&&(this.reedRest>0||this.stamina<cost))return false
  if(!free){this.stamina-=cost;this.reedRest=REED.rest}this.reeds=free?0:1;this.reedT=.9;this.strike(moves.reed,fight,aim);return true
 }
 // Mangekyō Sharingan: every click is another cut in the man you are on, until he falls. The next click takes you to the next one.
 flurry(fight,aim){
  const m=this.move;if(m&&this.t<(m.chain??m.free??0)){this.queued={aim:aim.clone(),life:.5};return true}
  const ok=e=>e&&e.dead===undefined&&e.solid&&!e.ally&&!e.fake&&!e.unseen_&&!e.kneels&&!e.held_by&&fight.enemies.includes(e),far=e=>Math.hypot(e.pos.x-this.pos.x,e.pos.z-this.pos.z)
  let e=ok(this.prey)&&far(this.prey)<5?this.prey:null
  if(!e){const a=aim.lengthSq()?aim.clone().setY(0).normalize():new V(Math.sin(this.yaw),0,Math.cos(this.yaw)),score=q=>far(q)-3*q.pos.clone().sub(this.pos).setY(0).normalize().dot(a);e=fight.enemies.filter(q=>ok(q)&&far(q)<10&&Math.abs(q.pos.y-this.pos.y)<2.5).sort((p,q)=>score(p)-score(q))[0]}
  if(!e)return false
  const d=e.pos.clone().sub(this.pos).setY(0),gap=d.length();if(gap>.01)d.divideScalar(gap)
  this.prey=e;this.ready();this.flurried=((this.flurried??-1)+1)%moves.flurry.length;const c=moves.flurry[this.flurried];this.play(c);this.target=e;this.queued=null;this.comboTime=.5;this.combo=1;this.goal=Math.atan2(d.x,d.z);this.safe=Math.max(this.safe,.2)
  // Across to the next one in a single step, leaving yourself behind.
  if(gap>2.6*e.size)this.freeze(d.clone().multiplyScalar(gap-1.3*e.size),5)
  this.reach(Math.max(-.2,gap-1.3*e.size),d,0,.055);this.pierced=!e.rank.boss;this.perfect=false
  if(!e.rank.boss&&!e.duel)e.stun?.(.6);return true
 }
 // Somebody who fights you, further off than the blade reaches. With a stick and nobody pointed at, a duel looks after itself: he is the one you mean.
 lock(fight,aim){
  if(this.crouch||fight.hold)return null;let best=null,score=1e9;const a=aim.lengthSq()>.01?aim.clone().setY(0).normalize():new V(Math.sin(this.yaw),0,Math.cos(this.yaw)),loose=onPad()&&!(this.wish?.lengthSq()>0)
  for(const e of fight.hostile){if(!e.solid||e.fake||e.ally||Math.abs(e.pos.y-this.pos.y)>1.6)continue;const d=e.pos.clone().sub(this.pos).setY(0),far=d.length(),duel=this.worthy_?.(e);if(far>(duel?LUNGE.duel:LUNGE.man))continue
   const off=far>.01?d.normalize().angleTo(a):0;if(off>(duel&&loose?3.2:.95))continue;const s=far+off*1.6;if(s<score){score=s;best=e}}
  return best}
 strike(m,fight,aim){
  this.last_=m;this.ready();this.play(m);this.comboTime=m.length+.25;this.queued=null
  let {dir,target}=fight.aim(this,aim,m.far?m.far+1.2:m.heavy?(blade('Tsukikage')&&fight.dodged>0?8:5.5):m===moves.reed&&kept('chain')?8.6:m.pass||this.flow>0?5:3.4)
  if(!target&&(m.nth!==undefined||m===moves.riposte)){const e=this.lock(fight,aim);if(e){target=e;dir=e.pos.clone().sub(this.pos).setY(0).normalize()}}
  this.target=target
  this.goal=Math.atan2(dir.x,dir.z)
  const far=blade('Tsukikage')&&fight.dodged>0?2.5:0;if(m.heavy)fight.dodged=0
  const gap=target?target.pos.distanceTo(this.pos):0
  if(m.fall)this.reach(target?THREE.MathUtils.clamp(gap-1.35*target.size,-.2,has('High Stance')?4.2:2.8):.9,dir,0,.16)
  else if(m.far){const go=target?THREE.MathUtils.clamp(gap-1.3*target.size,-.2,m.far):2.6;if(go>1.4)this.freeze(dir.clone().multiplyScalar(go),4);this.lean=1;this.safe=Math.max(this.safe,.2);this.reach(go,dir,.02,.17)}
  else if(m.back){this.safe=Math.max(this.safe,.16);const end=this.pos.clone().addScaledVector(dir,-2.1);Fighter.world?.sweep(this.pos,end,.32);const go=end.sub(this.pos).setY(0);this.reach(go.length(),go.lengthSq()>1e-4?go.normalize():dir.clone().negate(),.05,.3)}
  else if(m.pass){const far=(m!==moves.draw&&has('Reed Cutter')?6:4.2)+(m===moves.reed&&kept('chain')?3.2:0),end=this.pos.clone().addScaledVector(dir,target?THREE.MathUtils.clamp(gap+1.8,3,far):far);Fighter.world?.sweep(this.pos,end,.32);const go=end.sub(this.pos).setY(0);this.freeze(go);this.lean=1;this.safe=Math.max(this.safe,.2);this.reach(go.length(),dir,0,.15)}
  else if(m.heavy)this.reach(target?THREE.MathUtils.clamp(gap+1.3,2.2,5.2+far):3.5+far,dir,0,.1)
  // Across to him in one leap, and what you leave behind shows where you came from.
  else if(target&&gap>3.4&&(m.nth!==undefined||m===moves.riposte)){const end=this.pos.clone().addScaledVector(dir,Math.min(LUNGE.go,gap-1.3*target.size));Fighter.world?.sweep(this.pos,end,.32);const go=end.sub(this.pos).setY(0),l=go.length();if(l>1.6)this.freeze(go,Math.round(l/1.3));this.lean=Math.max(this.lean||0,.7);this.reach(l,l>.01?go.normalize():dir,.02)}
  // near: a blow with the body has to touch him, the sword does not.
  else this.reach(target?THREE.MathUtils.clamp(gap-(m.near??1.3)*target.size,-.25,m.smash?2.6:this.flow>0?3.7:2):.55,dir)
  if(this.flow>0&&gap>3&&!m.pass)this.freeze(dir.clone().multiplyScalar(gap-1.3),4)
  if(m.spin)this.spun=this.goal
  this.pierced=this.perfect;this.perfect=false
  // How long you held the stance decides what the cut is worth.
  // (The stance's own cut, when it is ready, needs no gathering at all.)
  if(m.own){this.full=this.fresh_||this.gather>=1;if(m.fall)this.force=(this.full?has('High Stance')?2.6:2.1:.9+.6*this.gather)*(this.fresh_&&stance()==='sun'?1.2:1);if(this.full)this.pierced=true;this.gather=0;this.raised=0}
  // Ren copies these. His sword rewards mixing them.
  const name=m===moves.lunge?'lunge':m.fall?'stance':m.style||(m.pass?'low':0)||['down','rise','over'][m.nth]||'down';this.mixed=name===this.style.at(-1)?0:(this.mixed||0)+1;this.style=[...this.style.slice(-3),name]
  if(blade('Utsushi')&&this.mixed>=4){this.pierced=true;this.mixed=0}
 }
 press(fight,aim){if(fight.deathClick?.()||fight.deaf>0)return;this.pressed={t:0,aim};this.cut(fight,aim)}
 // Right button. A short tap still blocks, holding it raises the sword.
 poise(on,fight){
  if(this.fists){if(on)fight?.block();this.poised=false;return}
  if(on){this.poised=true;this.poisedAt=0;return}
  if(!this.poised||this.tearKey)return
  const tap=this.poisedAt<.18&&!this.move;this.poised=false;this.gather=0;if(tap){this.raised=0;fight?.block()}
 }
 release(){if(this.pressed)this.pressed.up=true;this.let=true}
 ready(){this.calmFor=0;this.loose_=false;if(!this.drawn)this.draw(true)}
 parry(yaw){this.ready();this.play(moves.block);this.goal=yaw;this.pressed=this.queued=null;this.guarded=0}
 // A rice ball between two blows: the free hand goes up once. You can walk and dash meanwhile, not cut and not block. done() when it is down; a hit on you stops it.
 bite(done){if(this.bite_>0||this.dead||this.grabbed||this.move&&this.move!==moves.block)return false;this.bite_=BITE;this.onBitten=done;return true}
 after(){
  this.habit?.()
  if(!(this.bite_>0)&&!(this.chew_>.01))return
  const at=this.bone.head.getWorldPosition(new V()),q=new Q().setFromAxisAngle(new V(0,1,0),this.yaw),z=this.size,k=smooth(Math.min(1,this.chew_||0)),to=at.clone().add(new V(.03,.0,.15).multiplyScalar(z).applyQuaternion(q)),hand=this.bone.handL.getWorldPosition(new V())
  this.arm('L',hand.lerp(to,k),new V(.7,-.5,.1).applyQuaternion(q));this.tip('head',.22*k)}
 hurt(from,amount=1){
  if(this.tearKey){this.tearKey=false;this.poised=false}
  this.gather=this.tear=0;this.row=0;this.crit=false;this.bite_=0;this.onBitten=null;this.hp-=amount;if(this.hp<.06)this.hp=0;this.safe=.7;this.healing=0;this.streak=0;this.pressed=this.queued=null
  const away=this.pos.clone().sub(from).setY(0).normalize();this.goal=Math.atan2(-away.x,-away.z)
  if(this.hp<=0){this.dead=true;this.play(moves.death);this.reach(.5,away,0,.3)}
  else{this.play(moves.hurt);this.reach(.45,away,0,.2)}
 }
 // How far this dash goes. Straight at him: out on his other side, or if he is too far for that, to a sword's length in front of him.
 dashFor(dir){
  const e=this.foe_?.();if(!e)return this.dashLength;const d=e.pos.clone().sub(this.pos).setY(0),far=d.length(),duel=this.worthy_?.(e)?0:1;if(far>STEP.near[duel])return this.dashLength
  const to=far>.01?d.divideScalar(far).dot(dir):1,more=has('Long Step')?STEP.more:0
  if(to>.86)return Math.min(this.dashLength,far<4?Math.max(3.2,far+STEP.past*e.size):far-STEP.before)
  return (to<-.4?STEP.back:STEP.side[duel])+more}
 dash(input){
  if(this.dead||this.move===moves.hurt||this.cooldown>0||this.stamina<breathOf()||this.move===moves.execute||this.locked)return false
  if(this.tearKey){this.tearKey=false;this.poised=false}
  this.gather=0;this.stamina-=breathOf();this.breath=tune.breath;this.grabbed=null;this.onDash?.();this.style=[...this.style.slice(-3),'dash'];this.twin=has('Twin Step')&&!this.twin;this.cooldown=this.twin?.08:tune.dashCooldown;this.safe=Math.max(this.safe,.24)
  if(input.lengthSq())this.dir.copy(input).normalize()
  else this.dir.set(Math.sin(this.yaw),0,Math.cos(this.yaw))
  this.goal=Math.atan2(this.dir.x,this.dir.z);this.pressed=this.queued=null
  const end=this.pos.clone().addScaledVector(this.dir,this.dashGo=this.dashFor(this.dir));Fighter.world?.sweep(this.pos,end,.32)
  // One copy for every step of the way: a dash that a wall or a big man cuts short leaves fewer, not a heap.
  const way=end.sub(this.pos);this.freeze(way,Math.max(2,Math.min(tune.ghosts,Math.round(way.length()/.8))))
  this.stop(.08)
  this.dashing=tune.dashTime;this.lean=1;this.dashedAt=0;this.dashFrom=this.pos.clone()
  return true
 }
 update(dt,input,sneak,time,wind,fight,aim){
  // A blow lights you up for a moment (bounty.js), and only for a moment.
  this.fx.flash.value*=Math.pow(.5,dt/.05)
  if(this.grabbed||this.locked)input=input.clone().set(0,0,0)
  this.wish=input.clone();if(this.wish.lengthSq())this.wish.normalize();this.dashedAt=(this.dashedAt??9)+dt;this.flow=(this.flow||0)-dt;if(this.comboTime<=0)this.walled=0
  this.guarded+=dt;this.stanceRest-=dt;this.reedRest-=dt;if(this.bite_>0&&(this.bite_-=dt)<=0){this.bite_=0;const f=this.onBitten;this.onBitten=null;f?.()}this.chew_=(this.chew_||0)+((this.bite_>0?1:0)-(this.chew_||0))*follow(.07,dt)
  this.crouch=sneak=sneak||!!this.tearKey;this.reedT-=dt;this.poisedAt=(this.poisedAt||0)+dt
  const up=this.inStance,slow=up&&this.crouch?this.tearing?.()||0:0;if(slow){this.ready();const was=this.tear;this.tear=Math.min(1,this.tear+dt/slow);if(was<1&&this.tear>=1){this.onTorn?.();this.tear=0;this.tearKey=false;this.poised=false;this.onRift(aim||new V(Math.sin(this.yaw),0,Math.cos(this.yaw)))}}else{this.tear=0;if(up){this.ready();if(this.raised>.6&&this.gather<1){this.gather=Math.min(1,this.gather+dt/this.poiseTime);if(this.gather>=1)this.onGathered?.()}}}
  this.raised=(this.raised||0)+((up?1:0)-(this.raised||0))*follow(up?.09:.07,dt)
  const moving=input.lengthSq()>0&&!this.dead,danger=fight.near(this.pos,9)
  this.cooldown-=dt;this.safe-=dt;this.comboTime-=dt;this.breath=(this.breath||0)-dt;if(this.breath<=0)this.stamina=Math.min(this.maxStamina,this.stamina+dt*(this.rest||1)*(armorHas('Possession')?1.2:1)/(this.bitter>0?tune.recover*2:tune.recover));this.bitter-=dt;this.hidden-=dt;this.gainAge=(this.gainAge||0)+dt
  // A yellow blow took the sword out of your hand: it comes back after a moment.
  if(this.disarmed>0){this.disarmed-=dt;this.sword.visible=false;if(this.disarmed<=0){this.disarmed=0;this.sword.visible=this.drawn}}
  if(this.gainAge>4)this.streak=0
  this.stillFor=this.speed<.1&&!this.move?(this.stillFor||0)+dt:0
  if(this.healing>0){this.healing-=dt;if(moving&&!has('Field Dressing'))this.healing=0;else if(this.healing<=0){this.hp=Math.min(this.maxHp,this.hp+1);this.onHealed?.()}}
  this.calmFor=danger?0:this.calmFor+dt
  if(danger&&!this.drawn&&!this.locked&&!this.noDraw)this.unsheathe()
  if(this.calmFor>1.5&&this.drawn&&!this.move)this.putAway()
  this.guard+=((this.drawn&&!this.loose_?1:0)-this.guard)*follow(.12,dt)
  this.walking=moving&&!sneak&&!this.move?this.walking+dt:0
  // A held click turns the opening of the light cut into a lunge.
  const p=this.pressed
  if(p){
   p.t+=dt
   if(p.up)this.pressed=null
   else if(p.t>tune.holdForLunge&&(this.move?.nth===1||this.move?.nth===2)){if(this.t<this.move.contact){this.play(moves.load);this.pressed=null;this.let=false}}
   else if(p.t>tune.holdForLunge&&this.move?.nth===0&&this.t<this.move.contact){this.combo=0;this.trail.list.length=0;this.play(moves.aim);this.pressed=null;this.let=false}
  }
  if(this.move===moves.aim){
   const {dir}=fight.aim(this,aim,5.5);this.goal=Math.atan2(dir.x,dir.z)
   if(this.t>.15+tune.lungeAim&&(this.let||this.t>.15+tune.lungeAimMax)){this.freeze(dir.clone().multiplyScalar(2.6),5);this.strike(moves.lunge,fight,aim)}
  }
  if(this.move===moves.load){
   const {dir}=fight.aim(this,aim,3.8);this.goal=Math.atan2(dir.x,dir.z)
   if(this.t>.3&&(this.let||this.t>1)){this.combo=0;this.strike(moves.breaker,fight,aim)}
  }
  if(this.queued){
   this.queued.life-=dt
   if(!this.move||(this.move.chain&&this.t>=this.move.chain)){const q=this.queued;this.queued=null;this.low=!!q.low;this.cut(fight,q.aim);this.low=false}
   else if(this.queued.life<=0)this.queued=null
  }
  if(this.move&&moving&&this.move.free&&this.t>this.move.free)this.stop(.2)
  if(this.move){
   this.speed=0;this.run*=1-follow(.1,dt);this.vel.set(0,0,0)
   const s=this.move.spin;this.look(dt,this.move===moves.aim||this.move===moves.load?.09:.035);this.tick(this.move.contact&&this.move.segments&&fight.quick_?dt*fight.quick_:dt)
   if(s&&(this.t<=s[0]||this.spun===undefined))this.spun=this.goal
   if(s&&this.move?.spin&&this.t>s[0]&&this.t<s[1]){const k=smooth((this.t-s[0])/(s[1]-s[0]));this.yaw=this.headYaw=wrap(this.spun+k*Math.PI*2)}else if(s&&this.t>=s[1]&&this.t<s[1]+dt*1.5)this.yaw=this.headYaw=this.spun
  }else{
   // Turning your back on them is running away: full speed again (Jonathan, 2026-12-22: "you cant run away").
   const from=danger&&moving&&!sneak&&fight.nearest(this.pos),ax=from?from.pos.x-this.pos.x:0,az=from?from.pos.z-this.pos.z:0,il=Math.hypot(input.x,input.z)||1
   this.away=from&&(input.x*ax+input.z*az)/il/(Math.hypot(ax,az)||1)<-.25?(this.away||0)+dt:0
   const t=this.tilt??1,run=danger&&!(this.away>.25)?tune.combatPace*Math.min(1,t/.7):this.load||this.hooded||t<.7?0:this.walking>tune.runAfter?1:0,pace=this.pace
   const gait=THREE.MathUtils.lerp(THREE.MathUtils.lerp(pace.walk,pace.run,this.run),pace.sneak*tune.crouch,this.sneak)
   this.open_=Math.max(0,Math.min(1,(this.open_||0)+(run===1&&!danger&&this.walking>tune.strideAfter&&!this.load?dt/tune.strideRise:-dt*3)))
   const w=Fighter.world?.map,hard=(this.brisk_||1)*(w&&!has('Mountain Lungs')&&(w.type(this.pos.x,this.pos.z)==='snow'&&w.road(this.pos.x,this.pos.z)<.3||this.pos.y<.1||w.ford?.(this.pos.x,this.pos.z))?.78:this.load?.8:this.spent?.68:1)
   const foe=!moving&&danger&&fight.nearest(this.pos)
   this.locomote(dt,{dir:moving?input.clone().normalize():this.dir,speed:moving?up?1.05:gait*hard*(t<.7?.55+.45*t/.7:1)*(1+(tune.stride-1)*this.open_):0,run:up?0:run,sneak:sneak?1:up?.35:0,rise:tune.runRise},
    up&&aim.lengthSq()>.05?Math.atan2(aim.x,aim.z):foe?Math.atan2(foe.pos.x-this.pos.x,foe.pos.z-this.pos.z):undefined,this.dashing>0?.02:.12)
  }
  let blink=0
  if(this.dashing>0){
   blink=Math.min(dt,this.dashing)/tune.dashTime*this.dashGo
   this.dashing-=dt;if(this.dashing<1e-5)this.dashing=0
   const was=this.pos.clone();this.pos.addScaledVector(this.dir,blink)
   Fighter.world?.sweep(was,this.pos,.32);blink=this.pos.clone().sub(was).setY(0).length()
  }
  this.lean*=1-follow(.16,dt)
  if(blink){
   this.pose(0)
   const d=this.dir.clone().multiplyScalar(blink),kick=this.dir.clone().multiplyScalar(.012)
   for(const c of this.cloths)c.shift(d,kick)
   this.scarf.calm=.35
  }
  this.animate(dt,wind,time)
  for(const g of this.ghosts){
   if(!g.mesh.visible)continue
   g.time+=dt
   for(let i=0;i<tune.ghosts;i++){
    const born=i/tune.ghosts*tune.dashTime
    // The oldest copy, farthest from the player, disappears first.
    g.age.array[i]=g.time<born||i>=g.count?9:(g.time-born)/(tune.ghostLife*(.62+.38*i/tune.ghosts))
   }
   g.age.needsUpdate=true;if(g.time>tune.ghostLife+.1)g.mesh.visible=false
  }
 }
 makeGhosts(){
  this.ghosts=[0,1,2].map(()=>{
   const age=new THREE.InstancedBufferAttribute(new Float32Array(tune.ghosts).fill(9),1)
   const mat=glyphs(new THREE.MeshBasicMaterial({color:'#3f484b',side:THREE.DoubleSide}),{cell:[.024,.04],gap:.1,
    vertexHead:'attribute float age;varying float vAge;varying vec3 vN,vP;',
    vertex:'vAge=age;vN=normal;vP=(instanceMatrix*vec4(position,1.)).xyz;',
    fragmentHead:'varying float vAge;varying vec3 vN,vP;',
    // Solid glyphs dissolve from the middle. The silhouette goes last.
    fragment:`float edge=1.-abs(dot(normalize(vN),normalize(cameraPosition-vP)));
     float t=clamp(vAge,0.,1.);
     if(vAge>=1.||(edge<.62&&pick<t*1.7)||(edge>=.62&&hash(id+3.)<(t-.6)*2.5))discard;
     outgoingLight*=(edge>.62?1.5:.5)*(1.-.45*t);`})
   const mesh=new THREE.InstancedMesh(new THREE.BufferGeometry(),mat,tune.ghosts)
   mesh.frustumCulled=false;mesh.visible=false;this.scene.add(mesh)
   return {mesh,age,delay:0,time:9}
  })
  this.nextGhost=0
 }
 // Freeze the current silhouette once, then repeat it along the dash.
 freeze(offset,count=tune.ghosts){
  this.finish()
  const parts=this.cloths.map(c=>{const g=c.geometry.clone();return g})
  const v=new V()
  for(const s of this.coats){
   const g=new THREE.BufferGeometry(),src=s.geometry,P=src.attributes.position,out=new Float32Array(P.count*3)
   for(let i=0;i<P.count;i++)s.getVertexPosition(i,v).applyMatrix4(s.matrixWorld).toArray(out,i*3)
   const keep=[],I=src.index
   for(let i=0;i<I.count;i+=3){const a=I.getX(i),y=P.getY(a);if(y>.9&&y<1.5&&Math.abs(P.getX(a))<.36)keep.push(a,I.getX(i+1),I.getX(i+2))}
   const uv=new Float32Array(P.count*2);for(let i=0;i<P.count;i++)uv.set([P.getX(i),P.getY(i)],i*2)
   g.setAttribute('position',new THREE.BufferAttribute(out,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(keep);g.computeVertexNormals()
   parts.push(g)
  }
  for(const m of [this.hat,this.hat.children[0]]){m.updateWorldMatrix(true,false);parts.push(m.geometry.clone().applyMatrix4(m.matrixWorld))}
  const ghost=this.ghosts[this.nextGhost++%3],{mesh,age}=ghost
  mesh.geometry.dispose();mesh.geometry=mergeGeometries(parts);mesh.geometry.setAttribute('age',age)
  const M=new THREE.Matrix4()
  for(let i=0;i<tune.ghosts;i++)mesh.setMatrixAt(i,M.makeTranslation(v.copy(offset).multiplyScalar(i/count)))
  mesh.instanceMatrix.needsUpdate=true;mesh.visible=true;ghost.time=0;ghost.count=count
 }
}
