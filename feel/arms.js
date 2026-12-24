// How an arm gets to where a picture wants the hand (schools.js, signature.js, the guards of everybody with a school).
// A picture only says where the hand is and where the blade points. Everything between shoulder and handle is worked out here, so that it always is an arm:
// - the elbow swings round the line from shoulder to hand the way a man's does (hand in front: down and out; over the head: forward; behind him: back)
// - it stays out of the chest and the head, and on the far side from the blade, so the forearm never has to turn further than a forearm can
// - the wrist turns the handle until it lies straight in the hand, and never folds back over the arm
// - with two hands on the handle both of them really reach it; if one cannot, the sword comes to him
// (Jonathan, 2026-12-23: "make sure there is no wierd arm stuff happening". Measured, not guessed: every boss, every cut, every frame.)
import * as THREE from 'three'
import {Fighter} from './fighter.js'
const V=THREE.Vector3,Q=THREE.Quaternion,M4=THREE.Matrix4,PI=Math.PI,RAD=PI/180,Z=new V(0,0,1)
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)}
const BONES={R:['upper_armR','forearmR','handR'],L:['upper_armL','forearmL','handL']}
// The arm at rest, seen from his own chest (x: his left): hands in front of the belly, elbows down and out.
const rest=s=>{const d=new V(.2*s,-.35,.9).normalize(),o=new V(-.62*s,-.7,-.3);return {d,o:o.addScaledVector(d,-o.dot(d)).normalize()}}
const REST={R:rest(1),L:rest(-1)}
const FAST=13 // how fast an elbow may swing round, radians a second
const BACK=120*RAD // the furthest the blade may point back over the forearm
const basis=(x,y,z)=>new Q().setFromRotationMatrix(new M4().makeBasis(x,y,z))
// ---- his body, once per picture ----
function body(f){
 const B=f.bone,w=n=>B[n].getWorldPosition(new V()),q=f.frame('spine003',new Q()),hip=w('hips'),neck=w('neck'),z=f.size
 return {z,q,inv:q.clone().invert(),hip,axis:neck.clone().sub(hip),head:w('head').add(new V(0,.08*z,0))}}
// How deep a point is in his chest: 1 in the middle, 0 at the skin (a little outside of it, arms are thick).
const L_=new V()
function deep(b,p){
 const t=clamp(L_.copy(p).sub(b.hip).dot(b.axis)/b.axis.lengthSq(),-.1,.96);L_.copy(p).sub(b.hip).addScaledVector(b.axis,-t).applyQuaternion(b.inv)
 return Math.max(0,1-Math.hypot(L_.x/(.2*b.z),L_.z/(.155*b.z)))}
const inHead=(b,p)=>Math.max(0,1-p.distanceTo(b.head)/(.22*b.z))
// The hand itself may not be inside of him either.
function outside(b,p){
 const t=clamp(L_.copy(p).sub(b.hip).dot(b.axis)/b.axis.lengthSq(),-.1,.96),c=b.hip.clone().addScaledVector(b.axis,t),d=p.clone().sub(c).applyQuaternion(b.inv),k=Math.hypot(d.x/(.23*b.z),d.z/(.2*b.z))
 if(k<1){if(k<.02)d.set(0,0,.2*b.z);else{d.x/=k;d.z/=k}p.copy(d.applyQuaternion(b.q).add(c))}
 const h=p.clone().sub(b.head),l=h.length();if(l<.21*b.z)p.copy(b.head).addScaledVector(l>1e-3?h.divideScalar(l):Z,.21*b.z)
 return p}
const span=(f,s)=>{const P=f.restP,[u,l,h]=BONES[s];return [P[u].distanceTo(P[l]),P[l].distanceTo(P[h])]}
const shoulder=(f,s)=>f.bone[BONES[s][0]].getWorldPosition(new V())
// Both shoulders back to where they belong. (A raised arm takes its shoulder with it: see lift.)
export function shoulders(f,w){for(const s of 'LR'){const n='shoulder'+s,b=f.bone[n];if(!b)continue;const p=Object.keys(f.bone).find(k=>f.bone[k]===b.parent);if(!p)continue
 b.quaternion.slerp((f.shoulderRest_||={})[n]||=f.restQ[p].clone().invert().multiply(f.restQ[n]),w);b.updateMatrixWorld(true)}}
