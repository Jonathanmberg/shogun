// Letters: written by people, found on the dead, at shrines, or handed over. Each one points somewhere a magic waits.
// Reading pauses the game. A letter carries a hand-drawn sketch: Find lets you lay it on the map yourself, then its square is the tracked lead.
// Only one lead is tracked at a time.
// A ritual, once learned at its trial, is a letter too: first find what it wants, then carry it to the black rock.
import * as THREE from 'three'
import {state,note,changed,save,count} from './state.js'
import * as sfx from './sfx.js'
import {magics,offerings} from './data.js'
import {dress,Person} from './people.js'
import {move} from './fighter.js'
import {ROCK} from './rock.js'
import {glyphs} from './ascii.js'
import {Hud} from './hud.js'
import {letterArt} from './letterart.js'
const PI=Math.PI,f=()=>state.flags
const lying=move([[900,'Death01',2.38,2.39]],{stay:true,grip:0,fade:0})
// magic: what the place gives. site: the map site that counts as found. find: the button. line: the goal while searching.
export const LETTERS={
 castle:{magic:'Death',site:'Ruined Castle',title:'Orders, never sent',to:'To the garrison of the old castle',
  text:'You are struck from the rolls. No rice will come. No relief will come.\n\nIf the courtyard bell rings, do not answer it. It has no clapper.\n\nThe castle stands south of Hinata, where the road gives up before the black sand. Nobody will look for you there. That is the point.',
  sign:'K., for the Commander',find:'the old castle',line:'Search south of Hinata for the old castle'},
 reef:{magic:'Darkness',site:'Blind Reef',title:'A ferryman to his son',to:'Kenta,',
  text:'If I am not home by the new moon, do not row after me.\n\nThe reef southwest of the harbor has no lamp. Men go out there to hide, and come back unable to see their own hands.\n\nI went to bring back your uncle. Sell the boat. Do not sell it to',
  sign:'[the rest is torn away]',find:'the unlit reef',line:'Row southwest of Sazanami to the unlit reef'},
 basin:{magic:'Blood',site:'Red Basin',title:'A widow’s letter',to:'To whoever takes my husband’s body',
  text:'He went to the red water south of the Tsukimi gates, a little west, where the rocks make a bowl. He said the sea there was warm. He said it tasted of iron.\n\nHe came back once. He would not let the children near him.\n\nIf you go, do not bleed in it.',
  sign:'Haru, of the nets',find:'the red water',line:'Search the sea south of the Tsukimi gates for the red water'},
 bell:{magic:'Fear',site:'White Bell',title:'A monk’s letter, never sent',to:'Elder brother,',
  text:'The bell on the cold ridge east of Snowfield Pass rang by itself again. Nobody stands near it. The ones who did are still standing there.\n\nI have stopped going up. I hear it anyway.\n\nI am not afraid. Write back and tell me I am not afraid.',
  sign:'Jōen',find:'the bell on the ridge',line:'Climb east of Snowfield Pass to the bell'},
 lantern:{magic:'Curse',site:'Split Lantern',title:'Orders, sealed in wax',to:'To the captain of the granary',
  text:'The lantern keepers on the island northeast of Kiyomi Harbor have stopped paying. Do not send men. Men who go there come back with a second shadow, and the shadow does not come back with them.\n\nLet the island rot. Strike its name from the ledger.',
  sign:'by the hand of Daigo’s steward',find:'the lantern island',line:'Sail northeast of Kiyomi Harbor to the lantern island'},
 briar:{magic:'Torment',site:'Briar Isle',title:'A letter kept in a rice jar',to:'Mother,',
  text:'They make us row the drowned out to the island of thorns, south of here across the water. We tie them to the briars so they cannot walk back.\n\nLast night one of them untied me.\n\nDo not wait for me at the shore.',
  sign:'Your son, Daisuke',find:'the island of thorns',line:'Cross the water south of Shiori to the island of thorns'},
 puppet:{magic:'Possession',site:'Puppet Isle',title:'Pinned under a bowl',to:'To the next one who carves for them',
  text:'Do not go to the island south of the River Outpost, past the coast. The theatre there has no audience. The masks wear the players.\n\nI gave them my face so they would let me row home. I am writing this with someone else’s hands.\n\nIf the strings go slack, run.',
  sign:'[no name. The ink is not ink.]',find:'the theatre island',line:'Sail south of the River Outpost to the theatre island'},
 rock:{rock:true,title:'My master’s letter',to:'Tetsu,',
  text:'The anvil only hardens what is already there. What you saw me bring back was not forged.\n\nThere is a black rock on the island in the middle of the lake, behind the shrine with the red gate. It takes what you give it. Then it takes a little more.\n\nDo not follow me. Look after the forge.',
  sign:'Your master, who did not come back',find:'the black rock',line:'Search the lake island for the black rock'}
}
// Where the ones a ritual wants are found. The region is drawn around this, never on the enemy.
const HUNT={Blood:[1320,830,'the war camps','Captains, at the war camps east of Mizu'],Death:[570,750,'the ruined castle','A Hollow Captain, in the small hours, in the ruined castle'],Darkness:[709,83,'Snowfield Pass','A masked one, at Snowfield Pass'],Fear:[709,83,'Snowfield Pass','A mourner, at Snowfield Pass'],
 Curse:[1275,175,'Kanzan Range','A puppet, on Kanzan Range'],Torment:[826,343,'the still water','A drowned one, in the Kirisawa Marshes'],Possession:[1628,357,'the fortress','A Hatamoto, at Higashi Fortress']}
