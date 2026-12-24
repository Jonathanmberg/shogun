// Who sent him (Jonathan, 2026-12-24: "i want the samurais coming to you to be sent from the different sins. So they must look a little different
// depending on what sin sent them. and different attacks etc.", "different stances too. like at random. and some power where their blade comes
// infused with fire for some seconds").
// A samurai of the road belongs to the Sin you hunt now. He carries something of his master's, he knows one small piece of his master's great attack
// (so you have seen it once before you stand in front of the Sin), he changes his stance whenever he likes, and now and then he sets his blade on fire.
// A dead Sin sends nobody. When all seven are dead the Shogun sends his own: white, with a cold fire on them. And when he is dead too, nobody sends
// anybody any more: then five kinds of men come by themselves, in the armor men really wore, because they want to be the strongest in the land.
import * as THREE from 'three'
import {wear,bits} from './regalia.js'
import {state} from './state.js'
import {sins} from './sins.js'
import {quarry} from './missions.js'
import {SCHOOLS,S,teach} from './schools.js'
import {POSE} from './stances.js'
import {blows} from './enemy.js'
import {special,RED} from './heaven.js'
import {signature,PIC} from './signature.js'
import {bladeLight} from './bladelight.js'
import {mantle,FIRES} from './mantle.js'
import {files} from './voice.js'
import {isClan,lookOf,stand,wordOf} from './clanduel.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,PI=Math.PI,rnd=(a,b)=>a+(b-a)*Math.random(),pick=a=>a[Math.floor(Math.random()*a.length)],{coin,bead,horn,often,spot,round}=bits
export const SENDERS=['Greed','Wrath','Envy','Gluttony','Sloth','Lust','Pride','Shogun']
// Nobody sent these.
export const STRONG=['Crimson','Rays','Crescent','Antlers','Mane']
export const who=from=>from==='Shogun'?'the Shogun':sins.find(s=>s.sin===from)?.name||'nobody'
const over=()=>state.flags.shogun==='dead'
// The five come in turn, in an order of their own, and nobody comes again before the other four were there.
const strong=()=>{const l=state.strong||=[];if(!l.length){const q=[...STRONG];while(q.length)l.push(q.splice(Math.floor(Math.random()*q.length),1)[0]);if(l[0]===state.lastStrong)l.push(l.shift())}return state.lastStrong=l.shift()}
// The Sin you hunt; when the seven are dead the Shogun; and when he is dead too, whoever wants to know if he is better than you.
export const sender=()=>quarry()||(over()?strong():'Shogun')
// Whose man is he now, who was somebody's man when you last saw him? A dead master pays nobody.
export const still=from=>!!from&&!isClan(from)&&(STRONG.includes(from)?over():from==='Shogun'?!over():!state.flags['sin:'+from]&&!over())
// What they stand compared with an ordinary hunter: his health, and how much of it one strongest blow (Q) takes. The last ones are the best there are.
export const stout=from=>STRONG.includes(from)?{hp:1.3,stout:.07}:from==='Shogun'?{hp:1.2,stout:.08}:{hp:1,stout:.12}
export const word=from=>isClan(from)?wordOf(from):STRONG.includes(from)?'He wants to be the strongest in the land':'Sent by '+who(from)
// ---- what he wears ----
export const LOOK={
 Greed:{robe:'#4a2c1c',body:'#1d1310',accent:'#d8a838',hat:'#33261a',rim:'#ffcf5a',steel:'#fff0c8',trail:'#ffd45a'},
 Wrath:{robe:'#6b201a',body:'#1f1010',accent:'#ff6a3a',hat:'#3a1613',rim:'#ff7a4a',steel:'#ffe2d2',trail:'#ff7a3a'},
 Envy:{robe:'#8fb09c',body:'#1f2a25',accent:'#4f8f72',hat:'#8fae9d',rim:'#e8fff2',steel:'#eafff5',trail:'#8ff0c8'},
 Gluttony:{robe:'#4a3a28',body:'#1e1813',accent:'#a98a52',hat:'#3a3026',rim:'#d9b978',steel:'#d8cdb8',trail:'#e0b070'},
 Sloth:{robe:'#59645a',body:'#1b1f1b',accent:'#4c3a52',hat:'#c9c8b6',rim:'#c9c8b6',steel:'#e9dcff',trail:'#cdbcf0'},
 Lust:{robe:'#262c46',body:'#12141d',accent:'#a52f48',hat:'#12141d',rim:'#12141d',steel:'#dcecff',trail:'#9fd0ff',cape:'#e6e8f2'},
 Pride:{robe:'#2a2830',body:'#131318',accent:'#8f1f27',hat:'#ece8dc',rim:'#f3c44a',steel:'#fff6e8',trail:'#ffb9ae',cape:'#8f1f27'},
 Shogun:{robe:'#dfe7ee',body:'#8e9aa8',accent:'#dfe9f4',hat:'#eef3f7',rim:'#ffffff',steel:'#ffffff',trail:'#a9d6ff',cape:'#d3dde6'},
 // ---- and those nobody sent ----
 Crimson:{robe:'#3b1512',body:'#1c0d0c',accent:'#ffc94a',hat:'#b8261c',rim:'#ffc94a',steel:'#fff1d8',trail:'#ff8a5a'},
 Rays:{robe:'#2c1c3c',body:'#17121c',accent:'#ffd257',hat:'#d9a21e',rim:'#ffd257',steel:'#fff6d6',trail:'#ffd97a',cape:'#4a2a6a'},
 Crescent:{robe:'#1b1f2b',body:'#101218',accent:'#8fa6d8',hat:'#17191f',rim:'#ffd257',steel:'#eef4ff',trail:'#c9d8ff',cape:'#1c2438'},
 Antlers:{robe:'#1a2a4a',body:'#11161f',accent:'#9cc4ff',hat:'#20242e',rim:'#c9a23a',steel:'#eaf4ff',trail:'#9cc4ff'},
 Mane:{robe:'#1f3a27',body:'#101a13',accent:'#d9f0a0',hat:'#5a1512',rim:'#e9c25a',steel:'#fbffe9',trail:'#cdeaa0'}
}
// Many of the same small thing on one bone, drawn in one go. list: [[x,y,z],[rx,ry,rz],scale].
const many=(K,bone,geo,mat,list)=>{const m=new THREE.InstancedMesh(geo,mat,list.length),q=new THREE.Object3D();q.rotation.order='YXZ';list.forEach(([p,r=[0,0,0],s=1],i)=>{q.position.set(...p);q.rotation.set(...r);Array.isArray(s)?q.scale.set(...s):q.scale.setScalar(s);q.updateMatrix();m.setMatrixAt(i,q.matrix)});m.frustumCulled=false;m.castShadow=true;K.put(bone,new THREE.BoxGeometry(.001,.001,.001),mat,[0,0,0]).add(m);return m}
const scarfless=f=>{f.scarf.mesh.visible=false}
// The light a man carries with him falls on the road (land.js, one lamp). A burning blade goes before it.
let LAND=null
export const shine=(f,color,k)=>{const L=LAND;if(!L||L.torch_&&L.torch_.own!==f||f.hid)return;const s=Math.sin(f.yaw),c=Math.cos(f.yaw);(L.torch_||={p:new V(),own:f}).color=color;L.torch_.k=k;L.torch_.p.set(f.pos.x+s*.9,f.pos.y+1.5,f.pos.z+c*.9)}
// A flag on his back, on a pole with an arm. It swings when he turns.
const flag=(K,cloth,mark,kind,{w=.36,h=1.12}={})=>{
 const G=K.steady('spine003',[-.06,.02,-.2]),pole=K.mat('#3a2a20'),C=new THREE.Group();K.add(G,new THREE.CylinderGeometry(.013,.015,1.9,6),pole,[0,.72,0]);C.position.set(0,1.62,0);G.add(C)
 K.add(C,new THREE.CylinderGeometry(.009,.009,w+.05,5).rotateZ(PI/2),pole,[w/2,0,0]);K.add(C,new THREE.PlaneGeometry(w,h),K.glow(cloth,.4),[w/2+.012,-h/2,0])
 for(const z of [.012,-.012]){if(kind==='disc')K.add(C,new THREE.CircleGeometry(.11,24),K.glow(mark,.85),[w/2+.012,-.3,z]);for(const y of [-.62,-.78,-.94])K.add(C,new THREE.BoxGeometry(.17-.03*((y*50|0)%2),.045,.006),K.glow(mark,.8),[w/2+.012,y,z])}
 let a=0,v=0,was=null;return (f,dt,time)=>{const turn=was===null||dt<=0?0:Math.atan2(Math.sin(f.yaw-was),Math.cos(f.yaw-was))/dt;was=f.yaw;v+=(-a*46-v*5-turn*6-(f.speed||0)*1.2)*Math.min(dt,.03);a+=v*Math.min(dt,.03);a=Math.max(-1.1,Math.min(1.1,a));C.rotation.set(-.05*(f.speed||0),a+.16*Math.sin(time*1.9),0)}}
