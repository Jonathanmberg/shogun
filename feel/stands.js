// Market stands along the roads (Jonathan, 2026-12-24: "more market stands on roads too"). Three kinds, so that you know from afar which one it is: a food
// cart with a roof, red lanterns and a pot that steams; an old woman under a paper umbrella; a peddler who has set his chest down. They use the same list as
// every shop (shop.js). Prices follow the village next to them. Nobody here talks: there is nothing to say, and nothing to read.
import * as THREE from 'three'
import {state,changed} from './state.js'
import {dress} from './people.js'
import {rand} from './world.js'
import {landAt,dead} from './territories.js'
import {spared} from './lonely.js'
import {seg,sag,chochin,drape,slip,WOOD,DARK,ROPE} from './arenas/craft.js'
import {PLACES as POSTS} from './posts.js'
const V=THREE.Vector3,PI=Math.PI
export const STANDS={many:12,apart:108,village:50,site:22,side:[3.5,5.4],color:'#ffe08a'}
// What each kind sells, and what it adds once his land is safer: its Sin is dead, or the village next to it is free.
const SELLS={
 cart:[['Rice Ball','Linen Bandage','Bitter Root','Sake'],['Prayer Tag','Whetstone']],
 mat:[['Rice Ball','Linen Bandage','Bitter Root','Straw Hat'],['Prayer Tag','Binding Cord']],
 chest:[['Linen Bandage','Whetstone','Ash Powder','Rice Ball'],['Star Iron','Lacquer Plate','Binding Cord','Prayer Tag']]
}
const glow=(b,x,y,z,color)=>b.lamps.push({p:new V(x,y,z).applyMatrix4(b.at),color})
// Six small white triangles with a dark strip: nobody has to be told what that is.
const riceballs=(b,x,y,z,n)=>{for(let i=0;i<n;i++){const u=x+(i%3)*.17,w=z+(i/3|0)*.16;b.add(new THREE.CylinderGeometry(.03,.085,.13,3),'#f1eee2',u,y+.065,w,[0,i*.7,0],.15);b.box(u,y+.005,w+.03,.05,.07,.06,'#1d221e')}}
const jar=(b,x,y,z,s,color)=>{b.add(new THREE.SphereGeometry(.13*s,10,8).scale(1,1.15,1),color,x,y+.14*s,z);b.add(new THREE.CylinderGeometry(.055*s,.07*s,.08*s,9),'#cdbb92',x,y+.3*s,z)}
// ---------------------------------------------------------------- the food cart
function cart(c,r){
 const b=c.b,cloth=['#8e3227','#2f4a78','#6d3a56'][Math.floor(r(1)*3)]
 b.lean(1.2,.6)
 for(const x of [-1.26,1.26]){b.add(new THREE.TorusGeometry(.52,.05,6,22).rotateY(PI/2),'#4a3a2c',x,.55,-.12);b.add(new THREE.CylinderGeometry(.09,.09,.16,10).rotateZ(PI/2),DARK,x,.55,-.12);for(let i=0;i<8;i++){const a=i*PI/4;seg(b,[x,.55,-.12],[x,.55+Math.sin(a)*.5,-.12+Math.cos(a)*.5],.045,'#6a503a')}}
 seg(b,[-1.2,.55,-.12],[1.2,.55,-.12],.07,DARK)
 // The body: boards, a drawer on each side of a grille, a counter that stands out toward the road.
 b.box(0,.6,-.06,2.3,.44,.86,'#5e4531');for(let i=0;i<7;i++)b.box(-1.02+i*.34,.62,.385,.03,.4,.02,DARK);for(const s of [-1,1]){b.box(s*.72,.7,.4,.5,.24,.03,'#77593c');b.box(s*.72,.8,.425,.1,.03,.03,'#b9a06a')}
 b.box(0,1.04,.1,2.62,.06,1.24,'#8a6a45');b.box(0,1.0,.71,2.62,.05,.04,DARK)
 // Roof: four posts, planks, a short curtain cut into five, slips of paper that say what there is.
 for(const x of [-1.12,1.12])for(const z of [-.44,.44])seg(b,[x,1.08,z],[x,2.24,z],.07,WOOD)
 b.roof(3,1.86,.5,2.18,'#514236')
 for(const z of [-.52,.52])b.box(0,2.12,z,2.5,.07,.06,DARK)
 for(let i=0;i<5;i++){const x=-.92+i*.46;b.add(new THREE.PlaneGeometry(.42,.42,3,4),cloth,x,1.92,.6,[.06*Math.sin(i*2+r(2)*6),0,.03*Math.sin(i*3)],.1);b.box(x-.07,1.99,.62,.17,.025,.01,'#efe6cf');b.box(x,1.86,.62,.025,.18,.01,'#efe6cf');if(i%2)b.box(x+.03,1.82,.62,.13,.022,.01,'#efe6cf')}
 for(let i=0;i<4;i++)slip(b,-.62+i*.42,1.6,-.47,{w:.15,h:.36,rz:.05*Math.sin(i*4)})
 // On the counter: a pot over coals, bowls, rice balls on a board, jars. Fish on a string, over all of it.
 b.add(new THREE.CylinderGeometry(.27,.22,.3,14),'#2f3230',-.78,1.24,.1);b.add(new THREE.TorusGeometry(.27,.02,5,16).rotateX(PI/2),'#6c7370',-.78,1.39,.1);b.add(new THREE.CylinderGeometry(.24,.24,.02,14),'#d8a860',-.78,1.375,.1);b.box(-.78,1.07,.1,.42,.05,.42,'#e8722c',[0,0,0],b.lit)
 for(let i=0;i<3;i++)b.add(new THREE.CylinderGeometry(.1,.06,.07,10),i%2?'#c9c2ae':'#7c4a3a',-.3,1.105+i*.055,.42)
 b.box(.22,1.07,.4,.62,.03,.42,'#a5834f');riceballs(b,.05,1.1,.3,6)
 jar(b,.78,1.07,.36,1,'#6a4a38');jar(b,1.04,1.07,.2,1.15,'#4c5a52')
 sag(b,[-1.05,2.04,-.05],[1.05,2.04,-.05],.09,8,.014,ROPE);for(let i=0;i<7;i++)if(i!==3){const x=-.8+i*.27;b.add(new THREE.ConeGeometry(.045,.27,5),['#8c8f86','#a37a4a'][i%2],x,1.83-.03*Math.cos(i-3),-.05,[PI,0,.1*Math.sin(i*5)])}
 for(const s of [-1,1]){chochin(b,s*1.36,1.72,.62,{color:'#ff6a3c',s:1.35});glow(b,s*1.36,1.72,.62,'#ff8a4e')}
 // A bench on the side of the road.
 b.box(0,.38,1.5,1.9,.06,.32,'#7a5c3d');for(const x of [-.78,.78])b.box(x,0,1.5,.07,.38,.26,DARK)
 b.wall(0,-.02,1.36,.6);b.wall(0,1.5,.95,.16)
 const p=b.to(-.1,-1.02),q=c.person({name:'a merchant',look:dress('man',2+Math.floor(r(3)*4),{robe:'#3f4c63',accent:cloth}),x:p.x,z:p.z,yaw:b.angle,work:'Idle_FoldArms_Loop',brave:true})
 // Somebody eating, his back to the road. He came from where you are going.
 if(r(4)<.7){const s=b.to(-.45,1.46),g=c.person({name:'',look:dress('hat',Math.floor(r(5)*8)),x:s.x,z:s.z,yaw:b.angle+PI,work:'Sitting_Idle_Loop',brave:true});c.sits=g}
 let t=0;const up=new V(-.78,1.45,.1).applyMatrix4(b.at);c.tick(dt=>{if((t-=dt)<0){t=.16;c.land.effects.burst(up,{count:1,color:Math.random()<.5?'#aeb8b4':'#7f8a88',speed:.16,up:.5,fall:-.32,life:1.9,size:.075,spread:.1})}})
 return {q,at:b.to(.75,1.98),r:2.1}
}
// ---------------------------------------------------------------- the old woman under her umbrella
function mat(c,r){
 const b=c.b,red=['#9a3428','#2f5b63','#7a5a28'][Math.floor(r(1)*3)]
 drape(b,-1.35,-.75,1.35,.85,'#8d7a50',{step:.3,lift:.045,tint:.16});for(const z of [-.72,.82])drape(b,-1.35,z-.03,1.35,z+.03,'#3a3f34',{step:.3,lift:.052})
 // The umbrella: oiled paper on bamboo ribs, stuck into the ground behind her, leaning over the goods.
 const top=[-.62,2.5,.0],foot=[-.92,-.1,-.62];seg(b,foot,top,.05,'#9a8456')
 const lean=[-.13,0,.1],P=(a,q,y)=>[top[0]+Math.sin(a)*q,top[1]+y,top[2]+Math.cos(a)*q]
 b.add(new THREE.ConeGeometry(1.5,.5,18,2,true),red,top[0],top[1]-.12,top[2],lean,.12);b.add(new THREE.CylinderGeometry(.92,1.02,.012,18,1,true),'#e0d3b0',top[0],top[1]-.2,top[2],lean,.05);b.add(new THREE.CylinderGeometry(.05,.08,.14,8),DARK,top[0],top[1]+.16,top[2])
 for(let i=0;i<18;i+=2){const a=i/18*2*PI;seg(b,[top[0],top[1]+.06,top[2]],P(a,1.46,-.33+.13*Math.cos(a)*1.4-.1*Math.sin(a)*1.4),.018,'#3a2c22')}
 for(let i=0;i<9;i++){const a=i/9*2*PI+.2;seg(b,[top[0]-.02,top[1]-.62,top[2]-.05],P(a,.8,-.22),.014,'#9a8456')}
 // In front of her: trays, on trays leaves, on the leaves what she made this morning.
 for(const [x,k] of [[-.62,0],[.12,1],[.86,2]]){b.box(x,.05,.42,.62,.05,.44,'#7a5c3d');b.box(x,.1,.42,.56,.012,.38,'#46553a')
  if(k===0)riceballs(b,x-.17,.11,.34,6)
  if(k===1)for(let i=0;i<6;i++)b.add(new THREE.CylinderGeometry(.045,.045,.15,9).rotateZ(PI/2),'#ddd6c2',x-.17+(i%2)*.2,.155+(i>3?.07:0),.3+(i>>1)*.1)
  if(k===2)for(let i=0;i<8;i++)seg(b,[x-.2+i*.055,.13,.27+.02*(i%3)],[x-.17+i*.05,.16,.56],.028,i%2?'#7d5a3a':'#5f4a35')}
 for(let i=0;i<3;i++)b.add(new THREE.ConeGeometry(.24,.13,14),'#b09a62',1.02,.12+i*.075,-.28,[0,i,.05*i])
 jar(b,.52,.05,-.36,1.2,'#5b4a3d');jar(b,.24,.05,-.44,.9,'#45555a')
 b.box(-1.16,.05,.2,.26,.18,.2,'#3d3129');b.box(-1.16,.235,.2,.12,.012,.03,'#c9a043')
 // Coals in a clay pot, and a lantern on a stick.
 b.add(new THREE.CylinderGeometry(.19,.14,.24,12),'#4a4039',-.2,.17,-.34);b.add(new THREE.CylinderGeometry(.15,.15,.03,12),'#ff7a30',-.2,.285,-.34,[0,0,0],0,b.lit);glow(b,-.2,.5,-.3,'#ff8a48')
 seg(b,[1.32,0,-.55],[1.42,1.9,-.5],.045,'#6d5a3c');seg(b,[1.42,1.86,-.5],[1.12,1.9,-.38],.03,'#6d5a3c');chochin(b,1.12,1.5,-.38,{color:'#ffb35a',s:1.1});glow(b,1.12,1.5,-.38,'#ffb862')
 b.wall(-.1,.1,1.2,.62)
 const p=b.to(-.55,-.28),q=c.person({name:'a merchant',look:dress('old',1+Math.floor(r(3)*5),{robe:'#6a5a68'}),x:p.x,z:p.z,yaw:b.angle,work:'Sitting_Idle_Loop',brave:true});c.sits2=q
 return {q,at:b.to(0,1.35),r:2}
}
// ---------------------------------------------------------------- the peddler and his chest
function chest(c,r){
 const b=c.b,tone=['#5a3d2a','#4a4436','#5e4a36'][Math.floor(r(1)*3)]
 // The chest stands on its carrying frame: eight drawers, iron corners, a rolled mat and a bundle on top, straw hats at its side.
 b.settle(.5,.4)
 for(const x of [-.4,.4]){seg(b,[x,0,-.5],[x,2.02,-.62],.06,'#8c7148');seg(b,[x,.12,-.5],[x,.12,.1],.05,'#8c7148')}
 b.box(0,.2,-.3,.86,1.34,.44,tone);for(let j=0;j<4;j++)for(const s of [-1,1]){b.box(s*.21,.26+j*.31,-.072,.37,.27,.03,j%2?'#7d5b3c':'#70513a');b.add(new THREE.TorusGeometry(.03,.009,5,10),'#c4a861',s*.21,.4+j*.31,-.045)}
 for(const x of [-.42,.42])for(const y of [.2,1.44])b.box(x,y,-.085,.08,.1,.05,'#55534f')
 b.box(0,1.54,-.3,.92,.05,.5,DARK);b.add(new THREE.CylinderGeometry(.13,.13,1.1,12).rotateZ(PI/2),'#a8935c',0,1.72,-.36);for(const x of [-.36,.36])b.add(new THREE.TorusGeometry(.135,.016,5,14).rotateY(PI/2),'#4a3a2c',x,1.72,-.36)
 b.add(new THREE.SphereGeometry(.24,12,9).scale(1.25,.85,.9),'#39506a',.02,2.0,-.36);b.add(new THREE.ConeGeometry(.07,.16,6),'#39506a',.16,2.24,-.36,[0,0,-.5])
 for(let i=0;i<3;i++)b.add(new THREE.ConeGeometry(.27,.12,16),'#b8a067',.53+i*.05,1.12-i*.02,-.3,[0,0,-PI/2+.12]);for(let i=0;i<2;i++){b.add(new THREE.SphereGeometry(.09,9,7),'#94713e',-.55,.92-i*.24,-.16+i*.05);b.add(new THREE.SphereGeometry(.055,8,6),'#94713e',-.55,1.05-i*.24,-.16+i*.05)}
 // A cloth in the grass with the good things on it.
 drape(b,-.95,.16,.95,1.0,'#2f3b54',{step:.24,lift:.045,tint:.1});for(const z of [.17,.99])drape(b,-.95,z-.02,.95,z+.02,'#c9b98d',{step:.24,lift:.052})
 for(let i=0;i<3;i++)b.box(-.72+i*.02,.06+i*.05,.42,.3,.045,.11,['#8d9796','#7b8685','#98a2a0'][i],[0,.12*i,0]);for(let i=0;i<4;i++)jar(b,-.25+i*.15,.05,.36+.05*(i%2),.55,['#7a4a3a','#4d5a4a','#6b5a3e','#4a4f63'][i])
 for(let i=0;i<4;i++)b.box(.42+(i%2)*.2,.06,.32+(i>>1)*.16,.17,.03,.13,i%3?'#7b1f22':'#1f2426');for(let i=0;i<3;i++)b.add(new THREE.DodecahedronGeometry(.055+.012*i),'#a9bccb',-.62+i*.16,.1,.74);sag(b,[.2,.07,.72],[.78,.07,.78],-.02,6,.03,'#c43a2c')
 // His stick leans on the chest, his lantern hangs on it.
 seg(b,[-.72,0,-.12],[-.66,2.34,-.42],.045,'#8c7148');seg(b,[-.66,2.3,-.41],[-.98,2.38,-.2],.03,'#8c7148');chochin(b,-.98,2.0,-.2,{color:'#ffc06a',s:1.2});glow(b,-.98,1.95,-.15,'#ffc476')
 b.wall(0,-.3,.5,.3);b.wall(0,.58,.95,.36)
 const p=b.to(1.18,-.12),q=c.person({name:'a merchant',look:dress('hat',1+Math.floor(r(3)*6),{robe:'#4d4a3c',accent:'#8c7148'}),x:p.x,z:p.z,yaw:b.angle-.25,work:'Idle_FoldArms_Loop',brave:true})
 return {q,at:b.to(-.1,1.5),r:2.1}
}
const BUILD={cart,mat,chest},KINDS=['cart','mat','chest']
export function stands(land){
 const map=land.map,E=land.encounters,towns=map.sites.filter(s=>['village','port'].includes(s.icon)),cand=[]
 const near=(x,z,x2,z2)=>Math.hypot(x-x2,z-z2)
 // Beside a road, on level ground, away from everything that has its own business there.
 for(const [n,road] of map.roads.entries()){const p=road.points;let run=0
  for(let i=2;i<p.length-2;i++){run+=near(...p[i],...p[i-1]);if(run<11)continue;run=0
   const dx=p[i+1][0]-p[i-1][0],dz=p[i+1][1]-p[i-1][1],L=Math.hypot(dx,dz)||1
   for(const s of rand(n,i,5)<.5?[1,-1]:[-1,1]){let got=null;for(let d=STANDS.side[0];d<=STANDS.side[1]&&!got;d+=.45){const x=p[i][0]-dz/L*s*d,z=p[i][1]+dx/L*s*d;if(map.road(x,z)<.12&&E.ground(x,z,2.5,.12))got=[x,z]}
    if(!got)continue;const [x,z]=got;if(landAt(x,z).id==='shogun'&&x>1700)continue
    if(!map.sites.every(q=>near(x,z,q.x,q.y)>q.r+(towns.includes(q)?STANDS.village:STANDS.site)))continue
    if(!land.defs.every(q=>near(x,z,q.x,q.z)>q.r+8)||!spared(x,z,4)||POSTS.some(q=>q.at.some(a=>near(x,z,a[0],a[1])<22)))continue
    cand.push({x,z,a:Math.atan2(p[i][0]-x,p[i][1]-z),k:rand(n,i,9)});break}}}
 // The first one near where you start, so you meet one early. Then always the free spot farthest from all the others, so that every land gets some.
 const out=[],home=map.site('Aoba Village')||map.site('Hinata');if(!cand.length)return
 const first=cand.map(q=>({q,d:near(q.x,q.z,home.x,home.y)})).filter(q=>q.d>60).sort((a,b)=>a.d-b.d)[0];if(first)out.push(first.q)
 while(out.length<STANDS.many){let best=null,far=STANDS.apart;for(const q of cand){const d=Math.min(...out.map(o=>near(o.x,o.z,q.x,q.z)))+q.k*18;if(d>far){far=d;best=q}}if(!best)break;out.push(best)}
 out.forEach((o,i)=>{o.i=i;o.kind=KINDS[i%3];o.id='stand '+(o.x|0)+','+(o.z|0);o.town=towns.slice().sort((a,b)=>near(o.x,o.z,a.x,a.y)-near(o.x,o.z,b.x,b.y))[0].name
  land.world.clearings.push({x:o.x,y:o.z,r:3.1})
  land.add(o.id,o.x,o.z,5,c=>{
   const r=k=>rand(o.x|0,o.z|0,k);c.at(0,0,o.a);const t=BUILD[o.kind](c,r),[now,more]=SELLS[o.kind]
   c.merchant=t.q;c.use({x:t.at.x,z:t.at.z,r:t.r,label:()=>'Buy',when:()=>t.q.dead===undefined&&!land.fight.near(land.player.pos,12),act:()=>{const safe=dead(landAt(o.x,o.z))||state.flags['free:'+o.town]||state.flags['had:'+o.town];return land.shop(o.town,safe?[...now,...more]:now)}})
   c.tick(()=>{if(!state.flags['met:'+o.id]&&near(land.player.pos.x,land.player.pos.z,o.x,o.z)<15){state.flags['met:'+o.id]=true;changed()}})})})
 // On the map from the moment you have walked up to one.
 land.stands={list:out,met:()=>out.filter(o=>state.flags['met:'+o.id]),STANDS}
}
