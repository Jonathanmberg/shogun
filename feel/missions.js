// What every goal asks, and why. One line of what, one line of why, in the game's voice: short and dark.
// land.goals() builds the list; explain() gives each goal its why and where, sideGoals() adds the side stories
// that are under way, and begin() is the one call that starts the story once the opening is over.
import {state,changed,note,count} from './state.js'
import {lands,landAt,dead,wilds,scenes} from './territories.js'
import {sins} from './sins.js'
import {letter,_test as letterSteps,ORDERS,carry} from './letters.js'
import {magics} from './data.js'

// The seven, as the player comes to know them. line: what his land looks like. lands order: nearest first.
export const SEVEN={
 Greed:'Every road in the Plains pays his toll. Those who cannot pay in coin pay in sons.',
 Wrath:'The Killing Fields are his. The war there never stopped.',
 Envy:'Villages in Aokigahara burn. The ones who live swear it was you.',
 Gluttony:'The storehouses of the Red Orchard are full. The people are not.',
 Sloth:'The boats of the Land of Ronin come back empty. He has not stood up in years.',
 Lust:'A lantern burns on every peak of Mount Yomi. Men climb to them and do not come down.',
 Pride:'The Shogun’s first sword. He let you go once. He will not again.'
}
export const sinOf=id=>sins.find(s=>s.sin===id)
// ---------------- the way to each Sin ----------------
// A Sin is locked until one village in his land is free. Its officer carries his written order: take it, and you know where he is.
export const GATES={Greed:'Karasawa',Wrath:'Yuzen Village',Envy:'Sugimori',Gluttony:'Hanada',Sloth:'Isohama',Lust:'Okuyuki',Pride:'Sazanami Harbor'}
const RED='#ff5f4d',short=v=>v.replace(/ (Village|Harbor)$/,'')
// Unlocked once the order has been read to the end (the unread flag drops when the page is put down).
export const unlocked=sin=>!!(state.flags['sin:'+sin]||state.flags['paper:order:'+sin]&&!state.flags['unread:order:'+sin])
// What a locked Sin says when you find him early. Text only.
export const LOCKED={
 Greed:'Genzō: Nobody has paid me to see you. Off my bridge.',
 Wrath:'You read the names. Nobody comes up the road. Not yet.',
 Envy:'Ren: Not you. Nobody has told me what you are worth.',
 Gluttony:'Daigo: I do not eat between meals. Run along.',
 Sloth:'Sōen: Too early. Nobody has sent for you.',
 Lust:'Ayame: Nobody asked you up here. Go back down.',
 Pride:'Masanori: There is no order with your name on it. I do not draw for nothing.'
}
const ORDER={
 Greed:['To the officer holding Karasawa','The Sanada boy is alive and on the roads. Take him alive if you can and bring him to the Toll Bridge.\n\nIf you cannot, bring me his sword. I pay for either.','Genzō, at the Toll Bridge'],
 Wrath:['To the officer holding Yuzen','The boy who ran from the court is to be brought to the Broken Gate. Not to the Shogun. To me.\n\nI will ask him what his father asked me. Then I will answer.','Isamu, at the Broken Gate'],
 Envy:['To the officer holding Sugimori','Burn what he would have burned. Let them say his name while it burns.\n\nWhen he comes to clear it, send him to the cedar clearing. I want to see the face they are all talking about.','Ren, in the Cedar Clearing'],
 Gluttony:['To the officer holding Hanada','Every second sack to the Festival Stage, as before. If the Sanada boy comes asking, feed him and send him up.\n\nI will finish him between courses.','Daigo, at the Festival Stage'],
 Sloth:['To the officer holding Isohama','If he comes, do not fight him. You will lose and I will have to get up.\n\nTell him where I sit. The tide pool. He will come to me, and that is less walking.','Sōen, at the Tide Pool'],
 Lust:['To the officer holding Okuyuki','Light the lanterns all the way up. If the Sanada boy climbs, let him.\n\nNobody comes down from the summit. He will be no different.','Ayame, on the summit'],
 Pride:['To the officer holding Sazanami','He is to come to the islands, alone. Give him a boat if he has none.\n\nI let him go once because I was told to. Nobody is telling me now.','Masanori, on Tsukimi Islands']
}
for(const s of sins){const o=ORDER[s.sin];if(!o)continue;const id='order:'+s.sin
 ORDERS[id]={order:s.sin,title:'An order with '+s.name+'’s seal',to:o[0],text:o[1],sign:o[2],find:s.name,line:'Kill '+s.name+', Sin of '+s.sin,at:s.at}
 carry(id,'Folded inside his armor, under the seal of '+s.name+'.')}
