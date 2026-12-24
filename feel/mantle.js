// A fire that stands on a man and does not burn him: the men the Shogun sends when the seven are dead, and the First himself when he gets up again
// (Jonathan, 2026-12-24: "sent by shogun. which has to look white and more cool than the other ones. particles too. maybe white with blue particles,
// like almost a fire"). Tongues of letters. Each one is rooted at one place of his body, is turned to the eye, and bends back when he moves.
import * as THREE from 'three'
import {glyphs} from './ascii.js'
const V=THREE.Vector3,rnd=(a,b)=>a+(b-a)*Math.random(),M=new THREE.Matrix4(),NO=new THREE.Quaternion(),S=new V(),AT=new V(),C=new V(),R=new THREE.Quaternion()
// The colors of a fire. deep, mid, core: from the edge of a tongue to its heart. sparks: what comes loose, the brightest first. light: what falls on the road.
export const FIRES={
 hot:{deep:[.62,.05,.01],mid:[1.15,.36,.06],core:[1.3,1.02,.62],sparks:['#fff0c0','#ffb24a','#ff5a22'],light:'#ff8a3a',steel:'#ff7a2a',flame:['#ff5a1c','#ffd890']},
 cold:{deep:[.02,.1,.66],mid:[.16,.56,1.3],core:[1.08,1.28,1.38],sparks:['#f2fbff','#8fd0ff','#3a86ff'],light:'#6fb4ff',steel:'#7cc0ff',flame:['#2f7dff','#dff2ff']},
 white:{deep:[.2,.24,.32],mid:[.74,.82,.94],core:[1.38,1.38,1.4],sparks:['#ffffff','#e6eef4','#a9bccb'],light:'#dfe9f4',steel:'#ffffff',flame:['#b9cbd8','#ffffff']}
}
export const glsl=c=>`vec3(${c.map(x=>x.toFixed(3)).join(',')})`
const HALF=.2,TALL=.86
// Where they stand: the bone, from there (his left, up, forward), how tall.
const ROOTS=[
 ['spine003',[0,.1,-.19],1.3],['spine003',[.13,-.04,-.18],1],['spine003',[-.13,-.04,-.18],1],['upper_armL',[.05,.06,-.03],1.05],['upper_armR',[-.05,.06,-.03],1.05],
 ['head',[0,.14,-.08],.95],['head',[.1,.08,-.06],.62],['head',[-.1,.08,-.06],.62],['hips',[.18,-.06,-.1],.85],['hips',[-.18,-.06,-.1],.85],
 ['forearmL',[0,.02,0],.5],['forearmR',[0,.02,0],.5],['shinL',[.05,-.22,-.08],.72],['shinR',[-.05,-.22,-.08],.72]]
