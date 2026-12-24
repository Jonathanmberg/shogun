// The way somewhere: finds a path over roads, open ground and water, and shows it in the world as gusts of wind that run along it.
import * as THREE from 'three'
import {atlas,ROWS} from './ascii.js'
import {state,save} from './state.js'
const G=4,V=THREE.Vector3,GUSTS=3,STREAKS=4,GLYPHS=48
const NONE=[]
export class Way{
 constructor(scene,map){
  this.scene=scene;this.map=map;this.w=Math.ceil(map.width/G);this.h=Math.ceil(map.depth/G);this.path=null;this.t=0;this.moor=[]
  // 0 nothing can pass, 1 on foot, 2 by canoe. cost: roads are quick, slopes are slow.
  const n=this.w*this.h,K=this.kind=new Uint8Array(n),C=this.cost=new Float32Array(n)
  for(let j=0;j<this.h;j++)for(let i=0;i<this.w;i++){
   const x=(i+.5)*G,z=(j+.5)*G,k=j*this.w+i,h=map.height(x,z);let road=0;for(const [a,b] of [[0,0],[1.4,0],[-1.4,0],[0,1.4],[0,-1.4]])road=Math.max(road,map.road(x+a,z+b))
   if(x<8||z<8||x>map.width-8||z>map.depth-8)continue
   if(road>.4){K[k]=1;C[k]=1}else if(h<-.5){K[k]=2;C[k]=1.5}else if(map.open(x,z)){K[k]=1;C[k]=3.2+5*map.slope(x,z)}
  }
  // A creek cut into the land has banks too steep to climb out of: only its bridges cross it.
  for(const c of map.creeks||[]){const P=c.points||[],R=(c.half||1.7)+1.5
   for(let n=1;n<P.length;n++){const [ax,az]=P[n-1],[bx,bz]=P[n],L=Math.hypot(bx-ax,bz-az)||1
    for(let j=Math.floor((Math.min(az,bz)-R)/G);j<=Math.floor((Math.max(az,bz)+R)/G);j++)for(let i=Math.floor((Math.min(ax,bx)-R)/G);i<=Math.floor((Math.max(ax,bx)+R)/G);i++){if(i<0||j<0||i>=this.w||j>=this.h)continue
     const x=(i+.5)*G,z=(j+.5)*G,t=Math.max(0,Math.min(1,((x-ax)*(bx-ax)+(z-az)*(bz-az))/L/L));if(Math.hypot(ax+(bx-ax)*t-x,az+(bz-az)*t-z)>R)continue
     const dk=this.deck();if((c.bridges||[]).some(b=>Math.hypot(b[0]-x,b[1]-z)<7)&&C[j*this.w+i]<=1&&!(dk&&Math.hypot(dk.at[0]-x,dk.at[1]-z)<9&&Math.abs(dk.local(x,z)[1])>2.2))continue
     // A ford: wade across, about twice the time of a road.
     if((c.fords||[]).some(f=>Math.hypot(f[0]-x,f[1]-z)<5.5)){K[j*this.w+i]=1;C[j*this.w+i]=2;continue}
     K[j*this.w+i]=0}}}
  this.body=this.flood(2);this.shore();this.trail();this.isles()
 }
 // Every piece of dry land cut off by water is its own region. The biggest one is the mainland; an island counts as open only once you have stood on it.
 isles(){const {w,h,map}=this,dry=new Uint8Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++)dry[j*w+i]=map.height((i+.5)*G,(j+.5)*G)>-.2?1:0
  const save_=this.kind;this.kind=dry;this.isle=this.flood(1);this.kind=save_;let big=1;for(let n=1;n<this.isle.size.length;n++)if(this.isle.size[n]>this.isle.size[big])big=n;this.main=big}
 isleAt(x,z){return this.isle.id[this.cell(x,z)]}
 // Can you get here at all: on foot over the mainland, or from a beach where a canoe lands?
 reach(x,z){const F=this.feet||=(()=>{const {id,size}=this.flood(1),ok=new Set(this.moor.map(m=>id[m.k]));let big=1;for(let n=1;n<size.length;n++)if(size[n]>size[big])big=n;ok.add(big);return {id,ok}})();return F.ok.has(F.id[this.cell(x,z)])}
 // Open: the mainland, an island you have walked on, or one where you found a named place (old saves).
 isleOpen(x,z){const n=this.isleAt(x,z);return !n||n===this.main||!!state.flags['isle:'+n]||this.map.sites.some(s=>state.found.includes(s.name)&&this.isleAt(s.x,s.y)===n)}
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
  for(const s of map.sites)if(['port','gate','rock'].includes(s.icon)||['Blind Reef','Red Basin','White Bell','Split Lantern','Briar Isle','Puppet Isle','Moonwell Grotto','Empty Graves','Tide Pool'].includes(s.name)){const c=list.filter(m=>near(m,{x:s.x,z:s.y})>s.r*.5).sort((a,b)=>near(a,{x:s.x,z:s.y})-near(b,{x:s.x,z:s.y}))[0];if(c&&near(c,{x:s.x,z:s.y})<90)take(c)}
  const seen=new Set(this.moor.map(m=>m.land+':'+m.sea));for(const m of list)if(!seen.has(m.land+':'+m.sea)){seen.add(m.land+':'+m.sea);take(m)}
  // Then along every coast, close enough that no beach leaves you stuck (Jonathan, 2026-12-24: "more boats around too"; 170 m apart before, on the wider map).
  for(const m of list)if(this.moor.every(o=>near(o,m)>82))this.moor.push(m)
  this.dock=new Uint8Array(w*h);for(const m of this.moor)this.mark(m.x,m.z,1)
 }
 mark(x,z,v){const i=x/G|0,j=z/G|0;for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++){const p=i+a,q=j+b;if(p>=0&&q>=0&&p<this.w&&q<this.h)this.dock[q*this.w+p]=v}}
 cell(x,z){return Math.max(0,Math.min(this.h-1,z/G|0))*this.w+Math.max(0,Math.min(this.w-1,x/G|0))}
 // The closest place someone can stand or float.
 snap(x,z){const i=x/G|0,j=z/G|0;let best=-1,d=1e9;for(let r=0;r<14&&best<0;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;const p=i+a,q=j+b;if(p<0||q<0||p>=this.w||q>=this.h)continue;const k=q*this.w+p;if(this.kind[k]&&a*a+b*b<d){d=a*a+b*b;best=k}}return best}
 // Ground that is barred for now: the toll bridge while Genzō lives (the bar is down, the rails hold you in). Cells over the deck and the bar.
 // The toll bridge deck in its own frame: lx along the road, lz across it. Same placement as stories.js tollBridge().
 deck(){
  if(this.deck_!==undefined)return this.deck_
  const c=(this.map.creeks||[]).find(k=>/Toll/.test(k.name))||(this.map.creeks||[])[0];if(!c?.bridges?.[0])return this.deck_=null
  const at=c.bridges[0],r=[[748.3,491.3],[755.8,490.4]],ang=Math.atan2(-(r[1][1]-r[0][1]),r[1][0]-r[0][0]),zr=r[0][1]+(r[1][1]-r[0][1])*(at[0]-r[0][0])/(r[1][0]-r[0][0]),bx=at[0],bz=(zr+at[1])/2+.5,ca=Math.cos(ang),sa=Math.sin(ang)
  return this.deck_={at,bx,bz,ca,sa,half:4.15,local:(x,z)=>[(x-bx)*ca-(z-bz)*sa,(x-bx)*sa+(z-bz)*ca],world:(lx,lz)=>[bx+ca*lx+sa*lz,bz-sa*lx+ca*lz]}
 }
 shut(){
  if(state.flags['sin:Greed'])return null
  if(!this.toll){const c=(this.map.creeks||[]).find(k=>/Toll/.test(k.name))||(this.map.creeks||[])[0],at=c?.bridges?.[0]||[750,490],r=[[748.3,491.3],[755.8,490.4]],ang=Math.atan2(-(r[1][1]-r[0][1]),r[1][0]-r[0][0]),zr=r[0][1]+(r[1][1]-r[0][1])*(at[0]-r[0][0])/(r[1][0]-r[0][0]),bx=at[0],bz=(zr+at[1])/2+.5,ca=Math.cos(ang),sa=Math.sin(ang)
   this.toll=new Set();for(let j=Math.floor((bz-12)/G);j<=Math.floor((bz+12)/G);j++)for(let i=Math.floor((bx-12)/G);i<=Math.floor((bx+12)/G);i++){const dx=(i+.5)*G-bx,dz=(j+.5)*G-bz,lx=dx*ca-dz*sa,lz=dx*sa+dz*ca;if(lx>-5.8&&lx<4.6&&Math.abs(lz)<3.2)this.toll.add(j*this.w+i)}}
  return this.toll}
 find(x0,z0,x1,z1){
  const {w,h,kind:K,cost:C,dock}=this,n=w*h,s=this.snap(x0,z0),e=this.snap(x1,z1);if(s<0||e<0)return null
  const own=state.canoe&&new Set((()=>{const l=[],i=state.canoe[0]/G|0,j=state.canoe[1]/G|0;for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++)l.push((j+b)*w+i+a);return l})())
  const shut=this.shut()
  const g=new Float32Array(n).fill(1e9),from=new Int32Array(n).fill(-1),heap=[],F=[],ex=e%w,ez=e/w|0
  const H=k=>Math.hypot(k%w-ex,(k/w|0)-ez),push=(k,f)=>{let i=heap.length;heap.push(k);F.push(f);while(i){const p=i-1>>1;if(F[p]<=f)break;heap[i]=heap[p];F[i]=F[p];i=p}heap[i]=k;F[i]=f},pop=()=>{const top=heap[0],k=heap.pop(),f=F.pop();if(heap.length){let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&F[c+1]<F[c])c++;if(F[c]>=f)break;heap[i]=heap[c];F[i]=F[c];i=c}heap[i]=k;F[i]=f}return top}
  g[s]=0;push(s,H(s));const done=new Uint8Array(n)
  while(heap.length){
   const k=pop();if(k===e)break;if(done[k])continue;done[k]=1;const i=k%w,j=k/w|0
   for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){if(!a&&!b)continue;const p=i+a,q=j+b;if(p<0||q<0||p>=w||q>=h)continue;const m=q*w+p;if(!K[m]||done[m]||shut?.has(m))continue
    if(a&&b&&(!K[j*w+p]||!K[q*w+i]))continue
    let c=(a&&b?1.414:1)*(C[k]+C[m])/2;if(K[k]===1&&K[m]===2){if(!dock[k]&&!own?.has(k))continue;c+=22}else if(K[k]===2&&K[m]===1)c+=5
    if(g[k]+c<g[m]){g[m]=g[k]+c;from[m]=k;push(m,g[m]+H(m))}}
  }
  if(from[e]<0&&e!==s)return null
  let list=[];for(let k=e;k>=0;k=from[k])list.push([(k%w+.5)*G,((k/w|0)+.5)*G,K[k]===2])
  list.reverse();for(let r=0;r<3;r++)list=list.map((p,i)=>i&&i<list.length-1?[(list[i-1][0]+2*p[0]+list[i+1][0])/4,(list[i-1][1]+2*p[1]+list[i+1][1])/4,p[2]]:p)
  // Pull every point onto the middle of the road it is on, so the line follows the road through curves and gates.
  const {map}=this;list=list.map((q,i)=>{if(!i||i===list.length-1||q[2]||map.road(q[0],q[1])<.2)return q;let bx=q[0],bz=q[1],bv=map.road(bx,bz);for(let r=.5;r<=3.5;r+=.5)for(let a=0;a<16;a++){const x=q[0]+Math.cos(a*.3927)*r,z=q[1]+Math.sin(a*.3927)*r,v=map.road(x,z)-r*.012;if(v>bv&&!shut?.has(this.cell(x,z))){bv=v;bx=x;bz=z}}return [bx,bz,q[2]]})
  for(let r=0;r<2;r++)list=list.map((p,i)=>i&&i<list.length-1?[(list[i-1][0]+2*p[0]+list[i+1][0])/4,(list[i-1][1]+2*p[1]+list[i+1][1])/4,p[2]]:p)
  // Over the toll bridge the line runs down the middle of the deck, on and off at its two ends, never over a rail (QA r2c).
  const dk=this.deck();if(dk&&!shut){const E=dk.half+1.6,on=q=>{const [lx,lz]=dk.local(q[0],q[1]);return Math.abs(lx)<E&&Math.abs(lz)<4.5}
   const i0=list.findIndex(on);if(i0>=0){let i1=i0;while(i1+1<list.length&&on(list[i1+1]))i1++
    if(i0>0&&i1<list.length-1){const a=dk.local(...list[i0-1])[0]<0?-1:1,b=dk.local(...list[i1+1])[0]<0?-1:1,mid=[];if(a!==b){for(let lx=a*E;a<0?lx<=-a*E:lx>=-a*E;lx-=a)mid.push([...dk.world(lx,0),false]);list.splice(i0,i1-i0+1,...mid)}}
    else if(i0===0||i1===list.length-1)for(let i=i0;i<=i1;i++){const [lx]=dk.local(...list[i]);list[i]=[...dk.world(lx,0),false]}}}
  return list
 }
 get target(){return state.way}
 set(x,z,hand=false){const k=this.snap(x,z);if(k<0)return false;this.hand=hand;state.way=[(k%this.w+.5)*G,((k/this.w|0)+.5)*G];this.path=null;this.late=0;save();return true}
 clear(){state.way=null;this.path=null;this.hand=false;save()}
 // The tracked goal always has a line to it unless you stand at it. want() gives where it is; a point picked by hand on the map wins until reached.
 keep(p){const n=this.isleAt(p.x,p.z);if(n&&n!==this.main&&!state.flags['isle:'+n])state.flags['isle:'+n]=true
  const t=this.want?.();if(!t){if(state.way&&!this.hand)this.clear();return}const far=Math.hypot(p.x-t[0],p.z-t[1])>12,w=state.way
  if(!w){if(far&&this.set(...t))this.plan(p);return}
  if(!this.hand&&Math.hypot(w[0]-t[0],w[1]-t[1])>8&&this.set(...t))this.plan(p)}
 // Something was pressed on the map: the wind turns at once.
 follow(p){this.hand=false;const t=this.want?.();if(t&&Math.hypot(p.x-t[0],p.z-t[1])>12&&this.set(...t))this.plan(p);else if(!t)this.clear()}
 plan(p){if(!state.way)return this.path=null;this.path=this.find(p.x,p.z,...state.way);this.at=0;this.lost=!this.path;return this.path}
 // The way is shown by the wind: every second or two a short gust of pale strokes rushes low along the next stretch of the path, and the grass leans with it.
 // Nothing stays on the ground between gusts. Each stroke is a ribbon of small letters ('-', '~', '`', ',') turned along the way it blows.
 trail(){
  const n=this.n=GUSTS*STREAKS*GLYPHS,g=new THREE.BufferGeometry();this.P=new Float32Array(n*3);this.A=new Float32Array(n*4);g.setAttribute('position',new THREE.BufferAttribute(this.P,3));g.setAttribute('a',new THREE.BufferAttribute(this.A,4))
  this.gusts=[];this.next=.4
  this.u={me:{value:new THREE.Vector2()},time:{value:0},atlas:{value:atlas},scale:{value:1},show:{value:0},color:{value:new THREE.Color('#b4d8ff')}}
  // Two passes over the same letters: a soft dark rim first, so a stroke stays readable over pale grass, then the pale letters themselves, added on top.
  const mk=halo=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,blending:halo?THREE.NormalBlending:THREE.AdditiveBlending,uniforms:this.u,
   vertexShader:`attribute vec4 a;uniform float scale,show;varying float vA,vK;varying vec2 vR;void main(){vA=a.x*show;vK=a.y;
    vec4 q=modelViewMatrix*vec4(position,1.),P=projectionMatrix*q,R=projectionMatrix*(modelViewMatrix*vec4(position+vec3(a.z,0.,a.w),1.));
    vec2 d=R.xy/R.w-P.xy/P.w;d.x*=projectionMatrix[1][1]/projectionMatrix[0][0];if(d.x<0.)d=-d;float l=length(d);vR=l>1e-6?d/l:vec2(1.,0.);
    gl_Position=projectionMatrix*vec4(q.xyz*(1.-min(1.4,-q.z*.5)/length(q.xyz)),1.);gl_PointSize=vA<.01?0.:min(scale*.17/-q.z,26.);}`,
   fragmentShader:'uniform vec3 color;uniform sampler2D atlas;varying float vA,vK;varying vec2 vR;float ink(vec2 u){float row=floor(vK/16.),col=vK-row*16.;u=clamp(u,.02,.98);return texture2D(atlas,vec2((col+u.x)/16.,('+ROWS.toFixed(1)+'-1.-row+u.y)/'+ROWS.toFixed(1)+')).r;}'
    +'void main(){vec2 p=vec2(gl_PointCoord.x-.5,.5-gl_PointCoord.y),u=vec2(dot(p,vR),dot(p,vec2(-vR.y,vR.x)))+.5;if(vA<.01||u.x<0.||u.y<0.||u.x>1.||u.y>1.)discard;'
    +(halo?'float k=0.;for(int i=0;i<8;i++){float t=float(i)*.785;k=max(k,ink(u+vec2(cos(t),sin(t))*.1));}k=max(k,ink(u));gl_FragColor=vec4(0.,.012,.03,min(1.,vA*1.1)*smoothstep(.12,.45,k));'
     :'gl_FragColor=vec4(color,min(1.,vA*1.15)*smoothstep(.18,.6,ink(u)));')+'\n#include <colorspace_fragment>\n}'})
  this.points=new THREE.Points(g,mk(false));this.points.frustumCulled=false;this.points.renderOrder=6;this.points.visible=false;this.scene.add(this.points)
  this.halo=new THREE.Points(g,mk(true));this.halo.frustumCulled=false;this.halo.renderOrder=5;this.halo.visible=false;this.scene.add(this.halo)
 }
 // Distance along the path to a point on it, and back: arc lengths are kept per path.
 along(){const p=this.path||NONE;if(this.cum?.of===p)return this.cum;const c=new Float32Array(p.length);for(let i=1;i<p.length;i++)c[i]=c[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);c.of=p;return this.cum=c}
 spot(s,o){const p=this.path,c=this.cum,n=p.length-1;if(s<=0||n<1){const b=p[Math.min(1,n)],a=p[0],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;o.x=a[0];o.z=a[1];o.dx=(b[0]-a[0])/l;o.dz=(b[1]-a[1])/l;o.wet=a[2];return o}
  let lo=0,hi=n;if(s>=c[n])lo=n-1;else while(hi-lo>1){const m=lo+hi>>1;if(c[m]<=s)lo=m;else hi=m}
  const a=p[lo],b=p[lo+1],l=c[lo+1]-c[lo]||1,f=Math.min(1,(s-c[lo])/l);o.x=a[0]+(b[0]-a[0])*f;o.z=a[1]+(b[1]-a[1])*f;o.dx=(b[0]-a[0])/l;o.dz=(b[1]-a[1])/l;o.wet=a[2]&&b[2];return o}
 // A gust: two to four long strokes that snake side to side as they go (each its own phase, so they weave), born beside or a little ahead of you, rushing 15-25 m down the way.
 gust(p){const c=this.along(),me=c[this.at]||0,o=this.spot(me,{}),lp=Math.max(-6,Math.min(6,(p.x-o.x)*-o.dz+(p.z-o.z)*o.dx)),room=c[c.length-1]-me-3;if(room<6)return false
  const R=Math.random,side=(R()<.5?-1:1)*(.5+R()*1.1),D=Math.min(room,25+R()*15),speed=14+R()*4,streaks=[]
  for(let k=0,n=2+(R()*3|0);k<n;k++)streaks.push({lat:side+(k-n/2+R()*.6)*.75,h:.45+R()*1,len:7.5+R()*6,delay:R()*.35,amp:.4+R()*.4,kk:6.283/(2.8+R()*2.4),om:4+R()*2.5,ph:R()*6.283,ph2:R()*6.283,seed:R()*100,bright:.55+R()*.45})
  this.gusts.push({age:0,lp,s0:me+(R()-.2)*2.5,D,dur:D/speed+.35,streaks,side});if(this.gusts.length>GUSTS)this.gusts.shift();return true}
 draw(dt,world,fade){
  if(this.cum?.of!==this.path){this.along();this.gusts.length=0}
  const o=this.o_||={},P=this.P,A=this.A,tide=world.u?.tide?.value||0;let k=0,lane=null,best=0
  for(const g of this.gusts){g.age+=dt
   for(const st of g.streaks){const u=Math.max(0,Math.min(1,(g.age-st.delay)/g.dur)),env=Math.min(1,u/.12)*(1-Math.max(0,(u-.62)/.38))**1.5,head=g.s0+g.D*(1-(1-u)**1.7),q=Math.min(1,u*5)
    for(let i=0;i<GLYPHS;i++,k++){const f=i/(GLYPHS-1),s=head-f*st.len*q;let alpha=s<g.s0-.2?0:env*st.bright*fade*(1-f)**.8*Math.min(1,f*9+.35)*.95
     // A loose ribbon, not a ruled line: every letter sits a little off the stroke's centre.
     const j1=Math.sin(st.seed*3.1+i*12.9898)*43758.5453%1,j2=Math.sin(st.seed*1.7+i*78.233)*12345.678%1
     this.spot(s,o);const w=st.amp*Math.sin(s*st.kk-g.age*st.om+st.ph)*Math.min(1,Math.max(0,s-g.s0)/3),lat=st.lat+w+j1*.05+g.lp*Math.max(0,1-(s-g.s0)/7),x=o.x-o.dz*lat,z=o.z+o.dx*lat
     const ground=Math.max(world.height(x,z),tide+.02),h=(o.wet?.4:1)*st.h+.22*Math.sin(s*.5-g.age*2.6+st.ph2)+.5*u*u+j2*.03
     // Letters: a curl at the head, dashes in the body, specks at the tail; some flicker as it goes.
     const r=Math.abs(Math.sin((st.seed+i*7.13+Math.floor(g.age*14)*.37)*43.17))%1,ch=f<.1?(r<.6?35:32):f<.7?(r<.62?32:r<.85?35:42):(r<.35?21:r<.6?17:r<.8?18:16)
     P[k*3]=x;P[k*3+1]=ground+h;P[k*3+2]=z;A[k*4]=alpha;A[k*4+1]=ch;A[k*4+2]=o.dx;A[k*4+3]=o.dz}
    if(env*st.bright>best&&u>0&&u<1){best=env*st.bright;lane=[head,st.lat,g]}}
   for(let i=g.streaks.length*GLYPHS;i<STREAKS*GLYPHS;i++,k++)A[k*4]=0}
  for(;k<this.n;k++)A[k*4]=0
  this.gusts=this.gusts.filter(g=>g.age<g.dur+.5)
  this.points.geometry.attributes.position.needsUpdate=this.points.geometry.attributes.a.needsUpdate=true
  // The grass bends along the way under the front of the strongest stroke.
  const L=world.u?.lane,W=world.u?.laneW;if(!L)return
  if(lane){const [s,lat0,g]=lane,lat=lat0+g.lp*Math.max(0,1-(s-g.s0)/7),a=this.spot(s,{}),b=this.spot(s-5,{});L.value.set(b.x-b.dz*lat,b.z+b.dx*lat,a.x-a.dz*lat,a.z+a.dx*lat);W.value.set(a.dx,a.dz,2.*best*fade)}else W.value.z*=Math.max(0,1-dt*6)
 }
 update(dt,p,world,quiet,px){
  this.u.time.value+=dt;this.u.scale.value=px;this.u.me.value.set(p.x,p.z);this.keepT=(this.keepT||0)-dt;if(this.keepT<=0){this.keepT=1;this.keep(p)}const on=!!state.way&&!quiet
  this.u.show.value+=((on&&this.path?1:0)-this.u.show.value)*Math.min(1,dt*2.5);this.points.visible=this.halo.visible=this.u.show.value>.01;if(!state.way)return
  if(Math.hypot(p.x-state.way[0],p.z-state.way[1])<7){this.clear();this.onArrive?.();return}
  this.late=(this.late||0)-dt;if(!this.path){if(!this.lost||this.late<=0){this.late=4;this.plan(p)}if(!this.path)return}
  if(!this.path.clear_&&world.push){const out=[];for(let i=0;i<this.path.length-1;i++){const a=this.path[i],b=this.path[i+1],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])));for(let j=0;j<n;j++)out.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n,a[2]])}out.push(this.path[this.path.length-1])
   for(let r=0;r<2;r++)for(const q of out){if(q[2])continue;const o={x:q[0],z:q[1]};world.push(o,.8);world.push(o,.8);q[0]=o.x;q[1]=o.z}
   out.clear_=true;this.at=Math.round(this.at*out.length/this.path.length);this.path=out}
  // Nearest point ahead on the path.
  let best=this.at,d=1e9;for(let i=Math.max(0,this.at-6);i<Math.min(this.path.length,this.at+30);i++){const q=this.path[i],r=Math.hypot(q[0]-p.x,q[1]-p.z);if(r<d){d=r;best=i}}this.at=best
  if(d>16&&this.late<=0){this.late=3;this.plan(p);return}
  // Gusts only while you are well away from the goal, and never in a fight (quiet).
  const far=Math.hypot(p.x-state.way[0],p.z-state.way[1]),fade=Math.min(1,Math.max(0,(far-12)/8))
  this.next-=dt;if(this.next<=0){this.next=on&&far>12&&this.gust(p)?1.2+Math.random()*1.3:.3}
  this.draw(dt,world,fade)
 }
}
