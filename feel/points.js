// The small points on the map: the black rock, people worth finding, old places that still hold something, the clans. They live on the map only, with no
// words. Only with the mouse (or the cross of a pad) right on a dot do you see what it is. Press one and it is your mission: the wind goes that way.
// Magic and arts come from the rock alone since 2026-12-24 (heads.js); the old places of magic are places for skill points now.
import {state,changed} from './state.js'
import {ISLES,landAt} from './territories.js'
import {ROCK,NAME} from './rock.js'
import {full,artFull,asked,opens,art,tally} from './heads.js'
import {nextArmor,hunting,piece,news as waits} from './strength.js'
export const DOT=11 // how close the mouse has to be, in pixels
// Every kind of point has its own color (Jonathan, 2026-12-22), on the big map and the small one.
export const COLORS={rock:'#ff9a3c',witch:'#ff9ed2',master:'#d9b083',armorer:'#ffb070',armor:'#e9e6da',piece:'#e9e6da',place:'#c79bff',stand:'#ffe08a'}
// The old places of the dead, what lies in each of them for the one who comes out again, and what they ask.
export const PLACES={Death:['Ruined Castle',5,'Put down the dead in the castle'],Darkness:['Blind Reef',3,'Beat the man on the reef'],Blood:['Red Basin',3,'Put your hand in the red spring'],Fear:['White Bell',3,'Stand under the white bell'],
 Curse:['Split Lantern',3,'Cut the shadow loose'],Torment:['Briar Isle',3,'Break the three posts'],Possession:['Puppet Isle',3,'Put on the mask']}
