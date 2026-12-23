// The last cut. When somebody worth a duel has nothing left, the world stops for it (Jonathan, 2026-12-23, from his clip: "kill like this, on boss battles").
// The colour runs out of the picture and you are seen from the side. The blade comes down, and for one breath everything is white. Out of the white
// comes one red picture: the two of you black in front of the light, the drops hanging in the air. Then white again, and it is quiet and pale: he stands
// with his back to you and says the last thing he has to say. You take the blood off your sword. He lies down, and the colour comes back.
// The picture itself is made in lens.js (kill, sun, stand). How slow everything goes is fight.still (game.js).
// arm(e,{way,words}): from now on every way of killing him ends like this. brief(e,{at,dir,how}): only the white and the red, for the man on his knees (kneel.js).
import * as THREE from 'three'
import {move} from './fighter.js'
import {S} from './schools.js'
import {POSE} from './stances.js'
import {shutEye} from './sharingan.js'
import {still as hushMusic} from './music.js'
import {atlas,ROWS} from './ascii.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,PI=Math.PI,flat=v=>v.clone().setY(0),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)}
export const LAST={
 grey:.16,        // seconds until the colour is gone
 draw:.84,        // how fast time goes while you draw back
 hang:.035,       // and while the red picture stands
 white:.13,       // seconds of nothing but white, each time
 red:2.75,        // how long the red picture stands
 rest:1.5,        // from the pale picture to his last words
 stand:2,         // how much of them he says on his feet
 most:40,         // never longer than this, whatever happens
 brief:.95        // the red picture when it is only a captain
}
// Between two pictures of this scene your arms are worked out the way his are (arms.js). Only while it lasts.
const MINE={side:'side',high:'high',tail:'tail',point:'point',clash:'side',one:false}
const film=(keys,o={})=>({...move([[60,'Sword_Idle',0,60]],{stay:true,grip:1,fade:.1,sweep:null}),keys,...o})
const more=(p,o)=>({...p,...o})
const READY=S([-.1,-.42,.5],[.05,.55,.8],{drop:.16,len:.4,lean:.12})
// ---- how he can die. you, him: pictures at these seconds. at: when the steel is in him. gap: how far apart you stand before it (his size counts). step: how far it carries you. side: past which side of him. out: this much of your blade shows behind him.
// see: from which side it looks best (1: his left). red: the moment the picture stops. after: 'behind' (you look at his back) or 'past' (neither of you looks round).
// Folded over it: the sword arm hangs, the point is in the ground, the other hand is on what you did to him.
const bent=(o={})=>S([-.3,-.82,.36],[-.12,-.95,.2],{lean:.72,drop:.14,turn:-.08,len:.42,wide:.2,left:[.1,-.52,.3],...o})
const WAYS={
 // Down from the right shoulder, all of you behind it, and past his side. (The one in his clip.)
 kesa:{see:1,brush:.62,spray:[{fan:[1.75,.1],from:[.42,-.35]}],at:.78,red:.9,gap:1.5,step:.75,side:.24,after:'behind',
  you:[[.34,S([-.22,.34,-.14],[-.28,.62,-.86],{turn:-.5,lean:-.3,drop:.05,lead:'L',len:.46}),'out'],[.68,S([-.25,.38,-.2],[-.32,.5,-.95],{turn:-.62,lean:-.42,drop:.05,lead:'L',len:.5})],[.78,S([-.03,-.32,.56],[.1,-.06,1],{lean:.3,len:.6,drop:.26}),'in'],[.88,S([.32,-.5,.06],[.4,.02,-.92],{turn:.86,lean:.5,len:.74,drop:.36}),'out'],[1.2,S([.34,-.5,-.02],[.34,.08,-.94],{turn:.95,lean:.53,len:.74,drop:.39})]],
  him:g=>[[.34,g,'out'],[.7,more(g,{lean:(g.lean||0)-.1,drop:Math.max(.03,(g.drop||0)-.06),hand:[g.hand[0],g.hand[1]+.05,g.hand[2]-.04]})],[.79,more(g,{lean:.16}),'in'],[.9,bent({lean:.62,drop:.1}),'out'],[1.2,bent()]]},
 // Straight down through the middle of him, both hands.
 cleave:{brush:.6,spray:[{fan:[1.9,1.15],from:[.5,.3],n:120},{fan:[.5,-.25],from:[.2,-.5],n:90,speed:[2,6]}],at:.8,red:.92,gap:1.55,step:.62,side:.12,after:'behind',
  you:[[.36,S([-.08,.36,-.02],[0,.5,-.92],{turn:-.12,lean:-.26,drop:.02,lead:'L',len:.44}),'out'],[.7,S([-.08,.42,-.12],[0,.24,-1],{turn:-.14,lean:-.4,drop:.02,lead:'L',len:.48})],[.8,S([-.06,-.36,.6],[0,0,1],{lean:.32,len:.7,wide:.28,drop:.27}),'in'],[.89,S([-.05,-.9,.46],[0,-.62,.8],{lean:.62,len:.74,wide:.3,drop:.36}),'out'],[1.22,S([-.05,-.95,.42],[0,-.7,.72],{lean:.7,len:.74,wide:.3,drop:.4})]],
  // (He had his own sword up. It is still up there. He has not understood it yet.)
  him:g=>[[.36,g,'out'],[.74,more(g,{lean:(g.lean||0)-.12,drop:Math.max(.03,(g.drop||0)-.08),hand:[g.hand[0],g.hand[1]+.06,g.hand[2]-.02]})],[.86,more(g,{lean:.02,drop:(g.drop||0)+.02}),'out'],[1.22,more(g,{lean:.1,drop:(g.drop||0)+.07})]]},
 // Up from the ground: it lifts him off his feet.
 rise:{brush:.66,spray:[{fan:[1.95,.95],from:[-.2,.55],speed:[3,10],n:220}],at:.76,red:.9,gap:1.5,step:.7,side:.16,after:'behind',push:.35,
  you:[[.34,S([-.46,-.78,-.24],[-.3,-.42,-.86],{turn:-.9,lean:.5,drop:.38,lead:'L',len:.6,wide:.26}),'out'],[.66,S([-.48,-.82,-.3],[-.26,-.36,-.9],{turn:-1,lean:.58,drop:.42,lead:'L',len:.62,wide:.26})],[.76,S([-.06,-.42,.56],[.05,.1,1],{lean:.1,len:.62,drop:.2}),'in'],[.86,S([.12,.36,.26],[.32,.94,-.06],{turn:.5,lean:-.22,len:.56,drop:.05}),'out'],[1.2,S([.14,.42,.2],[.36,.92,-.16],{turn:.56,lean:-.28,len:.56,drop:.04})]],
  him:g=>[[.34,g,'out'],[.68,more(g,{lean:(g.lean||0)-.08})],[.77,more(g,{lean:.06}),'in'],[.87,S([-.56,.16,-.06],[-.8,.6,-.1],{lean:-.4,drop:.02,turn:.2,len:.4,left:[.52,.1,0]}),'out'],[1.2,S([-.62,.2,-.16],[-.82,.5,-.3],{lean:-.54,drop:.05,turn:.26,len:.44,left:[.58,.14,-.1]})]]},
 // The point, all the way through him, and out between his shoulders.
 through:{brush:.3,out:.46,spray:[{fan:[.62,-.06],from:[.1,.0],speed:[3,11],n:230,wide:.6}],at:.76,red:.86,gap:1.6,step:.9,side:.06,after:'behind',
  you:[[.34,S([-.34,-.34,-.12],[.03,.2,1],{turn:-1,drop:.32,lead:'L',len:.52,lean:.04}),'out'],[.66,S([-.36,-.36,-.2],[.03,.2,1],{turn:-1.1,drop:.37,lead:'L',len:.55,lean:-.02})],[.76,S([-.08,-.12,.62],[0,.34,1],{turn:.34,lean:.22,len:.8,drop:.3}),'in'],[.84,S([-.08,-.08,.66],[0,.4,1],{turn:.36,lean:.26,len:.84,drop:.31}),'out'],[1.2,S([-.08,-.06,.66],[0,.43,1],{turn:.36,lean:.28,len:.84,drop:.31})]],
  him:g=>[[.34,g,'out'],[.68,more(g,{lean:(g.lean||0)-.06})],[.78,more(g,{lean:.16}),'in'],[.86,bent({lean:.4,drop:.06,left:[.1,-.42,.42]}),'out'],[1.2,bent({lean:.48,drop:.1,left:[.08,-.42,.42]})]]},
 // One cut on the way past him, up from your left hip. It ends far out in front of you, and neither of you looks round.
 across:{see:1,brush:.6,spray:[{fan:[2.6,1.3],from:[.35,-.1],speed:[2,7],n:140},{fan:[.7,.1],from:[.1,-.3],speed:[2,7],n:110}],at:.66,red:.86,gap:2.2,step:4.25,from:.54,to:.8,side:.5,after:'past',
  you:[[.32,S([.27,-.56,.08],[.3,-.4,-.87],{turn:.75,lean:.18,drop:.22,lead:'L',len:.5}),'out'],[.56,S([.31,-.58,.0],[.32,-.44,-.84],{turn:.92,lean:.28,drop:.29,lead:'L',len:.56})],[.66,S([.01,-.34,.6],[.55,-.08,.83],{turn:.12,lean:.34,len:.72,drop:.3}),'in'],[.77,S([-.35,.0,.6],[-.3,.46,.84],{turn:-.42,lean:.34,len:.86,drop:.38,left:[.34,-.6,-.34]}),'out'],[1.2,S([-.39,.03,.57],[-.34,.52,.78],{turn:-.47,lean:.36,len:.86,drop:.4,left:[.36,-.62,-.38]})]],
  him:g=>[[.32,g,'out'],[.64,more(g,{lean:(g.lean||0)+.06})],[.74,more(g,{lean:.14,hand:[g.hand[0],g.hand[1]-.1,g.hand[2]+.16]}),'in'],[.84,S([-.34,-.1,.34],[-.4,.86,.3],{lean:-.1,drop:.08,turn:.24,len:.42,left:[.3,-.44,.22]}),'out'],[1.2,S([-.38,-.2,.3],[-.5,.78,.3],{lean:-.2,drop:.1,turn:.3,len:.42,left:[.3,-.5,.2]})]]}
}
export const WAY={Greed:'kesa',Wrath:'rise',Envy:'across',Gluttony:'cleave',Sloth:'through',Lust:'across',Pride:'cleave'}
// ---- after it ----
// You: up from the ground, the blade straight up in front of you, and the blood off it. Then it hangs at your side.
const FLICK=1.42
const rises=from=>[[.1,from],[.62,S([-.14,-.56,.42],[-.04,.05,1],{lean:.14,drop:.13,len:.4,wide:.18}),'io'],[1.06,S([-.2,-.2,.38],[-.07,1,.08],{lean:-.02,drop:-.02,len:.24,wide:.13}),'io'],[1.3,S([-.21,-.17,.36],[-.09,1,.0],{lean:-.04,drop:-.03,len:.24,wide:.13})],[FLICK,S([-.6,-.62,.2],[-.76,-.56,.34],{turn:-.42,lean:.05,drop:.05,len:.3,wide:.16,left:[.26,-.84,.1]}),'in'],[1.6,S([-.62,-.68,.14],[-.78,-.6,.18],{turn:-.46,lean:.06,drop:.05,len:.3,wide:.16,left:[.26,-.86,.08]}),'out'],[2.5,S([-.42,-.86,.14],[-.34,-.8,.5],{turn:-.12,lean:.0,drop:-.06,len:.17,wide:.13,left:[.25,-.9,.05]}),'io'],[60,S([-.42,-.86,.14],[-.34,-.8,.5],{turn:-.12,lean:.0,drop:-.06,len:.17,wide:.13,left:[.25,-.9,.05]})]]
// Him: on his feet, a hand on what you did to him, the sword too heavy to lift. He gives a little, and catches it.
const stands=pair=>{const L=pair?[.34,-.84,.12]:[.1,-.52,.24],p=(o={})=>S([-.34,-.86,.14],[-.2,-.9,.36],{lean:.2,drop:.02,turn:.1,len:.22,wide:.16,left:L,...o}),k=[[0,p({lean:.3,drop:.06})]]
 for(let i=0,t=.7;t<36;i++){const s=i%2?1:-1,late=Math.min(1,t/9);k.push([t,p({side:s*(.035+.04*late),lean:.17+.05*s+.09*late,drop:.0+.02*(i%3)+.05*late,turn:.1+.05*s,len:.24+.03*(i%3)}),'io']);t+=1.05+.2*(i%3)}return k}

