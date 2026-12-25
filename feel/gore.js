// What an execution leaves behind. A man opened from the chest up falls apart in two halves;
// a man cut from below loses his head, which flies and rolls. Both are one body drawn twice,
// each copy throwing away what lies on the wrong side of the cut.
import * as THREE from 'three'
import {Fighter} from './fighter.js'
const V=THREE.Vector3,Q=THREE.Quaternion,M=THREE.Matrix4,NECK=1.52,WAIST=1.02,G=9.8
const bonesOf=r=>{const a=[];r.traverse(o=>{if(o.isBone)a.push(o)});return a}
const ease=t=>t<=0?0:t>=1?1:1-(1-t)**3
// Keep what lies on the side of the plane (n·x>w, in the body's own space) that `n` points to.
function slice(f,n,w,m){
 f.fx.cut.value.set(n.x,n.y,n.z,w)
 const p=n.clone().multiplyScalar(w).applyMatrix4(m),d=n.clone().transformDirection(m)
 f.fx.wcut.value.set(d.x,d.y,d.z,d.dot(p))
}
const whole=f=>{f.fx.cut.value.set(0,0,0,-1);f.fx.wcut.value.set(0,0,0,-1)}
export class Gore{
 constructor(fight){this.fight=fight;this.list=[]}
 // severs: somebody nothing else could cut (circle.js).
 can(e){const r=e.rank;return e.severs||!(r.boss||r.ghost||r.spirit||r.wet||r.jerks)&&!e.fake}
 // The other half: the same man, posed the same, drawn by itself.
 twin(e){
  const t=new Fighter(e.scene,e.kit,e.look_);t.draw(e.drawn);t.trail.mesh.visible=false;t.bones_=bonesOf(t.root);e.bones_||=bonesOf(e.root)
  t.pos.copy(e.pos);t.yaw=e.yaw;t.dead=0;for(const c of t.cloths)c.first=true
  for(const o of [t.root,...t.props,...t.cloths.map(c=>c.mesh)])o.traverse(k=>k.castShadow=false)
  return t
 }
 copy(e,t){const a=e.bones_,b=t.bones_;for(let i=0;i<a.length;i++){b[i].position.copy(a[i].position);b[i].quaternion.copy(a[i].quaternion);b[i].scale.copy(a[i].scale)}}
 // quiet: a scene draws its own (lastcut.js).
 blood(at,n,dir,up=1.2){if(this.quiet)return;this.fight.effects.burst(at,{count:n,color:'#d8261c',speed:2.4,dir,up,fall:2.2,life:.9,size:.09})}
 // Stabbed through the chest, the blade dragged up and out: he comes apart down the middle.
  // (Two halves cannot stumble on: he falls where he stands. falls.js)
 split(e){
  if(!this.can(e))return;e.onward_?.();const t=this.twin(e),g={kind:'split',e,t,age:0,base:new M(),side:Math.random()<.5?1:-1}
  e.root.traverse(k=>k.castShadow=false)
  e.bent=r=>{const k=ease(g.age/.9);r.updateMatrix();g.base.copy(r.matrix);r.translateX(.34*k*g.side);r.rotateZ(-.75*k*g.side);r.updateMatrix();slice(e,new V(g.side,0,0),0,r.matrix)}
  this.list.push(g)
  const at=this.fight.chest(e);for(let i=0;i<5;i++)this.blood(at.clone().setY(at.y-.5+i*.3),18,undefined,1.6)
 }
 // From a crouch, one cut upward under the jaw. The head goes up and away.
 behead(e,from){
  if(!this.can(e))return;const t=this.twin(e),away=e.pos.clone().sub(from).setY(0).normalize()
  e.root.updateMatrixWorld(true);this.copy(e,t)
  // The real neck: a man on his knees has it lower than one who stands.
  const m0=e.root.matrixWorld.clone(),p0=e.bone.neck.getWorldPosition(new V())
  const g={kind:'head',e,t,age:0,m0,p0,p:p0.clone(),v:away.clone().multiplyScalar(2.3).setY(5.2),q:new Q(),axis:new V(away.z,0,-away.x).normalize(),spin:-11,rest:false}
  // What sat on the head goes with the head; everything else stays with the body.
  const top=g=>['head','neck'].includes(g.bone)
  for(const c of t.cloths)c.mesh.visible=false
  for(const q of t.props)if(!top(q))q.visible=false
  g.hid=e.props.filter(q=>top(q)&&q.visible);for(const q of g.hid)q.visible=false
  slice(t,new V(0,1,0),NECK,m0);this.crown(t,p0,m0)
  e.fx.cut.value.set(0,-1,0,-NECK)
  e.root.traverse(k=>k.castShadow=false)
  this.list.push(g);this.blood(p0,40,away,2.4)
 }
 // Hat and hair stay with the head, wherever the neck is.
 crown(t,at,m){const d=new V(0,1,0).transformDirection(m);t.fx.wcut.value.set(d.x,d.y,d.z,d.dot(at)-.3)}
 // One of the three, or none of them: a man run through just falls. blood: how much, and for how long.
 apart(e,kind,from,blood=1){
  if(!this.can(e))return;const n=this.list.length
  if(kind==='head')this.behead(e,from);else if(kind==='waist')this.halve(e,from);else if(kind==='split')this.split(e);else return
  const g=this.list[n];if(!g)return;g.much=blood
  // Past a point it does not stay on him: it goes over everyone standing near.
  if(blood>1.5&&!this.quiet){const at=this.fight.chest(e);for(let i=0;i<14;i++){const a=i*.449,d=new V(Math.sin(a),0,Math.cos(a));this.fight.effects.burst(at,{count:Math.round(5*blood),color:i%3?'#d8261c':'#8e1a16',speed:3+2*blood*Math.random(),dir:d,up:1.6,fall:3,life:1.1,size:.1})}}
 }
 // One flat cut across the middle. The legs stand a moment longer than the rest of him.
 halve(e,from){
  if(!this.can(e))return;const t=this.twin(e),away=e.pos.clone().sub(from).setY(0).normalize()
  e.root.updateMatrixWorld(true);this.copy(e,t)
  const m0=e.root.matrixWorld.clone(),p0=new V(0,WAIST,0).applyMatrix4(m0),side=new V(away.z,0,-away.x)
  const g={kind:'waist',e,t,age:0,m0,p0,p:p0.clone(),v:side.clone().multiplyScalar(1.15).addScaledVector(away,.7).setY(1.5),q:new Q(),axis:new V(side.z,0,-side.x).normalize(),turned:0,rest:false}
  const low=q=>/thigh|shin|calf|foot|toe|ball/i.test(q.bone||'')
  for(const q of t.props)if(low(q))q.visible=false
  g.hid=e.props.filter(q=>!low(q)&&q.visible);for(const q of g.hid)q.visible=false
  g.bare=e.cloths.filter(c=>c!==e.robe&&c.mesh.visible);for(const c of g.bare)c.mesh.visible=false
  slice(t,new V(0,1,0),WAIST,m0);e.fx.cut.value.set(0,-1,0,-WAIST);this.belt(e)
  e.root.traverse(k=>k.castShadow=false)
  this.list.push(g);for(let i=0;i<4;i++)this.blood(p0,22,i%2?side:away,1.8)
 }
 // The robe left on the legs ends where the legs do, whichever way they fall.
 belt(e){const a=(e.bone.pelvis||e.bone.hips||e.bone.spine001||e.bone.neck).getWorldPosition(new V()),n=e.bone.neck.getWorldPosition(new V()).sub(a).normalize().negate();e.fx.wcut.value.set(n.x,n.y,n.z,n.dot(a)-.06)}
 step(dt,time=0){
  // (In the red ending time comes back slowly: what shot up out of him would hang there in the air.)
  const jet=this.fight.still!=null?.5:1
  for(let i=this.list.length;i--;){
   const g=this.list[i],{e,t}=g;g.age+=dt
   if(e.gone>=1||!this.fight.enemies.includes(e)){t.remove();this.list.splice(i,1);continue}
   t.fx.gone.value=e.fx.gone.value
   if(g.kind==='split'){
    const k=ease(g.age/.9),r=t.root;r.matrixAutoUpdate=true;r.matrix.copy(g.base);r.matrix.decompose(r.position,r.quaternion,r.scale)
    r.translateX(-.34*k*g.side);r.rotateZ(.75*k*g.side);this.copy(e,t);r.updateMatrixWorld(true);r.updateMatrix();slice(t,new V(-g.side,0,0),0,r.matrix)
    t.pos.copy(e.pos);t.drape(dt,new V(),time)
    if(g.age<1.2*(g.much||1)&&Math.random()<dt*14*(g.much||1))this.blood(this.fight.chest(e).setY(e.pos.y+.4+Math.random()*.8),5)
   }else if(g.kind==='waist'){
    const floor=(this.fight.ground?.(g.p.x,g.p.z)??e.pos.y)+.2*(e.size||1)
    if(!g.rest){g.v.y-=G*dt;g.p.addScaledVector(g.v,dt);if(g.p.y<=floor){g.p.y=floor;if(!g.hit){g.hit=true;this.blood(g.p,30,undefined,.7)}g.v.set(g.v.x*.4,0,g.v.z*.4);if(g.turned>=1.5)g.rest=true}
     const k=Math.min(1.52-g.turned,dt*(g.hit?7:2.2+4*g.age));if(k>0){g.turned+=k;g.q.premultiply(new Q().setFromAxisAngle(g.axis,k))}}
    const m=new M().makeTranslation(g.p.x,g.p.y,g.p.z).multiply(new M().makeRotationFromQuaternion(g.q)).multiply(new M().makeTranslation(-g.p0.x,-g.p0.y,-g.p0.z)).multiply(g.m0)
    const r=t.root;r.matrixAutoUpdate=false;r.matrix.copy(m);r.updateMatrixWorld(true);slice(t,new V(0,1,0),WAIST,m)
    t.pos.copy(g.p);t.drape(dt,new V(),time);this.belt(e)
    if(g.age<1.4*(g.much||1)&&Math.random()<dt*24)this.blood(new V().set(-e.fx.wcut.value.x,-e.fx.wcut.value.y,-e.fx.wcut.value.z).multiplyScalar(.05).add((e.bone.pelvis||e.bone.neck).getWorldPosition(new V())),5,undefined,2.2*jet)
    if(!g.rest&&Math.random()<dt*14)this.blood(g.p,3,undefined,.3)
   }else{
    // The head: thrown, spinning, then it rolls to a stop.
    const floor=(this.fight.ground?.(g.p.x,g.p.z)??e.pos.y)+.11
    if(!g.rest){g.v.y-=G*dt;g.p.addScaledVector(g.v,dt);if(g.p.y<floor){g.p.y=floor;if(g.v.y<-2.2){g.v.y*=-.32;g.v.x*=.55;g.v.z*=.55;g.spin*=.5;this.blood(g.p,8,undefined,.4)}else g.rest=true}}
    else{const s=Math.max(0,1-dt*3.2);g.v.multiplyScalar(s);g.spin*=s;g.p.addScaledVector(g.v.setY(0),dt);g.p.y=floor}
    g.q.premultiply(new Q().setFromAxisAngle(g.axis,g.spin*dt))
    const m=new M().makeTranslation(g.p.x,g.p.y,g.p.z).multiply(new M().makeRotationFromQuaternion(g.q)).multiply(new M().makeTranslation(-g.p0.x,-g.p0.y,-g.p0.z)).multiply(g.m0)
    const r=t.root;r.matrixAutoUpdate=false;r.matrix.copy(m);r.updateMatrixWorld(true);slice(t,new V(0,1,0),NECK,m);this.crown(t,g.p,m)
    t.pos.copy(g.p);t.drape(dt,new V(),time)
    if(g.age<1.3*(g.much||1)&&Math.random()<dt*26){const n=e.bone.neck.getWorldPosition(new V());this.blood(n,4,undefined,2.6*(.3+.7*jet))}
    if(!g.rest&&Math.random()<dt*10)this.blood(g.p,2,undefined,.2)
   }
  }
 }
 clear(){for(const g of this.list){g.t.remove();g.e.bent=null;whole(g.e)}this.list=[]}
}
