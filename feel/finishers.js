// Ten ways to end a man who still stands (Jonathan, 2026-12-24: "they have some sick ass executions and animations we can take").
// Our own, in the spirit of the hard ones: you take hold of him, his body goes where you send it, the blade does its work close up,
// and then everything stands still for a moment. A deck: none comes twice before all the others have been.
// The camera stays where it is. You step round him, so that it is seen from the side and not behind your own back.
// Poses are set joint by joint as in kneel.js (x: his own left, y: up, z: the way he faces; meters, seconds).
// Where the two of them stand: f along the line from you to him (0 is where he stood), l to your left of it, y how far you have turned.
import * as THREE from 'three'
import {wrap} from './fighter.js'
import {thrown} from './enemy.js'
import {moves} from './player.js'
import {execLevel} from './execution.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,Q=THREE.Quaternion,PI=Math.PI
// One value along the keys, without swinging past any of them.
export const at=(keys,k,t)=>{const l=keys.filter(q=>q[k]!==undefined);let i=0;while(i<l.length-1&&t>=l[i+1].t)i++;const a=l[i],b=l[i+1];if(!a)return 0;if(!b||t<=a.t)return a[k]
 const p=l[i-1],n=l[i+2],h=b.t-a.t,u=(t-a.t)/h,sl=(x,y,z)=>{if(!x||!z)return 0;const s=(y[k]-x[k])/(y.t-x.t),r=(z[k]-y[k])/(z.t-y.t);return s*r<=0?0:2*s*r/(s+r)},u2=u*u,u3=u2*u
 return (2*u3-3*u2+1)*a[k]+(u3-2*u2+u)*h*sl(p,a,b)+(3*u2-2*u3)*b[k]+(u3-u2)*h*sl(a,b,n)}
// ---- what several of them share ----
// He swings straight down, you beat it aside, and he goes back on his heels.
const SWUNG=[{t:.17,held:1,wb:1,bh:[-.16,1.86,.02],bd:[.05,.5,-.85],bb:[0,-.85,-.5],er:[-1,.1,.2],lean:-.12,down:.06,fl:[.16,.13,.3],fr:[-.16,.09,-.22]},{t:.35,hard:true,bh:[-.02,1.42,.5],bd:[-.55,.55,.62],bb:[0,.6,.8],lean:.22,down:.12,fl:[.16,.09,.34],bow:.1},
 {t:.52,hard:true,bh:[-.68,1.36,-.02],bd:[-.75,.55,-.35],bb:[-.4,.6,.5],lean:-.2,side:-.16,turn:-.55,bow:-.2,down:.06,hl:[.5,1.2,.24],wl:.9,fl:[.17,.09,.12],fr:[-.2,.09,-.4]}]
const PARRY=z=>[{t:.2,held:1,wb:1,two:0,bh:[-.3,1.12*z,.34],bd:[.5,.7,.35],bb:[0,.4,.9],er:[-.8,-.3,-.3],lean:.02,down:.1,turn:-.15,fl:[.16,.09,.22],fr:[-.18,.09,-.24]},
 {t:.36,hard:true,bh:[-.02,1.42*z,.5],bd:[.75,.5,.3],bb:[0,.5,.85],turn:.3,lean:.1,down:.14},{t:.43,hard:true,bh:[.08,1.36*z,.46],bd:[.9,.25,.3],turn:.42,down:.16}]
// Up in front of you, and the blood off it, down and to the right. Then you stand as you stood.
const FLICK=(t,s=.8)=>[{t,two:0,wl:0,bh:[-.33,1.14,.38],bd:[-.12,.92,.36],bb:[0,.36,-.92],er:[-.7,-.5,-.4],turn:.05,lean:.02,down:.06,side:0,tr:0,bow:0,look:0,fl:[.15,.09,.12],fr:[-.16,.09,-.14]},{t:t+.12,bh:[-.36,1.18,.32],bd:[-.2,.95,.2],bb:[0,.2,-.95],turn:.12},
 {t:t+.24,hard:true,bh:[-.62,.82,.16],bd:[-.8,-.5,.32],bb:[-.5,.8,.2],turn:-.42,lean:.06,down:.08},{t:t+.24+s*.42,bh:[-.57,.82,.14],bd:[-.62,-.62,.46],bb:[-.3,.8,.5],turn:-.3,lean:.03},{t:t+.24+s,held:0,wb:0,down:0,lean:0,turn:0}]

