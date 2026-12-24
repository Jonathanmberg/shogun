// What he says when nobody is listening. Short, and never twice in a row: a mass grave, a rope, a village he came too late to,
// after a fight, after his own death, and now and then on the road for no reason at all.
// Nothing here is ever shown without a recorded voice.
import {state,save} from './state.js'
import {say,files,speaking} from './voice.js'
const SETS={grave:3,hang:2,burn:2,field:2,hurt:3,back:3,many:3,cap:2,duel:2,quiet:2,free:2,shame:1},WALK=Array.from({length:12},(_,i)=>'me_'+(i+1)),pick=a=>a[Math.floor(Math.random()*a.length)]
export const MUTTER={gap:38,walk:[210,420],again:1500}
export function mutter(land){
 const {fight,player:P,hud,map}=land,said=()=>(state.said||={}),now=()=>state.played||0
 const calm=()=>state.flags.prologue&&!land.over_&&!land.busy&&!land.quiet&&!land.apart&&!land.reading&&!land.staged&&!land.shot&&!hud.foe&&!land.bounty?.duel&&!(land.bounty?.on&&land.bounty.on.e.pos.distanceTo(P.pos)<50)&&!hud.talking&&!speaking()&&!P.dead&&!land.waking&&!P.locked&&!fight.enemies.some(e=>e.kneels&&e.dead===undefined)
 let gap=8,want=null,walk=120,tick=0,streak=[],low=false,met=new Set()
 // The one of the set he has not said yet, or, after a long while, the one he said longest ago.
 const next=l=>{const ok=l.filter(i=>files.has(i)),fresh=ok.filter(i=>said()[i]===undefined);if(fresh.length)return pick(fresh);const old=ok.filter(i=>now()-said()[i]>MUTTER.again).sort((a,b)=>said()[a]-said()[b]);return old[0]||null}
 const speak=id=>{said()[id]=now();gap=MUTTER.gap;return say(id)}
 // force: right now, whatever else is going on (the count after a commander).
 land.mutter=(id,force)=>{if(!files.has(id))return Promise.resolve();if(force)return speak(id);want={l:[id],t:14};return Promise.resolve()}
 const about=(set,{chance=1,t=14,near=0}={})=>{if(Math.random()>chance)return;const l=typeof set==='string'?(SETS[set]?Array.from({length:SETS[set]},(_,i)=>`me_${set}_${i+1}`):['me_'+set]):set;if(!next(l))return;if(!want||want.weak)want={l,t,near}}
 land.about=about
 const kill=fight.onKill;fight.onKill=e=>{kill?.(e);if(e.fake||land.staged||land.quiet||land.apart)return
  const t=performance.now()/1000;streak=streak.filter(s=>t-s<26);streak.push(t)
  if(e.asleep_)about('quiet',{chance:.35,t:8});else if(e.bounty&&!e.waits_)about('duel',{t:16});else if(e.rank.captain&&!e.rank.boss)about('cap',{chance:.4,t:16});else if(streak.length>=6)about('many',{chance:.5,t:20})}
 const freed=land.freed;land.freed=(...a)=>{freed?.(...a);about('free',{t:40})}
 const fallen=land.fallen;land.fallen=(...a)=>{fallen?.(...a);want=null;land.timers.push({t:4,r:()=>about('back',{chance:.75,t:20})})}
 {const s=land.knees.shame;land.knees.shame=(e,o={})=>s(e,{...o,done:(...a)=>{o.done?.(...a);about('shame',{chance:.4,t:12})}})}
 {const s=fight.spawn;fight.spawn=function(rank,...a){const e=s.call(this,rank,...a);if(rank?.name==='The Sword’s Owner'&&said().me_blade===undefined&&files.has('me_blade'))land.timers.push({t:.5,r:()=>speak('me_blade')});return e}}
 const kindOf=id=>/^mass grave/.test(id)?'grave':/^gibbets/.test(id)?'hang':/^event field/.test(id)?'field':/^the hundred$/.test(id)?'hundred':map.sites.find(s=>s.name===id)?.icon==='massacre'?'burn':null,been=new Set()
 land.systems.push(dt=>{gap-=dt;walk-=dt;if((tick-=dt)>0)return;tick=.5
  if(P.dead||!state.flags.prologue)return
  // Places, when he stands in them.
  for(const [id,c] of land.live){if(been.has(id))continue;const k=kindOf(id);if(!k)continue;const d=Math.hypot(c.X-P.pos.x,c.Z-P.pos.z),R=k==='grave'?24:k==='hang'?18:k==='burn'?15:k==='hundred'?13:8;if(d<R){been.add(id);about(k,{t:30})}}
  for(const id of land.clans?.IDS||[])if(state.clans?.[id]?.known&&!met.has(id)){met.add(id);about(id.toLowerCase(),{t:60})}
  if(P.hp<P.maxHp*.3&&fight.near(P.pos,16))low=true
  if(low&&!fight.near(P.pos,18)){low=false;about('hurt',{chance:.6,t:10})}
  if(want){want.t-=.5;if(want.t<=0)want=null}
  if(gap>0||!calm()||fight.near(P.pos,20))return
  if(want){const id=next(want.l);want=null;if(id){speak(id);walk=Math.max(walk,90)}return}
  if(walk<=0&&P.vel&&Math.hypot(P.vel.x,P.vel.z)>.8){walk=MUTTER.walk[0]+Math.random()*(MUTTER.walk[1]-MUTTER.walk[0]);const id=next(WALK);if(id)speak(id)}
 })
}
