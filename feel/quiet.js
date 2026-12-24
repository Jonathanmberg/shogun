// Two more ways to kill a man who never saw you (Jonathan, 2026-12-24: "add more stuff like animations to our character in open play").
// The first one is in kneel.js (shadow): a hand on his mouth and the blade through his back. These take turns with it:
//  reap: his head pulled back, the blade across, and you are already stepping away when he goes down.
//  drag: torn off his feet backwards, down where nobody sees him, your hand on his mouth, and all of your weight.
// A captain still takes half of it and turns on you (kneel.js). Nothing here makes more noise than the first one.
// f along the way he faces (0 is where he stood, minus is behind him), l to his left, y how far you have turned from the way he faces. Meters, seconds.
import * as THREE from 'three'
import {at} from './finishers.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,Q=THREE.Quaternion,PI=Math.PI
const WAYS={
 reap:{tail:2.35,room:[[-1.05,0]],make:({K,z,flat,mouth,brow,quiet,spill,die,own})=>({
  way:[{t:.72,f:-.5,l:0,y:0},{t:.98,f:-.62},{t:1.36,f:-1.06},{t:2.35,f:-1.08,l:0,y:0}],
  me:[{t:.1,hard:true,held:1,down:.08,lean:.12,fl:[.17,.09,.22],fr:[-.2,.09,-.3],tr:.35,wl:1,el:[.9,.5,-.1],wb:1,bh:[-.58,1.05*z,.2],bd:[.1,.35,.93],bb:[0,.9,-.35],er:[-1,.1,-.2],turn:-.12,bow:.1},
   {t:.25,hard:true,bh:[-.42,1.36*z,.5],bd:[.94,.05,.34],bb:[-.34,0,.94]},{t:.56,lean:.06,down:.05},
   {t:.7,hard:true,bh:[-.86,1.4*z,.16],bd:[.42,.1,.9],bb:[-.9,.1,.42],turn:-.62,lean:.12},{t:.84,bh:[-.9,1.28,0],bd:[-.12,.1,1]},
   {t:.98,wl:.5,turn:-.3},{t:1.12,wl:0,lean:.2,down:.24,bh:[-.62,.98,.1],bd:[-.4,.1,.9],bb:[0,1,0],turn:-.1,tr:0,fl:[.18,.09,.3],fr:[-.2,.09,-.26]},
   {t:1.42,bh:[-.36,1.1,.34],bd:[-.16,.92,.3],bb:[0,.3,-.94],down:.26,lean:.14},{t:1.55,hard:true,bh:[-.62,.76,.16],bd:[-.8,-.5,.32],bb:[-.5,.8,.2],turn:-.42,down:.3,lean:.2},{t:1.9,turn:-.3,bh:[-.57,.78,.14],bd:[-.62,-.62,.46]},{t:2.35,held:0,wb:0,down:0,lean:0,turn:0,bow:0}],
  him:[{t:.11,hard:true,held:1,lean:-.14,bow:-.62,hl:[.17,1.52,.14],hr:[-.17,1.48,.16],wl:.9,wr:.9,el:[.9,-.1,.4],er:[-.9,-.1,.4],fl:[.15,.09,.14],fr:[-.14,.09,-.08],sh:.8},{t:.52,lean:-.18,bow:-.78,sh:1.9,side:.04},
   {t:.71,hard:true,lean:-.12,bow:-.95,side:0,hl:[.06,1.38,.15],hr:[-.06,1.36,.17],wl:1,wr:1,sh:2.4},{t:1.02,lean:.02,bow:-.42,down:.16,sh:1.8},
   {t:1.32,hard:true,down:.98,fr:[-.15,.075,-.45],tr:1.25,fl:[.17,.09,.24],lean:.2,bow:.1,side:-.06,hl:[.06,.98,.17],hr:[-.05,.96,.19],sh:1},{t:1.5,...K.DOWN,lean:.12,bow:.05,side:.03,sh:.6},
   {t:1.72,down:1.02,lean:.3,tip:.35,go:.08,bow:.4,wl:.4,wr:.4,sh:0,side:0},{t:2.0,hard:true,down:flat,lean:.05,tip:1.5,go:.44,bow:-.05,wl:1,wr:1,hl:[.44,.07,.62],hr:[-.5,.07,.7],el:[1,.2,-.2],er:[-1,.2,-.2],tl:1.35,tr:1.35},{t:2.1,tip:1.45},{t:2.22,hard:true,tip:1.5}],
  marks:[[0,()=>{own.left=brow}],[.06,()=>sfx.play('bandage',{at:own.e,volume:.4})],[.7,()=>{sfx.play('cut',{at:own.e,volume:.6});quiet(.09);spill(.34,54,3.4,.35);die();K.tips(own.e)}],[.74,()=>K.drop(own.e)],[.9,()=>spill(.3,26,1.8,.1)],[1.0,()=>{own.left=null}],
   [1.32,()=>K.dust(own.e,[-.15,0,0],8)],[1.55,()=>sfx.play('swing_light',{at:own.P,volume:.22})],[2.0,()=>{K.dust(own.e,[0,0,.75],16);sfx.play('body_fall',{at:own.e,volume:.3});own.pool(.75)}]]})},
 drag:{tail:2.75,room:[[-.7,0],[-1.05,0],[-.45,-.62]],make:({K,z,flat,mouth,collar,quiet,spill,die,own})=>({
  way:[{t:.12,f:-.6,l:-.02,y:0},{t:.3,f:-.66,l:-.42,y:.35},{t:.48,f:-.54,l:-.64,y:1.2},{t:.62,f:-.42,l:-.62,y:PI/2},{t:2.75,f:-.42,l:-.62,y:PI/2}],
  me:[{t:.1,hard:true,held:1,down:.1,lean:.2,fl:[.17,.09,.26],fr:[-.2,.09,-.26],wl:1,el:[.9,-.2,-.3],wb:1,bh:[-.5,.9,-.2],bd:[-.3,-.2,.93],bb:[0,1,0],er:[-.8,.1,-.8],bow:.1},{t:.3,hard:true,lean:-.32,turn:.6,down:.34,bow:.35,fr:[-.24,.09,-.34],bh:[-.56,.95,-.1]},
   {t:.48,hard:true,lean:.42,down:.8,turn:.1,fl:[.2,.09,.36],fr:[-.22,.075,-.3],tr:1.2},{t:.62,lean:.74,down:.98,turn:0,bow:.2},
   {t:.78,bh:[-.34,.98,.2],bd:[.2,-.95,.2],bb:[0,.2,.97],er:[-1,.3,.1],lean:.62},{t:.93,bh:[-.12,1.08,.4],bd:[.04,-1,.05],bb:[0,.05,1],lean:.5,turn:-.2},
   {t:1.02,hard:true,bh:[-.09,.6,.52],lean:.88,turn:.1,bow:.3},{t:1.12,hard:true,bh:[-.09,.56,.52],lean:.9},{t:1.34,hard:true,bb:[.92,0,.38],side:.06},{t:1.74,lean:.84,side:0},
   {t:1.92,hard:true,bh:[-.22,1.0,.36],bd:[.1,-.95,.3],bb:[.2,.3,.93],lean:.6,wl:.9},{t:2.08,wl:0,lean:.34,look:.95,bow:-.05,bh:[-.46,.84,.24],bd:[-.4,.0,.9],bb:[0,1,0]},{t:2.36,look:-.9,down:.7,lean:.26},{t:2.6,look:-.6,down:.4},{t:2.75,held:0,wb:0,down:0,lean:0,turn:0,look:0,bow:0}],
  him:[{t:.12,hard:true,held:1,lean:-.24,bow:-.35,hl:[.32,1.5,.22],hr:[-.36,1.46,.22],wl:.9,wr:.9,el:[.9,.1,.2],er:[-.9,.1,.2],fl:[.15,.09,.2],fr:[-.14,.09,.05]},
   {t:.24,tip:-.45,fl:[.14,.34,.52],fr:[-.16,.2,.4],lean:-.14,hl:[.56,1.5,-.1],hr:[-.6,1.4,-.1],kn:[.16,.5,.9]},
   {t:.42,hard:true,tip:-1.5,down:flat,go:-.02,lean:-.06,bow:.05,fl:[.2,.1,.8],fr:[-.2,.1,.78],hl:[.55,.07,-.5],hr:[-.55,.07,-.45],el:[1,.3,.2],er:[-1,.3,.2],kn:[.2,1,.2],wl:1,wr:1},{t:.5,tip:-1.42},
   {t:.64,tip:-1.5,bow:.3,hl:[.16,.42,-.5],hr:[-.22,.34,-.44],sh:1.4},{t:.94,fl:[.2,.16,.66],fr:[-.22,.1,.76],sh:1.8},
   {t:1.03,hard:true,bow:.6,sh:2.2,fl:[.22,.36,.6],fr:[-.2,.3,.62],hl:[.1,.4,-.36],hr:[-.14,.4,-.34]},{t:1.2,fl:[.2,.12,.76],fr:[-.22,.22,.6],bow:.3},{t:1.35,hard:true,bow:.5,fl:[.2,.24,.66],sh:2.6},{t:1.62,fl:[.22,.1,.8],fr:[-.24,.12,.74],bow:.1,sh:.8},
   {t:1.86,sh:0,bow:0,look:.4,hl:[.52,.07,-.4],hr:[-.5,.07,-.44],fr:[-.26,.1,.76]}],
  marks:[[0,()=>{own.left=collar}],[.06,()=>sfx.play('bandage',{at:own.e,volume:.45})],[.14,()=>K.tips(own.e)],[.3,()=>K.drop(own.e)],[.42,()=>{K.dust(own.e,[0,0,-.55],18);sfx.play('body_fall',{at:own.e,volume:.36,rate:1.1})}],[.46,()=>{own.left=mouth}],[.62,()=>sfx.play('bandage',{at:own.e,volume:.3,rate:.9})],
   [1.02,()=>{sfx.play('stab_in',{at:own.e,volume:.55});quiet(.1);spill(-.36,30,2.2,.9,true)}],[1.34,()=>{sfx.play('stab_in',{at:own.e,volume:.3,rate:.9});spill(-.36,22,1.8,.8,true);die();K.tips(own.e);own.pool(-.36)}],[1.9,()=>{sfx.play('stab_out',{at:own.e,volume:.35});spill(-.36,14,1.5,.7,true)}],[2.02,()=>{own.left=null}]]})}
}
// Without a sword (player.js bare): your arm round his neck from behind, back and down with him, until he is quiet.
WAYS.choke={tail:3.1,room:[[-1.0,0],[-1.3,0]],make:({K,z,flat,mouth,quiet,die,own})=>({
  way:[{t:.12,f:-.34,l:0,y:0},{t:.5,f:-.5,l:.03,y:.08},{t:1.0,f:-.78,l:.03,y:.1},{t:2.3,f:-.86,l:.03,y:.1},{t:3.1,f:-1.0,l:0,y:0}],
  me:[{t:.12,hard:true,held:1,down:.06,lean:.1,fl:[.18,.09,.2],fr:[-.2,.09,-.22],wl:1,el:[.8,-.1,-.5],wb:1,bh:[.05,1.4*z,.42],bd:[1,.1,.1],bb:[0,1,0],er:[-1,.35,-.1],bow:.1,turn:.1},{t:.3,hard:true,bh:[.2,1.44*z,.2],lean:-.06,down:.14,turn:-.12},
   {t:.62,lean:-.2,down:.3,fr:[-.24,.09,-.44],fl:[.22,.09,.1],bow:.24},{t:1.0,hard:true,lean:-.16,down:.6,side:.04},{t:1.4,lean:-.2,side:-.04},{t:1.8,lean:-.14,side:.03},{t:2.24,lean:-.1,down:.56,side:0},
   {t:2.5,bh:[-.28,1.0,.3],wl:.2,lean:.25,down:.5,bow:.3},{t:2.8,wl:0,lean:.08,down:.14,look:.7,bow:0},{t:3.1,held:0,wb:0,down:0,lean:0,turn:0,look:0,side:0}],
  him:[{t:.14,hard:true,held:1,lean:-.16,bow:-.4,hl:[.12,1.46,.12],hr:[-.12,1.46,.12],wl:1,wr:1,el:[1,-.1,.4],er:[-1,-.1,.4],fl:[.15,.09,.16],fr:[-.14,.09,-.04],sh:1},{t:.4,lean:-.26,down:.1,fl:[.16,.2,.4],fr:[-.15,.09,.12],sh:2},
   {t:.7,lean:-.3,down:.42,fl:[.18,.09,.5],fr:[-.16,.24,.36],hl:[.2,1.2,.1],hr:[-.16,1.24,.12],sh:2.4},{t:1.0,hard:true,down:.72,lean:-.3,fl:[.2,.09,.62],fr:[-.18,.1,.5],sh:2.6},{t:1.24,fl:[.2,.2,.56],fr:[-.18,.09,.62],sh:2.8,side:.06},{t:1.5,fl:[.2,.09,.7],fr:[-.18,.16,.52],side:-.06,sh:2},{t:1.8,sh:1.1,side:.02,fr:[-.18,.09,.62]},
   {t:2.1,hard:true,sh:0,wl:.2,wr:.2,bow:.5,hl:[.34,.5,.05],hr:[-.34,.48,.05]},{t:2.5,hard:true,down:flat,tip:-.9,go:-.1,lean:-.1,bow:.2,fl:[.2,.1,.8],fr:[-.2,.1,.78]},{t:2.78,hard:true,tip:-1.5,lean:-.04,bow:-.05,look:.5,hl:[.52,.07,-.2],hr:[-.5,.07,-.3],wl:1,wr:1}],
  marks:[[.05,()=>sfx.play('bandage',{at:own.e,volume:.5})],[.14,()=>{own.left=mouth}],[.3,()=>K.tips(own.e)],[.5,()=>K.drop(own.e)],[.72,()=>sfx.play('step_dirt',{at:own.e,volume:.5})],[1.0,()=>sfx.play('bandage',{at:own.e,volume:.4,rate:.85})],[1.24,()=>sfx.play('step_dirt',{at:own.e,volume:.35})],[1.5,()=>sfx.play('step_dirt',{at:own.e,volume:.3})],
   [2.08,()=>{quiet(.05);die()}],[2.3,()=>{own.left=null}],[2.76,()=>{K.dust(own.e,[0,0,-.4],12);sfx.play('body_fall',{at:own.e,volume:.3})}]]})}
