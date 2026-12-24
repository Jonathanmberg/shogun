// The Hungry Sword. Whoever holds it has been dead for days. Red threads grow out of the handle and up his arm, and it drags him after it.
// Beat the body and it lets go of him, goes through the air and into the next one: a foot soldier with arrows in him, then somebody who could fight.
// Then nobody is left on this field who is still whole, and it makes itself a body out of everything that has run into the ground here.
// His great attack: it lets go of him. The sword hunts you alone, from above and from the side, and he stands there with nothing in his hand.
// Cut him while it is away. Or stand in front of him when it comes down, and do not be there.
import * as THREE from 'three'
import {blows} from './enemy.js'
import {move} from './fighter.js'
import {wear,bits} from './regalia.js'
import {glyphs} from './ascii.js'
import {S,CUT,SCHOOLS,teach} from './schools.js'
import {POSE} from './stances.js'
import {special,RED,BLUE} from './heaven.js'
import {lone,byHand,melt,Rope,body,keep} from './lone.js'
import {strew} from './graves.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,Q=THREE.Quaternion,PI=Math.PI,TAU=PI*2,UP=new V(0,1,0),FORE=new V(0,0,1),rnd=(a,b)=>a+(b-a)*Math.random(),ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)},flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),{cutA,cutB}=blows
const BLOOD='#ff2414',WET='#c3170d'
export const HUNGER={cuts:4,pin:.085}   // so many cuts into the empty-handed body and it comes home; what its own point costs it (of all its health)
// ---------------- the sword, and how it holds him ----------------
const line=(l,r=.012,n=26)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l.map(p=>new V(...p))),n,r,5)
const held=(K,f)=>{
 // Black steel. What it has drunk runs along it in letters, towards the hand. One wet edge, and teeth where a sword has its back.
 const s=f.sword,now={value:0},E=new THREE.Mesh(line(Array.from({length:12},(_,i)=>{const a=i/11;return [0,(a>.95?-.009:-.027)+.012+.045*a*a,.14+a*.8]}),.0042,30),K.glow(BLOOD,1)),l=[];s.add(E);for(const b of f.blades)b.visible=false
 const drunk=glyphs(new THREE.MeshBasicMaterial({color:'#ff3a20',side:THREE.DoubleSide}),{cell:[.019,.027],exact:true,gap:.3,uniforms:{...f.fx,now},fragmentHead:'uniform float now;',fragment:'float r_=fract(vSheet.x*1.7+now*1.25+hash(vec2(floor(vSheet.y/.027),3.))*.45);outgoingLight*=.13+1.75*r_*r_*r_;'}),plate=(w,turn)=>{const g=new THREE.PlaneGeometry(1,w,16,1).rotateY(-PI/2),q=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<q.count;i++){const a=q.getZ(i)+.5,y=q.getY(i)*(a>.95?.3:1);uv.setXY(i,a*.8,y+.05);q.setXYZ(i,turn?y:0,(turn?0:y)+.012+.045*a*a,.14+a*.8)}return new THREE.Mesh(g,drunk)}
 s.add(plate(.054),plate(.03,true))
 for(let i=0;i<13;i++){const a=(i+.5)/13;l.push(new THREE.ConeGeometry(.011,.042,4).rotateX(-.5).translate(0,.05+.045*a*a,.17+a*.72))}s.add(new THREE.Mesh(melt(l),K.mat('#d8ccb8',{gap:.6})))
 // Threads round the arm, over the chest to where his heart was, and up into his neck.
 const T=K.glow('#e6200f',.8),V_=f.veins=[],coil=(L,r,n,p)=>line(Array.from({length:18},(_,i)=>{const u=i/17,a=p+u*n*TAU;return [-u*L,Math.sin(a)*r,Math.cos(a)*r]}),.0105,36)
 for(const p of [0,3.1]){V_.push(K.put('forearmR',coil(.27,.064,1.3,p),T,[0,0,0]),K.put('upper_armR',coil(.28,.088,.9,p+1),T,[0,0,0]))}
 for(const l of [[[-.21,.14,.03],[-.15,.12,.165],[-.06,.05,.212],[.04,-.05,.21]],[[-.21,.1,.09],[-.17,0,.175],[-.09,-.1,.2],[-.03,-.23,.185]],[[-.19,.17,.05],[-.1,.23,.1],[-.055,.3,.1],[-.03,.4,.105]],[[-.21,.13,-.06],[-.15,.06,-.175],[-.02,0,-.2],[.1,-.12,-.18]],[[-.2,.16,-.04],[-.12,.23,-.1],[-.04,.31,-.09],[.02,.38,-.06]]])V_.push(K.put('spine003',line(l),T,[0,0,0]))
 const c=new THREE.Color('#e6200f');let t=0;return (dt,fx)=>{t+=dt;now.value+=dt*(1+(f.fed_||0)*2.6);f.fed_=Math.max(0,(f.fed_||0)-dt*.7);T.color.copy(c).multiplyScalar(.36+.62*Math.pow(.5+.5*Math.sin(t*4.4),3));if(Math.random()<dt*7&&!f.hid){const q=f.steelAt?.();if(q)fx.burst(q.at,{count:1,color:BLOOD,speed:.2,up:0,fall:6,life:.7,size:.09})}}}
const arrow=()=>{const l=[new THREE.CylinderGeometry(.009,.009,.58,5).rotateX(PI/2).translate(0,0,-.29)];for(const a of [0,PI/2])l.push(new THREE.BoxGeometry(.058,.005,.13).rotateZ(a).translate(0,0,-.53));return melt(l)}
wear['set:Hungry1']=(K,f)=>{
 const beat=held(K,f),A=arrow(),m=K.mat('#a89a78',{gap:.42});f.sheath.visible=false
 for(const [x,y,z,rx,ry] of [[.09,.1,-.14,.35,-.25],[-.05,.02,-.16,.1,.2],[.14,-.1,-.13,-.12,-.5],[-.13,.16,-.12,.5,.45]])K.put('spine003',A,m,[x,y,z],[rx,ry,0]);K.put('spine003',A,m,[.07,.03,.15],[-.25,PI+.35,0]);K.put('upper_armL',A,m,[.12,.04,-.02],[.6,-.3,0])
 K.cuirass('#3b3324','#8b5a2c',1.03,1.05);f.haunt=(dt,fx)=>beat(dt,fx)}
