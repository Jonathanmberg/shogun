// The road through the story. Until the first of the seven is dead one thing opens the next (Jonathan, 2026-12-24: "its good until the first boss is
// dead. then open it some more tbh"). From then on the line at the top left is only the shortest way on, and what you may do besides stands small below it:
// the black rock, the armorer, a mission you went past. Nobody is carried anywhere: "dont spawn them back to rock. but suggest they can go back to
// rock. they dont have to right. they can keep going and try."
// It is never saved: it follows from what is done, so any save picks up where it is. Nothing you walk past changes it. Only what you press on the
// map does, or what you choose at the rock.
import {state,changed,save} from './state.js'
import {landAt} from './territories.js'
import {sins} from './sins.js'
import {quarry,town,tale,nextSin,unlocked,roams} from './missions.js'
import {rite,asked,tally,full,ask,art,artFull,opens,PRICE} from './heads.js'
import {ROCK,NAME} from './rock.js'
import {point,COLORS} from './points.js'
import {say,speaking} from './voice.js'
import * as sfx from './sfx.js'
export const PATH={
 after:6.5,       // seconds between the end of a Sin and the voice
 calm:14,         // nobody after you is nearer than this when it speaks
 stay:80,         // the camp you were sent to stays the one until another is this many meters nearer
 aside:22,        // seconds a line about something else stays under the mission
 besides:3}       // so many small lines at most below the mission
