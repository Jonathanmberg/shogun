// A man with a horse stands in every village that is free (Jonathan, 2026-12-22). He takes you to any land where a village is free, and only there.
// The horse is made of lofted rings, no model file: body, neck and head, four jointed legs, mane, tail, saddle. It breathes, nods and swings its tail.
import * as THREE from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {glyphs} from './ascii.js'
import {state,save} from './state.js'
import {lands,landAt} from './territories.js'
import {HELD} from './missions.js'
import {village as plan} from './villages.js'
import {dress} from './people.js'
const V=THREE.Vector3,flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
// Rings [y, z, half width, half height] along a line in the middle plane, moved sideways by x. A skin over them, closed at both ends.
export function loft(rings,x=0,n=12){
 const at=rings.map(r=>new V(x,r[0],r[1])),p=[],idx=[]
 at.forEach((c,i)=>{const t=at[Math.min(at.length-1,i+1)].clone().sub(at[Math.max(0,i-1)]).normalize(),up=new V(0,-t.z,t.y);for(let k=0;k<n;k++){const a=k/n*Math.PI*2;p.push(c.x+Math.cos(a)*rings[i][2],c.y+up.y*Math.sin(a)*rings[i][3],c.z+up.z*Math.sin(a)*rings[i][3])}})
 for(let i=0;i<at.length-1;i++)for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n;idx.push(a,b,a+n,b,b+n,a+n)}
 for(const [i,f] of [[0,1],[at.length-1,0]]){const c=p.length/3;p.push(at[i].x,at[i].y,at[i].z);for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n;idx.push(...(f?[c,b,a]:[c,a,b]))}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(idx);g.computeVertexNormals();return g
}
const box=(w,h,d,x,y,z,r=0)=>new THREE.BoxGeometry(w,h,d).rotateX(r).translate(x,y,z)
export const join=l=>mergeGeometries(l.map(g=>{const q=g.index?g.toNonIndexed():g;q.computeVertexNormals();for(const k of Object.keys(q.attributes))if(!['position','normal','uv'].includes(k))q.deleteAttribute(k);return q}))
export const COATS=[['#b8b2a4','#4a463f'],['#6d5140','#1f1a17'],['#8b8d90','#2b2c2f'],['#4a3a31','#15110f']]
const mats=new Map()
export const mat=c=>{if(!mats.has(c))mats.set(c,glyphs(new THREE.MeshStandardMaterial({color:c,roughness:1,side:THREE.DoubleSide}),{cell:[.036,.058],space:'rest',gap:.2}));return mats.get(c)}
let G=null
export const shapes=()=>{
 if(G)return G
 const NY=1.15,NZ=.48,rel=l=>l.map(([y,z,a,b])=>[y-NY,z-NZ,a,b])
 const fore=x=>loft([[.98,.44,.1,.15],[.8,.45,.09,.115],[.6,.47,.062,.07],[.52,.47,.056,.062],[.24,.455,.036,.04],[.12,.465,.046,.05],[.06,.49,.05,.06]],x,10),hind=x=>loft([[1.02,-.5,.13,.22],[.8,-.47,.115,.17],[.64,-.55,.075,.09],[.52,-.65,.052,.066],[.26,-.63,.038,.043],[.12,-.62,.046,.05],[.06,-.59,.05,.06]],x,10)
 const trunk=()=>loft([[1.04,-.83,.05,.07],[1.07,-.76,.18,.21],[1.06,-.56,.28,.3],[1.01,-.25,.285,.285],[.98,.05,.29,.31],[1.02,.34,.265,.33],[1.07,.54,.2,.27],[1.08,.67,.09,.14]],0,16)
 const body=join([trunk(),fore(.15),fore(-.15),hind(.15),hind(-.15)])
 const head=join([loft(rel([[1.1,.42,.17,.27],[1.3,.6,.13,.2],[1.5,.76,.095,.155],[1.68,.88,.078,.115],[1.78,.92,.05,.06]]),0,12),loft(rel([[1.8,.86,.05,.05],[1.76,.96,.09,.12],[1.66,1.07,.085,.115],[1.52,1.19,.062,.08],[1.42,1.28,.056,.064],[1.38,1.32,.03,.035]]),0,12),
  ...[-1,1].map(s=>new THREE.ConeGeometry(.032,.15,6).rotateX(-.15).translate(.058*s,1.92-NY,.89-NZ))])
 const mane=join([...Array(15)].map((_,i)=>{const t=i/14,y=1.36+.56*t,z=.42+.42*t;return box(.03,.2-.05*t,.1,.03*Math.sin(i*2.1),y-NY,z-NZ,-.7)}).concat([box(.05,.16,.05,0,1.8-NY,.99-NZ,.5)])),tail=loft([[0,0,.045,.05],[-.06,-.1,.06,.06],[-.3,-.17,.075,.07],[-.6,-.16,.06,.06],[-.8,-.12,.02,.02]],0,8)
 const hoof=join([[.15,.5],[-.15,.5],[.15,-.58],[-.15,-.58]].map(([x,z])=>new THREE.CylinderGeometry(.052,.07,.1,9).translate(x,.05,z)))
 // The cloth, the wooden saddle over it, girth, stirrups; the bridle and the rein go with the head.
 const cloth=new THREE.CylinderGeometry(.325,.345,.62,18,1,true,-Math.PI*.62,Math.PI*1.24).rotateX(Math.PI/2).rotateZ(Math.PI).translate(0,1.0,-.08),q=cloth.attributes.position;for(let i=0;i<q.count;i++)if(q.getY(i)<1.0)q.setX(i,q.getX(i)*1.02)
 const saddle=join([box(.34,.05,.42,0,1.345,-.08),box(.36,.17,.05,0,1.41,.13,-.2),box(.38,.2,.05,0,1.42,-.29,.25),...[-1,1].flatMap(s=>[box(.02,.42,.05,.35*s,1.06,-.04),box(.11,.03,.2,.37*s,.84,-.02)])])
 const strap=join([box(.2,.025,.02,0,1.56-NY,1.19-NZ,.7),...[-1,1].flatMap(s=>[box(.012,.028,.34,.088*s,1.66-NY,1.05-NZ,.85),box(.012,.02,.72,.12*s,1.4-NY,.86-NZ,-.15)])])
 return G={NY,NZ,trunk:join([trunk()]),body,head,mane,tail,hoof,cloth,saddle,strap}
}
// A horse standing at x, z, looking along yaw. tick(dt) keeps it alive.
export function horse(scene,x,y,z,yaw,coat=0,cloth='#6b2723'){
 const S=shapes(),[hide,dark]=COATS[coat%COATS.length],root=new THREE.Group(),neck=new THREE.Group(),tail=new THREE.Group(),mesh=(g,c,to=root)=>{const m=new THREE.Mesh(g,mat(c));m.castShadow=m.receiveShadow=true;to.add(m);return m}
 const body=mesh(S.body,hide);mesh(S.hoof,'#1c1a18');mesh(S.cloth,cloth);mesh(S.saddle,'#3a2a1e');mesh(S.head,hide,neck);mesh(S.mane,dark,neck);mesh(S.strap,'#2a1c14',neck);mesh(S.tail,dark,tail)
 neck.position.set(0,S.NY,S.NZ);tail.position.set(0,1.08,-.8);root.add(neck,tail);root.scale.setScalar(1.12);root.position.set(x,y,z);root.rotation.y=yaw;scene.add(root)
 let t=Math.random()*20,low=0,want=0,next=4;return {root,tick(dt){t+=dt;if((next-=dt)<0){want=want?0:Math.random()<.45?1:0;next=want?3+Math.random()*4:4+Math.random()*7}
  low+=(want-low)*Math.min(1,dt*1.3);neck.rotation.x=.05*Math.sin(t*.9)+.03*Math.sin(t*2.3)+low*.75;neck.rotation.y=.09*Math.sin(t*.37)*(1-low);tail.rotation.z=.22*Math.sin(t*1.7)*(.4+.6*Math.max(0,Math.sin(t*.31)));tail.rotation.x=.05*Math.sin(t*1.1);body.scale.set(1+.012*Math.sin(t*1.5),1,1)},
  remove(){scene.remove(root)}}
}
const short=v=>v.replace(/ (Village|Harbor)$/,'')
export function riders(land){
 const {map,fight,player:P,hud}=land,F=()=>state.flags
 // A village you can travel to: free, or never held and seen by you; and not given to the black rock.
 const open=n=>!F()['cursed:'+n]&&(HELD.includes(n)?!!F()['free:'+n]&&state.siege?.v!==n:state.found.includes(n))
 const places=()=>map.sites.filter(s=>['village','port'].includes(s.icon)&&open(s.name))
 // Land by land, each with the villages in it that are free.
 const regions=here=>lands.map(l=>({l,list:places().filter(s=>s.name!==here&&landAt(s.x,s.y).id===l.id)})).filter(r=>r.list.length)
 // Level ground near the well or the fire, clear of houses, props and people.
 const spot=(v,c)=>{const s=map.site(v),R=plan(v,map),A=R?.anchors,w=A?.well||A?.fire||[s.x,s.y],near=(q,d,x,z)=>q&&Math.hypot(q[0]-x,q[1]-z)<d
  for(const r of [5,6.5,8,9.5,11,13,15,18])for(let k=0;k<20;k++){const a=k*.314+r,x=w[0]+Math.sin(a)*r,z=w[1]+Math.cos(a)*r,h=map.height(x,z);if(!map.open(x,z)||map.stop(x,z)||h<.5)continue
   let ok=true;for(let i=0;i<8&&ok;i++){const px=x+Math.sin(i*.785)*1.7,pz=z+Math.cos(i*.785)*1.7;ok=map.open(px,pz)&&!map.stop(px,pz)&&Math.abs(map.height(px,pz)-h)<.32}
   if(!ok||near(A?.fire,2.8,x,z)||near(A?.well,2.8,x,z)||(R?.houses||c?.b.houses||[]).some(q=>Math.hypot(q.x-x,q.z-z)<Math.hypot(q.w||5,q.d||4)/2+1.5)||(R?.houses||[]).some(q=>near(q.door,2.2,x,z))||(R?.props||[]).some(q=>flat(q,{x,z})<2.4)||(A?.npcs||[]).some(q=>flat(q,{x,z})<2)||(A?.work||[]).some(q=>near(q,1.6,x,z))||c?.people.some(q=>flat(q.pos,{x,z})<1.9)||c?.uses.some(q=>flat(q,{x,z})<2.2))continue
   return [x,z,Math.atan2(w[0]-x,w[1]-z)+1.2]}
  return null}
 const beside=([x,z,a])=>[x+Math.sin(a+1.57)*2.2,z+Math.cos(a+1.57)*2.2]
 async function choose(t,who,here){
  const R=regions(here);if(!R.length){hud.toast('No other land has a free village yet.',true);return null}
  const i=await t.ask(who,'',[...R.map(r=>r.l.name),'Stay']);if(i>=R.length)return null;const l=R[i].list;if(l.length===1)return l[0]
  const k=await t.ask(who,'',[...l.map(s=>short(s.name)),'Stay']);return k<l.length?l[k]:null}
 const ride=async s=>{if(fight.near(P.pos,14)){hud.toast('Not while they are watching you.',true);return}
  const at=spot(s.name),p=at?beside(at):land.landing(s);await land.sail(s.name,p[0],p[1]);const h=land.live.get(s.name)?.horse_;if(h){const q=beside(h.at);if(map.open(...q)){P.pos.x=q[0];P.pos.z=q[1]}}state.pos=[P.pos.x,P.pos.z];save()}
 // In a village nobody ever held he is there from the start, before you have been in it.
 const stands=v=>open(v)||!HELD.includes(v)&&!F()['cursed:'+v]
 const put=(c,v)=>{if(c.horse_||!stands(v))return;const at=spot(v,c)||spot(v);if(!at)return;const [x,z,a]=at,k=Math.abs(Math.round(x+z)),h=horse(land.scene,x,land.world.height(x,z),z,a,k,['#6b2723','#2f3c4d','#4c4a2c'][k%3]);c.horse_={...h,at}
  c.b.frame(x,z,a);c.b.round(0,.35,.42);c.b.round(0,-.4,.42)
  const m=c.person({name:'the horseman',look:dress('hat',5+k%3,{robe:'#4b4438'}),x:x+Math.sin(a+.95)*1.35,z:z+Math.cos(a+.95)*1.35,yaw:a+1.57,work:'Idle_FoldArms_Loop',brave:true,talk:async(t,q)=>{const s=await choose(t,'',v);if(s)await ride(s)}});m.talk.does_=true
  c.tick(dt=>{if(flat(P.pos,{x,z})<70)h.tick(dt)});const was=c.onLeave;c.onLeave=()=>{was?.();h.remove();c.horse_=null}}
 const enter=land.onEnter;land.onEnter=(c,def)=>{enter?.(c,def);const s=map.site(def.id);if(s&&['village','port'].includes(s.icon)&&s.name===def.id)try{put(c,def.id)}catch(e){console.error('horse',e)}}
 // Freed while you stand in it: he comes a little later.
 const freed=land.freed;land.freed=(n,x,z)=>{freed?.(n,x,z);land.after(9,()=>{const c=land.live.get(n);if(c&&open(n)){put(c,n);if(c.horse_&&!F().rode){F().rode=true;hud.toast('A man with a horse is in the village. He knows the way to every free land.')}}})}
 land.riders={open,regions,places,spot,choose,ride}
}
