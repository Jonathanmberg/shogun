// A small boy shows you the way (plan/story-2.md). After every Sin he stands somewhere on the road and walks ahead to the next mission. He never speaks,
// nobody else sees him, and no line in the game says who he is.
import * as THREE from 'three'
import {state} from './state.js'
import {Person,dress} from './people.js'
const V=THREE.Vector3
export const BOY={
 clear:46,          // so far from the mission the last sight of him is
 first:[9,13],      // seconds on the way before you see him the first time
 again:[95,160],    // meters you walk between two sights of him
 ahead:20,          // where he stands when he comes, on the way the wind takes
 keep:[9.5,13.5],   // he keeps about the first distance, whatever your own speed is, and waits when you are farther than the second
 top:7.8,           // his fastest: a little more than yours on an empty road
 near:2.8,          // nearer than this he is not there any more
 walk:[42,70],      // meters he walks with you each time
 most:3}            // times on one way
export const son=()=>({...dress('child',0),robe:'#dde3dd',body:'#77857f',accent:'#a93a2c',hair:'#15110f',steel:'#dfe6e2',trail:'#dfe6e2',size:.62,lite:true})
const rnd=(a,b)=>a+(b-a)*Math.random()
export function boy(land){
 const {player:P,fight,map,effects:fx}=land,o={},B=land.boy={on:null,seen:{}};let wait=rnd(...BOY.first),left=0,t=0,last=null
 const calm=()=>!land.quiet&&!land.apart&&!land.staged&&!land.busy&&!land.shot&&!land.reading&&!land.waking&&!P.dead&&!P.boat&&!P.riding&&!land.hud.foe&&!land.bounty?.duel&&!land.bounty?.on&&!land.lastcut?.on&&!fight.near(P.pos,26)
 // The way must be the way to the mission, also while the wind takes you there by another place: whoever follows something else does not see him.
 const wanted=()=>{const d=land.tale?.now();if(!d||state.track&&state.track!=='tale:'+d.id)return null
  const w=land.way,g=state.way,v=land.via_,to=v&&Math.hypot(v.to[0]-d.at[0],v.to[1]-d.at[1])<14?v.at:null,near=q=>Math.hypot(g[0]-q[0],g[1]-q[1])<14;return w?.path&&!w.hand&&g&&(near(d.at)||to&&near(to))?d:null}
 const go=()=>{const b=B.on;if(!b)return;B.on=null;const q=b.q,i=land.people.indexOf(q);if(i>=0)land.people.splice(i,1);q.remove()}
 const place=s=>{const w=land.way;w.along();w.spot(s,o);if(o.wet||map.height(o.x,o.z)<.4)return null;return {x:o.x,z:o.z}}
 B.come=(d=wanted())=>{
  if(!d||B.on)return null;const w=land.way,c=w.along(),me=c[w.at]||0,end=c[c.length-1],s=Math.min(end-4,me+BOY.ahead);if(s<me+11)return null
  const at=place(s);if(!at||land.world.hidden?.(new V(P.pos.x,P.pos.y+1.4,P.pos.z),new V(at.x,land.world.height(at.x,at.z)+1,at.z)))return null
  const q=new Person(land.scene,land.kit,{name:'',look:son(),x:at.x,z:at.z,yaw:Math.atan2(P.pos.x-at.x,P.pos.z-at.z),brave:true});q.always=true;q.unseen_=true;q.place='boy';q.apart_=true;q.fx.gone.value=1
  const b=B.on={q,d,s,path:w.path,t:0,far:rnd(...BOY.walk),walked:0,gone:0,look:rnd(1,1.5),pace:0,px:P.pos.x,pz:P.pos.z,v:0}
  // He walks in the middle of the way and looks back when you stay behind.
  q.update=function(dt,player,time,wind){
   b.t+=dt;const p=player.pos;b.pace+=(Math.min(7,Math.hypot(p.x-b.px,p.z-b.pz)/Math.max(dt,1e-4))-b.pace)*Math.min(1,dt*5);b.px=p.x;b.pz=p.z;const dx=p.x-this.pos.x,dz=p.z-this.pos.z,D=Math.hypot(dx,dz),face=Math.atan2(dx,dz)
   if(!b.leaving&&(D<BOY.near||!calm()||b.walked>b.far||D>46||land.way.path!==b.path&&Math.hypot(this.pos.x-p.x,this.pos.z-p.z)>30))b.leaving=true
   if(land.way.path&&land.way.path!==b.path){b.path=land.way.path;const c=land.way.along();let best=0,d=1e9;for(let i=0;i<b.path.length;i++){const e=Math.hypot(b.path[i][0]-this.pos.x,b.path[i][1]-this.pos.z);if(e<d){d=e;best=i}}b.s=c[best]}
   const want=b.leaving?1:.06;this.fx.gone.value+=(want-this.fx.gone.value)*(1-Math.exp(-dt*(b.leaving?3.4:2.6)));if(b.leaving&&this.fx.gone.value>.97){b.over=true;return}
   // The way can be gone from one moment to the next (you pressed something else on the map): then so is he.
   if(!land.way.path)b.leaving=true
   b.go=!!land.way.path&&b.t>b.look&&D<BOY.keep[1]+(b.go?3:.5)
   if(b.go){const w=land.way,c=w.along(),ahead=place(Math.min(c[c.length-1],b.s+1.6)),want=Math.max(1.1,Math.min(BOY.top,b.pace+(BOY.keep[0]-D)*.8)),speed=b.v+=(want-b.v)*Math.min(1,dt*7),run=speed>2.3?1:0;this.long_=1+.6*Math.max(0,Math.min(1,(speed-2.6)/4))
    if(!ahead){b.leaving=true}else{const ax=ahead.x-this.pos.x,az=ahead.z-this.pos.z,l=Math.hypot(ax,az)||1;this.locomote(dt,{dir:new V(ax/l,0,az/l),speed,run,sneak:0},undefined,.2);if(l<1.7)b.s+=speed*dt*1.15;b.walked+=speed*dt;if(b.s>=c[c.length-1]-3)b.leaving=true}}
   else{b.v=0;this.locomote(dt,{dir:this.dir,speed:0,run:0,sneak:0},face,.18)}
   this.animate(dt,wind,time)}
  land.people.push(q);B.seen[d.id]=(B.seen[d.id]||0)+1;return b}
 land.systems.push(dt=>{
  const b=B.on;if(b){if(b.over||!land.people.includes(b.q)){go();left=rnd(...BOY.again);last=P.pos.clone()}return}
  if(last){const m=Math.hypot(P.pos.x-last.x,P.pos.z-last.z);if(m<12)left-=m;last.copy(P.pos)}else last=P.pos.clone()
  if((t-=dt)>0)return;t=.5;const d=wanted();if(!d||!calm()){if(!d)wait=Math.max(wait,6);return}
  const n=B.seen[d.id]||0,far=Math.hypot(P.pos.x-d.at[0],P.pos.z-d.at[1])
  if(n>=BOY.most||far<BOY.clear)return;if(!n){if((wait-=.5)>0)return}else if(left>0)return
  if(!B.come(d))left=Math.max(left,8)})
}
