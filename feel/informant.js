// Some ordinary soldiers know something. The blow that should kill one of them puts him on his knees instead, the way a captain
// goes down (mercy.js). Q kills him. T makes him talk: where a captain sits and what is wrong with him, or a place nobody told
// you about, goes on the map. Then he runs. Only a few of them know anything, and only one
// chance every ten minutes of play, kept in the save, so it cannot be farmed (Jonathan, 2026-12-22).
// While a Sin has to be found, every soldier can be made to talk, one at a time, with no waiting (Jonathan, same day).
import * as THREE from 'three'
import {state,save,changed} from './state.js'
import {moves} from './player.js'
import {now} from './state.js'
import {landAt,turn,ISLES} from './territories.js'
import {LETTERS,knows,placeOf} from './letters.js'
import {nextSin} from './missions.js'
import {sins} from './sins.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),pick=a=>a[Math.floor(Math.random()*a.length)]
export const ASK={chance:.3,more:.2,apart:600,again:120,due:90,seconds:20,grace:.7}
// What is wrong with a captain, in the words the map shows. It is true when you get there.
export const WEAK={wound:'an old wound',nerve:'loses his nerve',alone:'his men hate him'}
export function informants(land){
 const {fight,hud,player:P,effects:fx,map}=land,marks=()=>state.told||=[];const soon=()=>(state.played||0)-(state.askedAt??-1e9)<(nextSin()?ASK.due:ASK.apart)
 const human=e=>!!e.owner_&&!e.fake&&!e.ally&&!e.rival&&!e.bounty&&!e.siege_&&!e.cursed_&&!['boss','captain','elite','ghost','spirit','shade','wet','jerks','echoes','wails'].some(k=>e.rank[k])
 const spawn=fight.spawn;fight.spawn=function(...a){const e=spawn.apply(this,a);if(!e.rank.captain&&!e.rank.boss)arm(e);return e}
 // The longer nobody has talked, the likelier the next one does.
 let missed=0;const due=()=>!!nextSin()
 const arm=e=>{
  const die=e.die;e.die=function(...a){
   // An execution, a silent kill or a string through several men leaves nobody to ask.
   if(this.final||this.kneels||this.swallowed||this.asked_told||!human(this)||!this.aware||this.fleeing>0&&!due()||land.quiet||land.staged||P.dead||fight.doomed===this&&P.move===moves.execute||P.move?.silent||land.multi?.on||flat(this.pos,P.pos)>(due()?9:6)
    ||!due()&&(soon()||Math.random()>=(land.askRoll_??ASK.chance+ASK.more*missed++))||due()&&fight.alive.some(o=>o!==this&&o.kneels)||!(this.news_=news()))return die.apply(this,a)
   missed=0;state.askedAt=state.played||0;this.hp=.5;this.kneels=true;this.tells=true;this.kneelFor=ASK.seconds;this.grace=ASK.grace;this.pattern=null;this.rate=1;this.mode='';this.fx.flash.value=.6;land.knees.fall(this)}
  // Q on him while a Sin has to be found: his knees first, like a captain (fight.js execute).
  e.spares_=()=>due()&&human(e)&&e.dead===undefined&&!e.kneels&&!e.final&&!e.asked_told&&e.aware&&!land.quiet&&!land.staged&&!P.dead&&!fight.alive.some(o=>o!==e&&o.kneels)
  // On his knees he is yours to decide about (Q or T): a blow never takes the choice away.
  const struck=e.struck;e.struck=function(d,from,o={}){if(!this.tells||!this.kneels)return struck.call(this,d,from,o);return 'passed'}
  const up=e.update;e.update=function(dt,...a){if(this.tells&&this.kneels&&this.dead===undefined){this.wait=9;this.grace-=dt;if(this.move!==land.knees.still)this.play(land.knees.still)
    if(!this.talking&&!land.knees.busy&&((fight.hostile.some(o=>flat(o.pos,P.pos)<14)?this.kneelFor:this.kneelFor-=dt)<=0||flat(P.pos,this.pos)>30)){
     // Nobody asked him anything: the next chance comes in two minutes, not ten.
     state.askedAt=(state.played||0)-ASK.apart+ASK.again;this.kneels=false;this.rising=true;land.knees.flee(this,()=>run(this))}}
   if(this.rising)this.wait=9;up.call(this,dt,...a)}
 }
 const run=e=>{e.kneels=e.rising=e.talking=false;e.asked_told=true;e.draw(false);e.aware=true;e.fleeing=1;e.routed=.01}
 const nearest=()=>{const e=land.mercy.nearest();return e?.tells?e:null}
 // T: he talks, and then he is gone.
 const ask=()=>{const e=nearest();if(!e||P.move)return !!e
  if(known(e.news_?.id))e.news_=news();e.talking=true;const m=e.news_||{x:e.pos.x+20,z:e.pos.z};land.knees.talk(e,{at:m,told:()=>tell(e),done:()=>run(e)});return true}
 // ---- what he knows ----
 const known=id=>marks().some(m=>m.id===id)
 const news=()=>{const near=(a,b)=>flat(a,P.pos)-flat(b,P.pos),L=[]
  // The next Sin comes before anything else. After that: a magic that lies in this land, somebody worth finding, a captain, a place.
  const due=nextSin();if(due){const s=sins.find(s=>s.sin===due);return {id:'sin:'+due,x:s.at[0],z:s.at[1],kind:'sin',sin:due,text:s.name}}
  const here=landAt(P.pos.x,P.pos.z)?.id,magic=Object.values(LETTERS).filter(l=>l.magic&&!knows(l.magic)).map(l=>({m:l.magic,s:placeOf(l,map)})).filter(q=>q.s&&landAt(q.s.x,q.s.y)?.id===here)
  if(magic.length&&Math.random()<.6){const q=pick(magic);return {id:'clue:'+q.m,x:q.s.x,z:q.s.y,kind:'clue',clue:q.m,text:q.m}}
  const who=['witch','master'].filter(k=>!knows(k));if(who.length&&Math.random()<.25){const k=pick(who);return {id:'clue:'+k,x:ISLES[k][2],z:ISLES[k][3],kind:'clue',clue:k,person:true,text:k}}
  const caps=[...land.encounters.camps,...(land.uprisings?.camps||[]).map(w=>w.cp)].filter(c=>c.captain&&!known(c.id)&&!(state.flags['clear:'+c.gid]>now()-2)&&flat(c,P.pos)>45).sort(near)
  if(caps[0]){const c=caps[0],w=pick(Object.keys(WEAK));L.push({id:c.id,x:c.x,z:c.z,kind:'captain',weak:w,text:'A captain · '+WEAK[w]})}
  const places=map.sites.filter(s=>!state.found.includes(s.name)&&!Object.values(LETTERS).some(l=>l.site===s.name)&&!['village','port'].includes(s.icon)&&!known(s.name)&&flat({x:s.x,z:s.y},P.pos)>40&&landAt(s.x,s.y).id!=='shogun'&&!sins.some(q=>!turn(q.sin)&&Math.hypot(q.at[0]-s.x,q.at[1]-s.y)<90)).map(s=>({s,x:s.x,z:s.y})).sort(near)
  if(places[0]){const s=places[0].s;L.push({id:s.name,x:s.x,z:s.y,kind:'place',text:'Something they stay away from'})}
  const graves=land.graves?.fields.filter(g=>!known('grave '+g.n)&&flat(g,P.pos)>50).sort(near)[0];if(graves&&Math.random()<.35)L.push({id:'grave '+graves.n,x:graves.x,z:graves.z,kind:'place',text:'Where they put the dead'})
  return L.length?L[Math.random()<.6?0:Math.floor(Math.random()*L.length)]:null}
 const tell=e=>{const m=e.news_;land.dread?.add(1.5,'told');if(!m){hud.toast('He knows nothing.');return null}
  if(m.kind==='sin'){state.flags['named:'+m.sin]=true;sfx.play('skill',{volume:.4});changed();save();return m}
  if(m.kind==='clue'){state.flags['clue:'+m.clue]=true;hud.toast((m.person?'Somebody':'A place')+' is marked on your map.');sfx.play('skill',{volume:.4});changed();save();return m}
  marks().push(m);while(marks().length>12)marks().shift();hud.toast((m.kind==='captain'?'A captain':'A place')+' is marked on your map.');sfx.play('skill',{volume:.4});changed();save();return m}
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
