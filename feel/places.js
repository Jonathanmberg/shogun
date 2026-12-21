// What stands at each place on the map and who lives there.
import * as THREE from 'three'
import {dress} from './people.js'
import {state,save,note,give,take,count,befriend,has,changed,trust,now,tier,learn,FIRST} from './state.js'
import {magics,items,skills,skillOf,armors,swords} from './data.js'
const pick=a=>a[Math.floor(Math.random()*a.length)],PI=Math.PI
// Village talk changes with trust and with what you have done.
const small={
 Wary:['We have nothing. The last ones took it.','Keep walking. Please.','You wear that coat and ask me questions?'],
 Known:['You are the one from Hinata. My sister heard.','They count us on the first day of the week. Every week one fewer.','Do not stand in the road. It looks like waiting.'],
 Welcome:['Eat something before you go.','The children play you now. Nobody wants to be the soldier.','I sleep better. I do not know if that is sense.'],
 Sheltered:['If they come, the third house has a false floor.','We never saw you. All of us practiced it.','You could stay. Nobody does, but you could.']
}
export const chat=(...own)=>async(t,q)=>{const a=own.length&&Math.random()<.65?pick(own):pick(small[trust(q.village)]);await t.say(q.name,a)}
const guardRoute=[[-9,0],[9,0],[0,9]]
export function places(land){
 const S=n=>land.map.site(n),fight=land.fight
 const site=(name,build,r)=>{const s=S(name);land.add(name,s.x,s.y,r||s.r,c=>{c.village=name;build(c)})}
 const home=(c,s,label='Sleep here')=>s&&c.use({x:s.x,z:s.z,r:2.2,label:()=>label,act:()=>land.rest()})
 const door=(c,s,lines)=>s&&c.use({x:s.door[0],z:s.door[1],r:1.3,label:()=>'Knock',when:()=>state.clock>.8||state.clock<.25,act:async t=>{await t.say('',pick(lines||['Someone inside puts out the lamp.','A child asks who it is. Nobody answers.','The door opens the width of one eye, then closes.']))}})
 const dock=(c,dx,dz,here)=>async t=>{
  const list=[['Sazanami Harbor',S('Sazanami Harbor')],['Kiyomi Harbor',S('Kiyomi Harbor')],['Tsukimi Islands',S('Tsukimi Islands')],['Enoshima Island',S('Enoshima Island')]]
  if(state.flags.boats)list.push(...['Blind Reef','Red Basin','White Bell','Split Lantern','Briar Isle','Puppet Isle'].map(n=>[n,S(n)]))
  if(state.flags.moonwell)list.push(['Moonwell Grotto',S('Moonwell Grotto')]);if(state.flags.skiff)list.push(['Empty Graves',S('Empty Graves')])
  const open=list.filter(l=>l[0]!==here&&(!l[2]||l[2]())),free=trust('Sazanami Harbor')==='Sheltered',i=await t.ask(here?'Ferryman':'',here?'Where to? '+(free?'No charge for you.':'Four coins. I do not ask and you do not tell.'):'The boat is still tied where you left it.',[...open.map(l=>l[0]),'Stay'])
  if(i>=open.length)return;if(here&&!free){if(state.coins<4&&take('Sake')){await t.say('Ferryman','Sake. That also floats.')}else if(state.coins<4){await t.say('Ferryman','Four. I can count too.');return}else state.coins-=4}
  const s=open[i][1],p=land.landing(s);await land.sail(open[i][0],p[0],p[1])
 }
 const ferry=(c,dx,dz,name)=>{c.person({name:'the ferryman',look:dress('hat',3),dx,dz,yaw:PI,work:'Idle_FoldArms_Loop',talk:dock(c,dx,dz,name)})}
 const back=(c,dx,dz)=>{c.at(dx,dz,.4).boat();c.use({dx,dz,r:2.6,label:()=>'Take the boat',act:dock(c,dx,dz,'')})}
 const harbor=(c,angle)=>{ // A pier that points at the nearest water.
  let a=angle,r=10;for(let k=0;k<24&&r>0;k++){r=10;while(r<60&&land.map.height(c.X+Math.sin(a)*r,c.Z+Math.cos(a)*r)>.3)r+=1;if(r<46)break;a+=.27}
  const x=Math.sin(a)*(r-2),z=Math.cos(a)*(r-2);c.at(x,z,a,.75).pier(15);c.at(x+Math.sin(a)*11+Math.cos(a)*2.3,z+Math.cos(a)*11-Math.sin(a)*2.3,a+PI/2,-.35).boat(5);c.at(x+Math.sin(a)*5-Math.cos(a)*2.3,z+Math.cos(a)*5+Math.sin(a)*2.3,a+PI/2,-.35).boat(4);c.reserve(x,z,6);return {x,z,a}
 }
 // ---------------- villages ----------------
 site('Aoba Village',c=>{
  c.at(0,0).well();c.reserve(0,0,3)
  const smith=c.house(-.3,17,7,5.5,{wall:'#7d7465'}),own=c.house(2.5,17,5,4.5),h=[[.9,19],[1.6,20],[3.4,19],[4.1,20],[4.9,19]].map(([a,d])=>c.house(a,d,5.5,4.5))
  home(c,own);h.forEach(s=>door(c,s))
  if(smith){c.b.frame(smith.door[0]+2.6,smith.door[1]+.6,smith.a).rack();c.b.frame(smith.door[0]-2.2,smith.door[1]+.5,smith.a).anvil()}
  c.at(7,-7).stoneLamp();c.at(-8,6).stoneLamp();c.at(-6,-9,.5).cart();c.at(9,8).crates();c.at(4,10).jars()
  if(smith)c.person({name:'Tetsu the smith',look:dress('man',3,{hair:'#8f8c84'}),x:smith.door[0]-2.9,z:smith.door[1]+1.2,yaw:smith.a+1.6,work:'TreeChopping_Loop',talk:async(t,q)=>{
   if(!state.flags.metTetsu){state.flags.metTetsu=true;await t.say(q.name,'I dug that grave. I dug it deep.');note('Aoba Village','The house by the edge of the village is mine while I need it.');befriend('Aoba Village')}
   const i=await t.ask(q.name,'I can keep an edge on that. What else?',['Trade','Ask about the cold anvil','Ask about the broken mold','Leave'])
   if(i===0)await land.shop('Aoba Village',['Whetstone','Linen Bandage','Star Iron','Lacquer Plate'],q.name)
   if(i===1){await t.say(q.name,'Above Tensui Cave. My master climbed it once with a sword and came down with something else. It looked like the same sword.');await t.say(q.name,'Bring cold metal. If it is magic you want, that is not a smith’s work. There is a rock on the island in the lake.');state.flags.anvilHint=true;note('The Cold Anvil','An anvil on the summit above Tensui Cave. Star Iron makes a sword cut deeper. A Lacquer Plate lets armor take one more wound. Magic is tied at the black rock on Mizu island, in the middle of the lake.');if(!state.flags['paper:rock']){await t.say(q.name,'My master went to that rock. He left this for me. I never went. Take it.');await land.paper?.('rock')}}
   if(i===2){
    if(!state.flags['lead:Onikiri'])return t.say(q.name,'It was for a bell. Do not ask about the bell.')
    if(state.flags.oni1)return t.say(q.name,'Tensui Cave. My master’s apprentice was a slow walker. It cannot be far in.')
    await t.say(q.name,'That drawing. Where did you…');await t.say(q.name,'My master’s hammer. The handle is hollow. I always knew. I never looked.')
    const s='They asked for a bell to signal the end of the village. I hammered the iron into plates instead. My apprentice took the mold to Tensui.';await t.letter('Letter in the hammer',s);state.flags.oni1=true;note('The bell that never rang',s);land.refresh('Tensui Cave')
   }
  }})
  c.person({name:'Old Sato',look:dress('old',1),dx:3,dz:4,work:'Sitting_Talking_Loop',yaw:.5,talk:chat('I count the soldiers while they count us. They have lost more.','The path behind the village goes up to the old watch post. You can see the whole valley and who is in it.')})
  c.person({name:'a charcoal burner',look:dress('man',2,{robe:'#3d3a37'}),dx:-7,dz:4,route:[[c.X-7,c.Z+4,'PickUp_Table'],[c.X-3,c.Z-8,'Idle_FoldArms_Loop'],[c.X+8,c.Z+3]],talk:chat('Isamu is the one who walks. The others wait for you.','My cart is faster empty. That is the joke. It is always empty.')})
  c.person({name:'Mio',look:dress('child',1),dx:1,dz:8,route:[[c.X+1,c.Z+8],[c.X+8,c.Z-2],[c.X-5,c.Z+7]],talk:land.song||chat('Can I hold the sword? Only the handle. Only for a little.')})
  // The weekly count.
  for(const p of c.people)if(p.name!=='Tetsu the smith'&&p.name!=='Mio')p.held=true
  land.hold(c,'Aoba Village',[['Duelist',13,-3,{route:[[13,-3],[6,9],[-4,12]]}],['Recruit',14,-1,{route:[[14,-1],[7,10],[-3,13]]}],['Recruit',15,1,{route:[[15,1],[8,11],[-2,14]]}]])
 })
 site('Yuzen Village',c=>{
  c.at(0,0).well();c.reserve(0,0,3)
  const dye=c.house(.4,18,8,5.5,{wall:'#8a8f94'}),shop=c.house(2.2,18,6,5),h=[1.3,3,3.8,4.6,5.5].map(a=>c.house(a,20,5.5,4.6));h.forEach(s=>door(c,s));home(c,h[0],'Rent the back room')
  for(let i=0;i<5;i++){const s=c.spot(5.4,1.4,.1+i*1.23,11,i*.7);if(s)c.b.cloth([['#34508a','#4a63a0'],['#8b3a42','#b5545a'],['#b59a58','#8a7a3e'],['#4d7a6c','#35506a'],['#8b3a42','#34508a']][i],5)}
  if(dye){c.b.frame(dye.door[0]+2,dye.door[1],dye.a).jars(6,'#2c3f70');c.person({name:'Hana the dyer',look:dress('woman',1,{robe:'#4a5f93'}),x:dye.door[0],z:dye.door[1]+1,yaw:dye.a,work:'Farm_Watering',talk:land.hunts.dyer})}
  if(shop){c.b.frame(shop.door[0]+1,shop.door[1]+2.2,shop.a).stall('#8a6a34');const f=c.b.to(0,1.6);c.person({name:'Ichiro',look:dress('hat',0,{robe:'#7a6a3a'}),x:f.x,z:f.z,yaw:shop.a+PI,talk:async(t,q)=>{await t.say(q.name,(state.cheap['Yuzen Village']||0)>now()?'For you, less. My cousin has her husband back.':'Everything here was paid for. Once.');await land.shop('Yuzen Village',['Linen Bandage','Ash Powder','Bitter Root','Prayer Tag','Rice Ball','Binding Cord'],q.name)}})}
  c.person({name:'a weaver',look:dress('woman',0),dx:-4,dz:5,work:'Sitting_Idle_Loop',yaw:1,talk:chat('The river ran red for two days. People said it was the dye. We let them.','Wash your cuffs. Cold water, not hot.')})
  c.person({name:'a farmer',look:dress('hat',4),dx:6,dz:-5,route:[[c.X+6,c.Z-5,'Farm_Harvest'],[c.X-6,c.Z-6],[c.X+2,c.Z+9,'Idle_FoldArms_Loop']],talk:chat('A toll going out and a toll coming in. I pay to stand still.')})
  c.at(9,6).stoneLamp();c.at(-9,-4).stoneLamp()
  land.hold(c,'Yuzen Village',[['Captain',-15,9,{route:[[-15,9],[-9,12]]}],['Spearman',-16,6],['Recruit',-13,12,{route:[[-13,12],[-16,2]]}]])
 })
 site('Kurohama Village',c=>{
  c.at(0,-2).bell();c.reserve(0,-2,4)
  const h=[.5,1.5,2.7,3.6,4.8,5.6].map(a=>c.house(a,18,6,4.6,{wall:'#6f6a60',roof:'#7a6b48',h:2.1}));h.forEach(s=>door(c,s));home(c,h[2],'Sleep among the nets')
  for(const [x,z,a] of [[8,9,.4],[-9,10,1.1],[-11,-8,2]])c.at(x,z,a).boat();c.at(6,-8).jars(5);c.at(-4,9,.6).cloth(['#4c4a44','#5d5a50'],5,2)
  c.person({name:'Kanjō the bell keeper',look:dress('old',0),dx:2.6,dz:1,yaw:.2,talk:land.hunts.bell})
  c.person({name:'a fisher',look:dress('hat',1),dx:8,dz:6,work:'Fixing_Kneeling',talk:chat('The sand is black because it remembers. Or because of the rock. My wife says the rock.','Something walks in the marsh in the north. It walks like my uncle.')})
  c.person({name:'a fisher’s wife',look:dress('woman',3),dx:-6,dz:5,work:'Walk_Carry_Loop',route:[[c.X-6,c.Z+5],[c.X+4,c.Z+9],[c.X-8,c.Z-4]],talk:chat('Six rings. I count them every night in case he changes his mind.')})
  c.at(5,4).poleLamp()
  land.hold(c,'Kurohama Village',[['Captain',-15,-3,{route:[[-15,-3],[-13,5]]}],['Duelist',-16,1],['Spearman',-14,4,{route:[[-14,4],[-15,-7]]}],['Knife Thrower',-18,-2]])
 })
 site('Sazanami Harbor',c=>{
  const p=harbor(c,-PI/2);const h=[.2,1.1,5.4,4.6].map(a=>c.house(a,17,6,5,{roof:'#58626a'}));h.forEach(s=>door(c,s));home(c,h[1],'Sleep above the rope store')
  ferry(c,p.x*.8,p.z*.8,'Sazanami Harbor');c.at(5,-6).crates(4);c.at(7,3).jars();c.at(-4,-8,.7).stall('#3d5a66');c.at(3,8).poleLamp();c.at(p.x*.75+2,p.z*.75+2).poleLamp()
  c.person({name:'Umi the shell collector',look:dress('woman',3,{robe:'#5f8a8d'}),dx:p.x*.7-3,dz:p.z*.7+4,work:'Fixing_Kneeling',talk:land.hunts.shells})
  c.person({name:'Rin',look:dress('hat',2),dx:-4,dz:-6.6,yaw:0,talk:async(t,q)=>{await t.say(q.name,'Salt, rope and bandages. That is the whole sea.');await land.shop('Sazanami Harbor',['Linen Bandage','Rice Ball','Sake','Straw Hat','Bitter Root'],q.name)}})
  c.person({name:'an old sailor',look:dress('old',1),dx:6,dz:6,work:'Sitting_Talking_Loop',yaw:-1,talk:async(t,q)=>{
   if(state.flags.boats)return t.say(q.name,'Six boats. If you find the seventh, do not tell me.')
   await t.say(q.name,'Six boats went out to six rocks. None came home. I rowed behind the last one until I lost the sound of it.');await t.say(q.name,'The carved names still hang in the boathouse at the Ruined Castle. Turn them over. They wrote the way on the back.')
   note('Six boats','An old sailor in Sazanami says six boats never returned. Their nameplates hang at the Ruined Castle with directions on the back.');state.flags.boatsHint=true}})
  land.hold(c,'Sazanami Harbor',[['Captain',14,6,{route:[[14,6],[12,-6]]}],['Recruit',15,3],['Recruit',13,9,{route:[[13,9],[15,-4]]}],['Spearman',16,0]])
 })
 site('Kiyomi Harbor',c=>{
  const p=harbor(c,PI/2);const h=[2.4,3.1,3.9,1.6].map((a,i)=>c.house(a,18,i%2?8:6,5,{wall:i%2?'#c9c3b2':'#7f776a'}));h.forEach(s=>door(c,s));home(c,h[3],'Sleep in the net shed')
  ferry(c,p.x*.8,p.z*.8,'Kiyomi Harbor');c.at(-6,-4).crates(5);c.at(-5,7,.4).cart();c.at(4,-7).stall('#6d3f4d');c.at(0,9).poleLamp();c.at(-9,0).stoneLamp()
  c.person({name:'Bunta the net mender',look:dress('man',0),dx:p.x*.6,dz:p.z*.6+5,work:'Sitting_Idle_Loop',yaw:PI,talk:land.hunts.nets})
  c.person({name:'a merchant',look:dress('hat',3,{robe:'#7c4a5c'}),dx:4,dz:-5.6,yaw:0,talk:async(t,q)=>{await t.say(q.name,trust('Kiyomi Harbor')==='Wary'?'The collectors take a third. So do I, on top.':'No third today. Take your time.');await land.shop('Kiyomi Harbor',['Linen Bandage','Ash Powder','Whetstone','Star Iron','Lacquer Plate','Sake'],q.name)}})
  c.person({name:'a dock worker',look:dress('man',4),dx:-3,dz:3,route:[[c.X-3,c.Z+3,'PickUp_Table'],[c.X+p.x*.5,c.Z+p.z*.5,'PickUp_Table'],[c.X-7,c.Z-2]],talk:chat('We unload it, they count it, it goes north. We have never seen what comes back.')})
  land.hold(c,'Kiyomi Harbor',[['Captain',11,0],['Recruit',9,-3,{route:guardRoute}],['Duelist',11,-2,{route:[[11,-2],[-6,4]]}],['Heavy',12,2]])
 })
 site('Hinata',c=>{
  if(!state.flags.prologue)return land.prologue?.(c)
  c.at(0,0).well();c.reserve(0,0,3)
  const widow=c.house(.6,14,5.5,4.6),h=[1.7,2.9,4,5.1].map((a,i)=>c.house(a,16,5,4.4,i%2?{ruin:1,lit:false}:{}));h.forEach((s,i)=>i%2||door(c,s));home(c,widow,'Sleep in the widow’s house')
  for(let i=0;i<5;i++)c.at(-17+i*1.6,12+i*.4).grave(.5+.2*(i%2),'#6a675f',.05*i);c.at(5,5).stoneLamp(false)
  c.use({dx:-13.8,dz:13,r:2.6,label:()=>'Pour sake on the graves',when:()=>count('Sake')&&!state.flags.poured,act:async t=>{take('Sake');state.flags.poured=true;await t.say('','Five stones. One of them has your name on it.');befriend('Hinata');land.point('Somebody in Hinata saw you do it.')}})
  if(widow)c.person({name:'Chiyo',look:dress('woman',2),x:widow.door[0],z:widow.door[1],yaw:widow.a,talk:async(t,q)=>{
   if(!state.flags.metChiyo){state.flags.metChiyo=true;await t.say(q.name,'We ran. I looked back once. I wish I had not.');befriend('Hinata',2);give('Village Token');give('Binding Cord');t.float('Binding Cord');note('Hinata','They got away.')}
   else await t.say(q.name,pick(['The rice came up in the old field. Nobody planted it.','There is always a bowl for you here.','They will come back. They do not like unfinished work.']))}})
  c.person({name:'a farmer',look:dress('hat',0),dx:-6,dz:7,work:'Farm_Harvest',talk:chat('Twelve houses. We count them too.')})
 })
 // ---------------- strongholds ----------------
 // A wall that leaves a gate wherever a road crosses it.
 const wall=(c,x1,z1,x2,z2,put)=>{
  const n=Math.ceil(Math.hypot(x2-x1,z2-z1)),at=t=>[x1+(x2-x1)*t,z1+(z2-z1)*t],clear=t=>{const [x,z]=at(t);for(let k=0;k<8;k++)if(land.map.road(c.X+x+Math.cos(k*.785)*1.3,c.Z+z+Math.sin(k*.785)*1.3)>.2)return false;return true}
  let from=null;for(let i=0;i<=n;i++){const ok=clear(i/n);if(ok&&from===null)from=i;if(from!==null&&(!ok||i===n)){const to=ok?i:i-1;if(to-from>=2)put(...at(from/n),...at(to/n));from=null}}
 }
 const camp=(c,o={})=>{c.at(0,0).shed(4,3);c.at(5,-3,.6).rack();c.at(-5,2).crates(4);c.at(3,5).banner();c.at(-4,-5).banner('#34383f');c.at(0,4).poleLamp()}
 const raised=(id,coins)=>()=>{state.coins+=coins;land.hud.float('+'+coins+' coins');land.point(id+' has fallen.')}
 site('Higashi Fortress',c=>{
  for(let i=0;i<8;i++){const a=i/8*6.283+.39,b=(i+1)/8*6.283+.39,R=27,x1=Math.cos(a)*R,z1=Math.sin(a)*R,x2=Math.cos(b)*R,z2=Math.sin(b)*R;wall(c,x1,z1,x2,z2,(...p)=>c.at(0,0).palisade(...p))}
  for(const a of [.6,2.2,3.9,5.4])c.at(Math.cos(a)*20,Math.sin(a)*20).tower(5);c.at(0,0,.3).platform(6,5,.5);camp(c);const s=c.spot(8,6,3.1,15);if(s)c.b.house({w:8,d:6,wall:'#8d4038'})
  c.group('higashi',[['Recruit',8,8,{route:[[8,8],[-8,9]]}],['Recruit',-9,-6,{route:[[-9,-6],[9,-8]]}],['Spearman',12,0,{route:[[12,0],[4,13],[-12,2]]}],['Hatamoto',2,-9],['Heavy',-3,6],['Knife Thrower',14,10],['Hatamoto',0,1]],{again:8,reward:raised('Higashi Fortress',70)})
 })
 site('River Outpost',c=>{camp(c);c.at(9,9).tower(4.5);wall(c,-12,-10,-4,-13,(...p)=>c.at(0,0).palisade(...p));wall(c,12,-9,5,-13,(...p)=>c.at(0,0).palisade(...p));c.group('river outpost',[['Recruit',6,4,{route:guardRoute}],['Recruit',-7,-3,{route:[[-7,-3],[7,-6]]}],['Spearman',3,-6],['Knife Thrower',10,6],['Duelist',-2,2]],{again:5,reward:raised('River Outpost',40)})})
 site('Ruined Castle',c=>{
  const R=24;for(const [a,b,br] of [[[-R,-R],[-6,-R],.5],[[6,-R],[R,-R],.8],[[R,-R],[R,-5],.4],[[R,7],[R,R],.7],[[-R,R],[-R,-R],.55]]){wall(c,...a,...b,(...p)=>c.at(0,0).rampart(...p,3.8,br))}
  const k=c.spot(13,13,-1.9,15);if(k)c.b.keep(11,3,.6)
  for(let i=0;i<5;i++)c.at(9+i*1.5,13,PI).armorStand(i%2?'#4d5a62':'#5d646a','#8fa4ad');c.at(-12,14).stoneLamp(false);c.at(13,-10).stoneLamp(false);for(let i=0;i<6;i++)c.at(-17+i*2.3,17+i%2).grave(.8,'#70726c',.07*(i-3))
  const s=c.spot(6,5,2.7,17);if(s){c.b.house({w:6,d:5,ruin:1,lit:false});c.use({x:s.x,z:s.z,r:2.4,label:()=>'Turn over the nameplates',when:()=>!state.flags.boats,act:async t=>{await t.say('','Six boards, six names, worn smooth where a thumb goes. On the back of each is a bearing cut with a knife.');state.flags.boats=true;note('Six bearings','Blind Reef, southwest of Sazanami. Red Basin, west of Tsukimi. White Bell, east of the snow. Split Lantern, northeast of Kiyomi. Briar Isle and Puppet Isle, far south. The ferrymen can take me.');t.toast('The ferrymen can now take you to six islands.')}})}
  c.at(0,1).bell(3.4,'#4f5a58')
  land.trials.Death(c)
  c.group('hollow',[['Hollow Guard',8,9],['Hollow Guard',-9,7],['Hollow Guard',-6,-10],['Hollow Guard',11,-7]],{again:1.4,aware:false})
  if(tier('Execution')>=2||state.sins>1)c.group('hollow captain',[['Hollow Captain',-3,-5]],{again:9,reward:()=>land.point('The captain of the ruined castle is quiet.',2)})
 })
 site('Shogun’s Temple',c=>{
  c.at(0,24).torii(5,5);c.at(0,16,0).torii(4.4,4.4);for(const x of [-6.6,6.6])for(const z of [9,16,23])c.at(x,z).stoneLamp();c.at(0,-44).keep(15,3,0)
  c.use({dx:0,dz:-1.2,r:3,label:()=>'Open the gate',when:()=>!state.flags.templeOpen&&state.sins>6,act:t=>land.openTemple(t)})
  c.group('temple',[['Hatamoto',-4,12],['Hatamoto',4,12],['Hatamoto',-8,17,{route:[[-8,17],[8,17]]}],['Hatamoto Spear',8,13],['Hatamoto Spear',-9,10]],{again:8,reward:raised('The temple guard',90)})
 })
 // ---------------- wild places ----------------
 site('Kazan Plains',c=>{
  c.at(-3,-12).shed(3,2.4);c.at(4,-11,.4).cart();c.at(8,9).stoneLamp();c.at(-9,10).torii(2.6,2.8,'#6e5a3c')
  c.person({name:'a road keeper',look:dress('hat',4),dx:-3,dz:-9.5,work:'Idle_FoldArms_Loop',talk:chat('East, the Toll Keeper. He used to pay soldiers. Now he is paid for them.','Grass taller than a man, and no wind, and it moves. Do not stop there.','There is a stand by the river bridge. They use it on market days.')})
  c.group('plains bandits',[['Knife Thrower',24,18],['Recruit',21,16],['Recruit',26,15]],{again:2})
 })
 site('Blossom Forest',c=>{const s=c.spot(9,6,2.4,13);if(s)c.b.house({w:9,d:6,roof:'#5b4a4d'});c.at(5,5).stoneLamp();c.at(-5,-6).stoneLamp();c.at(0,11).torii();land.stories.inn(c,s)})
 site('Bamboo Grove',c=>{
  const s=c.spot(4.5,4,1.2,9);if(s)c.b.house({w:4.5,d:4,roof:'#7a6b48'});c.at(4,-4).rack()
  c.person({name:'Suzu the hunter',look:dress('woman',2,{robe:'#4f5c41'}),dx:2,dz:-3,yaw:1,talk:async(t,q)=>{
   if(state.quests.grove===1&&c.groups.some(g=>g.id==='cutters'&&!g.done))await t.say(q.name,'Four of them. Two with spears by the path. You will hear the knife before you see it.')
   else if(!state.flags.suzu){if(state.quests.grove!==2){await t.say(q.name,'Stand still. You have walked past four people to get here. They are all still watching you.');const i=await t.ask(q.name,'They cut the grove for spears. I cut them for the grove. Help me and I will show you how to see.',['Help her','Not today']);if(i===0){state.quests.grove=1;note('Bamboo Grove','Suzu wants the spear cutters in the Bamboo Grove dead.');c.group('cutters',[['Spearman',14,9],['Spearman',-13,8],['Knife Thrower',12,-13],['Recruit',-12,-10]],{again:99,reward:()=>{state.quests.grove=2;land.hud.toast('Return to Suzu.')}})}}
    if(state.quests.grove===2){state.flags.suzu=true;await t.say(q.name,'The grove is louder. Good.');if(!has('Eagle Eye')){learn('Eagle Eye',true);t.toast('Learned Eagle Eye. Press V.')}else land.point('Suzu nods once.')}}
   else await t.say(q.name,'Stalks that are cut stay cut. People grow back.')}})
 })
 site('Kirisawa Marshes',c=>{
  for(const [x,z,a,l] of [[0,-14,0,12],[0,-2,0,12],[1,10,1.57,12],[13,10,0,9]])c.at(x,z,a,.55).pier(l,1.7);c.at(0,-16).torii(2.6,2.8,'#4a5550');c.at(12,12).stoneLamp(false);for(let i=0;i<5;i++)c.at(-7-i*1.3,3+i*2).grave(.6,'#5d665f',.1)
  let next=0;c.tick(dt=>{const p=land.player.pos;next-=dt;if(next>0||Math.hypot(p.x-c.X,p.z-c.Z)>26||land.world.deckAt(p.x,p.z)||fight.alive.filter(e=>e.rank.wet).length>2)return;next=9;const a=land.player.yaw+PI+Math.random()-.5,e=fight.spawn('Drowned',p.x+Math.sin(a)*3.2,p.z+Math.cos(a)*3.2);e.emerge();land.effects.ring(e.pos.clone().setY(e.pos.y+.1),'#5d8a76',3);(c.drowned||=[]).push(e);if(!state.flags.marsh){state.flags.marsh=true;land.hud.toast('Something came out of the reeds. Stay on the boards.')}})
  c.onLeave=()=>{for(const e of c.drowned||[])if(fight.enemies.includes(e)){e.remove();fight.enemies.splice(fight.enemies.indexOf(e),1)}}
  c.pickup('marsh cord','Untie the cord',{dx:13,dz:18},()=>{give('Binding Cord');land.hud.float('Binding Cord')})
 })
 site('Mizu Shrine',c=>{
  c.at(0,9).torii(3.8,4);c.at(0,0).house({w:5,d:4,wall:'#93392e',door:2});for(const x of [-4,4])for(const z of [3,7])c.at(x,z).stoneLamp();c.reserve(0,0,5)
  c.person({name:'the shrine keeper',look:dress('woman',0,{robe:'#e6e0d2',accent:'#93392e'}),dx:3,dz:4.6,yaw:0,work:'Farm_Watering',talk:async(t,q)=>{if(!state.flags.isamu1&&!state.flags['sin:Wrath']){await t.say(q.name,'The man with the broken horn. Every month he buys thirty-one prayer strips and pays for thirty-two.');await t.say(q.name,'I asked who the last one was for. He said, for himself.');state.flags.isamu1=true;note('Thirty-one names','Isamu keeps the graves at the old field hospital, south of the road between the Bamboo Grove and River Outpost.');return t.say(q.name,'The old field hospital. South of the road, between the bamboo and the outpost. He will know you are there. He always knows who is at the gate.')}
   await t.say(q.name,'The dead do not hate you. They only have nothing else to do.');await land.shop('Mizu Shrine',['Prayer Tag','Binding Cord','Rice Ball'],q.name)}})
  c.use({dx:0,dz:.4,r:2,label:()=>'Pray',act:async()=>land.rest('You kneel until your knees hurt, then a while longer.')})
 })
 site('Snowfield Pass',c=>{c.at(-5,3).cairn();c.at(6,-5).cairn();c.at(0,9).shed(3,2.5,2,'#8d8f8c');land.stories.snow(c);c.group('masks',[['Masked',-11,-8],['Masked',-9,-10],['Masked',-13,-10],['Mourner',-15,-4]],{again:3})})
 site('Kanzan Range',c=>{c.at(0,-8).torii(3,3.2);c.at(5,4).cairn();c.group('kanzan',[['Puppet',-6,-4],['Recruit',7,-7]],{again:3})})
 site('Tensui Cave',c=>{
  c.b.frame(c.X,c.Z-6,0);for(let i=0;i<9;i++){const a=i/8*PI;c.b.add(new THREE.DodecahedronGeometry(1.5+.4*(i%3)),'#5d5c58',Math.cos(a)*4,Math.sin(a)*3.3-.2,0,[i,i,0],.6)}c.b.add(new THREE.CircleGeometry(3.4,16,0,PI),'#060909',0,0,.2);c.b.wall(0,-.6,5,.7);c.at(4,2).stoneLamp(false);c.at(-5,3).crates()
  c.use({dx:0,dz:-4,r:2,label:()=>'Look inside',act:t=>t.say('','Charcoal tracks go in and do not come out. Cold air moves past you, upward. The path to the summit starts behind the cave.')})
  if(state.flags.oni1)c.at(3,-1.5,.4).box(0,0,0,1.5,.5,1.1,'#5d4a3a').box(0,.5,0,1.1,.35,.8,'#8a8474')
  c.use({dx:3,dz:-1.5,r:2,label:()=>'Search the bell mold',when:()=>state.flags.oni1&&!state.flags.oni2,act:async t=>{const s='Leave by the north vent. Three cairns. At the third, face the peak. Strike the iron that gives no echo.';await t.letter('Rubbing inside the mold',s);state.flags.oni2=true;note('The bell that never rang',s)}})
  c.use({dx:0,dz:-3.2,r:1.8,label:()=>'Climb the north vent',when:()=>state.flags.oni2,act:async()=>{const s=land.map.site('Black Bell Forge');await land.sail('Black Bell Forge',s.x,s.y+2)}})
  c.pickup('tensui plate','Take the plate from the dead porter',{dx:-4,dz:1},()=>{give('Lacquer Plate');land.hud.float('Lacquer Plate')})
 })
 site('Tsukimi Islands',c=>{back(c,-14,11);land.hunts.plaque(c)})
 site('Enoshima Island',c=>{back(c,7,9);c.at(-2,-4).torii();c.at(3,-3).stoneLamp()})
 // ---------------- summits ----------------
 site('Cold Anvil',c=>{
  c.at(0,0,.5).anvil();c.b.round(0,0,.4);for(let i=0;i<5;i++){const a=i*1.257;c.at(Math.cos(a)*5.5,Math.sin(a)*5.5).cairn(1.3)}c.at(0,-4).torii(3,3.4,'#4a5a64')
  c.group('anvil',[['Captain',3,5],['Spearman',-4,5],['Heavy',5,-2]],{again:4})
  c.use({dx:0,dz:0,r:2.1,label:()=>'Use the Cold Anvil',act:t=>forge(t,land)})
 })
 const view=(name,text,flag,gift)=>site(name,c=>{c.at(0,0).cairn(1.6);c.at(2.5,-1).stoneLamp();c.use({dx:0,dz:0,r:2.2,label:()=>'Look out',act:async t=>{await t.vista(1);await t.say('',text);await t.vista(0);if(!state.flags['view:'+name]){state.flags['view:'+name]=true;for(const s of land.map.sites)if(Math.hypot(s.x-c.X,s.y-c.Z)<520&&s.icon!=='site'&&!state.found.includes(s.name))state.found.push(s.name);land.point('You marked what you could see.');gift&&(give(gift),t.float(gift))}}})})
 view('Aoba Watch Post','Gold plains to the southeast. Smoke from no chimney. In the west the sea, and one road that everyone has to use.')
 view('Castle Lookout','Below you the castle keeps its gates shut against nobody. Shapes walk the wall at the hour the watch would change.',0,'Prayer Tag')
 view('Higashi Ridge','You can count the fortress from here. Seven men, one gate, one tower that nobody climbs.',0,'Star Iron')
 view('Kurohama Cairn','Black sand, black water. Far to the south an island with a red gate.',0,'Bitter Root')
 site('Hermit’s Ledge',c=>{c.at(0,-3).house({w:4,d:3.4,roof:'#7a6b48'});c.at(3,2).cairn();c.person({name:'the hermit',look:dress('old',0,{robe:'#5f5a50'}),dx:1.5,dz:1.5,work:'Sitting_Idle_Loop',yaw:.6,talk:async(t,q)=>{
  await t.say(q.name,'People climb up here to ask how to win.');const left=skills.filter(s=>s.kind==='sealed'&&!has(s.name)),s=left.find(s=>has(s.needs))||left[0]
  if(s)await t.say(q.name,'One thing cannot be practiced. '+s.name+'. Learn everything else '+s.branch.toLowerCase()+' has to teach, carry '+s.magic+' with you, and go back to '+s.site+'.');if(!state.flags.hermit){state.flags.hermit=true;note('Sealed skills','Each branch ends in a skill that cannot be bought. Learn the fifth tier, own the right magic and finish the ritual where that magic was found.');land.point('The hermit pours you tea made of snow.')}}})})
 land.add('roadside shrine',1385,575,8,c=>{c.at(0,0).statue();c.at(2,1).stoneLamp()})
}
// The Cold Anvil hardens steel. Magic is tied at the black rock.
async function forge(t,land){
 const twin=state.sins>=4&&skills.some(s=>s.kind==='sealed'&&has(s.name))&&!state.flags.twin
 const k=await t.ask('The Cold Anvil','So cold that it burns. Snow never falls on it.',['Temper a sword · Star Iron','Plate an armor · Lacquer Plate',...(twin?['Twin binding · two Binding Cords']:[]),'Nothing'])
 if(twin&&k===2){if(!take('Binding Cord',2))return t.say('','You need two cords.');await t.strikes();state.flags.twin=true;land.point('Matching magics now strengthen each other.');return}
 if(k>1)return
 const sword=k===0,own=[...new Set(sword?state.swords:state.armors)],n=sword?state.sword:state.armor,metal=sword?'Star Iron':'Lacquer Plate'
 if(sword&&(state.temper[n]||0)>=3)return t.say('',n+' cannot get any harder.');if(!sword&&state.plated[n])return t.say('',n+' is plated already.')
 if(!count(metal))return t.say('','You need '+metal+'.')
 await t.say('',n+'. Strike when the mark closes. Three times.');const good=await t.strikes();if(good<2)return t.say('','It did not take. The metal is still good.')
 take(metal);if(sword){state.temper[n]=(state.temper[n]||0)+1;hud_(land,n+' cuts deeper.')}else{state.plated[n]=true;hud_(land,n+' holds one more wound.')}land.effects.ring(land.player.pos.clone().setY(land.player.pos.y+.1),'#a9c6d6',6,.9);changed()
}
const hud_=(land,text)=>land.hud.toast(text)
