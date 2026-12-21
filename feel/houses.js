// The house kit: every house in a laid-out village (plan/villages.md section 2). Builder A owns this file.
//
// ==== FROZEN API (do not change the signature; fields may be added) ==========================================
//
// import {house,leanTo,HOUSE_TYPES} from './houses.js'      (also: b.kit(spec) === house(b,spec), b is a structures.js Builder)
//
// house(b, spec) -> info
//  spec (all optional except type, w, d):
//   id        string         layout id ('N3'); also seeds the look when seed is not given
//   type      'minka'|'farm'|'nagaya'|'nikai'|'shop'|'kura'|'inn'|'shrine'|'hall'|'smithy'|'mill'|'boathouse'|'gatehouse'
//   x, z      world xz of the FOOTPRINT CENTRE (layout x,z plus the site centre). Omit both to build at b's current frame.
//   face      door direction in degrees, layout convention: the door points along (sin a, cos a). Ignored without x,z.
//   w, d      wall footprint in metres: w across the front (door side), d front to back
//   floors    1 | 2                                    (default by type)
//   roof      'kirizuma'|'irimoya'|'yosemune'|'kayabuki'|'stacked'|'shed'   (default by type; 'stacked' = pent roof + main)
//   porch     engawa depth in front, 0 = none          (default by type table)
//   steps     run of the steps in front of the engawa/door (default by type)
//   base      floor height above the HIGHEST ground under the walls (default by type)
//   floorY    world floor height; overrides the live-ground computation
//   door      door WIDTH in metres (default 1.5). NOT the layout's door point: that is returned as info.door. Non-numbers are ignored.
//   doorX     door offset along the front from the centre (default: seeded)
//   doors     nagaya: number of units/doors (default round(w/3.3))
//   awning    shop: awning depth over the stall (default 1.4)
//   lit       shoji windows glow (default true; always night)
//   lantern   true/false: hanging lantern at the door (default: seed, ~60%)
//   smoke     true: chimney stub with a smoke plume
//   burnable  default true for 1-floor minka, farm and nagaya
//   wall, trim, roofColor, noren   colour overrides (otherwise picked by type + seed)
//   seed      number; two houses with the same type and size never look identical
//   solid     default true: one collider over walls + engawa + steps (houses are closed, never entered)
//  info (also pushed to b.houses, so cam.js / land.js cutaway and the lens-house cut keep working):
//   {id, type, x, z, a, w, d, floors,
//    door:[x,z]          world walk-to point in front of the steps (steps foot + 0.6 m), as plan door points
//    doorAt:{x,y,z}      the closed door itself (threshold, world)
//    floorY, eaveY, ridgeY   world heights (eaveY: where the roof meets the wall top; ridgeY: top of the ridge cap)
//    mesh                the roof (+ upper storey, pent roofs) as ONE mesh, separate for the cutaway; null at no roof
//    rect:{x,z,hx,hz,a}  walls + eaves, centred on the footprint (same meaning as the old b.house rect)
//    has(p)              true when p.x,p.z is inside the walls
//    smoke:{x,y,z}|null  chimney top; burnable; lantern:{x,y,z}|null}
//
// leanTo(b, poly)     board fence + small shed roof over a 4-point world polygon (layout `solids` "lean-to between A and B"),
//                     with a collider. Returns b.
// HOUSE_TYPES         the per-type defaults table (porch, steps, base, eave height, floors, roof).
//
// LOD and smoke are automatic: Builder.finish() registers the place; houses whose centre is more than 40 m from the player
// swap to a low roof, and the whole place swaps its detail mesh for a low box+roof merge when all of it is beyond 40 m.
// ==============================================================================================================
// Kit meshes are not ray targets for cam.js (roofed / blocked): the houses are closed, and an eave over an alley must never read
// as "indoors". The glyph shader's own cut (clear:true) keeps them out of the camera's way.
import * as THREE from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {glyphs,hero} from './ascii.js'
import {paint} from './nature.js'
const V=THREE.Vector3,PI=Math.PI,M4=THREE.Matrix4,QT=THREE.Quaternion,EU=THREE.Euler
const std=(side=THREE.DoubleSide)=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side})
// Same letter sizes as structures.js (body: solidMaterial, roofs: roofMaterial), so kit houses read like everything else.
// Front faces only: every body part is a closed box, and back faces would be shaded for nothing (no early-z under discard).
const bodyMat=glyphs(std(THREE.FrontSide),{cell:[.055,.095],space:'rest',gap:.36,clear:true,land:true,grey:.78})
const roofMat=glyphs(std(),{cell:[.075,.13],space:'rest',gap:.3,clear:true,land:true,grey:.66})
// Chimney smoke in letters: small, dim, cold grey puffs. Each puff is a disc of letters; as it rises its instance colour dims,
// so fewer and fainter letters survive (the low rows of the glyph ramp: . , ~ - :) and it thins out to nothing.
const smokeMat=glyphs(new THREE.MeshBasicMaterial({color:'#ffffff',side:THREE.DoubleSide,depthWrite:false}),{cell:[.12,.16],gap:.3,clear:true,
 fragment:'{float lum=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));if(length(vSheet-.5)>.46||hash(id+5.)>.05+lum*16.)discard;}'})
const noRay=()=>{}

export const HOUSE_TYPES={
 minka:    {porch:.9, steps:1,  base:.6, eave:2.6,rise:2.1,floors:1,roof:'irimoya'},
 farm:     {porch:0,  steps:.8, base:.4, eave:2.4,rise:3.4,floors:1,roof:'kayabuki'},
 nagaya:   {porch:.8, steps:.9, base:.5, eave:2.5,rise:2.1,floors:1,roof:'irimoya'},
 nikai:    {porch:.6, steps:.9, base:.5, eave:5.0,rise:2.2,floors:2,roof:'stacked'},
 shop:     {porch:0,  steps:.6, base:.3, eave:4.8,rise:2.2,floors:2,roof:'stacked',awning:1.4},
 kura:     {porch:0,  steps:.9, base:.7, eave:5.2,rise:2.2,floors:2,roof:'stacked'},
 inn:      {porch:1,  steps:1.1,base:.6, eave:5.4,rise:2.2,floors:2,roof:'stacked'},
 shrine:   {porch:.8, steps:1.6,base:1.1,eave:2.4,rise:2.1,floors:1,roof:'irimoya'},
 hall:     {porch:1.2,steps:1.8,base:1.1,eave:3.6,rise:2.1,floors:1,roof:'irimoya'},
 smithy:   {porch:0,  steps:.5, base:.25,eave:2.9,rise:2.1,floors:1,roof:'irimoya'},
 mill:     {porch:0,  steps:.8, base:.5, eave:2.8,rise:2.1,floors:1,roof:'irimoya'},
 boathouse:{porch:0,  steps:0,  base:.5, eave:3.0,rise:2.1,floors:1,roof:'irimoya'},
 gatehouse:{porch:0,  steps:.4, base:.3, eave:3.0,rise:1.6,floors:1,roof:'kirizuma'},
}
// Dark enough to read as old wood, never darker than #3d3129: near-black reads as a hole in the glyph shader.
const WOODS=['#6a503a','#5f4836','#71563e','#62503f'],DARKS=['#3d3129','#45372c','#40342b'],STONE='#7b7a74',STONE2='#6c6b65'
const PLASTERS=['#7d776a','#757062','#847d6d','#6f6a5f','#807867'],KURA=['#d2cec2','#c8c3b5','#dad5c8'],STRAWS=['#93804f','#8a7748','#9c8857']
const TILES=['#5a6569','#606a6c','#586166','#66696a'],NOREN=['#3f5590','#4a62a0','#a63a33','#93352f','#c9bc9a','#b8aa86'],VERMILION='#93392e'
const GLOW='#ffcf8a',GLOW2='#f2b86e',PAPER='#e9c98c'
const hashStr=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
const rng=s=>{s=(s|0)||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const tint=(c,k)=>'#'+new THREE.Color(c).multiplyScalar(k).getHexString()
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))

// ---------------- geometry helpers (local house coords; b.add puts them in the world) ----------------
// Convex polygon [[x,z]...] clipped to a*x+c*z<=e.
function clip(P,a,c,e){const o=[];for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],fp=a*p[0]+c*p[1]-e,fq=a*q[0]+c*q[1]-e;if(fp<=0)o.push(p);if((fp<0&&fq>0)||(fp>0&&fq<0)){const t=fp/(fp-fq);o.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}return o}
// A surface over a convex polygon, every fan triangle cut into n*n so that a curved height reads. map(u,v)->[x,y,z].
function surf(P,map,n){const pos=[];if(P.length<3)return null
 for(let i=1;i<P.length-1;i++){const A=P[0],B=P[i],C=P[i+1],pt=(a,b)=>{const c=n-a-b;return map((A[0]*c+B[0]*a+C[0]*b)/n,(A[1]*c+B[1]*a+C[1]*b)/n)}
  for(let a=0;a<n;a++)for(let b=0;b<n-a;b++){pos.push(...pt(a,b),...pt(a+1,b),...pt(a,b+1));if(a+b<n-1)pos.push(...pt(a+1,b),...pt(a+1,b+1),...pt(a,b+1))}}
 return tri(pos)}
