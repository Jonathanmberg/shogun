// A samurai of one of the four clans who comes after you on the road (Jonathan, 2026-12-24: "or even one samurai from one of the clans trying to get you.
// so you cant spam to win which can be boring. for the samurai that has this. 2 slashes and on the third its dead").
// He fights by the rules of the ring (circle.js), like the Headsman, only three cuts long. The hoop on his back is that ring: every cut of yours breaks a third
// of it off, and the last third stands over his head until he comes apart.
// Now and then he takes the place of an ordinary hunter (bounty.js come): hunts() says when. A clan that is sworn to you sends nobody.
import * as THREE from 'three'
import {state} from './state.js'
import {wear} from './regalia.js'
import {CLANS,LOOK,feather} from './clanmen.js'
import {POSE} from './stances.js'
import {S,teach} from './schools.js'
import {circle} from './circle.js'
import {name as key} from './keys.js'
import {melt} from './lone.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,Q=THREE.Quaternion,PI=Math.PI,rnd=(a,b)=>a+(b-a)*Math.random(),pick=a=>a[Math.floor(Math.random()*a.length)]
export const HUNT={sins:1,first:.6,chance:.27,told:2}
const IDS=Object.keys(CLANS)
export const isClan=from=>!!CLANS[from]
export const wordOf=from=>'The '+CLANS[from].name+' want you dead'
// Whose turn is it on the road? A clan's: from the first dead Sin on, never two of them in a row, and the clans whose banners you cut down come first.
export function hunts(land){
 const F=state.flags,C=land.clans;if(!C||(state.sins||0)<HUNT.sins||F.ringLast!==undefined&&F.ringLast===(F.bounties||0))return null
 const open=IDS.filter(id=>!C.sworn(id)),angry=open.filter(id=>C.C(id).n>0);if(!open.length)return null
 if(Math.random()>=(F.ringed?HUNT.chance:HUNT.first+(angry.length?.25:0)))return null
 const l=angry.length?angry:open,fresh=l.filter(id=>!F['ring:'+id]);return pick(fresh.length?fresh:l)}
// ---------------- how they fight ----------------
// Crow: many quick ones. Ox: few, and each of them comes from the sky. Fox: his hands go up, and then it comes from below. Eel: the point, at your belly.
const FIGHT={
 Crow:{school:'Wind',haste:1.07,hold:[.45,.85],hurt:[.85,1.15],sets:[['hx','xh','hh'],['hhx','xhh','hxh'],['xhxh','hhxh','hxhh']],need:[2,3,3],fake:0},
 Ox:{school:'Mountain',haste:.94,hold:[.7,1.15],hurt:[1.1,1.5],sets:[['h','m','x'],['mx','hm','xm'],['mhx','xmx','hmh']],need:[2,2,3],fake:0},
 Fox:{school:'Snake',haste:1.02,hold:[.6,1.05],hurt:[.9,1.25],sets:[['h','x','hx'],['xh','hx','xx'],['xhx','hxh','xxh']],need:[2,2,3],fake:.62},
 Eel:{school:'River',haste:1,hold:[.55,1],hurt:[.95,1.3],sets:[['x','p','hx'],['xp','hp','px'],['pxh','hxp','xhp']],need:[2,3,3],fake:.2}}
