// The story outside the story (Jonathan, 2026-12-22): why it is always dark, told by the dead, and what he thinks when he comes somewhere new.
//  · One ghost for each land. It stands off the road, always looking east. Two questions; when both are answered it is gone.
//    It can stand in three places in its land until you find it in one of them.
//  · His own thoughts: once each, a single line, never in a fight.
// Nothing here is shown without a recording (voice.js): a ghost with no voice is not there at all.
import * as THREE from 'three'
import {state,save,changed} from './state.js'
import {landAt} from './territories.js'
import {rand} from './world.js'
import {dress} from './people.js'
import {beckon} from './ritelight.js'
import {say,files,speaking} from './voice.js'
import {lines} from './lines.js'
const V=THREE.Vector3,text=new Map(lines.map(l=>[l.id,l])),LANDS=['plains','war','cedar','blossom','shore','snow','west','shogun']
const ASK=['What happened here?','Why is it dark?']
const spoken=id=>text.has(id)&&files.has(id)
export function lore(land){
 const {map,fight,player:P,effects:fx,hud,world}=land,E=land.encounters,F=()=>state.flags
 const speak=(id,label)=>{const l=text.get(id);return say({who:l.who,label,text:l.en,file:id})}
 // ---- the dead who talk ----
 const spots={},all=(land.lamps?.wild||[]).map(w=>[w.x,w.z])
 // First strictly, then less so, until every land has its places.
 for(const [far,road,room,camp,tries] of [[17,.3,6,48,9000],[24,.2,4,38,9000],[34,.1,3,30,14000]])for(let i=0;i<tries;i++){const x=40+rand(i,7,91)*(map.width-80),z=40+rand(i,9,93)*(map.depth-80),id=landAt(x,z)?.id;if(!id||(spots[id]||[]).length>=3||all.some(a=>Math.hypot(a[0]-x,a[1]-z)<48)||(spots[id]||[]).some(a=>Math.hypot(a[0]-x,a[1]-z)<92))continue
  // Close enough to a road that you see it from there.
  let near=false;for(let k=0;k<8&&!near;k++)near=map.road(x+Math.sin(k*.785)*far,z+Math.cos(k*.785)*far)>road;if(!near||map.road(x,z)>.1)continue
  if(!map.open(x,z)||!E.ground(x,z,room>4?4:2.5,.6)||!E.clear_(x,z,room)||E.camps.some(c=>Math.hypot(c.x-x,c.z-z)<camp))continue
  (spots[id]||=[]).push([Math.round(x),Math.round(z)]);all.push([x,z])}
 const told=id=>!!F()['ghost:'+id],ready=id=>spoken('ghost_'+id+'_1')&&spoken('ghost_'+id+'_2')
 for(const id of LANDS)(spots[id]||[]).forEach(([x,z],n)=>land.add('ghost '+id+' '+n,x,z,8,c=>{if(told(id)||!ready(id))return
  const woman=text.get('ghost_'+id+'_1').role==='narrator',base=dress(woman?'woman':'old',n+id.length),east=Math.PI/2
  const p=c.person({name:woman?'a dead woman':'a dead man',look:{...base,robe:'#9fb4bd',body:'#66777f',accent:'#cddde4',hat:'#8799a2',rim:'#d5e4ea',hair:'#dce6ea',ghost:true,lite:true},dx:0,dz:0,yaw:east,work:'Idle_No_Loop',brave:true})
  p.fx.gone.value=.25;p.verb='Talk to';const asked=[false,false];let fade=0,spark=0,busy=false
  beckon(land,c,c.X,world.height(c.X,c.Z)+1.3,c.Z,'#9fc4d8',()=>!fade&&!busy,2.2,2.6)
  p.talk=async(t,q)=>{if(fade)return;busy=true;p.goal=Math.atan2(P.pos.x-p.pos.x,P.pos.z-p.pos.z)
   while(asked.includes(false)){const left=[0,1].filter(i=>!asked[i]),k=await t.ask('','',[...left.map(i=>ASK[i]),'Leave']);if(!(k<left.length))break;asked[left[k]]=true;await speak('ghost_'+id+'_'+(left[k]+1),woman?'A dead woman':'A dead man')}
   busy=false;p.goal=east;if(!asked.includes(false)){F()['ghost:'+id]=true;fade=.001;changed();save()}}
  p.talk.does_=true
  c.tick((dt,time)=>{if(p.gone_)return;if(told(id)&&!fade)fade=.001
   if(!fade)p.fx.gone.value=.2+.08*Math.sin(time*1.9)+(Math.random()<.03?.3:0)
   if((spark-=dt)<0&&Math.hypot(P.pos.x-p.pos.x,P.pos.z-p.pos.z)<50){spark=.2;fx.burst(p.pos.clone().setY(p.pos.y+.4+Math.random()*1.4),{count:1,color:'#bcd6e2',speed:.2,up:.5,fall:-.3,life:1.7,size:.07,spread:.4})}
   if(fade){fade+=dt;p.fx.gone.value=Math.min(1,.25+fade/2.6);if(fade>2.6){p.gone_=true;p.root.visible=false;p.talk=null;p.pos.y-=50}}})}))
 // ---- his own thoughts ----
 const quietNow=()=>state.flags.prologue&&!land.over_&&!land.busy&&!land.quiet&&!land.apart&&!land.reading&&!hud.foe&&!land.bounty?.duel&&!(land.bounty?.on&&land.bounty.on.e.pos.distanceTo(P.pos)<50)&&!hud.talking&&!speaking()&&!P.dead&&!fight.near(P.pos,30)&&!fight.enemies.some(e=>e.kneels&&e.dead===undefined)&&!land.staged&&!land.shot&&!P.locked
 const rock=map.sites.find(s=>/rock/i.test(s.name)),near=(s,d)=>s&&Math.hypot(P.pos.x-s.x,P.pos.z-s.y)<d
 let lands_=null,since=0,gap=0,look=1
 const wants=()=>{const id=landAt(P.pos.x,P.pos.z)?.id,at=map.where(P.pos.x,P.pos.z)?.name
  if(at==='Hinata')return 'think_home'
  if(at&&F()['had:'+at]&&!F()['free:'+at])return 'think_late'
  if(near(rock,30))return 'think_rock'
  if(Object.keys(F()).some(k=>k.startsWith('out:'))||F().lamps)if(!F()['thought:think_lamp'])return 'think_lamp'
  if((state.played||0)>2400&&!F()['thought:think_morning']&&!at)return 'think_morning'
  if(id!==lands_){lands_=id;since=0;return null}
  // He is not out there any more.
  if(id==='west'&&F()['sin:Pride'])return null
  return since>5?'think_'+id:null}
 land.systems.push(dt=>{since+=dt;gap-=dt;if((look-=dt)>0)return;look=.6;if(gap>0||!quietNow())return
  const id=wants();if(!id||F()['thought:'+id]||!spoken(id))return
  F()['thought:'+id]=true;gap=45;speak(id)})
 land.lore={spots,wants}
}
