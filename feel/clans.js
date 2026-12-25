// The clans' story, all over the map. Four clans, five banners each in five different lands, and one who leads them.
// 1. You meet them on the road. The first one who leads a party carries a letter.
// 2. Every banner you cut down has a page of their story nailed to it. No two banners of a clan are held the same way:
//    a camp, people on their knees, one man alone, an empty place that is not empty, a battle with the Shogun's army.
// 3. The fifth page says where the head of the clan stands. It opens with the clash, like every fight worth having.
// 4. On his knees he is yours. Kill him and his art is yours (data.js, the Clans branch). Let him stand and his men are.
import * as THREE from 'three'
import {state,save,changed,learn,grantPoint,note,now} from './state.js'
import {Enemy,ranks,kind,bow} from './enemy.js'
import {CLANS,arm,lord,headRank,smoke} from './clanmen.js'
import {SEATS,HIDES} from './lonely.js'
import {landAt,danger} from './territories.js'
import {LETTERS,carry} from './letters.js'
import {COLORS} from './points.js'
import {dress} from './people.js'
import {glyphs} from './ascii.js'
import {level} from './bounty.js'
import {calm} from './awareness.js'
import {rand} from './world.js'
import * as sfx from './sfx.js'
const V=THREE.Vector3,PI=Math.PI,f=()=>state.flags,flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),pick=a=>a[Math.floor(Math.random()*a.length)]
export const IDS=Object.keys(CLANS)
// The skill each clan pays for at two banners, at four, and with the life of the one who leads it.
export const TAUGHT={Crow:['Carrion','Black Feathers','The Last Shovel'],Ox:['Thick Hide','Iron Rhythm','Anvil'],Fox:['Fox Step','Second Face','Nine Tails'],Eel:['Undertow','Still Water','The Flood']}
// What each of them says before the blades meet, in the middle of it, and last.
export const SAYS={
 Crow:{sign:'墓守',lines:['The Gravedigger: I dug this one for you.','The Gravedigger: Lie down and see if it fits.'],mid:'The Gravedigger: You make a lot of noise for a dead man.',last:'The Gravedigger: It fits me too.'},
 Ox:{sign:'鍛冶',lines:['The Blind Smith: I burned my eyes out at the forge.','The Blind Smith: I hear your heart better without them.'],mid:'The Blind Smith: That blade is mine. I know its voice.',last:'The Blind Smith: That was good steel.'},
 Fox:{sign:'妖狐',lines:['The First Fox: Nobody has seen my face and walked home.','The First Fox: Come closer.'],mid:'The First Fox: Which one of me did you cut?',last:'The First Fox: Did you like it?'},
 Eel:{sign:'水底',lines:['The River Widow: My husband is in this river.','The River Widow: Go down and tell him I am late.'],mid:'The River Widow: Hold your breath.',last:'The River Widow: I am coming.'}}
// You stand on the ground of somebody who only comes when you are looking for him: once, a word about the map.
const hinted=new Set()
export const hint=(land,c,sought,key,r=11)=>{if(hinted.has(key))return;let done=false;c.tick(()=>{if(done||hinted.has(key)||sought()||!f().prologue||land.quiet||land.staged||land.apart||land.fight.near(land.player.pos,16)||Math.hypot(c.X-land.player.pos.x,c.Z-land.player.pos.z)>r)return;done=true;hinted.add(key);land.hud.toast('Nobody is here. Choose this place on your map to look for him.')})}
const LANDS={Crow:['plains','war','blossom','west','shogun'],Ox:['plains','cedar','war','snow','blossom'],Fox:['plains','cedar','shore','snow','west'],Eel:['plains','shore','war','west','cedar']}
const HOME={Crow:'war',Ox:'snow',Fox:'cedar',Eel:'shore'}
const KINDS={Crow:['camp','ambush','kneel','war','one'],Ox:['kneel','camp','one','ambush','war'],Fox:['camp','one','ambush','kneel','war'],Eel:['ambush','kneel','war','camp','one']}
const PAGES={
 Crow:[['A feather, and a note','To the man with the sword,','You leave a lot of them lying there. We noticed.\n\nThe dead on these roads are ours. We carried them before your father was born. You are working in our field, and you have not paid.\n\nFive banners stand where we stand. Come and talk about it.','the Ash Crows'],
  ['Nailed to the first banner','What we were paid,','One coin for each man we put under. That was the Shogun’s price. Four thousand men. He paid for nine hundred.\n\nThe rest, he said, were traitors. Traitors do not get a grave.\n\nWe buried them anyway. That was the first mistake.','[a row of small strokes, three thousand one hundred of them]'],
  ['Nailed to the second banner','What he did about it,','He sent soldiers to dig them up again. He wanted them on poles, all along the road.\n\nWe held the lamps while they dug. He made us count out loud.','[no name]'],
  ['Nailed to the third banner','That winter,','Nobody sold us rice. Nobody would stand near us.\n\nThe old man said: the birds do not starve.\n\nHe was the first. He did not make anybody else do it. We do not talk about that winter.','[no name]'],
  ['Nailed to the fourth banner','Since then,','We take a man before he is dead, if we have to. Theirs, yours. It is all one field.\n\nOnly the old man still digs. One hole every night. He says there are two thousand two hundred left to do.','[no name]'],
  ['Nailed to the last banner','He knows you are coming,','He has dug yours. He took some care over it.\n\nHe is standing beside it, on the field where the first ones went under. He would like to see if it fits.','the Ash Crows']],
 Ox:[['Stamped into a plate of iron','To the one who carries steel,','We know that sword. We know the sound it makes.\n\nWe made it.\n\nPut it down in the road and walk away, and you keep the arm. Five banners. Every man under them has a hammer.','the Iron Oxen'],
  ['Stamped, first plate','The order,','Ten thousand blades in one winter.\n\nThey chained us to the anvils, so that nobody would have to go looking for us. We slept standing. You learn.','[a thumb, pressed into hot iron]'],
  ['Stamped, second plate','When a man died,','they did not open the chain. It took too long. They hung the next man beside him.\n\nI worked eleven days next to my brother. He was good company. He had always been quiet.','[no name]'],
  ['Stamped, third plate','The ore ran out first,','so they brought us other iron. Pots. Ploughs. Nails out of coffins.\n\nThen hinges, from small beds.','[no name]'],
  ['Stamped, fourth plate','One night,','the old man hit the chain and not the blade. One stroke. Then everybody did.\n\nThe guards heard the rhythm change. It was the last thing they heard.\n\nWe kept the chains. We like to know where they are.','[no name]'],
  ['Stamped, the last plate','He went blind at the fire,','but he knows every sword he made by its ring. He says yours is the best of them, and that he is ashamed of it.\n\nBring it back. He is waiting by the great anvil, up in the snow, where they kept us.','the Iron Oxen']],
 Fox:[['Folded into the shape of a fox','To somebody’s father,','We saw you carry something small and put it in the ground. You were very gentle.\n\nNobody did that for us.\n\nFive banners. Come and play.','the White Foxes'],
  ['Folded once','Every year,','the soldiers take the strongest boy. Everybody cries about that boy.\n\nNobody asks about the ones they throw off the cart on the way, because the cart was full.','[a small red paw]'],
  ['Folded twice','We walked behind the wheels,','for nine days. Then there were no wheels.\n\nThere was a shrine with a stone fox. It had a bowl of rice in front of it.\n\nSo the fox was the only one anybody fed.','[a small red paw]'],
  ['Folded three times','We took its face,','and people were kind to us. They leave rice for a fox. They bow to a fox.\n\nWhen a fox stands at the door at night, nobody asks whose child it is.','[a small red paw]'],
  ['Folded four times','Some of us went home,','later. With the mask on. We knocked.\n\nThey put out a bowl and shut the door. They did not know our hands.\n\nWe do not go home any more. We go to other people’s.','[a small red paw]'],
  ['Folded so small it will not open again','The first of us,','has not taken it off for thirty years. She says there is nothing under it now.\n\nShe wants to ask you what your boy was called. She collects them.\n\nShe is where the gates are, in the deep wood.','the White Foxes']],
 Eel:[['Wet paper, tied to a hook','To the man who crosses our water,','You walk over the bridges as if somebody gave them to you.\n\nThere is a village under every one. We charge for the crossing.\n\nFive banners. You owe for all of them.','the Black Eels'],
  ['Wet paper, the first','The Shogun wanted a moat,','so a man came with a string, and drew a line across the valley, over our roofs.\n\nHe was polite. He told us how deep.','[the ink has run]'],
  ['Wet paper, the second','We had until the rice was in,','so we brought it in. They took the rice, and they closed the gate the same evening.\n\nIt does not come like a wave. It comes up through the floor.','[the ink has run]'],
  ['Wet paper, the third','The temple bell','rang for two days under the water.\n\nThen somebody down there stopped ringing it.','[the ink has run]'],
  ['Wet paper, the fourth','You can breathe through a reed,','for as long as you have to. My daughter found that out. She was six.\n\nThe soldiers walked along the bank and counted us. We lay and watched their feet.','[the ink has run]'],
  ['Wet paper, the last','The widow went back down,','every day for a year, to sit with her husband. One day he was not there. She is still angry with him.\n\nShe is by the black water in the south. She will want you to get in.','the Black Eels']]}
