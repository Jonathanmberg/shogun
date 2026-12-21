import {H,by,prop,hug,stairTo,rect} from '../lib.mjs'
// Nonaka: a farm hamlet in the paddies. No street at all: one raised dike lane, and houses grouped on raised house plots.
const V={name:'Nonaka',key:'nonaka',
 char:'Farm hamlet among the paddies: one raised dike lane from the west road, the houses gathered in fours and twos on walled house plots above the flooded fields, the headman’s compound behind a hedge at the north end, a jizo at the dike crossing.',
 streets:[
  {id:'dike',kind:'lane',w:3,pts:[[-41,-2],[-22,-2],[-6,0],[6,3],[22,5],[38,4]]},
  {id:'nl',kind:'lane',w:2.6,pts:[[-4,-1],[-3,-12],[-1,-18.2]]},
  {id:'sl',kind:'lane',w:2.6,pts:[[4.5,3.5],[5,14],[3,25]]},
 ],
 plazas:[{id:'crossing',poly:[[-8,-1.5],[8,1.5],[7.6,7.4],[-3,5.6]]}],
 terraces:[
  {id:'P1 west plot',h:4.0,poly:rect(-30,-16,-11,-5.5)},
  {id:'P2 headman',h:4.4,poly:rect(-12,-34,10,-20.2)},
  {id:'P3 south-east plot',h:4.4,poly:rect(12,10,30,24)},
  {id:'P4 south plot',h:4.1,poly:rect(-16,7,2,20)},
  {id:'P5 north-east plot',h:4.4,poly:rect(12,-18,30,-3.5)},
 ],
 houses:[],props:[],fences:[],solids:[],anchors:{},
 view:[-30,-2,90],
}
// one short stair from the lane onto each plot (a plot is 0.3–0.9 m above the fields; its stone face stands 1 m outside the plot line)
stairTo(V,'to P1',[-20,-4.5],180,2,3.45,4.0)
stairTo(V,'to P2 gate',[-1,-19.2],180,2.4,3.6,4.4)
stairTo(V,'to P3',[20,9],0,2,4.05,4.4)
stairTo(V,'to P4',[-6,6],0,2,3.75,4.1)
stairTo(V,'to P5',[20,-2.5],180,2,4.0,4.4)
V.houses.push(
 H('N1','minka',-25.5,-11.5,0,6.5,5,{role:'faces the dike'}),
 H('N2','farm',-15,-12,0,7,5.5,{roof:'kayabuki',smoke:true,burn:true}),
 H('HQ','farm',-3,-28.5,0,11,7,{roof:'kayabuki',smoke:true,role:'the headman’s house: big thatched farmhouse, its own hedge and gate'}),
 H('K1','kura',7.3,-28,-90,4.5,5.5,{role:'headman’s rice store'}),
 H('E1','minka',16,15,180,6.5,5),
 H('E2','farm',25,15,180,7,5,{roof:'kayabuki',burn:true}),
 H('E3','kura',20.5,21.3,180,4.5,3.5),
 H('S1','minka',-11.5,12.5,180,6,5,{burn:true}),
 H('S2','minka',-3.5,12.5,180,6.5,5,{smoke:true}),
 H('F1','minka',16,-9.5,0,6.5,5),
 H('F2','nagaya',25,-9.5,0,8,4.5,{role:'farmhands’ row house'}),
 H('F3','kura',20.5,-15.5,0,4.5,3.5),
 H('W1','minka',-24,5.5,180,6,4.5,{role:'field house on natural ground by the dike'}),
)
const P=(k,p,a,o)=>V.props.push(prop(k,p,o||{a}))
V.fields=[
 {kind:'paddy',poly:rect(-44,-30,-32,-5)},{kind:'paddy',poly:rect(-44,1,-29,24)},{kind:'paddy',poly:rect(-28,-34,-15,-19)},
 {kind:'paddy',poly:rect(13,-34,34,-21)},{kind:'paddy',poly:rect(32,-16,44,1)},{kind:'paddy',poly:rect(32,9,44,26)},{kind:'paddy',poly:rect(-14,23,0,34)},
]
// headman's hedge around his plot, gap at the gate stair
V.fences.push({kind:'hedge',pts:[[-2.4,-20.2],[-12,-20.2],[-12,-34],[10,-34],[10,-20.2],[0.4,-20.2]]})
P('jizo',[-22,0.6],0);P('stonelamp',[-25,0.4]);P('maple',[-10.4,-22.4]);P('tree',[6,-23])
P('straw',[-8,17.8],0);P('rack',[25,20.8],0);P('cart',[27.5,-5.5],90);P('drycrops',[-15,-8.6],0,{walk:1})
P('woodpile',[-29.2,-7],90);P('wheel',[29.2,13],0);P('produce',[-26.5,-7.2],0);P('bench',[-1,-22.4],0)
hug(V,'lantern','dike',14,'L');hug(V,'lantern','dike',34,'R');hug(V,'lantern','dike',52,'L');hug(V,'lantern','sl',10,'R');hug(V,'lantern','nl',8,'L')
P('bannerpole',[7.6,-0.6]);P('tower',[36,-20],0)
V.anchors={
 entries:[[-40,-2],[37,4],[3,24.5]],
 well:[-1.2,4],fire:[8.5,7.6],poster:[-33,-4.1],
 bell:{at:[6.6,-22.4],door:[3.8,-22.4],a:-90},runner:[28,6.6],
 guards:[['Duelist',0,2,[[0,2]]],['Recruit',-10,0.4,[[-10,0.4],[14,4.6]]],['Recruit',-3,-8,[[-3,-8],[-2,-16.6]]]],
 kneel:[[-3,2.4],[3.6,1.2]],
 seats:[[-1,-22.4],[-5,4.8]],work:[[-8,16.6],[25,19.6]],
}
V.restHouse='W1'
V.burnOrder=['N2','E2','S1']
V.notes={
 street:'There is no street. A raised earth dike (3 m) runs from the west road across the paddies to the east fields; a short lane leaves it north to the headman’s gate and another south. Everything else is flooded paddy behind low fences. The well and fire sit where the lanes cross the dike.',
 landmark:'The headman’s compound: a big thatched farmhouse and rice store on the highest plot, ringed by a clipped hedge with one gate stair. The jizo with its stone lamp at the west crossing is the first thing seen from the road.',
 elevation:'Five walled house plots (P1 4.0, P2 4.4, P3 4.4, P4 4.1, P5 4.4) stand 0.3–0.9 m above the fields. Each is a flat terrace with a dry-stone face 1 m outside the plot line and one short stair (2–5 steps, 2–2.4 m wide) up from the lane. Reshape: raise each plot polygon to its height, nothing cut.',
}
export default V
