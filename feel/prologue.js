// The opening. A march in the rain, an order, one refusal, and the man who could have killed him and did not.
// Jonathan's order of scenes (2026-12-21): gold screens, the road, the square, I refuse, Masanori, run, the Shogun and his seven, the world.
import * as THREE from 'three'
import {dress,Person} from './people.js'
import {Fighter,move,smooth} from './fighter.js'
import {state,save,changed,OPENING} from './state.js'
import {Enemy,blows,ranks,kind} from './enemy.js'
import {tune,moves} from './player.js'
import {sins,rankOf} from './sins.js'
import {lands,landAt} from './territories.js'
import {openingScreens,afterScreens,timeScreens} from './gold.js'
import {say} from './voice.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,PI=Math.PI,{cutA,cutB,over}=blows
const hold=(clip,t,o)=>move([[900,clip,t,t]],{grip:0,stay:true,fade:.35,...o})
const kneel=hold('Fixing_Kneeling',1.56),onKnee=hold('Fixing_Kneeling',1.56,{fade:.5})
// Thrown down by the last cut, then on his back in the dirt; later he gets up, slowly, the way a beaten man does.
const knocked=move([[.83,'Hit_Knockback',0,.83],[900,'LayToIdle',0,0]],{grip:0,stay:true,fade:.12}),cutDown=move([[.12,'Sword_Attack',.27,.31],[.12,'Sword_Attack',.31,.43],[9,'Sword_Attack',.43,.43]],{stay:true,grip:1,fade:.1})
// The Shogun's own soldiers wear the army's colors, like every soldier met later.
const army=(k,o={})=>({...ranks[kind[k]].look,unarmed:false,...o})
// The old man the Shogun is. Same robes as in the last fight (finale.js).
const shogunLook=()=>({...dress('old',2),robe:'#3a2a44',body:'#1b1620',accent:'#c9a24a',steel:'#e6e0d0',trail:'#d8c9a0',weapon:'katana',unarmed:false,lite:false})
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
 const {hud,fight,player:P,effects:fx,world,film}=land,map=land.map,site=map.site('Hinata'),masa=sins.find(s=>s.sin==='Pride'),others=['Greed','Wrath','Envy','Gluttony','Sloth','Lust'].map(n=>sins.find(s=>s.sin===n))
 // A few real drawn frames, so a new place is on screen before the black lifts.
 const frames=n=>new Promise(r=>{let k=0;const f=()=>++k>=n?r():requestAnimationFrame(f);requestAnimationFrame(f)})
 const wait=s=>new Promise(r=>land.timers.push({t:s,r})),until=f=>new Promise(r=>land.timers.push({f,r}))
 const turn=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z),deg=r=>r*180/PI,RUN=tune.runAfter
 // While staged, the keys do nothing and nobody attacks.
 // One line on screen at a time: the next line replaces the last.
 const line=(who,text,s)=>{hud.sub('','');hud.sub(who,text,s)}
 // Every spoken line sets the pace: a voiced line lasts its clip (voice.js resolves when it ends), an unvoiced one its reading time.
 const mk=n=>window.__ev?.push([Date.now(),'mark',n])
 const readT=text=>1+.055*text.length
 const speak=(who,text)=>{hud.sub('','');return say({who,text,seconds:readT(text)})}
 const staged=on=>{land.staged=land.busy=P.locked=on;document.body.classList.toggle('scene',on)}
 // The road into Hinata, from far out to the well, and the square laid out along it.
 const road=(()=>{const r=map.roads.find(r=>r.name==='Hinata').points,h=q=>Math.hypot(q[0]-site.x,q[1]-site.y);return polyline(h(r[0])<h(r.at(-1))?[...r].reverse():r)})()
 const end=road.at(road.len-5),F=new V(end.tx,0,end.tz),R=new V(-F.z,0,F.x),fy=Math.atan2(F.x,F.z)
 // u runs along the march into the square, v to its right. The well of Hinata is at 0, 0.
 const L=(u,v)=>new V(site.x+F.x*u+R.x*v,0,site.y+F.z*u+R.z*v),off=(u,v)=>[F.x*u+R.x*v,F.z*u+R.z*v]
 const A=L(-4.4,1.4),RING=4.7
 // Where everyone stands in the square. Soldiers make a ring around the ground where the fight will be.
 const POST={you:[-.5,0],masa:[-1.4,3.5],giver:[-2.3,-2.6],give:[-.55,-1.25],ring:[[95,6.2],[140,6.3],[185,6.3],[228,6.2],[268,6.4]].map(([a,r])=>[A,a*PI/180,r])}
 const ringAt=([c,a,r])=>new V(c.x+(F.x*Math.cos(a)+R.x*Math.sin(a))*r,0,c.z+(F.z*Math.cos(a)+R.z*Math.sin(a))*r)
 // The soldiers stand behind the kneeling boys, swords out and held still, ready to cut: overhead (jodan) or high at the shoulder (hasso).
 // One soldier a step behind every kneeling figure, facing the way he faces: the three boys first, then the seven of their families.
 // The stances are the ones the gold screens give the commanders. A shoulder stance (hasso) only where its blade has room beside it.
 const STANCE=['jodan','hasso','jodan','hasso','jodan','hasso','jodan','hasso','jodan','hasso']
 const behind=q=>({p:new V(q.pos.x-Math.sin(q.yaw)*.8,0,q.pos.z-Math.cos(q.yaw)*.8),yaw:q.yaw})
 // Which kneeling figure each soldier stands behind: the two who came ahead, the four from the column, and four more who kept the families.
 const WATCH=[1,2],GUARD=[0,3,4,5,6,7,8,9]
 const HASSO=hold('Sword_Attack',.27,{grip:1,fade:0})
 // A villager's route counter is called leg too; staged figures have no route, so the stance's leg bend is put back.
 const ready=(m,k)=>{delete m.leg;m.draw(true);m.ready_=k;m.raised=k==='jodan'?1:0;m.still_=k==='hasso'?HASSO:null;if(m.move)m.stop(0);if(m.still_){m.play(m.still_);m.fade=0};return m}
 // The narration lengths are read once, at boot, so the first picture never waits on them.
 const timed=timeScreens(openingScreens),timedAfter=timeScreens(afterScreens)
 land.prologue=c=>{
  const at=(u,v,a=0)=>c.at(...off(u,v),a)
  at(1.5,-10.5).well();c.reserve(...off(1.5,-10.5),3);c.reserve(0,0,9);for(let u=-26;u<=-8;u+=6)c.reserve(...off(u,0),4.5)
  at(-2.2,8.4).stoneLamp();at(7.2,-7.6).stoneLamp();at(7.6,7.8).stoneLamp();at(-9.5,-6.5).stoneLamp(false)
  ;[.6,1.8,2.9,4,5.1].forEach((a,i)=>c.house(a,16,i?5:5.5,4.5));const shed=c.spot(3.4,2.8,3.45,11);if(shed)c.b.shed(3.2,2.6,2.1)
  // They are on their knees before the column gets there. The boys in front, their families facing them.
  c.folk=[['woman',2],['man',3],['woman',0],['old',0],['man',1],['woman',4],['old',1]].map(([k,i],n)=>{const p=L(7+(n%2)*.35,-4.8+n*1.6);const q=c.person({name:'a villager',look:n===3?dress('woman',1,{robe:'#8d4a45'}):dress(k,i),x:p.x,z:p.z,yaw:fy+PI+(n-3)*.06,brave:true});q.knee=true;return direct(q)})
  c.boys=[-1.75,0,1.75].map((v,n)=>{const p=L(1.7,v);const q=c.person({name:'a boy',look:dress('man',n+1,{size:n===1?.68:.8,robe:['#6b7361','#8d4a45','#746a50'][n]}),x:p.x,z:p.z,yaw:fy+(n-1)*.05,brave:true});q.knee=true;return direct(q)})
  // Two soldiers came ahead and stand over the boys.
  c.behind=[...c.boys,...c.folk].map(behind)
  const soldier=(i,n)=>{const {p,yaw}=c.behind[i];return ready(direct(c.person({name:'a soldier',look:army(n%2?'Duelist':'Recruit',{helmet:n%3!==1}),x:p.x,z:p.z,yaw,brave:true})),STANCE[i])}
  c.watch=WATCH.map(soldier);c.guard=GUARD.map((i,n)=>soldier(i,n+2))
  land.scene_=c
 }
 // Every staged figure runs on a small task instead of its own habits: stand, walk somewhere, or a function.
 const direct=m=>{own(m);m.update=function(dt,pl,time,wind){
  const t=this.task||{}
  // Already on their knees when anyone sees them: no fade from standing.
  const pz=this.still_||(this.knee&&kneel);if(pz&&!this.move){this.play(pz);this.fade=0}
  if(t.fn)t.fn.call(this,dt)
  else if(t.to){const d=new V(t.to.x-this.pos.x,0,t.to.z-this.pos.z),D=d.length()
   if(D>.08&&!t.done){const sp=Math.min(t.speed||this.pace.walk,.3+D*1.4);this.locomote(dt,{dir:d.normalize(),speed:sp,run:sp>this.pace.walk*1.3?1:0,sneak:0},undefined,.2)}
   else{this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},t.yaw??this.goal,.3);if(!t.done){t.done=true;t.then?.()}}}
  else if(this.move)this.tick(dt)
  else this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},t.yaw??this.goal,.3)
  this.animate(dt,wind,time)
  if(this.bow_){this.bow_.v+=(this.bow_.to-this.bow_.v)*Math.min(1,dt*3);const n=this.bone?.neck;if(n)n.rotation.x+=this.bow_.v}};return m}
 // Cloth falls into place before anyone sees it, so nothing whips after a cut.
 const settle=(list,steps=50)=>{for(const m of list){for(let i=0;i<steps;i++)m.animate(1/60,new V(),i/60);m.finish()}}
 // Opening people are always drawn and always moving. The usual hide-when-far would reset their cloth in view.
 const own=m=>{m.always=true;m.bound=true;Object.defineProperty(m,'shown',{get:()=>m.pos.distanceTo(P.pos)<30,set(){},configurable:true});return m}
 // The camera's focus jumps with the player, so a staged shot does not drift while it catches up.
 const put=(m,p,yaw)=>{m.at(p.x,p.z,yaw);m.speed=0;m.vel.set(0,0,0);m.home?.copy(m.pos);if(m===P)window.feel?.focus?.copy(P.pos)}
 const shot=o=>{land.shot={fog:[26,60],ease:.6,...o}}
 // A camera that looks at a point in the world, whatever the player is doing. The point is kept every frame.
 const focus=()=>window.feel?.focus||P.pos
 const look=(target,{yaw,pitch=30,distance=16,cut=true,ease,fog}={})=>{const f=focus();shot({pitch,yaw,distance,cut,ease,fog,target:target.clone(),ahead:[target.x-f.x,(target.y||0)+.2,target.z-f.z]})}
 land.systems.push(()=>{const s=land.shot;if(!s?.target)return;const f=focus();s.ahead=[s.target.x-f.x,(s.target.y||0)+.2,s.target.z-f.z];if(s.cut&&s.once)s.cut=false;s.once=true})
 // W A S D follow the camera (cam.js). While a scene holds the camera, they follow the scene's view.
 land.systems.push(()=>{const c=window.feel?.cam;if(land.shot&&c&&land.shot.yaw!==undefined)c.yaw=Math.atan2(Math.sin(land.shot.yaw*PI/180),Math.cos(land.shot.yaw*PI/180))})
 const camYaw=dir=>deg(Math.atan2(dir.x,dir.z))
 const ui=(()=>{const s=document.createElement('style');s.textContent=`
  #refuse{position:fixed;left:50%;top:80%;transform:translate(-50%,-50%);display:flex;align-items:center;gap:20px;padding:18px 40px 18px 22px;background:#060b0cf0;border:1px solid #c9c2ae;color:#f2ede0;font:400 34px/1 "Spectral SC",Copperplate,serif;letter-spacing:6px;cursor:pointer;opacity:0;transition:opacity .35s,background .15s;z-index:30;text-align:center}
  #refuse.on{opacity:1}#refuse:hover{background:#1b2626}#refuse b{font:400 16px/1 "Game Mono",Menlo,monospace;letter-spacing:0;border:1px solid #e6e3d6;padding:4px 9px;color:#e6e3d6}#refuse.gone{transition:opacity .12s;opacity:0}
  #card{position:fixed;left:7%;right:auto;bottom:24%;max-width:40%;text-align:left;pointer-events:none;z-index:25;opacity:0}#card.on{opacity:1}
  #card b{display:block;font:400 44px/1.1 "Spectral SC",Copperplate,serif;letter-spacing:10px;color:var(--c);text-shadow:0 2px 14px #000,0 0 40px #000}
  #card span{display:block;margin-top:10px;font:400 16px/1.4 "Spectral SC",Copperplate,serif;letter-spacing:4px;color:#d8d2c4;text-shadow:0 1px 6px #000}
  body.opening #hint{bottom:12%}
  body.opening #name{font-family:"Spectral SC",serif;font-weight:400}
  body.opening #sub p,body.scene #sub p{width:fit-content;margin:6px auto;padding:6px 26px;color:#f3eee3;background:linear-gradient(90deg,#0000,#000000b8 14%,#000000b8 86%,#0000);text-shadow:0 1px 3px #000}
  body.opening #sub b.them,body.scene #sub b.them{color:#b9a49a;font-weight:500}
  #hint.broken{color:#ff8a72;border-color:#b3282c}#hint.broken b{border-color:#ff8a72}#hint.shake{animation:shake .32s}@keyframes shake{20%{transform:translateX(calc(-50% - 9px))}50%{transform:translateX(calc(-50% + 7px))}80%{transform:translateX(calc(-50% - 4px))}}`;document.head.append(s)
  return {}})()
 // One button in the middle of the screen. It is the only thing that works.
 const refuse=()=>new Promise(r=>{
  const b=document.createElement('button');b.id='refuse';b.innerHTML='<b>E</b>I refuse';document.body.append(b);requestAnimationFrame(()=>b.classList.add('on'))
  const done=e=>{if(e.type==='keydown'&&(e.repeat||!['KeyE','Enter','Space'].includes(e.code)))return;e.preventDefault();e.stopImmediatePropagation();removeEventListener('keydown',done,true);b.removeEventListener('click',done);b.classList.add('gone');setTimeout(()=>b.remove(),200);r()}
  b.addEventListener('click',done);addEventListener('keydown',done,true)})
 // Warm lights for the staged shots. All made at once behind the gold screens, so no shader is rebuilt in view.
 // Only two real lights (PERF: every lit pixel pays for each one). The shots still ask for up to six by slot; the two that matter
 // get them: torches first, then the most recently set, then the brightest. The flames themselves glow on their own.
 const glow=[],want=[];let asked=0
 const lights=on=>{if(on&&!glow.length)for(let i=0;i<2;i++){const l=new THREE.PointLight('#ffc890',0,9,1.5);land.scene.add(l);glow.push(l)}
  if(!on){for(const l of glow)land.scene.remove(l);glow.length=0;want.length=0}}
 const assign=()=>{const on=want.filter(w=>w&&w.v>0).sort((a,b)=>(b.torch-a.torch)||(b.at-a.at)||(b.v-a.v))
  glow.forEach((l,k)=>{const w=on[k];if(!w){l.intensity=0;return}l.position.copy(w.p);l.intensity=w.v;l.distance=w.d;l.color.set(w.color)})}
 const lit=(i,p,v=30,d=9,color='#ffc890',torch=false)=>{const w=want[i]||={p:new V()}
  w.p.copy(p);w.v=v;w.d=d;w.color=color;w.torch=torch?1:0;w.at=torch?0:++asked;assign()}
 const dim=()=>{for(const w of want)if(w)w.v=0;assign()}
 // The name of a commander under his face.
 const card=(name,small,color)=>{let d=document.querySelector('#card');if(!d){d=document.createElement('div');d.id='card';d.innerHTML='<b></b><span></span>';document.body.append(d)}
  if(!name){d.classList.remove('on');return}d.style.setProperty('--c',color);d.children[0].textContent=name;d.children[1].textContent=small;d.classList.add('on')}

 // ================= the opening =================
 land.begin=async()=>{
  document.body.classList.add('opening');land.quiet=true;land.frozenClock=true;world.rain=true;state.clock=.93;P.noDraw=true;world.reach=2
  const c0=()=>land.scene_
  // The column halts with the square in front of it.
  const STOP=road.len-12.5,START=Math.max(1,STOP-24)
  const s0=road.at(START);land.pin='Hinata';land.go(s0.x,s0.z,Math.atan2(s0.tx,s0.tz));land.stream(P.pos,true)
  // Straight from the title into the first picture: no splash or fade left over it.
  {const s=document.querySelector('#splash');if(s){s.classList.add('gone');s.style.display='none'}}
  lights(true);hud.dark(true)
  // The column and its torches are made now, behind the black, so their shaders are built with the rest (PERF).
  const c=c0(),dressed=[army('Duelist',{helmet:true}),army('Recruit'),army('Recruit',{helmet:true}),army('Duelist'),army('Recruit',{helmet:true})]
  // Masanori leads. The other six walk in two files behind him, a torch on each side, and Yukimura closes the column, so he is never hidden.
  const slots=[[3.4,0],[.6,2.9],[.6,-2.9],[1.9,-1.25],[1.9,1.25],[.2,1.45],[.2,-1.45],[-1.5,1.65],[-1.5,-1.65]],you=[-3.2,0]
  const slotAt=(s,[a,b])=>{const q=road.at(s+a);return new V(q.x-q.tz*b,0,q.z+q.tx*b)}
  const men=slots.map(([a,b],i)=>{const q=slotAt(START,[a,b]);const m=c.person({name:i?i<3?'a soldier':others[i-3].name:'Masanori',look:i?i<3?dressed[i-1]:{...others[i-3].look}:{...masa.look},x:q.x,z:q.z,yaw:Math.atan2(s0.tx,s0.tz),brave:true});return direct(m)}),mas=men[0],soldiers=men.slice(1,3),pack=men.slice(3)
  // Two of them carry torches. The light is on their faces and on Masanori's back; Hinata's lamps come up ahead.
  const torches=soldiers.map(m=>torch(m))
  // Draw the square once, hidden under the black, with nothing culled: every shader with its lamps is built now and not in the first shot (PERF).
  {const f=window.feel;if(f?.lens){const off=[];land.scene.traverse(o=>{if(o.frustumCulled){o.frustumCulled=false;off.push(o)}});try{f.lens.render(land.scene,f.camera)}finally{for(const o of off)o.frustumCulled=true}}}
  await timed;hud.dark(false);await film.play(openingScreens)
  // ---- the road ----
  P.sheath.visible=false;for(const h of P.hilt)h.visible=false
  const me=slotAt(START,you);put(P,me,Math.atan2(s0.tx,s0.tz));land.stream(P.pos,true);window.feel?.cam?.behind(P.yaw)
  settle([...men,P,...c.folk,...c.boys,...c.watch,...c.guard])
  document.body.classList.add('scene');hud.dark(false)
  // The march walks at a man's walking pace. Nobody runs.
  tune.runAfter=1e9
  let ref=START,lead=0,clock=0,moved=false,from=P.pos.clone(),idle=0,turnBack=0,told=0,lastTold=0
  const step=(m,slot,dt)=>{const T=slotAt(ref,slot),q=road.at(ref),ex=T.x-m.pos.x,ez=T.z-m.pos.z,vx=q.tx*lead+ex*1.3,vz=q.tz*lead+ez*1.3,v=Math.hypot(vx,vz),top=m.pace.walk*1.25
   if(lead<.05&&(Math.hypot(ex,ez)<.15||v<.16))m.locomote(dt,{dir:m.dir,speed:0,run:0,sneak:0},m===men[0]&&turnBack>0?turn(m.pos,P.pos):Math.atan2(q.tx,q.tz),m===men[0]?.6:.3)
   else{const k=Math.min(1,top/v);m.locomote(dt,{dir:new V(vx,0,vz).normalize(),speed:v*k,run:0,sneak:0},undefined,.25)}}
  men.forEach((m,i)=>m.task={fn(dt){step(this,slots[i],dt)}})
  hud.task('');land.timers.push({t:1.2,r:()=>{if(!moved)hud.hint('<b>W A S D</b> Walk')}})
  const ahead0=road.at(START),march={pitch:12,yaw:camYaw(new V(-ahead0.tx,0,-ahead0.tz)),distance:10.6,target:new V(ahead0.x,1,ahead0.z),ahead:[0,1.2,0],ease:.5,fog:[18,75],cut:true};land.shot=march
  // At the edge of the village a woman pulls her boy in off the road.
  const M0=L(1.2,-9.6),S0=L(-2.6,-5.6),mother=direct(c.person({name:'a villager',look:dress('woman',3),x:M0.x,z:M0.z,yaw:turn(M0,S0),brave:true}))
  const son=direct(c.person({name:'a boy',look:dress('man',2,{size:.66,robe:'#6d6656'}),x:S0.x,z:S0.z,yaw:turn(S0,road.at(START)),brave:true}))
  lit(4,L(-1,-7.4).setY(P.pos.y+3.2),10,9,'#ffc080')
  settle([mother,son]);let called=false
  const ROAD=[[.04,'He knew this road. He was born at the end of it.'],[.34,'His wife was there. So was his son.'],[.66,'Nobody had told him why they were going.']];let said=0,telling=false
  await until(()=>{
   const dt=1/60;clock+=dt
   // Low, behind the whole column, on its middle. It turns with the road.
   {const q=road.at(Math.min(ref+2,STOP)),m=road.at(ref-.9),want=camYaw(new V(-q.tx,0,-q.tz)),d=((want-march.yaw+540)%360)-180;march.yaw+=d*Math.min(1,dt*1.5);march.target.set(m.x,1,m.z);if(clock>.05)march.cut=false}
   // The road is told as they walk it: three lines, each at its own stretch of the road.
   if(said<ROAD.length&&!telling&&ref>START+(STOP-START)*ROAD[said][0]&&clock>1.2){telling=true;Promise.resolve(speak('',ROAD[said++][1])).then(()=>telling=false)}
   for(const t of torches)t.burn(dt)
   lit(3,L(.5,0).setY(P.pos.y+3),Math.min(14,Math.max(0,(ref-START-4)*1.1)),22,'#ffb070')
   if(!called&&ref>STOP-12){called=true;mother.task={to:S0.clone().lerp(M0,.12),speed:2.8,then(){son.task={to:L(2.6,-12.6),speed:2.5};mother.task={to:L(3.2,-13),speed:2.5}}}}
   // The column keeps pace with him and waits when he falls behind. He cannot leave it.
   const p=road.place(P.pos.x,P.pos.z),lag=(ref+you[0])-p.s,want=clock<1.2||ref>=STOP?0:P.pace.walk*(1-smooth((lag-.7)/1.6))*Math.min(1,.2+(STOP-ref)/2.2)
   lead+=(want-lead)*Math.min(1,dt*2.2);ref=Math.min(STOP,ref+lead*dt)
   const side=Math.max(-3.4,Math.min(2.2,p.side)),far=Math.max(ref+you[0]-5,Math.min(p.s,ref+you[0]+1.4))
   if(side!==p.side||far!==p.s){const q=road.at(far),k=.35;P.pos.x+=(q.x-q.tz*side-P.pos.x)*k;P.pos.z+=(q.z+q.tx*side-P.pos.z)*k}
   if(!moved&&P.pos.distanceTo(from)>2.5){moved=true;hud.hint(null)}
   // He stands still: the hint comes back after six seconds, and three seconds later Masanori turns round. "Walk."
   idle=P.speed<.4&&clock>1.2&&ref<STOP-.5?idle+dt:0;turnBack=Math.max(0,turnBack-dt)
   if(idle>6&&document.querySelector('#hint').hidden)hud.hint('<b>W A S D</b> Walk')
   if(idle>9&&told<2&&(!told||clock-lastTold>12)){told++;lastTold=clock;turnBack=3.2;land.timers.push({t:.5,r:()=>speak('Masanori','Walk.')})}
   return ref>=STOP-.02&&lead<.05&&clock>3})
  hud.hint(null);await wait(.3)
  for(const t of torches)t.out();lit(4,new V(),0);for(const q of [mother,son]){q.remove();land.people=land.people.filter(p=>p!==q)}land.shot=null
  // ---- the square ----
  staged(true);tune.runAfter=RUN;if(P.move)P.stop(.1);P.speed=0
  const giver=soldiers[1]
  put(P,L(...POST.you),fy);put(mas,L(...POST.masa),turn(L(...POST.masa),L(1.6,0)));put(giver,L(...POST.giver),turn(L(...POST.giver),L(...POST.give)))
  put(soldiers[0],ringAt([A,PI,8.6]),fy)
  // The six stand round him in a half ring, behind him and to both sides. He is one of them.
  pack.forEach((m,i)=>{const p=ringAt([A,[108,142,170,200,232,262][i]*PI/180,5.7]);put(m,p,turn(p,L(1.7,0)))});for(const m of men)m.task={yaw:m.yaw}
  settle([...men,P]);land.glance(P.pos,.01)
  // A wide look at the square: the families, their boys in front, the soldiers between them and the road.
  // Low, from behind Yukimura's shoulder, the way the game's own camera sees (pitch about 17).
  const W1=L(2.4,.4).setY(.2);look(W1,{yaw:camYaw(F.clone().negate().applyAxisAngle(new V(0,1,0),.42)),pitch:16,distance:17,fog:[28,70]})
  // The boys stand out: a lamp over them.
  lit(2,L(1.7,0).setY(P.pos.y+3.4),18,8)
  const boy=c.boys[1]
  await wait(1.6);mas.task={to:L(-.6,3.1),yaw:turn(L(-.6,3.1),L(1.7,0)),speed:1}
  // The boys, close, from the families' side: three of them on their knees under the lamp.
  await wait(1.1);look(L(1.7,0).setY(-.25),{yaw:camYaw(F.clone().add(R.clone().multiplyScalar(-.2))),pitch:12,distance:5.6,fog:[10,40]});await wait(.4)
  await speak('Masanori','The boys.');await wait(.35)
  await wait(1)
  look(L(7.2,0).setY(-.1),{yaw:camYaw(F.clone().negate().add(R.clone().multiplyScalar(.2))),pitch:12,distance:6.2,fog:[10,40]});lit(1,L(6.6,0).setY(P.pos.y+2.8),16,7);await wait(2.1)
  // A soldier brings a sword. Yukimura takes it.
  const blade=giveSword(giver,P)
  look(L(-.6,.45),{yaw:camYaw(F.clone().multiplyScalar(-.95).add(R.clone().multiplyScalar(-.3))),pitch:15,distance:10})
  giver.task={to:L(...POST.give),yaw:turn(L(...POST.give),P.pos),speed:1.05};await until(()=>giver.task.done)
  P.goal=turn(P.pos,giver.pos);await wait(.35);blade.offer=1;await wait(.75)
  await blade.take();await wait(.35)
  const back=ringAt([A,PI*1.08,8.6]);giver.task={to:back,yaw:turn(back,A),speed:1.1}
  P.goal=fy;await wait(1.1)
  // The boys, from their families' side, lit by a torch. Yukimura behind them with the sword. The middle boy bows his head.
  lit(0,L(3.4,.6).setY(P.pos.y+2.2),22,7);lit(1,L(-.2,-1.2).setY(P.pos.y+2.6),10,7)
  look(L(1.6,.1).setY(-.25),{yaw:camYaw(F.clone().add(R.clone().multiplyScalar(.12))),pitch:11,distance:5.3,fog:[10,40]})
  mas.task={yaw:turn(mas.pos,L(1.7,0))};await wait(.9)
  const order=speak('Masanori','Take their heads.');await wait(.5)
  await wait(.45);boy.bow_={v:0,to:.8}
  await order;await wait(.8)
  // The order stands. Over Yukimura's shoulder, the button in the middle.
  look(L(.3,1.2).setY(-.3),{yaw:camYaw(F.clone().multiplyScalar(-.35).add(R.clone().multiplyScalar(-.94))),pitch:16,distance:12})
  mas.task={yaw:turn(mas.pos,P.pos)};hud.sub('','');await wait(.4)
  let asked=false;const again=(async()=>{await wait(12);if(!asked)speak('Masanori','Now.')})()
  await refuse();asked=true
  // ---- he refuses ----
  P.goal=turn(P.pos,mas.pos);await wait(.55)
  // He says why. The two of them, together: the boy in front, his mother behind him.
  const mine=turn(P.pos,mas.pos);boy.bow_={v:.8,to:0}
  look(L(3.6,0).setY(-.2),{yaw:camYaw(F.clone().negate().add(R.clone().multiplyScalar(.5))),pitch:12,distance:7.4,fog:[10,40]})
  await speak('You','Don\u2019t touch my wife or son.');await wait(.35)
  look(P.pos.clone().lerp(mas.pos,.5).setY(.1),{yaw:camYaw(F.clone().multiplyScalar(.7).add(R.clone().multiplyScalar(-.7))),pitch:9,distance:7,fog:[12,46]});P.goal=mine;await wait(.45)
  await speak('Masanori','Traitors and their family die.');await wait(.3)
  // All seven step in. Masanori is the real one, with the moves the player will meet again thirty hours later; the other six cut with him.
  const shell=(q,m,patterns,o={})=>{const k=fight.spawn({...rankOf(q),patterns,...o},m.pos.x,m.pos.z,{aware:false,yaw:m.yaw});k.trail.mesh.material.color.set(q.look.trail||'#ff8c70');k.noCounter=true;k.draw(false);k.at(m.pos.x,m.pos.z,m.yaw);k.home=k.pos.clone();settle([k],25);land.kill_(m)
   k.patrol=function(dt){this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},turn(this.pos,P.pos),.25)}
   // They take no wound and every cut meets a blade.
   k.struck=function(d,from,o){const was=this.slowed;this.slowed=false;const r=Enemy.prototype.struck.call(this,0,from,{...o,lethal:false,pierce:false,heavy:false,holy:false,third:false});this.slowed=was;this.hp=this.max;return r==='hit'?'blocked':r}
   return k}
  const e=shell(masa,mas,[[cutA(.62,{next:.45}),cutB(.58,{big:true})],[cutB(.6,{next:.8}),cutA(.55)]],{rest:[.95,1.55],pace:2})
  const six=pack.map((m,n)=>shell(others[n],m,[[cutA(.6)],[cutB(.62)]],{rest:[.5,1.3],pace:2.4,boss:false,sin:undefined})),all=[e,...six]
  const fightShot=(far=1)=>{const mid=P.pos.clone().lerp(A.clone().setY(P.pos.y),.35)
   shot({pitch:23,yaw:land.shot?.yaw??fy0,distance:15.5*far,ahead:[mid.x-focus().x,.15,mid.z-focus().z],ease:.45,fog:[26,62]})}
  const fy0=camYaw(F.clone().multiplyScalar(-.8).add(R.clone().multiplyScalar(-.6)));land.shot=null;fightShot();land.shot.cut=true;land.shot.yaw=fy0
  // One after another, seven swords come out.
  await wait(.5);for(const k of all){k.draw(true);fx.slash(k.pos.clone().setY(k.pos.y+1.2),.2,{length:1.8,width:.05,life:.25,color:k.trail.mesh.material.color.getStyle()});await wait(.17)}await wait(.35)
  // ---- the fight ---- it lasts a few breaths. Nobody wins this one.
  P.noDraw=false;if(!P.drawn)P.draw(true);P.calmFor=0;P.hp=P.maxHp;staged(false);document.body.classList.remove('scene')
  for(const k of all){k.aware=true;k.wait=.5+Math.random()*.8}e.wait=.4;hud.sub('','');hud.hint('<b>Click</b> Cut · <b>F</b> Block when the mark appears')
  const block0=fight.block;let broken=false,phase=0,t=0,hits=0
  for(const k of all)k.damage=b=>{const keep=phase?.35:1.1,d=Math.min(.8,Math.max(0,P.hp-keep));if(phase)hits++;return d}
  const pen=(q,r=RING)=>{const x=q.pos.x-A.x,z=q.pos.z-A.z,l=Math.hypot(x,z);if(l>r){q.pos.x=A.x+x/l*r;q.pos.z=A.z+z/l*r}}
  const stay=()=>{fightShot();pen(P);for(const k of all)pen(k,RING+1.2);P.calmFor=0;if(P.dead){P.dead=false;P.hp=.35;P.stop(.2)}}
  await until(()=>{t+=1/60;stay();return t>5.5||(t>2.6&&P.hp<=1.4)})
  // ---- the guard breaks ----
  phase=1;hud.hint(null)
  const refused=()=>{hud.pain();return false}
  const breakGuard=()=>{if(broken)return;broken=true;const at=P.pos.clone().setY(P.pos.y+1.3);fx.burst(at,{count:46,color:'#ffd9c4',speed:7});for(const a of [.9,-.5,1.7])fx.slash(at,a,{length:2.4,width:.09,life:.22,color:'#ffffff'});fight.shake=.26;fight.freeze=.16}
  fight.block=refused;if(P.move===moves.block)P.stop(.1)
  e.pattern=null;if(e.move)e.stop(.15);e.wait=.2;e.begin([over(.6,{big:true})])
  const strike0=e.onContact;e.onContact=function(m){strike0?.call(this,m);breakGuard()}
  t=0;await until(()=>{t+=1/60;stay();if(!broken&&t>1.3){breakGuard();fight.hurt(e,Math.min(1,Math.max(0,P.hp-.8)));hits++}return broken&&t>.75})
  e.onContact=strike0
  // ---- on the ground ----
  staged(true);hud.hint(null);fight.block=block0
  for(const k of all){k.aware=false;k.pattern=null;if(k.move)k.stop(.35);k.wait=99}
  P.release();P.poise(false);P.queued=null;if(P.move)P.stop(.2);P.hp=.35
  // The last cut throws him down, on his back in the dirt, between them and the two on their knees.
  const wife=c.folk[3],kid=c.boys[1],W0=L(1.7,0),fall=P.pos.clone()
  P.goal=P.yaw=turn(P.pos,W0)+PI;P.play(knocked);fight.shake=.18;fx.burst(P.pos.clone().setY(P.pos.y+.2),{count:18,color:'#8a7a62',speed:2.2,up:.6,size:.06,life:.7,fall:-6});hud.boss(null)
  // Two of the seven go to his family. The rest stand round him so he has to see it.
  const walkTo=(k,to,face,sp=1.15)=>{k.patrol=function(dt){const d=to.clone().sub(this.pos).setY(0),l=d.length();this.locomote(dt,{dir:l>.05?d.normalize():this.dir,speed:l>.18?Math.min(sp,.3+l*1.5):0,run:0,sneak:0},l>.18?undefined:face(),.22)}}
  const at_=q=>()=>turn(q.pos,W0)
  const [genzo,isamu]=six;  const wide=R.clone(),toW=W0.clone().sub(fall).setY(0).normalize(),sd=new V(-toW.z,0,toW.x)
  ;[e,...six.slice(2)].forEach((k,n)=>{const a=[2.7,3.9,-2.9,-4,5][n%5],to=fall.clone().addScaledVector(sd,a).addScaledVector(toW,1.2+(n%3)*.9);k.stand_=to})
  // They take their places on the cut, never across the lens: five wide of him, two behind the boy, close enough to step in.
  const places=()=>{for(const k of [e,...six.slice(2)]){k.at(k.stand_.x,k.stand_.z,turn(k.stand_,k===e?P.pos:W0));walkTo(k,k.stand_,()=>turn(k.pos,k===e?P.pos:W0),1)}
   const far=(k,s)=>{const p=W0.clone().addScaledVector(toW,2.6).addScaledVector(sd,s*1.7);k.at(p.x,p.z,turn(p,W0));walkTo(k,W0.clone().addScaledVector(toW,.75).addScaledVector(sd,s*.95),()=>turn(k.pos,W0),.9)};far(genzo,1);far(isamu,-1);settle(all,20)
   for(const q of [...c.watch,...c.guard])if(q.pos.distanceTo(W0)<4.2)q.root.visible=false}
  // Low, just behind his head: him on the ground, and past him the boy.
  const low=(k=1)=>look(fall.clone().lerp(W0,.55).setY(-.35),{yaw:camYaw(toW.clone().negate().addScaledVector(sd,.16)),pitch:9,distance:8.6*k,fog:[14,46]})
  lit(0,W0.clone().setY(P.pos.y+2.6),20,8,'#ffc080',true);lit(1,fall.clone().setY(P.pos.y+2.4),6,6)
  await wait(1.1);places();low()
  // His wife gets to the boy before they do.
  wife.knee=false;if(wife.move)wife.stop(.35);const hold_=L(2.12,-.02);wife.task={to:hold_,yaw:turn(hold_,W0),speed:3,then(){wife.knee=true}}
  await wait(3.1)
  await speak('Masanori','Now.')
  for(const k of [genzo,isamu]){k.raised=1;k.draw(true)}
  await wait(1.15)
  // The swords come down and the picture is gone before they land.
  for(const k of [genzo,isamu]){k.raised=0;k.play(cutDown)}
  await wait(.3);hud.dark(true);sfx.play('stab_in',{volume:.7});await wait(.28);sfx.play('stab_in',{volume:.55,rate:.9})
  await wait(1.9)
  // ---- they leave ----
  // The boys who were strong enough are gone with the soldiers. The two of them lie where they knelt.
  for(const q of [...c.watch,...c.guard,...men.filter(m=>m!==mas),c.boys[0],c.boys[2]])if(land.people.includes(q))land.kill_(q)
  for(const q of c.folk)if(q!==wife)q.bow_={v:.7,to:.7}
  const flat=q=>{q.task={};q.knee=false;q.still_=hold('Death01',2.39,{fade:0});if(q.move)q.stop(0)}
  put(kid,W0,fy+1.2);put(wife,L(2.2,.35),fy-1.5);flat(kid);flat(wife);settle([kid,wife],40)
  fx.pool(W0.x,P.pos.y,W0.z,1.1);fx.pool(L(2.2,.35).x,P.pos.y,L(2.2,.35).z,1.1)
  const gone=n=>fall.clone().addScaledVector(toW,-16-n*1.4).addScaledVector(sd,(n%2?1:-1)*(1.7+(n%3)*.8))
  all.forEach((k,n)=>{k.stop(0);k.raised=0;k.draw(false);const s=n?fall.clone().addScaledVector(sd,(n%2?1:-1)*(1.6+(n%3)*.7)).addScaledVector(toW,1.6-n*.9):fall.clone().addScaledVector(sd,-1.15).addScaledVector(toW,.5);k.at(s.x,s.z,turn(s,gone(n)));if(n)walkTo(k,gone(n),()=>k.goal,1.2);else k.patrol=function(dt){this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},turn(this.pos,P.pos),.2)}})
  settle(all,20);lit(0,W0.clone().setY(P.pos.y+2.6),13,7,'#ffc080',true)
  // From past the two of them, along the ground: him, and the seven walking off into the rain.
  look(fall.clone().lerp(W0,.42).setY(-.3),{yaw:camYaw(toW.clone().addScaledVector(sd,.42)),pitch:10,distance:9.4,fog:[16,44]})
  await wait(.3);hud.slow(0,1.4);await wait(2.8)
  await speak('Masanori','Only because you are a Sanada… I let you go.');await wait(.6)
  walkTo(e,gone(0),()=>e.goal,1.15);await wait(4.2)
  // Nobody is left. He turns his head to them, and does not get up.
  look(fall.clone().lerp(W0,.5).setY(-.45),{yaw:camYaw(toW.clone().negate().addScaledVector(sd,.55)),pitch:7,distance:6.6,fog:[12,40]});for(const k of all)k.root.visible=false
  await wait(4.2);hud.slow(1,2);await wait(2.3)
  // ---- black, then the gold screens again: what the Shogun did that night ----
  staged(true);tune.runAfter=RUN;window.feel?.held?.clear();fight.reset();land.pin=null;land.leave('Hinata');land.shot=null
  await timedAfter;hud.dark(false);await film.play(afterScreens)
  await worldStart()
 }

 // A torch in a soldier's left hand: a pole, a flame that never holds still, and the light it throws.
 let torchN=0
 function torch(m){
  const n=torchN++%3,pole=new THREE.Mesh(new THREE.CylinderGeometry(.025,.03,.95,6),new THREE.MeshStandardMaterial({color:'#3b2a1c',roughness:1}))
  const flame=new THREE.Mesh(new THREE.ConeGeometry(.055,.2,7),new THREE.MeshBasicMaterial({color:'#ff9a40'}))
  land.scene.add(pole,flame);let t=Math.random()*9,ember=0
  const hand=()=>(m.bone.handL||m.bone.spine003).getWorldPosition(new V())
  const o={burn(dt){t+=dt;const h=hand(),top=h.clone().add(new V(0,.62,0))
    pole.position.copy(h).add(new V(0,.22,0));flame.position.copy(top).add(new V(0,.08,0));const f=1+.18*Math.sin(t*17)+.12*Math.sin(t*29+1);flame.scale.set(1,f,1)
    lit(n,top.clone().add(new V(0,.15,0)),9*f,9,'#ffb070',true)
    if((ember-=dt)<0){ember=.09+Math.random()*.08;fx.burst(top.clone().add(new V(0,.25,0)),{count:1,color:'#ffb060',speed:.5,up:1.4,size:.05,life:.6,fall:-1.5})}},
   out(){land.scene.remove(pole,flame);pole.geometry.dispose();flame.geometry.dispose();lit(n,new V(),0,9,'#ffb070',true)}}
  return o
 }
 // A soldier carries a sword across his forearms and holds it out. Yukimura takes it by the grip.
 function giveSword(g,to){
  const s=P.sword.clone(true);s.visible=true;s.matrixAutoUpdate=true;s.scale.setScalar(P.size||1);s.traverse(o=>o.visible=true);land.scene.add(s)
  const o={offer:.35,w:.35,reach:0,held:false}
  const frame=(f,hand)=>{const f0=new V(Math.sin(f.yaw),0,Math.cos(f.yaw)),r=new V(-f0.z,0,f0.x),chest=f.bone.spine003.getWorldPosition(new V());return {f:f0,r,chest}}
  g.pose=function(dt){Fighter.prototype.pose.call(this,dt);o.w+=(o.offer-o.w)*Math.min(1,dt*5);if(o.w<.01&&!o.held)return
   const {f,r,chest}=frame(this),y=chest.y-.28+.2*o.w,d=.22+.18*o.w
   this.arm('L',chest.clone().addScaledVector(f,d).addScaledVector(r,-.17).setY(y),new V(0,-1,0).addScaledVector(r,-.8))
   this.arm('R',chest.clone().addScaledVector(f,d).addScaledVector(r,.17).setY(y),new V(0,-1,0).addScaledVector(r,.8))}
  const place=()=>{if(o.held)return;const {f,r,chest}=frame(g),y=chest.y-.28+.2*o.w+.035,d=.22+.18*o.w,hilt=chest.clone().addScaledVector(f,d).addScaledVector(r,-.36).setY(y)
   s.position.copy(hilt);s.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(f,new V(0,1,0),r))}
  land.systems.push(function tick(){if(o.gone){land.systems.splice(land.systems.indexOf(tick),1);return}place()})
  o.take=async()=>{
   // His right hand goes to the grip.
   let k=0;P.pose=function(dt){Fighter.prototype.pose.call(this,dt);if(k<=0)return;const want=s.position.clone(),hand=this.bone.handR.getWorldPosition(new V());this.arm('R',hand.lerp(want,k),new V(Math.sin(this.yaw+PI/2),-1,Math.cos(this.yaw+PI/2)))}
   await until(()=>{k=Math.min(1,k+1/60/.4);return k>=1})
   o.gone=true;o.held=true;land.scene.remove(s);P.noDraw=false;P.draw(true);P.calmFor=0;P.noDraw=true;o.offer=0
   await until(()=>{k=Math.max(0,k-1/60/.3);return k<=0});delete P.pose
   await wait(.5);delete g.pose}
  return o
 }

 // ---- the world ----
 // Dawn, the morning after, on open ground east of Hinata. Every direction is free.
 // He wakes at the edge of the same village, on the road out of it, with the two of them beside him.
 const OUT=13,waking=move([[1.7,'LayToIdle',0,0],[2.1,'LayToIdle',0,1.53]],{grip:0,fade:0})
 async function worldStart(again){
  staged(true);hud.dark(true);lights(false);land.clear();fight.reset()
  const q=road.at(road.len-OUT),x=q.x,z=q.z
  land.go(x,z,Math.atan2(-q.tx,-q.tz));land.finishPrologue('refused',true);staged(true);document.body.classList.add('opening');land.quiet=true;P.reset();P.draw(false);state.clock=.3
  const lie=[];if(!again){const s=new V(-q.tz,0,q.tx),put_=(look,u,v,yaw)=>{const p=P.pos.clone().addScaledVector(s,u).add(new V(q.tx*v,0,q.tz*v)),m=direct(new Person(land.scene,land.kit,{name:'',look,x:p.x,z:p.z,yaw,brave:true}));m.still_=hold('Death01',2.39,{fade:0});land.people.push(m);lie.push(m);fx.pool(p.x,p.y,p.z,.9);return m}
   put_(dress('woman',1,{robe:'#8d4a45'}),2.1,1.1,P.yaw+1.3);put_(dress('man',2,{size:.68,robe:'#8d4a45'}),2.2,-.35,P.yaw+1.9);P.play(waking)}
  land.shot={pitch:11,yaw:deg(P.yaw)+180,distance:26,fog:[70,190],ahead:[0,1.6,0],cut:true};world.flood=1.5;await frames(14)
  hud.slow(0,1.6);await wait(1.2)
  if(!again){
   // Far off, one man gets up off the ground. Then close, and he says it to nobody.
   await wait(3.2);const w=lie[1].pos;P.goal=turn(P.pos,w);await wait(1.3)
   land.shot={pitch:6,yaw:deg(turn(P.pos,w))+155,distance:5.6,fog:[14,60],ahead:[0,1.05,0],cut:true};await wait(.8)
   await speak('You','My wife. My son.');await wait(.9)
   P.goal=Math.atan2(-q.tx,-q.tz);await wait(.7)
   await speak('You','I will kill all seven of you.');await wait(.5)
   await speak('You','You don\u2019t know what you have unleashed.');await wait(.8)
   land.shot={pitch:11,yaw:deg(P.yaw)+180,distance:20,fog:[70,190],ahead:[0,1.6,0],cut:true};await wait(.2);hud.name('SHOGUN')
   // They stay where they are until he has gone.
   land.timers.push({f:()=>lie[0].pos.distanceTo(P.pos)>48,r:()=>{for(const m of lie){m.remove();land.people=land.people.filter(p=>p!==m)}}})}
  await wait(4.6)
  land.shot=null;world.flood=1;await wait(1.2)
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
   if(hint&&(t>9||(P.move&&P.move!==cut0&&moves.cuts.includes(P.move)))){hint=false;land.timers.push({t:1.5,r:()=>hud.hint(null)})}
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
  staged(false);state.flags.prologue=choice||'refused';state.opening=OPENING;world.rain=false;world.flood=1;world.reach=2;land.shot=null;land.quiet=false;land.frozenClock=false;P.noDraw=P.refuse=P.rooted=false;state.clock=.27;state.points=Math.max(state.points||0,3);land.pin=null;hud.sub('','',.01);hud.hint(null);hud.timer(null);hud.boss(null);hud.goal(null);card(null)
  document.querySelector('#refuse')?.remove();document.body.classList.remove('scene','opening');tune.runAfter=RUN
  if(!stay){land.leave('Hinata');fight.reset();const a=map.site('Aoba Village');land.go(a.x-9,a.y+7,0);P.reset();P.draw(false)}
  state.pos=[P.pos.x,P.pos.z];land.refreshLook();changed();save()
 }
}
