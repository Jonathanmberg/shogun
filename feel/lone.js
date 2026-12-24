// What the hidden ones have in common (hidden.js): the breath and the rules of a duel, something long that hangs from a hand, and things you keep.
// What makes each of them different is in his own file.
import * as THREE from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {state} from './state.js'
import {teach} from './schools.js'
import {heaven} from './heaven.js'
import {tempo} from './tempo.js'
import {duel} from './duel.js'
import {vanishing} from './vanish.js'
import {signature} from './signature.js'
import {blockTime,dashTime} from './fair.js'
import {Enemy,blows} from './enemy.js'
import {pose} from './stances.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,PI=Math.PI
// n: how far you are (bounty.js level). hard: 0 the easy ones, 1 the hard ones. arts: blows he throws in every so often. great: his great attack.
// lines: what he says at the start of the second part and of the third ('Name: …', needs e.word).
export function lone(e,fight,{school,n=0,hard=.4,haste=1.05,strings=[2,3],tired=.85,hold=[.5,1.15],rows=2,turns=3,bite=.45,guard=.3,arts=[],every=4,segs=4,allow=4,hurt=[1,1.4],leave,great,first=[6,8],gap=[18,24],choose,quiet,phases=true,onPhase,lines=[]}={}){
 teach(e,school);e.kuso_=true;e.noCounter=true;e.perfectWin=blockTime('samurai',hard);e.redLead=dashTime('samurai',hard);e.guardRate=guard
 heaven(e,fight);let i=0
 e.choose=()=>{i++;if(choose?.(i))return;if(e.due?.())return e.vanish(Math.random()<.2);if(arts.length&&i%every===0)return e.begin([arts[(i/every-1)%arts.length]()].flat());e.begin()}
 tempo(e,fight,{haste,strings,tired,hold,rows,turns,bite,firm:n>0})
 duel(e,fight,{opening:false,phases,segs,allow,onPhase,lines})
 if(leave)vanishing(e,fight,leave)
 e.damage=b=>(b?.big?hurt[1]:hurt[0])*(.95+.04*n)
 if(great)signature(e,school,fight,{make:great,first,gap,quiet})
 return e
}
// A blow with a body of its own instead of a sword's: the pictures by hand, from the drawn back one to the landing at w.
export const byHand=(b,keys,o={})=>{const L=Math.max(b.length||0,keys[keys.length-1][0]);delete b.k;return Object.assign(b,{segments:[[L,'Sword_Idle',0,L]],length:L,keys,sweep:null,grip:0,pair:false,fade:.12,...o})}
// One piece out of many.
export const melt=l=>mergeGeometries(l.map(g=>{const q=g.index?g.toNonIndexed():g;for(const k of Object.keys(q.attributes))if(!['position','normal','uv'].includes(k))q.deleteAttribute(k);return q}))
// ---------------- what hangs from a hand: a chain, hair, a string ----------------
// n links between a (held) and b (held, or null: it hangs free). len: how long it is; it can be paid out and hauled in.
export class Rope{
 constructor(n,len,{geo,mat,turn=0,size=1,drag=.985,fall=13}){
  Object.assign(this,{n,len,turn,size,drag,fall});this.p=new Float32Array(n*3);this.q=new Float32Array(n*3);this.first=true
  this.m=new THREE.InstancedMesh(geo,mat,n-1);this.m.frustumCulled=false;this.m.castShadow=true}
 update(dt,a,b,floor){
  const {p,q,n}=this,far=b?a.distanceTo(b):0,seg=Math.max(this.len,far*1.015)/(n-1),A=Rope.a||=new V(),B=Rope.b||=new V(),C=Rope.c||=new V(),M=Rope.m||=new THREE.Matrix4(),Q=Rope.q||=new THREE.Quaternion(),R=Rope.r||=new THREE.Quaternion(),Y=Rope.y||=new V(0,1,0)
  if(this.first){this.first=false;for(let i=0;i<n;i++){A.copy(a);if(b)A.lerp(b,i/(n-1));else A.y-=seg*i;A.toArray(p,i*3);A.toArray(q,i*3)}}
  const g=-this.fall*dt*dt;for(let i=1;i<(b?n-1:n);i++){const k=i*3;for(let j=0;j<3;j++){const v=Math.max(-.5,Math.min(.5,(p[k+j]-q[k+j])*this.drag));q[k+j]=p[k+j];p[k+j]+=v+(j===1?g:0)}}
  a.toArray(p,0);if(b)b.toArray(p,(n-1)*3)
  for(let s=0;s<9;s++)for(let i=0;i<n-1;i++){const k=i*3,l=k+3;A.fromArray(p,k);B.fromArray(p,l);C.copy(B).sub(A);const d=C.length()||1e-4,m=(d-seg)/d;if(m<0&&s%2)continue;const w0=i===0?0:1,w1=b&&i===n-2?0:1,w=w0+w1;if(!w)continue;C.multiplyScalar(m/w);if(w0)A.add(C).toArray(p,k);if(w1)B.sub(C).toArray(p,l)}
  if(floor)for(let i=1;i<n;i++){const y=floor(p[i*3],p[i*3+2])+.035;if(p[i*3+1]<y){p[i*3+1]=y;q[i*3]+=(p[i*3]-q[i*3])*.5;q[i*3+2]+=(p[i*3+2]-q[i*3+2])*.5}}
  for(let i=0;i<n-1;i++){A.fromArray(p,i*3);B.fromArray(p,i*3+3);C.copy(B).sub(A);const d=C.length();if(d>1e-5)C.divideScalar(d);else C.copy(Y);Q.setFromUnitVectors(Y,C);if(this.turn)Q.multiply(R.setFromAxisAngle(Y,(i%2)*this.turn));A.add(B).multiplyScalar(.5);this.m.setMatrixAt(i,M.compose(A,Q,B.set(this.size,Math.max(this.size*.8,d/seg0(this)),this.size)))}
  this.m.instanceMatrix.needsUpdate=true}
 // Where it ends, and which way it pulls there.
 end(out=new V()){return out.fromArray(this.p,(this.n-1)*3)}
 pull(out=new V()){const k=(this.n-1)*3;return out.set(this.p[k]-this.p[k-3],this.p[k+1]-this.p[k-2],this.p[k+2]-this.p[k-1]).normalize()}
 dispose(){this.m.parent?.remove(this.m);this.m.geometry.dispose();this.m.dispose()}
}
const seg0=r=>r.link||(r.link=(()=>{r.m.geometry.computeBoundingBox();const b=r.m.geometry.boundingBox;return Math.max(.01,b.max.y-b.min.y)*.86})())
// ---------------- somebody else ----------------
// A body that is only shown: it has no fight of its own and cannot be hit.
export const body=(fight,look,school)=>{
 const g=new Enemy(fight.scene,fight.kit,{name:'',hp:1,rest:[1,1],patterns:[[blows.cutA(.5)]],spirit:true,look});if(school)teach(g,school);g.fake=true;g.form=(dt,up,mv)=>pose(g,dt,up,mv,g.stand_||'none')
 const l=[g.root,...g.props,...g.cloths.map(c=>c.mesh),g.trail.mesh];fight.warm?.({traverse:f=>l.forEach(o=>o.traverse(f)),traverseVisible:f=>l.forEach(o=>o.traverseVisible(f))});g.at(fight.player.pos.x,fight.player.pos.z,0);g.hide(true);return g}
