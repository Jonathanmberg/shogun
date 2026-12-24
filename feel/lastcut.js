// The last cut. When somebody worth a duel has nothing left, the world stops for it (Jonathan, 2026-12-23, from his clip: "kill like this, on boss battles").
// The colour runs out of the picture and you are seen from the side. The blade comes down, and for one breath everything is white. Out of the white
// comes one red picture: the two of you black in front of the light, the drops hanging in the air. Then white again, and it is quiet and pale: he stands
// with his back to you and says the last thing he has to say. You take the blood off your sword. He lies down, and the colour comes back.
// The picture itself is made in lens.js (kill, sun, stand). How slow everything goes is fight.still (game.js).
// Everybody who fights you alone ends like this (Jonathan, 2026-12-23: "every boss fight or samurai fight has the red ending. even executing captains").
// arm(e,{way,words,quick,then}): from now on every way of killing him ends in it. quick: shorter, for the ones who are many. then: nothing kills him, somebody
// else takes over after the red picture (curse.js).
// side(e), brief(e,{at,dir,how}): the same for a man on his knees (kneel.js): the picture goes to your side while the sword goes up, and then the cut.
// page(e,{...}): the red picture alone, for the very last of them (finale.js).
// fall(e): and when it is you, all of it turned inside out.
import * as THREE from 'three'
import {move} from './fighter.js'
import {S} from './schools.js'
import {POSE} from './stances.js'
import {shutEye} from './sharingan.js'
import {still as hushMusic} from './music.js'
import {atlas,ROWS} from './ascii.js'
import * as sfx from './sfx.js'
import {hush} from './voice.js'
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
 quick:1.75,      // the red picture for one of many
 kneel:2,         // for a man on his knees
 pale:1.1,        // and how long it stays pale around him
 brief:.95        // where there is no room to look from the side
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
  him:g=>[[.32,g,'out'],[.64,more(g,{lean:(g.lean||0)+.06})],[.74,more(g,{lean:.14,hand:[g.hand[0],g.hand[1]-.1,g.hand[2]+.16]}),'in'],[.84,S([-.34,-.1,.34],[-.4,.86,.3],{lean:-.1,drop:.08,turn:.24,len:.42,left:[.3,-.44,.22]}),'out'],[1.2,S([-.38,-.2,.3],[-.5,.78,.3],{lean:-.2,drop:.1,turn:.3,len:.42,left:[.3,-.5,.2]})]]},
 // In under his raised sword, flat across the stomach, out behind him. It is still up there when he comes apart (circle.js).
 under:{see:1,brush:.55,waist:true,spray:[{fan:[2.9,2],from:[.12,-.16],speed:[2,6.5],n:130},{fan:[.65,-.05],from:[.12,-.2],speed:[3,10],n:190,wide:.7}],at:.6,red:.82,gap:2.5,step:4.35,from:.45,to:.78,side:.34,after:'past',
  you:[[.28,S([.27,-.5,.05],[.46,-.08,-.88],{turn:.84,lean:.42,drop:.34,lead:'L',len:.62}),'out'],[.47,S([.29,-.43,.01],[.44,-.02,-.9],{turn:.98,lean:.54,drop:.5,lead:'L',len:.72})],[.6,S([.0,-.06,.6],[.56,.06,.83],{turn:.12,lean:.52,len:.84,drop:.52}),'in'],[.72,S([-.44,-.02,.44],[-.8,.12,.58],{turn:-.52,lean:.47,len:.95,drop:.55,left:[.42,-.5,-.38]}),'out'],[1.2,S([-.48,.0,.4],[-.84,.14,.52],{turn:-.57,lean:.45,len:.95,drop:.56,left:[.44,-.52,-.42]})]],
  him:g=>{const h=POSE.ringhigh||g;return [[.24,h,'out'],[.5,more(h,{lean:(h.lean||0)-.1,hand:[h.hand[0],h.hand[1]+.05,h.hand[2]-.04]})],[.66,more(h,{lean:.0}),'in'],[.8,more(h,{lean:.07,drop:(h.drop||0)+.03}),'out'],[1.2,more(h,{lean:.1,drop:(h.drop||0)+.05})]]}},
 // Flat, from the right, at the height of his neck. Only for the ones who are nothing but men: what he was wearing on his head goes with it.
 neck:{brush:.5,head:true,spray:[{fan:[1.9,1.2],from:[.34,.3],speed:[2.5,7.5],n:170,wide:.5},{fan:[.7,.2],from:[.3,.26],speed:[2,7],n:90,wide:.8}],at:.74,red:.85,gap:1.45,step:.62,side:.34,after:'behind',
  you:z=>{const h=.3*(z-1);return [[.34,S([-.36,.12+h,-.06],[-.52,.42,-.74],{turn:-.72,lean:-.04,drop:.12,lead:'L',len:.48}),'out'],[.64,S([-.42,.14+h,-.16],[-.5,.3,-.82],{turn:-.98,lean:-.02,drop:.18,lead:'L',len:.52})],[.74,S([.0,.07+h,.62],[.42,.03,.9],{turn:.1,lean:.16,len:.6,drop:.2}),'in'],[.83,S([.14,.1+h,.66],[.5,.12,.86],{turn:.34,lean:.26,len:.72,drop:.27,left:[.34,-.5,-.3]}),'out'],[1.2,S([.18,.12+h,.64],[.58,.16,.8],{turn:.42,lean:.29,len:.72,drop:.3,left:[.36,-.54,-.34]})]]},
  him:g=>[[.34,g,'out'],[.66,more(g,{lean:(g.lean||0)-.08,drop:Math.max(.03,(g.drop||0)-.04)})],[.8,more(g,{lean:.02}),'out'],[1.2,more(g,{lean:-.06,drop:(g.drop||0)+.03})]]}
}
export const WAY={Greed:'kesa',Wrath:'rise',Envy:'across',Gluttony:'cleave',Sloth:'through',Lust:'across',Pride:'cleave'}
// ---- after it ----
// You: up from the ground, the blade straight up in front of you, and the blood off it. Then it hangs at your side.
const FLICK=1.42
const rises=from=>[[.1,from],[.62,S([-.14,-.56,.42],[-.04,.05,1],{lean:.14,drop:.13,len:.4,wide:.18}),'io'],[1.06,S([-.2,-.2,.38],[-.07,1,.08],{lean:-.02,drop:-.02,len:.24,wide:.13}),'io'],[1.3,S([-.21,-.17,.36],[-.09,1,.0],{lean:-.04,drop:-.03,len:.24,wide:.13})],[FLICK,S([-.6,-.62,.2],[-.76,-.56,.34],{turn:-.42,lean:.05,drop:.05,len:.3,wide:.16,left:[.26,-.84,.1]}),'in'],[1.6,S([-.62,-.68,.14],[-.78,-.6,.18],{turn:-.46,lean:.06,drop:.05,len:.3,wide:.16,left:[.26,-.86,.08]}),'out'],[2.5,S([-.42,-.86,.14],[-.34,-.8,.5],{turn:-.12,lean:.0,drop:-.06,len:.17,wide:.13,left:[.25,-.9,.05]}),'io'],[60,S([-.42,-.86,.14],[-.34,-.8,.5],{turn:-.12,lean:.0,drop:-.06,len:.17,wide:.13,left:[.25,-.9,.05]})]]
// Him: on his feet, a hand on what you did to him, the sword too heavy to lift. He gives a little, and catches it.
// headless: nothing holds him up but habit.
const stands=(pair,headless)=>{if(headless){const p=o=>S([-.36,-.86,.08],[-.16,-.94,.26],{lean:.03,drop:.0,turn:.05,len:.22,wide:.16,left:[.35,-.86,.06],...o});return [[0,p({lean:-.03})],[.7,p({side:.03}),'io'],[1.5,p({side:-.03,lean:.06}),'io'],[60,p({lean:.07})]]}
 const L=pair?[.34,-.84,.12]:[.1,-.52,.24],p=(o={})=>S([-.34,-.86,.14],[-.2,-.9,.36],{lean:.2,drop:.02,turn:.1,len:.22,wide:.16,left:L,...o}),k=[[0,p({lean:.3,drop:.06})]]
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
 // A ghost does not bleed. What flew in the red picture was only dark, and it is gone when the light goes out.
 const unspill=(a,b)=>{const L=fx.blood.l;for(let k=Math.max(a,b-L.length);k<b;k++){const i=k%L.length,t=L[i];t.age=1e9;t.rest=true;t.s=0;fx.blood.fly.delete(i);fx.blood.set(i,t,0)}fx.blood.mesh.instanceMatrix.needsUpdate=true}
 // Off the blade, to your right.
 const shake=(D,r)=>{say('swing_light',{volume:.5});const st=P.steelAt?.(),a=st?st.at:fight.chest(P),o=r.clone().negate().addScaledVector(D,.25);for(let i=0;i<54;i++)fx.blood.one(a.clone().addScaledVector(st?st.dir:D,(Math.random()-.3)*.6),o.clone().multiplyScalar(1.2+3.4*Math.random()).addScaledVector(D,(Math.random()-.5)*.8).setY(.7*Math.random()-.5),.012+.04*Math.random()**2);say('blood',{delay:.16,volume:.16})}
 const bloodless=e=>!!(e.rank.ghost||e.rank.spirit)
 let on=null,short=null,clock=0,red=false,mute=false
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
  const {e,w,words,quick}=q,z=e.size,pair=!!e.school?.pair,s=place(e,w),mine=typeof w.you==='function'?w.you(z):w.you,red=quick?LAST.quick:LAST.red,f=new V(Math.sin(s.a),0,Math.cos(s.a)),r=new V(f.z,0,-f.x),gap=w.gap+.42*(z-1)
  // To your marks. The picture cuts to the side in the same moment, so nobody sees a step.
  const you=s.m.clone().addScaledVector(f,-gap/2).addScaledVector(r,w.side*s.side*.5),him=s.m.clone().addScaledVector(f,gap/2).addScaledVector(r,-w.side*s.side*.5)
  put(P,you.x,you.z,s.a);put(e,him.x,him.z,s.a+PI);P.school=MINE;const guard=POSE[e.school?.high]||POSE.high,g={...guard,up:null,spin:0}
  const m=s.m.clone().setY(ground(s.m.x,s.m.z)),shot=land.shot={pitch:3.5,yaw:(s.a+s.side*PI/2)*180/PI,distance:6.5*Math.sqrt(z),at:new V(m.x,m.y+.18+.3*(z-1),m.z).addScaledVector(f,.1),cut:true,keep:true,ease:.12,pull:.12,fog:[30,90]};q.shot=shot;const back=w.after==='past'
  MID.set(m.x,m.y,m.z,4.4);SUN.set(.5,.56,.52,1);K.set(0,0,0,clock)
  P.play(film([[0,READY],...mine],{sweep:[w.at-.1,w.at+.1]}));e.play(film([[0,g],...w.him(g)],{pair,grip:1}))
  quiet(true);fight.still=LAST.draw
  P.reach(w.step,f,w.from??w.at-.12,w.to??w.at+.06);yield;yield;shot.cut=false
  // The colour runs out. You draw back; so does he.
  let t=0;while(P.t<w.at-.1){const dt=yield;t+=dt;K.x=smooth(t/LAST.grey);shot.distance=(6.5-.5*Math.min(1,t/.9))*Math.sqrt(z);light(m,1)}
  K.x=1;fight.still=1;say('swing_heavy',{volume:.8})
  while(P.t<w.at){yield;light(m,1)}
  // In.
  const at=chest(e).addScaledVector(f,-.1);e.fx.flash.value=0
  say('cut_deep',{volume:1});say('blood',{delay:.05,volume:.8});if(w===WAYS.through)say('stab_in',{volume:.7});fight.shake=.16
  const n0=fx.blood.n;for(const o of w.spray)spray(at,f,r,z,o)
  if(w.head){q.headless=true;fight.gore.quiet=true;fx.blood.fine=.5;fight.gore.apart(e,'head',P.pos,1)}
  // In two. What was above it goes over the way he was looking, the sword still in both hands.
  if(w.waist){q.headless=true;e.severs=true;fight.gore.quiet=true;fx.blood.fine=.5;fight.gore.apart(e,'waist',P.pos,1);const g=fight.gore.list.at(-1);if(g?.e===e){q.half=g;g.v.copy(f).multiplyScalar(-1.25).setY(1.2);g.axis.set(-f.z,0,f.x)}}
  if(w.push)e.reach(w.push,f,e.t,e.t+.2)
  while(P.t<w.red){brush.write(P.trail.list,w.brush);yield}
  P.trail.list.length=0
  // He is deeper than the blade is long. What comes out of his back is a second one, further along the same line.
  if(w.out&&P.sword?.parent){q.out=P.sword.clone();q.out.position.add(new V(0,0,w.out*z).applyQuaternion(P.sword.quaternion));P.sword.parent.add(q.out)}
  // Nothing but light.
  K.z=1;fight.still=LAST.hang;fight.shake=0;yield*wait(LAST.white)
  K.y=1;m.copy(P.pos).lerp(e.pos,.5);m.y=ground(m.x,m.z);MID.set(m.x,m.y,m.z,4.4);const near_=(back?6.3:5.7)*Math.sqrt(z);Object.assign(shot,{cut:true,distance:near_,at:new V(m.x,m.y+.16+.3*(z-1),m.z),ease:.9});yield;yield;shot.cut=false;light(m,1)
  // And out of it the red picture. It goes from white over orange to red, and then it stands.
  t=0;while(t<red){t+=yield;const u=t/(quick?1.15:1.75);K.z=Math.pow(Math.max(0,1-u),1.7)*.93;light(m,.12);brush.dry(smooth((t-.5)/(red-.5))*1.05);shot.distance=near_-.45*Math.sqrt(z)*smooth(t/red)}
  if(bloodless(e))unspill(n0,fx.blood.n)
  // Nothing kills him: out of the white comes whatever does (curse.js). It has its own lens and its own end.
  if(q.then){
   K.z=1;K.y=0;fight.still=1;brush.off();q.out?.removeFromParent();P.stop(.3);P.school=null;P.at_=null;P.from_=null;e.play(film(stands(pair),{fade:0,pair,grip:0}));e.from_=null;yield
   if(land.shot===shot)land.shot=null;B.remove('lastcut');quiet(false);q.handed=q.free=q.fell=true;q.then()
   t=0;while(t<1.1){t+=yield;K.z=Math.pow(Math.max(0,1-t/.9),1.4);K.x=1-smooth((t-.15)/.95)}
   return}
  // ---- pale and quiet ----
  K.z=1;K.y=0;fight.still=1;brush.off();q.out?.removeFromParent();yield
  const D=f.clone(),near=back?null:P.pos.clone(),yaw=s.a
  if(!back){const e2=near.clone().addScaledVector(D,2.35+.5*z).addScaledVector(r,-s.side*.35);put(e,e2.x,e2.z,yaw+.18*s.side);put(P,near.x,near.z,yaw)}
  else{const p2=P.pos.clone();put(P,p2.x,p2.z,yaw);const e2=p2.clone().addScaledVector(D,-(2.2+.45*z)).addScaledVector(r,-s.side*.4);put(e,e2.x,e2.z,yaw+PI-.16*s.side)}
  // The legs still stand. The rest of him lies in front of them.
  if(q.half){const g=q.half,x=e.pos.x-D.x*1.0,y=e.pos.z-D.z*1.0;g.p.set(x,ground(x,y)+.2*z,y);g.v.set(0,0,0);g.q.setFromAxisAngle(g.axis,1.5);g.turned=1.52;g.rest=g.hit=true;for(const c of g.t.cloths)c.first=true}
  const from=mine[mine.length-1][1];P.play(film([[0,from],...rises(from)],{fade:0}));e.play(film(stands(pair,q.headless),{fade:0,pair,grip:0}));e.from_=null;fight.gore.quiet=false
  // Over your shoulder at him; or into your face, with him behind you.
  const c=P.pos.clone().lerp(e.pos,.42),y0=back?yaw+s.side*.62:yaw+PI-s.side*.5,alt=back?yaw-s.side*.62:yaw+PI+s.side*.5,pick=blind(P.pos,y0,4.6,yaw,[0,back?-2.6:2.6])<=blind(P.pos,alt,4.6,yaw,[0,back?-2.6:2.6])?y0:alt
  Object.assign(shot,{cut:true,yaw:pick*180/PI,pitch:4,distance:6.1+.7*(z-1),at:new V(c.x,m.y+.2+.2*(z-1),c.z),ease:.5});MID.set(c.x,m.y,c.z,5);yield;yield;shot.cut=false;light(c.clone().setY(m.y),1)
  q.said=true;yield*wait(LAST.white*.6);quiet(false);hushMusic(true)
  let flick=false;const pale=function*(t0){while(t0>0){const gone=yield;t0-=gone;K.z=Math.max(0,K.z-gone/.95);light(c.clone().setY(m.y),.1);shot.distance-=.054*gone
   if(!flick&&P.t>FLICK-.02){flick=true;if(!bloodless(e))shake(D,r)}}}
  yield*pale(quick?.8:LAST.rest+.35)
  // ---- he lies down ----
  let lies=false,down=false,over=!words?.length
  const go=()=>{if(down)return;down=true;land.knees.sink(e,{pair:pair||q.headless,stay:words?.length?()=>!over:null,fallen:()=>{q.fell=true;e.dying_=null;e.hushed_=true;const s=land.staged;land.staged=false;try{q.die.call(e,new V(Math.sin(e.yaw),0,Math.cos(e.yaw)).negate(),false)}finally{land.staged=s}},done:()=>{lies=true}})}
  // What he still has to say. He begins it on his feet; then his knees go, and he says the rest of it down there.
  if(!over){e.said_=true;const last=words.length-1
   for(const [k,l] of words.entries()){const i=l.indexOf(': '),t0=q.t;let done=false;const p=hud.say(l.slice(0,i),l.slice(i+2));(p?.then?p:Promise.resolve()).then(()=>{done=true})
    while(!done&&q.t<t0+11&&!P.dead){if(k===last&&q.t-t0>(last?LAST.stand*.35:LAST.stand))go();yield*pale(.001)}
    if(!done&&hud.talking)hud.done();yield*pale(.2)}
   over=true}
  else yield*pale(quick?.1:.9)
  go()
  {const until_=q.t+6;while(!lies&&q.t<until_)yield*pale(.001)}
  // The colour comes back, and so do you.
  const back_=quick?1.1:1.5;hushMusic(false);t=0;while(t<back_){t+=yield;K.x=1-smooth(t/back_);if(t>back_*.6&&!q.free){q.free=true;free()}}
 }
 const free=()=>{const q=on;if(!q)return;if(land.shot===q.shot)land.shot=null;if(P.move?.keys)P.stop(.45);P.school=null;P.at_=null;P.from_=null;P.safe=1.2;P.calmFor=Math.max(P.calmFor||0,1.4);land.staged=land.busy=P.locked=false;B.remove('scene','lastcut')}
 // Whatever went wrong, the world goes on: he is dead and you can move.
 const finish=()=>{const q=on;if(!q)return;brush.off();q.out?.removeFromParent();fight.gore.quiet=false;fx.blood.fine=1;if(q.page){on=null;q.page({ends:q.ends,clear(){fight.still=null;quiet(false);K.set(0,0,0,0);B.remove('lastcut');P.school=null;P.at_=null;P.from_=null;P.stop(.1);if(land.shot===q.shot)land.shot=null}});return}if(!q.free)free();on=null;fight.still=null;K.set(0,0,0,0);quiet(false);const e=q.e;e.dying_=null;if(q.then&&!q.handed){q.handed=true;q.then();return}if(!q.fell&&!P.dead&&there(e)&&e.dead===undefined)q.die.apply(e,q.args)}
 const begin=(e,o,args,die)=>{
  // Q was the last blow: the stab is still going on (kneel.js). It stops here, and he has his sword back for this.
  for(const f of [P,e])land.knees?.cast.get(f)?.off();land.knees?.rearm(e);P.paired_=e.paired_=e.staged_=false;B.remove('close')
  // Nothing pulls at him any more, and nothing he threw is still in the air (rift.js, heaven.js).
  e.hauled=null;land.shutAll?.(e);for(const w of e.flying?.()||[]){w.done=true;w.go=99}
  shutEye();fight.clash=null;fight.slow=fight.freeze=fight.zoom=0;for(const g of P.ghosts)g.mesh.visible=false;for(const s of fight.shots)fight.scene.remove(s.mesh);fight.shots=[]
  P.release();P.poise(false);P.pressed=P.queued=null;P.dashing=0;P.lean=0;P.safe=99;P.hidden=0;P.raised=0;P.spun=undefined;P.draw(true);P.guard=1
  land.staged=land.busy=P.locked=true;B.add('scene','lastcut');hud.boss(null);hud.hint?.(null)
  e.dying_=e.kuso_=true;e.hp=.01;e.aware=false;e.awareSeen_=false;e.wait=1e9;e.pattern=null;e.mode='';e.rate=1;e.hurry=e.due_=e.slowed=0;e.spin=0;e.lift=0;e.twirl_=0;e.raised=0;e.stand_=null;e.spot_=null;e.unseen_=false;e.fadeIn=0;e.fx.gone.value=0;e.fx.flash.value=0;if(e.hid)e.hide(false);e.draw(true);if(e.sword)e.sword.visible=true
  e.patrol=function(dt){this.speed=0;this.vel.set(0,0,0);this.look(dt,.1);this.tick(dt)}
  // Nobody else has a part in this.
  for(const x of [...fight.enemies])if(x!==e&&x.dead===undefined&&!x.ally&&x.pos.distanceTo(P.pos)<22&&(x.fake||x.group==='dead'||x.aware)){if(x.fake||x.group==='dead'){x.remove();fight.enemies.splice(fight.enemies.indexOf(x),1)}else{x.stop?.(.1);x.pattern=null;x.wait=6}}
  // A way that needs a neck is only for somebody who has one to lose. Without a name it is never the same one twice in a row.
  const can=k=>!WAYS[k].head||fight.gore.can(e),list=Object.keys(WAYS).filter(k=>can(k)&&k!==lately&&!WAYS[k].waist),way=lately=WAYS[o.way]&&can(o.way)?o.way:list[Math.floor(Math.random()*list.length)]
  on={e,w:WAYS[way],way,words:o.words,quick:o.quick,then:o.then,args,die,t:0,hand:Math.random()<.5?1:-1};on.it=scene(on)}
 let lately=null
 // From now on whatever kills him ends like this. Too far, in a boat, in the middle of another scene: he just dies.
 const free_=e=>!(on||short||P.dead||P.boat||land.staged||land.multi?.on||land.film?.on||!land.lens?.last||e.pos.distanceTo(P.pos)>16)
 const arm=(e,o={})=>{
  const die=e.die,hit=e.struck
  e.die=function(...a){if(this.dying_)return;if(this.final||this.dead!==undefined||!free_(this))return die.apply(this,a);begin(this,o,a,die)}
  e.struck=function(...a){return this.dying_?'passed':hit.apply(this,a)};return e}
 // ---- a man on his knees ----
 // From where to look: square to the line between you, on the side the lens is already on, or as near to that as the trees and the tents allow.
 const flank=e=>{
  const z=e.size,m=flat(P.pos).lerp(flat(e.pos),.5),a=Math.atan2(e.pos.x-P.pos.x,e.pos.z-P.pos.z),C=land.camera?.position,v=C?Math.atan2(C.x-m.x,C.z-m.z):a+PI/2;let best=null
  for(const off of [PI/2,-PI/2,1.25,-1.25,1.9,-1.9,.95,-.95,2.2,-2.2])for(const far of [5.7,4.7]){
   const n=blind(m,a+off,far*Math.sqrt(z),a,[-.6,.1,.8])*1.4+Math.abs(Math.abs(off)-PI/2)*.8+(far<5?.3:0)+(Math.cos(a+off-v)<0?.5:0);if(!best||n<best.n)best={yaw:a+off,far,n}}
  return best}
 // While the sword goes up (kneel.js): the picture is suddenly beside you, low, and the colour runs out of it. False when there is no room for that.
 const side=e=>{
  if(on||short||!land.lens?.last||land.shot||land.staged||land.film?.on)return false
  const b=flank(e);if(b.n>2.6)return false
  shutEye();const z=e.size,m=P.pos.clone().lerp(e.pos,.5);m.y=ground(m.x,m.z)
  const shot=land.shot={pitch:3,yaw:b.yaw*180/PI,distance:b.far*Math.sqrt(z),at:new V(m.x,m.y+.12+.2*(z-1),m.z),cut:true,keep:true,ease:.12,pull:.12,fog:[30,90]}
  short={e,t:0,shot,m,up:true,path:[],far:b.far*Math.sqrt(z)};B.add('scene','lastcut');MID.set(m.x,m.y,m.z,4.2);SUN.set(.5,.56,.5,1);K.set(0,0,0,clock);quiet(true);return true}
 // The cut, in the moment the blade goes through him. at: where. dir: the way the blade goes. how: 'head', 'split', or nothing (the point, straight through).
 // Without side() before it the lens stays where it is, and it is over sooner.
 const brief=(e,{at,dir,how,seconds}={})=>{
  if(on||short&&!short.up||!e||land.lens?.last===undefined)return false;const z=e.size,f=flat(dir||new V(Math.sin(P.yaw),0,Math.cos(P.yaw))).normalize(),r=new V(f.z,0,-f.x),n0=fx.blood.n,q=short||{e,path:[]}
  for(const o of how==='head'?[{fan:[1.75,.7],from:[.05,.0],speed:[2,6.5],n:170,wide:.7},{fan:[.5,-.2],from:[.02,-.04],speed:[2,7],n:70,wide:.8}]:how?[{fan:[1.95,1.1],from:[.45,.2],speed:[2,6.5],n:120},{fan:[.6,-.2],from:[.2,-.4],speed:[2,6],n:100}]:[{fan:[.6,-.1],from:[.08,-.02],speed:[3,9],n:170,wide:.6}])spray(at||chest(e),f,r,z,o)
  Object.assign(q,{t:0,up:false,how,s:seconds||(q.shot?LAST.kneel:LAST.brief),n0,n1:fx.blood.n});if(!q.shot)B.add('lastcut');fight.gore.quiet=!!q.shot;fx.blood.fine=q.shot?.5:1;short=q;return true}
 // Where your blade has been since it started down.
 const steel=q=>{const s=P.steelAt?.();if(!s)return;const z=P.size;q.path.push({base:s.at.clone(),tip:s.at.clone().addScaledVector(s.dir,.46*z),age:0});while(q.path.length>9)q.path.shift()}
 const shut=q=>{if(short!==q)return;short=null;brush.off();K.set(0,0,0,0);fight.still=null;fight.gore.quiet=false;fx.blood.fine=1;quiet(false);if(q.shot&&land.shot===q.shot)land.shot=null;B.remove('lastcut');if(q.shot)B.remove('scene')}
 const flash=dt=>{
  const q=short,far=q.shot;q.t+=dt
  if(q.up){K.x=smooth(q.t/LAST.grey);if(q.t>.04)far.cut=false;light(q.m,1);far.distance=q.far-.3*smooth(q.t);steel(q);if(q.t>3||P.dead)shut(q);return}
  const T=q.t-.03;if(T<0){steel(q);return}
  if(!q.on){q.on=true;const m=q.m=P.pos.clone().lerp(q.e.pos,.5);m.y=ground(m.x,m.z);MID.set(m.x,m.y,m.z,far?4.2:3.6);K.set(1,far?0:1,1,clock);if(!far)SUN.set(.5,.5,.46,1.35);if(q.how)brush.write(q.path,q.how==='head'?.42:.6);quiet(true)}
  const W=far?LAST.white*.8:0,end=W+q.s;fight.still=T<end?LAST.hang*1.4:null;if(far)light(q.m,.12);else{light(q.m,q.lit?.1:1,2.4);q.lit=true}
  if(T<W)return
  if(T<end){const u=T-W;K.y=1;K.z=far?Math.pow(Math.max(0,1-u/1.2),1.7)*.93:u<.07?1:Math.pow(Math.max(0,1-(u-.07)/.55),1.7)*.9;brush.dry(smooth((u-.4)/(q.s-.4))*1.05);if(far)far.distance=q.far-.3-.4*smooth(u/q.s);return}
  // Pale. He goes over, you take it off your sword, and the colour comes back.
  if(!q.back){q.back=true;K.y=0;K.z=1;brush.off();fight.gore.quiet=false;if(bloodless(q.e))unspill(q.n0,q.n1);sfx.still(false);if(!far)quiet(false)}
  const u=T-end,P0=far?LAST.pale:0,back=far?1.1:.5;K.z=Math.pow(Math.max(0,1-u/(far?.85:.45)),1.3);K.x=1-smooth((u-P0)/back)
  if(far&&!q.free&&u>P0+.3){q.free=true;hushMusic(false);if(land.shot===far)land.shot=null;B.remove('scene','lastcut')}
  if(u>=P0+back)shut(q)}
 // ---- only the picture ----
 // For the very last of them (finale.js). Both of you have gone through each other: white, and then the red picture, longer than any before it. ends: where a line through the two of you
 // lies on the screen. It stays there when everything else goes out.
 function*leaf(q){
  const {e,dir:f,seconds}=q,z=e.size,yaw=Math.atan2(f.x,f.z),r=new V(f.z,0,-f.x),m=P.pos.clone().lerp(e.pos,.5);m.y=ground(m.x,m.z)
  B.add('lastcut');quiet(true);K.set(1,0,1,clock);SUN.set(.5,.56,.62,1.15);fight.still=1;fight.shake=0;P.draw(true);P.guard=1;e.draw?.(true);if(e.sword)e.sword.visible=true;e.raised=P.raised=0;e.lift=0
  put(P,m.x+f.x*1.75,m.z+f.z*1.75,yaw);put(e,m.x-f.x*1.55,m.z-f.z*1.55,yaw+PI);P.school=MINE;const A=WAYS.across,mine=A.you[A.you.length-1][1],his=A.him(POSE.high).at(-1)[1]
  P.play(film([[0,mine],[60,mine]],{fade:0}));e.play(film([[0,his],[60,his]],{fade:0,grip:1}));P.from_=e.from_=null
  const b=[1,-1].map(s=>({s,n:blind(m,yaw+s*PI/2,7,yaw,[-2,.1,2])})).sort((p,q)=>p.n-q.n)[0].s,shot=q.shot=land.shot={pitch:2.5,yaw:(yaw+b*PI/2)*180/PI,distance:7.4,at:new V(m.x,m.y+.34,m.z),cut:true,keep:true,ease:.9,pull:.12,fog:[30,90]};MID.set(m.x,m.y,m.z,5.2)
  // Behind the white they come to rest.
  yield;yield;shot.cut=false;light(m,1);yield*wait(.2);const n0=fx.blood.n;for(const o of A.spray)spray(chest(e),f.clone().negate(),r,z,o)
  yield*wait(.09);fight.still=LAST.hang;yield;K.y=1;const px=v=>{const p=v.clone().project(land.camera);return [(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight]}
  let t=0;while(t<seconds){t+=yield;K.z=Math.pow(Math.max(0,1-t/2),1.7)*.93;light(m,.12);shot.distance=7.4-.6*smooth(t/seconds);q.ends=[px(P.pos.clone().setY(P.pos.y+1.12)),px(e.pos.clone().setY(e.pos.y+1.3*z))];q.line?.(q.ends,t)}
  unspill(n0,fx.blood.n)}
 const page=(e,o)=>new Promise(done=>{on={e,...o,t:0,page:done,free:true};on.it=leaf(on)})
 // ---- and when it is you ----
 // The same thing turned inside out (lens.js neg). The light goes out, and out of the black come the two of you, white, and your blood is the only colour there is.
 // You hang in his blow for a moment. Then you fall, and it stays like that until you get up (game.js wake).
 let lost=null
 const FALL={black:.15,hang:1.05,let:.5},THROWN=(o={})=>S([-.52,.02,-.08],[-.82,.36,-.3],{lean:-.4,drop:.1,turn:.34,len:.46,left:[.46,.04,.04],...o})
 const fall=e=>{
  // (Not where a mission holds the camera: there you fall in its own picture.)
  if(lost||on||!land.lens?.last||land.film?.on||land.quiet||land.tale?.on?.shot_)return
  if(short)shut(short)
  shutEye();const him=e?.pos&&there(e)&&e.pos.distanceTo(P.pos)<6.5?e:null,z=him?.size||1,f=flat(P.pos).sub(flat(e?.pos||P.pos));if(f.lengthSq()<1e-3)f.set(-Math.sin(P.yaw),0,-Math.cos(P.yaw));f.normalize()
  const r=new V(f.z,0,-f.x),m=him?P.pos.clone().lerp(him.pos,.45):P.pos.clone().addScaledVector(f,-.5);m.y=ground(m.x,m.z)
  const b=P.boat?{n:9}:flank(him||{size:1,pos:P.pos.clone().addScaledVector(f,-2)}),far=(b.far||5)*Math.sqrt(z)*(him?1:.86)
  const shot=b.n<=2.6?{pitch:2.5,yaw:b.yaw*180/PI,distance:far,at:new V(m.x,m.y+.1+.22*(z-1),m.z),cut:true,keep:true,low:true,ease:.12,pull:.12,fog:[30,90]}:null;if(shot)land.shot=shot
  lost={t:0,e:him,m,shot,far,z,sign:him&&(him.sign_||land.stare?.SIGN[him.sin_])};MID.set(m.x,m.y,m.z,4.4);SUN.set(.5,.56,.5,1);U.neg.value=1;K.set(1,0,1,clock);B.add('scene','lastcut','fell');hushMusic(true);hush();if(hud.talking)hud.done();hud.hint?.(null)
  // You were going at him, or standing. Now you are thrown back, open, and what holds your sword does not know it yet.
  for(const g of P.ghosts)g.mesh.visible=false
  fight.freeze=fight.slow=0;fight.shake=.1;P.lean=0;P.spun=undefined;P.draw(true);P.school=MINE;P.play(film([[0,READY],[.1,THROWN(),'out'],[.5,THROWN({lean:-.5,drop:.16,side:.05})],[9,THROWN({lean:-.5,drop:.16,side:.05})]],{fade:.03,grip:0}))
  spray(chest(P),f,r,1,{fan:[1.75,.2],from:[.36,-.22],speed:[2.2,8],n:210});return true}
 const up=()=>{const q=lost;if(!q)return;lost=null;if(q.signed)land.stare.mark();U.neg.value=0;K.set(0,0,0,0);fight.still=null;hushMusic(false);B.remove('scene','lastcut','fell');P.school=null;P.at_=null;P.from_=null;if(q.shot&&land.shot===q.shot)land.shot=null}
 const falling=dt=>{const q=lost;if(!P.dead)return up();q.t+=dt;const T=q.t-FALL.black;if(q.shot&&q.t>.04)q.shot.cut=false
  K.set(1,0,T<0?1:Math.pow(Math.max(0,1-T/.75),1.5),clock);light(q.m,T<.05?1:.12);if(q.shot){q.shot.distance=q.far-.45*Math.sqrt(q.z)*smooth(T/2.4);q.shot.at.y=q.m.y+.1+.22*(q.z-1)-.26*smooth((T-FALL.hang)/.9)}
  fight.still=T<0?1:T<FALL.hang?LAST.hang*1.5:.3+.7*smooth((T-FALL.hang)/FALL.let)
  // His sign stands behind him, the one he showed you before it began.
  if(q.sign&&q.shot&&!q.signed&&T>.3){q.signed=true;const x=q.e.pos.clone().project(land.camera).x-P.pos.clone().project(land.camera).x;land.stare.mark(q.sign,x>0?-1:1)}
  if(q.down)U.neg.value=1+smooth((T-FALL.hang-.35)/.7)
  if(!q.down&&T>FALL.hang){q.down=true;P.school=null;P.at_=null;P.play({...land.moves.death,fade:.3});P.t=.28}}
 // His guard breaks (duel.js): for a blink there are only the two of you, white in the black, and then the world is back.
 let wink=null
 const BLINK={hold:.09,out:.3},blink=e=>{if(on||short||lost||!land.lens?.last||land.film?.on||!e?.pos)return;const m=P.pos.clone().lerp(e.pos,.5);wink={t:0};MID.set(m.x,m.y,m.z,5.5);SUN.set(.5,.56,.5,1)}
 fight.onBroken=blink
 const winking=dt=>{if(on||short||lost){wink=null;if(!lost)U.neg.value=0;return}wink.t+=dt;const a=1-smooth((wink.t-BLINK.hold)/BLINK.out);U.neg.value=1;K.set(a,0,0,clock);if(a<=0){wink=null;U.neg.value=0;K.set(0,0,0,0)}}
 land.systems.push(dt=>{
  clock+=dt;if(K.x>0)K.w=clock
  if(wink)winking(dt)
  if(lost)try{falling(dt)}catch(x){console.error('The fall stopped:',x?.stack||x);up()}
  // Nothing glows in the red picture, and nobody speaks until it is over.
  if(red!==K.y>.5){red=K.y>.5;fx.points.visible=!red}
  {const m=!!(on&&!on.said||short&&K.y>.5||short?.up||lost);if(m!==mute){mute=m;B.toggle('wordless',m)}}
  if(short&&!on)try{flash(dt)}catch(x){console.error('The last cut stopped:',x?.stack||x);shut(short)}
  if(!on)return
  on.t+=dt;const q=on
  try{if(P.dead||!there(q.e)&&!q.fell||q.t>LAST.most||q.it.next(dt).done)finish()}catch(x){console.error('The last cut stopped:',x?.stack||x);finish()}})
 return land.lastcut={fall,arm,can:free_,side,brief,begin,page,shake,say,WAYS,LAST,brush,get on(){return on},get short(){return short},get lost(){return lost}}
}