const GEAR={
 // He collects. The box he carries home every evening, one golden shoulder, and so many coins on his hat that nobody has seen his face.
 Greed(K,f,A){
  const B='#241a12',G='#d8a838';K.cuirass(B,G);K.sode(B,G,{w:.29,rows:6,only:1});K.tassets(B,G,{n:5,len:.3});f.hat.scale.set(1.24,.7,1.24);scarfless(f)
  K.cords('head',K.around(20,.375,.375,.125).map(p=>[...p,p[2]>.1?1:.55]),{len:.2,rows:5,geo:coin(.019),mat:K.glow(G,.4)})
  const box=K.put('spine003',new THREE.BoxGeometry(.36,.34,.22),K.mat('#4a2f18',{gap:.2}),[0,.0,-.29]);for(const x of [-.182,0,.182])K.put(0,new THREE.BoxGeometry(.022,.35,.23),K.glow(G,.5),[x,0,0],0,box);for(const y of [-.17,.17])K.put(0,new THREE.BoxGeometry(.37,.02,.23),K.glow(G,.5),[0,y,0],0,box);K.put(0,new THREE.BoxGeometry(.07,.09,.02),K.glow('#ffe39a',.8),[0,.03,-.115],0,box)
  for(const s of [1,-1])K.put('spine003',new THREE.BoxGeometry(.035,.32,.012),K.mat('#6b4a24',{gap:.3}),[s*.105,.03,.168],[0,0,s*.12])
  K.cords('hips',[[-.16,.02,.18],[-.13,.02,.2],[.14,.02,.2]],{len:.36,rows:9,geo:coin(.024),mat:K.glow(G,.45)})
  const t=often();f.haunt=(dt,fx)=>{if(f.speed>1)t(dt,3,()=>fx.burst(spot(f,.3,rnd(.8,1.1)),{count:1,color:G,speed:.6,up:.8,fall:5,life:.7,size:.08}))}
 },
 // One horn, a back full of arrows he never pulled out, and two swords.
 Wrath(K,f,A){
  const R='#7a1c17',I='#2a1513';K.cuirass(R,A);K.kabuto(R,A,'#c98b3c');K.menpo('#5e1512',A,{moustache:'#e6dcc0'});K.sode(R,A,{w:.27,rows:6,only:-1});K.tassets(R,A,{n:6,len:.32});scarfless(f)
  round(K,f,[[.075,.07,.12],[.14,.16,.14],[.17,.29,.12],[.13,.42,.08]],.028,K.glow('#eadfc8',.6));K.put(0,new THREE.CylinderGeometry(.017,.027,.07,8),K.glow('#eadfc8',.6),[-.09,.09,.12],[.25,0,.5],f.hat)
  const G=K.steady('spine003',[0,0,0]);for(const [i,[x,y,a,b]] of [[-.12,.06,.5,.5],[-.03,.17,.25,.15],[.07,.0,.55,-.25],[.13,.14,.3,-.5],[.0,-.1,.75,.1]].entries()){const g=new THREE.Group();g.position.set(x,y,-.13);g.rotation.set(a-.1,b,0);K.add(g,new THREE.CylinderGeometry(.008,.008,.5,5).rotateX(PI/2),K.mat('#a3865c',{gap:.2}),[0,0,-.25]);for(const r of [0,PI/2])K.add(g,new THREE.BoxGeometry(.07,.006,.12),K.glow(i%2?'#e8dcc2':'#ff8a5a',.5),[0,0,-.45],[0,0,r]);G.add(g)}
  for(const s of 'LR')many(K,'forearm'+s,new THREE.CylinderGeometry(.056,.056,.026,10,1,true).rotateZ(PI/2),K.mat('#d9ccae'),Array.from({length:6},(_,i)=>[[(s==='L'?1:-1)*(.03+.04*i),0,0]]))
  const second=f.sword.clone(true);second.scale.setScalar(.8);second.rotation.x=.06;f.second=K.put('handL',new THREE.BoxGeometry(.001,.001,.001),K.mat('#000'),[.085,-.03,0]);f.second.add(second)
  const t=often();f.haunt=(dt,fx)=>t(dt,5,()=>fx.burst(spot(f,rnd(.15,.5),rnd(.3,1.6)),{count:1,color:A,speed:.9,up:1.1,fall:-.4,life:.6,size:.06}))
 },
 // Your hat and your coat. His face is one of five.
 Envy(K,f,A){
  const W='#b9d4c6',face=new THREE.SphereGeometry(.1,14,10,0,PI,.6,1.95).scale(1,1.18,.72),M=K.glow(W,.5),D=new THREE.MeshBasicMaterial({color:'#040605'})
  const mask=(bone,at,r,s,cut)=>{const m=K.put(bone,face,M,at,r);m.scale.setScalar(s);for(const x of [1,-1])K.put(0,new THREE.BoxGeometry(.047,.024,.03),D,[x*.038,.014,.072],[0,x*.35,x*.28],m);K.put(0,new THREE.BoxGeometry(.05,.012,.03),D,[0,-.056,.066],0,m);for(let i=0;i<cut;i++)K.put(0,new THREE.BoxGeometry(.008,.05,.02),D,[.03-.012*i,.062-.03*i,.071],[0,0,.7*(i%2?-1:1)],m);return m}
  mask('head',[0,.085,.045],[0,0,0],1.22,4)
  // The others hang where he can reach them. One of them looks at whoever comes from behind.
  mask('head',[0,.09,-.085],[0,PI,0],1.1,2);mask('hips',[-.215,-.06,.06],[.1,-1.25,.12],.95,3);mask('hips',[-.13,-.1,-.17],[.1,PI+.6,-.1],.9,1);mask('spine003',[.02,.02,-.19],[-.1,PI,.3],1.05,3)
  K.strip('hips',[.12,.05,.16],.15,.72,'#5f8a74',{flare:1.5,a:.5});K.strip('hips',[.14,.05,-.12],.15,.66,'#4c7360',{flare:1.4,a:2.4});K.strip('spine003',[-.1,.12,-.17],.14,.95,'#6f9c86',{flare:1.7,a:.2})
  const t=often();f.haunt=(dt,fx)=>t(dt,7,()=>fx.burst(spot(f,rnd(.35,.7),rnd(.2,1.9)),{count:1,color:A,speed:.1,up:.1,fall:-.1,life:.6,size:.07}))
 },
 // Straw down to his knees, a pot lid for a hat, and a piece of iron nobody else can lift.
 Gluttony(K,f,A){
  const I='#5d4030';K.menpo('#54392c',A,{moustache:'#cfc3a0'});f.hat.scale.set(1.16,.92,1.16);scarfless(f)
  for(const [j,c] of ['#b79f66','#94803f','#cdb778'].entries())many(K,'spine003',new THREE.ConeGeometry(.02,.46,4).translate(0,-.23,0).rotateX(PI),K.mat(c,{gap:.45}),Array.from({length:42},(_,n)=>{const i=n*3+j,k=i%3,a=(i%42)/42*PI*2+.05*k;return [[Math.sin(a)*(.16+.05*k),.2-.12*k,Math.cos(a)*(.13+.05*k)-.01],[PI-.36-.07*(i%4),a,0],[1,.85+.12*(i%4),1]]}))
  K.put('neck',new THREE.TorusGeometry(.15,.034,6,20).rotateX(PI/2),K.mat('#8d7642',{gap:.3}),[0,-.03,0]);for(const y of [.06,.12])K.put('hips',new THREE.TorusGeometry(.2,.03,6,24).rotateX(PI/2).scale(1,1,.86),K.mat('#a98a52',{gap:.3}),[0,y,0],[.04,0,.05])
  for(const [x,z,s] of [[-.24,.02,1],[-.2,-.14,.8]]){const g=K.put('hips',bead(.085*s),K.mat('#a5552c',{gap:.2}),[x,-.12,z]);K.put(0,bead(.055*s),K.mat('#a5552c',{gap:.2}),[0,.115*s,0],0,g);K.put(0,new THREE.CylinderGeometry(.016,.02,.04,7),K.glow('#e6d2a0',.5),[0,.175*s,0],0,g)}
  for(const s of 'LR')K.put('shin'+s,new THREE.CylinderGeometry(.078,.062,.27,10,1,true),K.mat(I),[0,-.2,0])
  f.sword.scale.set(1.5,2.3,1.08);const d=often();f.haunt=(dt,fx)=>{if(f.speed>.3)d(dt,9,()=>fx.burst(spot(f,.3,.05),{count:1,color:'#8d7c62',speed:1,up:.7,fall:2,life:.6,size:.08}))}
 },
 // A monk who gave up. White cowl, beads, and the boards from the graves he was meant to look after.
 Sloth(K,f,A){
  const C='#c9c8b6',M='#7f9a4e';f.hat.material=K.mat(C,{gap:.25});f.hat.children[0].visible=false;f.hat.position.z=-.012;scarfless(f)
  {const P=[[0,.155],[.06,.145],[.115,.105],[.145,.045],[.152,-.02],[.15,-.09],[.185,-.15],[.235,-.205],[.27,-.265]].map(p=>new THREE.Vector2(...p));f.hat.geometry=new THREE.LatheGeometry(P,30,.68,PI*2-1.36);K.put(0,new THREE.LatheGeometry(P.slice(0,4),14,-.7,1.4),f.hat.material,[0,0,0],0,f.hat)}
  K.put('head',new THREE.CylinderGeometry(.137,.14,.085,20,1,true,-1.45,2.9),K.mat(C,{gap:.25}),[0,.03,.012]);K.put('head',new THREE.SphereGeometry(.122,14,10),K.mat('#14131a'),[0,.1,.015]);K.eyes('#cdbcf0',[0,.112,.138],.042,.05)
  K.cords('spine003',Array.from({length:9},(_,i)=>{const x=(i-4)*.034;return [x,.07-.012*Math.abs(i-4),.18,.5+.2*(4-Math.abs(i-4))]}),{len:.36,rows:7,geo:bead(.026),mat:K.mat('#6b5876',{gap:.3}),end:[bead(.034),K.glow('#cdbcf0',.7)]})
  const G=K.steady('spine003',[0,.04,-.2]),wood=K.mat('#a39c80',{gap:.18}),ink=K.glow('#17150f',1)
  for(const [i,[x,a,l]] of [[-.13,.24,1.28],[.0,.02,1.5],[.12,-.2,1.2]].entries()){const g=new THREE.Group();g.position.set(x,-.3,-.03*i);g.rotation.set(-.1,0,a);const s=new THREE.Shape();s.moveTo(-.05,0);s.lineTo(.05,0);for(const [u,v] of [[.05,l-.3],[.028,l-.27],[.05,l-.24],[.028,l-.21],[.05,l-.18],[.05,l-.1],[0,l],[-.05,l-.1],[-.05,l-.18],[-.028,l-.21],[-.05,l-.24],[-.028,l-.27],[-.05,l-.3]])s.lineTo(u,v);K.add(g,new THREE.ExtrudeGeometry(s,{depth:.014,bevelEnabled:false}),wood);for(let j=0;j<5;j++)for(const z of [-.004,.018])K.add(g,new THREE.BoxGeometry(.03+.018*((i+j)%3),.012,.004),ink,[0,l-.42-.1*j,z],[0,0,(j%3-1)*.35]);G.add(g)}
  many(K,'spine003',new THREE.DodecahedronGeometry(.024),K.mat(M,{gap:.5}),Array.from({length:22},(_,i)=>[[(i%2?1:-1)*rnd(.07,.2),rnd(.13,.19),rnd(-.12,.06)],[i,i*2,0],rnd(.6,1.3)]))
  const u=often();f.haunt=(dt,fx)=>u(dt,3,()=>fx.burst(spot(f,rnd(.2,.6),rnd(.5,1.7)),{count:1,color:M,speed:.1,up:.2,fall:-.12,life:1.8,size:.05}))
 },
 // Hair to the waist, half a white face, and her light on a bent pole over the shoulder.
 Lust(K,f,A){
  const W='#dfe3ec';f.hat.visible=false;K.sode(W,A,{w:.2,rows:4,only:1});K.put('head',new THREE.SphereGeometry(.137,18,12,0,6.3,0,1.75),K.mat('#15141a'),[0,.1,-.018]);scarfless(f)
  const half=K.put('head',new THREE.SphereGeometry(.128,16,12,0,PI*.52,.75,1.7),K.glow('#f3eff2',.7),[0,.09,.02]);K.put(0,new THREE.BoxGeometry(.04,.014,.02),K.glow('#14121a',1),[.05,.022,.122],[0,.3,.15],half);K.eyes('#9fd0ff',[-.0,.112,.128],.03,.1)[0].visible=false
  K.strip('head',[0,.15,-.17],.13,1.02,'#1a1a24',{flare:1.7,cols:5,rows:12,gap:.2,shape:.012});for(const s of [1,-1])K.strip('head',[s*.115,.12,.05],.04,.5,'#1a1a24',{flare:1.3,a:s*1.2,rows:8,gap:.2});K.put('head',bead(.036),K.glow('#a52f48',.5),[0,.15,-.145])
  const m=new THREE.Shape();m.absarc(0,0,.085,-PI*.98,-.02*PI,false);m.absarc(0,.027,.072,-.06*PI,-PI*.94,true);K.put('head',new THREE.ShapeGeometry(m,18),K.glow('#eaf4ff',.8),[0,.245,.125])
  const G=K.steady('spine003',[-.16,-.1,-.17]),pole=K.mat('#5a4a44',{gap:.2}),pts=[[0,-.25,0],[0,.45,-.04],[-.03,.86,.0],[-.09,1.02,.12],[-.14,1.0,.27]].map(p=>new V(...p));K.add(G,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.013,6),pole)
  const L=K.add(G,new THREE.SphereGeometry(.105,14,10).scale(1,1.3,1),K.glow('#ffb27a',.72),[-.14,.79,.27]);for(const y of [-.14,.14])K.add(G,new THREE.CylinderGeometry(.05,.05,.03,10),K.glow('#6a2a30',.8),[-.14,.79+y,.27]);f.lamp_=L
  const t=often();f.haunt=(dt,fx,time)=>t(dt,8,()=>{const a=time*1.1+rnd(0,6.28),r=rnd(.4,.8);fx.burst(new V(f.pos.x+Math.sin(a)*r,f.pos.y+rnd(.3,2),f.pos.z+Math.cos(a)*r),{count:1,color:'#e9f3ff',speed:.12,dir:new V(Math.cos(a),.1,-Math.sin(a)).multiplyScalar(9),up:0,fall:.35,life:1.2,size:.055})})
 },
 // White and gold, and a sun behind his head so that everybody has to look up.
 Pride(K,f,A){
  const W='#ece8dc',G='#f3c44a';K.cuirass(W,G);K.sode(W,G,{w:.27,rows:6});K.tassets(W,G,{n:7,len:.36});K.kabuto(W,'#c9a23a',G);K.menpo('#f2efe6','#ff5a48',{full:true});scarfless(f)
  for(const s of [1,-1])K.put(0,horn(.3,.05,.12),K.glow(G,.7),[s*.035,.05,.175],[0,s>0?0:PI,0],f.hat)
  const H=K.steady('spine003',[0,.42,-.2]);K.add(H,new THREE.CylinderGeometry(.012,.012,.6,6),K.glow('#8a6a2a',.4),[0,-.3,0]);K.add(H,new THREE.TorusGeometry(.3,.022,6,44),K.glow(G,.75));K.add(H,new THREE.TorusGeometry(.235,.007,5,36),K.glow(G,.6));for(let i=0;i<20;i++){const a=i/20*PI*2,l=i%2?.07:.13;K.add(H,new THREE.ConeGeometry(.014,l,4),K.glow(G,.7),[Math.sin(a)*(.32+l/2),Math.cos(a)*(.32+l/2),0],[0,0,-a])}
  const t=often();f.haunt=(dt,fx)=>t(dt,7,()=>fx.burst(spot(f,rnd(.3,.8),rnd(.6,2.3)),{count:1,color:G,speed:.08,up:.05,fall:-.1,life:.8,size:.055}))
 },
 // White, and no face in it: two blue lights, the swords of the ones before him on his back, and a cold fire that never goes out.
 Shogun(K,f,A){
  const W='#dbe4ec',L='#ffffff';K.gosoku(W,L,{w:.28,rows:6,len:.4});K.kabuto(W,L,'#cfe8ff');K.put('head',new THREE.SphereGeometry(.124,16,12),new THREE.MeshBasicMaterial({color:'#010206'}),[0,.085,.0]);K.eyes('#8fd0ff',[0,.105,.132],.05,.18);scarfless(f)
  for(const s of [1,-1])K.put(0,horn(.4,.05,.17),K.glow('#eaf6ff',.8),[s*.03,.05,.172],[0,s>0?0:PI,0],f.hat);K.put(0,new THREE.CylinderGeometry(.03,.03,.014,18).rotateX(PI/2),K.glow('#7cc0ff',.9),[0,.075,.18],0,f.hat)
  const G=K.steady('spine003',[0,-.12,-.21]),steel=K.glow('#f4faff',.6),wrap=K.mat('#a9b6c2',{gap:.3}),disk=K.glow('#cfe0ee',.6);for(let i=0;i<5;i++){const a=(i-2)*.42,g=new THREE.Group();g.rotation.set(-.12,0,-a);g.position.set(0,0,-.012*i);K.add(g,new THREE.BoxGeometry(.034,.92,.008),steel,[0,.62,0]);K.add(g,new THREE.CylinderGeometry(.045,.045,.014,10),disk,[0,.155,0]);K.add(g,new THREE.CylinderGeometry(.017,.017,.26,7),wrap,[0,.02,0]);G.add(g)}
  const F=mantle(f,K.steady('spine003',[0,0,0]),{fire:'cold'});f.haunt=(dt,fx,time)=>{F.update(dt,fx,1+.35*(f.lit_?.fire?1:0));shine(f,'#e6f0fa',.42+.06*Math.sin(time*9)+.05*Math.sin(time*23))}
 },
 // ---- those nobody sent. Nothing about them is strange: this is what men wore ----
 // Red from head to foot, two horns of gold as long as an arm, and his flag, so that everybody can see from far away who is coming.
 Crimson(K,f,A){
  const R='#c4281c',L='#ff6a4c',G='#ffc94a';K.gosoku(R,L,{w:.29,rows:6,len:.4});K.kabuto(R,L,G);K.menpo('#7d1612','#ffe2a8',{moustache:'#e9e2d0'});scarfless(f)
  for(const s of [1,-1])K.put(0,horn(.66,.062,.24),K.glow(G,.8),[s*.028,.05,.172],[0,s>0?0:PI,0],f.hat);K.put(0,new THREE.CylinderGeometry(.036,.036,.014,20).rotateX(PI/2),K.glow(G,.8),[0,.07,.18],0,f.hat)
  const w=flag(K,'#c42a1e','#ffd257','disc');f.haunt=(dt,fx,time)=>w(f,dt,time)
 },
 // Yellow lacquer and violet cord. Behind his head stand the blades of a sun.
 Rays(K,f,A){
  const G='#d99f1c',H='#ffd95e';K.gosoku(G,'#ffe27a',{w:.29,rows:6,len:.4});K.kabuto(G,'#ffe27a',H);K.menpo('#1b1712','#ffd257',{moustache:'#efe6cc'});scarfless(f)
  for(let i=-8;i<=8;i++){const l=.52-.016*Math.abs(i),s=new THREE.Shape();s.moveTo(-.008,.13);s.lineTo(-.02,l*.72);s.lineTo(0,l);s.lineTo(.02,l*.72);s.lineTo(.008,.13);K.put(0,new THREE.ShapeGeometry(s),K.glow(H,.72),[0,.03,-.07-.002*Math.abs(i)],[0,0,-i*.155],f.hat)}
  K.put(0,new THREE.CylinderGeometry(.055,.055,.014,24).rotateX(PI/2),K.glow(H,.8),[0,.1,.17],0,f.hat);for(const s of [1,-1])K.strip('spine003',[s*.07,.09,.19],.04,.46,'#7a4ab0',{flare:1.3,cols:2,rows:7,gap:.25})
 },
 // Black, one eye, and a moon on his brow that is longer on one side.
 Crescent(K,f,A){
  const B='#1a1d25',L='#8fa6d8',G='#ffd86a';K.gosoku(B,L,{w:.28,rows:6,len:.4});K.kabuto(B,L,G);const {lids}=K.menpo('#101216','#f3f6ff');scarfless(f)
  {const m=new THREE.Shape();m.absarc(0,0,.36,-PI*1.0,.04*PI,false);m.absarc(.012,.085,.318,-.02*PI,-PI*.94,true);K.put(0,new THREE.ShapeGeometry(m,40),K.glow(G,.85),[.02,.4,.172],[0,0,.16],f.hat)}
  lids[1].visible=false;K.put('head',new THREE.BoxGeometry(.062,.05,.02),new THREE.MeshBasicMaterial({color:'#020203'}),[-.05,.112,.136],[0,-.3,.1]);K.put('head',new THREE.TorusGeometry(.128,.007,5,30),K.mat('#d8d2c2'),[0,.118,.004],[PI/2-.25,.28,0])
  K.strip('hips',[-.17,.06,.05],.12,.6,'#2a3a66',{flare:1.5,a:1.3})
 },
 // Blue, a stag's antlers on an iron bowl, and beads as big as fists for the men he killed. He is not young.
 Antlers(K,f,A){
  const B='#2450a8',L='#9cc4ff',H=K.glow('#e2c596',.6);K.gosoku(B,L,{w:.29,rows:6,len:.4});K.kabuto('#262b36',L,'#c9a23a');K.menpo('#23262d','#cfe4ff',{moustache:'#efeadc'});scarfless(f)
  for(const s of [1,-1])for(const [p,r] of [[[[.09,.08,.05],[.19,.2,.0],[.27,.36,-.03],[.25,.54,.02],[.19,.66,.05]],.024],[[[.17,.17,.01],[.26,.21,.09],[.3,.3,.13]],.015],[[[.26,.33,-.02],[.37,.38,.03],[.43,.48,.05]],.015],[[[.26,.46,.0],[.35,.55,.0],[.38,.64,.02]],.012]])round(K,f,p.map(([x,y,z])=>[s*x,y,z]),r,H)
  many(K,'spine003',bead(.043),K.glow('#c98f3e',.42),Array.from({length:19},(_,i)=>{const a=i/19*PI*2;return [[.205*Math.cos(a),.015+.185*Math.cos(a)+(Math.sin(a)>0?.0:.02),.205*Math.sin(a)],[a,0,0],i%6?1:1.35]}))
 },
 // Green, a red devil's face, the horns of an ox, and white hair to his belt that was never his own.
 Mane(K,f,A){
  const P='#2f8a4c',L='#e4f5b0',W='#f4f2ea';K.gosoku(P,L,{w:.29,rows:6,len:.4});K.kabuto('#6b1a15',L,'#ffd257');K.menpo('#c42a1e','#fff0b0',{full:true,moustache:W});scarfless(f)
  for(const s of [1,-1]){round(K,f,[[s*.12,.05,.03],[s*.28,.06,.02],[s*.41,.17,.03],[s*.45,.36,.07]],.037,K.glow('#efe3c2',.6));K.put('head',new THREE.ConeGeometry(.013,.055,5),K.glow('#fff6dc',.8),[s*.045,.05,.142])}
  for(let i=0;i<11;i++){const a=PI+(i-5)*.41;K.strip('head',[Math.sin(a)*.142,.2-.02*Math.abs(i-5),Math.cos(a)*.142],.1,.98-.07*Math.abs(i-5),W,{flare:1.35,a,cols:2,rows:10,gap:.34,shape:.012})}
  many(K,'head',new THREE.ConeGeometry(.02,.2,4).translate(0,.1,0),K.mat(W,{gap:.5}),Array.from({length:26},(_,i)=>{const a=i*2.4,r=.03+.09*((i*.37)%1);return [[Math.sin(a)*r,.25-.3*r,Math.cos(a)*r-.02],[Math.cos(a)*1.5-.3,0,-Math.sin(a)*1.5],rnd(.7,1.2)]}))
 }
}
wear['set:Sent']=(K,f)=>GEAR[f.look_.from]?.(K,f,f.look_.accent)
export const look=(from,o={})=>isClan(from)?lookOf(from,o):({...LOOK[from],set:'Sent',from,weapon:'katana',size:1.08,lite:true,...o})
// ---- how he stands ----
// Four old schools of the road and your own three stances. Each has its own breath: haste, how many blows, how long he waits, how long he is tired, how hard he hits.
const STYLE={
 River:{},Mountain:{haste:.93,less:1,hold:1.2,tired:1.12,hits:1.1},Wind:{haste:1.08,more:1,hold:.75,hits:.88},Snake:{haste:1.02,hold:1.12},
 Sun:{haste:.98,less:1,hold:.85},Moon:{haste:.97,hold:1.35},Ox:{haste:.95,less:1,hold:.55,tired:1.15,hits:1.1}}
