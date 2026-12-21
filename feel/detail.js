// Lived-in detail, added on top of what places.js, wilds.js and hamlet.js build.
// Houses get door curtains, buckets, firewood and things hung under the eaves; village ground gets worn stones;
// every village gets two things of its own (a shrine, a basin, a drying rack...) so no two squares look alike;
// camps and forts get tents, braziers, training posts and cooking fires. Wells and stone lamps come in three shapes.
// Everything goes through the same glyph materials as the rest of the world, merged into each place's mesh.
import * as THREE from 'three'
import {Builder} from './structures.js'
import {rand} from './world.js'
import {wilds} from './territories.js'
import './arenas/props.js'   // Builder.lightPool (glowMat): light on the ground as chance-lit letters, never a flat disc
const PI=Math.PI,V=THREE.Vector3
const WOOD='#6a503a',DARK='#3d3129',STONE='#7b7a74',STRAW='#93804f',ROPE='#a89468',IRON='#4d4b48',CANVAS='#8a8068'
const P=Builder.prototype
const h3=(x,z,k=0)=>rand(Math.round(x*3),Math.round(z*3),k)

// ---------------- wells and stone lamps in three shapes ----------------
// Which shape is picked from where it stands, so a place always gets the same one and neighbours rarely match.
const well0=P.well,lamp0=P.stoneLamp
P.well=function(){
 {const o=this.to(0,0);this.world.mark?.({kind:'well',x:o.x,z:o.z})}
 const k=Math.floor(h3(this.origin.x,this.origin.z,1)*3);if(k===0)return well0.call(this)
 const m=this.auto?Math.min(0,this.low(0,0,.95,.95)-.1):0
 if(k===1){ // Open stone well with a pulley frame and a bucket on the rim.
  this.add(new THREE.CylinderGeometry(.85,.95,.8-m,12,1,true),STONE,0,(.8+m)/2,0);this.add(new THREE.TorusGeometry(.88,.09,5,14).rotateX(PI/2),'#86847c',0,.8,0)
  this.add(new THREE.CircleGeometry(.8,12).rotateX(-PI/2),'#14191b',0,.45,0)
  for(const x of [-.95,.95])this.post(x,0,2.3,.09,DARK);this.box(0,2.2,0,2.1,.12,.12,DARK)
  this.add(new THREE.TorusGeometry(.17,.04,5,10),WOOD,0,2.02,0);this.box(.17,1.3,0,.02,1.4,.02,ROPE)
  this.add(new THREE.CylinderGeometry(.17,.14,.3,8),'#6b543c',.62,.95,.3);this.box(.62,1.12,.3,.3,.03,.03,DARK)
  return this.round(0,0,1.05)
 }
 // Square timber curb, half lidded, a trough beside it.
 for(const [x,z,w,d] of [[0,-.8,1.75,.16],[0,.8,1.75,.16],[-.8,0,.16,1.45],[.8,0,.16,1.45]])this.box(x,0,z,w,.75,d,'#5f4a37')
 this.add(new THREE.PlaneGeometry(1.45,1.45).rotateX(-PI/2),'#121719',0,.4,0);this.box(-.36,.75,0,.75,.06,1.5,'#6e573f')
 this.post(.75,-.75,1.7,.06,DARK);this.box(.4,1.62,-.75,.8,.06,.06,DARK);this.box(.05,1.2,-.75,.02,.8,.02,ROPE)
 this.add(new THREE.CylinderGeometry(.17,.14,.3,8),'#6b543c',.3,.93,.35)
 this.box(1.55,0,.2,.5,.4,1.3,'#6f6d66');this.add(new THREE.PlaneGeometry(.38,1.15).rotateX(-PI/2),'#2a3436',1.55,.39,.2)
 return this.round(0,0,1.05).round(1.55,.2,.6)
}
P.stoneLamp=function(lit=true){
 const k=Math.floor(h3(this.origin.x,this.origin.z,2)*3);if(k===0)return lamp0.call(this,lit)
 this.settle(.3,.3,.35)
 if(k===1){ // Yukimi: three short legs and a wide cap that holds snow.
  for(let i=0;i<3;i++){const q=i*2.094;this.box(Math.cos(q)*.3,0,Math.sin(q)*.3,.1,.5,.1,STONE,[Math.sin(q)*.2,0,-Math.cos(q)*.2])}
  this.add(new THREE.CylinderGeometry(.3,.3,.08,6),STONE,0,.52,0);this.box(0,.56,0,.34,.3,.34,STONE);if(lit)this.lamp(0,.72,0);this.add(new THREE.ConeGeometry(.8,.28,6),'#86847c',0,1.02,0);this.add(new THREE.SphereGeometry(.1,6,4),STONE,0,1.2,0)
  return this.round(0,0,.45)
 }
 // Kasuga: tall six-sided post, a fire box and a curled cap with a knob.
 this.add(new THREE.CylinderGeometry(.38,.42,.2,6),STONE,0,.1,0);this.add(new THREE.CylinderGeometry(.11,.14,1.25,6),STONE,0,.82,0);this.add(new THREE.CylinderGeometry(.33,.25,.16,6),STONE,0,1.52,0)
 this.add(new THREE.CylinderGeometry(.24,.24,.36,6),STONE,0,1.78,0);if(lit)this.lamp(0,1.78,0);this.add(new THREE.ConeGeometry(.5,.34,6),'#6f6e68',0,2.13,0);this.add(new THREE.SphereGeometry(.09,6,4),STONE,0,2.36,0)
 return this.round(0,0,.4)
}