const ALL={
// ================= the sole of your foot =================
// Run through, and kicked off the blade into whoever stands behind him.
boot:c=>{const {y}=c;return {S:2.6,cuts:[[.64,.78]],
 way:[{t:.3,f:-1,l:0,y:0},{t:.62,f:-1.03},{t:.78,f:-.88},{t:1.24,f:-.88},{t:1.42,f:-1.04},{t:1.62,f:-1.08},{t:1.68,f:-1.0},{t:1.88,f:-.98},{t:2.08,f:-.56,l:0,y:0}],
 me:[...PARRY(c.z),{t:.62,bh:[-.38,y(1.08),-.48],bd:[.06,.03,1],bb:[0,1,0],er:[-.8,.1,-.8],turn:-.75,lean:.04,down:.22,fl:[.16,.1,.3],fr:[-.18,.09,-.36],hl:[.14,y(1.3),.5],wl:.7},
  {t:.76,hard:true,bh:[-.06,y(1.16),.42],turn:.34,lean:.36,down:.3,fl:[.18,.09,.5],fr:[-.2,.09,-.56],tr:.8,wl:0,two:1},{t:.92,hard:true,lean:.3,down:.24},{t:1.12,bh:[-.06,y(1.17),.4],lean:.22,down:.12,tr:.2},
  {t:1.3,down:.06,lean:-.08,fr:[-.1,.78,.3],tr:-.35,kn:[.12,.5,1]},{t:1.42,hard:true,fr:[-.05,1.08,.56],tr:-.75,lean:-.2,bow:.3,down:.08},{t:1.56,lean:-.26,fr:[-.05,1.1,.5],down:.12},
  {t:1.66,hard:true,fr:[-.02,1.16,1.08],tr:-.9,lean:-.55,down:0,bh:[-.52,1.16,-.05],bd:[-.25,.3,.9],two:0,hl:[.6,1.24,-.02],wl:.9},{t:1.86,hard:true,fr:[-.02,1.14,1.06],lean:-.5},
  {t:2.08,hard:true,fr:[-.17,.09,.44],tr:0,fl:[.17,.09,-.14],lean:.3,down:.3,bh:[-.5,.95,.2],bd:[-.3,-.1,.9],wl:0,bow:0,kn:[.16,-.15,1]},...FLICK(2.2,.56)],
 him:[...SWUNG,{t:.77,hard:true,wb:0,side:0,turn:0,down:.16,lean:.5,bow:.55,hl:[.12,1.14,.28],hr:[-.12,1.1,.28],wl:1,wr:1,sh:1.4},{t:.94,hard:true,lean:.14,bow:-.42,down:.05},{t:1.3,lean:.3,bow:.15,down:.24,sh:1.7},{t:1.41,hard:true,lean:.1,bow:-.25,down:.16},{t:1.62,lean:.2,bow:.2,down:.2}],
 marks:[[.18,()=>c.say('swing_light',.6)],[.35,c.meet],[.68,()=>c.mine('swing_heavy',.5)],[.76,()=>{c.stab();c.drop()}],[1.2,()=>{c.P.bareLeg='R'}],[1.42,()=>{sfx.play('punch',{at:c.e,volume:.35});c.shake(.04)}],
  [1.66,()=>{c.say('stab_out',.7);sfx.play('punch',{at:c.e,volume:.9});c.fx.burst(c.low(1.02).addScaledVector(c.F,-.2),{count:26,color:'#e9e4d4',speed:4.6,up:.3,fall:2,size:.09,life:.45});c.end('stab');c.fly(3.1);c.blood(c.chest().addScaledVector(c.F,.45),c.F,52,7,.5);c.bowl(3.6)}],[2.06,()=>{c.P.bareLeg=null}],[2.08,()=>{c.mine('step_dirt',.8);c.dust(c.P,[-.17,0,.42],14)}],[2.42,c.flick]]}},
// ================= under it and round =================
// He cuts flat, you are under it and past him, and you come round on your heel.
turn:c=>{const {y}=c,k=c.lvl>1?'waist':'stab';return {S:2.3,cuts:[[.6,1.0]],
 way:[{t:.16,f:-1.15,l:.06,y:0},{t:.34,f:-.55,l:.62,y:.15},{t:.52,f:.28,l:.8,y:.4},{t:.68,f:.66,l:.55,y:1.7},{t:.84,f:.78,l:.24,y:3.2},{t:.98,f:.8,l:.2,y:4.1},{t:1.12,y:4.5},{t:2.3,f:.8,l:.2,y:4.55}],
 me:[{t:.14,held:1,wb:1,bh:[-.4,1.0,.25],bd:[-.2,.3,.9],bb:[0,.9,-.3],down:.25,lean:.25,bow:.1,turn:-.2,fl:[.17,.09,.3],fr:[-.18,.09,-.3]},{t:.32,hard:true,down:.88,lean:.86,bow:-.1,bh:[-.62,.62,-.15],bd:[-.55,.0,-.85],bb:[-.5,.8,.3],turn:-.45,fl:[.2,.09,.5],fr:[-.2,.09,-.5],tr:.6,hl:[.3,.5,.4],wl:.7},
  {t:.5,down:.72,lean:.6,turn:-.7,bh:[-.66,.85,-.2],bd:[-.85,.05,-.5],bb:[.3,.6,-.6],fr:[-.1,.2,.1],tr:.3},{t:.68,down:.38,lean:.2,turn:-.8,bh:[-.68,y(1.08),-.05],bd:[-.9,.02,-.4],bb:[.4,0,-.9],fl:[.2,.09,.2],fr:[-.22,.09,-.24],wl:.3},
  {t:.84,hard:true,turn:.12,lean:.18,down:.42,bh:[-.14,y(1.06),.56],bd:[-.2,0,.98],bb:[-.98,0,-.2],fl:[.2,.09,.38],fr:[-.22,.09,-.4]},{t:.9,hard:true,turn:.34,bh:[.1,y(1.07),.58],bd:[.35,.02,.93],bb:[-.93,0,.35]},
  {t:1.04,turn:.8,bh:[.42,1.1,.34],bd:[.95,.05,.2],bb:[-.2,0,.95],down:.5,lean:.2,hl:[-.28,1.0,-.2],wl:.6,er:[-.4,-.7,.2]},{t:1.42,lean:.16,down:.46,bow:.15},...FLICK(1.66,.4)],
 him:[{t:.17,held:1,wb:1,bh:[-.66,1.32,-.05],bd:[-.6,.35,-.7],bb:[.5,.6,-.4],turn:-.6,lean:-.05,fl:[.16,.13,.3],fr:[-.16,.09,-.22]},{t:.33,bh:[-.08,1.4,.55],bd:[-.05,.02,1],bb:[-1,0,-.1],turn:.1,lean:.16,fl:[.16,.09,.36]},{t:.45,hard:true,bh:[.4,1.32,.3],bd:[.92,0,-.2],bb:[.2,0,.95],turn:.85,lean:.32,side:.1,down:.16},
  {t:.66,lean:.14,turn:.45,bow:0,look:-.9},{t:.82,turn:.2,look:-1.1,lean:.02,bh:[.1,1.2,.45],bd:[.6,.5,.5]},{t:.9,hard:true,lean:-.34,bow:-.45,look:0,hl:[.55,1.2,-.1],hr:[-.55,1.15,-.1],wl:.9,wr:.9,wb:0,sh:.8}],
 marks:[[.2,()=>c.say('swing_heavy',.7)],[.3,()=>c.mine('step_dirt',.6)],[.36,()=>c.dust(c.P,[0,0,-.2],10)],[.72,()=>c.mine('swing_heavy',.8)],[.88,()=>{c.drop();c.blood(c.chest(),c.L,54,5.5,.5);c.end(k,{own:k==='stab'});c.slow(.4);if(k==='stab')c.falls(1.75)}],[1.88,c.flick]]}},
// ================= his wrist =================
// His arm stops in your hand. In, low, and out across him as you turn your back.
hook:c=>{const {y}=c;return {S:2.6,cuts:[[.6,.74],[1.03,1.21]],
 way:[{t:.28,f:-.68,l:-.06,y:0},{t:.56,f:-.66,l:-.06},{t:.72,f:-.56,l:-.08,y:.05},{t:.98,f:-.56,l:-.08,y:0},{t:1.2,f:-.42,l:-.5,y:-1.1},{t:1.42,f:-.3,l:-.82,y:-2},{t:2.6,f:-.26,l:-.86,y:-2.1}],
 me:[{t:.14,held:1,wb:1,bh:[-.42,.95,0],bd:[0,.1,1],bb:[0,1,0],down:.12,lean:.1,fl:[.17,.1,.3],fr:[-.2,.09,-.3],hl:[.2,y(1.4),.4],wl:.8},{t:.3,hard:true,wl:1,el:[.8,-.3,-.2],lean:.04,down:.2,turn:.3,bow:-.25,bh:[-.48,.9,-.3],bd:[.1,.02,1]},
  {t:.56,lean:.12,down:.28,turn:-.35,bh:[-.46,.9,-.44]},{t:.7,hard:true,bh:[-.16,y(.98),.26],bd:[.18,.1,.98],turn:.3,lean:.26,down:.32,fl:[.18,.09,.42],fr:[-.2,.09,-.5],tr:.7},{t:.9,hard:true,lean:.22,down:.26,bow:.15},{t:.98,bb:[1,.1,0],wl:.7},
  {t:1.18,turn:-.55,bh:[-.62,y(1.0),.12],bd:[-.8,0,.6],bb:[.6,0,.8],wl:0,down:.36,tr:.2},{t:1.32,hard:true,turn:-.85,bh:[-.66,.92,-.2],bd:[-.75,-.2,-.6],bb:[-.6,.5,.6],lean:.28,down:.5,hl:[.42,1.0,.3],wl:.7},{t:1.8,lean:.24,down:.46,bow:.25,wl:.5},...FLICK(2.0,.4)],
 him:[{t:.16,held:1,wb:1,bh:[-.16,1.86,.02],bd:[.05,.5,-.85],bb:[0,-.85,-.5],er:[-1,.1,.2],lean:-.12,down:.06,fl:[.16,.13,.3],fr:[-.16,.09,-.22]},{t:.31,hard:true,bh:[-.16,1.62,.36],bd:[-.1,.85,.45],bb:[0,-.45,.85],lean:.12,down:.05,sh:1.2},{t:.56,bh:[-.22,1.56,.32],lean:.06,sh:2.2,bow:-.1},
  {t:.71,hard:true,lean:.42,bow:.5,down:.16,hl:[.1,1.0,.3],wl:1,bh:[-.3,1.42,.32],sh:1},{t:.94,lean:.26,bow:-.3,down:.12,sh:1.8},{t:1.02,wb:.2,hr:[-.1,.98,.24],wr:.8},{t:1.2,hard:true,turn:.5,lean:.5,bow:.6,side:.15,wb:0,wr:1,down:.2}],
 marks:[[.14,()=>c.say('swing_light',.5)],[.28,()=>{c.a.left=()=>c.e.bone.handR.getWorldPosition(new V()).add(new V(0,-.05*c.z,0))}],[.31,()=>{sfx.play('punch',{at:c.e,volume:.55});c.freeze(.06);c.shake(.06)}],[.6,()=>c.mine('swing_light',.5)],[.71,()=>c.stab()],[.92,()=>{c.say('stab_in',.35);c.blood(c.belly(),c.F.clone().negate(),18,2,.2)}],[1.0,()=>c.drop()],[1.1,()=>{c.a.left=null}],
  [1.2,()=>{c.say('cut_deep',.9);c.blood(c.belly(),c.L.clone().negate(),70,5,.6);c.end('stab',{own:true});c.slow(.3);c.falls(1.55)}],[2.22,c.flick]]}},
// ================= his hair =================
// The knee first. Then you stand behind him with his hair in your hand.
throat:c=>{const {y}=c,off=c.lvl>3;return {S:2.95,cuts:[[.5,.66],[1.66,1.8]],
 way:[{t:.3,f:-1,l:0,y:0},{t:.46,f:-.88,l:.28,y:-.15},{t:.62,f:-.46,l:.7,y:-.5},{t:.84,f:.28,l:.68,y:-1.6},{t:1.06,f:.52,l:.06,y:-2.95},{t:1.18,f:.46,l:0,y:-PI},{t:2.1,f:.5},{t:2.3,f:.56},{t:2.95,f:.6,y:-PI}],
 me:[...PARRY(c.z),{t:.5,bh:[.3,1.0,.35],bd:[.8,-.1,.5],bb:[-.4,.6,.6],turn:.5,down:.45,lean:.4},{t:.62,hard:true,bh:[-.1,.52,.58],bd:[-.1,-.12,.98],bb:[.98,0,.1],turn:0,down:.78,lean:.62,fl:[.2,.09,.45],fr:[-.2,.09,-.45],tr:.7},{t:.76,bh:[-.55,.6,.3],bd:[-.9,-.1,.3],bb:[.3,.2,.9],turn:-.5,down:.6,lean:.45},
  {t:.96,bh:[-.52,1.0,.1],bd:[-.5,.3,.8],bb:[0,.9,-.3],down:.18,lean:.16,turn:-.1,tr:0,fl:[.18,.09,.26],fr:[-.2,.09,-.25],hl:[.1,1.35,.45],wl:.7},{t:1.16,hard:true,wl:1,el:[.9,.1,-.1],bh:[-.48,1.2,.38],bd:[.85,0,.5],bb:[-.5,0,.85],lean:.3,down:.12,bow:.35},
  {t:1.32,hard:true,bh:[-.42,y(1.04),.52],bd:[.93,.06,.35],bb:[-.35,0,.93],lean:.32,er:[-1,-.1,.1]},{t:1.62,lean:.2,down:.08,bow:.42},{t:1.76,hard:true,bh:[-.82,1.08,.2],bd:[.5,.12,.86],bb:[-.86,.1,.5],turn:-.55,lean:.18,er:[-1,.1,-.5]},{t:1.88,bh:[-.88,1.1,.04],bd:[.1,.2,.97]},
  {t:2.0,wl:.8,turn:-.3},{t:2.14,hard:true,wl:.9,hl:[.12,1.0,.62],turn:-.75,lean:.26},{t:2.3,wl:.2,lean:.1},...FLICK(2.42,.3)],
 him:[...SWUNG,{t:.64,hard:true,down:.95,fr:[-.15,.075,-.45],tr:1.25,fl:[.17,.09,.27],lean:.3,side:-.2,bow:.35,turn:-.2,wb:0,hl:[.3,.5,.3],hr:[-.35,.35,.2],wl:.9,wr:.9},{t:.9,lean:.46,bow:.45,side:-.05,turn:0},{t:1.1,lean:.2,bow:.1},
  {t:1.2,hard:true,lean:-.16,bow:-.75,hl:[.2,1.02,.24],hr:[-.34,.86,.16],wl:1,wr:.8,sh:1.6},{t:1.6,lean:-.2,bow:-.82,sh:2.4,down:.92},{t:1.77,hard:true,lean:-.1,bow:off?0:-.98,hl:[.07,.98,.14],hr:[-.07,.96,.16],wl:1,wr:1,sh:2.6},{t:2.06,lean:.08,bow:off?0:-.3,sh:1.2},
  {t:2.2,down:1.02,lean:.3,tip:.35,go:.08,bow:.4,wl:.4,wr:.4,sh:0},{t:2.5,hard:true,down:c.flat,lean:.05,tip:1.5,go:.44,bow:-.05,side:0,wl:1,wr:1,hl:[.44,.07,.62],hr:[-.5,.07,.98],el:[1,.2,-.2],er:[-1,.2,-.2],tl:1.35,tr:1.35},{t:2.6,tip:1.45},{t:2.72,hard:true,tip:1.5}],
 marks:[[.18,()=>c.say('swing_light',.6)],[.35,c.meet],[.54,()=>c.mine('swing_light',.6)],[.62,()=>{c.say('cut',.8);c.freeze(.07);c.shake(.08);c.blood(c.low(.45),c.F.clone().negate().add(c.L),26,3.4,.3)}],[.66,()=>{c.drop();c.dust(c.e,[-.15,0,0],14);sfx.play('body_fall',{at:c.e,volume:.4,rate:1.25})}],
  [1.0,()=>{c.a.left=()=>c.e.bone.head.getWorldPosition(new V()).add(new V(-c.F.x*-.03,.16*c.z,-c.F.z*-.03))}],[1.18,()=>{sfx.play('bandage',{at:c.e,volume:.5});c.shake(.03)}],
  [1.76,()=>{c.say('cut_deep',1);c.blood(c.neck(),c.F.clone().negate(),90,5.2,.7);c.end(off?'head':'stab',{own:true});c.e.bent||c.tips();c.slow(.35)}],[1.98,()=>c.blood(c.neck(),c.F.clone().negate(),30,3,.4)],[2.06,()=>{c.a.left=null}],[2.5,()=>c.lands(.75,34)],[2.64,c.flick]]}},
// ================= behind your own back =================
// You turn away from him, and the point goes out behind you. You do not look.
back:c=>{const {y}=c;return {S:2.5,cuts:[[.6,.8],[1.2,1.34]],
 way:[{t:.3,f:-1,l:0,y:0},{t:.46,f:-.95,y:.4},{t:.66,f:-.56,l:-.02,y:2.6},{t:.76,f:-.48,l:-.02,y:PI},{t:1.2,f:-.48},{t:1.5,f:-.86},{t:1.95,f:-1.3,y:PI},{t:2.5,f:-1.32}],
 me:[...PARRY(c.z),{t:.56,bh:[.18,1.24,.36],bd:[.72,.2,-.2],bb:[.1,.8,.3],turn:.4},{t:.66,bh:[.12,y(1.08),.34],bd:[.3,.06,-.95],bb:[0,1,.1],turn:.3,down:.2,lean:.12,er:[-.6,-.3,.6],fl:[.18,.09,.24],fr:[-.2,.09,-.2]},
  {t:.77,hard:true,bh:[.2,y(1.06),-.06],bd:[.08,.05,-1],turn:.36,lean:.04,down:.36,bow:.4,fl:[.2,.09,.36],fr:[-.22,.09,-.3],hl:[.3,1.02,.04],wl:.9},{t:1.0,bow:.5,down:.34},{t:1.14,look:.55,bow:.25},
  {t:1.26,hard:true,bh:[-.06,1.02,.56],bd:[.22,.12,-.96],look:0,turn:0,lean:.22,down:.28,wl:0,bow:.1,er:[-.7,-.5,-.4]},{t:1.44,bh:[-.56,1.02,.36],bd:[-.9,.3,.2],bb:[.2,.9,-.3],down:.12,lean:.06},{t:1.58,bh:[-.52,.95,.3],bd:[-.4,.1,.9],bb:[0,1,0]},...FLICK(1.72,.5)],
 him:[...SWUNG,{t:.66,lean:.05,turn:-.25,side:0,bh:[-.34,1.6,.08],bd:[-.2,.9,-.3],bow:0},{t:.78,hard:true,turn:0,lean:.52,bow:.5,down:.14,hl:[.24,1.36,.5],hr:[-.24,1.36,.5],wl:1,wr:1,wb:0,sh:1.2},{t:1.0,lean:.42,bow:.2,down:.3,sh:1.7},{t:1.2,lean:.48,bow:.45,down:.44,sh:.8},{t:1.29,hard:true,lean:.18,bow:-.3,down:.4}],
 marks:[[.18,()=>c.say('swing_light',.6)],[.35,c.meet],[.5,()=>c.mine('step_dirt',.6)],[.7,()=>c.mine('swing_light',.6)],[.77,()=>{c.stab();c.drop()}],
  [1.26,()=>{c.say('stab_out',.9);c.blood(c.chest(),c.F.clone().negate(),44,3.6,.5);c.end('stab',{own:true});c.falls(1.5)}],[1.5,()=>c.mine('step_dirt',.5)],[1.95,c.flick]]}},
// ================= on his back =================
// His feet go. Then both hands, and all of your weight.
pin:c=>{const LIE={tip:-1.5,down:c.flat,go:-.02};return {S:2.95,cuts:[[1.14,1.32]],
 way:[{t:.3,f:-.95,l:0,y:0},{t:.62,f:-.76},{t:.9,f:-.5},{t:1.1,f:-.24},{t:1.32,f:-.2},{t:2.1,f:-.2},{t:2.95,f:-.34,l:0,y:0}],
 me:[...PARRY(c.z),{t:.52,down:.5,lean:.2,bh:[-.4,1.1,0],bd:[-.5,.5,.5],bb:[0,.7,-.7],fr:[-.5,.12,.1],fl:[.15,.09,.1],turn:-.3},{t:.62,hard:true,down:.66,lean:-.12,fr:[.32,.18,.86],tr:-.2,fl:[.12,.09,-.05],turn:.4,hl:[.55,1.0,-.1],wl:.8},{t:.78,fr:[.1,.14,.5],down:.3,lean:.1},
  {t:.98,fr:[-.28,.09,.06],fl:[.28,.09,.2],tr:0,down:.06,lean:.06,wl:0,two:1,turn:0,bh:[-.04,1.4,.35],bd:[.1,-.5,.8],bb:[0,.8,.5]},{t:1.17,bh:[-.04,1.8,.24],bd:[0,-1,.08],bb:[0,.08,1],lean:-.14,down:-.03,bow:.5,er:[-1,.1,.2]},
  {t:1.31,hard:true,bh:[-.03,.76,.44],bd:[0,-1,.04],bb:[0,.04,1],lean:.7,down:.98,fr:[-.26,.075,-.35],tr:1.25,fl:[.28,.09,.32],bow:.35},{t:1.44,hard:true,bh:[-.03,.7,.44],lean:.74},{t:1.6,hard:true},{t:1.68,hard:true,bb:[.92,0,.38],side:.1,turn:.15},{t:1.98,lean:.7,side:.04},
  {t:2.16,bh:[-.06,1.26,.36],bd:[.05,-.96,.2],bb:[.3,.2,.93],lean:.16,down:.34,side:0,turn:0,tr:.6,fr:[-.26,.09,-.2],bow:.2},...FLICK(2.36,.35)],
 him:[...SWUNG,{t:.63,hard:true,tip:-.3,fl:[.14,.36,.58],fr:[-.16,.42,.52],down:0,lean:-.1,side:0,turn:0,bow:.2,hl:[.5,1.3,.2],hr:[-.62,1.3,.1],wl:.9,wr:.9,wb:0,kn:[.16,.5,.9]},{t:.86,hard:true,...LIE,lean:-.06,bow:.05,fl:[.2,.1,.8],fr:[-.2,.1,.78],hl:[.55,.07,-.5],hr:[-.55,.07,-.45],el:[1,.3,.2],er:[-1,.3,.2],kn:[.2,1,.2],wl:1,wr:1},{t:.93,tip:-1.42},
  {t:1.02,tip:-1.5,bow:.5,hl:[.2,.5,-.2],hr:[-.2,.48,-.2]},{t:1.24,hl:[.16,.64,-.2],hr:[-.16,.62,-.2],sh:1.7,bow:.55,fr:[-.2,.12,.55]},{t:1.32,hard:true,bow:.75,hl:[.38,.52,-.3],hr:[-.38,.52,-.3],fl:[.22,.34,.6],fr:[-.2,.28,.62],sh:.5},{t:1.5,bow:.4,hl:[.07,.44,-.34],hr:[-.07,.44,-.34],fl:[.2,.14,.72],fr:[-.22,.1,.6],sh:1.8},
  {t:1.68,hard:true,bow:.65,fl:[.2,.22,.66],sh:2.6},{t:1.98,bow:0,look:.5,hl:[.52,.07,-.4],hr:[-.5,.07,-.44],fl:[.22,.1,.8],fr:[-.26,.1,.76],sh:0},{t:2.4,look:.55}],
 marks:[[.18,()=>c.say('swing_light',.6)],[.35,c.meet],[.6,()=>{sfx.play('punch',{at:c.e,volume:.6});c.dust(c.P,[.2,0,.7],16);c.tips()}],[.66,()=>c.drop()],[.86,()=>{c.lands(-.6,30,.8,false);c.shake(.08)}],[1.2,()=>c.mine('swing_heavy',.6)],
  [1.31,()=>{c.stab(1.2);c.dust(c.e,[0,0,-.35],26)}],[1.68,()=>{c.say('stab_in',.6);c.blood(c.chest(),new V(0,1,0),60,3.6,1.2);c.end('stab',{own:true});c.tips();c.slow(.25);c.pool(-.3)}],[2.1,()=>{c.say('stab_out',.7);c.blood(c.chest(),new V(0,1,0),24,2.4,.9)}],[2.58,c.flick]]}},
// ================= the click =================
// Past him with one cut. Nobody moves. The blade goes home, slowly. Then he knows.
sheath:c=>{const {y}=c,k=c.lvl>1?'waist':c.lvl?'split':'stab',HIP={bh:[.2,.96,.14],bd:[.4,-.1,-.91],bb:[0,-1,.1]};return {S:3.0,cuts:[[.2,.4]],
 way:[{t:.13,f:-c.d0,l:c.l0*.5,y:0},{t:.32,f:1.3,l:-.46,y:0},{t:.44,f:1.62,l:-.42,y:0},{t:3,f:1.62,l:-.42,y:0}],
 me:[{t:.11,held:1,wb:1,down:.55,lean:.42,turn:.5,...HIP,hl:[.22,.93,.02],wl:1,fl:[.2,.09,.4],fr:[-.2,.09,-.5],tr:.7,bow:.1,er:[-.5,-.6,.5]},{t:.19,down:.62,lean:.5},{t:.27,bh:[-.04,y(1.12),.6],bd:[.35,.05,.93],bb:[.93,0,-.35],turn:0,lean:.34,er:[-.7,-.5,-.4]},
  {t:.38,hard:true,bh:[-.64,y(1.2),.3],bd:[-.9,.12,.35],bb:[.3,.1,.9],turn:-.62,down:.7,lean:.24,hl:[.44,.92,-.26],wl:.9,fl:[.2,.09,.58],fr:[-.22,.09,-.52],tr:.7},{t:.98,down:.66,lean:.2,bow:.2},
  {t:1.2,down:.2,lean:.06,turn:-.15,bh:[-.4,1.26,.4],bd:[-.3,.8,.5],bb:[0,.5,-.86],fl:[.17,.09,.26],fr:[-.18,.09,-.2],tr:0},{t:1.36,bh:[-.1,1.26,.5],bd:[.5,.75,-.4],bb:[.2,-.4,-.9],turn:.1},{t:1.52,hard:true,bh:[-.04,1.02,.66],bd:[.4,-.1,-.91],bb:[0,-1,.1],hl:[.24,.94,.12],wl:1,turn:.32,bow:.35,down:.08},
  {t:2.0,bh:[.1,.98,.36]},{t:2.2,hard:true,...HIP,turn:.4},{t:2.62,bow:.45,down:.05},{t:3,held:0,wb:0,wl:0,down:0,lean:0,turn:0,bow:0}],
 him:[{t:.13,held:1,wb:1,bh:[-.2,1.76,.05],bd:[0,.6,-.8],bb:[0,-.8,-.6],er:[-1,.1,.2],lean:-.08,fl:[.16,.12,.3],fr:[-.16,.09,-.22]},{t:.3,hard:true,lean:-.03,turn:.14,bh:[-.16,1.64,.2],bd:[-.05,.8,-.4],bow:-.05,fl:[.16,.09,.26]},{t:.9,bh:[-.2,1.5,.28],bd:[-.05,.85,.5],bb:[0,.5,-.85],turn:.08},{t:1.5,bh:[-.3,1.12,.3],bd:[-.1,-.1,.98],bb:[0,1,.1],lean:.06,bow:.12,sh:.5},{t:2.16,bh:[-.32,.92,.25],bd:[-.1,-.5,.85],lean:.1,bow:.22,sh:1.3}],
 marks:[[.12,()=>c.mine('dash',.7)],[.24,()=>c.mine('swing_heavy',.7)],[.28,()=>{c.say('cut',.8);c.freeze(.08);fx_line(c)}],[.36,()=>{c.dust(c.P,[0,0,.3],26);c.mine('step_dirt',.7)}],[2.2,()=>{c.P.draw(false);c.end(k,{own:k==='stab'});c.freeze(.05);c.shake(.03);c.slow(.35);c.blood(c.chest(),c.L.clone().negate().setY(.4),80,5,.8);if(k==='stab')c.falls(1.6)}]]}},
// ================= four times =================
// Your hand on his collar. Short, fast, the same place. Then the handle.
stitch:c=>{const {y}=c,T=[.38,.53,.68,.83],me=[],him=[];T.forEach((t,i)=>{me.push({t,hard:true,bh:[-.2,y(.98+.05*(i%2)),.22],turn:.24,lean:.27,down:.27},{t:t+.075,bh:[-.38,y(.96),-.28],turn:-.28,lean:.15,down:.22});him.push({t:t+.01,hard:true,lean:.42+.03*i,bow:.45,down:.08+.05*i,side:i%2?.06:-.06},{t:t+.08,lean:.2+.04*i,bow:.05+.08*i})});return {S:2.2,cuts:[],
 way:[{t:.22,f:-.6,l:0,y:0},{t:.9,f:-.55},{t:1.04,f:-.62},{t:1.16,f:-.56},{t:2.2,f:-.6,l:0,y:0}],
 me:[{t:.1,held:1,wb:1,bh:[-.42,1.0,-.1],bd:[.05,.05,1],bb:[0,1,0],lean:.1,down:.1,hl:[.1,y(1.3),.5],wl:.9,er:[-.8,.1,-.8]},{t:.22,hard:true,wl:1,lean:.16,down:.22,turn:-.3,bh:[-.42,y(.94),-.38],fl:[.18,.09,.34],fr:[-.2,.09,-.38],bow:.1},...me,
  {t:1.02,turn:-.7,bh:[-.32,1.28,-.15],bd:[-.3,.8,.4],bb:[0,.4,-.9],lean:0,down:.12},{t:1.15,hard:true,turn:.5,bh:[-.02,y(1.5),.52],bd:[-.55,.8,-.1],lean:.32,down:.2,wl:0,hl:[.42,1.1,-.1]},{t:1.3,lean:.26},...FLICK(1.46,.5)],
 him:[{t:.16,held:1,wb:1,bh:[-.3,1.6,-.02],bd:[0,.7,-.6],bb:[0,-.6,-.7],er:[-1,.1,.2],lean:-.05,fl:[.16,.12,.24],fr:[-.16,.09,-.2]},{t:.24,hard:true,lean:.14,bow:-.25,bh:[-.4,1.45,.0],hl:[.12,1.2,.4],wl:.9,sh:.6},...him,{t:1.02,wb:0,lean:.32,bow:.35,hl:[.12,1.05,.26],hr:[-.12,1.02,.26],wl:1,wr:1,down:.3,side:0},{t:1.16,hard:true,lean:-.5,bow:-.85,hl:[.6,1.25,0],hr:[-.6,1.2,-.05],down:.1}],
 marks:[[.1,()=>c.say('swing_light',.4)],[.2,()=>{c.a.left=()=>c.neck().add(new V(0,-.16*c.z,0)).addScaledVector(c.F,-.1*c.z)}],[.23,()=>{sfx.play('bandage',{at:c.e,volume:.6});c.shake(.04)}],...T.map((t,i)=>[t,()=>{sfx.play('stab_in',{at:c.e,volume:.5+.1*i,rate:1.1-.05*i});c.freeze(.035);c.shake(.05+.02*i);c.flash(.16);c.blood(c.belly(),c.F.clone().negate(),16+6*i,2.6,.4)}]),[.86,()=>c.drop()],[1.06,()=>{c.a.left=null}],
  [1.15,()=>{sfx.play('punch',{at:c.e,volume:.95});c.end('stab');c.fly(2.1);c.blood(c.neck().add(new V(0,.12,0)),c.F,40,4.4,.9)}],[1.68,c.flick]]}},
// ================= his own sword =================
// You bend his arm until it points at him, and hit it with the handle. He stays on his knees with it.
own:c=>{const {y}=c;return {S:2.8,cuts:[],
 way:[{t:.3,f:-1,l:0,y:0},{t:.55,f:-.74,l:-.06},{t:.84,f:-.68},{t:1.08,f:-.74},{t:1.22,f:-.58},{t:1.5,f:-.62,l:-.06,y:0},{t:1.9,f:-1.0,l:-.3,y:-1.9},{t:2.4,f:-1.55,l:-.42,y:-2.9},{t:2.8,f:-1.7,l:-.42,y:-2.95}],
 me:[...PARRY(c.z),{t:.56,hard:true,wl:1,el:[.8,-.4,-.1],bh:[-.5,1.0,0],bd:[-.4,.4,.8],bb:[0,.9,-.4],lean:.14,down:.18,turn:.1,fl:[.18,.09,.3],fr:[-.2,.09,-.32]},{t:.86,lean:.24,turn:-.1,down:.26},{t:1.06,lean:.04,down:.16,bh:[-.46,1.32,-.12],bd:[-.2,.95,-.1],bb:[0,-.1,-1],turn:-.7},
  {t:1.2,hard:true,turn:.46,lean:.42,bh:[-.03,y(1.14),.44],bd:[-.2,.97,.1],bb:[0,.1,-1],down:.32,tr:.6,fr:[-.2,.09,-.5]},{t:1.42,hard:true,lean:.4},{t:1.6,wl:0,lean:0,down:.06,bh:[-.5,1.0,.2],bd:[-.3,.3,.9],bb:[0,.9,-.3],turn:0,tr:0,fr:[-.18,.09,-.2]},{t:1.85,bh:[-.56,.84,.14],bd:[-.55,-.6,.5],bb:[-.3,.8,.5],fl:[.15,.09,-.2],fr:[-.16,.16,.2]},{t:2.1,fl:[.15,.16,.2],fr:[-.16,.09,-.2]},{t:2.35,fl:[.15,.09,.14],fr:[-.16,.09,-.12]},{t:2.8,held:0,wb:0}],
 him:[...SWUNG,{t:.57,hard:true,bh:[-.34,1.34,.36],bd:[-.4,.85,.2],bb:[0,-.2,-.98],turn:-.2,lean:.02,side:0,sh:1,wl:.5},{t:.72,bh:[-.2,1.24,.5],bd:[.3,.75,-.4],turn:0},{t:.9,hl:[.02,1.2,.5],wl:1,bh:[-.08,1.18,.52],bd:[.5,.0,-.86],bb:[0,1,0],lean:-.08,bow:-.1,sh:2.2,er:[-.8,-.5,0]},{t:1.1,lean:-.16,bow:-.2,sh:2.8},
  {t:1.22,hard:true,bh:[-.02,1.1,.22],hl:[.05,1.12,.26],bd:[.04,.02,-1],lean:.32,bow:.55,down:.14,sh:.6},{t:1.44,hard:true,lean:.12,bow:-.35,sh:1.6},{t:1.72,hard:true,...c.DOWN,lean:.24,bow:.4,bh:[-.02,.72,.25],hl:[.05,.74,.28],sh:.8},{t:2.05,lean:.3,bow:.68,side:.04,sh:0},{t:2.4,lean:.32,bow:.72}],
 marks:[[.18,()=>c.say('swing_light',.6)],[.35,c.meet],[.5,()=>{c.a.left=()=>c.e.bone.handR.getWorldPosition(new V()).add(new V(0,.04*c.z,0))}],[.56,()=>{sfx.play('bandage',{at:c.e,volume:.6});c.shake(.04)}],[.9,()=>sfx.play('grunt',{at:c.e,volume:.3})],[1.12,()=>c.mine('swing_light',.6)],
  [1.21,()=>{sfx.play('punch',{at:c.e,volume:.6});c.stab(1.1);c.blood(c.chest(),c.F,54,5,.5);c.end('stab',{own:true,keep:true})}],[1.5,()=>{c.a.left=null}],[1.72,()=>{c.dust(c.e,[.15,0,0],18);sfx.play('body_fall',{at:c.e,volume:.5});c.pool(.1)}],[1.9,()=>c.mine('step_dirt',.4)],[2.3,()=>c.mine('step_dirt',.35)]]}},
// ================= two swords =================
// His flies up out of his hand. You catch it.
two:c=>{const {y}=c;return {S:2.75,cuts:[[1.14,1.36]],
 way:[{t:.3,f:-1,l:0,y:0},{t:.8,f:-1.02},{t:1.1,f:-1.05},{t:1.24,f:-.8},{t:1.32,f:-.78},{t:2.75,f:-.82,l:0,y:0}],
 me:[...PARRY(c.z),{t:.56,bh:[-.36,1.16,.26],bd:[-.45,.5,.72],bb:[0,.8,-.5],turn:.05,hl:[.3,1.5,.3],wl:.9,el:[.8,-.4,0],bow:-.4,lean:-.04,down:.08},{t:.8,hard:true,hl:[.36,1.42,.26],wl:1,ld:[.3,.8,.5],lb:[0,.5,-.8],bow:-.1,down:.14},{t:1.0,bh:[-.62,1.38,-.04],bd:[-.72,.45,.45],bb:[-.6,-.1,-.8],hl:[.62,1.38,-.04],ld:[.72,.45,.45],lb:[.6,-.1,-.8],turn:0,lean:-.12,down:.04,bow:.1,er:[-1,-.2,-.2],el:[1,-.2,-.2]},{t:1.12,lean:-.16},
  {t:1.23,hard:true,bh:[-.12,y(1.4),.52],bd:[.12,.04,.99],bb:[-.99,0,.12],hl:[.12,y(1.44),.5],ld:[-.12,.04,.99],lb:[.99,0,.12],lean:.24,down:.24,fl:[.18,.09,.42],fr:[-.2,.09,-.44],tr:.6},{t:1.34,hard:true,bh:[.26,y(1.38),.44],bd:[.82,.05,.55],bb:[-.55,0,.82],hl:[-.26,y(1.46),.44],ld:[-.82,.05,.55],lb:[.55,0,.82],lean:.28},{t:1.72,lean:.26,bow:.2},
  {t:1.98,bh:[-.5,.86,.2],bd:[-.6,-.45,.65],bb:[-.3,.8,.5],hl:[.5,.86,.2],ld:[.6,-.45,.65],lb:[.3,.8,.5],lean:.04,down:.05,tr:0,fl:[.16,.09,.16],fr:[-.18,.09,-.16]},{t:2.2,wl:1},{t:2.36,wl:.2},{t:2.75,held:0,wb:0,wl:0,lean:0,down:0}],
 him:[...SWUNG.slice(0,2),{t:.5,hard:true,wb:0,bh:[-.4,1.7,.1],hl:[.44,1.4,.2],hr:[-.52,1.56,.04],wl:.9,wr:1,lean:-.24,bow:-.25,turn:-.3,down:.05,fl:[.17,.09,.12],fr:[-.2,.09,-.4]},{t:.86,lean:-.06,turn:0,hl:[.24,1.2,.42],hr:[-.26,1.24,.42],bow:-.1,sh:1},{t:1.14,lean:-.18,bow:-.15,hl:[.22,1.36,.4],hr:[-.22,1.38,.4],sh:1.8},{t:1.26,hard:true,lean:-.06,bow:0,hl:[.34,1.1,.2],hr:[-.34,1.08,.2],sh:.4}],
 marks:[[.18,()=>c.say('swing_light',.6)],[.35,()=>{c.meet();c.toss(.36,.8)}],[.8,()=>{sfx.play('deflect',{at:c.P,volume:.35});c.shake(.03)}],[1.14,()=>{c.mine('swing_heavy',.8);c.mine('swing_light',.6)}],
  [1.25,()=>{c.say('cut_deep',1);const h=c.neck();c.blood(h,new V(0,1,0),90,5,1.2);c.end('head',{own:true});c.slow(.4);c.falls(1.45)}],[2.2,()=>c.let()]]}}
}
// The cut you hardly saw: a thin line across him, and it stays there until the blade is home.
const fx_line=c=>{c.fx.slash(c.chest(),.12,{length:3.6,width:.045,color:'#fff1ea',life:.35})}

