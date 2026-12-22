// The people on the gold screens, posed by hand joint by joint: feet, hips, back, head, hands and blade.
// Nothing here is borrowed from the fight clips, so a man stands, kneels, bows and lifts a sword the way he should.
// x: to his own left, y: up from his floor, z: the way he faces. Meters, for a man of size 1.
import * as THREE from 'three'
import {Fighter,move,smooth} from './fighter.js'
const V=THREE.Vector3,Q=THREE.Quaternion,UP=new V(0,1,0)
const REST={hip:.915,hz:-.03,hp:0,lean:0,turn:0,side:0,bow:.04,look:0,legs:1,fl:[.12,.1,.03],fr:[-.12,.1,-.09],pl:0,pr:0,kl:[.25,0,1],kr:[-.25,0,1],
 hl:[.27,.84,.05],hr:[-.27,.84,.05],wl:1,wr:1,el:[.5,-.3,-.8],er:[-.5,-.3,-.8],bh:[-.27,.84,.05],bd:[0,-.5,.85],bb:[0,1,0],wb:0,two:0}
const wide={fl:[.14,.1,.3],fr:[-.16,.1,-.34],hip:.84}
export const P={
 stand:{},
 // One hand on the scabbard.
 watch:{hl:[.27,.97,.2],el:[.8,-.2,-.5]},
 // Sword out, hanging at his side.
 low:{wb:1,bh:[-.29,.86,.12],bd:[0,-.42,.9]},
 // The sword straight ahead in both hands.
 front:{...wide,wb:1,two:1,bh:[-.03,1.02,.42],bd:[0,.38,.92],er:[-.6,-.7,-.2],el:[.6,-.7,-.2]},
 // Let down: the arm hangs, the blade points at the ground behind him.
 spent:{wb:1,bh:[-.3,.86,-.04],bd:[0,-.62,-.78],bow:.18},
 // Over the head, both hands, ready to come down.
 high:{...wide,hip:.86,wb:1,two:1,bh:[-.03,1.87,.31],bd:[0,.72,-.69],er:[-.9,.1,.2],el:[.9,.1,.2],bow:.12},
 // On the way down.
 fall:{...wide,hip:.82,lean:.14,wb:1,two:1,bh:[-.03,1.5,.52],bd:[0,.72,.7],er:[-.8,-.3,.2],el:[.8,-.3,.2],bow:.25},
 // Beside the ear, the blade straight up.
 ear:{...wide,wb:1,two:1,turn:-.5,look:.45,bh:[-.26,1.42,.16],bd:[0,1,-.12],er:[-.9,-.5,.1],el:[.4,-.8,.4]},
 // Pointed at someone, one arm.
 point:{wb:1,turn:.35,look:-.3,bh:[-.12,1.38,.55],bd:[0,.02,1],er:[-.6,-.7,0],fl:[.14,.1,-.12],fr:[-.1,.1,.2],hip:.89},
 // The blade held behind him, low.
 behind:{...wide,hip:.78,lean:.16,wb:1,two:1,turn:-.55,look:.5,bh:[-.24,.88,-.08],bd:[0,-.12,-1],er:[-.7,-.2,-.6],el:[.3,-.8,.4]},
 // Deep in the knees, the blade flat over his shoulder.
 deep:{fl:[.24,.1,.44],fr:[-.24,.1,-.46],kl:[.5,0,1],kr:[-.7,0,.7],hip:.64,lean:.12,wb:1,two:1,turn:-.3,look:.25,bh:[-.16,1.12,.24],bd:[0,.32,-.95],er:[-.9,-.4,.1],el:[.6,-.7,.3]},
 // The point up in front of the face.
 up:{...wide,hip:.88,wb:1,two:1,bh:[-.03,1.2,.36],bd:[0,.96,.26],er:[-.7,-.7,0],el:[.7,-.7,0]},
 // Crouched over a sword still in its scabbard.
 iai:{fl:[.16,.1,.36],fr:[-.16,.1,-.36],hip:.7,lean:.34,bow:-.12,turn:.25,look:-.2,hl:[.24,.82,.2],hr:[.08,.84,.38],el:[.8,.1,-.5],er:[-.5,-.6,.2]},
 // Both knees on the ground, sitting on his heels.
 sit:{hip:.29,hz:-.16,hp:.04,fl:[.09,.065,-.3],fr:[-.09,.065,-.3],pl:1.75,pr:1.75,kl:[.12,-.25,1],kr:[-.12,-.25,1],hl:[.13,.36,.13],hr:[-.13,.36,.13],el:[.5,0,-.6],er:[-.5,0,-.6],bow:.1},
}
Object.assign(P,{
 sad:{...P.sit,lean:.3,bow:.5},
 // Hands tied behind him.
 tied:{...P.sit,lean:.16,bow:.25,hl:[.05,.5,-.3],hr:[-.05,.5,-.3],el:[.8,0,-.5],er:[-.8,0,-.5]},
 tiedBow:{...P.sit,lean:.5,bow:.6,hp:.12,hl:[.05,.52,-.24],hr:[-.05,.52,-.24],el:[.8,.2,-.5],er:[-.8,.2,-.5]},
 // Hands and forehead to the ground.
 bow:{...P.sit,hip:.33,hz:-.18,hp:1.3,lean:.62,bow:-.45,hl:[.17,.05,.68],hr:[-.17,.05,.68],el:[.8,.3,-.3],er:[-.8,.3,-.3]},
 // Fallen forward on straight arms.
 broken:{...P.sit,hip:.42,hz:-.1,hp:.72,lean:.45,bow:.3,hl:[.19,.05,.52],hr:[-.19,.05,.52],el:[.6,.2,-.6],er:[-.6,.2,-.6]},
 // Kneeling to his lord: one knee, one fist.
 knee:{hip:.47,hz:-.06,hp:.16,lean:.3,bow:.32,fl:[.13,.1,.3],fr:[-.11,.12,-.42],pr:1.05,kr:[-.05,-1,.7],hl:[.14,.6,.26],hr:[-.24,.07,.24],el:[.7,.2,-.4],er:[-.7,0,-.5]},
 // The same, holding himself up on his sword.
 prop:{hip:.47,hz:-.06,hp:.05,lean:.1,bow:.1,fl:[.13,.1,.3],fr:[-.11,.12,-.42],pr:1.05,kr:[-.05,-1,.7],wb:1,two:1,bh:[-.02,.92,.42],bd:[0,-1,.02],bb:[0,0,-1],er:[-.7,-.4,0],el:[.7,-.4,0]},
 propBow:{hip:.45,hz:-.08,hp:.12,lean:.34,bow:.6,fl:[.13,.1,.3],fr:[-.11,.12,-.42],pr:1.05,kr:[-.05,-1,.7],wb:1,two:1,bh:[-.02,.9,.42],bd:[0,-1,.02],bb:[0,0,-1],er:[-.7,-.4,0],el:[.7,-.4,0]},
 // One arm out over them all, the fist closed.
 fist:{hr:[-.74,1.42,.12],er:[-.2,-1,-.2],look:-.35,fl:[.17,.1,0],fr:[-.17,.1,0]},
 order:{hr:[-.3,1.42,.6],er:[-.6,-.7,0],bow:.1,fl:[.17,.1,0],fr:[-.17,.1,0]},
 // Upper bodies for men who walk: the legs belong to the gait.
 march:{legs:0,hl:[.27,.97,.17],el:[.8,-.2,-.5],hr:[-.3,.88,.1]},
 spear:{legs:0,wl:0,hr:[-.27,1.12,.24],er:[-.5,-.7,-.4]},
 blade:{legs:0,wl:0,wb:1,bh:[-.3,.88,.12],bd:[0,-.42,.9]},
 bent:{legs:0,lean:.2,bow:.42,hl:[.1,1.0,.24],hr:[-.1,1.0,.24],el:[.7,-.6,-.2],er:[-.7,-.6,-.2]},
 // Standing with a spear, its foot on the ground beside him.
 spear2:{hr:[-.3,1.08,.2],er:[-.5,-.7,-.4]},
 broad:{fl:[.19,.1,0],fr:[-.19,.1,0],hip:.9,bow:.06},
 grieve:{lean:.12,bow:.5,hl:[.05,.98,.2],hr:[-.05,.98,.2],el:[.7,-.6,-.2],er:[-.7,-.6,-.2]},
 hug:{...P.sit,lean:.26,bow:.4,hl:[.1,.42,.4],hr:[-.08,.42,.4],el:[.7,-.3,.1],er:[-.7,-.3,.1]},
 // The sword stood on its point before him, both hands on it.
 aside:{fl:[.24,.1,0],fr:[-.24,.1,0],hip:.88,wb:1,bh:[-.46,1.0,.16],bd:[-.8,-.6,.08],bb:[-.6,.8,0],er:[-.7,-.4,-.2]},
 plant:{fl:[.2,.1,0],fr:[-.2,.1,0],hip:.9,wb:1,two:1,bh:[-.03,.98,.36],bd:[0,-1,.02],bb:[0,0,-1],er:[-.8,-.3,-.1],el:[.8,-.3,-.1]},
 // The blade laid out over a boy's head.
 choose:{wb:1,turn:.35,look:-.3,bow:.3,bh:[-.12,1.08,.5],bd:[0,-.3,1],er:[-.6,-.7,0],fl:[.14,.1,-.12],fr:[-.1,.1,.2],hip:.89},
 flee:{legs:0,wl:0,wr:0,lean:.12,bow:-.05}
})
const mix=(a,b,k)=>a+(b-a)*k,full=p=>({...REST,...p})
const between=(a,b,k)=>{const o={};for(const n in REST)o[n]=Array.isArray(REST[n])?REST[n].map((_,i)=>mix(a[n][i],b[n][i],k)):mix(a[n],b[n],k);return o}
const base=move([[9,'Idle_Loop',.4,.4]],{stay:true,grip:0,fade:0})
const TOUCH=[['toeL',.02],['toeR',.02],['footL',.06],['footR',.06],['shinL',.06],['shinR',.06]]
const bend=(f,name,axis,ang)=>{if(Math.abs(ang)<1e-4)return;const b=f.bone[name],now=b.getWorldQuaternion(new Q()),turn=new Q().setFromAxisAngle(axis,ang),p=b.parent.getWorldQuaternion(new Q());b.quaternion.copy(p.invert().multiply(turn.multiply(now)));b.updateMatrixWorld(true)}
function apply(f,n){
 const z=f.size,B=f.bone,R=new Q().setFromAxisAngle(UP,f.yaw),loc=p=>new V(...p).applyQuaternion(R),at=p=>loc(p).multiplyScalar(z).add(f.pos),X=loc([1,0,0]),Z=loc([0,0,1])
 f.root.updateMatrixWorld(true)
 if(n.legs){const h=B.hips.getWorldPosition(new V()),to=at([0,n.hip,n.hz]);f.root.position.add(to.sub(h));f.root.updateMatrixWorld(true)}
 f.rise('hips',n.legs?1:0);bend(f,'hips',X,n.hp)
 // The back starts straight, whatever the clip did, and then bends as told.
 f.rise('spine001',.95);f.rise('spine003',.95);bend(f,'spine001',X,n.hp+n.lean*.55);bend(f,'spine003',X,n.lean*.45);bend(f,'spine003',Z,-n.side);f.twist('spine001',n.turn*.4);f.twist('spine003',n.turn*.6)
 f.rise('neck',.6);if(n.lean+n.hp>.3)bend(f,'neck',X,(n.lean+n.hp)*.45)
 f.rise('head',1);f.twist('head',n.look);bend(f,'head',X,n.bow+(n.lean+n.hp)*.55)
 if(n.legs)for(const [s,p,t,k] of [['L',n.fl,n.pl,n.kl],['R',n.fr,n.pr,n.kr]]){f.leg(s,at(p),loc(k));bend(f,'foot'+s,X,t)}
 const reach=(s,to,k,e)=>{if(k>.01)f.arm(s,B['hand'+s].getWorldPosition(new V()).lerp(to,k),loc(e))}
 reach('L',at(n.hl),n.wl*(1-n.two),n.el);reach('R',at(n.hr),n.wr*(1-n.wb),n.er)
 if(n.wb>.01){
  const d=loc(n.bd).normalize();let b=loc(n.bb);f.arm('R',B.handR.getWorldPosition(new V()).lerp(at(n.bh),n.wb),loc(n.er));if(Math.abs(b.dot(d))>.97)b=loc([0,0,-Math.sign(n.bd[1])||1])
  const side=b.clone().cross(d).normalize();b=d.clone().cross(side)
  const q=new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(side,b,d)).multiply(f.restQ.handR),now=B.handR.getWorldQuaternion(new Q()).slerp(q,n.wb);B.handR.quaternion.copy(B.handR.parent.getWorldQuaternion(new Q()).invert().multiply(now));B.handR.updateMatrixWorld(true)
  if(n.two>.02)f.grip(n.two)}
}
// Lowest sole or knee on the floor, a hair into it: the floor is painted over them, so nobody hovers.
const SINK=.03,T_=new V()
const lowest=f=>{let m=1e9;for(const [k,pad] of TOUCH)m=Math.min(m,f.bone[k].getWorldPosition(T_).y-pad*f.size);return m}
// keys: [[second, pose name or pose], …]. walk or run: meters a second, on his own feet.
export function puppet(f,{keys=[[0,'stand']],walk=0,run=0,step=0}={}){
 const list=keys.map(([t,p])=>[t,full(typeof p==='string'?P[p]:p)]),last=list.at(-1)[0];let raw=null,sunk=null
 const pose0=Fighter.prototype.pose
 f.clock_=0;f.goes=walk||run;f.busy_=()=>!!f.goes||f.clock_<last+1.2;f.film=true
 if(f.goes){f.move=null;f.speed=f.goes;f.run=run?1:0;f.phase=step;f.dir.set(Math.sin(f.yaw),0,Math.cos(f.yaw));f.vel.copy(f.dir).multiplyScalar(f.goes)}else{f.vel.set(0,0,0);f.play(base)}
 // Which key he is at, and how far on the way to the next one.
 f.keys_=list;f.at_=()=>{let i=0;while(i<list.length-1&&f.clock_>=list[i+1][0])i++;const b=list[i+1];return [i,b?smooth((f.clock_-list[i][0])/(b[0]-list[i][0])):0]}
 f.now_=()=>{const [i,k]=f.at_(),a=list[i],b=list[i+1];return b?between(a[1],b[1],k):a[1]}
 f.pose=function(dt){
  if(raw)for(const [b,c] of raw){b.quaternion.copy(c.q);b.position.copy(c.p)}
  pose0.call(this,dt);raw=new Map();for(const k in this.bone){const b=this.bone[k];raw.set(b,{q:b.quaternion.clone(),p:b.position.clone()})}
  apply(this,this.now_());let d
  // A walker's height is settled once over a whole stride, so the floor never pumps under him.
  if(this.goes){const l=lowest(this)-this.pos.y;if(!this.sunk_)sunk=Math.min(sunk??1e9,l);d=-sunk-SINK*this.size}else d=this.pos.y-SINK*this.size-lowest(this)
  this.root.position.y+=d;this.root.updateMatrixWorld(true)
 }
 return f
}
