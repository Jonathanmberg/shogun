// What the rock takes (plan/story-2.md, approved 2026-12-24): every magic costs you one memory of your wife and your son.
// You see it once, painted on gold, while you still have it. Then it burns. Nobody explains it.
// Like all the gold pages: the frame never moves, only the people in it do. burn: where the fire starts (from the middle of the page, in page heights).
import * as THREE from 'three'
import {startOf} from './film.js'
import {timeScreens,folk,him,house,hill,banner,soldier} from './gold.js'
import {P} from './puppet.js'
const PI=Math.PI,L=-PI/2,R=PI/2,box=(w,h,d=1)=>new THREE.BoxGeometry(w,h,d),wife={...folk,size:.95},son=k=>({...folk,size:k})
// At home he wears no hat and no sword.
const home={...him,bare:true,hair:'#555',weapon:'none',unarmed:true}
const row=(n,f)=>{for(let i=0;i<n;i++)f(i)}
// A child so small that he is only what he is wrapped in.
const bundle=(shape,x,y,z)=>{shape(new THREE.SphereGeometry(.125,20,14).scale(1.7,.82,.9),{x,y,z,r:[0,0,.42],pale:true});shape(new THREE.SphereGeometry(.068,16,12),{x:x+.175,y:y+.1,z:z+.06,pale:true});shape(new THREE.SphereGeometry(.073,16,10,0,PI*2,0,PI*.42),{x:x+.18,y:y+.105,z:z+.06,r:[0,0,-.5]})}
const HOLD={...P.sit,lean:.1,bow:.5,hl:[.1,.5,.27],hr:[-.1,.42,.29],el:[.8,-.4,-.1],er:[-.8,-.4,-.1]}
// The open side of a house: a floor on short posts, two posts and the edge of the roof. The boards end at y .3.
const porch=(shape,x0,x1,z=-.55,top=2.7)=>{const w=x1-x0,x=(x0+x1)/2;shape(box(w,.09,1.5),{x,y:.255,z});for(let i=0;i<=4;i++)shape(box(.1,.22,.1),{x:x0+.2+i*(w-.4)/4,y:.11,z:z+.6});for(const p of [x0+.35,x1-.35])shape(box(.11,top-.3,.11),{x:p,y:.3+(top-.3)/2,z:z-.5})
 shape(box(w+1,.1,1.9),{x,y:top+.05,z});shape(box(w+.7,.07,1.7),{x,y:top+.16,z});row(9,i=>shape(box(.05,.07,1.8),{x:x0-.3+i*(w+.6)/8,y:top-.03,z:z+.05}))}