// Four more for a man who burns all over: on his shoulders and down his back.
const MORE=[['spine003',[.22,.14,-.1],.8],['spine003',[-.22,.14,-.1],.8],['spine003',[.06,-.3,-.2],.9],['spine003',[-.06,-.3,-.2],.9]]
// G: a frame on his body that never tips over (regalia.js K.steady). fire: which colors. n: how many of the roots. size: how tall all of it is.
// fine: smaller letters, with nothing behind them, and the four more. For somebody the picture goes close to.
export function mantle(f,G,{fire='cold',n=ROOTS.length,size=1,sparks=1,fine=false}={}){
 const F=FIRES[fire],roots=[...ROOTS.slice(0,n),...(fine?MORE:[])],u={now:{value:rnd(0,9)},k:{value:0},lean:{value:new V()}}
 const g=new THREE.PlaneGeometry(HALF*2,TALL,1,5).translate(0,TALL/2-.05,0),P=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<P.count;i++)uv.setXY(i,P.getX(i),P.getY(i))
 g.setAttribute('seed',new THREE.InstancedBufferAttribute(Float32Array.from(roots,()=>rnd(0,40)),1))
 const m=new THREE.InstancedMesh(g,glyphs(new THREE.MeshBasicMaterial({color:'#ffffff',side:THREE.DoubleSide,depthWrite:false,...(fine?{transparent:true,blending:THREE.AdditiveBlending}:{})}),{cell:fine?[.03,.05]:[.034,.056],exact:fine,gap:.2,uniforms:u,
  vertexHead:'attribute float seed;uniform vec3 lean;varying float vSeed;',
  vertex:`{vec3 r_=normalize((vec4(viewMatrix[0][0],0.,viewMatrix[2][0],0.)*modelMatrix).xyz);float h_=max(0.,position.y)/${TALL.toFixed(2)};transformed=r_*position.x+vec3(0.,position.y,0.)+lean*h_*h_;}vSeed=seed;`,
  fragmentHead:'uniform float now,k;varying float vSeed;',
  fragment:`vec2 c_=(id+.5)*cell;float t_=now+vSeed,k_=(c_.y+.05)/(${TALL.toFixed(2)}*max(.02,k)*(.74+.26*sin(t_*5.3+vSeed)*sin(t_*2.1)));
   float w_=${(HALF*.62).toFixed(3)}*sqrt(max(0.,1.-k_))*(.72+.28*sin(k_*8.-t_*9.+vSeed*5.)),b_=1.-abs(c_.x-.1*k_*sin(k_*4.6-t_*6.5+vSeed*3.))/max(.012,w_);
   if(k_>1.||c_.y<-.04||b_<0.||hash(id+floor(t_*11.)+floor(vSeed*7.))<.1+.46*k_*k_)discard;
   float q_=b_*(1.-.78*k_);outgoingLight=mix(${glsl(F.deep)},mix(${glsl(F.mid)},${glsl(F.core)},smoothstep(.4,.86,q_)),smoothstep(.02,.34,q_));`}),roots.length)
 m.frustumCulled=false;m.castShadow=false;G.add(m)
 let k=0,due=0;const was=new V(1e6,0,0),v=new V()
 // want: 0 out, 1 burning, more when he flares up. Called every frame, after the body has its pose.
 return {m,u,get k(){return k},update(dt,fx,want=1){
  const away=1-(f.fx?.gone?.value||0);k+=((want*away)-k)*(1-Math.exp(-dt/.16));u.k.value=Math.max(0,k)*size;u.now.value+=dt;m.visible=k>.03;if(!m.visible||dt<=0){if(f.pos)was.copy(f.pos);return}
  C.copy(f.pos).sub(was).divideScalar(dt);was.copy(f.pos);if(C.lengthSq()>400)C.set(0,0,0);v.lerp(C,1-Math.exp(-dt/.09))
  G.updateWorldMatrix(true,false);G.getWorldQuaternion(R).invert();u.lean.value.copy(v).multiplyScalar(-.11).clampLength(0,.75).setY(-.05*Math.min(4,v.length())).applyQuaternion(R)
  // His own directions, turned with him.
  const s=Math.sin(f.yaw),c=Math.cos(f.yaw),z=f.size||1
  roots.forEach(([b,[x,y,d],h],i)=>{const e=f.bone[b].matrixWorld.elements;AT.set(e[12]+(x*c+d*s)*z,e[13]+y*z,e[14]+(d*c-x*s)*z);if(i===(m.at_|0)%roots.length)(m.spot_||=new V()).copy(AT);G.worldToLocal(AT);m.setMatrixAt(i,M.compose(AT,NO,S.set(.75+.25*h,h,1)))})
  m.instanceMatrix.needsUpdate=true
  // What comes loose: a few thin ones that rise and go out.
  if(!fx||k<.3||f.hid)return
  due-=dt*15*sparks*Math.min(1.6,k);while(due<0){due+=1;m.at_=(m.at_|0)+1;const e=f.bone[roots[m.at_%roots.length][0]].matrixWorld.elements;AT.set(e[12]+rnd(-.16,.16),e[13]+rnd(.05,.4),e[14]+rnd(-.16,.16));fx.burst(AT,{count:1,color:F.sparks[Math.random()<.25?0:Math.random()<.5?1:2],speed:.3,up:rnd(.7,1.7),fall:-.75,life:rnd(.4,.95),size:rnd(.05,.095)})}
 }}}
