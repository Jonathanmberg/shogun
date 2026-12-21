// Buildings and props made from simple shapes. A Builder collects them into a few meshes per place.
import * as THREE from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {glyphs} from './ascii.js'
import {paint} from './nature.js'
const V=THREE.Vector3,M=THREE.Matrix4,Q=THREE.Quaternion,E=THREE.Euler
const std=o=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide,...o})
export const solidMaterial=glyphs(std(),{cell:[.055,.095],space:'rest',gap:.36,clear:true,land:true})
const roofMaterial=glyphs(std(),{cell:[.075,.13],space:'rest',gap:.3,clear:true,land:true})
export const glow=glyphs(new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),{cell:[.05,.085],space:'rest',gap:.62,clear:true})
const WOOD='#6a503a',DARK='#3d3129',PLASTER='#a59e8c',TILE='#4c565a',STONE='#7b7a74',STRAW='#93804f',ROPE='#a89468'
export class Builder{
 constructor(world,owner){this.world=world;this.owner=owner;this.parts=[];this.lit=[];this.group=new THREE.Group();this.houses=[];this.lamps=[];this.at=new M();this.angle=0;this.origin=new V()}
 // Everything after this is placed relative to x, z, facing angle.
 frame(x,z,angle=0,y){this.origin.set(x,y??this.world.height(x,z),z);this.angle=angle;this.at.compose(this.origin,new Q().setFromAxisAngle(new V(0,1,0),angle),new V(1,1,1));return this}
 to(x,z){const p=new V(x,0,z).applyMatrix4(this.at);return p}
 add(g,color,x=0,y=0,z=0,r=[0,0,0],shade=.25,list=this.parts){g=paint(g,color,shade);if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));g.applyMatrix4(new M().compose(new V(x,y,z),new Q().setFromEuler(new E(...r)),new V(1,1,1)).premultiply(this.at));list.push(g);return this}
 box(x,y,z,w,h,d,color=WOOD,r,list){return this.add(new THREE.BoxGeometry(w,h,d),color,x,y+h/2,z,r,.25,list)}
 post(x,z,h,r=.08,color=WOOD,y=0){return this.add(new THREE.CylinderGeometry(r*.9,r,h,7),color,x,y+h/2,z)}
 wall(x,z,hx,hz,a=0){const p=this.to(x,z);this.world.solid({x:p.x,z:p.z,hx,hz,a:this.angle+a},this.owner);return this}
 round(x,z,r){const p=this.to(x,z);this.world.solid({x:p.x,z:p.z,r},this.owner);return this}
 deck(x,z,hx,hz,h){const p=this.to(x,z);this.world.deck({x:p.x,z:p.z,hx,hz,a:this.angle,y:this.origin.y+h,owner:this.owner});return this}
 lamp(x,y,z,color='#ffcf8a'){const p=new V(x,y,z).applyMatrix4(this.at);this.lamps.push({p,color});this.add(new THREE.BoxGeometry(.26,.34,.26),color,x,y,z,[0,0,0],0,this.lit);return this}
 // A gable or hipped roof with eaves that turn up at the corners.
 roof(w,d,h,y,color=TILE,list=this.parts,hip=.35){
  const nx=10,nz=6,P=[],at=(u,v)=>{const x=u*w/2,edge=Math.abs(v),ridge=1-hip*Math.max(0,Math.abs(u)-.55)/.45;return [x*(1-(1-edge)*hip*.35*Math.abs(u)),y+h*Math.min(1-edge,1)*ridge*(1-.25*Math.sin(edge*Math.PI)*.6)+.16*edge*Math.abs(u)**3*1.6,v*d/2]}
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=at(-1+2*i/nx,-1+2*j/nz),b=at(-1+2*(i+1)/nx,-1+2*j/nz),c=at(-1+2*i/nx,-1+2*(j+1)/nz),e=at(-1+2*(i+1)/nx,-1+2*(j+1)/nz);P.push(...a,...c,...b,...b,...c,...e)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();this.add(g,color,0,0,0,[0,0,0],.5,list)
  for(let i=0;i<=nx;i+=2){const u=-1+2*i/nx;for(const s of [-1,1]){const a=new V(...at(u,0)),b=new V(...at(u,s)),m=a.clone().lerp(b,.5),D=b.clone().sub(a);const g=new THREE.BoxGeometry(.09,.07,D.length());g.applyQuaternion(new Q().setFromUnitVectors(new V(0,0,1),D.normalize()));this.add(g,new THREE.Color(color).multiplyScalar(.7),m.x,m.y+.05,m.z,[0,0,0],.2,list)}}
  const ridge=new THREE.CylinderGeometry(.1,.1,w*.8,6).rotateZ(Math.PI/2);this.add(ridge,new THREE.Color(color).multiplyScalar(.6),0,y+h*.98,0,[0,0,0],.2,list);return this
 }
 // A house you can walk into. The door faces local +Z.
 house({w=6,d=5,h=2.5,wall=PLASTER,roof=TILE,door=1.5,inside=true,lit=true,ruin=0}={}){
  const t=.14,roofs=[],seg=(x,z,sx,sz,H=h)=>{this.box(x,.15,z,sx,H,sz,wall);this.box(x,.15,z,sx+.02,.35,sz+.02,WOOD);this.wall(x,z,sx/2,sz/2)}
  this.box(0,-.6,0,w+.5,.63,d+.5,STONE)
  const cut=ruin?.45:1
  seg(0,-d/2,w,t);seg(-w/2,0,t,d,h*cut);seg(w/2,0,t,d);const side=(w-door)/2;seg(-(door+side)/2,d/2,side,t,ruin?h*.6:h);seg((door+side)/2,d/2,side,t)
  for(const [x,z] of [[-w/2,-d/2],[w/2,-d/2],[-w/2,d/2],[w/2,d/2],[-door/2,d/2],[door/2,d/2]])this.post(x,z,h+.25,.1,DARK)
  if(!ruin){this.box(0,h-.1,d/2,door+.1,.25,.18,DARK);if(lit)this.box((door+side)/2,1,d/2+.02,side*.5,.8,t,'#e9c98c',undefined,this.lit)}
  this.box(0,-.6,d/2+.55,door+.3,.61,.7,STONE)
  if(!ruin)this.roof(w+1.7,d+1.8,1.75,h+.1,roof,roofs);else{this.box(-w*.1,0,.3,.16,.16,w*.8,DARK,[.5,.6,0]);this.box(w*.2,0,-.6,.16,.16,w*.7,DARK,[-.3,-.9,0])}
  if(inside&&!ruin){this.box(-w*.25,.15,-d*.2,1.1,.06,1.9,'#8a8458');this.box(w*.25,.15,-d*.3,.8,.45,.45,WOOD);this.post(w*.28,d*.12,.5,.22,DARK);this.round(w*.25,-d*.3,.45)}
  const g=roofs.length&&mergeGeometries(roofs),mesh=g&&new THREE.Mesh(g,roofMaterial);if(mesh){mesh.castShadow=mesh.receiveShadow=true;this.group.add(mesh)}
  const c=Math.cos(this.angle),s=Math.sin(this.angle),o=this.origin;this.houses.push({mesh,has:p=>{const x=p.x-o.x,z=p.z-o.z,u=x*c-z*s,v=x*s+z*c;return Math.abs(u)<w/2+.1&&Math.abs(v)<d/2+.1}});return this
 }
 shed(w=3,d=2.4,h=2.1,color=STRAW){for(const x of [-w/2,w/2])for(const z of [-d/2,d/2]){this.post(x,z,h);this.round(x,z,.12)}const r=[];this.roof(w+.9,d+.9,.8,h,color,r);this.parts.push(...r);return this}
 stall(cloth='#7d3c33'){this.shed(2.8,1.8,2.1,cloth);this.box(0,0,.5,2.5,.85,.7,WOOD);this.wall(0,.5,1.25,.35);for(let i=0;i<5;i++)this.box(-1+i*.5,.85,.5,.3,.16+.1*(i%3),.3,['#a7874d','#7d4a3a','#5f7a56','#b9b2a0','#6d5a80'][i]);return this}
 well(){this.add(new THREE.CylinderGeometry(.85,.95,.9,12,1,true),STONE,0,.45,0);this.add(new THREE.CircleGeometry(.8,12).rotateX(-Math.PI/2),'#0b1417',0,.5,0);for(const x of [-.9,.9])this.post(x,0,2.2);this.roof(2.6,1.7,.6,2.1,STRAW);this.box(0,1.75,0,1.8,.1,.1,DARK);return this.round(0,0,1.05)}
 stoneLamp(lit=true){this.box(0,0,0,.55,.2,.55,STONE);this.post(0,0,.9,.13,STONE,.2);this.box(0,1.1,0,.5,.1,.5,STONE);if(lit)this.lamp(0,1.38,0);this.add(new THREE.ConeGeometry(.45,.3,4).rotateY(Math.PI/4),STONE,0,1.72,0);return this.round(0,0,.3)}
 poleLamp(){this.post(0,0,2.6,.07);this.box(.3,2.5,0,.7,.07,.07);this.lamp(.6,2.2,0);return this.round(0,0,.1)}
 torii(w=3.4,h=3.6,color='#93392e'){for(const x of [-w/2,w/2]){this.post(x,0,h,.17,color);this.round(x,0,.2)}this.box(0,h,0,w+1.5,.24,.32,color);this.box(0,h+.22,0,w+1.9,.16,.42,DARK);this.box(0,h-.65,0,w+.5,.18,.2,color);return this}
 fence(x1,z1,x2,z2,h=1.1){const n=Math.max(1,Math.round(Math.hypot(x2-x1,z2-z1)/1.6)),a=Math.atan2(z2-z1,x2-x1),L=Math.hypot(x2-x1,z2-z1);for(let i=0;i<=n;i++)this.post(x1+(x2-x1)*i/n,z1+(z2-z1)*i/n,h,.06);for(const y of [.45,h-.15])this.box((x1+x2)/2,y,(z1+z2)/2,L,.07,.06,WOOD,[0,-a,0]);return this.wall((x1+x2)/2,(z1+z2)/2,L/2,.1,-a)}
 palisade(x1,z1,x2,z2,h=2.9,color='#5c4735'){const L=Math.hypot(x2-x1,z2-z1),n=Math.round(L/.34),a=Math.atan2(z2-z1,x2-x1);for(let i=0;i<=n;i++){const H=h+.25*Math.sin(i*7.3);this.add(new THREE.CylinderGeometry(.03,.17,H,5),color,x1+(x2-x1)*i/n,H/2,z1+(z2-z1)*i/n)}return this.wall((x1+x2)/2,(z1+z2)/2,L/2,.25,-a)}
 // Castle wall in stone with a tiled cap. broken lowers it along its length.
 rampart(x1,z1,x2,z2,h=3.6,broken=0){const L=Math.hypot(x2-x1,z2-z1),n=Math.max(1,Math.round(L/2)),a=Math.atan2(z2-z1,x2-x1);for(let i=0;i<n;i++){const t=(i+.5)/n,H=h*(1-broken*Math.abs(Math.sin(i*2.7+x1)));const x=x1+(x2-x1)*t,z=z1+(z2-z1)*t;this.box(x,0,z,L/n+.02,H*.55,1.5,STONE,[0,-a,0]);this.box(x,H*.55,z,L/n+.02,H*.45,.9,'#8d877a',[0,-a,0]);if(H>h*.8)this.box(x,H,z,L/n+.04,.22,1.5,TILE,[0,-a,0])}return this.wall((x1+x2)/2,(z1+z2)/2,L/2,.78,-a)}
 keep(w=11,levels=3,ruin=.5){this.add(new THREE.CylinderGeometry(w*.62,w*.82,2.6,4).rotateY(Math.PI/4),STONE,0,1.3,0,[0,0,0],.6);let y=2.6;for(let i=0;i<levels;i++){const s=w*(1-.24*i)*.78,h=2.4-.25*i;this.box(0,y,0,s,h,s,i===levels-1&&ruin?'#6f685c':'#979081');for(let k=-1;k<=1;k++)this.box(k*s*.28,y+h*.35,s/2+.03,.5,.7,.08,'#17191a');if(i<levels-1||!ruin)this.roof(s+2,s+2,1.1,y+h-.15,TILE);else for(let k=0;k<5;k++)this.box(Math.sin(k*2)*s*.35,y+h-.3,Math.cos(k*2)*s*.35,.18,2.2,.18,DARK,[.5*Math.sin(k),0,.5*Math.cos(k*3)]);y+=h+.55}return this.wall(0,0,w*.56,w*.56)}
 tower(h=6){for(const x of [-1.1,1.1])for(const z of [-1.1,1.1]){this.post(x,z,h,.12);this.round(x,z,.15)}this.box(0,h,0,3,.14,3);for(let i=0;i<h*2.5;i++)this.box(0,i*.4+.2,1.15,.7,.06,.06);this.roof(3.8,3.8,1.1,h+1.8,STRAW);for(const x of [-1.2,1.2])for(const z of [-1.2,1.2])this.post(x,z,1.9,.07,WOOD,h);this.box(0,h+.6,1.4,2.9,.1,.08);this.box(0,h+.6,-1.4,2.9,.1,.08);return this}
 boat(L=4.5,color=DARK){const g=new THREE.CylinderGeometry(.75,.75,L,10,1,true,0,Math.PI).rotateZ(Math.PI/2).rotateX(Math.PI),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=Math.abs(p.getX(i))/(L/2);p.setZ(i,p.getZ(i)*(1-.75*t**3));p.setY(i,p.getY(i)+.45*t**3)}g.computeVertexNormals();this.add(g,color,0,.55,0);this.box(-.6,.35,0,.3,.07,1.2);this.box(.9,.35,0,.3,.07,1.2);return this.wall(0,0,L/2-.2,.6)}
 pier(L=14,w=2.4){for(let i=0;i<L/1;i++)this.box(0,.0,i+.5,w,.12,.92,'#6d553f');for(let i=0;i<=L;i+=3.5)for(const x of [-w/2,w/2])this.post(x,i,2.6,.12,DARK,-1.6);return this.deck(0,L/2,w/2+.1,L/2+.3,.12)}
 cart(){this.box(0,.65,0,1.3,.1,2.2);this.box(-.65,.75,0,.07,.35,2.2);this.box(.65,.75,0,.07,.35,2.2);for(const x of [-.78,.78])this.add(new THREE.TorusGeometry(.55,.07,5,14).rotateY(Math.PI/2),DARK,x,.55,0);for(const x of [-.4,.4])this.box(x,.6,1.8,.07,.07,1.7);return this.wall(0,0,.8,1.1)}
 crates(n=3){for(let i=0;i<n;i++){const s=.6+.2*(i%2);this.box((i%2)*.75-.3,i>1?.65:0,(i%3)*.4-.3,s,s*.85,s,i%2?WOOD:'#7a6244',[0,i*.4,0])}return this.round(0,0,.75)}
 jars(n=4,color='#5d4a3d'){for(let i=0;i<n;i++)this.add(new THREE.SphereGeometry(.28,9,7),color,(i%2)*.55,.25,Math.floor(i/2)*.55);return this.round(.2,.25,.5)}
 banner(color='#7d2b27',h=3.4){this.post(0,0,h,.05,DARK);this.box(.36,h-2.2,0,.7,2.1,.03,color);this.box(.36,h-1.5,.02,.3,.3,.03,'#d8cdb0');return this.round(0,0,.1)}
 // Long strips of dyed cloth over a rail.
 cloth(colors=['#34508a','#8b3a42','#b59a58','#4d7a6c'],L=5,h=3){for(const x of [-L/2,L/2]){this.post(x,0,h,.08);this.round(x,0,.12)}this.box(0,h-.05,0,L+.4,.08,.08);const n=Math.floor(L/.75);for(let i=0;i<n;i++){const g=new THREE.PlaneGeometry(.62,h*.82,3,8),p=g.attributes.position;for(let k=0;k<p.count;k++)p.setZ(k,.14*Math.sin(p.getY(k)*2.4+i*1.7)*(.4-p.getY(k)/h));g.computeVertexNormals();this.add(g,colors[i%colors.length],-L/2+.55+i*.75,h*.57,0,[0,0,0],.1)}return this}
 grave(h=.9,color=STONE,tilt=0){this.box(0,0,0,.7,.16,.5,STONE);this.box(0,.14,0,.42,h,.24,color,[tilt,0,tilt*.6]);return this.round(0,0,.32)}
 cairn(h=1){let y=0;for(let i=0;i<5;i++){const r=.42*(1-i*.16);this.add(new THREE.DodecahedronGeometry(r),STONE,Math.sin(i*4)*.05,y+r*.55,Math.cos(i*5)*.05,[i,i*2,0],.6);y+=r*1.1*h}return this.round(0,0,.4)}
 rack(){this.box(0,0,0,1.6,.1,.4);for(const x of [-.7,.7])this.post(x,0,1.2,.05);this.box(0,1,0,1.5,.06,.06);for(let i=0;i<4;i++)this.box(-.5+i*.33,.1,.08,.04,1.2,.04,i%2?'#aab4b8':DARK,[.12,0,0]);return this.wall(0,0,.8,.25)}
 armorStand(color='#5e6a70',crest){this.post(0,0,1.2,.04,DARK);this.box(0,.75,0,.6,.65,.32,color);this.box(-.42,1.15,0,.26,.35,.34,color,[0,0,.3]);this.box(.42,1.15,0,.26,.35,.34,color,[0,0,-.3]);this.add(new THREE.SphereGeometry(.19,10,6,0,6.3,0,1.6),color,0,1.5,0);this.add(new THREE.CylinderGeometry(.19,.3,.1,12),color,0,1.5,0);if(crest)this.add(new THREE.TorusGeometry(.22,.03,5,12,Math.PI).rotateZ(Math.PI),crest,0,1.85,.15);return this.round(0,0,.35)}
 platform(w=6,d=5,h=.6,color=WOOD){for(let i=0;i<w/.4;i++)this.box(-w/2+.2+i*.4,h-.12,0,.37,.12,d,i%3?color:'#5d4632');this.box(0,0,d/2-.1,w,h-.1,.1,DARK);this.box(0,0,-d/2+.1,w,h-.1,.1,DARK);return this.deck(0,0,w/2,d/2,h)}
 anvil(){this.post(0,0,.7,.36,DARK);this.box(0,.7,0,.42,.16,.3,'#59666e');this.box(0,.84,0,.95,.22,.36,'#7f929c');this.add(new THREE.ConeGeometry(.15,.5,8).rotateZ(-Math.PI/2),'#7f929c',.7,.97,0);return this.round(0,0,.5)}
 bell(h=3.2,color='#68716a'){for(const x of [-1.2,1.2]){this.post(x,0,h,.14,DARK);this.round(x,0,.18)}this.box(0,h,0,3.2,.2,.25,DARK);this.roof(3.8,2,.8,h+.2,TILE);const p=[];for(const [x,y] of [[.0,1.15],[.28,1.1],[.42,.85],[.46,.3],[.56,0]])p.push(new THREE.Vector2(x,y));this.add(new THREE.LatheGeometry(p,16),color,0,h-1.5,0);return this}
 thorns(){for(let i=0;i<9;i++)this.add(new THREE.ConeGeometry(.06,1.2+.5*(i%3),4),'#3b2f2c',Math.sin(i*2.1)*.3,.6,Math.cos(i*2.1)*.3,[Math.cos(i)*.6,0,Math.sin(i)*.6]);this.post(0,0,2,.16,DARK);return this.round(0,0,.4)}
 lighthouse(h=7){this.add(new THREE.CylinderGeometry(1,1.7,h,10),'#88867e',0,h/2,0,[0,0,0],.5);this.add(new THREE.CylinderGeometry(1.4,1.1,.4,10),STONE,0,h,0);this.roof(3,3,1,h+1.3,TILE);for(let i=0;i<4;i++)this.post(Math.cos(i*1.57+.8)*.9,Math.sin(i*1.57+.8)*.9,1.3,.07,DARK,h);return this.round(0,0,1.8)}
 statue(color=STONE){this.box(0,0,0,.9,.4,.9,color);this.add(new THREE.ConeGeometry(.42,1.2,9),color,0,1,0);this.add(new THREE.SphereGeometry(.22,10,8),color,0,1.65,0);this.box(0,1.15,.05,.4,.14,.12,'#93392e');return this.round(0,0,.55)}
 finish(){
  for(const [list,m] of [[this.parts,solidMaterial],[this.lit,glow]])if(list.length){const mesh=new THREE.Mesh(mergeGeometries(list),m);mesh.castShadow=m===solidMaterial;mesh.receiveShadow=true;this.group.add(mesh)}
  this.parts=this.lit=null;this.world.scene.add(this.group);return this
 }
 remove(){this.world.scene.remove(this.group);this.group.traverse(o=>o.geometry?.dispose());this.world.release(this.owner)}
}