// The way your blade went, written once with a full brush. It dries while you look at it.
class Brush{
 constructor(scene){
  const N=this.N=72,g=new THREE.BufferGeometry(),ix=[];for(let i=0;i<N-1;i++){const b=i*2;ix.push(b,b+1,b+2,b+2,b+1,b+3)}g.setIndex(ix);g.setAttribute('position',this.p=new THREE.BufferAttribute(new Float32Array(N*6),3));g.setAttribute('uv',this.uv=new THREE.BufferAttribute(new Float32Array(N*4),2))
  this.mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{map:{value:atlas},run:{value:1},wide:{value:.4},dry:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform sampler2D map;uniform float run,wide,dry;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    void main(){vec2 q=vec2(u.x*run/.055,u.y*wide/.085),id=floor(q),f=fract(q);float e=min(u.y,1.-u.y)*2.,end=min(u.x/.22,(1.-u.x)/.12),hair=h(vec2(floor(u.y*17.),3.))*.7+h(vec2(floor(u.y*17.),floor(u.x*run*5.)))*.3;
     if(hair>clamp(end,0.,1.)*1.25-dry*.75+e*.25)discard;
     float st=${(ROWS-1).toFixed(1)}-floor(clamp(3.+5.*e*min(end,1.)-dry*3.,1.,8.)),k=texture2D(map,vec2((floor(h(id)*16.)+.04+.92*f.x)/16.,(st+f.y)/${ROWS.toFixed(1)})).r;if(k<.4&&e*min(end,1.)<.72+dry*.4)discard;gl_FragColor=vec4(0.,0.,0.,1.);}`}))
  this.mesh.frustumCulled=false;this.mesh.visible=false;scene.add(this.mesh)}
 // from the trail of a sword: everything it has passed since the cut began.
 write(list,thick=.5){
  const l=list.filter(q=>q.age<1);if(l.length<4)return;const N=this.N,A=new THREE.CatmullRomCurve3(l.map(q=>q.tip)),B=new THREE.CatmullRomCurve3(l.map(q=>q.base));let long=0,last=null
  for(let i=0;i<N;i++){const u=i/(N-1),t=A.getPoint(u),b=B.getPoint(u),w=thick*Math.pow(Math.sin(PI*Math.min(1,.04+u*.94)),.6);b.lerp(t,1-w);t.toArray(this.p.array,i*6+3);b.toArray(this.p.array,i*6);if(last)long+=t.distanceTo(last);last=t;this.uv.array.set([u,0,u,1],i*4)}
  this.p.needsUpdate=this.uv.needsUpdate=true;const U=this.mesh.material.uniforms;U.run.value=long;U.wide.value=.45*thick;U.dry.value=0;this.mesh.visible=true}
 dry(v){this.mesh.material.uniforms.dry.value=v;if(v>=1.6)this.mesh.visible=false}
 off(){this.mesh.visible=false}
}
export function lastcuts(land){
 const {fight,player:P,effects:fx,hud,world}=land,U=land.lens.last.uniforms,K=U.kill.value,SUN=U.sun.value,MID=U.stand.value,B=document.body.classList
 const brush=new Brush(land.scene)
 // Thrown the way the blade went. fan: from which angle to which, seen from the side (0: on through him, PI/2: straight up, PI: at you).
 const spray=(at,f,r,z,{fan=[2,.1],from=[.4,-.3],speed=[3,8.5],n=240,wide=.9})=>{for(let i=0;i<n;i++){
  const u=Math.random(),a=fan[0]+(fan[1]-fan[0])*u+(Math.random()-.5)*.24,v=speed[0]+(speed[1]-speed[0])*Math.random()**1.5,p=at.clone().addScaledVector(r,(Math.random()-.5)*.16*z).setY(at.y+(from[0]+(from[1]-from[0])*u+(Math.random()-.5)*.08)*z)
  fx.blood.one(p,f.clone().multiplyScalar(Math.cos(a)*v).addScaledVector(r,(Math.random()-.5)*wide).setY(Math.sin(a)*v),.012+.056*Math.random()**3)}}
 let on=null,short=null,clock=0
 const chest=e=>fight.chest(e),ground=(x,z)=>world.height(x,z),there=e=>fight.enemies.includes(e)
 // ---- where to stand and from where to look ----
 // Cheap first: is there ground to stand on. Only the few best places are looked at with the lens.
 const place=(e,w)=>{
  const z=e.size,h=P.pos.y,d0=flat(e.pos).sub(flat(P.pos));if(d0.lengthSq()<1e-3)d0.set(Math.sin(P.yaw),0,Math.cos(P.yaw));const a0=Math.atan2(d0.x,d0.z),c=e.arena?new V(e.arena.x,0,e.arena.z):e.home?flat(e.home):null
  const mids=[flat(P.pos).lerp(flat(e.pos),.5),flat(e.pos),...(c&&c.distanceTo(e.pos)<16?[flat(e.pos).lerp(c,.5),c]:[])],list=[],far=w.after==='past'?w.step+1:4.2
  for(const [i,m] of mids.entries())for(const o of [0,.45,-.45,.9,-.9,1.57,-1.57,2.3,-2.3,PI]){
   const a=a0+o,x=Math.sin(a),y=Math.cos(a);let n=i*.5+Math.abs(o)*.35
   for(const k of [-2,-1,0,1,2,3,far]){const X=m.x+x*k,Z=m.z+y*k;if(!world.open(X,Z))n+=3;n+=Math.min(3,Math.abs(ground(X,Z)-h)*1.6)}
   list.push({m,a,n})}
  list.sort((p,q)=>p.n-q.n);let best=null
  for(const p of list.slice(0,3))for(const s of [1,-1]){const n=p.n+blind(p.m,p.a+s*PI/2,6.4*Math.sqrt(z),p.a,[-1.4,.2,2])*1.3+(s===(w.see||on?.hand||1)?0:w.see?.9:.2);if(!best||n<best.n)best={...p,side:s,n}}
  return best}
 // How much stands between the lens and the two of you.
 const blind=(m,yaw,dist,a,at)=>{const C=new V(m.x+Math.sin(yaw)*dist,ground(m.x,m.z)+1.3,m.z+Math.cos(yaw)*dist);let n=Math.max(0,ground(C.x,C.z)-C.y+.9)*2
  for(const k of at){const T=new V(m.x+Math.sin(a)*k,ground(m.x,m.z)+1.1,m.z+Math.cos(a)*k);if(land.cam?.occluded(C,T,land))n+=1.5}return n}
 const put=(f,x,z,yaw)=>{f.pos.set(x,ground(x,z),z);f.yaw=f.headYaw=f.goal=yaw;f.yawV=f.headV=0;f.sure=null;f.last=null;f.lift=0;f.slide=null;f.vel?.set(0,0,0);f.speed=0;for(const c of f.cloths)c.first=true;f.trail.list.length=0}
 // The light stands behind them, low, wherever the lens is.
 const light=(m,reach,far=9)=>{const C=land.camera;if(!C)return;const v=flat(m).sub(flat(C.position)).normalize(),p=m.clone().addScaledVector(v,far).setY(m.y+.9).project(C);SUN.x+=((p.x+1)/2-SUN.x)*reach;SUN.y+=((p.y+1)/2-SUN.y)*reach}
 const quiet=v=>{sfx.still(v);hushMusic(v)}
 const say=(name,o={})=>sfx.play(name,{clean:true,...o})
 // ---- the scene ----
 const wait=function*(t){while(t>0)t-=yield}
 const till=function*(g,most=9){while(!g()&&most>0)most-=yield}
 function*scene(q){
  const {e,w,words}=q,z=e.size,pair=!!e.school?.pair,s=place(e,w),f=new V(Math.sin(s.a),0,Math.cos(s.a)),r=new V(f.z,0,-f.x),gap=w.gap+.42*(z-1)
  // To your marks. The picture cuts to the side in the same moment, so nobody sees a step.
  const you=s.m.clone().addScaledVector(f,-gap/2).addScaledVector(r,w.side*s.side*.5),him=s.m.clone().addScaledVector(f,gap/2).addScaledVector(r,-w.side*s.side*.5)
  put(P,you.x,you.z,s.a);put(e,him.x,him.z,s.a+PI);P.school=MINE;const guard=POSE[e.school?.high]||POSE.high,g={...guard,up:null,spin:0}
  const m=s.m.clone().setY(ground(s.m.x,s.m.z)),shot=land.shot={pitch:3.5,yaw:(s.a+s.side*PI/2)*180/PI,distance:6.5*Math.sqrt(z),at:new V(m.x,m.y+.18+.3*(z-1),m.z).addScaledVector(f,.1),cut:true,keep:true,ease:.12,pull:.12,fog:[30,90]};q.shot=shot;const back=w.after==='past'
  MID.set(m.x,m.y,m.z,4.4);SUN.set(.5,.56,.52,1);K.set(0,0,0,clock)
  P.play(film([[0,READY],...w.you],{sweep:[w.at-.1,w.at+.1]}));e.play(film([[0,g],...w.him(g)],{pair,grip:1}))
  quiet(true);fight.still=LAST.draw
  P.reach(w.step,f,w.from??w.at-.12,w.to??w.at+.06);yield;yield;shot.cut=false
  // The colour runs out. You draw back; so does he.
  let t=0;while(P.t<w.at-.1){const dt=yield;t+=dt;K.x=smooth(t/LAST.grey);shot.distance=(6.5-.5*Math.min(1,t/.9))*Math.sqrt(z);light(m,1)}
  K.x=1;fight.still=1;say('swing_heavy',{volume:.8})
  while(P.t<w.at){yield;light(m,1)}
  // In.
  const at=chest(e).addScaledVector(f,-.1);e.fx.flash.value=0
  say('cut_deep',{volume:1});say('blood',{delay:.05,volume:.8});if(w===WAYS.through)say('stab_in',{volume:.7});fight.shake=.16
  for(const o of w.spray)spray(at,f,r,z,o)
  if(w.push)e.reach(w.push,f,e.t,e.t+.2)
  while(P.t<w.red){brush.write(P.trail.list,w.brush);yield}
  P.trail.list.length=0
  // He is deeper than the blade is long. What comes out of his back is a second one, further along the same line.
  if(w.out&&P.sword?.parent){q.out=P.sword.clone();q.out.position.add(new V(0,0,w.out*z).applyQuaternion(P.sword.quaternion));P.sword.parent.add(q.out)}
  // Nothing but light.
  K.z=1;fight.still=LAST.hang;fight.shake=0;yield*wait(LAST.white)
  K.y=1;m.copy(P.pos).lerp(e.pos,.5);m.y=ground(m.x,m.z);MID.set(m.x,m.y,m.z,4.4);const near_=(back?6.3:5.7)*Math.sqrt(z);Object.assign(shot,{cut:true,distance:near_,at:new V(m.x,m.y+.16+.3*(z-1),m.z),ease:.9});yield;yield;shot.cut=false;light(m,1)
  // And out of it the red picture. It goes from white over orange to red, and then it stands.
  t=0;while(t<LAST.red){t+=yield;const u=t/1.75;K.z=Math.pow(Math.max(0,1-u),1.7)*.93;light(m,.12);brush.dry(smooth((t-.5)/(LAST.red-.5))*1.05);shot.distance=near_-.45*Math.sqrt(z)*smooth(t/LAST.red)}
  // ---- pale and quiet ----
  K.z=1;K.y=0;fight.still=1;brush.off();q.out?.removeFromParent();yield
  const D=f.clone(),near=back?null:P.pos.clone(),yaw=s.a
  if(!back){const e2=near.clone().addScaledVector(D,2.35+.5*z).addScaledVector(r,-s.side*.35);put(e,e2.x,e2.z,yaw+.18*s.side);put(P,near.x,near.z,yaw)}
  else{const p2=P.pos.clone();put(P,p2.x,p2.z,yaw);const e2=p2.clone().addScaledVector(D,-(2.2+.45*z)).addScaledVector(r,-s.side*.4);put(e,e2.x,e2.z,yaw+PI-.16*s.side)}
  const from=w.you[w.you.length-1][1];P.play(film([[0,from],...rises(from)],{fade:0}));e.play(film(stands(pair),{fade:0,pair,grip:0}));e.from_=null
  // Over your shoulder at him; or into your face, with him behind you.
  const c=P.pos.clone().lerp(e.pos,.42),y0=back?yaw+s.side*.62:yaw+PI-s.side*.5,alt=back?yaw-s.side*.62:yaw+PI+s.side*.5,pick=blind(P.pos,y0,4.6,yaw,[0,back?-2.6:2.6])<=blind(P.pos,alt,4.6,yaw,[0,back?-2.6:2.6])?y0:alt
  Object.assign(shot,{cut:true,yaw:pick*180/PI,pitch:4,distance:6.1+.7*(z-1),at:new V(c.x,m.y+.2+.2*(z-1),c.z),ease:.5});MID.set(c.x,m.y,c.z,5);yield;yield;shot.cut=false;light(c.clone().setY(m.y),1)
  yield*wait(LAST.white*.6);quiet(false);hushMusic(true)
  let flick=false;const pale=function*(t0){while(t0>0){const gone=yield;t0-=gone;K.z=Math.max(0,K.z-gone/.95);light(c.clone().setY(m.y),.1);shot.distance-=.054*gone
   if(!flick&&P.t>FLICK-.02){flick=true;say('swing_light',{volume:.5});const st=P.steelAt?.();const a=st?st.at:chest(P);const o=r.clone().negate().addScaledVector(D,.25);for(let i=0;i<54;i++)fx.blood.one(a.clone().addScaledVector(st?st.dir:D,(Math.random()-.3)*.6),o.clone().multiplyScalar(1.2+3.4*Math.random()).addScaledVector(D,(Math.random()-.5)*.8).setY(.7*Math.random()-.5),.012+.04*Math.random()**2);say('blood',{delay:.16,volume:.16})}}}
  yield*pale(LAST.rest+.35)
  // ---- he lies down ----
  let lies=false,down=false,over=!words?.length
  const go=()=>{if(down)return;down=true;land.knees.sink(e,{pair,stay:words?.length?()=>!over:null,fallen:()=>{q.fell=true;e.dying_=null;e.hushed_=true;q.die.call(e,new V(Math.sin(e.yaw),0,Math.cos(e.yaw)).negate(),false)},done:()=>{lies=true}})}
  // What he still has to say. He begins it on his feet; then his knees go, and he says the rest of it down there.
  if(!over){e.said_=true;const last=words.length-1
   for(const [k,l] of words.entries()){const i=l.indexOf(': '),t0=q.t;let done=false;const p=hud.say(l.slice(0,i),l.slice(i+2));(p?.then?p:Promise.resolve()).then(()=>{done=true})
    while(!done&&q.t<t0+11&&!P.dead){if(k===last&&q.t-t0>(last?LAST.stand*.35:LAST.stand))go();yield*pale(.001)}
    if(!done&&hud.talking)hud.done();yield*pale(.2)}
   over=true}
  else yield*pale(.9)
  go()
  {const until_=q.t+6;while(!lies&&q.t<until_)yield*pale(.001)}
  // The colour comes back, and so do you.
  hushMusic(false);t=0;while(t<1.5){t+=yield;K.x=1-smooth(t/1.5);if(t>.9&&!q.free){q.free=true;free()}}
 }
 const free=()=>{const q=on;if(!q)return;if(land.shot===q.shot)land.shot=null;if(P.move?.keys)P.stop(.45);P.school=null;P.at_=null;P.from_=null;P.safe=1.2;P.calmFor=Math.max(P.calmFor||0,1.4);land.staged=land.busy=P.locked=false;B.remove('scene','lastcut')}
 // Whatever went wrong, the world goes on: he is dead and you can move.
 const finish=()=>{const q=on;if(!q)return;brush.off();q.out?.removeFromParent();if(!q.free)free();on=null;fight.still=null;K.set(0,0,0,0);quiet(false);const e=q.e;e.dying_=null;if(!q.fell&&!P.dead&&there(e)&&e.dead===undefined)q.die.apply(e,q.args)}
 const begin=(e,o,args,die)=>{
  shutEye();fight.clash=null;fight.slow=fight.freeze=fight.zoom=0;for(const s of fight.shots)fight.scene.remove(s.mesh);fight.shots=[]
  P.release();P.poise(false);P.pressed=P.queued=null;P.dashing=0;P.lean=0;P.safe=99;P.hidden=0;P.raised=0;P.spun=undefined;P.draw(true);P.guard=1
  land.staged=land.busy=P.locked=true;B.add('scene','lastcut');hud.boss(null);hud.hint?.(null)
  e.dying_=e.kuso_=true;e.hp=.01;e.aware=false;e.awareSeen_=false;e.wait=1e9;e.pattern=null;e.mode='';e.rate=1;e.hurry=e.due_=e.slowed=0;e.spin=0;e.lift=0;e.twirl_=0;e.raised=0;e.stand_=null;e.spot_=null;e.unseen_=false;e.fadeIn=0;e.fx.gone.value=0;e.fx.flash.value=0;if(e.hid)e.hide(false);e.draw(true);if(e.sword)e.sword.visible=true
  e.patrol=function(dt){this.speed=0;this.vel.set(0,0,0);this.look(dt,.1);this.tick(dt)}
  // Nobody else has a part in this.
  for(const x of [...fight.enemies])if(x!==e&&x.dead===undefined&&!x.ally&&x.pos.distanceTo(P.pos)<22&&(x.fake||x.group==='dead'||x.aware)){if(x.fake||x.group==='dead'){x.remove();fight.enemies.splice(fight.enemies.indexOf(x),1)}else{x.stop?.(.1);x.pattern=null;x.wait=6}}
  const list=Object.keys(WAYS),w=WAYS[o.way]||WAYS[list[Math.floor(Math.random()*list.length)]]
  on={e,w,words:o.words,args,die,t:0,hand:Math.random()<.5?1:-1};on.it=scene(on)}
 // From now on whatever kills him ends like this. Too far, in a boat, in the middle of another scene: he just dies.
 const arm=(e,o={})=>{
  const die=e.die,hit=e.struck
  e.die=function(...a){if(this.dying_)return;if(this.final||this.dead!==undefined||on||P.dead||P.boat||land.staged||land.multi?.on||land.film?.on||this.pos.distanceTo(P.pos)>16)return die.apply(this,a);begin(this,o,a,die)}
  e.struck=function(...a){return this.dying_?'passed':hit.apply(this,a)};return e}
 // ---- only the white and the red ----
 // For the man on his knees (kneel.js), in the moment the blade goes through him. The lens stays where it is. at: where. dir: the way the blade goes. how: 'head' or 'split'.
 const brief=(e,{at,dir,how,seconds=LAST.brief}={})=>{
  if(on||short||!e||land.lens?.last===undefined)return false;const z=e.size,f=flat(dir||new V(Math.sin(P.yaw),0,Math.cos(P.yaw))).normalize(),r=new V(f.z,0,-f.x)
  for(const o of how==='head'?[{fan:[1.75,.7],from:[.05,.0],speed:[2,6.5],n:170,wide:.7},{fan:[.5,-.2],from:[.02,-.04],speed:[2,7],n:70,wide:.8}]:[{fan:[1.95,1.1],from:[.45,.2],speed:[2,6.5],n:120},{fan:[.6,-.2],from:[.2,-.4],speed:[2,6],n:100}])spray(at||chest(e),f,r,z,o)
  short={e,t:0,s:seconds};return true}
 const flash=dt=>{
  const q=short,m=P.pos.clone().lerp(q.e.pos,.5);m.y=P.pos.y;q.t+=dt;const T=q.t-.03
  if(T<0)return
  if(!q.on){q.on=true;MID.set(m.x,m.y,m.z,3.6);K.set(1,1,1,clock);SUN.set(.5,.5,.46,1.35);sfx.still(true)}
  fight.still=T<q.s?LAST.hang*1.4:null;light(m,q.lit?.1:1,2.4);q.lit=true
  if(T<q.s){K.y=1;K.z=T<.07?1:Math.pow(Math.max(0,1-(T-.07)/.55),1.7)*.9}
  else{const u=(T-q.s)/.5;if(!q.back){q.back=true;sfx.still(false);K.y=0;K.z=1}K.z=Math.max(0,1-u*2.2);K.x=1-smooth(u);if(u>=1){K.set(0,0,0,0);fight.still=null;short=null}}}
 land.systems.push(dt=>{
  clock+=dt;if(K.x>0)K.w=clock
  if(short&&!on)flash(dt);if(!on)return
  on.t+=dt;const q=on
  try{if(P.dead||!there(q.e)&&!q.fell||q.t>LAST.most||q.it.next(dt).done)finish()}catch(x){console.error('The last cut stopped:',x?.stack||x);finish()}})
 return land.lastcut={arm,brief,begin,WAYS,LAST,brush,get on(){return on},get short(){return short}}
}