function tri(pos){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g}
// Interval of the line u=c inside a convex polygon (v range).
function span(P,c){let lo=1e9,hi=-1e9;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];if((p[0]-c)*(q[0]-c)<=0&&p[0]!==q[0]){const v=p[1]+(q[1]-p[1])*(c-p[0])/(q[0]-p[0]);lo=Math.min(lo,v);hi=Math.max(hi,v)}else if(p[0]===c){lo=Math.min(lo,p[1]);hi=Math.max(hi,p[1])}}return hi>lo?[lo,hi]:null}
// A tile row (round tile) down the slope: a low two-faced ridge following the surface from v0 to v1 at u=c.
function rib(pos,map,c,v0,v1,m=4,rw=.07,rh=.06){for(let i=0;i<m;i++){const va=v0+(v1-v0)*i/m,vb=v0+(v1-v0)*(i+1)/m,la=map(c-rw,va),lb=map(c-rw,vb),ra=map(c+rw,va),rb=map(c+rw,vb),ta=map(c,va),tb=map(c,vb);ta[1]+=rh;tb[1]+=rh
 pos.push(...la,...ta,...lb,...lb,...ta,...tb,...ta,...ra,...tb,...tb,...ra,...rb)}}
// A vertical band hanging along a line of 3D points (fascia, thatch edge, barge board).
function band(pos,pts,up,down,out=[0,0]){for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],A=[a[0]+out[0],a[1]+up,a[2]+out[1]],B=[b[0]+out[0],b[1]+up,b[2]+out[1]],C=[a[0]+out[0],a[1]-down,a[2]+out[1]],D=[b[0]+out[0],b[1]-down,b[2]+out[1]];pos.push(...A,...C,...B,...B,...C,...D)}}
// A beam along a 3D polyline (ridges, hip ridges): boxes from point to point.
function beam(list,pts,wid,hei){for(let i=0;i<pts.length-1;i++){const a=new V(...pts[i]),c=new V(...pts[i+1]),D=c.clone().sub(a),L=D.length();if(L<1e-3)continue;const g=new THREE.BoxGeometry(wid,hei,L+.02);g.applyQuaternion(new QT().setFromUnitVectors(new V(0,0,1),D.normalize()));const m=a.add(c).multiplyScalar(.5);g.translate(m.x,m.y,m.z);list.push(g)}}
// Single sheets in the front-sided body mesh get their back faces as well.
const dbl=g=>{g=g.index?g.toNonIndexed():g;const n=g.attributes.position.count,out=g.clone();for(const k in g.attributes){const A=g.attributes[k],s=A.itemSize,a=new Float32Array(n*2*s);a.set(A.array);for(let i=0;i<n;i+=3)for(const [j,q] of [[0,0],[1,2],[2,1]])for(let c=0;c<s;c++)a[(n+i+j)*s+c]=A.array[(i+q)*s+c]*(k==='normal'?-1:1);out.setAttribute(k,new THREE.BufferAttribute(a,s))}return out}
// A box without some faces: wall-mounted parts never show their back (against the wall) or their bottom (the camera is above).
// Face order of BoxGeometry: +x -x +y -y +z -z. keep: a 6-char mask of '1'/'0'.
const cut=(W,Hh,D,keep)=>{const g=new THREE.BoxGeometry(W,Hh,D),I=g.index.array,o=[];for(let f=0;f<6;f++)if(keep[f]==='1')for(let k=0;k<6;k++)o.push(I[f*6+k]);g.setIndex(o);return g}
const merge=l=>l.length?mergeGeometries(l.map(g=>g.index?g.toNonIndexed():g)):null
const painted=(l,color,shade=.25)=>l.map(g=>{if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));return paint(g,color,shade)}).map(g=>{if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));return g})

