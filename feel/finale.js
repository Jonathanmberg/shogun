// The last fight: one man, the First Shogun, alone at the top of his steps. There has only ever been the one.
// He dies like every other boss. Then he gets up, and that is the real fight (Jonathan, 2026-12-24: "so you think you beat him but you dont"; risen.js).
import {tempo} from './tempo.js'
import {duel} from './duel.js'
import {teach} from './schools.js'
import * as THREE from 'three'
import {blows,bow} from './enemy.js'
import {wear} from './regalia.js'
import {special,heaven} from './heaven.js'
import {vanishing} from './vanish.js'
import {steps} from './steps.js'
import {signature} from './signature.js'
import {rousing,rise,sons,ablaze} from './risen.js'
import {BlackSun} from './bigfx.js'
import {bladeLight} from './bladelight.js'
import {pose} from './stances.js'
import {sets} from './sins.js'
import {Builder} from './structures.js'
import {dress} from './people.js'
import {state,save,note,changed,armorTier,FIRST} from './state.js'
import {thin} from './fair.js'
import {sword,grave} from './gold.js'
import {move} from './fighter.js'
import {seat} from './routines.js'
import {magics} from './data.js'
import {glyphs} from './ascii.js'
import {courtDress} from './arenas/court.js'
import {lands,dead as fallen} from './territories.js'
import * as sfx from './sfx.js'
import {endCard,across} from './endcard.js'
import {HEIGHT} from './fortress.js'
import {K,name as keyName} from './keys.js'
const V=THREE.Vector3,PI=Math.PI,{cutA,cutB,over,thrust}=blows
const PLATE='#dfe4e7',LACE='#ffffff',CLOTH='#f4f6f7'
const rnd=(a,b)=>a+(b-a)*Math.random()
const motes=(f,rate,r)=>{let d=0;return (dt,fx)=>{d+=dt*rate;while(d>1){d--;const a=rnd(0,6.283),q=rnd(.2,r);fx.burst(new V(f.pos.x+Math.sin(a)*q,f.pos.y+rnd(.1,1.9),f.pos.z+Math.cos(a)*q),{count:1,color:LACE,speed:.12,up:.25,fall:-.35,life:1.5,size:.055})}}}
// The ghost comes apart as he stands there: flakes drift off his edges and rise, and a thin white mist around his feet.
const shed=f=>{const near=motes(f,6,.9);let d=0,m=0;return (dt,fx)=>{
 near(dt,fx);d+=dt*13;m+=dt*7
 while(d>1){d--;const a=rnd(0,6.283),q=rnd(.42,.6),o=new V(Math.sin(a),0,Math.cos(a));fx.burst(new V(f.pos.x+o.x*q,f.pos.y+rnd(.5,1.9),f.pos.z+o.z*q),{count:1,color:LACE,speed:.45,dir:o.multiplyScalar(2.6),up:.7,fall:-.5,life:rnd(1.2,2),size:rnd(.05,.085)})}
 while(m>1){m--;const a=rnd(0,6.283),q=rnd(.3,.6);fx.burst(new V(f.pos.x+Math.sin(a)*q,f.pos.y+.1,f.pos.z+Math.cos(a)*q),{count:1,color:'#cfd9de',speed:.2,dir:new V(Math.sin(a),0,Math.cos(a)).multiplyScalar(3),up:.05,fall:-.05,life:1.6,size:.13})}
}}
// White on white. Only the shape of the plates tells them apart.
// style: 0 the hat you started with, 1 a hood, 2 the helmet with the mask and the crest (you choose in Gear).
function white(K,f,style=2){
 const L=K.glow(LACE,.6);K.gosoku(PLATE,LACE,{w:.29,rows:6,len:.42})
 if(style<2){if(style)K.hood('#e9edef',LACE);for(const s of [1,-1])K.strip('spine003',[s*.075,.08,.19],.035,.42,LACE,{flare:1.2,cols:2,rows:7,gap:.25});return}
 K.kabuto(PLATE,LACE,LACE);const {mask,lids}=K.menpo('#f4f6f8','#15181b',{full:true,moustache:'#ffffff'})
 // His eyes are holes. Only close up, in the band (glare.js), there is light in them, and the mask is in the dark.
 f.masked=[[mask,'#c9d6dd',.3],[lids[0],'#ffffff',1.8]]
 // A fan of seven flat blades on the brow, the middle one tallest.
 for(let i=-3;i<=3;i++){const h=.36-.055*Math.abs(i),s=new THREE.Shape();s.moveTo(-.013,0);s.lineTo(-.02,h*.8);s.lineTo(0,h);s.lineTo(.02,h*.8);s.lineTo(.013,0);K.put(0,new THREE.ShapeGeometry(s),L,[i*.016,.055,.175-.004*Math.abs(i)],[0,0,-i*.27],f.hat)}
 K.put(0,new THREE.CylinderGeometry(.034,.034,.016,20).rotateX(PI/2),L,[0,.07,.182],0,f.hat)
 // Long white hair from under the helmet, and two cords down the chest.
 for(const x of [-.085,0,.085])K.strip('head',[x,.06,-.17+.03*Math.abs(x)*10],.085,.82,LACE,{flare:1.5,cols:3,rows:10,gap:.3,shape:.01})
 for(const s of [1,-1])K.strip('spine003',[s*.075,.08,.19],.035,.42,LACE,{flare:1.2,cols:2,rows:7,gap:.25})
}
wear['set:'+FIRST]=(K,f)=>{white(K,f,f.look_.style??2);f.haunt=motes(f,5,.6)}
wear.First=(K,f)=>{white(K,f);K.ground(LACE,1.5);f.haunt=shed(f)}
// The father. What was white has burnt off him: black iron, and the white is on fire. The cut you gave him is still there, and it burns too.
wear.Risen=(K,f)=>{
 const B='#262b30',I='#14171a',L=K.glow(LACE,.62),W=K.glow(LACE,.4);K.gosoku(B,LACE,{w:.3,rows:6,len:.44});K.kabuto(B,LACE,LACE);const {mask,lids}=K.menpo(I,LACE,{full:true,moustache:LACE});f.masked=[[mask,'#30363b',1],[lids[0],'#ffffff',2.6]]
 // His crest, twice as tall, and two of its blades are broken off.
 for(let i=-3;i<=3;i++){const cut=i===2?.42:i===-3?.55:1,h=(.5-.062*Math.abs(i))*cut,s=new THREE.Shape();s.moveTo(-.015,0);s.lineTo(-.024,h*.8);cut<1?(s.lineTo(-.016,h*.92),s.lineTo(.006,h*.78),s.lineTo(.022,h)):s.lineTo(0,h);s.lineTo(.024,h*.8);s.lineTo(.015,0);K.put(0,new THREE.ShapeGeometry(s),L,[i*.018,.055,.175-.004*Math.abs(i)],[0,0,-i*.3],f.hat)}
 K.put(0,new THREE.CylinderGeometry(.04,.04,.016,20).rotateX(PI/2),L,[0,.07,.182],0,f.hat)
 for(const x of [-.085,0,.085])K.strip('head',[x,.06,-.17+.03*Math.abs(x)*10],.09,1.02,LACE,{flare:1.7,cols:3,rows:11,gap:.24,shape:.01})
 for(const [x,y,l,w,a] of [[.15,.2,.13,.016,-.5],[.095,.115,.15,.026,-.86],[.02,.045,.14,.034,-.62],[-.055,-.045,.15,.028,-.84],[-.125,-.13,.14,.018,-.6]])K.put('spine003',new THREE.BoxGeometry(w,l,.01),W,[x,y,.236-.9*x*x*4],[0,x*1.6,a])
 if(!f.look_.lite)ablaze(f,K)
}
// The blade is white. Gold only where a hand would look for it.
wear.gild=(K,f)=>{
 const G=K.glow('#e9b93f',.7),W=K.mat('#f1f3f4',{gap:.4}),on=(g,at,r)=>K.put(0,g,G,at,r,f.sword)
 f.sword.children[1].material=W;on(new THREE.TorusGeometry(.05,.009,6,20),[0,0,.135]);on(new THREE.BoxGeometry(.02,.042,.045),[0,0,.17]);on(new THREE.CylinderGeometry(.021,.021,.022,10).rotateX(PI/2),[0,0,-.135])
 for(const z of [.3,.36,.42])on(new THREE.BoxGeometry(.012,.013,.026),[0,.004,z])
 f.sheath.children[0].material=f.hilt[0].material=W;f.hilt[1].material=G
}
Object.assign(sets,{[FIRST]:{robe:CLOTH,accent:LACE,hat:PLATE,rim:LACE,body:'#cfd5d9',cape:CLOTH,set:FIRST,get style(){return state.shogunLook??2}}})
const suit={...sets[FIRST],lite:false,steel:LACE,trail:LACE,first:true}
const rank=()=>({name:'The First Shogun',hp:84,span:1.05,rest:[.65,1.15],pace:2.3,boss:true,skilled:true,armored:true,spirit:true,sin:'First',openRate:1.15,patterns:[[cutA(.46)]],look:{...suit,set:null,sin:'First',ghost:true,size:1.14},far:2.9,near:10})
// The first life is the shorter one: two parts. The second has three.
const risen=()=>({...rank(),hp:275,cut:.045,pace:2.6,far:3,look:{...suit,set:null,robe:'#17191c',body:'#101214',accent:'#eef3f6',hat:'#1b1e21',rim:LACE,cape:'#131518',sin:'Risen',size:1.22}})
// His own sword first. Then each magic in turn, in its own color.
const own={pair:()=>[cutA(.46,{next:.3}),cutB(.46,{big:true})],wait:()=>[cutA(.5,{next:.8}),cutB(.44,{next:.3}),thrust(.78,{reach:4.6,big:true,stick:1})],fall:()=>[over(.85,{big:true,next:.35}),cutB(.46,{stick:.9})]}
const magic={
 Darkness:()=>[cutA(.5,{next:.3}),cutB(.46,{big:true})],
 Fear:()=>[over(1,{red:true,slam:true,big:true,reach:3.4,stick:1.3})],
 Blood:()=>[cutA(.44,{next:.24}),cutB(.44,{next:.24}),cutA(.44,{big:true})],
 Curse:()=>[cutB(.46,{next:1.1}),cutA(.42,{big:true})],
 Torment:()=>[thrust(.8,{next:.35,reach:4.6}),over(.8,{big:true})],
 Possession:p=>{const of={down:()=>cutA(.44,{next:.28}),rise:()=>cutB(.44,{next:.28}),over:()=>over(.5,{next:.3}),lunge:()=>thrust(.7,{next:.35}),dash:()=>thrust(.75,{next:.35})};return [...['down','rise',...(p.style||[])].slice(-3).map(k=>(of[k]||of.down)()),cutB(.46,{big:true})]}
}
// Two or three of his great blows in one breath. Only the last one leaves him open.
const chain=(...l)=>l.flatMap(([s,next],i)=>i<l.length-1?s.map((b,j)=>j<s.length-1?b:Object.assign(b,{next:next??.25,stick:0,big:false})):s)
const storm={
 gale:()=>chain([special.wave(.85),.12],[special.charge(.85)]),
 hammer:()=>chain([special.leap(),.3],[special.ring(.75,3.4)]),
 wheel:()=>chain([special.ring(.95,3.2),.2],[special.ring(.7,3.6),.25],[special.slam(.85)]),
 storm:()=>special.flurry(5,.33),
 hunt:()=>chain([special.pass(.95),.2],[[cutB(.5)],.2],[special.charge(.8)]),
 five:()=>[cutA(.46,{next:.2}),cutB(.4,{next:.2}),cutA(.38,{next:.45}),cutB(.42,{next:.2}),over(.7,{red:true,big:true,stick:1.2})],
 late:()=>[cutB(.5,{next:.95}),cutA(.42,{next:.2}),thrust(.72,{reach:4.8,big:true,stick:1})]
}
function rouse(e,fight,raise){
 let n=0,part=0,now=null;const P=fight.player,at=()=>e.pos.clone().setY(e.pos.y+.1)
 teach(e,'First');e.noCounter=true;heaven(e,fight);vanishing(e,fight,{ash:'#aeb8bd',pale:LACE,ring:LACE,away:[1.2,2.6],first:9,gap:[12,17]});steps(e,fight,{first:0,gap:[14,20]});let last=-99,clock=0;const run=e.update;e.update=(dt,...a)=>{clock+=dt;run(dt,...a)}
 e.choose=p=>{
  const far=e.pos.distanceTo(p.pos)
  const q=e.hp/e.max,phase=(e.phase_||1)-1
  if(phase>part){part=phase;n=0;fight.effects.puff(at(),magics.Death.color,6,70);if(phase===1)raise()}
  // At half health he goes up for the first time. After that he does it whenever he has had time to gather himself.
  const kill=q<=.5&&clock-last>(phase===2?20:26)
  // Like the Cursed Samurai he goes out and comes back with the sword up. And he walks: one step, one more, one more (steps.js).
  if(!kill&&!(phase===2&&!e.walked3_)&&e.due())return e.vanish(Math.random()<[.25,.5,.6][phase])
  if(!kill&&(e.walks()||phase===2&&!e.walked3_)){if(phase===2)e.walked3_=true;return e.stalk(phase+1)}
  let key=kill?'heaven':phase===0?['gale','five','pass','wheel','late','hunt','hammer','wait','storm','leap','ring','fall'][n%12]:phase===1?['Darkness','hammer','Blood','pass','five','Fear','hunt','storm','Curse','wheel','late'][n%11]:['leaps','Torment','hunt','five','Possession','gale','Darkness','wheel','storm','late','hammer','Blood','Fear','Curse'][n%14];n++
  // Keeping your distance is no answer.
  if(far>5&&!special[key]&&!['Darkness','gale','hammer','hunt'].includes(key))key=['leap','gale','pass','storm'][n%4]
  if(kill)last=clock
  now=magic[key]?key:null;e.rank.blinks=key==='Darkness'
  const c=now?magics[now].color:LACE;e.trail.mesh.material.color.set(c);if(now){fight.effects.puff(at(),c,2.4,30);fight.effects.burst(fight.chest(e),{count:26,color:c,speed:3,life:.5})}
  e.begin(special[key]?special[key]():(own[key]||storm[key]||magic[key])(p))
 }
 tempo(e,fight,{haste:1.25,strings:[2,4],tired:.7,hold:[.3,.85],rows:1,turns:9,bite:.36,firm:true});e.answers_=true
 duel(e,fight,{segs:6,lines:['The First Shogun: I have had a hundred sons. I wore them all.']});e.parts=()=>{e.marks_=[e.hp*.5,-1]};e.perfectWin=.32;e.redLead=.5;e.guardRate=.2;
e.rank.lose='You kneel, at last.'
 // A wound from him costs whatever that magic costs.
 e.landed=()=>{if(now==='Blood'){e.hp=Math.min(e.max,e.hp+1);fight.effects.burst(fight.chest(e),{count:30,color:magics.Blood.color,speed:2,fall:-1})}if(now==='Torment')P.stamina=0}
 e.damage=b=>{const gap=5-armorTier();return b.kills?P.maxHp*.6:gap<=0?(b.big?1.6:1.05):thin(gap,b.big)}
 // The swords of everybody who fell for him (signature.js).
 signature(e,'First',fight,{gap:[7.5,10]})
}
// Painted gold, like the beginning. Three hundred years in four pictures.
const box=(w,h,d=1)=>new THREE.BoxGeometry(w,h,d),ghostly={...suit,set:null,sin:'First',lite:true},plain={robe:'#555',body:'#333',accent:'#777',hat:'#555',rim:'#999',steel:'#ddd',trail:'#fff'}
const heir=i=>({...plain,helmet:i%2===0,crest:'#e8c878',bare:i%2===1,cape:'#7b1f28',size:[1,.94,1.03,.97,.9][i]})
export const years=[
 {text:'Three hundred years ago, one man ended the war.',seconds:7.5,dusk:.35,pale:true,tall:4.8,span:8.8,sun:[0,.5,.2],build({put,shape,T}){
  for(const [x,l] of [[-3.6,.2],[-2.5,-.15],[-1.5,.12],[1.4,-.2],[2.4,.16],[3.5,-.1]])sword(shape,x,-.8,l,1.1)
  for(const [x,y] of [[-2.7,PI/2],[2.7,-PI/2]])put({...plain,bare:true,weapon:'none',unarmed:true},{x,z:.2,yaw:y,lying:true});put(ghostly,{z:.3,yaw:PI/2,drawn:true,pale:true,keys:[[0,'front'],[T*.3,'front'],[T*.6,'low']]})}},
 {text:'He was afraid it would start again.',seconds:7,dusk:.55,pale:true,tall:4.6,span:8.4,sun:[0.36,.36,.14],build({put,shape,T}){
  for(let i=0;i<8;i++)grave(shape,-4.6+i*1.3,-2,.8+.1*Math.sin(i*5),true);put(ghostly,{x:-1.3,z:.3,yaw:PI/2,pale:true,keys:[[0,'sit'],[T*.3,'sit'],[T*.7,'sad']]});put({...plain,bare:true,weapon:'none',unarmed:true},{x:1,z:.2,yaw:-PI/2,lying:true})}},
 {text:'So he put on his son. Then his son’s son.',seconds:8.5,dusk:.4,pale:true,tall:4.8,span:10,build({put,T}){
  for(let i=0;i<5;i++){const x=-3.8+i*1.9,t=T*(.08+i*.13);put(ghostly,{x:x-.34,z:-.45,yaw:.5,pale:true,pose:'broad'});put(heir(i),{x:x+.1,z:.35,yaw:.5,drawn:true,keys:[[0,'low'],[t,'low'],[t+T*.24,'front']]})}}},
 {text:'There was only ever one Shogun.',seconds:7.5,black:1.4,dusk:.6,pale:true,tall:4.4,span:7.2,sun:[0,.5,.25],build({put,shape}){
  put(ghostly,{z:-.7,drawn:true,pose:'broad',pale:true});put({...plain,bare:true,hair:'#555',cape:'#7b1f28'},{z:.4,pose:'sad'});for(const s of [-1,1])for(let i=0;i<3;i++)put({...plain,helmet:i===1},{x:s*(1.3+i*.95),z:-.2*i,yaw:-s*PI/2,keys:[[0,'sit'],[1+i*.6,'sit'],[2.2+i*.6,'bow']]})}}
]
export function finale(land){
 const {fight,hud,player:P,map,effects:fx}=land,s=map.site('Shogun’s Temple'),wait=t=>new Promise(r=>land.timers.push({t,r})),until=g=>new Promise(r=>land.timers.push({f:g,r})),f=()=>state.flags,at=(p,h=.1)=>p.clone().setY(p.y+h)
 const staged=on=>{land.staged=land.busy=P.locked=on;document.body.classList.toggle('scene',on)}
 land.openTemple=async t=>{
  await t.fade(1);f().templeOpen=true;save();for(const k of ['Shogun’s Temple','Temple Walls','Temple Court'])land.refresh(k);await t.fade(0)
 }
 land.add('Temple Court',s.x,s.y-18,46,c=>{
  // Local z runs from +15 at the gate to -15 at the foot of the keep.
  // The court stands on stone, high over the gate (fortress.js). Twenty-seven steps lead up to it, and each commander has put a light across one of them.
  const H=HEIGHT,N=27,TREAD=.74,lit=i=>1+i*4,sy=i=>H*(N-i)/(N+1),sz=i=>16+(i+.5)*TREAD,b=c.b;c.at(0,0);b.box(0,0,0,30,H-.05,32,'#5f5c57');for(let i=0;i<14;i++)for(let j=0;j<16;j++)b.box(-13+i*2,H-.06,-15+j*2,1.9,.06,1.9,['#77746d','#6c6963','#827e76'][(i*5+j*3)%3]);b.deck(0,0,15,16,H)
  const g0=b.origin.y;b.frame(c.X,c.Z,0,g0)
  for(let i=0;i<N;i++){const h=sy(i);b.box(0,-.4,sz(i),11.2,h+.4,TREAD+.01,i%2?'#6f6b64':'#7b776f');b.box(0,h-.05,sz(i)+TREAD/2-.05,11.1,.06,.12,'#9a968c');b.deck(0,sz(i),5.6,TREAD/2+.02,h)}
  // The rails step down with the stairs, and every fourth step a lantern stands on them.
  for(const x of [-1,1]){for(let i=0;i<N;i+=3){const h=sy(i)+.75,z=sz(i+1);b.box(x*6.2,-.4,z,1.2,h+.4,TREAD*3+.01,'#5a5751');b.box(x*6.2,h,z,1.5,.18,TREAD*3+.05,'#34383a')
    if(i%6===0){b.frame(c.X+x*6.2,c.Z+z,0,g0+h+.18);b.box(0,0,0,.55,.18,.55,'#7b7a74').box(0,.18,0,.26,.7,.26,'#7b7a74').box(0,.88,0,.6,.1,.6,'#7b7a74');b.lamp(0,1.15,0);b.box(0,1.33,0,.8,.12,.8,'#5f5e59').box(0,1.45,0,.4,.2,.4,'#6b6a65');b.frame(c.X,c.Z,0,g0)}}
   b.wall(x*6.2,26,.62,10.2)}
  c.at(0,0,0,g0)
  // Plain stone: the seals show as pale grey letters, with no colour of their own.
  const STONE_='#9a968e'
  const lights=lands.filter(l=>l.sin).map((l,i)=>({l,i})).filter(o=>!fallen(o.l)),flow={value:0}
  for(const {l,i} of lights){
   // A thin curtain of small letters standing on the step: drawn once from each side so it never reads mirrored, and no wider than the step.
   const g=new THREE.PlaneGeometry(10.8,.16),mat=glyphs(new THREE.MeshBasicMaterial({color:new THREE.Color(STONE_).multiplyScalar(.2),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.FrontSide}),{cell:[.07,.11],gap:.3,vertexHead:'uniform float flow;',vertex:'vSheet=vec2(position.x,position.y-flow);',uniforms:{flow}})
   for(const turn of [0,Math.PI]){const m=new THREE.Mesh(g,mat);m.rotation.y=turn;m.position.set(c.X,g0+sy(lit(i))+.1,c.Z+sz(lit(i)));m.renderOrder=3;b.group.add(m)}}
  if(lights.length){const front=sz(lit(Math.max(...lights.map(o=>o.i))))+.6;b.wall(0,front-1.2,5.6,1.3);c.use({dx:0,dz:front+1.2,r:2.6,label:()=>'Touch the light',act:async t=>{const o=lights.at(-1);fx.ring(new V(c.X,land.world.height(c.X,c.Z+front)+.2,c.Z+front),o.l.color,7,.6);hud.pain();await t.say('',lights.length>1?'It pushes back. '+lights.length+' of them are still alive.':'It pushes back. One of them is still alive.')}});c.tick(dt=>{flow.value+=dt*.7;if(Math.random()<dt*14){const o=lights[Math.floor(Math.random()*lights.length)];fx.burst(new V(c.X+rnd(-5,5),g0+sy(lit(o.i))+rnd(.1,1.8),c.Z+sz(lit(o.i))),{count:1,color:STONE_,speed:.3,up:.8,fall:-.5,life:1.2,size:.08})}})}
  c.at(0,0);b.rampart(-14,15,-6.4,15,1.9);b.rampart(6.4,15,14,15,1.9);b.rampart(-14,15,-14,-16,2.8);b.rampart(14,15,14,-16,2.8)
  // Two black posts with gold caps, like the ends of a bridge.
  for(const x of [-6,6]){b.box(x,0,15.2,.8,2.7,.8,'#1f1c1e');b.box(x,2.2,15.2,.9,.16,.9,'#d0a548');b.add(new THREE.SphereGeometry(.42,12,8),'#d0a548',x,3,15.2)}
  c.at(0,-12).platform(10,4.4,.5,'#4a3c33');for(const x of [-9.4,9.4])c.at(x,-14).cloth(['#eceae2','#18181b'],6,2.8);c.at(0,-15).cloth(['#eceae2','#18181b'],10.5,3)
  for(const [x,z] of [[-11.5,-12],[11.5,-12],[-11.5,12],[11.5,12],[-11.5,0],[11.5,-3],[11.5,3]])c.at(x,z).stoneLamp() // outside the ring's clear margin (r 10.5), between the armour stands in arenas/court.js
  courtDress(c)
  if(!f().templeOpen)return
  let e=null,corpse=null,phase='',dead=[],court=null,R=99,kin=null,next=null,still_=0,made=0
  const pull=q=>{const i=fight.enemies.indexOf(q);if(i>=0){q.remove();fight.enemies.splice(i,1)}}
  const gone=()=>{for(const q of [e,next,corpse,...dead])if(q)pull(q);kin?.remove();dead=[];e=next=corpse=kin=null;phase='';still_=made=0;land.over_=false;hud.boss(null);land.world.hush=false;court?.remove();court=null;R=99;land.view=null}
  c.onLeave=()=>{if(!land.staged)gone()}
  const still=q=>{q.patrol=function(dt){this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},phase==='wait'?0:Math.atan2(P.pos.x-this.pos.x,P.pos.z-this.pos.z),.3)}}
  // ---- the one there has always been ----
  const raise=()=>{dead=dead.filter(q=>q.dead===undefined&&fight.enemies.includes(q));for(let i=dead.length;i<2;i++){const p=c.free(c.X+(i?7:-7),c.Z+rnd(-5,5)),q=fight.spawn('Hollow Guard',p.x,p.z,{aware:true});q.emerge();fx.burst(q.pos.clone(),{count:40,color:magics.Death.color,speed:3,fall:-1});dead.push(q)}}
  // He stands before his throne and watches you climb.
  const stand=()=>{phase='wait';const up=!!f().risen;e=c.boss=fight.spawn(up?risen():rank(),c.X,c.Z-7.4,{aware:false,yaw:0});if(up)burning(e);e.home=new V(c.X,e.pos.y,c.Z);e.arena={x:c.X,z:c.Z,r:9};still(e);e.word=l=>{const i=l.indexOf(': ');hud.sub(l.slice(0,i),l.slice(i+2))};const me=e,hit=e.struck;e.struck=function(...a){return phase==='wait'||!this.aware?'blocked':hit.apply(this,a)}}
  const first=()=>{
   phase='first';rouse(e,fight,raise)
   fx.ring(at(e.pos),LACE,11,1.2);fx.burst(fight.chest(e),{count:120,color:LACE,speed:4,fall:-1,life:1.4});fight.shake=.15;hud.sin('The First Shogun','');land.glance(e.pos,2.6);P.hp=P.maxHp
   const me=e;land.timers.push({t:1.6,r:async()=>{if(e!==me||P.dead)return;const filmed=await land.stare.talk(me,['The First Shogun: I wanted your son. I will wear you instead.','You: You will not wear my son.'],{at:{x:c.X,z:c.Z},gap:6,sign:land.stare.SIGN.First,name:'The First Shogun'});if(e!==me||P.dead||phase!=='first')return;me.met_=true;const was=me.patrol;land.bounty.clash(me,{guard:'firstclash',at:filmed?null:{x:c.X,z:c.Z},cut:filmed,n:7,gap:6,done:()=>{if(e!==me||me.dead!==undefined)return;me.patrol=was;me.stop?.(.15);me.aware=true;me.wait=.5;hud.boss(me)}})}})
   // This one dies like everybody else, red picture and all, and he even has last words. Those who stood up for him go down first.
   e.die=function(){down(this)};land.lastcut?.arm(e,{way:'kesa',words:['The First Shogun: …Then there will be war.']});const armed=e.die;e.die=function(...a){for(const d of dead)if(d.dead===undefined)d.die();return armed.apply(this,a)}
  }
  // ---- he is dead ----
  // It says so on the screen, the bar is gone, the wind comes back, and you can walk about. Nothing tells you to stay. Meanwhile, where nobody
  // looks, his sons are made ready, one at a time, and the man they give him back to.
  const down=q=>{
   if(phase!=='first')return
   phase='down';still_=made=0;q.hp=.5;q.fake=true;q.aware=false;q.pattern=null;q.wait=1e9;q.hush_=true;q.struck=()=>'passed';q.patrol=function(dt){this.speed=0;this.look(dt,.1);this.tick(dt)}
   if(!q.final)land.knees.sink(q)
   for(const d of dead)if(d.dead===undefined)d.die();land.world.hush=false;hud.boss(null);land.over_=true;land.goalNow?.();land.timers.push({t:.6,r(){if(phase==='down')hud.sin('The First Shogun is dead','')}})
  }
  const burning=q=>{teach(q,'Risen');q.stand_='risentalk';q.form=(dt,up,mv)=>pose(q,dt,up,mv,q.stand_||'none');const rm=q.remove;q.remove=function(...a){bladeLight(this,null,1,null);if(land.torch_?.own===this)land.torch_=null;return rm.apply(this,a)};return q}
  const ready=dt=>{
   made-=dt;if(made>0)return;made=.42
   if(!kin)kin=sons(fight);if(kin.more())return
   if(!next){next=burning(fight.spawn(risen(),c.X,c.Z-2.2,{aware:false,yaw:0}));next.fake=true;next.hush_=true;next.struck=()=>'passed';next.patrol=function(dt){this.speed=0;this.goal=this.yaw=0;this.look(dt,.1);this.tick(dt)};next.hide(true)}}
  // ---- and he gets up ----
  const up=async()=>{
   phase='rise';const q=e,me=next;staged(true);P.hp=P.maxHp
   // The film has its own places. The first picture is his face on the stone: nobody sees either of you step.
   q.pos.set(c.X,land.world.height(c.X,c.Z-2.2),c.Z-2.2);q.sure=null;q.yaw=q.headYaw=q.goal=0;for(const k of q.cloths)k.first=true;for(let i=0;i<75;i++)q.animate(1/60,land.world.wind,clock)
   await rise(land,{body:q,next:me,kin,crack:()=>court||=crack(),mark:new V(c.X,0,c.Z+3.4)})
   if(next!==me)return
   pull(q);e=c.boss=me;next=null;kin.remove();kin=null;f().risen=true;land.over_=false;land.goalNow?.();save();staged(false);second(me,true)}
  // His second life. new_: straight out of the film. Otherwise you come back to him, and he is standing there, burning.
  const second=async(me,new_)=>{
   phase='second';me.fake=me.hush_=false;me.stand_=null;delete me.patrol;delete me.struck;me.home=new V(c.X,me.pos.y,c.Z);me.arena={x:c.X,z:c.Z+1,r:9};me.word=l=>{const i=l.indexOf(': ');hud.sub(l.slice(0,i),l.slice(i+2))};still(me)
   rousing(me,fight,{lines:['The First Shogun: Go to your family. Leave the body.'],onPart:ph=>{if(court){court.wild=1+.35*(ph-1);if(ph===3)court.least=7.4}}});const hit=me.struck;me.struck=function(...a){return this.aware?hit.apply(this,a):'blocked'}
   P.hp=P.maxHp;me.die=function(){this.hp=.5;if(!this.ending&&!P.dead){this.ending=true;last(this)}}
   if(!new_){hud.sin('The First Shogun','');fight.shake=.15;await wait(1);if(e!==me||P.dead)return}
   const o_={at:{x:c.X,z:c.Z},gap:6,far:1.22,sign:land.stare.SIGN.First,name:'The First Shogun'},filmed=new_?await land.stare.talk(me,['The First Shogun: That was my last son. This is the father.'],o_):await land.stare.show(me,{...o_,seconds:1.9})
   // From here on the picture is closer and a little flatter than in any other fight: the two of you against nothing at all.
   if(e!==me||P.dead||phase!=='second')return;court||=crack();land.view={fov:40,near:.92};me.met_=true;const was=me.patrol
   land.bounty.clash(me,{guard:'risenclash',at:filmed?null:{x:c.X,z:c.Z},cut:filmed,n:8,gap:6,done:()=>{if(e!==me||me.dead!==undefined)return;me.patrol=was;me.stop?.(.15);me.aware=true;me.wait=.5;hud.boss(me)}})}
  // ---- the court comes apart ----
  // Under the stone there is nothing. The slabs at the edge go first.
  const crack=()=>{
   const T=land.world.height(c.X,c.Z+1),parts=[];for(let i=0;i<7;i++)for(let j=0;j<8;j++){const x=-12+i*4,z=-13+j*4,q=new Builder(land.world,'slab '+i+' '+j);q.frame(c.X+x,c.Z+z);const y0=T-q.origin.y;q.box(0,y0-.5,0,3.86,.515,3.86,['#8d8980','#7f7b73','#989489'][(i*5+j*3)%3]);for(const s of [-1,1])q.box(s*.97,y0+.012,0,.05,.012,3.8,'#4a4742');q.box(0,y0+.012,0,3.8,.012,.05,'#4a4742');q.finish();parts.push({q,d:Math.hypot(x,z-1)+rnd(-.6,.6),x:c.X+x,z:c.Z+z,v:0,y:0,s:rnd(.7,1.5),r:[rnd(-.16,.16),rnd(-.1,.1),rnd(-.16,.16)]})}
   const hole=new THREE.Mesh(new THREE.PlaneGeometry(190,190).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#000000',fog:false,transparent:true,opacity:0,blending:THREE.NoBlending}));hole.position.set(c.X,T+.004,c.Z);hole.renderOrder=1;hole.visible=false;land.scene.add(hole)
   const sun=new BlackSun();land.scene.add(sun.g);sun.g.visible=true;fight.warm?.(sun.g);sun.g.visible=false
   // (No alpha: the outlines of the last pass would draw a grey horizon along it.)
   // The land goes too: hills, trees, grass and water. (New pieces of it keep coming while you walk, so this is looked after all the time.)
   const W_=land.world,bare=on=>{for(const q of W_.chunks.values())q.group.visible=!on;for(const q of land.live.values())if(q!==c&&q.b&&q.b!==c.b&&q.b.group)q.b.group.visible=!on;for(const m of [W_.grass,W_.water,...(W_.creekMeshes||[])])if(m)m.visible=!on}
   if(corpse){fight.puff(corpse,60);pull(corpse);corpse=null}
   // The walls, the lamps and his throne go down with it: in the end there is only the stone you stand on.
   const walls=c.b.group;let fall=0
   R=16.5;let t=0;fight.shake=.3;if(land.fort_)land.fort_.b.group.visible=false
   return {hold:false,least:8.4,wild:1,step(dt){t+=dt;sun.g.visible=t>.4;if(t>.4)bare(true);sun.update(dt,land.camera?.position,t>2.4&&!f().shogun?1:0,this.wild);if(!this.hold)R=Math.min(R,Math.max(this.least,R-dt*.34));hole.visible=t>.4
     if(t>1.6&&walls.visible){fall=Math.min(5,fall+dt*1.1);walls.position.y-=fall*dt;if(fall<4)fight.shake=Math.max(fight.shake,.035);if(Math.random()<dt*22){const s=Math.random()<.5?1:-1,w=Math.random()<.6;fx.burst(w?new V(c.X+13.6*s,T+.2,c.Z+rnd(-14,14)):new V(c.X+rnd(-13,13),T+.2,c.Z+(s>0?14.4:-14)),{count:14,color:'#c9c4b8',speed:2,up:1.2,life:1.1,spread:1.4})}if(walls.position.y<-14)walls.visible=false}
     for(const p of parts){if(p.d<R+1.7&&!p.v)continue;if(!p.v){p.v=.01;fight.shake=Math.max(fight.shake,.05);fx.burst(new V(p.x,T,p.z),{count:26,color:'#c9c4b8',speed:2.4,up:1,life:.9,spread:1.6})}
      p.v=Math.min(4.2*p.s,p.v+dt*1.5*p.s);p.y+=p.v*dt;const g=p.q.group,k=Math.min(1,p.y/6);g.position.y=p.y;g.visible=p.y<34
      g.position.x=(p.x-c.X)*.02*p.y;g.position.z=(p.z-c.Z)*.02*p.y}
     if(Math.random()<dt*50){const a=rnd(0,6.283),r=rnd(R,R+13);fx.burst(new V(c.X+Math.sin(a)*r,T-.2,c.Z+1+Math.cos(a)*r),{count:1,color:Math.random()<.3?'#ffffff':'#7f8a8e',speed:.2,up:3.4,fall:-1.2,life:2.6,size:rnd(.07,.14)})}
    },remove(){walls.position.y=0;walls.visible=true;for(const p of parts)p.q.remove();land.scene.remove(hole);hole.geometry.dispose();sun.dispose();bare(false);land.shot=null;if(land.fort_)land.fort_.b.group.visible=true}}
  }
  // ---- the last half minute ----
  const last=async q=>{
   land.view=null
   const swing=(w,move_,a,d)=>{w.pattern=null;w.play(move_);w.t=Math.max(0,move_.contact-d);w.yaw=w.headYaw=w.goal=a}
   staged(true);P.release();P.poise(false);P.grabbed=null;P.move=null;P.hp=P.maxHp;P.safe=999;fight.clash=null;fight.shots.forEach(s=>fight.scene.remove(s.mesh));fight.shots=[];hud.boss(null);court||=crack();land.world.hush=true
   f().shogun='dead';f().first=true;if(!state.swords.includes(FIRST))state.swords.push(FIRST);if(!state.armors.includes(FIRST))state.armors.push(FIRST);state.sword=state.armor=FIRST;state.kills++;save()
   for(const d of dead)if(d.dead===undefined)d.die();dead=[];q.aware=false;q.wait=999;q.onContact=()=>{};q.patrol=function(dt){this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},Math.atan2(P.pos.x-this.pos.x,P.pos.z-this.pos.z),.15)};q.lift=0;q.fadeIn=0;if(q.move)q.stop(.2)
   land.shot={pitch:33,yaw:0,distance:11.5,fog:[11,26],ease:.6};const face=()=>Math.atan2(q.pos.x-P.pos.x,q.pos.z-P.pos.z);P.goal=face();P.ready();await wait(1.7)
   // From every side, faster every time. His feet stay where they are.
   const chest=()=>at(P.pos,1.25),spot=P.pos.clone();let a=face();sfx.play('white_magic',{volume:.8})
   const beats=[.95,.8,.62,.5,.42,.36,.31,.27,.24,.21,.19,.18,.17,.16,.16,.15,.15,.15,.15,.6]
   for(const [i,gap] of beats.entries()){
    fx.burst(fight.chest(q),{count:14,color:LACE,speed:2.5,fall:-.4,life:.35});a+=i===beats.length-1?PI:2.1+rnd(-.3,.6);const d=new V(Math.sin(a),0,Math.cos(a)),end=i===beats.length-1
    q.pos.copy(spot).addScaledVector(d,end?2.5:2);q.sure=null;for(const k of q.cloths)k.first=true;q.fx.gone.value=0
    swing(q,land.moves.cuts[end?2:i%2],a+PI,end?.3:.07);if(end)await wait(.26);P.pos.copy(spot);P.play(land.moves.block);P.t=.07;P.yaw=P.goal=a
    const m=chest().addScaledVector(d,.8);sfx.parry(m,end||i%4===0);if(end)sfx.play('white_magic');fx.burst(m,{count:end?70:22,color:i%3?'#ffffff':'#bdefff',speed:end?9:6,size:.1,life:.35});fx.slash(m,rnd(-1.2,1.2),{length:end?5:2.6,width:end?.16:.09,color:'#ffffff',life:.2});fight.shake=end?.28:.05+.004*i
    if(end){fx.ring(at(P.pos),'#ffffff',8,.6);fight.freeze=.45}await wait(gap)}
   // One answer. It does not stop until he does.
   const away=new V(c.X-P.pos.x,0,0).normalize();if(!away.lengthSq())away.x=1
   q.pos.copy(P.pos).addScaledVector(away,1.7);q.sure=null;a=Math.atan2(away.x,away.z)
   for(let i=0;i<9;i++){
    const m=land.moves.cuts[[0,1,0,1,2,1,0,1,2][i]],k=i===8?1.2:.4;P.play(m);P.t=Math.max(0,m.contact-.13);P.yaw=P.goal=a;P.reach(k,away,P.t,P.t+.16);await wait(.12)
    q.play(land.moves.block);q.t=.1;q.yaw=q.goal=a+PI;const to=q.pos.clone().addScaledVector(away,k+(i===8?1.6:0)),z=q.pos.clone();let t=0;const glide=i===8?.5:.1;land.timers.push({f:()=>{t+=1/60;q.pos.lerpVectors(z,to,Math.min(1,1-(1-Math.min(1,t/glide))**2));return t>=glide},r:()=>{}})
    const w=at(q.pos,1.2);fx.slash(w,[-.5,.3,1.1,-1.2,1.5,0,.7,-.7,1.5][i],{length:4+i*.35,width:.14,color:'#ffffff',life:.28});fx.burst(w,{count:24+i*5,color:i%2?'#ffffff':'#e9b93f',speed:6,dir:away,life:.45});fight.shake=.06+.012*i;await wait(i===7?.34:.2)}
   await wait(.8);if(q.move)q.stop(.4);if(P.move)P.stop(.4)
   // Everything stops. You know this one.
   const D=()=>Math.hypot(q.pos.x-P.pos.x,q.pos.z-P.pos.z);land.shot={pitch:27,yaw:0,distance:13.5,fog:[14,30],ahead:[away.x*D()/2,0,0],ease:1.1};fight.hold=true;await wait(2.2);let up=true
   until(()=>{q.raised=Math.min(1,(q.raised||0)+1/60*1.5);return !up});await wait(1.1);hud.hint('<b>'+keyName(land.tech?.riftKey||'rift')+'</b> '+(f().rift?'The Rift':'Cut'));document.body.classList.remove('scene')
   // Only the Rift ends him: the key it is on.
   let go=false;const press=ev=>{if(ev.type==='keydown'?ev.repeat||ev.code!==K[land.tech?.riftKey||'rift']&&ev.code!==K.rift:!ev.shiftKey)return;go=true};addEventListener('pointerdown',press);addEventListener('keydown',press);await until(()=>go);removeEventListener('pointerdown',press);removeEventListener('keydown',press)
   document.body.classList.add('scene');hud.hint(null);up=false;q.raised=0;P.yaw=P.goal=a;q.yaw=q.goal=a+PI;const far=D()+2.4;P.play(land.moves.reed);P.reach(far,away,0,.13);q.play(land.moves.reed);q.reach(far,away.clone().negate(),0,.13);await wait(.06)
   // White, and out of the white the last red picture there is (lastcut.js): the two of you back to back, and one line through everything. Then the light
   // goes out, and only the line is left on the dark.
   const cam=window.feel?.camera,scr=v=>{if(!cam)return [innerWidth/2,innerHeight/2];const s=v.clone().project(cam);return [(s.x+1)/2*innerWidth,(1-s.y)/2*innerHeight]}
   const ends=[scr(at(P.pos,1.15)),scr(at(q.pos,1.15))];if(Math.hypot(ends[1][0]-ends[0][0],ends[1][1]-ends[0][1])<40)ends[1]=[ends[0][0]+100,ends[0][1]+6]
   const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg'),ray=document.createElementNS(NS,'line');svg.id='lastline';svg.append(ray);sfx.play('rift_cut',{volume:1,clean:true})
   const red=!land.lastcut||land.lastcut.on||!land.lens?.last?null:await land.lastcut.page(q,{dir:away,seconds:3.8,line:l=>{across(...l).forEach((v,i)=>ray.setAttribute(['x1','y1','x2','y2'][i],v));if(!svg.parentNode)document.body.append(svg)}});let choice
   if(red?.ends){choice=endCard(...red.ends,{drawn:true});svg.remove();await wait(1.05);hud.dark(true);red.clear()}else{red?.clear();svg.remove();hud.dark(true);choice=endCard(...ends)}
   q.final=true;q.remove();fight.hold=false;fight.reset();gone();P.safe=0;P.raised=0
   note('The Shogun','It is done.');changed();save()
   if(await choice==='menu'){sessionStorage.setItem('skipCard','1');location.reload();return}
   await land.grave(true)
  }
  // ---- who comes along ----
  const folk=[];if(!f().shogun&&!lights.length){
   const n=Math.min(16,2*Object.keys(f()).filter(k=>k.startsWith('free:')&&f()[k]).length)
   for(let i=0;i<n;i++){const x=(i%4-1.5)*1.9+(i%3-1)*.3,z=66+Math.floor(i/4)*2,p=c.person({name:'',look:dress(i%5===4?'old':i%2?'woman':'man',i,{weapon:i%3?'spear':'none',unarmed:i%3===0}),dx:x,dz:z,yaw:PI,brave:true});p.line=[c.X+(i-(n-1)/2)*1.15,c.Z+47.6+(i%2)*.9];folk.push(p)}
   const r=land.rival?.strong?.();if(r&&!(r.rests>1e8)){seat(c.b,c.X,c.Z+45.6,0,2);const w=land.rival.spawn(r,c.X,c.Z+45.6,{group:'rival',yaw:0});w.fixed=true;let up=false;const knee=move([[900,'Sitting_Idle_Loop',0,900]],{loop:true,stay:true,grip:0,fade:.2});w.patrol=function(dt){if(!up&&!this.move)this.play(knee);else if(up)this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},Math.atan2(P.pos.x-this.pos.x,P.pos.z-this.pos.z),.3)};c.tick(()=>{if(up||w.dead!==undefined||P.pos.distanceTo(w.pos)>6.5||fight.hostile.length)return;up=true;w.stop(.4);w.fixed=false;w.home=w.pos.clone();hud.sub(w.name,w.greet,3.5);land.timers.push({t:1.8,r:()=>{if(w.dead===undefined){w.aware=true;w.wait=.5}}})})}
  }
  let told=false,turned=false,clock=0
  c.tick(dt=>{
   // They walk behind you, and at the steps they turn around.
   if(folk.length){const clear=!fight.hostile.length,up=P.pos.z<c.Z+44.6;if(up&&!turned&&clear){turned=true;for(const p of folk){p.follow_=new V(p.line[0],0,p.line[1]);p.home.set(p.line[0],0,p.line[1]);p.face0=0}}else if(!turned&&clear&&P.pos.z<c.Z+64)for(const [i,p] of folk.entries())if(!p.follow_&&p.pos.distanceTo(P.pos)>4.5+i*.35)p.follow_=new V(P.pos.x+(i%4-1.5)*1.5,0,P.pos.z+3.4+Math.floor(i/4)*1.5)}
   // What falls goes on falling while the two of you finish it. The edge stays where it is then.
   clock+=dt;if(court){court.hold=!!f().shogun;court.step(dt)}
   kin?.update(dt,fx,land.world.wind,clock)
   if(f().shogun)return
   const d=Math.hypot(P.pos.x-c.X,P.pos.z-c.Z)
   if(!phase&&P.pos.z<c.Z+42&&Math.abs(P.pos.x-c.X)<20&&!land.busy&&!P.dead&&state.sins>6)stand()
   if(phase==='wait'&&f().risen&&P.pos.z<c.Z+11&&!land.busy&&!land.staged){second(e);return}
   if(phase==='wait'&&P.pos.z<c.Z+11&&!land.busy&&!land.staged){
    phase='told';const me=e;(async()=>{if(!f().told300&&!told){told=true;staged(true);await hud.fade(1);f().told300=true;save();await hud.fade(0);await land.film.play(years);staged(false)}if(e!==me||P.dead)return;first()})()}
   // You did it. Seven seconds; and if you turn your back on him and walk away, he does not wait that long.
   if(phase==='down'){e.laid=Math.min(.8,(e.laid||0)+dt*.6);ready(dt);if(!land.staged&&!land.lastcut?.on&&!P.dead){still_+=dt;if(next&&(still_>7.2||still_>2.5&&P.pos.z>c.Z+12))up()}}
   if(!e||land.staged)return
   land.world.hush=phase!=='down'&&P.pos.z<c.Z+16
   if(R<90&&e?.arena){e.arena.r=Math.min(9,R-.5);e.arena.z=c.Z+1}
   if(R<90){const pen=(q,r)=>{const x=q.pos.x-c.X,z=q.pos.z-c.Z-1,l=Math.hypot(x,z);if(l>r){q.pos.x=c.X+x/l*r;q.pos.z=c.Z+1+z/l*r}};pen(P,R-.3);if(e)pen(e,R-.5);for(const q of dead)if(q.dead===undefined)pen(q,R-.6)}
   for(const q of [e])if(q){q.pos.x=Math.max(c.X-12.6,Math.min(c.X+12.6,q.pos.x));q.pos.z=Math.max(c.Z-9,Math.min(c.Z+13.4,q.pos.z))}
   if((P.dead||d>58)&&phase!=='told')gone()
  })
 })
}
