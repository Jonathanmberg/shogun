// The table (plan/story-2.md): before Gluttony. He has asked you to dinner. You sit, and with every bowl one more man stands behind you;
// you alone decide when you have had enough. Then somebody puts out the lamps, and thirty men come through the paper.
import * as THREE from 'three'
import {glyphs} from './ascii.js'
import {dress} from './people.js'
import {sins,rankOf} from './sins.js'
import {rnd,clamp,smooth,pick,lantern,puppet} from './talekit.js'
import {melt} from './lone.js'
import * as sfx from './sfx.js'
import * as music from './music.js'
const V=THREE.Vector3,PI=Math.PI,X=1362,Z=572
export const TABLE={
 w:14.4,d:21.6,step:2.4,   // the hall, and how wide one sheet of paper is, in meters
 ring:[1.6,1.3,1.1,.9],    // seconds each ring takes to close: the longer you eat, the faster
 good:[.3,.27,.24,.22],
 late:1.5,                 // health the last man takes when you never draw
 men:30,most:[3,7],        // how many come, and how many are inside at once (first and last)
 hp:[.8,1.9,3.4],          // most of them die of one cut; every third one can fence, every ninth one better
 shadow:[1.5,.85],         // seconds you see him on the paper before he is through it
 feed:10}                  // every tenth one gives you a health
const FLOOR=.2,SEAT=4.35,HEAD=-7.1
// ---- the paper ----
const MAN=`uniform float who,there,arm,warm,slit;
float seg_(vec2 p,vec2 a,vec2 b,float r){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.))-r;}
float shade_(vec2 p){p.x-=who;float s=length(p-vec2(0.,1.6))-.125;s=min(s,seg_(p,vec2(-.03,1.74),vec2(.05,1.8),.05));s=min(s,seg_(p,vec2(0.,1.32),vec2(0.,.84),.2));
 s=min(s,seg_(p,vec2(-.09,.8),vec2(-.24,.0),.11));s=min(s,seg_(p,vec2(.09,.8),vec2(.26,.0),.11));vec2 h=mix(vec2(.36,1.02),vec2(.1,1.98),arm),t=mix(vec2(1.05,.66),vec2(-.5,2.46),arm);
 s=min(s,seg_(p,vec2(.16,1.38),h,.055));s=min(s,seg_(p,vec2(-.14,1.38),h,.05));return min(s,seg_(p,h,t,.02));}`
const sheet=()=>{const u={who:{value:0},there:{value:0},arm:{value:0},warm:{value:1},slit:{value:0}}
 const m=glyphs(new THREE.MeshBasicMaterial({color:'#ffffff',side:THREE.DoubleSide}),{cell:[.05,.085],space:'rest',gap:.34,clear:true,uniforms:u,fragmentHead:MAN,fragment:`{vec2 p_=vRest.xy;vec2 g_=abs(fract(p_/vec2(.38,.41)+.5)-.5)*vec2(.38,.41);float b_=1.-smoothstep(.012,.022,min(g_.x,g_.y)),y_=p_.y/2.5;
  vec3 c_=mix(vec3(.1,.3,.52),vec3(.66,.47,.25),warm)*(.42+.7*smoothstep(1.,.1,abs(y_-.42)*1.5));float d_=shade_(p_);c_*=1.-.95*there*smoothstep(.04,-.02,d_);c_*=1.-.7*b_;
  float l_=dot(p_-vec2(who,1.25),normalize(vec2(-.62,1.)));float a_=dot(p_-vec2(who,1.25),normalize(vec2(1.,.62)));c_+=vec3(.85,.95,1.)*slit*step(abs(l_),.03)*step(a_,-1.4+2.8*slit);outgoingLight=c_;}`})
 return {u,m}}
const PAPER=new THREE.PlaneGeometry(TABLE.step-.12,2.5).translate(0,1.25,0)

