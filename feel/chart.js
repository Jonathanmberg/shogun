// The map: black water, land in letters. Nothing is named until you point at it.
import {dreadOf,NAMES,step} from './dread.js'
import {lands,landAt,dead} from './territories.js'
import {state,changed} from './state.js'
import {drawPoints,underPoint,drawCipher,DOT,points} from './points.js'
import {onPad} from './keys.js'
const EDGE=70 // a pad's cross comes this close to the edge of the screen before the sheet moves (px)
const S=1.5 // letters per meter of drawing: the sheet is drawn at this many pixels per meter
const rnd=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)}
const ramp=" .,:-~=+roxn%8#B"
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
export class Chart{
 constructor(land){this.land=land;this.map=land.map;this.view=null;this.glow=new Map();this.mouse=null;this.time=0}
 build(){
  const m=this.map,W=m.width*S|0,H=m.depth*S|0,c=this.sheet=canvas(W,H),g=c.getContext('2d'),cw=6,ch=9;g.fillStyle='#030404';g.fillRect(0,0,W,H);g.font='bold 9.5px "Game Mono",Menlo,Consolas,monospace';g.textAlign='center';g.textBaseline='middle'
  const tint={plain:'#b9b6a8',forest:'#a3ad9c',field:'#c9bf9c',blossom:'#c9aab2',snow:'#f2f5f7',ash:'#a98e86',bamboo:'#a9b592',lake:'#8aa0a8',sea:'#8aa0a8'}
  for(let y=ch/2;y<H;y+=ch)for(let x=cw/2;x<W;x+=cw){
   const X=x/S,Z=y/S,h=m.height(X,Z),r=rnd(x,y)
   if(h<-.1){let near=0;for(const [a,b] of [[9,0],[-9,0],[0,9],[0,-9]])if(m.height(X+a,Z+b)>0)near=1;const rim=Math.min(1,Math.min(x,y,W-x,H-y)/150),wave=Math.sin(Z*.11+2*Math.sin(X*.02))+Math.sin(X*.05+Z*.03);if(near){g.globalAlpha=.34;g.fillStyle='#9fb4bb';g.fillText('~',x,y)}else if(wave>1.25&&r<.5){g.globalAlpha=.16*rim;g.fillStyle='#9fb4bb';g.fillText(r<.25?'~':'-',x,y)}continue}
   const road=m.road(X,Z),type=m.type(X,Z),shade=(m.height(X+5,Z+5)-m.height(X-5,Z-5))/14,coast=m.height(X+6,Z)<0||m.height(X-6,Z)<0||m.height(X,Z+7)<0||m.height(X,Z-7)<0
   if(road>.3){g.globalAlpha=1;g.fillStyle='#efe0bb';g.fillText('·',x,y);g.fillRect(x-1.5,y-1.5,3,3);continue}
   let k=.26+.5*Math.max(-.45,Math.min(1,-shade))+Math.min(.16,h/300)+(type==='snow'?.26:type==='forest'||type==='bamboo'?-.03:0)+.1*(r-.5);if(coast)k=Math.max(k,.62)
   k=Math.max(.06,Math.min(1,k));g.globalAlpha=Math.min(1,.34+.8*k);g.fillStyle=tint[type]||'#b9b6a8';g.fillText(ramp[Math.min(15,1+Math.floor(k*14))],x,y)
  }
  // Which land each point belongs to.
  const w=this.w=m.width/4|0,h=this.h=m.depth/4|0,id=this.id=new Uint8Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++)id[j*w+i]=m.height(i*4+2,j*4+2)>-.2?lands.indexOf(landAt(i*4+2,j*4+2))+1:0
  this.masks=lands.map((l,n)=>{const c=canvas(w,h),g=c.getContext('2d'),d=g.createImageData(w,h),v=parseInt(l.color.slice(1),16);for(let k=0;k<w*h;k++)if(id[k]===n+1){d.data[k*4]=v>>16;d.data[k*4+1]=v>>8&255;d.data[k*4+2]=v&255;d.data[k*4+3]=255}g.putImageData(d,0,0);const s=canvas(w,h),q=s.getContext('2d');q.filter='blur(1.4px)';q.drawImage(c,0,0);return s})
 }
 // A land is open once you have walked in it (or found a place in it, for old saves). Nothing in a closed land is shown (Jonathan 2026-12-21).
 isleSpot(n){this.spots=this.spots||new Map();if(!this.spots.has(n)){const k=this.isleOf.indexOf(n);this.spots.set(n,[(k%this.w)*4+2,(k/this.w|0)*4+2])}return this.spots.get(n)}
 seen=l=>!!l&&(state.flags['seen:'+l.id]||this.map.sites.some(s=>state.found.includes(s.name)&&landAt(s.x,s.y)===l))
 lit=(x,z)=>this.seen(landAt(x,z))&&(this.land.way?.isleOpen?.(x,z)??true)
 open(box){
  if(!this.sheet)this.build();this.box=box;const c=this.el=canvas(2,2);c.className='chart';box.append(c);this.g=c.getContext('2d');this.down=null;this.mouse=null
  const at=e=>{const r=c.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
  c.onpointerdown=e=>{this.down={p:at(e),v:{...this.view},moved:false,button:e.button};c.setPointerCapture(e.pointerId)}
  c.onpointermove=e=>{const p=this.mouse=at(e),d=this.down;if(d&&Math.hypot(p[0]-d.p[0],p[1]-d.p[1])>5)d.moved=true;if(d?.moved){this.view.x=d.v.x-(p[0]-d.p[0])/this.view.k;this.view.y=d.v.y-(p[1]-d.p[1])/this.view.k;this.hold()}}
  c.onpointerup=e=>{const d=this.down;this.down=null;if(d&&!d.moved)this.click(at(e),d.button)}
  c.onpointerleave=()=>{this.mouse=null}
  c.onwheel=e=>{e.preventDefault();this.zoom(Math.exp(-e.deltaY*.0016),at(e))}
  this.cross=null;this.size();if(!this.view||!this.kept){const p=this.land.player.pos;this.view={k:this.fit*1.02,x:this.map.width/2,y:this.map.depth/2};this.kept=true}this.hold()
 }
 size(){const c=this.el,w=this.box.clientWidth,h=this.box.clientHeight,d=Math.min(2,devicePixelRatio);if(c.width!==w*d||c.height!==h*d){c.width=w*d;c.height=h*d;c.style.width=w+'px';c.style.height=h+'px'}this.W=w;this.H=h;this.d=d;this.fit=Math.min(w/this.map.width,(h-90)/this.map.depth)}
 hold(){const v=this.view,m=this.map;v.k=Math.max(this.fit*1.02,Math.min(5,v.k));const hw=this.W/2/v.k,hh=this.H/2/v.k;v.x=hw*2>=m.width?m.width/2:Math.max(hw,Math.min(m.width-hw,v.x));v.y=hh*2>=m.depth?m.depth/2:Math.max(hh,Math.min(m.depth-hh,v.y))}
 zoom(f,p=[this.W/2,this.H/2]){const a=this.world(p);this.view.k*=f;this.hold();const b=this.world(p);this.view.x+=a[0]-b[0];this.view.y+=a[1]-b[1];this.hold()
  // At the edge of the sheet the place under the cross cannot stay where it was: then the cross goes along with it.
  if(p===this.cross){const s=this.screen(...a);this.cross=[Math.max(10,Math.min(this.W-10,s[0])),Math.max(10,Math.min(this.H-10,s[1]))]}
 }
 pan(x,y){this.view.x+=x*70/this.view.k;this.view.y+=y*70/this.view.k;this.hold()}
 // ---- a pad: a cross you move with the stick, in place of the mouse. At the edge of the sheet it takes the sheet along. ----
 // It begins where you are, so the first thing you read is what is near you.
 place(){const p=this.land.player.pos;let s=this.screen(p.x,p.z);if(s[0]<0||s[1]<0||s[0]>this.W||s[1]>this.H){this.view.x=p.x;this.view.y=p.z;this.hold();s=this.screen(p.x,p.z)}this.cross=[Math.max(EDGE,Math.min(this.W-EDGE,s[0])),Math.max(EDGE,Math.min(this.H-EDGE,s[1]))];this.pull=null}
 glide(x,y,dt){if(!this.W)return;if(!this.cross)this.place();const m=Math.hypot(x,y),v=dt*(150+560*m*m);this.pull=undefined;this.shift(x*v,y*v)}
 shift(x,y){
  const c=this.cross,X=c[0]+x,Y=c[1]+y,a=Math.max(EDGE,Math.min(this.W-EDGE,X)),b=Math.max(EDGE,Math.min(this.H-EDGE,Y)),k=this.view.k,was=[this.view.x,this.view.y]
  this.view.x+=(X-a)/k;this.view.y+=(Y-b)/k;this.hold()
  // Where the sheet has no more to give, the cross goes the rest of the way itself.
  c[0]=Math.max(10,Math.min(this.W-10,X-(this.view.x-was[0])*k));c[1]=Math.max(10,Math.min(this.H-10,Y-(this.view.y-was[1])*k))
 }
 // Everything there is to stop at, where it is on the screen.
 stops(){const out=[],add=at=>{if(at&&!out.some(o=>Math.hypot(o[2]-at[0],o[3]-at[1])<3))out.push([...this.screen(at[0],at[1]),at[0],at[1]])}
  for(const q of points(this.land))add(q.at);for(const q of this.land.goals())if(q.at&&(q.sin||this.lit(...q.at)))add(q.at);for(const q of state.told||[])if(q.kind!=='verse')add([q.x,q.z])
  for(const s of this.map.sites)if((state.found.includes(s.name)||['village','port'].includes(s.icon))&&this.lit(s.x,s.y))add([s.x,s.y]);if(state.way)add(state.way);return out}
 // The stick at rest: a cross that lies almost on a point goes the last bit by itself. Once, then it stays where you leave it.
 settle(dt){
  if(!this.W)return;if(!this.cross)return this.place()
  if(this.pull===undefined){const c=this.cross,n=this.stops().map(s=>({s,d:Math.hypot(s[0]-c[0],s[1]-c[1])})).sort((a,b)=>a.d-b.d)[0];this.pull=n&&n.d<34?n.s.slice(2):null}
  if(!this.pull)return;const s=this.screen(...this.pull),x=s[0]-this.cross[0],y=s[1]-this.cross[1],k=Math.min(1,dt*14);if(Math.hypot(x,y)<.6){this.cross=[s[0],s[1]];this.pull=null}else this.shift(x*k,y*k)
 }
 // The d-pad: the nearest point that way.
 jump(x,y){
  if(!this.W)return;if(!this.cross)this.place();const c=this.cross;let best=null,least=1e9
  for(const s of this.stops()){const dx=s[0]-c[0],dy=s[1]-c[1],d=Math.hypot(dx,dy);if(d<9)continue;const on=(dx*x+dy*y)/d;if(on<.5)continue;const q=d*(1+1.6*(1-on));if(q<least){least=q;best=s}}
  if(best)this.pull=best.slice(2)
 }
 // What the map takes for the mouse.
 get at_(){return onPad()?this.cross:this.mouse}
 world(p){const v=this.view;return [v.x+(p[0]-this.W/2)/v.k,v.y+(p[1]-this.H/2)/v.k]}
 screen(x,z){const v=this.view;return [(x-v.x)*v.k+this.W/2,(z-v.y)*v.k+this.H/2]}
 under(p){const near=(x,z,r)=>{const s=this.screen(x,z);return Math.hypot(s[0]-p[0],s[1]-p[1])<r},way=state.way
  if(way&&near(way[0],way[1],13))return {way:true,text:'Your mark'}
  const told=underPoint(this,p)||this.land.informants?.under(this,p);if(told)return told
  const q=this.land.goals().find(q=>q.at&&(q.sin||this.lit(...q.at))&&near(q.at[0],q.at[1],q.sin?DOT:q.r?Math.max(14,q.r*this.view.k*.7):14));if(q)return {goal:q,dot:!!q.sin,text:q.sin?q.sin.name+' last known location':q.text||q.name,color:q.color,at:q.at}
  const s=this.map.sites.find(s=>(state.found.includes(s.name)||['village','port'].includes(s.icon))&&this.lit(s.x,s.y)&&near(s.x,s.y,12));if(s)return {text:state.found.includes(s.name)?s.name:s.icon==='port'?'A harbor':'A village',at:[s.x,s.y]}
  return null
 }
 click(p,button){
  const way=this.land.way,u=this.under(p);if(button===2||u?.way)return way.clear()
  if(u?.of)this.land.choose?.(u.of)
  if(u?.goal)this.land.unchoose?.()
  if(u?.goal){state.track=state.picked=u.goal.id;state.pickedSin=!!u.goal.sin;this.land.lastGoal=null;changed()}const [x,z]=u?.goal?.edge?.(this.land.player.pos)||u?.at||this.world(p);if(way.set(x,z,!u?.goal)){way.plan(this.land.player.pos);this.hit=0}this.onPick?.()
 }
 draw(dt){
  this.time+=dt;this.size();const g=this.g,d=this.d,v=this.view,t=this.time,land=this.land,m=this.map;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,this.el.width,this.el.height)
  const [x0,y0]=this.screen(0,0),W=m.width*v.k,H=m.depth*v.k;g.setTransform(d,0,0,d,0,0);g.imageSmoothingQuality='high';g.drawImage(this.sheet,x0,y0,W,H)
  // Lands you have never walked in stay dark (Jonathan 2026-12-21). Old saves: a land counts as seen if you found a place in it.
  if(!this.fog)this.fog=lands.map((l,n)=>{const c=canvas(this.w,this.h),q=c.getContext('2d'),dd=q.createImageData(this.w,this.h);for(let k=0;k<this.w*this.h;k++){const own=this.id[k]===n+1;if(own){dd.data[k*4]=3;dd.data[k*4+1]=4;dd.data[k*4+2]=4;dd.data[k*4+3]=255}}q.putImageData(dd,0,0);return c})
  const seen=this.seen
  // All the dark lands as one layer, rebuilt only when a land opens: eight full-screen upscaled layers cost ~90 ms a frame on the GPU (QA r2b: map at 7 fps).
  {const key=lands.map(l=>seen(l)?1:0).join('');if(key!==this.fogKey){this.fogKey=key;const c=this.fogAll||=canvas(this.w,this.h),q=c.getContext('2d');q.clearRect(0,0,this.w,this.h);lands.forEach((l,i)=>{if(!seen(l))q.drawImage(this.fog[i],0,0)})}
   if(key.includes('0')){g.globalAlpha=.97;g.imageSmoothingQuality='low';g.drawImage(this.fogAll,x0,y0,W,H);g.imageSmoothingQuality='high'}}
  // Islands of an open land stay dark until you set foot on them.
  {const way=land.way,iw=this.w,at=k=>way.isleAt((k%iw)*4+2,(k/iw|0)*4+2)
   if(!this.isleOf&&way?.isle){this.isleOf=new Int32Array(this.id.length);for(let k=0;k<this.id.length;k++)this.isleOf[k]=this.id[k]?at(k):0}
   const shut=this.isleOf?[...new Set(this.isleOf)].filter(n=>n&&n!==way.main&&!way.isleOpen(...this.isleSpot(n))).join(','):''
   if(shut!==this.shutKey){this.shutKey=shut;const set=new Set(shut.split(',').map(Number)),c=this.isleFog=canvas(this.w,this.h),q=c.getContext('2d'),dd=q.createImageData(this.w,this.h);for(let k=0;k<this.id.length;k++)if(set.has(this.isleOf[k])&&seen(lands[this.id[k]-1])){dd.data[k*4]=3;dd.data[k*4+1]=4;dd.data[k*4+2]=4;dd.data[k*4+3]=255}q.putImageData(dd,0,0)}
   if(shut){g.globalAlpha=.97;g.imageSmoothingQuality='low';g.drawImage(this.isleFog,x0,y0,W,H);g.imageSmoothingQuality='high'}}
  g.globalAlpha=1
  // The land under the cursor takes its commander's color.
  const mouse=this.at_;let over=null;if(mouse){const [x,z]=this.world(mouse),n=this.id[Math.max(0,Math.min(this.h-1,z/4|0))*this.w+Math.max(0,Math.min(this.w-1,x/4|0))];over=lands[n-1]||null}
  lands.forEach((l,i)=>{let a=this.glow.get(l.id)||0;a+=((l===over&&this.seen(l)?1:0)-a)*Math.min(1,dt*(l===over?5:3.2));this.glow.set(l.id,a);if(a<.01)return
   g.globalCompositeOperation='color';g.globalAlpha=.7*a;g.drawImage(this.masks[i],x0,y0,W,H);g.globalCompositeOperation='lighter';g.globalAlpha=.05*a;g.drawImage(this.masks[i],x0,y0,W,H)})
  g.globalCompositeOperation='source-over';g.textAlign='center';g.textBaseline='middle'
  const text=(s,x,y,size,color,a,gap=0)=>{g.globalAlpha=a;g.font='400 '+size+'px "Game Mono",Menlo,Consolas,monospace';g.letterSpacing=gap+'px';g.shadowColor='#000';g.shadowBlur=10;g.fillStyle=color;const w=g.measureText(s).width/2+16;x=Math.max(w,Math.min(this.W-w,x));g.fillText(s,x,y);g.fillText(s,x,y);g.shadowBlur=0;g.letterSpacing='0px'}
  const mark=(x,y,r,c,a,fill)=>{g.globalAlpha=a;g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.72,y);g.lineTo(x,y+r);g.lineTo(x-r*.72,y);g.closePath();if(fill){g.fillStyle=c;g.fill()}else{g.fillStyle='#050707';g.fill();g.strokeStyle=c;g.lineWidth=1.4;g.stroke()}}
  const near=Math.max(0,Math.min(1,(v.k/this.fit-1.7)/1)),p=land.player.pos
  // Every village and port has a small roof mark from the start; its name only once you have been there (Jonathan 2026-12-21).
  const roof=(x,y,a)=>{g.globalAlpha=a;g.strokeStyle='#efe6d0';g.lineWidth=1.3;g.beginPath();g.moveTo(x-5.5,y-1);g.lineTo(x,y-6);g.lineTo(x+5.5,y-1);g.stroke();g.strokeRect(x-3.6,y-1,7.2,5)}
  for(const s of m.sites){const town=['village','port'].includes(s.icon),known=state.found.includes(s.name);if(!known&&!town||!this.lit(s.x,s.y))continue;const [x,y]=this.screen(s.x,s.y)
   if(town)roof(x,y,known?.85:.45);else{g.globalAlpha=.75;g.fillStyle='#efe6d0';g.fillRect(x-1.6,y-1.6,3.2,3.2)}if(known&&near>.02&&!(mouse&&Math.hypot(x-mouse[0],y-mouse[1])<12))text(s.name,x,y-15,11,'#d9d0ba',near*.85)}
  // Canoes show themselves once you look closer.
  if(near>.02){g.strokeStyle='#9fb4bb';g.lineWidth=1.3;g.globalAlpha=near*.7;for(const c of [...land.way.moor.map(c=>[c.x,c.z]),...(state.canoe?[state.canoe]:[])]){if(!this.lit(c[0],c[1]))continue;const [x,y]=this.screen(c[0],c[1]);g.beginPath();g.arc(x,y-4,6,.5,2.64);g.stroke()}}
  land.informants?.draw(g,this)
  if(!land.fire?.at||this.lit(...land.fire.at))land.fire?.draw?.(g,this,t)
  const path=land.way.path;if(path&&state.way){let walk=true;g.lineCap='round';for(let i=Math.max(0,land.way.at||0),n=0;i<path.length;i++,n++){if(!this.lit(path[i][0],path[i][1]))continue;const [x,y]=this.screen(path[i][0],path[i][1]),wet=path[i][2],k=v.k*(path.clear_?1:4),gap=Math.max(1,Math.round(5/k));if(n%gap)continue;const beat=Math.pow(.5+.5*Math.sin(n*.16-t*3.2),3);g.globalAlpha=.4+.6*beat;g.fillStyle=wet?'#9fd0e0':'#fff4d8';g.beginPath();g.arc(x,y,wet?1:1.35+.5*beat,0,7);g.fill()}}
  const goal=land.goalStep()[2];for(const q of land.goals()){if(!q.at||q.paint||!q.sin&&!this.lit(...q.at))continue; // where a Sin was last seen shows even over dark land
   const [x,y]=this.screen(...q.at),on=goal?.id===q.id;if(on){g.globalAlpha=.35+.25*Math.sin(t*2.4);g.strokeStyle=q.color;g.lineWidth=1;g.beginPath();g.arc(x,y,13+1.5*Math.sin(t*2.4),0,7);g.stroke()}mark(x,y,on?7:5.5,q.color,on?1:.8,on)}
  drawPoints(g,this,t)
  if(state.way&&this.lit(...state.way)){const [x,y]=this.screen(...state.way);g.strokeStyle='#fff4d8';g.lineWidth=1.5;const r=(t*.55)%1;g.globalAlpha=1-r;g.beginPath();g.arc(x,y,4+20*r,0,7);g.stroke();g.globalAlpha=1;g.beginPath();g.moveTo(x-5,y-5);g.lineTo(x+5,y+5);g.moveTo(x+5,y-5);g.lineTo(x-5,y+5);g.stroke()}
  {const [x,y]=this.screen(p.x,p.z),a=land.player.yaw,t=performance.now()/1000%1.6/1.6;g.save();g.translate(x,y)
   // Where you are: a ring that keeps pulsing out, a dark halo and a big white arrow, so it is found at a glance.
   g.strokeStyle='#e4b65c';g.lineWidth=2;g.globalAlpha=(1-t)*.9;g.beginPath();g.arc(0,0,9+t*26,0,6.283);g.stroke()
   g.globalAlpha=.55;g.fillStyle='#000';g.beginPath();g.arc(0,0,15,0,6.283);g.fill();g.globalAlpha=1;g.strokeStyle='#e4b65c';g.lineWidth=1.5;g.beginPath();g.arc(0,0,15,0,6.283);g.stroke()
   g.rotate(-a+Math.PI);g.shadowColor='#fff';g.shadowBlur=14;g.fillStyle='#fff';g.beginPath();g.moveTo(0,-12);g.lineTo(7.5,8.5);g.lineTo(0,4);g.lineTo(-7.5,8.5);g.closePath();g.fill();g.restore()}
  const u=mouse&&this.under(mouse)
  // A dot speaks alone: the land's own name steps aside while the mouse is on it.
  if(!u?.dot)for(const l of lands){const a=this.glow.get(l.id)||0;if(a<.03||!this.seen(l))continue;const [x,y]=this.screen(...l.label);text(l.name,x,y,Math.min(34,20+v.k*8),'#ff5f4d',a,3+3*(1-a));const who=l.sin?(dead(l)?l.who+' is dead':l.who):'';if(who)text(who,x,y+28,13,'#e9e0cb',a*.8,1)
   // How afraid of you they are here.
   const n=dreadOf(l.id);if(n)text('▮'.repeat(Math.ceil(n/10))+'▯'.repeat(10-Math.ceil(n/10))+'  '+NAMES[step(l.id)],x,y+48,12,'#ff8a78',a*.85,1)}
  if(u?.cipher)drawCipher(g,mouse[0],mouse[1]-26,t,this.W,u.color);else if(u&&!u.way)text(u.text,mouse[0],mouse[1]-24,14,u.color||'#fff4d8',1,.5)
  // The cross: four short strokes round an open middle, closer together over something you can press.
  if(mouse&&onPad()){const [x,y]=mouse,a=u?10:6,b=a+(u?7:9);g.lineCap='round';for(const [c,w,k] of [['#000',4,.6],[u?.color||'#fff4d8',1.8,1]]){g.globalAlpha=k;g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){g.moveTo(x+i*a,y+j*a);g.lineTo(x+i*b,y+j*b)}g.stroke()}}
  this.el.style.cursor=this.down?.moved?'grabbing':u?'pointer':'crosshair'
  g.globalAlpha=1
 }
}
