// The story from the beginning, told by a narrator over painted gold screens. The words are subtitles.
// One film, start to end (Jonathan, 2026-12-22): no walking about in the middle of it. Each picture holds its line and a breath, and smoke
// or ink takes it to the next (via). A chapter ends in black. Where a blade comes down it is black at once, and the blade is heard in the black.
// The frame never moves. Only the people in it do.
import * as THREE from 'three'
import {sins} from './sins.js'
import {look} from './player.js'
import {startOf} from './film.js'
import {P} from './puppet.js'
const PI=Math.PI,L=-PI/2,R=PI/2,soldier={robe:'#555',body:'#333',accent:'#777',hat:'#555',rim:'#999',steel:'#ddd',trail:'#fff'}
const lord={...soldier,helmet:true,crest:'#e8c878',cape:'#7b1f28',size:1.15},folk={...soldier,weapon:'none',unarmed:true,bare:true}
export {folk,him,house,hill,banner,soldier}
const pike={...soldier,weapon:'spear'},captain=sin=>({...sins.find(s=>s.sin===sin).look,lite:true}),him={...look,weapon:'katana',lite:true}
const box=(w,h,d=1)=>new THREE.BoxGeometry(w,h,d)
// A farmhouse from the side: wall, posts and a heavy straw roof. Far ones are only a shape, so nobody gets lost in front of them.
const house=(shape,x,z,w=3.4,h=1.5,kind)=>{const red=kind==='red',far=!!kind&&!red
 shape(box(w,h,1),{x,y:h/2,z,far,red});if(!far)for(let i=0;i<=4;i++)shape(box(.09,h,.1),{x:x-w/2+i*w/4,y:h/2,z:z+.56,red})
 const k=w/3.4,s=new THREE.Shape();s.moveTo(-w*.68,0);s.quadraticCurveTo(-w*.4,.35*k,-w*.26,1.3*k);s.lineTo(w*.26,1.3*k);s.quadraticCurveTo(w*.4,.35*k,w*.68,0);s.closePath();shape(new THREE.ExtrudeGeometry(s,{depth:1.6,bevelEnabled:false}),{x,y:h,z:z-.8,far,red})
 shape(box(w*.6,.12*k,.5),{x,y:h+1.35*k,z:z+.6,far,red})
}
// A standing banner: the cloth hangs from a crossbar, tied to its pole.
const banner=(shape,x,z,h=2.9,lean=0)=>{const at=(a,b,d=0)=>({x:x+a*Math.cos(lean)-b*Math.sin(lean),y:b*Math.cos(lean)+a*Math.sin(lean),z:z+d,r:[0,0,lean]})
 shape(box(.05,h,.05),at(0,h/2));shape(box(.56,.04,.05),at(.26,h-.06));shape(box(.5,1.35,.03),{...at(.29,h-.76),red:true});shape(new THREE.TorusGeometry(.13,.022,6,24),at(.29,h-.5,.05))}
const hill=(shape,x,w,h,z=-8)=>shape(new THREE.SphereGeometry(1,36,14,0,PI*2,0,PI/2),{x,z,s:[w,h,.6],far:true})
// A katana standing in the earth: a curved blade, a small round guard and a long handle.
const BLADE=(()=>{const s=new THREE.Shape();s.moveTo(-.022,0);s.quadraticCurveTo(.045,.36,-.014,.72);s.lineTo(.016,.72);s.quadraticCurveTo(.08,.36,.022,0);s.closePath();return s})()
export const sword=(shape,x,z,lean,k=1)=>{const at=(a,b,d=0)=>({x:x+(a*Math.cos(lean)-b*Math.sin(lean))*k,y:(b*Math.cos(lean)+a*Math.sin(lean))*k-.06,z:z+d,r:[0,0,lean],s:[k,k,k]})
 shape(new THREE.ExtrudeGeometry(BLADE,{depth:.02,bevelEnabled:false}),at(0,0));shape(box(.115,.026,.09),at(0,.735));shape(box(.042,.27,.04),at(-.008,.88))}
