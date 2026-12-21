import {lot,H,by,prop,row,alley,hug,stairTo,rect} from '../lib.mjs'
// Okuyuki: a lantern stair village on the frozen lakeshore.
const V={name:'Okuyuki',key:'okuyuki',
 char:'Lantern stair village on the lakeshore: four long terraces step up from a quay of boathouses, every house turned to the lake, and one lantern-lit stair winds up through them in three dog-legs to a red lantern gate on the top terrace where the Lamp Road begins.',
 streets:[
  {id:'quay',kind:'lane',w:3,pts:[[-33,-19.5],[26,-19.5]]},
  {id:'l2',kind:'lane',w:2.4,pts:[[-30,-13.8],[26,-13.8]]},
  {id:'l3',kind:'lane',w:2.4,pts:[[-15.5,-2.8],[30.5,-2.8]]},
  {id:'l4',kind:'lane',w:2.4,pts:[[-6,7.8],[29,7.8]]},
  {id:'st1',kind:'alley',w:2,pts:[[-10,-19.5],[-10,-14]]},
  {id:'st2',kind:'alley',w:2,pts:[[4,-12.6],[4,-4]]},
  {id:'st3',kind:'alley',w:2,pts:[[16,-1.6],[16,6.6]]},
 ],
 plazas:[{id:'lantern yard',poly:rect(17.5,9.2,26,15)}],
 terraces:[
  {id:'T1 quay',h:1.2,poly:rect(-30,-22.5,26,-16)},
  {id:'T2 lower',h:2.6,poly:rect(-30,-16,26,-5)},
  {id:'T3 middle',h:4.2,poly:rect(-20,-5,26,6)},
  {id:'T4 upper',h:5.6,poly:rect(-6,6,26,15.2)},
 ],
 ramps:[{id:'west shore',poly:rect(-36,-21.5,-30,-17.5),from:[-30,-19.5,1.2],to:[-36,-19.5,0.6]},{id:'middle lane east',poly:rect(26,-4.2,31,-1.4),from:[26,-2.8,4.2],to:[31,-2.8,4.8]},{id:'Lamp Road foot',poly:rect(26,6.4,29.5,9.2),from:[26,7.8,5.6],to:[29.5,7.8,5.55]}],
 core:24,
 houses:[],props:[],fences:[],solids:[],anchors:{},
 view:[-10,-19.5,0],
}
// the lantern stair: three flights, each one block further east (riser .18, tread .32)
stairTo(V,'s1',[-10,-17],0,2,1.2,2.6)
stairTo(V,'s2',[4,-6],0,2,2.6,4.2)
stairTo(V,'s3',[16,5],0,2,4.2,5.6)
const N=180 // every house faces the lake (door north)
// lake side of the quay: boathouses on piles, doors onto the quay
V.houses.push(H('BH1','boathouse',-22,-25.5,0,6,6,{role:'boathouse on piles, ice sledges inside'}))
V.houses.push(H('BH2','boathouse',-2,-25.8,4,6.5,6.5,{role:'boathouse on piles'}))
V.houses.push(H('BH3','boathouse',15,-25.6,-3,6,6,{role:'net shed on piles'}))
// T2
V.houses.push(H('A1','minka',-24,-8.3,N+2,6.5,4.5,{smoke:true}))
V.houses.push(H('A2','minka',-16.3,-8.4,N-3,5.5,4.5,{burn:true}))
V.houses.push(H('A3','nagaya',-8.7,-8.3,N,6.5,4.5,{role:'ice-fishers’ row'}))
V.houses.push(H('A4','minka',-1,-8.5,N+3,5.5,4.5,{smoke:true}))
V.houses.push(H('A5','nikai',10,-8.3,N,6.5,4.5,{role:'lamp-oil seller, paper lanterns hung across the upper floor'}))
V.houses.push(H('A6','minka',17.6,-8.4,N-2,6,4.5,{burn:true}))
V.houses.push(H('A7','kura',23.5,-8.3,N,4,4.5,{role:'oil store'}))
// T3
V.houses.push(H('B1','farm',-16.8,2.6,N,6,4.5,{roof:'kayabuki',front:.8,smoke:true}))
V.houses.push(H('B2','minka',-9,2.6,N,6,4.5))
V.houses.push(H('B3','minka',-1,2.5,N,6,4.5,{burn:true}))
V.houses.push(H('B4','nikai',7,2.6,N-2,6.5,4.5,{smoke:true}))
V.houses.push(H('B5','minka',21.6,2.6,N+3,6,4.5,{role:'lantern maker'}))
// T4
V.houses.push(H('C1','minka',-2.6,13,N+2,6,4,{smoke:true}))
V.houses.push(H('C2','nikai',5.5,13,N,6.5,4,{role:'inn at the head of the Lamp Road (Sleep here)'}))
V.houses.push(H('C3','minka',13.4,13,N-3,5.5,4))
const P=(k,p,a,o)=>V.props.push(prop(k,p,o||{a}))
// the lantern stair: a lamp post at the foot and head of every flight, paper lanterns under every eave along it
for(const [x,z] of [[-11.4,-20.6],[-8.6,-20.6],[-11.4,-16.2],[2.6,-9.6],[5.4,-9.6],[2.6,-5.6],[14.6,1.2],[17.4,1.2],[14.6,5.6]])P('lamppost',[x,z])
// the lantern gate: a red torii hung with lanterns where the top lane leaves for the Lamp Road
P('torii',[26.6,7.8],90);P('lantern',[26.6,6.3]);P('lantern',[26.6,9.3]);P('bannerpole',[25.4,4.9])
// quay: boats pulled up, nets, barrels, a bench facing the ice
hug(V,'boat','quay',22,'L',{long:true,inside:false});hug(V,'netrack','quay',41,'L',{inside:false});hug(V,'barrels','quay',8,'L');hug(V,'bench','quay',50,'L');for(const s of [4,30,46])hug(V,'lantern','quay',s,'L')
// terrace lanes: firewood, drycrops (salted fish), pots, a cart wheel
hug(V,'woodpile','l2',3,'R');hug(V,'drycrops','l2',14,'R',{walk:1});hug(V,'pots','l2',26,'R');for(const s of [10,24,38,52])hug(V,'lantern','l2',s,'R')
hug(V,'wheel','l3',6,'R');hug(V,'barrel','l3',30,'R');for(const s of [12,26,40])hug(V,'lantern','l3',s,'R')
hug(V,'woodpile','l4',4,'R');for(const s of [10,20,30])hug(V,'lantern','l4',s,'R')
P('maple',[-23,6.8]);P('tower',[-25,1],0)
V.anchors={
 entries:[[-35.5,-19.5],[28.5,7.8],[30.5,-2.8]],
 well:[20.2,12.4],fire:[24.2,12.6],poster:[24.4,5.2],
 bell:{at:[-18,-2.8],door:[-15.6,-2.8],a:90},runner:[-20,-13.8],
 guards:[['Captain',3,7.8,[[3,7.8],[20,7.8]]],['Heavy',-7,-2.8],['Knife Thrower',11,-2.8],['Spearman',-9,-13.8,[[-9,-13.8],[9,-13.8]]]],
 kneel:[[19,10.2],[23,10.4]],
 seats:[[-8,-18],[21,14.4]],work:[[-20,-19],[8,-19.5]],
 npcs:[],
}
V.restHouse='C2'
V.burnOrder=['A2','B3','A6']
V.notes={
 street:'Four long lanes run east–west along the terraces, one per level, every house turned north to the lake. The lantern stair links them in three short flights, each one block further east, so the lit path zigzags up the hill: quay → lower lane at the west, lower → middle in the middle of the village, middle → upper toward the east. The top lane runs out east through the lantern gate onto the Lamp Road; the quay runs out west along the shore toward Snowfield.',
 landmark:'The lantern stair and the red lantern gate at the top. Lamp posts stand at the foot and head of every flight, paper lanterns under every eave along the way; from the ice the village is a zigzag line of light ending in a red gate.',
 elevation:'Terraces: T1 quay 1.2, T2 lower 2.6, T3 middle 4.2, T4 upper 5.6. Retaining walls of rough stone: 1.4 m (T1/T2 along z -17 to -16), 1.6 m (T2/T3, z -6 to -5), 1.4 m (T3/T4, z 5 to 6); 1 m walkable tops with a parapet except at the stair heads. Stairs: s1 8 steps, s2 9 steps, s3 8 steps, 2 m wide, riser .18, tread .32. Reshape: cut-and-fill into four level bands (the west ends of T3 and T4 are fill up to 1.5 m, faced with the same wall; the east ends cut up to 1.5 m into the slope); a short ramp brings the quay down to the shore at the west. East of x 26 and south of z 15 the ground stays natural (steep above z 16).',
}
export default V