wear['set:Hungry2']=(K,f)=>{
 const beat=held(K,f),C='#1e2a36',L='#7f97ab';f.sheath.visible=false
 K.cuirass(C,L,1.12,1.14);K.tassets(C,L,{n:7,len:.4});K.rows('upper_armL',[.1,.11,0],5,.27,.1,C,L,{curve:.75,r:[0,PI/2,0],step:.083,out:.022,board:{s:1,stand:true}});K.greaves(C,L);K.kabuto(C,L,'#c9b06a')
 // One horn. The other one lies here somewhere. And the spear that did it.
 K.put(0,bits.horn(.5,.05,.7),K.glow('#b89c50',.5),[.07,.05,.13],[0,.2,-.5],f.hat);K.menpo('#171c22','#2b0b08')
 const pole=new THREE.CylinderGeometry(.021,.021,1.1,7).rotateX(PI/2);K.put('spine003',pole,K.mat('#8a6d44',{gap:.45}),[.07,-.06,.12],[.3,.16,0]);K.put('spine003',new THREE.ConeGeometry(.04,.2,5).rotateX(-PI/2),K.mat('#aeb9bf',{gap:.5}),[-.03,.13,-.5],[.3,.16,0]);f.haunt=(dt,fx)=>beat(dt,fx)}
wear['set:Blood']=(K,f)=>{
 const beat=held(K,f),u={now:{value:0}};for(const c of [f.hat,f.sheath,f.robe.mesh,...f.sleeves.map(s=>s.mesh),f.scarf.mesh,...f.coats])c.visible=false
 // Letters that run down him and never arrive.
 const flesh=glyphs(new THREE.MeshBasicMaterial({color:'#ff2a18'}),{cell:[.0225,.0375],space:'rest',exact:true,gap:.24,uniforms:{...f.fx,...u},fragmentHead:'uniform float now;',fragment:'{float c_=hash(vec2(id.x,7.)),r_=fract(vRest.y*1.15+now*(.5+.5*c_)+c_*5.);if(hash(id+floor(now*3.+c_*9.))<.13)discard;outgoingLight*=.2+1.5*r_*r_*r_;}'})
 for(const k of f.skins)k.material=flesh
 // It hangs off him in threads instead of clothes.
 for(const s of [1,-1]){const a='forearm'+(s>0?'L':'R');for(const [x,l] of [[.05,.34],[.13,.46],[.2,.3]])K.strip(a,[s*x,-.03,0],.05,l,WET,{flare:.5,lit:true,rows:8,gap:.5,a:s*PI/2});for(const [z,l] of [[-.03,.5],[.05,.4]])K.strip('upper_arm'+(s>0?'L':'R'),[s*.12,-.05,z],.06,l,WET,{flare:.5,lit:true,rows:9,gap:.5,a:s*PI/2})}
 for(const [x,l] of [[-.18,.95],[-.09,1.15],[0,1.05],[.09,1.2],[.18,.9]])K.strip('spine003',[x,.12,-.13],.085,l,WET,{flare:.6,lit:true,rows:12,gap:.5});for(let i=0;i<9;i++){const a=i/9*TAU+.3;K.strip('hips',[Math.sin(a)*.16,.04,Math.cos(a)*.13],.085,.62+.2*Math.sin(i*2.7),WET,{flare:.5,lit:true,rows:10,gap:.5,a:-a})}
 // No eyes. It never needed any. Only what it eats with.
 const up=[],low=[];for(let i=-5;i<=5;i++){const a=i*.17,b=.024*Math.abs(i)/5;up.push(new THREE.ConeGeometry(.0115,.04,4).rotateX(PI).translate(Math.sin(a)*.128,.088+b,Math.cos(a)*.128-.002));low.push(new THREE.ConeGeometry(.0105,.036,4).translate(Math.sin(a+.08)*.126,.034+b*1.4,Math.cos(a+.08)*.126-.002))}
 const W=K.glow('#fff0dc',.75);K.put('head',melt(up),W,[0,0,0]);K.put('head',melt(low),W,[0,0,0]);K.put('head',new THREE.SphereGeometry(.123,14,6,-1,2,1.35,.42),K.glow('#160202',1),[0,.095,0])
 f.haunt=(dt,fx,time)=>{beat(dt,fx);u.now.value+=dt;if(Math.random()<dt*22&&!f.hid&&f.pos)fx.burst(f.pos.clone().add(new V(rnd(-.3,.3),rnd(.3,1.4),rnd(-.25,.25))),{count:1,color:BLOOD,speed:.2,up:0,fall:5,life:.6,size:.1})}}
// ---------------- how it carries him ----------------
const DOWN=[.31,-.87,0],hang=(o)=>({left:DOWN,len:.2,wide:.14,...o})
Object.assign(POSE,{
 hungryside:S([-.32,-.1,.52],[-.05,.14,1],hang({drop:.05,turn:.22,lean:-.05,side:.08})),
 hungrytail:S([-.6,-.34,-.28],[-.7,-.1,-.8],hang({drop:.1,turn:-.7,lean:.24,lead:'L',len:.36})),
 hungryhigh:S([-.12,.55,.07],[-.05,1,-.12],hang({drop:-.05,turn:-.12,lean:-.04,len:.07,wide:.08})),
 hungrypoint:S([-.2,-.12,.7],[0,.02,1],hang({drop:.1,turn:.34,lean:.3,left:[.36,-.72,-.3],len:.5})),
 hungryclash:S([-.28,-.3,.42],[-.1,.5,.85],hang({drop:.06,turn:.1,lean:-.02,len:.32,wide:.18})),
 hungrytalk:S([-.34,-.86,.12],[0,-.97,.24],{drop:.04,lean:.36,len:.08,wide:.1,left:[.27,-.9,.2]}),
 hungrywake:S([-.36,-.04,.4],[.06,1,.16],hang({drop:.02,turn:.1,lean:.12,side:.12,len:.16})),
 hungryempty:S([-.29,-.9,.2],[0,-1,.1],{drop:.07,lean:.5,len:.1,wide:.11,left:[.27,-.9,.22]})})
