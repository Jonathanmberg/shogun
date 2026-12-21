import {lot,H,by,prop,row,alley,hug,stairTo,rect} from '../lib.mjs'
// Shiori: orchard village on the bluff; persimmons hang from every eave.
const V={name:'Shiori',key:'shiori',
 char:'Orchard village on the bluff: one curving street through persimmon and plum orchards, strings of drying fruit under every eave, and a zigzag stone stair dropping down the cliff face to a little cove quay.',
 streets:[
  {id:'main',kind:'main',w:5,pts:[[30,26],[20,18],[10,10],[2,4],[-10,2],[-24,4],[-36,8]]},
  {id:'cliff',kind:'lane',w:3,pts:[[2,2],[1.5,-6],[2.5,-11.5]]},
  {id:'bluff',kind:'path',w:2.2,pts:[[-15,-9.5],[-4,-10],[2.5,-11.5]]},
  {id:'ep',kind:'lane',w:2.6,pts:[[2.5,-11.5],[9,-9],[13,-6.8],[20,-5.5],[34,-5]]},
  {id:'sl',kind:'lane',w:2.6,pts:[[-34.5,8],[-33.5,18.5],[-14,19.5],[0,19],[9,18.5]]},
  {id:'zig',kind:'path',w:2.2,need:1.5,pts:[[2.5,-15.5],[10,-15.5]]},
  {id:'zag',kind:'path',w:2.2,need:1.5,pts:[[10,-22.8],[1,-22.8]]},
 ],
 plazas:[{id:'persimmon yard',poly:[[-6,4.5],[3,5.5],[5,11],[-6,10.5]]}],
 terraces:[
  {id:'bluff top',h:6.4,poly:rect(-16,-12,12,-7.5)},
  {id:'first landing',h:4.4,poly:rect(-3,-18,14,-12)},
  {id:'second landing',h:2.4,poly:rect(-3,-24,14,-18)},
  {id:'cove quay',h:0.8,poly:rect(-4,-30,12,-24)},
 ],
 bridges:[{id:'jetty',poly:rect(4,-40,6.4,-30),h:0.8}],
 houses:[],props:[],fences:[],solids:[],anchors:{},
 view:[2,-3,0],
}
// the zigzag: three flights, alternating sides, each landing a stone shelf held by a rough stone wall
stairTo(V,'s1',[2.5,-13],0,2.2,4.4,6.4)   // first landing up to the bluff (climb south)
stairTo(V,'s2',[10,-19],0,2.2,2.4,4.4)    // second landing up to the first
stairTo(V,'s3',[2,-25],0,2.2,0.8,2.4)     // quay up to the second landing
// main street, north side (R when running west)
row(V,'main','R',6,[
 {id:'N1',type:'minka',w:6.5,d:5,set:.6,skew:3,gap:1.5,smoke:true},
 {id:'N2',type:'nikai',w:7,d:5,set:.3,role:'fruit merchant, persimmon strings across the upper balcony'},
])
row(V,'main','R',39,[
 {id:'N4',type:'farm',w:8,d:6,set:1,gap:1.5,roof:'kayabuki',burn:true,smoke:true},
 {id:'N5',type:'minka',w:6.5,d:5,set:.6,gap:2.4},
 {id:'N6',type:'kura',w:4.5,d:5.5,set:.6,gap:1.0,role:'fruit store'},
 {id:'N7',type:'minka',w:6.5,d:5,set:.8,skew:4},
])
// south side (L)
row(V,'main','L',5,[
 {id:'S1',type:'shop',w:6.5,d:5.5,set:.3,gap:1.5,role:'awning stall of fruit and pickles'},
 {id:'S2',type:'minka',w:6.5,d:5,set:.8,skew:-3,gap:2.4,burn:true},
])
row(V,'main','L',45,[
 {id:'S3',type:'nagaya',w:9,d:4.5,set:.5,gap:2.4,role:'pickers’ row house'},
 {id:'S4',type:'minka',w:6.5,d:5,set:.8,skew:3,smoke:true},
])
// south lane outer side (L when running east = north? no: the lane runs east, so R is south)
row(V,'sl','R',13,[
 {id:'L0',type:'farm',w:7.5,d:5.5,set:1,gap:1.8,roof:'kayabuki'},
 {id:'L1',type:'minka',w:6.5,d:5,set:.8,gap:1.6},
 {id:'L2',type:'farm',w:7.5,d:5.5,set:1,gap:2.4,roof:'kayabuki',burn:true},
 {id:'L3',type:'minka',w:6,d:4.5,set:.8,skew:4},
])
// the east bluff lane: houses with their doors to the sea
row(V,'ep','R',5,[
 {id:'E1',type:'minka',w:6.5,d:5,set:.6,gap:1.8,smoke:true},
 {id:'E2',type:'nikai',w:7,d:4.5,set:.3,gap:2.4,role:'headman’s house on the bluff, two storeys, balcony over the cove'},
 {id:'E4',type:'farm',w:7,d:5.5,set:1,roof:'kayabuki',burn:true},
])