// The five have two each, and they are always the same two.
const OWN={Crimson:['Ox','Mountain'],Rays:['Sun','River'],Crescent:['Moon','Snake'],Antlers:['Mountain','Snake'],Mane:['Wind','Ox']}
const TINT={River:'#bfe3ff',Mountain:'#e8dcc0',Wind:'#c4f7dc',Snake:'#d9bcff',Sun:'#ffb45a',Moon:'#a9d0ff',Ox:'#ff9a6a'}
export const STYLES=Object.keys(STYLE)
const take=(e,name)=>{teach(e,name);if(e.second)e.school={...SCHOOLS[name],pair:true};e.style_=name}
// Before the first word is said: something of his own to stand in (bounty.js start).
const styles=e=>OWN[e.sent]||STYLES
export const ready=(e,force)=>{if(isClan(e.sent))return stand(e);take(e,force||pick(styles(e)));return e.school.clash}
// ---- the fire ----
// (Which colors: mantle.js FIRES. The Shogun's men burn cold.)
export const FIRE={tell:1.05,first:[4.5,7],every:[16,22],last:[5,.35],early:.18,bite:.34,burn:2,sharp:1.5}
const hold=(o={})=>S([-.34,-.26,.36],[.98,.03,.2],{drop:.15,turn:.12,lean:.06,len:.46,wide:.26,...o})
const kindle=[[0,hold({left:[-.18,-.2,.44]})],[.24,hold({left:[-.2,-.2,.44]})],[.86,hold({left:[.44,-.17,.5],turn:.02,lean:.0,drop:.17})],[1.05,S([-.46,-.44,.22],[-.62,-.5,.6],{drop:.2,turn:-.35,lean:.14,len:.56,wide:.28,left:[.44,-.44,.2]}),'out'],[1.3,S([-.46,-.44,.22],[-.62,-.46,.62],{drop:.2,turn:-.35,lean:.12,len:.56,wide:.28,left:[.44,-.46,.2]})]]
const keyed=(keys,o)=>({segments:[[keys.at(-1)[0],'Sword_Idle',0,keys.at(-1)[0]]],length:keys.at(-1)[0],keys,fade:.12,grip:1,sweep:null,...o})
// ---- one piece of what his master can do ----
// Isamu's men have no fire to throw: they beat their swords together, and then they run at you. Twice, and you dash the first and block the second.
const beat=k=>({*run(){
 const {e,fx}=k,W=(a,b,o)=>S(a,b,{wide:.42,len:.54,...o}),X=W([.05,-.3,.42],[.7,.6,.35],{drop:.32,lean:.42,left:[-.05,-.2,.46]}),O=W([-.55,-.1,.2],[-.4,.9,.2],{drop:.2,lean:.02,left:[.55,-.1,.2]})
 yield*k.come(6.6);yield*k.room(5);k.light(.5,.3)
 for(let i=0;i<2;i++){k.act([[0,O],[.2,O],[.32,X,'in'],[.5,X]],{grip:0});yield*k.wait(.32);const s=e.steelAt().at;sfx.play('clash',{at:e,volume:.8,rate:.9+.12*i});fx.burst(s,{count:40,color:'#ffb060',speed:6,up:1.4,life:.5,size:.11});fx.slash(s,.8,{length:1.8,width:.06,color:'#ffd9a8',life:.16});k.fight.shake=Math.max(k.fight.shake,.08);yield*k.wait(.2)}
 k.tint('#ff3326');k.soon(true,1.3);yield*k.blows(special.charge(.95,{run:9,stick:0,big:true}));k.tint(k.ink);yield*k.wait(.25)
 k.light(.6,.2);yield*k.blows(special.pass(1.05));yield*k.wait(.1)}})
