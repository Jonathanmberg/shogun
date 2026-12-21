// SLOTH: Soen, the Still Water. "The Drowned Gate" (plan/arenas.md §5, plan/arena-sloth.png).
// A fishermen's shrine whose great sea torii now stands in the water. He sits on his rock at the tide line and has not
// moved in so long the crabs walk over him. Wet black sand, a flat rock shelf, still tide pools with violet wisps.
// Coordinates are metres from the ring centre (RC); heights are above the ground at RC. face N: the sea is the backdrop.
import * as THREE from 'three'
import {extras,drape,flight,kerb,seaTorii,crag,rocks,stillWater,lightPool,shimenawa,shide,toro,rng,put} from './cparts.js'
const PI=Math.PI,V=THREE.Vector3,VIOLET='#9a62d8'
const POOLS=[[-8,-12.5,1.1],[7,-13,1],[-14,-6.5,.9],[14.5,-9.5,1],[-4,-14.5,.8]]
export function build(c,k){
 const b=c.b,X=extras(b),st=k.state,here=st==='present',fx=c.land.effects,P=c.land.player,rnd=rng(23),sea=-k.y
 const gy=(x,z)=>c.land.map.height(k.X+x,k.Z+z)-k.y
 // ---- the floor: wet black sand, a flat rock shelf breaking through toward the water ----
 k.at(0,0,0,0)
 const sand=[new THREE.Color('#2c3033'),new THREE.Color('#34383a'),new THREE.Color('#3d403f'),new THREE.Color('#26292c')]
 drape(b,26,26,.8,(x,z)=>{const d=Math.hypot(x,z*1.1);if(d>12.6||b.ground(x,z)<sea+.05)return null;const n=Math.sin(x*.7+z*.3)+Math.sin(z*1.7)*.6+Math.sin(x*2.3-z*1.1)*.3;return sand[n>1?2:n>.2?1:n<-.9?3:0]})
 // the shelf: flat slabs barely proud of the sand (walk straight over them)
 for(let i=0;i<14;i++){const x=-7+rnd()*14,z=-9.6+rnd()*5,r=.6+rnd()*.9;const g=crag(r,i*3);g.scale(1,.05,1);b.add(g,i%2?'#4a4e50':'#555957',x,b.ground(x,z)+.01,z,[0,i,0],.3)}
 // ripple marks the tide left, and strands of weed along them
 for(let i=0;i<9;i++){const z=-7.4+i*.42+.1*Math.sin(i);for(let j=0;j<5;j++){const x=-11+j*5+2*Math.sin(i*1.7+j);b.box(x,b.ground(x,z)+.01,z,2.4,.015,.05,i%3?'#454949':'#3e4a3e',[0,.05*Math.sin(i+j),0],b.parts)}}
 // driftwood and shells along the beach, kept out of the ring
 for(let i=0;i<16;i++){const a=PI*(1.05+.9*rnd()),r=11+rnd()*5,x=Math.cos(a)*r,z=Math.sin(a)*r*.9;if(b.ground(x,z)<sea+.1)continue;const L=.6+rnd()*1.6;b.add(new THREE.CylinderGeometry(.04+.04*rnd(),.07,L,6).rotateZ(PI/2),i%2?'#8a8070':'#6e665a',x,b.ground(x,z)+.05,z,[0,rnd()*PI,0],.4)}
 // ---- the foam at the waterline: where the sand meets the sea, a ribbon of pale letters ----
 {const pts=[];for(let x=-26;x<=26;x+=1){let z=-4;while(z>-26&&b.ground(x,z)>=sea)z-=.25;if(z>-25.9)pts.push([x,z+.12])}
  for(let i=0;i<pts.length-1;i++){const [ax,az]=pts[i],[bx,bz]=pts[i+1];if(Math.hypot(bx-ax,bz-az)>3)continue;const g=new THREE.PlaneGeometry(Math.hypot(bx-ax,bz-az)+.1,.55).rotateX(-PI/2).rotateY(-Math.atan2(bz-az,bx-ax)).translate((ax+bx)/2,sea+.04,(az+bz)/2),C=[],cc=new THREE.Color('#cfe6e6'),p=g.attributes.position;for(let j=0;j<p.count;j++){const f=.22+.12*Math.sin(i*1.3+j);C.push(cc.r*f,cc.g*f,cc.b*f)}g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));const q=g.toNonIndexed();q.applyMatrix4(b.at);q.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(q.attributes.position.count*2),2));X.pool.push(q)}}
 // ---- the sea torii, standing in the water ----
 k.at(0,-21,0,sea);seaTorii(b,7,6.5,{color:'#9b4a3a',foot:b.ground(0,0)-.3,water:0})
 // Warm light catches the vermilion along the front edges (pillars, tie beam, under-beam), so it reads red at 36 m, not as a black gate.
 {k.at(0,-21,0,sea);const rc=st==='closed'?'#5a2820':here?'#c4553c':'#8a3a2a',H=6.5
  for(const s of [-1,1])for(const e of [-1,1])b.add(new THREE.BoxGeometry(.05,H-.7,.04),rc,s*3.5+e*.27,(H-.7)/2+.05,.33,[0,0,s*-.02],0,b.lit)
  b.add(new THREE.BoxGeometry(8.4,.04,.04),rc,0,H-1.55-.15,.14,[0,0,0],0,b.lit).add(new THREE.BoxGeometry(9,.04,.04),rc,0,H-.46-.12,.23,[0,0,0],0,b.lit)}
 if(st!=='closed')for(const s of [-1,1]){k.at(s*3.5,-21,0,sea);lightPool(X,b,here?2.2:1.2,'#e6b48a',here?.5:.2,.06,true)}
 // a rope still hangs from the tie beam, rotted to half its length
 k.at(0,-21,0,sea);b.add(new THREE.CylinderGeometry(.07,.07,3.2,7).rotateZ(PI/2),'#8c7c58',-1.2,6.5-1.75,.2,[0,0,.12],.4);for(let i=0;i<3;i++)shide(b,-2.2+i*.9,6.5-1.85-.05*i,.22,0,1.2)
 // ---- his rock: a flat seat at the tide line and the boulder he leans on ----
 k.at(0,-11.8,0)
 {const g=crag(.62,5);g.scale(1.1,.42,.9);b.add(g,'#5e6260',0,.2,-.18,[0,.4,0],.35)
  rocks(b,[[0,.55,-1.1,.95,8,1.15],[-1.05,.25,-.75,.62,12,.85],[1.05,.2,-.95,.55,16,.8],[.4,.1,-1.9,.75,20,.7],[-.6,.05,.6,.28,22,.5]],['#565a5d','#4d5154','#5f6366'])
  // barnacles and weed over the seaward side
  for(let i=0;i<22;i++){const a=PI*(1.1+.8*(i/22)),r=.95+.1*(i%3);b.add(new THREE.DodecahedronGeometry(.04+.025*(i%3)),i%4?'#9a9b93':'#4e6a52',Math.cos(a)*r*.9,.2+.5*((i*7)%5)/5,-1.1+Math.sin(a)*r*.6,[i,i,0],.5)}
  // the rod, wedged in a crack and leaning out over the water, its line down into the sea
  b.add(new THREE.CylinderGeometry(.018,.035,4.6,6),'#8a7a52',.9,1.6,-2.2,[-1.05,0,-.15],.3)
  b.add(new THREE.CylinderGeometry(.004,.004,3.4,3),'#c8c8c0',1.2,1.75,-5.6,[.25,0,0],0)
  if(st==='closed'){k.at(.05,-11.95,0,gy(.05,-11.95)+.44);b.sandals();k.sign(0,-11.8,'Look at the rock')}
  else if(st==='present'){k.at(.6,-11.2,.5);b.sandals()}
  else{k.at(.7,-11.3,.5);b.sandals();k.at(.9,-13.2,0);b.add(new THREE.CylinderGeometry(.02,.03,1.4,6),'#8a7a52',0,.1,0,[0,.6,PI/2],.3)}}
 // a cup and a jar beside the rock, gone dry
 k.at(-.9,-11.2,0);b.add(new THREE.SphereGeometry(.17,9,7).scale(1,1.25,1),'#5d4a3d',0,.18,0,[0,0,0],.4).add(new THREE.CylinderGeometry(.045,.035,.06,9),'#d8d0b8',.3,.03,.12)
 // crabs: on the rocks, the sand and the stones of the pools
 const crab=(x,z,y,a,s=1)=>{k.at(x,z,a,y);const R='#8f4a3a';b.box(0,0,0,.17*s,.06*s,.12*s,R,undefined,b.parts);for(const sx of [-1,1]){for(let j=0;j<3;j++)b.box(sx*.11*s,0,-.04*s+j*.04*s,.1*s,.015*s,.015*s,'#7a3c30',[0,0,sx*-.5],b.parts);b.box(sx*.08*s,.02*s,.09*s,.05*s,.04*s,.06*s,R,undefined,b.parts)}}
 for(const [x,z,dy] of [[.3,-12.7,1.2],[-1,-12.4,.8],[1.2,-12.6,.65],[-.2,-11.6,.42],[-7.3,-11.6,0],[6.2,-12.3,0],[-13.4,-5.8,0],[3.5,-11.2,0]])crab(x,z,gy(x,z)+dy,x*3)
 // ---- tide pools: still water among wet rocks ----
 POOLS.forEach(([x,z,r],i)=>{k.at(x,z,i);stillWater(X,b,r,40+i*5,{color:'#4b6a78'});k.at(x,z,i);const n=3+(i%2);rocks(b,Array.from({length:n},(_,j)=>{const a=j/n*2*PI+i;return [Math.cos(a)*(r+.75),b.ground(Math.cos(a)*(r+.75),Math.sin(a)*(r+.6))+.02,Math.sin(a)*(r+.6),.35+.15*((i+j)%3),i*5+j,.75]}),['#454b4e','#3d4346','#50565a'])})
 // ---- the west: a driftwood lean-to with a mat and a pot ----
 k.at(-11,-8.4,.35);b.shed(3.4,2.6,1.9,'#7a6a52');for(let i=0;i<5;i++)b.box(-1.6+i*.8,Math.min(0,b.ground(-1.6+i*.8,-1.45))-.25,-1.45,.16,2.45,.14,i%2?'#8a8070':'#6e665a',[.32,0,.05*(i-2)])
 b.box(-.3,.01,.2,1.8,.04,1,'#8a7a52').add(new THREE.SphereGeometry(.22,9,6,0,2*PI,0,PI/2).rotateX(PI),'#3a3632',.9,.24,.6).box(.9,0,.6,.5,.06,.5,'#4a3a2c')
 // ---- the east: a boat rotting on the strand, nets on racks, the strand lamps, the marker stone ----
 k.at(13.5,-5.5,.5);b.boat(4.5,'#5b4636');b.box(.55,.35,.4,.06,.06,2.2,'#6e665a',[.2,.3,0])
 k.at(15,4,0);b.fishRack(3);k.at(17.4,4.2,.3);b.fishRack(2.4)
 for(const z of [-.1,2.6]){k.at(13.5,z,PI/2);b.post(0,0,2.5,.08,'#4a3a2c');b.box(0,2.42,.25,.08,.08,.6,'#4a3a2c');b.box(0,1.85,.5,.04,.5,.04,'#2a2420');b.lamp(0,1.75,.5,'#ffcf8a');b.box(0,1.58,.5,.3,.04,.3,'#3a2e24');b.round(0,0,.12);lightPool(X,b,2.2,'#ffcf8a',.4)}
 k.at(12.2,3.4,-.4);b.box(0,0,0,.6,.12,.5,'#6c6b65').box(0,.1,0,.38,1.15,.24,'#7b7a74',[0,0,.03]).box(0,1.2,0,.42,.1,.28,'#6c6b65');b.round(0,0,.35)
 // ---- the north-west: the cairn the fishermen keep ----
 k.at(-14,5,0);b.cairn(1.1);k.at(-13.2,5.6,0);b.cairn(.6)
 // ---- the south, behind you: a rope of knots on posts, stone steps up the bluff to a hokora and a grave with no name ----
 {const xs=[-10,-6.8,-3.6,-1.5,1.5,3.6,6.8,10],ys=[];for(const x of xs){k.at(x,12.5,0);const h=1.15+.15*Math.sin(x);b.post(0,0,h,.08,'#5a5046');b.round(0,0,.12);ys.push([x,b.origin.y-k.y+h-.12])}
  k.at(0,12.5,0,0);for(let i=0;i<xs.length-1;i++){if(i===3)continue;const [ax,ay]=ys[i],[bx,by]=ys[i+1],n=6
   for(let j=0;j<n;j++){const t0=j/n,t1=(j+1)/n,sag=t=>.32*Math.sin(t*PI),A=new V(ax+(bx-ax)*t0,ay+(by-ay)*t0-sag(t0),0),B=new V(ax+(bx-ax)*t1,ay+(by-ay)*t1-sag(t1),0),d=B.clone().sub(A);const g=new THREE.CylinderGeometry(.035,.035,d.length()+.02,5);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),d.normalize()));b.add(g,'#a89468',(A.x+B.x)/2,(A.y+B.y)/2,0,[0,0,0],.3)}
   b.add(new THREE.SphereGeometry(.1,7,5),'#968458',(ax+bx)/2,(ay+by)/2-.34,0)}}
 k.at(0,13.2,PI,0);{const base=b.low(0,-.25,1.4,.25),end=b.ground(0,-6.3),n=Math.ceil((end-base)/.19),top=flight(b,n,(end-base)/n,6.05/n,2.4,{base,curb:.22})
  k.at(-.9,20.6,PI);b.hokora();k.at(1.05,20.5,PI);b.grave(1,'#8f8b80');k.at(1.05,19.7,0);b.add(new THREE.CylinderGeometry(.06,.05,.14,8),'#d8d0b8',0,.07,0)}
 // ---- violet wisps over the pools; more of them while he is here ----
 const rate=here?4:st==='fallen'?.6:2;let t0=0
 c.tick(dt=>{const d=Math.hypot(P.pos.x-k.X,P.pos.z-k.Z);if(d>40)return;t0-=dt;if(t0>0)return;t0=1/rate
  const [x,z,r]=POOLS[Math.floor(Math.random()*POOLS.length)],a=Math.random()*2*PI,q=Math.random()*r
  fx.burst(new V(k.X+x+Math.cos(a)*q,k.y+gy(x,z)+.3+Math.random()*.6,k.Z+z+Math.sin(a)*q),{count:1,color:VIOLET,speed:.15,up:.18,fall:-.05,life:3,size:.09,spread:.2})})
 X.finish()
}
