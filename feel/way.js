// The way somewhere: finds a path over roads, open ground and water, and draws it in the world as letters carried low over the ground.
import * as THREE from 'three'
import {atlas,ROWS} from './ascii.js'
import {state,save} from './state.js'
const G=4,V=THREE.Vector3
export class Way{
 constructor(scene,map){
  this.scene=scene;this.map=map;this.w=Math.ceil(map.width/G);this.h=Math.ceil(map.depth/G);this.path=null;this.t=0;this.moor=[]
  // 0 nothing can pass, 1 on foot, 2 by canoe. cost: roads are quick, slopes are slow.
  const n=this.w*this.h,K=this.kind=new Uint8Array(n),C=this.cost=new Float32Array(n)
  for(let j=0;j<this.h;j++)for(let i=0;i<this.w;i++){
   const x=(i+.5)*G,z=(j+.5)*G,k=j*this.w+i,h=map.height(x,z);let road=0;for(const [a,b] of [[0,0],[1.4,0],[-1.4,0],[0,1.4],[0,-1.4]])road=Math.max(road,map.road(x+a,z+b))
   if(x<8||z<8||x>map.width-8||z>map.depth-8)continue
   if(road>.4){K[k]=1;C[k]=1}else if(h<-.5){K[k]=2;C[k]=1.5}else if(map.open(x,z)){K[k]=1;C[k]=1.9+3*map.slope(x,z)}
  }
  this.body=this.flood(2);this.shore();this.trail()
 }
 // Number every connected piece, so islands and lakes can be told apart.
 flood(kind){
  const {w,h,kind:K}=this,id=new Int32Array(w*h),size=[0];let n=0;const stack=[]
  for(let s=0;s<K.length;s++)if(K[s]===kind&&!id[s]){n++;size[n]=0;id[s]=n;stack.push(s);while(stack.length){const k=stack.pop();size[n]++;const i=k%w;for(const q of [i?k-1:-1,i<w-1?k+1:-1,k-w,k+w])if(q>=0&&q<K.length&&K[q]===kind&&!id[q]){id[q]=n;stack.push(q)}}}
  return {id,size}
 }
 // Where canoes lie: at least one on every island, then spread along the coast.
 shore(){
  const {w,h,kind:K,map,body}=this,land=this.flood(1),list=[]
  for(let j=3;j<h-3;j++)for(let i=3;i<w-3;i++){
   const k=j*w+i;if(K[k]!==1||land.size[land.id[k]]<9)continue
   for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const q=k+a+b*w,far=k+3*a+3*b*w;if(K[q]===2&&K[far]===2&&body.size[body.id[q]]>260){
    const x=(i+.5)*G,z=(j+.5)*G;if(map.road(x,z)>.15||map.slope(x,z)>.5)break
    let d=0;while(d<8&&map.height(x+a*d,z+b*d)>-.25)d+=.25;list.push({x:x+a*d,z:z+b*d,yaw:Math.atan2(a,b),out:[a,b],land:land.id[k],sea:body.id[q],k});break}}
  }
  const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),take=m=>{if(this.moor.every(o=>near(o,m)>40))this.moor.push(m)}
  // The places people sail to come first.
  for(const s of map.sites)if(['port','gate'].includes(s.icon)||['Blind Reef','Red Basin','White Bell','Split Lantern','Briar Isle','Puppet Isle','Moonwell Grotto','Empty Graves','Tide Pool'].includes(s.name)){const c=list.filter(m=>near(m,{x:s.x,z:s.y})>s.r*.5).sort((a,b)=>near(a,{x:s.x,z:s.y})-near(b,{x:s.x,z:s.y}))[0];if(c&&near(c,{x:s.x,z:s.y})<90)take(c)}
  const seen=new Set(this.moor.map(m=>m.land+':'+m.sea));for(const m of list)if(!seen.has(m.land+':'+m.sea)){seen.add(m.land+':'+m.sea);take(m)}
  for(const m of list)if(this.moor.every(o=>near(o,m)>170))this.moor.push(m)
  this.dock=new Uint8Array(w*h);for(const m of this.moor)this.mark(m.x,m.z,1)
 }
 mark(x,z,v){const i=x/G|0,j=z/G|0;for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++){const p=i+a,q=j+b;if(p>=0&&q>=0&&p<this.w&&q<this.h)this.dock[q*this.w+p]=v}}
 cell(x,z){return Math.max(0,Math.min(this.h-1,z/G|0))*this.w+Math.max(0,Math.min(this.w-1,x/G|0))}
 // The closest place someone can stand or float.
 snap(x,z){const i=x/G|0,j=z/G|0;let best=-1,d=1e9;for(let r=0;r<14&&best<0;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;const p=i+a,q=j+b;if(p<0||q<0||p>=this.w||q>=this.h)continue;const k=q*this.w+p;if(this.kind[k]&&a*a+b*b<d){d=a*a+b*b;best=k}}return best}
 find(x0,z0,x1,z1){
  const {w,h,kind:K,cost:C,dock}=this,n=w*h,s=this.snap(x0,z0),e=this.snap(x1,z1);if(s<0||e<0)return null
  const own=state.canoe&&new Set((()=>{const l=[],i=state.canoe[0]/G|0,j=state.canoe[1]/G|0;for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++)l.push((j+b)*w+i+a);return l})())
  const g=new Float32Array(n).fill(1e9),from=new Int32Array(n).fill(-1),heap=[],F=[],ex=e%w,ez=e/w|0
  const H=k=>Math.hypot(k%w-ex,(k/w|0)-ez),push=(k,f)=>{let i=heap.length;heap.push(k);F.push(f);while(i){const p=i-1>>1;if(F[p]<=f)break;heap[i]=heap[p];F[i]=F[p];i=p}heap[i]=k;F[i]=f},pop=()=>{const top=heap[0],k=heap.pop(),f=F.pop();if(heap.length){let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&F[c+1]<F[c])c++;if(F[c]>=f)break;heap[i]=heap[c];F[i]=F[c];i=c}heap[i]=k;F[i]=f}return top}
  g[s]=0;push(s,H(s));const done=new Uint8Array(n)
  while(heap.length){
   const k=pop();if(k===e)break;if(done[k])continue;done[k]=1;const i=k%w,j=k/w|0
   for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){if(!a&&!b)continue;const p=i+a,q=j+b;if(p<0||q<0||p>=w||q>=h)continue;const m=q*w+p;if(!K[m]||done[m])continue
    if(a&&b&&(!K[j*w+p]||!K[q*w+i]))continue
    let c=(a&&b?1.414:1)*(C[k]+C[m])/2;if(K[k]===1&&K[m]===2){if(!dock[k]&&!own?.has(k))continue;c+=22}else if(K[k]===2&&K[m]===1)c+=5
    if(g[k]+c<g[m]){g[m]=g[k]+c;from[m]=k;push(m,g[m]+H(m))}}
  }
  if(from[e]<0&&e!==s)return null
  let list=[];for(let k=e;k>=0;k=from[k])list.push([(k%w+.5)*G,((k/w|0)+.5)*G,K[k]===2])
  list.reverse();for(let r=0;r<3;r++)list=list.map((p,i)=>i&&i<list.length-1?[(list[i-1][0]+2*p[0]+list[i+1][0])/4,(list[i-1][1]+2*p[1]+list[i+1][1])/4,p[2]]:p)
  return list
 }
 get target(){return state.way}
 set(x,z){const k=this.snap(x,z);if(k<0)return false;state.way=[(k%this.w+.5)*G,((k/this.w|0)+.5)*G];this.path=null;this.late=0;save();return true}
 clear(){state.way=null;this.path=null;save()}
 plan(p){if(!state.way)return this.path=null;this.path=this.find(p.x,p.z,...state.way);this.at=0;this.lost=!this.path;return this.path}
 trail(){
  const n=this.n=460,g=new THREE.BufferGeometry();this.P=new Float32Array(n*3);this.A=new Float32Array(n*2);g.setAttribute('position',new THREE.BufferAttribute(this.P,3));g.setAttribute('a',new THREE.BufferAttribute(this.A,2))
  this.u={time:{value:0},atlas:{value:atlas},scale:{value:1},show:{value:0},color:{value:new THREE.Color('#f0b43c')}}
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,uniforms:this.u,
   vertexShader:`attribute vec2 a;uniform float time,scale,show;varying float vA,vK;void main(){vK=floor(fract(a.y*7.31+floor(time*1.5+a.y*9.)*.37)*16.);
    float beat=pow(.5+.5*sin(a.x*.42-time*3.4),3.),side=a.y*6.283;vec3 p=position;p.x+=cos(side)*.2+sin(time*1.1+a.x*.6)*.14;p.z+=sin(side)*.2+cos(time*.9+a.x*.5)*.14;p.y+=.16+.34*fract(a.y*5.)*beat+.05*sin(time*2.+side);
    vA=show*(.45+.55*beat)*smoothstep(.3,1.4,a.x)*smoothstep(44.,20.,a.x);vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=scale*(.17+.15*beat)/-q.z;}`,
   fragmentShader:'uniform vec3 color;uniform sampler2D atlas;varying float vA,vK;void main(){vec2 u=gl_PointCoord;if(vA<.03||texture2D(atlas,vec2((vK+u.x)/16.,(3.+1.-u.y)/'+ROWS.toFixed(1)+')).r<.35)discard;gl_FragColor=vec4(color,vA);\n#include <colorspace_fragment>\n}'})
  this.points=new THREE.Points(g,m);this.points.frustumCulled=false;this.points.renderOrder=6;this.points.visible=false;this.scene.add(this.points)
 }
 update(dt,p,world,quiet,px){
  this.u.time.value+=dt;this.u.scale.value=px;const on=!!state.way&&!quiet
  this.u.show.value+=((on&&this.path?1:0)-this.u.show.value)*Math.min(1,dt*2.5);this.points.visible=this.u.show.value>.01;if(!state.way)return
  if(Math.hypot(p.x-state.way[0],p.z-state.way[1])<7){this.clear();this.onArrive?.();return}
  this.late=(this.late||0)-dt;if(!this.path){if(!this.lost||this.late<=0){this.late=4;this.plan(p)}if(!this.path)return}
  // Nearest point ahead on the path.
  let best=this.at,d=1e9;for(let i=Math.max(0,this.at-6);i<Math.min(this.path.length,this.at+30);i++){const q=this.path[i],r=Math.hypot(q[0]-p.x,q[1]-p.z);if(r<d){d=r;best=i}}this.at=best
  if(d>16&&this.late<=0){this.late=3;this.plan(p);return}
  this.tick=(this.tick||0)-dt;if(this.tick>0||!on)return;this.tick=.1
  let i=best,x=this.path[i][0],z=this.path[i][1],s=0,k=0,left=0;const last=this.path.length-1
  // Letters keep their place on the path while you walk along it.
  let along=best*G;while(k<this.n){const step=.1;if(i>=last)break;const a=this.path[i],b=this.path[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1])||1;while(left<len&&k<this.n){const f=left/len;x=a[0]+(b[0]-a[0])*f;z=a[1]+(b[1]-a[1])*f;const key=Math.round((along+left)*5);this.P.set([x,Math.max(world.height(x,z),.02),z],k*3);this.A.set([s,(Math.sin(key*12.9898)*43758.5453)%1+1],k*2);k++;left+=step;s+=step}left-=len;along+=len;i++}
  for(let q=k;q<this.n;q++)this.A[q*2]=99
  this.points.geometry.attributes.position.needsUpdate=this.points.geometry.attributes.a.needsUpdate=true
 }
}
