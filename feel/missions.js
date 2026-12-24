// What every goal asks, and why. One line of what, one line of why, in the game's voice: short and dark.
// land.goals() builds the list; explain() gives each goal its why and where, sideGoals() adds the side stories
// that are under way, and begin() is the one call that starts the story once the opening is over.
import {state,changed,note,count} from './state.js'
import {lands,landAt,dead,turn,wilds,scenes} from './territories.js'
import {sins} from './sins.js'
import {ORDERS} from './letters.js'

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
// Nobody writes down where a Sin sits (Jonathan, 2026-12-22). One of his soldiers has to tell you, on his knees (informant.js): one Sin at a
// time, in their order, and only once his town is free (Jonathan, 2026-12-24); path.js says what is next.
export const GATES={Greed:'Karasawa',Wrath:'Yuzen Village',Envy:'Sugimori',Gluttony:'Hanada',Sloth:'Isohama',Lust:'Okuyuki',Pride:'Sazanami Harbor'}
const RED='#ff5f4d',short=v=>v.replace(/ (Village|Harbor)$/,'')
// Unlocked once the order has been read to the end (the unread flag drops when the page is put down).
export const unlocked=sin=>!!(state.flags['sin:'+sin]||state.flags['named:'+sin]||state.flags['paper:order:'+sin]&&!state.flags['unread:order:'+sin])
// The Sin the story is about now, his town while it is still held, and the one mission that lies before him (tales.js fills TALES).
export const quarry=()=>lands.find(l=>l.sin&&!dead(l))?.sin||null
export const isFree=v=>!!(state.flags['free:'+v]||state.flags['had:'+v])
export const town=()=>{const s=quarry();return s&&!isFree(GATES[s])?GATES[s]:null}
export const TALES={}
export const tale=()=>{const t=TALES[quarry()||'Temple'];return t&&!t.done()?t:null}
// In the beginning one thing opens the next. Once the first of the seven is dead the world is open (Jonathan, 2026-12-24: "its a little to locked into
// mission now. its good until the first boss is dead. then open it some more"): his men talk as soon as the next town is free. The rock, the armorer
// and the big missions are there for whoever wants them (path.js).
export const roams=()=>state.sins>0
// The Sin his men can be asked about.
export const nextSin=()=>{const s=quarry();return s&&!unlocked(s)&&!town()&&(roams()||!tale())?s:null}
// Why he will not face you yet.
export const notYet=sin=>{const n=lands.find(l=>l.sin&&!dead(l)),v=town();return !turn(sin)?n.who+' comes first.':v?'Free '+short(v)+' first.':!roams()&&tale()?.first||'Make one of his men talk first.'}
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
 ORDERS[id]={order:s.sin,title:'An order with '+s.name+'’s seal',to:o[0],text:o[1],sign:o[2],find:s.name,line:'Kill '+s.name+', Sin of '+s.sin,at:s.at}}
