import {lot,H,by,prop,row,alley,hug,stairTo,rect} from '../lib.mjs'
// Sakaida: the war hamlet in the gully.
const V={name:'Sakaida',key:'sakaida',
 char:'Gully village split by a dry stream bed: a low west bank and a higher east bank, each a walled terrace with its own lane, joined by two plank bridges, a watchtower on the rise above.',
 streets:[
  {id:'main',kind:'main',w:5,pts:[[2,33],[1,24],[1.5,14],[-3,6]]},
  {id:'wl',kind:'lane',w:3,pts:[[-3,6],[-5,-4],[-5.5,-16],[-4,-27]]},
  {id:'el',kind:'lane',w:3,pts:[[24,-21],[24.5,-8],[23,6.5]]},
  {id:'sel',kind:'lane',w:3,pts:[[3.5,14.5],[14,14],[23,11.5],[32,13],[40,14]]},
  {id:'br1',kind:'lane',w:2.4,pts:[[-4,-16],[24.5,-16]]},
  {id:'br2',kind:'lane',w:2.4,pts:[[-4.6,-2],[24,-2]]},
  {id:'tp',kind:'path',w:2,pts:[[-3.8,7],[-14,8.5],[-23,10.5]]},
 ],
 plazas:[{id:'gully mouth square',poly:[[-6,6],[6,5],[7,12.5],[-2,13]]}],
 terraces:[
  {id:'west bank',h:5.1,poly:[[-20,-28],[6,-28],[6,4],[-20,4]]},
  {id:'east bank',h:5.8,poly:rect(15,-24,34,8)},
 ],
 // the two plank bridges are gentle ramps from 5.1 to 5.8 across the gully
 ramps:[{id:'bridge 1',poly:rect(5.9,-17.5,15.1,-14.5),from:[6,-16,5.1],to:[15,-16,5.8]},{id:'bridge 2',poly:rect(5.9,-3.5,15.1,-0.5),from:[6,-2,5.1],to:[15,-2,5.8]}],
 fields:[
  {kind:'dry stream bed',poly:rect(7.1,-42,13.9,-17.6)},
  {kind:'dry stream bed',poly:rect(7.1,-14.4,13.9,-3.6)},
  {kind:'dry stream bed',poly:rect(7.1,-0.4,13.9,9.5)},
 ],
 houses:[],props:[],fences:[],solids:[],anchors:{},
 view:[2,22,180],
}
stairTo(V,'east bank stair',[23,9],180,2.4,4.8,5.8)
// west bank: houses either side of the west lane (moving north, L = west)
row(V,'wl','L',3,[
 {id:'WA1',type:'farm',w:8,d:6,set:1.0,skew:4,gap:2,roof:'kayabuki',smoke:true},
 {id:'WA2',type:'minka',w:6.5,d:5,set:.8,gap:2.4,burn:true},
 {id:'WA3',type:'minka',w:7,d:5,set:.6,skew:-3},
])
V.houses.push(H('WB2','nagaya',0.9,-9,-90,8,4.5,{porch:.8,burn:true,role:'soldiers billeted here'}))
V.houses.push(H('WB3','minka',0.9,-21.8,-90,6,4.5,{porch:.8}))
// east bank (moving south, L = east)
row(V,'el','L',2,[
 {id:'EA1',type:'nikai',w:7,d:6,set:.4,gap:1.2,role:'headman’s house, two storeys'},
 {id:'EA2',type:'minka',w:7,d:5,set:.8,gap:2.4,smoke:true},
 {id:'EA3',type:'farm',w:8,d:6,set:1.0,skew:-3,roof:'kayabuki'},
])
V.houses.push(H('ER1','minka',18.4,-20.6,90,5,4.5,{porch:.8}))
V.houses.push(H('ER2','kura',18.6,-9,90,6,4.5))
V.houses.push(H('ER3','minka',18.4,3.2,90,6,4.5,{porch:.8,burn:true}))
// by the ford at the gully mouth
row(V,'main','L',3,[{id:'M1',type:'minka',w:7,d:5,set:.8,skew:3,gap:2.4},{id:'M2',type:'smithy',w:7,d:5.5,set:.4,role:'armourer, soot-black, forge smoke',smoke:true}])
row(V,'main','R',4,[{id:'M3',type:'shop',w:6.5,d:5.5,set:.3,role:'awning stall: crates of produce, dried crops'}])
row(V,'sel','R',24,[{id:'S1',type:'minka',w:6.5,d:5,set:.8,skew:3,gap:1.3},{id:'S2',type:'kura',w:4.5,d:5,set:.5}])
const P=(k,p,a,o)=>V.props.push(prop(k,p,o||{a}))
// the rise: watchtower, banner pole, a red maple leaning over the path
P('tower',[-27,13.5]);P('bannerpole',[-24,7.5]);P('maple',[-18,12.5]);P('banner',[-1,16]);P('banner',[5,16.5])
// gully mouth square
P('stall',[5.2,11],10);P('produce',[4.8,8.6],10);P('bench',[-5.6,8.4],80);P('lamppost',[1,5.2])
// bridges: lantern posts at each end
for(const z of [-16,-2]){P('lantern',[5.4,z-1.6]);P('lantern',[15.6,z-1.6])}
// west lane
hug(V,'drycrops','wl',8,'L',{walk:1});hug(V,'barrels','wl',20,'R');hug(V,'wheel','wl',27,'L');hug(V,'lantern','wl',12,'R');hug(V,'lantern','wl',26,'R');hug(V,'pots','wl',30,'L')
// east lane
hug(V,'woodpile','el',6,'R');hug(V,'lantern','el',10,'L');hug(V,'drycrops','el',20,'L',{walk:1});hug(V,'barrel','el',24,'R')
hug(V,'crates','sel',22,'R');hug(V,'cart','sel',30,'R',{long:true});hug(V,'lantern','sel',12,'L')
hug(V,'rack','main',14,'R',{note:'spear rack'});hug(V,'dummy','main',18,'L')
P('maple',[30,-22]);P('maple',[-17,-24])
V.anchors={
 entries:[[2,32.5],[39.5,14],[-4,-26.5]],
 well:[4.6,7],fire:[-3.2,11.4],poster:[3.6,24],
 bell:{at:[-25,10.5],door:[-22.5,10.5],a:90},runner:[26.4,-9],
 guards:[['Captain',1.5,7.5],['Spearman',-4,4,[[-4,4],[8,12.5]]],['Recruit',20,-16,[[20,-16],[-2,-16]]],['Recruit',-7,-1]],
 kneel:[[-1,7],[2.6,6.2]],
 seats:[[-5.6,8.4],[17,13.6]],work:[[27,-12.5]],
 npcs:[],
}
V.restHouse='EA2'
V.burnOrder=['WB2','WA2','ER3']
V.notes={
 street:'The road passes south of the village; the main street (5 m) climbs north from it into the mouth of the gully and ends in a small square where the stream bed widens. From there the west lane (3 m) runs north along the low west bank and a lane runs east past the ford to the stair up the east bank. Two plank bridges (2.4 m) cross the dry bed between the two terrace lanes.',
 landmark:'The watchtower on the south-west rise above the square, with a war banner on a tall pole beside it, and the dry stream bed of white stones running through the middle of the village under the two bridges.',
 elevation:'Two terraces. West bank 5.1 m (x −20…6, z −28…4: fill up to 1 m in the north, trims the south); east bank 5.8 m (x 15…34, z −24…8: cut 0.5 m in the east, fill up to 1.4 m by the gully). Retaining walls of rough stone on the gully side of both banks (0.7 m west, 1.4 m east), on the north ends, and along the south edge of the east bank (up to 1.2 m). The dry bed (4.3 m) between them is left natural and blocked with boulders. Two plank bridges, 2.4 m wide, 9 m long, rising 0.7 m west to east. East bank stair: 4 steps, 2.4 m wide, riser .18, tread .32, from the ford lane up to the east lane. No reshaping south of the terraces.',
}
export default V