const DRAG=S([-.1,.02,.76],[0,.02,1],{drop:.24,turn:.5,lean:1.02,left:[.36,-.42,-.6],feet:[[.13,-.95],[-.1,-.78]],up:[.14,.2]}),O=(k,o)=>()=>CUT[k]({left:[.42,-.74,-.2],wide:.2,...o})
SCHOOLS.Hungry={clash:'hungryclash',high:'hungryhigh',side:'hungryside',tail:'hungrytail',point:'hungrypoint',one:true,away:'slide',
 a:[O('whirl',{left:[.62,-.3,.05]}),O('flat'),O('kesa')],b:[O('whirlL',{left:[.6,-.3,.1]}),O('back'),O('flatL')],over:[()=>{const [a,b,c]=CUT.cleave({left:[.4,-.7,-.3]});return [{...a,hand:[-.1,.56,.02],dir:[0,.92,-.38],left:DOWN},b,c]}],thrust:[O('reach')],charge:[()=>[POSE.hungrytail,DRAG,{...DRAG,lean:.7,drop:.2,hand:[.1,-.2,.7]}]],
 // It goes, and stops, and goes, and he comes after it.
 walk:(e,dt,k)=>({dir:k.round(e.side*.7).addScaledVector(k.to,(k.far-4)*.8),speed:.35+2.9*Math.pow(Math.max(0,Math.sin(k.t*3.6)),2)}),sway:[.15,.9]}
// His head is nobody's business any more.
const limp=(f,land)=>{const form=f.form;let t=rnd(0,9),seen=0;f.form=(dt,up,mv)=>{
 // The first time you stand in front of him nothing moves but the sword.
 if(land?.stare.on&&f.stand_==='hungrytalk'){seen+=dt;if(seen>.75)f.stand_='hungrywake'}
 form?.(dt,up,mv);if(f.dead!==undefined||f.rank.look_===3)return;t+=dt;const k=f.whole_?.25:1,q=new Q().setFromAxisAngle(UP,f.yaw+(f.spin||0));f.tip('head',(.34+.07*Math.sin(t*2.3))*k);f.bank('head',(.46+.09*Math.sin(t*1.7))*k,q)}}
const LOOK=[{robe:'#75684c',body:'#69755c',accent:'#7c2a22',hat:'#9a8a5f',rim:'#857647',steel:'#51191a',trail:BLOOD,set:'Hungry1',weapon:'katana',size:1},
 {robe:'#2c3846',body:'#4f5a4c',accent:'#7c2a22',hat:'#1e2a36',rim:'#7f97ab',steel:'#6a1c1b',trail:BLOOD,set:'Hungry2',weapon:'katana',size:1},
 {robe:'#a5140c',body:'#a5140c',accent:'#a5140c',hat:'#a5140c',rim:'#a5140c',steel:'#92201b',trail:BLOOD,set:'Blood',weapon:'katana',size:1}]
