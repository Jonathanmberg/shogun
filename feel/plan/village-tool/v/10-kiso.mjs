import {lot,H,by,prop,row,alley,hug,stairTo,rect} from '../lib.mjs'
// Kiso: the mill hamlet at the foot of the cliffs.
const V={name:'Kiso',key:'kiso',
 char:'Cliff-foot mill hamlet: a waterfall drops off the north cliff into a pool, its stream runs along the cliff foot past the mill wheel, and a stair cut into the rock climbs to a small shrine on a ledge above the roofs.',
 streets:[
  {id:'ml',kind:'main',w:4,pts:[[-40,4],[-24,2],[-8,1.2],[3,3],[6,14],[4,24],[3,36]]},
  {id:'sp',kind:'path',w:2.4,pts:[[-12.4,0.8],[-12.4,-7.5]]},
 ],
 plazas:[{id:'mill square',poly:[[-4,3],[8.5,4.5],[9,11],[-3,11]]}],
 terraces:[{id:'shrine ledge',h:9.4,poly:rect(-17.5,-21,-7.5,-15.6)}],
 water:[
  {id:'falls pool',poly:[[2,-15],[9,-15],[9.5,-10],[3,-9.5]]},
  {id:'mill stream',poly:[[3,-10.6],[3,-8],[-20,-8.2],[-40,-7.8],[-40,-10.4],[-20,-10.6]]},
 ],
 bridges:[{id:'shrine footbridge',poly:rect(-13.9,-10.8,-10.9,-7.6),h:6.8},{id:'mill footbridge',poly:rect(-27.2,-11,-25.2,-7.4),h:6.4}],
 houses:[],props:[],fences:[],solids:[],anchors:{},
 view:[0,14,180],
}
stairTo(V,'cliff stair',[-12.4,-15.6],180,2.2,6.8,9.4)
// the mill: north of the lane, its wheel turning in the stream behind it
V.houses.push(H('MILL','mill',-3,-4.6,0,7.5,4.6,{role:'the mill: wheel on the stream behind, chute from the pool',smoke:true}))
V.houses.push(H('RICE','kura',5,-4.6,0,4.2,4.4,{role:'rice store beside the falls pool'}))
// north row between the lane and the stream (moving east, L = north), shallow houses
row(V,'ml','L',5,[
 {id:'N1',type:'minka',w:6,d:4.4,set:.4,gap:1.2,smoke:true},
 {id:'N2',type:'nagaya',w:8,d:4.4,set:.4,gap:1.0,burn:true},
 {id:'N3',type:'kura',w:4.3,d:4.4,set:.4},
])
// south row
row(V,'ml','R',1,[
 {id:'S1',type:'farm',w:8,d:6,set:1.0,skew:-3,gap:2.2,roof:'kayabuki',smoke:true},
 {id:'S2',type:'minka',w:6.5,d:5,set:.8,gap:2.4,burn:true},
 {id:'S3',type:'minka',w:6.5,d:5,set:.8,skew:3,gap:2.2},
 {id:'S4',type:'nikai',w:6.5,d:6,set:.4,role:'the miller’s house, two storeys'},
])
// south corridor down the valley
row(V,'ml','R',58,[
 {id:'C1',type:'minka',w:6.5,d:5,set:.8,skew:-4,burn:true},
])
row(V,'ml','L',57,[
 {id:'C3',type:'minka',w:6,d:4.5,set:.5,gap:2.4},
 {id:'C4',type:'kura',w:4.5,d:5,set:.4},
])
const P=(k,p,a,o)=>V.props.push(prop(k,p,o||{a}))
// waterfall and mill
P('wheel',[-3,-9.2],90,{w:1,d:3.6,note:'water wheel in the stream'});P('drycrops',[-7.5,-3],0,{walk:1});P('barrels',[1.8,-1.6]);P('woodpile',[-10.5,-2])
// ledge shrine: small hall-less shrine box, two stone lanterns, a red maple over it, lanterns down the stair
P('hokora',[-13,-19.8]);P('stonelamp',[-16.5,-18.2]);P('stonelamp',[-9.5,-18.2]);P('maple',[-17,-20.3]);P('lantern',[-14.6,-11.4]);P('lantern',[-11.4,-11.4])
// square
P('stall',[7.2,9.4],-80);P('produce',[7.4,6.8],-80);P('bench',[-2.6,9.6],0);P('bannerpole',[8.6,4.8])
// lane dressing
for(const s of [4,14,26,38,52,62])hug(V,'lantern','ml',s,s%4?'R':'L')
hug(V,'pots','ml',20,'R');hug(V,'drycrops','ml',30,'R',{walk:1});hug(V,'wheel','ml',58,'L');hug(V,'crates','ml',64,'R')
P('maple',[-6,15]);P('tree',[-36,14]);P('tree',[-30,-14])
V.fields=[{kind:'paddy',poly:[[-40,7],[-30,7.5],[-31,13],[-40,13]]}]
V.anchors={
 entries:[[-39.5,4],[3,35.5]],
 well:[-1,7.5],fire:[-1.6,9.6],poster:[-20,4.6],
 bell:{at:[-12.2,-19.7],door:[-13,-17.6],a:0},runner:[-6,4.2],
 guards:[['Captain',3,6],['Knife Thrower',-10,2.6],['Duelist',4,1.5,[[4,1.5],[-8,3.4]]]],
 kneel:[[1,5.2],[-2.4,4.4]],
 seats:[[-2.6,9.6],[-30,5]],work:[[-9.4,-1.3]],
 npcs:[],
}
V.restHouse='N3'
V.burnOrder=['N2','S2','C1']
V.notes={
 street:'One lane (4 m) enters from the open west, runs along the valley floor at the foot of the north cliff, opens into the mill square below the falls and turns south down the valley. A 2.4 m path crosses the mill stream on a footbridge to the cliff stair; a west lane climbs toward the side valley.',
 landmark:'The waterfall on the north cliff and the mill wheel turning below it; above the roofs, the lantern-lit ledge shrine at the top of the rock stair.',
 elevation:'Shrine ledge 9.4 m cut into the north cliff (x −18…−8, z −21…−17.5; cuts 2–7 m of rock, the back stays raw cliff). Its front is a 2.6 m rough stone wall over the valley floor. Cliff stair: 15 steps, 2.2 m wide, riser .18 (last step .14), tread .32, 4.8 m run, rock both sides, lanterns at the foot. The valley floor stays natural (5.3–7.2 m, gentle). The mill stream and falls pool are water; two plank footbridges cross the stream at its natural height (6.8 and 6.4 m).',
}
export default V