const riteText={Death:'It wants a jaw that still tries to say its name.',Darkness:'It wants a wick that burns dark.',Blood:'It wants a heart that has not stopped.',Fear:'It wants a tongue that moves when somebody lies.',Curse:'It wants the doll that lives inside a puppet.',Torment:'It wants a rope that never dries.',Possession:'It wants a face. Not yours. Not yet.'}
const bound=m=>Object.values(state.onSword).includes(m)||Object.values(state.onArmor).includes(m)
// Written orders the Sins send to their officers (missions.js fills this): taking one unlocks that Sin.
export const ORDERS={}
export function letter(id){
 if(LETTERS[id])return LETTERS[id];if(ORDERS[id])return ORDERS[id];const m=id.slice(5),o=offerings[m],h=HUNT[m]
 return {rite:m,title:'The ritual of '+m,to:'What the rock wants',text:riteText[m]+' '+o.item+'.\n\n'+o.how+' '+o.where+'\n\nLay it on the black rock in the lake, with a sword or armor beside it. Then pay what it asks. It always asks.',sign:'[copied from the stones of '+magics[m].site+']'}
}
const ROCKC='#a89fb5',color=id=>{const L=letter(id);return L.color?L.color:L.order?'#ff5f4d':L.rock?ROCKC:magics[L.rite||L.magic].color}
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return ()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return ((h^=h>>>16)>>>0)/4294967296}}
const seenRock=()=>!!f().rockSeen||state.found.includes('Mizu Shrine')
// What the button does now. {find, line, key, target:[x,z]} needs a sketch placed (key) and then tracks its square;
// {find, line, at} tracks an exact place; {done} is finished.
function step(id){
 const L=letter(id);if(L.verse)return {done:'A circle on your map',find:'it'};if(L.order)return state.flags['sin:'+L.order]?{done:'Dead'}:{find:L.find,line:L.line,at:L.at}
 const rockStep=line=>seenRock()?{find:'the Black Rock',line,at:[...ROCK]}:{find:'the Black Rock',line,key:'rock',target:[...ROCK]}
 if(L.rite){const m=L.rite,o=offerings[m];if(bound(m)||f()['final:'+m])return {done:'Done'};if(!count(o.item)){const h=HUNT[m];return {find:h[2],line:'Take a '+o.item+'. '+h[3],key:'hunt:'+m,target:[h[0],h[1]]}}
  return rockStep('Bring the '+o.item+' to the Black Rock')}
 if(L.rock)return seenRock()?{done:'Found'}:rockStep(L.line)
 if(state.found.includes(L.site))return {done:'Found'};const s=landRef.map.site(L.site);return {find:L.find,line:L.line,key:id,target:[s.x,s.y]}
}
const placed=key=>!!f()['sketch:'+key]
// ---------------- sketch maps ----------------
// A square of the land drawn by hand: coast, water, roads, high ground and trees, with an ink cross near the place.
const H=150,sketches={}
function sketch(key,target,id){
 if(sketches[key])return sketches[key];const map=landRef.map,rnd=hash('sketch:'+key),a=rnd()*PI*2,d=H*(.22+.2*rnd()),cx=target[0]+Math.cos(a)*d,cz=target[1]+Math.sin(a)*d
 const px=256,cv=document.createElement('canvas');cv.width=cv.height=px;const g=cv.getContext('2d'),m=px/(2*H),X=x=>(x-cx+H)*m,Z=z=>(z-cz+H)*m
 g.fillStyle='#bfa77c';g.fillRect(0,0,px,px);const grad=g.createRadialGradient(px/2,px/2,px*.2,px/2,px/2,px*.75);grad.addColorStop(0,'#0000');grad.addColorStop(1,'#4a32186b');g.fillStyle=grad;g.fillRect(0,0,px,px)
 g.textAlign='center';g.textBaseline='middle';g.font='bold 9px "Game Mono",Menlo,monospace';const cell=7.5
 for(let j=cell/2;j<px;j+=cell)for(let i=cell/2;i<px;i+=cell){const x=cx-H+i/m,z=cz-H+j/m,h=map.height(x,z),r=rnd()
  let ch='',al=.8;if(h<-.1){let coast=false;for(const [u,v] of [[6,0],[-6,0],[0,6],[0,-6]])if(map.height(x+u,z+v)>0)coast=true;if(coast){ch='~';al=.95}else if(r<.18){ch='-';al=.35}}
  else if(map.road(x,z)>.22){ch='•';al=1}else{const s=map.slope(x,z),t=map.type(x,z);if(s>.85||h>32)ch=r<.5?'^':'';else if(t==='forest'||t==='bamboo')ch=r<.4?'♣':'';else if(r<.05)ch=',';al=.7}
  if(ch){g.globalAlpha=al;g.fillStyle='#2e2213';g.fillText(ch,i+(r-.5)*1.5,j)}}
 // The cross is drawn from memory: close, not exact.
 const jx=target[0]+(rnd()-.5)*30,jz=target[1]+(rnd()-.5)*30,x0=X(jx),z0=Z(jz);g.globalAlpha=.9;g.strokeStyle='#6d1712';g.lineWidth=2.6;g.lineCap='round';g.beginPath();g.moveTo(x0-7,z0-6);g.lineTo(x0+7,z0+7);g.moveTo(x0+7,z0-7);g.lineTo(x0-6,z0+7);g.stroke()
 g.globalAlpha=.7;g.strokeStyle='#2e2213';g.lineWidth=1.5;g.strokeRect(3,3,px-6,px-6);g.globalAlpha=.8;g.font='italic 11px Spectral,Georgia,serif';g.fillStyle='#2e2213';g.textAlign='left';g.fillText('N ↑',10,14)
 return sketches[key]={cx,cz,canvas:cv,color:color(id)}
}
// ---------------- the reading view ----------------
let view=null,closing=null,landRef=null,placing=null
function css(){
 const s=document.createElement('style');s.textContent=`
#letter{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:radial-gradient(ellipse at center,#000c 0,#000f 75%);animation:letterIn .35s}
#letter[hidden]{display:none}
/* Round 3: a real sheet of paper, printed in letters like the wanted poster. The paper, its torn edge and the seal are drawn in glyphs (paperArt). */
#letter .paper{position:relative;width:min(760px,90vw);max-height:92vh;overflow:auto;scrollbar-width:none;padding:50px 70px 74px;color:#23170e;background:transparent center/100% 100% no-repeat;
 font:600 16px/1.6 "Game Mono",Menlo,monospace;letter-spacing:.01em;text-shadow:.35px .25px 0 #23170e66,0 0 .7px #23170e99;filter:drop-shadow(0 26px 50px #000)}
#letter h1{margin:0 0 4px;font:700 11.5px/1.3 "Game Mono",Menlo,monospace;letter-spacing:5px;text-transform:uppercase;color:#6b4320}
#letter h1::after{content:"";display:block;margin-top:7px;height:9px;opacity:.55;background:repeating-linear-gradient(90deg,#6b4320 0 5px,transparent 5px 9px);-webkit-mask:linear-gradient(#000 0 2px,transparent 2px)}
#letter .to{margin:16px 0 12px;color:#3c2410}
#letter .body p{margin:0 0 11px}
#letter .sign{position:relative;margin:16px 0 0;padding-right:4px;text-align:right;color:#4a2e16;min-height:44px}
#letter .seal{position:absolute;left:-14px;bottom:-40px;width:104px;height:104px;transform:rotate(-9deg);mix-blend-mode:multiply;opacity:.9;pointer-events:none}
#letter .seal.faded{opacity:.42;transform:rotate(14deg)}
#letter .sketch{display:block;width:170px;height:170px;margin:16px auto 0;transform:rotate(-2.2deg);filter:sepia(.75) contrast(1.15) brightness(.9);mix-blend-mode:multiply}
#letter .bar{display:flex;justify-content:space-between;align-items:center;gap:20px;margin-top:22px;padding-top:12px;border-top:1px dashed #6b432070;font:500 11px/1.2 "Game Mono",Menlo,monospace;letter-spacing:2px;color:#6b4320;text-shadow:none}
#letter button.find{font:700 12.5px/1.2 "Game Mono",Menlo,monospace;letter-spacing:2px;text-transform:uppercase;color:#8e1d12;background:none;border:0;padding:6px 2px;cursor:pointer;text-align:right}
#letter button.find:hover{text-decoration:underline;text-underline-offset:4px}
#letter button.find:disabled{color:#7a6448;cursor:default;text-decoration:none}
#letter button.find kbd{font:inherit;color:#23170e;margin-right:8px}#letter button.find kbd::before{content:"["}#letter button.find kbd::after{content:"]"}
#placing{position:fixed;left:0;right:0;top:10vh;z-index:5;text-align:center;font:400 11px/1.4 "Game Mono",Menlo,monospace;letter-spacing:2px;opacity:.8;color:#e9d9b2;text-shadow:0 0 10px #000,0 0 4px #000;pointer-events:none}
body.reading #place,body.reading #toasts,body.reading #gains{visibility:hidden}
@keyframes letterIn{from{opacity:0}to{opacity:1}}`
 document.head.append(s)
 view=document.createElement('div');view.id='letter';view.hidden=true;document.body.append(view)
 view.addEventListener('pointerdown',e=>{if(!e.target.closest('.paper'))close()})
}
// ---------------- the paper, in letters ----------------
// Old paper like the wanted poster: a warm sheet of glyph cells, worn darker toward the edge, a ragged edge of heavier
// characters where it was torn, fibres past it, and a stain or two. Drawn to the sheet's size once it is laid out.
function paperArt(w,h,seed,torn){
 const k=Math.min(2,devicePixelRatio||1),c=document.createElement('canvas');c.width=Math.ceil(w*k);c.height=Math.ceil(h*k);const g=c.getContext('2d');g.scale(k,k)
 const R=hash('paper:'+seed),cw=7,ch=11,cols=Math.ceil(w/cw),rows=Math.ceil(h/ch),walk=(n,max)=>{const a=[];let v=1+R()*2;for(let i=0;i<n;i++){v+=(R()-.5)*1.3;if(R()<.06)v+=R()*2.4;v=Math.max(.6,Math.min(max,v));a.push(Math.round(v))}return a}
 const top=walk(cols,3),bot=walk(cols,torn?5:3),lef=walk(rows,2.4),rig=walk(rows,torn?4:2.4),inside=(i,j)=>i>=0&&j>=0&&i<cols&&j<rows&&j>=top[i]&&j<rows-bot[i]&&i>=lef[j]&&i<cols-rig[j]
 const stains=[0,1,2].map(()=>({x:R()*w,y:R()*h,r:40+R()*90,k:.25+R()*.4}))
 g.textBaseline='top';g.font='bold 10px "Game Mono",Menlo,monospace'
 const fine='.,:;-=+',heavy='#%&8@$',fib=",.'`~"
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const x=i*cw,y=j*ch
  if(!inside(i,j)){if((inside(i-1,j)||inside(i+1,j)||inside(i,j-1)||inside(i,j+1))&&R()<.45){g.fillStyle='#e2bf86';g.globalAlpha=.55;g.fillText(fib[Math.floor(R()*fib.length)],x,y)}continue}
  const edge=!inside(i-1,j)||!inside(i+1,j)||!inside(i,j-1)||!inside(i,j+1),e=Math.min(i-lef[j],cols-rig[j]-1-i,j-top[i],rows-bot[i]-1-j)
  let stain=0;for(const q of stains){const d=Math.hypot(x-q.x,y-q.y);if(d<q.r)stain=Math.max(stain,q.k*(1-d/q.r))}
  const worn=Math.max(0,1-e/5)*.5+stain,l=.92-worn*.3-R()*.018
  g.globalAlpha=1;g.fillStyle=`rgb(${Math.round(239*l)},${Math.round(200*l)},${Math.round(141*l)})`;g.fillRect(x,y,cw+.5,ch+.5)
  if(edge){g.fillStyle='#5a3417';g.globalAlpha=.55+R()*.35;g.fillText(heavy[Math.floor(R()*heavy.length)],x,y);continue}
  if(R()<.16+worn*.7){g.fillStyle='#9a6a33';g.globalAlpha=.12+R()*.22+worn*.35;g.fillText(fine[Math.floor(R()*fine.length)],x,y)}
 }
 return c.toDataURL()
}
// A seal pressed in red ink: a ring of glyphs, the character in the middle in a brush hand, the paper showing through.
function sealArt(ch,seed){
 const S=208,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),R=hash('seal:'+seed),m=S/2
 g.fillStyle='#a3241b';g.textAlign='center';g.textBaseline='middle';g.font='bold 15px "Game Mono",Menlo,monospace'
 for(let i=0;i<54;i++){const a=i/54*Math.PI*2,r=86+R()*3;g.globalAlpha=.65+R()*.35;g.fillText('#@%&'[Math.floor(R()*4)],m+Math.cos(a)*r,m+Math.sin(a)*r)}
 for(let i=0;i<40;i++){const a=i/40*Math.PI*2;g.globalAlpha=.45;g.fillText(':',m+Math.cos(a)*70,m+Math.sin(a)*70)}
 g.globalAlpha=.95;g.font='112px "Yuji Syuku","Hiragino Mincho ProN",serif';g.fillText(ch,m,m+6)
 g.globalCompositeOperation='destination-out';for(let i=0;i<260;i++){g.globalAlpha=.35+R()*.6;g.beginPath();g.arc(R()*S,R()*S,.6+R()*2.2,0,Math.PI*2);g.fill()}
 return c.toDataURL()
}
// Lays the paper under a sheet once it has its size.
function dress_(p,seed,torn){requestAnimationFrame(()=>{const r=p.getBoundingClientRect();if(r.width>10)p.style.backgroundImage=`url(${paperArt(r.width,Math.max(r.height,p.scrollHeight),seed,torn)})`})}
const seal=(ch,seed,faded)=>{const i=document.createElement('img');i.className='seal'+(faded?' faded':'');i.src=sealArt(ch,seed);return i}
// A note with no lead (hud.letter): the same paper, read and put down.
export function sheetNote(title,text){
 if(!view)css();const E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
 const p=E('div','paper'),body=E('div','body');for(const para of String(text).split('\n\n'))body.append(E('p','',para))
 const bar=E('div','bar');bar.append(E('span','','E · Esc   put it down'))
 const sg=E('div','sign');sg.append(seal('封',title,true));p.append(letterArt('note',Math.min(620,innerWidth*.9-140)),E('h1','',title),body,sg,bar);view.replaceChildren(p);view.hidden=false;dress_(p,title,true);document.body.classList.add('reading');if(landRef)landRef.reading=true
 return new Promise(r=>{closing=v=>{document.body.classList.remove('reading');if(landRef)landRef.reading=false;r(v)}})
}
Hud.prototype.letter=function(title,text){return sheetNote(title,text)}
function close(choice){if(!closing)return;const r=closing;closing=null;view.hidden=true;r(choice)}
// Registered when the module loads, before the menu and the dialogue boxes, so nothing else hears keys while a letter is open or a sketch is being laid.
addEventListener('keydown',e=>{
 // The sketch only takes keys while the map is open in front of you. Closed any other way, placing ends and W A S D walk again (round 3 bug).
 if(placing&&!closing){const M=menu();if(!M?.open||M.tab!==1){if(placing.shown)stopPlacing('');return}
  const k=e.code,d={KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0],KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1]}[k]
  if(k==='Escape'){stopPlacing('');e.preventDefault();e.stopImmediatePropagation()}else if(d){const v=e.shiftKey?24:8;placing.x+=d[0]*v;placing.z+=d[1]*v;placing.keyed=true;e.preventDefault();e.stopImmediatePropagation()}return}
 if(!closing)return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return
 if(['KeyF','Enter','NumpadEnter'].includes(e.code)){const b=view.querySelector('button.find');if(b&&!b.disabled)b.click()}
 else if(['KeyE','Escape','Space'].includes(e.code))close()},true)
