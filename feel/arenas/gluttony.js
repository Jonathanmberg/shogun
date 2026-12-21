// GLUTTONY: Daigo, the Siege Ox. "The Long Banquet" (plan/arenas.md §4, plan/arena-gluttony.png).
// A harvest-festival stage he has made his feasting hall. The duel ring lies on the stage boards; red and white festival
// curtain hangs round its skirt and paper lanterns run along its sides on red poles. At the north end a roofed dais with
// a gold screen and a long table heaped with food; to the sides, walls of tax rice taken from nine villages, a giant
// cauldron on a fire, a drum tower, grain carts. You come up an orchard path through a red festival arch.
// RC = (1556, 550). Stage deck at 0.6 m (x ±11, z ±10.7), dais at 1.2 m (z -11.9 to -17.5).
import * as THREE from 'three'
import {drape,disc,seg,sag,chochin,slip,stair,pool,hash,clearings,IRON,DARK,WOOD,TILE,STONE,ROPE,PAPER,GOLD} from './craft.js'
import {dress} from '../people.js'
const PI=Math.PI
// He waits behind his table on the dais, facing the stage.
export const patch={idle:[0,-14.7,0]}
const RED='#a8262e',WHITE='#ddd6c6',PLANK='#7a5a40',PLANK2='#6a4c36',STRAW='#a38c56',STRAW2='#8f7a48'
const SH=.6,SX=11,SZ=10.7,DH=1.2,DZ0=-11.9,DZ1=-17.5

