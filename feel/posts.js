// Places where a samurai may be waiting (Jonathan, 2026-12-23: "so when you walk on the bridge to the small island in the middle. 40% chance to meet
// a samurai there. And other places too"). He stands in your way and lets you come. It is the same duel as on the road (bounty.js), and you can walk away.
import {state} from './state.js'
export const POSTS={
 chance:.3,       // at the other places. The bridge to the middle island has its own
 see:52,          // meters from the place: here it is decided, while he would still be out in the mist
 late:32,         // nearer than this he cannot appear any more
 wakes:18,        // but where he beat you he may stand this close when you open your eyes
 gone:90,         // you have to have been this far away before it is decided again
 again:240,       // seconds of play before one place is decided again
 after:900,       // and after a man has fallen there
 rest:150,        // between two of them anywhere (the bridge to the middle island does not care)
 breath:45,       // after any samurai at all
 first:240,       // seconds of play before the first one (the bridge to the middle island does not care)
 clear:24}        // nobody else stands this close to where he would
const dead=sin=>()=>!!state.flags['sin:'+sin]
// at: where he can stand. With two, he takes the far one, so you walk onto the bridge and he is at the end of it.
export const PLACES=[
 {id:'island bridge',chance:.4,always:true,at:[[694.8,595.5],[693.9,602.3]]},
 {id:'koyata bridge',at:[[771.3,554.8],[762.3,555.2]]},
 {id:'river bridge',at:[[977.5,670.2],[983.4,672.3]]},
 {id:'toll bridge',at:[[655.8,418.4]],when:dead('Greed')},
 {id:'watch bridge',at:[[359.5,191.7]]},
 {id:'blossom road',at:[[1223.9,659.4]]},
 {id:'bamboo road',at:[[734.3,758.3]]},
 {id:'cedar pass',at:[[929.1,247.8]]},
 {id:'snow path',at:[[423.6,96.5]],when:dead('Lust')},
 {id:'castle lookout',at:[[353.4,647.7]]},
 {id:'shore road',at:[[473.1,656.4]]},
 {id:'castle road',at:[[412.5,510.3]]},
 {id:'east road',at:[[1019.9,411.6]]},
 {id:'ledge path',at:[[819.8,133]]}]
const flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function posts(land){
 const {fight,player:P,hud}=land,F=()=>state.flags,played=()=>state.played||0,memo=id=>(state.posts||={})[id]||={}
 const places=PLACES.map(q=>({...q,x:q.at.reduce((s,a)=>s+a[0],0)/q.at.length,z:q.at.reduce((s,a)=>s+a[1],0)/q.at.length,free:false}))
 let look=0,here=null,last=-1e9,sure=null,asked=-9
 // The black rock wants the head of one (heads.js). The nearest of these places then has him for certain, until you have it (path.js asks for it all the time).
 const nearest=()=>{
  if(here&&fight.enemies.includes(here.e)&&here.e.dead===undefined)return [here.e.pos.x,here.e.pos.z]
  const t=played(),l=places.filter(q=>!q.when||q.when()),quiet=l.filter(q=>t-(memo(q.id).won??-1e9)>=90),m=quiet.length?quiet:l,d=q=>flat(q,P.pos),best=m.reduce((a,b)=>d(a)<=d(b)?a:b)
  if(!sure||!m.includes(sure)||d(sure)>d(best)+140)sure=best;asked=t;return [sure.x,sure.z]}
 const wanted=q=>q===sure&&played()-asked<3
 const can=()=>!!F().prologue&&!land.quiet&&!land.apart&&!land.busy&&!land.staged&&!land.ambushing&&!land.trial_&&!land.waking&&!P.dead&&!P.boat&&!hud.foe&&!land.shot&&!land.bounty.on&&!land.bounty.duel&&!fight.near(P.pos,30)&&played()-last>POSTS.breath
 // He comes out of the mist as you do.
 const stand=(q,at)=>{const e=land.bounty.come(at[0],at[1],{post:q.id,yaw:Math.atan2(P.pos.x-at[0],P.pos.z-at[1])});if(e){here={q,e};state.postAt=played()}return e}
 // What became of him. Beaten or let go, the place is empty for a while; if he beat you, he is still there when you come back.
 const settle=()=>{if(!here)return;const {q,e}=here;if(P.dead&&(e.aware||land.bounty.duel?.e===e))here.lost=true
  if(land.bounty.on?.e!==e||!fight.enemies.includes(e)){const m=memo(q.id);m.t=played();if(here.lost){m.stays=true;q.free=true}else if(e.aware||e.dead!==undefined){m.won=played();delete m.stays}here=null}}
 // You wake near a place where he beat you: he has not moved (game.js wake, still in the dark).
 const back=()=>{settle();for(const q of places){const d=flat(q,P.pos);if(!memo(q.id).stays||d>70||q.when&&!q.when())continue
   const at=q.at.map(a=>({a,d:Math.hypot(a[0]-P.pos.x,a[1]-P.pos.z)})).sort((a,b)=>b.d-a.d)[0];if(at.d<POSTS.wakes)continue;q.free=false;const e=stand(q,at.a);if(e){e.fadeIn=0;e.fx.gone.value=0}return e}}
 land.systems.push(dt=>{
  if((look-=dt)>0)return;look=.35
  if(land.bounty.on)last=played();settle()
  for(const q of places){
   const d=flat(q,P.pos);if(d>POSTS.gone){q.free=true;continue}
   if(d>POSTS.see||!q.free&&!wanted(q)||!can())continue
   const at=q.at.map(a=>({a,d:Math.hypot(a[0]-P.pos.x,a[1]-P.pos.z)})).sort((a,b)=>b.d-a.d)[0]
   if(at.d<(wanted(q)?16:POSTS.late)){q.free=false;continue}
   if(q.when&&!q.when()||fight.alive.some(e=>Math.hypot(e.pos.x-at.a[0],e.pos.z-at.a[1])<POSTS.clear))continue
   const m=memo(q.id),t=played();q.free=false
   const due=wanted(q)||m.stays||t-(m.t??-1e9)>=POSTS.again&&t-(m.won??-1e9)>=POSTS.after&&(q.always||t>POSTS.first&&t-(state.postAt??-1e9)>=POSTS.rest)
   if(!due)continue
   m.t=t;if(wanted(q)||m.stays||(land.postRoll_??Math.random())<(q.chance||POSTS.chance)){stand(q,at.a);return}}
 })
 land.posts={places,stand,back,nearest,POSTS}
}
