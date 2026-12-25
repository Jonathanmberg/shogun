// The Seven Deadly Sins. Each has one silhouette, one color and one habit.
import * as THREE from 'three'
import {blows,trim,bow} from './enemy.js'
import {armorTier} from './state.js'
import {Fighter} from './fighter.js'
import {forge,wear} from './regalia.js'
import {swords} from './data.js'
import {special,heaven} from './heaven.js'
import {vanishing} from './vanish.js'
import {tempo} from './tempo.js'
import {duel} from './duel.js'
import {teach} from './schools.js'
import {signature} from './signature.js'
import {thin} from './fair.js'
const {cutA,cutB,over,thrust}=blows
const base={lite:false,trail:'#ff8c70',rim:'#222222'}
// Window times follow the README: 600, 540, 500, 460 and 430 ms for the first five.
// The player's armor sets stay lighter than a Sin's, so the two never look alike.
Object.assign(wear,{
 'set:Shinku'(K,f){const B='#1a1416',R='#c22b35',G='#e2b25a';K.cuirass(B,R);K.shoulders(B,R,.22,4);K.skirt(B,R,7,3);K.hood('#6a1a22',G)},
 'set:Tsukikage'(K,f){const B='#14171f',T='#4f86d8';K.cuirass(B,T);K.shoulders(B,T,.24,5);K.skirt(B,T,7,4);K.greaves(B,T);
  // The travelling hat in dark iron, steeper and narrower, a thin moon standing on its brow and a cloth over the mouth.
  f.hat.scale.set(.9,1.25,.9);const s=new THREE.Shape(),P=Math.PI;s.absarc(0,0,.1,-P*.96,-.04*P,false);s.absarc(0,.03,.086,-.07*P,-P*.93,true);K.put(0,new THREE.ShapeGeometry(s,18),K.mat('#dcebf8',{glow:true,gap:.75}),[0,.15,.19],[-.18,0,0],f.hat)
  K.put('head',new THREE.CylinderGeometry(.118,.112,.1,20,1,true,-1.7,3.4),K.mat('#1b2336',{gap:.25}),[0,.04,.012])},
 'set:Shisha'(K,f){const B='#17131c',T='#9a62d8';K.hood('#2c2338',T);K.cuirass(B,T);K.skirt(B,T,8,4);K.greaves(B,T)},
 'set:Onikiri'(K,f){const B='#191a1f',R='#e0343a';K.kabuto(B,R,'#8a8078');K.menpo('#1d1e23','#ffd9c8',{moustache:'#cfc8ba'});K.cuirass(B,R,1.04,1.04);K.shoulders(B,R,.26,5);K.skirt(B,R,8,4);K.greaves(B,R);K.horns('#e8463f');K.put(0,new THREE.CylinderGeometry(.036,.036,.018,18).rotateX(Math.PI/2),K.mat('#e6b25a',{glow:true,gap:.7}),[0,.055,.172],0,f.hat);for(const s of [1,-1]){for(let i=0;i<3;i++)K.put('upper_arm'+(s>0?'L':'R'),new THREE.ConeGeometry(.025,.16,5),K.mat('#c9c3b8'),[s*(.06+.06*i),.14,0],[0,0,-s*.4])}}
})
Object.assign(wear,{
 // The Shogun's own samurai: black plates, bone white lacing.
 'set:Hatamoto'(K,f){const B='#17181b',W='#e6e2d6';K.helmet(B,W);K.cuirass(B,W);K.shoulders(B,W,.25,4);K.skirt(B,W,7,3);K.greaves(B,W)}
})
export const sets={Akatsuki:{},Shinku:{robe:'#7b1f28',accent:'#c22b35',hat:'#2a2023',rim:'#e2b25a',body:'#241c1e',set:'Shinku'},Tsukikage:{robe:'#26314a',accent:'#4f86d8',hat:'#1c2334',rim:'#2a4674',body:'#1a1f2b',set:'Tsukikage'},Shisha:{robe:'#2b2336',accent:'#9a62d8',hat:'#1d1824',rim:'#9a62d8',body:'#1b1722',set:'Shisha'},Onikiri:{robe:'#22232a',accent:'#e0343a',hat:'#191a1f',rim:'#e0343a',body:'#17171c',set:'Onikiri'}}
export const sins=[
 {sin:'Greed',lose:'The toll is paid in full.',name:'Genzō',title:'the Toll Keeper',tier:1,hp:19,sword:'Shinku',at:[743,490],place:'Toll Bridge',pace:2,open:1.25,
  habit:'He is counting coins onto a dead man’s chest.',
  lines:['Genzō: They paid me well for your family.','Genzō: It was just orders.','You: Count this.'],
  end:['Genzō: I still have his sandals. Nobody would buy them.'],lead:'The name of a dyer in Yuzen Village is scratched into the toll box. Under it, one word. Sash.',
  look:{...base,robe:'#3a2420',body:'#141210',accent:'#7b1f28',hat:'#1b1815'},
  // His moves, each with its own tell. toll: one cut (F). pair: two (F F). reach: a cut, then the long blue reach (F at the last moment).
  // grasp: the yellow grab for your sword (dash). late: a cut, then a red overhead (F, then dash). Specials (heaven.js): the red lane, the spinning circle;
  // from two thirds the coin (halves.js): where it lands, he lands. The phase decides the order, so it can be learned.
  patterns:{toll:[cutA(.72)],pair:[cutA(.72,{next:.3}),cutB(.7)],reach:[cutA(.7,{next:.34}),thrust(.78,{red:false,parry:true,reach:3.8,lane:.8,big:true})],
   grasp:[thrust(.88,{disarm:true,reach:3.6,lane:.8,big:true})],slow:[cutA(.72,{next:.62}),cutB(.78,{big:true})],late:[cutA(.66,{next:.32}),over(.84,{red:true,big:true})]},
  choose(e,low,n){const ph=e.phase_||1;return (ph===1?['toll','pair','toll','reach']:ph===2?['pair','grasp','reach','slow']:['reach','grasp','late','pair'])[n%4]}},
 {sin:'Wrath',lose:'The gate keeps one more name.',name:'Isamu',title:'the Broken Gate',tier:2,hp:24,sword:'Raimei',at:[1045,851],place:'Broken Gate',pace:3,open:.95,walks:true,near:7.5,
  habit:'He is already walking toward you.',
  lines:['Isamu: I held the door that night.','Isamu: I heard them call your name.','Isamu: It was an order. I have never broken one.','You: Then die at that door.'],
  half:'Isamu: You broke your oath! They died for it!',
  end:['Isamu: …Open the door. Let them out.'],lead:'An order is folded in his breastplate. Hold the gate. No one will be sent. The Shogun signed it himself.',
  look:{...base,robe:'#3b1613',body:'#1d0f0e',accent:'#6b1d18',hat:'#a3211d',cape:'#43120f'},
  patterns:{rush:[cutA(.42,{next:.16}),cutB(.42,{next:.16}),cutA(.42,{next:.75}),thrust(.8,{next:.3}),cutB(.42,{big:true})],
   knock:[cutA(.42,{next:.16}),cutB(.42,{next:.16}),cutA(.42,{next:.75}),thrust(.8,{next:.3}),cutB(.42,{next:.2}),cutA(.42,{big:true})],
   charge:[thrust(.85,{next:.3,reach:4.6,rush:6}),cutB(.42,{big:true})]},
  // He never lets you rest at a distance. Two flashes of his pommels mean one more cut at the end.
  choose(e,low,n,far){return far>4.4?'charge':low&&n%2?'knock':'rush'}},
 {sin:'Envy',lose:'He walks home in your face.',name:'Ren',title:'the Second Shadow',tier:2,hp:27,sword:'Utsushi',at:[1308,302],place:'Cedar Clearing',pace:2.4,open:1.1,
  habit:'Someone has been walking in step with you between the cedars.',
  lines:['Ren: I wanted your house. Your wife. Your name.','Ren: So I watched them burn.','You: You were never me.'],
  end:['Ren: He called me father. Once.'],lead:'A stopper of blue glass hangs from his belt. Sazanami glass. Someone there still collects it.',
  look:{...base,robe:'#cfdcd0',body:'#33423b',accent:'#4f8f72',hat:'#a9c4b4',rim:'#f4fbff'},
  patterns:{},
  build(player,low){
   const of={down:()=>cutA(.43,{next:.28}),rise:()=>cutB(.43,{next:.28}),over:()=>over(.5,{next:.3}),lunge:()=>thrust(.7,{next:.35}),dash:()=>thrust(.75,{next:.35})}
   let last=(player.style||[]).slice(-2);if(last.length<2)last=['down','rise'];if(low)last.reverse();const list=last.map(k=>(of[k]||of.down)());if(low)list.push(cutA(.45,{big:true}));return list
  }},
 {sin:'Gluttony',lose:'The table is cleared.',name:'Daigo',title:'the Siege Ox',tier:3,hp:32,sword:'Kurogane',at:[1364,492],place:'Festival Stage',pace:1.5,open:1.4,heavy:true,
  habit:'He is eating. He does not stand up.',
  lines:['Daigo: Your wife had rice on the fire.','Daigo: I ate it. After.','You: Choke on it.'],
  end:['Daigo: …It was cold. The rice was cold.'],lead:'Under the stage are the grain books of nine villages. Every page ends with the same word. Dead.',
  look:{...base,robe:'#55412f',body:'#2c211b',accent:'#8d7642',hat:'#3a3431'},
  patterns:{siege:[cutA(.5,{reach:2.5,next:.35}),cutB(.5,{reach:2.5,next:.55}),over(1,{red:true,slam:true,big:true,reach:2.6,stick:1.5})],low:[cutA(.5,{reach:2.5,next:.35}),over(1,{red:true,slam:true,reach:2.6,next:.3}),cutB(.7,{red:true,reach:3,big:true,stick:1.2})],smash:[over(1,{red:true,slam:true,big:true,reach:2.6,stick:1.5})]},
  choose(e,low,n){return n%4===3?'smash':low&&n%2?'low':'siege'}},
 {sin:'Sloth',lose:'The water closes over you.',name:'Sōen',title:'the Still Water',tier:3,hp:32,sword:'Shisha',at:[624,1046],place:'Tide Pool',pace:.8,open:1,waits:true,
  habit:'He has not moved in so long that crabs walk over his sleeves.',
  lines:['Sōen: I could have stopped it.','Sōen: It was late. I was tired.','You: You will sleep. I promise.'],
  end:['Sōen: I still hear the boy. Now… I can sleep.'],lead:'Seven lines are tied around his sheath. Only six have knots. In Kurohama a bell keeper also counts to seven and rings six.',
  look:{...base,robe:'#6f7867',body:'#2b302a',accent:'#4c3a52',hat:'#c9c8b6'},
  patterns:{still:[cutB(.46,{next:.5}),cutA(.46,{next:.2}),cutB(.4)],long:[cutB(.46,{next:.8}),cutA(.46,{next:.2}),cutB(.4)],point:[cutB(.46,{next:.5}),cutA(.46,{next:.25}),thrust(.8,{big:true,stick:.9})]},
  choose(e,low,n){return low&&n%2?'point':n%2?'long':'still'}},
 {sin:'Lust',lose:'The lantern goes out.',name:'Ayame',title:'the Lantern Dancer',tier:4,hp:37,sword:'Tsukikage',at:[526,60],place:'Ayame’s Summit',pace:2.5,open:1,retreat:true,
  habit:'She is brushing snow from a lantern with her back to you.',
  lines:['Ayame: She asked me to be quick.','Ayame: I was not.','You: I will not be quick either.'],
  end:['Ayame: She was not afraid of me. Why?'],lead:'A drawing is rolled inside the last lantern. A bell that was never cast. On the back, one word. Aoba.',
  look:{...base,robe:'#262a3d',body:'#14151c',accent:'#a52f48',hat:'#dfe3ec',cape:'#eceaf2'},
  patterns:{dance:[cutA(.54,{next:.45}),thrust(.85,{stick:1.6,still:true,reach:5})],feint:[cutA(.54,{next:.9}),thrust(.75,{stick:1.6,still:true,reach:5,big:true})],lane:[thrust(.9,{stick:1.6,still:true,reach:5})]},
  choose(e,low,n){return n%4===3?'lane':low&&n%2?'feint':'dance'}},
 {sin:'Pride',lose:'He bows to what is left of you.',name:'Masanori',title:'the First Sword',tier:5,hp:48,sword:'Onikiri',at:[118,710],place:'Tsukimi Islands',pace:2.2,open:.95,
  habit:'He bows first.',
  lines:['Masanori: I let you go. They paid for it.','You: You should have killed me.'],
  half:'Masanori: Your son stood in front of her. He was braver than you.',
  end:['Masanori: …He had your eyes.','Masanori: Do not bow to him. Not once.'],lead:'His orders are folded in his sleeve. One line. Nobody in Hinata lives.',
  look:{...base,robe:'#1d1c22',body:'#111116',accent:'#8f1f27',hat:'#ece8dc',cape:'#8f1f27'},
  patterns:{greed:[cutA(.48,{next:.3}),cutB(.48,{big:true})],lust:[cutA(.46,{next:.45}),thrust(.8,{still:true,reach:5,big:true,stick:1.1})],ox:[over(.9,{red:true,slam:true,big:true,reach:2.6,stick:1.2})],
   pair:[cutB(.42,{next:.85}),cutA(.4,{next:.28}),cutB(.4,{next:.28}),cutA(.42,{big:true})],
   lesson:[cutA(.42,{next:.3}),cutA(.42,{next:.2}),bow(1.5,cutB(.44,{big:true})),thrust(.75,{next:.35,reach:4.6}),cutB(.46,{big:true,stick:1.3})]},
  // Whose move it is, so its color can give it away.
  borrowed:{greed:['Shinku','Genzō’s. He always reached.'],lust:['Tsukikage','Ayame’s. Do not chase.'],ox:['Kurogane','Daigo’s. Mind the floor.'],pair:['Shisha','Sōen’s, and then Ren’s.'],lesson:['Onikiri','This is what I held back.']},
  choose(e,low,n){const q=e.hp/e.max;if(q<=.3){e.rank.openRate=1.15/1.3;return 'lesson'}return q<=.65?(n%3===2?'ox':'pair'):['greed','lust','ox'][n%3]}}
]
Fighter.prototype.extra=function(prop,glyphs,std,look){if(look.set)wear['set:'+look.set](forge(this,prop,glyphs,std),this);if(look.first)wear.gild(forge(this,prop,glyphs,std),this);if(look.sin){this.regal=true;wear[look.sin](forge(this,prop,glyphs,std),this,look.steel);if(this.blade)this.sword.scale.set(...this.blade)}if(look.asleep)forge(this,prop,glyphs,std).asleep(...look.asleep);trim.call(this,prop,glyphs,std,look);look.also?.(forge(this,prop,glyphs,std),this)}
// Their special attacks. Each later one starts sooner and knows more. [first third, second third, how many strings between, last third]
// Most of it is blocked; the red light means dash. pass: the crossing from the low guard, met with F.
const {charge,charges,pass,ring,wave,waves,leap,leaps,slam,flurry}=special,plans={
 Greed:[[()=>pass(1.5)],[()=>pass(1.35),()=>ring(1.3,3.2)],3,[()=>pass(1.2),()=>slam(1.05),()=>ring(1.2,3.6)]],
 Lust:[[()=>wave(1.15),()=>pass(1.3)],[()=>waves(1.1,.8),()=>charge(1.2)],3,[()=>waves(.95,.65),()=>flurry(3),()=>charges(1.05,.85)]],
 Gluttony:[[()=>slam(1.15),()=>leap({low:.7,air:.85,up:3,reach:3.1})],[()=>leap({low:.65,air:.8,up:3,reach:3.1}),()=>ring(1.2,3.6),()=>pass(1.25,{wide:1.2,run:7})],3,[()=>leaps(),()=>slam(1),()=>ring(1.05,3.8)]],
 Sloth:[[()=>pass(1.5,{run:10}),()=>pass(1,{run:10})],[()=>pass(.95,{run:10}),()=>charge(1.1,{run:10}),()=>pass(1.7,{run:10})],3,[()=>pass(.85,{run:10}),()=>charges(1.4,.9),()=>flurry(4,.34)]],
 Envy:[[()=>pass(1.1),()=>wave(1)],[()=>charges(1.1,.85),()=>waves(.95,.7),()=>flurry(3,.38)],3,[()=>flurry(4),()=>charges(1,.8),()=>waves(.85,.6)]],
 Wrath:[[()=>pass(1),()=>ring(1.05)],[()=>flurry(4),()=>slam(1),()=>leap({low:.5,air:.75,up:4,reach:2.7})],2,[()=>flurry(5,.34),()=>charge(1),()=>ring(.95,3.4)]],
 Pride:[[()=>pass(.95),()=>wave(.95),()=>ring(1)],[()=>pass(1.1,{run:9}),()=>flurry(4,.36),()=>charge(1),()=>waves(.9,.65)],2,[()=>pass(.95,{run:9}),()=>charges(.95,.7,.7),()=>flurry(5,.33),()=>leaps()]]
}
// What each says when he steps back to gather himself (two thirds, one third). Text only.
// What each says between phases: only lines that have a recorded voice (no voice, no words).
const taunts={Greed:['Genzō: Your wife begged for the boy. I named a price.','Genzō: You will join your family.'],Wrath:[null,'Isamu: Be angry. It is all we have left.'],Envy:['Ren: Your son ran to me. He thought I was you.','Ren: Die. Then I can go home as you.'],Gluttony:['Daigo: Three bowls. One was yours.','Daigo: You will join them. I am still hungry.'],Sloth:['Sōen: I only held the lantern.','Sōen: Lie down. They are waiting for you.'],Lust:['Ayame: She said your name. Over and over.','Ayame: Come. I will take you to her.'],Pride:['Masanori: I gave the order. I would give it again.','Masanori: Kneel beside them.']}
// Ren answers with whatever you did last.
const copied={stance:()=>special.charges(1.05,.85),low:()=>special.charge(.95,{run:9})}
// A Sin fights with the sword you will take, so both read the same color.
// Sins stand a head taller than any soldier (Heavy is 1.2), so a boss reads at a glance (Jonathan 2026-12-21).
for(const s of sins){s.look.size=1.45;s.look.sin=s.sin;s.look.steel=s.look.trail=swords[s.sword].color}
// Jonathan liked the Cursed Samurai best ("the funnest to play against. so the bosses maybe more like that"): like him they go out, walk round
// you unseen and come back with the blade up; and between their own strings they throw in a held blow or a drop and a lunge.
// from: the part of the fight it starts in. first, gap: seconds. feint: how often the first blow is a lie.
const FADE={Greed:{from:2,first:9,gap:[20,25],away:[1.6,2.4],feint:0},Wrath:{from:2,first:9,gap:[18,23],away:[1.2,2],feint:0},Envy:{from:1,first:12,gap:[14,19],away:[1.6,3],feint:.5},Gluttony:{from:2,first:9,gap:[20,26],away:[1.6,2.4],feint:0},Sloth:{from:1,first:14,gap:[17,23],away:[2.4,4],feint:.2},Lust:{from:1,first:12,gap:[14,19],away:[1.6,2.8],feint:.4},Pride:{from:1,first:12,gap:[14,19],away:[1.4,2.6],feint:.5}}
const EXTRA=[()=>[cutB(.52,{next:.9}),cutA(.44,{next:.28}),cutB(.46,{big:true})],()=>[over(.8,{next:.4}),thrust(.75,{reach:4.6,big:true,stick:1})]]
// Turn a Sin into something the fight can run.
// span: how far his blows reach, times a man's. He stands 1.45 tall; his reach grows less, so his blows stay fair.
export function rankOf(s){return {name:s.name,lose:s.lose,hp:tuning(s).hp||s.hp,cut:tuning(s).cut,span:1.2,rest:[.7,1.25],pace:s.pace,boss:true,skilled:true,armored:true,sin:s.sin,openRate:1.15/s.open,patterns:[Object.values(s.patterns)[0]||[cutA(.43)]],look:s.look,far:s.waits?2.1:2.9,near:s.near||5.2}}
// How hard each Sin is, in the order you meet them. Change the order here and every number follows.
// haste: how fast his tells run (higher = shorter tells). strings: blows per string. chain: from phase 2, every n-th string is a red-red-blue chain (0: phase 3 only).
// allow: while he is open, how many cuts land before he turns one aside (duel.js), the same every time; Pride keeps the chance (guard). segs: segments of his guard bar.
// guard: while he is open, the share of your cuts he still turns aside (and answers). hp: his health (this wins over the hp in his entry). dmg: what a hit costs, times the base (later Sins guard more and fight longer, so each cut costs a little less; their big blows still cost 1.5 × this). perfect: the perfect-parry window (s). red: how early the red mark shows (s).
export const ORDER=['Greed','Wrath','Envy','Gluttony','Sloth','Lust','Pride']
// The first one is as he was ("First boss was the right pace"). From the second on each one is harder than the one before ("now it should become harder and harder", Jonathan,
// 2026-12-24): your swords get better all the time, so his health has to grow faster than they do. rows: how many cuts into his guard land; turns: how many after that he takes on the blade
// (tempo.js); bite: what one of those that land is worth. The cuts that count are the ones after his string, when you have blocked it or dashed out of it.
// great: seconds between two of his great attacks. cut: the part of his health one Q takes.
// (2026-12-24, late, after the next playtest: "I almost beat izamu guy with not better armor also btw. maybe a little stronger and more attacks happening" and "the bosses or sins
// need to strike faster and faster, less room for error at the end right, people shouldnt be able to get the later ones on first try".) So from the second one on: haste goes up in even
// steps, grow is what he adds to it at two thirds and at one third of his health, perfect and red get shorter, and in his last third there is only this much left of them: tight.
// pace: how fast his great attack runs (signature.js).
export const TUNING=[
 {guard:0.35,allow:3,rows:3,turns:1,bite:.5,cut:.09,segs:4,hp:34,haste:1.05,grow:[0,.04],strings:[1,2],chain:0,dmg:.75,perfect:.42,red:.65,tight:1,great:[10,13],pace:.9},
 {guard:0.42,allow:3,rows:2,turns:3,bite:.42,cut:.08,segs:4,hp:86,haste:1.18,grow:[.04,.06],strings:[3,4],chain:4,dmg:1.05,perfect:.37,red:.6,tight:.96,great:[8.5,11],pace:.93},
 {guard:0.47,allow:3,rows:2,turns:4,bite:.38,cut:.075,segs:4,hp:102,haste:1.23,grow:[.04,.07],strings:[3,4],chain:4,dmg:1.1,perfect:.34,red:.56,tight:.94,great:[8.5,11],pace:.96},
 {guard:0.5,allow:2,rows:1,turns:5,bite:.36,cut:.07,segs:5,hp:120,haste:1.28,grow:[.05,.08],strings:[3,4],chain:4,dmg:1.12,perfect:.315,red:.53,tight:.93,great:[8,10.5],pace:1},
 {guard:0.53,allow:2,rows:1,turns:6,bite:.34,cut:.065,segs:5,hp:138,haste:1.33,grow:[.05,.09],strings:[3,4],chain:3,dmg:1.15,perfect:.29,red:.5,tight:.92,great:[7.5,10],pace:1.03},
 {guard:0.57,allow:2,rows:1,turns:9,bite:.32,cut:.06,segs:5,hp:172,haste:1.38,grow:[.06,.1],strings:[3,5],chain:3,dmg:1.25,perfect:.26,red:.47,tight:.91,great:[7,9.5],pace:1.06},
 {guard:0.64,rows:1,turns:9,bite:.3,cut:.05,segs:6,hp:240,haste:1.5,press:.66,grow:[.06,.12],strings:[4,6],chain:3,dmg:1.5,perfect:.245,red:.43,tight:.9,great:[6,8.5],pace:1.13}
]
export const tuning=s=>TUNING[Math.max(0,ORDER.indexOf(s.sin))]||TUNING[3]
// quiet: nothing is said between the parts (the old man who copies them, sparring.js).
export function rouse(e,s,fight,{quiet}={}){
 teach(e,s.sin)
 const T=tuning(s);e.perfectWin=T.perfect;e.redLead=T.red;e.guardRate=T.guard
 const F=FADE[s.sin];let n=0,since=1,turn=0;e.noCounter=true;heaven(e,fight);const [early,late,gap0,last]=plans[s.sin]
 e.choose=p=>{
  // Three parts: the first third, the second (new moves), the last (all of them, more often, and red chains).
  // ("the special attacks should happen much more", Jonathan, 2026-12-24: every other string is one. Only the first of the seven still waits longer, at the start.)
  const ph=e.phase_||1,low=ph>=2,gap=low||s.sin!=='Greed'?1:Math.min(2,gap0)
  if(low&&!e.low){e.low=true
   // Masanori opens his second half with the cut from the beginning of the game. This time it can be blocked.
   if(s.sin==='Pride'){turn=0;since=gap}}
  if(ph>=F.from&&!e.staged_&&e.due())return e.vanish(Math.random()<F.feint)
  // He never opens with one, and never uses two in a row.
  const away=e.pos.distanceTo(p.pos)>5
  if(++since>gap||away){
   since=0;const was=p.style?.at(-1),own=s.sin==='Envy'&&copied[was];let list=ph===3?[...last,...late]:low?late:early
   if(away){list=list.filter(f=>{const b=f()[0];return b.run||b.leap||b.special==='wave'});if(!list.length)list=[()=>special.charge(1.2)]}
   e.trail.mesh.material.color.set(s.look.trail);e.begin((own||list[turn++%list.length])());return
  }
  // From the second part on, now and then a chain you cannot block all of: red, red, then blue (or blue between two reds at the end).
  if(!s.build&&(T.chain?low&&n%T.chain===T.chain-1:ph===3&&n%5===4)){n++;const w=.64-.02*s.tier;e.begin(ph===3&&n%8===0?[cutB(w,{red:true,next:.2}),cutA(w,{next:.2}),cutB(w+.06,{red:true,big:true})]:[cutA(w,{red:true,next:.22}),cutB(w,{red:true,next:.22}),cutA(w)]);return}
  if(n%4===2){n++;e.begin(EXTRA[(n>>2)%2]());return}
  const key=s.build?'':s.choose(e,low,n,e.pos.distanceTo(p.pos)),list=s.build?s.build(p,low):s.patterns[key];n++
  if(key==='knock')for(const t of [0,.16])fight.later(t,()=>{if(e.dead===undefined)fight.effects.burst(fight.chest(e),{count:24,color:s.look.trail,speed:4,life:.3})})
  const b=s.borrowed?.[key];if(b){const c=swords[b[0]].color;e.trail.mesh.material.color.set(c);fight.effects.puff(e.pos,c,2.2,26);if(!(e.told||=new Set()).has(key)){e.told.add(key);if(performance.now()-(e.wordAt_||0)>6500)e.word?.(s.name+': '+b[1])}}
  // Ayame steps away before her lunge, so chasing her is a mistake.
  if(s.retreat){const d=e.pos.clone().sub(p.pos).setY(0).normalize();e.pos.addScaledVector(d,.2)}
  e.begin(list)
 }
 // Armor decides how much a mistake costs.
 // The later he comes, the less he rests between two rushes. That is what makes him hard now, not how little time you get to read a blow (fair.js).
 const far_=ORDER.indexOf(s.sin)/6;const press=T.press||1 // (less than 1: hardly a breath between his strings)
 tempo(e,fight,{haste:T.haste,strings:T.strings,tired:(.6+.2*s.open)*(1-.34*far_)*press,rows:T.rows,turns:T.turns,bite:T.bite,firm:far_>0,hold:[(.6-.32*far_)*press,(1.25-.68*far_)*press]})
 duel(e,fight,{lines:!quiet&&taunts[s.sin]||[],segs:T.segs,allow:T.allow,onPhase:ph=>{e.haste+=T.grow[ph-2]||0;if(ph===3){e.perfectWin=T.perfect*T.tight;e.redLead=T.red*T.tight}}})
 vanishing(e,fight,{ash:s.look.accent,pale:s.look.trail,ring:s.look.trail,first:F.first,gap:F.gap,away:F.away})
 e.damage=b=>{const gap=s.tier-armorTier();return gap<=0?(b.big?1.5:.9)*T.dmg:thin(gap,b.big)}
 // The one great attack that is his alone.
 signature(e,s.sin,fight,{gap:T.great,worth:T.bite,pace:T.pace,tight:far_,chain:s.sin});e.answers_=far_>.4
}
