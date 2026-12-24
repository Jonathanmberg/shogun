// The man at the end of a mission: a fight of his own, not one more soldier (Jonathan, 2026-12-24: "make it harder. its so easy now, like the boss
// died with only 1 q attack"). He comes to you, he says what he has to say, the two of you draw, and then it is a duel like every other: he blocks, he
// answers, he has a great attack of his own, and he ends in the red. The further you are, the more of all that he has.
import * as THREE from 'three'
import {state} from './state.js'
import {glyphs} from './ascii.js'
import {blows} from './enemy.js'
import {SCHOOLS,teach} from './schools.js'
import {lone} from './lone.js'
import {signature,PIC,front} from './signature.js'
import {special,RED} from './heaven.js'
import {firewall} from './bigfx.js'
import {CUT} from './schools.js'
import * as sfx from './sfx.js'
const {cutA,cutB,over,thrust}=blows,V=THREE.Vector3,rnd=(a,b)=>a+(b-a)*Math.random()
const strings=k=>[[cutA(.52*k,{next:.24}),cutB(.46*k)],[cutB(.54*k,{next:.7}),cutA(.46*k,{next:.24}),cutB(.48*k,{big:true})],[cutA(.5*k,{next:.22}),over(.76*k,{red:true,big:true})],[thrust(.72*k,{red:false,parry:true,reach:3.6})],[over(.8*k,{red:true,big:true})]]
// s: the mission (tales.js). e: his man, already spawned. o:
//  name, title, sign   who he is · at {x,z}: the middle of his ground · hp: at the very beginning · school
//  before()            called while nobody sees it, right before the film · axis [x,z]: the line the two of you stand on, him at its far end
//  lines ['Name: …']   said once, filmed (stare.js) · waits: he stays where he is · take, cost: the clash · way: his last fall · kit: more for lone()
export async function chief(s,e,o={}){
 const {land,fight,hud,P}=s,n=Math.min(9,state.sins),k=1-.012*n,school=o.school||'Mountain'
 e.name=o.name||e.name;e.rank={...e.rank,name:e.name,captain:false,calls:false,skilled:true,armored:true,rest:[.6,1.2],patterns:o.patterns?.(k)||strings(k)}
 e.hp=e.max=Math.round((o.hp||24)*(1+.17*n));e.blind_=true;e.noCounter=true;e.chief_=true
 // No finishing blow ends him before he is nearly done (fight.js tough).
 e.worn_=.15;teach(e,school);land.lastcut?.arm(e,{quick:true,...(o.way&&{way:o.way})})
 let t=0,late=0;if(o.waits)e.fixed=true
 e.patrol=function(dt){if(this.move)return this.tick(dt);const d=P.pos.clone().sub(this.pos).setY(0),l=d.length();this.locomote(dt,{dir:l>.1?d.clone().normalize():this.dir,speed:l>6.8&&!o.waits?1.7:0,run:0,sneak:0},Math.atan2(d.x,d.z),.2)}
 // He waits for the end of your swing, but not for the end of all of them.
 await s.until(dt=>{if(e.dead!==undefined)return true;const now=((t+=dt)>(o.patience||12)||e.pos.distanceTo(P.pos)<(o.near||8.4))&&!land.lastcut?.on;late=now?late+dt:0;return now&&(!P.move||late>1.1)})
 if(e.dead!==undefined)return
 P.stop?.(.12)
 // axis: the two of you stand along this line (a ship is long and narrow, and the lens needs room beside it).
 o.before?.()
 if(o.axis)for(const [q,k] of [[P,-1],[e,1]]){q.pos.set(o.at.x+o.axis[0]*3.2*k,0,o.at.z+o.axis[1]*3.2*k);q.pos.y=s.height(q.pos.x,q.pos.z);q.sure=null;q.lift=0;for(const c of q.cloths)c.first=true}
 // Said once. When he has killed you he does not say it again: then you only see who he is, with his letters beside him.
 const film={at:o.at,gap:6.4,name:e.name,title:o.title,sign:o.sign,far:o.far||1},filmed=await s.race(o.lines?.length&&!s.again?land.stare.talk(e,o.lines,film):land.stare.show(e,{...film,seconds:s.again?1.4:2.2}))
 let gone=false;const go=()=>{if(gone||!s.open||e.dead!==undefined)return;gone=true
  delete e.patrol;if(e.move)e.stop(.15);e.draw(true);e.fixed=e.blind_=false;e.aware=e.awareSeen_=e.engaged_=e.keen_=true;e.alarm=1;e.wait=.5
  // Before the first of the seven he fights the way Greed does. After that he keeps up with them.
  lone(e,fight,{school,n,lines:o.mid,hard:Math.min(1,.05+.12*n),haste:1.04+.028*n,strings:n<1?[1,2]:n<4?[2,3]:[3,3],tired:.88-.03*n,hold:[Math.max(.25,.5-.03*n),Math.max(.6,1.1-.06*n)],rows:n<1?3:2,turns:n<1?1:Math.min(9,2+n),bite:Math.max(.34,.5-.02*n),
   segs:n<3?3:4,allow:3,hurt:n<1?[.58,.86]:[.7+.05*n,1+.06*n],first:[5,7],gap:[Math.max(8,11-.4*n),Math.max(11,15-.5*n)],every:3,arts:[()=>special.pass(1),()=>special.leap(),()=>special.flurry(3)],...o.kit})
  if(o.sin)signature(e,o.sin,fight,{small:true,soft:.5,first:[4.5,6.5],gap:[Math.max(8,11-.4*n),Math.max(11,15-.5*n)]});hud.boss(e)}
 const tries=()=>land.bounty.clash(e,{guard:o.guard||SCHOOLS[school]?.clash,one:SCHOOLS[school]?.one,at:filmed?null:o.at,cut:true,gap:6.4,take:o.take??.25,cost:o.cost??(n<1?.25:.35),done:go})
 // (Without room for it he simply comes: clash() calls go by itself then.)
 tries()
 s.off(()=>{if(hud.foe===e)hud.boss(null)})
 await s.until(()=>e.dead!==undefined);await s.wait(1.2)}
