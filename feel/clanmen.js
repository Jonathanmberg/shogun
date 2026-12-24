// Four clans who bow to nobody. How each of them looks, what he carries and how he fights.
// Ash Crows bury the dead and stopped waiting for them. Iron Oxen broke their chains and kept them. White Foxes were thrown off a cart.
// Black Eels had a village once; it is under the moat.
import * as THREE from 'three'
import {ranks,kind,blow,blows} from './enemy.js'
import {wear} from './regalia.js'
import {special,heaven} from './heaven.js'
import {tempo} from './tempo.js'
import {vanishing} from './vanish.js'
import {lone} from './lone.js'
import {signature} from './signature.js'
import {flood} from './eight.js'
import {teach} from './schools.js'
import {pose} from './stances.js'
const V=THREE.Vector3,PI=Math.PI,{cutA,cutB,over,thrust,poke,sweep}=blows,rnd=(a,b)=>a+(b-a)*Math.random(),often=()=>{let d=0;return (dt,n,f)=>{d+=dt*n;while(d>1){d--;f()}}}
export const CLANS={
 Crow:{name:'Ash Crows',one:'Crow',color:'#9fb0d0',mark:'鴉',school:'Wind',kinds:['Ash Crow','Ash Crow','Crow Talon'],champion:'Crow Elder',head:'The Gravedigger',guard:'lustclash'},
 Ox:{name:'Iron Oxen',one:'Ox',color:'#d0713f',mark:'牛',school:'Mountain',kinds:['Iron Ox','Iron Ox','Chain Ox'],champion:'Ox Breaker',head:'The Blind Smith',guard:'high'},
 Fox:{name:'White Foxes',one:'Fox',color:'#ffc4b8',mark:'狐',school:'Snake',kinds:['White Fox','White Fox','Fox Twin','Fox Twin'],champion:'Nine-Tail',head:'The First Fox',guard:'point'},
 Eel:{name:'Black Eels',one:'Eel',color:'#46b7c4',mark:'鰻',school:'River',kinds:['Black Eel','Black Eel','Eel Hook'],champion:'Eel Matron',head:'The River Widow',guard:'tail'}
}
export const LOOK={
 Crow:{robe:'#555c6b',body:'#23262e',accent:'#9fb0d0',hat:'#2a2d36',rim:'#7c89a6',steel:'#dfe8f6',trail:'#b9c9ec',lite:true,set:'Crow'},
 Ox:{robe:'#5a4338',body:'#2a211d',accent:'#d0713f',hat:'#3a3d42',rim:'#8a5a40',steel:'#8d959c',trail:'#ff9a5c',lite:true,set:'Ox'},
 Fox:{robe:'#d9d3c6',body:'#6a5f5a',accent:'#c8352f',hat:'#efe9dc',rim:'#c8352f',steel:'#fff4ee',trail:'#ffc4b8',lite:true,bare:true,hair:'#e9e4d8',set:'Fox'},
 Eel:{robe:'#24444a',body:'#152a2e',accent:'#46b7c4',hat:'#4c5a4e',rim:'#5f8f8a',steel:'#d4f6f6',trail:'#7be0e6',lite:true,set:'Eel'}
}
// ---------------- what they wear ----------------
export const feather=(l,w)=>{const s=new THREE.Shape();s.moveTo(0,0);s.quadraticCurveTo(w,-l*.4,0,-l);s.quadraticCurveTo(-w,-l*.4,0,0);return new THREE.ShapeGeometry(s,5)}
wear['set:Crow']=(K,f)=>{
 const t=f.look_.tier||0,A=K.mat('#3c4459',{gap:.2}),B=K.mat('#8493b8',{gap:.3}),n=[14,18,30,38][t]
 // Feathers over the shoulders, more of them the longer he has been at it.
 for(let r=0;r<(t>1?3:2);r++)for(let i=0;i<n;i++){const a=i/n*PI*2+r*.12,q=[.17,.225,.28][r];K.put('neck',feather(.26+.07*r+.05*Math.sin(i*2.7),.05),(i+r)%3?A:B,[Math.sin(a)*q,.03-.055*r,Math.cos(a)*q*.8],[.42*Math.cos(a)*-1,a,0])}
 // The beak.
 f.hat.visible=false;K.put('head',new THREE.SphereGeometry(.137,14,10),K.mat('#20222a',{gap:.2}),[0,.1,-.012]);K.put('head',new THREE.ConeGeometry(.052,.27,6).rotateX(PI/2+.22),K.mat('#a9acb4',{gap:.25}),[0,.055,.235]);K.eyes('#dfe9ff',[0,.105,.132],.03,.3)
 for(let i=0;i<5+t*2;i++)K.put('head',feather(.2,.035),A,[(i-(4+t*2)/2)*.035,.2,-.03],[2.5,0,(i-(4+t*2)/2)*-.17])
 for(const s of [1,-1])K.strip('spine003',[s*.12,.1,-.17],.12,.62+.12*t,'#1b1e26',{flare:1.5,rows:9,gap:.25})
 if(t>1){K.cuirass('#2c303b','#7c89a6',1,1);const g=often();f.haunt=(dt,fx)=>g(dt,t>2?14:6,()=>fx.burst(new V(f.pos.x+rnd(-.5,.5),f.pos.y+rnd(.9,1.9)*f.size,f.pos.z+rnd(-.5,.5)),{count:1,color:Math.random()<.3?'#8fa0c4':'#262a35',speed:.3,up:.1,fall:.35,life:1.8,size:.1}))}
 // The old man carries a spade across his back, and a lamp to dig by.
 if(t>2){const G=K.steady('spine003',[0,.05,-.24]);K.add(G,new THREE.CylinderGeometry(.018,.018,1.7,6),K.mat('#6b5136'),[0,.1,0],[0,0,.75]);K.add(G,new THREE.BoxGeometry(.24,.32,.02),K.glow('#aab4bd',.4),[-.62,.68,0],[0,0,.75]);K.put('hips',new THREE.BoxGeometry(.13,.18,.13),K.glow('#ffd08a',.5),[-.26,-.08,.08])}
}
wear['set:Ox']=(K,f)=>{
 const t=f.look_.tier||0,I='#69727c',L='#d0713f',iron=K.mat(I,{gap:.25}),G=K.glow('#ff9a5c',.6)
 K.cuirass(I,L,1.12,1.12);K.shoulders(I,L,.29,t>1?5:3);K.skirt(I,L,7,t>1?4:2);K.greaves(I,L);K.helmet(I,L,1.2)
 const k=[.72,.72,1,1.25][t];K.horns('#e6dcc6',[[.09,.05,.06],[.2,.07,.07],[.31,.13,.07],[.36,.25,.09],[.33,.35,.12]].map(p=>p.map((v,i)=>i<2?v*k:v)),.034*k)
 // (ring: he comes alone and fights by other rules, with a sword. clanduel.js)
 // The chain he was hung on. It is still locked.
 for(const [y,n,r] of [[.12,13,.215],[-.06,13,.2]])for(let i=0;i<n;i++){const a=i/n*PI*2;K.put('spine003',new THREE.TorusGeometry(.034,.011,5,8),K.mat('#8b9097',{gap:.2}),[Math.sin(a)*r,y+.1*Math.sin(a),Math.cos(a)*r*.86],[i%2?0:PI/2,a,0])}
 for(const s of 'LR')K.put('forearm'+s,new THREE.TorusGeometry(.062,.018,6,12).rotateY(PI/2),K.mat('#8b9097'),[s==='L'?.2:-.2,0,0])
 K.menpo('#33373d',t>2?'#4c4f55':'#ff9a5c',{full:t>1})
 if(f.look_.ring)return
 // No sword. He made enough of those.
 f.sword.children[0].visible=false;const l=[.98,.5,1.22,1.4][t],w=[.05,.03,.066,.075][t],club=new THREE.Mesh(new THREE.CylinderGeometry(w*1.25,w*.6,l,8).rotateX(PI/2),iron);club.position.z=.16+l/2;f.sword.add(club)
 if(t===1){for(let i=0;i<9;i++){const q=new THREE.Mesh(new THREE.TorusGeometry(.036,.012,5,8),K.mat('#9aa0a8',{gap:.2}));q.position.set(0,0,.66+i*.062);q.rotation.set(i%2?0:PI/2,PI/2,0);f.sword.add(q)}const h=new THREE.Mesh(new THREE.DodecahedronGeometry(.12),iron);h.position.z=1.3;f.sword.add(h)}
 else for(let i=0;i<14;i++){const a=i*2.4,q=new THREE.Mesh(new THREE.ConeGeometry(.02,.05,4),G);q.position.set(Math.cos(a)*w*1.15,Math.sin(a)*w*1.15,.16+l*(.42+.55*i/14));q.rotation.z=a-PI/2;f.sword.add(q)}
 if(t>1){const g=often();f.haunt=(dt,fx)=>g(dt,t>2?16:7,()=>fx.burst(new V(f.pos.x+rnd(-.35,.35),f.pos.y+rnd(1,1.8)*f.size,f.pos.z+rnd(-.35,.35)),{count:1,color:Math.random()<.5?'#ff8a3c':'#c8482a',speed:.2,up:.7,fall:-.4,life:1.1,size:.06}))}
 // His eyes went white at the fire. A cloth hides them.
 if(t>2){K.put('head',new THREE.TorusGeometry(.132,.026,6,22),K.mat('#cfc6b2',{gap:.15}),[0,.105,.004],[PI/2,0,0]);K.strip('head',[.03,.1,-.13],.07,.45,'#cfc6b2',{flare:1.3,rows:9})}
}
wear['set:Fox']=(K,f)=>{
 const t=f.look_.tier||0,W=K.glow('#f6efe2',.5),R=K.glow('#d8342c',.8),D=K.glow('#0a0808',1)
 // The face it took from the shrine: long, white, smiling.
 K.put('head',new THREE.SphereGeometry(.13,16,12,0,PI*2,0,PI*.56).rotateX(PI/2).scale(1,1.12,1),W,[0,.085,.03]);K.put('head',new THREE.ConeGeometry(.05,.16,7).rotateX(PI/2+.2),W,[0,.045,.2]);K.put('head',new THREE.SphereGeometry(.018,8,6),D,[0,.032,.28])
 for(const s of [1,-1]){K.put('head',new THREE.ConeGeometry(.045,.17,4),W,[s*.082,.25,.03],[0,0,-s*.2]);K.put('head',new THREE.ConeGeometry(.024,.11,4),R,[s*.082,.245,.05],[0,0,-s*.2]);K.put('head',new THREE.BoxGeometry(.06,.013,.02),D,[s*.055,.105,.15],[0,s*.4,s*.45]);K.put('head',new THREE.BoxGeometry(.05,.01,.02),R,[s*.085,.05,.125],[0,s*.7,s*.3])}
 K.put('neck',new THREE.TorusGeometry(.12,.024,6,20),R,[0,.0,.01],[PI/2-.12,0,0]);for(const s of [1,-1])K.strip('neck',[s*.05,-.02,.14],.045,.5,'#d8342c',{flare:1.4,rows:9,lit:true})
 K.asleep('#ff4a34',[0,.107,.158],.05,.42)
 // Tails. You can tell how many it has fooled.
 const n=[1,2,5,9][t];for(let i=0;i<n;i++){const a=(i-(n-1)/2)*(n>5?.24:.34);K.strip('hips',[Math.sin(a)*.14,.06,-.17-.02*Math.cos(a)],.1,.62+.1*t-.05*Math.abs(i-(n-1)/2),i%2?'#efe7d8':'#ffffff',{flare:1.9,a,rows:10,gap:.15})}
 if(t>1){const g=often();f.haunt=(dt,fx)=>g(dt,t>2?10:4,()=>{const a=rnd(0,6.283),r=rnd(.5,1);fx.burst(new V(f.pos.x+Math.sin(a)*r,f.pos.y+rnd(.4,1.7),f.pos.z+Math.cos(a)*r),{count:1,color:Math.random()<.5?'#9fd8ff':'#d6f2ff',speed:.12,up:.35,fall:-.2,life:1.1,size:.11})})}
}
wear['set:Eel']=(K,f)=>{
 const t=f.look_.tier||0,S=K.mat('#8a9a68',{gap:.35}),D=K.mat('#4f6b5c',{gap:.3}),n=[16,16,24,0][t]
 // A cape of reeds that never dries.
 for(let r=0;r<2;r++)for(let i=0;i<n;i++){const a=i/n*PI*2+r*.2;K.put('neck',new THREE.ConeGeometry(.016,.52+.1*Math.sin(i*3.3),4),(i+r)%3?S:D,[Math.sin(a)*(.2+.05*r),-.2-.1*r,Math.cos(a)*(.17+.045*r)],[PI+.22*-Math.cos(a),0,-.22*Math.sin(a)*-1])}
 K.put('head',new THREE.CylinderGeometry(.126,.12,.13,16,1,true),K.mat('#1a3236',{gap:.15}),[0,.035,.01]);K.eyes('#9ff4f4',[0,.115,.132],.03,.1)
 if(t<3)f.hat.scale.set(1.12,.95,1.12);else f.hat.visible=false
 // Hooks and lines at the hip.
 for(let i=0;i<4;i++)K.put('hips',new THREE.TorusGeometry(.045,.008,5,10,PI*1.35),K.glow('#bfe6e8',.6),[.17*Math.cos(i*1.6),-.05-.03*i,.17*Math.sin(i*1.6)],[0,i,1])
 if(t>1){K.cuirass('#1f3a3e','#46b7c4',1,1);K.sode('#1f3a3e','#46b7c4',{w:.24,rows:4})}
 // The widow: her hair to the knees, and the river still running out of it.
 if(t>2){K.put('head',new THREE.SphereGeometry(.14,16,12),K.mat('#24383d',{gap:.12}),[0,.11,-.02]);for(let i=0;i<9;i++){const a=PI*.55+i/8*PI*.9;K.strip('head',[Math.sin(a)*.125,.1,Math.cos(a)*.12],.075,1.05+.12*Math.sin(i*2),'#2b4a50',{flare:1.25,a,rows:13,gap:.12})}
  for(const s of [1,-1])K.strip('head',[s*.09,.14,.115],.05,.62,'#2b4a50',{flare:1.1,rows:9,gap:.12});K.strip('hips',[0,.05,-.16],.5,.95,'#e4eeec',{flare:1.5,cols:5,rows:10,gap:.25})}
 const g=often();f.haunt=(dt,fx)=>g(dt,[1.5,1.5,6,14][t],()=>fx.burst(new V(f.pos.x+rnd(-.3,.3),f.pos.y+rnd(.3,1.5)*f.size,f.pos.z+rnd(-.3,.3)),{count:1,color:'#7fd8de',speed:.05,up:0,fall:2.4,life:.6,size:.06}))
}
// ---------------- what they do ----------------
const dart=(w,o)=>blow([[w*.6,'OverhandThrow',0,.2],[w*.4,'OverhandThrow',.2,.34],[.2,'OverhandThrow',.34,.6],[.45,'OverhandThrow',.9,1.33]],w,{grip:0,ranged:true,reach:13,sweep:null,...o})
const hook={long:[thrust(.9,{spear:'long',red:false,parry:true,reach:4.6})],double:[poke(.6,{next:.2}),poke(.46)],sweep:[sweep(.86)],after:[thrust(.8,{spear:'long',red:false,parry:true})]}
const add=(clan,tier,name,o)=>{const i=ranks.length;ranks.push({rest:[.9,1.7],skilled:true,clan,tier,...o,name,look:{...LOOK[clan],tier,...o.look}});kind[name]=i}
add('Crow',0,'Ash Crow',{hp:3,rest:[.7,1.5],pace:2.9,leaps:true,patterns:[[cutA(.52,{next:.2}),cutB(.42)],[cutB(.5)],[special.leap({low:.42,air:.62,up:2.6,stick:.8})[0]]]})
add('Crow',1,'Crow Talon',{hp:2,rest:[1.5,2.6],pace:2.9,far:7,near:12,shy:true,patterns:[[dart(.55,{next:.12}),dart(.3,{next:.12}),dart(.3)]],look:{weapon:'knives',size:.97}})
add('Crow',2,'Crow Elder',{hp:10,rest:[.7,1.3],pace:2.9,armored:true,captain:true,patterns:[[cutA(.5,{next:.2}),cutB(.4,{next:.2}),cutA(.4)],[cutB(.5,{next:.5}),cutA(.42)],[cutA(.46,{next:.2}),thrust(.62,{red:false,parry:true,reach:3.6})]],look:{size:1.08}})
add('Ox',0,'Iron Ox',{hp:6,rest:[1.3,2.2],pace:1.6,armored:true,patterns:[[over(.78)],[cutA(.72,{big:true})],[over(.9,{red:true,big:true,slam:true})]],look:{size:1.22}})
add('Ox',1,'Chain Ox',{hp:5,rest:[1.4,2.4],pace:1.8,armored:true,near:5.2,patterns:[[special.ring(1,3.5)[0]],[over(.8)],[special.ring(1.05,3.5)[0]]],look:{size:1.14}})
add('Ox',2,'Ox Breaker',{hp:14,rest:[1,1.7],pace:2,armored:true,captain:true,patterns:[[cutA(.62,{next:.24}),over(.7,{big:true})],[cutB(.6,{next:.3}),cutA(.56,{next:.3}),over(.8,{red:true,big:true})]],look:{size:1.36}})
add('Fox',0,'White Fox',{hp:2,rest:[.7,1.5],pace:2.7,blinks:true,patterns:[[cutA(.52)],[cutB(.48,{next:.7}),cutA(.42)],[thrust(.62,{red:false,parry:true,reach:3.4})]],look:{size:.92}})
add('Fox',1,'Fox Twin',{hp:2,rest:[1,1.9],pace:2.5,echoes:true,patterns:[[cutA(.6)],[cutB(.56)]],look:{size:.86}})
add('Fox',2,'Nine-Tail',{hp:9,rest:[.7,1.3],pace:2.8,captain:true,patterns:[[cutB(.5,{next:.6}),cutA(.42)],[cutA(.48,{next:.18}),cutB(.38,{next:.18}),cutA(.36)],[thrust(.64,{red:false,parry:true,reach:3.6})]],look:{size:1}})
add('Eel',0,'Black Eel',{hp:3,rest:[.8,1.6],pace:2.3,lurks:true,patterns:[[cutA(.54)],[cutB(.54,{next:.24}),cutA(.46)],[cutB(.6,{red:true,big:true})]]})
add('Eel',1,'Eel Hook',{hp:3,rest:[1.1,2.1],pace:2.1,far:3.5,near:5,spear:hook,patterns:[hook.long,hook.double,hook.sweep],look:{weapon:'spear'}})
add('Eel',2,'Eel Matron',{hp:11,rest:[.8,1.4],pace:2.4,armored:true,captain:true,patterns:[[cutA(.52,{next:.2}),cutB(.42,{next:.2}),cutA(.42)],[cutB(.54,{next:.3}),cutA(.5,{red:true,big:true})],[cutA(.5,{next:.22}),thrust(.66,{red:false,parry:true,reach:3.6})]],look:{size:1.1}})
// The great blows each clan knows, the easy ones first. A champion knows two, the head of the clan all of them.
const ARTS={
 Crow:[()=>special.leap({low:.5,air:.75,up:4}),()=>special.wave(1),()=>special.flurry(4,.36),()=>special.leaps(),()=>special.pass(1)],
 Ox:[()=>special.slam(1.05),()=>special.ring(1.05,3.7),()=>special.charge(1),()=>special.leap({low:.6,air:.8,up:3.4,reach:3.2}),()=>special.charges(1,.75)],
 Fox:[()=>special.pass(1.1),()=>special.flurry(3,.4),()=>special.waves(.95,.7),()=>special.charges(.95,.7),()=>special.flurry(5,.34)],
 Eel:[()=>special.wave(1.05),()=>special.ring(1.05,3.6),()=>special.pass(1.05),()=>special.waves(.9,.6),()=>special.flurry(4,.37)]}