// ---------------- roofs ----------------
// Built in house-local coords with the floor at y 0. o: {kind, w, d, yE (eave height at the wall line), rise, ofF, ofB, ofS,
// tile, thatch, seed fn}. The planes all pass through yE at the wall lines, so the walls (which stop at yE) always meet the roof.
// Returns {hi:[painted geoms], lo:[painted geoms], at(x,z), ridgeY, wallTop}.
const roofCache=new Map()
function roof(o){
 const key=JSON.stringify(o);if(roofCache.has(key))return roofCache.get(key)
 const {kind,w,d,yE,rise,ofF,ofB,ofS,tile,thatch}=o,k=rise/(d/2),yR=yE+rise,T=thatch?.55:0
 const X=w/2+(kind==='kirizuma'?.55:ofS),Zf=d/2+ofF,Zb=d/2+ofB
 const F=[yE+k*d/2,0,-k],B=[yE+k*d/2,0,k],Sr=[yE+k*w/2,-k,0],Sl=[yE+k*w/2,k,0]
 const gFrac=thatch?.72:.45,yG=yE+gFrac*rise,G=[yG,0,0],og=thatch?.25:.35
 const Xg=kind==='irimoya'?Math.max(.6,w/2-gFrac*rise/k):0
 const hip=kind==='irimoya'||kind==='yosemune',hp=(p,x,z)=>p[0]+p[1]*x+p[2]*z
 const rect=[[-X,-Zb],[X,-Zb],[X,Zf],[-X,Zf]]
 const le=(P,p,q)=>clip(P,p[1]-q[1],p[2]-q[2],q[0]-p[0])        // keep where plane p is not above plane q
 const base=(x,z)=>{const f=Math.min(hp(F,x,z),hp(B,x,z));if(!hip)return f;if(kind==='irimoya'&&Math.abs(x)<=Xg+og&&f>=yG-1e-4)return f;return Math.min(f,hp(Sr,x,z),hp(Sl,x,z))}
 const yLow=yE-k*Math.max(ofF,ofB),sag=thatch?-.14:.13,lift=thatch?0:(kind==='kirizuma'?.08:.18)
 // Past the wall line the eaves flatten out (half the pitch), so the eave edge stays high and the walls show under it.
 const flat=thatch?.25:.5,outE=(x,z)=>kind==='kirizuma'?Math.max(0,Math.abs(z)-d/2):Math.max(0,Math.abs(z)-d/2,Math.abs(x)-w/2)
 const at=(x,z)=>{const y=base(x,z),t=clamp((y-yLow)/(yR-yLow),0,1),cx=Math.abs(x)/X,cz=z>0?z/Zf:-z/Zb;return y-sag*Math.sin(PI*t)+lift*cx**4*cz**4+T+flat*k*outE(x,z)}
 // The regions where each plane is the roof.
 const regions=[] // {P:poly in (u,v), map, ribAxis}
 const mapXZ=(x,z)=>[x,at(x,z),z],mapZX=(z,x)=>[x,at(x,z),z]
 let polF,polB
 if(kind==='irimoya'){
  polF=[le(le(le(le(rect,F,B),F,Sr),F,Sl),F,G),clip(clip(le(rect,F,B),1,0,Xg+og),-1,0,Xg+og)]
  polF[1]=clip(polF[1],0,1,(yG-F[0])/F[2]) // F >= yG  <=>  z <= (yG-F0)/F2 (F2<0)
  polB=[le(le(le(le(rect,B,F),B,Sr),B,Sl),B,G),clip(clip(le(rect,B,F),1,0,Xg+og),-1,0,Xg+og)]
  polB[1]=clip(polB[1],0,-1,-(yG-B[0])/B[2])
  regions.push(...polF.map(P=>({P,map:mapXZ})),...polB.map(P=>({P,map:mapXZ})))
  for(const S of [Sr,Sl]){const others=[F,B,S===Sr?Sl:Sr,G];let P=rect;for(const q of others)P=le(P,S,q);regions.push({P:P.map(([x,z])=>[z,x]),map:mapZX})}
 }else if(kind==='yosemune'){
  for(const S of [F,B,Sr,Sl]){let P=rect;for(const q of [F,B,Sr,Sl])if(q!==S)P=le(P,S,q);regions.push(S===F||S===B?{P,map:mapXZ}:{P:P.map(([x,z])=>[z,x]),map:mapZX})}
 }else{for(const S of [F,B])regions.push({P:le(rect,S,S===F?B:F),map:mapXZ})}
 const sub=2,col=tile,hi=[],lo=[],wall=[],trim=[],ribs=[],courses=[],edge=[],ridge=[]
 for(const r of regions){if(r.P.length<3)continue;hi.push(surf(r.P,r.map,sub));lo.push(surf(r.P,(u,v)=>{const p=r.map(u,v);return p},1))
  // Tile rows: a raised course line every 0.3 m down the slope (one face catches the light, one drops into shade: a clear
  // line at the game camera, like ref3), and the round-tile ribs running down the slope every 0.6 m.
  if(!thatch){const us=r.P.map(p=>p[0]),u0=Math.min(...us),u1=Math.max(...us),vs=r.P.map(p=>p[1]),v0=Math.min(...vs),v1=Math.max(...vs)
   for(let c=Math.ceil((u0+.15)/.6)*.6;c<u1-.15;c+=.6){const s=span(r.P,c);if(s&&s[1]-s[0]>.3)rib(ribs,r.map,c,s[0]+.04,s[1]-.04,s[1]-s[0]>2?2:1,.06,.05)}
   const Pt=r.P.map(([u,v])=>[v,u]),mt=(a,b)=>r.map(b,a)
   for(let c=Math.ceil((v0+.02)/.3)*.3;c<v1;c+=.3){if(Math.abs(c)<.2)continue;const s=span(Pt,c);if(s&&s[1]-s[0]>.3)rib(courses,mt,c,s[0]+.02,s[1]-.02,s[1]-s[0]>4?3:s[1]-s[0]>1.5?2:1,.06,.085)}}}
 // Eave fascia (tiles) or the cut thatch edge, all round the eave rectangle except the gable ends of a kirizuma.
 const along=(a,b,n)=>Array.from({length:n+1},(_,i)=>{const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n;return [x,at(x,z),z]})
 const edges=kind==='kirizuma'?[[rect[2],rect[3]],[rect[0],rect[1]]]:[[rect[0],rect[1]],[rect[1],rect[2]],[rect[2],rect[3]],[rect[3],rect[0]]]
 for(const [a,b_] of edges){const L=Math.hypot(b_[0]-a[0],b_[1]-a[1]),pts=along(a,b_,Math.max(4,Math.round(L/.9)));if(thatch)band(edge,pts,0,T+.04);else{band(edge,pts,.05,.2);beam(trim,pts.map(p=>[p[0],p[1]+.07,p[2]]),.12,.11)}}
 // Ridge: a capped beam with end tiles (onigawara) or a thatch ridge with crossed sticks.
 const xr=kind==='irimoya'?Xg+og:kind==='kirizuma'?X:Math.max(0,w/2-d/2)
 const ridgeY=at(0,0)+(thatch?.45:.34)
 if(xr>0){const rp=along([-xr,0],[xr,0],Math.max(2,Math.round(xr*2/.8)))
  if(thatch){beam(ridge,rp.map(p=>[p[0],p[1]+.12,p[2]]),.7,.36);for(let x=-xr+.4;x<xr-.2;x+=.75){for(const s of [-1,1]){const g=new THREE.BoxGeometry(.09,.09,1.1);g.rotateX(s*.7);g.translate(x,at(x,0)+.42,0);ridge.push(g)}}}
  else{beam(ridge,rp.map(p=>[p[0],p[1]+.1,p[2]]),.34,.2);beam(ridge,rp.map(p=>[p[0],p[1]+.26,p[2]]),.22,.14)
   for(const s of [-1,1]){const g=new THREE.BoxGeometry(.3,.5,.42);g.translate(s*(xr-.05),at(s*xr,0)+.34,0);ridge.push(g);const f=new THREE.BoxGeometry(.18,.12,.5);f.rotateZ(-s*.5);f.translate(s*(xr+.05),at(s*xr,0)+.6,0);ridge.push(f)}}}
 // Hip ridges from the ridge (or the gable base) down to the eave corners.
 if(hip)for(const sx of [-1,1])for(const sz of [-1,1]){
  const x0=kind==='irimoya'?Xg:xr,z0=kind==='irimoya'?sz*(d/2-gFrac*rise/k):0
  // along the crease where front/back meets the side plane: |x|-|z| = (w-d)/2 in this quadrant
  let x1=sx*X,z1=sz*(X-(w-d)/2);if(Math.abs(z1)>(sz>0?Zf:Zb)){z1=sz*(sz>0?Zf:Zb);x1=sx*(Math.abs(z1)+(w-d)/2)}
  const pts=along([sx*x0,z0],[x1,z1],5).map(p=>[p[0],p[1]+(thatch?.05:.12),p[2]]);beam(ridge,pts,thatch?.4:.22,thatch?.25:.2)}
 // Gable triangles (wall coloured, filled so nothing shows through) with barge boards and a hanging fish board.
 if(kind==='irimoya'||kind==='kirizuma'){
  const gx=kind==='irimoya'?Xg:w/2,gz=kind==='irimoya'?d/2-gFrac*rise/k:d/2,gy=kind==='irimoya'?yG+T:yE,bx=kind==='irimoya'?Xg+og:X
  for(const s of [-1,1]){const apex=at(gx*s,0)-(thatch?.2:.05);wall.push(tri([s*gx,gy,-gz, s*gx,gy,gz, s*gx,apex,0]))
   for(const u of [-.5,0,.5])if(Math.abs(u)<gz*.8){const top=apex-(apex-gy)*Math.abs(u)/gz;const g=new THREE.BoxGeometry(.06,top-gy,.07);g.translate(s*(gx+.03),(top+gy)/2,u*gz);trim.push(g)}
   {const g=new THREE.BoxGeometry(.08,.12,2*gz);g.translate(s*(gx+.04),gy+.08,0);trim.push(g)}
   for(const sz of [-1,1]){const pts=along([s*bx,0],[s*bx,sz*(kind==='irimoya'?gz+.1:Zf*(sz>0?1:Zb/Zf))],5);band(edge,pts,.06,thatch?.2:.26,[s*.02,0])}
   const g=new THREE.BoxGeometry(.06,.38,.24);g.translate(s*(bx+.03),at(s*bx,0)-.25,0);trim.push(g)}}
 const out={hi:[...painted(hi,thatch?col:tint(col,.62),.5),...painted([tri(ribs)],tint(col,thatch?1:1.5),.4),...(courses.length?painted([tri(courses)],tint(col,2.4),.7):[]),...painted([tri(edge)],thatch?tint(col,.8):tint(col,1.75),.2),...painted(trim,thatch?DARKS[1]:tint(col,2.1),.2),...painted(ridge,thatch?tint(col,.7):tint(col,1.25),.2),...painted(wall,o.gable||'#7b6e5c',.1)],
  lo:[...painted(lo,col,.5),...painted(wall.map(g=>g.clone()),o.gable||'#7b6e5c',.1)],at,ridgeY,yR:yR+T,X,Zf,Zb}
 roofCache.set(key,out);if(roofCache.size>200)roofCache.delete(roofCache.keys().next().value)
 return out
}
// A pent roof (hisashi) along one side: from the wall at height y down and out by depth p. S is a wall side (see side()).
function pent(S,L,p,y,slope,color,ends=0){
 const map=(u,v)=>[S.cx+S.ex*u+S.nx*v,y-slope*v+.03*Math.sin(PI*v/p),S.cz+S.ez*u+S.nz*v],P=ends?[[-L/2,0],[L/2,0],[L/2+p,p],[-L/2-p,p]]:[[-L/2-.2,0],[L/2+.2,0],[L/2+.2,p],[-L/2-.2,p]]
 const ribs=[],edge=[],g=[surf(P,map,2)];for(let c=-L/2-.1;c<L/2+.15;c+=.6){const s=span(P,c);if(s)rib(ribs,map,c,s[0]+.05,s[1]-.03,1,.06,.05)}
 {const Pt=P.map(([u,v])=>[v,u]),mt=(a,b)=>map(b,a);for(let c=.3;c<p-.05;c+=.3){const s=span(Pt,c);if(s)rib(ribs,mt,c,s[0]+.02,s[1]-.02,2,.05,.055)}}
 const a=ends?-L/2-p:-L/2-.2,b=-a,pts=Array.from({length:7},(_,i)=>map(a+(b-a)*i/6,p));band(edge,pts,.04,.16)
 return [...painted(g,tint(color,.62),.5),...painted([tri(ribs)],tint(color,2),.5),...painted([tri(edge)],tint(color,1.75),.2)]}