const C=id=>((state.clans||={})[id]||={n:0,done:{},head:null})
export const clan=C
export const settled=id=>!!C(id).head,sworn=id=>C(id).head==='sworn',broken=id=>C(id).head==='dead'
for(const id of IDS){COLORS['clan:'+id]=CLANS[id].color;PAGES[id].forEach(([title,to,text,sign],n)=>{LETTERS['clan_'+id+'_'+n]={clan:id,page:n,color:CLANS[id].color,title,to,text,sign,find:n<5?'their next banner':'the one who leads them',line:''}})}
const WHY={camp:'They sit round a fire. One of them leads.',kneel:'They have people on their knees there.',one:'One of them stands there alone.',ambush:'Nobody is there. That is what it looks like.',war:'They are fighting the Shogun’s men there.'}

// A great banner with the sign of the clan on it. It can be cut down.
const cloth={}
const signCells=ch=>{const n=15,c=document.createElement('canvas');c.width=c.height=n*4;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#000';g.fillRect(0,0,n*4,n*4);g.fillStyle='#fff';g.font='bold '+n*3.7+'px "Yuji Syuku","Hiragino Mincho ProN",serif';g.textAlign='center';g.textBaseline='middle';g.fillText(ch,n*2,n*2.1);const d=g.getImageData(0,0,n*4,n*4).data,out=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++){let s=0;for(let j=0;j<4;j++)for(let i=0;i<4;i++)s+=d[((y*4+j)*n*4+x*4+i)*4];if(s/16>92)out.push([x-(n-1)/2,(n-1)/2-y])}return out}
const stuff=id=>{const c=CLANS[id];return cloth[id]||={pole:glyphs(new THREE.MeshStandardMaterial({color:'#4a3a2f',roughness:1}),{cell:[.05,.09],space:'rest',gap:.3}),flag:glyphs(new THREE.MeshBasicMaterial({color:new THREE.Color(c.color).multiplyScalar(.34),side:THREE.DoubleSide}),{cell:[.05,.085],space:'rest',gap:.4}),sign:glyphs(new THREE.MeshBasicMaterial({color:c.color,side:THREE.DoubleSide}),{cell:[.045,.07],space:'rest',gap:.75}),cells:signCells(c.mark)}}
export const signs=()=>IDS.map(id=>()=>stuff(id))
export function banner(land,id,x,z,yaw=0,{h=5.4,down=false}={}){
 const y=land.world.height(x,z),g=new THREE.Group(),M=stuff(id)
 g.position.set(x,y,z);g.rotation.order='YXZ';g.rotation.y=yaw;const pole=new THREE.Mesh(new THREE.CylinderGeometry(.05,.075,h,7).translate(0,h/2,0),M.pole),bar=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.5,6).rotateZ(PI/2).translate(.62,h-.15,0),M.pole)
 const W=1.25,H=h*.62,flag=new THREE.Mesh(new THREE.PlaneGeometry(W,H,8,16).translate(.05+W/2,h-.2-H/2,0),M.flag),s=W/17,sign=new THREE.InstancedMesh(new THREE.BoxGeometry(s*1.04,s*1.04,.02),M.sign,M.cells.length),m=new THREE.Matrix4(),base=flag.geometry.attributes.position.clone()
 M.cells.forEach(([i,j],k)=>sign.setMatrixAt(k,m.makeTranslation(.05+W/2+i*s,h-.95+j*s,0)));for(const q of [pole,bar,flag])q.castShadow=true;g.add(pole,bar,flag,sign);land.scene.add(g)
 let t=0,fall=down?1:0;const lay=k=>{g.rotation.x=k*k*1.5;g.position.y=y+.12*k}
 lay(fall)
 return {g,get down(){return fall>0},cut(){if(!fall)fall=.001;sfx.play('cut_deep',{at:{pos:g.position}})},tick(dt){t+=dt
  if(fall>0&&fall<1){const was=fall;fall=Math.min(1,fall+dt*(.35+1.7*fall));lay(fall);if(fall>=1&&was<1){sfx.play('body_fall',{at:{pos:g.position},volume:.8,rate:.8});land.effects.burst(g.position.clone().add(new V(Math.sin(yaw)*2.5,.2,Math.cos(yaw)*2.5)),{count:50,color:'#a59a86',speed:2.6,life:1,size:.13,spread:1.6});land.fight.shake=.12}}
  if(land.player.pos.distanceTo(g.position)>60)return;const p=flag.geometry.attributes.position,k=fall?0:1;for(let i=0;i<p.count;i++){const u=(base.getX(i)-.05)/W;p.setZ(i,k*.16*u*Math.sin(t*2.6-u*3+base.getY(i)*.9))}p.needsUpdate=true;sign.position.z=k*.08*Math.sin(t*2.6-1.5+h*.8)+.03},
  remove(){land.scene.remove(g);for(const q of g.children)q.geometry.dispose()}}}