// The goal while a Sin is locked: free his village, then take the order from where the officer fell.
function gateGoal(land,l){
 const v=GATES[l.sin],f=state.flags;if(!v)return null;const site=land.map.site(v);if(!site)return null
 const at=f['drop:order:'+l.sin];if(at)return {id:'order:'+l.sin,text:'Take the order from the officer',at:[...at],color:RED,name:'The officer'}
 return null
}
export function gateGoals(land,l){return gateGoal(land,l)}
// Every village the Shogun's men hold. None is a goal until you have come upon it: you roam, you see the smoke, you go and look.
// Not Aoba: you wake there after the opening, and the first thing you get is the road, not a task.
export const HELD=['Karasawa','Nonaka','Sakaida','Sugimori','Kiso','Hanada','Shiori','Isohama','Shirane','Okuyuki','Yuzen Village','Kurohama Village','Sazanami Harbor','Kiyomi Harbor']
export const raided=v=>!!state.flags['raid:'+v]&&!state.flags['free:'+v]
function rescueGoals(land){const out=[];for(const v of HELD){if(!raided(v))continue;const s=land.map.site(v);if(s)out.push({id:'free:'+v,text:'Rescue '+short(v),at:[s.x,s.y],color:RED,name:v})}return out}
// Wires the village side once: a freed gate village leaves the order on its officer; an old save with the village already free gets it handed over.
function wire(land){
 if(land.gates_)return;land.gates_=true
 land.freed=(name,x,z)=>{const sin=Object.keys(GATES).find(k=>GATES[k]===name);if(state.track==='free:'+name)state.track=null;if(!sin||unlocked(sin)){land.lastGoal=null;changed();return}state.flags['drop:order:'+sin]=[x,z];state.track='order:'+sin;land.lastGoal=null;land.goalNow?.();land.after(4,()=>land.hud.toast('He carried something. Search the officer.'));changed()}
 let t=0
 land.systems.push(dt=>{if((t-=dt)>0)return;t=1;const f=state.flags;if(!f.prologue||land.quiet||land.staged)return
  // Coming upon a village under attack: within 60 m, it becomes the task (even mid-fight or mid-banner; the card waits).
  const P=land.player.pos
  for(const v of HELD){if(f['raid:'+v]||f['free:'+v])continue;const s=land.map.site(v);if(!s||Math.hypot(s.x-P.x,s.y-P.z)>60)continue
   f['raid:'+v]=true;state.track='free:'+v;land.lastGoal=null;changed();land.goalNow();land.raidCard_=v;break}
  if(land.busy||land.reading||land.hud.foe)return
  if(land.raidCard_){const v=land.raidCard_;land.raidCard_=null;const g=land.goals().find(q=>q.id==='free:'+v);if(g&&!f['free:'+v]){land.hud.card({big:short(v),small:'Under attack',lines:[g.why],color:RED,goal:g.text});return}}
  for(const sin of Object.keys(GATES)){
   // Taken: the Sin is unlocked. Track him unless you are following something else.
   if(unlocked(sin)&&!f['sin:'+sin]&&!f['opened:'+sin]){f['opened:'+sin]=true;const g=state.track;if(!g||g==='free:'+GATES[sin]||g==='order:'+sin||!land.goals().some(q=>q.id===g))state.track=sin;land.lastGoal=null;land.hud.toast(sinOf(sin).place+' is on your map now.');land.refresh?.('sin:'+sin);changed();land.goalNow();return}
   // A save from before the gates: the village was freed, nobody dropped an order. Someone brings it.
   if(f['free:'+GATES[sin]]&&!unlocked(sin)&&!land.isles?.school&&!f['drop:order:'+sin]&&!f['brought:'+sin]){f['brought:'+sin]=true;land.paper('order:'+sin,'Someone from '+short(GATES[sin])+' has followed you. “It was on the officer. We cannot read it.”');return}
  }})
}