// ---------------- the house ----------------
// A wall side: centre (cx,cz), e = along the wall as seen from outside (left to right), n outward. Box local x runs along e, z along n.
const side=(cx,cz,ex,ez,len)=>({cx,cz,ex,ez,nx:-ez,nz:ex,len,ry:Math.atan2(-ez,ex)})
// Bay posts along a wall: the ends, the edges of openings, and fill so no bay is wider than 1.9 m.
function bays(L,edges=[]){const s=[-L/2+.07,L/2-.07,...edges].sort((a,b)=>a-b),o=[];for(const u of s)if(!o.length||u-o[o.length-1]>.25)o.push(u);const out=[];for(let i=0;i<o.length;i++){out.push(o[i]);if(i<o.length-1){const g=o[i+1]-o[i],n=Math.floor(g/1.9);for(let k=1;k<=n;k++)out.push(o[i]+g*k/(n+1))}}return out}
function minus(a,b_,holes){let segs=[[a,b_]];for(const h of holes){const n=[];for(const [s,e] of segs){if(h.u1<=s||h.u0>=e){n.push([s,e]);continue}if(h.u0>s)n.push([s,h.u0]);if(h.u1<e)n.push([h.u1,e])}segs=n}return segs.filter(([s,e])=>e-s>.02)}

