// WRATH: Isamu, the Broken Gate. "The Gate That Held" (plan/arenas.md §2, plan/arena-wrath.png).
// A frontier fort gate that was told to hold. The yagura gatehouse stands half burnt, its west half fallen in, one door
// thrown out onto the road and the other hanging. Inside: the yard where thirty-one men died, their grave posts in two
// blocks, the name board, the drum, two field-hospital tents nobody uses any more, and the sea cliff to the south-east.
// RC = (1225, 935.5). The road comes down from the north through the gate; Isamu walks in along it (stories.js).
// Lanterns on the gatehouse light one by one as he comes down the road.
import * as THREE from 'three'
import {drape,disc,seg,sag,chochin,slip,stair,stud,pool,hash,clearings,IRON,DARK,WOOD,TILE,STONE,ROPE,PAPER} from './craft.js'
import {glow} from '../structures.js'
const PI=Math.PI
// The name board's E point (stories.js reads ARENAS.Wrath.board), in front of the board outside the ring margin.
export const patch={board:[6.3,-9.3]}
const CHAR='#2f2a26',BURNT='#3a312b',TIMBER='#4f4033',EARTH='#4a4237'

// An arrow stuck in wood: shaft along local direction (dx,dy,dz) out of the surface, fletching at the end.
function arrow(b,x,y,z,dx,dy,dz,L=.7){const n=Math.hypot(dx,dy,dz)||1,ux=dx/n,uy=dy/n,uz=dz/n,e=[x+ux*L,y+uy*L,z+uz*L];seg(b,[x,y,z],e,.018,'#8a7a5c')
 for(let i=0;i<2;i++){const k=.06+i*.05;seg(b,[e[0]-ux*k,e[1]-uy*k+.035,e[2]-uz*k],[e[0]-ux*(k+.1),e[1]-uy*(k+.1)+.035,e[2]-uz*(k+.1)],.04,'#cfc6b0')}}
// A volley's worth stuck into a face: n arrows around (x,y,z), coming from direction (dx,dz) (they point back out).
function arrowsIn(b,n,x,y,z,dx,dz,spread=.5,seed=1){for(let i=0;i<n;i++){const u=hash(seed+i*3.3)-.5,v=hash(seed+i*7.1)-.5;arrow(b,x+u*spread*Math.abs(dz||1)*(dz?1:0),y+v*spread*1.6,z+u*spread*(dx?1:0),dx+.25*(hash(seed+i)-.5),.12+.3*hash(seed+i*5),dz+.25*(hash(seed+i*2)-.5),.55+.25*hash(i))}}
// A wooden grave post (sotoba): a tall plank with a notched top, ink down its face, a low mound at its foot.
function sotoba(b,h=1.3,{helmet=false,lean=0,seed=0,fresh=false}={}){
 b.settle(.4,.5,.4)
 b.add(new THREE.SphereGeometry(.42,8,5,0,2*PI,0,PI/2).scale(1,.32,1.35),fresh?'#4d4134':'#463d33',0,-.02,.1,[0,0,0],.3)
 b.box(0,-.1,0,.15,h+.1,.035,fresh?'#9c8b6c':'#857558',[lean,0,lean*.4])
 for(let i=0;i<4;i++)b.box(0,h-.12-i*.07,0,.17-.015*i,.03,.04,'#6e604a',[lean,0,lean*.4])
 b.add(new THREE.ConeGeometry(.1,.14,4).rotateY(PI/4),'#857558',lean*.1,h+.06,0,[lean,0,lean*.4])
 for(let i=0;i<5;i++)b.box(0,h*.25+h*.13*i,.02,.04,.07+.05*hash(seed+i),.006,'#2b2724',[lean,0,lean*.4])
 if(helmet){b.add(new THREE.SphereGeometry(.2,10,6,0,2*PI,0,PI/2),'#4a4b4c',lean*h*.9,h+.03,0,[lean,0,0],.3);b.add(new THREE.CylinderGeometry(.27,.29,.035,12),'#3e3f40',lean*h*.9,h+.03,0,[lean,0,.15]);b.box(lean*h*.9,h+.13,.17,.18,.09,.02,'#8a7440',[.3,0,0])}
 if(hash(seed*3.1)<.4)b.add(new THREE.CylinderGeometry(.04,.035,.05,7),'#cfc6b0',.12,.03,.32)
 return b.round(0,0,.18)
}
// The field tent of a hospital: canvas over a ridge, open front, bedrolls and a stretcher inside.
function stretcher(b,x,z,ry){const c=Math.cos(ry),s=Math.sin(ry);for(const k of [-1,1])seg(b,[x+k*.28*c-1*s,.13,z-k*.28*s-1*c],[x+k*.28*c+1*s,.13,z-k*.28*s+1*c],.04,'#6b5a44');b.box(x,.13,z,.52,.02,1.6,'#8a8068',[0,ry,0]);b.box(x+.3*s,.16,z+.3*c,.4,.04,.5,'#6a3a30',[0,ry,0])}