const RED='#ff5f4d',short=v=>v.replace(/ (Village|Harbor)$/,''),who=sin=>sins.find(s=>s.sin===sin)
export function path(land){
 const {player:P,hud,fight,map}=land,F=()=>state.flags,pause=t=>new Promise(r=>land.timers.push({t,r}))
 const flat=(x,z)=>Math.hypot(x-P.pos.x,z-P.pos.z),isle=(x,z)=>land.way?.isleAt?.(x,z)
 // ---- where his men are: the nearest fire with somebody at it ----
 let kept=null
 const camp=(captain,sin)=>{
  const E=land.encounters;if(!E?.manned)return null
  const me=isle(P.pos.x,P.pos.z),far=c=>flat(c.x,c.z)+(isle(c.x,c.z)===me?0:700)+(sin&&landAt(c.x,c.z)?.sin!==sin?150:0)
  // (Not a fire of one of the clans when his own soldiers are what you need: they are harder, and they are not his.)
  const all=E.camps.filter(c=>(!captain||c.captain)&&E.manned(c)),his=all.filter(c=>!land.clans?.camp(c)),l=his.length?his:all;if(!l.length)return null
  const best=l.reduce((a,b)=>far(a)<=far(b)?a:b);if(!kept||!l.includes(kept)||far(kept)>far(best)+PATH.stay)kept=best
  return [kept.x,kept.z]}
 const place=v=>{const s=map.site(v);return s?[s.x,s.y]:null}
 // ---- the next step of the story ----
 const talk=n=>({id:'order:'+n,text:'Make a soldier talk',why:'Beat one of them. He knows where '+who(n).name+' is.',at:camp(false,n),color:RED,name:'His men',story:true})
 const step=()=>{
  const f=F();if(!f.prologue||!f.seven)return null
  const v=town();if(v)return {id:'free:'+v,text:'Free '+short(v),why:'His men hold it. Kill their officer.',at:place(v),color:RED,name:v}
  // His mission, until somebody has told you where he is. One you are in the middle of goes first.
  const t=tale(),q=quarry();if(t&&(!q||!unlocked(q)||f['part:'+t.def.id]))return {color:RED,story:true,...t.step(land)}
  const n=nextSin();if(n)return talk(n)
  if(q){const s=who(q);return {id:q,text:'Kill '+s.name+', Sin of '+q,at:s.at,color:RED,name:s.name}}
  return !f.shogun&&!land.over_&&(f.duel||f.templeOpen)?{id:'shogun',text:'Climb the temple steps',why:'He wants to fight you himself. He will wait.',at:place('Shogun’s Temple'),color:'#ffffff',name:'The Shogun'}:null}
 // ---- what you may do besides ----
 // Pressed on the map, each of them is your mission. The samurai whose head the rock wants waits at one of his places (posts.js) for as long as it asks.
 const wants=()=>{const r=asked();return r?.sam&&tally().sam<r.sam?{id:'sam',text:'Take a samurai’s head',why:'One of them is waiting for you.',at:land.posts?.nearest?.()||null,color:COLORS.rock,name:'A samurai',story:true}:null}
 const others=()=>{const s=step(),n=nextSin(),out=[];if(n&&s?.id!=='order:'+n)out.push(talk(n));const w=wants();if(w)out.push(w);return out.filter(o=>o.at)}
 const besides=main=>{
  if(!F().prologue||!F().seven||!roams())return []
  const out=[],add=(id,text,color,n,of)=>{if(id!==main&&!out.some(o=>o.id===id))out.push({id,text,color,n,of})}
  const s=step(),n=nextSin(),t=tale()
  // You follow something else: the story waits in the first line. Otherwise the other way on: past his mission, or back to it.
  if(s&&s.id!==main)add(s.id,s.text,s.color)
  else if(s&&n&&s.id!=='order:'+n)add('order:'+n,'Or make a soldier talk. He knows where '+who(n).name+' is.',RED)
  else if(t&&!town())add('tale:'+t.def.id,t.def.text,RED)
  const r=asked(),a=art(),T=tally()
  if(r)full()?add('rock','The black rock is ready for you',COLORS.rock):T.heads<r.n?add('rock','Heads for the black rock',COLORS.rock,T.heads,r.n):add('sam','A samurai’s head for the black rock',COLORS.rock,T.sam,r.sam)
  else if(a)artFull()?add('rock','The black rock is ready for you',COLORS.rock):add('art',(PRICE[a.name].k==='captain'?'Captains’ heads for ':'Heads for ')+a.name,COLORS.rock,a.n,PRICE[a.name].n)
  else if(opens().length&&!F()['arts:'+state.sins])add('rock','The black rock can teach you an art',COLORS.rock)
  const g=land.armory?.offer?.();if(g)add(g.id,g.text,g.color)
  return out.slice(0,PATH.besides)}
 // ---- an art you chose at the rock ----
 const lesson=a=>{const p=PRICE[a.name],v=town(),caps=p.k==='captain'
  return {id:'art',text:caps?'Take '+['','one captain’s head','two captains’ heads','three captains’ heads','four captains’ heads','five captains’ heads'][p.n]:'Take '+p.n+' heads',
   why:'For '+a.name+'.'+(v?' '+(caps?'One of them holds '+short(v)+'.':'There are enough of them in '+short(v)+'.'):''),at:v?place(v):camp(caps),color:COLORS.rock,name:a.name}}
 // ---- what is counted, large, for the one thing you do ----
 const counts=id=>{const r=asked(),a=art(),t=tally()
  if(id==='art'&&a)return [{text:PRICE[a.name].k==='captain'?'Captains’ heads':'Heads for '+a.name,n:Math.min(a.n,PRICE[a.name].n),of:PRICE[a.name].n}]
  if(r&&(id==='rock'||id==='sam'))return [{text:'Heads',n:Math.min(t.heads,r.n),of:r.n},...(r.sam?[{text:'A samurai’s head',n:Math.min(t.sam,r.sam),of:r.sam}]:[])]
  return []}
 // What you pressed on the map.
 const picked=()=>{const id=state.track;if(!id)return null
  if(id==='mark'){const m=state.mark;return m?{id,text:m.name?'Go to '+m.name:'Go to your mark',at:[m.x,m.z],color:'#e6e3d6',name:m.name}:null}
  return land.goals().find(g=>g.id===id)||point(land,id)||null}
 land.step=step;land.others=others
 land.mission=()=>{
  let g=picked();const by=!!g
  if(!g){const a=art(),s=step();g=a&&artFull()?{id:'rock',text:'Go back to the black rock',why:'It is enough for '+a.name+'.',at:[...ROCK],color:COLORS.rock,name:NAME}:a?lesson(a):s&&(land.goals().find(o=>o.id===s.id)||s)}
  return g&&{...g,picked:by,more:counts(g.id),side:besides(g.id)}}
 // ---- one small line about something else ----
 let note=null;land.aside=(text,seconds=PATH.aside)=>{note={text,t:seconds};land.lastGoal=null;land.goalNow()}
 land.noted=()=>note?.text||(state.flags.checkMap?'There is a new place on your map.':'')
 // It is enough: the voice says so once.
 land.enough=()=>{sfx.play('bell',{volume:.3,rate:.5});land.timers.push({t:1.4,r:()=>say('rock_enough')})}
 // ---- the voice ----
 // It finds you where you stand. It says what it wants and, the first time, that it can wait. Then you do what you like.
 let on=false,wait=0
 const VOICE=r=>'rock_'+r.n+(r.sam?'s':''),lessons=()=>{const k=state.sins>=5?5:state.sins>=3?3:0;return k&&opens().length&&!F()['artsaid:'+k]&&!F()['arts:'+state.sins]?k:0}
 const call=async r=>{
  ask(r);P.hp=Math.max(P.hp,P.maxHp);land.live.get(NAME)?.call?.(r.m);sfx.play('bell',{volume:.25,rate:.5});changed();save();land.lastGoal=null;land.goalNow()
  await pause(.7);await say(VOICE(r))
  if(!F().rockWaits){F().rockWaits=true;await pause(.6);await say('rock_wait')}}
 const teaches=async k=>{F()['artsaid:'+k]=true;changed();await say(k===3?'rock_teach3':'rock_arts'+k)}
 const due=()=>{const r=rite();if(r&&state.given!==r.m)return ()=>call(r);const k=lessons();return k?()=>teaches(k):null}
 let look=0
 land.systems.push(dt=>{
  if(note&&(note.t-=dt)<=0){note=null;land.lastGoal=null}
  if((look-=dt)<=0){look=.5
   // Reached, or no longer there: the story goes on by itself.
   const t=state.track;if(t&&!land.quiet){const g=picked();if(!g||g.at&&/^(mark|rock|master|witch|armorer)$/.test(t)&&!(t==='armorer'&&land.armory?.news())&&flat(...g.at)<(t==='mark'?9:5)){state.track=state.mark=null;land.lastGoal=null;changed()}}
   land.goalNow()}
  const d=due();if(!d){wait=Math.max(wait,PATH.after);return}
  if(on||!F().prologue||land.quiet||land.apart||land.staged||land.busy||land.chat||land.reading||P.dead||P.grabbed||land.lastcut?.on||hud.foe||hud.cardOn||hud.talking||speaking()||fight.near(P.pos,PATH.calm))return
  if((wait-=dt)>0)return
  on=true;d().catch(e=>console.error(e)).finally(()=>{on=false;wait=PATH.after})})
 land.path={step,call,camp,picked,besides,talk,get waits(){return !!rite()&&!asked()}}
}
