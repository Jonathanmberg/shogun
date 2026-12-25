// Life in the villages: more houses, woodpiles and racks, paper lanterns, a fire in the middle and people doing small things.
// Freed villages are busy and warm. Held ones are dark and mostly empty. Built on top of places.js and wilds.js, after they finish.
import * as THREE from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {glyphs} from './ascii.js'
import {Land} from './land.js'
import {dress} from './people.js'
import {chat} from './places.js'
import {rand} from './world.js'
import {state} from './state.js'
import {keepClear} from './nature.js'
import {life} from './routines.js'
import {detail} from './detail.js'
import {layoutOf,village} from './villages.js'
import * as VIL from './villages.js'
import './arenas/props.js'   // Builder.lightPool: firelight on the ground in chance-lit letters (glowMat)
const PI=Math.PI,V=THREE.Vector3,f=()=>state.flags
const WOOD='#5f4834',DARK='#352b24',STRAW='#8c7a4c',STONE='#6f6e69'
// Paper and window light. One material for every village, dimmed by day, warm at night.
const ember=glyphs(new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),{cell:[.05,.085],space:'rest',gap:.62,clear:true})
const flame=glyphs(new THREE.MeshBasicMaterial({color:'#e0661f',side:THREE.DoubleSide}),{cell:[.045,.075],space:'rest',gap:.5,clear:true})
// Record every house a place builds, so lanterns can hang at their doors and props keep clear of them.
const ctx0=Land.prototype.ctx
Land.prototype.ctx=function(def){const c=ctx0.call(this,def),h0=c.house;c.homes=[];c.house=(a,d,w,dp,o)=>{const s=h0(a,d,w,dp,o);if(s)c.homes.push({...s,w,d:dp,o:o||{}});return s};return c}