export const keyed=(g,keys,o={})=>{const L=keys[keys.length-1][0];g.play({segments:[[L,'Sword_Idle',0,L]],length:L,keys,fade:.1,stay:true,grip:g.school?.one||keys.some(q=>q[1].left)?0:1,pair:!!g.school?.pair,sweep:null,...o})}
// Such bodies inside a great attack (k: signature.js). They step out of nothing, cross you in one line, and are gone again.
export const others=(k,color='#ffffff')=>{
 const {P,fx,fight}=k,on=[],face=(g,q=P.pos)=>Math.atan2(q.x-g.pos.x,q.z-g.pos.z),dust=(g,n=36)=>fx.burst(k.chest(g),{count:n,color:g.ink_||color,speed:3,up:1,fall:-.8,life:.8,spread:.75,size:.13})
 const my={on,face,dust,
  enter(g,p,o={}){g.at(p.x,p.z,face({pos:p}));g.hide(false);g.move=null;g.run_=null;g.lift=0;g.fx.gone.value=.95;g.want=.06;Object.assign(g,o);if(!on.includes(g))on.push(g);dust(g);sfx.play('appear',{at:g,volume:.5,rate:.8})},
  leave(g){const i=on.indexOf(g);if(i<0)return;on.splice(i,1);if(!g.hid){dust(g);g.hide(true)}},
  // From his guard through you, T seconds from now. what: the three pictures of the cut. Returns what is on its way (signature.js shoot).
  cross(g,T,red,what,tail,o={}){const go=T-.16,[a,b,c]=what;k.soon(red,T,g);keyed(g,[[0,g.at_?.cur||tail],[go*.5,tail],[go,{...tail,drop:(tail.drop||0)+.08,lean:(tail.lean||0)+.12}],[go+.06,{...a,spin:0},'in'],[T,{...b,spin:0},'in'],[T+.1,{...c,spin:0},'out'],[T+.5,{...c,spin:0}]],{sweep:[go,T+.14]});g.run_={t:0,go,T,red,...o};g.goal=face(g);fight.later(Math.max(.02,T-.55),()=>{if(on.includes(g)&&k.w)fight.glint(g,red?'red':'blue')});return g.run_},
  update(dt){for(const g of [...on]){const r=g.run_;g.fx.gone.value+=((r?.03:g.want)-g.fx.gone.value)*Math.min(1,dt*7);g.speed=0
   if(r){r.t+=dt
    if(r.t<r.go){g.goal=face(g);r.d=new V(Math.sin(g.goal),0,Math.cos(g.goal));r.from=g.pos.clone();r.L=Math.hypot(P.pos.x-g.pos.x,P.pos.z-g.pos.z)+2.2;r.v=r.L/.2}
    else{if(!r.shot){sfx.play('boss_charge',{at:g,volume:.7,rate:1.2});r.shot=k.shoot({p:g.pos.clone(),v:r.d.clone().multiplyScalar(r.v),who:g,red:r.red,big:r.red,k:.85,front:.9,wide:1,life:.6})}
     const u=Math.min(1,(r.t-r.go)/.2);g.pos.copy(r.from).addScaledVector(r.d,r.L*u);g.sure=null;fx.burst(k.chest(g,.3+Math.random()*1.2),{count:1,color:g.ink_||color,speed:.5,up:.3,fall:0,life:.6,size:.13});if(u>=1&&r.t>r.T+.12){g.run_=null;if(!r.stay)my.leave(g);continue}}}
   else g.goal=face(g)
   g.look(dt,.06);g.tick(dt);g.animate(dt,k.wind,k.time)}},
  clear(){for(const g of [...on])my.leave(g)}}
 return my}
// ---------------- what you keep ----------------
export {KEPT,kept,keep} from './kept.js'