function lift(f,s,to,w){const n='shoulder'+s,b=f.bone[n];if(!b)return;const at=b.getWorldPosition(new V()),S=shoulder(f,s),v=to.clone().sub(S).normalize(),up=v.y,k=clamp((up-.1)/.9,0,1)*.34*w;if(k<.01)return
 const from=S.sub(at).normalize(),goal=from.clone().lerp(new V(0,1,0),k).normalize();f.aim(n,from,goal)}
// ---- one arm ----
// to: where the wrist goes. blade: where the steel in this hand points (null: an empty hand). w: how much of it (blended joint by joint, so half of it still is an arm).
function put(f,s,b,to,blade,w=1,dry=false){
 if(w<.005)return null
 const B=f.bone,[un,ln,hn]=BONES[s],S=shoulder(f,s),[a,l]=span(f,s),sg=s==='R'?-1:1
 const r=to.clone().sub(S),c=clamp(r.length(),Math.abs(a-l)+.12*b.z,(a+l)*.985);r.normalize()
 const x=(a*a-l*l+c*c)/(2*c),y=Math.sqrt(Math.max(0,a*a-x*x))
 // Where his elbow would go by itself, carried along with the arm, and everything it could do instead.
 const N=REST[s],o=N.o.clone().applyQuaternion(new Q().setFromUnitVectors(N.d,r.clone().applyQuaternion(b.inv))).applyQuaternion(b.q);o.addScaledVector(r,-o.dot(r)).normalize()
 {const t=f.elbowTo?.[s];if(t&&t[1]>.01){o.multiplyScalar(1-t[1]).addScaledVector(t[0],t[1]);o.addScaledVector(r,-o.dot(r)).normalize()}}
 const p=r.clone().cross(o),st=f.elbow_||={},was=st[s],now=performance.now(),known=was&&now-was.at<140
 const u=new V(),E=new V(),F=new V(),q=new V(),zz=new V(),n=new V()
 const cost=d=>{
  u.copy(o).multiplyScalar(Math.cos(d)).addScaledVector(p,Math.sin(d));E.copy(S).addScaledVector(r,x).addScaledVector(u,y);F.copy(r).multiplyScalar(c-x).addScaledVector(u,-y).normalize()
  let k=.55*(d/(55*RAD))**2,t=0
  for(const m of [0,.3,.6,.9]){q.copy(E).addScaledVector(F,l*m);t+=deep(b,q)+1.3*inHead(b,q)}q.copy(S).addScaledVector(r,x*.7).addScaledVector(u,y*.7);t+=.6*inHead(b,q)+.5*deep(b,q);k+=7*t*t
  if(blade){const cs=F.dot(blade),an=Math.acos(clamp(cs,-1,1)),sn=Math.sin(an);if(an>95*RAD)k+=1.3*((an-95*RAD)/(28*RAD))**2
   zz.copy(u).negate().addScaledVector(F,u.dot(F)).normalize();n.copy(zz).cross(F).multiplyScalar(-sg);const tw=Math.abs(Math.atan2(blade.dot(n),blade.dot(zz)));if(tw>60*RAD)k+=sn*sn*.8*((tw-60*RAD)/(40*RAD))**2}
  if(known)k+=.22*((d-was.d)/(40*RAD))**2
  return k}
 let best=0,low=1e9;for(let i=-11;i<=11;i++){const d=i*10*RAD,k=cost(d);if(k<low){low=k;best=d}}
 {const h=10*RAD,k0=cost(best-h),k1=cost(best+h),e=k0+k1-2*low;if(e>1e-6)best+=clamp(.5*(k0-k1)/e,-.5,.5)*h}
 if(known){const dt=f.dt_||0,m=FAST*dt;best=was.d+clamp((best-was.d)*(dt>0?1-Math.exp(-dt/.04):0),-m,m)}
 if(!dry){if(!known||f.dt_>0)st[s]={d:best,at:now};else was.at=now}
 cost(best)
 // Shoulder and elbow are turned outright, not nudged from where the animation had them, so a sleeve never spins.
 const U=E.clone().sub(S).divideScalar(a),set=(name,dir)=>{const X=dir.clone().multiplyScalar(sg),z=u.clone().negate();z.addScaledVector(dir,-z.dot(dir));if(z.lengthSq()<1e-6)z.copy(p);z.normalize();return basis(X,z.clone().cross(X),z)}
 const qu=set(un,U),ql=set(ln,F)
 // The hand. The handle lies straight across the palm; past what a wrist can do the blade gives way.
 let qh=ql.clone(),bd=null
 if(blade){
  bd=blade.clone();const an=Math.acos(clamp(F.dot(bd),-1,1));if(an>BACK){const ax=bd.clone().cross(F);if(ax.lengthSq()>1e-8)bd.applyAxisAngle(ax.normalize(),an-BACK)}
  // (Blade in line with the arm: the hand is bent down to the little finger, so the knuckles are on the elbow's side.)
  const X=F.clone().addScaledVector(bd,-F.dot(bd)),h=u.clone().addScaledVector(bd,-u.dot(bd));X.addScaledVector(h,.2);X.normalize().multiplyScalar(sg);qh=basis(X,bd.clone().cross(X),bd)
  // Half of the turn is done by the forearm.
  const rel=ql.clone().invert().multiply(qh),tw=2*Math.atan2(rel.x,rel.w),t=Math.atan2(Math.sin(tw),Math.cos(tw));ql.multiply(new Q().setFromAxisAngle(new V(1,0,0),clamp(t*.5,-.8,.8)))}
 const turn=(name,q)=>{const m=B[name],p=m.parent.getWorldQuaternion(new Q()).invert().multiply(q.multiply(f.restQ[name]));if(w<1)m.quaternion.slerp(p,w);else m.quaternion.copy(p);m.updateMatrixWorld(true)}
 turn(un,qu);turn(ln,ql);turn(hn,qh)
 return bd}