const SMOKE={Crow:['#262a35','#8fa0c4'],Ox:['#5a4338','#ff9a5c'],Fox:['#efe7d8','#9fd8ff'],Eel:['#1c3a3e','#7be0e6']}
// The head of a clan. n: 0 to 9, how many bosses you have behind you.
export const headRank=(id,n)=>{const c=CLANS[id],k=1-.016*n,s={Crow:1.1,Ox:1.42,Fox:1.02,Eel:1.12}[id]
 return {name:c.head,hp:Math.round((id==='Ox'?56:46)+9.6*n),rest:[.6,1.1],pace:id==='Ox'?2.1:2.8,skilled:true,armored:true,captain:true,elite:true,clan:id,tier:3,head:true,look:{...LOOK[id],tier:3,size:s},
  patterns:[[cutA(.5*k,{next:.22}),cutB(.44*k,{next:.22}),cutA(.44*k)],[cutB(.52*k,{next:.6}),cutA(.44*k,{next:.22}),cutB(.44*k,{big:true})],[cutA(.48*k,{next:.2}),over(.72*k,{red:true,big:true})],[cutB(.5*k,{next:.26}),thrust(.66*k,{red:false,parry:true,reach:3.7})]]}}
export const smoke=(fight,e,n=70)=>{const [a,b]=SMOKE[e.rank.clan]||['#555','#999'],at=fight.chest(e);fight.effects.burst(at,{count:n,color:a,speed:3.6,fall:-.3,life:1,size:.15,spread:.6});fight.effects.burst(at,{count:n/2|0,color:b,speed:4.6,fall:0,life:.7,size:.09,spread:.4})}
// Called for every clansman the moment he exists.
export function arm(e,fight){
 const r=e.rank,c=CLANS[r.clan];if(!c||e.armed_)return e;e.armed_=true
 if(!r.spear&&r.look.weapon!=='knives'){teach(e,c.school);if(r.tier<2)e.form=(dt,up,mv)=>pose(e,dt,up,mv,e.aware?c.school==='Mountain'?'side':e.school.side:'none')}
 if(r.tier===0||r.tier===1&&r.clan==='Ox')heaven(e,fight)
 if(r.tier===2)champion(e,fight)
 return e}