export function house(b,spec={}){
 // Numbers only: a layout's door POINT [x,z] or any other non-number in a numeric field is ignored (it used to NaN the whole merge).
 {const num=['w','d','floors','porch','steps','base','floorY','door','doorX','doors','awning','seed','face','x','z'];spec={...spec};for(const k of num)if(spec[k]!=null&&!(typeof spec[k]==='number'&&isFinite(spec[k])))delete spec[k]}
 const type=HOUSE_TYPES[spec.type]?spec.type:'minka',t=HOUSE_TYPES[type]
 const w=spec.w??6,d=spec.d??5,floors=spec.floors??t.floors,roofKind=spec.roof??t.roof
 let x,z,a;if(spec.x!=null&&spec.z!=null){x=spec.x;z=spec.z;a=(spec.face??0)*PI/180}else{x=b.origin.x;z=b.origin.z;a=b.angle}
 const seed=spec.seed??hashStr((spec.id||'')+type+x.toFixed(1)+','+z.toFixed(1)),R=rng(seed),r=(lo=0,hi=1)=>lo+(hi-lo)*R(),pick=l=>l[Math.floor(R()*l.length)%l.length],chance=p=>R()<p
 const porch=spec.porch??t.porch,stepRun=spec.steps??t.steps,base=spec.base??t.base,map=b.world.map
 b.frame(x,z,a,0)
 const gw=(lx,lz)=>{const p=b.to(lx,lz);return map.height(p.x,p.z)}
 let hiG=-1e9,loG=1e9;for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){const g=gw(-w/2+w*i/4,-d/2+d*j/4);hiG=Math.max(hiG,g);loG=Math.min(loG,g)}
 const floorY=spec.floorY??hiG+base
 b.frame(x,z,a,floorY)
 const G=(lx,lz)=>gw(lx,lz)-floorY
 if(!b.detail){b.detail=[];b.far=[];b.smokes=[]}
 const DET=b.detail,LIT=b.lit,UP=[],RX=[],FAR=b.far
 const bx=(list,X,Y,Z,W,Hh,D,color,ry=0,rx=0,rz=0,shade=.25)=>Hh>.005&&b.add(new THREE.BoxGeometry(W,Hh,D),color,X,Y+Hh/2,Z,[rx,ry,rz],shade,list)
 const cyl=(list,X,Y,Z,r0,r1,Hh,color,seg=7,shade=.25)=>b.add(new THREE.CylinderGeometry(r1,r0,Hh,seg),color,X,Y+Hh/2,Z,[0,0,0],shade,list)
 const wb=(S,list,u,y,off,lw,h,dp,color,rz=0,shade=.25)=>h>.005&&lw>.005&&b.add(cut(lw,h,dp,list===LIT?'111111':'111010'),color,S.cx+S.ex*u+S.nx*off,y+h/2,S.cz+S.ez*u+S.nz*off,[0,S.ry,rz],shade,list)
 const lit=spec.lit!==false
 // ---- looks (seeded) ----
 const shrine=type==='shrine'||type==='hall',board=type==='farm'||type==='mill'||type==='boathouse'||type==='smithy'
 const wood=spec.trim??pick(WOODS),dark=pick(DARKS),frame=tint(wood,r(1.3,1.45)),post=type==='shrine'?VERMILION:frame
 const wallC=spec.wall??(type==='kura'?pick(KURA):board?tint(pick(WOODS),r(.8,.95)):type==='shrine'?'#c9c1ad':pick(PLASTERS))
 const thatch=roofKind==='kayabuki',tileC=spec.roofColor??(thatch?pick(STRAWS):pick(TILES)),norenC=spec.noren??pick(NOREN)
 const H=floors>1?t.eave:t.eave+Math.round(r(-1,2))*.05,H1=floors>1?(type==='kura'?2.7:type==='shop'?2.65:2.55):H
 const ofS=thatch?.9:.75,ofB=thatch?.9:.75,ofF=floors>1?.75:Math.max(thatch?.9:.75,porch+.3)
 const rk=roofKind==='stacked'?(type==='kura'?'kirizuma':'irimoya'):thatch?'irimoya':roofKind==='shed'?'kirizuma':roofKind
 const rise=Math.round(t.rise*r(.95,1.06)*20)/20*(roofKind==='kayabuki'&&type!=='farm'?1.4:1)
 const RF=roof({kind:rk,w,d,yE:H,rise,ofF,ofB,ofS,tile:tileC,thatch,gable:board?wallC:tint(wallC,.85)})
 // ---- the door and its steps ----
 const nag=type==='nagaya',units=nag?spec.doors??Math.max(2,Math.round(w/3.3)):1
 const dw=spec.door??(type==='inn'?1.8:type==='farm'||type==='mill'?1.8:type==='boathouse'?2.6:type==='kura'?1.2:nag?1.1:shrine?1.8:1.5)
 const doorX=nag?0:spec.doorX??(shrine||type==='inn'||type==='kura'?0:Math.round(r(-1,1)*Math.max(0,w/2-dw/2-1.6)*4)/4)
 const doorXs=nag?Array.from({length:units},(_,i)=>-w/2+w*(i+.5)/units-.25):[doorX]
 const zf=d/2+porch,deckY=porch?-.05:0
 // ---- raised floor: posts on round stone footings; on a falling site, stone piers on the low side ----
 const fy=-.14,earth=type==='smithy'||type==='kura'
 if(earth){const g=Math.min(G(-w/2,-d/2),G(w/2,-d/2),G(-w/2,d/2),G(w/2,d/2),G(0,0))-.15;bx(DET,0,g,0,w+.12,-g,d+.12,type==='kura'?STONE:STONE2);for(let i=0;i<w/.9;i++)bx(DET,-w/2+.45+i*.9,-.24,d/2+.07,.86,.2,.04,tint(STONE,i%2?.9:1.05))}
 else{
  bx(DET,0,-.2,0,w,.2,d,dark)
  const xs=bays(w),zs=bays(d),ring=[];for(const u of xs){ring.push([u,-d/2+.07]);ring.push([u,d/2-.07]);if(porch)ring.push([u,zf-.08])}for(const v of zs.slice(1,-1)){ring.push([-w/2+.07,v]);ring.push([w/2-.07,v])}
  if(shrine){const g=Math.min(...ring.map(([u,v])=>G(u,v)))-.1,top=-base+.45;if(top>g)bx(DET,0,g,porch/2,w+.5,top-g,d+porch+.5,STONE)}
  for(const [u,v] of ring){let g=G(u,v);if(shrine)g=Math.max(g,-base+.45);const len=fy-g;if(len<.02)continue
   if(len>1.3){const pier=len-.85;bx(DET,u,g-.1,v,.52,pier+.1,.52,STONE2);bx(DET,u,g+pier-.04,v,.6,.08,.6,STONE);g+=pier}
   else b.add(new THREE.CylinderGeometry(.15,.21,.22,4),STONE,u,g+.05,v,[0,PI/4,0],.25,DET)
   b.add(cut(.15,fy-g-.1,.15,'110011'),post,u,g+.1+(fy-g-.1)/2,v,[0,0,0],.25,DET)}
  // tie beams between the posts where the floor stands high (on the low side of a slope)
  const tie=(u0,v0,u1,v1)=>{const g=Math.max(G(u0,v0),G(u1,v1));if(fy-g>.75)bx(DET,(u0+u1)/2,g+(fy-g)*.45,(v0+v1)/2,Math.abs(u1-u0)||.09,.09,Math.abs(v1-v0)||.09,dark)}
  for(let i=0;i<xs.length-1;i++){tie(xs[i],-d/2+.07,xs[i+1],-d/2+.07);tie(xs[i],d/2-.07,xs[i+1],d/2-.07)}for(let i=0;i<zs.length-1;i++){tie(-w/2+.07,zs[i],-w/2+.07,zs[i+1]);tie(w/2-.07,zs[i],w/2-.07,zs[i+1])}
 }
 // ---- engawa: boards, an edge beam, posts that carry the eave (or the pent), rails at the open ends ----
 const pentD=floors>1&&type!=='kura'?Math.max(.9,porch+.3):0,pentY=H1+.12,pentSlope=.42
 const over=(u,v)=>floors>1&&pentD?pentY-pentSlope*(v-d/2):RF.at(u,v)
 if(porch){bx(DET,0,deckY-.08,d/2+porch/2,w,.08,porch,wood);bx(DET,0,deckY-.2,zf-.05,w,.14,.1,frame)
  const ps=bays(w,doorXs.flatMap(u=>[u-dw/2-.1,u+dw/2+.1]).filter(u=>Math.abs(u)<w/2-.4)).filter((_,i,l)=>i===0||i===l.length-1||i%2===0),zp=zf-.08
  let ktop=1e9;for(const u of ps)ktop=Math.min(ktop,over(u,zp)-.06)
  for(const u of ps)bx(DET,u,deckY,zp,.14,ktop-deckY,.14,post)
  bx(DET,0,ktop-.16,zp,w+.2,.16,.13,frame)
  const rail=(u0,v0,u1,v1)=>{const L=Math.hypot(u1-u0,v1-v0),ry=Math.atan2(-(v1-v0),u1-u0),n=Math.max(1,Math.round(L/.9));for(let i=0;i<=n;i++)bx(DET,u0+(u1-u0)*i/n,deckY,v0+(v1-v0)*i/n,.07,.62,.07,post);for(const y of [.3,.58])bx(DET,(u0+u1)/2,deckY+y,(v0+v1)/2,L+.06,.05,.06,wood,ry)}
  for(const s of [-1,1])rail(s*(w/2-.05),d/2+.05,s*(w/2-.05),zf-.08)
  if(shrine||chance(.55)){const st=doorXs.map(u=>[u-.75,u+.75]);for(const [s,e] of minus(-w/2+.05,w/2-.05,st.map(([u0,u1])=>({u0,u1}))))if(e-s>.5)rail(s,zf-.08,e,zf-.08)}
 }
 // ---- walls: every wall goes from the floor to where the roof sits on it ----
 const SF=side(0,d/2,1,0,w),SR=side(w/2,0,0,-1,d),SB=side(0,-d/2,-1,0,w),SL=side(-w/2,0,0,1,d)
 const kh=board?0:type==='kura'?1.1:.85,beamsAt=y0=>[y0+.06,...(kh?[y0+kh]:[]),y0+1.92]
 function face(S,list,y0,y1,ops,o={}){
  const L=S.len,fill=o.fill??wallC,holes=ops.filter(p=>p.kind!=='win'),beams=o.beams??beamsAt(y0)
  // The wall is one layer: the glyph shader discards, so nothing behind it would be skipped. Windows are holes in it,
  // with wall above and below; the lower boards (koshi) are the wall itself there, not a second skin.
  const h0=o.kh??kh,wins=ops.filter(p=>p.kind==='win').map(p=>({u0:p.u0-.07,u1:p.u1+.07,y0:p.y0-.05,y1:p.y1+.05}))
  for(const [s,e] of minus(-L/2,L/2,holes)){if(h0)wb(S,list,(s+e)/2,y0,-.03,e-s,h0,.1,o.koshi??wood)
   const lo=y0+h0;for(const [a,c] of minus(s,e,wins))wb(S,list,(a+c)/2,lo,-.03,c-a,y1-lo,.1,fill)
   for(const q of wins)if(q.u1>s&&q.u0<e){const a=Math.max(s,q.u0),c=Math.min(e,q.u1);wb(S,list,(a+c)/2,lo,-.03,c-a,q.y0-lo,.1,fill);wb(S,list,(a+c)/2,q.y1,-.03,c-a,y1-q.y1,.1,fill)}}
  for(const p of holes)wb(S,list,(p.u0+p.u1)/2,y0+1.92,-.03,p.u1-p.u0,y1-y0-1.92,.1,fill)
  if(h0){const h=h0;for(const [s,e] of minus(-L/2,L/2,holes)){if(o.battens!==false&&(S===SF||o.battens))for(let u=s+.25;u<e-.1;u+=.55)wb(S,list,u,y0+.03,.07,.035,h-.06,.03,dark)}}
  if(board&&o.battens!==false)for(const [s,e] of minus(-L/2,L/2,holes))for(let u=s+.25;u<e-.1;u+=.5)wb(S,list,u,y0,.03,.03,y1-y0,.03,tint(fill,.8))
  for(const y of beams)if(y<y1-.1)wb(S,list,0,y,.06,L+.12,.1,.1,o.post??post)
  wb(S,list,0,y1-.18,.06,L+.12,.18,.12,o.post??post)
  for(const u of bays(L,holes.flatMap(p=>[p.u0-.08,p.u1+.08]).filter(u=>Math.abs(u)<L/2-.3)))if(!o.noCorner||Math.abs(u)<L/2-.2)wb(S,list,u,y0,.03,.16,y1-y0,.16,o.post??post)
  for(const p of ops){const m=(p.u0+p.u1)/2,pw=p.u1-p.u0
   if(p.kind==='win'){const h=p.y1-p.y0;for(const [u,y,W,Hh] of [[m,p.y0-.05,pw+.14,.07],[m,p.y1-.02,pw+.14,.07]])wb(S,list,u,y,.07,W,Hh,.06,dark)
    if(lit&&p.glow!==false)wb(S,LIT,m,p.y0,0,pw,h,.04,p.c||PAPER);else wb(S,list,m,p.y0,0,pw,h,.05,tint(wood,.85))
    if(p.style==='bars'){for(let u=p.u0+.08;u<p.u1-.04;u+=.13)wb(S,list,u,p.y0,.09,.05,h,.05,p.bar||dark)}
    else{const nv=Math.max(1,Math.round(pw/.2)),nh=Math.max(1,Math.round(h/.25));for(let i=1;i<nv;i++)wb(S,list,p.u0+pw*i/nv,p.y0,.075,.026,h,.026,dark);for(let i=1;i<nh;i++)wb(S,list,m,p.y0+h*i/nh,.075,pw,.026,.026,dark)}
    if(p.sill)wb(S,list,m,p.y0-.12,.12,pw+.3,.08,.22,dark)}
   else if(p.kind==='door'){
    if(p.glow&&lit){wb(S,LIT,m,y0,-.02,pw,1.86,.02,GLOW2);for(let u=p.u0+.07;u<p.u1;u+=.14)wb(S,list,u,y0+.02,.04,.04,1.8,.035,dark);for(const y of [.3,1.0,1.55])wb(S,list,m,y0+y,.05,pw,.05,.04,dark)}
    else{wb(S,list,m,y0,.0,pw,1.88,.07,p.c||tint(wood,.9));for(let u=p.u0+.25;u<p.u1-.1;u+=.3)wb(S,list,u,y0,.04,.025,1.86,.02,dark);wb(S,list,m,y0+.9,.045,pw,.08,.03,dark)}
    wb(S,list,m,y0,.05,pw+.1,.06,.12,dark);wb(S,list,m,y0+1.86,.06,pw+.24,.12,.13,dark)
    if(p.noren){const n=p.n||3,gap=.035,each=(pw+.1-gap*(n-1))/n,hgt=p.long?1.15:.72;wb(S,list,m,y0+1.83,.16,pw+.3,.045,.045,dark)
     for(let i=0;i<n;i++)wb(S,list,p.u0-.05+each*(i+.5)+gap*i,y0+1.83-hgt,.15,each,hgt,.02,norenC,0,.05)
     b.add(new THREE.TorusGeometry(.13,.02,4,14),norenC==='#c9bc9a'||norenC==='#b8aa86'?'#4a3b2e':'#d8cdb0',S.cx+S.ex*m+S.nx*.17,y0+1.83-hgt*.5,S.cz+S.ez*m+S.nz*.17,[0,S.ry,0],0,list)}}
   else if(p.kind==='lattice'){const top=Math.min(y1,y0+1.92)
    if(lit)wb(S,LIT,m,y0+.08,-.02,pw,top-y0-.1,.02,p.c||GLOW2);else wb(S,list,m,y0+.08,-.02,pw,top-y0-.1,.03,tint(wood,.8))
    for(let u=p.u0+.05;u<p.u1;u+=Math.max(.13,p.step||.13))wb(S,list,u,y0+.05,.04,.035,top-y0-.05,.035,p.bar||dark)
    for(const y of p.rails||[.05,.75,1.4])wb(S,list,m,y0+y,.05,pw,.06,.05,p.bar||dark)}}
 }
 // Front openings per type.
 const F=[],winW=()=>Math.round(r(.9,1.5)*10)/10
 const freeFront=(list,y0=.95,y1=1.75,style)=>{const used=list.map(p=>({u0:p.u0-.5,u1:p.u1+.5})),segs=minus(-w/2+.45,w/2-.45,used),out=[];for(const [s,e] of segs){const L=e-s;if(L<.8)continue;const ww=Math.min(winW(),L);const u=s+(L-ww)*r(.2,.8);out.push({kind:'win',u0:u,u1:u+ww,y0,y1,style,sill:chance(.3)})}return out}
 if(nag){for(const u of doorXs){F.push({kind:'door',u0:u-dw/2,u1:u+dw/2,noren:chance(.7),n:2,glow:chance(.5)});F.push({kind:'win',u0:u+dw/2+.3,u1:u+dw/2+1.05,y0:1,y1:1.7,style:chance(.4)?'bars':'shoji'})}}
 else if(type==='shop'){F.push({kind:'door',u0:doorX-dw/2,u1:doorX+dw/2,noren:true,n:2,long:true,glow:true});for(const [s,e] of minus(-w/2+.3,w/2-.3,[{u0:doorX-dw/2-.25,u1:doorX+dw/2+.25}]))if(e-s>.6)F.push({kind:'lattice',u0:s,u1:e,step:.09})}
 else if(shrine){F.push({kind:'lattice',u0:-dw/2,u1:dw/2,step:.12,rails:[.05,.6,1.2,1.75],c:GLOW});for(const s of [-1,1])if(w/2-dw/2>1.4)F.push({kind:'lattice',u0:s>0?dw/2+.3:-w/2+.4,u1:s>0?w/2-.4:-dw/2-.3,step:.14,rails:[.05,.9,1.75],c:'#d9a868'})}
 else if(type==='smithy'){F.push({kind:'open',u0:-w/2+.3,u1:w/2-.3})}
 else if(type==='kura'){F.push({kind:'door',u0:-dw/2,u1:dw/2,c:'#5a4a3c'})}
 else if(type==='boathouse'){F.push({kind:'door',u0:doorX-dw/2,u1:doorX+dw/2,glow:false});F.push(...freeFront(F).slice(0,1))}
 else{const inn=type==='inn';F.push({kind:'door',u0:doorX-dw/2,u1:doorX+dw/2,noren:inn||chance(.75),n:inn?3:chance(.5)?2:3,glow:inn||chance(.45),long:chance(.25)})
  if(inn){for(const s of [-1,1])F.push({kind:'lattice',u0:s>0?dw/2+.35:-w/2+.4,u1:s>0?w/2-.4:-dw/2-.35,step:.1})}else F.push(...freeFront(F,.95,1.75,type==='farm'?'bars':chance(.3)?'bars':'shoji'))}
 // Side and back: a window or two, never on every wall.
 const someWins=(L,n)=>{const o=[];for(let i=0;i<n;i++){const ww=r(.7,1.2),u=-L/2+.6+(L-1.2-ww)*(n>1?(i+r(.1,.6))/n:r(.2,.8));if(o.every(p=>u>p.u1+.4||u+ww<p.u0-.4))o.push({kind:'win',u0:u,u1:u+ww,y0:1.0,y1:1.7,style:chance(.35)?'bars':'shoji',glow:chance(.75)})}return o}
 const kuraWall=S=>{face(S,DET,0,H1,S===SF?F:[],{fill:wallC,kh:1.1,koshi:'#48413b',battens:false,beams:[0.06],post:wallC})
  // namako skirt: a diagonal grid on the dark lower wall
  for(const s of [-1,1])for(let u=-S.len/2+.65;u<S.len/2-.6;u+=.48){if(S===SF&&Math.abs(u)<dw/2+.6)continue;wb(S,DET,u,.18,.065,.025,1.06,.02,'#cfcabd',s*PI/4)}
  wb(S,DET,0,1.1,.07,S.len+.1,.06,.08,'#cfcabd')}
 if(type==='kura'){for(const S of [SF,SR,SB,SL])kuraWall(S)}
 else{face(SF,DET,0,floors>1?H1:H,F);for(const S of [SR,SB,SL])face(S,DET,0,floors>1?H1:H,type==='smithy'&&S!==SB?[]:someWins(S.len,S===SB?(chance(.5)?1:0):(chance(.6)?1:0)),{noCorner:S!==SB})}
 // ---- upper storey (2F): its walls, windows, balcony and the pent roofs belong to the house's own mesh (cutaway) ----
 const xf=m=>m.clone().applyMatrix4(b.at)
 if(floors>1){
  const upF=type==='kura'?[{kind:'win',u0:-.45,u1:.45,y0:H1+.9,y1:H1+1.5,style:'bars',bar:'#2f2f2f',glow:true}]:type==='shop'?[-1,0,1].map(i=>({kind:'win',u0:i*w/3.3-.55,u1:i*w/3.3+.55,y0:H1+.75,y1:H1+1.6,style:'bars',bar:wallC})):type==='inn'?[{kind:'win',u0:-w/2+.5,u1:-.3,y0:H1+.65,y1:H1+1.75},{kind:'win',u0:.3,u1:w/2-.5,y0:H1+.65,y1:H1+1.75}]:freeFront([],H1+.7,H1+1.7).concat()
  const o2={kh:type==='kura'?0:.0,beams:[H1+.06],post:type==='kura'?wallC:post}
  face(SF,UP,H1,H,upF,o2);face(SR,UP,H1,H,type==='kura'?[]:someWins(d,1).map(p=>({...p,y0:H1+.8,y1:H1+1.5})),o2);face(SB,UP,H1,H,type==='kura'?[]:someWins(w,1).map(p=>({...p,y0:H1+.8,y1:H1+1.5})),o2);face(SL,UP,H1,H,[],o2)
  if(type==='kura'){wb(SF,UP,0,H-.6,.08,w+.16,.42,.16,wallC);for(const S of [SR,SL])wb(S,UP,0,H-.6,.08,d+.16,.42,.16,wallC)
   for(const s of [-1,1])wb(SF,UP,s*.62,H1+.85,.1,.26,.7,.08,'#4a4038')}  // the window shutters, open
  const sides=type==='inn'?[SF,SR,SB,SL]:type==='nikai'?[SF,SB]:type==='kura'?[]:[SF]
  for(const S of sides)RX.push(...pent(S,S.len,pentD,pentY,pentSlope,tileC,type==='inn'?1:0).map(xf))
  if(type==='kura'){const S=SF;RX.push(...pent(S,dw+1.2,.75,2.45,.5,tileC).map(xf))}
  // Balcony rail in front of the upper windows (nikai, inn).
  if(type==='nikai'||type==='inn'){const L=w-.3,yb=H1+.32;wb(SF,UP,0,yb-.06,.32,L,.06,.5,wood);for(let i=0;i<=Math.round(L/.3);i++)wb(SF,UP,-L/2+L*i/Math.round(L/.3),yb,.55,.05,.62,.05,dark);for(const y of [.6,.3])wb(SF,UP,0,yb+y,.55,L+.05,.06,.07,wood)}
 }
 // ---- the roof ----
 const roofHi=RF.hi.map(xf),roofLo=RF.lo.map(xf)
 // chimney stub with smoke, through the back slope
 let smoke=null
 if(spec.smoke||type==='smithy'){const cx=type==='smithy'?-w/2+.9:Math.round(r(-1,1)*w*.25*4)/4,cz=-d*.22,top=RF.at(cx,cz)
  if(type==='smithy'){const g=G(cx,cz);bx(DET,cx,g-.1,cz,.95,-g+.1+1.2,.95,STONE2);bx(RX,cx,1.1,cz,.7,top+1-1.1,.7,STONE2);smoke=[cx,top+1,cz];if(lit)bx(LIT,cx,.5,cz+.48,.5,.35,.03,'#ff9a52')}
  else if(thatch)smoke=[RF.X*0,RF.yR-.4,0];else{bx(RX,cx,top-.4,cz,.36,1,.36,'#6f655a');bx(RX,cx,top+.58,cz,.5,.08,.5,dark);smoke=[cx,top+.7,cz]}
  if(smoke){const p=new V(...smoke).applyMatrix4(b.at);smoke={x:p.x,y:p.y,z:p.z};b.smokes.push(smoke)}}
 // ---- steps down to the ground, from the engawa or the threshold ----
 const stepsAt=[]
 for(const u of doorXs){const sw=nag?dw+.2:Math.min(w-.4,dw+(shrine?.8:.3)),z0=zf,top=deckY-.03,foot=Math.min(G(u-sw/2,z0+stepRun*.7),G(u+sw/2,z0+stepRun*.7),G(u,z0+stepRun)),drop=top-foot
  if(drop<.08||type==='boathouse'){stepsAt.push([u,z0,sw,0]);continue}
  const n=clamp(Math.ceil(drop/(shrine?.2:.24)),1,9),run=Math.max(stepRun,.26*n)*(drop<.2?.4:1),tr=run/n,stone=!porch||earth
  for(let i=0;i<n;i++){const yTop=top-drop*(i+1)/(n+1)+.0,zz=z0+tr*(i+.5),g=G(u,zz)
   if(stone)bx(DET,u,Math.min(g,yTop)-.1,zz,sw,yTop-Math.min(g,yTop)+.1,tr+.02,tint(STONE,1-.05*(i%2)))
   else{bx(DET,u,yTop-.07,zz,sw,.07,tr+.05,wood);bx(DET,u,yTop-.27,zz-tr/2+.02,sw-.08,.2,.03,dark)}}
  if(!stone){for(const s of [-1,1]){const L=Math.hypot(run,drop),ang=Math.atan2(drop,run);b.add(new THREE.BoxGeometry(.08,.2,L+.15),dark,u+s*(sw/2+.03),top-drop/2-.1,z0+run/2,[ang,0,0],.25,DET)}
   const g=G(u,z0+run+.2);bx(DET,u,g-.12,z0+run+.22,sw+.2,.2,.5,STONE)}
  stepsAt.push([u,z0,sw,run])}
 // ---- lantern by the door (about 60%) ----
 let lantern=null
 if(spec.lantern??(type==='inn'||shrine||chance(.6))){const s=chance(.5)?1:-1,u=doorXs[0]+s*(dw/2+(porch?.45:.38)),zz=porch?zf-.08:d/2+.42,yy=porch?Math.min(1.95,over(u,zz)-.55):1.95
  if(type==='inn'){for(const q of [-1,1]){const uu=doorX+q*(dw/2+.5);bx(DET,uu,1.98,d/2+.45,.04,.25,.04,dark);cyl(LIT,uu,1.45,d/2+.45,.26,.26,.56,'#e05a36',9);for(const y of [1.42,1.99])cyl(DET,uu,y,d/2+.45,.2,.2,.05,dark,9)}lantern={u:doorX,y:1.7,z:d/2+.45}}
  else{if(!porch)bx(DET,u,yy+.32,d/2+.22,.05,.05,.45,dark);bx(DET,u,yy+.2,zz,.03,.18,.03,dark);bx(LIT,u,yy-.38,zz,.26,.36,.26,GLOW);bx(DET,u,yy-.02,zz,.34,.06,.34,dark);bx(DET,u,yy-.44,zz,.3,.05,.3,dark);for(const [q,e] of [[-1,-1],[1,-1],[-1,1],[1,1]])bx(DET,u+q*.13,yy-.4,zz+e*.13,.03,.38,.03,dark);lantern={u,y:yy-.2,z:zz}}
  const p=new V(lantern.u,lantern.y,lantern.z).applyMatrix4(b.at);lantern={x:p.x,y:p.y,z:p.z};b.lamps.push({p:p.clone(),color:'#ffcf8a'})}
 // ---- by the walls: barrels, pots, a woodpile, a rain barrel (seeded) ----
 const things=[],ground=(u,v)=>G(u,v)
 const barrel=(u,v,s=1)=>{const g=ground(u,v);cyl(DET,u,g-.03,v,.3*s,.27*s,.78*s,wood,9);for(const y of [.15,.6])cyl(DET,u,g+y*s,v,.31*s,.31*s,.05,dark,9);b.round(u,v,.32*s)}
 const pots=(u,v)=>{for(let i=0;i<3;i++){const uu=u+(i-1)*.36,vv=v+(i%2)*.1,g=ground(uu,vv),s=.17+.05*(i%2);b.add(new THREE.SphereGeometry(s,7,5),pick(['#6d5a46','#5d4a3d','#7a6650']),uu,g+s*.85,vv,[0,0,0],.3,DET);cyl(DET,uu,g+s*1.6,vv,s*.55,s*.5,.08,dark,8)}b.round(u,v,.6)}
 const woodpile=(S)=>{const L=Math.min(S.len-1,1.4),u=r(-S.len/2+L/2+.3,S.len/2-L/2-.3),c=[S.cx+S.ex*u+S.nx*.32,S.cz+S.ez*u+S.nz*.32],g=G(c[0],c[1])
  for(let row=0;row<3;row++)for(let i=0;i<Math.round(L/.24);i++){const uu=u-L/2+.12+i*.24+(row%2)*.12;if(uu>u+L/2-.08)continue;b.add(new THREE.CylinderGeometry(.11,.11,.5,4).rotateX(PI/2),i%3?'#7a6248':'#6b5440',S.cx+S.ex*uu+S.nx*.32,g+.11+row*.2,S.cz+S.ez*uu+S.nz*.32,[0,S.ry,0],.3,DET)}
  wb(S,DET,u,g+.72,.35,L+.2,.05,.65,dark,0);b.wall(c[0],c[1],S.ex?L/2:.32,S.ex?.32:L/2)}
 const wallsFor=[SR,SL,SB]
 for(let i=0,n=type==='shrine'?0:1+(chance(.5)?1:0);i<n;i++){const S=pick(wallsFor),k=R(),u=r(-S.len/2+.6,S.len/2-.6),c=[S.cx+S.ex*u+S.nx*.4,S.cz+S.ez*u+S.nz*.4]
  if(k<.4)barrel(...c);else if(k<.7)pots(...c);else woodpile(S)}
 if(!shrine&&chance(.45)){const sx=chance(.5)?1:-1;barrel(sx*(w/2+.38),-d/2+.4,.85)}
 // ---- type specials ----
 if(type==='shop'){const aw=spec.awning??t.awning,S=SF,y=Math.min(2.35,H1-.15);for(const g of pent(S,w-.2,aw,y,.25,'#6b5641'))DET.push(dbl(xf(g)))
  for(const s of [-1,1]){const u=s*(w/2-.25),g=G(u,d/2+aw-.1);bx(DET,u,g,d/2+aw-.1,.1,y-.25*aw-g,.1,dark);b.round(u,d/2+aw-.1,.1)}
  // the stall: a low table of goods in front of the lattice, on the side away from the door
  const su=doorX>0?-w/4:w/4,sv=d/2+.55,g=G(su,sv);for(const [q,e] of [[-1,-1],[1,-1],[-1,1],[1,1]])bx(DET,su+q*.75,g,sv+e*.25,.06,.72,.06,dark);bx(DET,su,g+.7,sv,1.7,.06,.65,wood)
  for(let i=0;i<5;i++){const c=['#a7874d','#7d4a3a','#5f7a56','#b9b2a0','#8a6d4a'][(i+seed)%5];if(i%2)b.add(new THREE.CylinderGeometry(.16,.12,.14,9),c,su-.64+i*.32,g+.84,sv,[0,0,0],.3,DET);else bx(DET,su-.64+i*.32,g+.76,sv,.24,.12+.06*(i%3),.3,c)}
  b.wall(su,sv,.9,.35)}
 if(type==='mill'){const g=G(w/2+.5,0),R0=Math.max(1.4,Math.min(2,-g+1.2)),cy=g+R0-.3;for(const s of [-.3,.3])b.add(new THREE.TorusGeometry(R0,.06,5,22).rotateY(PI/2),wood,w/2+.55+s,cy,0,[0,0,0],.3,DET)
  for(let i=0;i<8;i++){const q=i*PI/4;b.add(new THREE.BoxGeometry(.06,R0*2,.07),dark,w/2+.55,cy,0,[q,0,0],.3,DET);b.add(new THREE.BoxGeometry(.7,.08,.32),wood,w/2+.55,cy+Math.sin(q+PI/8)*R0,Math.cos(q+PI/8)*R0,[q+PI/8,0,0],.3,DET)}
  b.add(new THREE.CylinderGeometry(.12,.12,1,7).rotateZ(PI/2),dark,w/2+.35,cy,0,[0,0,0],.3,DET);b.wall(w/2+.55,0,.45,R0)}
 if(type==='boathouse'){const g=G(0,-d/4);b.add(new THREE.CylinderGeometry(.6,.6,d*.55,10,1,true,0,PI).rotateX(PI/2).rotateZ(PI),'#5b4636',0,Math.max(g,-1.2)+.55,-d/4,[0,0,0],.3,DET);DET.push(dbl(DET.pop()))}
 if(type==='shrine'){const S=SF;wb(S,DET,0,2.05,.5,w*.8,.1,.1,'#b59a68');for(let i=0;i<5;i++)wb(S,DET,-w*.3+i*w*.15,1.75,.52,.1,.28,.02,'#e8e2d2',(i%2?.2:-.2))}
 // ---- the far version: a plain box under the low roof ----
 bx(FAR,0,loG-floorY-.05,0,w,H-(loG-floorY),d,tint(wallC,.75))
 const upLo=[];if(floors>1)b.add(new THREE.BoxGeometry(w,H-H1,d),tint(wallC,.9),0,(H+H1)/2,0,[0,0,0],.25,upLo)
 // ---- one mesh per house: upper storey (body letters) + roof (roof letters) ----
 const grp=(A,B_)=>{const ga=merge(A),gb=merge(B_);if(ga&&gb){const g=mergeGeometries([ga,gb],true);return {g,mats:[bodyMat,roofMat]}}return {g:gb||ga,mats:gb?roofMat:bodyMat}}
 const hiM=grp(UP,[...roofHi,...RX]),loM=grp(upLo,roofLo)
 const mesh=new THREE.Mesh(hiM.g,hiM.mats);mesh.castShadow=mesh.receiveShadow=true;mesh.raycast=noRay;b.group.add(mesh)
 // ---- colliders: the walls with the engawa, and each flight of steps ----
 {const c=b.to(0,porch/2);b.world.solid({x:c.x,z:c.z,hx:w/2+.08,hz:(d+porch)/2+.06,a,tall:true},b.owner)}
 for(const [u,z0,sw,run] of stepsAt)if(run>0){const c=b.to(u,z0+run/2);b.world.solid({x:c.x,z:c.z,hx:sw/2+.04,hz:run/2,a},b.owner)}
 // ---- what the world gets back ----
 const dz=zf+stepRun+.6,dp=b.to(doorXs[Math.floor(doorXs.length/2)],dz),th=new V(doorXs[Math.floor(doorXs.length/2)],0,d/2).applyMatrix4(b.at)
 const cs=Math.cos(a),sn=Math.sin(a),o=new V(x,floorY,z)
 const info={id:spec.id,type,x,z,a,w,d,floors,door:[dp.x,dp.z],doors:doorXs.map(u=>{const p=b.to(u,dz);return [p.x,p.z]}),doorAt:{x:th.x,y:th.y,z:th.z},
  floorY,eaveY:floorY+H,ridgeY:floorY+RF.ridgeY,mesh,rect:{x,z,hx:w/2+ofS,hz:d/2+Math.max(ofF,ofB),a},
  has:p=>{const X=p.x-o.x,Z=p.z-o.z,u=X*cs-Z*sn,v=X*sn+Z*cs;return Math.abs(u)<w/2+.1&&Math.abs(v)<d/2+.1},
  smoke,burnable:spec.burnable??(floors===1&&(type==='minka'||type==='farm'||type==='nagaya')),lantern,
  lod:{hi:hiM.g,lo:loM.g,hm:hiM.mats,lm:loM.mats,far:false}}
 b.houses.push(info);(b.kit_||=[]).push(info)
 return info
}

