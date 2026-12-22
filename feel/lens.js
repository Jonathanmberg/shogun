// What happens after the letters are drawn: thin outlines around people and things, and a soft glow around bright letters.
import * as THREE from 'three'
import {bare,hash} from './ascii.js'
import {eye} from './sharingan.js'
// How far the strip of the other side reaches: wide and low, like a view through a slit.
const SLIT=[3072,240],V=THREE.Vector3
const vert='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
export class Lens{
 constructor(renderer){
  this.renderer=renderer;this.full=new THREE.WebGLRenderTarget(2,2,{type:THREE.HalfFloatType,samples:4,depthTexture:new THREE.DepthTexture(2,2)})
  this.tears=[];this.torn=[0,1].map(()=>new THREE.WebGLRenderTarget(2,2,{type:THREE.HalfFloatType,depthBuffer:false}))
  this.beyond=new THREE.WebGLRenderTarget(...SLIT,{type:THREE.HalfFloatType,samples:4});this.eye=new THREE.PerspectiveCamera(13,SLIT[0]/SLIT[1],.3,220)
  const t=()=>new THREE.WebGLRenderTarget(2,2,{type:THREE.HalfFloatType,depthBuffer:false});this.a=t();this.b=t()
  this.camera=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.quad.frustumCulled=false
  const m=(fragmentShader,u)=>new THREE.ShaderMaterial({vertexShader:vert,fragmentShader,uniforms:u,depthTest:false,depthWrite:false})
  const v=x=>({value:x})
  this.bright=m(`varying vec2 v;uniform sampler2D map;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec3 c=min(texture2D(map,v+(vec2(i,j)-1.5)*px).rgb,vec3(3.));s+=c*smoothstep(.6,1.25,max(c.r,max(c.g,c.b)));}gl_FragColor=vec4(s/16.,1.);}`,{map:v(null),px:v(new THREE.Vector2())})
  this.blur=m(`varying vec2 v;uniform sampler2D map;uniform vec2 px;void main(){vec3 s=texture2D(map,v).rgb*.2;for(int i=1;i<6;i++){float w=exp(-float(i*i)/9.)*.2;s+=(texture2D(map,v+px*float(i)).rgb+texture2D(map,v-px*float(i)).rgb)*w;}gl_FragColor=vec4(s,1.);}`,{map:v(null),px:v(new THREE.Vector2())})
  // The tear. A hair line first, then two stepped burning edges with the solid world between them, then splinters.
  this.rip=m(`varying vec2 v;uniform sampler2D map,deep,beyond;uniform vec2 size,range,mid,along;uniform vec4 man;uniform float stand,unit,reach,grown,high,hair,bits,age,time,depth,slope,seed,drawn,near;uniform vec3 color;${hash}
   float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
   float z(vec2 p){float d=texture2D(deep,p).r;return range.x*range.y/(range.y-d*(range.y-range.x));}
   // One step of the edge: how far it sits from the middle, and where along the step we are.
   vec2 edge(float x,float side){float w=unit*(16.+26.*hash(vec2(floor(x/(unit*64.)),side+seed))),i=floor(x/w),beat=floor(time*(7.+6.*hash(vec2(i,side+3.))));
    float n=hash(vec2(i,side+seed)),jump=step(.86,hash(vec2(i+beat*.37,side+9.)));return vec2((n-.5)*.34+jump*(hash(vec2(i,beat))-.5)*.3,fract(x/w));}
   void main(){
    vec4 c=texture2D(map,v);vec2 p=v*size-mid;float x=dot(p,along),y=dot(p,vec2(-along.y,along.x));
    // The great cut goes across the whole picture, over walls and ground and all; only the man who made it stands before it.
    float dz=z(v),at=depth+slope*x,hid=near<0.?step(abs(dz-stand),.8)*step(length((v*size-man.xy)/man.zw),1.):step(dz,at-near),ends=smoothstep(reach,reach*.8,abs(x));vec3 k=c.rgb;
    // Its light falls on everything close to it.
    float lit=high/(unit*36.+.001),fall=exp(-max(0.,abs(y)-high)/(unit*105.))*ends*smoothstep(grown,grown*.55,abs(x));
    k+=(k*2.2+vec3(.010))*mix(color,vec3(1.,.42,.3),.55)*fall*min(lit,1.);
    // The line that hangs there before anything happens.
    float th=unit*(.75+hair*hair*2.2);k+=mix(color,vec3(1.),.5)*smoothstep(th+unit,th-.2,abs(y))*min(hair,1.6)*ends*smoothstep(drawn,drawn*.97-1.,abs(x))*(1.-hid);
    float u=abs(x)/max(grown,1.);
    if(high>.5&&u<1.){
     float side=sign(y+.0001),lens_=near<0.?1.-.35*u*u:pow(max(0.,1.-pow(u,5.)),.7);vec2 e=edge(x,side);if(near<0.)e.x*=.62;float top=high*lens_*(1.+e.x),d=abs(y)-top,rim=unit*1.9;
     if(d<0.&&hid<.5){
      vec2 q=vec2(near<0.?x/(size.x*1.24)+.5:x/max(reach,size.x*.5)*.5+.5,.5+.5*y/max(high*1.35,1.));vec3 o=texture2D(beyond,q).rgb;
      // The other side is the world he sees with the eye open (sharingan.js): one red sky, everything under it black, and only
      // what catches the light cut out in red. Nothing between the two.
      float g=dot(o,vec3(.3,.59,.11)),far=smoothstep(.5,.72,g),wx=x/unit,wy=y/unit,
       cloud=noise(vec2(wx*.006+time*.12+seed,wy*.03))*.5+noise(vec2(wx*.015-time*.1,wy*.07+3.))*.3+noise(vec2(wx*.04,wy*.16+time*.1))*.2,
       run=noise(vec2(wx*.09+seed,wy*.02-time*.4))*.6+noise(vec2(wx*.3,wy*.05-time*.7))*.4;
      vec3 sky=mix(vec3(.05,0.,0.),vec3(1.05,0.,.003),smoothstep(.26,.56,cloud)),land=mix(vec3(.004,0.,0.),vec3(.95,0.,.003),smoothstep(.16,.26,g*(.5+.9*run)));
      vec3 heat=mix(land,sky,far);
      // Two or three places where the light over there is too strong to look at.
      float hot=0.;for(int j=0;j<4;j++){float f=float(j),at=(hash(vec2(f,seed))-.5)*size.x*1.05/unit,w=26.+60.*hash(vec2(f,seed+4.));vec2 b=vec2((wx-at+wy*(2.+4.*hash(vec2(f,seed+8.))))/w,(wy-5.*sin(f*4.))/(9.+8.*hash(vec2(f,seed+6.))));hot+=exp(-dot(b,b)*1.6)*(.86+.14*sin(time*(9.+f*5.)+f));}
      heat+=vec3(2.6,.5,.34)*hot*hot+vec3(1.5,1.35,1.2)*pow(min(hot,1.),4.);
      k=heat;
     }
     float on=smoothstep(rim,rim*.35,abs(d))*step(.03,e.y)*step(e.y,.97)*(1.-hid*.85);k=mix(k,vec3(1.75,1.62,1.6)*mix(vec3(1.),color,.5)*(near<0.?1.75:1.),on);c.a=mix(c.a,0.,step(d,rim));
    }
    // What is left when it has shut.
    if(bits>0.){
     for(int j=0;j<3;j++){float g=unit*(7.+5.*float(j)),i=floor(x/g),r=hash(vec2(i,seed+float(j)*7.)),keep=step(.28+.6*age*age,r)*step(.3,hash(vec2(floor(i/9.),seed+float(j))));
      float off=(hash(vec2(i,seed+20.+float(j)))-.5)*unit*(10.+46.*age),s=unit*(1.8+3.4*hash(vec2(i,seed+31.)))*(1.-.5*age);vec2 w=abs(vec2((fract(x/g)-.5)*g,y-off));
      k+=vec3(2.6,2.3,2.2)*mix(vec3(1.),color,.4)*keep*step(w.x,s*1.5)*step(w.y,s*.7)*bits*ends*(1.-hid);}
    }
    gl_FragColor=vec4(k,c.a);}`,Object.fromEntries(['map','deep','beyond','unit','reach','grown','high','hair','bits','age','time','depth','slope','seed','drawn','near'].map(n=>[n,v(0)]).concat([['stand',v(0)],['man',v(new THREE.Vector4(0,0,1,1))],['size',v(new THREE.Vector2())],['range',v(new THREE.Vector2())],['mid',v(new THREE.Vector2())],['along',v(new THREE.Vector2(1,0))],['color',v(new THREE.Color())]])))
  this.last=m(`varying vec2 v;uniform sampler2D map,glow,deep;uniform vec2 px,range;uniform float fogNear,fogFar,dim,drain,red,redT,turn;
   float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
   float z(vec2 p){float d=texture2D(deep,p).r;return range.x*range.y/(range.y-d*(range.y-range.x));}
   void main(){vec4 c=texture2D(map,v);float me=z(v),line=0.;
    // Drawn on the near side of an edge, only around things that ask for it.
    if(c.a>.2&&me<fogFar){float far=max(max(z(v+vec2(px.x,0.)),z(v-vec2(px.x,0.))),max(z(v+vec2(0.,px.y)),z(v-vec2(0.,px.y))));line=smoothstep(.18,.45,far-me)*min(c.a,1.)*(1.-smoothstep(fogNear,fogFar,me));}
    vec3 k=c.rgb+vec3(.30,.31,.33)*line+texture2D(glow,v).rgb*.95;
    vec2 e=v-.5;k*=1.-.55*smoothstep(.35,.95,length(e)*1.25);
    k=mix(k,vec3(dot(k,vec3(.3,.59,.11))),drain);k*=1.-dim*(.35+.6*smoothstep(.06,.34,length(e*vec2(1.5,1.))));
    // The open eye: another world. One pure red and black, nothing between them. The sky burns, everything under it is a black
    // shape, and only what catches the light is cut out in red.
    if(red>0.){
     vec2 w=v+.0016*vec2(sin(v.y*31.+redT*1.7),cos(v.x*23.-redT*1.3));vec3 p=texture2D(map,w).rgb;float g=dot(p,vec3(.36,.46,.18)),d=texture2D(deep,w).r;
     float wide=px.y/px.x,run=noise(vec2(v.x*150.*wide*.02+redT*.05,v.y*5.-redT*.12))*.6+noise(vec2(v.x*46.*wide,v.y*9.-redT*.3))*.4;
     // The light breaks up as if it ran down a wall.
     float lit=smoothstep(.17,.3,g*(.62+.75*run)+line*.5);vec3 r=mix(vec3(.004,0.,0.),vec3(.86,0.,.002),lit);r+=vec3(.14,.02,.01)*smoothstep(.75,1.4,g);
     if(d>.99999){vec2 c=vec2(v.x*3.2*wide+redT*.03,v.y*8.);float cloud=noise(c)*.5+noise(c*2.3+7.)*.3+noise(c*5.1-redT*.05)*.2;r=mix(vec3(.03,0.,0.),vec3(.9,0.,.002),smoothstep(.3,.62,cloud));}
     k=r*(1.-.75*smoothstep(.42,.86,length(e*vec2(1.1,1.))));}
    // The moment it shuts, everything is turned inside out: what was dark is red, what was light is black.
    if(turn>0.){float g=dot(k,vec3(.3,.5,.2));k=mix(k,vec3(1.,0.,.003)*(1.-smoothstep(.02,.3,g)),turn);}
    gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}`,{turn:v(0),red:eye.red,redT:eye.time,map:v(this.full.texture),glow:v(this.a.texture),deep:v(this.full.depthTexture),px:v(new THREE.Vector2()),range:v(new THREE.Vector2()),fogNear:v(24),fogFar:v(50),dim:v(0),drain:v(0)})
 }
 // Four-sample antialiasing only below 1.75 pixels per point: on a retina screen at full resolution it costs a third of the frame and shows nothing.
 size(w,h){const smp=w>=innerWidth*1.5?0:4;if(this.full.samples!==smp){this.full.dispose();this.full.samples=smp}this.full.setSize(w,h);this.W=w;this.H=h;for(const t of this.torn)t.setSize(w,h);const a=Math.max(1,w>>2),b=Math.max(1,h>>2);this.a.setSize(a,b);this.b.setSize(a,b);this.bright.uniforms.px.value.set(1/w,1/h);this.w=a;this.h=b;const t=Math.max(1,Math.round(h/900));this.last.uniforms.px.value.set(t/w,t/h)}
 pass(m,to){this.quad.material=m;this.renderer.setRenderTarget(to);this.renderer.render(this.quad,this.camera)}
 // The same land from low on the ground, under a sun that is not ours.
 other(scene,camera,t){
  const r=this.renderer,e=this.eye,f=scene.fog,keep=[f.color.getHex(),f.near,f.far,scene.background],look=new V(0,0,-1).applyQuaternion(camera.quaternion).setY(0).normalize()
  e.position.copy(t.at).addScaledVector(look,-1.2);e.position.y+=.75;e.lookAt(e.position.clone().add(look).setY(e.position.y+.05));e.updateMatrixWorld()
  f.color.setRGB(1,1,1);f.near=14;f.far=85;scene.background=f.color.clone();bare.value=1
  const a=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;r.setRenderTarget(this.beyond);r.render(scene,e);r.shadowMap.autoUpdate=a
  bare.value=0;f.color.setHex(keep[0]);f.near=keep[1];f.far=keep[2];scene.background=keep[3]
 }
 // Every open tear is cut into the finished picture, so it crosses the whole screen no matter how far it reaches.
 cut(scene,camera){
  const u=this.rip.uniforms,list=this.tears.filter(t=>t.scene===scene);let from=this.full.texture;if(!list.length)return from
  const px=p=>{const q=p.clone().project(camera);return new THREE.Vector2((q.x+1)/2*this.W,(q.y+1)/2*this.H)},far=p=>-p.clone().applyMatrix4(camera.matrixWorldInverse).z
  camera.updateMatrixWorld();let seen=false
  for(const t of list){
   if(far(t.at)<1)continue
   const a=px(t.at.clone().addScaledVector(t.side,-.6)),b=px(t.at.clone().addScaledVector(t.side,.6)),mid=px(t.at),d=b.clone().sub(a),n=d.length()/1.2;if(n<.01)continue
   d.normalize();if(d.x<0)d.negate()
   // Yours always lies nearly level on the screen, however the camera turns while it is open.
   if(t.full&&t.slant!==undefined)d.set(Math.cos(t.slant),Math.sin(t.slant))
   if(t.high>0&&!seen){this.other(scene,camera,t);seen=true}
   const unit=this.H/900,reach=t.full?this.W*1.2:t.wide*.5*this.H/(2*far(t.at)*Math.tan(camera.fov*Math.PI/360))
   u.size.value.set(this.W,this.H);u.range.value.set(camera.near,camera.far);u.mid.value.copy(mid);u.along.value.copy(d);u.unit.value=unit;u.reach.value=reach;u.grown.value=reach*t.grown;u.high.value=t.high*unit*(t.full?33:24);u.drawn.value=reach*t.drawn+1;u.near.value=t.full?-.3:.3
   // The one who made it: he alone stands in front of it.
   if(t.full){const h=t.man||t.at,o=px(h),s=far(h),r=this.H/(2*Math.max(1,s)*Math.tan(camera.fov*Math.PI/360));u.stand.value=s;u.man.value.set(o.x,o.y+r*.1,r*.85,r*1.15)}
   const s=t.side.clone().multiplyScalar(px(t.at.clone().add(t.side)).sub(mid).dot(d)<0?-1:1);u.depth.value=far(t.at);u.slope.value=(far(t.at.clone().add(s))-far(t.at.clone().sub(s)))/(2*n)
   for(const k of ['hair','bits','age','time','seed'])u[k].value=t[k];u.color.value.set(t.color);u.map.value=from;u.deep.value=this.full.depthTexture;u.beyond.value=this.beyond.texture
   const to=this.torn[from===this.torn[0].texture?1:0];this.pass(this.rip,to);from=to.texture
  }
  return from
 }
 render(scene,camera){
  const r=this.renderer,u=this.last.uniforms;r.setRenderTarget(this.full);r.render(scene,camera);const seen=this.cut(scene,camera);u.map.value=seen
  // The shadow map is already drawn. The passes below must not draw it again.
  const keep=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false
  this.bright.uniforms.map.value=seen;this.pass(this.bright,this.a)
  this.blur.uniforms.map.value=this.a.texture;this.blur.uniforms.px.value.set(1/this.w,0);this.pass(this.blur,this.b)
  this.blur.uniforms.map.value=this.b.texture;this.blur.uniforms.px.value.set(0,1/this.h);this.pass(this.blur,this.a)
  u.range.value.set(camera.near,camera.far);if(scene.fog){u.fogNear.value=scene.fog.near;u.fogFar.value=scene.fog.far}
  this.pass(this.last,null);r.shadowMap.autoUpdate=keep
 }
}
