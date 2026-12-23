// The small points on the map: where magic waits, and who can teach you something. They live on the map only.
// Never a task at the top left, never a drawn map, no words on the map (Jonathan, 2026-12-22). Only with the mouse right on a
// dot: a person has a name, magic answers in signs nobody can read. Click it and the wind goes that way (chart.js under/click). The land around a point stays as dark as it was.
import {state,count,has,changed} from './state.js'
import {offerings} from './data.js'
import {ISLES} from './territories.js'
import {ROCK} from './rock.js'
import {WOODS} from './rift.js'
import {next as nextArt,price} from './heads.js'
import {TURN,done,nextMagic,ladyKnown,nextArmor,hunting} from './strength.js'
import {LETTERS,HUNT,chain,SECOND,idOf,knows,placeOf} from './letters.js'
export const DOT=11 // how close the mouse has to be, in pixels
export const MAGIC='#c79bff'
// Which magic comes when, and what counts as done: strength.js.
const bound=done
// Every kind of point has its own color (Jonathan, 2026-12-22), on the big map and the small one.
export const COLORS={Death:'#eef3f6',Darkness:'#4f86ff',Blood:'#ff4fa0',Fear:'#ffe45e',Curse:'#b266ff',Torment:'#9fdc3a',Possession:'#2fe0b5',rock:'#ff9a3c',stranger:'#bfeaf6',witch:'#ff9ed2',master:'#d9b083',woods:'#7fd0ff',armorer:'#ffb070',armor:'#e9e6da'}
// Everything there is to go to, also what you turned away from.
function every(land){
 const f=state.flags,out=[];if(!f.prologue)return out
 // of: which magics the step belongs to.
 const add=(id,kind,at,text,of)=>out.push({id,kind,at,text,of:of||[],next:false,color:COLORS[kind==='armor'?'armor':kind==='person'?id:id==='rock'?'rock':of[0]]})
 const theirs=()=>{for(const p of land.clans?.points()||[])add(...p)}
 // The first step is a man in a field. Until you have met him, he is the only point there is.
 const F=land.firstStranger;if(F&&!f.strangerMet&&!TURN.some(id=>knows(LETTERS[id].magic))){add('stranger','person',[F[0],F[1]],'A man in the field');out[0].next=true;theirs();return out}
 // Magic: first the place that gives it, then the thing it wants, then the black rock that puts it in your steel.
 const carry=[],C=chain()
 for(const id of TURN){const L=LETTERS[id],m=L.magic,s=placeOf(L,land.map);if(bound(m))continue
  if(C&&m==='Death'){
   if(C.stage==='tags'&&!C.word){if(s&&knows(m))add('magic:'+m,'magic',[s.x,s.y],m+' magic',[m]);continue}
   const id='chain:'+C.stage,o=out.find(p=>p.id===id);if(o)o.of.push(m);else add(id,'magic',[...C.at],m+' magic',[m]);continue}
  if(SECOND[m]?.at&&f['thing:'+m]&&!state.magics.includes(m)){add('second:'+m,'magic',[...SECOND[m].at],m+' magic',[m]);continue}
  if(m==='Darkness'&&f.lamps&&!state.magics.includes(m)){add('lamp:'+f.lamps,'magic',[s.x,s.y],m+' magic',[m]);continue}
  if(!state.magics.includes(m)){if(s&&knows(m))add('magic:'+m,'magic',[s.x,s.y],m+' magic',[m]);continue}
  if(count(offerings[m].item)){carry.push(m);continue}
  const h=HUNT[m];add('hunt:'+m,'magic',[h[0],h[1]],m+' magic',[m])}
 const art=nextArt()
 if(carry.length||art)add('rock','magic',[...ROCK],'The black rock',carry.length?carry:['rock'])
 else if(f['paper:rock']&&!f.rockSeen)add('rock','magic',[...ROCK],'The black rock',['rock'])
 // People.
 const at=k=>[ISLES[k][2],ISLES[k][3]]
 if(ladyKnown()&&nextMagic())add('witch','person',at('witch'),'The Lady of Seven Flames',['lady'])
 if(state.sins>0&&nextArmor()&&land.armorerAt)add('armorer','person',[...land.armorerAt],'The armorer',['armorer'])
 {const a=hunting();if(a&&land.wearersAt)add('armor:'+a,'armor',[...land.wearersAt[a]],'Better armor',['armor:'+a])}
 if(knows('master')&&!f.masterMet)add('master','person',at('master'),'The old man')
 if(!f.rift&&!f.fourth&&state.sins>3)add('woods','person',[...WOODS],'The dead in the wild woods')
 theirs()
 return out
}
// What the map shows. Exactly one magic is the next one: the one you chose, else the step you are deepest into.
// A magic you turned away from (flags.left) before doing anything for it is off the map: its letter brings it back. One you had begun stays,
// small and faint, so you can press it and go on where you were.
export function points(land){
 const f=state.flags,all=every(land),magic=all.filter(p=>p.kind==='magic'),left=f.left||[],begun=m=>state.magics.includes(m)||!!f['tried:'+m]||!!f['thing:'+m]||m==='Death'&&!!(f.reefDead||f.helm||f['paper:toll']);let on=magic.filter(p=>p.of.some(m=>!left.includes(m)));if(!on.length)on=magic
 for(const p of magic)if(!on.includes(p)&&p.of.some(begun))p.off=true
 const next=on.find(p=>p.of.includes(f.point))||on.find(p=>p.id==='rock')||on.find(p=>p.id.startsWith('hunt:'))||on[0];if(next)next.next=true
 return all.filter(p=>p.kind!=='magic'||p.off||on.includes(p))
}
// The one you were on the way to leaves the map. Its letter brings it back; if you never had a letter for it, it stays.
const leave=()=>{const f=state.flags,m=f.point;if(m&&(f['paper:'+idOf(m)]||f['paper:rite:'+m]))f.left=[...new Set([...(f.left||[]),m])];f.leftAt=state.sins;delete f.point}
// Something else is the mission now (a Sin).
export function unchoose(){leave();changed()}
// The magic you are after, as the one mission at the top left. It says as much as its letter does, and it stays through every step to the rock.
export function mission(land){
 if(state.flags.point?.startsWith('clan:'))return land.clans?.mission(state.flags.point)||null
 const m=state.flags.point,p=m&&every(land).find(p=>p.of.includes(m));if(!p)return null
 if(m==='lady')return {id:p.id,at:p.at,color:p.color,text:'Go to the Lady of Seven Flames',why:'She makes you stronger. Take a canoe to her island.'}
 if(m==='armorer')return {id:p.id,at:p.at,color:p.color,text:'Go to the armorer',why:'He knows where better armor is.'}
 if(m.startsWith('armor:'))return {id:p.id,at:p.at,color:p.color,text:state.flags['won:'+m.slice(6)]?'Take the armor':'Take the armor from the man who wears it',why:'He stands alone. Beat him.'}
 const L=LETTERS[idOf(m)],it=offerings[m]?.item,g=o=>({id:p.id,at:p.at,color:p.color,...o})
 if(p.id==='chain:tags')return g({text:'Go back to the old castle',why:'Put down the dead in the yard. Hang up their tags.'})
 if(p.id==='chain:reef')return g({text:'Row to the unlit reef',why:'Southwest of Sazanami. Somebody is waiting there.'})
 if(p.id==='chain:toll')return g({text:'Ring the bell in the old castle',why:'Three times.'})
 if(m==='Darkness'&&p.id!=='rock')return g({text:p.id.startsWith('hunt:')?'Put out the last lamp again':'Put out the '+['first','second','last'][LETTERS.reef.step()]+' lamp',why:'They come when the light goes.'})
 if(p.id.startsWith('second:'))return g({text:SECOND[m].go,why:'It glows when you are close.'})
 return p.id==='rock'?g({text:'Go to the black rock',why:it?'Lay the '+it+' on it, with a sword and an armor.':nextArt()?'Lay '+price(nextArt())+' on it.':'It is on the island in the lake.'}):p.id.startsWith('hunt:')?g({text:'Get the '+it,why:HUNT[m][3].replace(/\.?$/,'.')}):g({text:'Find '+L.find,why:L.line+'.'})
}
// A clan's nearest banner changes as you walk. That is not news.
const newsOf=p=>/^(clanpost|more):/.test(p.id)?p.of[0]:p.id
// You go for this magic now.
export function choose(m){
 const f=state.flags;if(f.point!==m)leave();f.left=(f.left||[]).filter(q=>q!==m);f.point=m;if(land_){const k=f.known||[];f.known=[...k,...points(land_).map(newsOf).filter(id=>!k.includes(id))]}delete f.checkMap;state.track=state.picked=null;land_&&(land_.lastGoal=null);changed()
}
// Called every step from game.js. Notices a point that was not there before (the line at the top left then says to look at
// the map, land.js goalStep), and clears the choice once that magic is done.
let beat=0,land_=null
export function news(land){
 if(land_!==land){land_=land;land.choose=choose;land.unchoose=unchoose;land.mission=()=>mission(land)}
 if(beat++%30)return;const f=state.flags;if(!f.prologue||land.quiet)return
 if(f.point&&!every(land).some(p=>p.of.includes(f.point))){delete f.point;delete f.left}
 if(f.left&&state.sins>(f.leftAt||0))delete f.left
 const known=f.known||[],fresh=points(land).filter(p=>!known.includes(newsOf(p)));if(!fresh.length)return
 f.known=[...known,...fresh.map(newsOf)];f.checkMap=true;land.lastGoal=null;changed();land.goalNow()
}
export function looked(land){if(!state.flags.checkMap)return;delete state.flags.checkMap;land.lastGoal=null;changed();land.goalNow()}
const spot=(ch,p)=>ch.screen(p.at[0],p.at[1])
export function drawPoints(g,ch,t){
 const list=points(ch.land),way=state.way,goal=!!ch.land.goalStep()[1],at=p=>way&&Math.hypot(way[0]-p.at[0],way[1]-p.at[1])<12,going=list.some(at)
 // The one to go to is bigger, inside a bright ring that beats. The others are small and quiet.
 for(const p of list.sort((a,b)=>a.next-b.next)){const [x,y]=spot(ch,p),lead=at(p)||p.kind!=='magic'&&!going&&p.of.includes(state.flags.point)||p.next&&!going&&(!goal||p.of.includes(state.flags.point)),big=lead||p.next
  g.save();g.globalAlpha=.8;g.fillStyle='#050608';g.beginPath();g.arc(x,y,lead?12:8,0,7);g.fill()
  if(big){const k=(t*.5)%1;g.globalAlpha=(1-k)*.9;g.strokeStyle=lead?'#fff4d8':p.color;g.lineWidth=lead?2:1.2;g.beginPath();g.arc(x,y,(lead?11:6)+(lead?22:12)*k,0,7);g.stroke()}
  if(lead){g.globalAlpha=.75+.25*Math.sin(t*3.2);g.strokeStyle='#fff4d8';g.lineWidth=1.6;g.beginPath();g.arc(x,y,11,0,7);g.stroke()}
  g.globalAlpha=big?1:p.off?.45:.8;g.fillStyle=g.shadowColor=p.color;g.shadowBlur=lead?14:7;g.translate(x,y);if(lead)g.scale(1.5,1.5);shape(g,p.kind,0,0);g.restore()}
}
// Magic is a round point, a person a head and shoulders.
export function shape(g,kind,x,y){g.beginPath();if(kind==='person'){g.arc(x,y-2.6,2.2,0,7);g.fill();g.beginPath();g.arc(x,y+4.4,4.2,Math.PI,0);g.fill()}else if(kind==='armor'){g.moveTo(x,y-5);g.lineTo(x+4.6,y-2.6);g.lineTo(x+3.4,y+2.6);g.lineTo(x,y+5.4);g.lineTo(x-3.4,y+2.6);g.lineTo(x-4.6,y-2.6);g.closePath();g.fill()}else if(kind==='clan'){g.fillRect(x-3.6,y-6,1.4,12.5);g.moveTo(x-2.4,y-6);g.lineTo(x+5,y-5);g.lineTo(x+3.2,y-1.6);g.lineTo(x+5,y+1.6);g.lineTo(x-2.4,y+1.8);g.closePath();g.fill()}else{g.arc(x,y,3.6,0,7);g.fill()}}
export const underPoint=(ch,p)=>{let best=null,bd=DOT;for(const q of points(ch.land)){const s=spot(ch,q),d=Math.hypot(s[0]-p[0],s[1]-p[1]);if(d<bd){bd=d;best=q}}return best&&{dot:true,cipher:best.kind==='magic',text:best.kind==='magic'?'':best.text,color:best.color,at:best.at,of:best.of[0]||null}}
// Magic does not say what it is. The signs keep changing, and there are always as many, so nothing can be read out of them.
const SIGNS='#%&@$*+=<>/\\|?!{}[]^~:;01░▒▓█▚▞',LONG=15
const roll=(a,b)=>{const n=Math.sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n)}
export function drawCipher(g,x,y,t,W,color=MAGIC){
 const size=15,w=9.4,half=LONG*w/2,beat=Math.floor(t*14),torn=roll(beat,3)<.22
 x=Math.max(half+12,Math.min(W-half-12,x));g.save();g.font='400 '+size+'px "Game Mono",Menlo,Consolas,monospace';g.textAlign='center';g.textBaseline='middle'
 for(let i=0;i<LONG;i++){
  const own=Math.floor(t*(3+9*roll(i,1))+i*7),r=roll(i,own);if(r<.08)continue
  const c=SIGNS[Math.floor(roll(own,i+40)*SIGNS.length)],dx=torn&&i>4&&i<11?(roll(beat,9)-.5)*12:0,px=x-half+(i+.5)*w+dx,py=y+(r>.93?-3:r>.86?3:0)
  g.globalAlpha=.5;g.fillStyle='#ff4f6d';g.fillText(c,px-1.4,py);g.fillStyle='#5fd8ff';g.fillText(c,px+1.4,py)
  g.globalAlpha=.6+.4*r;g.shadowColor='#000';g.shadowBlur=8;g.fillStyle=color;g.fillText(c,px,py);g.shadowBlur=0}
 g.restore()
}
