// Buried alive (plan/story-2.md): before Envy. A man in your hat burned a village, and its people put you in the ground for it.
// You break out of the box, you dig yourself up, and you hunt the man who wears your hat and carries your sword with nothing in your hands.
import * as THREE from 'three'
import {glyphs} from './ascii.js'
import {dress} from './people.js'
import {melt} from './lone.js'
import {rnd,clamp,smooth,pick,charred,lantern} from './talekit.js'
import {chief} from './chief.js'
import * as sfx from './sfx.js'
import * as music from './music.js'
import {name as keyName} from './keys.js'
const V=THREE.Vector3,PI=Math.PI,X=1328,Z=243
export const BURIED={
 deep:3.6,       // meters from the grass to the floor of the box
 air:52,         // seconds of breath
 hits:6,         // blows until the lid gives
 lead:[1.5,1.3,1.2,1.05,1,.95],  // seconds each ring takes to close
 miss:5,         // seconds of breath a bad blow costs
 stroke:.17}     // meters with every stroke of the hands
const GRAVE=[X+1,Z+9]
// Where he runs: first out into the wood, then round, then home.
const LAIR=[X-54,Z-30],SECOND=[X-24,Z-15],HOME=[X-6.5,Z+7.5]
const plain=(o={})=>glyphs(new THREE.MeshStandardMaterial({color:o.color||'#5a4636',roughness:1,emissive:o.glow||'#000000'}),{cell:o.cell||[.04,.065],space:'rest',gap:o.gap??.12,...o})
const D=BURIED.deep
const EARTH=`uniform float top_,open_,heat_;uniform float side_;
 float box_(vec2 p){vec2 q=abs(p-vec2(0.,${(-D+.43).toFixed(3)}))-vec2(1.26,.43);return length(max(q,0.))+min(max(q.x,q.y),0.);}
 float tube_(vec2 p){float w=.4+.05*sin(p.y*5.+1.)+.045*sin(p.y*12.3+p.x*3.);p.x-=side_+.05*sin(p.y*2.3);p.y-=clamp(p.y,${(-D+.4).toFixed(3)},max(${(-D+.4).toFixed(3)},top_));return length(p)-w;}`