const lies=move([[900,'LayToIdle',0,.001]],{stay:true,grip:0,fade:0}),drops=move([[1.1,'Death01',0,2.38],[900,'Death01',2.38,2.39]],{stay:true,grip:0,fade:.12}),wakes=move([[1.3,'LayToIdle',0,1.53]],{grip:0,fade:.01})
// ---------------- the sword alone ----------------
class Flies{
 constructor(e,fight,land){
  Object.assign(this,{e,fight,P:fight.player,land,p:new V(),d:new V(0,0,1),on:false,st:null,thread:false,mark:{pos:new V(),size:1},last:new V()})
  this.rope=new Rope(18,1,{geo:new THREE.CylinderGeometry(.0125,.0125,.1,5),mat:glyphs(new THREE.MeshBasicMaterial({color:BLOOD}),{cell:[.02,.034],exact:true,gap:1}),drag:.96,fall:2.6});this.rope.m.visible=this.rope.m.castShadow=false;land.scene.add(this.rope.m);this.make()}
 make(from=this.e.sword){this.g?.removeFromParent();this.g=from.clone();this.g.traverse(o=>{o.matrixAutoUpdate=true;o.castShadow=false});this.g.visible=this.on;this.land.scene.add(this.g)}
 H(x,z){return this.land.world.height(x,z)}
 leave(){if(this.on)return;const s=this.e.sword;s.updateWorldMatrix(true,false);s.getWorldPosition(this.p);this.d.copy(FORE).applyQuaternion(s.getWorldQuaternion(new Q()));this.on=this.thread=this.rope.first=true;this.last.copy(this.p);this.e.trail.list.length=0}
 back(){this.on=this.thread=false;this.st=null;this.e.trail.list.length=0}
 to(p,k,dt){this.p.lerp(p,1-Math.exp(-dt*k))}
 aim(d,k,dt){this.d.lerp(d,1-Math.exp(-dt*k));if(this.d.lengthSq()<1e-4)this.d.copy(UP);this.d.normalize()}
 hand(o=new V()){return this.e.bone.handR.getWorldPosition(o)}
 // Home to his hand, however far it has got.
 home(T=.3){let t=0;const from=this.p.clone();this.st=dt=>{t+=dt;const u=Math.min(1,t/T),h=this.hand();this.p.lerpVectors(from,h,u*u);this.p.y+=.5*Math.sin(PI*u);this.aim(new V(Math.sin(this.e.yaw),.6,Math.cos(this.e.yaw)).normalize(),12,dt);if(u>=1){sfx.play('sword_draw',{at:this.e,volume:.3,rate:1.5});this.back()}}}
 // A blow it makes without him: out of his hand and through you, and back along the thread.
 stab(b){this.leave();const {e,P}=this,from=this.p.clone(),d=new V();let t=0,met=false,out=null;sfx.play('knife',{at:e,volume:.7,rate:.7})
  this.st=dt=>{const l=e.move===b?b.contact-e.t:0,at=P.pos.clone().setY(P.pos.y+1.2)
   if(l>0&&!out){d.copy(at).sub(from).normalize();const u=1-l/.27;this.p.lerpVectors(from,at.addScaledVector(d,-.85),u*u*(1.5-.5*u));this.aim(d,30,dt)}
   else{if(!out)out=this.p.clone();t+=dt;if(this.met){this.met=false;met=true}
    if(met){this.p.lerpVectors(out,this.hand(),Math.min(1,t/.5));this.p.y+=1.7*Math.sin(PI*Math.min(1,t/.5));this.d.applyAxisAngle(new V(d.z,0,-d.x).normalize(),-dt*21);if(t>.5)this.back()}
    else if(t<.16)this.p.addScaledVector(d,dt*11);else if(t<.2)this.d.copy(d);else this.home(.26)}}}
 update(dt){
  if(!dt)return;const {e,rope}=this;this.st?.(dt);if(!e.hid&&e.sword)e.sword.visible=!this.on&&e.drawn&&!this.rests;this.g.visible=this.on
  if(this.on){this.g.position.copy(this.p);this.g.quaternion.setFromUnitVectors(FORE,this.d);if(this.p.distanceTo(this.last)>dt*3.5&&!this.stuck)e.trail.add(this.p.clone().addScaledVector(this.d,.35),this.p.clone().addScaledVector(this.d,.95));this.last.copy(this.p);this.g.updateMatrixWorld(true)}
  const show=this.on&&this.thread;rope.m.visible=show;if(show){const a=this.hand(this.a||=new V()),b=(this.b||=new V()).copy(this.p).addScaledVector(this.d,-.15);rope.len=Math.max(.7,a.distanceTo(b)*1.12);rope.update(dt,a,b,(x,z)=>this.H(x,z))}}
 dispose(){this.rope.dispose();this.g.removeFromParent()}
}
// ---------------- his blows ----------------
const fling=w=>{const a=S([-.5,-.02,-.36],[-.1,.1,1],hang({turn:-.95,lean:-.06,lead:'L',left:[.36,-.66,.24],len:.42,drop:.09})),b=S([-.14,-.08,.8],[0,0,1],{turn:.6,lean:.4,left:[.3,-.72,-.42],len:.6,drop:.17});return [[0,POSE.hungryside],[w*.5,a,'io'],[w-.28,{...a,lean:-.12}],[w-.14,b,'in'],[w+.26,{...b,lean:.46}],[w+.6,POSE.hungryside]]}
const stab=(w=.95,o)=>byHand(cutB(w,{reach:13,still:true,weak:.75,hungry:'stab',...o}),fling(w)),
 drag=(w=.9,o)=>special.charge(w,{run:9,big:true,stick:1.1,...o}),
 yank=(low=.42,air=.72)=>special.leap({low,air,up:4.4,reach:2.7,stick:1.15}),
 // Under the ground: only the blade shows.
 fin=(w=1.5,o)=>{const a=S([-.36,-.86,.34],[-.2,-.3,.9],hang({drop:.3,lean:.56,lead:'L',len:.4})),[,b,c]=CUT.rise({left:[.46,-.6,-.2],wide:.22});return byHand(cutA(w,{reach:2.7,still:true,red:true,big:true,hungry:'fin',stick:1.1,...o}),[[0,POSE.hungryside],[.26,a,'in'],[w-.2,a],[w,b,'in'],[w+.13,c,'out'],[w+.5,c],[w+.8,POSE.hungryside]])}
