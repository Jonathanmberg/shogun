import {lot,H,by,prop,row,alley,hug} from '../lib.mjs'
// Aoba: the start village. A post town on the east road: one long street with a wooden gate at each end.
const V={name:'Aoba Village',key:'aoba',
 char:'Post town on the east road: one long main street with a wooden gate at each end, an inn and a smithy on it, deep narrow lots and back lanes behind.',
 streets:[
  {id:'main',kind:'main',w:7,pts:[[-14,32],[-11.8,18.3],[-8,9],[-3.5,3],[2,0.2],[12,-0.5],[25,0.6],[42,3.2]]},
  {id:'nl',kind:'lane',w:3,pts:[[-13,-6],[-6,-12],[4,-15.5],[20,-16.5],[34,-16],[41,-9],[42.5,-1.5]]},
  {id:'sl',kind:'lane',w:3,pts:[[-2.5,8.5],[1,13.5],[8,15.5],[22,16.5],[35,15.5],[41,10],[42,6.5]]},
  {id:'wl',kind:'lane',w:2.6,pts:[[-26,28],[-26,16],[-22,6],[-13,-6]]},
  {id:'watch',kind:'path',w:2,pts:[[34,-16],[36,-26],[37.5,-37]]},
 ],
 plazas:[{id:'well square',poly:[[-17,3],[-13,-5],[-5,-7],[-1,-4],[-5,2],[-11,6]]}],
 houses:[],props:[],fences:[],solids:[],anchors:{},
 view:[-6,6,90],
}
// west leg (runs SSW → NNE): west side L, east side R
row(V,'main','L',2,[
 {id:'SW1',type:'minka',w:7,d:5,set:.8,skew:3,gap:2.6},
 {id:'SW2',type:'farm',w:8,d:6,set:1.2,skew:-4,gap:2.6,roof:'kayabuki'},
 {id:'SW3',type:'minka',w:6,d:4.5,set:.8,skew:5,role:'“the house by the edge of the village” — Tetsu lends it (Sleep here)'},
])
row(V,'main','R',2,[
 {id:'SE1',type:'minka',w:6.5,d:5,set:.6,skew:-3,gap:3.8},
 {id:'SE2',type:'nagaya',w:10,d:4.5,set:.5,skew:2,role:'row house, three doors'},
])
// the inside of the bend
// east part: north row L, south row R
row(V,'main','L',37,[
 {id:'N1',type:'minka',w:7,d:5.5,set:.8,gap:2.4},
 {id:'N2',type:'shop',w:6.5,d:6,set:.3,gap:1.4,role:'tea and rice shop, awning'},
 {id:'N3',type:'inn',w:11,d:8,set:.6,gap:2.4,role:'the inn: two storeys, big red lanterns, bench out front'},
 {id:'N4',type:'kura',w:4.5,d:5.5,set:.8},
])
row(V,'main','R',38,[
 {id:'S1',type:'shop',w:6.5,d:6,set:.3,gap:3.8,role:'general store'},
 {id:'S2',type:'minka',w:6.5,d:5,set:1.0,gap:1.4},
 {id:'S3',type:'nikai',w:6.5,d:6,set:.4,gap:2.4},
 {id:'S5',type:'smithy',w:8,d:6,set:.4,role:'Tetsu’s smithy: open front, forge chimney, anvil and rack outside'},
])
// back lanes: dense outer rows, gable ends close, lean-tos filling the narrow gaps
row(V,'nl','L',4,[
 {id:'BN1',type:'farm',w:8,d:6,set:1.2,skew:4,gap:1.2,roof:'kayabuki'},
 {id:'BN2',type:'minka',w:6.5,d:5,set:.8,skew:-3,gap:2.2},
 {id:'BN3',type:'kura',w:4.5,d:5.5,set:.6,gap:1.0},
 {id:'BN4',type:'minka',w:7,d:5,set:1,skew:3,gap:2.6},
 {id:'BN5',type:'nikai',w:7,d:6,set:.5},
])
row(V,'sl','R',8,[
 {id:'BS1',type:'minka',w:6.5,d:5,set:1,gap:1.4},
 {id:'BS2',type:'farm',w:8,d:6,set:1.2,skew:2,gap:2.4,roof:'kayabuki'},
 {id:'BS3',type:'minka',w:6.5,d:5,set:.8,gap:1.4},
 {id:'BS4',type:'nagaya',w:8,d:4.5,set:.6,role:'row house, three doors'},
])
row(V,'wl','L',3,[
 {id:'WL1',type:'farm',w:8,d:6,set:1.2,skew:-3,gap:2.4,roof:'kayabuki'},
 {id:'WL2',type:'minka',w:6.5,d:5,set:.8,gap:1.2},
 {id:'WL3',type:'minka',w:6,d:4.5,set:1,skew:4},
])
alley(V,'a1',2.4,'N1','nl');alley(V,'a2',2.4,'N3','nl');alley(V,'a3',2.4,'S1','sl',{shift:-.5});alley(V,'a4',2.4,'S3','sl')
const P=(k,p,a,o)=>V.props.push(prop(k,p,o||{a}))
// gates (kido): two posts and a small roof spanning the street, posts outside the 7 m clear width
const gate=(s)=>{const L=by(V,'main',s,4.1),R=by(V,'main',s,-4.1);P('pole',L);P('pole',R);V.props.push({kind:'gate',x:(L[0]+R[0])/2,z:(L[1]+R[1])/2,a:L[2],w:8.2})}
gate(7);gate(72.5)
for(const s of [14,26,44,56,66])hug(V,'lantern','main',s,s%4?'L':'R')
hug(V,'bench','main',57,'L');hug(V,'barrels','main',47.4,'L');hug(V,'anvil','main',65,'R');hug(V,'rack','main',68.5,'R')
P('noticeboard',[-12,-1],60);P('hokora',[-6.5,-6.5],20);P('trough',[-4.5,-3.6],70)
hug(V,'laundry','a1',4,'L',{walk:1});hug(V,'plant','a1',2,'R');hug(V,'woodpile','a1',6,'R')
hug(V,'pots','a2',3,'L');hug(V,'lantern','a2',6,'R');hug(V,'bucket','a2',8,'L')
hug(V,'barrel','a3',3,'L');hug(V,'laundry','a3',5,'R',{walk:1});hug(V,'plant','a3',7,'L')
hug(V,'woodpile','a4',4,'R');hug(V,'lantern','a4',2,'L')
hug(V,'straw','nl',20,'R');hug(V,'cart','nl',30,'R',{long:true});hug(V,'woodpile','nl',42,'L')
hug(V,'rack','sl',4,'L');hug(V,'straw','sl',22,'L');hug(V,'laundry','sl',33,'R',{walk:1})
P('maple',[-20,-8]);P('tree',[38,-20]);P('maple',[-15.5,7.5]);P('maple',[-9,22.5])
// edge: fenced paddies beyond the west lane, a scarecrow; the watch post path leaves past a lone tree
V.fields=[{kind:'paddy',poly:[[-44,-4],[-36,-10],[-30,-2],[-36,6],[-44,8]]},{kind:'paddy',poly:[[-44,12],[-36,10],[-35,24],[-44,26]]}]
V.anchors={
 entries:[[-14,31],[41.5,3.2],[-26,27],[37.5,-36.5]],
 wake:[-9,7],
 well:[-9,-1.5],fire:[-4,-4.5],poster:[-11.6,20.8],
 bell:{at:[31,-24],door:[34,-23.5],a:90},runner:[20,-4.5],
 guards:[['Duelist',24,-1.6,[[24,-1.6],[2,-0.6],[-9,12]]],['Recruit',26,0.4,[[26,0.4],[3,1.2],[-7.5,14]]],['Recruit',28,2.2,[[28,2.2],[4,3],[-9,13]]]],
 seats:[[18.2,-4.6],[-12,-4.5]],work:[],
 rest:null,
 npcs:[{name:'Tetsu the smith',at:[31.5,5.4],work:'TreeChopping_Loop'},{name:'Old Sato',at:[18.2,-4.6],work:'Sitting_Talking_Loop'},
  {name:'a charcoal burner',at:[-7,-3],route:[[-1,13],[22,14.6],[30,-13.7]]},{name:'Mio',at:[-3,0],route:[[8,1.5],[-11,10],[-14,-2]]}],
}
V.restHouse='SW3'
V.notes={
 street:'The main street is the east road itself (7 m, earth with worn slabs), entering from the south-west, bending east at the well square and running out east. A gate (kido: two posts, a small tiled roof, posts outside the clear width) stands across it at each end. North and south back lanes (3 m) run parallel behind each row and meet the main street beyond the gates; the watch-post path leaves the north lane to the north-east. Five alleys (2.2–2.4 m) cut through between gable ends.',
 landmark:'The inn N3 (two storeys, stacked roof, red lanterns) is the tallest thing on the street; the well square sits at the bend, west of the inn, where the player wakes (−9, 7).',
}
export default V