// ---------------- small things ----------------
Object.assign(P,{
 // Flat worn stones, scattered.
 pebble(r=.16,color='#5d5b56'){this.lean(r,r*1.25,.7);this.add(new THREE.DodecahedronGeometry(r).scale(1,.32,1.25),color,0,.02,0,[0,r*20,0],.5);return this},
 bucket(){this.settle(.2,.2,.2);this.add(new THREE.CylinderGeometry(.2,.16,.34,9),'#6b543c',0,.17,0,[0,0,0],.3);this.add(new THREE.TorusGeometry(.2,.02,4,10).rotateX(PI/2),DARK,0,.3,0);this.box(0,.42,0,.36,.03,.03,DARK);return this},
 tub(){this.settle(.4,.4,.3);this.add(new THREE.CylinderGeometry(.42,.38,.32,12),'#5f4a37',0,.16,0,[0,0,0],.3);this.add(new THREE.CircleGeometry(.38,10).rotateX(-PI/2),'#2a3436',0,.27,0);return this.round(0,0,.42)},
 broom(){this.box(0,0,0,.035,1.3,.035,'#8a7a5c',[.22,0,0]);this.add(new THREE.ConeGeometry(.17,.45,7),STRAW,0,.2,-.02,[PI+.22,0,0]);return this},
 // Rain cape of straw hung on a wall peg.
 mino(){this.add(new THREE.ConeGeometry(.42,.95,8,1,true),STRAW,0,1.15,0,[0,0,0],.4);this.add(new THREE.ConeGeometry(.32,.2,8),'#a8935e',0,1.75,0);return this},
 // Split wood stacked against a wall.
 logs(L=1.4){this.settle(L/2,.2,.4);for(let y=0;y<3;y++)for(let i=0;i<Math.round(L/.24)-y;i++)this.add(new THREE.CylinderGeometry(.11,.11,.55,6).rotateX(PI/2),i%3?'#6a5038':'#7d6244',-L/2+.12+i*.24+y*.12,.11+y*.2,0,[0,0,0],.4);return this},
 // Strings of drying persimmons or radishes under the eaves.
 strings(y,n=3,color='#c0622a',L=.9){for(let s=0;s<n;s++){const x=(s-(n-1)/2)*.32;this.box(x,y-L/2,0,.015,L,.015,ROPE);for(let i=0;i<5;i++)this.add(new THREE.SphereGeometry(.065,6,4),color,x,y-.12-i*.17,0,[0,0,0],.2)}return this},
 // A cloth curtain over a door.
 noren(w=1.5,y=2.2,color='#34466a'){const n=Math.max(2,Math.round(w/.5));for(let i=0;i<n;i++)this.box(-w/2+w/n*(i+.5),y-.4,0,w/n-.05,.75,.03,color,[.04*(i%2),0,0]);this.box(0,y,0,w+.15,.05,.05,DARK);this.box(-w/2+w/n*.5,y-.25,.02,.18,.18,.02,'#d8d0bc');return this},
 // Straw sandals left on the step.
 sandals(){for(const x of [-.09,.09])this.box(x,0,0,.12,.03,.3,'#a8935e',[0,x*.6,0]);return this},
 // Stack of rice bags.
 bags(n=5){this.settle(.9,.5);for(let i=0;i<n;i++){const top=i>2,x=(i%3)*.55-.55+(top?.27:0);this.add(new THREE.CylinderGeometry(.24,.28,.75,8).rotateX(PI/2),i%2?STRAW:'#a08c58',x,.26+(top?.44:0),0,[0,0,0],.4);this.box(x,.22+(top?.44:0),.3,.3,.06,.03,'#6d5d38')}return this.wall(0,0,.9,.45)},
 // A roadside shrine: a small house on a stone, cups and a cloth.
 hokora(){this.settle(.6,.6);this.box(0,0,0,1.1,.45,.9,STONE);this.box(0,.45,0,.75,.65,.6,'#6a5340');this.box(0,.6,.31,.45,.4,.02,'#2a2320');this.roof(1.25,1.05,.3,1.12,'#4c565a');this.box(0,.45,.55,.9,.06,.25,'#5f4a37')
  for(const x of [-.25,.25])this.add(new THREE.CylinderGeometry(.06,.05,.08,7),'#d8d0bc',x,.53,.55);this.box(0,.85,.32,.3,.35,.02,'#9a3a30');this.post(-.7,.2,1,.03,'#8a7a5c');this.box(-.7,.9,.2,.04,.6,.18,'#d8d0bc');return this.round(0,0,.65)},
 // A row of small stone guardians with red bibs.
 jizo(n=4){for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.55,s=.85+.2*((i*7)%3)/2;this.box(x,0,0,.38,.12,.34,STONE);this.add(new THREE.CylinderGeometry(.13*s,.17*s,.5*s,8),'#86847c',x,.12+.25*s,0);this.add(new THREE.SphereGeometry(.12*s,8,6),'#86847c',x,.12+.6*s,0);this.add(new THREE.ConeGeometry(.17*s,.2*s,8,1,true),'#9a3a30',x,.12+.42*s,.03,[-.25,0,0])}this.box(0,0,.35,n*.55,.05,.18,'#5d5b56');return this.wall(0,0,n*.3,.25)},
 // Fish split and hung on a frame to dry.
 fishRack(L=3){for(const x of [-L/2,L/2]){this.post(x,0,1.8,.06);this.round(x,0,.1)}for(const y of [1.65,1.15])this.box(0,y,0,L+.2,.05,.05,WOOD);for(let r=0;r<2;r++)for(let i=0;i<Math.floor(L/.28);i++)this.box(-L/2+.25+i*.28,(r?1.15:1.65)-.27,0,.12,.42,.03,i%3?'#9aa2a4':'#828a8c',[0,0,.08*((i%3)-1)]);return this},
 // A bamboo pipe dripping into a stone basin.
 kakei(){this.settle(.5,.5);this.box(0,0,0,.9,.45,.6,'#6f6d66');this.add(new THREE.PlaneGeometry(.7,.42).rotateX(-PI/2),'#2a3436',0,.44,0);for(const s of [-1,1])this.box(-.6,0,s*.08,.05,.95,.05,'#7a6a4a',[s*.35,0,0]);this.add(new THREE.CylinderGeometry(.05,.05,1.3,6).rotateZ(PI/2-.12),'#7d8650',-.35,.8,0);this.add(new THREE.CylinderGeometry(.06,.06,.25,6),'#7d8650',0,.62,.05,[.5,0,0]);this.box(.2,.47,.2,.16,.04,.16,'#5f4a37');return this.round(0,0,.55)},
 // A kitchen plot with ridges, greens and a scarecrow.
 plot(w=3.4,d=2.6){this.settle(w/2,d/2,.3);for(let i=0;i<4;i++){const z=-d/2+.3+i*(d-.6)/3;this.box(0,0,z,w,.14,.32,'#3f3a2c');for(let k=0;k<6;k++)this.add(new THREE.ConeGeometry(.13,.28,5),i%2?'#5d7040':'#6b7a48',-w/2+.35+k*(w-.7)/5,.24,z,[0,k,0],.3)}
  this.post(w/2+.5,0,1.7,.05,'#7a6a4a');this.box(w/2+.5,1.3,0,1.1,.05,.05,'#7a6a4a');this.box(w/2+.5,.95,0,.55,.55,.14,'#5a4a3a');this.add(new THREE.ConeGeometry(.38,.22,10),STRAW,w/2+.5,1.75,0);return this.wall(0,0,w/2+.4,d/2)},
 // Long radishes hung over a bamboo frame.
 daikon(L=2.4){for(const x of [-L/2,L/2])this.post(x,0,1.9,.05,'#7a6a4a');this.box(0,1.85,0,L+.2,.05,.05,'#7d8650');for(let i=0;i<Math.floor(L/.2);i++){const x=-L/2+.15+i*.2;this.add(new THREE.CylinderGeometry(.075,.03,.75,6),'#e2ddcc',x,1.42,.04*(i%2));this.add(new THREE.ConeGeometry(.07,.2,4),'#5d7040',x,1.8,.04*(i%2),[PI,0,0])}return this.wall(0,0,L/2+.1,.15)},
 // A notice board with pinned papers and a little roof.
 board(){for(const x of [-.85,.85]){this.post(x,0,2.1,.06,DARK);this.round(x,0,.1)}this.box(0,1,0,1.8,.9,.06,'#5f4a37');for(let i=0;i<5;i++)this.box(-.6+i*.3,1.12+.15*(i%2),.04,.22,.32,.01,'#d8d2c0');this.roof(2.2,.6,.2,2,'#4c565a');return this},
 // A low bench with a kettle and two cups.
 bench(){this.box(0,0,0,1.6,.42,.45,'#6a503a');this.add(new THREE.SphereGeometry(.14,8,6),IRON,-.35,.55,0);this.add(new THREE.CylinderGeometry(.04,.03,.12,6),IRON,-.2,.6,0,[0,0,1.2]);for(const x of [.2,.4])this.add(new THREE.CylinderGeometry(.045,.035,.07,7),'#c9c1ad',x,.46,0);return this.wall(0,0,.8,.25)},
 // Rice mortar and mallet.
 usu(){this.add(new THREE.CylinderGeometry(.36,.42,.55,10),'#6a503a',0,.27,0,[0,0,0],.35);this.add(new THREE.CircleGeometry(.26,10).rotateX(-PI/2),'#2d2620',0,.56,0);this.box(.55,0,.1,.06,.9,.06,'#7a6a4a',[0,0,-.5]);this.add(new THREE.CylinderGeometry(.12,.12,.35,8).rotateZ(PI/2),'#6a503a',.85,.75,.1);return this.round(0,0,.45)},
 // Grain or beans spread to dry on a straw mat, with a rake.
 dryMat(color='#b59a58'){this.lean(1.05,.95,.3);this.box(0,0,0,2,.04,1.4,'#7a7055');this.box(0,.04,0,1.8,.03,1.2,color);this.box(.3,.08,.9,.04,.04,1.6,'#8a7a5c',[0,1.2,0]);return this},
 // Woven baskets, one tipped over.
 baskets(){this.settle(.6,.5,.2);for(let i=0;i<3;i++)this.add(new THREE.CylinderGeometry(.26,.2,.36,10,1,true),'#8c7a4c',(i-1)*.55,.18,(i%2)*.2,[0,0,i===2?1.3:0],.4);this.add(new THREE.CircleGeometry(.2,10).rotateX(-PI/2),'#6d5d38',-.55,.02,0);return this.round(0,0,.6)},
 // A wheelbarrow-sized hand cart with a sack.
 handcart(){this.lean(.5,.8);this.box(0,.45,0,.9,.08,1.4,'#6a503a');for(const x of [-.45,.45])this.box(x,.53,0,.05,.22,1.4,'#5f4a37');this.add(new THREE.TorusGeometry(.38,.05,5,12).rotateY(PI/2),DARK,-.52,.38,.3);this.add(new THREE.TorusGeometry(.38,.05,5,12).rotateY(PI/2),DARK,.52,.38,.3);for(const x of [-.3,.3])this.box(x,.4,-1.1,.05,.05,.9,'#7a6a4a');this.add(new THREE.CylinderGeometry(.24,.28,.6,8).rotateX(PI/2),STRAW,0,.75,.1);return this.wall(0,0,.55,.8)},
 // ---- camp things ----
 // A ridge tent in waxed canvas, open at the front.
 tent(w=3.2,d=2.6,h=1.9,color=CANVAS){this.settle(w/2,d/2,.5);const L=Math.hypot(d/2,h),t=Math.atan2(h,d/2);for(const s of [1,-1])this.box(0,h/2-.02,s*d/4,w,.05,L,color,[s*t,0,0],undefined);for(const x of [-w/2,w/2])this.post(x,0,h+.1,.05,DARK);this.box(0,h,0,w+.3,.07,.07,DARK)
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,h,0,0,0,d/2,0,0,-d/2],3));g.computeVertexNormals();this.add(g,new THREE.Color(color).multiplyScalar(.8),-w/2+.02,0,0)
  for(const s of [1,-1]){this.box(w/2+.05,0,s*(d/2+.25),.05,.35,.05,'#7a6a4a');this.box(w/2+.02,h/2,s*(d/4+.12),.02,.02,L+.3,ROPE,[s*t,0,0])}this.box(.3,0,0,w*.6,.05,d*.5,'#5a5040');return this.wall(0,0,w/2+.1,d/2+.05)},
 // Iron basket of fire on three legs.
 brazier(lit=true){this.settle(.4,.4);for(let i=0;i<3;i++){const q=i*2.094;this.box(Math.cos(q)*.22,0,Math.sin(q)*.22,.05,1,.05,IRON,[Math.sin(q)*.22,0,-Math.cos(q)*.22])}this.add(new THREE.CylinderGeometry(.36,.22,.32,9,1,true),IRON,0,1.08,0)
  if(lit){this.add(new THREE.ConeGeometry(.24,.45,6),'#ff8a3a',0,1.38,0,[0,0,0],0,this.lit);this.lightPool(2.4,'#ff9a52',.36);this.lamps.push({p:new V(0,1.5,0).applyMatrix4(this.at),color:'#ff9a52'})}
  else this.add(new THREE.CircleGeometry(.32,9).rotateX(-PI/2),'#3a3330',0,1.2,0)
  return this.round(0,0,.35)},
 // Straw man on a post for cutting practice.
 dummy(){this.settle(.3,.3,.3);this.post(0,0,1.75,.06,'#7a6a4a');this.box(0,1.3,0,1.1,.06,.06,'#7a6a4a');this.add(new THREE.CylinderGeometry(.24,.26,.75,8),STRAW,0,1.0,0,[0,0,0],.4);this.add(new THREE.SphereGeometry(.17,8,6),'#a8935e',0,1.58,0);for(const y of [.8,1.15])this.add(new THREE.TorusGeometry(.25,.025,4,10).rotateX(PI/2),ROPE,0,y,0);this.box(.1,1.05,.22,.02,.4,.02,'#6d2b27',[0,0,.7]);return this.round(0,0,.3)},
 // Spears leaning on an A-frame.
 spears(n=5){this.settle(1.1,.4,.4);for(const x of [-1,1]){this.box(x,0,-.25,.06,1.5,.06,DARK,[.25,0,0]);this.box(x,0,.25,.06,1.5,.06,DARK,[-.25,0,0])}this.box(0,1.38,0,2.2,.06,.06,DARK);for(let i=0;i<n;i++){const x=-.8+i*1.6/(n-1);this.box(x,0,.35,.035,2.5,.035,'#7a6a4a',[-.18,0,0]);this.add(new THREE.ConeGeometry(.04,.3,4),'#aab4b8',x,2.58,-.1,[-.18,0,0])}return this.wall(0,0,1.1,.4)},
 // A pot on a tripod over a ring of stones.
 cookfire(lit=true){this.lean(.8,.8,.35);for(let i=0;i<8;i++){const q=i/8*6.283;this.add(new THREE.DodecahedronGeometry(.15),'#6f6e69',Math.cos(q)*.55,.08,Math.sin(q)*.55,[i,i,0],.5)}for(let i=0;i<3;i++)this.box(0,.06,0,.9,.1,.1,'#3a2a20',[0,i*1.05,0])
  for(let i=0;i<3;i++){const q=i*2.094;this.box(Math.cos(q)*.45,0,Math.sin(q)*.45,.05,1.7,.05,'#7a6a4a',[Math.sin(q)*.28,0,-Math.cos(q)*.28])}this.box(0,.95,0,.015,.6,.015,IRON);this.add(new THREE.SphereGeometry(.28,10,6,0,6.3,PI*.35,PI*.65),IRON,0,.82,0)
  if(lit){this.lightPool(2.2,'#ff9a48',.38);this.add(new THREE.ConeGeometry(.16,.3,5),'#ff8a3a',0,.24,0,[0,0,0],0,this.lit)}return this.round(0,0,.7)},
 // Rolled bed mats and one laid out.
 bedrolls(n=3){this.settle(1,.9,.3);for(let i=0;i<n;i++)this.add(new THREE.CylinderGeometry(.16,.16,.9,8).rotateZ(PI/2),i%2?'#5a5040':'#6b5f48',0,.16+(i>1?.3:0),i*.34-.3+(i>1?-.5:0),[0,0,0],.4);this.box(1.2,0,0,.85,.04,1.9,'#7a7055');return this},
 // Arrows in a barrel and a sheaf on the ground.
 arrows(){this.settle(.3,.3,.3);this.add(new THREE.CylinderGeometry(.24,.22,.6,9),'#5d4632',0,.3,0,[0,0,0],.35);for(let i=0;i<9;i++){const q=i*.7,r=.05+.1*(i%3)/2;this.box(Math.cos(q)*r,.5,Math.sin(q)*r,.02,.8,.02,'#8a7a5c',[Math.sin(q)*.12,0,Math.cos(q)*.12]);this.box(Math.cos(q)*r*1.6,.95,Math.sin(q)*r*1.6,.05,.12,.01,'#d8d0bc',[0,q,0])}return this.round(0,0,.28)}
})