// ---------------- great attacks for them (signature.js) ----------------
// He lifts his blade, and an army shoots. It comes out of the dark, flight after flight (block). Behind the last one he comes himself (dash).
export const VOLLEY=(color='#e8dcc0')=>k=>{
 const {e,fx,fight,box,P}=k,N=18,M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Z=new V(0,0,1),one=new V(1,1,1),p_=new V();let nf=0
 const flights=[0,1,2,3].map(()=>{const m=new THREE.InstancedMesh(new THREE.BoxGeometry(.035,.035,.95),new THREE.MeshBasicMaterial({color}),N);m.frustumCulled=false;m.visible=false;box.add(m);return {m,o:Array.from({length:N},()=>new V(rnd(-1.6,1.6),rnd(-.8,.8),rnd(-1.6,1.6)))}})
 return {
  *run(n){
   yield*k.room(5.5);k.light(.45,.3);k.act([[0,PIC.drag],[.4,PIC.aloft],[2.2,PIC.aloft]]);sfx.play('sword_draw',{at:e,volume:.8});yield*k.wait(.8,dt=>k.gather(dt,color,.6,1.6))
   for(let i=0;i<[3,4,5][n-1];i++){
    const a=k.angle()+[0,.6,-.6,.3,-.3][i%5],p=new V(P.pos.x+Math.sin(a)*15,P.pos.y+1.5,P.pos.z+Math.cos(a)*15),q=flights[nf++%4]
    sfx.play('swish',{at:{pos:p},volume:.9,rate:.7});k.soon(false,14.2/17);q.m.visible=true
    k.throwAt(p,17,{k:.55,front:.6,wide:1.5,life:1.3,draw(dt,s){Q.setFromUnitVectors(Z,p_.copy(s.v).normalize());for(let j=0;j<N;j++){M.compose(p_.copy(q.o[j]).applyQuaternion(Q).add(s.p).setY(P.pos.y+1.15+q.o[j].y+Math.max(0,.5-s.t)*3),Q,one);q.m.setMatrixAt(j,M)}q.m.instanceMatrix.needsUpdate=true},met(){q.m.visible=false;this.gone=true;fx.burst(k.chest(),{count:30,color,speed:6,up:1.5,fall:6,life:.6,size:.1});sfx.play('clash',{at:P,volume:.5})},hit(){q.m.visible=false;this.gone=true;sfx.play('stab_in',{at:P,volume:.7})},off(){q.m.visible=false}})
    yield*k.wait([.72,.62,.54][n-1])}
   yield*k.wait(.35);k.light(.35,.4);k.tint(RED);k.act([[0,PIC.sink],[.5,PIC.pull,'out'],[1.2,PIC.pull]]);k.soon(true,1.2);yield*k.wait(.45,dt=>k.gather(dt,RED,.8,1.6))
   yield*k.blows(special.charge(.8,{run:9,stick:0,big:true}));yield*k.wait(.1)},
  clear(){for(const q of flights)q.m.visible=false}}}
