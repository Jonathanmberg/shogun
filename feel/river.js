// Mission 8, "The river" (plan/story-2.md, in the words Jonathan approved): you walk through black water, and everyone you killed comes the other way,
// as many as you really killed. Your sword does nothing. At the end somebody small is waiting.
//  1     the still water under the temple road, and a gate that stands in it
//  2–8   the black water: a stretch for each of the seven. He waits in the gate at its end and says once more what he said last
//  9     the far bank, and a child who builds a tower of stones
// Every light on the water is one of them, with his name on it. It goes out when you have passed him, and when he goes through you.
import * as THREE from 'three'
import {glyphs} from './ascii.js'
import {ranks,kind as KIND} from './enemy.js'
import {sins} from './sins.js'
import {melt} from './lone.js'
import {son} from './boy.js'
import {STAGES,POOL,BANK} from './stages.js'
import {state} from './state.js'
import {rnd,clamp,smooth,puppet} from './talekit.js'
import * as sfx from './sfx.js'
import * as music from './music.js'
const V=THREE.Vector3,PI=Math.PI,UP=new V(0,1,0),X=1328,Z=199,S=STAGES.river
export const RIVER={
 from:-166,     // where you begin, meters from the middle of the stage
 leg:41,        // meters for each of the seven
 drift:.6,      // for every meter you walk they come so many
 idle:.16,      // and so many a second when you stand
 near:.6,       // this close one of them goes through you
 hurt:.5,       // what that takes
 heal:.07,      // what comes back a second while nobody touches you
 pace:1.42,     // this water holds you less than other water
 most:1500,     // nobody can count more lights than this
 dark:-.2}      // how near the dark stands (land.clearAir)
const U0=RIVER.from,LEG=RIVER.leg,DOOR=LEG-3.4,END=U0+LEG*7
// ---------------- the names on the lights ----------------
const NAMES='吉蔵 弥助 平太 佐吉 与平 五郎 三郎 源太 伊助 喜八 太一 庄吉 清次 久六 仁平 文吉 又七 長吉 新八 茂吉 半蔵 勘太 市松 留吉 善三 嘉平 定吉 松蔵 金次 六助 辰五 竹次 藤八 多吉 孫七 忠太 銀次 作蔵 利八 豊吉 常三 安次 国松 鉄蔵 乙吉 由蔵 千太 弥七'.split(' ')
const WHO={Greed:'玄蔵',Wrath:'勇',Envy:'蓮',Gluttony:'大吾',Sloth:'蒼円',Lust:'彩女',Pride:'正成'}
const INK=g=>{g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle'}
let book
const names=()=>{if(book)return book;const c=document.createElement('canvas');c.width=768;c.height=1024;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,768,1024);INK(g)
 ;[...NAMES,...sins.map(s=>WHO[s.sin]||'')].forEach((t,i)=>{const l=[...t],h=l.length>1?52:0;g.font='700 '+(l.length>1?54:66)+'px "Hiragino Mincho ProN","Yu Mincho",serif';l.forEach((ch,k)=>g.fillText(ch,(i%8+.5)*96,((i/8|0)+.5)*128+(k-(l.length-1)/2)*h))})
 book=new THREE.CanvasTexture(c);book.anisotropy=4;return book}
// The one name nobody can read any more: the ink has run.
const washed=()=>{const W=256,H=344,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,W,H);INK(g);g.filter='blur(1.5px)';g.font='700 142px "Hiragino Mincho ProN","Yu Mincho",serif';g.fillText('松',128,86);g.fillText('丸',130,214);g.filter='none'
 const d=g.getImageData(0,0,W,H),p=d.data,way=x=>.5+.5*Math.sin(x*.21+1.7)*Math.sin(x*.083)+.35*Math.sin(x*.9);
 for(let x=0;x<W;x++){let v=0;const k=.9+.088*clamp(way(x),0,1);for(let y=0;y<H;y++){const i=(y*W+x)*4,a=p[i]/255,hole=clamp(1.1-Math.hypot(x-92-30*Math.sin(y*.03),(y-150)*.72)/62,0,1);v=Math.max(v*k,a*.95);p[i]=p[i+1]=p[i+2]=255*clamp(a*(.62-.5*hole)+v*.5*(1-.35*hole),0,1)}}
 g.putImageData(d,0,0);const b=document.createElement('canvas');b.width=W;b.height=H;b.getContext('2d').drawImage(c,0,0);g.filter='blur(2.2px)';g.drawImage(b,0,0);const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t}
const FLAME={value:0}
// Paper with a flame behind it. who: which name, how bright, a number of its own, and 1 for a page with one name only.
const paper=(map,whole)=>glyphs(new THREE.MeshBasicMaterial({color:'#ffb262',fog:false}),{...(whole?{cell:[.0095,.0158],exact:true,gap:.5}:{cell:[.037,.062],gap:.78}),uniforms:{book:{value:map},flame:FLAME},
 vertexHead:'attribute vec2 uv0;attribute vec3 who;varying vec2 vU;varying vec3 vWho;',vertex:'vU=uv0;vWho=who;',
 fragmentHead:'uniform sampler2D book;uniform float flame;varying vec2 vU;varying vec3 vWho;',
 fragment:`{float n_=floor(vWho.x+.5),side_=step(abs(vRestN.y),.5);vec2 u_=clamp(vU,.02,.98);
  float ink_=side_*texture2D(book,${whole?'u_':'vec2((mod(n_,8.)+u_.x)/8.,1.-(floor(n_/8.)+1.-u_.y)/8.)'}).r;
  float burn_=.86+.14*sin(flame*5.+vWho.z*6.3)*sin(flame*8.3+vWho.z*17.);
  vec2 e_=min(vU,1.-vU);float frame_=side_*(1.-smoothstep(.035,.06,min(e_.x,e_.y*1.3)));
  outgoingLight*=max(vWho.y*burn_,${whole?'.07':'0.'})*mix(1.12,.62,smoothstep(.05,.85,length((vU-vec2(.5,.3))*vec2(1.,.9))))*mix(.5,1.,side_);
  outgoingLight*=(1.-.95*clamp(ink_*1.25,0.,1.))*(1.-.75*frame_);}`})
