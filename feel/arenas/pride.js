// PRIDE: Masanori, the First Sword. "Moon-Viewing Shrine" (plan/arenas.md §7, plan/arena-pride.png, ref8).
// A ruined mountain shrine for moon-viewing on Tsukimi Islands. Stone flags, a still black pond that holds the lanterns
// and the red moon, wide steps up to a terrace with a dark vermilion torii, crest banners, broken pillars, red maples.
// You land at (0,+24) and walk north up the stepping stones. He waits at the near end of the causeway, facing you.
import * as THREE from 'three'
import {sky} from '../sky.js'
const PI=Math.PI,TORII='#8f1f27',BANNER='#a51f29'
export function build(c,k){
 const st=k.state,present=st!=='closed',fallen=st==='fallen',land=c.land,b=c.b
 // ---- fight floor: weathered flags, grass in the joints, fallen maple leaves (flat, allowed in the ring) ----
 k.at(0,0).flags(20,20)
 k.at(0,0).leafLitter(11,240);k.at(-11,6).leafLitter(5,90);k.at(9,-6).leafLitter(4,50)
 // A worn edge of upright stones round the floor where it meets the grass, broken where the paths come in.
 for(let i=0;i<64;i++){const q=i/64*PI*2,x=Math.cos(q),z=Math.sin(q),e=Math.max(Math.abs(x),Math.abs(z)),px=x/e*10.35,pz=z/e*10.35;if(Math.abs(px)<1.8&&pz>0||Math.abs(px)<2.2&&pz<0)continue;k.at(px,pz,Math.abs(px)>Math.abs(pz)?PI/2:0).box(0,-.1,0,.9,.18,.16,'#77746c')}
 // ---- the approach: stepping stones from the landing, lanterns, rocks, a fallen banner ----
 for(let i=0;i<13;i++){const z=24.6-i*1.12;for(const s of [-1,1])k.at(s*.62+.12*Math.sin(i*2.3),z,.2*Math.sin(i*1.7+s)).box(0,-.12,0,1.05+.15*Math.sin(i*3+s),.18,.92,i%3?'#7a776f':'#6c6a64')}
 k.at(-3,26.4,.35).boat(4.5);k.at(-1.2,27.6).box(0,0,0,.18,.9,.18,'#4a3a2f');k.at(-1.6,27.2,.4).box(0,-.05,0,1.6,.04,.06,'#a89468')
 k.at(-5,14).toro(present);k.at(5,17).toro(present&&!fallen)
 k.at(-9,14).crag(1.3,3,{color:'#545a55'});k.at(-8.2,15.2).crag(.7,5);k.at(10,14.5).crag(1.3,8,{color:'#545a55'});k.at(11.2,13.7).crag(.8,2)
 for(const [x,z] of [[-9,14],[10,14.5]])for(let i=0;i<7;i++)k.at(x+Math.cos(i)*1.4,z+Math.sin(i*1.3)*1.3).box(0,0,0,.35,.04,.25,'#55683f',[0,i,0])
 // The banner pole that fell long ago: its foot at the east rocks, its head on the mossy rock by the path.
 k.at(16.5,7,Math.atan2(-7.5,-5.5)).nobori(7,'#6e1f22',{fallen:true,lift:1.3,crest:true})
 // ---- the black pond, two lobes either side of a stone causeway ----
 const lobes=[-7.3,7.3]
 for(const x of lobes){const s=Math.sign(x),g=[[-s*3.3*.95,-2.1,'#ffb066',2.3]];if(present&&!(fallen&&s>0))g.push([s*3.2,-.9,'#ff9a50',2])
  k.at(x,-13.6).pond(11,5.4,{lobes:3,glints:g})}
 // The moon lies on the pond (sky.js lays the strokes): tell it where the water is.
 {const y=land.map.height(k.X-7.3,k.Z-13.6)+.07,inside=(x,z)=>lobes.some(lx=>{const u=(x-k.X-lx)/5.2,v=(z-k.Z+13.6)/2.4;return Math.abs(u)**2.6+Math.abs(v)**2.6<1});sky.pond={y,inside}}
 c.onLeave=(f=>()=>{f?.();if(sky.pond?.inside)sky.pond=null})(c.onLeave)
 // Causeway: big dressed slabs, edged, a deck a hand above the ground.
 for(let i=0;i<6;i++)k.at(0,-11.4-i*.95,0,0).box(0,-.2,0,3.1,.3,.9,i%2?'#827f77':'#77746c')
 for(const s of [-1,1])for(let i=0;i<6;i++)k.at(s*1.65,-11.4-i*.95,0,0).box(0,-.2,0,.22,.4,.92,'#66645e')
 k.at(0,-13.4,0,0).deck(0,0,1.55,2.9,.1)
 // ---- the steps and the shrine terrace (+1.6) ----
 k.at(0,-15.56,0,0).stair(4.2,8,.2,.43,'#7d7a72')
 k.at(0,-23.5,0,0).terrace(24,9,1.6,{top:'moss',gaps:[['s',0,4.4]]})
 k.at(0,-22.5,0,1.6).toriiGrand(5.2,5.4,{color:TORII})
 for(const s of [-1,1]){
  if(fallen&&s>0)k.at(7.5,-21.5,PI+Math.atan2(-2,6.5),1.6).nobori(7,BANNER,{fallen:true,lift:.25})
  else k.at(s*7.5,-21.5,s>0?PI:0,1.6).nobori(7,BANNER,{furled:!present})
  k.at(s*4,-20.6,0,1.6).toro(true,{tall:1.15})
 }
 for(const s of [-1,1])k.at(s*11,-11.2).toro(present&&!(fallen&&s>0))
 // The hall that stood here: a plinth, four stumps of its pillars, beams and roof tiles where they fell.
 k.at(0,-26.2,0,1.6).box(0,0,0,10,.5,3,'#6c6a63').box(0,.5,0,9.4,.06,2.6,'#7b7870')
 for(const [x,h] of [[-4.2,1.4],[-1.4,.7],[1.4,2.1],[4.2,1.1]])k.at(x,-25.2,0,2.16).post(0,0,h,.22,'#4a3b33').box(0,h,0,.4,.08,.4,'#3a302b',[.2,.4,.1])
 k.at(-2.2,-26.6,.3,2.16).box(0,0,0,4.2,.22,.22,'#3f332d',[0,0,.18]);k.at(2.6,-26.4,-.5,2.16).box(0,0,0,3.4,.2,.2,'#3f332d',[0,0,-.12])
 for(let i=0;i<18;i++)k.at(-4+i*.48,-26.8+.6*Math.sin(i*2.7),i,2.16).box(0,0,0,.34,.06,.26,i%3?'#4c565a':'#5a6366',[.2*Math.sin(i),0,.15*Math.cos(i*3)])
 k.at(0,-27.2,0,2.16).box(0,0,0,1.6,1.1,.5,'#5b4a3c').box(0,1.1,0,1.8,.12,.6,'#4c3e33')
 // Before the torii: what he left on the top step while you were away.
 if(st==='closed'){
  k.at(-.5,-19.15,0,1.6).add(new THREE.CylinderGeometry(.06,.045,.06,10),'#d8d2c2',0,.03,0).add(new THREE.CylinderGeometry(.08,.08,.012,12),'#6e1f22',0,.005,0)
  k.at(.35,-19.25,.2,1.6).box(0,0,0,.42,.05,.3,'#e6e0d2').box(0,.05,0,.38,.03,.26,'#d9d2c2')
  k.at(1.4,-19.6,0,1.6).box(0,0,0,.7,.08,.24,'#3a2c26').box(-.28,.08,0,.05,.42,.05,'#3a2c26').box(.28,.08,0,.05,.42,.05,'#3a2c26').box(-.28,.42,.05,.12,.05,.12,'#3a2c26').box(.28,.42,.05,.12,.05,.12,'#3a2c26').box(-.28,.25,.05,.12,.05,.12,'#3a2c26').box(.28,.25,.05,.12,.05,.12,'#3a2c26')
  k.sign(0,-18.4,'Look at the cup')
 }
 // ---- west: the broken arch, pillars, the great maple, his graves ----
 k.at(-15,-4.75,PI/2).arch(4.5,4.5,{broken:true})
 k.at(-13.5,4).pillar(1.6,{broken:true});k.at(-17,-14).pillar(5);k.at(16,-13).pillar(5.2);k.at(15.5,3).pillar(2.8,{broken:true})
 k.at(-17.6,7.6,.6).maple(2.2,{gnarled:true})
 for(const [x,z,s] of [[17,-20,1.15],[-13,-29,1.1],[14,-29,1.2],[18.5,7.5,1]])k.at(x,z,x).maple(s)
 for(let i=0;i<5;i++)k.at(-18.5,-1+i*2.6).grave(.5+.1*(i%3),'#6a675f',.04*(i%3-1))
 // Undergrowth at the edges: dark clumps and long grass, never in the ring.
 for(const [x,z] of [[-12.5,12],[12.8,11],[-13.2,-9.5],[13.6,-9],[-6,-18],[6.6,-18.2],[-20,0],[20,-4],[-12,18],[8,20]])bush(k,x,z)
 // ---- light and air ----
 // Maple leaves come down slowly over the floor (3/s, only near).
 let t=0;c.tick(dt=>{const P=land.player.pos;if(Math.hypot(P.x-k.X,P.z-k.Z)>40)return;t+=dt;while(t>.33){t-=.33;const x=k.X-14+Math.random()*24,z=k.Z-10+Math.random()*22;land.effects.burst(new THREE.Vector3(x,k.y+5.5+Math.random()*3,z),{count:1,color:Math.random()<.7?'#c8402f':'#d8703a',speed:.5,up:0,size:.13,life:5,fall:.18,dir:new THREE.Vector3(-.6,0,.3)})}})
}
function bush(k,x,z){const b=k.at(x,z);for(let i=0;i<9;i++)b.add(new THREE.ConeGeometry(.04,.6+.5*Math.abs(Math.sin(i*3.1)),3),i%3?'#5d6b3f':'#7d7a4c',Math.cos(i*2.4)*.5,.3,Math.sin(i*2.4)*.5,[.3*Math.sin(i),0,.3*Math.cos(i)],.1);b.add(new THREE.IcosahedronGeometry(.55,1).scale(1,.6,1),'#36432f',0,.25,0,[0,x,0],.5)}
