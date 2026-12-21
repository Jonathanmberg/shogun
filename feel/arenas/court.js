// THE FIRST SHOGUN: the Temple Court. "Court of Seven Lights" (plan/arenas.md §8, plan/arena-shogun.png).
// Additions only, to the court finale.js builds (it calls courtDress(c) once its stone, steps, walls and lamps stand).
// Raked white gravel over the pavers, seven empty suits of armour that each light in a dead Sin's colour, a throne under
// a lacquer canopy with the white curtain behind it, two bronze braziers with white fire, white banners, black pines, and
// three lit windows in the keep so it reads through the fog. Nothing stands inside r 10.5 of the court centre.
// Coordinates are court-local (c.at): x east, z south, z -15 is the foot of the keep side, +15 the gate.
import * as THREE from 'three'
import {extras,rng,shide,lightPool,put,needlePad} from './cparts.js'
import {lands,dead} from '../territories.js'
import {state} from '../state.js'
const PI=Math.PI,V=THREE.Vector3,LAC='#262325',GOLD='#c9a24a',WHITE='#eceae2'
// Where each commander's armour waits: west side north to south, then east. Same order as lands (Greed ... Pride).
const STANDS=[[-12.4,-9],[-12.4,-3],[-12.4,3],[-12.4,9],[12.4,-6],[12.4,0],[12.4,6]]
export function courtDress(c){
 const b=c.b,X=extras(b),open=!!state.flags.templeOpen,land=c.land
 // ---- raked gravel: pale rings round the centre, the rake lines darker, a stone edging at the rim ----
 c.at(0,0)
 {const rings=26,R=10.2;for(let i=0;i<rings;i++){const r0=i*R/rings,r1=(i+1)*R/rings-.04,g=new THREE.RingGeometry(Math.max(.02,r0),r1,72,1).rotateX(-PI/2),cc=new THREE.Color(i%2?'#b7b2a5':'#a49f93').multiplyScalar(i===rings-1?.7:1),C=[];for(let j=0;j<g.attributes.position.count;j++)C.push(cc.r,cc.g,cc.b);g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.translate(0,.012,0);put(b,g,X.line)}
  // the furrows: thin dark lines between the bands
  for(let i=1;i<26;i++){const r=i*10.2/26-.02,g=new THREE.RingGeometry(r-.025,r+.025,72,1).rotateX(-PI/2),C=[];for(let j=0;j<g.attributes.position.count;j++)C.push(.34,.33,.31);g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.translate(0,.016,0);put(b,g,X.line)}}
 // ---- the seven suits of armour ----
 const sins=lands.filter(l=>l.sin)
 sins.forEach((l,i)=>{const [x,z]=STANDS[i],lit=dead(l);c.at(x,z,x<0?PI/2:-PI/2);armour(b,l.color,lit);if(lit)lightPool(X,b,1.8,l.color,.42)})
 // ---- the throne on the dais, its canopy, the white curtain behind ----
 c.at(0,-12.9,0)
 {b.box(0,0,0,1.6,.32,1.3,LAC).box(0,.32,0,1.66,.05,1.36,GOLD).box(0,.37,.05,1.3,.22,1.0,'#3a2a2e').box(0,.59,.05,1.25,.08,.95,'#7b1f28')
  b.box(0,.37,-.5,1.5,1.75,.16,LAC).box(0,2.12,-.5,1.7,.12,.22,LAC);for(const s of [-1,1])b.box(s*.75,2.18,-.5,.2,.1,.24,GOLD,[0,0,s*-.3])
  b.add(new THREE.TorusGeometry(.3,.035,6,24),GOLD,0,1.35,-.4).add(new THREE.CircleGeometry(.28,24),'#3a2a2e',0,1.35,-.41)
  for(let i=0;i<8;i++){const q=i/8*2*PI;b.box(Math.cos(q)*.15,1.35+Math.sin(q)*.15,-.4,.05,.18,.02,GOLD,[0,0,q])}
  for(const s of [-1,1]){b.box(s*.72,.37,.05,.14,.62,1.0,LAC).box(s*.72,.99,.05,.2,.05,1.06,GOLD)}
  // a sword rest before it, empty
  b.box(0,0,.95,.9,.2,.3,LAC);for(const s of [-1,1])b.box(s*.32,.2,.95,.06,.22,.06,GOLD)
  b.wall(0,0,.85,.7)}
 // the canopy: four black posts, a lacquer roof with gold ridge ends, tassels at the corners
 c.at(0,-12.1,0)
 for(const x of [-3,3])for(const z of [-1.85,1.8]){b.post(x,z,4.55,.09,LAC);b.box(x,4.4,z,.26,.12,.26,GOLD);b.round(x,z,.14);b.add(new THREE.SphereGeometry(.09,8,6),GOLD,x,4.18,z+(z>0?.18:-.18)).add(new THREE.CylinderGeometry(.06,.01,.55,6),'#b8322c',x,3.83,z+(z>0?.18:-.18))}
 {const r=[];b.roof(7.4,4.8,.9,4.55,'#2c2426',r,.3);b.parts.push(...r);b.box(0,4.48,0,6.4,.12,3.8,'#7b1f28');for(const s of [-1,1])b.box(0,4.4,s*1.85,6.2,.18,.08,LAC);for(const s of [-1,1])b.box(s*3,4.4,0,.08,.18,3.6,LAC)
  // a white valance under the front eave
  for(let i=0;i<12;i++)b.box(-2.75+i*.5,3.98,1.9,.46,.42,.02,i%2?WHITE:'#d9d6cc')}
 // the jinmaku behind: white cloth in panels with black bands and the crest, wrapping round the back of the dais
 {c.at(0,-14.45,0);const W=10.4;for(const x of [-W/2,-W/4,0,W/4,W/2]){b.post(x,0,3.1,.06,LAC);b.round(x,0,.1)}b.box(0,3.02,0,W+.2,.06,.06,LAC)
  for(let i=0;i<16;i++){const x=-W/2+W*(i+.5)/16,g=new THREE.PlaneGeometry(W/16+.01,1.95,1,6),p=g.attributes.position;for(let j=0;j<p.count;j++)p.setZ(j,.05*Math.sin(p.getY(j)*2+i*1.3));g.computeVertexNormals();b.add(g,i%2?WHITE:'#e2dfd6',x,2.02,0,[0,0,0],.2)}
  for(const y of [2.72,1.3])b.box(0,y,.03,W,.16,.02,'#1c1b1d')
  for(const x of [-3.2,0,3.2]){b.add(new THREE.TorusGeometry(.38,.06,6,28),'#1c1b1d',x,2.02,.05);b.add(new THREE.CircleGeometry(.16,16),'#1c1b1d',x,2.02,.05)}
  b.wall(0,0,W/2,.12)}
 // ---- the bronze braziers: white fire once the gate is open ----
 for(const s of [-1,1]){c.at(s*6.2,-10,0)
  for(let i=0;i<3;i++){const q=i*2*PI/3+.5;b.box(Math.cos(q)*.42,0,Math.sin(q)*.42,.08,1.55,.08,'#5a4a32',[Math.sin(q)*.2,0,-Math.cos(q)*.2])}
  b.add(new THREE.CylinderGeometry(.08,.12,1.4,8),'#6a5638',0,.8,0).add(new THREE.CylinderGeometry(.62,.32,.5,14,1,true),'#7a6440',0,1.75,0,[0,0,0],.5).add(new THREE.TorusGeometry(.62,.05,6,20).rotateX(PI/2),GOLD,0,2,0)
  b.add(new THREE.CircleGeometry(.58,14).rotateX(-PI/2),'#2a2624',0,1.93,0)
  if(open){for(let i=0;i<5;i++){const q=i/5*2*PI;b.add(new THREE.ConeGeometry(.16,.65+.2*(i%2),6),'#f2f4fb',Math.cos(q)*.22,2.25,Math.sin(q)*.22,[0,0,0],0,b.lit)}b.add(new THREE.ConeGeometry(.26,1.05,7),'#ffffff',0,2.42,0,[0,0,0],0,b.lit);b.lamp(0,2.3,0,'#e8eef8');lightPool(X,b,3,'#dfe6f2',.45)}
  else for(let i=0;i<6;i++)b.add(new THREE.DodecahedronGeometry(.12),'#3e3a36',Math.cos(i)*.25,1.98,Math.sin(i*1.7)*.25)
  b.round(0,0,.55)}
 // ---- white nobori in the north corners ----
 for(const s of [-1,1]){c.at(s*13.1,-11.6,s<0?0:PI)
  b.post(0,0,6.4,.06,LAC);b.round(0,0,.12);b.box(.45,6.15,0,.95,.05,.05,LAC)
  const g=new THREE.PlaneGeometry(.85,3.4,1,10),p=g.attributes.position;for(let j=0;j<p.count;j++)p.setZ(j,.06*Math.sin(p.getY(j)*1.8+s));g.computeVertexNormals();b.add(g,WHITE,.46,4.42,0,[0,0,0],.2)
  b.add(new THREE.TorusGeometry(.26,.045,6,24),'#1c1b1d',.46,5.35,.04).add(new THREE.CircleGeometry(.1,12),'#1c1b1d',.46,5.35,.04)
  for(const y of [3.05,3.6])b.box(.46,y,.04,.75,.05,.01,'#1c1b1d')}
 // ---- black pines in the north corners, trained flat against the wind ----
 for(const s of [-1,1]){c.at(s*11.6,-15.3,s);pine(b,X,s,77+s)}
 // ---- the keep: three lit windows, so it is a shape in the fog and not a hole ----
 {const site=land.map.site('Shogun’s Temple');b.frame(site.x,site.y-44,0);const w=15,lv=[[0,1],[1,-1],[2,0]];let y=2.6
  for(let i=0;i<3;i++){const S=w*(1-.24*i)*.78,h=2.4-.25*i;for(const [l,kx] of lv)if(l===i)b.box(kx*S*.28,y+h*.35+.04,S/2+.075,.42,.6,.03,'#ffcf8a',undefined,b.lit);y+=h+.55}}
 // ---- the gravel is the court's floor; when the court comes apart (finale.js, the black plane) it goes with it ----
 X.finish()
 const g=X.meshes.line;if(g){let t=0;c.tick(dt=>{t-=dt;if(t>0||!g.visible)return;t=.4;for(const o of land.scene.children)if(o.isMesh&&o.visible&&o.renderOrder===1&&o.geometry?.parameters?.width===190&&o.material?.color?.getHex()===0){g.visible=false;break}})}
}
// A suit of armour on its stand, facing local +z, with nobody in it. lit: the lacing and the eyes of the mask burn in its colour.
function armour(b,color,lit){
 const lace=lit?color:'#4a403c',L=lit?b.lit:b.parts,IRON='#2e2c2e'
 // the armour box it was brought in, black lacquer with gold corners
 b.box(0,0,-.05,.95,.5,.6,LAC).box(0,.5,-.05,.99,.05,.64,'#1c1a1c');for(const x of [-.47,.47])for(const z of [-.34,.24])b.box(x,.05,z,.06,.42,.06,GOLD)
 // the stand: a post and the shoulder bar
 b.post(0,-.05,1.75,.04,DARKW,.55);b.box(0,1.72,-.05,.9,.05,.05,DARKW)
 // do: the cuirass, lames stepping out toward the chest, laced top to bottom
 for(let j=0;j<6;j++){const w=.5+.04*Math.min(j,3),y=.98+j*.12;b.box(0,y,-.02,w,.11,.36,j%2?'#2b2a2d':'#232225')}
 for(let i=0;i<7;i++){const x=-.24+i*.08;b.box(x,1,.165,.018,.7,.012,lace,undefined,L)}
 b.box(0,1.7,.0,.44,.08,.3,'#2b2a2d')
 // kusazuri: five skirt panels hanging from the waist, flaring
 for(let i=0;i<5;i++){const q=(i-2)*.42,x=Math.sin(q)*.3,z=Math.cos(q)*.2-.04;b.box(x,.6,z,.2,.36,.04,'#232225',[-.15,q,0]);b.box(x,.62,z+.025,.16,.03,.01,lace,[-.15,q,0],L)}
 // sode: big shoulder plates hanging off the bar
 for(const s of [-1,1]){b.box(s*.42,1.2,-.02,.06,.48,.34,'#29282b',[0,0,s*.22]);for(let j=0;j<4;j++)b.box(s*.45,1.25+j*.1,-.02,.012,.012,.36,lace,[0,0,s*.22],L)}
 // kabuto: bowl, flared neck guard in three rings, turn-backs, the gold crest
 const hy=1.98;b.add(new THREE.SphereGeometry(.2,14,8,0,2*PI,0,PI/2),IRON,0,hy,-.03,[0,0,0],.5)
 for(let j=0;j<3;j++)b.add(new THREE.CylinderGeometry(.21+j*.05,.25+j*.05,.07,16,1,true,PI*.65,PI*1.7),'#29282b',0,hy-.04-j*.07,-.03,[0,0,0],.4)
 for(const s of [-1,1])b.box(s*.22,hy-.02,.08,.05,.12,.1,'#29282b',[0,s*.5,0])
 for(const s of [-1,1])b.box(s*.12,hy+.25,.12,.04,.34,.025,GOLD,[0,0,s*-.55])
 b.box(0,hy+.07,.15,.08,.08,.03,GOLD)
 // menpo: the mask, black lacquer with a moustache of bristle; its eye slits glow when lit
 b.box(0,hy-.24,.14,.24,.2,.06,'#1f1d1f').box(0,hy-.21,.17,.16,.025,.02,'#6a6660');for(const s of [-1,1])b.box(s*.06,hy-.12,.155,.06,.022,.02,lit?color:'#0e0d0e',undefined,L)
 b.box(0,hy-.36,.13,.3,.1,.05,'#29282b')
 return b.round(0,0,.55)
}
const DARKW='#2a2224'
// A black pine trained flat: a twisting trunk leaning in, three or four flat pads of needles on the ends of its limbs.
function pine(b,X,s,seed){
 const rnd=rng(seed),bark='#3a302c',pts=[new V(0,-.3,0)];for(let i=1;i<6;i++){const p=pts[i-1];pts.push(new V(p.x-s*(.3+.2*rnd()),p.y+.85,p.z+(.25*Math.sin(i*1.7))))}
 const limb=(a,e,r0,r1)=>{const d=e.clone().sub(a),g=new THREE.CylinderGeometry(r1,r0,d.length(),7,1,true);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),d.normalize()));b.add(g,bark,(a.x+e.x)/2,(a.y+e.y)/2,(a.z+e.z)/2,[0,0,0],.4)}
 for(let i=0;i<5;i++)limb(pts[i],pts[i+1],.32-i*.045,.28-i*.045)
 const pads=[[pts[5],1.7],[pts[3].clone().add(new V(s*1.4,.3,.4)),1.3],[pts[4].clone().add(new V(-s*1.2,.1,-.5)),1.2],[pts[2].clone().add(new V(-s*1.6,.4,.6)),1.05]]
 for(const [p,r] of pads){if(p!==pts[5])limb(pts[3],p,.12,.06)
  needlePad(b,X,p.x,p.y+.12,p.z,r,seed*7+r*10)}
 b.round(0,0,.35)
}