// ---------------- lean-to between two tight houses ----------------
// poly: 4 world points (the layout's `solids` polygon plus the site centre). A board fence closes each short end, a shed roof
// spans the gap, firewood is stacked inside. One collider over the whole slot.
export function leanTo(b,poly){
 const cx=poly.reduce((s,p)=>s+p[0],0)/poly.length,cz=poly.reduce((s,p)=>s+p[1],0)/poly.length
 const e=[0,1,2,3].map(i=>{const p=poly[i],q=poly[(i+1)%4];return {L:Math.hypot(q[0]-p[0],q[1]-p[1]),dx:q[0]-p[0],dz:q[1]-p[1]}})
 const long=e[0].L>=e[1].L?e[0]:e[1],short=e[0].L>=e[1].L?e[1]:e[0],L=long.L,W=short.L,a=Math.atan2(long.dx,long.dz)
 b.frame(cx,cz,a);b.auto=false;if(!b.detail){b.detail=[];b.far=[];b.smokes=[]}
 const DET=b.detail,dark=DARKS[0],wood=WOODS[1],R=rng(hashStr(cx.toFixed(1)+cz.toFixed(1))),G=(x,z)=>b.ground(x,z)
 const top=Math.max(G(-W/2,-L/2),G(W/2,-L/2),G(-W/2,L/2),G(W/2,L/2))+2.3
 for(const s of [-1,1]){const z=s*(L/2-.06);for(let x=-W/2+.08;x<W/2;x+=.16){const g=G(x,z);b.add(new THREE.BoxGeometry(.15,1.85-g+G(0,z),.04),R()<.5?wood:'#5d4836',x,g-.1+(1.85+G(0,z)-g+.1)/2,z,[0,0,0],.25,DET)}
  b.add(new THREE.BoxGeometry(W,.07,.07),dark,0,G(0,z)+1.55,z+s*.05,[0,0,0],.2,DET)}
 for(const s of [-1,1])for(const sz of [-1,1]){const g=G(s*(W/2-.05),sz*(L/2-.06));b.add(new THREE.BoxGeometry(.1,top-g-.12+.1,.1),dark,s*(W/2-.05),g-.1+(top-g)/2,sz*(L/2-.06),[0,0,0],.25,DET)}
 const S=side(-W/2,0,0,1,L);for(const g of pent(S,L,W,top,.3,TILES[0]))DET.push(dbl(g.clone().applyMatrix4(b.at)))
 for(let row=0;row<3;row++)for(let i=0;i<Math.floor((L-1.2)/.24);i++)b.add(new THREE.CylinderGeometry(.1,.1,.5,5).rotateX(PI/2),i%3?'#7a6248':'#6b5440',-W/2+.35,G(-W/2+.35,0)+.09+row*.17,-L/2+.7+i*.24,[0,PI/2,0],.3,DET)
 b.world.solid({x:cx,z:cz,hx:W/2,hz:L/2,a,tall:true},b.owner);return b
}

