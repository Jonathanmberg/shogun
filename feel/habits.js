// What he does when nobody is fighting him (Jonathan, 2026-12-24: "add more stuff like animations to our character in open play").
// It all lies on top of how he already stands, walks and runs, and it never takes the controls away: a step, a cut or a man with a sword, and it is gone.
//  always:   the left hand on the sheath, his head turns to what is near, he leans into a turn and into a slope, his breath in the snow, a hand on the wound when one more blow would kill him.
//  at times: out with the sword when somebody comes, blood off it and home again when they are dead; a hand through high grass; heels in the ground after a sprint; down on a knee for what lies there.
//  standing: he looks around, pulls at his hat, looks at the blade, lets earth run through his fingers, freezes.
// Keys as in kneel.js: x to his own left, y up from the ground, z the way he faces. Meters, seconds. held is how much of it there is.
import * as THREE from 'three'
import {smooth,follow} from './fighter.js'
import {grassAt} from './stealth.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,Q=THREE.Quaternion,UP=new V(0,1,0),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),pick=l=>l[Math.random()*l.length|0]
export const HABITS={
 home:1.5,       // seconds without anybody near before he puts the sword away (it takes about two more)
 idle:6,         // seconds of standing before the first of the small things
 gap:[7,13],     // and between two of them
 gaze:5.5,       // meters: what he turns his head to
 grass:.45}      // how high it has to stand before a hand goes through it (world.data channel 1)
// The sword at the mouth of the sheath, all the way in.
const HIP={bh:[.2,.96,.14],bd:[.4,-.1,-.91],bb:[0,-1,.1]},SAYA={hl:[.24,.95,.1],wl:1,el:[.8,-.1,-.6]}
// Home: over the shoulder, the back of the blade along his hand, in, and the click.
const HOME=(t,k=1)=>[{t:t+.24*k,wb:1,bh:[-.36,1.2,.42],bd:[-.2,.85,.5],bb:[0,.5,-.86],turn:-.05,lean:.03,down:.03,wl:.5,hl:SAYA.hl,el:SAYA.el,er:[-.7,-.5,-.4],bow:.05},{t:t+.42*k,bh:[-.1,1.25,.5],bd:[.5,.72,-.45],bb:[.2,-.4,-.9],turn:.12,...SAYA},
 {t:t+.62*k,hard:true,bh:[-.03,1.04,.64],bd:[.4,-.12,-.9],bb:[0,-1,.1],turn:.34,bow:.3,lean:.05},{t:t+1.0*k,bh:[.09,1.0,.38],turn:.38},{t:t+1.3*k,hard:true,...HIP,turn:.42,bow:.36,lean:.06},{t:t+1.62*k,...HIP,turn:.3,bow:.12},{t:t+1.95*k,held:0,wb:0,wl:0,turn:0,bow:0,lean:0,down:0}]
// How the blood comes off.
const OFF={
 // Down and out, once, hard.
 snap:{S:.62,at:.3,dir:[-.55,-.35,.5],keys:[{t:.15,held:1,wb:1,bh:[-.34,1.18,.34],bd:[-.16,.94,.28],bb:[0,.28,-.95],turn:.12,lean:.02,er:[-.7,-.5,-.4]},{t:.32,hard:true,bh:[-.63,.82,.16],bd:[-.8,-.5,.32],bb:[-.5,.8,.2],turn:-.45,lean:.09,down:.09,bow:.06},{t:.6,bh:[-.58,.82,.14],bd:[-.64,-.62,.44],bb:[-.3,.8,.5],turn:-.32,lean:.04}]},
 // All the way round over his head first.
 round:{S:.86,at:.52,dir:[-.3,-.3,.8],keys:[{t:.16,held:1,wb:1,bh:[-.46,1.2,.3],bd:[-.75,.5,.4],bb:[.3,.8,-.4],turn:-.2,er:[-.9,-.2,-.2]},{t:.34,bh:[-.2,1.74,.08],bd:[.35,.4,-.85],bb:[0,-.9,-.42],turn:.1,lean:-.06},{t:.54,hard:true,bh:[-.46,.84,.42],bd:[-.42,-.5,.75],bb:[-.2,.82,.52],turn:-.22,lean:.14,down:.12,bow:.1},{t:.84,bh:[-.48,.84,.36],bd:[-.4,-.62,.66],turn:-.18,lean:.07}]},
 // Through the crook of his arm. Slower, and nothing flies.
 wipe:{S:1.16,at:.95,cloth:true,keys:[{t:.22,held:1,wb:1,bh:[-.16,1.18,.42],bd:[.92,.22,.3],bb:[-.2,.9,-.3],hl:[.16,1.32,.36],wl:1,el:[.9,-.1,.6],turn:.22,lean:.04,bow:.22,er:[-.8,-.3,-.2]},{t:.42,hard:true,bh:[-.14,1.2,.4]},{t:.9,bh:[-.68,1.12,.16],bd:[.93,.16,.3],turn:-.3,bow:.3},{t:.98,hard:true,bh:[-.72,1.1,.12],turn:-.36},{t:1.14,bh:[-.62,1.02,.22],bd:[.3,.3,.9],bb:[0,.95,-.3],wl:0}]}}
