// GREED: Genzō, the Toll Keeper. "The Counting Yard" (plan/arenas.md §1, plan/arena-greed.png).
// A palisaded toll yard that takes everything: tamped earth full of dropped coin, a white-plastered kura storehouse at
// the north end with its iron doors thrown open on a glowing heap, chests of lacquer, a debt board of paper slips,
// seized carts of rice. The gate opens on the road, where he sits at his counting table outside it.
// RC = the ring centre (871, 538). North is -z. The camera looks north from the gate during the standoff.
// stories.js tollBridge (bridge, creek stones, the bridge bar, the dead man, the queue) still runs: keepOld.
import * as THREE from 'three'
import {raw,drape,disc,seg,sag,chochin,lattice,slip,coin,stair,stud,pool,hash,clearings,IRON,DARK,WOOD,TILE,STONE,PLASTER,ROPE,PAPER,GOLD} from './craft.js'
import {dress} from '../people.js'
const PI=Math.PI
export const keepOld=true
const LACQUER='#8e2a24',EARTH='#4f4538',PALE='#cfc7b3',NAMAKO='#4b4844',GILT='#c9a043'

// Lacquer chest: red body, iron bands and corners, a gold lock plate. open: lid thrown back on coins that glow.
function chest(b,x,y,z,ry,{open=false,lit=true}={}){
 const c=Math.cos(ry),s=Math.sin(ry),P=(u,v,w)=>[x+u*c+w*s,y+v,z-u*s+w*c]
 const bx=(u,v,w,W,H,D,col,list,r=[0,0,0])=>{const [px,py,pz]=P(u,v,w);b.box(px,py,pz,W,H,D,col,[r[0],ry+r[1],r[2]],list||b.parts)}
 bx(0,0,0,.9,.5,.6,LACQUER,b.parts)
 for(const u of [-.3,.3])bx(u,-.005,0,.06,.51,.61,IRON)
 for(const u of [-.44,.44])for(const w of [-.29,.29])bx(u,.0,w,.04,.52,.04,IRON)
 bx(0,.22,.305,.14,.16,.02,GILT)
 for(const u of [-.42,.42])bx(u,.32,0,.04,.08,.18,IRON)
 if(!open){bx(0,.5,0,.94,.08,.64,'#7a2420');bx(0,.52,0,.95,.04,.06,IRON);return}
 // The lid stands open behind; the heap shows above the rim.
 const [lx,ly,lz]=P(0,.5,-.33);b.box(lx,ly,lz,.94,.64,.06,'#7a2420',[-.25,ry,0])
 const [hx,hy,hz]=P(0,.36,0);b.add(new THREE.SphereGeometry(.4,10,6,0,2*PI,0,PI/2).scale(1.05,.45,.68),lit?'#d6a649':'#8a7440',hx,hy,hz,[0,ry,0],lit?0:.2,lit?b.lit:b.parts)
}
// The tenbin balance: a base, a post, a tilted beam, two pans on cords. Coins on one pan, weights on the other.
function tenbin(b){
 b.box(0,0,0,1.7,.12,.6,WOOD);b.box(0,.12,0,.5,.1,.5,DARK);b.post(0,0,1.6,.06,DARK,.2)
 b.box(0,1.55,0,.12,.16,.12,IRON);const t=-.12,L=.8
 seg(b,[-L*Math.cos(t),1.56-L*Math.sin(t),0],[L*Math.cos(t),1.56+L*Math.sin(t),0],.045,'#5a4632')
 for(const k of [-1,1]){const ex=k*L*Math.cos(t),ey=1.56+k*L*Math.sin(t),py=ey-.78
  for(let i=0;i<3;i++){const a=i*2.094;seg(b,[ex,ey,0],[ex+Math.cos(a)*.2,py+.04,Math.sin(a)*.2],.012,ROPE)}
  b.add(new THREE.CylinderGeometry(.24,.18,.05,12),'#6f6a5e',ex,py,0)
  if(k<0)for(let i=0;i<9;i++)coin(b,ex-.1+.05*(i%4),py+.03+.012*Math.floor(i/4),-.06+.04*(i%3))
  else for(let i=0;i<3;i++)b.add(new THREE.CylinderGeometry(.05-.01*i,.06-.01*i,.08,8),IRON,ex-.08+i*.09,py+.06,0)}
 return b.wall(0,0,.85,.3)
}
// Soroban: a frame with rods and beads.
function abacus(b,x,y,z,ry){
 const c=Math.cos(ry),s=Math.sin(ry),P=(u,w)=>[x+u*c+w*s,z-u*s+w*c]
 {const [px,pz]=P(0,0);b.box(px,y,pz,.5,.03,.2,DARK,[0,ry,0])}
 for(const w of [-.09,.09,-.04]){const [px,pz]=P(0,w);b.box(px,y+.03,pz,.5,.025,.02,DARK,[0,ry,0])}
 for(let i=0;i<9;i++){const u=-.2+i*.05;for(const w of [-.075,-.055,-.02,.02,.045,.065]){if(hash(i*7+w*100)<.35)continue;const [px,pz]=P(u,w);b.add(new THREE.SphereGeometry(.016,5,3).scale(1,.6,1),'#8a6a48',px,y+.045,pz)}}
}
// A low plank table with legs.
function table(b,x,z,w,d,h,ry=0,col='#5a4330'){
 const c=Math.cos(ry),s=Math.sin(ry),P=(u,v)=>[x+u*c+v*s,z-u*s+v*c]
 {const [px,pz]=P(0,0);b.box(px,h-.06,pz,w,.06,d,col,[0,ry,0])}
 for(const u of [-w/2+.07,w/2-.07])for(const v of [-d/2+.07,d/2-.07]){const [px,pz]=P(u,v);b.box(px,0,pz,.07,h-.06,.07,DARK,[0,ry,0])}
 {const [px,pz]=P(0,d/2-.04);b.box(px,h-.16,pz,w-.1,.1,.03,DARK,[0,ry,0])}
}
// The diagonal lattice of a namako wall: white joints across a dark tile band. A wall rectangle in (u,v),
// mapped to local 3D by at(u,v).
function namako(b,u0,u1,v0,v1,at,step=.46){
 const lines=[];for(const d of [1,-1])for(let c=-(u1-u0)-(v1-v0);c<(u1-u0)+(v1-v0);c+=step){
  // u-u0 = d*(v-v0) + c  -> clip the segment to the rectangle
  const pts=[];for(const v of [v0,v1]){const u=u0+d*(v-v0)+c;if(u>=u0-1e-6&&u<=u1+1e-6)pts.push([u,v])}
  for(const u of [u0,u1]){const v=v0+(u-u0-c)/d;if(v>v0+1e-6&&v<v1-1e-6)pts.push([u,v])}
  if(pts.length>=2)lines.push([pts[0],pts[1]])}
 for(const [p,q] of lines)seg(b,at(...p),at(...q),.055,'#a9a497')
}
// The kura, framed at its centre, facing +z. 9 x 6 m, walls 4 m, on a 1 m plinth 10.5 x 7.5.
// open: the iron doors stand open on the glowing heap. lit: lanterns and windows.
function kura(b,{open,lit}){
 const W=9,D=6,H=4,Y=1,PL=[10.5,7.5]
 // Plinth of dressed stone, with courses and joints so it does not read as one block.
 b.box(0,0,0,PL[0],Y,PL[1],'#77746c')
 for(const v of [.34,.67])for(const [u0,u1,w,dir] of [[-PL[0]/2,PL[0]/2,PL[1]/2+.005,'z'],[-PL[1]/2,PL[1]/2,PL[0]/2+.005,'x']]){
  if(dir==='z'){b.box(0,v,w,PL[0],.03,.02,'#5e5c57');b.box(0,v,-w,PL[0],.03,.02,'#5e5c57')}else{b.box(w,v,0,.02,.03,PL[1],'#5e5c57');b.box(-w,v,0,.02,.03,PL[1],'#5e5c57')}}
 for(let i=0;i<14;i++){const u=-PL[0]/2+.4+i*.75+(i%2)*.18;for(const r of [0,1,2])if(Math.abs(u)>2.1||r<0)b.box(u+(r%2)*.36,r*.33+.02,PL[1]/2+.01,.02,.3,.02,'#5e5c57')}
 b.box(0,Y-.04,0,PL[0]+.1,.08,PL[1]+.1,'#8d8a82')
 b.deck(0,0,PL[0]/2,PL[1]/2,Y)
 // Kerbs where the plinth top drops away, so nobody steps off a 1 m edge; the steps are the way down.
 for(const [x,z,hx,hz] of [[-(PL[0]/2-.05),0,.08,PL[1]/2],[PL[0]/2-.05,0,.08,PL[1]/2],[0,-(PL[1]/2-.05),PL[0]/2,.08],[-3.65,PL[1]/2-.05,1.6,.08],[3.65,PL[1]/2-.05,1.6,.08]])b.wall(x,z,hx,hz)
 for(const x of [-3.65,3.65]){for(let i=0;i<5;i++)b.post(x-1.4+i*.7,PL[1]/2-.12,.42,.04,'#4b3a2b',Y);b.box(x,Y+.4,PL[1]/2-.12,3.1,.05,.05,'#4b3a2b')}
 // Walls: a dark namako band below, white plaster above, a small tiled ledge between them.
 const band=1.5,top=Y+H,door=2.1,dh=2.7
 const wallBox=(x,y,z,w,h,d,col)=>b.box(x,y,z,w,h,d,col,undefined)
 wallBox(0,Y,-D/2,W,band,.32,NAMAKO);wallBox(0,Y+band,-D/2,W,H-band,.3,PLASTER)
 for(const s of [-1,1]){wallBox(s*W/2,Y,0,.32,band,D,NAMAKO);wallBox(s*W/2,Y+band,0,.3,H-band,D,PLASTER)}
 const side=(W-door)/2-.45
 for(const s of [-1,1]){const x=s*(door/2+.45+side/2);wallBox(x,Y,D/2,side,band,.32,NAMAKO);wallBox(x,Y+band,D/2,side,H-band,.3,PLASTER)}
 wallBox(0,Y+dh+.35,D/2,door+.9,H-dh-.35,.3,PLASTER)
 // Lattice on the band, front and sides (the back is never seen).
 namako(b,-W/2,-(door/2+.45),Y+.05,Y+band-.05,(u,v)=>[u,v,D/2+.17]);namako(b,door/2+.45,W/2,Y+.05,Y+band-.05,(u,v)=>[u,v,D/2+.17])
 for(const s of [-1,1])namako(b,-D/2,D/2,Y+.05,Y+band-.05,(u,v)=>[s*(W/2+.17),v,u])
 for(const [x,z,w,d] of [[0,D/2+.2,W+.1,.18],[0,-D/2-.2,W+.1,.18],[W/2+.2,0,.18,D+.1],[-W/2-.2,0,.18,D+.1]])b.box(x,Y+band-.02,z,w,.09,d,TILE)
 // Corner and mid pilasters of plaster, thicker than the wall.
 for(const sx of [-1,1])for(const sz of [-1,1])b.box(sx*(W/2-.05),Y,sz*(D/2-.05),.42,H,.42,PALE)
 // The stepped door surround (kura doors sit in three steps of thick plaster).
 for(const [o,d] of [[.15,.55],[.32,.38],[.48,.22]]){for(const s of [-1,1])b.box(s*(door/2+o),Y,D/2+d/2,.2,dh+o,d,o>.4?PALE:'#bab39f');b.box(0,Y+dh+o-.1,D/2+d/2,door+2*o+.2,.22,d,o>.4?PALE:'#bab39f')}
 // Iron doors (kannon-biraki): plaster outside, iron studs and bands. Open, they stand out from the wall.
 const leaf=(hx,th)=>{const L=door/2+.02,ux=Math.cos(th),uz=Math.sin(th),cx=hx+ux*L/2,cz=D/2+.62+uz*L/2,ry=-th
  b.box(cx,Y+.02,cz,L,dh-.05,.22,'#b8b19d',[0,ry,0]);const n=[-ux*0,uz]
  for(const v of [.3,1.35,2.4])b.box(cx-uz*.12,Y+v,cz+ux*.12,L+.01,.07,.02,IRON,[0,ry,0])
  for(let i=0;i<4;i++)for(const v of [.3,1.35,2.4]){const t=-L/2+.12+i*(L-.24)/3;stud(b,cx+ux*t-uz*.13,Y+v+.04,cz+uz*t+ux*.13,ry)}}
 if(open){leaf(-(door/2+.08),PI*.9);leaf(door/2+.08,PI*.1)}
 else{leaf(-(door/2+.08),0);leaf(door/2+.08,PI);b.box(0,Y+1.25,D/2+.78,.5,.14,.08,IRON);b.add(new THREE.TorusGeometry(.09,.02,5,10,PI),IRON,0,Y+1.18,D/2+.83,[0,0,PI])}
 // Inside: dark wood, shelves, the heap of coin and the chests it overflowed. Only seen through the door.
 b.box(0,Y+.02,0,W-.7,.04,D-.7,'#3f362c');b.box(0,Y,-D/2+.22,W-.7,H-.2,.05,'#4a3d30');for(const s of [-1,1])b.box(s*(W/2-.22),Y,0,.05,H-.2,D-.7,'#4a3d30')
 for(const v of [1.1,2.1])b.box(0,Y+v,-D/2+.45,W-1,.06,.45,'#5a4632')
 for(let i=0;i<10;i++)chest(b,-3.4+i*.75,Y+(i%3===2?1.17:i%3?2.17:.04),-D/2+.55,0,{open:false})
 if(open){
  const gl=lit?'#d9a845':'#8f7a44',L=lit?b.lit:b.parts
  b.add(new THREE.ConeGeometry(1.7,1.25,14),gl,0,Y+.62,-.2,[0,0,0],lit?0:.25,L);b.add(new THREE.ConeGeometry(1,.75,12),gl,-1.4,Y+.37,.6,[0,0,0],lit?0:.25,L);b.add(new THREE.ConeGeometry(.9,.6,12),gl,1.5,Y+.3,.4,[0,0,0],lit?0:.25,L)
  b.add(new THREE.ConeGeometry(.75,.45,10),gl,.3,Y+.22,1.6,[0,0,0],lit?0:.25,L)
  // Coins spill out of the door across the ledge.
  for(let i=0;i<46;i++){const r=hash(i*3.1),a=hash(i*7.7)*PI-PI/2,d=2.2+r*1.5;coin(b,Math.sin(a)*d*.55,Y+.04+.012*(i%2),D/2-.2+Math.cos(a)*d*.35+r*.4,{glow:lit&&i%3===0,tilt:.2*(hash(i)-.5)})}
 }
 // High windows: iron shutters open on bars, a faint gold glow behind when the place is lit.
 for(const [x,z,ry] of [[-3,D/2+.16,0],[3,D/2+.16,0],[-W/2-.16,0,-PI/2],[W/2+.16,0,PI/2]]){const c=Math.cos(ry),s=Math.sin(ry)
  b.box(x,Y+2.85,z,.78,.78,.08,'#a7a08d',[0,ry,0]);b.box(x+.012*s,Y+2.93,z+.012*c,.6,.62,.06,lit?'#7a5a28':'#2f2a25',[0,ry,0],lit?b.lit:b.parts)
  for(const u of [-.18,0,.18])b.box(x+u*c+.06*s,Y+2.93,z-u*s+.06*c,.035,.62,.035,IRON,[0,ry,0])
  for(const k of [-1,1])b.box(x+k*.62*c+.14*s,Y+2.9,z-k*.62*s+.14*c,.45,.7,.1,'#9a9482',[0,ry+k*.5,0])}
 // The crest above the door: a coin with a square hole, in gold.
 b.add(new THREE.TorusGeometry(.34,.07,6,18),GILT,0,Y+3.55,D/2+.18);b.box(0,Y+3.55-.11,D/2+.18,.18,.18,.05,PALE)
 // Thick plaster eaves, then the heavy tiled hip roof, a fat ridge and its end tiles.
 b.box(0,top-.1,0,W+.7,.55,D+.7,PALE);b.box(0,top+.42,0,W+1.1,.18,D+1.1,'#8f897a')
 b.roof(W+2.4,D+2.4,2.1,top+.5,TILE)
 b.box(0,top+2.48,0,W*.78,.36,.48,'#3f474a');for(const s of [-1,1]){b.box(s*W*.39,top+2.42,0,.5,.75,.56,'#3f474a');b.add(new THREE.ConeGeometry(.16,.5,4),'#3f474a',s*W*.42,top+3.05,0,[0,0,s*.4])}
 // Lantern brackets at the door.
 for(const s of [-1,1]){const x=s*2.75;b.box(x,Y+2.95,D/2+.55,.08,.08,.8,DARK);seg(b,[x,Y+2.2,D/2+.2],[x,Y+2.95,D/2+.85],.05,DARK);chochin(b,x,Y+2.45,D/2+.9,{lit,color:'#ffbe62',s:1.3});if(lit)b.lamp(x,Y+2.45,D/2+.9,'#ffcf8a')}
 b.wall(0,0,W/2+.25,D/2+.25)
}
// The toll gate (yakuimon), framed at its centre, facing +z (the road). shut: doors barred.
function tollGate(b,{shut,lit,fallen}){
 const PX=2.45,H=3.8,RZ=1.3 // the short rear posts stand on the road side: the yard side stays clear of the ring margin
 for(const s of [-1,1]){b.post(s*PX,0,H,.2,'#4a3a2f');b.round(s*PX,0,.26);b.post(s*PX,RZ,H-.8,.13,'#4a3a2f');b.round(s*PX,RZ,.16)
  b.box(s*PX,0,0,.55,.28,.55,STONE);b.box(s*PX,0,RZ,.38,.22,.38,STONE)
  b.box(s*PX,H-1.0,RZ/2,.14,.18,-RZ+.3,DARK);b.box(s*PX,1.0,RZ/2,.1,.14,-RZ,DARK)
  // Short fence wings close the gap to the palisade.
  b.box(s*(PX+.55),0,0,.9,2.5,.12,'#5c4735');b.wall(s*(PX+.55),0,.45,.12)}
 b.box(0,H-.35,0,2*PX+.8,.3,.32,'#4a3a2f');b.box(0,H-.06,0,2*PX+.4,.16,.5,DARK);b.box(0,H-1.0,RZ,2*PX+.4,.2,.2,'#4a3a2f')
 b.roof(7,2.8,.95,H+.05,TILE);b.box(0,H+.95,RZ/2,4.9,.18,.22,'#3f474a')
 // A plaque under the eave: the toll house's name, gilt on black.
 b.box(0,H-1.15,.2,.9,.5,.06,'#2f2a26');for(let i=0;i<3;i++)b.box(-.25+i*.25,H-1.1,.24,.12,.3,.02,GILT)
 // Two door leaves of heavy planks with iron bands.
 const leaf=(cx,cz,ry)=>{b.box(cx,.05,cz,PX-.15,3.0,.12,'#5a4330',[0,ry,0]);const c=Math.cos(ry),s=Math.sin(ry)
  for(const v of [.45,1.5,2.6])b.box(cx+.07*s,.05+v,cz+.07*c,PX-.12,.1,.02,IRON,[0,ry,0])
  for(let i=0;i<6;i++){const u=-(PX-.15)/2+.12+i*(PX-.39)/5;b.box(cx+u*c+.065*s,.08,cz-u*s+.065*c,.02,2.9,.01,'#4a3828',[0,ry,0])}}
 if(shut){leaf(-PX/2-.04,0,0);leaf(PX/2+.04,0,0);b.wall(0,0,PX,.12)
  // Barred with the red toll bar across both leaves, and the notice nailed on: "Toll doubled."
  b.box(0,1.3,.18,2*PX+.5,.14,.14,'#b5322e');for(const s of [-1,1])b.box(s*(PX-.25),1.15,.16,.12,.34,.12,IRON)
  slip(b,-.6,2.35,.14,{w:.5,h:.62,paper:'#e0d8c2'});slip(b,.55,2.2,.14,{w:.22,h:.5,rz:.06})}
 else{leaf(-PX+.06,RZ/2,-PI/2+.02);leaf(PX-.06,RZ/2,PI/2-.02)
  // The red bar leans against the west post (fallen: it lies in the dust).
  if(fallen)b.box(-1.2,.07,1.4,4.7,.14,.14,'#b5322e',[0,.35,0]);else b.box(-PX-.35,0,.35,.14,4.6,.14,'#b5322e',[0,0,-.06])}
 // Lanterns under the eave.
 for(const s of [-1,1]){chochin(b,s*1.4,H-.8,.35,{lit,color:'#ffbe62',s:1.05})}
}
// The booth by the road: plank walls, a counter window, a tiled roof, a lamp.
function booth(b,lit){
 const w=3,d=2.2,h=2.3
 b.box(0,0,0,w+.3,.18,d+.3,STONE);b.deck(0,0,(w+.3)/2,(d+.3)/2,.18)
 for(const [x,z] of [[-w/2,-d/2],[w/2,-d/2],[-w/2,d/2],[w/2,d/2]])b.post(x,z,h+.1,.08,DARK,.18)
 b.box(0,.18,-d/2,w,h-.1,.06,'#5d4733');for(const s of [-1,1])b.box(s*w/2,.18,0,.06,h-.1,d,'#5d4733')
 b.box(-.8,.18,d/2,1.4,h-.1,.06,'#5d4733');b.box(.75,.18,d/2,1.5,.9,.06,'#5d4733');b.box(.75,1.95,d/2,1.5,.45,.06,'#5d4733')
 for(let i=0;i<9;i++)b.box(-w/2+.2+i*.33,.2,-d/2-.035,.02,h-.2,.01,'#3f3126')
 b.box(.75,1.05,d/2+.15,1.6,.06,.38,'#6a503a');lattice(b,.75,1.12,d/2,1.4,.8,{lit,nx:7,ny:3})
 b.roof(w+1,d+1,.75,h+.05,TILE)
 chochin(b,-1.65,1.75,d/2+.2,{lit,color:'#ffbe62'});b.box(-1.65,2.1,d/2+.1,.05,.05,.3,DARK)
 b.box(-.8,.9,d/2+.04,.42,1.1,.03,'#c9c2b0');for(let i=0;i<4;i++)b.box(-.8,1.25-i*.22,d/2+.06,.06,.14,.01,'#2a2522')
 return b.wall(0,0,w/2+.1,d/2+.1)
}
// The debt board: a roofed notice frame thick with slips. Its face is local +z.
function debtBoard(b){
 for(const x of [-1.6,1.6]){b.post(x,0,2.6,.08,DARK);b.round(x,0,.12)}
 b.box(0,.7,0,3.2,1.5,.07,'#5f4a37');b.box(0,2.22,0,3.4,.08,.1,DARK);b.box(0,.66,0,3.3,.08,.1,DARK)
 b.roof(3.9,.9,.3,2.55,TILE)
 for(let r=0;r<4;r++)for(let i=0;i<11;i++){if(hash(r*31+i*7)<.12)continue;const x=-1.42+i*.285+.05*(hash(i+r)-.5),y=2.12-r*.36;slip(b,x,y,.05,{w:.18,h:.3,rz:.12*(hash(r*7+i*3)-.5)})}
 // A few torn loose: on the ground below.
 for(let i=0;i<6;i++){const x=-1.4+hash(i*9)*2.8,z=.3+hash(i*5)*.9;b.box(x,.02,z,.18,.005,.3,PAPER,[0,hash(i)*3,0])}
 b.box(-1.95,0,.2,.24,.4,.24,'#6b543c');b.box(-1.95,.45,.2,.03,.25,.03,'#8a7a5c',[.3,0,0])
 return b.wall(0,0,1.7,.15)
}
// A pole lamp; out, the paper lantern hangs dark.
function poleLamp(b,lit){b.post(0,0,2.8,.07,DARK);b.box(.3,2.68,0,.75,.07,.07,DARK);chochin(b,.62,2.25,0,{lit,color:'#ffbe62'});if(lit)b.lamp(.62,2.25,0,'#ffcf8a');return b.round(0,0,.12)}
// A seized cart heavy with rice bales, roped down.
function riceCart(b){
 b.cart();for(let r=0;r<2;r++)for(let i=0;i<3;i++){if(r&&i===2)continue;const z=-.7+i*.7+r*.35,y=.98+r*.42;b.add(new THREE.CylinderGeometry(.26,.26,.62,9).rotateZ(PI/2),r?'#a08c58':'#93804f',0,y,z,[0,0,0],.35);for(const x of [-.22,.22])b.add(new THREE.TorusGeometry(.27,.025,4,10).rotateY(PI/2),ROPE,x,y,z)}
 seg(b,[-.68,.78,-1.05],[0,1.72,-.4],.03,ROPE);seg(b,[0,1.72,-.4],[.68,.78,.3],.03,ROPE)
 return b
}
// A coin crest banner (nobori): pole, crossbar, cloth. furled: tied to the pole. cut: lying on the ground.
function nobori(b,{furled=false,cut=false,color='#8a6a22',h=5.2}={}){
 if(typeof b.nobori==='function')return b.nobori(h,color,{furled,fallen:cut,crest:true,lift:.5})
 b.post(0,0,h,.05,DARK);b.round(0,0,.1);if(!furled&&!cut)b.box(.42,h-2.95,0,.78,2.8,.03,color);return b
}

