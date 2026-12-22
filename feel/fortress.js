// The Shogun's fortress temple: outer walls with corner turrets, a two-storey gatehouse, stone terraces on both sides of the
// long climb, and the great keep over the court. Built from flat stones and tile strips, so it reads in letters from far away.
// Coordinates are the court's own (finale.js): x east, z south, the court centre at 0,0, the gate at z 40, the keep at z -30.
import * as THREE from 'three'
import {extras,put,lightPool} from './arenas/cparts.js'
import {state} from './state.js'
const V=THREE.Vector3,PI=Math.PI
const TILE='#4f8f78',TILE2='#2b5a4a',WHITE='#dcd8cb',BOARD='#2c2624',TIMBER='#3b2e28',GOLD='#d0a548',STONES=['#6b6962','#7b786f','#5b5a55','#84807a','#64625c'],LIT='#ffc877'
export const HEIGHT=5.4 // the court above the ground the fortress stands on
const rnd=n=>{const s=Math.sin(n*127.1+11.7)*43758.5453;return s-Math.floor(s)}
// Flat coloured quads, collected and laid into the builder's frame in one piece.
class Sheet{
 constructor(b){this.b=b;this.P=[];this.C=[];this.c=new THREE.Color()}
 quad(p,q,r,s,color,k=1){this.tri(p,q,r,color,k);return this.tri(p,r,s,color,k)}
 tri(p,q,r,color,k=1){this.c.set(color).multiplyScalar(k);for(const v of [p,q,r]){this.P.push(...v);this.C.push(this.c.r,this.c.g,this.c.b)}return this}
 lay(){if(this.P.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.C,3));g.computeVertexNormals();put(this.b,g)}this.P=[];this.C=[];return this}
}
// The four sides of a rectangle: f(along, out) -> [x, z].
const SIDES=[[(a,o)=>[a,o],0],[(a,o)=>[-a,-o],0],[(a,o)=>[o,-a],1],[(a,o)=>[-o,a],1]]
// A wall of fitted stones that leans back as it rises, curving in at the foot. w, d: the top. batter: how far the foot stands out.
export function stones(b,w,d,y0,y1,batter=1.6,sides=SIDES){
 const s=new Sheet(b),H=y1-y0,rows=Math.max(2,Math.round(H/.72)),out=t=>batter*(1-t)**1.7
 sides.forEach(([at,turn],n)=>{const A=(turn?d:w)/2,O=(turn?w:d)/2
  const pt=(a,t,o=0)=>{const e=out(t),[x,z]=at(a*(A+e)/A,O+e+o);return [x,y0+H*t,z]}
  s.quad(pt(-A,0,-.12),pt(A,0,-.12),pt(A,1,-.12),pt(-A,1,-.12),'#1b1b1a')
  for(let j=0;j<rows;j++){let x=-A;for(let i=0;x<A-.01;i++){const L=Math.min(A-x,.8+1.1*rnd(i*7+j*31+n*5)),r=rnd(i*3+j*17+n),e=.05;let q=x+L;if(A-q<.4)q=A
    s.quad(pt(x+e,(j+.06)/rows,.03*r),pt(q-e,(j+.06)/rows,.03*r),pt(q-e,(j+.93)/rows),pt(x+e,(j+.93)/rows),STONES[Math.floor(r*5)],.75+.4*rnd(i+j*9))
    x=q}}})
 s.lay();return b}
// A tiled roof skirt round a storey: from the eave (W x D at y) up to the wall above (w x d at y+h). Corners turn up.
export function skirt(b,W,D,w,d,y,h,lift=.7){
 const s=new Sheet(b)
 for(const [at,turn] of SIDES){const A=(turn?D:W)/2,B=(turn?d:w)/2,O=(turn?W:D)/2,I=(turn?w:d)/2,n=Math.max(8,2*Math.round(A/.42)),m=4
  const pt=(u,v)=>{const [x,z]=at((A+(B-A)*v)*u,O+(I-O)*v);return [x,y+h*(.5*v+.5*v*v)+lift*Math.abs(u)**5*(1-v)**2,z]}
  for(let i=0;i<n;i++){const u=-1+2*i/n,q=-1+2*(i+1)/n;for(let j=0;j<m;j++)s.quad(pt(u,j/m),pt(q,j/m),pt(q,(j+1)/m),pt(u,(j+1)/m),i%2?TILE:TILE2,1+.1*j)
   const a=pt(u,0),c=pt(q,0);s.quad([a[0],a[1]-.2,a[2]],[c[0],c[1]-.2,c[2]],c,a,'#8d897c')
   // the dark underside, back to the wall
   const [x1,z1]=at(B*u,I),[x2,z2]=at(B*q,I);s.quad([a[0],a[1]-.2,a[2]],[c[0],c[1]-.2,c[2]],[x2,y-.1,z2],[x1,y-.1,z1],i%2?'#3a302a':'#241e1b')}
  // hips
  for(const k of [-1,1])for(let j=0;j<m;j++){const p=pt(k,j/m),q=pt(k,(j+1)/m);s.quad([p[0],p[1]+.16,p[2]],[q[0],q[1]+.16,q[2]],[q[0],q[1]-.05,q[2]],[p[0],p[1]-.05,p[2]],'#5d6a70')}}
 s.lay();return b}
