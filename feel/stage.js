// What stands in the dark behind the menu: you, in what you are wearing, and what the steel gives off.
import * as THREE from 'three'
import {Fighter,follow} from './fighter.js'
import {glyphs,atlas,hero,ROWS} from './ascii.js'
import {look} from './player.js'
import {sets} from './sins.js'
import {swords,magics} from './data.js'
import {state,magic,FIRST} from './state.js'
import {sign} from './icons.js'
import {Rehearsal} from './rehearse.js'
import {pose as stancePose} from './stances.js'
const V=THREE.Vector3,signs=['侍','図','技','記','術','構']
export class Stage{
 constructor(renderer,kit,lens){
  Object.assign(this,{renderer,kit,lens,time:0,shown:0,turn:-.35,spin:0,wind:new V(),page:0})
  const s=this.scene=new THREE.Scene();s.background=new THREE.Color('#030404');s.fog=new THREE.Fog('#030404',14,30)
  this.camera=new THREE.PerspectiveCamera(17,1,.5,60)
  s.add(new THREE.HemisphereLight('#9fb0bd','#1b1d1c',1.1));const key=new THREE.DirectionalLight('#fff1dc',2.1);key.position.set(-3,4,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.03;key.shadow.bias=-.0006;Object.assign(key.shadow.camera,{left:-2,right:2,top:2.4,bottom:-2,near:1,far:12});s.add(key);this.key=key
  this.rim=new THREE.DirectionalLight('#fff',3);this.rim.position.set(3.5,2.6,-4);s.add(this.rim)
  // A little ground, worn away at the edges.
  const floor=this.floor=new THREE.Mesh(new THREE.CircleGeometry(2.6,48).rotateX(-Math.PI/2),glyphs(new THREE.MeshStandardMaterial({color:'#7d7a70',roughness:1}),{cell:[.042,.06],space:'rest',gap:.2,exact:true,line:0,fragment:'float far=length(vWorld.xz*vec2(.8,1.));if(hash(id+9.)<smoothstep(.25,1.5,far))discard;outgoingLight*=.75*smoothstep(1.6,.1,far);'}));floor.receiveShadow=true;s.add(floor)
  // One character, as large as a wall, hardly there.
  this.maps={};this.wall=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,fog:false}));this.wall.position.z=-3;s.add(this.wall)
  this.motes()
 }
 motes(){
  const n=190,g=new THREE.BufferGeometry(),a=new Float32Array(n*3);for(let i=0;i<a.length;i++)a[i]=Math.random();g.setAttribute('position',new THREE.BufferAttribute(a,3))
  this.air={time:{value:0},color:{value:new THREE.Color('#fff')},near:{value:1},surge:{value:0},atlas:{value:atlas},scale:{value:1}}
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:this.air,
   vertexShader:`uniform float time,near,surge,scale;varying float vA,vK;void main(){vK=floor(position.x*16.);float close=step(.45,position.z);
    float life=fract(position.y+time*(.035+.06*position.x)*(1.+1.5*surge)),a=position.x*37.+time*.12*(position.z-.5);
    vec3 p;if(close>.5){float r=(.3+.75*position.z*(1.-.55*life))*(1.+.4*surge);p=vec3(cos(a)*r,life*2.6,sin(a)*r);}else p=vec3((position.x-.5)*13.+sin(time*.2+position.y*20.)*.4,life*5.-1.,-2.-position.z*4.);
    vA=smoothstep(0.,.12,life)*smoothstep(1.,.55,life)*mix(.11,near*.42,close);vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=scale*(.026+.026*fract(position.x*91.))/-q.z;}`,
   fragmentShader:'uniform vec3 color;uniform sampler2D atlas;varying float vA,vK;void main(){vec2 u=gl_PointCoord;if(vA<.02||texture2D(atlas,vec2((vK+u.x)/16.,(1.-u.y)/'+ROWS.toFixed(1)+')).r<.35)discard;gl_FragColor=vec4(color,vA);\n#include <colorspace_fragment>\n}'})
  this.points=new THREE.Points(g,m);this.points.frustumCulled=false;this.scene.add(this.points)
 }
 dressed(a=state.armor,s=state.sword){const m=s===FIRST?null:magic(),c=m?magics[m].color:swords[s].color;return {...look,...sets[a],steel:swords[s].color,trail:c,first:s===FIRST}}
 // What the first opening would wait for otherwise (half a second on the first evening): done behind the title, one piece a picture (ahead.js).
 early(){return [()=>this.open(),()=>{this.step(1/60,0);this.up=true},...signs.map((_,i)=>()=>this.sign(i)),()=>{this.play||=new Rehearsal(this.scene,this.kit)}]}
 sign(i){return this.maps[i]||=(()=>{const t=new THREE.CanvasTexture(sign(signs[i]));t.colorSpace=THREE.SRGBColorSpace;return t})()}
 // Letters gather into you.
 open(){this.shown=0;this.gather=1;this.spin=0;this.turn=-.35;this.wear(state.armor,state.sword,true)}
 wear(a,s,quiet){
  const key=a+'|'+s;if(key===this.worn)return;const blade=this.worn&&this.worn.split('|')[1]!==s;this.worn=key;const l=this.dressed(a,s)
  if(!this.man){const q=this.man=new Fighter(this.scene,this.kit,l);q.away=true;q.at(0,0,0);q.trail.mesh.visible=false;q.form=(dt,up,mv)=>stancePose(q,dt,up,mv,this.page===5?this.guard||'normal':'normal');q.draw(false)}else this.man.redress(l)
  this.tint=new THREE.Color(l.trail);if(!quiet){this.surge=1;this.gather=Math.max(this.gather||0,.55);if(blade)this.hand(3.2)}
 }
 hand(t){this.holding=t}
 // Act out a skill. Nothing: the small stage goes dark.
 rehearse(name){if(!name){if(this.play?.on){this.play.hide(true);this.play.name=null}return}if(!this.play)this.play=new Rehearsal(this.scene,this.kit);this.play.wear(this.dressed());if(this.play.name!==name)this.play.play(name)}
 step(dt,page){
  this.time+=dt;const t=this.time,q=this.man;if(page!==this.page){this.page=page;this.fadeWall=0}
  this.shown+=(1-this.shown)*follow(.35,dt);this.gather=(this.gather||0)*(1-follow(.28,dt));this.surge=(this.surge||0)*(1-follow(.6,dt))
  this.wind.set(1.7,0,-.5).multiplyScalar(.5+.5*Math.sin(t*.5)*Math.sin(t*.23+1)+.6*this.surge)
  if(!this.grab)this.spin*=1-follow(.8,dt);this.turn+=this.spin*dt
  if((page===0||page===5)&&q){this.holding=(this.holding||0)-dt;const out=page===5||this.holding>0;if(q.drawn!==out)q.draw(out);q.guard+=((out?1:0)-q.guard)*follow(.18,dt);q.yaw=q.headYaw=q.goal=this.turn+.06*Math.sin(t*.3);q.animate(Math.min(dt,1/30),this.wind,t);q.haunt?.(dt,{burst(){},ring(){}},t);q.fx.gone.value=Math.min(1,this.gather)}
  if(page===2||page===4)this.play?.on&&this.play.step(Math.min(dt,1/30));else if(this.play?.on)this.rehearse(null)
  const c=this.tint||new THREE.Color('#fff');this.air.color.value.lerp(page===0||page===5?c:new THREE.Color('#b9b09c'),follow(.4,dt));this.rim.color.copy(this.air.color.value).lerp(new THREE.Color('#fff'),.35);this.rim.intensity=3+5*this.surge
  this.air.time.value=t;this.air.near.value+=((page===0||page===5?1:0)-this.air.near.value)*follow(.3,dt);this.air.surge.value=this.surge
  this.fadeWall=(this.fadeWall||0)+(1-(this.fadeWall||0))*follow(.9,dt);this.veil=(this.veil??1)+((this.bare?0:1)-(this.veil??1))*follow(.12,dt);this.wall.material.opacity=this.fadeWall*this.veil*(.013+.004*Math.sin(t*.7))*(page===1?0:1)
 }
 // at: middle of the figure and height of its frame, in css pixels.
 draw(at,dt=0){
  this.scene.fog.near=14;this.scene.fog.far=30;this.camera.near=.5;this.camera.far=60
  const r=this.renderer,w=innerWidth,h=innerHeight,c=this.camera,on=this.page===0||this.page===5
  if(this.man){const o=[this.man.root,...this.man.props,...this.man.cloths.map(c=>c.mesh)];if(this.up!==on){this.up=on;for(const m of o)m.visible=on}else if(on)for(const m of o)m.visible=true;this.man.trail.mesh.visible=false}this.floor.visible=on
  // The frame decides how far away you stand.
  const tall=at?at.h:h*.7,unit=2.62/tall*h,d=unit/(2*Math.tan(c.fov*Math.PI/360));c.aspect=w/h;c.position.set(0,1.45,d);c.lookAt(0,1.12,0);c.setViewOffset(w,h,at?w/2-at.x:0,at?h/2-at.y:0,w,h);c.updateProjectionMatrix();c.updateMatrixWorld()
  const m=this.sign(this.page);if(this.wall.material.map!==m){this.wall.material.map=m;this.wall.material.needsUpdate=true}
  const size=unit*1.16;this.wall.scale.set(size,size,1);this.wall.position.set(on?.0:unit*w/h*.22,1.12,-3)
  if((this.page===2||this.page===4)&&at&&this.play?.on){this.wall.visible=false;this.points.visible=false;this.rimless=this.rim.intensity;this.key.position.set(-3,7,4);const k=this.key.shadow.camera;if(k.right!==6){k.left=k.bottom=-6;k.right=k.top=6;k.far=20;k.updateProjectionMatrix()}this.play.shoot(c,at,w,h,r.domElement.height,dt)}else{this.wall.visible=this.points.visible=true;const k=this.key.shadow.camera;if(k.right===6){this.key.position.set(-3,4,4);k.left=k.bottom=-2;k.right=2;k.top=2.4;k.far=12;k.updateProjectionMatrix()}}
  this.air.scale.value=r.domElement.height*(1/Math.tan(c.fov*Math.PI/360))*.5
  hero.value.set(0,0,0);this.man?.finish();const u=this.lens.last.uniforms,keep=[u.dim.value,u.drain.value,u.night.value],K=u.kill.value,red=K.x;u.dim.value=u.drain.value=u.night.value=K.x=0;this.lens.render(this.scene,c);[u.dim.value,u.drain.value,u.night.value]=keep;K.x=red
 }
}
