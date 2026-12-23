// Letters: written by people, found on the dead, at shrines, or handed over. Each one points somewhere a magic waits.
// Reading pauses the game. Where it leads is a small point on the map (points.js); a Sin's order makes him the task.
// A ritual, once learned at its trial, is a letter too: first find what it wants, then carry it to the black rock.
import {onPad,padName} from './keys.js'
import * as THREE from 'three'
import {state,note,changed,save,count} from './state.js'
import * as sfx from './sfx.js'
import {magics,offerings} from './data.js'
import {dress,Person} from './people.js'
import {move} from './fighter.js'
import {ROCK} from './rock.js'
import {turn,landAt,ISLES} from './territories.js'
import {glyphs} from './ascii.js'
import {Hud} from './hud.js'
import {letterArt} from './letterart.js'
import {nextMagic,armorOpen,hunting} from './strength.js'
const PI=Math.PI,f=()=>state.flags
const lying=move([[900,'Death01',2.38,2.39]],{stay:true,grip:0,fade:0})
// magic: what the place gives. site: the map site that counts as found. find: the button. line: the goal while searching.
export const LETTERS={
 castle:{magic:'Death',site:'Ruined Castle',title:'Orders, never sent',to:'To the garrison of the old castle',
  text:'You are struck from the rolls. No rice will come. No relief will come.\n\nIf the courtyard bell rings, do not answer it. It has no clapper.\n\nThe castle stands south of Hinata, where the road gives up before the black sand. Nobody will look for you there. That is the point.',
  sign:'K., for the Commander',find:'the old castle',line:'Search south of Hinata for the old castle'},
 reef:{magic:'Darkness',site:'Blind Reef',title:'A lamp keeper to his son',to:'Kenta,',
  text:'Three stone lamps stand out in the fields of the west. Nobody lights them. They burn.\n\nI put out the first one. It was quiet for a moment. Then I heard them get up.\n\nThe light is not there so that we can see. It is there so that they stay down. If you find this, do not touch the other two. If you already',
  sign:'[the rest is torn away]',find:'the old lamp',line:'Look for the stone lamps that burn by themselves'},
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
  sign:'Your son, Daisuke',find:'the island of thorns',line:'Cross the water in the south-east to the island of thorns'},
 puppet:{magic:'Possession',site:'Puppet Isle',title:'Pinned under a bowl',to:'To the next one who carves for them',
  text:'Do not go to the island south of the River Outpost, past the coast. The theatre there has no audience. The masks wear the players.\n\nI gave them my face so they would let me row home. I am writing this with someone else’s hands.\n\nIf the strings go slack, run.',
  sign:'[no name. The ink is not ink.]',find:'the theatre island',line:'Sail south of the River Outpost to the theatre island'},
 toll:{toll:true,color:'#4f86ff',title:'What the ferryman carried',to:'To whoever is left in the castle,',
  text:'I rowed your brothers out here. All of them. They paid me with their names and I let them drown.\n\nThe bell in your yard has no clapper. It rings anyway, if somebody pulls it who has put you down before.\n\nThree times. They come. They come. Then nobody does.',
  sign:'[wet, and never sent]',find:'the old castle',line:'Go back to the old castle and ring the bell'},
 duel:{duel:true,color:'#e9e4d8',title:'From the Shogun',to:'To the one who will not stop,',
  text:'Seven of mine are dead. My roads are full of bodies. In every village they say your name and shut the door.\n\nI am tired of you.\n\nNo army. No guards. You and me, one sword each, at the top of my steps.\n\nCome when you want. I will be standing there.',
  sign:'The Shogun',find:'the temple',line:'Climb the temple steps'},
 rock:{rock:true,title:'My master’s letter',to:'Tetsu,',
  text:'The anvil only hardens what is already there. What you saw me bring back was not forged.\n\nThere is a black rock on the island in the middle of the lake, behind the shrine with the red gate. It takes what you give it. Then it takes a little more.\n\nDo not follow me. Look after the forge.',
  sign:'Your master, who did not come back',find:'the black rock',line:'Search the lake island for the black rock'}
}
// Where the ones a ritual wants are found. The region is drawn around this, never on the enemy.
export const HUNT={Blood:[1320,830,'the war camps','Captains, at the war camps east of Mizu'],Death:[570,750,'the ruined castle','A Hollow Captain, in the ruined castle'],Darkness:[582,763,'the old castle','From the ones in the old castle. Ring the bell again'],Fear:[709,83,'Snowfield Pass','A mourner, at Snowfield Pass'],
 Curse:[1275,175,'Kanzan Range','A puppet, on Kanzan Range'],Torment:[826,343,'the still water','A drowned one, in the Kirisawa Marshes'],Possession:[1628,357,'the fortress','A Hatamoto, at Higashi Fortress']}