// A pointed gable standing on a roof, facing local +z, its foot at (x, y, z).
export function gable(b,x,y,z,w,h,deep){
 const s=new Sheet(b),c=(u,v=0)=>[x+u*w/2,y+h*(1-Math.abs(u))**1.18*1+.22*Math.abs(u)**6+v]
 const n=12;for(let i=0;i<n;i++){const u=-1+2*i/n,q=-1+2*(i+1)/n,a=c(u),d=c(q)
  s.quad([a[0],a[1],z],[d[0],d[1],z],[d[0],d[1],z-deep],[a[0],a[1],z-deep],i%2?TILE:TILE2,1.05)
  s.quad([a[0],a[1]-.34,z+.02],[d[0],d[1]-.34,z+.02],[d[0],d[1]+.05,z+.02],[a[0],a[1]+.05,z+.02],'#857f70')
  const k=.8;s.quad([x+(a[0]-x)*k,y,z-.3],[x+(d[0]-x)*k,y,z-.3],[x+(d[0]-x)*k,Math.max(y,d[1]-.35),z-.3],[x+(a[0]-x)*k,Math.max(y,a[1]-.35),z-.3],WHITE,.85)}
 s.lay();const m=Math.max(2,Math.round(w/3));for(let i=0;i<m;i++)b.box(x+(i-(m-1)/2)*w*.055,y+h*.3,z-.26,w*.036,h*.13,.08,i%3===1&&w>8?LIT:'#17191a',undefined,i%3===1&&w>8?b.lit:undefined)
 b.box(x,y+.02,z-.2,w*.72,h*.1,.1,'#1d1b1e');for(const k of [-1,1])b.box(x+k*w*.3,y+.05,z-.12,w*.09,h*.09,.06,GOLD)
 b.box(x,y+h-.2-h*.12,z+.05,w*.05,h*.12,.06,GOLD);b.box(x,y+h*.62,z-.22,w*.075,h*.07,.06,GOLD);b.box(x,y+h+.02,z-.05,.3,.7,.3,GOLD);return b}
// Hip-and-gable top roof with a fish at each end of the ridge.
export function crown(b,w,d,y,h,over=1.7){
 const iw=w*.86,id=d*.5,h1=h*.42;skirt(b,w+over*2,d+over*2,iw,id,y,h1,1)
 const s=new Sheet(b),n=2*Math.round(iw/.8),A=iw/2+.35
 for(let i=0;i<n;i++){const a=-A+2*A*i/n,q=-A+2*A*(i+1)/n;for(const k of [-1,1])for(let j=0;j<3;j++){const f=v=>[k*id/2*(1-v),y+h1-.05+(h-h1)*(.75*v+.25*v*v)],p=f(j/3),r=f((j+1)/3);s.quad([a,p[1],p[0]],[q,p[1],p[0]],[q,r[1],r[0]],[a,r[1],r[0]],i%2?TILE:TILE2,1.1)}}
 for(const k of [-1,1]){s.tri([k*(iw/2),y+h1-.1,-id/2],[k*(iw/2),y+h1-.1,id/2],[k*(iw/2),y+h-.2,0],WHITE,.8)}
 s.lay();b.box(0,y+h-.12,0,A*2+.2,.4,.42,'#59666c')
 for(const k of [-1,1]){b.box(k*(A-.1),y+h+.2,0,.42,.5,.4,GOLD);b.box(k*(A-.28),y+h+.6,0,.3,.62,.26,GOLD,[0,0,k*.35]);b.box(k*(A-.05),y+h+1.1,0,.16,.5,.4,GOLD,[0,0,-k*.5])}
 return b}
