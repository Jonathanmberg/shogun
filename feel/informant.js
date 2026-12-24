// Making a soldier talk (Jonathan, 2026-12-24: "it should be a mission to free a town, so that you interrogate after the village is free").
// It works once his town is free and as long as the next Sin has to be found (missions.js nextSin). In the first round it is one step after the others.
// The blow that should kill the next soldier puts him on his knees instead, the way a captain goes down (mercy.js). Q kills him. T makes him
// talk, and he always tells: the Sin is on the map from then on, his name in the task. Then he runs.
import * as THREE from 'three'
import {state,save,changed,now} from './state.js'
import {moves} from './player.js'
import {nextSin} from './missions.js'
import {sins} from './sins.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const ASK={seconds:20,grace:.7,near:9}
// What is wrong with a captain, in the words the map shows. It is true when you get there.
export const WEAK={wound:'an old wound',nerve:'loses his nerve',alone:'his men hate him'}
export function informants(land){
 const {fight,hud,player:P,effects:fx,map}=land,marks=()=>state.told||=[]
 const human=e=>!!e.owner_&&!e.fake&&!e.ally&&!e.rival&&!e.bounty&&!e.siege_&&!e.cursed_&&!['boss','captain','elite','ghost','spirit','shade','wet','jerks','echoes','wails','thief'].some(k=>e.rank[k])
 const spawn=fight.spawn;fight.spawn=function(...a){const e=spawn.apply(this,a);if(!e.rank.captain&&!e.rank.boss)arm(e);return e}
 const arm=e=>{
  const die=e.die;e.die=function(...a){
   // An execution, a silent kill or a string through several men leaves nobody to ask.
   if(!nextSin()||this.final||this.kneels||this.swallowed||this.asked_told||!human(this)||!this.aware||land.quiet||land.apart||land.staged||P.dead||fight.doomed===this&&P.move===moves.execute||P.move?.silent||land.multi?.on||flat(this.pos,P.pos)>ASK.near
    ||fight.alive.some(o=>o!==this&&o.kneels)||!(this.news_=news()))return die.apply(this,a)
   this.hp=.5;this.kneels=true;this.tells=true;this.kneelFor=ASK.seconds;this.grace=ASK.grace;this.pattern=null;this.rate=1;this.mode='';this.fx.flash.value=.6;land.knees.fall(this)}
 // Q on him while a Sin has to be found: his knees first, like a captain (fight.js execute).
  e.spares_=()=>!!nextSin()&&human(e)&&e.dead===undefined&&!e.kneels&&!e.final&&!e.asked_told&&e.aware&&!land.quiet&&!land.apart&&!land.staged&&!P.dead&&!fight.alive.some(o=>o!==e&&o.kneels)
  // On his knees he is yours to decide about (Q or T): a blow never takes the choice away.
  const struck=e.struck;e.struck=function(d,from,o={}){if(!this.tells||!this.kneels)return struck.call(this,d,from,o);return 'passed'}
  const up=e.update;e.update=function(dt,...a){if(this.tells&&this.kneels&&this.dead===undefined){this.wait=9;this.grace-=dt;if(this.move!==land.knees.still)this.play(land.knees.still)
    if(!this.talking&&!land.knees.busy&&((fight.hostile.some(o=>flat(o.pos,P.pos)<14)?this.kneelFor:this.kneelFor-=dt)<=0||flat(P.pos,this.pos)>30)){
     // Nobody asked him anything: he gets up and runs, and the next one goes down.
     this.kneels=false;this.rising=true;land.knees.flee(this,()=>run(this))}}
   if(this.rising)this.wait=9;up.call(this,dt,...a)}
 }
 const run=e=>{e.kneels=e.rising=e.talking=false;e.asked_told=true;e.draw(false);e.aware=true;e.fleeing=1;e.routed=.01}
 const nearest=()=>{const e=land.mercy.nearest();return e?.tells?e:null}
 // T: he talks, and then he is gone.
 const ask=()=>{const e=nearest();if(!e||P.move)return !!e
  e.news_=news()||e.news_;e.talking=true;const m=e.news_;land.knees.talk(e,{at:m,told:()=>tell(e),done:()=>run(e)});return true}
 // ---- what he knows ----
 const news=()=>{const due=nextSin(),s=due&&sins.find(s=>s.sin===due);return s?{id:'sin:'+due,x:s.at[0],z:s.at[1],kind:'sin',sin:due,text:s.name}:null}
 const tell=e=>{const m=e.news_;land.dread?.add(1.5,'told');if(!m)return null;state.flags['named:'+m.sin]=true;sfx.play('skill',{volume:.4});land.lastGoal=null;changed();save();return m}
 land.systems.push(()=>{
  // A mark goes once you have been there.
  const l=marks(),i=l.findIndex(m=>m.kind==='verse'?state.found.includes(m.site):Math.hypot(m.x-P.pos.x,m.z-P.pos.z)<(m.kind==='captain'?0:14)||m.kind==='captain'&&state.flags['clear:'+(gid(m.id))]>now()-2);if(i>=0){l.splice(i,1);changed()}})
 const gid=id=>[...land.encounters.camps,...(land.uprisings?.camps||[]).map(w=>w.cp)].find(c=>c.id===id)?.gid
 // What he said about that captain holds.
 land.weakness=(cp,men)=>{const m=marks().find(m=>m.id===cp.id&&m.kind==='captain'),cap=men.find(e=>e.rank.captain);if(!m||!cap)return
  if(m.weak==='wound')cap.hp=cap.hp*.6;else if(m.weak==='nerve'){const up_=cap.update;cap.update=function(dt,...a){if(!this.broke_&&this.dead===undefined&&!this.kneels&&this.hp<this.max*.5){this.broke_=true;this.die()}up_.call(this,dt,...a)}}
  else for(const e of men)if(e!==cap){const al=e.update;e.update=function(dt,...a){if(!this.left_&&this.aware&&this.dead===undefined){this.left_=true;if(Math.random()<.7)land.dread?.run(this)}al.call(this,dt,...a)}}}
 land.informants={ask,nearest,tell,news,marks,
  draw(g,chart){for(const m of marks()){const [x,y]=chart.screen(m.x,m.z);if(m.kind==='verse'){g.save();g.globalAlpha=.8;g.strokeStyle='#d8b25a';g.lineWidth=2;g.setLineDash([3,7]);g.beginPath();g.arc(x,y,m.r*chart.view.k,0,7);g.stroke();g.restore();continue}g.globalAlpha=.95;g.strokeStyle=g.fillStyle=m.kind==='captain'?'#ff9a5a':'#bfe6f2';g.lineWidth=1.5;g.beginPath();if(m.kind==='captain'){g.moveTo(x-4,y+7);g.lineTo(x-4,y-8);g.lineTo(x+6,y-5);g.lineTo(x-4,y-1);g.stroke();g.fill()}else{g.arc(x,y,6,0,7);g.stroke();g.beginPath();g.arc(x,y,1.8,0,7);g.fill()}}g.globalAlpha=1},
  under(chart,p){const m=marks().find(m=>{const s=chart.screen(m.x,m.z);return Math.hypot(s[0]-p[0],s[1]-p[1])<(m.kind==='verse'?m.r*chart.view.k:14)});return m?{text:m.text,color:{captain:'#ff9a5a',verse:'#d8b25a'}[m.kind]||'#bfe6f2',at:[m.x,m.z]}:null}}
}
