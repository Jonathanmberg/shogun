// The opening: one film on the gold screens (gold.js), then he gets up beside his wife and his boy, says one line, and it is yours.
// Jonathan, 2026-12-22: nothing to play in the middle of it. The refusal is in the film.
import * as THREE from 'three'
import {dress,Person} from './people.js'
import {move} from './fighter.js'
import {state,save,changed,OPENING} from './state.js'
import {moves} from './player.js'
import {landAt} from './territories.js'
import {openingScreens,timeScreens} from './gold.js'
import {say} from './voice.js'
import * as music from './music.js'
const V=THREE.Vector3,PI=Math.PI
const hold=(clip,t,o)=>move([[900,clip,t,t]],{grip:0,stay:true,fade:.35,...o})
// A smooth line through road points, sampled every 25 cm, with its length so far at each sample.
function polyline(points){
 const pts=[]
 for(let i=0;i<points.length-1;i++){const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(points.length-1,i+2)],n=Math.max(2,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/.25))
  for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;pts.push([0,1].map(j=>.5*(2*b[j]+(-a[j]+c[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(-a[j]+3*b[j]-3*c[j]+d[j])*t3)))}}
 pts.push(points.at(-1));const s=[0];for(let i=1;i<pts.length;i++)s.push(s[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))
 const at=d=>{d=Math.max(0,Math.min(s.at(-1),d));let lo=0,hi=s.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(s[m]<=d)lo=m;else hi=m}
  const k=(d-s[lo])/((s[hi]-s[lo])||1),x=pts[lo][0]+(pts[hi][0]-pts[lo][0])*k,z=pts[lo][1]+(pts[hi][1]-pts[lo][1])*k
  const a=pts[Math.max(0,lo-4)],b=pts[Math.min(pts.length-1,hi+4)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return {x,z,tx:(b[0]-a[0])/l,tz:(b[1]-a[1])/l}}
 // How far along the line a point is, and how far to its side (positive is right of the way forward).
 const place=(x,z)=>{let best=0,bd=1e9;for(let i=0;i<pts.length;i+=2){const d=(pts[i][0]-x)**2+(pts[i][1]-z)**2;if(d<bd){bd=d;best=i}}const q=at(s[best]);return {s:s[best]+(x-q.x)*q.tx+(z-q.z)*q.tz,side:(x-q.x)*-q.tz+(z-q.z)*q.tx}}
 return {at,place,len:s.at(-1)}
}
export function prologue(land){
 const {hud,fight,player:P,effects:fx,world,film}=land,map=land.map,site=map.site('Hinata')
 // A few real drawn frames, so a new place is on screen before the black lifts.
 const frames=n=>new Promise(r=>{let k=0;const f=()=>++k>=n?r():requestAnimationFrame(f);requestAnimationFrame(f)})
 const wait=s=>new Promise(r=>land.timers.push({t:s,r})),until=f=>new Promise(r=>land.timers.push({f,r}))
 const turn=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z),deg=r=>r*180/PI
 // While staged, the keys do nothing and nobody attacks.
 // Every spoken line sets the pace: a voiced line lasts its clip (voice.js resolves when it ends), an unvoiced one its reading time.
 const readT=text=>1+.055*text.length
 const speak=(who,text)=>{hud.sub('','');return say({who,text,seconds:readT(text)})}
 const staged=on=>{land.staged=land.busy=P.locked=on;document.body.classList.toggle('scene',on)}
 // The road into Hinata, from far out to the well, and the square laid out along it.
 const road=(()=>{const r=map.roads.find(r=>r.name==='Hinata').points,h=q=>Math.hypot(q[0]-site.x,q[1]-site.y);return polyline(h(r[0])<h(r.at(-1))?[...r].reverse():r)})()
 // The narration lengths are read once, at boot, so the first picture never waits on them.
 const timed=timeScreens(openingScreens)
 // Every staged figure runs on a small task instead of its own habits: stand, walk somewhere, or a function.
 const direct=m=>{own(m);m.update=function(dt,pl,time,wind){
  const t=this.task||{}
  // Already on their knees when anyone sees them: no fade from standing.
  const pz=this.still_;if(pz&&!this.move){this.play(pz);this.fade=0}
  if(t.fn)t.fn.call(this,dt)
  else if(t.to){const d=new V(t.to.x-this.pos.x,0,t.to.z-this.pos.z),D=d.length()
   if(D>.08&&!t.done){const sp=Math.min(t.speed||this.pace.walk,.3+D*1.4);this.locomote(dt,{dir:d.normalize(),speed:sp,run:sp>this.pace.walk*1.3?1:0,sneak:0},undefined,.2)}
   else{this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},t.yaw??this.goal,.3);if(!t.done){t.done=true;t.then?.()}}}
  else if(this.move)this.tick(dt)
  else this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},t.yaw??this.goal,.3)
  this.animate(dt,wind,time)
  if(this.bow_){this.bow_.v+=(this.bow_.to-this.bow_.v)*Math.min(1,dt*3);const n=this.bone?.neck;if(n)n.rotation.x+=this.bow_.v}};return m}
 // Opening people are always drawn and always moving. The usual hide-when-far would reset their cloth in view.
 const own=m=>{m.always=true;m.bound=true;Object.defineProperty(m,'shown',{get:()=>m.pos.distanceTo(P.pos)<30,set(){},configurable:true});return m}
 // W A S D follow the camera (cam.js). While a scene holds the camera, they follow the scene's view.
 land.systems.push(()=>{const c=window.feel?.cam;if(land.shot&&c&&land.shot.yaw!==undefined)c.yaw=Math.atan2(Math.sin(land.shot.yaw*PI/180),Math.cos(land.shot.yaw*PI/180))})
 const ui=(()=>{const s=document.createElement('style');s.textContent=`
  body.opening #hint{bottom:12%}
  body.opening #name{font-family:"Spectral SC",serif;font-weight:400}
  /* No box behind what is said in the world. Only on the bright gold paper it needs something dark to stand on. */
  body.scene #sub p{color:#f3eee3;text-shadow:0 0 3px #000,0 1px 5px #000,0 0 10px #000,0 0 18px #000}
  body.opening #sub p,body.gold #sub p{width:fit-content;margin:6px auto;padding:6px 26px;color:#f3eee3;background:linear-gradient(90deg,#0000,#000000b8 14%,#000000b8 86%,#0000);text-shadow:0 1px 3px #000}
  body.opening #sub b.them,body.gold #sub b.them{color:#b9a49a;font-weight:500}
  #hint.broken{color:#ff8a72;border-color:#b3282c}#hint.broken b{border-color:#ff8a72}#hint.shake{animation:shake .32s}@keyframes shake{20%{transform:translateX(calc(-50% - 9px))}50%{transform:translateX(calc(-50% + 7px))}80%{transform:translateX(calc(-50% - 4px))}}`;document.head.append(s)
  return {}})()

 // ================= the opening =================
 land.begin=async()=>{
  document.body.classList.add('opening');land.quiet=true;land.frozenClock=true;staged(true);state.clock=.3;P.noDraw=true;world.reach=2
  // Straight from the title into the first picture: no splash or fade left over it.
  {const s=document.querySelector('#splash');if(s){s.classList.add('gone');s.style.display='none'}}
  hud.dark(true)
  // Where he wakes is built now, behind the black, and drawn once, so nothing waits when the film is over (PERF).
  state.flags.prologue='refused';const q=wakeAt();land.go(q.x,q.z,Math.atan2(-q.tx,-q.tz));land.stream(P.pos,true)
  {const f=window.feel;if(f?.lens){const off=[];land.scene.traverse(o=>{if(o.frustumCulled){o.frustumCulled=false;off.push(o)}});try{f.lens.render(land.scene,f.camera)}finally{for(const o of off)o.frustumCulled=true}}}
  await timed;hud.dark(false);await film.play(openingScreens)
  await worldStart()
 }

 // ---- the world ----
 // Dawn, the morning after, on open ground east of Hinata. Every direction is free.
 // He wakes at the edge of the same village, on the road out of it, with the two of them beside him.
 const OUT=13,wakeAt=()=>road.at(road.len-OUT),waking=move([[1.7,'LayToIdle',0,0],[2.1,'LayToIdle',0,1.53]],{grip:0,fade:0})
 async function worldStart(again){
  staged(true);hud.dark(true);state.flags.prologue='refused';land.clear();fight.reset()
  const q=wakeAt(),x=q.x,z=q.z
  land.go(x,z,Math.atan2(-q.tx,-q.tz));land.finishPrologue('refused',true);staged(true);document.body.classList.add('opening');land.quiet=true;P.reset();P.draw(false);state.clock=.3
  // Nobody from the village stands where the two of them lie: whoever has his place there today keeps to the other side of the well.
  {const c=land.live.get('Hinata');for(const m of c?.people||[]){if(m.pos.distanceTo(P.pos)>12)continue;for(let i=0;i<30;i++){const a=i*2.4,r=3+i*.5,p=c.free(site.x+Math.sin(a)*r,site.y+Math.cos(a)*r);if(Math.hypot(p.x-P.pos.x,p.z-P.pos.z)>14){m.at(p.x,p.z,m.yaw);m.home?.copy(m.pos);m.sure=null;for(const l of m.cloths)l.first=true;break}}}}
  const lie=[];if(!again){const s=new V(-q.tz,0,q.tx),put_=(look,u,v,yaw)=>{const p=P.pos.clone().addScaledVector(s,u).add(new V(q.tx*v,0,q.tz*v)),m=direct(new Person(land.scene,land.kit,{name:'',look,x:p.x,z:p.z,yaw,brave:true}));m.still_=hold('Death01',2.39,{fade:0});land.people.push(m);lie.push(m);fx.pool(p.x,p.y,p.z,.9);return m}
   put_(dress('woman',1,{robe:'#8d4a45'}),2.1,1.1,P.yaw+1.3);put_(dress('man',2,{size:.68,robe:'#8d4a45'}),2.2,-.35,P.yaw+1.9);P.play(waking)}
  // Nobody else is out while he gets up: the village people are drawn again when the game is yours.
  land.alone=true
  land.shot={pitch:11,yaw:deg(P.yaw)+180,distance:26,fog:[70,190],ahead:[0,1.6,0],cut:true};world.flood=1.5;await frames(14)
  // The Broken Oath starts as he does, and plays once through, on into the road. A fight there keeps the same track.
  if(!again){music.set('rise');land.timers.push({t:57,r:()=>{if(music.music.forced==='rise')music.set(null)}})}
  hud.slow(0,1.6);await wait(1.2)
  if(!again){
   // Far off, one man gets up off the ground. Then close, and he says it to nobody.
   await wait(3.2);const w=lie[1].pos;P.goal=turn(P.pos,w);await wait(1.3)
   land.shot={pitch:6,yaw:deg(turn(P.pos,w))+155,distance:5.6,fog:[14,60],ahead:[0,1.05,0],cut:true};await wait(.8)
   // He looks at them. Then away, down the road they took.
   await wait(.9);P.goal=Math.atan2(-q.tx,-q.tz);await wait(1.3)
   await speak('You','I will make them pay.');await wait(1.1)
   land.shot={pitch:11,yaw:deg(P.yaw)+180,distance:20,fog:[70,190],ahead:[0,1.6,0],cut:true};await wait(.2);hud.name('SHOGUN')
   // They stay where they are until he has gone.
   land.timers.push({f:()=>lie[0].pos.distanceTo(P.pos)>48,r:()=>{for(const m of lie){m.remove();land.people=land.people.filter(p=>p!==m)}}})}
  await wait(4.6)
  land.shot=null;world.flood=1;await wait(1.2)
  land.alone=false
  // SHOGUN stands in for the land's own banner here: the land and the village count as already announced.
  land.in_=landAt(P.pos.x,P.pos.z);land.next_=null;land.visited=map.where(P.pos.x,P.pos.z)?.name||null
  staged(false);document.body.classList.remove('opening');land.quiet=false;land.frozenClock=false;window.feel?.cam?.behind(P.yaw);state.pos=[P.pos.x,P.pos.z];changed();save()
  // The missions take over: the first Sin, the way line, the journal and the card (missions.js).
  // The Genzō card waits until the men on the road are dealt with.
  const w0=hud.cardWait;if(!again){ambushHold=true;hud.cardWait=()=>ambushHold||!!w0?.()}
  if(land.beginStory)land.beginStory();else{land.lastGoal=null;land.goalNow()}
  if(!again){land.ambushing=true;ambush().finally(()=>{ambushHold=false;hud.cardWait=w0;land.ambushing=false})}
 }
 // The first minute on the road. People running from it, one who did not, and then the men the Shogun sent.
 let ambushHold=false
 async function ambush(){
  const ahead=a=>{const q=road.at(road.len-OUT-a);return new V(q.x,0,q.z)},side=a=>{const q=road.at(road.len-OUT-a);return new V(-q.tz,0,q.tx)}
  const extra=[],person=(look,p,yaw,o={})=>{const q=direct(new Person(land.scene,land.kit,{name:o.name||'',look,x:p.x,z:p.z,yaw,brave:true}));land.people.push(q);extra.push(q);return q}
  const cleanup=()=>{for(const q of extra){q.remove();land.people=land.people.filter(p=>p!==q)}extra.length=0}
  // A man face down at the side of the road.
  const b=ahead(15).add(side(15).multiplyScalar(.7)),body=person(dress('man',2,{robe:'#5d5a4e'}),b,turn(b,ahead(30)),{name:'a dead man'});body.still_=hold('Death01',2.39)
  // Two of the Shogun's men. The first walks the road toward him; the second comes running once the fight has started.
  // The first fight on his own is a lesson: they hurt, they do not kill.
  const soldier=(k,a,v)=>{const p=ahead(a).add(side(a).multiplyScalar(v));const e=fight.spawn(k,p.x,p.z,{aware:false,yaw:turn(p,P.pos)});e.home=e.pos.clone();e.hunting=false
   e.damage=b=>Math.min(b.big?.55:.4,Math.max(0,P.hp-.9))
   e.patrol=function(dt){const d=P.pos.clone().sub(this.pos).setY(0),l=d.length();this.locomote(dt,{dir:d.normalize(),speed:this.hunting&&l>4?(this.rush?3.2:1.25):0,run:this.rush?1:0,sneak:0},Math.atan2(d.x,d.z),.25)};return e}
  const men=[soldier('Recruit',50,-.6)]
  // Hinata's people, running the other way with what they could carry.
  let t=0;const from=P.pos.clone();await until(()=>(t+=1/60)>3.5&&(t>9||P.pos.distanceTo(from)>5))
  ;[[40,-2.2,'woman',1],[42,2.4,'man',3],[44,-3,'old',2]].forEach(([a,v,k,i],n)=>{const p=ahead(a).add(side(a).multiplyScalar(v)),to=ahead(-8).add(side(-8).multiplyScalar(Math.sign(v)*(9+n*3)))
   const q=person(dress(k,i),p,turn(p,P.pos),{name:'a villager'});q.task={to,yaw:turn(p,to),speed:k==='old'?2.2:3.1}})
  await wait(2.2);speak('a villager','Soldiers. On the road.')
  await wait(3);men[0].hunting=true
  // He sees him, stops, calls it back down the road, and only then comes.
  t=0;await until(()=>(t+=1/60)>40||(t>4.5&&(men[0].dead!==undefined||men[0].pos.distanceTo(P.pos)<15)))
  const first=men[0];first.hunting=false;await wait(.3)
  await speak('Soldier','There. The Sanada.');await wait(1.4)
  hud.hint('<b>Click</b> Cut · <b>F</b> Block when the mark appears')
  if(first.dead===undefined){first.aware=true;first.wait=.6}
  let hint=true;const cut0=P.move
  t=0;let second=null;await until(()=>{t+=1/60
   if(hint&&(t>9||(P.move&&P.move!==cut0&&P.move.nth>=0))){hint=false;land.timers.push({t:1.5,r:()=>hud.hint(null)})}
   // The second one: from further up the road, running, a few seconds into the fight.
   if(!second&&(t>7||first.dead!==undefined)){second=soldier('Recruit',30,.8);second.hunting=true;second.rush=true;men.push(second)}
   if(second&&!second.aware&&second.pos.distanceTo(P.pos)<9){second.rush=false;second.aware=true;second.wait=.5}
   return t>150||P.dead||(second&&men.every(e=>e.dead!==undefined||!fight.enemies.includes(e)))})
  hud.hint(null)
  await wait(2.5);ambushHold=false;land.ambushing=false;await wait(3.5);t=0;await until(()=>(t+=1/60)>60||extra.every(q=>q.pos.distanceTo(P.pos)>45));cleanup()
 }
 // Old saves that stopped at the grave, and the morning after the last fight.
 land.grave=async again=>{
  if(!again)return worldStart()
  staged(true);hud.dark(true);land.clear();fight.reset();const a=map.site('Aoba Village'),[x,z]=state.pos||[a.x-9,a.y+7];land.go(x,z);P.reset();P.draw(false);state.clock=.24;world.rain=false
  await wait(.4);hud.slow(0,2);await wait(2);staged(false);land.quiet=false;land.frozenClock=false;land.refreshLook();land.lastGoal=null;land.goalNow();land.point('The First Shogun’s sword and armor are yours.',2);changed();save()
 }
 // Everything the rest of the game expects once the opening is over.
 land.finishPrologue=(choice,stay)=>{
  staged(false);state.flags.prologue=choice||'refused';state.opening=OPENING;world.rain=false;world.flood=1;world.reach=2;land.shot=null;land.quiet=false;land.frozenClock=false;P.noDraw=P.refuse=P.rooted=false;state.clock=.27;state.points=Math.max(state.points||0,3);land.pin=null;hud.sub('','',.01);hud.hint(null);hud.timer(null);hud.boss(null);hud.goal(null)
  document.body.classList.remove('scene','opening')
  if(!stay){land.leave('Hinata');fight.reset();const a=map.site('Aoba Village');land.go(a.x-9,a.y+7,0);P.reset();P.draw(false)}
  state.pos=[P.pos.x,P.pos.z];land.refreshLook();changed();save()
 }
}