// One storey: boards below, plaster above, posts, and a row of barred windows, some with a light behind them.
// dark: the black and gold storey at the very top, with a railed balcony round it.
export function storey(b,w,d,y,h,seed=1,lit=.4,dark=false){
 b.box(0,y,0,w,h,d,dark?'#1d1b1e':WHITE);b.box(0,y,0,w+.1,h*(dark?.42:.16),d+.1,BOARD);
 if(dark){b.box(0,y+.35,0,w+2,.16,d+2,TIMBER);SIDES.forEach(([at,turn])=>{const A=(turn?d:w)/2+1,O=(turn?w:d)/2+.95,a=turn?PI/2:0,[x,z]=at(0,O);for(const e of [.75,1.15])b.box(x,y+e,z,A*2,.08,.08,'#8a3a2e',[0,a,0]);for(let i=0;i<=8;i++){const [p,q]=at(-A+A*2*i/8,O);b.box(p,y+.4,q,.12,1,.12,'#8a3a2e');if(i%4===0)b.box(p,y+1.35,q,.2,.22,.2,GOLD)}
  for(const e of [-.3,.3]){const [p,q]=at(e*A*2*.8,(turn?w:d)/2+.12);b.box(p,y+h*.18,q,1.5,.5,.06,GOLD,[0,a,0]);b.box(p+(turn?0:.7),y+h*.3,q+(turn?.7:0),.5,.4,.06,GOLD,[0,a,0])}})}
 b.box(0,y+h-.2,0,w+.14,.2,d+.14,TIMBER)
 SIDES.forEach(([at,turn],n)=>{const A=(turn?d:w)/2,O=(turn?w:d)/2,k=Math.max(2,Math.round(A*2/2.5)),a=turn?PI/2:0
  for(let i=0;i<=k;i++){const [x,z]=at(-A+.1+(2*A-.2)*i/k,O+.06);if(dark||i===0||i===k)b.box(x,y,z,.2,h,.2,dark?GOLD:'#b9b4a5')}
  for(let i=0;i<k;i++){const m=-A+2*A*(i+.5)/k,on=n!==1&&rnd(seed*13+i*5+n*3)<lit,[x,z]=at(m,O+.07),W=Math.min(1.3,A*2/k*.55);b.box(x,y+h*.5,z,W,h*.3,.08,on?LIT:'#141617',[0,a,0],on?b.lit:undefined)
   for(let j=0;j<4;j++){const [p,q]=at(m-W/2+W*(j+.5)/4,O+.14);b.box(p,y+h*.5,q,.07,h*.3,.05,'#221c1a',[0,a,0])}}})
 return b}
// A keep or a turret: storeys that step in, a skirt of tiles between each two. tiers: [w, d, h].
export function keep(b,tiers,y,{seed=1,over=1.5,top=3,gables=[],lit=.4,rise=1.25,black=false}={}){
 tiers.forEach(([w,d,h],i)=>{storey(b,w,d,y,h,seed+i,lit,black&&i===tiers.length-1);y+=h;const n=tiers[i+1]
  if(!n)return crown(b,w,d,y-.1,top,over)
  skirt(b,w+over*2,d+over*2,n[0],n[1],y-.15,rise)
  for(const [t,x,gw,gh] of gables)if(t===i)gable(b,x,y+.05,d/2+over*.72,gw,gh,over+(d-n[1])/2)
  y+=rise-.2})
 return y}
// Plastered castle wall on a stone foot with loopholes and a tile cap, from a to b.
export function curtain(b,x1,z1,x2,z2,G,h=6.4,foot=3.4){
 const L=Math.hypot(x2-x1,z2-z1),a=-Math.atan2(z2-z1,x2-x1),o=b.origin.clone();b.frame(o.x+(x1+x2)/2,o.z+(z1+z2)/2,a,G)
 stones(b,L,1.5,-2.5,foot,.9,[SIDES[0],SIDES[1]]);b.box(0,foot-.02,0,L,h-foot,.7,WHITE);b.box(0,foot,0,L,.7,.8,BOARD)
 const s=new Sheet(b),n=2*Math.round(L/.9);for(let i=0;i<n;i++){const p=-L/2+L*i/n,q=-L/2+L*(i+1)/n;for(const k of [-1,1])s.quad([p,h-.1,k*1.05],[q,h-.1,k*1.05],[q,h+.75,0],[p,h+.75,0],i%2?TILE:TILE2)}
 s.lay();b.box(0,h+.66,0,L,.2,.3,'#59666c');for(let i=0,k=Math.floor(L/2.4);i<k;i++)for(const e of [-1,1])b.box(-L/2+L*(i+.5)/k,foot+1.35,e*.36,i%2?.24:.5,.5,.06,'#121414')
 b.wall(0,0,L/2,.95);b.frame(o.x,o.z,0,G);return b}
