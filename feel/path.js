// One road through the story (Jonathan, 2026-12-24: "mission to know what to do after kill"). A Sin dies. It gets dark, you open your eyes at the black rock
// and a voice says how many heads it wants. You free the next town, bring the heads, make a soldier talk, and the next Sin is open.
// There is always exactly one next step, at the top left and on the map. It is never saved: it follows from what is done, so any save picks up where it is.
// Nothing you walk past changes it. Only what you press on the map does, or what you choose at the rock.
import {state,changed,save} from './state.js'
import {landAt} from './territories.js'
import {sins} from './sins.js'
import {move} from './fighter.js'
import {quarry,town,tale,nextSin,unlocked} from './missions.js'
import {rite,asked,tally,full,ask,art,artFull,opens,PRICE} from './heads.js'
import {ROCK,NAME} from './rock.js'
import {point,COLORS} from './points.js'
import {armorOpen,hunting,weak,next} from './strength.js'
import {say} from './voice.js'
import * as sfx from './sfx.js'
export const PATH={
 after:6.5,       // seconds between the end of a Sin and the dark
 calm:14,         // nobody after you stands closer than this when it gets dark
 stay:80,         // the camp you were sent to stays the one until another is this many meters nearer
 aside:22}        // seconds a line about something else stays under the mission
