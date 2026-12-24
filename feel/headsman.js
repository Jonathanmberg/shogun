// The Headsman. The last of the eight, on the Shogun's killing ground. A white robe, a black cap, one broad blade with the names of everybody it has met.
// You do not cut him. Nobody does. There is one moment when nothing is between you and him, and it is when his sword stands over his head (circle.js):
// in under it, across his stomach, and out behind him. Five lanterns stand round the ground, each with a ring on it. Every cut puts one out, and it
// runs down the front of his robe. When the last one is dark he comes apart.
import * as THREE from 'three'
import {blows} from './enemy.js'
import {wear} from './regalia.js'
import {glyphs} from './ascii.js'
import {S,CUT,SCHOOLS,teach} from './schools.js'
import {POSE} from './stances.js'
import {circle} from './circle.js'
import {melt,keep} from './lone.js'
import {name} from './keys.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,PI=Math.PI,TAU=PI*2,rnd=(a,b)=>a+(b-a)*Math.random(),O=(k,o)=>()=>CUT[k](o),BLOOD='#d8261c'
export const CUTS=5
// ---------------- what he wears ----------------
// Down the front of the robe, further with every cut. (aU: where round his waist the cloth is; 0 is in front.)
const STAIN='{float q_=min(vU,1.-vU),n_=hash(floor(id*vec2(1.,.34)))*.05,w_=(.03+.17*stain)*(1.-.35*vV)+n_;float r_=step(q_,w_)*step(vV,stain*1.25+n_*3.)*step(.01,stain);outgoingLight=mix(outgoingLight,vec3(1.25,.09,.06)*(dot(outgoingLight,vec3(.33))*1.15+.02),r_);}'
wear['set:Block']=(K,f)=>{
 const stain=f.stain_={value:0},R=f.look_.robe,std=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:.85,side:THREE.DoubleSide,...o});f.hat.visible=false;f.sheath.visible=false
 {const c=f.robe,w=c.cols+1,a=new Float32Array(w*c.rows*2);for(let j=0;j<c.rows;j++)for(let i=0;i<w;i++)a.set([i/c.cols,j/(c.rows-1)],(j*w+i)*2);c.geometry.setAttribute('aU',new THREE.BufferAttribute(a,2))
  c.mesh.material=glyphs(std(R),{cell:[.02,.034],gap:.2,uniforms:{...f.fx,stain},vertexHead:'attribute vec2 aU;varying float vU,vV;',vertex:'vU=aU.x;vV=aU.y;',fragmentHead:'uniform float stain;varying float vU,vV;',fragment:STAIN})}
 // And on the breast of it, from where it began.
 {const m=glyphs(std(R),{cell:[.02,.034],space:'rest',gap:.2,uniforms:{...f.fx,stain},vertex:'transformed+=normal*.028;',fragmentHead:'uniform float stain;',fragment:'if(vRest.y<.9||vRest.y>1.5||abs(vRest.x)>.36)discard;{float d_=length(vec2(vRest.x*.8,(vRest.y-1.0)*1.25)),r_=step(d_,.05+.17*stain+hash(id)*.05)*step(0.,vRest.z)*step(.01,stain);outgoingLight=mix(outgoingLight,vec3(1.25,.09,.06)*(dot(outgoingLight,vec3(.33))*1.15+.02),r_);}'});for(const c of f.coats)c.material=m}
 // The cap of the court: tall, black, lacquered, a little bent.
 const cap=new THREE.LatheGeometry([[.119,0],[.126,.012],[.121,.06],[.112,.17],[.103,.27],[.088,.36],[.062,.425],[.03,.452],[0,.458]].map(p=>new THREE.Vector2(...p)),22).scale(.9,1,1.1),q=cap.attributes.position;for(let i=0;i<q.count;i++){const y=q.getY(i);q.setZ(i,q.getZ(i)-.42*y*y)}cap.computeVertexNormals()
 const C=K.put('head',cap,K.mat('#2c2930',{gap:.36,cell:[.018,.03]}),[0,.135,-.012],[-.1,0,0]);K.put('head',new THREE.TorusGeometry(.123,.008,5,26).rotateX(PI/2).scale(.92,1,1.1),K.glow('#b9b09c',.5),[0,.012,0],0,C)
 for(const s of [1,-1]){K.put('head',new THREE.CylinderGeometry(.0055,.0055,.2,5),K.glow('#b9b09c',.6),[s*.098,.06,.072],[.28,0,-s*.34]);K.strip('head',[s*.112,.13,-.02],.042,.62,'#cfc8b8',{flare:1.1,rows:10,a:s*.5,gap:.3,shape:.004})}
 // A face painted white. One red stroke down the middle of it, where he would begin.
 K.put('head',new THREE.SphereGeometry(.127,20,14,0,PI,.62,1.72),K.mat('#d3cbbb',{gap:.24,cell:[.013,.021]}),[0,.082,.02]);K.put('head',new THREE.BoxGeometry(.013,.17,.014),K.glow('#c0261c',.8),[0,.1,.146],[-.06,0,0]);K.eyes('#0d0a0a',[0,.106,.138],.046,.08);K.put('head',new THREE.BoxGeometry(.05,.009,.012),K.glow('#120c0c',1),[0,.022,.137]);K.asleep('#ff5a3c',[0,.106,.147],.022,.08)
 // Sleeves bound up with a red cord, crossed on his back and his breast. A wide black belt.
 const cord=K.glow('#a3201a',.55);for(const s of [1,-1])K.put('spine003',new THREE.TorusGeometry(.232,.0125,6,34).rotateX(PI/2).scale(.98,1,.72).rotateZ(s*.86),cord,[0,.03,.012]);K.put('spine001',new THREE.CylinderGeometry(.181,.187,.125,24,1,true).scale(1,1,.82),K.mat('#17130f',{gap:.34}),[0,.02,.006]);K.strip('spine001',[.05,.0,.165],.06,.4,'#17130f',{flare:1.2,rows:8,a:.12,gap:.34})
 // The names. Every one of them a small board on a string.
 const board=new THREE.BoxGeometry(.036,.062,.008),wood=K.mat('#c39a60',{gap:.24,cell:[.012,.02]});for(const s of [1,-1])K.cords('hips',Array.from({length:5},(_,i)=>{const a=s*(.62+i*.28);return [Math.sin(a)*.2,.03,Math.cos(a)*.17,.8+.35*((i*7)%5)/5]}),{len:.4,rows:6,geo:board,mat:wood,every:1})
 // The sword: as broad as a hand, straight, square at the end. Names in it too. The edge is the only thing on him that shines.
 for(const b of f.blades)b.visible=false
 const W=.092,A=.15,Z=1.04,body=new THREE.Shape();body.moveTo(0,-W*.48);body.lineTo(Z-A,-W*.52);body.lineTo(Z-A-.05,W*.5);body.lineTo(0,W*.42);body.closePath()
 const flat=new THREE.ExtrudeGeometry(body,{depth:.011,bevelEnabled:false}).translate(0,0,-.0055).rotateY(-PI/2).translate(0,.012,A),uv=flat.attributes.uv,p=flat.attributes.position;for(let i=0;i<p.count;i++)uv.setXY(i,p.getZ(i),p.getY(i)+.05)
 f.sword.add(new THREE.Mesh(flat,glyphs(new THREE.MeshStandardMaterial({color:'#8d979b',roughness:.5,metalness:.3,emissive:'#2a3034'}),{cell:[.021,.03],exact:true,page:.42,uniforms:f.fx})),new THREE.Mesh(new THREE.BoxGeometry(.004,.007,Z-A).translate(0,-W*.5+.011,A+(Z-A)/2),K.glow('#f2f0e6',1)),new THREE.Mesh(new THREE.BoxGeometry(.03,W*1.05,.022).translate(0,.012,A-.008),K.mat('#4a3b26')))
 const slip=new THREE.PlaneGeometry(.05,.16).translate(0,-.09,0);for(const s of [1,-1]){const m=new THREE.Mesh(slip,K.glow('#d9d2c0',.35));m.position.set(s*.02,-.03,.12);m.rotation.set(0,.4*s,s*.35);f.sword.add(m)}
 let t=0;f.haunt=(dt,fx)=>{if(!(stain.value>0)||f.hid)return;t-=dt;if(t<=0){t=.5-.38*stain.value;const c=f.bone.spine001.getWorldPosition(new V());c.x+=Math.sin(f.yaw)*.16;c.z+=Math.cos(f.yaw)*.16;fx.burst(c,{count:1+Math.round(2*stain.value),color:BLOOD,speed:.5,up:.1,fall:7,life:.7,size:.07})}}
}
// ---------------- how he holds it ----------------
Object.assign(POSE,{
 // The blade stands in front of his face and cuts it in two.
 blockside:S([-.045,-.38,.35],[0,1,.07],{drop:.02,lean:.0,len:.2,wide:.15}),
 blockpoint:S([-.36,-.22,-.22],[.08,-.05,1],{drop:.2,turn:-1,lean:.1,len:.54,lead:'L'}),
 // On his shoulder, the way he walks to work.
 blockclash:S([-.3,-.24,.2],[-.12,.62,-.78],{drop:.09,turn:-.34,lean:.02,len:.42,lead:'L'}),
 // Water runs off it. He looks at it, not at you.
 blocktalk:S([-.36,-.47,.33],[1,.03,.1],{drop:.02,lean:.16,len:.12,wide:.15,left:[.33,-.51,.36]})})