// ---- what the five can do. Nothing of it is magic: it is what they are good at ----
const {cutA,cutB,over:down,thrust}=blows,flash=(k,n=1)=>{const {e,fx}=k,s=e.steelAt();for(let i=0;i<n;i++)fx.slash(s.at,i*1.57+.8,{length:2.4,width:.06,color:'#ffffff',life:.3});sfx.play('deflect',{at:e,volume:.5,rate:1.2})}
const KITS={
 // He crosses you like a horse. Twice you can meet him. The third time he does not come to be met.
 Crimson:k=>({*run(){yield*k.come(7);yield*k.room(5.2);k.light(.55,.25);yield*k.wait(.12);yield*k.blows(special.pass(1.1));yield*k.wait(.08);yield*k.blows(special.pass(.92));k.tint(RED);yield*k.blows(special.charge(1.02,{run:9,stick:0,big:true}));k.tint(k.ink)}}),
 // The blade straight up, still, and then every cut he knows, one after another, all the same length. The last one falls from the sun.
 Rays:k=>({*run(){yield*k.come(4.4);k.light(.6,.2);k.act([[0,PIC.raise0],[.4,PIC.raise1],[.75,PIC.raise1]]);yield*k.wait(.42);flash(k,2);yield*k.wait(.3);yield*k.blows([cutA(.6,{next:.3}),cutB(.5,{next:.3}),cutA(.5,{next:.3}),cutB(.5,{next:.28}),cutA(.48,{next:.42}),down(.95,{red:true,big:true})])}}),
 // Two moons along the ground, and he comes behind the second one.
 Crescent:k=>({*run(){yield*k.come(7.5);yield*k.room(6.4);k.light(.45,.4);yield*k.wait(.15);yield*k.blows(special.waves(1.12,.9));yield*k.wait(.12);k.tint(RED);yield*k.blows(special.charge(1.05,{stick:0,big:true}));k.tint(k.ink)}}),
 // The point, and the point, and the point. Then his whole weight behind it.
 Antlers:k=>({*run(){yield*k.come(4.2);k.light(.6,.2);const p=o=>({red:false,parry:true,reach:3.9,...o});yield*k.blows([thrust(.78,p({next:.36})),thrust(.6,p({next:.34})),thrust(.6,p({next:.55}))]);k.tint(RED);yield*k.blows([thrust(1.05,{red:true,big:true,reach:4.8})]);k.tint(k.ink)}}),
 // Up with everything he has, down, round once with the blade out, and up again.
 Mane:k=>({*run(){yield*k.room(4.6);k.light(.6,.2);yield*k.wait(.1);yield*k.blows(special.leap({low:.62,air:.8,up:4,stick:0}));yield*k.wait(.1);yield*k.blows(special.ring(1.12));yield*k.wait(.1);yield*k.blows(special.leap({low:.5,air:.75,up:5,stick:0}))}})}
