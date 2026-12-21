// Two things met on the way.
//  · A wandering monk. He has a strip of paper for you. What is on it is a riddle about a real place nobody has shown you,
//    and a wide circle on the map: somewhere in there.
//  · The false surrender. A camp with a white flag, a dead fire and the swords laid down in a row. They are in the grass.
import * as THREE from 'three'
import {state,save,changed} from './state.js'
import {dress} from './people.js'
import {move} from './fighter.js'
import {LETTERS} from './letters.js'
import {lands,landAt} from './territories.js'
import {rand} from './world.js'
import {voiced,say} from './voice.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,PI=Math.PI,f=()=>state.flags,flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),pick=a=>a[Math.floor(Math.random()*a.length)]
// Every one is about what really stands there.
const VERSES={
 'Tensui Cave':'The mountain drinks and does not swallow.\n\nPut your ear where the water goes in. Something in there was struck once and is still ringing.',
 'Cold Anvil':'A smith went up to make one last blade.\n\nThe iron is cold. The hammer is still warm.',
 'Hermit’s Ledge':'He climbed until nobody could ask him for anything.\n\nThen he sat down and waited to be asked.',
 'The Rope':'Two posts and what hangs between them.\n\nThe birds know the hour. Go after they have left.',
 'Red Thread Falls':'Water that falls all day and never gets up.\n\nFollow the red that does not wash out.',
 'Moonwell Grotto':'The moon went down a hole in the rock and could not find the way back.\n\nBring a boat. Bring something to pay with.',
 'Empty Graves':'An island of beds with nobody in them.\n\nCount them. Then count them again when you leave.',
 'Black Bell Forge':'They cast a bell that no one could stand to hear.\n\nThe mold is broken. The mouth of the fire is not.',
 'Festival Stage':'The drums stopped in the middle of a beat.\n\nThe dancers have not been told.',
 'Tide Pool':'The sea leaves a bowl behind and comes back for it.\n\nBe quicker than the sea.',
 'Shrine of the Road':'A god of travelers who has not seen one in a year.\n\nHe has guests now. They do not pray.',
 'Shrine of Masks':'A hundred faces and nobody behind them.\n\nOne of them turned when I left.',
 'Shrine of the Full Bowl':'The bowl is always full.\n\nDo not ask me with what.',
 'Shrine of the Tide':'Twice a day the sea kneels at that step.\n\nIt has been getting up later.',
 'Shrine of Lamps':'Somebody lights them every night, in the snow.\n\nI have looked for the footprints.',
 'Shrine of the First Cut':'A stone split from the top to the root.\n\nNo one asks what he was practicing for.',
 'The Black Water':'No wind on it. No stars in it.\n\nIf you see a face there, wait. It may not be yours.',
 'Kurohama Cairn':'Each man put down a stone for the one before him.\n\nThe last stone is small. A child carried it.'}