const UP=[1.35,1.15,1]
// Before the first cut: the sword back over his head, the other hand out toward you. Look at it well.
Object.assign(POSE,{ringclash:S([-.24,.4,-.02],[.16,.34,-.93],{turn:-.52,lean:-.05,drop:.19,len:.68,lead:'L',left:[.32,-.22,.56]})})
export const stand=e=>{teach(e,FIGHT[e.sent].school);e.style_=FIGHT[e.sent].school;return 'ringclash'}
// ---------------- the hoop ----------------
const R=.5,ARC=PI*2/3-.17,AT=[-PI/6,PI*7/6,PI/2],SHED={Crow:['#3c4459','#8fa0c4'],Ox:['#69727c','#ff9a5c'],Fox:['#f6efe2','#ff4a34'],Eel:['#1c3a3e','#9ff4f4']}
const at_=(a,r=R)=>[Math.cos(a)*r,Math.sin(a)*r,0],rod=(p,q,r)=>{const a=new V(...p),b=new V(...q),d=b.clone().sub(a),l=d.length(),g=new THREE.CylinderGeometry(r,r,l,5);g.applyQuaternion(new Q().setFromUnitVectors(new V(0,1,0),d.normalize()));const m=a.add(b).multiplyScalar(.5);return g.translate(m.x,m.y,m.z)}
// One third of it, in the middle of the ring's own room. dark: wood and iron, lit: what can be seen from far away.
const third=(id,mid)=>{
 const a0=mid-ARC/2,dark=[],lit=[],on=n=>Array.from({length:n},(_,i)=>a0+ARC*(i+.5)/n),T=(r,t,z=0)=>new THREE.TorusGeometry(r,t,7,26,ARC).rotateZ(a0).translate(0,0,z)
 dark.push(T(R,id==='Ox'?.036:.026));for(const z of [1,-1])lit.push(T(R,.0085,z*(id==='Ox'?.036:.027)))
 for(const e of [a0,a0+ARC])dark.push(new THREE.CylinderGeometry(.036,.036,.07,8).rotateZ(e).translate(...at_(e)))
 if(id==='Crow')on(10).forEach((a,i)=>{const l=[.34,.24,.3,.2][i%4];(i%3===1?lit:dark).push(feather(l,.05).rotateZ(a+PI/2+(i%2?.16:-.1)).translate(...at_(a,R+.01)))})
 if(id==='Ox'){on(4).forEach((a,i)=>dark.push(new THREE.ConeGeometry(.036,.2,5).rotateZ(a-PI/2).translate(...at_(a,R+.11))));on(3).forEach(a=>lit.push(new THREE.BoxGeometry(.05,.05,.03).rotateZ(a).translate(...at_(a).slice(0,2),.03)))
  // The chain hangs from it link by link.
  for(const [k,n] of [[a0+.12,4],[a0+ARC-.12,3]]){const [x,y]=at_(k);for(let i=0;i<n;i++)dark.push(new THREE.TorusGeometry(.03,.009,5,8).rotateY(i%2?PI/2:0).translate(x,y-.05-.05*i,-.03))}}
 if(id==='Fox')on(4).forEach((a,i)=>{const [x,y]=at_(a);if(i%3===0){lit.push(new THREE.SphereGeometry(.034,8,6).translate(x,y,.03));return}
  // Folded paper, the way it hangs in front of a shrine.
  for(let k=0;k<3;k++)lit.push(new THREE.PlaneGeometry(.06,.085).rotateY(k%2?.6:-.6).translate(x+(k%2?.03:-.012),y-.07-.075*k,.02))})
 if(id==='Eel'){const net=on(5);net.forEach((a,i)=>{dark.push(rod(at_(a),at_(a,.23),.0055));if(i)for(const r of [.41,.32,.24])dark.push(rod(at_(net[i-1],r),at_(a,r),.0045))})
  on(2).forEach(a=>lit.push(new THREE.SphereGeometry(.05,10,8).translate(...at_(a,R+.045))));for(const a of [a0+.35,a0+ARC-.35])lit.push(new THREE.TorusGeometry(.045,.0095,5,10,PI*1.3).rotateZ(a-PI*.65).translate(...at_(a,R+.075)))}
 return {dark,lit}}
const loose=[]
class Hoop{
 constructor(K,f,id){
  const G=this.G=K.steady('spine003',[0,.21,-.25]),c=CLANS[id].color;G.parent.steady=.7;this.id=id;this.left=[0,1,2];this.f=f
  const D=K.mat({Crow:'#262a35',Ox:'#5d656e',Fox:'#7c1d18',Eel:'#30514f'}[id],{gap:.2}),L=K.mat({Crow:'#8fa0c4',Ox:'#b86638',Fox:'#cfc4b2',Eel:'#4c9aa0'}[id],{glow:true,gap:.42});if(id==='Crow'||id==='Fox')for(const m of [D,L])m.side=THREE.DoubleSide
  this.arcs=AT.map((mid,i)=>{const {dark,lit}=third(id,mid),A=new THREE.Group(),o=at_(mid,R*.86);A.position.set(...o);G.add(A);for(const [l,m] of [[dark,D],[lit,L]]){const g=melt(l).translate(-o[0],-o[1],0);K.add(A,g,m)}A.userData.mid=mid;return A})
  // Two sticks hold it, crossed behind his shoulders.
  for(const s of [1,-1])K.add(G,rod([s*.13,-.28,.09],[s*-.36,.33,0],.011),D);this.color=c}
 // A third of it comes off and falls where it wants.
 lose(land){
  const i=this.left.shift();if(i===undefined)return;const A=this.arcs[i],g=new THREE.Group();A.updateWorldMatrix(true,true);A.matrixWorld.decompose(g.position,g.quaternion,g.scale)
  for(const m of A.children)g.add(m.clone());A.visible=false;if(!land)return
  land.scene.add(g);const out=g.position.clone().sub(this.G.getWorldPosition(new V())).setY(0);if(out.lengthSq()<1e-4)out.set(Math.sin(this.f.yaw+PI),0,Math.cos(this.f.yaw+PI));out.normalize()
  loose.push({g,v:out.multiplyScalar(rnd(1.5,2.4)).setY(rnd(2.4,3.2)),w:new V(rnd(-5,5),rnd(-3,3),rnd(-7,7)),age:0,hits:0,to:null})
  const [a,b]=SHED[this.id];land.effects.burst(g.position.clone(),{count:46,color:a,speed:3.6,up:1.1,fall:this.id==='Crow'?.5:2,life:1.1,size:.12});land.effects.burst(g.position.clone(),{count:22,color:b,speed:4.6,up:.8,fall:1.4,life:.7,size:.08});sfx.play('crack',{at:this.f,volume:.75,rate:this.id==='Ox'?.75:1.15})}}
