import {lot,H,by,prop,row,alley,hug,stairTo,rect} from '../lib.mjs'
// Sugimori: the temple hamlet in the cedar hollow.
const V={name:'Sugimori',key:'sugimori',
 char:'Cedar-ringed temple hamlet: a torii avenue steps down from the east road into a hollow, where the temple hall stands over a dark pond; the houses string along a lane on the hollow’s southern lip.',
 streets:[
  {id:'road',kind:'main',w:5,pts:[[26,-34],[29.5,-14],[31,4],[31,30]]},
  {id:'sando',kind:'main',w:4,pts:[[29,-10],[14.4,-10],[6,-12]]},
  {id:'vl',kind:'main',w:4.5,pts:[[31,4],[20,2.5],[8,1.5],[-6,2.5],[-20,4],[-32,8]]},
  {id:'wl',kind:'lane',w:3,pts:[[-14,3.2],[-16,-10],[-12,-24],[-6,-30]]},
  {id:'sl',kind:'alley',w:2.4,pts:[[16.4,3.6],[16.4,13],[14,24]]},
 ],
 plazas:[{id:'temple court',poly:[[-3,-15],[14,-15],[14,-5],[-3,-5]]}],
 terraces:[
  {id:'torii landing',h:5.2,poly:rect(26,-14,34,-6)},
  {id:'avenue',h:4.4,poly:rect(17,-14,25,-6)},
  {id:'temple floor',h:3.6,poly:[[-4,-31],[16,-31],[16,-5],[-4,-5]]},
 ],
 ramps:[{id:'south ramp',poly:rect(4,-5.2,10.5,0),from:[7,-5,3.6],to:[7,0,4.1]}],
 water:[{id:'pond',poly:[[-2,-25],[3,-27],[6,-23],[5,-18],[0,-17],[-2.5,-20]]}],
 bridges:[],
 houses:[],props:[],fences:[],solids:[],anchors:{},
 view:[24,-10,270],
}
stairTo(V,'torii stair',[26,-10],90,4,4.4,5.2)
stairTo(V,'temple stair',[16,-10],90,4,3.6,4.4)
// the temple hall and its storehouse on the hollow floor
V.houses.push(H('T1','hall',8.5,-25,0,10,7,{roof:'irimoya',role:'temple hall: raised floor, deep eaves, lit inside'}))
V.houses.push(H('T2','kura',-1,-10,90,4.5,5,{role:'temple storehouse'}))
// the lip lane (moving west, R = north toward the hollow, L = south)
row(V,'vl','L',6,[
 {id:'V1',type:'minka',w:7,d:5,set:.8,gap:3.4,smoke:true},
 {id:'V2',type:'nagaya',w:8.5,d:4.5,set:.6,gap:3.4,burn:true},
 {id:'V3',type:'shop',w:6.5,d:5.5,set:.3,gap:2,role:'incense and candles'},
 {id:'V4',type:'minka',w:7,d:5,set:.8,skew:-4,gap:2.4,burn:true},
 {id:'V5',type:'farm',w:8,d:6,set:1.0,roof:'kayabuki',smoke:true},
])
V.houses.push(H('V6','minka',-9.7,-8.4,-81,6,4.5),H('V7','kura',-9.4,-16.6,-98,4.5,5))
// the west lane climbs the slope toward the cedars (moving north, L = west)
row(V,'wl','L',3,[
 {id:'W1',type:'minka',w:6.5,d:5,set:.8,skew:4,gap:1.3},
 {id:'W2',type:'farm',w:8,d:6,set:1.0,skew:-3,gap:2.4,roof:'kayabuki',burn:true},
 {id:'W3',type:'minka',w:6,d:4.5,set:.8},
])
// south lane down toward the paddies
V.houses.push(H('S1','minka',21.4,17.8,-100,6.5,5),H('S2','farm',19.6,27,-108,7.5,5.5,{roof:'kayabuki'}))
const P=(k,p,a,o)=>V.props.push(prop(k,p,o||{a}))
// torii avenue: two torii, stone lanterns paired down the avenue, banners
P('torii',[29.5,-10],90);P('torii',[19,-10],90);P('banner',[27.2,-13]);P('banner',[27.2,-7])
for(const x of [18,21,24])for(const z of [-12.8,-7.2])P('stonelamp',[x,z])
// temple court
P('stonelamp',[4.5,-14]);P('stonelamp',[12.5,-14]);P('bell',[-1,-17.5],0,{a:0,note:'temple bell in a frame'});P('maple',[15,-29]);P('maple',[-3,-28]);P('bench',[10,-6.4],0)
// the cedar ring: tall cedars on the rims (every tree a big cylinder trunk and dark tiers)
for(const [x,z] of [[-20,-30],[-26,-22],[-28,-12],[20,-28],[22,-20],[-10,-36],[0,-36],[14,-35],[36,-24],[36,10],[-34,0],[-28,18],[24,27],[-8,16]])P('tree',[x,z])
// lane dressing
for(const s of [4,16,28,40])hug(V,'lantern','vl',s,s%8?'L':'R')
hug(V,'barrels','vl',21,'R');hug(V,'drycrops','vl',12,'L',{walk:1});hug(V,'wheel','vl',46,'L');hug(V,'pots','vl',30,'R')
hug(V,'woodpile','wl',9,'R');hug(V,'lantern','wl',16,'R');hug(V,'drycrops','wl',22,'L',{walk:1})
hug(V,'straw','sl',9,'L');hug(V,'bucket','sl',12,'L')
// paddies in the low south-west, fenced
V.fields=[{kind:'paddy',poly:[[-40,14],[-30,13],[-26,26],[-40,30]]},{kind:'paddy',poly:[[-24,22],[-12,20],[-10,32],[-24,34]]}]
V.anchors={
 entries:[[26.5,-33],[31,29.5],[-31.5,8],[-6.5,-29.5]],
 well:[-8.5,-1.5],fire:[5,-8],poster:[25,1.2],
 bell:{at:[-1,-17.5],door:[1.3,-17.5],a:0},runner:[-10,4.5],
 guards:[['Captain',4,-1,[[4,-1],[8,-8]]],['Knife Thrower',11,-7],['Duelist',-9,1,[[-9,1],[9,3]]],['Recruit',8,3]],
 kneel:[[2,-11],[6,-8]],
 seats:[[10,-6.4],[-5,5.6]],work:[[-12.5,-6]],
 npcs:[],
}
V.restHouse='V1'
V.burnOrder=['V2','W2','V4']
V.notes={
 street:'The east road (5 m) runs along the rim. The torii avenue (4 m) leaves it through a torii and steps down twice into the hollow to the temple court. The hamlet’s lane (4.5 m) follows the southern lip of the hollow from the road westward, with a ramp down to the temple court, a lane climbing north-west into the cedars and a lane south to the paddies.',
 landmark:'The temple hall on the hollow floor, its pond and bell frame, seen from the torii at the top of the avenue with cedars closing in all round.',
 elevation:'Three levels. Torii landing 5.2 m (x 26–34 at the road, natural); avenue 4.4 m (x 17–25, cut up to 0.4 m); temple floor 3.6 m (x −4…16, z −31…−5, cut/fill ≤0.5 m). Retaining walls: 0.8 m below the torii landing, 0.8 m below the avenue, and up to 0.8 m around the north and west of the temple floor. Stairs: torii stair 4 m wide, 5 steps; temple stair 4 m wide, 5 steps (riser .18, tread .32). South ramp 6.5 m wide from the temple court up 0.5 m to the lip lane. The pond is real water inside the court.',
}
export default V
