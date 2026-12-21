// A small diamond over every head: red for those who want you dead, white for everyone else.
// One pooled layer of DOM nodes, moved each frame. Hidden by CSS in menus, films and pauses.
import * as THREE from 'three'
export const view={camera:null}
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
 const me=fight.player.pos,list=[]
 for(const e of fight.enemies)if(e.dead===undefined&&!e.fake&&!e.unseen_&&!e.remove_&&!(e.lift>.8)&&shown(e))list.push([e,e.mark?'foe marked':'foe'])
 for(const a of fight.allies)if(a.dead===undefined&&shown(a))list.push([a,'friend'])
 for(const q of land.people)if(q.shown&&q.dead===undefined&&shown(q))list.push([q,'friend'])
 let n=0
 for(const [f,kind] of list){
  if(f.pos.distanceTo(me)>FAR)continue
  P.copy(f.pos);P.y+=(kind==='friend'?2.05:2.25)*f.size;P.project(camera)
  if(P.z>1||Math.abs(P.x)>1.05||Math.abs(P.y)>1.05)continue
  const d=node(n++),x=(P.x+1)/2*innerWidth,y=(1-P.y)/2*innerHeight-(kind==='friend'?6:40)
  if(d.className!==kind)d.className=kind
  d.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(45deg)`;d.hidden=false
 }
 for(let i=n;i<pool.length;i++)if(!pool[i].hidden)pool[i].hidden=true
}