const BOX=(w,h)=>{const g=new THREE.BoxGeometry(w,h,w).translate(0,h/2+.055,0),u=g.attributes.uv;g.setAttribute('uv0',new THREE.BufferAttribute(u.array.slice(),2));for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w,u.getY(i)*h);return g}
// All the lights at once.
class Lights{
 constructor(s,n){
  const g=BOX(.23,.31);this.who=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage);g.setAttribute('who',this.who)
  const mesh=(g,m)=>{const q=s.add(new THREE.InstancedMesh(g,m,n));q.frustumCulled=false;q.count=0;q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);return q}
  this.paper=mesh(g,paper(names()));this.board=mesh(melt([new THREE.BoxGeometry(.34,.05,.34).translate(0,.03,0),...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([x,z])=>new THREE.BoxGeometry(.022,.34,.022).translate(x*.125,.21,z*.125))]),glyphs(new THREE.MeshStandardMaterial({color:'#5a4532',roughness:1}),{cell:[.036,.06],space:'rest',gap:.3}));this.i=0}
 begin(){this.i=0}
 put(x,y,z,yaw,k,name,light,own){const i=this.i++,a=this.paper.instanceMatrix.array,b=this.board.instanceMatrix.array,c=Math.cos(yaw)*k,n=Math.sin(yaw)*k,o=i*16
  for(const m of [a,b]){m[o]=c;m[o+1]=0;m[o+2]=-n;m[o+3]=0;m[o+4]=0;m[o+5]=k;m[o+6]=0;m[o+7]=0;m[o+8]=n;m[o+9]=0;m[o+10]=c;m[o+11]=0;m[o+12]=x;m[o+13]=y;m[o+14]=z;m[o+15]=1}
  this.who.array[i*3]=name;this.who.array[i*3+1]=light;this.who.array[i*3+2]=own}
 end(){for(const m of [this.paper,this.board]){m.count=this.i;m.instanceMatrix.needsUpdate=true}this.who.needsUpdate=true}
}
// ---------------- those who pass far off ----------------
const figure=hat=>{const l=[new THREE.CylinderGeometry(.19,.37,1.06,14,3,true).translate(0,.74,0),new THREE.SphereGeometry(.24,14,8).scale(1,.62,.74).translate(0,1.3,0),new THREE.CylinderGeometry(.055,.07,.14,8).translate(0,1.47,.01),new THREE.SphereGeometry(.115,12,9).scale(.95,1.15,1).translate(0,1.6,.04),...[1,-1].map(k=>new THREE.CylinderGeometry(.042,.075,.44,8).rotateX(-1.15).translate(k*.17,1.17,.22))];if(hat)l.push(new THREE.ConeGeometry(.31,.17,16).translate(0,1.74,.03));return melt(l)}
class Crowd{
 constructor(s,n=170){const mat=()=>glyphs(new THREE.MeshStandardMaterial({color:'#7d93a2',roughness:1,side:THREE.DoubleSide}),{cell:[.036,.06],space:'rest',gap:.14,uniforms:{flame:FLAME},fragmentHead:'uniform float flame;',fragment:'{float low_=smoothstep(.12,.95,vRest.y);if(hash(id+41.)>low_*.86+.06||hash(id+floor(flame*6.))<.12)discard;outgoingLight*=1.5;}'})
  this.n=n;this.l=[figure(false),figure(true)].map(g=>{const q=s.add(new THREE.InstancedMesh(g,mat(),n));q.frustumCulled=false;q.count=0;return q});this.M=new THREE.Matrix4();this.Q=new THREE.Quaternion();this.E=new THREE.Euler();this.K=new V();this.p=new V()}
 begin(){for(const q of this.l)q.count=0}
 put(x,y,z,yaw,lean,side,k,hat){const q=this.l[hat?1:0];if(q.count>=this.n)return;this.M.compose(this.p.set(x,y,z),this.Q.setFromEuler(this.E.set(lean,yaw,side,'YXZ')),this.K.setScalar(k));q.setMatrixAt(q.count++,this.M)}
 end(){for(const q of this.l)q.instanceMatrix.needsUpdate=true}
}
// ---------------- those who come close ----------------
const GHOST={robe:'#93a7b3',body:'#56646e',accent:'#b9c9d2',hat:'#8496a2',rim:'#d3e0e8',steel:'#e6f0f6',trail:'#cfdcff',hair:'#dbe6ec',ghost:true,lite:true,banner:undefined}
const PALE={plate:'#8498a5',lace:'#c2d1d9',accent:'#b9c9d2',hair:'#dbe6ec',brass:'#c9c3a8',crest:'#d8d2b4'}
// Where your blade went in is still open.
const wound=(i,o={})=>(K,f)=>{K.put('spine003',new THREE.BoxGeometry(o.w||.36,.026,.02),K.glow('#ff2d1e',1),[.01,o.y??.0,o.z||.2],[0,0,i%2?.62:-.7]);if(o.neck)K.put('neck',new THREE.CylinderGeometry(.06,.07,.03,12),K.glow('#ff2d1e',.8),[0,.055,0])}
const soldier=(k,i,o={})=>({...ranks[KIND[k]].look,...GHOST,palette:PALE,also:wound(i,k==='Captain'?{neck:true}:{}),...o})
const behead=q=>{q.haunt=null;q.fx.cut.value.set(0,-1,0,-1.52);for(let i=q.props.length;i--;)if(q.props[i].bone==='head'){q.props[i].removeFromParent();q.props.splice(i,1)}}
const ONE={down:.98,fr:[-.15,.075,-.45],tr:1.25,fl:[.17,.09,.27]},BOTH={down:1,fl:[.15,.075,-.42],fr:[-.15,.075,-.45],tl:1.25,tr:1.25}
const WALKS=[
 {legs:0,hl:[.14,1.2,.36],hr:[-.13,1.15,.38],el:[.6,.2,-.3],er:[-.6,.2,-.3],wl:1,wr:1,bow:.3,lean:.08},   // the hands of the drowned
 {legs:0,bow:.6,lean:.14},
 {legs:0,hl:[-.06,1.12,.2],wl:1,bow:.35,lean:.2,side:.07},                                                  // he holds what you opened
 {legs:0,hr:[-.16,1.3,.6],wr:1,lean:.12,bow:-.05},
 {legs:0,hl:[.14,1.24,.34],hr:[-.3,.8,.1],wl:1,wr:.6,bow:.15,look:.5,lean:.05}]
