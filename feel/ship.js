// The black ship (plan/story-2.md): before Sloth. Boats full of people go out to it at night, and they come back empty. You row one of them out,
// past the lights, climb up the anchor chain, open the hold, and set it on fire while you are still on it.
import * as THREE from 'three'
import {state} from './state.js'
import {glyphs} from './ascii.js'
import {dress} from './people.js'
import {tongues} from './bigfx.js'
import {melt} from './lone.js'
import {chief,PYRE} from './chief.js'
import {wear} from './regalia.js'
import {rnd,clamp,smooth,pick,lantern,puppet,ragged,chain,strolls,shell,chop,Volley} from './talekit.js'
import * as sfx from './sfx.js'
import * as music from './music.js'
const V=THREE.Vector3,PI=Math.PI,X=756,Z=946,SX=751,SZ=1012,L=48,DY=3.4
export const SHIP={
 pace:[.3,1.05,1.65],  // the boat held back, as it goes, pulled hard (meters a second)
 aside:2.8,            // and to the side
 seen:.42,             // seconds in the light until they shoot
 arrows:.8,            // health their arrows take
 climb:1.05,           // up the chain
 near:2.3,             // how close the man at the rail must be to hear you
 rings:[1.25,.95],     // how long you have to pull him down: he only looks / he heard you
 fire:.5,              // how fast the fire comes after you (meters a second)
 burn:.5,              // health it takes, twice a second
 hold:747.8}           // where it waits while their master is still alive
const CHAIN=742.5,FACE=SZ-5.4,MAST=745,HATCH=752.5,LAMP=758.4,BOW=729.2
const half=s=>5.4*Math.min(1,.82+s*2)*(s<.66?1:Math.sqrt(Math.max(0,1-((s-.66)/.34)**2.4)))+.04,rail=s=>DY+.95+.9*Math.max(0,1-s*6)**2+2.3*Math.max(0,(s-.7)/.3)**2,keel=s=>-1.5+2.4*Math.max(0,(s-.78)/.22)**2
const wood=(color,o={})=>glyphs(new THREE.MeshStandardMaterial({color,roughness:1,side:THREE.DoubleSide,fog:!o.wreck}),{cell:[.11,.18],gap:.22,...o})
const glow=(color,o={})=>new THREE.MeshBasicMaterial({color,fog:false,...o})
// ---- a boat for ten people: flat, open, worn. Its bow is at -x. ----
let boat_=null
const boatMesh=()=>{if(!boat_){const W=s=>.96*Math.min(1,.8+s)*(s<.6?1:Math.sqrt(Math.max(0,1-((s-.6)/.4)**2.2)))+.03;boat_={hull:shell({L:7.6,w:W,top:s=>.62+.5*Math.max(0,(s-.7)/.3)**2,low:s=>-.2+.35*Math.max(0,(s-.75)/.25)**2,flare:.34,A:16,B:5}),in:melt([new THREE.BoxGeometry(6.2,.05,1.36).translate(.3,-.02,0),...[-2.2,-.9,.5,1.9].map(x=>new THREE.BoxGeometry(.24,.05,1.7).translate(x,.36,0)),new THREE.BoxGeometry(.7,.05,1.4).translate(3.3,.44,0)]),
  oar:melt([new THREE.CylinderGeometry(.032,.036,4.9,7).rotateX(PI/2),new THREE.BoxGeometry(.2,.035,1.3).translate(0,0,2.9)]),mat:glyphs(new THREE.MeshStandardMaterial({color:'#7d6348',roughness:1,side:THREE.DoubleSide}),{cell:[.05,.085],gap:.2}),pale:glyphs(new THREE.MeshStandardMaterial({color:'#a98a62',roughness:1}),{cell:[.04,.066],space:'rest',gap:.2})}}
 const g=new THREE.Group();g.add(new THREE.Mesh(boat_.hull,boat_.mat),new THREE.Mesh(boat_.in,boat_.pale));return g}
// Sandals, two and two, all of them pointing out to sea. They were told to take them off.
const sandals=l=>melt(l.flatMap(([x,z,a])=>[-.07,.07].map(o=>new THREE.BoxGeometry(.1,.035,.25).translate(o,.02,0).rotateY(a).translate(x,0,z))))