// ---------------- finish, LOD and smoke ----------------
// Called by Builder.finish(): the merged house detail, the low far merge, and chimney smoke; registers the place for LOD.
const live=new Set(),NEAR=40
let hooked=null
export function kitFinish(b){
 if(!b.detail)return
 const mk=(list,cast)=>{if(!list.length)return null;const m=new THREE.Mesh(mergeGeometries(list),bodyMat);m.castShadow=cast;m.receiveShadow=true;m.raycast=noRay;b.group.add(m);return m}
 const kit={b,detail:mk(b.detail,true),far:mk(b.far,false),houses:b.kit_||[],far_:false,smoke:null}
 if(kit.far)kit.far.visible=false
 if(b.smokes.length){const n=Math.min(6,b.smokes.length),P=14,g=new THREE.PlaneGeometry(1,1),m=new THREE.InstancedMesh(g,smokeMat,n*P);m.frustumCulled=false;m.raycast=noRay;m.renderOrder=2;for(let i=0;i<n*P;i++)m.setColorAt(i,new THREE.Color(0,0,0));b.group.add(m);kit.smoke={m,at:b.smokes.slice(0,n),P}}
 b.detail=b.far=null;live.add(kit);b.kitLive_=kit
 const scene=b.world.scene;if(hooked!==scene){hooked=scene;const prev=scene.onBeforeRender;scene.onBeforeRender=function(r,s,cam,...rest){prev?.call(this,r,s,cam,...rest);try{tick(cam)}catch(e){if(!tick.failed){tick.failed=true;console.error('houses lod',e)}}}}
}
export function kitRemove(b){const k=b.kitLive_;if(!k)return;live.delete(k);for(const h of k.houses){h.lod.hi.dispose();h.lod.lo.dispose()}}
const M=new M4(),Qc=new QT(),Sc=new V(),Pc=new V(),Cc=new THREE.Color()
function tick(cam){
 const p=hero.value;if(p.y<-90)return
 const now=performance.now()/1000
 for(const k of live){if(!k.b.group.parent){live.delete(k);continue}
  let near=1e9
  for(const h of k.houses){const dd=Math.hypot(h.x-p.x,h.z-p.z);near=Math.min(near,dd);const far=h.lod.far?dd>NEAR-2:dd>NEAR+2;if(far!==h.lod.far){h.lod.far=far;h.mesh.geometry=far?h.lod.lo:h.lod.hi;h.mesh.material=far?h.lod.lm:h.lod.hm}}
  const far=k.far_?near>NEAR-3:near>NEAR+3;if(far!==k.far_&&k.detail&&k.far){k.far_=far;k.detail.visible=!far;k.far.visible=far}
  if(k.smoke){const {m,at,P}=k.smoke;Qc.copy(cam.quaternion);for(let i=0;i<at.length;i++){const s=at[i],show=Math.hypot(s.x-p.x,s.z-p.z)<70
   for(let j=0;j<P;j++){const ph=(now*.11+j/P+i*.37)%1,sz=show?.28+ph*.75:0,drift=ph*ph;Pc.set(s.x+drift*1.8+.18*Math.sin(now*.6+j*2.1),s.y+.15+ph*3.6,s.z+drift*.6+.15*Math.cos(now*.45+j*1.7));Qc.copy(cam.quaternion);M.compose(Pc,Qc,Sc.set(sz,sz,sz));m.setMatrixAt(i*P+j,M)
    const v=show?.032*(1-ph)**1.3*Math.min(1,ph*8):0;m.setColorAt(i*P+j,Cc.setRGB(v*.92,v*.97,v))}}
   m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}
}
