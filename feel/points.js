// The small points on the map: where magic waits, and who can teach you something. They live on the map only.
// Never a task at the top left, never a drawn map (Jonathan, 2026-12-22). Point at one and it says what to do there;
// click it and the wind goes that way (chart.js under/click). The land around a point stays as dark as it was.
import {state,count,has} from './state.js'
import {magics,offerings} from './data.js'
import {landAt,ISLES} from './territories.js'
import {ROCK} from './rock.js'
import {WOODS} from './rift.js'
import {ORDER as TAUGHT} from './forms.js'
import {readyForRift} from './arts.js'
import {LETTERS,HUNT} from './letters.js'
export const MAGIC='#c79bff',PERSON='#bfeaf6'
// The order the magics are pointed out in: one at a time, until you find more yourself.
const TURN=['castle','bell','reef','puppet','briar','lantern','basin']
const bound=m=>Object.values(state.onSword).includes(m)||Object.values(state.onArmor).includes(m)||!!state.flags['final:'+m]
const been=(x,z)=>{const l=landAt(x,z);return !!l&&!!state.flags['seen:'+l.id]}
export function points(land){
 const f=state.flags,out=[];if(!f.prologue)return out
 const add=(id,kind,at,text,sub,next)=>out.push({id,kind,at,text,sub,next:!!next,color:kind==='person'?PERSON:MAGIC})
 // The first step is a man in a field. Until you have met him, he is the only point there is.
 const F=land.firstStranger;if(F&&!f.strangerMet&&!f['paper:castle']&&!state.magics.length){add('stranger','person',[F[0],F[1]],'A man in the field','He knows where the first magic sleeps',true);return out}
 // Magic: first the place that gives it, then the thing it wants, then the black rock that puts it in your steel.
 let first=true;const carry=[]
 for(const id of TURN){const L=LETTERS[id],m=L.magic,s=land.map.site(L.site);if(bound(m))continue
  if(!state.magics.includes(m)){if(!s)continue;const next=first;first=false;if(next||f['paper:'+id]||state.found.includes(L.site)||been(s.x,s.y))add('magic:'+m,'magic',[s.x,s.y],m+' magic',magics[m].sword+' Win it here',next);continue}
  const o=offerings[m];if(count(o.item)){carry.push(o.item);continue}
  const h=HUNT[m];add('hunt:'+m,'magic',[h[0],h[1]],m+' magic needs a '+o.item,h[3],true)}
 if(carry.length)add('rock','magic',[...ROCK],'The black rock','Lay the '+carry.join(' or the ')+' here, with a sword or an armor',true)
 else if(f['paper:rock']&&!f.rockSeen)add('rock','magic',[...ROCK],'The black rock','It puts magic into swords and armor')
 // People.
 const at=k=>[ISLES[k][2],ISLES[k][3]]
 if(TURN.some(id=>!state.magics.includes(LETTERS[id].magic)))add('witch','person',at('witch'),'The woman of the seven flames','She tells you what each magic does')
 if(!f.rift&&TAUGHT.some(n=>!has(n)))add('master','person',at('master'),'The old man','He teaches combat arts')
 else if(!f.rift&&!readyForRift()&&state.sins>=5)add('master','person',at('master'),'The old man','He has one more art to teach')
 if(!f.rift&&readyForRift())add('woods','person',[...WOODS],'The dead in the wild woods','They teach the last art')
 return out
}
const spot=(ch,p)=>ch.screen(p.at[0],p.at[1])
export function drawPoints(g,ch,t,text){
 for(const p of points(ch.land)){const [x,y]=spot(ch,p),way=state.way,on=way&&Math.hypot(way[0]-p.at[0],way[1]-p.at[1])<12
  g.save();g.strokeStyle=g.fillStyle=p.color
  g.globalAlpha=.8;g.fillStyle='#050608';g.beginPath();g.arc(x,y,8,0,7);g.fill();g.fillStyle=p.color
  if(p.next||on){const k=(t*.45)%1;g.globalAlpha=(1-k)*.8;g.lineWidth=1.2;g.beginPath();g.arc(x,y,5+13*k,0,7);g.stroke()}
  g.globalAlpha=1;g.shadowColor=p.color;g.shadowBlur=9;shape(g,p.kind,x,y);g.restore()}
 // What the two mean, in the corner.
 let x=26;const y=ch.H-58;for(const [kind,word,c] of [['magic','Magic',MAGIC],['person','Someone who can teach you',PERSON]]){g.save();g.globalAlpha=.95;g.fillStyle=c;shape(g,kind,x,y);g.globalAlpha=.85;g.font='400 12px "Game Mono",Menlo,Consolas,monospace';g.textAlign='left';g.textBaseline='middle';g.shadowColor='#000';g.shadowBlur=8;g.fillStyle='#d9d0ba';g.fillText(word,x+13,y+1);x+=g.measureText(word).width+44;g.restore()}
}
// Magic is a round point, a person a head and shoulders.
export function shape(g,kind,x,y){g.beginPath();if(kind==='person'){g.arc(x,y-2.6,2.2,0,7);g.fill();g.beginPath();g.arc(x,y+4.4,4.2,Math.PI,0);g.fill()}else{g.arc(x,y,3.6,0,7);g.fill()}}
export const underPoint=(ch,p)=>{let best=null,bd=14;for(const q of points(ch.land)){const s=spot(ch,q),d=Math.hypot(s[0]-p[0],s[1]-p[1]);if(d<bd){bd=d;best=q}}return best&&{text:best.text,sub:best.sub,color:best.color,at:best.at}}
