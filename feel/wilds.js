// What fills the eight lands: villages to free, sealed shrines, massacres, camps, and the one sight each land is known by.
import * as THREE from 'three'
import {dress} from './people.js'
import {move} from './fighter.js'
import {look as mine} from './player.js'
import {state,save,note,give,befriend,changed} from './state.js'
import {glyphs} from './ascii.js'
import {rand} from './world.js'
import {lands,landOf,landAt,danger,dead,wilds,scenes} from './territories.js'
const PI=Math.PI,pick=a=>a[Math.floor(Math.random()*a.length)],f=()=>state.flags
const lying=move([[900,'Death01',2.38,2.39]],{stay:true,grip:0,fade:0})
const CHAR='#1d1a19',STRAW='#8f7f52'
// What people say while a soldier stands behind them, and after.
const held=['Do not look at me.','Keep walking.','He is counting us. Please.','I have not seen you.']
const free={
 plains:['Nobody stood at the gate today. I walked through twice.','They charged us to bury him.'],
 war:['They took both my sons. One for each side.','You hear the drum at night. Then you hear it closer.'],
 cedar:['He had your hat. He had your walk.','We burned the beds ourselves, after.'],
 blossom:['The store is full. We are allowed to guard it.','My youngest weighed less every week. They wrote it down.'],
 shore:['The boats come home. That is the worst part.','Do not take anything that washes up.'],
 snow:['If a lamp goes out up there, do not be outside.','She dances when somebody is lost.'],
 west:['The road is swept every morning. Nobody sweeps it.','They all left when he came. He never asked them to.']
}
const clues={
 plains:[['Look at the rope','Twelve people on one rope. They were tied first.'],['Look at his hand','A toll stub. They had all paid.'],['Look at the tracks','One man did not run. He has a nail missing in his left boot.']],
 war:[['Look at the wall','Boys, against a wall. The smallest stood on a stone to be as tall as the others.'],['Look at the swords','Wooden swords. Broken by real ones.'],['Look at the blood','He wiped his blade on a banner and cut the corner off.']],
 cedar:[['Look at the beams','Burned from the outside. The doors were tied.'],['Look at the hat','Your hat. Somebody wore it while they did this.'],['Look at the ash','He sat here and ate. Then he left toward the camp.']],
 blossom:[['Look at the store','Grain to the roof. The lock is on the outside.'],['Look at the bodies','Nobody cut them. They starved in front of it.'],['Look at the ledger','Every name, every weight, every week. He signed each page.']],
 shore:[['Look at the nets','The nets are full. Nobody here is a fish.'],['Look at the stones','A stone tied to each foot. One rope was too short.'],['Look at the sand','One pair of boots walked down to the water and back. Twelve times.']],
 snow:[['Look at the lanterns','A lantern in front of each of them. They were told to hold still.'],['Look at the snow','They ran in a circle. Somebody moved the lights.'],['Look at the arrows','All from the same hand. He was practicing.']],
 west:[['Look at the cuts','One cut each.'],['Look at the swords','All of them drawn. None of them used.'],['Look at the ground','He bowed to every one of them first. This was Masanori, alone.']]
}
const guards={plains:[['Hollow Guard',4,3],['Hollow Guard',-4,3]],war:[['Hollow Guard',4,3],['Hollow Guard',-4,3],['Hollow Guard',0,6]],cedar:[['Masked',4,4],['Masked',-4,4],['Masked',0,7]],blossom:[['Puppet',4,4],['Puppet',-4,4]],shore:[['Drowned',4,3],['Drowned',-4,3],['Drowned',0,6]],snow:[['Masked',4,4],['Masked',-4,4],['Mourner',0,9]],west:[['Hollow Guard',4,3],['Hollow Guard',-4,3],['Hollow Captain',0,7]]}
const opened={plains:'Coins pour out of the offering box. All of them are red.',war:'A thousand paper men, each with a name. They were folded before the war began.',cedar:'Behind the mask there is another mask.',blossom:'A bowl. However you tip it, it stays full.',shore:'Sea water runs out of the door for a long time.',snow:'Every lamp in the valley goes out, and then comes back.',west:'A sword hangs inside. The blade is older than the country.'}
const post=(kind,dx,dz,route)=>[kind,dx,dz,route?{route}:{}]
export function territories(land){
 const hud_=t=>land.hud.toast(t)
 const {fight,map,player:P,effects:fx}=land,color=id=>landOf(id).color
 land.lands=lands;land.camps=[];land.danger=danger
 fight.ground=(x,z)=>land.quiet?null:{danger:danger(x,z),land:landAt(x,z)}
 const site=(name,build)=>{const s=map.site(name);land.add(name,s.x,s.y,s.r,c=>{c.village=name;build(c,s)})}
 const camp=(name,id,days)=>land.camps.push([name,id,days])
 for(const q of [['Higashi Fortress','higashi',8],['River Outpost','river outpost',5],['Ruined Castle','hollow',1.4],['Shogun’s Temple','temple',8],['First Yard','first yard',8],['Snowfield Pass','masks',3],['Kanzan Range','kanzan',3],['Kazan Plains','plains bandits',2]])camp(...q)
 const body=(c,dx,dz,kind,i,yaw=i*1.7)=>{const p=c.person({name:'',look:dress(kind,i),dx,dz,yaw,brave:true});p.bound=true;p.dead=9;p.play(lying);return p}
 const stain=(c,dx,dz,r=.9)=>{c.at(dx,dz);c.b.add(new THREE.CircleGeometry(r,14).rotateX(-PI/2).scale(1,1,.7),'#4a1411',0,.045,0)}
 const pennant=(c,dx,dz,id,h=4)=>{c.at(dx,dz,rand(dx,dz)*.6).banner(new THREE.Color(color(id)).multiplyScalar(.62).getStyle(),h)}
 // Worn slabs around a well, with grass in the gaps.
 const paved=(c,R,n=58)=>{for(let i=0;i<n;i++){const r=1.2+R*Math.sqrt(rand(i,7)),a=i*2.4,x=Math.cos(a)*r,z=Math.sin(a)*r;c.at(Math.round(x/1.3)*1.3,Math.round(z/.85)*.85).box((rand(i,2)-.5)*.1,-.06,0,1.2,.1,.76,['#6d6a64','#7a766e','#5f5d58'][i%3])}}
 // ---------------- a village and the man who holds it ----------------
 // Kill the officer and the rest run. The village stays free for good.
 land.hold=(c,name,list)=>{
  const key='free:'+name;if(f()[key])return null
  const g=c.group('hold '+name,list,{again:1e9}),o=g?.members[0];if(!o)return null
  const kneel=c.people.filter(p=>p.held||/^an? /.test(p.name));for(const p of kneel){p.was=[p.work,p.route];p.route=null;p.bound=true;p.set('Fixing_Kneeling')}
  o.name='the officer';const was=o.onFall
  o.onFall=()=>{
   was?.();f()[key]=true;f()['clear:hold '+name]=1e9;befriend(name,2);land.point(name+' is free.',2);{const s=scenes.find(s=>s.land===landAt(c.X,c.Z).id);if(s&&!state.found.includes(s.name)){state.found.push(s.name);hud_(s.name+' is on your map now.')}}
   for(const e of g.members)if(e.dead===undefined&&e!==o){e.pattern=null;e.stop(.1);e.aware=true;e.fleeing=99;e.ran=true}
   for(const p of kneel){p.bound=false;p.stop(.3);[p.work,p.route]=p.was}save()
  }
  c.tick(()=>{for(const e of g.members)if(e.ran&&e.dead===undefined&&e.pos.distanceTo(P.pos)>24&&fight.enemies.includes(e)){e.remove();fight.enemies.splice(fight.enemies.indexOf(e),1)}})
  return g
 }
 land.townsfolk=(id,name)=>async(t,q)=>t.say(q.name,pick(f()['free:'+name]?free[id]:held))
 const holders={
  Nonaka:[post('Duelist',3,6),post('Recruit',-7,7,[[-7,7],[8,8]]),post('Recruit',9,-4,[[9,-4],[-9,-5]])],
  Karasawa:[post('Duelist',-3,6),post('Recruit',8,7,[[8,7],[-8,8]]),post('Spearman',-9,-3,[[-9,-3],[9,-5]])],
  Sakaida:[post('Captain',2,7),post('Spearman',-8,6,[[-8,6],[8,7]]),post('Recruit',9,-5,[[9,-5],[-9,-5]]),post('Recruit',-10,-2)],
  Sugimori:[post('Captain',-2,7),post('Knife Thrower',10,8),post('Duelist',-9,-4,[[-9,-4],[9,-5]]),post('Recruit',8,3)],
  Kiso:[post('Captain',3,6),post('Knife Thrower',-11,7),post('Duelist',9,-5,[[9,-5],[-8,-6]])],
  Hanada:[post('Captain',0,7),post('Heavy',-8,5),post('Recruit',9,6,[[9,6],[-8,8]]),post('Recruit',-9,-4,[[-9,-4],[8,-6]])],
  Shiori:[post('Captain',-3,6),post('Heavy',8,5),post('Duelist',-9,-3,[[-9,-3],[9,-5]]),post('Spearman',3,-8)],
  Isohama:[post('Captain',2,7),post('Spearman',-8,6,[[-8,6],[8,8]]),post('Duelist',10,-3),post('Knife Thrower',-11,-5)],
  Shirane:[post('Captain',0,7),post('Knife Thrower',10,7),post('Spearman',-9,5,[[-9,5],[8,-5]]),post('Duelist',5,-8)],
  Okuyuki:[post('Captain',3,6),post('Heavy',-7,5),post('Knife Thrower',11,-4),post('Spearman',-9,-5,[[-9,-5],[9,-6]])]
 }
 for(const w of wilds.filter(w=>w.kind==='village'))site(w.name,c=>{
  const id=w.land,n=w.name,seed=rand(w.x,w.y),walls={cedar:'#5f574c',shore:'#6f6a60',snow:'#8b8d8c',blossom:'#8d7f6c'}[id]
  paved(c,7);c.at(0,0).well();c.reserve(0,0,3);const h=[];for(let i=0;i<(id==='blossom'?4:5);i++)h.push(c.house(.5+seed*2+i*1.2,15.5,5.5+(i%2),4.6,{wall:walls,roof:id==='shore'||i%2?'#7a6b48':undefined,lit:id==='snow'||i%3!==0}))
  // Full stores and thin people.
  if(id==='blossom'){const s=c.spot(8.5,5.5,3.9+seed,15);if(s){c.b.house({w:8.5,d:5.5,h:3.1,wall:'#8f8a7c',lit:false});c.b.frame(s.door[0],s.door[1],s.a);for(let i=0;i<9;i++)c.b.add(new THREE.CylinderGeometry(.42,.42,.95,9).rotateZ(PI/2),STRAW,-2.6+(i%5)*1.2+(i>4?.6:0),i>4?1.15:.42,1.2)}}
  if(id==='shore')for(let i=0;i<3;i++)c.at(-9+i*8,10+i%2*2,i*1.4).boat(4,'#2e2926')
  if(id==='snow')for(let i=0;i<4;i++)tall(c,Math.cos(i*1.57+.7)*8,Math.sin(i*1.57+.7)*8,3.4)
  if(id==='plains'){c.at(-7,9,.4).cart();c.at(8,8).crates(3)}
  if(id==='war'){pennant(c,6,-5,id);pennant(c,-6,-5,id)}
  if(id==='cedar')c.at(9,-9,.6).house({w:5,d:4.2,wall:CHAR,ruin:1,lit:false})
  const bed=h.find(Boolean);if(bed)c.use({x:bed.x,z:bed.z,r:2.2,label:()=>'Sleep here',when:()=>!!f()['free:'+n],act:()=>land.rest()})
  const folk=[['woman',-4,3,'Sitting_Idle_Loop'],['man',-2,4.5,'Farm_Harvest'],['old',4,4,'Sitting_Talking_Loop'],['woman',5.5,2.5,'Farm_Watering']]
  folk.forEach(([k,dx,dz,work],i)=>{const p=c.person({name:k==='old'?'an old man':k==='man'?'a farmer':'a woman',look:dress(k,i+Math.floor(seed*9)),dx,dz,yaw:i%2?.6:-.6,work,brave:true,route:i===1?[[c.X+dx,c.Z+dz,work],[c.X+8,c.Z-5],[c.X-6,c.Z+8,'Idle_FoldArms_Loop']]:undefined,talk:land.townsfolk(id,n)});p.held=true})
  land.hold(c,n,holders[n])
 })
 // ---------------- sealed shrines ----------------
 for(const w of wilds.filter(w=>w.kind==='shrine'))site(w.name,c=>{
  const id=w.land,key='shrine:'+id,tint=color(id);let g=null
  for(let i=0;i<9;i++)c.at((i%2)*.3-.15,i*1.05).box(0,-.06,0,1.5,.1,.8,i%3?'#6d6a64':'#7a766e');c.at(0,9).torii(3.4,3.8,'#5b504a');c.at(0,-3).house({w:4.4,d:3.6,wall:'#5d4a41',door:1.6,lit:false});for(const x of [-3.6,3.6])for(const z of [2,6])c.at(x,z).stoneLamp(!!f()[key])
  if(!f()[key]){c.at(0,-.6);c.b.box(0,1.9,0,3.4,.12,.12,'#b9ad8c');for(let i=0;i<9;i++)c.b.box(-1.5+i*.375,1.05+.12*(i%2),0,.16,.85,.02,tint,[0,0,.06*(i%3-1)],c.b.lit)}
  c.use({dx:0,dz:.4,r:2.4,label:()=>'Cut the seal',when:()=>!f()[key]&&!g,act:async t=>{
   await t.say('','The rope is warm.');fx.ring(new THREE.Vector3(c.X,land.world.height(c.X,c.Z)+.1,c.Z),tint,11,1.1);fight.shake=.12
   g=c.group('shrine '+id,guards[id],{aware:true,again:0,reward:()=>{f()[key]=true;land.after(1.2,async t=>{await t.say('',opened[id]);give('Binding Cord');give(id==='plains'||id==='cedar'||id==='shore'||id==='west'?'Star Iron':'Lacquer Plate');land.point('The seal is broken.',2);save();await t.fade(1);land.refresh(w.name);await t.fade(0)})}})
   for(const e of g?.members||[])if(e.rank.wet||e.rank.ghost)e.emerge()
  }})
 })
 // ---------------- massacres ----------------
 for(const w of wilds.filter(w=>w.kind==='massacre'))site(w.name,c=>{
  const id=w.land,spots=[[-4,-1],[4,1.5],[0,6]],key=i=>'clue:'+id+i,all=()=>[0,1,2].every(i=>f()[key(i)])
  const burnt=id==='cedar',o={ruin:1,lit:false,wall:burnt?CHAR:'#6f675b'}
  if(id==='blossom'){const s=c.spot(9,6,-PI/2,9);if(s){c.b.house({w:9,d:6,h:3.1,wall:'#8f8a7c',lit:false});c.b.frame(s.door[0],s.door[1],s.a);for(let i=0;i<9;i++)c.b.add(new THREE.CylinderGeometry(.42,.42,.95,9).rotateZ(PI/2),STRAW,-2.6+(i%5)*1.2+(i>4?.6:0),i>4?1.15:.42,.3)}}
  else if(id!=='snow'&&id!=='west')for(const a of [.4,2.3,-1.5,-2.6])c.house(a,11,5,4.2,o)
  if(id==='plains')for(let i=0;i<2;i++)c.at(-7+i*13,5-i*9,.8+i).cart()
  if(id==='war'){c.at(0,-5);c.b.box(0,0,0,9,2.1,.4,'#77705f');c.b.wall(0,0,4.5,.3);pennant(c,7,4,id)}
  if(burnt)for(let i=0;i<14;i++)c.at(Math.sin(i*2.4)*(4+i*.6),Math.cos(i*2.4)*(4+i*.6)).post(0,0,.8+1.6*rand(i,3),.1,CHAR)
  if(id==='shore'){for(let i=0;i<3;i++)c.at(-8+i*7,9-i%2*3,i*1.3).boat(4,'#2e2926');c.at(0,-5).cloth(['#4c4a44','#5d5a50'],6,2)}
  const n=id==='war'?7:6;for(let i=0;i<n;i++){const row=id==='west'||id==='war',x=row?-6+i*12/(n-1):Math.sin(i*2.1+.4)*(2.2+i*.6),z=row?(id==='war'?-3.6:0):Math.cos(i*2.1+.4)*(2.2+i*.6);body(c,x,z,id==='war'?(i%2?'child':'man'):['man','woman','old','man','woman','child'][i%6],i,row?0:undefined);if(id!=='blossom')stain(c,x,z,.7+.3*rand(i,4));if(id==='snow')tall(c,x*1.5,z*1.5-.5,1.5)}
  clues[id].forEach(([label,text],i)=>c.use({dx:spots[i][0],dz:spots[i][1],r:2.1,label:()=>label,when:()=>!f()[key(i)],act:async t=>{
   await t.say('',text);f()[key(i)]=true
   if(all()){note(w.name,clues[id].map(q=>q[1]).join(' '));const lair={plains:'Toll Camp',war:'South War Camp',cedar:'Cedar Camp',blossom:'Granary Camp',shore:'Shore Camp',snow:'Snow Camp'}[id];if(lair){t.toast('He is at '+lair+'.');if(!state.found.includes(lair))state.found.push(lair);land.refresh(lair)}land.point('You know who did this.')}save()
  }}))
 })
 // ---------------- camps ----------------
 const men={
  'Toll Camp':[['Captain',0,2],['Recruit',7,5,[[7,5],[-7,6]]],['Recruit',-8,-3,[[-8,-3],[8,-6]]],['Spearman',4,-6]],
  'North War Camp':[['Captain',0,2],['Recruit',8,5,[[8,5],[-8,6]]],['Recruit',-9,-4,[[-9,-4],[9,-6]]],['Spearman',4,-7],['Spearman',-4,-7],['Duelist',10,0]],
  'South War Camp':[['Captain',0,2],['Heavy',-5,4],['Recruit',8,6,[[8,6],[-8,7]]],['Spearman',5,-7],['Spearman',-5,-7],['Knife Thrower',11,-2]],
  'Cedar Camp':[['Captain',0,2],['Duelist',7,4,[[7,4],[-7,6]]],['Knife Thrower',-9,-4],['Duelist',4,-7]],
  'Granary Camp':[['Captain',0,2],['Heavy',6,4],['Heavy',-6,4],['Spearman',0,-7,[[0,-7],[9,6]]]],
  'Shore Camp':[['Captain',0,2],['Spearman',7,5,[[7,5],[-7,6]]],['Duelist',-7,-4],['Knife Thrower',8,-7]],
  'Snow Camp':[['Captain',0,2],['Spearman',7,4],['Knife Thrower',-9,5],['Knife Thrower',9,-6],['Duelist',-3,-6,[[-3,-6],[-8,6]]]],
  'South Post':[['Hatamoto',0,2],['Hatamoto Spear',7,5,[[7,5],[-7,6]]],['Hatamoto',-7,-4,[[-7,-4],[7,-6]]],['Knife Thrower',9,-7]],
  'Ash Post':[['Hatamoto',0,2],['Hatamoto Spear',7,4],['Hatamoto',-8,5,[[-8,5],[8,-6]]],['Heavy',3,-7]],
  'West Post':[['Hatamoto',0,2],['Hatamoto Spear',-7,4],['Duelist',8,5,[[8,5],[-8,-6]]],['Knife Thrower',-4,-8]],
  'Banner Post':[['Hatamoto',-2,2],['Hatamoto',3,2],['Hatamoto Spear',8,-4,[[8,-4],[-8,-5]]],['Hatamoto Spear',-8,6]]
 }
 for(const w of wilds.filter(w=>w.kind==='camp')){camp(w.name,'camp '+w.name,6);site(w.name,c=>{
  const id=w.land,war=id==='war',high=id==='shogun'
  paved(c,5,34);for(const [x,z,a] of war?[[-5,-4,.2],[0,-6,0],[5,-4,-.2],[-10,-1,.5],[10,-1,-.5]]:[[-5,-4,.2],[5,-4,-.2]])c.at(x,z,a).shed(3.6,2.8,2.1,war?'#7d7055':high?'#26282c':'#6d6450')
  c.at(7,1,-1).rack();c.at(-7,3).crates(4);c.at(0,6).poleLamp();if(war||high){c.at(-11,8).tower(4.5)}
  for(let i=0;i<(war?7:high?6:3);i++){const a=.6+i*6.283/(war?7:high?6:3);pennant(c,Math.cos(a)*12.5,Math.sin(a)*12.5,id,high?5:4)}
  if(id==='blossom')c.at(9,6).jars(6);if(id==='snow')tall(c,-9,-7,3.6);if(id==='shore')c.at(9,7,.7).boat()
  const coins=high?90:45;c.group('camp '+w.name,men[w.name].map(([k,x,z,r])=>post(k,x,z,r)),{again:6,reward:()=>{state.coins+=coins;land.hud.float('+'+coins+' coins');land.point(w.name+' has fallen.',high?2:1)}})
  // The man the dead point to.
  const l=id;if(w.name!=='North War Camp'&&clues[l]&&[0,1,2].every(i=>f()['clue:'+l+i])&&!f()['avenged:'+l])c.group('killer '+l,[['Captain',3,-1,{title_:1}]],{again:1e9,reward:()=>{f()['avenged:'+l]=true;land.point('He will not do it again.',2);save()}})?.members.forEach(e=>{e.name='the man with the '+({plains:'missing nail',war:'cut banner',cedar:'straw hat',blossom:'ledger',shore:'wet boots',snow:'bow hand'})[l];e.hp=e.max=e.max+2})
 })}
 // ---------------- the Shogun's drill yard ----------------
 site('First Yard',c=>{
  for(let k=0;k<7;k++){c.at(-7.5+k*2.5,-6).post(0,0,2.4,.13,'#5a4636');c.b.round(0,0,.2);c.b.box(0,1.2,.16,.62,.95,.04,lands.find(l=>l.sin===['Greed','Wrath','Envy','Gluttony','Sloth','Lust','Pride'][k]).color,[0,0,k%2?.16:-.2])}
  c.at(-9.5,0,PI/2).rack();c.at(-9.5,4,PI/2).rack();c.at(9.5,2,-PI/2).rack();for(const x of [-9.5,9.5])for(const z of [-5,8])c.at(x,z).stoneLamp(true)
  c.at(0,0);c.b.fence(-12,-8,-5,-8);c.b.fence(1.5,-8,12,-8);c.b.fence(12,-8,12,6);c.b.fence(-12,-3,-12,10);c.at(5,12).fence(-5,0,7,0)
  c.group('first yard',[post('Hatamoto',-3,0),post('Hatamoto',3,0),post('Hatamoto Spear',-6,4,[[-6,4],[6,5]]),post('Hatamoto Spear',7,-3),post('Hatamoto',0,7)],{again:8,reward:()=>land.point('The first yard is empty.',3)})
 })
 // ---------------- along the roads ----------------
 function tall(c,dx,dz,h=4.2){c.at(dx,dz).post(0,0,h,.07,'#3a3230');c.b.box(.28,h-.12,0,.66,.07,.07,'#3a3230');c.b.lamp(.55,h-.45,0,'#bfe0ff');c.b.round(0,0,.12)}
 const sights={
  // A gate on every road.
  plains:(c,a,n)=>{c.at(0,0,a);const b=c.b;for(const x of [-3,3]){b.post(x,0,3.6,.17,'#4a3a2f');b.round(x,0,.22)}b.box(0,3.3,0,7.4,.22,.3,'#4a3a2f');b.box(0,3.65,0,8,.14,.7,'#332a24');b.box(0,2.35,.02,1.5,.75,.06,'#b08a30')
   const on=!dead(landOf('plains')),g=on&&c.group('toll '+n,[post('Recruit',Math.cos(a)*1.4+Math.sin(a)*1.5,-Math.sin(a)*1.4+Math.cos(a)*1.5),post(n%2?'Spearman':'Recruit',-Math.cos(a)*1.6+Math.sin(a)*1.5,Math.sin(a)*1.6+Math.cos(a)*1.5)],{again:3})
   if(g){b.box(.4,.95,.3,5.4,.12,.12,'#b5322e')}else b.box(2.8,.6,.3,.12,4.6,.12,'#b5322e',[0,0,-.35])
   const p=(b.frame(c.X,c.Z,a),b.box(4.4,0,.6,.9,.7,.6,'#6b4e22'),b.round(4.4,.6,.5),b.to(4.4,.6));c.use({x:p.x,z:p.z,r:2,label:()=>'Empty the toll box',when:()=>!f()['tollbox '+n],act:async t=>{f()['tollbox '+n]=true;const k=8+Math.floor(Math.random()*10);state.coins+=k;t.float('+'+k+' coins');changed()}})},
  // Tents, flags and what was left when the line moved on.
  war:(c,a,n)=>{const o=(d,s)=>[Math.cos(a)*s+Math.sin(a)*d,-Math.sin(a)*s+Math.cos(a)*d];for(let i=0;i<4;i++)pennant(c,...o(-6+i*4,i%2?5.2:-5.2),'war',3.2+.6*(i%3));const s=n%2?1:-1;c.at(...o(0,s*8),a).shed(3.6,2.8,2,'#7d7055');for(let i=0;i<6;i++){const q=o(-5+i*2,s*(5.5+2*rand(i,n)));c.at(...q).box(0,0,0,.04,1.6+.5*(i%2),.04,'#6b5a45',[.35*Math.sin(i*3),0,.5*Math.cos(i*2)])}if(n%3===0){body(c,...o(3,-s*5),'man',n);stain(c,...o(3,-s*5))}},
  // Burned by somebody in your hat.
  cedar:(c,a,n)=>{const o=(d,s)=>[Math.cos(a)*s+Math.sin(a)*d,-Math.sin(a)*s+Math.cos(a)*d],s=n%2?1:-1;c.at(...o(0,s*8.5),a-s*PI/2).house({w:5,d:4.2,wall:CHAR,ruin:1,lit:false});for(let i=0;i<7;i++)c.at(...o(-6+i*2,s*(6+4*rand(i,n)))).post(0,0,.6+1.7*rand(n,i),.09,CHAR)
   if(dead(landOf('cedar')))return;const p=c.free(c.X+o(6,-s*9)[0],c.Z+o(6,-s*9)[1]),q=c.person({name:'',look:{...mine,lite:true},x:p.x,z:p.z,brave:true});let gone=false
   c.tick(()=>{if(gone||q.pos.distanceTo(P.pos)>7.5)return;gone=true;fx.burst(q.pos.clone().setY(q.pos.y+1.1),{count:70,color:color('cedar'),speed:2.4,fall:-1.2,life:1,spread:.7});q.root.visible=false;q.pos.set(c.X+500,-50,c.Z);q.home.copy(q.pos);q.work='Idle_Loop'})},
  // Stores full to the roof, and the people who filled them.
  blossom:(c,a,n)=>{const o=(d,s)=>[Math.cos(a)*s+Math.sin(a)*d,-Math.sin(a)*s+Math.cos(a)*d],s=n%2?1:-1;c.at(...o(0,s*8.5),a-s*PI/2).house({w:7,d:4.8,h:3,wall:'#8f8a7c',lit:false});for(let i=0;i<7;i++)c.b.add(new THREE.CylinderGeometry(.42,.42,.95,9).rotateZ(PI/2),STRAW,-2.4+(i%4)*1.2+(i>3?.6:0),i>3?1.15:.42,3.4)
   const p=c.person({name:'a thin man',look:dress('old',n,{size:.9}),dx:o(-3.5,s*4)[0],dz:o(-3.5,s*4)[1],yaw:a,work:'Sitting_Idle_Loop',talk:async t=>t.say('a thin man',pick(free.blossom))});p.held=true
   if(!dead(landOf('blossom')))c.group('store '+n,[post(n%2?'Heavy':'Spearman',...o(0,s*3.6)),post('Recruit',...o(3,s*3.6))],{again:3})},
  // Lanterns on every peak and every bend.
  snow:(c,a,n)=>{const s=n%2?1:-1;tall(c,Math.cos(a)*s*4.4,-Math.sin(a)*s*4.4)},
  // Swept. Nobody.
  west:(c,a,n)=>{const s=n%2?1:-1;c.at(Math.cos(a)*s*4.6,-Math.sin(a)*s*4.6,a).stoneLamp(false);c.b.box(.5,0,.1,.05,1.7,.05,'#8a7a5c',[.2,0,.16]);c.b.add(new THREE.ConeGeometry(.17,.5,7),STRAW,.62,.22,.1)},
  shogun:(c,a,n)=>{for(const s of [-1,1]){c.at(Math.cos(a)*s*4.6,-Math.sin(a)*s*4.6,a);c.b.post(0,0,5.4,.07,'#1c1b1c');c.b.box(.5,2.2,0,1,3,.03,n%2?'#e8e6df':'#17181b');c.b.box(.5,3.7,.02,.46,.46,.04,n%2?'#17181b':'#e8e6df',[0,0,.78]);c.b.round(0,0,.12)}}
 }
 const gap={plains:150,war:120,cedar:130,blossom:140,snow:58,west:190,shogun:52},placed=[],clear=(x,z,r)=>map.sites.every(s=>Math.hypot(s.x-x,s.y-z)>s.r+r)&&land.defs.every(d=>Math.hypot(d.x-x,d.z-z)>d.r+r*.7)
 for(const r of map.roads)if(!r.climb)r.points.forEach((q,i)=>{
  if(!i||i===r.points.length-1)return;const [x,z]=q,l=landAt(x,z),big=gap[l.id];if(!big||!clear(x,z,big>100?11:8)||map.height(x,z)<.9||map.kind(x,z)===2||placed.some(p=>p.l===l&&Math.hypot(p.x-x,p.z-z)<big))return
  const A=r.points[i-1],B=r.points[i+1],a=Math.atan2(B[0]-A[0],B[1]-A[1]);placed.push({l,x,z,a})
 })
 // Peaks of the snow, and the black shore where the boats come back.
 const scan=(id,step,ok,rank,apart)=>{const out=[];for(let x=20;x<map.width-20;x+=step)for(let z=20;z<map.depth-20;z+=step){const h=map.height(x,z);if(ok(h,x,z)&&landAt(x,z).id===id&&map.open(x,z)&&map.road(x,z)<.1)out.push({l:landOf(id),x,z,h,a:rand(x,z)*6})}out.sort(rank);for(const q of out)if(clear(q.x,q.z,8)&&!placed.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<apart))placed.push(q)}
 scan('snow',14,h=>h>12,(a,b)=>b.h-a.h,64)
 scan('shore',8,(h,x,z)=>h>.5&&h<1.3&&map.slope(x,z)<.3&&[[12,0],[-12,0],[0,12],[0,-12]].some(([a,b])=>map.height(x+a,z+b)<-.2),(a,b)=>rand(a.x,a.z)-rand(b.x,b.z),72)
 const boats=(c,a,n)=>{c.at(0,0,a).boat(4.4,'#2e2926');if(n%2)c.at(3.2,1.6,a+.7).boat(3.8,'#39302b');if(n%3===0){c.b.frame(c.X,c.Z,a).lamp(0,.95,0,'#b9a6d8')}c.use({dx:0,dz:0,r:2.4,label:()=>'Look into the boat',when:()=>!f()['boat '+n],act:async t=>{f()['boat '+n]=true;const k=n%4;if(k===1&&give('Binding Cord')){await t.say('','A rope, cut from the inside.');t.float('Binding Cord')}else if(k===3){state.coins+=12;await t.say('','Six coins for the crossing. Six for the way back.');t.float('+12 coins')}else await t.say('',k?'Fingernails in the wood.':'Dry. Nobody sat in it.');changed()}})}
 placed.forEach((p,n)=>land.add('sight '+p.l.id+' '+Math.round(p.x)+','+Math.round(p.z),p.x,p.z,7,c=>(p.l.id==='shore'?boats:sights[p.l.id])(c,p.a,n)))
 land.sights=placed
}
