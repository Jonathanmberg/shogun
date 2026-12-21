// The story from the beginning, told by a narrator over painted gold screens. The words are subtitles.
// When the Japanese voice is recorded, set each picture's seconds to the length of its line.
import * as THREE from 'three'
import {poses} from './film.js'
import {sins} from './sins.js'
import {look} from './player.js'
const PI=Math.PI,soldier={robe:'#555',body:'#333',accent:'#777',hat:'#555',rim:'#999',steel:'#ddd',trail:'#fff'}
const lord={...soldier,helmet:true,crest:'#e8c878',cape:'#7b1f28'},folk={...soldier,weapon:'none',unarmed:true,bare:true}
const box=(w,h,d=1)=>new THREE.BoxGeometry(w,h,d)
// A farmhouse from the side: wall, posts and a heavy straw roof.
const house=(shape,x,z,w=3.4,h=1.5)=>{
 shape(box(w,h,1),{x,y:h/2,z});for(let i=0;i<=4;i++)shape(box(.09,h,.1),{x:x-w/2+i*w/4,y:h/2,z:z+.56})
 const k=w/3.4,s=new THREE.Shape();s.moveTo(-w*.68,0);s.quadraticCurveTo(-w*.4,.35*k,-w*.26,1.45*k);s.lineTo(w*.26,1.45*k);s.quadraticCurveTo(w*.4,.35*k,w*.68,0);s.closePath();shape(new THREE.ExtrudeGeometry(s,{depth:1.6,bevelEnabled:false}),{x,y:h,z:z-.8})
 shape(box(w*.6,.12*k,.5),{x,y:h+1.5*k,z:z+.6})
 for(let i=-4;i<=4;i++)shape(box(.03,1.2*k,.04),{x:x+i*w*.085,y:h+.72*k,z:z+.86,r:[0,0,-i*.06]})
}
const banner=(shape,x,z,h=3.4)=>{shape(box(.05,h,.05),{x,y:h/2,z});shape(box(.5,1.5,.03),{x:x+.28,y:h-.8,z,red:true});shape(new THREE.TorusGeometry(.13,.02,6,20),{x:x+.28,y:h-.6,z:z+.06})}
const captain=sin=>({...sins.find(s=>s.sin===sin).look,lite:true})
const hill=(shape,x,w,h,z=-8)=>shape(new THREE.SphereGeometry(1,28,14,0,PI*2,0,PI/2),{x,z,s:[w,h,.6],far:true})
const sword=(shape,x,z,lean,h=1.05)=>{shape(box(.045,h,.03),{x,y:h/2-.1,z,r:[0,0,lean]});const k=h*.72;shape(box(.2,.035,.06),{x:x-Math.sin(lean)*(k-h/2),y:h/2-.1+Math.cos(lean)*(k-h/2),z:z+.01,r:[0,0,lean]})}
export const openingScreens=[
 {text:'The Shogun came with ten thousand swords.',seconds:8,dusk:.2,tall:5.6,span:10,from:-1.2,to:1.2,sun:[.1,.5,.17],build({put,shape}){
  for(let i=0;i<30;i++)shape(box(.03,3.1+.3*Math.sin(i*3),.03),{x:-9.3+i*.46,y:1.5,z:-3,r:[0,0,-.08]})
  for(const x of [-7,-4.4,-1.7])banner(shape,x,-2,3.5)
  put(lord,{x:.5,z:.3,yaw:PI/2,pose:poses.stroll,walk:.62})
  for(let i=0;i<8;i++)put({...soldier,helmet:i%3===0,weapon:i%2?'spear':'katana'},{x:-.9-i*.92,z:i%2?-.5:.1,yaw:PI/2,pose:poses.march[i%3],walk:.62})
 }},
 {text:'Those who stood against him met death.',seconds:8,dusk:.35,tall:4.8,span:8.6,from:.5,to:-.5,sun:[-.35,.42,.13],build({put,shape}){
  hill(shape,-4,4.5,.9,-6);hill(shape,4.5,4,.6,-6);for(const [x,l] of [[-3.5,.16],[-2.2,-.22],[-.9,.1],[.15,-.12],[2.5,.24],[3.7,-.1]])sword(shape,x,-.8,l,1+.2*Math.sin(x*4))
  shape(box(.05,2.6,.05),{x:1.55,y:1.2,z:-1.4,r:[0,0,-.28]});shape(box(.55,1.1,.03),{x:2.15,y:1.75,z:-1.4,r:[0,0,-.28],red:true})
  for(const [x,y] of [[-2.8,PI/2],[-.2,-PI/2],[3.1,PI/2]])put({...soldier,bare:true,weapon:'none',unarmed:true},{x,z:.2,yaw:y,pose:poses.dead})
  put({...soldier,bare:true},{x:1.1,z:.5,yaw:-PI/2,pose:poses.bow})
 }},
 {text:'He took their lands.',seconds:7.5,dusk:.3,tall:5.4,span:9.8,from:.5,to:-.5,fire:.34,build({put,shape}){
  hill(shape,3.6,5.5,1.7,-9);house(shape,3.9,-3,3,1.25);house(shape,1.5,-5,1.5,.6);for(const x of [.5,2.3,4.6])banner(shape,x,-1.6,3.5)
  put(lord,{x:1.5,z:.2,yaw:-PI/2});put({...soldier,weapon:'spear'},{x:2.7,z:-.1,yaw:-PI/2});put({...soldier,helmet:true},{x:3.6,z:.1,yaw:-PI/2})
  for(const [x,size,k] of [[-.6,1,0],[-1.5,.66,1],[-2.2,.95,2],[-3.3,.9,0]])put({...folk,size},{x,z:.2*k,yaw:-PI/2,pose:poses.march[k],walk:-.32})
 }},
 // All the swords come down together, and the picture is gone before they land.
 {text:'He killed their strongest sons.',seconds:8.5,black:1.6,dusk:.45,tall:4.9,span:8.8,from:-.2,to:.2,sun:[0,.5,.25],build({put,shape}){
  shape(box(8.2,.3,2),{y:.15,z:-.2})
  for(let i=0;i<4;i++){put({...soldier,bare:true,weapon:'none',unarmed:true},{x:-3.55+i*2,y:.3,z:.1,yaw:-PI/2,pose:poses.bow});put({...soldier,helmet:i===1},{x:-2.5+i*2,y:.3,z:-.1,yaw:-PI/2,drawn:true,raised:1})}
 },each(age,dt,cast){if(age<=6.5)return;for(let i=1;i<cast.length;i+=2){const e=cast[i];if(!e.swung){e.swung=true;e.raised=0;e.play(poses.strike)}e.tick(dt)}}},
 {text:'So that no one could stand against him for a thousand years.',seconds:9.5,dusk:.55,tall:5,span:9,from:-.8,to:.8,sun:[.1,.36,.2],build({put,shape}){
  for(let row=0;row<3;row++)for(let i=0;i<15;i++){const h=[1,.78,.58][row],x=-6+i*.86+row*.4,z=-1-row*1.6;if(row===0&&Math.abs(x+.3)<.75)continue;shape(box(.2*h,h*(1+.16*Math.sin(i*5+row)),.1),{x,y:h/2+row*.42,z,far:row>0,r:[0,0,.09*Math.sin(i*3+row)]})}
  shape(box(20,.42,.5),{y:.21,z:-2.6,far:true});shape(box(20,.84,.5),{y:.42,z:-4.4,far:true})
  put({...folk,size:.95},{x:-.5,z:.3,yaw:PI/2,pose:poses.bow});put({...folk,size:.9},{x:3,z:.3,yaw:-PI/2,pose:poses.kneel});put({...folk,size:.6},{x:-3.4,z:.3,yaw:PI/2})
 }},
 {text:'The ones left alive learned to kneel.',seconds:8.5,dusk:.25,tall:6,from:-.25,to:.25,sun:[0,.56,.205],build({put,shape}){
  for(let i=0;i<4;i++)shape(box(3.2+(3-i)*.9,.22,2-i*.2),{y:.11+i*.22,z:-1+i*.02})
  put(lord,{y:.88,z:-1});for(const s of [-1,1]){banner(shape,s*2.9-.25,-2,3.6)
   for(let i=0;i<3;i++)put({...folk,size:[1,.95,.7][i]},{x:s*(3.2+i*.95),z:i*.1,yaw:-s*1.35,pose:i%2?poses.kneel:poses.bow})}
 }},
 {text:'Seven commanders carry out his will.',seconds:9.5,dusk:.25,tall:5.4,span:11,from:-.2,to:.2,build({put}){
  const stand=[[-4.35,1.1],[-2.95,.9],[-1.5,.75],[0,0],[1.5,-.75],[2.95,-.9],[4.35,-1.1]],who=['Gluttony','Sloth','Greed','Pride','Wrath','Lust','Envy']
  who.forEach((n,i)=>put({...captain(n)},{x:stand[i][0],z:i===3?.6:-.2*Math.abs(i-3),yaw:stand[i][1],drawn:i!==3,raised:[0,0,1,0,1,0,0][i]}))
 }},
 {text:'Every year they come back for the strongest boys.',seconds:9,dusk:.35,tall:5.2,span:9.4,from:-.4,to:.4,build({put,shape}){
  house(shape,-4.1,-3,2.8,1.2);
  banner(shape,3.3,-1.4,3.2);put({...soldier,weapon:'spear'},{x:4.3,z:-.2,yaw:-PI/2});put({...folk,size:.78},{x:3.6,z:.2,yaw:PI/2,pose:poses.bow});put(captain('Greed'),{x:2.35,z:.2,yaw:-PI/2})
  put({...folk,size:.95},{x:-2.7,z:.2,yaw:PI/2,pose:poses.kneel});put({...folk,size:.95},{x:-3.5,yaw:PI/2,pose:poses.bow})
  put({...folk,size:.72},{x:-.6,z:.25,yaw:PI/2,pose:poses.stroll,walk:.2});put(soldier,{x:-1.35,z:-.1,yaw:PI/2,pose:poses.march[0],walk:.2});put({...soldier,weapon:'spear'},{x:.35,z:-.2,yaw:PI/2,pose:poses.march[1],walk:.2})
 }},
 {text:'A village that hides its sons is burned.',seconds:8.5,dusk:.3,tall:6.2,span:10,from:.3,to:-.3,fire:.5,build({put,shape}){
  house(shape,-4.9,-3,3,1.25);house(shape,5.2,-3,3,1.25);house(shape,2.15,-5,1.5,.6);house(shape,-2.5,-5,1.4,.55)
  put(folk,{x:-.35,z:.2,yaw:PI/2,pose:poses.kneel});put({...folk,size:.95},{x:-1.2,z:-.1,yaw:PI/2,pose:poses.kneel});put({...folk,size:.64},{x:-1.85,z:.1,yaw:PI/2,pose:poses.kneel})
  put(soldier,{x:1.1,z:.3,yaw:-PI/2,drawn:true,raised:1});put({...soldier,helmet:true},{x:2.7,z:-.2,yaw:-1.35,drawn:true});put({...soldier,weapon:'spear'},{x:3.75,z:0,yaw:-1.3,drawn:true})
  put(folk,{x:-3.9,z:0,yaw:-PI/2,pose:poses.run,walk:-.45});put({...folk,size:.95},{x:-3.0,z:.2,yaw:-PI/2,pose:poses.run,walk:-.4})
  banner(shape,4.6,-1,3.2)
 }},
 {text:'He rules them all with an iron fist.',seconds:8.5,dusk:.25,tall:3.3,span:5.2,from:0,to:0,sun:[0,.55,.3],build({put,shape}){
  put(lord,{z:-2.2});for(const [x,w,z] of [[-2.15,.95,0],[-1.25,.7,-.6],[1.2,.75,-.5],[2.1,1,0],[-.55,.5,.2],[.55,.48,.2]])house(shape,x,z,w,w*.4)
  for(const x of [-1.62,-.95,-.2,.15,.95,1.6])put({...folk,size:.2},{x,z:1.1,yaw:x<0?PI/2:-PI/2,pose:poses.bow})
 }},
 {text:'And no one has dared to stand against him since.',seconds:9,dusk:.35,tall:4.8,span:9.6,from:-.9,to:.9,build({put,shape}){
  for(let i=0;i<9;i++)put({...folk,size:[1,.95,.7,1,.9][i%5]},{x:-4.4+i*1.1,z:.35+.1*(i%2),yaw:i%2?.9:PI/2,pose:i%3?poses.bow:poses.kneel})
  shape(box(16,.85,1.2),{y:.425,z:-1.2});put(captain('Pride'),{x:-.9,y:.85,z:-.8,yaw:PI/2,pose:poses.stroll,walk:.45});for(let i=0;i<3;i++)put({...soldier,weapon:'spear',helmet:i===0},{x:-2.2-i*1.1,y:.85,z:-.9,yaw:PI/2,pose:poses.march[i],walk:.45})
 }},
 // One of them is the man you are about to play.
 {text:'Tonight, his soldiers march on Hinata.',seconds:8.5,dusk:.45,pale:true,tall:4.6,span:8.6,from:-1,to:1,sun:[.5,.68,.085],build({put,shape}){
  hill(shape,-5,4.5,1.2);hill(shape,4.6,5,1.7,-9);house(shape,4.9,-5,1.2,.5);house(shape,3.8,-6,.9,.4)
  for(let i=0;i<7;i++)put({...soldier,weapon:i%2?'spear':'katana',...(i===0?{helmet:true,crest:'#e8c878'}:{}),...(i===3?{...look,lite:true}:{})},{x:1.9-i*1.05,z:i===3?.5:i%2?-.3:.2,yaw:PI/2,pose:poses.march[i%3],walk:.55,pale:i===3})
 }}
]
