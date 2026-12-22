// The map in eight parts. Seven belong to a commander each. The eighth is the Shogun's.
// The middle of the map is the easy end. Everything grows harder with distance from it, inside a land as well.
import {state} from './state.js'
export const MIDDLE=[1050,600]
// Every land is the ground nearest to its own seeds. order: how hard its commander is.
import {digGraves} from './pits.js'
export const lands=[
 {id:'plains',sin:'Greed',who:'Genzō',name:'The Plains',color:'#ff5f4d',seeds:[[826,343],[877,550],[816,581],[820,700],[950,640]],label:[860,470]},
 {id:'war',sin:'Wrath',who:'Isamu',name:'The Killing Fields',color:'#ffa336',seeds:[[1197,640],[1300,864],[1117,953],[1225,935],[1010,821],[1493,960],[1190,1113],[1724,1110],[1518,1218],[1063,620]],label:[1270,1020]},
 {id:'cedar',sin:'Envy',who:'Ren',name:'Aokigahara',color:'#74f5b4',seeds:[[1138,101],[1150,172],[1275,175],[1050,401],[1084,433],[1400,300],[1480,344],[1274,325]],label:[1290,290]},
 {id:'blossom',sin:'Gluttony',who:'Daigo',name:'The Red Orchard',color:'#f0d489',seeds:[[1506,605],[1556,552],[1772,724],[1808,560],[1380,600],[1927,590],[1600,800]],label:[1610,680]},
 {id:'shore',sin:'Sloth',who:'Sōen',name:'Land of Ronin',color:'#b87cff',seeds:[[660,980],[790,1200],[746,1180],[951,1217],[209,1060],[89,960],[900,1000]],label:[760,1050]},
 {id:'snow',sin:'Lust',who:'Ayame',name:'Mount Yomi',color:'#6fb6ff',seeds:[[709,83],[560,150],[634,48],[880,110],[1013,65],[700,230]],label:[780,160]},
 {id:'west',sin:'Pride',who:'Masanori',name:'The Far West',color:'#ff2638',seeds:[[456,369],[363,550],[500,620],[520,474],[148,792],[570,750],[291,720],[480,860]],label:[400,650]},
 {id:'shogun',sin:null,who:'The Shogun',name:'Imperial Lands',color:'#f1f4f5',seeds:[[1788,168],[1628,357],[1690,344],[1722,238],[1897,296],[1800,420],[1600,200]],label:[1730,290]}
]
export const landOf=id=>lands.find(l=>l.id===id)
export function landAt(x,z){
 const X=x+16*Math.sin(z*.021)+9*Math.sin(z*.057+x*.02),Z=z+16*Math.sin(x*.019)+9*Math.sin(x*.05);let best=null,d=1e9
 for(const l of lands)for(const [a,b] of l.seeds){const q=(a-X)**2+(b-Z)**2;if(q<d){d=q;best=l}}
 return best
}
export const dead=l=>!!l?.sin&&!!state.flags['sin:'+l.sin]
// 0 in the middle, 1 at the far ends. The ground he was buried in is the one calm place out west.
export function danger(x,z){
 const far=Math.hypot(x-MIDDLE[0],z-MIDDLE[1]),calm=1-.9*Math.exp(-(((x-520)**2+(z-474)**2)/230**2))
 return Math.min(1.2,Math.max(0,Math.min(1,(far-150)/650)*calm+(landAt(x,z).id==='shogun'?.25:0)))
}
// New places inside the lands. They are added to the map before the world is built, so plants keep clear of them.
const K={village:26,shrine:13,massacre:15,camp:17}
export const wilds=[
 ['Nonaka','village',896,644],['Karasawa','village',728,518],['Sakaida','village',1262,548],['Sugimori','village',1292,476],['Kiso','village',1148,308],['Hanada','village',1454,668],['Shiori','village',1580,842],['Isohama','village',890,992],['Shirane','village',782,236],['Okuyuki','village',770,86],
 ['Shrine of the Road','shrine',668,374],['Shrine of the Thousand','shrine',1094,1010],['Shrine of Masks','shrine',1010,320],['Shrine of the Full Bowl','shrine',1538,458],['Shrine of the Tide','shrine',542,962],['Shrine of Lamps','shrine',866,98],['Shrine of the First Cut','shrine',422,602],
 ['The Dry Ford','massacre',812,662],['Koyata','massacre',1076,656],['Black Houses','massacre',1364,428],['The Winter Store','massacre',1682,782],['Empty Nets','massacre',800,998],['Lantern Field','massacre',608,266],['The Quiet Row','massacre',722,806],
 ['Toll Camp','camp',710,752],['North War Camp','camp',1304,740],['South War Camp','camp',1370,914],['Cedar Camp','camp',1448,446],['Granary Camp','camp',1688,632],['Shore Camp','camp',758,902],['Snow Camp','camp',872,242],
 ['South Post','camp',1634,434],['Ash Post','camp',1592,176],['West Post','camp',1556,326],['Banner Post','camp',1748,290]
].map(([name,kind,x,y])=>({name,kind,x,y,r:K[kind],icon:kind==='village'?'village':'site',wild:true,land:landAt(x,y).id}))
// The one scene each commander has of his own.
export const scenes=[['The Salt Gate','plains',950,545,22],['The Two Banners','war',1180,680,28],['The Other Hat','cedar',1500,285,24],['The Long Table','blossom',1570,630,16],['The Low Cells','shore',684,1108,18],['The Lamp Road','snow',825,85,27]].map(([name,land,x,y,r])=>({name,kind:'scene',land,x,y,r,icon:'site',wild:true}))
// The five islands nobody lived on (isles.js). name, land, x, y, r.
export const ISLES={master:['The Old Man’s Island','west',1886,926,15],witch:['The Island of Seven Flames','shore',22,1102,13],ring:['The Nine Stones','cedar',1618,26,14],spring:['The Black Water','shore',582,1102,12],bells:['The Three Bells','shore',1050,1166,14]}
const isles=Object.values(ISLES).map(([name,land,x,y,r])=>({name,kind:'isle',land,x,y,r,icon:'site',wild:true,isle:true}))
export const settle=map=>{for(const w of [...wilds,...scenes,...isles])if(!map.site(w.name))map.sites.push(w);return digGraves(map,landAt)}
// The Sins fall in order. It is a Sin's turn once every one before him is dead; until then nothing tells you where he sits.
export const turn=sin=>{for(const l of lands){if(l.sin===sin)return true;if(l.sin&&!dead(l))return false}return true}
