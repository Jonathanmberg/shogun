// The country notices what you have done: talk, then posters, then hunters, then soldiers who run from you.
// Where the Shogun still holds a village, somebody who knows your face goes for the bell.
import * as THREE from 'three'
import {dress} from './people.js'
import {state,save,changed,now,has} from './state.js'
import {glyphs} from './ascii.js'
import {landAt,danger,dead} from './territories.js'
import {poster,bounty} from './poster.js'
import {thought} from './letters.js'
import {village as plan} from './villages.js'
const V=THREE.Vector3,f=()=>state.flags,pick=a=>a[Math.floor(Math.random()*a.length)],PI=Math.PI
// What you did, weighed. Nobody on screen explains this number.
export const fame=()=>{let n=state.sins*6+Math.min(10,Math.floor(state.kills/25));for(const k in f())if(f()[k]){if(k.startsWith('free:'))n+=2;else if(k.startsWith('avenged:'))n+=2;else if(k.startsWith('shrine:'))n++}return n+(f().hunters||0)}
const steps=[4,10,20,36]
export const level=()=>{if(f().shogun)return 0;const n=fame();return steps.filter(s=>n>=s).length}
const told=[null,['They are talking about you',''],['There is a price on your head',''],['They have sent samurai',''],['Soldiers have started to run','']]
const rumor=['They say a dead man walks the roads.','They say he came out of the ground with the sword in his hand.','A whole camp. One man. My cousin counted.','They say you cannot kill him twice.']
const seen=['Is that him?','Do not turn around. White robe.','That hat…','He is on the board.']
const HUNTER={robe:'#4f4740',body:'#211d1a',accent:'#7a5a34',hat:'#2c2824',rim:'#b98a4a',steel:'#d7dde0',trail:'#ffb27a',lite:true,set:'Hunter'}
export function hunted(land){
 const {fight,hud,player:P,effects:fx,map,world}=land
 land.fame=fame;land.level=level
 const village=s=>s&&['village','port'].includes(s.icon),held=n=>!f()['free:'+n]
 // ---------------- hiding your face ----------------
 land.hide=on=>{
  if(on&&(fight.near(P.pos,12)||P.load)){hud.toast('Not now.',true);return}
  P.hooded=on;if(on){P.draw(false);P.calmFor=9}hud.sub('',on?'You pull the hat down.':'',on?1.6:.01);changed()
 }
 // ---------------- what stands in every village ----------------
 land.onEnter=(c,def)=>{
  const s=map.site(def.id);if(!village(s))return
  const n=def.id,a=2.1+(s.x%7)*.4,R=plan(n,map);if(!f().shogun){
   // A wanted sheet nailed to a wooden post: small, a faint warm glow, too small to read from the road. E shows it whole (Jonathan 2026-12-21).
   // A planned village has its post at anchors.poster, the sheet turned to the nearest street; the others find clear ground.
   const b=R?R.anchors.poster&&facing(c,R,...R.anchors.poster):c.spot(1,1,a,8.5,undefined)
   if(b){const h=world.height(b.x,b.z),g=new THREE.Group();g.position.set(b.x,h,b.z);g.rotation.y=b.a
    c.b.post(0,0,2.3,.09,'#4a3a30');c.b.round(0,0,.13)
    const m=new THREE.Mesh(new THREE.PlaneGeometry(.26,.36),new THREE.MeshBasicMaterial({map:texture(),color:new THREE.Color(1.18,1.1,.92),toneMapped:false}));m.position.set(0,1.5,.095)
    const glow=new THREE.Mesh(new THREE.PlaneGeometry(.44,.56),new THREE.MeshBasicMaterial({color:'#e8cf98',transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));glow.position.set(0,1.5,.092)
    for(const [nx,ny] of [[-.11,.16],[.11,.16],[-.11,-.16],[.11,-.16]]){const nail=new THREE.Mesh(new THREE.SphereGeometry(.012,5,4),new THREE.MeshBasicMaterial({color:'#1a1714'}));nail.position.set(nx,1.5+ny,.1);g.add(nail)}
    g.add(glow,m);c.b.group.add(g);c.paper=m;const show=()=>{const on=!f()['torn:'+n];m.visible=glow.visible=on};show()
    c.use({x:b.door[0],z:b.door[1],r:1.8,label:()=>'Read the poster',when:()=>!f()['torn:'+n],act:async t=>{await t.inspect(poster(),bounty(fame())+' ryō');thought('poster');if(await t.ask('','',['Leave it','Tear it down'])===1){f()['torn:'+n]=true;show();fx.burst(new V(b.x,h+1.5,b.z),{count:14,color:'#d9c08a',speed:2,life:.8})}}})}
  }
  if(level()<2||!held(n))return
  // The bell, and whoever has been told to ring it.
  // A planned village: the bell at anchors.bell, rung from bell.door, the runner waiting at anchors.runner (Kurohama's bell is built by places.js).
  let q,run
  if(R){const B=R.anchors.bell;if(!B)return;if(!c.bellBuilt){c.b.frame(B.at[0],B.at[1],B.a).bell(3)}q={door:B.door};run=R.anchors.runner||[(c.X+B.door[0])/2,(c.Z+B.door[1])/2]}
  else{q=c.spot(3.4,2.4,a+2.6,12.5);if(!q)return;c.b.bell(3);run=[c.X+(c.X-q.door[0])*.6,c.Z+(c.Z-q.door[1])*.6]}
  c.bell=new V(q.door[0],0,q.door[1])
  const w=c.person({name:'the bell runner',look:dress('man',(s.x|0)%5),x:run[0],z:run[1],brave:true,work:'Idle_FoldArms_Loop',verb:'Talk to',talk:async(t,p)=>t.say(p.name,P.hooded?'Cold road.':'…'),when:()=>!c.running})
  c.watcher=w;c.stare=0
  c.grab=c.use({r:2.6,urgent:true,label:()=>'Stop the runner',when:()=>c.running&&w.dead===undefined,act:async t=>{
   w.follow_=null;w.talking=true;const pay=10+5*level(),k=await t.ask('the bell runner','They burn us if I do not.',['Let go of him','Pay '+pay+' coins','Show him the sword']);w.talking=false
   if(k===1&&state.coins>=pay){state.coins-=pay;f()['quiet:'+n]=now()+2;done();w.follow_=w.home.clone();return}
   if(k===1)await t.say('the bell runner','That is not enough to die for.')
   if(k===2){P.draw(true);P.calmFor=0;if(level()>=3||Math.random()<.5){f()['quiet:'+n]=now()+1;done();await t.say('the bell runner','I never saw you.');w.follow_=new V(c.X-20,0,c.Z+24);return}await t.say('the bell runner','Then do it.')}
   w.follow_=c.bell.clone()
  }})
  const done=()=>{c.running=false;c.ran=0;c.stare=0;hud.goal(null)}
  const ring=()=>{
   done();c.rung=true;f()['quiet:'+n]=now()+.5;w.play?.(land.moves.act);fight.shake=.12;hud.sin('The bell','')
   for(let i=0;i<3;i++)land.timers.push({t:.1+i*.8,r:()=>{const at=c.bell.clone();at.y=world.height(at.x,at.z)+1.5;fx.ring(at,'#e8c878',10+i*3,1)}})
   for(const e of fight.alive)if(!e.aware&&e.pos.distanceTo(P.pos)<45)e.aware=true
   land.timers.push({t:3.2,r:()=>{if(!land.live.has(n)||P.dead)return;const hard=danger(c.X,c.Z),pool=hard>.6?['Captain','Duelist','Spearman','Heavy']:['Duelist','Recruit','Spearman'];for(let i=0;i<3+(hard>.6);i++){const a=1+i*.35,p=c.free(c.X+Math.sin(a)*20,c.Z+Math.cos(a)*20),e=fight.spawn(pool[i],p.x,p.z,{aware:true,group:'bell '+n});e.wait=1+i*.6}}})
  }
  c.tick(dt=>{
   if(land.quiet||P.dead||c.rung||!held(n)||f()['quiet:'+n]>now())return
   if(c.running){c.grab.x=w.pos.x;c.grab.z=w.pos.z;if(!w.talking)c.ran=(c.ran||0)+dt;hud.goal(w.pos,'');if(!w.talking&&(Math.hypot(w.pos.x-c.bell.x,w.pos.z-c.bell.z)<1.9||c.ran>22))ring();else if(!w.follow_&&!w.talking)w.follow_=c.bell.clone();if(w.pos.distanceTo(P.pos)>60)done();return}
   const near=w.pos.distanceTo(P.pos)<(P.hooded?2.6:10)&&!land.busy
   c.stare=Math.max(0,Math.min(1,c.stare+(near?dt/(level()>2?8:12):-dt*.15)))
   if(c.stare>.35&&!c.spoke){c.spoke=true;hud.sub('',pick(seen),3)}
   if(c.stare>=1){c.running=true;w.follow_=c.bell.clone();hud.sub('','Somebody runs for the bell.',3)}
  })
  const leave=c.onLeave;c.onLeave=()=>{leave?.();if(c.running)done()}
 }
 // The poster post at a planned spot: its sheet faces the nearest street, read from 1.1 m in front of it.
 const facing=(c,R,x,z)=>{let best=null,d0=1e9;for(const st of R.streets)for(let i=1;i<st.pts.length;i++){const p=st.pts[i-1],e=st.pts[i],dx=e[0]-p[0],dz=e[1]-p[1],t=Math.max(0,Math.min(1,((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz||1))),q=[p[0]+dx*t,p[1]+dz*t],d=Math.hypot(q[0]-x,q[1]-z);if(d<d0){d0=d;best=q}}
  const to=best&&d0>.3?best:R.anchors.well||[c.X,c.Z],a=Math.atan2(to[0]-x,to[1]-z);c.b.frame(x,z,a);return {x,z,a,door:[x+Math.sin(a)*1.1,z+Math.cos(a)*1.1]}}
 let sheet=null;const texture=()=>sheet||(sheet=Object.assign(new THREE.CanvasTexture(poster(.5)),{colorSpace:THREE.SRGBColorSpace}))
 // ---------------- talk ----------------
 const talk=land.townsfolk;land.townsfolk=(id,name)=>{const say=talk(id,name);return async(t,q)=>{if(level()&&!held(name)&&Math.random()<.35){let s=pick(rumor);for(let i=0;i<6&&s===q.said;i++)s=pick(rumor);if(s!==q.said){q.said=s;return t.say(q.name,s)}}return say(t,q)}}
 // ---------------- soldiers who run ----------------
 land.onAlert=e=>{if(level()<4||!has('Cold Stare')||e.rank.boss||e.rank.ghost||e.rival)return;for(const o of fight.alive)if(o.group===e.group&&['Recruit','Spearman','Knife Thrower'].includes(o.rank.name)&&!o.brave_){o.brave_=true;if(Math.random()<.45){o.fleeing=30;if(!land.ranT||now()-land.ranT>.004){land.ranT=now();hud.sub('A soldier','It is him.',2.4)}}}}
 // ---------------- hunters ----------------
 let wait=150,still=0
 const hunt=()=>{
  const n=level()>3?4:3,id='hunters'+Math.floor(now()*1e5),free=b=>{const x=P.pos.x+Math.sin(b)*17,z=P.pos.z+Math.cos(b)*17;return world.open(x,z)&&!world.hidden({x,z},P.pos)}
  // From the side where most of them have open ground to you: nobody starts behind a wall.
  let a=0,most=-1;for(let t=0;t<12&&most<n;t++){const q=Math.random()*6.283;let k=0;for(let i=0;i<n;i++)if(free(q+i*.22))k++;if(k>most){most=k;a=q}}
  for(let i=0;i<n;i++){const b=a+i*.22,x=P.pos.x+Math.sin(b)*17,z=P.pos.z+Math.cos(b)*17;if(!world.open(x,z))continue;const e=fight.spawn(i===1?'Hunter Knives':'Hunter',x,z,{aware:true,group:id});e.wait=1.5+i*.7;e.fadeIn=.8;e.onFall=()=>{if(!fight.alive.some(o=>o!==e&&o.group===id)){f().hunters=Math.min(6,(f().hunters||0)+1);state.coins+=25;hud.float('+25 coins')}}}
  hud.sub('Samurai',pick(['White robe. Straw hat. That is the one.','Keep the head whole.','Nobody told us he was alone.']),3)
 }
 land.hunt=hunt
 land.systems.push(dt=>{
  if(P.hooded){P.hat.rotation.x+=(.42-P.hat.rotation.x)*Math.min(1,dt*8);if(P.drawn||P.dashing>0||P.move)land.hide(false)}else if(P.hat.rotation.x>.001&&!P.dead)P.hat.rotation.x*=1-Math.min(1,dt*8)
  if(land.quiet||land.apart||land.busy||P.dead)return
  const l=level();still=fight.near(P.pos,20)?0:still+dt;if(l>(f().heard||0)&&still>1.2&&!hud.foe&&!land.bounty?.duel&&!land.staged&&!land.shot&&!hud.titleBusy()){f().heard=l;const [a,b]=told[l];hud.sin(a,b);sheet?.dispose();sheet=null;save()}
  if(l<3||fight.alive.length)return
  wait-=dt;if(wait>0)return
  if(map.where(P.pos.x,P.pos.z)||P.hooded||P.pos.y<.4){wait=20;return}
  wait=(l>3?170:240)+Math.random()*80;hunt()
 })
}
