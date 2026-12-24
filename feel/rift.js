// The Rift: a cut that stays in the air, opens and takes whatever stands near it. And the woods where the dead walk.
import {tempo} from './tempo.js'
import * as THREE from 'three'
import {blows,ranks,kind} from './enemy.js'
import {move} from './fighter.js'
import {special,heaven} from './heaven.js'
import {wear} from './regalia.js'
// The Fourth wears the armor he died in: pale lacquer gone to verdigris, a kabuto and a full iron mask (Jonathan 2026-12-21).
wear['set:Fourth']=(K,f)=>{const A='#cdeec4',P='#7f9c84',M='#a9c7a3';K.gosoku(P,A,{w:.26,rows:5,len:.38});K.kabuto('#56705c',A,M);K.menpo('#9fbf9a',A,{full:true});K.eyes?.('#e6ffe0',[0,.112,.138],.042,.05)
 const h=new THREE.Shape();h.absarc(0,0,.1,-PI*.95,-.05*PI,false);h.absarc(0,.03,.085,-.08*PI,-PI*.92,true);K.put(0,new THREE.ShapeGeometry(h,18),K.glow(A,.75),[0,.17,.16],0,f.hat)
 // Pale green motes peel off him and drift slower than he moves, so a wake hangs behind him when he walks and when he cuts.
 let d=0,e=0;const last=new V(),vel=new V(),tip=new V(),put=(fx,p,busy,big)=>fx.burst(p,{count:1,color:Math.random()<.65?'#a8f59a':'#e2ffd8',speed:.1,dir:vel.clone().multiplyScalar(7+Math.random()*5),up:.04,fall:-.04,life:busy?1:1.5,size:big?.1:.075})
 f.haunt=(dt,fx)=>{if(dt>0){vel.copy(f.pos).sub(last).divideScalar(dt);if(vel.length()>12)vel.set(0,0,0)}last.copy(f.pos)
  const busy=!!f.move,moving=vel.length()>.3,s=f.size||1;d+=dt*(busy?80:moving?55:10);while(d>1){d--;const a=Math.random()*6.283,r=.1+Math.random()*.32;put(fx,new V(f.pos.x+Math.sin(a)*r,f.pos.y+(.15+Math.random()*1.55)*s,f.pos.z+Math.cos(a)*r),busy,false)}
  if(busy&&f.sword){e+=dt*70;while(e>1){e--;f.sword.getWorldPosition(tip);tip.y+=Math.random()*.2;put(fx,tip.clone(),true,true)}}}}
