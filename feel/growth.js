// Skill points. First there were none ("we only had perfect counter and didnt unlock any"), then there were far too many ("after genzo im almost maxed out", both
// Jonathan, 2026-12-24). Now a point is always something you did: a captain, a samurai, a town, a Sin. Killing twenty of the same soldier is not one.
// What gives how many, except where one deed hands out its own: Sins (stories.js), old places (points.js PLACES), clans, masters and the bosses of the letters.
import {state,changed,save,grantPoint,blocked} from './state.js'
import {skills} from './data.js'
import {name as keyName} from './keys.js'
// ghosts: so many of the dead make a point. told: seconds between two reminders that there is something to learn.
export const GIVES={captain:1,back:1,samurai:1,ghosts:10,town:1,told:420}
const F=()=>state.flags
// Called for everybody you kill (land.js killed). It answers with nothing; the point shows up by itself.
export function earned(e){
 const r=e.rank,ghost=r.ghost||r.spirit;if(e.fake)return
 if(e.bounty)return void grantPoint(GIVES.samurai,e.waits_?'He is dead.':'The samurai is dead.')
 if(e.rival)return void grantPoint(GIVES.back,'He is dead.')
 if(r.captain&&(!ghost||r.name==='Hollow Captain'||r.shade))return void grantPoint(GIVES.captain,ghost?'It is quiet now.':r.thief?r.name+' is dead.':'The captain is dead.')
 if(r.boss)return
 if(ghost){const n=F().ghosts=(F().ghosts||0)+1;if(n%GIVES.ghosts===0)grantPoint(1,'Ten of the dead lie down again.')}
}
// Something you could learn now. The clans' skills count, the ones without an end (Mastery) do not.
export const learnable=()=>skills.filter(s=>s.kind!=='mastery'&&!blocked(s.name))
export function growth(land){
 const freed=land.freed;land.freed=(n,x,z)=>{freed?.(n,x,z);land.after(3.4,()=>{grantPoint(GIVES.town,n.replace(/ (Village|Harbor)$/,'')+' is free.');save()})}
 // One short line, in quiet moments only: when there is something to learn that was not there before, and again after a good while.
 let t=0,since=GIVES.told,had=-1,rest=0
 land.systems.push(dt=>{
  since+=dt;if((t-=dt)>0)return;t=1.5;const f=F();if(!f.prologue||land.busy||land.staged||land.apart||land.quiet||land.fight.hostile.length||land.hud?.talking)return
  const n=state.skills.length,p=state.points,w=f.learnAt;if(p!==had){had=p;rest=12}if((rest-=1.5)>0||p<1)return // not in the same breath as the points themselves
  if(w&&w.n===n&&p<w.p+4&&since<GIVES.told||since<40)return;if(!learnable().length)return
  since=0;f.learnAt={n,p};changed();land.callSkills=performance.now()+20000;land.hud.toast((p===1?'You have a skill point.':'You have '+p+' skill points.')+' Learn something: '+keyName('menu')+', Skills.')
 })
}
