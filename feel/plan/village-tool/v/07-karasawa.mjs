import {lot,H,by,prop,row,alley,hug} from '../lib.mjs'
// Karasawa: the reference shot. One broad lantern street, staggered raised houses, back lanes, shrine closing the north end.
const V={name:'Karasawa',key:'karasawa',
 char:'Lantern street village: one broad earthen street between two staggered rows of raised houses, back lanes behind each row, a small shrine closing the north end.',
 streets:[
  {id:'main',kind:'main',w:6,pts:[[-3,38],[-3,24],[-1,10],[1,-2],[3,-10]]},
  {id:'wl',kind:'lane',w:3,pts:[[-14,41],[-18.5,30],[-18,16],[-16,2],[-14.5,-8],[-13,-21]]},
  {id:'el',kind:'lane',w:3,pts:[[8,41],[12,31],[14,18],[15.5,6],[17,-4],[16.5,-14],[13,-29]]},
  {id:'sh',kind:'lane',w:2.4,pts:[[-3,-12],[-8,-15.5],[-12.5,-15.5]]},
 ],
 plazas:[{id:'square',poly:[[2.5,7],[11.5,7],[11.5,17],[2,17]]},{id:'forecourt',poly:[[-3,-15],[9,-15],[9,-9],[-3,-9]]}],
 houses:[],props:[],fences:[],solids:[],anchors:{},
 view:[-3,34,180],
}
row(V,'main','L',1,[
 {id:'W1',type:'minka',w:8.5,d:5.5,set:.5,skew:2,gap:2.4,roof:'irimoya',role:'reference house: engawa, lit lattice, lantern, steps'},
 {id:'W2',type:'nikai',w:7.5,d:6,set:.2,gap:1.4,role:'two-storey, upper balcony, noren'},
 {id:'W3',type:'minka',w:8,d:5.5,set:1.6,skew:-3,gap:2.6,burn:true},
 {id:'W4',type:'minka',w:8,d:5,set:.6,gap:1.4,burn:true},
 {id:'W5',type:'minka',w:5.5,d:4.5,set:1.0,skew:4,gap:2},
])
row(V,'main','R',1,[
 {id:'E1',type:'shop',w:8,d:6,set:.3,gap:3.6,role:'sake shop: awning, barrels stacked out front (ref right)'},
 {id:'E2',type:'minka',w:8.5,d:5.5,set:1.0,skew:-2,gap:2,burn:true},
 {skip:10.5},
 {id:'E3',type:'nikai',w:7.5,d:6,set:.4,gap:2.6},
 {id:'E4',type:'kura',w:4.5,d:6,set:.5,gap:2.0},
])
V.houses.push(H('E5','minka',12.6,-12.5,-90,5,4.5,{role:'faces the forecourt'}),H('S1','shrine',3,-19.5,0,4.5,4.5,{roof:'irimoya',role:'shrine on a stone plinth; torii at the forecourt mouth'}))
row(V,'wl','L',4,[
 {id:'BW1',type:'farm',w:8,d:6,set:1.2,gap:2,roof:'kayabuki',smoke:true},
 {id:'BW2',type:'minka',w:6.5,d:5,set:.8,gap:2.2},
 {id:'BW3',type:'minka',w:6,d:4.5,set:1.0,gap:2},
 {id:'BW5',type:'nikai',w:6.5,d:5.5,set:.5,gap:2.4},
 {id:'BW4',type:'kura',w:4.5,d:5.5,set:.6,skew:-6},
])
row(V,'el','R',3,[
 {id:'BE1',type:'minka',w:6.5,d:5,set:1.0,gap:2},
 {id:'BE2',type:'nagaya',w:10,d:4.5,set:.8,gap:2.2},
 {id:'BE3',type:'farm',w:8,d:6,set:1.2,gap:2.2,roof:'kayabuki',smoke:true},
 {id:'BE4',type:'minka',w:6,d:4.5,set:.9,skew:-4},
])
alley(V,'a1',2.2,'W1','wl');alley(V,'a2',2.4,'W3','wl');alley(V,'a3',2.4,'E1','el',{shift:-.2});alley(V,'a4',2.4,'E3','el')
const P=(k,s,a,o)=>V.props.push(prop(k,s,o||{a}))
hug(V,'lantern','main',9,'L');hug(V,'lantern','main',21,'R');hug(V,'lantern','main',33,'L');hug(V,'lantern','main',45,'R')
hug(V,'barrels','main',3.5,'R');hug(V,'barrels','main',7.4,'R')
P('noticeboard',[10.8,16],0);P('maple',[-1.5,-17.5]);P('bannerpole',[-2.4,-14.2]);P('stall',[3.8,12.6],90)
V.fields=[{kind:'paddy',poly:[[-44,-10],[-30,-14],[-28,6],[-44,8]]},{kind:'paddy',poly:[[-44,12],[-29,10],[-30,28],[-44,30]]}];P('bench',[3.4,16.2],90)
P('laundry',by(V,'a1',4,0),0,{walk:1});hug(V,'plant','a1',3,'L');hug(V,'drain','a1',6,'R',{walk:1})
hug(V,'woodpile','a2',6.5,'L');hug(V,'lantern','a2',2.5,'R');hug(V,'bucket','a2',9,'R')
hug(V,'pots','a3',6.5,'L');hug(V,'lantern','a3',3,'R');P('laundry',by(V,'a3',8,0),0,{walk:1})
hug(V,'plant','a4',4,'L');hug(V,'lantern','a4',10,'L')
hug(V,'woodpile','wl',19,'R');hug(V,'straw','wl',30,'L');hug(V,'rack','wl',40,'R')
hug(V,'cart','el',16,'L',{long:true});hug(V,'woodpile','el',28,'R');P('laundry',by(V,'el',41,2.3),0,{walk:1});hug(V,'barrels','el',3,'L')
P('stonelamp',[-.5,-12.5]);P('stonelamp',[9.2,-16.6]);P('tree',[-5,-21]);P('tree',[10.5,-20]);P('tree',[-8.5,-24])
V.fences.push({pts:[[-6.5,-17.5],[-6.5,-23]]},{pts:[[11,-17.5],[11,-24]]})
V.anchors={/*k*/
 entries:[[-3,37],[-13,-21],[13,-28.5],[5,39.5]],
 well:[8.5,10],fire:[6,14],poster:[1.2,27],
 bell:{at:[4.6,-13],door:[4.6,-10.4],a:0},runner:[10,15.5],
 guards:[['Recruit',4.8,11.2],['Recruit',-1,26,[[-1,26],[1,-2]]]],
 kneel:[[3.6,10],[8.6,16]],
 seats:[[3.4,15],[-2.6,-8.2]],work:[],
}
V.burnOrder=['W3','E2','W4']
V.notes={
 street:'Main street runs south → north, 6 m wide, from the south road to the shrine forecourt; it bends gently twice so the far end is never seen in one straight line. Two back lanes (3 m) run behind each row and reach the north road. Four alleys (2–2.2 m) cut between gable ends from the main street to the back lanes. The square is a 9 × 10 m widening on the east side only.',
 landmark:'Shrine S1 on a 1.1 m stone plinth closing the north end, two stone lanterns, cedars behind, torii at the forecourt mouth. The street view from the south entrance ends on it (camera wedge).',
}
export default V
