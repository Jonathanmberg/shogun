// What makes a Sin look like a Sin: armor, things that hang and swing, and something in the air around them.
import * as THREE from 'three'
import {Cloth} from './cloth.js'
import {glyphs as plain} from './ascii.js'
const V=THREE.Vector3,Q=THREE.Quaternion,UP=new V(0,1,0),PI=Math.PI
// Rows of plates: a bright laced edge, small scales and the cord between them.
const laces=(y,x,c,step)=>`{float q=(${y})/${step.toFixed(3)},row=fract(q),sc=fract((${x})/.024+.5*floor(q));vec3 cord=vec3(${c.r.toFixed(3)},${c.g.toFixed(3)},${c.b.toFixed(3)});outgoingLight*=mix(.55,1.25,row)*mix(.6,1.,smoothstep(.0,.14,sc));float lit=step(row,.17)+step(abs(sc-.5),.11)*step(row,.5)*.22;outgoingLight=mix(outgoingLight,cord*1.15,clamp(lit,0.,1.));}`
// Cords with things tied to them. Each column is one cord; neighbours are not joined.
class Cords extends Cloth{
 constructor({at,len,rows=6,geo,mat,end,every=1,size=1,...o}){
  super({cols:at.length,rows,closed:false,pinned:1,drag:.978,shape:.0012,passes:4,...o,rest:(u,v,p)=>{const [x,y,z,l=1]=at[Math.round(u*(at.length-1))||0];return p.set(x,y-len*l*v,z).multiplyScalar(size)}})
  this.links=this.links.filter(([a,b])=>a%this.cols===b%this.cols);this.geometry.dispose()
  this.every=every;this.size=size;const n=at.length*(rows-1)
  this.mesh=new THREE.InstancedMesh(geo,mat,n);this.geometry=geo;this.mesh.frustumCulled=false;this.mesh.castShadow=true
  if(end){this.tips=new THREE.InstancedMesh(end[0],end[1],at.length);this.tips.frustumCulled=false;this.tips.castShadow=true;this.mesh.add(this.tips)}
  this.mid=new V();this.m=new THREE.Matrix4();this.step_=len/(rows-1)
 }
 place(pos,quat){super.place(pos,quat);this.mid.copy(pos)}
 update(){
  const {p,cols,rows,m}=this,a=new V(),b=new V(),x=new V(),y=new V(),z=new V(),s=new V().setScalar(this.size);let n=0
  for(let i=0;i<cols;i++)for(let j=1;j<rows;j++){
   a.fromArray(p,((j-1)*cols+i)*3);b.fromArray(p,(j*cols+i)*3);y.copy(a).sub(b).normalize();if(!isFinite(y.x)||y.lengthSq()<.5)y.copy(UP)
   z.set(b.x-this.mid.x,0,b.z-this.mid.z);if(z.lengthSq()<1e-6)z.set(0,0,1);x.crossVectors(y,z).normalize();z.crossVectors(x,y)
   m.makeBasis(x,y,z).scale(s).setPosition(a.lerp(b,.5));if((j-1)%this.every)m.scale(new V(.001,.001,.001));this.mesh.setMatrixAt(n++,m)
   if(j===rows-1&&this.tips){m.makeBasis(x,y,z).scale(s).setPosition(b);this.tips.setMatrixAt(i,m)}
  }
  this.mesh.instanceMatrix.needsUpdate=true;if(this.tips)this.tips.instanceMatrix.needsUpdate=true
 }
}
// Shared armor pieces. Everything hangs on a bone in the model's rest pose: x to the side, y up, z forward.
export function forge(f,prop,glyphs,std){
 const mats={},mat=(c,{glow,gap=.34,cell=[.026,.044],line}={})=>mats[c+glow+gap+line]||=glyphs(glow?new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}):std(c,{roughness:.55,metalness:.25}),{cell,gap,space:'rest',line})
 const K={mat,
  put:(bone,g,m,at,r,parent)=>{const q=new THREE.Mesh(g,m);q.rotation.order='YXZ';if(r)q.rotation.set(...r);if(parent){q.position.set(...at);parent.add(q);q.castShadow=true}else prop(bone,q,at);return q},
  // Overlapping rows, each with a bright lower edge.
  rows(bone,at,n,w,h,color,edge,{curve=.5,flare=.05,r=[0,0,0],step=.085,out=.03,board}={}){for(let i=0;i<n;i++){
   const W=w*(1+flare*i),a=curve/W*1.2,g=new THREE.CylinderGeometry(W/curve/2,W/curve/2+.02,h,10,1,true,-curve,curve*2),R=W/curve/2
   const e=new THREE.CylinderGeometry(R+.022,R+.024,.016,10,1,true,-curve,curve*2)
   const group=new THREE.Mesh(g.translate(0,0,-R),mat(color));group.add(new THREE.Mesh(e.translate(0,-h/2,-R),mat(edge,{glow:true,gap:.5})));group.rotation.set(...r)
   const p=new V(0,-step*i,out*i).applyEuler(group.rotation);prop(bone,group,[at[0]+p.x,at[1]+p.y,at[2]+p.z]);if(board)group.parent.board=board}},
  cuirass(color,edge,w=1,d=1){const g=new THREE.CylinderGeometry(.205*w,.17*w,.36,20,1,true);g.scale(1,1,.78*d);const m=K.put('spine003',g,mat(color),[0,-.02,.01]);for(const y of [-.17,-.06,.06,.17]){const e=new THREE.CylinderGeometry((.19+.05*(y+.17)/.34+.004)*w,(.188+.05*(y+.17)/.34+.004)*w,.014,20,1,true);e.scale(1,1,.78*d);K.put(0,e,mat(edge,{glow:true,gap:.5}),[0,y,0],0,m)}return m},
  skirt(color,edge,n=7,rows=4,w=.15,r=.235){for(let i=0;i<n;i++){const a=i/n*Math.PI*2;for(let k=0;k<rows;k++){const R=r+.035*k,g=new THREE.BoxGeometry(w*(1+.08*k),.1,.018),m=K.put('hips',g,mat(color),[Math.sin(a)*R,.02-.088*k,Math.cos(a)*R*.85],[-.25*Math.cos(a)*0,a,0]);K.put(0,new THREE.BoxGeometry(w*(1+.08*k)+.004,.014,.022),mat(edge,{glow:true,gap:.5}),[0,-.05,0],0,m)}}},
  shoulders(color,edge,w=.26,rows=5,o={}){for(const s of [1,-1])K.rows('upper_arm'+(s>0?'L':'R'),[s*(o.x??.1),.11+(o.y||0),0],rows,w,.1,color,edge,{curve:.75,r:[0,s*Math.PI/2,0],step:.083,out:.022,...o,board:{s,stand:true}})},
  helmet(color,edge,flare=1){f.hat.material=mat(color);f.hat.geometry=new THREE.SphereGeometry(.165,20,10,0,6.3,0,1.6);f.hat.children[0].visible=false;for(let i=0;i<4;i++){const g=new THREE.CylinderGeometry(.16+.012*i*flare,.19+.018*i*flare,.05,22,1,true,.75,Math.PI*2-1.5),m=K.put(0,g,mat(color),[0,-.01-.042*i,-.005*i],0,f.hat);K.put(0,new THREE.CylinderGeometry(.19+.018*i*flare+.003,.19+.018*i*flare+.003,.012,22,1,true,.75,Math.PI*2-1.5),mat(edge,{glow:true,gap:.5}),[0,-.025,0],0,m)}},
  greaves(color,edge){for(const s of 'LR')for(const b of ['shin','forearm']){const g=new THREE.CylinderGeometry(.075,.06,.26,10,1,true);if(b==='forearm')g.rotateZ(Math.PI/2);K.put(b+s,g,mat(color),b==='shin'?[0,-.2,.0]:[s==='L'?.13:-.13,0,0])}}}

 const z=f.size
 f.hangs=[];f.turning=[]
 const hang=(c,bone)=>{c.bone=bone;f.hangs.push(c);f.cloths.push(c);f.scene.add(c.mesh);return c}
 Object.assign(K,{
  // (line: horns and crests say that they are bright by themselves, like steel does. lens.js neg.)
  glow:(c,gap=.55)=>mat(c,{glow:true,gap,line:gap<1?1.12:1}),
  // Two lit eyes that can be seen from the far camera.
  eyes:(c,at=[0,.1,.15],w=.05,r=.25)=>[1,-1].map(s=>K.put('head',new THREE.BoxGeometry(w,.016,.02),K.glow(c,1),[s*.052+at[0],at[1],at[2]],[0,s*.25,s*r])),
  // Eyes that are shut until he means it: they open with the band across the screen (glare.js) and stay lit.
  asleep:(...a)=>{f.asleep=K.eyes(...a);for(const m of f.asleep)m.visible=false},
  // A strip of cloth pinned at the top. flare widens the lower end.
  strip:(bone,[x,y,zz],w,len,color,{flare=1,a=0,rows=11,cols=3,gap=.2,lit,shape=0}={})=>hang(new Cloth({cols,rows,closed:false,drag:.985,passes:4,shape,material:glyphs(lit?new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}):std(color),{cell:[.022,.037],gap}),
   rest:(u,v,o)=>{const k=(u-.5)*w*(1+(flare-1)*v);return o.set(x+Math.cos(a)*k+Math.sin(a)*.06*v,y-len*v,zz-Math.sin(a)*k+Math.cos(a)*.06*v).multiplyScalar(z)}}),bone),
  cords:(bone,at,o)=>hang(new Cords({at,size:z,...o}),bone),
  around:(n,rx,rz,y,from=0,to=PI*2)=>Array.from({length:n},(_,i)=>{const a=from+(to-from)*(to-from>6.2?i/n:i/(n-1));return [Math.sin(a)*rx,y,Math.cos(a)*rz]}),
  // A frame that follows a bone but never tips over while the Sin lives.
  steady:(bone,at)=>{const g=new THREE.Group();prop(bone,g,at);g.parent.steady=true;return g},
  add:(g,geo,m,at=[0,0,0],r)=>{const q=new THREE.Mesh(geo,m);q.rotation.order='YXZ';q.position.set(...at);if(r)q.rotation.set(...r);q.castShadow=true;g.add(q);return q},
  turn:(g,speed,axis='y')=>f.turning.push([g,speed,axis]),
  // Lacquered plates laced in rows, shaped by the body itself. zone is GLSL on the rest pose.
  shell:(color,lace,zone,{out=.05,step=.062,gap=.22}={})=>{
   const c=new THREE.Color(lace),m=glyphs(std(color,{roughness:.42,metalness:.35}),{cell:[.018,.03],space:'rest',gap,vertex:'transformed+=normal*'+out.toFixed(3)+';',fragment:'if(!('+zone+'))discard;'+laces('vRest.y','abs(vRest.x)>.24?vRest.z:vRest.x',c,step)})
   for(const k of f.skins){const q=new THREE.SkinnedMesh(k.geometry,m);q.bind(k.skeleton,k.bindMatrix);q.castShadow=q.receiveShadow=true;q.frustumCulled=false;q.boundingSphere=k.boundingSphere;k.parent.add(q);f.coats.push(q)}},
  // The hanging panels of the skirt armor. They swing with the hips.
  tassets:(color,lace,{n=7,len=.36,w=.15,r=.2,y=.05,flare=1.3}={})=>{for(let i=0;i<n;i++){const a=(i+.5)/n*PI*2;if(f.cape&&Math.cos(a)<-.45)continue;hang(new Cloth({cols:3,rows:8,closed:false,drag:.97,passes:5,shape:.02,material:glyphs(std(color,{roughness:.42,metalness:.35}),{cell:[.018,.03],gap:.22,fragment:laces('vSheet.y','vSheet.x',new THREE.Color(lace),.062)}),
   rest:(u,v,o)=>{const k=(u-.5)*w*(1+(flare-1)*v),R=r+.1*v;return o.set(Math.sin(a)*R+Math.cos(a)*k,y-len*v,Math.cos(a)*R*.86-Math.sin(a)*k).multiplyScalar(z)}}),'hips')}},
  // Bowl, visor, neck guard and turned-back cheek plates.
  kabuto:(color,lace,metal)=>{
   const H=f.hat,m=mat(color),L=K.glow(lace,.5),M=K.glow(metal,.5),put=(g,q,at,r)=>K.put(0,g,q,at,r,H);H.visible=true;H.children[0].visible=false;H.material=m
   H.geometry=new THREE.SphereGeometry(.15,22,12,0,6.3,0,1.62).scale(1,.95,1.1)
   for(let i=0;i<8;i++)put(new THREE.TorusGeometry(.152,.0035,4,18,PI).scale(1,.95,1),M,[0,0,0],[0,i*PI/8,0])
   put(new THREE.CylinderGeometry(.022,.032,.022,10),M,[0,.145,0]);put(new THREE.CylinderGeometry(.152,.178,.022,18,1,true,-1,2),m,[0,.008,.012]);put(new THREE.CylinderGeometry(.178,.18,.008,18,1,true,-1,2),M,[0,-.005,.012])
   for(let i=0;i<4;i++){const a=1,t=.158+.019*i,b=.178+.024*i;put(new THREE.CylinderGeometry(t,b,.042,24,1,true,a,PI*2-2*a),m,[0,-.02-.034*i,0]);put(new THREE.CylinderGeometry(b+.002,b+.003,.009,24,1,true,a,PI*2-2*a),L,[0,-.04-.034*i,0])}
   for(const s of [1,-1]){put(new THREE.BoxGeometry(.055,.07,.012),m,[s*.155,-.035,.1],[0,s*.75,s*-.12]);put(new THREE.BoxGeometry(.03,.03,.016),M,[s*.158,-.035,.104],[0,s*.75,s*-.12])}},
  // Iron half mask. The eyes are all you see of the face.
  menpo:(color,eye,{full=false,moustache}={})=>{const mask=K.put('head',new THREE.SphereGeometry(.126,18,12,0,PI,full?.9:1.62,full?1.7:.98),mat(color,{gap:.4,cell:[.016,.026]}),[0,.095,.022]);K.put('head',new THREE.ConeGeometry(.017,.05,4),mat(color),[0,.085,.15],[-.25,0,0]);K.put('head',new THREE.BoxGeometry(.062,.01,.012),K.glow('#0b0808',1),[0,.038,.135]);const lids=K.eyes(eye,[0,.112,.138],.034,.22);if(moustache)for(const s of [1,-1])K.put('head',new THREE.ConeGeometry(.012,.07,4),mat(moustache,{gap:.5}),[s*.035,.052,.142],[0,0,s*1.9])
   K.put('neck',new THREE.CylinderGeometry(.1,.15,.07,18,1,true,-1.5,3),mat(color),[0,.035,.025]);return {mask,lids}},
   // A cloth hood: an arch over the brow, a soft crease along the top, and a fold that falls back to the nape. The face stays in the dark.
  hood:(color,edge,{mantle=true,face='#050507'}={})=>{
   const H=f.hat,m=mat(color,{gap:.2,cell:[.02,.034]}),R=[[.118,.116,.262,.03],[.098,.13,.281,.018],[.05,.143,.298,.006],[-.01,.149,.304,0],[-.066,.146,.296,-.012],[-.108,.138,.272,-.026],[-.136,.126,.234,-.04],[-.152,.112,.184,-.046],[-.158,.098,.124,-.044],[-.156,.086,.058,-.036],[-.15,.074,-.01,-.02],[-.146,.05,-.074,0]],U=22,low=-.078,p=[],uv=[],ix=[]
   R.forEach(([zz,w,top,lean],r)=>{for(let i=0;i<=U;i++){const s=i/U*2-1,mid=Math.min(.07,(top+low)/2),k=Math.abs(s),t=k*PI*.64,c=Math.cos(t),fold=1+.03*Math.sin(r*2.1+k*6)*k
     const x=Math.sign(s)*w*Math.sin(t)**.92*fold,y=(c>0?mid+(top-mid)*c:mid+(mid-low)*c/.426)+(r<7?.014:0)*(1-k)**5,zq=zz+lean*c-(r===0?.018*k*k:0)
     p.push(x,y-.135,zq-.01);uv.push((s+1)*.32,r*.055)}})
   for(let r=0;r<R.length-1;r++)for(let i=0;i<U;i++){const a=r*(U+1)+i,b=a+U+1;ix.push(a,a+1,b,b,a+1,b+1)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals()
   H.visible=true;H.geometry=g;H.material=glyphs(std(color),{cell:[.02,.034],gap:.2});H.children[0].visible=false;H.children[0].scale.setScalar(.001)
   // The hem round the face, and the dark inside.
   const rim=[];for(let i=0;i<=U;i++)rim.push(new V(p[i*3],p[i*3+1],p[i*3+2]+.004));K.put(0,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim),40,.0065,5),mat(edge,{gap:.4}),[0,0,0],0,H)
   if(face)K.put('head',new THREE.SphereGeometry(.119,16,12),new THREE.MeshBasicMaterial({color:face}),[0,.085,-.004])
   if(mantle){const n=40,q=[],qu=[],qi=[],L=[[.115,.06],[.15,.035],[.2,-.01],[.245,-.065],[.268,-.115]];L.forEach(([r,y],j)=>{for(let i=0;i<=n;i++){const a=i/n*PI*2,w=1+.05*j/4*Math.sin(a*9+1)+.03*j/4*Math.sin(a*5);q.push(Math.sin(a)*r*w,y-(j===4?.018*Math.cos(a*2):0)-.02*(j/4)*Math.max(0,Math.cos(a)),Math.cos(a)*r*w*.8);qu.push(i/n*1.5,j*.055)}})
    for(let j=0;j<4;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;qi.push(a,b,a+1,b,b+1,a+1)}
    const c=new THREE.BufferGeometry();c.setAttribute('position',new THREE.Float32BufferAttribute(q,3));c.setAttribute('uv',new THREE.Float32BufferAttribute(qu,2));c.setIndex(qi);c.computeVertexNormals();K.put('neck',c,H.material,[0,0,0])
    const e=[];for(let i=0;i<n;i++)e.push(new V().fromArray(q,(4*(n+1)+i)*3));K.put('neck',new THREE.TubeGeometry(new THREE.CatmullRomCurve3(e,true),60,.006,5,true),mat(edge,{gap:.4}),[0,0,0])}},
  // Two solid horns that grow out of the brow plate, out, up and in again. pts: one side, from the root to the tip.
  horns:(color,pts=[[.03,.03,.165],[.1,.06,.175],[.185,.13,.165],[.225,.235,.145],[.205,.345,.125],[.165,.42,.115]],r=.021)=>{const m=K.glow(color,.62),n=14;for(const s of [1,-1]){const c=new THREE.CatmullRomCurve3(pts.map(([x,y,q])=>new V(s*x,y,q)));for(let i=0;i<n;i++){const a=c.getPoint(i/n),b=c.getPoint((i+1)/n),t=u=>r*(1-.88*u**1.3),q=new THREE.Mesh(new THREE.CylinderGeometry(t((i+1)/n),t(i/n),a.distanceTo(b)*1.12,7).scale(1,1,.6),m);q.position.copy(a).lerp(b,.5);q.quaternion.setFromUnitVectors(UP,b.sub(a).normalize());q.castShadow=true;f.hat.add(q)}}},
 // Shoulder boards. They hang flat on the outside of the arm.
  sode:(color,lace,{w=.25,rows=5,only}={})=>{for(const s of only?[only]:[1,-1]){K.rows('upper_arm'+(s>0?'L':'R'),[s*.035,.135,0],rows,w,.066,color,lace,{curve:.5,r:new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V(0,0,-s),new V(-s,0,0),new V(0,1,0))).toArray().slice(0,3),step:.054,out:.012,flare:.02,board:{s}})}},
  // Full armor in two calls: plates, then lacing.
  gosoku:(color,lace,o={})=>{K.shell(color,lace,'vRest.y>.98&&vRest.y<1.37&&abs(vRest.x)<.185',{out:.052});K.shell(color,lace,'abs(vRest.x)>.46&&abs(vRest.x)<.7&&vRest.y>1.2',{out:.016,step:.07});K.shell(color,lace,'vRest.y>.1&&vRest.y<.46&&abs(vRest.x)<.3',{out:.02,step:.09});K.sode(color,lace,o);K.tassets(color,lace,o)},
  // The ground under a Sin carries the color of the sword.
  ground:(c,r=1.5)=>{const g=new THREE.Group(),m=new THREE.Mesh(new THREE.RingGeometry(.2,r,40,6).rotateX(-PI/2),plain(new THREE.MeshBasicMaterial({color:c,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),{cell:[.05,.085],space:'rest',gap:.04,fragment:'{float d=length(vRest.xz)/'+r.toFixed(2)+';outgoingLight*=.3*(1.-d)*(1.-d)*step(.35,hash(id+3.));}'}));g.add(m);prop('hips',g,[0,0,0]);m.castShadow=false;g.parent.ground=true}
 })
 return K
}
const coin=(r=.034)=>new THREE.CylinderGeometry(r,r,.012,9).rotateX(PI/2)
const bead=r=>new THREE.SphereGeometry(r,9,7)
// A flat crest, pointed at the tip.
const horn=(l,w,bend)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.quadraticCurveTo(bend-w*.75,l*.55,bend*.9,l);s.quadraticCurveTo(bend+w*.7,l*.5,w/2,0);return new THREE.ShapeGeometry(s,10)}
const rnd=(a,b)=>a+(b-a)*Math.random()
// Calls make the right number of times a second whatever the frame rate.
const often=()=>{let d=0;return (dt,n,f)=>{d+=dt*n;while(d>1){d--;f()}}}
const spot=(f,r,y)=>{const a=Math.random()*6.283;return new V(f.pos.x+Math.sin(a)*r,f.pos.y+y,f.pos.z+Math.cos(a)*r)}
const round=(K,f,pts,r,m,at)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>new V(...p))),n=8;for(let i=0;i<n;i++){const a=c.getPoint(i/n),b=c.getPoint((i+1)/n),q=new THREE.Mesh(new THREE.CylinderGeometry(r*(1.04-(i+1)/n),r*(1.06-i/n),a.distanceTo(b)*1.15,8),m);q.position.copy(a).lerp(b,.5);q.quaternion.setFromUnitVectors(UP,b.sub(a).normalize());q.castShadow=true;f.hat.add(q)}}
export const bits={coin,bead,horn,often,spot,round}
// Every Sin has the player's body and robe. Only the armor, the mask, the sword and the air around them differ.
export const wear={
 // Black lacquer bought with other people's money.
 Greed(K,f,A){
  const B='#1b1815',G='#d8a838';K.gosoku(B,A,{w:.27});K.kabuto(B,A,G);K.menpo('#c8962c',A,{moustache:'#2a2320'})
  K.put(0,new THREE.TorusGeometry(.062,.017,6,26),K.glow(G,.6),[0,.1,.175],0,f.hat);for(const s of [1,-1])K.put(0,horn(.23,.045,.09),K.glow(G,.6),[s*.05,.05,.17],[0,s>0?0:PI,0],f.hat)
  K.cords('hips',[[-.15,.02,.2],[-.11,.02,.215],[.13,.02,.21]],{len:.34,rows:9,geo:coin(.023),mat:K.glow(G,.45)})
  K.ground(A,1.2);const t=often();f.haunt=(dt,fx)=>t(dt,15,()=>fx.burst(spot(f,rnd(.15,.65),rnd(.5,1.9)),{count:1,color:Math.random()<.5?G:A,speed:.25,up:0,fall:1.5,life:1,size:.06}))
 },
 // White armor, a moon on the brow and hair to the waist.
 Lust(K,f,A){
  const W='#dfe3ec',S='#e9f3ff';f.hat.visible=false;K.gosoku(W,A,{w:.2,rows:4,len:.32});K.put('head',new THREE.SphereGeometry(.137,18,12,0,6.3,0,1.75),K.mat('#15141a'),[0,.1,-.018]);K.menpo('#f3eff2',A,{full:true});K.put('head',new THREE.BoxGeometry(.03,.011,.012),K.glow('#b3263c',1),[0,.04,.146])
  K.put('head',new THREE.CylinderGeometry(.142,.142,.034,22,1,true),K.mat(W,{gap:.4}),[0,.155,-.006],[.06,0,0]);const m=new THREE.Shape();m.absarc(0,0,.11,-PI*.98,-.02*PI,false);m.absarc(0,.035,.094,-.06*PI,-PI*.94,true);K.put('head',new THREE.ShapeGeometry(m,20),K.glow(A,.8),[0,.29,.135])
  K.strip('head',[0,.15,-.19],.1,.95,'#121217',{flare:1.5,cols:4,rows:12,gap:.28,shape:.012});K.put('head',bead(.036),K.glow('#a52f48',.5),[0,.15,-.145])
  K.ground(A,1.2);const t=often();f.haunt=(dt,fx,time)=>t(dt,18,()=>{const a=time*1.1+rnd(0,6.28),r=rnd(.5,1.05);fx.burst(new V(f.pos.x+Math.sin(a)*r,f.pos.y+rnd(.1,2),f.pos.z+Math.cos(a)*r),{count:1,color:Math.random()<.65?A:S,speed:.12,dir:new V(Math.cos(a),.1,-Math.sin(a)).multiplyScalar(12),up:0,fall:.35,life:1.3,size:.06})})
 },
 // Rusted siege iron under a straw rain cape.
 Gluttony(K,f,A){
  const I='#6a4634',E='#8a7a5c',N='#3a3431';K.gosoku(I,A,{w:.29,rows:5,len:.4,w2:.17});K.kabuto(N,A,E);K.menpo('#54392c',A,{moustache:'#cfc3a0'})
  for(const s of [1,-1]){round(K,f,[[s*.12,.04,.04],[s*.24,.07,.05],[s*.3,.17,.06],[s*.27,.28,.07]],.03,K.glow('#d8ccaa',.5));K.put('head',new THREE.ConeGeometry(.013,.06,5),K.glow('#efe6cc',.7),[s*.045,.05,.14])}
  // Straw lies over the shoulders and back.
  for(let i=0;i<96;i++){const a=.8+(i%32)/31*(PI*2-1.6),k=i/32|0;K.put('spine003',new THREE.ConeGeometry(.013,.24+.05*(i%3),4).translate(0,-.12,0).rotateX(PI),K.mat(['#b79f66','#94803f','#cdb778'][i%3],{gap:.5}),[Math.sin(a)*(.15+.035*k),.2-.07*k,Math.cos(a)*(.12+.035*k)-.02],[PI-.42-.06*(i%4),a,0])}
  for(let i=0;i<20;i++){const a=i/20*6.283;K.put('hips',bead(.03),K.mat(i%2?'#b79f66':'#8d7642'),[Math.sin(a)*.205,.09,Math.cos(a)*.18])}
  f.blade=[1.3,1.8,1.1];K.ground(A,1.2);const t=often(),d=often();f.haunt=(dt,fx)=>{t(dt,13,()=>fx.burst(spot(f,rnd(.08,.28),rnd(1.3,1.6)),{count:1,color:A,speed:.2,up:.7,fall:-.5,life:1.2,size:.07}));if(f.speed>.3)d(dt,12,()=>fx.burst(spot(f,.3,.05),{count:1,color:'#8d7c62',speed:1,up:.7,fall:2,life:.6,size:.08}))}
 },
 // A warrior monk who sat down and was nearly forgotten.
 Sloth(K,f,A){
  const G='#5f6a58',C='#c9c8b6',M='#7f9a4e';K.gosoku(G,A,{w:.24});f.hat.material=K.mat(C,{gap:.25});f.hat.children[0].visible=false;f.hat.position.z=-.012
  {const P=[[0,.155],[.06,.145],[.115,.105],[.145,.045],[.152,-.02],[.15,-.09],[.185,-.15],[.235,-.205],[.25,-.245]].map(p=>new THREE.Vector2(...p));f.hat.geometry=new THREE.LatheGeometry(P,30,.68,PI*2-1.36);K.put(0,new THREE.LatheGeometry(P.slice(0,4),14,-.7,1.4),f.hat.material,[0,0,0],0,f.hat)}
  K.put('head',new THREE.CylinderGeometry(.137,.14,.085,20,1,true,-1.45,2.9),K.mat(C,{gap:.25}),[0,.03,.012]);K.put('head',new THREE.SphereGeometry(.122,14,10),K.mat('#14131a'),[0,.1,.015]);K.eyes(A,[0,.112,.138],.042,.05)
  K.cords('spine003',Array.from({length:7},(_,i)=>{const x=(i-3)*.035;return [x,.06-.01*Math.abs(i-3),.175,.55+.16*(3-Math.abs(i-3))]}),{len:.3,rows:6,geo:bead(.021),mat:K.mat('#3c2f40'),end:[bead(.026),K.glow(A,.7)]})
  for(let i=0;i<34;i++){const s=i%2?1:-1;K.put(i%3?'spine003':'head',new THREE.DodecahedronGeometry(rnd(.014,.032)),K.mat(i%4?M:'#a9b27c',{gap:.5}),i%3?[s*rnd(.07,.2),rnd(.13,.19),rnd(-.12,.06)]:[s*rnd(0,.09),rnd(.24,.285),rnd(-.1,.02)])}
  K.ground(A,1.4);const t=often(),u=often();f.haunt=(dt,fx)=>{t(dt,16,()=>fx.burst(spot(f,rnd(.2,1.2),.06),{count:1,color:A,speed:.2,up:.12,fall:-.03,life:1.8,size:.09}));u(dt,4,()=>fx.burst(spot(f,rnd(.2,.6),rnd(.5,1.7)),{count:1,color:M,speed:.1,up:.2,fall:-.12,life:1.8,size:.05}))}
 },
 // You, in the same hat and scarf, with a polished mask and mended plates.
 Envy(K,f,A){
  const S='#f4fbff';K.gosoku('#48685a',A,{w:.23,rows:4,len:.33});const mask=K.put('head',new THREE.SphereGeometry(.128,20,14,0,PI,.75,1.85),K.glow('#e9fff4',.7),[0,.09,.02]);for(let i=0;i<5;i++)K.put('head',new THREE.BoxGeometry(.004,.05+.022*(i%3),.006),K.glow('#234a39',1),[-.035+.02*i,.1-.012*i,.147],[0,0,.5-i*.5]);
  // Black holes in a white face. Only close up, in the band (glare.js), something burns in them and the mask is in the dark.
  f.masked=[[mask,'#e9fff4',.27],[K.eyes('#173126',[0,.115,.142],.032,.12)[0],'#6affc4',1.5]]
  for(let i=0;i<18;i++){const a=i*2.4;K.put('spine003',new THREE.BoxGeometry(.007,.05+.07*(i%4)/3,.007),K.glow(S,.95),[Math.sin(a)*.17,-.16+.28*((i*.37)%1),Math.cos(a)*.145],[0,a,(i%5-2)*.5])}
  for(let i=0;i<9;i++){const a=i*.9;K.put(0,new THREE.BoxGeometry(.006,.006,.1+.07*(i%3)),K.glow(A,.9),[Math.sin(a)*.2,.056,Math.cos(a)*.2],[.3,a+(i%2?.3:-.3),0],f.hat)}
  K.ground(A,1.2);const t=often();f.haunt=(dt,fx)=>t(dt,15,()=>fx.burst(spot(f,rnd(.35,.85),rnd(.2,1.9)),{count:1,color:Math.random()<.7?A:S,speed:.1,up:.1,fall:-.1,life:.6,size:.07}))
 },
 // Red lacquer, a demon's jaw and one horn left.
 Wrath(K,f,A){
  const R='#a3211d',I='#2a1513';K.gosoku(R,A,{w:.28,rows:6,only:1});K.kabuto(R,A,'#c98b3c');K.menpo('#8e1b18',A,{moustache:'#e6dcc0'});for(const s of [1,-1])for(const x of [.02,.045])K.put('head',new THREE.ConeGeometry(.009,.038,4),K.glow('#f2ead4',.9),[s*x,.05,.142])
  round(K,f,[[.075,.07,.12],[.13,.15,.14],[.15,.27,.12],[.11,.38,.09]],.027,K.glow('#eadfc8',.6));K.put(0,new THREE.CylinderGeometry(.019,.028,.085,8),K.glow('#eadfc8',.6),[-.09,.095,.12],[.25,0,.5],f.hat);K.put(0,new THREE.CylinderGeometry(.015,.019,.012,6),K.glow(A,1),[-.112,.137,.131],[.25,0,.5],f.hat)
  for(let i=0;i<6;i++)K.put('forearmR',new THREE.CylinderGeometry(.056,.056,.03,10,1,true).rotateZ(PI/2),K.mat('#e6dcc0'),[-.03-.04*i,0,0])
  for(const [i,[x,y]] of [[-.09,.08],[.05,.02],[.1,.13]].entries()){const g=new THREE.Group();K.put(0,new THREE.CylinderGeometry(.006,.006,.36,5).rotateX(PI/2),K.mat('#8a6a48'),[0,0,-.16],0,g);K.put(0,new THREE.BoxGeometry(.045,.004,.09),K.glow('#e8dcc2',.6),[0,0,-.3],0,g);const h=K.put('spine003',new THREE.BoxGeometry(.001,.001,.001),K.mat(I),[x,y,-.16]);g.rotation.set(.35-.1*i,.25-.25*i,0);h.add(g)}
  const second=f.sword.clone(true);second.scale.setScalar(.72);second.rotation.x=.06;f.second=K.put('handL',new THREE.BoxGeometry(.001,.001,.001),K.mat('#000'),[.085,-.03,0]);f.second.add(second)
  K.ground(A,1.2);const t=often(),u=often();f.haunt=(dt,fx)=>{t(dt,3.5,()=>{const a=spot(f,rnd(.2,.5),rnd(.3,1.7));for(let i=0;i<3;i++){fx.slash(a.clone(),rnd(-1.3,1.3)+PI/2,{length:rnd(.15,.35),width:.018,color:A,life:.1});a.add(new V(rnd(-.09,.09),-.11,rnd(-.07,.07)))}});u(dt,11,()=>fx.burst(spot(f,rnd(.15,.55),rnd(.3,1.7)),{count:1,color:A,speed:1.3,up:.5,fall:5,life:.45,size:.05}))}
 },
 // White and gold. There is not a scratch on it.
 Pride(K,f,A){
  const W='#ece8dc',G='#f3c44a';K.gosoku(W,A,{w:.28,rows:6,len:.4});K.kabuto(W,A,G);K.menpo('#f2efe6',A,{full:true,moustache:'#26242a'})
  for(const s of [1,-1])K.put(0,horn(.42,.06,.15),K.glow(G,.7),[s*.035,.05,.175],[0,s>0?0:PI,0],f.hat);K.put(0,new THREE.CylinderGeometry(.05,.05,.014,22).rotateX(PI/2),K.glow(G,.7),[0,.12,.18],0,f.hat);K.put(0,new THREE.CylinderGeometry(.03,.03,.016,18).rotateX(PI/2),K.glow(A,.8),[0,.12,.183],0,f.hat)
  f.blade=[1,1,1.12];K.ground(A,1.3);const t=often();f.haunt=(dt,fx)=>t(dt,17,()=>{const p=spot(f,rnd(.8,1.4),rnd(.1,2.1));fx.burst(p,{count:1,color:A,speed:.05,dir:f.pos.clone().setY(f.pos.y+1.2).sub(p).multiplyScalar(45),up:0,fall:0,life:.8,size:.065})})
 }
}
// A man hired to bring back a head: fur on the shoulders, rope at the hip, a wide flat hat.
wear['set:Hunter']=(K,f)=>{
 const F=K.mat('#4a4038',{gap:.5}),R=K.mat('#a98f5e')
 for(let i=0;i<22;i++){const a=i/22*6.283;K.put('neck',new THREE.ConeGeometry(.05,.2,4),F,[Math.sin(a)*.2,-.06,Math.cos(a)*.17],[Math.PI-.5*Math.cos(a),0,.5*Math.sin(a)])}
 for(let i=0;i<3;i++)K.put('hips',new THREE.TorusGeometry(.1+.015*i,.014,5,18),R,[-.2,-.02,.05],[0,1.3,.1*i]);f.hat.scale.set(1.18,.7,1.18)
}
// His flag: pale cloth over the back, one red stroke for each time he killed you.
wear['set:Rival']=(K,f)=>{
 const r=f.look_.rival,pole=K.mat('#4a3a30'),G=K.steady('spine003',[0,.1,-.2]);K.add(G,new THREE.CylinderGeometry(.016,.016,1.5,6),pole,[0,.62,0]);K.add(G,new THREE.CylinderGeometry(.012,.012,.52,6).rotateZ(Math.PI/2),pole,[.22,1.34,0])
 K.add(G,new THREE.PlaneGeometry(.5,1.02),K.glow('#d8d2c2',.28),[.24,.82,0]);for(let i=0;i<Math.min(9,r.wins);i++){const row=Math.floor(i/3);for(const z of [.012,-.012])K.add(G,new THREE.BoxGeometry(.12,.05,.008),K.glow('#ff2a1c',1),[.09+.15*(i%3),1.2-row*.27,z],[0,0,.9+.2*Math.sin(i*3)])}
 if(r.armor){K.helmet('#3a3230','#b3443a');K.cuirass('#3a3230','#b3443a');K.shoulders('#3a3230','#b3443a',.24,4)}
 else K.put('head',new THREE.TorusGeometry(.128,.016,6,22),K.glow('#d8d2c2',.6),[0,.12,0],[Math.PI/2,0,0])
 // What he dug out of your grave: the white sleeve cloth, worn as a sash.
 K.strip('spine003',[.02,.2,.17],.13,.75,'#e8e6dc',{flare:1.2,a:.3});if(r.scars)for(let i=0;i<Math.min(3,r.scars);i++)K.put('head',new THREE.BoxGeometry(.018,.15,.02),K.glow('#ff8a76',1),[.04-.05*i,.1,.125],[0,0,.5])
}