export const CASTLE=[582,763]
// The road to Death (Jonathan, 2026-12-22; Darkness has its own since the same evening, lamps.js): the dead in the castle yard and their tags on the armor, then the man on the reef,
// then his letter sends you back to ring the bell three times (stories.js). Where you are on it, or null once it is done.
export const chain=()=>{const F=f();if(F.tolled||state.magics.includes('Death'))return null
 const tags=!!F['thing:Death'],word=!!F['paper:toll']||!!F.helm,stage=!tags?'tags':word?'toll':'reef',s=stage==='reef'&&landRef?.map.site('Blind Reef')
 return {stage,word,at:s?[s.x,s.y]:[...CASTLE],find:stage==='reef'?'the unlit reef':'the old castle'}}
// The second place of each magic (seconds.js sets at). thing: what you win at the first. find: as the letter would say it.
export const SECOND={
 Blood:{thing:'The red cloth',find:'the red post',go:'Tie the red cloth to the old post',verb:'Tie the red cloth',fight:['Beat the man in red','He has come for his cloth.'],again:'From the man at the red post. Call him again.'},
 Fear:{thing:'The bell’s tongue',find:'the silent bell',go:'Hang the tongue in the silent bell',verb:'Hang the bell’s tongue',fight:['Put them all down','They heard it.'],again:'From the ones at the silent bell. Ring it again.'},
 Curse:{thing:'The cut cord',find:'the black gate',go:'Tie the cord to the black gate',verb:'Tie the cord',fight:['Cut them all down','Something is pulling them.'],again:'From the ones at the black gate. Call them again.'},
 Torment:{thing:'The broken lock',find:'the drowned well',go:'Drop the lock in the drowned well',verb:'Drop the lock',fight:['Put them back down','Do not let them hold you.'],again:'From the ones in the drowned well. Call them again.'},
 Possession:{thing:'The warm mask',find:'the empty armor',go:'Put the mask on the empty armor',verb:'Hang the warm mask',fight:['Beat the man behind the mask','It was never empty.'],again:'From the man in the empty armor. Call him again.'}}