export const table=land=>{
 const {player:P,fight,effects:fx,world,hud}=land,H=(x,z)=>world.height(x,z),K=()=>land.knees.kit,D=sins.find(s=>s.sin==='Gluttony')
 const BLACK={robe:'#23262e',body:'#15171c',accent:'#4a2420',hat:'#2a2d34',rim:'#6d7480'}

 // ================= the hall =================
 const build=c=>{
  const b=c.b,{w,d,step}=TABLE,y=H(X,Z);c.at(0,0);b.world.clearings
  for(let i=0;i<18;i++)b.box(-w/2+.4+i*.8,-.14,0,.77,FLOOR+.14,d,i%3?'#4a382b':'#54402f');b.deck(0,0,w/2+.05,d/2+.05,FLOOR);b.box(0,0,d/2+.45,2.6,.1,.7,'#5a4634')
  const N=Math.round(w/step),M=Math.round(d/step)
  for(const x of [-w/2,w/2])for(let i=0;i<=M;i++)b.post(x,-d/2+i*step,2.95,.085,'#3a2a21');for(const z of [-d/2,d/2])for(let i=1;i<N;i++)b.post(-w/2+i*step,z,2.95,.085,'#3a2a21')
  for(const x of [-w/2,w/2])b.box(x,2.8,0,.16,.18,d+.5,'#3a2a21');for(const z of [-d/2,d/2])b.box(0,2.86,z,w+.5,.18,.16,'#3a2a21')
  // The table, the bowls, and a chair that is too big.
  const own=(l,color,x=0,z=0)=>{const m=new THREE.Mesh(melt(l),glyphs(new THREE.MeshStandardMaterial({color}),{cell:[.05,.085],space:'rest',gap:.3}));m.position.set(X+x,y,Z+z);b.group.add(m);return m},box=(x,y,z,w,h,d)=>new THREE.BoxGeometry(w,h,d).translate(x,y+h/2,z)
  own([box(0,FLOOR+.34,-1.2,1.5,.09,8.6),...[-4.9,-1.2,2.5].map(z=>box(0,FLOOR,z,1.1,.34,.18))],'#7a4c36');b.wall(0,-1.2,.72,4.3,0,true)
  for(let k=0;k<3;k++){own([0,1,2,3].map(j=>j*3+k).map(i=>new THREE.SphereGeometry(.15,9,6,0,6.283,0,1.5).rotateX(PI).translate((i%2?.42:-.42)+.08*Math.sin(i*7),FLOOR+.56,-5+i*.56)),['#a7874d','#7d4a3a','#b9b2a0'][k]);own([k,k+3].filter(i=>i<5).map(i=>new THREE.SphereGeometry(.24,8,5).scale(1,.6,1.2).translate(.1*Math.sin(i*4),FLOOR+.5,-4.4+i*1.35)),['#8a3a2c','#7c4130','#6a3a30'][k])}
  b.box(0,FLOOR,HEAD-.3,3,.26,2.2,'#4a3226');b.box(0,FLOOR+.26,HEAD-1.2,1.7,1.5,.14,'#6b2a22');for(const s of [-1.35,1.35])for(let i=1;i<7;i++)b.box(s,FLOOR,-4.9+(i-1)*1.35,.62,.09,.62,i%2?'#5b2b28':'#4b4438');b.box(0,FLOOR,SEAT,.7,.1,.7,'#8a8272')
  c.at(0,0);for(const [x,z] of [[-6,-9.4],[6,-9.4]])b.box(x,FLOOR,z,1.2,.9,.5,'#3d2c23');for(const s of [-2.3,2.3])for(const z of [13.6,17.2,20.8]){c.at(s,z);b.stoneLamp(!c.after)}
  c.at(0,0)
  // Sheets of paper, each one its own, so that somebody can come through it.
  c.sheets=[];const put=(x,z,yaw,side,i)=>{const {u,m}=sheet(),q=new THREE.Mesh(PAPER,m);q.position.set(X+x,y+FLOOR,Z+z);q.rotation.y=yaw;b.group.add(q);const s={q,u,x:X+x,z:Z+z,yaw,side,i,own:'paper'+side+i,out:new V(Math.sin(yaw),0,Math.cos(yaw)),whole:true};c.sheets.push(s);wall(s);return s}
  for(let i=0;i<M;i++){put(-w/2,-d/2+(i+.5)*step,-PI/2,'w',i);put(w/2,-d/2+(i+.5)*step,PI/2,'e',i)}
  for(let i=0;i<N;i++){put(-w/2+(i+.5)*step,-d/2,PI,'n',i);put(-w/2+(i+.5)*step,d/2,0,'s',i)}
  c.door=c.sheets.filter(s=>s.side==='s').sort((a,b)=>Math.abs(a.x-X)-Math.abs(b.x-X)).slice(0,2);if(!c.after)door(c,false);else for(const s of c.sheets)if((s.i*7+s.side.charCodeAt(0)*3)%5<3||c.door.includes(s))tear(s,true)
  // Lamps that can go out.
  c.lamps=[[-4.4,-7],[4.4,-7],[-4.4,0],[4.4,0],[-4.4,6.6],[4.4,6.6]].map(([x,z],i)=>{const mat=glyphs(new THREE.MeshBasicMaterial({color:'#ffc27a'}),{cell:[.05,.08],space:'rest',gap:.5}),m=new THREE.Mesh(new THREE.SphereGeometry(.24,14,10).scale(1,1.25,1),mat),p=new V(X+x,y+FLOOR+2.15,Z+z);m.position.copy(p);b.group.add(m);const l={m,mat,on:!c.after,lamp:{p:p.clone(),color:'#ffb064',place:c.def.id}};if(l.on)b.lamps.push(l.lamp);else mat.color.set('#20242a');return l})
  c.candles=[-4.2,-1.2,1.8].map(z=>new V(X,y+FLOOR+.72,Z+z));c.fire=!c.after
  // In the dark the boards keep a little of the blue that comes through the paper.
  c.dark={value:c.after?.6:0};const f=new THREE.Mesh(new THREE.PlaneGeometry(w,d).rotateX(-PI/2),glyphs(new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),{cell:[.06,.1],space:'rest',gap:.1,uniforms:{dark_:c.dark},fragmentHead:'uniform float dark_;',fragment:`{vec2 p_=abs(vRest.xz);float e_=min(${(w/2).toFixed(1)}-p_.x,${(d/2).toFixed(1)}-p_.y);outgoingLight=vec3(.07,.22,.4)*dark_*(.2+.8*exp(-e_*.5));}`}));f.position.set(X,y+FLOOR+.012,Z);b.group.add(f)
  for(const s of c.sheets)s.u.warm.value=c.after?0:1
  c.tick((dt,time)=>{if(c.fire)for(const p of c.candles)fx.flame(p,dt,{color:'#ffb45e',core:'#fff0cf',size:.13,rate:6});for(const l of c.lamps)if(l.on)l.mat.color.setRGB(.95+.05*Math.sin(time*7+l.lamp.p.x),.7,.4)})
  c.onLeave=()=>{for(const s of c.sheets)world.release(s.own)}}
 const wall=s=>{world.release(s.own);world.solid({x:s.x,z:s.z,hx:TABLE.step/2,hz:.09,a:s.yaw,low:true},s.own)}
 const door=(c,shut)=>{for(const [i,s] of c.door.entries()){const to=shut?s.x:s.x+(s.x<X?-1:1)*TABLE.step*.94;s.q.position.x=to;s.whole=shut;if(shut)wall(s);else world.release(s.own)}}
 const tear=(s,quiet)=>{s.whole=false;s.q.visible=false;s.u.there.value=s.u.slit.value=0;world.release(s.own);if(quiet)return
  for(let i=0;i<4;i++)fx.burst(new V(s.x+rnd(-.5,.5),s.q.position.y+.6+i*.5,s.z+rnd(-.3,.3)),{count:12,color:'#4d7f9f',speed:3,dir:s.out.clone().negate(),up:.8,fall:4,size:.11,life:.8})}
 const mend=(c,on=true)=>{for(const s of c.sheets){s.q.visible=true;s.whole=true;s.u.there.value=s.u.slit.value=s.u.arm.value=0;wall(s)}lamps(c,on,true);if(on)door(c,false);else door(c,true)}
 const lamps=(c,on,now)=>{for(const l of c.lamps)light(c,l,on);c.fire=on;c.want=on?0:1;if(now){c.dark.value=on?0:1;for(const s of c.sheets)s.u.warm.value=on?1:0;world.flood=on?1:.06}}
 const light=(c,l,on)=>{if(l.on===on)return;l.on=on;const a=c.b.lamps,i=a.indexOf(l.lamp);if(on&&i<0)a.push(l.lamp);if(!on){if(i>=0)a.splice(i,1);l.mat.color.set('#1b1f25');fx.puff(l.lamp.p.clone(),'#59606c',.8,5)}}
 const live=async s=>{await s.until(()=>s.c?.sheets);s.off(()=>{world.flood=1});return s.c}

 // ================= 1 · eat =================
 const seat=()=>({held:1,...K().DOWN,lean:.05,hl:[.17,.6,.3],hr:[-.17,.6,.3],wl:1,wr:1,br:1})
 const sit=async s=>{
  await s.enter(X,Z+21,PI);const c=await live(s),k=K(),y=c.sheets[0].q.position.y;mend(c,true)
  s.tell('Go to the long table','You have been asked to dinner.')
  const maid=s.person({name:'a servant',x:X+1.9,z:Z+12.4,yaw:0,look:dress('woman',4),work:'Idle_Lantern_Loop'});lantern(s,maid)
  const him=puppet(s.person({name:'Daigo',x:X,z:Z+HEAD-.2,yaw:0,look:{...rankOf(D).look}}),0);him.settle=()=>{him.pos.y=y+.26;for(const q of him.cloths)q.floor=him.pos.y+.02}
  // He never stops.
  const bite=()=>{if(s.open&&!him.gone_)k.act(him,[{t:.5,...seat(),hr:[-.3,.62,.5],bow:.1},{t:.95,hr:[-.09,1.08,.22],bow:.28},{t:1.5,hr:[-.09,1.1,.18],bow:.2},{t:2.1,hr:[-.3,.62,.5],bow:.05}],[],bite)};bite()
  // The others at the table came yesterday.
  const guests=[];for(const x of [-1.2,1.2])for(const [i,z] of [-3.5,-.8,1.9].entries()){const q=puppet(s.person({x:X+x,z:Z+z,yaw:x<0?PI/2:-PI/2,look:dress(['man','old','woman'][i],i*2+(x<0?1:4))}));k.act(q,[{t:.01,held:1,...k.DOWN,lean:1.22,bow:.3,side:.16*Math.sin(i*5+x),look:.5*Math.sin(i*3+x*2),hl:[.4,.5,.8],hr:[-.34,.5,.62],wl:1,wr:1}]);guests.push(q)}
  if(!s.again){await s.until(()=>s.near(X,Z+13,4.2));await s.say('table_7')}
  s.tell('Sit down','');await s.used({x:X,z:Z+SEAT+.2,r:1.6,label:'Sit down'});s.tell('');s.hold(true);P.draw(false);await s.fade(1)
  s.place(X,Z+SEAT,PI);P.draw(false);k.act(P,[{t:.01,...seat()}]);door(c,true);s.gone(maid);music.set('silent')
  const his=()=>s.shot({pitch:11,yaw:13,distance:7.2,at:new V(X+.1,y-.05,Z+HEAD+.7),ahead:0,fog:[26,60],cut:true}),mine=()=>s.shot({pitch:10,yaw:170,distance:7.6,at:new V(X,y-.1,Z+SEAT+.7),ahead:0,fog:[26,60],cut:true})
  his();await s.wait(.3);sfx.play('door_slam',{at:c.door[0].q.position,volume:.35});await s.fade(0);await s.wait(1.1);await s.say('table_3');await s.wait(.5);mine();await s.wait(.5)
  // ---- the bowls ----
  const PLACE=[[-.62,1.5],[.7,1.45],[-1.65,.85],[1.7,.95]],men=[];let how=null;const eat=()=>k.act(P,[{t:.4,...seat(),hr:[-.26,.66,.5],bow:.1},{t:.85,hr:[-.08,1.06,.2],bow:.25},{t:1.25,hr:[-.08,1.08,.17]},{t:1.8,...seat()}])
  const drawn=()=>how,bowls=[];s.keys(a=>a==='attack'&&s.rings.every(q=>q.hit)&&!how?(how='early',true):false)
  for(let n=0;n<4&&!how;n++){
   const bowl=s.add(new THREE.Mesh(new THREE.SphereGeometry(.17,10,6,0,6.283,0,1.5).rotateX(PI),new THREE.MeshStandardMaterial({color:['#b9b2a0','#a7874d','#7d4a3a','#b9b2a0'][n]})));bowl.position.set(X+[-.18,.2,-.42,.44][n],y+.56,Z+SEAT-1.42-.16*(n%2));bowls.push(bowl);sfx.play('wood',{at:bowl.position,volume:.3,rate:1.4})
   s.tell(n?'Eat on, or draw':'Eat',n?`${n+1} men behind you.`:'Somebody steps behind you.')
   const e=s.foe(n===3?'Captain':'Recruit',X+(n%2?4.6:-4.6),Z+9.3,{look:BLACK,yaw:PI,danger:0,name:'his guard',greet:''});e.draw(false);e.rank={...e.rank,skilled:false,calls:false};if(n<3)e.hp=e.max=1;men.push(e);const [dx,dz]=PLACE[n];s.sends(e,X+dx,Z+SEAT+dz,{yaw:PI,speed:1.25,near:.2})
   // Another shadow outside, for every bowl.
   for(const q of c.sheets.filter(q=>q.whole&&(q.side==='s'||q.side===(n%2?'e':'w'))&&q.i%2===n%2).slice(0,3)){q.u.who.value=rnd(-.4,.4);const off=s.tick(dt=>{q.u.there.value=Math.min(.85,q.u.there.value+dt*.7);if(q.u.there.value>=.85)off()})}
   eat();if(n===1)await s.say('table_2');if(n===2)await s.say('table_4');if(n===3)await s.say('table_5')
   {let w=0;await s.until(dt=>how||(w+=dt)>9||e.there&&w>1.5)}if(how)break
   await s.until((w=>dt=>how||(w-=dt)<=0)(rnd(.5,1.5)));if(how)break
   // One of them lifts his sword. Only the last one means it.
   const real=n===3,a=real?e:pick(men);s.tell('Draw when the ring closes',real?'This one will not wait.':'Or eat on. Every bowl brings one more man.');a.draw(true);sfx.play('sword_draw',{at:a,volume:.35,rate:.85});K().act(a,[{t:.55,held:1,lean:-.06,wb:1,two:1,bh:[-.1,1.95,.02],bd:[.05,.55,-.83],bb:[0,-.8,-.5],wl:0}])
   const r=await s.ring({key:'attack',at:()=>new V(P.pos.x,P.pos.y+1.35,P.pos.z),seconds:TABLE.ring[n],good:TABLE.good[n],after:.1})
   if(r==='hit'||r==='early'){how=r;break}
   if(real){how='late';break}
   K().act(a,[{t:.5,held:1,wb:1,bh:[-.34,.95,.22],bd:[0,-.3,.95],bb:[0,1,0],lean:0},{t:.9,held:0,wb:0}],[],()=>land.knees.cast.get(a)?.off());a.draw(false);if(real)break
   await s.until((w=>dt=>how||(w-=dt)<=0)(1.1))}
  // ---- enough ----
  s.keys(null);s.tell('');land.knees.cast.get(P)?.off();for(const e of men)land.knees.cast.get(e)?.off();P.draw(true);s.cut_=0
  if(how==='hit'){
   // One turn on one knee, and everybody who stood there is dead.
   let q=0;const spin=s.tick(dt=>{q+=dt;P.spin=-2*PI*smooth(clamp((q-.05)/.34));if(q>.6){P.spin=0;spin()}});s.off(()=>{P.spin=0})
   k.act(P,[{t:.06,hard:true,held:1,down:.9,fl:[.17,.09,.3],fr:[-.16,.075,-.42],tr:1.25,lean:.1,wb:1,bh:[-.1,.95,.5],bd:[.98,.05,-.2],bb:[0,0,1]},{t:.2,hard:true,lean:.24,bh:[-.62,1.0,.32],bd:[-.7,.02,.7],bb:[-.6,0,-.7]},{t:.42,bh:[-.75,1.04,-.1],bd:[-.95,.05,-.3],bb:[-.3,0,-.9]},{t:1.5,bh:[-.7,.9,-.1],bd:[-.8,-.4,-.3]},{t:2,held:0,wb:0,down:0}],[],()=>land.knees.cast.get(P)?.off())
   await s.wait(.16);fight.freeze=.16;fight.shake=.25;sfx.play('cut_deep',{at:P,volume:1});sfx.play('swing_heavy',{at:P,volume:.8});for(const a of [.05,-.07,.16])fx.slash(new V(P.pos.x,P.pos.y+1.05,P.pos.z+.5),a,{length:7.5,width:.12,color:'#ffffff',life:.4});fight.slow=.7
   men.forEach((e,i)=>{s.cut_++;const away=e.pos.clone().sub(P.pos).setY(0).normalize();e.hp=0;fx.burst(fight.chest(e),{count:60,color:'#ff3a2c',speed:6,dir:away,up:.6,life:.8});e.die(away,true);if(i<2&&fight.gore?.can(e))fight.gore.apart(e,'waist',P.pos,1.2)});await s.wait(1.6)}
  else{if(how==='late'){const e=men[men.length-1];s.hurt(e.pos,TABLE.late);sfx.play('cut',{at:P,volume:.9})}s.rouse(men);for(const e of men)e.wait=how==='late'?1:.5;await s.wait(.5)}
  // ---- the lamps ----
  if(how==='hit'){his();land.knees.cast.get(him)?.off();k.act(him,[{t:.5,...seat(),lean:-.04,hr:[-.1,1.02,.24]},{t:1.4,...seat(),lean:-.1}])}await s.say('table_6');for(const l of [...c.lamps].sort((a,b)=>a.lamp.p.z-b.lamp.p.z)){light(c,l,false);sfx.play('soot_hum',{at:l.m.position,volume:.25,rate:1.6});sfx.play('swish',{at:l.m.position,volume:.35,rate:.7});world.flood=Math.max(.06,(world.flood??1)-.16);await s.wait(.22)}c.fire=false;fade(s,c);await s.wait(how==='hit'?.5:0);s.gone(him);s.shot(null);s.hold(false);s.guests=guests;await s.wait(.6)}
 // The paper goes from yellow to blue, and the boards with it.
 const fade=(s,c)=>{const off=s.tick(dt=>{const k=c.dark.value+=(1-c.dark.value)*Math.min(1,dt*2.2);for(const q of c.sheets)q.u.warm.value=1-k;world.flood=.06;if(k>.995)off()})}

 // ================= 2 · thirty men =================
 const dark=async s=>{
  await s.enter(X,Z+SEAT+1.2,PI);const c=await live(s),k=K();if(!s.guests)mend(c,false);world.flood=.06;for(const q of c.sheets)q.u.there.value=0;P.draw(true)
  const total=TABLE.men-(s.cut_||0),first=s.alive().length;let sent=first,dead=0,shown=-1;const all=[...s.alive()],left=()=>total-dead
  music.set('battle');const glow={p:new V(),color:'#8fc0e6',k:.3};land.torch_=glow;s.off(()=>{if(land.torch_===glow)land.torch_=null})
  // Nobody loses you in there, and nobody stays outside: whoever is stuck behind the paper cuts it where he stands.
  const outside=(e,dt)=>{const q=c.sheets.reduce((a,b)=>Math.hypot(b.x-e.pos.x,b.z-e.pos.z)<Math.hypot(a.x-e.pos.x,a.z-e.pos.z)?b:a),o=(e.pos.x-q.x)*q.out.x+(e.pos.z-q.z)*q.out.z>.2;e.out_=o?(e.out_||0)+dt:0;if(e.out_<2.2)return;e.out_=0;if(q.whole){sfx.play('crack',{at:q.q.position,volume:.5,rate:1.3});tear(q)}e.at(q.x-q.out.x*.7,q.z-q.out.z*.7,q.yaw+PI);e.sure=null;for(const l of e.cloths)l.first=true;e.keen_=true;if(!e.aware)s.rouse([e])}
  s.all=all;s.tick(dt=>{glow.p.set(P.pos.x,P.pos.y+2.6,P.pos.z);let n=0;for(const e of all)if(e.dead===undefined&&!e.gone_&&e.come_)outside(e,dt);for(const e of all)if(e.dead!==undefined||e.gone_)n++;if(n!==dead){for(let i=dead+1;i<=n;i++)if(i%TABLE.feed===0&&P.hp<P.maxHp){P.hp=Math.min(P.maxHp,P.hp+1);hud.float('One health')}dead=n}if(shown!==left()){shown=left();s.tell(shown?'Kill everybody who comes in':'',shown>1?`${shown} men left. Watch the paper walls.`:'One man left.')}
   for(const e of all)if(e.dead>2.4&&!e.swept_){e.swept_=true;e.keep=Math.min(e.keep??9,3.2)}})
  const kindOf=(e,n)=>{const k=n%9===0?2:n%3===0?1:0;e.rank={...e.rank,skilled:k>0};e.hp=e.max=TABLE.hp[k]}
  // Through the paper: his shadow, his arm, one bright line, and he is in the room.
  const through=async(q,wait)=>{
   q.busy=true;sent++;const [slow,fast]=TABLE.shadow,T=wait??(slow+(fast-slow)*clamp(sent/total)),side=Math.random()<.5?-1:1,e=s.foe(sent%9===0?'Duelist':'Recruit',q.x+q.out.x*1.5,q.z+q.out.z*1.5,{look:{...BLACK,robe:pick(['#23262e','#2b2622','#22282a'])},danger:0,yaw:q.yaw+PI,name:'a man in the dark',greet:''})
   kindOf(e,sent);e.draw(true);s.still(e,q.yaw+PI,true);all.push(e);let t=0;sfx.play('step_wood',{at:e,volume:.5})
   await s.until(dt=>{t+=dt;const p=clamp(t/T);q.u.who.value=side*(1-smooth(clamp(p*1.7)))*1.1;q.u.there.value=Math.min(1,q.u.there.value+dt*5);q.u.arm.value=smooth(clamp((p-.45)/.4));return p>=1})
   sfx.play('swing_light',{at:e,volume:.5});sfx.play('tear_gather',{at:e,volume:.25,rate:1.8});await s.until(dt=>(q.u.slit.value+=dt*9)>=1);tear(q);sfx.play('crack',{at:q.q.position,volume:.5,rate:1.3});q.busy=false
   s.sends(e,q.x-q.out.x*1.7,q.z-q.out.z*1.7,{speed:4.6,run:.7,near:.6});{let w=0;await s.until(dt=>e.there||e.dead!==undefined||(w+=dt)>1.1)}e.come_=e.keen_=true;if(e.dead===undefined){s.rouse([e]);e.wait=rnd(.25,.9)}}
  // Later ones use the holes that are already there.
  const hole=async()=>{const q=pick(c.sheets.filter(q=>!q.whole).sort((a,b)=>Math.hypot(b.x-P.pos.x,b.z-P.pos.z)-Math.hypot(a.x-P.pos.x,a.z-P.pos.z)).slice(0,9));if(!q)return;sent++;const e=s.foe('Recruit',q.x+q.out.x*2.4,q.z+q.out.z*2.4,{look:BLACK,danger:0,yaw:q.yaw+PI,name:'a man in the dark',greet:''});kindOf(e,sent%9?sent:1);e.draw(true);all.push(e);s.sends(e,q.x-q.out.x*1.5,q.z-q.out.z*1.5,{speed:4.4,run:.7,near:.6});let w=0;await s.until(dt=>e.there||e.dead!==undefined||(w+=dt)>1.6);e.come_=e.keen_=true;if(e.dead===undefined){s.rouse([e]);e.wait=rnd(.3,1)}}
  const free=(far=3.4)=>c.sheets.filter(q=>q.whole&&!q.busy&&Math.hypot(q.x-P.pos.x,q.z-P.pos.z)>far),jobs=[];const go=p=>{p.catch(()=>{});jobs.push(p)}
  await s.wait(1.2);let gap=0;const last=8
  while(sent<total-last){const n=s.alive(all).length,[a,b]=TABLE.most,most=a+(b-a)*clamp(sent/(total-last));if(n<most&&gap<=0){const l=free();if(l.length>last+1)go(through(l.sort((p,q)=>Math.hypot(p.x-P.pos.x,p.z-P.pos.z)-Math.hypot(q.x-P.pos.x,q.z-P.pos.z))[Math.floor(Math.random()*Math.min(l.length,9))]));else go(hole());gap=rnd(.25,.75)}gap-=await step(s)}
  // The last eight: nobody moves, and then all the paper is full of them.
  await s.until(()=>s.alive(all).length<2);await s.wait(1.5);{const l=free(2.2).sort(()=>Math.random()-.5),n=total-sent;for(let i=0;i<n;i++){if(l[i])go(through(l[i],2.6+i*.34));else go(hole())}}
  await s.until(()=>sent>=total&&!s.alive(all).length);fight.slow=.9;music.set('silent');s.tell('');await s.wait(2.6)
  // ---- somebody brings a lamp ----
  s.hold(true);await s.fade(1);for(const e of all)s.drop(e);P.draw(false);s.place(X+1.3,Z-4.1,PI+.5);P.draw(false);const y=c.sheets[0].q.position.y
  const maid=s.person({name:'a servant',x:X-1.8,z:Z+HEAD+2,yaw:PI-.7,look:dress('woman',4),work:'Idle_Lantern_Loop'});lantern(s,maid);maid.brave=true;land.torch_={p:new V(maid.pos.x+.2,y+1.4,maid.pos.z-.3),color:'#ffb064',k:.8};s.off(()=>{land.torch_=null})
  s.shot({pitch:13,yaw:-14,distance:9.6,at:new V(X+.25,y-.1,Z+HEAD+1.2),ahead:0,fog:[24,60],cut:true});await s.wait(.4);await s.fade(0);await s.wait(1.4);await s.say('table_1');await s.wait(1.6);s.shot(null);s.hold(false);land.torch_=null}
 const step=s=>{let d=0;return s.until(dt=>{d=dt;return true}).then(()=>d)}

 return {id:'table',sin:'Gluttony',host:true,name:'The Long Table',title:'The table',at:[X,Z],r:34,reach:26,leash:40,back:[X,Z+21],text:'Go to the long table',why:'You have been asked to dinner.',first:'Go to the long table first.',
  clear:[[X,Z,15],[X,Z+15,8],[X,Z-9,9]],note:'He asked me to dinner. The other guests had come the day before. When somebody lit a lamp again, his place was empty and his bowl was too.',place:build,parts:[sit,dark]}
}
