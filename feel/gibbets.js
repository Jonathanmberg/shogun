// The execution forests: where a road goes through a wood, the Shogun's men have used the trees. Both sides, every tree,
// forty metres of it. Rebels, and people who fed them. They move a little when the wind does.
import * as THREE from 'three'
import {rand} from './world.js'
import {glyphs} from './ascii.js'
import {material,limb,merge,v} from './nature.js'
import {landAt} from './territories.js'
import {spared} from './lonely.js'
const V=THREE.Vector3,PI=Math.PI,flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),BARK='#c4b5a4'
// Dead trees with limbs that carry weight. The knots are where the ropes go.
const KNOTS=[[[2,4.35],[1.05,4.2],[-1.75,4.75]],[[1.75,4.6],[-1.3,4.2],[-2.2,4.3]],[[2.25,4.5],[1.25,4.42],[-1.6,4.1]]]
function gallows(k){
 const parts=[],lean=[.18,-.15,.1][k],top=v(lean,3.6,.05);parts.push(limb(v(0,-.5,0),v(lean*.3,1.6,.08),.3,.23,BARK),limb(v(lean*.3,1.6,.08),top,.23,.17,BARK),limb(top,v(lean-.3,6.4,-.2),.15,.05,BARK))
 for(let i=0;i<5;i++){const a=i*1.26+k;parts.push(limb(v(0,.35,0),v(Math.cos(a)*.75,-.25,Math.sin(a)*.75),.15,.05,BARK))}
 for(const s of [1,-1]){const own=KNOTS[k].filter(q=>Math.sign(q[0])===s),far=own.reduce((m,q)=>Math.abs(q[0])>Math.abs(m[0])?q:m);let a=top;for(const q of [...own].sort((a,b)=>Math.abs(a[0])-Math.abs(b[0]))){const b=v(q[0],q[1],0);parts.push(limb(a,b,a===top?.13:.095,q===far?.07:.095,BARK));a=b}
  parts.push(limb(a,v(a.x+s*.75,a.y+.5,.3),.06,.02,BARK),limb(a,v(a.x+s*.5,a.y+.75,-.45),.05,.015,BARK),limb(v((top.x+a.x)/2,(top.y+a.y)/2,0),v((top.x+a.x)/2+s*.3,a.y+1.3,.5),.055,.015,BARK))}
 for(let i=0;i<5;i++){const a=i*1.9+k,y=4.6+i*.34;parts.push(limb(v(lean-.1,y,-.08),v(lean+Math.cos(a)*1.1,y+.9,Math.sin(a)*1.1),.05,.012,BARK))}
 return merge(parts)}
// A hanged man, from the knot down: rope, a head gone to one side, arms and feet that point at the ground.
const ROPE=1
function hanged(k){
 const cloth=[],skin=[],rope=[],put=(l,g,p,r=[0,0,0])=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...r)).setPosition(...p));l.push(g)}
 const bar=(l,a,b,r0,r1)=>{const d=new V().subVectors(b,a),g=new THREE.CylinderGeometry(r1,r0,d.length(),7);const q=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),d.clone().normalize()));put(l,g,[(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2],[q.x,q.y,q.z])},Y=-ROPE,s=k?-1:1
 bar(rope,v(0,0,0),v(0,Y,0),.014,.014);put(rope,new THREE.TorusGeometry(.085,.022,5,10),[0,Y-.2,.01],[PI/2,0,0])
 put(skin,new THREE.SphereGeometry(.115,9,7).scale(1,1.15,1),[.06*s,Y-.1,.05],[.5,0,-.4*s]);put(cloth,new THREE.SphereGeometry(.122,8,6,0,6.3,0,1.6),[.06*s,Y-.07,.02],[-.2,0,-.4*s])
 put(cloth,new THREE.CapsuleGeometry(.17,.4,4,10).scale(1.15,1,.75),[0,Y-.55,0]);put(cloth,new THREE.CylinderGeometry(.18,.25,.62,10,1).scale(1,1,.72),[0,Y-1.02,0])
 for(const i of [-1,1]){
  if(k===1){bar(cloth,v(.2*i,Y-.33,0),v(.23*i,Y-.62,-.1),.07,.055);bar(cloth,v(.23*i,Y-.62,-.1),v(.05*i,Y-.82,-.2),.055,.045)}   // hands tied behind him
  else{bar(cloth,v(.2*i,Y-.33,0),v(.25*i,Y-.63,.02),.07,.06);bar(skin,v(.25*i,Y-.63,.02),v(.24*i,Y-.95,.07),.042,.03)}
  bar(skin,v(.09*i,Y-1.3,0),v(.075*i,Y-1.62,-.03),.055,.04);put(skin,new THREE.CapsuleGeometry(.036,.13,3,6),[.075*i,Y-1.71,.02],[.45,0,0])}
 const join=l=>{const n=l.reduce((s,g)=>s+g.attributes.position.count,0),P=new Float32Array(n*3),N=new Float32Array(n*3);let o=0;for(const g of l){P.set(g.attributes.position.array,o);N.set(g.attributes.normal.array,o);o+=g.attributes.position.array.length}return new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(P,3)).setAttribute('normal',new THREE.BufferAttribute(N,3))}
 return [join(cloth),join(skin),join(rope)]}
