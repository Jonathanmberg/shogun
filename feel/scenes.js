// One scene in every land that only its commander could have made. No one explains them.
import * as THREE from 'three'
import {Builder} from './structures.js'
import {seat} from './routines.js'
import {is as keyIs} from './keys.js'
import {dress} from './people.js'
import {move} from './fighter.js'
import {look as mine} from './player.js'
import {glyphs} from './ascii.js'
import {glowMat} from './arenas/props.js'
import {sins,rankOf} from './sins.js'
import {state,save,note,give,befriend,changed} from './state.js'
import {scenes} from './territories.js'
const V=THREE.Vector3,PI=Math.PI,rnd=(a,b)=>a+(b-a)*Math.random(),wait=t=>new Promise(r=>waits.push({t,r})),waits=[]
// Runs f every step until it says stop, however fast the screen is drawn.
const until=f=>new Promise(r=>waits.push({t:1e9,r,f}))
const sitting=move([[900,'Sitting_Idle_Loop',0,900]],{loop:true,grip:0,stay:true,fade:.4}),eating=move([[900,'Consume',0,900]],{loop:true,grip:0,stay:true,fade:.4}),lying=move([[900,'Death01',2.38,2.39]],{stay:true,grip:0,fade:0}),raise=move([[1.1,'Sword_Regular_C',.1,.3],[.12,'Sword_Regular_C',.3,.62],[.6,'Sword_Regular_C',.62,.9]],{fade:.2}),draw_=move([[.12,'Sword_Regular_A',.1,.4],[.4,'Sword_Regular_A',.4,.8]],{fade:.03})
const dark=c=>glyphs(new THREE.MeshBasicMaterial({color:c,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),{cell:[.16,.26],gap:.25,vertex:'vSheet=vec2(position.x,-position.z);'})
export function commanders(land){
 const {fight,player:P,effects:fx,hud,world,map}=land,F=()=>state.flags,H=(x,z)=>world.height(x,z),far=c=>Math.hypot(P.pos.x-c.X,P.pos.z-c.Z)
 const at=(x,z,y=.1)=>new V(x,H(x,z)+y,z),chest=p=>p.pos.clone().setY(p.pos.y+1.1)
 land.systems.push(dt=>{for(let i=waits.length;i--;){const w=waits[i];if(w.f?w.f(dt):(w.t-=dt)<=0)waits.splice(i,1)[0].r()}})
 const scene=(id,build)=>{const w=scenes.find(s=>s.land===id),s=map.site(w.name);land.add(w.name,s.x,s.y,s.r,c=>{c.key='scene:'+id;c.done=()=>!!F()[c.key];c.name_=w.name;build(c)})}
 const won=(c,text,points,coins)=>{if(c.done())return;F()[c.key]=true;state.coins+=coins;hud.float('+'+coins+' coins');note(c.name_,text);land.point(c.name_+'.',points);changed();save()}
 const body=(c,x,z,kind,i,yaw=i*1.7,look)=>{const p=c.person({name:'',look:look||dress(kind,i),dx:x-c.X,dz:z-c.Z,yaw,brave:true});p.bound=true;p.dead=9;p.play(lying);return p}
 // Anything the scene put into the fight leaves with it.
 const foe=(c,kind,x,z,o={})=>{const e=fight.spawn(kind,x,z,{aware:false,group:c.key,...o});(c.men||=[]).push(e);return e}
 const gone=c=>{for(const e of c.men||[])if(fight.enemies.includes(e)){e.remove();fight.enemies.splice(fight.enemies.indexOf(e),1)}c.men=[]}
 const listen=(c,type,f)=>{const g=e=>{if(!land.staged)f(e)};addEventListener(type,g,true);const off=()=>removeEventListener(type,g,true);(c.offs||=[]).push(off);return off}
 const still=e=>{e.patrol=function(dt){if(this.move)this.tick(dt);else this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},this.facing,.2)}}

 // ================= Sōen · twice a day =================
 scene('shore',c=>{
  const tide=world.u.tide,G=H(c.X,c.Z),top=G+1.15,high=c.free(c.X+8,c.Z-22),spots=[[0,0],[-6,3],[6,4],[-3,-6],[5,-5],[0,8]]
  for(const [x,z] of spots){c.at(x,z).post(0,-.4,2.4,.1,'#3f3a33');c.b.round(0,-.4,.14)}for(let i=0;i<10;i++){const a=i*.63;c.at(Math.cos(a)*11,Math.sin(a)*11).post(0,-.4,1.5+.5*(i%3),.08,'#4d4a40')}
  if(c.done()){spots.forEach(([x,z],i)=>{if(!(F().cells||[]).includes(i))body(c,c.X+x+.4,c.Z+z+.3,'man',i)});return}
  let t=-1,saved=[],down=0,risen=0;const held=spots.map(([x,z],i)=>{const p=c.person({name:'a prisoner',look:dress(['man','woman','old'][i%3],i,{robe:'#6d6a60'}),dx:x+.35,dz:z+.35,yaw:i,work:'Fixing_Kneeling',bound:true,brave:true});p.i=i
   c.use({x:p.pos.x,z:p.pos.z,r:1.8,urgent:true,label:()=>'Cut the rope',when:()=>p.bound&&p.dead===undefined&&!c.over,act:()=>{p.bound=false;p.stop(.3);p.set('Idle_Loop');p.home.set(high.x,H(high.x,high.z),high.z);p.follow_=p.home.clone().add(new V((i%3)*1.1-1.1,0,(i>>1)*.9));saved.push(i);fx.burst(chest(p),{count:10,color:'#c9b990',speed:2,life:.4})}});return p})
  c.start=()=>{t=0;hud.sub('a prisoner','It is coming back.',2.6)}
  c.tick(dt=>{
   if(t<0){if(far(c)<15&&!land.busy)c.start();return}
   if(!c.over){t+=dt;const k=Math.min(1,t/52);tide.value=top*k;hud.timer('The tide',1-k)
    if(risen<3&&t>[10,24,38][risen]){risen++;for(let i=0;i<2;i++){const a=rnd(0,6.283),x=c.X+Math.cos(a)*9,z=c.Z+Math.sin(a)*9,e=foe(c,'Drowned',x,z,{aware:true});e.emerge?.();fx.burst(at(x,z,.3),{count:34,color:'#bfe6f2',speed:3,up:3,life:.7})}}
    for(const p of held)if(p.bound&&p.dead===undefined&&tide.value>H(p.pos.x,p.pos.z)+.95){p.dead=0;p.play(lying);for(let i=0;i<4;i++)world.ripple(p.pos.x+rnd(-.5,.5),p.pos.z+rnd(-.5,.5));fx.burst(chest(p),{count:20,color:'#dff4ff',speed:1,up:1.4,life:1})}
    if(k>=1||held.every(p=>!p.bound||p.dead!==undefined)){c.over=true;hud.timer(null);down=tide.value;F().cells=saved;const n=saved.length;if(P.dead)return;land.after(2.4,async q=>{await q.say('',n===6?'Six ropes. Nobody on them.':n?n+' of six. The water takes the others out and brings them back.':'The water goes out again. They are still there.')});won(c,n+' of six came up from the low cells. The sea does Sōen’s work twice a day.',n>4?3:n>1?2:1,12*n);if(n>2)befriend('Isohama',1)}
   }else if(down>0){down=Math.max(0,down-dt*.09);tide.value=down}
  })
  c.onLeave=()=>{tide.value=0;hud.timer(null);gone(c)}
 })

 // ================= Ayame · stand still =================
 scene('snow',c=>{
  const night=()=>world.night>.55,L=15,lamps=[[-9,12,.5,-.3],[9,-1,.56,.4],[-9,-14,.62,1]].map(([x,z,w,p],i)=>{c.at(x,z).tower(4.6);return {x:c.X+x,z:c.Z+z,side:Math.sign(-x),w,p,i,on:true,hold:0}})
  for(const [x,z] of [[0,17],[-3,10],[4,7],[-1,1],[4,-3],[-3,-5],[1,-11],[-4,-14],[3,-18]]){c.at(x,z,x*.4).add(new THREE.DodecahedronGeometry(1.25).scale(1,1,.95),'#7a7d82',0,.45,0);c.b.round(0,0,1.05)}
  for(let i=0;i<7;i++){const p=c.person({name:'',look:dress(['man','woman','child','old'][i%4],i,{robe:'#8d989f',body:'#6a757c'}),dx:-4.5+i*1.5,dz:-25.4+.5*(i%2),yaw:0,brave:true});p.bound=true;p.fx.gone.value=.12;if(i%2)p.carry=1}
  if(c.done())return
  for(const l of lamps){const g=new THREE.CircleGeometry(L,18,-.115,.23).rotateX(-PI/2),q=g.attributes.position;{const n=q.count,C=new Float32Array(n*3),c0=new THREE.Color('#ffdca0');for(let i=0;i<n;i++){const k=i===0?1:.55;C[i*3]=c0.r*k;C[i*3+1]=c0.g*k;C[i*3+2]=c0.b*k}g.setAttribute('color',new THREE.BufferAttribute(C,3))}
   // The beam on the snow is letters that light by chance (glowMat), strongest at the lamp, not a flat solid wedge.
   l.m=new THREE.Mesh(g,glowMat);l.m.renderOrder=3;l.base=q.array.slice();l.m.frustumCulled=false;l.m.visible=false;c.b.group.add(l.m)
   l.eye=new THREE.Mesh(new THREE.SphereGeometry(.3,10,8),new THREE.MeshBasicMaterial({color:'#ffdca0'}));l.eye.position.set(l.x,H(l.x,l.z)+5.4,l.z);c.b.group.add(l.eye)
   c.use({x:l.x+l.side*2.1,z:l.z,r:1.9,urgent:true,label:()=>'Cut the lamp rope',when:()=>l.on&&night()&&!c.done(),act:()=>{l.on=false;l.m.visible=l.eye.visible=false;fx.burst(new V(l.x,H(l.x,l.z)+4,l.z),{count:50,color:'#ffcf8a',speed:3,life:.9})}})}
  c.use({dx:0,dz:22.5,r:2.4,label:()=>'Wait for the dark',when:()=>!night(),act:async t=>{await t.fade(1);if(state.clock>.9)state.days++;state.clock=.93;world.day=.93;world.daylight(1);save();await t.fade(0)}})
  let a=0,end=false;c.lamps=lamps;c.sees=(l,wide=.115)=>{const x=P.pos.x-l.x,z=P.pos.z-l.z,d=Math.hypot(x,z),o=Math.atan2(Math.sin(Math.atan2(-z,x)-l.a),Math.cos(Math.atan2(-z,x)-l.a));return d>1.6&&d<L&&Math.abs(o)<wide&&!world.hidden({x:l.x+l.side*1.7,z:l.z},P.pos)}
  c.tick(dt=>{
   const dark=night();a+=dt;for(const l of lamps){l.eye.visible=l.on&&dark;l.m.visible=l.on&&dark;if(!l.on||!dark)continue
    const mid=l.side>0?0:PI;if(l.hold>0){l.hold-=dt;const to=Math.atan2(-(P.pos.z-l.z),P.pos.x-l.x);l.a+=Math.atan2(Math.sin(to-l.a),Math.cos(to-l.a))*Math.min(1,dt*3)}else l.a=mid+Math.sin(a*l.w+l.p*3)*.95
    {const red=l.hold>0;if(l.red_!==red){l.red_=red;const C=l.m.geometry.attributes.color,c0=new THREE.Color(red?'#ff7a5a':'#ffdca0');for(let i=0;i<C.count;i++){const k=i===0?1:.55;C.setXYZ(i,c0.r*k,c0.g*k,c0.b*k)}C.needsUpdate=true}}
    // The beam lies on the snow, so it has to follow the ground.
    const q=l.m.geometry.attributes.position,C=Math.cos(l.a),S=Math.sin(l.a);for(let i=0;i<q.count;i++){const x=l.base[i*3],z=l.base[i*3+2],X=l.x+x*C+z*S,Z=l.z-x*S+z*C;q.setXYZ(i,X,H(X,Z)+.22,Z)}q.needsUpdate=true
    if(!c.done()&&!P.dead&&c.sees(l)){l.seen=(l.seen||0)+dt;if(l.seen>.32&&!(l.hold>0)&&!(l.rest>a)){c.spotted=(c.spotted||0)+1;l.hold=2;l.rest=a+5;l.shots=2;l.next=.55;fx.ring(at(P.pos.x,P.pos.z),'#ff7a5a',2.4,.4);hud.pain()}}else l.seen=0
    if(l.hold>0&&l.shots&&(l.next-=dt)<=0){l.shots--;l.next=.5;if(!world.hidden({x:l.x+l.side*1.7,z:l.z},P.pos))fight.shoot(new V(l.x+l.side*.6,H(l.x,l.z)+4.6,l.z),P)}}
   if(!end&&!c.done()&&P.pos.z<c.Z-21.5&&Math.abs(P.pos.x-c.X)<12&&!P.dead&&(dark||lamps.every(l=>!l.on))){end=true;for(const l of lamps)l.hold=0;land.after(.8,async t=>{await t.say('','They did what she told them. They stood still.')});won(c,'Seven people at the end of the lamp road, frozen on their feet. Ayame told them the light would pass.',3,50);for(const l of lamps)l.on=false}
  })
 })
}
