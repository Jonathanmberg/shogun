import {lot,H,by,prop,row,alley,hug,rect} from '../lib.mjs'
// Sazanami: the fishing harbour.
const V={name:'Sazanami Harbor',key:'sazanami',
 char:'Fishing harbour strung along the shore: one waterfront street with boathouses on piles over the water on one side and houses facing them on the other, the east road running straight down to the pier.',
 streets:[
  {id:'front',kind:'main',w:5,pts:[[-22.5,-26],[-26,-15],[-27,0],[-26,14],[-23.5,27],[-21,36]]},
  {id:'back',kind:'lane',w:3.2,pts:[[-8.5,-26],[-10,-15],[-10.5,0],[-9.5,14],[-7,27],[-6,36]]},
  {id:'road',kind:'main',w:6,pts:[[-29,0],[-10.5,0],[0,0.3],[20,1.2],[42,2.5]]},
  {id:'ul',kind:'lane',w:2.6,pts:[[24,-1.5],[23.5,-14],[20,-24],[10,-29],[-8.5,-26]]},
  {id:'nlink',kind:'lane',w:2.6,pts:[[-22.5,-26],[-8.5,-26]]},
  {id:'slink',kind:'lane',w:2.6,pts:[[-21,36],[-6,36]]},
 ],
 plazas:[{id:'fish market',poly:rect(-24.5,3,-12,9.8)},{id:'pier head',poly:rect(-34,-3.5,-29,3.5)}],
 bridges:[{id:'pier',poly:rect(-46,-1.6,-33.5,1.6),h:2.9}],
 houses:[],props:[],fences:[],solids:[],anchors:{},
 view:[-26.5,20,180],
}
// harbour side: boathouses on piles, open to the water, doors on the street
V.houses.push(H('BH1','boathouse',-33.4,-22.5,97,6,8.5,{role:'boathouse on piles, water end open'}))
V.houses.push(H('BH2','boathouse',-34.5,-11.5,93,6.5,9,{role:'boathouse on piles'}))
V.houses.push(H('BH3','boathouse',-34.6,10.5,87,6,8.5,{role:'net shed on piles'}))
V.houses.push(H('BH4','boathouse',-32.5,21,78,5.5,7,{role:'boathouse, half on the sand'}))
// street side, facing the water (L = east when running south)
row(V,'front','L',3,[
 {id:'F1',type:'minka',w:6.5,d:5,set:.6,skew:0,gap:4},
 {id:'F2',type:'nikai',w:7,d:6,set:.4,role:'rope store, sleeping room above (Sleep above the rope store)'},
])
row(V,'front','L',39,[
 {id:'F4',type:'shop',w:7,d:5.5,set:.3,gap:3.2,role:'Rin’s shop: salt, rope, bandages'},
 {id:'F5',type:'nagaya',w:8.5,d:4.5,set:.5,skew:3,burn:true,role:'fishers’ row house'},
])
// back lane, east side
row(V,'back','L',1.5,[
 {id:'K1',type:'minka',w:6.5,d:5,set:.8,skew:3,gap:3},
 {id:'K2',type:'kura',w:4.5,d:5.5,set:.6},
])
row(V,'back','L',47,[
 {id:'K3',type:'farm',w:7.5,d:5.5,set:1.0,skew:-4,gap:3.8,roof:'kayabuki'},
 {id:'K4',type:'minka',w:6.5,d:5,set:.8,skew:2},
])
// the east road
row(V,'road','L',31,[
 {id:'N1',type:'minka',w:7,d:5,set:.8,skew:-3,gap:2.8},
 {id:'N2',type:'nikai',w:7,d:6,set:.5},
])
row(V,'road','R',32,[
 {id:'S1',type:'minka',w:7,d:5,set:1.0,skew:4,gap:3,burn:true},
 {id:'S2',type:'farm',w:8,d:6,set:1.2,gap:2.4,roof:'kayabuki',smoke:true},
 {id:'S3',type:'minka',w:6.5,d:5,set:.9,skew:-4},
])
// the upper lane: loops north from the road behind the east houses and back to the top of the back lane
row(V,'ul','L',14.5,[
 {id:'U1',type:'minka',w:6.5,d:5,set:.8,smoke:true},
])
row(V,'ul','L',34.5,[
 {id:'U3',type:'nagaya',w:7.5,d:4.5,set:.6,role:'net-menders’ row house'},
])
row(V,'ul','R',30,[
 {id:'U5',type:'farm',w:7.5,d:5.5,set:1.2,roof:'kayabuki'},
])
row(V,'ul','R',4,[
 {id:'U6',type:'minka',w:6,d:4.5,set:.8,skew:3},
])
alley(V,'a1',2.2,'F1','back',{shift:1.6});alley(V,'a2',2.2,'F4','back')
const P=(k,p,a,o)=>V.props.push(prop(k,p,o||{a}))
// waterfront: nets, crates, the boats drawn up between the boathouses
P('boat',[-36,0.5+4.2],90);P('boat',[-36.5,-4.6],95);P('netrack',[-31,-17],0);P('fishrack',[-30.5,16],0)
hug(V,'crates','front',23,'R');hug(V,'lantern','front',4,'R');hug(V,'lantern','front',30,'R');hug(V,'lantern','front',52,'R')
hug(V,'pots','front',20.5,'L');hug(V,'bench','front',36,'L');
P('stall',[-21,8.2],0);P('sake',[-13.5,8],0);P('lantern',[-24,3.4])
hug(V,'laundry','a1',4,'L',{walk:1});hug(V,'bucket','a1',7,'R');
hug(V,'woodpile','back',9,'R');hug(V,'straw','back',52,'R');hug(V,'lantern','back',25,'L')
hug(V,'lantern','road',22,'L');hug(V,'lantern','ul',12,'L');hug(V,'drycrops','ul',20,'R',{walk:1});hug(V,'wheel','ul',36,'L');P('maple',[11,-17]);P('bannerpole',[-23.5,4]);P('tower',[-30,-30.5]);hug(V,'lantern','road',38,'R');hug(V,'cart','road',44,'L',{long:true})
V.anchors={
 entries:[[41,2.5],[-15.5,-26],[-13,36]],
 arrive:[-43,0],
 well:[-15,6.5],fire:[-20.5,5],poster:[2,-3.7],
 bell:{at:[-31.5,-5],door:[-30.5,-2.4],a:0},runner:[6,4],
 guards:[['Captain',12,3.4,[[12,3.4],[-17,1]]],['Recruit',14,-1.4],['Recruit',10,4.2,[[10,4.2],[-10,12]]],['Spearman',16,1.8]],
 kneel:[[-17.5,3.8],[-12.9,8.8]],
 seats:[[-25,-6.3],[-23.8,4.5]],work:[[-31,-15.5],[-30.4,17.5]],
 npcs:[{name:'the ferryman',at:[-37,0]},{name:'Umi the shell collector',at:[-31,-1.5],work:'Fixing_Kneeling'},{name:'Rin',at:[0,0],ref:'F4 counter'},{name:'an old sailor',at:[-25,-6.3],work:'Sitting_Talking_Loop'}],
}
V.restHouse='F2'
V.burnOrder=['F5','S1']
V.notes={
 street:'The waterfront street (5 m) runs north–south along the shore. On the water side stand four boathouses and net sheds on piles; on the land side a row of houses faces them across the street. A back lane (3.2 m) runs parallel 16 m inland with its own houses, tied to the waterfront by three alleys and a cross lane at each end. The east road (6 m) comes straight down to the pier head; the fish market is a small yard beside it, between the two rows.',
 landmark:'The pier: a long plank pier out over the water at the foot of the east road, boats tied either side, the ferryman at its head. From the road you see the water at the end of the street.',
}
export default V
