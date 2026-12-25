// How he goes on falling (Jonathan, 2026-12-24: "they always turn their backs. they should continue the fall they got killed by. so it looks more real").
// After the red picture (lastcut.js) nobody is moved and nobody is turned round. A fall begins in the pose he had in it and goes where the blow was going:
//   kesa      folded over it, on his knees, and over on the side the blade went out
//   cleave    he stands there with his sword up as if nothing had been, and then he goes over backwards like a tree
//   rise      off his feet, on his back
//   through   you draw it out of him and step back. His knees, then his face
//   neck      nothing holds it up any more
//   across, under   you are past him: his sword sinks, his knees go, and he falls the way he was looking
// Somebody who still has something to say waits in the middle of it for as long as he talks (rest).
// back: how far you step away from him. twist: how far the blow turns him, and from when to when.
import * as THREE from 'three'
import * as sfx from './sfx.js'
import {Enemy} from './enemy.js'
const V=THREE.Vector3
export function falls(land){
 const {fight,player:P,effects:fx,world}=land,K=land.knees.kit,{DOWN}=K
 // Stiff over his heels, backwards. a: how far.
 const tree=(a,c)=>({tip:-a,go:-.9*Math.sin(a),down:(1-Math.cos(a))*c.flat})
 const BACK=(go,o={})=>({tip:-1.5,go,lean:-.06,side:0,turn:0,fl:[.2,.1,go+.82],fr:[-.23,.1,go+.79],hl:[.58,.07,go-.42],hr:[-.64,.07,go-.5],el:[1,.3,.2],er:[-1,.3,.2],kn:[.2,1,.2],wl:1,wr:1,wb:0,tl:0,tr:0,...o})
 const FACE=(c,o={})=>({down:c.flat,lean:.05,tip:1.5,go:.44,bow:-.05,look:0,side:0,turn:0,fl:DOWN.fl,fr:DOWN.fr,wl:1,wr:1,wb:0,hl:[.44,.07,.62],hr:[-.5,.07,.98],el:[1,.2,-.2],er:[-1,.2,-.2],tl:1.35,tr:1.35,kn:[.16,-.15,1],...o})
 // The last of it: on the ground, once more a little, and still.
 const down=(t,pose,n=1)=>[{t,hard:true,...pose},{t:t+.1,tip:pose.tip*.95},{t:t+.22,hard:true,tip:pose.tip,...n===2&&{}}]
 const stand={fl:[.16,.09,.2],fr:[-.17,.09,-.18]},leg={fr:[-.16,.1,-.4],tr:.7},knee={fr:[-.15,.075,-.45],tr:1.25,fl:[.17,.09,.24]}
 const ALL={
  kesa:c=>{
   const him=[{t:.1,held:1,down:.22,lean:.84,bow:.3,...stand,wb:1,bh:[-.27,.76,.5],bd:[-.06,-.97,.2],bb:[0,.2,.97],hl:[.1,.84,.3],wl:1},{t:.3,down:.6,lean:.82,side:-.08,...leg},{t:.46,hard:true,down:.98,lean:.94,bow:.55,...knee,bh:[-.27,.6,.48]}]
   if(!c.long)return {back:.6,twist:[-1.05,.22,.92],drop:.44,rest:null,knees:[.46],end:.92,face:1,him:[...him,{t:.64,...DOWN,tip:.34,go:.08,lean:.62,wb:0,hr:[-.4,.4,.36],wr:.8},...down(.92,FACE(c))]}
   // The sword holds him up.
   return {back:.6,twist:[-1.05,2.0,2.66],drop:2.02,rest:1.45,knees:[.46,.86],end:2.62,face:1,him:[...him,{t:.64,down:.92,lean:.8},{t:.86,hard:true,...DOWN,lean:.66,bow:.45},{t:1.45,hard:true,lean:.42,bow:-.1,side:.05,br:.9,sh:.3,bh:[-.27,.64,.46],hl:[.1,.6,.22]},
    {t:1.8,lean:.52,bow:.3,sh:.9,br:0},{t:2.02,lean:.6,side:-.16,sh:0},{t:2.3,tip:.36,go:.08,wb:0,hr:[-.4,.4,.36],wr:.8},...down(2.62,FACE(c))]}},
  cleave:c=>{
   const up=[{t:.1,held:1,down:.05,lean:-.02,...stand,wb:1,bh:[-.1,1.7,.12],bd:[-.05,.84,-.54],bb:[0,.54,.84],hl:[.05,1.62,.14],wl:1}]
   const over=t=>[{t:t+.2,...tree(.3,c)},{t:t+.4,...tree(.68,c),hl:[.52,1.06,-.3],hr:[-.56,1.12,-.3]},{t:t+.53,...tree(1.08,c),hl:[.62,.7,-.9],hr:[-.68,.76,-.92]},...down(t+.64,{down:c.flat,...BACK(-.9)})]
   if(!c.long)return {drop:.33,rest:null,end:1.12,face:-1,him:[...up,{t:.3,bh:[-.14,1.6,.24],hl:[.1,1.5,.26],...tree(.04,c)},{t:.5,...tree(.13,c),bow:-.12,wb:0,hr:[-.36,1.02,.2],hl:[.33,.98,.18],wr:1},...over(.5)]}
   // The point comes down until it finds the ground, and he looks at you.
   return {drop:2.0,rest:1.35,end:2.6,face:-1,him:[...up,{t:.45,bh:[-.24,1.36,.4],bd:[-.1,.3,.95],bb:[0,.95,-.3],hl:[.06,1.12,.24]},{t:.95,down:.14,lean:.16,bow:.2,bh:[-.36,.92,.32],bd:[-.12,-.8,.58],bb:[0,.58,.8],hl:[.08,1.06,.22]},{t:1.35,hard:true,down:.1,lean:.12,bow:-.02,br:.9,sh:.25},
    {t:1.7,lean:.0,bow:-.2,br:0,sh:.7},{t:1.96,...tree(.1,c),sh:0,hr:[-.38,.92,.2],wr:1},{t:2.03,wb:0},...over(1.96).map(q=>({wb:0,...q}))]}},
  rise:c=>{
   const him=[{t:.08,held:1,tip:-.28,go:-.14,down:-.1,lean:-.36,bow:-.2,fl:[.14,.18,.3],fr:[-.17,.13,.16],hl:[.62,1.5,.08],hr:[-.66,1.55,.06],wl:1,wr:1,wb:0,el:[1,.1,-.2],er:[-1,.1,-.2],kn:[.16,.4,.9]},
    {t:.24,tip:-.84,go:-.5,down:.24*c.flat,lean:-.22,fl:[.18,.52,.4],fr:[-.2,.4,.34],hl:[.68,1.15,-.45],hr:[-.72,1.2,-.4]},{t:.42,hard:true,down:c.flat,...BACK(-.86,{fl:[.2,.36,-.02],fr:[-.23,.26,-.06]}),bow:.25},
    {t:.53,tip:-1.39,go:-.98,fl:[.2,.2,-.13],fr:[-.23,.16,-.17],bow:-.12},{t:.68,hard:true,...BACK(-1.04),bow:-.04}]
   if(!c.long)return {drop:.12,rest:null,end:.42,face:-1,him:[...him,{t:1.05,look:.4}]}
   return {drop:.12,rest:1.5,end:.42,face:-1,late:2.1,him:[...him,{t:1.1,bow:.4,hl:[.1,.42,-1.36],fr:[-.2,.1,-.36],br:1},{t:1.5,hard:true,bow:.58,sh:.5,br:1},{t:1.86,bow:.42,sh:.9},{t:2.2,hard:true,bow:-.08,look:.45,sh:0,br:0,hl:[.5,.07,-1.34],fr:[-.23,.1,-.25]}]}},
  through:c=>{
   // Both hands on it. He comes along a little when it goes out of him.
   const him=[{t:.08,held:1,down:.12,lean:.5,bow:.15,...stand,hl:[.08,1.04,.3],hr:[-.1,1.02,.3],wl:1,wr:1,wb:0},{t:.24,hard:true,lean:.26,bow:-.32,down:.08},{t:.5,down:.5,lean:.5,bow:.2,side:.05,...leg},{t:.68,hard:true,down:.98,lean:.7,bow:.42,side:0,...knee,hl:[.07,.62,.27],hr:[-.07,.6,.27]}]
   if(!c.long)return {back:1.05,out:.16,drop:.03,rest:null,knees:[.68],end:1.24,face:1,him:[...him,{t:.92,...DOWN,tip:.2,go:.05,lean:.62},...down(1.24,FACE(c))]}
   return {back:1.05,out:.16,drop:.03,rest:1.6,knees:[.68,1.02],end:2.5,face:1,him:[...him,{t:.84,down:.93,lean:.56},{t:1.02,hard:true,...DOWN,lean:.6,bow:.4},{t:1.6,hard:true,lean:.24,bow:-.16,br:1,sh:.4},{t:1.94,lean:.4,bow:.4,br:0,sh:.9},{t:2.2,tip:.3,go:.06,lean:.5,sh:0},...down(2.5,FACE(c))]}},
  neck:c=>({back:.35,twist:[-.9,.3,1.0],drop:.16,rest:null,knees:[.58],end:1.02,face:1,him:[{t:.1,held:1,lean:-.04,down:.04,...stand,hl:[.33,.84,.12],hr:[-.33,.84,.12],wl:1,wr:1,wb:0},{t:.34,down:.16,lean:.0,side:.05},{t:.58,hard:true,down:.98,lean:.16,side:.08,...knee,hl:[.34,.42,.1],hr:[-.34,.42,.1]},{t:.74,...DOWN,lean:.2,tip:.18,go:.04},...down(1.02,FACE(c))]}),
  across:c=>{
   const him=[{t:.1,held:1,down:.08,lean:-.16,...stand,wb:1,bh:[-.46,1.4,.16],bd:[-.5,.78,.3],bb:[0,-.3,.78],hl:[.32,1.0,.14],wl:1},{t:.42,lean:.04,bow:.2,bh:[-.42,.98,.26],bd:[-.26,-.42,.87],bb:[0,.87,.42]}]
   if(!c.long)return {drop:.6,rest:null,knees:[.82],end:1.42,face:1,him:[...him,{t:.62,down:.4,lean:.14,bow:.3,...leg,bh:[-.4,.72,.2],bd:[-.2,-.86,.42],bb:[0,.42,.86],hl:[.1,.86,.22]},{t:.82,hard:true,down:.98,lean:.3,bow:.45,...knee,wb:0,hr:[-.4,.4,.14],wr:1,hl:[.08,.6,.2]},{t:1.08,...DOWN,lean:.34,tip:.22,go:.05},...down(1.42,FACE(c))]}
   // He says it on his feet, into the dark in front of him.
   return {drop:2.0,rest:1.2,knees:[2.24,2.56],end:3.2,face:1,him:[...him,{t:.8,lean:.16,bow:.24,bh:[-.38,.84,.14],bd:[-.2,-.88,.4],bb:[0,.4,.88],hl:[.09,1.0,.22]},{t:1.2,hard:true,lean:.12,bow:.06,side:.03,br:.9,sh:.25},{t:1.6,lean:.18,side:-.05,sh:.7},{t:1.98,down:.44,lean:.12,side:.05,bow:.1,sh:0,br:0,...leg,hr:[-.4,.7,.16],wr:1},
    {t:2.24,hard:true,down:.98,lean:.32,bow:.42,...knee,wb:0,hr:[-.4,.4,.14],wr:1,hl:[.07,.6,.2]},{t:2.4,down:.92,lean:.22},{t:2.56,hard:true,...DOWN,lean:.34,side:.05,bow:.42},{t:2.86,tip:.24,go:.05,lean:.36},...down(3.2,FACE(c))]}},
  under:c=>({drop:9,rest:null,knees:[.72],end:1.16,face:1,him:[{t:.12,held:1,down:.1,...stand},{t:.44,down:.22,side:.03},{t:.72,hard:true,down:.98,...knee},{t:.88,...DOWN,tip:.16,go:.04},...down(1.16,FACE(c))]})
 }
 // Is there anything in the way where he would lie?
 const free=(e,dir,far)=>{for(let d=.5;d<=far;d+=.4){const x=e.pos.x+Math.sin(e.yaw)*d*dir,z=e.pos.z+Math.cos(e.yaw)*d*dir;if(!world.open(x,z)||Math.abs(world.height(x,z)-e.pos.y)>.55)return false}return true}
 const red=e=>e.rank.wet?'#4d7a66':e.rank.ice?'#dff3fb':e.rank.jerks?'#b98a55':'#e0382c',bloodless=e=>e.rank.ghost||e.rank.spirit
 // e goes on from the pose he is in. talks: he has something to say; stay(): is he still saying it. fallen: nothing holds him up any more. done: he lies.
 const start=(e,{way='kesa',talks,stay,fallen,done}={})=>{
  if(!ALL[way])way='kesa';const z=e.size
  // Nothing to fall on behind him: then he folds up where he is.
  if((way==='rise'||way==='cleave')&&!free(e,-1,2*z))way='kesa'
  // A big man takes longer to come down.
  const k=Math.min(1.3,Math.max(1,Math.sqrt(z))),c={e,z,flat:K.flatOut(e),long:!!talks},d=ALL[way](c),a=land.knees.drive(e),F=()=>new V(Math.sin(e.yaw),0,Math.cos(e.yaw)),marks=[]
  a.now={...K.REST,...d.him[0],held:0};delete a.now.t;e.slide=null;e.play({...land.knees.still,fade:.12});e.from_=null;K.tips(e)
  const thud=(t,f,n,v,rate)=>marks.push([t,()=>{K.dust(e,[0,0,f],n);sfx.play('body_fall',{at:e,volume:v,rate});fight.shake=Math.max(fight.shake||0,v*.09)}])
  if(d.drop<9)marks.push([d.drop,()=>K.drop(e)]);for(const t of d.knees||[])thud(t,.1,14,.36,1.2);thud(d.end,d.face>0?.7:-.9,36,.9,.95)
  if(d.out)marks.push([d.out,()=>{sfx.play('stab_out',{at:e,volume:.8});if(!bloodless(e))fx.burst(fight.chest(e),{count:40,color:red(e),speed:3.6,up:.4,dir:F(),fall:5,size:.09})}])
  const gone=()=>{a.corpse=true;e.final=true;fallen?.();e.slide=null;e.play({...land.knees.still,fade:0});e.fade=0;e.goal=e.yaw}
  // (He dies when he begins to go over, or, on his back already, when he has said it.)
  marks.push([d.late||d.end-.24,gone]);marks.push([d.end+.02,()=>{if(bloodless(e)||e.rank.jerks)return;const g=d.face>0?.75:-1.25,p=F().multiplyScalar(g*z).add(e.pos);fx.pool(p.x,world.height(p.x,p.z),p.z,.8*z)}])
  K.act(e,d.him.map(q=>({...q,t:q.t*k})),marks.sort((p,q)=>p[0]-q[0]).map(([t,f])=>[t*k,f]),done)
  if(talks&&d.rest)a.stay={t:d.rest*k,f:stay};if(d.twist)a.twist={y:e.yaw,by:d.twist[0],t0:d.twist[1]*k,t1:d.twist[2]*k}
  return {way,rest:(d.rest||0)*k,end:d.end*k,back:d.back||0,face:d.face}}
 // ---- anybody, cut down from behind ----
 // He was going away from you, and he goes on going, on to his knees and his face (enemy.js die). The rest fall back from the blow, as they always did.
 const onward=(e,away,heavy)=>{
  if(land.knees.cast.has(e)||e.boat||e.kneels||e.lift>.2)return false
  const c={e,flat:K.flatOut(e)},a=land.knees.drive(e),r=(Math.random()-.5)*.7,q=.92+.2*Math.random();a.now={...K.REST,held:0};a.corpse=true;K.tips(e);e.play({...land.knees.still,fade:.1});e.from_=null
  e.goal=Math.atan2(away.x,away.z);e.reach(heavy?1.25:.7,away,0,.42);const y=e.yaw+Math.atan2(Math.sin(e.goal-e.yaw),Math.cos(e.goal-e.yaw))*.5
  const l=[{t:.08,held:1,lean:-.24,bow:-.35,down:.05,fl:[.16,.09,.34],fr:[-.16,.12,-.3],tr:.5,hl:[.5,1.26,-.05],hr:[-.52,1.2,-.1],wl:.8,wr:.8},{t:.26,lean:.06,bow:-.1,down:.42,tip:.16,go:.1,fr:[-.16,.1,-.42],tr:.9,hl:[.42,1.0,.4],hr:[-.42,1.0,.4]},
   {t:.42,down:.92,tip:.6,go:.28,fl:[.16,.1,-.2],tl:.9,hl:[.38,.42,.8],hr:[-.4,.44,.85]},...down(.58,FACE(c))]
  K.act(e,l.map(k=>({...k,t:k.t*q})),[[.12*q,()=>K.drop(e)],[.4*q,()=>K.dust(e,[0,0,.1],10)],[.58*q,()=>{K.dust(e,[0,0,.7],20);sfx.play('body_fall',{at:e,volume:.55})}]])
  a.twist={y:e.yaw,by:y-e.yaw+r,t0:0,t1:.5*q}
  e.onward_=()=>{e.onward_=null;land.knees.cast.get(e)?.off();e.bent=null;e.play(Enemy.fall);e.goal=e.yaw};return true}
 Enemy.prototype.onward=function(away,heavy){return onward(this,away,heavy)}
 return land.falls={start,free,ALL,onward}
}