export function detail(land){
 const {world}=land
 const camps=new Set([...wilds.filter(w=>w.kind==='camp').map(w=>w.name),'Higashi Fortress','River Outpost','Kazan Plains','Snowfield Pass'])
 land.detail=(c,def)=>{
  const n=def.id,s=land.map.site(n),b=c.b
  if(n==='Hinata')graves(c)
  if(s&&(['village','port'].includes(s.icon)||n==='Hinata')&&c.homes?.length)village(c,n,s)
  if(camps.has(n))garrison(c,n,s)
  else if(/^sight war /.test(n))leftBehind(c,n)
  if(n==='Ruined Castle')rubble(c)
 }
 // Set the builder on the ground at a point given in a house's own axes.
 const onHouse=(b,h,x,z,a=0)=>{b.frame(h.x,h.z,h.a);const p=b.to(x,z);b.frame(p.x,p.z,h.a+a);return b}
 // A point is free if nothing solid is within r of it.
 const clear=(x,z,r=.25)=>{const p={x,z};world.push(p,r);return Math.hypot(p.x-x,p.z-z)<.01&&land.map.height(x,z)>.45}
 // Outside every house's eaves (and steps) in this place.
 const outHouses=(c,x,z,m=.3)=>c.b.houses.every(h=>{const R=h.rect,dx=x-R.x,dz=z-R.z,co=Math.cos(R.a),si=Math.sin(R.a);return Math.abs(dx*co-dz*si)>R.hx+m||Math.abs(dx*si+dz*co)>R.hz+m+.6})
 // A clear spot for a bigger thing: the place's own free-ground search, then nothing solid under its footprint.
 // Flat enough: a tent or a mat may tip with the ground a little, but not lie across a hillside.
 const flat=(x,z,R)=>{let lo=1e9,hi=-1e9;for(let k=0;k<9;k++){const q=k/8*6.283,m=k<8?R:0,h=land.world.height(x+Math.cos(q)*m,z+Math.sin(q)*m);lo=Math.min(lo,h);hi=Math.max(hi,h)}return hi-lo<Math.max(.25,R*.3)}
 const room=(c,w,d,a,dist,face)=>{for(let t=0;t<6;t++){const p=c.spot(w,d,a+t*.9,dist+t*.7,face===undefined?undefined:face+t*.9);if(p&&clear(p.x,p.z,Math.max(w,d)/2+.1)&&outHouses(c,p.x,p.z,Math.max(w,d)/2)&&flat(p.x,p.z,Math.max(w,d)/2))return p}return null}
 const ok=(b,h,x,z,r)=>{b.frame(h.x,h.z,h.a);const p=b.to(x,z);return clear(p.x,p.z,r)&&land.map.road(p.x,p.z)<.5}

 function village(c,n,s){
  const b=c.b,X=c.X,Z=c.Z,r=k=>rand(X|0,Z|0,300+k),fish=s.icon==='port'||n==='Kurohama Village'||s.land==='shore'
  const cloth=['#34466a','#5a3a3a','#4a5a48','#6b5a3a','#3d4a55','#6a4a5a'],hang=['#c0622a','#d8d4c4','#b8892a']
  // ---- each house: a curtain, and one or two things by the door ----
  c.homes.forEach((h,i)=>{
   // Kit houses (houses.js) bring their own noren, lantern, barrel, pots and woodpile: nothing more by their doors.
   if(h.kit||h.o?.ruin||!h.w)return
   const door=h.o?.door||1.5,hh=h.o?.h||2.5,front=h.d/2,k=r(10+i),k2=r(40+i),side=k<.5?-1:1
   if(k2<.75){b.frame(h.x,h.z,h.a);const hi=b.low(0,0,h.w/2+.25,h.d/2+.25,0,true),y=b.origin.y+Math.max(0,hi-.12),p=b.to(0,front+.1);b.frame(p.x,p.z,h.a,y).noren(door-.1,Math.min(hh-.15,2.15),cloth[Math.floor(r(20+i)*cloth.length)])}
   const sx=side*(door/2+.85)
   if(i%3!==1&&ok(b,h,sx,front+.55,.3))onHouse(b,h,sx,front+.5)[['bucket','broom','sandals'][Math.floor(r(50+i)*3)]]()
   if(h.w>4.4&&ok(b,h,-side*(h.w/2-.9),front+.45,.35)){const pick=Math.floor(r(60+i)*3);if(pick===0)onHouse(b,h,-side*(h.w/2-.9),front+.4).logs(1.2);else if(pick===1)onHouse(b,h,-side*(h.w/2-.5),front+.2).mino();else onHouse(b,h,-side*(h.w/2-.9),front+.45).tub()}
   if(r(70+i)<.45)onHouse(b,h,-side*(door/2+.9),front+.75).strings(Math.min(hh,2.4),2+Math.floor(r(80+i)*2),hang[Math.floor(r(90+i)*3)],.8)
   // Firewood stacked along one side wall.
   if(r(100+i)<.5&&ok(b,h,side*(h.w/2+.45),0,.4))onHouse(b,h,side*(h.w/2+.4),0,PI/2).logs(Math.min(2.4,h.d-.6))
   // Worn stepping stones out from the door.
   for(let j=0;j<3;j++){const x=(r(110+i*7+j)-.5)*.5,z=front+1.5+j*.75;if(ok(b,h,x,z,.2)&&(()=>{const p=b.to(x,z);return outHouses(c,p.x,p.z,.25)})())onHouse(b,h,x,z,r(120+i+j)*3).pebble(.24+.06*(j%2),j%2?'#5d5b56':'#66645e')}
  })
  // ---- worn stones scattered over the trodden ground ----
  const kit=!!c.layout_,R=(c.def.r||s.r||30)*.55
  // Laid out: the plan's props already dress the streets and yards (vkit). Only stones and the day's work on the open
  // ground between them are added here, off every street, stair and plaza.
  for(let i=0;i<60;i++){const q=r(200+i)*6.283,d=3+Math.sqrt(r(260+i))*R,x=X+Math.cos(q)*d,z=Z+Math.sin(q)*d;if(!clear(x,z,.35)||!outHouses(c,x,z)||land.map.road(x,z)>(kit?.2:.6))continue;b.frame(x,z,q).pebble(.12+.18*r(320+i),['#6a6862','#5d5b56','#77746c'][i%3])}
  // ---- the work of the day, out in the open: mats of grain, baskets, a hand cart, buckets by the well ----
  const day=kit?['dryMat','baskets','dryMat']:['dryMat','baskets','handcart','bucket','dryMat','baskets','logs','tub']
  for(let i=0;i<(n==='Hinata'?3:kit?3:7);i++){const fn=day[(i+Math.floor(r(500)*day.length))%day.length],a=r(510+i)*6.283,dist=4+r(520+i)*9,p=room(c,fn==='dryMat'?2.4:1.6,fn==='dryMat'?1.8:1.4,a,dist);if(!p||kit&&land.map.road(p.x,p.z)>.2)continue;b.frame(p.x,p.z,p.a+r(530+i)*1.2)[fn](fn==='dryMat'?['#b59a58','#8a5a3a','#c9c1a0'][i%3]:undefined)}
  // ---- two things that belong to this village alone (a laid-out village has its own: jizo, hokora, benches, racks) ----
  if(kit)return
  const own=[['hokora',1.4,1.2],['jizo',2.6,.9],['kakei',1.6,1.2],['plot',5,3.2],['daikon',2.8,.8],['board',2.2,.8],['bench',1.8,.8],['usu',1.6,1.2]]
  if(fish)own.unshift(['fishRack',3.4,.7]),own.unshift(['fishRack',3.4,.7])
  const used=new Set(),first=Math.floor(r(400)*own.length)
  for(let t=0,got=0;t<own.length&&got<(n==='Hinata'?1:3);t++){const [fn,w,d]=own[(first+t*3)%own.length];if(used.has(fn))continue;const a=r(410+t)*6.283,dist=6+r(420+t)*7
   const p=room(c,w+.6,d+.6,a,dist);if(!p)continue;used.add(fn);got++;b.frame(p.x,p.z,p.a)[fn]()}
 }
 function graves(c){
  // Offerings at the five stones by the Hinata road: cups, incense, and the wooden name boards behind them.
  const b=c.b
  for(let i=0;i<5;i++){const x=-17+i*1.6,z=12+i*.4;c.at(x,z+.45);b.add(new THREE.CylinderGeometry(.05,.04,.07,7),'#c9c1ad',-.12,.05,0);b.box(.12,0,0,.04,.3,.04,'#6d5d38');b.box(.12,.3,0,.012,.12,.012,'#d8d0bc')
   c.at(x,z-.45);for(let k=0;k<1+i%2;k++)b.box(-.15+k*.3,0,0,.11,1.1+.2*k,.025,'#9a8a6a',[0,0,.04*(k?1:-1)])}
  for(let i=0;i<6;i++)b.frame(c.X-13.8+Math.cos(i)*1.2,c.Z+12.6+Math.sin(i*1.7)*1,i).pebble(.14,'#5d5b56')
 }
 function garrison(c,n,s){
  const b=c.b,X=c.X,Z=c.Z,r=k=>rand(X|0,Z|0,500+k),big=n==='Higashi Fortress',a0=r(1)*6.283
  const kit=[['tent',3.8,3.2],['tent',3.8,3.2],['brazier',.9,.9],['brazier',.9,.9],['dummy',1.3,.6],['dummy',1.3,.6],['spears',2.4,1],['cookfire',1.8,1.8],['bedrolls',2.4,2.2],['bags',2,1.1],['arrows',.7,.7],['board',2.2,.8]]
  if(big)kit.push(['tent',3.8,3.2],['brazier',.9,.9],['dummy',1.3,.6],['bags',2,1.1],['spears',2.4,1],['dummy',1.3,.6],['cookfire',1.8,1.8],['bedrolls',2.4,2.2],['arrows',.7,.7],['tent',3.8,3.2],['bags',2,1.1],['brazier',.9,.9])
  kit.forEach(([fn,w,d],i)=>{const a=a0+i*2.399,dist=(fn==='tent'?9:5)+r(10+i)*(big?11:6);const p=room(c,w+.5,d+.5,a,dist,fn==='dummy'||fn==='board'?a+PI:undefined);if(p){b.frame(p.x,p.z,p.a)[fn]()}})
 }
 function rubble(c){
  // Fallen stone, roof tiles and charred beams across the castle yard.
  const b=c.b,r=k=>rand(c.X|0,c.Z|0,900+k)
  for(let i=0;i<70;i++){const q=r(i)*6.283,d=4+Math.sqrt(r(100+i))*19,x=c.X+Math.cos(q)*d,z=c.Z+Math.sin(q)*d,s=.15+.45*r(200+i)**2;if(!clear(x,z,s+.2)||!outHouses(c,x,z)||land.map.road(x,z)>.3)continue
   b.frame(x,z,q);b.settle(s,s,.3);if(i%4===3)b.add(new THREE.BoxGeometry(.34,.05,.26),'#4a4542',0,.03,0,[.15,q,.1],.4);else b.add(new THREE.DodecahedronGeometry(s).scale(1,.6,1),['#6f6e69','#7b7a74','#5d5c58'][i%3],0,s*.35,0,[i,i*2,0],.6)}
  for(let i=0;i<6;i++){const p=room(c,3.4,.8,r(300+i)*6.283,7+r(310+i)*12);if(!p)continue;b.frame(p.x,p.z,p.a+r(320+i));b.settle(1.6,.2,.4);b.box(0,0,0,3.2,.24,.24,i%2?'#2a2522':'#3d3129',[0,0,.06*(i%3-1)]);if(i%2)b.post(1.9,.4,.7+r(330+i),.12,'#2a2522')}
 }
 function leftBehind(c,n){
  // What a moved-on war line leaves: a slack tent, a cold fire, bedding, a broken cart wheel.
  const b=c.b,r=k=>rand(c.X|0,c.Z|0,700+k)
  for(const [fn,w,d,arg] of [['tent',3.6,3,undefined],['cookfire',1.8,1.8,false],['bedrolls',2.4,2.2],['arrows',.7,.7]]){const p=room(c,w+.4,d+.4,r(fn.length)*6.283,4+r(fn.length+9)*4);if(p)b.frame(p.x,p.z,p.a)[fn](arg)}
 }
}
