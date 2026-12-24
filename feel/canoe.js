// Canoes lie along every shore. W paddles, the cursor steers, E steps ashore. The one you used stays where you left it.
import * as THREE from 'three'
import {glyphs} from './ascii.js'
import {move,wrap,follow} from './fighter.js'
import {state,save} from './state.js'
import {onPad,padName} from './keys.js'
const V=THREE.Vector3,SPEED=11.5
export const sit=move([[9,'Crouch_Idle_Loop',.4,.4]],{stay:true,grip:0,fade:.25,loop:false})
let parts=null
// A narrow hull hollowed from one log, with both ends turned up.
function hull(){
 if(parts)return parts;const P=[],I=[],n=22,k=9,L=5.4,half=u=>.43*Math.pow(Math.max(0,1-Math.abs(u)**2.6),.62)+.012,lift=u=>.34*Math.abs(u)**4
 const skin=(inner)=>{const o=P.length/3;for(let i=0;i<=n;i++){const u=-1+2*i/n,w=half(u)-(inner?.05:0);for(let j=0;j<=k;j++){const a=-1+2*j/k;P.push(Math.max(-9,w)*Math.sin(a*1.45)/Math.sin(1.45),lift(u)+(inner?.12:0)+(.36-(inner?.12:0))*(1-Math.cos(a*1.45))/(1-Math.cos(1.45)),u*L/2)}}for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=o+i*(k+1)+j;I.push(a,a+k+1,a+1,a+1,a+k+1,a+k+2)}}
 skin(false);skin(true);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(P.length/3*2),2))
 const rail=s=>{const pts=[];for(let i=0;i<=n;i++){const u=-1+2*i/n;pts.push(new V(s*half(u),lift(u)+.365,u*L/2))}return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,.026,5)}
 const std=(color,o={})=>glyphs(new THREE.MeshStandardMaterial({color,roughness:1,side:THREE.DoubleSide}),{cell:[.034,.055],space:'rest',gap:.2,...o})
 parts={wood:std('#7a5f45'),edge:std('#b99a70'),g,rails:[rail(1),rail(-1)],seat:new THREE.BoxGeometry(.72,.05,.2),shaft:new THREE.CylinderGeometry(.016,.018,1.35,7),blade:new THREE.BoxGeometry(.15,.46,.022)};return parts
}
function paddle(){const h=hull(),g=new THREE.Group(),a=new THREE.Mesh(h.shaft,h.edge),b=new THREE.Mesh(h.blade,h.edge);b.position.y=-.86;g.add(a,b);g.traverse(o=>o.castShadow=true);return g}
export function canoe(){const h=hull(),g=new THREE.Group();g.add(new THREE.Mesh(h.g,h.wood),...h.rails.map(r=>new THREE.Mesh(r,h.edge)));for(const z of [-1.15,1.2]){const s=new THREE.Mesh(h.seat,h.edge);s.position.set(0,.31,z);g.add(s)}g.traverse(o=>{o.castShadow=o.receiveShadow=true});g.oar=paddle();g.oar.rotation.set(Math.PI/2-.1,0,.06);g.oar.position.set(.12,.36,.2);g.add(g.oar);return g}
export function canoes(land){
 const P=land.player,world=land.world,map=land.map,hud=land.hud,fx=land.effects,way=land.way,near=new Map();let ride=null,time=0
 const key=m=>m.own?'own':way.moor.indexOf(m),wet=(x,z)=>x>10&&z>10&&x<map.width-10&&z<map.depth-10&&map.height(x,z)<-.28
 // A tied canoe lies in water along its whole length, never with its stern up the bank.
 const afloat=m=>{if(m.at_)return m.at_;const f=[Math.sin(m.yaw),Math.cos(m.yaw)],r=[f[1],-f[0]],deep=(t,w)=>{let worst=-9;for(let u=-2.8;u<=2.8;u+=.4)for(const v of [-.5,0,.5])worst=Math.max(worst,map.height(m.x+f[0]*(t+u)+r[0]*v,m.z+f[1]*(t+u)+r[1]*v));return worst}
  let best=0,low=9;for(let t=0;t<9;t+=.3){const h=deep(t);if(h<low){low=h;best=t}if(h<-.3){best=t;break}}return m.at_=[m.x+f[0]*best,m.z+f[1]*best]}
 // How far off you can take it: from the last place you can still stand, whatever the shore looks like there.
 const foot=(x,z)=>world.deckAt(x,z)||map.height(x,z)>-.4&&map.open(x,z)&&!map.stop?.(x,z)
 // Real shore counts, not a ledge you cannot walk out to.
 const grab=(x,z)=>{for(const deep of [[0,1.5,3],[0]])for(let d=.5;d<13;d+=.5)for(let k=0;k<24;k++){const a=k*.2618;if(deep.every(o=>foot(x+Math.sin(a)*(d+o),z+Math.cos(a)*(d+o))))return Math.max(5.5,d+3.2)}return 5.5}
 const own=()=>state.canoe&&{x:state.canoe[0],z:state.canoe[1],yaw:state.canoe[2],own:true}
 const board=m=>async()=>{
  const k=key(m),b=near.get(k);if(!b)return;near.delete(k);land.uses=land.uses.filter(u=>u!==b.use);if(m.own)state.canoe=null;else near.set(k,{gone:true})
  P.draw(false);P.noDraw=P.rooted=P.away=true;P.poised=false;P.pressed=P.queued=null;P.play(sit);ride={mesh:b.mesh,x:b.mesh.position.x,z:b.mesh.position.z,yaw:b.mesh.rotation.y,v:0,turn:0,beat:0,side:1,on:0,moor:k,back:m.own?[m.x,m.z,m.yaw]:null};P.boat={from:[P.pos.x,P.pos.z]}
  ride.mesh.oar.position.set(0,0,0);ride.mesh.remove(ride.mesh.oar);land.scene.add(ride.mesh.oar);P.yaw=P.headYaw=P.goal=ride.yaw;place();if(!state.flags.paddled){state.flags.paddled=true;hud.hint(onPad()?'<b>'+padName('move')+'</b> Paddle where you push it':'<b>W</b> Paddle toward the cursor');land.after(7,async()=>hud.hint(null))}
 }
 // The closest dry place within a step or two.
 const bank=()=>{for(let r=1;r<5.6;r+=.6)for(let k=0;k<16;k++){const a=ride.yaw+k*.3927,x=ride.x+Math.sin(a)*r,z=ride.z+Math.cos(a)*r;if(world.deckAt(x,z)||map.height(x,z)>-.12&&map.open(x,z)&&!map.stop?.(x,z)){const p={x,z};world.push(p,.4);if(world.open(p.x,p.z))return [p.x,p.z]}}return null}
 const end=at=>{const r=ride;ride=null;P.boat=null;P.noDraw=P.rooted=P.away=false;delete P.after;P.lift=0;P.stop(.25);P.safe=.4;hud.hint(null);land.scene.remove(r.mesh.oar);if(near.get(r.moor)?.gone&&r.moor!=='own')near.delete(r.moor);if(at){land.scene.remove(r.mesh);const o=near.get('own');if(o){land.scene.remove(o.mesh);land.uses=land.uses.filter(u=>u!==o.use);near.delete('own')}state.canoe=[r.x,r.z,r.yaw];P.at(at[0],at[1],Math.atan2(at[0]-r.x,at[1]-r.z));save()}
  // You never got ashore: your own canoe lies where you took it, or an island could keep you.
  else{land.scene.remove(r.mesh);if(r.back&&!state.canoe)state.canoe=r.back}}
 const step={boat:true,label:()=>'Step ashore',act:async()=>{const b=ride&&bank();if(b)end(b)}}
 const place=()=>{const r=ride,y=world.u.tide.value-.16+.045*Math.sin(time*1.5)+.02*Math.sin(time*2.7);r.mesh.position.set(r.x,y,r.z);r.mesh.rotation.set(.018*Math.sin(time*1.3)-.02*r.v/SPEED,r.yaw,.03*Math.sin(time*1.1)-r.turn*.07);const px=P.pos.x,py=P.pos.y,pz=P.pos.z;P.pos.set(r.x-Math.sin(r.yaw)*.35,y+.02,r.z-Math.cos(r.yaw)*.35);P.goal=r.yaw
  // A boat taken from the top of a bank drops metres in one frame: his clothes go with him, and the floor they rest on is the boat, not the bank he left.
  for(const c of P.cloths)c.floor=y
  if(Math.hypot(P.pos.x-px,P.pos.y-py,P.pos.z-pz)>.6){P.sure=null;for(const c of P.cloths)c.first=true}}
 land.canoe={afloat,grab,foot,get on(){return !!ride},get ride(){return ride},drop(){if(ride)end(null)},ashore(){return ride&&Math.abs(ride.v)<6&&bank()?step:null}}
 // The paddle goes in, pulls back and comes out. Both hands follow it.
 P.paddle=()=>{
  const r=ride;if(!r)return;const c=r.beat%1,pull=c<.55,q=pull?c/.55:(c-.55)/.45,k=r.on,s=r.side,fwd=(pull?.75-1.25*q:-.5+1.25*q)*k+.25*(1-k),dip=(pull?Math.sin(q*Math.PI)**.5:-.0)*k,f=new V(Math.sin(r.yaw),0,Math.cos(r.yaw)),x=new V(Math.cos(r.yaw),0,-Math.sin(r.yaw)),o=P.pos.clone().addScaledVector(f,.35)
  const top=o.clone().addScaledVector(x,s*(.02+.1*(1-k))).addScaledVector(f,fwd*.35+.1).setY(P.pos.y+1.16),low=o.clone().addScaledVector(x,s*(.62-.1*(1-k))).addScaledVector(f,fwd).setY(P.pos.y+.16-.3*dip+(pull?0:.2*Math.sin(q*Math.PI)*k)+.28*(1-k)),d=low.clone().sub(top).normalize(),oar=r.mesh.oar
  oar.quaternion.setFromUnitVectors(new V(0,-1,0),d);oar.position.copy(top).addScaledVector(d,.64);const A=s>0?'R':'L',B=s>0?'L':'R';P.arm(A,top,x.clone().multiplyScalar(-s).add(new V(0,-.4,0)));P.arm(B,top.clone().addScaledVector(d,.62),x.clone().multiplyScalar(s).add(new V(0,-.5,0)))
 }
 land.systems.push(dt=>{
  time+=dt;const p=P.pos
  // Put out the canoes that are close enough to see.
  land.canoeT=(land.canoeT||0)-dt;if(land.canoeT<=0){land.canoeT=.5;const list=way.moor.map(m=>m);const o=own();if(o)list.push(o)
   for(const m of list){const k=key(m),d=Math.hypot(m.x-p.x,m.z-p.z),b=near.get(k);if(!b&&d<62){const mesh=canoe(),at=m.own?[m.x,m.z]:afloat(m);mesh.position.set(at[0],-.13,at[1]);mesh.rotation.y=m.yaw;land.scene.add(mesh);const use={x:at[0],z:at[1],r:grab(at[0],at[1]),label:()=>'Take the canoe',when:()=>!ride&&!land.quiet,act:board(m)};land.uses.push(use);near.set(k,{mesh,use})}else if(b&&d>80){near.delete(k);if(b.mesh){land.scene.remove(b.mesh);land.uses=land.uses.filter(u=>u!==b.use)}}}}
  for(const b of near.values())if(b.mesh&&b.mesh.position.distanceToSquared(p)<900){b.mesh.position.y=-.13+world.u.tide.value+.035*Math.sin(time*1.4+b.mesh.position.x);b.mesh.rotation.z=.025*Math.sin(time*1.1+b.mesh.position.z)}
  // (Taken off again, not set to nothing: what lies under it is how he eats and everything else he does by habit.)
  if(!ride){if(Object.hasOwn(P,'after'))delete P.after;return}
  if(P.dead)return end(null)
  // With a stick you point where you want to go: the bow comes round first, and only then does the boat go off at full speed.
  const r=ride,s=land.busy?{}:land.steer(),aim=s.aim,round=s.stick?Math.abs(wrap(Math.atan2(aim.x,aim.z)-r.yaw)):0,want=s.on?(round>1.1?.25:1)*(s.stick||1):s.back?-.35:0
  if(s.on&&aim&&Math.hypot(aim.x,aim.z)>.8){const d=wrap(Math.atan2(aim.x,aim.z)-r.yaw);r.turn+=(Math.max(-1,Math.min(1,d*1.6))-r.turn)*follow(.22,dt)}else r.turn*=1-follow(.5,dt)
  r.yaw+=r.turn*dt*(.75+.75*Math.min(1,Math.abs(r.v)/4));r.on+=(Math.abs(want>0?1:want?1:0)-r.on)*follow(.18,dt)
  const was=r.beat;if(want){r.beat+=dt*(want>0?.92:.7);if(Math.floor(r.beat)>Math.floor(was)&&Math.floor(r.beat)%3===0)r.side*=-1}
  // Each stroke pushes, and the water takes it back.
  const push=want>0?(r.beat%1<.55?1.35:.55)*want:want;r.v+=(push*SPEED*(want?1:0)-r.v)*follow(want?1.05:2.1,dt);r.v=Math.min(SPEED*1.1,r.v)
  const f=[Math.sin(r.yaw),Math.cos(r.yaw)],go=(x,z)=>wet(x+f[0]*1.9*Math.sign(r.v||1),z+f[1]*1.9*Math.sign(r.v||1))&&wet(x,z),nx=r.x+f[0]*r.v*dt,nz=r.z+f[1]*r.v*dt
  if(go(nx,nz)){r.x=nx;r.z=nz}else if(wet(nx,r.z)&&go(nx,r.z)){r.x=nx;r.v*=1-follow(.5,dt)}else if(wet(r.x,nz)&&go(r.x,nz)){r.z=nz;r.v*=1-follow(.5,dt)}else r.v*=1-follow(.08,dt)
  const q={x:r.x,z:r.z};world.push(q,.55);if(wet(q.x,q.z)){r.x=q.x;r.z=q.z}
  place();P.safe=Math.max(P.safe,.5);P.after=P.paddle
  r.wake=(r.wake||0)-Math.abs(r.v)*dt;if(r.wake<0){r.wake=1.5;world.ripple(r.x-f[0]*2.2,r.z-f[1]*2.2);world.ripple(r.x+f[0]*2.1,r.z+f[1]*2.1)}
  if(want>0&&Math.floor(was*2)!==Math.floor(r.beat*2)&&r.beat%1<.55){const x=r.x+f[1]*r.side*.65,z=r.z-f[0]*r.side*.65;world.ripple(x,z);fx.burst(new V(x,.1,z),{count:7,color:'#b9d0d8',speed:1.1,up:1.2,life:.4,size:.06})}
 })
}
