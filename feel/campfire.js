// The Lone Pine: one old pine in the middle of the land, a fire under it, a log to sit on.
// Near the fire nobody comes for you. Health comes back, breath comes back faster. E sits you down.
import * as THREE from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {move} from './fighter.js'
import {paint,material as leafMaterial} from './nature.js'
import {glow} from './structures.js'
import {state,save,changed} from './state.js'
import {is} from './keys.js'
import * as music from './music.js'
const V=THREE.Vector3,PI=Math.PI
// Where and how big. The safe ground is the same circle the place name covers (map.where: r*1.5+6).
export const FIRE={name:'The Lone Pine',x:841,z:595,r:5.5,safe:14}
const HEAL_EVERY=3,BREATH=2.5,BREATH_SITTING=4,FAST_CLOCK=10 // seconds per heart; stamina multipliers; day clock while sitting
const sit=move([[900,'Sitting_Idle_Loop',0,900]],{loop:true,stay:true,grip:0,fade:.35})
const SEAT=[.15,2.35] // the log, south of the fire; you sit facing north into it

let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
const limb=(a,b,r0,r1,color)=>{const d=new V().subVectors(b,a),g=new THREE.CylinderGeometry(r1,r0,d.length(),7,1,true);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),d.clone().normalize())).translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);return paint(g,color)}
// A flat cloud of needles, the way old pines carry them: wide, low, broken into tufts that stick out.
function pad(x,y,z,r,color,parts){
 for(let n=0;n<4;n++){
  const a=n*2.1+rnd()*2,d=n?r*.55:0,s=r*(n?.55+.2*rnd():.75),cx=x+Math.cos(a)*d,cz=z+Math.sin(a)*d,cy=y+(n?.15*(rnd()-.3):.1)
  const g=new THREE.IcosahedronGeometry(s,1),p=g.attributes.position,q=new V()
  for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);const k=1+.45*Math.sin(q.x*7/s+cx)*Math.sin(q.z*6/s+cz)+.2*Math.sin(q.y*9/s+i*.3);p.setXYZ(i,q.x*k+cx,q.y*.38*k+cy,q.z*k+cz)}
  g.computeVertexNormals();parts.push(paint(g,new THREE.Color(color).multiplyScalar(.8+.35*rnd()),.7))
  // Needles: thin spikes out of the underside and rim, so the edge is ragged, not a smooth cushion.
  for(let i=0;i<9;i++){const t=rnd()*6.28,e=s*(.7+.3*rnd()),c=new THREE.ConeGeometry(.07,.55,3);c.rotateZ(PI/2+(rnd()-.5)*.8).rotateY(-t).translate(cx+Math.cos(t)*e,cy-.05,cz+Math.sin(t)*e);parts.push(paint(c,color,.3))}
 }
}
// The old pine: a trunk that leans and turns back on itself, three heavy arms, pads of needles.
function pine(){
 seed=11;const bark='#3f342c',dark='#2f2a25',needle='#3f5a49',parts=[]
 const trunk=[new V(0,-.5,0),new V(.35,1.5,.1),new V(.95,3.1,.45),new V(.6,4.9,1.15),new V(1.25,6.6,1.5),new V(.95,8.4,2.0)]
 const rad=[.6,.44,.38,.3,.22,.14]
 for(let i=0;i<trunk.length-1;i++)parts.push(limb(trunk[i],trunk[i+1],rad[i],rad[i+1],i%2?bark:dark))
 // Bark ridges, twisting up the trunk.
 for(let i=0;i<14;i++){const k=Math.min(3,Math.floor(i/4)),a=i*1.9,r=rad[k]*.95,o=new V(Math.cos(a)*r,0,Math.sin(a)*r),q=new V(Math.cos(a+.7)*rad[k+1]*.95,0,Math.sin(a+.7)*rad[k+1]*.95);parts.push(limb(trunk[k].clone().add(o),trunk[k+1].clone().add(q),.07,.05,'#271f1a'))}
 // Roots that grip the ground.
 for(let i=0;i<6;i++){const a=i/6*6.28+.4,e=new V(Math.cos(a)*1.6,-.15,Math.sin(a)*1.6);parts.push(limb(new V(Math.cos(a)*.25,.6,Math.sin(a)*.25),e,.26,.06,dark))}
 // Arms: long, almost level, each ending in pads. One reaches out over the fire.
 const arms=[[2,new V(-1.2,4.3,3.6),1.0],[3,new V(3.2,5.5,4.4),1.0],[3,new V(-2.6,6.4,-.6),.8],[4,new V(3.4,7.6,.4),.7],[2,new V(2.6,3.9,-1.8),.7],[5,new V(-.6,9.2,3.0),.6]]
 for(const [k,end,s] of arms){
  const a=trunk[k],mid=a.clone().lerp(end,.5).add(new V((rnd()-.5)*.9,.55,(rnd()-.5)*.9))
  parts.push(limb(a,mid,.2*s,.13*s,bark),limb(mid,end,.13*s,.05*s,bark))
  for(let j=0;j<3;j++){const t=end.clone().add(new V((rnd()-.5)*1.8*s,.1+j*.3,(rnd()-.5)*1.8*s));parts.push(limb(mid,t,.06*s,.025,dark));pad(t.x,t.y+.2,t.z,(1.0+.45*rnd())*s,needle,parts)}
 }
 pad(.95,9.0,2.1,1.2,'#3a5444',parts)
 return mergeGeometries(parts.map(g=>g.index?g.toNonIndexed():g).map(g=>{if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));return g}))
}
// Flames: thin ragged tongues in letters that never hold still.
function flame(r,h,color){const g=new THREE.ConeGeometry(r,h,5,4,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/h+.5;p.setX(i,p.getX(i)*(1-.3*y)+.09*Math.sin(y*6+i*.7)*y);p.setZ(i,p.getZ(i)*(.6+.4*Math.cos(i)))}g.translate(0,h/2,0);return paint(g,color,0)}
export function campfire(land){
 const {map,world,player:P,fight,hud,effects:fx,scene}=land,F=FIRE
 F.y=map.height(F.x,F.z)
 // A named place on the map: the place banner shows, the hunters and patrols keep away (they skip named ground).
 if(!map.site(F.name))map.sites.push({name:F.name,x:F.x,y:F.z,r:F.r,icon:'fire',kind:'fire'})
 // Clear the trees and most grass around it, before the land is first built.
 world.clearings.push({x:F.x,y:F.z,r:9,wild:true})
 const fire={sitting:false,inside:false,heal:0,said:false,light:null,flames:[],musicSet:false,at:[F.x,F.z]}
 land.fire=fire

 land.add('campfire',F.x,F.z,9,c=>{
  const b=c.b,S='#6f6c66',ASH='#3a3633',WOOD='#5a4330',DARK='#2e2620'
  // The pine, to the north, leaning out over the fire.
  const tree=new THREE.Mesh(pine(),leafMaterial);tree.position.set(F.x-1.6,F.y,F.z-4.6);tree.rotation.y=.25;tree.castShadow=tree.receiveShadow=true;b.group.add(tree)
  b.frame(F.x-1.6,F.z-4.6,0).round(0,0,.85)
  // Ring of fire stones, ash and half-burnt wood inside it.
  b.frame(F.x,F.z,0)
  for(let i=0;i<11;i++){const a=i/11*6.283,r=.82+.06*Math.sin(i*3);b.add(new THREE.DodecahedronGeometry(.19+.05*Math.sin(i*1.7)),i%3?S:'#5d5a55',Math.cos(a)*r,.08,Math.sin(a)*r,[i,i*2,0],.6)}
  b.add(new THREE.CylinderGeometry(.72,.78,.06,12),ASH,0,.02,0)
  for(let i=0;i<4;i++){const a=i*1.57+.4;b.add(new THREE.CylinderGeometry(.07,.09,1.1,6),i%2?DARK:'#241d18',Math.cos(a)*.18,.22,Math.sin(a)*.18,[Math.sin(a)*1.05,0,-Math.cos(a)*1.05])}
  b.round(0,0,1.05)
  // Coals that glow from below.
  for(let i=0;i<7;i++)b.add(new THREE.DodecahedronGeometry(.07+.03*(i%3)),i%2?'#ff7a2a':'#c8401a',Math.sin(i*2.3)*.32,.07,Math.cos(i*2.3)*.32,[i,i,0],0,b.lit)
  // A log to sit on, facing the fire, a bedroll beside it, wood stacked against the tree.
  b.frame(F.x+SEAT[0],F.z+SEAT[1]+.08,0).add(new THREE.CylinderGeometry(.24,.27,1.9,9).rotateZ(PI/2),'#5e4835',0,.24,0,[0,0,0],.4)
  b.add(new THREE.CircleGeometry(.24,9).rotateY(PI/2),'#8f7556',.95,.24,0).add(new THREE.CircleGeometry(.24,9).rotateY(-PI/2),'#8f7556',-.95,.24,0)
  b.frame(F.x+2.3,F.z+.9,1.3).lean(.43,.95,.35).box(0,0,0,.85,.07,1.9,'#3c3a46').add(new THREE.CylinderGeometry(.2,.2,.85,9).rotateZ(PI/2),'#4a4651',0,.2,-.8).add(new THREE.CylinderGeometry(.04,.04,.86,5).rotateZ(PI/2),'#8a7a5c',0,.2,-.6)
  b.frame(F.x-2.6,F.z-3.3,.5).settle(.68,.4,.5);for(let i=0;i<7;i++)b.add(new THREE.CylinderGeometry(.08,.09,1.2,6).rotateZ(PI/2),i%2?WOOD:DARK,0,.09+.16*Math.floor(i/3),(i%3-1)*.18+(i>2?.09:0))
  b.wall(0,0,.65,.3)
  // A kettle on a stone, and the stone you could sit on if the log were taken.
  b.frame(F.x-1.45,F.z+.55,0).add(new THREE.DodecahedronGeometry(.26),S,0,.16,0,[0,.5,0],.6).add(new THREE.CylinderGeometry(.16,.19,.24,9),'#2b2c2d',0,.45,0).add(new THREE.CylinderGeometry(.06,.06,.06,6),'#2b2c2d',0,.6,0)
  b.frame(F.x-2.2,F.z+1.7,0).add(new THREE.DodecahedronGeometry(.42),S,0,.22,0,[.3,1,0],.6).round(0,0,.4)
  // The fire itself, its light and its smoke, live and moving.
  const g=new THREE.Group();g.position.set(F.x,F.y+.1,F.z);scene.add(g)
  const parts=[[.2,.75,'#b8431a'],[.14,1.0,'#ff8a30'],[.12,.7,'#ffb050'],[.08,.5,'#ffe2a0'],[.15,.6,'#e8662a'],[.1,.85,'#ff9a3a'],[.11,.55,'#d4521e'],[.07,.4,'#ffd080']]
  fire.flames=parts.map(([r,h,col],i)=>{const m=new THREE.Mesh(flame(r,h,col),glow),a=i*2.4,d=i?.12+.1*(i%3):0;m.position.set(Math.sin(a)*d,0,Math.cos(a)*d);m.lean=[Math.cos(a)*d*.9,-Math.sin(a)*d*.9];m.phase=i*1.7;g.add(m);return m})
  // The hearth of the villages lends its light (hamlet.js). One light more in the land, and every surface in it would need a new program at once.
  const light=fire.light=land.hearth,lent=[light.distance,light.decay];light.color.set('#ff8a3a');light.distance=22;light.decay=1.4;light.position.set(F.x,F.y+1.1,F.z)
  c.onLeave=()=>{scene.remove(g);[light.distance,light.decay]=lent;light.intensity=0;for(const m of fire.flames)m.geometry.dispose();fire.flames=[];fire.light=null}
  c.tick((dt,time)=>{
   const night=world.night||0,flick=.75+.15*Math.sin(time*13.1)+.1*Math.sin(time*29.7+1)+.08*(Math.random()-.5)
   light.intensity=(24+56*night)*flick;light.position.x=F.x+.08*Math.sin(time*7);light.position.z=F.z+.08*Math.cos(time*5.3)
   for(const m of fire.flames){const s=.8+.25*Math.sin(time*(9+m.phase)+m.phase)+.12*Math.sin(time*23+m.phase*3);m.scale.set(1-.15*(s-1),s,1-.15*(s-1));m.rotation.y+=dt*(1+m.phase*.3);m.rotation.x=m.lean[0]+.1*Math.sin(time*5+m.phase);m.rotation.z=m.lean[1]+.1*Math.sin(time*6+m.phase)}
   const top=new V(F.x,F.y+.8,F.z)
   if(Math.random()<dt*7)fx.burst(top,{count:1,color:Math.random()<.5?'#ffa040':'#ffd27a',speed:.35,up:.9,fall:-.45,life:2.4,size:.065,spread:.35})
   if(Math.random()<dt*3.5)fx.burst(top.clone().setY(F.y+1.3),{count:1,color:'#3a3531',speed:.2,up:.3,fall:-1.1,life:4,size:.22,spread:.4})
  })
  // E: sit by the fire, or get up.
  c.use({x:F.x,z:F.z+.6,r:3.4,label:()=>fire.sitting?'Get up':'Rest',act:async()=>{fire.sitting?stand():sitDown()}})
 })

 function sitDown(){
  if(fire.sitting||P.dead||fight.near(P.pos,16))return
  fire.sitting=true;P.draw(false);P.noDraw=P.rooted=true;P.poised=false;P.pressed=P.queued=null
  P.at(F.x+SEAT[0],F.z+SEAT[1],PI);P.lift=.1;P.play(sit)
  land.shot=fire.shot={pitch:22,yaw:-28,distance:10.5,fog:[34,78],ahead:[0,0,-1.6],ease:.55}
  if(!music.music.forced){music.set('silent');fire.musicSet=true}
  state.pos=[F.x+SEAT[0]+1.2,F.z+SEAT[1]+.8];changed();save();hud.toast('You sit by the fire. Progress saved.')
 }
 function stand(){
  if(!fire.sitting)return;fire.sitting=false;P.noDraw=P.rooted=false;P.lift=0;P.stop(.35);if(land.shot===fire.shot)land.shot=null;fire.shot=null
  if(fire.musicSet){if(music.music.forced==='silent')music.set(null);fire.musicSet=false}
 }
 fire.sitDown=sitDown;fire.stand=stand
 // Any move, dash or click gets you up.
 const up=e=>{if(!fire.sitting||e.repeat)return;if(['up','down','left','right'].some(a=>is(e.code,a)))stand();else if(is(e.code,'dash')){stand();e.stopImmediatePropagation()}}
 addEventListener('keydown',up,true)
 addEventListener('mousedown',e=>{if(fire.sitting&&!land.menu?.open&&e.target?.tagName==='CANVAS'){stand();e.stopImmediatePropagation()}},true)

 // Every frame: keep enemies out, heal, quicken the breath.
 land.systems.push((dt)=>{
  const p=P.pos,d=Math.hypot(p.x-F.x,p.z-F.z),inside=d<F.safe&&!P.dead&&!land.quiet&&!land.staged
  if(inside!==fire.inside){fire.inside=inside;if(!inside&&fire.sitting)stand()}
  P.rest=inside?(fire.sitting?BREATH_SITTING:BREATH):1
  if(fire.sitting){
   if(P.move!==sit&&!land.busy)stand()
   else if(!land.frozenClock){state.clock+=dt*(FAST_CLOCK-1)/1500;if(state.clock>=1){state.clock-=1;state.days++}}
  }
  // Enemies: none set foot inside. If you are inside, those who hunted you lose the trail and go back.
  if(!land.quiet&&!land.staged)for(const e of fight.alive){
   if(e.rank.boss||e.fixed||e.ally)continue
   const ex=e.pos.x-F.x,ez=e.pos.z-F.z,ed=Math.hypot(ex,ez)
   if(ed>F.safe+40)continue
   // Struck from inside the circle: he answers, fire or no fire.
   if(e.firedHp_!==undefined&&e.hp<e.firedHp_)e.angry_=8;e.firedHp_=e.hp;if(e.angry_>0){e.angry_-=dt;continue}
   const edge=F.safe+.6
   if(ed<edge){const k=edge/Math.max(ed,.01);e.pos.x=F.x+ex*k;e.pos.z=F.z+ez*k}
   if(!inside){e.fireT_=0;continue}
   e.alarm=0
   // A man already after you runs on to the edge of the firelight, stops, and gives it up.
   if(e.aware&&!(e.fleeing>0)&&(ed<edge+1.6||(e.fireT_=(e.fireT_||0)+dt)>9)){
    e.aware=false;e.pattern=null;e.wait=1
    // Back to where he came from, or away from the fire if he came from nowhere.
    const h=e.posts?.[0]||e.home;if(!h||Math.hypot(h.x-F.x,h.z-F.z)<F.safe+6){const k=(F.safe+24)/Math.max(ed,.01);e.home=new V(F.x+ex*k,e.pos.y,F.z+ez*k);e.posts=null}
    if(!fire.said){fire.said=true;hud.sub('','They will not come near the fire.',3)}
   }
  }
  // Health, one heart at a time, while nobody is close.
  if(inside&&P.hp<P.maxHp&&!fight.near(p,18)&&!P.dead){fire.heal+=dt*(fire.sitting?2:1);if(fire.heal>=HEAL_EVERY){fire.heal=0;P.hp=Math.min(P.maxHp,Math.floor(P.hp+1));hud.float('One health')}}else fire.heal=Math.min(fire.heal,HEAL_EVERY*.5)
 })

 // On the map: a small flame under a tree mark, always shown, so it can be found.
 fire.draw=(g,chart,t)=>{
  const [x,y]=chart.screen(F.x,F.z),k=chart.view.k/chart.fit,a=.85+.15*Math.sin(t*5.3)+.05*Math.sin(t*13)
  g.save();g.globalAlpha=.6;g.fillStyle='#000';g.beginPath();g.arc(x,y,9,0,6.283);g.fill()
  g.globalAlpha=a;g.shadowColor='#ff9a40';g.shadowBlur=12;g.fillStyle='#ffb050';g.beginPath();g.moveTo(x,y-7);g.quadraticCurveTo(x+5,y-1,x+3,y+3);g.quadraticCurveTo(x,y+5,x-3,y+3);g.quadraticCurveTo(x-5,y-1,x,y-7);g.fill()
  g.shadowBlur=0;g.fillStyle='#fff0c8';g.beginPath();g.arc(x,y+1.5,1.6,0,6.283);g.fill()
  g.strokeStyle='#e4b65c';g.lineWidth=1;g.globalAlpha=.8;g.beginPath();g.arc(x,y,9,0,6.283);g.stroke()
  if(k>1.5&&!state.found.includes(F.name)){g.globalAlpha=Math.min(1,(k-1.5)*1.5)*.9;g.font='400 11px "Game Mono",Menlo,Consolas,monospace';g.textAlign='center';g.textBaseline='middle';g.shadowColor='#000';g.shadowBlur=8;g.fillStyle='#f0c890';g.fillText(F.name,x,y-17)}
  g.restore()
 }
}
