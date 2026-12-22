// The last fight. The Shogun is an old man with no strings on him that anyone can see. Whoever moves him has done it for three hundred years.
import {tempo} from './tempo.js'
import {duel} from './duel.js'
import * as THREE from 'three'
import {blows,bow} from './enemy.js'
import {wear} from './regalia.js'
import {special,heaven} from './heaven.js'
import {vanishing} from './vanish.js'
import {steps} from './steps.js'
import {sets} from './sins.js'
import {Builder} from './structures.js'
import {dress} from './people.js'
import {state,save,note,changed,armorTier,FIRST} from './state.js'
import {sword,grave} from './gold.js'
import {move} from './fighter.js'
import {seat} from './routines.js'
import {magics} from './data.js'
import {glyphs} from './ascii.js'
import {courtDress} from './arenas/court.js'
import {lands,dead as fallen} from './territories.js'
import * as sfx from './sfx.js'
import {endCard} from './endcard.js'
import {K,name as keyName} from './keys.js'
const V=THREE.Vector3,PI=Math.PI,{cutA,cutB,over,thrust}=blows
const PLATE='#dfe4e7',LACE='#ffffff',CLOTH='#f4f6f7'
const rnd=(a,b)=>a+(b-a)*Math.random()
const motes=(f,rate,r)=>{let d=0;return (dt,fx)=>{d+=dt*rate;while(d>1){d--;const a=rnd(0,6.283),q=rnd(.2,r);fx.burst(new V(f.pos.x+Math.sin(a)*q,f.pos.y+rnd(.1,1.9),f.pos.z+Math.cos(a)*q),{count:1,color:LACE,speed:.12,up:.25,fall:-.35,life:1.5,size:.055})}}}
// The ghost comes apart as he stands there: flakes drift off his edges and rise, and a thin white mist around his feet.
const shed=f=>{const near=motes(f,20,.9);let d=0,m=0;return (dt,fx)=>{
 near(dt,fx);d+=dt*48;m+=dt*18
 while(d>1){d--;const a=rnd(0,6.283),q=rnd(.42,.6),o=new V(Math.sin(a),0,Math.cos(a));fx.burst(new V(f.pos.x+o.x*q,f.pos.y+rnd(.5,1.9),f.pos.z+o.z*q),{count:1,color:LACE,speed:.45,dir:o.multiplyScalar(2.6),up:.7,fall:-.5,life:rnd(1.2,2),size:rnd(.065,.11)})}
 while(m>1){m--;const a=rnd(0,6.283),q=rnd(.3,.6);fx.burst(new V(f.pos.x+Math.sin(a)*q,f.pos.y+.1,f.pos.z+Math.cos(a)*q),{count:1,color:'#cfd9de',speed:.2,dir:new V(Math.sin(a),0,Math.cos(a)).multiplyScalar(3),up:.05,fall:-.05,life:1.6,size:.13})}
}}
// White on white. Only the shape of the plates tells them apart.
// style: 0 the hat you started with, 1 a hood, 2 the helmet with the mask and the crest (you choose in Gear).
function white(K,f,style=2){
 const L=K.glow(LACE,.6);K.gosoku(PLATE,LACE,{w:.29,rows:6,len:.42})
 if(style<2){if(style)K.hood('#e9edef',LACE);for(const s of [1,-1])K.strip('spine003',[s*.075,.08,.19],.035,.42,LACE,{flare:1.2,cols:2,rows:7,gap:.25});return}
 K.kabuto(PLATE,LACE,LACE);K.menpo('#f4f6f8','#15181b',{full:true,moustache:'#ffffff'})
 // A fan of seven flat blades on the brow, the middle one tallest.
 for(let i=-3;i<=3;i++){const h=.36-.055*Math.abs(i),s=new THREE.Shape();s.moveTo(-.013,0);s.lineTo(-.02,h*.8);s.lineTo(0,h);s.lineTo(.02,h*.8);s.lineTo(.013,0);K.put(0,new THREE.ShapeGeometry(s),L,[i*.016,.055,.175-.004*Math.abs(i)],[0,0,-i*.27],f.hat)}
 K.put(0,new THREE.CylinderGeometry(.034,.034,.016,20).rotateX(PI/2),L,[0,.07,.182],0,f.hat)
 // Long white hair from under the helmet, and two cords down the chest.
 for(const x of [-.085,0,.085])K.strip('head',[x,.06,-.17+.03*Math.abs(x)*10],.085,.82,LACE,{flare:1.5,cols:3,rows:10,gap:.3,shape:.01})
 for(const s of [1,-1])K.strip('spine003',[s*.075,.08,.19],.035,.42,LACE,{flare:1.2,cols:2,rows:7,gap:.25})
}
wear['set:'+FIRST]=(K,f)=>{white(K,f,f.look_.style??2);f.haunt=motes(f,5,.6)}
wear.First=(K,f)=>{white(K,f);K.ground(LACE,1.5);f.haunt=shed(f)}
// The blade is white. Gold only where a hand would look for it.
wear.gild=(K,f)=>{
 const G=K.glow('#e9b93f',.7),W=K.mat('#f1f3f4',{gap:.4}),on=(g,at,r)=>K.put(0,g,G,at,r,f.sword)
 f.sword.children[1].material=W;on(new THREE.TorusGeometry(.05,.009,6,20),[0,0,.135]);on(new THREE.BoxGeometry(.02,.042,.045),[0,0,.17]);on(new THREE.CylinderGeometry(.021,.021,.022,10).rotateX(PI/2),[0,0,-.135])
 for(const z of [.3,.36,.42])on(new THREE.BoxGeometry(.012,.013,.026),[0,.004,z])
 f.sheath.children[0].material=f.hilt[0].material=W;f.hilt[1].material=G
}
Object.assign(sets,{[FIRST]:{robe:CLOTH,accent:LACE,hat:PLATE,rim:LACE,body:'#cfd5d9',cape:CLOTH,set:FIRST,get style(){return state.shogunLook??2}}})
const suit={...sets[FIRST],lite:false,steel:LACE,trail:LACE,first:true}
const rank=()=>({name:'The First Shogun',hp:46,span:1.2,rest:[.65,1.15],pace:2.3,boss:true,skilled:true,armored:true,spirit:true,sin:'First',openRate:1.15,patterns:[[cutA(.46)]],look:{...suit,set:null,sin:'First',ghost:true,size:1.55},far:2.9,near:10})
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
 wheel:()=>chain([special.ring(.95,3.2),.2],[special.ring(.7,3.6),.25],[special.quake(1)]),
 hunt:()=>chain([special.charge(.95),.2],[[cutB(.5)],.2],[special.charge(.75)]),
 five:()=>[cutA(.46,{next:.2}),cutB(.4,{next:.2}),cutA(.38,{next:.45}),cutB(.42,{next:.2}),over(.7,{red:true,big:true,stick:1.2})],
 late:()=>[cutB(.5,{next:.95}),cutA(.42,{next:.2}),thrust(.72,{reach:4.8,big:true,stick:1})]
}
function rouse(e,fight,raise,crack){
 let n=0,part=0,now=null;const P=fight.player,at=()=>e.pos.clone().setY(e.pos.y+.1)
 e.noCounter=true;heaven(e,fight);vanishing(e,fight,{ash:'#aeb8bd',pale:LACE,ring:LACE,away:[1.2,2.6],first:13,gap:[13,18]});steps(e,fight);let last=-99,clock=0;const run=e.update;e.update=(dt,...a)=>{clock+=dt;run(dt,...a)}
 e.choose=p=>{
  const far=e.pos.distanceTo(p.pos)
  const q=e.hp/e.max,phase=q>.66?0:q>.33?1:2
  if(phase>part){part=phase;n=0;fight.effects.ring(at(),magics.Death.color,8,.9);if(phase===1)raise();else crack()}
  // At half health he goes up for the first time. After that he does it whenever he has had time to gather himself.
  const kill=q<=.5&&clock-last>(phase===2?20:26)
  // Like the Cursed Samurai he goes out and comes back with the sword up. And he walks: one step, one more, one more (steps.js).
  if(!kill&&!(phase===2&&!e.walked3_)&&e.due())return e.vanish(Math.random()<[.25,.5,.6][phase])
  if(!kill&&(e.walks()||phase===2&&!e.walked3_)){if(phase===2)e.walked3_=true;return e.stalk(phase+1)}
  let key=kill?'heaven':phase===0?['pair','leap','wait','gale','fall','charges','late','ring','five'][n%9]:phase===1?['Darkness','hammer','Blood','rain','five','Fear','hunt','waves','Curse','wheel','late'][n%11]:['leaps','Torment','hunt','five','Possession','gale','Darkness','wheel','rain','late','hammer','Blood','Fear','Curse'][n%14];n++
  // Keeping your distance is no answer.
  if(far>5&&!special[key]&&!['Darkness','gale','hammer','hunt'].includes(key))key=['leap','gale','charge','rain'][n%4]
  if(kill)last=clock
  now=magic[key]?key:null;e.rank.blinks=key==='Darkness'
  const c=now?magics[now].color:LACE;e.trail.mesh.material.color.set(c);if(now){fight.effects.ring(at(),c,3,.5);fight.effects.burst(fight.chest(e),{count:26,color:c,speed:3,life:.5})}
  e.begin(special[key]?special[key]():(own[key]||storm[key]||magic[key])(p))
 }
 tempo(e,fight,{haste:1.2,strings:[2,3],tired:1.65})
 duel(e,fight,{segs:6,onPhase:ph=>{if(ph===3)e.haste+=.05}});e.perfectWin=.17;e.redLead=.4;e.guardRate=.5;e.rank.lose='You kneel, at last.'
 // A wound from him costs whatever that magic costs.
 e.landed=()=>{if(now==='Blood'){e.hp=Math.min(e.max,e.hp+1);fight.effects.burst(fight.chest(e),{count:30,color:magics.Blood.color,speed:2,fall:-1})}if(now==='Curse')fight.power=0;if(now==='Torment'){P.resolve=0;P.stamina=0}}
 e.damage=b=>{const gap=5-armorTier();return b.kills?Infinity:gap<=0?(b.big?1.2:.75):gap===1?(b.big?4.4:3.4):(b.big?6:4.4)}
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
const robes=()=>({...dress('old',2),robe:'#3a2a44',body:'#1b1620',accent:'#c9a24a',steel:'#e6e0d0',trail:'#d8c9a0',weapon:'katana',unarmed:false,lite:false})
const doll=()=>({name:'The Shogun',hp:18,rest:[1.1,1.7],pace:1.5,boss:true,skilled:true,armored:true,jerks:true,openRate:.9,patterns:[[cutA(.7)]],look:robes(),far:2.7,near:7})
const shadow=()=>({...rank(),name:'',patterns:[[cutA(.7)]]})
export function finale(land){
 const {fight,hud,player:P,map,effects:fx}=land,s=map.site('Shogun’s Temple'),wait=t=>new Promise(r=>land.timers.push({t,r})),until=g=>new Promise(r=>land.timers.push({f:g,r})),f=()=>state.flags,at=(p,h=.1)=>p.clone().setY(p.y+h)
 const staged=on=>{land.staged=land.busy=P.locked=on;document.body.classList.toggle('scene',on)}
 land.openTemple=async t=>{
  await t.fade(1);f().templeOpen=true;save();land.refresh('Shogun’s Temple');land.refresh('Temple Court');await t.fade(0)
 }
 land.add('Temple Court',s.x,s.y-18,17,c=>{
  // Local z runs from +15 at the gate to -15 at the foot of the keep.
  // The court stands on stone. Seven steps lead up to it, and each commander has put a light across one of them.
  const H=1.4,b=c.b;c.at(0,0);b.box(0,0,0,30,H-.05,32,'#5f5c57');for(let i=0;i<14;i++)for(let j=0;j<16;j++)b.box(-13+i*2,H-.06,-15+j*2,1.9,.06,1.9,['#77746d','#6c6963','#827e76'][(i*5+j*3)%3]);b.deck(0,0,15,16,H)
  for(let i=0;i<7;i++){const h=H*(7-i)/8;b.box(0,0,16.6+i*1.2,8.6,h,1.2,i%2?'#6f6b64':'#7b776f');b.deck(0,16.6+i*1.2,4.3,.6,h)}
  for(const x of [-1,1]){b.box(x*4.9,0,20.2,1.1,2.2,8.6,'#5a5751');b.box(x*4.9,2.2,20.2,1.4,.2,8.8,'#2c2a28');b.wall(x*4.9,20.2,.6,4.4)}
  // Plain stone: the seals show as pale grey letters, with no colour of their own.
  const STONE_='#9a968e'
  const lights=lands.filter(l=>l.sin).map((l,i)=>({l,i})).filter(o=>!fallen(o.l)),flow={value:0}
  for(const {l,i} of lights){
   // A thin curtain of small letters standing on the step: drawn once from each side so it never reads mirrored, and no wider than the step.
   const g=new THREE.PlaneGeometry(8.2,.16),mat=glyphs(new THREE.MeshBasicMaterial({color:new THREE.Color(STONE_).multiplyScalar(.2),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.FrontSide}),{cell:[.07,.11],gap:.3,vertexHead:'uniform float flow;',vertex:'vSheet=vec2(position.x,position.y-flow);',uniforms:{flow}})
   for(const turn of [0,Math.PI]){const m=new THREE.Mesh(g,mat);m.rotation.y=turn;m.position.set(c.X,b.origin.y+H*(7-i)/8+.1,c.Z+16.75+i*1.2);m.renderOrder=3;b.group.add(m)}}
  if(lights.length){const front=17.2+Math.max(...lights.map(o=>o.i))*1.2;b.wall(0,front-1.2,4.6,1.3);c.use({dx:0,dz:front+1.2,r:2.6,label:()=>'Touch the light',act:async t=>{const o=lights.at(-1);fx.ring(new V(c.X,b.origin.y+.2,c.Z+front),o.l.color,7,.6);hud.pain();await t.say('',lights.length>1?'It pushes back. '+lights.length+' of them are still alive.':'It pushes back. One of them is still alive.')}});c.tick(dt=>{flow.value+=dt*.7;if(Math.random()<dt*14){const o=lights[Math.floor(Math.random()*lights.length)];fx.burst(new V(c.X+rnd(-4,4),b.origin.y+rnd(.3,2),c.Z+17.2+o.i*1.2),{count:1,color:STONE_,speed:.3,up:.8,fall:-.5,life:1.2,size:.08})}})}
  c.at(0,0);b.rampart(-14,15,-2.5,15,2.8);b.rampart(2.5,15,14,15,2.8);b.rampart(-14,15,-14,-16,2.8);b.rampart(14,15,14,-16,2.8)
  for(const x of [-2.5,2.5])b.post(x,15,4.4,.26,'#3a302a');b.box(0,4.3,15,7,.3,.5,'#3a302a');b.box(0,4.7,15,7.8,.18,.9,'#2c2521')
  if(f().templeOpen)for(const x of [-1,1]){b.box(x*2.35,0,13.8,.14,3.4,2.2,'#4b3a30')}
  else{for(const x of [-1.2,1.2])b.box(x,0,15,2.35,3.5,.18,'#4b3a30');b.wall(0,15,2.5,.3)}
  c.at(0,-12).platform(10,4.4,.5,'#4a3c33');for(const x of [-9.4,9.4])c.at(x,-14).cloth(['#eceae2','#18181b'],6,2.8);c.at(0,-15).cloth(['#eceae2','#18181b'],10.5,3)
  for(const [x,z] of [[-11.5,-12],[11.5,-12],[-11.5,12],[11.5,12],[-11.5,0],[11.5,-3],[11.5,3]])c.at(x,z).stoneLamp() // outside the ring's clear margin (r 10.5), between the armour stands in arenas/court.js
  courtDress(c)
  if(!f().templeOpen)return
  let e=null,o=null,corpse=null,phase='',dead=[],court=null,R=99,torn=0
  const pull=q=>{const i=fight.enemies.indexOf(q);if(i>=0){q.remove();fight.enemies.splice(i,1)}}
  const gone=()=>{for(const q of [e,o,corpse,...dead])if(q)pull(q);dead=[];e=o=corpse=null;phase='';torn=0;hud.boss(null);land.world.hush=false;court?.remove();court=null;R=99}
  c.onLeave=()=>{if(!land.staged)gone()}
  const still=q=>{q.patrol=function(dt){this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},phase==='wait'?0:Math.atan2(P.pos.x-this.pos.x,P.pos.z-this.pos.z),.3)}}
  // ---- the old man ----
  // The white one strikes. Half a second later the body does the same thing, because it has to.
  const puppet=()=>{
   phase='wait';const B=e=c.boss=fight.spawn(doll(),c.X,c.Z-8.6,{aware:false,yaw:0});B.home=new V(c.X,B.pos.y,c.Z);B.noCounter=true;still(B);let n=0,passed=0,hang=0
   const S=o=fight.spawn(shadow(),c.X,c.Z-8.9,{aware:true,yaw:0});S.unseen_=true;S.noCounter=true;Object.defineProperty(S,'solid',{get:()=>false});S.damage=B.damage=b=>b.big?1.5:1.1
   const mine=S.update;S.update=function(dt,...a){
    this.wait=9;if(torn>0){this.fx.gone.value=1;this.pos.copy(B.pos);return}
    if(!this.move){const k=Math.min(1,dt*9),q=B.pos.clone().add(new V(-Math.sin(B.yaw)*.32,0,-Math.cos(B.yaw)*.32));this.pos.lerp(q,k);this.goal=B.goal??B.yaw;this.aware=false}else this.aware=true
    mine.call(this,dt,...a);this.fx.gone.value=this.blow?.2:.5}
   S.patrol=function(dt){this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},B.yaw,.06)}
   B.choose=()=>{
    const low=B.hp<B.max*.5;if(torn>0){B.begin([cutA(1.05)]);return}
    const k=n++%(low?5:4),two=[()=>[cutA(.7)],()=>[cutB(.72,{big:true})],()=>[cutA(.7,{next:.42}),cutB(.6)],()=>[over(.85,{big:true})],()=>[cutB(.66,{next:.4}),cutA(.6,{next:.42}),cutB(.6,{big:true})]][k],lag=low?.42:.52
    S.begin(two());fight.effects.ring(at(S.pos),LACE,1.6,.3);fight.later(lag,()=>{if(B&&B.dead===undefined&&!(torn>0)&&!P.dead&&!B.opened)B.begin(two())});B.wait=2.4
   }
   const hit=B.struck;Object.defineProperty(B,'solid',{get:()=>torn>0||!!B.forced});B.struck=function(...a){const r=hit.apply(this,a);if(r==='passed'&&this.aware&&++passed===3)hud.sub('',f().rift?'Nobody in there to cut. Not while that thing holds him.':'Steel goes through him. The dead in the wild woods know a cut that does not.',4.5),f().rift||(state.track='woods',save());return r}
   B.onTorn=t=>{if(torn>0){B.stun(1.6);t.held.push(B);return}torn=7.5;if(S.move)S.stop(.05);fx.burst(fight.chest(S),{count:150,color:LACE,speed:5,fall:-.3,life:1,dir:t.at.clone().sub(S.pos).multiplyScalar(.6)});fx.slash(fight.chest(B),1.5,{length:5,width:.12,color:LACE,life:.4});fight.shake=.18;B.fx.flash.value=1;B.stun(2.8);B.wait=3}
   const step=B.update;B.update=function(dt,...a){if(torn>0){torn-=dt;if(torn<=0&&this.dead===undefined){torn=0;S.pos.copy(this.pos);S.sure=null;for(const k of S.cloths)k.first=true;fx.ring(at(this.pos),LACE,5,.6);fx.burst(fight.chest(this),{count:80,color:LACE,speed:3,fall:0,life:.7});this.wait=1.2}}
    step.call(this,dt,...a);if(!(torn>0)&&this.dead===undefined&&Math.random()<dt*26)fx.burst(new V(this.pos.x+rnd(-.25,.25),this.pos.y+rnd(.6,1.8),this.pos.z+rnd(-.25,.25)),{count:1,color:LACE,speed:.1,up:1.4,fall:-.6,life:.7,size:.07})}
   // Boss rules keep him up; this is where he falls.
   B.keep=999;B.onFall=()=>{hud.boss(null);f().lordDead=true;save();const body=corpse=B,from=S;e=null;o=null;phase='between';torn=0
    land.after(1.5,async()=>{land.glance(body.pos,3);fx.burst(fight.chest(body),{count:130,color:LACE,speed:2.2,up:2,fall:-1.6,life:1.8});pull(from);await wait(1.4);if(P.dead)return;first(body.pos)})}
  }
  // ---- the one who wore him ----
  const raise=()=>{dead=dead.filter(q=>q.dead===undefined&&fight.enemies.includes(q));for(let i=dead.length;i<2;i++){const p=c.free(c.X+(i?7:-7),c.Z+rnd(-5,5)),q=fight.spawn('Hollow Guard',p.x,p.z,{aware:true});q.emerge();fx.burst(q.pos.clone(),{count:40,color:magics.Death.color,speed:3,fall:-1});dead.push(q)}}
  const first=p=>{
   phase='first';e=c.boss=fight.spawn(rank(),p?p.x:c.X,p?p.z-1:c.Z-6,{aware:false});e.home=new V(c.X,e.pos.y,c.Z);e.arena={x:c.X,z:c.Z,r:9};still(e);e.fadeIn=1;e.fx.gone.value=1;e.word=()=>{};rouse(e,fight,raise,()=>court||=crack())
   fx.ring(at(e.pos),LACE,11,1.2);fx.burst(fight.chest(e),{count:120,color:LACE,speed:4,fall:-1,life:1.4});fight.shake=.15;hud.sin('The First Shogun','');land.glance(e.pos,2.6);P.hp=P.maxHp
   const me=e;land.timers.push({t:2.8,r:()=>{if(e!==me||P.dead)return;e.aware=true;e.wait=.9;hud.boss(e)}})
   // He does not fall to a wound. What ends him comes after.
   const die=e.die;e.die=function(...a){if(this.final)return die.apply(this,a);this.hp=.5;if(!this.ending&&!P.dead){this.ending=true;last(this)}}
  }
  // ---- the court comes apart ----
  // Under the stone there is nothing. The slabs at the edge go first.
  const crack=()=>{
   const T=land.world.height(c.X,c.Z+1),parts=[];for(let i=0;i<7;i++)for(let j=0;j<8;j++){const x=-12+i*4,z=-13+j*4,q=new Builder(land.world,'slab '+i+' '+j);q.frame(c.X+x,c.Z+z);const y0=T-q.origin.y;q.box(0,y0-.5,0,3.86,.515,3.86,['#8d8980','#7f7b73','#989489'][(i*5+j*3)%3]);for(const s of [-1,1])q.box(s*.97,y0+.012,0,.05,.012,3.8,'#4a4742');q.box(0,y0+.012,0,3.8,.012,.05,'#4a4742');q.finish();parts.push({q,d:Math.hypot(x,z-1)+rnd(-.6,.6),x:c.X+x,z:c.Z+z,v:0,y:0,s:rnd(.7,1.5),r:[rnd(-.16,.16),rnd(-.1,.1),rnd(-.16,.16)]})}
   const hole=new THREE.Mesh(new THREE.PlaneGeometry(190,190).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#000000'}));hole.position.set(c.X,T+.004,c.Z);hole.renderOrder=1;hole.visible=false;land.scene.add(hole)
   if(corpse){fight.puff(corpse,60);pull(corpse);corpse=null}
   R=16.5;let t=0;fight.shake=.3;land.shot={pitch:46,yaw:0,distance:17,fog:[17,34],ease:1.4}
   return {step(dt){t+=dt;R=Math.max(8.2,16.5-t*.34);hole.visible=t>.4
     for(const p of parts){if(p.d<R+1.7&&!p.v)continue;if(!p.v){p.v=.01;fight.shake=Math.max(fight.shake,.05);fx.burst(new V(p.x,T,p.z),{count:26,color:'#c9c4b8',speed:2.4,up:1,life:.9,spread:1.6})}
      p.v=Math.min(4.2*p.s,p.v+dt*1.5*p.s);p.y+=p.v*dt;const g=p.q.group,k=Math.min(1,p.y/6);g.position.y=p.y;g.visible=p.y<34
      g.position.x=(p.x-c.X)*.02*p.y;g.position.z=(p.z-c.Z)*.02*p.y}
     if(Math.random()<dt*50){const a=rnd(0,6.283),r=rnd(R,R+13);fx.burst(new V(c.X+Math.sin(a)*r,T-.2,c.Z+1+Math.cos(a)*r),{count:1,color:Math.random()<.3?'#ffffff':'#7f8a8e',speed:.2,up:3.4,fall:-1.2,life:2.6,size:rnd(.07,.14)})}
    },remove(){for(const p of parts)p.q.remove();land.scene.remove(hole);hole.geometry.dispose();land.shot=null}}
  }
  // ---- the last half minute ----
  const last=async q=>{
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
   until(()=>{q.raised=Math.min(1,(q.raised||0)+1/60*1.5);return !up});await wait(1.1);hud.hint('<b>'+keyName(land.tech?.riftKey||'rift')+'</b> The Rift');document.body.classList.remove('scene')
   // Only the Rift ends him: the key it is on.
   let go=false;const press=ev=>{if(ev.type==='keydown'?ev.repeat||ev.code!==K[land.tech?.riftKey||'rift']&&ev.code!==K.rift:!ev.shiftKey)return;go=true};addEventListener('pointerdown',press);addEventListener('keydown',press);await until(()=>go);removeEventListener('pointerdown',press);removeEventListener('keydown',press)
   document.body.classList.add('scene');hud.hint(null);up=false;q.raised=0;P.yaw=P.goal=a;q.yaw=q.goal=a+PI;const far=D()+2.4;P.play(land.moves.reed);P.reach(far,away,0,.13);q.play(land.moves.reed);q.reach(far,away.clone().negate(),0,.13);await wait(.06)
   // Black before the steel lands. Only the line of the cut is left on the dark.
   const cam=window.feel?.camera,scr=v=>{if(!cam)return [innerWidth/2,innerHeight/2];const s=v.clone().project(cam);return [(s.x+1)/2*innerWidth,(1-s.y)/2*innerHeight]}
   const ends=[scr(at(P.pos,1.15)),scr(at(q.pos,1.15))];if(Math.hypot(ends[1][0]-ends[0][0],ends[1][1]-ends[0][1])<40)ends[1]=[ends[0][0]+100,ends[0][1]+6]
   hud.dark(true);const choice=endCard(...ends);q.final=true;q.remove();fight.hold=false;fight.reset();gone();P.safe=0;P.raised=0
   note('The Shogun','It is done.');changed();save()
   if(await choice==='menu'){sessionStorage.setItem('skipCard','1');location.reload();return}
   await land.grave(true)
  }
  // ---- who comes along ----
  const folk=[];if(!f().shogun&&!lights.length){
   const n=Math.min(16,2*Object.keys(f()).filter(k=>k.startsWith('free:')&&f()[k]).length)
   for(let i=0;i<n;i++){const x=(i%4-1.5)*1.9+(i%3-1)*.3,z=47+Math.floor(i/4)*2,p=c.person({name:'',look:dress(i%5===4?'old':i%2?'woman':'man',i,{weapon:i%3?'spear':'none',unarmed:i%3===0}),dx:x,dz:z,yaw:PI,brave:true});p.line=[c.X+(i-(n-1)/2)*1.15,c.Z+28.6+(i%2)*.9];folk.push(p)}
   const r=land.rival?.strong?.();if(r&&!(r.rests>1e8)){seat(c.b,c.X,c.Z+26.6,0,2);const w=land.rival.spawn(r,c.X,c.Z+26.6,{group:'rival',yaw:0});w.fixed=true;let up=false;const knee=move([[900,'Sitting_Idle_Loop',0,900]],{loop:true,stay:true,grip:0,fade:.2});w.patrol=function(dt){if(!up&&!this.move)this.play(knee);else if(up)this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},Math.atan2(P.pos.x-this.pos.x,P.pos.z-this.pos.z),.3)};c.tick(()=>{if(up||w.dead!==undefined||P.pos.distanceTo(w.pos)>6.5||fight.hostile.length)return;up=true;w.stop(.4);w.fixed=false;w.home=w.pos.clone();hud.sub(w.name,w.greet,3.5);land.timers.push({t:1.8,r:()=>{if(w.dead===undefined){w.aware=true;w.wait=.5}}})})}
  }
  let told=false,turned=false
  c.tick(dt=>{
   // They walk behind you, and at the steps they turn around.
   if(folk.length){const clear=!fight.hostile.length,up=P.pos.z<c.Z+25.6;if(up&&!turned&&clear){turned=true;for(const p of folk){p.follow_=new V(p.line[0],0,p.line[1]);p.home.set(p.line[0],0,p.line[1]);p.face0=0}}else if(!turned&&clear&&P.pos.z<c.Z+45)for(const [i,p] of folk.entries())if(!p.follow_&&p.pos.distanceTo(P.pos)>4.5+i*.35)p.follow_=new V(P.pos.x+(i%4-1.5)*1.5,0,P.pos.z+3.4+Math.floor(i/4)*1.5)}
   if(f().shogun)return
   const d=Math.hypot(P.pos.x-c.X,P.pos.z-c.Z);court?.step(dt)
   if(!phase&&d<24&&!land.busy&&!P.dead&&state.sins>6){if(f().lordDead)phase='again';else{puppet()}}
   if(phase==='wait'&&P.pos.z<c.Z+11&&!land.busy&&!land.staged){
    phase='told';const me=e;(async()=>{if(!f().told300&&!told){told=true;staged(true);await hud.fade(1);f().told300=true;save();await hud.fade(0);await land.film.play(years);staged(false)}if(e!==me)return;hud.sin('The Shogun','');land.glance(e.pos,2.4);await wait(2.4);if(e!==me||P.dead)return;phase='doll';e.aware=true;e.wait=.8;hud.boss(e)})()}
   if(phase==='again'&&P.pos.z<c.Z+11&&!land.busy)first()
   if(!e||land.staged)return
   land.world.hush=d<26
   if(R<90&&e?.arena){e.arena.r=Math.min(9,R-.5);e.arena.z=c.Z+1}
   if(R<90){const pen=(q,r)=>{const x=q.pos.x-c.X,z=q.pos.z-c.Z-1,l=Math.hypot(x,z);if(l>r){q.pos.x=c.X+x/l*r;q.pos.z=c.Z+1+z/l*r}};pen(P,R-.3);if(e)pen(e,R-.5);for(const q of dead)if(q.dead===undefined)pen(q,R-.6)}
   for(const q of [e,o])if(q){q.pos.x=Math.max(c.X-12.6,Math.min(c.X+12.6,q.pos.x));q.pos.z=Math.max(c.Z-9,Math.min(c.Z+13.4,q.pos.z))}
   if((P.dead||d>32)&&phase!=='told')gone()
  })
 })
}
