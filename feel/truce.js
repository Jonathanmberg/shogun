// Nobody touches you while you decide about a man on his knees, and nobody touches you while you put an end to somebody
// (Jonathan, 2026-12-23: "make sure they stop when this is on", "while youre doing execution. no one can hurt you").
// Everybody else stops where he is, blade up, and watches. When it is over they need a breath before they come at you again.
import {moves} from './player.js'
export const TRUCE={
 breath:1,    // seconds after it before the first of them may strike
 spread:1,    // and up to this much more for each of the others
 after:.6,    // nothing reaches you for this long once it is over
 stray:.7,    // the choice has just come up: the cut you were already making is not one
 loud:3.5}    // cut at somebody else instead, and they fight on. This long without a cut of yours, and it is quiet again
export function truces(land){
 const {fight,player:P}=land
 let on=false,asked=0,loud=0,last=null,lastT=0
 // The one it happens to, and whoever is no danger anyway.
 const out=e=>e.dead!==undefined||e.kneels||e.staged_||e.held_by||e.paired_||e.dying_||e.fleeing>0||!e.aware&&!e.foe||fight.doomed===e&&P.move===moves.execute
 const others=()=>[...fight.enemies,...fight.allies].filter(e=>!out(e))
 const begin=()=>{
  P.pressed=P.queued=null;if(P.move===moves.aim||P.move===moves.load)P.stop(.2)
  fight.clash=null;if(P.grabbed){const g=P.grabbed.e;P.grabbed=null;g?.stop?.(.2)}
  for(const e of fight.enemies)e.hpWas_=undefined}
 const still=e=>{if(e.attacking)e.stop?.(.28);e.pattern=null;e.delay=0;e.wait=Math.max(e.wait||0,TRUCE.breath+(e.late_??=Math.random())*TRUCE.spread)}
 const wake=()=>{on=false;asked=0;loud=TRUCE.loud;fight.cooldown=Math.min(fight.cooldown,.2);for(const e of others())if(!e.rank.boss)e.wait=.15+Math.random()*.6}
 const mine=e=>!!e&&e.dead===undefined&&!e.kneels&&!e.ally&&e.aware
 const update=dt=>{
  fight.deaf=Math.max(0,(fight.deaf||0)-dt)
  const m=P.move,cut=!!m&&m.contact!==undefined&&m!==moves.execute,fresh=cut&&(m!==last||P.t<lastT);last=m;lastT=P.t
  const scene=!P.dead&&!!(land.knees?.busy||m===moves.execute||land.lastcut?.on),q=!P.dead&&!scene&&land.mercy?.asks()||null
  // A man is on his knees and you cut at somebody else: that is an answer too.
  if(fresh&&!scene&&mine(P.target)&&!(q&&asked<TRUCE.stray)&&fight.alive.some(e=>e.kneels)){if(on)wake();else loud=TRUCE.loud}
  else if(loud>0)loud=cut?TRUCE.loud:loud-dt
  const want=scene||!!q&&!(loud>0)
  if(want&&!on){begin();on=true;asked=0;if(!scene)fight.deaf=TRUCE.stray}
  else if(!want&&on){on=false;P.safe=Math.max(P.safe||0,TRUCE.after)}
  fight.truce=on;if(!on)return
  asked=scene?0:asked+dt;P.safe=Math.max(P.safe||0,.25)
  let hit=false
  for(const e of others()){still(e);if(!scene&&e.hpWas_!==undefined&&e.hp<e.hpWas_-.3)hit=true;e.hpWas_=e.hp}
  if(hit){wake();fight.truce=false}
 }
 land.truce={update,get on(){return on},get loud(){return loud>0},
  // The key of an answer pressed in the middle of the fight: first it gets quiet, and the choice comes up.
  mend(){if(!(loud>0))return false;loud=0;return true}}
}