import {state,save,note,changed} from './state.js'
import {RIFT,RIFT_REST} from './arts.js'
import {took,art,artFull} from './heads.js'
const V=THREE.Vector3,PI=Math.PI,rnd=(a,b)=>a+(b-a)*Math.random(),{cutA,cutB,over,thrust}=blows,f=()=>state.flags
export const WOODS=[1074,642]
// rend: when he is up, when the blade stops, when he starts to let it down.
const swing=move([[2.8,'Sword_Idle',0,2.8]],{contact:.3,free:.72,chain:.72,sweep:[.15,.302],fade:.08,grip:0,tear:true,rend:[.13,.28,2.25],angle:.1})
const ease=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)}
// HANG: the line is cut and nothing moves. RIP: it tears open. SHUT: it closes again. Splinters fade after that.
// What one cut takes from a boss, of all he has (Jonathan, 2026-12-22: "a lot of damage to bosses"). It never finishes one.
const RIFT_BOSS=.15
const HANG=.52,RIP=.16,SHUT=.17,AFTER=.85
// The picture itself is made in lens.js. Yours crosses everything in sight, theirs is as long as it is wide.
export class Tear{
 constructor(land,at,dir,{wide=3,life=2,color='#ffffff',by='player',hold=false,side}={}){
  const d=dir.clone().setY(0).normalize();Object.assign(this,{land,scene:land.scene,at:at.clone(),dir:d,side:side?side.clone():new V(d.z,rnd(.05,.1)*(Math.random()<.5?-1:1),-d.x).normalize(),wide,by,hold,color,t:0,held:[],full:by==='player',tall:wide/3.4,seed:Math.random()*90,
   life:life+(by==='player'?HANG:0),hang:by==='player'?HANG:.12,drawn:by==='player'?0:1,time:0,grown:0,high:0,hair:0,bits:0,age:0});land.lens.tears.push(this)
 }
 // You can be caught anywhere along the cut, not only in front of it.
 get long(){return this.full?14:this.wide/2}
 get reach(){return this.full?this.wide/2+1.1:this.wide/2+1.5}
 get open(){return this.t>this.hang&&!this.shut}
 close(p){const x=(p.x-this.at.x)*this.side.x+(p.z-this.at.z)*this.side.z,l=this.full?this.long:0;return this.at.clone().addScaledVector(this.side,Math.max(-l,Math.min(l,x)))}
 // Where it drags you: the nearest point of the cut, but never through the one who made it.
 mouth(p){const q=this.close(p),x=(q.x-this.at.x)*this.side.x+(q.z-this.at.z)*this.side.z,c=this.self||0,off=x-c;if(this.full&&Math.abs(off)<1.15)q.addScaledVector(this.side,(off<0?-1.15:1.15)-off);return q}
 near(p){const q=this.close(p);return Math.hypot(p.x-q.x,p.z-q.z)}
 step(dt){
  this.t+=dt;this.time+=dt;if(this.drawn<1)this.drawn=Math.min(1,this.drawn+dt/.07);const t=this.t,k=(t-this.hang)/RIP,end=this.hold?0:Math.max(0,t-this.life)
  this.grown=this.full?Math.pow(ease(k),.8)*1.02:ease(k);this.high=this.tall*ease(k)*(1+.05*Math.sin(t*31)+.04*Math.sin(t*47))*(1-ease(end/SHUT))
  this.hair=t<.1?1.6*(1-t/.1)+.5:end?.6*Math.max(0,1-end/.45):.42
  if(end>SHUT*.6){this.age=Math.min(1,(end-SHUT*.6)/AFTER);this.bits=1-this.age*this.age}
  if(this.open&&!end)for(let i=0;i<3;i++){const l=this.full?this.long:this.wide*.45,p=this.at.clone().addScaledVector(this.side,rnd(-l,l));p.y+=rnd(-.25,.25);this.land.effects.burst(p,{count:1,color:Math.random()<.6?'#ffffff':'#ff8a6a',speed:1.2,up:.6,fall:-.4,life:.7,size:.07})}
  return this.hold||t<this.life
 }
 get over(){return this.shut&&this.t>this.life+SHUT*.6+AFTER}
 remove(){const l=this.land.lens.tears,i=l.indexOf(this);if(i>=0)l.splice(i,1)}
}
export function rift(land){
 const {fight,hud,player:P,effects:fx,world,map}=land,wait=t=>new Promise(r=>land.timers.push({t,r}));let tears=[]
 const up=n=>(f().riftUps||0)>=n
 // One press of its key (techniques.js raise). 1.2 seconds is a long time with someone in front of you.
 P.tearing=()=>P.tearKey?(up(2)?.75:1.2):0
 P.tear=0
 P.onTorn=()=>{fx.ring(P.pos.clone().setY(P.pos.y+.1),'#ffffff',2,.35);fight.shake=Math.max(fight.shake,.04)}
 P.onRift=aim=>{const {dir,target}=fight.aim(P,aim,5.5);P.ready();P.play(swing);P.goal=Math.atan2(dir.x,dir.z)+.36;
  // The steel stops lying across the picture, to whichever side is the natural end of the swing, on the slant of the cut.
  {const r=new V().setFromMatrixColumn(land.camera.matrixWorld,0),v=P.goal-Math.atan2(r.x,r.z);let a=v;while(a<.35)a+=Math.PI;while(a>=.35+Math.PI)a-=Math.PI;P.endA=a;P.lean_r=Math.random()<.5?-1:1;P.cutTilt=.12*P.lean_r*(Math.cos(a-v)>0?1:-1)}
  const gap=target?target.pos.distanceTo(P.pos):2.8;P.reach(Math.max(.5,Math.min(2.6,gap-1.2)),dir,.04,.27);P.safe=Math.max(P.safe,.35);P.rifting=dir.clone();P.gather=0;if(land.tech)land.tech.cool[RIFT]=RIFT_REST}
 const mighty=e=>e.rank.boss||e.rank.captain||e.rival||e.max>5.5
 land.tear=(at,dir,o)=>{const t=new Tear(land,at,dir,o);tears.push(t);fight.freeze=Math.max(fight.freeze,t.full?HANG:.1);fight.shake=Math.max(fight.shake,.05);return t}
 land.shut=t=>{t.hold=false;t.t=Math.max(t.hang,t.life-.02)}
 // His own end begins with a cut in the film (lastcut.js): whatever is open is gone in it, and so is every soldier it had hold of.
 land.shutAll=e=>{for(const t of tears){if(!t.shut)for(const o of t.held)if(o!==e&&o.dead===undefined&&fight.enemies.includes(o)&&!mighty(o))taken(o);t.held=[];t.remove()}tears=[]}
 fight.onTear=()=>{
  // The line starts at the steel and runs both ways from it, across the picture: always from side to side with a slight slant,
  // whichever way he faces (Jonathan, 2026-12-22: "its too vertical").
  P.yaw=P.goal;P.yawV=0;P.pose(0);const d=P.rifting,b=P.steelAt(),flat=new V().setFromMatrixColumn(land.camera.matrixWorld,0).setY(0).normalize(),lean=P.lean_r||1,
   // Above his head, where the steel is (Jonathan: "it must be over player character"), and lens.js keeps him in front of it.
   t=land.tear(b.at.setY(Math.max(b.at.y+.12,P.pos.y+1.98)),d,{wide:up(1)?4.6:3,side:flat.setY(lean*rnd(.08,.15)).normalize()});t.self=(P.pos.x-b.at.x)*t.side.x+(P.pos.z-b.at.z)*t.side.z;t.slant=lean*rnd(.09,.15);f().riftUsed=true;hud.hint(null)
  const seen=e=>{const q=e.pos.clone().setY(e.pos.y+.9).project(land.camera);return q.z<1&&Math.abs(q.x)<1.06&&Math.abs(q.y)<1.1}
  for(const e of [...fight.alive]){
   if(e.lift>.8||e.unseen_)continue;const close=t.near(e.pos)<t.reach+(e.pos.clone().sub(t.at).dot(d)>0?1.2:0);if(!close&&(e.onTorn||!seen(e)))continue
   e.pattern=null;if(fight.clash?.e===e)fight.clash=null;if(e.onTorn){e.onTorn(t);continue}t.held.push(e);e.mode='';e.aware=true;e.stun(mighty(e)?2.6:4);e.opened_=true
   // Nobody you can see is too far away. The far ones only take longer.
   const far=t.near(e.pos);e.hauled={from:e.pos.clone(),to:t.mouth(e.pos),late:rnd(0,.1),time:mighty(e)?1.75:Math.min(1.65,1+.075*far)}
  }
 }
 // What is left of it: small lights all along the line, going out one by one.
 let turned=0;const spark=t=>{for(let i=0;i<70;i++){const p=t.at.clone().addScaledVector(t.side,rnd(-9,9));p.y+=rnd(-.05,.05);fx.burst(p,{count:1,color:Math.random()<.6?'#fff4ee':'#ff5a48',speed:.25,up:.1,fall:.5,life:rnd(.35,1.1),size:rnd(.04,.09)})}}
 const taken=e=>{e.swallowed=true;e.hp=0;fx.burst(fight.chest(e),{count:60,color:'#cfd6d8',speed:2.5,fall:0,life:.6});e.die();e.dead=9}
 // Pulled off his feet backwards, clawing the other way, faster the closer he gets, and in.
 const dragged=move([[.35,'Hit_Knockback',.03,.26],[9,'Hit_Knockback',.26,.3]],{stay:true,grip:0,fade:.12})
 const haul=(e,t,went,dt)=>{
  const h=e.hauled,q=Math.max(0,Math.min(1,(went-h.late)/h.time)),strong=mighty(e),d=h.to.clone().sub(h.from).setY(0),far=d.length();if(far>.01)d.divideScalar(far)
  const stop=e.rank.boss?Math.min(1,2.2/Math.max(far,.1)):strong?Math.max(0,1-.75/Math.max(far,.1)):1,k=Math.pow(Math.min(1,q/(strong?1:.8)),strong?1.5:2.1)*stop
  if(!strong&&e.move!==dragged)e.play(dragged)
  if(!e.rank.boss||far>1.4){e.pos.lerpVectors(h.from,h.to,k);if(!strong){const c=e.bone.head.getWorldPosition(new V()).sub(h.was||h.from);h.lift=h.to.y-(e.pos.y+c.y-(e.lift||0));e.pos.x-=c.x*k;e.pos.z-=c.z*k}h.was=e.pos.clone();e.sure=null;e.pos.y=world.height(e.pos.x,e.pos.z);h.was?.copy(e.pos)}
  if(far>.3)e.goal=Math.atan2(-d.x,-d.z)
  const body=e.pos.clone();body.y+=.3+Math.random()*1.3+(e.lift||0)
  // What he is made of goes first.
  if(q<1&&Math.random()<.35+q){const to=t.mouth(body),v=to.sub(body).multiplyScalar(1/(.05*.42));fx.burst(body,{count:1,color:Math.random()<.4?'#ffffff':e.rank.look.robe,speed:.05,dir:v,up:0,fall:0,life:.42,size:.11})}
  if(q>0&&q<.8)fx.burst(e.pos.clone().setY(e.pos.y+.08),{count:1,color:'#a39c8c',speed:.9,up:.5,fall:1.5,life:.5,size:.09})
  if(strong)return
  e.lean=1.1*Math.min(1,q*2);e.lift=Math.max(0,Math.min(1.6,h.lift||0))*Math.pow(Math.min(1,q/.8),3);if(q>.66){const a=(q-.66)/.34;e.fx.gone.value=Math.max(e.fx.gone.value,.97*a);for(let i=0;i<4;i++){const b=e.pos.clone();b.y+=.2+1.3*Math.random();fx.burst(b,{count:1,color:Math.random()<.5?'#ffffff':e.rank.look.robe,speed:3,dir:t.side.clone().multiplyScalar(Math.random()<.5?2.5:-2.5),up:0,fall:0,life:.4,size:.1})}}
  if(q>=1)taken(e)
 }
 // A tear somebody else made. The ground shows it first.
 land.foeTear=(x,z,warn=1.05)=>{let t=0;const y=world.height(x,z),spot=new V(x,y+.12,z);let beat=0;land.timers.push({f:()=>{t+=1/60;beat-=1/60;if(beat<=0){beat=.17;fx.ring(spot,'#ff3326',3*(1-.6*t/warn),.3)}return t>=warn},r:()=>{if(!P.dead)land.tear(new V(x,y+1.1,z),new V(rnd(-1,1),0,rnd(-1,1)),{by:'foe',color:'#ff9d8c',wide:3.4,life:1.9})}})}
 land.systems.push(dt=>{
  const u=land.lens.last.uniforms;for(const t of tears)if(t.full)t.man=(t.man||new V()).set(P.pos.x,P.pos.y+.9,P.pos.z);u.turn.value=turned>0?1:0;turned-=dt;const mine=tears.find(t=>t.full&&!t.shut),want=mine?mine.open?.62:.85:P.tear>0&&!P.dead?.35+.65*P.tear:0;u.dim.value+=(want-u.dim.value)*Math.min(1,dt*(want?mine&&!mine.open?14:5:2.2))
  if(P.tear>0){world.hush=true;P.hushed=true;const g=P.sword.parent;for(let i=0;i<2;i++){const b=new V(0,0,rnd(.2,1)).applyQuaternion(g.quaternion).add(g.position),a=rnd(0,6.283),p=b.clone().add(new V(Math.sin(a)*1.6,rnd(-.8,.8),Math.cos(a)*1.6));fx.burst(p,{count:1,color:P.tear>=1?'#ffffff':'#7d898c',speed:.1,dir:b.sub(p).multiplyScalar(70),up:0,fall:0,life:.4,size:.1})}}
  else if(P.hushed){P.hushed=false;world.hush=false}
  for(const t of tears){
   if(t.shut||t.t<t.hang)continue;if(!t.ripped){t.ripped=true;fight.shake=Math.max(fight.shake,t.full?.3:.12)}const went=t.t-t.hang
   if(t.by==='player'){
    for(const e of t.held)if(e.dead===undefined&&fight.enemies.includes(e)&&e.hauled)haul(e,t,went,dt)
    if(up(3)){fight.shots=fight.shots.filter(s=>{if(s.from!=='foe'||t.near(s.mesh.position)>t.reach+.8)return true;fx.burst(s.mesh.position,{count:12,color:'#ffffff',speed:2});fight.scene.remove(s.mesh);s.mesh.geometry.dispose();return false});for(const e of fight.alive)for(const w of e.flying?.()||[])if(t.near(w.m.position)<t.reach+.6)w.go=99}
   }else if(!P.dead){
    const d=t.at.clone().sub(P.pos).setY(0),far=d.length();if(far<t.reach+1.2&&!P.dashing){P.pos.addScaledVector(d.normalize(),Math.min(far,3.1*dt*(1.3-far/(t.reach+1.2)+.35)));if(far<.6&&went>.2&&!t.bit&&!(P.safe>0)){t.bit=true;fight.hurt({pos:t.at.clone(),rank:{}},1.8);t.t=t.life-.02}}
   }
  }
  tears=tears.filter(t=>{if(t.step(dt))return true;if(t.shut){if(!t.over)return true;t.remove();return false}t.shut=true;if(t.by==='player'){fight.shake=Math.max(fight.shake,.14);turned=.075;spark(t);for(const e of t.held)if(e.dead===undefined&&fight.enemies.includes(e)){if(!mighty(e))taken(e);else if(e.rank.boss){const d=Math.min(Math.max(3.5,e.max*RIFT_BOSS),e.hp-.5);if(d>0){e.hp-=d;e.fx.flash.value=1}e.stun(1.6)}else{e.struck(Math.max(4,e.max*.45),P.pos,{pierce:true});if(e.dead===undefined)e.stun(1.6)}}}return true})
 })
 // ================= the woods =================
 const [X,Z]=WOODS,ghost={...ranks[kind['Hollow Captain']].look,size:1.05,crest:null}
 const rank=(hp,patterns,o={})=>({name:'a dead warrior',hp,rest:[.9,1.5],pace:1.5,ghost:true,skilled:true,captain:true,patterns,look:{...ghost,...o.look},...o,look:{...ghost,...o.look}})
 land.add('Forbidden Forest',X,Z,24,c=>{
  const b=c.b;for(let i=0;i<58;i++){const a=i*2.399,r=7+Math.sqrt(i/58)*20,x=Math.sin(a)*r,z=Math.cos(a)*r;if(Math.hypot(x,z-21)<5||map.road(X+x,Z+z)>.05||[[-9,5],[9,-3],[-5,-13],[3,-20]].some(p=>Math.hypot(x-p[0],z-p[1])<4.2))continue;const h=5.5+3.5*Math.abs(Math.sin(i*7)),lean=[.05*Math.sin(i),i,.07*Math.cos(i*3)];
   // Dead trees: round, thick at the root, bent, with bare arms that fork. Nothing square about them.
   c.at(x,z,i);b.add(new THREE.CylinderGeometry(.13,.3,h*.62,9,5),'#4a4540',0,h*.31,0,lean);b.add(new THREE.CylinderGeometry(.24,.52,.55,9),'#443f3a',0,.2,0,[0,i,0]);const tx=-Math.sin(lean[2])*h*.31,tz=Math.sin(lean[0])*h*.31;b.add(new THREE.CylinderGeometry(.035,.14,h*.46,7,3),'#4a4540',tx+.1*Math.sin(i*2),h*.83,tz,[lean[0]*2.4,0,lean[2]*2.6+.1*Math.sin(i*5)]);b.round(0,0,.34)
   for(let k=0;k<5;k++){const s=k%2?1:-1,l=(1.9-.24*k)*(.75+.4*Math.abs(Math.sin(i*3+k))),y=h*(.4+.11*k),tilt=.75+.25*Math.sin(i+k*2),yaw=k*2.1+i;const dx=Math.cos(yaw)*Math.sin(tilt)*l/2,dz=-Math.sin(yaw)*Math.sin(tilt)*l/2;b.add(new THREE.CylinderGeometry(.012,.055,l,5).rotateZ(-tilt).rotateY(yaw),'#4a4540',tx*.8+dx,y+Math.cos(tilt)*l/2,tz*.8+dz);const t2=tilt-.6*s,l2=l*.55,ex=Math.cos(yaw)*Math.sin(tilt)*l*.7,ez=-Math.sin(yaw)*Math.sin(tilt)*l*.7;b.add(new THREE.CylinderGeometry(.008,.03,l2,4).rotateZ(-t2).rotateY(yaw+.5),'#4a4540',tx*.8+ex+Math.cos(yaw+.5)*Math.sin(t2)*l2/2,y+Math.cos(tilt)*l*.7+Math.cos(t2)*l2/2,tz*.8+ez-Math.sin(yaw+.5)*Math.sin(t2)*l2/2)}}
  c.at(0,19).box(0,0,0,.8,1.5,.4,'#6a675f',[0,0,.06]);b.round(0,0,.5)
  // Swords stand in the ground where they fell, and pale lights go between the trees.
  for(let i=0;i<14;i++){const a=i*2.7,r=4+(i*3.7)%15;c.at(Math.sin(a)*r,Math.cos(a)*r,i).add(new THREE.BoxGeometry(.05,1.05,.02),'#8f9a9c',0,.45,0,[.25*Math.sin(i*3),0,.3*Math.cos(i*2)]);b.add(new THREE.CylinderGeometry(.022,.022,.22,6),'#2b2521',.3*Math.cos(i*2)*-.55,1.02,.25*Math.sin(i*3)*.55,[.25*Math.sin(i*3),0,.3*Math.cos(i*2)])}
  for(const [x,z] of [[-7,-7],[8,5],[0,-15]])b.lamps.push({p:new V(X+x,world.height(X+x,Z+z)+1.4,Z+z),color:'#9fc7bd',place:c.def.id})
  c.use({dx:3,dz:-20,r:2.2,label:()=>'Kneel',when:()=>f().rift&&(f().fourth||f().cursed2)&&(f().riftUps||0)<3,act:async t=>{const n=f().riftUps||0,[what,cost]=[['Make it wider',1],['Raise it faster',2],['Let it take arrows',3]][n];if(await t.ask('',what+'.',[cost+(cost===1?' skill point':' skill points'),'Stand up'])===0){if(state.points<cost)return t.say('','Not yet. You have '+state.points+'.');state.points-=cost;f().riftUps=n+1;fx.ring(new V(X+3,P.pos.y+.1,Z-20),'#ffffff',6,.8);changed();save()}}})
  let dead=[],foe=null,still=0,spoke=0
  const gone=e=>{const i=fight.enemies.indexOf(e);if(i>=0){e.remove();fight.enemies.splice(i,1)}}
  const walker=i=>{const a=i*2.1,e=fight.spawn('Hollow Guard',X+Math.sin(a)*(8+i),Z+Math.cos(a)*(8+i),{aware:false,danger:0});e.fake=true;e.way=a;e.fx.gone.value=.98;let seen=0
   e.update=(dt,p,time,wind)=>{if(e.dead!==undefined)return Object.getPrototypeOf(e).update.call(e,dt,p,time,wind,fight);const d=p.pos.clone().sub(e.pos).setY(0),far=d.length(),on=far<7||still>.5&&far<16;seen+=((on?1:0)-seen)*Math.min(1,dt*(on?2.5:6));e.fx.gone.value=.8-.45*seen
    if(!on&&Math.random()<dt*.3)e.way+=rnd(-1,1);const h=Math.hypot(e.pos.x-X,e.pos.z-Z);if(h>21)e.way=Math.atan2(X-e.pos.x,Z-e.pos.z)
    const dir=on&&seen>.5?d.normalize():new V(Math.sin(e.way),0,Math.cos(e.way));e.locomote(dt,{dir,speed:on?1.15:.8,run:0,sneak:0},undefined,.3);e.animate(dt,wind,time)
    if(on&&far<1&&!P.dead){fight.hurt({pos:e.pos.clone(),rank:{}},.75);fight.puff(e,40);const q=rnd(0,6.283);e.pos.set(X+Math.sin(q)*18,e.pos.y,Z+Math.cos(q)*18);e.sure=null;still=0}}
   dead.push(e)}
  const teach=[
   {at:[-9,5],word:'Stand still.',rank:rank(5,[[cutA(.95)],[cutB(.8)]]),solid:()=>still>.7},
   {at:[9,-3],word:'Look at him first.',rank:rank(5,[[cutA(.75,{next:.5}),cutB(.6)],[over(.85)]],{slowTurn:1.1}),solid:e=>{const a=e.yaw+e.weak,d=P.pos.clone().sub(e.pos).setY(0).normalize();return d.x*Math.sin(a)+d.z*Math.cos(a)>.5}},
   {at:[-5,-13],word:'Not yet.',rank:rank(6,[[cutA(.6,{next:.35}),cutB(.55,{next:.6}),over(.7)],[cutB(.7,{next:.3}),cutA(.5)]]),solid:e=>!!e.move&&!e.attacking&&(e.opened||!!e.blow)}
  ]
  const next=()=>teach.findIndex((_,i)=>!f()['woods:'+i])
  const come=i=>{const t=teach[i],e=foe=fight.spawn(t.rank,X+t.at[0],Z+t.at[1],{aware:false});e.weak=1.15;e.noCounter=true;e.patrol=function(dt){this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},Math.atan2(P.pos.x-this.pos.x,P.pos.z-this.pos.z),.3)};Object.defineProperty(e,'solid',{get:()=>t.solid(e)});e.teach=i
   const s=e.struck;e.struck=function(...a){const r=s.apply(this,a);if(r!=='passed'&&r!=='blocked')this.weak=-this.weak;return r}
   e.onFall=()=>{f()['woods:'+i]=true;foe=null;save();land.point('',1);changed()}}
  const fourth=()=>{
   const e=foe=fight.spawn({name:'The Fourth',hp:16,span:1.2,rest:[.7,1.2],pace:2.1,boss:true,skilled:true,armored:true,spirit:true,openRate:.95,patterns:[[cutA(.5,{next:.3}),cutB(.5,{big:true})],[cutB(.5,{next:.75}),cutA(.45,{big:true})]],far:2.9,near:9,look:{...ghost,size:1.45,robe:'#b6d3b0',trail:'#cdeec4',lite:false,set:'Fourth'}},X+3,Z-20,{aware:false});e.noCounter=true;heaven(e,fight);let n=0
   e.patrol=function(dt){this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},Math.atan2(P.pos.x-this.pos.x,P.pos.z-this.pos.z),.3)};e.damage=b=>b.big?1.7:1.15
   e.choose=p=>{n++;if(n%3===0){e.play(move([[.7,'Sword_Idle',0,.7],[.5,'Sword_Regular_B',.14,.5]],{stance:.7,fade:.2}));const v=p.vel.clone().multiplyScalar(.5);land.foeTear(p.pos.x+v.x,p.pos.z+v.z,1.05);if(e.hp<8)fight.later(1.1,()=>{if(e.dead===undefined&&!P.dead)land.foeTear(P.pos.x,P.pos.z,.95)});return}e.begin(n%4===1&&e.pos.distanceTo(p.pos)>3.5?special.charge(1.05):undefined)};tempo(e,fight,{haste:1.1,strings:[2,3],tired:1.8});land.lastcut?.arm(e,{way:'kesa'})
   // He carried heads of his own. The rock takes those too.
   e.onFall=()=>{foe=null;hud.boss(null);f().fourth=true;const at=fight.chest(P);fx.burst(at,{count:60,color:'#cdeec4',speed:2.4,fall:-1,life:1.4});land.point('',2);land.after(1.6,()=>{if(!art()||artFull())return;let full=null;for(let i=0;i<3;i++)full=took({captain:true})||full;hud.toast('He carried three captains’ heads.');if(full)land.enough?.(full);changed();save()});save()}
   return e}
  c.tick(dt=>{
   still=P.speed<.15&&!(P.dashing>0)?still+dt:0;const d=Math.hypot(P.pos.x-X,P.pos.z-Z),on=d<27&&!P.dead
   if(!on){if(dead.length){for(const e of dead)gone(e);dead=[]}if(foe){gone(foe);foe=null;hud.boss(null)}return}
   if(!dead.length)for(let i=0;i<8;i++)walker(i)
   if(foe){const far=foe.pos.distanceTo(P.pos);if(!foe.aware&&far<(foe.rank.boss?10:6.5)){foe.aware=true;foe.wait=1.6;if(foe.rank.boss)hud.boss(foe);else hud.toast(teach[foe.teach].word)}
    for(const e of dead)e.fx.gone.value=1
    if(foe.teach===1&&foe.aware&&Math.random()<dt*45){const a=foe.yaw+foe.weak;fx.burst(foe.pos.clone().add(new V(Math.sin(a)*.42,1.15+rnd(-.3,.3),Math.cos(a)*.42)),{count:1,color:'#ffffff',speed:.3,fall:-.3,life:.5,size:.15})}
    return}
   if(f().fourth)return;const n=next(),at=n<0?[3,-20]:teach[n].at;if(Math.hypot(P.pos.x-X-at[0],P.pos.z-Z-at[1])<12)n<0?fourth():come(n)
   else{spoke-=dt;if(spoke<=0){spoke=3;const p=P.pos,q=new V(X+at[0]-p.x,0,Z+at[1]-p.z).normalize();if(still>.8)for(let i=0;i<6;i++)fx.burst(p.clone().addScaledVector(q,1.5+i*.9).setY(p.y+.5),{count:3,color:'#bfe6f2',speed:.3,up:.3,fall:-.2,life:1.4,size:.12})}}
  })
  c.onLeave=()=>{for(const e of [...dead,foe].filter(Boolean))gone(e);dead=[];if(foe)hud.boss(null);foe=null}
 })
}