export function hamlet(land){
 const {map,world,effects:fx,player:P}=land
 const hearth=new THREE.PointLight('#ff8f48',0,15,1.7);land.scene.add(hearth)
 land.hearths=[];land.hamlet={on:true};land.hearth=hearth
 // A laid-out village is bare trodden ground over its whole core (houses, yards, streets, plots): no tall grass up to the
 // eaves and no trees. The clearing reaches the core radius before it starts to fade (world.room: d<.78 is bare).
 // Paddies, orchards and water are map.stop and carry no grass blades anyway, only the field kit's own rows.
 {const {KEYS,LAYOUTS}=VIL;for(const k of KEYS){const V=LAYOUTS[k],s=map.site(V.name);if(!s)continue;world.clearings.push({x:s.x,y:s.y,r:(V.core||34)/.76,village:k})
   for(const [key,ch] of world.chunks)if(Math.hypot((ch.ci+.5)*32-s.x,(ch.cj+.5)*32-s.y)<90)world.dirty?.add(key)}}
 land.systems.push((dt,time)=>{
  const n=world.night||0;ember.color.setScalar(.1+.95*n);flame.color.setRGB(1,.56+.06*Math.sin(time*9),.23)
  land.hearths=land.hearths.filter(h=>land.live.get(h.place)===h.c)
  let best=null,d0=1e9;for(const h of land.hearths){const d=h.p.distanceTo(P.pos);if(d<d0){d0=d;best=h}}
  const flick=.82+.1*Math.sin(time*11.3)+.08*Math.sin(time*23.7+1.3)
  if(land.fire?.light){land.hearthNear=0;return} // (the camp fire has it: campfire.js)
  if(best){hearth.position.copy(best.p).setY(best.p.y+1.1);hearth.color.set(best.grim?'#ff7a3a':'#ff9a52')}
  const want=best&&d0<40&&land.hamlet.on?(best.grim?2+7*n:3+13*n)*flick:0;hearth.intensity+=(want-hearth.intensity)*Math.min(1,dt*6)
  land.hearthNear=best?Math.max(0,1-d0/14):0
 })
 const prev=land.onEnter
 land.onEnter=(c,def)=>{prev?.(c,def);try{dressUp(c,def)}catch(e){console.error('hamlet',e)}try{land.detail?.(c,def)}catch(e){console.error('detail',e)}if(!/^(Forbidden Forest|campfire)$/.test(def.id))keepClear(world,c.b.owner,[...c.b.houses.map(h=>h.rect),...c.people.map(q=>({x:q.pos.x,z:q.pos.z,r:.5}))])}
 life(land);detail(land)

 function dressUp(c,def){
  const s=map.site(def.id),n=def.id;if(!s||!(['village','port'].includes(s.icon)||n==='Hinata'))return
  if(n==='Hinata'&&!f().prologue)return
  if(!land.hamlet.on)return
  const b=c.b,X=c.X,Z=c.Z,r=k=>rand(X|0,Z|0,k),R=def.r||s.r||30,wild=!!s.wild
  const cursed=!!f()['cursed:'+n],occ=!cursed&&c.groups.some(g=>g.id==='hold '+n&&!g.done),fish=s.icon==='port'||n==='Kurohama Village'||s.land==='shore',cold=s.land==='snow'
  const night=state.clock>.8||state.clock<.22,small=n==='Hinata'
  // A laid-out village (wilds.js, or places.js through vkit) already has its houses, lanterns and props: no random houses,
  // no door lanterns, no scatter. Its homes are the plan's houses; the fire goes on the plan's fire anchor.
  let L=c.layout_||null;if(!L&&layoutOf(n)){const v=village(n,map);if(v?.built||c.b.houses.some(h=>h.type&&h.ridgeY!=null))L=c.layout_=v}
  if(L&&!c.homes.some(h=>h.kit)){const SHUT=/^(kura|shrine|hall|mill|boathouse|smithy|gatehouse)$/;c.homes.length=0
   for(const h of L.houses){const k=L.built?.houses?.get(h.id),fy=k?.floorY??h.floorY,ey=k?.eaveY??h.eaveY
    c.homes.push({x:k?.x??h.x,z:k?.z??h.z,a:k?.a??h.a,door:k?.door||h.door,w:h.w,d:h.d,id:h.id,type:h.type,kit:true,o:{lit:true,h:ey-fy,store:SHUT.test(h.type),inside:!SHUT.test(h.type)}})}}
  const glow=[],lamp=(p,color='#ffb066')=>b.lamps.push({p,color})
  const lit=fn=>{const keep=b.lit;b.lit=glow;fn();b.lit=keep}
  // Keep doors, the way to them, the people already here and anything you can use clear of new things.
  if(!L)for(const h of c.homes){c.reserve(h.door[0]-X,h.door[1]-Z,1.6);for(const t of [.35,.65])c.reserve((h.door[0]-X)*(1-t),(h.door[1]-Z)*(1-t),1.1)}
  for(const q of c.people)c.reserve(q.pos.x-X,q.pos.z-Z,1.3)
  for(const u of c.uses)c.reserve(u.x-X,u.z-Z,1.4)
  const put=(w,d,a,dist,fn,face)=>{const p=c.spot(w,d,a,dist,face);if(p)fn(p);return p}
  // ---- houses ----
  const kinds=[{w:4.2,d:3.6,h:2.2,roof:'#7a6b48'},{w:5.5,d:4.4},{w:4.6,d:4,h:2.9,wall:'#a39d8f',store:1},{w:7,d:4.6,roof:'#5a5f60'},{w:4.4,d:3.8,h:2.2,roof:'#7a6b48',wall:'#7d7465'}]
  const count=L?0:small?2:wild?3:4,a0=r(1)*6.283
  for(let i=0;i<count;i++){
   const k=kinds[(i+Math.floor(r(2)*5))%kinds.length],a=a0+i*6.283/count+(r(10+i)-.5)*.5,dist=R*.7+r(20+i)*3
   const p=c.spot(k.w+1.3,k.d+1.3,a,dist,undefined,Math.hypot(k.w+1.7,k.d+1.8)/2);if(!p)continue;p.door=[p.door[0]-Math.sin(p.a)*.65,p.door[1]-Math.cos(p.a)*.65]
   const on=!cursed&&!k.store&&(!occ||i===0)
   lit(()=>b.house({w:k.w,d:k.d,h:k.h||2.5,wall:k.wall||(cold?'#8b8d8c':undefined),roof:k.roof||(fish?'#58626a':undefined),lit:on,inside:!k.store}))
   if(k.store){b.box(0,1.6,k.d/2+.03,1.1,.9,.06,DARK);b.box(0,2.5,k.d/2+.03,k.w+.1,.12,.08,'#2c2520')}
   c.homes.push({...p,w:k.w,d:k.d,o:{lit:on,h:k.h||2.5},extra:true})
  }
  // ---- lanterns at doors ----
  const lantern=(x,y,z,list=glow)=>{b.post(x,z,.5,.012,DARK,y+.2);b.add(new THREE.CylinderGeometry(.19,.2,.4,8),'#e7a457',x,y,z,[0,0,0],.15,list);b.box(x,y+.2,z,.26,.05,.26,DARK);b.box(x,y-.25,z,.24,.05,.24,DARK)}
  let lamps=0
  c.homes.forEach((h,i)=>{
   if(cursed||h.kit||h.o.ruin||h.o.lit===false)return
   if(occ?lamps>=1:(i+Math.floor(r(3)*3))%3===2)return
   b.frame(h.x,h.z,h.a);const x=(h.o.door||1.5)/2+.5,z=h.d/2+.5,y=Math.min(2,(h.o.h||2.5)-.45);lantern(x,y,z);lamp(b.to(x,z).setY(b.origin.y+y));lamps++
  })
  // A tall pole lantern or two where the roads come in.
  if(!cursed&&!occ&&!L)for(let i=0;i<(small?1:2);i++)put(.8,.8,a0+PI+i*1.9,R*.45,()=>{b.post(0,0,3.2,.07,DARK);b.box(.35,3.05,0,.8,.06,.06,DARK);lantern(.7,2.6,0);lamp(b.to(.7,0).setY(b.origin.y+2.6))})
  // ---- the fire in the middle ----
  const fa=r(5)*6.283;let fx0=null
  const A=L?.anchors,hearth=p=>{
   b.settle(.85,.85,.4)
   for(let i=0;i<9;i++){const q=i/9*6.283;b.add(new THREE.DodecahedronGeometry(.17),STONE,Math.cos(q)*.62,.1,Math.sin(q)*.62,[i,i*2,0],.5)}
   if(occ){for(const q of [0,2.1,4.2])b.post(Math.cos(q)*.35,Math.sin(q)*.35,.7,.03,'#2a2826');b.add(new THREE.CylinderGeometry(.5,.3,.35,10,1,true),'#3b3734',0,.75,0)}
   else{for(let i=0;i<4;i++)b.box(0,.06,0,1.1,.12,.12,'#3a2a20',[0,i*.8,0]);for(const q of [0,2.1,4.2])b.box(Math.cos(q)*.5,0,Math.sin(q)*.5,.05,1.6,.05,DARK,[Math.sin(q)*.3,0,-Math.cos(q)*.3]);b.add(new THREE.SphereGeometry(.26,9,6,0,6.3,0,1.9),'#2d2b29',0,1.05,0)}
   // Coals in the iron basket (held); on the ground the firelight is letters that light by chance and fade out (no flat disc).
   if(occ)b.add(new THREE.CircleGeometry(.5,10).rotateX(-PI/2),'#ff9d4a',0,.9,0,[0,0,0],0,glow);else b.lightPool(3,'#ff9a48',.42)
   b.round(0,0,.75);fx0=b.origin.clone()
   const g=new THREE.Group();g.position.set(p.x,b.origin.y+(occ?.9:.12),p.z);const tongues=[]
   for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(.18-.03*i,.6+.15*(i%2),5),flame);m.position.set(Math.cos(i*2.4)*.15*(i>0),.3,Math.sin(i*2.4)*.15*(i>0));g.add(m);tongues.push(m)}
   b.group.add(g)
   const at=new V(p.x,g.position.y,p.z),h={place:n,c,p:at,grim:occ};land.hearths.push(h)
   let smoke=0
   c.tick((dt,time)=>{
    if(at.distanceTo(P.pos)>40)return
    tongues.forEach((m,i)=>{const k=.75+.3*Math.sin(time*(9+i*2.3)+i*1.7)+.15*Math.sin(time*21+i);m.scale.set(1,k,1);m.position.y=.3*k;m.rotation.y=time*(1+i*.4)})
    smoke-=dt;if(smoke<0){smoke=.22+Math.random()*.2;fx.burst(at.clone().setY(at.y+.9),{count:1,color:'#4d4a45',speed:.25,up:.9,size:.17,life:2.8,fall:-.35,spread:.25})
     if(Math.random()<.35)fx.burst(at.clone().setY(at.y+.5),{count:1,color:'#ffae5a',speed:.6,up:2.2,size:.06,life:.9,fall:-.6,spread:.2})}
   })
   return true
  }
  const fire=!cursed&&(A?.fire?hearth((b.frame(A.fire[0],A.fire[1],0),{x:A.fire[0],z:A.fire[1]})):put(2.6,2.6,fa,7.5,hearth))
  // ---- things people keep outside ----
  const props=[]
  const wood=()=>{b.settle(.85,.5);for(let y=0;y<4;y++)for(let i=0;i<5-y;i++)b.add(new THREE.CylinderGeometry(.13,.13,1.3,6).rotateX(PI/2),i%2?'#6a5038':'#5a4330',-.55+i*.28+y*.14,.13+y*.23,0,[0,0,0],.4);for(const x of [-.85,.85])b.post(x,-.25,1.1,.05,DARK);b.wall(0,0,.85,.5)}
  const barrels=()=>{b.settle(.7,.75);for(let i=0;i<3;i++){const x=(i%2)*.7-.3,z=Math.floor(i/2)*.7;b.add(new THREE.CylinderGeometry(.3,.28,.8,9),'#5d4632',x,.4,z,[0,0,0],.35);for(const y of [.15,.65])b.add(new THREE.CylinderGeometry(.31,.31,.06,9),'#2d2824',x,y,z);b.round(x,z,.33)}}
  const straw=()=>{b.settle(1.05,.4);for(let i=0;i<6;i++){const y=i>3?.5:0,x=(i%4)*.5-.75+(i>3?.25:0);b.add(new THREE.CylinderGeometry(.22,.26,.7,7).rotateZ(PI/2),STRAW,x,.25+y,0,[0,i*.2,0],.4);b.box(x,.2+y,0,.06,.5,.5,'#6d5d38')}b.wall(0,0,1,.4)}
  const rack=()=>{for(const x of [-1.6,1.6])b.post(x,0,2.2,.07);for(const y of [.9,1.5,2.05])b.box(0,y,0,3.4,.05,.05,WOOD);for(let i=0;i<9;i++)b.box(-1.4+i*.35,1.05+(i%3)*.5,.08,.28,.55,.12,i%2?STRAW:'#7d6c42',[.1,0,0]);b.wall(0,0,1.7,.2)}
  const laundry=()=>b.cloth(fish?['#3f3d38','#4a463e','#3a3f3f']:['#6a655a','#4f5559','#7a7062','#5d4a44'],fish?4.4:3.4,fish?2.4:2)
  const cart=()=>{b.cart();b.box(0,.75,-.2,.9,.4,.9,'#6d5d38')}
  const fence=()=>{b.fence(-2.5,-1,2.5,-1);b.fence(-2.5,-1,-2.5,1.6);for(let i=0;i<6;i++)b.box(-1.8+i*.7,0,.2,.08,.4+.2*(i%2),.08,'#56693f')}
  const jars=()=>b.jars(5,'#4d4038')
  const list=fish?[[laundry,4.6,1],[laundry,4.6,1],[barrels,1.6,1.4],[wood,1.8,1],[straw,2,1],[cart,1.6,2.4],[jars,1.4,1.2]]:[[wood,1.8,1],[rack,3.6,.6],[barrels,1.6,1.4],[straw,2,1],[laundry,3.6,1],[cart,1.6,2.4],[fence,5.2,3],[wood,1.8,1],[jars,1.4,1.2]]
  if(cold)list.unshift([wood,1.8,1])
  const pn=L?0:small?3:wild?6:8
  // The plan's own props are the yard things people work at (routines.js WORK kinds).
  if(L){const as={woodpile:'wood',wood:'wood',straw:'straw',rack:'rack',drycrops:'rack',netrack:'rack',fishrack:'rack',barrels:'barrels',barrel:'barrels',crates:'barrels',produce:'barrels',laundry:'laundry',cart:'cart',fence:'fence',pots:'jars',jars:'jars'}
   for(const q of L.props)if(as[q.kind])props.push({x:q.x,z:q.z,a:q.a,kind:as[q.kind]})}
  for(let i=0;i<Math.min(pn,list.length);i++){const [fn,w,d]=list[i],a=a0+i*2.399+.6,dist=10+(i%3)*2.6+r(40+i)*2;put(w,d,a,dist,p=>{fn();p.kind=fn.name;props.push(p)})}
  c.props_=props
  // Glow surfaces made above go into one mesh with the shared village light.
  if(glow.length){const m=new THREE.Mesh(mergeGeometries(glow),ember);m.receiveShadow=true;b.group.add(m)}
  if(cursed)return
  // ---- people ----
  const talk=wild?land.townsfolk?.(s.land,n):chat(),who=(kind,i,o)=>c.person({look:dress(kind,i+Math.floor(r(7)*5)),talk,village:n,...o})
  const around=(i,m=1.35)=>{const q=fa+i*2.1+.5;return {x:fx0.x+Math.cos(q)*m,z:fx0.z+Math.sin(q)*m,yaw:Math.atan2(-Math.cos(q),-Math.sin(q))}}
  const door=(k,side=1.5)=>{const h=c.homes[k%Math.max(1,c.homes.length)];if(!h)return null;const sx=Math.cos(h.a)*side,sz=-Math.sin(h.a)*side;return {x:h.door[0]+sx,z:h.door[1]+sz,yaw:h.a,h}}
  const WX=A?.well?.[0]??X,WZ=A?.well?.[1]??Z
  const wellAt=(m=2.4,q=r(8)*6.283)=>({x:WX+Math.cos(q)*m,z:Z+Math.sin(q)*m,yaw:Math.atan2(-Math.cos(q),-Math.sin(q))})
  const made=[]
  if(occ){
   // Held: one woman on her knees by a door, an old man who does not look up. Freed, they get up.
   const d=door(1);if(d){const p=who('woman',2,{name:'a woman',x:d.x,z:d.z,yaw:d.yaw+PI,work:'Fixing_Kneeling'});p.bound=true;made.push(p)}
   if(!night){const w=wellAt(2.3);const p=who('old',0,{name:'an old man',x:w.x,z:w.z,yaw:w.yaw,work:'Crouch_Idle_Loop'});p.bound=true;made.push(p)}
   c.tick(()=>{if(!f()['free:'+n])return;for(const p of made)if(p.bound&&!p.talking){p.bound=false;p.set('Idle_FoldArms_Loop')}})
   return
  }
  // Everyone who lives here, day and night, a different mix in every village. routines.js decides who is outside at this hour and what they do.
  const pool=fish?[['woman','a woman','woman'],['hat','a fisher','fisher'],['old','an old man','old'],['man','a farmer','farmer'],['woman','a woman','woman'],['hat','a fisher','fisher'],['man','a farmer','farmer']]
   :[['woman','a woman','woman'],['man','a farmer','farmer'],['old','an old man','old'],['woman','a woman','woman'],['man','a farmer','farmer'],['old','an old man','old'],['man','a farmer','farmer']]
  const first=Math.floor(r(11)*pool.length),grown=small?4:wild?6+Math.floor(r(12)*3):8+Math.floor(r(12)*4)   // doubled (owner, round 3: too few people)
  // Laid out: everyone starts near a door, the well or a work spot, never in the middle of a house.
  const near=A?[A.well,A.fire,...(A.work||[]),...c.homes.filter(h=>!h.o.store).map(h=>h.door)].filter(Boolean):null
  const spread=i=>{if(near){const b=near[(i*3+Math.floor(r(33)*near.length))%near.length],q=r(30+i)*6.283,m=1.6+r(31+i)*1.6;return {x:b[0]+Math.cos(q)*m,z:b[1]+Math.sin(q)*m,yaw:r(32+i)*6.283}}
   const q=a0+i*2.2+r(30+i),m=3+r(31+i)*R*.4;return {x:X+Math.cos(q)*m,z:Z+Math.sin(q)*m,yaw:r(32+i)*6.283}}
  for(let i=0;i<grown;i++){const [kind,name,role]=pool[(first+i)%pool.length];who(kind,i,{name,role,owl:i===0||(role==='old'&&i<3),...spread(i)})}
  if(!small){const p=who('hat',3,{name:'a night watchman',role:'watch',...spread(9)});hang(p)}
  const kids=small?1:Math.floor(r(13)*3)+(wild?1:2)
  for(let i=0;i<kids;i++)c.person({name:'',look:dress('child',i+2+Math.floor(r(14)*3)),role:'child',village:n,...spread(20+i)})
 }
 // A paper lantern in the right hand.
 function hang(p){
  const m=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.28,8),ember),g=new THREE.Group()
  const geo=m.geometry,col=new Float32Array(geo.attributes.position.count*3).fill(1);col.forEach((v,i)=>col[i]=[.95,.66,.36][i%3]);geo.setAttribute('color',new THREE.BufferAttribute(col,3))
  m.position.y=-.32;g.add(m);g.bone='handR';g.offset=new V(0,0,0);g.upright=true;p.scene.add(g);p.props.push(g)
 }
}