export function clans(land){
 const {fight,player:P,effects:fx,hud,map}=land,E=land.encounters,B=E.build,world=()=>land.world,live=()=>!!f().prologue&&!land.quiet&&!land.apart&&!land.staged
 {const spawn=fight.spawn;fight.spawn=function(...a){const e=spawn.apply(this,a);if(e.rank.clan&&!e.rank.head)arm(e,fight);return e}}
 const men=(id,n)=>Array.from({length:n},(_,i)=>CLANS[id].kinds[(i+Math.floor(Math.random()*3))%CLANS[id].kinds.length])
 // ================= where their banners stand =================
 // Placed once, the same in every game: open ground, off the roads, far from everything else.
 // (Everybody you go and look for keeps the land round him to himself: hidden bosses, the men in the armors, the thieves, the seven and the places of the story.
 // The first hour of the game lies between one village, the salt yard and a bridge: no banner of a clan beside that road.)
 let find;const posts={},seats={},taken=[...E.camps.map(c=>[c.x,c.z,46]),...Object.values(HIDES).map(p=>[...p,32]),...[land.wearersAt,land.piecesAt].flatMap(o=>Object.values(o||{})).map(p=>[...p,26]),
  ...land.defs.filter(d=>d.id.startsWith('sin:')).map(d=>[d.x,d.z,58]),...(land.tale?.defs||[]).map(d=>[...d.at,46])]
 // (Never on a small island: nobody should need a boat for them. And never near the first village: the road there is the first thing you walk.)
 {const grid={},W=land.way,home=land.defs.find(d=>d.id==='Karasawa'),big=(x,z)=>(!W?.isle||W.isle.size[W.isleAt(x,z)]>2500)&&!(home&&Math.hypot(x-home.x,z-home.z)<112);for(let x=36;x<map.width-36;x+=17)for(let z=36;z<map.depth-36;z+=17){const X=x+(rand(x,z,71)-.5)*11,Z=z+(rand(x,z,72)-.5)*11;if(big(X,Z))(grid[landAt(X,Z).id]||=[]).push({x:X,z:Z,k:rand(x,z,73)})}
  for(const l in grid)grid[l].sort((a,b)=>a.k-b.k)
  const fits=(q,R)=>q['ok'+R]??=E.clear_(q.x,q.z,R)&&E.ground(q.x,q.z,R,.15),left=(q,slack,apart)=>Math.min(...taken.map(([x,z,r])=>Math.hypot(x-q.x,z-q.z)-(r+apart)*slack))
  // As far from everything as he wants to be. Where a land has no such place, the loneliest one it has.
  find=(l,R,apart)=>{const g=(grid[l]||[]).filter(q=>!q.used),take=q=>{q.used=true;taken.push([q.x,q.z,R]);return [q.x,q.z]};for(const slack of [1,.6]){const q=g.find(q=>left(q,slack,apart)>=0&&fits(q,R));if(q)return take(q)}
   let best=null,far=0;for(const c of g)for(const [i,j] of [[0,0],[6,0],[-6,0],[0,6],[0,-6],[6,6],[-6,6],[6,-6],[-6,-6]]){const q={x:c.x+i,z:c.z+j},d=left(q,.35,apart);if(d>far&&landAt(q.x,q.z).id===l&&fits(q,R)){far=d;best=q}}return best&&take(best)}
  // The one who leads them stands on ground that was kept for him.
  for(const id of IDS){seats[id]=SEATS[id];taken.push([...SEATS[id],26])}
  for(let i=0;i<5;i++)for(const id of IDS){let l=LANDS[id][i],at=find(l,8.5,62);if(!at)for(const o of [...LANDS[id],'plains','war','blossom','west','shore','snow','cedar'])if(at=find(o,8.5,31)||find(o,7,19)){l=o;break}if(at)(posts[id]||=[]).push({clan:id,i,land:l,type:KINDS[id][i],x:at[0],z:at[1],a:rand(at[0]|0,at[1]|0,5)*6.283})}
  for(const id of IDS){posts[id].sort((a,b)=>danger(a.x,a.z)-danger(b.x,b.z));for(const p of posts[id]){p.id='clan '+id+' '+p.i;land.world.clearings.push({x:p.x,y:p.z,r:9.5})}if(seats[id])land.world.clearings.push({x:seats[id][0],y:seats[id][1],r:14})}
  // Some of the fires by the road are theirs.
  let k=0;for(const c of E.camps)if(!c.sin&&!c.letter&&rand(c.x|0,c.z|0,31)<.42){const ok=IDS.filter(id=>LANDS[id].includes(c.land)||HOME[id]===c.land);if(ok.length)c.clan=ok[k++%ok.length]}}
 const left=id=>posts[id].filter(p=>!C(id).done[p.i]),next=id=>{const l=left(id);return l.length?l.reduce((a,b)=>Math.hypot(a.x-P.pos.x,a.z-P.pos.z)<Math.hypot(b.x-P.pos.x,b.z-P.pos.z)?a:b):null}
 const known=id=>!!C(id).known
 const meet=id=>{const c=C(id);if(c.known)return;c.known=true;note(CLANS[id].name,'They have five banners. Cut them down and the one who leads them has to come out.');changed();save()}
 const cur=()=>String(state.track).startsWith('clan:')?state.track.slice(5):null
 // What the map shows of them (points.js): the nearest banner; all of them, once they are what you are after; then the seat.
 const points=()=>{const out=[];for(const id of IDS){if(!known(id)||settled(id))continue;const c=CLANS[id],l=left(id),m=['clan:'+id]
  if(!l.length||C(id).n>=5){if(seats[id])out.push(['clanhead:'+id,'clan',seats[id],c.head,m]);continue}
  for(const p of cur()===id?l:[next(id)])out.push(['clanpost:'+id+p.i,'clan',[p.x,p.z],'A banner of the '+c.name,m])}return out}
 const mission=m=>{const id=m.slice(5),c=CLANS[id];if(!c||!known(id)||settled(id))return null;const p=C(id).n<5&&next(id)
  return p?{id:'clanpost:'+id+p.i,at:[p.x,p.z],color:c.color,text:'Cut down a banner of the '+c.name,why:WHY[p.type]+' '+C(id).n+' of 5.'}:seats[id]&&{id:'clanhead:'+id,at:seats[id],color:c.color,text:'Face '+c.head.replace(/^The/,'the'),why:'All five banners are down.'}}
 const step=L=>{const id=L.clan;if(settled(id))return {done:broken(id)?'Dead':'Sworn to you'};if(L.page<C(id).n)return {done:'Read'};const m=mission('clan:'+id);return m?{find:L.find,at:m.at}:{done:'Read'}}
 land.clans={find,posts,seats,points,mission,step,meet,men,sworn,broken,settled,next,C,CLANS,IDS,banner,ally:id=>sworn(id),
  // Who sits at a camp of theirs (encounters.js camp).
  camp:c=>c.clan&&!broken(c.clan)?c.clan:null}
 for(const id of IDS)carry('clan_'+id+'_0','Tied to his wrist.')
 const page=async(id,n)=>{meet(id);await land.paper('clan_'+id+'_'+n)}

 // ================= a banner =================
 for(const id of IDS)for(const p of posts[id])land.add(p.id,p.x,p.z,9,c=>post(c,p))
 const props=(c,id,p)=>{const b=c.b,r=k=>rand(p.x|0,p.z|0,k),ring=(k,m)=>{const a=p.a+k;return [Math.cos(a)*m,Math.sin(a)*m,a]}
  if(id==='Crow'){for(let i=0;i<7;i++){const [x,z]=ring(i*.9+.3,5.6+1.6*r(i));c.at(x,z,r(i+9)*6).box(0,-.05,0,.8,.28,1.8,'#4f473c');b.add(new THREE.CylinderGeometry(.02,.02,1.1,5),'#8a8f98',.1,.6,-.7,[.15,0,.1])}for(let i=0;i<3;i++){const [x,z]=ring(i*2.1,7.4);c.at(x,z).post(0,0,3.4,.07,'#3d3129');for(let j=0;j<6;j++)b.add(new THREE.ConeGeometry(.05,.5,4),'#2a2d36',.12*Math.sin(j*2),2.9-.25*j,.12*Math.cos(j*2),[2.8,j,0])}}
  if(id==='Ox'){const [x,z]=ring(1.2,5);c.at(x,z,r(1)*6).anvil();for(let i=0;i<3;i++){const [x,z,a]=ring(2.4+i*1.3,6.4);c.at(x,z,-a).crates(3);for(let j=0;j<5;j++)b.add(new THREE.TorusGeometry(.13,.035,6,10),'#7d848c',.9+.2*j,.1,.3*Math.sin(j*2),[PI/2*(j%2),j,0])}for(let i=0;i<2;i++){const [x,z]=ring(i*3+.4,7);c.at(x,z).post(0,0,2.2,.13,'#50555b')}}
  // One gate. Three behind each other looked like a mistake (Jonathan, 2026-12-24).
  if(id==='Fox'){{const [x,z,a]=ring(PI/2,6.4);c.at(x,z,-a+PI/2).torii(3,3.2)}for(let i=0;i<5;i++){const [x,z]=ring(i*1.25+2.6,6.2+r(i));c.at(x,z,i*2).post(0,0,1.5,.05,'#4a3a2f');b.add(new THREE.SphereGeometry(.16,10,8).scale(1,1.15,.6),'#efe7d8',0,1.55,.05,[0,0,0],.1,b.lit);for(const s of [1,-1])b.add(new THREE.ConeGeometry(.05,.18,4),'#efe7d8',s*.1,1.76,.05,[0,0,-s*.2],.1,b.lit)}}
  if(id==='Eel'){for(let i=0;i<4;i++){const [x,z,a]=ring(i*1.5+.5,6.6);c.at(x,z,-a).post(-1,0,2.1,.06,'#4b4a3a');b.post(1,0,2.1,.06,'#4b4a3a');b.box(0,1.9,0,2.2,.06,.06,'#4b4a3a');for(let j=0;j<7;j++)b.add(new THREE.CylinderGeometry(.018,.012,1.1+.4*r(j+i),5),j%2?'#2f4a4c':'#5f6a4c',-.85+.28*j,1.3,0,[.08*Math.sin(j),0,0])}for(let i=0;i<3;i++){const [x,z]=ring(i*2+1,5.2);c.at(x,z,i).add(new THREE.CylinderGeometry(.34,.4,.75,10),'#3f5450',0,.37,0)}}}
 const kneeler=(c,x,z,yaw,i)=>{const k=pick(['man','woman','old','man','child']),q=B.villager(c,k,i,{dx:x,dz:z,yaw,work:'Fixing_Kneeling'});q.bound=true;q.kind__=k;return q}
 function post(c,p){
  const id=p.clan,K=CLANS[id],S=C(id),done=()=>!!S.done[p.i],dead=settled(id);props(c,id,p)
  const flag=banner(land,id,p.x+Math.sin(p.a)*-1.2,p.z+Math.cos(p.a)*-1.2,p.a,{down:done()||broken(id)});c.tick(dt=>flag.tick(dt));const was=c.onLeave;c.onLeave=()=>{was?.();flag.remove()}
  if(p.type!=='ambush'||done())E.fireAt(c,p.x+Math.cos(p.a)*3,p.z-Math.sin(p.a)*3,{embers:done(),size:.9});if(done()||dead)return
  let ready=false,g=null;const cut=async()=>{if(flag.down)return;flag.cut();S.done[p.i]=true;S.n++;land.dread?.add(6,'banner');state.coins+=30;hud.float('+30 coins');changed();save();await new Promise(r=>land.timers.push({t:1.5,r}))
   if(S.n===2||S.n===4){hud.toast('You know how they fight. '+TAUGHT[id][S.n/2-1]+' can be learned.')}
   if(!P.dead)await page(id,S.n);if(S.n===5)grantPoint(2,'Their banners are down.')}
  c.use({x:flag.g.position.x,z:flag.g.position.z,r:2.6,label:()=>'Cut the banner down',when:()=>(ready||p.type==='ambush'&&!g)&&!flag.down,act:()=>p.type==='ambush'&&!ready?spring():cut()})
  const won=()=>{ready=true;meet(id)}
  const ring=(n,m,o=0)=>Array.from({length:n},(_,i)=>{const a=p.a+o+i/n*6.283;return [Math.cos(a)*m,Math.sin(a)*m,Math.atan2(-Math.cos(a),-Math.sin(a))]})
  const lead=o=>[K.champion,Math.sin(p.a)*1.6,Math.cos(p.a)*1.6,{yaw:p.a,facing:p.a,...o}]
  if(p.type==='camp'){const l=ring(5,3.6,.4);g=c.group('clanpost '+id+p.i,[...men(id,5).map((k,i)=>[k,l[i][0],l[i][1],{yaw:l[i][2],facing:l[i][2]}]),lead()],{again:.6,reward:won});if(!g)ready=true}
  else if(p.type==='kneel'){const n=3+(rand(p.i,7,1)>.5),l=ring(n,2.6,.2),who=l.map(([x,z,a],i)=>kneeler(c,x+Math.cos(p.a)*-2.6,z+Math.sin(p.a)*2.6,a,i+p.i)),out=ring(4,5.4,.7)
   g=c.group('clanpost '+id+p.i,[...men(id,4).map((k,i)=>[k,out[i][0],out[i][1],{yaw:out[i][2],facing:out[i][2]}]),lead()],{again:.6,reward:()=>{won();const alive=who.filter(q=>q.dead===undefined);alive.forEach((q,i)=>i?land.timers.push({t:1+i*.6,r:()=>{q.stop?.(.3);B.flee(q,q.kind__)}}):B.thank(q,q.kind__))}});if(!g){ready=true;for(const q of who){q.root.visible=false;for(const m of q.props)m.visible=false}}}
  else if(p.type==='one')stander(c,{x:p.x+Math.sin(p.a)*1.4,z:p.z+Math.cos(p.a)*1.4,id,make:()=>fight.spawn(K.champion,p.x+Math.sin(p.a)*1.4,p.z+Math.cos(p.a)*1.4,{aware:false,yaw:p.a}),begin:e=>{e.hp=Math.min(e.hp,e.max)},end:won})
  else if(p.type==='war'){g=true;clanwar(c,{id,x:p.x,z:p.z,a:p.a,gid:'clanpost '+id+p.i,mine:4,theirs:4,lead:true,done:won})}
  // Nobody here. A few dead soldiers, a cold fire, and the banner.
  function spring(){g=true;sfx.play('knife',{at:P,volume:.7});const l=ring(6,7.2,.3),q=c.group('clanpost '+id+p.i,[...men(id,5),K.champion].map((k,i)=>[k,l[i][0],l[i][1],{aware:true}]),{again:0,reward:won});if(!q||q.done){won();cut();return}hud.toast('It was never empty.');for(const [i,e] of q.members.entries()){e.fadeIn=1;e.wait=1+i*.35;smoke(fight,e,40)}}
  if(p.type==='ambush'){for(let i=0;i<4;i++){const [x,z]=ring(4,3+i*.5,.9)[i],q=c.person({name:'',look:dress('man',i+3,{robe:'#363b47',body:'#17181d'}),dx:x,dz:z,yaw:i*1.9,brave:true});q.bound=true;q.dead=9;q.play(LYING)}}
 }
 const LYING={...bow(900),segments:[[900,'Death01',2.38,2.39]],length:900,stay:true,bow:false,grip:0,fade:0}

 // ================= one who waits for you =================
 // He stands. When you are close enough both of you take your marks, and it opens with the clash.
 // when: he is only there while this is true (Jonathan, 2026-12-24: "have that mission active and cant just stumble upon them").
 // from: the first time he comes out of the dark so many meters behind his place, and walks up to you. mid: {x,z}, the middle of his ground.
 // face.lines: what he says the first time, filmed (stare.js). Without lines he is only looked at.
 function stander(c,{x,z,id,make,begin,end,far=34,guard,face,when,from,mid}){
  let e=null,on=false,over=false,cool=0,drawn=false;const W=()=>land.world,set=(X,Z)=>{e.pos.set(X,W().height(X,Z),Z);e.sure=null},round=(R,a,ok)=>{for(const k of [0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,PI]){const X=x+Math.sin(a+k)*R,Z=z+Math.cos(a+k)*R;if(W().open(X,Z)&&ok(X,Z))return [X,Z]}return null}
  const put=()=>{e=make();e.noCounter=true;e.sign_=face?.sign;on=drawn=false;let walks=false
    // Until the two of you have drawn he takes everything on his blade (Jonathan: "i killed him in 1 hit").
    {const me=e,hit=me.struck;me.struck=function(...a){return drawn||me!==e?hit.apply(this,a):'blocked'}}
    if(when){
     const a=Math.atan2(x-P.pos.x,z-P.pos.z),q=from&&!f()['met:'+face?.key]?round(from,a,()=>true):Math.hypot(x-P.pos.x,z-P.pos.z)<6?round(7,a,(X,Z)=>Math.hypot(X-P.pos.x,Z-P.pos.z)>6):null;if(q){set(...q);walks=true}
     e.yaw=e.goal=e.headYaw=Math.atan2(P.pos.x-e.pos.x,P.pos.z-e.pos.z);e.fadeIn=1;for(const q of e.cloths)q.first=true}
    e.patrol=function(dt){const d=P.pos.clone().sub(this.pos).setY(0),l=d.length(),near=l<30,go=walks&&l>7.4&&l<46;this.locomote(dt,{dir:go?d.clone().divideScalar(l):this.dir,speed:go?1.6:0,run:0,sneak:0},near||go?Math.atan2(d.x,d.z):this.yaw,.12)}
    e.onFall=()=>{if(over)return;over=true;hud.boss(null);end(e)}}
  const drop=()=>{if(e){const i=fight.enemies.indexOf(e);if(i>=0){e.remove();fight.enemies.splice(i,1)}if(hud.foe===e)hud.boss(null)}e=null}
  if(!when||when())put();const was=c.onLeave;c.onLeave=()=>{was?.();drop()}
  c.tick(dt=>{if(over)return;cool-=dt
   // You are not looking for him any more: he goes.
   if(when&&!on&&!when()){if(e&&fight.enemies.includes(e)&&e.dead===undefined){fx.burst(fight.chest(e),{count:80,color:e.rank.look?.body||'#8d8c86',speed:3.4,fall:-.4,life:1,size:.13,spread:.7});drop()}return}
   if(!e||!fight.enemies.includes(e)&&e.dead===undefined){if(!P.dead&&!over&&cool<0&&(!when||live()))put();return}
   if(P.dead||!live())return;const d=flat(e.pos,P.pos)
   if(!on){if(e.aware){e.aware=false;e.alarm=0;e.spot_=null}if(d<8.5&&!P.boat&&!land.busy&&!land.shot&&!P.move&&!fight.near(P.pos,12)&&!hud.foe){on=true;if(id)meet(id);const me=e,clash=filmed=>{if(e!==me||e.dead!==undefined||P.dead){on=false;return}let now=true;const ok=land.bounty.clash(e,{guard:guard||CLANS[id].guard,cut:filmed,at:filmed?undefined:mid,take:e.take_,cost:e.cost_,done:()=>{if(now||e!==me||e.dead!==undefined)return;drawn=true;delete e.patrol;if(e.move)e.stop(.15);e.draw(true);e.aware=true;e.alarm=1;e.wait=.5;begin(e);hud.boss(e)}});now=false;if(!ok)on=false}
     // You see who he is, with his letters beside him (stare.js): the first time all of it, after that only a short look. That is how you know it is a boss.
     if(face){const met=f()['met:'+face.key];f()['met:'+face.key]=true;(!met&&face.lines?.length?land.stare.talk(e,face.lines,{gap:6.2,at:mid,...face}):land.stare.show(e,{gap:5.8,at:mid,...face,...(met&&{seconds:1.4})})).then(clash)}else clash()}return}
   if(e.aware&&d>far&&!e.kneels){drop();cool=2}
   if(e.kneels&&hud.foe===e)hud.boss(null)})
  return {get e(){return e}}}

 // ================= the one who leads =================
 for(const id of IDS)if(seats[id]){const [X,Z]=seats[id];land.add('clan seat '+id,X,Z,14,c=>seat(c,id))}
 function seat(c,id){
  const b=c.b,open=C(id).n>=5&&!settled(id),r=k=>rand(c.X|0,c.Z|0,k),around=(n,m,fn,o=0)=>{for(let i=0;i<n;i++){const a=o+i/n*6.283;fn(Math.cos(a)*m,Math.sin(a)*m,a,i)}}
  if(id==='Crow'){for(let i=0;i<34;i++){const a=i*2.4,m=9.4+.17*i;c.at(Math.cos(a)*m,Math.sin(a)*m,a).box(0,-.05,0,.75,.24,1.7,'#51483c');if(i%2)b.add(new THREE.BoxGeometry(.05,1,.02),'#98a1ab',0,.5,-.75,[.12*Math.sin(i),0,.16*Math.cos(i*3)])}
   // Yours: open, square, and exactly your length.
   c.at(0,-8.6,0).box(0,.01,0,1,.03,2.1,'#0a0908');for(const s of [1,-1])b.box(s*.75,0,0,.5,.35,2.3,'#4f473c');b.post(0,-1.5,1.2,.06,'#6b5136')}
  if(id==='Ox'){c.at(0,-9,0).box(0,0,0,3.4,1.1,1.5,'#3f454c');b.box(0,1.1,0,4.4,.55,1.9,'#59616a');b.add(new THREE.ConeGeometry(.6,2,8).rotateZ(PI/2),'#59616a',-3.1,1.38,0);around(8,11.5,(x,z,a)=>{c.at(x,z,-a).post(0,0,3.2,.15,'#50555b');for(let j=0;j<7;j++)b.add(new THREE.TorusGeometry(.13,.035,6,10),'#8b9097',.05*Math.sin(j),2.9-.2*j,.12,[0,PI/2*(j%2),0])});E.fireAt(c,c.X+5,c.Z-8,{size:1.5});E.fireAt(c,c.X-5,c.Z-8,{size:1.5})}
  if(id==='Fox'){around(9,11.6,(x,z,a)=>c.at(x,z,-a+PI/2).torii(3,3.5));around(9,9.8,(x,z,a)=>c.at(x,z,-a).stoneLamp(true),.35);c.at(0,-9.2,0).box(0,0,0,1.2,1,1.2,'#7b7a74');b.add(new THREE.SphereGeometry(.42,12,10).scale(1,1.3,1),'#a5a49c',0,1.5,0);b.add(new THREE.SphereGeometry(.27,12,10),'#a5a49c',0,2.15,.18);for(const s of [1,-1])b.add(new THREE.ConeGeometry(.09,.3,4),'#a5a49c',s*.15,2.45,.12);b.box(0,0,1.1,.5,.18,.5,'#5a3f34')}
  if(id==='Eel'){around(26,11.8,(x,z,a,i)=>{c.at(x,z,a);for(let j=0;j<5;j++)b.add(new THREE.CylinderGeometry(.02,.03,2+.7*r(i+j),4),j%2?'#5f6a4c':'#46553f',.25*Math.sin(j*2+i),1.1,.25*Math.cos(j*2+i),[.1*Math.sin(i+j),0,.1*Math.cos(i*j)])});c.at(0,-8.8,.1).box(0,0,0,4.2,.5,2.6,'#3d3a33');b.roof(4.8,3.4,1.5,.55,'#4b4a40');b.box(0,.9,1.4,.5,.6,.06,'#131a1b')}
  const flag=banner(land,id,c.X+3.4,c.Z-9.6,.1,{h:6.4,down:broken(id)});c.tick(dt=>flag.tick(dt));const was=c.onLeave;c.onLeave=()=>{was?.();flag.remove()}
  // Sworn: his fire burns, and you can lie down by it.
  if(sworn(id)){E.fireAt(c,c.X,c.Z,{});const l=[[2.3,0,-PI/2],[-1.6,1.7,2.4],[-1.4,-1.9,.6]];l.forEach(([x,z,a],i)=>friend(c,id,i,x,z,a,i===0?'Sitting_Talking_Loop':'Sitting_Idle_Loop'));c.use({dx:0,dz:2.2,r:2.4,label:()=>'Rest by their fire',when:()=>!fight.near(P.pos,20),act:()=>land.rest()});return}
  if(!open)return
  const S=C(id);let boss=null
  if(!f()['met:'+id])hint(land,c,()=>state.track==='clan:'+id,'clan:'+id)
  const st=stander(c,{x:c.X,z:c.Z-3,id,far:40,when:()=>state.track==='clan:'+id,mid:{x:c.X,z:c.Z},face:{key:id,sign:SAYS[id].sign,name:CLANS[id].head,title:'Head of the '+CLANS[id].name,lines:SAYS[id].lines},make:()=>{const n=level(),e=fight.spawn(headRank(id,n),c.X,c.Z-3,{aware:false,danger:0,yaw:0});e.home=new V(c.X,e.pos.y,c.Z);e.worn_=.15;e.word=l=>{const i=l.indexOf(': ');hud.sub(l.slice(0,i),l.slice(i+2),3.6)};e.damage=b=>(b?.big?1.4:1.05)*(.95+.05*n);boss=e;e.sworn_=()=>swear(e);land.lastcut?.arm(e,{words:[SAYS[id].last]});return e},begin:e=>lord(e,fight,level(),[SAYS[id].mid]),
   end:e=>{S.head='dead';flag.cut();const art=TAUGHT[id][2];learn(art,true);grantPoint(3,CLANS[id].head+' is dead.');hud.float(art);land.dread?.add(20,'clan');note(CLANS[id].name,'I killed the one who led them. I took what '+(id==='Fox'||id==='Eel'?'she':'he')+' knew.');fate(id)}})
  // Let stand: on his feet, one bow, and his men are yours.
  const swear=e=>{if(!e.kneels||S.head)return;e.kneels=false;S.head='sworn';hud.boss(null);e.stop?.(.2);e.aware=false;e.wait=1e9;e.held_by=true;e.patrol=function(dt){this.speed=0;this.goal=Math.atan2(P.pos.x-this.pos.x,P.pos.z-this.pos.z);this.look(dt,.15);this.tick(dt)}
   land.timers.push({t:.5,r:()=>{e.draw(false);e.play(bow(2.1));sfx.play('step_dirt',{at:e})}});land.timers.push({t:3,r:()=>{smoke(fight,e,110);const i=fight.enemies.indexOf(e);if(i>=0){e.remove();fight.enemies.splice(i,1)}
    grantPoint(1,'The '+CLANS[id].name+' fight for you now.');note(CLANS[id].name,'I let the one who led them stand. When it goes badly for me, they come.');fate(id);land.refresh('clan seat '+id)}});return true}
 }
 const fate=id=>{if(cur()===id)state.track=null;for(const c of E.camps)if(c.clan===id&&land.live.has(c.id)&&Math.hypot(c.x-P.pos.x,c.z-P.pos.z)>50)land.refresh(c.id);land.lastGoal=null;changed();land.goalNow();save()}
 const friend=(c,id,i,dx,dz,yaw,work)=>{const r=ranks[kind[CLANS[id].kinds[i%CLANS[id].kinds.length]]];return c.person({name:'',look:r.look,dx,dz,yaw,work,brave:true})}
 land.clans.friend=friend

 // ================= clan against army =================
 // Both sides are your enemies. They would rather kill each other, until you cut one of them.
 function clanwar(c,{id,x,z,a,gid,mine=4,theirs=4,lead,done}){
  const side=[Math.cos(a),-Math.sin(a)],L=[],pool=B.pool(x,z),row=(n,s,k)=>{for(let i=0;i<n;i++){const u=(i-(n-1)/2)*1.7;L.push([k(i),x-c.X+side[0]*u+Math.sin(a)*1.7*s,z-c.Z+side[1]*u+Math.cos(a)*1.7*s,{yaw:s>0?a+PI:a,aware:true}])}}
  const M=men(id,mine);if(lead)M[0]=CLANS[id].champion;row(mine,-1,i=>M[i]);row(theirs,1,i=>pool[(i+1)%pool.length])
  const g=c.group(gid,L,{again:lead?.6:0,reward:()=>done?.()});if(!g){done?.();return null}
  const A=g.members.slice(0,mine),F=g.members.slice(mine),other=e=>A.includes(e)?F:A,left=l=>l.filter(e=>e.dead===undefined&&!e.kneels&&!(e.fleeing>0))
  for(const [i,e] of g.members.entries()){e.war_=true;e.awareSeen_=e.engaged_=true;e.wait=.3+Math.random();e.lastHp_=e.hp;const o=other(e);e.foe=o[i%o.length];if(!e.rank.captain){e.hp=e.max=e.max+1.5}}
  c.tick(()=>{if(!live())return
   for(const e of g.members){if(e.dead!==undefined||e.kneels||e.fleeing>0)continue
    if(e.hp<e.lastHp_-.01&&flat(e.pos,P.pos)<3.4&&P.move&&Math.random()<.7){e.foe=null;e.mad_=true}e.lastHp_=e.hp
    if(!e.mad_&&!e.foe){const o=left(other(e)).sort((p,q)=>flat(p.pos,e.pos)-flat(q.pos,e.pos))[0];if(o)e.foe=o;else if(!e.quit_){e.quit_=true;if(flat(e.pos,P.pos)>16){e.aware=false;e.alarm=0;calm(e);e.home=e.pos.clone()}}}
    const t=e.foe;if(t&&!e.move&&e.wait<=0&&flat(e.pos,t.pos)<3.3){e.begin();const [lo,hi]=e.rank.rest;e.wait=lo+Math.random()*(hi-lo)+.5}}})
  return g}
 land.clans.war=clanwar;land.clans.stander=stander

 // ================= on the road =================
 const hostile=()=>IDS.filter(id=>!settled(id)),near=()=>{const l=landAt(P.pos.x,P.pos.z)?.id,h=hostile(),own=h.filter(id=>LANDS[id].includes(l)),fresh=own.filter(id=>!known(id));return pick(fresh.length?fresh:own.length?own:h.length?h:IDS)}
 // A party of them. The first one who leads carries their letter.
 B.clanmen=(c,ev)=>{const id=ev.clan||near(),first=!f()['paper:clan_'+id+'_0'],n=first?2:3+(Math.random()<.4),side=ev.a+PI/2,b=[Math.sin(side)*40,Math.cos(side)*40],ok=map.open(c.X+b[0],c.Z+b[1])&&!map.stop(c.X+b[0],c.Z+b[1]),L=[],M=men(id,n);if(first||Math.random()<.35)M.unshift(CLANS[id].champion)
  M.forEach((k,i)=>{const q=side+PI+(i%2?.45:-.45),d=1.4+i*1.3,at=[Math.sin(q)*d,Math.cos(q)*d];L.push([k,...at,{route:ok?[at,[b[0]+at[0],b[1]+at[1]]]:[at,[at[0]-b[0]*.5,at[1]-b[1]*.5]]}])})
  let last=null;const gid=first?'(order) clan_'+id+'_0':ev.gid,g=c.group(gid,L,{again:0,reward:()=>{ev.done=true;meet(id);if(first&&last&&!f()['paper:clan_'+id+'_0']&&!f()['drop:clan_'+id+'_0']){f()['drop:clan_'+id+'_0']=last;save()}}})
  c.tick(()=>{const m=g?.members.find(e=>e.dead===undefined&&!(e.fleeing>0));if(!m){if(g&&!g.done&&g.members.every(e=>e.dead!==undefined))ev.done=true;return}last=[m.pos.x,m.pos.z];ev.x=m.pos.x;ev.z=m.pos.z;const d=land.defs.find(d=>d.id===ev.id);if(d){d.x=m.pos.x;d.z=m.pos.z}})}
 B.clanwar=(c,ev)=>{const s=IDS.filter(sworn);if(s.length&&Math.random()<.5){const id=pick(s);land.skirmish(c,{x:c.X,z:c.Z,a:ev.a,allies:3,foes:4,gid:ev.gid,ev,as:i=>ranks[kind[CLANS[id].kinds[i%3]]]});return}
  clanwar(c,{id:ev.clan||near(),x:c.X,z:c.Z,a:ev.a,gid:ev.gid,mine:3+(Math.random()<.5),theirs:4,done:()=>{ev.done=true}})}
 const T1=['clanmen',0],T2=['clanwar',0];E.types.push(T1,T2)
 // ================= the ones who owe you =================
 let look=0,rest=60,helped=null,quietFor=0
 land.systems.push(dt=>{
  if((look-=dt)<=0){look=2;const some=f().prologue&&(Object.keys(f()).some(k=>k.startsWith('free:'))||(state.played||0)>600);T1[1]=some?hostile().some(id=>!known(id))?.3:hostile().length?.2:0:0;T2[1]=some?.17:0}
  rest-=dt
  if(helped){const foes=fight.near(P.pos,26);quietFor=foes?0:quietFor+dt;if(quietFor>3.5||P.dead){for(const e of helped){if(fight.allies.includes(e)){if(e.dead===undefined)smoke(fight,e,50);e.remove();fight.allies.splice(fight.allies.indexOf(e),1)}}helped=null;rest=240}return}
  if(rest>0||!live()||P.dead||P.boat||hud.foe||land.trial_||land.busy)return
  const s=IDS.filter(sworn);if(!s.length||fight.hostile.filter(e=>!e.foe&&!e.rank.boss&&flat(e.pos,P.pos)<14).length<4)return
  const id=pick(s);helped=[];quietFor=0;for(const k of [2.6,-2.6]){const a=P.yaw+PI+k*.35,x=P.pos.x+Math.sin(a)*4,z=P.pos.z+Math.cos(a)*4;if(!land.world.open(x,z))continue;const e=fight.spawn(CLANS[id].kinds[helped.length],x,z,{aware:true,danger:.4});e.hp=e.max=e.max+4;e.fadeIn=.6;fight.turn(e,1e9);smoke(fight,e,60);helped.push(e)}
  if(!helped.length)helped=null
 })
}