export const buried=land=>{
 const {player:P,fight,effects:fx,world,hud}=land,H=(x,z)=>world.height(x,z),K=()=>land.knees.kit,place=()=>land.live.get('The Other Hat')
 const mine=o=>({...P.look_,...o}),bare=on=>P.bare(on)

 // ================= the village =================
 const build=c=>{
  const b=c.b
  for(const [i,[x,z,a,w,d]] of [[-13,-8,.7,6.4,4.6],[-3,-17,.05,7,5],[11,-13,-.5,6,4.6],[16,3,-1.5,6.6,4.8],[-17,7,1.6,6,4.6]].entries()){c.at(x,z,a);charred(b,w,d,i,!c.after)}
  c.at(3.4,-4.4).well();c.at(-7.6,-1.4,.9).cart();c.at(8.4,5.2,.3).crates(2);c.at(-9.2,-14.6,.4).jars(3);c.at(21,-6,.5).logs?.(3)
  // The dead they had to put in the ground tonight, and the last hole.
  for(const [i,[x,z]] of [[-9.6,9.4],[-8.2,9.6],[-6.6,9.3],[-5,9.7],[-9,12],[-7.4,12.3],[-5.6,12]].entries()){c.at(x,z,.06*Math.sin(i*5));b.add(new THREE.SphereGeometry(.62,12,6,0,6.283,0,1.57).scale(.8,.34,1.5),'#4a3d31',0,-.02,.7);b.grave(.6+.22*((i*3)%4)/3,'#6a675f',.05*Math.sin(i*3))}
  c.at(GRAVE[0]-X,GRAVE[1]-Z,.08);c.mound=b
  const m=new THREE.Mesh(new THREE.SphereGeometry(1,26,10,0,6.283,0,1.57).scale(1.55,.4,.86),plain({color:'#54443a',gap:.1}));m.position.set(GRAVE[0],H(...GRAVE)-.05,GRAVE[1]);m.receiveShadow=true;b.group.add(m);m.visible=!!c.after||c.part>1;c.heap=m
  if(c.after)for(let i=0;i<6;i++){const a=i*1.05,q=hat();q.position.set(GRAVE[0]+Math.cos(a)*1.05,H(...GRAVE)+.12+.1*Math.sin(i*2),GRAVE[1]+Math.sin(a)*.6);q.rotation.set(.3*Math.sin(i*3),i,.3*Math.cos(i*2));b.group.add(q)}
  c.fires=[[-12.4,-7.6],[-4.6,-16.4],[10.6,-12.4],[15.4,2.4],[-16.6,7.8]].map(([x,z])=>new V(X+x,H(X+x,Z+z)+.35,Z+z))
  c.tick(dt=>{for(const [i,f] of c.fires.entries()){if(!c.after&&Math.random()<dt*20)fx.flame(f,dt,{color:'#ff7a34',core:'#ffd9a0',size:i%2?.4:.55,rate:8});if(Math.random()<dt*(c.after?.8:2.4))fx.puff(f.clone().setY(f.y+1.4+rnd(0,1.4)),'#5a5a58',.9,1)}})
 }
 const hat=()=>{const g=new THREE.Group(),m=plain({color:P.look_?.hat||'#aeb3ae',cell:[.03,.045],gap:.3});g.add(new THREE.Mesh(new THREE.ConeGeometry(.36,.17,26,1,true).translate(0,.085,0),m));g.add(new THREE.Mesh(new THREE.TorusGeometry(.36,.012,5,30).rotateX(PI/2),new THREE.MeshBasicMaterial({color:'#e6e4d6'})));return g}

 // ================= a cut through the earth =================
 // High above the village, where nothing else is: the ground from the side, the box in it, and you.
 const cutaway=s=>{
  const cx=X,cz=Z,y0=H(X,Z)+32,at=(x,y,z=0)=>new V(cx+x,y0+y,cz+z),u={top_:{value:-D},open_:{value:0},heat_:{value:0},side_:{value:0}},out=[],G=new THREE.Group();G.position.set(cx,y0,cz);s.add(G)
  const mesh=(g,m,x=0,y=0,z=0)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);G.add(q);return q}
  mesh(new THREE.PlaneGeometry(90,60),new THREE.MeshBasicMaterial({color:'#050608',fog:false}),0,0,-9)
  const soil=(o,shade)=>glyphs(new THREE.MeshBasicMaterial({color:'#ffffff'}),{cell:[.05,.082],space:'rest',gap:.05,uniforms:u,fragmentHead:EARTH,fragment:`{vec2 p_=vRest.xy;float d_=min(box_(p_),open_>0.?tube_(p_):9.);${o}
   float s_=hash(floor(p_*vec2(2.1,3.4)+11.)),y_=-p_.y;vec3 e_=mix(vec3(.23,.165,.11),vec3(.1,.075,.058),smoothstep(.1,4.6,y_));e_*=.82+.3*sin(p_.y*7.+1.1*sin(p_.x*.9)+.4*sin(p_.x*2.7));
   if(s_>.95)e_=vec3(.2,.2,.19);if(y_<.16+.05*sin(p_.x*9.))e_=vec3(.16,.2,.13);e_*=${shade};e_+=vec3(.16,.1,.05)*smoothstep(.12,.0,d_);if(hash(id+5.)<.82*smoothstep(.5,5.5,d_))e_*=0.;outgoingLight=e_;}`})
  mesh(new THREE.PlaneGeometry(46,12).translate(0,-6,0),soil('if(d_<0.)discard;','mix(.35,1.35,exp(-max(d_,0.)*.55))'))
  mesh(new THREE.PlaneGeometry(46,12).translate(0,-6,0),soil('','.3'),0,0,-1)
  mesh(new THREE.PlaneGeometry(46,3).rotateX(-PI/2).translate(0,0,-1.5),plain({color:'#4b5146',gap:.08}))
  // The box: a floor, two ends, and a lid in short lengths, so that it can give way where you hit it.
  const wood=plain({color:'#8a6a48',cell:[.035,.055],gap:.3,glow:'#1a120a'}),B=(w,h,d,x,y,z=-.45)=>mesh(new THREE.BoxGeometry(w,h,d),wood,x,y,z)
  B(2.52,.06,.86,0,-D+.03);B(.06,.8,.86,-1.23,-D+.43);B(.06,.8,.86,1.23,-D+.43)
  const lid=[];for(let i=0;i<10;i++){const q=B(.245,.055,.86,-1.12+i*.249,-D+.83);q.k=0;q.i=i;q.y0=q.position.y;lid.push(q)}
  // The people who did it, with their lamps.
  const deck={x:cx,z:cz-2.35,hx:23,hz:1.2,a:0,y:y0,owner:'grave'};world.deck(deck);s.off(()=>world.release('grave'))
  const folk=[[-2.6,-1.6,'old'],[-1.2,-2.2,'woman'],[.5,-1.7,'man'],[1.9,-2.3,'man'],[3.4,-1.8,'woman']].map(([x,z,k],i)=>{const q=s.person({x:cx+x,z:cz+z,yaw:-x*.24,look:{...dress(k,i*3+1),size:k==='old'?.95:1},work:i%2?'Idle_Lantern_Loop':'Farm_Harvest'});q.always=true;q.brave=true;q.bound=false;q.pos.y=y0;if(i%2)lantern(s,q);return q})
  const me=s.person({x:cx+.06,z:cz-.45,yaw:PI/2,look:mine({unarmed:true,weapon:'none'})});me.always=true;me.floor=y0-D+.07;me.pos.y=me.floor;me.settle=()=>{for(const c of me.cloths)c.floor=me.floor+.02};me.update=function(dt,p,time,wind){this.yaw=this.goal=this.headYaw=me.turn_;this.tick(dt);this.pos.y=me.floor;this.animate(dt,wind.clone().multiplyScalar(0),time)};me.turn_=PI/2
  s.tick(dt=>{for(const q of lid)if(q.v!==undefined){q.v-=9*dt;q.position.y+=q.v*dt;q.rotation.z+=q.w*dt;if(q.position.y<-D+.1){q.position.y=-D+.1;q.v=undefined}}})
  const spill=(x,y,n=20,o={})=>fx.burst(at(x,y,-.35),{count:n,color:'#7a5c3e',speed:.9,up:-.2,fall:5,size:.07,life:.8,spread:.3,...o})
  return {at,u,lid,folk,me,spill,y0,G}}
 // Lying on your back in it. The hands wait on your chest.
 const LIE={held:1,tip:-1.5,go:-.02,lean:-.05,bow:.12,fl:[.13,.1,.8],fr:[-.13,.1,.78],hl:[.15,.36,-.4],hr:[-.15,.36,-.4],wl:1,wr:1,el:[.9,.2,.1],er:[-.9,.2,.1],kn:[.12,.6,.4],br:1.4}

 // ================= 1 · the box =================
 const box=async s=>{
  await s.enter(X+3,Z+30,PI)
  const start=s.again;if(!start){
   s.tell('Go into the village','Something is burning.')
   const crowd=[[-4,-3,'woman'],[-1.6,-5.4,'man'],[2.2,-6.2,'old'],[5.4,-1.6,'man'],[-6.4,1.6,'man'],[6.2,2.4,'woman'],[.6,-8.2,'woman'],[-3.6,4.4,'old']].map(([x,z,k],i)=>{const q=s.person({name:k==='woman'?'a woman':k==='old'?'an old man':'a man',x:X+x,z:Z+z,yaw:rnd(0,6.28),look:dress(k,i*2+1),work:['Fixing_Kneeling','Farm_Harvest','Idle_Lantern_Loop'][i%3]});if(i%3===2)lantern(s,q);return q})
   await s.until(()=>s.near(X,Z,15))
   for(const q of crowd)land.timers.push({t:rnd(0,.7),r:()=>{if(!s.open)return;if(q.work!=='Idle_Lantern_Loop')q.set('Idle_Loop');const u=q.update.bind(q);q.update=(dt,...a)=>{q.face0=Math.atan2(P.pos.x-q.pos.x,P.pos.z-q.pos.z);u(dt,...a)}}})
   s.tell('');await s.say('hat_1');await s.until(()=>s.near(X,Z,10.5))
   s.hold(true);P.draw(false);const you=P.pos.clone(),a=Math.atan2(X-you.x,Z-you.z);P.goal=a
   crowd.forEach((q,i)=>{const w=-1.15+i*.33,r=3.1+.5*(i%2);q.follow_=new V(you.x+Math.sin(a+w)*r,0,you.z+Math.cos(a+w)*r)})
   s.shot({pitch:9,yaw:(a+PI)*180/PI+24,distance:7.4,at:new V(you.x+Math.sin(a)*1.3,you.y+.1,you.z+Math.cos(a)*1.3),ahead:0,fog:[18,50],ease:1.6});await s.wait(1.4)
   await s.say('buried_1');await s.say('buried_2')
   // The one behind you.
   const w=s.person({x:you.x-Math.sin(a)*3.4+Math.cos(a)*.5,z:you.z-Math.cos(a)*3.4-Math.sin(a)*.5,yaw:a,look:dress('man',7)});w.follow_=new V(you.x-Math.sin(a)*.95,0,you.z-Math.cos(a)*.95);await s.wait(1.7);w.goal=a;K().act(w,[{t:.22,held:1,down:.04,lean:-.12,hl:[.12,1.95,-.05],hr:[-.12,1.95,-.05],wl:1,wr:1,turn:-.15},{t:.36,hard:true,lean:.5,down:.2,hl:[.05,1.25,.6],hr:[-.05,1.25,.6]},{t:.9,lean:.2,wl:0,wr:0}]);await s.wait(.34)
   sfx.play('thump',{volume:1.3,rate:.7});sfx.play('punch',{volume:1});fight.shake=.3;hud.dark(true);await s.wait(.5);sfx.play('body_fall',{volume:.8});for(const q of [...crowd,w])s.gone(q);if(place()?.heap)place().heap.visible=true}
  else hud.dark(true)
  s.tell('');P.hide(true);s.hold(true);document.body.classList.add('afar');s.off(()=>{document.body.classList.remove('afar')});s.shot(null);music.set('silent');s.place(X,Z,PI);P.hide(true)
  // Earth on wood.
  if(!start){for(const t of [1.5,.9,.75,.8,.6]){await s.wait(t);sfx.play('thump',{volume:.9,rate:rnd(.5,.62)});sfx.play('stones_light',{volume:.5,rate:.7})}await s.wait(.8)}
  const g=cutaway(s),{me,at,u,lid}=g,k=K();k.tips(me);k.act(me,[{t:.01,...LIE,down:k.flatOut(me)}]);const back=()=>({...LIE,down:k.flatOut(me)})
  s.shot({pitch:1,yaw:0,distance:start?6.4:12.6,at:at(0,start?-D-.45:-D/2-1.1),ahead:0,fog:[90,140],keep:true,low:true,cut:true});await s.wait(.1);hud.dark(false);s.fade(0).catch(()=>{})
  if(!start){await s.wait(2.2);for(const [i,q] of g.folk.entries())land.timers.push({t:i*.55,r:()=>{if(!s.open)return;q.work='Idle_Loop';q.stop?.(.3);q.follow_=new V(X+(i%2?22:-22),0,q.pos.z);q.onArrive=()=>{}}});await s.wait(1.4);await s.say('buried_3');await s.wait(1.6);s.shot({pitch:1,yaw:0,distance:6.4,at:at(0,-D-.45),ahead:0,fog:[90,140],keep:true,low:true,ease:2.4});await s.wait(2.2)}
  // ---- break the lid ----
  let air=BURIED.air,use=true;const heart=()=>.42+.75*air/BURIED.air;let beat=0;const stop=s.tick(dt=>{if(!use)return;air=Math.max(0,air-dt);s.bar('Air',air/BURIED.air);if((beat-=dt)<=0){beat=heart();sfx.play('thump',{volume:.5,rate:.42});land.timers.push({t:.2,r:()=>sfx.play('thump',{volume:.32,rate:.38})})}})
  const choke=async()=>{if(air>0)return false;use=false;hud.dark(true);await s.wait(1.3);air=BURIED.air*.75;use=true;hud.dark(false);return true}
  s.tell('Break the lid','Hit it when the ring closes.')
  for(let n=0;n<BURIED.hits;){
   const x=-.5+.16*((n*5)%7)-.1,how=await s.ring({key:'attack',at:()=>at(x,-D+.86,0),seconds:BURIED.lead[Math.min(n,5)],good:.24,after:.14});if(await choke())continue
   const left=n%2,h={hl:[.15,.36,-.4],hr:[-.15,.36,-.4]},up=[left?.1:-.1,.76,-.44+x*0];k.act(me,[{t:.07,hard:true,...back(),[left?'hl':'hr']:up,bow:.3},{t:.24,...back(),...h}])
   if(how==='hit'){n++;await s.wait(.06);sfx.play('wood',{volume:1,rate:.7});sfx.play('punch',{volume:.8});fight.shake=.05+.02*n;for(const q of lid){const d=Math.abs(q.position.x-x);if(d<.5){q.k+=(1-d/.5);q.position.y=q.y0-.028*q.k;q.rotation.z=(q.position.x<x?-1:1)*.1*q.k}}g.spill(x,-D+.8,10+6*n);if(n>2)sfx.play('stones_light',{volume:.5})}
   else{air=Math.max(0,air-BURIED.miss);sfx.play('punch',{volume:.4,rate:.8});g.spill(x,-D+.8,4)}
   await s.wait(.32)}
  // ---- it gives ----
  sfx.play('beam_collapse',{volume:.8});sfx.play('stones_light',{volume:1,rate:.7});fight.shake=.3;for(const q of lid){q.v=-.2-rnd(0,.6);q.w=rnd(-3,3)}for(let i=0;i<5;i++)g.spill(rnd(-.9,.9),-D+.9,40,{speed:1.6});air=Math.min(BURIED.air,air+12);u.open_.value=1
  s.tell('Dig yourself out','Left. Right. Left.')
  k.act(me,[{t:.5,...back(),tip:-.9,down:.9,hl:[.2,1.1,-.1],hr:[-.2,1.1,-.1]},{t:1.25,held:1,tip:0,go:0,down:.62,lean:.05,bow:-.3,hl:[.17,1.5,.2],hr:[-.17,1.28,.2],wl:1,wr:1,fl:[.12,.09,.1],fr:[-.12,.09,-.1],br:1.4,el:[.8,.3,.2],er:[-.8,.3,.2]}])
  let climb=0,from=0,top=-D+.8;const goal=D-1.62;s.shot({pitch:1,yaw:0,distance:8.2,at:at(0,-D+.15),ahead:0,fog:[90,140],keep:true,low:true,ease:1.6});const Y=me.floor
  const lead=s.tick(dt=>{from+=(climb-from)*Math.min(1,dt*7);me.floor=Y+from;me.turn_+=(PI*.12-me.turn_)*Math.min(1,dt*3);const want=Math.max(top,-D+1.35+from+.62);top+=(want-top)*Math.min(1,dt*6);u.top_.value=top-.3;if(s.shot_)s.shot_.at.y=g.y0-D+.15+from*.75})
  await s.wait(1.3)
  let last=0,rest=0,n=0;s.keys(a=>a==='attack'?(go(last>0?-1:1),true):false)
  const go=d=>{if(d===last||rest>0||climb>=goal)return;last=d;rest=.13;n++;climb=Math.min(goal,climb+BURIED.stroke);const L=d<0,q=n%3
   k.act(me,[{t:.09,hard:true,held:1,tip:0,down:.42,lean:.03,side:d*.07,bow:-.35,[L?'hl':'hr']:[L?.17:-.17,1.92,.16],[L?'hr':'hl']:[L?-.2:.2,1.2,.2],fl:[.12,L?.3:.09,.1],fr:[-.12,L?.09:.3,.05],wl:1,wr:1,el:[.8,.3,.2],er:[-.8,.3,.2]},{t:.32,down:.34,[L?'hl':'hr']:[L?.24:-.24,1.5,.2],side:0}])
   sfx.play(pick(['step_dirt','stones_light']),{volume:.7,rate:rnd(.7,.95)});if(!q)sfx.play('stones_light',{volume:.5,rate:.8});g.spill(-d*.16,top+.1,12,{speed:1.2});fight.shake=Math.max(fight.shake,.03)}
  await s.until(dt=>{rest-=dt;const a=s.side();if(Math.abs(a)>.5)go(Math.sign(a));if(air<=0){air=8;climb=Math.max(0,climb-.5);hud.pain?.();sfx.play('stones_light',{volume:.8,rate:.6})}return climb>=goal&&from>goal-.06})
  s.keys(null);use=false;s.bar(null);await s.wait(.35);hud.dark(true)
  // ---- a hand ----
  stop();lead();s.gone(me);g.G.removeFromParent();for(const q of g.folk)s.gone(q);await rise(s)}
 const rise=async s=>{
  document.body.classList.remove('afar');const [gx,gz]=GRAVE,y=H(gx,gz),k=K(),me=s.person({x:gx,z:gz,yaw:0,look:mine({unarmed:true,weapon:'none'})});me.always=true;let Y=-2.15;me.settle=()=>{for(const c of me.cloths)c.floor=y+Math.min(0,Y)+.02}
  me.update=function(dt,p,time,wind){this.yaw=this.goal=this.headYaw=0;this.tick(dt);this.pos.y=y+Y;this.animate(dt,wind,time)}
  const dirt=(n,x=0,o={})=>{fx.burst(new V(gx+x,y+.35,gz+.1),{count:n,color:'#8a6a48',speed:2.2,up:1.6,fall:7,size:.08,life:.8,...o});sfx.play('stones_light',{volume:.6,rate:rnd(.7,.9)});sfx.play('step_dirt',{volume:.7,rate:.7})}
  s.shot({pitch:5,yaw:-14,distance:4.7,at:new V(gx,y-.15,gz),ahead:0,fog:[16,60],low:true,cut:true});k.act(me,[{t:.01,held:1,hl:[.18,1.7,.1],hr:[-.12,1.75,.12],wl:1,wr:1,el:[.8,.3,.3],er:[-.8,.3,.3],bow:-.3}]);await s.wait(1);hud.dark(false);await s.wait(1.1)
  const to=(v,t)=>{const a=Y;let q=0;return s.until(dt=>{q+=dt;Y=a+(v-a)*smooth(q/t);return q>=t})}
  dirt(46,-.1);k.act(me,[{t:.1,hard:true,hr:[-.1,2.14,.12],hl:[.2,1.7,.1],bow:-.3},{t:.5,hr:[-.16,2.1,.24]}]);Y=-1.86;await s.wait(1.3)
  dirt(40,.25);k.act(me,[{t:.1,hard:true,hl:[.26,2.1,.14]},{t:.4,hl:[.32,1.98,.34],hr:[-.3,1.98,.34]}]);await to(-1.62,.5);await s.wait(.6)
  dirt(60);k.act(me,[{t:.8,hl:[.42,1.4,.4],hr:[-.42,1.4,.4],bow:.1,lean:.12}]);await to(-1.2,.9);await s.wait(.35);dirt(50)
  k.act(me,[{t:.7,hl:[.4,.72,.5],hr:[-.4,.72,.5],lean:.5,bow:.3},{t:1.2,lean:.7}]);await to(-.62,1.1);dirt(40)
  k.act(me,[{t:.5,...k.DOWN,down:.7,lean:.75,hl:[.3,.12,.62],hr:[-.3,.12,.62],bow:.5,fr:[-.16,.3,-.1]},{t:1,...k.DOWN,lean:.82,bow:.55,hl:[.28,.1,.62],hr:[-.28,.1,.62],br:2,sh:.5}]);await to(0,.8);await s.wait(1.7)
  s.gone(me);P.hide(false);s.place(gx,gz+.2,0);bare(true);k.act(P,[{t:.01,held:1,...k.DOWN,lean:.82,bow:.55,hl:[.28,.1,.62],hr:[-.28,.1,.62],wl:1,wr:1,br:2},{t:1.1,...k.DOWN,lean:.5,bow:.3},{t:2,down:.4,lean:.4,wl:.5,wr:.5,fl:[.16,.09,.2],fr:[-.16,.09,-.2]},{t:2.8,held:0,down:0,lean:0,bow:0,wl:0,wr:0}],[[.4,()=>fx.puff(P,18)],[1.9,()=>sfx.play('step_dirt',{at:P})]],()=>land.knees.cast.get(P)?.off());land.camera&&land.cam?.behind?.(PI)
  s.shot({pitch:8,yaw:28,distance:5.2,at:new V(gx,y,gz),ahead:0,fog:[18,60],cut:true});s.out_=true;music.set(null);await s.wait(2.8)}

 // ================= 2 · his track =================
 let FOOT=null
 const tracks=(s,pts)=>{
  FOOT||=melt([new THREE.CircleGeometry(.05,8).scale(1,1.3,1).translate(0,-.09,0),new THREE.CircleGeometry(.06,8).scale(1,1.4,1).translate(0,.05,0)]).rotateX(-PI/2)
  const l=[];for(let i=0;i<pts.length-1;i++){const [a,b]=pts[i],[c,d]=pts[i+1],L=Math.hypot(c-a,d-b),yaw=Math.atan2(c-a,d-b);for(let q=0;q<L;q+=.72)l.push([a+(c-a)*q/L,b+(d-b)*q/L,yaw])}
  const m=s.add(new THREE.InstancedMesh(FOOT,new THREE.MeshBasicMaterial({color:'#ffffff'}),l.length)),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),up=new V(0,1,0),c=new THREE.Color();l.forEach(([x,z,yaw],i)=>{const e=i%2?1:-1,px=x+Math.cos(yaw)*.13*e+.3*Math.sin(i*.21),pz=z-Math.sin(yaw)*.13*e+.3*Math.cos(i*.17);M.compose(new V(px,H(px,pz)+.035,pz),Q.setFromAxisAngle(up,yaw+PI),new V(1.2,1,1.35));m.setMatrixAt(i,M);m.setColorAt(i,c.set(i%7===3?'#5f1b18':'#4c5853'))});m.frustumCulled=false;return m}
 const PATH=[[GRAVE[0]-3,GRAVE[1]-3],[X-10,Z-1],[X-20,Z-12],[X-33,Z-22],[X-44,Z-29],[LAIR[0]+3,LAIR[1]+.4]]
 const trail=async s=>{
  await s.enter(GRAVE[0]-1.6,GRAVE[1]-1.4,PI*1.2);P.hide(false);bare(true);tracks(s,PATH)
  const [gx,gz]=GRAVE
  // One of them came back to the graves.
  const w=s.person({name:'a woman',x:gx-4.4,z:gz-1.2,yaw:PI/2,look:dress('woman',3),work:'Idle_Loop'});w.face0=Math.atan2(P.pos.x-w.pos.x,P.pos.z-w.pos.z);if(!s.again){await s.wait(.5);s.shot(null);s.hold(false);w.bound=true;await s.say('buried_4');K().act(w,[{t:.4,held:1,turn:-.2,hr:[-.34,1.36,.62],wr:1,er:[-.8,-.4,0],look:-.6},{t:2.2,hr:[-.34,1.36,.62]},{t:2.8,held:0,wr:0}],[],()=>{land.knees.cast.get(w)?.off();w.bound=false;w.follow_=new V(X+20,0,Z+22);w.onArrive=()=>s.gone(w)})}
  else{s.shot(null);s.hold(false)}
  s.tell('Find the man in your hat','He has your sword. Follow his footprints.')
  const at=(kind,x,z,yaw,o={})=>s.still(s.foe(kind,X+x,Z+z,{yaw,danger:0,...o}),yaw),l=[at('Recruit',-21.5,-10.5,-2.2,{group:'cedar a'}),at('Recruit',-19,-15.6,-2.6,{group:'cedar a'}),at('Recruit',-35.6,-20,-1.6,{group:'cedar b'}),at('Spearman',-33.4,-26.4,-2.1,{group:'cedar b'})]
  let told=0;s.tick(dt=>{if(told<1&&s.near(X-20,Z-12,15)){told=1;s.tell('Kill the soldiers from behind',`Crouch (${keyName('sneak')}). Then ${keyName('finish')}.`)}if(told===1&&!s.alive(l).length){told=2;s.tell('Find the man in your hat','Follow his footprints.')}})
  await s.until(()=>s.near(...LAIR,13))}

 // ================= 3 · the man in your hat =================
 const other=(s,x,z,yaw)=>{const e=s.foe('Duelist',x,z,{yaw,name:'the other hat',greet:'',danger:0});e.rank={...e.rank,look:mine({ghost:false}),skilled:false,name:'The other hat'};e.redress(mine());e.max=e.hp=6;e.draw(true);return e}
 const runs=(s,e,pts,speed=6.2)=>{let i=0;e.ran_=false;e.aware=false;e.still_=true;const was=e.struck;e.struck=()=>'passed';e.stop?.(.1);e.pattern=null;e.patrol=function(dt){if(this.move)this.stop(.1);const [x,z]=pts[i],a=x-this.pos.x,b=z-this.pos.z,d=Math.hypot(a,b);if(d<.8||this.blockedFor>1.5){this.blockedFor=0;if(++i>=pts.length){i=pts.length-1;this.ran_=true;this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},Math.atan2(P.pos.x-this.pos.x,P.pos.z-this.pos.z),.2);return}}this.locomote(dt,{dir:new V(a/d,0,b/d),speed,run:1,sneak:0},undefined,.12);if(Math.random()<dt*8)fx.puff(this,2)};return s.until(()=>e.ran_).then(()=>{e.struck=was;e.still_=false})}
 const ambush=(s,n,x,z)=>{const l=[];for(let i=0;i<n;i++){const a=Math.atan2(P.pos.x-x,P.pos.z-z)+PI/2+(i%2?PI:0)+rnd(-.4,.4),r=5+rnd(0,1.5),px=P.pos.x+Math.sin(a)*r,pz=P.pos.z+Math.cos(a)*r;if(!world.open(px,pz))continue;const e=s.foe('Masked',px,pz,{danger:0});e.yaw=e.goal=Math.atan2(P.pos.x-px,P.pos.z-pz);e.emerge?.();l.push(e)}s.rouse(l);for(const e of l)e.wait=1.2;return l}
 const hunt=async s=>{
  await s.enter(LAIR[0]+13,LAIR[1]+2,-PI/2);P.hide(false);bare(true);s.tell('Beat the man in your hat','He has your sword.')
  const e=other(s,...LAIR,-PI/2);s.still(e,-PI/2,true);for(const q of s.men)if(q!==e&&q.dead===undefined&&!q.aware)s.drop(q)
  await s.until(()=>s.near(e.pos.x,e.pos.z,7.5)||e.hp<e.max);s.rouse([e]);e.wait=.9
  // Three times he fights, and twice he runs.
  await s.until(()=>e.hp<=4||e.dead!==undefined);if(e.dead!==undefined){e.dead=undefined}
  s.tell('Run after him','Do not lose him.');sfx.play('swish',{at:e});ambush(s,2,e.pos.x,e.pos.z);await runs(s,e,[[X-41,Z-28],[X-33,Z-24],SECOND])
  await s.until(()=>s.near(e.pos.x,e.pos.z,7));s.rouse([e]);e.wait=.7;s.tell('Beat the man in your hat','He has your sword.')
  await s.until(()=>e.hp<=2);s.tell('Run after him','He is going home.');ambush(s,2,e.pos.x,e.pos.z);await runs(s,e,[[X-16,Z-6],[X-10,Z+2],HOME])
  await s.until(()=>s.near(HOME[0],HOME[1],6.5))
  // ---- there is nowhere left to run ----
  const yaw=PI,x=e.pos.x,z=e.pos.z;s.drop(e);const f=s.person({name:'the man in your hat',x,z,yaw,look:mine({ghost:false,unarmed:false})}),k=K();f.bound=true;f.draw(true);f.goal=yaw;f.update=function(dt,p,time,wind){this.yaw=this.goal=this.headYaw=yaw;this.tick(dt);this.animate(dt,wind,time)}
  k.act(f,[{t:.5,held:1,...k.DOWN,lean:.3,bow:.45,wb:1,bh:[-.34,.6,.3],bd:[-.2,-.5,.84],bb:[0,.8,.5],sh:.6,br:2}]);sfx.play('body_fall',{at:f,volume:.4});s.tell('Take your sword back','He has stopped running.');s.rouse()
  await s.used({x,z,r:2.3,label:'Take the sword',when:()=>!s.alive().some(q=>q.pos.distanceTo(P.pos)<9)})
  s.hold(true);s.tell('');for(const q of s.alive())s.drop(q);const y=H(x,z);s.place(x+.1,z-1.15,0);s.shot({pitch:6,yaw:-68,distance:4.6,at:new V(x,y-.05,z-.5),ahead:0,fog:[14,46],cut:true,ease:1.6});await s.wait(.5)
  // His hat falls, and it is not his face you thought of.
  const top=hat();top.position.set(x,y+1.2,z-.1);k.act(P,[{t:.35,held:1,lean:.25,down:.1,hr:[-.1,1.15,.62],wr:1},{t:.7,hr:[-.4,1.3,.4]},{t:1.1,held:0,wr:0}]);await s.wait(.36);f.redress({...f.look_,...dress('man',5),bare:true,unarmed:false,weapon:'katana'});f.draw(true);s.add(top);let v=.6;const off=s.tick(dt=>{v-=9*dt;top.position.y+=v*dt;top.position.x+=dt*.9;top.rotation.z-=dt*4;if(top.position.y<y+.06){top.position.y=y+.06;top.rotation.z=-.2;off()}})
  await s.wait(.8);await s.say('story_farmer');k.act(f,[{t:.6,lean:.1,bow:-.1,sh:1}]);await s.say('buried_5');await s.wait(.2)
  // Somebody does not want him to say more.
  const from=new V(x+15,y+2.2,z-11);sfx.play('swish',{at:from,volume:.8});await s.wait(.35);sfx.play('stab_in',{at:f,volume:.9});fx.burst(new V(x,y+.95,z-.1),{count:34,color:'#c4241a',speed:3,up:.5,fall:5});const shaft=s.add(new THREE.Mesh(new THREE.BoxGeometry(.025,.025,.8),new THREE.MeshBasicMaterial({color:'#c4b393'})));shaft.position.set(x+.24,y+.95,z-.24);shaft.lookAt(from);k.tips(f);k.act(f,[{t:.12,hard:true,lean:-.3,bow:-.4,sh:0},{t:.7,lean:.2,bow:.6,wb:0},{t:1.1,hard:true,down:k.flatOut(f),tip:1.5,go:.4,lean:.05,bow:0,wl:1,wr:1,hl:[.44,.07,.6],hr:[-.5,.07,.7]}],[[.75,()=>{shaft.visible=false;f.draw(false)}],[1.1,()=>{sfx.play('body_fall',{at:f});fx.pool(x,y,z-.7,.9)}]]);await s.wait(1.5)
  bare(false);P.draw(true);sfx.play('sword_draw',{at:P});await s.wait(.7);s.shot(null);s.hold(false);s.farmer=f}

 // ================= 4 · six more =================
 const six=async s=>{
  await s.enter(HOME[0],HOME[1]-1.2,PI);P.hide(false);bare(false);P.draw(true);P.calmFor=0
  const ring=n=>{const l=[];for(let i=0;i<n;i++){let q=null;for(let t=0;t<12&&!q;t++){const a=i*2.1+t*.5+(n>3?0:1),r=8.5+(t%3),x=P.pos.x+Math.sin(a)*r,z=P.pos.z+Math.cos(a)*r;if(world.open(x,z)&&Math.abs(H(x,z)-P.pos.y)<1.2)q=[x,z]}if(!q)continue
    const e=s.foe('Duelist',...q,{name:'the other hat',greet:'',danger:.1,group:'hats'}),lk=mine({ghost:false,robe:'#a9b8a6',accent:'#3f7a5c',rim:'#cfe3d2',hat:'#8fa394',set:undefined,first:false});e.rank={...e.rank,look:lk,name:'The other hat'};e.redress(lk);e.yaw=e.goal=Math.atan2(P.pos.x-q[0],P.pos.z-q[1]);e.fx.gone.value=1;e.fadeIn=1.1;l.push(e)}return l}
  const M=s.memo;let second=false,was=-1;const say=()=>{const n=M.five?5:5-Math.min(5,s.alive().filter(e=>e.group==='hats').length+(second?0:2));if(n!==was)s.tell('Kill the six men in your hat',(was=n)+' of 6')}
  if(!M.five){sfx.play('knife',{volume:.5});const a=ring(3);say();await s.wait(1.1);s.rouse(a);const off=s.tick(()=>say());await s.until(()=>s.alive(a).length<2);const b=ring(2);second=true;await s.wait(.8);s.rouse(b);await s.done([...a,...b]);off();M.five=true}
  // The sixth is the one who showed the others how you walk.
  say();{const l=ring(1)[0];if(l){l.rank={...l.rank,look:{...l.rank.look,size:1.06}};await chief(s,l,{name:'The Other Hat',sign:'分身',title:'He is wearing your hat',at:{x:HOME[0],z:HOME[1]-2},hp:20,school:'Sun',sin:'Envy',lines:['The Other Hat: Which one of us did they bury?']})}}
  await s.done();await s.wait(.6)
  // ---- the ones who buried you ----
  // They stand behind their graves, and somebody small has found him.
  s.tell('');s.hold(true);await s.fade(1);const [hx,hz]=HOME,y=H(hx,hz);P.draw(false);s.place(hx+.6,hz-2.7,.1);P.draw(false);for(const e of s.men)if(e.dead!==undefined)e.keep=.01
  if(!s.farmer){const f=s.farmer=s.person({x:hx,z:hz-.5,yaw:PI,look:{...dress('man',5)}});s.lie(f);fx.pool(hx,y,hz-.7,.9)}
  const F=[[-4.2,6.2,'old'],[-2.2,6.8,'woman'],[-.1,6.4,'man'],[2,6.9,'woman'],[4,6.1,'man']].map(([x,z,k],i)=>{const q=s.person({name:i===1?'a woman':'',x:hx+x,z:hz+z,yaw:PI,look:dress(k,i*3+1),work:i%2?'Idle_Loop':'Idle_Lantern_Loop'});if(!(i%2))lantern(s,q);return q})
  const girl=s.person({x:hx+.95,z:hz-.75,yaw:-PI/2,look:{...dress('child'),robe:'#b3a284',body:'#6d5f4c',accent:'#8c5a4a',size:.64}});girl.bound=true;girl.goal=-PI/2;K().act(girl,[{t:.01,held:1,...K().DOWN,lean:.2,bow:.5,hl:[.1,.5,.3],hr:[-.1,.5,.3],wl:1,wr:1,sh:.5,br:1.6}])
  const [gx,gz]=GRAVE;for(let i=0;i<6;i++){const a=i*1.05,q=s.add(hat());q.position.set(gx+Math.cos(a)*1.05,H(gx,gz)+.12+.1*Math.sin(i*2),gz+Math.sin(a)*.6);q.rotation.set(.3*Math.sin(i*3),i,.3*Math.cos(i*2))}
  s.shot({pitch:10,yaw:207,distance:8.8,at:new V(hx+.5,y,hz+.6),ahead:0,fog:[26,70],cut:true});await s.wait(.5);await s.fade(0);await s.wait(1.6);await s.say('buried_6');await s.wait(2.4);s.shot(null);s.hold(false);await s.wait(.6)}

 return {id:'buried',sin:'Envy',name:'The Other Hat',title:'Buried alive',at:[X,Z],r:36,reach:30,leash:52,back:[X+3,Z+30],text:'Go to the burning village',why:'A man in your hat was there before you.',first:'Go to the burning village first.',
  clear:[[X,Z,16],[X-14,Z-8,9],[X+13,Z-8,9],[X-8,Z+11,8],[X+3,Z+10,7]],
  note:'A man in your hat burned a village, and I was buried for it. He was a farmer. They had tied my sword to his hand.',place:build,parts:[box,trail,hunt,six]}
}