export const reading=()=>!!closing
export const isPlacing=()=>!!placing
// For scripted tests only.
export const _test={get placing(){return placing},sketch:key=>sketches[key]||rebuild(key),step:id=>step(id)}
// What he says to himself when he puts it down. Once for each, in his own voice, and nothing at all without a recording.
const THOUGHT={castle:'Nobody came for them either.',reef:'He never sold the boat.',basin:'I will bleed in it anyway.',bell:'He was afraid.',lantern:'They strike out men like numbers.',briar:'I will cut him loose.',puppet:'Not his hands. Then whose?',isle_master:'Eleven men. Sitting down.',isle_witch:'Then she can tell me what I am carrying.',isle_ring:'Let somebody come.',order:'I know that hand. I used to take its orders.',poster:'Dead, it says. They already did that.'}
export function thought(id){const k=String(id).startsWith('order')?'order':id,t=THOUGHT[k],F=f();if(!t||F['thought:'+k])return;
 // Fetched here and not at the top: voice.js reaches back to this file, and the game would not start.
 import('./voice.js').then(({say,voiced})=>{if(!voiced(t,'You'))return;F['thought:'+k]=true;setTimeout(()=>say({who:'You',text:t}),450)})}
// Shows a letter and waits until it is put down.
export function read(id){
 if(!view)css();const L=letter(id),s=step(id),E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
 const p=E('div','paper'),body=E('div','body');for(const para of L.text.split('\n\n'))body.append(E('p','',para))
 const btn=E('button','find'),on=f().seek===id&&!s.done,verb=s.done?'':s.key&&!placed(s.key)?'Find':'Track'
 if(s.done){btn.disabled=true;btn.textContent=s.done}else if(on){btn.disabled=true;btn.textContent='Tracking · '+s.find}else btn.append(E('kbd','','F'),document.createTextNode(verb+' '+s.find))
 btn.onclick=e=>{e.stopPropagation();close(verb==='Find'?'find':'track')}
 const bar=E('div','bar');bar.append(E('span','','E · Esc   put it down'),btn)
 const torn=L.sign.startsWith('['),sg=E('div','sign',torn?L.sign:'— '+L.sign);sg.append(seal(L.order?'令':torn?'封':'印',id,torn))
 p.append(letterArt(id,Math.min(620,innerWidth*.9-140),L.order?'#a3241b':'#8e1d12'),E('h1','',L.title),E('div','to',L.to),body,sg)
 if(s.key){const k=sketch(s.key,s.target,id),c=document.createElement('canvas');c.className='sketch';c.width=c.height=256;c.getContext('2d').drawImage(k.canvas,0,0);p.append(c)}
 p.append(bar);view.replaceChildren(p);view.hidden=false;dress_(p,id,torn);document.body.classList.add('reading');if(landRef)landRef.reading=true
 return new Promise(r=>{closing=v=>{document.body.classList.remove('reading');if(landRef)landRef.reading=false;r(v)}}).then(v=>{if(v==='track')seek(id);else if(v==='find')startPlacing(id);thought(id);return v})
}
// One lead at a time: tracking another letter replaces the last.
export function seek(id){if(letter(id).order){state.track=letter(id).order;f().seek=null;if(landRef)landRef.lastGoal=null;changed();save();return}const s=step(id);f().seek=id;state.track='letter:'+id;if(landRef){trail(id);landRef.lastGoal=null;landRef.hud.toast('Tracking: '+s.find+'.')}changed();save()}
// The gold trail: to the edge of a laid sketch, or to an exact place.
function trail(id){const L=landRef,w=L.way,g=goals(L).find(g=>g.id==='letter:'+id);if(!w)return;if(!g)return w.clear();const P=L.player.pos,pt=g.edge?g.edge(P):g.at;if(w.set(pt[0],pt[1]))w.plan(P)}
// ---------------- laying a sketch on the map ----------------
const menu=()=>landRef?.menu
function startPlacing(id){
 const s=step(id);if(!s.key)return;placing={id,key:s.key,target:s.target,t0:performance.now(),x:null,z:null}
 // The letter may be open inside a scene: wait until the menu can open.
 const go=()=>{const M=menu();if(!placing||!M)return;if(performance.now()-placing.t0>8000)return stopPlacing('');if(M.open){if(M.tab!==1)M.go(1)}else if(!landRef.busy)M.toggle(true,1);if(!M.open||M.tab!==1)return setTimeout(go,120);const ch=M.chart;placing.x??=ch.view?.x??1000;placing.z??=ch.view?.y??650;placing.t0=performance.now();placing.shown=true;tip()}
 go()
}
function tip(){let t=document.querySelector('#placing');if(!placing){t?.remove();return}if(!t){t=document.createElement('div');t.id='placing';document.body.append(t)}t.textContent='Lay the sketch where it belongs · Esc'}
function stopPlacing(msg){placing=null;tip();if(msg)landRef.hud.toast(msg)}
// Hooks for the map (chart.js): draws laid sketches and the one being placed, and swallows clicks while placing.
const hooks={
 click(){return !!placing},
 draw(g,chart,t){
  const F=f(),M=menu();if(placing&&(!M?.open||M.tab!==1)&&placing.t0<performance.now()-500)stopPlacing('')
  const tracked=F.seek&&step(F.seek),put=(k,x,z,alpha,glow)=>{const [sx,sy]=chart.screen(x-H,z-H),w=2*H*chart.view.k;g.save();g.globalAlpha=alpha;g.drawImage(k.canvas,sx,sy,w,w);if(glow){g.globalAlpha=.55+.3*Math.sin(t*2.6);g.strokeStyle='#f0b43c';g.lineWidth=1.6;g.shadowColor='#f0b43c';g.shadowBlur=12;g.strokeRect(sx,sy,w,w)}g.restore()}
  // Every sketch laid down stays part of the map; only the tracked one is bright.
  for(const k of Object.keys(F))if(k.startsWith('sketch:')){const key=k.slice(7),sk=sketches[key]||rebuild(key);if(!sk)continue;const on=!!tracked&&tracked.key===key;put(sk,sk.cx,sk.cz,on?.72:.28,on)}
  if(!placing)return;const p=placing,sk=sketch(p.key,p.target,p.id)
  if(chart.mouse&&p.lastMouse&&(p.lastMouse[0]!==chart.mouse[0]||p.lastMouse[1]!==chart.mouse[1]))p.keyed=false
  if(chart.mouse&&!p.keyed){const [x,z]=chart.world(chart.mouse);p.x=x;p.z=z}p.lastMouse=chart.mouse&&[...chart.mouse]
  // Lost for too long: the right square shows itself, faintly.
  if(performance.now()-p.t0>35000){const [sx,sy]=chart.screen(sk.cx-H,sk.cz-H),w=2*H*chart.view.k;g.save();g.globalAlpha=.35+.25*Math.sin(t*3);g.strokeStyle='#ffffff';g.lineWidth=2;g.shadowColor='#ffffff';g.shadowBlur=18;g.strokeRect(sx,sy,w,w);g.restore()}
  put(sk,p.x,p.z,.62,false)
  if(Math.hypot(p.x-sk.cx,p.z-sk.cz)<40){f()['sketch:'+p.key]=true;const id=p.id;stopPlacing('');sfx.play('ui_close',{force:true});seek(id);chart.onPick?.();landRef.hud.toast('The sketch fits. It is part of your map now.')}
 }
}
// A sketch laid down in an earlier session: draw it again from what the letters know.
function rebuild(key){
 if(key==='rock')return sketch('rock',[...ROCK],'rock');if(key.startsWith('hunt:')){const m=key.slice(5),h=HUNT[m];return h&&sketch(key,[h[0],h[1]],'rite:'+m)}
 const L=LETTERS[key];if(!L?.site)return null;const s=landRef.map.site(L.site);return sketch(key,[s.x,s.y],key)
}
// Where the gold trail stops: the edge of the square on the side the player comes from.
const edge=sk=>p=>{const dx=p.x-sk.cx,dz=p.z-sk.cz,k=Math.max(Math.abs(dx),Math.abs(dz));if(k<H*.95)return [p.x,p.z];const s=H*.97/k;return [sk.cx+dx*s,sk.cz+dz*s]}
// ---------------- goals (land.goals adds these) ----------------
export function goals(land){
 const out=[],map=land.map,F=f(),id=F.seek
 if(id&&(F['paper:'+id]||id.startsWith('rite:'))){const s=step(id),c=color(id);if(s.done);else if(s.at)out.push({id:'letter:'+id,text:s.line,at:s.at,color:c,name:s.find});else if(placed(s.key)){const sk=sketch(s.key,s.target,id);out.push({id:'letter:'+id,text:s.line,at:[sk.cx,sk.cz],r:H,color:c,name:s.find,paint:()=>{},edge:edge(sk)})}}
 // A trial place you have walked into stays a goal until its ritual is known.
 for(const [lid,L] of Object.entries(LETTERS)){if(L.rock||!L.magic)continue;const m=L.magic;if(!state.magics.includes(m)&&state.found.includes(L.site)&&F['paper:'+lid]){const s=map.site(L.site);out.push({id:'trial:'+m,text:'Face the trial at '+L.site,at:[s.x,s.y],color:magics[m].color,name:L.site})}}
 return out
}
// ---------------- the golden bird ----------------
// Sometimes, near something worth finding, a small gold bird flies past toward it.
function bird(land,from,to){
 const g=new THREE.Group(),m=glyphs(new THREE.MeshBasicMaterial({color:'#ffcf5a',side:THREE.DoubleSide,transparent:true}),{cell:[.04,.06],space:'rest'}),wing=new THREE.BufferGeometry();wing.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,.55,0,-.12,.1,0,-.32],3))
 const l=new THREE.Mesh(wing,m),r=new THREE.Mesh(wing,m);r.scale.x=-1;const body=new THREE.Mesh(new THREE.SphereGeometry(.09,5,4),m);body.scale.z=2.2;g.add(l,r,body);g.scale.setScalar(.6);land.scene.add(g)
 const dir=new THREE.Vector3(to[0]-from.x,0,to[1]-from.z).normalize(),p=from.clone().add(new THREE.Vector3(-dir.z*2.5,3.2,dir.x*2.5)).sub(dir.clone().multiplyScalar(4));g.rotation.y=Math.atan2(dir.x,dir.z);let t=0
 const fly=dt=>{t+=dt;p.addScaledVector(dir,dt*7);p.y+=dt*(t>3.2?2.2:Math.sin(t*1.7)*.4);g.position.copy(p);const a=Math.sin(t*16)*.9;l.rotation.z=a;r.rotation.z=-a;m.opacity=Math.min(1,t*2,Math.max(0,(4.6-t)));if(Math.random()<dt*14)land.effects.burst(p.clone(),{count:1,color:'#ffd98a',speed:.2,up:-.2,fall:.4,life:.9,size:.06})
  if(t>4.6){land.scene.remove(g);wing.dispose();body.geometry.dispose();m.dispose();land.systems.splice(land.systems.indexOf(fly),1)}}
 land.systems.push(fly);return g
}
// ---------------- getting a letter ----------------
// Soldiers who carry a letter: when one of them dies, the letter stays on him (and on the ground after he is gone) until taken.
// carry(): an officer whose letter is left on his body (missions.js uses it for the Sins' orders).
export function carry(id,how){if(!CARRIERS.some(c=>c.id===id))CARRIERS.push({id,how,group:'(order) '+id})}
const CARRIERS=[{id:'lantern',group:'camp Granary Camp',how:'A lacquered tube inside his armor. The seal is Daigo’s.'},{id:'basin',group:'camp Shore Camp',how:'Folded inside his armor. Not his. He took it from somebody.'}]
export function letters(land){
 for(const id of Object.keys(LETTERS))if(id.startsWith('isle_'))carry(id,'Folded inside his sleeve.')
 landRef=land;land.letters=hooks;const {hud,fight,effects:fx}=land
 // Hands the letter over and opens it at once. Kept in the journal, where it can be read again.
 land.paper=async(id,how)=>{
  if(String(id).startsWith('order:'))land.orderRead_=Date.now()
  hud.scene()
  const L=letter(id),first=!f()['paper:'+id];if(!id.startsWith('rite:'))f()['unread:'+id]=true;f()['paper:'+id]=state.days+1
  if(first){if(!L.rite)note(L.title,L.to+' '+L.text.replace(/\n+/g,' ')+' '+(L.sign.startsWith('[')?L.sign:'— '+L.sign));const j=state.journal.find(j=>j.title===L.title);if(j)j.paper=id;hud.float(L.title);changed();save()}
  // Until it has been opened, it is unread: quitting on its line shows it again next time (QA r1 #17).
  if(!id.startsWith('rite:')){f()['unread:'+id]=true;save()}
  if(how)await hud.say('',how);hud.close();await read(id);delete f()['unread:'+id];save()
 }
 land.readLetter=id=>read(id)
 // Called when a ritual is learned for the first time (stories.js learned): its name, then its page.
 land.ritual=m=>{hud.land(m,'You know its name now',magics[m].color);land.after(2.6,()=>land.paper('rite:'+m))}
 const near=(x,z,r)=>Math.hypot(land.player.pos.x-x,land.player.pos.z-z)<r,calm=(x,z,r=16)=>!fight.alive.some(e=>e.aware&&!e.ally&&Math.hypot(e.pos.x-x,e.pos.z-z)<r)
 const lying_=[]
 // A letter lying in the world glows a little and gives off warm specks, so it is seen from the high camera.
 const halo=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff1c8');r.addColorStop(.25,'#ffd98a88');r.addColorStop(1,'#ffd98a00');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})()
 const glow=(x,z,flag)=>{const h=land.world.height(x,z),m=glyphs(new THREE.MeshBasicMaterial({color:'#f4dfae',side:THREE.DoubleSide}),{cell:[.028,.044],space:'rest',gap:.35}),p=new THREE.Group()
  // A folded sheet: three leaves standing half open, tied, with a red seal on the front.
  for(const [i,a] of [[-1,.5],[0,-.32],[1,.42]].map((q,i)=>[q[0],q[1]])){const l=new THREE.Mesh(new THREE.PlaneGeometry(.23,.44),m);l.position.set(i*.2,.24,Math.abs(a)*.06);l.rotation.y=a;p.add(l)}
  {const s=new THREE.Mesh(new THREE.CircleGeometry(.065,14),new THREE.MeshBasicMaterial({color:'#c22a1d',side:THREE.DoubleSide}));s.position.set(0,.2,.07);s.rotation.y=-.32;p.add(s)}
  p.rotation.set(-.5,(Math.atan2(land.player.pos.x-x,land.player.pos.z-z)||0),0);p.position.set(x,h+.05,z);land.scene.add(p)
  // A warm haze over the paper, seen through the grass: no beam, only a light that breathes.
  const hm=new THREE.SpriteMaterial({map:halo,transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,opacity:.5}),s=new THREE.Sprite(hm);s.scale.set(1.9,1.9,1);s.position.set(x,h+.45,z);s.renderOrder=5;land.scene.add(s)
  let t=Math.random()*6,spark=0;return {tick(dt){const on=!f()['paper:'+flag];p.visible=s.visible=on;if(!on)return;t+=dt;const k=.5+.5*Math.sin(t*2.4);m.color.setRGB(.85+.15*k,.72+.14*k,.48+.18*k);hm.opacity=.22+.26*k;spark-=dt;if(spark<=0&&near(x,z,45)){spark=.09+Math.random()*.12;fx.burst(new THREE.Vector3(x+(Math.random()-.5)*.6,h+.35,z+(Math.random()-.5)*.6),{count:1,color:'#ffd98a',speed:.3,up:1.6,fall:-.6,life:1.6,size:.1})}},
   remove(){land.scene.remove(p);land.scene.remove(s);for(const q of p.children)q.geometry.dispose();m.dispose();hm.dispose()}}}
 const glowing=(c,x,z,flag)=>{const q=glow(x,z,flag);c.tick(dt=>q.tick(dt));const was=c.onLeave;c.onLeave=()=>{was?.();q.remove()}}
 const body=(c,kind,i)=>{const p=c.person({name:'',look:dress(kind,i),dx:0,dz:0,yaw:i*1.7,brave:true});p.bound=true;p.dead=9;p.play(lying);return p}
 // A body with a letter on it, a little away from the place itself.
 const onBody=(id,name,angle,dist,kind,label,how)=>{const s=land.map.site(name),x=s.x+Math.cos(angle)*dist,z=s.y+Math.sin(angle)*dist;lying_.push([id,x+.9,z+.5]);land.add('letter:'+id,x,z,6,c=>{
  body(c,kind,3);glowing(c,c.X+.9,c.Z+.5,id);c.use({dx:.9,dz:.5,r:2.2,label:()=>label,when:()=>!f()['paper:'+id]&&calm(c.X,c.Z),act:()=>land.paper(id,how)})})}
 onBody('reef','Sazanami Harbor',2.3,38,'man','Take the letter from his sleeve','A drowned man in a ferryman’s coat. Something folded in oilcloth, under his arm.')
 onBody('bell','Lantern Field',2.6,24,'old','Take the letter from his robe','A monk. His lantern is still in his hand. The letter has no seal and no road written on it.')
 // At the Shrine of the Thousand, under the offering bowl, once nobody is fighting there.
 {const s=land.map.site('Shrine of the Thousand');lying_.push(['puppet',s.x+8.9,s.y+6.7]);land.add('letter:puppet',s.x+8,s.y+6,5,c=>{c.at(0,0).stoneLamp(false);glowing(c,c.X+.9,c.Z+.7,'puppet');c.use({dx:.9,dz:.7,r:2.2,label:()=>'Lift the offering bowl',when:()=>!f()['paper:puppet']&&calm(c.X,c.Z,22),act:()=>land.paper('puppet','Under the bowl, a letter folded very small. The hand that wrote it shook, then stopped shaking.')})})}
 // In Shiori, once it is free, a woman gives you what her son wrote.
 {const s=land.map.site('Shiori');land.add('letter:briar',s.x,s.y,6,c=>{if(!f()['free:Shiori'])return;c.person({name:'a woman',look:dress('woman',2),dx:-5,dz:4,yaw:.8,work:'Sitting_Idle_Loop',talk:async(t,q)=>{
  if(f()['paper:briar'])return t.say(q.name,'He is still out there. I hear them on the water at night.')
  await t.say(q.name,'You cut the officer down. Then you are the kind who goes where people do not come back from.');await t.say(q.name,'My son wrote this. I cannot read it any more. Take it.');await land.paper('briar')}})})}
 // A carrier's death leaves the letter where he fell. It is kept in the save, so walking away never loses it.
 const killed=fight.onKill;fight.onKill=e=>{killed?.(e);if(land.staged||e.fake)return;const c=CARRIERS.find(c=>e.owner_?.id===c.group&&e.rank.captain&&!f()['paper:'+c.id]);if(c){f()['drop:'+c.id]=[e.pos.x,e.pos.z];e.keep=1e9;corpse_[c.id]=e;drops.get(c.id)?.remove();drops.delete(c.id);save()}}
 const drops=new Map(),corpse_={},LYING=move([[900,'Death01',2.38,2.39]],{stay:true,grip:0,fade:0})
 const dropTick=dt=>{const F=f(),P=land.player.pos
  for(const c of CARRIERS){const at=F['drop:'+c.id],taken=F['paper:'+c.id],have=drops.get(c.id);if(!at||taken||!near(at[0],at[1],60)){if(have){have.remove();drops.delete(c.id)}continue}
   if(!have){
    // The letter lies on the body: his own corpse while it is still here, else (you came back later) a body in its place.
    const e=corpse_[c.id];let stand=null
    if(!e||!fight.enemies.includes(e)){stand=new Person(land.scene,land.kit,{name:'',look:dress('man',7,{size:1.05}),x:at[0],z:at[1],yaw:at[0]*.37,brave:true});stand.bound=true;stand.dead=9;stand.play(LYING);land.people.push(stand)}
    const q=glow(at[0]+.55,at[1]+.35,c.id),u={x:at[0],z:at[1],r:2.3,label:()=>'Take the letter from the body',when:()=>!f()['paper:'+c.id]&&calm(at[0],at[1],12),urgent:true,act:()=>{const e=corpse_[c.id];if(e&&e.dead!==undefined)e.keep=e.dead+40;return land.paper(c.id,c.how)}};land.uses.push(u);drops.set(c.id,{tick:q.tick,remove(){q.remove();land.uses=land.uses.filter(x=>x!==u);if(stand){land.people=land.people.filter(x=>x!==stand);stand.remove?.()}}})}
   drops.get(c.id).tick(dt)}}
 const carried={};let wait=0,flight=20

 land.systems.push(dt=>{
  dropTick(dt)
  if(land.quiet||!f().prologue)return;flight-=dt;wait-=dt;if(wait>0)return;wait=.5;const F=f(),P=land.player.pos
  if(Math.hypot(P.x-ROCK[0],P.z-ROCK[1])<18&&!F.rockSeen){F.rockSeen=true;changed();save()}
  // A found place lets go of its square; the exact goal takes over.
  if(F.seek&&!F.seek.startsWith('rite:')&&step(F.seek).done){const L=letter(F.seek);if(state.track==='letter:'+F.seek)state.track=L.magic&&!state.magics.includes(L.magic)?'trial:'+L.magic:null;F.seek=null;land.lastGoal=null;changed()}
  if(F.seek?.startsWith('rite:')&&step(F.seek).done){F.seek=null;changed()}
  // The offering is in the bag: the ritual's page now points at the rock.
  for(const m of state.magics){const it=offerings[m].item,n=count(it);if(carried[m]!==undefined&&n>carried[m]&&!bound(m)){hud.toast(it+'. The black rock wants it.'+(seenRock()||placed('rock')?'':' Read the ritual again.'));if(F.seek==='rite:'+m){state.track='letter:rite:'+m;land.lastGoal=null;trail('rite:'+m)}changed()}carried[m]=n}
  if(land.busy||land.hud.talking||fight.near(P,14))return
  // The golden bird: toward a letter lying near, or the place a tracked sketch points at.
  if(flight<=0){flight=18+Math.random()*20;const s=F.seek&&step(F.seek),aims=[...lying_.filter(([id])=>!F['paper:'+id]).map(l=>[l[1],l[2]]),...CARRIERS.filter(c=>F['drop:'+c.id]&&!F['paper:'+c.id]).map(c=>F['drop:'+c.id]),...(s&&s.key&&placed(s.key)?[s.target]:[])].filter(a=>{const d=Math.hypot(a[0]-P.x,a[1]-P.z);return d<150&&d>14})
   if(aims.length&&!land.player.boat)bird(land,P.clone(),aims[Math.floor(Math.random()*aims.length)])}
  // A letter taken but never opened (the game was closed on its line) opens again, once.
  if(!land.unreadShown&&!land.isles?.school){const u=Object.keys(F).find(k=>k.startsWith('unread:'));if(u&&!land.staged&&!hud.foe){land.unreadShown=true;land.after(2,()=>land.staged||hud.foe||land.isles?.school?(land.unreadShown=false):land.paper(u.slice(7)))}}
  // Story: the first commander you kill, or the first officer, carried orders for a castle.
  if(!F['paper:castle']&&!F.castleAsked&&!land.isles?.school&&state.sins<7&&Date.now()-(land.orderRead_||0)>120000&&!land.staged&&!hud.foe&&(state.sins>0||Object.keys(F).filter(k=>k.startsWith('free:')).length>1)&&!Object.keys(F).some(k=>k.startsWith('unread:')||k.startsWith('drop:order:')&&!F['paper:'+k.slice(5)])){F.castleAsked=true;land.after(3,()=>land.staged||hud.foe||land.isles?.school?(F.castleAsked=false):land.paper('castle',state.sins>0?'Inside his coat, a letter. Folded, sealed, never sent.':'The officer carried a letter. Folded, sealed, never sent.'))}
 })
 land.bird=(x,z)=>bird(land,land.player.pos.clone(),[x,z])
}