const MASTER={Shogun:'First'}
// ---- what he says when he sees you ----
// Nobody says a thing twice before everything else was said (Jonathan: "its only some samurai lines that go on and on. gets tideous"). A line that has
// no recording yet is not there at all. Ren's men wear your face, and they talk with your voice.
const SAYS={
 Greed:['elite','bounty_1','bounty_2','sam_greed_1','sam_greed_2','sam_greed_3'],Wrath:['soldier','sam_wrath_1','sam_wrath_2','sam_wrath_3'],Envy:['you','sam_envy_1','sam_envy_2','sam_envy_3'],
 Gluttony:['soldier','sam_gluttony_1','sam_gluttony_2','sam_gluttony_3'],Sloth:['elder','sam_sloth_1','sam_sloth_2','sam_sloth_3'],Lust:['elite','sam_lust_1','sam_lust_2','sam_lust_3'],
 Pride:['masanori','sam_pride_1','sam_pride_2','sam_pride_3'],Shogun:['shogun','sam_shogun_1','sam_shogun_2','sam_shogun_3','sam_shogun_4'],
 Crimson:['soldier','sam_crimson_1','sam_crimson_2'],Rays:['elite','sam_rays_1','sam_rays_2'],Crescent:['masanori','sam_crescent_1','sam_crescent_2'],Antlers:['elder','sam_antlers_1','sam_antlers_2'],Mane:['soldier','sam_mane_1','sam_mane_2'],
 // The four clans (clanduel.js).
 Crow:['elder','sam_crow_1','sam_crow_2'],Ox:['soldier','sam_ox_1','sam_ox_2'],Fox:['elite','sam_fox_1','sam_fox_2'],Eel:['masanori','sam_eel_1','sam_eel_2']}