// A grave: two steps and a narrow stone.
export const grave=(shape,x,z,h,far)=>{shape(box(.52*h,.13*h,.4),{x,y:.065*h,z,far});shape(box(.36*h,.13*h,.3),{x,y:.195*h,z,far});shape(box(.25*h,.52*h,.18),{x,y:.52*h,z,far});shape(new THREE.ConeGeometry(.177*h,.045*h,4),{x,y:.8*h,z,r:[0,PI/4,0],far})}
// A wanted notice: his hat and shoulders in black on red paper, and three lines of writing.
const notice=(shape,x,z)=>{shape(box(.07,1.35,.07),{x,y:.67,z});shape(box(.84,1.12,.04),{x,y:1.72,z:z+.05,red:true});const h=new THREE.Shape();h.moveTo(-.27,0);h.lineTo(0,.17);h.lineTo(.27,0);h.closePath();shape(new THREE.ShapeGeometry(h),{x,y:1.95,z:z+.1})
 shape(box(.15,.14,.01),{x,y:1.89,z:z+.1});shape(box(.4,.17,.01),{x,y:1.74,z:z+.1});for(const [i,w] of [[0,.56],[1,.56],[2,.36]])shape(box(w,.035,.01),{x:x-(.56-w)/2,y:1.52-i*.1,z:z+.1})}
const steps=(shape,n=4,w=3)=>{for(let i=0;i<n;i++)shape(box(w+(n-1-i)*.8,.2,2),{y:.1+i*.2,z:-1.4-i*.02})}
const row=(n,f)=>{for(let i=0;i<n;i++)f(i)}
// Each picture lasts as long as its narration: the voice starts at START, plays to the end, then a breath.
// The lengths are read from the files before the first picture, so everyone moves in exactly that time.
export const BREATH=.8
export const timeScreens=(list,first=1)=>Promise.all(list.map((p,i)=>new Promise(r=>{const a=new Audio();let over=false;const end=()=>{if(!over){over=true;r()}}
 a.preload='auto';a.onloadedmetadata=()=>{if(a.duration>0){p.voice=a.duration;p.breath=p.breath??BREATH;p.seconds=startOf(p)+a.duration+p.breath}if(a.readyState>=4)end()};a.oncanplaythrough=end;a.onerror=end;setTimeout(end,3000)
 a.src='voices/'+(p.file||'intro_'+String(i+first).padStart(2,'0'))+'.mp3'})))
