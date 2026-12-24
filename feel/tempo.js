// How a boss breathes, after the duels Jonathan loves (Ghost of Tsushima, studied 2026-12-23: scratch notes in plan/duels.md).
// 1. He keeps his distance, takes a guard and holds it. The guard says what is coming (GUARD below).
// 2. He crosses the gap in one leap and strikes in quick strings.
// 3. When the strings are done he is off balance for a moment, on his feet, and then he is four metres away again.
// He never sits and never waits to be hit. Nothing is drawn on the ground: watch his body, then the light on the steel.
import {parried,hop,blows} from './enemy.js'
import {pose} from './stances.js'
import {back,feet} from './schools.js'
import {EARLY,ease} from './early.js'
const rnd=(a,b)=>a+(b-a)*Math.random(),BACK=4.3
// What each guard promises. high: a red blow is in it (dash). point: a blue one (block late). tail and side: ordinary cuts (block).
export const guardOf=list=>{const b=list.find(b=>b.red&&!b.parry)||list.find(b=>b.parry);return !b?(list.length>2?'side':'tail'):b.parry?'point':'high'}
// haste: how fast his tells run. strings: how many per rush. tired: the opening after them, in seconds. hold: how long he keeps his guard.
// bite: what your cut is worth while his guard is up. rows: how many such cuts in a row before he takes one on the blade and answers.
// turns: how many he takes on the blade like that before one lands again. He always lets go of it when he strikes himself (Jonathan, 2026-12-24: "let the samurai block some more
// of the attacks … so you have to block more and not just spam until dead"): so cut once, then watch him, block or dash, and cut again.
// firm: a block does not end his string. He comes on with the next blow of it, and only the last one leaves him open (duel.js). Without it one good block was the end of every attack.
export function tempo(e,fight,{haste=1.2,strings=[2,3],tired=.8,rest=[.05,.22],hold=[.45,1.15],bite=.5,rows=3,turns=1,firm=false}={}){
 const P=fight.player,pick=()=>Math.round(rnd(...strings)),far=()=>Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z),away=()=>e.pos.clone().sub(P.pos).setY(0).normalize()
 let left=pick(),fresh=true,was=false,puff=0,g=null,row=0,rowAt=-9,clock=0
 // Another stance has another breath (senders.js).
 e.retune=o=>{({haste,strings,tired,hold}={haste,strings,tired,hold,...o});e.haste=haste}
 e.haste=haste;e.eager=true;e.upright=true;e.firm_=firm;e.ring=2.2;e.rank={...e.rank,rest,near:Math.max(e.rank.near||0,9)}
 e.form=(dt,up,mv)=>pose(e,dt,up,mv,e.stand_||'none')
 const deflected=e.deflected.bind(e),update=e.update.bind(e),stun=e.stun.bind(e),struck=e.struck,choose=e.choose?.bind(e)
 // long: his guard is broken (duel.js) or something holds him (the Rift). Everything else is only a stagger.
 e.stun=(t=1,long)=>{g=null;e.stand_=null;stun(long||t>=2.2?Math.max(1.5,t*.8):Math.max(.6,Math.min(1.1,t*.65)))}
 e.deflected=from=>{
  if(e.pattern&&e.beat<e.pattern.length-1)return deflected(from)
  // In the middle of it all a block only knocks his blade aside.
  if(left>1&&!e.pattern?.[e.beat]?.stick){e.pattern=null;e.rate=1;e.play(parried);e.reach(.3,e.pos.clone().sub(from).setY(0).normalize(),0,.12);e.wait=.05;return false}
  const r=deflected(from);e.rate=1.15/Math.max(.7,tired);return r
 }
 // Your sword always counts (Jonathan, 2026-12-23: "i cant hit him only block him"). Against his guard it bites less, and he does not stand there for long.
 e.struck=function(d,from,o={}){
  if(!this.aware||this.kneels||this.dead!==undefined||this.opened||this.stalking||this.away_||this.lift>.3||o.lethal||o.counter||o.pierce)return struck.call(this,d,from,o)
  if(clock-rowAt>1.6)row=0;rowAt=clock
  if(++row>rows){if(row>=rows+turns)row=0;let r;this.turn_=true;try{r=struck.call(this,d,from,o)}finally{this.turn_=false}if(!this.attacking&&!this.pattern&&!(this.counter_>0)){this.counter_=.24;this.counterBig_=false}return r}
  this.grazed_=bite<.5;const r=struck.call(this,d*bite,from,{...o,pierce:true});if(r==='hit')this.strain?.(.03);return r
 }
 // He decides first, then shows it. e.choose may also send him away (vanish.js, steps.js): then there is nothing to show.
 e.choose=(p,f)=>{
  let list=null;const begin=e.begin;e.begin=l=>{list=l??e.rank.patterns[Math.random()*e.rank.patterns.length|0]};try{choose?choose(p,f):e.begin()}finally{e.begin=begin}
  if(!list||e.away_||e.stalking)return
  // Straight out of the clash he does not take a guard first (bounty.js).
  if(e.hot_||!fresh&&far()<4.2){const h=e.hot_;e.hot_=fresh=false;if(h)e.cross_=far()>2.4;return e.begin(list)}
  fresh=false;g={t:0,list,guard:guardOf(list),hold:rnd(...hold)*(1+EARLY.hold*ease(e)),ph:e.phase_}
  if(far()<3.3){e.stand_=null;back(e,away(),far(),hop)}
 }
 // His own feet while he holds it.
 e.pace_=dt=>g?feet(e,dt,g,P):undefined
 Object.defineProperty(e,'gathering',{get:()=>!!g})
 e.update=(dt,...a)=>{
  clock+=dt
  // On his knees he is no longer in a fight (mercy.js).
  if(e.kneels){g=null;e.stand_=null;e.counter_=0;was=false;return update(dt,...a)}
  if(g){e.wait=Math.max(e.wait,.4)
   if(!e.aware||P.dead||e.dead!==undefined||e.opened||e.away_||e.stalking||e.pattern||e.phase_!==g.ph||P.hidden>0){g=null;e.stand_=null}
   else if(!e.move){
    if(far()<2.6&&g.t>.15)g.t=g.hold // You walk into him: he does not wait for you.
    e.stand_=e.school?.[g.guard]||g.guard;e.ring=BACK;g.t+=dt
    // (Ayame finishes her turn first.)
    if(g.t>=g.hold&&!(Math.abs(e.twirl_||0)>.3&&Math.abs(e.twirl_)<Math.PI*2-.3)){const l=g.list;g=null;e.stand_=null;e.ring=2.2;e.cross_=far()>2.4;e.begin(l)}
   }
  }else if(!e.move)e.ring=2.2
  update(dt,...a);if(e.dead!==undefined)return
  // Sōen's sword stays in its sheath until the moment it cuts.
  if(e.school?.sheath&&e.aware){const hid=!!g||e.attacking&&e.beat===0&&e.left>.17;e.sword.visible=!hid;for(const m of e.hilt)m.visible=hid}
  // Scenes take him out of the fight. Nothing here touches him then.
  if(!e.aware||e.sig_){was=false;return}
  const now=!!e.pattern||e.attacking;if(!now)e.cross_=false;else if(!was)row=0
  // His answer to a cut he took on the blade is not one of the strings he came for.
  const answer=was&&!now&&e.answering_;if(!now)e.answering_=false
  if(was&&!now&&!(answer&&!e.opened)&&(e.opened||--left<=0)){if(!e.opened&&!e.move)e.stun(tired*(1+EARLY.hold*ease(e))/.65);left=pick();fresh=true;e.wait=rnd(.05,.25)}
  was=now
  // His answer to a cut he turned aside (duel.js has its own).
  if(!e.duel&&e.counter_>0&&(e.counter_-=dt)<=0&&!e.pattern&&!e.attacking&&!e.away_&&!P.dead){e.counter_=0;g=null;e.stand_=null;e.answering_=true;e.begin(e.answers_?[blows.cutA(.5,{next:.22}),blows.cutB(.44)]:[blows.cutA(.5)])}
  // You can see him breathe.
  if(e.opened){if((puff-=dt)<=0){puff=.42;const h=e.bone.head.getWorldPosition(e.pos.clone());h.x+=Math.sin(e.yaw)*.2;h.z+=Math.cos(e.yaw)*.2;fight.effects.burst(h,{count:7,color:'#b9c2c4',speed:.7,up:.25,fall:-.25,life:.75,size:.09})}}else puff=.25
 }
 return e
}