// One you have cut before says it in the voice he had.
const AGAIN={elite:['sam_back_1','sam_back_2'],soldier:['sam_back_3','sam_back_4'],masanori:['sam_back_5'],elder:['sam_back_6']}
export const greeting=e=>{
 const [role,...own]=SAYS[e.sent]||SAYS.Greed,said=state.said||={},ok=l=>(l||[]).filter(i=>files.has(i)),first=l=>{const q=l.filter(i=>said[i]===undefined);return q.length?pick(q):[...l].sort((a,b)=>said[a]-said[b])[0]}
 const again=e.back_?ok(AGAIN[role]).filter(i=>said[i]===undefined):[],id=first(again.length?again:ok(own))||first(ok(['bounty_1','bounty_2','bounty_3']));if(id)said[id]=state.played||0;return id}
// And two more times, in the voice he greeted you with (Jonathan: "the samurais dont say lines either"): when 'mid', in the middle of the fight, and 'last', on
// his knees. Once all of these have been heard, he keeps his mouth shut more often than not.
export const remark=(e,when)=>{
 const role=(SAYS[e.sent]||SAYS.Greed)[0],said=state.said||={},l=[1,2].map(i=>'sam_'+when+'_'+role+'_'+i).filter(i=>files.has(i)),q=l.filter(i=>said[i]===undefined)
 const id=q.length?pick(q):l.length&&Math.random()<.4?[...l].sort((a,b)=>said[a]-said[b])[0]:null;if(id)said[id]=state.played||0;return id}
