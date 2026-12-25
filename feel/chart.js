// The map: black water, land in letters. Nothing is named until you point at it.
// How it is drawn (Jonathan, 2026-12-24: "not smooth at all like fortnite"): every picture used to be painted from nothing, letters, dark lands, colors and
// names, and close up that took a fifth of a second. Now the sheet is painted once and only moved, which the graphics chip does by itself. The marks are a
// light layer of their own, and the cross is a small thing that floats above both.
import {dreadOf,NAMES,step} from './dread.js'
import {lands,landAt,dead} from './territories.js'
import {state,onChange} from './state.js'
import {drawPoints,underPoint,DOT,points} from './points.js'
import {onPad} from './keys.js'
const S=2,Q=.75 // the sheet is drawn at this many pixels per meter; Q: the country is that much smaller than the one this was first drawn for
// The cross of a pad.
export const CROSS={
 top:.82,        // how much of the screen's width it crosses in a second with the stick all the way over
 fine:.24,       // the part of that speed which follows the stick evenly; the rest comes with
 power:2.3,      // this power of it, so a little tilt is exact and a full one is fast
 up:.065,        // seconds to gather speed
 down:.042,      // seconds to run out
 near:34,        // this close to anything you can press (px) it goes slower
 slow:.42,       // down to this much of its speed, right on it
 snap:30,        // let go this close to a point and it lies down on it (px)
 spring:19,      // how fast it does that, and how fast the d-pad brings it to the next one
 edge:92,        // this close to the edge of the screen the sheet moves instead (px)
 sheet:.85,      // the right stick moves the sheet: share of the screen's width per second
 zoom:2.3,       // L2 and R2, all the way in
 lag:.085}       // seconds until zooming and sliding are at full speed
