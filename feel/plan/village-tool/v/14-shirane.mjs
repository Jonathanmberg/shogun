import {lot,H,by,prop,row,alley,hug,stairTo,rect} from '../lib.mjs'
// Shirane: snowbound terraces climbing north to the mountain hall.
const V={name:'Shirane',key:'shirane',
 char:'Snowbound stepped village: one broad stone-stepped street climbs straight up the slope through three walled terraces to the mountain hall at the top, heavy thatched houses on both sides, firewood stacked to the eaves against the cold.',
 streets:[
  {id:'climb',kind:'main',w:4,pts:[[4,26],[4,-10]]},
  {id:'ll',kind:'lane',w:2.4,pts:[[-16,14.8],[29.5,14.8]]},
  {id:'ml',kind:'lane',w:2.4,pts:[[-16,-5.5],[29.5,-5.5]]},
 ],
 plazas:[{id:'snow square',poly:rect(6,7.2,13,13.4)},{id:'hall yard',poly:rect(-12,-11,22,-8)}],
 terraces:[
  {id:'L lower',h:5.2,poly:rect(-18,6,30,22)},
  {id:'M middle',h:6.8,poly:rect(-18,-8,30,6)},
  {id:'U upper',h:8.4,poly:rect(-16,-21,26,-8)}],
 ramps:[{id:'street foot',poly:rect(1.8,20.5,6.2,25.5),from:[4,20.5,5.2],to:[4,25.5,4.8]},
 ],
 core:30,
 houses:[],props:[],fences:[],solids:[],anchors:{},
 view:[4,20,180],
}
// the stepped street: full-width flights at each terrace wall (riser .18, tread .32)
stairTo(V,'sL',[4,7],180,4,5.2,6.8)
stairTo(V,'sM',[4,-7],180,4,6.8,8.4)
// climb-street houses face the street: west side doors east (90), east side doors west (-90)
const W=(id,type,z,w,d,o={})=>V.houses.push(H(id,type,2-.3-(o.front??1.9)-d/2,z,90+(o.tw||0),w,d,o))
const E=(id,type,z,w,d,o={})=>V.houses.push(H(id,type,6+.3+(o.front??1.9)+d/2,z,-90+(o.tw||0),w,d,o))
// L terrace
W('LW1','minka',19.1,5.5,5,{smoke:true,tw:3})
W('LW2','nikai',9.9,5.5,5,{front:1.5,role:'inn for the pass, two storeys, red lantern'})
E('LE1','farm',19.0,5.5,5.5,{roof:'kayabuki',front:.8,smoke:true,role:'big thatched farmhouse, stable under the same roof'})
// cross lane on the lower terrace: north side faces south, south side faces north
V.houses.push(H('LN1','minka',-11,9.4,0,6,4.5,{burn:true}))
V.houses.push(H('LS1','farm',-11,20,180,6.5,4,{roof:'kayabuki',front:.8}))
V.houses.push(H('LN2','minka',17,9.4,3,6,4.5,{smoke:true}))
V.houses.push(H('LN3','kura',24.3,9.4,0,4.5,4.5,{role:'rice store'}))
V.houses.push(H('LS2','minka',18,20,182,6,4,{burn:true}))
V.houses.push(H('LS3','nagaya',25.8,20,180,6.5,4,{role:'woodcutters’ row'}))
// M terrace
W('MW1','nikai',0.3,7,5,{front:1.5,smoke:true})
E('ME1','minka',0.3,7,5,{tw:-3})
V.houses.push(H('MS1','minka',-10.5,0.2,180,6,5,{burn:true}))
V.houses.push(H('MS3','farm',19,0.3,178,6.5,5,{roof:'kayabuki',front:.8}))
V.houses.push(H('MS4','minka',26.8,0.4,183,5,4.5))
// U terrace: the mountain hall at the head of the street, two houses beside it
V.houses.push(H('U1','hall',4,-16.5,0,9,5,{role:'mountain hall, deep eaves, bell beside it, head of the stepped street'}))
V.houses.push(H('UW','farm',-8,-16,2,7,5,{roof:'kayabuki',smoke:true}))
V.houses.push(H('UE','minka',17,-16,-3,6.5,5))
const P=(k,p,a,o)=>V.props.push(prop(k,p,o||{a}))
// firewood stacked against walls everywhere, snow fences on the open sides, stone lanterns up the steps
for(const s of [3,21])hug(V,'woodpile','climb',s,'L',{inside:false});for(const s of [5,26])hug(V,'woodpile','climb',s,'R',{inside:false})
for(const [x,z] of [[1.6,9.2],[6.4,9.2],[1.6,-3.8],[6.4,-3.8],[1.6,24.5],[6.4,24.5]])P('stonelamp',[x,z])
hug(V,'woodpile','ll',4,'L');hug(V,'drycrops','ll',8,'R',{walk:1,note:'daikon strings'});hug(V,'barrels','ll',38,'R');hug(V,'lantern','ll',14,'L');hug(V,'lantern','ll',30,'R');hug(V,'wheel','ll',35,'L')
hug(V,'woodpile','ml',3,'L');hug(V,'drycrops','ml',30,'L',{walk:1});hug(V,'lantern','ml',12,'L');hug(V,'lantern','ml',28,'L');hug(V,'cart','ml',38,'L',{long:true})
P('bench',[11.5,8],0);P('pots',[7.2,12])
P('tower',[24,-17],0);P('bannerpole',[23.5,-9.5]);P('stonelamp',[-0.5,-9.2]);P('stonelamp',[8.5,-9.2])
V.fences=[{kind:'snow fence',pts:[[-18,22.6],[-18,6.6]]},{kind:'snow fence',pts:[[30.6,22],[30.6,16]]},{kind:'snow fence',pts:[[-16.6,-9],[-16.6,-19]]}]
V.anchors={
 entries:[[4,25.5],[29.4,14],[29.4,-5.5]],
 well:[9.6,10.4],fire:[12.5,-9.5],poster:[2.4,24],
 bell:{at:[-6,-9.6],door:[-3.4,-9.6],a:90},runner:[20,14.8],
 guards:[['Captain',4,12,[[4,12],[-10,14.8]]],['Knife Thrower',10,14.8,[[10,14.8],[22,14.8]]],['Spearman',-9,-5.5,[[-9,-5.5],[20,-5.5]]],['Duelist',4,-10]],
 kneel:[[7.6,11.6],[12,7.8]],
 seats:[[11.5,8],[22,-9.4]],work:[[-14,14.6],[26,-6]],
 npcs:[],
}
V.restHouse='LW2'
V.burnOrder=['LN1','LS2','MS1']
V.notes={
 street:'One stepped main street (4 m) runs straight up the slope from the south road to the mountain hall; each terrace wall is crossed by a full-width flight. On the two lower terraces a cross lane (2.4 m) runs east–west across the street, lined with houses on its uphill and downhill sides, and leaves the village at its east end onto open slope.',
 landmark:'The mountain hall at the top of the street, its deep-eaved roof seen from the whole village; the stone lanterns pair off up the steps toward it. A watchtower stands at the west corner of the upper terrace against the ridge.',
 elevation:'Terraces: L lower 5.2, M middle 6.8, U upper 8.4. Retaining walls 1.6 m (L→M along z 6–7, M→U along z -8 to -7), rough stone, walkable 1 m tops with a parapet. Stairs: sL and sM, 9 steps each, 4 m wide (full street width), riser .18, tread .32, stone lanterns at foot and head. Reshape: cut-and-fill each terrace flat (L: fill up to .4 at the south, cut .8 at the north; M: cut up to .9 at the north-east; U: cut up to 1.6 at the north, the back faced with the same wall). The west ridge (x < -20) stays natural and steep: snow fences close the west ends.',
}
export default V