// The master of a ship that burns: he throws it at you piece by piece (block), and then he strikes the boards, and the fire itself comes (dash).
export const PYRE=()=>k=>{
 const {e,fx,fight,box,P}=k,W=firewall(),mat=glyphs(new THREE.MeshStandardMaterial({color:'#7a4a2c',emissive:'#7a2408',roughness:1}),{cell:[.06,.1],space:'rest',gap:.18}),wood=[0,1,2].map(()=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.24,.2,1.7),mat);m.visible=false;m.frustumCulled=false;box.add(m);return m});box.add(W.m);W.m.visible=false;let nw=0
 return {
  *run(n){
   yield*k.come(6.6);yield*k.room(4.6);k.light(.4,.35)
   for(let i=0;i<[2,3,3][n-1];i++){
    const t=i?.52:.78;k.soon(false,t+(k.far()-1.4)/13);if(!i)k.act([[0,PIC.drag],[.42,PIC.heave,'in'],[.6,PIC.heave]]);if(!i)yield*k.wait(t-.4,dt=>{if(Math.random()<dt*40)fx.burst(front(e,1,.2),{count:2,color:'#ff9a4c',speed:1.4,up:2,fall:-.6,life:.6,size:.1})})
    k.swing(CUT[['rise','flatL','kesa'][i%3]]({wide:.42,len:.6}),i?t:.4);yield*k.wait(i?t:.4)
    const m=wood[nw++%3],from=front(e,1.1,1.2);m.visible=true;sfx.play('swing_heavy',{at:e,volume:.8});sfx.play('wood',{at:e,volume:.6,rate:.7})
    k.throwAt(from,13,{k:.75,front:.55,wide:1.4,life:1.15,draw(dt,s){m.position.set(s.p.x,P.pos.y+1.15,s.p.z);m.rotation.set(s.t*9,Math.atan2(s.v.x,s.v.z)+s.t*7,0);for(let j=0;j<2;j++)if(Math.random()<dt*80)fx.burst(m.position.clone().add(new V(rnd(-.4,.4),rnd(-.2,.3),rnd(-.4,.4))),{count:1,color:j?'#ff7a2a':'#ffd08a',speed:.7,up:1.6,fall:-1,life:.5,size:.14})},met(){m.visible=false;this.gone=true;sfx.play('wood',{at:P,volume:.9,rate:.8});fx.burst(k.chest(),{count:44,color:'#ff9a4c',speed:7,up:2,fall:4,life:.7,size:.12})},hit(){m.visible=false;this.gone=true;fx.burst(k.chest(),{count:30,color:'#ff6a2a',speed:4,up:2})},off(){m.visible=false}})
    yield*k.wait([.62,.54,.48][n-1])}
   for(let j=0;j<(n>2?2:1);j++){
    k.light(.3,.5);k.tint(RED);k.act([[0,PIC.drag],[.5,PIC.aloft,'out'],[.8,PIC.aloft],[.98,PIC.sink,'in'],[1.5,PIC.sink]]);k.soon(true,.98+(k.far()-1.6)/10.5);yield*k.wait(.98,dt=>k.gather(dt,RED,.7,1.5))
    const d=k.to(),p=e.pos.clone().addScaledVector(d,1.3);W.m.visible=true;W.u.rise.value=0;sfx.play('boss_wave',{at:e,rate:.72,volume:1});sfx.play('slam',{at:e,volume:.7});fight.shake=.24;fx.burst(p.clone().setY(p.y+.3),{count:70,color:'#ff7a2a',speed:6,up:5,fall:4,life:.8,size:.15})
    k.shoot({p,v:d.multiplyScalar(10.5),red:true,big:true,k:.85,wide:3.1,front:.5,life:1.2,draw(dt,s){const m=W.m;m.position.set(s.p.x,k.H(s.p.x,s.p.z)-.05,s.p.z);m.rotation.y=Math.atan2(s.v.x,s.v.z);W.u.now.value+=dt;W.u.rise.value+=((s.t>s.life-.3?0:1)-W.u.rise.value)*Math.min(1,dt*9);for(let j=0;j<3;j++){const a=rnd(-2.9,2.9);fx.burst(new V(s.p.x+Math.cos(m.rotation.y)*a,s.p.y+rnd(.1,2.8),s.p.z-Math.sin(m.rotation.y)*a),{count:1,color:j?'#ff5a1c':'#ffd08a',speed:.8,up:2.6,fall:-1.4,life:.7,size:.16})}},off(){W.m.visible=false}})
    yield*k.wait(.95)}},
  clear(){W.m.visible=false;for(const m of wood)m.visible=false}}}