export function quiets(land){
 const {fight,player:P,effects:fx,world}=land,K=land.knees.kit,first=land.knees.shadow;let deck=[],last=''
 const run=(e,k)=>{
  const w=WAYS[k],{z,yaw,r,W,S,D,steps}=K.sneak(e,w.tail),L=new V(r.z,0,-r.x),E0=e.pos.clone(),a=land.knees.drive(P),b=land.knees.drive(e),red=e.rank.wet?'#4d7a66':e.rank.jerks?'#b98a55':'#c4241a'
  const head=(x,y,d)=>()=>e.bone.head.getWorldPosition(new V()).add(new V(x,y,d).multiplyScalar(z).applyQuaternion(e.frame('head',new Q())))
  const own={e,P,get left(){return a.left},set left(f){a.left=f},pool:f=>{const x=e.pos.x+r.x*f*z,q=e.pos.z+r.z*f*z;if(!e.rank.jerks)fx.pool(x,K.ground(x,q),q,.75*z)}}
  const d=w.make({K,z,own,flat:K.flatOut(e),mouth:head(0,.045,.13),brow:head(0,.19,.09),collar:()=>K.neck(e).addScaledVector(r,-.07).add(new V(0,-.05*z,0)),quiet:n=>{fight.freeze=Math.max(fight.freeze||0,n)},
   spill:(f,n,speed,up,flat)=>{const c=flat?new V(E0.x+r.x*f*z,e.pos.y+.24*z,E0.z+r.z*f*z):K.neck(e).addScaledVector(r,.08*z);fx.burst(c,{count:n,color:red,speed,up,dir:flat?new V(0,1,0):r,fall:5,size:.09})},
   die:()=>{b.corpse=true;e.final=e.hushed_=true;fight.doomed=e;e.keep=(e.keep||4)+2;e.die(r.clone(),false);fight.after();fight.doomed=null;e.slide=null;e.play({...land.knees.still,fade:0});e.fade=0;e.goal=e.yaw}})
  const way=[{t:0,f:-D,l:0,y:0},...d.way];let t=0
  const go=dt=>{t+=dt;const k=t-W;if(k>w.tail||P.dead||!land.knees.cast.has(P)){land.systems=land.systems.filter(q=>q!==go);return}if(k<0)return
   const p=E0.clone().addScaledVector(r,at(way,'f',k)).addScaledVector(L,at(way,'l',k));P.pos.x=p.x;P.pos.z=p.z;P.yaw=P.goal=P.headYaw=yaw+at(way,'y',k);P.yawV=P.headV=0;if(e.dead===undefined)e.yaw=e.goal=e.headYaw=yaw}
  land.systems.unshift(go);a.now={...K.REST,held:0};b.now={...K.REST,held:0}
  const late=l=>l.map(q=>({...q,t:q.t+W}))
  K.act(P,[{t:Math.max(.06,W-.12),held:0,wb:.4,bh:[-.4,.8,-.2],bd:[-.1,-.2,1],down:.3,lean:.4},...late(d.me)],[...steps,...d.marks.map(([q,f])=>[q+W,f]),[S-.12,K.free]].sort((p,q)=>p[0]-q[0]),()=>{land.knees.cast.get(P)?.off();P.stop(.2)})
  K.act(e,[{t:Math.max(.02,W-.02),held:0},...late(d.him)]);last=k}
 const room=(e,k)=>{const r=[Math.sin(e.yaw),Math.cos(e.yaw)];return WAYS[k].room.every(([f,l])=>{const x=e.pos.x+r[0]*f+r[1]*l,z=e.pos.z+r[1]*f-r[0]*l;return world.open(x,z)&&Math.abs(K.ground(x,z)-e.pos.y)<.45})}
 const pick=e=>{if(e.size>1.25)return null;const l=['plain','reap','drag'].filter(k=>k==='plain'||room(e,k))
  // In high grass he goes down into it, most of the time.
  if(P.inGrass&&l.includes('drag')&&last!=='drag'&&Math.random()<.6)return 'drag'
  deck=deck.filter(k=>l.includes(k));if(!deck.length)deck=l.map(k=>[Math.random()+(k===last?1:0),k]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);return deck.shift()}
 land.knees.shadow=e=>{const k=P.fists?'choke':e.rank.captain&&e.spares_?null:WAYS[land.quiet_]?land.quiet_:pick(e);if(!k||k==='plain'){last='plain';return first(e)}run(e,k)}
}