// A rice bale (tawara) lying with its axis along local x turned by ry: straw body, two rope bands, darker end caps.
function tawara(b,x,y,z,ry,k=0){
 b.add(new THREE.CylinderGeometry(.27,.27,.78,8).rotateZ(PI/2),k%3?STRAW:STRAW2,x,y,z,[k*.7,ry,0],.35)
 const c=Math.cos(ry),s=Math.sin(ry);for(const u of [-.24,.24])b.add(new THREE.CylinderGeometry(.285,.285,.05,8).rotateZ(PI/2),ROPE,x+u*c,y,z-u*s,[0,ry,0],.2)
 for(const u of [-.4,.4])b.add(new THREE.CylinderGeometry(.2,.24,.04,8).rotateZ(PI/2),'#6f6040',x+u*c,y,z-u*s,[0,ry,0],.2)
}
// A wall of bales stacked three high in a stepped pyramid: L long along local z, axis across it.
function baleWall(b,L,seed=0){
 const n=Math.floor(L/.56);let k=seed
 for(const [layer,rows] of [[0,[-.8,0,.8]],[1,[-.4,.4]],[2,[0]]])for(const x of rows)for(let i=0;i<n-layer;i++){const z=-L/2+.28+i*.56+layer*.28;if(layer===2&&hash(seed+i*3)<.25)continue;{const xx=x+.04*(hash(k)-.5);tawara(b,xx,b.ground(xx,z)+.24+layer*.47,z,.04*(hash(k*3)-.5),k)};k++}
 return b.wall(0,0,1.25,L/2)
}
// A strip of red and white festival curtain (kohaku-maku) along local x, h high, hanging from y top.
function kohaku(b,x0,x1,z,top,h,ry=0){
 const n=Math.max(2,Math.round(Math.abs(x1-x0)/.36)),w=(x1-x0)/n,c=Math.cos(ry),s=Math.sin(ry)
 for(let i=0;i<n;i++){const u=x0+w*(i+.5),fold=.025*(i%2?1:-1);b.box(u*c+(z+fold)*s,top-h,-u*s+(z+fold)*c,Math.abs(w)+.01,h,.02,i%2?RED:WHITE,[0,ry,0])}
 b.box(((x0+x1)/2)*c+z*s,top-.05,-((x0+x1)/2)*s+z*c,Math.abs(x1-x0),.06,.05,'#3d3129',[0,ry,0])
}
// Bowls, fish, rice, sake: the things on a feast table, laid along local x on a top at height y.
function feast(b,w,y,{lit,full=true,seed=1}={}){
 if(!full){b.add(new THREE.SphereGeometry(.11,10,6,0,2*PI,PI/2,PI/2),'#5a2a22',0,y+.1,0,[0,0,0],.3);for(const s of [-1,1])b.box(.18+s*.015,y+.02,0,.012,.012,.32,'#cfc6b0',[0,.2,0]);return}
 for(let i=0;i<Math.round(w/.32);i++){const x=-w/2+.2+i*.32,z=(hash(seed+i)-.5)*.6,t=Math.floor(hash(seed+i*3)*6)
  if(t===0){b.add(new THREE.SphereGeometry(.12,10,6,0,2*PI,PI/2,PI/2),i%2?'#5a2a22':'#2f2a26',x,y+.11,z,[PI,0,0],.3);b.add(new THREE.SphereGeometry(.1,8,5,0,2*PI,0,PI/2),'#ece4d0',x,y+.1,z)}
  else if(t===1){b.add(new THREE.ConeGeometry(.08,.42,6).rotateZ(PI/2).scale(1,.6,1),'#8a96a0',x,y+.07,z,[0,hash(i)*3,0],.3);b.box(x,y,z,.5,.02,.2,'#6a503a',[0,hash(i)*3,0])}
  else if(t===2){b.add(new THREE.CylinderGeometry(.07,.1,.32,9),'#d8d0bc',x,y+.16,z);b.add(new THREE.CylinderGeometry(.03,.04,.08,7),'#d8d0bc',x,y+.36,z)}
  else if(t===3){for(let j=0;j<4;j++)b.add(new THREE.SphereGeometry(.06,7,5),j%2?'#c8642c':'#b84a26',x+(j%2)*.1-.05,y+.06+.08*(j>1),z+(j>>1)*.05)}
  else if(t===4){b.add(new THREE.CylinderGeometry(.2,.17,.08,12),'#5a2a22',x,y+.04,z);b.add(new THREE.SphereGeometry(.15,8,5,0,2*PI,0,PI/2).scale(1,.5,1),'#d9cfb6',x,y+.08,z)}
  else{b.box(x,y,z,.24,.14,.24,'#3d3129');b.box(x,y+.14,z,.2,.02,.2,'#7a2a22')}}
}
// A stack of empty bowls, taller than a man's chest.
function bowlTower(b,x,y,z,n=11){for(let i=0;i<n;i++)b.add(new THREE.CylinderGeometry(.17-.004*i,.12-.004*i,.09,10),i%2?'#5a2a22':'#3d2f28',x+.02*Math.sin(i*1.3),y+.05+i*.085,z+.02*Math.cos(i))}
// The giant cauldron on a fire. lit: flames, embers glow, the stew surface warm.
function cauldron(b,lit){
 for(let i=0;i<8;i++){const a=i/8*2*PI;b.add(new THREE.DodecahedronGeometry(.25),'#6f6e69',Math.cos(a)*1.35,.12,Math.sin(a)*1.35,[i,i*2,0],.5)}
 for(let i=0;i<3;i++){const a=i/3*2*PI+.3;seg(b,[Math.cos(a)*1.05,.62,Math.sin(a)*1.05],[Math.cos(a)*1.35,0,Math.sin(a)*1.35],.12,IRON)}
 for(let i=0;i<6;i++){const a=i/6*PI;seg(b,[Math.cos(a)*.9,.06,Math.sin(a)*.9],[-Math.cos(a)*.9,.12,-Math.sin(a)*.9],.12,'#3a2a20')}
 if(lit){for(let i=0;i<5;i++)b.add(new THREE.ConeGeometry(.22+.1*hash(i),.6+.3*hash(i*3),6),i%2?'#ff8a3a':'#ffb066',Math.cos(i*1.3)*.4,.45,Math.sin(i*1.3)*.4,[0,0,0],0,b.lit);b.lamp(0,.55,0,'#ff9a52')}
 else b.add(new THREE.CircleGeometry(.7,10).rotateX(-PI/2),'#3a3330',0,.08,0)
 b.add(new THREE.SphereGeometry(1.2,16,10,0,2*PI,PI*.42,PI*.58),'#4f4d49',0,1.75,0,[0,0,0],.35)
 b.add(new THREE.TorusGeometry(1.15,.09,6,22).rotateX(PI/2),'#5e5c58',0,1.8,0)
 for(const a of [0,PI])b.add(new THREE.TorusGeometry(.18,.05,5,10),IRON,Math.cos(a)*1.2,1.65,Math.sin(a)*1.2,[0,a+PI/2,0])
 b.add(new THREE.CircleGeometry(1.08,18).rotateX(-PI/2),lit?'#8a5a2a':'#4a3a2a',0,1.7,0,[0,0,0],0,lit?b.lit:b.parts)
 seg(b,[.4,1.7,.2],[1.6,2.6,.9],.05,'#8a7a5c');b.add(new THREE.SphereGeometry(.12,8,5,0,2*PI,PI/2,PI/2),'#6a503a',.42,1.72,.22)
 return b.round(0,0,1.45)
}
// The drum tower (yagura): four posts, a railed platform at 3 m, a curtain round its legs, a ladder, the drum on top.
function yagura(b){
 const s=1.5,H=3
 for(const x of [-s,s])for(const z of [-s,s]){b.post(x,z,H+1.1,.12,RED);b.round(x,z,.16)}
 for(const y of [.9,H-.1])for(const [x,z,w,d] of [[0,-s,2*s,.1],[0,s,2*s,.1],[-s,0,.1,2*s],[s,0,.1,2*s]])b.box(x,y,z,w,.12,d,'#6a2a24')
 for(const [x,z,w,d] of [[0,-s,2*s,.1],[0,s,2*s,.1],[-s,0,.1,2*s],[s,0,.1,2*s]]){seg(b,[x-w/2+.1,1,z-d/2+.05],[x+w/2-.1,H-.15,z+d/2-.05],.07,'#5a3a2a')}
 b.box(0,H,0,2*s+.5,.14,2*s+.5,PLANK)
 for(const y of [H+.55,H+1])for(const [x,z,w,d] of [[0,-s-.2,2*s+.5,.06],[0,s+.2,2*s+.5,.06],[-s-.2,0,.06,2*s+.5],[s+.2,0,.06,2*s+.5]])b.box(x,y,z,w,.06,d,DARK)
 kohaku(b,-s,s,s+.03,H-.15,1.6);kohaku(b,-s,s,-s-.03,H-.15,1.6);kohaku(b,-s,s,s+.03,H-.15,1.6,PI/2);kohaku(b,-s,s,s+.03,H-.15,1.6,-PI/2)
 b.add(new THREE.CylinderGeometry(.55,.55,.7,16).rotateX(PI/2),'#6e2a22',0,H+.75,0);for(const z of [-.36,.36])b.add(new THREE.CircleGeometry(.52,16),'#d8ccb0',0,H+.75,z,[0,z<0?PI:0,0])
 b.box(0,H+.12,0,1.1,.3,.3,DARK);for(const x of [-.5,.5])b.box(x,H+.12,0,.12,.7,.3,DARK)
 for(let i=0;i<8;i++)b.box(0,.3+i*.37,s+.75,.7,.05,.06,'#6a503a');for(const x of [-.36,.36])seg(b,[x,0,s+1.05],[x,H+.1,s+.25],.06,'#6a503a')
 b.roof(3.8,3.8,.8,H+1.15,'#4c565a')
 return b.wall(0,0,s+.2,s+.2)
}
// A village name plate on a stake, facing local +z.
function plate(b,seed){b.post(0,0,1.3,.04,DARK);b.box(0,.75,.04,.32,.55,.04,'#8a7356');for(let i=0;i<3;i++)b.box(0,1.15-i*.13-.05*hash(seed+i),.065,.06+.04*hash(seed*3+i),.08,.01,'#2b2724')}