// Their master: a hook on a long pole, and on his coat one wooden tag for every head he was paid for.
wear['set:Tally']=(K,f)=>{
 const wood_=K.mat('#c9b083',{gap:.16,cell:[.014,.022]}),iron=K.mat('#8a9094',{gap:.22,cell:[.018,.03]});f.hat.visible=false;K.eyes('#ffb070',[0,.095,.13],.04,.07)
 // A shaved head, a cloth tied round it, a grey beard down to his chest.
 K.put('head',new THREE.SphereGeometry(.131,16,12),K.mat('#b9a58c',{gap:.22,cell:[.012,.024]}),[0,.113,-.02]);K.put('head',new THREE.TorusGeometry(.134,.02,6,22).rotateX(PI/2).scale(1,1,1.06),K.mat('#d8cfb8',{gap:.18,cell:[.014,.022]}),[0,.14,0],[.1,0,.04]);for(const x of [-.05,.05])K.strip('head',[x,.14,-.14],.05,.24,'#d8cfb8',{flare:1.1,rows:5,gap:.2})
 for(const [x,l] of [[-.05,.24],[0,.36],[.05,.24]])K.strip('head',[x,.02,.115],.05,l,'#cfc8ba',{flare:.6,rows:7,gap:.2})
 for(let r=0;r<3;r++)for(let i=0;i<14-r;i++){const a=i/(14-r)*6.283+r*.2,R=.2+.03*r;K.put(r<2?'spine003':'hips',new THREE.BoxGeometry(.045,.1,.012),wood_,[Math.sin(a)*(R+.02),(r<2?.06-.15*r:.04),Math.cos(a)*R*.86],[.12,a,.16*Math.sin(i*3+r)])}
 K.put('spine003',new THREE.TorusGeometry(.215,.012,5,26).rotateX(PI/2).scale(1,1,.88),K.mat('#6b5138'),[0,.12,0])
 for(const b of f.blades)b.visible=false
 const hook=new THREE.CatmullRomCurve3([[0,0,1.32],[0,.02,1.5],[0,-.05,1.66],[0,-.2,1.68],[0,-.27,1.56],[0,-.22,1.46]].map(p=>new V(...p)))
 f.sword.add(new THREE.Mesh(new THREE.CylinderGeometry(.02,.026,1.9,8).rotateX(PI/2).translate(0,0,.42),K.mat('#7a5c40',{gap:.22})),new THREE.Mesh(new THREE.TubeGeometry(hook,18,.02,6),iron),new THREE.Mesh(new THREE.ConeGeometry(.03,.3,6).rotateX(PI/2).translate(0,.0,1.58),K.glow('#ffd9a0',.9)))
}
export const ship=land=>{
 const {player:P,fight,effects:fx,world,map}=land,H=(x,z)=>world.height(x,z),K=()=>land.knees.kit,tide=()=>world.u.tide.value
 const DARK={robe:'#626856',body:'#2b302a',accent:'#7a3f2c',hat:'#3b3e39',rim:'#a4a996'}

 // ================= what stands there =================
 const build=c=>{
  const b=c.b;c.at(0,-2).pier(22,2.7);c.at(0,0)
  for(const [x,z] of [[-1.5,2],[1.5,9],[-1.5,16],[1.5,19.6]]){b.post(x,z,2.1,.07,'#4a3b30',H(X+x,Z+z)-b.origin.y);b.lamp(x,H(X+x,Z+z)-b.origin.y+2.05,z,'#ff9a4c')}
  c.at(-6,-7).brazier(!c.after);c.at(5.5,-8).crates(5);c.at(-9,-3).rack();c.at(8,-3).jars(5);c.at(3.4,-4.2,.4).cart()
  {const l=[];for(let i=0;i<44;i++)l.push([-3.4+(i%11)*.44+.05*Math.sin(i*9),-3.4+(i/11|0)*.5+.05*Math.sin(i*5),.14*Math.sin(i*13)]);const m=new THREE.Mesh(sandals(l),glyphs(new THREE.MeshStandardMaterial({color:'#a08a62',roughness:1}),{cell:[.03,.05],space:'rest',gap:.2}));m.position.set(X-3.2,H(X-3.4,Z-3)+.02,Z);b.group.add(m)}
  const still=(x,z,yaw,y=-.06,roll=0)=>{const m=boatMesh();m.position.set(x,y,z);m.rotation.set(roll,yaw,0);b.group.add(m);return m};still(X+3,Z+12,PI/2+.05);if(!c.after)c.moored=still(X-2.6,Z+17,PI/2);else{still(X-7,Z+1.5,PI/2+.5,H(X-7,Z+1.5)+.12,.1);still(X+8.4,Z-1.6,PI/2-.4,H(X+8.4,Z-1.6)+.1,-.08)}
  vessel(c)}
 // The ship. She lies across the bay, her bow to the west, and she is black.
 const vessel=c=>{
  const G=new THREE.Group(),own=(g,m,x=0,y=0,z=0,p=G)=>{if(c.after)m.fog=false;const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.frustumCulled=false;p.add(q);return q},lx=x=>x-SX;G.position.set(SX,0,SZ);c.b.group.add(G);c.ship=G
  own(shell({L,w:half,top:rail,low:keel,A:40,B:12}),wood('#4b3b32',{fragment:'{float p_=abs(fract(vSheet.y*2.1)-.5);outgoingLight*=.5+.75*smoothstep(.02,.1,p_);float t_=hash(floor(vSheet*vec2(.35,2.1)));outgoingLight*=.7+.5*t_;}'}))
  const n=30,out=[];for(const g of [1,-1])for(let i=0;i<=n;i++){const s=g>0?i/n:1-i/n;out.push(new V(L/2-s*L,rail(s),g*half(s)))}
  own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(out,true),150,.13,5,true),wood('#8a6a50',{cell:[.09,.15],space:'rest'}))
  // Boards underfoot, in her own outline.
  {const S=new THREE.Shape();for(let i=0;i<=24;i++){const s=i/24,x=L/2-s*L,z=Math.max(.02,half(s)-.1);i?S.lineTo(x,z):S.moveTo(x,z)}for(let i=24;i>=0;i--){const s=i/24;S.lineTo(L/2-s*L,-Math.max(.02,half(s)-.1))}const g=new THREE.ShapeGeometry(S).rotateX(PI/2);const a=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<a.count;i++)uv.setXY(i,a.getX(i),-a.getZ(i));own(g,wood('#6a5342',{cell:[.085,.14],gap:.2,fragment:'{float p_=abs(fract(vSheet.y*2.4)-.5);outgoingLight*=.55+.6*smoothstep(.03,.1,p_);}'}),0,DY-.01,0)}
  const box=(x,y,z,w,h,d)=>new THREE.BoxGeometry(w,h,d).translate(lx(x),DY+y+h/2,z)
  // The house at her stern, the hatch, the stand of the great lamp.
  own(melt([box(767.6,0,0,11.2,2.7,9),box(767.6,2.7,0,12.2,.22,10)]),wood('#46372e',{cell:[.11,.18],space:'rest',clear:!c.after}));own(melt([box(762,0,0,.1,1.9,1.5)]),wood('#8b3a2c',{cell:[.08,.13],space:'rest',clear:!c.after}))
  own(melt([box(HATCH,0,-1.25,2.7,.36,.2),box(HATCH,0,1.25,2.7,.36,.2),box(HATCH-1.25,0,0,.2,.36,2.4),box(HATCH+1.25,0,0,.2,.36,2.4),...[-.8,-.4,0,.4,.8].map(o=>box(HATCH+o,.22,0,.1,.08,2.4)),...[-.8,-.4,0,.4,.8].map(o=>box(HATCH,.2,o,2.4,.08,.1))]),wood('#8a6c50',{cell:[.06,.1],space:'rest'}));own(new THREE.PlaneGeometry(2.3,2.3).rotateX(-PI/2),glow('#5a2208'),lx(HATCH),DY+.03,0)
  // The sea goes on behind her, further than the game's own water does.
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(520,250).rotateX(-PI/2),new THREE.MeshStandardMaterial({color:'#2c3f48',roughness:.5}));m.position.set(0,-.34,40);m.frustumCulled=false;G.parent.add(m);m.position.add(G.position)}
  // Small burning windows all along her side, and red lamps on the rail: that is what you see of her from the shore.
  {const l=[];for(let i=0;i<13;i++)for(const g of [1,-1]){const s=.06+i*.058;l.push(new THREE.BoxGeometry(.5,.16,.1).translate(L/2-s*L,2.05,g*(half(s)*(1-.5*Math.pow(1-(2.05-keel(s))/(rail(s)-keel(s)),1.8))+.02)))}c.eyes=own(melt(l),glow(c.after?'#160805':'#ff8a34'))}
  c.lights=[];{const l=[];for(let i=0;i<9;i++)for(const g of [1,-1]){const s=.1+i*.095,x=L/2-s*L;l.push(new THREE.SphereGeometry(.17,8,6).scale(1,1.3,1).translate(x,rail(s)+.42,g*half(s)));if(i%2===0&&!c.after)c.b.lamps.push({p:new V(SX+x,rail(s)+.5,SZ+g*half(s)*.92),color:'#ff6a3c',place:c.def.id,k:.6})}c.reds=own(melt(l),glow(c.after?'#140605':'#ff4a2c'))}
  // Her mast, on its own foot: it will not stand for ever.
  const M=c.mast=new THREE.Group();M.position.set(lx(MAST),DY,0);G.add(M);const rope=(a,z)=>{const p=new V(...a),q=new V(...z),d=q.clone().sub(p),g=new THREE.CylinderGeometry(.022,.022,d.length(),4);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),d.normalize()));return g.translate((p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2)}
  own(melt([new THREE.CylinderGeometry(.17,.3,14.5,9).translate(0,7.25,0),new THREE.CylinderGeometry(.11,.11,12,7).rotateX(PI/2).translate(0,9.6,0)]),wood('#5e4a3b',{cell:[.09,.15],space:'rest',clear:true}),0,0,0,M)
  own(new THREE.CylinderGeometry(.46,.46,10.4,10,22).rotateX(PI/2).translate(.15,9.15,0),wood('#6d675c',{clear:true,cell:[.1,.17],space:'rest',fragment:'{outgoingLight*=.5+.6*abs(sin(vRest.z*3.1));}'}),0,0,0,M)
  c.ropes=own(melt([[11,.9,4.9],[11,.9,-4.9],[-7.5,.9,4.2],[-7.5,.9,-4.2],[3,.9,5.2],[3,.9,-5.2]].map(e=>rope([0,13.6,0],e)).concat([rope([0,14,0],[-15.4,3.2,0])])),wood('#8f8263',{cell:[.03,.05],space:'rest'}),lx(MAST),DY,0)
  // Cargo: other people's boxes.
  c.cargo=[[756.5,-3.9],[748.6,3.9],[739.4,-3.3],[735.4,2.6]];own(melt(c.cargo.flatMap(([x,z],i)=>[[0,0,0,1,.8,1],[-.95,0,.15,.8,.62,.8],[.1,.8,.05,.74,.6,.74],[-.85,.62,.1,.56,.42,.6]].slice(0,3+i%2).map(([a,y,b,w,h,d],j)=>new THREE.BoxGeometry(w,h,d).rotateY(.2*Math.sin(i*3+j*2)).translate(lx(x)+a,DY+y+h/2,z+b)))),wood('#8b6d50',{cell:[.075,.125],space:'rest',clear:!c.after,fragment:'{float p_=abs(fract(vRest.y*4.2)-.5);outgoingLight*=.55+.6*smoothstep(.04,.14,p_);}'}))
  // The great lamp: an iron basket of burning oil on a wooden stand.
  const B=c.basket=new THREE.Group();B.position.set(lx(LAMP),DY,0);G.add(B);own(melt([...[-.45,.45].flatMap(x=>[-.45,.45].map(z=>new THREE.CylinderGeometry(.05,.07,1.5,5).translate(x,.75,z))),new THREE.CylinderGeometry(.62,.36,.7,10,1,true).translate(0,1.75,0),new THREE.TorusGeometry(.62,.05,5,14).rotateX(PI/2).translate(0,2.1,0)]),wood('#8a8f94',{cell:[.05,.085],space:'rest'}),0,0,0,B);c.lit=!c.after
  // Everything of her that can burn.
  const N=96,{m,u}=tongues(N,{half:.72,tall:2.7,own:true}),flat=[],MX=new THREE.Matrix4(),Q=new THREE.Quaternion(),S=new V(),T=new V();m.position.set(-SX,0,-SZ);u.rise.value=1;G.add(m);if(c.after)m.material.fog=false
  for(let i=0;i<N;i++)flat.push(i<26?{line:true,z:-4.7+(i%13)*.78,o:i<13?0:.8,k:rnd(.75,1.2)}:i<46?{x:rnd(762,773),z:rnd(-4.4,4.4),y:2.75,k:rnd(.9,1.5)}:{x:rnd(728.5,762),z:rnd(-4.5,4.5),y:0,k:rnd(.6,1.25)})
  const F=c.fire={on:!!c.after,front:c.after?706:766,m,u,house:c.after?1:0,sink:0};m.visible=false
  F.update=dt=>{if(!(m.visible=F.on))return;u.now.value+=dt;F.house=Math.min(1,F.house+dt*.5);for(let i=0;i<N;i++){const q=flat[i],x=q.line?F.front+q.o:q.x,k=q.line?(F.front>727?1:0):q.y?F.house:clamp((q.x-F.front)/1.4);const wide=Math.max(.05,half(clamp((SX+L/2-x)/L))*.84-.35),z=clamp(q.z,-wide,wide);T.set(x,DY+(q.y||0)-.05,SZ+z);const near=clamp((T.distanceTo(window.feel.camera.position)-4.5)/3);m.setMatrixAt(i,MX.compose(T,Q.identity(),S.setScalar(Math.max(.001,k*q.k*near))))}m.instanceMatrix.needsUpdate=true}
  if(c.after){c.mast.visible=c.ropes.visible=c.basket.visible=false;G.position.y=-1.5;G.rotation.set(.13,0,.045)}
  c.tick((dt,time)=>{F.update(dt);if(c.lit){fx.flame(new V(SX+lx(LAMP),DY+2,SZ),dt,{size:1.5,rate:22});if(!c.lampL)c.b.lamps.push(c.lampL={p:new V(LAMP,DY+2.9,SZ),color:'#ff9a4c',place:c.def.id,k:1.3})}if(!c.after)G.position.y=0})}
 const live=async s=>{await s.until(()=>s.c?.ship);return s.c}
 // While the mission runs one can stand on her.
 const aboard=s=>{if(s.deck_)return;s.deck_=true;const o='blackship',d=(x0,x1,hz)=>world.deck({x:(x0+x1)/2,z:SZ,hx:(x1-x0)/2,hz,a:0,y:DY,owner:o}),w=(x,z,hx,hz,low=true)=>world.solid({x,z,hx,hz,a:0,low},o);d(736.7,774,5);d(731.6,737,4.1);d(728.4,732,2.6)
  for(const g of [1,-1]){w(755.5,SZ+g*5.12,18.8,.16);w(736.8,SZ+g*4.6,.16,.6);w(734.2,SZ+g*4.22,2.7,.16);w(731.7,SZ+g*3.4,.16,.9);w(730,SZ+g*2.72,1.8,.16)}w(728.3,SZ,.16,2.8);w(767.6,SZ,5.7,5,false);w(HATCH,SZ,1.35,1.35);for(const [x,z] of [[756.5,-3.9],[748.6,3.9],[739.4,-3.3],[735.4,2.6]])w(x-.4,SZ+z,1,.6);w(LAMP,SZ,.6,.6);w(MAST,SZ,.32,.32,false)
  s.off(()=>{world.release(o);s.deck_=false})}
 const hang=(s,y)=>{P.settle=()=>{for(const q of P.cloths)q.floor=P.pos.y-1.4};s.off(()=>{delete P.settle})}

 const board=(x,z)=>world.deckAt(x,z)?.owner==='blackship'

 // ================= the boat, wherever it is =================
 const ferry=s=>{if(s.boat)return s.boat
  const g=s.add(boatMesh()),oar=s.add(new THREE.Mesh(boat_.oar,boat_.pale)),B=s.boat={g,x:X-2.6,z:Z+17,h:0,roll:0,t:0,folk:[],beat:0}
  B.at=(f,r,y=0)=>new V(B.x+f*Math.sin(B.h)+r*Math.cos(B.h),B.y+y,B.z+f*Math.cos(B.h)-r*Math.sin(B.h));B.y=-.06
  // Six of them, two and two, hands tied. None of them looks up.
  for(let i=0;i<6;i++){const f=2.1-(i>>1)*1.35,r=i%2?.44:-.44,q=puppet(s.person({x:B.x,z:B.z,look:i===3?dress('woman',2):ragged(i+1)}),0);q.f_=f;q.r_=r;q.always=true;q.settle=()=>{const p=B.at(q.f_,q.r_,.02);q.pos.copy(p);q.turn_=B.h+(q.off_||0);for(const k of q.cloths)k.floor=p.y+.02};K().act(q,[{t:.01,held:1,...K().DOWN,lean:.2+.1*Math.sin(i*7),bow:.55,hl:[.05,.52,.32],hr:[-.05,.52,.32],wl:1,wr:1}]);B.folk.push(q)}
  B.fall=()=>{const q=B.folk.filter(q=>!q.shot)[0];if(!q)return;q.shot=true;K().act(q,[{t:.25,lean:.5,bow:.2},{t:.8,lean:1.3,bow:.6,side:.3,hl:[.3,.12,.6],hr:[-.3,.12,.55]}]);fx.burst(q.pos.clone().setY(q.pos.y+.8),{count:30,color:'#ff4a38',speed:3,up:.8});sfx.play('stab_in',{at:q,volume:.7});sfx.play('body_fall',{at:q,volume:.5,delay:.4})}
  s.tick(dt=>{B.t+=dt;B.y=-.06+tide()+.035*Math.sin(B.t*1.4)+.015*Math.sin(B.t*2.9);g.position.set(B.x,B.y,B.z);g.rotation.set(.02*Math.sin(B.t*1.1)+B.roll,B.h+PI/2,.014*Math.sin(B.t*1.7),'YXZ');
   const hold=B.at(-3.05,.05,1.16),tilt=.44*Math.sin(B.beat*PI*2),pin=B.at(-3.85,-.12,.62),d=pin.clone().sub(hold);d.x+=.42*tilt*Math.cos(B.h);d.z-=.42*tilt*Math.sin(B.h);d.normalize();oar.position.copy(hold).addScaledVector(d,2.35);oar.quaternion.setFromUnitVectors(new V(0,0,1),d);B.grip=hold;B.grip2=hold.clone().addScaledVector(d,.42)})
  return B}
 // You at its stern, both hands on the oar.
 const oarsman=(s,B)=>{hang(s);const a=K().act(P,[{t:.01,held:1,down:0,fl:[.2,.09,.24],fr:[-.24,.075,-.2],lean:.17,wl:1,wr:1,legs:1,br:1}]),key=a.keys.at(-1);a.left=()=>B.grip2||B.at(-3,0,1.1);a.right=()=>B.grip||B.at(-3,0,1.1)
  return s.tick(()=>{const p=B.at(-2.55,.08,.44);P.pos.copy(p);P.yaw=P.goal=P.headYaw=B.h;key.side=.12*Math.sin(B.beat*PI*2);key.lean=.17+.07*Math.cos(B.beat*PI*2)})}
 // A round of light on the water.
 const POOL=new THREE.CircleGeometry(1,40).rotateX(-PI/2)
 const pool=s=>{const u={hot:{value:0}},m=s.add(new THREE.Mesh(POOL,glyphs(new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}),{cell:[.17,.28],land:true,uniforms:u,gap:.1,vertexHead:'varying vec2 vR;',vertex:'vR=position.xz;{vec4 w_=modelMatrix*vec4(position,1.);vSheet=vec2(-w_.x,w_.z);}',fragmentHead:'uniform float hot;varying vec2 vR;',fragment:'{float r_=length(vR);if(hash(id)>1.25-r_*.75)discard;outgoingLight=mix(vec3(1.,.8,.5),vec3(1.,.25,.12),hot)*(.2+.55*smoothstep(1.,.2,r_)+.5*smoothstep(.1,.0,abs(r_-.94)));}'})));m.renderOrder=3;m.frustumCulled=false;m.u=u;return m}

 // ================= 1 · out =================
 const boat=async s=>{
  // Whoever falls out on the water does not have to take the pier a second time.
  const taken=s.again&&!!state.flags.pier;await s.enter(X,taken?Z+9:Z-24,0);const c=await live(s),k=K();s.clear(.85);s.tell('Kill the men on the pier','Then take one of their boats.')
  const B=ferry(s);c.moored.visible=false;s.off(()=>{if(c.moored)c.moored.visible=true})
  // The next ones wait, on a rope.
  for(let i=0;i<5;i++){const q=puppet(s.person({x:X-.85,z:Z+2.6+i*1.25,yaw:0,look:ragged(i+7)}),0);k.act(q,[{t:.01,held:1,...k.DOWN,lean:.12,bow:.6,hl:[.05,.5,.3],hr:[-.05,.5,.3],wl:1,wr:1}])}
  const men=taken?[]:[s.foe('Recruit',X+.7,Z+4,{yaw:PI}),s.foe('Spearman',X+.6,Z+13,{yaw:0}),s.foe('Duelist',X-5,Z-5.4,{yaw:-.6}),s.foe('Recruit',X-7,Z-8.6,{yaw:.9}),s.foe('Recruit',X+4.4,Z-6,{yaw:2.6})];if(!taken){s.walks(men[0],[[X+.7,Z+3,0],[X+.7,Z+10.5,PI]],1);s.still(men[1]);s.still(men[2]);s.still(men[3]);s.walks(men[4],[[X+4.4,Z-6],[X-1,Z-2.6]],1)
  await s.done(men);state.flags.pier=true;await s.say('ship_1')}s.tell('Take the boat','The oar is at the back.');await s.used({x:X-1.2,z:Z+16,r:2.6,label:'Take the oar',when:()=>!fight.near(P.pos,12)})
  s.hold(true);await s.fade(1);P.draw(false);music.set('silent')
  // ---- on the water ----
  Object.assign(B,{x:X-2.6,z:Z+21,h:0});s.row_=oarsman(s,B);const eye=new V(B.x,.1,B.z+4);s.shot({pitch:21,yaw:180,distance:20,at:eye,ahead:0,fog:[26,96],cut:true,play:true});s.tick(dt=>{eye.x+=(B.x-1-eye.x)*Math.min(1,dt*2);eye.z=B.z+4.6;eye.y=.1});s.tell('Row to the black ship','Stay out of the light. Left and right, forward and back.')
  const lights=[[Z+28,2.7,8,.42,.4],[Z+36,2.9,9,.5,2.1],[Z+44,2.6,7.5,.66,4.2],[Z+51,2.5,8.5,.5,1.2]].map(([z,r,a,w,p])=>({z,r,a,w,p,m:pool(s),x:0,zz:z}))
  const hulks=[[X-7,Z+31,.7],[X+2,Z+39,-.5],[X-11,Z+45,1.2],[X-3.5,Z+53,.2]].map(([x,z,a])=>{const m=s.add(boatMesh());m.position.set(x,.3,z);m.rotation.set(PI-.25,a,.08);return {x,z,m}})
  // One of theirs on its way back. Nobody is in it.
  const back=s.add(boatMesh());let bz=Z+56,bh=.2
  const V_=new Volley(s,70,{onFall:(x,z,r)=>{if(Math.hypot(B.x-x,B.z-1.5-z)<r+.6&&V_.hurt!==V_.n_){V_.hurt=V_.n_;B.fall();s.hurt(new V(x,3,z+6),SHIP.arrows)}for(let i=0;i<6;i++)world.ripple(x+rnd(-r,r),z+rnd(-r,r))}});V_.n_=0
  let t=0,vx=0,v=1,seen=0,rest=0,bump=0,said=false
  s.tick(dt=>{if(B.docked)return;t+=dt;const side=s.side(),push=-s.lift(),want=push>0?SHIP.pace[1]+(SHIP.pace[2]-SHIP.pace[1])*push:SHIP.pace[1]+(SHIP.pace[1]-SHIP.pace[0])*push;v+=(want*(bump>0?.1:1)-v)*Math.min(1,dt*1.6);vx+=(-side*SHIP.aside-vx)*Math.min(1,dt*2.2);bump-=dt
   B.x=clamp(B.x+vx*dt,X-16,X+8);B.z+=v*dt;B.h+=(Math.atan2(vx,2.6)*.8-B.h)*Math.min(1,dt*2);B.roll=-.04*vx/2.8;const was=B.beat;B.beat+=dt*(.42+.3*v);if(Math.floor(B.beat*2)!==Math.floor(was*2)){sfx.play('paddle',{at:B.g.position,volume:.35,rate:rnd(.85,1)});world.ripple(B.x,B.z-4.4)}
   if((rest-=dt)<0){rest=.5;world.ripple(B.x,B.z+3.6)}
   for(const h of hulks)if(Math.abs(B.x-h.x)<2&&Math.abs(B.z+1-h.z)<4.2&&bump<=0){bump=.9;vx=Math.sign(B.x-h.x||1)*3.4;v=.1;fight.shake=.2;sfx.play('crack',{at:B.g.position,volume:.6});s.hurt(new V(h.x,0,h.z),.4)}
   let on=false;for(const l of lights){l.x=X-4+l.a*Math.sin(t*l.w+l.p);l.zz=l.z+1.5*Math.cos(t*l.w*.7+l.p);l.m.position.set(l.x,tide()+.07,l.zz);l.m.scale.set(l.r,1,l.r*.8);const hit=[-2.6,-.4,2].some(f=>{const p=B.at(f,0);return Math.hypot(p.x-l.x,(p.z-l.zz)/.8)<l.r-.15});l.m.u.hot.value+=((hit?1:0)-l.m.u.hot.value)*Math.min(1,dt*6);on||=hit}
   seen=Math.max(0,seen+(on?dt:-dt*1.4));if(seen>SHIP.seen&&!(V_.wait>t)){seen=0;V_.wait=t+4.6;V_.n_++;sfx.play('bell',{at:{pos:new V(CHAIN,DY,FACE)},volume:.6,near:40,range:120,rate:1.5});V_.loose(new V(746,DY+2,SZ),B.x+vx*.9,B.z+v*1.9-1,{n:26,r:3.4,T:2,h:8,wide:9})}
   bz-=dt*.62;bh+=dt*.07;back.position.set(X+3.2+Math.sin(bz*.1),-.05,bz);back.rotation.y=PI/2+bh
   if(!said&&B.z>Z+33){said=true;s.say('ship_2').catch(()=>{})}})
  await s.wait(.3);await s.fade(0);await s.until(()=>B.z>Z+54);B.docked=true;s.tell('')
  // The last strokes are not yours to choose: along her side, under the chain.
  const a={x:B.x,z:B.z,h:B.h};let q=0;await s.until(dt=>{q+=dt/4.6;const e=smooth(q);B.beat+=dt*.6;B.x=a.x+(CHAIN+2.4-a.x)*e;B.z=a.z+(FACE-1.75-a.z)*e;B.h=a.h+(-PI/2-a.h)*smooth(q*1.3-.3);B.roll=0;return q>=1});delete state.flags.pier;sfx.play('wood',{at:P,volume:.6,rate:.7});for(const l of lights)l.m.visible=false}

 // ================= 2 · up the chain =================
 const climb=async s=>{
  await s.enter(CHAIN,FACE-4,0);const c=await live(s),k=K();s.clear(.6);aboard(s);const B=s.boat||ferry(s);c.moored.visible=false;Object.assign(B,{x:CHAIN+2.4,z:FACE-1.75,h:-PI/2,docked:true});land.knees.cast.get(P)?.off();s.hold(true);P.draw(false);music.set('silent')
  const zc=FACE-.2;if(!s.chain_)s.chain_=s.build(CHAIN,zc,0,b=>{b.origin.y=0;b.place();chain(b,[0,DY+1,.16],[0,-1.2,-.1],.02,'#8a8d90')},'anchor');hang(s)
  let y=.35,go=0,phase=0,state='climb';const a=k.act(P,[{t:.01,held:1,wl:1,wr:1,legs:1,fl:[.13,.35,.24],fr:[-.13,.12,.24],lean:.05,look:-.35,br:1}]),key=a.keys.at(-1),at=new V(CHAIN,1.4,zc-.2);a.left=()=>new V(CHAIN+.05,y+1.62+.2*Math.sin(phase),zc);a.right=()=>new V(CHAIN-.05,y+1.62-.2*Math.sin(phase),zc)
  s.row_?.();const lead=s.tick(dt=>{P.pos.set(CHAIN,y,zc-.3);P.yaw=P.goal=P.headYaw=0;key.fl=[.13,.24+.17*Math.sin(phase),.26];key.fr=[-.13,.24-.17*Math.sin(phase),.26];key.side=.07*Math.sin(phase);at.set(CHAIN+.4,Math.max(.7,y+.5),zc-.2)})
  s.shot({pitch:3,yaw:151,distance:8.8,at,ahead:0,fog:[30,90],low:true,cut:true,play:true});s.tell('Climb the chain','Stop when he is above you.')
  // He walks the rail with a lamp in his hand.
  const g=s.person({name:'a guard',x:CHAIN+5,z:SZ-4.35,yaw:-PI/2,look:{...DARK,weapon:'none',unarmed:true}});g.always=true;const lp=lantern(s,g),li=s.lamp(new V(),'#ffb064',1.1);s.tick(()=>{li.p.copy(lp.position);li.k=g.gone_?0:1.1});let dir=-1,stay=0,heard=0
  g.bound=true;g.update=function(dt,p,time,wind){if(g.move||state==='fall'){this.tick(dt);this.animate(dt,wind,time);return}
   const to=state==='climb'?CHAIN+dir*5.6:CHAIN,d=to-this.pos.x,run=state==='heard';if(stay>0||Math.abs(d)<.2){stay-=dt;if(state==='climb'&&stay<=0&&Math.abs(d)<.2){dir*=-1;stay=.9}if(state!=='climb')g.there=true;this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},state==='climb'?this.yaw:PI,.12)}else{g.there=false;this.locomote(dt,{dir:new V(Math.sign(d),0,0),speed:run?3:1.25,run:run?.6:0,sneak:0},undefined,.2)}this.animate(dt,wind,time)}
  await s.fade(0);const TOP=DY-1.12
  await s.until(dt=>{const v=-s.lift(),near=Math.abs(g.pos.x-CHAIN)<SHIP.near;if(Math.abs(v)>.15){const to=clamp(y+v*SHIP.climb*dt,.35,TOP);phase+=(to-y)*4.6;if(Math.floor(phase/PI)!==Math.floor(go/PI)){go=phase;sfx.play('knife',{at:P,volume:.12,rate:.6})}if(near&&to!==y)heard+=dt;y=to}else heard=Math.max(0,heard-dt*.5)
   if(heard>.5){state='heard';return true}if(y>=TOP-.01){state='comes';return true}return false})
  s.tell('','');await s.until(()=>g.there&&Math.abs(g.pos.x-CHAIN)<.3)
  // He leans out over you.
  const loud=state==='heard';if(loud){s.loud=true;await s.until(dt=>{y=Math.min(TOP,y+dt*2.2);phase+=dt*8;return y>=TOP})}k.tips(g);g.turn_=PI;g.play({segments:[[900,'Idle_Loop',0,900]],length:900,loop:true,stay:true,grip:0,fade:.2});k.act(g,[{t:.7,held:1,lean:1.12,bow:.35,fl:[.15,.09,.12],fr:[-.15,.075,-.2],hl:[.34,.98,.42],hr:[-.3,.98,.45],wl:1,wr:1,legs:1}]);g.yaw=g.goal=PI
  let won=false;for(let n=0;n<2&&!won;n++){const head=()=>g.bone.head.getWorldPosition(new V());s.tell('Pull him down','Press when the ring closes.');const r=await s.ring({key:'finish',at:head,seconds:SHIP.rings[loud||n?1:0],good:.26,after:.12});if(r==='hit'){won=true;break}s.loud=true;s.hurt(g.pos,.8);fight.shake=.12;await s.wait(.5)}
  s.tell('')
  // Over the rail with him, one way or the other.
  state='fall';const p0=g.pos.clone();let q=0;a.right=()=>g.bone.spine003?g.bone.spine003.getWorldPosition(new V()):a.left();sfx.play('swish',{at:P,volume:.6});k.act(g,[{t:.28,held:1,lean:1.2,tip:.9},{t:.62,tip:2,hl:[.6,1.5,.3],hr:[-.6,1.4,.2]},{t:1.1,tip:2.9}]);g.settle=()=>{for(const r of g.cloths)r.floor=-3}
  await s.until(dt=>{q+=dt;const u=q/1.02;g.pos.set(p0.x,DY+(q<.28?1.05*smooth(q/.28):1.05-6.4*(q-.28)**2*1.25),p0.z-2.9*smooth(Math.min(1,u*1.15)));if(q>.3)a.right=()=>new V(CHAIN-.05,y+1.55,zc);return g.pos.y<-.7});for(let i=0;i<3;i++)world.ripple(g.pos.x+rnd(-.4,.4),g.pos.z+rnd(-.4,.4));fx.burst(new V(g.pos.x,.1,g.pos.z),{count:46,color:'#9fb4bd',speed:3.2,up:3.4,fall:6,life:.8,size:.1});sfx.play('wade',{at:g.pos,volume:.9,rate:.7});sfx.play('thump',{at:g.pos,volume:.5});s.gone(g);await s.wait(.5)
  // And you go up where he stood.
  lead();a.left=a.right=null;const y0=y;q=0;k.act(P,[{t:.25,held:1,down:.5,lean:.5,hl:[.25,1.1,.4],hr:[-.25,1.1,.4]},{t:.6,down:.75,lean:.55,fl:[.2,.3,.3],fr:[-.2,.09,-.3],hl:[.2,.4,.4],hr:[-.2,.4,.4]},{t:1,held:0,wl:0,wr:0,down:0}]);sfx.play('dash',{at:P,volume:.4})
  await s.until(dt=>{q+=dt/.62;const e=smooth(q);P.pos.set(CHAIN,y0+(DY-y0)*Math.min(1,e*1.5)+.35*Math.sin(Math.min(1,q)*PI),zc-.3+(SZ-4.1-zc+.3)*smooth(q*1.4-.4));at.y=P.pos.y;return q>=1});land.knees.cast.get(P)?.off();delete P.settle;P.at(CHAIN,SZ-4.1,0);P.sure=null;s.hold(false);s.shot(null);window.feel.cam.yaw=PI-.6;window.feel.cam.snap=2}

 // ================= 3 · on deck =================
 const deck=async s=>{
  await s.enter(CHAIN,SZ-4,0);const c=await live(s);s.clear(.6);aboard(s);if(s.again)P.at(CHAIN,SZ-4,0);const rail=s.keep(board);s.off(rail);s.tell('Kill everybody on deck','Nobody on the shore can hear it.');music.set(null)
  const foe=(k,x,z,o)=>s.foe(k,x,SZ+z,{look:DARK,...o}),men=[foe('Recruit',LAMP-1.6,-1.2,{yaw:PI/2}),foe('Recruit',LAMP-1.5,1.3,{yaw:PI/2}),foe('Spearman',HATCH-2.4,.2,{yaw:PI/2}),foe('Duelist',HATCH+.2,-2.6,{yaw:.1}),foe('Recruit',746,3.9,{yaw:PI/2}),foe('Knife Thrower',754,3.6,{yaw:-PI/2}),foe('Spearman',733,.4,{yaw:PI/2}),foe('Heavy',760.6,.6,{yaw:-PI/2})]
  for(const i of [0,1,2,3,5,7])s.still(men[i]);s.walks(men[4],[[738,SZ+3.7,-PI/2],[755,SZ+3.7,PI/2]],1.05);s.walks(men[6],[[732.4,SZ],[743,SZ-1.4]],1);if(s.loud){await s.wait(.8);s.rouse(men)}
  await s.done(men);s.tell('Go below deck','');s.men=[];await s.used({x:HATCH-1.6,z:SZ,r:2.4,label:'Go below',when:()=>!fight.near(P.pos,14)});rail();sfx.play('door_slam',{at:P,volume:.4,rate:.7});await s.fade(1)}

 // ================= 4 · what she eats =================
 const hold=async s=>{
  const fresh=s.fresh;await s.enter(10.6,0,-PI/2,'hold');if(!fresh)await s.stage('hold',10.6,0,-PI/2);const O=map.stage,k=K(),w=(u,v)=>[O.x+u,O.z+v],y=H(O.x,O.z);P.draw(true);music.set('silent')
  s.build(O.x,O.z,0,b=>{for(let i=0;i<8;i++)b.box(0,.0,-3.3+i*.945,29,.05,.9,i%3?'#5a483b':'#69553f');for(const g of [-1,1]){b.wall(0,g*3.95,14.5,.2);for(let i=0;i<13;i++)b.box(-14.4+i*2.4,0,g*3.8,.2,2.9,.3,'#6a5444',[g*.12,0,0]);chain(b,[-13.6,.62,g*3.4],[13.6,.62,g*3.4],.004,'#8b8e92')}for(const u of [-14.5,14.5])b.wall(u,0,.2,4);for(const u of [8,0,-8.6])b.box(u,2.86,0,.2,.2,7.9,'#6a5444')
   for(let i=0;i<8;i++)b.box(13.2-.13*i,.36*i,0,.5,.07,1.1,'#8d6f52',[0,0,.5]);for(const g of [-.55,.55])b.box(12.75,0,g,.1,3.1,.1,'#7d6248',[0,0,.36]);b.crates.call(b.frame(O.x+7,O.z-2.9,0),3);b.frame(O.x-6.6,O.z+2.8,0);b.jars(4)},'hold')
  {const mat=wood('#5d4a3c',{cell:[.09,.15],fragment:'{float p_=abs(fract(vSheet.y*2.6)-.5);outgoingLight*=.5+.65*smoothstep(.03,.1,p_);}'});mat.side=THREE.FrontSide;const side=(w,h,u,v,ry,rx=0)=>{const g=new THREE.PlaneGeometry(w,h),a=g.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,a.getX(i)*w,a.getY(i)*h);const m=s.add(new THREE.Mesh(g.translate(0,h/2,0).rotateX(rx),mat));m.position.set(O.x+u,y,O.z+v);m.rotation.y=ry;return m};side(29,3,0,-3.9,0,-.12);side(29,3,0,3.9,PI,-.12);side(8.6,3,-14.45,0,PI/2);side(8.6,3,14.45,0,-PI/2)}
  world.flood=.4
  // At the far end the floor is open, and the sea stands in it. Beside it, everything they had on their feet.
  const hole=s.add(new THREE.Mesh(new THREE.PlaneGeometry(2.6,3).rotateX(-PI/2),glyphs(new THREE.MeshBasicMaterial({color:'#1a3a44'}),{cell:[.07,.115],land:true,gap:.1,uniforms:{now:{value:0}},fragmentHead:'uniform float now;',fragment:'{outgoingLight*=.35+.9*step(.62,hash(id+floor(now*1.6)));}'})));hole.position.set(O.x-12.6,y+.07,O.z);world.solid({x:O.x-12.6,z:O.z,hx:1.35,hz:1.55,a:0,low:true},'hold')
  {const l=[];for(let i=0;i<120;i++){const a=i*2.4,r=1.15*Math.sqrt((i%60)/60);l.push([Math.cos(a)*r+(i<60?0:.2),Math.sin(a)*r*.8,a])}const m=new THREE.Mesh(sandals(l),glyphs(new THREE.MeshStandardMaterial({color:'#8f7a58',roughness:1}),{cell:[.03,.05],space:'rest',gap:.2})),p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){const r=Math.hypot(p.getX(i),p.getZ(i));p.setY(i,p.getY(i)+Math.max(0,.62-r*.52)+.03*Math.sin(i*.7))}m.position.set(O.x-10.4,y+.05,O.z-2.5);s.add(m)}
  if(!fresh)s.hud.fade(0)
  const lamps=[8,0,-8.6].map((u,i)=>{const m=s.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.12,1).scale(1,1.3,1),glow('#ffb45e'))),l=s.lamp(new V(),'#ff9a4c',.8);return {u,m,l,i}});let time=0;s.tick(dt=>{time+=dt;for(const q of lamps){const a=.16*Math.sin(time*1.1+q.i*.7);q.m.position.set(O.x+q.u+Math.sin(a)*.9,y+2.86-.9*Math.cos(a),O.z);q.l.p.copy(q.m.position)}if(Math.random()<dt*.5)sfx.play('wood',{at:{pos:new V(O.x+rnd(-10,10),y+2,O.z+3)},volume:.18,rate:rnd(.4,.6)})})
  // ---- the people ----
  const folk=[];for(let i=0;i<18;i++){const g=i%2?1:-1,u=9.2-(i>>1)*2.35,q=puppet(s.person({x:O.x+u,z:O.z+g*2.95,look:i%6===4?dress('woman',i):i===9?dress('child',3):ragged(i)}),g>0?PI:0);k.act(q,[{t:.01,held:1,...k.DOWN,lean:.1+.12*Math.sin(i*5),bow:.6,side:.08*Math.sin(i*3),hl:[.07,.66,.3],hr:[-.07,.66,.3],wl:1,wr:1}]);q.lot=i<6?0:i<12?1:2;q.g_=g;folk.push(q)}
  const up=q=>{q.turn_=q.yaw;k.act(q,[{t:rnd(.5,1.4)},{t:rnd(1.8,2.6),held:0,down:0,wl:0,wr:0}],[],()=>{land.knees.cast.get(q)?.off();strolls(q,[[q.pos.x,O.z+q.g_*1.7],[O.x+11.4,O.z+q.g_*.4]],{speed:rnd(1.15,1.6),then:()=>{s.tick(dt=>{if(!q.gone_&&(q.fx.gone.value+=dt*1.6)>=1)s.gone(q)})}})})}
  const walls=s.keep((x,z)=>Math.abs(x-O.x)<14.2&&Math.abs(z-O.z)<3.7);s.off(walls);s.tell('Free the prisoners','Cut the three chains.');const men=[['Recruit',1.4,.8],['Recruit',-2.2,-1],['Heavy',-8.4,.6],['Duelist',-5,1.2]].map(([n,u,v])=>s.still(s.foe(n,...w(u,v),{look:DARK,yaw:-PI/2})))
  let cut=0;const spots=[[5.4,-2.6],[-1.2,2.6],[-9.4,1.9]],posts=spots.map(([u,v],i)=>s.build(...w(u,v),0,b=>{b.post(0,Math.sign(v)*.5,2.3,.12,'#6a5444');chain(b,[0,1.5,Math.sign(v)*.4],[.1,.1,Math.sign(v)*-.35],.05,'#a5a9ad')},'lock'+i))
  await Promise.all(spots.map(async([u,v],i)=>{const [x,z]=w(u,v);await s.used({x,z,r:1.9,label:'Cut the chain',when:()=>!fight.near(P.pos,4.5)});cut++;s.hold(true);P.yaw=P.goal=Math.atan2(x-P.pos.x,z-P.pos.z);P.draw(true);P.play(chop);await s.wait(.34);s.wait(.5).then(()=>s.hold(false)).catch(()=>{});for(let j=0;j<3;j++)fx.burst(new V(x,y+.9+.2*j,z),{count:12,color:'#ffd9a0',speed:4,life:.35});sfx.play('clash',{at:P,volume:.7,rate:.9});sfx.play('coins',{at:P,volume:.35,rate:.5,delay:.1});posts[i].group.visible=false;for(const q of folk)if(q.lot===i)up(q);s.tell(cut<3?'Free the prisoners':s.alive(men).length?'Kill the last guards':'',cut<3?`Cut the chains. ${cut} of 3`:'')
   if(cut===1){const l=s.alive(men).filter(e=>!e.aware);if(l.length)s.wait(.6).then(()=>s.rouse(l)).catch(()=>{})}}))
  await s.done(men);await s.say('ship_3');s.tell('Go back up on deck','');await s.used({x:O.x+11.6,z:O.z,r:2.2,label:'Go up'});walls();await s.fade(1);world.flood=1;s.ashore(HATCH-2.4,SZ,-PI/2)}

 // ================= 5 · burn it =================
 const burn=async s=>{
  await s.enter(HATCH-2.4,SZ,PI/2);for(const q of [...s.folk])s.gone(q);const c=await live(s),k=K(),F=c.fire;s.clear(.7);aboard(s);P.at(HATCH-2.4,SZ,PI/2);const rail=s.keep(board);s.off(rail);s.hud.fade(0);P.draw(true);music.set(null)
  Object.assign(F,{on:false,front:762,house:0});c.mast.rotation.z=0;c.ropes.visible=true;c.basket.rotation.z=0;c.lit=true
  // The last of them are still going over the side.
  const M=s.memo;for(let i=0;i<4&&!M.met;i++){const q=s.person({x:749+i*1.5,z:SZ-1.4-.5*(i%2),look:ragged(i+3)});strolls(q,[[747+i*.9,SZ-4.4]],{speed:1.5,then:()=>{s.tick(dt=>{if(!q.gone_&&(q.fx.gone.value+=dt*2)>=1)s.gone(q)})}})}
  if(M.met){c.basket.rotation.z=-1.45;c.lit=false;F.on=true;F.front=SHIP.hold;P.at(742.4,SZ,-PI/2);music.set('battle');Object.assign(window.feel.cam,{yaw:PI-.12,pitch:19,snap:2})}else{
  s.tell('Set the ship on fire','Tip over the big lamp.');await s.used({x:LAMP-1.1,z:SZ,r:1.9,label:'Push it over'});s.hold(true);P.at(LAMP-1.05,SZ,PI/2);P.draw(false);s.shot({pitch:9,yaw:212,distance:12.5,at:new V(LAMP-.4,DY,SZ),ahead:0,fog:[40,120],low:true,cut:true});k.act(P,[{t:.3,held:1,lean:-.05,wl:1,wr:1,hl:[.2,1.2,.36],hr:[-.2,1.2,.36]},{t:.62,lean:.42,hl:[.2,1.25,.62],hr:[-.2,1.25,.62],fr:[-.16,.12,-.5],fl:[.16,.09,.2]},{t:1.3,held:0,wl:0,wr:0,lean:0}],[],()=>land.knees.cast.get(P)?.off());await s.wait(.5);sfx.play('wood',{at:P,volume:.7,rate:.6});let q=0;await s.until(dt=>{q+=dt/.75;c.basket.rotation.z=-1.45*smooth(q)**1.6;return q>=1})
  c.lit=false;fight.shake=.25;sfx.play('beam_collapse',{at:P,volume:.7});for(let i=0;i<4;i++)fx.burst(new V(LAMP+1.6+i*.6,DY+.4,SZ+rnd(-1.5,1.5)),{count:40,color:'#ff9a3c',speed:5,up:3,fall:-.5,life:.9});F.on=true;F.front=LAMP+1.4;await s.wait(1.5);s.shot(null);s.hold(false);P.draw(true);Object.assign(window.feel.cam,{yaw:PI-.12,pitch:19,snap:2});music.set('battle');s.tell('Run to the front of the ship','The fire is coming after you.')}
  // ---- it comes after you ----
  const master=s.foe({name:'the master of the ship',hp:22,rest:[.6,1.2],pace:1.9,skilled:true,armored:true,patterns:[],look:{...DARK,robe:'#6a2a20',body:'#3a2c26',accent:'#c9a043',hat:'#2a2522',hair:'#d9d2c4',rim:'#ffd9a0',steel:'#f0e2c8',trail:'#ffb070',bare:true,lite:true,size:1.22,set:'Tally',weapon:'katana'}},M.met?736:733.6,SZ,{yaw:PI/2,name:'the master of the ship',greet:'',danger:0});s.still(master,master.yaw,true);master.fixed=true;master.struck=()=>'passed';const men=[],light=s.lamp(new V(),'#ff8a3c',2.2);let sore=0,came=M.met?5:0,mast=0,over=false,q=0
  const jump=(x,g)=>{const e=s.foe(came%2?'Recruit':'Duelist',x,SZ+g*4.2,{look:DARK,danger:0,yaw:g>0?PI:0,greet:''});e.fadeIn=.4;e.hp=e.max=came%2?1.6:2.4;men.push(e);came++;s.sends(e,x-1,SZ+g*1.6,{speed:3,run:.5});s.wait(.7).then(()=>s.rouse([e])).catch(()=>{});sfx.play('step_wood',{at:e,volume:.7})}
  const chase=s.tick(dt=>{F.front=Math.max(over?730.9:SHIP.hold,F.front-SHIP.fire*dt*(F.front-P.pos.x>9?2.2:1));light.p.set(F.front+.6,DY+2.2,SZ);sfx.bed?.('amb_fire',.8,{at:new V(F.front,DY,SZ)});fx.burst(new V(F.front+rnd(-.5,2),DY+rnd(.5,2.4),SZ+rnd(-4,4)),{count:2,color:'#ff9a4c',speed:1.6,up:3.4,fall:-.8,life:1.1,size:.08})
   if(P.pos.x>F.front-.45&&(sore-=dt)<=0){sore=.5;s.hurt(new V(F.front+1.5,DY,P.pos.z),SHIP.burn);fx.burst(fight.chest(P),{count:16,color:'#ff8a3c',speed:2.4,up:2,fall:-.6});P.pos.x=Math.max(729.4,P.pos.x-.5)}
   for(const [i,x] of [757.6,755.6,753.6,751.4,749.2].entries())if(came<=i&&F.front<x){jump(Math.min(F.front,P.pos.x)-rnd(2.4,4.5),i%2?1:-1)}
   // Her mast has burned through at the foot.
   if(!mast&&F.front<MAST+2.2){mast=.001;s.tell('Get out of the way','The mast is falling.');for(let i=0;i<4;i++)sfx.play('crack',{at:{pos:new V(MAST,DY+3,SZ)},volume:.8,rate:rnd(.5,.7),delay:i*.22})}
   if(mast>0&&mast<1){mast+=dt/2.5;const e=Math.min(1,mast)**2.4;c.mast.rotation.z=(PI/2-.03)*e;c.ropes.visible=mast<.3;if(mast>=1){fight.shake=.5;sfx.play('beam_collapse',{at:P,volume:1});sfx.play('slam',{at:P,volume:.8});for(let i=0;i<9;i++)fx.burst(new V(MAST-1.4*i-1,DY+.3,SZ+rnd(-.4,.4)),{count:16,color:i%2?'#ff9a4c':'#b09a7a',speed:4,up:2.4});const on=P.pos.x<MAST&&!P.dead&&(Math.abs(P.pos.z-SZ)<.85&&P.pos.x>MAST-14.5||Math.abs(P.pos.x-(MAST-9.6))<.9);if(on)s.hurt(new V(P.pos.x+1,DY,P.pos.z),Math.max(.1,Math.min(1.5,P.hp-.4)));for(const e of s.alive(men))if(Math.abs(e.pos.z-SZ)<.8&&e.pos.x<MAST)e.die?.(new V(-1,0,0),true);}}
   })
  // He waits in the bow, and he has all the time in the world. His men first.
  await s.until(()=>came>4&&!s.alive(men).length&&P.pos.x<748||M.met);s.tell('Kill the master of the ship','The fire waits behind you.');M.met=true
  // Nobody leaves the ship in this fight.
  const keep=s.tick(()=>{const e=master;if(e.dead!==undefined)return;const q=e.pos;q.x=clamp(q.x,730.6,SHIP.hold-.9);const w=(q.x>736.7?4.5:q.x>732?3.6:2.1);q.z=clamp(q.z,SZ-w,SZ+w)})
  delete master.struck;await chief(s,master,{name:'The Master of the Ship',sign:'人買',title:'Sloth’s man',at:{x:740,z:SZ},axis:[-1,0],hp:22,school:'Snake',waits:true,near:8.2,patience:99,lines:['The Master of the Ship: I am paid by the head.'],kit:{great:PYRE()}})
  keep();await s.until(()=>!land.lastcut.on);over=true;await s.until(()=>mast>=1);await s.wait(.5);s.tell('Jump into the water','');await s.used({x:BOW+.4,z:SZ,r:3.4,label:'Jump'})
  // ---- off the bow ----
  rail();s.hold(true);chase();P.draw(false);P.safe=9;F.front=730.4;hang(s);const from=P.pos.clone();land.knees.cast.get(P)?.off();s.shot({pitch:1,yaw:-113,distance:21,at:new V(728.4,1.9,SZ-.4),ahead:0,fog:[60,170],low:true,cut:true});for(const e of s.alive())s.drop(e)
  P.yaw=P.goal=P.headYaw=-PI/2;k.act(P,[{t:.18,held:1,down:.35,lean:.5,wl:1,wr:1,hl:[.4,.9,-.3],hr:[-.4,.9,-.3]},{t:.42,down:-.05,lean:.15,hl:[.55,1.7,.2],hr:[-.55,1.75,.25],fl:[.13,.3,.42],fr:[-.13,.05,-.45],tr:1},{t:1.1,down:.4,lean:.6,hl:[.6,1.5,-.1],hr:[-.6,1.5,0],fl:[.14,.45,.3],fr:[-.14,.35,-.1]}]);q=0;fight.slow=.8;sfx.play('dash',{at:P,volume:.6})
  await s.until(dt=>{q+=dt;const u=Math.max(0,q-.22);P.pos.set(from.x+(BOW-.4-from.x)*Math.min(1,q/.25)-5.6*u,DY+(q<.22?.9*smooth(q/.22):.9+3.4*u-5.4*u*u),from.z+(SZ-from.z)*Math.min(1,q));return P.pos.y<-1.1});P.hide(true);for(let i=0;i<4;i++)world.ripple(P.pos.x+rnd(-.5,.5),P.pos.z+rnd(-.5,.5));for(let i=0;i<3;i++)fx.burst(new V(P.pos.x,.2,P.pos.z),{count:34,color:'#9fb4bd',speed:3.4,up:4,fall:6,life:.9,size:.1});sfx.play('wade',{at:P,volume:1,rate:.65});sfx.play('thump',{at:P,volume:.7,rate:.7});await s.wait(1.5);await s.fade(1)
  // ================= the boats come back =================
  land.knees.cast.get(P)?.off();delete P.settle;P.hide(false);s.shot(null);s.place(X+1.7,Z-3.8,0);P.draw(false);music.set('silent');s.after();
  const walk=(i,x0,z0,x1,z1,o)=>strolls(s.person({x:x0,z:z0,yaw:PI,look:ragged(i,o)}),[[x1,z1]],{speed:rnd(.7,1.1)});walk(1,X-6,Z+2,X-4.6,Z-7);walk(2,X-7,Z+.6,X-7.4,Z-5);walk(3,X+7,Z-1.5,X+5.2,Z-8);walk(5,X+8,Z-2.4,X+9,Z-7.4);
  // Two who had not counted on it.
  const one=puppet(s.person({x:X-2.5,z:Z-4.4,look:ragged(6)}),PI/2+.2),two=puppet(s.person({x:X-1.86,z:Z-4.3,look:dress('woman',3)}),-PI/2+.2);k.act(one,[{t:.01,held:1,...k.DOWN,lean:.24,bow:.3,hl:[.2,1,.5],hr:[-.2,.9,.52],wl:1,wr:1}]);k.act(two,[{t:.01,held:1,...k.DOWN,lean:.3,bow:.5,hl:[.18,.95,.5],hr:[-.18,1.02,.5],wl:1,wr:1}]);for(const [x,z,i] of [[X-9.4,Z-3.8,8],[X+3.6,Z-5.6,11],[X+4.6,Z-4.8,14]])s.person({x,z,yaw:0,look:i===14?dress('child',2):ragged(i),work:'Idle_Loop'}).face0=0
  s.shot({pitch:8,yaw:180,distance:12.5,at:new V(X,H(X,Z-4),Z-3.6),ahead:0,fog:[60,190],cut:true});await s.wait(.4);await s.fade(0);await s.wait(1.6);await s.say('ship_5');await s.wait(3);s.shot(null);s.hold(false)}

 return {id:'ship',sin:'Sloth',name:'The Low Pier',title:'The black ship',at:[X,Z],r:20,reach:26,leash:74,back:[X-4,Z-12],text:'Go to the low pier',why:'Full boats go out from there at night. Empty ones come back.',first:'Take one of his boats first.',
  clear:[[X,Z-4,13]],note:'The black ship never sailed. It lay in the bay and ate what the boats brought. Now it burns, and the boats came back with people in them.',place:build,parts:[boat,climb,deck,hold,burn]}
}