// id: what you press and what the mission is called. at: where. land: the land it lies in, for the places.
function every(land){
 const f=state.flags,out=[];if(!f.prologue)return out
 const add=(id,kind,at,text,of,next=false)=>out.push({id,kind,at,text,pick:of?.[0]||id,next,color:COLORS[of?.[0]||id.split(':')[0]]||COLORS.place})
 if(state.sins>0||state.rites.length){
  const r=asked(),ready=full()||artFull(),arts=opens().length>0&&!art()&&!f['arts:'+state.sins]
  add('rock','rock',[...ROCK],NAME+(ready?' · ready for you':r?' · '+tally().heads+' of '+r.n+' heads':arts?' · can teach you an art':''),null,ready||arts)
  for(const [k,name] of [['master','The old man'],['witch','The Lady of Seven Flames']])add(k,'person',[ISLES[k][2],ISLES[k][3]],name+' · practice fight')
  if(nextArmor()&&land.armorerAt)add('armorer','person',[...land.armorerAt],waits()?'The armorer · better armor':'The armorer',null,waits())}
 {const a=hunting(),p=piece(),n=nextArmor();if(a&&land.wearersAt)add('armor:'+a,'armor',[...land.wearersAt[a]],'Better armor');else if((p==='ask'||p==='lies')&&land.piecesAt)add('piece:'+n,'armor',[...land.piecesAt[n]],'A piece of better armor')}
 // A place shows once you have walked in its land, and is gone when it is done.
 for(const m in PLACES){if(f['place:'+m])continue;const [name,n]=PLACES[m],s=land.map.site(name),l=s&&landAt(s.x,s.y)?.id;if(s&&(state.found.includes(name)||l&&f['seen:'+l]))add('place:'+m,'place',[s.x,s.y],name+' · '+n+' skill points')}
 for(const [id,kind,at,text,of] of land.clans?.points()||[])add(id,kind,at,text,of)
 // Market stands you have seen. No mission of their own: pressing one marks the spot, like any other place.
 for(const o of land.stands?.met()||[])out.push({id:o.id,kind:'stand',at:[o.x,o.z],text:'Market stand',pick:null,next:false,color:COLORS.stand})
 return out
}
export const points=every
// One of them as the mission at the top left.
export function point(land,id){
 if(id.startsWith('clan:'))return land.clans?.mission(id)||null
 if(id==='forbidden'||id.startsWith('hidden:'))return land.hidden?.mission(id)||null
 const p=every(land).find(p=>p.pick===id);if(!p)return null
 const g=(text,why='')=>({id:p.id,at:p.at,color:p.color,text,why,name:p.text.split(' · ')[0]})
 if(id==='rock')return g(asked()&&!full()?'Go to the black rock':'Go back to the black rock',full()?'Kneel there. It gives you magic for the heads.':artFull()?'It is enough.':asked()?'It gives you magic for '+asked().n+' heads.':'')
 if(/^(armorer$|piece:|armor:)/.test(id))return g(...land.armory.words(id))
 if(id==='master')return g('Go to the old man','He fights you with wood. You learn from it.')
 if(id==='witch')return g('Go to the Lady of Seven Flames','She fights you with wood. You learn from it.')
 if(id.startsWith('place:')){const [name,n,text]=PLACES[id.slice(6)];return g(text,name+'. '+n+' skill points.')}
 return g('Go to '+p.text)
}
// Something else is the mission now. Only pressing it does that, never walking past (Jonathan, 2026-12-24). mark: a plain spot on the map.
export function choose(id,mark){state.track=id||null;state.mark=id==='mark'?mark:null;delete state.flags.checkMap;changed();if(land_){land_.lastGoal=null;land_.goalNow()}}
export const unchoose=()=>choose(null)
// Called every step from game.js. Notices a point that was not there before. Nothing at the top left says so (Jonathan, 2026-12-24: "just show new locations
// on map tbh. then you choose one"): one short word at the top right, and the new ones beat white the first time you open the map.
// A clan's nearest banner changes as you walk. That is not news.
let beat=0,land_=null,seen_=false
const newsOf=p=>/^(clanpost|more):/.test(p.id)?p.pick:p.id
export function news(land){
 if(land_!==land){land_=land;land.choose=choose;land.unchoose=unchoose}
 if(seen_){seen_=false;delete state.flags.fresh}
 if(beat++%30)return;const f=state.flags;if(!f.prologue||land.quiet||!state.sins&&!f['free:Karasawa'])return // the first village first, nothing else
 const known=f.known||[],fresh=every(land).filter(p=>p.kind!=='stand'&&!known.includes(newsOf(p)));if(!fresh.length)return
 const ids=[...new Set(fresh.map(newsOf))];f.known=[...known,...ids];f.fresh=[...(f.fresh||[]),...ids]
 if((!f.checkMap||f.newsAt!==state.sins)&&!(ids.length===1&&ids[0]==='armorer')){f.checkMap=true;f.newsAt=state.sins;land.hud.toast('New on your map')}changed()
}
// The map is open: whatever is new on it beats until you put it away again.
export function looked(){seen_=true;if(state.flags.checkMap){delete state.flags.checkMap;changed()}}
const spot=(ch,p)=>ch.screen(p.at[0],p.at[1])
export function drawPoints(g,ch,t){
 const goal=ch.land.goalStep()[2],fresh=state.flags.fresh||[]
 // The one you are on the way to is bigger, inside a bright ring that beats. Where something waits for you the ring is small. The others are quiet.
 for(const p of every(ch.land).map(p=>({p,lead:goal?.id===p.id})).sort((a,b)=>a.lead-b.lead||a.p.next-b.p.next)){const {p:q,lead}=p,[x,y]=spot(ch,q),big=lead||q.next
  g.save();g.globalAlpha=.8;g.fillStyle='#050608';g.beginPath();g.arc(x,y,lead?12:8,0,7);g.fill()
  if(big){const k=(t*.5)%1;g.globalAlpha=(1-k)*.9;g.strokeStyle=lead?'#fff4d8':q.color;g.lineWidth=lead?2:1.2;g.beginPath();g.arc(x,y,(lead?11:6)+(lead?22:12)*k,0,7);g.stroke()}
  if(lead){g.globalAlpha=.75+.25*Math.sin(t*3.2);g.strokeStyle='#fff4d8';g.lineWidth=1.6;g.beginPath();g.arc(x,y,11,0,7);g.stroke()}
  // New since you last looked.
  if(!lead&&fresh.length&&fresh.includes(newsOf(q)))for(const o of [0,.5]){const k=(t*.6+o)%1;g.globalAlpha=(1-k);g.strokeStyle='#ffffff';g.lineWidth=1.5;g.beginPath();g.arc(x,y,7+17*k,0,7);g.stroke()}
  g.globalAlpha=big?1:.8;g.fillStyle=g.shadowColor=q.color;g.shadowBlur=lead?14:7;g.translate(x,y);if(lead)g.scale(1.5,1.5);shape(g,q.kind,0,0);g.restore()}
}
// The rock is a broken stone, a person a head and shoulders, a place a round point.
export function shape(g,kind,x,y){g.beginPath()
 if(kind==='person'){g.arc(x,y-2.6,2.2,0,7);g.fill();g.beginPath();g.arc(x,y+4.4,4.2,Math.PI,0);g.fill()}
 else if(kind==='rock'){g.moveTo(x-5.2,y+4);g.lineTo(x-3.4,y-3.2);g.lineTo(x-.4,y-5.6);g.lineTo(x+3.6,y-2.4);g.lineTo(x+5.2,y+4);g.closePath();g.fill()}
 else if(kind==='armor'){g.moveTo(x,y-5);g.lineTo(x+4.6,y-2.6);g.lineTo(x+3.4,y+2.6);g.lineTo(x,y+5.4);g.lineTo(x-3.4,y+2.6);g.lineTo(x-4.6,y-2.6);g.closePath();g.fill()}
 else if(kind==='clan'){g.fillRect(x-3.6,y-6,1.4,12.5);g.moveTo(x-2.4,y-6);g.lineTo(x+5,y-5);g.lineTo(x+3.2,y-1.6);g.lineTo(x+5,y+1.6);g.lineTo(x-2.4,y+1.8);g.closePath();g.fill()}
 // An open eye, and a blade that stands in the ground with nobody near it (hidden.js).
 else if(kind==='eye'){g.moveTo(x-6.4,y);g.quadraticCurveTo(x,y-7.4,x+6.4,y);g.quadraticCurveTo(x,y+5.6,x-6.4,y);g.closePath();g.fill();g.save();g.shadowBlur=0;g.fillStyle='#050608';g.beginPath();g.arc(x,y-.5,2.1,0,7);g.fill();g.restore()}
 else if(kind==='lone'){g.moveTo(x-1.1,y-7);g.lineTo(x+1.3,y-5.4);g.lineTo(x+1.1,y+1.6);g.lineTo(x-1.1,y+1.6);g.closePath();g.fill();g.fillRect(x-3.6,y+1.6,7.2,1.5);g.fillRect(x-.9,y+3,1.8,3.6)}
 // A coin with its square hole.
 else if(kind==='stand'){g.arc(x,y,4,0,7);g.fill();g.save();g.shadowBlur=0;g.fillStyle='#050608';g.fillRect(x-1.3,y-1.3,2.6,2.6);g.restore()}
 else{g.arc(x,y,3.6,0,7);g.fill()}}
export const underPoint=(ch,p)=>{let best=null,bd=DOT;for(const q of every(ch.land)){const s=spot(ch,q),d=Math.hypot(s[0]-p[0],s[1]-p[1]);if(d<bd){bd=d;best=q}}return best&&{dot:true,text:best.text,color:best.color,at:best.at,pick:best.pick}}
