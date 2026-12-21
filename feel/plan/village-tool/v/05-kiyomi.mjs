import {lot,H,by,prop,row,alley,hug,stairTo,rect} from '../lib.mjs'
// Kiyomi: merchant port on a bluff.
const V={name:'Kiyomi Harbor',key:'kiyomi',extent:88,
 char:'Merchant port on a bluff: a tight upper town of tall merchant houses and storehouses on the plateau, and one long stone stair stepping down three walled terraces to the quay and the ferry.',
 streets:[
  {id:'main',kind:'main',w:6,pts:[[-36,-24],[-26,-12],[-14,-6],[33,-3]]},
  {id:'sw',kind:'main',w:5,pts:[[-30,30],[-20,18],[-12,6],[-7.5,-4]]},
  {id:'nl',kind:'lane',w:3,pts:[[-26.6,-12.8],[-18,-28],[24,-28],[31.5,-21]]},
  {id:'sl',kind:'lane',w:3,pts:[[-13.2,7.8],[0,13],[16,14],[28.5,12],[29.5,17.5]]},
  {id:'axis',kind:'lane',w:3,pts:[[37.6,0],[54.8,0]]},
  {id:'midst',kind:'lane',w:3,pts:[[43,-15],[43,0],[43,19]]},
  {id:'axis2',kind:'lane',w:3,pts:[[54.8,0],[65.9,0]]},
  {id:'quay',kind:'main',w:5,pts:[[70,-16],[70,0],[70,20]]},
 ],
 plazas:[{id:'market square',poly:rect(1,-1.5,15,7)},{id:'lookout',poly:rect(22,17,32.5,25)}],
 terraces:[
  {id:'upper town',h:6.3,poly:[[-20,-33],[33,-33],[33,27],[0,27],[-2,-9]]},
  {id:'middle terrace',h:4.4,poly:rect(34,-18,51,22)},
  {id:'warehouse terrace',h:2.9,poly:rect(52,-18,62,22)},
  {id:'quay',h:1.4,poly:rect(63,-18,75,22)},
 ],
 bridges:[{id:'pier',poly:rect(74.5,-1.6,87,1.6),h:1.4}],
 houses:[],props:[],fences:[],solids:[],anchors:{},
 view:[66,0,270],
}
// the long stair: three flights on one axis, landings between
stairTo(V,'stair 1 (upper town)',[34,0],270,3,4.4,6.3)
stairTo(V,'stair 2 (middle terrace)',[52,0],270,3,2.9,4.4)
stairTo(V,'stair 3 (warehouse terrace)',[63,0],270,3,1.4,2.9)
// upper town, main street north side (L running east): tall merchant houses wall to wall
row(V,'main','L',29,[
 {id:'U1',type:'minka',w:7,d:5,set:.8,gap:1.3,smoke:true},
 {id:'U2',type:'nikai',w:7,d:6,set:.4,gap:2.4,role:'lacquer merchant'},
 {id:'U3',type:'shop',w:7,d:6,set:.3,gap:1.3,role:'the merchant’s shop: awning, produce crates'},
 {id:'U4',type:'nikai',w:7,d:6,set:.4,gap:2.4},
 {id:'U5',type:'inn',w:9,d:7,set:.5,role:'sailors’ inn, red lanterns'},
])
// along the south-west road, its north-west side: older thatched houses at the edge of the bluff top
row(V,'sw','L',6,[
 {id:'W1',type:'farm',w:8,d:6,set:1.0,skew:3,gap:3,roof:'kayabuki',smoke:true},
 {id:'W2',type:'minka',w:6.5,d:5,set:.8},
])
// main street south side, west of the junction
row(V,'main','R',11,[
 {id:'D1',type:'minka',w:7,d:5,set:.8,skew:-3,gap:2.2,burn:true},
 {id:'D2',type:'nagaya',w:9,d:4.5,set:.6,burn:true,role:'dock workers’ row house'},
])
// main street south side, east of the square
row(V,'main','R',59,[
 {id:'D3',type:'shop',w:7,d:5.5,set:.3,gap:2.6,role:'salt and rope'},
 {id:'D4',type:'nikai',w:7,d:6,set:.4,smoke:true},
])
// north lane, outer side
row(V,'nl','R',18.5,[
 {id:'N1',type:'farm',w:7.5,d:5.5,set:.8,gap:2,roof:'kayabuki',smoke:true},
 {id:'N2',type:'minka',w:7,d:5,set:.8,gap:4.7,burn:true},
 {id:'N3',type:'kura',w:4.5,d:5.5,set:.5,gap:1.0},
 {id:'N4',type:'minka',w:7,d:5,set:.8,skew:-3},
])
// south lane, outer side
row(V,'sl','R',4,[
 {id:'S1',type:'minka',w:6.5,d:5,set:1.0,skew:-4,gap:1.2},
 {id:'S2',type:'farm',w:8,d:6,set:1.0,gap:2.4,roof:'kayabuki'},
 {id:'S3',type:'minka',w:7,d:5,set:.8,skew:3,gap:1.2,smoke:true},
 {id:'S4',type:'kura',w:4.5,d:5.5,set:.5},
])
// middle terrace: two houses facing the town across the terrace lane, either side of the stair axis
V.houses.push(H('M1','minka',48,-8,-90,7,5,{porch:.6,steps:.6,role:'harbour master'}))
V.houses.push(H('M2','nikai',48,8.5,-90,7,5,{porch:.6,steps:.6}))
// warehouse terrace: storehouses face the axis
V.houses.push(H('K1','kura',57,-6.2,0,7,5,{role:'tax storehouse'}))
V.houses.push(H('K2','kura',57,6.2,180,7,5))
// quay: net shed and boat shed backing onto the terrace wall
V.houses.push(H('Q1','boathouse',65.8,-9,90,6,3.6,{role:'the net shed (Sleep in the net shed), Bunta mends nets outside'}))
V.houses.push(H('Q2','boathouse',65.8,10,90,7,3.6))
alley(V,'a1',2.2,'U2','nl');alley(V,'a2',2.2,'U4','nl');alley(V,'a3',2.4,'D3','sl')
const P=(k,p,a,o)=>V.props.push(prop(k,p,o||{a}))
// market square: stalls with awnings and produce, a banner pole, the lamp post
P('stall',[4,5.2],0);P('stall',[12,5.4],0);P('produce',[8,6.4],0);P('bannerpole',[14.2,1.2]);P('lamppost',[7.5,1.2])
// main street
for(const s of [22,36,48,62,70])hug(V,'lantern','main',s,s%4?'L':'R')
hug(V,'barrels','main',20,'L');hug(V,'wheel','main',9,'R');hug(V,'produce','main',50.3,'L');hug(V,'pots','main',26,'R')
// lanes
hug(V,'drycrops','nl',12,'R',{walk:1});hug(V,'woodpile','nl',22,'R');hug(V,'barrel','nl',33,'L');hug(V,'lantern','nl',40,'R')
hug(V,'pots','sl',18,'L');hug(V,'woodpile','sl',27,'L');hug(V,'lantern','sl',10,'L');hug(V,'drycrops','sl',36,'L',{walk:1})
hug(V,'laundry','a1',4,'L',{walk:1});hug(V,'pots','a2',3,'R');hug(V,'barrel','a3',4,'L')
// the stair lane: a lantern at every landing and at the foot
P('lantern',[36,-2]);P('lantern',[36,2]);P('lantern',[53.2,-2]);P('lantern',[53.2,2]);P('lantern',[64.3,-2]);P('lantern',[64.3,2])
P('maple',[38.5,-15.5]);P('maple',[38,15]);P('bench',[40.4,-6],90)
hug(V,'barrels','midst',4,'L');hug(V,'crates','midst',28,'L')
// quay: crates, a cart, boats
P('crates',[73.6,-11]);P('crates',[73.6,-6]);P('cart',[73.4,7.5],0);P('barrels',[72.5,12]);P('boat',[79,-5],90);P('boat',[80,5],90);P('lamppost',[73.5,2.4])
// lookout over the sea at the north-east corner of the plateau
P('tower',[30,22]);P('maple',[-23,-33]);P('maple',[24,22])
V.fences=[]
// entrance: a torii with two banners where the north-west road meets the town
P('torii',[-29.5,-16.5],-40);P('banner',[-33,-15]);P('banner',[-27,-20.5]);P('maple',[-38,-20])
V.anchors={
 entries:[[-35,-23.5],[-29.5,29.5]],
 arrive:[84,0],
 well:[8,-0.2],fire:[3.2,2.6],poster:[-8,-2],
 bell:{at:[25,21.5],door:[25,18.8],a:180},runner:[-2,-1.5],
 guards:[['Captain',11,0.6],['Recruit',9,2.5,[[-4,-1],[13,-1.5],[6,5]]],['Duelist',11,3.6,[[11,3.6],[-6,-2]]],['Heavy',13,2.2]],
 kneel:[[5,1.2],[10.5,1.6]],
 seats:[[40.8,-6],[18.4,-5.4]],work:[[67,-4.8]],
 npcs:[{name:'the ferryman',at:[76,0]},{name:'Bunta the net mender',at:[68,-5],work:'Sitting_Idle_Loop'},{name:'a merchant',at:[0,0],ref:'U3 counter'},{name:'a dock worker',at:[68.5,3],route:[[57,1.6],[69,-11],[44,1]],work:'PickUp_Table'}],
}
V.restHouse='Q1'
V.burnOrder=['D1','N2','D2']
V.notes={
 street:'The upper town sits on the flat bluff top. Its main street (6 m) comes in from the north-west road and runs east to the edge of the bluff; the south-west road joins it beside a small market square of stalls. A north and a south back lane (3 m) run behind the street rows with three alleys between gable ends. At the bluff edge the main street becomes the long stair: one straight axis of three stone flights with walled terraces between them, down to the quay street (5 m) and the pier.',
 landmark:'The long stone stair seen from the quay: three flights and three retaining walls climbing to the upper town, lanterns at each landing, the lookout tower with the bell at the bluff edge above.',
 elevation:'Four terraces. upper town 6.3 m (the existing plateau, x 0–33; reshaping only trims the east lip so the edge is a straight wall at x 34); middle terrace 4.4 m (x 34–51, cut at the north, filled at the south); warehouse terrace 2.9 m (x 52–62); quay 1.4 m (x 63–75, built up from 0.2–2 m natural ground, stone quay edge on the water). Retaining walls: 1.9 m at x 34, 1.5 m at x 52, 1.5 m at x 63, plus the north and south ends of each lower terrace (natural ground falls away outside). Stairs: three straight flights on z = 0, 3 m wide, riser .18, tread .32: 11 steps (3.5 m run), 9 steps (2.9 m), 9 steps (2.9 m). Parapet on every terrace top except at the stair heads. The pier is a 1.4 m plank deck from the quay to x 87.',
}
export default V