// on the bluff edge: the headman's house looking out over the cove
alley(V,'a1',2.0,'S3','sl')
const P=(k,p,a,o)=>V.props.push(prop(k,p,o||{a}))
// persimmon strings under eaves (walk-through), fruit crates under the stall awning
for(const s of [8,20,44,58])hug(V,'drycrops','main',s,'R',{walk:1});for(const s of [10,47,60])hug(V,'drycrops','main',s,'L',{walk:1})
P('produce',[11.5,13.3],40);P('produce',[8.6,15.6],40);P('wheel',[-31.6,12.5],0);P('bench',[-4.6,9.6],0);P('pots',[3.6,9.6])
for(const s of [4,16,30,50,66])hug(V,'lantern','main',s,s%4?'L':'R')
hug(V,'barrels','sl',3,'R');hug(V,'lantern','sl',22,'L');hug(V,'woodpile','sl',34,'L')
hug(V,'laundry','a1',3,'L',{walk:1});hug(V,'pots','a1',5.5,'R')
// stair lanterns at every landing, rough stone walls; a red maple over the top flight
P('lantern',[0.6,-12.6]);P('lantern',[11.8,-18.6]);P('lantern',[0.2,-24.6]);P('maple',[-1.5,-15]);P('stonelamp',[-2,-27.5])
P('boat',[9,-33],0);P('boat',[0,-33.5],10)
// orchards: fenced persimmon and plum rows, a watchtower on the rise to the south-west
V.fields=[{kind:'persimmon orchard',poly:[[-40,-16],[-22,-14],[-20,-4],[-40,-2]]},{kind:'plum orchard',poly:[[-12,30],[10,29],[12,38],[-12,38]]},{kind:'persimmon orchard',poly:[[30,4],[40,4],[40,16],[32,18]]}]
P('tower',[-38,22],20);P('maple',[25,20]);P('maple',[-36,30]);P('maple',[27,9]);P('bannerpole',[18.6,13.3])
V.anchors={
 entries:[[29.5,25.5],[-35.5,8],[5,-39.5],[33.5,-5]],
 well:[0,8.2],fire:[-3,6.6],poster:[14.5,10],
 bell:{at:[9,-27.6],door:[6.4,-27.6],a:90},runner:[-22,19.2],
 guards:[['Captain',-2,4.6,[[-2,4.6],[-20,3.4]]],['Heavy',8,8],['Duelist',-9,-9.6,[[-9,-9.6],[2,-9]]],['Spearman',2,-4,[[2,-4],[2,4]]]],
 kneel:[[1.6,10.2],[-3.5,9.6]],
 seats:[[-4.6,9.6],[0,-11]],work:[[11.5,13.3],[-15,-7.5]],
 npcs:[],
}
V.restHouse='N5'
V.burnOrder=['N4','S2','L2']
V.notes={
 street:'One main street (5 m) curves up from the south-east road across the plateau and out west, past a small yard where it meets the cliff lane. A south lane (2.6 m) runs behind the south row; the cliff lane (3 m) runs north from the yard to the bluff walk along the edge, and from there the zigzag stair drops to the quay.',
 landmark:'The cliff stair: three flights of stone steps on alternating sides, each landing a shelf behind a rough stone wall with a lantern, down to a stone quay and a plank jetty in the cove. A watchtower stands on the rise to the south-west.',
 elevation:'Terraces: bluff top 6.3 (matches ground ±.4, no walls inland), first landing 4.4, second landing 2.4, cove quay 0.8. Walls: 1.9 m, 2.0 m and 1.6 m faces along the north edge of each higher terrace (2 m block, top walkable, parapet). Stairs: s1 11 steps (6.3↔4.4), s2 12 steps, s3 9 steps; all 2.2 m wide, riser .18, tread .32. Reshape: cut and fill the cliff slope into three level shelves; the quay is fill over the shallow shore (it replaces about 60 m² of water); the jetty is a plank deck on piles at 0.8.',
}
export default V
