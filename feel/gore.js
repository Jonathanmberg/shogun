// What an execution leaves behind. A man opened from the chest up falls apart in two halves;
// a man cut from below loses his head, which flies and rolls. Both are one body drawn twice,
// each copy throwing away what lies on the wrong side of the cut.
import * as THREE from 'three'
import {Fighter} from './fighter.js'
const V=THREE.Vector3,Q=THREE.Quaternion,M=THREE.Matrix4,NECK=1.52,G=9.8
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
 can(e){const r=e.rank;return !(r.boss||r.ghost||r.spirit||r.wet||r.jerks)&&!e.fake}
 // The other half: the same man, posed the same, drawn by itself.
 twin(e){
  const t=new Fighter(e.scene,e.kit,e.look_);t.draw(e.drawn);t.trail.mesh.visible=false;t.bones_=bonesOf(t.root);e.bones_||=bonesOf(e.root)
  t.pos.copy(e.pos);t.yaw=e.yaw;t.dead=0;for(const c of t.cloths)c.first=true
  for(const o of [t.root,...t.props,...t.cloths.map(c=>c.mesh)])o.traverse(k=>k.castShadow=false)
  return t
 }
 copy(e,t){const a=e.bones_,b=t.bones_;for(let i=0;i<a.length;i++){b[i].position.copy(a[i].position);b[i].quaternion.copy(a[i].quaternion);b[i].scale.copy(a[i].scale)}}
 blood(at,n,dir,up=1.2){this.fight.effects.burst(at,{count:n,color:'#d8261c',speed:2.4,dir,up,fall:2.2,life:.9,size:.09})}
 // Stabbed through the chest, the blade dragged up and out: he comes apart down the middle.
 split(e){
  if(!this.can(e))return;const t=this.twin(e),g={kind:'split',e,t,age:0,base:new M(),side:Math.random()<.5?1:-1}
  e.root.traverse(k=>k.castShadow=false)
  e.bent=r=>{const k=ease(g.age/.9);r.updateMatrix();g.base.copy(r.matrix);r.translateX(.34*k*g.side);r.rotateZ(-.75*k*g.side);r.updateMatrix();slice(e,new V(g.side,0,0),0,r.matrix)}
  this.list.push(g)
  const at=this.fight.chest(e);for(let i=0;i<5;i++)this.blood(at.clone().setY(at.y-.5+i*.3),18,undefined,1.6)
 }
 // From a crouch, one cut upward under the jaw. The head goes up and away.
 behead(e,from){
  if(!this.can(e))return;const t=this.twin(e),away=e.pos.clone().sub(from).setY(0).normalize()
  e.root.updateMatrixWorld(true);this.copy(e,t)
  const m0=e.root.matrixWorld.clone(),p0=new V(0,NECK,0).applyMatrix4(m0)
  const g={kind:'head',e,t,age:0,m0,p0,p:p0.clone(),v:away.clone().multiplyScalar(2.3).setY(5.2),q:new Q(),axis:new V(away.z,0,-away.x).normalize(),spin:-11,rest:false}
  // What sat on the head goes with the head; everything else stays with the body.
  const top=g=>['head','neck'].includes(g.bone)
  for(const c of t.cloths)c.mesh.visible=false
  for(const q of t.props)if(!top(q))q.visible=false
  g.hid=e.props.filter(q=>top(q)&&q.visible);for(const q of g.hid)q.visible=false
  slice(t,new V(0,1,0),NECK,m0)
  e.fx.cut.value.set(0,-1,0,-NECK)
  e.root.traverse(k=>k.castShadow=false)
  this.list.push(g);this.blood(p0,40,away,2.4)
 }
 step(dt,time=0){
  for(let i=this.list.length;i--;){
   const g=this.list[i],{e,t}=g;g.age+=dt
   if(e.gone>=1||!this.fight.enemies.includes(e)){t.remove();this.list.splice(i,1);continue}
   t.fx.gone.value=e.fx.gone.value
   if(g.kind==='split'){
    const k=ease(g.age/.9),r=t.root;r.matrixAutoUpdate=true;r.matrix.copy(g.base);r.matrix.decompose(r.position,r.quaternion,r.scale)
    r.translateX(-.34*k*g.side);r.rotateZ(.75*k*g.side);this.copy(e,t);r.updateMatrixWorld(true);r.updateMatrix();slice(t,new V(-g.side,0,0),0,r.matrix)
    t.pos.copy(e.pos);t.drape(dt,new V(),time)
    if(g.age<1.2&&Math.random()<dt*14)this.blood(this.fight.chest(e).setY(e.pos.y+.4+Math.random()*.8),5)
   }else{
    // The head: thrown, spinning, then it rolls to a stop.
    const floor=(this.fight.ground?.(g.p.x,g.p.z)??e.pos.y)+.11
    if(!g.rest){g.v.y-=G*dt;g.p.addScaledVector(g.v,dt);if(g.p.y<floor){g.p.y=floor;if(g.v.y<-2.2){g.v.y*=-.32;g.v.x*=.55;g.v.z*=.55;g.spin*=.5;this.blood(g.p,8,undefined,.4)}else g.rest=true}}
    else{const s=Math.max(0,1-dt*3.2);g.v.multiplyScalar(s);g.spin*=s;g.p.addScaledVector(g.v.setY(0),dt);g.p.y=floor}
    g.q.premultiply(new Q().setFromAxisAngle(g.axis,g.spin*dt))
    const m=new M().makeTranslation(g.p.x,g.p.y,g.p.z).multiply(new M().makeRotationFromQuaternion(g.q)).multiply(new M().makeTranslation(-g.p0.x,-g.p0.y,-g.p0.z)).multiply(g.m0)
    const r=t.root;r.matrixAutoUpdate=false;r.matrix.copy(m);r.updateMatrixWorld(true);slice(t,new V(0,1,0),NECK,m)
    t.pos.copy(g.p);t.drape(dt,new V(),time)
    if(g.age<1.3&&Math.random()<dt*26){const n=e.bone.neck.getWorldPosition(new V());this.blood(n,4,undefined,2.6)}
    if(!g.rest&&Math.random()<dt*10)this.blood(g.p,2,undefined,.2)
   }
  }
 }
 clear(){for(const g of this.list){g.t.remove();g.e.bent=null;whole(g.e)}this.list=[]}
}