const riteText={Death:'It wants a jaw that still tries to say its name.',Darkness:'It wants a wick that burns dark.',Blood:'It wants a heart that has not stopped.',Fear:'It wants a tongue that moves when somebody lies.',Curse:'It wants the doll that lives inside a puppet.',Torment:'It wants a rope that never dries.',Possession:'It wants a face. Not yours. Not yet.'}
const bound=m=>Object.values(state.onSword).includes(m)||Object.values(state.onArmor).includes(m)
// You know of a magic (or a person who can teach) only from its letter, from somebody you made talk, or because you stood there yourself.
export const idOf=m=>m&&Object.keys(LETTERS).find(k=>LETTERS[k].magic===m)
export const knows=m=>{const F=f();if(ISLES[m])return !!(F['clue:'+m]||F['paper:isle_'+m]||state.found.includes(ISLES[m][0]));const id=idOf(m);return state.magics.includes(m)||m==='Death'&&!!F['paper:toll']||m==='Darkness'&&!!F.lamps||!!F['clue:'+m]||!!F['paper:'+id]||!LETTERS[id].where&&state.found.includes(LETTERS[id].site)}
// Where a magic begins, or goes on: a place of its own (where), else its site.
export const placeOf=(L,map)=>{if(L.where)return {x:L.where()[0],y:L.where()[1]};return map.site(L.site)}
// What lies at a Sin's last known place when you come there without what you need (Jonathan, 2026-12-22): who can help, and the wind goes there.
const LAST={
 armor:{title:'Under a dead man’s hand',to:'To the next one who comes here,',text:'I came in plain steel. It opened like paper.\n\nThere is an armorer by the road, near the toll bridge. He told me to wait. He said he knew where better armor was.\n\nI did not wait. Go to him first.',sign:'[the rest is brown]',color:'#ffb070'},
 wearer:{title:'Under a dead man’s hand',to:'To the next one who comes here,',text:'I came in plain steel. It opened like paper.\n\nThere is a man who stands alone in better armor than this. I walked past him. I was in a hurry.\n\nTake it off him. Then come back.',sign:'[the rest is brown]',color:'#e9e6da'},
 lady:{title:'Under a dead man’s hand',to:'To the next one who comes here,',text:'I was faster than him. It made no difference. It was only a sword.\n\nThe ones who walk away from men like this have something else in the steel. The woman on the far southwest island gives it out. You need a canoe.\n\nGo to her first.',sign:'[the rest is brown]',color:'#ff9ed2'}}
