// Position-based cloth. Pinned rows follow a bone, the rest falls, swings and collides.
import * as THREE from 'three'
export class Cloth{
 constructor({cols,rows,closed=true,rest,pinned=1,material,drag=.985,shape=0,passes=5}){
  Object.assign(this,{cols,rows,closed,pinned,drag,shape,passes})
  const n=this.n=cols*rows
  this.rest=new Float32Array(n*3);this.p=new Float32Array(n*3);this.q=new Float32Array(n*3);this.goal=new Float32Array(n*3)
  const v=new THREE.Vector3(),links=[],index=[]
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)rest(i/(closed?cols:cols-1),j/(rows-1),v).toArray(this.rest,(j*cols+i)*3)
  const link=(a,b,k)=>links.push([a,b,Math.hypot(...[0,1,2].map(e=>this.rest[a*3+e]-this.rest[b*3+e])),k])
  const wrap=closed?cols:cols-1
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const a=j*cols+i,next=j*cols+(i+1)%cols
   if(i<wrap)link(a,next,.9)
   if(j+1<rows){link(a,a+cols,1);if(i<wrap){link(a,next+cols,.35);link(next,a+cols,.35)}}
   if(j+2<rows)link(a,a+2*cols,.12)
  }
  this.links=links.filter(([a,b])=>a>=pinned*cols||b>=pinned*cols)
  // The seam column is duplicated so glyph rows stay continuous.
  const w=this.w=closed?cols+1:cols
  const uv=new Float32Array(w*rows*2)
  for(let j=0;j<rows;j++){
   let along=0
   for(let i=0;i<w;i++){
    const a=(Math.min(j+0,rows-1))*cols+i%cols,m=Math.floor(rows*.6)*cols
    if(i)along+=Math.hypot(...[0,1,2].map(e=>this.rest[(m+i%cols)*3+e]-this.rest[(m+i-1)*3+e]))
    let down=0
    for(let k=1;k<=j;k++)down+=Math.hypot(...[0,1,2].map(e=>this.rest[(k*cols+i%cols)*3+e]-this.rest[((k-1)*cols+i%cols)*3+e]))
    uv.set([along,-down],(j*w+i)*2)
    if(j+1<rows&&i+1<w){const b=j*w+i;index.push(b,b+w,b+1,b+1,b+w,b+w+1)}
   }
  }
  const g=this.geometry=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(w*rows*3),3))
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(index)
  this.mesh=new THREE.Mesh(g,material)
  this.mesh.castShadow=this.mesh.receiveShadow=true;this.mesh.frustumCulled=false
  this.v=v;this.first=true;this.floor=.03
 }
 place(pos,quat){
  const {v,rest,goal,n}=this
  // A jump no body can make in one frame (a teleport, a cut to a new shot) would fling the cloth: start it hanging instead.
  if(this.was&&Math.abs(pos.x-this.was.x)+Math.abs(pos.y-this.was.y)+Math.abs(pos.z-this.was.z)>.8)this.first=true;(this.was||=pos.clone()).copy(pos)
  for(let i=0;i<n;i++)v.fromArray(rest,i*3).applyQuaternion(quat).add(pos).toArray(goal,i*3)
  if(this.first){this.p.set(goal);this.q.set(goal);this.first=false;this.moved=true}
 }
 shift(d,kick){
  for(let i=0;i<this.n*3;i+=3)for(let e=0;e<3;e++){
   this.moved=true;const s=d.getComponent(e);this.p[i+e]+=s;this.q[i+e]+=s-kick.getComponent(e)*(i/3/this.n)
  }
 }
 // capsules: [ax,ay,az,bx,by,bz,radius,sided]. Sided ones keep each column on its own side,
 // so a fast knee cannot pass through and leave the cloth caught behind it.
 step(dt,wind,capsules,time,air){
  this.moved=true
  const {p,q,goal,n,cols,pinned,links}=this,top=pinned*cols,gravity=-9.8*dt*dt
  for(let i=0;i<n;i++){
   const k=i*3
   if(i<top){for(let e=0;e<3;e++){q[k+e]=p[k+e];p[k+e]=goal[k+e]}continue}
   const gust=.6+.4*Math.sin(time*2.1+p[k]*1.3+p[k+2]*.9+i*.05)
   for(let e=0;e<3;e++){
    const old=p[k+e];const carried=air.getComponent(e)*dt
    // Air moves partly with the body, so a run does not lift the robe flat.
    let vel=carried+(old-q[k+e]-carried)*this.drag
    vel=Math.max(-.12,Math.min(.12,vel))
    p[k+e]=old+vel+(e===1?gravity:wind.getComponent(e)*gust*dt*dt)+(goal[k+e]-old)*this.shape
    q[k+e]=old
   }
  }
  for(let pass=0;pass<this.passes;pass++){
   for(const [a,b,len,s] of links){
    const i=a*3,j=b*3,x=p[j]-p[i],y=p[j+1]-p[i+1],z=p[j+2]-p[i+2],d=Math.sqrt(x*x+y*y+z*z)||1e-6
    const pa=a<top,pb=b<top,f=(d-len)/d*s/(pa||pb?1:2)
    if(!pa){p[i]+=x*f;p[i+1]+=y*f;p[i+2]+=z*f}
    if(!pb){p[j]-=x*f;p[j+1]-=y*f;p[j+2]-=z*f}
   }
   if(pass%2===0)this.collide(capsules,top)
  }
 }
 face(yaw){
  const s=Math.sin(yaw),c=Math.cos(yaw)
  this.out??=new Float32Array(this.cols*2)
  for(let i=0;i<this.cols;i++){const a=i/this.cols*2*Math.PI,x=Math.sin(a),z=Math.cos(a);this.out[i*2]=x*c+z*s;this.out[i*2+1]=z*c-x*s}
 }
 collide(capsules,top){
  const {p,n}=this
  for(let i=top;i<n;i++){
   const k=i*3
   for(const [ax,ay,az,bx,by,bz,r,sided] of capsules){
    const dx=bx-ax,dy=by-ay,dz=bz-az
    const t=Math.max(0,Math.min(1,((p[k]-ax)*dx+(p[k+1]-ay)*dy+(p[k+2]-az)*dz)/(dx*dx+dy*dy+dz*dz)))
    const x=p[k]-ax-dx*t,y=p[k+1]-ay-dy*t,z=p[k+2]-az-dz*t,d=Math.sqrt(x*x+y*y+z*z)
    if(sided){
     const c=i%this.cols*2,ox=this.out[c],oz=this.out[c+1],a=x*ox+z*oz,side=d*d-a*a
     if(side<r*r){const f=Math.min(.03,Math.sqrt(r*r-side)-a);if(f>0){p[k]+=ox*f;p[k+2]+=oz*f}}
     continue
    }
    if(d<r&&d>1e-6){const f=r/d-1;p[k]+=x*f;p[k+1]+=y*f;p[k+2]+=z*f}
   }
   if(p[k+1]<this.floor)p[k+1]=this.floor
  }
 }
 update(){
  // Nothing to redo when the cloth has not stepped since the last frame (PERF: still and far people step every other frame).
  if(this.moved===false)return;this.moved=false
  const {w,rows,cols,p}=this,out=this.geometry.attributes.position
  for(let j=0;j<rows;j++)for(let i=0;i<w;i++){const a=(j*cols+i%cols)*3;out.setXYZ(j*w+i,p[a],p[a+1],p[a+2])}
  out.needsUpdate=true;this.geometry.computeVertexNormals()
  if(!this.closed)return
  const N=this.geometry.attributes.normal,a=new THREE.Vector3(),b=new THREE.Vector3()
  for(let j=0;j<rows;j++){
   a.fromBufferAttribute(N,j*w).add(b.fromBufferAttribute(N,j*w+w-1)).normalize()
   N.setXYZ(j*w,a.x,a.y,a.z);N.setXYZ(j*w+w-1,a.x,a.y,a.z)
  }
 }
}
