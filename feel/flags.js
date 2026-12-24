// Two flags (plan/story-2.md): before Wrath. Two armies kill each other over a field because a drum tells them to. You walk through the middle of it,
// arrows coming down out of the dark, and stop the drum. Then it is quiet, and all of them look at you.
import * as THREE from 'three'
import {Builder} from './structures.js'
import {dress} from './people.js'
import {move} from './fighter.js'
import {moves} from './player.js'
import {strew} from './graves.js'
import {Volley,rnd,clamp,pick} from './talekit.js'
import {chief,VOLLEY} from './chief.js'
import * as sfx from './sfx.js'
import * as music from './music.js'
const V=THREE.Vector3,PI=Math.PI,X=1002,Z=638
export const FLAGS={
 drum:31,             // how far the drum stands from the middle
 beat:1.18,           // seconds between two strokes
 volley:[7.5,11.5],   // seconds between two flights of arrows
 hurt:.9,             // what a flight takes when it finds you
 near:3.3,quiet:1.9}  // how close you may pass two men who fight: with your blade out or running, and otherwise
const RED={robe:'#7a2d28',accent:'#d8ccb0',hat:'#3a2a26'},BLUE={robe:'#34507a',accent:'#b9c4d0',hat:'#262d36'}
const armed=(red,i,o={})=>({...dress('hat',i),...(red?RED:BLUE),body:'#2b2826',unarmed:false,weapon:i%4===1?'spear':'katana',steel:'#cfd4d6',...o})
// u: to the side, v: towards the drum. Who fights where, and what you can stand behind.
const PAIRS=[[-7,-19],[8,-15],[-12,-10],[2,-9.5],[13,-4],[-6,-2],[7,3],[-14,5],[-1,9.5],[11,12],[-9,15],[4,18.5]]
const SHIELDS=[[-2.5,-22],[4,-16],[-4.5,-9.5],[3.2,-3.4],[-3.4,3.2],[5,8.6],[-4,13.4],[-12,-17],[13,-11],[-15,0],[15,4.4],[12.6,18.6],[-13,20]]
const chops=['Sword_Regular_A','Sword_Regular_B','Sword_Regular_C'],fallen=move([[1.35,'Death01',.15,2.39]],{stay:true,grip:0,fade:.08,loop:false})
const strike=move([[.34,'Sword_Regular_C',.18,.5],[.1,'Sword_Regular_C',.5,.66],[.6,'Sword_Regular_C',.66,1.1]],{fade:.12})