const lastOf=id=>{const w=id.split(':')[2];return {...LAST[w],last:w}}
const lastWant=w=>w==='wearer'?hunting()?'armor:'+hunting():null:w==='armor'?armorOpen()?hunting()?'armor:'+hunting():'armorer':null:nextMagic()?'lady':null
// Written orders the Sins send to their officers (missions.js fills this): taking one unlocks that Sin.
export const ORDERS={}
export function letter(id){
 if(id.startsWith('last:'))return lastOf(id)
 if(LETTERS[id])return LETTERS[id];if(ORDERS[id])return ORDERS[id];const m=id.slice(5),o=offerings[m],h=HUNT[m]
 return {rite:m,title:'The ritual of '+m,to:'What the rock wants',text:riteText[m]+' '+o.item+'.\n\n'+o.how+(o.where?' '+o.where:'')+'\n\nLay it on the black rock in the lake, with a sword or armor beside it. Then pay what it asks. It always asks.',sign:'[copied from the stones of '+magics[m].site+']'}
}
const ROCKC='#a89fb5',color=id=>{const L=letter(id);return L.color?L.color:L.order?'#ff5f4d':L.rock?ROCKC:magics[L.rite||L.magic].color}
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return ()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return ((h^=h>>>16)>>>0)/4294967296}}
// Where a letter leads. {find, at}: the button sends the wind there; {done}: nothing left to do.
function step(id){
 const L=letter(id);if(L.last){const w=lastWant(L.last),G=landRef;return !w?{done:'Done'}:w==='lady'?{find:'the Lady of Seven Flames',at:[ISLES.witch[2],ISLES.witch[3]]}:w==='armorer'?{find:'the armorer',at:[...G.armorerAt]}:{find:'the better armor',at:[...G.wearersAt[w.slice(6)]]}}
 if(L.clan)return landRef?.clans?.step(L)||{done:'Read'}
 if(id==='isle_witch')return nextMagic()?{find:'the Lady of Seven Flames',at:[ISLES.witch[2],ISLES.witch[3]]}:{done:'Done'}
 if(L.verse)return {done:'A circle on your map',find:'it'};if(L.order)return state.flags['sin:'+L.order]?{done:'Dead'}:{find:L.find,at:L.at}
 if(L.rite){const m=L.rite,o=offerings[m];if(bound(m)||f()['final:'+m])return {done:'Done'};if(!count(o.item)){const h=HUNT[m];return {find:h[2],at:[h[0],h[1]]}}return {find:'the black rock',at:[...ROCK]}}
 if(L.duel){const s=landRef.map.site('Shogun’s Temple');return f().shogun?{done:'Done'}:{find:'the temple',at:[s.x,s.y+30]}}
 if(L.rock)return f().rockSeen?{done:'Found'}:{find:'the black rock',at:[...ROCK]}
 {const C=chain();if(L.toll)return C?{find:C.find,at:C.at}:{done:'Done'};if(C&&L.magic==='Death'&&C.stage!=='tags')return {find:C.find,at:C.at}}
 if(L.magic&&SECOND[L.magic]?.at&&f()['thing:'+L.magic]&&!state.magics.includes(L.magic))return {find:SECOND[L.magic].find,at:[...SECOND[L.magic].at]}
 if(L.magic?state.magics.includes(L.magic):state.found.includes(L.site))return {done:'Found'};const s=placeOf(L,landRef.map);return s?{find:L.find,at:[s.x,s.y]}:{done:'Read'}
}
// ---------------- the reading view ----------------
let view=null,closing=null,landRef=null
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
#letter .bar{display:flex;justify-content:space-between;align-items:center;gap:20px;margin-top:22px;padding-top:12px;border-top:1px dashed #6b432070;font:500 11px/1.2 "Game Mono",Menlo,monospace;letter-spacing:2px;color:#6b4320;text-shadow:none}
#letter button.find{font:700 12.5px/1.2 "Game Mono",Menlo,monospace;letter-spacing:2px;text-transform:uppercase;color:#8e1d12;background:none;border:0;padding:6px 2px;cursor:pointer;text-align:right}
#letter button.find:hover{text-decoration:underline;text-underline-offset:4px}
#letter button.find:disabled{color:#7a6448;cursor:default;text-decoration:none}
#letter button.find kbd{font:inherit;color:#23170e;margin-right:8px}#letter button.find kbd::before{content:"["}#letter button.find kbd::after{content:"]"}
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
 const bar=E('div','bar');bar.append(E('span','down',away()))
 const sg=E('div','sign');sg.append(seal('封',title,true));p.append(letterArt('note',Math.min(620,innerWidth*.9-140)),E('h1','',title),body,sg,bar);view.replaceChildren(p);view.hidden=false;dress_(p,title,true);document.body.classList.add('reading');if(landRef)landRef.reading=true
 return new Promise(r=>{closing=v=>{document.body.classList.remove('reading');if(landRef)landRef.reading=false;r(v)}})
}
Hud.prototype.letter=function(title,text){return sheetNote(title,text)}
function close(choice){if(!closing)return;const r=closing;closing=null;view.hidden=true;r(choice)}
// What the keys under a letter are called. On a pad: ✕ or ○ puts it down, △ goes where it leads (pad.js).
const away=()=>(onPad()?padName('ok')+' · '+padName('back'):'E · Esc')+'   put it down',goKey=()=>onPad()?padName('block'):'F'
addEventListener('padfamily',()=>{if(!closing)return;const a=view.querySelector('.bar .down'),k=view.querySelector('button.find kbd');if(a)a.textContent=away();if(k)k.textContent=goKey()})
// Registered when the module loads, before the menu and the dialogue boxes, so nothing else hears keys while a letter is open.
addEventListener('keydown',e=>{
 if(!closing)return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return
 if(['KeyF','Enter','NumpadEnter'].includes(e.code)){const b=view.querySelector('button.find');if(b&&!b.disabled)b.click()}
 else if(['KeyE','Escape','Space'].includes(e.code))close()},true)
