// The talk before a duel, filmed (2026-12-23). He is on his ground and you stand in front of him: from here to the clash it is a film.
// First over your shoulder, then his face with his sign beside it. What you answer is said into your own face, and your hand goes to the sword. The camera never crosses the line between the two of you. Nobody has to watch it: strike, and it is over (Jonathan: the first
// cut starts it too). Whoever has nothing to say is only looked at, once (show).
import * as THREE from 'three'
import {move} from './fighter.js'
import {sign} from './icons.js'
import {hush} from './voice.js'
import {POSE} from './stances.js'
import {S} from './schools.js'
const V=THREE.Vector3,PI=Math.PI,follow=(h,dt)=>1-Math.pow(.5,dt/h)
export const SIGN={Greed:'強欲',Wrath:'憤怒',Envy:'嫉妬',Gluttony:'暴食',Sloth:'怠惰',Lust:'色欲',Pride:'傲慢',First:'将軍',Cursed:'呪',
 // The masters (more.js), in their order there.
 m0:'虚無',m1:'十剣',m2:'鹿角',m3:'唐傘',m4:'櫂櫓',m5:'白息',m6:'包帯',m7:'金面'}
// How each of them stands while he talks. Upright, the blade down: he is not afraid of you. (hand: from the head; x his left, y up, d forward.)
Object.assign(POSE,{
 talk:S([-.4,-.77,.08],[-.24,-.85,.42],{drop:0,turn:-.12,lean:-.03,len:.1,wide:.12,left:[.37,-.78,.05]}),
 // The iron on his shoulder and one open hand: pay.
 greedtalk:S([-.36,-.16,.06],[-.06,.42,-1],{drop:.02,turn:-.1,lean:-.07,len:.14,wide:.13,left:[.4,-.42,.42]}),
 // Both blades down and out, like a gate that is shut.
 wrathtalk:S([-.52,-.7,.1],[-.42,-.8,.45],{drop:.03,lean:.03,len:.08,wide:.25}),
 envytalk:S([-.36,-.78,.12],[-.1,-.8,.6],{drop:.02,turn:-.22,lean:.02,len:.16,wide:.1,left:[.34,-.79,.04]}),
 gluttonytalk:S([-.42,-.1,.02],[-.05,.4,-1],{drop:.05,lean:-.12,turn:-.06,len:.08,wide:.3,left:[.3,-.52,.24]}),
 slothtalk:S([-.3,-.82,.14],[-.02,-.95,.3],{drop:.05,lean:.2,side:.08,turn:-.05,len:.08,wide:.12,left:[.3,-.84,.1]}),
 // Behind her, where you cannot see the edge.
 lusttalk:S([-.32,-.68,-.16],[-.35,-.42,-.85],{drop:.02,turn:-.4,lean:-.06,side:-.08,len:.22,wide:.06,left:[.22,-.36,.36]}),
 firsttalk:POSE.firstclash,cursedtalk:POSE.cursedside,
 pridetalk:S([-.38,-.77,.04],[-.2,-.92,.3],{drop:0,turn:-.05,lean:-.07,len:.06,wide:.09,left:[.12,-.6,-.22]})
})
// You: the sword still in its sheath. Then low, with the hand on it (the same stance the clash begins in).
const stands=move([[900,'Idle_Loop',0,900]],{loop:true,stay:true,grip:0,fade:.35}),low=move([[900,'Idle_Loop',0,900]],{loop:true,stay:true,grip:0,fade:.6,poise:'iai',ease:1.5})
// Where the lens is and what it looks at. d: from you to him. r: across it. s: the side the lens stays on. t: seconds since the cut. z: his size.
const SHOTS={
 // You from the front, and you have not turned round yet. He is behind you.
 back:({p,e,d,r,s,z,py,ey},t)=>{const A=p.clone().addScaledVector(r,-s*(.5+.03*t)).setY(py+1.36),B=e.clone().addScaledVector(r,s*.75).setY(ey+1.3*z),l=A.distanceTo(B)||1;return [A.clone().addScaledVector(A.clone().sub(B).divideScalar(l),2.5-.14*t),A.clone().lerp(B,.6)]},
 over:({p,e,d,r,s,z,py,ey},t)=>[p.clone().addScaledVector(d,-2.5+.07*t).addScaledVector(r,s*.8).setY(py+1.74),e.clone().addScaledVector(r,s*.12).setY(ey+1.02*z)],
 face:({e,d,r,s,z,far,his},t)=>[e.clone().addScaledVector(d,-(2.7*far-.12*t)*Math.sqrt(z)).addScaledVector(r,s*.62).setY(his.y-.3*z),his.clone().addScaledVector(r,s*.36*Math.sqrt(z)).setY(his.y+(.02+.75*(far-1))*z)],
 you:({p,d,r,s,mine},t)=>[p.clone().addScaledVector(d,2.95-.14*t).addScaledVector(r,s*.7).setY(mine.y-.55),mine.clone().addScaledVector(r,s*.36).setY(mine.y-.22)]
}
export function stares(land){
 const {fight,player:P,hud,world}=land,B=document.body.classList;let on=null
 // The head, from the bones; before the first picture after a jump they are still where he stood.
 const head=f=>{const b=f.bone?.head||f.bone?.neck,v=new V();if(b){b.getWorldPosition(v).add(f.pos).sub(f.root.position);v.y+=.06}else v.copy(f.pos).setY(f.pos.y+1.5*(f.size||1));return v}
 // ---- his sign ----
 const card=document.createElement('div');card.id='sign';card.innerHTML='<canvas></canvas><p><b></b><span></span></p>';card.hidden=true;document.body.append(card);const written={}
 const write=(text,name,title,side)=>{
  if(!text)return
  const c=written[text]||=(()=>{const c=document.createElement('canvas'),N=560;c.width=N;c.height=N*text.length*.96;const g=c.getContext('2d');[...text].forEach((ch,i)=>g.drawImage(sign(ch),0,i*N*.96,N,N));g.globalCompositeOperation='source-in';g.fillStyle='#ff5f4d';g.fillRect(0,0,c.width,c.height);return c})()
  const k=card.querySelector('canvas');k.width=c.width;k.height=c.height;k.getContext('2d').drawImage(c,0,0);card.querySelector('b').textContent=name||'';card.querySelector('span').textContent=title||'';card.className=((side??on?.s)===-1?'left ':'')+(text.length<2?'one':'');card.hidden=false;void card.offsetWidth;card.classList.add('on')}
 const wipe=()=>{if(card.hidden||card.classList.contains('off'))return;card.classList.remove('on');card.classList.add('off');setTimeout(()=>{if(card.classList.contains('off'))card.hidden=true},500)}
 // ---- the lens ----
 const lens=(q,[C,T])=>{const v=C.clone();v.y=Math.max(v.y,world.height(C.x,C.z)+.4);v.sub(T);const L=v.length();Object.assign(q.shot,{distance:L,yaw:Math.atan2(v.x,v.z)*180/PI,pitch:Math.asin(v.y/L)*180/PI,at:T.setY(T.y-.8)})}
 // What stands in the way of a shot: walls, a rise of the ground, a place the lens cannot be.
 const blind=([C,T])=>{let n=land.cam?.occluded(C,T,land)?2:0;if(!world.open(C.x,C.z))n+=.6;for(let i=0;i<8;i++){const u=i/9,x=C.x+(T.x-C.x)*u,z=C.z+(T.z-C.z)*u;if(world.height(x,z)>C.y+(T.y-C.y)*u-.1)n+=1}return n}
 const parts=(q,s=q.s)=>({p:P.pos,e:q.e.pos,d:q.d,r:q.r,s,z:q.e.size,py:P.pos.y,ey:q.e.pos.y,his:q.his,mine:q.mine,far:q.far})
 const cut=(q,name)=>{q.name=name;q.t=0;q.his=head(q.e);q.mine=head(P);lens(q,SHOTS[name](parts(q),0))}
 // A breath, on the game's own clock. It ends at once when the film does.
 const hold=(q,s)=>new Promise(r=>{q.left=s;q.wake=r}),wake=q=>{const r=q.wake;q.wake=null;r?.()}
 const stop=()=>{const q=on;if(!q)return;on=null;wake(q);wipe();B.remove('scene');setTimeout(()=>{if(!on)B.remove('stare')},700);P.refuse=P.rooted=P.noDraw=false;P.onRefuse=null;if(land.shot===q.shot)land.shot=null;if(P.move===stands||P.move===low)P.stop(.15);q.e.patrol=q.was;q.e.stand_=q.old||null}
 land.systems.push(dt=>{
  const q=on;if(!q)return
  if(P.dead||q.e.dead!==undefined||!fight.enemies.includes(q.e)){q.over=true;if(hud.talking)hud.done();return stop()}
  q.t+=dt;q.age+=dt;if(q.wake&&((q.left-=dt)<0||q.over))wake(q);P.calmFor=0;P.speed=0;P.vel?.set(0,0,0);P.safe=Math.max(P.safe||0,.4);const m=q.name==='you'?low:stands;if(P.move!==m)P.play(m)
  if(fight.hostile.some(o=>o!==q.e&&o.pos.distanceTo(P.pos)<9))q.over=true
  if(q.over&&hud.talking)hud.done()
  // A head that breathes must not shake the picture.
  q.his.lerp(head(q.e),follow(.4,dt));q.mine.lerp(head(P),follow(.35,dt));lens(q,SHOTS[q.name](parts(q),q.t))
 })
 const begin=(e,{at,gap=6.4,far=1},names)=>{
  if(on||P.dead||P.boat||land.shot||land.staged)return null
  const d=e.pos.clone().sub(P.pos).setY(0);if(d.lengthSq()<1e-3)d.set(0,0,-1);d.normalize()
  // To your marks, both of you, in the same moment as the first cut (bounty.js clash does the same).
  const mid=P.pos.clone().lerp(e.pos,.5).setY(0);if(at)mid.lerp(new V(at.x,0,at.z),.65)
  const a=mid.clone().addScaledVector(d,-gap/2),b=mid.clone().addScaledVector(d,gap/2);if(!world.open(a.x,a.z)||!world.open(b.x,b.z))return null
  P.release();P.poise(false);P.pressed=P.queued=null;P.draw(false);P.noDraw=true;P.stop(.1);e.stop?.(.2)
  for(const [f,p,yaw] of [[P,a,Math.atan2(d.x,d.z)],[e,b,Math.atan2(-d.x,-d.z)]]){f.pos.set(p.x,world.height(p.x,p.z),p.z);f.yaw=f.goal=f.headYaw=yaw;f.yawV=f.headV=0;f.sure=null;f.lift=0;f.vel?.set(0,0,0);f.speed=0;for(const c of f.cloths)c.first=true}
  // His hair and his tails hang before anybody looks.
  for(let i=0;i<48;i++)e.animate(1/60,world.wind,0)
  land.trail_=P.pos.clone();P.rooted=P.refuse=true;B.add('scene','stare');hush()
  const q=on={e,d,r:new V(d.z,0,-d.x),s:1,t:0,age:0,far,over:false,was:e.patrol,his:head(e),mine:head(P),shot:land.shot={cut:true,keep:true,low:true,fog:[13,44],pitch:0,yaw:0,distance:4,at:new V()}}
  const way=(e.schoolName||'').toLowerCase()+'talk',old=e.stand_;q.stand=POSE[way]?way:'talk';q.old=old
  e.patrol=function(dt){this.stand_=q.stand;this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},Math.atan2(P.pos.x-this.pos.x,P.pos.z-this.pos.z),.18)}
  // (Not with the blow you were just making when he stopped in front of you.)
  P.onRefuse=()=>{if(q.age>.7)q.over=true};P.play(stands)
  // One side for all of it: the one where less stands in the way.
  const cost=s=>names.reduce((n,m)=>n+blind(SHOTS[m](parts(q,s),0)),0),like=land.bounty?.sideOf?.(Math.atan2(d.x,d.z),P.pos.clone().lerp(e.pos,.5),11)===-90?-1:1;q.s=cost(like)<=cost(-like)+1.9?like:-like;return q}
 // lines: 'Name: what he says'. True when it was filmed; the clash can go on from where they stand.
 const talk=async(e,lines,o={})=>{
  if(o.sign)e.sign_=o.sign
  if(!lines?.length)return false
  const his=lines.filter(l=>!l.startsWith('You: ')).length,plan=his<2?['face']:['over','face'],q=begin(e,o,[...new Set([...plan,'you'])])
  // No room for the lens: then it is only said.
  if(!q){for(const l of lines){if(P.dead||e.dead!==undefined||e.aware)break;const i=l.indexOf(': ');await hud.say(l.slice(0,i),l.slice(i+2))}return false}
  let k=0
  for(const l of lines){
   if(q.over||on!==q)break;const i=l.indexOf(': '),who=l.slice(0,i),you=who==='You';let m=you?'you':plan[Math.min(k++,plan.length-1)]
   if(m!=='face'&&blind(SHOTS[m](parts(q),0))>1.9)m='face'
   cut(q,m);if(m==='face'&&!you&&!q.named){q.named=true;write(o.sign,o.name||who,o.title)}else wipe()
   await hud.say(who,l.slice(i+2));if(!q.over&&on===q)await hold(q,you?.42:.16)}
  const mine=on===q;if(mine)stop();return mine}
 // Nothing to say. You look at each other, and you see who he is.
 // behind: he came from behind. First you, still looking the other way, and what is standing there.
 const show=async(e,o={})=>{if(o.sign)e.sign_=o.sign;const q=begin(e,o,['face']);if(!q)return false
  if(o.behind&&blind(SHOTS.back(parts(q),0))<=1.9){const a=Math.atan2(-q.d.x,-q.d.z);P.yaw=P.goal=P.headYaw=a;for(const c of P.cloths)c.first=true;for(let i=0;i<30;i++)P.animate(1/60,world.wind,0);cut(q,'back');await hold(q,o.behind);if(on!==q)return false;P.goal=a+PI}
  if(q.over){stop();return true}
  cut(q,'face');write(o.sign,o.name,o.title);await hold(q,o.seconds||2.3);const mine=on===q;if(mine)stop();return mine}
 // mark(sign,side): only the sign, on that side (1 left, -1 right). Nothing: away with it. (lastcut.js, when he has you.)
 land.stare={talk,show,stop,mark:(text,side)=>text?write(text,'','',side):wipe(),SIGN,get on(){return !!on}}
}
