// A duel is a test of reading him. Every Sin and the First Shogun fight this way.
// No light, or blue light: block it while the mark over him is bright (fair.js says how long). It costs nothing then, and his posture takes the blow.
//  In the last part of that it is a perfect parry: time slows and his guard breaks for a breath. Blocking earlier only turns the blade and costs you breath.
// Red (the light on his steel, and a red mark with the dash key): you cannot block it. Dash.
// Dash in the last moment and he loses posture too.
// Posture is the pale bar under his health. When it is full he is broken and wide open.
// Open is not free: while he is open he still turns some cuts aside (guardRate, higher for later Sins) and half the time answers with a quick cut.
//  Cutting again straight after he turned one aside (mashing) brings the answer at once, and harder. A posture break opens him for real: nothing is turned aside then.
// At two thirds and one third of his health he steps back and gathers himself: that is the time to bind a wound. Then he fights harder.
import * as THREE from 'three'
import {Enemy,parried,blows} from './enemy.js'
import {moves} from './player.js'
import {stanceMul} from './stances.js'
export const PERFECT=.34
const V=THREE.Vector3
// segs: his guard is drawn as this many segments (game.js, under his bar). A full segment stays broken: only the one he is filling drains.
// allow: while he is open (not broken) he takes this many cuts, then turns the next aside and answers with one quick cut. Always the same,
//  so it can be learned (Jonathan: "its just random shit happening"). Leave it out for the old chance (guardRate) - Masanori keeps that.
export function duel(e,fight,{phases=true,onPhase=null,lines=[],segs=4,allow,opening=true}={}){
 const P=fight.player
 e.duel=true;e.posture=0;e.phase_=1;e.segs=segs;e.allow=allow;let calm=0,began=!opening,each=0,word=0,back=null
 const at=()=>e.pos.clone().setY(e.pos.y+.1)
 // Posture fills from your good answers and drains when you give him time.
 e.strain=(k)=>{
  if(e.dead!==undefined)return
  e.posture=Math.min(1,e.posture+k);calm=0
  if(e.posture>=1){e.posture=0;e.freeT_=3;e.pattern=null;fight.onBroken?.(e);fight.effects.burst(fight.chest(e),{count:46,color:'#f3eedb',speed:4.5,life:.6});fight.slow=Math.max(fight.slow,.4);e.stun(2.6,true);e.broke_=true}
 }
 // The three parts of the fight, counted from the health he has now (after the clash that opens it, bounty.js).
 e.parts=()=>{const h=e.hp,p=e.phase_;e.marks_=[p<2?h*2/3:1e9,p<2?h/3:p<3?h/2:1e9]}
 // A blow he blocks still wears on him.
 e.clock_=0;e.guards_=0;e.cutsIn_=0
 const struck=e.struck;e.struck=function(...a){
  const o=a[2]||{}
  if(this.aware&&!this.kneels&&this.dead===undefined&&this.opened&&!(this.freeT_>0)&&!o.lethal&&!o.counter&&(this.guardRate||0)>0){
   const mash=this.clock_-(this.guardAt_??-9)<.6;this.cutsIn_++;this.openCuts_=(this.openCuts_||0)+1
   const turn=this.allow!==undefined?this.openCuts_>this.allow:Math.random()<this.guardRate
   if(mash||turn){this.guards_++;this.guardAt_=this.clock_;this.stop?.(.05);this.counter_=mash?.05:this.allow!==undefined?.22:Math.random()<.5?.28:0;this.counterBig_=mash;fight.effects.burst(fight.chest(this),{count:24,color:'#f3eedb',speed:5,life:.3});fight.shake=Math.max(fight.shake,.06)}
  }
  const r=struck.apply(this,a);if(r==='blocked'&&this.aware&&this.dead===undefined)this.strain?.(.035);return r}
 // Turned aside: mid-string it only knocks his blade away; the last blow of a string, parried perfectly, opens him (tempo.js).
 // A perfect parry in the middle of a string still breaks it for a breath.
 const deflected=e.deflected;e.deflected=function(from){
  if(this.firm_&&this.pattern&&this.beat<this.pattern.length-1)return deflected.call(this,from)
  if(!fight.perfect_){this.pattern=null;this.rate=1;this.play(parried);this.reach(.3,this.pos.clone().sub(from).setY(0).normalize(),0,.12);this.wait=.05;return false}
  if(this.pattern&&this.beat<this.pattern.length-1){Enemy.prototype.stun.call(this,.9);this.reach(.45,this.pos.clone().sub(from).setY(0).normalize(),0,.15);return true}
  return deflected.call(this,from)
 }
 // A body: you cannot walk into him, before the duel or during it. A dash through him or a finishing blow still passes.
 const body=()=>{
  if(e.dead!==undefined||P.dead||P.move?.pass||P.move===moves.execute||e.lift>.8||e.unseen_)return
  const r=e.body??1.25,dx=P.pos.x-e.pos.x,dz=P.pos.z-e.pos.z,d=Math.hypot(dx,dz)
  if(d<r){if(d>1e-3){const k=(r-d)/d;P.pos.x+=dx*k;P.pos.z+=dz*k}else P.pos.z+=r}
 }
 const ring=dt=>{
  const A=e.arena;if(!A||P.dead||e.dead!==undefined)return
  for(const q of [P,e]){const dx=q.pos.x-A.x,dz=q.pos.z-A.z,d=Math.hypot(dx,dz);if(d>A.r){const k=Math.max(Math.min(1,dt*8)*(d-A.r),d-A.r-.4)/d;q.pos.x-=dx*k;q.pos.z-=dz*k}}
 }
 const update=e.update.bind(e)
 e.update=(dt,...a)=>{
  update(dt,...a);if(e.kneels||e.dying_){e.counter_=0;return}
  body();if(e.dead!==undefined||!e.aware)return
  e.clock_+=dt;if(e.freeT_>0)e.freeT_-=dt;if(!e.opened)e.openCuts_=0
  // His answer to a cut he turned aside: one quick blue cut, parryable.
  if(e.counter_>0&&(e.counter_-=dt)<=0&&!e.pattern&&!e.attacking&&!P.dead){e.counter_=0;e.wait=0;e.answering_=true;const w=(e.counterBig_?.42:.5);e.begin(e.counterBig_?[blows.cutB(w,{big:true})]:e.answers_?[blows.cutA(w,{next:.22}),blows.cutB(.44)]:[blows.cutA(w)])}
  // The standoff: the world goes quiet, you face each other, and nobody else is part of it.
  if(!began&&e.met_)began=true
  if(!began){began=true;P.rooted=true;e.stop?.(.3);e.pattern=null;e.wait=Math.max(e.wait,2);const d=e.pos.clone().sub(P.pos);P.goal=Math.atan2(d.x,d.z)
   // Too close to read him: he steps back until there are four or five metres of open ground between you.
   const gap=Math.hypot(d.x,d.z);if(gap<4){const away=d.setY(0).lengthSq()<1e-4?new V(0,0,1):d.setY(0).normalize();back={dir:away,left:4.5-gap,v:(4.5-gap)/.5}}
   // The ring: an invisible edge nine metres out. Whoever reaches it is eased back in (stories.js puts the centre on open ground).
   if(!e.arena){const m=e.pos.clone().add(P.pos).multiplyScalar(.5);e.arena={x:m.x,z:m.z,r:9}}
   fight.soon=[...(fight.soon||[]),{t:1.3,f:()=>{P.rooted=false}}]}
  if(back){const k=Math.min(back.left,back.v*dt);e.pos.addScaledVector(back.dir,k);back.left-=k;if(back.left<1e-4)back=null}
  if(opening&&!e.ringless_)ring(dt) // practice (sparring.js): you may walk away from it
  if(opening&&(each-=dt)<=0){each=.5;for(const o of fight.alive)if(o.holds){if(o!==e&&o.aware){o.pattern=null;o.wait=Math.max(o.wait,1.2)}}else if(o!==e&&!o.rank.boss&&!o.foe&&!(o.fleeing>0)&&o.pos.distanceTo(e.pos)<40){o.pattern=null;o.stop?.(.1);o.aware=true;o.fleeing=99;o.ran=true}}
  calm+=dt;if(calm>2.5)e.posture=Math.max(Math.floor(e.posture*e.segs+1e-6)/e.segs,e.posture-dt*.06)
  if(!phases)return
  const q=e.hp/e.max,M=e.marks_,ph=M?(e.hp>M[0]+1e-6?1:e.hp>M[1]+1e-6?2:3):q>2/3+1e-6?1:q>1/3+1e-6?2:3
  if(ph>e.phase_&&!e.wounded_){
   e.phase_=ph;e.posture=0;e.pattern=null;e.stop?.(.15)
   // He steps back and gathers himself. He does not come for you while he does.
   const away=e.pos.clone().sub(P.pos).setY(0);if(away.lengthSq()<1e-4)away.set(0,0,1);away.normalize();if(!e.planted_)back={dir:away,left:2.4,v:2.4/.45}
   e.wait=Math.max(e.wait,1.6);fight.effects.puff(at(),e.trail?.mesh.material.color.getStyle()||'#ffffff',4.5,46)
   // With something to say the picture goes to him (duelfeel.js). With nothing to say it is his eyes (glare.js), and the fight goes on.
   const l=lines[ph-2];fight.onPart?.(e,l);const t=l||!fight.onPart?fight.between?.(e,l)||0:0;if(t)e.wait=Math.max(e.wait,t+.35);if(l)t?fight.later(.55,()=>{if(e.dead===undefined)e.word?.(l)}):e.word?.(l)
   onPhase?.(ph)
  }
 }
 return e
}
// The mark over him for what is coming: F (blue) when it can be parried, the dash key (red) when it cannot.
export function asks(e,fight){
 const b=e.blow
 if(!e.attacking||!b)return undefined
 if(b.red&&!b.parry&&!b.summon)return {key:'Space',red:true,due:e.left<(e.redLead||.5)}
 if(!b.ranged&&!b.summon&&!b.spin&&!b.parry)return {key:'F',due:e.left<=(e.perfectWin||PERFECT)*stanceMul('perfect')+.04}
 return undefined
}
export {V}