export const reading=()=>!!closing
// The letters you still carry: everything read that still leads somewhere. The inventory shows them (menu.js).
export const held=()=>Object.keys(f()).filter(k=>k.startsWith('paper:')&&f()[k]).map(k=>k.slice(6)).filter(id=>(LETTERS[id]||ORDERS[id]||id.startsWith('rite:')&&magics[id.slice(5)])&&!step(id).done)
export const inkOf=id=>color(id)
// For scripted tests only.
export const _test={step:id=>step(id)}
// What he says to himself when he puts it down. Once for each, in his own voice, and nothing at all without a recording.
const THOUGHT={castle:'Nobody came for them either.',reef:'He never sold the boat.',basin:'I will bleed in it anyway.',bell:'He was afraid.',lantern:'They strike out men like numbers.',briar:'I will cut him loose.',puppet:'Not his hands. Then whose?',isle_master:'Eleven men. Sitting down.',isle_witch:'Then she can tell me what I am carrying.',isle_ring:'Let somebody come.',order:'I know that hand. I used to take its orders.',poster:'Dead, it says. They already did that.'}
export function thought(id){const k=String(id).startsWith('order')?'order':id,t=THOUGHT[k],F=f();if(!t||F['thought:'+k])return;
 // Fetched here and not at the top: voice.js reaches back to this file, and the game would not start.
 import('./voice.js').then(({say,voiced})=>{if(!voiced(t,'You'))return;F['thought:'+k]=true;setTimeout(()=>say({who:'You',text:t}),450)})}
