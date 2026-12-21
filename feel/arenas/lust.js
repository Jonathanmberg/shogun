// LUST: Ayame, the Lantern Dancer. "The Cold Summit" (plan/arenas.md §6, plan/arena-lust.png, ref9).
// Stark and cold: a stone terrace under wind-packed snow at the top of the climb, a sheer cliff on the west kept off by a
// broken kerb, a grey torii on a low platform at the far (south) end with two red crest banners (the only colour) and two
// lanterns (the only warm light). A wind-bent pine leans over the platform corner. Mist below every edge, a peak beyond.
// The road comes up a cut from the north; a stair climbs out of the cut onto a landing at the north-east corner.
import * as THREE from 'three'
const PI=Math.PI,GREY='#55524c',RED='#a51f29',SNOW='#d3d8da'
export function build(c,k){
 const st=k.state,present=st!=='closed',fallen=st==='fallen',land=c.land
 // ---- the floor: a level stone terrace under snow, footed down to the ground (and over the road cut) ----
 k.at(0,0,0,0).terrace(22,22,.05,{top:'snow',gaps:[['n',8.5,4],['s',0,4.6]],kerb:false})
 // Wind lines in the snow: long pale streaks lying flat, running with the wind (decals, allowed in the ring).
 {const b=k.at(0,0,0,.05);for(let i=0;i<70;i++){const x=Math.sin(i*12.9)*9.6,z=Math.sin(i*7.7+1)*9.6;b.box(x,.002,z,.04,.006,.9+1.4*Math.abs(Math.sin(i*3.3)),i%3?'#e6eaeb':'#b9bfc1',[0,.35+.1*Math.sin(i),0])}}
 // ---- out of the road cut: a stair east onto a landing at the north-east corner ----
 const g0=land.map.height(k.X+.4,k.Z-12.4)-k.y,n=Math.ceil((.05-g0)/.2)
 k.at(.4,-12.4,-PI/2,g0).stair(2.4,n,(.05-g0)/n,.43,'#77746c')
 const top=.4+n*.43
 k.at((top+11)/2,-12.5,0,0).terrace(11-top+.2,3.4,.05,{top:'snow',gaps:[['w',-.1,2.8],['s',0,20]]})
 for(const [x,z] of [[-4,-14.6],[8.4,-15.2]])k.at(x,z).crag(1.2,x,{color:'#5c6063'}).add(new THREE.SphereGeometry(.9,8,6).scale(1,.3,1),SNOW,0,1.45,0,[0,0,0],.4)
 // ---- the cliff kerb on the west: a broken stone wall, solid all along; the drop and the mist beyond ----
 const kerb=[[-6.6,-13.2],[-8.8,-11.6],[-10.75,-10.2],[-10.85,-3],[-10.8,4],[-10.6,10.4],[-9.2,12.6]]
 for(let i=0;i<kerb.length-1;i++){const [ax,az]=kerb[i],[bx,bz]=kerb[i+1],L=Math.hypot(bx-ax,bz-az),a=-Math.atan2(bz-az,bx-ax),m=Math.ceil(L/.9)
  for(let j=0;j<m;j++){const t=(j+.5)/m,x=ax+(bx-ax)*t,z=az+(bz-az)*t,h=.25+.4*Math.abs(Math.sin(i*5.1+j*2.3)),gone=Math.sin(i*3.7+j*1.9)>.82,b=k.at(x,z,a)
   if(!gone){b.box(0,-.2,0,L/m-.05,h+.2,.5,j%3?'#6f6d67':'#66645e',[0,0,.04*Math.sin(j)]);b.add(new THREE.BoxGeometry(L/m-.15,.07,.46),SNOW,0,h+.03,0,[0,0,0],.3)}
   else b.box(.3,-.1,.3,.4,.25,.35,'#6f6d67',[.3,.5,.2])}
  k.at((ax+bx)/2,(az+bz)/2,a).wall(0,0,L/2+.2,.3)}
 k.at(-20,0,0,-10).mist(14,30,{y:0,k:.16});k.at(0,25,0,-9).mist(34,14,{y:0,k:.16});k.at(20,12,0,-9).mist(10,18,{y:0,k:.1})
 // ---- the torii platform at the far end: retaining wall, steps up, grey torii, banners, two lanterns ----
 k.at(0,14.9,0,0).terrace(11,4.4,.9,{top:'snow',gaps:[['n',0,4.6]]})
 k.at(0,11,PI,.05).stair(4.2,5,.17,.43,'#77746c')
 const tb=k.at(0,15.1,0,.9).toriiGrand(4.6,5,{color:GREY,weathered:true})
 tb.add(new THREE.BoxGeometry(5.6,.07,.48),SNOW,0,5.3,0,[0,0,0],.4).add(new THREE.BoxGeometry(4.9,.06,.24),SNOW,0,4.85,0,[0,0,0],.4)
 for(const s of [-1,1]){
  if(fallen&&s<0)k.at(-4.4,13.3,-.25,.9).nobori(6.5,RED,{fallen:true,lift:.2,cloth:2.6})
  else k.at(s*4.4,13.3,s>0?PI:0,.9).nobori(6.5,RED,{furled:!present,cloth:2.6})
  k.at(s*6.6,10.4,0,.05).toro(present,{snow:true})
 }
 // Snow on the pine and the platform; the wind-bent pine at the east corner leaning out over it.
 k.at(12.6,9.6,0,-.15).gnarledPine({snow:true})
 // ---- scatter: broken blocks, stumps, four snow lanterns at the north edge ----
 for(const [x,z] of [[11.6,-3],[9.8,-9.4],[12.6,5],[-8.6,10.6],[11.8,-7]])k.at(x,z).blocks(1,0,{snow:true})
 for(const [x,z] of [[13,-8.5],[-8.4,-10.2]]){const b=k.at(x,z);b.post(0,0,.55,.34,'#5a4a3c').add(new THREE.CylinderGeometry(.31,.31,.02,12),'#8a7356',0,.55,0).add(new THREE.SphereGeometry(.3,8,6).scale(1,.25,1),SNOW,0,.58,0,[0,0,0],.3);b.round(0,0,.4)}
 for(const [x,z] of [[-8,-11.4],[-5.6,-11.6],[6.8,-14.6],[10,-14.6]])k.at(x,z).yukimi(false)
 for(const [x,z] of [[13.5,1],[-9.6,13.6],[14,-12],[5,15.8]])k.at(x,z).add(new THREE.SphereGeometry(.8,8,6).scale(1.4,.3,1),SNOW,0,.05,0,[0,x,0],.4)
 // ---- signs in the snow ----
 const prints=(pts,stop)=>{const b=k.at(0,0,0,.05);for(let i=0;i<pts.length-1;i++){const [ax,az]=pts[i],[bx,bz]=pts[i+1],L=Math.hypot(bx-ax,bz-az),a=Math.atan2(bx-ax,bz-az);for(let d=0;d<L;d+=.72){const s=Math.floor(d/.72)%2?1:-1,x=ax+(bx-ax)*d/L+Math.cos(a)*.13*s,z=az+(bz-az)*d/L-Math.sin(a)*.13*s;b.box(x,.004,z,.12,.006,.27,'#8f9799',[0,a,0])}}}
 if(st==='closed'){
  // One set of footprints from the stair to the cliff edge, and none coming back.
  prints([[7.6,-11.4],[4,-6],[-2,-1],[-7,2.6],[-10.1,3.6]])
  k.sign(-9.6,3.6,'Look at the footprints')
 }else if(present)prints([[7.6,-11.4],[8.2,-2],[6.4,6],[5.6,9.2]])
 // ---- weather: heavier snow near, a hard gust every few seconds ----
 let t=0,gust=3+Math.random()*3;const V=THREE.Vector3,wind=new V(1,0,.35).normalize()
 c.tick(dt=>{const P=land.player.pos;if(Math.hypot(P.x-k.X,P.z-k.Z)>40)return;t+=dt;gust-=dt
  while(t>.05){t-=.05;land.effects.burst(new V(P.x-12+Math.random()*24,P.y+4+Math.random()*4,P.z-14+Math.random()*20),{count:1,color:'#e8eef2',speed:.6,up:0,size:.07,life:3.2,fall:.25,dir:wind})}
  if(gust<0){gust=4+Math.random()*3;for(let i=0;i<4;i++)land.effects.burst(new V(P.x-14+Math.random()*6,P.y+.5+Math.random()*3,P.z-8+Math.random()*14),{count:10,color:'#dfe6ea',speed:9,up:0,size:.05,life:.9,fall:0,dir:wind,spread:3})}})
}
