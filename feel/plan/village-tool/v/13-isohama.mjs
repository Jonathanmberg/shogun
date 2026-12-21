import {lot,H,by,prop,row,alley,hug,stairTo,rect} from '../lib.mjs'
// Isohama: a fishing village stacked up a headland, three stone shelves and a lookout on top.
const V={name:'Isohama',key:'isohama',
 char:'Hill fishing village stacked on a headland: three level stone shelves held by rough retaining walls, each with one lane of south-facing houses, joined by narrow stone stairs that zigzag up to a lookout with a watchtower over two seas.',
 streets:[
  {id:'road',kind:'main',w:5,pts:[[-42,26],[-20,25],[0,24.5],[16,22.5],[28,20.5],[42,17]]},
  {id:'l2',kind:'lane',w:2.4,pts:[[-25,11.5],[25,11.5]]},
  {id:'l3',kind:'lane',w:2.2,need:2.2,pts:[[-15.5,-0.3],[13,-0.3]]},
  {id:'c1',kind:'alley',w:2,pts:[[-1.5,22],[-1.5,12.7]]},
  {id:'cw',kind:'alley',w:2,pts:[[-11.1,22],[-11.1,12.7]]},
  {id:'c2',kind:'alley',w:2,pts:[[-0.5,10.3],[-0.5,0.8]]},
 ],
 plazas:[{id:'well shelf',poly:rect(17,3.5,25,10.3)},{id:'lookout',poly:rect(17,-9,31,0.5)}],
 terraces:[
  {id:'T0 shore shelf',h:3.3,poly:rect(-22,27.6,-5,35)},
  {id:'T1 road shelf',h:3.6,poly:rect(-27,14.5,15,21.5)},
  {id:'T2 middle shelf',h:5.0,poly:rect(-26,2,26,13.5)},
  {id:'T3 upper shelf',h:6.0,poly:rect(-16,-9,16,1)},
  {id:'T4 lookout',h:7.0,poly:rect(16,-10,32,1.5)},
 ],
 houses:[],props:[],fences:[],solids:[],anchors:{},
 view:[-1.5,20,180],
}
// stairs (riser .18, tread .32), top on the wall face 1 m outside the higher shelf
stairTo(V,'s1',[-1.5,14.5],180,2,3.6,5.0)
stairTo(V,'s1w',[-11.1,14.5],180,2,3.6,5.0)
stairTo(V,'s2',[-0.5,2],180,2,5.0,6.0)
stairTo(V,'s3',[15,-0.3],90,2,6.0,7.0)
const f=0 // doors face south, to the sea
// T1: the road shelf, houses facing the road
V.houses.push(H('A1','minka',-23.8,17.0,f+2,6,4.5,{burn:true,smoke:true}))
V.houses.push(H('A2','nagaya',-16.3,17.3,f+-2,6,4.5,{role:'net-menders’ row'}))
V.houses.push(H('A3','minka',-6,16.9,f+3,6,4.5,{role:'spare room for the traveller (Sleep here)'}))
V.houses.push(H('A4','shop',3.5,18.0,f+0,6,4.5,{role:'fish and salt stall, awning over the road, crates of dried fish'}))
V.houses.push(H('A5','nikai',11,17.8,f+-5,6,4.5,{smoke:true}))
// T2: middle shelf
V.houses.push(H('B1','farm',-22,5.2,f+-2,6.5,5,{roof:'kayabuki'}))
V.houses.push(H('B2','minka',-13.4,5.8,f+2,6.5,5,{burn:true}))
V.houses.push(H('B3','nikai',-5.4,5.0,f+0,6.5,5,{smoke:true}))
V.houses.push(H('B4','minka',5,6.0,f+-3,6.5,5))
V.houses.push(H('B5','kura',12.8,5.3,f+5,5,5,{role:'salt store'}))
// T3: upper shelf
V.houses.push(H('C1','minka',-12.2,-6.0,f+3,6.5,4.5,{smoke:true}))
V.houses.push(H('C2','minka',-4.6,-5.5,f+-2,5.5,4.5,{burn:true}))
V.houses.push(H('C3','nikai',2.6,-6.1,f+0,5.5,4.5,{role:'net loft, drying nets from the balcony'}))
V.houses.push(H('C4','minka',9.6,-5.6,f+-5,5.5,4.5))
// below the road: sheds on the shore slope, facing the road
V.houses.push(H('S1','boathouse',-17.5,31.2,180,6,6,{role:'net shed'}))
V.houses.push(H('S2','minka',-9,31.8,180,6,5))
// the lookout: a small shrine to the drowned, the watchtower, the bell
V.houses.push(H('D1','shrine',27.5,-4.5,-90,4,4,{role:'shrine to the drowned, faces the stair'}))
const P=(k,p,a,o)=>V.props.push(prop(k,p,o||{a}))
P('tower',[22,-7.5],0);P('bannerpole',[31,-9.2]);P('maple',[18.5,-8.8]);P('stonelamp',[24,-1.8]);P('bench',[29,-8.6],0)
// stair lanes: lanterns on posts at the top and foot of every flight
for(const [x,z] of [[-2.9,21.4],[-2.9,13.2],[-12.5,21.4],[-12.5,13.2],[-1.9,9.8],[-1.9,1.3],[14.2,1.2]])P('lantern',[x,z])
// road shelf dressing: barrels, a cart wheel, crates under the awning, a bench
hug(V,'barrel','road',33,'L');hug(V,'wheel','road',22,'L',{inside:false,long:true});hug(V,'produce','road',45,'L',{note:'dried fish crates under A4’s awning'});hug(V,'bench','road',48,'L')
for(const s of [8,28,52,66])hug(V,'lantern','road',s,'L')
hug(V,'netrack','road',12,'R')
// middle and upper shelves: drying racks, pots, drycrops, laundry
hug(V,'fishrack','l2',4,'R');hug(V,'pots','l2',16,'L');hug(V,'drycrops','l2',27,'L',{walk:1});hug(V,'lantern','l2',10,'L');hug(V,'lantern','l2',36,'L')
hug(V,'pots','l3',3,'L');hug(V,'drycrops','l3',15,'L',{walk:1});hug(V,'lantern','l3',8,'L');hug(V,'bench','l3',21,'L')
P('maple',[-23.5,1.4]);P('maple',[-27.5,20.6])
V.anchors={
 entries:[[-41,26],[41,17.3]],
 well:[21.5,6.2],fire:[18.6,9.2],poster:[-25,22.6],
 bell:{at:[27.5,0],door:[25,0],a:90},runner:[-20,25.2],
 guards:[['Captain',2,11.5,[[2,11.5],[-14,11.5]]],['Spearman',-8,23,[[-8,23],[8,22]]],['Duelist',8,-0.3],['Knife Thrower',-11,-0.3]],
 kneel:[[19.4,5.4],[23.6,9.2]],
 seats:[[17.8,4.4],[29,-8.6]],work:[[-20,12.2],[-1,-0.6]],
 npcs:[],
}
V.restHouse='A3'
V.burnOrder=['A1','B2','C2']
V.notes={
 street:'The coast road (5 m) runs along the foot of the headland. Above it three level shelves step up the slope, each with one lane and one row of houses facing south over the road and the sea: the road shelf (houses open onto the road), the middle shelf lane (2.4 m) and the upper shelf lane (2.2 m). Two stair alleys climb from the road to the middle shelf, one more to the upper shelf, and a short flight east to the lookout.',
 landmark:'The lookout on the crown of the headland: watchtower, a tall banner pole, a small shrine to the drowned and the village bell, all seen from the road down below. Every flight of steps has a lantern at its top and foot, so at night the climbing line of lights is the village’s silhouette.',
 elevation:'Shelves: T0 shore shelf 3.3 (fill on the seaward side of the road for the two sheds, low wall to the south), T1 road shelf 3.6, T2 middle shelf 5.0, T3 upper shelf 6.0, T4 lookout 7.0. Rough stone retaining walls: 1.4 m between T1 and T2 (along z 13.5–14.5), 1.0 m between T2 and T3 (z 1–2), 1.0 m to the lookout (x 15–16). Stairs: s1 and s1w 8 steps each (3.6→5.0), s2 6 steps, s3 6 steps; 2 m wide, riser .18, tread .32, a lantern post at each end. Reshape: cut the slope into the four flat shelves (cut up to 1.0 m at the back of each shelf, fill up to .6 m at the front); where a shelf is cut into higher natural ground at its ends, face the cut with the same rough wall. The road stays on natural ground.',
}
export default V