export const landOfSin=id=>lands.find(l=>l.sin===id)
// Which way a place lies from where you stand. The map has north up: z grows to the south.
export function heading(from,to){
 const dx=to[0]-from.x,dz=to[1]-from.z;if(Math.hypot(dx,dz)<40)return 'close'
 const a=Math.atan2(-dz,dx)*180/Math.PI,k=Math.round(((a+360)%360)/45)%8
 return ['east','north-east','north','north-west','west','south-west','south','south-east'][k]
}
const ARMOR={
 Shinku:'Crimson armor. A dyer’s son hid it after he cut the prisoners loose.',
 Tsukikage:'Moon armor, sunk with a prison barge. Someone drew the way down.',
 Shisha:'A burial set, folded for a child who was never buried.',
 Onikiri:'The armor of a bell that was never cast.'
}
// Gives every goal its why (one line) and its where (short).
export function explain(list,land){
 wire(land)
 for(const g of list){
  const id=g.id||''
  if(id.startsWith('free:')){const v=id.slice(5),l=landAt(...g.at);Object.assign(g,{why:'The Shogun’s men are burning '+short(v)+'. Kill their officer and the rest run.',where:short(v)+(l?' · '+l.name:''),big:short(v),small:'Under attack'});continue}
  if(id.startsWith('order:')){const s=sinOf(id.slice(6));Object.assign(g,{why:'He was carrying orders. Somebody sent him.',where:GATES[s.sin]?short(GATES[s.sin]):''});continue}
  const s=sinOf(id);if(s){const l=landOfSin(id);Object.assign(g,{sin:s,color:RED,text:'Kill '+s.name+', Sin of '+s.sin,why:(state.flags['paper:order:'+id]?'The order came from '+(/’s /.test(s.place)?'':'the ')+s.place+'. ':'')+SEVEN[id],where:s.place+' · '+l.name,big:s.name,small:s.title+' · Sin of '+s.sin});continue}
  if(id.startsWith('armor:'))g.why=ARMOR[id.slice(6)]
  else if(id==='master')g.why='He could not be cut. The old man on the eastern island knows more than he has shown.'
  else if(id==='woods')g.why='He could not be cut. The dead in the wild woods know how.'
  else if(id==='curse')g.why='You know the Rift now. He is still waiting where he won.'
  else if(id==='shogun')g.why=state.sins>6?'All seven are dead. The wall on the steps is open.':''
  else if(id.startsWith('letter:')){const L=letter(id.slice(7));g.why=L.rock?'Tetsu’s master found it. It binds magic to steel.':L.rite?'The black rock wants it. Then '+L.rite+' is yours.':'From “'+L.title+'”. Whatever is there gives '+L.magic+'.'}
  else if(id.startsWith('trial:')){const m=id.slice(6);g.why='The letter led here. Survive it and '+m+' is yours.'}
  if(!g.where&&g.name&&g.why)g.where=g.name
 }
 // A letter you chose to follow whose sketch is not on the map yet: say so, instead of quietly following something else.
 const seek=state.flags.seek;if(seek&&state.track==='letter:'+seek&&!list.some(g=>g.id==='letter:'+seek)){const st=letterSteps.step(seek);if(st&&!st.done&&!st.at){const L=letter(seek);list.unshift({id:'letter:'+seek,text:st.line,why:'Lay the sketch from “'+L.title+'” on the map, where it belongs.',color:'#e4c88a',name:st.find})}}
 return list
}
// Side stories that are under way. Each one only shows while it waits for you.
export function sideGoals(land){
 const q=state.quests,f=state.flags,S=n=>{const s=land.map.site(n);return s?[s.x,s.y]:null},out=rescueGoals(land),add=(id,text,why,at,place)=>{if(at)out.push({id:'side:'+id,text,why,at,color:'#d9d0ba',name:text,where:place})}
 if(q.thief===1)add('thief','Catch the boy who took your bandage','He limps. He cannot have gone far.',[1023,649],'Yuzen road')
 if(q.bones===1&&count('Box of Bones'))add('bones','Carry the bones to the black sand','An old man’s brother wanted the sea at Kurohama. Do not dash.',[600,968],'Kurohama')
 if(q.grave===1)add('grave','Kill the captain at the River Outpost','Noriko’s husband. Alive, remarried, wearing her father’s belt.',S('River Outpost'),'River Outpost')
 if(q.grave===2)add('grave','Bring the belt to Noriko','The name on her stone is wrong.',[760,960],'The Wrong Grave')
 if(q.horse===1)add('horse',count('Horse Bell')?'Bring the bell to Emi':'Find the bell on the old battlefield',count('Horse Bell')?'She still listens for it.':'Emi waits for a horse called Bell. South of the plains road.',count('Horse Bell')?[700,600]:[760,655],count('Horse Bell')?'Horse Shrine':'The old battlefield')
 if(q.snow===1)add('snow','Follow the footprints north','His wife walked into the snow. No prints come back.',[680,70],'North of Snowfield Pass')
 if(q.grove===1)add('grove','Kill the spear cutters in the Bamboo Grove','Suzu will show you how to see.',S('Bamboo Grove'),'Bamboo Grove')
 if(q.grove===2&&!f.suzu)add('grove','Return to Suzu','The grove is quiet now.',S('Bamboo Grove'),'Bamboo Grove')
 // The man the dead point to, once every clue at a massacre is read.
 const lair={plains:'Toll Camp',war:'South War Camp',cedar:'Cedar Camp',blossom:'Granary Camp',shore:'Shore Camp',snow:'Snow Camp'},mark={plains:'missing nail',war:'cut banner',cedar:'straw hat',blossom:'ledger',shore:'wet boots',snow:'bow hand'}
 for(const id in lair){if(f['avenged:'+id]||![0,1,2].every(i=>f['clue:'+id+i]))continue;const m=wilds.find(w=>w.kind==='massacre'&&w.land===id);add('killer:'+id,'Kill the man with the '+mark[id],'He did what you read at '+(m?.name||'the massacre')+'. He sits in '+lair[id]+'.',S(lair[id]),lair[id])}
 // The scene each Sin keeps, once freed villagers have put it on your map. Nobody says more than this.
 for(const w of scenes){if(!state.found.includes(w.name)||f['scene:'+w.land])continue;const l=lands.find(l=>l.id===w.land),s=l&&sinOf(l.sin);add('scene:'+w.land,'Go to '+w.name,(s?s.name+'’s men':'His men')+' are at work there. The freed will not say more.',[w.x,w.y],w.name)}
 return out
}
// The line under a place's name when you walk in.
// A far goal is reached one place at a time: a village or site on the same land, well on the way, not much of a detour. The way points there first.
export function via(land,g){
 const at=g?.at,p=land.player?.pos,W=land.way;if(!at||!p||!W?.isleAt)return null
 const D=Math.hypot(at[0]-p.x,at[1]-p.z);if(D<300)return null
 const me=W.isleAt(p.x,p.z);let best=null,bv=1e9
 for(const s of land.map.sites){if(s.icon==='flower'||s.icon==='reed'||W.isleAt(s.x,s.y)!==me)continue
  const a=Math.hypot(s.x-p.x,s.y-p.z),b=Math.hypot(at[0]-s.x,at[1]-s.y);if(a<60||a>320||b>D-120)continue
  const v=(a+b-D)/D;if(v>.22)continue;const score=v*3-a/D*(s.icon==='village'?1.4:1);if(score<bv){bv=score;best=s}}
 return best&&{name:best.name,at:[best.x,best.y]}
}
export function placeLine(at,name){
 const f=state.flags,w=wilds.find(w=>w.name===name);if(!w)return ''
 if(w.kind==='village'&&!f['free:'+name])return 'Held by the Shogun’s men. Kill the officer'
 if(w.kind==='shrine'&&!f['shrine:'+w.land])return 'Sealed. Cut the rope'
 if(w.kind==='massacre'&&![0,1,2].every(i=>f['clue:'+w.land+i]))return 'Nobody is left. Look closer'
 return ''
}
// The story starts. Call once, when the player first has control after the Shogun's order.
// It tracks the nearest living Sin, lays the way to him and shows who he is.
export function begin(land){
 const f=state.flags;f.seven=true
 // You wake in the land you fled to: no banner for it, the goal is elsewhere (QA r1 #8).
 {const p=land.player.pos,l=landAt(p.x,p.z);if(l){land.in_=l;f['seen:'+l.id]=true}land.visited=land.map.where(p.x,p.z)?.name||null}
 note('Kill on sight','The Shogun gave my name to his seven Sins. Nobody knows where they sit. Their officers do.')
 // No goal yet: you are free, and lost. The first task comes when you come upon a village his men are burning (wire(), above).
 state.track=null;land.way.clear?.();land.lastGoal=null;changed();land.goalNow()
 return null
}
// What the card says the first time a Sin becomes your goal.
export function cardOf(g,land,first){
 const way=heading(land.player.pos,g.at),where=(g.sin?g.sin.place:g.big||g.name)+', '+(way==='close'?'close by.':way+'.')+(first?' '+first:'')
 return {big:g.big,small:g.small,lines:[g.why,where],color:g.color,goal:g.text}
}
// Called whenever the tracked goal changes: a Sin you have not been told about gets his card.
export function tell(land,g){
 if(!g?.sin||state.flags['told:'+g.id])return
 state.flags['told:'+g.id]=true;land.hud.card(cardOf(g,land))
}
// What you know of the seven, for the journal.
export function seven(){
 return lands.filter(l=>l.sin).map(l=>{const s=sinOf(l.sin),gone=dead(l);return {name:s.name,title:s.title,sin:s.sin,land:l.name,place:s.place,color:l.color,dead:gone,line:gone?(s.end?.[0]||'').replace(/^[^:]+:\s*/,'“')+(s.end?.[0]?'”':''):SEVEN[s.sin],tracked:state.track===s.sin}})
}
export {landAt}
