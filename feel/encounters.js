// Life on the land between the villages (owner, round 3: "game feels empty").
//  · Camps: 3-5 small enemy camps in every land, off the roads but near them, men sitting round a glyph fire.
//    Each visit rolls: they know you (the 2 s recognition beat, awareness.js) or they let you pass (they watch, one spits).
//    Cleared: loot, and the fire burns down to embers. Some captains carry a letter (letters.js carry()).
//  · World events, spawned ahead of you every 150-250 m of travel, never on top of each other:
//    a hanging or a kneeling execution in progress, guards beating a man, a skirmish of villagers or ronin against soldiers,
//    a roaming patrol (+25% health, faster), and a ghostly stranger who has been waiting for you and hands over a letter.
//  · The first stranger stands in a field near Aoba. He is a goal on the map with a "?" from the end of the opening:
//    his letter is the castle (Death), the first magic.
// Nothing here prints a line that has no voice file: thanks_N and stranger_N play when voices/have.js lists them, else nothing.
import * as THREE from 'three'
import {dress,Person} from './people.js'
import {move} from './fighter.js'
import {Enemy,kind as KIND} from './enemy.js'
import {perceive,spot,calm} from './awareness.js'
import {sense} from './stealth.js'
import {state,save,changed,give,has,now} from './state.js'
import {lands,landAt,danger,turn} from './territories.js'
import {sins} from './sins.js'
import {rand} from './world.js'
import {paint} from './nature.js'
import {glow,solidMaterial} from './structures.js'
import {LETTERS,carry,placeOf} from './letters.js'
import {GATES,unlocked} from './missions.js'
import {files as voiced,say as voice,speaking} from './voice.js'
const V=THREE.Vector3,PI=Math.PI,f=()=>state.flags,pick=a=>a[Math.floor(Math.random()*a.length)]

// ---------------- spoken lines (plan/thanks-lines.md) ----------------
// Which recorded voice fits whom: old man, young man, woman, boy.
const THANKS={old:[1,2],man:[3,4],hat:[3,4],woman:[5,6],child:[7,8]}
export const THANK_TEXT={1:'Thank you. I thought the ground had me.',2:'Bless your hands. Now go, before more of them come.',3:'I owe you my life. I will not forget your face.',4:'They would have killed me for a sack of rice. Thank you.',5:'Thank you… thank you. I have to get home to my children.',6:'Thank you. They will not come back for me, will they?',7:'Thank you, sir! I will run, I will run!',8:'My father said you were dead. Thank you.'}
export const STRANGER_TEXT={1:'I have been waiting for you.',2:'I have been waiting for you. Longer than you know.',3:'I have been waiting for you, Sanada.'}
// Plays a recorded line. No file, no sound and no subtitle.
function speak(file,who,text){if(!voiced.has(file))return Promise.resolve(false);return voice({who,text,file}).then(()=>true)}

// ---------------- the fire ----------------
// Ragged tongues in glow letters, the way campfire.js draws the Lone Pine's fire.
function flameGeo(r,h,color){const g=new THREE.ConeGeometry(r,h,5,4,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/h+.5;p.setX(i,p.getX(i)*(1-.3*y)+.09*Math.sin(y*6+i*.7)*y);p.setZ(i,p.getZ(i)*(.6+.4*Math.cos(i)))}g.translate(0,h/2,0);return paint(g,color,0)}
const TONGUES=[[.22,.85,'#b8431a'],[.15,1.1,'#ff8a30'],[.12,.75,'#ffb050'],[.08,.55,'#ffe2a0'],[.16,.65,'#e8662a'],[.1,.9,'#ff9a3a'],[.11,.6,'#d4521e']].map(([r,h,c])=>flameGeo(r,h,c))