export const flags=land=>{
 const {player:P,fight,effects:fx,world,map}=land,H=(x,z)=>world.height(x,z),place=()=>land.live.get('The Two Banners')
 // The drum stands at the far end, wherever you come from.
 let A=null
 const lay=()=>{if(A!==null&&land.tale?.on)return A;A=Math.atan2(X-P.pos.x,Z-P.pos.z);const h0=map.height(X,Z);for(let k=0;k<24;k++){const a=A+(k%2?-1:1)*Math.ceil(k/2)*.26,ok=[-30,-14,14,FLAGS.drum+2].every(v=>Math.abs(map.height(X+Math.sin(a)*v,Z+Math.cos(a)*v)-h0)<1.7);if(ok){A=a;break}}return A}
 const at=(u,v)=>{const s=Math.sin(A),c=Math.cos(A);return [X+u*c+v*s,Z-u*s+v*c]},ahead=()=>(P.pos.x-X)*Math.sin(A)+(P.pos.z-Z)*Math.cos(A),aside=()=>(P.pos.x-X)*Math.cos(A)-(P.pos.z-Z)*Math.sin(A)
 const spot=(u,v,y=0)=>{const [x,z]=at(u,v);return new V(x,H(x,z)+y,z)}

 const build=c=>{
  lay();const b=c.b,put=(u,v,yaw=0)=>{const q=at(u,v);return c.at(q[0]-X,q[1]-Z,A+yaw)}
  // The drum. Both flags stand over it.
  const D=FLAGS.drum;put(0,D,PI);b.add(new THREE.CylinderGeometry(1.3,1.3,1.7,28).rotateX(PI/2),'#6e2a22',0,2,0);for(const z of [-.8,.8])b.add(new THREE.TorusGeometry(1.29,.07,6,30),'#2a2421',0,2,z);for(const x of [-1.25,1.25]){b.box(x,0,0,.24,2.5,1.5,'#4a3a2f');b.box(x,0,0,.4,.3,2.3,'#3d3129')}b.wall(0,0,1.5,1.1)
  put(-3.4,D+1.6,PI).banner('#b3322a',7.4);put(3.4,D+1.6,PI).banner('#3f6596',7.4);put(-5.6,D-1.2).brazier(true);put(5.6,D-1.2).brazier(true)
  const skin=new Builder(world,'drumskin'),[sx,sz]=at(0,D);skin.frame(sx,sz,A+PI);skin.add(new THREE.CircleGeometry(1.24,30),'#d8ccb0',0,2,.87);skin.add(new THREE.CircleGeometry(.3,20),'#8c3a2c',0,2,.885);skin.finish();c.skin=skin;c.split=()=>{if(c.skin){c.skin.remove();c.skin=null}};if(c.after)c.split()
  // Shields: planks on a prop, somebody's sign on them, somebody's arrows in them.
  for(const [i,[u,v]] of SHIELDS.entries()){put(u,v,PI+(((i*7)%5)-2)*.05);b.box(0,-.05,0,1.7,1.85,.1,i%2?'#5c4a38':'#63513e',[.17,0,0]);b.box(0,0,-.75,.1,1.2,.1,'#4a3a2f',[-.55,0,0]);b.add(new THREE.CircleGeometry(.42,22),i%2?'#b3322a':'#3f6596',0,1.12,.27,[-.17,0,0]);for(let k=0;k<4;k++)b.box(-.6+.4*k+.1*Math.sin(i+k),.5+.36*((i*3+k*2)%4)*.8,.35,.025,.025,.6,'#c4b393',[-.35+.1*k,.1*k,0]);b.wall(0,0,.85,.14)}
  // Banners that nobody holds any more, carts, spears.
  for(let i=0;i<16;i++){const a=i*2.399,r=7+i*1.35;put(Math.cos(a)*r,Math.sin(a)*r*.95-2,i).banner(i%2?RED.robe:BLUE.robe,1.5+.7*(i%3))}
  const wrecks=[[-10,-24,1.1],[17,-20,-.6],[-19,10,2.2],[18,14,.4]];for(const [u,v,y] of wrecks){put(u,v,y).cart();put(u+1.3,v+.6,y).crates(2)}for(const [u,v] of [[9,-23],[-17,-6],[17,0],[-7,24]])put(u,v,u).spears(4)
  const dead=[];for(let i=0;i<46;i++){const a=i*2.399+.4,r=4+Math.sqrt(i)*4.1,u=Math.cos(a)*r,v=Math.sin(a)*r-1;if(SHIELDS.some(q=>Math.hypot(q[0]-u,q[1]-v)<1.7)||Math.abs(v-D)<4&&Math.abs(u)<5)continue;const [x,z]=at(u,v);dead.push({k:i%4,x,y:H(x,z),z,yaw:i*1.7,color:i%2?'#6b2f2a':'#33496a'});if(i%5===0)fx.pool?.(x,H(x,z),z,1.1)}
  const lying=strew(land.scene,dead),fires=c.after?[]:wrecks.map(([u,v])=>spot(u,v,.7))
  c.tick(dt=>{for(const f of fires)if(Math.random()<dt*24)fx.flame(f,dt,{color:'#ff8a3c',core:'#ffe2a8',size:.55,rate:8})})
  c.onLeave=()=>{for(const m of lying){m.removeFromParent();m.dispose?.()}c.split()}
 }

 // ================= the two armies =================
 const war=(s,{calm=false,far=99}={})=>{
  const W={pairs:[],calm,all:()=>W.pairs.flatMap(p=>p.gone?[]:p.men.filter(q=>q.dead===undefined))};s.war=W
  PAIRS.forEach(([u,v],i)=>{if(v>far)return;const a=i*2.1+.6,[x,z]=at(u,v),men=[0,1].map(k=>{const look=armed(!k,i*2+k),q=s.person({x:x+Math.sin(a+k*PI)*.95,z:z+Math.cos(a+k*PI)*.95,yaw:a+PI+k*PI,look,work:calm?'Idle_Loop':'Sword_Regular_A'});q.red_=!k;q.draw(!calm);q.t=rnd(0,1);return q});W.pairs.push({x,z,men,t:rnd(0,1),n:i})})
  let ring=0
  s.tick(dt=>{ring-=dt;if(W.calm){sfx.bed('amb_battle',0);return}sfx.bed('amb_battle',P.dead?0:.5*clamp(1.3-Math.max(0,Math.abs(ahead())-20)/30,.15,1))
   for(const p of W.pairs){if(p.gone)continue;const d=Math.hypot(P.pos.x-p.x,P.pos.z-p.z),live=p.men.filter(q=>q.dead===undefined)
    if(!live.length){p.gone=true;continue}
    if(live.length<2){if(!p.lone){p.lone=true;live[0].set('Idle_Loop')}}
    else{p.t-=dt;if(p.t<=0){p.t=rnd(.55,1.1);const k=p.n++%2;p.men[k].set(pick(chops));p.men[1-k].set('Sword_Block');if(d<30){fx.burst(new V(p.x,H(p.x,p.z)+1.25,p.z),{count:8,color:'#ffd9a0',speed:4,life:.22});if(ring<=0){ring=.34;sfx.play('clash',{at:{pos:new V(p.x,0,p.z)},volume:.5,layer:true})}}}}
    if(!P.dead&&d<(P.drawn||P.run>.5?FLAGS.near:FLAGS.quiet)*(p.lone?1.6:1)&&s.alive().length<6)turn(s,p)}})
  s.off(()=>sfx.bed('amb_battle',0));return W}
 // Whoever comes close with a blade is one more enemy to both of them.
 const turn=(s,p)=>{p.gone=true;const l=[];for(const q of p.men){if(q.dead!==undefined)continue;const e=s.foe(q.look_.weapon==='spear'?'Spearman':'Duelist',q.pos.x,q.pos.z,{look:q.look_,yaw:q.yaw,group:'two flags '+p.n,danger:.1});s.gone(q);l.push(e)}s.rouse(l);for(const e of l)e.wait=rnd(.5,1.4);return l}
 const fell=(s,q)=>{q.bound=true;q.dead=0;q.play(fallen);sfx.play('body_fall',{at:q,volume:.5});fx.burst(q.pos.clone().setY(q.pos.y+1.1),{count:14,color:'#c22b35',speed:3,up:.8,fall:5});fx.pool(q.pos.x,q.pos.y,q.pos.z,.7)}

 // ================= the drum =================
 const drum=s=>{
  const [x,z]=at(0,FLAGS.drum-1.75),me={pos:spot(0,FLAGS.drum,2)},q=s.person({name:'the drummer',x,z,yaw:A,look:{...armed(true,7),robe:'#8a8272',accent:'#4a4038',hat:'#4a4038',bare:true,weapon:'katana',steel:'#8a6a44',size:1.12},work:'Idle_Loop'});q.always=true;q.bound=true;q.draw(true);q.goal=A;let t=.6;const D=s.drum={q,me,on:true}
  s.tick(dt=>{if(!D.on||P.dead)return;q.goal=A;if((t-=dt)<=0){t=FLAGS.beat;q.play(strike);D.hit=.36}if(D.hit!==undefined&&(D.hit-=dt)<=0){D.hit=undefined;sfx.play('thump',{at:me,volume:1.5,rate:.5,near:26,range:130,jitter:.01});sfx.play('wood',{at:me,volume:.5,rate:.45,near:16,range:90,jitter:.01});fx.ring(spot(0,FLAGS.drum-.95,2),'#d8ccb0',1.5,.28);if(P.pos.distanceTo(me.pos)<16)fight.shake=Math.max(fight.shake,.05)}});return D}
 // ================= the arrows =================
 const rain=s=>{
  let next=5.5,told=0,n=0
  const covered=from=>SHIELDS.some(([u,v])=>{const [x,z]=at(u,v),a=P.pos.x-x,b=P.pos.z-z,d=Math.hypot(a,b);if(d>2.8)return false;const e=x-from.x,f=z-from.z,l=Math.hypot(e,f);return d<.5||(a*e+b*f)/(d*l)>.3})
  const fall=(x,z,r,from)=>{
   if(Math.hypot(P.pos.x-x,P.pos.z-z)<r&&!P.dead&&!(P.safe>.35)){if(covered(from)){sfx.play('wood',{at:P,volume:1,rate:.9});fight.shake=Math.max(fight.shake,.08)}else if(P.move===moves.block){sfx.play('deflect',{at:P});fx.burst(fight.chest(P),{count:24,color:'#ffd9a0',speed:6,life:.3});P.gain?.()}else{fight.hurt({pos:from.clone(),rank:{}},FLAGS.hurt);sfx.play('stab_in',{at:P,volume:.6});fx.burst(new V(P.pos.x,P.pos.y+1.2,P.pos.z),{count:24,color:'#c22b35',speed:3.4,up:.6,fall:5})}}
   for(const e of s.alive())if(Math.hypot(e.pos.x-x,e.pos.z-z)<r*.8&&Math.random()<.45)e.struck(1.4,from,{pierce:true})
   for(const p of s.war.pairs)if(!p.gone&&Math.hypot(p.x-x,p.z-z)<r+2)for(const q of p.men)if(q.dead===undefined&&Math.random()<.3)fell(s,q)}
  const V_=new Volley(s,84,{onFall:fall})
  s.tick(dt=>{if(s.war.calm||P.dead)return;if(told>0&&(told-=dt)<=0)s.tell(...s.aim_)
   const v=ahead();if(v<-29||v>FLAGS.drum-8||Math.abs(aside())>27)return;if((next-=dt)>0)return;next=rnd(...FLAGS.volley);n++
   const from=spot((n%2?-1:1)*24,FLAGS.drum+13,2),lead=clamp(P.vel?.length?.()||0,0,5);V_.loose(from,P.pos.x+(P.vel?.x||0)*.7+rnd(-1,1),P.pos.z+(P.vel?.z||0)*.7+rnd(-1,1),{n:lead>3?34:30,r:6.4,T:2.35,h:19})
   if(n<3){told=2.6;s.tell('Get behind a shield','Arrows are coming.')}})}

 // ================= 1 · across =================
 const cross=async s=>{
  await s.enter(...at(0,-36),A);war(s);drum(s);rain(s);s.aim_=['Cross the field to the drum','They fight until it stops.'];s.tell(...s.aim_)
  const [x,z]=at(-3.6,-25),man=s.person({name:'a soldier',x,z,yaw:A+PI,look:armed(false,2,{bare:true}),work:'Sitting_Idle_Loop'});man.bound=true;fx.pool(x,H(x,z),z,.9)
  let told=false;s.tick(()=>{if(!told&&!P.dead&&s.near(x,z,6.5)&&!fight.near(P.pos,6)){told=true;s.say('flags_1').catch(()=>{})}})
  await s.until(()=>ahead()>FLAGS.drum-15&&Math.abs(aside())<17)}

 // ================= 2 · the drum =================
 const stop=async s=>{
  await s.enter(...at(0,FLAGS.drum-17),A);if(!s.war)war(s,{far:12});if(!s.drum)drum(s);s.aim_=['Cut the drum','Kill the men around it first.'];s.tell(...s.aim_)
  const men=[['Spearman',-2.4,-4.6,1],['Spearman',2.4,-4.6,0],['Duelist',-5,-2.8,0],['Duelist',5,-2.8,1],['Heavy',0,-5.6,1]].map(([k,u,v,red],i)=>s.still(s.foe(k,...at(u,FLAGS.drum+v),{look:k==='Heavy'?{robe:RED.robe,accent:RED.accent}:armed(red,i*4+(k==='Spearman'?1:2)),yaw:A+PI,group:'the drum',danger:.05}),A+PI))
  const [x,z]=at(0,FLAGS.drum-1.9);await s.used({x,z,r:3,label:'Cut the drum',when:()=>!s.alive(men).some(e=>e.pos.distanceTo(P.pos)<8)})
  s.hold(true);const c=place(),D=s.drum;P.yaw=P.goal=A;P.draw(true);P.play(moves.fall||strike);await s.wait(.3)
  D.on=false;c?.split();const m=spot(0,FLAGS.drum-.9,2);sfx.play('beam_collapse',{at:m,volume:.7,rate:.8});sfx.play('thump',{volume:1.2,rate:.38});fight.shake=.3;fight.freeze=.1;fx.slash(m,.7,{length:3.4,width:.09,color:'#fff3d8',life:.4});fx.burst(m,{count:70,color:'#d8ccb0',speed:4.4,up:1.4,fall:4,life:1})
  hush(s);D.q.bound=false;D.q.draw(false);D.q.work='Idle_Loop';D.q.follow_=new V(...((q)=>[q[0],0,q[1]])(at(16,FLAGS.drum+16)));D.q.onArrive=()=>s.gone(D.q)
  await s.wait(1.4);P.goal=A+PI;P.draw(false);s.tell('','')
  // All of them, looking at you.
  s.shot({pitch:7,yaw:A*180/PI+44,distance:9.6,at:spot(-.9,FLAGS.drum-5.2,.5),ahead:0,fog:[34,80],ease:1.2,cut:true});await s.wait(2.6);await s.say('flags_2');await s.wait(.9);s.shot(null);s.hold(false)}
 // Nothing drives them any more: they stand where they stood.
 const hush=s=>{s.war.calm=true;for(const e of s.alive())e.wait=Math.max(e.wait,2);for(const p of s.war.pairs){p.lone=true;for(const q of p.men)if(q.dead===undefined&&!p.gone){q.set('Idle_Loop');q.draw(false);q.goal=0;const u=q.update.bind(q);q.update=(dt,...a)=>{if(!q.follow_)q.face0=Math.atan2(P.pos.x-q.pos.x,P.pos.z-q.pos.z);u(dt,...a)}}}}

 // ================= 3 · both armies =================
 const both=async s=>{
  await s.enter(...at(0,FLAGS.drum-6),A+PI);music.set(null);if(!s.war){place()?.split();war(s,{calm:true});hush(s)}
  P.draw(true);const M=s.memo,near=()=>s.war.pairs.filter(p=>!p.gone&&p.men.some(q=>q.dead===undefined)).sort((a,b)=>Math.hypot(a.x-P.pos.x,a.z-P.pos.z)-Math.hypot(b.x-P.pos.x,b.z-P.pos.z))
  const come=n=>near().slice(0,n).flatMap(p=>turn(s,p)),[mx,mz]=at(0,FLAGS.drum-5.6),stand=()=>{for(const q of s.war.all())if(q.follow_){q.pos.set(q.follow_.x,H(q.follow_.x,q.follow_.z),q.follow_.z);q.follow_=null;for(const c of q.cloths)c.first=true}}
  if(!M.met){s.tell('Kill the two captains','Both armies want you now.');await s.say('flags_3');await s.done([...s.alive(),...come(2)]);M.met=true}else s.rouse()
  // The rest of them make room, all round. They stand as they come now, red beside blue, and nobody lifts a hand.
  {const all=s.war.all().map(q=>({q,a:Math.atan2(q.pos.x-mx,q.pos.z-mz)})).sort((p,q)=>p.a-q.a);let last=-9;for(const [i,o] of all.entries()){const a=Math.max(o.a,last+.3);last=a;if(i>19){s.gone(o.q);continue}const R=12.6+.9*(i%3);o.q.follow_=new V(mx+Math.sin(a)*R,0,mz+Math.cos(a)*R);o.q.onArrive=()=>{o.q.follow_=null}}}
  for(const red of [1,0]){
   if(M['captain'+red])continue
   s.tell('Kill the two captains',red?'The red one first. 0 of 2':'Now the blue one. 1 of 2');if(!red&&!s.again)await s.done(come(1))
   const [x,z]=at(red?-11:11,FLAGS.drum-9),e=s.foe('Captain',x,z,{look:{...(red?RED:BLUE),banner:red?'#c8352f':'#4b7fc0',size:1.14,asleep:[red?'#ff7a4a':'#bfe0ff',[0,.088,.136],.042,.24]},yaw:Math.atan2(P.pos.x-x,P.pos.z-z),group:'two flags',danger:0});if(M.said)e.fadeIn=.4
   await chief(s,e,{name:red?'The Red Captain':'The Blue Captain',sign:red?'赤備':'青備',title:red?'He leads the red army':'He leads the blue army',at:{x:mx,z:mz},axis:[Math.cos(A)*(red?-1:1),-Math.sin(A)*(red?-1:1)],before:stand,hp:red?17:20,school:red?'Mountain':'River',lines:[(red?'The Red Captain':'The Blue Captain')+': We were winning.'],...(red?{sin:'Wrath'}:{kit:{great:VOLLEY('#b9cfe6')}})})
   M['captain'+red]=true;P.hp=Math.min(P.maxHp,P.hp+1.5)}
  await s.done()
  // ---- nobody is left to tell them ----
  s.tell('','');P.draw(false);const rest=s.war.all();await s.wait(1.2);for(const q of rest)s.land.timers.push({t:rnd(0,1.6),r:()=>{if(s.open)land.knees.kit.drop(q)}});await s.wait(2)
  await s.say('drum_1');s.shot({pitch:4,yaw:(A+PI)*180/PI+16,distance:19,at:spot(0,FLAGS.drum,3),ahead:0,fog:[40,90],ease:1.6,cut:true});for(const q of rest){const [x,z]=at(q.red_?-44:44,rnd(-8,14));q.follow_=new V(x,0,z);q.onArrive=()=>s.gone(q)}
  await s.wait(1.6);await s.say('story_flags');await s.wait(1.2);s.shot(null);await s.wait(1)}

 return {id:'flags',sin:'Wrath',name:'The Two Banners',title:'Two flags',at:[X,Z],r:42,reach:34,back:[X,Z+36],text:'Go to the battlefield',why:'Two armies, and neither of them stops.',first:'Stop the drum first.',
  clear:[[X,Z,20],[X-18,Z-18,13],[X+18,Z-18,13],[X-18,Z+16,13],[X+18,Z+16,13],[X,Z-30,12],[X,Z+28,10],[X-30,Z,11],[X+30,Z,11]],
  note:'Two armies and one drum. Both of them were his. He let them practice on each other.',place:build,parts:[cross,stop,both]}
}