// Every village the Shogun's men hold. One of them is the next step (town). The others are goals once you have come upon them: you see the smoke, you go and look.
export const HELD=['Karasawa','Nonaka','Sakaida','Sugimori','Kiso','Hanada','Shiori','Isohama','Shirane','Okuyuki','Yuzen Village','Kurohama Village','Sazanami Harbor','Kiyomi Harbor']
export const raided=v=>!!state.flags['raid:'+v]&&!state.flags['free:'+v]
function rescueGoals(land){const out=[],now=town();for(const v of HELD){if(v!==now&&!raided(v))continue;const s=land.map.site(v);if(s)out.push({id:'free:'+v,text:'Free '+short(v),at:[s.x,s.y],color:RED,name:v})}return out}
// Wires the village side once: a freed gate village leaves the order on its officer; an old save with the village already free gets it handed over.
function wire(land){
 if(land.gates_)return;land.gates_=true
 land.freed=name=>{if(state.track==='free:'+name)state.track=null;state.flags['free:'+name]=true;land.lastGoal=null;changed();land.goalNow?.()}
 let t=0
 land.systems.push(dt=>{if((t-=dt)>0)return;t=1;const f=state.flags;if(!f.prologue||land.quiet||land.apart||land.staged)return
  // Coming upon a village under attack: it goes on the map. The one you were sent to gets its card. Any other is one small line under
  // your mission for a moment, never the mission itself (Jonathan, 2026-12-24: "that sucks so much").
  const P=land.player.pos
  for(const v of HELD){if(f['raid:'+v]||f['free:'+v])continue;const s=land.map.site(v);if(!s||Math.hypot(s.x-P.x,s.y-P.z)>60)continue
   f['raid:'+v]=true;if(v===town())land.raidCard_=v;else land.aside?.(short(v)+' is burning too. It is on your map.');land.lastGoal=null;changed();land.goalNow();break}
  if(land.busy||land.reading||land.hud.foe||land.shot||land.bounty?.duel)return
  if(land.raidCard_){const v=land.raidCard_;land.raidCard_=null;const g=land.goals().find(q=>q.id==='free:'+v);if(g&&!f['free:'+v]){land.hud.card({big:short(v),small:'Under attack',lines:[g.why],color:RED,goal:g.text});return}}
  for(const sin of Object.keys(GATES)){
   // Taken: the Sin is unlocked. Track him unless you are following something else.
   if(unlocked(sin)&&!f['sin:'+sin]&&!f['opened:'+sin]){f['opened:'+sin]=true;land.lastGoal=null;land.hud.toast(sinOf(sin).place+' is on your map now.');land.refresh?.('sin:'+sin);changed();land.goalNow();return}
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

  const s=sinOf(id);if(s){const l=landOfSin(id);Object.assign(g,{sin:s,color:RED,text:'Kill '+s.name+', Sin of '+s.sin,why:(state.flags['paper:order:'+id]?'The order came from '+(/’s /.test(s.place)?'':'the ')+s.place+'. ':'')+SEVEN[id],where:s.place+' · '+l.name,big:s.name,small:s.title+' · Sin of '+s.sin});continue}
  if(id.startsWith('armor:'))g.why=ARMOR[id.slice(6)]
  else if(id==='curse')g.why='He stands where the dead men walk. Only the Rift can hold him.'
  if(!g.where&&g.name&&g.why)g.where=g.name
 }
 return list
}
// Side stories that are under way. Each one only shows while it waits for you.
export function sideGoals(land){
 const q=state.quests,f=state.flags,S=n=>{const s=land.map.site(n);return s?[s.x,s.y]:null},out=rescueGoals(land),add=(id,text,why,at,place)=>{if(at)out.push({id:'side:'+id,text,why,at,color:'#d9d0ba',name:text,where:place})}
 if(q.thief===1)add('thief','Catch the boy who took your bandage','He limps. He cannot have gone far.',[862,602],'Yuzen road')
 if(q.bones===1&&count('Box of Bones'))add('bones','Carry the bones to the black sand','An old man’s brother wanted the sea at Kurohama. Do not dash.',[482,872],'Kurohama')
 if(q.grave===1)add('grave','Kill the captain at the River Outpost','Noriko’s husband. Alive, remarried, wearing her father’s belt.',S('River Outpost'),'River Outpost')
 if(q.grave===2)add('grave','Bring the belt to Noriko','The name on her stone is wrong.',[631,871],'The Wrong Grave')
 if(q.horse===1)add('horse',count('Horse Bell')?'Bring the bell to Emi':'Find the bell on the old battlefield',count('Horse Bell')?'She still listens for it.':'Emi waits for a horse called Bell. South of the plains road.',count('Horse Bell')?[587,547]:[636,599],count('Horse Bell')?'Horse Shrine':'The old battlefield')
 if(q.snow===1)add('snow','Follow the footprints north','His wife walked into the snow. No prints come back.',[568,80],'North of Snowfield Pass')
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
 const D=Math.hypot(at[0]-p.x,at[1]-p.z),kept=land.via_
 // The wind keeps the place it chose until you are there: it never turns back and forth where two ways are nearly as good.
 if(kept&&kept.to[0]===at[0]&&kept.to[1]===at[1]){const a=Math.hypot(kept.at[0]-p.x,kept.at[1]-p.z),b=Math.hypot(at[0]-kept.at[0],at[1]-kept.at[1]);if(a>45&&a<330&&b<D+25&&W.isleAt(...kept.at)===W.isleAt(p.x,p.z))return kept}
 land.via_=null;if(D<235)return null
 const me=W.isleAt(p.x,p.z);let best=null,bv=1e9
 for(const s of land.map.sites){if(s.icon==='flower'||s.icon==='reed'||W.isleAt(s.x,s.y)!==me)continue
  const a=Math.hypot(s.x-p.x,s.y-p.z),b=Math.hypot(at[0]-s.x,at[1]-s.y);if(a<50||a>250||b>D-95)continue
  const v=(a+b-D)/D;if(v>.22)continue;const score=v*3-a/D*(s.icon==='village'?1.4:1);if(score<bv){bv=score;best=s}}
 return best?land.via_={name:best.name,at:[best.x,best.y],to:[at[0],at[1]]}:null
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
 note('Kill on sight','The Shogun gave my name to his seven Sins. Nobody knows where they sit. Their men do.')
 // The first step is the first town (path.js).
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
 return lands.filter(l=>l.sin).map(l=>{const s=sinOf(l.sin),gone=dead(l);return {name:s.name,title:s.title,sin:s.sin,land:l.name,place:s.place,color:l.color,dead:gone,far:!gone&&!unlocked(s.sin),line:gone?(s.end?.[0]||'').replace(/^[^:]+:\s*/,'“')+(s.end?.[0]?'”':''):SEVEN[s.sin],tracked:state.track===s.sin}})
}
export {landAt}