export function build(c,k){
 const st=k.state,lit=st!=='closed',present=st==='present',fallen=st==='fallen',b=c.b,at=k.at,land=c.land
 clearings(b.world,[[k.X,k.Z-15,9],[k.X-14,k.Z+12,6],[k.X-9,k.Z+17,5],[k.X+15,k.Z-14,6],[k.X-15,k.Z-14,6],...[[-23,7],[-21,9],[-19,11],[-16.5,13.2],[-14,15.5],[-11.5,16.8],[-9,17.5],[-7,17.6],[-5,16.5],[-3.5,15.2],[-2,14]].map(([x,z])=>[k.X+x,k.Z+z,2.4])])
 // ---- the orchard path from the road, through the festival arch to the south steps ----
 at(0,0);{const P=[[-23,7],[-19,11],[-14,15.5],[-9,17.5],[-5,16.5],[-2,14],[0,12.4]];for(let i=0;i<P.length-1;i++){const [ax,az]=P[i],[bx,bz]=P[i+1],L=Math.hypot(bx-ax,bz-az);at((ax+bx)/2,(az+bz)/2,-Math.atan2(bz-az,bx-ax));drape(b,-L/2-.3,-1,L/2+.3,1,'#5b5142',{step:1,lift:.03,seed:i})}
  for(let i=0;i<26;i++){const t=hash(i*2.1),j=Math.min(P.length-2,Math.floor(t*(P.length-1))),f=t*(P.length-1)-j,[ax,az]=P[j],[bx,bz]=P[j+1],x=ax+(bx-ax)*f+(hash(i*5)-.5)*1.4,z=az+(bz-az)*f+(hash(i*7)-.5)*1.4;at(x,z,hash(i)*3);b.box(0,0,0,.08,.005,.06,'#b8322c',[0,hash(i)*6,0],b.parts)}}
 at(-7,18,-.5);b.torii(4,4.2,'#b3262e');b.box(0,3.3,.05,1,.55,.05,'#2f2a26');for(let i=0;i<3;i++)b.box(0,3.48-i*.15,.08,.12,.1,.01,'#d8cdb0');b.box(0,4.4,0,6.2,.05,.05,ROPE)
 for(let i=0;i<7;i++)b.box(-2.4+i*.8,4.1,.02,.12,.4,.01,PAPER,[0,0,.1*(hash(i)-.5)])
 // ---- the stage: planks on posts, a red-and-white curtain round its skirt, a deck you fight on ----
 at(0,0,0,0);{
  for(let i=0;i<Math.round(2*SX/.32);i++){const x=-SX+.16+i*.32;b.box(x,SH-.07,0,.3,.07,2*SZ,i%3?PLANK:PLANK2)}
  for(const z of [-SZ/2,SZ/2])b.box(0,SH-.005,z,2*SX,.01,.03,'#4f3b2b')
  for(const x of [-SX,SX])b.box(x,SH-.2,0,.14,.2,2*SZ+.1,DARK);for(const z of [-SZ,SZ])b.box(0,SH-.2,z,2*SX+.1,.2,.14,DARK)
  for(let i=0;i<=8;i++)for(const z of [-SZ,0,SZ])b.post(-SX+i*SX/4,z,SH-.15,.1,DARK)
  // Skirt curtain, south and the two sides, gapped at the steps.
  kohaku(b,-SX,-4,SZ+.06,SH-.12,SH-.12);kohaku(b,4,SX,SZ+.06,SH-.12,SH-.12)
  kohaku(b,-SZ,-5,SX+.06,SH-.12,SH-.12,PI/2);kohaku(b,-1,SZ,SX+.06,SH-.12,SH-.12,PI/2);kohaku(b,-SZ,1,SX+.06,SH-.12,SH-.12,-PI/2);kohaku(b,5,SZ,SX+.06,SH-.12,SH-.12,-PI/2)
  b.deck(0,0,SX,SZ,SH)
  // Edges you cannot step off except at the steps (south 8 m, sides 4 m at z +3), the north edge where the dais steps rise.
  b.wall(-7.5,SZ+.1,3.5,.1);b.wall(7.5,SZ+.1,3.5,.1);for(const s of [-1,1]){b.wall(s*(SX+.1),-4.85,.1,5.85);b.wall(s*(SX+.1),7.85,.1,2.85)}
  for(const s of [-1,1])b.wall(s*7.2,-SZ-.1,3.8,.1)
  // Corner posts in red, lantern strings along the side edges, never over the floor.
  for(const x of [-SX,SX])for(const z of [-SZ,SZ]){b.post(x,z,5.4,.13,RED,SH);b.round(x,z,.16);b.add(new THREE.SphereGeometry(.12,8,6),GOLD,x,SH+5.45,z)}
  for(const s of [-1,1])for(const z of [-SZ,0,SZ])b.box(s*SX,SH+5.05,z,.08,.08,.08,DARK)
 }
 at(0,0);const LC=['#e8a64e','#d8453a','#efe4cc'],ls=(ax,az,bx,bz,y,n)=>{if(typeof b.lanternString==='function')b.lanternString(ax,az,bx,bz,y,n,LC,lit);else{sag(b,[ax,y,az],[bx,y,bz],.5,8,.025,'#6b5a44');for(let i=0;i<n;i++){const t=(i+.5)/n;chochin(b,ax+(bx-ax)*t,y-.5-2*t*(1-t),az+(bz-az)*t,{lit,color:LC[i%3]})}}}
 for(const s of [-1,1]){ls(s*SX,-SZ,s*SX,0,SH+5,6);ls(s*SX,0,s*SX,SZ,SH+5,6)}
 // ---- the steps: south 8 m wide, the two side steps, up to the stage ----
 at(0,SZ+3*.4);stair(b,8,3,.2,.4,PLANK)
 for(const s of [-1,1]){at(s*(SX+3*.4),3,s*PI/2);stair(b,4,3,.2,.4,PLANK)}
 // ---- the dais: three steps up from the stage, a roof on four red posts, the gold screen, his table ----
 at(0,-SZ,0,SH);stair(b,6,3,.2,.4,PLANK)
 at(0,0,0,0);{const cz=(DZ0+DZ1)/2,dd=DZ0-DZ1
  b.box(0,0,cz,14,DH,dd,PLANK2);for(let i=0;i<44;i++)b.box(-7+.16+i*.32,DH-.06,cz,.3,.06,dd,i%3?PLANK:PLANK2)
  kohaku(b,-7,-3.2,DZ0+.06,DH-.1,DH-SH-.1);kohaku(b,3.2,7,DZ0+.06,DH-.1,DH-SH-.1)
  b.deck(0,cz,7,dd/2,DH)
  for(const s of [-1,1]){b.wall(s*7.1,cz,.1,dd/2);b.wall(s*5.1,DZ0+.1,2,.1)}b.wall(0,DZ1-.1,7,.1)
  for(const x of [-7.2,7.2])for(const z of [DZ0-.1,DZ1+.1]){b.post(x,z,4.4-DH+.1,.15,RED,DH-.05);b.round(x,z,.2)}
  for(const z of [DZ0-.1,DZ1+.1])b.box(0,4.3,z,15,.22,.22,'#6a2a24');for(const x of [-7.2,0,7.2])b.box(x,4.3,cz,.22,.22,dd+.4,'#6a2a24')
  at(0,cz,0,0);b.roof(16.5,8.4,1.6,4.42,TILE);b.box(0,6.0,0,12,.22,.3,'#3f474a');at(0,0,0,0)
  // Gold byobu: six panels folded zigzag, dark frames, a painted pine and clouds in darker gold.
  for(let i=0;i<8;i++){const x=-4.9+i*1.4,ry=(i%2?.28:-.28),z=DZ1+.7+(i%2?.12:0);b.box(x,DH,z,1.38,1.8,.05,'#c9a24a',[0,ry,0]);b.box(x,DH+1.78,z,1.42,.06,.08,'#3d3129',[0,ry,0]);b.box(x,DH,z,1.42,.06,.08,'#3d3129',[0,ry,0])
   b.box(x,DH+.5+.6*hash(i),z+.03,.9,.18,.01,'#9a7a34',[0,ry,.1*(hash(i*3)-.5)]);if(i%3===1)b.box(x,DH+.2,z+.03,.08,1.1,.01,'#5a4a2a',[0,ry,.2])}
  // The long low table and what is on it; his cushion; the tower of bowls; sake barrels; two lamps.
  const tz=-13.3;b.box(0,DH,tz,8,.32,1.2,'#5a2a22');for(const x of [-3.8,3.8])b.box(x,DH,tz,.1,.3,1.1,DARK);b.wall(0,tz,4.1,.65)
  at(0,tz,0,0);if(st==='closed'){feast(b,8,DH+.32,{full:false});k.sign(0,-12.4,'Look at the bowl')}
  else feast(b,7.6,DH+.32,{lit,seed:3})
  at(0,0,0,0)
  b.box(0,DH,-14.7,1,.12,1,'#6a2a2a');b.box(0,DH+.12,-14.7,.9,.06,.9,'#7a3434')
  if(st!=='closed'){bowlTower(b,-4.6,DH,-14.2,13);bowlTower(b,-4.25,DH,-14.6,9);bowlTower(b,4.5,DH,-14.4,11)}
  for(const x of [-6.1,6.1]){b.add(new THREE.CylinderGeometry(.42,.42,.8,12),'#8a7356',x,DH+.4,-15.6);for(const y of [.15,.65])b.add(new THREE.TorusGeometry(.43,.025,4,14).rotateX(PI/2),ROPE,x,DH+y,-15.6);b.box(x,DH+.8,-15.6,.5,.02,.3,'#2f2a26');b.round(x,-15.6,.45)}
  for(const x of [-5.6,5.6]){b.box(x,DH,-12.6,.36,.9,.36,DARK);b.box(x,DH+.9,-12.6,.42,.08,.42,DARK);b.box(x,DH+.3,-12.6,.3,.55,.3,lit?'#f0c27a':'#6e6658',undefined,lit?b.lit:b.parts);if(lit)b.lamp(x,DH+.6,-12.6,'#ffcf8a')}
  // Lanterns along the dais front, between the red posts, high under the eave.
  ls(-7.2,DZ0-.1,7.2,DZ0-.1,4.1,8)
 }
 // ---- the tax rice, stacked into walls, and the nine villages' plates ----
 at(-14.8,-3);baleWall(b,14,11);at(15.5,-7);baleWall(b,10,31)
 const names=9;for(let i=0;i<names;i++){const west=i<5,z=west?-9.5+i*2.5:-11+(i-5)*2.6;at(west?-13.1:13.7,z,west?PI/2:-PI/2);plate(b,i*7)}
 // ---- the cauldron on its fire, firewood, the drum tower, grain carts, side tables of food going bad ----
 at(15,6);cauldron(b,lit);if(lit)pool(b,0,0,3.4,'#ff9a52',.5)
 at(17.6,7.6,.4);b.logs?.(1.6);at(13,8.4,-.3);b.box(0,0,0,.5,.3,.5,'#6b543c');b.add(new THREE.CylinderGeometry(.2,.17,.24,9),'#5d4a3d',0,.42,0)
 at(-15.5,9.5,.1);yagura(b)
 at(16,-16,.1);b.cart();for(let i=0;i<3;i++)tawara(b,0,1.02,-.6+i*.6,0,i);at(-12.6,-17.6,-.1);b.cart();for(let i=0;i<4;i++)tawara(b,0,1.02+(i>2?.45:0),-.6+(i%3)*.6,0,i+5)
 for(const [x,z,ry,s] of [[-11.9,-14.2,PI/2,5],[13.2,-1.2,-PI/2,9]]){at(x,z,ry);b.box(0,0,0,2.6,.42,.8,'#5a2a22');for(const u of [-1.2,1.2])b.box(u,0,0,.1,.4,.7,DARK);b.wall(0,0,1.35,.45);if(st!=='closed')feast(b,2.4,.42,{seed:s})}
 // ---- present: thin villagers kneeling at the south steps, serving ----
 if(present){const looks=[['man',3,'#6b6250'],['woman',2,'#6f6a64'],['old',1,'#5d584e'],['woman',4,'#625a4d']]
  for(const [i,[x,z,yaw]] of [[-3.2,12.9,PI],[-1.2,13.2,PI],[1.3,13.1,PI],[3.3,12.8,PI]].entries()){const [kind,n,robe]=looks[i];c.person({name:['a thin man','a thin woman','an old man','a girl'][i],look:dress(kind,n,{robe}),dx:k.X+x-c.X,dz:k.Z+z-c.Z,yaw,brave:true,work:'Fixing_Kneeling',talk:async(t,q)=>t.say(q.name,['We carried it here ourselves. Nine villages. He ate it in a month.','He asks for more rice. There is no more rice. He asks anyway.','Do not refuse him a bowl. The last man who did is under the stage.','If you are going to fight him, please do it before he is hungry again.'][i])})}}
 // ---- particles: steam off the pot while he is here, flies over the empty table while he is not ----
 const fx=land.effects,p0=b.to(0,0),gy=k.y,V3=new THREE.Vector3();let t1=0
 const pot=at(15,6)&&b.to(0,0),bowl=at(0,-13.3)&&b.to(0,0)
 c.tick(dt=>{const p=land.player.pos;if(!fx||Math.hypot(p.x-p0.x,p.z-p0.z)>40||(t1-=dt)>0)return;t1=.25
  if(lit){V3.set(pot.x+(Math.random()-.5),gy+2,pot.z+(Math.random()-.5));fx.burst(V3,{count:1,color:'#9a958a',speed:.25,up:1.1,size:.28,life:2.6,fall:-.5,spread:.4})}
  else{V3.set(bowl.x+(Math.random()-.5)*.8,gy+DH+.7+Math.random()*.3,bowl.z+(Math.random()-.5)*.6);fx.burst(V3,{count:2,color:'#26221f',speed:.9,up:.2,size:.035,life:.8,fall:0,spread:.3})}})
}