SCHOOLS.Block={clash:'blockclash',high:'ringhigh',side:'blockside',tail:'ringlow',point:'blockpoint',one:false,away:'slide',a:[O('kesa'),O('men')],b:[O('back')],over:[O('cleave')],thrust:[O('tsuki')],charge:[O('cleave')],
 walk:(e,dt,k)=>({dir:k.round(e.side).addScaledVector(k.to,(k.far-3.9)*.5),speed:1.1}),sway:[.02,.5]}
// ---------------- the lanterns ----------------
class Lantern{
 constructor(scene,b,x,y,z,yaw){
  const g=this.g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=yaw;this.scene=scene;this.lit=1;this.on=true
  const paper=this.paper=glyphs(new THREE.MeshBasicMaterial({color:'#ffc78c',side:THREE.DoubleSide}),{cell:[.03,.046],gap:.62,space:'rest'}),ink=glyphs(new THREE.MeshBasicMaterial({color:'#1c120c'}),{cell:[.02,.03],gap:.8,space:'rest'}),wood=glyphs(new THREE.MeshStandardMaterial({color:'#2a211a',roughness:.9}),{cell:[.03,.05],gap:.3,space:'rest'})
  const add=(geo,m,...at)=>{const q=new THREE.Mesh(geo,m);q.position.set(...at);g.add(q);return q}
  add(new THREE.CylinderGeometry(.2,.2,.5,20,1,true),paper,0,0,0);for(const s of [1,-1])add(new THREE.CylinderGeometry(.21,.21,.045,20),wood,0,s*.27,0)
  // A ring, in one stroke, on every side of it.
  for(let i=0;i<4;i++){const a=i*PI/2,r=add(new THREE.TorusGeometry(.115,.02,6,30,TAU-.5).rotateZ(1.2),ink,Math.sin(a)*.2,0,Math.cos(a)*.2);r.rotation.y=a}
  this.color=paper.color.clone();this.light={p:new V(x,y,z),color:'#ffb873',k:1.1};b.lamps.push(this.light);this.b=b;scene.add(g)}
 out(fx){if(!this.on)return;this.on=false;const i=this.b.lamps.indexOf(this.light);if(i>=0)this.b.lamps.splice(i,1);sfx.play('soot_hum',{at:this.light.p,volume:.5,rate:1.5});sfx.play('rift_close',{at:this.light.p,volume:.25,rate:1.8});fx.burst(this.light.p,{count:34,color:'#8d8478',speed:.9,up:1.5,fall:-.7,life:1.6,size:.13});fx.burst(this.light.p,{count:18,color:'#ffb873',speed:2.4,up:.6,fall:2,life:.6,size:.08})}
 update(dt,time,i){const want=this.on?.92+.08*Math.sin(time*7+i*2.1)*Math.sin(time*3.3+i):.05;this.lit+=(want-this.lit)*Math.min(1,dt*(this.on?6:9));this.paper.color.copy(this.color).multiplyScalar(this.lit)}
 dispose(){this.scene.remove(this.g);const i=this.b.lamps.indexOf(this.light);if(i>=0)this.b.lamps.splice(i,1)}}
