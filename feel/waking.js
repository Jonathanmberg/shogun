// Where you wake after you died (Jonathan, 2026-12-23: "respawn close to where you died. in the start. after 5 sins the last village you were in").
// Close is quiet ground you could have walked to from where you fell, out of their way. After five dead Sins it is the last village you were in.
// A Sin keeps his own rule: you are back at his ground, and the duel goes on from the part you had reached (game.js wake).
import {state,now} from './state.js'
import {village as plan} from './villages.js'
import {HELD} from './missions.js'
import {sins} from './sins.js'
export const WAKE={
 sins:5,        // from this many dead Sins on it is the last village
 from:24,       // meters between where you fell and where you wake
 best:32,       // what it should be if it can
 to:60,
 least:9,       // on a small island this is far enough
 foes:22,       // nobody who would fight you stands closer to it than this
 camp:30,       // nor is a camp nearer than this
 calm:3,        // seconds before anybody who is already after you moves
 step:2}        // the grid it looks on, meters
const flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function wakings(land){
 const {map,world,fight,player:P}=land,F=()=>state.flags,at=p=>({x:p.pos.x,z:p.pos.z})
 // Dry, level enough to lie on, and nothing standing there. Boards and paving (2) only if there is no ground (1).
 const lie=(x,z)=>{const D=world.deckAt(x,z),h=world.height(x,z),bad=(X,Z)=>!world.deckAt(X,Z)&&(!map.open(X,Z)||map.stop(X,Z));if(h<.4||bad(x,z)||map.ford?.(x,z)||world.inside(x,z,.9))return 0
  for(let i=0;i<6;i++){const a=i*1.047,X=x+Math.sin(a)*1.3,Z=z+Math.cos(a)*1.3;if(bad(X,Z)||Math.abs(world.height(X,Z)-h)>.75)return 0}return D?2:1}
 // Every spot a man reaches on foot from there and can walk back from, two meters at a time, by the rule the feet go by. Never down a wall or into a pit.
 // out.shut: it is a small place with walls round it, not with water.
 const reach=(x,z,to=WAKE.to,S=WAKE.step)=>{let wall=0,wet=0;const n=Math.ceil(to/S)+1,W=2*n+1,seen=new Uint8Array(W*W),out=[],q=[[n,n]],X=i=>x+(i-n)*S,Z=j=>z+(j-n)*S;seen[n*W+n]=1
  for(let h=0;h<q.length;h++){const [i,j]=q[h],px=X(i),pz=Z(j);out.push({x:px,z:pz,d:Math.hypot(px-x,pz-z)})
   for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const I=i+a,J=j+b;if(I<0||J<0||I>=W||J>=W||seen[J*W+I])continue;let ok=true
    for(let k=1,cx=px,cz=pz;k<=4&&ok;k++){const nx=px+a*S*k/4,nz=pz+b*S*k/4;ok=world.can(cx,cz,nx,nz)&&world.can(nx,nz,cx,cz)&&!world.inside(nx,nz,.3)&&Math.abs(world.height(nx,nz)-world.height(cx,cz))<.62*S/2;cx=nx;cz=nz}
    if(ok){seen[J*W+I]=1;q.push([I,J])}else if(map.height(px+a*S,pz+b*S)<-.1)wet++;else wall++}}
  out.shut=out.every(q=>q.d<16)&&wall>wet;return out}
 // Where you fell, or the nearest ground a man can stand on, from r0 meters out.
 const ground=(x,z,r0=0)=>{for(let r=r0;r<70;r+=r<8?1:3)for(let k=0;k<(r?20:1);k++){const X=x+Math.sin(k*.314+r)*r,Z=z+Math.cos(k*.314+r)*r;if((world.deckAt(X,Z)||map.open(X,Z)&&!map.stop(X,Z)&&map.height(X,Z)>-.1)&&!world.inside(X,Z,.35))return [X,Z]}return null}
 // Everybody who would be on you: where he stands, and where he goes back to.
 const foes=()=>[...fight.enemies.filter(e=>e.dead===undefined&&!e.ally&&!(e.fleeing>0)).flatMap(e=>[at(e),...(e.home?[e.home]:[]),...(e.posts||[])]),...sins.filter(s=>!F()['sin:'+s.sin]).map(s=>({x:s.at[0],z:s.at[1]}))]
 const camps=()=>[...(land.encounters?.camps||[]),...(land.uprisings?.camps||[]).map(w=>w.cp||w)].filter(c=>!(F()['clear:'+c.gid]>now()-2))
 // A few spots that are far enough from each other, the best first.
 const few=l=>{const out=[];for(const q of l.sort((a,b)=>a.n-b.n)){if(out.every(o=>Math.hypot(o.x-q.x,o.z-q.z)>9))out.push(q);if(out.length>3)break}return out}
 // Asked for before the place is taken down: walls count.
 const near=(x,z)=>{const E=foes(),C=camps();let all=[]
  // Shut in between walls (a burnt house, a gate that fell behind you): then from the ground outside it.
  for(const r of [0,4,8,13,20]){const g=ground(x,z,r);if(!g)break;const R=reach(...g);if(!R.shut&&(all=R.filter(q=>(q.d=Math.hypot(q.x-x,q.z-z))>=WAKE.least&&q.d<=WAKE.to&&(q.on=lie(q.x,q.z)))).length)break}
  if(!all.length)return []
  const far=all.reduce((m,q)=>Math.max(m,q.d),0),from=Math.min(WAKE.from,far*.8)
  for(const q of all){q.n=Math.abs(q.d-WAKE.best)*.6+(q.d<from?60:0)+(q.on>1?16:0)-(map.road(q.x,q.z)>.35?4:0)+3*map.slope(q.x,q.z);for(const e of E){const d=flat(e,q);if(d<WAKE.foes)q.n+=20+(WAKE.foes-d)*3}for(const c of C){const d=flat(c,q);if(d<WAKE.camp)q.n+=20+(WAKE.camp-d)*2}
   q.yaw=Math.atan2(x-q.x,z-q.z)}
  return few(all)}
 // ---- the last village ----
 const HOME=s=>s?.name==='Hinata'?s:null
 const gone=n=>!!F()['cursed:'+n],theirs=n=>HELD.includes(n)&&!F()['free:'+n]||state.siege?.v===n
 const homes=()=>map.sites.filter(s=>['village','port'].includes(s.icon)&&!gone(s.name))
 const last=()=>{if(state.town&&map.site(state.town)&&!gone(state.town))return state.town
  const l=homes().filter(s=>state.found.includes(s.name)).sort((a,b)=>Math.hypot(a.x-P.pos.x,a.y-P.pos.z)-Math.hypot(b.x-P.pos.x,b.y-P.pos.z));return l[0]?.name||'Aoba Village'}
 const town=()=>{const n=last(),s=map.site(n);if(!s)return []
  // Free: by the well, beside the man with the horse. With soldiers in it, or trouble at the well: outside, on the road that leads in.
  const w=!theirs(n)&&land.riders?.spot(n),in_=w?[{x:w[0]+Math.sin(w[2]+1.57)*2.2,z:w[1]+Math.cos(w[2]+1.57)*2.2,yaw:w[2]+Math.PI,town:n}].filter(q=>map.open(q.x,q.z)&&!map.stop(q.x,q.z)):[]
  const R=plan(n,map),r0=R?.V?.extent||s.r||46,C=camps(),l=[];for(let r=r0+8;r<r0+44;r+=4)for(let k=0;k<36;k++){const a=k*.17453,x=s.x+Math.sin(a)*r,z=s.y+Math.cos(a)*r;if(map.villageAt?.(x,z)||!lie(x,z))continue
   l.push({x,z,town:n,yaw:a+Math.PI,n:Math.abs(r-r0-16)*.4-(map.road(x,z)>.35?14:0)+C.reduce((m,c)=>m+Math.max(0,WAKE.camp-flat(c,{x,z})),0)})}
  return [...in_,...few(l)]}
 // Which village you were in last. (Not in the opening, and not while a film has you somewhere.)
 let look=0,took=null;land.systems.push(dt=>{if(P.boat)took=P.boat.from;else if(!P.dead)took=null;if((look-=dt)>0)return;look=.7;if(!F().prologue||land.quiet||land.staged||P.dead||P.boat)return;const v=map.villageAt?.(P.pos.x,P.pos.z)||HOME(map.where(P.pos.x,P.pos.z));if(v&&map.site(v.name)&&state.town!==v.name)state.town=v.name})
 // The spots to try, best first. Each has x, z, the way you look, and the village if it is one. (took: out on the water it is the shore you came from.)
 const spots=()=>{const l=(state.sins||0)>=WAKE.sins?town():[];return l.length?l:near(...(took||[P.pos.x,P.pos.z]))}
 // Somebody stands too close after all.
 const watched=()=>fight.alive.some(e=>!e.ally&&flat(e.pos,P.pos)<WAKE.foes-5)
 // In how many of twelve directions you can walk away from there.
 const ways=(x,z)=>{let n=0;for(let k=0;k<12;k++){const a=k*.5236;let X=x,Z=z,ok=true;for(let i=1;i<=7&&ok;i++){const nx=x+Math.sin(a)*i*.5,nz=z+Math.cos(a)*i*.5;ok=world.can(X,Z,nx,nz)&&!world.inside(nx,nz,.35);X=nx;Z=nz}if(ok)n++}return n}
 // Now the place is built around you: not in a wall, not behind a market stall, not on top of somebody.
 const settle=()=>{const p={x:P.pos.x,z:P.pos.z},folk=[...land.live.values()].flatMap(c=>c.people||[]);for(let i=0;i<8;i++)world.push(p,.45);if(map.open(p.x,p.z)&&!map.stop(p.x,p.z)){P.pos.x=p.x;P.pos.z=p.z}
  if(ways(P.pos.x,P.pos.z)<9){let best=null;for(const q of reach(P.pos.x,P.pos.z,11,1)){if(!lie(q.x,q.z)||folk.some(f=>flat(f.pos,q)<1.5))continue;const n=ways(q.x,q.z)-q.d*.45;if(!best||n>best.n)best={x:q.x,z:q.z,n}}if(best){P.pos.x=best.x;P.pos.z=best.z}}
  P.pos.y=world.height(P.pos.x,P.pos.z);P.hidden=Math.max(P.hidden||0,WAKE.calm)}
 land.waker={spots,near,town,last,watched,settle}
}