const lie=(land,o,dt)=>{o.age+=dt;const {g}=o
 if(!o.to){o.v.y-=9.8*dt;g.position.addScaledVector(o.v,dt);const l=o.w.length()*dt;if(l>1e-5)g.quaternion.premultiply(new Q().setFromAxisAngle(o.w.clone().normalize(),l))
  const y=land.world.height(g.position.x,g.position.z)+.05;if(g.position.y<y){g.position.y=y;if(o.hits++||Math.abs(o.v.y)<2){const n=new V(0,0,1).applyQuaternion(g.quaternion);o.to=new Q().setFromUnitVectors(n,new V(0,n.y<0?-1:1,0)).multiply(g.quaternion)}else{o.v.y*=-.32;o.v.x*=.5;o.v.z*=.5;o.w.multiplyScalar(.45)}sfx.play(o.g.userData.iron?'sword_drop':'step_wood',{at:{pos:g.position},volume:.35,rate:1.2})}}
 else g.quaternion.slerp(o.to,1-Math.exp(-14*dt))
 if(o.age>14)g.position.y-=dt*.08
 if(o.age>16){land.scene.remove(g);return false}return true}
// ---------------- what they wear ----------------
for(const id of IDS)wear['set:Ring'+id]=(K,f)=>{
 wear['set:'+id](K,f);if(id==='Crow')K.cuirass('#2c303b','#7c89a6',1,1);if(id==='Eel')K.cuirass('#1f3a3e','#46b7c4',1,1)
 f.hoop=new Hoop(K,f,id);const was=f.haunt;let d=0
 f.haunt=(dt,fx,...a)=>{was?.(dt,fx,...a);if(f.hid||id!=='Fox')return
  // Two small fires stand on every third that is still there.
  for(const i of f.hoop.left)for(const s of [.3,-.3]){const p=new V(...at_(AT[i]+s,R+.03)).sub(f.hoop.arcs[i].position).applyMatrix4(f.hoop.arcs[i].matrixWorld);fx.flame(p,dt,{color:'#8fc8ff',core:'#eaf6ff',size:.2,rate:13})}}}
export const lookOf=(from,o={})=>({...LOOK[from],tier:{Crow:1,Ox:0,Fox:1,Eel:1}[from],set:'Ring'+from,weapon:'katana',size:{Crow:1.06,Ox:1.18,Fox:1.02,Eel:1.08}[from],ring:true,lite:true,...o})
// ---------------- the fight ----------------
// l: his level (bounty.js). Called when both of you have your swords out.
export function ring(e,fight,l){
 const o=FIGHT[e.sent],land=fight.land_,F=state.flags,left=e.hp<=e.max*.7?2:3
 circle(e,fight,{school:o.school,cuts:3,left,n:l,hard:.32+.05*l,haste:o.haste*(1+.012*l),hold:o.hold,hurt:o.hurt,sets:o.sets,need:o.need,up:UP,fake:o.fake,fakeFrom:1,spite:1.7,onCut:()=>e.hoop?.lose(land)})
 land.lastcut?.arm(e,{way:'under',quick:true})
 if((F.ringed||0)<HUNT.told&&land.trial){land.ringTold_=e;land.trial('Only '+key('finish')+' cuts him',key('block')+' blocks high, '+key('dash')+' blocks low.')}
 return e}
// He falls: which clan he was from, and that he was the last one who came (hunts).
export const gone=e=>{const F=state.flags;F.ringed=(F.ringed||0)+1;F['ring:'+e.sent]=true;F.ringLast=F.bounties||0}
export function rings(land){
 land.clanduel={HUNT,come:(x,z,id)=>{const was=land.sender_;land.sender_=id||pick(IDS);const e=land.bounty.come(x,z);land.sender_=was;return e}}
 land.systems.push(dt=>{for(let i=loose.length-1;i>=0;i--)if(!lie(land,loose[i],dt))loose.splice(i,1)
  const e=land.ringTold_;if(e&&(e.dead!==undefined||!land.fight.enemies.includes(e)||!e.aware||land.player.dead||e.pos.distanceTo(land.player.pos)>40)){land.ringTold_=null;land.trial(null)}})}