export function encounters(land){
 const {map,fight,player:P,effects:fx,hud}=land,kit=land.kit,W=()=>land.world
 const clipLen=n=>kit.clip[n]?.length||1
 const loops={},loop=n=>loops[n]||=Object.assign(move([[900,n,0,900]],{loop:true,stay:true,grip:0,fade:.4}),{scripted_:true})
 const once=(n,k=1,o={})=>Object.assign(move([[clipLen(n)/k,n,0,clipLen(n)]],{grip:0,fade:.15,...o}),{scripted_:true})
 const hold=(n,a,b)=>Object.assign(move([[900,n,a,b]],{stay:true,grip:0,fade:.2}),{scripted_:true})
 const live=()=>!!f().prologue&&!land.quiet&&!land.staged
 const flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 // ---------------- ground ----------------
 // Level, dry, walkable ground of radius R: no water, creek, steep bank, road or named place under it.
 const ground=(x,z,R,road=.3)=>{
  if(!map.open(x,z)||map.stop(x,z))return false;const h=map.height(x,z);if(h<.7)return false
  for(let k=0;k<10;k++){const q=k/10*6.283;for(const r of [R*.5,R]){const px=x+Math.cos(q)*r,pz=z+Math.sin(q)*r,g=map.height(px,pz);if(!map.open(px,pz)||map.stop(px,pz)||g<.5||Math.abs(g-h)>1.1)return false}}
  if(map.road(x,z)>road)return false;const c=map.creekAt?.(x,z);if(c&&c[0]<R+4)return false
  return !map.villageAt?.(x,z)
 }
 const clear=(x,z,R)=>map.sites.every(s=>Math.hypot(s.x-x,s.y-z)>s.r*1.5+R+10)&&land.defs.every(d=>Math.hypot(d.x-x,d.z-z)>d.r+R+8)
 // ---------------- men who are not fighting yet ----------------
 // A man sitting, eating, warming his hands or beating somebody plays a scripted move, so the enemy update never reaches
 // his patrol. This takes the patrol's place: the same sight and hearing (awareness.js), then the same recognition beat.
 const still=function(dt){this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},this.goal,.2)}
 const wake=e=>{if(e.move?.scripted_)e.stop(.15);e.lift=0;e.script_=null;e.patrol=Enemy.prototype.patrol}
 const watch=(e,dt,time)=>{
  if(e.dead!==undefined)return false
  if(e.aware||e.spot_){if(e.script_)wake(e);return false}
  const far=flat(e.pos,P.pos);if(far>30)return true
  e.alarm=perceive(e,dt,P,far,fight,time,W(),sense,has)
  if(e.alarm>=1){wake(e);spot(e,fight,P);return false}
  return true
 }
 const wakeAll=(men)=>{for(const e of men)if(e.dead===undefined&&!e.aware){wake(e);fight.alert(e);e.aware=true;e.alarm=1}}
 // A captain is quicker and holds more.
 const harden=(e,k=1.25,pace=1.18)=>{e.hp=e.max=Math.round(e.max*k*10)/10;e.haste=(e.haste||1)*pace;e.rank={...e.rank,pace:e.rank.pace*pace,rest:e.rank.rest.map(t=>t/pace)}}
 const pool=(x,z)=>{const d=danger(x,z),l=landAt(x,z).id
  if(l==='shogun')return ['Hatamoto','Hatamoto Spear','Duelist','Knife Thrower','Hatamoto']
  if(d<.25)return ['Recruit','Recruit','Spearman','Recruit','Duelist']
  if(d<.55)return ['Recruit','Duelist','Spearman','Knife Thrower','Recruit','Spearman']
  return ['Duelist','Spearman','Heavy','Knife Thrower','Duelist','Spearman']}

 // ================= camps =================
 // Placed once, the same in every game: along the roads of each land, 16-26 m off the road, far from places and each other.
 const camps=[],SIN_NEAR=sins.map(s=>({sin:s.sin,x:s.at[0],z:s.at[1]}))
 {const cand=new Map()
  map.roads.forEach((r,ri)=>{if(r.climb)return;const pts=r.points;for(let i=1;i<pts.length-1;i+=2){const [x,z]=pts[i],A=pts[i-1],B=pts[i+1],a=Math.atan2(B[0]-A[0],B[1]-A[1]),side=rand(ri,i,3)<.5?1:-1,off=16+rand(ri,i,4)*10
   for(const s of [side,-side]){const cx=x+Math.cos(a)*s*off,cz=z-Math.sin(a)*s*off;const l=landAt(cx,cz);(cand.get(l.id)||cand.set(l.id,[]).get(l.id)).push({x:cx,z:cz,a,k:rand(ri*31+i,s+5,7)})}}})
  const far=(x,z,d)=>camps.every(c=>Math.hypot(c.x-x,c.z-z)>d)
  for(const l of lands){
   const list=(cand.get(l.id)||[]).sort((p,q)=>p.k-q.k),want=4
   // One near the Sin's own ground: his men, 60-110 m out from where he waits.
   const s=SIN_NEAR.find(s=>s.sin===l.sin)
   if(s){let best=null;for(const q of list){const d=Math.hypot(q.x-s.x,q.z-s.z);if(d<60||d>130||!far(q.x,q.z,90)||!clear(q.x,q.z,10)||!ground(q.x,q.z,7))continue;best=q;break}
    if(!best)for(let r=70;r<=120&&!best;r+=12)for(let k=0;k<16;k++){const x=s.x+Math.cos(k*.39+r)*r,z=s.z+Math.sin(k*.39+r)*r;if(landAt(x,z).id===l.id&&far(x,z,90)&&clear(x,z,10)&&ground(x,z,7,.15)){best={x,z,a:0};break}}
    if(best)camps.push({x:best.x,z:best.z,a:best.a,land:l.id,sin:true})}
   let n=0;for(const q of list){if(n>=want)break;if(!far(q.x,q.z,120)||!clear(q.x,q.z,10)||!ground(q.x,q.z,7))continue;camps.push({x:q.x,z:q.z,a:q.a,land:l.id});n++}
   // Too few roads in this land (the snow, the cedar woods): open ground anywhere in it, nearest a trail first.
   if(n<want){const grid=[];for(let x=30;x<map.width-30;x+=26)for(let z=30;z<map.depth-30;z+=26){const jx=x+(rand(x,z,21)-.5)*14,jz=z+(rand(x,z,22)-.5)*14;if(landAt(jx,jz).id!==l.id)continue;grid.push({x:jx,z:jz,a:rand(x,z,23)*6.283,k:rand(x,z,24)})}
    grid.sort((p,q)=>p.k-q.k);for(const q of grid){if(n>=want)break;if(!far(q.x,q.z,110)||!clear(q.x,q.z,10)||!ground(q.x,q.z,7,.2))continue;camps.push({x:q.x,z:q.z,a:q.a,land:l.id});n++}}
  }
  camps.forEach((c,i)=>{c.id='camp '+c.land+' '+i;c.n=3+Math.floor(rand(c.x|0,c.z|0,11)*4);c.captain=rand(c.x|0,c.z|0,12)<.45||c.sin})
  // Captains who carry a letter to a magic: one camp in each of five lands (the castle letter is the first stranger's).
  // A clue is only ever found in the land its magic lies in (Jonathan, 2026-12-22).
  for(const [letter,id] of [['reef','west'],['bell','snow'],['puppet','war'],['briar','war'],['basin','shore'],['lantern','blossom'],['rock','plains']]){const c=camps.find(c=>c.land===id&&!c.sin&&!c.letter);if(!c)continue;c.captain=true;c.letter=letter;c.gid='(order) '+c.letter;carry(c.letter)}
  for(const c of camps){c.gid??='camp '+c.id;world().clearings.push({x:c.x,y:c.z,r:9})}
 }
 function world(){return land.world}
 land.wildCamps=camps
 // How long a camp stays empty, in days of 25 minutes: 11 to 20 minutes, its own for each camp. Then there are men at the fire again.
 const refill=cp=>.45+.35*rand(cp.x|0,cp.z|0,13)
 for(const cp of camps)land.add(cp.id,cp.x,cp.z,9,c=>camp(c,cp))

 function fireAt(c,x,z,{embers=false,size=1}={}){
  const y=W().height(x,z),b=c.b
  b.frame(x,z,0)
  for(let i=0;i<10;i++){const a=i/10*6.283,r=.78+.05*Math.sin(i*3);b.add(new THREE.DodecahedronGeometry(.17+.05*Math.sin(i*1.7)),i%3?'#6f6c66':'#5d5a55',Math.cos(a)*r,.08,Math.sin(a)*r,[i,i*2,0],.6)}
  b.add(new THREE.CylinderGeometry(.68,.74,.06,12),'#3a3633',0,.02,0)
  for(let i=0;i<4;i++){const a=i*1.57+.4;b.add(new THREE.CylinderGeometry(.07,.09,1.05,6),i%2?'#2e2620':'#241d18',Math.cos(a)*.18,.2,Math.sin(a)*.18,[Math.sin(a)*1.05,0,-Math.cos(a)*1.05])}
  for(let i=0;i<7;i++)b.add(new THREE.DodecahedronGeometry(.07+.03*(i%3)),i%2?'#ff7a2a':'#c8401a',Math.sin(i*2.3)*.3,.07,Math.cos(i*2.3)*.3,[i,i,0],0,b.lit)
  b.round(0,0,.95,true)
  const lamp={p:new V(x,y+1,z),color:embers?'#a0401c':'#ff8a3a'};if(!embers){b.lightPool?.(5.5*size,'#ff8a3a',.5);b.lamps.push(lamp)}
  const g=new THREE.Group();g.position.set(x,y+.08,z);land.scene.add(g)
  const fl=TONGUES.map((geo,i)=>{const m=new THREE.Mesh(geo,glow),a=i*2.4,d=i?.12+.09*(i%3):0;m.position.set(Math.sin(a)*d,0,Math.cos(a)*d);m.phase=i*1.7;m.lean=[Math.cos(a)*d*.9,-Math.sin(a)*d*.9];g.add(m);return m})
  let low=embers?1:0,smoke=0
  const o={g,lamp,out(){low=Math.max(low,.001)},get low(){return low},tick(dt,time){
   if(low>0&&low<1){low=Math.min(1,low+dt*.25);if(low>=1){const i=b.lamps.indexOf(lamp);if(i>=0)b.lamps.splice(i,1)}}
   const k=(1-.82*low)*size
   for(const m of fl){const s=(.8+.25*Math.sin(time*(9+m.phase)+m.phase)+.12*Math.sin(time*23+m.phase*3))*k;m.scale.set(k*(1-.15*(s-1)),Math.max(.05,s),k*(1-.15*(s-1)));m.rotation.y+=dt*(1+m.phase*.3);m.rotation.x=m.lean[0]+.1*Math.sin(time*5+m.phase);m.rotation.z=m.lean[1]+.1*Math.sin(time*6+m.phase)}
   if(flat(P.pos,{x,z})>70)return
   const top=new V(x,y+.8*k+.2,z);if(low<1)fx.flame(new V(x,y+.3,z),dt,{size:k})
   if(Math.random()<dt*(low>=1?1.2:6))fx.burst(top,{count:1,color:low>=1?'#c8401a':Math.random()<.5?'#ffa040':'#ffd27a',speed:.35,up:low>=1?.4:.9,fall:-.45,life:2.2,size:.06,spread:.35})
   if((smoke-=dt)<0){smoke=low>=1?.5:.3;fx.burst(top.clone().setY(y+1.2),{count:1,color:'#3a3531',speed:.2,up:.35,fall:-1.1,life:4,size:.24,spread:.4})}
  }}
  c.tick((dt,time)=>o.tick(dt,time))
  const was=c.onLeave;c.onLeave=()=>{was?.();land.scene.remove(g)}
  return o
 }

 function camp(c,cp){
  const {X,Z}=c,b=c.b,r=k=>rand(X|0,Z|0,k),lid=cp.land,col=lands.find(l=>l.id===lid)?.color||'#888'
  const own=land.clans?.camp(cp),oath=own&&land.clans.sworn(own),cleared=!oath&&f()['clear:'+cp.gid]>now()-refill(cp),fire=fireAt(c,X,Z,{embers:cleared})
  // Logs to sit on, a tent or a lean-to behind them, crates, rolled bedding, a rack of spears, his banner.
  const q0=cp.a+r(1)*6.283,n=cp.n,seat=i=>{const a=q0+i/n*6.283+(r(20+i)-.5)*.3;return [Math.cos(a)*2.35,Math.sin(a)*2.35,a]}
  for(let i=0;i<n;i++){const [x,z,a]=seat(i);c.at(x*1.08,z*1.08,-a-PI/2).add(new THREE.CylinderGeometry(.2,.23,1.15,8).rotateZ(PI/2),'#5e4835',0,.2,0,[0,0,0],.4)}
  const ring=(i,m)=>{const a=q0+PI/n+i*2.1+r(30+i)*.6;return [Math.cos(a)*m,Math.sin(a)*m,a]}
  {const [x,z,a]=ring(0,6.2);c.at(x,z,-a+PI/2).tent(3.4,2.8,1.9,r(2)<.5?'#8a8068':'#6d6450')}
  {const [x,z,a]=ring(1,5.6);if(r(3)<.5)c.at(x,z,-a+PI/2).shed(3,2.2,2,'#6d6450');else c.at(x,z,-a+PI/2).bedrolls(3)}
  {const [x,z,a]=ring(2,5);c.at(x,z,-a).crates(2+Math.floor(r(4)*3))}
  {const [x,z,a]=ring(.5,4.4);c.at(x,z,-a).logs(1.4)}
  if(r(5)<.6){const [x,z,a]=ring(1.5,6.4);c.at(x,z,-a+PI/2).spears(4)}
  {const [x,z]=ring(2.6,6.8);if(own){const g=land.clans.banner(land,own,X+x,Z+z,cp.a,{h:4.2}),was=c.onLeave;c.tick(dt=>g.tick(dt));c.onLeave=()=>{was?.();g.remove()}}else c.at(x,z,0).banner(new THREE.Color(col).multiplyScalar(.6).getStyle(),3.6)}
  if(r(6)<.5){const [x,z,a]=ring(.9,3.6);c.at(x,z,-a).bags?.()}
  // Loot, once the camp is yours.
  let g=null,looted=!!f()['loot:'+cp.id]&&f()['loot:'+cp.id]>now()-refill(cp)
  {const [x,z]=ring(0,4.6);c.use({dx:x,dz:z,r:2.2,label:()=>'Search the camp',when:()=>(cleared||g?.done)&&!looted,act:async t=>{looted=true;f()['loot:'+cp.id]=now();const k=10+Math.floor(Math.random()*18)+(cp.captain?10:0);state.coins+=k;t.float('+'+k+' coins');const it=pick(['Rice Ball','Linen Bandage','Whetstone','Ash Powder','Rice Ball']);if(give(it))t.float(it);if(cp.captain&&Math.random()<.5){const m=Math.random()<.5?'Lacquer Plate':'Star Iron';if(give(m))t.float(m)}changed();save()}})}
  if(cleared)return
  // They swore to you: they shift over, and there is room by the fire.
  if(oath){for(let i=0;i<Math.min(4,n-1);i++){const [x,z]=seat(i+1);land.clans.friend(c,own,i,x*1.06,z*1.06,Math.atan2(-x,-z),i%2?'Sitting_Talking_Loop':'Sitting_Idle_Loop')}{const [x,z]=seat(0);c.use({dx:x,dz:z,r:2.2,label:()=>'Rest by their fire',when:()=>!fight.near(P.pos,20),act:()=>land.rest()})}return}
  // The men. Seated round the fire, each at something: eating, warming his hands, talking, laughing, sharpening.
  const kinds=own?land.clans.men(own,n):pool(X,Z),acts=['Sitting_Idle_Loop','Sitting_Talking_Loop','Consume','Crouch_Idle_Loop','Sitting_Talking_Loop','Interact']
  const list=[];for(let i=0;i<n;i++){const [x,z,a]=seat(i);list.push([kinds[(i+Math.floor(r(7)*9))%kinds.length],x*1.06,z*1.06,{yaw:Math.atan2(-x,-z),facing:Math.atan2(-x,-z)}])}
  if(cp.captain){const [x,z,a]=ring(0,4.2);list.push([own?land.clans.CLANS[own].champion:'Captain',x,z,{yaw:Math.atan2(-x,-z),facing:Math.atan2(-x,-z)}])}
  g=c.group(cp.gid,list,{again:refill(cp),reward:()=>{g.done=true;fire.out();f()['embers:'+cp.id]=now();save()}})
  if(!g)return
  const men=g.members;land.weakness?.(cp,men)
  men.forEach((e,i)=>{const cap=e.rank.captain;if(cap)harden(e,1.15,1.12);e.draw(false);e.patrol=still
   const act=cap?'Idle_FoldArms_Loop':acts[(i+Math.floor(r(8)*6))%acts.length]
   e.script_={act};e.play(loop(act));if(/^Sitting/.test(act))e.lift=0})
  // The roll, once a visit: they know you, or they let you go by. A clan that has lost a banner to you always knows you (Jonathan, 2026-12-23).
  const roll=Math.random()<.5,angry=()=>!!own&&(land.clans.C(own).n||0)>0
  let spat=false,waking=false
  c.tick((dt,time)=>{
   if(!live())return
   const mode=roll||angry()?'know':'pass'
   const any=men.some(e=>e.dead===undefined&&(e.aware||e.spot_)),hurt=men.some(e=>e.dead!==undefined||e.hp<e.max-.01)
   if((any||hurt)&&!waking){waking=true;if(mode==='pass'||hurt)wakeAll(men)}
   for(const e of men){if(e.dead!==undefined)continue
    if(mode==='know'||waking){e.wary=angry();watch(e,dt,time);continue}
    // They let you pass: heads turn as you go by. One spits.
    const d=flat(e.pos,P.pos);if(d<11&&!e.move?.oneshot_)e.goal=Math.atan2(P.pos.x-e.pos.x,P.pos.z-e.pos.z)
    if(!spat&&d<6.5&&!e.rank.captain){spat=true;const head=e.pos.clone().setY(e.pos.y+1.25+(e.lift||0)),dir=new V(P.pos.x-e.pos.x,-.6,P.pos.z-e.pos.z).normalize();setTimeout(()=>fx.burst(head,{count:7,color:'#cfc9b8',speed:2.4,dir,size:.045,life:.55,fall:3,spread:.2}),350)}
   }})
 }

 // ================= world events =================
 const events=[],SLOTS=4,BUILD_={}
 let walked=0,next=70+Math.random()*40,last=null,strangers=0,lastType=null
 const TYPES=[['hang',.2],['beat',.22],['skirmish',.24],['patrol',.22],['stranger',.12]]
 const choose=()=>{const ok=TYPES.filter(([t])=>t!==lastType&&(t!=='stranger'||nextLetter()!==undefined&&walked>0));const sum=ok.reduce((s,q)=>s+q[1],0);let x=Math.random()*sum;for(const [t,w] of ok){if((x-=w)<=0)return t}return ok[0][0]}
 // Ahead of you, out past the fog, on open ground that is nobody's.
 const spotAhead=(R=8)=>{
  const v=P.vel&&Math.hypot(P.vel.x,P.vel.z)>.5?Math.atan2(P.vel.x,P.vel.z):P.yaw
  for(const d of [66,74,58])for(const o of [0,.35,-.35,.7,-.7,1.1,-1.1]){const a=v+o,x=P.pos.x+Math.sin(a)*d,z=P.pos.z+Math.cos(a)*d
   if(!ground(x,z,R,.5)||!clear(x,z,R)||treed(x,z,R+2)||events.some(e=>Math.hypot(e.x-x,e.z-z)<90)||camps.some(c=>Math.hypot(c.x-x,c.z-z)<70))continue
   return [x,z,a]}
  return null}
 // Trees and rocks already standing there (a built chunk): no hanging hidden under a tree, no fight lost in a wood.
 const treed=(x,z,R)=>{const S=W().solids;for(let i=Math.floor((x-R)/8);i<=Math.floor((x+R)/8);i++)for(let j=Math.floor((z-R)/8);j<=Math.floor((z+R)/8);j++)for(const o of S.get(i+','+j)||[])if(Math.hypot(o.x-x,o.z-z)<R+(o.r??1))return true;return false}
 let evN=0
 const spawnEvent=(type,at)=>{const [x,z,a]=at,slot=[0,1,2,3,4].find(s=>!events.some(e=>e.slot===s)),id='event '+type+' '+(++evN),ev={id,type,x,z,a,born:T(),slot,gid:'ev:'+type+':'+slot}
  events.push(ev);world().clearings.push(ev.clearing={x,y:z,r:9});land.add(id,x,z,10,c=>{ev.c=c;ev.entered=true;BUILD[type](c,ev)});return ev}
 const T=()=>performance.now()/1000
 const drop=ev=>{const k=world().clearings.indexOf(ev.clearing);if(k>=0)world().clearings.splice(k,1);if(land.live.has(ev.id))land.leave(ev.id);const i=land.defs.findIndex(d=>d.id===ev.id);if(i>=0)land.defs.splice(i,1);events.splice(events.indexOf(ev),1)}
 land.encounters={events,camps,types:TYPES,build:BUILD_,ground,clear_:clear,fireAt,clear:()=>{for(const ev of [...events])drop(ev)},spawn:(type,x,z)=>spawnEvent(type,x!=null?[x,z,P.yaw]:spotAhead()||[P.pos.x+20,P.pos.z+20,0])}
 let tick=0
 land.systems.push(dt=>{
  if(!live()||P.dead)return
  const p=P.pos;if(last){const m=Math.hypot(p.x-last.x,p.z-last.z);if(m<8&&!P.boat)walked+=m}last=p.clone()
  if((tick-=dt)>0)return;tick=.5
  for(const ev of [...events]){const d=Math.hypot(ev.x-p.x,ev.z-p.z),age=T()-ev.born;if(ev.done&&d>85||!ev.entered&&(d>160||age>360&&d>100)||ev.entered&&!land.live.has(ev.id)&&d>100)drop(ev)}
  if(walked<next||events.length>=SLOTS||land.busy||fight.near(p,30)||map.where(p.x,p.z)||map.villageAt?.(p.x,p.z)||P.boat)return
  const type=choose(),at=spotAhead(type==='skirmish'?10:8);if(!at){next=walked+30;return}
  walked=0;next=62+Math.random()*52;lastType=type;spawnEvent(type,at)
 })
 // ---------- someone saved ----------
 // He gets up, turns to you, thanks you in his own voice, and runs.
 const thank=async(p,k)=>{
  if(p.thanked_)return;p.thanked_=true;p.lift=0;p.stop(.3);p.bound=true;p.home.copy(p.pos)
  p.face0=p.goal=Math.atan2(P.pos.x-p.pos.x,P.pos.z-p.pos.z);p.work='Idle_Loop'
  await new Promise(r=>setTimeout(r,600));for(let i=0;i<50&&speaking();i++)await new Promise(r=>setTimeout(r,100));p.stop(.2);p.work='Yes';const list=THANKS[k]||THANKS.man,n=pick(list)
  await speak('thanks_'+n,'A villager',THANK_TEXT[n]);await new Promise(r=>setTimeout(r,900))
  p.stop(.2);p.work='Idle_Loop';p.bound=false
  flee(p,k)
 }
 // Off he runs, and he is remembered (kin.js: the ones you saved).
 const flee=(p,k)=>{
  land.kin?.add(p,k);p.bound=false
  const away=new V(p.pos.x-P.pos.x,0,p.pos.z-P.pos.z).normalize(),to=p.pos.clone().addScaledVector(away,34);const q={x:to.x,z:to.z};W().push(q,.5);p.follow_=new V(q.x,0,q.z);p.onArrive=()=>{p.gone_=true;p.root.visible=false;for(const m of p.props)m.visible=false}
 }
 const villager=(c,k,i,o={})=>{const p=c.person({name:'',look:dress(k,i),brave:true,...o});p.kin_={k,i};return p}

 BUILD_.thank=thank;BUILD_.flee=flee;BUILD_.villager=villager;BUILD_.harden=harden;BUILD_.pool=pool;BUILD_.wake=wake
 const BUILD=Object.assign(BUILD_,{
  // ---------- a hanging, or a man on his knees under a raised sword ----------
  hang(c,ev){
   const {X,Z}=c,a=ev.a+PI,kneel=Math.random()<.4,k=pick(['man','old','woman','man','child']),dz=0
   const fwd=[Math.sin(a),Math.cos(a)],side=[Math.cos(a),-Math.sin(a)],L=(u,v)=>[side[0]*u+fwd[0]*v,side[1]*u+fwd[1]*v]
   const man=villager(c,k,Math.floor(Math.random()*9),{dx:0,dz:0,yaw:a,work:kneel?'Fixing_Kneeling':'Idle_No_Loop'});man.bound=true
   let crate=null,rope=null,top=0
   if(!kneel){
    // Gallows: two posts, a beam, a rope to his neck, a crate under his feet.
    c.at(0,0,-a).post(-1.3,0,3.5,.12,'#4a3a2f');c.b.post(1.3,0,3.5,.12,'#4a3a2f');c.b.box(0,3.35,0,3.1,.2,.22,'#4a3a2f');c.b.box(-1.05,2.9,0,.12,.7,.12,'#3d3129',[0,0,.7]);c.b.round(-1.3,0,.2).round(1.3,0,.2)
    const y=W().height(X,Z);top=y+3.25
    crate=new THREE.Mesh(paint(new THREE.BoxGeometry(.62,.5,.62),'#6b5338',.25),solidMaterial);crate.position.set(X,y+.25,Z);land.scene.add(crate)
    rope=new THREE.Mesh(paint(new THREE.CylinderGeometry(.025,.025,1,5).translate(0,-.5,0),'#a89468'),solidMaterial);rope.position.set(X,top,Z);land.scene.add(rope)
    man.lift=.5;man.pos.set(X,y,Z)
   }
   // His men: one at his side (the one who kicks the crate or swings), an officer reading, two more facing out.
   const out=a+PI,face=(x,z)=>Math.atan2(-x,-z)
   const list=[[kneel?'Duelist':'Recruit',...L(kneel?-.2:.9,kneel?-1.1:.3),{yaw:kneel?a:a-PI/2}],[Math.random()<.4?'Captain':'Duelist',...L(-2.6,2.4),{yaw:out+.3}],['Spearman',...L(2.8,2.6),{yaw:out-.2}],['Recruit',...L(-3.4,-.8),{yaw:out}]]
   const g=c.group(ev.gid,list.map(q=>[q[0],q[1],q[2],{...q[3],facing:q[3].yaw}]),{again:0,reward:()=>{if(man.dead===undefined&&!ev.dead){ev.done=true;man.lift=0;if(crate)crate.visible=false;if(rope)rope.visible=false;thank(man,k)}else ev.done=true}})
   const men=g?g.members:[],ex=men[0]
   for(const e of men)if(e.rank.captain)harden(e,1.15,1.12)
   if(kneel&&ex){const was=ex.patrol;ex.draw(true);ex.patrol=function(dt,...r){this.raised=1;return was.call(this,dt,...r)}}
   let t=null,dying=0
   c.tick((dt,time)=>{
    if(!live())return
    const y=W().height(X,Z)
    if(rope&&man.dead===undefined&&!ev.done){rope.scale.y=Math.max(.2,top-(y+.5+1.55));rope.position.set(man.pos.x,top,man.pos.z)}
    if(ev.dead){if(man.lift>.6){man.yaw=a+.18*Math.sin(time*1.3);if(rope){rope.position.set(man.pos.x,top,man.pos.z);rope.scale.y=Math.max(.2,top-(y+man.lift+1.5))}}return}
    if(ev.done)return
    const angry=men.some(e=>e.aware||e.spot_||e.dead!==undefined)
    if(angry){if(ex)ex.raised=0;if(t!==null){hud.timer(null);t=null}return}
    const d=flat(P.pos,{x:X,z:Z});if(t===null&&d<34){t=42}
    if(t===null)return
    if(d>70){hud.timer(null);return}
    if(!land.busy)t-=dt;hud.timer(kneel?'The sword':'The rope',t/42)
    if(t<=0){hud.timer(null);ev.dead=true;ev.done=true
     if(kneel&&ex){ex.raised=0;ex.aimAt=man;ex.play(Object.assign(move([[.5,'Sword_Regular_C',.25,.545],[.3,'Sword_Regular_C',.545,.7],[.8,'Sword_Regular_C',.7,1.6]],{grip:1,fade:.1}),{scripted_:true}));setTimeout(()=>{ex.aimAt=null;if(land.kill)land.kill(man);else man.dead=0},500)}
     else{const v=new V(fwd[0],0,fwd[1]);let s=0;land.timers.push({f:()=>{s+=1/60;if(crate){crate.position.addScaledVector(v,.06);crate.position.y=Math.max(y+.25,crate.position.y-.01);crate.rotation.z+=.08}return s>.6},r:()=>{}});man.dead=9;man.lift=1.05;man.play(hold('Hit_Head',.22,.23));fx.burst(new V(X,top-.2,Z),{count:10,color:'#8a7a5c',speed:1,life:.8,size:.05})}
    }
   })
   const was=c.onLeave;c.onLeave=()=>{was?.();if(t!==null)hud.timer(null);if(crate)land.scene.remove(crate);if(rope)land.scene.remove(rope)}
  },
  // ---------- guards beating a man ----------
  beat(c,ev){
   const k=pick(['man','old','man','child','woman']),man=villager(c,k,Math.floor(Math.random()*9),{dx:0,dz:0,yaw:ev.a,work:'Crouch_Idle_Loop'});man.bound=true
   const n=2+(Math.random()<.5?1:0),list=[];for(let i=0;i<n;i++){const q=ev.a+PI+(i-(n-1)/2)*1.25,x=Math.sin(q)*1.25,z=Math.cos(q)*1.25;list.push([i===0&&Math.random()<.25?'Spearman':'Recruit',x,z,{yaw:Math.atan2(-x,-z),facing:Math.atan2(-x,-z)}])}
   if(Math.random()<.5){const q=ev.a+PI,x=Math.sin(q)*4.2,z=Math.cos(q)*4.2;list.push(['Duelist',x,z,{yaw:ev.a,facing:ev.a}])}
   const g=c.group(ev.gid,list,{again:0,reward:()=>{ev.done=true;if(man.dead===undefined)thank(man,k)}})
   const men=g?g.members:[]
   const hits=[once('Punch_Cross',1.1),once('Melee_Hook',1.1),once('Sword_Attack',1.3)]
   men.forEach((e,i)=>{if(flat(e.pos,man.pos)<2){e.draw(false);e.patrol=still;e.script_={beat:true,t:.4+i*.7}}else e.script_=null})
   let woke=false
   c.tick((dt,time)=>{
    if(!live()||ev.done)return
    if(!woke&&men.some(e=>e.aware||e.spot_||e.dead!==undefined)){woke=true;wakeAll(men);if(man.dead===undefined){man.stop(.2);man.play(loop('Crouch_Idle_Loop'))}}
    for(const e of men){if(e.dead!==undefined||!e.script_)continue;if(!watch(e,dt,time))continue
     e.goal=Math.atan2(man.pos.x-e.pos.x,man.pos.z-e.pos.z)
     if((e.script_.t-=dt)<0&&!e.move){e.script_.t=1.3+Math.random()*1.8;e.play(pick(hits));setTimeout(()=>{if(ev.done||woke||man.dead!==undefined)return;man.play(once(Math.random()<.5?'Hit_Chest':'Hit_Head',1.2));if(Math.random()<.4)fx.burst(man.pos.clone().setY(man.pos.y+.7),{count:6,color:'#7a1c14',speed:1.6,size:.05,life:.5,fall:2})},380)}}
   })
  },
  // ---------- villagers or ronin against soldiers, really fighting ----------
  skirmish(c,ev){skirmish(c,{x:c.X,z:c.Z,a:ev.a,allies:2+Math.floor(Math.random()*3),foes:3+Math.floor(Math.random()*3),gid:ev.gid,ev})},
  // ---------- a patrol on the road: slightly stronger, slightly faster, sometimes a captain ----------
  patrol(c,ev){
   const kinds=pool(c.X,c.Z),n=3+(Math.random()<.5?1:0),cap=Math.random()<.4,side=ev.a+PI/2,far=46
   const b=[Math.sin(side)*far,Math.cos(side)*far],ok=map.open(c.X+b[0],c.Z+b[1])&&!map.stop(c.X+b[0],c.Z+b[1]),route=ok?[[0,0],b,[0,0],[-b[0]*.6,-b[1]*.6]]:[[0,0],[-b[0]*.6,-b[1]*.6]]
   const list=[];for(let i=0;i<n;i++){const q=side+PI+(i%2?.4:-.4),d=1.5+i*1.4;list.push([cap&&i===0?'Captain':kinds[(i+2)%kinds.length],Math.sin(q)*d,Math.cos(q)*d,{route:route.map(([x,z])=>[x+Math.sin(q)*d,z+Math.cos(q)*d])}])}
   const g=c.group(ev.gid,list,{again:0,reward:()=>{ev.done=true}})
   for(const e of g?g.members:[]){harden(e,e.rank.captain?1.4:1.25,1.2)}
   // A patrol walks: keep its def where the men are, so it is not torn down while they are near you.
   c.tick(()=>{if(!g)return;const m=g.members.find(e=>e.dead===undefined);if(m){ev.x=m.pos.x;ev.z=m.pos.z;const d=land.defs.find(d=>d.id===ev.id);if(d){d.x=m.pos.x;d.z=m.pos.z}}else ev.done=true})
  },
  stranger(c,ev){stranger(c,ev)}
 })

 // ---------------- the skirmish ----------------
 // Friends are Enemy fighters on the allies list (fight.js already moves them and swings at the nearest hostile).
 // Their foes are told who to fight; this drives the foes' blows at them, since the fight only schedules blows at you.
 const allyLook=(i)=>{const k=pick(['man','man','hat','old']),ronin=Math.random()<.4;return dress(ronin?'hat':k,i,ronin?{unarmed:false,weapon:'katana',robe:pick(['#4a4640','#3d3a35','#55504a']),hat:'#3a352f'}:{unarmed:false,weapon:Math.random()<.5?'spear':'katana'})}
 function skirmish(c,{x,z,a=0,allies=3,foes=4,gid,ev,village,men,quiet,as}){
  const kinds=pool(x,z),side=[Math.cos(a),-Math.sin(a)],A=[],list=[]
  for(let i=0;i<allies;i++){const u=(i-(allies-1)/2)*1.6,px=x+side[0]*u-Math.sin(a)*1.2,pz=z+side[1]*u-Math.cos(a)*1.2,p={x:px,z:pz};W().push(p,.5)
   const look=as?as(i).look:allyLook(i+Math.floor(Math.random()*9)),e=new Enemy(land.scene,kit,{kind:KIND.Duelist,over:{name:'a villager',hp:7.5,skilled:false,armored:false,captain:false,calls:false,look}})
   e.at(p.x,p.z,a);e.home=e.pos.clone();e.lookO_=look;e.ally=true;e.aware=true;e.awareSeen_=true;e.keep=40;e.side_='friend';e.kindOf_=look.size<.8?'child':look.hat==='#3a352f'?'hat':'man'
   e.onContact=m=>allyStrike(e,m);e.onDeath=()=>{const d=new V(-Math.sin(e.goal),0,-Math.cos(e.goal));setTimeout(()=>{if(e.dead!==undefined)fx.pool(e.pos.x+d.x*.4,e.pos.y,e.pos.z+d.z*.4,.8)},450)}
   fight.allies.push(e);A.push(e)}
  if(!men)for(let i=0;i<foes;i++){const u=(i-(foes-1)/2)*1.7;list.push([kinds[(i+1)%kinds.length],x-c.X+side[0]*u+Math.sin(a)*1.6,z-c.Z+side[1]*u+Math.cos(a)*1.6,{yaw:a+PI,facing:a+PI,aware:true}])}
  const g=men?{members:men}:c.group(gid,list,{again:0,reward:()=>{if(ev)ev.done=true;won()}})
  const F=g?g.members:[]
  // quiet: they have not been noticed yet (uprising.js); wake() starts the open fight.
  let calm_=!!quiet;const engage=()=>F.filter(e=>e.dead===undefined).forEach((e,i)=>{if(e.script_)wake(e);e.aware=true;e.awareSeen_=true;e.engaged_=true;e.foe=A[i%A.length];e.wait=.4+Math.random()*1.2;e.lastHp_=e.hp});if(!calm_)engage()
  let over=false
  const won=()=>{if(over)return;over=true
   // Survivors: they lower their weapons, one of them thanks you, and they go home.
   const left=A.filter(e=>e.dead===undefined)
   left.forEach((e,i)=>{const p=new Person(land.scene,kit,{name:'',look:e.lookO_||allyLook(i),x:e.pos.x,z:e.pos.z,yaw:e.yaw,brave:true});p.place=c.def.id;c.people.push(p);land.people.push(p);e.remove();fight.allies.splice(fight.allies.indexOf(e),1)
    if(i===0&&flat(p.pos,P.pos)<30)thank(p,e.kindOf_);else{const to=p.pos.clone().add(new V(Math.sin(a+PI)*30,0,Math.cos(a+PI)*30));const q={x:to.x,z:to.z};W().push(q,.5);setTimeout(()=>{p.follow_=new V(q.x,0,q.z);p.onArrive=()=>{p.root.visible=false}},1500+i*400)}})}
  c.tick(dt=>{
   if(over||calm_||!live())return
   if(men&&F.every(e=>e.dead!==undefined)){won();return}
   const friends=A.filter(e=>e.dead===undefined)
   for(const e of F){if(e.dead!==undefined)continue
    // Cut by you: he turns on you.
    if(e.hp<e.lastHp_-.01&&flat(e.pos,P.pos)<4&&e.foe&&Math.random()<.6)e.foe=null
    e.lastHp_=e.hp
    if(e.foe&&e.foe.dead!==undefined)e.foe=friends.sort((p,q)=>flat(p.pos,e.pos)-flat(q.pos,e.pos))[0]||null
    const t=e.foe;if(!t)continue
    if(!e.move&&e.wait<=0&&!e.spot_&&flat(e.pos,t.pos)<3.4){e.begin();const [lo,hi]=e.rank.rest;e.wait=lo+Math.random()*(hi-lo)+.7}}
   // All the friends dead and you not near: the soldiers go back to watching the road.
   if(!friends.length&&flat(P.pos,{x,z})>24)for(const e of F)if(e.dead===undefined&&e.aware&&!e.foe){e.aware=false;e.alarm=0;calm(e);e.home=e.pos.clone();e.posts=null}
  })
  const was=c.onLeave;c.onLeave=()=>{was?.();for(const e of A)if(fight.allies.includes(e)){e.remove();fight.allies.splice(fight.allies.indexOf(e),1)}}
  return {allies:A,foes:F,wake(){if(calm_){calm_=false;engage()}}}
 }
 // A friend's blow: lighter than a soldier's, so the fight lasts long enough for you to join it.
 function allyStrike(e,b){const t=e.foe;if(!t||t.dead!==undefined||flat(e.pos,t.pos)>b.reach*e.span+.5)return;const r=t.struck(.8,e.pos,{pierce:true});fx.burst(fight.chest(t),{count:12,color:'#ff6a50',speed:4});if(r!=='killed'&&!t.foe&&Math.random()<.5)t.foe=e}
 land.skirmish=(c,o)=>skirmish(c,o);land.encounters.skirmish=skirmish;land.encounters.camp=camp

 // ================= ghostly strangers =================
 // A lone figure standing still in a field, pale and flickering. He has been waiting. He gives you a letter and is gone.
 const MAGIC=['castle','bell','reef','puppet','briar','lantern','basin','rock']
 function nextLetter(){
  // Only what lies in the land you are in. Nothing here ever says where a Sin sits: that you have to make somebody tell you (informant.js).
  const here=landAt(P.pos.x,P.pos.z)?.id;return MAGIC.find(id=>{const L=LETTERS[id],s=L&&placeOf(L,map);return s&&!f()['paper:'+id]&&!state.magics.includes(L.magic)&&landAt(s.x,s.y)?.id===here})
 }
 const ghostLook=i=>({...dress('old',i),robe:'#a9bab4',body:'#6d7c78',accent:'#cfdcd6',hat:'#8fa19b',rim:'#d8e4df',hair:'#dfe6e2',ghost:true,lite:true})
 function stranger(c,ev,first){
  const p=c.person({name:'the stranger',look:ghostLook(ev.slot+3),dx:0,dz:0,yaw:ev.a+PI,work:'Idle_Loop',brave:true})
  p.fx.gone.value=.25;p.verb='Talk to'
  let heard=false,fade=0,given=false,spark=0
  const n=first?1:1+Math.floor(Math.random()*3)
  p.talk=async(t,q)=>{
   if(given)return;given=true
   if(!heard){heard=true;await speak('stranger_'+n,'The stranger',STRANGER_TEXT[n])}
   const id=first||!f().lady&&!f()['paper:isle_witch']?'isle_witch':nextLetter()
   if(first)f().strangerMet=true
   if(id){await new Promise(r=>setTimeout(r,500));await land.paper(id);if(id==='isle_witch'&&!f().point)land.choose?.('lady')}
   fade=.001;changed();save()
  }
  c.tick((dt,time)=>{
   if(p.gone_)return
   const d=flat(p.pos,P.pos)
   if(d<16)p.goal=Math.atan2(P.pos.x-p.pos.x,P.pos.z-p.pos.z)
   // A shimmer that never holds still.
   if(!fade)p.fx.gone.value=.22+.1*Math.sin(time*2.3)+(Math.random()<.04?.35:0)
   if(!heard&&d<9&&live()&&!land.busy){heard=true;speak('stranger_'+n,'The stranger',STRANGER_TEXT[n])}
   if((spark-=dt)<0&&d<50){spark=.18;fx.burst(p.pos.clone().setY(p.pos.y+.4+Math.random()*1.4),{count:1,color:'#cfe3dc',speed:.25,up:.5,fall:-.3,life:1.6,size:.07,spread:.4})}
   if(fade){fade+=dt;p.fx.gone.value=Math.min(1,.25+fade/2.2);if(Math.random()<dt*30)fx.burst(p.pos.clone().setY(p.pos.y+.3+Math.random()*1.5),{count:2,color:'#dfeee8',speed:.6,up:1.2,fall:-.5,life:1.2,size:.08,spread:.5})
    if(fade>2.4){p.gone_=true;p.root.visible=false;for(const m of p.props)m.visible=false;p.talk=null;if(ev)ev.done=true}}
  })
  return p
 }
 // The first one: in a field near Aoba, where you wake after the opening. His letter leads to the woman who gives out the magics.
 const FIRST=(()=>{const s=map.site('Aoba Village');if(!s)return null
  for(const r of [95,110,80,125,140])for(let k=0;k<24;k++){const q=k/24*6.283+.6,x=s.x+Math.cos(q)*r,z=s.y+Math.sin(q)*r;if(ground(x,z,6,.15)&&clear(x,z,6)&&map.road(x,z)<.1){let near=false;for(let d=8;d<40&&!near;d+=4)for(let j=0;j<8;j++)if(map.road(x+Math.cos(j*.785)*d,z+Math.sin(j*.785)*d)>.4){near=true;break}if(near)return [x,z,Math.atan2(s.x-x,s.y-z)]}}
  return null})()
 land.firstStranger=FIRST
 if(FIRST){const [x,z,a]=FIRST;world().clearings.push({x,y:z,r:5});land.add('the waiting man',x,z,5,c=>{if(f().strangerMet||f()['paper:castle'])return;stranger(c,{a:a+PI,slot:0},true)})}
}