// Letters made of nothing but a verse: letters.js shows them like any other paper.
for(const [n,text] of Object.entries(VERSES))LETTERS['verse:'+n]={verse:true,color:'#d8b25a',site:null,title:'A strip of paper',to:'For whoever is walking',text,sign:'[no name]',find:'it',line:''}
const LINES=['You are looking for something. It knows.','Do not thank me. You have not been there yet.','I only carry them. I do not read them.']
export function wayside(land){
 const {map,fight,player:P,effects:fx,world}=land,E=land.encounters,B=E.build
 const next=()=>Object.keys(VERSES).map(n=>map.site(n)).filter(s=>s&&!state.found.includes(s.name)&&!f()['paper:verse:'+s.name]).sort((a,b)=>Math.hypot(a.x-P.pos.x,a.y-P.pos.z)-Math.hypot(b.x-P.pos.x,b.y-P.pos.z))[0]
 // The circle never has the place in its middle.
 const circle=n=>{const s=map.site(n),a=rand(s.x,s.y,5)*6.283,r=22+20*rand(s.x,s.y,6);return {id:'verse '+n,x:s.x+Math.cos(a)*r,z:s.y+Math.sin(a)*r,r:62,kind:'verse',site:n,text:'Somewhere in here'}}
 B.monk=(c,ev)=>{
  const s=next(),a=ev.a,route=[[c.X+Math.sin(a)*13,c.Z+Math.cos(a)*13],[c.X-Math.sin(a)*13,c.Z-Math.cos(a)*13]].filter(q=>map.open(...q))
  const p=c.person({name:'a monk',look:dress('hat',1,{robe:'#b08a3e',accent:'#5a4630',hat:'#8a7a54'}),dx:0,dz:0,yaw:a+PI,work:'Idle_FoldArms_Loop',brave:true,route:route.length>1?route:undefined}),lamp={p:p.pos.clone().setY(p.pos.y+1),color:'#ffcf8a'};c.b.lamps.push(lamp);c.monk=p
  c.tick(()=>lamp.p.set(p.pos.x,p.pos.y+1.1,p.pos.z));let gave=false
  if(!s)return
  p.verb='Talk to';p.talk=async()=>{if(gave)return;gave=true;p.route=null;p.stop(.2);p.goal=Math.atan2(P.pos.x-p.pos.x,P.pos.z-p.pos.z)
   const n=Object.keys(f()).filter(k=>k.startsWith('paper:verse:')).length%LINES.length;if(voiced(LINES[n],'A monk'))await say({who:'A monk',text:LINES[n]});else await new Promise(r=>setTimeout(r,500))
   await land.paper('verse:'+s.name);(state.told||=[]).push(circle(s.name));land.hud.toast('A circle on your map.');changed();save();p.talk=null;ev.done=true
   const to={x:p.pos.x+(p.pos.x-P.pos.x)*9,z:p.pos.z+(p.pos.z-P.pos.z)*9};world.push(to,.5);p.follow_=new V(to.x,0,to.z)}}
 // ---------------- the false surrender ----------------
 const lie=Object.assign(move([[900,'Crouch_Idle_Loop',0,900]],{loop:true,stay:true,grip:.6,fade:.3}),{scripted_:true}),knee=Object.assign(move([[900,'Fixing_Kneeling',0,900]],{loop:true,stay:true,grip:0,fade:.3}),{scripted_:true})
 B.trap=(c,ev)=>{
  const b=c.b,r=k=>rand(ev.x|0,ev.z|0,k),col=lands.find(l=>l.id===landAt(c.X,c.Z).id)?.color||'#888',a0=ev.a+PI;E.fireAt(c,c.X,c.Z,{embers:true})
  const on=(a,d)=>[Math.sin(a0+a)*d,Math.cos(a0+a)*d]
  {const [x,z]=on(2.4,5.6);c.at(x,z,a0+2.4+PI).tent(3.4,2.8,1.9,'#8a8068')}{const [x,z]=on(-2.3,5.4);c.at(x,z,a0-2.3+PI).bedrolls(3)}{const [x,z]=on(3.3,4.6);c.at(x,z,.4).crates(3)}
  // The flag, and in front of it the swords, side by side, handles toward you.
  {const [x,z]=on(.5,3.7);c.at(x,z,a0).banner('#e6e2d6',3.5)}
  {const [x,z]=on(-.1,3.3);c.at(x,z,a0);for(let i=0;i<5;i++){b.box((i-2)*.34,.03,0,.045,.03,.95,'#cfd8dc');b.box((i-2)*.34,.035,.6,.05,.05,.28,i%2?'#3a2a22':'#5a2a27')}}
  {const [x,z]=on(1.5,3.2);c.at(x,z,.8).box(0,.1,0,.5,.16,.42,col);c.at(x+.5,z+.5,2).box(0,.08,0,.42,.12,.42,'#6d6046')}
  const kinds=B.pool(c.X,c.Z),n=4+Math.floor(r(2)*2),list=[]
  for(let i=0;i<n;i++){const [x,z]=on(1+i/n*6.283+r(i+5)*.4,8.2+1.8*r(i+15));list.push([kinds[i%kinds.length],x,z,{yaw:Math.atan2(-x,-z),facing:Math.atan2(-x,-z)}])}
  const bait=r(30)<.6;if(bait){const [x,z]=on(.15,1.9);list.push([kinds[1],x,z,{yaw:a0,facing:a0}])}
  const g=c.group(ev.gid,list,{again:0,reward:()=>{ev.done=true;ev.clear=true}});if(!g)return;const men=g.members;ev.men=men
  men.forEach((e,i)=>{const b_=bait&&i===men.length-1;e.draw(!b_);e.hides_=!b_;e.patrol=function(dt){this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},this.goal,.2)};e.script_={act:'x'};e.play(b_?knee:lie)})
  let sprung=false,took=false
  const spring=quiet=>{if(sprung)return;sprung=true;ev.sprung=true;fight.shake=Math.max(fight.shake,.04)
   men.forEach((e,i)=>land.timers.push({t:quiet?0:.08*i,r:()=>{if(e.dead!==undefined)return;B.wake(e);e.draw(true);e.aware=true;e.awareSeen_=true;e.engaged_=true;e.alarm=1;e.wait=.7+i*.45;if(e.hides_){const at=e.pos.clone().setY(e.pos.y+.5);fx.burst(at,{count:16,color:'#7f8a5a',speed:2.6,up:1.6,fall:4,life:.8,size:.07,spread:.5});sfx.play('swing_light',{at:e,volume:.5})}}}))
   if(men[0])fight.alert(men[0])}
  const [lx,lz]=on(3.3,3.5);c.use({dx:lx,dz:lz,r:2.1,label:()=>'Search the camp',when:()=>!took&&(!sprung||ev.clear),act:async t=>{if(!sprung){spring();return}took=true;const k=22+Math.floor(Math.random()*20);state.coins+=k;t.float('+'+k+' coins');changed();save()}})
  // Look before you walk in: the grass has men in it, and any one of them can be reached first.
  c.tick(()=>{if(sprung)return;for(const e of men)if(e.dead===undefined&&e.script_&&!e.move)e.play(lie);if(P.dead||land.quiet)return
   if(flat(P.pos,{x:c.X,z:c.Z})<3.9||men.some(e=>e.dead===undefined&&(e.aware||e.hp<e.max-.01))||men.filter(e=>e.dead!==undefined).length>1)spring(men.some(e=>e.aware))})}
 E.types.push(['monk',.13],['trap',.14])
 land.wayside={next,circle,verses:VERSES}
}