const STILL={legs:1,bow:.7,lean:.1,hl:[.22,.8,.08],hr:[-.22,.8,.08],wl:1,wr:1}
const BOW={legs:1,bow:.45,lean:.95,hl:[.17,.74,.3],hr:[-.17,.74,.3],wl:1,wr:1}
// ---------------- how they come: the seven stretches ----------------
// n: how many you left there; out of them the ones who come near. m: meters into the stretch, off: meters beside your way.
const row=(m,n,gap,by=0,o={})=>[...Array(n)].map((_,i)=>({m:m+rnd(-.45,.45),off:(i-(n-1)/2)*gap+by+rnd(-.2,.2),...o}))
const PLANS=[
 // Greed: they simply come.
 ()=>[0,1,2,3,4,5].flatMap(i=>row(6.5+5.1*i,4+i%2,2.35,rnd(-.7,.7))),
 // Wrath: in ranks, shoulder to shoulder. One of each rank is missing.
 ()=>[9,19.5,30].flatMap(m=>{const gap=2+Math.floor(Math.random()*5);return [...Array(9)].map((_,i)=>i===gap?null:{m,off:(i-4)*1.34,march:true}).filter(Boolean)}),
 // Envy: these wear what you wear, and they step where you step.
 ()=>[6.5,13,19.5,26,32].flatMap((m,i)=>[{m,off:0,kind:'you'},{m:m+1.4,off:3.5+rnd(0,.7)},{m:m+1.1,off:-3.5-rnd(0,.7)}]),
 // Gluttony: two at a time, as wide as doors.
 ()=>[8,15.5,23,30.5].flatMap((m,i)=>{const by=(i%2?1:-1)*rnd(1.1,1.7);return [{m,off:by-1.15,kind:'big'},{m,off:by+1.15,kind:'big'},{m:m+.4,off:by-(i%2?1:-1)*4.7}]}),
 // Sloth: they never got up again. They drift, and take you by the leg.
 ()=>[5.5,10,14.5,19,23.5,28,32.5].flatMap((m,i)=>row(m,3,2.9,(i%2?.95:-.95)+rnd(-.4,.4),{low:true})),
 // Lust: they stand until you have passed.
 ()=>[...Array(16)].map((_,i)=>({m:5+1.8*i,off:((i*2.63)%8.4)-4.2+rnd(-.3,.3),still:true})),
 // Pride: the best of them. They bow.
 ()=>[...Array(18)].map((_,i)=>({m:4+3.4*(i>>1),off:(i%2?1:-1)*1.95,still:true,bows:true}))]
// ---------------- what the seven do in their gates ----------------
const lines={Greed:['genzo_end'],Wrath:['isamu_end'],Envy:['ren_end'],Gluttony:['daigo_end'],Sloth:['soen_end'],Lust:['ayame_end'],Pride:['masanori_end1','masanori_end2']}
const ACTS={
 Greed:{hl:[.12,1.12,.44],hr:[-.12,1.12,.44],lean:.12,bow:.4},                     // the small sandals nobody would buy
 Wrath:{hl:[.2,1.4,.5],hr:[-.2,1.4,.5],lean:.24,bow:.2},                          // a door that is not there
 Envy:{...ONE,hl:[.5,.9,.44],hr:[-.5,.9,.44],lean:.1,bow:.05},                     // the way one waits for a child to run up
 Gluttony:{hl:[.11,1.04,.36],hr:[-.11,1.04,.36],lean:.1,bow:.6},                  // the bowl
 Sloth:{hl:[.17,1.56,.05],hr:[-.17,1.56,.05],el:[1,.1,.2],er:[-1,.1,.2],lean:.2,bow:.5},
 Lust:{hr:[-.05,1.44,.17],er:[-1,-.4,.2],wl:0,look:.2,bow:-.02},
 Pride:{...ONE,hl:[.22,.52,.3],hr:[-.22,.5,.2],lean:.36,bow:.55}}
const SOLES=()=>melt([-.05,.05].flatMap(x=>[new THREE.BoxGeometry(.075,.025,.17).translate(x,0,0),new THREE.BoxGeometry(.012,.03,.09).rotateY(.5).translate(x+.016,.024,.025),new THREE.BoxGeometry(.012,.03,.09).rotateY(-.5).translate(x-.016,.024,.025)]))
const BOWL=()=>melt([new THREE.SphereGeometry(.12,16,8,0,PI*2,PI/2,PI/2).translate(0,.06,0),new THREE.CylinderGeometry(.05,.055,.03,12).translate(0,-.07,0)]),RICE=()=>new THREE.SphereGeometry(.112,16,8,0,PI*2,0,PI/2).scale(1,.55,1).translate(0,.055,0)

