// The small points on the map: where magic waits, and who can teach you something. They live on the map only.
// Never a task at the top left, never a drawn map, no words on the map (Jonathan, 2026-12-22). Only with the mouse right on a
// dot: a person has a name, magic answers in signs nobody can read. Click it and the wind goes that way (chart.js under/click). The land around a point stays as dark as it was.
import {state,count,has} from './state.js'
import {offerings} from './data.js'
import {landAt,ISLES} from './territories.js'
import {ROCK} from './rock.js'
import {WOODS} from './rift.js'
import {ORDER as TAUGHT} from './forms.js'
import {readyForRift} from './arts.js'
import {LETTERS,HUNT} from './letters.js'
export const DOT=11 // how close the mouse has to be, in pixels
export const MAGIC='#c79bff',PERSON='#bfeaf6'
// The order the magics are pointed out in: one at a time, until you find more yourself.
const TURN=['castle','bell','reef','puppet','briar','lantern','basin']
const bound=m=>Object.values(state.onSword).includes(m)||Object.values(state.onArmor).includes(m)||!!state.flags['final:'+m]
const been=(x,z)=>{const l=landAt(x,z);return !!l&&!!state.flags['seen:'+l.id]}
export function points(land){
 const f=state.flags,out=[];if(!f.prologue)return out
 const add=(id,kind,at,text,next)=>out.push({id,kind,at,text,next:!!next,color:kind==='person'?PERSON:MAGIC})
 // The first step is a man in a field. Until you have met him, he is the only point there is.
 const F=land.firstStranger;if(F&&!f.strangerMet&&!f['paper:castle']&&!state.magics.length){add('stranger','person',[F[0],F[1]],'A man in the field',true);return out}
 // Magic: first the place that gives it, then the thing it wants, then the black rock that puts it in your steel.
 let first=true;const carry=[]
 for(const id of TURN){const L=LETTERS[id],m=L.magic,s=land.map.site(L.site);if(bound(m))continue
  if(!state.magics.includes(m)){if(!s)continue;const next=first;first=false;if(next||f['paper:'+id]||state.found.includes(L.site)||been(s.x,s.y))add('magic:'+m,'magic',[s.x,s.y],m+' magic',next);continue}
  const o=offerings[m];if(count(o.item)){carry.push(o.item);continue}
  const h=HUNT[m];add('hunt:'+m,'magic',[h[0],h[1]],m+' magic',true)}
 if(carry.length)add('rock','magic',[...ROCK],'The black rock',true)
 else if(f['paper:rock']&&!f.rockSeen)add('rock','magic',[...ROCK],'The black rock')
 // People.
 const at=k=>[ISLES[k][2],ISLES[k][3]]
 if(TURN.some(id=>!state.magics.includes(LETTERS[id].magic)))add('witch','person',at('witch'),'The woman of the seven flames')
 if(!f.rift&&TAUGHT.some(n=>!has(n)))add('master','person',at('master'),'The old man')
 else if(!f.rift&&!readyForRift()&&state.sins>=5)add('master','person',at('master'),'The old man')
 if(!f.rift&&readyForRift())add('woods','person',[...WOODS],'The dead in the wild woods')
 return out
}
const spot=(ch,p)=>ch.screen(p.at[0],p.at[1])
export function drawPoints(g,ch,t){
 for(const p of points(ch.land)){const [x,y]=spot(ch,p),way=state.way,on=way&&Math.hypot(way[0]-p.at[0],way[1]-p.at[1])<12
  g.save();g.strokeStyle=g.fillStyle=p.color
  g.globalAlpha=.8;g.fillStyle='#050608';g.beginPath();g.arc(x,y,8,0,7);g.fill();g.fillStyle=p.color
  if(p.next||on){const k=(t*.45)%1;g.globalAlpha=(1-k)*.8;g.lineWidth=1.2;g.beginPath();g.arc(x,y,5+13*k,0,7);g.stroke()}
  g.globalAlpha=1;g.shadowColor=p.color;g.shadowBlur=9;shape(g,p.kind,x,y);g.restore()}
}
// Magic is a round point, a person a head and shoulders.
export function shape(g,kind,x,y){g.beginPath();if(kind==='person'){g.arc(x,y-2.6,2.2,0,7);g.fill();g.beginPath();g.arc(x,y+4.4,4.2,Math.PI,0);g.fill()}else{g.arc(x,y,3.6,0,7);g.fill()}}
export const underPoint=(ch,p)=>{let best=null,bd=DOT;for(const q of points(ch.land)){const s=spot(ch,q),d=Math.hypot(s[0]-p[0],s[1]-p[1]);if(d<bd){bd=d;best=q}}return best&&{dot:true,cipher:best.kind==='magic',text:best.kind==='magic'?'':best.text,color:best.color,at:best.at}}
// Magic does not say what it is. The signs keep changing, and there are always as many, so nothing can be read out of them.
const SIGNS='#%&@$*+=<>/\\|?!{}[]^~:;01░▒▓█▚▞',LONG=15
const roll=(a,b)=>{const n=Math.sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n)}
export function drawCipher(g,x,y,t,W){
 const size=15,w=9.4,half=LONG*w/2,beat=Math.floor(t*14),torn=roll(beat,3)<.22
 x=Math.max(half+12,Math.min(W-half-12,x));g.save();g.font='400 '+size+'px "Game Mono",Menlo,Consolas,monospace';g.textAlign='center';g.textBaseline='middle'
 for(let i=0;i<LONG;i++){
  const own=Math.floor(t*(3+9*roll(i,1))+i*7),r=roll(i,own);if(r<.08)continue
  const c=SIGNS[Math.floor(roll(own,i+40)*SIGNS.length)],dx=torn&&i>4&&i<11?(roll(beat,9)-.5)*12:0,px=x-half+(i+.5)*w+dx,py=y+(r>.93?-3:r>.86?3:0)
  g.globalAlpha=.5;g.fillStyle='#ff4f6d';g.fillText(c,px-1.4,py);g.fillStyle='#5fd8ff';g.fillText(c,px+1.4,py)
  g.globalAlpha=.6+.4*r;g.shadowColor='#000';g.shadowBlur=8;g.fillStyle=MAGIC;g.fillText(c,px,py);g.shadowBlur=0}
 g.restore()
}