const RED='#ff5f4d',short=v=>v.replace(/ (Village|Harbor)$/,''),who=sin=>sins.find(s=>s.sin===sin)
const rise=move([[1.3,'LayToIdle',0,0],[2.2,'LayToIdle',0,1.53]],{grip:0,fade:0})
export function path(land){
 const {player:P,hud,fight,map}=land,F=()=>state.flags,pause=t=>new Promise(r=>land.timers.push({t,r}))
 const flat=(x,z)=>Math.hypot(x-P.pos.x,z-P.pos.z),isle=(x,z)=>land.way?.isleAt?.(x,z)
 // ---- where his men are: the nearest fire with somebody at it ----
 let kept=null
 const camp=(captain,sin)=>{
  const E=land.encounters;if(!E?.manned)return null
  const me=isle(P.pos.x,P.pos.z),far=c=>flat(c.x,c.z)+(isle(c.x,c.z)===me?0:700)+(sin&&landAt(c.x,c.z)?.sin!==sin?150:0)
  const l=E.camps.filter(c=>(!captain||c.captain)&&E.manned(c));if(!l.length)return null
  const best=l.reduce((a,b)=>far(a)<=far(b)?a:b);if(!kept||!l.includes(kept)||far(kept)>far(best)+PATH.stay)kept=best
  return [kept.x,kept.z]}
 const place=v=>{const s=map.site(v);return s?[s.x,s.y]:null}
 // A samurai has to be among the last twenty: one of them waits (posts.js keeps him there while the rock asks).
 const samurai=()=>land.posts?.nearest?.()||null
 // ---- better armor: after each of the first four Sins, before the mission of the next land ----
 // The armorer knows one more man who wears it, and you beat that man for it (Jonathan, 2026-12-24: "make sure people know that they should get better armor too").
 const gear=()=>{if(F().shogun||!armorOpen())return null
  const h=hunting(),g=point(land,h?'armor:'+h:'armorer'),n=next()
  return g&&(h?g:{...g,why:'You need better armor. '+(weak()?n[0].toUpperCase()+n.slice(1)+' cuts through what you wear.':'Every Sin hits harder than the last.')})}
 // ---- the next step of the story ----
 const step=()=>{
  const f=F();if(!f.prologue||!f.seven)return null
  const r=asked();if(rite()&&!r)return null   // the voice speaks first
  const v=town();if(v)return {id:'free:'+v,text:'Free '+short(v),why:'His men hold it. Kill their officer.',at:place(v),color:RED,name:v}
  if(r&&!full())return tally().heads<r.n?{id:'heads',text:'Take heads for the black rock',why:'Every man you kill counts.',at:camp(),color:COLORS.rock,name:'His men'}
   :{id:'heads',text:'Take a samurai’s head',why:'One of them is waiting for you.',at:samurai(),color:COLORS.rock,name:'A samurai'}
  if(r)return {id:'rock',text:'Go back to the black rock',why:'It is enough.',at:[...ROCK],color:COLORS.rock,name:NAME}
  // A mission you are in the middle of goes first.
  const t=tale(),g=gear();if(g&&!(t&&f['part:'+t.def.id]))return g
  if(t)return {color:RED,...t.step(land)}
  const n=nextSin();if(n)return {id:'order:'+n,text:'Make a soldier talk',why:'Beat one of them. He knows where '+who(n).name+' is.',at:camp(false,n),color:RED,name:'His men'}
  const q=quarry();if(q){const s=who(q);return {id:q,text:'Kill '+s.name+', Sin of '+q,at:s.at,color:RED,name:s.name}}
  return !f.shogun&&!land.over_&&(f.duel||f.templeOpen)?{id:'shogun',text:'Climb the temple steps',why:'He wants to fight you himself. He will wait.',at:place('Shogun’s Temple'),color:'#ffffff',name:'The Shogun'}:null}
 // ---- an art you chose at the rock ----
 const lesson=(a,s)=>{const p=PRICE[a.name],v=town(),caps=p.k==='captain'
  return {id:'art',text:caps?'Take '+['','one captain’s head','two captains’ heads','three captains’ heads','four captains’ heads','five captains’ heads'][p.n]:'Take '+p.n+' heads',
   why:'For '+a.name+'.'+(v?' '+(caps?'One of them holds '+short(v)+'.':'There are enough of them in '+short(v)+'.'):''),at:v?place(v):camp(caps),color:COLORS.rock,name:a.name}}
 // ---- what is counted ----
 const counts=first=>{const r=asked(),a=art(),t=tally(),one=r?[{text:a&&PRICE[a.name].k==='head'?'Heads for the rock':'Heads',n:Math.min(t.heads,r.n),of:r.n},...(r.sam?[{text:'A samurai’s head',n:Math.min(t.sam,r.sam),of:r.sam}]:[])]:[]
  const two=a?[{text:PRICE[a.name].k==='captain'?'Captains’ heads':'Heads for '+a.name,n:Math.min(a.n,PRICE[a.name].n),of:PRICE[a.name].n}]:[];return first==='art'?[...two,...one]:[...one,...two]}
 // What you pressed on the map.
 const picked=()=>{const id=state.track;if(!id)return null
  if(id==='mark'){const m=state.mark;return m?{id,text:m.name?'Go to '+m.name:'Go to your mark',at:[m.x,m.z],color:'#e6e3d6',name:m.name}:null}
  return land.goals().find(g=>g.id===id)||point(land,id)||null}
 land.step=step
 land.mission=()=>{
  let g=picked();const by=!!g
  if(!g){const a=art(),s=step();g=a&&artFull()?{id:'rock',text:'Go back to the black rock',why:'It is enough for '+a.name+'.',at:[...ROCK],color:COLORS.rock,name:NAME}:a&&s?.id!=='rock'?lesson(a,s):s&&(land.goals().find(o=>o.id===s.id)||s)}
  return g&&{...g,picked:by,more:counts(g.id)}}
 // ---- one small line about something else ----
 let note=null;land.aside=(text,seconds=PATH.aside)=>{note={text,t:seconds};land.lastGoal=null;land.goalNow()}
 land.noted=()=>note?.text||(state.flags.checkMap?'There is a new place on your map.':!art()&&opens().length&&!F()['arts:'+state.sins]&&!rite()?'The black rock can teach you something.':'')
 // It is enough: the voice says so once.
 land.enough=()=>{sfx.play('bell',{volume:.3,rate:.5});land.timers.push({t:1.4,r:()=>say('rock_enough')})}
 // ---- the dark, the rock, the voice ----
 let on=false,wait=0,shot=null
 const VOICE=r=>'rock_'+r.n+(r.sam?'s':''),B=document.body.classList
 // While it speaks you see all of it from the way you came: you, small, at its foot. The lens creeps closer.
 const show=c=>{if(!c?.view)return;shot=land.shot=c.view({cut:true,distance:25,pitch:4.5,low:-.45});land.staged=P.locked=true;B.add('scene')}
 const unshow=()=>{if(!shot)return;if(land.shot===shot)land.shot=null;shot=null;land.staged=P.locked=false;B.remove('scene')}
 const call=async r=>{
  const away=flat(...ROCK)>18;fight.reset?.()
  if(away){await hud.fade(1);await pause(1);land.go(ROCK[0],ROCK[1]-3.9,0);P.reset?.();P.hp=P.maxHp;P.play(rise)}
  else{P.hp=P.maxHp}
  const c=land.live.get(NAME);c?.call?.(r.m);if(away)show(c)
  ask(r);state.track=state.mark=null;changed();save()
  const said=(async()=>{await pause(away?.5:.2);await say(VOICE(r));if(state.sins===3||state.sins===5){await pause(.35);await say('rock_arts'+state.sins)}})()
  if(away){await pause(2.2);await hud.fade(0)}
  await said;if(shot)await pause(.5);unshow();land.lastGoal=null;land.goalNow()}
 let look=0
 land.systems.push(dt=>{
  if(note&&(note.t-=dt)<=0){note=null;land.lastGoal=null}
  if(shot)shot.distance=Math.max(20.5,shot.distance-dt*.55)
  if((look-=dt)<=0){look=.5
   // Reached, or no longer there: the story goes on by itself.
   const t=state.track;if(t&&!land.quiet){const g=picked();if(!g||g.at&&/^(mark|rock|master|witch|armorer)$/.test(t)&&flat(...g.at)<(t==='mark'?9:5)){state.track=state.mark=null;land.lastGoal=null;changed()}}
   land.goalNow()}
  const r=rite();if(!r||state.given===r.m){wait=PATH.after;return}
  if(on||!F().prologue||land.quiet||land.staged||land.busy||land.chat||land.reading||P.dead||P.boat||P.grabbed||land.lastcut?.on||hud.foe||hud.cardOn||fight.near(P.pos,PATH.calm))return
  if((wait-=dt)>0)return
  on=true;land.run(()=>call(r)).finally(()=>{unshow();on=false;wait=PATH.after})})
 land.path={step,call,camp,picked,get waits(){return !!rite()&&!asked()}}
}
