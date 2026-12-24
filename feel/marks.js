// A small diamond over every head: red for those who want you dead, white for everyone else.
// One pooled layer of DOM nodes, moved each frame. Hidden by CSS in menus, films and pauses.
import * as THREE from 'three'
// While an action mark (block, dash, Q) shows over a foe, game.js sets e.asked_ and his diamond steps aside so the two never stack.
// occluded(from,to): set by the game; a diamond behind a building is hidden (marked targets still show).
export const view={camera:null,occluded:null}
// The top of a head, wherever it is now: the head bone plus what really sits on it (bare skull, hat, helmet and crest),
// measured from the fighter's own head props, so a mark sits just over a Recruit, a Captain's crest or a Sin's horns alike (QA r4 #2).
const HB=new THREE.Vector3(),BX=new THREE.Box3()
function cap(f,s){
 if(f.capT_-->0)return f.cap_
 f.capT_=45;let c=.25*s
 for(const g of f.props||[])if(g.bone==='head'&&g.visible&&g.children.some(m=>m.visible)){BX.setFromObject(g);if(!BX.isEmpty())c=Math.max(c,BX.max.y-HB.y)}
 return f.cap_=Math.min(c,.9*s)
}
export function crown(f,out){
 if(f.head_===undefined){f.head_=null;f.root?.traverse?.(o=>{if(!f.head_&&o.isBone&&/head/i.test(o.name)&&!/end|top/i.test(o.name))f.head_=o})}
 const s=f.size||1
 if(f.head_&&f.root?.visible!==false){f.head_.getWorldPosition(HB);if(HB.y>f.pos.y+.5&&HB.y<f.pos.y+3.5*s)return out.set(HB.x,HB.y+cap(f,s)+.05*s,HB.z)}
 return out.set(f.pos.x,f.pos.y+1.85*s,f.pos.z)
}
const FAR=42,P=new THREE.Vector3(),pool=[]
let layer=null
const node=i=>{
 if(!layer){layer=document.createElement('div');layer.id='marks';document.body.append(layer)}
 while(pool.length<=i){const d=document.createElement('i');layer.append(d);pool.push(d)}
 return pool[i]
}
const shown=f=>f.root.visible!==false&&!f.hid&&!(f.fx?.gone.value>.6)
export function marks(camera,fight,land){
 view.camera=camera
 // Staged scenes hide the marks (style.css .scene #marks): skip the work too, raycasts included (PERF: the opening).
 if(document.body.classList.contains('scene')){for(const d of pool)if(!d.hidden)d.hidden=true;return}
 const me=fight.player.pos,list=[]
 for(const e of fight.enemies)if(e.dead===undefined&&!e.fake&&!e.unseen_&&!e.remove_&&!(e.lift>.8)&&!e.asked_&&shown(e))list.push([e,e.mark?'foe marked':'foe'])
 for(const a of fight.allies)if(a.dead===undefined&&shown(a))list.push([a,'friend'])
 for(const q of land.people)if(q.shown&&q.dead===undefined&&!q.unseen_&&shown(q))list.push([q,'friend'])
 let n=0
 for(const [f,kind] of list){
  // A foe's mark goes no farther than the fog lets you see him (QA r2a: marks hung over empty road).
  const far=f.pos.distanceTo(me);if(far>(kind==='foe'?30:FAR))continue
  crown(f,P)
  // One look through the buildings per person every eighth frame, staggered.
  if(view.occluded&&kind!=='foe marked'&&(f.mk_=(f.mk_??(Math.random()*8|0))+1)%8===0)f.behind_=view.occluded(camera.position,P)
  if(f.behind_&&kind!=='foe marked')continue
  P.project(camera)
  if(P.z>1||Math.abs(P.x)>1.05||Math.abs(P.y)>1.05)continue
  const d=node(n++),x=(P.x+1)/2*innerWidth,y=(1-P.y)/2*innerHeight-(kind==='friend'?3:5)
  if(d.className!==kind)d.className=kind
  d.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(45deg)`;d.hidden=false;const o=kind!=='foe'?'':String(Math.min(1,Math.max(.15,(30-far)/6)).toFixed(2));if(d.style.opacity!==o)d.style.opacity=o
 }
 for(let i=n;i<pool.length;i++)if(!pool[i].hidden)pool[i].hidden=true
}