export const MEMORIES={
 // The rain stands behind them in long thin lines.
 Death:{text:'He was born in the rain. He did not cry.',file:'mem_1',dusk:.55,span:6.6,tall:3.9,burn:{x:.02,y:.34,s:3.4},build({put,shape,T}){
  row(46,i=>{const r=(i*.6180339)%1,q=(i*.7548776)%1;shape(box(.011,.5+.7*q,.01),{x:-4.4+8.8*r,y:.2+3.1*q,z:-4,r:[0,0,-.13],far:i%3===0})});porch(shape,-1.95,2.05)
  put(wife,{x:-.36,y:.3,z:0,yaw:R,keys:[[0,HOLD],[T*.3,HOLD],[T*.62,{...HOLD,bow:.62}]]});bundle(shape,-.1,.8,.2)
  put(home,{x:.72,y:.3,z:.06,yaw:L,pale:true,keys:[[0,'sit'],[T*.2,'sit'],[T*.55,{...P.sit,lean:.24,bow:.5,hr:[-.1,.5,.42],er:[-.6,-.5,0]}]]})
 }},
 // A dark room, and the door. He sits up in his bed and looks at it.
 Fear:{text:'He was afraid of the dark. I left the door open.',file:'mem_2',dusk:.8,span:6.4,tall:3.7,burn:{x:-.24,y:.3,s:3.4},build({put,shape,T}){
  shape(box(5.3,4.4,.1),{x:-2.17,y:2.2,z:-2,far:true});shape(box(3,4.4,.1),{x:3.12,y:2.2,z:-2,far:true});shape(box(1.2,2.3,.1),{x:1.05,y:3.25,z:-2,far:true})
  for(const x of [.46,1.64])shape(box(.09,2.1,.1),{x,y:1.05,z:-1.9});shape(box(1.3,.09,.12),{x:1.05,y:2.12,z:-1.9});row(4,i=>shape(box(.035,2.05,.06),{x:-.62+i*.34,y:1.03,z:-1.85}));row(5,i=>shape(box(1.08,.03,.06),{x:-.1,y:.2+i*.44,z:-1.85}))
  shape(box(1.7,.1,.8),{x:-1.75,y:.05,z:0,pale:true});shape(box(.36,.1,.42),{x:-2.35,y:.15,z:0})
  put(son(.6),{x:-1.72,y:.1,z:.05,yaw:R,keys:[[0,{...P.sad,lean:.36,bow:.55}],[T*.3,{...P.sad,lean:.36,bow:.55}],[T*.6,{...P.sit,look:.05,bow:-.04}]]})
  put(home,{x:1.1,z:-1,yaw:L,pale:true,keys:[[0,{hl:[.3,1.2,-.1],el:[.8,-.3,-.4]}],[T*.4,{hl:[.3,1.2,-.1],el:[.8,-.3,-.4]}],[T*.7,{hl:[.3,1.2,-.1],el:[.8,-.3,-.4],bow:.24}]]})
 }},
 // She sits by the lamp. The road in front of her is empty.
 Darkness:{text:'She left a lamp out, every night I was gone.',file:'mem_3',dusk:.95,span:6.8,tall:3.9,sun:[-.52,.62,.045],burn:{x:.04,y:.3,s:3.4},build({put,shape,T}){
  hill(shape,-3.4,3.6,.55,-9);hill(shape,1.5,5,.8,-10);porch(shape,-.35,3.4)
  shape(box(.3,.46,.3),{x:-.02,y:.6,z:.1,pale:true});for(const [a,b] of [[-1,1],[1,1]])shape(box(.024,.56,.024),{x:-.02+a*.155,y:.58,z:.1+b*.155});for(const y of [.36,.83])shape(box(.34,.026,.34),{x:-.02,y,z:.1})
  put(wife,{x:.82,y:.3,z:.05,yaw:L,keys:[[0,{...P.sit,bow:.42}],[T*.35,{...P.sit,bow:.42}],[T*.62,{...P.sit,bow:-.1}]]})
 }},
 // The big one shows it, the small one does it after him.
 Possession:{text:'He stood the way I stand.',file:'mem_4',dusk:.3,span:5.6,tall:3.4,sun:[.02,.5,.25],burn:{x:.27,y:.36,s:3.4},build({put,shape,T}){
  hill(shape,-3,3.4,.5,-9);hill(shape,3.4,3,.4,-9)
  put(him,{x:-.95,z:.1,yaw:R,drawn:true,pale:true,keys:[[0,'low'],[T*.1,'low'],[T*.34,'front']]});put({...soldier,bare:true,size:.62},{x:.98,z:.2,yaw:R,drawn:true,keys:[[0,{...P.low,look:.7}],[T*.36,{...P.low,look:.7}],[T*.62,'front']]})
 }},
 // He lies there. One of them holds his hand, the other wrings the cloth out.
 Torment:{text:'Three nights of fever. I held his hand.',file:'mem_5',dusk:.7,span:5.6,tall:3.3,burn:{x:-.2,y:.26,s:3.4},build({put,shape,T}){
  shape(box(2,.08,.9),{x:-.1,y:.04,z:.25,pale:true});shape(box(.36,.13,.5),{x:-.88,y:.14,z:.25,red:true});shape(new THREE.SphereGeometry(.125,20,14).scale(1.06,.95,.95),{x:-.86,y:.31,z:.25});shape(new THREE.SphereGeometry(.045,12,8),{x:-1,y:.35,z:.25})
  // Under the blanket: his chest, and further down his feet.
  shape(new THREE.SphereGeometry(1,30,16).scale(.46,.25,.36),{x:-.34,y:.13,z:.25,red:true});shape(new THREE.SphereGeometry(1,30,16).scale(.62,.17,.34),{x:.12,y:.12,z:.25,red:true});shape(new THREE.SphereGeometry(1,24,14).scale(.13,.19,.2),{x:.62,y:.14,z:.25,red:true});shape(box(1.5,.06,.74),{x:.02,y:.1,z:.25,red:true})
  shape(new THREE.CylinderGeometry(.026,.034,.3,10),{x:-.4,y:.44,z:.45,r:[0,0,-.75]})
  put(home,{x:-.28,z:-.5,yaw:-.12,pale:true,keys:[[0,{...P.sit,lean:.22,bow:.4,hl:[.02,.4,.42],hr:[-.12,.4,.42]}],[T*.4,{...P.sit,lean:.22,bow:.4,hl:[.02,.4,.42],hr:[-.12,.4,.42]}],[T*.8,{...P.sit,lean:.42,bow:.62,hl:[.02,.38,.44],hr:[-.12,.38,.44]}]]})
  shape(new THREE.CylinderGeometry(.21,.17,.17,20),{x:1.02,y:.085,z:.45});put(wife,{x:1.55,z:.1,yaw:L,keys:[[0,{...P.sit,lean:.2,bow:.3,hl:[.05,.5,.36],hr:[-.05,.5,.36]}],[T*.25,{...P.sit,lean:.34,bow:.42,hl:[.05,.3,.44],hr:[-.05,.3,.44]}],[T*.5,{...P.sit,lean:.2,bow:.3,hl:[.05,.52,.36],hr:[-.05,.44,.36]}],[T*.8,{...P.sit,lean:.12,bow:.1,look:.1,hl:[.05,.52,.36],hr:[-.05,.44,.36]}]]})
 }},
 // The banners are waiting on the hill. She has him by the sleeve.
 Curse:{text:'She said: do not go back to them.',file:'mem_6',dusk:.5,span:7,tall:4,sun:[.36,.5,.12],burn:{x:-.06,y:.36,s:3.4},build({put,shape,T}){
  house(shape,-3,-5,2.6,1.1,true);hill(shape,3.4,3,.7,-8);for(const [x,h] of [[2.55,2.2],[3.15,2.5],[3.75,2.3]])banner(shape,x,-3,h)
  const hold={hr:[-.16,1.1,.58],er:[-.6,-.8,0],lean:.1,bow:.04,fl:[.13,.1,.14],fr:[-.12,.1,-.2],hip:.89}
  put(son(.62),{x:-1.35,z:.3,yaw:R,keys:[[0,'stand'],[T*.5,'stand'],[T*.8,'grieve']]});put(wife,{x:-.42,z:.12,yaw:R,keys:[[0,'stand'],[T*.12,'stand'],[T*.36,hold],[T*.7,hold],[T*.92,{...hold,bow:.34}]]})
  put(him,{x:.42,z:-.02,yaw:R,pale:true,keys:[[0,'watch'],[T*.45,'watch'],[T*.72,{...P.watch,look:.75,bow:.2}],[T*.9,{...P.watch,look:.75,bow:.3}]]})
 }},
 // He paints the name. It burns before it is finished.
 Blood:{text:'We gave him his name here. We called him…',file:'mem_7',dusk:.4,span:6,tall:3.6,burn:{x:.07,y:.47,s:3.6,early:.55},build({put,shape,T}){
  porch(shape,-2.4,2.6,-.9,2.95);shape(box(.98,1.42,.03),{x:.24,y:1.42,z:-.5,pale:true});for(const y of [.7,2.15])shape(new THREE.CylinderGeometry(.03,.03,1.14,10).rotateZ(PI/2),{x:.24,y,z:-.48});shape(box(.012,.6,.012),{x:.24,y:2.45,z:-.5})
  // What he has of it so far.
  const line=(x,y,w,h,r=0)=>shape(box(w,h,.012),{x:.24+x,y:1.42+y,z:-.46,r:[0,0,r]});line(-.02,.3,.52,.062,.08);line(.02,.27,.068,.62);line(-.15,.06,.062,.38,-.62)
  put(wife,{x:-1.3,y:.3,z:.05,yaw:R,keys:[[0,HOLD],[T*.4,HOLD],[T*.7,{...HOLD,bow:.05}]]});bundle(shape,-1.04,.8,.25)
  const paints={...P.sit,hip:.46,lean:.1,hr:[-.02,.94,.62],er:[-.5,-.8,0]};shape(new THREE.CylinderGeometry(.013,.013,.34,8),{x:.38,y:1.24,z:-.1,r:[0,0,1.2]});shape(new THREE.ConeGeometry(.024,.1,10),{x:.2,y:1.18,z:-.1,r:[0,0,1.9]})
  put(home,{x:1.06,y:.3,z:-.15,yaw:L,pale:true,keys:[[0,{...paints,bow:-.05}],[T*.3,{...paints,bow:-.05}],[T*.6,{...paints,bow:.2}]]})
 }}
}
// The rite is done, and before you get what you came for, the rock takes this. Resolves in the dark; whoever called lifts it.
export async function remember(land,m){
 const p=MEMORIES[m],{hud,film}=land;if(!p||land.keepsAll)return // keepsAll: for tests
 const q={...p,rise:1.3,start:1.2,pale:true,who:'You'},timed=timeScreens([q]);await hud.fade(1);await timed
 const at=startOf(q)+(q.voice||3.2)+(p.burn.early?-p.burn.early:.45);q.burn={...p.burn,at};q.seconds=at+p.burn.s+.45;q.sounds=[...(p.sounds||[]),[at,'paper_burn',{volume:.8}]]
 const was=document.body.classList.contains('scene'),on=film.play([q],{quiet:true});hud.dark(false);await on;hud.dark(true);if(was)document.body.classList.add('scene')
}
