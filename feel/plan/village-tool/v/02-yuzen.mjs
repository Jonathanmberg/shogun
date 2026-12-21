import {lot,H,by,prop,row,alley,hug,rect} from '../lib.mjs'
// Yuzen: the dyers' crossroads.
const V={name:'Yuzen Village',key:'yuzen',
 char:'Dyers’ crossroads: three roads meet at a small triangular square; a stone channel of blue water runs along the main street and long dyed cloths hang across the lanes.',
 streets:[
  {id:'main',kind:'main',w:7,pts:[[-40,3.4],[-23.8,2.6],[-7.8,1.1],[0,0],[15.6,-2.8],[31.2,-6.3],[42,-9]]},
  {id:'sw',kind:'main',w:6,pts:[[-5.5,10],[-8.5,13],[-14.5,20.5],[-24.3,33.2]]},
  {id:'s',kind:'main',w:6,pts:[[1.5,11],[1.2,15],[-0.7,20],[-2,36]]},
  {id:'nl',kind:'lane',w:3,pts:[[-34,2],[-30,-9],[-12,-12.5],[8,-15.5],[26,-19],[38,-18],[42,-9]]},
  {id:'sl',kind:'lane',w:3,pts:[[4.2,15],[18,12.5],[30,9.5],[38,6],[44,-6.5]]},
  {id:'xl',kind:'lane',w:2.6,pts:[[-21.5,31],[-1.6,31]],labelAt:.25},
 ],
 plazas:[{id:'dye square',poly:[[-6,3.5],[5,2.6],[4.5,11.5],[-1.5,13],[-7.5,10.5]]},{id:'drying yard',poly:[[-4,14],[-2,22],[-6,30],[-10,25]]}],
 houses:[],props:[],fences:[],solids:[],anchors:{},
 view:[-30,3,90],
}
row(V,'main','L',14,[
 {id:'N1',type:'minka',w:7,d:5,set:.8,skew:2,gap:2.4},
 {id:'N2',type:'nagaya',w:10,d:4.5,set:.6,gap:2.4,burn:true,role:'row house of dye workers'},
 {id:'N3',type:'nagaya',w:9,d:5.5,set:1.6,gap:3,role:'Hana’s dye house: open front, indigo vats outside, cloth racks'},
 {id:'N4',type:'shop',w:7,d:6,set:.3,gap:2.2,role:'Ichiro’s shop: awning, stall'},
 {id:'N5',type:'nikai',w:7,d:6,set:.4,gap:2.6},
 {id:'N6',type:'minka',w:7.5,d:5,set:1.0,skew:-3},
])
row(V,'main','R',6,[
 {id:'S1',type:'minka',w:7,d:5,set:.8,skew:-2,gap:2.6,burn:true},
 {id:'S2',type:'farm',w:8,d:6,set:1.2,roof:'kayabuki'},
])
row(V,'main','R',45.5,[
 {id:'S4',type:'nikai',w:7,d:6,set:.4,gap:2.4},
 {id:'S5',type:'kura',w:4.5,d:6,set:.6,gap:1.4},
 {id:'S6',type:'minka',w:7,d:5,set:.8,gap:2.6,burn:true},
 {id:'S7',type:'minka',w:6.5,d:5,set:1.2,skew:-4},
])
// outside the two south roads
row(V,'sw','R',18,[
 {id:'Y1',type:'minka',w:6.5,d:5,set:1.0,skew:-4},
])
row(V,'s','L',8,[
 {id:'Z1',type:'shop',w:6.5,d:5.5,set:.3,skew:3,gap:3,role:'thread and dye-cake shop'},
 {id:'Z2',type:'kura',w:4.5,d:5.5,set:.6},
])
// outer north row behind the back lane: packed tight, lean-tos in the narrow gaps
row(V,'nl','L',15,[
 {id:'B1',type:'farm',w:8,d:6,set:1.2,gap:2,roof:'kayabuki',smoke:true},
 {id:'B2',type:'minka',w:6.5,d:5,set:.8,gap:2.4},
 {id:'B3',type:'nikai',w:7,d:6,set:.5,gap:1.4},
 {id:'B4',type:'kura',w:4.5,d:5.5,set:.6,gap:2.6},
 {id:'B5',type:'minka',w:7,d:5,set:.9,gap:1.4,smoke:true},
 {id:'B6',type:'nagaya',w:9,d:4.5,set:.6,gap:2.4,role:'dyers’ row house'},
 {id:'B7',type:'minka',w:6.5,d:5,set:1,skew:-4},
])
// south-east back lane behind the S row
row(V,'sl','R',12,[
 {id:'T1',type:'minka',w:6.5,d:5,set:.8,gap:2},
 {id:'T2',type:'farm',w:8,d:6,set:1.2,gap:2.4,roof:'kayabuki'},
 {id:'T3',type:'minka',w:6.5,d:5,set:.8,skew:3,smoke:true},
])
alley(V,'a1',2.6,'N2','nl',{shift:.2});alley(V,'a2',2.4,'N5','nl');alley(V,'a3',2.4,'N1','nl')
const P=(k,p,a,o)=>V.props.push(prop(k,p,o||{a}))
// the dye channel: a stone-lined runnel along the north edge of the main street, plank crossings at every door
for(let s=10;s<78;s+=4)hug(V,'drain','main',s,'L',{walk:1,inside:true,note:'channel'})
hug(V,'vats','main',46.4,'L');hug(V,'cloth','main',40,'L',{walk:1})
hug(V,'barrels','main',58.5,'L');hug(V,'stall','main',56,'L')
for(const s of [6,20,34,52,66])hug(V,'lantern','main',s,s%4?'R':'L')
hug(V,'cloth','a1',3,'L',{walk:1,note:'long cloths hung across the alley on poles'});hug(V,'cloth','a1',7,'L',{walk:1});hug(V,'pots','a1',5,'R')
hug(V,'cloth','a2',4,'L',{walk:1});hug(V,'barrel','a2',6,'R');hug(V,'plant','a2',2,'L')
hug(V,'woodpile','a3',4,'R');hug(V,'laundry','a3',6,'L',{walk:1})
hug(V,'rack','nl',4,'R');hug(V,'rack','nl',44,'R');hug(V,'rack','nl',50,'R');hug(V,'vats','nl',44,'R');hug(V,'cart','nl',54,'R',{long:true})
P('cloth',[-4.5,17],70,{walk:1,a:70});P('cloth',[-6,21],70,{walk:1,a:70});P('cloth',[-7,25],60,{walk:1,a:60});P('vats',[-3.2,20.5],0);P('tree',[-7.6,28.5])
hug(V,'straw','sw',24,'R');
// the dye water: the channel leaves the square, runs through the drying yard and becomes a stream going south; an arched plank bridge carries the cross lane over it
V.water=[{id:'stream',poly:[[-8.4,23],[-7.2,24],[-8.6,34],[-9.4,46],[-11.6,46],[-10.8,34],[-9.8,24.5]]}]
V.bridges=[{id:'arched bridge',poly:rect(-12.6,29.6,-6.6,32.4),h:4.55,arched:true}]
P('maple',[-13.6,27.6]);P('maple',[-6,34.2]);P('hokora',[-4.2,33.6],0)
P('bannerpole',[4.2,3.6]);P('stall',[4.1,5.8],-90);P('lamppost',[3.9,10.8])
hug(V,'woodpile','sl',8,'L');hug(V,'drycrops','sl',22,'R',{walk:1});hug(V,'wheel','sl',33,'L');hug(V,'lantern','sl',14,'L');hug(V,'lantern','sl',30,'R')
hug(V,'lantern','nl',22,'L');hug(V,'drycrops','nl',36,'L',{walk:1});hug(V,'lantern','nl',62,'L');hug(V,'bench','nl',58,'R');hug(V,'barrels','s',26,'L')
V.anchors={
 entries:[[-39,3.4],[41,-8.8],[-23.5,32],[-2,35],[43,-5]],
 well:[-1.5,7.5],fire:[2.5,8.5],poster:[-18,-1.2],
 bell:{at:[-36.4,-7],door:[-33.6,-6.6],a:90},runner:[22,0.2],
 guards:[['Captain',-1,4.5,[[-1,4.5],[-12,18]]],['Spearman',-5.5,4.5],['Recruit',6,3.5,[[6,3.5],[-20,3]]]],
 kneel:[[1.8,5],[-4.5,6.6]],
 seats:[[-5.4,8.6],[3.6,10.6]],work:[],
 npcs:[{name:'Hana the dyer',at:[0,0],ref:'N3 front',work:'Farm_Watering'},{name:'Ichiro',at:[0,0],ref:'N4 stall'},{name:'a weaver',at:[-5.4,8.6],work:'Sitting_Idle_Loop'},{name:'a farmer',at:[10,-1.4],route:[[-20,2.8],[-12,15.2],[3,1]]}],
}
V.restHouse='N1'
V.burnOrder=['N2','S1','S6']
V.notes={
 street:'The east–west road is the main street (7 m). At the square it is met by two roads running south and south-west; the wedge between them is built up back to back with its own 2.6 m lane up the middle. A north back lane (3 m) carries the dye racks and joins the main street at both ends; three alleys reach it between gable ends. The dye square (about 11 × 10 m) is the triangle where the three roads meet, not a ring. The wedge between the two south roads is left open as the drying yard: long blue cloths on poles, vats, one tree.',
 landmark:'Hana’s dye house N3: an open-fronted workshop with a row of indigo vats, cloth on tall racks, and the blue stone channel running past its door down the main street.',
}
export default V