export function habits(land){
 const {player:P,fight,effects:fx,world}=land,K=land.knees.kit,at=k=>K.near_?.(k)
 let cur=null,past=null,wait=HABITS.idle,deck=[],last='',rest=0,clock=0,gaze={w:0,yaw:0,pitch:0,to:null,t:0,off:0},bank=0,slope=0,brush=0,hurt=0,breath=2,ran=0,letter=0,drip=0
 const loc=v=>new V(...v).applyAxisAngle(UP,P.yaw),put=v=>loc(v).multiplyScalar(P.size).add(P.pos),type=()=>world.map.type(P.pos.x,P.pos.z),snowy=()=>type()==='snow'&&!(P.pos.y<.1)
 const scene=()=>P.dead||P.grabbed||P.boat||P.paired_||P.noDraw||P.hid||land.staged||land.knees.cast.has(P)
 const off=()=>scene()||P.move||P.dashing>0||P.poised||P.tearKey||P.rooted
 const free=()=>!off()&&!P.locked&&!land.busy&&!land.shot
 const ground=()=>{const t=type();return t==='snow'?'#dfe6e8':['plain','field','forest','bamboo'].includes(t)?'#7d8a5c':'#8d7f66'}
 const steel=()=>{const s=P.steelAt();return s.at.addScaledVector(s.dir,.4*P.size)}
 // ---- into the sheath ----
 // The sheath turns until it lies in line with the blade, and what is inside of it cannot be seen. in_: how far this has come (0 to 1).
 const SHEATH=P.sheath.quaternion.clone(),STEEL=[.14,.78],DOWN=new V(0,-1,0),LINE=SHEATH.clone();let sheathed=0,hang=0
 const slide=k=>{
  if(k<=0){if(sheathed){sheathed=0;hang=1;LINE.copy(P.sheath.quaternion);for(const b of P.blades||[]){b.scale.z=1;b.position.z=0}}return}
  sheathed=k;const q=P.frame('hips',new Q()),z=P.size,mouth=new V(.2,.1,.1).multiplyScalar(z).applyQuaternion(q).add(P.bone.hips.getWorldPosition(new V())),hq=P.frame('handR',new Q()),hand=new V(-.085,-.01,STEEL[0]).multiplyScalar(z).applyQuaternion(hq).add(P.bone.handR.getWorldPosition(new V())),dir=mouth.clone().sub(hand),far=dir.length()/z
  // The steel points at the mouth (all the way in it is his hand alone that says where), and only what has not gone in yet is there.
  const on=k*smooth(clamp((far-.08)/.2,0,1));if(on>.01){dir.normalize();const own=new V(0,0,1).applyQuaternion(hq),a=own.clone().lerp(dir,on).normalize(),t=new Q().setFromUnitVectors(own,a),b=P.bone.handR,p=b.parent.getWorldQuaternion(new Q());b.quaternion.copy(p.invert().multiply(t.multiply(b.getWorldQuaternion(new Q()))));b.updateMatrixWorld(true)}
  const show=clamp(far/STEEL[1],.02,1),s=1+(show-1)*Math.min(1,k*1.6);for(const b of P.blades||[]){b.scale.z=s;b.position.z=STEEL[0]*(1-s)}
  const line=new V(0,0,1).applyQuaternion(P.frame('handR',new Q())).applyQuaternion(q.invert());P.sheath.quaternion.copy(SHEATH).slerp(new Q().setFromUnitVectors(DOWN,line),Math.min(1,k*1.3))}
 // ---- one thing at a time ----
 // past: what he was in the middle of. It goes while the new one comes.
 const begin=(id,o)=>{if(cur&&cur.w>.05){past=cur;past.gone=true}cur={id,t:0,w:1,rate:1,legs:1,...o,keys:K.fill({held:0},o.keys),marks:(o.marks||[]).map(([t,f])=>({t,f}))};return cur}
 const end=now=>{if(!cur)return;if(cur.id!=='out')P.loose_=false;slide(0);if(now){cur=past=null;return}cur.gone=true}
 const click=()=>{P.hush_=true;P.draw(false);slide(0);P.loose_=false;const p=put([.2,.99,.1]);fx.burst(p,{count:4,color:'#fff3d6',speed:1.1,up:.3,fall:0,life:.18,size:.05})}
 // Out, before anybody is close enough to matter.
 P.unsheathe=()=>{
  if(cur?.id==='out')return;if(off()||P.locked||P.crouch){P.draw(true);return}
  begin('out',{S:.64,stay:true,legs:0,fight:true,keys:[{t:.1,held:1,hr:[.13,1.0,.2],wr:1,er:[-.4,-.7,.5],...SAYA,turn:.4,lean:.14},{t:.13,hard:true,wr:0,wb:1,...HIP,er:[-.5,-.6,.5]},{t:.24,bh:[-.12,1.14,.6],bd:[.62,.24,.75],bb:[.75,0,-.62],turn:-.05,wl:.8,er:[-.7,-.5,-.4]},{t:.34,hard:true,bh:[-.58,1.2,.32],bd:[-.72,.42,.56],bb:[.2,.8,-.5],turn:-.5,lean:.08,wl:.4},{t:.5,bh:[-.24,1.1,.36],bd:[-.05,.42,.9],bb:[0,.9,-.42],turn:-.1,wl:0},{t:.64,held:0,wb:0,turn:0,lean:0}],
   in_:[.1,.12,.12,.2],marks:[[.12,()=>{P.draw(true);fx.burst(put([.12,1.02,.22]),{count:5,color:'#fff3d6',speed:1.6,up:.3,fall:0,life:.18,size:.05})}],[.36,()=>P.trail.cut()]],edge:[.14,.35]})}
 // And home. What is on the blade comes off first.
 P.putAway=()=>{
  if(cur?.id==='home'||cur?.loose&&!cur.gone)return;if(off()||P.locked||land.busy){P.draw(false);return}
  const run=P.run>.5,o=P.bloody_&&!run?OFF[pick(P.speed>.5?['snap','round']:['snap','round','wipe'])]:null,t0=o?o.S:0,k=run?.62:1,S=t0+1.95*k;P.loose_=true;const red=P.bloody_;P.bloody_=false
  begin('home',{S,stay:true,in_:[t0+.5*k,t0+.66*k,t0+1.3*k,t0+1.3*k],keys:[...(o?o.keys:[{t:.02,held:.2,wb:1,bh:[-.34,1.05,.4],bd:[-.05,.6,.8],bb:[0,.8,-.6]}]),...HOME(t0,k)].map((q,i)=>i?q:{...q,held:q.held??1}).map((q,i,l)=>i===l.length-1?q:{...q,held:i||o?1:q.held}),
   marks:[...(o?[[o.at-.12,()=>!o.cloth&&sfx.play('swing_light',{at:P,volume:.32,rate:1.1})],[o.at,()=>{if(!red)return;if(o.cloth)return sfx.play('bandage',{at:P,volume:.22,rate:1.15});fx.burst(steel(),{count:22,color:'#c4241a',speed:4.2,dir:loc(o.dir).normalize(),up:.3,fall:7,size:.075,life:.7})}]]:[]),
    [Math.max(0,t0+1.3*k-.92),()=>sfx.play('sword_sheathe',{at:P,volume:.8})],[t0+1.3*k,click]]})}
 // Down for what lies on the ground, up again. You can walk off with it.
 const reach0=P.reachOut
 P.reachOut=function(){
  if(off()||P.drawn||P.crouch)return reach0.call(P);const l=land.lifts_;land.lifts_=0
  begin('take',{S:.78,stay:true,keys:[{t:.2,hard:true,held:1,down:.72,lean:.62,bow:.1,fl:[.17,.09,.26],fr:[-.17,.075,-.3],tr:1.1,hr:[-.06,.12+(l||0),.5],wr:1,er:[-.8,.1,-.5],turn:.12,...SAYA},{t:.34,lean:.6,hr:[-.05,.13+(l||0),.47]},{t:.52,down:.2,lean:.2,hr:[-.02,1.0,.24],tr:0},{t:.78,held:0,down:0,lean:0,wr:0,wl:0,turn:0,bow:0}],marks:[[.2,()=>sfx.play('bandage',{at:P,volume:.25})]]})}
 // Heels in: he was running flat out and stops.
 const skid=()=>{const s=snowy()?'#dfe6e8':'#8a8474';begin('skid',{S:.62,stay:true,keys:[{t:.09,hard:true,held:1,lean:-.24,down:.2,turn:-.3,bow:.12,fl:[.17,.09,.5],fr:[-.2,.09,-.2],tl:-.3,hr:[-.52,1.02,-.06],wr:.8,...SAYA},{t:.26,lean:-.16,down:.22,fl:[.17,.09,.46]},{t:.62,held:0,lean:0,down:0,turn:0,bow:0,wr:0,wl:0,tl:0}],
   marks:[[.03,()=>{sfx.play('step_dirt',{at:P,volume:.8,rate:.82});fx.burst(put([.1,.06,.45]),{count:26,color:s,speed:2.4,dir:loc([0,0,1]),up:.8,fall:4,life:.7,size:.12,spread:.2,thin:true})}],[.16,()=>fx.burst(put([.12,.05,.5]),{count:12,color:s,speed:1.6,dir:loc([0,0,1]),up:.6,fall:4,life:.6,size:.11,spread:.2,thin:true})]]})}
 // ---- the small things ----
 const mouth=(n=5,v=.5)=>{const h=P.bone.head.getWorldPosition(new V()),f=new V(0,-.25,1).applyQuaternion(P.frame('head',new Q()));fx.burst(h.addScaledVector(f,.17).add(new V(0,-.03,0)),{count:n,color:'#93a1a8',speed:v,dir:f.setY(.1).normalize(),up:.25,fall:-.35,life:1.1,size:.07,spread:.05,thin:true})}
 const STAND={fl:[.16,.09,.1],fr:[-.17,.09,-.08]}
 const IDLES={
  look:()=>({S:4.6,keys:[{t:.5,held:1,...SAYA,...STAND,turn:.1},{t:1.0,look:.95,turn:.3,side:.03},{t:1.9,look:1.02,bow:-.04},{t:2.7,look:-.9,turn:-.24,side:-.04,bow:0},{t:3.7,look:-1.0,bow:-.05},{t:4.6,held:0,look:0,turn:0,side:0,wl:0}]}),
  brim:()=>({S:3.3,keys:[{t:.45,held:1,...SAYA,...STAND,hr:[-.2,1.2,.3],wr:.7,er:[-.9,-.4,.3]},{t:.8,hr:[-.17,1.6,.27],wr:1,bow:.12},{t:1.15,hard:true,hr:[-.16,1.54,.29],bow:.42,lean:.05},{t:2.1,hr:[-.16,1.53,.29],bow:.46,look:-.12},{t:2.5,hr:[-.2,1.5,.32],bow:.1,wr:.8,look:0},{t:3.3,held:0,wr:0,wl:0,bow:0,lean:0}]}),
  blade:()=>({S:7.1,loose:true,in_:[[.48,.5,.8,1.15],[5.05+.5,5.05+.66,5.05+1.3,5.05+1.3]],keys:[{t:.35,held:1,hr:[.13,1.0,.2],wr:1,er:[-.4,-.7,.5],...SAYA,...STAND,turn:.36,bow:.2},{t:.5,hard:true,wr:0,wb:1,...HIP,er:[-.5,-.6,.5]},{t:1.15,bh:[-.02,1.06,.62],bd:[.42,-.05,-.9],bb:[0,-1,.05],turn:.2},{t:1.7,bh:[-.34,1.36,.36],bd:[.97,.16,.16],bb:[-.16,.98,0],turn:-.05,bow:.12,er:[-.9,-.3,0],hl:[.34,1.38,.4],wl:1,el:[.9,-.3,.3]},{t:2.5,bh:[-.33,1.4,.37],bd:[.97,.2,.14],look:.35,bow:.05},{t:3.2,bb:[-.1,.2,-.97],look:-.1},{t:3.9,bh:[-.34,1.38,.36],bb:[-.16,.98,0],look:.3,bow:.12},
    {t:4.3,bh:[-.2,1.26,.42],bd:[.94,.18,.28],hl:[.14,1.34,.36],look:0,bow:.25},{t:4.95,bh:[-.66,1.14,.2],bd:[.95,.14,.26],turn:-.26,bow:.32},...HOME(5.05).map((q,i,l)=>i===l.length-1?q:{held:1,look:0,...q})],
   marks:[[.48,()=>{P.loose_=true;P.draw(true);fx.burst(put([.12,1.02,.2]),{count:4,color:'#fff3d6',speed:1.1,up:.3,fall:0,life:.18,size:.05})}],[2.9,()=>fx.burst(steel(),{count:1,color:'#ffffff',speed:.02,up:0,fall:0,life:.3,size:.07})],[4.35,()=>sfx.play('bandage',{at:P,volume:.2,rate:1.1})],[5.05+1.3-.92,()=>sfx.play('sword_sheathe',{at:P,volume:.7})],[5.05+1.3,click]]}),
  earth:()=>{const c=snowy()?'#94a1a8':ground();return {S:5.2,keys:[{t:.55,hard:true,held:1,down:.86,lean:.5,bow:.2,fl:[.17,.09,.3],fr:[-.17,.075,-.34],tr:1.2,hr:[-.1,.2,.5],wr:1,er:[-.8,.1,-.5],hl:[.2,.62,.34],wl:1,el:[.8,0,-.3]},{t:.8,hard:true,hr:[-.1,.07,.52],lean:.56},{t:1.25,hr:[-.08,.08,.48]},{t:1.8,hr:[-.1,.9,.42],lean:.24,bow:.42,er:[-.8,-.4,-.2],down:.84},{t:3.4,hr:[-.09,.93,.43],bow:.46,lean:.22},{t:3.9,hr:[-.12,.72,.36],bow:.3,look:0},{t:4.3,down:.4,lean:.2,wr:.3,bow:0,tr:.3},{t:5.2,held:0,down:0,lean:0,wr:0,wl:0,tr:0}],
   marks:[[.8,()=>{sfx.play(snowy()?'step_snow':'step_dirt',{at:P,volume:.35,rate:1.2});fx.burst(put([-.1,.05,.52]),{count:10,color:c,speed:.7,up:.6,fall:4,size:.08,thin:true})}],...Array.from({length:14},(_,i)=>[1.85+i*.12,()=>{const h=P.bone.handR.getWorldPosition(new V());fx.burst(h.add(new V(0,-.07,0)),{count:4,color:c,speed:.2,dir:new V(land.world.wind?.x||.5,0,land.world.wind?.z||.2).normalize(),up:0,fall:3.4,life:1,size:.08,spread:.06,thin:.5})}])]}},
  sky:()=>({S:4.0,keys:[{t:.7,held:1,...SAYA,...STAND,bow:-.2},{t:1.3,bow:-.62,lean:-.07,look:.2,hr:[-.2,1.62,.24],wr:.9,er:[-.9,-.2,.3]},{t:2.6,bow:-.68,look:-.15,hr:[-.2,1.66,.2]},{t:3.2,bow:-.2,look:0,lean:0,wr:.3},{t:4.0,held:0,bow:0,wr:0,wl:0}]}),
  neck:()=>({S:3.4,keys:[{t:.45,held:1,hr:[.06,1.38,.16],wr:.9,er:[-.5,-.6,.6],...SAYA,...STAND},{t:.75,hard:true,hr:[.12,1.45,.03],wr:1,side:.05,bow:.12},{t:1.3,side:.1,look:-.35,bow:.2},{t:1.9,side:-.04,look:.35,bow:.12},{t:2.4,look:0,bow:-.12,side:0,hr:[.08,1.42,.08]},{t:2.75,wr:.5,hr:[-.1,1.2,.26],bow:0},{t:3.4,held:0,wr:0,wl:0}]}),
  cold:()=>({S:5.4,cold:true,keys:[{t:.55,held:1,hl:[-.1,1.18,.2],hr:[.1,1.22,.24],wl:1,wr:1,el:[.8,-.5,.3],er:[-.8,-.5,.3],lean:.12,bow:.2,sh:.5,...STAND},{t:1.2,sh:1.2,hl:[-.13,1.16,.2],hr:[.13,1.2,.24]},{t:2.2,sh:.9,lean:.15},{t:2.75,hl:[.045,1.4,.23],hr:[-.045,1.4,.23],el:[.6,-.9,.2],er:[-.6,-.9,.2],bow:.3,sh:.3},{t:3.5,bow:.34},{t:3.8,hl:[.06,1.38,.24],hr:[-.02,1.41,.24]},{t:4.0,hl:[.02,1.42,.24],hr:[-.06,1.38,.24]},{t:4.2,hl:[.06,1.38,.24],hr:[-.02,1.41,.24]},{t:4.6,wl:.5,wr:.5,bow:.1,sh:0},{t:5.4,held:0,wl:0,wr:0,lean:0,bow:0}],
   marks:[[1.1,()=>mouth(5)],[2.1,()=>mouth(5)],[2.95,()=>mouth(9,.8)],[3.4,()=>mouth(7,.7)]]})}
 const next=()=>{const l=['look','brim','blade','earth','sky','neck',...(snowy()?['cold','cold']:[])].filter(k=>!((k==='blade')&&fight.near(P.pos,30)));if(land.habit_)return land.habit_
  if(snowy()&&last!=='cold'&&!deck.includes('cold'))deck.unshift('cold');deck=deck.filter(k=>l.includes(k));if(!deck.length)deck=l.map(k=>[Math.random()+(k===last?1:0),k]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);return deck.shift()}
 // ---- what he turns his head to ----
 const seek=()=>{
  const f=new V(Math.sin(P.yaw),0,Math.cos(P.yaw));let best=null,s=1e9;const add=(p,y,k=1,r=HABITS.gaze)=>{const x=p.x-P.pos.x,z=p.z-P.pos.z,d=Math.hypot(x,z);if(d<.5||d>r)return;const c=(x*f.x+z*f.z)/d;if(c<-.15)return;const q=d*k-1.2*c;if(q<s){s=q;best={p:new V(p.x,y,p.z),d}}}
  for(const e of fight.enemies)if(e.dead!==undefined&&!e.gone_&&!e.swallowed)add(e.pos,e.pos.y+.1,.8,4.5)
  for(const q of land.people)if(q.shown!==false&&!q.inside&&q.dead===undefined)add(q.pos,q.pos.y+1.45)
  for(const u of land.uses)if(!u.when||u.when())add(u,world.height(u.x,u.z)+.5,1.1,4)
  return best}
 // ---- laid over the picture, at the very end of it (player.js after) ----
 P.habit=function(){
  const dt=this.dt_||0;clock+=dt;const mv=clamp(this.speed/(this.pace.walk*.8),0,1),cut=scene(),out=off(),calm=!out&&!this.drawn,ease=(v,to,s)=>v+(to-v)*follow(out&&s>.05?.05:s,dt)
  // ---- begin, go on, stop ----
  if(dt>0){
   if(cur){
    if(out||this.crouch&&!cur.fight||cur.id==='home'&&(!this.drawn||fight.near(this.pos,9))||cur.id==='out'&&cur.t>.2&&!this.drawn)end(scene())
    else if(!cur.stay&&(mv>.15||!free()||fight.near(this.pos,12))){if(cur.loose&&this.drawn&&!cur.gone&&!off()&&!fight.near(this.pos,9)){end();this.putAway()}else end()}
   }
   if(cur){cur.t+=dt*cur.rate;if(cur.gone){cur.w=ease(cur.w,0,.07);if(cur.w<.02)cur=null}else if(cur.t>=cur.S){if(cur.loose)this.loose_=false;cur=null}}
   if(past){past.t+=dt*past.rate;past.w=ease(past.w,0,.07);if(past.w<.02)past=null}
   if(!cur&&this.loose_)this.loose_=false
   // Flat out, and then nothing.
   const fast=this.speed>this.pace.run*.8&&(this.open_||0)>.25&&!out;if(fast)ran=.12;else ran-=dt
   if(ran>0&&!fast&&!out&&!cur&&!(this.intent>0)&&!this.drawn)skid(),ran=0
   // Nothing to do, and time for it.
   if(calm&&free()&&!this.crouch&&this.stillFor>.4&&this.calmFor>4&&!fight.near(this.pos,12)&&!land.near?.()?.person){if(!cur&&this.stillFor>1&&(wait-=dt)<0){const k=next(),q=IDLES[k];if(q){begin(k,q());last=k}wait=HABITS.gap[0]+Math.random()*(HABITS.gap[1]-HABITS.gap[0])}}else if(mv>.3||out)wait=Math.max(wait,HABITS.idle*.8)
   if((gaze.t-=dt)<0){gaze.t=.3;gaze.off-=.3;if(gaze.off<0){const g=calm&&!land.busy&&!this.locked?seek():null;if(g&&gaze.to&&g.p.distanceTo(gaze.to)<.6)gaze.for=(gaze.for||0)+.3;else gaze.for=0;gaze.to=g?.p||null;if(gaze.for>3.4){gaze.off=3.5+3*Math.random();gaze.to=null;gaze.for=0}}else gaze.to=null}
   // The cold shows.
   if(!scene()&&snowy()&&(breath-=dt)<0){breath=(this.run>.5?1.1:2.7)+Math.random()*.6;if(!this.drawn||mv<.5)mouth(4,.4)}
  }
  if(hang>0&&!sheathed){hang=Math.max(0,hang-dt*4);P.sheath.quaternion.copy(SHEATH).slerp(LINE,smooth(hang))}
  // A film has him: nothing of this. A cut or a dash: gone in a blink, but never from one picture to the next.
  if(cut){rest=bank=slope=brush=hurt=gaze.w=0;if(cur)end(true);return}
  if(out&&!(rest>.01)&&!cur&&Math.abs(bank)+Math.abs(slope)<.01){bank=slope=brush=hurt=gaze.w=0;return}
  const own=calm&&!this.crouch,arms=1-(cur?.w||0)*(cur&&!cur.gone?1:0)
  rest=ease(rest,calm&&!(this.bite_>0)?1:0,.16);hurt=ease(hurt,own&&this.hp<=1&&this.maxHp>2?1:0,.3)
  brush=ease(brush,own&&!this.locked&&mv>.4&&this.run<.6&&grassAt(world,this.pos.x,this.pos.z)>=HABITS.grass?1:0,.25)
  // ---- the trunk ----
  bank=ease(bank,out?0:clamp((this.yawV||0)*this.speed*.0085,-.24,.24)*mv,.1)
  {const s=this.speed>.4?(world.height(this.pos.x+Math.sin(this.yaw)*.7,this.pos.z+Math.cos(this.yaw)*.7)-world.height(this.pos.x-Math.sin(this.yaw)*.5,this.pos.z-Math.cos(this.yaw)*.5))/1.2:0;slope=ease(slope,out?0:clamp(s*.42,-.2,.26)*mv,.22)}
  if(Math.abs(bank)>.004){const q=new Q().setFromAxisAngle(UP,this.yaw);this.bank('spine001',-bank*.6,q);this.bank('spine003',-bank*.4,q);this.bank('head',bank*.55,q)}
  if(Math.abs(slope)>.004){this.tip('spine001',slope*.7);this.tip('head',-slope*.5)}
  // ---- the head ----
  {let y=0,p=0;if(gaze.to){const x=gaze.to.x-this.pos.x,z=gaze.to.z-this.pos.z,a=Math.atan2(x,z)-this.yaw;y=clamp(Math.atan2(Math.sin(a),Math.cos(a)),-1.05,1.05);p=clamp(Math.atan2(this.pos.y+1.5-gaze.to.y,Math.hypot(x,z)),-.2,.62)}
   gaze.w=ease(gaze.w,gaze.to?1-.45*this.run:0,.28);if(gaze.to){gaze.yaw=ease(gaze.yaw,y,.16);gaze.pitch=ease(gaze.pitch,p,.16)}const w=gaze.w*arms;if(w>.01){this.twist('spine003',gaze.yaw*.22*w);this.twist('head',gaze.yaw*.7*w);this.tip('head',gaze.pitch*.75*w*Math.cos(gaze.yaw))}}
  // ---- the hands ----
  if(rest>.01){const h=this.bone.hips.getWorldPosition(new V()),q=this.frame('hips',new Q()),to=new V(.235,.075,.15).multiplyScalar(this.size).applyQuaternion(q).add(h),hand=this.bone.handL.getWorldPosition(new V());this.arm('L',hand.lerp(to,.94*smooth(rest)),loc([.85,-.15,-.55]))}
  if(brush>.01){const s=Math.sin(this.phase*Math.PI*2),to=put([-.5,.74+.03*s,.04+.09*s]),hand=this.bone.handR.getWorldPosition(new V());this.arm('R',hand.lerp(to,smooth(brush)),loc([-.5,-.3,-.7]));this.bank('spine001',.05*brush,new Q().setFromAxisAngle(UP,this.yaw))
   if(dt>0&&brush>.7&&(letter-=dt*this.speed)<0){letter=.42;fx.burst(this.bone.handR.getWorldPosition(new V()).add(new V(0,-.08,0)),{count:3,color:'#8f9a78',speed:.8,dir:loc([0,0,-1]),up:.7,fall:1.6,life:.7,size:.09,spread:.1,thin:true})}}
  if(hurt>.01){const w=smooth(hurt),s=Math.sin(this.phase*Math.PI*2);this.tip('spine001',.13*w);this.tip('head',.1*w);this.bank('spine001',(.05+.05*s*mv)*w,new Q().setFromAxisAngle(UP,this.yaw));if(brush<.5){const c=this.bone.spine001.getWorldPosition(new V()),to=loc([-.03,.03,.17]).multiplyScalar(this.size).add(c),hand=this.bone.handR.getWorldPosition(new V());this.arm('R',hand.lerp(to,w),loc([-.8,-.4,-.1]))}
   if(dt>0&&(drip-=dt)<0){drip=1.3+Math.random();fx.burst(put([-.06,.95,.16]),{count:5,color:'#c4241a',speed:.5,up:0,fall:7,size:.06})}}
  for(const q of [past,cur])if(q){
   const n=K.sample(q.keys,q.t),still=1-mv;n.held*=q.w;n.legs*=q.legs*still;n.down*=still
   if(n.down*n.held>.002){const z=this.size,B=this.restP,low=(B.hipsL??B.hips).y-B.thighL.distanceTo(B.shinL)-.075*z,d=n.down*low*n.held;this.root.position.y-=d;this.sunk=(this.sunk||0)+d;this.root.updateMatrixWorld(true)}
   K.apply({f:this,now:n,clock})}
  if(cur){const w=cur.w
   if(cur.in_){const l=Array.isArray(cur.in_[0])?cur.in_:[cur.in_],t=cur.t;let k=0;for(const [a,b,c,d] of l)if(t>a&&t<d)k=Math.max(k,smooth(clamp((t-a)/(b-a),0,1))*(d>c?1-smooth(clamp((t-c)/(d-c),0,1)):1));slide(this.drawn?k*w:0)}
   // What happens on the way: now, with his hands where they are in this picture.
   if(dt>0&&!cur.gone)for(const m of cur.marks)if(!m.done&&cur&&cur.t>=m.t){m.done=true;m.f()}
   if(cur?.edge&&cur.t>cur.edge[0]&&cur.t<cur.edge[1]&&this.drawn&&dt>0)this.edge()
  }
 }
 land.habits={begin:k=>{const q=IDLES[k];if(q){begin(k,q());last=k}},get now(){return cur?.id},IDLES,skid,HABITS,stop:()=>end(true)}
}