// The blade in the black: the swing, then what it does. One for each man who strikes.
const steel=(...at)=>at.flatMap(t=>[[t,'swing_heavy',{volume:.9}],[t+.1,'cut_deep',{volume:1}]]).sort((a,b)=>a[0]-b[0])
export const openingScreens=[
 // The column never ends: it is still coming when the picture goes.
 {text:'The Shogun came with ten thousand swords.',file:'intro_01',rise:1.4,dusk:.2,span:10,tall:5.2,sun:[.42,.47,.19],build({put}){
  put(lord,{x:-.6,z:.5,yaw:R,walk:.95});row(10,i=>put({...pike,helmet:i%3===0},{x:-1.9-i*.95,z:i%2?-.4:.1,yaw:R,walk:.95,step:i%2*.5}))
 }},
 // The last man standing goes down on his sword.
 {text:'Those who stood against him met death.',file:'intro_02',via:'smoke',dusk:.35,span:9.4,tall:4.8,sun:[-0.47,.42,.13],build({put,shape,T}){
  hill(shape,-4,4.5,.9,-6);hill(shape,4.5,4,.6,-6);for(const [x,l,k] of [[-4,.14,1],[-2.55,-.2,1.1],[-1.3,.1,.95],[2.25,-.16,1.05],[3.1,.2,1],[4.2,-.08,1.1]])sword(shape,x,-.8,l,k)
  banner(shape,1.25,-1.2,2.7,-.16);for(const [x,y] of [[-3.1,R],[-1.1,L],[3.2,R]])put(folk,{x,z:.2,yaw:y,lying:true})
  put({...soldier,bare:true},{x:.35,z:.5,yaw:L,drawn:true,keys:[[0,'prop'],[T*.35,'prop'],[T*.85,'propBow']]})
 }},
 // The swords go up, and start down. The picture is gone before they land.
 {text:'He killed their strongest sons.',file:'intro_04',via:'ink',hit:true,breath:1.7,sounds:steel(.02,.2,.42),dusk:.45,span:9.6,tall:5,sun:[0,.46,.22],build({put,H}){
  row(3,i=>{const x=-2.95+i*2.95;put({...folk,bare:true},{x:x-.55,z:.15,yaw:L,keys:[[0,'tied'],[H*.3,'tied'],[H*.7,'tiedBow']]})
   put({...soldier,helmet:i===1},{x:x+.72,z:-.15,yaw:L,drawn:true,keys:[[0,'front'],[.25,'front'],[H*.55,'high'],[H-.17,'high'],[H+.05,'fall']]})})
 }},
 {text:'So that no one could stand against him for a thousand years.',file:'intro_05',rise:.8,dusk:.55,span:9.4,tall:5,sun:[0.09,.44,.17],build({put,shape,T}){
  hill(shape,-3,7,1.1,-7);hill(shape,5,6,.8,-7);row(9,i=>grave(shape,-5+i*1.25,-3,.78+.1*Math.sin(i*4),true));for(const [x,h] of [[-4.2,1.25],[-2.9,1.45],[1.25,1.5],[2.5,1.3],[3.8,1.45]])grave(shape,x,-.6,h)
  put({...folk,size:.95},{x:.05,z:.3,yaw:R,keys:[[0,'sit'],[T*.2,'sit'],[T*.7,'bow']]});put({...folk,size:.6},{x:-1.15,z:.35,yaw:R,keys:[[0,'stand'],[T*.45,'stand'],[T*.8,'grieve']]})
 }},
 // The seven, each going into his own guard. Masanori in the middle, facing out.
 {text:'Seven commanders carry out his will.',file:'intro_07',via:'smoke',sounds:[[.5,'sword_draw',{volume:.7}],[.9,'sword_draw',{volume:.5}]],dusk:.25,span:14.6,tall:6.6,sun:[0,.47,.21],build({put}){
  const row=[['Gluttony',-5.85,R,'deep'],['Greed',-4.35,L,'high'],['Sloth',-2.75,L,'up'],['Pride',0,0,'aside'],['Wrath',1.75,R,'front'],['Lust',3.9,R,'ear'],['Envy',5.7,R,'iai']]
  for(const [n,x,yaw,p] of row){const t=.15+Math.abs(x)*.12;put(captain(n),{x,yaw,drawn:p!=='iai',keys:p==='aside'?[[0,'broad'],[.3,'broad'],[1.3,p]]:[[0,p==='iai'?'watch':'low'],[t,p==='iai'?'watch':'low'],[t+1.1,p]]})}
 }},
 // The boys on their knees in a row, a man behind each one, and a blade that chooses.
 {text:'Every year they come back for the strongest boys.',file:'intro_08',via:'ink',dusk:.35,span:10.6,tall:5.6,sun:[-.12,.52,.12],build({put,shape,T}){
  house(shape,-4.4,-6,2.6,1,true);house(shape,4.2,-6,2.2,.9,true);banner(shape,-4.5,-1.8,3.1);banner(shape,4,-1.8,3.1)
  put(captain('Greed'),{x:-2.7,z:.1,yaw:R,drawn:true,keys:[[0,'low'],[T*.12,'low'],[T*.45,'choose']]})
  row(4,i=>{const x=-.55+i*1.35;put({...folk,size:.72},{x,z:.4,yaw:L,keys:[[0,'sit'],[T*.2+i*.3,'sit'],[T*.45+i*.3,'sad']]});put({...soldier,helmet:i%2===0},{x:x+.62,z:-.35,yaw:L,pose:'watch'})})
 }},
 // A mother holds the boy she hid. They stand and watch it burn.
 {text:'A village that hides its sons is burned.',file:'intro_09',via:'smoke',dusk:.3,span:11,tall:5.8,fire:.5,build({put,shape,T}){
  house(shape,-3.1,-3,2.5,1.05,'red');house(shape,.5,-4,2,.85,'red');house(shape,3.9,-3,2.6,1.1,'red')
  put(folk,{x:3.6,z:.2,yaw:L,lying:true});put({...folk,size:.95},{x:.85,z:.2,yaw:L,keys:[[0,'hug'],[T*.4,'hug'],[T*.8,{...P.hug,lean:.4,bow:.55}]]});put({...folk,size:.62},{x:.33,z:.38,yaw:R,pose:'sad'})
  put({...soldier,helmet:true},{x:-1.9,z:.2,yaw:R,drawn:true,keys:[[0,'low'],[T*.2,'low'],[T*.55,'point']]});put(pike,{x:-3.2,z:0,yaw:R,pose:'spear2'});put({...pike,helmet:true},{x:-4.3,z:-.2,yaw:R,pose:'spear2'})
 }},
 // Whoever he comes to goes down.
 {text:'And no one has dared to stand against him since.',file:'intro_11',via:'smoke',dusk:.35,span:11,tall:5.6,sun:[0.32,.48,.14],build({put,shape,T}){
  hill(shape,3,7,1,-8);house(shape,4.3,-6,2,.8,true);put(captain('Pride'),{x:-3.8,z:-.2,yaw:R,walk:.8});row(3,i=>put({...pike,helmet:i===0},{x:-5.4-i*1.05,z:i%2?-.3:0,yaw:R,walk:.8,step:i%2*.5}))
  row(3,i=>put({...folk,size:[1,.68,.95][i]},{x:2+i*1.4,z:.35,yaw:L,keys:[[0,'sit'],[.3+i*.8,'sit'],[1.45+i*.8,'bow']]}))
 }},
 // One of them is the man you are about to play. Then black.
 {text:'Tonight, his soldiers march on Hinata.',file:'intro_12',via:'ink',set:.12,dusk:.45,pale:true,span:10,tall:5.2,sun:[0.5,.6,.08],build({put,shape}){
  hill(shape,-5,4.5,1.1);hill(shape,4.6,5,1.4,-9);house(shape,4.2,-6,1.3,.5,true);house(shape,3,-7,.9,.4,true)
  row(9,i=>{const me=i===3;put(me?him:{...(i%2?soldier:pike),helmet:i===0},{x:-.4-i*1.05,z:me?.5:i%2?-.3:.1,yaw:R,walk:.95,step:i%2*.5,pale:me})})
 }},
 // ---- Who he is. It comes up slowly out of the black: the seven on the march, and one pale man among them.
 {text:'He was one of them once.',file:'fam_1',hold:1.5,rise:1.6,dusk:.35,pale:true,span:13,tall:6.2,sun:[0.22,.5,.14],build({put,shape}){
  hill(shape,-5,6,1);hill(shape,5,6,1.4,-9);['Pride','Greed','Wrath',null,'Envy','Gluttony','Sloth','Lust'].forEach((n,i)=>put(n?captain(n):him,{x:2.6-i*1.5,z:n?i%2?-.3:.1:.6,yaw:R,walk:.95,step:i%2*.5,pale:!n}))
 }},
 {text:'When the Shogun said kill, he killed.',file:'fam_2',via:'ink',hit:true,breath:1.5,sounds:steel(.02),dusk:.5,pale:true,span:10,tall:5.2,sun:[-0.07,.46,.2],build({put,H}){
  put(folk,{x:-3.3,z:.2,yaw:R,lying:true});put(folk,{x:-1.1,z:.3,yaw:L,keys:[[0,'tied'],[H*.35,'tied'],[H*.7,'tiedBow']]})
  put(him,{x:.2,z:0,yaw:L,drawn:true,pale:true,keys:[[0,'front'],[.3,'front'],[H*.6,'high'],[H-.17,'high'],[H+.05,'fall']]});put(captain('Pride'),{x:3.1,z:-.2,yaw:L,pose:'watch'})
 }},
 // The same column, at his own door.
 {text:'Then they came for his son.',file:'fam_3',rise:.8,dusk:.4,pale:true,span:12.4,tall:6,build({put,shape,T}){
  house(shape,-4.4,-4,3,1.3,true);put({...folk,size:.95},{x:-4.3,z:.2,yaw:R,pose:'hug'});put({...folk,size:.62},{x:-3.78,z:.38,yaw:L,pose:'sad'})
  put(him,{x:-1.5,z:.5,yaw:L,pale:true,pose:'watch'});['Pride','Wrath','Greed'].forEach((n,i)=>put(captain(n),{x:2.2+i*1.6,z:i%2?-.35:-.1,yaw:L,walk:.45,pose:'march',step:i*.3}))
 }},
 // The order. His sword is over his own son. It comes down slowly, and to his side.
 {text:'They told him to kill his own wife and son.',file:'fam_7',via:'ink',breath:2.6,dusk:.5,pale:true,span:9.4,tall:4.9,sun:[-.13,.45,.17],build({put,shape,T}){
  house(shape,-4,-5,2.6,1.1,true);put({...folk,size:.95},{x:-2.75,z:.1,yaw:L,keys:[[0,'sit'],[.8,'sit'],[T*.6,'sad']]});put({...folk,size:.62},{x:-1.6,z:.35,yaw:L,keys:[[0,'sit'],[1.2,'sit'],[T*.7,'sad']]})
  put(him,{x:-.55,z:0,yaw:L,drawn:true,pale:true,keys:[[0,'high'],[T*.42,'high'],[T-1,'spent']]});put(captain('Pride'),{x:2.5,z:-.2,yaw:L,keys:[[0,'watch'],[.2,'watch'],[1.8,'order']]})
 }},
 // He turns round. Now he stands between them and his own house.
 {text:'I refuse.',who:'You',file:'open_refuse',via:'ink',breath:1.5,sounds:[[.15,'sword_draw',{volume:.5}]],dusk:.5,pale:true,span:9.4,tall:4.9,sun:[-.02,.47,.2],build({put,shape,T}){
  house(shape,-4,-5,2.6,1.1,true);put({...folk,size:.95},{x:-2.75,z:.1,yaw:R,pose:'hug'});put({...folk,size:.62},{x:-2.22,z:.35,yaw:L,pose:'sad'})
  put(him,{x:-.3,z:.2,yaw:R,drawn:true,pale:true,keys:[[0,'low'],[.25,'low'],[1.2,'front']]});put(captain('Pride'),{x:2.25,z:-.2,yaw:L,pose:'watch'});put(captain('Wrath'),{x:3.75,z:-.5,yaw:L,pose:'watch'})
 }},
 // His answer. Masanori lifts his blade at him, and behind him the others lift theirs.
 {text:'A traitor dies. And so does his family.',file:'fam_8',via:'ink',breath:1,sounds:[[.4,'sword_draw',{volume:.8}],[2.6,'sword_draw',{volume:.45}]],dusk:.6,pale:true,span:11.6,tall:5.9,sun:[.05,.46,.22],build({put,T}){
  put(him,{x:-3.7,z:.3,yaw:R,drawn:true,pale:true,pose:'front'});put(captain('Pride'),{x:.3,z:.2,yaw:L,drawn:true,keys:[[0,'low'],[.3,'low'],[T*.45,'point']]})
  ;[['Wrath',2.35,'ear'],['Greed',4.2,'high']].forEach(([n,x,p],i)=>put(captain(n),{x,z:-.3-i*.2,yaw:L,drawn:true,keys:[[0,'low'],[T*(.3+i*.18),'low'],[T*(.68+i*.2),p]]}))
 }},
 // He is on the ground and has to see it. Black before they land.
 {text:'They killed his wife and his boy in front of him.',file:'fam_4',via:'smoke',hit:true,breath:2.3,sounds:steel(.02,.5),dusk:.7,pale:true,span:12.2,tall:6.2,sun:[-.16,.44,.18],build({put,H}){
  for(const [x,s,z] of [[-3.45,.95,.15],[-.95,.62,.3]])put({...folk,size:s},{x,z,yaw:R,keys:[[0,'tied'],[H*.35,'tied'],[H*.7,'tiedBow']]})
  ;[['Greed',-4.65],['Wrath',-2]].forEach(([n,x])=>put(captain(n),{x,z:-.25,yaw:R,drawn:true,keys:[[0,'front'],[.3,'front'],[H*.6,'high'],[H-.17,'high'],[H+.05,'fall']]}))
  put(him,{x:1.9,z:.4,yaw:L,pale:true,keys:[[0,'sit'],[H*.3,'sit'],[H*.75,'broken']]});put(captain('Pride'),{x:4.1,z:-.2,yaw:L,pose:'watch'})
 }},
 // They walk away. Masanori is the last to turn from him.
 {text:'Because he was one of them, they let him go.',file:'fam_9',rise:1.4,breath:1.2,dusk:.65,pale:true,span:12.4,tall:5.8,sun:[.3,.5,.16],build({put,shape,T}){
  hill(shape,4,7,1);put({...folk,size:.95},{x:-4.8,z:.1,yaw:R,lying:true});put({...folk,size:.62},{x:-3,z:.35,yaw:R,lying:true})
  put(him,{x:-1.7,z:.4,yaw:L,pale:true,pose:'broken'});put(captain('Pride'),{x:.55,z:-.2,yaw:L,pose:'watch'})
  ;['Lust','Sloth','Greed'].forEach((n,i)=>put(captain(n),{x:2.3+i*1.5,z:-.4+i%2*.2,yaw:R,walk:.6,step:i*.3}))
 }},
 // His face on every post, and they go out both ways from it.
 {text:'From that night, every one of them hunts the last Sanada.',file:'intro_16',via:'smoke',rise:.8,dusk:.5,span:12.6,tall:6,sun:[0,.5,.17],build({put,shape}){
  notice(shape,-1.65,-1.2);notice(shape,1.65,-1.2);hill(shape,-5,6,.9);hill(shape,5,6,1.1,-9);const out=[['Greed',-4.15,-1],['Wrath',-2.7,-1],['Lust',-5.6,-1],['Envy',4.15,1],['Sloth',2.7,1],['Gluttony',5.6,1]]
  out.forEach(([n,x,d],i)=>put(captain(n),{x,z:.2+(i%3)*.1,yaw:d*R,walk:.5,step:i*.17}));put(captain('Pride'),{z:-.6,pose:'broad'})
 }},
 // Seven swords in the ground, one for each of them, and him.
 {text:'And he hunts them. All seven. Then the Shogun.',file:'fam_6',via:'ink',breath:1.2,set:.9,dusk:.5,pale:true,span:8.6,tall:4.4,sun:[0,.46,.23],build({put,shape,T}){
  hill(shape,-4,5,.8);hill(shape,4,5,1,-9);[-3.7,-2.7,-1.7,1.9,2.6,3.3,4].forEach((x,i)=>sword(shape,x,-.7,.13*Math.sin(i*3+1),1.2+.1*(i%2)))
  put(him,{x:-.2,z:.4,yaw:R,drawn:true,pale:true,keys:[[0,'low'],[T*.12,'low'],[T*.32,'front'],[T*.62,'front'],[T*.8,'point']]})
 }}
]