const rnd=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)}
const ramp=" .,:-~=+roxn%8#B"
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},div=(cls,...c)=>{const e=document.createElement('div');e.className=cls;e.append(...c);return e}
export class Chart{
 constructor(land){this.land=land;this.map=land.map;this.view=null;this.glow=new Map();this.hues=new Map();this.labels=new Map();this.mouse=null;this.time=0;this.vel=[0,0];this.slide=[0,0];this.push=[0,0];this.want=0;this.rate=0;this.dirty=true;onChange(()=>{this.dirty=true})}
 build(){
  const m=this.map,W=m.width*S|0,H=m.depth*S|0,c=this.sheet=canvas(W,H),g=c.getContext('2d'),cw=6,ch=9;g.fillStyle='#030404';g.fillRect(0,0,W,H);g.font='bold 9.5px "Game Mono",Menlo,Consolas,monospace';g.textAlign='center';g.textBaseline='middle'
  const tint={plain:'#b9b6a8',forest:'#a3ad9c',field:'#c9bf9c',blossom:'#c9aab2',snow:'#f2f5f7',ash:'#a98e86',bamboo:'#a9b592',lake:'#8aa0a8',sea:'#8aa0a8',stone:'#8b8f96'}
  for(let y=ch/2;y<H;y+=ch)for(let x=cw/2;x<W;x+=cw){
   const X=x/S,Z=y/S,h=m.height(X,Z),r=rnd(x,y)
   if(h<-.1){let near=0;for(const [a,b] of [[7,0],[-7,0],[0,7],[0,-7]])if(m.height(X+a,Z+b)>0)near=1;const rim=Math.min(1,Math.min(x,y,W-x,H-y)/150),wave=Math.sin(Z/Q*.11+2*Math.sin(X/Q*.02))+Math.sin(X/Q*.05+Z/Q*.03);if(near){g.globalAlpha=.34;g.fillStyle='#9fb4bb';g.fillText('~',x,y)}else if(wave>1.25&&r<.5){g.globalAlpha=.16*rim;g.fillStyle='#9fb4bb';g.fillText(r<.25?'~':'-',x,y)}continue}
   const road=m.road(X,Z),type=m.type(X,Z),shade=(m.height(X+5*Q,Z+5*Q)-m.height(X-5*Q,Z-5*Q))/14/Q,coast=m.height(X+6*Q,Z)<0||m.height(X-6*Q,Z)<0||m.height(X,Z+7*Q)<0||m.height(X,Z-7*Q)<0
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
 lit=(x,z)=>{const k=(x|0)*8192+(z|0);let v=this.lits?.get(k);if(v===undefined){v=!!(this.open_||(this.open_=new Set(lands.filter(this.seen)))).has(landAt(x,z))&&(this.land.way?.isleOpen?.(x,z)??true);(this.lits||=new Map()).set(k,v)}return v}
 open(box){
  if(!this.sheet)this.build();this.box=box;this.paper||=canvas(this.sheet.width,this.sheet.height);const top=canvas(2,2),el=this.el=div('chart',this.ground=div('ground',this.paper,...this.hues.values()),top,this.mark=div('cross',...[0,1,2,3].map(i=>{const e=document.createElement('i');e.style.setProperty('--r',i*90+'deg');return e})),this.tip=div('tip'))
  top.className='top';box.append(el);this.top=top;this.g=top.getContext('2d');this.down=null;this.mouse=null;this.sized=this.said=this.hint=this.shown=null;this.dirty=true;this.push=[0,0];this.want=this.rate=0;this.vel=[0,0];this.slide=[0,0]
  const at=e=>{const r=el.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
  el.onpointerdown=e=>{const p=at(e);this.push=[0,0];this.down={p,v:{...this.view},moved:false,button:e.button,last:p,t:performance.now(),speed:[0,0]};el.setPointerCapture(e.pointerId)}
  el.onpointermove=e=>{const p=this.mouse=at(e),d=this.down;if(d&&Math.hypot(p[0]-d.p[0],p[1]-d.p[1])>5)d.moved=true
   if(d){const t=performance.now(),dt=Math.max(1,t-d.t);d.speed=d.speed.map((v,i)=>v*.5+.5*(p[i]-d.last[i])/dt);d.last=p;d.t=t}
   if(d?.moved){this.view.x=d.v.x-(p[0]-d.p[0])/this.view.k;this.view.y=d.v.y-(p[1]-d.p[1])/this.view.k;this.hold()}}
  // Let go while it moves, and the sheet runs on a little.
  el.onpointerup=e=>{const d=this.down;this.down=null;if(d&&!d.moved)this.click(at(e),d.button);else if(d&&performance.now()-d.t<50)this.push=d.speed.map(v=>-v*110)}
  el.onpointerleave=()=>{this.mouse=null}
  el.onwheel=e=>{e.preventDefault();this.nudge(-e.deltaY*.0016,at(e))}
  this.cross=null;this.size();if(!this.view||!this.kept){this.view={k:this.fit*1.02,x:this.map.width/2,y:this.map.depth/2};this.kept=true}this.hold()
 }
 // The menu is shut: what was only made for looking goes.
 rest(){this.hues.clear();this.labels.clear();this.glow.clear();this.el=this.top=null}
 size(){this.sized=innerWidth+'x'+innerHeight+'@'+devicePixelRatio;const c=this.top,w=this.box.clientWidth,h=this.box.clientHeight,d=Math.min(2,devicePixelRatio);if(c.width!==w*d||c.height!==h*d){c.width=w*d;c.height=h*d}if(d!==this.d)this.labels.clear();this.W=w;this.H=h;this.d=d;this.fit=Math.min(w/this.map.width,(h-90)/this.map.depth);this.shown=null}
 hold(){const v=this.view,m=this.map;v.k=Math.max(this.fit*1.02,Math.min(5/Q,v.k));const hw=this.W/2/v.k,hh=this.H/2/v.k;v.x=hw*2>=m.width?m.width/2:Math.max(hw,Math.min(m.width-hw,v.x));v.y=hh*2>=m.depth?m.depth/2:Math.max(hh,Math.min(m.depth-hh,v.y))}
 zoom(f,p=[this.W/2,this.H/2]){const a=this.world(p);this.view.k*=f;this.hold();const b=this.world(p);this.view.x+=a[0]-b[0];this.view.y+=a[1]-b[1];this.hold()
  // At the edge of the sheet the place under the cross cannot stay where it was: then the cross goes along with it.
  if(p===this.cross){const s=this.screen(...a);this.cross=[Math.max(10,Math.min(this.W-10,s[0])),Math.max(10,Math.min(this.H-10,s[1]))]}
 }
 // The wheel and the keys: a push the sheet takes in and lets run out, never a jump.
 nudge(z,p){this.want=Math.max(-1.6,Math.min(1.6,this.want+z));this.anchor=p}
 pan(x,y){this.push[0]+=x*90;this.push[1]+=y*90}
 coast(dt){
  if(Math.abs(this.want)>.0008){const z=this.want*(1-Math.exp(-dt/.06));this.want-=z;this.zoom(Math.exp(z),this.anchor||(onPad()?this.cross:null)||undefined)}
  const p=this.push;if(Math.abs(p[0])+Math.abs(p[1])>.3&&!this.down){const k=1-Math.exp(-dt/.075);this.view.x+=p[0]*k/this.view.k;this.view.y+=p[1]*k/this.view.k;p[0]*=1-k;p[1]*=1-k;this.hold()}
 }
 // ---- a pad: a cross you move with the stick, in place of the mouse. It has a little weight: it gathers speed, runs out softly, goes slower over anything
 // you can press, and lies down on it when you let go. At the edge of the screen it takes the sheet along. The right stick moves the sheet under it. ----
 // It begins where you are, so the first thing you read is what is near you.
 place(){const e=CROSS.edge,o=this.land.offmap,p=o?{x:o[0],z:o[1]}:this.land.player.pos;let s=this.screen(p.x,p.z);if(s[0]<0||s[1]<0||s[0]>this.W||s[1]>this.H){this.view.x=p.x;this.view.y=p.z;this.hold();s=this.screen(p.x,p.z)}this.cross=[Math.max(e,Math.min(this.W-e,s[0])),Math.max(e,Math.min(this.H-e,s[1]))];this.pull=null;this.vel=[0,0]}
 drive(x,y,rx,ry,zoom,dt){
  if(!this.W||!this.el)return;if(!this.cross)this.place();dt=Math.min(.05,dt)
  const C=CROSS,v=this.vel,m=Math.min(1,Math.hypot(x,y)),r=Math.min(1,Math.hypot(rx,ry)),k=C=>1-Math.exp(-dt/C)
  if(m){
   this.pull=undefined;const n=this.nearest(C.near),over=n?C.slow+(1-C.slow)*Math.max(n.d/C.near,m>.92?.55:0):1,speed=this.W*C.top*(C.fine*m+(1-C.fine)*m**C.power)*over/Math.hypot(x,y)
   v[0]+=(x*speed-v[0])*k(C.up);v[1]+=(y*speed-v[1])*k(C.up);this.shift(v[0]*dt,v[1]*dt)
  }else if(this.pull===undefined&&Math.hypot(...v)>16){v[0]*=1-k(C.down);v[1]*=1-k(C.down);this.shift(v[0]*dt,v[1]*dt)}
  else{
   if(this.pull===undefined)this.pull=this.nearest(C.snap)?.at||null
   if(!this.pull)v[0]=v[1]=0
   else{
    // A spring with exactly as much weight as it takes to start softly and to stop without swinging.
    const s=this.screen(...this.pull),w=C.spring,e=Math.exp(-w*dt),go=[0,1].map(i=>{const a=this.cross[i]-s[i],b=v[i]+w*a,to=(a+b*dt)*e;v[i]=(v[i]-b*w*dt)*e;return to-a})
    if(Math.hypot(this.cross[0]-s[0],this.cross[1]-s[1])<.35&&Math.hypot(...v)<6){this.pull=null;v[0]=v[1]=0}else this.shift(...go)}
  }
  const g=this.slide,top=this.W*C.sheet*r**1.6/(r||1);g[0]+=(rx*top-g[0])*k(C.lag);g[1]+=(ry*top-g[1])*k(C.lag)
  if(Math.abs(g[0])+Math.abs(g[1])>1){this.view.x+=g[0]*dt/this.view.k;this.view.y+=g[1]*dt/this.view.k;this.hold();if(!m)this.pull=r?null:undefined}
  this.rate+=((Math.abs(zoom)>.06?zoom*C.zoom:0)-this.rate)*k(C.lag);if(Math.abs(this.rate)>.01)this.zoom(Math.exp(this.rate*dt),this.cross)
 }
 shift(x,y){
  const e=CROSS.edge,c=this.cross,X=c[0]+x,Y=c[1]+y,a=Math.max(e,Math.min(this.W-e,X)),b=Math.max(e,Math.min(this.H-e,Y)),k=this.view.k,was=[this.view.x,this.view.y]
  // Only outward: a cross that already lies in the border comes back on its own, without the sheet.
  const ox=(X-a)*x>0?X-a:0,oy=(Y-b)*y>0?Y-b:0;this.view.x+=ox/k;this.view.y+=oy/k;this.hold()
  // Where the sheet has no more to give, the cross goes the rest of the way itself.
  c[0]=Math.max(10,Math.min(this.W-10,X-(this.view.x-was[0])*k));c[1]=Math.max(10,Math.min(this.H-10,Y-(this.view.y-was[1])*k))
 }
 // Everything there is to stop at: [x on the screen, y on the screen, where it is].
 stops(){if(this.dirty)this.refresh();return this.stay.map(at=>[...this.screen(...at),...at])}
 nearest(r){const c=this.cross;let best=null;if(this.dirty)this.refresh();for(const at of this.stay){const s=this.screen(...at),d=Math.hypot(s[0]-c[0],s[1]-c[1]);if(d<r&&(!best||d<best.d))best={d,at}}return best}
 // The d-pad: the nearest point that way.
 jump(x,y){
  if(!this.W)return;if(!this.cross)this.place();const c=this.pull?this.screen(...this.pull):this.cross;let best=null,least=1e9
  for(const s of this.stops()){const dx=s[0]-c[0],dy=s[1]-c[1],d=Math.hypot(dx,dy);if(d<9)continue;const on=(dx*x+dy*y)/d;if(on<.5)continue;const q=d*(1+1.6*(1-on));if(q<least){least=q;best=s}}
  if(best)this.pull=best.slice(2)
 }
 // What the map takes for the mouse.
 get at_(){return onPad()?this.cross:this.mouse}
 world(p){const v=this.view;return [v.x+(p[0]-this.W/2)/v.k,v.y+(p[1]-this.H/2)/v.k]}
 screen(x,z){const v=this.view;return [(x-v.x)*v.k+this.W/2,(z-v.y)*v.k+this.H/2]}
 under(p){const near=(x,z,r)=>{const s=this.screen(x,z);return Math.hypot(s[0]-p[0],s[1]-p[1])<r},way=state.track==='mark'&&state.way
  if(way&&near(way[0],way[1],13))return {way:true,text:'Your mark'}
  const told=underPoint(this,p)||this.land.informants?.under(this,p);if(told)return told
  const q=(this.asks||[]).find(q=>near(q.at[0],q.at[1],q.sin?DOT:q.r?Math.max(14,q.r*this.view.k*.7):14));if(q)return {goal:q,dot:!!q.sin,text:q.sin?q.sin.name+' last known location':q.text||q.name,color:q.color,at:q.at}
  const s=this.places?.find(q=>near(q.s.x,q.s.y,12));if(s)return {text:s.known?s.s.name:s.s.icon==='port'?'A harbor':'A village',at:[s.s.x,s.s.y]}
  return null
 }
 click(p,button){
  const land=this.land,u=this.under(p);if(button===2||u?.way)return this.forget()
  // Whatever you press is the mission from now on, until you get there or press something else (Jonathan, 2026-12-24).
  if(u?.pick||u?.goal)land.choose?.(u.pick||u.goal.id)
  else{const [x,z]=u?.at||this.world(p);land.choose?.('mark',{name:u?.at?u.text:'',x,z})}
  land.way.follow(land.player.pos);this.dirty=true;this.onPick?.();const m=this.mark;if(m){m.classList.remove('hit');void m.offsetWidth;m.classList.add('hit')}
 }
 // Nothing pressed any more: the story's own next step.
 forget(){const land=this.land;land.unchoose?.();land.way.clear();land.way.follow(land.player.pos);this.dirty=true;this.onPick?.()}
 // What does not change while you look, worked out once: the game stands still behind the map.
 refresh(){
  this.dirty=false;const land=this.land,m=this.map,way=land.way;this.open_=new Set(lands.filter(this.seen));this.lits=new Map();this.compose()
  this.places=m.sites.map(s=>({s,town:['village','port'].includes(s.icon),known:state.found.includes(s.name)})).filter(q=>(q.known||q.town)&&this.lit(q.s.x,q.s.y))
  this.boats=[...way.moor.map(c=>[c.x,c.z]),...(state.canoe?[state.canoe]:[])].filter(c=>this.lit(c[0],c[1]))
  const g=land.goals(),G=this.goal=land.goalStep()[2];this.asks=g.filter(q=>q.at&&!q.paint&&(q.sin||q.story||q.id===G?.id||this.lit(...q.at)))
  // What stands in the corner is always on the map, also where you have never been.
  if(G?.at&&G.id!=='mark'&&!this.asks.some(q=>q.id===G.id)&&!points(land).some(q=>q.id===G.id))this.asks.push(G)
  this.trail=way.path?{path:way.path,lit:way.path.map(q=>this.lit(q[0],q[1]))}:null
  const out=this.stay=[],add=at=>{if(at&&!out.some(o=>Math.hypot(o[0]-at[0],o[1]-at[1])<2))out.push([at[0],at[1]])}
  for(const q of points(land))add(q.at);for(const q of this.asks)add(q.at);for(const q of state.told||[])if(q.kind!=='verse')add([q.x,q.z]);for(const q of this.places)add([q.s.x,q.s.y]);if(state.way)add(state.way)
 }
 // The sheet with everything dark that you have not seen. Lands you have never walked in stay dark (Jonathan 2026-12-21), and islands until you set foot on them.
 compose(){
  const W=this.w,H=this.h,way=this.land.way,dark=pick=>{const c=canvas(W,H),q=c.getContext('2d'),d=q.createImageData(W,H);for(let k=0;k<W*H;k++)if(pick(k)){d.data[k*4]=3;d.data[k*4+1]=d.data[k*4+2]=4;d.data[k*4+3]=255}q.putImageData(d,0,0);return c}
  if(!this.isleOf&&way?.isle){this.isleOf=new Int32Array(this.id.length);for(let k=0;k<this.id.length;k++)this.isleOf[k]=this.id[k]?way.isleAt((k%W)*4+2,(k/W|0)*4+2):0}
  const closed=lands.map(l=>!this.open_.has(l)),shut=new Set(this.isleOf?[...new Set(this.isleOf)].filter(n=>n&&n!==way.main&&!way.isleOpen(...this.isleSpot(n))):[]),key=closed.map(Number).join('')+'|'+[...shut].join()
  if(key===this.inked)return;this.inked=key;this.hues.forEach(q=>q.remove());this.hues.clear();const c=this.paper,g=c.getContext('2d');g.globalAlpha=1;g.drawImage(this.sheet,0,0);g.globalAlpha=.97
  if(key.includes('1')||shut.size)g.drawImage(dark(k=>this.id[k]&&(closed[this.id[k]-1]||shut.has(this.isleOf?.[k]))),0,0,c.width,c.height);g.globalAlpha=1
 }
 // One land in its commander's color. Made the first time you point at it, laid over the sheet, and only faded in and out after that.
 hue(i){
  let q=this.hues.get(i);if(q)return q;let a=1e9,b=1e9,c=0,d=0;const n=i+1,w=this.w;for(let k=0;k<this.id.length;k++)if(this.id[k]===n){const x=k%w,y=k/w|0;if(x<a)a=x;if(x>c)c=x;if(y<b)b=y;if(y>d)d=y}
  a=Math.max(0,a-3)*4*S;b=Math.max(0,b-3)*4*S;c=Math.min(this.paper.width,(c+4)*4*S);d=Math.min(this.paper.height,(d+4)*4*S);q=canvas(Math.max(1,c-a),Math.max(1,d-b));const g=q.getContext('2d'),mask=()=>g.drawImage(this.masks[i],-a,-b,this.paper.width,this.paper.height)
  g.drawImage(this.paper,-a,-b);g.globalCompositeOperation='color';g.globalAlpha=.7;mask();g.globalCompositeOperation='lighter';g.globalAlpha=.05;mask();g.globalCompositeOperation='destination-in';g.globalAlpha=1;mask()
  q.style.cssText='left:'+a+'px;top:'+b+'px;opacity:0';this.hues.set(i,q);this.ground.append(q);return q
 }
 // A name, painted once with its shadow.
 label(s,size,color){
  const key=s+size+color;let q=this.labels.get(key);if(q)return q;const d=this.d,c=canvas(1,1),g=c.getContext('2d'),font='400 '+size+'px "Game Mono",Menlo,Consolas,monospace';g.font=font;const w=Math.ceil(g.measureText(s).width)+26,h=size+24;c.width=w*d;c.height=h*d
  g.scale(d,d);g.font=font;g.textAlign='center';g.textBaseline='middle';g.shadowColor='#000';g.shadowBlur=10;g.fillStyle=color;g.fillText(s,w/2,h/2);g.fillText(s,w/2,h/2);q={c,w,h};this.labels.set(key,q);return q}
 draw(dt){
  if(!this.el)return;this.time+=dt;if(this.sized!==innerWidth+'x'+innerHeight+'@'+devicePixelRatio){this.size();this.hold()}
  if(this.dirty||(this.land.way.path||null)!==(this.trail?.path||null))this.refresh();this.coast(dt)
  const v=this.view,k=this.shown,still=!!k&&k.x===v.x&&k.y===v.y&&k.k===v.k,d=this.d,mouse=this.at_
  if(!still){let [x,y]=this.screen(0,0);this.ground.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+v.k/S+')';this.shown={x:v.x,y:v.y,k:v.k}}
  // The land under the cursor takes its commander's color.
  let over=null;if(mouse){const [x,z]=this.world(mouse),n=this.id[Math.max(0,Math.min(this.h-1,z/4|0))*this.w+Math.max(0,Math.min(this.w-1,x/4|0))];over=lands[n-1]||null}
  lands.forEach((l,i)=>{const up=l===over&&this.open_.has(l);let a=this.glow.get(l.id)||0;if(!up&&!a)return;a+=((up?1:0)-a)*Math.min(1,dt*(up?5:3.2));if(!up&&a<.01)a=0;this.glow.set(l.id,a);const q=this.hue(i);q.style.opacity=a;q.style.display=a?'':'none'})
  // The marks: with every picture while the sheet moves, else sixty times a second at most.
  if(!still||(this.due=(this.due||0)-dt)<=.001){this.due=1/61;this.marks(mouse)}
  // The cross and what it lies on.
  const u=mouse&&this.under(mouse),pad=!!mouse&&onPad(),t=u&&!u.way?u.text:'',color=u?.color||'#fff4d8',M=this.mark,tip=this.tip
  if(M.hidden===pad)M.hidden=!pad;if(pad)M.style.transform='translate3d('+mouse[0]+'px,'+mouse[1]+'px,0)'
  const said=(u?1:0)+color;if(said!==this.said){this.said=said;M.classList.toggle('on',!!u);M.style.setProperty('--c',color);tip.style.color=color;this.el.classList.toggle('over',!!u)}
  if(t!==this.hint){this.hint=t;tip.textContent=t;this.wide=t?tip.offsetWidth:0}if(t)tip.style.transform='translate3d('+Math.round(Math.max(8,Math.min(this.W-this.wide-8,mouse[0]-this.wide/2)))+'px,'+Math.round(mouse[1]-36)+'px,0)'
  const c=this.down?.moved?'grabbing':u?'pointer':'crosshair';if(c!==this.hand){this.hand=c;this.el.style.cursor=c}
 }
 marks(mouse){
  const g=this.g,d=this.d,v=this.view,t=this.time,land=this.land;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,this.top.width,this.top.height);g.setTransform(d,0,0,d,0,0);g.textAlign='center';g.textBaseline='middle'
  const inside=(x,y,r=40)=>x>-r&&y>-r&&x<this.W+r&&y<this.H+r
  const text=(s,x,y,size,color,a,gap=0)=>{g.globalAlpha=a;g.font='400 '+size+'px "Game Mono",Menlo,Consolas,monospace';g.letterSpacing=gap+'px';g.shadowColor='#000';g.shadowBlur=10;g.fillStyle=color;const w=g.measureText(s).width/2+16;x=Math.max(w,Math.min(this.W-w,x));g.fillText(s,x,y);g.fillText(s,x,y);g.shadowBlur=0;g.letterSpacing='0px'}
  const mark=(x,y,r,c,a,fill)=>{g.globalAlpha=a;g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.72,y);g.lineTo(x,y+r);g.lineTo(x-r*.72,y);g.closePath();if(fill){g.fillStyle=c;g.fill()}else{g.fillStyle='#050707';g.fill();g.strokeStyle=c;g.lineWidth=1.4;g.stroke()}}
  const near=Math.max(0,Math.min(1,(v.k/this.fit-1.7)/1)),p=land.offmap?{x:land.offmap[0],z:land.offmap[1]}:land.player.pos
  // Every village and port has a small roof mark from the start; its name only once you have been there (Jonathan 2026-12-21).
  const roof=(x,y,a)=>{g.globalAlpha=a;g.strokeStyle='#efe6d0';g.lineWidth=1.3;g.beginPath();g.moveTo(x-5.5,y-1);g.lineTo(x,y-6);g.lineTo(x+5.5,y-1);g.stroke();g.strokeRect(x-3.6,y-1,7.2,5)}
  for(const {s,town,known} of this.places){const [x,y]=this.screen(s.x,s.y);if(!inside(x,y,120))continue
   if(town)roof(x,y,known?.85:.45);else{g.globalAlpha=.75;g.fillStyle='#efe6d0';g.fillRect(x-1.6,y-1.6,3.2,3.2)}if(known&&near>.02&&!(mouse&&Math.hypot(x-mouse[0],y-mouse[1])<12)){const q=this.label(s.name,11,'#d9d0ba');g.globalAlpha=near*.85;g.drawImage(q.c,Math.max(3,Math.min(this.W-q.w-3,x-q.w/2)),y-15-q.h/2,q.w,q.h)}}
  // Canoes show themselves once you look closer.
  if(near>.02){g.strokeStyle='#9fb4bb';g.lineWidth=1.3;g.globalAlpha=near*.7;for(const c of this.boats){const [x,y]=this.screen(c[0],c[1]);if(!inside(x,y))continue;g.beginPath();g.arc(x,y-4,6,.5,2.64);g.stroke()}}
  land.informants?.draw(g,this)
  if(!land.fire?.at||this.lit(...land.fire.at))land.fire?.draw?.(g,this,t)
  const T=this.trail;if(T&&state.way){const path=T.path,from=Math.max(0,land.way.at||0),gap=Math.max(1,Math.round(5/(v.k*(path.clear_?1:4))));for(let i=from;i<path.length;i+=gap){if(!T.lit[i])continue;const [x,y]=this.screen(path[i][0],path[i][1]);if(!inside(x,y,6))continue;const wet=path[i][2],beat=Math.pow(.5+.5*Math.sin((i-from)*.16-t*3.2),3);g.globalAlpha=.4+.6*beat;g.fillStyle=wet?'#9fd0e0':'#fff4d8';g.beginPath();g.arc(x,y,wet?1:1.35+.5*beat,0,7);g.fill()}}
  for(const q of this.asks){ // where a Sin was last seen shows even over dark land
   const [x,y]=this.screen(...q.at),on=this.goal?.id===q.id;if(on){g.globalAlpha=.35+.25*Math.sin(t*2.4);g.strokeStyle=q.color;g.lineWidth=1;g.beginPath();g.arc(x,y,13+1.5*Math.sin(t*2.4),0,7);g.stroke()}mark(x,y,on?7:5.5,q.color,on?1:.8,on)}
  drawPoints(g,this,t)
  if(state.way&&this.lit(...state.way)){const [x,y]=this.screen(...state.way);g.strokeStyle='#fff4d8';g.lineWidth=1.5;const r=(t*.55)%1;g.globalAlpha=1-r;g.beginPath();g.arc(x,y,4+20*r,0,7);g.stroke();g.globalAlpha=1;g.beginPath();g.moveTo(x-5,y-5);g.lineTo(x+5,y+5);g.moveTo(x+5,y-5);g.lineTo(x-5,y+5);g.stroke()}
  {const [x,y]=this.screen(p.x,p.z),a=land.player.yaw,t=performance.now()/1000%1.6/1.6;g.save();g.translate(x,y)
   // Where you are: a ring that keeps pulsing out, a dark halo and a big white arrow, so it is found at a glance.
   g.strokeStyle='#e4b65c';g.lineWidth=2;g.globalAlpha=(1-t)*.9;g.beginPath();g.arc(0,0,9+t*26,0,6.283);g.stroke()
   g.globalAlpha=.55;g.fillStyle='#000';g.beginPath();g.arc(0,0,15,0,6.283);g.fill();g.globalAlpha=1;g.strokeStyle='#e4b65c';g.lineWidth=1.5;g.beginPath();g.arc(0,0,15,0,6.283);g.stroke()
   g.rotate(-a+Math.PI);g.shadowColor='#fff';g.shadowBlur=14;g.fillStyle='#fff';g.beginPath();g.moveTo(0,-12);g.lineTo(7.5,8.5);g.lineTo(0,4);g.lineTo(-7.5,8.5);g.closePath();g.fill();g.restore()}
  // A dot speaks alone: the land's own name steps aside while the mouse is on it.
  if(!(mouse&&this.under(mouse)?.dot))for(const l of lands){const a=this.glow.get(l.id)||0;if(a<.03||!this.open_.has(l))continue;const [x,y]=this.screen(...l.label);text(l.name,x,y,Math.min(34,20+v.k*8),'#ff5f4d',a,3+3*(1-a));const who=l.sin?(dead(l)?l.who+' is dead':l.who):'';if(who)text(who,x,y+28,13,'#e9e0cb',a*.8,1)
   // How afraid of you they are here.
   const n=dreadOf(l.id);if(n)text('▮'.repeat(Math.ceil(n/10))+'▯'.repeat(10-Math.ceil(n/10))+'  '+NAMES[step(l.id)],x,y+48,12,'#ff8a78',a*.85,1)}
  g.globalAlpha=1
 }
}