// ---------------- his great attack ----------------
const hunt=h=>k=>{const {e,P,fx,fight}=k,my=h.hunt={free:false,cuts:0,done:false},F=()=>h.fly
 // Straight above you, point down. It lets itself fall.
 function*over(T){const f=F(),at=P.pos.clone(),A=e.pos.clone();let t=0,down=false
  k.shoot({p:at,red:true,big:true,life:T+.5,who:f.mark,when:()=>{const l=T-t;return my.done?9:l<.24&&flat(at,P.pos)>1.35?9:l},draw:dt=>{t+=dt;if(t<T-.27)at.lerp(P.pos,1-Math.exp(-dt*10))}})
  const top=new V();f.st=dt=>{const y=k.H(at.x,at.z),l=T-t;f.mark.pos.set(at.x,y+.25,at.z);if(l>.17){top.set(at.x,y+4.6+.5*Math.sin(t*5),at.z);f.to(top,7,dt);f.aim(new V(.05*Math.sin(t*31),-1,.05*Math.cos(t*27)),9,dt);if(Math.random()<dt*40)fx.burst(f.p.clone().addScaledVector(f.d,.9),{count:1,color:RED,speed:.1,up:0,fall:9,life:.6,size:.1})}
   else{const u=Math.min(1,1-Math.max(0,l)/.17);f.p.set(at.x,y+4.6-(4.6-.74)*u*u,at.z);f.d.set(0,-1,0)
    if(u>=1&&!down){down=true;f.stuck=true;sfx.play('slam',{at:{pos:at},volume:.8,rate:1.1});sfx.play('stab_in',{at:{pos:at},volume:.6});fx.puff(at,BLOOD,1.8,30);fight.shake=Math.max(fight.shake,.2)
     // Right through whoever stands there. It does not care whose body it is.
     if(flat(at,e.pos)<1.9&&!my.done){my.done=my.pinned=true;at.copy(e.pos);f.p.set(at.x,y+1.5,at.z);e.struck(e.max*HUNGER.pin*2,P.pos,{pierce:true});fx.burst(k.chest(e),{count:120,color:'#ff4a38',speed:7,up:1.8,fall:3,life:.9,size:.12});sfx.play('cut_deep',{at:e,volume:1});fight.freeze=Math.max(fight.freeze,.15);fight.slow=Math.max(fight.slow,.3)}}}}
  while(t<T+.3&&!my.pinned&&!(my.done&&!down))yield;if(my.pinned)yield*k.wait(.5);f.stuck=false}
 // Round you once, and then across.
 function*side(T){const f=F(),a0=Math.atan2(f.p.x-P.pos.x,f.p.z-P.pos.z),s=Math.random()<.5?1:-1,v=new V(1,0,0);let t=0,go=null,met=false
  k.shoot({p:f.p,v,life:T+.2,k:.9,who:f.mark,when:()=>my.done?9:T-t,draw:dt=>{t+=dt},met:()=>{met=true}})
  f.st=dt=>{const l=T-t,y=P.pos.y;f.mark.pos.copy(f.p).setY(f.p.y-1.15)
   if(l>.24){const a=a0+s*t*3.3,r=3.7;f.to(new V(P.pos.x+Math.sin(a)*r,y+1.35+.2*Math.sin(t*4),P.pos.z+Math.cos(a)*r),9,dt);f.aim(new V(P.pos.x-f.p.x,0,P.pos.z-f.p.z).normalize(),l<.5?14:5,dt);v.copy(f.d).setY(0)}
   else if(!met){go||=f.p.clone();const at=P.pos.clone().setY(y+1.2),d=at.clone().sub(go).setY(0).normalize();if(l>0){v.copy(d);f.d.copy(d);f.p.lerpVectors(go,at.addScaledVector(d,-.8),1-l/.24)}else f.p.addScaledVector(f.d,dt*13*Math.max(0,1+l*2.4))}
   else{f.p.addScaledVector(v,-dt*5).addScaledVector(UP,dt*3.4*Math.max(0,1+l*2));f.d.applyAxisAngle(new V(v.z,0,-v.x),-dt*24)}}
  while(t<T+.12&&!my.done)yield;yield*k.wait(met?.5:.16)}
 return {*run(n){
   const f=F();my.done=my.pinned=false;my.cuts=0;yield*k.come(6.5);yield*k.room(4);k.light(.5,.45);h.land.trial('Cut him while his sword is gone','Or let it come down where he stands.')
   k.act([[0,POSE.hungryside],[.3,POSE.hungryhigh,'io'],[.6,{...POSE.hungryhigh,drop:-.09}],[.82,POSE.hungryempty,'in'],[90,POSE.hungryempty]],{grip:0});yield*k.wait(.6)
   f.leave();my.free=true;sfx.play('stab_out',{at:e,volume:.8});sfx.play('rift_hum',{at:e,volume:.35,rate:1.4});fx.burst(f.p,{count:40,color:BLOOD,speed:4,up:1,fall:4,life:.7,size:.11});const up=e.pos.clone().setY(e.pos.y+3.2);f.st=dt=>{f.to(up,6,dt);f.d.applyAxisAngle(UP,dt*15)};yield*k.wait(.3)
   const T=[1.32,1.18,1.05][n-1];for(const red of [[0,1],[0,1,1],[1,0,0,1]][n-1]){if(my.done)break;yield*(red?over(T):side(T*.95))}
   my.free=false;f.home(my.done?.34:.26);yield*k.wait(my.done?.36:.28);h.land.trial(null)
   if(my.done){fight.effects.burst(k.chest(e),{count:50,color:BLOOD,speed:5,up:1,fall:3,life:.7,size:.11});return}
   k.act([[0,POSE.hungryempty],[.22,POSE.hungryhigh,'in'],[.5,POSE.hungryside,'io'],[.6,POSE.hungryside]],{grip:0});yield*k.wait(.42)},
  clear(){my.free=false;h.land.trial(null);const f=F();if(f){f.stuck=false;if(f.on&&!h.changing)f.home(.24)}},gone(){h.hunt=null}}}