export function build(c,k){
 const st=k.state,lit=st!=='closed',fallen=st==='fallen',b=c.b,at=k.at,land=c.land
 clearings(b.world,[[k.X,k.Z-15,7],[k.X-12,k.Z+12,6],[k.X+12,k.Z+13,6]])
 // ---- the yard: trampled earth, scorch, broken arrows ----
 at(0,0);drape(b,-11.5,-11.2,11.5,11.5,EARTH,{step:1.15,lift:.025,tint:.15,seed:21})
 for(let i=0;i<9;i++){const a=hash(i*4.7)*2*PI,d=3+hash(i*2.9)*8;disc(b,Math.cos(a)*d,Math.sin(a)*d*.9,.6+hash(i)*.9,i%3?'#5c544b':'#6b635a',{lift:.035+.001*i,seed:i});disc(b,Math.cos(a)*d,Math.sin(a)*d*.9,.35+hash(i)*.4,'#2a2522',{lift:.037+.001*i,seed:i+40});if(st!=='closed'&&i%2===0)for(let j=0;j<5;j++){const q=hash(i*9+j)*2*PI,r=hash(i*3+j)*.4;disc(b,Math.cos(a)*d+Math.cos(q)*r,Math.sin(a)*d*.9+Math.sin(q)*r,.06,'#7a3410',{lift:.05,list:b.lit,seg:6})}}
 for(let i=0;i<90;i++){const x=-10.5+21*hash(i*1.9),z=-10.5+21*hash(i*3.3),a=hash(i*5.5)*PI,L=.35+.4*hash(i*6.1),g=b.ground(x,z)+.04
  seg(b,[x,g,z],[x+Math.cos(a)*L,g+.01,z+Math.sin(a)*L],.035,i%4?'#a08f70':'#7a6c55');if(i%2===0)seg(b,[x+Math.cos(a)*L,g+.012,z+Math.sin(a)*L],[x+Math.cos(a)*(L+.14),g+.02,z+Math.sin(a)*(L+.14)],.07,'#d8cfb8')}
 // Footprints round and round: where one man walked his own yard for a long time.
 for(let i=0;i<70;i++){const a=i*.21,r=6.2+.5*Math.sin(i*.7),x=Math.cos(a)*r+(i%2?.12:-.12)*Math.sin(a),z=Math.sin(a)*r-(i%2?.12:-.12)*Math.cos(a);b.add(new THREE.BoxGeometry(.12,.01,.26),'#2f2a25',x,b.ground(x,z)+.035,z,[0,-a,0])}
 // The road through the gate, worn into the yard.
 drape(b,-1.6,-26,1.8,-11.2,'#5a5040',{step:1,lift:.03,tint:.1,seed:22})
 // ---- the gatehouse (yaguramon), facing the yard ----
 at(0,-12.5);{
  const PX=[-4.3,-2.2,2.2,4.3],H=5.2,UP=H+.2
  for(const x of PX)for(const z of [-1.5,1.5]){const west=x<0,burnt=west&&(x<-3||z<0)
   const h=burnt&&x<-3?H*(.55+.2*(z>0)):H;b.post(x,z,h,.4,burnt?CHAR:'#4a3a2f');b.round(x,z,.45);b.box(x,0,z,.95,.3,.95,STONE)
   if(burnt)b.add(new THREE.ConeGeometry(.42,.5,7),CHAR,x,h+.2,z,[.2,0,.1])}
  // Tie beams and the floor of the upper storey (east half whole).
  for(const z of [-1.5,1.5]){b.box(2.1,H-.3,z,4.8,.35,.35,TIMBER);b.box(-1.1,H-.3,z,2.6,.35,.35,BURNT,[0,0,.04])}
  for(const x of [-2.2,2.2,4.3])b.box(x,H-.3,0,.35,.35,3.4,TIMBER)
  b.box(2.1,UP,0,5.2,.2,4.2,'#5a4836')
  // East upper storey: plank walls with arrow slits, a gallery rail, the roof.
  const uw=4.7,uh=2.1,ux=2.1
  for(const z of [-2,2])b.box(ux,UP+.2,z,uw,uh,.14,'#a39c8b');b.box(ux+uw/2,UP+.2,0,.14,uh,4,'#a39c8b')
  // Timber frame over white plaster, smoke-stained toward the burnt side.
  for(const z of [-2.08,2.08]){for(let i=0;i<6;i++)b.box(ux-uw/2+.1+i*.9,UP+.2,z,.14,uh,.05,'#4a3a2f');for(const v of [.25,1.35,2.2])b.box(ux,UP+v,z,uw,.12,.05,'#4a3a2f');b.box(ux-uw/2+.5,UP+.25,z*1.005,1.1,1.9,.03,'#4a413a')}
  for(const x of [1.0,2.8])b.box(x,UP+.8,2.12,.14,.45,.03,'#1f1c1a')
  b.box(ux,UP+.2,2.35,uw,.06,.06,DARK);b.box(ux,UP+1,2.35,uw,.06,.06,DARK);for(let i=0;i<8;i++)b.post(-.2+i*.66,2.35,.8,.03,DARK,UP+.2)
  for(const [x,l] of [[.9,1.8],[3.3,1.3]]){b.box(x,UP+.4-l,2.42,.55,l,.02,'#6e2a22');for(let i=0;i<4;i++)b.box(x-.2+i*.13,UP+.4-l-.15-.2*hash(i+x),2.42,.08,.3,.02,'#6e2a22',[0,0,.2*(hash(i*3+x)-.5)]);b.add(new THREE.TorusGeometry(.14,.03,4,12),'#d8cdb0',x,UP-.4,2.44)}
  b.box(ux+.3,UP+2.3,0,5.8,.2,4.8,TIMBER)
  b.roof(6.4,5.6,1.4,UP+2.35,TILE)
  // The west half: the floor broken and tipped, the roof fallen through, beams down across the bay.
  b.box(-1.7,UP-.6,0,3.2,.2,4,BURNT,[0,0,-.38]);b.box(-2.9,UP-1.25,-1,1.6,.18,2.2,CHAR,[.2,.3,-.7])
  for(const [x,y,z,L,r] of [[-3.1,2.6,.5,4.2,[.3,.2,1.05]],[-2.6,1.3,-.8,3.6,[-.4,.9,.55]],[-1.4,UP+.4,1.6,3,[0,.3,-.5]],[-.9,UP+.8,-1.4,2.6,[.2,-.2,-.3]]])b.box(x,y,z,L,.24,.24,CHAR,r)
  // A slab of the fallen roof leans into the west bay.
  {const g=new THREE.PlaneGeometry(3.4,2.6,6,4);b.add(g,'#3f474a',-3,2.6,-.2,[-.9,.4,.6],.4)}
  for(let i=0;i<7;i++)b.box(-1.5-hash(i)*1.6,UP-.5+hash(i*3)*.6,-1.6+hash(i*5)*3.2,.12,.6+hash(i*2)*.6,.12,CHAR,[hash(i*7)-.5,0,hash(i*9)-.5])
  // Side bays: plank walls, the west one burnt through.
  for(const z of [-1.5,1.5]){b.box(3.25,0,z,2,3.4,.12,'#5a4836');for(let i=0;i<5;i++)b.box(2.45+i*.4,0,z+.07*Math.sign(z),.02,3.3,.01,'#3f3126')}
  b.box(-3.25,0,1.5,2,1.3,.12,CHAR,[0,0,.05]);b.box(-3.6,1.3,1.5,.8,.7,.12,CHAR,[0,0,.4])
  b.wall(3.25,0,1.05,1.6);b.wall(-3.25,0,1.05,1.6)
  // Doors: the west leaf thrown outward onto the road, flat (a deck); the east one hanging from one pin.
  {const lx=-1.3,lz=-4.1;b.box(lx,0,lz,2,.14,3.2,'#5a4330',[0,.25,0]);b.deck(lx,lz,1.1,1.6,.14)
   for(const z of [-1,0,1])b.box(lx+z*.3*.25,.14,lz+z,1.95,.04,.12,IRON,[0,.25,0]);for(let i=0;i<10;i++)stud(b,lx-.8+hash(i)*1.6,.17,lz-1.4+hash(i*3)*2.8)
   arrowsIn(b,6,lx,.4,lz,0,.2,1.2,7)}
  b.box(2.7,.35,-2.55,.14,3.2,2.1,'#5a4330',[.06,.95,.12]);for(const v of [.9,2.1,3.1])b.box(2.85,v,-2.6,.04,.1,2,IRON,[.06,.95,.12])
  // Arrows in the posts and the gallery: they came from the north.
  for(const [x,y,z,n,s] of [[2.2,2.4,-1.95,7,1],[-2.2,1.8,-1.95,6,2],[4.3,3.1,-1.95,5,3],[2.1,UP+1,-2.1,9,4],[-4.3,1.5,-1.95,3,5]])arrowsIn(b,n,x,y,z,0,-1,.6,s)
  // The lanterns under the eave. They are their own mesh: they come on one by one as he walks in.
  const L=[[-1.6,H-.5,1.7],[1.6,H-.5,1.7],[3.6,UP+1.9,2.6],[.6,UP+1.9,2.6]]
  for(const [x,y,z] of L){b.box(x,y+.35,z,.04,.3,.04,DARK);chochin(b,x,y,z,{lit:false,cord:false})}
  const lamps=L.map(([x,y,z])=>{const g=new THREE.SphereGeometry(.215,10,8).scale(1,1.35,1).translate(x,y,z).applyMatrix4(b.at),n=g.attributes.position.count,col=new Float32Array(n*3);const cc=new THREE.Color('#ffb35a');for(let i=0;i<n;i++)col.set([cc.r,cc.g,cc.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(col,3));const m=new THREE.Mesh(g,glow);m.visible=fallen;b.group.add(m);return m})
  // Embers drift off the burnt timbers while anyone is near.
  const fx=land.effects,ember=new THREE.Vector3(),src=b.to(-2.6,0),gy=b.origin.y;let next=0
  c.tick((dt)=>{
   const p=land.player.pos,d=Math.hypot(p.x-src.x,p.z-src.z)
   if(st!=='closed'&&d<40&&fx&&(next-=dt)<0){next=1/6;ember.set(src.x-1.5+Math.random()*3,gy+3+Math.random()*3,src.z-1.5+Math.random()*3);fx.burst(ember,{count:1,color:'#ffa336',speed:.4,up:1.2,size:.06,life:2.4,fall:-.35,spread:.5})}
   if(st==='present'){const e=c.boss;let on=0;if(e&&e.dead===undefined){const g=Math.hypot(e.pos.x-src.x,e.pos.z-src.z);on=g<24?1:0;if(g<18)on=2;if(g<12)on=3;if(g<7)on=4}else if(e)on=4;for(let i=0;i<4;i++)lamps[i].visible=i<on}})
 }
 // ---- the broken rampart either side, steps up to the wall walk ----
 at(0,0);b.rampart(-19,-12.5,-4.6,-12.5,2.8,.45);b.rampart(4.6,-12.5,19,-12.5,2.8,.45)
 for(let i=0;i<10;i++){const x=(i%2?1:-1)*(6+hash(i*3)*12),z=-11.2+hash(i*5)*1.3;at(x,z,hash(i)*3);b.add(new THREE.DodecahedronGeometry(.18+.2*hash(i*7)),'#6f6e69',0,.1,0,[i,i*2,0],.6)}
 at(-11,-8.7);stair(b,2.2,7,.2,.42,'#77746c');{const t=-7*.42;b.box(0,0,t-.3,2.6,1.4,.6,'#77746c');b.deck(0,t-.3,1.3,.3,1.4);for(const s of [-1,1])b.wall(s*1.35,-1.5,.12,1.9);b.wall(0,t-.62,1.3,.1)}
 // ---- inside the gate: braziers, the drum, the name board ----
 for(const s of [-1,1]){at(s*5.2,-10.4);b.brazier(lit);if(lit)pool(b,0,0,2.4,'#ff9a52',.45)}
 at(-7,-10.6,.25);{b.add(new THREE.CylinderGeometry(.62,.62,.8,18).rotateX(PI/2),'#6e2a22',0,1.15,0);for(const z of [-.41,.41])b.add(new THREE.CircleGeometry(.58,18),'#d8ccb0',0,1.15,z,[0,z<0?PI:0,0]);for(let i=0;i<14;i++){const a=i/14*2*PI;for(const z of [-.38,.38])b.add(new THREE.SphereGeometry(.03,4,3),'#c9b98a',Math.cos(a)*.6,1.15+Math.sin(a)*.6,z)}
  for(const x of [-.55,.55]){b.box(x,0,0,.12,1.3,.75,'#4a3a2f');b.box(x,0,0,.14,.12,.95,'#4a3a2f')}b.box(0,.15,0,1.2,.1,.2,'#4a3a2f')
  seg(b,[.4,.05,.55],[.85,.12,.9],.05,'#8a7a5c');seg(b,[.55,.05,.7],[.2,.1,1.05],.05,'#8a7a5c');b.round(0,0,.75)}
 at(6.8,-10.2,-.35);{for(const x of [-1.1,1.1]){b.post(x,0,2.5,.07,DARK);b.round(x,0,.12)}b.box(0,.65,0,2.3,1.55,.08,'#6a5743');b.roof(2.8,.8,.25,2.45,TILE)
  for(let col=0;col<16;col++){const x=1.0-col*.135,n=col<15?2:1;for(let r=0;r<n;r++)b.box(x,1.55-r*.7,.045,.028,.48+.12*hash(col*3+r),.006,'#2b2724')}
  b.box(-1,.66,.05,.18,.2,.006,'#d8d2c0');b.box(0,0,.6,.6,.35,.4,'#5a4330');b.box(.1,.35,.6,.3,.04,.2,PAPER)}
 // ---- the graves: sixteen west, fifteen east, six with a helmet. Fallen: a thirty-second with his. ----
 let n=0;const helms=new Set([2,7,11,18,23,29])
 for(const [side,count] of [[-1,16],[1,15]])for(let i=0;i<count;i++){const col=i%3,row=Math.floor(i/3),x=side*(13.2+col*2.2+.3*hash(n)),z=-7+row*3.2+.4*hash(n*3)
  at(x,z,(hash(n*5)-.5)*.3);sotoba(b,1.15+.3*hash(n*2),{helmet:helms.has(n),lean:(hash(n*7)-.5)*.12,seed:n});n++}
 if(fallen){at(13.4+2*2.2,-7+5*3.2+1.6,.1);sotoba(b,1.45,{helmet:true,seed:99,fresh:true})}
 // Rope lines round the two blocks, on low stakes.
 for(const s of [-1,1]){const x0=s*12.1,x1=s*18.9,z0=-8.6,z1=10.4,P=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];for(let i=0;i<4;i++){const [ax,az]=P[i],[bx,bz]=P[(i+1)%4];at(ax,az);b.post(0,0,.7,.04,DARK);at(0,0);const ga=b.ground(ax,az),gb=b.ground(bx,bz);sag(b,[ax,ga+.62,az],[bx,gb+.62,bz],.12,6,.02,ROPE)}}
 // ---- south: the hospital tents, bedrolls, stretchers, the shed, jars, the cart ----
 at(-8,15,.1);b.tent(3.6,3,2,'#8a8068');b.bedrolls?.(3)
 at(7,15.5,-.15);b.tent(3.6,3,2,'#857b64');b.bedrolls?.(2)
 at(0,0);stretcher(b,-2.6,14,.3);stretcher(b,-1.2,14.6,-.2);stretcher(b,2.6,13.6,1.3)
 for(const [x,z,r] of [[-4.6,12.8,.25],[3.8,17.2,.6]]){at(x,z,r);b.box(0,0,0,.5,.3,.5,'#6b543c');b.add(new THREE.CylinderGeometry(.18,.16,.22,9),'#5d4a3d',.5,.11,.2)}
 at(-8,11.5,.05);b.shed(4,2.6,2.1);b.bedrolls?.(2)
 at(8,11.2);b.jars(4,'#8a8474');at(3.2,11.4,.4);b.cart()
 at(-1.5,12.2);b.cookfire?.(false)
 // ---- the sea cliff: a kerb of stones along the edge, the burnt watch post ----
 at(0,0);{const E=[[8,22],[11.5,18.5],[15,15],[18.5,12.5],[22,10],[26,9],[30,8]];for(let i=0;i<E.length-1;i++){const [ax,az]=E[i],[bx,bz]=E[i+1],L=Math.hypot(bx-ax,bz-az),m=Math.round(L/.7)
  for(let j=0;j<m;j++){const t=(j+.5)/m,x=ax+(bx-ax)*t,z=az+(bz-az)*t;at(x,z,j);b.settle(.3,.3,.5);b.add(new THREE.DodecahedronGeometry(.28+.1*hash(i*9+j)).scale(1,.65,1),'#6f6e69',0,.12,0,[j,j*2,0],.5)}
  at((ax+bx)/2,(az+bz)/2,-Math.atan2(bz-az,bx-ax));b.wall(0,0,L/2+.2,.3)}}
 at(17,8,.3);for(const [x,z,h] of [[-1,-1,3.6],[1,-1,2.2],[-1,1,1.4],[1,1,3]]){b.post(x,z,h,.12,CHAR);b.round(x,z,.16)}
 b.box(-.3,2,0,2.4,.14,2.2,BURNT,[.25,0,-.35]);b.box(.5,.05,.9,2,.16,.16,CHAR,[0,.7,0]);b.box(-.6,.05,1.4,1.6,.16,.16,CHAR,[0,-.3,.05])
}