// A left hand that holds something is closed the way the right one is.
const FINGERS=['f_index','f_middle','f_ring','f_pinky','thumb'].flatMap(n=>[1,2,3].map(i=>n+'0'+i)),F_=new Q()
function fist(f,w){if(w<.02)return;const B=f.bone;for(const n of FINGERS){const r=B[n+'R'],l=B[n+'L'];if(!r||!l)continue;F_.copy(r.quaternion);F_.y*=-1;F_.z*=-1;l.quaternion.slerp(F_,w)}B.handL.updateMatrixWorld(true)}
// ---- both hands on it ----
const GAP=.115,PALM=.085
const palm=(f,s,h,q)=>new V((s==='R'?-1:1)*PALM,-.03,0).multiplyScalar(f.size).applyQuaternion(q).add(h)
// Where the left wrist has to be so that this handle lies in its palm: guessed from the shoulder first, then once more from the arm as it came out.
export function both(f,w){
 const q=f.frame('handR',new Q()),h=f.bone.handR.getWorldPosition(new V()),blade=Z.clone().applyQuaternion(q),C=palm(f,'R',h,q).addScaledVector(blade,-GAP*f.size),b=body(f)
 const d=C.clone().sub(shoulder(f,'L'));d.addScaledVector(blade,-d.dot(blade));if(d.lengthSq()<1e-6)d.set(0,-1,0);const T=C.clone().addScaledVector(d.normalize(),-PALM*f.size)
 const L=BONES.L.map(n=>f.bone[n]),was=L.map(n=>n.quaternion.clone())
 for(let i=0;i<4;i++){put(f,'L',b,T,blade,1,true);const m=C.clone().sub(palm(f,'L',f.bone.handL.getWorldPosition(new V()),f.frame('handL',new Q())));if(m.length()<.012*f.size)i=9;else T.add(m);L.forEach((n,j)=>n.quaternion.copy(was[j]));L[0].updateMatrixWorld(true)}
 put(f,'L',b,T,blade,w);fist(f,w)}