// ---------------- the field ----------------
function ground(c,h){
 const {land,P,fight}=h,b=c.b,R=h.d.r-1,H=(x,z)=>land.world.height(x,z),r=k=>{const n=Math.sin(k*61.7+c.X*.8)*43758.5453;return n-Math.floor(n)},CLOTH=['#6b5a41','#4b5560','#5d2f29','#56604f','#7a6b4d','#3f474f']
 // Nobody here was killed by the enemy.
 const dead=h.dead=[];for(let i=0;i<24;i++){const a=i*2.399+.4,q=3.6+(R+2.2)*Math.sqrt((i+1)/25)*.86,x=c.X+Math.sin(a)*q,z=c.Z+Math.cos(a)*q;dead.push({x,y:H(x,z),z,yaw:r(i)*TAU,k:Math.floor(r(i+40)*4),s:.95+.12*r(i+60),color:CLOTH[i%CLOTH.length]})}
 const made=strew(land.scene,dead)
 for(let i=0;i<30;i++){const a=r(i+100)*TAU,q=2.5+(R+1)*Math.sqrt(r(i+130)),x=Math.sin(a)*q,z=Math.cos(a)*q,kind=i%5;c.at(x,z,a)
  if(kind===0){b.add(new THREE.CylinderGeometry(.02,.022,2.1+r(i),6),'#7a6240',0,1,0,[.3*(r(i)-.5),0,.5*(r(i+9)-.5)]);b.add(new THREE.ConeGeometry(.04,.24,5),'#aab4b9',.2*(r(i)-.5),2.15+.5*r(i),0,[0,0,0])}
  else if(kind===1){b.box(0,.42,0,.012,.86,.036,'#9aa6ac',[.24*(r(i)-.5),r(i)*3,.3*(r(i+5)-.5)]);b.box(0,.9,0,.02,.22,.03,'#3a2a22',[.24*(r(i)-.5),r(i)*3,.3*(r(i+5)-.5)])}
  else for(let j=0;j<3;j++)b.add(new THREE.CylinderGeometry(.009,.009,.62,4),'#b7a67c',.5*(r(i*3+j)-.5),.24,.5*(r(i*5+j)-.5),[.7*(r(i+j)-.5),0,.7*(r(i*2+j)-.5)])}
 for(const [a,q,col] of [[.5,R+.6,'#5a2320'],[2.2,R+.9,'#38434d'],[3.9,R+.4,'#5a2320'],[5.2,R+1,'#38434d']])c.at(Math.sin(a)*q,Math.cos(a)*q,a+2.4).banner(col,2.9)
 c.at(-R*.72,R*.5,.7).cart();c.at(R*.82,-R*.4,2.1).crates(2);b.lamp?.(0,1.2,0,'#ff9a50')
 // You were here before. It still is.
 if(!h.open&&h.land.hidden?.beaten('sword')){c.at(1.2,-.8,.3);b.box(0,.44,0,.012,.8,.05,'#6d1a14',[.05,.3,.08]);b.box(0,.86,0,.09,.012,.09,'#8a6a3a',[.05,.3,.08]);b.box(0,.98,0,.026,.2,.026,'#2a1c18',[.05,.3,.08])}
 // The bodies it has worn, and the ones it is going to. (The third is only there so that nothing has to be made in the middle of a fight.)
 h.bodies=[];const pair=()=>{if(h.bodies.length)return;for(const l of LOOK){const g=body(fight,l,'Hungry');g.rank.look_=LOOK.indexOf(l)+1;g.draw(false);for(const m of g.veins)m.visible=false;h.bodies.push(g)}const g=h.bodies[1],q=[[5.4,-3.2],[-5.2,-3.6],[3.2,-5.6],[-3,5.4]].map(([x,z])=>[c.X+x,c.Z+z]).find(([x,z])=>land.world.open(x,z))||[c.X+5,c.Z-3];g.at(q[0],q[1],1.1);g.hide(false);g.play(lies);h.shown.set(g,{t:0})}
 h.shown=new Map()
 h.gone=()=>{h.fly?.dispose();h.fly=null;for(const g of h.bodies)g.remove();h.bodies.length=0;h.shown.clear();for(const m of made){land.scene.remove(m);m.dispose()}land.trial(null)}
 h.tick=(dt,time)=>{const e=h.e,on=e&&fight.enemies.includes(e)
  if(on&&!h.fly){pair();h.fly=new Flies(e,fight,land)}else if(on&&h.fly.e!==e){h.fly.dispose();for(const g of h.bodies)g.remove();h.bodies.length=0;h.shown.clear();pair();h.fly=new Flies(e,fight,land)}else if(!on&&h.fly&&!h.fly.rests&&!fight.enemies.includes(h.fly.e)){h.fly.dispose();h.fly=null}
  // Whoever lies still does not have to be worked out any more.
  for(const [g,q] of h.shown){if(q.t>3.2)continue;q.t+=dt;g.fx.gone.value=0;g.tick(dt);g.animate(dt,land.world.wind,time)}
  h.fly?.update(dt)}
}
export const hungry={id:'sword',name:'The Hungry Sword',sign:'餓',land:'war',r:13,points:5,from:5,task:'Find the hungry sword',why:'In the Killing Fields, where nobody buried them.',keep:'sword',
 letter:{title:'A list of names, all crossed out',to:'To the quartermaster',text:'I found one good sword on the field and gave it to my brother.\n\nHe killed nine of theirs. Then he killed eleven of ours. He had been dead since noon.\n\nDo not pick it up. And when he falls, look who gets up.'},
 guard:'hungryclash',pose:'hungrytalk',way:'cleave',build:ground,
 make:h=>{const n=h.level(),e=h.fight.spawn({name:'The Hungry Sword',hp:60+5.4*n,rest:[.38,.78],pace:3,boss:true,skilled:true,armored:true,elite:true,look:LOOK[0],patterns:[[cutA(.5)]]},h.c.X,h.c.Z,{aware:false,danger:0,yaw:0});e.home=new V(h.c.X,e.pos.y,h.c.Z);teach(e,'Hungry');e.kuso_=e.planted_=true;return e},
 made:(e,h)=>{limp(e,h.land);h.left=null;e.woken_=c=>{h.left=c;return !h.fly?.rests}},
 begin:(e,h)=>{const n=h.level(),{fight,P,land}=h,fx=fight.effects,W=land.world,k=1-.012*n;let last=-1,film=null
  const L=[()=>[stab(.95*k,{next:.3}),...drag(.85*k)],()=>[cutA(.64*k,{next:.16}),cutB(.5*k,{next:.16}),cutA(.48*k)],()=>yank(),()=>[cutB(.52*k,{next:.18}),stab(.6*k)],()=>[cutA(.52*k,{next:.18}),cutB(.46*k,{next:.3}),...yank(.3,.66)],()=>[stab(.9*k,{next:.34}),stab(.56*k,{next:.32}),...drag(.8*k)],()=>[fin(1.5*k,{next:.34,stick:0}),cutB(.5*k)],()=>[fin(1.35*k,{next:.3,stick:0}),fin(1.15*k)]],SET=[[0,1,2,3],[0,1,4,5,2],[6,7,1,5,3]]
  e.arts_=L
  lone(e,fight,{school:'Hungry',n,hard:.42+.05*n,haste:1.1+.015*n,strings:[2,4],tired:.76,hold:[.38,.85],great:hunt(h),first:[9,11],gap:[21,27],hurt:[1,1.45],bite:.55,
   choose:()=>{const far=flat(e.pos,P.pos)>4.6,s=SET[(e.phase_||1)-1];let i;do i=s[Math.floor(Math.random()*s.length)];while(i===last||far&&(i===1||i===3||i===4));last=i;e.begin(L[i]());return true},
   onPhase:ph=>{h.changing=true;film=change(ph)}})
  // ---- from one body into the next ----
  const wait=function*(t,each){while(t>0){const dt=yield;t-=dt;each?.(dt)}},drops_=(at,n,o)=>fx.burst(at,{count:n,color:BLOOD,speed:4.5,up:1.4,fall:4,life:.9,size:.12,...o})
  function*change(ph){
   const F=h.fly,old=h.bodies[ph-2],next=h.bodies[ph-1];e.pattern=null;e.stop(.05);if(F.on)F.back();F.leave();F.thread=false
   // It has no more use for him.
   old.at(e.pos.x,e.pos.z,e.yaw);old.hide(false);old.play(drops);h.shown.set(old,{t:0});drops_(fight.chest(e),60);sfx.play('stab_out',{at:e,volume:.8});sfx.play('body_fall',{at:old,volume:.8,delay:.75});e.hide(true);fight.slow=Math.max(fight.slow,.35)
   const top=e.pos.clone().setY(e.pos.y+3);F.st=dt=>{F.to(top,5.5,dt);F.d.applyAxisAngle(UP,dt*17);F.aim(new V(F.d.x,.5,F.d.z).normalize(),4,dt)};yield*wait(.55)
   if(ph===2){
    const a=F.p.clone(),at=next.pos.clone().setY(next.pos.y+.2);let t=0;sfx.play('swing_heavy',{at:e,volume:.7,rate:1.3});F.st=dt=>{t+=dt;const u=Math.min(1,t/.46),v=u*u;F.p.lerpVectors(a,at,v);F.p.y+=.72*v+1.3*Math.sin(PI*v);F.aim(at.clone().sub(F.p).normalize(),20,dt)};yield*wait(.46)
    F.st=null;F.d.set(.12,-1,.1).normalize();drops_(at,90);fx.pool(at.x,next.pos.y,at.z,1.1);sfx.play('stab_in',{at:next,volume:1});fight.shake=Math.max(fight.shake,.14);let q=0;next.bent=r=>{r.position.y+=.09*Math.abs(Math.sin(q*24))*Math.max(0,1-q/.55);r.rotation.z=.05*Math.sin(q*40)*Math.max(0,1-q/.55)};h.shown.set(next,{t:0});yield*wait(.6,dt=>{q+=dt});delete next.bent
    const {x,z}=next.pos,yaw=next.yaw;h.shown.delete(next);next.hide(true);e.redress(LOOK[1]);e.at(x,z,yaw);e.hide(false);F.back();F.make();sfx.play('stab_out',{at:e,volume:.5});e.play(wakes);let s=0
    // By the arm, like something out of the water.
    e.after=()=>{const w=Math.sin(PI*Math.min(1,s/1.25))**.5,b=e.bone.upper_armR.getWorldPosition(new V());e.arm('R',e.bone.handR.getWorldPosition(new V()).lerp(b.add(new V(0,.56,0)),w),new V(0,0,1))}
    yield*wait(1.28,dt=>{s+=dt;const g=Math.atan2(P.pos.x-e.pos.x,P.pos.z-e.pos.z);if(s>.5)e.goal=g;e.lift=0});e.after=null}
   else{
    // Nobody left. Up, and straight down into the ground in front of you.
    const a0=Math.atan2(e.pos.x-P.pos.x,e.pos.z-P.pos.z);let s=null;for(const o of [0,.5,-.5,1,-1,1.7,-1.7,2.6])if(!s){const x=P.pos.x+Math.sin(a0+o)*4.2,z=P.pos.z+Math.cos(a0+o)*4.2;if(W.open(x,z)&&(!e.arena||Math.hypot(x-e.arena.x,z-e.arena.z)<e.arena.r-.3))s=new V(x,W.height(x,z),z)}s||=e.pos.clone()
    let t=0;F.st=dt=>{t+=dt;if(t<.5){F.to(new V(s.x,s.y+4.4,s.z),8,dt);F.aim(new V(0,-1,.01),10,dt)}else{const u=Math.min(1,(t-.5)/.16);F.d.set(0,-1,0);F.p.set(s.x,s.y+4.4-3.66*u*u,s.z)}};yield*wait(.66);F.st=null;F.stuck=true;sfx.play('slam',{at:{pos:s},volume:.9});sfx.play('stab_in',{at:{pos:s},volume:.7});drops_(s,50,{up:3});fx.puff(s,BLOOD,3,44);fight.shake=Math.max(fight.shake,.24)
    // Everything that ran into this field comes out of it again.
    const from=[old,...(h.shown.keys())].map(g=>g.pos).concat(h.dead);let m=0;sfx.play('soot_hum',{at:{pos:s},volume:.8,rate:.7});yield*wait(1.25,dt=>{m+=dt*95;while(m>1){m--;const p=from[Math.floor(Math.random()*from.length)],u=Math.random(),q=new V(p.x+(s.x-p.x)*u,0,p.z+(s.z-p.z)*u);q.y=W.height(q.x,q.z)+.06;const d=new V(s.x-q.x,.02,s.z-q.z);fx.burst(q,{count:1,color:Math.random()<.4?BLOOD:WET,speed:.15,dir:d.multiplyScalar(11),up:0,fall:0,life:.42,size:.14})}})
    const yaw=Math.atan2(P.pos.x-s.x,P.pos.z-s.z),l=new V(Math.cos(yaw),0,-Math.sin(yaw));e.redress(LOOK[2]);e.rank.look_=3;e.at(s.x+l.x*.32-Math.sin(yaw)*.12,s.z+l.z*.32-Math.cos(yaw)*.12,yaw);e.stand_='hungrytalk';e.hide(false);F.stuck=false;F.back();F.make();let q=0;const deep=()=>-1.75*(1-ease(q/1));e.bent=r=>{r.position.y+=deep()};e.fx.gone.value=.8;drops_(s,80,{up:3,speed:3});sfx.play('appear',{at:e,volume:.7,rate:.6})
    yield*wait(1.05,dt=>{q+=dt;e.fx.gone.value=.8*(1-ease(q/1));if(Math.random()<.7)fx.burst(s.clone().add(new V(rnd(-.4,.4),.1,rnd(-.4,.4))),{count:2,color:BLOOD,speed:1.2,up:2.6,fall:5,life:.6,size:.11})});e.bent=null;e.fx.gone.value=0;e.stand_=null;yield*wait(.3);land.glare?.show(e,{hold:.8,color:BLOOD});yield*wait(.25)}
   h.changing=false}
  // He has nothing to look at you with. The blade has.
  e.face_=()=>{const F=h.fly,q=F?.on?{at:F.p.clone().addScaledVector(F.d,.5),dir:F.d}:e.steelAt(),d=q.dir,f=new V(d.z,0,-d.x);if(f.lengthSq()<.02)f.set(Math.sin(e.yaw),0,Math.cos(e.yaw));return {h:q.at.clone(),f:f.normalize(),d:d.clone().normalize()}}
  // ---- one step of it ----
  let was=null,under=false,from=null,side=1
  Object.defineProperty(e,'away_',{configurable:true,get:()=>!!film})
  const tick=h.tick;h.tick=(dt,time)=>{
   if(P.hp<(h.hp_??0)-.01)e.fed_=1;h.hp_=P.hp
   if(dt>0&&fight.enemies.includes(e)&&h.fly&&!film){const F=h.fly,b=e.blow?.hungry?e.blow:e.move?.hungry?e.move:null,l=b?b.contact-e.t:9
    if(b?.hungry==='stab'&&l<=.27&&l>0&&was!==b){was=b;F.stab(b)}
    if(b?.hungry==='fin'&&e.dead===undefined){
     if(was!==b){was=b;from=e.pos.clone();side=-side;sfx.play('rift_drag',{at:e,volume:.35,rate:1.6})}
     const t=e.t,c=b.contact,goal=()=>{const d=from.clone().sub(P.pos).setY(0),L=d.length()||1;return P.pos.clone().addScaledVector(d,1.4/L)}
     if(t<.26){const u=ease(t/.26);e.bent=r=>{r.position.y-=1.8*u};if(Math.random()<.8)drops_(e.pos.clone().setY(e.pos.y+.1),3,{speed:2.4,up:2.4,life:.5})}
     else if(l>.2){if(!under){under=true;e.hide(true);F.leave();F.thread=false;fx.pool(e.pos.x,e.pos.y,e.pos.z,.9)}
      const u=ease((t-.26)/(c-.46)),g=goal(),d=g.clone().sub(from).setY(0),n=new V(d.z,0,-d.x).normalize(),w=side*Math.sin(u*TAU*1.25)*1.25*(1-u);e.pos.set(from.x+d.x*u+n.x*w,0,from.z+d.z*u+n.z*w);e.pos.y=W.height(e.pos.x,e.pos.z);e.sure=null;const v=e.pos.clone().sub(F.p).setY(0);if(v.lengthSq()>1e-6)v.normalize();F.p.copy(e.pos).setY(e.pos.y-.16);F.st=null;F.aim(new V(v.x*.5,.92,v.z*.5).normalize(),16,dt);e.yaw=e.headYaw=e.goal=Math.atan2(P.pos.x-e.pos.x,P.pos.z-e.pos.z)
      for(const s of [1,-1])if(Math.random()<.75)fx.burst(e.pos.clone().add(new V(v.z*s*.12,.06,-v.x*s*.12)),{count:1,color:Math.random()<.6?BLOOD:'#6d4a3a',speed:.6,dir:new V(v.z*s,0,-v.x*s).multiplyScalar(2.6),up:1.8,fall:6,life:.45,size:.12})}
     else if(l>0){if(under){under=false;e.at(e.pos.x,e.pos.z,Math.atan2(P.pos.x-e.pos.x,P.pos.z-e.pos.z));e.hide(false);F.back();drops_(e.pos.clone().setY(e.pos.y+.1),70,{up:3.4,speed:3.2});sfx.play('swing_heavy',{at:e,volume:.8})}const u=1-l/.2;e.bent=r=>{r.position.y-=1.5*(1-ease(u))}}
     else e.bent=null}
    else if(under||was?.hungry==='fin'&&e.bent){was=null;e.bent=null;if(under){under=false;e.hide(false);F.back()}}}
   tick(dt,time)}
  const update=e.update.bind(e);e.update=(dt,p,time,wind,...a)=>{
   if(film&&dt>0&&(e.dying_||e.dead!==undefined)){film=null;h.changing=false;e.after=e.bent=null;e.hide(false);h.fly?.back()}
   if(!film)return update(dt,p,time,wind,...a)
   const r=dt>0?film.next(dt):{};e.wait=Math.max(e.wait,.4);if(!e.hid){e.speed=0;e.look(dt,.14);e.tick(dt);e.haunt?.(dt,fx,time);e.animate(dt,wind,time)}if(r.done){film=null;e.after=null}}
  const struck=e.struck;e.struck=function(d,from,o={}){
   if((film||under)&&!o.lethal)return 'passed'
   const q=h.hunt;if(q?.free&&!q.done&&!o.lethal&&this.dead===undefined&&from===P.pos&&!q.pinned){const r=struck.call(this,d*1.5,from,{...o,pierce:true});if(r==='hit'&&++q.cuts>=HUNGER.cuts)q.done=true;return r}
   return struck.call(this,d,from,o)}
  const deflected=e.deflected;e.deflected=function(from){if((this.blow||this.move)?.hungry==='stab'&&h.fly)h.fly.met=true;return deflected.call(this,from)}
  e.keep=.7},
 // It does not lie there for long. It gets up, and stands in this field, and waits. Nobody should pick it up.
 prize:(h,e)=>{
  keep('sword');const F=h.fly,c=h.left;if(!F||!h.bodies[0])return
  const p=c?c.position.clone():e.pos.clone().add(new V(.5,.05,.3)),y=h.land.world.height(p.x,p.z),{effects:fx}=h.fight;let t=0
  // (One that does not fade away with him.)
  F.make(h.bodies[0].sword);F.on=F.rests=F.stuck=true;F.thread=false;F.p.copy(p);F.d.copy(FORE);if(c){F.d.applyQuaternion(c.quaternion);c.visible=false}
  F.st=dt=>{t+=dt;if(t<.45)F.p.y=p.y+.02*Math.abs(Math.sin(t*46));else if(t<1.2){F.p.y=p.y+1.6*ease((t-.45)/.7);F.aim(new V(.03,-1,.02),6,dt)}else{const u=Math.min(1,(t-1.2)/.12);F.p.y=p.y+1.6+(y+.72-p.y-1.6)*u*u;F.d.set(.07,-1,.04).normalize();if(u>=1){F.st=null;sfx.play('stab_in',{at:{pos:p},volume:.8});fx.burst(p.clone().setY(y+.1),{count:26,color:BLOOD,speed:2.4,up:1.4,fall:5,life:.6,size:.1})}}}}}
