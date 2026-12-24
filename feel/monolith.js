// The black rock itself (Jonathan, 2026-12-24: "it should be the rock in the middle and the highest point on island"). One splinter of a mountain,
// as tall as a house, split flat down its north side, where you come from. Cracks run up it: they fill from the ground as you bring what it asked for.
// On the flat side the signs of the seven magics are cut one above the other, and the ones that are yours burn in their own color.
import * as THREE from 'three'
import {glyphs} from './ascii.js'
import {SIGN,glow,haze} from './ritelight.js'
const V=THREE.Vector3,PI=Math.PI,rnd=(a,b)=>{const n=Math.sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n)}
export const ROCKS={tall:7.6,wide:1.95,face:.52,signs:[1.62,.69,.6]} // signs: height of the lowest, how far apart, how large
const ROWS=12,COLS=18
// Where column k and ledge j of a splinter are. face: how much of its north side is cut away flat.
function shape({h,r,seed,face,lean}){
 const at=(k,j)=>{k=(k%COLS+COLS)%COLS;const a=k/COLS*2*PI,t=j/ROWS
  const w=(1-.66*t**1.3)*(1+.34*(rnd(k,seed)-.5)+.3*(rnd(k*3.1,j*1.7+seed)-.5))*(1+.06*Math.sin(j*2.3+k)),y=j===ROWS?h*(1-.17*rnd(k,seed+9)):j?h*(t+(rnd(k*1.3,j+seed)-.5)*.5/ROWS):-.9
  let x=Math.sin(a)*w*r,z=Math.cos(a)*w*r*.9;const cut=face?-face*r*(1-.36*t)+.05*(rnd(k,j+seed)-.5):-99,flat=z<cut;if(flat)z=cut
  return {p:new V(x+lean*h*.2*t**1.6,y,z),n:flat?new V(0,.05,-1):new V(Math.sin(a),.15,Math.cos(a)).normalize(),t}}
 return at
}
function stone(o){
 const at=shape(o),g=new THREE.CylinderGeometry(1,1,1,COLS,ROWS),p=g.attributes.position
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),j=Math.round((p.getY(i)+.5)*ROWS)
  if(Math.hypot(x,z)<.01){const q=at(0,j).p;p.setXYZ(i,o.lean*o.h*.2*(j/ROWS)**1.6,j?o.h*.93:-.9,0*q.z);continue}
  const q=at(Math.round((Math.atan2(x,z)/(2*PI)+1)*COLS),j).p;p.setXYZ(i,q.x,q.y,q.z)}
 const f=g.toNonIndexed();f.computeVertexNormals();return {g:f,at}
}
// A crack climbs from ledge to ledge along the edges of the stone. Each ribbon knows how high it is (up) and how far from its middle (side).
function cracks(at,seed,n){
 const P=[],U=[],E=[],I=[]
 for(let c=0;c<n;c++){let k=Math.round(c/n*COLS)+Math.floor(rnd(c,seed)*3),prev=null;const end=ROWS*(.62+.38*rnd(c+.5,seed))
  for(let j=0;j<=end;j++){
   for(const q of j&&rnd(k,j+seed)<.55?[at(++k,j)]:[at(k,j)]){
    if(prev){const a=prev,b=q,d=b.p.clone().sub(a.p),m=a.n.clone().add(b.n).normalize(),s=d.clone().cross(m).normalize(),L=d.length(),cuts=Math.max(2,Math.round(L/.24)),w=u=>.052*(1-.6*u)+.012
     // Broken into short pieces that jump to the left and to the right, never a straight line.
     const pt=u=>{const off=u<=0||u>=1?0:(rnd(c*7.7+j+u*31,seed)-.5)*.3*Math.min(1,L);return {p:a.p.clone().addScaledVector(d,u).addScaledVector(s,off),t:a.t+(b.t-a.t)*u}}
     for(let e=0;e<cuts;e++){const A=pt(e/cuts),B=pt((e+1)/cuts),o=P.length/3,q2=B.p.clone().sub(A.p).cross(m).normalize();for(const [v,side] of [[A,-1],[A,1],[B,-1],[B,1]]){P.push(...v.p.clone().addScaledVector(m,.055).addScaledVector(q2,side*w(v.t)*1.9).toArray());U.push(v.t);E.push(side)}I.push(o,o+1,o+2,o+2,o+1,o+3)
      // Now and then a hair of it runs off sideways and ends.
      if(rnd(c+e*3.3,j+seed)<.2){const k0=rnd(e+j,c)<.5?-1:1,C={p:B.p.clone().addScaledVector(s,k0*(.22+.3*rnd(e,j))).addScaledVector(d,.1/L),t:B.t},o=P.length/3,q3=C.p.clone().sub(B.p).cross(m).normalize();for(const [v,side,f] of [[B,-1,.7],[B,1,.7],[C,-1,.15],[C,1,.15]]){P.push(...v.p.clone().addScaledVector(m,.055).addScaledVector(q3,side*w(v.t)*1.9*f).toArray());U.push(v.t);E.push(side)}I.push(o,o+1,o+2,o+2,o+1,o+3)}}}
    prev=q}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('up',new THREE.Float32BufferAttribute(U,1));g.setAttribute('side',new THREE.Float32BufferAttribute(E,1));g.setIndex(I);return g
}
let signs_=null;const signs=()=>signs_||=Object.fromEntries(Object.entries(SIGN).map(([m,s])=>{const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.font='700 132px "Hiragino Mincho ProN","Yu Mincho",serif';g.fillText(s,80,84);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return [m,t]}))
// at: its place on the ground. order: the seven magics from the lowest sign up. hue(m): the color of one.
export function monolith(scene,{x,y,z,order,hue}){
 const G=new THREE.Group(),{tall,wide,face,signs:[low,gap,size]}=ROCKS,mist={value:scene.background},black=panel=>glyphs(Object.assign(new THREE.MeshStandardMaterial({color:'#262a30',roughness:.5,side:THREE.DoubleSide}),{fog:false}),{cell:[.075,.125],space:'rest',gap:.3,clear:true,uniforms:{mist,panel:{value:panel}},fragmentHead:'uniform vec3 mist;uniform float panel;',
  // Black, but every broken side of it catches a different light. And it stands out of the mist long before its island does.
  fragment:'{vec3 n_=normalize(vRestN);float side_=.5+.5*dot(n_,vec3(-.52,.62,-.59)),far_=smoothstep(34.,88.,distance(cameraPosition,vWorld));outgoingLight=(outgoingLight*.55+vec3(.020,.023,.028))*(.22+1.5*side_*side_*side_);outgoingLight*=.8;{float up_=vRest.y/'+tall.toFixed(1)+',mid_=.11*'+tall.toFixed(1)+'*pow(max(up_,0.),1.6),cut_=panel*smoothstep(.47,.41,abs(vRest.x-mid_))*smoothstep(-.2,-.4,vRest.z)*smoothstep('+(low-.52).toFixed(2)+','+(low-.42).toFixed(2)+',vRest.y)*smoothstep('+(low+gap*6+.5).toFixed(2)+','+(low+gap*6+.4).toFixed(2)+',vRest.y);outgoingLight*=mix(1.,.1,cut_);}outgoingLight=mix(outgoingLight,mist*.42,far_);}'})
 const faced=black(1),rough=black(0)
 const u={hue:{value:new THREE.Color('#7d8894')},fill:{value:0},power:{value:0},time:{value:0}}
 const ember=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:u,
  vertexShader:'attribute float up;attribute float side;varying float vU,vE;void main(){vU=up;vE=side;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 hue;uniform float fill,power,time;varying float vU,vE;void main(){float e=1.-abs(vE),core=smoothstep(.55,.95,e),a=(pow(e,1.6)*.75+core*.6)*(1.-smoothstep(fill-.05,fill+.05,vU))*power*(.72+.28*sin(time*2.1-vU*11.));gl_FragColor=vec4(mix(hue,vec3(1.),core*.45),a);}'})
 const put=(o,X,Z,yaw,n)=>{const {g,at}=stone(o),m=new THREE.Mesh(g,o.face?faced:rough),q=new THREE.Mesh(cracks(at,o.seed,n),ember);m.castShadow=m.receiveShadow=true;q.frustumCulled=false;for(const e of [m,q]){e.position.set(X,0,Z);e.rotation.y=yaw;G.add(e)}}
 put({h:tall,r:wide,seed:3,face,lean:.55},0,0,0,8)
 // What broke off it stands and leans round its foot.
 for(const [h,r,s,X,Z,yaw,l] of [[3.5,1.05,11,1.75,.75,.5,1.5],[2.3,.85,17,-1.75,.5,-.7,-1.6],[1.25,.62,23,-2.35,-.55,.4,-1.2],[1,.55,29,2.55,-.35,2.1,.9]])put({h,r,seed:s,face:0,lean:l},X,Z,yaw,3)
 const T=signs(),cut=order.map((m,i)=>{const h=low+gap*i,t=h/tall,mat=new THREE.MeshBasicMaterial(glow({map:T[m],color:'#7b828b',side:THREE.DoubleSide,fog:false})),q=new THREE.Mesh(new THREE.PlaneGeometry(size,size),mat),s=new THREE.Sprite(new THREE.SpriteMaterial(glow({map:haze(),color:'#fff',fog:false})))
  q.position.set(.55*tall*.2*t**1.6,h,-face*wide*(1-.36*t)-.075);q.rotation.set(0,PI,0);q.rotateX(.09);s.position.copy(q.position);s.position.z-=.05;s.scale.set(size*2.5,size*2.5,1);G.add(q,s);return {m,q,s,k:0,flash:0}})
 G.position.set(x,y,z);scene.add(G)
 let rise=.2,power=.2,color=new THREE.Color('#7d8894')
 return {group:G,
  // The sign of a magic burns itself into the stone.
  burn(m){const c=cut.find(c=>c.m===m);if(c)c.flash=1},
  // to: how high the cracks are filled, how: how bright, tint: their color. mine: the magics you have.
  tick(dt,{to=.2,how=.25,tint,mine=[],soon=null}){
   const e=Math.min(1,dt*2.4);rise+=(to-rise)*e;power+=(how-power)*e;if(tint)color.lerp(new THREE.Color(tint),e);u.time.value+=dt;u.fill.value=rise*1.08;u.power.value=power;u.hue.value.copy(color)
   for(const c of cut){const on=mine.includes(c.m)?1:0,next=c.m===soon&&!on;c.k+=(on-c.k)*Math.min(1,dt*1.6);c.flash=Math.max(0,c.flash-dt*.55);const b=.5+.5*Math.sin(u.time.value*1.7)
    c.q.material.color.set('#7b828b').lerp(new THREE.Color(hue(c.m)),Math.max(c.k,next?.75:0));c.q.material.opacity=.13+.8*c.k+(next?.12+.25*b:0)+c.flash;c.s.material.color.set(hue(c.m));c.s.material.opacity=(.26+.05*Math.sin(u.time.value*1.3+c.q.position.y*3))*c.k+.9*c.flash+(next?.1*b:0);const f=1+.5*c.flash;c.q.scale.set(f,f,1)}},
  remove(){scene.remove(G);G.traverse(o=>{o.geometry?.dispose?.();o.material?.dispose?.()})}}
}
