// Eight who are not in the story (Jonathan, 2026-12-24: "add some hidden bosses… you can kill people and find letters that take you to remote locations
// to fight them… different than bosses. same height as player. but a lot more cool and special for each. some are pretty hard. some are easier").
// Each of them lives in a file of his own. What they share is here: the loneliest ground of a land, the letter on somebody you killed, the point on the map,
// standing there until you come, the clash, and what he leaves behind.
// Seven are found by letters. The one with the red eyes is on the map by himself once five Sins are dead, and what he has is yours the moment he dies.
import * as THREE from 'three'
import {state,save,changed,grantPoint,note} from './state.js'
import {COLORS} from './points.js'
import {HIDES} from './lonely.js'
import {landAt,landOf} from './territories.js'
import {LETTERS,carry} from './letters.js'
import {level} from './bounty.js'
import {rand} from './world.js'
import {pose} from './stances.js'
import {eyes} from './eyes.js'
import {bell} from './bell.js'
import {chain} from './anchor.js'
import {headless} from './headless.js'
import {snow} from './whitewoman.js'
import {paper} from './paperman.js'
import {hungry} from './hungry.js'
import {headsman} from './headsman.js'
import {wayUnder} from './circle.js'
import {kept,told} from './kept.js'
import {hint} from './clans.js'
const V=THREE.Vector3
// The order the letters come in: the easiest first.
export const LIST=[bell,chain,headless,snow,paper,hungry,headsman,eyes]
export const HIDDEN={
 first:14,        // how many have to die before the first letter
 every:[18,26],   // and between two of them
 open:2,          // so many letters may be waiting for you at once
 captain:3}       // a captain counts like so many men
COLORS.hidden='#b8e04a';COLORS.forbidden='#ff3b6b'
const f=()=>state.flags,mine=()=>state.hid||(state.hid={dead:[],n:0,next:HIDDEN.first}),flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const beaten=id=>!!state.hid?.dead?.includes(id)
for(const d of LIST)if(d.letter)LETTERS['hid_'+d.id]={hidden:d.id,color:COLORS.hidden,sign:'[There is no name under it.]',line:'',...d.letter}
export function hidden(land){
 const {fight,player:P,map,hud}=land,E=land.encounters,C=land.clans,W=land.world,at={}
 wayUnder(fight)
 // ---------------- where ----------------
 // The loneliest level ground of each land (lonely.js). The same in every game, and nobody digs graves or cooks beside him.
 for(const d of LIST){const [x,z]=at[d.id]=HIDES[d.id];W.clearings.push({x,y:z,r:d.r+1});land.add('hidden '+d.id,x,z,d.r+3,c=>place(c,d))}
 // ---------------- the map ----------------
 const here=d=>!d.sins||state.sins>=d.sins,known=d=>!!at[d.id]&&!beaten(d.id)&&(d.letter?!!f()['paper:hid_'+d.id]||!!f()['seen:hid:'+d.id]:here(d)&&!d.owned?.())
 {const points=C.points;C.points=()=>{const out=points();for(const d of LIST)if(known(d))out.push(['hidden:'+d.id,d.kind||'lone',at[d.id],d.dot||d.name,d.of]);return out}}
 // ---------------- his ground ----------------
 function place(c,d){
  // He is only there while you are looking for him: his letter pressed, or his point on the map (Jonathan, 2026-12-24).
  const track=d.of?.[0]||'hidden:'+d.id,sought=()=>state.track===track,there=()=>here(d)&&!beaten(d.id)
  const {X,Z}=c,h={land,fight,P,hud,fx:land.effects,c,d,level,get open(){return there()&&(sought()||!!h.e&&h.e.aware&&h.e.dead===undefined)}};d.h=h;d.build?.(c,h)
  let still=false;const hush=on=>{if(on===still)return;still=on;land.world.hush=on};const was=c.onLeave;c.onLeave=()=>{was?.();hush(false);h.gone?.()}
  c.tick((dt,time)=>{hush(!beaten(d.id)&&!land.staged&&flat({x:X,z:Z},P.pos)<d.r+15);h.tick?.(dt,time)})
  if(!there())return
  if(known(d))hint(land,c,sought,track,d.r+2)
  const [x,z]=d.at||[0,0];h.man=C.stander(c,{x:X+x,z:Z+z,id:null,when:sought,guard:d.guard,far:d.far||42,face:{key:'hid:'+d.id,sign:d.sign,name:d.name,...d.face},
   make:()=>{f()['seen:hid:'+d.id]=true;const e=d.make(h);e.form=(dt,up,mv)=>pose(e,dt,up,mv,e.stand_||'none');e.stand_=d.pose||null;e.hidden=d.id;d.made?.(e,h);land.lastcut?.arm(e,{way:d.way||'neck'});h.e=e;return e},
   begin:e=>{e.stand_=null;d.begin(e,h)},end})
  function end(e){
   mine().dead.push(d.id);if(sought())state.track=null
   if(d.points)grantPoint(d.points,d.name+' is dead.');d.prize?.(h,e);if(d.after)note(d.name,d.after);if(d.keep&&kept(d.keep)){const [n,t]=told(d.keep);land.after(3.2,()=>hud.toast(n+'. '+t))}land.dread?.add(8,'master');land.lastGoal=null;changed();save();land.goalNow()}}
 // ---------------- the letters ----------------
 // Somebody you killed had one on him. The easiest one first.
 const waits=LIST.filter(d=>d.letter),order=()=>waits.filter(d=>at[d.id]&&!beaten(d.id)&&!f()['paper:hid_'+d.id]&&!f()['drop:hid_'+d.id]&&state.sins>=(d.from||0))
 for(const d of waits)carry('hid_'+d.id)
 const killed=fight.onKill;fight.onKill=e=>{killed?.(e)
  const r=e.rank||{};if(!f().prologue||land.staged||land.quiet||land.apart||e.fake||e.ally||r.boss||r.ghost||r.spirit||r.jerks||r.wet||r.shade||e.bounty||e.rival||e.hidden)return
  const s=mine();s.n+=r.captain?HIDDEN.captain:1;if(s.n<s.next)return
  if(waits.filter(d=>!beaten(d.id)&&(f()['paper:hid_'+d.id]||f()['drop:hid_'+d.id])).length>=HIDDEN.open)return
  // (An officer who has an order on him keeps that one. The next man, then.)
  const d=order()[0];if(!d||f()['drop:'+String(e.owner_?.id||'').replace('(order) ','')]||P.boat||land.world.height(e.pos.x,e.pos.z)<.25)return
  s.n=0;s.next=HIDDEN.every[0]+Math.round(Math.random()*(HIDDEN.every[1]-HIDDEN.every[0]));land.leaveLetter('hid_'+d.id,e)}
 land.hidden={LIST,at,known,beaten,place:id=>at[id],
  // One of them as the mission at the top left (points.js).
  mission:id=>{const d=LIST.find(d=>'hidden:'+d.id===id||d.of?.[0]===id);if(!d||!known(d))return null;const l=landOf(d.land).name.replace(/^The /,'the ');return {id:'hidden:'+d.id,at:at[d.id],color:COLORS[d.of?.[0]||'hidden'],text:d.task||'Find '+d.name.replace(/^The /,'the '),why:d.why||'In '+l+', where nobody goes.',name:d.dot||d.name}},
  step:id=>{const d=LIST.find(d=>d.id===id);return !d||!at[id]?{done:'Gone'}:beaten(id)?{done:'Dead'}:{find:d.name.replace(/^The /,'the '),at:at[id]}}}
}