export const NAMES=Object.keys(ALL)
export function finishers(land){
 const {fight,player:P,effects:fx,world}=land,K=land.knees.kit,plain=fight.pierce,loose=[]
 let deck=[],last=''
 // Which way the two of them stand for it: across the picture if there is room, else the way they stand now.
 const lay=e=>{const d=new V(e.pos.x-P.pos.x,0,e.pos.z-P.pos.z),now=Math.atan2(d.x,d.z),cam=land.camera?.position,l=[]
  if(cam){const v=Math.atan2(e.pos.x-cam.x,e.pos.z-cam.z),a=wrap(v+PI/2-now),b=wrap(v-PI/2-now),s=Math.abs(a)<Math.abs(b)?a:b;for(const k of [1.15,.7])l.push(now+Math.max(-k,Math.min(k,s)))}
  l.push(now);return l}
 const make=(e,k,th)=>{
  const z=e.size,E0=e.pos.clone(),F=new V(Math.sin(th),0,Math.cos(th)),L=new V(Math.cos(th),0,-Math.sin(th)),o=P.pos.clone().sub(E0),bone=n=>e.bone[n].getWorldPosition(new V()),red=e.rank.wet?'#4d7a66':e.rank.ice?'#dff3fb':e.rank.jerks?'#b98a55':e.rank.ghost||e.rank.spirit?'#bfe6f2':'#e0382c'
  const c={e,P,z,F,L,E0,fx,lvl:execLevel(),DOWN:K.DOWN,flat:K.flatOut(e),d0:Math.max(.6,-(o.x*F.x+o.z*F.z)),l0:o.x*L.x+o.z*L.z,y:h=>h*(.35+.65*z)}
  c.chest=()=>fight.chest(e);c.neck=()=>K.neck(e);c.low=h=>new V(e.pos.x,e.pos.y+h*z,e.pos.z);c.belly=()=>c.low(1.0).addScaledVector(F,-.12*z)
  c.say=(n,v=1)=>sfx.play(n,{at:e,volume:v});c.mine=(n,v=1)=>sfx.play(n,{at:P,volume:v})
  c.freeze=s=>{fight.freeze=Math.max(fight.freeze||0,s)};c.shake=s=>{fight.shake=Math.max(fight.shake||0,s)};c.slow=s=>{fight.slow=Math.max(fight.slow||0,s)};c.flash=v=>{e.fx.flash.value=Math.max(e.fx.flash.value,v)}
  c.blood=(p,dir,n,speed=4,up=.5)=>fx.burst(p,{count:n,color:red,speed,up,dir,fall:4.5,size:.1})
  c.meet=()=>{const m=E0.clone().add(P.pos).multiplyScalar(.5);m.y+=1.45*z;c.say('clash',1.1);c.freeze(.05);c.shake(.08);fx.burst(m,{count:26,color:'#ffe2a8',speed:5,up:.4,fall:6,size:.06})}
  c.stab=(v=1)=>{c.say('stab_in',v);c.freeze(.1);c.shake(.12);c.flash(.6);c.blood(c.chest().addScaledVector(F,.3*z),F,46,4.2,.5)}
  c.drop=()=>K.drop(e);c.dust=(f,p,n)=>K.dust(f,p,n);c.tips=()=>K.tips(e)
  c.lands=(f,n=30,v=.85,pool=true)=>{K.dust(e,[0,0,f],n);c.say('body_fall',v);c.shake(.06);if(pool)c.pool(f)}
  c.pool=f=>{if(e.rank.ghost||e.rank.spirit||e.rank.jerks)return;const x=e.pos.x+Math.sin(e.yaw)*f*z,q=e.pos.z+Math.cos(e.yaw)*f*z;fx.pool(x,K.ground(x,q),q,.8*z)}
  c.flick=()=>{const s=P.steelAt?.();c.mine('swing_light',.4);if(s)fx.burst(s.at.addScaledVector(s.dir,.3),{count:14,color:red,speed:3,up:.1,dir:L.clone().negate().applyAxisAngle(new V(0,1,0),P.yaw-th),fall:6,size:.07,life:.6})}
  // The blow that ends him. own: he falls the way it is written here and not the way everybody falls.
  c.end=(kind,{own}={})=>{if(e.dead!==undefined)return;moves.execute.kind=kind;e.staged_=false;fight.doomed=e;const a=land.knees.drive(e);if(own){a.corpse=true;e.final=true}c.over=true;fight.finishExecution();fight.doomed=null;if(own){e.slide=null;e.play({...land.knees.still,fade:0});e.goal=e.yaw}}
  // Off his feet and away from you.
  c.fly=d=>{let r=d;for(let i=.6;i<=d;i+=.3)if(!world.open(e.pos.x+F.x*i,e.pos.z+F.z*i)){r=Math.max(.3,i-.5);break}e.play(thrown);e.reach(r,F,0,.5);fight.later(.42,()=>{K.dust(e,[0,0,-.3],34);sfx.play('body_fall',{at:e,volume:.9});fx.pool(e.pos.x,K.ground(e.pos.x,e.pos.z),e.pos.z,.7*z)})}
  // Whoever stands behind him goes down with him.
  c.bowl=far=>{for(const o of fight.alive){if(o===e||o.ally||o.kneels||o.rank.boss||o.duel||o.held_by)continue;const x=o.pos.x-E0.x,q=o.pos.z-E0.z,f=x*F.x+q*F.z,l=Math.abs(x*L.x+q*L.z);if(f<.3||f>far||l>.9)continue
   fight.later(.06+f*.09,()=>{if(o.dead!==undefined)return;o.stun(1.7);o.reach?.(1.2,F,0,.34);sfx.play('punch',{at:o,volume:.7});K.dust(o,[0,0,-.2],16);c.shake(.06)})}}
  c.falls=rate=>land.knees.sink(e,{rate,on:true,pair:!!e.empty_})
  // His sword, up through the air and into your left hand.
  c.toss=(t0,t1)=>{const g=e.props.find(p=>p.bone==='handR');if(!g||!g.visible||e.weapon==='none')return;const m=g.clone();land.scene.add(m);g.visible=false;e.empty_=true;const from=m.position.clone(),q0=m.quaternion.clone(),ax=new V(L.x,.25,L.z).normalize();c.air={m,from,q0,ax,t0,t1}}
  c.let=()=>{const a=c.a;if(!a.second)return;loose.push({m:a.second,v:L.clone().multiplyScalar(1.1).setY(.6),w:new V(1.5,.6,3),age:0});a.second=null}
  return c}
 // Where they go, and whether there is room for it.
 const place=(c,w,t)=>c.E0.clone().addScaledVector(c.F,at(w,'f',t)).addScaledVector(c.L,at(w,'l',t))
 const room=(c,d)=>{for(const q of d.way){const p=place(c,[{t:0,f:0,l:0},...d.way],q.t);if(!world.open(p.x,p.z)||Math.abs(K.ground(p.x,p.z)-c.E0.y)>.55)return false}return true}
 const run=(e,k,c,d)=>{
  K.hold(e,d.S);const o=P.pos.clone().sub(c.E0),y0=wrap(P.yaw-Math.atan2(c.F.x,c.F.z)),way=[{t:0,f:o.dot(c.F),l:o.dot(c.L),y:y0},...d.way],th=Math.atan2(c.F.x,c.F.z),e0=wrap(e.yaw-th-PI),his=d.his||[{t:0,y:e0},{t:.22,y:0}]
  e.pattern=null;e.mode='';e.staged_=true;e.slide=null;e.play(land.knees.still)
  // Every flash of the blade is an arc of its own.
  let n=0;P.play({...K.poised,get sweep(){while(n<d.cuts.length&&P.t>d.cuts[n][1]+.04){n++;P.trail.cut()}return d.cuts[n]}})
  const face=(f,y)=>{f.yaw=f.goal=f.headYaw=y;f.yawV=f.headV=0}
  let t=0;const drive=dt=>{t+=dt;if(t>=d.S||P.dead||!land.knees.cast.has(P)){land.systems=land.systems.filter(q=>q!==drive);P.bareLeg=null;if(c.air)c.let();return}
   const p=place(c,way,t),sx=p.x-P.pos.x,sz=p.z-P.pos.z;P.pos.x=p.x;P.pos.z=p.z
   // Faster than cloth can follow: it comes along, as in a dash.
   if(Math.hypot(sx,sz)>.09){const m=new V(sx,0,sz);for(const k of P.cloths)k.shift(m,m.clone().multiplyScalar(.12))}
   face(P,th+at(way,'y',t));if(!c.over)face(e,th+PI+at(his,'y',t))
   const w=c.air;if(w){const u=(t-w.t0)/(w.t1-w.t0);if(u>=1){c.a.second=w.m;c.air=null}else if(u>0){const to=P.bone.handL.getWorldPosition(new V());w.m.position.lerpVectors(w.from,to,u).y+=3.4*u*(1-u);w.m.quaternion.copy(w.q0).premultiply(new Q().setFromAxisAngle(w.ax,-u*PI*4))}}}
  land.systems.unshift(drive)
  const a=c.a=land.knees.drive(P);a.now={...K.REST,held:0};a.way=t=>th+at(way,'y',t)
  K.act(P,d.me,[...d.marks.filter(m=>m[1]),[d.S-.22,K.free]].sort((p,q)=>p[0]-q[0]),()=>{const b=land.knees.cast.get(P);if(b)b.off();P.stop(.22)})
  const b=land.knees.drive(e);b.now={...K.REST,held:0};K.act(e,d.him)
  last=k;return true}
 // ---- which one ----
 const fits=(e,k)=>{const r=e.rank;if(r.ghost||r.spirit)return k==='turn'||k==='sheath'||k==='back';if(k==='two')return fight.gore.can(e)&&e.weapon!=='none'&&!r.spear;if(k==='own')return e.weapon!=='none'&&!r.spear&&!r.jerks;if(k==='pin'||k==='throat')return e.size<1.3;return true}
 const pick=e=>{for(let round=0;round<2;round++){if(!deck.length){deck=[...NAMES,'plain'].map(k=>[Math.random(),k]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);if(deck[0]===last)deck.push(deck.shift())}
   for(let i=0;i<deck.length;i++){const k=deck[i];if(k==='plain'){deck.splice(i,1);return null}if(!fits(e,k))continue;for(const th of lay(e)){const c=make(e,k,th),d=ALL[k](c);if(room(c,d)){deck.splice(i,1);return [k,c,d]}}}
   if(round===0)deck=[]}return null}
 // With empty hands there is one way: his own sword.
 fight.pierce=e=>{const f=P.fists?'own':land.finish_;if(f&&ALL[f]){for(const th of lay(e)){const c=make(e,f,th),d=ALL[f](c);if(room(c,d)||th===lay(e).at(-1))return run(e,f,c,d)}}
  const p=pick(e);if(!p){last='plain';return plain(e)}return run(e,...p)}
 land.systems.push(dt=>{for(let i=loose.length;i--;){const o=loose[i];o.age+=dt;if(o.age>14){land.scene.remove(o.m);loose.splice(i,1);continue}if(o.rest)continue
  o.v.y-=9.8*dt;o.m.position.addScaledVector(o.v,dt);o.m.quaternion.premultiply(new Q().setFromAxisAngle(o.w.clone().normalize(),o.w.length()*dt));const y=K.ground(o.m.position.x,o.m.position.z)+.045
  if(o.m.position.y<=y){o.m.position.y=y;if(!o.hit){o.hit=true;sfx.play('sword_drop',{at:o.m.position,volume:.8});o.v.set(o.v.x*.4,1.1,o.v.z*.4);o.w.multiplyScalar(.4)}else{const d=new V(0,0,1).applyQuaternion(o.m.quaternion).setY(0).normalize();o.m.quaternion.setFromUnitVectors(new V(0,0,1),d).multiply(new Q().setFromAxisAngle(new V(0,0,1),PI/2));o.rest=true}}}})
 land.finishers={NAMES,get last(){return last},get deck(){return deck}}
}