// ---- everything that makes him one of them, on top of an ordinary duel (bounty.js stand) ----
// l: his level (0..9). base: his breath, which every stance bends a little (tempo.js retune).
export function arm(e,fight,l,base){
 const P=fight.player,fx=fight.effects,from=e.sent,land=fight.land_,hot=FIRES[from==='Shogun'?'cold':'hot'],kind=from==='Shogun'?'cold':'hot',far=()=>Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z)
 const breathe=()=>{const o=STYLE[e.style_]||{},s=base.strings.map(n=>Math.max(1,n+(o.more||0)-(o.less||0)));e.retune({haste:base.haste*(o.haste||1),strings:s,tired:base.tired*(o.tired||1),hold:base.hold.map(h=>h*(o.hold||1))})}
 const damage=e.damage;e.damage=b=>damage.call(e,b)*(STYLE[e.style_]?.hits||1)
 signature(e,MASTER[from]||from,fight,{small:true,soft:.45,first:[5-.35*l,7-.5*l],gap:[11-.3*l,15-.4*l],quiet:true,make:from==='Wrath'?beat:KITS[from]})
 breathe()
 let clock=0,swapAt=rnd(9,13),third=e.phase_||1,glow=0,tint='#fff',lit=0,next=rnd(...FIRE.first)*(1-.07*l)+(Math.random()<.5?6-.35*l:0),tell=null,flare=0
 // Another stance: the blade goes once across him and stands up again somewhere else, and for a moment its color runs along the steel.
 const swap=to=>{
  const was=POSE[e.school?.side];take(e,to||pick(styles(e).filter(n=>n!==e.style_)));breathe();tint=TINT[e.style_];glow=.75;swapAt=clock+rnd(11,17)
  const now=POSE[e.school.side],mid=S([-.12,-.3,.5],[.9,.12,.42],{drop:.13,turn:.14,len:.3,wide:.24}),up=S([-.12,.02,.44],[-.1,1,.05],{drop:.09,turn:0,len:.3,wide:.2}),two=q=>e.second&&!q.left?{...q,left:[-q.hand[0],q.hand[1],q.hand[2]]}:q
  e.play(keyed([[0,two(was||mid)],[.2,two(mid),'out'],[.4,two(up),'io'],[.66,two(now),'io'],[.74,two(now)]],{grip:e.second?0:1,pair:!!e.second}));sfx.play('swing_light',{at:e,volume:.5,rate:.8});e.wait=.05}
 const out=()=>{if(!lit&&!tell)return;const was=lit>0;lit=0;tell=null;next=Math.max(next,clock+rnd(...FIRE.every));if(land)land.torch_=null;sfx.burn(0);e.trail.mesh.material.color.set(e.rank.look.trail);if(was&&!e.hid)try{const s=e.steelAt();fx.burst(s.at,{count:16,color:'#7a716a',speed:.8,up:1.4,fall:-1.1,life:.9,size:.13})}catch{}}
 // His free hand runs along the steel and the fire follows it. Cut him in that moment and there is no fire.
 e.ignite=()=>{const m=keyed(kindle,{grip:0});tell={m,t:0};e.pattern=null;e.stand_=null;e.play(m);e.wait=.1;sfx.play('swing_heavy',{at:e,volume:.35,rate:.6})}
 e.stance=swap;e.fire_=()=>lit;e.douse=out
 e.trick_=()=>!!tell
 const choose=e.choose.bind(e)
 e.choose=(p,f)=>{
  if(!e.sig_&&!(P.hidden>0)&&!P.dead){
   const ph=e.phase_||1
   if(ph!==third||clock>swapAt&&Math.random()<.5){third=ph;return swap()}
   if(!lit&&clock>next&&(far()>2.9||clock>next+4))return e.ignite()}
  choose(p,f)}
 const stun=e.stun;e.stun=(t,long)=>{if(long||t>=2.2)out();return stun.call(e,t,long)}
 // Steel on steel: too early and the fire still finds you, exactly right and it loses some of itself.
 const met=e.onMeet;e.onMeet=c=>{met?.(c);if(!lit)return;const at=fight.chest(P);if(c.perfect===false){P.hp=Math.max(.3,P.hp-FIRE.early);fx.burst(at,{count:26,color:hot.light,speed:3.4,up:1.2,fall:-.6,life:.5,size:.14})}else if(c.sharp!==false){lit=Math.max(.05,lit-FIRE.sharp);fx.burst(at,{count:34,color:hot.sparks[1],speed:6,up:1,life:.5,size:.11})}}
 const landed=e.landed;e.landed=()=>{landed?.();if(lit&&!P.dead)alight(P,FIRE.burn,FIRE.bite*(.8+.045*l)/FIRE.burn,hot)}
 const update=e.update.bind(e),remove=e.remove.bind(e);e.remove=()=>{out();bladeLight(e,null,1,null);remove()}
 e.update=(dt,...a)=>{
  update(dt,...a);if(e.dead!==undefined||e.kneels||e.dying_||P.dead||e.away_||e.held_by||!e.aware){out();if(e.lit_)bladeLight(e,null,dt,null);return}
  clock+=dt;glow=Math.max(0,glow-dt)
  if(tell){tell.t=e.t;if(e.move!==tell.m){const done=tell.t>FIRE.tell-.1;tell=null;if(!done){next=clock+rnd(9,13);sfx.burn(0)}}
   else if(e.t>=.9&&!lit){lit=FIRE.last[0]+FIRE.last[1]*l;flare=1;next=clock+lit+rnd(...FIRE.every);sfx.play('boss_charge',{at:e,volume:.4,rate:1.25});const s=e.steelAt();for(const k of [-.35,0,.35])fx.burst(s.at.clone().addScaledVector(s.dir,k),{count:22,color:hot.steel,speed:3.2,up:2.6,fall:-1,life:.6,size:.15})}}
  if(lit){lit-=dt;flare*=Math.exp(-dt*3);if(lit<=0){lit=0;out()}}
  const k=tell&&!lit?Math.max(0,Math.min(1,(e.t-.24)/.62)):1,fire=lit>0||tell&&k>.02
  bladeLight(e,fire?{color:hot.steel,power:Math.min(1,lit&&!tell?.72+.28*flare+(lit<.8?-.5*(1-lit/.8):0):1),fire:kind,upto:k}:glow>0?{color:tint,power:Math.min(1,glow*2.2)}:null,dt,fx)
  if(fire){const s=e.steelAt(),at=s.at.clone().addScaledVector(s.dir,.1);if(land)land.torch_={p:at.setY(at.y-.25).addScaledVector(at.clone().sub(e.pos).setY(0).normalize(),.55),color:hot.light,k:.42};sfx.burn((tell?.2*k:.34)*Math.max(.25,1-far()/16))
   if(lit){if(!e.sig_)e.trail.mesh.material.color.set(hot.light);fx.flame(s.at.clone().addScaledVector(s.dir,rnd(-.3,.42)),dt,{color:hot.flame[0],core:hot.flame[1],size:.4+.3*flare,rate:12+20*flare})}}}
 return e}