function champion(e,fight){
 const id=e.rank.clan,own=ARTS[id];heaven(e,fight);if(id==='Crow'||id==='Fox')vanishing(e,fight,{ash:SMOKE[id][0],pale:SMOKE[id][1],ring:SMOKE[id][1],first:9,gap:[16,24],away:[1,2]})
 let k=0;e.choose=()=>{k++;if(e.due?.())return e.vanish(false);if(k%4===0)return e.begin(own[(k/4-1)%2]());e.begin()}
 tempo(e,fight,{haste:1.02,strings:[1,2],tired:.95,hold:[.7,1.4],bite:.6})}
// Each of them has one great attack too (signature.js): the graves give their swords back, the anvil comes down, there are more of her than one, the river comes.
const GRAND={Crow:['First',{small:true}],Ox:['Gluttony',{small:true}],Fox:['Envy',{small:true}],Eel:['Eel',{make:flood}]}
// The duel with the head of a clan, once the blades have met. n as above. lines: what he says in the middle of it.
export function lord(e,fight,n,lines=[]){
 const id=e.rank.clan,c=CLANS[id],[way,o]=GRAND[id];e.armed_=true
 lone(e,fight,{school:c.school,n:Math.max(1,n),hard:Math.min(1,.05+.11*n),haste:(id==='Ox'?1.03:1.07)+.022*n,strings:id==='Ox'?[2,2]:n<5?[2,3]:[3,3],tired:.86-.03*n,hold:[Math.max(.25,.52-.03*n),Math.max(.6,1.1-.055*n)],rows:n<3?2:1,turns:Math.min(9,2+n),bite:Math.max(.32,.46-.014*n),guard:.35,
  segs:n<3?4:5,allow:3,every:3,arts:ARTS[id],hurt:id==='Ox'?[1.05+.04*n,1.5+.05*n]:[.92+.04*n,1.32+.05*n],lines,leave:{ash:SMOKE[id][0],pale:SMOKE[id][1],ring:SMOKE[id][1],first:id==='Ox'?26:12,gap:id==='Ox'?[34,44]:[17,25],away:[1,2]}})
 signature(e,way,fight,{soft:.7,first:[5,6.5],gap:[Math.max(7.5,10-.3*n),Math.max(10,13-.35*n)],...o})
 e.worn_=.15;return e}