export const river=land=>{
 const {player:P,fight,effects:fx,map}=land,feel=()=>window.feel,K=()=>land.knees.kit
 // ================= the still water =================
 // A child's tower: stones, one on the other. It never gets high.
 const tower=(b,i,n=5,k=1)=>{let y=0;for(let j=0;j<n;j++){const r=.17*k*(1-j*.13);b.add(new THREE.DodecahedronGeometry(r,0).scale(1.18,.74,1),['#8b8a84','#76777a','#9d9a90'][(i+j)%3],.03*Math.sin(i*3+j*4),y+r*.5,.03*Math.cos(i*5+j*3),[i+j,i*2+j,0],.6);y+=r*1.04}return y}
 const jizo=(b,i,h=.46)=>{b.add(new THREE.CylinderGeometry(.13,.19,h,9),'#8a8982',0,h/2,0,[0,0,.07*Math.sin(i*2)],.4);b.add(new THREE.SphereGeometry(.125,10,8),'#97958d',0,h+.09,0);b.add(new THREE.CylinderGeometry(.135,.19,.14,9,1,true),'#a3271f',0,h-.05,.01)}
 const vane=()=>{const p=[],r=.17;for(let i=0;i<4;i++){const a=i*PI/2,c=Math.cos(a),s=Math.sin(a),q=(x,y,z)=>p.push(x*c-y*s,x*s+y*c,z);q(0,0,.01);q(r,0,.012);q(r*.62,r*.62,.06);q(0,0,.01);q(r*.62,r*.62,.06);q(r*.2,r*.42,.02)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(p.length/3*2),2));return g}
 const place=c=>{
  const b=c.b,W=land.world
  // Water that stands still, and a gate in it.
  const pond={name:'The Still Water',still:true,half:6.6,level:POOL.y,points:[...Array(13)].map((_,i)=>[POOL.x-12+2*i,POOL.z,POOL.y]),fords:[[POOL.x,POOL.z,POOL.y]]};map.creeks.push(pond);const made=W.makeCreeks([pond])
  c.at(POOL.x-X,POOL.z-Z-.4,0).torii(3.3,3.5,'#7d3228')
  // The bank of the river of the dead: every child builds, and nothing of it stays.
  let i=0;for(const [a,r,n] of [[.15,7.6,5],[.5,8.4,4],[.62,7.3,6],[.95,8.6,5],[1.2,7.7,4],[1.45,9.4,6],[-.2,8.6,6],[-.45,7.4,4],[-.7,8.9,5],[-.95,7.8,7],[-1.25,9,4],[-1.5,8,5],[-1.75,9.6,5],[1.8,9.3,4],[.3,10,3],[-.55,10.4,6],[.8,10.6,4],[-1.1,10.8,3],[.05,11.2,5]]){for(let j=0;j<3;j++){const q=a+.09*j-.09+.05*Math.sin(i*7),d=r+.7*Math.sin(i*4.1);c.at(POOL.x-X+Math.sin(q)*d*1.18,POOL.z-Z+Math.cos(q)*d,i);tower(b,i,Math.max(2,n-(i%3)),.75+.4*((i*.37)%1));i++}}
  for(const [a,r] of [[.38,9.3],[.33,9.9],[-.32,9.8],[-.37,9.2],[-1.38,9.9],[1.62,8.4]]){const x=Math.sin(a)*r*1.18,z=Math.cos(a)*r;c.at(POOL.x-X+x,POOL.z-Z+z,a+PI);jizo(b,i++,.42+.05*(i%3))}
  for(let j=0;j<11;j++){const a=-.85+.17*j+.05*Math.sin(j*9);c.at(POOL.x-X+Math.sin(a)*6.75*1.2,POOL.z-Z+Math.cos(a)*6.75,a+PI+.3*Math.sin(j*5));for(const k of [-.05,.05])b.box(k,.0,0,.075,.03,.17,'#a8935e')}
  c.at(POOL.x-X+3.1,POOL.z-Z+8.3,0).lamp(0,.12,0,'#ffb070');c.at(POOL.x-X-7.6,POOL.z-Z+5.6,0).lamp(0,.12,0,'#ffb070')
  // Paper wheels. There is no wind here, and they turn.
  const at=[...Array(15)].map((_,j)=>{const a=-1.3+.19*j+.06*Math.sin(j*4),r=8.1+1.3*Math.sin(j*2.7),x=POOL.x+Math.sin(a)*r*1.18,z=POOL.z+Math.cos(a)*r,h=.62+.16*Math.sin(j*3);c.at(x-X,z-Z,0).post(0,0,h,.014,'#8d7a5c');return {p:new V(x,map.height(x,z)+h,z),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(-.15,a+.5*Math.sin(j*2),0,'YXZ')),v:1.6+1.7*((j*.41)%1)}})
  const m=new THREE.InstancedMesh(vane(),glyphs(new THREE.MeshStandardMaterial({color:'#d2382b',roughness:1,side:THREE.DoubleSide}),{cell:[.034,.056],space:'rest',gap:.42}),at.length),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),F=new V(0,0,1),one=new V(1,1,1);m.frustumCulled=false;land.scene.add(m)
  c.tick((dt,t)=>{at.forEach((o,j)=>m.setMatrixAt(j,M.compose(o.p,Q.setFromAxisAngle(F,t*o.v).premultiply(o.q),one)));m.instanceMatrix.needsUpdate=true})
  // Afterwards his light lies on the water. It is dark, and nobody can read it.
  let his=null;if(c.after){const g=BOX(.23,.31),n=g.attributes.position.count,who=new THREE.BufferAttribute(new Float32Array(n*3),3);for(let i=0;i<n;i++)who.setXYZ(i,0,.1,.3);g.setAttribute('who',who)
   his=new THREE.Group();his.add(new THREE.Mesh(g,paper(washed(),true)),new THREE.Mesh(new THREE.BoxGeometry(.31,.045,.31).translate(0,.03,0),glyphs(new THREE.MeshStandardMaterial({color:'#5a4532',roughness:1}),{cell:[.0095,.0158],exact:true,space:'rest',gap:.3})));land.scene.add(his)
   c.tick((dt,t)=>{his.position.set(POOL.x+1.7+.5*Math.sin(t*.07),POOL.y-.01+.012*Math.sin(t*.9),POOL.z+2.1+.35*Math.cos(t*.05));his.rotation.y=.4+.6*Math.sin(t*.06);if(Math.random()<dt*.35)W.ripple(his.position.x,his.position.z)})}
  c.onLeave=()=>{his?.removeFromParent();const k=map.creeks.indexOf(pond);if(k>=0)map.creeks.splice(k,1);W.creekMeshes=W.creekMeshes.filter(q=>!made.includes(q));for(const q of made){q.removeFromParent();q.geometry.dispose()}m.removeFromParent();m.geometry.dispose()}}

 // ================= the black water =================
 // from: the stretch you begin with. Everybody before it has passed you already.
 const water=(s,from)=>{
  if(s.riv)return s.riv
  const W=land.world,N=Math.max(0,state.kills|0),n=Math.min(RIVER.most,N),R=s.riv={t:0,N,W:RIVER.drift*LEG*from,u:U0+LEG*from,v:0,vu:0,rate:0,met:0,rest:9,held:0,list:[],pool:[],men:[],lead:[]},cam=land.camera
  // ---- everyone ----
  for(let j=0;j<7;j++){
   const a=Math.floor(n*j/7),k=Math.floor(n*(j+1)/7)-a,m0=U0+LEG*j;if(j<from){R.met+=k;continue}
   const l=PLANS[j]().slice(0,k);while(l.length<k)l.push({m:rnd(1,LEG-1),off:(Math.random()<.5?1:-1)*(8.6+17*Math.pow(Math.random(),1.3)),far:true})
   for(const o of l)R.list.push({kind:'man',...o,j,m:m0+o.m,c:m0+o.m+RIVER.drift*(m0+o.m-U0),lane:0,lit:1,ph:Math.random()*9,name:Math.floor(Math.random()*NAMES.length),hat:Math.random()<.45,beside:Math.random()<.5?1:-1})}
  R.lights=new Lights(s,R.list.length+9);R.crowd=new Crowd(s)
  // ---- the bodies they wear when they are near ----
  const body=(kind,look,o={})=>{const q=s.person({x:S.x+U0-4,z:S.z+30,yaw:-PI/2,look,work:'Idle_Loop'}),b={q,kind,o:null,u:0,v:0,yaw:-PI/2,sp:0,...o};q.unseen_=q.thin_=q.inside=q.bound=true;q.b_=b
   for(const m of [q.root,...q.props,...q.cloths.map(c=>c.mesh)])m.traverse(k=>k.castShadow=false)
   q.update=function(dt,p,time,wind){this.locomote(dt,{dir:WEST,speed:b.sp,run:0,sneak:0},b.yaw,.16);this.pos.x=S.x+b.u;this.pos.z=S.z+b.v;this.sure=null;this.animate(dt,wind,time)}
   return b}
  const WEST=new V(-1,0,0),kinds=['Recruit','Duelist','Spearman','Recruit','Heavy','Duelist','Captain','Recruit','Duelist','Recruit','Hatamoto','Duelist','Recruit','Captain','Spearman','Duelist','Recruit','Duelist']
  kinds.forEach((k,i)=>{const b=body('man',soldier(k,i,{size:k==='Heavy'?1.14:k==='Captain'?1.1:1}));if(k==='Captain')behead(b.q);R.pool.push(b)})
  if(from<3)for(let i=0;i<3;i++)R.pool.push(body('you',{...P.look_,ghost:true,lite:true,cape:undefined,also:wound(i)}))
  if(from<4)for(let i=0;i<6;i++)R.pool.push(body('big',soldier('Heavy',i,{size:1.5}),{r:.98}))
  R.lead=sins.map((z,j)=>{if(j<from)return null;const {cape,...look}=z.look,b=body('sin',{...look,ghost:true,lite:true,cape,also:wound(j,{z:.24,w:.42})});b.sin=z.sin;b.u=U0+LEG*j+DOOR+.6;b.v=0;b.lit=1;return b})
  const free=b=>{const q=b.q;b.o.body=null;b.o=null;q.inside=true;q.always=false;land.knees.cast.get(q)?.off();q.laid=0;if(Object.hasOwn(q,'settle'))delete q.settle}
  const take=(b,o,v)=>{const q=b.q,k=K();b.o=o;o.body=b;b.fade=1;b.mad=0;b.past=false;b.u=o.u;b.v=v;b.sp=0;b.yaw=o.bows?(o.off>0?PI:0):o.low?o.ph:-PI/2;q.at(S.x+b.u,S.z+b.v,b.yaw);q.sure=null;for(const c of q.cloths)c.first=true;q.inside=false;q.always=true;q.fx.gone.value=1
   if(o.low){k.tips(q);q.laid=.85;q.settle=function(){this.pos.y=-.2;this.sure=null;for(const c of this.cloths)c.floor=-.06};k.act(q,[{t:.01,hard:true,held:1,tip:-1.5,down:k.flatOut(q),go:-.02,lean:-.06,bow:.05,look:.6*Math.sin(o.ph*3),fl:[.2,.1,.8],fr:[-.2,.1,.78],wl:1,wr:1,hl:[.46,.24,-.3],hr:[-.4,.3,-.62]}])}
   else k.act(q,[{t:.01,hard:true,held:1,...(o.still?STILL:o.march?{legs:0,bow:.12}:WALKS[Math.floor(o.ph*7)%WALKS.length])}])}
  const gates=s.build(S.x,S.z,0,b=>{for(let j=0;j<7;j++){b.frame(S.x+U0+LEG*j+DOOR,S.z,PI/2);b.torii(6.4,3.9+.5*Math.sin(j*2.3),['#6d332c','#5f2d28','#74382d'][j%3])}
   // Boards for the dead, with nothing written on them any more: between them you see that you are moving.
   for(let i=0;i<96;i++){const g=(i*.618)%1,u=U0-8+(END-U0+34)*(i/96)+2.4*Math.sin(i*5),v=(i%2?1:-1)*(2.9+11*g*g);b.frame(S.x+u,S.z+v,i*1.7);const h=1.1+1.1*((i*.37)%1);b.box(0,-.3,0,.1,h+.3,.024,['#6f675b','#5c564d','#7b7467'][i%3],[.16*Math.sin(i*3),0,.2*Math.sin(i*4.3)]);if(i%4===0)b.box(.16,-.3,.05,.09,h*.8+.3,.024,'#645d52',[.1,0,-.2*Math.sin(i)])}})
  R.gates=gates
  // ---- the two lights nearest to you are real light ----
  const lamps=[0,1].map(()=>s.lamp(new V(S.x+U0,-9,S.z),'#ffa75a',0)),burst=new V(),at=new V()
  cam.far=640;cam.updateProjectionMatrix();s.off(()=>{cam.far=160;cam.updateProjectionMatrix();P.brisk_=1;W.storm=null;W.flood=1;s.riv=null})
  s.load=true;Object.assign(feel().cam,{yaw:-PI/2,pitch:14,snap:2});music.set('silent')
  const crumble=(q,n=26)=>{burst.copy(q.pos).setY(q.pos.y+1.05*q.size);fx.burst(burst.clone(),{count:n,color:'#dbe7f0',speed:2.2,up:.5,fall:-.3,life:.7,size:.085,spread:.6})}
  const through=(b,o)=>{o.out=true;b.mad=0;R.rest=0;crumble(b.q,o.kind==='big'?44:28);sfx.play('vanish',{at:P,volume:.75,rate:.62});if(o.low){R.held=1.6;sfx.play('wade',{at:P,volume:.7,rate:.7})}fight.hurt({pos:b.q.pos.clone(),rank:{}},RIVER.hurt*(o.kind==='big'?1.5:1))}
  R.all=()=>n?Math.round(R.met*N/n):0;R.count=()=>{const t=land.trial_;if(t?.more&&t.more[0].text==='The dead')t.more[0].n=R.all()}
  s.tick(dt=>{
   if(!map.stage)return
   R.t+=dt;FLAME.value=R.t;const pu=P.pos.x-S.x,pv=P.pos.z-S.z,vu=clamp((pu-R.u)/Math.max(dt,1e-4),-6,6);R.u=pu;R.v=pv;R.vu+=(Math.max(0,vu)-R.vu)*Math.min(1,dt*6)
   if(land.shot!==s.shot_||!s.shot_)land.clearAir=RIVER.dark;W.flood=.55;W.storm={wind:.1,air:['#8b8d90',.55,.2,.62],loud:0}
   // They come as fast as you do.
   R.rate=clamp(RIVER.drift*R.vu+(RIVER.drift*(pu-U0)-R.W)*.15,RIVER.idle,1.7);R.W+=R.rate*dt
   R.held=Math.max(0,R.held-dt);P.brisk_=R.held>0?.5:RIVER.pace
   if((R.rest+=dt)>2.6&&P.hp<P.maxHp&&!P.dead)P.hp=Math.min(P.maxHp,P.hp+RIVER.heal*dt)
   // Your blade goes through them. They come apart and close again, and now they know you.
   {const m=P.move,on=m?.contact!==undefined&&P.t>=m.contact&&m.contact>0;if(on&&!R.cut){const fx_=Math.sin(P.yaw),fz=Math.cos(P.yaw);for(const b of [...R.pool,...R.lead])if(b&&(b.o||b.sin&&b.seen)){const x=b.u-pu,z=b.v-pv,d=Math.hypot(x,z);if(d<2.7&&(x*fx_+z*fz)/(d||1)>.2){b.torn=1;if(b.o&&!b.o.bows)b.mad=2.6;crumble(b.q,18);sfx.play('vanish',{at:b.q,volume:.4,rate:1.1})}}}R.cut=on}
   const L=R.lights,C=R.crowd;L.begin();C.begin();let a=null,z=null,da=1e9,dz=1e9
   for(const o of R.list){
    if(o.over)continue
    let u=o.still?o.m:o.c-R.W,d=u-pu;if(o.f===undefined&&d>(o.still?21:13)&&d<64)o.lane+=clamp(pv-o.lane,-1,1)*.9*dt
    if(o.kind==='you'&&d<17&&d>-1)o.lane+=clamp(pv-o.lane-o.off,-1,1)*.74*dt
    const v=o.lane+o.off+.13*Math.sin(R.t*.7+o.ph);o.u=u
    if(d<0&&!o.met){o.met=true;R.met++}
    const b=o.body;if(b){
     if(o.f!==undefined){const x=pu-b.u,y=pv-b.v,l=Math.hypot(x,y)||1,q=clamp(R.vu*.93,.5,1.3);o.f+=dt;b.u+=x/l*q*dt;b.v+=y/l*q*dt;b.sp=q;b.yaw=Math.atan2(x,y);if(o.f>15)o.out=true
      for(const e of R.pool)if(e!==b&&e.o&&e.o.f!==undefined){const p=b.u-e.u,w=b.v-e.v,m=Math.hypot(p,w)||.01;if(m<.95){const k=(.95-m)*2.6*dt/m;b.u+=p*k;b.v+=w*k+(p*p<.01?.02*dt:0)}}}
     else{b.sp=o.still||o.low?0:Math.max(.22,R.rate);b.u=u;if(b.mad>0){b.mad-=dt;o.lane+=Math.sign(pv-v)*.75*dt;b.yaw=Math.atan2(pu-b.u,pv-b.v)}else if(!o.low&&!o.bows)b.yaw=-PI/2+.14*Math.sin(R.t*.5+o.ph);if(o.low)b.yaw+=.09*dt*Math.sin(o.ph*5);b.v=v}
     if(o.still&&!o.bows&&o.f===undefined&&d<-1.5){o.f=0;K().act(b.q,[{t:.5,held:1,legs:0,bow:-.05,lean:.12,hl:[.16,1.26,.5],hr:[-.16,1.2,.52],wl:1,wr:1}])}
     if(o.bows&&!o.bent&&d<3.1){o.bent=true;K().act(b.q,[{t:1.1,held:1,...BOW},{t:9}])}
     if(o.kind==='you'&&b.q.drawn!==P.drawn)b.q.draw(P.drawn)
     const D=Math.hypot(b.u-pu,b.v-pv);if(!o.out&&!o.bows&&D<(b.r||RIVER.near)+(o.low?.12:0)&&!(P.safe>0)&&!P.dead)through(b,o)
     b.torn=Math.max(0,(b.torn||0)-dt*1.15);b.past=d<-9.5&&o.f===undefined;const want=o.out||b.past?1.02:.12+.8*smooth(b.torn);b.fade+=(want-b.fade)*Math.min(1,dt*(o.out||b.past?5:b.torn>0?14:2.2));b.q.fx.gone.value=b.fade
     // Somebody wades past you.
     if(D<6.5&&!o.low&&!o.still&&(o.wade=(o.wade||Math.random())-dt)<0){o.wade=rnd(1.3,2.2);sfx.play('wade',{at:b.q,volume:.16,rate:rnd(.75,1)});W.ripple(S.x+b.u,S.z+b.v)}
     if(b.fade>.98&&(o.out||b.past))free(b)}
    else if(!o.far&&!o.out&&!o.met&&d<(o.low?22:19)){const f=R.pool.find(b=>!b.o&&b.kind===o.kind);if(f)take(f,o,v);else C.put(S.x+u,-.3,S.z+v,-PI/2,.06,0,1,o.hat)}
    else if((o.far?d>-9:!o.met&&!o.out&&!o.low)&&d<40){const w=R.t*1.7+o.ph*2;C.put(S.x+u,-.3+.02*Math.abs(Math.sin(w)),S.z+v,-PI/2+.1*Math.sin(R.t*.3+o.ph),.07+.03*Math.sin(w*.5),.045*Math.sin(w),.98+.05*Math.sin(o.ph*3),o.hat)}
    o.lit+=((o.out||d<-2.2?0:1)-o.lit)*Math.min(1,dt*(o.out?7:1.5));if(o.lit<.02&&!o.body&&(d<-9||o.out)){o.over=true;continue}
    if(o.lit<.02)continue
    // The light floats a step before him.
    const x=u-(o.still?0:.62),y=v+o.beside*.62,l=Math.hypot(x-pu,y-pv),k=Math.max(1,l/52),far=l<60?1:Math.max(.5,1-(l-60)/500);L.put(S.x+x,.015+.02*Math.sin(R.t*1.3+o.ph),S.z+y,.35*Math.sin(R.t*.23+o.ph)+PI/2,k,o.name,o.lit*far,o.ph%1)
    if(l<da){z=a;dz=da;a=[x,y,o.lit];da=l}else if(l<dz){z=[x,y,o.lit];dz=l}}
   // ---- the seven ----
   R.lead.forEach((b,j)=>{if(!b)return;const q=b.q,d=b.u-pu,see=d<27&&d>-7&&b.lit>0&&!b.over;if(see!==!!b.seen){b.seen=see;q.inside=!see;q.always=see;if(see){q.at(S.x+b.u,S.z+b.v,b.yaw);for(const c of q.cloths)c.first=true}}
    b.torn=Math.max(0,(b.torn||0)-dt*1.15);b.step_?.(dt,d);b.fade=(b.fade??.12)+(((b.going?1.02:.1)+.7*smooth(b.torn))-(b.fade??.12))*Math.min(1,dt*(b.going?b.going:6));q.fx.gone.value=clamp(b.fade,0,1.02);if(b.going){b.lit=Math.max(0,b.lit-dt*.55);if(b.fade>.99&&b.lit<=0){b.over=true;return}}
    const x=b.u-.9,y=b.v+.8,l=Math.hypot(x-pu,y-pv),k=Math.max(1.35,l/45);if(d>-7)L.put(S.x+x,.015+.02*Math.sin(R.t*1.1+j),S.z+y,PI/2+.2*Math.sin(R.t*.3+j),k,NAMES.length+j,b.lit*(l<60?1:Math.max(.55,1-(l-60)/500)),j*.137)
    if(d>-3&&l<da){z=a;dz=da;a=[x,y,b.lit];da=l}else if(d>-3&&l<dz){z=[x,y,b.lit];dz=l}})
   // The one at the end has been there all the time, behind the others.
   if(R.last_!==false){const l=BANK+6-pu,k=Math.max(1,l/52);L.put(S.x+BANK+5.6,map.height(S.x+BANK+5.6,S.z+.9)+.01,S.z+.9,.6,k,0,l>18?1:clamp((l-14)/4),.3)}
   L.end();C.end()
   for(const [q,p,i] of [[lamps[0],a,0],[lamps[1],z,1]]){const want=p?.8*p[2]*smooth(1.15-Math.hypot(p[0]-pu,p[1]-pv)/11):0;if(p)q.p.set(S.x+p[0],.55,S.z+p[1]);q.k+=(want-q.k)*Math.min(1,dt*5)}
   if(from<7)R.count()})
  return R}

 // ================= one of the seven, in his gate =================
 const heard=(s,b,id)=>{const r=new V();return s.say(id,{from:()=>{b.q.bone.head.getWorldPosition(r);const d=r.clone().sub(P.pos),L=Math.max(1,d.length());r.set(1,0,0).applyQuaternion(land.camera.quaternion);return [d.dot(r)/L*.6,clamp(1.15-L/26,.3,1)]}})}
 const meet=async(s,R,j)=>{
  const b=R.lead[j],{q,sin}=b,door=U0+LEG*j+DOOR;await s.until(()=>R.u>door-10.5)
  let held=null;const hands=new V(),h2=new V()
  const holds=(g,color,o={})=>{held=s.add(new THREE.Mesh(g,glyphs(new THREE.MeshStandardMaterial({color,roughness:1,side:THREE.DoubleSide}),{cell:[.03,.05],space:'rest',gap:.4,...o.mat})));held.up_=o.up||0;held.turn_=o.turn||0;return held}
  if(sin==='Greed')holds(SOLES(),'#cdb27a',{up:.05,turn:0})
  if(sin==='Gluttony'){holds(BOWL(),'#5d2620',{up:.07});held.add(new THREE.Mesh(RICE(),glyphs(new THREE.MeshStandardMaterial({color:'#f2f1ea',roughness:1}),{cell:[.024,.04],space:'rest',gap:.5})))}
  if(held)held.scale.setScalar(sin==='Greed'?1.25:q.size)
  s.tick(()=>{if(!held)return;q.bone.handL.getWorldPosition(hands);q.bone.handR.getWorldPosition(h2);held.position.copy(hands).add(h2).multiplyScalar(.5);held.position.y+=held.up_;held.rotation.y=q.yaw;held.visible=q.shown!==false&&b.fade<.55})
  // He comes out of the gate, up to you.
  if(held)K().act(q,[{t:.3,held:1,legs:0,wl:1,wr:1,...ACTS[sin]}])
  b.step_=(dt,d)=>{const go=d>3.5;b.sp=go?1.25:0;b.u-=go?1.25*dt:0;b.v+=clamp(R.v-b.v,-1,1)*dt*(go?.8:.25);b.yaw=Math.atan2(R.u-b.u,R.v-b.v)}
  await s.until(()=>b.u-R.u<3.9);await s.wait(.35)
  const pose=ACTS[sin],k=K();k.act(q,[{t:sin==='Envy'||sin==='Pride'?1.3:.9,held:1,legs:1,wl:1,wr:1,...pose},{t:99}])
  if(sin==='Wrath')for(const t of [.9,1.5,2.3])s.land.timers.push({t,r:()=>{if(!s.open||b.going)return;sfx.play('thump',{at:q,volume:.8,rate:.55});K().act(q,[{t:.07,held:1,legs:1,wl:1,wr:1,...pose,hl:[.2,1.4,.6],hr:[-.2,1.4,.6],lean:.34},{t:.5,...pose}])}})
  await s.wait(sin==='Wrath'?1.7:.8);for(const id of lines[sin]){await heard(s,b,id);await s.wait(.35)}await s.wait(.45)
  // Then he goes where all the others went.
  b.step_=null;const by=R.v-b.v>0?-1:1,low=sin==='Sloth';b.going=low?.55:.8
  if(low){k.tips(q);k.act(q,[{t:2.2,held:1,legs:1,tip:-1.5,down:k.flatOut(q),go:-.02,lean:-.06,bow:.05,hl:[.2,.3,.2],hr:[-.2,.3,.2],wl:1,wr:1},{t:99}]);q.laid=.0;b.step_=dt=>{q.laid=Math.min(.85,q.laid+dt*.4);b.u-=.35*dt}}
  else{k.act(q,[{t:1,held:1,legs:0,...(held?pose:{wl:0,wr:0,bow:.3,down:0,lean:.05})},{t:99}]);b.step_=(dt,d)=>{b.sp=1.05;b.u-=1.05*dt;b.v+=clamp(R.v+by*1.5-b.v,-1,1)*dt*1.1;b.yaw=-PI/2}}}
 const stretch=j=>async s=>{
  const u0=U0+LEG*j;await s.enter(u0,0,PI/2,'river');const R=water(s,j)
  s.tell('Walk between them',j===0?'They cannot be cut. Not again.':'');land.trial_.more=[{text:'The dead',n:R.all(),of:R.N}]
  if(j===0&&!s.again){await s.wait(.3);s.fade(0).catch(()=>{})}
  await meet(s,R,j);await s.until(()=>R.u>u0+LEG-.6)}

 // ================= 1 · into the water =================
 const walk=async s=>{
  await s.enter(X+5,Z+12,PI);s.tell('Walk into the water','The gate stands in it.')
  await s.until(()=>Math.hypot((P.pos.x-POOL.x)/1.2,P.pos.z-POOL.z+.4)<1.9);s.tell('','');sfx.play('bell',{at:P,volume:.7,rate:.8});music.set('silent');await s.fade(1);await s.stage('river',U0,0,PI/2)}

 // ================= 9 · somebody small =================
 const bank=async s=>{
  await s.enter(END,0,PI/2,'river');const R=water(s,7);R.last_=true;s.tell('','')
  const tx=S.x+BANK+6,tz=S.z,gy=map.height(tx,tz);let top=0
  s.build(tx,tz,0,b=>{top=tower(b,2,4,1.08);for(const [x,z,n,k] of [[1.6,-1.3,5,.9],[2.5,.4,3,1],[2,1.9,6,.8],[-.6,2.5,4,1],[-1.6,-2.2,3,.9],[.6,-2.6,5,1],[3.6,-1.9,4,1.1],[3.4,2.9,3,.9],[1.1,3.7,5,1]]){b.frame(tx+x,tz+z,x);tower(b,Math.round(x*7+z*3),n,k)}
   for(const [x,z] of [[4.2,-.9],[4.4,.1],[4.1,1.1]]){b.frame(tx+x,tz+z,-PI/2);jizo(b,x*3+z,.5)}})
  const q=puppet(s.person({name:'',x:tx+.12,z:tz+.92,yaw:PI,look:son()}),PI),k=K();q.unseen_=q.always=q.thin_=true;q.fx.gone.value=0
  const REST={held:1,...BOTH,lean:.16,bow:.42,hl:[.14,.5,.34],hr:[-.14,.5,.34],wl:1,wr:1};k.act(q,[{t:.01,hard:true,...REST}])
  // His own light: the same paper, and one name on it.
  const g=BOX(.23,.31),n=g.attributes.position.count,who=new THREE.BufferAttribute(new Float32Array(n*3),3);for(let i=0;i<n;i++)who.setXYZ(i,0,1,.3);g.setAttribute('who',who)
  const lamp=s.add(new THREE.Group());lamp.add(new THREE.Mesh(g,paper(washed(),true)),new THREE.Mesh(new THREE.BoxGeometry(.31,.045,.31).translate(0,.03,0),glyphs(new THREE.MeshStandardMaterial({color:'#5a4532',roughness:1}),{cell:[.0095,.0158],exact:true,space:'rest',gap:.3})));lamp.position.set(tx-.4,gy,tz+.9);lamp.rotation.y=.6
  const light=s.lamp(new V(tx-.4,gy+.5,tz+.9),'#ffae62',1);let lit=1;s.tick(()=>{light.p.set(lamp.position.x,lamp.position.y+.4,lamp.position.z);light.k=lit*clamp(1.25-Math.hypot(P.pos.x-tx,P.pos.z-tz)/14);for(let i=0;i<n;i++)who.setY(i,lit);who.needsUpdate=true})
  await s.used({x:tx,z:tz,r:2.1,label:'Put the last stone on it'})
  // ---- the last stone ----
  s.hold(true);P.stop(.1);P.draw(false);await s.wait(.24);P.at(tx-1.02,tz-.04,PI/2);P.sure=null;s.shot({pitch:7,yaw:196,distance:5.4,at:new V(tx-.42,gy-.1,tz+.3),ahead:0,fog:[16,44],cut:true,low:true})
  const stone=s.add(new THREE.Mesh(new THREE.DodecahedronGeometry(.085,0).scale(1.18,.76,1),glyphs(new THREE.MeshStandardMaterial({color:'#b3b0a6',roughness:1}),{cell:[.03,.05],space:'rest',gap:.3})));stone.visible=false;let mine=false
  s.tick(()=>{if(mine){P.bone.handR.getWorldPosition(stone.position);stone.position.y-=.06}});R.last_=false
  k.act(P,[{t:1.15,held:1,...ONE,lean:.3,bow:.3,hl:[.2,.46,.34],hr:[-.22,.5,.24],wl:1,wr:1},{t:1.95,hr:[-.34,.14,.42],lean:.7,bow:.45},{t:2.3},{t:3.4,hr:[-.04,top+.28,.84],lean:.46,bow:.2},{t:4,hr:[-.04,top+.14,.92]},{t:4.25},{t:5.2,hr:[-.22,.5,.24],lean:.3,bow:.3},{t:60}],[[2.15,()=>{mine=true;stone.visible=true;sfx.play('step_stone',{at:P,volume:.3,rate:1.4})}],[4.05,()=>{mine=false;stone.position.set(tx,gy+top+.05,tz);sfx.play('step_stone',{at:P,volume:.75,rate:1.15})}]])
  await s.wait(5.6)
  // He looks up. Then he shows you what is written on his light.
  k.act(q,[{t:.8,...REST,look:.95,bow:.05},{t:1.9},{t:2.7,...REST,look:.2,bow:.45,lean:.3,hl:[.26,.3,.4],hr:[-.02,.3,.46]},{t:3.7,...BOTH,held:1,lean:.12,bow:-.06,look:0,hl:[.14,.6,.47],hr:[-.14,.6,.47],wl:1,wr:1},{t:60}])
  await s.wait(2.75);const from=lamp.position.clone(),turn=PI+.86,h=new V(),r=new V();let u=0;s.tick(dt=>{u=Math.min(1,u+dt/1);const e=smooth(u);q.turn_=PI+.86*e;q.bone.handL.getWorldPosition(h);q.bone.handR.getWorldPosition(r);h.add(r).multiplyScalar(.5);h.y-=.2;lamp.position.copy(from).lerp(h,e);lamp.rotation.y=.6+(turn-.6)*e})
  await s.wait(2.1);const p=lamp.position.clone();P.hide(true);s.shot({pitch:7,yaw:turn*180/PI,distance:1.62,at:new V(p.x,p.y-.47,p.z),ahead:0,fog:[10,30],cut:true,low:true});await s.wait(4.4)
  // The light goes out by itself.
  await s.until(dt=>(lit=Math.max(0,lit-dt/1.1))<=0);await s.wait(.5);await s.fade(1);P.hide(false);land.knees.cast.get(P)?.off();s.shot(null);s.hold(false);s.load=false;s.gone(q);s.ashore(1346,197,PI);land.clearAir=0;land.world.flood=1;land.world.storm=null;P.brisk_=1;Object.assign(feel().cam,{yaw:0,pitch:16,snap:2});music.set(null);await s.wait(.5);s.fade(0).catch(()=>{});await s.wait(.6)}

 return {id:'river',sin:'Temple',name:'The Still Water',title:'The river',at:[X,Z],r:17,reach:15,leash:30,back:[X+5,Z+12],text:'Go to the still water',why:'It lies under the temple road.',first:'Walk through the still water first.',
  clear:[[POOL.x,POOL.z,13]],past:()=>!!(state.flags.shogun||state.flags.risen),place,note:'I walked through the black water. Everyone I killed came the other way. I read their names. One I could not read.',points:2,coins:60,parts:[walk,...[0,1,2,3,4,5,6].map(stretch),bank]}
}