const banner=(b,x,z,y,h,w=1.1,color='#d9d6cc')=>{b.box(x,y-h,z,w,h,.04,color);b.box(x,y-.04,z,w+.2,.1,.12,TIMBER);b.box(x,y-h*.32,z+.03,w*.55,w*.55,.03,'#1c1b1d');b.box(x,y-h*.32,z+.05,w*.28,w*.28,.03,GOLD);b.box(x,y-h,z+.03,w,.12,.02,'#1c1b1d')}
export function fortress(land,site){
 const X=site.x,Z=site.y-18
 land.add('Temple Walls',X,Z+6,64,c=>{
  const b=c.b,G=land.map.height(X,Z),at=(x,z,a=0,y=0)=>b.frame(X+x,Z+z,a,G+y),open=!!state.flags.templeOpen,H=HEIGHT,E=extras(b)
  land.fort_=c
  // ---- the great keep ----
  at(0,-30.5);stones(b,27,20,-7,H+4.2,3.2);b.box(0,H+3.9,0,27.4,.3,20.4,'#6f6c65');b.wall(0,0,16.5,11.5)
  keep(b,[[24,17,4.4],[20,14,3.7],[16,11,3.4],[12.4,8.6,3.2],[9,6.4,3.3]],H+4.2,{seed:3,over:1.9,top:3.9,lit:.42,rise:1.6,black:true,gables:[[0,0,18,7],[2,0,12.5,5.4]]})
  // the doors of the keep, light in the crack between them, and banners down its face
  at(0,-20.6);b.box(0,H+4.2,-1.35,4.6,3.3,.3,'#1d1815');for(const s of [-1,1])b.box(s*1.12,H+4.25,-1.15,2.05,3.1,.12,'#4a382e');b.box(0,H+4.3,-1.06,.1,3,.04,LIT,undefined,b.lit)
  for(const s of [-1,1])banner(b,s*7.2,.5,H+3.6,4.6,1.7)
  // ---- two turrets beside the court, joined to the keep ----
  for(const s of [-1,1]){at(s*21.5,-15);stones(b,10,10,-5,H+1.6,2);b.wall(0,0,6.4,6.4);keep(b,[[8.8,8.8,3.4],[6.8,6.8,3],[5,5,2.7]],H+1.6,{seed:11+s,over:1.3,top:2.4,lit:.45,rise:1.1,gables:[[0,0,4.4,1.9]]})
   at(s*15.6,-24);stones(b,6,6,-5,H+1.4,1.2);storey(b,6,5,H+1.4,2.8,5+s,.5);crown(b,6,5,H+4.1,1.8,1)
   // lamps hung along the stone of the court
  }
  // ---- outer walls and corner turrets ----
  at(0,0);for(const s of [-1,1]){curtain(b,s*11,40,s*22,40,G);curtain(b,s*26,35,s*26,-10,G)}
  for(const s of [-1,1]){at(s*26,40);stones(b,8.4,8.4,-5,5,1.6);b.wall(0,0,5.2,5.2);keep(b,[[7.4,7.4,3.2],[5.4,5.4,2.9]],5,{seed:21+s,over:1.25,top:2.3,lit:.5,rise:1.05,gables:[[0,0,3.8,1.7]]})}
  // ---- the gatehouse ----
  for(const s of [-1,1]){at(s*7.9,40);stones(b,6.6,6,-2.5,6.3,.7);b.wall(0,0,3.6,3.5)}
  at(0,40);for(const x of [-4.4,4.4])for(const z of [-2.2,2.2]){b.box(x,0,z,.7,6.3,.7,TIMBER);b.box(x,1,z,.78,.2,.78,GOLD);b.box(x,4.9,z,.78,.2,.78,GOLD)}
  b.box(0,6.05,2.4,10,.8,.7,TIMBER);b.box(0,6.05,-2.4,10,.8,.7,TIMBER);b.box(0,6.7,0,21.4,.3,6.8,'#4a3b32')
  for(let i=0;i<11;i++)b.box(-10+i*2,6.35,3.5,.3,.4,1,TIMBER)
  storey(b,20,5.6,7,3.6,31,.75);crown(b,20,5.6,10.5,3.7,1.8);gable(b,0,10.75,4,7,3,3)
  for(const x of [-7.9,7.9])banner(b,x,3.85,6.2,4.8,1.6);{b.box(0,7.6,3.02,2.2,1.5,.12,'#17191a');b.box(0,7.75,3.1,1.1,1.1,.06,GOLD);b.box(0,8,3.14,.6,.6,.06,'#17191a')}
  // the doors: two leaves of black wood and iron, swung in once you have opened them
  for(const s of [-1,1]){at(open?s*3.95:s*2.03,open?37.6:40.2,open?s*PI/2:0);b.box(0,.05,0,4,5.9,.28,'#4b3a30');for(let i=0;i<5;i++)b.box(-1.6+i*.8,.05,.16,.1,5.9,.06,'#352822');for(const y of [.9,2.6,4.3,5.5]){b.box(0,y,.17,4,.26,.06,'#59646a');for(let i=0;i<7;i++)b.box(-1.7+i*.57,y+.06,.22,.14,.14,.05,GOLD)}b.box(-s*1.6*(open?1:1),2.9,.24,.3,.5,.08,GOLD);if(!open)b.wall(0,0,2.1,.35)}
  // lanterns in the gate
  for(const [x,z] of [[-5.3,44.6],[5.3,44.6]]){at(x,z);b.box(0,0,0,.9,.5,.9,'#6b6962');b.box(0,.5,0,.5,1.3,.5,'#77746d');b.box(0,1.8,0,.95,.14,.95,'#5b5a55');b.lamp(0,2.15,0);b.box(0,2.4,0,1.1,.16,1.1,'#5b5a55');b.box(0,2.56,0,.6,.25,.6,'#6b6962');b.round(0,0,.55);lightPool(E,b,3,LIT,.4)}
  // ---- terraces on both sides of the climb ----
  for(const s of [-1,1]){for(const [x0,x1,z0,z1,h] of [[7.2,24,16.2,24.5,3.7],[7.2,24,24.5,32,1.9]]){at(s*(x0+x1)/2,(z0+z1)/2);stones(b,x1-x0,z1-z0,-.6,h,.35,[SIDES[0],SIDES[2],SIDES[3]]);b.box(0,h-.06,0,x1-x0,.08,z1-z0,'#4d5148');b.deck(0,0,(x1-x0)/2,(z1-z0)/2,h)
     b.box(0,h,(z1-z0)/2-.15,x1-x0,.34,.3,'#77746d')}
   at(s*17,0);stones(b,3.6,30,-1,H,1,[SIDES[0],SIDES[2],SIDES[3]])
   // long white banners on poles, up the terraces
   for(const [x,z,y] of [[9,30.6,1.9],[9,22.6,3.7],[14.5,30.6,1.9],[14.5,22.6,3.7],[20,30.6,1.9],[20,22.6,3.7]]){at(s*x,z,0,y);b.post(0,0,7,.08,'#211c1c');b.box(s*.62,6.6,0,1.2,.08,.08,'#211c1c');b.box(s*.66,2.6,0,1.05,3.95,.04,'#d9d6cc');b.box(s*.66,5.2,.03,.6,.6,.03,'#1c1b1d');b.box(s*.66,2.95,.03,1.05,.2,.03,'#1c1b1d')}
   // fires in iron baskets
   for(const [x,z,y] of [[11.7,30.8,1.9],[11.7,22.9,3.7]]){at(s*x,z,0,y);for(let i=0;i<3;i++){const q=i*2.09;b.box(Math.cos(q)*.4,0,Math.sin(q)*.4,.09,1.7,.09,'#3a3330',[Math.sin(q)*.2,0,-Math.cos(q)*.2])}b.box(0,1.55,0,.95,.35,.95,'#4a3f38');for(let i=0;i<4;i++)b.add(new THREE.ConeGeometry(.2,.8+.25*(i%2),6),i%2?'#ffb14a':'#ff8a3a',Math.cos(i*1.6)*.2,2.2,Math.sin(i*1.6)*.2,[0,0,0],0,b.lit);b.lamp(0,2,0,'#ffb560');lightPool(E,b,3.4,'#ff9d4a',.45)}}
  E.finish()
 })
 // ---- the air clears before it: from the road you see all of it, and the lens looks up while you are out of a fight ----
 let k=0,seen=false
 land.systems.push(dt=>{const p=land.player.pos,d=Math.hypot(p.x-X,p.z-Z),top=p.z<Z+13&&Math.abs(p.x-X)<15,on=land.live.has('Temple Walls')&&!top&&d<105?1:top&&land.live.has('Temple Walls')?.45:0
  k+=(on-k)*Math.min(1,dt*.9);land.clearAir=k
  if(d>130)seen=false
  // the first sight of it, from the road
  if(!seen&&on===1&&p.z<Z+66&&p.z>Z+44&&Math.abs(p.x-X)<20&&!land.busy&&!land.staged&&!land.quiet&&!land.fight.hostile?.length&&state.sins>6&&!state.flags.shogun){seen=true;land.lookUp=2.5}
  if(land.lookUp>0){land.lookUp-=dt;const c=window.feel?.cam;if(c)c.pitch+=(4-c.pitch)*Math.min(1,dt*1.6)}})
}