let kit=null
const make=()=>kit||(kit={trees:[0,1,2].map(gallows),men:[0,1].map(hanged),mats:[['#ffffff',.034,.056,0],['#d6ccb2',.028,.044,0],['#c9b27c',.024,.04,0]].map(([c,w,h,grey])=>glyphs(new THREE.MeshStandardMaterial({color:c,roughness:1}),{cell:[w,h],space:'rest',gap:.32,grey}))})
const ROBES=['#a8a497','#7f8288','#93836f','#6d776f','#7a4a42','#b3a98f','#6a6c70']
export const GIBBETS={most:5,apart:140,step:5.2,rows:8}
export function gibbets(land){
 const {map,fight,scene}=land,E=land.encounters,H=(x,z)=>land.world.height(x,z),wood=(x,z)=>['forest','bamboo'].includes(map.type(x,z)),found=[]
 // Every stretch of road with wood on both sides, judged by how many trees would stand well there.
 for(const [ri,road] of map.roads.entries()){const P=road.points;for(let i=4;i<P.length-4;i+=2){const [x,z]=P[i];if(map.where(x,z)||map.villageAt?.(x,z)||landAt(x,z).id==='shogun')continue
  if(map.sites.some(s=>Math.hypot(s.x-x,s.y-z)<s.r*1.3+26)||land.defs.some(d=>Math.hypot(d.x-x,d.z-z)<d.r+23)||!spared(x,z,18))continue
  const spots=[],at=s=>{let j=i,l=Math.abs(s);const d=Math.sign(s)||1;while(P[j+d]){const q=Math.hypot(P[j+d][0]-P[j][0],P[j+d][1]-P[j][1]);if(l<=q){const k=q?l/q:0;return [P[j][0]+(P[j+d][0]-P[j][0])*k,P[j][1]+(P[j+d][1]-P[j][1])*k,Math.atan2((P[j+d][0]-P[j][0])*d,(P[j+d][1]-P[j][1])*d)]}l-=q;j+=d}return null}
  let near=0;for(let n=0;n<GIBBETS.rows;n++){const q=at((n-(GIBBETS.rows-1)/2)*GIBBETS.step);if(!q)continue;for(const s of [-1,1]){const o=4.1+.9*rand(q[0],q[1],s+3),tx=q[0]+Math.cos(q[2])*o*s,tz=q[1]-Math.sin(q[2])*o*s;if(wood(tx+Math.cos(q[2])*5*s,tz-Math.sin(q[2])*5*s))near++
    if(!map.open(tx,tz)||map.road(tx,tz)>.45||map.height(tx,tz)<.8||map.slope(tx,tz)>.4||(map.creekAt?.(tx,tz)?.[0]??99)<4)continue
    // The long limb reaches over the road.
    spots.push({x:tx,z:tz,a:Math.atan2(Math.sin(q[2])*s,-Math.cos(q[2])*s)})}}
  if(spots.length>10&&near>8)found.push({x,z,spots,ri,k:near+spots.length+3*rand(x,z,77)})}}
 found.sort((a,b)=>b.k-a.k);const woods=[]
 for(const w of found){if(woods.length>=GIBBETS.most)break;if(woods.some(o=>flat(o,w)<GIBBETS.apart)||woods.filter(o=>landAt(o.x,o.z).id===landAt(w.x,w.z).id).length>1)continue;woods.push(w)}
 woods.forEach((w,n)=>{for(const t of w.spots)land.world.clearings.push({x:t.x,y:t.z,r:2.1,wild:true})
  land.add('gibbets '+n,w.x,w.z,22,c=>{
   const r=k=>rand(w.x|0,w.z|0,k),{trees,men,mats}=make(),TR=[[],[],[]],MEN=[[],[]],up=new V(0,1,0),m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),one=new V(1,1,1),made=[]
   w.spots.forEach((t,i)=>{const k=Math.floor(r(i)*3),s=.94+.2*r(i+40),a=t.a+(r(i+60)-.5)*.5,y=H(t.x,t.z);TR[k].push(m.compose(new V(t.x,y,t.z),q.setFromAxisAngle(up,a),new V(s,s,s)).clone());c.at(t.x-c.X,t.z-c.Z,0).round(0,0,.42)
    KNOTS[k].forEach(([x,h],j)=>{if(j&&r(i*7+j+90)<.38)return;const kind=r(i*7+j+140)<.5?0:1;MEN[kind].push({p:new V(t.x+Math.cos(a)*x*s,y+h*s,t.z-Math.sin(a)*x*s),yaw:r(i*7+j+190)*6.283,ph:r(i*7+j+240)*6.283,s:.92+.16*r(i*7+j+290),c:ROBES[Math.floor(r(i*7+j+340)*ROBES.length)]})})})
   const add=(g,mat,n)=>{const im=new THREE.InstancedMesh(g,mat,n);im.frustumCulled=false;im.castShadow=true;scene.add(im);made.push(im);return im},col=new THREE.Color()
   TR.forEach((l,k)=>{if(!l.length)return;const im=add(trees[k],material,l.length);l.forEach((a,i)=>{im.setMatrixAt(i,a);im.setColorAt(i,col.setScalar(.85+.3*r(i+k*9+400)))})})
   const sets=MEN.map((l,k)=>l.length?men[k].map((g,j)=>{const im=add(g,mats[j],l.length);if(!j)l.forEach((o,i)=>im.setColorAt(i,col.set(o.c)));return im}):null)
   const hang=time=>{const cam=window.feel?.camera;MEN.forEach((l,k)=>{if(!sets[k])return;l.forEach((o,i)=>{const g=.5+.5*Math.sin(time*.23+o.p.x*.05);e.set(.035*g*Math.sin(time*1.35+o.ph),o.yaw+.55*Math.sin(time*.21+o.ph),.05*g*Math.sin(time*1.1+o.ph*2));m.compose(o.p,q.setFromEuler(e),one.setScalar(cam&&cam.position.distanceTo(o.p)<4.6?.0001:o.s));for(const im of sets[k])im.setMatrixAt(i,m)});for(const im of sets[k])im.instanceMatrix.needsUpdate=true})}
   hang(0);c.hanged=MEN[0].length+MEN[1].length
   // His colours at both ends, and a few lamps so nobody walks past without seeing.
   const S=w.spots,ends=[S[0],S[1],S[S.length-2],S[S.length-1]];ends.forEach((t,i)=>{const dx=t.x-w.x,dz=t.z-w.z,l=Math.hypot(dx,dz)||1;c.at(dx+dx/l*2.4,dz+dz/l*2.4,t.a);if(i%2)c.b.banner('#5a2a27',3.6);else c.b.poleLamp()})
   S.forEach((t,i)=>{if(i%3===1){const a=t.a;c.at(t.x-c.X+Math.cos(a)*1,t.z-c.Z-Math.sin(a)*1+.5,a).lamp(0,.18,0,'#ff9a50')}})
   const was=c.onLeave;c.onLeave=()=>{was?.();for(const im of made){scene.remove(im);im.dispose()}}
   c.tick((dt,time)=>{if(flat(land.player.pos,{x:c.X,z:c.Z})<75)hang(time)})
   // Sometimes the men who did it are still about, walking the row.
   if((land.gibbetGuard_??r(500+Math.floor(Math.random()*9)))<.45){const kinds=E.build.pool(c.X,c.Z),route=S.filter((t,i)=>i%4===0).map(t=>[t.x-c.X+Math.cos(t.a)*2.8,t.z-c.Z-Math.sin(t.a)*2.8]);if(route.length>1)c.group('gibbets '+n,[0,1,2].map(i=>[kinds[i],route[i%2][0]+i*.9,route[i%2][1]+i*.6,{route:i<2?(i?[...route].reverse():route):undefined}]),{again:2})}
  })})
 land.gibbets={woods};void fight}