// Shows a letter and waits until it is put down.
export function read(id){
 if(!view)css();const L=letter(id),s=step(id),E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e}
 const p=E('div','paper'),body=E('div','body');for(const para of L.text.split('\n\n'))body.append(E('p','',para))
 const btn=E('button','find'),on=!s.done&&(L.duel?state.track==='shogun':L.order?state.track===L.order:!!state.way&&Math.hypot(state.way[0]-s.at[0],state.way[1]-s.at[1])<12)
 if(s.done){btn.disabled=true;btn.textContent=s.done}else if(on){btn.disabled=true;btn.textContent='The wind blows to '+s.find}else btn.append(E('kbd','',goKey()),document.createTextNode('Go to '+s.find))
 btn.onclick=e=>{e.stopPropagation();close('track')}
 const bar=E('div','bar');bar.append(E('span','down',away()),btn)
 const torn=L.sign.startsWith('['),sg=E('div','sign',torn?L.sign:'— '+L.sign);sg.append(seal(L.order?'令':torn?'封':'印',id,torn))
 p.append(letterArt(id,Math.min(620,innerWidth*.9-140),L.order?'#a3241b':'#8e1d12'),E('h1','',L.title),E('div','to',L.to),body,sg)
 p.append(bar);view.replaceChildren(p);view.hidden=false;dress_(p,id,torn);document.body.classList.add('reading');if(landRef)landRef.reading=true
 return new Promise(r=>{closing=v=>{document.body.classList.remove('reading');if(landRef)landRef.reading=false;r(v)}}).then(v=>{if(v==='track')seek(id);thought(id);return v})
}
// An order makes its Sin the task. Any other letter only sends the wind: its place is a point on the map (points.js), not a task.
export function seek(id){const o=letter(id).order;if(o){landRef?.unchoose?.();state.track=state.picked=o;state.pickedSin=true;if(landRef)landRef.lastGoal=null;changed();save();return}
 if(id==='duel'){landRef?.unchoose?.();state.track=state.picked='shogun';state.pickedSin=false;if(landRef)landRef.lastGoal=null;changed();save();return}
 const L=letter(id),m=L.last?lastWant(L.last):id==='isle_witch'?'lady':L.toll?'Death':L.rite||L.magic||L.rock&&'rock'||L.clan&&'clan:'+L.clan;if(m){landRef?.choose?.(m);state.track=state.picked=null;if(landRef)landRef.lastGoal=null}
 const s=step(id),w=landRef?.way;if(s.at&&w?.set(s.at[0],s.at[1],true)){w.plan(landRef.player.pos);landRef.hud.toast('The wind blows to '+s.find+'.')}}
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
 const seenOrder=c=>{const o=ORDERS[c.id]?.order;return !o||turn(o)}
 for(const id of Object.keys(LETTERS))if(id.startsWith('isle_'))carry(id,'Folded inside his sleeve.')
 landRef=land;const {hud,fight,effects:fx}=land
 // Hands the letter over and opens it at once. Kept in the journal, where it can be read again.
 const seen_=new Set()
 land.paper=async(id,how)=>{
  seen_.add(id)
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
  let t=Math.random()*6,spark=0;return {tick(dt){const on=!f()['paper:'+flag];p.visible=on;s.visible=on&&!land.lastcut?.on;if(!s.visible)return;t+=dt;const k=.5+.5*Math.sin(t*2.4);m.color.setRGB(.85+.15*k,.72+.14*k,.48+.18*k);hm.opacity=.22+.26*k;spark-=dt;if(spark<=0&&near(x,z,45)){spark=.09+Math.random()*.12;fx.burst(new THREE.Vector3(x+(Math.random()-.5)*.6,h+.35,z+(Math.random()-.5)*.6),{count:1,color:'#ffd98a',speed:.3,up:1.6,fall:-.6,life:1.6,size:.1})}},
   remove(){land.scene.remove(p);land.scene.remove(s);for(const q of p.children)q.geometry.dispose();m.dispose();hm.dispose()}}}
 const glowing=(c,x,z,flag)=>{const q=glow(x,z,flag);c.tick(dt=>q.tick(dt));const was=c.onLeave;c.onLeave=()=>{was?.();q.remove()}}
 // A dead man with a letter under his hand, at (x, z). Used at the Sins' last known places (stories.js).
 land.lastLetter=(c,x,z,id,when)=>{const p=c.person({name:'',look:dress('man',2),dx:x-c.X,dz:z-c.Z,yaw:2.2,brave:true});p.bound=true;p.dead=9;p.play(lying);glowing(c,x+.9,z+.5,id);c.use({x:x+.9,z:z+.5,r:2.2,label:()=>'Take the letter from his hand',when:()=>!f()['paper:'+id]&&(!when||when()),act:()=>land.paper(id)})}
 const body=(c,kind,i)=>{const p=c.person({name:'',look:dress(kind,i),dx:0,dz:0,yaw:i*1.7,brave:true});p.bound=true;p.dead=9;p.play(lying);return p}
 // A body with a letter on it, a little away from the place itself.
 const onBody=(id,name,angle,dist,kind,label,how)=>{const s=land.map.site(name),x=s.x+Math.cos(angle)*dist,z=s.y+Math.sin(angle)*dist;lying_.push([id,x+.9,z+.5]);land.add('letter:'+id,x,z,6,c=>{
  body(c,kind,3);glowing(c,c.X+.9,c.Z+.5,id);c.use({dx:.9,dz:.5,r:2.2,label:()=>label,when:()=>!f()['paper:'+id]&&calm(c.X,c.Z),act:()=>land.paper(id,how)})})}
 onBody('reef','Sazanami Harbor',2.3,38,'man','Take the letter from his sleeve','A man with soot on his hands. Something folded in oilcloth, under his arm.')
 onBody('bell','Lantern Field',2.6,24,'old','Take the letter from his robe','A monk. His lantern is still in his hand. The letter has no seal and no road written on it.')
 // At the Shrine of the Thousand, under the offering bowl, once nobody is fighting there.
 {const s=land.map.site('Shrine of the Thousand');lying_.push(['puppet',s.x+8.9,s.y+6.7]);land.add('letter:puppet',s.x+8,s.y+6,5,c=>{c.at(0,0).stoneLamp(false);glowing(c,c.X+.9,c.Z+.7,'puppet');c.use({dx:.9,dz:.7,r:2.2,label:()=>'Lift the offering bowl',when:()=>!f()['paper:puppet']&&calm(c.X,c.Z,22),act:()=>land.paper('puppet','Under the bowl, a letter folded very small. The hand that wrote it shook, then stopped shaking.')})})}
 // In Yuzen, once it is free, a woman gives you what her son wrote.
 {const s=land.map.site('Yuzen Village');land.add('letter:briar',s.x,s.y,6,c=>{if(!f()['free:Yuzen Village'])return;c.person({name:'a woman',look:dress('woman',2),dx:-5,dz:4,yaw:.8,work:'Sitting_Idle_Loop',talk:async(t,q)=>{
  if(f()['paper:briar'])return t.say(q.name,'He is still out there. I hear them on the water at night.')
  await t.say(q.name,'You cut the officer down. Then you are the kind who goes where people do not come back from.');await t.say(q.name,'My son wrote this. I cannot read it any more. Take it.');await land.paper('briar')}})})}
 // A carrier's death leaves the letter where he fell. It is kept in the save, so walking away never loses it.
 const killed=fight.onKill;fight.onKill=e=>{killed?.(e);if(land.staged||e.fake)return;const c=CARRIERS.find(c=>e.owner_?.id===c.group&&e.rank.captain&&!f()['paper:'+c.id]&&seenOrder(c));if(c){f()['drop:'+c.id]=[e.pos.x,e.pos.z];e.keep=1e9;corpse_[c.id]=e;drops.get(c.id)?.remove();drops.delete(c.id);save()}}
 const drops=new Map(),corpse_={},LYING=move([[900,'Death01',2.38,2.39]],{stay:true,grip:0,fade:0})
 const dropTick=dt=>{const F=f(),P=land.player.pos
  for(const c of CARRIERS){const at=F['drop:'+c.id],taken=F['paper:'+c.id],have=drops.get(c.id);if(!at||taken||!seenOrder(c)||!near(at[0],at[1],60)){if(have){have.remove();drops.delete(c.id)}continue}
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
  // The offering is in the bag: the ritual's page now points at the rock.
  for(const m of state.magics){const it=offerings[m].item,n=count(it);if(carried[m]!==undefined&&n>carried[m]&&!bound(m)){hud.toast(it+'. The black rock wants it. It is on your map.');changed()}carried[m]=n}
  if(land.busy||land.hud.talking||fight.near(P,14))return
  // The golden bird: toward a letter lying near.
  if(flight<=0){flight=18+Math.random()*20;const aims=[...lying_.filter(([id])=>!F['paper:'+id]).map(l=>[l[1],l[2]]),...CARRIERS.filter(c=>F['drop:'+c.id]&&!F['paper:'+c.id]).map(c=>F['drop:'+c.id])].filter(a=>{const d=Math.hypot(a[0]-P.x,a[1]-P.z);return d<150&&d>14})
   if(aims.length&&!land.player.boat)bird(land,P.clone(),aims[Math.floor(Math.random()*aims.length)])}
  // A letter taken but never opened (the game was closed on its line) opens again, once.
  if(!land.unreadShown&&!land.isles?.school){const u=Object.keys(F).find(k=>k.startsWith('unread:')&&!seen_.has(k.slice(7)));if(u&&!land.staged&&!hud.foe){land.unreadShown=true;land.after(2,()=>land.staged||hud.foe||land.isles?.school?(land.unreadShown=false):land.paper(u.slice(7)))}}
  // Story: the first commander you kill, or the first officer, carried orders for a castle.
  if(!F['paper:castle']&&!F.castleAsked&&landAt(P.x,P.z)?.id==='west'&&!land.isles?.school&&state.sins<7&&Date.now()-(land.orderRead_||0)>120000&&!land.staged&&!hud.foe&&(state.sins>0||Object.keys(F).filter(k=>k.startsWith('free:')).length>1)&&!Object.keys(F).some(k=>k.startsWith('unread:')||k.startsWith('drop:order:')&&!F['paper:'+k.slice(5)])){F.castleAsked=true;land.after(3,()=>land.staged||hud.foe||land.isles?.school?(F.castleAsked=false):land.paper('castle',state.sins>0?'Inside his coat, a letter. Folded, sealed, never sent.':'The officer carried a letter. Folded, sealed, never sent.'))}
 })
 land.bird=(x,z)=>bird(land,land.player.pos.clone(),[x,z])
}
