// The minimap: a small round window of the ground in letters, just above the health bars, bottom left.
// It turns with the camera (up is where you look). Water, roads and the lie of the land from the baked map (map.js),
// you as an arrow in the middle, the goal as a gold diamond (on the rim when it is farther), and enemies who have
// noticed you as red dots. Hidden in boss fights, menus, scenes and the pause (style below, and #hud's own rules).
import {points,shape} from './points.js'
const SIZE=150,CELL=6.8,METERS=10,N=Math.ceil(SIZE/CELL)+1
document.head.append(Object.assign(document.createElement('style'),{textContent:`
#minimap{position:relative;width:${SIZE}px;height:${SIZE}px;margin:0 0 12px 2px;pointer-events:none;opacity:1}
#minimap canvas{width:100%;height:100%;display:block}
body.bossfight #minimap,body.dark #minimap,body.opening #minimap,body.afar #minimap{visibility:hidden}
`}))
export class Minimap{
 constructor({map,fight,player,cam,land}){
  Object.assign(this,{map,fight,player,cam,land,t:0})
  const box=document.createElement('div');box.id='minimap';this.c=document.createElement('canvas');box.append(this.c);this.box=box
  document.querySelector('#bars')?.prepend(box)
  this.size()
  addEventListener('resize',()=>this.size())
 }
 size(){const k=Math.min(2,devicePixelRatio||1);this.k=k;this.c.width=this.c.height=Math.round(SIZE*k)}
 // Called every frame; draws ten times a second.
 update(){
  const now=performance.now();if(now-this.t<100||this.box.offsetParent===null)return;this.t=now
  const {map,player:P,cam,fight,land}=this,g=this.c.getContext('2d'),k=this.k,m=SIZE/2,yaw=cam.yaw
  const fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw),px=P.pos.x,pz=P.pos.z
  // screen (u right, v down, in meters) <-> world
  const world=(u,v)=>[px+rx*u-fx*v,pz+rz*u-fz*v],screen=(x,z)=>{const dx=x-px,dz=z-pz;return [dx*rx+dz*rz,-(dx*fx+dz*fz)]}
  g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,SIZE,SIZE)
  g.save();g.beginPath();g.arc(m,m,m-1,0,Math.PI*2);g.clip()
  g.fillStyle='rgba(4,7,8,.9)';g.fillRect(0,0,SIZE,SIZE)
  g.font='bold 9px "Game Mono",Menlo,monospace';g.textAlign='center';g.textBaseline='middle'
  const S=METERS/CELL,here=map.height(px,pz)
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   const sx=i*CELL+CELL/2-(N*CELL-SIZE)/2,sy=j*CELL+CELL/2-(N*CELL-SIZE)/2,r=Math.hypot(sx-m,sy-m);if(r>m)continue
   const [x,z]=world((sx-m)*S,(sy-m)*S);if(x<0||z<0||x>map.width||z>map.depth)continue
   const h=map.height(x,z),road=map.road(x,z),fade=Math.max(.65,1-r/m*.4)
   let ch,col,a
   if(road>.35){ch=road>.6?'#':'=';col='232,214,170';a=1}
   else if(h<-.05){ch=(i+j)%2?'~':'-';col='96,164,182';a=.9}
   else{const s=map.slope(x,z),up=h-here;ch=s>.66?'^':s>.35?'+':h>18?':':((i*7+j*3)%5?'.':',');col=s>.66?'196,190,172':up>4?'160,168,146':'128,140,120';a=s>.35?.95:.85}
   g.globalAlpha=a*fade;g.fillStyle=`rgb(${col})`;g.fillText(ch,sx,sy)
  }
  g.globalAlpha=1
  // Enemies who have seen you (or that you marked): red dots.
  const reach=m*S
  for(const e of fight.alive||[]){if(!(e.aware||e.mark))continue;const [u,v]=screen(e.pos.x,e.pos.z);if(Math.hypot(u,v)>reach*.94)continue
   g.fillStyle='#ff3a2c';g.shadowColor='#ff3a2c';g.shadowBlur=6;g.beginPath();g.arc(m+u/S,m+v/S,2.4,0,Math.PI*2);g.fill();g.shadowBlur=0}
  // Magic and people close by: the same small points as on the map.
  if(now-(this.t2||0)>700){this.t2=now;this.near=points(land)}
  for(const p of this.near||[]){const [u,v]=screen(...p.at);if(Math.hypot(u,v)>reach*.9)continue;g.fillStyle=g.shadowColor=p.color;g.shadowBlur=6;shape(g,p.kind,m+u/S,m+v/S);g.shadowBlur=0}
  // The goal: gold diamond, on the rim when it is out of reach.
  const q=land.goalPlace?.();if(q){let [u,v]=screen(q[0],q[1]),d=Math.hypot(u,v);const lim=reach*.86;if(d>lim){u*=lim/d;v*=lim/d}
   g.fillStyle='#e4b65c';g.shadowColor='#e4b65c';g.shadowBlur=8;g.font='bold 12px "Game Mono",Menlo,monospace';g.fillText('◆',m+u/S,m+v/S);g.shadowBlur=0}
  // You: an arrow pointing the way you face.
  const fy=P.yaw,dx=Math.sin(fy),dz=Math.cos(fy),au=dx*rx+dz*rz,av=-(dx*fx+dz*fz),ang=Math.atan2(au,-av)
  g.translate(m,m);g.rotate(ang);g.fillStyle='#f1ebdc';g.shadowColor='#000';g.shadowBlur=4;g.beginPath();g.moveTo(0,-7);g.lineTo(5,5);g.lineTo(0,2.5);g.lineTo(-5,5);g.closePath();g.fill();g.setTransform(k,0,0,k,0,0)
  g.restore()
  // The rim: a thin solid ring plus a ring of small letters, north marked.
  g.globalAlpha=.8;g.strokeStyle='#b9b09c';g.lineWidth=1.2;g.beginPath();g.arc(m,m,m-1,0,Math.PI*2);g.stroke();g.globalAlpha=1
  g.font='bold 8px "Game Mono",Menlo,monospace';g.fillStyle='#b9b09c';for(let i=0;i<40;i++){const a=i/40*Math.PI*2;g.globalAlpha=.75;g.fillText('·',m+Math.cos(a)*(m-3),m+Math.sin(a)*(m-3))}
  {const [u,v]=screen(px,pz-1000),d=Math.hypot(u,v)||1;g.globalAlpha=.9;g.fillStyle='#cfc6b2';g.fillText('N',m+u/d*(m-9),m+v/d*(m-9))}
  g.globalAlpha=1
 }
}