export function build(c,k){
 const st=k.state,lit=st!=='closed',open=st!=='closed',fallen=st==='fallen',b=c.b,at=k.at
 // The yard runs past the round clearing to the kura and the corners: keep grass off all of it.
 clearings(b.world,[[k.X,k.Z-19,9.5],[k.X-9,k.Z-17,8],[k.X+6,k.Z-19,7],[k.X-10,k.Z-4,6],[k.X-9,k.Z+7,5],[k.X+7.5,k.Z-12.5,5],[k.X-7.5,k.Z-12.5,5]])
 // ---- the yard floor: tamped earth, wheel ruts to the kura, dropped coin catching the light ----
 at(0,0);drape(b,-13.7,-23.7,10.7,10.7,EARTH,{step:1.15,lift:.025,tint:.14,seed:5})
 for(const x of [-.85,.85])drape(b,x-.16,-13.6,x+.16,10.7,'#3d362c',{step:.8,lift:.04,tint:.1,seed:x>0?8:9})
 drape(b,-1.6,10.7,1.6,13.2,'#4a4136',{step:.8,lift:.03,seed:11})
 for(let i=0;i<64;i++){const t=hash(i*1.37),x=-11+22*hash(i*3.71),z=-13+24*t*t;coin(b,x,b.ground(x,z)+.035,z,{glow:lit&&i%2===0,color:i%2?'#a8873a':'#d6aa4a',r:.04+.02*hash(i*5),tilt:.15*(hash(i*9)-.5)})}
 // Scuffs where men stood counting, a dark stain where one did not get up.
 disc(b,-2.5,-10.6,1.1,'#463d32',{lift:.035,seed:4});disc(b,6.1,6.4,.8,'#3a2e28',{lift:.036,seed:6})
 // ---- the palisade (sharpened stakes, a binding rail, raking braces inside) ----
 at(0,0);const PA='#5c4735'
 b.palisade(-14,-24,10.9,-24,2.9,PA);b.palisade(-14,-24,-14,10.9,2.9,PA);b.palisade(-14,10.9,-3.4,10.9,2.9,PA);b.palisade(3.4,10.9,10.9,10.9,2.9,PA);b.palisade(10.9,10.9,10.9,-24,2.9,PA)
 for(const [x1,z1,x2,z2] of [[-14,-23.8,10.9,-23.8],[-13.8,-24,-13.8,10.9],[-14,10.7,-3.4,10.7],[3.4,10.7,10.9,10.7],[10.7,10.9,10.7,-24]]){const L=Math.hypot(x2-x1,z2-z1),n=Math.round(L/4.2)
  for(const y of [.6,2.05]){for(let i=0;i<n;i++){const xa=x1+(x2-x1)*i/n,za=z1+(z2-z1)*i/n,xb=x1+(x2-x1)*(i+1)/n,zb=z1+(z2-z1)*(i+1)/n;seg(b,[xa,b.ground(xa,za)+y,za],[xb,b.ground(xb,zb)+y,zb],.09,'#4b3a2b')}}
  let ox=-(z2-z1)/L,oz=(x2-x1)/L;const mx=(x1+x2)/2,mz=(z1+z2)/2;if(ox*(-1.6-mx)+oz*(-6.5-mz)<0){ox=-ox;oz=-oz}
  for(let i=1;i<n;i++){const x=x1+(x2-x1)*i/n,z=z1+(z2-z1)*i/n;if(Math.hypot(x+ox*1.4,z+oz*1.4)<11.2)continue;seg(b,[x+ox*1.4,b.ground(x+ox*1.4,z+oz*1.4)-.05,z+oz*1.4],[x+ox*.15,b.ground(x,z)+2,z+oz*.15],.1,'#4b3a2b')}}
 // ---- the toll gate on the road ----
 at(0,10.9);tollGate(b,{shut:!open,lit,fallen})
 for(const s of [-1,1]){at(s*3.9,12.4);b.brazier(lit);if(lit)pool(b,0,0,2.6,'#ffb066')}
 // Nobori with the coin crest flank the gate. Closed: furled. Fallen: the east one is cut down.
 at(-5.4,12.2);nobori(b,{furled:!open});at(5.6,12.2);nobori(b,{furled:!open,cut:fallen})
 // ---- his counting table on the road, his stool, his booth ----
 at(4,14.6);table(b,0,0,1.6,.75,.72);b.wall(0,0,.85,.42)
 abacus(b,-.3,.72,.05,.1);for(let i=0;i<5;i++)for(let j=0;j<3+i%3;j++)coin(b,.25+i*.1,.72+j*.013,-.15+.04*(i%2))
 b.box(.5,.72,.15,.34,.05,.26,'#e3dbc6');b.box(.5,.77,.15,.02,.02,.26,'#8a7a5c');b.box(-.62,.72,-.18,.16,.03,.12,'#2b2826')
 b.box(.15,.72,.22,.22,.12,.16,'#3a2a20');seg(b,[.7,.735,-.2],[.95,.74,-.05],.012,'#2b2826')
 if(st==='closed'){
  // His hat, left on the table: a lacquered jingasa with a gold coin on the crown.
  b.add(new THREE.ConeGeometry(.4,.14,14),'#5a2a22',-.05,.82,-.12,[0,0,0],.3);b.add(new THREE.TorusGeometry(.06,.015,4,10).rotateX(PI/2),GILT,-.05,.9,-.12)
  k.sign(4,14.6,'Look at the hat')
 }
 at(4,13.1);b.box(0,0,0,.4,.42,.4,'#5a4330');b.box(0,.42,0,.46,.05,.46,'#4b3a2b')
 at(-5,13.8);booth(b,lit)
 // Coins trodden into the road between the table and the bridge.
 at(0,0);for(let i=0;i<14;i++){const x=5.5+hash(i*2.3)*7,z=12.6+hash(i*4.1)*2.2;coin(b,x,b.ground(x,z)+.03,z,{color:'#a8873a',tilt:.2})}
 // ---- the kura at the north end, its steps, its lanterns ----
 at(0,-19.5);kura(b,{open,lit})
 at(0,-13.5);stair(b,4,5,.2,.45,'#77746c')
 for(const s of [-1,1]){at(s*2.6,-14.2);b.box(0,0,0,.5,.3,.5,'#77746c');b.round(0,0,.3)}
 if(lit)at(0,-11.6),pool(b,0,0,2.6,'#ffcf8a',.4)
 // ---- chests: four stacked west, three east with one thrown open ----
 at(-6.8,-13.4,.15);for(const [x,y,z] of [[-.48,0,0],[.48,0,0],[0,.52,0],[-.35,1.04,.05]])chest(b,x,y,z,.04*(hash(x*9+y)-.5));b.wall(0,0,1,.35)
 at(6.8,-13.4,-.2);chest(b,-.48,0,0,0);chest(b,.48,0,0,.05);chest(b,1.35,0,.35,-.4,{open:open,lit});chest(b,0,.52,0,-.03);b.wall(.35,0,1.4,.4)
 if(open)for(let i=0;i<24;i++){const a=hash(i*5.1)*PI,d=.5+hash(i*2.7)*1.2;coin(b,1.4+Math.cos(a)*d*.8,0,.85+Math.sin(a)*d*.6,{glow:lit&&i%2===0,tilt:.3*(hash(i)-.5)})}
 // ---- the scale, the debt board, the watchtower ----
 at(4.6,-11.3,-.25);tenbin(b)
 at(-9.5,-12,Math.atan2(9.5,12));debtBoard(b)
 at(-11.5,-19.5,.1);b.tower(6);b.round(0,0,1.6);if(lit){chochin(b,0,5.4,1.55,{lit,color:'#ffbe62'})}
 // ---- the seized carts and rice, the jars, a spear rack by the gate ----
 at(-11.8,-7,.08);riceCart(b);at(-11.8,1,-.1);riceCart(b)
 at(-12.6,-3.2);b.bags(5);at(-12.8,4.2,.3);b.bags(4)
 at(-12,6.6);b.jars(6,'#5d4a3d');at(-10.4,7.9);b.jars(3,'#6a5646')
 at(-7.6,9.4,PI);b.spears?.(5)
 at(8.6,-20.5,-.2);b.bags(5);at(7.6,-22,.2);b.crates(3)
 // ---- pole lamps on the palisade ----
 for(const [x,z] of [[-13,-12.8],[-13,3],[9.8,-9]]){at(x,z,x<0?0:PI);poleLamp(b,lit);if(lit)pool(b,.6,0,2.4,'#ffcf8a',.4)}
 // ---- present: two of his toll men at the gate ----
 if(st==='present'){
  const look={...dress('man',0),robe:'#51585f',unarmed:false,weapon:'katana',bare:false,hat:'#39424f'}
  for(const [x,z,yaw] of [[-2.3,12.6,.2],[2.4,12.5,-.25]])c.person({name:'a toll man',look,dx:k.X+x-c.X,dz:k.Z+z-c.Z,yaw,brave:true,work:'Idle_FoldArms_Loop',talk:async(t,q)=>t.say(q.name,['Pay him, not me. I only hold the door.','Everything goes in the kura. Everything.'][x<0?0:1])})
 }
}