// ---- a whole picture ----
// hand, left: where the hands go, in the world. dir, dirL: the blades. two: how much both hands are on the one handle. free: how much the left hand is wanted at left.
export function hold(f,{hand,dir,left,dirL,two=0,free=0,w=1}){
 const b=body(f),SR=shoulder(f,'R'),SL=shoulder(f,'L'),[a,l]=span(f,'R'),[c,d]=span(f,'L'),T=hand.clone(),z=f.size
 const near=(p,S,r)=>{const v=p.clone().sub(S),n=v.length();if(n>r)p.addScaledVector(v.divideScalar(n),r-n);return p}
 // A hand never goes through its own shoulder: it passes under it.
 const past=(p,S)=>{const v=p.clone().sub(S),n=v.length(),r=.24*z;if(n<r){v.y-=(r-n)*1.6;p.copy(S).addScaledVector(v.normalize(),r)}return p}
 for(let i=0;i<7;i++){
  outside(b,T);past(T,SR);near(T,SR,(a+l)*.97)
  if(two>.01){
   // The other palm lies on the handle a hand's breadth further down: there it has to reach.
   const X=T.clone().sub(SR);X.addScaledVector(dir,-X.dot(dir)).normalize();const L=T.clone().addScaledVector(X,PALM*z).addScaledVector(dir,-GAP*z),o=L.clone();outside(b,L);near(L,SL,(c+d)*.95+PALM*z*.7);T.addScaledVector(L.sub(o),two)}}
 lift(f,'R',T,w);if(two>.5||left&&free>.5&&left.y>SL.y)lift(f,'L',two>.5?T:left,w)
 put(f,'R',b,T,dir,w)
 if(f.second)fist(f,w)
 if(left&&free>.01)put(f,'L',b,near(past(outside(b,left.clone()),SL),SL,(c+d)*.97),dirL||null,w*free)}
// ---- the boards on his shoulders ----
// They hang from cords at the shoulder, on the outside of the arm: down when it hangs, forward with it, flat when it is raised. They do not turn with the arm,
// or they end up in front of his belly and his face. (Pieces: regalia.js sode and shoulders.)
Fighter.prototype.boards=function(g,q,dt){
 if(!this.school)return
 const {s,stand}=g.board,n=s>0?'L':'R',K=this.boards_||={},k=K[n]||={d:null,at:-1},now=performance.now()
 if(k.at!==now||!k.d){
  const c=this.frame('spine003',new Q()),out=new V(s,0,0).applyQuaternion(c),a=this.bone['forearm'+n].getWorldPosition(new V()).sub(shoulder(this,n)).normalize(),d=a.multiplyScalar(.6).add(new V(0,-.55,0)).addScaledVector(out,.2).normalize()
  // A little late, the way anything on a cord is.
  k.d=k.d&&dt>0&&dt<.1&&now-k.at<200?k.d.lerp(d,1-Math.exp(-dt/.06)).normalize():d;k.at=now
  const r=out.multiplyScalar(.8);r.y+=.6;r.addScaledVector(k.d,-r.dot(k.d)).normalize();k.n=r}
 if(stand){const X=k.n.clone().multiplyScalar(s),Y=k.d.clone().negate();q.copy(basis(X,Y,X.clone().cross(Y)))}else{const X=k.d.clone().multiplyScalar(s);q.copy(basis(X,k.n,X.clone().cross(k.n)))}}
const grip=Fighter.prototype.grip
Fighter.prototype.grip=function(w){return this.school||this.move?.exact?both(this,w):grip.call(this,w)}