// ---- you, on fire ----
let on=null
export const alight=(P,t,rate,hot=FIRES.hot)=>{on={P,t,hot,rate:Math.max(rate,on?.rate||0)}}
export const burning=()=>on?.t||0
export function flames(land){
 const {fight,effects:fx,player:P}=land;fight.land_=LAND=land;let loud=false
 land.systems.push(dt=>{
  // The light of a man who is gone goes with him.
  {const o=land.torch_?.own;if(o&&(o.dead!==undefined||o.hid||!fight.enemies.includes(o)))land.torch_=null}
  if(!on){if(loud){loud=false;sfx.burn(0)}return}
  if(P.dead||land.busy||land.staged||fight.truce){on=null;return}
  // Quick feet put it out.
  if(P.dashing>0||P.dashedAt<.12){on=null;fx.burst(fight.chest(P),{count:18,color:'#8a817a',speed:1.4,up:1,fall:-.8,life:.7,size:.13});return}
  on.t-=dt;P.hp=Math.max(Math.min(P.hp,.35),P.hp-on.rate*dt);loud=true
  const a=rnd(0,6.283),at=P.pos.clone();at.x+=Math.sin(a)*.2;at.z+=Math.cos(a)*.2;at.y+=rnd(.5,1.5);fx.flame(at,dt,{color:on.hot.flame[0],core:on.hot.flame[1],size:.42,rate:30*Math.min(1,on.t*1.5)});if(on.t<=0)on=null})
}
