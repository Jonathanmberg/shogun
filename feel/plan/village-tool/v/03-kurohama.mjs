import {lot,H,by,prop,row,alley,hug,stairTo,rect} from '../lib.mjs'
// Kurohama: black sand, nets, the six-ring bell.
const V={name:'Kurohama Village',key:'kurohama',
 char:'Black-sand net village: two parallel lanes run from the coast road down to the beach ground, a narrow back-to-back block of fishers’ houses between them, and Kanjō’s bell on a raised stone platform at the head.',
 streets:[
  {id:'head',kind:'main',w:6,pts:[[-42,-2],[-20,-3.5],[0,-3],[20,-2.5],[42,-1]]},
  {id:'wl',kind:'lane',w:3.2,pts:[[-9,0],[-9.5,12],[-8.5,24],[-7,33]]},
  {id:'el',kind:'lane',w:3.2,pts:[[9,0],[10,12],[11.5,24],[13,33]]},
  {id:'owl',kind:'lane',w:2.6,pts:[[-25,1],[-25,14],[-23,28],[-14,33]]},
  {id:'oel',kind:'lane',w:2.6,pts:[[27,0.5],[28,14],[27.5,30],[19,35.5]]},
  {id:'trail',kind:'path',w:2,pts:[[10,-6],[12,-14],[20,-24],[27,-31]]},
 ],
 plazas:[{id:'well yard',poly:rect(-7.4,0,8.4,5.5)},{id:'net ground',poly:[[-13,31],[17,31],[20,42],[-14,42]]}],
 terraces:[{id:'bell platform',h:5.3,poly:rect(-5,-17,5,-10.5)}],
 houses:[],props:[],fences:[],solids:[],anchors:{},
 view:[2,36,180],
}
stairTo(V,'bell stair',[0,-9.5],180,2.6,3.8,5.3)
// head street, north side (L when running east)
row(V,'head','L',4,[
 {id:'H1',type:'minka',w:7,d:5,set:.8,skew:3,gap:2.6},
 {id:'H2',type:'nagaya',w:10,d:4.5,set:.6,skew:-2,gap:1.8,burn:true,role:'net-makers’ row house'},
 {id:'H5',type:'minka',w:6,d:4.5,set:.8,smoke:true},
])
row(V,'head','L',60,[
 {id:'H3',type:'nikai',w:7,d:6,set:.6,gap:2.4,role:'fish-oil merchant, two storeys'},
 {id:'H4',type:'minka',w:7,d:5,set:1.0,gap:2},
 {id:'H6',type:'minka',w:6,d:4.5,set:1.2,skew:-4,smoke:true},
])
// outer lanes: one more row of houses each side, facing outwards onto their own lane
row(V,'owl','R',3,[
 {id:'O1',type:'farm',w:8,d:6,set:1.0,gap:2,roof:'kayabuki',smoke:true},
 {id:'O2',type:'minka',w:6.5,d:5,set:.8,gap:2.4},
 {id:'O3',type:'minka',w:6.5,d:5,set:.8,skew:4},
])
row(V,'oel','L',3,[
 {id:'P1',type:'nikai',w:7,d:6,set:.5,gap:2},
 {id:'P2',type:'minka',w:6.5,d:5,set:.8,gap:2.4},
 {id:'P3',type:'kura',w:4.5,d:5.5,set:.6},
])
// the middle block: houses face their own lane, backs almost touching
row(V,'wl','L',7.5,[
 {id:'M1',type:'minka',w:6,d:4.5,set:.5,gap:3},
 {id:'M3',type:'minka',w:6.5,d:4.5,set:.5,burn:true},
])
row(V,'el','R',16.2,[
 {id:'M2',type:'nagaya',w:7,d:4.5,set:.5,gap:2.2},
 {id:'M4',type:'minka',w:5.5,d:4.5,set:.5},
])
// outer sides
row(V,'wl','R',6.5,[
 {id:'W1',type:'minka',w:6.5,d:5,set:.8,skew:3,gap:2.4},
 {id:'W2',type:'minka',w:7,d:5,set:.6,gap:2.4,burn:true},
 {id:'W3',type:'kura',w:4.5,d:5.5,set:.6,role:'salt and net store'},
])
row(V,'el','L',6.5,[
 {id:'E1',type:'nikai',w:7,d:6,set:.5,gap:2.6},
 {id:'E2',type:'minka',w:7,d:5,set:.8,skew:-3,gap:2.4,role:'the fisher’s house'},
 {id:'E3',type:'farm',w:7.5,d:5.5,set:1.0,skew:4,roof:'kayabuki'},
])
V.houses.push(H('B1','boathouse',-9.5,38.8,90,6,9,{role:'open-ended boat shed on the beach ground, faces the lanes'}))
alley(V,'a1',2.0,'M1','el',{shift:-.1})
const P=(k,p,a,o)=>V.props.push(prop(k,p,o||{a}))
// net ground: boats drawn up, net racks, fish racks
P('boat',[4,38],80);P('boat',[10,38.5],100);P('boat',[15.5,36],70)
P('netrack',[-2,34],0);P('netrack',[6,34.5],0);P('fishrack',[-3,41],0)
// lanes: nets hung on house walls, jars, floats
hug(V,'netrack','wl',22,'R');hug(V,'pots','wl',14,'L');hug(V,'barrel','wl',27,'L');hug(V,'lantern','wl',3,'L');hug(V,'lantern','wl',19,'R')
hug(V,'fishrack','el',23,'L');hug(V,'pots','el',8,'R');hug(V,'lantern','el',3,'R');hug(V,'lantern','el',21,'R');hug(V,'bucket','el',29,'R')
hug(V,'lantern','head',14,'R');hug(V,'lantern','head',60,'R');hug(V,'barrels','head',24,'R');hug(V,'cart','head',70,'L',{long:true})
hug(V,'laundry','a1',4,'L',{walk:1});hug(V,'bucket','a1',9,'R');hug(V,'plant','a1',12,'L')
// bell platform dressing: stone lanterns at its corners, the bell frame in the middle
P('stonelamp',[-4.2,-11.2]);P('stonelamp',[4.2,-11.2])
P('maple',[-8,-14]);P('bannerpole',[-6.5,-6.6]);hug(V,'netrack','owl',18,'L');hug(V,'lantern','owl',8,'L');hug(V,'wheel','oel',10,'R');hug(V,'drycrops','oel',20,'L',{walk:1});hug(V,'lantern','oel',24,'R')
V.anchors={
 entries:[[-41,-2],[41,-1],[26.5,-30.5],[2,41]],
 well:[0.5,3],fire:[2,37.5],poster:[-22,0.8],
 bell:{at:[0,-14],door:[0,-11.8],a:0},runner:[10.5,17],
 guards:[['Captain',-9.5,2,[[-9.5,2],[-9,16]]],['Duelist',-14,-1],['Spearman',-6,-4.5,[[-6,-4.5],[-16,-4]]],['Knife Thrower',-18,-4]],
 kneel:[[-3,2.6],[4,4.2]],
 seats:[[-6.6,4.8],[16,40]],work:[[6,36]],
 npcs:[{name:'Kanjō the bell keeper',at:[2.6,-13.6],work:'idle by the bell'},{name:'a fisher',at:[8.5,36.6],work:'Fixing_Kneeling'},{name:'a fisher’s wife',at:[-7.5,10],route:[[4,37],[-8.5,-0.5]],work:'Walk_Carry_Loop'}],
}
V.restHouse='E2'
V.burnOrder=['H2','W2','M3']
V.notes={
 street:'The coast road (6 m) is the head street, running west–east. Two lanes (3.2 m) leave it 18 m apart and run south, parallel, down to the net ground on the black sand. Between them is a single back-to-back block of small fishers’ houses, crossed once by a 2 m alley. A trail climbs north-east from the head street to the cliffs.',
 landmark:'Kanjō’s bell: a dark bronze bell in a timber frame on a 1.5 m stone platform north of the head street, reached by a single stair. Seen from the beach the whole village points up at it.',
}
export default V