// ---------------- the ground ----------------
function ground(c,h){
 const {land,P}=h,b=c.b,R=h.d.r-1,H=(x,z)=>land.world.height(x,z),r=k=>{const n=Math.sin(k*47.3+c.X*.6)*43758.5453;return n-Math.floor(n)},W='#4b3d2e',CANE='#8a7a4c'
 // A fence of crossed canes round the back of it, so that people could look.
 for(let i=0;i<15;i++){const a=PI*.62+i/14*PI*.76,x=Math.sin(a)*(R+.6),z=Math.cos(a)*(R+.6);c.at(x,z,a);b.round?.(x,z,.3);for(const s of [1,-1])b.add(new THREE.CylinderGeometry(.024,.028,2.5,6),CANE,s*.02,1.12,0,[0,0,s*.52]);b.add(new THREE.CylinderGeometry(.022,.022,1.75,6),CANE,0,1.12,.03,[0,0,PI/2]);if(i%4===0)b.box(0,0,0,.11,2.3,.11,W)}
 // Where they knelt: a mat on boards, the block, a tray of sand, a bucket and the ladle.
 c.at(0,-3.9,0);b.box(0,0,0,2.3,.14,1.5,W);b.box(0,.14,0,2,.05,1.1,'#a4966a');for(const s of [1,-1])b.box(s*.98,.145,0,.05,.055,1.1,'#1d1a16');b.add(new THREE.CylinderGeometry(.2,.25,.34,12),'#33261c',0,.34,.62);b.add(new THREE.CylinderGeometry(.19,.19,.012,12),'#6b1a14',0,.52,.62);b.box(0,.0,1.45,1.3,.16,.8,W);b.box(0,.1,1.45,1.18,.08,.68,'#9b8c68')
 b.add(new THREE.CylinderGeometry(.24,.2,.36,14),'#6d5638',1.6,.18,.5);b.add(new THREE.CylinderGeometry(.21,.21,.01,14),'#20323a',1.6,.345,.5);b.add(new THREE.CylinderGeometry(.014,.014,.7,5),CANE,1.72,.5,.5,[.0,0,-.9])
 // Their names, on ropes, more than anybody has counted.
 for(let k=0;k<3;k++){const z=-6.4-.75*k,n=22-2*k,y=2.05+.36*k,half=4.4-.3*k;c.at(0,z,0);for(const s of [1,-1])b.box(s*half,0,0,.12,y+.25,.12,W)
  const at=u=>{const x=(u-.5)*2*half;return [x,y-.34*(1-(2*u-1)**2)]};for(let i=0;i<16;i++){const [x0,y0]=at(i/16),[x1,y1]=at((i+1)/16);b.add(new THREE.CylinderGeometry(.011,.011,Math.hypot(x1-x0,y1-y0)+.02,4),'#a89468',(x0+x1)/2,(y0+y1)/2,0,[0,0,Math.atan2(y1-y0,x1-x0)+PI/2])}
  for(let i=1;i<n;i++){const [x,q]=at(i/n);b.box(x,q-.25-.05*r(i+k*31),0,.085,.24,.014,['#b28d58','#9c7a4a','#c7a56c'][(i+k)%3],[.12*(r(i*3+k)-.5),.5*(r(i+k*7)-.5),.16*(r(i*5+k)-.5)])}}
 for(const [a,q] of [[1.7,R+1.6],[4.55,R+1.4]])c.at(Math.sin(a)*q,Math.cos(a)*q,a+PI).banner('#e8e2d2',3.4)
 // Five lights. One for every cut.
 const L=h.lamps=[];for(let i=0;i<CUTS;i++){const a=PI+(i-2)*TAU/CUTS,q=R*.8,x=Math.sin(a)*q,z=Math.cos(a)*q,y=H(c.X+x,c.Z+z)
  c.at(x,z,a);b.round?.(x,z,.28);for(let j=0;j<3;j++){const u=j/3*TAU;b.add(new THREE.CylinderGeometry(.024,.03,1.62,6),'#1f1c1a',Math.sin(u)*.19,.8,Math.cos(u)*.19,[-Math.cos(u)*.24,0,Math.sin(u)*.24])}b.add(new THREE.TorusGeometry(.17,.017,5,18).rotateX(PI/2),'#1f1c1a',0,1.5,0)
  L.push(new Lantern(land.scene,b,c.X+x,y+1.86,c.Z+z,a))}
 // Which one goes: the farthest behind him first, the one you came past last.
 const order=[2,1,3,0,4];h.dark=n=>{for(let i=0;i<n;i++)L[order[i]]?.out(h.fx)}
 if(!h.open&&land.hidden?.beaten('lone'))h.dark(CUTS)
 h.gone=()=>{for(const l of L)l.dispose();L.length=0;land.trial(null)}
 let drip=0;h.tick=(dt,time)=>{L.forEach((l,i)=>l.update(dt,time,i))
  // While he waits: water off the blade.
  const e=h.e;if(e&&e.stand_==='blocktalk'&&!e.hid&&(drip-=dt)<=0){drip=.09;const s=e.steelAt?.();if(s)h.fx.burst(s.at.clone().addScaledVector(s.dir,rnd(-.3,.42)),{count:1,color:'#a9cbd6',speed:.1,up:0,fall:7,life:.6,size:.06})}}
}
const LOOK={robe:'#bdb7aa',body:'#4c1412',accent:'#8e1c1a',hat:'#2c2930',rim:'#2c2930',steel:'#e9edee',trail:'#f4efe2',sleeve:.6,set:'Block',weapon:'katana',size:1}
const tell=land=>land.trial('Only '+name('finish')+' cuts him',name('block')+' blocks high, '+name('dash')+' blocks low.')
export const headsman={id:'lone',name:'The Headsman',sign:'斬首',land:'shogun',r:13,points:6,from:6,task:'Find the headsman',why:'On the Shogun’s killing ground.',keep:'lone',
 letter:{title:'From a court book',to:'To the next one who is sent there',text:'Four hundred and eleven. He never needed a second stroke, and nobody has ever touched him.\n\nWhatever you do he has seen it. He turns it, and then he does it to you.\n\nBut his hands go up before he ends it. Every time. Do not run then. Go under it.'},
 guard:'blockclash',pose:'blocktalk',way:'under',at:[0,-1.2],build:ground,
 make:h=>{const n=h.level(),e=h.fight.spawn({name:'The Headsman',hp:50,rest:[.6,1.1],pace:2.7,boss:true,skilled:true,armored:true,elite:true,look:LOOK,patterns:[[blows.cutA(.7)]]},h.c.X,h.c.Z-1.2,{aware:false,danger:0,yaw:0});e.home=new V(h.c.X,e.pos.y,h.c.Z-1.2);teach(e,'Block');e.kuso_=true;e.take_=1/CUTS;return e},
 begin:(e,h)=>{const n=h.level(),won=e.hp<e.max*.95,put=left=>{const k=(CUTS-left)/CUTS;h.dark(CUTS-left);e.stained_=k};put(won?CUTS-1:CUTS)
  circle(e,h.fight,{school:'Block',cuts:CUTS,left:won?CUTS-1:CUTS,n,hard:.5+.03*n,haste:1.02+.01*n,hurt:[1.05,1.5],onCut:left=>{put(left);if(left===2)h.land.glare?.show(e,{hold:.5})}})
  const u=e.update;e.update=(dt,...a)=>{if(e.stain_)e.stain_.value+=((e.stained_||0)-e.stain_.value)*Math.min(1,dt*2.2);u(dt,...a)};tell(h.land)},
 prize:h=>{h.land.trial(null);h.dark(CUTS);keep('lone')}}
