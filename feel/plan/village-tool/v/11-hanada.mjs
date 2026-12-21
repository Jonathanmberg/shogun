import {H,by,prop,row,alley,hug,stairTo,rect} from '../lib.mjs'
// Hanada: blossom country, full granaries, thin people.
const V={name:'Hanada',key:'hanada',
 char:'Granary town in the blossom: a white-walled yard of five storehouses with one guarded gate beside the main street, the houses packed tight on the other side, blossom orchards all round and a watchtower on the knoll at the street’s end.',
 streets:[
  {id:'main',kind:'main',w:5,pts:[[-9,-22],[-2,-12],[0,0],[2,12],[3,24]]},
  {id:'gate',kind:'lane',w:2.6,pts:[[1.6,-4.7],[9.6,-4.7]]},
  {id:'wl',kind:'lane',w:3,pts:[[-20.5,-17.5],[-17.5,-6],[-15.5,0],[-14,12],[-12,22]]},
  {id:'sq',kind:'lane',w:2.6,pts:[[-8.6,-0.4],[-14,-0.4]]},
 ],
 plazas:[{id:'square',poly:[[-9.4,-4.4],[-3.4,-4.4],[-2.6,3.4],[-9.4,3.4]]},{id:'storehouse yard',poly:rect(12.5,-9.5,24.5,0)}],
 terraces:[{id:'knoll',h:6.5,poly:rect(-0.5,28.5,8.5,37)}],
 houses:[],props:[],fences:[],solids:[],anchors:{},
 view:[-6,-18,25],
}
stairTo(V,'knoll stair',[3,27.5],0,2.4,4.5,6.5)
// east side of the main street (L)
row(V,'main','L',2,[
 {id:'L1',type:'minka',w:6.5,d:5,set:.8,gap:2.4,smoke:true},
 {id:'L2',type:'shop',w:6.5,d:4.5,set:.3,gap:4.6,role:'rice dealer: awning over sacks'},
])
row(V,'main','L',24,[
 {id:'L3',type:'minka',w:6.5,d:4.5,set:.6,gap:2.4,burn:true},
 {id:'L4',type:'nikai',w:6.5,d:5,set:.4,gap:1.4},
 {id:'L5',type:'minka',w:6,d:4.5,set:.8},
])
// west side (R), the little square cut into it
row(V,'main','R',0.5,[
 {id:'R1',type:'farm',w:8,d:6,set:1.2,roof:'kayabuki',smoke:true},
])
row(V,'main','R',28,[
 {id:'R3',type:'nikai',w:6.5,d:5.5,set:.4,gap:3},
 {id:'R4',type:'minka',w:6.5,d:5,set:.8,burn:true},
])
row(V,'wl','R',3,[
 {id:'X1',type:'minka',w:6.5,d:5,set:.8,gap:2.2},
 {id:'X2',type:'farm',w:8,d:6,set:1.2,gap:4,roof:'kayabuki',burn:true},
 {id:'X3',type:'minka',w:6.5,d:5,set:.8,gap:1.4,smoke:true},
 {id:'X4',type:'kura',w:4.5,d:5.5,set:.6},
])
// the storehouse yard: whitewashed wall, one gate, five kura round a yard
V.houses.push(
 H('K1','kura',13.2,-12,0,5,4.5,{role:'storehouse, faces the yard'}),
 H('K2','kura',20,-12,0,5,4.5),
 H('K3','kura',27,-5,-90,5,4.5),
 H('K4','kura',20,2.4,180,5,4.5),
 H('K5','kura',13.2,2.4,180,5,4.5,{role:'storehouse with the tax seal on its door'}),
)
V.solids.push({what:'storehouse yard wall',poly:[[9,-16],[31,-16],[31,6],[9,6],[9,-3.2],[9.6,-3.2],[9.6,5.4],[30.4,5.4],[30.4,-15.4],[9.6,-15.4],[9.6,-6.2],[9,-6.2]],fill:'#ddd6c4'})
alley(V,'a2',2.2,'R3','wl')
const P=(k,p,a,o)=>V.props.push(prop(k,p,o||{a}))
P('gate',[9.3,-4.7],90,{w:3});P('lantern',[8.6,-6.9]);P('lantern',[8.6,-2.5]);P('stall',[-8,-3.2],0);P('produce',[-5.5,-3.4],0);P('bench',[-8.6,2.6],0)
// knoll: watchtower, bell, a blossom tree
P('tower',[2.4,34],0);P('maple',[7.2,35.6])
// orchards east and south, blossom trees along the lanes
V.fields=[{kind:'orchard',poly:rect(33,-30,44,24)},{kind:'orchard',poly:rect(11,9,30,22)},{kind:'orchard',poly:rect(-44,14,-26,36)}]
for(const [x,z] of [[-20,-26],[-27,4],[9,-22],[-5,30],[12,26],[31,-22]])P('maple',[x,z])
hug(V,'lantern','main',8,'R');hug(V,'lantern','main',16.5,'L');hug(V,'lantern','main',33,'R');hug(V,'lantern','main',44,'L')
hug(V,'drycrops','main',30,'L',{walk:1});hug(V,'wheel','main',41,'R')
hug(V,'lantern','a2',5,'R')
hug(V,'straw','wl',10,'L');hug(V,'cart','wl',25,'L',{long:true});hug(V,'lantern','wl',18,'R');hug(V,'drycrops','wl',32,'R',{walk:1})
P('bannerpole',[-3.6,-5.6])
V.anchors={
 entries:[[-36,0.2],[3.9,-34.2],[-9,-22]],
 well:[-6.6,-1.6],fire:[-6.8,1.8],poster:[-6,-23.6],
 bell:{at:[6.4,31.4],door:[3.4,31.4],a:-90},runner:[17,7.2],
 guards:[['Captain',1.8,-6.4,[[1.8,-6.4]]],['Heavy',5,-4.7],['Recruit',-0.4,2,[[-0.4,2],[2.4,20]]],['Recruit',-3,-14,[[-3,-14],[-14.5,0]]]],
 kneel:[[-4.2,-2.6],[-4.4,2.4]],
 seats:[[-8.6,2.6],[5.8,34.6]],work:[[-5.5,-2.2],[17,-5]],
}
V.restHouse='X1'
V.burnOrder=['L3','R4','X2']
V.notes={
 street:'The main street (5 m) leaves the diagonal road and bends south to the foot of the knoll. On its east side a whitewashed wall encloses the storehouse yard; a short gate lane (2.6 m) leads to its single gate. The west side is packed wall to wall, broken once by a small square with the well, and a back lane (3 m) behind it is reached by two alleys.',
 landmark:'The storehouse yard with five tall kura and the tax-seal gate, and the watchtower on the knoll at the end of the street, seen over the blossom.',
 elevation:'One small terrace: the knoll top (6.5) flattened, a dry-stone face 1 m outside it, one stair (12 steps, 2.4 m) from the end of the main street. The rest is natural ground (4.3–4.9).',
}
export default V
